// Source and timeline spans are whole frames, half open. All sample edges
// derive from absolute frame positions so fractional-rate joins cannot drift.
import {execFileSync,spawn} from 'node:child_process'
import {writeFileSync,lstatSync,mkdirSync,realpathSync} from 'node:fs'
import {join,resolve,basename} from 'node:path'
import {pipeline} from 'node:stream/promises'
import {seal,verify,phrases,subtitles} from './spot.mjs'
import {writePcm16} from './wav.mjs'
import {format as videoFormat} from './portrait.mjs'
import {cutPage} from './cut-page.mjs'

const hz=48000
const check=(ok,why)=>{if(!ok)throw new TypeError(why)}
const integer=Number.isSafeInteger
const token=s=>typeof s==='string' && /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(s)
const valid=([a,b],frames)=>integer(a)&&integer(b)&&a>=0&&b>a&&b<=frames
const inside=(span,frames)=>Array.isArray(span)&&span.length===2&&valid(span,frames)
const overlap=([a,b],[x,y])=>a<y&&x<b
const bounds=(range,frame)=>range[0]<=frame&&frame<range[1]
const samples=([n,d],f)=>Math.round(f*d*hz/n)
const times=(span,rate)=>span.map(f=>samples(rate,f))
const length=([a,b])=>b-a

function fields(obj,allowed){
  check(obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).every(k=>allowed.includes(k)),'Unexpected or missing object fields. Expected only '+allowed.join(', '))
}

export function validateSources(lock){
  verify(lock,'sources')
  const {format,assets,rules,locked}=lock
  const {width,height,rate,channels,audioHz}=format
  check(Array.isArray(rate)&&rate.length===2&&rate.every(v=>integer(v)&&v>0&&v<=1000000)&&rate[0]>=rate[1]&&rate[0]<=99*rate[1]&&
    [width,height].every(v=>integer(v)&&v>0&&v<=8192&&v%2===0)&&audioHz===hz&&[1,2].includes(channels),'Invalid format')
  check(Array.isArray(assets)&&assets.length>=1&&assets.length<=64&&Array.isArray(rules)&&rules.length<=1000,'Expected source list and rules')
  const seen=new Map()
  for(const a of assets){
    check(token(a.id)&&!seen.has(a.id)&&['screen','take'].includes(a.role)&&/^[a-f0-9]{64}$/.test(a.sha256)&&
      integer(a.frames)&&a.frames>0&&a.frames*rate[1]<=rate[0]*3600,'Invalid or repeated source')
    seen.set(a.id,a)
    if(a.role==='screen'){
      check(a.words===undefined,'A screen has no dialogue')
      continue
    }
    check(Array.isArray(a.words)&&a.words.length<=25000,'Supply checked words for each take')
    let last=-1
    for(const word of a.words){
      fields(word,['w','f','end','confidence'])
      const {w,f,end,confidence}=word
      check(typeof w==='string'&&w.trim()&&w.length<=120&&!/[\u0000-\u001f]/.test(w)&&f>=last&&
        valid([f,end],a.frames)&&(confidence===undefined||confidence===null||(Number.isFinite(confidence)&&confidence>=0&&confidence<=1)),
        'Invalid word span, text or confidence in '+a.id)
      last=f
    }
  }
  check(assets.some(a=>a.role==='take')&&(locked===undefined||typeof locked==='boolean')&&
    (!locked||assets.filter(a=>a.role==='take').length===1),'Locked mode needs exactly one take')
  const ids=new Set()
  for(const rule of rules){
    fields(rule,['source','span','mode','id'])
    const a=seen.get(rule.source)
    check(token(rule.id)&&!ids.has(rule.id)&&['keep','omit'].includes(rule.mode)&&a?.role==='take'&&inside(rule.span,a.frames),
      'Invalid or duplicate editorial rule')
    ids.add(rule.id)
  }
  return seen
}

