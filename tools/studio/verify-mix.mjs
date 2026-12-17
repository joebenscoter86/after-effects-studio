// Local CR-11 matrix. Takes the retained private run folder, never fetches media.
import assert from 'node:assert/strict'
import {join,resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {readPcm16} from '../../plugin/studio/wav.mjs'
import {clock,audit,mixCut} from '../../plugin/studio/mixer.mjs'
import {verify} from '../../plugin/studio/spot.mjs'

const [base,cut]=process.argv.slice(2).map(s=>resolve(s))
assert(base&&cut,'Supply the mix run and the restrained rough cut folders.')
const path=(id,name)=>join(base,'clean-'+id,name)
const read=(id,name)=>readFileSync(path(id,name))
const variants=['score','later','warmer','bare','draft-score']
const checks=Object.fromEntries(variants.map(id=>{
  const r=JSON.parse(read(id,'mix.json'))
  verify(r,'mix')
  const audited=audit(path(id,'.'))
  for(const key of ['master','review','separation'])assert.deepEqual(audited[key],r[key])
  return [id,r]
}))
const a=checks.score,b=checks.later,d=checks['draft-score']
assert.equal(a.format.samples,2552000)
const raw=(id,key)=>readPcm16(read(id,key+'.wav'),48000,checks[id].format.samples).pcm
const span=(id,key,start,end)=>raw(id,key).subarray(2*start,2*end)
const ff=(file,...args)=>execFileSync('ffmpeg',['-v','error','-nostdin','-xerror','-i',file,...args,'pipe:1'],{maxBuffer:8000000})
const picture=id=>ff(path(id,'master.mov'),'-map','0:v','-c','copy','-f','hash')
const video=picture('score')
for(const id of ['bare','warmer','later']){
  for(const k of ['dry','dialogue','room',id==='later'?'music':'foley'])
    assert.equal(a.outputs[k+'.wav'],checks[id].outputs[k+'.wav'])
  if(id!=='later')assert(video.equals(picture(id)))
}
assert(!raw('bare','music').some(Boolean))
assert(!raw('score','music').equals(raw('warmer','music')))
const {sample,endSample}=a.events.quiet[0]
for(const k of ['music','foley'])assert(!span('score',k,sample,endSample).some(Boolean))
assert(span('score','room',sample,endSample).some(Boolean))
assert.equal(d.format.frames,1588)
assert(span('draft-score','dry',0,1517*1600).equals(span('score','dry',0,1517*1600)))
assert(!span('draft-score','dry',1517*1600,1588*1600).equals(span('score','dry',1517*1600,1588*1600)))
const end=d.format.samples-48*d.job.target.fade
assert(span('draft-score','room',0,end).equals(span('score','room',0,end)))
const contact=r=>r.events.actions.find(e=>e.id==='land').sample
const s=contact(a),t=contact(b),length=16320
assert.deepEqual([s,t],[1296000,1305600])
const before=raw('score','foley'),after=raw('later','foley')
assert(before.subarray(0,s*2).equals(after.subarray(0,s*2)))
assert(before.subarray((t+length)*2).equals(after.subarray((t+length)*2)))
const shifted=span('score','foley',s,s+length)
assert(shifted.some(Boolean)&&shifted.equals(span('later','foley',t,t+length)))
assert(!span('later','foley',s,t).some(Boolean))
assert(!span('score','foley',s+length,t+length).some(Boolean))
const luma=(p,start)=>ff(p,'-vf','trim=start_frame='+start+':end_frame='+(start+263)+',setpts=PTS-STARTPTS,scale=90:160:flags=area,format=gray','-an','-fps_mode','passthrough','-f','rawvideo')
const alignment={}
for(const id of ['score','later']){
  const x=luma(path(id,'master.mov'),602),y=luma(join(checks[id].job.drawing.folder,'master.mov'),0)
  const n=90*160
  assert.equal(x.length,263*n)
  assert.equal(x.length,y.length)
  let worst=0
  for(let i=0;i<x.length;i+=n){
    let err=0
    for(let k=i;k<i+n;k++)err+=Math.abs(x[k]-y[k])
    worst=Math.max(worst,err/n)
  }
  assert(worst<3,'Illustration drift '+worst)
  alignment[id]=worst
}
assert.throws(()=>clock(join(base,'short.mov'),a.format),/Short tail/)
assert.throws(()=>mixCut(cut,join(base,'loud.json'),join(base,'rejected-'+process.pid)),/masks dialogue/)
console.log(JSON.stringify({audited:variants,alignment,shift:t-s,roomMatch:end,master:a.master,review:a.review,separation:a.separation},null,2))
