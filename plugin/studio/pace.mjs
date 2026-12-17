// The listener identifies complete thoughts that can serve the same beat.
// The editor chooses performances and breathing room. No word-level collage.
import {mkdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {record,prompts} from './editorial.mjs'
import {seal} from './spot.mjs'
import {input,validateSources,mapCut,cut} from './cut.mjs'
import {comparison} from './pace-page.mjs'

const need=(ok,why)=>{if(!ok)throw new TypeError(why)}
const label=v=>typeof v==='string'&&v.trim().length>0&&v.length<=1000
const id=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,59}$/.test(v)
const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi
const unique=a=>Array.isArray(a)&&new Set(a).size===a.length
const crosses=([a,b],[c,d])=>a<d&&b>c
const sum=a=>a.reduce((s,v)=>s+v,0)
const mean=a=>sum(a)/a.length
const duration=([a,b])=>b-a
const modes=['restrained','brisk']
function shape(o,names){
  need(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>names.split(' ').includes(k)),'Check fields. Expected '+names)
}

// Measure a 16 kHz per-channel proxy. Absolute sample edges follow the source
// clock even at fractional fps. Avoid phase cancellation on stereo recordings.
export function envelope(buffer,channels,frames,[n,d]){
  const edge=i=>Math.round(i*d*16000/n)
  need(buffer.length>=2*channels*(edge(frames)-1),'Audio ends early. Conform the take first.')
  const levels=[]
  for(let i=0;i<frames;i++){
    const a=edge(i)*channels,b=Math.min(edge(i+1)*channels,buffer.length/2)
    let energy=0
    for(let j=a;j<b;j++)energy+=(buffer.readInt16LE(j*2)/32768)**2
    levels.push(Math.round(10*Math.log10(1e-10+energy/(b-a))))
  }
  return levels
}

function listen(lock,brief,meters){
  const sources=validateSources(lock),accounts=[],rows=new Map()
  const rate=lock.format.rate[0]/lock.format.rate[1]
  need(!lock.locked,'Locked performance. Keep the original take.')
  shape(brief,'schema sourceHash thesis method passages beats keep remove preferredHook targetSeconds maxCuts punch inserts prefer')
  need(brief.schema===1&&brief.sourceHash===lock.hash,'Stale editorial brief. Check the source lock.')
  need(Array.isArray(brief.passages)&&brief.passages.length>0&&brief.passages.length<=96,'Supply 1 to 96 source passages')
  for(const p of brief.passages){
    shape(p,'id source span point evidence basis dispute resolution restart')
    need(id(p.id)&&sources.get(p.source)?.role==='take'&&(!p.dispute||label(p.dispute))&&(!p.resolution||label(p.resolution))&&
      (p.restart===undefined||typeof p.restart==='boolean'),'Check source, editorial notes and passage id')
  }
  for(const asset of sources.values()){
    if(asset.role!=='take')continue
    const levels=meters.get(asset.id)
    need(levels?.length===asset.frames&&levels.every(Number.isFinite),'Missing level measurements for '+asset.id)
    const claims=brief.passages.filter(p=>p.source===asset.id)
    const account=record('intent',asset.sha256,{frames:asset.frames,rate:lock.format.rate},
      {method:brief.method,thesis:brief.thesis,claims})
    accounts.push(account)
    for(const c of claims){
      need(!rows.has(c.id),'Repeated passage '+c.id)
      const [a,b]=c.span
      const words=asset.words.filter(w=>crosses([w.f,w.end],c.span))
      need(words.every(w=>w.f>=a&&w.end<=b),'Passage divides a word in '+c.id)
      const copy=words.map(w=>w.w).join(' ')
      const flags=prompts(copy)
      const low=words.filter(w=>w.confidence!=null&&w.confidence<.7).map(w=>w.w)
      const disputed=c.basis==='uncertain'||!!c.dispute||low.length>0
      const unresolved=disputed&&!(c.basis==='confirmed'&&label(c.resolution))
      const sorted=levels.slice(a,b).sort((u,v)=>u-v)
      const level=sorted[Math.floor(sorted.length*.93)]
      const gate=Math.max(-58,Math.min(-38,level-26))
      // The transcript protects every word. Search only near it for tails,
      // breaths and release consonants, not a slate or cough far from speech.
      let left=words[0]?.f??a,right=words.length?Math.max(...words.map(w=>w.end)):b
      const gap=Math.max(2,Math.round(.10*rate))
      for(let i=left-1;i>=a&&left-i<=gap;i--)if(levels[i]>gate)left=i
      for(let i=right;i<b&&i-right<gap;i++)if(levels[i]>gate)right=i+1
      const intervals=[]
      for(let i=left;i<right;){
        if(levels[i]>gate){i++;continue}
        const start=i++
        while(i<right&&levels[i]<=gate)i++
        if(i-start>=rate*.18)intervals.push([start,i])
      }
      const rules=lock.rules.filter(r=>r.source===asset.id&&crosses(r.span,c.span))
      for(const r of rules.filter(r=>r.mode==='keep')){
        left=Math.min(left,Math.max(a,r.span[0]))
        right=Math.max(right,Math.min(b,r.span[1]))
      }
      for(const s of brief.inserts??[]){
        if(s.over?.source!==asset.id)continue
        const x=s.over.frame,y=x+duration(s.span)
        if(crosses(c.span,[x,y])){left=Math.min(left,Math.max(a,x));right=Math.max(right,Math.min(b,y))}
      }
      const pinned=rules.some(r=>r.mode==='keep')
      const forbidden=rules.filter(r=>r.mode==='omit')
      const excluded=forbidden.some(r=>crosses(r.span,[left,right]))
      const limits=[Math.max(a,...forbidden.filter(r=>r.span[1]<=left).map(r=>r.span[1])),
                    Math.min(b,...forbidden.filter(r=>r.span[0]>=right).map(r=>r.span[0]))]
      const speed=words.length*rate/(right-left)
      rows.set(c.id,{...c,copy,flags,low,unresolved,core:[left,right],limits,gate,level,
        speed:Math.round(speed*100)/100,pauses:intervals,pinned,excluded})
    }
  }
  return {rows,accounts,rate}
}

