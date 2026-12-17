import test from 'node:test'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {execFileSync,spawnSync} from 'node:child_process'
import {mkdtempSync,rmSync,writeFileSync,readFileSync,appendFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {restoreInstruction,resolveCuts} from '../../studio/critic.mjs'

const match=(sentence,lines=['MOVE THIS','THE RED PIECE'],frame=40,tag)=>restoreInstruction({
  shots:[{id:'beat-1',span:[29,75],lines,tag}],
  words:[{f:28,text:'Start'},...sentence.split(' ').map((text,i)=>({text,f:30+3*i})),{f:75,text:'Next'}]
},frame)
test('a bounded explicit prohibition can restore only its matching imperative',()=>{
  for(const clause of ["Don't",'Don’t','Do not','Never']){
    const hit=match(clause+' move the red piece.')
    assert.deepEqual(hit.edit,{shot:'beat-1',field:'headline',from:'MOVE THIS',to:clause==='Never'?'NEVER MOVE':'DO NOT MOVE'})
    assert.deepEqual(hit.span,[29,75])
  }
  assert.equal(match("Don't ask is it right?",['ASK','IS IT RIGHT']).edit.to,'DO NOT ASK')
})
test('abstain on qualifiers, unrelated objects, unsupported lengths, tags and adjacent words',()=>{
  const sentence="Don't move the red piece."
  for(const text of ["I don't move the red piece","Don't just move the red piece","Don't move only the red piece",
    "Don't move the blue piece",'Please move the red piece','No red piece','Never move the red piece unless ready'])
    assert.equal(match(text),null)
  for(const f of [28,75])assert.equal(match(sentence,undefined,f),null)
  assert.equal(match(sentence,undefined,39,'TRY'),null)
  assert.equal(match(sentence,['DO NOT MOVE','THE RED PIECE']),null)
  assert.equal(match('Do not substitute the red piece',['SUBSTITUTE','THE RED PIECE']),null)
  assert.equal(match('Never move the red piece or blue',['MOVE','THE RED PIECE OR BLUE']),null)
})

const media=['ffmpeg','ffprobe'].every(name=>spawnSync(name,['-version']).status===0)
test('a packaged repair requires the separate first account, one independent diagnosis and the exact same movie',{skip:!media},t=>{
  const cwd=mkdtempSync(join(tmpdir(),'private instruction '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const path=name=>join(cwd,name),get=name=>JSON.parse(readFileSync(path(name)))
  const put=(name,v)=>writeFileSync(path(name),JSON.stringify(v))
  const cli=(name,...a)=>String(execFileSync(process.execPath,[
    fileURLToPath(new URL('../../scripts/'+name+'.mjs',import.meta.url)),...a],{cwd,timeout:60000,stdio:'pipe'})).trim()
  const make=(...a)=>JSON.parse(cli('production',...a)),desk=(...a)=>cli('desk',...a)
  execFileSync('ffmpeg',['-v','error','-nostdin','-f','lavfi','-i','testsrc2=size=180x320:rate=30:duration=4',
    '-f','lavfi','-i','sine=frequency=270:duration=4:sample_rate=48000','-c:a','pcm_s16le','-c:v','libx264','sample.mov'],{cwd})
  const words="First Don't open the box. Wait".split(' ').map((w,i)=>{
    const f=[0,39,45,51,57,80][i]
    return {w,f,end:f+6}
  })
  put('input.json',{schema:1,locked:true,assets:[{id:'a',role:'take',file:'sample.mov',words}]})
  const {sourceHash}=make('ingest','input.json','lock.json')
  put('edit.json',{schema:1,sourceHash,clips:[{id:'all',source:'a',span:[0,120],keep:true}]})
  make('cut','lock.json','.','edit.json','take')
  put('art.json',{schema:1,id:'box',kind:'passage',revision:1,mechanism:'type',panel:.55,focus:.5,span:[0,120],
    style:{paper:'#ffebca',accent:'#eab169',ground:'#101a2c'},
    cards:[0,1,5].map((k,i)=>({at:words[k].f,lead:0,word:words[k].w,lines:[['FIRST','LOOK'],['OPEN THIS','THE BOX'],['WAIT','A MOMENT']][i]}))})
  make('draw','take','art.json','original')
  const film='original/review.mp4'
  desk('mute',film,'silent.mp4')
  assert.throws(()=>desk('mute',film,'silent.mp4'))
  put('account.json',{viewer:'agent',method:'Test fixture',silent:'Open the box.'})
  assert.throws(()=>desk('first',film,film,'account.json','bad.json'))
  desk('first',film,'silent.mp4','account.json','first.json')
  const account=get('first.json')
  const review={first:account.hash,method:'Simulated for unit test',heard:'A synthetic test tone',takeaway:'Do not open.',
    uncertainty:'Test data only',craft:'Three shots',weakest:'Wrong action',prediction:'The box stays closed.',frame:40,finding:'reversed-instruction'}
  for(const mistake of [{first:'other'},{frame:120},{replacement:'STOP'},{heard:''}]){
    put('bad.json',{...review,...mistake})
    assert.throws(()=>desk('remedy','original','first.json','bad.json','unexpected.json'))
  }
  put('taste.json',{...review,finding:'taste'})
  desk('remedy','original','first.json','taste.json','declined.json')
  assert.equal(get('declined.json').state,'abstain')
  assert.throws(()=>desk('repair','original','declined.json','unwanted','unwanted.json'))
  put('full.json',review)
  desk('remedy','original','first.json','full.json','trial.json')
  const trial=get('trial.json')
  assert.deepEqual(trial.change.request.locks,[[0,39],[80,120]])
  assert.equal(trial.match.edit.to,'DO NOT OPEN')
  desk('repair','original','trial.json','candidate','result.json')
  const result=get('result.json')
  assert.equal(result.state,'blind-comparison')
  assert.equal(result.branch.receipt.locked,79)
  assert.deepEqual(result.branch.receipt.observed.sound,[])
  desk('revisit','original','trial.json','candidate','again.json')
  assert.deepEqual(get('again.json'),result)
  const revision='candidate/movie/review.mp4'
  assert.throws(()=>desk('first',revision,'silent.mp4','account.json','other.json'))
  put('pair.json',[{original:film,revision,question:'Would you open the box?'}])
  const ballot=desk('compare','pair.json','screening')
  const key=get('screening/key.json').key[0]
  const side=key.a==='revision'?'a':'b'
  const answer={id:'pair-1',a:'First account',b:'Second account',pick:side,reading:{a:'understood',b:'understood'},reason:'Test reason'}
  const votes={viewer:'agent',ballot,method:'Test',votes:[answer]}
  const choose=()=>resolveCuts(path('screening'),votes).results[0].next
  put('votes.json',votes)
  desk('choose','screening','votes.json','choice.json')
  assert.equal(get('choice.json').approval,null)
  assert.equal(choose(),'creator-review')
  answer.reading[side]='uncertain'
  assert.equal(choose(),'keep-original')
  answer.reading[side]='understood'
  for(const pick of ['tie','neither','unsure',side==='a'?'b':'a']){
    answer.pick=pick
    assert.equal(choose(),'keep-original')
  }
  answer.vote=side.toUpperCase()
  assert.throws(choose,/disagrees/)
  delete answer.vote
  votes.ballot='wrong'
  assert.throws(choose,/screening/)
  votes.ballot=ballot
  appendFileSync(path('screening/blind/study-1-b.mp4'),'changed')
  assert.throws(choose,/changed/)
  appendFileSync(path(revision),'changed')
  assert.throws(()=>desk('revisit','original','trial.json','candidate','after.json'))
})
