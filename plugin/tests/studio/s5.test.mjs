import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn,spawnSync} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mkdtempSync,readFileSync,writeFileSync,rmSync,readdirSync,unlinkSync,symlinkSync} from 'node:fs'

function fixture(t,changes={},host='plugin') {
  const cli=fileURLToPath(new URL('../../../'+host+'/scripts/studio.mjs',import.meta.url))
  const cwd=mkdtempSync(join(tmpdir(),'recovery '))
  t.after(()=>rmSync(cwd,{force:true,recursive:true}))
  const path=name=>join(cwd,name)
  const write=(name,value)=>writeFileSync(path(name),typeof value==='string'?value:JSON.stringify(value))
  const identity={owner:'local',controller:'lead',build:'local-build',project:'/owned/film.aep'}
  const single={id:'add',before:'clean',after:'one-master',ms:100,cents:0,output:'new.mp4',playable:true}
  const job={schema:1,...identity,approved:true,limits:{ms:120000,cents:0,attempts:6},
    inputs:['picture','last.mp4'],playable:'last.mp4',steps:[single],...changes}
  write('job.json',job)
  write('picture','fake test input')
  write('last.mp4','stand-in for prior verified bytes')
  const file='work/run.json'
  function run(code,...args){
    // Only the disposable planner process dies, after durable publication. Its caller gets no result.
    const kill=code==='kill'
    const opts=kill?['--import','data:text/javascript,'+encodeURIComponent(
      "process.once('beforeExit',()=>process.kill(process.pid,'SIGKILL'))")]:[]
    const r=spawnSync(process.execPath,[...opts,cli,...args],{cwd,encoding:'utf8'})
    if(kill){assert.equal(r.signal,'SIGKILL',r.stderr);return}
    assert.equal(r.status,code,r.stderr||r.stdout)
    return r.stderr||r.stdout
  }
  const start=(code=0)=>run(code,'begin','job.json','--out','work')
  const resume=(code=0)=>JSON.parse(run(code,'resume',file))
  const send=(op,phase,state,code=0,extra={})=>{
    write('event.json',{...identity,op,phase,state,...extra})
    return run(code,'checkpoint',file,'--event','event.json')
  }
  return {path,write,run,start,resume,send,cli,identity,file,cwd}
}

test('kill the local planner after each boundary and recover exactly one verified receipt in both packages',t=>{
  for(const host of ['plugin','claude/comp-room']){
    const f=fixture(t,{},host)
    f.start('kill')
    const {op,next}=f.resume()
    assert.equal(next,'preflight')
    f.send(op,'sent','clean','kill')
    f.write('new.mp4','one completed write')
    assert.equal(f.resume().next,'inspect')
    assert.match(f.send(op,'sent','clean',3),/refused/)
    assert.match(f.send(op,'observed','none',3,{ms:45}),/match/)
    f.send(op,'observed','one-master','kill',{ms:45})
    assert.equal(f.resume().next,'verify')
    assert.equal(f.resume().playable,'last.mp4')
    f.send(op,'verified','one-master','kill')
    const done=f.resume()
    assert.equal(done.next,'done')
    assert.equal(done.dispatch,false)
    assert.equal(done.playable,'new.mp4')
    assert.equal(done.attempts,1)
    assert.equal(done.receipts.length,1)
    assert.match(f.send(op,'verified','one-master',3),/completed/)
    assert.deepEqual(f.resume(),done)
    assert.equal(readdirSync(f.path('work')).length,4)
    assert.equal(readFileSync(f.path('last.mp4'),'utf8'),'stand-in for prior verified bytes')
  }
})

test('two competing CLI writers can receive at most one dispatch',async t=>{
  const f=fixture(t)
  f.start()
  f.write('event.json',{...f.identity,op:f.resume().op,phase:'sent',state:'clean'})
  const send=async()=>{
    const proc=spawn(process.execPath,[f.cli,'checkpoint',f.file,'--event','event.json'],{cwd:f.cwd})
    let output=''
    proc.stdout.on('data',b=>output+=b)
    const [code]=await once(proc,'close')
    return [code,output?JSON.parse(output).dispatch:false]
  }
  assert.deepEqual((await Promise.all([send(),send()])).sort(),[[0,true],[3,false]])
  assert.equal(f.resume().next,'inspect')
})

