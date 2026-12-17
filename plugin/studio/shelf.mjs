// Opt-in project variants over the packaged technique catalog. Nothing here
// writes the catalog, a source document, a runtime profile or an AE project.
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync,lstatSync,mkdirSync} from 'node:fs'
import {seal,sha,verify,print} from './spot.mjs'
import {sample} from './curves.mjs'

const root=join(dirname(fileURLToPath(import.meta.url)),'..','library')
const need=(v,m)=>{if(!v)throw new TypeError(m)}
const tag=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]{0,92}$/.test(s)
const words=s=>typeof s==='string'&&s.trim().length>0&&s.length<=720&&!/[\x00-\x1f]/.test(s)
const list=v=>Array.isArray(v)&&v.length<=16&&v.every(s=>words(s)&&s.length<=64)&&new Set(v).size===v.length
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b
const within=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b
const read=(p,limit=16000000)=>{
  const stat=lstatSync(p)
  need(stat.isFile()&&stat.size<=limit,'Check private data file')
  return JSON.parse(readFileSync(p))
}
const save=(file,v)=>writeFileSync(file,print(v),{mode:0o600,flag:'wx'})
function fields(v,allowed){
  need(v&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).every(k=>allowed.split(' ').includes(k)),'Fields expected '+allowed)
}
export function catalog(){
  const body=readFileSync(join(root,'arsenal/catalog.json'))
  need(sha(body)===read(join(root,'manifest.json')).documents.find(e=>e.id==='arsenal-catalog')?.sha256,
    'Changed library catalog. Restore the package first.')
  return JSON.parse(body)
}
function confirmEntry(catalog,entry){
  const {card,profile}=entry
  fields(card,'schema id parent method name line job support mood needs examples controls limits evidence until')
  need(card.schema===1&&tag(card.id)&&!catalog.entries.some(r=>r.id===card.id)&&
    [card.name,card.line,card.limits].every(words)&&[card.support,card.mood,card.needs].every(list)&&
    [card.controls,card.examples].every(v=>Array.isArray(v)&&v.length>=1&&v.length<=8&&v.every(words)),
    'Identify a distinct technique, its controls, constraints and examples')
  const base=catalog.entries.find(e=>e.id+'@'+e.revision===card.parent)
  need(base?.level==='recipe'&&base.provides?.includes('depth: parallax')&&card.method==='retreat-contact'&&
    base.job===card.job&&card.job==='move-camera'&&card.support.every(j=>catalog.jobs.includes(j))&&
    card.needs.includes('3d-camera'),'Use the exact parallax family and the correct beat job')
  fields(card.evidence,'level note')
  need(['observed','code-tested'].includes(card.evidence.level)&&words(card.evidence.note)&&words(card.until)&&
    Number.isFinite(Date.parse(card.until))&&new Date(card.until).toISOString()===card.until,
    'Private studies require evidence and a UTC retention limit. Owner proof is separate.')
  verify(profile,'transfer')
  const {edit,poses}=profile
  need(Array.isArray(poses)&&poses.length===edit.frames&&int(edit.frames,24,9000)&&int(edit.rate,12,120)&&
    int(edit.start,0,edit.hit-1)&&int(edit.hit,edit.start+1,edit.frames-1)&&
    int(edit.compression,3,edit.hit-edit.start)&&int(edit.release,4,edit.frames-edit.hit-1)&&
    int(profile.arrived,edit.start+1,edit.hit-edit.compression)&&
    within(profile.depth,.01,200)&&within(profile.ratio,.15,.92)&&
    poses.every((p,i)=>p.f===i&&within(p.distance,.14,1.001)&&within(p.press,0,1)&&
      (!i||p.distance>=poses[i-1].distance)&&p.hit===(i===edit.hit))&&poses[edit.hit].press===1&&
    int(edit.hold,0,edit.frames)&&(profile.cue===null||int(profile.cue?.frame,0,edit.frames-1)),'Invalid motion profile')
  const revision=sha(JSON.stringify([card,profile.hash])).slice(0,12)
  need(entry.key===card.id+'@'+revision,'Changed variant')
  return base
}
const live=entry=>Date.parse(entry.card.until)>Date.now()
const library=c=>seal({schema:1,kind:'project-shelf',catalog:c.version,previous:null,rows:[],changes:[]})
function check(c,shelf){
  verify(shelf,'project-shelf')
  need(shelf.catalog===c.version,'Reconcile the new catalog before using project variants')
  need(Array.isArray(shelf.rows)&&shelf.rows.length<=32&&new Set(shelf.rows.map(e=>e.card.id)).size===shelf.rows.length,
    'Use distinct project variants')
  for(const row of shelf.rows)confirmEntry(c,row)
  const active=new Set(shelf.rows.map(e=>e.key))
  for(const item of shelf.changes){
    need(shelf.rows.some(e=>e.key===item.key)&&['disable','restore'].includes(item.operation)&&
      words(item.reason)&&active.has(item.key)===(item.operation==='disable'),'Invalid history')
    if(item.operation==='disable')active.delete(item.key)
    else active.add(item.key)
  }
  return active
}
export function recordVariant(c,shelf,card,profile){
  shelf??=library(c)
  check(c,shelf)
  const revision=sha(JSON.stringify([card,profile.hash])).slice(0,12)
  const row={key:card.id+'@'+revision,card,profile}
  confirmEntry(c,row)
  need(live(row),'Expired variant')
  if(shelf.rows.some(r=>r.key===row.key))return shelf
  need(!shelf.rows.some(r=>r.card.id===card.id||r.card.parent===card.parent&&r.profile.hash===profile.hash),
    'Keep the prior version. Use a distinct ID for a different treatment.')
  const {hash,...old}=shelf
  const next=seal({...old,previous:hash,rows:[...shelf.rows,row]})
  check(c,next)
  return next
}
export function controlVariant(c,shelf,key,operation,reason){
  const active=check(c,shelf),entry=shelf.rows.find(e=>e.key===key)
  need(entry&&['disable','restore'].includes(operation)&&active.has(key)===(operation==='disable')&&
    (operation==='disable'||live(entry))&&words(reason),'Check the pinned revision, state and reason')
  const {hash,...old}=shelf
  return seal({...old,previous:hash,changes:[...shelf.changes,{key,operation,reason}]})
}

