import test from 'node:test'
import assert from 'node:assert/strict'
import {seal,verify,sha} from '../../studio/spot.mjs'
import {mapCut} from '../../studio/cut.mjs'
import {cutPage} from '../../studio/cut-page.mjs'
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,renameSync,rmSync,existsSync,appendFileSync,symlinkSync} from 'node:fs'
import {execFileSync,spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {writePcm16,readPcm16} from '../../studio/wav.mjs'

function fixture(rate=[30,1]){
  const asset=(id,frames,words)=>({id,file:id+'.mov',role:words?'take':'screen',frames,
    sha256:(id==='a'?'a':id==='b'?'b':'c').repeat(64),...(words?{words}:{} )})
  const word=(w,f,end)=>({w,f,end,confidence:.91})
  const lock=seal({schema:1,kind:'sources',format:{width:96,height:160,rate,audioHz:48000,channels:1},
    assets:[asset('a',32,[word('five',1,6),word('three',19,25)]),
      asset('b',40,[word('does',3,8),word('not',9,13),word('stop',14,24)]),asset('screen',15)],
    rules:[{id:'withdrawn',source:'a',span:[1,6],mode:'omit'},
      {id:'correction',source:'a',span:[19,25],mode:'keep'},
      {id:'negation',source:'b',span:[9,24],mode:'keep'}]})
  const edit={schema:1,sourceHash:lock.hash,clips:[
    {id:'error',source:'a',span:[0,8],keep:false},
    {id:'pause',source:'a',span:[8,17],keep:false},
    {id:'correct',source:'a',span:[17,32],keep:true},
    {id:'intro',source:'b',span:[0,9],keep:true},
    {id:'negative',source:'b',span:[9,13],keep:true},
    {id:'verb',source:'b',span:[13,40],keep:true}],
    inserts:[{id:'sign',source:'screen',span:[2,13],over:{source:'a',frame:18}}]}
  return {lock,edit}
}

test('a withdrawn number cannot be used even with the correction still present',()=>{
  const {lock,edit}=fixture()
  edit.clips[0].keep=true
  assert.throws(()=>mapCut(lock,edit),/withdrawn/)
})
test('removing the whole word “not” cannot reverse the speaker’s meaning',()=>{
  const {lock,edit}=fixture()
  edit.clips[4].keep=false
  assert.throws(()=>mapCut(lock,edit),/negation/)
})

test('untrusted wording cannot escape the review page or hide a source change',()=>{
  const {lock,edit}=fixture()
  edit.clips[0].reason='</script><img onerror="alert(1)">'
  const page=cutPage(mapCut(lock,edit),edit,lock.rules)
  assert.equal(page.split('</script>').length,2)
  assert.ok(!page.includes('<img'))
  assert.ok(page.includes('textContent'))
  assert.ok(!page.includes('innerHTML'))
  assert.ok(page.includes('revised-edit.json'))
  assert.ok(!page.includes('a.mov'))
})

test('map keeps the full source history, surviving words and insert offsets',()=>{
  const {lock,edit}=fixture()
  const m=mapCut(lock,edit)
  verify(m,'cut')
  assert.deepEqual(m,mapCut(lock,edit))
  assert.equal(m.format.frames,55)
  assert.equal(m.format.samples,88000)
  assert.deepEqual(m.clips[0].cut,null)
  assert.deepEqual(m.clips[1].sourceSamples,[12800,27200])
  assert.deepEqual(m.words.map(w=>w.w),['three','does','not','stop'])
  assert.deepEqual(m.words[2],{source:'b',index:1,span:[9,13],sourceSamples:[14400,20800],
    w:'not',f:24,end:28,cutSamples:[38400,44800],confidence:.91})
  assert.deepEqual(m.screens[0].cut,[1,12])
  assert.deepEqual(m.picture.map(p=>p.span),[[17,18],[2,13],[29,32],[0,40]])
  edit.clips[1].keep=true
  const restored=mapCut(lock,edit)
  assert.deepEqual(restored.screens[0].cut,[10,21])
  assert.equal(restored.words[0].f,11)
  edit.clips[1].keep=false
  assert.deepEqual(mapCut(lock,edit),m)
})

test('fractional frame boundaries use the cumulative clock, even for hundreds of joins',()=>{
  const {lock,edit}=fixture([30000,1001])
  const m=mapCut(lock,edit)
  assert.equal(m.format.samples,88088)
  assert.deepEqual(m.clips[2].sourceSamples,[27227,51251])
  assert.deepEqual(m.words[2].cutSamples,[38438,44845])
  const {hash,...body}=lock
  const first=body.assets[0]
  const long=seal({...body,assets:[{...first,frames:1000,words:[]}],rules:[]})
  const clips=Array.from({length:1000},(_,i)=>({id:'s'+i,source:'a',span:[i,i+1],keep:i%3!==0}))
  const mapped=mapCut(long,{schema:1,clips,sourceHash:long.hash})
  assert.equal(mapped.format.samples,1066666)
  assert.equal(mapped.runs.at(-1).cutSamples[1],mapped.format.samples)
  assert.equal(mapped.runs.reduce((n,r)=>n+r.cutSamples[1]-r.cutSamples[0],0),mapped.format.samples)
  assert.ok(mapped.runs.some(r=>r.sampleAdjustment===1)&&mapped.runs.some(r=>r.sampleAdjustment===-1))
})

test('a locked performance, its anchors and the sealed source account survive malformed edits',()=>{
  const {lock,edit}=fixture()
  const {hash,...body}=lock
  const locked=seal({...body,assets:[body.assets[0]],rules:[],locked:true})
  const full={...edit,sourceHash:locked.hash,clips:edit.clips.slice(0,3).map(c=>({...c,keep:true})),inserts:[]}
  assert.equal(mapCut(locked,full).format.frames,32)
  full.clips[0].keep=false
  assert.throws(()=>mapCut(locked,full),/Locked/)
  for(const [change,message] of [
    [e=>e.clips.splice(0,1),/Partition/],
    [e=>e.clips[0].span[1]=10,/Partition/],
    [e=>e.clips[5].id='correct',/duplicate/],
    [e=>e.clips[2].keep=false,/correction/],
    [e=>e.clips.reverse(),/negation/],
    [e=>e.clips[0].span[0]=.5,/Invalid range/],
    [e=>e.inserts[0].over.frame=1,/anchor/],
    [e=>e.inserts.push({...e.inserts[0],id:'twin'}),/overlap/],
    [e=>e.sourceHash='abc',/Stale/],
    [e=>e.inserts[0].over.frame=27,/anchor/],
    [e=>e.clips[0].command='example',/Unexpected/]
  ]){
    const changed=structuredClone(edit);change(changed)
    assert.throws(()=>mapCut(lock,changed),message)
  }
  const noRules=seal({...body,rules:[]})
  const partial=structuredClone(edit)
  partial.sourceHash=noRules.hash
  partial.clips[1].span[1]=partial.clips[2].span[0]=20
  assert.throws(()=>mapCut(noRules,partial),/crosses word/)
  lock.rules.length=0
  assert.throws(()=>mapCut(lock,edit),/Changed/)
})

const hosts=['../../scripts/production.mjs','../../../claude/comp-room/scripts/production.mjs'].map(p=>fileURLToPath(new URL(p,import.meta.url)))
const tools=['ffmpeg','ffprobe'].every(c=>spawnSync(c,['-version']).status===0)
for(const rate of [[30,1],[30000,1001]])test('real packaged cut, relink, restore and failed overwrite at '+rate.join('/'),{skip:!tools},t=>{
  const dir=mkdtempSync(join(tmpdir(),'studio source edit '))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const p=name=>join(dir,name)
  const read=name=>JSON.parse(readFileSync(p(name)))
  const put=(name,data)=>writeFileSync(p(name),JSON.stringify(data))
  const run=(host,...args)=>spawnSync(process.execPath,[hosts[host],...args],{cwd:dir,encoding:'utf8',timeout:45000})
  const ok=(...args)=>{const r=run(...args);assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout)}
  const ff=(...args)=>execFileSync('ffmpeg',['-nostdin','-v','error',...args],{cwd:dir})
  const {lock,edit}=fixture(rate)
  mkdirSync(p('original'))
  const raw=new Map()
  const index={schema:1,rules:lock.rules,assets:lock.assets.map(({sha256,frames,...a},i)=>{
    const wave=writePcm16(Int16Array.from({length:Math.round(frames*48000*rate[1]/rate[0])},(_,s)=>1000*i+(s%731)),48000,1)
    raw.set(a.id,wave.subarray(44))
    writeFileSync(p('wave.wav'),wave)
    ff('-f','lavfi','-i','color='+['red','blue','lime'][i]+':s=96x160:r='+rate.join('/'),
      ...(i<2?['-i','wave.wav','-c:a','copy']:[]),'-vf','trim=end_frame='+frames,'-c:v','libx264','-movie_timescale','48000','original/'+a.file)
    return a
  })}
  put('original/index.json',index)
  edit.sourceHash=ok(0,'ingest','original/index.json','lock.json').sourceHash
  put('edit.json',edit)
  const make=(host,media,out)=>ok(host,'cut','lock.json',media,'edit.json',out)
  const r=make(0,'original','first')
  verify(r,'rough-cut')
  for(const [key,hash] of Object.entries(r.outputs))assert.equal(sha(readFileSync(p('first/'+key))),hash)
  assert.equal(read('first/words.json')[2].w,'not')
  assert.match(readFileSync(p('first/captions.srt'),'utf8'),/not/)
  assert.match(readFileSync(p('first/index.html'),'utf8'),/review.mp4/)
  const m=read('first/map.json')
  const {pcm}=readPcm16(readFileSync(p('first/voice.wav')),48000,m.format.samples)
  assert.deepEqual(pcm,Buffer.concat([raw.get('a').subarray(m.runs[0].sourceSamples[0]*2),raw.get('b')]))
  const rgb=ff('-i','first/review.mp4','-vf','scale=1:1','-pix_fmt','rgb24','-f','rawvideo','pipe:1')
  assert.equal(rgb.length,55*3)
  for(let i=0;i<55;i++){
    const primary=i===0||i>=12&&i<15?0:i<12?1:2
    assert.ok(rgb[3*i+primary]>200,'wrong screen at frame '+i)
  }
  assert.match(run(0,'cut','lock.json','original','edit.json','first').stderr,/EEXIST/)
  renameSync(p('original'),p('moved folder'))
  assert.deepEqual(make(1,'moved folder','second'),r)
  edit.clips[1].keep=true
  put('edit.json',edit)
  const restored=make(1,'moved folder','third')
  assert.equal(restored.format.frames,64)
  const remap=read('third/map.json')
  assert.deepEqual(remap.screens[0].cut,[10,21])
  assert.deepEqual(read('first/receipt.json'),r)
  for(const a of read('lock.json').assets)assert.equal(sha(readFileSync(p('moved folder/'+a.file))),a.sha256)
  symlinkSync('a.mov',p('moved folder/link.mov'))
  for(const file of ['link.mov','../first/rough.mov','https://invalid/movie.mp4']){
    put('moved folder/bad.json',{...index,assets:[{...index.assets[0],file}]})
    assert.match(run(0,'ingest','moved folder/bad.json','rejected.json').stderr,/regular media|basename/)
    assert.ok(!existsSync(p('rejected.json')))
  }
  appendFileSync(p('moved folder/a.mov'),'changed')
  assert.match(run(1,'cut','lock.json','moved folder','edit.json','bad').stderr,/Changed source/)
  assert.ok(!existsSync(p('bad')))
})
