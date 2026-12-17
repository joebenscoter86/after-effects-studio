import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,copyFileSync,existsSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spotting,seal,subtitles,phrases,transcript,disagreements,draftTail} from '../../studio/spot.mjs'
import {compileIdeas,audition,develop} from '../../studio/director.mjs'
import {compose,master} from '../../studio/finish.mjs'
import {commission,choose,reflection,feedback} from '../../studio/commission.mjs'
import {record} from '../../studio/editorial.mjs'
import {editorialPage} from '../../studio/editorial-page.mjs'
import {writePcm16,readPcm16} from '../../studio/wav.mjs'
import {host} from './mock-ae.mjs'

function input(){
  return {video:{frames:60,w:320,h:568,rate:'30/1'},channels:1,source:'abc',
    pcm:Buffer.alloc(2*98432),brief:'A blocked route opens. </script>',
    tokens:[{w:'Listen',f:1},{word:'to',start:.19},{w:'that.',f:5},{w:'Open',f:35},{w:'up!',f:45}]}
}
function sample(){
  const files=spotting(input()), score=JSON.parse(files['spot.json'])
  const treatments=['loop','window','drop'].map((id,i)=>({
    id,title:'</script><img src=x>',premise:'Find a way through.',payoff:'Listen again.',risk:'Check scale.',
    intent:'One block opens a path.',background:'#010203',
    captions:{font:'ArialMT',face:'Arial',color:'#ffffff'},
    beats:[{id:'wait',at:'w1',start:0,hold:9,mode:'picture',subject:'circle',
      action:'A disc waits.',sound:{material:'metal',gainDb:-20}},
      {id:'open',at:'w3+3',start:30,hold:12,mode:'picture',subject:'arc',
        action:'The edge divides.',join:{via:'circle',pre:6,post:4,move:'The edge carries through.'}}],
    layers:[{id:'disc',parts:[['#ffaa77',0,[['e',0,0,15,15]]]],
      poses:[[0,14,80],[10,30,80],['w3',50+40*i,240],[50,280,50]]}]
  }))
  return {files,score,ideas:{schema:1,spot:score.hash,opening:29,recommend:'window',why:'Best connection.',treatments}}
}
function work(t){
  const dir=mkdtempSync(join(tmpdir(),'editable reel '))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const path=name=>join(dir,name)
  const store=files=>{for(const [n,d] of Object.entries(files))writeFileSync(path(n),d)}
  return {dir,path,store}
}
function personal(basis='heard'){
  const take=input()
  const intent=record('intent',take.source,{frames:60,rate:[30,1]},{
    method:'Listened to original.',thesis:'A route opens.',
    claims:[{id:'sound',span:[0,33],point:'A noise.',evidence:'Listen to that.',basis},
      {id:'door',span:[33,60],point:'Open up.',evidence:'Open up!',basis:'heard'}]})
  const job={schema:1,owner:'painter',medium:'reel',project:'hatch',brief:take.brief}
  const profile={schema:1,kind:'creator-profile',owner:'painter',medium:'reel',revision:4,
    preferences:[{area:'pace',basis:'inferred',direction:'One move.',evidence:'Private conversation.'},
      {area:'color',basis:'explicit',direction:'Use green.',evidence:'Private review.'}]}
  return {intent,job,profile}
}
test('personal direction is optional, scoped and subordinate to this brief',()=>{
  const {intent,job,profile}=personal()
  assert.deepEqual(commission(intent,job).taste,[])
  const plan=commission(intent,{...job,overrides:{pace:'Cut on the opening.',color:null}},profile)
  assert.match(plan.brief,/A noise/)
  assert.doesNotMatch(plan.brief,/Private|green|One move/)
  assert.deepEqual(plan.taste,[{area:'pace',basis:'current brief',direction:'Cut on the opening.'}])
  for(const change of [{owner:'someone'},{medium:'film'},{preferences:[{},{}]},
    {preferences:[profile.preferences[0],profile.preferences[0]]},{revision:0}])
    assert.throws(()=>commission(intent,job,{...profile,...change}))
  assert.throws(()=>commission(intent,{...job,overrides:{other:null}},profile))
  assert.throws(()=>commission({...intent,source:'new'},job,profile),/Changed/)
})
test('personal lookup requires an explicit request and stays in the owner path',t=>{
  const {job,profile,intent}=personal(),w=work(t)
  const dir=w.path('.config/comp-room/profiles')
  mkdirSync(dir,{recursive:true})
  writeFileSync(join(dir,'painter.json'),JSON.stringify(profile))
  w.store({intent:JSON.stringify(intent),job:JSON.stringify(job)})
  const run=(name,...args)=>spawnSync(process.execPath,[
    fileURLToPath(new URL('../../studio/finish.mjs',import.meta.url)),
    'commission','intent','job',name,...args],{cwd:w.dir,env:{...process.env,HOME:w.dir},encoding:'utf8'})
  assert.equal(run('plain').stdout.trim(),commission(intent,job).hash)
  assert.equal(run('mine','--personal').stdout.trim(),commission(intent,job,profile).hash)
  assert.notEqual(run('mine','--personal').status,0)
  w.store({job:JSON.stringify({...job,owner:'../painter'})})
  assert.match(run('escape','--personal').stderr,/owner ID/)
  assert.ok(!existsSync(w.path('escape')))
})
test('a directed choice keeps claims, shot overlaps and creator notes tied to this version',async t=>{
  const {job,profile,intent}=personal(),w=work(t)
  const plan=commission(intent,job,profile)
  const files=spotting({...input(),brief:plan.brief}),score=JSON.parse(files['spot.json'])
  w.store(files)
  const room=await audition(score,{...sample().ideas,spot:score.hash},w.dir)
  w.store(room)
  const book=JSON.parse(room['audition.json'])
  const rationale={id:'drop',why:'The moment is clearer.',protect:'Do not show a third door.',
    taste:{pace:{choice:'adapt',why:'Pause first.'},color:{choice:'omit',why:'Needs contrast.'}}}
  for(const change of [{source:'zzz'},{brief:'a different job'},{format:{frames:61,rate:[30,1]}}]){
    const {hash,...body}=plan
    assert.throws(()=>choose(seal({...body,...change}),book,rationale),/commissioned/)
  }
  assert.throws(()=>choose(plan,book,{...rationale,taste:{}}),/preferences/)
  assert.throws(()=>choose(plan,book,{...rationale,id:'no'}),/screened/)
  const pick=choose(plan,book,rationale)
  assert.deepEqual(pick.claims.map(c=>c.shots),[['wait','open'],['open']])
  assert.equal(pick.approval,null)
  await assert.rejects(develop(book,{...pick,protect:'new'},w.dir),/Changed/)
  const draft=await develop(book,pick,w.dir)
  const handoff=JSON.parse(draft['production.json'])
  assert.deepEqual(handoff.pick,pick)
  const review=seal({kind:'editorial',schema:1,intent,reading:{source:'print',format:score.format}})
  const examples={pace:{frame:10,seen:'A hold.'},color:{frame:33,seen:'</script><em>Blue</em>'}}
  const proof={film:'print',examples}
  assert.throws(()=>reflection(plan,handoff,review,{...proof,film:'new'}),/exact export/)
  assert.throws(()=>reflection(plan,handoff,review,{...proof,examples:{...examples,color:{frame:64,seen:'Blue'}}}),/color/)
  assert.throws(()=>reflection(plan,{...handoff,source:'new'},review,proof),/corresponding/)
  const report=reflection(plan,handoff,review,proof)
  assert.equal(report.examples[1].choice,'omit')
  const html=editorialPage(review,undefined,undefined,report)
  assert.doesNotMatch(html,/<em>Blue|Private conversation/)
  assert.match(html,/Personal direction/)
  const note={area:'pace',frame:10,text:'Just this time.\nWait longer.'}
  const notes={schema:1,kind:'taste-notes',review:report.hash,film:'print',notes:[note]}
  const result=feedback(report,notes)
  assert.equal(result.update,null)
  assert.equal(result.approval,null)
  assert.deepEqual(result.notes,[note])
  for(const change of [{film:'new'},{review:'new'},{notes:[]},{notes:[note,note]},
    {notes:[{...note,frame:11}]},{notes:[{...note,text:' '}]},{notes:[{...note,area:'bad'}]}])
    assert.throws(()=>feedback(report,{...notes,...change}))
})
test('mark uncertainty before spotting and stop before developing it as fact',async t=>{
  const {intent,job}=personal('uncertain'),w=work(t),plan=commission(intent,job)
  assert.match(plan.brief,/CHECK SOURCE/)
  const files=spotting({...input(),brief:plan.brief}),score=JSON.parse(files['spot.json'])
  w.store(files)
  const room=await audition(score,{...sample().ideas,spot:score.hash},w.dir)
  assert.throws(()=>choose(plan,JSON.parse(room['audition.json']),{}),/uncertain source/)
})
test('parse only local word segments with millisecond offsets',()=>{
  const valid={text:' One ',offsets:{from:80,to:260}}
  assert.deepEqual(transcript([{text:' '},valid]),[{word:'One',start:.08,end:.26}])
  for(const bad of [undefined,[],[{text:'a'}],[{...valid,offsets:{from:-10,to:25}}],
    [{...valid,offsets:{from:35,to:34}}],[{...valid,offsets:{from:1.5,to:2}}]])
    assert.throws(()=>transcript(bad),TypeError)
})
test('vocabulary changes surface insertions and deletions without shifting every later word',()=>{
  const list=s=>s.split(' ').map((word,start)=>({word,start}))
  assert.deepEqual(disagreements(list('and Thropic, says that we win'),list('Anthropic says we win today.')),[
    {seconds:0,first:'and Thropic,',draft:'Anthropic'},
    {seconds:2,first:'that',draft:''},
    {seconds:4,first:'',draft:'today.'}
  ])
  assert.deepEqual(disagreements(list('THERE.'),list('There')),[])
  assert.deepEqual(disagreements(list('Cafe'),list('Café')), [{seconds:0,first:'Cafe',draft:'Café'}])
})
test('a short Whisper overrun can only estimate the tail and preserves the original inputs',()=>{
  const words=[{word:'A',start:45,end:45.8},{word:'short',start:46.64,end:47.8},
    {word:'tail',start:48.33,end:48.84}]
  const raw=structuredClone(words)
  const fit=draftTail(words,48.32,30)
  assert.equal(fit.tail.index,1)
  assert.equal(fit.words.at(-1).end,48.32)
  assert.ok(Math.round(fit.words.at(-1).start*30)/30<48.32)
  assert.deepEqual(fit.words[0],raw[0])
  assert.deepEqual(words,raw)
  assert.deepEqual(draftTail(words,49,30),{words})
  const edge=draftTail([{word:'A',start:1,end:1.9},{word:'B',start:1.999,end:2}],2,30)
  assert.equal(Math.round(edge.words[1].start*30),59)
  assert.throws(()=>draftTail(words,47,30),/tail/)
  assert.throws(()=>draftTail(words.slice(-1),48.32,30),/tail/)
  const checked=input()
  checked.tokens.at(-1).end=2.59
  assert.throws(()=>spotting(checked),/Invalid end/)
})
test('keep every decoded voice sample, including a consonant after picture end',()=>{
  const source=input()
  source.pcm.writeInt16LE(913,source.pcm.length-2)
  const files=spotting(source),s=JSON.parse(files['spot.json'])
  assert.equal(s.hold,4)
  assert.equal(s.format.frames,64)
  assert.equal(s.dialogue.paddedSamples,102400)
  assert.deepEqual(files['voice.wav'].subarray(44,44+source.pcm.length),source.pcm)
  assert.deepEqual(s.timing,[{index:2,original:5,shared:6}])
  assert.equal(s.captions.map(c=>c.text).join(' '),'Listen to that. Open up!')
  assert.match(files['captions.srt'],/00:00:02,133/)
  assert.equal(subtitles([{span:[24,48],text:'word'}],{rate:[24000,1001]}),'1\n00:00:01,001 --> 00:00:02,002\nword\n')
})
test('phrase repair preserves every word and refuses contradictory breaks',()=>{
  const f={rate:[30,1],frames:75}
  const w="That's because as it works, it writes".split(' ').map((w,i)=>({w,f:[0,7,18,18,20,27,38][i]}))
  const a=phrases(w,f,[5],[1,2,3,4])
  assert.deepEqual(a[0],{text:"That's because as it works,",words:[0,5],span:[0,27]})
  assert.throws(()=>phrases(w,f,[3]),/distinct/)
  assert.throws(()=>phrases(w,f,[5],[5]),/mandatory/)
})
test('refuse divergent clocks and impossible onset data',()=>{
  for(const mutate of [a=>a.tokens[3].f=0,a=>a.tokens[4].t0=3,a=>a.tokens[4].f=63,
    a=>a.pcm=Buffer.alloc(900),a=>a.tokens[0].w=' ',a=>a.tokens[3].t1=.1]){
    const s=input();mutate(s);assert.throws(()=>spotting(s),TypeError)
  }
})
test('one plan controls word hits, local picture poses, audio and the seam',()=>{
  const {score,ideas}=sample()
  const {graph,cut,audio}=compileIdeas(score,ideas)[1]
  assert.deepEqual(cut.shots.map(s=>s.hit),[6,38])
  assert.equal(audio.hits[0].sample,9600)
  assert.equal(cut.bridges[0].start,24)
  assert.equal(cut.bridges[0].end,34)
  assert.ok(graph.layers[1].position.some(([f,x,y])=>f===35&&x===90&&y===240))
  assert.equal(graph.layers.filter(l=>l.text).length,score.captions.length)
  assert.equal(graph.planHash,cut.hash)
})
test('refuse recolours, dead motion, unheld reads and data from another performance',()=>{
  for(const [mutate,pattern] of [
    [(i,t)=>{t[1].layers[0].poses=t[0].layers[0].poses;t[1].layers[0].parts[0][0]='#000000'},/recolour/],
    [(i,t)=>{t[1].layers[0].poses=[[0,0,0]]},/motion/],
    [(i,t)=>{t[0].beats[0].hold=44},/hold/],
    [(i,t)=>{t[0].layers[0].span=[0,36];t[0].layers[0].poses.pop()},/read/],
    [(i,t)=>{t[0].layers[0].poses[0][0]='w99'},/anchor/],
    [(i,t)=>{t[0].layers[0].parts[0][2][0][0]='script'},/path/],
    [(i,t)=>{t[0].layers[0].poses[1][1]=NaN},/Pose/],
    [(i,t)=>{t[0].beats[0].sound.material='other'},/material/],
    [i=>{i.spot='other'},/take/],[i=>{i.maxCuts=0},/cut limit/]
  ]){
    const {score,ideas}=sample()
    mutate(ideas,ideas.treatments)
    assert.throws(()=>compileIdeas(score,ideas),pattern)
  }
})
test('local choice, scoped recommendation and stale playback are distinct',async t=>{
  const {score,ideas,files}=sample(),{store,dir,path}=work(t)
  store(files)
  const result=await audition(score,ideas,dir)
  assert.ok(!result['index.html'].includes('</script><img'))
  assert.ok(!result['index.html'].includes(dir))
  store(result)
  const book=JSON.parse(result['audition.json'])
  const pick={id:'window',schema:1,audition:book.hash,graph:book.graphs[1]}
  const saved=await develop(book,pick,dir),automatic=await develop(book,undefined,dir)
  assert.equal(saved['graph.json'],automatic['graph.json'])
  assert.deepEqual(saved['mix.wav'],result['track-1.wav'])
  assert.equal(JSON.parse(saved['production.json']).approval,null)
  assert.equal(JSON.parse(automatic['production.json']).selection,'recommendation')
  assert.deepEqual(JSON.parse(automatic['board.json']).directions[0].chapters.map(ch=>ch.frame),[6,38])
  await assert.rejects(develop(book,{...pick,id:'loop'},dir),/stale/)
  await assert.rejects(develop({...book,schema:2},pick,dir),/Changed/)
  writeFileSync(path('track-1.wav'),'x')
  await assert.rejects(develop(book,pick,dir),/mix changed/)
  writeFileSync(path('voice.wav'),'x')
  await assert.rejects(audition(score,ideas,dir),/dialogue changed/)
})
test('a trial guards interpolated positions beyond the window and the original audio',async t=>{
  const {score,ideas,files}=sample(),{store,dir}=work(t)
  store(files)
  const book=JSON.parse((await audition(score,ideas,dir))['audition.json'])
  const trial=(a,b)=>seal({schema:1,kind:'trial',proposal:{format:score.format,span:[a,b]}})
  ideas.treatments[1].layers[0].poses[2][1]=210
  const attempt=(a,b)=>audition(score,ideas,dir,book,trial(a,b))
  await assert.rejects(attempt(34,36),/outside the trial/)
  // A matching frame-10 key can still move at the native sample at 10.25.
  await assert.rejects(attempt(11,50),/outside the trial/)
  const out=JSON.parse((await attempt(10,50))['audition.json'])
  assert.equal(out.repair.id,'window')
  assert.equal(out.repair.original,book.hash)
  ideas.treatments[1].beats[0].sound.gainDb=-10
  await assert.rejects(attempt(10,50),/soundtrack/)
})
test('AE refuses a dirty project or queue for a sketch before the first creation',()=>{
  const {score,ideas}=sample()
  const {graph}=compileIdeas(score,ideas)[0]
  for(const dirty of [true,false]){
    const {project,load,api}=host()
    project.dirty=dirty
    project.renderQueue={numItems:dirty?0:1}
    const result=api.apply(load(JSON.stringify(graph)),{project:project.file.fsName,root:graph.root,hash:graph.hash})
    assert.equal(result.ok,false)
    assert.equal(project.numItems,0)
  }
})
const installed=['plugin','claude/comp-room'].map(root=>fileURLToPath(new URL('../../../'+root+'/scripts/studio.mjs',import.meta.url)))
test('isolated packages develop the same story, refuse stale choices and preserve outputs',t=>{
  const {path,dir,store}=work(t)
  const {files,ideas}=sample()
  store(files)
  writeFileSync(path('ideas.json'),JSON.stringify(ideas))
  const call=(i,status,...args)=>{
    const result=spawnSync(process.execPath,['host-'+i+'.mjs',...args],{cwd:dir,encoding:'utf8'})
    assert.equal(result.status,status,result.stderr)
  }
  for(const [i,src] of installed.entries()){
    copyFileSync(src,path('host-'+i+'.mjs'))
    for(const flags of [[],['--words','words.json','--model','local.bin'],['--words','words.json','--terms','names.json'],
      ['--language','en','--words','test.json']])
      call(i,2,'spot','take.mov','--brief','brief.txt','--out','no',...flags)
    call(i,0,'audition','spot.json','--ideas','ideas.json','--out','room '+i)
    call(i,3,'audition','spot.json','--ideas','ideas.json','--out','room '+i)
    call(i,0,'develop','room '+i+'/audition.json','--pick','recommended','--out','sketch '+i)
    call(i,2,'develop','room '+i+'/audition.json','--pick','ideas.json','--out','no')
    call(i,2,'audition','spot.json','--ideas','ideas.json','--original','ideas.json','--out','no')
    assert.ok(!existsSync(path('no')))
  }
  for(const file of ['graph.json','mix.wav','cut.json','production.json','captions.srt'])
    assert.deepEqual(readFileSync(path('sketch 0/'+file)),readFileSync(path('sketch 1/'+file)))
})
test('real local take with spaces and a nonzero tail on the guide clock',t=>{
  if(['ffmpeg','ffprobe'].some(bin=>spawnSync(bin,['-version']).status!==0))return t.skip('Needs ffmpeg and ffprobe')
  const {path,dir}=work(t)
  const movie=spawnSync('ffmpeg',['-v','error','-f','lavfi','-i','color=c=red:size=96x128:rate=30:duration=2',
    '-f','lavfi','-i','sine=frequency=330:sample_rate=48000:duration=2.05','-c:v','mpeg4','-c:a','pcm_s16le',path('a take.mov')])
  assert.equal(movie.status,0,movie.stderr.toString())
  writeFileSync(path('words.json'),JSON.stringify(input().tokens))
  writeFileSync(path('brief.txt'),'Track the motion')
  const cmd=spawnSync(process.execPath,[installed[0],'spot','a take.mov','--brief','brief.txt','--words','words.json','--out','start'],{cwd:dir})
  assert.equal(cmd.status,0,cmd.stderr.toString())
  const score=JSON.parse(readFileSync(path('start/spot.json')))
  assert.equal(score.dialogue.samples,98400)
  assert.equal(score.hold,4)
  assert.equal(score.format.frames,64)
})

