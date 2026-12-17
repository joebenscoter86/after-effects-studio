// Owner feedback is inert until explicitly logged. No ambient preferences.
import {rank} from './taste.mjs'
import {qualify} from './standard.mjs'
import {seal,verify,sha} from './spot.mjs'

const need=(ok,s)=>{if(!ok)throw new TypeError(s)}
const id=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,59}$/.test(v)
const text=x=>typeof x==='string'&&x.trim()&&x.length<=550&&!/[\x00-\x1f]/.test(x)
const date=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x
const same=(a,b)=>a.owner===b.owner&&a.project===b.project
const scope=p=>id(p?.owner)&&id(p.project)
const validHash=h=>typeof h==='string'&&/^[0-9a-f]{64}$/.test(h)
const basis=['explicit','inferred']
const axes=['fit','craft','post','comprehension','technical']
const instructions=['prefer','avoid']
const time=t=>new Date(t).toISOString()
function status(log){
  verify(log,'creator-history')
  need(scope(log)&&Array.isArray(log.events)&&log.events.length<=500,'Use a private scoped history')
  const all=new Set(),active=new Map(),sources=new Set()
  let enabled=true
  for(const e of log.events){
    need(id(e.id)&&!all.has(e.id)&&date(e.at),'Each event needs a distinct ID and date')
    all.add(e.id)
    if(e.action==='note'){
      need([e.medium,e.context,e.area,e.trait,e.source].every(id)&&axes.includes(e.axis)&&
        basis.includes(e.basis)&&instructions.includes(e.vote)&&text(e.reason)&&text(e.direction)&&
        Number.isFinite(e.confidence)&&e.confidence>0&&e.confidence<=1&&date(e.until)&&e.until>e.at,
        'Name the evidence, scope, axis, trait, confidence, reason, direction and expiry')
      const key=[e.source,e.axis,e.medium,e.context,e.trait].join('/')
      need(!sources.has(key),'Do not count the same observation twice')
      sources.add(key)
      active.set(e.id,{e,key})
    }else if(e.action==='undo'){
      need(text(e.reason)&&active.has(e.target),'Undo a current observation by ID with a reason')
      sources.delete(active.get(e.target).key)
      active.delete(e.target)
    }else{
      need(text(e.reason)&&e.action===(enabled?'disable':'enable'),'Change the current state with a reason')
      enabled=!enabled
    }
  }
  return {enabled,active:[...active.values()].map(x=>x.e)}
}

export function recordTaste(input,prior,now=Date.now()){
  need(input?.schema===1&&scope(input)&&Array.isArray(input.events)&&input.events.length,'Provide scoped events')
  if(prior){
    status(prior)
    need(same(prior,input)&&input.previous===prior.hash,'Use the latest history for this owner and project')
  }else need(!input.previous,'Missing history')
  const events=[...prior?.events??[],...input.events.map(e=>({...e,at:time(now)}))]
  const next=seal({schema:1,kind:'creator-history',owner:input.owner,project:input.project,
    previous:prior?.hash??null,events})
  status(next)
  return next
}

function effective(history,scope,now){
  if(!history||!same(history,scope))return []
  const {enabled,active}=status(history)
  if(!enabled)return []
  const rows=active.filter(r=>r.axis==='fit'&&r.medium===scope.medium&&r.context===scope.context&&
    r.at<=time(now)&&r.until>time(now)&&r.basis==='explicit'&&r.confidence>=.65)
  const seen=new Set(),result=[]
  for(const r of rows.sort((a,b)=>b.confidence-a.confidence)){
    if(seen.has(r.trait)||rows.some(other=>other.trait===r.trait&&other.vote!==r.vote))continue
    seen.add(r.trait)
    result.push(r)
  }
  return result
}

