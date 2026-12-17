import test from 'node:test'
import assert from 'node:assert/strict'
import {mixSpec,instrument,loop,masking,sum,positions,energy} from '../../studio/mixer.mjs'
const job={schema:1,id:'room',revision:1,cut:'a'.repeat(64),
  target:{lufs:-17,peak:-1.5,margin:14,duck:6,attack:20,release:470,edge:4,fade:180},
  music:{gain:-12,bpm:96,beats:4,notes:[[0,55,2,.5],[2.75,67,.55,.4]]},
  quiet:[{id:'pause',clip:'speech',offset:30,frames:15}],
  hits:[{id:'land',clip:'speech',offset:15,material:'wood',gain:-14}]}

test('absolute cut anchors survive a replacement and do not round two offsets independently',()=>{
  const map={format:{frames:300,rate:[30000,1001]},clips:[{id:'speech',cut:[39,208]}]}
  const a=positions(job,map)
  assert.equal(a.hits[0].sample,Math.round(54*48000*1001/30000))
  assert.equal(a.quiet[0].endSample,Math.round(84*48000*1001/30000))
  map.clips[0].cut[0]+=6
  assert.equal(positions(job,map).hits[0].sample,Math.round(60*48000*1001/30000))
  map.clips[0].cut=null
  assert.throws(()=>positions(job,map),/Missing/)
})

test('a quiet overall bed cannot hide a short blast at the end',()=>{
  const n=144000,dialogue=new Int16Array(n).fill(4200),room=new Int16Array(n)
  const music=new Int16Array(n).fill(150)
  assert(masking({dialogue,music,room},n,1,14).difference>25)
  music.fill(3600,n-3600)
  assert.throws(()=>masking({dialogue,music,room},n,1,14),/masks dialogue/)
  assert.throws(()=>masking({dialogue,music,room:room.subarray(1056)},n,1,14),/Short/)
})

test('a stereo master is the exact sum of complete integer stems',()=>{
  const n=24000,zero=()=>new Int16Array(n*2)
  const tracks={dialogue:zero().fill(5500),music:zero().fill(-100),room:zero().fill(5),foley:zero()}
  tracks.foley[67]=150
  const result=sum(tracks,n,2,job.target)
  assert.equal(result.mix[66],5405)
  assert.equal(result.mix[67],5555)
  tracks.foley[68]=31000
  assert.throws(()=>sum(tracks,n,2,job.target),/clip/)
  assert.equal(energy(zero(),2).peak,-120)
})

test('room loop consumes its own crossfade handles across timeline edits',()=>{
  const mono=new Int16Array(24000)
  for(let i=0;i<mono.length;i++)mono[i]=i-12000
  const src={data:Buffer.from(mono.buffer),channels:1}
  const bed={start:1000,end:23000,crossfade:3200,loop:true}
  const a=loop(bed,src,70000,2),b=loop(bed,src,52000,1)
  assert.equal(a[44000],mono[4200])
  assert(Math.abs(a[44000]-a[43998])<12)
  assert(b.every((x,i)=>x===a[2*i]&&x===a[2*i+1]))
  assert.throws(()=>loop({...bed,loop:false},src,70000,2),/too short/)
})

test('the instrument repeats deterministically, bounds the phrase and rejects unsafe choices',()=>{
  assert.equal(mixSpec(job).edge,4)
  const a=instrument(job.music,48000,1),b=instrument(job.music,48000,1)
  assert.deepEqual(a,b)
  assert(energy(a).peak>-35)
  assert.throws(()=>instrument({...job.music,notes:[[0,-2,.5,.5]]},48000,1),/pitch/)
  assert.throws(()=>mixSpec({...job,hits:[...job.hits,...job.hits]}),/distinct/)
  assert.throws(()=>mixSpec({...job,target:{...job.target,margin:0}}),/targets/)
  assert.throws(()=>mixSpec({...job,unknown:'field'}),/fields/)
})
