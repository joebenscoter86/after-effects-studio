import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {seal,sha} from '../../studio/spot.mjs'
import {checkMap,bindNotes,openCut,createRoom} from '../../studio/notebook.mjs'
import {notePage} from '../../studio/note-page.mjs'
import {notePlan,choosePlan,runNotes} from '../../studio/note-render.mjs'

const cut=seal({schema:1,kind:'notebook',version:'1',title:'Test </script><script>throw 1</script>',
  width:128,height:96,frames:90,fps:30,beats:[{f:0,label:'Start'},{f:35,label:'End'}],
  words:[{w:'The',f:0},{w:'ridge',f:22},{w:'lands',f:38}]})
const first={id:1,f:19,end:20,body:'Earlier',mode:'edit',box:[.25,.1,.5,.39]}
const second={...first,id:2,f:50,end:60,box:null}
const third={...first,id:3,f:75,end:76}
const protect={...first,id:4,f:12,end:45,mode:'keep',box:[.01,.55,1,1]}
const packet={cut:cut.hash,notes:[first,second,third,protect]}
const bound=bindNotes(cut,packet)
const move={start:12,end:32,rect:[0,0,120,48],from:9,count:10}
const task=(id,m)=>({id,label:'Hold',detail:'Start with a ten frame handle',moves:[m]})
const plan=(layer={},extra={})=>notePlan(cut,bound,{version:'2',changes:[{...task(1,{...move,...layer}),...extra}]})

test('notes are pinned to a specific version and derive their own time context',()=>{
  assert.equal(checkMap(cut),cut)
  assert.equal(bound.notes[1].beat,'End')
  assert.equal(bound.notes[0].phrase,'The ridge lands')
  assert.throws(()=>checkMap({...cut,words:[{w:'x',f:90}]}),/order/)
  assert.throws(()=>checkMap({...cut,beats:[{f:1,label:'a'}]}),/increasing/)
  assert.throws(()=>bindNotes(cut,{...packet,cut:'old'}),/Stale/)
  assert.throws(()=>bindNotes(cut,{...packet,notes:[first,first]}),/IDs/)
  assert.throws(()=>bindNotes(cut,{...packet,notes:[{...first,box:[.1,.2,2,.4]}]}),/mark/)
  assert.ok(!notePage(cut).includes(cut.title))
  assert.ok(notePage(cut).includes('Mark picture'))
})
test('questions, stale directions, out-of-bounds and protected moves stop before render',()=>{
  assert.deepEqual(plan().pending,[2,3])
  assert.throws(()=>plan({rect:[0,0,128,96]}),/Protected/)
  assert.throws(()=>plan({rect:[0,0,20,22]}),/misses/)
  assert.throws(()=>plan({start:18,end:92}),/time available/)
  assert.throws(()=>plan({from:81}),/handles/)
  assert.throws(()=>plan({plate:'../../bad'}),/digest/)
  assert.throws(()=>plan({},{question:'Which one?'}),/Clarify/)
  assert.throws(()=>plan({},{id:4}),/protected/)
  assert.throws(()=>plan({},{cues:[{f:0,label:'No'}]}),/cue/)
  assert.throws(()=>notePlan(cut,{...bound,notes:[]},{}),/Changed/)
  assert.throws(()=>notePlan(cut,bound,{version:'2',changes:[task(1,move),task(2,move)]}),/Overlapping/)
})
test('keep, undo and refine are independent, versioned, explicit decisions',()=>{
  const p=notePlan(cut,bound,{version:'2',changes:[task(1,move),task(2,{...move,start:49,end:60}),task(3,{...move,start:72,end:84})]})
  const picks=[{id:1,action:'keep'},{id:2,action:'undo'},{id:3,action:'refine',body:'Cut later'}]
  const result=choosePlan(cut,p,{plan:p.hash,picks})
  assert.deepEqual(result.selection.changes.map(x=>x.id),[1])
  assert.deepEqual(result.refine,[{id:3,body:'Cut later'}])
  assert.throws(()=>choosePlan(cut,p,{plan:p.hash,picks:picks.slice(1)}),/choices/)
  assert.throws(()=>choosePlan(cut,p,{plan:'stale',picks}),/revision/)
  assert.equal(choosePlan(cut,p,{plan:p.hash,picks:picks.map(x=>({...x,action:'undo'}))}).restore,true)
})
test('local picture branch preserves protected pixels, audio and original, rejects tampering',t=>{
  const root=mkdtempSync(join(tmpdir(),'notes trial '))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const p=name=>join(root,name)
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','testsrc2=size=128x96:rate=30:duration=3',
    '-f','lavfi','-i','sine=d=3:r=48000','-c:v','libx264','-c:a','aac',p('source.mp4')])
  createRoom(p('source.mp4'),cut,p('room'))
  const c=openCut(p('room'))
  const directions=bindNotes(c,{...packet,cut:c.hash})
  const desc=notePlan(c,directions,{version:'2',changes:[task(1,move)]})
  writeFileSync(p('work.json'),JSON.stringify(desc))
  runNotes('render',[p('room'),p('work.json'),p('v2')])
  const original=openCut(p('room')),revised=openCut(p('v2'))
  assert.equal(original.hash,c.hash)
  assert.notEqual(revised.movie,c.movie)
  assert.throws(()=>bindNotes(revised,{...packet,cut:c.hash}),/Stale/)
  assert.throws(()=>runNotes('render',[p('room'),p('work.json'),p('v2')]),/EEXIST/)
  assert.equal(JSON.parse(readFileSync(p('v2/result.json'))).protectedFrames,90)
  writeFileSync(p('work.json'),JSON.stringify({...desc,changes:[]}))
  assert.throws(()=>runNotes('render',[p('room'),p('work.json'),p('bad')]),/Changed/)
  writeFileSync(p('room/cut.mp4'),'changed')
  assert.throws(()=>openCut(p('room')),/Stale/)
})

