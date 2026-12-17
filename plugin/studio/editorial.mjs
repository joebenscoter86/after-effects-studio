// Editorial judgments come from listeners and viewers. Keep their accounts
// separate until both are recorded. A transcript is a lead, never a casting vote.
import {createReadStream,constants} from 'node:fs'
import {copyFile,lstat,mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {disagreements,inspectTake,print,seal,sha,transcribe,verify} from './spot.mjs'
import {writePcm16} from './wav.mjs'
import {editorialPage} from './editorial-page.mjs'

const need=(ok,msg)=>{if(!ok)throw new TypeError(msg)}
const plain=s=>typeof s==='string'&&s.trim().length>0&&s.length<=12000&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s)
const text=(o,fields)=>{for(const k of fields) need(plain(o?.[k]),'Missing or invalid '+k+'.')}
const fps=f=>f.rate[0]/f.rate[1]
const range=(f,[a,b])=>Number.isInteger(f)&&a<=f&&f<b
const json=async file=>JSON.parse(await readFile(file,'utf8'))
const save=(file,data)=>writeFile(file,data,{flag:'wx',mode:0o600})
async function digest(path){
  need((await lstat(path)).isFile(),'Use a regular local file.')
  const hash=createHash('sha256')
  for await(const chunk of createReadStream(path))hash.update(chunk)
  return hash.digest('hex')
}

function clock({spec,channels,pcm}){
  const format={frames:spec.frames,rate:spec.rate.split('/').map(Number)}
  const seconds=pcm.length/(2*channels*48000)
  need(seconds>0&&Math.abs(seconds-spec.frames/fps(format))<=.5,'Check the duration of the audio.')
  let audible=false
  for(let i=0;i<pcm.length&&!audible;i+=2) audible=Math.abs(pcm.readInt16LE(i))>1
  need(audible,'Silent audio. This review requires a spoken recording.')
  return format
}

// Reject an unrelated take on the same clock. A short mixed-down speech
// sample with a modest level change will still correlate. This is not a
// word check. A dub or a recut needs its corresponding conformed dialogue.
export function sharedDialogue(a,b){
  const mono=({pcm,channels},i)=>{
    const j=i*2*channels
    return channels===1?pcm.readInt16LE(j):(pcm.readInt16LE(j)+pcm.readInt16LE(j+2))/2
  }
  const end=Math.min(a.pcm.length/(2*a.channels),b.pcm.length/(2*b.channels))
  let aa=0,ab=0,bb=0
  for(let i=0;i<end;i+=7){
    const x=mono(a,i),y=mono(b,i)
    ab+=x*y; aa+=x*x; bb+=y*y
  }
  const match=ab/Math.sqrt(aa*bb)
  need(match>=.2,'Weak dialogue match. Check the take, mix, polarity and export sync before comparing.')
  return match
}

export function record(kind,source,format,account){
  text(account,['method'])
  if(kind==='reading'){
    need(['agent','person','builder'].includes(account.viewer),'Identify the viewer.')
    text(account,['silent','heard','takeaway','uncertainty'])
  }else{
    need(kind==='intent','Unknown account type.')
    text(account,['thesis'])
    need(Array.isArray(account.claims)&&account.claims.length>0&&account.claims.length<=128,
      'Describe the points a viewer must understand.')
    let cursor=0
    const ids=new Set()
    for(const c of account.claims){
      text(c,['id','point','evidence'])
      need(/^[a-z][a-z0-9-]{0,59}$/.test(c.id)&&!ids.has(c.id),'Use a distinct short claim id.')
      ids.add(c.id)
      need(['heard','uncertain','confirmed'].includes(c.basis),'Identify how the point is known.')
      need(Array.isArray(c.span)&&c.span.length===2&&c.span[0]===cursor&&Number.isInteger(c.span[1])&&
        c.span[1]>cursor,'Cover the recording in consecutive passages.')
      cursor=c.span[1]
    }
    need(cursor===format.frames,'The last passage must reach the end of the recording.')
  }
  return seal({schema:1,kind,source,format,account})
}

export function parseSrt(s,format){
  need(typeof s==='string'&&s.trim()&&s.length<500000,'Supply the final SRT.')
  const frame=stamp=>{
    const m=/^(\d\d):([0-5]\d):([0-5]\d)[,.](\d{3})$/.exec(stamp)
    need(m,'Invalid subtitle time.')
    return Math.round((3600*m[1]+60*m[2]+Number(m[3])+m[4]/1000)*fps(format))
  }
  let end=0
  return s.trim().replaceAll('\r','').split(/\n[ \t]*\n+/).map((block,i)=>{
    const [n,time,...lines]=block.split('\n'), copy=lines.join(' ').trim()
    const stamps=time?.split(/\s+-->\s+/)
    need(/^\d+$/.test(n)&&stamps?.length===2&&plain(copy),'Check subtitle '+(i+1))
    const [a,b]=stamps.map(frame)
    need(a>=end&&b>a&&b<=format.frames,'Outside the cut, empty or overlapping subtitle '+(i+1))
    end=b
    return {span:[a,b],text:copy}
  })
}

