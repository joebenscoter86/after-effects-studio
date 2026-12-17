// Compare a foreground proof with the rendered film, using the same camera
// without the cutout and a lossless RGB coverage pass. Never infer intent.
import {checkPass,comparePlates} from './plates.mjs'
import {sha,seal} from './spot.mjs'

const need=(v,m)=>{if(!v)throw new TypeError(m)}
const inside=(at,[a,b])=>at>=a&&at<b
const span=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isSafeInteger)&&v[0]>=0&&v[1]>v[0]
const round=v=>Math.round(v*10000)/10000
const ratio=(a,b)=>b?round(a/b):null
function validate(p){
  checkPass(p)
  need([p.contact,p.hold].every(v=>span(v)&&v[0]>=p.span[0]&&v[1]<=p.span[1]),
    'Use contact and type hold intervals within the visible cutout span')
}

function beside(mask,i,w,h){
  const y=Math.floor(i/w),x=i-y*w
  for(let j=-2;j<=2;j++){
    if(y+j<0||y+j>=h)continue
    for(let k=-2;k<=2;k++){
      if(x+k>=0&&x+k<w&&mask[(i+j*w+k)*3]>=128)return true
    }
  }
  return false
}

export function measurePaper(p,at,frame,back,mask){
  const {width:w,height:h}=p,n=w*h*3
  need([frame,back,mask].every(a=>a?.length===n),'Check raster size')
  let area=0,drawn=0,cast=0,dark=0,edge=0,text=0,covered=0,stray=0,field=0,firstCover=null
  let lostInk=0,sumX=0,sumY=0,shadowX=0,shadowY=0
  const landed=inside(at,p.contact),reading=inside(at,p.hold)
  for(let i=0;i<n;i+=3){
    const a=mask[i],g=mask[i+1],b=mask[i+2]
    if(b>=128){
      text++
      if(a>=128){
        covered++
        firstCover??=[(i/3)%w,Math.floor(i/3/w)]
      }
    }
    const dr=back[i]-frame[i],dg=back[i+1]-frame[i+1],db=back[i+2]-frame[i+2]
    const change=Math.max(Math.abs(dr),Math.abs(dg),Math.abs(db))
    if(b>=128&&change>48)lostInk++
    if(a>=128){
      area++
      sumX+=(i/3)%w
      sumY+=Math.floor(i/3/w)
      // A missing cutout can still leave its own cast in the render.
      // Require contrast against the predicted shadowed paper as well as
      // the clean receiver. G is unoccluded attenuation in RGB.
      const g8=g/255
      const overCast=Math.max(Math.abs(dr-back[i]*g8),Math.abs(dg-back[i+1]*g8),Math.abs(db-back[i+2]*g8))
      if(change>=14&&overCast>=14)drawn++
    }else if(a<32&&g>=22){
      // Sample only the exposed cast. A strong silhouette edge alone cannot
      // substitute for a darkened receiver beneath an independently lit prop.
      cast++
      const drop=.2126*dr+.7152*dg+.0722*db
      if(drop>=Math.max(4,Math.min(14,g*.10))){
        dark++
        shadowX+=(i/3)%w
        shadowY+=Math.floor(i/3/w)
        if(beside(mask,i/3,w,h))edge++
      }
    }else if(a<8&&g<4){
      field++
      if(change>36)stray++
    }
  }
  const reasons=[]
  if(area<16||drawn<.3*area)reasons.push('foreground')
  if(cast<8||dark<.65*cast)reasons.push('shadow')
  if(landed&&edge<3)reasons.push('contact')
  if(reading&&(text<8||lostInk>.12*text))reasons.push('lettering')
  if(reading&&covered)reasons.push('occlusion')
  if(!field||stray>Math.max(16,field*.012))reasons.push('background')
  return {at,landed,reading,area,drawn:ratio(drawn,area),center:area?[round(sumX/area),round(sumY/area)]:null,
    cast,dark:ratio(dark,cast),shadowCenter:dark?[round(shadowX/dark),round(shadowY/dark)]:null,
    edge,text,lostInk,covered,firstCover,stray,field,reasons}
}

export async function paper(plan,film,backing,masks){
  validate(plan)
  const controls=[{path:backing,hash:plan.backing},{path:masks,hash:plan.masks}]
  const {rows,issues}=await comparePlates(plan,film,controls,(...args)=>measurePaper(plan,...args))
  return seal({schema:1,kind:'paper',contract:sha(JSON.stringify(plan)),export:plan.export,
    backing:plan.backing,masks:plan.masks,state:issues.length?'review':'matched',checked:rows.length,
    method:'Foreground, exposed cast, contact boundary and protected type against supplied controls. Inspect light, copy and motion separately.',
    rows,issues})
}
