// Reproject a real control into a delivered movie. Browser observations and
// the visible pointer reading are supplied evidence, not inferred from a click.
import {lstatSync,readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {contract,movieDigest,probe,pictures} from './export-review.mjs'
import {sha,seal} from './spot.mjs'

const need=(ok,msg)=>{if(!ok)throw new TypeError(msg)}
const point=v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<1e6)
const within=([x,y],w,h)=>x>=0&&x<w&&y>=0&&y<h
const cross=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x)
const inside=(q,p)=>q.every((u,i)=>cross(u,q[(i+1)%4],p)>=0)
const round=n=>Math.round(n*1000)/1000

// A flat screen remains a projective plane even when clipped by the frame.
// Bilinear interpolation is wrong on the far edge of a tilted screen.
export function screenMap(q,[w,h]){
  need(Array.isArray(q)&&q.length===4&&q.every(point)&&q.every((p,i)=>
    cross(p,q[(i+1)%4],q[(i+2)%4])>.01),'Supply a convex upright screen in TL TR BR BL order')
  const [[x,y],[a,b],[c,d],[e,f]]=q
  const u=a-c,v=b-d,r=e-c,s=f-d,t=x-a+c-e,z=y-b+d-f,det=u*s-r*v
  const g=(t*s-r*z)/det,k=(u*z-t*v)/det
  need(Math.min(1+g,1+k,1+g+k)>1e-7,'Unstable screen perspective')
  const project=([i,j])=>{
    const X=i/w,Y=j/h,D=1+g*X+k*Y
    return [(x+X*(a-x+g*a)+Y*(e-x+k*e))/D,(y+X*(b-y+g*b)+Y*(f-y+k*f))/D]
  }
  project.inverse=([px,py])=>{
    const A=a-x+g*(a-px),B=e-x+k*(e-px),C=b-y+g*(b-py),D=f-y+k*(f-py)
    const denom=A*D-B*C
    return [w*((px-x)*D-(py-y)*B)/denom,h*((py-y)*A-(px-x)*C)/denom]
  }
  return project
}
function validate(s){
  // Reuse the exact clock, digest and decoder budgets of the export checker.
  contract({schema:s?.schema,id:s?.id,basis:s?.basis,reference:s?.before,export:s?.export,
    width:s?.width,height:s?.height,rate:s?.rate,frames:s?.frames,channels:2,alpha:false,native:false,mode:'distribution',checks:[]})
  const {viewport,control,click,samples,tip}=s
  need(/^[a-f0-9]{64}$/.test(s.after)&&s.after!==s.before&&s.after!==s.export,'Pin two distinct button states')
  need(point(viewport)&&viewport.every(n=>Number.isInteger(n)&&n>0&&n<=8192),'Expected CSS viewport size')
  need(Array.isArray(control)&&control.length===4&&control.every(Number.isFinite),'Expected a live control rectangle')
  const [x,y,w,h]=control
  need(x>=0&&y>=0&&w>=8&&h>=8&&x+w<=viewport[0]&&y+h<=viewport[1],'Control must fit in its viewport')
  need(click?.trusted===true&&point(click.point)&&within([click.point[0]-x,click.point[1]-y],w,h),
    'Expected the logged browser click inside the control')
  need(point(tip)&&within(tip,s.width,s.height),'Supply the visible tip reading in delivery pixels')
  need(Array.isArray(samples)&&samples.length>=10&&samples.length<=120&&samples.every((p,i)=>
    Number.isSafeInteger(p?.at)&&p.at>=0&&p.at<s.frames&&(!i||p.at===samples[i-1].at+1)),
    'Supply 10 to 120 consecutive in-range samples')
  need(Number.isSafeInteger(click.at)&&click.at>=samples[0].at+3&&click.at<=samples.at(-1).at-3,
    'Include the contact frame and at least three frames on each side')
  for(const row of samples)screenMap(row.screen,viewport)
}
function screenshot(path,hash,viewport){
  const st=lstatSync(path)
  need(st.isFile()&&st.size<=64e6,'Use a regular PNG screenshot under 64 MB')
  const png=readFileSync(path)
  need(sha(png)===hash&&png.length>=33&&png.toString('hex',0,8)==='89504e470d0a1a0a'&&png.toString('ascii',12,16)==='IHDR',
    'Changed or missing PNG screenshot')
  const w=png.readUInt32BE(16),h=png.readUInt32BE(20)
  need(w>=viewport[0]&&h>=viewport[1]&&w*h<=16777216&&w*viewport[1]===h*viewport[0],
    'Use full viewport images with square pixels at CSS size or larger')
  const pixels=execFileSync('ffmpeg',['-v','error','-xerror','-protocol_whitelist','pipe','-f','png_pipe','-i','pipe:0',
    '-frames:v','1','-pix_fmt','rgba','-f','rawvideo','-'],{input:png,maxBuffer:w*h*4+4096,timeout:15000})
  need(pixels.length===w*h*4,'Incomplete PNG')
  return pixels
}
function patch(s,pixels,project){
  const [x,y,w,h]=s.control
  const width=project?s.width:Math.round(Math.sqrt(pixels.length/4*s.viewport[0]/s.viewport[1]))
  const height=pixels.length/4/width,scale=width/s.viewport[0]
  const values=[]
  const luma=i=>(pixels[i]*.2126+pixels[i+1]*.7152+pixels[i+2]*.0722)
  for(let j=0;j<32;j++)for(let i=0;i<96;i++){
    const p=[x+w*(i+.5)/96,y+h*(j+.5)/32]
    const [a,b]=project?project(p):p.map(v=>v*scale)
    if(!within([a,b],width,height))return null
    const px=Math.max(0,a-.5),py=Math.max(0,b-.5),ix=Math.floor(px),iy=Math.floor(py)
    const f=px-ix,g=py-iy,left=4*(ix+iy*width),right=left+(ix+1<width?4:0)
    const down=iy+1<height?width*4:0
    values.push((1-g)*((1-f)*luma(left)+f*luma(right))+g*((1-f)*luma(left+down)+f*luma(right+down)))
  }
  const mean=values.reduce((x,y)=>x+y,0)/values.length
  const centered=values.map(v=>v-mean)
  const norm=Math.sqrt(centered.reduce((a,x)=>a+x*x,0))
  return {mean,signal:centered.map(x=>norm?x/norm:0),contrast:norm/Math.sqrt(values.length)}
}
const similarity=(a,b)=>a.signal.reduce((sum,x,i)=>sum+x*b.signal[i],0)

