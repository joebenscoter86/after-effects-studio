import {test} from 'node:test'
import assert from 'node:assert/strict'
import {measure,sample,fitRetreat,fitStroke,transferProfile} from '../../studio/curves.mjs'
import {seal} from '../../studio/spot.mjs'

const mk=(values,n,peaks=[])=>seal({schema:1,kind:'movement',rate:[30,1],config:{w:200,span:[0,n]},values,peaks})
const camera=mk({subject:[40,40,40,39,35,31,25,21,20,20,20,20,20,20],edge:[10,10,10,12,17,21,24,26,27,28,28,28,28,28]},14)
const strike=mk({cap:[2,2,2,3,4,7,14,20,19,19,18,13,8,4,2,2,2,2,2]},19,[8])
const edit={schema:1,subject:'subject',edge:'edge',axis:100,control:'cap',contact:7,sound:8,
  frames:100,rate:60,start:5,hold:6,travel:32,hit:60,compression:14,release:22}

test('colour masks measure complete spans and refuse a missing landmark',()=>{
  const pixels=Buffer.from([1,1,1,0,0,0,0,0,0,1,1,1])
  const rule={rect:[0,0,4,1],mask:[[1,0,0,.5]],pick:'width'}
  assert.equal(measure(pixels,4,1,rule),2)
  assert.throws(()=>measure(pixels,4,1,{...rule,pick:'x'}),/Lost/)
  assert.equal(measure(Buffer.concat([pixels,pixels]),4,2,{...rule,rect:[0,0,4,2],pick:'x'}),1.5)
  assert.equal(measure(pixels,4,1,{...rule,pick:'area'}),2)
  assert.throws(()=>measure(pixels,4,1,{...rule,mask:[[0,1,0,2]]}),/side/)
  assert.throws(()=>measure(pixels,4,1,{...rule,mask:[[0,1,0,'cmd']]}),/numeric/)
})

test('relative movement preserves contact, audio offset, depth order and rest on a new clock',()=>{
  const output=transferProfile(camera,strike,edit)
  assert.deepEqual(output.cue,{frame:62,sample:49600})
  assert.equal(output.poses[60].press,1)
  assert.equal(output.poses[99].press,0)
  assert(output.poses[99].scale<output.poses[99].background)
  assert(output.poses.every((p,i,a)=>!i||p.distance>=a[i-1].distance))
  const later=transferProfile(camera,strike,{...edit,hit:66})
  assert.equal(later.cue.sample-output.cue.sample,4800)
  assert.deepEqual(output.poses.slice(0,46),later.poses.slice(0,46))
  assert.equal(transferProfile(camera,strike,{...edit,sound:null}).cue,null)
  assert.equal(sample([0,1,2],.5),.5)
})

test('a mislabeled contact, inverted motion, spent hold or fabricated click fails',()=>{
  assert.throws(()=>fitRetreat(camera.values.subject,camera.values.subject),/stronger/)
  assert.throws(()=>fitStroke(strike.values.cap,10),/late/)
  assert.throws(()=>transferProfile(camera,strike,{...edit,sound:7}),/measured/)
  assert.throws(()=>transferProfile(camera,strike,{...edit,hold:50}),/hold/)
  assert.throws(()=>transferProfile({...camera,rate:[25,1]},strike,edit),/Changed/)
})
