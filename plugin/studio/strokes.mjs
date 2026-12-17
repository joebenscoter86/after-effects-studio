// Compare every connected part of an independent, white-on-black type pass
// with actual ink in the film. A control can establish visibility, not spelling.
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {movieDigest} from './export-review.mjs'
import {schedule,readScript,reviewRaster,checkTiming} from './readback.mjs'
import {sha,seal} from './spot.mjs'

const need=(ok,m)=>{if(!ok)throw new TypeError(m)}
const round=x=>Math.round(x*1000)/1000

export function compareInk(mask,picture,{width:w,height:h,safe,minHeight,polarity},wordCount){
  const size=w*h
  need(mask.length===size&&picture.length===size&&['light','dark'].includes(polarity),'Check raster size and ink polarity')
  const [l,t,a,b]=safe,visited=new Uint8Array(size),q=new Int32Array(size)
  const offsets=[-w-1,-w,-w+1,-1,1,w-1,w,w+1]
  const surround=[-w*3,3*w,-3,3,-2*w-2,-2*w+2,2*w-2,2*w+2]
  const val=i=>polarity==='light'?picture[i]:255-picture[i]
  let contrast=255,coverage=1,worst=null,components=0,tall=0,margin=false,fragments=0
  for(let start=0;start<size;start++){
    if(mask[start]<100||visited[start])continue
    let end=1,x0=w,y0=h,x1=0,y1=0,bg=0,count=0
    q[0]=start
    visited[start]=1
    for(let j=0;j<end;j++){
      const i=q[j],x=i%w,y=(i-x)/w
      x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)
      for(const delta of offsets){
        const k=i+delta
        if(mask[k]>=100&&!visited[k]&&Math.abs(x-k%w)<=1){
          visited[k]=1
          q[end++]=k
        }
      }
      if(x>=3&&x<w-3&&y>=3&&y<h-3){
        for(const delta of surround){
          const k=i+delta
          if(mask[k]<22){bg+=val(k);count++}
        }
      }
    }
    if(x0<l*w-1e-6||y0<t*h-1e-6||x1+1>(l+a)*w+1e-6||y1+1>(t+b)*h+1e-6)margin=true
    if(end<3){fragments++;continue}
    components++
    if(y1-y0+1>=minHeight)tall++
    const ground=count?bg/count:255
    let sum=0,clear=0
    for(let j=0;j<end;j++){
      const delta=val(q[j])-ground
      sum+=delta
      if(delta>=44)clear++
    }
    if(clear/end<coverage||(!worst&&sum/end<48))worst=[x0,y0,x1+1,y1+1]
    coverage=Math.min(coverage,clear/end)
    contrast=Math.min(contrast,sum/end)
  }
  const reasons=[]
  if(components<wordCount||fragments)reasons.push('control')
  if(tall<wordCount)reasons.push('small')
  if(margin)reasons.push('margin')
  if(components===0||coverage<.8||contrast<48)reasons.push('ink')
  return {components,fragments,tall,contrast:components?round(contrast):null,
    coverage:components?round(coverage):null,worst,reasons}
}

function frames(path,plan,w,h,total){
  const tests=plan.phrases.map(({span:[a,b]})=>'between(n,'+a+','+(b-1)+')')
  const vf="select='"+tests.join('+')+"',scale="+w+':'+h+':flags=lanczos'
  const pixels=execFileSync('ffmpeg',['-v','error','-nostdin','-xerror','-protocol_whitelist','file',
    '-f','mov','-noautorotate','-i',resolve(path),'-map','0:v:0','-vf',vf,'-fps_mode','passthrough',
    '-pix_fmt','gray','-f','rawvideo','-'],{timeout:180000,maxBuffer:total+4096})
  need(pixels.length===total,'Incomplete hold decode')
  return pixels
}

export async function strokes(plan,film,transcript,matte){
  const script=await readScript(plan,transcript)
  const {width,height,indices,events}=schedule(plan,script)
  const size=width*height,total=indices.length*size
  need(total<=64e6&&['light','dark'].includes(plan.polarity)&&plan.control!==plan.export,
    'Use a separate type pass, light or dark ink, and at most 64 megapixels of reading holds')
  const check=()=>need(movieDigest(film)===plan.export&&movieDigest(matte,true)===plan.control,'Delivery or type pass changed')
  check()
  await reviewRaster(film,plan)
  await reviewRaster(matte,{...plan,width,height})
  const type=frames(matte,plan,width,height,total),ink=frames(film,plan,width,height,total)
  const holds=[],issues=[]
  let offset=0
  for(const [index,p] of plan.phrases.entries()){
    const minimum=checkTiming(plan,script,index,events,issues)
    let run=0,best=0
    const rows=[]
    for(let at=p.span[0];at<p.span[1];at++){
      const block=b=>b.subarray(offset,offset+size)
      const r=compareInk(block(type),block(ink),{...plan,width,height},p.cues.length)
      offset+=size
      if(r.reasons.length)issues.push({phrase:index,at,reasons:r.reasons})
      run=r.reasons.length?0:run+1
      best=Math.max(best,run)
      rows.push({at,...r})
    }
    holds.push({span:p.span,minimum,longestClear:best,frames:rows})
  }
  check()
  await readScript(plan,transcript)
  return seal({schema:1,kind:'type-strokes',contract:sha(JSON.stringify(plan)),reference:plan.reference,
    export:plan.export,control:plan.control,state:issues.length?'review':'matched',size:[width,height],
    checked:indices.length,method:'Local contrast against an independent type pass. Supplied cue marks. Check spelling separately.',
    events,holds,issues})
}
