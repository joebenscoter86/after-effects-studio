// Cooperative, single-controller journal. Only the winning "sent" transition
// can hand the controller a dispatch. This module never calls AE or a provider.
import {createHash,randomUUID} from 'node:crypto'
import {createReadStream} from 'node:fs'
import {lstat,readFile,readdir,realpath} from 'node:fs/promises'
import {dirname,join,resolve,basename} from 'node:path'

const hash = data => createHash('sha256').update(JSON.stringify(data)).digest('hex')
const seal = data => ({...data,hash:hash(data)})
const int = (x,min=0) => Number.isSafeInteger(x) && x>=min
const label = x => typeof x==='string' && x.trim()===x && x && x.length<=1024 && !/[\u0000-\u001f]/.test(x)
const leaf = x => label(x) && !/[\\/:]/.test(x) && !x.startsWith('.')
function check(ok,reason,exitCode=2) {
  if (!ok) throw Object.assign(new Error(reason),{exitCode})
}
function exact(obj,keys) {
  check(obj && typeof obj==='object' && !Array.isArray(obj) && Object.keys(obj).every(k=>keys.includes(k)),
    'Unexpected fields in local run data.')
}

async function fingerprint(root,file) {
  check(leaf(file),'Use a local filename.')
  const path=join(root,file)
  const stat=await lstat(path).catch(()=>null)
  check(stat?.isFile() && stat.size>0,'Missing, linked or empty media or artifact: '+file,3)
  const sum=createHash('sha256')
  for await (const chunk of createReadStream(path)) sum.update(chunk)
  return {file,bytes:stat.size,sha256:sum.digest('hex')}
}

async function vacant(root,file) {
  try { await lstat(join(root,file)) }
  catch (error) { if (error.code==='ENOENT') return; throw error }
  check(false,'Output already exists: '+file,3)
}

export async function begin(job,source,out) {
  exact(job,['schema','owner','controller','build','project','approved','limits','inputs','playable','steps'])
  const {schema,owner,controller,build,project,limits,inputs,steps,approved,playable}=job
  check(schema===1 && [owner,controller,build,project].every(label) && typeof approved==='boolean',
    'Supply schema 1, owner, controller, build, exact project identity and approval state.')
  exact(limits,['cents','ms','attempts'])
  check(int(limits.cents) && int(limits.ms,1) && int(limits.attempts,1),'Invalid cost, wall time or attempt limit.')
  check(Array.isArray(inputs) && inputs.length>0 && inputs.every(leaf) && new Set(inputs).size===inputs.length &&
    (playable===undefined || inputs.includes(playable)), 'Name distinct local inputs including any prior playable.')
  check(Array.isArray(steps) && steps.length && steps.length<=500,'Supply 1 to 500 operations.')
  const root=await realpath(dirname(resolve(source))), files=new Set(inputs), ids=new Set()
  const directory=join(await realpath(dirname(resolve(out))),basename(out))
  for (const step of steps) {
    exact(step,['id','before','after','ms','cents','group','output','playable'])
    check([step.id,step.before,step.after].every(label) && step.before!==step.after &&
      !ids.has(step.id) && int(step.ms,1) && int(step.cents) && (step.group===undefined || label(step.group)),
      'Each operation needs a unique ID, distinct before/after states and integer upper bounds.')
    ids.add(step.id)
    if (step.output!==undefined) {
      check(leaf(step.output) && !files.has(step.output) && join(root,step.output)!==directory,'Unsafe or reused output name.')
      await vacant(root,step.output)
      files.add(step.output)
    }
    check(step.playable===undefined || (typeof step.playable==='boolean' && step.output),'Playable steps require an output.')
  }
  const media=[]
  for (const file of inputs) media.push(await fingerprint(root,file))
  return seal({schema:1,run:randomUUID(),root,directory,started:Date.now(),job,media})
}

async function unseal(file) {
  let record
  try {
    if ((await lstat(file)).isFile()) record=JSON.parse(await readFile(file,'utf8'))
  } catch {}
  check(record && typeof record==='object','Unreadable journal. Inspect before recovery.',3)
  const {hash:digest,...data}=record
  check(digest===hash(data),'Journal digest changed. Inspect before recovery.',3)
  return record
}

function operation(run,index) {
  return hash([run.hash,index,run.job.steps[index].id])
}

