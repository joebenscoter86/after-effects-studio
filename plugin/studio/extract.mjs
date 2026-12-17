// A new scene family. The presenter stays on the edit clock. Twenty sheets
// expose five cited lines. The same five marks travel into a short proof list.
import {seal} from './spot.mjs'
import {ink,blend,mix,printable,rgb} from './ink.mjs'
const need=(v,s)=>{if(!v)throw new TypeError(s)}
const unit=n=>Math.min(1,Math.max(0,n))
const ease=t=>unit(t)**3*(10+unit(t)*(-15+6*unit(t)))
const range=(x,a,b)=>ease((x-a)/(b-a))
const out=t=>1-(1-unit(t))**4
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b
function keys(obj,list){
  need(obj&&Object.getPrototypeOf(obj)===Object.prototype&&Object.keys(obj).every(k=>list.split(' ').includes(k)),'Expected '+list)
}
export function extractPlan(job,map){
  keys(job,'schema id revision kind span style focus panel sources open result timing gains')
  need(job.schema===1&&job.kind==='extract'&&/^[a-z][a-z0-9-]{0,62}$/.test(job.id)&&typeof job.id==='string'&&
    int(job.revision,1,99999),'Use a schema 1 extract scene with a short id and positive revision')
  const {format}=map,{rate:[n,d],width,height}=format
  need(width*16===height*9&&int(width,180,1440)&&width%2===0&&int(n,1,1000000)&&int(d,1,1000000)&&n/d>=23&&n/d<=61&&
    format.audioHz===48000&&[1,2].includes(format.channels),'Expected 9:16 at 23–61 fps with 48 kHz dialogue')
  const {span,style,focus,panel,sources,timing:t,gains={},open,result}=job
  need(Array.isArray(span)&&span.length===2&&int(span[0],0,format.frames-1)&&int(span[1],span[0]+1,format.frames),'Check source range')
  const frames=span[1]-span[0]
  need(frames*d<=n*30&&frames>=90&&frames<=900,'Choose 90–900 frames up to 30s')
  for(const f of span)need(!map.words.some(w=>w.f<f&&w.end>f),'Selection divides a word')
  need(!map.screens.some(s=>s.cut[0]<span[1]&&s.cut[1]>span[0]),'Select presenter footage without baked screens')
  need(printable(open)&&printable(result),'Use 1–14 uppercase letters, digits, spaces or . / -')
  need(Array.isArray(sources)&&sources.length===5&&sources.every((x,i)=>int(x,1,20)&&(!i||x>sources[i-1])),
    'Select five ascending page numbers from 1 to 20')
  need(Number.isFinite(focus)&&focus>=0&&focus<=1&&Number.isFinite(panel)&&panel>=.53&&panel<=.65,'Check source crop and panel ratio')
  keys(style,'paper ground accent')
  for(const k of ['paper','ground','accent'])need(/^#[a-f0-9]{6}$/i.test(style[k]),'Use hex colors')
  keys(t,'spread mark hit')
  const {spread,mark,hit}=t
  need(int(spread,14,frames)&&int(mark,spread+10,frames)&&int(hit,mark+60,frames-Math.ceil(.85*n/d)),
    'Leave time for the opening, transfer and final hold')
  keys(gains,'turn select land')
  need(Object.values(gains).every(x=>Number.isFinite(x)&&x>=-90&&x<=3),'Use cue gains between -90 and +3 dB')
  const sample=f=>Math.round(f*48000*d/n)
  const words=map.words.filter(w=>w.f>=span[0]&&w.end<=span[1]).map((w,i)=>({id:'word-'+i,f:w.f-span[0],text:w.w}))
  const sheets=Array.from({length:20},(_,i)=>({id:'sheet-'+(i+1),kind:'sheet',number:i+1}))
  const lines=sources.map((page,i)=>({id:'line-'+(i+1),kind:'excerpt',parent:'sheet-'+page,page}))
  const events=[
    {id:'turn',object:'sheets',verb:'feed',hit:spread,span:[0,mark],cue:'paper'},
    {id:'select',object:'citations',verb:'mark',hit:mark,span:[mark,hit-20],cue:'paper'},
    {id:'land',object:'citations',verb:'stop',hit,span:[hit-20,frames],cue:'wood'}
  ]
  const shots=[{id:'report',span:[0,mark]},{id:'collect',span:[mark,hit]},{id:'review',span:[hit,frames]}]
  const scene={schema:1,id:job.id,revision:job.revision,sourceHash:map.hash,style,
    format:{...format,frames,samples:sample(frames)},words,shots,events,
    objects:[{id:'sheets',kind:'group'},{id:'citations',kind:'group'},...sheets,...lines]}
  const hits=events.map(e=>({...e,f:e.hit,sample:sample(e.hit)}))
  const contacts=lines.map((l,i)=>({event:'select',f:mark+i*4,object:l.id}))
  const edits=Object.fromEntries(events.map((e,i)=>[e.id,{gainDb:gains[e.id]??[-8,-15,-12][i]}]))
  // A sampled pose table is the handoff to drawing, sound and QA. The last
  // range slowly breathes. Editing the strike never changes the introduction.
  const poses=Array.from({length:frames},(_,f)=>{
    const shift=range(f,hit-39,hit-4),spreadEase=range(f,0,spread+17)
    const turn=range(f,spread+7,mark+12)
    const camera={tilt:mix(-.078,.005,turn)*(1-shift),scale:mix(.91,1,turn)}
    const pages=sheets.map(({id},i)=>{
      const col=i%5,row=Math.floor(i/5),ix=col-2,iy=row-1.5
      const t=out((f-(i%5)*1.4-row*1.8)/(spread+7))
      const peel=range(f,hit-32+row*2+col,hit-9+row*1.7+col)
      const rise=Math.sin((t+peel)*Math.PI)
      const u=ix*120*camera.scale,v=iy*110*camera.scale
      const z=.87+.13*t-.25*peel
      const x=360+mix(-i*.8+9,u-v*camera.tilt,t)+26*rise+ix*70*peel
      const y=384+mix(i*1.5-16,v+u*camera.tilt,t)-86*rise+555*peel
      const angle=(1-t)*(i-11)*.025+camera.tilt*.7+peel*ix*.19
      return {id,x,y,w:86*z,h:97*z,angle,bend:rise*.7,fade:1-peel}
    })
    const marks=lines.map(({id,page},i)=>{
      const p=pages[page-1],offset=(i%3-1)*12+8
      const select=out((f-mark-i*4+5)/10)
      const start=hit-43+i*3,phase=unit((f-start)/(hit-8+i*2-start))
      const r=ease(phase),arc=Math.sin(Math.PI*phase)
      // Lift into reading order before widening. Once the marks peel away
      // they no longer inherit the falling sheets' transforms.
      const lift=range(f,hit-43,hit-21)
      const col=(page-1)%5-2,row=Math.floor((page-1)/5)-1.5
      const sourceX=360+col*120-row*.55-Math.sin(.0035)*offset
      const sourceY=384+row*110+col*.6+Math.cos(.0035)*offset
      const age=f-(hit-8+i*2)
      const rebound=age>0?Math.sin(age*.54)*Math.exp(-age*.21)*5:0
      const attached=f<hit-43
      return {id,page,select,r,x:attached?p.x-Math.sin(p.angle)*offset:mix(sourceX,360,r)+arc*(i%2?22:-22),
        y:attached?p.y+Math.cos(p.angle)*offset:mix(sourceY,211+i*79,lift)-Math.sin(lift*Math.PI)*22+rebound,
        w:mix(.79*86,558,r),h:mix(97*.095,62,r),angle:attached?p.angle:.0035*(1-lift)-.038*arc}
    })
    return {f,sample:sample(f),shot:shots.find(s=>s.span[1]>f).id,camera,pages,marks,shift,spread:spreadEase}
  })
  return seal({schema:1,kind:'extract',job,scene,hits,edits,contacts,frames:poses})
}

export function panelPainter(plan){
  const {width,height}=plan.scene.format
  const {open,result,style,panel,timing}=plan.job
  const h=2*Math.round(height*panel/2),k=width/720
  const g=ink(width,h),{pixels,poly,box,line,type,disc,numeral}=g
  const ground=rgb(style.ground),paper=rgb(style.paper),accent=rgb(style.accent)
  const black=[6,8,10],white=[255,255,248],muted=blend(paper,ground,.55)
  const backdrop=Buffer.alloc(pixels.length)
  let seed=5439
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  for(let j=0,i=0;j<h;j++)for(let x=0;x<width;x++){
    const u=x/width,v=j/h
    const bloom=Math.exp(-4*((u-.3)**2+(v-.3)**2))
    const grain=10*(random()-.5)-12*v*v
    for(let q=0;q<3;q++)backdrop[i++]=Math.max(0,Math.min(255,ground[q]+grain+(.09*accent[q]+8)*bloom))
  }
  function sheet(p,i){
    const {x,y,w,h,angle,fade,bend}=p
    if(fade<=0)return
    const cos=Math.cos(angle),sin=Math.sin(angle)
    function point(u,v){
      const a=(u-.5)*w,b=(v-.5)*h+bend*(u-.5)**2*h*.35
      return [x+cos*a-sin*b,y+sin*a+cos*b]
    }
    function rect(u,v,a,b,c,alpha=1){
      poly([point(u,v),point(u+a,v),point(u+a,v+b),point(u,v+b)],c,alpha*fade)
    }
    for(let j=6;j>=1;j--)rect(-.01*j,.038-.002*j,1+j*.024,1+.02*j,black,.14)
    rect(0,.02,1,1,muted)
    const pageTone=blend(paper,ground,.045*(i%3))
    rect(0,0,1,1,pageTone)
    for(let j=0;j<7;j++)rect(j/7,0,.15,1,black,.032*j/6+.12*bend*(j/7)**2)
    rect(.092,.087,.19,.042,ground,.94)
    rect(.72,.088,.18,.024,ground,.79)
    rect(.09,.166,.81,.012,ground,.7)
    for(let j=0;j<10;j++){
      const v=.24+.066*j
      rect(.094,v,j===9?.41:.6+((i*27+j*53)%13)/65,.021,ground,.50)
    }
    const a=point(.84,0),b=point(1,0),z=point(1,.14)
    poly([a,b,z],blend(ground,black,.6),fade)
    poly([a,z,point(.84,.146)],blend(pageTone,ground,.32),fade)
  }
  function mark(p){
    if(p.select<=0)return
    const {x,y,w,h,angle,r,select,page}=p
    const c=Math.cos(angle),s=Math.sin(angle)
    const at=(u,v)=>[x+u*c-v*s,y+u*s+v*c]
    const rect=(u,v,a,b,col,opacity=1)=>poly([at(u,v),at(u+a,v),at(u+a,v+b),at(u,v+b)],col,opacity)
    if(r>0)for(let j=1;j<=5;j++)rect(-w/2-j,-h/2+3,w+2*j,h+j,black,.18*r)
    const fill=blend(accent,paper,.98*r)
    rect(-w/2,-h/2,w*select,h,fill)
    const lit=range(r,.4,1)
    const stripeH=h*mix(.25,.08,r)
    rect(-w*.44+w*.09*r,-stripeH*.5,w*.71*select*(1-r*.28),stripeH,ground,.82)
    if(lit<=0)return
    rect(-w*.5,-h/2,w*.093,h,accent,lit)
    for(let j=0;j<2;j++){
      const dot=at(-w*.465+j*10,-2)
      disc(...dot,4.4*lit,ground)
      poly([dot,at(-w*.465+j*10+3,0),at(-w*.465+j*10-6,9)],ground,lit)
    }
    rect(w*.203,-h*.28,1,h*.56,ground,lit*.4)
    if(r>.89){
      const [tx,ty]=at(w*.247,-10)
      type('P. '+String(page).padStart(2,'0'),tx-6,ty,20,ground,{alpha:range(r,.89,1),weight:.15,tracking:.26})
    }
  }
  function heading(copy,n,x,y,alpha){
    if(alpha<=0)return
    numeral(n,x,y,78,accent,alpha)
    const start=x+(n===20?157:91)
    const height=Math.min(46,(562-start)/(copy.length*.93))
    type(copy,start,y+38-height/2,height,paper,{alpha,width:.66,tracking:.27,weight:.158})
  }
  return {h,paint(f){
    backdrop.copy(pixels)
    const frame=plan.frames[f],{shift,spread}=frame
    for(let i=0;i<41;i++){
      const x=60+i*15
      box(x,145,1,i%5===0?9:4,paper,i%5===0?.5:.25)
    }
    box(60,144,602,1,paper,.22)
    const scan=range(f,timing.mark-8,timing.mark+29)*(1-shift)
    box(60,143,602*scan,2,accent,.95)
    const reveal=out((f+2)/17)
    const flip=range(f,timing.hit-28,timing.hit-16)
    const lift=range(f,timing.hit-37,timing.hit-28)
    heading(open,20,72,38+(1-reveal)*28-135*lift,(1-lift)*reveal)
    heading(result,5,72,38+(1-flip)*36,flip)
    const rate=range(f,timing.hit-10,timing.hit+9)
    for(let i=0;i<20;i++){
      const a=6.283185*i/20+spread*.7+scan*.7+rate*1.1
      const r=17+rate*6
      line(618+Math.cos(a)*r,77+Math.sin(a)*r,618+Math.cos(a)*37,77+Math.sin(a)*37,3,i%4?muted:accent)
    }
    frame.pages.forEach(sheet)
    frame.marks.forEach(mark)
    const y=609
    box(60,y,602,1,paper,.27)
    type('01',60,y+20,13,muted)
    type('02',636,y+20,13,muted)
    box(109,y+26,502,1.5,muted,.55)
    box(109,y+26,502*unit((f+1)/plan.frames.length),2,accent)
    return pixels
  }}
}
