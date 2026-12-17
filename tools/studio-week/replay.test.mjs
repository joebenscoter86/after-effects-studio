import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {plan} from '../../plugin/studio/plan.mjs'
import {compile} from '../../plugin/studio/compile.mjs'
import {landmarks} from '../../plugin/studio/timeline.mjs'
import {compareReplay} from './replay.mjs'

const scene=JSON.parse(readFileSync(new URL('../../product/studio-week/treatments.json',import.meta.url)))
  .treatments.find(t=>t.id==='converge').scene
const p=plan(scene)
const graph=compile(p)
const {hash,planHash,sceneHash,root,revision,markers,format}=graph

// Synthetic inputs exercise the comparison rules. Native evidence is collected separately.
function input() {
  const frames=Array.from(new Set(graph.landmarks.map(l=>l.f)),f=>landmarks(p,f))
  const ids=new Map(graph.layers.map(({id},i)=>[id,i+20]))
  const layers=graph.layers.map(({id,locked,parent,span},i)=>({
    id, locked:!!locked, span:[...span], index:graph.layers.length-i,
    parentId:ids.get(parent)??null,layerId:ids.get(id)
  })).reverse()
  const points=graph.landmarks.map(({f,id})=>{
    const {at:[x,y],visible}=frames.find(v=>v.f===f).points.find(q=>q.id===id)
    return {id,f,visible,xy:[x*format.width,y*format.height],index:layers.find(l=>l.id===id).index}
  })
  return [{ok:true,hash,planHash,sceneHash,root,revision,markers:structuredClone(markers),
    layers,landmarks:points,conflicts:[]},{hash:planHash,frames}]
}

test('native inspection and independent browser samples use the output scale',()=>{
  const [native,view]=input()
  native.landmarks[0].xy[1]+=57
  native.markers[0].f++
  const r=compareReplay(graph,{result:native},view)
  assert.deepEqual(r.errors,[])
  assert.equal(r.frames,14)
  assert.equal(r.points.length,23)
  assert.equal(r.maxErrorPx,57)
  assert.throws(()=>compareReplay(graph,{ok:false},view),TypeError)
})

test('unowned layers may intervene without hiding managed stack changes',()=>{
  const [native,view]=input()
  for (const entry of [...native.layers,...native.landmarks]) if (entry.index>=3) entry.index++
  native.layers.splice(2,0,{id:null,layerId:400,index:3})
  const result=compareReplay(graph,native,view)
  assert.deepEqual(result.errors,[])
  assert.equal(result.unmanaged,1)
  native.layers[0].index=2
  native.layers[1].index=1
  assert.equal(compareReplay(graph,native,view).ok,false)
})

for (const [index,[failure,change]] of [
  ['Wrong preview plan',(_,v)=>v.hash='stale'],
  ['Native identity',a=>a.revision++],
  ['Native conflicts',a=>a.conflicts.push('key')],
  ['Missing or mistimed marker',a=>a.markers[0].f+=2],
  ['Stack mismatch',a=>a.layers[0].index++],
  ['Parent mismatch',a=>a.layers[0].parentId=13],
  ['Lock mismatch',a=>a.layers[0].locked=false],
  ['Span mismatch',a=>a.layers[0].span[1]--],
  ['Projection mismatch',a=>a.landmarks[0].xy[0]+=58],
  ['Missing or hidden sample',a=>a.landmarks[0].visible=false],
  ['Missing or hidden sample',(_,v)=>v.frames.shift()],
  ['Missing or hidden sample',(_,v)=>v.frames[0].points.forEach(pt=>pt.at=[])],
  ['Duplicate browser frame',(_,v)=>v.frames.push(v.frames[0])],
  ['Depth mismatch',(_,v)=>v.frames.find(q=>q.f===330).points.forEach(pt=>pt.depth=0)]
].entries()) {
  test('rejects '+failure+' ('+index+')',()=>{
    const inputs=input()
    change(...inputs)
    const result=compareReplay(graph,...inputs)
    assert.equal(result.ok,false)
    assert.ok(result.errors.some(s=>s.startsWith(failure)),result.errors.join(', '))
  })
}
