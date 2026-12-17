import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,readFileSync,appendFileSync,rmSync,statSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync,execFileSync} from 'node:child_process'
import {changes,protect,merge} from '../../studio/branch.mjs'

const base={schema:1,id:'doors',kind:'passage',revision:1,mechanism:'type',panel:.56,focus:.5,span:[0,120],
  style:{paper:'#ffebca',accent:'#eab169',ground:'#101a2c'},
  cards:['First','Second','Third'].map((word,i)=>({at:40*i+6,lead:6,word,lines:['OPEN','THE DOOR']}))}
const artist=structuredClone(base)
artist.revision++;artist.cards[0].tag='KEEP';artist.cards[1].lines[0]='UNLOCK'
const edits=[{shot:'beat-1',field:'headline',from:'OPEN',to:'CLOSE'},
  {shot:'beat-1',field:'copy',from:'THE DOOR',to:'THE BACK DOOR'},
  {shot:'beat-1',field:'lead',from:6,to:9}]
const request={schema:1,branch:'back',intent:'Open the back door.',locks:[[0,27],[91,120]],edits}

test('manual collisions stop. resolve the exact observation or branch without replacing the artist',()=>{
  const result=merge(base,artist,request)
  assert.equal(result.conflicts.length,1)
  assert.equal(result.conflicts[0].now,'UNLOCK')
  for(const choice of ['keep','branch']){
    const input=structuredClone(request)
    input.edits[0].resolution={choice,reason:'Make a copy.',observed:'UNLOCK'}
    const merged=merge(base,artist,input)
    assert.equal(merged.target.cards[1].lines[0],choice==='keep'?'UNLOCK':'CLOSE')
    assert.equal(merged.target.cards[0].tag,'KEEP')
    assert.equal(artist.cards[1].lines[0],'UNLOCK')
    input.edits[0].resolution.observed='OTHER'
    assert.throws(()=>merge(base,artist,input),/exact/)
  }
})
test('overlapping changes use half-open locks. unsupported operations or stale anchors stop',()=>{
  const picture=changes('ABCDE','ABFGX')
  assert.deepEqual(picture,[[2,5]])
  protect({picture,sound:[]},[[0,2]],5)
  assert.throws(()=>protect({picture,sound:[]},[[1,3]],5),/protected/)
  assert.throws(()=>protect({picture,sound:[[0,2]]},[[0,1]],5),/protected/)
  for(const value of [{field:'script'},{shot:'beat-9'},{to:'length is far too long'},{from:'other'},{extra:1}]){
    assert.throws(()=>merge(base,base,{...request,edits:[{...edits[0],...value}]}))
  }
  assert.throws(()=>merge(base,base,{...request,edits:[...edits,edits[0]]}))
  const shifted=structuredClone(artist);shifted.cards[0].at++
  assert.throws(()=>merge(base,shifted,request),/anchors/)
})

const media=['ffmpeg','ffprobe'].every(bin=>spawnSync(bin,['-version']).status===0)
test('real branch matches predicted master, preserves manual fields, survives retry and refuses stale media',{skip:!media},t=>{
  const cwd=mkdtempSync(join(tmpdir(),'studio branch '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const path=f=>join(cwd,f),get=f=>JSON.parse(readFileSync(path(f)))
  const put=(f,v)=>writeFileSync(path(f),JSON.stringify(v))
  const cli=(name,...args)=>JSON.parse(execFileSync(process.execPath,[
    fileURLToPath(new URL('../../scripts/'+name+'.mjs',import.meta.url)),...args],{cwd,timeout:60000,stdio:'pipe'}))
  const make=(...args)=>cli('production',...args)
  const desk=(...args)=>cli('desk',...args)
  execFileSync('ffmpeg',['-v','error','-nostdin','-f','lavfi','-i','testsrc2=size=180x320:rate=30:duration=4',
    '-f','lavfi','-i','sine=frequency=270:duration=4:sample_rate=48000','-c:a','pcm_s16le','-c:v','libx264','actor.mov'],{cwd})
  const words=base.cards.map(c=>({w:c.word,f:c.at,end:c.at+9}))
  put('source.json',{schema:1,locked:true,assets:[{id:'a',role:'take',file:'actor.mov',words}]})
  const {sourceHash}=make('ingest','source.json','lock.json')
  put('edit.json',{schema:1,sourceHash,clips:[{id:'all',source:'a',span:[0,120],keep:true}]})
  make('cut','lock.json','.','edit.json','take')
  put('base.json',base);put('manual.json',artist)
  const p=make('draw','take','base.json','one'),q=make('redraw','one','two','manual.json')
  const change={...request,base:p.hash,observed:q.hash,edits:edits.slice(1)}
  put('change.json',change)
  const forecast=desk('impact','one','two','change.json','plan.json')
  const revise=op=>desk(op,'one','two','plan.json','three')
  const r=revise('revise')
  assert.equal(r.state,'verified')
  assert.equal(r.receipt.locked,56)
  assert.deepEqual(r.receipt.observed.picture,forecast.delta.picture)
  assert.equal(get('three/movie/scene.json').cards[1].lines[0],'UNLOCK')
  const stat=()=>statSync(path('three/movie/review.mp4')).mtimeMs,original=stat()
  assert.deepEqual(revise('inspect'),r)
  assert.deepEqual(revise('revise'),r)
  assert.equal(stat(),original)
  appendFileSync(path('three/movie/review.mp4'),'x')
  assert.throws(()=>revise('inspect'),/Changed drawing/)
})
