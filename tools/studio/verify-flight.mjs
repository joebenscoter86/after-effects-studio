// Exercise the released master and its recorded projection on both passes.
// Arguments are the first world and the same world with its stops reversed.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {readFileSync} from 'node:fs'
import {verify,sha} from '../../plugin/studio/spot.mjs'
import {readPcm16} from '../../plugin/studio/wav.mjs'
function inspect(dir){
  const at=s=>join(dir,s)
  const read=s=>JSON.parse(readFileSync(at(s)))
  const delivery=read('delivery.json'),job=read('scene.json'),{frames}=read('geometry.json')
  verify(delivery,'volume')
  for(const [path,sum] of Object.entries(delivery.outputs))assert.equal(sha(readFileSync(at(path))),sum,path)
  const {first,stops,home}=job
  const decode=args=>execFileSync('ffmpeg',['-v','error','-i',at('master.mov'),...args],{maxBuffer:2000000})
  const pictures=String(decode(['-an','-f','framemd5','pipe:1'])).trim().split('\n').filter(s=>!s.startsWith('#'))
  const pcm=decode(['-vn','-f','s16le','pipe:1'])
  assert.equal(pictures.length,job.frames)
  assert.equal(frames.length,job.frames)
  const layout=read('stems/mix.json')
  assert.ok(pcm.equals(readPcm16(readFileSync(at('stems/mix.wav')),48000,job.frames*1600).pcm))
  if(job.span){
    const source=read('input/map.json'),{channels,samples}=source.format
    const track=readPcm16(readFileSync(at('input/voice.wav')),48000,samples).pcm
    const sub=track.subarray(...job.span.map(f=>f*3200*channels))
    assert.ok(readPcm16(readFileSync(at('stems/dialogue.wav')),48000,1600*job.frames).pcm.equals(sub))
    assert.equal(frames[0].shift,.22)
    assert.equal(frames[stops[0]].shift,0)
    assert.equal(frames.at(-1).shift,.22)
  }
  let maxDelta=0,minSpan=1,minFloor=Infinity
  for(const [f,s] of frames.entries()){
    assert.equal(s.f,f)
    const {carrier}=s.landmarks
    assert.equal(carrier.front,'carrier')
    assert.deepEqual(s.light,[-.74,1.25,.78])
    assert.equal(s.x,carrier.world[0])
    assert.ok(s.visible.carrier>1000)
    assert.ok(carrier.screen[1]>.44&&carrier.screen[1]<.96)
    minFloor=Math.min(minFloor,s.floorShadow)
    assert.deepEqual(s.state,job.order.filter((_,i)=>stops[i]<=f))
    if(f){
      const prev=frames[f-1].landmarks.carrier
      maxDelta=Math.max(maxDelta,...carrier.screen.map((v,i)=>Math.abs(v-prev.screen[i])))
    }
  }
  assert.ok(maxDelta<.025&&minFloor>1000)
  for(const [i,t] of [...stops,home].entries()){
    const s=frames[t],x=i===2?0:(i+1)*4
    assert.ok(s.arrival&&s.x===x)
    assert.equal(layout.cues[i].sample,t*1600)
    if(i===2)continue
    if(job.order[i]!=='sun'){
      const tool=s.landmarks['tool-'+x].world,seat=s.landmarks['seat-'+x].world
      assert.ok(Math.hypot(...tool.map((n,j)=>n-seat[j]))<1e-8)
    }
    for(const frame of frames.slice(t-5,t+24)){
      const pts=frame.landmarks
      const w=pts['right-'+x].screen[0]-pts['left-'+x].screen[0]
      minSpan=Math.min(minSpan,w)
      assert.ok(w>.29&&w<.79)
      assert.equal(pts['read-'+x].front,'station-'+x)
      assert.ok(pts.carrier.depth<pts['read-'+x].depth)
      assert.equal(frame.x,x)
    }
  }
  return {first,pictures,pcm,frames,job,summary:{count:pictures.length,maxDelta,minSpan,minFloor}}
}
const a=inspect(process.argv[2]),b=inspect(process.argv[3])
assert.deepEqual(a.job.order,b.job.order.slice().reverse())
assert.deepEqual(a.frames.map(f=>f.view),b.frames.map(f=>f.view))
assert.deepEqual(a.pictures.slice(0,a.first),b.pictures.slice(0,a.first))
assert.ok(a.pcm.equals(b.pcm))
const changed=a.pictures.filter((s,i)=>s!==b.pictures[i]).length
assert.ok(changed>40)
assert.deepEqual(a.pictures.slice(a.job.home),b.pictures.slice(b.job.home))
console.log({first:a.summary,second:b.summary,protected:a.first,changed,commonEnding:a.job.frames-a.job.home})
