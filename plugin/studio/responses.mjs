// An authored rehearsal for a mechanical product. Only explicit parameters
// enter the renderer. A desk note or selection never invokes this path.
import {execFileSync} from 'node:child_process'
import {writeFileSync,readFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join,resolve} from 'node:path'
import {sha,print,verify} from './spot.mjs'

const check=(ok,m)=>{if(!ok)throw new TypeError(m)}
const save=(path,value)=>writeFileSync(path,print(value),{flag:'wx',mode:0o600})
export function options(project){
  const {spec,scope,revision,extra,paint,maxMs,cents}=project
  check(project.schema===1&&['base','alternatives'].includes(scope)&&Number.isSafeInteger(revision)&&revision>0&&
    Number.isSafeInteger(maxMs)&&maxMs>=1000&&maxMs<=300000&&cents===0,'Set scope, revision, milliseconds and zero spend')
  const scene=spec.scene
  check(spec.audio===null&&scene.object==='press'&&scene.frames>=100&&scene.frames<=180&&scene.hit>=70&&
    scene.hit<=scene.frames-25,'Use an original mechanical press with generated contact sound')
  const base={id:'original',title:'Original',spec}
  if(scope==='base')return [base]
  check(Number.isSafeInteger(extra)&&extra>=6&&extra<=scene.hit-49&&/^#[a-f0-9]{6}$/i.test(paint)&&
    scene.finish.paint.toLowerCase()!==paint.toLowerCase(),'Choose a new shared enamel and a longer read')
  const list=[
    ['still','Front lock',[0,0],0,0],
    ['swing','Side reveal',[-92,21],.075,3],
    ['reverse','Reverse arc',[141,-24],.12,6],
    ['turn','Full turn',[-328,8],.03,1],
    ['profile','Profile',[59,44],.19,10],
    ['return','Over the shoulder',[-173,-10],.02,13]
  ]
  return [base,...list.map(([id,title,orbit,bounce,lead])=>({id,title,
    spec:{...spec,scene:{...scene,revision:scene.revision+1,orbit,bounce,
      hit:scene.hit-extra-lead,finish:{...scene.finish,paint}}}}))]
}

export function explore(project,out){
  const began=performance.now(),list=options(project),folder=resolve(out)
  const rush=fileURLToPath(new URL('./rush.mjs',import.meta.url))
  const {maxMs,revision,spec}=project
  const cuts=[],unique=new Set()
  const budget=()=>{
    const left=Math.floor(maxMs-(performance.now()-began))
    check(left>0,'Rehearsal budget exhausted. Preserve completed previews.')
    return left
  }
  mkdirSync(folder,{mode:0o700})
  save(join(folder,'input.json'),project)
  for(const {id,title,spec:recipe} of list){
    const f=join(folder,id+'.json'),dir=join(folder,id)
    save(f,recipe)
    execFileSync(process.execPath,[rush,'build',f,join(folder,'cache'),dir,'animatic'],
      {timeout:budget(),killSignal:'SIGKILL',stdio:['ignore','pipe','pipe']})
    const record=JSON.parse(readFileSync(join(dir,'rush.json')))
    verify(record,'rush')
    const row=record.rows.find(r=>r.stage==='animatic')
    const hash=sha(readFileSync(join(dir,'animatic.mp4')))
    check(hash===record.outputs['animatic.mp4']&&!unique.has(hash),'Missing, changed or duplicate preview')
    unique.add(hash)
    const source=record.outputs['recipe.json']
    const points=[['front','bridge','Shared enamel'],['handle','arm','Lever and bounce'],
      ['contact','die','Stamp travel'],['stock','card','Stock finish']]
    const samples=row.frames.map(frame=>({tick:frame.f-recipe.scene.hit,
      marks:points.flatMap(([key,id])=>{
        const p=frame.landmarks[key],[x,y]=p.screen
        return p.front===id&&[x,y].every(n=>n>=0&&n<=1)?[{id,x,y}]:[]
      })}))
    const objects=points.map(([,id,control])=>({id,status:'editable',control}))
    const shots=[{id:'strike',source:'press',revision:source,start:0,samples,objects}]
    const hold=recipe.scene.frames-recipe.scene.hit
    cuts.push({id,title,frames:row.frames.length,clip:id+'/animatic.mp4',shots,
      checks:[{name:'Preview',status:'pass',detail:row.frames.length+' frames, contact f'+recipe.scene.hit+
        ', '+hold+' frames from contact through end.'},
        {name:'Detail',status:'weak',detail:'Timing resolution. Check the mark after the die lifts.'},
        {name:'Delivery',status:'missing',detail:'Final rendering and device review pending.'}]})
    budget()
  }
  const deadline=budget()
  const brief={schema:1,id:spec.scene.id,revision,rate:[30,1],cuts,chosen:'original',
    brief:project.brief,intake:'Original code model and generated impact. Select a shot and review the final read.',
    assets:['Press geometry','Enamel and alloy','Procedural contact sound'],
    stage:'Animatic',history:['Source v'+spec.scene.revision+' · '+spec.scene.finish.paint,
      ...(list.length>1?['Shared enamel '+project.paint+' · at least '+project.extra+' more frames after impact']:[])],
    spentMs:maxMs-deadline,budgetMs:maxMs,cents:0}
  save(join(folder,'brief.json'),brief)
  return print({variants:cuts.length-1,spentMs:brief.spentMs,budgetMs:maxMs,cents:0})
}
