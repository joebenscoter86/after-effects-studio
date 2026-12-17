import {execFileSync,spawn} from 'node:child_process'
import {resolve} from 'node:path'
import {movieDigest} from './export-review.mjs'
import {reviewRaster} from './readback.mjs'

const need=(v,m)=>{if(!v)throw new TypeError(m)}
const span=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isSafeInteger)&&v[0]>=0&&v[1]>v[0]

export function checkPass(p){
  need(p?.schema===1&&[p.frames,p.width,p.height].every(n=>Number.isSafeInteger(n)&&n>0&&n<=8192)&&
    p.width*p.height<=9000000&&Array.isArray(p.rate)&&p.rate.length===2&&p.rate.every(n=>Number.isSafeInteger(n)&&n>0&&n<=120000)&&
    p.rate[0]/p.rate[1]>=1&&p.rate[0]/p.rate[1]<=120&&p.frames*p.rate[1]/p.rate[0]<=180,'Check film format')
  need(span(p.span)&&p.span[1]<=p.frames,'Use a nonempty frame span within the film')
  const count=p.span[1]-p.span[0]
  need(count<=600&&p.width*p.height*count<=600e6,'Check up to 600 frames and 600 megapixels per pass')
}

function plate(file,p){
  const count=p.span[1]-p.span[0],seconds=p.rate[1]/p.rate[0]
  const {streams,frames}=JSON.parse(execFileSync('ffprobe',['-v','error','-protocol_whitelist','file','-f','mov',
    '-show_entries','stream=codec_name,pix_fmt,width,height,duration:stream_side_data=rotation:frame=best_effort_timestamp_time',
    '-of','json',resolve(file)],{timeout:90000,maxBuffer:4e6}))
  const v=streams?.[0]
  need(streams?.length===1&&v?.codec_name==='png'&&v.pix_fmt==='rgb24'&&v.width===p.width&&v.height===p.height&&
    !v.side_data_list?.some(s=>s.rotation),'Use a matching upright RGB24 PNG-in-MOV control with no audio')
  need(frames?.length===count&&Math.abs(+v.duration-count*seconds)<.0001&&
    frames.every((f,i)=>Math.abs(+f.best_effort_timestamp_time-i*seconds)<.0001),'Check plate clock, length and frame zero')
}

// One raw frame per stream in memory irrespective of hold length.
async function* decode(file,p,delivery){
  const filter=delivery?['-vf','trim=start_frame='+p.span[0]+':end_frame='+p.span[1]]:[]
  const child=spawn('ffmpeg',['-v','error','-nostdin','-xerror','-protocol_whitelist','file','-f','mov',
    '-threads','3','-noautorotate','-i',resolve(file),'-map','0:v:0',...filter,'-fps_mode','passthrough',
    '-threads','1','-pix_fmt','rgb24','-f','rawvideo','-'],{timeout:180000,stdio:['ignore','pipe','pipe']})
  let error=''
  child.stderr.on('data',b=>{error=(error+b).slice(-1000)})
  const done=new Promise(ok=>{
    child.on('error',e=>{error=e.message;ok(false)})
    child.on('close',c=>ok(c===0))
  })
  const bytes=Buffer.allocUnsafe(p.width*p.height*3)
  let used=0
  try{
    for await(const part of child.stdout){
      let offset=0
      while(offset<part.length){
        const n=part.copy(bytes,used,offset)
        used+=n;offset+=n
        if(used===bytes.length){yield bytes;used=0}
      }
    }
    need(await done&&used===0,'Incomplete plate decode. '+error)
  }finally{
    if(child.exitCode===null)child.kill()
    await done
  }
}

// All passes begin at zero. The film remains on its original clock.
// Consumers must finish reading a frame before the next iteration.
export async function comparePlates(plan,film,controls,measure){
  const files=[film,...controls.map(c=>c.path)]
  const hashes=[plan.export,...controls.map(c=>c.hash)]
  need(hashes.every(h=>typeof h==='string'&&/^[0-9a-f]{64}$/.test(h)),'Pin the delivery and every control')
  const check=()=>files.forEach((file,i)=>need(movieDigest(file,i!==0)===hashes[i],'Plate input changed'))
  check()
  await reviewRaster(film,plan)
  for(const c of controls)plate(c.path,plan)
  const streams=files.map((file,i)=>decode(file,plan,i===0))
  const rows=[],issues=[]
  try{
    for(let at=plan.span[0];at<plan.span[1];at++){
      const next=await Promise.all(streams.map(stream=>stream.next()))
      need(next.every(v=>!v.done),'Short plate pass')
      const row=measure(at,...next.map(v=>v.value))
      rows.push(row)
      if(row.reasons.length)issues.push({at,reasons:row.reasons})
    }
    need((await Promise.all(streams.map(stream=>stream.next()))).every(v=>v.done),'Long plate pass')
  }finally{await Promise.all(streams.map(stream=>stream.return()))}
  check()
  return {rows,issues}
}
