// Local, sample-addressed spot effects and an optional quietly voiced score.
// Cue identity, rather than order or onset, seeds each transient.
import {foley} from './foley.mjs'
import {writePcm16} from './wav.mjs'

const hz=48000,tau=2*Math.PI
function requireValue(ok,msg){if(!ok)throw Error(msg)}
const between=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b
const freq=key=>440*2**((key-69)/12)
export function score({frames,fps},{events,chord=[],bedDb=-26}){
  requireValue(Number.isInteger(fps)&&between(fps,12,60)&&Number.isInteger(frames)&&between(frames,1,fps*60),'Use 1–60 seconds or shorter on an integer 12–60 fps clock.')
  requireValue(Array.isArray(events)&&events.length&&events.length<=256,'Supply 1–256 contacts.')
  requireValue(Array.isArray(chord)&&chord.length<=8&&chord.every(x=>between(x,24,90))&&between(bedDb,-60,-12),'Invalid music voicing.')
  const at=f=>Math.round(hz*f/fps),n=at(frames),mix=new Float32Array(n*2)
  const put=(i,x,p)=>{
    mix[i*2]+=x*Math.sqrt(1-p)
    mix[i*2+1]+=x*Math.sqrt(1+p)
  }
  chord.forEach((note,k)=>{
    const omega=tau*freq(note),level=10**(bedDb/20)/Math.sqrt(chord.length)
    for(let i=0;i<n;i++){
      const t=i/hz,u=i/n,a=omega*t
      const env=Math.min(1,t*6,(n-i)/hz*2.8)*(.65+.35*Math.cos(tau*u*(1+k%3)+k))
      const tone=Math.sin(a)+.36*Math.sin(2.002*a+.15*Math.sin(t*4))+.15*Math.sin(3*a)
      put(i,level*tone*env,k%2?.43:-.43)
    }
  })
  const ids=new Set()
  const hits=events.map(({id,frame,material,note=64,gainDb=0,pan=0})=>{
    requireValue(typeof id==='string'&&/^[a-z0-9-]{1,64}$/.test(id)&&!ids.has(id)&&
      Number.isInteger(frame)&&between(frame,0,frames-1)&&between(pan,-1,1)&&between(gainDb,-60,12)&&between(note,24,100),'Invalid or repeated cue '+id)
    requireValue(['wood','paper','feed','metal','bell','bass','air','pluck'].includes(material),'Unknown contact material.')
    ids.add(id)
    const start=at(frame),gain=10**(gainDb/20)
    if(['bell','bass','air','pluck'].includes(material)){
      const w=tau*freq(note)
      for(let j=0;j<Math.min(n-start,1.6*hz);j++){
        const t=j/hz,phase=w*t
        let x
        if(material==='bell')x=.19*(Math.sin(phase)+.4*Math.sin(2.003*phase)+.3*Math.sin(4.2*phase)*Math.exp(-13*t))*Math.exp(-4.3*t)
        if(material==='bass')x=.34*Math.sin(phase+3*(1-Math.exp(-66*t)))*Math.exp(-10*t)
        if(material==='pluck')x=.24*(Math.sin(phase+.7*Math.sin(2*phase)*Math.exp(-16*t))+.22*Math.sin(phase*3))*Math.exp(-13*t)
        if(material==='air')x=.08*Math.sin(phase*(1+.9*t)+.9*Math.sin(phase*2.03))*Math.exp(-90*(t-.17)**2)
        put(start+j,gain*x*Math.min(1,j/72),pan)
      }
    }else{
      const wave=foley({id,material,verb:material,gainDb},0,hz)
      for(let j=0;j<Math.min(n-start,wave.length);j++)put(start+j,wave[j]/32768,pan)
    }
    return {id,frame,sample:start,material}
  })
  let peak=0
  for(const x of mix)peak=Math.max(peak,Math.abs(x))
  requireValue(peak>.0001,'Silent mix.')
  const gain=Math.min(1,.78/peak)
  const pcm=Int16Array.from(mix,(v,i)=>Math.round(32767*v*gain*Math.min(1,(mix.length-i-1)/960)))
  return {wav:writePcm16(pcm,hz,2),hits,peakBefore:peak,trimDb:20*Math.log10(gain)}
}
