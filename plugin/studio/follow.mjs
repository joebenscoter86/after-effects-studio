// Follow a unique color signature on an uninterrupted shot. The optional
// projections are checked *after* segmentation and never seed a search.
import {movieDigest,pictures} from './export-review.mjs'
import {reviewRaster} from './readback.mjs'
import {seal,sha} from './spot.mjs'

const need=(v,m)=>{if(!v)throw new TypeError(m)}
const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi
const band=a=>Array.isArray(a)&&a.length===2&&a.every(v=>Array.isArray(v)&&v.length===3&&
  v.every(n=>int(n,0,255)))&&a[0].every((n,i)=>n<=a[1][i])
const inside=(a,i,[lo,hi])=>a[i]>=lo[0]&&a[i]<=hi[0]&&a[i+1]>=lo[1]&&a[i+1]<=hi[1]&&a[i+2]>=lo[2]&&a[i+2]<=hi[2]

export function checkShot(p){
  need(p?.schema===1&&int(p.width,1,8192)&&int(p.height,1,8192)&&p.width*p.height<=9e6&&
    int(p.frames,1,8192)&&Array.isArray(p.rate)&&p.rate.length===2&&p.rate.every(n=>int(n,1,120000))&&
    p.rate[0]/p.rate[1]>=1&&p.rate[0]/p.rate[1]<=120&&p.frames*p.rate[1]/p.rate[0]<=180&&
    typeof p.export==='string'&&/^[0-9a-f]{64}$/.test(p.export),'Pin the delivery, size and clock')
}

export function prepareFollow(p){
  checkShot(p)
  const {body,accent,cell,minPixels,maxPixels,dominant,span,guide,maxTravel,maxRatio,width:w,height:h}=p
  need(Array.isArray(span)&&span.length===2&&int(span[0],0,p.frames-1)&&int(span[1],span[0]+1,p.frames)&&
    w*h*p.frames<=2400e6,'Use a visible span and at most 2400 decoded megapixels')
  need(band(body)&&int(cell,2,64)&&int(minPixels,4,w*h)&&int(maxPixels,minPixels,w*h)&&
    int(maxTravel,1,w+h)&&Number.isFinite(maxRatio)&&maxRatio>1&&maxRatio<=100,'Check signature and movement limits')
  if(dominant!==undefined)need(Array.isArray(dominant)&&dominant.length===2&&
    int(dominant[0],0,2)&&int(dominant[1],1,255),'Check dominant channel and margin')
  if(accent!==undefined)need(band(accent?.color)&&int(accent.minPixels,1,w*h)&&
    accent.color[0].some((n,i)=>n>body[1][i]||accent.color[1][i]<body[0][i]),'Give the accent a separate color range')
  if(guide!==undefined)need(Array.isArray(guide)&&guide.length===span[1]-span[0]&&guide.every(g=>
    Array.isArray(g)&&g.length===3&&g.every(Number.isFinite)&&g[0]>=0&&g[0]<w&&
    g[1]>=0&&g[1]<h&&g[2]>0&&g[2]<=w+h),'Supply one expected center and tolerance per requested frame')
}

// Join neighboring occupied cells so a stripe can split the body. Cell size
// is calibrated like a lens setting. Keep it smaller than the gap to a copy.
export function tracker(p){
  prepareFollow(p)
  const {width:w,height:h,body,cell,dominant,minPixels,maxPixels,accent}=p
  const cols=Math.ceil(w/cell)+2,size=cols*(Math.ceil(h/cell)+2)
  const weight=new Uint32Array(size),queue=new Uint32Array(size)
  const edges=[-1,1,-cols,cols,-cols-1,-cols+1,cols-1,cols+1]
  const [channel,margin]=dominant??[0,0]
  let previous
  return (at,a)=>{
    need(a.length===w*h*4,'Expected one RGBA frame')
    weight.fill(0)
    for(let y=0,i=0;y<h;y++){
      const base=(1+Math.floor(y/cell))*cols+1
      for(let x=0;x<w;x++,i+=4){
        if(!inside(a,i,body))continue
        if(dominant&&a[i+channel]-Math.max(a[i+(channel+1)%3],a[i+(channel+2)%3])<margin)continue
        weight[base+Math.floor(x/cell)]++
      }
    }
    let count=0,biggest=0,runnerUp=0,box
    for(let k=0;k<size;k++){
      if(!weight[k])continue
      let n=weight[k],end=1,left=w,right=0,top=h,bottom=0
      queue[0]=k;weight[k]=0
      for(let q=0;q<end;q++){
        const j=queue[q],x=(j%cols-1)*cell,y=(Math.floor(j/cols)-1)*cell
        left=Math.min(left,x);right=Math.max(right,Math.min(w,x+cell))
        top=Math.min(top,y);bottom=Math.max(bottom,Math.min(h,y+cell))
        for(const offset of edges){
          const r=j+offset
          if(weight[r]){queue[end++]=r;n+=weight[r];weight[r]=0}
        }
      }
      if(n>=minPixels)count++
      if(n>biggest){
        runnerUp=biggest;biggest=n;box=[left,top,right,bottom]
      }else runnerUp=Math.max(runnerUp,n)
    }
    const reasons=[]
    const row={at,count,pixels:biggest,runnerUp,reasons}
    if(!count){reasons.push('missing');previous=undefined;return row}
    if(count>1){reasons.push('duplicate');previous=undefined;return row}
    if(biggest>maxPixels)reasons.push('oversize')
    const [l,t,r,b]=box
    if(!l||!t||r===w||b===h)reasons.push('edge')
    const x=(l+r)/2,y=(t+b)/2
    row.center=[x,y];row.box=box
    if(accent){
      let n=0
      for(let v=t;v<b;v++)for(let u=l;u<r;u++)if(inside(a,(v*w+u)*4,accent.color))n++
      row.accent=n
      if(n<accent.minPixels)reasons.push('accent')
    }
    if(p.guide){
      const [gx,gy,radius]=p.guide[at-p.span[0]]
      row.error=Math.hypot(gx-x,gy-y)
      if(row.error>radius)reasons.push('off-path')
    }
    if(previous){
      row.travel=Math.hypot(x-previous.center[0],y-previous.center[1])
      if(row.travel>p.maxTravel)reasons.push('jump')
      if(Math.max(previous.pixels/biggest,biggest/previous.pixels)>p.maxRatio)reasons.push('size')
    }
    previous=row
    return row
  }
}

export async function follow(p,film){
  const measure=tracker(p)
  const check=()=>need(movieDigest(film)===p.export,'Delivery changed')
  check()
  await reviewRaster(film,p)
  let frames=0
  const rows=[],issues=[]
  for await(const a of pictures(film,p.width*p.height*4)){
    const at=frames++
    if(at<p.span[0]||at>=p.span[1])continue
    const row=measure(at,a)
    if(row.reasons.length)issues.push({at,reasons:row.reasons})
    rows.push(row)
  }
  need(frames===p.frames,'Incomplete picture')
  check()
  return seal({schema:1,kind:'follow',contract:sha(JSON.stringify(p)),export:p.export,
    state:issues.length?'review':'matched',checked:rows.length,rows,issues,
    method:'Color and optional accent within cell-aligned bounds. Inspect contact, look-alikes and occlusion separately.'})
}
