// Three-way revisions for portable artwork. The source delivery and manual
// delivery stay immutable. A branch is only playable after full inspection.
import {existsSync,lstatSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {isDeepStrictEqual as equal} from 'node:util'
import {seal,sha,verify,print} from './spot.mjs'
import {passage,passagePainter} from './passage.mjs'
import {sound} from './sound.mjs'
import {readPcm16} from './wav.mjs'
import {printable} from './ink.mjs'

const need=(ok,m)=>{if(!ok)throw new TypeError(m)}
const engine=fileURLToPath(new URL('./production.mjs',import.meta.url))
const hash=h=>typeof h==='string'&&/^[a-f0-9]{64}$/.test(h)
const text=v=>typeof v==='string'&&v.trim()&&v.length<=480&&!/[\x00-\x1f]/.test(v)
const save=(file,data)=>writeFileSync(file,print(data),{flag:'wx',mode:0o600})
const regular=file=>{
  const s=lstatSync(file)
  need(s.isFile()&&s.size<=1e9,'Expected a regular drawing file')
  return readFileSync(file)
}
const json=file=>JSON.parse(regular(file))
const dig=file=>sha(regular(file))
const range=(v,n)=>Array.isArray(v)&&v.length===2&&v.every(Number.isSafeInteger)&&v[0]>=0&&v[1]>v[0]&&v[1]<=n
const inside=(f,list)=>list.some(([a,b])=>a<=f&&f<b)
export function changes(a,b){
  need(a.length===b.length,'Observation count changed')
  const out=[]
  for(let i=0;i<a.length;i++){
    if(a[i]===b[i])continue
    if(out.at(-1)?.[1]===i)out.at(-1)[1]++
    else out.push([i,i+1])
  }
  return out
}

const editable=['headline','copy','tag','lead']
const at=(cards,index,key)=>key==='headline'?cards[index].lines[0]:key==='copy'?cards[index].lines[1]:cards[index][key]??null
function set(cards,index,key,v){
  const card=cards[index]
  if(key==='lead')need(Number.isSafeInteger(v)&&v>=0,'Lead is in frames')
  else need((key==='tag'&&v===null)||printable(v),'Use supported text of at most fourteen characters per line')
  if(key==='headline'||key==='copy')card.lines[key==='headline'?0:1]=v
  else if(v===null)delete card.tag
  else card[key]=v
}
// Addresses use an existing shot and immutable word anchor. No arbitrary JSON paths.
export function merge(base,artist,request){
  const {cards:bc,revision:br,...a}=base,{cards:ac,revision:ar,...b}=artist
  need(base.kind==='passage'&&equal(a,b)&&br<=ar&&bc.length===ac.length&&
    bc.every((c,i)=>c.at===ac[i].at&&c.word===ac[i].word),'Incompatible sources or changed word anchors. Reconcile manually.')
  need(request?.schema===1&&typeof request.branch==='string'&&/^[a-z][a-z0-9-]{0,50}$/.test(request.branch)&&
    text(request.intent)&&Array.isArray(request.edits)&&request.edits.length>0&&request.edits.length<=80&&
    Object.keys(request).every(k=>['schema','branch','base','observed','intent','edits','locks'].includes(k)),
    'Supply a named branch, intent and explicit shot edits')
  const entries=new Map()
  for(const op of request.edits){
    const key=op.shot+'/'+op.field
    need(/^beat-(0|[1-9]\d?)$/.test(op.shot)&&Number(op.shot.slice(5))<bc.length&&editable.includes(op.field)&&
      Object.hasOwn(op,'to')&&!entries.has(key)&&Object.keys(op).every(k=>['shot','field','from','to','resolution'].includes(k)),
      'Use each existing shot and supported field once')
    entries.set(key,op)
  }
  const target=structuredClone(artist),conflicts=[],preserved=[],writes=[],decisions=[]
  for(const [i] of bc.entries())for(const field of editable){
    const shot='beat-'+i,op=entries.get(shot+'/'+field)
    const before=at(bc,i,field),now=at(ac,i,field)
    const manual=before!==now
    if(!op){
      if(manual)preserved.push({shot,field,value:now})
      continue
    }
    need(before===op.from&&before!==op.to,'Stale or unchanged proposed field')
    if(manual&&now!==op.to){
      if(!op.resolution){
        conflicts.push({shot,field,before,now,proposed:op.to})
        continue
      }
      const {choice,observed,reason}=op.resolution
      need(['keep','branch'].includes(choice)&&observed===now&&text(reason),'Resolve the exact observed field explicitly')
      decisions.push({shot,field,choice,observed,reason})
      if(choice==='keep'){
        preserved.push({shot,field,value:now});continue
      }
    }else need(!op.resolution,'Unexpected resolution')
    if(now!==op.to){
      set(target.cards,i,field,op.to)
      writes.push({shot,field,from:now,to:op.to})
    }else preserved.push({shot,field,value:now})
  }
  target.revision+=Number(writes.length>0)
  return {conflicts,preserved,writes,decisions,target}
}

function readDrawing(root){
  const dir=resolve(root),file=name=>join(dir,name)
  for(const name of ['','input','stems'])need(lstatSync(file(name)).isDirectory(),'Use the actual drawing folder')
  const receipt=json(file('delivery.json')),plan=json(file('plan.json')),job=json(file('scene.json'))
  verify(receipt,'drawing');verify(plan,'passage')
  const map=json(file('input/map.json')),take=json(file('input/receipt.json'))
  verify(map,'cut');verify(take,'rough-cut')
  need(take.hash===receipt.input&&take.mapHash===map.hash&&take.sourceHash===map.sourceHash&&
    ['map.json','voice.wav','rough.mov'].every(n=>dig(file('input/'+n))===take.outputs[n]),'Changed footage or source map')
  need(receipt.planHash===plan.hash&&equal(job,plan.job)&&equal(passage(job,map),plan)&&
    receipt.engine===dig(engine)&&receipt.engine===dig(file('production.mjs'))&&
    receipt.graphics.length===plan.scene.format.frames&&receipt.graphics.every(hash),'Unverified drawing or renderer. Rebuild a separate base.')
  for(const name of ['scene.json','master.mov','plan.json','review.mp4','index.html','route.json','stems/dialogue.wav','stems/mix.wav','stems/mix.json','stems/markers.json'])
    need(hash(receipt.outputs[name]),'Incomplete drawing receipt')
  for(const [name,h] of Object.entries(receipt.outputs)){
    need(/^(?:stems\/)?[a-z0-9-]+\.(?:mp4|html|mov|json|wav)$/.test(name)&&dig(file(name))===h,
      'Changed drawing output. Save manual changes as a new rendered delivery.')
  }
  return {receipt,plan,map,job,file}
}

function blocks(pcm,format){
  const {rate:[n,d],frames,channels}=format
  const at=f=>Math.round(f*48000*d/n)*channels*2
  need(pcm.length===at(frames),'Incomplete master audio')
  return Array.from({length:frames},(_,f)=>sha(pcm.subarray(at(f),at(f+1))))
}
const pcm=(wav,fmt)=>readPcm16(wav,48000,fmt.samples).pcm
const schedule=plan=>plan.hits.map(({id,f,sample})=>({id,frame:f,sample}))
const cacheKeys=(plan,pixels,tracks)=>pixels.map((art,i)=>sha(JSON.stringify([art,tracks[i],plan.scene.sourceHash,i])))
export function protect(delta,locks,n){
  need(Array.isArray(locks)&&locks.every(l=>range(l,n)),'Use half-open frame locks')
  const hits=[...delta.picture,...delta.sound].filter(([a,b])=>locks.some(([x,y])=>a<y&&x<b))
  need(!hits.length,'A protected range would change')
}
export function impact(baseFolder,currentFolder,request){
  const old=readDrawing(baseFolder),live=readDrawing(currentFolder)
  need(request.base===old.receipt.hash&&request.observed===live.receipt.hash&&old.receipt.input===live.receipt.input,
    'Stale request. Inspect both branches again.')
  const {conflicts,preserved,writes,decisions,target}=merge(old.job,live.job,request)
  const common={schema:1,kind:'change-plan',request,conflicts,preserved,writes,decisions}
  if(conflicts.length||!writes.length)return seal({...common,state:conflicts.length?'conflict':'unchanged'})
  const plan=passage(target,live.map),brush=passagePainter(plan)
  const fmt=plan.scene.format
  const graphics=Array.from({length:fmt.frames},(_,f)=>sha(brush.paint(f)))
  const dialogue=regular(live.file('stems/dialogue.wav'))
  const track=sound(plan,{dialogue,edits:plan.edits})
  const current=blocks(pcm(regular(live.file('stems/mix.wav')),fmt),fmt)
  const future=blocks(pcm(track.files['mix.wav'],fmt),fmt)
  const picture=changes(live.receipt.graphics,graphics),audio=changes(current,future)
  const oldKeys=cacheKeys(live.plan,live.receipt.graphics,current),newKeys=cacheKeys(plan,graphics,future)
  const before=schedule(live.plan),after=schedule(plan)
  const delta={picture,sound:audio,cache:changes(oldKeys,newKeys),
    objects:[...new Set(writes.flatMap(w=>w.field==='lead'?['carrier','lettering']:['lettering']))],
    layers:plan.scene.shots.flatMap((s,i)=>equal(s,live.plan.scene.shots[i])?[]:[s.id]),
    captions:writes.filter(w=>w.field!=='lead').map(w=>w.shot+'/'+w.field),
    cues:after.flatMap((v,i)=>equal(v,before[i])?[]:[{from:before[i],to:v}]),
    stems:Object.keys(track.files).filter(k=>sha(track.files[k])!==live.receipt.outputs['stems/'+k]),
    assets:[],dialogue:sha(dialogue)}
  protect(delta,request.locks,fmt.frames)
  return seal({...common,state:'ready',target,delta,expected:{plan:plan.hash,graphics:sha(JSON.stringify(graphics)),
    mix:sha(track.files['mix.wav']),keys:sha(JSON.stringify(newKeys))}})
}

function observe(drawing){
  const run=args=>execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-protocol_whitelist','file','-f','mov',
    '-i',drawing.file('master.mov'),...args,'-'],{timeout:120000,maxBuffer:24000000})
  const hashes=String(run(['-map','0:v:0','-fps_mode','passthrough','-f','framehash','-hash','sha256']))
    .trim().split('\n').filter(line=>line.startsWith('0,')).map((line,i)=>{
      const fields=line.split(',').map(s=>s.trim())
      need(Number(fields[2])===i&&hash(fields[5]),'Incomplete frame clock')
      return fields[5]
    })
  const fmt=drawing.plan.scene.format
  need(hashes.length===fmt.frames,'Incomplete decoded master')
  const samples=run(['-map','0:a:0','-f','s16le'])
  need(samples.equals(pcm(regular(drawing.file('stems/mix.wav')),fmt)),'Master audio differs from committed mix')
  return {hashes,tracks:blocks(samples,fmt)}
}

