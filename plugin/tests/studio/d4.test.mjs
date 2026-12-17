import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync,writeFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {rank} from '../../studio/taste.mjs'

const scope = {owner:'one',project:'sequence'}
const treatments = [
  {id:'first',traits:['wide','bright'],fit:80},
  {id:'second',traits:['tight','quiet'],fit:80},
  {id:'third',traits:['quiet'],fit:72},
]
const vote = {comparison:['rough','edit'],pick:'edit',reason:'private review text',confidence:0.8,
  prefer:['tight','quiet'],avoid:['wide']}
const profile = {schema:1,...scope,decisions:[vote]}
const baseline = rank(treatments,undefined,scope)

test('preferences break ties, respect brief scores and never transfer across owners or projects',()=>{
  const before = structuredClone({treatments,profile})
  const result = rank(treatments,profile,scope)
  assert.deepEqual(result.ranking.map(r=>[r.id,r.preference]),[['second',0.8],['first',-0.8],['third',0.8]])
  assert.deepEqual(rank(treatments,profile,{...scope,owner:'two'}),baseline)
  assert.deepEqual(rank(treatments,profile,{...scope,project:'opposite'}),baseline)
  assert.deepEqual(rank(treatments,{...profile,decisions:[]},scope),baseline)
  assert.deepEqual(rank(treatments,undefined,scope),baseline)
  assert.deepEqual({treatments,profile},before)
  assert.deepEqual(baseline.ranking.map(r=>r.id),['first','second','third'])
})

test('current direction can require a previously rejected trait or leave no eligible treatments',()=>{
  const other = rank(treatments,profile,{...scope,require:['wide'],exclude:['quiet']})
  assert.deepEqual(other.ranking.map(r=>r.id),['first'])
  assert.deepEqual(other.excluded,['second','third'])
  assert.deepEqual(rank(treatments,profile,{...scope,require:['aerial']}).ranking,[])
  assert.equal(rank([...treatments,{id:'fourth',traits:['wide'],fit:81}],profile,scope).ranking[0].id,'fourth')
})

test('declining the comparison records a negative signal without manufacturing a winner',()=>{
  const rejected = {...vote,comparison:['rough'],pick:null,prefer:[],avoid:['wide','bright']}
  const result = rank(treatments,{...profile,decisions:[rejected]},scope)
  assert.deepEqual(result.ranking.map(r=>[r.id,r.preference]),[['second',0],['first',-0.8],['third',0]])
  for (const change of [{prefer:['quiet']},{pick:'rough'},{pick:'other'},{reason:' '},{comparison:[]},{comparison:['x','x']},{confidence:1.1},{avoid:[]}]) {
    assert.throws(()=>rank(treatments,{...profile,decisions:[{...rejected,...change}]},scope),TypeError)
  }
})

test('ambiguous scope, scores, duplicate ids or contradictory directions fail closed',()=>{
  for (const invalid of [null,{}, {...scope,require:['dark'],exclude:['dark']}, {...scope,owner:' '}])
    assert.throws(()=>rank(treatments,profile,invalid),TypeError)
  for (const invalid of [null,[],[...treatments,treatments[0]],[{...treatments[0],fit:NaN}],[{...treatments[0],traits:'bright'}]])
    assert.throws(()=>rank(invalid,profile,scope),TypeError)
  assert.throws(()=>rank(treatments,{...profile,project:undefined},scope),TypeError)
})

test('the bundled CLI only reads an explicit local profile and never copies notes into the ranking or errors',t=>{
  const cwd=mkdtempSync(join(tmpdir(),'Local rank '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const write=(file,text)=>writeFileSync(join(cwd,file),text)
  const read=file=>JSON.parse(readFileSync(join(cwd,file),'utf8'))
  const cli=new URL('../../scripts/studio.mjs',import.meta.url)
  function run(code,file,...flags) {
    const r=spawnSync(process.execPath,['studio.mjs','rank','input','--out',file,...flags],{cwd,encoding:'utf8'})
    assert.equal(r.status,code,r.stderr)
    assert.ok(!(r.stderr+r.stdout).includes(vote.reason))
  }
  write('studio.mjs',readFileSync(cli))
  write('input',JSON.stringify({schema:1,constraints:scope,treatments}))
  write('preferences.json',JSON.stringify(profile))
  run(0,'plain')
  assert.deepEqual(read('plain'),baseline)
  run(0,'ranked','--preferences','preferences.json')
  assert.deepEqual(Object.keys(read('ranked')),['schema','ranking','excluded'])
  assert.equal(read('ranked').ranking[0].id,'second')
  assert.ok(!JSON.stringify(read('ranked')).includes(vote.reason))
  run(3,'plain','--preferences','preferences.json')
  assert.deepEqual(read('plain'),baseline)
  write('preferences.json',vote.reason)
  run(2,'invalid','--preferences','preferences.json')
  assert.equal(existsSync(join(cwd,'invalid')),false)
  rmSync(join(cwd,'preferences.json'))
  run(0,'forgotten')
  assert.deepEqual(read('forgotten'),baseline)
})