function candidateSpan(row,levels,rate,brisk,hold,ratio){
  const [a,b]=row.limits,[l,r]=row.core
  const min=Math.max(1,Math.ceil(rate*.04))
  const room=Math.min(b-r,Math.max(min,Math.ceil(rate*hold)))
  need(room>=Math.ceil(rate*hold),'Too little room for the requested hold after '+row.id)
  // Protect the actual word range, then seek a quiet pair of frames close to
  // the desired handles. A cut can tighten dead air but cannot eat the line.
  function edge(lo,hi,want){
    let best=lo,cost=Infinity
    for(let i=lo;i<=hi;i++){
      const db=Math.max(levels[i-1]??-100,levels[i]??-100)
      const value=Math.abs(i-want)+Math.max(0,db-row.gate)*.65
      if(value<cost){best=i;cost=value}
    }
    return best
  }
  const lead=Math.max(min,Math.round(rate*(brisk?.07:.15)*ratio))
  const tail=Math.max(room,Math.round(rate*(brisk?.09:.23)*ratio))
  const slack=Math.round(rate*.06*ratio)
  const start=edge(Math.max(a,l-lead-slack),Math.max(a,l-min),l-lead)
  const end=edge(r+room,Math.min(b,r+tail+slack),r+tail)
  return [start,end]
}

