import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {sha,verify} from '../../studio/spot.mjs'
import {writePcm16} from '../../studio/wav.mjs'
import {prepareFollow,tracker,follow} from '../../studio/follow.mjs'
import {position,prepareCues,assessHit,locate} from '../../studio/locate.mjs'

const common={schema:1,width:128,height:80,rate:[30,1],frames:30,export:'c'.repeat(64)}
const p={...common,cell:4,span:[0,30],body:[[110,0,0],[255,120,130]],dominant:[0,56],
  minPixels:80,maxPixels:420,maxTravel:12,maxRatio:2,
  accent:{color:[[185,185,160],[255,255,255]],minPixels:10}}
function pic(x,options={}){
  const a=Buffer.alloc(128*80*4,22)
  function draw(x,w=16,color=[225,31,41,255]){
    for(let y=28;y<44;y++)for(let i=x;i<x+w;i++){
      a.set(!options.plain&&i>=x+6&&i<x+10?[242,230,208,255]:color,4*(y*128+i))
    }
  }
  if(x!==null)draw(x,options.width,options.color)
  if(options.extra)draw(100)
  return a
}

test('follow the same two-color mark through travel, an edge, a gap, a copy, a size change and a missing stripe',()=>{
  const see=tracker(p)
  assert.deepEqual(see(0,pic(12)).center,[20,36])
  assert.deepEqual(see(1,pic(16)).reasons,[])
  assert.deepEqual(see(2,pic(36)).reasons,['jump'])
  assert.deepEqual(see(3,pic(36,{extra:true})).reasons,['duplicate'])
  assert.deepEqual(see(4,pic(null)).reasons,['missing'])
  assert.deepEqual(see(5,pic(0)).reasons,['edge'])
  assert.deepEqual(see(6,pic(8,{plain:true})).reasons,['accent'])
  assert.deepEqual(see(7,pic(8,{width:40})).reasons,['oversize','size'])
  assert.deepEqual(see(8,pic(16,{color:[150,114,95,255]})).reasons,['missing'])
})

test('a guide only checks the observation and cannot suppress a competing object',()=>{
  const plan={...p,span:[4,6],guide:[[16,36,5],[108,36,5]]}
  const see=tracker(plan)
  const frame=pic(8,{extra:true})
  const row=see(4,frame)
  assert.equal(row.count,2)
  assert.deepEqual(see(5,frame).reasons,['duplicate'])
  assert.equal(row.center,undefined)
  assert.deepEqual(tracker(plan)(4,pic(100)).reasons,['off-path'])
  assert.equal(row.runnerUp,192)
})

test('bound the raster, clock, cell, accent, guide and movement contract before decode',()=>{
  for(const bad of [{span:[1,31]},{guide:[]},{maxTravel:0},{maxRatio:1},{maxPixels:79},{dominant:[4,1]},
    {width:8192,height:8192},{cell:1},{frames:6000},{rate:[0,1]},{body:[[260,0,0],[255,0,0]]},
    {export:null},{accent:{color:p.body,minPixels:2}}])assert.throws(()=>prepareFollow({...p,...bad}))
})

function chirp(n=4800){
  return Int16Array.from({length:n},(_,i)=>Math.round(11000*Math.sin(i*.052+i*i*.000021)*Math.sin(Math.PI*i/n)))
}
const q={...common,tolerance:100,minimum:.35,margin:.04,cues:[
  {id:'tap',at:15,hit:5,span:[5,8],source:'e'.repeat(64)}
]}
const track=(...times)=>{
  const a=new Int16Array(48000)
  for(const t of times)a.set(chirp(),t)
  return a
}
const reference=track(8000)

test('independent full search recovers a nudged recording including the final sample',()=>{
  for(const start of [0,17,11255,43200]){
    const hit=position(track(start),chirp())
    assert.equal(hit.start,start)
    assert.ok(hit.peak>.999&&hit.other<.1)
  }
  assert.throws(()=>position(track(300),new Int16Array(3000)),/Silent/)
})

test('distinguish repeated sound, no sound, disagreement between channels and a changed target',()=>{
  const inspect=(a,b=track(24000),c=q.cues[0])=>assessHit(q,c,[a,b],[reference,reference])
  const row=inspect(track(23899))
  assert.deepEqual(row.reasons,['shift'])
  assert.deepEqual(row.channels.map(s=>s.delta),[-101,0])
  assert.deepEqual(inspect(track(23900)).reasons,[])
  const repeat=inspect(track(4000,24000))
  assert.deepEqual(repeat.reasons,['ambiguous'])
  assert.equal(repeat.channels[0].delta,null)
  assert.equal(inspect(track()).channels[0].sample,null)
  assert.ok(inspect(track()).reasons.includes('weak'))
  const offset=inspect(track(24000),track(24000),{...q.cues[0],span:[4,9],hit:6,at:16})
  assert.equal(offset.channels[1].sample,25600)
  assert.deepEqual(offset.reasons,[])
})

test('reject duplicate IDs, mismatched counts, unverifiable windows and weak limits',()=>{
  const cue=q.cues[0]
  for(const bad of [{cues:[cue,cue]},{cues:[{...cue,hit:8}]},{cues:[{...cue,at:30}]},{cues:[{...cue,span:[5,6]}]},
    {cues:[]},{margin:0},{minimum:0},{tolerance:3000},{cues:[{...cue,source:'x'}]}]){
    const z={...q,...bad}
    assert.throws(()=>prepareCues(z,z.cues))
  }
  assert.throws(()=>prepareCues(q,[]))
})

test('decode a real H.264/AAC, find the missing and stripped frames and locate the printed cue',async t=>{
  const root=mkdtempSync(join(tmpdir(),'moving object '))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const film=join(root,'proof.mp4'),wav=join(root,'hit.wav'),cue=join(root,'cue.wav')
  writeFileSync(wav,writePcm16(track(24000),48000,1))
  writeFileSync(cue,writePcm16(reference,48000,1))
  const input=Buffer.concat(Array.from({length:30},(_,i)=>pic(i===10?null:12+2*i,{plain:i===15})))
  execFileSync('ffmpeg',['-nostdin','-v','error','-f','rawvideo','-s','128x80','-r','30','-pixel_format','rgba',
    '-i','pipe:0','-i',wav,'-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k',film],{input})
  const digest=sha(readFileSync(film))
  const report=await follow({...p,cell:8,export:digest},film)
  verify(report,'follow')
  assert.equal(report.checked,30)
  assert.deepEqual(report.issues,[{at:10,reasons:['missing']},{at:15,reasons:['accent']}])
  const hitPlan={...q,export:digest,cues:[{...q.cues[0],source:sha(readFileSync(cue))}]}
  const sound=locate(hitPlan,film,[cue])
  verify(sound,'locate')
  assert.equal(sound.state,'matched')
  assert.ok(Math.abs(sound.rows[0].channels[0].delta)<=1)
  assert.throws(()=>locate(hitPlan,film,[wav]),/Cue changed/)
  await assert.rejects(follow(p,film),/changed/)
})
