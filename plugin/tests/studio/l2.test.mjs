import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {compile} from '../../studio/compile.mjs'
import {plan} from '../../studio/plan.mjs'

const sample = new URL('../../../product/studio-week/treatments.json',import.meta.url)
function local(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'Studio replay '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  copyFileSync(new URL('../../scripts/studio.mjs',import.meta.url),join(cwd,'studio.mjs'))
  copyFileSync(sample,join(cwd,'ideas.json'))
  function run(status, ...args) {
    const r = spawnSync(process.execPath,['studio.mjs',...args],{cwd,encoding:'utf8'})
    assert.equal(r.status,status,r.stderr||r.stdout)
    return r.stderr
  }
  const read = name => readFileSync(join(cwd,name),'utf8')
  const write = (name, input) => writeFileSync(join(cwd,name), Buffer.isBuffer(input) ? input : JSON.stringify(input))
  return {run, read, write, json: name=>JSON.parse(read(name)), exists:name=>existsSync(join(cwd,name))}
}

test('choose, preview and compile one scene in a package with no source tree', t=>{
  const {run, json, read, write, exists} = local(t)
  const chosen = json('ideas.json').treatments[0].scene
  run(0,'select','ideas.json','--out','choice.json')
  assert.deepEqual(json('choice.json'),chosen)
  run(0,'select','ideas.json','--direction','overflow','--out','other.json')
  assert.equal(json('other.json').direction,'overflow')
  run(0,'plan','choice.json','--out','frames.json')
  run(0,'preview','frames.json','--out','review')
  run(0,'compile','frames.json','--out','graph.json','--root','Studio replay 01')
  const graph=json('graph.json')
  assert.equal(graph.root,'Studio replay 01')
  assert.deepEqual(graph, JSON.parse(JSON.stringify(compile(plan(chosen),{root:graph.root}))))
  assert.ok(read('review/index.html').includes(graph.planHash))
  run(3,'compile','frames.json','--out','graph.json')
  const modified=json('frames.json')
  modified.frames[168].stamp.press=0
  write('changed.json',modified)
  run(3,'compile','changed.json','--out','bad.json')
  assert.ok(!exists('bad.json'))
  assert.deepEqual(json('graph.json'),graph)
})

test('reject ambiguous choices and unsupported or repeated flags before writing', t=>{
  const {run, json, write, exists} = local(t)
  const ideas=json('ideas.json')
  run(2,'select','ideas.json','--out','bad','--direction','unknown')
  run(2,'validate','ideas.json','--out','bad')
  run(2,'select','ideas.json','--out','bad','--out','bad')
  run(2,'select','ideas.json','--audio','a.wav','--out','bad')
  ideas.treatments[0].id='overflow'
  write('ideas.json',ideas)
  run(2,'compare','ideas.json','--out','bad')
  run(2,'select','ideas.json','--out','bad')
  assert.ok(!exists('bad'))
})

function silence() {
  const samples=48000 * 16
  const wav=Buffer.alloc(44+samples*2)
  wav.write('RIFF'); wav.writeUInt32LE(wav.length-8,4); wav.write('WAVEfmt ',8)
  wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22)
  wav.writeUInt32LE(48000,24); wav.writeUInt32LE(96000,28)
  wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34)
  wav.write('data',36); wav.writeUInt32LE(samples*2,40)
  return wav
}

test('one offline comparison embeds only explicitly supplied media and inert captions', t=>{
  const {run, read, write, exists} = local(t)
  const compare = ['compare','ideas.json','--out','board','--audio','guide.wav','--captions','cues.json']
  run(0,'compare','ideas.json','--out','silent')
  assert.ok(!read('silent/index.html').includes('UklGRi'))
  run(2,...compare)
  write('guide.wav',Buffer.from('invalid'))
  write('cues.json',[])
  run(2,...compare)
  write('guide.wav',silence())
  write('cues.json',[{span:[400,500],text:'off the end'}])
  run(2,...compare)
  assert.ok(!exists('board'))
  const bait='</script><script>window.caption="oops"</script>'
  write('cues.json',[{span:[24,55],text:bait}])
  run(0,...compare)
  const page=read('board/index.html')
  assert.ok(page.includes(silence().toString('base64')))
  assert.ok(!page.includes(bait))
  run(3,...compare)
  assert.equal(read('board/index.html'),page)
})
