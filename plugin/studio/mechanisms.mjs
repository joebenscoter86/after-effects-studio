import {geometry,X,Y,Z,tau,add,unit,mul,step} from './solid.mjs'
import {rgb} from './ink.mjs'
const rubber=0,enamel=1,metal=2,edge=3,ivory=4,ink=5,red=6,brass=7
const up=[0,0,-1]
export function palette(finish){
  return [[15,19,22,.08,.74],[...rgb(finish.paint),.14,.32],[...rgb(finish.alloy),.93,.22],
    [191,211,218,.94,.24],[243,231,196,.01,.88],[14,24,32,.02,.83],[246,82,25,.05,.38],[213,150,65,.91,.26]]
}
export function pose(job,f){
  const {hit,frames,bounce,orbit,object}=job
  const t=f-hit
  const compression=step(t,-17,-6)*.34+.66*step(t,-6,0)
  const settle=t<=0?0:bounce*Math.abs(Math.sin(t*.61))*Math.exp(-t/5)
  const release=object==='press'?step(t,6,22):0
  const phase=compression*(1-release)-settle
  const orbiting=step(f,0,frames-35)
  const elevation=step(f,frames-45,frames-9)
  const angle=(orbit[0]+(orbit[1]-orbit[0])*orbiting)*tau/360
  const tilt=(object==='press'?20+17*elevation:31+22*elevation)*tau/360
  const distance=object==='press'?8.1:7.3
  const target=[0,object==='press'?1.83-.23*elevation:1.18-.85*elevation,object==='press'?0:-.55*(1-elevation)]
  const eye=add(target,mul([Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt)],distance))
  const rear=step(f,4,frames*.28)*(1-step(f,frames*.52,frames*.74))
  return {f,phase,settle,release,impact:t===0,view:{target,eye,focal:object==='press'?1.72:1.68-.44*rear+.23*elevation}}
}

function check(g,center,right,vertical,scale,material){
  const pt=(x,y)=>add(add(center,right,x*scale),vertical,y*scale)
  const u=pt(-.47,0),v=pt(-.14,-.31),w=pt(.46,.34)
  g.rod(u,v,.081*scale,material,12)
  g.rod(v,w,.081*scale,material,12)
}
function screw(g,p,axis,r){
  g.rod(p,add(p,axis,.018),r,edge,20,.006)
  const v=add(p,axis,.0185)
  g.rod(add(v,X,-r*.65),add(v,X,r*.65),r*.095,rubber,6)
}