export function shortlist(c,brief,shelf=library(c)){
  fields(brief,'schema job support mood seconds route timing evidence available')
  const {job,support,mood,seconds,route,timing,evidence,available}=brief
  need(brief.schema===1&&[support,mood,available].every(list)&&[job,...support].every(j=>c.jobs.includes(j))&&
    within(seconds,.2,180)&&['code','ae'].includes(route)&&['pause','continuous','either'].includes(timing)&&
    ['owner','tested','explore'].includes(evidence),'Supply a recognized job, support, mood, duration, available assets, timing, evidence and route')
  const active=check(c,shelf)
  const groups=new Map()
  function add(entry,parent){
    const jobs=[entry.job,...entry.support]
    if(!jobs.includes(job))return
    const missing=entry.needs.filter(x=>!available.includes(x))
    const reasons=[]
    let score=entry.job===job?40:23
    reasons.push(entry.job===job?'primary job':'supporting job')
    const extra=support.filter(x=>jobs.includes(x))
    const tones=mood.filter(x=>entry.mood.some(y=>y.toLowerCase()===x.toLowerCase()))
    score+=extra.length*4+tones.length*2
    const routeMatch=entry.route===route
    if(routeMatch){score+=8;reasons.push('route matches')}
    if(entry.timing===timing&&timing!=='either'){score+=5;reasons.push('timing matches')}
    if(missing.length){score-=Math.min(missing.length*6,18);reasons.push('missing prerequisites')}
    score-=Math.min(6,Math.abs(seconds-entry.seconds))
    if(entry.evidence==='owner')score+=3
    const pick={...entry,reasons,missing,extra,tones,score:+score.toFixed(3)}
    if(!groups.has(parent))groups.set(parent,[])
    groups.get(parent).push(pick)
  }
  for(const r of c.entries){
    if(r.level!=='recipe'||!r.job||r.status!=='proven'&&evidence!=='explore')continue
    add({key:r.id+'@'+r.revision,name:r.name,line:r.line,job:r.job,support:r.support??[],mood:r.mood??[],
      needs:r.needs??[],seconds:parseFloat(r.duration)||seconds,route:'ae',timing:r.motion==='loop'?'continuous':'either',
      evidence:r.status==='proven'?'owner':'observed',source:'arsenal'},r.variant_of??r.id)
  }
  if(route==='code'&&timing!=='continuous'&&evidence!=='owner')for(const entry of shelf.rows){
    const {card,key,profile}=entry
    if(!active.has(key)||!live(entry)||evidence==='tested'&&card.evidence.level!=='code-tested'||
      card.needs.some(x=>!available.includes(x)))continue
    add({key,name:card.name,line:card.line,job:card.job,support:card.support,mood:card.mood,needs:card.needs,
      seconds:profile.edit.frames/profile.edit.rate,route:'code',timing:'pause',evidence:card.evidence.level,
      source:'project',controls:card.controls,limits:card.limits,examples:card.examples,until:card.until,
      evidenceNote:card.evidence.note},card.parent.split('@')[0])
  }
  const order=(a,b)=>b.score-a.score||a.key.localeCompare(b.key)
  return [...groups.entries()].map(([family,values])=>{
    const [top,...alternates]=values.sort(order)
    return {...top,family,alternates}
  }).sort(order).slice(0,5)
}

