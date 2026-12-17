import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {schedule,record,recipe,frameSpec,build} from '../../studio/rush.mjs'
import {solidFrame} from '../../studio/volume.mjs'

const scene={schema:1,id:'mark',revision:1,object:'press',frames:84,hit:54,width:360,height:480,orbit:[-32,-12],
  title:'PROOF',finish:{paint:'#126269',alloy:'#edb75e'},bounce:.076}
const spec={schema:1,scene,font:'stroke',seed:0,grade:[1,1,1],look:80,audio:null}
const scratch=t=>{
  const path=mkdtempSync(join(tmpdir(),'rush-'))
  t.after(()=>rmSync(path,{recursive:true,force:true}))
  return path
}

test('each moving tier samples the same shutter on every frame including the fast stroke',()=>{
  assert.equal(recipe(spec).hits[0].sample,54*1600)
  for(const stage of ['blockout','animatic','export']){
    const {entries}=schedule(spec,'engine',stage)
    assert.equal(entries.length,scene.frames)
    assert(entries.every(({f},i)=>f===i))
  }
  assert.equal(schedule(spec,'engine','look').entries[0].key,schedule(spec,'engine','export').entries[80].key)
  assert.throws(()=>recipe({...spec,grade:[1,NaN,1]}),/RGB/)
  assert.throws(()=>recipe({...spec,look:84}),/look frame/)
  assert.throws(()=>recipe({...spec,audio:{file:'bad'}}),/permitted/)
  assert.throws(()=>recipe({...spec,font:'other'}),/lettering/)
})

test('keys protect the camera, variable lettering, full shutter, grain, grade and renderer',()=>{
  const frame=(s,f=80,renderer='v1')=>frameSpec(s,renderer,180,1,f)
  const edit={...spec,scene:{...scene,hit:60}}
  const type={...spec,font:'condensed'}
  assert.deepEqual(frame(spec,35),frame(edit,35))
  assert.notDeepEqual(frame(spec,36),frame(edit,36))
  assert.deepEqual(frame(spec,53),frame(type,53))
  assert.notDeepEqual(frame(spec,54),frame(type,54))
  for(const v of [{grade:[1.1,1,1]},{seed:2},{scene:{...scene,orbit:[0,180]}}])assert.notDeepEqual(frame(spec),frame({...spec,...v}))
  assert.notDeepEqual(frame(spec),frame(spec,80,'v2'))
  const compass={...spec,scene:{...scene,object:'compass'}}
  assert.notDeepEqual(frame(compass,2),frame({...compass,scene:{...compass.scene,hit:60}},2))
})

test('exact rays follow the moving handle regardless of raster sampling',()=>{
  const a=solidFrame({...scene,font:'stroke',width:180,height:240},52)
  const b=solidFrame({...scene,font:'stroke'},52)
  for(const [id,p] of Object.entries(a.evidence.landmarks)){
    assert.equal(typeof p.ray,'string')
    assert.equal(p.ray,b.evidence.landmarks[id].ray)
    assert.deepEqual(p.screen,b.evidence.landmarks[id].screen)
  }
  assert.equal(a.evidence.landmarks.handle.ray,'arm')
})

test('cached pixels reject a wrong key, damaged media or malformed names',t=>{
  const root=scratch(t),a='1'.repeat(64),b='2'.repeat(64)
  const value={bytes:Buffer.from([255,0,1]),info:{f:3}}
  assert.equal(record(root,a),null)
  assert.deepEqual(record(root,a,value),value)
  assert.throws(()=>record(root,'../'),/cache key/)
  assert.throws(()=>record(root,a,value),/EEXIST/)
  const raw=readFileSync(join(root,a+'.bin'))
  writeFileSync(join(root,b+'.bin'),raw)
  assert.throws(()=>record(root,b),/key mismatch/)
  raw[raw.length-1]++
  writeFileSync(join(root,b+'.bin'),raw)
  assert.throws(()=>record(root,b),/Stale cache/)
})

test('source substitution fails before any existing work is touched',async t=>{
  const root=scratch(t),file=join(root,'job.json')
  const audio={file:'bed.wav',sha256:'0'.repeat(64),rights:'owned',note:'test'}
  writeFileSync(file,JSON.stringify({...spec,audio}))
  writeFileSync(join(root,audio.file),'changed')
  await assert.rejects(build(file,root,root),/Stale audio/)
})
