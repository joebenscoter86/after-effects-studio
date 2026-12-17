// Two original miniature sets for evaluating camera and contact transfer.
// A source frame is never mapped onto the artwork.
import {geometry,photograph,add,mul,X,Y,Z,tau,step} from '../../plugin/studio/solid.mjs'
import {fitRetreat,fitStroke,sample} from '../../plugin/studio/curves.mjs'
import {readPcm16,writePcm16} from '../../plugin/studio/wav.mjs'
import {verify,sha,print,seal} from '../../plugin/studio/spot.mjs'
import {Worker,workerData,parentPort,isMainThread} from 'node:worker_threads'
import {spawn,execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {pipeline} from 'node:stream/promises'
import assert from 'node:assert/strict'

const here=fileURLToPath(import.meta.url)
const load=p=>JSON.parse(readFileSync(p))
const save=(p,d)=>writeFileSync(p,Buffer.isBuffer(d)?d:print(d),{mode:0o600,flag:'wx'})
const sat=x=>Math.min(1,Math.max(0,x))
const mix=(a,b,s)=>a+(b-a)*s
const black=0,body=1,gold=2,brass=3,paper=4,red=5,light=6,wall=7,oak=8,fabric=9,cream=10,
  plaque=11,bulb=12,shade=13,steel=14,trim=15
const colors=(s,air)=>[
  [10,14,18,.14,.72],air?[148,35,28,.26,.27]:[13,76,73,.34,.24],[255,188,85,.91,.21],
  [159,85,37,.86,.31],[239,213,161,.03,.69],[230,44,12,.17,.22],
  [255,194,95,0,.65,.34+1.25*s],air?[48,19,16,.07,.62]:[10,36,40,.05,.8],
  [89,38,22,.12,.38,0,'wood'],[54,36,25,.02,.81,0,'cloth'],[247,217,155,.08,.32],
  [18,20,23,.07,.5],[255,187,72,.08,.39,.4+1.4*s],[24,18,15,.06,.65],[192,217,224,.98,.23],
  [23,46,50,.41,.28]
]
function camera(job,f){
  const {retreat,stroke,hit,start,plain}=job
  const t=f-start
  const u=plain?step(t,0,retreat.shrink.length-1):sample(retreat.shrink,t)
  const phase=plain?step(f,hit-17,hit)*(1-step(f,hit+6,hit+22)):sample(stroke.phase,f-hit+stroke.contact)
  const d=8*retreat.ratio/mix(1,retreat.ratio,u)
  const elevation=.127
  const vertical=job.height>job.width
  const y=vertical?1.52:1.44
  const eye=[0,y+d*Math.sin(elevation),d*Math.cos(elevation)]
  const view={eye,target:[0,y,0],focal:(vertical?1.34:1.71)*job.height/job.width}
  return {view,d,u,phase,vertical}
}
function set(job,f){
  const g=geometry(),{block,rod,revolve,part,label,mark,polygon}=g
  const {view,d,u,phase,vertical}=camera(job,f)
  const air=job.subject==='radio',t=f-job.hit
  const on=step(t,-.12,3)*(.94+.06*Math.cos(.7*t)*Math.exp(-Math.max(t,0)/8))
  const materials=colors(on,air)
  const panel=(center,w,h,z,mat,r=.04)=>block(center,[w,z,h],mat,r,Math.min(.022,z/3),Z)
  const disc=(x,y,z,r,d,m,s=52)=>rod([x,y,z],[x,y,z+d],r,m,s,Math.min(.012,d/4))
  const point=(x,y,z)=>[x,y,z]
  const line=(a,b,r,m)=>rod(a,b,r,m,8)
  const dot=(x,y,z,r,m)=>disc(x,y,z,r,.022,m,12)
  const ring=(x,y,z,ra,rb,m)=>revolve([x,y,z],Z,[[ra,0],[rb,0],[rb,.013],[ra,.013],[ra,0]],m,64)
  const star=(x,y,z,s,m)=>{
    for(const a of [-1,1])for(const b of [-1,1])polygon([[x,y,z],[x+a*s*.62,y,z],[x+a*s*.17,y+b*s*.16,z],[x,y+b*s,z]],Z,m)
  }
  const title=(str,x,y,z,h,mat,weight)=>label(str,[x,y,z],X,Y,h,mat,weight)
  const dist=job.retreat.depth*8
  const z=-dist
  part('hall')
  panel([0,1.5,z-.3],36,20,.36,wall)
  const signH=vertical?4.50:3.91
  const signW=vertical?7.12:8.85
  for(const s of [-1,1]){
    for(let i=0;i<16;i++){
      const x=s*(5.5+i*.38)
      block([x,2,z],[.20,13,.16],i%4===0?brass:body,.02,.01)
    }
    for(let i=0;i<5;i++){
      const x=s*(signW*.5+.55+i*.42)
      const h=4.4+i*.54
      block([x,signH-2,z+.19],[.13,h,.15],gold,.025)
      dot(x,signH-2+h/2+.2,z+.25,.073,bulb)
    }
  }
  part('sign')
  const sign=air?'ON AIR':'NIGHT DESK'
  const h=air?(vertical?.90:.93):(vertical?.558:.736)
  panel([0,signH,z+.05],signW+.29,2.54,.26,brass,.5)
  panel([0,signH,z+.20],signW,2.28,.15,gold,.42)
  panel([0,signH,z+.32],signW-.11,2.15,.17,plaque,.33)
  panel([0,signH,z+.42],signW-.23,2.01,.08,body,.31)
  panel([0,signH,z+.48],signW-.30,1.94,.08,plaque,.28)
  title(sign,0,signH,z+.56,h,light,.133)
  for(const s of [-1,1]){
    for(let i=0;i<17;i++){
      const x=(i-8)*(signW-.98)/16
      dot(x,signH+.82*s,z+.55,.052,bulb)
    }
    star(s*(signW*.5-.46),signH,z+.56,.20,bulb)
  }
  if(!air)for(let i=-11;i<=11;i++){
    const x=i*.73
    const height=1.11+.39*Math.cos(i*.39)+.55*Math.cos(i*.11)
    block([x,.12,z+1.01],[.06,3.36+height,.1],brass)
    star(x,.12+(3.36+height)/2+.08,z+1.08,.16,gold)
  }
  if(air)for(let i=0;i<6;i++){
    const r=1.26+i*.35
    const brightness=step(t,1+i*1.3,5+i*1.3)*(1-step(t,14+i*1.3,27+i*1.3))
    const m=materials.push([255,146,53,.35,.26,.26+.91*brightness])-1
    ring(0,-.39,z+1,r,r+.065,m)
  }
  mark('far-left',[-3,signH,z+.56]);mark('far-right',[3,signH,z+.56])
  part('wings')
  for(const s of [-1,1]){
    const x=s*(vertical?2.85:3.17)
    const zg=-3.2
    for(let i=0;i<4;i++){
      const dx=x+s*i*.85
      panel([dx,1.1,zg],.83,5.6,.20,oak)
      for(let k=0;k<6;k++){
        const cy=.24+k*.69
        panel([dx,cy,zg+.14],.77,.64,.10,shade,.03)
        panel([dx,cy,zg+.21],.57,.34,.06,brass,.022)
        panel([dx,cy,zg+.25],.49,.27,.04,paper,.02)
        if(!air)title(String((s>0?144:120)+i*6+k),dx,cy,zg+.28,.118,black,.16)
        if(air)for(let di=-2;di<=2;di++)panel([dx+di*.077,cy,zg+.28],.035,.14,.02,shade,.009)
        dot(dx,cy-.195,zg+.29,.049,gold)
      }
    }
    const x0=s*(vertical?2.0:2.61)
    rod([x0,-.15,-2.7],[x0,5.42,-2.7],.12,gold,24)
    for(const y of [.23,.82,2.11,3.73,4.63])rod([x0,y,-2.7],[x0,y+.074,-2.7],.16,brass,18)
    rod([x0,2.22,-2.7],[x0,3.61,-2.7],.135,bulb,24)
    const nearX=s*(vertical?1.20:2.69)
    // Brass uprights come into the field of view late in the retreat.
    for(let i=0;i<3;i++){
      const p=[nearX+s*.24*i,0,2.41-.14*i]
      rod(p,add(p,Y,5),vertical?.052:.134,i%2?body:brass,28)
      for(const y of [.05,.16,1.34,2.65,2.74,3.48])rod(add(p,Y,y),add(p,Y,y+.045),.171,gold,24)
      if(!i)mark(s<0?'near-left':'near-right',p)
    }
  }
  part('counter')
  block([0,-.138,0],[15,.276,5.86],oak,.17,.037)
  for(let i=-15;i<=15;i++)if(i)block([i*.62,.002,0],[.008,.004,5.7],shade,0,0)
  for(const s of [-1,1])for(let i=0;i<2;i++)block([0,.006,s*(1.66+.10*i)],[13,.008,.025],gold,0,0)
  const matWidth=air?3.39:3.18
  block([0,.021,0],[matWidth,.04,3.06],brass,.22)
  block([0,.046,0],[matWidth-.07,.021,2.99],trim,.20,.006)
  for(let i=-20;i<=20;i++)for(const s of [-1,1])
    block([i*.067,.059,s*1.412],[.036,.005,.01],paper,0,0)
  mark('left',[-1,1.35,0]);mark('right',[1,1.35,0])
  if(!air){
    part('foot')
    const section=(pts,mat)=>revolve([0,0,0],Y,pts,mat,96)
    section([[0,.06],[1.11,.06],[1.21,.09],[1.25,.14],[1.25,.20],[1.22,.23],[1.08,.25],[0,.25]],black)
    section([[1.24,.15],[1.25,.163],[1.25,.20],[1.24,.21]],gold)
    section([[0,.23],[1.17,.23],[1.21,.26],[1.21,.36],[1.18,.395],[.88,.46],[0,.46]],body)
    for(let i=0;i<96;i++){
      const a=i*tau/96,p=[1.202*Math.sin(a),.27,1.202*Math.cos(a)]
      rod(p,add(p,Y,.086),.012,brass,5)
    }
    section([[.06,.414],[1.06,.414],[1.13,.428],[1.13,.454],[1.08,.478],[.06,.478]],gold)
    part('bell')
    const wobble=.044*Math.exp(-Math.max(t,0)/9)*Math.sin(Math.max(t,0)*1.92)
    const axis=[Math.sin(wobble*.48),Math.cos(wobble*.48),0]
    const shell=[[.079,.53],[1.063,.53],[1.1,.58],[1.1,.64],[1.06,.685]]
    for(let i=0;i<=86;i++){
      const a=i*1.464/86
      shell.push([1.03*Math.cos(a),.69+1.03*Math.sin(a)])
    }
    revolve([0,0,0],axis,shell,gold,144)
    for(const k of [.65,.72,.77,1.60]){
      const r=k<.69?1.096:Math.sqrt(1.03**2-(k-.69)**2)
      revolve([0,0,0],axis,[[r-.028,k-.009],[r+.006,k-.006],[r+.01,k+.003],[r-.04,k+.01]],k===.65?body:brass,96)
    }
    section([[.089,1.65],[.316,1.65],[.316,1.698],[.237,1.757],[.205,1.78],[.205,1.833],[.089,1.833]],body)
    section([[.087,1.83],[.212,1.83],[.212,1.859],[.17,1.88],[.087,1.88]],gold)
    panel([0,1.029,.977],.542,.274,.121,brass,.052)
    panel([0,1.029,1.038],.477,.216,.033,body,.048)
    star(0,1.03,1.057,.096,cream)
    for(const s of [-1,1])dot(.16*s,1.03,1.06,.021,gold)
  }else{
    part('radio')
    panel([0,.85,0],2.66,1.54,.92,black,.25)
    panel([0,.896,.051],2.62,1.50,.94,body,.24)
    panel([0,.918,.515],2.44,1.28,.125,gold,.19)
    panel([0,.918,.572],2.38,1.216,.087,fabric,.165)
    disc(-.52,.94,.61,.538,.058,brass)
    disc(-.52,.94,.67,.498,.02,black)
    disc(-.52,.94,.69,.469,.016,fabric)
    ring(-.52,.94,.71,.46,.47,gold)
    for(let i=-5;i<=5;i++){
      const dx=Math.sqrt(.46**2-(i*.075)**2)
      line([-.52-dx,.94+i*.075,.72],[-.52+dx,.94+i*.075,.72],.019,gold)
    }
    disc(-.52,.94,.735,.149,.02,body)
    star(-.52,.94,.758,.106,gold)
    panel([.576,1.206,.673],1,.346,.13,brass,.047)
    panel([.576,1.206,.75],.94,.274,.033,light,.04)
    for(let i=-12;i<=12;i++){
      const x=.576+i*.035
      panel([x,1.253,.78],.009,i%3?.068:.118,.01,black,.003)
    }
    const station=.36+.41*step(t,0,10)+.068*on*Math.sin(t*.76)*Math.exp(-Math.max(0,t)/19)
    panel([station,1.206,.79],.021,.259,.01,body,.005)
    title('95  101',.576,1.118,.786,.069,black,.16)
    for(const x of [.34,.838]){
      disc(x,.71,.613,.215,.122,black)
      disc(x,.71,.734,.196,.126,gold)
      disc(x,.71,.857,.16,.017,brass)
      const a=(x<.5?-1.6:.81)+1.44*step(t,0,10)
      line([x,.71,.88],[x+.14*Math.sin(a),.71+.14*Math.cos(a),.88],.017,paper)
    }
    for(const s of [-1,1]){
      rod([s*.869,1.58,-.12],[s*1.42,2.36,.08],.033,steel)
      rod([s*1.42,2.36,.08],[s*1.48,2.44,.10],.056,gold)
    }
    rod([0,1.62,0],[0,1.8,0],.243,black)
    rod([0,1.79,0],[0,1.88,0],.213,gold)
  }
  part('trigger')
  const y=2.27-phase*.354
  rod([0,1.83,0],[0,y,0],.093,steel,44,.008)
  revolve([0,y,0],Y,[[0,-.064],[.218,-.064],[.276,-.038],[.28,.018],[.255,.058],[0,.066]],gold,58)
  revolve([0,y,0],Y,[[.26,-.015],[.286,-.007],[.286,.061],[.246,.107],[.176,.137],[0,.148]],red,72)
  mark('button',[0,y,0])
  return {mesh:g,materials,view,on,u,d,phase}
}
function expose(job,f){
  const {mesh,materials,view,on,u,d,phase}=set(job,f)
  const w=job.width,h=job.height
  let sensor
  mesh.sensor=info=>{sensor=info}
  const {pixels,stats}=photograph(mesh,materials,view,w,h)
  // Soft halation around luminous brass and bulbs, in linear intensity.
  const n=w*h,glow=new Float32Array(n)
  for(let i=0;i<n;i++)glow[i]=Math.max(0,pixels[3*i]*.65+pixels[3*i+1]*.35-175)
  const temp=new Float32Array(n)
  const blur=(a,b,width,height,sx,sy,r)=>{
    for(let y=0;y<height;y++){
      let s=0
      for(let x=-r;x<=r;x++)s+=a[y*sy+Math.max(0,x)*sx]
      for(let x=0,k=y*sy;x<width;x++,k+=sx){
        b[k]=s/(2*r+1)
        s+=a[y*sy+Math.min(width-1,x+r+1)*sx]-a[y*sy+Math.max(x-r,0)*sx]
      }
    }
  }
  for(const radius of [.007,.013]){
    const r=Math.ceil(h*radius)
    blur(glow,temp,w,h,1,w,r);blur(temp,glow,h,w,w,1,r)
  }
  const focus=sensor.names.map(name=>name==='sign'?.93*(1-u)+.05:name==='wings'?.98:name==='hall'?.72:0)
  const defocused=new Float32Array(n)
  for(let c=0;c<3;c++){
    for(let i=0;i<n;i++)defocused[i]=pixels[i*3+c]
    for(const factor of [.005,.0035]){
      const r=Math.max(1,Math.round(h*factor))
      blur(defocused,temp,w,h,1,w,r);blur(temp,defocused,h,w,w,1,r)
    }
    for(let i=0;i<n;i++){
      const k=i*3+c
      const amount=focus[sensor.ids[i]]
      if(amount)pixels[k]=mix(pixels[k],defocused[i],amount)
    }
  }
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
    const r=((x/w-.5)**2+(y/h-.42)**2)
    const v=1.04-1.09*r
    const l=glow[i]
    for(let c=0;c<3;c++){
      const p=pixels[3*i+c]
      const q=(p-11)*v+10+l*(c===0?.84:c===1?.46:.18)+.5
      pixels[3*i+c]=Math.max(0,q>215?215+40*(1-Math.exp(-(q-215)/40)):q)
    }
  }
  const a=stats.landmarks,dist=(l,r)=>a[r].screen[0]-a[l].screen[0]
  const evidence={f,phase,u,d,button:a.button.screen[1],size:dist('left','right'),far:dist('far-left','far-right'),
    near:a['near-right'].screen[0],lit:on}
  return {pixels,evidence}
}
function picture(job,f){
  const {pixels,evidence}=expose(job,f)
  const {u,phase}=camera(job,f+1)
  const fast=Math.abs(u-evidence.u)>.018||Math.abs(phase-evidence.phase)>.05
  if(fast&&f!==job.hit&&f>0){
    const a=expose(job,f-.18).pixels,b=expose(job,f+.18).pixels
    for(let i=0;i<pixels.length;i++)pixels[i]=(a[i]+pixels[i]*2+b[i]+2)>>2
  }
  return {pixels,evidence}
}
if(!isMainThread&&workerData?.kind==='relay'){
  parentPort.on('message',f=>{
    const reply=picture(workerData.job,f)
    parentPort.postMessage(reply,[reply.pixels.buffer])
  })
}
async function* pictures(job,frames){
  const workers=[]
  const start=(w,f)=>new Promise(resolve=>{
    const stop=reply=>{w.off('message',stop);w.off('error',error);w.off('exit',exit);resolve(reply)}
    const error=e=>stop({error:e}),exit=()=>error(Error('Frame worker exited'))
    w.once('error',error);w.once('message',stop);w.once('exit',exit);w.postMessage(f)
  })
  try{
    const queue=[]
    for(let i=0;i<6;i++){
      const worker=new Worker(new URL(import.meta.url),{workerData:{kind:'relay',job}})
      workers.push(worker);queue.push(start(worker,i))
    }
    for(let f=0;f<job.frames;f++){
      const i=f%6,r=await queue[i]
      if(r.error)throw r.error
      if(f+6<job.frames)queue[i]=start(workers[i],f+6)
      assert.equal(r.evidence.f,f)
      frames.push({...r.evidence,raw:sha(r.pixels)})
      yield r.pixels
    }
  }finally{await Promise.all(workers.map(w=>w.terminate()))}
}