// Output is data plus fixed authored code. No reference text or note is code.
export function author(c,shelf,key,edit){
  const active=check(c,shelf),row=shelf.rows.find(e=>e.key===key)
  need(active.has(key)&&live(row)&&row.card.evidence.level==='code-tested','Use an active route-tested revision')
  fields(edit,'schema frames rate start arrive hit returnEnd depth stroke')
  const {frames,rate,start,arrive,hit,returnEnd,depth,stroke}=edit
  need(edit.schema===1&&int(frames,30,3600)&&int(rate,12,120)&&int(start,0,frames-20)&&
    int(arrive,start+4,frames-12)&&int(hit,arrive+6,frames-5)&&int(returnEnd,hit+4,frames-1)&&
    within(depth,.05,200)&&within(stroke,.001,1000),'Check the clock, final camera distance and stroke in scene units')
  const p=row.profile,x=p.edit
  const down=Math.round(x.compression*rate/x.rate)
  need(hit-down>=arrive+Math.round(x.hold*rate/x.rate)&&down>=3,'Leave enough quiet frames and travel before contact')
  const at=(f,a,b,i,j)=>i+(j-i)*Math.max(0,Math.min(1,(f-a)/(b-a)))
  const pos=p.poses.map(q=>q.distance),press=p.poses.map(q=>q.press)
  const cue=p.cue===null?null:hit+Math.round((p.cue.frame-x.hit)*rate/x.rate)
  need(cue===null||int(cue,0,frames-1),'Sound falls outside the new clock')
  const poses=Array.from({length:frames},(_,f)=>{
    const d=sample(pos,at(f,start,arrive,x.start,p.arrived))
    const t=f<=hit?at(f,hit-down,hit,x.hit-x.compression,x.hit):at(f,hit,returnEnd,x.hit,x.hit+x.release)
    const a=sample(press,t)
    return [depth*d,p.ratio/d,(p.ratio+p.depth)/(d+p.depth),stroke*a,f===hit?1:0]
  })
  return seal({schema:1,kind:'camera-control',key,rate,frames,until:row.card.until,edit,
    units:['camera distance','subject scale','background scale','downward travel','contact'],
    cue:cue===null?null:{frame:cue,sample:Math.round(cue*48000/rate)},poses})
}

export const shelfUsage='suggest brief.json [shelf.json] | register card.json fitted.json new.json [shelf.json] | disable|restore shelf.json key reason new.json | author shelf.json key clock.json new-folder'
export function shelfCommand(cmd,args){
  const c=catalog()
  if(cmd==='suggest'&&[1,2].includes(args.length)){
    const picks=shortlist(c,read(args[0],16000),args[1]?read(args[1]):undefined)
    return {catalog:c.version,picks,limits:'No automatic selection. Check prerequisites. Project variants have no owner proof.'}
  }
  if(cmd==='register'&&[3,4].includes(args.length)){
    const shelf=recordVariant(c,args[3]?read(args[3]):null,read(args[0],16000),read(args[1]))
    save(args[2],shelf)
    return {hash:shelf.hash,rows:shelf.rows.map(r=>r.key)}
  }
  if(['disable','restore'].includes(cmd)&&args.length===4){
    const next=controlVariant(c,read(args[0]),args[1],cmd,args[2])
    save(args[3],next)
    return {hash:next.hash,change:next.changes.at(-1)}
  }
  if(cmd==='author'&&args.length===4){
    const plan=author(c,read(args[0]),args[1],read(args[2],16000))
    const driver='// Camera distance, hero scale, background scale, stroke, contact.\n'+
      'export const frames='+plan.frames+',rate='+plan.rate+',cue='+JSON.stringify(plan.cue)+';\n'+
      'const values='+JSON.stringify(plan.poses)+';\n'+
      'export function controls(f){if(!Number.isInteger(f)||f<0||f>=frames)throw RangeError("Frame outside the edit");return values[f].slice()}\n'
    mkdirSync(args[3],{mode:0o700})
    writeFileSync(join(args[3],'control.mjs'),driver,{mode:0o600,flag:'wx'})
    save(join(args[3],'control.json'),plan)
    return {hash:plan.hash,driver:sha(driver),cue:plan.cue,units:plan.units}
  }
  throw Error(shelfUsage)
}
