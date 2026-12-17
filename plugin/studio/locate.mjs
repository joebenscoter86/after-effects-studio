// Find a recorded hit anywhere in the printed mix before reading where it
// should have been. Use both channels. A repeated hit stays ambiguous.
import {execFileSync} from 'node:child_process'
import {lstatSync,readFileSync} from 'node:fs'
import {probe,movieDigest} from './export-review.mjs'
import {checkShot} from './follow.mjs'
import {seal,sha} from './spot.mjs'

const need=(v,m)=>{if(!v)throw new TypeError(m)}
const hz=48000,block=8
const clock=(p,f)=>Math.round(f*hz*p.rate[1]/p.rate[0])

// Unscaled forward transform, 1/n inverse. The padded inputs give linear,
// not circular, correlation over every valid start in the programme.
function fft(real,imag,reverse){
  const n=real.length
  for(let i=1,j=0;i<n;i++){
    let bit=n>>1
    for(;j&bit;bit>>=1)j^=bit
    j^=bit
    if(i<j){
      const a=real[i],b=imag[i]
      real[i]=real[j];imag[i]=imag[j];real[j]=a;imag[j]=b
    }
  }
  for(let span=2;span<=n;span*=2){
    const step=(reverse?2:-2)*Math.PI/span,c=Math.cos(step),s=Math.sin(step)
    for(let i=0;i<n;i+=span){
      let x=1,y=0
      for(let j=i;j<i+span/2;j++){
        const k=j+span/2
        const re=x*real[k]-y*imag[k],im=x*imag[k]+y*real[k]
        real[k]=real[j]-re;imag[k]=imag[j]-im;real[j]+=re;imag[j]+=im
        const u=x*c-y*s
        y=y*c+x*s;x=u
      }
    }
  }
  if(reverse)for(let i=0;i<n;i++){real[i]/=n;imag[i]/=n}
}

function reduce(a){
  const v=new Float64Array(Math.floor(a.length/block))
  for(let i=0;i<v.length;i++)for(let j=0;j<block;j++)v[i]+=a[i*block+j]
  return v
}

function power(a){
  const energy=new Float64Array(a.length+1)
  for(let i=0;i<a.length;i++)energy[i+1]=energy[i]+a[i]*a[i]
  return energy
}

// Look for the best waveform match, not the loudest point in the score.
export function position(mix,clip){
  need(clip.length>=2400&&clip.length<=96000&&clip.length<=mix.length&&mix.length<=hz*60,'Use a 50 ms–2 s cue in a mix up to one minute')
  const m=reduce(mix),c=reduce(clip)
  const n=2**Math.ceil(Math.log2(m.length+c.length))
  const a=new Float64Array(n),b=new Float64Array(n),x=new Float64Array(n),y=new Float64Array(n)
  const energy=power(m),level=power(c).at(-1)
  need(level>c.length*block*block*4,'Silent or unusable cue')
  a.set(m);x.set(c.reverse())
  fft(a,b,false);fft(x,y,false)
  for(let i=0;i<n;i++){
    const u=a[i]*x[i]-b[i]*y[i]
    b[i]=a[i]*y[i]+b[i]*x[i];a[i]=u
  }
  fft(a,b,true)
  const scores=new Float64Array(m.length-c.length+1)
  let best=0
  for(let i=0;i<scores.length;i++){
    const norm=energy[i+c.length]-energy[i]
    scores[i]=norm>0?a[i+c.length-1]/Math.sqrt(norm*level):0
    if(scores[i]>scores[best])best=i
  }
  // Refine only around the best independent candidate, never at the target.
  // The runner-up excludes the same attack within 50 ms.
  let other=0
  for(let i=0;i<scores.length;i++)if(Math.abs(i-best)*block>=2400)other=Math.max(other,scores[i])
  let start=0,peak=-1
  const full=power(clip).at(-1)
  for(let i=Math.max(0,best*block-block);i<=Math.min(mix.length-clip.length,best*block+block);i++){
    let dot=0,norm=0
    for(let k=0;k<clip.length;k++){const v=mix[i+k];dot+=v*clip[k];norm+=v*v}
    const value=norm?dot/Math.sqrt(norm*full):0
    if(value>peak){start=i;peak=value}
  }
  const bound=x=>Math.min(1,Math.max(-1,x))
  return {start,peak:bound(peak),coarse:bound(scores[best]),other:bound(other)}
}