// Only active observations reach the existing brief-first ranker.
export function weigh(job,history,now=Date.now()){
  const q=job?.constraints
  need(job?.schema===1&&scope(q)&&id(q.medium)&&id(q.context),'Set owner, project, medium and context')
  const rules=effective(history,q,now)
  const decisions=rules.map(r=>({comparison:['preferred','other'],pick:'preferred',reason:r.reason,
    confidence:r.confidence,prefer:r.vote==='prefer'?[r.trait]:[],avoid:r.vote==='avoid'?[r.trait]:[]}))
  const ranked=rank(job.treatments,{schema:1,owner:q.owner,project:q.project,decisions},q)
  // Keep all cuts for inspection. Only one representative of each idea competes.
  need(q.compare===undefined||['ideas','execution'].includes(q.compare),'Compare ideas or execution')
  let options=ranked.ranking
  if(q.compare==='ideas'){
    const labels=new Map(job.treatments.map(t=>[t.id,t.premise])),seen=new Set()
    options=options.filter(t=>{
      const premise=labels.get(t.id)
      need(id(premise),'Name the shared action or payoff of each eligible idea')
      if(seen.has(premise))return false
      seen.add(premise)
      return true
    })
    ranked.shortlist=options.map(t=>t.id)
    if(options.length<2)ranked.repitch='Pitch a different action or payoff that meets the brief.'
  }
  const [first,next]=options
  const tied=next&&next.fit===first.fit&&Math.abs(next.preference-first.preference)<.2
  const pick=ranked.repitch||!first||tied?null:first.id
  return {...ranked,pick,active:rules.map(e=>e.id)}
}

// For one new commission only. The existing commissioner can still override any area.
export function guidance(job,history,now=Date.now()){
  const q=job?.constraints
  need(scope(q)&&id(q.medium)&&id(q.context)&&Array.isArray(job.treatments),'Use a scoped comparison')
  const {pick,repitch,shortlist}=weigh(job,history,now)
  need(!repitch,repitch)
  const winning=job.treatments.find(r=>r.id===pick)
  const rows=effective(history,q,now).filter(r=>winning&&(r.vote==='prefer')===winning.traits.includes(r.trait)&&
    !(q.require??[]).includes(r.trait)&&!(q.exclude??[]).includes(r.trait)&&
    job.treatments.some(t=>(!shortlist||shortlist.includes(t.id))&&t.traits.includes(r.trait)))
  need(rows.length,'No supported direction. Commission without a profile.')
  const group=Map.groupBy(rows,r=>r.area)
  const preferences=[...group].map(([area,rs])=>({area,basis:'explicit',direction:rs.map(r=>r.direction).join(' '),
    evidence:rs.map(r=>r.id).join(', ')}))
  need(preferences.length<=24&&preferences.every(p=>p.direction.length<=800),'Use fewer directions')
  return {schema:1,kind:'creator-profile',owner:q.owner,project:q.project,medium:q.medium,context:q.context,
    revision:history.events.length,history:history.hash,until:rows.map(r=>r.until).sort()[0],preferences}
}

