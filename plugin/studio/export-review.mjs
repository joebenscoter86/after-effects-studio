// Decode the two actual local movies. The reference is an independently
// checked control. Matching it never proves it tells the right story.
import {spawn,execFileSync} from 'node:child_process'
import {openSync,readSync,closeSync,fstatSync,lstatSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {seal,sha,verify} from './spot.mjs'
import {findings,region} from './review.mjs'

const need=(v,m)=>{if(!v)throw new TypeError(m)}
const integer=n=>Number.isSafeInteger(n)&&n>=0
const rgb=v=>Array.isArray(v)&&v.length===3&&v.every(n=>integer(n)&&n<=255)
const span=(v,n)=>Array.isArray(v)&&v.length===2&&v.every(integer)&&v[0]<v[1]&&v[1]<=n
const code=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,63}$/.test(v)
const text=s=>typeof s==='string'&&s.trim()&&s.length<=500
const within=(f,v)=>v[0]<=f&&f<v[1]
const full=[0,0,1,1]
const input=p=>['-v','error','-nostdin','-xerror','-protocol_whitelist','file','-f','mov','-i',resolve(p)]
const bounded={timeout:180000,maxBuffer:48000000,stdio:['ignore','pipe','pipe']}
// A minute of grainy 1080p ProRes can exceed the entire delivery budget.
// Keep the byte limit on the opened file and never buffer a whole movie.
export function movieDigest(path,reference=false){
  const max=reference?4_000_000_000:1_200_000_000
  const before=lstatSync(path)
  need(before.isFile()&&before.size>0&&before.size<=max,
    reference?'Expected a local reference MOV or MP4 within 4 GB':'Expected a local delivery MOV or MP4 within 1.2 GB')
  const fd=openSync(path,'r')
  try{
    const start=fstatSync(fd)
    need(start.isFile()&&start.dev===before.dev&&start.ino===before.ino&&start.size===before.size,'Movie changed before hashing')
    const digest=createHash('sha256')
    const chunk=Buffer.allocUnsafe(Math.min(1024*1024,start.size))
    for(let pos=0;pos<start.size;){
      const n=readSync(fd,chunk,0,Math.min(chunk.length,start.size-pos),pos)
      need(n>0,'Truncated movie')
      digest.update(chunk.subarray(0,n))
      pos+=n
    }
    const end=fstatSync(fd)
    need(start.size===end.size&&start.mtimeMs===end.mtimeMs,'Movie changed during hashing')
    return digest.digest('hex')
  }finally{closeSync(fd)}
}
const dims=({width:w,height:h})=>[w,h]
const clock=(f,s)=>Math.round(f*48000*s.rate[1]/s.rate[0])
const active=(spec,row)=>[Math.max(row.span[0],row.visible?.[0]??0),Math.min(row.span[1],row.visible?.[1]??spec.frames)]
export function contract(s){
  need(s?.schema===1&&code(s.id)&&text(s.basis)&&[s.reference,s.export].every(d=>typeof d==='string'&&/^[a-f0-9]{64}$/.test(d))&&
    s.reference!==s.export&&integer(s.frames)&&s.frames>0&&s.frames<=7200&&
    Array.isArray(s.rate)&&s.rate.length===2&&s.rate.every(v=>integer(v)&&v>0)&&s.rate[0]/s.rate[1]>=10&&s.rate[0]/s.rate[1]<=120&&
    dims(s).every(v=>integer(v)&&v>=32&&v<=4096)&&s.frames*s.width*s.height<=4e9&&clock(s.frames,s)<=22000000&&
    ['strict','distribution'].includes(s.mode)&&[1,2].includes(s.channels)&&typeof s.alpha==='boolean'&&
    typeof s.native==='boolean'&&(!s.native||integer(s.compId))&&Array.isArray(s.checks)&&s.checks.length<=128,'Pin a bounded independent reference and export with a checked format and scope')
  const ids=new Set(['audio-start','audio-tail','layout','picture','waveform','silence','alpha','channel-left','channel-right'])
  for(const c of s.checks){
    need(code(c.id)&&!ids.has(c.id)&&span(c.span,s.frames)&&(!c.visible||span(c.visible,s.frames)),
      'Use a distinct check id and in-range half-open times')
    ids.add(c.id)
    region(c.rect)
    switch(c.kind){
      case 'count':
        need(rgb(c.color)&&integer(c.tolerance)&&c.tolerance<=80&&integer(c.minPixels)&&c.minPixels>0&&integer(c.expected),'Declare separate colored marks')
        break
      case 'word':
        need(text(c.expected)&&text(c.evidence)&&c.color&&rgb(c.color)&&integer(c.minPixels)&&c.minPixels>0&&
          integer(c.tolerance)&&c.tolerance<=80,'Pin a checked word and its visible ink')
        break
      case 'read':
        need(text(c.expected)&&['voice','caption','graphic'].includes(c.channel),'Declare exactly what must be read or heard')
        break
      case 'impact':
        need(integer(c.at)&&within(c.at,c.span)&&integer(c.toleranceSamples)&&Number.isFinite(c.minimum)&&c.minimum>0&&c.minimum<=1,
          'Declare the peak, minimum and timing tolerance')
        break
      case 'plate':case 'hold':case 'cut':case 'motion':break
      default:throw Error('Unsupported export check')
    }
  }
  return s
}
export function probe(path,s){
  const cmd=args=>JSON.parse(execFileSync('ffprobe',['-v','error','-protocol_whitelist','file','-f','mov','-of','json',...args,resolve(path)],bounded))
  const {streams}=cmd(['-show_streams'])
  const [video]=streams.filter(x=>x.codec_type==='video'),[audio]=streams.filter(x=>x.codec_type==='audio')
  need(streams.length===2&&video?.width===s.width&&video.height===s.height&&audio?.sample_rate==='48000'&&
    [1,2].includes(audio.channels)&&Number.isFinite(+audio.duration)&&Number.isFinite(+video.duration)&&
    Math.abs(+video.start_time)<.00001,'Check stream geometry, origin and 48 kHz sound')
  const frames=cmd(['-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp_time']).frames
  need(frames?.length===s.frames&&frames.every((f,i)=>Math.abs(Number(f.best_effort_timestamp_time)-i*s.rate[1]/s.rate[0])<=.0001)&&
    Math.abs(video.duration-s.frames*s.rate[1]/s.rate[0])<=.0001,'Incomplete picture or timestamp drift')
  const a=execFileSync('ffmpeg',[...input(path),'-map','0:a:0','-ar','48000','-f','s16le','-'],{...bounded,maxBuffer:96000000})
  const samples=Math.round(audio.duration*48000)
  const decoded=a.length/(2*audio.channels),length=Math.min(samples,decoded)
  need(integer(decoded)&&integer(length)&&samples>0,'Invalid decoded sample count')
  const raw=new Int16Array(a.buffer,a.byteOffset,length*audio.channels)
  const channels=audio.channels===1?[raw]:[0,1].map(c=>{
    const mono=new Int16Array(length)
    for(let i=0;i<length;i++)mono[i]=raw[2*i+c]
    return mono
  })
  return {pcm:channels[0],channels,
    info:{frames:frames.length,samples,decoded,start:Math.round(audio.start_time*48000),
      channels:audio.channels,codec:audio.codec_name,format:video.pix_fmt}}
}

