import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync,writeFileSync,appendFileSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {execFileSync,spawnSync} from 'node:child_process'
import {run} from '../learn.mjs'
import {measurements,candidates,assess,aligned,validateStudy,scoreLesson} from '../lib/watch.mjs'

const sha=s=>createHash('sha256').update(s).digest('hex')
const seal=o=>({...o,hash:sha(JSON.stringify(o))})
const key={schema:1,checks:[['lesson','spoken','turn','right'],['lesson','visible','turn','left',2,0]]}
const spec={schema:1,id:'lesson',rights:'local-study',authority:'Owned test source',start:3,end:9,rate:[30,1],
  result:[4,8],crop:[0,0,64,64],keyHash:sha(JSON.stringify(key))}
const info={width:96,height:64,avg_frame_rate:'30/1',r_frame_rate:'30/1',start_time:'0',nb_frames:'14'}
const say={channel:'spoken',topic:'turn',value:'right',frame:1,note:'Narrator',quote:'right'}
const see={channel:'visible',topic:'turn',value:'left',frame:2,note:'From right to left'}
const details={by:'agent',method:'Listen once, then compare',elapsedMs:null,costCents:null,limits:'Compressed copy'}
function fixture(audio=true){
  const trace=seal({schema:1,kind:'trace',spec,input:'A',sound:audio,baseline:{words:[{f:1,text:'right'}],frames:[],changes:[]},
    rows:Array.from({length:6},(_,f)=>({f,change:f*4}))})
  const packet=seal({schema:1,kind:'observation',input:'A',sourceStart:3,outputs:{'lesson.mp4':sha('view')}})
  const input={schema:1,packet:packet.hash,aligned:{...details,claims:[say]},
    model:{...details,viewHash:sha('view'),model:'synthetic',picture:'goes left',audio:'says right',
      result:'a square slides left',joint:'they disagree',claims:[see]}}
  return {packet,trace,input}
}

test('local provenance, constant clocks and result windows are required',()=>{
  assert.equal(validateStudy(spec,info),30)
  for(const patch of [{rights:'public'},{authority:''},{rate:[25,1]},{crop:[0,0,98,64]},{result:[4,10]}])
    assert.throws(()=>validateStudy({...spec,...patch},info))
  const row=aligned({video:{fps:30},chapters:[{sentences:[{words:[{t:.15,end:.18,text:'x'}],
    frames:[{f:2},{f:3},{f:9}],changes:[{f:8}]}]}]},spec)
  assert.equal(row.words[0].f,1)
  assert.deepEqual(row.frames,[{f:3}])
  assert.throws(()=>aligned({video:{fps:24}},spec),/rate/)
})

test('recover an early click even with low energy pre-echo, and do not invent audio',()=>{
  const raw=Buffer.alloc(40*160*90),pcm=Buffer.alloc(2*Math.round(16000*40/30))
  for(let f=0;f<40;f++)raw.fill(200,f*14400+(f<28?96:6),f*14400+(f<28?130:40))
  pcm.writeInt16LE(240,2*Math.round(19*16000/30))
  pcm.writeInt16LE(16000,2*Math.round(20*16000/30))
  const rows=measurements(raw,pcm,40,[30,1])
  const result=candidates(rows,[30,1])
  assert.deepEqual(result.peaks,[20])
  assert.equal(result.motion[0].precedingPeakFrames,8)
  assert(result.motion[0].shift[0]<0)
  const silent=candidates(measurements(raw,null,40,[30,1]),[30,1])
  assert.deepEqual(silent.peaks,[])
  assert.deepEqual(silent.quiet,[])
  assert.throws(()=>measurements(raw,Buffer.alloc(0),40,[30,1]),/audio/)
})

test('conflicting speech and action stay separate with exact source positions',()=>{
  const {packet,trace,input}=fixture()
  const lesson=assess(packet,trace,input)
  assert.equal(lesson.review,'hold')
  assert.equal(lesson.conflicts.length,1)
  assert.equal(lesson.methods.model[0].sourceFrame,5)
  assert.equal(lesson.methods.model[0].second,5/30)
  assert.equal(scoreLesson(lesson,key,spec.keyHash).combined.hit.length,2)
  assert.throws(()=>scoreLesson(lesson,key,'changed'),/key/)
  input.measured={...details,claims:[{...see,value:'right'}]}
  const disputed=assess(packet,trace,input)
  assert.equal(disputed.disputes[0].rows.length,2)
  assert.equal(scoreLesson(disputed,key,spec.keyHash).combined.miss.length,1)
  input.model.claims=[{...see,frame:3}]
  const late=scoreLesson(assess(packet,trace,input),key,spec.keyHash)
  assert.equal(late.model.late.length,1)
  assert.equal(late.combined.falseClaims.length,0)
})

test('no inference service, missing modalities, fake quotes and swapped media fail explicitly',()=>{
  const {packet,trace,input}=fixture(false)
  input.model.claims=[say]
  assert.throws(()=>assess(packet,trace,input),/No audio/)
  input.model.viewHash=sha('elsewhere')
  assert.throws(()=>assess(packet,trace,input),/viewing copy/)
  input.model=null
  assert.throws(()=>assess(packet,trace,input),/unavailable/)
  input.unavailable='No audiovisual model'
  const fallback=assess(packet,trace,input)
  assert.equal(fallback.mode,'local-only')
  assert.equal(scoreLesson(fallback,key,spec.keyHash).model,null)
  input.aligned.claims=[{...say,quote:'left'}]
  assert.throws(()=>assess(packet,trace,input),/Quote/)
  trace.rows[0].f=99
  assert.throws(()=>assess(packet,trace,input),/Changed/)
})

const tools=['ffmpeg','ffprobe'].every(x=>spawnSync(x,['-version']).status===0)
test('CLI keeps a silent study intact and detects an exchanged result',{skip:!tools},async t=>{
  const root=mkdtempSync(join(tmpdir(),'local observation '))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const p=s=>join(root,s),save=(name,v)=>writeFileSync(p(name),JSON.stringify(v))
  const log=[],call=(...args)=>run(args,{log:x=>log.push(x)})
  execFileSync('ffmpeg',['-nostdin','-v','error','-f','lavfi','-i','testsrc2=size=96x64:rate=30:duration=1',
    '-c:v','libx264',p('source.mp4')])
  save('spec.json',spec)
  assert.equal(await call('observe',root,'--spec',p('spec.json'),'--out',p('take')),0,log.join('\n'))
  assert(!existsSync(p('take/listen.wav')))
  assert(!existsSync(p('state.json')))
  const packet=JSON.parse(readFileSync(p('take/packet.json')))
  save('reading.json',{schema:1,packet:packet.hash,model:null,unavailable:'No model'})
  assert.equal(await call('compare',p('take'),'--reading',p('reading.json'),'--out',p('report')),0)
  appendFileSync(p('take/result.mp4'),'stale')
  assert.equal(await call('compare',p('take'),'--reading',p('reading.json'),'--out',p('bad')),1)
  assert.match(log.at(-1),/Changed observation/)
})
