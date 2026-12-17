// Extract movement from actual packet frames. Only numeric observations
// leave this step. They carry a reference digest, never a source image.
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {readFileSync,lstatSync,writeFileSync} from 'node:fs'
import {seal,verify,print,sha} from './spot.mjs'
const need=(v,m)=>{if(!v)throw new TypeError(m)}
const integer=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length
function quantile(a,p){
  const b=[...a].sort((x,y)=>x-y)
  return b[Math.floor((b.length-1)*p)]
}

export function measure(pixels,w,h,rule){
  const {rect:[x0,y0,x1,y1],mask,pick}=rule
  need(pixels.length===w*h*3&&[x0,x1].every(x=>integer(x,0,w))&&x1>x0&&
    [y0,y1].every(y=>integer(y,0,h))&&y1>y0,'Invalid tracking rectangle')
  // Half spaces in RGB. All tests have to pass. Use bounded numbers only.
  need(Array.isArray(mask)&&mask.length>=1&&mask.length<=8&&mask.every(a=>a.length===4&&
    a.every(v=>Number.isFinite(v)&&Math.abs(v)<=1024)),'Choose numeric colour tests')
  const widths=[],columns=new Uint32Array(w)
  let count=0,sx=0,sy=0
  for(let y=y0;y<y1;y++){
    let left=null,right=null
    const mid=(x0+x1)>>1
    for(let x=x0,k=(y*w+x)*3;x<x1;x++,k+=3){
      let keep=true
      for(const [r,g,b,d] of mask)if(pixels[k]*r+pixels[k+1]*g+pixels[k+2]*b<=d){keep=false;break}
      if(!keep)continue
      columns[x]++;count++;sx+=x;sy+=y
      if(x<mid)left=x
      else right??=x
    }
    if(left!==null&&right!==null)widths.push(right-left-1)
  }
  if(pick==='area')return count
  if(pick==='first'){
    need(integer(rule.minRows,1,y1-y0),'Choose a minimum vertical run')
    const index=columns.findIndex(v=>v>=rule.minRows)
    need(index>=0,'Lost the leading edge')
    return index
  }
  if(pick==='width'){
    need(widths.length>=(y1-y0)*.5,'Lost a side of the tracked object')
    return quantile(widths,.4)
  }
  need(count>=3&&['x','y'].includes(pick),'Lost the tracked colour')
  return (pick==='x'?sx:sy)/count
}

export function motionStudy(dir,config,out){
  const packet=JSON.parse(readFileSync(join(dir,'packet.json')))
  verify(packet,'observation')
  const read=name=>{
    const p=join(dir,name)
    need(lstatSync(p).isFile()&&sha(readFileSync(p))===packet.outputs[name],'Changed observation')
    return p
  }
  const trace=JSON.parse(readFileSync(read('trace.json')))
  verify(trace,'trace')
  const {scope,w,h,span:[a,b],rules}=config
  need(config.schema===1&&['lesson','result'].includes(scope)&&integer(w,32,960)&&integer(h,32,960)&&
    integer(a,0,trace[scope==='lesson'?'rows':'result'].length-2)&&integer(b,a+2,trace[scope==='lesson'?'rows':'result'].length)&&
    w*h*(b-a)<=50000000&&Array.isArray(rules)&&rules.length>0&&rules.length<=8&&
    new Set(rules.map(r=>r.name)).size===rules.length&&rules.every(r=>/^[a-z][a-z0-9-]{0,26}$/.test(r.name)),'Check study scope, dimensions and tracks')
  const raw=execFileSync('ffmpeg',['-v','error','-xerror','-nostdin','-protocol_whitelist','file','-f','mov','-i',read(scope+'.mp4'),
    '-an','-vf','trim=start_frame='+a+':end_frame='+b+',setpts=PTS-STARTPTS,scale='+w+':'+h+':flags=area',
    '-pix_fmt','rgb24','-fps_mode','passthrough','-f','rawvideo','pipe:1'],{maxBuffer:152000000,timeout:90000})
  const stride=w*h*3
  need(raw.length===(b-a)*stride,'Frame loss')
  const values=Object.fromEntries(rules.map(r=>[r.name,Array.from({length:b-a},(_,i)=>
    +measure(raw.subarray(i*stride,(i+1)*stride),w,h,r).toFixed(5))]))
  const peaks=scope==='lesson'?trace.lessonHints.peaks.filter(f=>f>=a&&f<b).map(f=>f-a):[]
  const report=seal({schema:1,kind:'movement',source:packet.hash,rate:packet.rate,config,values,peaks,
    limits:'Image measurements only. Inspect occlusion and sound. No camera keys or causal claims inferred.'})
  writeFileSync(out,print(report),{flag:'wx',mode:0o600})
  return {hash:report.hash,frames:b-a,tracks:Object.keys(values),peaks}
}

