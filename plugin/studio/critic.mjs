// A viewer supplies the reading. This tool checks one bounded hypothesis
// against an authored word clock. It never infers how someone voted.
import {execFileSync} from 'node:child_process'
import {lstatSync,readFileSync,writeFileSync,mkdirSync,copyFileSync,constants,mkdtempSync,rmSync,chmodSync} from 'node:fs'
import {join,resolve,dirname} from 'node:path'
import {isDeepStrictEqual as equal} from 'node:util'
import {seal,sha,verify,print} from './spot.mjs'
import {printable} from './ink.mjs'
import {impact,revise} from './branch.mjs'
import {screening} from './screening.mjs'

const need=(v,m)=>{if(!v)throw new TypeError(m)}
const text=s=>typeof s==='string'&&s.trim()&&s.length<=12000
const fields=(v,keys)=>keys.split(' ').every(k=>text(v?.[k]))
const small=file=>{
  const st=lstatSync(file)
  need(st.isFile()&&st.size>0&&st.size<=500e6,'Use a regular short film or receipt under 500 MB')
  return readFileSync(file)
}
const json=(root,file)=>JSON.parse(small(join(root,file)))
const digest=file=>sha(small(file))
const run=(cmd,args)=>execFileSync(cmd,['-v','error',...args],{timeout:60000,maxBuffer:4e6,stdio:'pipe'})
const input=file=>['-protocol_whitelist','file','-f','mov','-i',resolve(file)]
// A visual study may be silent or have one audio track. The existing blind
// screening routes still require their explicitly requested sound condition.
export const inspectStudy=file=>inspect(file,undefined)
function inspect(file,silent){
  const hash=digest(file)
  const {streams}=JSON.parse(run('ffprobe',[...input(file),'-show_entries',
    'stream=codec_type,codec_name,width,height,start_time,r_frame_rate,avg_frame_rate,nb_frames,duration:stream_side_data=rotation','-of','json']))
  const videos=streams.filter(v=>v.codec_type==='video')
  if(silent===undefined){
    need(!videos[0]?.side_data_list?.some(s=>s.rotation),'Use an upright study without rotation metadata')
    silent=streams.length===1
  }
  need(videos.length===1&&streams.length===(silent?1:2)&&streams.filter(v=>v.codec_type==='audio').length===(silent?0:1),
    'Use one video and the requested sound condition')
  const v=videos[0],frames=Number(v.nb_frames),rate=v.avg_frame_rate.split('/').map(Number)
  need(v.codec_name==='h264'&&Number(v.start_time)===0&&Number.isSafeInteger(frames)&&frames>0&&frames<=7200&&
    rate[1]===1&&rate[0]>=12&&rate[0]<=60&&v.r_frame_rate===v.avg_frame_rate&&
    Math.abs(Number(v.duration)*rate[0]-frames)<.01,'Use a short constant whole fps H.264 viewing copy')
  const packets=run('ffmpeg',['-nostdin','-xerror',...input(file),'-map','0:v:0','-c','copy','-f','framehash','-'])
  need(packets.toString().split('\n').filter(s=>s.startsWith('0,')).length===frames,'Missing movie packets')
  return {hash,format:{frames,rate,width:v.width,height:v.height},pictures:sha(packets)}
}
export function silentCopy(movie,out){
  const original=inspect(movie,false)
  const tmp=mkdtempSync(join(dirname(resolve(out)),'.muted-')),film=join(tmp,'silent.mp4')
  try{
    run('ffmpeg',['-nostdin','-xerror','-n',...input(movie),'-map','0:v:0','-map_metadata','-1',
      '-map_chapters','-1','-c','copy','-f','mp4',film])
    const copy=inspect(film,true)
    need(original.pictures===copy.pictures,'Presentation clock changed')
    chmodSync(film,0o600)
    copyFileSync(film,out,constants.COPYFILE_EXCL)
    return copy.hash
  }finally{rmSync(tmp,{recursive:true,force:true})}
}
export function firstRead(movie,muted,reading){
  need(['agent','person','builder'].includes(reading?.viewer)&&fields(reading,'method silent'),'Save the first account and method')
  const silent=inspect(muted,true),full=inspect(movie,false)
  need(silent.pictures===full.pictures&&equal(silent.format,full.format),'Different silent picture or clock')
  return seal({schema:1,kind:'silent-account',movie:full.hash,silent:silent.hash,pictures:full.pictures,
    format:full.format,viewer:reading.viewer,method:reading.method,account:reading.silent})
}

