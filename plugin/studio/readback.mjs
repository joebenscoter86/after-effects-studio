// Measure declared English reading holds on the actual movie. The optical
// reader never sees the transcript. Hearing and motion marks are supplied.
import {execFile,spawn} from 'node:child_process'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {lstat,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises'
import {pipeline} from 'node:stream/promises'
import {promisify} from 'node:util'
import {contract,probe,movieDigest} from './export-review.mjs'
import {sha,seal} from './spot.mjs'

const execute=promisify(execFile)
const need=(ok,m)=>{if(!ok)throw new TypeError(m)}
const int=(x,min,max)=>Number.isSafeInteger(x)&&min<=x&&x<=max
const normalized=s=>s.normalize('NFC').trim().replace(/\s+/gu,' ')
const round=x=>Math.round(x*10000)/10000
const rect=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[2]>0&&b[3]>0
const fits=([x,y,w,h],[l,t,u,v])=>x>=l-1e-7&&y>=t-1e-7&&x+w<=l+u+1e-7&&y+h<=t+v+1e-7

export function schedule(plan,script){
  contract({...plan,mode:'distribution',alpha:false,native:false,channels:2,checks:[]})
  const {reviewWidth:width,frames,safe,minHeight,minHold,tolerance,phrases,rate}=plan
  const height=Math.round(width*plan.height/plan.width)
  need(int(width,128,plan.width)&&int(height,32,plan.height)&&int(minHeight,1,height)&&
    rect(safe)&&fits(safe,[0,0,1,1])&&int(minHold,1,frames)&&int(tolerance,0,12)&&
    ['exact','fold'].includes(plan.letterCase),'Specify review width, minimum ink height, safe area, minimum hold, timing tolerance and case policy')
  need(script?.frames===frames&&Number.isFinite(script.fps)&&Math.abs(script.fps-rate[0]/rate[1])<.0001&&
    Array.isArray(script.lines)&&Array.isArray(phrases)&&int(phrases.length,1,64)&&script.lines.length===phrases.length,
    'Match the transcript clock and supply one hold per line')
  const indices=[],events=[]
  let end=0,last=0
  for(const [i,p] of phrases.entries()){
    const {line,words}=script.lines[i]??{}
    need(typeof line==='string'&&line.length<=500&&Array.isArray(words)&&int(words.length,1,60)&&
      words.every(w=>typeof w?.text==='string'&&/^\S+$/u.test(w.text))&&
      normalized(line)===normalized(words.map(w=>w.text).join(' ')),'Keep each transcript line and every punctuated word intact')
    const span=p?.span
    need(Array.isArray(span)&&span.length===2&&int(span[0],end,frames-1)&&int(span[1],span[0]+1,frames)&&
      Array.isArray(p.cues)&&words.length===p.cues.length,'Supply ordered, disjoint half-open reading holds and one visual cue per word')
    for(const [j,w] of words.entries()){
      const cue=p.cues[j]
      need(int(w.frame,last,frames-1)&&int(cue,0,frames-1),'Use ordered word times and in-range visual cues')
      last=w.frame
      events.push({phrase:i,word:j,spoken:w.frame,cue,delta:cue-w.frame})
    }
    end=span[1]
    for(let f=span[0];f<end;f++)indices.push(f)
  }
  need(indices.length<=600&&indices.length*width*height<=360e6,'Check at most 600 frames and 360 megapixels of holds')
  return {width,height,indices,events}
}

// English horizontal type in one column. Combine runs on the same baseline
// before reading downward. Preserve punctuation and word boundaries.
function reading(blocks){
  need(Array.isArray(blocks)&&blocks.length<=64&&blocks.every(b=>typeof b?.text==='string'&&
    b.text.length<=1000&&rect(b.box)&&Number.isFinite(b.confidence)&&b.confidence>=0&&b.confidence<=1),
    'Malformed Vision response')
  const rows=[]
  for(const b of [...blocks].sort((a,b)=>a.box[1]-b.box[1])){
    const [,y,,h]=b.box
    const row=rows.find(r=>Math.min(r.top+r.height,y+h)-Math.max(r.top,y)>=.5*Math.min(h,r.height))
    if(row)row.parts.push(b)
    else rows.push({top:y,height:h,parts:[b]})
  }
  return normalized(rows.flatMap(r=>r.parts.sort((a,b)=>a.box[0]-b.box[0])).map(b=>b.text).join(' '))
}

export function checkTiming(plan,script,index,events,issues){
  const [start,end]=plan.phrases[index].span
  const minimum=Math.max(plan.minHold,Math.ceil(.22*script.lines[index].words.length*plan.rate[0]/plan.rate[1]))
  const timing=events.filter(e=>e.phrase===index&&(Math.abs(e.delta)>plan.tolerance||e.cue>=end||e.spoken>=end))
  if(timing.length)issues.push({phrase:index,reason:'cue',words:timing.map(e=>e.word)})
  if(end-start<minimum)issues.push({phrase:index,reason:'short-hold',minimum})
  return minimum
}

export function assessReadback(plan,script,observed){
  const {width,height,indices,events}=schedule(plan,script)
  need(Array.isArray(observed)&&observed.length===indices.length,'Incomplete optical read')
  const compare=t=>plan.letterCase==='fold'?normalized(t).toLowerCase():normalized(t)
  const issues=[],holds=[]
  let offset=0
  for(const [index,p] of plan.phrases.entries()){
    const expected=script.lines[index].line
    const [start,end]=p.span
    const minimum=checkTiming(plan,script,index,events,issues)
    let best=0,run=0
    const frames=[]
    for(let at=start;at<end;at++){
      const blocks=observed[offset++],seen=reading(blocks),reasons=[]
      if(compare(seen)!==compare(expected))reasons.push('copy')
      if(blocks.some(b=>!fits(b.box,plan.safe)))reasons.push('margin')
      if(blocks.some(b=>b.box[3]*height+1e-5<plan.minHeight))reasons.push('small')
      if(blocks.some(b=>b.confidence<.5))reasons.push('uncertain')
      if(reasons.length)issues.push({phrase:index,at,reasons})
      run=reasons.length?0:run+1
      best=Math.max(best,run)
      frames.push({at,seen,boxes:blocks.map(b=>b.box.map(round)),confidence:blocks.map(b=>round(b.confidence))})
    }
    holds.push({expected,span:p.span,minimum,longestClear:best,frames})
  }
  return seal({schema:1,kind:'type-readback',contract:sha(JSON.stringify(plan)),reference:plan.reference,
    export:plan.export,state:issues.length?'review':'matched',size:[width,height],checked:offset,
    method:'Vision en-US, correction off. Cue times provided by caller. Review optical disagreements visually.',events,holds,issues})
}

async function optical(file,binary,plan,width,height){
  const tests=plan.phrases.map(({span:[a,b]})=>'between(n,'+a+','+(b-1)+')')
  const vf="select='"+tests.join('+')+"',scale="+width+':'+height+':flags=lanczos'
  const jobs=[]
  function run(cmd,args,stdio){
    const child=spawn(cmd,args,{stdio,timeout:180000})
    jobs.push(child)
    let err=''
    child.stderr.on('data',b=>{err=(err+b.toString()).slice(-640)})
    const done=new Promise((ok,fail)=>{
      child.on('error',fail)
      child.on('close',code=>code===0?ok():fail(Error('Decode or recognition failed. '+err)))
    })
    return {child,done}
  }
  try{
    const decode=run('ffmpeg',['-v','error','-nostdin','-xerror','-protocol_whitelist','file','-f','mov',
      '-noautorotate','-i',resolve(file),'-map','0:v:0','-vf',vf,'-fps_mode','passthrough','-pix_fmt','rgba',
      '-f','rawvideo','-'],['ignore','pipe','pipe'])
    const reader=run(binary,[String(width),String(height)],['pipe','pipe','pipe'])
    const parts=[]
    let bytes=0
    const receive=async()=>{
      for await(const part of reader.child.stdout){
        bytes+=part.length
        need(bytes<=8e6,'Unexpectedly large Vision response')
        parts.push(part)
      }
    }
    await Promise.all([decode.done,reader.done,pipeline(decode.child.stdout,reader.child.stdin),receive()])
    const report=Buffer.concat(parts).toString('utf8').trim()
    return report?report.split('\n').map(line=>JSON.parse(line)):[]
  } finally {
    for(const child of jobs)if(child.exitCode===null)child.kill()
  }
}

export async function readScript(plan,transcript){
  const st=await lstat(transcript)
  need(st.isFile()&&st.size>0&&st.size<=2e6,'Use a small regular transcript file')
  const bytes=await readFile(transcript)
  need(sha(bytes)===plan?.reference,'Transcript changed')
  return JSON.parse(bytes)
}

export async function reviewRaster(film,plan){
  const {info}=probe(film,plan)
  need(info.start===0&&info.samples===Math.round(plan.frames*48000*plan.rate[1]/plan.rate[0])&&
    info.decoded>=info.samples,'Check the delivered sound clock')
  const {stdout}=await execute('ffprobe',['-v','error','-protocol_whitelist','file','-f','mov',
    '-select_streams','v:0','-show_entries','stream=sample_aspect_ratio:stream_side_data=rotation','-of','json',
    resolve(film)],{timeout:30000})
  const [video]=JSON.parse(stdout).streams
  need(['1:1',undefined].includes(video?.sample_aspect_ratio)&&!video?.side_data_list?.some(s=>s.rotation),
    'Use an upright square-pixel render')
}

export async function readback(plan,film,transcript){
  const script=await readScript(plan,transcript),{width,height}=schedule(plan,script)
  const check=()=>need(movieDigest(film)===plan.export,'Delivery changed')
  check()
  need(process.platform==='darwin','Optical readback needs macOS, Apple Vision and Swift')
  await reviewRaster(film,plan)
  const dir=await mkdtemp(join(tmpdir(),'type-readback-'))
  try{
    const code=typeof STUDIO_READBACK_SWIFT==='string'?STUDIO_READBACK_SWIFT:
      await readFile(new URL('./readback.swift',import.meta.url),'utf8')
    const source=join(dir,'readback.swift'),binary=join(dir,'readback')
    await writeFile(source,code,{mode:0o600})
    await execute('/usr/bin/swiftc',[source,'-o',binary],{timeout:120000})
    const observed=await optical(film,binary,plan,width,height)
    check()
    await readScript(plan,transcript)
    return assessReadback(plan,script,observed)
  } finally {
    await rm(dir,{recursive:true,force:true})
  }
}
