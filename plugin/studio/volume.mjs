// Source-only portable product study. No project, assets, GPU or network.
import {fileURLToPath} from 'node:url'
import {resolve,join} from 'node:path'
import {availableParallelism} from 'node:os'
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {execFileSync,spawn} from 'node:child_process'
import {constants,copyFileSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {pipeline} from 'node:stream/promises'
import {tools,selectVoice} from './draw.mjs'
import {seal,sha,verify,print} from './spot.mjs'
import {inventory,route,requireRoute} from './routes.mjs'
import {construct,pose} from './mechanisms.mjs'
import {place,journey,flightPlan} from './flight.mjs'
import {photograph} from './solid.mjs'
import {sound} from './sound.mjs'
import {readPcm16} from './wav.mjs'

const here=fileURLToPath(import.meta.url)
const need=(v,m)=>{if(!v)throw new TypeError(m)}
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b
const get=p=>JSON.parse(readFileSync(p))
const digest=p=>sha(readFileSync(p))
const save=(p,x)=>writeFileSync(p,Buffer.isBuffer(x)?x:print(x),{flag:'wx',mode:0o600})
const ff=args=>execFileSync('ffmpeg',['-nostdin','-loglevel','error','-xerror','-n',...args],{timeout:180000,maxBuffer:16000000})
const fields=(a,list)=>need(a&&Object.getPrototypeOf(a)===Object.prototype&&
  Object.keys(a).every(k=>list.split(' ').includes(k)),'Expected '+list)
export function volumePlan(job){
  if(job.world)return seal({schema:1,kind:'flight',...flightPlan(job)})
  fields(job,'schema id revision object width height frames hit bounce orbit finish title')
  const {schema,id,revision,object,width,height,frames,hit,bounce,orbit,finish,title}=job
  need(schema===1&&typeof id==='string'&&/^[a-z][a-z0-9-]{0,49}$/.test(id)&&int(revision,1,99999)&&
    ['press','compass'].includes(object),'Choose a versioned mechanism')
  need(int(width,180,1080)&&width%6===0&&width*4===height*3&&int(frames,80,300)&&
    int(hit,36,frames-25)&&Number.isFinite(bounce)&&bounce>=0&&bounce<=.4,'Check 3:4 dimensions, hit, bounce and duration')
  need(Array.isArray(orbit)&&orbit.length===2&&orbit.every(a=>Number.isFinite(a)&&Math.abs(a)<=720)&&
    Math.abs(orbit[1]-orbit[0])<=400,'Use a single orbit in degrees')
  fields(finish,'paint alloy')
  need([finish.paint,finish.alloy].every(s=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s)),'Choose paint and alloy in hex')
  need(typeof title==='string'&&/^[A-Z0-9][A-Z0-9 -]{0,8}$/.test(title)&&title===title.trim(),'Supply a 1 to 9 character label')
  const parts=object==='press'?['feet','base','card','imprint','tower','rear','bridge','die','piston','spring','arm']:
    ['case','dial','needle','hinge','lid','outside','inside']
  const objects=parts.map(id=>({id,kind:'mesh',assembly:object,...(['imprint','outside'].includes(id)?{title}:{})}))
  const event={id:'impact',object:object==='press'?'die':'lid',verb:'stamp',hit,span:[hit-17,frames],cue:object==='press'?'wood':'metal'}
  const format={width,height,frames,rate:[30,1],audioHz:48000,channels:1,samples:frames*1600}
  const scene={schema,id,revision,format,objects,events:[event],style:finish,shots:[{id:'orbit',span:[0,frames],orbit,bounce}]}
  return seal({schema:1,kind:'mechanism',scene,contacts:[],hits:[{...event,f:hit,sample:hit*1600}]})
}
export function solidFrame(job,f,scale=1){
  need(int(f,0,job.frames-1)&&[1,2].includes(scale),'Check frame and sampling')
  const assemble=job.world?place:construct
  const {mesh,pose:center,materials}=assemble(job,f)
  const w=job.width*scale,h=job.height*scale
  const {stats,pixels}=photograph(mesh,materials,center.view,w,h)
  const [x,y,r,b]=stats.bounds
  if(job.world){
    const carrier=stats.landmarks.carrier
    need(carrier.front==='carrier'&&carrier.screen[1]>center.shift*2&&carrier.screen[1]<1,
      'Lost the carrier at frame '+f)
  }else need(x>=0&&y>=0&&r<=1&&b<=1,'Silhouette clipped at frame '+f+'. Adjust the orbit.')
  const next=job.world?journey(job,f+1):pose(job,f+1)
  const fast=Math.hypot(...next.view.eye.map((v,i)=>v-center.view.eye[i]))>.27||
    !job.world&&Math.abs(next.phase-center.phase)>.05
  // Sample the changing joint as well as the camera. The impact stays
  // unblurred and no frame samples the other side of a contact boundary.
  const moving=fast&&f>0&&f<job.frames-1&&f!==job.hit
  if(moving){
    function exposure(t){
      const {mesh,pose}=assemble(job,t)
      return photograph(mesh,materials,pose.view,w,h).pixels
    }
    const before=exposure(f-.122),after=exposure(f+.122)
    for(let i=0;i<pixels.length;i++)pixels[i]=(before[i]+2*pixels[i]+after[i]+2)>>2
  }
  return {pixels,evidence:{...center,...stats,exposures:moving?3:1,raw:sha(pixels)}}
}
export const workerMode=!isMainThread&&workerData?.kind==='volume'
if(workerMode){
  volumePlan(workerData.job)
  parentPort.on('message',f=>{
    const {pixels,evidence}=solidFrame(workerData.job,f,2)
    parentPort.postMessage({pixels,evidence},[pixels.buffer])
  })
}

