// Local extension of the aligned timeline. The commands never fetch a video,
// call an inference endpoint, change a study or promote a recipe.
import {createHash} from 'node:crypto'
import {createReadStream,existsSync,mkdirSync,readFileSync,writeFileSync,lstatSync} from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {performance} from 'node:perf_hooks'

const need=(ok,msg)=>{if(!ok)throw new TypeError(msg)}
const json=path=>JSON.parse(readFileSync(path,'utf8'))
const sha=data=>createHash('sha256').update(JSON.stringify(data)).digest('hex')
const seal=body=>({...body,hash:sha(body)})
const save=(file,value)=>writeFileSync(file,JSON.stringify(value,null,2)+'\n',{flag:'wx',mode:0o600})
const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max
const label=s=>typeof s==='string'&&s.trim().length>0&&s.length<=3000
const token=s=>typeof s==='string'&&/^[a-z][a-z0-9-]{0,62}$/.test(s)
const hash=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s)
const time=()=>Math.round(performance.now())
const run=(cmd,args)=>execFileSync(cmd,args,{timeout:240000,maxBuffer:96000000,stdio:['ignore','pipe','pipe']})
const ff=args=>run('ffmpeg',['-v','error','-nostdin','-xerror','-n',...args])
const mov=file=>['-protocol_whitelist','file','-f','mov','-i',file]
function probe(file){
  return JSON.parse(run('ffprobe',['-v','error',...mov(file),'-show_streams','-of','json'])).streams
}
export async function digest(file){
  need(lstatSync(file).isFile(),'Expected a regular file')
  const h=createHash('sha256')
  for await(const block of createReadStream(file))h.update(block)
  return h.digest('hex')
}
function verify(o,kind){
  const {hash,...data}=o
  need(data.schema===1&&data.kind===kind&&sha(data)===hash,'Changed '+kind)
}

export function validateStudy(spec,video){
  const {start,end,result,crop,rate}=spec
  const {width,height}=video
  need(spec.schema===1&&spec.rights==='local-study'&&label(spec.authority)&&token(spec.id)&&
    (!('keyHash' in spec)||hash(spec.keyHash)),'Log the local study authority and id first')
  need(Array.isArray(rate)&&rate.length===2&&rate.every(n=>int(n,1,1000000))&&rate.join('/')===video.avg_frame_rate&&
    rate.join('/')===video.r_frame_rate&&Number(video.start_time)===0,'Conform to the recorded constant frame rate first')
  const fps=rate[0]/rate[1]
  need(int(start,0,+video.nb_frames-1)&&int(end,start+1,+video.nb_frames)&&end-start<=1800&&
    (end-start)<=fps*90&&fps>=1&&fps<=90,'Choose a lesson of at most 90 seconds and 1800 frames')
  need(Array.isArray(result)&&result.length===2&&int(result[0],start,end-1)&&int(result[1],result[0]+1,end),
    'The uninterrupted result must be inside the lesson')
  need(Array.isArray(crop)&&crop.length===4&&crop.every(v=>int(v,0,16384)&&v%2===0)&&
    crop[2]>=32&&crop[3]>=32&&crop[0]+crop[2]<=width&&crop[1]+crop[3]<=height,'Check the result crop in source pixels')
  return fps
}

// Audio windows and every picture are measured on the source clock. A peak
// is not necessarily a sound effect. The bright centroid is not a camera.
export function measurements(raw,pcm,count,rate){
  const w=160,h=90,stride=w*h
  need(raw.length===stride*count,'Decoded frame count mismatch')
  const edge=f=>Math.round(f*16000*rate[1]/rate[0])
  if(pcm)need(Math.abs(pcm.length/2-edge(count))<edge(1),'Incomplete lesson audio')
  const rows=[]
  for(let f=0;f<count;f++){
    let change=0,mass=0,x=0,y=0
    for(let n=0;n<stride;n++){
      const i=f*stride+n,value=raw[i]
      if(f)change+=Math.abs(value-raw[i-stride])
      const weight=Math.max(0,value-80)
      mass+=weight;x+=weight*(n%w);y+=weight*Math.floor(n/w)
    }
    const at=mass?[x/(mass*w),y/(mass*h)].map(v=>+v.toFixed(5)):null
    let peak=0,energy=0
    const a=edge(f),b=pcm?Math.min(edge(f+1),pcm.length/2):0
    for(let j=a;j<b;j++){
      const v=pcm.readInt16LE(2*j)/32768
      peak=Math.max(peak,Math.abs(v));energy+=v*v
    }
    const db=p=>+(20*Math.log10(Math.max(1e-6,p))).toFixed(2)
    const prior=rows.at(-1)
    const dx=at&&prior?.at?+(at[0]-prior.at[0]).toFixed(5):null
    rows.push({f,change:+(change/stride).toFixed(4),at,dx,
      ddx:dx!=null&&prior.dx!=null?+(dx-prior.dx).toFixed(5):null,
      peak:b>a?db(peak):null,rms:b>a?db(Math.sqrt(energy/(b-a))):null})
  }
  return rows
}