function stem(file,digest,channels,length){
  const stat=lstatSync(file)
  need(stat.isFile()&&stat.size>0&&stat.size<=32e6,'Expected a regular local PCM WAV')
  const input=readFileSync(file)
  need(sha(input)===digest,'Cue changed')
  const args=['-v','error','-protocol_whitelist','pipe','-f','wav','-i','pipe:0']
  const options={input,timeout:30000,maxBuffer:24e6}
  const {streams}=JSON.parse(execFileSync('ffprobe',['-count_frames','-show_entries','stream=codec_name,sample_rate,channels','-of','json',...args],options))
  const s=streams?.[0]
  need(streams?.length===1&&s?.sample_rate==='48000'&&s.channels===channels&&/^pcm_(s16|s24|s32|f32)le$/.test(s.codec_name),'Match the delivery with 48 kHz PCM')
  const raw=execFileSync('ffmpeg',['-xerror',...args,'-map','0:a:0','-f','s16le','-'],options)
  need(raw.length===length*channels*2,'Use a full-length isolated track')
  return Array.from({length:channels},(_,j)=>Int16Array.from({length},(_,i)=>raw.readInt16LE(2*(i*channels+j))))
}

export function assessHit(p,c,mix,source){
  const [from,to]=c.span.map(f=>clock(p,f)),offset=clock(p,c.hit)-from
  const target=clock(p,c.at)
  const reasons=new Set()
  const channels=mix.map((m,i)=>{
    const r=position(m,source[i].subarray(from,to))
    const problem=r.peak<p.minimum||r.coarse<=0?'weak':r.coarse-r.other<p.margin?'ambiguous':null
    if(problem){
      reasons.add(problem)
      return {...r,problem,sample:null,delta:null}
    }
    const sample=r.start+offset,delta=sample-target
    if(Math.abs(delta)>p.tolerance)reasons.add('shift')
    return {...r,sample,delta}
  })
  return {id:c.id,at:c.at,target,channels,reasons:[...reasons]}
}

export function prepareCues(p,files){
  checkShot(p)
  const frame=f=>Number.isSafeInteger(f)&&f>=0&&f<p.frames
  need(clock(p,p.frames)<=60*hz&&p.frames*p.width*p.height<=2400e6&&
    Array.isArray(p.cues)&&p.cues.length===files.length&&files.length>0&&files.length<=8&&
    Number.isFinite(p.minimum)&&p.minimum>=.1&&p.minimum<=1&&Number.isFinite(p.margin)&&
    p.margin>=.01&&p.margin<=1&&Number.isSafeInteger(p.tolerance)&&p.tolerance>=0&&p.tolerance<=hz*.05,
    'Give one track per cue, correlation and uniqueness limits and a tolerance in samples')
  const seen=new Set()
  for(const c of p.cues){
    need(typeof c?.id==='string'&&/^[a-zA-Z0-9_.-]{1,64}$/.test(c.id)&&!seen.has(c.id)&&
      typeof c.source==='string'&&/^[0-9a-f]{64}$/.test(c.source)&&frame(c.at)&&frame(c.hit)&&
      Array.isArray(c.span)&&c.span.length===2&&frame(c.span[0])&&Number.isSafeInteger(c.span[1])&&
      c.span[0]<=c.hit&&c.hit<c.span[1]&&c.span[1]<=p.frames,'Pin each distinct cue, its reference window and the expected frame')
    const duration=clock(p,c.span[1])-clock(p,c.span[0])
    need(duration>=2400&&duration<=96000,'Use a 50 ms–2 s cue')
    seen.add(c.id)
  }
}

export function locate(p,film,files){
  prepareCues(p,files)
  const check=()=>need(movieDigest(film)===p.export,'Delivery changed')
  check()
  const {channels,info}=probe(film,p)
  const length=clock(p,p.frames)
  need(info.start===0&&info.samples===length&&info.decoded>=length,'Check mix origin and coverage')
  const rows=p.cues.map((c,i)=>assessHit(p,c,channels,stem(files[i],c.source,channels.length,length)))
  check()
  const issues=rows.filter(r=>r.reasons.length).map(({id,reasons})=>({id,reasons}))
  return seal({schema:1,kind:'locate',contract:sha(JSON.stringify(p)),export:p.export,checked:rows.length,
    state:issues.length?'review':'matched',rows,issues,
    method:'Per-channel waveform search with sample refinement. Repeated or altered recordings require listening. Review visible contact separately.'})
}