test('a fresh session can run the documented example with no repo modules in its working folder',t=>{
  const {dir,path}=work(t)
  const {score}=sample()
  const doc=readFileSync(new URL('../../library/language/studio-direction.md',import.meta.url),'utf8')
  const example=doc.split('### Write the directions')[1].split('```js\n')[1].split('```')[0]
  writeFileSync(path('write.mjs'),example)
  const {files}=sample()
  mkdirSync(path('timing'))
  writeFileSync(path('timing/spot.json'),files['spot.json'])
  const r=spawnSync(process.execPath,['write.mjs'],{cwd:dir,encoding:'utf8'})
  assert.equal(r.status,0,r.stderr)
  const plans=compileIdeas(score,JSON.parse(readFileSync(path('ideas.json'))))
  assert.equal(plans.length,3)
  assert.equal(plans[2].graph.layers[1].position.at(-1)[0],30)
})


async function production(t){
  const {files,score,ideas}=sample(),w=work(t)
  w.store(files)
  const previews=await audition(score,ideas,w.dir)
  w.store(previews)
  const record=JSON.parse(previews['audition.json'])
  const draft=await develop(record,undefined,w.dir)
  w.store(draft)
  const handoff=JSON.parse(draft['production.json'])
  const person=seal({schema:1,kind:'speaker',score:score.hash,source:{sha256:score.source}})
  const design={schema:1,graph:handoff.pick.graph,id:'gate',shots:{wait:{mode:'studio',behind:'headline'},open:{mode:'world',plate:'room'}},
    layers:[{id:'held',keep:'disc',move:[[0,20,0],[20,40,0]]},
      {id:'headline',text:'A gate',font:'ArialMT',face:'Arial',color:'#ffffff',size:96,span:[2,20],poses:[[2,110,80]]},
      {id:'host',media:'speaker',span:[1,30]},{id:'journey',media:'room',span:[30,64]},
      {id:'caption',captions:{font:'ArialMT',face:'Arial',color:'#ffffff',size:22,accents:[0]}}]}
  return {...w,record,handoff,person,design,build:(room={frames:34},actor=person)=>
    compose(record,handoff,design,actor,new Map([['room',room]]),{path:'local.wav'})}
}