export function mapCut(lock,edit){
  const assets=validateSources(lock)
  fields(edit,['schema','sourceHash','clips','inserts'])
  check(edit.schema===1&&edit.sourceHash===lock.hash,'Stale source lock. Check the media and editorial rules.')
  const {clips,inserts=[]}=edit,{rate}=lock.format
  check(Array.isArray(clips)&&clips.length>0&&clips.length<=1000&&Array.isArray(inserts)&&inserts.length<=100,'Invalid edit list')
  const ids=new Set(),rows=[],runs=[]
  let frames=0
  function asset(item,role){
    const a=assets.get(item.source)
    check(token(item.id)&&!ids.has(item.id)&&a?.role===role&&inside(item.span,a.frames),'Invalid range, role or duplicate ID '+item.id)
    ids.add(item.id)
    return a
  }
  for(const c of clips){
    fields(c,['id','source','span','keep','reason','punch'])
    asset(c,'take')
    if(c.punch!==undefined){
      fields(c.punch,['zoom','x','y'])
      const {zoom,x,y}=c.punch
      check(c.keep&&Number.isFinite(zoom)&&zoom>1&&zoom<=1.35&&[x,y].every(n=>Number.isFinite(n)&&n>=0&&n<=1),
        'Invalid punch-in for '+c.id)
    }
    check(typeof c.keep==='boolean'&&(c.reason===undefined||typeof c.reason==='string'&&c.reason.length<=500),'Each clip needs a keep decision')
    const cut=c.keep?[frames,frames+length(c.span)]:null
    rows.push({...c,sourceSamples:times(c.span,rate),cut,cutSamples:cut&&times(cut,rate)})
    if(!c.keep)continue
    const prev=runs.at(-1)
    if(prev&&prev.source===c.source&&prev.span[1]===c.span[0]){
      prev.span[1]=c.span[1]
      prev.cut[1]=cut[1]
    }else runs.push({source:c.source,span:[...c.span],cut:[...cut]})
    frames=cut[1]
  }
  for(const a of assets.values()){
    if(a.role!=='take')continue
    const parts=rows.filter(c=>c.source===a.id).sort((x,y)=>x.span[0]-y.span[0])
    check(parts.every((c,i)=>c.span[0]===(parts[i-1]?.span[1]??0))&&parts.at(-1)?.span[1]===a.frames,
      'Partition all source frames exactly once, including rejects, in '+a.id)
  }
  check(frames>0&&frames*rate[1]<=rate[0]*170,'Select a nonempty cut of up to 170 seconds')
  check(!lock.locked||runs.length===1&&runs[0].span[0]===0&&runs[0].span[1]===assets.get(runs[0].source).frames,
    'Locked take cannot be trimmed or reordered')
  const contains=(source,[start,end])=>runs.find(r=>r.source===source&&r.span[0]<=start&&end<=r.span[1])
  for(const {id,source,span,mode} of lock.rules){
    const allowed=mode==='keep'?contains(source,span):!runs.some(r=>r.source===source&&overlap(r.span,span))
    check(allowed,'Edit violates '+mode+' rule '+id+' on '+source+' at frames '+span.join('–'))
  }
  const words=[]
  for(const run of runs){
    run.sourceSamples=times(run.span,rate)
    run.cutSamples=times(run.cut,rate)
    run.sampleAdjustment=length(run.cutSamples)-length(run.sourceSamples)
    const delta=run.cut[0]-run.span[0]
    for(const [index,w] of assets.get(run.source).words.entries()){
      const span=[w.f,w.end]
      if(!overlap(span,run.span))continue
      check(contains(run.source,span),'Cut crosses word '+run.source+' / '+index+' '+w.w)
      const cut=span.map(f=>f+delta)
      words.push({source:run.source,index,span,sourceSamples:times(span,rate),w:w.w,f:cut[0],end:cut[1],
        cutSamples:times(cut,rate),confidence:w.confidence??null})
    }
  }
  const screens=inserts.map(i=>{
    fields(i,['id','source','span','over'])
    fields(i.over,['source','frame'])
    asset(i,'screen')
    const {source,frame}=i.over
    const run=integer(frame)&&contains(source,[frame,frame+length(i.span)])
    check(run,'Screen anchor cut away or interrupted for '+i.id)
    const start=frame+run.cut[0]-run.span[0]
    return {...i,cut:[start,start+length(i.span)]}
  }).sort((a,b)=>a.cut[0]-b.cut[0])
  for(let i=1;i<screens.length;i++)check(!overlap(screens[i-1].cut,screens[i].cut),'Screen inserts overlap')
  // Only the picture changes under an insert. Original dialogue runs through.
  const punches=rows.filter(c=>c.punch)
  const edges=[...new Set([...runs,...screens,...punches].flatMap(r=>r.cut))].sort((a,b)=>a-b)
  const picture=edges.slice(1).map((end,i)=>{
    const f=edges[i]
    const layer=screens.find(s=>bounds(s.cut,f))??punches.find(r=>bounds(r.cut,f))??runs.find(r=>bounds(r.cut,f))
    const start=layer.span[0]+f-layer.cut[0]
    return {source:layer.source,span:[start,start+end-f],cut:[f,end],...(layer.punch?{punch:layer.punch}:{})}
  })
  return seal({schema:1,kind:'cut',sourceHash:lock.hash,format:{...lock.format,frames,samples:samples(rate,frames)},
    clips:rows,runs,words,screens,picture})
}

