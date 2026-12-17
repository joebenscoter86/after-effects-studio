import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync,execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {mkdtempSync,rmSync,readFileSync,writeFileSync,truncateSync} from 'node:fs'
import {contract,reconcile,validateReview,compareSound,movieDigest} from '../../studio/export-review.mjs'
import {seal,sha} from '../../studio/spot.mjs'
const spec={schema:1,id:'one',width:360,height:640,frames:1449,rate:[30,1],basis:'Synthetic sample',
  channels:1,alpha:false,native:true,compId:3,reference:'a'.repeat(64),export:'b'.repeat(64),mode:'strict',
  checks:[{kind:'read',id:'offer',instance:'B',span:[1314,1388],visible:[1120,1343],rect:[.2,.3,.6,.4],expected:'YES',channel:'graphic'}]}
const reading={id:'offer',instance:'B',at:1328,actual:'YES',channel:'graphic',method:'Looked at the exact film',obscured:false}
const native={schema:1,export:spec.export,readings:[reading],plan:{schema:1,compId:3,format:{width:360,height:640,rate:[30,1],frames:1449}},
  pages:{schema:1,chunks:[]}}
const result=(extra=native,plan=spec)=>{
  const issues=[],unknown=[]
  const check=reconcile(contract(plan),extra,(...args)=>issues.push(args),unknown)
  return {issues,unknown,check}
}
test('a reading must belong to the actual visible frame, movie, channel and instance',()=>{
  const portable={...spec,native:false}
  assert.equal(result(native,portable).unknown.length,0)
  for(const patch of [{at:1351},{instance:'A'},{channel:'voice'},{obscured:true}]){
    assert.equal(result({...native,readings:[{...reading,...patch}]},portable).unknown.length,1)
  }
  const problem=result({...native,readings:[{...reading,actual:'NO'}]},portable)
  assert.deepEqual(problem.issues[0].slice(0,3),['offer',1328,1329])
  assert.throws(()=>result({...native,export:spec.reference}),/Stale/)
  assert.throws(()=>result(native,{...spec,compId:4}),/Wrong/)
  assert(result().unknown.some(r=>r.id==='native'))
  assert(result(null).unknown.length>=2)
})
test('time stamps, missing tails, added sound and unavailable cues cannot match',()=>{
  const source=new Int16Array(4800),dst=new Int16Array(4500)
  dst[2000]=10000
  const state={rate:[30,1],frames:3,mode:'strict',channels:1,checks:[{id:'hit',kind:'impact',at:1,
    span:[0,3],minimum:.2,toleranceSamples:2,rect:[0,0,1,1]}]}
  const sample=(pcm,start)=>({pcm,info:{start,samples:pcm.length,channels:1}})
  const issues=[],unknown=[]
  compareSound(state,sample(source,0),sample(dst,10),(...r)=>issues.push(r),unknown)
  assert.deepEqual(issues.map(i=>i[0]),['audio-start','audio-tail','waveform'])
  assert.equal(unknown[0].id,'hit')
})
test('a corrupt or duplicate contract cannot silently narrow the review',()=>{
  for(const patch of [{reference:spec.export},{compId:undefined},{frames:0},{checks:[...spec.checks,...spec.checks]},
    {checks:[{...spec.checks[0],kind:'unknown'}]}])assert.throws(()=>contract({...spec,...patch}))
})
const media=['ffmpeg','ffprobe'].every(bin=>spawnSync(bin,['-version']).status===0)
test('two package replay with a clean hold, 17 visual faults and five sound faults',{skip:!media},t=>{
  const dir=mkdtempSync(join(tmpdir(),'export check '))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const bank=join(dir,'evidence')
  execFileSync(process.execPath,[fileURLToPath(new URL('../../../tools/studio/verify-export.mjs',import.meta.url)),bank],
    {timeout:120000,stdio:'pipe'})
  const get=p=>JSON.parse(readFileSync(join(bank,p+'.json')))
  const report=get('safe-out'),plan=get('safe'),video=join(bank,'safe.mov')
  assert.equal(validateReview(report,video,plan),report.hash)
  const {hash,...value}=report
  assert.throws(()=>validateReview(seal({...value,coverage:{}}),video,plan),/complete/)
  assert.throws(()=>validateReview({...report,frames:17},video,plan),/Changed/)
  assert.throws(()=>validateReview(report,video,{...plan,checks:[]}),/Stale/)
  assert.equal(report.audio.export.samples,336336)
  assert.equal(get('trial-out').audio.export.samples,335280)
})

test('movie checks cover the last partial block and keep separate bounded budgets',t=>{
  const dir=mkdtempSync(join(tmpdir(),'master digest '))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const file=join(dir,'sample.mov')
  const bytes=Buffer.alloc(2*1024*1024+9,37)
  writeFileSync(file,bytes)
  assert.equal(movieDigest(file,true),sha(bytes))
  assert.equal(movieDigest(file),sha(bytes))
  bytes[bytes.length-1]=99
  writeFileSync(file,bytes)
  assert.equal(movieDigest(file,true),sha(bytes))
  assert.throws(()=>movieDigest(dir,true),/reference/)
  truncateSync(file,1_200_000_001)
  assert.throws(()=>movieDigest(file),/delivery/)
  truncateSync(file,4_000_000_001)
  assert.throws(()=>movieDigest(file,true),/reference/)
})
