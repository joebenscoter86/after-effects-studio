// Offline creator review. No account discovery, network or native editor calls.
import {lstatSync,readFileSync,writeFileSync,unlinkSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
import {references} from './standard.mjs'
import {fileURLToPath} from 'node:url'
import {print,verify} from './spot.mjs'
import {recordTaste,weigh,guidance,predict,scoreTrial} from './taste-ledger.mjs'
import {screen,theatre} from './blind-screen.mjs'
import {mount,resolveSession,inspectDesk,trace} from './workbench.mjs'
import {explore} from './responses.mjs'
import {impact,revise} from './branch.mjs'
import {examine,validateReview} from './export-review.mjs'
import {silentCopy,firstRead,remedy,repair,compareCuts,resolveCuts} from './critic.mjs'
import {supervise} from './supervise.mjs'
import {readTotals,tally} from './tally.mjs'
import {paper} from './paper.mjs'
import {strokes} from './strokes.mjs'
import {readback} from './readback.mjs'
import {examineTarget} from './target.mjs'
import {cadence} from './cadence.mjs'

const need=(v,m)=>{if(!v)throw new TypeError(m)}
const read=path=>{
  const stat=lstatSync(path)
  need(stat.isFile()&&stat.size<=2e6,'Choose a small regular JSON file')
  try{return JSON.parse(readFileSync(path))}
  catch{throw Error('Cannot read private JSON file')}
}
const save=(p,value)=>writeFileSync(p,typeof value==='string'?value:print(value),{flag:'wx',mode:0o600})
const usage='desk.mjs references examples.json new-folder | record events.json new-history.json [previous.json] | weigh options.json new.json [history.json] | guide options.json history.json new-profile.json | predict trial.json new-key.json [history.json] | screen key.json films new.html | theatre key.json films new-folder | score key.json answers.json new.json | forget history.json HASH --confirm-remove'
const boardUsage='mount brief.json new-folder | session desk.json decisions.json new.json | trace old-desk.json decisions.json new-desk.json cut new.json | explore plan.json new-folder'
export function main([op,...a]){
  if(op==='reject'&&a.length===2)return import('./journey.mjs').then(({reject})=>reject(a[0],read(a[1])))
  if(op==='decision'&&a.length===4)return import('./journey.mjs').then(({decision})=>decision(a[0],a[1],read(a[2]),a[3]))
  if(op==='challenge'&&a.length===4)return import('./journey.mjs').then(({challenge})=>challenge(a[0],a[1],read(a[2]),a[3]))
  if(op==='notes')return import('./journey.mjs').then(({notebook})=>notebook(a))
  let record,out
  const [x,y,z]=a
  if((['begin','advance'].includes(op)&&a.length===2)||(['status','cancel'].includes(op)&&a.length===1)){
    return supervise(op,x,y).then(report=>{
      if(['stopped','cancelled'].includes(report.status))process.exitCode=3
      return print({id:report.id,status:report.status,reason:report.reason,parent:report.parent,next:report.next})
    })
  }
  if(op==='job-help')return 'begin new-folder job.json | advance folder action.json | status folder | cancel folder | cadence source.mov frames new.json'
  if(op==='cadence'&&a.length===3){
    const result=cadence(x,Number(y))
    save(z,result)
    return print({hash:result.hash,frames:result.frames,inspect:result.inspect,edges:result.edges})
  }
  if(op==='references'&&a.length===2)return references(read(x),dirname(resolve(x)),y)
  if(['record','predict','weigh'].includes(op)&&[2,3].includes(a.length)){
    const fn={record:recordTaste,predict,weigh}[op]
    record=fn(read(x),z?read(z):undefined,Date.now(),dirname(resolve(x)))
    out=y
  }else if(a.length===3&&op==='forget'){
    const log=read(x)
    verify(log,'creator-history')
    need(log.hash===y&&z==='--confirm-remove','Identify and confirm just this private history')
    unlinkSync(x)
    return 'Removed that local history file. Other versions, reports and exports remain separate.'
  }else if(a.length===3&&op==='theatre'){
    theatre(read(x),y,z)
    return 'Open index.html in the new offline screening folder'
  }else if(a.length===3&&op==='screen'){
    save(z,screen(read(x),y))
    return 'Saved private offline screening'
  }else if(a.length===3&&['guide','score'].includes(op)){
    record=(op==='guide'?guidance:scoreTrial)(read(x),read(y))
    out=z
  }else if(a.length===2&&op==='mount')return mount(x,y)
  else if(a.length===2&&op==='explore')return explore(read(x),y)
  else if(a.length===3&&op==='session'){
    record=resolveSession(inspectDesk(x),read(y))
    out=z
  }else if(a.length===5&&op==='trace'){
    record=trace(inspectDesk(x),read(y),inspectDesk(z),a[3])
    out=a[4]
  }else if(a.length===2&&op==='mute')return silentCopy(x,y)
  else if(a.length===4&&op==='first'){
    record=firstRead(x,y,read(z));out=a[3]
  }else if(a.length===4&&op==='remedy'){
    record=remedy(x,read(y),read(z));out=a[3]
    save(out,record)
    return print({state:record.state,reason:record.reason,edit:record.match?.edit,hash:record.hash})
  }else if(a.length===4&&['repair','revisit'].includes(op)){
    record=repair(x,read(y),z,op==='revisit')
    if(record.state!=='blind-comparison')process.exitCode=2
    save(a[3],record)
    return print({state:record.state,span:record.span,lines:record.lines,hash:record.hash})
  }else if(a.length===2&&op==='compare')return compareCuts(read(x),y)
  else if(a.length===3&&op==='choose'){
    record=resolveCuts(x,read(y));out=z
  }else if(a.length===4&&op==='impact'){
    record=impact(x,y,read(z));out=a[3]
    save(out,record)
    return print({hash:record.hash,state:record.state,conflicts:record.conflicts,delta:record.delta})
  }else if(a.length===4&&['revise','inspect'].includes(op)){
    const status=revise(x,y,read(z),a[3],op==='inspect')
    if(status.state!=='verified')process.exitCode=2
    return print(status)
  }else if(op==='totals'&&a.length===3){
    const report=readTotals(read(x),y)
    save(z,report)
    return print({source:report.source,total:report.total,selected:report.selected,groups:report.groups,hash:report.hash})
  }else if((op==='follow'&&a.length===3)||(op==='locate'&&a.length>=4)||(op==='crossing'&&a.length===5)){
    return import('./journey.mjs').then(({follow,locate,crossing})=>
      op==='crossing'?crossing(read(x),y,z,a[3]):op==='follow'?follow(read(x),y):locate(read(x),y,a.slice(2,-1))
    ).then(r=>{
      save(a.at(-1),r)
      if(r.state!=='matched')process.exitCode=2
      return print({state:r.state,checked:r.checked,issues:r.issues.length,hash:r.hash})
    })
  }else if((a.length===4&&op==='readback')||(a.length===5&&['strokes','paper','tally'].includes(op))){
    const run=op==='readback'?readback:op==='paper'?paper:op==='tally'?tally:strokes
    return run(read(x),y,z,a[3]).then(r=>{
      save(a.at(-1),r)
      if(r.state!=='matched')process.exitCode=2
      return print({state:r.state,checked:r.checked,issues:r.issues.length,hash:r.hash})
    })
  }else if(a.length===5&&op==='target'){
    return examineTarget(read(x),y,z,a[3]).then(r=>{
      save(a[4],r)
      if(r.state!=='matched')process.exitCode=2
      return print({state:r.state,contact:r.contact,onset:r.onset,issues:r.issues.length,hash:r.hash})
    })
  }else if([4,5].includes(a.length)&&op==='examine'){
    return examine(read(x),y,z,a[4]?read(a[4]):undefined).then(r=>{
      save(a[3],r)
      if(r.state!=='matched')process.exitCode=2
      return print({state:r.state,frames:r.frames,issues:r.issues.length,unknown:r.unknown.length,hash:r.hash,ms:r.ms})
    })
  }else if(a.length===3&&op==='check-export')return validateReview(read(z),y,read(x))
  else if(op==='--help')return usage+' | notes open|check|plan|render|choose (see notes --help)'+' | '+boardUsage+' | impact base artist request.json new.json | revise|inspect base artist plan.json branch-folder | examine plan.json reference.mov export.mp4 new.json [observations.json] | crossing plan.json film.mp4 backing.mov masks.mov new.json | follow plan.json film.mp4 new.json | locate plan.json film.mp4 cue.wav [...cue.wav] new.json | totals rule.json data.csv new.json | tally plan.json data.csv film.mp4 backing.mov new.json | paper plan.json film.mp4 backing.mov masks.mov new.json | strokes plan.json export.mp4 transcript.json type.mov new.json | readback plan.json export.mp4 transcript.json new.json | target plan.json export.mp4 before.png after.png new.json | check-export plan.json export.mp4 report.json | challenge first.mp4 alternative.mp4 shot.json new-folder | reject comparison-folder reasons.json | decision comparison-folder export.mp4 choice.json new-folder | mute film.mp4 silent.mp4 | first film.mp4 silent.mp4 account.json new.json | remedy original first.json review.json trial.json | repair|revisit original trial.json branch result.json | compare pairs.json screening | choose screening answers.json new.json'
  else throw Error(usage+' | job-help')
  save(out,record)
  return record.hash??'Saved local decision'
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{console.log(await main(process.argv.slice(2)))}
  catch(error){console.error(error.message);process.exitCode=1}
}