export function plan(cam,stroke,subject,hit,format,plain=false){
  const {subject:width,wall}=cam.values
  const retreat=fitRetreat(width,wall.map(v=>cam.config.w/2-v))
  const action=fitStroke(stroke.values.button,stroke.peaks[0])
  const [w,h]=format
  return {schema:1,subject,hit,start:5,frames:150,width:w,height:h,plain,retreat,stroke:action}
}
const ff=(args,options={})=>execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-n',...args],{timeout:120000,...options})
if(isMainThread&&resolve(process.argv[1]??'')===here){
  const [mode,dir,subject,fmt,hit,version,out]=process.argv.slice(2)
  const cam=load(join(dir,'retreat.json')),stroke=load(join(dir,'thump.json'))
  verify(cam,'movement');verify(stroke,'movement')
  const job=plan(cam,stroke,subject,Number(hit),fmt.split('x').map(Number),version==='plain')
  assert(['bell','radio'].includes(subject)&&job.width>0&&job.width<=1920&&job.height>0&&job.height<=1920&&job.hit>80&&job.hit<120)
  const at=name=>join(out,name)
  mkdirSync(out,{mode:0o700})
  save(at('job.json'),job)
  if(mode==='stills'){
    for(const f of [0,25,74,job.hit,job.hit+25]){
      const {pixels,evidence}=picture(job,f)
      ff(['-f','rawvideo','-s',fmt,'-pix_fmt','rgb24','-i','pipe:0','-frames:v','1',at(f+'.png')],{input:pixels})
      console.log(evidence)
    }
  }else{
    assert(mode==='movie')
    await movie(job,at)
  }
}

