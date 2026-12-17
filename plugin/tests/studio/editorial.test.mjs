import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,writeFileSync,rmSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {record,parseSrt,prompts,passages,template,decide,sharedDialogue} from '../../studio/editorial.mjs'
import {editorialPage} from '../../studio/editorial-page.mjs'
import {seal} from '../../studio/spot.mjs'

const format={frames:60,rate:[30,1]}
const source=()=>({thesis:'A one-day sale.',method:'Listened to the raw recording.',claims:[
  {id:'deal',point:'Admission is free.',span:[0,30],basis:'heard',evidence:'The speaker waives the fee.'},
  {id:'limit',point:'It ends tonight.',span:[30,60],basis:'heard',evidence:'Only today.'}]})
const viewer=()=>({viewer:'agent',method:'Sampled pictures, heard the soundtrack.',silent:'A ticket costs money.',
  heard:'Free tickets today.',takeaway:'Tickets are free today.',uncertainty:'Why did a red X cancel the offer?'})
const srt="1\n00:00:00,000 --> 00:00:01,000\nIt isn't free.\n\n2\n00:00:01,000 --> 00:00:02,000\nOnly today.\n"
function sample(input=source(),view=viewer()){
  const intent=record('intent','raw',format,input),reading=record('reading','cut',format,view)
  const heard="It isn't free. Only today.".split(' ').map((word,i)=>({word,start:.3*i}))
  return seal({schema:1,kind:'editorial',intent,reading,passages:passages(intent,reading,parseSrt(srt,format),heard)})
}
function observations(review){
  const data=template(review)
  data.observations.forEach((o,i)=>Object.assign(o,{voice:'supports',caption:'supports',graphic:'neutral',
    silent:'supports',frame:i*30+15,observation:'The terms are visible and spoken.'}))
  return data
}

test('when ASR agrees with a wrong caption, the recorded contradiction still holds delivery',()=>{
  const review=sample(),answers=observations(review)
  const cold=answers.observations[0]
  assert.deepEqual(review.passages[0].disputed,[])
  assert.ok(review.passages[0].leads.includes('negation'))
  Object.assign(cold,{caption:'contradicts',graphic:'contradicts',silent:'contradicts',
    observation:'The words say it costs money. A cross strikes out FREE.',action:'Restore the affirmative and remove the cross.'})
  const decision=decide(review,answers)
  assert.equal(decision.next,'hold-for-review')
  assert.equal(decision.approval,null)
  assert.deepEqual(decision.notes[0].conflicts,['caption','graphic','silent'])
  assert.equal(decision.chapters[0].frame,15)
  assert.equal(decision.chapters.length,1)
})

test('a changed graphic alone, a mistaken silent reading or an unknown source survives an otherwise clean review',()=>{
  const r=sample(),answers=observations(r)
  assert.equal(decide(r,answers).next,'creator-review')
  assert.equal(decide(r,answers).approval,null)
  for(const k of ['voice','graphic','caption','silent']){
    const a=structuredClone(answers)
    a.observations[0][k]='contradicts'
    assert.throws(()=>decide(r,a),/action/)
    a.observations[0].action='Check the sign.'
    assert.equal(decide(r,a).notes[0].status,'revise')
    a.observations[0][k]='unclear'
    assert.equal(decide(r,a).notes[0].status,'clarify')
  }
  const input=source()
  input.claims[0].basis='uncertain'
  const u=sample(input),a=observations(u)
  a.observations[0].action='Ask about the price.'
  assert.equal(decide(u,a).notes[0].status,'verify-source')
  assert.throws(()=>decide(u,answers),/different/)
})

test('require verbatim accounts, complete source coverage and frame evidence on the right review',()=>{
  for(const mutate of [v=>{v.silent=''},v=>{v.method=null},v=>{v.heard='  '},v=>{v.viewer='automatic'}]){
    const v=viewer();mutate(v);assert.throws(()=>sample(source(),v))
  }
  for(const mutate of [s=>{s.claims[1].id='deal'},s=>{s.claims[0].span[1]=31},s=>{s.claims.pop()}]){
    const s=source();mutate(s);assert.throws(()=>sample(s))
  }
  const r=sample()
  for(const mutate of [o=>{o.pop()},o=>{o.reverse()},o=>{o[0].frame=30},o=>{o[1].observation=' '},
    o=>{o[1].voice='neutral'},o=>{o[1].silent=''},o=>{o[1].graphic='skip'}]){
    const a=observations(r);mutate(a.observations);assert.throws(()=>decide(r,a))
  }
  const a=observations(r);r.reading.account.silent='Rewritten'
  assert.throws(()=>decide(r,a),/Changed/)
})

