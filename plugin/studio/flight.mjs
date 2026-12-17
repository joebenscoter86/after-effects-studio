// A continuous track with three fixed addresses. Stations can swap their
// work. The carrier travels home with the state acquired at both landings.
import {geometry,add,mul,step,X,Y,Z,tau} from './solid.mjs'
import {rgb,printable} from './ink.mjs'
import {stamp,settle} from './actions.mjs'
const need=(v,m)=>{if(!v)throw new TypeError(m)}
const integer=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b
const shape=(o,k)=>need(o&&Object.getPrototypeOf(o)===Object.prototype&&Object.keys(o).every(n=>k.split(' ').includes(n)),'Expected '+k)
export function flightPlan(job){
  shape(job,'schema id revision world width height frames span first stops home finish order signs focus sheets quotes')
  const {schema,id,revision,world,width,height,frames,span,first,stops,home,finish,order,signs,focus}=job
  const paper=world==='archive'
  need(schema===1&&typeof id==='string'&&/^[a-z][a-z0-9-]{0,49}$/.test(id)&&integer(revision,1,9999)&&
    ['archive','garden'].includes(world),'Use a versioned flight')
  need(integer(width,360,1280)&&width%2===0&&integer(height,360,1280)&&height%2===0&&
    (span?width*16===height*9:width*9===height*16)&&integer(frames,200,450),'Use 9:16 with a presenter or 16:9 without one')
  if(span)need(Array.isArray(span)&&span.length===2&&integer(span[0],0,99999)&&span[1]===span[0]+frames&&
    Number.isFinite(focus)&&focus>=0&&focus<=1,'Select the source and crop')
  need(integer(first,30,100)&&Array.isArray(stops)&&stops.length===2&&integer(stops[0],first+35,frames)&&
    integer(stops[1],stops[0]+58,frames)&&integer(home,stops[1]+64,frames-40),'Leave time for travel, readings and the return')
  const roles=paper?['line','page']:['water','sun']
  if(paper)need(integer(job.sheets,2,40)&&integer(job.quotes,1,10),'Declare the page and quotation counts')
  else need(job.quotes===undefined&&job.sheets===undefined,'Use counts on the report only')
  need(Array.isArray(order)&&order.length===2&&roles.every(k=>order.includes(k)),'Use both stations once')
  shape(signs,['start',...roles,'end'].join(' '))
  for(const key of ['start',...roles,'end']){
    const pair=signs[key]
    need(Array.isArray(pair)&&pair.length===2&&pair.every(s=>printable(s)&&s.length<=11),'Two short lines per screen')
  }
  if(paper){
    const start=(signs.start.join(' ').match(/[0-9]+/g)??[]).join()
    const end=(signs.end.join(' ').match(/[0-9]+/g)??[]).join()
    need([String(job.sheets),[job.sheets,job.quotes].join()].includes(start)&&end===String(job.quotes),
      'Match the screen and the visible count')
  }
  shape(finish,'paint alloy')
  for(const s of [finish.paint,finish.alloy])need(typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s),'Supply paint and metal colors')
  const start=[0,first,stops[0]+26,stops[1]+26]
  const shots=['start',...order,'end'].map((key,i)=>({id:key,span:[start[i],start[i+1]??frames],sign:signs[key],
    station:[0,4,8,0][i]}))
  const events=[...stops,home].map((hit,i)=>({id:'seat-'+i,object:'carrier',verb:'stop',hit,
    span:shots[i+1].span,cue:i===2?'wood':paper?'paper':'metal'}))
  const format={width,height,frames,rate:[30,1],audioHz:48000,channels:1,samples:frames*1600}
  const objects=[{id:'carrier',kind:'mesh',world,...(paper?{sheets:job.sheets,quotes:job.quotes}:{})},{id:'rail',kind:'mesh'},{id:'screens',kind:'type'},
    ...(span?[{id:'presenter',kind:'footage',focus,span}]:[])]
  return {scene:{schema,id,revision,format,objects,events,shots,style:finish},contacts:[],
    hits:events.map(e=>({...e,f:e.hit,sample:e.hit*1600}))}
}

