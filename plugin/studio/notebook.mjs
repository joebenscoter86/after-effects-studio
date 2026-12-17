import {readFileSync,writeFileSync,lstatSync,mkdirSync,copyFileSync,chmodSync,constants} from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {seal,sha,verify,print} from './spot.mjs'
import {notePage} from './note-page.mjs'

export const need=(v,m)=>{if(!v)throw new TypeError(m)}
export const int=n=>Number.isSafeInteger(n)&&n>=0
export const text=(s,n=180)=>typeof s==='string'&&!!s.trim()&&s.length<=n&&!/[\u0000-\u0008\u000b-\u001f]/.test(s)
export const save=(path,x)=>writeFileSync(path,typeof x==='string'?x:print(x),{flag:'wx',mode:0o600})
function regular(p,size) {
  const s=lstatSync(p)
  need(s.isFile()&&s.size>0&&s.size<=size,'Expected a bounded local file')
}
export function json(p){regular(p,4e6);return JSON.parse(readFileSync(p,'utf8'))}
export function movie(p) {regular(p,1e9);return sha(readFileSync(p))}
export function folder(p){mkdirSync(p,{mode:0o700})}
export function checkMap(m){
  need(m&&text(m.title)&&text(m.version,64)&&int(m.frames)&&m.frames>0&&m.frames<=30000&&
    int(m.fps)&&m.fps>=1&&m.fps<=60&&Array.isArray(m.beats)&&m.beats.length>0&&m.beats.length<=600&&
    Array.isArray(m.words)&&m.words.length<=20000,'Describe the film, integer frame rate, beats and transcript')
  for(const [i,b] of m.beats.entries())
    need(text(b.label)&&int(b.f)&&b.f<m.frames&&(i?b.f>m.beats[i-1].f:b.f===0),'Check beat labels and increasing start frames')
  for(const [i,w] of m.words.entries())
    need(text(w.w)&&int(w.f)&&w.f<m.frames&&(!i||w.f>=m.words[i-1].f),'Check word order and frames')
  return m
}
export function probe(file,m){
  const list=JSON.parse(execFileSync('ffprobe',['-v','error','-protocol_whitelist','file','-show_streams','-of','json','-i',file])).streams
  const v=list.find(x=>x.codec_type==='video'),a=list.find(x=>x.codec_type==='audio')
  need(list.length===2&&a?.codec_name==='aac'&&v?.codec_name==='h264'&&v.pix_fmt==='yuv420p'&&
    v.avg_frame_rate===m.fps+'/1'&&v.r_frame_rate===v.avg_frame_rate&&Number(v.nb_frames)===m.frames&&
    v.width*v.height<=4096*2160&&Math.abs(Number(v.start_time))<.001&&Math.abs(Number(a.start_time))<.001&&
    Math.abs(Number(a.duration)-m.frames/m.fps)<.051,'Use a matching constant-rate H.264 and AAC review MP4 starting at zero')
  return {width:v.width,height:v.height}
}
export function openCut(dir){
  need(lstatSync(dir).isDirectory(),'Expected a review folder')
  const cut=json(join(dir,'cut.json'))
  verify(cut,'notebook')
  checkMap(cut)
  need(movie(join(dir,'cut.mp4'))===cut.movie,'Stale movie. Open the bound cut.')
  return cut
}
export function waveform(file){
  const pcm=execFileSync('ffmpeg',['-nostdin','-v','error','-protocol_whitelist','file','-i',file,'-vn','-ac','1','-ar','8000','-f','s16le','-'],{maxBuffer:64e6})
  return Array.from({length:220},(_,i)=>{
    let top=0
    for(let j=Math.floor(i*pcm.length/440);j<Math.floor((i+1)*pcm.length/440);j++)top=Math.max(top,Math.abs(pcm.readInt16LE(j*2)))
    return Math.round(100*Math.sqrt(top/32768))
  })
}
export function createRoom(file,m,dir){
  checkMap(m)
  const digest=movie(file)
  folder(dir)
  const path=join(dir,'cut.mp4')
  copyFileSync(file,path,constants.COPYFILE_EXCL|constants.COPYFILE_FICLONE)
  chmodSync(path,0o600)
  need(movie(path)===digest,'Source changed during copy')
  const cut=seal({schema:1,kind:'notebook',title:m.title,version:m.version,frames:m.frames,fps:m.fps,
    beats:m.beats.map(({f,label})=>({f,label})),words:m.words.map(({w,f})=>({w,f})),
    ...probe(path,m),movie:digest,peaks:waveform(path)})
  save(join(dir,'cut.json'),cut)
  save(join(dir,'index.html'),notePage(cut))
  return cut.hash
}
export function bindNotes(cut,packet){
  verify(cut,'notebook')
  need(packet?.cut===cut.hash,'Stale notes. Return to the reviewed cut.')
  need(Array.isArray(packet.notes)&&packet.notes.length>0&&packet.notes.length<=120,'Supply 1–120 notes')
  const ids=new Set()
  const notes=packet.notes.map(n=>{
    const {id,f,end,box,body,mode}=n
    need(int(id)&&id>0&&!ids.has(id)&&text(body,1800)&&['edit','keep','film'].includes(mode),'Check note IDs, text and type')
    ids.add(id)
    need(int(f)&&int(end)&&f<end&&end<=cut.frames,'Invalid note range')
    need(box===null||(Array.isArray(box)&&box.length===4&&box.every(x=>Number.isFinite(x)&&x>=0&&x<=1)&&
      box[0]<box[2]&&box[1]<box[3]&&mode!=='film'),'Invalid picture mark')
    const beat=cut.beats.findLastIndex(x=>x.f<=f)
    const word=cut.words.findLastIndex(x=>x.f<=f)
    const phrase=cut.words.slice(Math.max(0,word-4),word+6).map(x=>x.w).join(' ')
    return {id,f,end,box,body,mode,beat:cut.beats[beat].label,word,phrase}
  })
  return seal({schema:1,kind:'directions',cut:cut.hash,notes})
}
export async function notebook([op,...args]){
  const [first,second,third]=args
  if(op==='open'&&args.length===3)return createRoom(first,json(second),third)
  if(op==='check'&&args.length===3){
    const result=bindNotes(openCut(first),json(second))
    save(third,result)
    return result.hash
  }
  if(['plan','render','choose'].includes(op))return (await import('./note-render.mjs')).runNotes(op,args)
  const help='notes open film.mp4 map.json new-folder | check folder notes.json new.json | plan folder directions.json edits.json new.json | render folder plan.json new-folder | choose folder plan.json picks.json new.json'
  if(op==='--help')return help
  throw Error(help)
}
