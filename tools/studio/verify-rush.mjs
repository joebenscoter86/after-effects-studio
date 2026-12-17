// Compare complete receipts and the actual decoded movies for the retained CR-12 drill.
import {join,resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {auditRush} from '../../plugin/studio/rush.mjs'

const [base,control]=process.argv.slice(2).map(p=>resolve(p))
assert(base&&control,'Supply the rush matrix and the CR-08 press directory.')
const read=file=>JSON.parse(readFileSync(file))
const get=id=>read(join(base,id,'rush.json'))
const compare=(a,b)=>assert.deepEqual(a.outputs,b.outputs)
const root=get('cold-1'),full=root.rows[4].frames
const ids=['cold-1','warm-1','cold-2','warm-2','cold-3','warm-3']
for(const id of [...ids,'later','font','source','independent']){
  auditRush(join(base,id))
  if(ids.includes(id)){
    compare(root,get(id))
    assert(get(id).rows.every(r=>r.cached===id.startsWith('warm')))
  }
}
const old=read(join(control,'geometry.json')).frames
assert.deepEqual(full.map(f=>f.raw),old.map(f=>f.raw))
const labels={entry:0,turn:12,profile:36,back:56,compression:78,down:90,fast:93,touch:95,rebound:98,release:104,
  rise:110,reveal:116,read:126,exit:131}
const samples={}
let rays=0,pixelDifferences=0,max=0
for(const row of root.rows){
  for(const [i,f] of row.frames.entries()){
    const expected=full[f.f]
    if(row.stage!=='sketch'&&row.stage!=='look')assert.equal(f.f,i)
    assert.deepEqual(f.view,expected.view)
    assert.equal(f.impact,f.f===95)
    assert.equal(f.phase,expected.phase)
    for(const [id,l] of Object.entries(expected.landmarks)){
      const b=f.landmarks[id]
      assert(b.ray)
      assert.equal(l.ray,b.ray)
      if(row.stage!=='export'){
        rays++
        if(l.front!==b.front)pixelDifferences++
      }
      max=Math.max(max,Math.hypot(.75*(l.screen[0]-b.screen[0]),l.screen[1]-b.screen[1]))
    }
  }
  if(['sketch','look'].includes(row.stage))continue
  samples[row.stage]=Object.fromEntries(Object.entries(labels).map(([name,index])=>{
    const f=row.frames[index]
    for(const id of ['handle','contact'])assert.equal(f.landmarks[id].front,full[index].landmarks[id].front)
    return [name,[index,f.landmarks.handle.front,f.landmarks.contact.front]]
  }))
}
assert(max<.03)
const later=get('later'),font=get('font'),source=get('source')
assert(later.rows[4].frames[101].impact&&!later.rows[4].frames[95].impact)
for(const i of [1,2,4]){
  assert.equal(later.rows[i].rendered[0],77)
  assert.equal(font.rows[i].rendered[0],101)
  assert.equal(source.rows[i].rendered.length,0)
  const hashes=r=>r.rows[i].frames.map(f=>f.raw)
  assert.deepEqual(hashes(root).slice(0,77),hashes(later).slice(0,77))
  assert.deepEqual(hashes(later).slice(0,101),hashes(font).slice(0,101))
  assert.notDeepEqual(hashes(later),hashes(font))
  assert.deepEqual(hashes(font),hashes(source))
}
const video=id=>execFileSync('ffmpeg',['-v','error','-i',join(base,id,'master.mov'),'-map','0:v','-c','copy','-f','hash','-']).toString()
assert.equal(video('font'),video('source'))
assert.notEqual(source.outputs['mix.wav'],font.outputs['mix.wav'])
assert.equal(later.outputs['mix.wav'],font.outputs['mix.wav'])
assert.notEqual(later.outputs['mix.wav'],root.outputs['mix.wav'])
compare(source,get('independent'))
const timings={}
for(const group of ['cold','warm']){
  const logs=ids.filter(id=>id.startsWith(group)).map(id=>read(join(base,'tests',id+'.json')))
  function stats(list){return list.sort((a,b)=>a-b).slice(1).map(x=>Math.round(x*100)/100)}
  timings[group]={setup:stats(logs.map(s=>s.setup)),total:stats(logs.map(s=>s.total))}
  for(const [i,{stage}] of logs[0].stages.entries())
    timings[group][stage]={elapsed:stats(logs.map(s=>s.stages[i].elapsed)),stage:stats(logs.map(s=>s.stages[i].ms))}
}
console.log(JSON.stringify({timings,max,rays,pixelDifferences,samples},null,2))
