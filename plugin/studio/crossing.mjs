// Foreground crossings. The controls must come from the same camera and
// be rendered separately. The finished film can disagree with a valid matte.
import {checkPass,comparePlates} from './plates.mjs'
import {sha,seal} from './spot.mjs'

const need=(ok,msg)=>{if(!ok)throw new TypeError(msg)}
const within=(n,[lo,hi])=>lo<=n&&n<hi
const interval=(v,min,max)=>Array.isArray(v)&&v.length===2&&v.every(Number.isSafeInteger)&&min<=v[0]&&v[0]<v[1]&&v[1]<=max
const ratio=(n,d)=>d?Math.round(10000*n/d)/10000:null
const integer=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b

export function checkCrossing(p){
  checkPass(p)
  const {width:w,height:h,span:[a,b],clear,hidden,front,switchAt,contact}=p
  need(interval(clear,a,b)&&interval(hidden,clear[1],b)&&integer(switchAt,hidden[1],b-1)&&
    interval(front,switchAt,b),'Give ordered clear, hidden and foreground intervals and the first frame in front')
  need(Array.isArray(contact)&&contact.length===4&&integer(contact[0],a,b-1)&&
    integer(contact[1],0,w-1)&&integer(contact[2],0,h-1)&&integer(contact[3],1,Math.min(96,Math.ceil(Math.min(w,h)*.1))),
    'Use [frame,x,y,radius] near the point of contact')
  if(p.compression!==undefined){
    const c=p.compression
    need(c&&['x','y'].includes(c.axis)&&integer(c.before,switchAt,contact[0]-1)&&
      integer(c.after,contact[0]+1,b-1)&&Number.isFinite(c.minimum)&&c.minimum>=.05&&c.minimum<=.95,
      'Bracket a foreground landing with a reference and a rebound on the intended axis')
  }
  need(integer(p.minPixels,16,w*h)&&integer(p.maxTravel,1,w+h),'Set the minimum object area and maximum center travel')
  need(new Set([p.export,p.backing,p.masks]).size===3,'Use different delivery, backing and mask controls')
}

// R = full solid, G = foreground occluder, B = solid as composited. Ignore
// incidental glints and glows. Compare soft coverage before thresholding.
export function crossingMeter(p){
  checkCrossing(p)
  const {width:w,height:h,contact:[hit,x,y,r]}=p
  const n=w*h*3
  let previous
  return (at,film,back,mask)=>{
    need([film,back,mask].every(v=>v?.length===n),'Check crossing raster size')
    const behind=at<p.switchAt
    let mass=0,shown=0,error=0,over=0,sx=0,sy=0,area=0
    let buried=0,bleed=0,revealed=0,contrast=0,onHand=0,changed=0
    let firstLeak=null,left=w,right=-1,top=h,bottom=-1
    for(let i=0;i<n;i+=3){
      const a=mask[i],g=mask[i+1],b=mask[i+2]
      if(!(a||b))continue
      const target=behind?a*(1-g/255):a
      error+=Math.abs(b-target)
      mass+=a;shown+=b;over+=a*g/255
      if(a<128)continue
      const u=(i/3)%w,v=Math.floor(i/3/w)
      area++;sx+=u;sy+=v
      left=Math.min(left,u);right=Math.max(right,u)
      top=Math.min(top,v);bottom=Math.max(bottom,v)
      const delta=Math.max(Math.abs(film[i]-back[i]),Math.abs(film[i+1]-back[i+1]),Math.abs(film[i+2]-back[i+2]))
      if(target>=160){
        revealed++
        if(delta>=20)contrast++
      }
      if(g>=245&&a>=192){
        if(behind){
          buried++
          if(delta>=40){bleed++;firstLeak??=[u,v]}
        }else{
          onHand++
          if(delta>=20)changed++
        }
      }
    }
    const reasons=[],center=area?[sx/area,sy/area]:null
    const travel=center&&previous?Math.hypot(center[0]-previous[0],center[1]-previous[1]):null
    previous=center
    if(area<p.minPixels)reasons.push('missing-solid')
    if(travel>p.maxTravel)reasons.push('jump')
    if(error>mass*.035)reasons.push('wrong-depth')
    if(within(at,p.clear)&&(!mass||over>mass*.05||shown<mass*.95))reasons.push('not-clear')
    if(within(at,p.hidden)&&(!mass||over<mass*.98||shown>mass*.02||buried<p.minPixels/2))reasons.push('not-hidden')
    if(within(at,p.front)&&(!mass||over<mass*.1||shown<mass*.95||onHand<Math.max(8,area*.04)))reasons.push('no-front-overlap')
    if(buried>=12&&bleed>Math.max(3,buried*.09))reasons.push('show-through')
    if(revealed>=12&&contrast<revealed*.3)reasons.push('weak-solid')
    if(onHand>=8&&changed<onHand*.3)reasons.push('missing-front')
    let touch=null
    if(at===hit){
      // Require an actual edge of the blocker near the prop. A point deep
      // inside both silhouettes cannot prove contact at a fingertip.
      let prop=0,hand=0,outside=0,both=0
      for(let v=Math.max(y-r,0);v<=Math.min(h-1,y+r);v++)for(let u=Math.max(x-r,0);u<=Math.min(w-1,x+r);u++){
        if((u-x)**2+(v-y)**2>r*r)continue
        const j=(v*w+u)*3
        if(mask[j]>=128)prop++
        if(mask[j+1]>=128){hand++;if(mask[j]>=128)both++}
        else outside++
      }
      touch={prop,hand,outside,both}
      if(p.compression?both*2<hand+outside:(!prop||!hand||!outside))reasons.push('contact-region')
    }
    const extent=area?{x:right-left+1,y:bottom-top+1}:null
    return {at,behind,area,center,extent,travel,overlap:ratio(over,mass),visible:ratio(shown,mass),
      error:ratio(error,mass),buried,bleed,firstLeak,revealed,contrast,onHand,changed,touch,reasons}
  }
}

// A palm landing can happen far from any finger edge. Require overlap
// at the named point and a measured squeeze between two wider states.
export function checkCompression(plan,rows){
  const c=plan.compression
  if(!c)return null
  const at=plan.contact[0]
  const size=k=>rows[k-plan.span[0]].extent?.[c.axis]??0
  const before=size(c.before),impact=size(at),after=size(c.after)
  const reference=Math.min(before,after)
  return {at,axis:c.axis,before,impact,after,drop:ratio(reference-impact,reference),
    matched:impact>0&&reference-impact>=reference*c.minimum}
}

export async function crossing(plan,film,backing,masks){
  const measure=crossingMeter(plan)
  const controls=[{path:backing,hash:plan.backing},{path:masks,hash:plan.masks}]
  const {rows}=await comparePlates(plan,film,controls,measure)
  const compression=checkCompression(plan,rows)
  if(compression&&!compression.matched)rows[compression.at-plan.span[0]].reasons.push('no-compression')
  const issues=rows.filter(r=>r.reasons.length).map(({at,reasons})=>({at,reasons}))
  return seal({schema:1,kind:'crossing',contract:sha(JSON.stringify(plan)),export:plan.export,
    backing:plan.backing,masks:plan.masks,state:issues.length?'review':'matched',checked:rows.length,
    method:'Solid coverage, depth, contact neighborhood and film contrast against a clean backing. Inspect edges, performance, sound and physical response separately.',
    compression,rows,issues})
}