function press(g,job,p){
  const {part,rod,revolve,block,mark,label}=g
  part('feet')
  for(const x of [-1,1])for(const z of [-.81,.81])rod([x,0,z],[x,.11,z],.148,rubber,24,.02)
  part('base')
  block([0,.205,0],[2.65,.27,2.33],enamel,.24,.06)
  block([0,.343,0],[2.56,.027,2.24],metal,.21,.01)
  block([0,.401,0],[2.5,.095,2.18],enamel,.2,.04)
  for(const x of [-1.08,1.08])for(const z of [-.9,.9])screw(g,[x,.45,z],Y,.057)
  const paper=.501
  block([0,.465,.22],[1.97,.032,1.65],rubber,.062,.01)
  part('card')
  block([0,.491,.27],[1.76,.02,1.55],ivory,.029,.006)
  for(let j=0;j<3;j++)block([-.72,paper+.002,.81-.056*j],[.16+.06*j,.004,.016],ink,0,0)
  for(let j=0;j<18;j++)block([.39+.022*j,paper+.003,.83],[j%2?.014:.007,.005,.17],ink,0,0)
  if(p.f>=job.hit){
    part('imprint')
    label(job.title,[0,paper+.002,.215],X,up,Math.min(.188,1.27/job.title.length),red,.17)
    for(const z of [-.01,.44])block([0,paper+.002,z],[1.27,.004,.021],red,0,0)
    mark('mark',[0,paper+.002,.215])
  }
  part('tower')
  block([0,1.69,-.78],[.68,2.49,.50],enamel,.13,.057)
  block([0,.697,-.78],[.87,.49,.59],enamel,.113,.055)
  block([0,.917,-.78],[.79,.052,.548],metal,.1,.016)
  part('rear')
  block([0,1.73,-1.031],[.42,1.02,.026],metal,.012,.008)
  for(let j=0;j<8;j++)block([0,1.42+.09*j,-1.05],[.288,.033,.018],rubber,.005,.003)
  mark('rear',[0,1.74,-1.052])
  part('bridge')
  block([0,2.39,-.26],[.74,.38,1.52],enamel,.16,.082)
  revolve([0,2.39,.20],Y,[[0,-.24],[.34,-.24],[.41,-.16],[.41,.17],[.36,.23],[0,.23]],enamel)
  for(const y of [2.12,2.62])rod([0,y,.20],[0,y+.073,.20],.259,metal,48,.018)
  for(let j=0;j<3;j++)block([0,2.32+.067*j,.61],[.17,.022,.016],metal,.006,.003)
  mark('front',[0,2.39,.62])
  const gap=.76*(1-p.phase),bottom=paper+gap,top=bottom+.306
  const pivot=[0,2.86,-.78],pin=[0,2.86+gap,.2]
  part('die')
  block([0,bottom+.051,.20],[1.55,.102,.699],rubber,.078,.019)
  block([0,bottom+.17,.20],[1.64,.16,.791],metal,.11,.034)
  block([0,bottom+.267,.20],[1.45,.077,.70],enamel,.091,.024)
  mark('contact',[0,bottom,.2]);mark('stock',[0,paper,.2])
  part('piston')
  rod([0,top,.20],pin,.131,edge,44,.014)
  rod([0,top,.20],[0,top+.114,.20],.245,metal,40,.018)
  rod([0,pin[1]-.134,.20],pin,.157,metal,32,.01)
  const a=top+.114,b=2.12
  part('spring')
  let last
  for(let j=0;j<=120;j++){
    const t=j/120,phi=t*tau*5
    const next=[.179*Math.sin(phi),a+(b-a)*t,.2+.179*Math.cos(phi)]
    if(last)rod(last,next,.028,edge,7)
    last=next
  }
  part('arm')
  const v=unit(add(pin,pivot,-1)),normal=[0,v[2],-v[1]]
  for(const x of [-.216,.216]){
    block(add(add(pivot,v,.78),X,x),[.108,.226,1.88],metal,.051,.024,normal)
    block(add(add(add(pivot,v,1.15),X,x),X,.054*Math.sign(x)),[.012,.103,.497],rubber,.005,.002,normal)
  }
  for(const pos of [pivot,pin]){
    rod(add(pos,X,-.402),add(pos,X,.402),.102,edge,30,.01)
    for(const s of [-1,1]){
      const a=add(pos,X,s*.319),b=add(pos,X,s*.384)
      rod(a,b,.149,metal,30,.016)
      rod(b,add(b,X,s*.025),.073,rubber,18,.007)
    }
  }
  const grip=add(pivot,v,1.73)
  rod(add(grip,X,-.8),add(grip,X,.8),.115,edge,32,.018)
  for(const s of [-1,1]){
    const side=mul(X,s)
    revolve(grip,side,[[0,.3],[.154,.3],[.185,.36],[.199,.683],[.171,.789],[.117,.82],[0,.82]],red,32)
    rod(add(grip,side,.326),add(grip,side,.355),.19,metal,32,.006)
    rod(add(grip,side,.819),add(grip,side,.835),.084,metal,24,.007)
  }
  mark('handle',grip);mark('hinge',pivot)
  p.joint=Math.atan2(v[1],v[2]);p.gap=gap
}