async function* framesOf(job,evidence){
  const count=Math.min(5,Math.max(1,availableParallelism()-1))
  const workers=[]
  // Bound in-flight frames and present them in clock order, independent of
  // worker scheduling. An early worker failure cannot skip a frame.
  const start=(worker,f)=>new Promise(resolve=>{
    const finish=reply=>{
      worker.off('error',fail);worker.off('exit',exit);worker.off('message',finish)
      resolve(reply)
    }
    const fail=error=>finish({error}),exit=code=>fail(Error('Frame worker stopped '+code))
    worker.once('message',finish);worker.once('error',fail);worker.once('exit',exit)
    worker.postMessage(f)
  })
  try{
    const pending=[]
    for(let i=0;i<count;i++){
      const worker=new Worker(new URL(import.meta.url),{workerData:{kind:'volume',job}})
      workers.push(worker)
      pending.push(start(worker,i))
    }
    for(let f=0;f<job.frames;f++){
      const i=f%count,reply=await pending[i]
      if(reply.error)throw reply.error
      need(reply.evidence.f===f,'Out of order frame')
      evidence.push(reply.evidence)
      if(f+count<job.frames)pending[i]=start(workers[i],f+count)
      yield reply.pixels
    }
  }finally{await Promise.all(workers.map(w=>w.terminate()))}
}

function composite(job,source){
  const scale='scale=iw/2:ih/2:flags=lanczos,format=yuv420p'
  if(!source)return ['-vf',scale]
  const {width,height,span:[a,b],focus,first,home}=job
  const h=2*Math.round(.22*height),y=2*Math.round(focus*(height-h)/2)
  // Overlay's n is one-based. Match the camera's fifth-degree travel.
  function ease(start,length){
    const v='clip((n-1-('+start+'))/'+length+',0,1)'
    return 'pow('+v+',3)*(10+'+v+'*(-15+6*'+v+'))'
  }
  const reveal=ease(first-9,28)+'-('+ease(home-5,23)+')'
  const filter='[0:v]'+scale+'[set];[2:v]trim=start_frame='+a+':end_frame='+b+
    ',setpts=PTS-STARTPTS,crop='+[width,h,0,y].join(':')+",format=yuv420p[host];[set][host]overlay=x=0:y='-"+h+"*("+reveal+")':shortest=1[final]"
  return ['-protocol_whitelist','file','-f','mov','-i',source,'-filter_complex',filter,'-map','[final]','-map','1:a']
}

