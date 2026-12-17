// Keep creative reasoning, known cost and the exact screened frames together.
// Each room uses the sibling install's renderer, never an executable from a job.
import {execFileSync} from 'node:child_process'
import {randomInt} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join,dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {seal,verify,sha,print} from './spot.mjs'
import {passage} from './passage.mjs'
import {judgePassages} from './editorial.mjs'

const need=(ok,msg)=>{if(!ok)throw new TypeError(msg)}
const line=x=>typeof x==='string'&&!!x.trim()&&x.length<=1500
const distinct=a=>new Set(a).size===a.length
const get=path=>JSON.parse(readFileSync(path))
const save=(file,value)=>writeFileSync(file,print(value),{mode:0o600,flag:'wx'})
const digest=file=>sha(readFileSync(file))
const engine=join(dirname(fileURLToPath(import.meta.url)),'production.mjs')
const muted={ground:'#101010',paper:'#f6f6f6',accent:'#b5b5b5'}
const dir=p=>mkdirSync(p,{mode:0o700})

// Only source evidence is read at this stage. A taste profile can inform the
// proposals after this point. No words, footage or timings are manufactured.
export function outline(map,receipt,intent,story){
  verify(map,'cut');verify(receipt,'rough-cut');verify(intent,'intent')
  need(receipt.mapHash===map.hash&&receipt.sourceHash===map.sourceHash&&receipt.outputs['rough.mov']===intent.source&&
    map.format.frames===intent.format.frames&&map.format.rate.join()===intent.format.rate.join(),'Read this exact cut first')
  const {span,beats}=story
  need(story.schema===1&&Array.isArray(span)&&span.length===2&&Number.isSafeInteger(span[0])&&Number.isSafeInteger(span[1])&&
    span[0]>=0&&span[1]<=map.format.frames&&span[1]>span[0],'Select an interval in the source')
  for(const k of ['audience','takeaway','ambiguity','hook','setup','proof','payoff'])need(line(story[k]),'Describe '+k)
  const claims=intent.account.claims.filter(c=>c.span[0]<span[1]&&c.span[1]>span[0])
  need(claims.length&&!claims.some(c=>c.basis==='uncertain'),'Resolve the disputed passage first')
  need(Array.isArray(beats)&&beats.length>=3&&beats.length<=20,'Supply 3 to 20 handoffs')
  const cards=beats.map(({at,word,lead,why})=>{
    need(line(why),'Explain the purpose of each handoff')
    return {at,word,lead,lines:['A','B']}
  })
  const validation=passage({schema:1,id:'check',kind:'passage',mechanism:'type',style:muted,
    revision:1,span,focus:.5,panel:.56,cards},map)
  const clock=validation.scene.shots.map((s,i)=>({...beats[i],span:s.span}))
  return seal({schema:1,kind:'outline',intent:intent.hash,input:receipt.hash,map:map.hash,claims,story,clock})
}

export function proposals(map,story,assignment,direction){
  verify(map,'cut');verify(story,'outline');verify(assignment,'commission')
  need(assignment.intent===story.intent&&map.hash===story.map,'Changed assignment or source')
  const {choices,focus,panel,recommended,why,budgetMs,reserveMs}=direction
  need(direction.schema===1&&Number.isSafeInteger(budgetMs)&&Number.isSafeInteger(reserveMs)&&
    reserveMs>=1000&&budgetMs>reserveMs&&budgetMs<=3600000,'Set a local time limit with a reserve for the selected build')
  need(Array.isArray(choices)&&choices.length===3&&distinct(choices.map(c=>c.mechanism))&&
    choices.some(c=>c.mechanism===recommended)&&line(why),'Recommend one of three different mechanisms')
  need(distinct(choices.map(c=>c.argument))&&distinct(choices.map(c=>c.opening)),'Describe a different argument and opening for each study')
  const ideas=choices.map(c=>{
    const {mechanism,argument,opening,reject,lines,tags}=c
    need(!tags||Array.isArray(tags)&&tags.length===story.clock.length&&tags.every(t=>t===null||line(t)),'Supply one optional tag per beat')
    need([argument,opening,reject].every(line)&&Array.isArray(lines)&&lines.length===story.clock.length,
      'Explain the argument, opening, reason to pass and picture at every beat')
    const job={schema:1,kind:'passage',id:mechanism,mechanism,revision:1,panel,focus,style:muted,span:story.story.span,
      cards:story.clock.map(({at,word,lead},i)=>({at,word,lead,lines:lines[i],...(tags?.[i]?{tag:tags[i]}:{})}))}
    const plan=passage(job,map)
    return {mechanism,argument,opening,reject,job,plan:plan.hash}
  })
  const [start,end]=story.story.span
  const passages=story.claims.map(c=>({...c,span:[Math.max(c.span[0],start)-start,Math.min(c.span[1],end)-start]}))
  return seal({schema:1,kind:'proposals',outline:story.hash,commission:assignment.hash,source:story.input,
    passages,recommended,why,ideas,budgetMs,reserveMs,providerCents:0,hostCost:'unmetered'})
}

