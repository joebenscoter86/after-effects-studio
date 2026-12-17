import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan} from '../../studio/plan.mjs'
import {compile} from '../../studio/compile.mjs'
import {diff} from '../../studio/diff.mjs'
import {host} from './mock-ae.mjs'

const scene=JSON.parse(readFileSync(new URL('../../../product/studio-week/four-queues.json',import.meta.url)))
const graph=compile(plan(scene))
const intent={base:1,ops:[{id:'lanes',field:'count',from:4,to:7}]}
const copy=data=>JSON.parse(JSON.stringify(data))
const layer=(observed,id)=>observed.layers.find(l=>l.id===id)
const prop=(l,name)=>l.property('ADBE Transform Group').property('ADBE '+name)

function setup() {
  const {api,project,load}=host()
  const expected={project:project.file.fsName,root:graph.root,hash:graph.hash}
  assert.ok(api.apply(graph,expected).ok)
  const comp=project.item(2)
  const inspect=()=>copy(api.inspect(graph.root,null,true))
  const receipt={...inspect(),scene}
  const native=id=>comp.layer(layer(inspect(),id).index)
  const send=patch=>copy(api.apply(load(JSON.stringify(patch)),{...expected,hash:patch.hash}))
  return {receipt,comp,project,native,inspect,send}
}

test('native three-way edit preserves layer IDs, reordered layers, artist keys, names, comments, matte and locked tag',()=>{
  const {receipt,comp,project,native,inspect,send}=setup()
  const desk=native('desk')
  prop(desk,'Opacity').setValuesAtTimes([0,1,2],[93,85,98])
  const originalName='Four queues • artist title'
  const lead=native('lanes/01')
  lead.name=originalName
  lead.comment+='\nuser note'
  lead.moveBefore(native('lanes/03'))
  project.item(1).comment+='\nProduction notes'
  const matte=comp.layers.addShape()
  matte.name='Artist matte'
  matte.locked=true
  matte.inPoint=0
  matte.outPoint=3
  const current=inspect()
  const patch=diff(receipt,current,intent)
  assert.ok(patch.ok,JSON.stringify(patch.conflicts))
  assert.deepEqual(patch.created,['lanes/05','lanes/06','lanes/07'])
  assert.equal(patch.added.length,18)
  assert.equal(patch.updated.length,27)
  assert.deepEqual(patch.protected,[{shot:'tag',span:[420,480],protect:['timing','picture']}])
  assert.ok(!patch.touched.includes('end-mark'))
  assert.ok(patch.touched.includes('studio/camera'))
  assert.ok(patch.affected.includes('desk'))
  assert.ok(!patch.touched.includes('desk'))
  assert.match(patch.warnings[0],/frame 24.*captions.*voice/)
  assert.ok(patch.preserved.some(p=>p.id==='desk' && p.field==='opacity'))
  assert.ok(patch.preserved.some(p=>p.id==='lanes/01' && p.field==='name'))
  const after=send(patch)
  assert.ok(after.ok,JSON.stringify(after.conflicts))
  assert.equal(after.revision,2)
  assert.equal(after.layers.length,53)
  assert.equal(after.writeId,patch.hash)
  assert.deepEqual(after.layers.map(l=>l.layerId).filter(id=>current.layers.some(l=>l.layerId===id)),
    current.layers.map(l=>l.layerId))
  assert.deepEqual(after.markers,current.markers)
  assert.equal(lead.name,originalName)
  assert.match(lead.comment,/user note$/)
  assert.match(project.item(1).comment,/Production notes$/)
  assert.equal(layer(after,'end-mark').locked,true)
  const full=inspect()
  assert.deepEqual(layer(full,'desk').fields.opacity,layer(current,'desk').fields.opacity)
  assert.deepEqual(layer(full,'end-mark').fields,layer(receipt,'end-mark').fields)
  assert.equal(full.layers.find(l=>l.layerId===matte.id).name,'Artist matte')
  assert.equal(full.layers.find(l=>l.layerId===matte.id).locked,true)
  for (const [i,sample] of after.landmarks.entries()) {
    const xy=patch.graph.landmarks[i].xy
    assert.ok(Math.hypot(...xy.map((n,j)=>n-sample.xy[j]))<.01)
  }
  const retry=send(patch)
  assert.equal(retry.ok,false)
  assert.deepEqual(retry.applied,[])
  assert.match(retry.conflicts[0],/Stale/)
  assert.deepEqual(inspect(),full)
  assert.equal(diff(receipt,full,intent).ok,false)
})