export function aligned(timeline,spec){
  if(!timeline)return null
  const {start,end,rate}=spec,fps=rate[0]/rate[1]
  need(Math.abs(timeline.video.fps-fps)<.001,'Timeline rate mismatch')
  const lines=timeline.chapters.flatMap(c=>c.sentences)
  const words=lines.flatMap(s=>s.words??[]).filter(w=>w.t*fps<end&&w.end*fps>start)
  const inside=item=>item.f>=start&&item.f<end
  return {id:timeline.video.id,wordsFrom:timeline.video.wordsFrom??null,
    words:words.map(w=>({...w,f:Math.max(0,Math.floor(w.t*fps)-start)})),
    changes:lines.flatMap(s=>s.changes??[]).filter(inside),frames:lines.flatMap(s=>s.frames??[]).filter(inside)}
}

// Give a viewer navigation points, not names for unseen actions. A silent
// source never acquires a soundtrack. Energy changes do not identify a cue.
export function candidates(rows,rate){
  const fps=rate[0]/rate[1],quiet=[],peaks=[],motion=[]
  const minimum=Math.ceil(.25*fps)
  for(let i=0;i<rows.length;){
    const a=i
    while(i<rows.length&&rows[i].peak!=null&&rows[i].peak<=-45)i++
    if(i-a>=minimum)quiet.push([a,i])
    if(i===a)i++
  }
  for(let i=3;i<rows.length;i++){
    const prior=rows.slice(i-3,i)
    // Use preceding RMS. A short pre-echo on a compressed file can raise
    // the preceding peak above the quiet gate with negligible energy.
    if(rows[i].peak!=null&&rows[i].peak> -20&&prior.every(p=>p.rms!=null&&p.rms<=-45))peaks.push(i)
    if(rows[i].change>.1&&prior.every(p=>p.change<=.1)){
      let last=i
      while(last+1<rows.length&&rows[last+1].change>.1)last++
      const from=rows[i-1].at,to=rows[last].at
      const before=peaks.at(-1)
      motion.push({first:i,last,shift:from&&to?[to[0]-from[0],to[1]-from[1]]:null,
        precedingPeakFrames:before!==undefined&&i-before<fps?i-before:null})
    }
  }
  return {quiet,peaks,motion}
}

export async function observe(root,spec,out){
  return observeMedia(join(root,'source.mp4'),join(root,'timeline.json'),spec,out)
}

