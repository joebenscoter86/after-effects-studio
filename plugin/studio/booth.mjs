// Only for a supervised, explicitly named, clean and empty scratch AEP.
// No project switch, queue cleanup, retries, arbitrary source or remote calls.
import {spawn,execFileSync} from 'node:child_process'
import {createInterface} from 'node:readline'
import {existsSync,mkdirSync,readFileSync,realpathSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {begin,checkpoint,resume} from './run.mjs'
import {routeSequence} from './routes.mjs'
import {tools} from './draw.mjs'
const base=dirname(fileURLToPath(import.meta.url))
const requireOk=(test,message)=>{if(!test)throw Error(message)}
const read=path=>JSON.parse(readFileSync(path))

// One pending request. A broken connection can never cause a second dispatch.
function controller(){
  const child=spawn(process.execPath,[join(base,'start.mjs')],{cwd:dirname(base),stdio:['pipe','pipe','inherit']})
  const lines=createInterface({input:child.stdout})
  let current=0,waiting
  function fail(error){waiting?.reject(error)}
  child.on('error',fail)
  child.stdin.on('error',fail)
  child.on('close',()=>fail(Error('Controller stopped. Inspect the live project.')))
  lines.on('line',line=>{
    try{
      const event=JSON.parse(line)
      if(waiting&&event.id===current){
        if(event.error)fail(Error(event.error.message))
        else waiting.resolve(event.result)
      }
    }catch(e){fail(e)}
  })
  function send(data){child.stdin.write(JSON.stringify({jsonrpc:'2.0',...data})+'\n')}
  async function ask(method,params,timeout=30000){
    requireOk(!waiting,'Another operation is pending.')
    let timer
    try{
      return await new Promise((resolve,reject)=>{
        waiting={resolve,reject}
        timer=setTimeout(()=>reject(Error('Uncertain response. Inspect before continuing.')),timeout)
        send({id:++current,method,params})
      })
    }finally{clearTimeout(timer);waiting=undefined}
  }
  return {
    async connect(){
      await ask('initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'comp-room-sequence',version:'1'}})
      send({method:'notifications/initialized',params:{}})
    },
    async call(name,args){
      const response=await ask('tools/call',{name,arguments:args},(args.timeoutMs??30000)+15000)
      const raw=response.content?.filter(p=>p.type==='text').map(p=>p.text).join('\n')
      requireOk(raw&&!response.isError,raw?.slice(0,700)||'Invalid native response.')
      const packet=JSON.parse(raw)
      requireOk(packet.ok!==false&&packet.result?.ok!==false&&packet.result?.value?.ok!==false,raw.slice(0,700))
      return packet
    },
    close(){child.stdin.end()}
  }
}

export async function booth(args,{digest,save,build}){
  const [folder,target,fingerprint,limit,consent]=args,ms=Number(limit)
  requireOk(args.length===5&&consent==='--confirm-empty-scratch'&&/^[0-9a-f]{64}$/.test(fingerprint)&&
    Number.isSafeInteger(ms)&&ms>0&&ms<=14400000,'Expected sequence folder, saved empty AEP, its SHA-256, max milliseconds and --confirm-empty-scratch.')
  const root=realpathSync(folder),project=realpathSync(target)
  requireOk(project===resolve(target)&&/\.aep$/i.test(project)&&digest(project)===fingerprint,'Wrong saved scratch project.')
  const record=read(join(root,'sequence.json'))
  const jsx=readFileSync(join(base,'../library/scripts/studio.jsx'),'utf8')
  const data=['original','revision'].map((version,i)=>{
    const path=join(root,version+'.json'),g=read(path)
    requireOk(record.outputs?.[i]?.hash===g.hash&&record.identity===g.planHash&&g.root==='Sequence '+version+' '+record.identity.slice(0,10)&&
      g.speaker===null&&g.layers.length===g.media.length&&g.media.length>0&&g.media.length<=32&&
      g.layers.every((l,j)=>l.media===g.media[j].id&&!l.art&&!l.text)&&g.audio.path===join(root,version+'.wav'),'Unexpected plate sequence.')
    return {version,path,g,expected:{path,project,hash:g.hash,root:g.root}}
  })
  const verify=d=>{
    const hash=execFileSync(process.execPath,[join(base,'finish.mjs'),'verify',d.path],{timeout:60000,encoding:'utf8'}).trim()
    requireOk(hash===d.g.hash,'Changed sequence or media.')
  }
  data.forEach(verify)
  const code=tools()
  const routing=data.map(d=>routeSequence(d.g,code))
  const identity={owner:'scratch',build:build(),project,controller:'comp-room-sequence'}
  const steps=data.flatMap(({version})=>[
    {id:version+'-build',before:'Saved baseline and verified sources',after:'Inspected and saved comp',ms:120000,cents:0},
    {id:version+'-deliver',before:'Inspected and saved comp',after:'Decoded export and idle queue',ms:720000,cents:0,output:version+'.mp4',playable:true}
  ])
  const job={schema:1,...identity,approved:true,steps,inputs:['sequence.json','original.json','revision.json','original.wav','revision.wav'],
    limits:{ms,cents:0,attempts:4}}
  const journal=join(root,'native'),file=join(journal,'run.json')
  mkdirSync(journal,{mode:0o700})
  save(join(journal,'routes.json'),routing)
  const run=await begin(job,join(root,'sequence.json'),journal)
  save(file,run)
  const host=controller(),started=Date.now()
  let serial=0
  const call=async(name,args={})=>{
    const result=await host.call(name,args)
    save(join(journal,String(++serial).padStart(3,'0')+'-'+name+'.json'),result)
    return result
  }
  const op=(operation,args={},timeoutMs=60000)=>call('ae_do',{operation,args,timeoutMs})
  let items=0,baseline=fingerprint
  async function inspect(allowDirty=false){
    const state=await op('render.status'),p=state.context.project
    requireOk(p?.file===project&&(allowDirty||p.dirty===false)&&p.numItems===items&&state.result.rendering===false&&
      state.result.numItems===0&&digest(project)===baseline,'Project, disk copy or queue changed. Inspect before continuing.')
    return p
  }
  async function live(d,write=false){
    const body=write?'var g=CRStudio.readGraph(args.path); return CRStudio.apply(g,args);':'return CRStudio.inspectFilm(args.path,args);'
    const packet=await op('eval.run',{code:jsx+'\n'+body,args:d.expected})
    const state=packet.result.value??packet.result
    requireOk(state.hash===d.g.hash&&state.compId&&(!d.expected.compId||state.compId===d.expected.compId),'Unexpected project binding.')
    if(write)d.expected.compId=state.compId
    else requireOk(state.layers===d.g.layers.length+1&&state.tracks.length===d.g.media.length&&state.audio,'Incomplete live timeline.')
    return state
  }
  async function persist(){
    if((await inspect(true)).dirty){
      await call('ae_save_project')
      baseline=digest(project)
    }
    await inspect()
  }
  const completed=[]
  try{
    await host.connect()
    await call('ae_version_info');await call('ae_context');await call('ae_catalog')
    for(const category of ['eval','project','render'])await call('ae_catalog',{category})
    await inspect()
    for(let i=0;i<steps.length;i++){
      const step=steps[i],d=data[Math.floor(i/2)],render=i%2===1
      const view=await resume(file)
      requireOk(view.next==='preflight'&&view.step===step.id,view.reason||'Inspect journal.')
      verify(d)
      await inspect()
      if(render)await live(d)
      const mark=(phase,state,extra={})=>checkpoint(file,{...identity,op:view.op,phase,state,...extra},save)
      const t=Date.now()
      requireOk((await mark('sent',step.before)).dispatch,'Dispatch refused.')
      if(!render){
        await live(d,true)
        items+=d.g.media.length+3
        await live(d)
        save(join(journal,d.version+'-binding.json'),d.expected)
      }else{
        const lint=await op('project.lint')
        requireOk(lint.result.findings?.length===0,'Review project lint before export.')
        const outputPath=join(root,step.output)
        requireOk(!existsSync(outputPath),'Output already exists.')
        const result=(await op('render.deliver',{comp:d.expected.compId,preset:'vertical-reel',outputPath},660000)).result
        requireOk(result.check?.passed&&result.outputPath===outputPath&&!result.fallback,'Inspect the export and preset.')
        const report=JSON.parse(execFileSync(process.execPath,[join(base,'verify-export.mjs'),outputPath],{timeout:90000,encoding:'utf8'}))
        save(join(journal,d.version+'-decode.json'),report)
        requireOk(report.fullDecodePassed===true,'Incomplete decode.')
      }
      await live(d)
      await persist()
      await mark('observed',step.after,{ms:Date.now()-t})
      await inspect()
      await live(d)
      verify(d)
      await mark('verified',step.after)
      completed.push({step:step.id,comp:d.expected.compId,ms:Date.now()-t,project:baseline})
    }
    const result={completed,elapsedMs:Date.now()-started,status:await resume(file)}
    requireOk(result.status.next==='done','Inspect handoff.')
    save(join(journal,'result.json'),result)
    return result
  }catch(error){
    save(join(journal,'stop.json'),{completed,reason:error.message,elapsedMs:Date.now()-started,action:'Inspect project and journal. Do not replay.'})
    throw error
  }finally{host.close()}
}