function shortlist(brief,rows,rate){
  const {beats,keep=[],remove=[],maxCuts=999,targetSeconds=170,prefer='restrained',punch,inserts=[]}=brief
  need(unique(keep)&&unique(remove)&&[...keep,...remove].every(k=>rows.has(k)),'Unknown or repeated passage pin')
  need(Number.isFinite(targetSeconds)&&targetSeconds>0&&targetSeconds<=170&&int(maxCuts,0,999)&&modes.includes(prefer),'Invalid duration, cut limit or preference')
  if(punch!==undefined){
    shape(punch,'zoom x y')
    need(Number.isFinite(punch.zoom)&&punch.zoom>1&&punch.zoom<=1.35&&[punch.x,punch.y].every(n=>Number.isFinite(n)&&n>=0&&n<=1),'Invalid focus or zoom')
  }
  need(Array.isArray(beats)&&beats.length>0&&unique(beats.map(b=>b.id)),'Supply ordered, distinct story beats')
  need(Array.isArray(inserts)&&inserts.length<=100,'Invalid inserts')
  const seen=new Set()
  let count=1
  const pool=beats.map((beat,index)=>{
    shape(beat,'id choices optional hold emphasis')
    need(id(beat.id)&&unique(beat.choices)&&beat.choices.length>0&&
      (beat.hold===undefined||Number.isFinite(beat.hold)&&beat.hold>=0&&beat.hold<=10)&&
      ['optional','emphasis'].every(k=>beat[k]===undefined||typeof beat[k]==='boolean'),'Invalid beat '+beat.id)
    if(!index&&brief.preferredHook!==undefined)need(beat.choices.includes(brief.preferredHook),'Preferred hook is not an opening choice')
    const all=beat.choices.map(k=>{
      need(rows.has(k)&&!seen.has(k),'Unknown or reused performance '+k)
      seen.add(k)
      return rows.get(k)
    })
    const forced=all.filter(r=>keep.includes(r.id)||r.pinned)
    need(forced.length<=1,'Conflicting keep pins in '+beat.id)
    const options=(forced.length?forced:all).filter(r=>!r.excluded&&!r.restart&&!r.unresolved&&r.copy&&r.level> -65&&
      !remove.includes(r.id)&&r.limits[1]-r.core[1]>=Math.ceil(rate*(beat.hold??0)))
    if(beat.optional&&!forced.length&&index)options.push(null)
    need(options.length,'No usable performance for '+beat.id+'. Check pins, hold, speech and disputed words in '+all.map(r=>r.id).join(', '))
    count*=options.length
    need(count<=2048,'Narrow this brief to at most 2048 alternative sequences.')
    return options
  })
  for(const r of rows.values())need(seen.has(r.id)||r.restart&&!r.pinned&&!keep.includes(r.id),'Account for passage '+r.id)
  return pool
}

function choose(lock,brief,data,meters,pool,mode){
  const {rows,rate}=data,brisk=mode==='brisk'
  const {beats,inserts=[],maxCuts=999,targetSeconds=170}=brief
  let best,shortest=Infinity,leastCuts=Infinity,issue
  const alternatives=[]
  // Search whole claims only. Penalize an unexplained jump between levels,
  // not a deliberately held pause inside one performance.
  function visit(selected,score,previous){
    const i=selected.length
    if(i===pool.length){alternatives.push({selected,score});return}
    for(const r of pool[i]){
      const value=!r?0:
        (i===0&&r.id===brief.preferredHook?80:0)+(beats[i].optional&&i?(brisk?-16:14):0)
        -Math.abs((brisk?3.6:2.9)-r.speed)*1.6-Math.abs((brisk?-17:-21)-r.level)*.22
        -(previous?Math.abs(previous.level-r.level)*.25:0)-(brisk?duration(r.core)/rate:0)
      visit([...selected,r],score+value,r??previous)
    }
  }
  visit([],0,null)
  alternatives.sort((a,b)=>b.score-a.score)
  for(const {selected,score} of alternatives){
    if(best&&best.score>=score)break
    for(const ratio of [1,.66,0]){
      const clips=[],selection=[],chosen=new Set()
      const push=(r,span,keep,reason,punch)=>{
        if(duration(span))clips.push({id:'part-'+clips.length,source:r.source,span,keep,reason,...(punch?{punch}:{})})
      }
      for(const [i,r] of selected.entries()){
        if(!r)continue
        chosen.add(r.id)
        const beat=beats[i],levels=meters.get(r.source)
        const span=candidateSpan(r,levels,rate,brisk,beat.hold??0,ratio)
        const punch=brisk&&beat.emphasis?brief.punch:undefined
        const why=[r.evidence, r.speed+' words/s', 'voice '+r.level+' dBFS',
          (r.core[0]-span[0])+'f in · '+(span[1]-r.core[1])+'f out',punch?'punch '+punch.zoom+'×':''].filter(Boolean).join(' · ')
        push(r,[r.span[0],span[0]],false,'Lead before '+beat.id)
        push(r,span,true,beat.id,punch)
        push(r,[span[1],r.span[1]],false,'Tail after '+beat.id)
        selection.push({id:beat.id,take:r.id,span,source:r.source,why})
      }
      for(const r of rows.values())if(!chosen.has(r.id)){
        const i=beats.findIndex(b=>b.choices.includes(r.id))
        const why=r.restart?'Restart':r.unresolved?'Unresolved speech':
          brief.remove?.includes(r.id)||r.excluded?'Excluded by brief':
          r.limits[1]-r.core[1]<Math.ceil(rate*(beats[i].hold??0))?'Insufficient space to hold':
          !r.copy||r.level<=-65?'Missing or silent dialogue':
          selected[i]?'Alternate to '+selected[i].id:'Optional beat omitted for pace or limits'
        push(r,r.span,false,why)
      }
      const edit={schema:1,sourceHash:lock.hash,clips,inserts}
      const size=sum(clips.filter(c=>c.keep).map(c=>duration(c.span)))
      shortest=Math.min(size,shortest)
      if(size>Math.floor(rate*targetSeconds+1e-8))continue
      let map
      try {map=mapCut(lock,edit)}catch(e){issue=e.message;continue}
      const cuts=map.picture.length-1
      leastCuts=Math.min(cuts,leastCuts)
      if(cuts>maxCuts)continue
      const value=score-(1-ratio)*5
      if(!best||value>best.score){
        let at=0
        for(const s of selection){s.cut=[at,at+duration(s.span)];at=s.cut[1]}
        best={mode,score:value,edit,selection,frames:map.format.frames,cuts,
          omitted:beats.filter((_,i)=>!selected[i]).map(b=>b.id),
          reason:(brisk?'Tighter handles, fewer optional asides':'Longer handles and room for context')+
            (ratio===1?'.':'. Tightened to respect the duration limit.')}
      }
      break
    }
  }
  need(best,shortest>Math.floor(rate*targetSeconds+1e-8)?
    'Duration impossible. Shortest candidate is '+shortest+' frames. Change the brief instead of clipping speech.':
    Number.isFinite(leastCuts)?'Cut limit impossible. Need at least '+leastCuts+' picture changes.':issue??'No valid edit')
  return best
}

