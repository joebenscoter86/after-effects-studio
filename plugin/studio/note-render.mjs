// Hosts interpret intent. This module accepts only bounded picture operations,
// never a script, filter expression, filename or approval from a review note.
import {join,dirname,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {lstatSync,copyFileSync,constants,chmodSync} from 'node:fs'
import {isDeepStrictEqual} from 'node:util'
import {seal,verify,sha} from './spot.mjs'
import {json,save,movie,folder,need,int,text,openCut,bindNotes,probe} from './notebook.mjs'
import {notePage} from './note-page.mjs'
import {versionPage} from './note-versions.mjs'

const overlap=(a,b,x,y)=>a<y&&b>x
const touches=(s,r)=>overlap(s.start,s.end,r.start,r.end)&&[0,1].every(i=>
  overlap(s.rect[i],s.rect[i]+s.rect[i+2],r.rect[i],r.rect[i]+r.rect[i+2]))
const normalize=(rect,c)=>[rect[0]/c.width,rect[1]/c.height,(rect[0]+rect[2])/c.width,(rect[1]+rect[3])/c.height]
function blocked(move,n,c){
  if(!overlap(move.start,move.end,n.f,n.end))return false
  if(!n.box)return true
  const d=normalize(move.rect,c)
  return overlap(d[0],d[2],n.box[0],n.box[2])&&overlap(d[1],d[3],n.box[1],n.box[3])
}
export function notePlan(c,d,request) {
  verify(d,'directions')
  need(isDeepStrictEqual(bindNotes(c,d),d),'Return to the reviewed notes')
  const changes=request.changes
  need(text(request.version,64)&&Array.isArray(changes)&&changes.length>0&&changes.length<=32,'Name the revision and specify its changes')
  const used=new Set(),spans=[],locks=d.notes.filter(n=>n.mode==='keep')
  const result=changes.map(change=>{
    const {id,label,detail,moves}=change
    const note=d.notes.find(n=>n.id===id)
    need(note&&note.mode!=='keep'&&!used.has(id),'Unknown, protected or duplicate note')
    used.add(id)
    need(!change.question&&text(label)&&text(detail,1200)&&Array.isArray(moves)&&moves.length,'Clarify this note before rendering')
    const layers=moves.map(m=>{
      const {start,end,rect}=m
      need(int(start)&&int(end)&&start<end&&end<=c.frames,'Change exceeds the original time available')
      need(Array.isArray(rect)&&rect.length===4&&rect.every(n=>int(n)&&!(n%2))&&rect[2]>0&&rect[3]>0&&
        rect[0]+rect[2]<=c.width&&rect[1]+rect[3]<=c.height,'Use an even pixel rectangle within the picture')
      const part={start,end,rect}
      if(m.plate!==undefined){
        need(typeof m.plate==='string'&&/^[a-f0-9]{64}$/.test(m.plate)&&m.from===undefined&&m.count===undefined,'Supply a single plate digest')
        part.plate=m.plate
      }else{
        need(int(m.from)&&int(m.count)&&m.count>0&&m.count<=end-start&&m.from+m.count<=c.frames,'Unknown source or insufficient handles')
        part.from=m.from
        part.count=m.count
      }
      need(!locks.some(n=>blocked(part,n,c)),'Protected moment. Resolve the conflict with the editor.')
      need(!spans.some(s=>touches(s,part)),'Overlapping changes. Clarify the affected region first.')
      spans.push(part)
      return part
    })
    need(note.mode==='film'||layers.some(p=>blocked(p,note,c)),'Change misses the marked moment')
    const cues=change.cues??[]
    need(Array.isArray(cues)&&cues.length<=90&&cues.every((k,i)=>text(k.label)&&int(k.f)&&
      layers.some(m=>m.start<=k.f&&k.f<m.end)&&(!i||k.f>cues[i-1].f)),'Check change cue frames')
    return {id,label,detail,moves:layers,cues:cues.map(({f,label})=>({f,label}))}
  })
  need(spans.length<=32,'Break this pass into smaller reviews')
  return seal({schema:1,kind:'note-plan',cut:c.hash,directions:d,version:request.version,changes:result,
    pending:d.notes.filter(n=>!used.has(n.id)&&n.mode!=='keep').map(n=>n.id)})
}
function plate(dir,m,c){
  const root=join(dir,'media')
  need(lstatSync(root).isDirectory(),'Missing plate folder')
  const p=join(root,m.plate+'.mp4')
  need(movie(p)===m.plate,'Changed picture plate')
  const tracks=JSON.parse(execFileSync('ffprobe',['-v','error','-protocol_whitelist','file','-show_streams','-of','json','-i',p])).streams
  const s=tracks[0]
  need(tracks.length===1&&s.codec_name==='h264'&&s.pix_fmt==='yuv420p'&&s.width===m.rect[2]&&s.height===m.rect[3]&&
    s.avg_frame_rate===c.fps+'/1'&&s.r_frame_rate===s.avg_frame_rate&&+s.nb_frames===m.end-m.start,'Plate does not match the intended region and cadence')
  return p
}
const ff=args=>execFileSync('ffmpeg',['-v','error','-nostdin','-xerror','-n',...args],{maxBuffer:128e6})
const input=p=>['-threads','2','-protocol_whitelist','file','-i',p]
const sound=p=>sha(ff([...input(p),'-map','0:a:0','-c','copy','-f','adts','pipe:1']))
function perFrame(file,mask){
  return ff([...input(file),'-map','0:v:0','-vf',mask,'-fps_mode','passthrough','-f','framemd5','pipe:1'])
    .toString().split('\n').filter(x=>/^\d/.test(x)).map(x=>x.split(',').at(-1).trim())
}
function render(root,dir,c,plan,out){
  const start=Date.now()
  verify(plan,'note-plan')
  need(isDeepStrictEqual(plan,notePlan(c,plan.directions,plan)),'Plan no longer matches the cut')
  const moves=plan.changes.flatMap(n=>n.moves)
  const base=resolve(root,'cut.mp4')
  const args=['-filter_complex_threads','2',...input(base)]
  const chain=['[0:v]settb=1/'+c.fps+',setpts=N[base0]']
  const masks=[]
  const assets=[]
  moves.forEach((m,i)=>{
    const [x,y,w,h]=m.rect
    const n=i+1
    const p=m.plate?plate(dir,m,c):base
    if(m.plate)assets.push([p,m.plate])
    if(!m.plate)args.push('-ss',(m.from/c.fps).toFixed(8))
    args.push(...input(p))
    const length=m.end-m.start
    const extract=m.plate?'':',crop='+[w,h,x,y].join(':')+',tpad=stop_mode=clone:stop='+(length-m.count)
    chain.push('['+n+':v]trim=end_frame='+(m.count??length)+extract+',settb=1/'+c.fps+',setpts=N+'+m.start+'[p'+i+']')
    const when=":enable='between(n,"+m.start+','+(m.end-1)+")'"
    chain.push('[base'+i+'][p'+i+']overlay=x='+x+':y='+y+':eof_action=pass'+when+'[base'+n+']')
    masks.push('drawbox=x='+x+':y='+y+':w='+w+':h='+h+':color=black:t=fill'+when)
  })
  const mask=masks.join(',')
  // Hash every protected pixel on the actual composited master just before compression.
  chain.push('[base'+moves.length+']split=2[master][audit]','[audit]'+mask+'[protected]')
  folder(out)
  const before=join(out,'before.mp4'),after=join(out,'cut.mp4')
  copyFileSync(base,before,constants.COPYFILE_EXCL|constants.COPYFILE_FICLONE)
  chmodSync(before,0o600)
  if(assets.length){
    const media=join(out,'media')
    folder(media)
    for(const [digest,path] of new Map(assets.map(([p,h])=>[h,p]))){
      const platePath=join(media,digest+'.mp4')
      copyFileSync(path,platePath,constants.COPYFILE_EXCL|constants.COPYFILE_FICLONE)
      chmodSync(platePath,0o600)
      need(movie(platePath)===digest,'Changed during copy')
    }
  }
  save(join(out,'plan.json'),plan)
  const hashes=ff([...args,'-filter_complex',chain.join(';'),'-map','[master]','-map','0:a:0',
    '-c:v','libx264','-crf','13','-preset','veryfast','-threads:v','3','-g',String(c.fps*2),
    '-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart','-movie_timescale','48000',after,
    '-map','[protected]','-fps_mode','passthrough','-f','framemd5','pipe:1']).toString()
    .split('\n').filter(x=>/^\d/.test(x)).map(x=>x.split(',').at(-1).trim())
  chmodSync(after,0o600)
  const size=probe(after,c)
  need(size.width===c.width&&size.height===c.height,'Changed output size')
  need(movie(before)===c.movie&&movie(base)===c.movie&&assets.every(([p,h])=>movie(p)===h),'Source changed during render')
  need(hashes.length===c.frames&&isDeepStrictEqual(hashes,perFrame(before,mask)),'Protected master changed')
  const audio=sound(before)
  need(sound(after)===audio,'Audio changed')
  const cut={...c,version:plan.version,movie:movie(after)}
  delete cut.hash
  const now=seal(cut)
  const record=seal({schema:1,kind:'note-result',plan:plan.hash,parent:c.hash,child:now.hash,
    movie:now.movie,protectedFrames:hashes.length,protected:sha(hashes.join('')),audio,ms:Date.now()-start})
  save(join(out,'cut.json'),now)
  save(join(out,'index.html'),notePage(now))
  save(join(out,'compare.html'),versionPage(c,plan,record))
  save(join(out,'result.json'),record)
  return record.hash
}
export function choosePlan(c,plan,choices){
  verify(plan,'note-plan')
  need(plan.cut===c.hash&&choices?.plan===plan.hash&&Array.isArray(choices.picks)&&choices.picks.length===plan.changes.length,'Wrong revision or missing choices')
  const keep=[],refine=[]
  for(const change of plan.changes){
    const pick=choices.picks.find(p=>p.id===change.id)
    need(pick&&['keep','undo','refine'].includes(pick.action),'Decide each note separately')
    if(pick.action==='keep')keep.push(change)
    if(pick.action==='refine'){
      need(text(pick.body,1800),'Describe the refinement')
      refine.push({id:pick.id,body:pick.body})
    }
  }
  const selection=keep.length?notePlan(c,plan.directions,{version:plan.version,changes:keep}):null
  return {selection,refine,restore:!keep.length}
}
export function runNotes(op,a){
  const [root,path,file,output]=a,c=openCut(root)
  if(op==='plan'&&a.length===4){
    const plan=notePlan(c,json(path),json(file))
    save(output,plan)
    return plan.hash
  }
  if(op==='render'&&a.length===3)return render(root,dirname(resolve(path)),c,json(path),file)
  if(op==='choose'&&a.length===4){
    const result=choosePlan(c,json(path),json(file))
    save(output,result.selection??{restore:c.hash})
    return JSON.stringify({restore:result.restore,refine:result.refine})
  }
  throw Error('Check notes arguments')
}