test('production inherits the choice, speech, movement, read holds, markers and local plate offsets',async t=>{
  const {build,record,handoff}=await production(t)
  const result=build(),film=JSON.parse(result['film.json'])
  assert.equal(film.sceneHash,handoff.pick.graph)
  assert.equal(film.planHash,handoff.cut)
  assert.equal(film.format.frames,64)
  assert.deepEqual(film.inherited,[['held','disc']])
  assert.deepEqual(film.layers[0].position[0],[0,34,80])
  assert.deepEqual(film.layers[0].position.find(r=>r[0]===10),[10,60,80])
  assert.equal(film.layers[2].offset,1)
  assert.equal(film.layers[3].offset,0)
  assert.equal(film.layers[4].text,record.score.captions[0].text)
  assert.equal(film.shots[1].hit,38)
  assert.match(film.markers[0].label,/studio/)
  assert.equal(JSON.parse(result['inspect.json']).projectApproval,null)
  assert.match(result['captions.srt'],/Listen/)
})

test('stale choices, impostor actors, short plates, lost reads and flipped depth fail before a host write',async t=>{
  const {build,design,person}=await production(t)
  assert.throws(()=>build({frames:33}),/Short/)
  assert.throws(()=>build({frames:34,still:true}),/moving plate/)
  assert.throws(()=>build(undefined,seal({schema:1,kind:'speaker',score:'wrong',source:person.source})),/speaker/)
  const recipes=[
    [d=>d.graph='wrong',/exact/],[d=>d.layers[0].keep='gone',/Unknown/],
    [d=>d.layers[2].offset=0,/retimed/],[d=>d.layers[1].span[1]=10,/behind-head/],
    [d=>d.layers.splice(3,0,d.layers.splice(1,1)[0]),/behind-head/],
    [d=>d.layers[2].span[0]=7,/cover/],[d=>d.layers[2].opacity=[[4,105]],/opacity/],
    [d=>d.layers[3].offset=1,/Short/],[d=>d.layers[4].captions.accents=[99],/indices/],
    [d=>d.layers[0].move=[[2,0,1],[2,1,3]],/ordered/]
  ]
  for(const [mutate,msg] of recipes){
    const old=structuredClone(design)
    mutate(design);assert.throws(()=>build(),msg);Object.assign(design,old)
  }
})
test('master retains the last sample and rejects short stems or clipped sums',()=>{
  const format={rate:[30,1],frames:1}
  const wav=v=>writePcm16(Int16Array.from({length:1600},(_,i)=>i===1599?v:0),48000,1)
  const signal={wav:wav(1234),gainDb:0}
  const mix=master(format,[signal,{wav:wav(-122),gainDb:0}])
  const {channels,pcm}=readPcm16(mix.wav,48000,1600)
  assert.equal(channels,2)
  assert.equal(pcm.readInt16LE(6398),1112)
  assert.throws(()=>master({...format,frames:2},[signal]),/length/)
  assert.throws(()=>master(format,[signal,{wav:wav(32000),gainDb:0}]),/clips/)
  assert.throws(()=>master(format,[{...signal,gainDb:60}]),/gain/)
})
test('both copied finish commands can bind a real recording and reject changed media',async t=>{
  if(['ffmpeg','ffprobe'].some(bin=>spawnSync(bin,['-version']).status!==0))return t.skip('Needs ffmpeg and ffprobe')
  const {path,dir}=work(t)
  const movie=spawnSync('ffmpeg',['-v','error','-f','lavfi','-i','color=c=red:size=320x568:rate=30:duration=2',
    '-f','lavfi','-i','sine=frequency=330:sample_rate=48000:duration=2.05','-c:v','mpeg4','-c:a','pcm_s16le',path('a take.mov')])
  assert.equal(movie.status,0,movie.stderr.toString())
  writeFileSync(path('words.json'),JSON.stringify(input().tokens))
  writeFileSync(path('brief.txt'),'Track the motion')
  const call=(script,code,...args)=>{
    const c=spawnSync(process.execPath,[script,...args],{cwd:dir,encoding:'utf8'})
    assert.equal(c.status,code,c.stderr)
    return c
  }
  call(installed[0],0,'spot','a take.mov','--words','words.json','--brief','brief.txt','--out','timing')
  const {ideas}=sample()
  ideas.spot=JSON.parse(readFileSync(path('timing/spot.json'))).hash
  writeFileSync(path('ideas.json'),JSON.stringify(ideas))
  call(installed[0],0,'audition','timing/spot.json','--ideas','ideas.json','--out','room')
  call(installed[1],0,'develop','room/audition.json','--pick','recommended','--out','draft')
  const {design}=await production(t)
  design.graph=JSON.parse(readFileSync(path('draft/production.json'))).pick.graph
  Object.assign(design,{speaker:'voice.json',plates:{room:'a take.mov'}})
  writeFileSync(path('design.json'),JSON.stringify(design))
  const args=['build','room/audition.json','draft','design.json']
  for(const [i,src] of installed.entries()){
    const cli='finish-'+i+'.mjs'
    copyFileSync(src.replace(/studio\.mjs$/,'finish.mjs'),path(cli))
    if(!i)call(cli,0,'speaker','timing/spot.json','a take.mov','voice.json')
    call(cli,0,...args,'cut '+i)
    call(cli,0,'verify','cut '+i+'/film.json')
    call(cli,2,...args,'cut '+i)
  }
  assert.deepEqual(readFileSync(path('cut 0/master.wav')),readFileSync(path('cut 1/master.wav')))
  writeFileSync(path('a take.mov'),'changed')
  assert.match(call('finish-0.mjs',2,'verify','cut 0/film.json').stderr,/Changed/)
  assert.match(call('finish-1.mjs',2,...args,'bad').stderr,/Speaker bytes changed/)
  assert.ok(!existsSync(path('bad')))
})

