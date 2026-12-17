// One clock for the performance, the sketches and the edit. Keep transcript
// order even when a forced aligner puts adjacent syllables on the same frame.
import {createHash} from 'node:crypto'
import {createReadStream} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {lstat,readFile,mkdtemp,rm} from 'node:fs/promises'
import {promisify} from 'node:util'
import {execFile} from 'node:child_process'
import {format as videoFormat} from './portrait.mjs'
import {writePcm16} from './wav.mjs'

const run=promisify(execFile)
const hz=48000
const need=(ok,reason)=>{if(!ok) throw new TypeError(reason)}
export const sha=data=>createHash('sha256').update(data).digest('hex')
export const seal=data=>({...data,hash:sha(JSON.stringify(data))})
export function verify(value,kind) {
  const {hash,...rest}=value??{}
  need(rest.schema===1 && rest.kind===kind && sha(JSON.stringify(rest))===hash,
    'Changed or missing '+kind+'. Return to the original inputs.')
}
export const print=o=>JSON.stringify(o,null,2)+'\n'

function token(row,i,fps,frames) {
  const w=row?.w??row?.word
  const seconds=row?.t0??row?.start
  const f=row?.f??(Number.isFinite(seconds)?Math.round(seconds*fps):null)
  need(typeof w==='string' && w.trim() && !/[\u0000-\u001f]/.test(w) && w.length<=120 &&
    Number.isInteger(f) && f>=0 && f<frames,'Invalid word or onset at index '+i)
  need(seconds===undefined || (Number.isFinite(seconds) && seconds>=0 && Math.abs(seconds*fps-f)<=1.01),
    'Conflicting seconds and frame clock at word '+i)
  const end=row.t1??row.end
  need(end===undefined || (Number.isFinite(end) && end*fps>=f-1 && end*fps<=frames+1),
    'Invalid end at word '+i)
  return {w:w.trim(),f,...(end===undefined?{}:{end:Math.max(f+1,Math.min(frames,Math.ceil(end*fps)))})}
}