async function movie(job,soundPath,master,review,source){
  const encoder=spawn('ffmpeg',['-nostdin','-v','error','-xerror','-n','-f','rawvideo','-pix_fmt','rgb24',
    '-s',job.width*2+'x'+job.height*2,'-framerate','30','-i','pipe:0','-f','wav','-i',soundPath,
    ...composite(job,source),'-threads','4','-c:v','libx264','-g','1','-qp','14',
    '-preset','veryfast','-c:a','pcm_s16le','-movie_timescale','48000',master],
    {stdio:['pipe','ignore','pipe'],timeout:300000})
  let errors=''
  encoder.stderr.on('data',s=>{errors=(errors+s).slice(-1200)})
  const done=new Promise((ok,fail)=>{
    encoder.once('error',fail)
    encoder.once('close',s=>s===0?ok():fail(Error('Encoding stopped. '+errors)))
  })
  const evidence=[]
  try{await Promise.all([pipeline(framesOf(job,evidence),encoder.stdin),done])}
  finally{if(encoder.exitCode===null)encoder.kill()}
  const mov=['-protocol_whitelist','file','-f','mov','-i']
  const pcm=ff([...mov,master,'-vn','-f','s16le','pipe:1'])
  need(pcm.equals(readPcm16(readFileSync(soundPath),48000,job.frames*1600).pcm),'PCM drift')
  ff([...mov,master,'-c:v','libx264','-crf','15','-threads','4','-preset','veryfast','-c:a','aac','-b:a','160k',
    '-movflags','+faststart','-movie_timescale','48000',review])
  const info=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-of','json',review]))
  const video=info.streams.find(s=>s.codec_type==='video'),audio=info.streams.find(s=>s.codec_type==='audio')
  need(Number(video.nb_read_frames)===job.frames&&video.width===job.width&&video.height===job.height&&
    video.avg_frame_rate==='30/1'&&Number(audio.sample_rate)===48000&&Number(audio.start_time)===0,'Delivery clock drift')
  return evidence
}