async function history(file) {
  const run=await unseal(file)
  check(basename(file)==='run.json' && await realpath(dirname(file))===run.directory,
    'Wrong run directory.',3)
  const names=(await readdir(run.directory)).filter(n=>/^\d+\.json$/.test(n)).sort()
  let last=run, index=0, phase='planned', reserved=0, attempts=0, stopped
  let playable=run.job.playable
  const media=[...run.media], receipts=[], timings=new Map()
  for (const [i,n] of names.entries()) {
    const record=await unseal(join(run.directory,n)), step=run.job.steps[index]
    check(n===filename(i+1) && step && record.op===operation(run,index) && record.parent===last.hash &&
      record.at>=(last.at??run.started) &&
      ((phase==='planned' && record.phase==='sent') ||
       (phase==='sent' && ['observed','unresolved'].includes(record.phase)) ||
       (phase==='observed' && ['verified','unresolved'].includes(record.phase))),
      'Broken run sequence. Inspect before recovery.',3)
    last=record
    phase=record.phase
    if (phase==='sent') {
      attempts++
      reserved+=step.cents
    } else if (phase==='verified') {
      if (record.artifact) media.push(record.artifact)
      if (step.playable) playable=record.artifact.file
      receipts.push({step:step.id,op:record.op,receipt:n,hash:record.hash})
      if (step.group) {
        const times=timings.get(step.group)??[]
        times.push(record.ms)
        timings.set(step.group,times)
        if (times.length>=3 && times.slice(-2).every(t=>t>times[0]*2))
          stopped='Two successive builds took over twice the first duration in '+step.group+'. Reduce and inspect.'
      }
      index++
      phase='planned'
    }
  }
  return {run,last,step:run.job.steps[index],index,phase,reserved,attempts,receipts,media,playable,stopped,seq:names.length}
}
const filename = n=>String(n).padStart(6,'0')+'.json'

async function status(h) {
  const {run,last,step,index,phase,reserved,attempts,receipts,media,playable,stopped}=h
  const {limits}=run.job
  const result={schema:1,run:run.run,op:step?operation(run,index):null,step:step?.id??null,
    phase:step?phase:'complete',reservedCents:reserved,attempts,receipts,playable:playable??null,dispatch:false}
  const stop=reason=>({...result,next:'stop',reason})
  if (phase==='unresolved') return stop(last.reason)
  try {
    for (const input of media) {
      const found=await fingerprint(run.root,input.file)
      if (found.sha256!==input.sha256) return stop('Changed input or artifact: '+input.file)
    }
    if (phase==='observed' && last.artifact) {
      const found=await fingerprint(run.root,last.artifact.file)
      if (found.sha256!==last.artifact.sha256) return stop('Output changed after observation. Inspect before recovery.')
    }
    if (phase==='sent') return {...result,next:'inspect',reason:'Possible write. Inspect the live result. Never resend.'}
    if (phase==='observed') return {...result,next:'verify',reason:'Verify observed state again. Do not dispatch.'}
    if (stopped) return stop(stopped)
    if (!step) return {...result,next:'done'}
    if (!run.job.approved) return stop('Approval is missing.')
    if (step.output) await vacant(run.root,step.output)
    if (attempts>=limits.attempts) return stop('Attempt cap reached.')
    if (reserved+step.cents>Math.floor(limits.cents*.75)) return stop('Cost cap including the review reserve.')
    const now=Date.now()
    if (now<(last.at??run.started) || now-run.started+step.ms>Math.floor(limits.ms*.75))
      return stop('Clock changed or insufficient wall time including the review reserve.')
  } catch (error) { return stop(error.message) }
  return {...result,next:'preflight',reason:'Inspect exact project, inputs, permission and preconditions before dispatch.'}
}

export async function resume(file) {
  return status(await history(file))
}

export async function checkpoint(file,event,publish) {
  const h=await history(file), {run,step,last,phase,seq}=h
  const {job}=run
  exact(event,['op','phase','project','owner','controller','build','state','ms','reason'])
  check(step && event.op===operation(run,h.index),'Stale or completed operation. Resume first.',3)
  check(['owner','build','controller','project'].every(k=>event[k]===job[k]),
    'Project, owner, build or controller changed. Inspect before recovery.',3)
  const next=event.phase, unresolved=next==='unresolved'
  check((phase==='planned' && next==='sent') || (phase==='sent' && (next==='observed'||unresolved)) ||
    (phase==='observed' && (next==='verified'||unresolved)), 'Transition refused. Resume and inspect. Do not retry a write.',3)
  const record={op:event.op,phase:next,parent:last.hash}
  if (unresolved) {
    check(label(event.reason),'Describe the uncertain result.')
    record.reason=event.reason
  } else {
    check(event.state===(next==='sent'?step.before:step.after),
      'Live state does not match. Stop and inspect. Mark an ambiguous write unresolved.',3)
    const view=await status(h)
    check(view.next!=='stop',view.reason,3)
    record.state=event.state
    if (next==='observed') {
      check(int(event.ms,1),'Report measured elapsed milliseconds.')
      record.ms=event.ms
      if (step.output) record.artifact=await fingerprint(run.root,step.output)
    }
    if (next==='verified') {
      record.ms=last.ms
      if (last.artifact) record.artifact=last.artifact
    }
  }
  record.at=Date.now()
  check(record.at>=(last.at??run.started),'Clock moved backwards. Inspect before recovery.',3)
  const name=filename(seq+1)
  // Publish at the same sequence number for competing transitions. Atomic
  // no-replace publication must finish before the one-shot dispatch is returned.
  await publish(join(run.directory,name),JSON.stringify(seal(record),null,2)+'\n')
  return {op:event.op,phase:next,record:name,dispatch:next==='sent'}
}