// English prompts for attention, not a meaning classifier. Review every
// passage, including those with no hits, and check visible text in the render.
export function prompts(copy){
  const s=copy.toLowerCase().replaceAll('’',"'")
  const prompts=[]
  if(/\b(?:\w+n't|cannot|never|nothing|no|not|without|neither|none)\b/.test(s))prompts.push('negation')
  if(/\d|[$€£%]|\b(?:free|costs?|only|zero|one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million|billion|percent)\b/.test(s))prompts.push('amount or terms')
  if(/\b(?:could|may|if|unless|might|would|must|except|until|imagine|probably|maybe)\b/.test(s))prompts.push('qualification')
  if(/\b(?:dm|comment|subscribe|join|apply|sign up|send|book|call|click|download|buy)\b/.test(s))prompts.push('next step')
  return prompts
}

export function passages(intent,reading,cues,recognized){
  verify(intent,'intent');verify(reading,'reading')
  const f=reading.format,h=intent.format,rate=fps(f)
  need(fps(h)===rate&&f.frames>=h.frames&&f.frames-h.frames<=Math.ceil(rate*.5)+2,
    'Use the same edit clock with only a short tail hold. Conform the recording first.')
  const words=cues.flatMap(c=>c.text.split(/\s+/).map(word=>({word,start:c.span[0]/rate})))
  need(words.length<=3000,'Use at most 3000 subtitle words.')
  // Anchor on the subtitle clock. For missing words anchor at the next cue
  // or at the end. ASR timestamps alone can put a dispute in another scene.
  const changes=recognized?disagreements(recognized,words,'draft'):[]
  return intent.account.claims.map((claim,i)=>{
    const span=[claim.span[0],claim.span[1]===h.frames?f.frames:claim.span[1]]
    const visible=cues.filter(c=>c.span[0]<span[1]&&c.span[1]>span[0])
    const copy=visible.map(c=>c.text).join(' ')
    const leads=prompts(copy)
    if(!i)leads.push('opening')
    if(span[1]===f.frames)leads.push('ending')
    if(!visible.length)leads.push('no subtitle')
    const disputed=changes.filter(c=>range(Math.min(f.frames-1,Math.round(c.seconds*rate)),span))
    if(disputed.length)leads.push('transcript differs')
    return {...claim,span,leads,cues:visible,disputed}
  })
}

export function template(review){
  return {schema:1,reviewHash:review.hash,observations:review.passages.map(({id})=>({
    id,frame:null,voice:'',caption:'',graphic:'',silent:'',observation:'',action:''
  }))}
}

// No majority vote. A contradicted promise stays visible even if the spoken
// performance is clear and the viewer recovers after turning sound on.
export function decide(review,answers){
  verify(review,'editorial')
  need(answers?.schema===1&&answers.reviewHash===review.hash,'Judgment belongs to a different review.')
  const {notes,next,chapters}=judgePassages(review.passages,answers.observations)
  return seal({schema:1,kind:'editorial-decision',reviewHash:review.hash,film:review.reading.source,
    notes,chapters,next,approval:null})
}

export function judgePassages(passages,list){
  need(passages.length&&Array.isArray(list)&&list.length===passages.length,'Account for every passage.')
  const notes=passages.map((p,i)=>{
    const o=list[i]
    need(o?.id===p.id&&range(o.frame,p.span),'Missing, reordered or out-of-range evidence for '+p.id)
    text(o,['observation'])
    const channels=['voice','caption','graphic','silent']
    for(const key of channels){
      need(['supports','contradicts','unclear'].includes(o[key])||
        (['caption','graphic'].includes(key)&&o[key]==='neutral'),'Describe '+key+' for '+p.id)
    }
    const conflicts=channels.filter(k=>o[k]==='contradicts')
    const open=channels.filter(k=>o[k]==='unclear')
    const status=p.basis==='uncertain'?'verify-source':conflicts.length?'revise':open.length?'clarify':'consistent'
    if(status!=='consistent')text(o,['action'])
    else need(o.action===''||plain(o.action),'Invalid action.')
    const {id,frame,voice,caption,graphic,silent,observation,action}=o
    return {id,frame,voice,caption,graphic,silent,observation,action,status,conflicts,open}
  })
  const unresolved=notes.filter(n=>n.status!=='consistent')
  const next=unresolved.length?'hold-for-review':'creator-review'
  return {notes,chapters:unresolved.map(n=>({frame:n.frame,title:(n.status+' · '+n.action).slice(0,290)})),next}
}

async function bind(kind,file,input,dest){
  const media=await inspectTake(resolve(file))
  const result=record(kind,media.source,clock(media),await json(input))
  await save(dest,print(result))
  return result.hash
}

async function openAccount(kind,file,accountPath){
  const account=await json(accountPath)
  verify(account,kind)
  const media=await inspectTake(resolve(file))
  need(record(kind,media.source,clock(media),account.account).hash===account.hash,
    'Changed '+kind+' media or clock. Collect a new account.')
  return {media,account}
}

async function prepare(intentPath,readingPath,take,film,srt,out,model){
  const {account:intent,media}=await openAccount('intent',take,intentPath)
  const {account:reading,media:mix}=await openAccount('reading',film,readingPath)
  const dialogueMatch=sharedDialogue(media,mix)
  const subtitles=await readFile(srt,'utf8'), cues=parseSrt(subtitles,reading.format)
  const raw=media.pcm
  const voice=writePcm16(new Int16Array(raw.buffer,raw.byteOffset,raw.length/2),48000,media.channels)
  const recognized=model?await transcribe(resolve(take),{model:resolve(model)}):null
  const review=seal({schema:1,kind:'editorial',intent,reading,dialogueMatch,voice:sha(voice),subtitles:sha(subtitles),
    transcription:recognized?'whisper-cli, unprompted':'none',
    passages:passages(intent,reading,cues,recognized?.first)})
  await mkdir(out,{mode:0o700})
  const path=name=>resolve(out,name)
  await copyFile(film,path('film.mp4'),constants.COPYFILE_EXCL)
  need(await digest(path('film.mp4'))===reading.source,'Film changed during copy.')
  await save(path('voice.wav'),voice)
  await save(path('captions.srt'),subtitles)
  await save(path('review.json'),print(review))
  await save(path('observations.json'),print(template(review)))
  await save(path('index.html'),editorialPage(review))
  return review.hash
}

export async function checkedReport(folder,answers){
  const path=name=>resolve(folder,name)
  const review=await json(path('review.json'))
  let decision
  if(answers)decision=decide(review,await json(answers))
  else{
    decision=await json(path('decision.json'))
    verify(decision,'editorial-decision')
    const replay=decide(review,{schema:1,reviewHash:decision.reviewHash,observations:decision.notes})
    need(replay.hash===decision.hash,'Decision and review disagree.')
  }
  for(const [file,expected] of [['film.mp4',review.reading.source],['voice.wav',review.voice],['captions.srt',review.subtitles]])
    need(await digest(path(file))===expected,'Changed review media: '+file)
  return {review,decision}
}

async function publish(folder,answers){
  const path=name=>resolve(folder,name)
  const {review,decision}=await checkedReport(folder,answers)
  await save(path('decision.json'),print(decision))
  await save(path('report.html'),editorialPage(review,decision))
  return decision
}

async function compare(first,next,out){
  const a=await checkedReport(first), b=await checkedReport(next)
  need(a.review.intent.hash===b.review.intent.hash&&a.review.voice===b.review.voice&&
    a.review.reading.format.frames===b.review.reading.format.frames&&a.decision.film!==b.decision.film,
    'Compare distinct films on the same source, claims and clock.')
  await mkdir(out,{mode:0o700})
  for(const [dir,src,name,hash] of [[first,'film.mp4','film.mp4',a.decision.film],
    [next,'film.mp4','revision.mp4',b.decision.film],[first,'voice.wav','voice.wav',a.review.voice]]){
    const file=resolve(out,name)
    await copyFile(resolve(dir,src),file,constants.COPYFILE_EXCL)
    need(await digest(file)===hash,'Media changed during copy.')
  }
  await save(resolve(out,'index.html'),editorialPage(a.review,a.decision,b))
  return resolve(out,'index.html')
}

export const editorialUsage='intent take.mov claims.json new-intent.json | reading film.mp4 first.json new-reading.json | editorial intent.json reading.json take.mov film.mp4 captions.srt new-folder [--model local.bin] | decide folder observations.json | compare-readings first-folder revised-folder new-folder'

export async function editorial(cmd,a){
  if(cmd==='compare-readings'&&a.length===3)return compare(...a)
  if((cmd==='reading'||cmd==='intent')&&a.length===3)return bind(cmd,...a)
  if(cmd==='editorial'&&(a.length===6||a.length===8&&a[6]==='--model')){
    need(/\.mp4$/i.test(a[3]),'Use a browser playable MP4.')
    return prepare(...a.slice(0,6),a[7])
  }
  if(cmd==='decide'&&a.length===2){
    const result=await publish(...a)
    if(result.next==='hold-for-review')process.exitCode=3
    return result.next+' · '+resolve(a[0],'report.html')
  }
  throw new TypeError(editorialUsage)
}
