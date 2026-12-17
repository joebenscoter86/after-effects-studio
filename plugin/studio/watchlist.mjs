// Manually compare two private snapshots. Titles and view counts are never
// treated as motion evidence. A decision changes a research queue only.
import {readFileSync,lstatSync,writeFileSync} from 'node:fs'
import {verify,seal,sha,print} from './spot.mjs'
import {catalog} from './shelf.mjs'

const need=(ok,why)=>{if(!ok)throw new TypeError(why)}
const integer=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b
const code=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(s)
const hash=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s)
const text=v=>typeof v==='string'&&v.trim()&&v.length<=360&&!/[\x00-\x1f]/.test(v)
const date=s=>typeof s==='string'&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s
const read=file=>{
  const stat=lstatSync(file)
  need(stat.isFile()&&stat.size<=2000000,'Use a small private snapshot')
  return JSON.parse(readFileSync(file))
}
const keyFor=v=>sha(JSON.stringify(v)).slice(0,24)
export function feedURL(raw){
  const u=new URL(raw)
  need(u.protocol==='https:'&&['www.youtube.com','youtube.com'].includes(u.hostname)&&
    !u.username&&!u.password&&!u.port,'Choose an HTTPS YouTube feed')
  if(u.pathname==='/playlist'){
    const id=u.searchParams.get('list')
    need(u.searchParams.getAll('list').length===1&&/^[A-Za-z0-9_-]{10,80}$/.test(id??''),'Choose one playlist')
    return 'https://www.youtube.com/playlist?list='+id
  }
  const match=/^\/(@[A-Za-z0-9_.-]{3,40}|channel\/UC[A-Za-z0-9_-]{22})(?:\/videos)?\/?$/.exec(u.pathname)
  need(match,'Choose a channel or playlist')
  return 'https://www.youtube.com/'+match[1]+'/videos'
}
export function bounds(plan){
  need(plan.schema===1&&integer(plan.maxItems,1,100)&&integer(plan.maxMs,1,90000)&&plan.maxCents===0,
    'Bound items, time and spend. This operation allows zero new spend.')
  return feedURL(plan.feed)
}
const shape=move=>[move.job,move.action,move.direction,move.response]
function validateMove(m,c){
  need(c.jobs.includes(m.job)&&[m.action,m.direction,m.response].every(code)&&
    Array.isArray(m.path)&&m.path.length===9&&m.path.every(x=>Number.isFinite(x)&&Math.abs(x)<=1)&&
    Math.max(...m.path)-Math.min(...m.path)>=.2&&text(m.evidence)&&text(m.fit)&&text(m.test),
    'Provide an observed move, nine comparable samples, evidence, fit and a falsification test')
}
function compareMove(m,n){
  if(shape(m).join('/')!==shape(n).join('/'))return false
  const distance=m.path.reduce((s,x,i)=>s+Math.abs(x-n.path[i]),0)/9
  return distance<=.08&&m.path.every((x,i)=>Math.abs(x-n.path[i])<=.2)
}
function validateSnapshot(a,feed){
  need(a.schema===1&&feedURL(a.feed)===feed&&date(a.observed)&&Array.isArray(a.items)&&a.items.length<=100&&
    ['ok','access-stopped','unavailable'].includes(a.state),'Use two dated snapshots from the same feed')
}
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{11}$/.test(v)
function hasSeen(map,item){
  return map.ids.has(item.id)||item.origin&&map.ids.has(item.origin)||item.digest&&map.bytes.has(item.digest)
}
function remember(map,item){
  map.ids.add(item.id)
  if(item.origin)map.ids.add(item.origin)
  if(item.digest)map.bytes.add(item.digest)
}
function decisions(previous,feed){
  if(!previous)return []
  verify(previous,'research')
  need(previous.feed===feed,'A different feed has its own decisions')
  return previous.decisions
}
export function refresh(c,plan,before,after,previous=null,{time=Date.now(),elapsed=()=>performance.now()}={}){
  const start=elapsed(),feed=bounds(plan)
  validateSnapshot(before,feed);validateSnapshot(after,feed)
  need(Date.parse(before.observed)<Date.parse(after.observed)&&Date.parse(after.observed)<=time,'Use distinct past observation dates')
  need(Array.isArray(plan.jobs)&&plan.jobs.length>0&&plan.jobs.every(j=>c.jobs.includes(j)),'Choose the brief or cookbook jobs to investigate')
  need(before.items.length+after.items.length<=plan.maxItems,'Study item budget exhausted before comparison')
  const log=decisions(previous,feed)
  const counts=Object.fromEntries(plan.jobs.map(job=>[job,c.entries.filter(r=>r.job===job&&r.status==='proven').length]))
  const seen={ids:new Set(),bytes:new Set()},earlier=[],groups=[],skips=[]
  const deadline=()=>need(elapsed()-start<plan.maxMs,'Study time budget exhausted')
  for(const [index,snap] of [before,after].entries()){
    need(snap.state==='ok','A feed is unavailable or challenged. Stop and retain the last report.')
    for(const item of snap.items){
      deadline()
      need(id(item.id),'Invalid video identity')
      const skip=why=>skips.push({window:index,id:item.id,why})
      if(item.access!=='available'){skip('unavailable');continue}
      if(!item.move){skip('needs-viewing');continue}
      if(!date(item.until)||Date.parse(item.until)<=time){skip('expired');continue}
      if(!hash(item.digest)||!id(item.origin)||!text(item.creator)){skip('unknown-lineage');continue}
      validateMove(item.move,c)
      const repeated=hasSeen(seen,item)
      remember(seen,item)
      if(repeated){skip('repeat-or-repost');continue}
      if(!index){earlier.push(item.move);continue}
      const {job,action,direction,response,path,evidence,fit,test}=item.move
      const move={job,action,direction,response,path,evidence,fit,test}
      if(earlier.some(m=>compareMove(m,move))){skip('seen-movement');continue}
      if(!plan.jobs.includes(move.job)){skip('outside-brief');continue}
      const group=groups.find(g=>compareMove(g.move,move))
      const sample={id:item.id,creator:item.creator,origin:item.origin,until:item.until,evidence:move.evidence}
      if(group)group.items.push(sample)
      else groups.push({move,items:[sample]})
    }
  }
  const suggestions=[],held=[]
  for(const {move,items} of groups){
    deadline()
    const {job,fit,test}=move
    const independent=new Set(items.map(e=>e.creator)).size
    const knownFamily=earlier.some(m=>shape(m).join('/')===shape(move).join('/'))
    const disagreement=earlier.some(m=>m.job===job&&m.action===move.action&&m.direction!==move.direction)
    const old=log.findLast(e=>compareMove(move,e.move))
    const key=old?.key??keyFor([feed,shape(move),move.path])
    if(old&&(old.choice!=='defer'||Date.parse(old.until)>time)){
      if(!held.some(h=>h.key===key))held.push({key,choice:old.choice,until:old.until})
      continue
    }
    const prior=suggestions.find(s=>s.key===key)
    if(prior){
      prior.items.push(...items)
      prior.independent=new Set(prior.items.map(item=>item.creator)).size
      continue
    }
    suggestions.push({key,move,items,independent,classification:!earlier.length?'no measured baseline':knownFamily?'timing variant':'new to these samples',
      disagreement,fit,test,provenMain:counts[job]})
  }
  for(const s of suggestions){
    s.status=s.independent>1?'corroborated in this window':'single creator'
    s.score=(s.provenMain===0?30:10/(1+s.provenMain))+Math.min(5,s.independent)*3
    s.next=!earlier.length?'Measure a prior window before claiming a change.':
      s.disagreement?'Keep both directions and test the intended action.':
      s.independent<2?'Find an independently authored example and test on original assets.':'Compare with a control on an unrelated subject.'
  }
  suggestions.sort((a,b)=>b.score-a.score||a.key.localeCompare(b.key))
  deadline()
  return seal({schema:1,kind:'research',feed,catalog:c.version,observed:[before.observed,after.observed],
    budget:{items:before.items.length+after.items.length,maxMs:plan.maxMs,cents:0},counts,suggestions,held,skips,decisions:log,
    limits:'Observed samples only. Titles, popularity and reposts cannot establish a trend. Accept queues local research only. Never execute media or change production defaults.'})
}

