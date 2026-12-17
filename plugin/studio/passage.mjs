// A small visual vocabulary for moving studies. Words belong to the cut.
// Cards change what the viewer sees without re-timing the recording.
import {seal} from './spot.mjs'
import {ink,blend,mix,printable,rgb} from './ink.mjs'

const need=(v,m)=>{if(!v)throw new TypeError(m)}
const integer=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b
const unit=t=>Math.min(1,Math.max(0,t))
const ease=t=>unit(t)**3*(10+unit(t)*(-15+6*unit(t)))
const ramp=(v,a,b)=>ease((v-a)/(b-a))
const tau=Math.PI*2
function keys(o,list){
  need(o&&Object.getPrototypeOf(o)===Object.prototype&&Object.keys(o).every(k=>list.split(' ').includes(k)),'Expected '+list)
}

export function passage(job,map){
  keys(job,'schema id kind revision span panel focus style mechanism cards')
  const {schema,id,kind,revision,span,style,mechanism,cards,focus,panel}=job
  need(schema===1&&kind==='passage'&&typeof id==='string'&&/^[a-z][a-z0-9-]{0,50}$/.test(id)&&integer(revision,1,9999),
    'Expected a versioned passage')
  need(['type','press','search'].includes(mechanism)&&Array.isArray(cards)&&cards.length>=3&&cards.length<=20,
    'Select a mechanism with 3 to 20 cards')
  const {format,words,screens}=map,{rate:[num,den],width,height}=format
  need(integer(width,180,1440)&&width%2===0&&width*16===height*9&&integer(num,1,1000000)&&integer(den,1,1000000)&&
    num/den>=23&&num/den<=61&&format.audioHz===48000&&[1,2].includes(format.channels),'Use a vertical 48 kHz cut')
  need(Array.isArray(span)&&span.length===2&&integer(span[0],0,format.frames-1)&&integer(span[1],span[0]+1,format.frames)&&
    !span.some(f=>words.some(w=>w.f<f&&w.end>f)),'Keep whole words in range')
  need(!screens.some(s=>s.cut[0]<span[1]&&s.cut[1]>span[0]),'Preserve the existing screen insert')
  const frames=span[1]-span[0],fps=num/den
  need(frames<=Math.min(fps*30,900)&&Number.isFinite(panel)&&panel>=.54&&panel<=.65&&Number.isFinite(focus)&&focus>=0&&focus<=1,
    'Check crop and duration up to 30s')
  keys(style,'paper ground accent')
  for(const key of ['paper','ground','accent'])need(/^#[a-f0-9]{6}$/i.test(style[key]),'Use hex colors')
  const sample=f=>Math.round(f*48000*den/num)
  const copy=words.filter(w=>w.f>=span[0]&&w.end<=span[1]).map((w,i)=>({id:'word-'+i,f:w.f-span[0],text:w.w}))
  const starts=cards.map((c,i)=>{
    keys(c,'at word lead lines tag')
    const {at,word,lead,lines}=c
    need(integer(at,span[0],span[1]-1)&&integer(lead,0,Math.ceil(.6*fps))&&copy.some(w=>w.f+span[0]===at&&w.text===word),
      'Bind each card to a word at its absolute cut frame')
    need(Array.isArray(lines)&&lines.length===2&&lines.every(printable),'Write two short lines per card')
    need(c.tag===undefined||printable(c.tag),'Use a short tag')
    const f=at-lead-span[0]
    need(i!==0||f===0,'Start the first card at the selection edge')
    return f
  })
  const shots=starts.map((f,i)=>{
    const end=starts[i+1]??frames
    need(end-f>=Math.ceil(.62*fps),'Leave reading time for each beat')
    return {id:'beat-'+i,span:[f,end],lines:cards[i].lines,...(cards[i].tag?{tag:cards[i].tag}:{})}
  })
  const objects=[{id:'carrier',kind:'graphic',mechanism},{id:'lettering',kind:'type'}]
  const material={type:'wood',press:'paper',search:'metal'}[mechanism]
  const events=shots.map(({span:[f,end]},i)=>({id:'change-'+i,object:'carrier',verb:'stop',
    span:[f,end],hit:f+Math.round(fps*.20),cue:material}))
  const hits=events.map(e=>({...e,f:e.hit,sample:sample(e.hit)}))
  const edits=Object.fromEntries(events.map(e=>[e.id,{gainDb:mechanism==='search'?-25:-18}]))
  const scene={schema:1,id,revision,sourceHash:map.hash,style,format:{...format,frames,samples:sample(frames)},
    words:copy,objects,events,shots}
  return seal({schema:1,kind:'passage',scene,job,hits,contacts:[],edits})
}

export function passagePainter(plan){
  const {scene,job:{style,mechanism,panel}}=plan
  const {width,height,rate:[n,d]}=scene.format
  const h=2*Math.round(height*panel/2),g=ink(width,h)
  const {pixels,box,disc,line,poly,type}=g
  const paper=rgb(style.paper),dark=rgb(style.ground),color=rgb(style.accent),black=[0,2,4]
  const soft=blend(paper,dark,.48),shadow=blend(black,dark,.24)
  const base=Buffer.alloc(pixels.length)
  let seed=333
  for(let j=0,k=0;j<h;j++)for(let i=0;i<width;i++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    const u=i/width-.5,v=j/h-.26,b=11*(seed/4294967296-.5)
    const light=Math.exp(-6*(u*u+v*v))
    for(let q=0;q<3;q++)base[k++]=Math.min(255,Math.max(0,dark[q]+b+light*(12+.06*color[q])-6*v))
  }
  function center(s,x,y,w,max,c,a=1,spacing=.24,weight=.145){
    const H=Math.min(max,w/(s.length*(.67+spacing)-spacing))
    type(s,x-(s.length*(.67+spacing)-spacing)*H/2,y-H/2,H,c,{alpha:a,width:.67,weight,tracking:spacing})
  }
  function burst(x,y,a,r,col){
    for(let i=0;i<12;i++){
      const t=i*tau/12+a
      line(x+Math.cos(t)*r*.23,y+Math.sin(t)*r*.23,x+Math.cos(t)*r,y+Math.sin(t)*r,r*.16,col)
    }
  }
  // The freshly issued strip advances under the rollers. The next strip
  // pushes the earlier one through the bottom of the machine.
  function press(i,t,lines){
    const q=ramp(t,-1,6),settle=12*Math.exp(-.24*Math.max(0,t-6))*Math.sin(.55*Math.max(0,t-6))
    const dy=398*q+settle
    function ticket(y,[top,bottom],idx){
      if(y>720)return
      for(let j=7;j>=1;j--)box(101-j*2,y+j*2,518+j*4,388,black,.11)
      box(101,y,518,388,blend(paper,dark,.04))
      for(let k=0;k<36;k++){
        const v=k/36
        box(101,y+388*v,518,11,shadow,.06*v+.075*(.5+.5*Math.cos(v*tau)))
      }
      for(let k=0;k<13;k++){
        for(const x of [119,601])disc(x,y+14+30*k,6,shadow)
      }
      box(146,y+26,428,45,dark)
      burst(171,y+48,0,13,color)
      const tag=scene.shots[idx].tag
      if(tag)center(tag,360,y+48,292,24,paper,1,.29)
      else for(let k=0;k<41;k++)box(231+k*6,y+39,(k*13%4)+1,20,paper,.9)
      burst(548,y+48,0,13,color)
      center(top,360,y+132,397,42,dark)
      center(bottom,360,y+226,395,80,dark,1,.21,.175)
      for(let k=0;k<39;k++)box(150+k*11,y+293,6,1.8,dark,.7)
      for(let k=0;k<scene.shots.length;k++)disc(172+376*k/(scene.shots.length-1),y+333,k===idx?9:5,k===idx?color:dark)
      for(let k=0;k<34;k++)poly([[101+k*15.25,y+388],[116.25+k*15.25,y+388],[108.625+k*15.25,y+380]],dark)
    }
    if(i)ticket(149+dy+360*ramp(t,3,12),scene.shots[i-1].lines,i-1)
    ticket(149+dy-398,lines,i)
    base.copy(pixels,0,0,Math.round(150*width/720)*width*3)
    for(let j=0;j<27;j++)box(101,150+j,518,1,black,.72*(1-j/27)**2)
    box(55,57,610,96,shadow)
    for(let j=0;j<47;j++)box(77,98+j,566,1.5,blend(black,soft,.16+.52*Math.sin(j*Math.PI/47)**3))
    for(let k=0;k<24;k++)box(83+23*k,106,1,30,shadow,.48)
    for(const x of [96,624]){
      disc(x,108,33,shadow);disc(x,108,27,soft);disc(x,108,24,dark)
      burst(x,108,(i+q)*1.9,17,color)
    }
    box(148,78,424,4,paper,.16)
    box(148,78,424*(i+q)/scene.shots.length,4,color)
  }
  // A moving circular instrument resolves one signal in a dense field.
  function search(i,t,[a,b]){
    const sweep=ramp(t,0,9),sign=i%2?-1:1
    const time=scene.shots[i].span[0]*30*d/n+t
    const x=360+sign*(84-168*sweep),y=308+13*Math.sin(time*.046)
    for(let j=0;j<20;j++){
      const v=75+j*26
      for(let k=0;k<10;k++){
        const u=60+k*61,len=14+((k*19+j*13)%41)
        box(u,v,len,5,paper,.10+.13*((j+k)%3===0))
      }
    }
    line(x,38,x,600,1,color,.8);line(41,y,679,y,1,color,.8)
    for(let k=0;k<2;k++){
      const u=k?655:65
      box(u,44,1,38,paper);box(u-(k?38:0),44,38,1,paper)
      box(u,562,1,38,paper);box(u-(k?38:0),600,38,1,paper)
    }
    const angle=(x-360)*.008
    const u=Math.sin(angle),v=Math.cos(angle)
    for(const [length,size,c] of [[325,68,black],[321,60,soft],[317,52,dark]]){
      line(x+u*175,y+v*175,x+u*length,y+v*length,size,c)
    }
    for(let j=248;j<306;j+=7)line(x+u*j-v*22,y+v*j+u*22,x+u*j+v*22,y+v*j-u*22,2,soft,.6)
    for(let j=6;j>=1;j--)disc(x,y+j*3,217+j*2,black,.12)
    for(const [r,c] of [[218,soft],[215,shadow],[208,paper],[203,dark],[186,soft],[184,shadow]])disc(x,y,r,c)
    for(let j=0;j<80;j++){
      const theta=j*tau/80+(i+sweep)*.32,cos=Math.cos(theta),sin=Math.sin(theta)
      const r=j%5?195:190
      line(x+cos*r,y+sin*r,x+cos*201,y+sin*201,j%5?1:3,j%5?soft:color)
    }
    for(let j=0;j<10;j++){
      const r=173-j*8
      disc(x,y,r,soft,.013)
    }
    const reveal=ramp(t,1,6),tag=scene.shots[i].tag
    if(!tag)burst(x,y-125,time*.018,21,color)
    else center(tag,x,y-118,212,21,paper,reveal)
    center(a,x,y-49,310,37,paper,reveal)
    center(b,x,y+22,334,63,color,reveal,.20,.16)
    box(x-99,y+80,198,1,soft,.44)
    for(let j=0;j<scene.shots.length;j++)disc(x-73+146*j/(scene.shots.length-1),y+112,j===i?6:3,j===i?color:soft)
    const scan=y-149+298*sweep
    const half=Math.sqrt(166**2-(scan-y)**2)
    box(x-half,scan,half*2,3,color,1-sweep)
  }
  function kinetic(i,t,[a,b]){
    const edge=ramp(t,-2,5),sign=i%2?1:-1
    const wave=t<6?0:Math.sin((t-6)*.52)*Math.exp(-(t-6)*.23)
    const s=.2+.05*(1-edge)+.019*wave
    const y=317+wave*9
    const x=360+sign*(1-edge)*43
    const tail=ramp(t,0,6)
    center(a,x,y-103,566,59,paper,edge,.28,.117)
    box(70,y-30,580,1,paper,.26)
    box(sign>0?70:650-580*tail,y-32,580*tail,5,color)
    center(b,360-sign*(1-tail)*47,y+79,562,134,color,tail,s,.178)
    const angle=i*.33+edge*.33+t*.015
    if(scene.shots[i].tag)center(scene.shots[i].tag,360,92,431,35,paper,edge)
    else burst(360,92,angle,39,color)
    for(let j=0;j<scene.shots.length;j++){
      const x=360+34*(j-(scene.shots.length-1)/2)
      box(x-11,541,22,4,j<=i?paper:soft,j<=i?.9:.28)
    }
  }
  return {h,paint(f){
    base.copy(pixels)
    const i=scene.shots.findIndex(s=>f<s.span[1]),shot=scene.shots[i]
    const t=(f-shot.span[0])*30*d/n
    ;({press,search,type:kinetic})[mechanism](i,t,shot.lines)
    return pixels
  }}
}