function confirm(source,branch,plan){
  const live=readDrawing(source),next=readDrawing(branch)
  const {request,expected,delta}=plan
  need(live.receipt.hash===request.observed&&live.receipt.input===next.receipt.input&&
    equal(next.job,plan.target)&&next.plan.hash===expected.plan&&
    sha(JSON.stringify(next.receipt.graphics))===expected.graphics&&next.receipt.outputs['stems/mix.wav']===expected.mix&&
    next.receipt.outputs['stems/dialogue.wav']===delta.dialogue,'Unrelated changes or stale delivery. Preserve both versions.')
  const a=observe(live),b=observe(next)
  const keys=cacheKeys(next.plan,next.receipt.graphics,b.tracks)
  const before=schedule(live.plan)
  const actual={picture:changes(a.hashes,b.hashes),sound:changes(a.tracks,b.tracks),
    cache:changes(cacheKeys(live.plan,live.receipt.graphics,a.tracks),keys),
    layers:next.plan.scene.shots.filter((s,i)=>!equal(s,live.plan.scene.shots[i])).map(s=>s.id),
    cues:schedule(next.plan).flatMap((v,i)=>equal(v,before[i])?[]:[{from:before[i],to:v}]),
    stems:Object.keys(next.receipt.outputs).filter(k=>k.startsWith('stems/')&&k!=='stems/mix.json'&&
      next.receipt.outputs[k]!==live.receipt.outputs[k]).map(k=>k.slice(6))}
  protect(actual,request.locks,b.hashes.length)
  need(sha(JSON.stringify(keys))===expected.keys&&Object.entries(actual).every(([k,v])=>equal(v,delta[k])),
    'Decoded master changed outside the forecast or a predicted edit did not render. Keep the playable parent.')
  const locked=b.hashes.filter((_,i)=>inside(i,request.locks)).length
  return seal({schema:1,kind:'branch-receipt',change:plan.hash,parent:live.receipt.hash,delivery:next.receipt.hash,
    observed:actual,frames:b.hashes.length,locked,master:next.receipt.outputs['master.mov'],
    review:next.receipt.outputs['review.mp4'],protection:'Decoded master pictures and PCM. Distribution encodes are separate.'})
}