export async function observeMedia(source,timeline,spec,out){
  const begin=time(),file=n=>join(out,n)
  const input=await digest(source)
  const streams=probe(source)
  const video=streams.find(s=>s.codec_type==='video'),audio=streams.find(s=>s.codec_type==='audio')
  const fps=validateStudy(spec,video),{start,end,rate,crop:[x,y,w,h],result:[a,b]}=spec
  const count=end-start
  if(audio)need(Math.abs(Number(audio.start_time))<1/fps,'Align the original sound first')
  const alignment=timeline&&existsSync(timeline)?await digest(timeline):null
  const baseline=aligned(alignment?json(timeline):null,spec)
  const stamps=JSON.parse(run('ffprobe',['-v','error',...mov(source),'-select_streams','v:0',
    '-show_entries','packet=pts_time','-of','json'])).packets.map(p=>Number(p.pts_time)).sort((a,b)=>a-b)
  need(stamps.length===+video.nb_frames&&stamps.slice(start,end).every((s,i)=>Math.abs(s*fps-start-i)<.03),
    'Irregular picture clock in lesson')
  mkdirSync(out,{mode:0o700})
  const offset=String(Math.floor(start/fps*1000000)/1000000)
  // Decode once from the first requested presentation timestamp. Preserve
  // the original region in the separate result to avoid scaling UI chrome.
  const duration=String(count/fps)
  const codec=['-c:v','libx264','-crf','15','-threads','4','-preset','veryfast','-pix_fmt','yuv420p','-fps_mode','passthrough']
  const scale='scale=min(1280\\,iw):-2:flags=lanczos'
  ff(['-ss',offset,...mov(source),'-map','0:v:0','-vf','trim=end_frame='+count+',setpts=PTS-STARTPTS,'+scale,
    ...codec,...(audio?['-map','0:a:0','-af','atrim=duration='+duration+',asetpts=PTS-STARTPTS','-c:a','aac','-b:a','160k']:['-an']),
    file('lesson.mp4')])
  ff([...mov(file('lesson.mp4')),'-map','0:v:0','-an','-c:v','copy',file('mute.mp4')])
  ff(['-ss',String(Math.floor(a/fps*1000000)/1000000),...mov(source),'-map','0:v:0','-an',
    '-vf','trim=end_frame='+(b-a)+',setpts=PTS-STARTPTS,crop='+[w,h,x,y].join(':')+','+scale,...codec,file('result.mp4')])
  const sound=audio?ff(['-ss',offset,...mov(source),'-map','0:a:0','-vn','-t',duration,'-ar','16000','-ac','1','-f','s16le','pipe:1']):null
  if(sound)ff(['-ss',offset,...mov(source),'-map','0:a:0','-vn','-t',duration,'-ar','16000','-ac','1','-c:a','pcm_s16le',file('listen.wav')])
  for(const [name,n] of [['lesson',count],['result',b-a],['mute',count]]){
    const v=probe(file(name+'.mp4')).find(s=>s.codec_type==='video')
    need(+v.nb_frames===n&&v.avg_frame_rate===rate.join('/'),'Viewing copy clock mismatch for '+name)
  }
  const luma=p=>ff([...mov(file(p+'.mp4')),'-vf','scale=160:90:flags=area,format=gray','-fps_mode','passthrough','-f','rawvideo','pipe:1'])
  const rows=measurements(luma('lesson'),sound,count,rate)
  const result=measurements(luma('result'),null,b-a,rate)
  const doc=seal({schema:1,kind:'trace',input,spec,alignment,baseline,rows,result,
    lessonHints:candidates(rows,rate),resultHints:candidates(result,rate),
    sound:!!audio,original:[video.width,video.height],seconds:count/fps})
  save(file('trace.json'),doc)
  const outputs={}
  for(const name of ['lesson.mp4','mute.mp4','result.mp4','trace.json',...(audio?['listen.wav']:[])])
    outputs[name]=await digest(file(name))
  need(await digest(source)===input&&(!alignment||await digest(timeline)===alignment),'Study changed while observing')
  const packet=seal({schema:1,kind:'observation',input,sourceStart:start,rate,outputs,elapsedMs:time()-begin,localCents:0})
  save(file('packet.json'),packet)
  return {packet:packet.hash,elapsedMs:packet.elapsedMs,frames:count,audio:!!audio,aligned:!!baseline}
}

function reading(body,method,trace){
  need(body&&label(body.by)&&label(body.method)&&label(body.limits)&&Array.isArray(body.claims)&&
    body.claims.length<=300&&(body.elapsedMs===null||int(body.elapsedMs,0,86400000))&&
    (body.costCents===null||int(body.costCents,0,1000000)),'Log observer, method, limits, time, cost and claims for '+method)
  if(method==='model'){
    need(label(body.model)&&label(body.picture)&&label(body.result)&&label(body.joint)&&
      (!trace.sound||label(body.audio))&&hash(body.viewHash),'Record model, exact viewing copy, result, picture, sound and joint account')
  }
  const seen=new Set()
  return body.claims.map(c=>{
    const {channel,topic,value,frame,note}=c,id=channel+'/'+topic
    need(token(topic)&&token(value)&&!seen.has(id)&&label(note)&&
      ['spoken','visible','audible','inference'].includes(channel)&&int(frame,0,trace.rows.length-1),
      'Use a distinct, timed, supported observation for '+id)
    seen.add(id)
    if(['audible','spoken'].includes(channel)&&method!=='aligned')need(trace.sound,'No audio for '+id)
    const row=trace.rows[frame],{start,rate}=trace.spec
    const absolute=start+frame
    let signal=row
    if(method==='aligned'){
      need(trace.baseline,'No aligned evidence')
      if(channel==='spoken'){
        const terms=trace.baseline.words.filter(w=>w.f>=frame&&w.f<=frame+rate[0]*6/rate[1])
        need(terms[0]?.f===frame&&label(c.quote)&&terms.map(w=>w.text).join(' ').startsWith(c.quote),'Quote must start on a recorded word')
        signal={quote:c.quote}
      }else{
        need(channel!=='audible','Aligned words cannot establish a sound accent')
        signal=trace.baseline.frames.find(f=>f.f===absolute)??trace.baseline.changes.find(c=>c.f===absolute)
        need(signal,'No aligned image or screen value at '+absolute)
      }
    }
    if(method==='measured')need(channel!=='spoken','A level trace cannot transcribe words')
    return {method,channel,topic,value,frame,note,sourceFrame:absolute,second:absolute*rate[1]/rate[0],signal}
  })
}