export function journey(job,f){
  const {first,stops:[a,b],home,span,order}=job
  const i=step(f,first,a-5),j=step(f,a+26,b-5),k=step(f,b+26,home)
  const x=4*i+4*j-8*k
  const energy=Math.sin(i*Math.PI)+Math.sin(j*Math.PI)-Math.sin(k*Math.PI)
  const shift=span ? .22*(1-step(f,first-9,first+19)+step(f,home-5,home+18)) : 0
  const wide=span?0:1
  const target=[x+.22*energy,1.80-.04*Math.cos(f*.055),0]
  const eye=add(target,[.50*Math.sin(f*.04)-.76*energy,2.38+.5*energy,6.7+.48*Math.abs(energy)])
  const focal=(span?1.83-shift:.91)+.022*Math.sin(f*.052)
  const state=order.filter((_,index)=>f>=job.stops[index])
  return {f,x,shift,state,view:{target,eye,focal,shift},stations:[0,4,8],
    arrival:[a,b,home].includes(f),light:[-.74,1.25,.78],panel:wide?'full':'presenter'}
}

const dark=0,paint=1,alloy=2,steel=3,paper=4,ink=5,red=6,gold=7,cyan=8,green=9,leaf=10,clay=11
const tint=finish=>[[18,24,28,.09,.73],[...rgb(finish.paint),.12,.46],[...rgb(finish.alloy),.85,.24],
  [164,180,195,.9,.25],[255,239,213,.02,.83],[9,24,35,.02,.78],[251,82,30,.05,.4],[255,188,49,.2,.36],
  [60,218,255,.06,.28],[58,149,73,.02,.71],[169,216,89,.02,.51],[185,79,47,.01,.72]]
const back=[0,0,-1]