function run(bin,args,ms){
  need(Number.isFinite(ms)&&ms>=1,'Time limit reached. Keep completed studies and preserve the reserve.')
  return execFileSync(bin,args,{timeout:Math.floor(ms),stdio:['ignore','pipe','pipe']})
}
const draw=(args,ms)=>JSON.parse(run(process.execPath,[engine,...args],ms))
const elapsed=t=>Math.ceil(performance.now()-t)
function screen(cut,book,root){
  const t=performance.now(),left=()=>book.budgetMs-book.reserveMs-elapsed(t)
  const executable=digest(engine)
  dir(root);dir(join(root,'silent'))
  save(join(root,'proposals.json'),book)
  const order=[...book.ideas]
  for(let i=order.length-1;i>0;i--){
    const index=randomInt(i+1),tmp=order[i];order[i]=order[index];order[index]=tmp
  }
  const films=[]
  for(const [i,idea] of order.entries()){
    const label=String.fromCharCode(65+i),scene=join(root,label+'.json'),out=join(root,label)
    save(scene,idea.job)
    const start=performance.now()
    const result=draw(['draw',cut,scene,out],left())
    const renderMs=elapsed(start),film=get(join(out,'delivery.json'))
    verify(film,'drawing')
    need(film.engine===executable&&film.input===book.source&&film.hash===result.hash&&film.planHash===idea.plan,
      'Rendered a different study')
    const name=join(root,'silent',label+'.mp4')
    run('ffmpeg',['-nostdin','-v','error','-n','-protocol_whitelist','file','-f','mov','-i',join(out,'review.mp4'),
      '-map','0:v:0','-an','-map_metadata','-1','-c:v','copy','-movflags','+faststart',name],left())
    films.push({label,mechanism:idea.mechanism,delivery:film.hash,movie:film.outputs['review.mp4'],
      silent:digest(name),renderMs,elapsedMs:elapsed(start)})
  }
  need(left()>0,'Over time. Keep the original roll and leave the selection unbuilt.')
  const room=seal({schema:1,kind:'studies',book:book.hash,executable,films,spentMs:elapsed(t),reserveMs:book.reserveMs})
  save(join(root,'studies.json'),room)
  return {silent:join(root,'silent'),spentMs:room.spentMs,reserveMs:room.reserveMs}
}

// A fresh account of the screening is still required. The observations
// concern actual output, including what survived in the picture on mute.
export function selection(book,room,choice){
  verify(book,'proposals');verify(room,'studies')
  need(room.book===book.hash&&choice.schema===1&&choice.room===room.hash&&line(choice.reason)&&line(choice.protect),
    'Record the exact screening, choice and protected meaning')
  const film=room.films.find(f=>choice.label==='recommended'?f.mechanism===book.recommended:f.label===choice.label)
  need(film,'Select a screened film')
  const idea=book.ideas.find(i=>i.mechanism===film.mechanism)
  need(choice.movie===film.movie,'Locate the judgment in the screened movie')
  const check=judgePassages(book.passages,choice.observations)
  const job={...idea.job,revision:2,style:choice.style??idea.job.style}
  return seal({schema:1,kind:'study-pick',room:room.hash,reason:choice.reason,protect:choice.protect,check,
    label:film.label,delivery:film.delivery,job})
}
function develop(folder,choice,out){
  const book=get(join(folder,'proposals.json')),room=get(join(folder,'studies.json'))
  const pick=selection(book,room,choice)
  const source=join(folder,pick.label),review=get(join(source,'delivery.json'))
  verify(review,'drawing')
  const trial=book.ideas.find(i=>i.mechanism===pick.job.mechanism)
  need(review.input===book.source&&review.planHash===trial.plan,'Changed assignment or trial')
  const record=room.films.find(f=>f.label===pick.label)
  need(pick.delivery===review.hash&&review.engine===room.executable&&digest(engine)===room.executable&&
    digest(join(source,'review.mp4'))===record.movie&&digest(join(folder,'silent',pick.label+'.mp4'))===record.silent,
    'Study or renderer changed. Screen it again.')
  dir(out)
  save(join(out,'selection.json'),pick)
  if(pick.check.next!=='creator-review')return {status:'hold',notes:pick.check.notes}
  const start=performance.now()
  passage(pick.job,get(join(source,'input/map.json')))
  save(join(out,'scene.json'),pick.job)
  const result=draw(['redraw',source,join(out,'movie'),join(out,'scene.json')],room.reserveMs)
  const delivery=get(join(out,'movie','delivery.json'))
  verify(delivery,'drawing')
  need(delivery.input===review.input&&delivery.hash===result.hash&&delivery.engine===review.engine,'Wrong recorded source or tool')
  const complete=seal({schema:1,kind:'developed-study',pick:pick.hash,delivery:result.hash,buildMs:elapsed(start),
    providerCents:0,hostCost:'unmetered',approval:null})
  save(join(out,'result.json'),complete)
  return {...result,buildMs:complete.buildMs}
}

export const pitchUsage='outline cut intent.json story.json new.json | pitch cut outline.json commission.json directions.json new-folder | select-study room choice.json new-folder'
export function pitchCommand(cmd,args){
  const [root,a,b,c,d]=args
  if(cmd==='outline'&&args.length===4){
    const result=outline(get(join(root,'map.json')),get(join(root,'receipt.json')),get(a),get(b))
    save(c,result)
    return result.hash
  }
  if(cmd==='pitch'&&args.length===5){
    const map=get(join(root,'map.json')),story=get(a)
    const book=proposals(map,story,get(b),get(c))
    return screen(root,book,d)
  }
  if(cmd==='select-study'&&args.length===3)return develop(resolve(root),get(a),resolve(b))
  throw new TypeError(pitchUsage)
}
