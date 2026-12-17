import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {copyFileSync,existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {plan} from '../../studio/plan.mjs'
import {compile} from '../../studio/compile.mjs'
import {host} from './mock-ae.mjs'

const scene=JSON.parse(readFileSync(new URL('../../../product/studio-week/four-queues.json',import.meta.url)))
function install(t) {
  const cwd=mkdtempSync(join(tmpdir(),'Independent studio '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  copyFileSync(new URL('../../scripts/studio.mjs',import.meta.url),join(cwd,'studio.mjs'))
  const run=(status,...args)=>{
    const r=spawnSync(process.execPath,['studio.mjs',...args],{cwd,encoding:'utf8'})
    assert.equal(r.status,status,r.stderr||r.stdout)
    return r.stderr
  }
  const write=(name,value)=>writeFileSync(join(cwd,name),JSON.stringify(value))
  const bytes=name=>readFileSync(join(cwd,name))
  write('scene',scene)
  return {run,write,bytes,json:name=>JSON.parse(bytes(name)),exists:name=>existsSync(join(cwd,name))}
}

test('isolated entry binds a first receipt, reports conflicts and can apply the verified proposal',t=>{
  const {run,write,json,exists}=install(t)
  const {project,api,load}=host()
  const graph=compile(plan(scene))
  const expected={project:project.file.fsName,root:graph.root,hash:graph.hash}
  assert.equal(api.apply(graph,expected).ok,true)
  const first=JSON.parse(JSON.stringify(api.inspect(graph.root,null,true)))
  write('first',first)
  const bind=['receipt','scene','--inspection','first','--out','original']
  run(0,...bind)
  assert.deepEqual(json('original'),{...first,scene})
  run(3,...bind)
  write('proposal',{base:1,ops:[{id:'lanes',field:'count',from:4,to:7}]})
  const change=['diff','original','current','proposal','--out']
  const lead=first.layers.find(l=>l.id==='lanes/02')
  const position=project.item(2).layer(lead.index).property('ADBE Transform Group').property('ADBE Position')
  const initial=position.value
  position.setValue([initial[0]+20,initial[1]])
  write('current',api.inspect(graph.root,null,true))
  run(3,...change,'stop')
  assert.equal(json('stop').ok,false)
  assert.equal(json('stop').conflicts[0].field,'position')
  assert.equal(json('stop').graph,undefined)
  position.setValue(initial)
  write('current',api.inspect(graph.root,null,true))
  run(0,...change,'patch')
  const patch=json('patch')
  assert.equal(patch.status,'ready')
  assert.deepEqual(patch.created,['lanes/05','lanes/06','lanes/07'])
  assert.equal(api.apply(load(JSON.stringify(patch)),{...expected,hash:patch.hash}).ok,true)
  write('first',{...first,hash:'old'})
  run(3,...bind.slice(0,-1),'stale')
  assert.equal(exists('stale'),false)
  write('first',api.inspect(graph.root))
  run(2,...bind.slice(0,-1),'shallow')
  run(2,'diff','original','proposal','--out','none')
})

test('isolated entry writes a complete mix and rejects stale geometry and malformed audio options',t=>{
  const {run,write,json,bytes,exists}=install(t)
  run(0,'plan','scene','--out','plan')
  const build=['sound','plan','--out']
  run(0,...build,'dry')
  const base=json('dry/cues.json')
  const initial=base.cues.find(c=>c.id==='impact')
  assert.equal(initial.frame,168)
  write('edits',{impact:{offsetFrames:12}})
  run(0,...build,'shift','--dialogue','dry/dialogue.wav','--edits','edits')
  const shifted=json('shift/cues.json')
  assert.equal(shifted.cues.find(c=>c.id==='impact').sample-initial.sample,19200)
  assert.deepEqual(bytes('shift/'+initial.file),bytes('dry/'+initial.file))
  assert.deepEqual(bytes('shift/paper.wav'),bytes('dry/paper.wav'))
  assert.deepEqual(json('shift/markers.json'),shifted.markers)
  run(0,...build,'silent','--mute','yes')
  assert.ok(bytes('silent/mix.wav').subarray(44).every(b=>!b))
  assert.deepEqual(json('silent/markers.json'),[])
  run(3,...build,'dry')
  assert.deepEqual(json('dry/cues.json'),base)
  run(2,...build,'bad','--mute','sometimes')
  run(2,...build,'bad','--dialogue','edits')
  run(2,...build,'bad','--edits','missing')
  write('plan',{...json('plan'),hash:'changed'})
  run(3,...build,'bad')
  assert.equal(exists('bad'),false)
})
