import test from 'node:test'
import assert from 'node:assert/strict'
import {seal,verify,sha} from '../../studio/spot.mjs'
import {mapCut} from '../../studio/cut.mjs'
import {planPace,envelope} from '../../studio/pace.mjs'
import {comparison,matchingFrame} from '../../studio/pace-page.mjs'
import {mkdtempSync,writeFileSync,readFileSync,rmSync,existsSync} from 'node:fs'
import {execFileSync,spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

function fixture(configure=()=>{}){
  const meters=new Map()
  const phrases=[
    ['intro','Take the train'],['again','Ride the train'],['aside','Save this map'],
    ['check','Five not fifty'],['close','Ask for directions'],['flub','Take the boat']
  ]
  const assets=[],passages=[]
  for(const [id,copy] of phrases){
    const words=copy.split(' ').map((w,i)=>({w,f:10+i*10,end:20+i*10}))
    assets.push({id,file:id+'.mov',role:'take',frames:60,sha256:sha(id),words})
    passages.push({id,source:id,span:[0,60],point:copy,evidence:'Listened at speed',basis:'heard',restart:id==='flub'})
    meters.set(id,Array.from({length:60},(_,i)=>i>=10&&i<40?-21:-80))
  }
  assets.push({id:'screen',file:'demo.mov',role:'screen',frames:10,sha256:sha('demo')})
  const rules=[{id:'no',source:'check',mode:'keep',span:[19,32]}]
  const brief={schema:1,thesis:'Get there by rail.',method:'Heard all takes',passages,
    preferredHook:'again',beats:[{id:'hook',choices:['intro','again']},{id:'map',choices:['aside'],optional:true},
      {id:'fare',choices:['check'],emphasis:true},{id:'cta',choices:['close'],hold:.3}],
    punch:{zoom:1.12,x:.5,y:.4},inserts:[{id:'receipt',source:'screen',span:[0,10],over:{source:'check',frame:20}}]}
  const source={schema:1,kind:'sources',format:{width:90,height:160,rate:[30,1],audioHz:48000,channels:1},assets,rules}
  configure({source,brief,meters})
  const lock=seal(source)
  brief.sourceHash=lock.hash
  return {lock,brief,meters}
}
function plan({lock,brief,meters}=fixture()){return planPace(lock,brief,meters)}

test('the clock measures energy even with opposite channels and fractional fps',()=>{
  const buf=Buffer.alloc(4*16016)
  for(let i=0;i<16016;i++){buf.writeInt16LE(8192,i*4);buf.writeInt16LE(-8192,i*4+2)}
  assert.deepEqual(envelope(buf,2,30,[30000,1001]),Array(30).fill(-12))
  assert.throws(()=>envelope(buf,2,31,[30000,1001]),/ends early/)
})

test('performance pair preserves spoken evidence, places the screen and holds the last beat',()=>{
  const f=fixture(),p=plan(f)
  verify(p,'pace')
  assert.deepEqual(p,plan(f))
  assert.equal(p.distinct,true)
  assert.equal(p.accounts.length,6)
  for(const a of p.accounts)verify(a,'intent')
  const [slow,quick]=p.options
  assert.ok(slow.frames>quick.frames)
  assert.deepEqual(slow.omitted,[])
  assert.deepEqual(quick.omitted,['map'])
  assert.notDeepEqual(slow.selection[0].span,quick.selection[0].span)
  for(const o of p.options){
    const m=mapCut(f.lock,o.edit)
    assert.equal(m.runs[0].source,'again')
    assert.ok(m.runs.at(-1).span[1]>=49)
    assert.equal(m.runs.some(r=>r.source==='flub'),false)
    assert.equal(m.words.find(w=>w.w==='not').f,m.screens[0].cut[0])
    assert.equal(m.picture.find(r=>r.source==='screen').punch,undefined)
    assert.equal(m.picture.filter(r=>r.punch).length,o===quick?2:0)
    assert.deepEqual(p.performances.find(r=>r.id==='check').flags,['negation','amount or terms'])
  }
})

test('accept a different performance when holds or pins outweigh the hook',()=>{
  const f=fixture()
  f.brief.remove=['again']
  assert.equal(plan(f).options[0].selection[0].take,'intro')
  f.brief.keep=['again']
  assert.throws(()=>plan(f),/No usable/)
  f.brief.keep=['check','intro','again']
  assert.throws(()=>plan(f),/Conflicting/)
  const held=fixture(({brief,source})=>{
    source.assets[1].words[2].end=58
    brief.beats[0].hold=.1
  })
  assert.equal(plan(held).options[0].selection[0].take,'intro')
  held.brief.keep=['again']
  assert.throws(()=>plan(held),/hold/)
})

test('reject infeasible constraints and stale input, drop optional words before a hard cap',()=>{
  const f=fixture()
  const [slow]=plan(f).options
  f.brief.maxCuts=slow.cuts-1
  assert.deepEqual(plan(f).options[0].omitted,['map'])
  f.brief.maxCuts=1
  assert.throws(()=>plan(f),/Cut limit impossible/)
  f.brief.maxCuts=10
  f.brief.targetSeconds=.5
  assert.throws(()=>plan(f),/Duration impossible/)
  f.brief.sourceHash='bad'
  assert.throws(()=>plan(f),/Stale/)
  f.lock.assets[0].words[0].w='Bus'
  assert.throws(()=>plan(f),/Changed or missing/)
})

test('require a resolution to a suspect word even under pressure to keep it',()=>{
  const f=fixture(({source})=>{source.assets[3].words[1].confidence=.4})
  assert.throws(()=>plan(f),/disputed words.*check/)
  f.brief.passages[3].basis='confirmed'
  assert.throws(()=>plan(f),/disputed/)
  f.brief.passages[3].resolution='Listener checked the comparison on the recording.'
  f.brief.passages[1].dispute='Two different readings.'
  const p=plan(f)
  assert.equal(p.options[0].selection[0].take,'intro')
  assert.equal(p.performances[1].unresolved,true)
  assert.deepEqual(p.performances[3].low,['not'])
})

test('pin boundaries constrain handles, breaths survive, rejects cannot silently return',()=>{
  const f=fixture(({source,meters})=>{
    source.rules.push({id:'noise',source:'intro',span:[0,10],mode:'omit'})
    meters.get('intro').fill(-73,19,26)
    meters.get('intro')[41]=-28
  })
  f.brief.keep=['intro']
  const p=plan(f)
  assert.deepEqual(p.performances[0].pauses,[[19,26]])
  assert.deepEqual(p.performances[0].core,[10,42])
  assert.equal(p.options[0].selection[0].span[0],10)
  f.brief.remove=['check']
  assert.throws(()=>plan(f),/No usable/)
  f.brief.remove=[]
  f.brief.keep.push('flub')
  assert.throws(()=>plan(f),/Account for passage/)
})

test('refuse a split word, bad framing or unsupported source account',()=>{
  const f=fixture()
  const a=f.brief.passages[0]
  a.span=[0,17]
  f.brief.passages.splice(1,0,{...a,id:'split',span:[17,60]})
  assert.throws(()=>plan(f),/divides a word/)
  assert.throws(()=>plan(fixture(({brief})=>{brief.punch.zoom=3})),/focus or zoom/)
  assert.throws(()=>plan(fixture(({brief})=>{brief.passages.pop()})),/points/)
  const g=fixture()
  g.brief.inserts[0].over.frame=56
  assert.throws(()=>plan(g),/Screen anchor/)
})

test('comparison uses only local media and keeps transcript data out of markup',()=>{
  const f=fixture()
  f.brief.passages[0].evidence='</script><img src=oops>'
  const html=comparison(plan(f))
  assert.equal(html.split('</script>').length,2)
  assert.ok(!html.includes('<img'))
  assert.ok(!html.includes('innerHTML'))
  assert.ok(!html.includes('intro.mov'))
  assert.match(html,/Compare with an original/)
  assert.match(html,/\.textContent/)
  assert.doesNotThrow(()=>new Function(html.split('<script>')[1].split('</script>')[0]))
})

test('switch cuts on the same recorded sample or jump past a removed beat',()=>{
  const p=plan()
  const [slow,fast]=p.options.map(o=>o.selection)
  const beats=p.brief.beats.map(b=>b.id)
  const fare=slow[2],other=fast[1]
  const from=fare.cut[0]+21.75-fare.span[0]
  const to=matchingFrame(beats,fare,from,fast)
  assert.equal(to-other.cut[0]+other.span[0],21.75)
  assert.equal(matchingFrame(beats,other,to,slow),from)
  assert.equal(matchingFrame(beats,slow[1],slow[1].cut[0]+2,fast),other.cut[0])
  assert.equal(matchingFrame(beats,slow[0],0,fast),0)
})

const commands=['../../scripts/production.mjs','../../../claude/comp-room/scripts/production.mjs']
  .map(p=>fileURLToPath(new URL(p,import.meta.url)))
const tools=['ffmpeg','ffprobe'].every(c=>spawnSync(c,['-version']).status===0)
test('local packaged pair renders the same audio and real crop after a dry run',{skip:!tools},t=>{
  const cwd=mkdtempSync(join(tmpdir(),'studio pace '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const put=(name,obj)=>writeFileSync(join(cwd,name),JSON.stringify(obj))
  const file=name=>readFileSync(join(cwd,name))
  const read=name=>JSON.parse(file(name))
  function run(host,...args){
    return JSON.parse(execFileSync(process.execPath,[commands[host],...args],{cwd,timeout:45000}))
  }
  const ff=(...args)=>execFileSync('ffmpeg',['-nostdin','-v','error',...args],{cwd})
  ff('-f','lavfi','-i','testsrc2=size=96x160:rate=30:duration=2','-f','lavfi','-i',
    'sine=frequency=440:duration=2:sample_rate=48000','-af','volume=0:enable=lt(t\\,0.32)+gt(t\\,1.34)',
    '-c:a','pcm_s16le','-c:v','libx264','take.mov')
  put('index.json',{schema:1,assets:[{id:'take',file:'take.mov',role:'take',words:[{f:10,end:40,w:'Test'}]}]})
  const {sourceHash}=run(0,'ingest','index.json','lock.json')
  put('brief.json',{schema:1,sourceHash,method:'Synthetic tone',thesis:'Check a crop.',
    passages:[{id:'say',source:'take',span:[0,60],point:'Test',basis:'heard',evidence:'Tone'}],
    beats:[{id:'hook',choices:['say'],emphasis:true}],punch:{zoom:1.25,x:.5,y:.5}})
  const args=['pace','lock.json','.','brief.json']
  assert.equal(run(0,...args,'draft','--plan').distinct,true)
  assert.equal(existsSync(join(cwd,'draft/brisk/review.mp4')),false)
  run(1,...args,'play')
  const receipt=read('play/pair.json')
  verify(receipt,'pair')
  assert.equal(receipt.planHash,read('draft/plan.json').hash)
  assert.equal(receipt.page,sha(file('play/index.html')))
  const script=file('play/index.html').toString().split('<script>')[1].split('</script>')[0]
  assert.doesNotThrow(()=>new Function(script))
  for(const o of read('draft/plan.json').options){
    const base='play/'+o.mode+'/'
    assert.deepEqual(read(base+'edit.json'),o.edit)
    const m=read(base+'map.json'),start=m.runs[0].span[0]
    const mono=path=>ff('-i',path,'-map','0:a','-f','s16le','pipe:1')
    assert.ok(mono(base+'rough.mov').equals(mono('take.mov').subarray(start*3200,(start+m.format.frames)*3200)))
    const image=(path,filter)=>ff('-i',path,'-vf',filter,'-frames:v','1','-pix_fmt','gray','-f','rawvideo','pipe:1')
    const frame=image(base+'review.mp4','trim=start_frame='+(20-start))
    const original=image('take.mov','trim=start_frame=20')
    const crop=image('take.mov','trim=start_frame=20,crop=76:128:10:16,scale=96:160:flags=lanczos')
    const delta=b=>frame.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0)/frame.length
    assert.ok(o.mode==='brisk'?delta(crop)<delta(original):delta(original)<delta(crop))
  }
})