test('one silent plate can recur at exact frames and survives reopening independently of the artist copy',t=>{
  const root=mkdtempSync(join(tmpdir(),'plate review '))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const p=name=>join(root,name)
  const ff=(...args)=>execFileSync('ffmpeg',['-v','error','-nostdin',...args],{maxBuffer:2e6})
  ff('-f','lavfi','-i','color=black:size=128x96:rate=30:duration=3',
    '-f','lavfi','-i','sine=d=3:r=48000','-c:v','libx264','-c:a','aac',p('source.mp4'))
  ff('-f','lavfi','-i','color=white:size=64x32:rate=30','-frames:v','20','-c:v','libx264',p('white.mp4'))
  const bytes=readFileSync(p('white.mp4')),plate=sha(bytes),asset='media/'+plate+'.mp4'
  mkdirSync(p('media'))
  writeFileSync(p(asset),bytes)
  createRoom(p('source.mp4'),cut,p('room'))
  const c=openCut(p('room'))
  const directions=bindNotes(c,{cut:c.hash,notes:[{...first,mode:'film',box:null,f:0,end:c.frames}]})
  const moves=[12,70].map(start=>({start,end:start+20,rect:[16,24,64,32],plate}))
  const plan=notePlan(c,directions,{version:'2',changes:[{id:1,label:'Progress',detail:'Show twice',moves}]})
  writeFileSync(p('plan.json'),JSON.stringify(plan))
  const render=out=>runNotes('render',[p('room'),p('plan.json'),p(out)])
  render('candidate')
  writeFileSync(p(asset),'replaced')
  assert.throws(()=>render('stale'),/Changed picture plate/)
  assert.deepEqual(readFileSync(p('candidate/'+asset)),bytes)
  const gray=ff('-i',p('candidate/cut.mp4'),'-vf','format=gray','-f','rawvideo','pipe:1')
  assert.equal(gray.length,90*96*128)
  for(let frame=0;frame<c.frames;frame++){
    const pixel=(x,y)=>gray[(frame*96+y)*128+x]
    const active=moves.some(m=>m.start<=frame&&frame<m.end)
    assert.equal(pixel(32,40)>225,active,'plate visibility on frame '+frame)
    assert.ok(pixel(32,64)<20,'outside plate on frame '+frame)
  }
})