export function decide(report,key,choice,until=null,time=Date.now()){
  verify(report,'research')
  const selected=report.suggestions.find(s=>s.key===key)
  need(selected&&['accept','defer','suppress'].includes(choice)&&selected.items.every(i=>Date.parse(i.until)>time),
    'Choose a current recommendation and an explicit action')
  need(choice==='defer'?date(until)&&Date.parse(until)>time:until===null,'Only deferral takes a future UTC date')
  const {hash,...prior}=report
  const {job,action,direction,response,path}=selected.move
  return seal({...prior,previous:hash,suggestions:prior.suggestions.filter(s=>s.key!==key),
    held:[...prior.held,{key,choice,until}],
    decisions:[...prior.decisions,{key,choice,until,move:{job,action,direction,response,path},at:new Date(time).toISOString()}]})
}

export const watchUsage='refresh plan.json earlier.json later.json new.json [decisions.json] | decide report.json id accept|defer|suppress new.json [until]'
export function watchCommand(cmd,args){
  let report
  if(cmd==='refresh'&&[4,5].includes(args.length)){
    const start=performance.now(),plan=read(args[0])
    report=refresh(catalog(),plan,read(args[1]),read(args[2]),args[4]?read(args[4]):null)
    need(performance.now()-start<plan.maxMs,'Study time budget exhausted')
  }else if(cmd==='decide'&&[4,5].includes(args.length)){
    report=decide(read(args[0]),args[1],args[2],args[4]??null)
  }else throw Error(watchUsage)
  writeFileSync(args[3],print(report),{flag:'wx',mode:0o600})
  return {hash:report.hash,suggestions:report.suggestions.map(s=>({key:s.key,job:s.move.job,status:s.status})),
    held:report.held.length,skipped:report.skips.length,limits:report.limits}
}