test('retain cues across a passage boundary, flag disagreement on subtitle time and reject an unsupported clock',()=>{
  const intent=record('intent','one',format,source())
  const read=frames=>record('reading','two',{...format,frames},viewer())
  const cues=parseSrt(srt.replace('--> 00:00:01,000','--> 00:00:00,900')
    .replace('00:00:01,000 -->','00:00:00,900 -->').replaceAll('\n','\r\n'),format)
  const groups=passages(intent,read(64),cues,"It isn't free. Only tomorrow.".split(' ').map(word=>({word,start:0})))
  assert.equal(groups[0].cues.length,2)
  assert.equal(groups[0].disputed[0].seconds,.9)
  assert.equal(groups[1].span[1],64)
  assert.throws(()=>passages(intent,read(59),cues),/clock/)
  assert.throws(()=>passages(intent,read(90),cues),/clock/)
  for(const bad of ['',srt.replace('02,000','02,100'),srt.replace('01,000 -->','00,700 -->'),srt.replace('01,000','99,000')]){
    assert.throws(()=>parseSrt(bad,format))
  }
  assert.deepEqual(prompts('If you can’t pay $20, call us.'),['negation','amount or terms','qualification','next step'])
})

test('a different soundtrack cannot be paired on duration alone',()=>{
  const wave=n=>({pcm:Buffer.from(Int16Array.from({length:4800},(_,i)=>12000*Math.sin(n*i)).buffer),channels:1})
  assert.ok(sharedDialogue(wave(.1),wave(.1))>.99)
  assert.throws(()=>sharedDialogue(wave(.1),wave(.6)),/dialogue match/)
  assert.throws(()=>sharedDialogue(wave(0),wave(0)),/dialogue match/)
})

test('review text never becomes active markup in the offline comparison',()=>{
  const v=viewer();v.heard='</script><script>alert(1)</script>'
  const r=sample(source(),v),d=decide(r,observations(r)),page=editorialPage(r,d,{review:r,decision:d})
  assert.equal(page.match(/<script>/g).length,1)
  assert.ok(!page.includes(v.heard))
  assert.ok(!page.includes('innerHTML'))
})

const haveMedia=['ffmpeg','ffprobe'].every(c=>spawnSync(c,['-version']).status===0)
test('a sealed source and two renders travel between both packaged CLIs, with drift and missing media held', {skip:!haveMedia},t=>{
  const cwd=mkdtempSync(join(tmpdir(),'studio words '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const run=(cmd,args,status=0)=>{
    const result=spawnSync(cmd,args,{cwd,encoding:'utf8'})
    assert.equal(result.status,status,(result.stderr||'')+' '+args.join(' '))
  }
  const put=(p,s)=>writeFileSync(join(cwd,p),typeof s==='string'?s:JSON.stringify(s))
  const load=p=>JSON.parse(readFileSync(join(cwd,p)))
  const cli=(host,...args)=>{
    const script=fileURLToPath(new URL('../../../'+host+'/scripts/finish.mjs',import.meta.url))
    const status=typeof args.at(-1)==='number'?args.pop():0
    run(process.execPath,[script,...args],status)
  }
  const a='plugin',b='claude/comp-room'
  for(const [name,color] of [['take.mov','red'],['one.mp4','blue'],['two.mp4','yellow']]){
    run('ffmpeg',['-v','error','-f','lavfi','-i','color='+color+':s=64x96:d=2:r=30','-f','lavfi','-i',
      'sine=frequency=440:sample_rate=48000:duration=2','-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac',name])
  }
  put('sub.srt',srt);put('claims.json',source());put('view.json',viewer())
  cli(a,'intent','take.mov','claims.json','intent.json')
  for(const dir of ['one','two']){
    cli(b,'reading',dir+'.mp4','view.json',dir+'.json')
    cli(a,'editorial','intent.json',dir+'.json','take.mov',dir+'.mp4','sub.srt',dir)
    const data=observations(load(dir+'/review.json'))
    if(dir==='one')Object.assign(data.observations[0],{graphic:'contradicts',action:'Remove X.'})
    put('answers.json',data)
    cli(b,'decide',dir,'answers.json',dir==='one'?3:0)
    assert.ok(existsSync(join(cwd,dir,'report.html')))
    cli(a,'decide',dir,'answers.json',2)
  }
  cli(a,'editorial','intent.json','two.json','take.mov','one.mp4','sub.srt','stale',2)
  cli(a,'compare-readings','one','two','pair')
  assert.ok(existsSync(join(cwd,'pair/index.html')))
  cli(b,'compare-readings','one','one','duplicate',2)
  put('one/captions.srt',srt+' ')
  cli(a,'compare-readings','one','two','tampered',2)
  rmSync(join(cwd,'two','film.mp4'))
  cli(a,'compare-readings','two','one','missing',2)
})