function sign(g,x,copy,reveal,archive,active,count){
  const {part,block,label,mark,rod}=g
  part('station-'+x)
  const line=(s,y,max,m)=>label(s,[x,y,-.65],X,Y,Math.min(max,2.55/s.length),m,.16)
  for(const dx of [-1.25,1.25]){
    rod([x+dx,.01,-1],[x+dx,3.12,-1],.079,alloy,12)
    rod([x+dx,.01,-1],[x+dx,.12,-1],.22,paint,18,.02)
  }
  block([x,2.71,-.87],[3.18,1.52,.348],paint,.16,.06)
  block([x,2.71,-.694],[3.02,.052,1.395],alloy,archive?.106:.372,.011,Z)
  block([x,2.71,-.66],[2.927,.016,1.295],ink,archive?.084:.35,.003,Z)
  if(reveal>0){
    line(copy[0],2.993,.273,archive?cyan:leaf)
    line(copy[1],2.506,.407,paper)
  }
  if(count){
    for(let j=0;j<count;j++)block([x+(j-(count-1)/2)*.19,2.146,-.641],[.136,.056,.012],gold,.005,.002)
  }else block([x,2.146,-.641],[.313,.032,.012],active?gold:steel,.005,.002)
  if(reveal<1){
    const h=1.306*(1-reveal)
    block([x,3.36-h/2,-.615],[2.96,.034,h],paint,archive?.064:.25,.003,Z)
    block([x,3.36-h,-.59],[2.96,.048,.048],alloy,.01,.003)
  }
  mark('read-'+x,[x,2.75,-.638])
  mark('left-'+x,[x-1.32,2.75,-.638])
  mark('right-'+x,[x+1.32,2.75,-.638])
}
function shelf(g,x){
  const {block,part,rod}=g
  part('archive')
  for(let j=0;j<3;j++){
    const y=3.92+j*.21
    rod([x-2,y,-2.21],[x+2,y,-2.21],.048,j===0?alloy:paint,10)
    rod([x-2,.037,2.3+j*.12],[x+2,.037,2.3+j*.12],.025,j===0?alloy:dark,8)
  }
  for(const s of [-1,1]){
    const u=x+1.72*s
    block([u,1.98,-1.63],[.62,3.96,.65],paint,.061,.028)
    for(let j=0;j<8;j++){
      block([u,.31+j*.471,-1.27],[.538,.412,.15],dark,.03,.009)
      block([u,.356+j*.471,-1.189],[.302,.103,.02],j%3?paper:alloy,.007,.002)
      block([u,.212+j*.471,-1.16],[.2,.045,.065],steel,.01,.003)
    }
  }
}
function growth(g,x,y,z,n,r=1,background=false){
  const {polygon,part,rod}=g
  part('foliage')
  for(let i=0;i<n;i++){
    const t=i*2.42,a=[x,y+i*.019,z],v=[Math.cos(t),0,Math.sin(t)],side=[v[2],0,-v[0]],len=r*(.36+.04*(i%4))
    const mid=add(add(a,v,len*.47),Y,len*.61)
    const end=add(add(a,v,len),Y,len*(.49+(i%3)*.32))
    for(const s of [-1,1]){
      const p=add(mid,side,s*len*.227),c=background?(s>0?green:paint):(s>0?leaf:green)
      polygon([a,p,mid],Y,c)
      polygon([mid,p,end],Y,c)
    }
    rod(a,mid,r*.011,green,5)
  }
}
function greenhouse(g,x){
  const {rod,part,block}=g
  part('frame')
  for(let i=0;i<16;i++){
    const pt=t=>[x+2.01*Math.cos(t),2.37+1.685*Math.sin(t),-1.91]
    rod(pt(Math.PI*i/16),pt(Math.PI*(i+1)/16),.052,alloy,9)
  }
  for(const s of [-1,1]){
    const u=x+1.84*s
    rod([x+2*s,.01,-1.91],[x+2*s,2.37,-1.91],.052,alloy,9)
    block([u,.29,-1.49],[.62,.59,.76],paint,.082,.03)
    growth(g,u,.57,-1.46,10,1.18,true)
    growth(g,u+.26*s,.67,-1.86,11,2.04,true)
    for(let j=0;j<3;j++)growth(g,u+.5*s,.02,-2.5-j*.38,7,2.48+j*.46,true)
  }
}
function stationTool(g,x,key,job,index,f){
  const {block,rod,part,mark}=g
  const hit=job.stops[index],age=f-hit
  if(age<=-32)return
  const firstVertex=g.points.length
  part('tool-'+x)
  if(job.world==='archive'){
    const stroke=stamp({start:hit-8,hit,end:hit+12,material:'metal',id:key,seed:1,throwDistance:.53})(f)
    const u=x+(key==='line'?-.32:.32),y=1.12+stroke.gap
    block([u,1.89,-.84],[.29,.286,.25],steel,.03,.016)
    block([u,1.77,-.28],[.355,.132,1.25],alloy,.042,.017)
    block([u,1.823,.202],[.274,.04,.206],paint,.043,.011)
    rod([u,y,.23],[u,1.75,.23],.092,steel,18)
    block([u,y+.063,.23],[.55,.125,.662],red,.05,.016)
    mark('tool-'+x,[u,y,.23])
    mark('seat-'+x,[u,1.12,.23])
  }else if(key==='water'){
    rod([x-.79,2,-.79],[x-.79,1.58,-.79],.068,alloy,12)
    rod([x-.79,1.58,-.79],[x-.79,1.58,.04],.068,alloy,12)
    rod([x-.79,1.58,.04],[x-.276,1.58,.04],.068,alloy,12)
    for(let j=0;j<4;j++){
      const t=(age+11-j*4)/11
      if(t>=0&&t<=1){
        const a=[x-.276+.063*t,1.54-.502*t*t,.04]
        rod(a,add(a,Y,.108),.049,cyan,9,.019)
        if(!j){mark('tool-'+x,a);mark('seat-'+x,[x-.213,1.038,.04])}
      }
    }
  }else{
    const u=x+.955,v=1.56
    rod([u,2,-.72],[u,v,-.72],.038,alloy,9)
    rod([u,v,-.75],[u,v,-.52],.266,gold,36,.015)
    for(let j=0;j<10;j++){
      const t=j*tau/10+f*.017,ax=Math.cos(t),ay=Math.sin(t)
      rod([u+ax*.33,v+ay*.33,-.51],[u+ax*.417,v+ay*.417,-.51],.024,gold,6)
    }
    if(age>=-7&&age<16){
      for(let j=0;j<3;j++)rod([u-.28+j*.08,v-.15-j*.037,-.51],[x-.16+j*.22,1.08,.02],.016,gold,5)
    }
  }
  // Retract the tools into their own screens before travelling back through.
  const lower=step(age,-32,-17)*(1-step(age,17,32))
  if(lower<1)for(let i=firstVertex;i<g.points.length;i++){
    const v=g.points[i][0]
    v[1]=1.96+(v[1]-1.96)*lower
    v[2]=-.85+(v[2]+.85)*lower
  }
}