export const volumeUsage='volume scene.json new-folder | flight scene.json new-folder [cut] | revolve bundle new-folder [revised.json]'
function dialogueFor(job,root,plan){
  need(root,'Provide the checked cut for the presenter')
  const at=n=>join(root,n)
  const receipt=get(at('receipt.json')),map=get(at('map.json'))
  verify(receipt,'rough-cut');verify(map,'cut')
  const names=['rough.mov','voice.wav','map.json','receipt.json']
  const check=()=>need(names.slice(0,-1).every(n=>digest(at(n))===receipt.outputs[n])&&
    get(at('receipt.json')).hash===receipt.hash,'Changed source assets')
  check()
  const {format}=map,[a,b]=job.span
  need(receipt.mapHash===map.hash&&map.sourceHash===receipt.sourceHash&&format.width===job.width&&format.height===job.height&&
    format.rate.join()==='30,1'&&format.audioHz===48000&&format.frames>=b&&
    !map.screens.some(s=>s.cut[0]<b&&s.cut[1]>a)&&!job.span.some(f=>map.words.some(w=>w.f<f&&w.end>f)),
    'Use a matching 30 fps rough cut without divided words or screen inserts')
  const dialogue=selectVoice(readFileSync(at('voice.wav')),map.format,job.span)
  const words=map.words.filter(w=>w.f>=a&&w.end<=b).map((w,i)=>({id:'word-'+i,f:w.f-a,text:w.w}))
  const {hash,...base}=plan
  const linked=seal({...base,scene:{...plan.scene,sourceHash:receipt.hash,words,
    format:{...plan.scene.format,channels:format.channels}}})
  function stage(out){
    mkdirSync(out,{mode:0o700})
    for(const name of names)copyFileSync(at(name),join(out,name),constants.COPYFILE_EXCL)
    check()
    need(names.every(name=>digest(at(name))===digest(join(out,name))),'Changed cut during copy')
    return join(out,'rough.mov')
  }
  return {dialogue,plan:linked,stage,source:receipt.hash}
}
export async function volumeCommand(cmd,args){
  const start=performance.now(),[file,out,edit]=args,replay=cmd==='revolve'
  need(args.length===2||(replay||cmd==='flight')&&args.length===3,volumeUsage)
  const job=get(replay?edit??join(file,'scene.json'):file),base=volumePlan(job)
  need(replay||(cmd==='flight')===!!job.world&&(!job.world||!!job.span===!!edit),volumeUsage)
  const engine=digest(here),code=tools(),caps=inventory(code)
  const previous=replay?get(join(file,'delivery.json')):null
  if(replay){
    verify(previous,'volume')
    need(previous.engine===engine&&code.hash===previous.tools.hash&&previous.outputs['scene.json']===digest(join(file,'scene.json')),
      'Changed source or engine. Use the packaged scene and renderer.')
    need(!edit||job.id===previous.id&&job.revision>previous.revision,'Advance the same project revision')
    const original=get(join(file,'scene.json'))
    need(job.world===original.world,'Keep the same flight or create a separate project')
    if(job.world&&edit&&job.order.join()!==original.order.join()){
      const {revision,order,...unchanged}=original
      const {revision:next,order:newOrder,...wanted}=job
      need(JSON.stringify(unchanged)===JSON.stringify(wanted),'Change only the order for a protected reversal')
    }
  }
  const take=job.span?dialogueFor(job,replay?join(file,'input'):edit,base):null
  if(previous)need((previous.source??null)===(take?.source??null)&&(!take||get(join(file,'scene.json')).span.join()===job.span.join()),
    'Keep the approved source and selection')
  const plan=take?.plan??base
  const objects=plan.scene.objects.map(({id,kind})=>({id,role:kind==='mesh'?'model':kind,edit:kind==='footage'?'linked':'source'}))
  const work={schema:1,scene:plan.scene,shots:plan.scene.shots.map(({id})=>({id,effects:['solid'],objects}))}
  const routing=route(work,caps)
  requireRoute(routing,work,caps,'code')
  const track=sound(plan,{dialogue:take?.dialogue,edits:Object.fromEntries(plan.hits.map(h=>[h.id,{gainDb:job.world?-15:-4}]))})
  const at=name=>join(out,name)
  mkdirSync(out,{mode:0o700})
  mkdirSync(at('stems'),{mode:0o700})
  copyFileSync(here,at('finish.mjs'),constants.COPYFILE_EXCL)
  save(at('scene.json'),job)
  save(at('route.json'),routing)
  save(at('stems/mix.json'),track.manifest)
  for(const [name,bytes] of Object.entries(track.files))save(at('stems/'+name),bytes)
  const records=await movie(job,at('stems/'+track.manifest.master.file),at('master.mov'),at('review.mp4'),take?.stage(at('input')))
  if(previous&&edit&&job.world&&job.order.join()!==get(join(file,'scene.json')).order.join()){
    const filePath=join(file,'geometry.json')
    need(digest(filePath)===previous.outputs['geometry.json'],'Changed flight evidence')
    const old=get(filePath).frames
    need(records.slice(0,job.first).every((r,i)=>r.raw===old[i]?.raw),'Protected opening changed')
  }
  save(at('geometry.json'),{schema:1,format:plan.scene.format,space:'right-handed, Y up, +Z front',frames:records})
  const names=['scene.json','route.json','geometry.json','master.mov','review.mp4','stems/mix.json',...Object.keys(track.files).map(n=>'stems/'+n)]
  const outputs=Object.fromEntries(names.map(n=>[n,digest(at(n))]))
  need(digest(here)===engine&&digest(at('finish.mjs'))===engine,'Engine changed during the render')
  const delivery=seal({schema:1,kind:'volume',engine,tools:code,id:job.id,revision:job.revision,format:plan.scene.format,
    ...(take?{source:take.source}:{}),outputs})
  if(previous&&!edit)need(delivery.hash===previous.hash,'Rebuild drift. Keep the earlier result.')
  save(at('delivery.json'),delivery)
  return {movie:resolve(at('review.mp4')),hash:delivery.hash,frames:job.frames,ms:Math.round(performance.now()-start)}
}
