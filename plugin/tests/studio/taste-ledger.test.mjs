import test from 'node:test'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {readFileSync,writeFileSync,existsSync,symlinkSync,mkdtempSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {recordTaste,weigh,guidance,predict,scoreTrial} from '../../studio/taste-ledger.mjs'
import {ballotPage,screen} from '../../studio/blind-screen.mjs'
import {main} from '../../studio/desk.mjs'
import {commission,commissionCommand} from '../../studio/commission.mjs'
import {seal,sha} from '../../studio/spot.mjs'

const now=Date.parse('2026-01-01T12:00:00Z'),until='2099-01-01T12:00:00.000Z'
const scope={schema:1,owner:'local',project:'album'},context={medium:'reel',context:'portrait'}
const note={...context,id:'motion',source:'first',action:'note',area:'pacing',axis:'fit',basis:'explicit',
  reason:'Private reason',vote:'prefer',trait:'held',confidence:.9,until,direction:'Let one idea settle.'}
const log=(events,prior)=>recordTaste({...scope,events,previous:prior?.hash},prior,now)
const history=log([note])
const treatments=[{id:'a',traits:['fast'],fit:90},{id:'b',traits:['held'],fit:90}]
const job={schema:1,constraints:{...scope,...context},treatments}
const pick=(h,patch={},t=now)=>weigh({...job,constraints:{...job.constraints,...patch}},h,t).pick

test('scope, current brief, expiration and disable take precedence over taste',()=>{
  assert.equal(pick(history),'b')
  assert.equal(pick(history,{require:['fast']}),'a')
  assert.equal(pick(history,{exclude:['held']}),'a')
  assert.equal(weigh({...job,treatments:[{...treatments[0],fit:91},treatments[1]]},history,now).pick,'a')
  for(const change of [{owner:'outsider'},{project:'new'},{medium:'film'},{context:'square'}]){
    assert.deepEqual(weigh({...job,constraints:{...job.constraints,...change}},history,now),weigh(job,null,now))
  }
  assert.equal(pick(history,{},Date.parse(until)),null)
  const off=log([{id:'off',action:'disable',reason:'Test'}],history)
  assert.equal(pick(off),null)
  assert.equal(pick(log([{id:'on',action:'enable',reason:'Resume'}],off)),'b')
  assert.throws(()=>recordTaste({...scope,events:[note]},history,now),/latest/)
})

test('a contradiction suspends a trait, undo recovers it, no duplicate evidence or implicit promotion',()=>{
  const flip=log([{...note,id:'reverse',source:'later',vote:'avoid'}],history)
  assert.equal(pick(flip),null)
  assert.equal(pick(log([{id:'undo',action:'undo',target:'reverse',reason:'Narrow context'}],flip)),'b')
  assert.throws(()=>log([{...note,id:'again'}],history),/twice/)
  for(const patch of [{axis:'craft'},{axis:'comprehension'},{axis:'post'},{axis:'technical'},{basis:'inferred'},{confidence:.64}]){
    assert.equal(pick(log([{...note,...patch}])),null)
  }
  assert.throws(()=>log([{...note,confidence:2}]),/confidence/)
  assert.throws(()=>pick({...history,events:[]}),/Changed/)
  assert.equal(pick(undefined),null)
})

test('an explicit direction travels into the existing commissioner only while current',()=>{
  const plan=guidance(job,history,now)
  const format={width:180,height:320,frames:120,rate:[30,1],audioHz:48000,channels:1}
  const account={method:'Listened',thesis:'Explain progress.',claims:[
    {span:[0,120],id:'start',basis:'heard',point:'Progress.',evidence:'Checked.'}]}
  const intent=seal({schema:1,kind:'intent',source:'take',format,account})
  const brief={...job.constraints,history:history.hash,brief:'Show the change.'}
  assert.match(commission(intent,brief,plan).brief,/Let one idea settle/)
  assert.equal(commission(intent,{...brief,overrides:{pacing:null}},plan).taste.length,0)
  for(const patch of [{project:'new'},{context:'new'},{history:'x'}])
    assert.throws(()=>commission(intent,{...brief,...patch},plan),/Refresh/)
  assert.throws(()=>commission(intent,brief,{...plan,until:'2020-01-01T00:00:00.000Z'}),/Refresh/)
  assert.throws(()=>guidance(job,null,now),/without/)
})

const opinion=(i,k)=>({verdict:'pass',digest:sha(k+i),action:'Change of scale.',continuity:'The page unfolds.',finish:'Clear landing.'})
const trial={...scope,id:'holdout',pairs:Array.from({length:6},(_,i)=>({...context,id:'p-'+i,
  format:i>3?'wide':'vertical',brief:'Keep this brief private.',
  review:{mode:'original',independent:true,a:opinion(i,'a'),b:opinion(i,'b')},
  treatments:treatments.map(t=>({...t,digest:sha(t.id+i)}))}))}
test('a comparison of ideas requires different eligible payoffs, even with a strong preference',()=>{
  const rows=treatments.map(t=>({...t,premise:'lift-bridge'}))
  const ideas={...job,constraints:{...job.constraints,compare:'ideas'},treatments:rows}
  const one=weigh(ideas,history,now)
  assert.equal(one.pick,null)
  assert.deepEqual(one.shortlist,['b'])
  assert.match(one.repitch,/different action/)
  assert.throws(()=>guidance(ideas,history,now),/different action/)
  assert.throws(()=>weigh({...ideas,treatments},history,now),/payoff/)
  assert.throws(()=>weigh({...ideas,treatments:[rows[0],{...rows[1],premise:'B!'}]},history,now),/payoff/)
  assert.throws(()=>pick(history,{compare:'typo'}),/Compare/)
  const third={id:'c',fit:90,premise:'reroute',traits:['map']}
  const three={...ideas,treatments:[...rows,third]}
  const result=weigh(three,history,now)
  assert.deepEqual(result.shortlist,['b','c'])
  assert.equal(result.pick,'b')
  assert.equal(result.ranking.length,3)
  assert.equal(result.repitch,undefined)
  assert.equal(weigh(three,null,now).pick,null)
  // A discarded variant cannot lend a second, unrelated instruction to the winning idea.
  const extra=log([{...note,id:'extra',trait:'fast',vote:'avoid',area:'style'}],history)
  assert.deepEqual(guidance(three,extra,now).preferences.map(p=>p.area),['pacing'])
  const limited=exclude=>weigh({...three,constraints:{...ideas.constraints,exclude}},history,now)
  assert.equal(limited(['map']).pick,null)
  assert.deepEqual(limited(['map','fast','held']).shortlist,[])
  const tied={...three,treatments:[{...rows[0],traits:['held']},rows[1],third]}
  assert.equal(weigh(tied,history,now).pick,'a')
  assert.deepEqual(weigh({...job,treatments:rows,constraints:{...job.constraints,compare:'execution'}},history,now),weigh(job,history,now))
})

test('a neutral editor cannot rescue a duplicate idea and execution studies stay valid',()=>{
  const pair=trial.pairs[0]
  const screen=(compare,other='lift-bridge')=>predict({...trial,pairs:[{...pair,constraints:{compare},
    editor:{pick:'a',reason:'Steadier.'},
    treatments:pair.treatments.map((t,i)=>({...t,premise:i?other:'lift-bridge'}))}]},history,now)
  assert.throws(()=>screen('ideas'),/different action/)
  for(const prediction of [screen('ideas','reroute'),screen('execution'),screen(undefined)]){
    assert.equal(prediction.pairs[0].personal,'b')
    assert.equal(prediction.pairs[0].neutral,'a')
  }
})

const plan=predict(trial,history,now)
const votes={schema:1,kind:'blind-ballot',trial:plan.hash,
  answers:['b','a','tie','neither','skip','b'].map((fit,i)=>({id:'p-'+i,fit,craft:'a',post:'neither'}))}
test('forecasts are frozen, ballots are complete, misses and uncertainty survive',()=>{
  const result=scoreTrial(plan,votes)
  assert.equal(result.personal.wins,2)
  assert.equal(result.personal.losses,1)
  assert.equal(result.personal.called,3)
  assert.deepEqual(result.personal.wilson95,[.2077,.9385])
  assert.equal(result.personal.ties,1)
  assert.equal(result.personal.neither,1)
  assert.equal(result.personal.skipped,1)
  assert.equal(result.neutral.abstained,3)
  assert.equal(result.neutral.wilson95,null)
  assert.equal(result.results[1].choice.post,'neither')
  assert.equal(result.results[1].personal,'losses')
  assert.equal(predict({...trial,owner:'other'},history,now).history,null)
  assert.throws(()=>scoreTrial(plan,{...votes,trial:'x'}),/matching/)
  assert.throws(()=>scoreTrial(plan,{...votes,answers:votes.answers.map(()=>votes.answers[0])}),/pair/)
  assert.throws(()=>scoreTrial({...plan,at:'revised'},votes),/Changed/)
  assert.throws(()=>predict({...trial,pairs:[trial.pairs[0],{...trial.pairs[0],id:'second'}]},history,now),/distinct/)
})

test('viewer page withholds key, inputs and reasons and quotes hostile markup safely',()=>{
  const html=ballotPage(plan.hash,[{...plan.pairs[0],id:'</script><iframe>'}])
  assert(!/Keep this brief|Private reason|personal|neutral|<iframe>|motion|album/.test(html))
  assert(html.includes(plan.hash))
})
test('removal identifies a single exact history and rejects changed screening material',t=>{
  const d=mkdtempSync(join(tmpdir(),'private-trial-'))
  t.after(()=>rmSync(d,{force:true,recursive:true}))
  const file=join(d,'data.json'),alias=join(d,'alias.json')
  writeFileSync(file,JSON.stringify(history))
  symlinkSync(file,alias)
  assert.throws(()=>main(['forget',alias,history.hash,'--confirm-remove']),/regular/)
  assert.throws(()=>main(['forget',file,'other','--confirm-remove']),/confirm/)
  assert.throws(()=>main(['forget',file,history.hash,'no']),/confirm/)
  assert(existsSync(file))
  main(['forget',file,history.hash,'--confirm-remove'])
  assert(!existsSync(file))
  writeFileSync(join(d,'p-0-a.mp4'),'changed')
  assert.throws(()=>screen(plan,d),/differs/)
})

test('optional independent opinion breaks neutral ties without training the personal ranker',()=>{
  const first={...trial.pairs[0],editor:{pick:'a',reason:'Independent reading'}}
  const p=predict({...trial,pairs:[first]},history,now).pairs[0]
  assert.equal(p.neutral,'a')
  assert.equal(p.personal,'b')
  assert.equal(p.briefPick,null)
  assert.equal(predict({...trial,pairs:[first]},null,now).pairs[0].personal,null)
  const wrong={...first,treatments:first.treatments.map(t=>({...t,fit:t.id==='b'?91:90}))}
  assert.equal(predict({...trial,pairs:[wrong]},history,now).pairs[0].neutral,'b')
})

test('one below-bar decision leaves every other pair unanswered, including on a legacy key',()=>{
  const {hash,...rest}=plan
  const legacy=seal({...rest,pairs:rest.pairs.map(({craft,...pair})=>pair)})
  const answer={id:'p-0',craft:'neither',reason:'Too generic.'}
  for(const key of [legacy,plan]){
    const score=answers=>scoreTrial(key,{...votes,trial:key.hash,answers})
    for(const choice of [answer,{...answer,fit:'b'}]){
      const s=score([choice])
      assert.equal(s.n,1)
      assert.equal(s.personal.belowBar,1)
      assert.equal(s.personal.neither+s.personal.called+s.personal.skipped+s.neutral.called,0)
      assert.deepEqual(s.pending,['p-1','p-2','p-3','p-4','p-5'])
      assert(!s.results[0].forecast)
    }
    for(const a of [[],[answer,answer],[{...answer,id:'foreign'}],[{id:'p-1',craft:'a'}]])assert.throws(()=>score(a))
  }
})
test('missing, stale and failed craft assessments block registration even with high declared fit',()=>{
  const first=trial.pairs[0],r=first.review
  const run=review=>predict({...trial,pairs:[{...first,review}]},history,now)
  for(const review of [undefined,{...r,independent:false},{...r,a:r.b},{...r,b:{...r.b,action:''}},
    {...r,mode:'house'},{...r,mode:'original',reel:'stale'}])assert.throws(()=>run(review))
  const hold={...r,a:{...r.a,verdict:'hold'}}
  assert.throws(()=>run(hold),/Hold p-0 \(a\)/)
  assert.throws(()=>run({...hold,b:{...r.b,verdict:'hold'}}),/Hold p-0 \(a, b\)/)
  const changed=run({...r,b:{...r.b,finish:'Restrained lighting.'}})
  assert.notEqual(changed.pairs[0].craft.review,plan.pairs[0].craft.review)
  assert.equal(changed.pairs[0].personal,plan.pairs[0].personal)
})
test('playable reference excerpts travel into the private commission and pin a scoped house review',async t=>{
  const d=mkdtempSync(join(tmpdir(),'art direction '))
  t.after(()=>rmSync(d,{force:true,recursive:true}))
  const file=s=>join(d,s)
  const put=(name,data)=>writeFileSync(file(name),JSON.stringify(data))
  const movie='take.mp4'
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','testsrc2=size=72x128:rate=24:duration=1',
    '-c:v','libx264','-pix_fmt','yuv420p',file(movie)])
  const clip={id:'sweep',basis:'Approved pacing',observe:'A line carries the change.',limit:'Use different colors.',file:movie,span:[3,16]}
  const spec={...scope,...context,until,clips:[clip]}
  const make=(data,folder='samples')=>{
    put('examples.json',data)
    return main(['references',file('examples.json'),file(folder)])
  }
  for(const patch of [{until:'2020-01-01T00:00:00Z'},{clips:[clip,clip]},{clips:[{...clip,span:[1,25]}]},
    {clips:[{...clip,id:'../exit'}]},{clips:[{...clip,limit:''}]}])assert.throws(()=>make({...spec,...patch}))
  const hash=make(spec)
  assert.throws(()=>make(spec))
  const reel=JSON.parse(readFileSync(file('samples/reel.json')))
  assert.equal(reel.hash,hash)
  assert.equal(reel.clips[0].file,undefined)
  const format={frames:24,rate:[24,1]},account={method:'Listened',thesis:'One change.',claims:[
    {id:'one',basis:'heard',point:'Point',span:[0,24],evidence:'Heard it.'}]}
  const source=seal({schema:1,kind:'intent',source:'test',format,account})
  const request={...scope,...context,brief:'Explain.',references:{folder:'samples',hash}}
  put('job.json',request);put('intent.json',source)
  await commissionCommand('commission',[file('intent.json'),file('job.json'),file('artist')])
  const art=JSON.parse(readFileSync(file('artist/commission.json')))
  assert(art.brief.includes('references/sweep.mp4')&&art.brief.includes(clip.limit)&&!art.brief.includes(d))
  const copy=file('artist/references/sweep.mp4')
  assert.equal(sha(readFileSync(copy)),reel.clips[0].digest)
  const first=trial.pairs[0],r=first.review
  const evaluate=key=>({...r[key],example:'sweep',comparison:'The sweep now moves type.'})
  const checked={mode:'house',independent:true,reel:hash,a:evaluate('a'),b:evaluate('b')}
  const run=(review=checked,patch={})=>predict({...trial,pairs:[{...first,review,references:art.references,...patch}]},null,now,file('artist'))
  assert.equal(run().pairs[0].craft.reel,hash)
  for(const key of ['owner','project','medium','context'])assert.throws(()=>commission(source,{...request,[key]:"other"},undefined,d),/references/)
  assert.throws(()=>run({...checked,a:{...checked.a,example:'other'}}),/specific/)
  assert.throws(()=>run({...checked,reel:'other'}),/same/)
  assert.throws(()=>run(r),/same/)
  assert.throws(()=>run(checked,{medium:'other'}),/references/)
  writeFileSync(copy,'changed')
  assert.throws(()=>run(),/Changed reference movie/)
})