// Original sound. Air in the room, a cloth pass during the move, a short
// mechanism and either a struck metal resonance or a tuned radio ident.
function score(job){
  const hz=48000,amount=job.frames*1600
  const mix=new Float64Array(amount)
  let rng=121,slow=0,mid=0
  function random(){
    rng=(Math.imul(1664525,rng)+1013904223)>>>0
    return rng/2147483648-1
  }
  const voice=job.subject==='radio'
  for(let i=0;i<amount;i++){
    const x=i/hz,t=x-job.hit/30
    const noise=random()
    slow+=.045*(noise-slow);mid+=.25*(noise-mid)
    const wind=Math.exp(-((x-.94)**2)/.164)
    mix[i]+=(slow*.22+mid*.016)*wind+slow*.013+.0035*Math.sin(tau*62*x)
    if(t>=0){
      mix[i]+=.23*Math.exp(-t*61)*Math.sin(tau*(174*t+2.2*(1-Math.exp(-t*62))))+
        noise*.108*Math.exp(-t*166)+.082*Math.exp(-t*32)*Math.sin(tau*86*t)
      if(voice)mix[i]+=(noise*.052+slow*.2)*Math.exp(-t*4)
    }
    mix[i]+=slow*.13*Math.exp(-((t+.134)**2)/.004)
  }
  function tone(t0,f,d,level,ring=.002){
    const start=Math.round(t0*hz)
    for(let j=start;j<amount;j++){
      const t=(j-start)/hz
      mix[j]+=level*Math.min(1,t/ring)*Math.exp(-t*d)*Math.sin(tau*f*t)
    }
  }
  const at=job.hit/30
  if(!voice){
    for(const [freq,loss,level] of [[1174.66,2.37,.18],[1178.7,2.87,.115],[2148,4.9,.087],
      [2858,6,.07],[3841,8,.043],[5613,17,.021],[584,9,.072]]){
      tone(at,freq,loss,level)
      tone(at+.078,freq*.998,loss+.83,.12*level)
    }
  }else{
    for(const [t,f] of [[.08,329.63],[.23,493.88],[.36,659.26],[.61,587.33],[.608,293.67]]){
      tone(at+t,f,5.4,.175,.014)
      tone(at+t,f*2.002,10.2,.062,.015)
      tone(at+t+.13,f*.998,6.1,.041,.022)
    }
  }
  return writePcm16(Int16Array.from(mix,(v,i)=>{
    assert(Math.abs(v)<.98)
    return Math.round(v*32767*step(i,0,3600)*step(amount-i,0,9400))
  }),hz,1)
}

