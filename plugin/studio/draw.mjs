// Local rendering from the sealed rough cut. All art comes from source.
// A replay reads only its inputs and the original receipt, never old pictures.
import {execFileSync,spawn} from 'node:child_process'
import {constants,copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pipeline} from 'node:stream/promises'
import {seal,sha,verify} from './spot.mjs'
import {readPcm16,writePcm16} from './wav.mjs'
import {extractPlan,panelPainter} from './extract.mjs'
import {passage,passagePainter} from './passage.mjs'
import {sound} from './sound.mjs'
import {picturePair} from './preview.mjs'
import {routeDrawing} from './routes.mjs'

const need=(ok,why)=>{if(!ok)throw new TypeError(why)}
const get=file=>JSON.parse(readFileSync(file,'utf8'))
const quiet=['-nostdin','-v','error','-xerror','-n']
const mov=['-protocol_whitelist','file','-f','mov','-i']
const run=(cmd,args)=>execFileSync(cmd,args,{timeout:180000,maxBuffer:64000000,stdio:['ignore','pipe','pipe']})
const ff=args=>run('ffmpeg',[...quiet,...args])

export function tools(){
  const check=(cmd,flag)=>String(run(cmd,['-hide_banner',flag]))
  const encoders=check('ffmpeg','-encoders'),filters=check('ffmpeg','-filters')
  const missing=['libx264','aac','mjpeg','pcm_s16le'].filter(name=>!encoders.split(/\s+/).includes(name))
  for(const op of ['trim','crop','vstack','scale','format','setpts'])if(!filters.split(/\s+/).includes(op))missing.push(op)
  if(Number(process.versions.node.split('.')[0])<24)missing.push('Node 24+')
  return seal({schema:1,kind:'tools',node:process.versions.node,platform:process.platform,arch:process.arch,
    ffmpeg:check('ffmpeg','-version').split('\n')[0],ffprobe:check('ffprobe','-version').split('\n')[0],
    codecs:sha(encoders+filters),font:'Comp Room stroke alphabet 1',missing,
    applications:'Not probed. This renderer never calls a native authoring application.'})
}

export function selectVoice(wav,{samples,channels,rate},[start,end]){
  const time=f=>Math.round(f*48000*rate[1]/rate[0])
  const input=readPcm16(wav,48000,samples)
  need(input.channels===channels,'Dialogue layout changed')
  const frames=time(end-start)
  const data=new Int16Array(frames*channels)
  for(let i=0;i<frames;i++){
    const src=Math.min(time(start)+i,time(end)-1)
    for(let c=0;c<channels;c++)data[i*channels+c]=input.pcm.readInt16LE(2*(src*channels+c))
  }
  return writePcm16(data,48000,channels)
}

function pictures(path,format,start=0){
  const bytes=ff([...mov,path,'-an','-vf','trim=start_frame='+start+':end_frame='+(start+format.frames)+
    ',scale=180:320:flags=area','-fps_mode','passthrough','-c:v','mjpeg','-q:v','5','-f','image2pipe','pipe:1'])
  const frames=[]
  for(let i=0;i<bytes.length;){
    const end=bytes.indexOf(Buffer.from([255,217]),i)
    need(end>i,'Incomplete preview image')
    frames.push(bytes.subarray(i,end+2))
    i=end+2
  }
  need(frames.length===format.frames,'Wrong number of preview images')
  return frames
}

async function render(plan,take,mix,master,film){
  const {width,height,rate,frames,samples,channels}=plan.scene.format
  const {span:[a,b],focus}=plan.job
  const brush=plan.kind==='passage'?passagePainter(plan):panelPainter(plan)
  const y=2*Math.round(brush.h*focus/2)
  const stack='[1:v]trim=start_frame='+a+':end_frame='+b+',setpts=PTS-STARTPTS,crop='+
    [width,height-brush.h,0,y].join(':')+',format=yuv420p[top];[0:v]format=yuv420p[ink];'+
    '[top][ink]vstack=inputs=2:shortest=1,setsar=1[out]'
  const encoder=spawn('ffmpeg',[...quiet,'-f','rawvideo','-pixel_format','rgb24','-video_size',width+'x'+brush.h,
    '-framerate',rate.join('/'),'-i','pipe:0',...mov,take,'-f','wav','-i',mix,'-filter_complex',stack,
    '-map','[out]','-map','2:a:0','-fps_mode','passthrough','-c:v','libx264','-threads','4',
    '-g','1','-qp','16','-preset','veryfast','-c:a','pcm_s16le','-movie_timescale','48000',master],
    {stdio:['pipe','ignore','pipe'],timeout:240000})
  let error=''
  encoder.stderr.on('data',b=>{error=(error+String(b)).slice(-1000)})
  const done=new Promise((ok,fail)=>{
    encoder.once('error',fail)
    encoder.once('close',s=>s===0?ok():fail(Error('Picture render failed. '+error)))
  })
  const raw=[]
  async function* artwork(){
    for(let f=0;f<frames;f++){
      const frame=Buffer.from(brush.paint(f))
      raw.push(sha(frame))
      yield frame
    }
  }
  try{await Promise.all([pipeline(artwork(),encoder.stdin),done])}
  finally{if(encoder.exitCode===null)encoder.kill()}
  const actual=ff([...mov,master,'-vn','-f','s16le','pipe:1'])
  need(actual.equals(readPcm16(readFileSync(mix),48000,samples).pcm)&&actual.length===samples*channels*2,
    'Master PCM does not match the mix')
  ff([...mov,master,'-c:v','libx264','-crf','15','-threads','4','-preset','veryfast',
    '-c:a','aac','-ac','2','-b:a','192k','-movie_timescale','48000','-movflags','+faststart',film])
  return raw
}

