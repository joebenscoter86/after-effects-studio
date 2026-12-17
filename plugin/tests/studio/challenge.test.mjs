import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {mkdtempSync,rmSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {tmpdir} from 'node:os'
import {sha,verify} from '../../studio/spot.mjs'

const desk=fileURLToPath(new URL('../../scripts/desk.mjs',import.meta.url))
const media=['ffmpeg','ffprobe'].every(name=>spawnSync(name,['-version']).status===0)
test('packaged challenge distinguishes a badge from a change on the subject without choosing a winner',{skip:!media},t=>{
  const dir=mkdtempSync(join(tmpdir(),'creative studies '))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  function make(name,filter='null',frames=24){
    execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','color=c=black:s=96x160:r=24',
      '-vf',filter,'-frames:v',String(frames),'-c:v','libx264','-crf','0',join(dir,name+'.mp4')])
  }
  make('first')
  make('badge','drawbox=8:4:60:16:white:t=fill')
  make('contact',"drawbox=36:64:24:24:red:t=fill:enable='between(n,10,14)'")
  make('short','null',15)
  const plan={question:'Does the object respond on contact?',at:12,focus:[0.25,0.25,0.75,0.75]}
  function run(clip,out=clip,spec=plan){
    writeFileSync(join(dir,'shot.json'),JSON.stringify(spec))
    return spawnSync(process.execPath,[desk,'challenge','first.mp4',clip+'.mp4','shot.json',out],{cwd:dir,encoding:'utf8'})
  }
  for(const [clip,signal] of [['first','no-visible-difference'],['badge','outside-focus-only'],['contact','inspect-focus']]){
    const proc=run(clip)
    assert.equal(proc.status,0,proc.stderr)
    const record=JSON.parse(readFileSync(join(dir,clip,'comparison.json')))
    verify(record,'creative-comparison')
    assert.equal(record.approval,null)
    assert.equal(record.signal,signal)
    assert.equal(record.sheet,sha(readFileSync(join(dir,clip,'comparison.png'))))
    assert.deepEqual(record.changes.flatMap(([n],f)=>n?[f]:[]),clip==='contact'?[10,11,12,13,14]:[])
    assert.ok([0,11,12,13,23].every(f=>record.samples.includes(f)))
  }
  const choice={
    first:{cue:'contact',action:'hold on the pause',advantage:'keeps the surface clear'},
    alternative:{cue:'contact',action:'mark the impact',advantage:'isolates the cause'},
    winner:'alternative',tradeoff:'Immediate contact costs a moment of visibility',
    passage:{at:11,seen:'The mark appears inside the target'},later:{at:18,seen:'The surface is clear again'}
  }
  function decide(src='contact',notes=choice,out='proof'){
    writeFileSync(join(dir,'choice.json'),JSON.stringify(notes))
    return spawnSync(process.execPath,[desk,'decision',src,'contact.mp4','choice.json',out],{cwd:dir,encoding:'utf8'})
  }
  for(const notes of [
    {...choice,first:{...choice.first,action:'  MARK  the Impact  '}},
    {...choice,alternative:{...choice.alternative,advantage:choice.first.advantage}},
    {...choice,tradeoff:''},{...choice,winner:'both'},
    ...[10,13,23,24].map(at=>({...choice,later:{...choice.later,at}})),
    {...choice,later:{...choice.later,seen:choice.passage.seen}}
  ]){
    assert.notEqual(decide('contact',notes).status,0)
    assert.equal(existsSync(join(dir,'proof')),false)
  }
  const reasons={first:'No visible response',alternative:'Badge misses contact',rethink:'Follow the pressure into the material'}
  function reject(src,body=reasons){
    writeFileSync(join(dir,'reasons.json'),JSON.stringify(body))
    return spawnSync(process.execPath,[desk,'reject',src,'reasons.json'],{cwd:dir,encoding:'utf8'})
  }
  assert.equal(run('badge','weak').status,0)
  assert.notEqual(reject('weak',{...reasons,rethink:' '}).status,0)
  assert.equal(existsSync(join(dir,'weak','rejection.json')),false)
  const rejected=reject('weak')
  assert.equal(rejected.status,0,rejected.stderr)
  const failure=JSON.parse(readFileSync(join(dir,'weak','rejection.json')))
  verify(failure,'creative-rejection')
  assert.equal(failure.comparison,JSON.parse(readFileSync(join(dir,'weak','comparison.json'))).hash)
  assert.equal(failure.chosenStudy,null)
  assert.equal(failure.approval,null)
  assert.notEqual(reject('weak').status,0)
  assert.match(decide('weak').stderr,/Both studies were rejected/)
  assert.equal(existsSync(join(dir,'proof')),false)
  assert.notEqual(decide('first').status,0)
  const made=decide()
  assert.equal(made.status,0,made.stderr)
  const proof=JSON.parse(readFileSync(join(dir,'proof','decision.json')))
  const pair=JSON.parse(readFileSync(join(dir,'contact','comparison.json')))
  verify(proof,'creative-decision')
  assert.equal(proof.approval,null)
  assert.equal(proof.chosenStudy,pair.alternative)
  assert.equal(proof.comparison,pair.hash)
  assert.equal(proof.film,sha(readFileSync(join(dir,'contact.mp4'))))
  assert.equal(proof.sheet,sha(readFileSync(join(dir,'proof','export.png'))))
  assert.deepEqual(proof.samples,[10,11,12,17,18,19])
  assert.notEqual(decide().status,0)
  assert.equal(decide('badge',{...choice,winner:'first'},'quiet').status,0)
  writeFileSync(join(dir,'badge','comparison.png'),'changed')
  assert.notEqual(reject('badge').status,0)
  assert.notEqual(decide('badge',choice,'broken').status,0)
  writeFileSync(join(dir,'contact','comparison.json'),JSON.stringify({...pair,at:4}))
  assert.notEqual(decide('contact',choice,'broken').status,0)
  assert.equal(existsSync(join(dir,'broken')),false)
  assert.notEqual(run('contact').status,0)
  for(const [clip,extra] of [['short',{}],['first',{at:24}],['first',{focus:[.8,.5,.2,1]}]]){
    assert.notEqual(run(clip,'bad',{...plan,...extra}).status,0)
    assert.equal(existsSync(join(dir,'bad')),false)
  }
})
