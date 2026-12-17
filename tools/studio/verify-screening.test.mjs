import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,mkdirSync,writeFileSync,symlinkSync,unlinkSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {seal,sha} from '../../plugin/studio/spot.mjs'
import {ballotPage} from '../../plugin/studio/blind-screen.mjs'
import {predict,recordTaste} from '../../plugin/studio/taste-ledger.mjs'
import {checkScreening} from './verify-screening.mjs'

// Small byte stand-ins. Playback, matched audio and real containers are exercised
// separately by the plugin tests and the actual study.
function fixture(t){
  const root=mkdtempSync(join(tmpdir(),'shared calls '))
  t.after(()=>rmSync(root,{force:true,recursive:true}))
  const file=name=>join(root,name),show=file('player')
  mkdirSync(show)
  const save=(name,data)=>writeFileSync(file(name),JSON.stringify(data))
  const now=Date.parse('2020-01-01T00:00:00Z'),until='2021-01-01T00:00:00.000Z'
  const scope={schema:1,owner:'viewer',project:'project'},context={medium:'reel',context:'proof'}
  const history=recordTaste({...scope,events:[{id:'one',action:'note',source:'evidence',...context,
    area:'appearance',axis:'fit',basis:'explicit',trait:'one',vote:'prefer',confidence:.75,
    reason:'Holds.',direction:'Keep the shape.',until}]},null,now)
  save('history',history)
  const book=seal({...scope,...context,kind:'reference-reel',until,clips:[{id:'demo',basis:'Example.',
    observe:'Holds.',limit:'Shape only.',span:[0,10],digest:sha('sample')}]})
  save('reel.json',book)
  writeFileSync(file('demo.mp4'),'sample')
  const rows=[]
  const pairs=Array.from({length:5},(_,i)=>{
    const review={mode:'house',independent:true,reel:book.hash},clips=[]
    const treatments=['a','b'].map(id=>{
      const name='film-0'+(i+1)+'-'+id+'.mp4'
      clips.push(name)
      writeFileSync(join(show,name),name)
      const digest=sha(name)
      review[id]={digest,verdict:'pass',action:'Moves.',continuity:'Holds.',finish:'Clear.',example:'demo',
        comparison:'Steady.',first:seal({schema:1,kind:'silent-account',viewer:'agent',movie:digest,
          silent:sha('silent '+name),method:'Still.',account:'It moves.'})}
      return {id,digest,traits:[id==='b'?'one':'two'],fit:80}
    })
    rows.push({clips})
    return {id:'trial-'+i,format:i?'vertical':'wide',brief:'Example.',...context,treatments,review,
      editor:{pick:'a',reason:'Clear.'},references:{folder:'.',hash:book.hash}}
  })
  const trial={...scope,id:'check',pairs}
  function register(){
    const plan=predict(trial,history,now,root)
    save('trial',trial)
    save('key',plan)
    writeFileSync(join(show,'index.html'),ballotPage(plan.hash,rows,true))
    return plan.hash
  }
  const key=register()
  const run=(hash=key)=>checkScreening(file('trial'),file('key'),file('history'),show,hash)
  return {run,register,file,save,trial}
}

test('replay the sealed handoff as of its date without printing the answers',async t=>{
  const {run,file,save,trial}=fixture(t)
  const result=await run()
  assert.equal(result.pairs,5)
  assert.equal(result.accounts,10)
  assert(!/editor|traits|neutral|personal|viewer/.test(JSON.stringify(result)))
  await assert.rejects(run(sha('changed')),/registered/)
  trial.pairs[0].brief='Changed.'
  save('trial',trial)
  await assert.rejects(run(),/replay/)
  writeFileSync(file('demo.mp4'),'different')
  await assert.rejects(run(),/reference movie/)
})

test('withhold changed pages, swapped clips and extra private files',async t=>{
  const {run,file,register}=fixture(t)
  writeFileSync(file('player/private.json'),'{}')
  await assert.rejects(run(),/Unexpected/)
  unlinkSync(file('player/private.json'))
  writeFileSync(file('player/index.html'),'a replacement')
  await assert.rejects(run(),/player/)
  register()
  const path=file('player/film-02-b.mp4')
  writeFileSync(path,'film-02-a.mp4')
  await assert.rejects(run(),/movie/)
  unlinkSync(path)
  symlinkSync(file('demo.mp4'),path)
  await assert.rejects(run(),/regular/)
})

test('even a freshly resealed review needs separate cold accounts for the actual bytes',async t=>{
  const {run,trial,register}=fixture(t)
  const r=trial.pairs[2].review
  const first=r.a.first
  r.a.first=r.b.first
  await assert.rejects(run(register()),/first reading/)
  delete r.b.first
  r.a.first=first
  await assert.rejects(run(register()),/silent-account/)
})
