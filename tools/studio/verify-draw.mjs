// Run after a restricted drawing, unchanged replay and copy/timing edit.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {readPcm16} from '../../plugin/studio/wav.mjs'
import {verify,sha} from '../../plugin/studio/spot.mjs'

const root=resolve(process.argv[2]),read=(p,f)=>readFileSync(join(root,p,f))
const json=(p,f)=>JSON.parse(read(p,f))
const [a,b,c]=['movie','replay','variant'].map(p=>{
  const delivery=json(p,'delivery.json')
  verify(delivery,'drawing')
  for(const [name,digest] of Object.entries(delivery.outputs))assert.equal(sha(read(p,name)),digest)
  const spec=delivery.format
  const pcm=file=>readPcm16(read(p,'stems/'+file+'.wav'),48000,spec.samples).pcm
  const ff=(...args)=>execFileSync('ffmpeg',['-v','error','-i',join(root,p,'master.mov'),...args,'pipe:1'],
    {maxBuffer:40000000})
  assert(ff('-vn','-f','s16le').equals(pcm('mix')))
  const frames=ff('-map','0:v:0','-f','framemd5').toString().trim().split('\n').filter(s=>!s.startsWith('#'))
  assert.equal(frames.length,spec.frames)
  const hit=json(p,'stems/mix.json').cues.find(c=>c.id==='land')
  return {delivery,frames,hit,voice:pcm('dialogue'),impact:pcm('wood')}
})
assert.deepEqual(a.delivery,b.delivery)
assert.deepEqual(a.frames,b.frames)
assert.deepEqual(a.delivery.format,c.delivery.format)
assert.equal(c.hit.frame-a.hit.frame,6)
const delta=c.hit.sample-a.hit.sample
const size=a.delivery.format.channels*2
assert(a.voice.equals(c.voice))
assert(a.impact.subarray(0,-delta*size).equals(c.impact.subarray(delta*size)))
assert(a.impact.some(n=>n!==0))
const changes=a.frames.flatMap((h,i)=>h===c.frames[i]?[]:[i])
assert(changes.length>0)
assert(changes[0]>=a.hit.frame-43)
assert.equal(changes.at(-1),a.frames.length-1)
assert.equal(a.delivery.graphics.length,a.frames.length)
console.log(JSON.stringify({frames:a.frames.length,samples:a.delivery.format.samples,unchangedOpening:changes[0],
  different:changes.length,delta,first:a.hit.frame,second:c.hit.frame,hash:a.delivery.hash},null,2))
