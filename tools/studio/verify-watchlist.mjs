// Offline synthetic replay. Run with an empty local folder. No feeds queried.
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const root=fileURLToPath(new URL('../../',import.meta.url)),folder=resolve(process.argv[2])
mkdirSync(folder,{mode:0o700})
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const date=n=>new Date(Date.now()+n*86400000).toISOString()
const file=name=>join(folder,name+'.json')
const save=(name,o)=>writeFileSync(file(name),JSON.stringify(o,null,2),{flag:'wx',mode:0o600})
const report=name=>JSON.parse(readFileSync(file(name)))
const pkg=['plugin','claude/comp-room'].map(dir=>join(root,dir))
const run=(index,...args)=>JSON.parse(execFileSync(process.execPath,[join(pkg[index],'scripts/study.mjs'),...args]))
const protectedNames=['library/manifest.json','library/arsenal/catalog.json','skills/motion-studio/SKILL.md',
  'scripts/production.mjs','scripts/finish.mjs','scripts/study.mjs']
const hashes=()=>pkg.flatMap(p=>protectedNames.map(n=>sha(readFileSync(join(p,n)))))
const baseline=hashes()
const feed='https://www.youtube.com/playlist?list=PLlocalReplay01'
const plan={schema:1,feed,maxItems:16,maxCents:0,maxMs:1000,jobs:['count-things','show-proof','compare']}
const earlier={schema:1,state:'ok',feed,observed:date(-14),items:[]}
const later={...earlier,observed:date(-1),items:[]}
const old={job:'show-proof',action:'underline',direction:'right',response:'reveal',path:[0,0,.1,.4,.7,.9,1,1,1],
  evidence:'A rule exposes a receipt from its left edge.',fit:'Keep the reader on a single source.',test:'Try a longer line.'}
const next={job:'count-things',action:'separate',direction:'out',response:'hold',path:[0,.01,.05,.6,.91,1,1,1,1],
  evidence:'One group opens into individual counters with a shared stop.',fit:'Make the total auditable on mute.',
  test:'Try a prime number and ask for a count before displaying the total.'}
const make=(n,move,extra={})=>({id:'sample'+String(n).padStart(5,'0'),origin:'sample'+String(n).padStart(5,'0'),
  creator:'example-'+n,digest:sha(String(n)),until:date(20),access:'available',move,...extra})
earlier.items.push(make(1,old))
later.items.push(make(2,old,{title:'Entirely new look'}),make(3,next),make(4,{...next,path:[0,0,.1,.55,.9,1,1,1,1]}),
  make(5,next,{origin:'sample00003'}),make(6,next,{digest:sha('4')}),make(7,null,{access:'unavailable'}),
  make(8,old,{until:date(-1)}),make(9,{...old,job:'keep-it-alive'},{views:95000000}),
  make(10,{...old,path:[0,.5,.8,.9,.95,1,1,1,1]}),make(11,{...old,direction:'left'}),make(12,null))
save('plan',plan);save('earlier',earlier);save('later',later)
const command=['refresh',file('plan'),file('earlier'),file('later')]
run(0,...command,file('first'));run(1,...command,file('replay'),file('first'))
assert.deepEqual(report('replay'),report('first'))
const result=report('first'),[a,b,d]=result.suggestions
assert.equal(result.suggestions.length,3)
assert.equal(a.move.job,'count-things')
assert.equal(a.independent,2)
assert.equal(a.provenMain,0)
assert.equal(result.skips.length,7)
assert.equal(result.suggestions.filter(s=>s.disagreement).length,1)
run(1,'decide',file('first'),a.key,'accept',file('selected'))
run(0,'decide',file('selected'),b.key,'suppress',file('suppressed'))
run(1,'decide',file('suppressed'),d.key,'defer',file('decided'),date(8))
run(0,...command,file('final'),file('decided'))
assert.equal(report('final').suggestions.length,0)
assert.equal(report('final').held.length,3)
assert.deepEqual(hashes(),baseline)
console.log(JSON.stringify({observed:result.observed,inputs:result.budget.items,counts:result.counts,
  reasons:result.skips.map(r=>r.why),first:a.status,recommendations:result.suggestions.length,
  held:report('final').held.length,protected:baseline.length},null,2))
