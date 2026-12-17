import {reviewBoard} from './board.mjs'
import {seal,verify,print,sha} from './spot.mjs'
import {readFileSync,writeFileSync,lstatSync,mkdirSync} from 'node:fs'
import {dirname,resolve,join} from 'node:path'
import {reviewPage} from './review-page.mjs'

const check=(v,m)=>{if(!v)throw new TypeError(m)}
const integer=v=>Number.isSafeInteger(v)&&v>=0
const id=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,59}$/.test(v)
const line=v=>typeof v==='string'&&v.trim()&&v.length<=600&&!/[\x00-\x1f]/.test(v)
const digest=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const unit=n=>Number.isFinite(n)&&n>=0&&n<=1
function tracks(cut){
  check(id(cut.id)&&line(cut.title)&&integer(cut.frames)&&cut.frames>0&&cut.frames<=30000&&
    Array.isArray(cut.shots)&&cut.shots.length&&Array.isArray(cut.checks)&&
    cut.checks.every(c=>line(c.name)&&['pass','weak','missing','failed'].includes(c.status)&&line(c.detail)),
    'Describe each cut, its shots and actual checks')
  const seen=new Set()
  let end=0
  for(const s of cut.shots){
    check(id(s.id)&&!seen.has(s.id)&&digest(s.revision)&&id(s.source)&&
      s.start===end&&Array.isArray(s.samples)&&s.samples.length>0&&Array.isArray(s.objects)&&s.objects.length,
      'Supply distinct, contiguous shots and source revisions')
    seen.add(s.id)
    const ids=new Set()
    for(const o of s.objects){
      check(id(o.id)&&!ids.has(o.id)&&line(o.control)&&['linked','editable','baked'].includes(o.status),
        'Describe editability for each unique object')
      ids.add(o.id)
    }
    for(const sample of s.samples){
      check(Number.isSafeInteger(sample.tick)&&Array.isArray(sample.marks)&&sample.marks.every(m=>
        ids.has(m.id)&&unit(m.x)&&unit(m.y))&&new Set(sample.marks.map(m=>m.id)).size===sample.marks.length,
        'Map every output frame to a source tick and visible anchors')
    }
    end+=s.samples.length
  }
  check(end===cut.frames,'Incomplete shot coverage')
  return [...new Set(cut.shots.flatMap(s=>s.objects.map(o=>o.id)))]
}

export async function prepare(input,root){
  const {id:job,revision,rate,cuts,brief,intake,assets,stage,history,spentMs,budgetMs,cents,chosen}=input
  check(input.schema===1&&id(job)&&integer(revision)&&revision>0&&[brief,intake,stage].every(line)&&
    [assets,history].every(a=>Array.isArray(a)&&a.every(line))&&integer(spentMs)&&integer(budgetMs)&&spentMs<=budgetMs&&
    integer(cents)&&Array.isArray(cuts)&&cuts.length>0&&cuts.length<=16&&cuts.some(c=>c.id===chosen)&&
    cuts.every(c=>c.frames===cuts[0].frames),'Check brief, cost, history, selected cut and matched timelines')
  const directions=cuts.map(c=>({id:c.id,title:c.title,frames:c.frames,clip:c.clip,objects:tracks(c)}))
  const files=await reviewBoard({schema:1,id:job,revision,rate,directions},{root})
  const board=JSON.parse(files['review.json'])
  const entries=cuts.map((c,i)=>{
    const {clip}=board.entries[i]
    check(clip,'Missing footage for '+c.id)
    return {id:c.id,title:c.title,frames:c.frames,clip,digest:sha(files[clip]),shots:c.shots,checks:c.checks}
  })
  delete files['index.html'];delete files['review.json']
  const desk=seal({schema:1,kind:'director-desk',id:job,revision,rate,chosen,intake,stage,brief,assets,history,
    spentMs,budgetMs,cents,entries})
  return {desk,files}
}

