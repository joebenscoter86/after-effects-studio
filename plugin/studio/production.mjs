// A fixed, local pipeline. No shell commands, URLs or AE writes from a job.
// Interrupt a local attempt anywhere. Only a sealed receipt promotes its outputs.
import {createHash,randomUUID} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,readdirSync,lstatSync,realpathSync,mkdirSync,renameSync,
  existsSync,linkSync,unlinkSync,openSync,closeSync,readSync,copyFileSync,constants} from 'node:fs'
import {dirname,join,resolve,relative} from 'node:path'
import {fileURLToPath} from 'node:url'
import {readPcm16,writePcm16} from './wav.mjs'
import {screening} from './screening.mjs'
import {booth} from './booth.mjs'
import {score} from './score.mjs'
import {ingest,cut} from './cut.mjs'
import {pace} from './pace.mjs'
import {draw,tools} from './draw.mjs'
import {inventory as capabilities,route} from './routes.mjs'

const here=fileURLToPath(import.meta.url),script=name=>join(dirname(here),name+'.mjs')
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const check=(v,reason)=>{if(!v)throw Error(reason)}
const sha=x=>createHash('sha256').update(x).digest('hex')
const text=x=>JSON.stringify(x,null,2)+'\n'
const integer=(n,max)=>Number.isSafeInteger(n)&&n>0&&n<=max
function keys(value,allowed){
  check(value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(k=>allowed.includes(k)),'Unexpected job fields.')
}
function digest(file){
  const s=lstatSync(file)
  check(s.isFile()&&s.size>0,'Expected an ordinary, nonempty file at '+file)
  const fd=openSync(file,'r'),block=Buffer.allocUnsafe(1024*1024),h=createHash('sha256')
  try{for(let n;(n=readSync(fd,block))>0;)h.update(block.subarray(0,n))}finally{closeSync(fd)}
  return h.digest('hex')
}
const inventory=paths=>Object.fromEntries([...new Set(paths)].map(p=>[p,digest(p)]))
function tree(dir){
  return readdirSync(dir).sort().flatMap(k=>{
    const p=join(dir,k)
    return lstatSync(p).isDirectory()?tree(p):[p]
  })
}
function save(path,value,replace=false){
  const temp=path+'.'+randomUUID()
  writeFileSync(temp,typeof value==='string'?value:text(value),{flag:'wx',flush:true,mode:0o600})
  if(replace)renameSync(temp,path)
  else{try{linkSync(temp,path)}finally{unlinkSync(temp)}}
}
function summary(root,job,state){
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const links=Object.entries(state.links).map(([k,file])=>'<a href="'+relative(root,file).split(/[\\/]/).map(encodeURIComponent).join('/')+'">'+esc(k)+'</a>').join('')
  const rows=state.steps.map(s=>'<li>'+esc(s.id)+' <small>'+s.ms+' ms</small></li>').join('')
  save(join(root,'morning.json'),state,true)
  save(join(root,'index.html'),'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Comp Room</title><style>body{background:#151716;color:#f5f0e6;font:18px/1.5 system-ui;max-width:42em;margin:6vh auto;padding:20px}h1{font:3em Georgia}b,small{color:#b7c8bd}a{color:#c0edca;display:inline-block;margin:0 20px 14px 0}li{border-top:1px solid #3b413c;padding:7px}small{float:right}p{overflow-wrap:anywhere}</style><b>COMP ROOM &nbsp; / &nbsp; '+esc(job.id)+'</b><h1>'+esc(state.status)+'</h1><p>'+esc(state.reason)+'</p>'+links+'<ol>'+rows+'</ol><p>'+Math.round(state.elapsedMs/1000)+'s elapsed · '+state.attempts+' attempts · $0 in local provider calls. Host inference unmetered.</p><a href="morning.json">Receipts</a>',true)
  return state
}

