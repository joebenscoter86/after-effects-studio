// Measure the delivered motion independently of the renderer, including
// the release. Compare to the raw image tracks, not just the fitted keys.
import {execFileSync} from 'node:child_process'
import {join,resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {sha,verify} from '../../plugin/studio/spot.mjs'
import {readPcm16} from '../../plugin/studio/wav.mjs'

const dir=resolve(process.argv[2])
const read=p=>JSON.parse(readFileSync(p))
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length
const averageError=(x,y)=>mean(x.map((v,i)=>Math.abs(v-y[i])))
const difference=x=>x.slice(1).map((v,i)=>v-x[i])
const landmarks=x=>{
  const speed=difference(x)
  return [x.findIndex(v=>v>.05),speed.indexOf(Math.max(...speed))+1,x.findIndex(v=>v>=.95)]
}
const ratio=x=>mean(x.slice(-3))/mean(x.slice(0,3))
const norm=x=>x.map(v=>(x[0]-v)/(x[0]-x.at(-1)))
const normalized=(v,k)=>v.map((x,i)=>{
  const t=Math.min(1,Math.max(0,(i-k)/(v.length-5-k)))
  const base=mean(v.slice(0,3))*(1-t)+mean(v.slice(-4))*t
  return (x-base)/(v[k]-base)
})
const cam=read(join(dir,'retreat.json')),stroke=read(join(dir,'thump.json'))
verify(cam,'movement');verify(stroke,'movement')
const x=cam.values.subject,y=cam.values.wall.map(n=>320-n)
const click=stroke.peaks[0],movement=normalized(stroke.values.button,click)
const source={camera:landmarks(norm(x)),front:ratio(x),far:ratio(y),click,press:landmarks(movement)}
const ff=(file,args)=>execFileSync('ffmpeg',['-v','error','-xerror','-nostdin','-i',file,...args,'pipe:1'],
  {maxBuffer:80000000,timeout:90000})

// Isolate the first horizontal band of vermilion above the radio case.
// The button is wide enough to track even after chroma subsampling.
function button(frame,w,h){
  let count=0,total=0,left=w,right=-1,found=false
  for(let y=0;y<.48*h;y++){
    let row=0
    for(let x=Math.round(.31*w);x<.69*w;x++){
      const k=(y*w+x)*3,r=frame[k],g=frame[k+1],b=frame[k+2]
      if(r>120&&g<.44*r&&b<.36*r){
        row++;count++;total+=y
        left=Math.min(x,left);right=Math.max(x,right)
      }
    }
    if(row>12)found=true
    if(!found){count=0;total=0;left=w;right=-1}
    if(found&&row<2)break
  }
  assert(count>26,'Missing red cap')
  return {w:right-left+1,y:total/count}
}

const results={},receipts={}
for(const name of ['bell-study','bell-plain','later','portrait','radio']){
  const file=n=>join(dir,name,n)
  const receipt=read(file('receipt.json')),job=read(file('job.json'))
  verify(receipt,'relay');receipts[name]=receipt
  for(const n of ['review.mp4','master.mov','job.json','mix.wav'])assert.equal(receipt.outputs[n],sha(readFileSync(file(n))))
  const {frames}=receipt,{hit,start}=job
  const format=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-of','json',file('review.mp4')])).streams
  const video=format.find(v=>v.codec_type==='video'),audio=format.find(v=>v.codec_type==='audio')
  assert.equal(video.avg_frame_rate,'30/1')
  assert.equal(Number(video.nb_read_frames),150)
  assert.equal(Number(video.start_time),0);assert.equal(Number(audio.start_time),0)
  assert.equal(Number(audio.duration)*48000,240000)
  const w=video.width/2,h=video.height/2
  const bytes=ff(file('review.mp4'),['-vf','scale='+w+':'+h+':flags=area','-an','-pix_fmt','rgb24','-f','rawvideo'])
  const stride=w*h*3
  assert.equal(bytes.length,stride*150)
  const actual=frames.map((_,i)=>button(bytes.subarray(i*stride,i*stride+stride),w,h))
  const mix=ff(file('review.mp4'),['-vn','-f','s16le'])
  assert(mix.length>=480000&&mix.length<482048)
  const peaks=frames.map((_,i)=>{
    let v=0
    for(let n=i*1600;n<(i+1)*1600;n++)v=Math.max(v,Math.abs(mix.readInt16LE(n*2)))
    return v
  })
  const sound=peaks.findIndex(v=>v>6200)
  assert.equal(sound,hit)
  assert(ff(file('master.mov'),['-vn','-f','s16le']).equals(readPcm16(readFileSync(file('mix.wav')),48000,240000).pcm))
  const widths=actual.slice(start,start+x.length).map(p=>p.w)
  const press=normalized(actual.slice(hit-click,hit-click+movement.length).map(p=>p.y),click)
  const middle=frames.slice(start,start+x.length).map(f=>f.size),far=frames.slice(start,start+x.length).map(f=>f.far)
  const retreatError=averageError(norm(x),norm(widths)),strokeError=averageError(movement,press)
  const direction=widths.at(-1)<widths[0]&&press[click]>.9&&press.at(-1)<.08
  const camera=landmarks(norm(middle)),action=landmarks(press)
  const firstContact=press.findIndex(v=>v>.985)-click
  const end=press.findLastIndex(v=>v>.05)+1
  const pass=direction&&retreatError<.065&&strokeError<.05&&Math.abs(ratio(widths)-source.front)<.05&&
    Math.abs(ratio(far)-source.far)<.025&&Math.abs(firstContact)<=1&&Math.abs(sound-hit-firstContact)<=1&&
    Math.abs(camera[1]-source.camera[1])<=2&&Math.abs(action[1]-source.press[1])<=2
  results[name]={pass,retreatError,strokeError,front:ratio(widths),far:ratio(far),camera,action,end,firstContact,sound}
}
console.log(JSON.stringify({source,results},null,2))
for(const [name,r] of Object.entries(results))assert.equal(r.pass,name!=='bell-plain',name)
const a=receipts['bell-study'],b=receipts['bell-plain'],c=receipts.later
assert.equal(a.outputs['mix.wav'],b.outputs['mix.wav'])
for(const i of [0,98,149])assert.equal(a.frames[i].raw,b.frames[i].raw)
assert.deepEqual(a.frames.slice(0,80),c.frames.slice(0,80))
for(let i=81;i<=122;i++)assert.equal(a.frames[i].raw,c.frames[i+6].raw)
