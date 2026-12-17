import test from 'node:test'
import assert from 'node:assert/strict'
import {host} from './mock-ae.mjs'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {plan} from '../../studio/plan.mjs'
import {compile} from '../../studio/compile.mjs'

const scene = JSON.parse(readFileSync(new URL('../../../product/studio-week/treatments.json',import.meta.url)))
  .treatments.find(t => t.id==='converge').scene
const p = plan(scene)
const graph = compile(p)
const expected = {project:'/owned/shot.aep',root:graph.root,hash:graph.hash}
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const json = value => JSON.parse(JSON.stringify(value))

test('the complete, compact 2D graph is derived from the verified input only', () => {
  const {hash,...body} = graph
  assert.equal(hash,digest(body))
  assert.equal(graph.planHash,p.hash)
  assert.equal(graph.sceneHash,p.sceneHash)
  assert.deepEqual(compile(json(p)),graph)
  assert.equal(graph.layers.length,34)
  assert.equal(graph.layers.filter(l=>l.art==='rail').length,4)
  assert.equal(graph.layers.filter(l=>l.art==='stock').length,12)
  assert.deepEqual(graph.layers.filter(l=>l.locked).map(l=>l.span),[[420,480]])
  assert.deepEqual(graph.shots.map(s=>s.span),[[0,150],[150,300],[300,420],[420,480]])
  assert.deepEqual(graph.markers.map(m=>m.f),[0,24,120,150,168,210,300,330,420])
  assert.match(graph.markers.find(m=>m.f===168).label,/wood.*block/)
  assert.equal(graph.hits.find(hit=>hit.id==='impact').sample,268800)
  assert.ok(JSON.stringify(graph).length<100000)
  assert.equal(graph.layers.filter(l=>l.text).length,0)
  const hit = graph.landmarks.filter(point=>point.f===168)
  assert.deepEqual(hit.map(point=>point.id),['lanes/01/page/01','seal'])
  assert.deepEqual(hit[0].xy,hit[1].xy)
  const stale = json(p)
  stale.frames[168].stamp.at=[.7,.7]
  assert.throws(()=>compile(stale),/Stale/)
  assert.throws(()=>compile(p,{root:'  '}),TypeError)
  assert.throws(()=>compile(plan({...scene,world:{id:'table'}})),/world/)
  const fallback = compile(plan({...scene,plate:'missing.png'}))
  assert.match(fallback.layers.at(-1).text,/BLOCKOUT/)
  assert.ok(fallback.warnings.some(reason=>reason.includes('Missing plate')))
})

test('a custom root isolates a second build and a custom palette reaches native paint groups', () => {
  const second = compile(p,{root:'Second film'})
  assert.notEqual(second.hash,graph.hash)
  assert.deepEqual(second.layers,graph.layers)
  const style={ground:'#011938',paper:'#EDF9FF',accent:'#FFEC10'}
  const rebrand = compile(plan({...scene,style}))
  assert.notEqual(rebrand.hash,graph.hash)
  for (const [key,ink] of [['floor',style.ground],['form',style.paper],['approval',style.accent],['tag',style.accent]])
    assert.ok(rebrand.art[key].some(part=>part[0]===ink))
  assert.deepEqual(rebrand.landmarks,graph.landmarks)
  const seven=structuredClone(scene)
  seven.objects.find(o=>o.kind==='lanes').count=7
  const more=compile(plan(seven))
  assert.deepEqual(more.art.tag,graph.art.tag)
  assert.deepEqual(more.layers.at(-1),graph.layers.at(-1))
})

test('full adapter replay verifies projected key samples, stacking, tags, locks and markers', () => {
  const {api,project,load}=host()
  const g=load(JSON.stringify(graph,null,2))
  const receipt=json(api.apply(g,expected))
  assert.equal(receipt.ok,true)
  assert.equal(project.numItems,2)
  assert.equal(receipt.compId,project.item(2).id)
  assert.deepEqual(receipt.layers.map(l=>l.id),graph.layers.map(l=>l.id).reverse())
  assert.equal(new Set(receipt.layers.map(l=>l.layerId)).size,34)
  assert.deepEqual(receipt.layers.map(l=>l.span),graph.layers.map(l=>l.span).reverse())
  assert.equal(receipt.layers[0].locked,true)
  assert.deepEqual(receipt.markers,graph.markers)
  assert.equal(receipt.landmarks.length,graph.landmarks.length)
  for (const [i,point] of receipt.landmarks.entries()) {
    const ref=graph.landmarks[i]
    assert.ok(point.visible)
    assert.equal(point.id,ref.id)
    assert.equal(point.f,ref.f)
    assert.ok(Math.hypot(...point.xy.map((n,j)=>n-ref.xy[j]))<.01)
  }
  const repeat=api.apply(g,expected)
  assert.equal(repeat.ok,false)
  assert.match(repeat.conflicts[0],/already exists/)
  assert.equal(project.numItems,2)
  assert.deepEqual(json(api.inspect(g.root)).layers,receipt.layers)
  const comp=project.item(2)
  comp.layer(3).comment=comp.layer(2).comment
  assert.match(api.inspect(g.root).conflicts[0],/Duplicate tag/)
})

test('malformed data, wrong project, mismatched hash, root collisions and edits refuse before a write',()=>{
  const {api,load,project}=host()
  assert.throws(()=>load('{"body":(function(){ return 2; })()}'),/Invalid JSON/)
  assert.throws(()=>load('{"__proto__":1}'),/Invalid JSON/)
  assert.throws(()=>load(JSON.stringify({...graph,revision:2})),/Altered graph/)
  const g=load(JSON.stringify(graph))
  for (const wrong of [{project:'/other/project.aep'},{root:'wrong'},{hash:'wrong'}])
    assert.equal(api.apply(g,{...expected,...wrong}).ok,false)
  project.file=null
  assert.equal(api.apply(g,expected).ok,false)
  project.file={fsName:expected.project}
  g.layers[0].position[0][1]+=12
  assert.throws(()=>api.apply(g,expected),/Altered graph/)
  assert.equal(project.numItems,0)
  project.items.addFolder(graph.root)
  assert.equal(api.apply(graph,expected).ok,false)
  assert.equal(project.numItems,1)
})