function video(run,path,format,mixed){
  const flags=['-v','error','-protocol_whitelist','file','-f','mov']
  const info=JSON.parse(run('ffprobe',[...flags,'-show_streams','-of','json',path]))
  const v=info.streams.find(s=>s.codec_type==='video'),a=info.streams.find(s=>s.codec_type==='audio')
  const {frames,width,height,rate:[n,d]}=format
  check(v&&v.codec_name==='h264'&&v.width===width&&v.height===height&&+v.nb_frames===frames&&
    info.streams.filter(s=>s.codec_type==='video').length===1,'Check H.264 picture size and frame count.')
  const times=JSON.parse(run('ffprobe',[...flags,'-select_streams','v:0','-show_entries','packet=pts_time,duration_time','-of','json',path])).packets
  const stamps=times.map(v=>Number(v.pts_time)).sort((a,b)=>a-b)
  check(stamps.length===frames&&stamps.every((t,i)=>Math.abs(t*n/d-i)<.05)&&
    Math.abs(Number(v.duration)*n/d-frames)<.1,'Irregular video clock or duration.')
  if(mixed){
    check(a&&a.codec_name==='aac'&&+a.sample_rate===48000&&a.channels===2&&
      info.streams.filter(s=>s.codec_type==='audio').length===1&&Math.abs(+a.start_time)<.001&&
      Math.abs(+a.duration-frames*d/n)<d/n,'Check AAC layout, start and duration.')
    run('ffmpeg',['-nostdin','-xerror',...flags,'-i',path,'-map','0:v:0','-map','0:a:0','-f','null','-'])
  }else check(!a,'Supply a silent plate. A production must not discard recorded sound.')
}


// Check predeclared points on decoded frames, independent of labels or captions.
// This tests a specific visual prediction. It is not general object recognition.
function measure(run,path,format,checks){
  if(checks===undefined)return []
  check(Array.isArray(checks)&&checks.length>0&&checks.length<=12,'Use up to twelve sampled frames.')
  const {width,height,frames}=format
  return checks.map(({frame,points,rgb,tolerance,count})=>{
    check(Number.isInteger(frame)&&frame>=0&&frame<frames&&Array.isArray(points)&&points.length>0&&points.length<=512&&
      Array.isArray(rgb)&&rgb.length===3&&rgb.every(x=>Number.isInteger(x)&&x>=0&&x<=255)&&
      integer(tolerance,160)&&Number.isInteger(count)&&count>=0&&count<=points.length,'Invalid visual test.')
    const pixels=run('ffmpeg',['-v','error','-nostdin','-xerror','-protocol_whitelist','file','-f','mov','-i',path,
      '-vf','select=eq(n\\,'+frame+')','-frames:v','1','-an','-pix_fmt','rgb24','-f','rawvideo','pipe:1'])
    check(pixels.length===width*height*3,'Could not read visual test frame.')
    const unique=new Set()
    const samples=points.map(([x,y])=>{
      check(Number.isInteger(x)&&x>0&&x<width-1&&Number.isInteger(y)&&y>0&&y<height-1&&!unique.has(y*width+x),'Supply distinct interior pixel coordinates.')
      unique.add(y*width+x)
      const value=[0,0,0]
      for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)
        for(let c=0;c<3;c++)value[c]+=pixels[3*((y+j)*width+x+i)+c]/9
      const match=Math.hypot(...value.map((v,c)=>v-rgb[c]))<=tolerance
      return {x,y,rgb:value.map(Math.round),match}
    })
    const observed=samples.filter(s=>s.match).length
    return {frame,expected:count,observed,pass:observed===count,samples}
  })
}