export async function* pictures(file,size){
  const child=spawn('ffmpeg',[...input(file),'-map','0:v:0','-fps_mode','passthrough','-threads','2',
    '-pix_fmt','rgba','-f','rawvideo','-'],{timeout:180000,stdio:['ignore','pipe','ignore']})
  const done=new Promise(resolve=>{child.on('error',()=>resolve(-1));child.on('close',resolve)})
  let data=Buffer.allocUnsafe(size),at=0
  try{
    for await(const buf of child.stdout){
      for(let pos=0;pos<buf.length;){
        const length=Math.min(buf.length-pos,size-at)
        buf.copy(data,at,pos,pos+length);at+=length;pos+=length
        if(at===size){
          yield data
          data=Buffer.allocUnsafe(size);at=0
        }
      }
    }
    need(at===0&&await done===0,'Incomplete RGBA decode')
  }finally{if(child.exitCode===null)child.kill()}
}

const box=(s,[x,y,w,h])=>[Math.floor(x*s.width),Math.floor(y*s.height),Math.min(s.width,Math.ceil((x+w)*s.width)),Math.min(s.height,Math.ceil((y+h)*s.height))]
const dist=(a,b,i)=>Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]),Math.abs(a[i+3]-b[i+3]))
function inspectPixels(s,a,b,area=full){
  const [x0,y0,x1,y1]=box(s,area),lossy=s.mode==='distribution',tile=16
  let left=s.width,top=s.height,right=0,bottom=0,peak=0
  for(let y=y0;y<y1;y+=tile)for(let x=x0;x<x1;x+=tile){
    let sum=0
    const mx=Math.min(x1,x+tile),my=Math.min(y1,y+tile)
    for(let v=y;v<my;v++){
      let k=4*(v*s.width+x)
      for(let u=x;u<mx;u++,k+=4)sum+=dist(a,b,k)
    }
    const delta=sum/((mx-x)*(my-y))
    if(delta>(lossy?20:0)){
      left=Math.min(left,x);right=Math.max(right,mx)
      top=Math.min(top,y);bottom=Math.max(bottom,my)
      peak=Math.max(peak,delta)
    }
  }
  return !right?null:{rect:[left/s.width,top/s.height,(right-left)/s.width,(bottom-top)/s.height],peak}
}
function moving(s,a,b,area){
  if(!a)return false
  const [l,t,r,h]=box(s,area)
  let active=0
  for(let y=t;y<h;y++)for(let x=l;x<r;x++){
    if(dist(a,b,4*(y*s.width+x))>(s.mode==='strict'?0:22))active++
  }
  return active/((r-l)*(h-t))
}
export function colored(s,buf,c){
  const [x,y,r,b]=box(s,c.rect),w=r-x,h=b-y
  const map=new Uint8Array(w*h),queue=new Int32Array(w*h)
  let pixels=0,groups=0
  for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k++){
    const p=4*((j+y)*s.width+x+i)
    if(buf[p+3]>127&&Math.max(Math.abs(buf[p]-c.color[0]),Math.abs(buf[p+1]-c.color[1]),Math.abs(buf[p+2]-c.color[2]))<=c.tolerance){
      map[k]=1;pixels++
    }
  }
  for(let j=0;j<map.length;j++)if(map[j]){
    let n=0,m=0
    const push=p=>{if(map[p]){map[p]=0;queue[n++]=p}}
    push(j)
    while(m<n){
      const p=queue[m++]
      if(p%w)push(p-1)
      if(p%w<w-1)push(p+1)
      if(p>=w)push(p-w)
      if(p+w<map.length)push(p+w)
    }
    if(n>=c.minPixels)groups++
  }
  return {pixels,groups}
}