test('changing format cannot drop captions across the protected speaker band',async t=>{
  const {design,build}=await production(t)
  design.shots.wait={mode:'split',avoid:[300,510]}
  assert.throws(()=>build(),/protected band/)
  design.layers[4].captions.positions={split:225}
  design.layers[4].captions.windows=[[0,0,40]]
  assert.throws(()=>build(),/original spoken phrase/)
  design.layers[4].captions.windows=[[0,2,28]]
  design.layers[1].tracking=12
  const film=JSON.parse(build()['film.json'])
  assert.equal(film.layers[4].position.at(-1)[2],225)
  assert.deepEqual(film.layers[4].span,[2,28])
  assert.equal(film.layers[1].style.tracking,12)
  design.layers[2].opacity=[[1,0]]
  assert.throws(()=>build(),/Speaker must cover/)
})

test('shared title space rejects overlapping spans in either stack order and accepts a clean handoff',async t=>{
  const {build,design}=await production(t)
  const title=design.layers[1]
  title.slot='headline'
  const incoming={...title,id:'incoming',span:[11,31],poses:[[11,110,80]]}
  design.layers.unshift(incoming)
  assert.throws(()=>build(),/headline and incoming overlap at frames 11–19/)
  incoming.slot='lower'
  build()
  incoming.slot=title.slot
  incoming.span=[20,31]
  incoming.poses[0][0]=20
  build()
  design.layers.at(-1).slot=title.slot
  assert.throws(()=>build(),/Text slot headline/)
  design.layers.at(-1).slot='subtitles'
  build()
  design.layers[1].slot='headline'
  assert.throws(()=>build(),/only text/)
})