function passages(job,input,done){
  const {fps,frames,width,height}=job.format
  check(integer(fps,60)&&fps>=12&&integer(frames,60*fps)&&integer(width,4096)&&integer(height,4096),'Invalid motion format.')
  const format={frames,width,height,rate:[fps,1]}
  function mix(id,plate,track){
    const fallback=id==='revision'&&input.repairPicture
    return {id,role:'motion artist',needs:[plate,track,...(fallback?['repairPicture']:[])],work({out,run}){
      let path=input[plate]
      const file=join(out,'film.mp4'),sheet=read(input[track])
      video(run,path,format,false)
      const before=measure(run,path,format,sheet.checks)
      const repaired=before.some(item=>!item.pass)
      if(before.length)save(join(out,'before.json'),before)
      if(repaired){
        check(fallback,'Picture failed its declared checks. Inspect before.json.')
        path=fallback
        video(run,path,format,false)
      }
      const {wav,...sound}=score(job.format,sheet)
      writeFileSync(join(out,'score.wav'),wav,{flag:'wx'})
      run('ffmpeg',['-nostdin','-n','-v','error','-xerror','-protocol_whitelist','file','-f','mov','-i',path,
        '-i',join(out,'score.wav'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',file])
      video(run,file,format,true)
      const after=measure(run,file,format,sheet.checks)
      if(after.length)save(join(out,'after.json'),after)
      check(after.every(item=>item.pass),'Picture still disagrees with the brief. Inspect after.json. No further correction.')
      save(join(out,'timeline.json'),{schema:1,id:job.id,version:id,format,plate:path,source:digest(path),...sound})
      return {links:{[id+' cut']:file,...(repaired?{'Rejected plate':input[plate],'Before':join(out,'before.json'),'After':join(out,'after.json')}:{})},
        repaired,checks:after.map(({frame,observed,expected},i)=>({frame,before:before[i].observed,observed,expected})),trimDb:sound.trimDb,contacts:sound.hits.length,decoded:frames}
    }}
  }
  return [mix('original','picture','sound'),...(!job.revision?[]:[mix('revision','newPicture','newSound'),{
    id:'comparison',role:'editor',needs:[],review:true,work({out,studio,run}){
      const dirs=['original','revision'].map(name=>done(name,'film.mp4'))
      const pixels=file=>run('ffmpeg',['-nostdin','-v','error','-xerror','-i',file,'-an','-vf','scale=64:96:flags=area','-pix_fmt','rgb24','-f','rawvideo','pipe:1'])
      const a=pixels(dirs[0]),b=pixels(dirs[1]),size=64*96*3
      check(a.length===b.length&&a.length===frames*size,'Incomplete comparison.')
      const delta=[]
      for(let i=0;i<frames;i++){
        let sum=0
        for(let j=i*size;j<(i+1)*size;j++)sum+=Math.abs(a[j]-b[j])
        delta.push(sum/size)
      }
      check(delta.some(d=>d>.05),'No visible revision in the sampled picture. Inspect both cuts.')
      for(const span of job.protect??[]){
        const [s,e]=span
        check(Number.isInteger(s)&&s>=0&&integer(e,frames)&&s<e&&delta.slice(s,e).every(d=>d<=1),'Protected picture changed or invalid range.')
      }
      save(join(out,'delta.json'),delta)
      const directions=dirs.map((path,i)=>{
        const key=i?'revision':'original',clip=key+'.mp4'
        copyFileSync(path,join(out,clip),constants.COPYFILE_EXCL)
        return {id:key,title:key,frames,objects:['picture','sound'],clip}
      })
      save(join(out,'board.json'),{schema:1,id:job.id,revision:2,rate:format.rate,directions})
      studio('review',join(out,'board.json'),'--out',join(out,'desk'))
      return {links:{'Frame notes':join(out,'desk/index.html')},peakDifference:Math.max(...delta),changedFrames:delta.filter(x=>x>1).length}
    }
  }])]
}

function recording(job,input,done){
  const stage=(id,role,needs,work,review=false)=>({id,role,needs:needs.split(' '),work,review})
  const book=()=>done('audition','room/audition.json')
  const film=()=>done('assemble','print/film.json')
  return [
    stage('listen','source listener','take claims',({finish,out})=>{
      finish('intent',input.take,input.claims,join(out,'intent.json'))
    }),
    stage('commission','director',job.personal?'brief profile':'brief',({finish,out})=>{
      finish('commission',done('listen','intent.json'),input.brief,join(out,'assignment'),...(job.personal?['--profile',input.profile]:[]))
    }),
    stage('spot','editor','take words',({studio,out})=>{
      studio('spot',input.take,'--words',input.words,'--brief',done('commission','assignment/brief.txt'),'--out',join(out,'clock'))
    }),
    stage('audition','art director','ideas',({studio,out})=>{
      studio('audition',done('spot','clock/spot.json'),'--ideas',input.ideas,'--out',join(out,'room'))
      return {links:{'Three directions and openings':join(out,'room/index.html')}}
    }),
    stage('develop','creative director','rationale',({studio,finish,out})=>{
      const choice=join(out,'pick.json')
      finish('choose',done('commission','assignment/commission.json'),book(),input.rationale,choice)
      studio('develop',book(),'--pick',choice,'--out',join(out,'draft'))
      return {selected:read(choice).id}
    }),
    stage('assemble','production designer','design',({out,finish})=>{
      finish('build',book(),done('develop','draft'),input.design,join(out,'print'))
      const graph=join(out,'print/film.json')
      finish('verify',graph)
      const g=read(graph)
      return {links:{'Editable build plan':graph,'Captions':join(out,'print/captions.srt'),'Mix':join(out,'print/master.wav')},
        assets:inventory([...g.media,...(g.speaker?[g.speaker.source]:[])].map(x=>x.path)),graph:g.hash}
    }),
    stage('native','single AE controller','movie project inspection',({finish,out,run})=>{
      finish('verify',film())
      const g=read(film()),proof=read(input.inspection)
      let nativeHash=g.hash
      if(input.baseline){
        // Allow an audited earlier delivery only when its sole difference is
        // the new work folder's master path. Hash every media item again.
        finish('verify',input.baseline)
        const {hash,...prior}=read(input.baseline)
        prior.audio.path=g.audio.path
        check(sha(JSON.stringify(prior))===g.hash,'Existing film differs from this build.')
        nativeHash=hash
      }
      check(proof.film===nativeHash&&proof.reopen?.live===nativeHash&&proof.project===digest(input.project)&&
        proof.render===digest(input.movie)&&proof.audio===g.audio.sha256&&proof.captions===digest(done('assemble','print/captions.srt')),
        'Mismatched render, project, inspection or mix.')
      check(proof.scan.frames===g.format.frames&&proof.scan.missingFonts===0&&proof.scan.missingFiles===0&&proof.reopen.dirty===false&&
        proof.reopen.queue===0&&proof.reopen.expressionErrors?.length===0&&proof.file.fullDecode===true,'Incomplete native inspection.')
      video(run,input.movie,g.format,true)
      save(join(out,'inspection.json'),proof)
      return {links:{'Film':input.movie,'After Effects':input.project,'Native inspection':join(out,'inspection.json')},
        replay:!!input.baseline,unknown:proof.scan.unknown??[],decoded:g.format.frames}
    },true),
    stage('screen','independent viewer',input.model?'first model':'first',({finish,out})=>{
      const view=join(out,'reading.json')
      finish('reading',input.movie,input.first,view)
      finish('editorial',done('listen','intent.json'),view,input.take,input.movie,done('assemble','print/captions.srt'),join(out,'desk'),...(input.model?['--model',input.model]:[]))
      return {links:{'Editorial desk':join(out,'desk/index.html')}}
    },true),
    stage('verdict','editorial reviewer','answers',({out,finish})=>{
      const desk=join(out,'desk')
      mkdirSync(desk)
      for(const name of ['review.json','film.mp4','captions.srt','voice.wav'])
        copyFileSync(done('screen','desk/'+name),join(desk,name),constants.COPYFILE_EXCL)
      try{finish('decide',desk,input.answers)}
      catch(e){if(e.status!==3||!existsSync(join(desk,'decision.json')))throw e}
      const decision=read(join(desk,'decision.json'))
      return {links:{'Editorial decision':join(desk,'report.html')},decision:decision.next}
    },true)
  ]
}

function validate(job){
  keys(job,['schema','id','mode','personal','revision','protect','files','limits','format'])
  check(job.schema===1&&typeof job.id==='string'&&/^[a-z][a-z0-9-]{0,63}$/.test(job.id)&&
    ['recording','motion'].includes(job.mode),'Supply a schema 1 recording or motion job and a short lowercase id.')
  const l=job.limits
  keys(l,['wallMs','stageMs','attempts','cents'])
  check(l.cents===0&&integer(l.wallMs,86400000)&&integer(l.stageMs,3600000)&&integer(l.attempts,100),
    'Local jobs require zero spend and positive wallMs, stageMs and attempts.')
  const motion=job.mode==='motion'
  keys(job.files,motion?['picture','sound','newPicture','newSound','repairPicture']:
    ['take','claims','words','brief','profile','ideas','rationale','design','movie','project','inspection','baseline','first','answers','model'])
  check(Object.values(job.files).every(v=>typeof v==='string'&&v.trim()&&!v.includes('://')&&!v.includes('\0')),'Use local file paths.')
  if(motion){
    keys(job.format,['width','height','fps','frames'])
    check(typeof job.revision==='boolean'&&!job.personal&&(!job.protect||job.revision&&Array.isArray(job.protect)),'Specify whether to build a revision.')
  }else check(!job.revision&&!job.protect&&!job.format&&(job.personal===undefined||typeof job.personal==='boolean')&&
    (!!job.personal===!!job.files.profile),'Supply an explicit profile path only for personal direction.')
}
function build(){
  return sha([here,script('studio'),script('finish')].map(digest).join(':'))
}
function sealed(path,data){save(path,{...data,hash:sha(JSON.stringify(data))})}
function load(path){
  check(lstatSync(path).isFile(),'Use regular receipts.')
  const record=read(path),{hash,...body}=record
  check(hash===sha(JSON.stringify(body)),'Receipt changed. Inspect '+path)
  return record
}
function verify(files){
  for(const [path,sum] of Object.entries(files))check(digest(path)===sum,'Changed input or output. Inspect '+path)
}

export function produce(folder,options={}){
  const root=resolve(folder)
  const manifest=join(root,'production.json')
  if(options.source){
    const source=realpathSync(options.source),job=read(source)
    validate(job)
    mkdirSync(root,{mode:0o700})
    sealed(manifest,{job,source,started:Date.now(),build:build()})
  }
  const plan=load(manifest),{job,source,started}=plan
  validate(job)
  const limits=job.limits,files=Object.fromEntries(Object.entries(job.files).map(([k,v])=>[k,resolve(dirname(source),v)]))
  const state={schema:1,id:job.id,mode:job.mode,started,build:plan.build,limits,attempts:0,localCents:0,hostCost:null,links:{},steps:[]}
  const report=(status,reason)=>summary(root,job,{...state,status,reason,elapsedMs:Date.now()-started})
  const outputs=new Map(),done=(id,file)=>join(outputs.get(id),file)
  let parent=plan.hash
  const stages=job.mode==='motion'?passages(job,files,done):recording(job,files,done)
  // The lock is never stolen on a timeout. A controller may inspect and move
  // an orphan lock after confirming the recorded process has actually exited.
  const lock=join(root,'active.json')
  save(lock,{pid:process.pid,started:Date.now()})
  try{
    check(plan.build===build(),'Package changed. Preserve this folder and start a new run.')
    const attempts=()=>readdirSync(root).filter(k=>/^attempt-\d+$/.test(k)).length
    state.attempts=attempts()
    check(Date.now()>=started,'The wall clock moved backwards.')
    const pinned={}
    const accept=(receipt,stage)=>{
      const {hash,parent:prior,details,inputs,output,id,attempt,ms}=receipt
      check(prior===parent&&stage.id===id&&integer(attempt,state.attempts),'Receipt order changed.')
      const files={...inputs,...output,...details.assets}
      for(const [path,sum] of Object.entries(files)){
        check(!pinned[path]||sum===pinned[path],'Conflicting fingerprints.')
        if(!pinned[path])verify({[path]:sum})
        pinned[path]=sum
      }
      parent=hash
      outputs.set(id,join(root,'attempt-'+attempt))
      Object.assign(state.links,details.links)
      state.steps.push({id,hash,ms,attempt,...details})
    }
    for(const stage of stages){
      const name=join(root,stage.id+'.receipt.json')
      state.next={step:stage.id,role:stage.role}
      if(existsSync(name)){accept(load(name),stage);continue}
      const required=[...stage.needs,...(stage.id==='native'&&files.baseline?['baseline']:[])]
      const missing=required.filter(k=>!files[k]||!existsSync(files[k]))
      if(missing.length){
        state.next.missing=Object.fromEntries(missing.map(k=>[k,files[k]??null]))
        return report('waiting','Needed from '+stage.role+' for '+stage.id+': '+missing.join(', ')+'. '+(missing.some(k=>!files[k])?'Add paths in a new job.':'Supply the named files, then resume.'))
      }
      const inputs=inventory(required.map(k=>files[k]))
      for(const [path,sum] of Object.entries(inputs))check(!pinned[path]||pinned[path]===sum,'Input changed between stages.')
      const t=Date.now(),deadline=started+Math.floor(limits.wallMs*(stage.review?1:.75))
      if(t<started||t+limits.stageMs>deadline)return report('stopped','Insufficient wall time including the review reserve.')
      if(state.attempts>=limits.attempts)return report('stopped','Attempt limit reached.')
      const attempt=++state.attempts,out=join(root,'attempt-'+attempt)
      mkdirSync(out,{mode:0o700})
      save(join(out,'dispatch.json'),{id:stage.id,attempt,inputs,parent,started:t})
      report('working','Local step '+stage.id+'. No native operation is dispatched.')
      const run=(exe,args)=>{
        const timeout=limits.stageMs-(Date.now()-t)
        check(timeout>0&&timeout<=limits.stageMs,'Stage budget reached.')
        return execFileSync(exe,args,{stdio:['ignore','pipe','pipe'],timeout,killSignal:'SIGKILL',maxBuffer:72*1024*1024})
      }
      const cli=name=>(...args)=>run(process.execPath,[script(name),...args])
      const details=stage.work({out,run,studio:cli('studio'),finish:cli('finish')})??{}
      verify(inputs)
      const output=inventory(tree(out))
      check(Date.now()-t<=limits.stageMs&&Date.now()>=t,'Stage ran past its time allowance.')
      sealed(name,{parent,id:stage.id,inputs,output,details,ms:Date.now()-t,attempt})
      accept(load(name),stage)
      if(options.one&&stage!==stages.at(-1)){
        state.next={step:stages[state.steps.length].id,role:stages[state.steps.length].role}
        return report('paused','Safe boundary. Resume this folder to continue.')
      }
    }
    delete state.next
    const verdict=state.steps.at(-1).decision
    if(verdict&&verdict!=='creator-review')return report('held','Editorial decision: '+verdict+'. Keep the original and inspect the report.')
    return report('review',job.mode==='motion'?'Screen picture, contact and sound. This is a local plate edit.':'Inspect the native evidence, story and creative choices. Creator approval remains open.')
  }catch(error){
    return report('blocked',String(error.stderr?.toString().trim()||error.message).slice(0,1500))
  }finally{unlinkSync(lock)}
}

// Generate the same sealed production graphs as finish build. Each picture is
// a replaceable AE footage layer. The original drawing files remain external.
export function sequence(dest,folders){
  check(folders.length>0&&folders.length<=32,'Sequence 1–32 finished motion jobs.')
  const root=resolve(dest),ids=new Set(),cuts=[]
  for(const folder of folders){
    const dir=resolve(folder),plan=load(join(dir,'production.json'))
    check(plan.job.mode==='motion'&&plan.job.revision&&plan.build===build()&&!ids.has(plan.job.id),'Use distinct paired jobs on this build.')
    ids.add(plan.job.id)
    let parent=plan.hash
    const cut={}
    for(const id of ['original','revision','comparison']){
      const item=load(join(dir,id+'.receipt.json'))
      check(item.parent===parent&&item.id===id,'Check sequence receipts.')
      verify(item.inputs);verify(item.output)
      parent=item.hash
      if(id==='comparison')continue
      const path=join(dir,'attempt-'+item.attempt),timeline=join(path,'timeline.json'),audio=join(path,'score.wav')
      check(item.output[timeline]&&item.output[audio],'Missing timeline or sound.')
      const shot=read(timeline)
      check(shot.source===item.inputs[shot.plate]&&shot.id===plan.job.id&&shot.version===id,'Mismatched plate.')
      cut[id]={...shot,audio,receipt:item.hash}
    }
    cuts.push(cut)
  }
  const {width,height,rate}=cuts[0].original.format,fps=rate[0]
  const frames=cuts.reduce((a,c)=>a+c.original.format.frames,0)
  check(frames<=fps*180,'Keep sequences under three minutes.')
  const identity=sha(JSON.stringify(cuts.map(c=>[c.original.receipt,c.revision.receipt])))
  mkdirSync(root,{mode:0o700})
  const outputs=[]
  for(const version of ['original','revision']){
    let cursor=0
    const layers=[],media=[],cue=new Map(),pcm=new Int16Array(2*Math.round(48000*frames/fps))
    const mark=(frame,label)=>cue.set(frame,[...(cue.get(frame)??[]),label])
    const file=path=>({path,bytes:lstatSync(path).size,sha256:digest(path)})
    for(const cut of cuts){
      const {format,id,plate,hits,audio}=cut[version]
      const count=format.frames,end=cursor+count
      check(format.width===width&&format.height===height&&format.rate[0]===fps&&format.rate[1]===1&&count===cut.original.format.frames,'Conform the sequence before assembly.')
      const {channels,pcm:wave}=readPcm16(readFileSync(audio),48000,Math.round(48000*count/fps))
      check(channels===2,'Stereo stems required.')
      const start=Math.round(48000*cursor/fps)*2
      const length=Math.min(wave.length/2,2*Math.round(48000*end/fps)-start)
      for(let j=0;j<length;j++)pcm[start+j]=wave.readInt16LE(2*j)
      media.push({id,...file(plate),frames:count,still:false})
      layers.push({id,name:id,media:id,offset:0,span:[cursor,end],position:[[0,0,0]],scale:[[0,100]],opacity:[[0,100]]})
      mark(cursor,id)
      for(const h of hits)mark(cursor+h.frame,h.id)
      cursor=end
    }
    const path=join(root,version+'.wav')
    writeFileSync(path,writePcm16(pcm,48000,2),{flag:'wx'})
    const markers=[...cue].sort(([a],[b])=>a-b).map(([f,list])=>({f,label:list.join(' / ')}))
    const graph={kind:'production',schema:1,revision:1,root:'Sequence '+version+' '+identity.slice(0,10),
      planHash:identity,sceneHash:sha(JSON.stringify(layers)),format:{width,height,rate,frames,audioHz:48000},
      layers,art:{},markers,landmarks:[],speaker:null,media,audio:file(path),warnings:['Plates are replaceable footage. Inspect actual picture and sound.']}
    const hash=sha(JSON.stringify(graph))
    save(join(root,version+'.json'),{...graph,hash})
    outputs.push({version,hash,layers:layers.length,frames,markers:markers.length})
  }
  screening(root,cuts,identity)
  save(join(root,'sequence.json'),{schema:1,identity,outputs})
  return outputs
}

const usage='node scripts/production.mjs ingest index.json new-lock.json | pace lock.json media-folder brief.json new-folder [--plan] | cut lock.json media-folder edit.json new-folder | start job.json new-folder [--one] | resume folder [--one] | sequence new-folder run-folder ... | native sequence-folder scratch.aep sha256 limitMs --confirm-empty-scratch'
if(process.argv[1]&&existsSync(process.argv[1])&&realpathSync(process.argv[1])===here){
  try{
    const args=process.argv.slice(2),one=args.at(-1)==='--one'
    if(one)args.pop()
    if(args[0]==='--help')console.log(usage+' | tools | draw cut-folder scene.json bundle | redraw bundle new-folder [edited-scene.json] | inventory new.json [--code-only] | route request.json inventory.json new.json [previous.json]')
    else if(args[0]==='inventory'&&!one&&(args.length===2||args.length===3&&args[2]==='--code-only')){
      const c=capabilities(tools(),{specialists:args.length===2})
      save(resolve(args[1]),c)
      console.log(text(c))
    }
    else if(args[0]==='route'&&!one&&[4,5].includes(args.length)){
      const record=route(read(args[1]),read(args[2]),{root:dirname(resolve(args[1])),digestFile:digest,
        previous:args[4]?read(args[4]):undefined})
      save(resolve(args[3]),record)
      console.log(text({status:record.status,scope:record.scope,shots:record.shots.map(s=>[s.id,s.state,s.route?.name??null])}))
      if(record.status==='hold')process.exitCode=3
    }
    else if(args[0]==='tools'&&!one&&args.length===1)console.log(text(tools()))
    else if(args[0]==='draw'&&!one&&args.length===4)
      console.log(text(await draw(args[1],read(args[2]),args[3],{digest,save,here,video})))
    else if(args[0]==='redraw'&&!one&&[3,4].includes(args.length))
      console.log(text(await draw(args[1],read(args[3]??join(args[1],'scene.json')),args[2],{digest,save,here,video,replay:true})))
    else if(args[0]==='pace'&&!one&&(args.length===5||args.length===6&&args[5]==='--plan'))
      console.log(text(await pace(read(args[1]),args[2],read(args[3]),args[4],{digest,save,planOnly:args.length===6})))
    else if(args[0]==='ingest'&&!one&&args.length===3)console.log(text(ingest(read(args[1]),dirname(resolve(args[1])),resolve(args[2]),{digest,save})))
    else if(args[0]==='cut'&&!one&&args.length===5)console.log(text(await cut(read(args[1]),args[2],read(args[3]),args[4],{digest,save})))
    else if(args[0]==='native'&&!one)console.log(text(await booth(args.slice(1),{digest,save,build})))
    else if(args[0]==='sequence'&&!one&&args.length>=3)console.log(text(sequence(args[1],args.slice(2))))
    else{
      const [command,file,folder]=args
      check((command==='start'&&args.length===3)||(command==='resume'&&args.length===2),usage)
      const result=produce(folder??file,{source:folder?file:null,one})
      console.log(text({status:result.status,reason:result.reason,next:result.next,report:resolve(folder??file,'index.html')}))
      if(!['review','paused'].includes(result.status))process.exitCode=3
    }
  }catch(error){console.error(error.message);process.exitCode=2}
}
