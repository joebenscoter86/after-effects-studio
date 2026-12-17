import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,readFileSync,existsSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {prepare,record,reveal,validateView} from './first-view.mjs'

const example={session:'token',silent:'sha',duration:15,fps:30}
const response=(p=example)=>({schema:1,session:p.session,silent:p.silent,duration:p.duration,
  position:p.duration,wallSeconds:p.duration,ended:true,account:'A paper boat crossed the canal.',
  playback:'complete',dropped:0,marks:[{kind:'attention',time:p.duration/2}]})

test('times refer to the movie clock and interruptions survive without a fabricated score',()=>{
  const r=response()
  r.playback='interrupted'
  r.marks=[{kind:'confused',time:3.0496},{kind:'attention',time:7.2506}]
  const kept=validateView(example,r)
  assert.deepEqual(kept.marks.map(m=>m.frame),[91,217])
  assert.equal(kept.playback,'interrupted')
  assert.equal(kept.score,undefined)
  for(const changed of [
    {session:'other'},{silent:'changed'},{account:'  '},{ended:false},{position:12},
    {duration:16},{wallSeconds:4},{playback:null},{dropped:-1},{marks:r.marks.toReversed()},
    {marks:[{kind:'attention',time:15}]},{marks:[{kind:'choice',time:4}]},
  ])assert.throws(()=>validateView(example,{...r,...changed}))
})

function make(t){
  const root=mkdtempSync(join(tmpdir(),'screening test '))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const input=join(root,'revealing title.mp4'), q=join(root,'question.txt'),out=join(root,'round one')
  const reply=join(root,'reply.json'),answer=join(root,'answer.txt')
  const prompt='What was sailing?'
  writeFileSync(q,prompt)
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','color=c=orange:s=240x136:r=30:d=1',
    '-f','lavfi','-i','sine=frequency=587:sample_rate=48000:duration=1','-c:v','libx264',
    '-pix_fmt','yuv420p','-c:a','aac','-metadata','title=SECRET','-metadata','artist=MAKER',input])
  const first=prepare(out,input,q)
  const plan=JSON.parse(readFileSync(join(out,'private.json')))
  const send=r=>writeFileSync(reply,JSON.stringify(r))
  send(response(plan))
  return {out,input,q,reply,answer,first,plan,prompt,send}
}

test('question, audio and source name stay out of the first packet, with separate locked accounts',t=>{
  const {out,input,q,reply,answer,first,plan,prompt}=make(t)
  assert.throws(()=>prepare(out,input,q))
  const show=join(out,'show')
  assert.deepEqual(readdirSync(show).sort(),['index.html','picture.mp4'])
  const probe=file=>execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_type:stream_tags:format_tags','-of','json',file],{encoding:'utf8'})
  const index=readFileSync(join(show,'index.html'),'utf8')
  const silent=probe(join(show,'picture.mp4'))
  assert.doesNotMatch(index+silent,/SECRET|MAKER|revealing title|What was sailing|audio/)
  assert.ok(!index.includes(plan.nonce))
  assert.ok(index.includes(first.session))
  writeFileSync(answer,'A paper boat.')
  assert.throws(()=>reveal(out,input,'x',answer))
  assert.throws(()=>record(out,input,reply,'phone'),/simulation/)
  const {digest,question,reviewRequired}=record(out,input,reply,'simulation')
  assert.equal(reviewRequired,false)
  assert.equal(question,prompt)
  assert.throws(()=>record(out,input,reply,'simulation'),/EEXIST/)
  assert.throws(()=>reveal(out,input,'wrong',answer),/changed/)
  assert.ok(!existsSync(join(out,'listen')))
  const result=reveal(out,input,digest,answer)
  const full=probe(join(out,result.listen))
  assert.match(full,/audio/)
  assert.doesNotMatch(full,/SECRET|MAKER/)
  assert.equal(result.automaticScore,null)
  const r=JSON.parse(readFileSync(join(out,'first.json')))
  assert.equal(r.first.account,response(plan).account)
  assert.equal(r.first.viewer,'builder')
  writeFileSync(answer,'A different answer.')
  assert.throws(()=>reveal(out,input,digest,answer),/already recorded/)
})

test('tampering and swapped movies stop the handoff, interrupted runs get retained for review',t=>{
  const {out,input,reply,plan,send}=make(t)
  const priv=join(out,'private.json')
  const prior=readFileSync(priv)
  writeFileSync(priv,JSON.stringify({...plan,question:'A new question.'}))
  assert.throws(()=>record(out,input,reply,'simulation'),/Changed question/)
  writeFileSync(priv,prior)
  assert.throws(()=>record(out,join(out,'show','picture.mp4'),reply,'simulation'),/Changed screening/)
  send({...response(plan),playback:'interrupted',dropped:1})
  assert.equal(record(out,input,reply,'simulation').reviewRequired,true)
})