// Comparisons use decoded coverage trimmed to the stream's stated end. Proxies
// may change channel layout. A single global level ratio cannot hide a dropout.
export function compareSound(s,ref,dst,issue,unknown){
  const n=clock(s.frames,s)
  need(ref.pcm.length===n&&ref.info.start===0&&ref.info.samples===n,'Check the reference audio clock')
  if(dst.info.channels!==s.channels)issue('layout',0,s.frames,full,'Unexpected output channels')
  const b=dst.pcm,a=ref.pcm
  const offset=dst.info.start
  if(!Number.isFinite(offset))unknown.push({id:'audio',reason:'Missing sample origin'})
  else if(offset!==0)issue('audio-start',0,Math.min(s.frames,Math.max(1,Math.ceil(Math.abs(offset)/clock(1,s)))),full,'Start offset '+offset+' samples')
  if(n!==b.length||n!==dst.info.samples||b.length!==dst.info.samples){
    const sample=Math.min(n,b.length,dst.info.samples)
    const f=Math.max(0,Math.min(s.frames-1,Math.floor(sample*s.rate[0]/(48000*s.rate[1]))))
    issue('audio-tail',f,s.frames,full,'Expected '+n+' presented samples. Measured '+b.length+' at the stated trim.')
  }
  const gain=s.mode==='distribution'&&ref.info.channels===1&&dst.info.channels===2?Math.SQRT1_2:1
  for(let f=0;f<s.frames;f++){
    let aa=0,bb=0,ab=0
    const lo=clock(f,s),hi=clock(f+1,s)
    if(hi>b.length)continue
    for(let i=lo;i<hi;i++){aa+=a[i]*a[i];bb+=b[i]*b[i];ab+=a[i]*b[i]}
    const corr=ab/Math.max(1,Math.sqrt(aa*bb)),ratio=Math.sqrt(bb/Math.max(1,aa))/gain
    if(s.mode==='strict'?aa+bb-2*ab!==0:aa/(hi-lo)<36?bb/(hi-lo)>225:corr<.83||ratio<.60||ratio>1.55)
      issue(bb===0?'silence':'waveform',f,f+1,full,'Decoded mix differs from the intended signal')
  }
  for(const c of s.checks.filter(x=>x.kind==='impact')){
    const locate=pcm=>{
      let level=0,index=null
      for(let i=clock(c.span[0],s);i<Math.min(clock(c.span[1],s),pcm.length);i++)
        if(Math.abs(pcm[i])>level){level=Math.abs(pcm[i]);index=i}
      return level>=32768*c.minimum?index:null
    }
    const expected=clock(c.at,s),baseline=locate(a),seen=locate(b)
    if(baseline===null||Math.abs(baseline-expected)>c.toleranceSamples)unknown.push({id:c.id,reason:'Reference peak does not establish this cue'})
    else if(seen===null||Math.abs(seen-expected)>c.toleranceSamples){
      const f=seen===null?c.at:Math.max(0,Math.min(s.frames-1,Math.floor((seen+.5)*s.rate[0]/(48000*s.rate[1]))))
      issue(c.id,Math.min(c.at,f),Math.max(c.at,f)+1,c.rect,seen===null?'Impact missing':'Peak displaced by '+(seen-expected)+' samples')
    }
  }
}

