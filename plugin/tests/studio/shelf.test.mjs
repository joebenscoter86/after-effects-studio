import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {tmpdir} from 'node:os'
import {catalog,recordVariant,controlVariant,shortlist,author,shelfCommand} from '../../studio/shelf.mjs'
import {seal} from '../../studio/spot.mjs'

const c=catalog()
const parent=c.entries.find(r=>r.job==='move-camera'&&r.provides?.includes('depth: parallax')&&r.level==='recipe'&&!r.variant_of)
const card={schema:1,id:'bench-study',parent:parent.id+'@'+parent.revision,method:'retreat-contact',
  job:'move-camera',name:'Test movement',line:'A two-plane move',needs:['3d-camera'],support:['add-depth'],
  mood:['test'],controls:['distance'],limits:'one mechanism',examples:['paper'],until:'2099-01-01T00:00:00.000Z',
  evidence:{level:'code-tested',note:'Synthetic test only'}}
const brief={schema:1,job:'move-camera',support:['add-depth'],available:['3d-camera'],route:'code',
  timing:'pause',seconds:3,mood:['test'],evidence:'tested'}
const profile=seal({schema:1,kind:'transfer',arrived:30,ratio:.5,depth:1.4,cue:{frame:61,sample:97600},
  edit:{start:0,hold:8,compression:12,hit:60,release:18,rate:30,frames:90},
  poses:Array.from({length:90},(_,f)=>({f,distance:.5+.5*Math.min(1,f/30),hit:f===60,press:Math.max(0,1-Math.abs(f-60)/10)}))})
const shelf=recordVariant(c,null,card,profile),key=shelf.rows[0].key
const clock={schema:1,frames:120,rate:30,start:2,arrive:49,hit:80,returnEnd:103,depth:12,stroke:2}
const has=(b,s=shelf)=>shortlist(c,b,s).flatMap(r=>[r,...r.alternates]).some(r=>r.key===key)

test('true variants share a family, while conflicting timing or renderer and owner requests exclude the candidate',()=>{
  const hits=shortlist(c,brief,shelf)
  assert.equal(hits[0].key,key)
  assert(hits[0].alternates.some(r=>r.key===card.parent))
  assert.equal(hits[0].evidence,'code-tested')
  for(const edit of [{evidence:'owner'},{timing:'continuous'},{route:'ae'},{available:[]},{job:'list-items'}])
    assert(!has({...brief,...edit}))
  assert(!shortlist(c,brief).some(r=>r.source==='project'))
  assert.throws(()=>shortlist(c,{...brief,job:'invent'}),/job/)
  assert.throws(()=>recordVariant(c,null,{...card,evidence:{level:'owner',note:'claim'}},profile),/proof/)
})

test('pinned revisions branch and restore without editing history or accepting an observed technique',()=>{
  assert.equal(recordVariant(c,shelf,card,profile),shelf)
  const held=controlVariant(c,shelf,key,'disable','missed')
  assert(!has(brief,held)&&has(brief))
  assert.throws(()=>author(c,held,key,clock),/active/)
  const rolled=controlVariant(c,held,key,'restore','rechecked')
  assert.deepEqual(author(c,rolled,key,clock),author(c,shelf,key,clock))
  assert.equal(rolled.previous,held.hash)
  assert.throws(()=>controlVariant(c,rolled,key,'restore','again'),/pinned/)
  assert.throws(()=>shortlist({...c,version:'drift'},brief,rolled),/Reconcile/)
  const observation=recordVariant(c,null,{...card,evidence:{level:'observed',note:'no proof'}},profile)
  assert(!shortlist(c,brief,observation).some(r=>r.source==='project'))
  assert.throws(()=>author(c,observation,observation.rows[0].key,clock),/route-tested/)
  assert.throws(()=>recordVariant(c,null,{...card,until:'2000-01-01T00:00:00.000Z'},profile),/Expired/)
})

test('retiming preserves the quiet interval, contact, full stroke and relative sound including rate changes',()=>{
  const a=author(c,shelf,key,clock)
  assert.deepEqual(a.poses[0],[6,1,1,0,0])
  assert.equal(a.poses[80][3],2)
  assert.deepEqual(a.cue,{frame:81,sample:129600})
  const b=author(c,shelf,key,{...clock,frames:240,rate:60,hit:160,returnEnd:206})
  assert.equal(a.cue.sample,b.cue.sample)
  assert.throws(()=>author(c,shelf,key,{...clock,arrive:65}),/quiet/)
  assert.throws(()=>author(c,shelf,key,{...clock,stroke:-2}),/stroke/)
  assert.throws(()=>author(c,{...shelf,rows:[]},key,clock),/Changed/)
})

test('generated controls import in isolation and never evaluate notes or let consumers mutate poses',async t=>{
  const root=mkdtempSync(join(tmpdir(),'study-code-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const path=join(root,'study.json'),edit=join(root,'edit.json'),out=join(root,'out')
  const local=recordVariant(c,null,{...card,line:'throw Error("embedded command")'},profile)
  writeFileSync(path,JSON.stringify(local));writeFileSync(edit,JSON.stringify(clock))
  shelfCommand('author',[path,local.rows[0].key,edit,out])
  const file=join(out,'control.mjs')
  assert(!readFileSync(file,'utf8').includes('embedded command'))
  const driver=await import(pathToFileURL(file))
  driver.controls(80)[3]=999
  assert.equal(driver.controls(80)[3],2)
  assert.throws(()=>driver.controls(120),/Frame/)
  assert.throws(()=>shelfCommand('author',[path,local.rows[0].key,edit,out]),/EEXIST/)
})