const local=['-protocol_whitelist','file','-f','mov']
const quiet=['-v','error','-xerror','-nostdin','-n']
const run=(cmd,args)=>execFileSync(cmd,args,{timeout:180000,maxBuffer:64000000,stdio:['ignore','pipe','pipe']})

export function input(root,name){
  check(typeof name==='string'&&name===basename(name)&&!/[\\:\u0000-\u001f]/.test(name)&&/\.(mov|mp4)$/i.test(name),
    'Use a local MOV or MP4 basename')
  const file=join(realpathSync(root),name)
  check(lstatSync(file).isFile(),'Expected a regular media file for '+name)
  return file
}

function probe(path,role){
  const query=extra=>JSON.parse(run('ffprobe',['-v','error',...local,...extra,'-of','json',path]))
  const {streams}=query(['-show_streams'])
  const videos=streams.filter(s=>s.codec_type==='video'), audio=streams.filter(s=>s.codec_type==='audio')
  check(videos.length===1&&Number(videos[0].start_time)===0,'Supply one picture starting at zero')
  const {w:width,h:height,frames,rate:clock}=videoFormat(videos[0])
  const rate=clock.split('/').map(Number),[n,d]=rate
  check(frames*d<=3600*n&&n/d<=99&&n/d>=1,'Use clips up to an hour at 1–99 fps')
  const pts=query(['-select_streams','v:0','-show_entries','packet=pts_time']).packets.map(p=>Number(p.pts_time)).sort((a,b)=>a-b)
  check(pts.length===frames&&pts.every((t,i)=>Math.abs(t*n/d-i)<.05),'Irregular video clock. Conform the media first.')
  if(role==='take'){
    const a=audio[0]
    check(audio.length===1&&[1,2].includes(a.channels)&&Number(a.start_time)===0&&
      Math.abs(Number(a.duration)*n/d-frames)<=1,'Expected mono or stereo dialogue aligned to picture within one frame')
  }else check(!audio.length,'Supply a silent screen source')
  return {width,height,rate,frames,channels:audio[0]?.channels}
}

export function ingest(index,root,destination,{digest,save}){
  fields(index,['schema','assets','rules','locked'])
  check(index.schema===1&&Array.isArray(index.assets)&&index.assets.length<=64,'Invalid source index')
  let format
  const names=new Set()
  const assets=index.assets.map(a=>{
    fields(a,['id','file','role','words'])
    const file=input(root,a.file)
    check(!names.has(file),'Repeated media file')
    names.add(file)
    const sha256=digest(file)
    const {width,height,rate,frames,channels}=probe(file,a.role)
    if(!format)format={width,height,rate,audioHz:hz}
    check(format.width===width&&format.height===height&&format.rate.join('/')===rate.join('/'),
      'Conform all sources to the same dimensions and rate')
    if(channels){
      check(!format.channels||format.channels===channels,'Match the dialogue channel layouts')
      format.channels=channels
    }
    check(digest(file)===sha256,'Source changed during ingest')
    return {...a,sha256,frames}
  })
  const lock=seal({schema:1,kind:'sources',format,assets,rules:index.rules??[],locked:index.locked??false})
  validateSources(lock)
  save(destination,lock)
  return {sourceHash:lock.hash,format,sources:assets.map(({id,frames})=>({id,frames}))}
}

function dialogue(map,files){
  const {samples,channels}=map.format
  const pcm=Buffer.alloc(samples*channels*2)
  for(const r of map.runs){
    const [start,end]=r.sourceSamples
    const block=run('ffmpeg',[...quiet,...local,'-i',files.get(r.source),'-map','0:a:0','-af',
      'aresample=48000,atrim=start_sample='+start+':end_sample='+end,'-f','s16le','pipe:1'])
    check(block.length===(end-start)*channels*2,'Incomplete dialogue in '+r.source+'. Conform the audio first.')
    // At a fractional rate independent edges can differ by one sample.
    // Trim the final sample or extend it, never move the next onset.
    const [a,b]=r.cutSamples.map(f=>f*channels*2)
    block.copy(pcm,a,0,Math.min(block.length,b-a))
    if(r.sampleAdjustment>0)block.copy(pcm,b-channels*2,block.length-channels*2)
  }
  return pcm
}

function processVideo(args,stdio){
  const proc=spawn('ffmpeg',[...quiet,...args],{stdio,timeout:300000})
  let detail=''
  proc.stderr.on('data',b=>{detail=(detail+b.toString()).slice(-1000)})
  const done=new Promise((resolve,reject)=>{
    proc.once('error',reject)
    proc.once('close',code=>code===0?resolve():reject(Error('Video conform failed. '+detail)))
  })
  // A child can exit while its stream is still draining.
  done.catch(()=>{})
  return {proc,done}
}