// Never execute a script from a delivery. Use the installed sibling and pin it.
// Commit a receipt last. If the reply was lost, inspect the branch before any retry.
export function revise(base,live,plan,folder,inspect=false){
  verify(plan,'change-plan')
  need(plan.state==='ready','Resolve conflicts and plan a real change first')
  const dir=resolve(folder),at=n=>join(dir,n)
  const old=readDrawing(live)
  need(plan.request.observed===old.receipt.hash,'Stale parent')
  const parent={hash:old.receipt.hash,file:old.file('review.mp4')}
  if(!existsSync(dir)){
    if(inspect)return {state:'absent',parent}
    need(equal(plan,impact(base,live,plan.request)),'Replan with the exact original and inspected deliveries')
    mkdirSync(dir,{mode:0o700})
    save(at('change.json'),plan)
    save(at('new-scene.json'),plan.target)
    execFileSync(process.execPath,[engine,'redraw',resolve(live),at('movie'),at('new-scene.json')],
      {timeout:280000,stdio:['ignore','pipe','pipe']})
  }
  need(lstatSync(dir).isDirectory()&&equal(json(at('change.json')),plan)&&equal(json(at('new-scene.json')),plan.target),
    'Different branch or changed input. Use a new branch folder.')
  const already=existsSync(at('receipt.json'))
  if(!existsSync(at('movie/delivery.json'))){
    need(!already,'Committed delivery missing. Return to the parent.')
    return {state:'incomplete',parent,retry:'Keep this attempt. Inspect the parent before using a fresh branch.'}
  }
  const receipt=confirm(live,at('movie'),plan)
  if(already)need(equal(json(at('receipt.json')),receipt),'Branch receipt changed')
  else if(!inspect)save(at('receipt.json'),receipt)
  return {state:already||!inspect?'verified':'verified-unrecorded',parent,file:at('movie/review.mp4'),receipt}
}
