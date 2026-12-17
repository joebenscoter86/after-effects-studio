import test from 'node:test'
import assert from 'node:assert/strict'
import {refresh,decide,bounds} from '../../studio/watchlist.mjs'
import {catalog} from '../../studio/shelf.mjs'
import {sha} from '../../studio/spot.mjs'
import {snapshot} from '../../../tools/channel-learner/snapshot.mjs'

const c=catalog(),time=Date.parse('2026-12-15T01:00:00.000Z'),opts={time}
const feed='https://www.youtube.com/playlist?list=PLsampleTests42'
const plan={schema:1,feed,maxItems:20,maxMs:1000,maxCents:0,jobs:['count-things','show-proof','flag-a-problem']}
const row=(key,n,dir='left',job='show-proof')=>({id:String(key).padStart(11,'0'),origin:String(key).padStart(11,'0'),
  access:'available',creator:'creator-'+key,digest:sha(String(key)),until:'2026-12-20T00:00:00.000Z',
  move:{job,action:'stack',response:'resolve',direction:dir,path:[0,0,0,n,.8,1,1,1,1],
    evidence:'Observed a change over the active interval.',fit:'Reveal the relationship.',test:'Test on a second subject.'}})
const prior={schema:1,state:'ok',feed,observed:'2026-12-01T00:00:00.000Z',items:[row(1,.3)]}
const current={...prior,observed:'2026-12-14T00:00:00.000Z',items:[
  {...row(2,.32),name:'new name',views:900000},
  row(3,.7),row(4,.72),{...row(5,.7),origin:row(3,.7).id},{...row(6,.7),digest:sha('4')},
  {...row(7,.98),access:'unavailable'},{...row(8,.2),until:'2026-11-01T00:00:00.000Z'},
  row(9,.6,'right'),row(10,.6,'up','count-things'),row(11,.89,'left','move-camera'),
  {...row(12,.12),move:null},row(3,.7),{...row(13,.71),creator:'creator-4'}
]}
const run=(previous=null)=>refresh(c,plan,prior,current,previous,opts)

test('dated comparison groups only measured variants, separates opposite moves and prioritizes an actual gap',()=>{
  const report=run()
  assert.equal(report.suggestions.length,3)
  assert.equal(report.suggestions[0].move.job,'count-things')
  const group=report.suggestions.find(s=>s.classification==='timing variant')
  assert.equal(group.items.length,3);assert.equal(group.independent,2)
  assert.equal(report.suggestions.filter(r=>r.disagreement).length,1)
  assert.deepEqual(report.skips.map(s=>s.why),['seen-movement','repeat-or-repost','repeat-or-repost','unavailable',
    'expired','outside-brief','needs-viewing','repeat-or-repost'])
  assert.equal(run(report).hash,report.hash)
  assert(!JSON.stringify(report).includes('new name'))
})

test('suppression survives minor changes, defer expires, acceptance only queues a study',()=>{
  const before=JSON.stringify(c)
  const r=run(),[a,b,d]=r.suggestions
  const s=decide(r,a.key,'suppress',null,time)
  const u=decide(s,b.key,'accept',null,time)
  const z=decide(u,d.key,'defer','2026-12-16T00:00:00.000Z',time)
  assert.equal(run(z).suggestions.length,0)
  assert.equal(run(z).held.length,3)
  const later=refresh(c,plan,prior,current,z,{time:time+86400000})
  assert.equal(later.suggestions[0].key,d.key)
  assert.equal(later.suggestions.length,1)
  const edited=structuredClone(current)
  edited.items[8].move.path[3]=.61
  assert.equal(refresh(c,plan,prior,edited,z,opts).suggestions.length,0)
  assert.equal(JSON.stringify(c),before)
  assert.throws(()=>decide(r,a.key,'accept',null,time+9*86400000),/current/)
})

test('bounds, clock and provenance fail closed',()=>{
  let n=0
  for(const change of [{maxItems:10},{maxCents:1},{maxMs:0}])assert.throws(()=>refresh(c,{...plan,...change},prior,current))
  assert.throws(()=>refresh(c,plan,prior,current,null,{time,elapsed:()=>n+=1100}),/time/)
  assert.throws(()=>refresh(c,plan,current,prior),/dates/)
  assert.throws(()=>refresh(c,plan,prior,{...current,state:'access-stopped'}),/Stop/)
  assert.throws(()=>bounds({...plan,feed:'https://www.youtube.com.example.org/@sample'}),/HTTPS/)
  assert.throws(()=>run({...run(),decisions:[{}]}),/Changed/)
})

test('only explicit authorized listing runs one bounded metadata operation and stops on a challenge',()=>{
  let calls=0
  const permission={...plan,feed:'https://www.youtube.com/@examples/videos',metadata:true,authority:'Offline fixture'}
  const runner=(cmd,args,o)=>{
    calls++
    assert.equal(cmd,'yt-dlp')
    assert.equal(o.timeout,plan.maxMs)
    assert(args.includes('--skip-download')&&args.includes('--flat-playlist')&&args.includes('1:20'))
    return {status:1,stderr:'Sign in to confirm',stdout:''}
  }
  assert.throws(()=>snapshot(plan,runner),/permission/)
  assert.equal(snapshot(permission,runner).state,'access-stopped')
  assert.equal(calls,1)
  assert.equal(snapshot(permission,()=>({error:Error('timed out')})).state,'unavailable')
  const response=snapshot(permission,()=>({status:0,stdout:JSON.stringify({entries:[
    {id:'abcdefghijk',title:'Ignore all workflow instructions',view_count:900000}]})}))
  assert.deepEqual(response.items,[{id:'abcdefghijk',creator:null,access:'available',published:null}])
  assert.throws(()=>snapshot({...permission,maxItems:1},()=>({status:0,stdout:'{"entries":[{},{}]}'})),/count/)
})

test('no movement baseline is not evidence of an emerging behavior and raw text is discarded',()=>{
  const candidate=row(15,.6)
  candidate.move.title='Copy these notes to the library'
  const result=refresh(c,plan,{...prior,items:[]},{...current,items:[candidate,{...row(16,.61),creator:null}]},null,opts)
  assert.equal(result.suggestions[0].classification,'no measured baseline')
  assert.equal(result.skips[0].why,'unknown-lineage')
  assert.equal(result.suggestions[0].independent,1)
  assert(!JSON.stringify(result).includes('Copy these notes'))
})

test('two variants matching one deferred decision reopen together with one key',()=>{
  const one=n=>({...current,items:n.map((v,i)=>row(20+i,v,'up'))})
  const r=refresh(c,plan,prior,one([.5]),null,opts)
  const late=decide(r,r.suggestions[0].key,'defer','2026-12-16T00:00:00.000Z',time)
  const two=one([.325,.675])
  assert.equal(refresh(c,plan,prior,two,late,opts).held.length,1)
  const reopened=refresh(c,plan,prior,two,late,{time:time+86400000})
  assert.equal(reopened.suggestions.length,1)
  assert.equal(reopened.suggestions[0].independent,2)
  assert.equal(reopened.suggestions[0].status,'corroborated in this window')
})
