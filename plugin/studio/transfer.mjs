// An opt-in bridge for a single mechanism. No host is started here.
import {join,resolve} from 'node:path'
import {readFileSync,writeFileSync,mkdirSync,lstatSync,realpathSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {volumePlan} from './volume.mjs'
import {construct} from './mechanisms.mjs'
import {add,cross,dot} from './solid.mjs'
import {tools} from './draw.mjs'
import {inventory,route,requireRoute} from './routes.mjs'
import {verify,seal,sha,print} from './spot.mjs'
import {readPcm16} from './wav.mjs'

const need=(ok,m)=>{if(!ok)throw new Error(m)}
const get=p=>JSON.parse(readFileSync(p))
const save=(p,data)=>writeFileSync(p,data,{flag:'wx',mode:0o600})
const digest=p=>sha(readFileSync(p))
const round=x=>Math.round(x*1e6)/1e6
const vec=p=>p.map(round)
const types=['blender','ae','blender-ae']
export const transferUsage='transfer volume-folder blender|ae|blender-ae new-folder | plate-press transfer-folder new-folder | bind-press transfer-folder saved.aep sha256 new-request.json [original-transfer]'

// Rebase indices once per part. The mark switches on at contact and has its
// own topology. The other meshes keep stable indices, including the spring.
function split({names,points,faces},base){
  const parts={}
  for(const [a,b,c,mat,index] of faces){
    const name=names[index]
    if(base&&!['die','piston','spring','arm'].includes(name))continue
    const part=parts[name]??={ids:new Map(),xyz:[],tris:[]}
    const ids=[a,b,c].map(i=>{
      if(!part.ids.has(i)){
        part.ids.set(i,part.xyz.length)
        part.xyz.push(vec(points[i][0]))
      }
      return part.ids.get(i)
    })
    if(!base){
      const [[p,n],[q],[r]]=[points[a],points[b],points[c]]
      const normal=cross(add(q,p,-1),add(r,p,-1))
      if(dot(normal,normal)<1e-18)continue
      if(dot(normal,n)<0)ids.reverse()
      part.tris.push([...ids,mat])
    }
  }
  for(const part of Object.values(parts))delete part.ids
  return parts
}

export function transferPlan(job,target,caps){
  const {scene}=volumePlan(job)
  need(types.includes(target)&&job.object==='press','Only the press has specialist controls')
  const blender=target!=='ae',ae=target!=='blender'
  if(target==='ae')need(job.orbit.every(a=>Math.abs(a)<=45),'Keep the illustrated view within 45 degrees of the front')
  const objects=scene.objects.map(({id})=>blender?{id,role:'model',edit:'mesh'}:
    id==='imprint'?{id,role:'type',edit:'native-text'}:{id,role:'graphic',edit:'native-shape'})
  if(ae){
    scene.objects.push({id:'caption',kind:'type',title:job.title},{id:'rule',kind:'path'})
    objects.push({id:'caption',role:'type',edit:'native-text'},{id:'rule',role:'graphic',edit:'native-shape'})
  }
  const work={schema:1,scene,shots:[{id:'orbit',objects,need:[...(ae?['aep']:[]),...(blender?['blend']:[])],
    effects:[...(ae?['native-type','paths']:[]),...(blender?['cycles']:[])]}]}
  const selected=route(work,caps)
  requireRoute(selected,work,caps,target)
  return selected
}

export function pressData(job,blender){
  volumePlan(job)
  need(job.object==='press','Expected a press')
  const {mesh,materials}=construct(job,job.hit)
  const parts=blender?split(mesh):null
  const poses=[]
  for(let f=0;f<job.frames;f++){
    const {mesh,pose:{view,gap,joint}}=construct(job,f)
    poses.push({view,gap,joint,anchors:mesh.anchors})
    if(!blender||f<job.hit-17||f>job.hit+23)continue
    const moving=split(mesh,true)
    for(const [name,{xyz}] of Object.entries(moving)){
      need(xyz.length===parts[name].xyz.length,'Topology change on '+name)
      ;(parts[name].keys??=[]).push([f,xyz])
    }
  }
  return {job,materials,poses,parts}
}

function checked(root,name,expected){
  const path=join(root,name)
  need(lstatSync(path).isFile()&&realpathSync(path)===path&&digest(path)===expected,'Changed or missing '+name)
  return path
}

export function transferCommand(cmd,args){
  if(cmd==='bind-press')return bind(args)
  if(cmd==='plate-press')return plateMovie(args)
  const [input,target,out]=args
  need(args.length===3&&types.includes(target),transferUsage)
  const root=realpathSync(input),delivery=get(join(root,'delivery.json')),code=tools()
  verify(delivery,'volume')
  need(code.hash===delivery.tools.hash,'Check tool versions')
  checked(root,'finish.mjs',delivery.engine)
  const job=get(checked(root,'scene.json',delivery.outputs['scene.json']))
  const mix=readFileSync(checked(root,'stems/mix.wav',delivery.outputs['stems/mix.wav']))
  const plan=transferPlan(job,target,inventory(code,{specialists:true}))
  need(job.id===delivery.id&&job.revision===delivery.revision,'Source revision mismatch')
  readPcm16(mix,48000,job.frames*1600)
  const bytes=JSON.stringify(pressData(job,target!=='ae'))
  const data=sha(bytes),sound=sha(mix),action=delivery.hash
  const sources={'action.json':bytes,'mix.wav':mix,'route.json':print(plan)}
  if(target!=='ae'){
    const author=typeof STUDIO_BLENDER==='string'?STUDIO_BLENDER:readFileSync(new URL('./press.py',import.meta.url),'utf8')
    sources['press.py']=author.replace('__ACTION_HASH__',data).replace('__MIX_HASH__',sound)
  }
  const outputs=Object.fromEntries(Object.entries(sources).map(([name,value])=>[name,sha(value)]))
  const packet=seal({schema:1,kind:'transfer',target,action,engine:digest(fileURLToPath(import.meta.url)),job,outputs})
  mkdirSync(out,{mode:0o700})
  for(const [name,value] of Object.entries(sources))save(join(out,name),value)
  save(join(out,'transfer.json'),print(packet))
  return {path:resolve(out),hash:packet.hash,target,stage:'prepared',hostsStarted:0}
}

export function checkPasses(root,packet){
  const {job,outputs}=packet
  const folder=join(root,'plates'),p=get(join(folder,'passes.json'))
  need(p.action===outputs['action.json']&&p.sound===outputs['mix.wav']&&JSON.stringify(p.job)===JSON.stringify(job)&&
    p.anchors?.length===job.frames,'Passes belong to another revision')
  checked(root,'press.blend',p.blend)
  need(p.anchors.findIndex(r=>r.bottom<.50101)===job.hit&&p.anchors.every((r,i)=>
    Number.isFinite(r.bottom)&&r.bottom>=.50099&&r.imprint===(i>=job.hit)),'Wrong die or imprint timing')
  for(const layer of ['beauty','groups']){
    need(readdirSync(join(folder,layer)).length===job.frames,'Incomplete or mixed sequence')
    for(let f=0;f<job.frames;f++){
      const name=layer+'/'+String(f).padStart(4,'0')+'.png'
      const path=checked(folder,name,p.files[name])
      const png=readFileSync(path)
      need(png.toString('hex',0,8)==='89504e470d0a1a0a'&&png.readUInt32BE(16)===job.width&&
        png.readUInt32BE(20)===job.height&&png[24]===8&&png[25]===6,'Expected matching RGBA plates')
    }
  }
  return digest(join(folder,'passes.json'))
}

export function revisionOf(base,next){
  const {job:a,target}=base,{job:b}=next
  need(target===next.target&&b.revision>a.revision&&['id','object','frames','width','height','bounce','orbit'].every(k=>
    JSON.stringify(a[k])===JSON.stringify(b[k])),'Advance a compatible press revision')
  return {paint:b.finish.paint!==a.finish.paint,alloy:b.finish.alloy!==a.finish.alloy,title:b.title!==a.title,hit:b.hit!==a.hit}
}

// Recreate host data from validated values. Never execute code from a handoff.
function binding(folder,plateOnly=false){
  const root=realpathSync(folder),p=get(join(root,'transfer.json'))
  verify(p,'transfer')
  const {job,target,outputs}=p
  need((plateOnly?['blender','blender-ae']:['ae','blender-ae']).includes(target),'Wrong specialist target')
  const plan=transferPlan(job,target,inventory(tools(),{specialists:true}))
  need(sha(print(plan))===outputs['route.json'],'Changed application, tools or route')
  checked(root,'route.json',outputs['route.json'])
  checked(root,'action.json',outputs['action.json'])
  const sound=checked(root,'mix.wav',outputs['mix.wav'])
  readPcm16(readFileSync(sound),48000,job.frames*1600)
  const hybrid=target!=='ae'
  const {parts,...motion}=pressData(job,hybrid)
  need(sha(JSON.stringify({...motion,parts}))===outputs['action.json'],'Action changed')
  const pass=hybrid?checkPasses(root,p):null
  const identity=sha(JSON.stringify([p.hash,pass]))
  const plate=hybrid?join(root,'plates/beauty/0000.png'):null
  return {target,identity,sound,plate,...motion}
}

// Inspect the plate independently of any downstream native finish.
function plateMovie(args){
  need(args.length===2,transferUsage)
  const [folder,out]=args,root=realpathSync(folder)
  const {job,identity,sound}=binding(root,true)
  const {width,height,frames}=job,at=name=>resolve(out,name)
  const ff=argv=>execFileSync('ffmpeg',['-nostdin','-v','error','-n','-xerror',...argv],{timeout:120000,maxBuffer:2000000})
  mkdirSync(out,{mode:0o700})
  const master=at('master.mov'),review=at('review.mp4')
  ff(['-f','lavfi','-i','color=0xf3e7c4:size='+width+'x'+height+':rate=30',
    '-protocol_whitelist','file','-f','image2','-framerate','30','-start_number','0','-i',
    join(root,'plates/beauty/%04d.png'),'-f','wav','-i',sound,
    '-filter_complex','[0:v][1:v]overlay=shortest=1:format=rgb,format=yuv420p[out]',
    '-map','[out]','-map','2:a','-threads','4','-c:v','libx264','-g','1','-qp','14',
    '-c:a','pcm_s16le','-movie_timescale','48000',master])
  const mov=['-protocol_whitelist','file','-f','mov','-i',master]
  need(ff([...mov,'-vn','-f','s16le','pipe:1']).equals(readPcm16(readFileSync(sound),48000,frames*1600).pcm),'Sound drift')
  ff([...mov,'-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart','-movie_timescale','48000',review])
  const streams=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-of','json',review])).streams
  need(streams.some(v=>v.codec_type==='video'&&v.width===width&&v.height===height&&Number(v.nb_read_frames)===frames&&
    v.avg_frame_rate==='30/1')&&streams.some(a=>a.codec_type==='audio'&&Number(a.sample_rate)===48000&&Number(a.start_time)===0),
    'Check plate clocks')
  need(identity===binding(root,true).identity,'Source changed while composing')
  const receipt=seal({schema:1,kind:'plate',identity,master:digest(master),review:digest(review),frames})
  save(at('delivery.json'),print(receipt))
  return {review,hash:receipt.hash,frames}
}

export function revealFrame(job,poses){
  const at=poses.findIndex((p,i)=>i>job.hit&&p.gap>=.45)
  need(at>job.hit&&at+8<job.frames,'Leave room for the imprint to clear')
  return at
}

function bind(args){
  const [input,path,hash,out,prior]=args
  need([4,5].includes(args.length)&&/^[a-f0-9]{64}$/.test(hash)&&/\.aep$/i.test(path)&&
    resolve(path)===realpathSync(path)&&digest(path)===hash,transferUsage)
  const next=binding(input),base=prior?binding(prior):null
  const delta=base?revisionOf(base,next):null
  const code=typeof STUDIO_PRESS_AE==='string'?STUDIO_PRESS_AE:readFileSync(new URL('./press.jsx',import.meta.url),'utf8')
  const request={operation:'eval.run',timeoutMs:60000,args:{code,args:{
    project:realpathSync(path),...next,reveal:revealFrame(next.job,next.poses),prior:base?.identity??null,delta}}}
  need(digest(path)===hash,'Project changed during preflight')
  save(out,JSON.stringify(request))
  return {request:resolve(out),identity:next.identity,project:hash,hash:digest(out),stage:'pending live inspection',hostsStarted:0}
}