// Reused in the page and by the receiver. Never trust the page's choice of object.
export function bind(desk,request){
  function need(ok,msg){if(!ok)throw new TypeError(msg)}
  const {choice,frame,rect,text}=request??{}
  need(request?.schema===1&&request.desk===desk.hash&&request.kind==='circle'&&
    Object.keys(request).length===7,'Stale or malformed note')
  const cut=desk.entries.find(c=>c.id===choice)
  need(cut&&Number.isSafeInteger(frame)&&frame>=0&&frame<cut.frames,'Choose a frame inside this cut')
  need(typeof text==='string'&&text.trim()&&text.length<=1200&&Array.isArray(rect)&&rect.length===4&&
    rect.every(v=>Number.isFinite(v)&&v>=0&&v<=1)&&rect[2]>0&&rect[3]>0&&
    rect[0]+rect[2]<=1.0000001&&rect[1]+rect[3]<=1.0000001,'Write a note and circle the object')
  const shot=cut.shots.find(s=>frame>=s.start&&frame<s.start+s.samples.length)
  const sample=shot.samples[frame-shot.start]
  const [x,y,w,h]=rect
  const hits=sample.marks.filter(m=>((m.x-x)/w-.5)**2+((m.y-y)/h-.5)**2<=.2500001)
  need(hits.length===1,hits.length?'Ambiguous region. Circle a single anchor.':'No visible anchor. Try a different frame.')
  const object=shot.objects.find(o=>o.id===hits[0].id)
  return {choice,frame,shot:shot.id,source:shot.source,revision:shot.revision,tick:sample.tick,
    object:object.id,control:object.control,status:object.status,rect,text}
}

export function resolveSession(desk,session){
  verify(desk,'director-desk')
  check(session?.schema===1&&session.kind==='desk-session'&&session.desk===desk.hash&&Array.isArray(session.events)&&
    session.events.length<=200&&Object.keys(session).length===4,'Stale desk or malformed session')
  const stack=[desk.chosen],notes=[]
  for(const e of session.events){
    if(e.action==='accept'){
      check(Object.keys(e).length===2&&desk.entries.some(c=>c.id===e.choice)&&stack.at(-1)!==e.choice,'Invalid choice')
      stack.push(e.choice)
    }else if(e.action==='undo'){
      check(Object.keys(e).length===1&&stack.length>1,'Nothing to undo')
      stack.pop()
    }else{
      check(e.action==='note'&&Object.keys(e).length===2,'Unsupported action')
      notes.push(bind(desk,e.request))
    }
  }
  return seal({schema:1,kind:'desk-receipt',desk:desk.hash,session:sha(JSON.stringify(session)),chosen:stack.at(-1),
    notes,actions:session.events.length,permission:'Review only. No project change, spending or publication.'})
}

export function trace(old,session,fresh,choice){
  const result=resolveSession(old,session)
  verify(fresh,'director-desk')
  const cut=fresh.entries.find(c=>c.id===choice)
  check(old.id===fresh.id&&old.revision<fresh.revision&&cut&&result.notes.length,'Choose a later revision in the same project')
  const notes=result.notes.map(n=>{
    const s=cut.shots.find(s=>s.id===n.shot&&s.source===n.source&&s.objects.some(o=>o.id===n.object))
    check(s?.samples.filter(sample=>sample.tick===n.tick).length===1,'Missing or ambiguous source tick. Inspect before reattaching.')
    const hits=s.samples.flatMap((r,i)=>r.tick!==n.tick?[]:r.marks.filter(m=>m.id===n.object)
      .map(m=>({frame:s.start+i,x:m.x,y:m.y})))??[]
    check(hits.length===1,'Missing, obscured or ambiguous source tick. Inspect before reattaching.')
    return {original:n,target:{...hits[0],shot:s.id,object:n.object,revision:s.revision,source:s.source,
      tick:n.tick,choice},requiresReview:true}
  })
  return seal({schema:1,kind:'desk-trace',from:result.hash,to:fresh.hash,notes})
}

export function inspectDesk(file){
  const desk=JSON.parse(readFileSync(file))
  verify(desk,'director-desk')
  for(const e of desk.entries){
    check(/^media-\d+\.mp4$/.test(e.clip),'Invalid review path')
    const p=join(dirname(file),e.clip)
    check(lstatSync(p).isFile()&&sha(readFileSync(p))===e.digest,'Changed review footage')
  }
  return desk
}

export async function mount(file,out){
  const {desk,files}=await prepare(JSON.parse(readFileSync(file)),dirname(resolve(file)))
  const html=reviewPage(desk,bind)
  mkdirSync(out,{mode:0o700})
  for(const [name,bytes] of Object.entries({...files,'desk.json':print(desk),'index.html':html})){
    writeFileSync(join(out,name),bytes,{mode:0o600,flag:'wx'})
  }
  return desk.hash
}