export function assess(packet,trace,input){
  verify(packet,'observation');verify(trace,'trace')
  need(input.schema===1&&packet.hash===input.packet&&trace.input===packet.input&&
    trace.spec.start===packet.sourceStart&&trace.rows.length===trace.spec.end-trace.spec.start,'Stale observation')
  const {model,aligned,measured}=input
  const fallback=model===null
  if(fallback)need(label(input.unavailable),'State why the model is unavailable')
  else need(model?.viewHash===packet.outputs['lesson.mp4'],'Use the recorded viewing copy')
  const baseline=aligned?reading(aligned,'aligned',trace):[]
  const audiovisual=fallback?[]:reading(model,'model',trace)
  const measurements=measured?reading(measured,'measured',trace):[]
  const grouped=new Map(),byTopic=new Map()
  for(const row of [...baseline,...audiovisual,...measurements]){
    const key=row.channel+'/'+row.topic
    if(!grouped.has(key))grouped.set(key,[])
    grouped.get(key).push(row)
    if(!byTopic.has(row.topic))byTopic.set(row.topic,[])
    byTopic.get(row.topic).push(row)
  }
  const combined=[],disputes=[],conflicts=[]
  for(const [key,rows] of grouped){
    // A measured refinement can narrow the time, never vote on meaning.
    if(new Set(rows.map(r=>r.value)).size>1)disputes.push({key,rows})
    else combined.push(rows.at(-1))
  }
  for(const [topic,rows] of byTopic){
    const said=rows.filter(r=>r.channel==='spoken'),seen=rows.filter(r=>r.channel==='visible')
    if(said.some(a=>seen.some(b=>a.value!==b.value)))conflicts.push({topic,said,seen})
  }
  return seal({schema:1,kind:'lesson',packet:packet.hash,input,source:trace.input,spec:trace.spec,
    mode:fallback?'local-only':'observed',methods:{aligned:baseline,model:audiovisual,combined},
    disputes,conflicts,promotion:'none',review:disputes.length||conflicts.length?'hold':'unreviewed'})
}

// The score covers only predeclared facts. Keep off-key claims and conflicting
// accounts visible. Silence, unavailable inference and an empty key cannot win.
export function scoreLesson(lesson,key,keyHash){
  verify(lesson,'lesson')
  need(keyHash===lesson.spec.keyHash&&hash(keyHash)&&key.schema===1&&Array.isArray(key.checks),'Unfrozen or changed key')
  const checks=key.checks.filter(([id])=>id===lesson.spec.id)
  const byKey=new Set(checks.map(([,c,t])=>c+'/'+t))
  need(checks.length>0&&byKey.size===checks.length&&checks.every(([,c,t,v,f,limit])=>
    ['spoken','audible','visible','inference'].includes(c)&&token(t)&&token(v)&&
    (f===undefined||int(f,0,lesson.spec.end-lesson.spec.start-1)&&int(limit,0,lesson.spec.end-lesson.spec.start))),
  'Invalid or missing key for this study')
  const result={}
  for(const [name,rows] of Object.entries(lesson.methods)){
    if(name==='model'&&lesson.mode==='local-only'){result[name]=null;continue}
    const hit=[],miss=[],falseClaims=[],late=[],errors=[]
    for(const [,c,t,v,f,limit] of checks){
      const id=c+'/'+t,row=rows.find(r=>r.channel===c&&r.topic===t)
      if(!row){miss.push(id);continue}
      if(row.value!==v){falseClaims.push(id);continue}
      if(f!==undefined){
        const error=Math.abs(row.frame-f)
        errors.push(error)
        if(error>limit){late.push(id);continue}
      }
      hit.push(id)
    }
    const extra=rows.filter(r=>!byKey.has(r.channel+'/'+r.topic))
    result[name]={hit,miss,falseClaims,late,errors,ungraded:extra,
      meanErrorFrames:errors.length?errors.reduce((a,b)=>a+b,0)/errors.length:null}
  }
  return result
}

export async function compareReadings(folder,readingPath,out,keyPath){
  const path=name=>join(folder,name)
  const packet=json(path('packet.json'))
  verify(packet,'observation')
  for(const name of ['trace.json','lesson.mp4','mute.mp4','result.mp4',...(packet.outputs['listen.wav']?['listen.wav']:[])])
    need(packet.outputs[name]===await digest(path(name)),'Changed observation file '+name)
  const input=json(readingPath),trace=json(path('trace.json'))
  const lesson=assess(packet,trace,input)
  const score=keyPath?scoreLesson(lesson,json(keyPath),await digest(keyPath)):null
  mkdirSync(out,{mode:0o700})
  save(join(out,'reading.json'),lesson)
  if(score)save(join(out,'score.json'),score)
  return {mode:lesson.mode,review:lesson.review,conflicts:lesson.conflicts.map(c=>c.topic),
    disputes:lesson.disputes.map(d=>d.key),hits:score?Object.fromEntries(Object.entries(score).map(([k,v])=>[k,v?.hit.length??null])):null}
}