test('anonymous player answers resolve to the registered order and cannot collide with named choices',()=>{
  const score=answers=>scoreTrial(plan,{...votes,answers})
  const partial=score([{position:4,fit:'b',post:'neither'},{position:1,craft:'neither'}])
  assert.deepEqual(partial.pending,['p-1','p-2','p-4','p-5'])
  assert.equal(partial.personal.belowBar,1)
  assert.equal(partial.results[1].choice.post,'neither')
  assert.deepEqual(score(votes.answers.map(({id,...a},i)=>({...a,position:i+1}))),score(votes.answers))
  for(const position of [0,7,2.5,'5',null])assert.throws(()=>score([{position,fit:'b'}]),/pair/)
  assert.throws(()=>score([{id:'p-0',position:1,fit:'b'}]),/pair/)
  assert.throws(()=>score([{id:'p-0',fit:'b'},{position:1,fit:'a'}]),/pair/)
})

test('offline theatre checks copied movies and keeps all private labels out of either player',t=>{
  const d=mkdtempSync(join(tmpdir(),'full screening '))
  t.after(()=>rmSync(d,{force:true,recursive:true}))
  const f=(...names)=>join(d,...names),out=f('show folder'),key=f('private.json')
  const id='private-direction',files=['a','b'].map(k=>f(id+'-'+k+'.mp4'))
  const make=(i,freq)=>execFileSync('ffmpeg',['-v','error','-y','-f','lavfi','-i',
    'color=c='+['yellow','red'][i]+':size=72x128:rate=24:duration=1','-f','lavfi','-i',
    'sine=frequency='+freq+':duration=1','-c:a','aac','-c:v','libx264','-pix_fmt','yuv420p',files[i]])
  function register(){
    const digests=files.map(filename=>sha(readFileSync(filename)))
    const first=trial.pairs[0],review={...first.review}
    const treatments=first.treatments.map((t,i)=>{
      review[t.id]={...review[t.id],digest:digests[i]}
      return {...t,digest:digests[i]}
    })
    const p=predict({...trial,pairs:[{...first,id,review,treatments}]},history,now)
    writeFileSync(key,JSON.stringify(p))
    return p
  }
  const show=()=>main(['theatre',key,d,out])
  make(0,440);make(1,880);register()
  assert.throws(show,/decoded sound/)
  assert(!existsSync(out))
  make(1,440)
  assert.throws(show,/differs/)
  assert(!existsSync(out))
  const p=register()
  show()
  const index=f('show folder','index.html'),html=readFileSync(index,'utf8')
  assert(html.includes('film-01-a.mp4')&&!html.includes('base64,'))
  for(const page of [html,screen(p,d)]){
    assert(page.includes(p.hash))
    for(const secret of [id,history.hash,p.pairs[0].brief,...p.pairs[0].clips])assert(!page.includes(secret))
  }
  for(const [i,k] of ['a','b'].entries())
    assert.equal(sha(readFileSync(f('show folder','film-01-'+k+'.mp4'))),p.pairs[0].clips[i])
  assert.throws(show,/EEXIST/)
  assert.equal(readFileSync(index,'utf8'),html)
  const alias=f('alias')
  symlinkSync(out,alias)
  assert.throws(()=>main(['theatre',key,alias,f('other')]),/directory/)
  assert(!existsSync(f('other')))
})