// Decode one piece at a time. A large split/concat graph can buffer whole
// sources. This also keeps every file name out of the filter language.
async function picture(map,files,wav,out){
  const {width,height,rate}=map.format
  async function* planes(){
    for(const {source,span:[a,b],punch} of map.picture){
      const filters=['trim=start_frame='+a+':end_frame='+b]
      if(punch){
        const {x,y,zoom}=punch
        const w=2*Math.floor(width/zoom/2),h=2*Math.floor(height/zoom/2)
        check(w>0&&h>0,'Picture too small to punch in')
        const left=2*Math.round(x*(width-w)/2),top=2*Math.round(y*(height-h)/2)
        filters.push('crop='+[w,h,left,top].join(':'),'scale='+width+':'+height+':flags=lanczos','setsar=1')
      }
      const {proc,done}=processVideo([...local,'-i',files.get(source),'-map','0:v:0','-vf',
        filters.join(','),'-fps_mode','passthrough','-pix_fmt','yuv420p','-f','rawvideo','pipe:1'],
        ['ignore','pipe','pipe'])
      let bytes=0
      try{
        for await(const data of proc.stdout){bytes+=data.length;yield data}
        await done
        check(bytes===(b-a)*width*height*1.5,'Incomplete picture in '+source)
      }finally{if(proc.exitCode===null)proc.kill()}
    }
  }
  const {proc,done}=processVideo(['-f','rawvideo','-video_size',width+'x'+height,'-pixel_format','yuv420p',
    '-framerate',rate.join('/'),'-i','pipe:0','-i',wav,'-map','0:v:0','-map','1:a:0',
    '-c:v','libx264','-preset','veryfast','-crf','15','-threads','4','-c:a','pcm_s16le','-movie_timescale','48000',out],
    ['pipe','ignore','pipe'])
  try{await Promise.all([pipeline(planes(),proc.stdin),done])}
  finally{if(proc.exitCode===null)proc.kill()}
}

export async function cut(lock,root,edit,folder,{digest,save}){
  const map=mapCut(lock,edit),files=new Map()
  const {words,format}=map
  check(words.length<=3000,'Shorten this cut to at most 3000 timed words.')
  const confirm=()=>{
    for(const a of lock.assets){
      const file=input(root,a.file)
      check(digest(file)===a.sha256,'Changed source '+a.id+'. Restore it or ingest a new version.')
      files.set(a.id,file)
    }
  }
  confirm()
  const dest=resolve(folder),at=name=>join(dest,name)
  mkdirSync(dest,{mode:0o700})
  save(at('edit.json'),edit)
  save(at('map.json'),map)
  const tokens=words.map(({w,f,end,confidence})=>({w,f,t0:f*format.rate[1]/format.rate[0],t1:end*format.rate[1]/format.rate[0],confidence}))
  save(at('words.json'),tokens)
  if(words.length)save(at('captions.srt'),subtitles(phrases(words,format),format))
  const pcm=dialogue(map,files)
  const wav=at('voice.wav'),master=at('rough.mov'),review=at('review.mp4')
  writeFileSync(wav,writePcm16(new Int16Array(pcm.buffer,pcm.byteOffset,pcm.length/2),hz,format.channels),{flag:'wx'})
  await picture(map,files,wav,master)
  const actual=probe(master,'take')
  check(actual.frames===format.frames&&actual.rate.join('/')===format.rate.join('/')&&actual.width===format.width&&
    actual.height===format.height&&actual.channels===format.channels,'Rough cut format mismatch')
  const decoded=run('ffmpeg',[...quiet,...local,'-i',master,'-map','0:a:0','-f','s16le','pipe:1'])
  check(decoded.equals(pcm),'Rough cut PCM did not survive the export')
  run('ffmpeg',[...quiet,...local,'-i',master,'-c:v','copy','-c:a','aac','-b:a','192k','-movie_timescale','48000','-movflags','+faststart',review])
  check(probe(review,'take').frames===format.frames,'Preview duration mismatch')
  run('ffmpeg',[...quiet,...local,'-i',review,'-f','null','-'])
  confirm()
  save(at('index.html'),cutPage(map,edit,lock.rules))
  const outputs=Object.fromEntries(['edit.json','map.json','words.json',...(words.length?['captions.srt']:[]),'voice.wav','rough.mov','review.mp4','index.html']
    .map(name=>[name,digest(at(name))]))
  const receipt=seal({schema:1,kind:'rough-cut',sourceHash:lock.hash,mapHash:map.hash,format,outputs})
  save(at('receipt.json'),receipt)
  return receipt
}