export function predict(trial,history,now=Date.now(),dir=process.cwd()){
  need(trial?.schema===1&&scope(trial)&&id(trial.id)&&Array.isArray(trial.pairs)&&
    trial.pairs.length>=1&&trial.pairs.length<=24,'Use one to twenty-four blind pairs')
  const seen=new Set(),movies=new Set()
  const pairs=trial.pairs.map(p=>{
    need(id(p.id)&&!seen.has(p.id)&&text(p.brief)&&['vertical','wide'].includes(p.format)&&
      p.treatments?.length===2&&p.treatments.map(x=>x.id).sort().join('/')==='a/b','Use unique A/B pairs')
    seen.add(p.id)
    const clips=['a','b'].map(k=>p.treatments.find(t=>t.id===k).digest)
    for(const h of clips){
      need(validHash(h)&&!movies.has(h),'Pin distinct movies by digest')
      movies.add(h)
    }
    const job={schema:1,treatments:p.treatments,constraints:{...p.constraints,owner:trial.owner,project:trial.project,
      context:p.context,medium:p.medium}}
    const craft=qualify(p,job.constraints,dir,now)
    const neutral=weigh(job,null,now),personal=weigh(job,history,now)
    need(neutral.ranking.length===2,'Both sides must meet the brief')
    need(!neutral.repitch,neutral.repitch)
    // On equal brief fit, compare to a separate editor with no profile. Never
    // send this opinion to the private ranker or train on a viewer's pick.
    const editor=p.editor??null
    need(!editor||(['a','b',null].includes(editor.pick)&&text(editor.reason)), 'Check the independent choice')
    return {id:p.id,format:p.format,clips,craft,brief:p.brief,editor,briefPick:neutral.pick,
      neutral:neutral.pick??editor?.pick??null,personal:personal.pick,active:personal.active}
  })
  return seal({schema:1,kind:'private-prediction',owner:trial.owner,project:trial.project,id:trial.id,at:time(now),
    input:sha(JSON.stringify(trial)),history:history&&same(history,trial)?history.hash:null,pairs})
}
function summary(rows,mode){
  const counts={wins:0,losses:0,ties:0,neither:0,skipped:0,abstained:0,belowBar:0}
  for(const r of rows)counts[r[mode]]++
  const n=counts.wins+counts.losses
  if(!n)return {...counts,called:n,wilson95:null}
  const p=counts.wins/n,z=1.95996398454,q=z*z/n
  const half=z*Math.sqrt((p*(1-p)+q/4)/n)
  return {...counts,called:n,wilson95:[-1,1].map(s=>+((p+q/2+s*half)/(1+q)).toFixed(4))}
}
// Only compare forecasts on the same decisive choices. A ranker that
// declines difficult cases must not win merely by changing its denominator.
function compare(rows){
  const counts={bothRight:0,bothWrong:0,personalRight:0,neutralRight:0,
    personalOnly:0,neutralOnly:0,bothAbstained:0}
  let decisive=0
  for(const {personal:p,neutral:n} of rows){
    if(!['wins','losses','abstained'].includes(p))continue
    decisive++
    if(p==='abstained')counts[n==='abstained'?'bothAbstained':'neutralOnly']++
    else if(n==='abstained')counts.personalOnly++
    else if(p===n)counts[p==='wins'?'bothRight':'bothWrong']++
    else counts[p==='wins'?'personalRight':'neutralRight']++
  }
  const shared=counts.personalRight+counts.neutralRight+counts.bothRight+counts.bothWrong
  return {decisive,shared,...counts}
}

export function scoreTrial(plan,votes){
  verify(plan,'private-prediction')
  need(votes?.kind==='blind-ballot'&&votes.schema===1&&votes.trial===plan.hash&&Array.isArray(votes.answers)&&
    votes.answers.length>0&&votes.answers.length<=plan.pairs.length,'Use a matching ballot with at least one answer')
  // A player exports positions only. Recover private IDs against the sealed order.
  const answers=new Map(votes.answers.map(row=>{
    if(row?.position===undefined)return [row?.id,row]
    const {position,...choice}=row
    need(row.id===undefined&&Number.isInteger(position)&&position>=1&&position<=plan.pairs.length,
      'Identify each pair once by position or ID')
    const id=plan.pairs[position-1].id
    return [id,{id,...choice}]
  }))
  const pending=plan.pairs.filter(p=>!answers.has(p.id)).map(p=>p.id)
  need(votes.answers.length+pending.length===plan.pairs.length,'Use a single answer per registered pair')
  const results=plan.pairs.filter(p=>answers.has(p.id)).map(pair=>{
    const choice=answers.get(pair.id)
    const valid=['a','b','tie','neither','skip']
    need((choice.craft==='neither'||valid.includes(choice.fit))&&(!choice.reason||text(choice.reason))&&
      axes.every(k=>choice[k]===undefined||valid.includes(choice[k])),'Each pair needs a fit vote or a craft rejection')
    const {fit}=choice
    const outcome=pick=>choice.craft==='neither'?'belowBar':fit==='skip'?'skipped':fit==='neither'?'neither':fit==='tie'?'ties':
      !pick?'abstained':pick===fit?'wins':'losses'
    return {id:pair.id,format:pair.format,personal:outcome(pair.personal),neutral:outcome(pair.neutral),
      ...(pending.length?{}:{forecast:{personal:pair.personal,neutral:pair.neutral}}),choice}
  })
  return seal({schema:1,kind:'choice-results',trial:plan.hash,n:results.length,pending,results,
    personal:summary(results,'personal'),neutral:summary(results,'neutral'),
    paired:compare(results),
    formats:Object.fromEntries([...Map.groupBy(results,r=>r.format)].map(([format,rows])=>
      [format,{n:rows.length,personal:summary(rows,'personal'),neutral:summary(rows,'neutral'),paired:compare(rows)}])),
    limits:'Compare accuracy only on shared calls. Intervals describe called A/B choices only. Small and related examples limit inference. No approval, profile update or release.'})
}
