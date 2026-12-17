// Optional macOS person extraction. No model downloads or AE project writes.
import {spawn,execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {pipeline} from 'node:stream/promises'
import {chmod,link,lstat,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises'
import {dirname,join} from 'node:path'

const execute=promisify(execFile)
function refuse(message,exitCode=2) { throw Object.assign(new Error(message),{exitCode}) }
const local=['-v','error','-protocol_whitelist','file','-f','mov']

export function format(video,region) {
  const {width:w,height:h,nb_frames:count,avg_frame_rate:rate,r_frame_rate:nominal,
    sample_aspect_ratio:sar,side_data_list:side=[]}=video??{}
  const frames=Number(count)
  if (!Number.isInteger(w)||!Number.isInteger(h)||w<=0||h<=0||w%2||h%2||w>8192||h>8192||
      !Number.isSafeInteger(frames)||frames<1||!/^\d+\/\d+$/.test(rate)||rate!==nominal||
      rate.split('/').some(n=>!Number.isSafeInteger(+n)||+n<=0)||
      (sar&&sar!=='1:1')||side.some(s=>s.rotation))
    refuse('Use an upright, square-pixel, constant-rate MOV or MP4 with even dimensions and a known frame count.')
  let filters=[]
  if (region!==undefined) {
    if (!/^\d+,\d+,\d+,\d+$/.test(region)) refuse('Expected --region x,y,width,height in source pixels.')
    const [x,y,width,height]=region.split(',').map(Number)
    if (!width||!height||x+width>w||y+height>h) refuse('The matte region must fit inside the source.')
    filters=['crop='+[width,height,x,y].join(':'),'pad='+[w,h,x,y,'black'].join(':')]
  }
  return {w,h,frames,rate,filters}
}

async function probe(path) {
  const {stdout}=await execute('ffprobe',[...local,'-select_streams','v:0','-show_entries',
    'stream=width,height,nb_frames,avg_frame_rate,r_frame_rate,sample_aspect_ratio:stream_side_data=rotation',
    '-of','json',path],{timeout:60000})
  return JSON.parse(stdout).streams?.[0]
}

async function segment(input,destination,binary,{w,h,rate,filters}) {
  const size=w+'x'+h
  // Never interpolate a path or a raw option into a shell or a filter.
  const jobs=[]
  function run(command,args,label,stdio) {
    const child=spawn(command,args,{stdio})
    jobs.push(child)
    let reason=''
    child.stderr.on('data',b=>{reason=(reason+b.toString()).slice(-600)})
    const done=new Promise((resolve,reject)=>{
      child.on('error',reject)
      child.on('close',code=>code===0?resolve():reject(new Error(label+' failed. '+reason)))
    })
    return {child,done}
  }
  try {
    const decode=run('ffmpeg',['-nostdin',...local,'-noautorotate','-i',input,'-map','0:v:0','-fps_mode','passthrough',
      '-f','rawvideo','-pix_fmt','bgra','pipe:1'],'Decoding',['ignore','pipe','pipe'])
    const vision=run(binary,[String(w),String(h)],'Apple Vision',['pipe','pipe','pipe'])
    const encode=run('ffmpeg',['-nostdin','-v','error','-f','rawvideo','-framerate',rate,'-pixel_format','gray',
      '-video_size',size,'-i','pipe:0','-vf',["lut=y='clip((val-25)*1.205,0,255)'",'gblur=sigma=0.85',...filters,
      'format=yuv422p10le'].join(','),'-c:v','prores_ks','-profile:v','3','-n',destination],
      'Writing ProRes',['pipe','ignore','pipe'])
    await Promise.all([decode.done,vision.done,encode.done,
      pipeline(decode.child.stdout,vision.child.stdin),pipeline(vision.child.stdout,encode.child.stdin)])
  } finally {
    for (const job of jobs) if (job.exitCode===null && job.signalCode===null) job.kill()
  }
}

export async function portrait(input,output,region) {
  if (!/\.mov$/i.test(output)) refuse('Choose a new .mov for the matte.')
  if (await lstat(output).catch(e=>{if (e.code!=='ENOENT') throw e})) refuse('Choose an unused matte path.',3)
  if (process.platform!=='darwin') refuse('Automatic person mattes require macOS with Apple Vision.',3)
  if (!(await lstat(input)).isFile()||!/[.](mov|mp4)$/i.test(input)) refuse('Choose a local MOV or MP4 file.')
  const dir=await mkdtemp(join(dirname(output),'.portrait-'))
  try {
    const spec=format(await probe(input),region)
    const code=typeof STUDIO_PORTRAIT_SWIFT==='string' ? STUDIO_PORTRAIT_SWIFT :
      await readFile(new URL('./portrait.swift',import.meta.url),'utf8')
    const source=join(dir,'portrait.swift'),binary=join(dir,'portrait'),movie=join(dir,'matte.mov')
    await writeFile(source,code,{mode:0o600})
    await execute('/usr/bin/swiftc',['-O',source,'-o',binary],{timeout:120000})
    await segment(input,movie,binary,spec)
    const seen=format(await probe(movie))
    if (['w','h','frames','rate'].some(k=>seen[k]!==spec[k])) refuse('Matte cadence or size differs from source. No output published.')
    await chmod(movie,0o600)
    await link(movie,output)
  } catch (error) {
    if (error.code==='ENOENT') refuse('Apple Vision requires Swift, ffmpeg and ffprobe on this Mac.',3)
    throw error
  } finally { await rm(dir,{recursive:true,force:true}) }
}
