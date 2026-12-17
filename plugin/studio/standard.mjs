// Private excerpts for the artist. The ballot never sees this folder or these notes.
import {execFileSync} from 'node:child_process'
import {lstatSync,readFileSync,writeFileSync,mkdirSync,chmodSync} from 'node:fs'
import {resolve} from 'node:path'
import {format} from './portrait.mjs'
import {print,seal,sha,verify} from './spot.mjs'

const need=(ok,s)=>{if(!ok)throw new TypeError(s)}
const id=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,59}$/.test(x)
const line=x=>typeof x==='string'&&x.trim()&&x.length<=600&&!/[\x00-\x1f]/.test(x)
const fields=['owner','project','medium','context']
function check(book,job,now){
  need(book?.schema===1&&fields.every(k=>id(book[k])&&book[k]===job[k]),'Use references for this owner, project, medium and context')
  need(typeof book.until==='string'&&Date.parse(book.until)>now,'Renew expired reference permission')
  const clips=book.clips
  need(Array.isArray(clips)&&clips.length>0&&clips.length<=6&&new Set(clips.map(c=>c.id)).size===clips.length,
    'Select one to six distinct excerpts')
  for(const c of clips)need(id(c.id)&&[c.basis,c.observe,c.limit].every(line)&&Array.isArray(c.span)&&c.span.length===2&&
    c.span.every(Number.isSafeInteger)&&c.span[0]>=0&&c.span[0]<c.span[1],'Name the excerpt, frame range, basis, observation and transfer limit')
}
function bytes(file,limit=64000000){
  const f=lstatSync(file)
  need(f.isFile()&&f.size>0&&f.size<=limit,'Use a small regular reference file')
  return readFileSync(file)
}
const call=(cmd,args)=>execFileSync(cmd,['-v','error','-protocol_whitelist','file','-f','mov',...args],
  {stdio:['ignore','pipe','pipe'],timeout:90000,maxBuffer:1000000})
function probe(path){
  return format(JSON.parse(call('ffprobe',['-select_streams','v:0','-show_streams','-of','json',path])).streams[0])
}
export function references(spec,dir,out,now=Date.now()){
  check(spec,spec,now)
  const inputs=spec.clips.map(c=>{
    const path=resolve(dir,c.file)
    need(lstatSync(path).isFile(),'Use a local MOV or MP4')
    const {rate,frames}=probe(path),[n,d]=rate.split('/').map(Number),[start,end]=c.span
    need(end<=frames&&(end-start)*d/n<=15,'Choose up to 15 seconds within the source')
    return {path,rate,start,end,n,d}
  })
  mkdirSync(out,{mode:0o700})
  const clips=inputs.map(({path,rate,start,end,n,d},i)=>{
    const {id,basis,observe,limit,span}=spec.clips[i],dest=resolve(out,id+'.mp4')
    call('ffmpeg',['-nostdin','-xerror','-n','-i',path,'-map','0:v:0','-map','0:a:0?',
      '-map_metadata','-1','-map_chapters','-1','-vf','trim=start_frame='+start+':end_frame='+end+',setpts=PTS-STARTPTS',
      '-af','atrim=start='+start*d/n+':end='+end*d/n+',asetpts=PTS-STARTPTS',
      '-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k',dest])
    chmodSync(dest,0o600)
    const copy=probe(dest)
    need(copy.frames===end-start&&copy.rate===rate,'Check the excerpt clock')
    return {id,basis,observe,limit,span,rate,digest:sha(bytes(dest))}
  })
  const {owner,project,medium,context,until}=spec
  const book=seal({schema:1,kind:'reference-reel',owner,project,medium,context,until,clips})
  writeFileSync(resolve(out,'reel.json'),print(book),{mode:0o600,flag:'wx'})
  return book.hash
}

// Verify the actual artist copies at both handoff and comparison time.
export function openReel(ref,job,dir,now=Date.now(),copyTo){
  need(line(ref?.folder)&&typeof ref.hash==='string','Point to the private reference folder and its hash')
  const root=resolve(dir,ref.folder)
  need(lstatSync(root).isDirectory(),'Select a real reference folder')
  const data=bytes(resolve(root,'reel.json'),64000),book=JSON.parse(data)
  verify(book,'reference-reel')
  need(book.hash===ref.hash,'Recheck the reference version')
  check(book,job,now)
  if(copyTo)mkdirSync(copyTo,{mode:0o700})
  for(const c of book.clips){
    const file=c.id+'.mp4',movie=bytes(resolve(root,file))
    need(sha(movie)===c.digest,'Changed reference movie')
    if(copyTo)writeFileSync(resolve(copyTo,file),movie,{flag:'wx',mode:0o600})
  }
  if(copyTo)writeFileSync(resolve(copyTo,'reel.json'),data,{flag:'wx',mode:0o600})
  return book
}

// The reviewer supplies the judgment. Validate its scope and keep it out of fit.
export function qualify(pair,scope,dir,now){
  const review=pair.review
  need(review?.independent===true&&['original','house'].includes(review.mode),'Get an independent craft review before prediction')
  let book
  if(review.mode==='house'||pair.references!==undefined){
    need(review.mode==='house'&&pair.references?.hash&&review.reel===pair.references.hash,
      'Judge against the same reference reel the artist received')
    book=openReel(pair.references,scope,dir,now)
  }else need(review.reel===undefined,'Supply the reference folder for a house comparison')
  const held=[]
  for(const t of pair.treatments){
    const r=review[t.id]
    need(r&&r.digest===t.digest,'Review the exact export for each side')
    need(['pass','hold'].includes(r.verdict)&&[r.action,r.continuity,r.finish].every(line),
      'Record the action, handoff, finish and decision for each export')
    if(book)need(book.clips.some(c=>c.id===r.example)&&line(r.comparison),'Compare each export with a specific excerpt')
    if(r.verdict==='hold')held.push(t.id)
  }
  need(!held.length,'Hold '+pair.id+' ('+held.sort().join(', ')+'). Rework before inviting a choice.')
  return {mode:review.mode,reel:book?.hash??null,until:book?.until??null,review:sha(JSON.stringify(review))}
}