// Minimize bad line breaks over the whole passage. Punctuation and breaths
// outweigh width. A one-word phrase is fine if the voice actually holds it.
export function phrases(words,format,breaks=[],keepWithPrevious=[]) {
  const {rate:[n,d],frames}=format, fps=n/d
  need(Array.isArray(breaks) && breaks.every((i,j)=>Number.isInteger(i)&&i>(breaks[j-1]??0)&&
    i<words.length && words[i].f>words[i-1].f),'Breaks need ordered, distinct word starts after word zero.')
  const hard=new Set(breaks), best=[], choice=[]
  need(Array.isArray(keepWithPrevious) && keepWithPrevious.every(i=>Number.isInteger(i) &&
    i>0 && i<words.length && !hard.has(i)),'Use word indices distinct from mandatory breaks.')
  const joined=new Set(keepWithPrevious)
  best[words.length]=0
  for(let i=words.length-1;i>=0;i--){
    best[i]=Infinity
    let text=''
    for(let j=i;j<Math.min(i+12,words.length);j++){
      if (j>i && hard.has(j)) break
      text+=(j>i?' ':'')+words[j].w
      const next=words[j+1], after=next?.f??frames, gap=after-(words[j].end??after)
      if(next && (after<=words[j].f || joined.has(j+1))) continue
      const end=gap>fps*.48 ? words[j].end+Math.round(fps*.18) : after
      const duration=(end-words[i].f)/fps
      const length=[...text].length
      const cost=best[j+1] + 2 + Math.max(0,length-21)**2*.32 + Math.max(0,j-i-4)*5 +
        Math.max(0,.68-duration)**2*45 + Math.max(0,duration-2)**2*4 +
        (j===i && duration<.72 ? 3:0) + (/[.!?…]["’”]?$/.test(text)?-1.8:/[,;:]$/.test(text)?-1:0) +
        (/^(a|an|the|of|to|your|its|my|their|and|for|in|that)$/i.test(words[j].w)?2:0)
      if(cost<best[i]){
        best[i]=cost
        choice[i]={span:[words[i].f,end],words:[i,j+1],text}
      }
      if (gap>fps*.48 || /[.!?…]["’”]?$/.test(text)) break
    }
  }
  const result=[]
  for(let i=0;i<words.length;){
    const p=choice[i]
    need(p,'Cannot group these words. Check timings and phrase constraints at '+i)
    result.push(p)
    i=p.words[1]
  }
  return result
}

export function subtitles(captions,{rate:[n,d]}) {
  function time(f) {
    const ms=Math.round(f*d*1000/n)
    return new Date(ms).toISOString().slice(11,23).replace('.',',')
  }
  return captions.map(({text,span:[a,b]},i)=>[i+1,time(a)+' --> '+time(b),text,''].join('\n')).join('\n')
}

export function spotting({tokens,brief,video,channels,pcm,source,transcription}) {
  const {w:width,h:height,frames:picture}=video
  const rate=video.rate.split('/').map(Number), [n,d]=rate, fps=n/d
  need(fps>=1 && fps<=99 && n<=1000000 && d<=1000000 && picture<=fps*170,
    'Use a short constant-rate take up to 170 seconds.')
  need(typeof brief==='string' && brief.trim() && brief.length<=24000,'Supply a short written brief.')
  need(Array.isArray(tokens) && tokens.length && tokens.length<=3000,'Supply 1 to 3000 timed words.')
  const samples=pcm.length/(channels*2)
  need([1,2].includes(channels) && Number.isInteger(samples) && samples>0,'Missing mono or stereo dialogue.')
  const samplesAt=f=>Math.round(f*d*hz/n)
  need(Math.abs(samples-samplesAt(picture))<=hz*.5,'Audio and video differ by over half a second. Check the edit.')
  // The AAC print can end short. Leave at least two frames after the last
  // decoded sample. No edits, fades or retiming of the spoken performance.
  const frames=Math.max(picture,Math.ceil(samples*n/(d*hz))+2)
  const format={width,height,rate,frames}
  const data=Buffer.alloc(samplesAt(frames)*channels*2)
  pcm.copy(data)
  const voice=writePcm16(new Int16Array(data.buffer,data.byteOffset,data.length/2),hz,channels)
  const words=[], timing=[]
  for(const [i,t] of tokens.entries()){
    const entry=token(t,i,fps,frames), last=words.at(-1)?.f
    need(i===0 || entry.f>=last-1,'Out-of-order time at word '+i+'. Check the transcript against the take.')
    need(entry.f*hz/fps<samples,'Word '+i+' starts after the voice track.')
    if(i && entry.f<=last){
      timing.push({index:i,original:entry.f,shared:last})
      entry.f=last
      if(entry.end!==undefined) entry.end=Math.max(entry.end,last+1)
    }
    words.push(entry)
  }
  const captions=phrases(words,format)
  const score=seal({schema:1,kind:'spot',source,brief:brief.trim(),format,
    dialogue:{sha256:sha(voice),channels,hz,samples,paddedSamples:samplesAt(frames)},
    picture,hold:frames-picture,timing,words,captions,transcription})
  const lines=captions.map(c=>c.span.join('–')+'   '+words.slice(...c.words).map((w,i)=>
    '['+(c.words[0]+i)+'] '+w.w).join(' '))
  return {'voice.wav':voice,'captions.srt':subtitles(captions,format),'spot.json':print(score),
    'script.txt':[score.brief,'',frames+' frames at '+video.rate+'. Hold the last picture for '+score.hold+' extra frames.',
      'Review '+timing.length+' shared word onsets. Each number in brackets is a word index.','',...lines,''].join('\n')}
}

// Local whisper.cpp only. A vocabulary pass is useful for proper names but can
// alter nearby words. Emit both takes and point the editor to the differences.
export function transcript(rows){
  need(Array.isArray(rows),'Missing Whisper word segments.')
  const words=[]
  for(const row of rows){
    const word=row?.text?.trim()
    if(!word)continue
    const {from,to}=row.offsets??{}
    need(Number.isSafeInteger(from)&&from>=0&&Number.isSafeInteger(to)&&to>=from,
      'Expected Whisper word offsets in milliseconds.')
    words.push({word,start:from/1000,end:to/1000})
  }
  need(words.length&&words.length<=3000,'No usable local transcript. Supply checked word timings.')
  return words
}

export function disagreements(a,b,anchor='earliest'){
  // Align word sequences without cascading every difference after an insertion.
  const width=b.length+1, dp=new Uint16Array((a.length+1)*width)
  const norm=v=>v.word.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
  const x=a.map(norm),y=b.map(norm)
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--){
    const k=i*width+j
    dp[k]=x[i]===y[j]?1+dp[k+width+1]:Math.max(dp[k+1],dp[k+width])
  }
  const changes=[]
  let i=0,j=0
  while(i<a.length||j<b.length){
    if(i<a.length&&j<b.length&&x[i]===y[j]){i++;j++;continue}
    const u=i,v=j
    while((i<a.length||j<b.length)&&(i>=a.length||j>=b.length||x[i]!==y[j])){
      const k=i*width+j
      if(i<a.length&&(j>=b.length||dp[k+width]>=dp[k+1]))i++
      else j++
    }
    const onset=Math.min(a[u]?.start??Infinity,b[v]?.start??Infinity)
    changes.push({seconds:anchor==='draft'?(b[v]?.start??b.at(-1)?.start??onset):onset,
      first:a.slice(u,i).map(t=>t.word).join(' '),draft:b.slice(v,j).map(t=>t.word).join(' ')})
  }
  return changes
}

// Whisper may align the end of a sentence to silence beyond the recording.
// Fit only a small final overrun for a draft. Preserve the raw timings for review.
// Never adjust supplied word times, change the recording or lose a token.
export function draftTail(words,seconds,fps){
  const last=words.at(-1)
  const maxStart=(Math.ceil(seconds*fps)-1)/fps
  if(last.end<=seconds && Math.round(last.start*fps)/fps<=maxStart)return {words}
  const index=words.findIndex(w=>w.start>=seconds-2)
  const start=words[index]?.start
  need(last.end-seconds<=1 && start<maxStart && words.slice(index).every(w=>w.start>=start&&w.end<=last.end),
    'Unreliable transcript tail. Check the ending and supply --words.')
  const scale=Math.min(1,(seconds-start)/(last.end-start),(maxStart-start)/(last.start-start||Number.EPSILON))
  const fit=t=>start+(t-start)*scale
  return {words:words.map((w,i)=>i<index?w:{...w,start:fit(w.start),end:fit(w.end)}),
    tail:{index,start,estimatedEnd:last.end,audioEnd:seconds,scale}}
}

export async function transcribe(take,{model,language='auto',terms}){
  need((await lstat(model)).isFile() && /^[a-z]{2,3}$|^auto$/.test(language),
    'Choose a local whisper.cpp model and a language code or auto.')
  need(terms===undefined || (Array.isArray(terms)&&terms.length>0&&terms.length<=32&&
    terms.every(s=>typeof s==='string'&&s.trim()&&s.length<=64&&!/[\u0000-\u001f]/.test(s))),
    'Terms must be a short JSON list of spellings.')
  const dir=await mkdtemp(join(tmpdir(),'studio-voice-'))
  try{
    const wav=join(dir,'voice.wav')
    await run('ffmpeg',['-nostdin','-xerror','-v','error','-protocol_whitelist','file','-f','mov','-i',take,
      '-map','0:a:0','-ar','16000','-ac','1','-c:a','pcm_s16le','-n',wav],{timeout:90000})
    async function pass(name,prompt=[]){
      const dest=join(dir,name)
      try{
        await run('whisper-cli',['-m',model,'-l',language,'-oj','-of',dest,'-f',wav,'-ml','1','-sow',...prompt],
          {timeout:300000,maxBuffer:4000000})
        return transcript(JSON.parse(await readFile(dest+'.json','utf8')).transcription)
      }catch{
        throw new TypeError('Local transcription failed. Check whisper-cli, the model and language, or supply --words.')
      }
    }
    const first=await pass('first')
    const draft=terms?await pass('hinted',['--prompt',terms.join(', ')+'.']):first
    const changes=terms?disagreements(first,draft):[]
    return {draft,first,review:{method:'whisper-cli',language,passes:terms?2:1,changes,approved:false}}
  }finally{
    await rm(dir,{recursive:true,force:true})
  }
}

export async function inspectTake(take){
  need(/\.(mov|mp4)$/i.test(take) && (await lstat(take)).isFile(),'Use a local MOV or MP4 take.')
  const local=['-v','error','-protocol_whitelist','file','-f','mov']
  const probe=await run('ffprobe',[...local,'-show_streams','-of','json',take],{timeout:30000})
  const streams=JSON.parse(probe.stdout).streams
  const video=streams.filter(s=>s.codec_type==='video'),audio=streams.filter(s=>s.codec_type==='audio')
  need(video.length===1 && audio.length===1 && [1,2].includes(audio[0].channels) &&
    [video[0],audio[0]].every(s=>Number(s.start_time)===0),
    'Use a single picture and one mono or stereo dialogue stream, both starting at zero.')
  const spec=videoFormat(video[0]), hash=createHash('sha256')
  const [n,d]=spec.rate.split('/').map(Number)
  need(spec.frames*d<=170*n && n/d<=99,'Use a short constant-rate take up to 170 seconds.')
  // Average and nominal frame rates alone can agree on a variable-rate export.
  const times=await run('ffprobe',[...local,'-select_streams','v:0','-show_entries','packet=pts_time',
    '-of','json',take],{timeout:60000,maxBuffer:4000000})
  const stamps=JSON.parse(times.stdout).packets.map(p=>Number(p.pts_time)).sort((a,b)=>a-b)
  need(stamps.length===spec.frames && stamps.every((v,i)=>Math.abs(v*n/d-i)<.05),
    'Irregular video timestamps. Conform the take and word timings first.')
  for await(const chunk of createReadStream(take)) hash.update(chunk)
  const {stdout:pcm}=await run('ffmpeg',['-nostdin','-xerror',...local,'-i',take,'-map','0:a:0',
    '-ar',String(hz),'-f','s16le','pipe:1'],{encoding:'buffer',timeout:90000,maxBuffer:34000000})
  return {spec,source:hash.digest('hex'),channels:audio[0].channels,pcm}
}

export async function spot(take,words,briefPath,localModel){
  const brief=await readFile(briefPath,'utf8')
  need(brief.trim() && brief.length<=24000,'Supply a short written brief.')
  const {spec,source,channels,pcm}=await inspectTake(take)
  const [n,d]=spec.rate.split('/').map(Number)
  const spoken=localModel && await transcribe(take,localModel)
  const aligned=spoken && draftTail(spoken.draft,pcm.length/(channels*2*hz),n/d)
  if(aligned?.tail)spoken.review.tail=aligned.tail
  const files=spotting({tokens:aligned?.words??words,brief,video:spec,channels,pcm,
    source,transcription:spoken?.review})
  if(spoken){
    files['words.json']=print(aligned.words)
    if(aligned.tail)files['raw-tail-pass.json']=print(spoken.draft)
    files['first-pass.json']=print(spoken.first)
    const notes=spoken.review.changes.map(c=>c.seconds.toFixed(2)+'s   '+(c.first||'–')+'   →   '+(c.draft||'–'))
    if(aligned.tail)notes.unshift('Estimated final timings from word '+aligned.tail.index+' at '+
      aligned.tail.start.toFixed(2)+'s. The model ran past the voice or last onset frame. Listen and correct before use.')
    files['script.txt']=['Automatic transcript. Check wording and accents against the voice.',...notes,'',files['script.txt']].join('\n')
  }
  return files
}
