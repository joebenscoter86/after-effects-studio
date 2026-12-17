// A supervised portable commission. The installed host supplies creative
// choices at explicit boundaries. Jobs cannot supply executable commands.
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {join,dirname,resolve} from 'node:path'
import {lstatSync,readFileSync,writeFileSync,copyFileSync,renameSync,readdirSync,
  existsSync,mkdirSync,unlinkSync,constants} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {isDeepStrictEqual as equal} from 'node:util'
import {sha,seal,verify,print} from './spot.mjs'

const need=(ok,m)=>{if(!ok)throw new TypeError(m)}
const save=(file,data)=>writeFileSync(file,typeof data==='string'?data:print(data),{flag:'wx',flush:true,mode:0o600})
const publish=(file,data)=>{
  const tmp=file+'.'+randomUUID()
  save(tmp,data)
  renameSync(tmp,file)
}
const small=(p,n)=>{
  const s=lstatSync(p)
  need(s.isFile()&&s.size<=n,'Expected a regular local file in scope')
  return readFileSync(p)
}
const digest=p=>sha(small(p,500e6))
const read=p=>JSON.parse(small(p,2e6))
const text=t=>typeof t==='string'&&t.trim()&&t.length<=8000
const token=t=>typeof t==='string'&&/^[a-z][a-z0-9-]{0,63}$/.test(t)
const exact=(o,s)=>o&&typeof o==='object'&&equal(Object.keys(o).sort(),s.split(' ').sort())
const installed=name=>fileURLToPath(new URL('./'+name+'.mjs',import.meta.url))
const build=()=>['desk','production'].map(k=>digest(installed(k)))
const order=['intake','direct','revise','judge']
const nonnegative=n=>Number.isSafeInteger(n)&&n>=0
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const path=(n,name='')=>join('attempt-'+n,'work',name)
function tree(root){
  need(lstatSync(root).isDirectory(),'Missing or linked work folder')
  const files={}
  function walk(dir){
    for(const name of readdirSync(join(root,dir)).sort()){
      const file=join(dir,name),p=join(root,file)
      if(lstatSync(p).isDirectory())walk(file)
      else files[file]=digest(p)
    }
  }
  walk('')
  return files
}
export function validateCommission(job){
  const l=job?.limits
  need(exact(job,'schema owner id brief source words requires limits')&&job.schema===1&&token(job.owner)&&token(job.id)&&
    text(job.brief)&&Array.isArray(job.words)&&job.words.length>0&&job.words.length<1500&&
    ['portable','after-effects','blender'].includes(job.requires)&&exact(job.source,'file sha256')&&
    typeof job.source.file==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9 _.-]{0,90}\.(?:mp4|mov)$/i.test(job.source.file)&&
    typeof job.source.sha256==='string'&&/^[a-f0-9]{64}$/.test(job.source.sha256),'Supply a named private job, short local recording, checked words and route')
  need(exact(l,'wallMs stageMs reviewMs attempts humanSeconds cents')&&Object.values(l).every(nonnegative)&&
    l.cents===0&&l.attempts>=1&&l.attempts<=16&&l.wallMs<=86400000&&l.stageMs>0&&l.stageMs<=3600000&&
    l.reviewMs>=l.stageMs&&l.reviewMs<l.wallMs&&l.humanSeconds<=86400,'Set a wall limit, stage limit, review reserve, attempts, rescue seconds and zero cents')
}
export function guard(l,elapsed,stage,attempts,human){
  need(nonnegative(elapsed),'Clock moved backwards')
  need(!['intake','direct'].includes(stage)||elapsed+l.stageMs<=l.wallMs-l.reviewMs,'Protect the review reserve')
  need(elapsed+l.stageMs<=l.wallMs,'Wall budget exhausted')
  need(attempts<l.attempts,'Attempt budget exhausted')
  need(nonnegative(human)&&human<=l.humanSeconds,'Human rescue limit exceeded')
}

