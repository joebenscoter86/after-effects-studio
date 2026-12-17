import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,writeFileSync,rmSync,symlinkSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {inventory,route,routeSequence,requireRoute} from '../../studio/routes.mjs'
import {seal,verify,sha} from '../../studio/spot.mjs'

const code=seal({kind:'tools',schema:1,missing:[],node:'24'})
const simulation=(a,b)=>{
  const app={version:'1.0',verified:'simulated'}
  return seal({schema:1,kind:'capabilities',scope:'simulation',code,ae:a?app:null,blender:b?app:null})
}
const request=()=>{
  const scene=JSON.parse(readFileSync(new URL('../../../product/studio-week/four-queues.json',import.meta.url)))
  const shots=scene.shots.map(({id},i)=>({id,objects:[{id:['lanes','seal','desk','end-mark'][i],
    role:['graphic','model','model','graphic'][i],edit:'source'}],prefer:[[],['blender'],['ae','blender'],['ae']][i]}))
  shots[2].objects.push({id:'lanes',role:'graphic',edit:'source'})
  return {schema:1,scene,shots}
}
const local=inventory(code)
const digestFile=path=>sha(readFileSync(path))
function temp(t){
  const root=mkdtempSync(join(tmpdir(),'cr-routing-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  return root
}

test('one unchanged v1 scene across four configurations with reasons and editable controls',()=>{
  const work=request(),before=JSON.stringify(work)
  for(const [ae,blender,names] of [
    [false,false,'code code code code'],[true,false,'code code ae ae'],
    [false,true,'code blender blender code'],[true,true,'code blender blender-ae ae']]){
    const caps=simulation(ae,blender),plan=route(work,caps)
    verify(plan,'route')
    assert.equal(plan.status,'planned')
    assert.equal(plan.shots.map(s=>s.route.name).join(' '),names)
    assert.deepEqual(plan.shots[1].samples,[240000,480000])
    for(const s of plan.shots){
      assert.equal(s.rejected.length,3)
      assert.ok(s.rejected.every(r=>r.reasons.length))
      assert.equal(s.route.objects.length,work.shots.find(r=>r.id===s.id).objects.length)
    }
    if(ae&&blender){
      assert.deepEqual(plan.shots[2].route.objects.map(o=>o.control),['mesh','native-shape'])
      assert.equal(plan.shots[2].route.objects[0].linkedInAe,true)
    }
    assert.throws(()=>requireRoute(plan,work,caps,'code'),/Simulations/)
  }
  assert.equal(JSON.stringify(work),before)
})

test('hold hard promises without downgrading or guessing an effect',()=>{
  const work=request()
  work.shots[0].need=['movie','aep']
  work.shots[1].objects[0].edit='mesh'
  work.shots[2].effects=['unknown-effect']
  work.shots[3].alpha='straight'
  work.shots[3].objects[0].edit='native-shape'
  const held=route(work,local)
  assert.equal(held.status,'hold')
  assert.ok(held.shots.every(s=>!s.route&&s.rejected.length===4))
  assert.match(JSON.stringify(held),/Unsupported effect unknown-effect/)
  const both=route(work,simulation(true,true))
  assert.deepEqual(both.shots.map(s=>s.route?.name),['ae','blender',undefined,'ae'])
  assert.throws(()=>requireRoute(held,work,local,'code'),/unavailable/)
})

test('lost Blender replans affected shots only, with pinned bytes protected across repeat decisions',t=>{
  const root=temp(t),work=request(),first=route(work,simulation(true,true))
  const caps=simulation(true,false),ctx={root,digestFile,previous:first}
  assert.deepEqual(route(work,caps,ctx).shots.map(s=>s.state),['unchanged','replan','replan','unchanged'])
  writeFileSync(join(root,'plate'),'art')
  work.preserve=[{id:'jam',approval:'review-1',file:'plate',sha256:sha('art')}]
  const kept=route(work,caps,ctx)
  assert.equal(kept.shots[1].state,'preserve')
  assert.equal(kept.shots[1].route.name,'blender')
  assert.throws(()=>route({...work,preserve:[]},caps,{...ctx,previous:kept}),/existing approval/)
  work.scene.shots[1].aim='Different'
  assert.equal(route(work,caps,ctx).shots[1].state,'hold')
  work.scene=request().scene
  writeFileSync(join(root,'plate'),'changed')
  assert.equal(route(work,caps,ctx).shots[1].state,'hold')
  assert.throws(()=>route(work,local,ctx),/separate/)
})

test('reject missing fonts and changed or linked caches, even under an intact pinned plate',t=>{
  const root=temp(t),work=request(),ctx={root,digestFile}
  const font={id:'font',file:'font.otf',kind:'font',sha256:sha('font')}
  const cache={id:'cache',file:'data',kind:'cache',sha256:sha('data')}
  work.assets=[font,cache];work.shots[0].assets=['font'];work.shots[1].assets=['cache']
  writeFileSync(join(root,'data'),'data')
  const c=simulation(true,true),missing=route(work,c,ctx)
  assert.equal(missing.shots[0].state,'hold')
  assert.match(JSON.stringify(missing),/missing font/)
  writeFileSync(join(root,'font.otf'),'font')
  const previous=route(work,c,ctx)
  assert.equal(previous.status,'planned')
  assert.equal(route(work,local,ctx).shots[0].state,'hold')
  writeFileSync(join(root,'plate'),'plate')
  work.preserve=[{id:'jam',file:'plate',approval:'ok',sha256:sha('plate')}]
  writeFileSync(join(root,'data'),'bad')
  assert.equal(route(work,c,{...ctx,previous}).shots[1].state,'hold')
  symlinkSync(join(root,'font.otf'),join(root,'linked'))
  font.file='linked'
  assert.equal(route(work,c,{...ctx,previous}).shots[0].state,'hold')
  font.file='../linked'
  assert.throws(()=>route(work,c,ctx),/Invalid asset/)
})

test('revalidate the request, capabilities, evidence and executable path at point of use',()=>{
  const work=request(),plan=route(work,local)
  requireRoute(plan,work,local,'code')
  assert.throws(()=>requireRoute(plan,work,local,'ae'),/unavailable/)
  assert.throws(()=>requireRoute(plan,work,{...local,scope:'simulation'},'code'),/Changed/)
  assert.throws(()=>requireRoute(plan,work,inventory(seal({schema:1,kind:'tools',missing:['aac']})),'code'),/unavailable/)
  work.scene.format.rate=[30000,1001]
  assert.deepEqual(route(work,local).shots[1].samples,[240240,480480])
  assert.throws(()=>requireRoute(plan,work,local,'code'),/unavailable/)
  work.shots[0].objects[0].id='x'
  assert.throws(()=>route(work,local),/Unknown object/)
  work.scene.shots[1].span[0]--
  assert.throws(()=>route(work,local),/Partition/)
})

test('legacy explicit native sequences require the bridge and report linked plates only',()=>{
  const graph={hash:sha('job'),format:request().scene.format,media:[{id:'plate 01',sha256:sha('p')}],
    layers:[{media:'plate 01',span:[0,480]}]}
  const plan=routeSequence(graph,code)
  assert.equal(plan.scope,'requested-bridge')
  assert.equal(plan.shots[0].route.name,'ae')
  assert.equal(plan.shots[0].route.objects[0].control,'linked')
  graph.layers[0].media='other'
  assert.throws(()=>routeSequence(graph,code),/binding/)
})

test('bundled route command saves holds to fresh files without invoking native apps',t=>{
  const root=temp(t),work=request()
  work.shots[2].need=['aep']
  writeFileSync(join(root,'work.json'),JSON.stringify(work))
  const cli=fileURLToPath(new URL('../../scripts/production.mjs',import.meta.url))
  const run=(...args)=>spawnSync(process.execPath,[cli,...args],{cwd:root,encoding:'utf8'})
  const probe=run('inventory','inventory.json','--code-only')
  assert.equal(probe.status,0,probe.stderr)
  const args=['route','work.json','inventory.json','decisions.json'],r=run(...args)
  assert.equal(r.status,3,r.stderr)
  const path=join(root,'decisions.json'),first=readFileSync(path)
  verify(JSON.parse(first),'route')
  assert.equal(run(...args).status,2)
  assert.deepEqual(readFileSync(path),first)
})