function compass(g,job,p){
  const {rod,part,revolve,mark,label,polygon}=g
  const zero=[0,0,0]
  part('case')
  revolve(zero,Y,[[0,0],[1.16,0],[1.32,.06],[1.394,.14],[1.394,.4],[1.35,.465],[1.26,.498],[1.22,.498],[1.21,.368],[0,.368]],metal,88)
  for(let i=0;i<80;i++){
    const t=tau*i/80,v=[Math.sin(t)*1.39,.17,Math.cos(t)*1.39]
    rod(v,add(v,Y,.193),.019,enamel,6)
  }
  revolve(zero,Y,[[1.217,.478],[1.34,.466],[1.335,.50],[1.32,.52],[1.259,.52],[1.208,.49],[1.208,.365]],metal,88)
  part('dial')
  rod([0,.365,0],[0,.396,0],1.212,ivory,80)
  const at=(t,r,h=.51)=>[r*Math.sin(t),h-.112,-r*Math.cos(t)]
  for(let i=0;i<72;i++){
    const t=tau*i/72
    rod(at(t,i%3?.999:.9),at(t,1.101),i%3?.007:.014,i===0?red:ink,6)
  }
  for(let j=0;j<8;j++){
    const t=j*tau/8,r=j%2?.46:.689
    polygon([at(t,r),at(t-.69,.16),at(t,0)],Y,ink)
    polygon([at(t,r),at(t+.69,.16),at(t,0)],Y,brass)
  }
  for(let j=0;j<4;j++)label('NESW'[j],at(j*tau/4,.801,.513),X,up,.122,j?ink:red)
  mark('north',at(0,.80,.514))
  part('needle')
  const swing=(1-step(p.f,0,job.hit-7))*tau*1.1+Math.sin(p.f*.49)*Math.exp(-p.f*.042)*.8
  for(const [t,m] of [[swing,red],[swing+Math.PI,edge]]){
    polygon([at(t,.972,.515),at(t-1.57,.11,.515),at(t,.01,.515),at(t+1.57,.11,.515)],Y,m)
  }
  rod([0,.403,0],[0,.421,0],.11,metal,22)
  mark('needle',at(swing,.82,.515))
  part('hinge')
  const pivot=[0,.52,-1.344]
  rod(add(pivot,X,-.51),add(pivot,X,.51),.097,edge,24,.013)
  for(const x of [-.438,0,.438]){
    const a=add(pivot,X,x-.09)
    rod(a,add(a,X,.18),.112,metal,24,.012)
  }
  mark('hinge',pivot)
  const theta=(1-p.phase)*1.83
  const z=[0,Math.sin(theta),Math.cos(theta)],y=[0,Math.cos(theta),-Math.sin(theta)]
  const lid=add(pivot,z,1.344)
  part('lid')
  revolve(lid,y,[[0,.004],[1.25,.004],[1.25,0],[1.335,0],[1.375,.045],[1.375,.127],
    [1.318,.18],[1.18,.216],[0,.216]],metal,88)
  part('outside')
  rod(add(lid,y,.211),add(lid,y,.236),1.154,enamel,84,.012)
  for(let j=0;j<24;j++){
    const t=j*tau/24,v=add(mul(X,Math.cos(t)),z,Math.sin(t))
    const a=add(lid,y,.237)
    rod(add(a,v,j%3?.97:.883),add(a,v,1.038),j%3?.009:.02,metal,8)
  }
  label(job.title,add(lid,y,.239),X,mul(z,-1),Math.min(.23,1.52/job.title.length),ivory)
  mark('cap',add(lid,y,.239))
  part('inside')
  rod(add(lid,y,.001),add(lid,y,.004),1.235,enamel,84)
  for(const r of [.73,.79,1.13]){
    revolve(lid,y,[[r,-.003],[r+.019,-.003],[r+.019,.002]],metal,72)
  }
  check(g,add(lid,y,-.015),X,z,.94,metal)
  mark('seal',add(lid,y,-.04))
  mark('contact',add(lid,z,1.31));mark('stock',[0,.52,1.31])
  p.gap=Math.sin(theta)*2.654;p.joint=theta
}

export function construct(job,f){
  const mesh=geometry(job.font),p=pose(job,f)
  if(job.font)mesh.checkRays=true
  if(job.object==='press')press(mesh,job,p)
  else compass(mesh,job,p)
  return {mesh,pose:p,materials:palette(job.finish)}
}