// Each invocation has a separate process group. A stop kills this group's
// workers only. Never terminate a native host or an unrelated process.
export function bounded(script,args,deadline,cancelled){
  return new Promise((ok,fail)=>{
    const left=deadline-Date.now()
    if(left<=0||cancelled())return fail(Error('Time exhausted or cancelled before dispatch'))
    if(process.platform==='win32')return fail(Error('This bounded worker requires POSIX process groups'))
    const t=performance.now()
    const child=spawn(process.execPath,[script,...args],{detached:true,stdio:['ignore','ignore','pipe']})
    let reason='',detail=''
    child.stderr.on('data',b=>{detail=(detail+b.toString()).slice(-500)})
    const timer=setInterval(()=>{
      if(reason||!child.pid)return
      if(cancelled())reason='Cancelled during work'
      else if(Date.now()>=deadline||performance.now()-t>=left)reason='Stage ran out of time'
      if(reason)try{process.kill(-child.pid,'SIGKILL')}catch(e){if(e.code!=='ESRCH')reason+=' · inspect worker'}
    },25)
    child.once('error',e=>{clearInterval(timer);fail(e)})
    child.once('close',code=>{
      clearInterval(timer)
      if(reason||code!==0||Date.now()>deadline||performance.now()-t>left)
        fail(Error(reason||detail.trim()||'Local stage failed or ran out of time'))
      else ok()
    })
  })
}

function inventory(root,job){
  const file=name=>join(root,name)
  const attempts=readdirSync(root).filter(s=>/^attempt-\d+$/.test(s))
  const state={steps:[],attempts:attempts.length,humanSeconds:0,parent:job.hash}
  let last=job.started
  for(let i=1;i<=attempts.length;i++){
    const dir=file('attempt-'+i)
    need(lstatSync(dir).isDirectory(),'Nonconsecutive attempts or linked folder')
    const header=read(join(dir,'started.json'))
    verify(header,'dispatch')
    need(header.attempt===i&&header.parent===state.parent&&header.stage===order[state.steps.length]&&
      header.started>=last&&nonnegative(header.humanSeconds),'Stale dispatch or inconsistent clock')
    state.humanSeconds+=header.humanSeconds
    last=header.started
    const done=join(dir,'receipt.json')
    if(!existsSync(done)){
      need(existsSync(join(dir,'failed.json')),'Uncertain attempt. Inspect the partial folder before starting a new job.')
      const stop=read(join(dir,'failed.json'))
      verify(stop,'failed-stage')
      need(stop.dispatch===header.hash,'Changed failure record')
      state.parent=stop.hash
      state.finished=stop.finished
      state.stopped=stop.reason
      need(i===attempts.length,'Unexpected retry after failure')
      break
    }
    const receipt=read(done)
    verify(receipt,'work-stage')
    need(receipt.dispatch===header.hash&&receipt.finished>=last&&equal(tree(join(dir,'work')),receipt.files),
      'Changed receipt or output. Preserve this attempt.')
    last=receipt.finished
    state.steps.push({id:header.stage,attempt:i,ms:last-header.started,work:receipt.work,hash:receipt.hash,...receipt.result})
    state.parent=receipt.hash
  }
  need(Date.now()>=last,'Clock moved backwards')
  if(state.steps.length===order.length)state.finished=last
  return state
}