function carriage(g,job,p){
  const {x,state,f}=p,archive=job.world==='archive'
  const {rod,block,part,mark,label,revolve}=g
  part('carrier')
  const rest=settle(f-job.home,16,.35),lift=rest.lift*.06
  for(const dx of [-.664,.664]){
    rod([x+dx,.246,-.297],[x+dx,.246,.731],.182,dark,20,.012)
    rod([x+dx,.246,.73],[x+dx,.246,.764],.152,alloy,18,.01)
    rod([x+dx,.246,.76],[x+dx,.246,.771],.078,steel,12)
  }
  block([x,.507+lift,.2],[1.92,.207,1.37],paint,.139,.032)
  block([x,.619+lift,.2],[1.85,.043,1.33],alloy,.087,.016)
  mark('carrier',[x,.54+lift,.887])
  for(let i=0;i<2;i++){
    const id=(archive?['line','page']:['water','sun'])[i]
    const c=state.includes(id)?(i?gold:cyan):dark
    rod([x-.139+i*.278,.510+lift,.885],[x-.139+i*.278,.510+lift,.907],.052,c,18)
  }
  if(archive){
    part('card')
    block([x,.749,.23],[1.6,.22,.992],dark,.115,.034)
    const thickness=.26/job.sheets
    for(let j=0;j<job.sheets;j++)block([x+.006*Math.sin(j*32),.86+(j+.5)*thickness,.23],[1.49,thickness,.91],paper,.012,0)
    for(let i=0;i<2;i++){
      const id=i?'page':'line',u=x+(i?.32:-.32)
      if(state.includes(id)){
        label(i?'PAGE':'LINE',[u,1.122,.23],X,back,.117,ink,.158)
        block([u,1.124,.383],[.486,.006,.036],i?red:paint,.002,.001)
      }
    }
    const quantity=job.quotes,plural=quantity===1?'':'S'
    const status=state.length===2?quantity+' CITED':state.includes('line')?quantity+' QUOTE'+plural:
      f>=job.first?quantity+' POINT'+plural:'REPORT'
    label(status,[x,.747,.732],X,Y,.142,paper)
    mark('stock',[x,1.12,.23])
  }else{
    part('pot')
    revolve([x,.64,.187],Y,[[0,0],[.326,0],[.403,.338],[.444,.36],[.444,.434],[.343,.434],[.343,.389],[0,.389]],clay,40)
    rod([x,1.027,.187],[x,1.038,.187],.349,ink,36)
    const a=step(f,job.stops[0],job.stops[0]+19),b=step(f,job.stops[1],job.stops[1]+17)
    const height=.063+.19*a+.286*b
    rod([x,1.035,.187],[x,1.035+height,.187],.032,green,10)
    growth(g,x,1.038,.187,4,.32+a*.59)
    if(b>0){
      part('flower')
      const y=1.036+height
      for(let i=0;i<9;i++){
        const t=i*tau/9
        rod([x,y,.196],[x+Math.sin(t)*.231*b,y+Math.cos(t)*.231*b,.20],.078*b,gold,12,.05*b)
      }
      rod([x,y,.2],[x,y,.323],.112*b,clay,24,.021)
    }
    mark('sprout',[x,1.034+height,.187])
  }
}

export function place(job,f){
  const g=geometry(),p=journey(job,f)
  g.stage=true
  const {block,part,rod}=g,archive=job.world==='archive'
  part('rail')
  block([4,.025,.2],[13,.05,1.62],dark,.19,.012)
  for(const z of [-.257,.66])rod([-2.45,.043,z],[10.45,.043,z],.021,alloy,10)
  for(let i=0;i<=70;i++)block([-2.3+i*.18,.052,.92],[.035,.013,i%5===0?.127:.067],steel,0,0)
  for(let i=0;i<3;i++){
    const x=i*4,hit=job.stops[i-1],end=f>=job.home-22
    if(archive)shelf(g,x)
    else greenhouse(g,x)
    const key=i?job.order[i-1]:end?'end':'start'
    const reveal=i?step(f,hit-20,hit-8)*(1-step(f,hit+24,hit+34)):
      1-step(f,job.first,job.first+14)+step(f,job.home-18,job.home-5)
    sign(g,x,job.signs[key],reveal,archive,i?f>=hit:end,
      key==='end'||key==='start'&&job.signs.start.every(s=>/[0-9]/.test(s))?job.quotes:null)
    if(i)stationTool(g,x,key,job,i-1,f)
  }
  carriage(g,job,p)
  return {mesh:g,pose:p,materials:tint(job.finish)}
}
