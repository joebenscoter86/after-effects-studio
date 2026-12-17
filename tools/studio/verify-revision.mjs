// Internal screenings at 30 fps. Supply two local masters and a JSON contract.
// node tools/studio/verify-revision.mjs original.mov revised.mov locks.json
// {"frames":1800,"original":"...sha256...","picture":[[0,900]],"sound":[[0,1200]]}
// Intervals start at zero and exclude their end. An optional change list demands
// at least one changed frame in EACH named span, e.g. "change":{"sound":[[930,960]]}.
// Compare decoded picture and PCM. Neither a changed pixel nor a pass proves a story.
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {createReadStream,lstatSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const streams=['picture','sound']
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const read=(exe,args)=>execFileSync(exe,args,{timeout:180000,maxBuffer:4e6,encoding:'utf8'})
async function digest(path){
  const d=createHash('sha256')
  for await(const part of createReadStream(path)) d.update(part)
  return d.digest('hex')
}
function validate(plan){
  assert(Number.isSafeInteger(plan.frames)&&plan.frames>0&&plan.frames<=7200,'Expected 1 to 7200 frames')
  assert.match(plan.original,/^[0-9a-f]{64}$/)
  assert(Object.keys(plan).every(k=>['frames','original','change',...streams].includes(k)),'Unknown contract key')
  if(plan.change!==undefined){
    assert(plan.change&&Object.keys(plan.change).length&&Object.keys(plan.change).every(k=>streams.includes(k)),'Unknown change key')
  }
  for(const key of streams){
    for(const intervals of [plan[key],plan.change?.[key]??[]]){
      assert(Array.isArray(intervals),'Supply locks for both picture and sound')
      let end=0
      for(const s of intervals){
        assert(Array.isArray(s)&&s.length===2&&s.every(Number.isSafeInteger)&&end<=s[0]&&s[0]<s[1]&&s[1]<=plan.frames,'Expected sorted, disjoint, in-range spans')
        end=s[1]
      }
    }
    assert(plan[key].length,'Expected a protected interval for each stream')
    for(const [a,b] of plan.change?.[key]??[]){
      assert(plan[key].every(([c,d])=>b<=c||a>=d),'A required change overlaps a lock')
    }
  }
}
function spans(indices){
  const ranges=[]
  for(const n of indices){
    if(ranges.at(-1)?.[1]===n)ranges.at(-1)[1]++
    else ranges.push([n,n+1])
  }
  return ranges
}
function inspect(path,count){
  const input=['-v','error','-protocol_whitelist','file','-f','mov','-i',resolve(path)]
  const entries='stream=index,codec_type,codec_name,sample_rate,channels,channel_layout,width,height,pix_fmt,color_space,color_range,color_transfer,color_primaries,sample_aspect_ratio,start_pts,avg_frame_rate,duration:stream_side_data=rotation:packet=stream_index,pts_time,duration_time'
  const {streams:src,packets}=JSON.parse(read('ffprobe',[...input,'-of','json','-show_entries',entries]))
  const v=src.find(s=>s.codec_type==='video'),a=src.find(s=>s.codec_type==='audio')
  assert(src.length===2&&v&&a&&v.avg_frame_rate==='30/1'&&a.sample_rate==='48000'&&
    [1,2].includes(a.channels)&&/^pcm_s(16|24|32)(le|be)$/.test(a.codec_name),'Use a 30 fps master with 48 kHz integer PCM')
  assert(!v.side_data_list?.some(d=>d.rotation),'Use upright masters')
  for(const s of [v,a]){
    assert(s.start_pts===0&&Math.abs(+s.duration-count/30)<.000002,'Wrong origin or duration')
    const rows=packets.filter(p=>p.stream_index===s.index).sort((x,y)=>+x.pts_time- +y.pts_time)
    let next=0
    for(const p of rows){
      assert(Math.abs(+p.pts_time-next)<.000002&&+p.duration_time>0,'Gap or overlap in presentation clock')
      if(s===v)assert(Math.abs(+p.duration_time-1/30)<.000002,'Irregular frame duration')
      next=+p.pts_time+ +p.duration_time
    }
    assert(Math.abs(next-count/30)<.000002,'Incomplete clock')
  }
  const data=read('ffmpeg',['-nostdin','-xerror','-noautorotate',...input,'-map','0:v:0','-map','0:a:0',
    '-fps_mode:v','passthrough','-c:v','rawvideo','-pix_fmt','+'+v.pix_fmt,'-c:a','pcm_s32le',
    '-af','asetnsamples=n=1600:p=0','-f','framehash','-hash','sha256','-'])
  const rows={picture:[],sound:[]}
  for(const line of data.split('\n')){
    if(!line||line.startsWith('#'))continue
    const [track,,pts,duration,size,d]=line.split(',').map(s=>s.trim())
    const list=rows[streams[+track]],step=track==='0'?1:1600
    assert(list&&+pts===list.length*step&&+duration===step,'Missing or shifted decoded samples')
    if(track==='1')assert.equal(+size,step*4*a.channels)
    assert.match(d,/^[0-9a-f]{64}$/)
    list.push(d)
  }
  for(const k of streams)assert.equal(rows[k].length,count)
  const {index,codec_name,...format}=v
  return {format:{...format,channels:a.channels,layout:a.channel_layout},...rows}
}
export async function compareMasters(original,revised,plan){
  validate(plan)
  for(const p of [original,revised])assert(lstatSync(p).isFile(),'Use regular local masters')
  const before=await digest(original)
  assert.equal(before,plan.original,'Original master changed')
  const after=await digest(revised)
  const a=inspect(original,plan.frames),b=inspect(revised,plan.frames)
  assert.deepEqual(b.format,a.format,'Format or display color metadata changed')
  assert.equal(before,await digest(original),'Original changed during decode')
  assert.equal(after,await digest(revised),'Revision changed during decode')
  const report={pass:true,contract:hash(JSON.stringify(plan)),original:before,revised:after,frames:plan.frames,
    samplesPerChannel:plan.frames*1600,format:a.format}
  for(const k of streams){
    const delta=a[k].flatMap((x,i)=>x===b[k][i]?[]:[i])
    const locked=delta.filter(i=>plan[k].some(([s,e])=>s<=i&&i<e))
    const missing=(plan.change?.[k]??[]).filter(([s,e])=>!delta.some(i=>s<=i&&i<e))
    if(locked.length||missing.length)report.pass=false
    report[k]={protected:plan[k],changed:spans(delta),lockFailures:spans(locked),missingChanges:missing}
  }
  return report
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const [a,b,contract]=process.argv.slice(2)
  const result=await compareMasters(a,b,JSON.parse(readFileSync(contract,'utf8')))
  console.log(JSON.stringify(result,null,2))
  if(!result.pass)process.exitCode=3
}