async function perform(root,plan,state,action,run){
  const stage=order[state.steps.length],folder=join(root,path(state.attempts+1))
  const at=n=>join(folder,n),prev=(i,n)=>join(root,path(state.steps[i].attempt,n))
  const {job}=plan
  const desk=(...args)=>run('desk',...args),produce=(...args)=>run('production',...args)
  save(at('action.json'),action)
  if(stage==='intake'){
    need(job.requires==='portable','Required '+job.requires+' authoring is unavailable in this worker. No flattening.')
    const src=join(plan.directory,job.source.file)
    need(existsSync(src),'Missing recording '+job.source.file)
    need(digest(src)===job.source.sha256,'Changed source recording')
    copyFileSync(src,at('raw.mov'),constants.COPYFILE_EXCL)
    need(digest(at('raw.mov'))===job.source.sha256,'Source changed during intake')
    save(at('source.json'),{schema:1,assets:[{id:'take',file:'raw.mov',role:'take',words:job.words}]})
    await produce('ingest',at('source.json'),at('lock.json'))
    const lock=read(at('lock.json'))
    verify(lock,'sources')
    need(lock.assets[0].frames<=1800&&lock.format.rate[1]===1,'Use a short whole fps recording')
    await desk('cadence',at('raw.mov'),String(lock.assets[0].frames),at('cadence.json'))
    const cadence=read(at('cadence.json'))
    verify(cadence,'source-cadence')
    need(cadence.source===job.source.sha256,'Wrong source timing record')
    return {source:lock.hash,frames:lock.assets[0].frames,route:job.requires,inspect:cadence.inspect}
  }
  const a=action.data
  if(stage==='direct'){
    const spans=state.steps[0].inspect
    if(spans.length)need(Array.isArray(a?.timing)&&a.timing.length===spans.length&&a.timing.every((v,i)=>
      equal(v?.span,spans[i])&&text(v.note)),'Inspect and record each source hold before directing')
    need(exact(a,'options chosen reason scene clips'+(spans.length?' timing':''))&&Array.isArray(a.options)&&a.options.length>=2&&
      a.options.length<=5&&a.options.every(text)&&new Set(a.options).size===a.options.length&&
      a.options.includes(a.chosen)&&text(a.reason)&&a.scene?.kind==='passage','Record competing ideas, selection, reasoning, cut and new art')
    save(at('edit.json'),{schema:1,sourceHash:state.steps[0].source,clips:a.clips})
    save(at('art.json'),a.scene)
    await produce('cut',prev(0,'lock.json'),prev(0,''),at('edit.json'),at('take'))
    const map=read(at('take/map.json'))
    need(equal(a.scene.span,[0,map.format.frames]),'Account for the complete selected cut')
    await produce('draw',at('take'),at('art.json'),at('film'))
    await desk('mute',at('film/review.mp4'),at('silent.mp4'))
    return {decision:a.chosen,why:a.reason,timing:a.timing??[],frames:map.format.frames,film:path(state.attempts+1,'film/review.mp4')}
  }
  const original=prev(1,'film')
  if(stage==='revise'){
    need(exact(a,'viewer method silent heard issue prediction frame edit')&&['agent','person'].includes(a.viewer)&&
      ['method','silent','heard','issue','prediction'].every(n=>text(a[n]))&&nonnegative(a.frame),
      'Save an independent account, weakest frame, proposed test and one edit')
    const first=read(join(original,'delivery.json')),shots=read(join(original,'plan.json')).scene.shots
    const shot=shots.find(s=>s.id===a.edit?.shot)
    need(shot&&a.frame>=shot.span[0]&&a.frame<shot.span[1]&&a.edit.field!=='lead','Choose one card at the observed frame and preserve timing')
    save(at('viewer.json'),{viewer:a.viewer,method:a.method,silent:a.silent})
    await desk('first',join(original,'review.mp4'),prev(1,'silent.mp4'),at('viewer.json'),at('first.json'))
    const [l,r]=shot.span
    save(at('request.json'),{schema:1,branch:'response',intent:a.issue,base:first.hash,observed:first.hash,
      edits:[a.edit],locks:[[0,l],[r,first.format.frames]].filter(([u,v])=>u<v)})
    await desk('impact',original,original,at('request.json'),at('forecast.json'))
    await desk('revise',original,original,at('forecast.json'),at('branch'))
    const change=read(at('branch/receipt.json'))
    verify(change,'branch-receipt')
    need(!change.observed.sound.length&&!change.observed.cues.length&&change.observed.picture.length,'Recheck changed pictures and fixed sound')
    save(at('pairs.json'),[{original:join(original,'review.mp4'),revision:at('branch/movie/review.mp4'),question:a.prediction}])
    await desk('compare',at('pairs.json'),at('screen'))
    return {decision:a.issue,protected:change.locked,changed:change.observed.picture,
      film:path(state.attempts+1,'branch/movie/review.mp4'),blind:path(state.attempts+1,'screen/blind/index.html'),
      ballot:read(at('screen/key.json')).ballot}
  }
  need(exact(a,'answers judgment')&&text(a.judgment),'Keep the blind accounts, vote and remaining limitations')
  save(at('answers.json'),a.answers)
  await desk('choose',prev(2,'screen'),at('answers.json'),at('choice.json'))
  const result=read(at('choice.json')).results[0]
  const revised=result.next==='creator-review'
  const audits=[]
  for(const [id,dir] of [['original',original],['revision',prev(2,'branch/movie')]]){
    const receipt=read(join(dir,'delivery.json')),f=receipt.format
    const check={schema:1,id,basis:'Full master comparison. See the independent account for meaning.',
      reference:receipt.outputs['master.mov'],export:receipt.outputs['review.mp4'],mode:'distribution',
      width:f.width,height:f.height,rate:f.rate,frames:f.frames,channels:2,alpha:false,native:false,checks:[]}
    save(at(id+'.json'),check)
    await desk('examine',at(id+'.json'),join(dir,'master.mov'),join(dir,'review.mp4'),at(id+'-audit.json'))
    await desk('check-export',at(id+'.json'),join(dir,'review.mp4'),at(id+'-audit.json'))
    audits.push(read(at(id+'-audit.json')).hash)
  }
  return {decision:result.next,why:a.judgment,audits,view:state.steps[revised?2:1].film,approval:null}
}

