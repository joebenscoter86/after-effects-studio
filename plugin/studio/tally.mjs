// Count separated objects from decoded pixels. Expected totals and identity
// anchors never guide segmentation or tell it when to stop searching.
import {lstatSync,readFileSync} from 'node:fs'
import {seal,sha} from './spot.mjs'
import {checkPass,comparePlates} from './plates.mjs'

const need=(v,m)=>{if(!v)throw new TypeError(m)}
const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi
const key=v=>typeof v==='string'&&/^[\w.-]{1,64}$/.test(v)
const applies={gte:(x,y)=>x>=y,gt:(x,y)=>x>y,lte:(x,y)=>x<=y,lt:(x,y)=>x<y}
const limit=256

// A deliberately narrow interchange format. Reject ambiguous quoting,
// decimals and precision loss instead of guessing at a spreadsheet dialect.
export function totals(rule,bytes){
  const {id,group,value,op,threshold}=rule??{}
  const cols=[id,group,value]
  need(cols.every(key)&&new Set(cols).size===3&&typeof op==='string'&&
    Object.hasOwn(applies,op)&&Number.isSafeInteger(threshold),'Use separate ID, group and integer columns and a comparison')
  need(Buffer.isBuffer(bytes)&&bytes.length>0&&bytes.length<=1e6,'Expected a small table')
  const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes).replace(/\r\n/g,'\n').replace(/\n$/,'')
  need(!/["\r\0]/.test(text),'Use simple unquoted CSV')
  const [columns,...lines]=text.split('\n').map(line=>line.split(','))
  need(columns.length<=64&&columns.every(key)&&new Set(columns).size===columns.length&&
    cols.every(c=>columns.includes(c))&&int(lines.length,1,limit),'Check header and row count')
  const [i,g,v]=cols.map(c=>columns.indexOf(c))
  const groups=new Map(),ids=new Set()
  const records=lines.map(row=>{
    const item=row[i],name=row[g],raw=row[v],amount=Number(raw)
    need(row.length===columns.length&&key(item)&&key(name)&&!ids.has(item),'Check row shape, groups and unique IDs')
    need(/^-?(0|[1-9]\d*)$/.test(raw)&&Number.isSafeInteger(amount),'Use exact integer measurements')
    ids.add(item)
    const selected=applies[op](amount,threshold)
    if(!groups.has(name))groups.set(name,{group:name,total:0,selected:0})
    const entry=groups.get(name)
    entry.total++
    if(selected)entry.selected++
    return {id:item,group:name,value:amount,selected}
  })
  return seal({schema:1,kind:'totals',source:sha(bytes),rule:{id,group,value,op,threshold},
    total:records.length,selected:records.filter(r=>r.selected).length,groups:[...groups.values()],records})
}

export function readTotals(rule,file){
  const s=lstatSync(file)
  need(s.isFile()&&s.size<=1e6,'Use a local table under 1 MB')
  return totals(rule,readFileSync(file))
}

const band=b=>Array.isArray(b)&&b.length===2&&b.every(rgb=>Array.isArray(rgb)&&rgb.length===3&&rgb.every(c=>int(c,0,255)))&&b[0].every((c,i)=>c<=b[1][i])
const inBand=(b,r,g,v)=>r>=b[0][0]&&r<=b[1][0]&&g>=b[0][1]&&g<=b[1][1]&&v>=b[0][2]&&v<=b[1][2]
function inside([x,y,w,h],a,b){return x<=a&&a<x+w&&y<=b&&b<y+h}
function intersects([x,y,w,h],[i,j,u,v]){return i<x+w&&x<i+u&&j<y+h&&y<j+v}

export function prepareTally(p,table){
  checkPass(p)
  need(p.source===table.source,'Source changed')
  const {width:w,height:h,detector:d,zones,anchors}=p
  need(int(d?.difference,1,255)&&int(d.minArea,4,w*h)&&int(d.maxArea,d.minArea,w*h)&&
    int(d.minInk,1,d.maxArea)&&int(d.maxBlank,0,d.minInk-1)&&band(d.ink)&&
    (d.body===undefined||band(d.body)),'Check object size, difference and marker calibration')
  need(Array.isArray(zones)&&zones.length===table.groups.length&&new Set(zones.map(z=>z.group)).size===zones.length,
    'Give every group one distinct zone')
  const areas=zones.map(({group,box})=>{
    const entry=table.groups.find(r=>r.group===group)
    need(entry&&Array.isArray(box)&&box.length===4&&box.every(Number.isSafeInteger),'Check group name and pixel bounds')
    const [x,y,a,b]=box
    need(x>=0&&y>=0&&a>0&&b>0&&x+a<=w&&y+b<=h,'Zone outside picture')
    return {...entry,box}
  })
  need(areas.every((z,i)=>areas.slice(0,i).every(other=>!intersects(z.box,other.box))),'Overlapping zones')
  if(anchors!==undefined){
    need(Array.isArray(anchors)&&anchors.length===table.total&&new Set(anchors.map(a=>a.id)).size===anchors.length,
      'Provide one anchor for every ID or omit anchors')
    for(const {id,x,y,radius} of anchors){
      const row=table.records.find(r=>r.id===id)
      need(row&&int(x,0,w-1)&&int(y,0,h-1)&&int(radius,1,Math.max(w,h))&&
        inside(areas.find(a=>a.group===row.group).box,x,y),'Check anchor ID, center and radius')
    }
  }
  return areas
}

function objects(p,picture,empty){
  const {width:w,height:h,detector:d}=p,n=w*h
  need(picture.length===3*n&&empty.length===3*n,'Check frame size')
  const map=new Uint8Array(n),queue=new Uint32Array(n)
  for(let k=0,i=0;k<n;k++,i+=3){
    const r=picture[i],g=picture[i+1],b=picture[i+2]
    const delta=Math.max(Math.abs(r-empty[i]),Math.abs(g-empty[i+1]),Math.abs(b-empty[i+2]))
    if(delta>=d.difference&&(!d.body||inBand(d.body,r,g,b)))map[k]=inBand(d.ink,r,g,b)?2:1
  }
  const items=[]
  let end,ink
  function add(k){
    if(!map[k])return
    if(map[k]===2)ink++
    map[k]=0
    queue[end++]=k
  }
  for(let k=0;k<n;k++){
    if(!map[k])continue
    end=ink=0
    add(k)
    let x0=w,y0=h,x1=0,y1=0
    for(let head=0;head<end;head++){
      const q=queue[head],x=q%w,y=(q-x)/w
      x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
      if(x>0)add(q-1)
      if(x+1<w)add(q+1)
      if(y>0)add(q-w)
      if(y+1<h)add(q+w)
    }
    if(end<d.minArea)continue
    if(items.length===limit)return {items,overflow:true}
    items.push({box:[x0,y0,x1-x0+1,y1-y0+1],area:end,ink,
      selected:ink>=d.minInk?true:ink<=d.maxBlank?false:null})
  }
  return {items,overflow:false}
}

export function measureTally(p,table,areas,at,picture,empty){
  const {items,overflow}=objects(p,picture,empty)
  const reasons=new Set(),seen=new Set()
  const groups=areas.map(({group})=>({group,total:0,selected:0}))
  if(overflow)reasons.add('overflow')
  for(const o of items){
    const [x,y,w,h]=o.box,cx=x+(w-1)/2,cy=y+(h-1)/2
    if(o.area>p.detector.maxArea)reasons.add('oversize')
    if(o.selected===null)reasons.add('uncertain')
    if(x===0||y===0||x+w===p.width||y+h===p.height)reasons.add('edge')
    const index=areas.findIndex(z=>inside(z.box,cx,cy))
    if(index<0){reasons.add('outside');continue}
    const g=groups[index]
    o.group=g.group
    g.total++
    if(o.selected)g.selected++
    if(!p.anchors)continue
    const matches=p.anchors.filter(a=>Math.hypot(cx-a.x,cy-a.y)<=a.radius)
    if(matches.length!==1||seen.has(matches[0].id)){reasons.add('registration');continue}
    o.id=matches[0].id
    seen.add(o.id)
    const row=table.records.find(r=>r.id===o.id)
    if(row.group!==g.group||row.selected!==o.selected)reasons.add('identity')
  }
  if(p.anchors&&seen.size!==table.total)reasons.add('registration')
  const selected=items.filter(o=>o.selected).length
  if(items.length!==table.total)reasons.add('total')
  if(selected!==table.selected)reasons.add('selected')
  if(groups.some((g,i)=>g.total!==areas[i].total||g.selected!==areas[i].selected))reasons.add('group')
  return {at,total:items.length,selected,groups,items,reasons:[...reasons]}
}

export async function tally(plan,source,film,backing){
  const table=readTotals(plan.rule,source),areas=prepareTally(plan,table)
  const {rows,issues}=await comparePlates(plan,film,[{path:backing,hash:plan.backing}],
    (...args)=>measureTally(plan,table,areas,...args))
  need(readTotals(plan.rule,source).source===table.source,'Source changed during review')
  return seal({schema:1,kind:'tally',contract:sha(JSON.stringify(plan)),table,export:plan.export,backing:plan.backing,
    identities:!!plan.anchors,state:issues.length?'review':'matched',checked:rows.length,rows,issues,
    method:'Connected regions and marker ink in a calibrated hold. Check words, sound, identity and motion separately.'})
}