// Fit a constrained retreat and a spring return. Both are image-space
// estimates. Distance and physical dimensions belong to the new artwork.
const bounded=v=>Math.min(1,Math.max(0,v))
export function sample(track,t){
  const f=Math.max(0,Math.min(track.length-1,t)),i=Math.floor(f)
  return track[i]+((track[i+1]??track[i])-track[i])*(f-i)
}
const smooth=(v,n=2)=>v.map((_,i)=>mean(v.slice(Math.max(0,i-n),i+n+1)))
export function fitRetreat(near,far){
  need(near.length===far.length&&near.length>=12&&near.every(v=>Number.isFinite(v)&&v>0)&&
    far.every(v=>Number.isFinite(v)&&v>0),'Supply two measurable scale tracks')
  const path=smooth(near),a=mean(path.slice(0,3)),b=mean(path.slice(-3))
  const ratio=b/a,behind=mean(far.slice(-3))/mean(far.slice(0,3))
  need(ratio>.15&&ratio<.92&&behind>ratio+.03&&behind<.995,'Need a stronger retreat in front than behind')
  let last=0
  const shrink=path.map(x=>last=Math.max(last,bounded((a-x)/(a-b))))
  shrink[0]=0;shrink[shrink.length-1]=1
  return {ratio,behind,depth:(behind-ratio)/(1-behind),shrink}
}
export function fitStroke(track,contact){
  need(integer(contact,4,track.length-8)&&track.every(Number.isFinite),'Provide the contact frame and complete positions')
  const start=mean(track.slice(0,3)),end=mean(track.slice(-4))
  const travel=track[contact]-start
  need(travel>2&&Math.abs(end-start)<.25*travel,'Need a downward press followed by a clear release')
  const phase=track.map((y,i)=>{
    const rest=start+(end-start)*bounded((i-contact)/(track.length-5-contact))
    return bounded((y-rest)/(track[contact]-rest))
  })
  need(phase.findIndex(v=>v>.98)>=contact-1,'Contact is late')
  phase[0]=0;phase[phase.length-1]=0
  return {contact,phase}
}

// Project two measured passages onto a new clock. The caller explicitly
// identifies the physical contact, the corresponding sound and the ranges.
// Keep the motion samples editable. The code never imports subject pixels.
export function transferProfile(camera,strike,edit){
  verify(camera,'movement');verify(strike,'movement')
  const {subject,edge,axis,control,contact,sound,frames,rate,start,hold,travel,hit,compression,release}=edit
  const checked=(m,key)=>{
    const v=m.values[key]
    need(Object.hasOwn(m.values,key)&&Array.isArray(v)&&v.length===m.config.span[1]-m.config.span[0]&&
      v.length<=1800&&v.every(Number.isFinite),'Choose a complete measured track')
    return v
  }
  const sizes=checked(camera,subject),edges=checked(camera,edge),button=checked(strike,control)
  need(edit.schema===1&&integer(axis,0,camera.config.w)&&integer(frames,24,9000)&&integer(rate,12,120)&&
    integer(start,0,frames-1)&&integer(hit,start+1,frames-1)&&integer(travel,5,frames-start-1)&&
    integer(hold,0,frames)&&integer(compression,3,frames)&&integer(release,4,frames)&&
    hit+release<frames,'Leave room for travel, a hold and the whole stroke')
  need(sound===null||integer(sound,0,button.length-1)&&strike.peaks.includes(sound),'Check the measured sound event or use null')
  const cameraFit=fitRetreat(sizes,edges.map(x=>Math.abs(axis-x)))
  const action=fitStroke(button,contact)
  const {ratio,behind,depth,shrink}=cameraFit
  const arrived=start+Math.ceil((shrink.findLastIndex(x=>x<.999)+1)*travel/(shrink.length-1))
  need(arrived+hold<=hit-compression,'Leave the requested hold between arrival and contact preparation')
  const offset=sound===null?null:Math.round((sound-contact)*rate*strike.rate[1]/strike.rate[0])
  const cue=offset===null?null:hit+offset
  need(cue===null||integer(cue,0,frames-1),'Sound falls outside the new edit')
  const poses=Array.from({length:frames},(_,f)=>{
    const u=sample(shrink,(f-start)*(shrink.length-1)/travel)
    const distance=ratio/(1-u*(1-ratio))
    const k=f<hit?contact*(1+(f-hit)/compression):contact+(f-hit)*(button.length-1-contact)/release
    return {f,distance,scale:ratio/distance,background:(ratio+depth)/(distance+depth),press:sample(action.phase,k),hit:f===hit}
  })
  return seal({schema:1,kind:'transfer',inputs:[camera.hash,strike.hash],edit,ratio,behind,depth,arrived,
    cue:cue===null?null:{frame:cue,sample:Math.round(cue*48000/rate)},poses,
    limits:'Relative camera travel, background spacing and press fraction inferred from tracked pictures. Choose physical units, lens, art, response and sound for the new work.'})
}