async function movie(job,at){
  const start=performance.now()
  const audio=score(job)
  save(at('mix.wav'),audio)
  const frames=[]
  const w=job.width,h=job.height
  const enc=spawn('ffmpeg',['-nostdin','-v','error','-n','-xerror','-f','rawvideo','-s',w+'x'+h,'-pix_fmt','rgb24',
    '-framerate','30','-i','pipe:0','-f','wav','-i',at('mix.wav'),'-vf','scale=iw*2/3:ih*2/3:flags=lanczos,format=yuv420p',
    '-c:v','libx264','-preset','veryfast','-threads','4','-g','1','-qp','15','-c:a','pcm_s16le','-movie_timescale','48000',
    at('master.mov')],{stdio:['pipe','ignore','inherit'],timeout:480000})
  const done=new Promise((ok,fail)=>{
    enc.on('error',fail);enc.on('close',s=>s===0?ok():fail(Error('encode failed')))
  })
  try{await Promise.all([pipeline(pictures(job,frames),enc.stdin),done])}
  finally{if(enc.exitCode===null)enc.kill()}
  const pcm=ff(['-i',at('master.mov'),'-vn','-f','s16le','pipe:1'])
  assert(pcm.equals(readPcm16(audio,48000,job.frames*1600).pcm))
  ff(['-i',at('master.mov'),'-c:v','libx264','-threads','4','-crf','15','-preset','medium','-c:a','aac','-b:a','160k',
    '-movflags','+faststart','-movie_timescale','48000',at('review.mp4')])
  const outputs=Object.fromEntries(['job.json','master.mov','review.mp4','mix.wav'].map(n=>[n,sha(readFileSync(at(n)))]))
  save(at('receipt.json'),seal({schema:1,kind:'relay',outputs,frames}))
  console.log(at('review.mp4'),(performance.now()-start)/1000)
}