function show(root,plan,state,status,reason){
  const elapsedMs=(state.finished??Date.now())-plan.started
  const steps=state.steps
  const report={schema:1,id:plan.job.id,owner:plan.job.owner,started:plan.started,status,reason,
    ...state,next:order[steps.length]??null,elapsedMs,limits:plan.job.limits,build:plan.build,localCents:0,hostCost:null}
  const link=(p,label)=>p?'<a href="'+escape(p)+'">'+label+'</a>':''
  const list=steps.map(s=>'<li><b>'+s.id+'</b> · '+s.ms+' ms<p>'+escape(s.decision??'Source locked')+'</p>'+
    escape(s.why??'')+(s.inspect?.length?'<p>Check source frames '+escape(s.inspect.map(([a,b])=>a+'–'+(b-1)).join(', '))+'</p>':'')+
    (s.timing??[]).map(v=>'<p>'+escape(v.note)+'</p>').join('')+link(s.film,'Watch')+link(s.blind,'Compare')+link(s.view,'Review selection')+
    link('attempt-'+s.attempt+'/receipt.json','Receipt')+'</li>').join('')
  publish(join(root,'morning.json'),report)
  publish(join(root,'index.html'),'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<title>Comp Room · Private production</title><style>body{background:#122222;color:#fff4d6;font:17px/1.45 system-ui;margin:6vh auto;padding:24px;max-width:41em;overflow-wrap:anywhere}h1{font:48px Georgia}li{border-top:1px solid #547367;padding:20px}a{display:inline-block;color:#e6c17e;padding:12px 20px 0 0}</style>'+
    '<header>COMP ROOM　 /　 '+escape(report.id)+'</header><h1>'+escape(status)+'</h1><p>'+escape(reason)+'</p>'+
    '<ol>'+list+'</ol>'+Math.round(elapsedMs/1000)+' seconds elapsed · '+state.humanSeconds+' seconds of reported human work · $0 local calls · Host use unmetered<br>'+
    link('morning.json','Full journal')+'<p>Private production. Show a new viewer only the blind copies.</p>')
  return report
}
export async function supervise(op,root,input){
  root=resolve(root)
  const at=name=>join(root,name)
  if(op==='begin'){
    const job=read(input)
    validateCommission(job)
    mkdirSync(root,{mode:0o700})
    save(at('plan.json'),seal({schema:1,kind:'commission-journal',job,started:Date.now(),nonce:randomUUID(),
      directory:dirname(resolve(input)),build:build()}))
  }
  need(lstatSync(root).isDirectory(),'Choose the actual private job directory')
  const plan=read(at('plan.json'))
  verify(plan,'commission-journal')
  const {job}=plan
  validateCommission(job)
  if(op==='cancel'){
    save(at('cancel.json'),{job:plan.hash,at:Date.now()})
    return {status:'cancel requested',id:job.id}
  }
  need(['begin','advance','status'].includes(op),'Unknown job command')
  const pinned=equal(build(),plan.build)
  need(pinned||op==='status','Package changed. Preserve this job and begin separately.')
  const lock=at('active.json')
  save(lock,{pid:process.pid,started:Date.now(),job:plan.hash})
  const cancelled=()=>existsSync(at('cancel.json'))
  let state={steps:[],attempts:0,humanSeconds:0,parent:plan.hash},attempt,header
  const work=[]
  const report=(s,r)=>show(root,plan,state,s,r)
  try{
    state=inventory(root,plan)
    if(!pinned)state.packageNote='Inspected prior package receipts only. Start a new job to use this package.'
    const stage=order[state.steps.length],l=job.limits
    if(state.stopped)return report(cancelled()?'cancelled':'stopped',state.stopped)
    if(!stage)return report('review','Both cuts checked. Inspect the choice and its limitations.')
    if(cancelled())return report('cancelled','Keep the previous cut. No further dispatch.')
    if(!pinned)return report('stopped',state.packageNote)
    if(op==='status'){
      guard(l,Date.now()-plan.started,stage,state.attempts,state.humanSeconds)
      return report('paused','Waiting for '+stage)
    }
    const action=op==='begin'?{owner:job.owner,parent:plan.hash,stage:'intake',humanSeconds:0,data:{}}:read(input)
    need(exact(action,'owner parent stage humanSeconds data')&&action.owner===job.owner&&action.parent===state.parent&&
      action.stage===stage&&nonnegative(action.humanSeconds),'Use the current owner, parent receipt, stage and human seconds')
    const started=Date.now(),human=state.humanSeconds+action.humanSeconds
    guard(l,started-plan.started,stage,state.attempts,human)
    const i=state.attempts+1
    const deadline=started+l.stageMs
    header=seal({schema:1,kind:'dispatch',attempt:i,stage,started,parent:state.parent,humanSeconds:action.humanSeconds})
    const dir=at('attempt-'+i)
    mkdirSync(dir,{mode:0o700})
    save(join(dir,'started.json'),header)
    attempt=dir
    mkdirSync(join(dir,'work'),{mode:0o700})
    const run=async(script,command,...args)=>{
      const t=Date.now()
      try{await bounded(installed(script),[command,...args],deadline,cancelled)}
      finally{work.push({script,command,ms:Date.now()-t})}
    }
    show(root,plan,{...state,attempts:i,humanSeconds:human},'working','Running '+stage)
    const result=await perform(root,plan,state,action,run)
    const files=tree(join(dir,'work'))
    for(const s of state.steps){
      const done=read(at('attempt-'+s.attempt+'/receipt.json'))
      verify(done,'work-stage')
      need(done.hash===s.hash&&equal(done.files,tree(at(path(s.attempt)))),'Earlier deliverable changed during work')
    }
    const finished=Date.now()
    need(!cancelled()&&finished>=started&&finished<=deadline,'Cancelled or stage deadline passed')
    const receipt=seal({schema:1,kind:'work-stage',dispatch:header.hash,finished,files,result,work})
    save(join(dir,'receipt.json'),receipt)
    attempt=null
    state.steps.push({id:stage,attempt:i,ms:finished-started,work,hash:receipt.hash,...result})
    state.attempts=i;state.humanSeconds=human;state.parent=receipt.hash
    if(stage==='judge')state.finished=finished
    return stage==='judge'?report('review','Both cuts checked. Inspect the choice and its limitations.'):
      report('paused','Safe boundary. Next step is '+order[state.steps.length])
  }catch(e){
    if(attempt){
      state.attempts++;state.humanSeconds+=header.humanSeconds
      const failure=seal({schema:1,kind:'failed-stage',dispatch:header.hash,finished:Date.now(),work,reason:e.message})
      save(join(attempt,'failed.json'),failure)
      state.finished=failure.finished
      state.parent=failure.hash
    }
    return report(cancelled()?'cancelled':'stopped',e.message)
  }finally{unlinkSync(lock)}
}