export function planPace(lock,brief,meters){
  const data=listen(lock,brief,meters)
  const pool=shortlist(brief,data.rows,data.rate)
  const options=modes.map(m=>choose(lock,brief,data,meters,pool,m))
  const distinct=JSON.stringify(options[0].selection.map(s=>[s.take,s.span]))!==JSON.stringify(options[1].selection.map(s=>[s.take,s.span]))
  return seal({schema:1,kind:'pace',sourceHash:lock.hash,brief,accounts:data.accounts,
    performances:[...data.rows.values()],rate:lock.format.rate,distinct,options,recommend:brief.prefer??'restrained'})
}

export async function pace(lock,root,brief,folder,{digest,save,planOnly=false}){
  validateSources(lock)
  const meters=new Map()
  for(const a of lock.assets){
    const file=input(root,a.file)
    need(digest(file)===a.sha256,'Changed source '+a.id)
    if(a.role!=='take')continue
    const {rate,channels}=lock.format
    need(a.frames*rate[1]<=rate[0]*600,'Use takes up to ten minutes for voice analysis')
    const pcm=execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-protocol_whitelist','file','-f','mov','-i',file,
      '-map','0:a:0','-ar','16000','-f','s16le','pipe:1'],{timeout:180000,maxBuffer:40000000})
    meters.set(a.id,envelope(pcm,channels,a.frames,rate))
  }
  const plan=planPace(lock,brief,meters)
  const destination=resolve(folder)
  mkdirSync(destination,{mode:0o700})
  save(join(destination,'plan.json'),plan)
  const outputs=[]
  for(const option of plan.options){
    if(planOnly)save(join(destination,option.mode+'.json'),option.edit)
    else outputs.push(await cut(lock,root,option.edit,join(destination,option.mode),{digest,save}))
  }
  if(!planOnly){
    save(join(destination,'index.html'),comparison(plan))
    save(join(destination,'pair.json'),seal({schema:1,kind:'pair',planHash:plan.hash,page:digest(join(destination,'index.html')),outputs}))
  }
  return {planOnly,distinct:plan.distinct,recommend:plan.recommend,options:plan.options.map(({mode,frames,cuts,omitted})=>({mode,frames,cuts,omitted})),
    review:plan.performances.filter(p=>p.unresolved).map(p=>p.id)}
}
