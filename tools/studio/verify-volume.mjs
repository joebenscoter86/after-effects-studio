// Compare the isolated engineering set without trusting the listed contacts.
// Usage: node tools/studio/verify-volume.mjs /private/run
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {verify,sha} from '../../plugin/studio/spot.mjs'

const root=process.argv[2]
const load=p=>JSON.parse(readFileSync(p))
const row=[]
function inspect(name){
  const at=p=>join(root,name,p)
  const receipt=load(at('delivery.json')),job=load(at('scene.json'))
  verify(receipt,'volume')
  for(const [file,h] of Object.entries(receipt.outputs))assert.equal(sha(readFileSync(at(file))),h,file)
  const {frames}=load(at('geometry.json'))
  assert.equal(frames.length,job.frames)
  const audio=execFileSync('ffmpeg',['-v','error','-i',at('master.mov'),'-vn','-f','s16le','pipe:1'])
  assert.equal(audio.length,job.frames*3200)
  const active=audio.findIndex(n=>n!==0)
  const hash=execFileSync('ffmpeg',['-v','error','-i',at('master.mov'),'-an','-f','framemd5','pipe:1'],
    {encoding:'utf8'}).trim().split('\n').filter(l=>l[0]!=='#').map(line=>line.split(',').at(-1))
  assert.equal(hash.length,job.frames)
  const first=frames.findIndex(f=>Math.hypot(...f.landmarks.contact.world.map((n,i)=>n-f.landmarks.stock.world[i]))<1e-7)
  assert.equal(first,job.hit)
  assert.equal(Math.floor(active/2),first*1600)
  const margins=frames.map(({bounds:[x,y,r,b]})=>Math.min(x,y,1-r,1-b))
  const margin=Math.min(...margins)
  assert.ok(margin>.035)
  assert.ok(frames.every(f=>f.floorShadow>100&&f.gap>=-1e-6&&f.triangles>10000))
  assert.ok(frames.at(-1).settle<.001)
  const rear=frames.find(f=>f.view.eye[2]<-4&&Math.abs(f.view.eye[0])<.85)
  assert.ok(rear)
  if(job.object==='press'){
    assert.equal(frames[0].visible.rear,0)
    assert.ok(rear.visible.rear>1000&&rear.visible.spring===0)
    assert.ok(frames[0].landmarks.front.depth<frames[0].landmarks.rear.depth)
    assert.ok(rear.landmarks.front.depth>rear.landmarks.rear.depth)
    assert.ok(frames.at(-1).visible.imprint>1000)
    assert.equal(frames[first].visible.imprint,0)
  }else{
    assert.ok(rear.visible.outside>1000&&rear.visible.inside===0)
    assert.ok(frames[0].visible.inside>1000&&frames[0].visible.needle>100)
    assert.equal(frames.at(-1).visible.needle,0)
  }
  const peak=Math.max(...frames.slice(first,first+6).map(f=>f.gap))
  row.push({name,first,margin,peak,firstSound:active/2,minFloor:Math.min(...frames.map(s=>s.floorShadow))})
  return {receipt,frames,hash,audio}
}
const original=inspect('press')
const repeat=inspect('replay'),material=inspect('material'),timing=inspect('timing')
const compass=inspect('compass'),excess=inspect('excess')
assert.equal(original.receipt.hash,repeat.receipt.hash)
assert.deepEqual(original.frames.map(f=>f.landmarks),material.frames.map(f=>f.landmarks))
assert.ok(material.hash.every((v,i)=>v!==original.hash[i]))
assert.ok(original.audio.equals(material.audio))
const onset=original.hash.findIndex((v,i)=>timing.hash[i]!==v)
assert.ok(onset>=77&&onset<=80)
assert.deepEqual(original.frames.map(f=>f.view),timing.frames.map(f=>f.view))
assert.ok(original.audio.subarray(0,-7*3200).equals(timing.audio.subarray(7*3200)))
assert.deepEqual(compass.hash.slice(0,96),excess.hash.slice(0,96))
assert.ok(row[5].peak>4*row[4].peak)
console.log(JSON.stringify({row,onset},null,2))
