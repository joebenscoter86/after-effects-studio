// A planning decision is separate from installation evidence and from consent
// for a project write. Native executables are never invoked during discovery.
import {execFileSync} from 'node:child_process'
import {existsSync,lstatSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {seal,verify,sha} from './spot.mjs'

const need=(v,m)=>{if(!v)throw new TypeError(m)}
const label=v=>typeof v==='string'&&v.trim().length>0&&v.length<=255
const token=v=>label(v)&&/^[a-zA-Z0-9_][a-zA-Z0-9_.-]*$/.test(v)
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const unique=a=>Array.isArray(a)&&new Set(a).size===a.length
const digest=value=>sha(JSON.stringify(value))
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const choices=['code','ae','blender','blender-ae']
const conventions={origin:'top left',axes:'right, down',stage:'normalized',timing:'zero-based frames, exclusive ends',
  samples:'nearest absolute edge',sound:'48000 Hz PCM',rotation:'clockwise degrees',pixelAspect:1}
function fields(o,names){
  need(o&&Object.getPrototypeOf(o)===Object.prototype&&Object.keys(o).every(k=>names.split(' ').includes(k)),
    'Expected fields '+names)
}
function installation(folder,binary){
  const mac=join(folder,'Contents','MacOS',binary)
  if(!existsSync(mac))return null
  const manifest=join(folder,'Contents','Info.plist')
  let version
  try{version=execFileSync('/usr/bin/plutil',['-extract','CFBundleShortVersionString','raw','-o','-',manifest],
    {encoding:'utf8',timeout:3000,stdio:['ignore','pipe','ignore']}).trim()}catch{return null}
  return label(version)?{version,location:folder,verified:'files-only'}:null
}
export function inventory(code,{specialists=false}={}){
  verify(code,'tools')
  let ae=null,blender=null
  if(specialists&&process.platform==='darwin'&&existsSync('/Applications')){
    const apps=readdirSync('/Applications').sort().reverse()
    for(const name of apps.filter(s=>/^Adobe After Effects \d{4}$/.test(s))){
      ae=installation(join('/Applications',name,name+'.app'),'After Effects')
      if(ae)break
    }
    blender=installation('/Applications/Blender.app','Blender')
  }
  return seal({schema:1,kind:'capabilities',scope:specialists?'standard-installations':'code-only',
    code,ae,blender})
}

function checkInventory(c){
  verify(c,'capabilities')
  need(['code-only','standard-installations','simulation','requested-bridge'].includes(c.scope),'Unknown inventory scope')
  verify(c.code,'tools')
  need(Array.isArray(c.code.missing),'Missing codec check')
  for(const host of ['ae','blender']){
    const item=c[host]
    if(item===null)continue
    const basis=c.scope==='simulation'?'simulated':c.scope==='requested-bridge'?'pending-inspection':'files-only'
    need(c.scope!=='code-only'&&label(item?.version)&&item.verified===basis,
      'Invalid '+host+' capability')
  }
}

function checkScene(scene){
  const {format,shots,objects}=scene
  need(scene.schema===1&&token(scene.id)&&Array.isArray(shots)&&shots.length>0&&shots.length<=250&&
    Array.isArray(objects)&&objects.length>0&&objects.length<=1000,'Expected a versioned scene with shots and objects')
  need(format?.audioHz===48000&&Number.isSafeInteger(format.frames)&&format.frames>0&&
    [format.width,format.height].every(v=>Number.isSafeInteger(v)&&v>0&&v<=16384)&&
    Array.isArray(format.rate)&&format.rate.length===2&&format.rate.every(v=>Number.isSafeInteger(v)&&v>0&&v<=1000000)&&
    Number.isSafeInteger(format.frames*format.audioHz*format.rate[1]),'Invalid format or audio clock')
  need(objects.every(o=>token(o.id)&&token(o.kind))&&unique(objects.map(o=>o.id)),'Use unique objects')
  need(shots.every(({id,span},i)=>token(id)&&Array.isArray(span)&&span.length===2&&
    span[0]===(i?shots[i-1].span[1]:0)&&Number.isSafeInteger(span[1])&&span[1]>span[0])&&
    unique(shots.map(s=>s.id))&&shots.at(-1).span[1]===format.frames,'Partition the complete shot clock')
}

const roles=['model','type','graphic','footage']
const outputs=['movie','aep','blend']
const edits=['source','native-text','native-shape','mesh','linked','baked']
function dependencies(assets,root,digestFile){
  need(Array.isArray(assets)&&assets.length<=500&&unique(assets.map(a=>a.id)),'Duplicate asset')
  const records=new Map()
  for(const a of assets){
    fields(a,'id file sha256 kind')
    need(token(a.id)&&token(a.file)&&hash(a.sha256)&&['font','recording','art','cache','sound'].includes(a.kind),'Invalid asset')
    const path=join(root,a.file)
    let error
    try{
      if(!lstatSync(path).isFile()||digestFile(path)!==a.sha256)error='changed'
    }catch{error='missing'}
    records.set(a.id,{...a,state:error??'available'})
  }
  return records
}

function planShot(shot,spec,scene,assets,caps){
  fields(spec,'id objects assets need effects prefer alpha color')
  const {objects,assets:ids=[],need:requires=['movie'],effects=[],prefer=[],alpha='opaque',color='sdr-default'}=spec
  need(unique(ids)&&ids.every(k=>assets.has(k))&&unique(requires)&&requires.length>0&&requires.every(k=>outputs.includes(k))&&
    unique(effects)&&effects.every(token)&&unique(prefer)&&prefer.every(k=>['ae','blender','code'].includes(k))&&
    ['opaque','straight','premultiplied'].includes(alpha)&&['sdr-default','rec709','srgb','linear'].includes(color),
    'Invalid assets, format or promises for '+shot.id)
  need(Array.isArray(objects)&&objects.length&&unique(objects.map(o=>o.id)),'Declare each shot object once')
  const referenced=objects.map(o=>{
    fields(o,'id role edit')
    const found=scene.objects.find(item=>item.id===o.id)
    need(found&&roles.includes(o.role)&&edits.includes(o.edit),'Unknown object, role or edit promise')
    return found
  })
  const bound=ids.map(k=>assets.get(k))
  const attempts=choices.map(name=>{
    const ae=name.includes('ae'),blender=name.includes('blender')
    const reasons=[]
    if(caps.code.missing.length)reasons.push('Missing review tools '+caps.code.missing.join(', '))
    for(const dep of bound){
      if(dep.state!=='available')reasons.push(dep.state+' '+dep.kind+' '+dep.id)
      if(dep.kind==='font'&&!ae&&!blender)reasons.push('This code renderer uses its built-in lettering')
    }
    if(ae&&!caps.ae)reasons.push('After Effects unavailable')
    if(blender&&!caps.blender)reasons.push('Blender unavailable')
    if(!ae&&requires.includes('aep'))reasons.push('An editable AEP requires After Effects')
    if(!blender&&requires.includes('blend'))reasons.push('A blend file requires Blender')
    if(!ae&&!blender&&(alpha!=='opaque'||color!=='sdr-default'))reasons.push('Current code finish uses opaque SDR defaults only')
    for(const fx of effects){
      if(fx==='native-type'&&ae||fx==='cycles'&&blender||fx==='paths'||fx==='linked-media'||['extract','passage','solid'].includes(fx)&&name==='code')continue
      reasons.push('Unsupported effect '+fx)
    }
    const controls=objects.map(({id,role,edit})=>{
      let control=role==='footage'?'linked':role==='model'&&blender?'mesh':role==='type'&&ae?'native-text':
        role==='graphic'&&ae?'native-shape':'source'
      if(edit!=='source'&&edit!=='baked'&&edit!==control)reasons.push(id+' requires '+edit)
      if(role==='footage'&&edit==='source')reasons.push(id+' is linked footage')
      if(edit==='baked')control='baked'
      const owner=role==='footage'?'media':control==='mesh'?'blender':control.startsWith('native-')?'ae':
        name==='blender'?'blender':'code'
      return {id,role,owner,control,linkedInAe:ae&&['blender','code','media'].includes(owner)}
    })
    const used=['code',...(blender?['blender']:[]),...(ae?['ae']:[])]
    const score=prefer.reduce((s,k,i)=>s+(used.includes(k)?10*(prefer.length-i):0),0)-used.length
    return {name,score,used,controls,reasons}
  })
  const selected=attempts.filter(a=>!a.reasons.length).sort((a,b)=>b.score-a.score)[0]
  const {rate,audioHz}=scene.format
  const samples=shot.span.map(f=>Math.round(f*audioHz*rate[1]/rate[0]))
  const relevant=(scene.events??[]).filter(e=>e.span[0]<shot.span[1]&&e.span[1]>shot.span[0])
  const signature=digest({id:scene.id,format:scene.format,style:scene.style,shot,objects:referenced,events:relevant,
    words:(scene.words??[]).filter(w=>w.f>=shot.span[0]&&w.f<shot.span[1]),source:scene.sourceHash,
    locks:(scene.locks??[]).filter(l=>l.shot===shot.id),spec,assets:bound.map(({state,...rest})=>rest)})
  const rejected=attempts.filter(a=>a!==selected).map(a=>({name:a.name,
    reasons:a.reasons.length?a.reasons:['Lower preference or unnecessary application']}))
  const route=selected?{name:selected.name,objects:selected.controls,
    tools:selected.used.map(k=>[k,k==='code'?caps.code.hash:caps[k].version]),
    reason:requires.join(' + ')+(prefer.length?' with preference '+prefer.join(', '):' with the fewest necessary applications')}:null
  return {id:shot.id,span:shot.span,samples,signature,assets:bound,requires,effects,alpha,color,route,rejected}
}

// Keep the original scene readable. A route is a versioned sidecar,
// never an in-place migration of either a scene or an approved render.
export function route(work,caps,{root='.',digestFile,previous}={}){
  checkInventory(caps)
  fields(work,'schema scene shots assets preserve')
  need(work.schema===1,'Invalid route request')
  const {scene,shots,assets=[],preserve=[]}=work
  checkScene(scene)
  need(Array.isArray(shots)&&shots.length===scene.shots.length&&shots.every((s,i)=>s.id===scene.shots[i].id),
    'Use every scene shot in order')
  const files=dependencies(assets,root,digestFile)
  if(previous){
    verify(previous,'route')
    need(previous.id===scene.id,'Cannot reuse a different project')
    need((previous.scope==='simulation')===(caps.scope==='simulation'),'Keep simulated and local decisions separate')
    for(const prior of previous.shots.filter(s=>s.approval)){
      const pin=preserve.find(p=>p.id===prior.id)
      need(pin&&pin.approval===prior.approval&&pin.sha256===prior.artifact.sha256,
        'Keep the existing approval and artifact or start a separate proposal')
    }
  }
  need(Array.isArray(preserve)&&unique(preserve.map(p=>p.id))&&preserve.every(p=>shots.some(s=>s.id===p.id)),'Unknown preserved shot')
  const decisions=scene.shots.map((shot,i)=>{
    const decision=planShot(shot,shots[i],scene,files,caps)
    const prior=previous?.shots.find(r=>r.id===shot.id)
    const keep=preserve.find(p=>p.id===shot.id)
    if(keep){
      fields(keep,'id file sha256 approval')
      need(prior?.route&&token(keep.file)&&hash(keep.sha256)&&label(keep.approval),'Provide a previous route, artifact hash and approval')
      const [artifact]=dependencies([{id:'approved',kind:'cache',file:keep.file,sha256:keep.sha256}],root,digestFile).values()
      const ok=artifact.state==='available'&&prior.signature===decision.signature&&
        decision.assets.every(a=>a.state==='available')
      return {...decision,state:ok?'preserve':'hold',route:ok?prior.route:null,artifact,approval:keep.approval,
        reason:ok?'Use approved bytes without rebuilding':'Approved input changed. Preserve prior work and resolve the mismatch.'}
    }
    if(!decision.route)return {...decision,state:'hold',reason:'No available route meets every promise.'}
    const stable=prior&&prior.signature===decision.signature&&same(prior.route,decision.route)
    return {...decision,state:stable?'unchanged':prior?'replan':'plan'}
  })
  return seal(structuredClone({schema:1,kind:'route',id:scene.id,sceneHash:digest(scene),requestHash:digest(work),
    inventory:caps.hash,scope:caps.scope,conventions,format:scene.format,previous:previous?.hash??null,
    status:decisions.some(s=>s.state==='hold')?'hold':'planned',shots:decisions}))
}

// Execution is opt-in through a dedicated adapter. A proposal, even a sealed
// one, is never user consent. Check job, current dependencies and promises.
export function requireRoute(plan,work,caps,expected,context){
  verify(plan,'route')
  verify(caps,'capabilities')
  need(caps.scope!=='simulation'&&plan.scope!=='simulation','Simulations cannot run')
  const now=route(work,caps,context)
  need(plan.hash===now.hash&&plan.status==='planned'&&
    plan.shots.every((s,i)=>!['hold','preserve'].includes(s.state)&&s.route?.name===expected&&
      s.signature===now.shots[i]?.signature&&same(s.route,now.shots[i].route)),
    'Route changed or unavailable. Keep approved work and replan affected shots.')
}

export function routeDrawing(plan,code,recording){
  const caps=inventory(code)
  const scene={...plan.scene,sourceHash:recording,objects:[...plan.scene.objects,
    ...(plan.kind==='passage'?[]:[{id:'heading',kind:'type',open:plan.job.open,result:plan.job.result}]),
    {id:'presenter',kind:'footage',focus:plan.job.focus,panel:plan.job.panel,span:plan.job.span}]}
  const objects=scene.objects.map(o=>({id:o.id,role:o.kind==='footage'?'footage':o.kind==='type'?'type':'graphic',
    edit:o.kind==='footage'?'linked':'source'}))
  const work={schema:1,scene,shots:scene.shots.map(s=>({id:s.id,objects,effects:[plan.kind]}))}
  const result=route(work,caps)
  requireRoute(result,work,caps,'code')
  return result
}

// Legacy native mode explicitly requests the bridge. Never infer a live
// project from an installed application. The booth still needs its own
// consent, disk fingerprint and live project/queue checks before writing.
export function routeSequence(graph,code){
  const caps=seal({schema:1,kind:'capabilities',scope:'requested-bridge',code,blender:null,
    ae:{version:'inspect live host',verified:'pending-inspection'}})
  const scene={schema:1,id:'sequence',sourceHash:graph.hash,format:graph.format,
    shots:graph.layers.map((l,i)=>({id:'shot-'+i,span:l.span})),
    objects:graph.media.map((m,i)=>({id:'media-'+i,kind:'footage',label:m.id,sha256:m.sha256}))}
  need(graph.layers.every((l,i)=>l.media===graph.media[i]?.id),'Changed layer binding')
  const work={schema:1,scene,shots:scene.shots.map((s,i)=>({id:s.id,need:['aep','movie'],
    effects:['linked-media'],objects:[{id:'media-'+i,role:'footage',edit:'linked'}]}))}
  const result=route(work,caps)
  requireRoute(result,work,caps,'ae')
  return result
}