test('identity, postcondition and media changes suspend dispatch and keep the previous version',t=>{
  const f=fixture(t)
  f.start()
  const {op}=f.resume()
  for(const k of ['project','owner','controller','build'])
    assert.match(f.send(op,'sent','clean',3,{[k]:'other'}),/changed/)
  assert.match(f.send(op,'sent','changed',3),/match/)
  assert.equal(f.resume().attempts,0)
  f.send(op,'sent','clean')
  assert.match(f.send(op,'observed','one-master',3,{ms:45}),/Missing/)
  f.write('new.mp4','first')
  f.send(op,'observed','one-master',0,{ms:45})
  f.write('new.mp4','changed')
  assert.match(f.resume(3).reason,/changed/)
  f.send(op,'verified','one-master',3)
  f.send(op,'unresolved',undefined,0,{reason:'partial output'})
  assert.equal(f.resume(3).reason,'partial output')
  assert.equal(f.resume(3).playable,'last.mp4')
  f.send(op,'sent','clean',3)
})

test('input loss, symlink substitution, output collision and journal tampering fail closed',t=>{
  const f=fixture(t)
  f.start()
  const {op}=f.resume()
  unlinkSync(f.path('picture'))
  assert.match(f.resume(3).reason,/Missing/)
  symlinkSync(f.path('last.mp4'),f.path('picture'))
  f.send(op,'sent','clean',3)
  unlinkSync(f.path('picture'))
  f.write('picture','other')
  assert.match(f.resume(3).reason,/Changed/)
  f.write('picture','fake test input')
  f.write('new.mp4','existing')
  assert.match(f.resume(3).reason,/exists/)
  unlinkSync(f.path('new.mp4'))
  f.send(op,'sent','clean')
  f.write('work/000001.json',{})
  assert.match(f.run(3,'resume',f.file),/digest/)
  f.send(op,'sent','clean',3)
})

const steps=[1,2,3,4].map(i=>({id:'test-'+i,before:'v'+i,after:'v'+(i+1),ms:1000,cents:3,group:'same'}))
test('cost, wall time, attempts and the two successive slowdown breaker stop new dispatch',t=>{
  for(const [limits,reason,n] of [
    [{ms:180000,cents:7,attempts:6},/Cost cap/,1],
    [{ms:180000,cents:20,attempts:1},/Attempt cap/,1],
    [{ms:180000,cents:20,attempts:6},/twice/,3]
  ]){
    const f=fixture(t,{limits,steps})
    f.start()
    for(let i=0;i<n;i++){
      const {op}=f.resume()
      assert.equal(JSON.parse(f.send(op,'sent',steps[i].before)).dispatch,true)
      f.send(op,'observed',steps[i].after,0,{ms:[10,21,25][i]})
      f.send(op,'verified',steps[i].after)
    }
    const end=f.resume(3)
    assert.match(end.reason,reason)
    assert.equal(end.reservedCents,n*3)
    assert.equal(end.attempts,n)
    f.send(end.op,'sent',steps[n].before,3)
  }
  for(const [change,reason] of [
    [{approved:false},/Approval/],
    [{steps},/Cost cap/],
    [{limits:{ms:100,cents:0,attempts:1}},/wall time/]
  ]) {
    const f=fixture(t,change)
    f.start()
    const state=f.resume(3)
    assert.match(state.reason,reason)
    assert.equal(state.attempts,0)
    f.send(state.op,'sent',change.steps?'v1':'clean',3)
  }
})

test('invalid estimates, reused targets and repeated operation IDs are rejected before planning',t=>{
  for(const changes of [
    {steps:[steps[0],steps[0]]},
    {steps:[{...steps[0],output:'last.mp4'}]},
    {steps:[{...steps[0],output:'../outside'}]},
    {steps:[{...steps[0],cents:.01}]},
    {limits:{ms:90000,cents:-1,attempts:3}}
  ]) fixture(t,changes).start(2)
})