test('changing the same position after planning refuses before any operation',()=>{
  const {receipt,inspect,send,native}=setup()
  const patch=diff(receipt,inspect(),intent)
  const p=prop(native('lanes/02'),'Position')
  p.setValue([p.value[0]+10,p.value[1]])
  const latest=inspect()
  const refused=send(patch)
  assert.equal(refused.ok,false)
  assert.match(refused.conflicts[0],/changed after planning/)
  assert.deepEqual(refused.applied,[])
  assert.deepEqual(inspect(),latest)
  const fresh=diff(receipt,latest,intent)
  assert.equal(fresh.ok,false)
  assert.ok(fresh.conflicts.some(c=>c.id==='lanes/02' && c.field==='position' && c.resolution))
  assert.deepEqual(send(fresh).applied,[])
  assert.deepEqual(inspect(),latest)
})

test('missing identities, unknown effects, expressions, stale revisions and property conflicts return explicit resolutions',()=>{
  const {receipt,inspect}=setup()
  const current=inspect()
  for (const id of ['lanes/01','lanes/04/guide','end-mark']) assert.match(layer(current,id).fields.art,/^[a-f0-9]{64}$/)
  assert.equal(layer(current,'desk').fields.art,'untouched')
  for (const [field,change] of [
    ['project',o=>o.project='/other.aep'],
    ['revision',o=>o.revision++],
    ['compId',o=>o.compId++],
    ['hash',o=>o.hash='old'],
    ['layerId',o=>o.layers.splice(5,1)],
    ['id',o=>o.layers.push({...o.layers[1],layerId:1099})],
    ['effects',o=>layer(o,'desk').effects=1],
    ['expression',o=>layer(o,'seal').expressions.push('opacity')],
    ['locked',o=>layer(o,'studio/camera').locked=true],
    ['locked',o=>layer(o,'end-mark').locked=false],
    ['art',o=>layer(o,'lanes/04/guide').fields.art='hand drawn'],
    ['art',o=>layer(o,'lanes/02').fields.art='untouched'],
    ['proof',o=>o.proof='edited'],
    ['parentId',o=>layer(o,'lanes/03').parentId=44],
    ['position',o=>layer(o,'lanes/01/page/01').fields.position.values[2][1]+=2],
    ['scale',o=>layer(o,'studio/camera').fields.scale.timing='hand eased'],
  ]) {
    const o=structuredClone(current)
    change(o)
    const result=diff(receipt,o,intent)
    assert.equal(result.ok,false,field)
    assert.deepEqual(result.touched,[])
    assert.ok(result.conflicts.some(c=>c.field===field && c.resolution),JSON.stringify(result.conflicts))
  }
  assert.throws(()=>diff(receipt,current,{base:1,ops:[{field:'remove'}]}),TypeError)
})

test('the same destination needs no write, interrupted writes require inspection',()=>{
  const {receipt,inspect,send,native}=setup()
  const proposed=diff(receipt,inspect(),intent)
  const position=layer(proposed.graph,'lanes/02').position[0].slice(1)
  prop(native('lanes/02'),'Position').setValue(position)
  const agreed=diff(receipt,inspect(),intent)
  assert.ok(agreed.ok)
  assert.ok(!agreed.updated.find(u=>u.id==='lanes/02').fields.includes('position'))
  const camera=prop(native('studio/camera'),'Position')
  camera.removeKey=()=>{throw new Error('injected failure')}
  assert.throws(()=>send(agreed),/injected failure/)
  const blocked=inspect()
  assert.equal(blocked.ok,false)
  assert.match(blocked.conflicts[0],/Unresolved write/)
  assert.equal(send(agreed).ok,false)
})
