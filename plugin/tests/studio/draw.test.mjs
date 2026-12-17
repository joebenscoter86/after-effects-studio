import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,cpSync,rmSync,appendFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {execFileSync,spawnSync} from 'node:child_process'
import {extractPlan,panelPainter} from '../../studio/extract.mjs'
import {verify,sha} from '../../studio/spot.mjs'
import {sound} from '../../studio/sound.mjs'

const scene=()=>({schema:1,id:'audit',revision:1,kind:'extract',span:[0,175],panel:.56,focus:.5,
  sources:[1,8,11,14,20],open:'PAGES',result:'QUOTES',timing:{spread:22,mark:53,hit:133},
  style:{paper:'#f5ead6',ground:'#0d181e',accent:'#ff733e'}})
const map={hash:'test',format:{width:360,height:640,frames:180,rate:[30000,1001],audioHz:48000,channels:1},
  words:[{w:'Record',f:1,end:10}],screens:[]}

test('attached highlights preserve identity through the transfer without overlapping',()=>{
  const p=extractPlan(scene(),map)
  verify(p,'extract')
  assert.equal(p.frames.length,175)
  for(const f of p.frames){
    assert.deepEqual(f.marks.map(m=>m.page),scene().sources)
    assert.equal(f.sample,Math.round(f.f*48000*1001/30000))
    const visible=f.marks.filter(m=>m.select>0)
    for(let i=0;i<visible.length;i++)for(const b of visible.slice(i+1)){
      const a=visible[i]
      const projected=m=>m.h+Math.abs(Math.sin(m.angle))*m.w
      assert.ok(Math.abs(a.x-b.x)>(a.w+b.w)/2||Math.abs(a.y-b.y)>(projected(a)+projected(b))/2,
        'marks touch on frame '+f.f)
    }
  }
  assert.equal(p.frames.at(-1).marks.at(-1).r,1)
  assert.equal(p.frames.at(-1).pages.every(m=>m.fade===0),true)
})

test('no silent substitution for bad ranges, baked art, unsupported copy or missing holds',()=>{
  for(const [patch,re] of [[{span:[4,175]},/word/],[{open:'Mixed case'},/uppercase/],
    [{sources:[1,8,8,10,14]},/ascending/],[{kind:'html'},/schema/],[{panel:.2},/ratio/],
    [{timing:{spread:11,mark:18,hit:169}},/hold/],[{script:'unsafe'},/Expected/]])
    assert.throws(()=>extractPlan({...scene(),...patch},map),re)
  assert.throws(()=>extractPlan(scene(),{...map,screens:[{cut:[30,40]}]}),/screens/)
})

test('seeking is stateless and a revised contact moves the actual sound on a rational clock',()=>{
  const a=scene(),b=scene()
  b.timing.hit+=6
  b.result='EXCERPTS'
  const [p,q]=[a,b].map(job=>extractPlan(job,map))
  const left=panelPainter(p),right=panelPainter(q)
  const final=sha(left.paint(170))
  assert.equal(sha(left.paint(51)),sha(right.paint(51)))
  assert.notEqual(final,sha(right.paint(170)))
  assert.equal(final,sha(left.paint(170)))
  const [m,n]=[p,q].map(plan=>sound(plan,{edits:plan.edits}))
  const land=mix=>mix.manifest.cues.find(c=>c.id==='land')
  const move=land(n).sample-land(m).sample
  assert.ok([9609,9610].includes(move))
  assert.ok(m.files[land(m).file].equals(n.files[land(n).file]))
  assert.ok(m.files['wood.wav'].subarray(44,-move*2).equals(n.files['wood.wav'].subarray(44+move*2)))
})

const media=['ffmpeg','ffprobe'].every(bin=>spawnSync(bin,['-version']).status===0)
test('a relocated package redraws from the recording alone and rejects input drift',{skip:!media},t=>{
  const cwd=mkdtempSync(join(tmpdir(),'offline film '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const at=f=>join(cwd,f),json=f=>JSON.parse(readFileSync(at(f)))
  const put=(name,value)=>writeFileSync(at(name),JSON.stringify(value))
  const hosts=['../../scripts/production.mjs','../../../claude/comp-room/scripts/production.mjs']
    .map(name=>fileURLToPath(new URL(name,import.meta.url)))
  function cli(i,...args){
    const run=spawnSync(process.execPath,[hosts[i]??i,...args],{cwd,encoding:'utf8',timeout:60000})
    assert.equal(run.status,0,run.stderr)
    return JSON.parse(run.stdout)
  }
  assert.deepEqual(cli(0,'tools').missing,[])
  execFileSync('ffmpeg',['-nostdin','-v','error','-f','lavfi','-i','testsrc2=size=180x320:rate=30:duration=6',
    '-f','lavfi','-i','sine=frequency=200:duration=6:sample_rate=48000','-c:a','pcm_s16le','-c:v','libx264','actor.mov'],{cwd})
  put('input.json',{schema:1,locked:true,assets:[{id:'a',role:'take',file:'actor.mov',words:[{w:'Test',f:2,end:10}]}]})
  const {sourceHash}=cli(0,'ingest','input.json','lock.json')
  put('keep.json',{schema:1,sourceHash,clips:[{id:'all',source:'a',span:[0,180],keep:true}]})
  cli(0,'cut','lock.json','.','keep.json','take')
  put('art.json',scene())
  cli(1,'draw','take','art.json','one')
  const original=json('one/delivery.json')
  verify(original,'drawing')
  assert.equal(original.format.frames,175)
  mkdirSync(at('portable'))
  for(const f of ['input','production.mjs','delivery.json','scene.json'])
    cpSync(at('one/'+f),at('portable/'+f),{recursive:true})
  const cmd=at('portable/production.mjs')
  assert.ok(cli(cmd,'redraw','portable','two').unchanged)
  assert.deepEqual(json('two/delivery.json'),original)
  const b=scene()
  b.result='LINES'
  b.timing.hit+=6
  put('alt.json',b)
  cli(0,'redraw','portable','three','alt.json')
  const changed=json('three/delivery.json')
  assert.deepEqual(original.graphics.slice(0,90),changed.graphics.slice(0,90))
  assert.notEqual(original.graphics.at(-1),changed.graphics.at(-1))
  assert.equal(changed.outputs['stems/dialogue.wav'],original.outputs['stems/dialogue.wav'])
  assert.notEqual(changed.outputs['stems/wood.wav'],original.outputs['stems/wood.wav'])
  appendFileSync(at('portable/input/voice.wav'),'changed')
  const bad=spawnSync(process.execPath,[cmd,'redraw','portable','unsafe'],{cwd,encoding:'utf8'})
  assert.equal(bad.status,2)
  assert.match(bad.stderr,/Changed rough cut/)
})