// Opt in only after the viewer independently reports an inverted instruction.
// Reject extra clauses, unclear qualifiers and unaligned objects rather than
// rewriting a quotation, an example or a paraphrase by keyword alone.
export function restoreInstruction(scene,frame){
  const shot=scene.shots.find(s=>s.span[0]<=frame&&frame<s.span[1])
  if(!shot||shot.tag)return null
  const [start,end]=shot.span
  const words=scene.words.filter(w=>w.f>=start&&w.f<end)
  const phrase=words.map(w=>w.text.toUpperCase().replaceAll('’',"'")).join(' ').replace(/[.?!]$/,'')
  const parts=/^(DON'T|DO NOT|NEVER) ([A-Z]+) ([A-Z0-9 ]+)$/.exec(phrase)
  if(!parts||/\b(OR|AND|BUT|JUST|ONLY|IF|UNLESS|NEVER|NO|NOT|ALWAYS|EVER)\b/.test(parts[3]))return null
  const [,prefix,verb,object]=parts,[from,copy]=shot.lines
  if(![verb,verb+' THIS'].includes(from)||object!==copy||/^(DO|NOT|JUST|ONLY|ALWAYS|EVER|NEVER)$/.test(verb))return null
  const to=(prefix==='NEVER'?'NEVER ':'DO NOT ')+verb
  if(!printable(to))return null
  return {span:shot.span,words,edit:{shot:shot.id,field:'headline',from,to}}
}

export function remedy(root,first,review){
  verify(first,'silent-account')
  const delivery=json(root,'delivery.json'),plan=json(root,'plan.json')
  verify(delivery,'drawing');verify(plan,'passage')
  need(first.movie===delivery.outputs['review.mp4']&&delivery.planHash===plan.hash&&
    digest(join(root,'review.mp4'))===first.movie,'Changed delivery or first account')
  need(review?.first===first.hash&&fields(review,'method heard takeaway uncertainty craft weakest prediction')&&
    Number.isSafeInteger(review.frame)&&review.frame>=0&&review.frame<first.format.frames&&
    ['reversed-instruction','taste','unclear','other'].includes(review.finding)&&
    Object.keys(review).every(k=>'first method heard takeaway uncertainty craft weakest prediction frame finding'.split(' ').includes(k)),
    'Record a linked full review, one observed frame, diagnosis and prediction without replacement text')
  const basis={schema:1,kind:'critic-trial',first,review,parent:delivery.hash,approval:null}
  const match=review.finding==='reversed-instruction'&&restoreInstruction(plan.scene,review.frame)
  if(!match)return seal({...basis,state:'abstain',reason:'No unique supported reversal. Keep the parent and review manually.'})
  const [a,b]=match.span,n=first.format.frames
  const change=impact(root,root,{schema:1,branch:'restore-instruction',base:delivery.hash,observed:delivery.hash,
    locks:[[0,a],[b,n]].filter(([l,r])=>l<r),edits:[match.edit],intent:'Test whether the first reading preserves the spoken instruction.'})
  const d=change.delta
  need(change.state==='ready'&&d.picture.length&&!d.cues.length&&!d.sound.length&&!d.stems.length&&
    equal(d.layers,[match.edit.shot]),'A correction must change one card without changing sound or cues')
  return seal({...basis,state:'proposed',match,change})
}
export function repair(root,trial,folder,inspectOnly=false){
  verify(trial,'critic-trial')
  need(trial.state==='proposed'&&equal(trial,remedy(root,trial.first,trial.review)),'Inspect the original diagnosis before repairing')
  const branch=revise(root,root,trial.change,folder,inspectOnly)
  if(branch.state!=='verified')return branch
  const {scene}=json(join(folder,'movie'),'plan.json'),{edit}=trial.match
  const card=scene.shots.find(s=>s.id===edit.shot)
  need(card.lines[0]===edit.to&&!restoreInstruction(scene,trial.review.frame)&&
    branch.receipt.review===digest(branch.file),'Recheck the delivered instruction and original frame')
  return seal({schema:1,kind:'critic-recheck',trial:trial.hash,state:'blind-comparison',branch,
    span:card.span,lines:card.lines,test:trial.review.prediction,approval:null})
}

// Reuse the production screening player. Keep the file key, job names,
// predictions and the source copies outside the visitor's folder.
export function compareCuts(pairs,dir){
  need(Array.isArray(pairs)&&pairs.length>0&&pairs.length<=10,'Supply one to ten pairs')
  mkdirSync(dir,{mode:0o700})
  const records=[],cuts=pairs.map(({original,revision,question},i)=>{
    const a=inspect(original,false),b=inspect(revision,false)
    need(fields({question},'question')&&equal(a.format,b.format)&&a.hash!==b.hash,'Compare two distinct matched cuts and state the question')
    const id='pair-'+(i+1)
    records.push({id,original:a.hash,revision:b.hash,question})
    function stage(file,which){
      const at=join(dir,id+'-'+which)
      mkdirSync(at,{mode:0o700})
      const movie=join(at,'film.mp4')
      copyFileSync(file,movie,constants.COPYFILE_EXCL)
      return {id,format:a.format,audio:movie}
    }
    return {original:stage(original,'original'),revision:stage(revision,'revision')}
  })
  screening(dir,cuts,sha(JSON.stringify(records)))
  const key=json(dir,'key.json')
  const receipt=seal({schema:1,kind:'blind-cuts',records,key})
  verifyCuts(dir,receipt)
  writeFileSync(join(dir,'receipt.json'),print(receipt),{flag:'wx',mode:0o600})
  return key.ballot
}
function verifyCuts(dir,receipt){
  verify(receipt,'blind-cuts')
  need(equal(receipt.key,json(dir,'key.json')),'Different screening key')
  receipt.records.forEach((pair,i)=>{
    for(const side of ['a','b']){
      const choice=receipt.key.key[i][side]
      need(pair[choice]===digest(join(dir,'blind','study-'+(i+1)+'-'+side+'.mp4')),'A viewing copy changed')
    }
  })
}
export function resolveCuts(dir,answers){
  const receipt=json(dir,'receipt.json')
  verifyCuts(dir,receipt)
  const {key,records}=receipt
  need(answers?.ballot===key.ballot&&Array.isArray(answers.votes)&&answers.votes.length===records.length&&
    ['agent','person'].includes(answers.viewer)&&fields(answers,'method'),'Supply this independent screening, viewer and method')
  const results=records.map(({id,question},i)=>{
    const answer=answers.votes[i]
    need(answer?.id===id&&fields(answer,'a b reason')&&['a','b','tie','neither','unsure'].includes(answer.pick)&&
      ['a','b'].every(k=>['understood','uncertain','misread','unjudged'].includes(answer.reading?.[k])),
      'Keep both first accounts, comprehension and a separate blind pick for each pair in order')
    if(Object.hasOwn(answer,'vote'))need(({A:'a',B:'b',Even:'tie',Unsure:'unsure'})[answer.vote]===answer.pick,
      'The recorded screening vote disagrees with the pick')
    const choice=key.key[i][answer.pick]??answer.pick
    const recommend=choice==='revision'&&answer.reading[answer.pick]==='understood'
    return {id,question,choice,answer,next:recommend?'creator-review':'keep-original'}
  })
  return seal({schema:1,kind:'critic-choice',screening:receipt.hash,viewer:answers.viewer,method:answers.method,
    results,approval:null})
}