export function reconcile(s,extra,issue,unknown){
  if(extra)need(extra.schema===1&&extra.export===s.export,'Stale observation for a different movie')
  const checks=[]
  for(const c of s.checks.filter(v=>v.kind==='read')){
    const [a,b]=active(s,c)
    const list=(extra?.readings??[]).filter(r=>r.id===c.id&&r.channel===c.channel&&r.instance===c.instance)
    const r=list[0]
    if(b<=a||list.length!==1||!integer(r.at)||r.at<a||r.at>=b||!text(r.actual)||!text(r.method)||r.obscured!==false){
      unknown.push({id:c.id,reason:'Missing unique, visible, in-range observation for this instance'})
      continue
    }
    checks.push({id:c.id,at:r.at,channel:c.channel,method:r.method})
    if(c.expected!==r.actual)issue(c.id,r.at,r.at+1,c.rect,'Expected “'+c.expected+'” but observed “'+r.actual+'”')
  }
  if(!s.native)return {requested:false,checks}
  if(!extra?.plan||!extra?.pages){
    unknown.push({id:'native',reason:'Missing required native check pages'})
    return {requested:true,checks}
  }
  const n=extra.plan.format
  need(extra.plan.compId===s.compId&&n.frames===s.frames&&n.width===s.width&&n.height===s.height&&n.rate.join()===s.rate.join(),'Wrong native clock or geometry')
  const r=findings(extra.plan,extra.pages)
  if(!r.pictureComplete)unknown.push({id:'native',reason:'Incomplete picture coverage'})
  unknown.push(...r.unknown)
  for(const row of r.findings)issue('native-'+row.kind,...row.span,row.rect,row.detail,row.status)
  return {requested:true,checks,pages:r.cursors,covered:r.covered,observed:r.observed,reads:r.reads}
}
function combine(a,b){
  const l=Math.min(a[0],b[0]),t=Math.min(a[1],b[1])
  return [l,t,Math.min(1,Math.max(a[0]+a[2],b[0]+b[2]))-l,Math.min(1,Math.max(a[1]+a[3],b[1]+b[3]))-t]
}
function picturePass(s){
  const issues=[],unknown=[],last=new Map(),coverage={}
  const issue=(id,start,end,rect,detail,status='observed')=>{
    const prior=last.get(id)
    if(prior&&prior.span[1]===start&&prior.detail===detail&&prior.status===status){
      prior.span[1]=end;prior.rect=combine(prior.rect,rect);return
    }
    const r={id,span:[start,end],rect,detail,status}
    last.set(id,r);issues.push(r)
  }
  const checks=s.checks.filter(c=>!['impact','read'].includes(c.kind))
  const gaps=new Set()
  for(const c of checks){
    const [a,b]=active(s,c)
    coverage[c.id]={asked:Math.max(0,b-a),checked:0}
    if(a>=b)unknown.push({id:c.id,reason:'No visible intersection'})
  }
  let prior,previous,frames=0
  function frame(f,a,b){
    const mismatch=inspectPixels(s,a,b)
    if(mismatch)issue('picture',f,f+1,mismatch.rect,'Full-picture difference from the approved control')
    for(const c of checks){
      if(!within(f,active(s,c)))continue
      coverage[c.id].checked++
      const err=msg=>issue(c.id,f,f+1,c.rect,msg)
      if(c.kind==='count'){
        if(colored(s,a,c).groups!==c.expected)gaps.add(c.id)
        const count=colored(s,b,c).groups
        if(count!==c.expected)err('Expected '+c.expected+' distinct components. Found '+count+'.')
      }else if(c.kind==='word'){
        if(colored(s,a,c).pixels<c.minPixels)gaps.add(c.id)
        if(colored(s,b,c).pixels<c.minPixels||inspectPixels(s,a,b,c.rect))
          err('Visible ink differs from checked copy “'+c.expected+'”')
      }else if(c.kind==='plate'){
        if(inspectPixels(s,a,b,c.rect))err('Changed picture within the requested region')
      }else{
        if(!prior){gaps.add(c.id);continue}
        const expected=moving(s,prior,a,c.rect),seen=moving(s,previous,b,c.rect)
        const ok=value=>c.kind==='cut'?value>.40:c.kind==='motion'?value>.002:value<=.002
        if(!ok(expected))gaps.add(c.id)
        if(!ok(seen))err('Expected '+c.kind+' in this region')
      }
    }
    prior=a;previous=b;frames++
  }
  function finish(){
    for(const id of gaps)unknown.push({id,reason:'The control does not establish the requested property'})
    if(frames!==s.frames||Object.values(coverage).some(c=>c.asked!==c.checked))
      unknown.push({id:'coverage',reason:'Incomplete picture coverage'})
    issues.sort((x,y)=>x.span[0]-y.span[0])
    return {frames,coverage,issues,unknown,chapters:issues.map(f=>({frame:f.span[0],rect:f.rect,title:(f.id+' · '+f.detail).slice(0,280)}))}
  }
  return {issue,unknown,frame,finish}
}
export async function examine(spec,reference,film,extra){
  const s=contract(spec),start=performance.now()
  const check=()=>need(movieDigest(reference,true)===s.reference&&movieDigest(film)===s.export,'Stale or substituted picture. Pin the intended movies.')
  check()
  const {issue,unknown,frame,finish}=picturePass(s)
  const native=reconcile(s,extra,issue,unknown)
  const left=probe(reference,s),right=probe(film,s)
  if(s.alpha){
    const alpha=v=>/^(rgba|bgra|argb|abgr|yuva|gbrap|ya\d)/.test(v)
    if(!alpha(left.info.format))unknown.push({id:'alpha',reason:'No reference alpha'})
    if(!alpha(right.info.format))issue('alpha',0,s.frames,full,'Expected an alpha stream')
  }
  compareSound(s,left,right,issue,unknown)
  if(right.channels.length===2){
    compareSound(s,{...left,pcm:left.channels.at(-1)},{...right,pcm:right.channels[1]},(id,...args)=>{
      if(!['audio-tail','audio-start','layout'].includes(id))issue('right-'+id,...args)
    },unknown)
  }else if(left.channels.length===2)unknown.push({id:'downmix',reason:'Validate the intended stereo fold separately'})
  const size=s.width*s.height*4
  const lhs=pictures(reference,size),rhs=pictures(film,size)
  try{
    for(let f=0;f<s.frames;f++){
      const [a,b]=await Promise.all([lhs.next(),rhs.next()])
      need(!a.done&&!b.done,'Missing decoded frames')
      frame(f,a.value,b.value)
    }
    need((await lhs.next()).done&&(await rhs.next()).done,'Unexpected extra frames')
  }finally{await Promise.all([lhs.return(),rhs.return()])}
  check()
  const report=finish()
  return seal({schema:1,kind:'export-check',contract:sha(JSON.stringify(s)),reference:s.reference,export:s.export,
    state:report.issues.length?'review':report.unknown.length?'unknown':'matched',mode:s.mode,native,
    audio:{reference:left.info,export:right.info,asked:clock(s.frames,s),checked:Math.min(right.pcm.length,clock(s.frames,s))},
    ...report,ms:Math.ceil(performance.now()-start),
    limits:'Checks the supplied control, declared marks and readings only. Word checks compare pixels to a labeled reference. A matching export is not creative or semantic approval.'})
}
export function validateReview(report,file,plan){
  verify(report,'export-check')
  contract(plan)
  need(report.contract===sha(JSON.stringify(plan))&&report.export===plan.export&&report.export===movieDigest(file),
    'Stale export report')
  need(report.frames===plan.frames&&report.audio.checked===report.audio.asked&&report.audio.asked===clock(plan.frames,plan)&&
    report.audio.export.samples===report.audio.checked&&report.audio.export.channels===plan.channels&&
    plan.checks.every(c=>{
      const [a,b]=active(plan,c)
      if(c.kind==='impact')return true
      if(c.kind==='read')return report.native.checks.some(row=>row.id===c.id&&row.channel===c.channel&&within(row.at,[a,b]))
      const seen=report.coverage[c.id]
      return b>a&&seen?.asked===b-a&&seen.checked===b-a
    })&&(!plan.native||report.native.covered===plan.frames&&report.native.pages?.length>0)&&
    report.state==='matched'&&!report.issues.length&&!report.unknown.length,'No complete matched measurement')
  return report.hash
}