// Reject a claimed pointer with no visible local change. Ignore the one-pixel
// band around reference edges and compensate for an overall grade. A human
// still has to distinguish a real pointer from a different foreground mark.
function foreground(s,data,project,reference,live,shot){
  const [x,y,w,h]=s.control,[px,py]=s.tip
  const width=Math.round(Math.sqrt(reference.length/4*s.viewport[0]/s.viewport[1]))
  const height=reference.length/4/width,scale=width/s.viewport[0]
  const R=Math.max(6,Math.round(.015*s.height))
  const light=(p,i)=>p[i]*.2126+p[i+1]*.7152+p[i+2]*.0722
  let changed=0
  for(let j=Math.max(0,Math.floor(py-R));j<Math.min(s.height,py+R);j++){
    for(let i=Math.max(0,Math.floor(px-R));i<Math.min(s.width,px+R);i++){
      if((i-px)**2+(j-py)**2>R*R)continue
      const [a,b]=project.inverse([i+.5,j+.5])
      if(!within([a-x,b-y],w,h))continue
      let lo=255,hi=0
      const X=Math.floor(a*scale),Y=Math.floor(b*scale)
      for(let v=Math.max(0,Y-1);v<=Math.min(height-1,Y+1);v++){
        for(let u=Math.max(0,X-1);u<=Math.min(width-1,X+1);u++){
          const value=light(reference,(v*width+u)*4)
          lo=Math.min(lo,value);hi=Math.max(hi,value)
        }
      }
      const value=light(data,(j*s.width+i)*4)
      const map=n=>shot.mean+(n-live.mean)*shot.contrast/live.contrast
      if(value<map(lo)-56||value>map(hi)+56)changed++
    }
  }
  return changed
}

// This is a check of a visible shape change, not OCR or proof of trust.
export function measureTarget(s,pre,post){
  validate(s)
  const old=patch(s,pre),next=patch(s,post)
  need(Math.min(old.contrast,next.contrast)>=12&&similarity(old,next)<.94,
    'Indistinct states. Choose a control with a clear shape or label change')
  const [x,y,w,h]=s.control
  const rows=[],issues=[]
  let contact
  function frame(data){
    need(rows.length<s.samples.length&&data.length===4*s.width*s.height,'Unexpected sample')
    const {at,screen}=s.samples[rows.length]
    const project=screenMap(screen,s.viewport)
    const corners=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(project)
    const expected=project(s.click.point)
    const problems=[]
    if(at===s.click.at){
      const distance=Math.hypot(expected[0]-s.tip[0],expected[1]-s.tip[1])
      const insideControl=inside(corners,s.tip)
      contact={at,expected,tip:s.tip,insideControl,errorPx:round(distance)}
      if(!insideControl||distance>s.height*.03)problems.push('pointer')
    }
    const sample=patch(s,data,project)
    const row={at,corners,problems}
    if(!sample||!corners.every(([a,b])=>a>=0&&a<=s.width&&b>=0&&b<=s.height))problems.push('cropped')
    else{
      const before=similarity(sample,old),after=similarity(sample,next)
      const isAfter=after>before
      if(at===s.click.at){
        contact.foregroundPixels=foreground(s,data,project,isAfter?post:pre,isAfter?next:old,sample)
        if(contact.foregroundPixels<6)problems.push('no-visible-mark')
      }
      Object.assign(row,{before:round(before),after:round(after),contrast:round(sample.contrast)})
      if(sample.contrast<12||Math.max(before,after)<.62||Math.abs(before-after)<.04)problems.push('indistinct')
      else{
        row.state=isAfter?'after':'before'
        if(isAfter&&at<s.click.at-1||!isAfter&&at>s.click.at)problems.push('timing')
      }
    }
    if(problems.length)issues.push({at,problems})
    rows.push(row)
  }
  function finish(){
    need(rows.length===s.samples.length&&contact,'Incomplete contact window')
    const onset=rows.find(r=>r.state==='after')?.at??null
    if(onset===null||rows.some(r=>r.state==='before'&&r.at>onset))issues.push({at:s.click.at,problems:['response']})
    return seal({schema:1,kind:'target-check',contract:sha(JSON.stringify(s)),export:s.export,
      state:issues.length?'review':'matched',contact,onset,issues,rows})
  }
  return {frame,finish}
}
export async function examineTarget(s,film,before,after){
  validate(s)
  const check=()=>need(movieDigest(film)===s.export,'Changed or missing delivery')
  check()
  const m=measureTarget(s,screenshot(before,s.before,s.viewport),screenshot(after,s.after,s.viewport))
  probe(film,s)
  let i=0
  for await(const pixels of pictures(film,4*s.width*s.height)){
    if(i>=s.samples[0].at&&i<=s.samples.at(-1).at)m.frame(pixels)
    i++
  }
  need(i===s.frames,'Incomplete decode')
  check()
  return m.finish()
}
