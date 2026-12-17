import test from 'node:test'
import assert from 'node:assert/strict'
import {realpathSync,mkdtempSync,writeFileSync,readFileSync,rmSync,existsSync,copyFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {spawnSync,execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {score} from '../../studio/score.mjs'

const cli=fileURLToPath(new URL('../../scripts/production.mjs',import.meta.url))
const hosts=[cli,fileURLToPath(new URL('../../../claude/comp-room/scripts/production.mjs',import.meta.url))]
const read=p=>JSON.parse(readFileSync(p))
const put=(p,v)=>writeFileSync(p,JSON.stringify(v))
const sheet={events:[{id:'tap',material:'wood',frame:9}]}
const job={schema:1,id:'lantern',mode:'motion',revision:true,format:{fps:24,frames:24,width:96,height:128},
  limits:{cents:0,wallMs:180000,stageMs:20000,attempts:4},files:{picture:'plate.mov',sound:'sound.json',newPicture:'change.mp4',newSound:'test.json',repairPicture:'alt.mp4'}}
const tools=['ffprobe','ffmpeg'].every(b=>spawnSync(b,['-version']).status===0)
function fixture(t,spec=job){
  const dir=mkdtempSync(join(realpathSync(tmpdir()),'Comp Room test '))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const p=k=>join(dir,k)
  put(p('job.json'),spec);put(p('sound.json'),sheet)
  const run=(...argv)=>spawnSync(process.execPath,argv,{cwd:dir,encoding:'utf8',timeout:60000})
  const start=(...more)=>run(cli,'start','job.json','run',...more)
  const resume=(host=cli)=>run(host,'resume','run')
  return {run,start,resume,p,report:()=>read(p('run/morning.json'))}
}
function movie(path,color){
  execFileSync('ffmpeg',['-v','error','-nostdin','-f','lavfi','-i','color=c='+color+':size=96x128:rate=24:duration=1',
    '-an','-c:v','libx264','-pix_fmt','yuv420p',path])
}
test('missing artwork, cost and attempt limits fail closed without starting a native process',t=>{
  const a=fixture(t)
  assert.equal(a.start().status,3)
  assert.equal(a.report().status,'waiting')
  assert.equal(a.report().attempts,0)
  assert.equal(a.start().status,2)
  for(const [limits,status] of [[{cents:4},2],[{wallMs:24000},3],[{attempts:0},2]]){
    const b=fixture(t,{...job,limits:{...job.limits,...limits}})
    put(b.p('plate.mov'),{})
    assert.equal(b.start().status,status)
    if(status===3)assert.match(b.report().reason,/reserve/)
    assert.equal(existsSync(b.p('run/attempt-1')),false)
  }
  const c=fixture(t,{...job,command:'run me'})
  assert.equal(c.start().status,2)
  assert.equal(a.run(cli,'native','bogus').status,2)
})
test('one click cannot overwrite another controller or bypass a changed receipt',t=>{
  const a=fixture(t)
  a.start()
  put(a.p('run/active.json'),{pid:42})
  assert.equal(a.resume().status,2)
  assert.equal(read(a.p('run/active.json')).pid,42)
  const b=fixture(t)
  b.start()
  const file=b.p('run/production.json'),plan=read(file)
  plan.job.limits.attempts=40;put(file,plan)
  assert.match(b.resume().stderr,/Receipt changed/)
})
test('a moved contact keeps its exact sound, and saturated scores are trimmed',()=>{
  const mix=(frame,count=1)=>score(job.format,{events:Array.from({length:count},(_,i)=>({...sheet.events[0],id:'event-'+i,frame}))})
  const a=mix(2),b=mix(8)
  assert.equal(b.hits[0].sample-a.hits[0].sample,12000)
  assert.deepEqual(a.wav.subarray(44,44+48000),b.wav.subarray(44+48000,44+96000))
  assert.ok(mix(2,40).trimDb<0)
  assert.throws(()=>mix(24),/Invalid/)
  assert.throws(()=>score(job.format,{events:[...sheet.events,...sheet.events]}),/repeated/)
})
test('a cold second package resumes, rejects the wrong visible result, checks one repair and builds AE plans',{skip:!tools},t=>{
  const a=fixture(t)
  movie(a.p('plate.mov'),'black')
  const first=a.start('--one')
  assert.equal(first.status,0,first.stdout+first.stderr)
  const original=a.report().steps[0].hash
  assert.equal(a.resume(hosts[1]).status,3)
  assert.equal(a.report().status,'waiting')
  movie(a.p('change.mp4'),'green');movie(a.p('alt.mp4'),'red')
  put(a.p('test.json'),{...sheet,checks:[{frame:8,points:[[10,10]],count:1,rgb:[255,0,0],tolerance:12}]})
  const result=a.resume(hosts[1])
  assert.equal(result.status,0,result.stdout+result.stderr)
  const report=a.report()
  assert.equal(report.status,'review')
  assert.equal(report.steps[0].hash,original)
  assert.equal(report.steps[1].repaired,true)
  assert.deepEqual(report.steps[1].checks,[{frame:8,before:0,observed:1,expected:1}])
  assert.equal(a.resume().status,0)
  assert.equal(a.report().attempts,3)
  const seq=a.run(cli,'sequence','out','run')
  assert.equal(seq.status,0,seq.stderr)
  assert.equal(read(a.p('out/revision.json')).media[0].path,a.p('alt.mp4'))
  assert.equal(a.run(cli,'sequence','out','run').status,2)
  put(a.p('run/attempt-2/film.mp4'),{})
  assert.equal(a.resume().status,3)
  assert.match(a.report().reason,/Changed/)
  assert.equal(a.run(cli,'sequence','again','run').status,2)
})
test('a second wrong picture stops with the original intact and no further dispatch after the cap',{skip:!tools},t=>{
  const a=fixture(t,{...job,limits:{...job.limits,attempts:2}})
  movie(a.p('plate.mov'),'green')
  for(const k of ['change.mp4','alt.mp4'])copyFileSync(a.p('plate.mov'),a.p(k))
  put(a.p('test.json'),{...sheet,checks:[{frame:3,points:[[10,10]],count:1,rgb:[255,0,0],tolerance:12}]})
  assert.equal(a.start().status,3)
  assert.match(a.report().reason,/No further correction/)
  assert.ok(existsSync(a.report().links['original cut']))
  assert.equal(a.report().links['revision cut'],undefined)
  assert.equal(a.resume().status,3)
  assert.match(a.report().reason,/Attempt limit/)
})
test('a spoken job tells the host which role needs which input',t=>{
  const a=fixture(t,{schema:1,id:'voice',mode:'recording',files:{take:'voice.mov',claims:'source.json'},limits:job.limits})
  assert.equal(a.start().status,3)
  assert.equal(a.report().next.role,'source listener')
  assert.equal(a.report().next.missing.claims,a.p('source.json'))
})