const inputs=['map.json','receipt.json','rough.mov','voice.wav']
export async function draw(root,job,out,{digest,save,here,video,replay=false}){
  const capabilities=tools()
  need(!capabilities.missing.length,'Missing dependencies '+capabilities.missing.join(', '))
  const source=replay?join(root,'input'):root
  const src=name=>join(source,name)
  const receipt=get(src('receipt.json')),map=get(src('map.json'))
  verify(receipt,'rough-cut');verify(map,'cut')
  need(receipt.mapHash===map.hash&&receipt.sourceHash===map.sourceHash,'Wrong rough cut')
  const checkInputs=()=>{
    for(const name of inputs.filter(n=>n!=='receipt.json'))
      need(digest(src(name))===receipt.outputs[name],'Changed rough cut input '+name)
  }
  checkInputs()
  const original=replay?get(join(root,'delivery.json')):null
  const engine=digest(here)
  if(replay){
    verify(original,'drawing')
    need(original.engine===engine&&original.tools.hash===capabilities.hash,'Replay toolchain changed')
    need(original.input===receipt.hash&&original.span.join()===job.span.join(),'Replay changed the selected take or its timing')
  }
  const plan=job.kind==='passage'?passage(job,map):extractPlan(job,map)
  const decisions=routeDrawing(plan,capabilities,receipt.hash)
  const {format,shots}=plan.scene
  const voice=selectVoice(readFileSync(src('voice.wav')),map.format,job.span)
  const track=sound(plan,{dialogue:voice,edits:plan.edits})
  const dir=resolve(out),at=name=>join(dir,name)
  mkdirSync(dir,{mode:0o700})
  mkdirSync(at('input'),{mode:0o700})
  mkdirSync(at('stems'),{mode:0o700})
  for(const name of inputs)copyFileSync(src(name),at('input/'+name),constants.COPYFILE_EXCL)
  copyFileSync(here,at('production.mjs'),constants.COPYFILE_EXCL)
  save(at('scene.json'),job)
  save(at('plan.json'),plan)
  save(at('route.json'),decisions)
  save(at('stems/mix.json'),track.manifest)
  for(const [name,bytes] of Object.entries(track.files))
    writeFileSync(at('stems/'+name),bytes,{flag:'wx',mode:0o600})
  const take=at('input/rough.mov'),film=at('review.mp4'),master=at('master.mov')
  const raw=await render(plan,take,at('stems/'+track.manifest.master.file),master,film)
  video(run,film,format,true)
  const picturesA=pictures(take,format,job.span[0]),picturesB=pictures(film,format)
  const views=[{title:'Original',direction:'source',pictures:picturesA,approximations:['Source picture with the final mix']},
    {title:'With artwork',direction:'drawn',pictures:picturesB,approximations:['180 × 320 viewing copy']}]
  const preview=picturePair({id:job.id,format,shots,hits:plan.hits.map(h=>h.f),views},
    'data:audio/wav;base64,'+track.files[track.manifest.master.file].toString('base64'))
  save(at('index.html'),preview)
  save(at('replay.txt'),'From this directory run node production.mjs redraw . ../another-cut\n'+
    'For changes, copy scene.json, update its controls and append the edited file path to the command.\n'+
    'The source folder contains the entire private rough cut. Share only the movie when authorized.\n')
  checkInputs()
  need(digest(at('production.mjs'))===engine&&digest(here)===engine&&inputs.every(n=>digest(src(n))===digest(at('input/'+n))),'Inputs changed during render')
  const files=['scene.json','plan.json','route.json','index.html','review.mp4','master.mov','stems/mix.json',...Object.keys(track.files).map(k=>'stems/'+k)]
  const outputs=Object.fromEntries(files.map(n=>[n,digest(at(n))]))
  const delivery=seal({schema:1,kind:'drawing',engine,tools:capabilities,input:receipt.hash,span:job.span,format,
    planHash:plan.hash,graphics:raw,outputs})
  if(original&&original.planHash===plan.hash)
    need(Object.keys(outputs).every(k=>outputs[k]===original.outputs[k]),'Replay drift. Keep the original delivery.')
  save(at('delivery.json'),delivery)
  return {file:film,frames:format.frames,hash:delivery.hash,planHash:plan.hash,unchanged:original?.hash===delivery.hash}
}
