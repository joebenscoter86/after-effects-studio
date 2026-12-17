// Inspect brief stalls on the source before a moving overlay can mask them.
// Two to five quiet deltas between strong changes warrant a closer look.
// A legitimate stop or deliberate step animation may also trigger a note.
import {execFileSync} from 'node:child_process'
import {lstatSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {sha,seal} from './spot.mjs'

export function stalls(values){
  const spans=[]
  for(let i=1;i<values.length;i++){
    if(values[i]<60)continue
    let j=i+1
    while(j<values.length&&values[j]<=8&&j-i<=6)j++
    if(j-i>=3&&j-i<=6&&values[j]>=60)spans.push([i,j])
  }
  return spans
}

// A departing card can uncover the end of the set for only a few frames.
// Report a temporary flat dark strip at the perimeter, ignoring constant bars,
// all-dark frames and fades. This is a viewing cue, never a rejection.
const width=108,height=192
export function edgeHolds(pictures){
  const found=[],size=width*height
  if(pictures.length%size)throw Error('Supply complete 108 by 192 luma frames')
  for(const [edge,start,across,step,span,depth] of [
    ['top',0,1,width,width,height],['bottom',size-width,1,-width,width,height],
    ['left',0,width,1,height,width],['right',width-1,width,-1,height,width]
  ]){
    const track=[]
    for(let f=0;f<pictures.length;f+=size){
      const base=pictures[f+start+across*Math.floor(span/2)]
      let n=0
      if(base<=28){
        lines:for(;n<depth;n++){
          let misses=0
          const row=f+start+n*step
          for(let i=0;i<span;i++){
            if(Math.abs(pictures[row+i*across]-base)>3&&++misses>span*.015)break lines
          }
        }
      }
      track.push(n/depth)
    }
    for(let i=0;i<track.length;){
      if(track[i]<.10){i++;continue}
      const begin=i
      let peak=i
      do{if(track[i]>track[peak])peak=i;i++}while(track[i]>=.10)
      if(begin>0&&i<track.length&&i-begin>=2&&track[peak]>=.15&&track[peak]<.6)
        found.push({edge,span:[begin,i],peak,fraction:+track[peak].toFixed(3)})
    }
  }
  return found
}

export function cadence(file,frames){
  const stat=lstatSync(file)
  if(!stat.isFile()||stat.size>500e6||!Number.isSafeInteger(frames)||frames<1||frames>1800)
    throw Error('Supply a short local recording and its frame count')
  const source=sha(readFileSync(file))
  const size=width*height
  const pictures=execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-protocol_whitelist','file',
    '-f','mov','-i',resolve(file),'-map','0:v:0','-an','-vf','scale=108:192:flags=area,format=gray',
    '-frames:v',String(frames+1),'-fps_mode','passthrough','-f','rawvideo','-'],{
    maxBuffer:(frames+1)*size,timeout:60000,stdio:['ignore','pipe','pipe']})
  if(pictures.length!==frames*size||sha(readFileSync(file))!==source)throw Error('Source count or content changed')
  const values=[0]
  for(let p=size;p<pictures.length;p+=size){
    let delta=0
    for(let i=p;i<p+size;i++)delta+=Math.max(0,Math.abs(pictures[i]-pictures[i-size])-5)
    values.push(Math.round(delta*1000/size))
  }
  return seal({schema:1,kind:'source-cadence',source,frames,values,inspect:stalls(values),edges:edgeHolds(pictures),
    limits:'Short quiet intervals and temporary dark edges on reduced luma. Check masks and deliberate bars. Check the actual movement. No interpolation or timing changes.'})
}
