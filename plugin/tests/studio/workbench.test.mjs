import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,rmSync,symlinkSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {seal,sha} from '../../studio/spot.mjs'
import {bind,trace,prepare,resolveSession,inspectDesk} from '../../studio/workbench.mjs'
import {options} from '../../studio/responses.mjs'
import {reviewPage} from '../../studio/review-page.mjs'
const marks=[{id:'body',x:.48,y:.55},{id:'lever',x:.22,y:.19}]
const samples=[{tick:-1,marks:[]},{tick:0,marks},{tick:1,marks}]
const shot={id:'hold',source:'machine',revision:sha('v1'),start:0,samples,
  objects:marks.map(m=>({id:m.id,status:'editable',control:'Material'}))}
const cut={id:'old',title:'Example',frames:3,checks:[],shots:[shot],clip:'local.mp4'}
const input={schema:1,id:'short',revision:1,rate:[30,1],cuts:[cut],chosen:'old',stage:'Timing',
  brief:'Use a longer hold.',intake:'Original.',history:[],assets:[],spentMs:21,budgetMs:200,cents:0}
const board=seal({...input,kind:'director-desk',entries:[cut,{...cut,id:'other'}]})
const note={schema:1,kind:'circle',desk:board.hash,frame:1,choice:'old',rect:[.4,.42,.2,.2],text:'</script> change color'}
const events=[{action:'note',request:note},{action:'accept',choice:'other'}]
const session={schema:1,kind:'desk-session',desk:board.hash,events}
function fresh(frames,patch={}){
  const next={...shot,revision:sha('v2'),samples:frames,...patch}
  return seal({...input,revision:2,kind:'director-desk',entries:[{...cut,id:'later',shots:[next]}]})
}
test('identity, note, accept, undo, and inert text',()=>{
  const receipt=resolveSession(board,session)
  assert.equal(receipt.chosen,'other')
  assert.equal(receipt.notes[0].object,'body')
  assert.equal(receipt.notes[0].tick,0)
  assert.equal(receipt.notes[0].revision,sha('v1'))
  assert.equal(receipt.notes[0].text,note.text)
  assert.equal(resolveSession(board,{...session,events:[...events,{action:'undo'}]}).chosen,'old')
  assert.throws(()=>resolveSession(board,{...session,events:[{action:'undo'}]}),/Nothing/)
  assert.throws(()=>resolveSession(board,{...session,events:[{action:'render'}]}),/Unsupported/)
  assert.throws(()=>resolveSession(board,{...session,events:[{...events[1],script:'x'}]}),/Invalid/)
  assert(!reviewPage({...board,brief:note.text},bind).includes(note.text))
})
test('circle identifies one visible anchor, never trusts a proposed object or a stale board',()=>{
  for(const change of [{rect:[0,0,1,1]},{rect:[0,0,.1,.1]},{rect:[.1,.2,1,.1]},{object:'lever'},
    {desk:sha('other')},{frame:0},{frame:1.2},{frame:3},{text:''}]){
    assert.throws(()=>bind(board,{...note,...change}))
  }
  assert.throws(()=>resolveSession({...board,rate:[60,1]},session),/Changed/)
  assert.throws(()=>resolveSession(fresh(samples),session),/Stale/)
})
test('retime uses the shot and source tick, requiring a new visible unique anchor',()=>{
  const frames=[samples[0],samples[0],{tick:0,marks:[{id:'body',x:.3,y:.42}]}]
  const row=trace(board,session,fresh(frames),'later').notes[0]
  assert.deepEqual([row.target.frame,row.target.x,row.target.revision,row.requiresReview],[2,.3,sha('v2'),true])
  for(const changed of [fresh([samples[0]]),fresh([...frames,samples[1]]),fresh([{tick:0,marks:[]}]),
    fresh(frames,{source:'unrelated'}),fresh(frames,{id:'other'})]){
    assert.throws(()=>trace(board,session,changed,'later'),/tick/)
  }
})
test('reject escaping footage, symlinks, incomplete clocks, overbudget and changed review movies',async t=>{
  const root=mkdtempSync(join(tmpdir(),'director-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  writeFileSync(join(root,'media-0.mp4'),'dummy')
  symlinkSync(join(root,'media-0.mp4'),join(root,'alias.mp4'))
  for(const clip of ['../local.mp4','alias.mp4','/video.mp4','one//video.mp4']){
    await assert.rejects(prepare({...input,cuts:[{...cut,clip}]},root),/relative|Symlinks/)
  }
  await assert.rejects(prepare({...input,cuts:[{...cut,frames:4}]},root),/coverage/)
  await assert.rejects(prepare({...input,budgetMs:1},root),/cost/)
  const file=join(root,'desk.json')
  writeFileSync(file,JSON.stringify(seal({...input,kind:'director-desk',entries:[{clip:'media-0.mp4',digest:sha('before')}]})))
  assert.throws(()=>inspectDesk(file),/Changed review/)
})
test('six bounded press responses change staging and timing while retaining promised copy',()=>{
  const spec={scene:{object:'press',title:'YES',frames:132,hit:95,revision:1,finish:{paint:'#aaaaaa'}},audio:null}
  const plan={schema:1,revision:2,spec,scope:'alternatives',paint:'#ece2bd',extra:14,maxMs:60000,cents:0}
  const rows=options(plan).slice(1)
  assert.equal(new Set(rows.map(r=>r.spec.scene.orbit.join())).size,6)
  assert(new Set(rows.map(r=>r.spec.scene.hit)).size===6)
  assert(rows.every(r=>r.spec.scene.hit<=81&&r.spec.scene.finish.paint===plan.paint&&r.spec.scene.title==='YES'))
  assert.equal(spec.scene.hit,95)
  for(const change of [{maxMs:0},{cents:1},{extra:60},{paint:'#aaaaaa'},{spec:{...spec,audio:{file:'../escape'}}}]){
    assert.throws(()=>options({...plan,...change}))
  }
})
