import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync,writeFileSync,copyFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {assessReadback,readback} from '../../studio/readback.mjs'
import {sha,verify} from '../../studio/spot.mjs'

const source={frames:60,fps:30,lines:[{line:'One more.',words:[{text:'One',frame:1},{text:'more.',frame:4}]}]}
const plan={schema:1,id:'read',basis:'Synthetic optical test',width:720,height:1280,
  frames:60,rate:[30,1],reference:sha(JSON.stringify(source)),export:'d'.repeat(64),reviewWidth:360,
  safe:[.05,.08,.9,.84],minHeight:12,minHold:14,tolerance:2,letterCase:'exact',
  phrases:[{span:[6,22],cues:[0,5]}]}
const line=(text='One more.',box=[.2,.5,.6,.07])=>({text,box,confidence:.9})
const readings=()=>Array.from({length:16},()=>[line()])
const check=(patch={},frames=readings())=>assessReadback({...plan,...patch},source,frames)
test('read every promised frame, assemble left to right and preserve punctuation',()=>{
  const frames=readings()
  frames[0]=[line('more.',[.5,.47,.4,.14]),line('One',[.15,.5,.31,.1])]
  frames[1]=[line('more.',[.4,.55,.4,.15]),line('One',[.3,.3,.31,.1])]
  const result=check({},frames)
  verify(result,'type-readback')
  assert.equal(result.state,'matched')
  assert.deepEqual(result.size,[360,640])
  assert.equal(result.holds[0].longestClear,16)
  assert.deepEqual(result.events.map(x=>x.delta),[-1,1])
  frames[0]=[line('ONE MORE.')]
  assert.equal(check({},frames).state,'review')
  assert.equal(check({letterCase:'fold'},frames).state,'matched')
  frames[1]=[line('One more')]
  assert.equal(check({letterCase:'fold'},frames).issues[0].at,7)
})
test('single-frame loss, low confidence, offscreen and tiny text split the clear run',()=>{
  const frames=readings()
  frames[2]=[line('One ore.')]
  frames[3]=[line(undefined,[0,.3,.8,.1])]
  frames[4]=[line(undefined,[.2,.2,.3,.01])]
  frames[5][0].confidence=.1
  frames[6]=[]
  const result=check({},frames)
  assert.equal(result.state,'review')
  assert.equal(result.holds[0].longestClear,9)
  assert.deepEqual(result.issues.map(i=>i.reasons[0]),['copy','margin','small','uncertain','copy'])
  assert.throws(()=>check({},frames.slice(1)),/Incomplete/)
  frames[0]=[line('bad',[])]
  assert.throws(()=>check({},frames),/Malformed/)
})
test('flag short reads and displaced word cues even when all glyphs are recognized',()=>{
  const r=check({minHold:1,phrases:[{span:[6,19],cues:[1,8]}]},readings().slice(0,13))
  assert.equal(r.state,'review')
  assert.deepEqual(r.issues,[{phrase:0,reason:'cue',words:[1]},{phrase:0,reason:'short-hold',minimum:14}])
  assert.equal(check({minHold:17}).issues[0].reason,'short-hold')
})
test('reject omitted tokens, bad clocks, unbounded frame plans and duplicate coverage',()=>{
  for(const patch of [{reviewWidth:99},{reviewWidth:800},{letterCase:'lenient'},{minHeight:0},
    {safe:[.1,.1,.95,.9]},{tolerance:-1},{frames:61},{phrases:[]},
    {phrases:[{span:[6,99],cues:[1,2]}]},{phrases:[{span:[6,22],cues:[2]}]}])assert.throws(()=>check(patch))
  const wrong=structuredClone(source)
  wrong.lines[0].words[0].frame=-1
  assert.throws(()=>assessReadback(plan,wrong,readings()),/ordered word times/)
  wrong.lines[0].line='Won more.'
  assert.throws(()=>assessReadback(plan,wrong,readings()),/intact/)
  assert.throws(()=>assessReadback({...plan,phrases:[...plan.phrases,...plan.phrases]},
    {...source,lines:[...source.lines,...source.lines]},readings()),/disjoint/)
})
test('readback binds both files and leaves existing reports untouched',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'read test '))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const film=join(dir,'picture.mp4'),script=join(dir,'script.json')
  writeFileSync(film,'wrong')
  writeFileSync(script,'{}')
  await assert.rejects(readback(plan,film,script),/Transcript changed/)
  writeFileSync(script,JSON.stringify(source))
  await assert.rejects(readback(plan,film,script),/Delivery changed/)
  copyFileSync(new URL('../../scripts/desk.mjs',import.meta.url),join(dir,'desk.mjs'))
  writeFileSync(join(dir,'plan.json'),JSON.stringify(plan))
  const proc=spawnSync(process.execPath,['desk.mjs','readback','plan.json',film,script,'script.json'],{cwd:dir})
  assert.equal(proc.status,1)
  assert.match(proc.stderr.toString(),/Delivery changed/)
  assert.equal(readFileSync(script,'utf8'),JSON.stringify(source))
})

test('a short audio track refuses review and a blank hold cannot certify the words',async t=>{
  if(!process.env.PATH||spawnSync('ffmpeg',['-version']).status!==0)return t.skip('Requires ffmpeg')
  const dir=mkdtempSync(join(tmpdir(),'readback test '))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const film=join(dir,'words.mp4'),script=join(dir,'words.json')
  writeFileSync(script,JSON.stringify(source))
  const encode=duration=>{
    const proc=spawnSync('ffmpeg',['-nostdin','-loglevel','error','-y','-f','lavfi','-i','color=c=black:s=180x320:d=2:r=30',
      '-f','lavfi','-i','anullsrc=r=48000:cl=stereo:d='+duration,'-c:v','libx264','-c:a','aac',film])
    assert.equal(proc.status,0)
    return {...plan,width:180,height:320,reviewWidth:180,export:sha(readFileSync(film))}
  }
  if(process.platform!=='darwin'){
    await assert.rejects(readback(encode(2),film,script),/macOS/)
    return
  }
  await assert.rejects(readback(encode(1.986),film,script),/sound clock/)
  if(process.env.STUDIO_TEST_VISION==='1'){
    const result=await readback(encode(2),film,script)
    assert.equal(result.state,'review')
    assert.equal(result.checked,16)
    assert.equal(result.holds[0].longestClear,0)
    assert.ok(result.issues.every(i=>i.reasons.includes('copy')))
  }
})
