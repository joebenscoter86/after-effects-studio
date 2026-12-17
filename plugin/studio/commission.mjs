// Optional personal direction. No ambient profile lookup or preference writes.
// Protect the source reading before bringing in a creator's taste.
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {dirname,resolve} from 'node:path'
import {openReel} from './standard.mjs'
import {homedir} from 'node:os'
import {record,checkedReport} from './editorial.mjs'
import {editorialPage} from './editorial-page.mjs'
import {seal,verify,print} from './spot.mjs'
import {compileIdeas} from './director.mjs'

const need=(ok,msg)=>{if(!ok)throw new TypeError(msg)}
const id=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,63}$/.test(v)
const line=(v,max=800)=>typeof v==='string'&&v.trim()&&v.length<=max&&!/[\u0000-\u001f]/.test(v)
const read=async file=>JSON.parse(await readFile(file,'utf8'))
const save=(file,data)=>writeFile(file,data,{flag:'wx',mode:0o600})

export function commission(intent,job,profile,dir=process.cwd()){
  verify(intent,'intent')
  const {format,source,account}=intent
  need(format?.rate?.length===2&&Array.isArray(format.rate)&&format.rate.every(v=>Number.isSafeInteger(v)&&v>0),
    'Check the performance clock.')
  record('intent',source,format,account)
  need(job?.schema===1&&id(job.owner)&&id(job.project)&&id(job.medium)&&line(job.brief,6000),
    'Identify the owner, project, medium and current brief.')
  const directions=new Map()
  if(profile!==undefined){
    if(profile?.history!==undefined){
      need(profile.project===job.project&&id(job.context)&&profile.context===job.context&&Date.parse(profile.until)>Date.now()&&
        job.history===profile.history&&/^[a-f0-9]{64}$/.test(job.history),'Refresh this project direction against the current private history.')
    }
    need(profile?.kind==='creator-profile'&&profile.schema===1&&profile.owner===job.owner&&
      profile.medium===job.medium&&Number.isSafeInteger(profile.revision)&&profile.revision>0,
      'Use only a profile for this owner and medium.')
    need(Array.isArray(profile.preferences)&&profile.preferences.length>0&&profile.preferences.length<=24,
      'Provide a short list of creator preferences.')
    for(const p of profile.preferences){
      need(id(p?.area)&&!directions.has(p.area)&&['explicit','inferred'].includes(p.basis)&&
        line(p.direction)&&line(p.evidence),'Use distinct taste areas with direction, basis and evidence.')
      directions.set(p.area,{area:p.area,direction:p.direction,basis:p.basis})
    }
  }
  const overrides=job.overrides??{}
  need(typeof overrides==='object'&&!Array.isArray(overrides),'Use named overrides.')
  for(const [area,value] of Object.entries(overrides)){
    need(directions.has(area)&&(value===null||line(value)),'Override a known preference with an instruction or null.')
    if(value===null)directions.delete(area)
    else directions.set(area,{area,basis:'current brief',direction:value})
  }
  const taste=[...directions.values()]
  const reel=job.references===undefined?null:openReel(job.references,job,dir)
  const brief=[job.brief,'','What the speaker means',account.thesis,
    ...account.claims.map(c=>c.id+' ['+c.span.join(',')+')'+(c.basis==='uncertain'?' CHECK SOURCE':'')+' · '+c.point),
    ...(reel?['','Private references · watch each excerpt in this folder before drawing.',
      'Study what changes on screen and what carries through. Keep the new subject in charge.',
      ...reel.clips.flatMap(c=>['references/'+c.id+'.mp4 · '+c.basis,c.observe,'Transfer limit · '+c.limit])]:[]),
    ...(taste.length?['','Creator preferences for this commission',
      'Preserve the argument first. Follow the current brief over defaults. Use your own judgment about how to express them.',
      ...taste.map(p=>p.area+' ('+p.basis+') · '+p.direction)]:[])].join('\n').trim()
  need(brief.length<24000,'Make the direction and claims more concise for spotting.')
  return seal({schema:1,kind:'commission',owner:job.owner,project:job.project,medium:job.medium,
    ...(reel?{references:{folder:'references',hash:reel.hash},context:job.context}:{}),
    intent:intent.hash,source,format,claims:account.claims.map(({id,basis,span})=>({id,basis,span})),
    profile:profile?{revision:profile.revision,hash:seal(profile).hash}:null,taste,brief})
}

