import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,writeFileSync,rmSync,existsSync,appendFileSync} from 'node:fs'
import {execFileSync,spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {sha} from '../../studio/spot.mjs'
import {guard,bounded,validateCommission} from '../../studio/supervise.mjs'
import {stalls} from '../../studio/cadence.mjs'

test('check short source stalls between moves while leaving long intentional rests alone',()=>{
  assert.deepEqual(stalls([0,0,0,0,125,2,0,4,140,0,0,78,9,0,100]),[[4,8],[8,11]])
  assert.deepEqual(stalls([0,1,1,200,0,300,0,0,0,0,0,0,200,0,0]),[])
})

const job={schema:1,owner:'desk',id:'puzzle',requires:'portable',brief:'Can we open this puzzle?',
  source:{file:'a.mov',sha256:'a'.repeat(64)},words:['Find','the','key'].map((w,i)=>({w,f:40*i,end:40*i+8})),
  limits:{wallMs:180000,reviewMs:90000,stageMs:30000,attempts:4,humanSeconds:0,cents:0}}
test('reserve, owner scope, zero spend and attempt limits are enforced before dispatch',()=>{
  validateCommission(job)
  const l=job.limits
  guard(l,60000,'direct',1,0)
  guard(l,60001,'revise',2,0)
  for(const [t,s,n,h] of [[60001,'direct',1,0],[150001,'judge',3,0],[-20,'direct',0,0],[0,'intake',4,0],[0,'direct',0,1]])
    assert.throws(()=>guard(l,t,s,n,h))
  for(const alt of [{limits:{...l,cents:1}},{script:'echo'},{owner:'../x'},{source:{...job.source,file:'../x.mov'}},
    {source:{...job.source,file:'https://test.mov'}},{limits:{...l,reviewMs:l.wallMs}}])
    assert.throws(()=>validateCommission({...job,...alt}))
})
const temporary=t=>{
  const cwd=mkdtempSync(join(tmpdir(),'private rehearsal '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  return cwd
}
test('a slow worker and an in-flight cancel stop only this job',{skip:process.platform==='win32'},async t=>{
  const dir=temporary(t),script=join(dir,'delay.mjs')
  writeFileSync(script,'setTimeout(()=>{},5500)')
  await assert.rejects(bounded(script,[],Date.now()+160,()=>false),/time/)
  const started=Date.now()
  await assert.rejects(bounded(script,[],Date.now()+3000,()=>Date.now()-started>140),/Cancelled/)
})
const media=process.platform!=='win32'&&['ffmpeg','ffprobe'].every(s=>spawnSync(s,['-version']).status===0)
test('a portable studio resumes at boundaries, protects the original and rejects stale or damaged evidence',{skip:!media},t=>{
  const cwd=temporary(t),path=p=>join(cwd,p)
  const put=(p,v)=>writeFileSync(path(p),JSON.stringify(v))
  const read=p=>JSON.parse(readFileSync(path(p)))
  const run=(code,...args)=>{
    const res=spawnSync(process.execPath,[fileURLToPath(new URL('../../scripts/desk.mjs',import.meta.url)),...args],{cwd,timeout:60000})
    assert.equal(res.status,code,String(res.stderr)+String(res.stdout))
    return JSON.parse(res.stdout)
  }
  put('job.json',job)
  assert.match(run(3,'begin','missing','job.json').reason,/Missing recording/)
  put('native.json',{...job,requires:'blender'})
  assert.match(run(3,'begin','native','native.json').reason,/unavailable/)
  execFileSync('ffmpeg',['-nostdin','-v','error','-f','lavfi','-i','testsrc2=s=180x320:r=30:d=4',
    '-f','lavfi','-i','sine=frequency=310:duration=4:sample_rate=48000','-c:a','pcm_s16le','-c:v','libx264','a.mov'],{cwd})
  put('job.json',{...job,source:{file:'a.mov',sha256:sha(readFileSync(path('a.mov')))}})
  const first=run(0,'begin','work','job.json')
  assert.deepEqual(read('work/morning.json').steps[0].inspect,[])
  assert.throws(()=>run(0,'cadence','a.mov','119','cadence.json'))
  assert.equal(first.next,'direct')
  assert.equal(run(0,'status','work').parent,first.parent)
  const art={schema:1,id:'key',kind:'passage',revision:1,mechanism:'type',panel:.56,focus:.5,span:[0,120],
    style:{paper:'#ffebca',accent:'#eab169',ground:'#101a2c'},cards:job.words.map(({w,f},i)=>({at:f,lead:0,word:w,
      lines:[['LOOK','HERE'],['FIND','IT'],['YOUR','KEY']][i]}))}
  const direct={owner:job.owner,parent:first.parent,stage:'direct',humanSeconds:0,data:{options:['Name it','Hide it'],chosen:'Name it',
    reason:'Clearer instruction.',scene:art,clips:[{id:'whole',source:'take',span:[0,120],keep:true}]}}
  put('cross.json',{...direct,owner:'other'})
  assert.match(run(3,'advance','work','cross.json').reason,/owner/)
  assert(!existsSync(path('work/attempt-2')))
  put('direction.json',direct)
  const second=run(0,'advance','work','direction.json')
  assert.equal(second.next,'revise')
  assert.match(run(3,'advance','work','direction.json').reason,/parent/)
  assert.equal(run(0,'status','work').parent,second.parent)
  const action={owner:job.owner,parent:second.parent,stage:'revise',humanSeconds:0,
    data:{viewer:'agent',method:'Synthetic fixture only',silent:'Look for something',heard:'Test tone',
      issue:'The object is unclear',prediction:'Can they name it?',frame:56,edit:{shot:'beat-1',field:'copy',from:'IT',to:'THE KEY'}}}
  put('reply.json',action)
  const third=run(0,'advance','work','reply.json')
  assert.equal(third.next,'judge')
  const m=read('work/morning.json')
  assert.equal(m.steps[2].protected,80)
  const answers={ballot:m.steps[2].ballot,viewer:'agent',method:'Synthetic fixture only',votes:[{id:'pair-1',
    a:'Find the key',b:'Find the key',reading:{a:'understood',b:'understood'},reason:'Control',pick:'tie'}]}
  put('decision.json',{owner:job.owner,parent:third.parent,stage:'judge',humanSeconds:0,data:{answers,judgment:'Retain both, original first.'}})
  const last=run(0,'advance','work','decision.json')
  assert.equal(last.status,'review')
  assert.equal(last.next,null)
  const record=read('work/morning.json')
  assert.equal(record.steps[3].view,record.steps[1].film)
  assert.equal(record.steps[3].audits.length,2)
  assert.equal(run(0,'status','work').parent,last.parent)
  assert.equal(read('work/morning.json').elapsedMs,record.elapsedMs)
  assert.equal(record.elapsedMs,read('work/attempt-4/receipt.json').finished-read('work/plan.json').started)
  appendFileSync(path('work/attempt-2/work/film/stems/mix.wav'),'changed')
  assert.match(run(3,'status','work').reason,/Changed/)
  run(0,'begin','other','job.json')
  run(0,'cancel','other')
  assert.equal(run(3,'status','other').status,'cancelled')
  assert(!existsSync(path('other/attempt-2')))
})
