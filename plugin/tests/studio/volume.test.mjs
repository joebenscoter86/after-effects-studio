import test from 'node:test'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,writeFileSync,rmSync,appendFileSync} from 'node:fs'
import {solidFrame,volumePlan} from '../../studio/volume.mjs'
import {construct} from '../../studio/mechanisms.mjs'
import {sound} from '../../studio/sound.mjs'
import {verify} from '../../studio/spot.mjs'
const job={schema:1,id:'sample',revision:1,width:180,height:240,frames:132,hit:95,bounce:.076,object:'press',
  title:'SEEN',orbit:[-28,336],finish:{paint:'#126269',alloy:'#edb75e'}}
const frame=(j,n)=>solidFrame(j,n).evidence

test('press linkage reaches the card on the exact audio sample, then uncovers the imprint',()=>{
  const plan=volumePlan(job)
  verify(plan,'mechanism')
  assert.equal(sound(plan).manifest.cues[0].sample,152000)
  const a=frame(job,0),b=frame(job,52),c=frame(job,95),d=frame(job,130)
  assert.equal(a.visible.rear,0)
  assert.ok(b.visible.rear>200)
  assert.equal(b.visible.spring,0)
  assert.ok(b.landmarks.rear.depth<b.landmarks.front.depth)
  assert.ok(a.landmarks.rear.depth>a.landmarks.front.depth)
  assert.deepEqual(c.landmarks.contact.world,c.landmarks.stock.world)
  assert.equal(c.exposures,1)
  assert.equal(b.exposures,3)
  assert.equal(c.visible.imprint,0)
  assert.ok(d.visible.imprint>0)
  for(const e of [a,b,c,d]){
    assert.ok(e.floorShadow>0&&e.occluded>0)
    assert.ok(e.bounds.every(v=>v>0&&v<1))
  }
  const later={...job,hit:102}
  assert.equal(frame(later,30).raw,frame(job,30).raw)
  assert.notEqual(frame(later,95).raw,c.raw)
  assert.equal(frame(later,102).gap,0)
  assert.equal(sound(volumePlan(later)).manifest.cues[0].sample,163200)
})

test('hinged case shares the lighting and projection code, with independent geometry and a damped rebound',()=>{
  const watch={...job,object:'compass'}
  const opening=frame(watch,0),back=frame(watch,52),impact=frame(watch,95),last=frame(watch,130)
  assert.ok(opening.visible.needle>0)
  assert.equal(back.visible.needle,0)
  assert.ok(back.visible.outside>0)
  assert.equal(impact.joint,0)
  assert.equal(last.visible.dial,0)
  const after=construct(watch,97).pose
  assert.ok(after.gap>0&&last.gap<.001)
  assert.ok(construct({...watch,bounce:.385},97).pose.gap>4*after.gap)
  assert.deepEqual(opening.landmarks.hinge.world,impact.landmarks.hinge.world)
  const changed=frame({...watch,finish:{...watch.finish,paint:'#ff2244'}},0)
  assert.deepEqual(changed.landmarks,opening.landmarks)
  assert.notEqual(changed.raw,opening.raw)
  assert.equal(frame(watch,0).raw,opening.raw)
})

test('bound the render and reject unsupported inputs before opening output',()=>{
  for(const patch of [{title:''},{orbit:[0,580]},{object:'unknown'},{path:'outside'},{frames:1e7},
    {width:8192},{finish:{paint:'bad'}},{hit:9},{bounce:1.1}])
    assert.throws(()=>volumePlan({...job,...patch}))
  assert.throws(()=>solidFrame(job,-1))
})

const available=['ffmpeg','ffprobe'].every(b=>spawnSync(b,['-version']).status===0)
test('both packages carry the same portable volume renderer',{skip:!available},t=>{
  const cwd=mkdtempSync(join(tmpdir(),'mechanism '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const root=fileURLToPath(new URL('../../scripts/finish.mjs',import.meta.url))
  const second=fileURLToPath(new URL('../../../claude/comp-room/scripts/finish.mjs',import.meta.url))
  assert.deepEqual(readFileSync(root),readFileSync(second))
  const run=(...args)=>spawnSync(process.execPath,args,{cwd,encoding:'utf8',timeout:100000})
  writeFileSync(join(cwd,'input.json'),JSON.stringify({...job,frames:80,hit:55,orbit:[-28,15]}))
  const result=run(root,'volume','input.json','a')
  assert.equal(result.status,0,result.stderr)
  const redo=run('a/finish.mjs','revolve','a','b')
  assert.equal(redo.status,0,redo.stderr)
  assert.equal(JSON.parse(redo.stdout).hash,JSON.parse(result.stdout).hash)
  appendFileSync(join(cwd,'a/scene.json'),'\n')
  const reject=run(second,'revolve','a','c')
  assert.equal(reject.status,2)
  assert.match(reject.stderr,/Changed source/)
})