// A choice explains the trade-offs. No profile, score or automatic check
// chooses a treatment for the creator. Use this as a normal develop pick.
export function choose(plan,book,decision){
  verify(plan,'commission')
  verify(book,'audition')
  const {score,ideas}=book
  verify(score,'spot')
  need(score.source===plan.source&&score.picture===plan.format.frames&&
    score.format.rate.join('/')===plan.format.rate.join('/')&&score.brief===plan.brief,
    'Use the commissioned take, frame clock and exact brief before choosing.')
  need(!plan.claims.some(c=>c.basis==='uncertain'),'Resolve the uncertain source passage before choosing.')
  const builds=compileIdeas(score,ideas)
  need(builds.every((b,i)=>b.graph.hash===book.graphs[i]),'Rescreen the changed study.')
  const index=ideas.treatments.findIndex(t=>t.id===decision?.id)
  need(index>=0&&line(decision.why,1600)&&line(decision.protect,1600),
    'Name one screened idea, the trade-off and how its staging preserves meaning.')
  const choices=decision.taste??{}
  need(typeof choices==='object'&&!Array.isArray(choices)&&Object.keys(choices).length===plan.taste.length,
    'Account for the active preferences only.')
  const taste=plan.taste.map(({area})=>{
    const item=choices[area]
    need(['follow','adapt','omit'].includes(item?.choice)&&line(item.why),'Explain the choice for '+area+'.')
    return {area,choice:item.choice,why:item.why}
  })
  const {graph,cut}=builds[index]
  const claims=plan.claims.map(c=>{
    const [a,b]=c.span
    const shots=cut.shots.filter(s=>s.start<b&&s.end>a).map(s=>s.id)
    need(shots.length,'No shot covers '+c.id)
    return {id:c.id,span:c.span,shots}
  })
  return seal({schema:1,kind:'directed-pick',commission:plan.hash,intent:plan.intent,audition:book.hash,
    id:decision.id,graph:graph.hash,why:decision.why,protect:decision.protect,taste,claims,approval:null})
}

// Only reveal the profile after the independent editorial read. Show one
// visible or audible example per active preference, including compromises.
export function reflection(plan,handoff,review,proof){
  verify(plan,'commission')
  verify(review,'editorial')
  const pick=handoff?.pick
  verify(pick,'directed-pick')
  need(pick.commission===plan.hash&&handoff.stage==='animatic'&&handoff.source===plan.source&&
    handoff.brief===plan.brief&&pick.intent===review.intent.hash&&review.intent.source===plan.source,
    'Use the corresponding production handoff, commission and reviewed performance.')
  need(proof?.film===review.reading.source&&proof.examples&&plan.taste.length&&
    Object.keys(proof.examples).length===plan.taste.length,'Supply an example for each active area on this exact export.')
  const examples=plan.taste.map((p,i)=>{
    const item=proof.examples[p.area],decision=pick.taste[i]
    need(decision?.area===p.area&&Number.isInteger(item?.frame)&&item.frame>=0&&
      item.frame<review.reading.format.frames&&line(item.seen),'Check frame and observation for '+p.area+'.')
    return {...p,...decision,frame:item.frame,seen:item.seen}
  })
  return seal({schema:1,kind:'taste-review',owner:plan.owner,project:plan.project,profile:plan.profile,
    review:review.hash,film:proof.film,pick:pick.hash,why:pick.why,protect:pick.protect,examples,approval:null})
}

// Preserve creator notes as evidence for the next conversation. A note can
// be specific to this shot. It never grants permission to change defaults.
export function feedback(report,download){
  verify(report,'taste-review')
  need(download?.schema===1&&download.kind==='taste-notes'&&download.review===report.hash&&
    download.film===report.film&&Array.isArray(download.notes)&&download.notes.length>0,
    'Use saved notes for this exact review and film.')
  const remaining=new Map(report.examples.map(p=>[p.area,p.frame]))
  const notes=download.notes.map(({area,frame,text})=>{
    need(remaining.has(area)&&remaining.get(area)===frame&&typeof text==='string'&&
      text.trim()&&text.length<=800&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text),
      'Use one nonempty note per reviewed area at its example frame.')
    remaining.delete(area)
    return {area,frame,text:text.trim()}
  })
  return seal({schema:1,kind:'taste-feedback',review:report.hash,film:report.film,profile:report.profile,
    project:report.project,owner:report.owner,notes,approval:null,update:null})
}

export const commissionUsage='commission intent.json job.json new-folder [--profile file.json | --personal] | choose commission.json audition.json rationale.json new-pick.json | reflect commission.json production.json desk examples.json | feedback taste.json notes.json new-feedback.json'
export async function commissionCommand(cmd,args){
  if(cmd==='feedback'&&args.length===3){
    const result=feedback(await read(args[0]),await read(args[1]))
    await save(args[2],print(result))
    return result.hash
  }
  if(cmd==='reflect'&&args.length===4){
    const [plan,handoff,folder,proof]=args
    const {review,decision}=await checkedReport(folder)
    const report=reflection(await read(plan),await read(handoff),review,await read(proof))
    await save(resolve(folder,'taste.json'),print(report))
    await save(resolve(folder,'taste.html'),editorialPage(review,decision,undefined,report))
    return resolve(folder,'taste.html')
  }
  if(cmd==='choose'&&args.length===4){
    const pick=choose(await read(args[0]),await read(args[1]),await read(args[2]))
    await save(args[3],print(pick))
    return pick.hash
  }
  if(cmd==='commission'&&(args.length===3||args.length===5&&args[3]==='--profile'||args.length===4&&args[3]==='--personal')){
    const [source,file,out,flag]=args,job=await read(file)
    need(id(job?.owner),'Use a short owner ID.')
    const profile=flag==='--personal'?resolve(homedir(),'.config','comp-room','profiles',job.owner+'.json'):args[4]
    const dir=dirname(resolve(file))
    const plan=commission(await read(source),job,profile===undefined?undefined:await read(profile),dir)
    await mkdir(out,{mode:0o700})
    if(plan.references)openReel(job.references,job,dir,Date.now(),resolve(out,'references'))
    await save(resolve(out,'brief.txt'),plan.brief+'\n')
    await save(resolve(out,'commission.json'),print(plan))
    return plan.hash
  }
  throw new TypeError(commissionUsage)
}