test('compare only on common calls, retaining abstentions and separate format counts',()=>{
  const combinations=[['a','a'],['b','b'],['a','b'],['b','a'],['a',null],[null,'b'],[null,null]]
  const {hash,...rest}=plan
  const key=seal({...rest,pairs:[...combinations,...combinations.slice(0,5)].map(([personal,neutral],i)=>
    ({...plan.pairs[i%6],id:'trial-'+i,format:i<4?'wide':'vertical',personal,neutral}))})
  const answers=key.pairs.slice(0,-1).map((p,i)=>({id:p.id,
    ...(i===10?{craft:'neither'}:{fit:i<7?'a':['skip','tie','neither'][i-7]}),post:'neither'}))
  const score=scoreTrial(key,{...votes,trial:key.hash,answers})
  assert.deepEqual(score.paired,{decisive:7,shared:4,bothRight:1,bothWrong:1,personalRight:1,neutralRight:1,
    personalOnly:1,neutralOnly:1,bothAbstained:1})
  assert.equal(score.formats.wide.paired.shared,4)
  assert.equal(score.formats.vertical.paired.shared,0)
  assert.equal(score.formats.vertical.personal.called,1)
  assert.equal(score.formats.vertical.neutral.abstained,2)
  assert.equal(score.formats.vertical.personal.belowBar,1)
  assert.deepEqual(score.pending,['trial-11'])
})
