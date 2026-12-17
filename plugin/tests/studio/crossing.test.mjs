import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {sha,verify} from '../../studio/spot.mjs'
import {checkCompression,crossing,crossingMeter,checkCrossing} from '../../studio/crossing.mjs'

const width=112,height=64,size=width*height*3
const plan={schema:1,width,height,rate:[30,1],frames:30,span:[4,19],
  clear:[4,7],hidden:[10,13],switchAt:14,front:[14,16],contact:[9,40,31,4],
  minPixels:48,maxTravel:12,export:'a'.repeat(64),backing:'b'.repeat(64),masks:'c'.repeat(64)}
function shot(at,defect=''){
  const back=Buffer.alloc(size,35),masks=Buffer.alloc(size)
  const left=at*4-2+(defect==='jump'?30:0)
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const i=3*(y*width+x)
    const solid=x>=left&&x<left+10&&y>25&&y<=35&&defect!=='missing'
    const hand=x>=38&&x<62&&y>12&&y<56
    masks[i]=solid?255:0
    masks[i+1]=hand?255:0
    if(hand)back.set([153,100,83],i)
  }
  const film=Buffer.from(back)
  for(let i=0;i<size;i+=3){
    const visible=Boolean(masks[i]&&(!masks[i+1]||at>=14))
    masks[i+2]=defect==='matte'?masks[i]:visible?255:0
    if(defect==='ghost')masks[i+2]=0
    if(defect==='leak'?masks[i]:(defect!=='erase'&&visible))film.set([243,216,64],i)
  }
  return {film,back,masks}
}
function read(at,defect,measure=crossingMeter(plan)){
  const {film,back,masks}=shot(at,defect)
  return measure(at,film,back,masks)
}
test('clear, behind, hidden and in front are different observations',()=>{
  const measure=crossingMeter(plan)
  const rows=Array.from({length:15},(_,i)=>read(i+4,'',measure))
  assert.deepEqual(rows.flatMap(r=>r.reasons),[])
  assert.equal(rows[6].visible,0)
  assert.equal(rows[10].visible,1)
  assert.equal(rows[10].onHand,80)
  assert.ok(rows[5].touch.hand&&rows[5].touch.outside)
  assert.equal(rows[5].visible,.4)
})
test('a credible matte cannot hide a leaking export or a missing foreground',()=>{
  assert.deepEqual(read(11,'leak').reasons,['show-through'])
  assert.deepEqual(read(11,'leak').firstLeak,[42,26])
  assert.deepEqual(read(14,'erase').reasons,['weak-solid','missing-front'])
  assert.deepEqual(read(12,'matte').reasons,['wrong-depth','not-hidden'])
  assert.deepEqual(read(4,'ghost').reasons,['wrong-depth','not-clear'])
  assert.ok(read(11,'missing').reasons.includes('missing-solid'))
  const m=crossingMeter(plan)
  read(7,'',m)
  assert.ok(read(8,'jump',m).reasons.includes('jump'))
})
test('rejects a contact over empty space or deep inside a solid hand',()=>{
  for(const contact of [[9,5,5,3],[11,47,31,4],[9,38,45,3]]){
    assert.ok(read(contact[0],'',crossingMeter({...plan,contact})).reasons.includes('contact-region'))
  }
})
test('alpha math also handles translucent edges',()=>{
  const a=shot(9)
  for(let i=0;i<size;i+=3)if(a.masks[i]&&a.masks[i+1]){
    a.masks[i+1]=143
    a.masks[i+2]=112
  }
  const row=crossingMeter(plan)(9,a.film,a.back,a.masks)
  assert.equal(row.error,0)
  assert.deepEqual(row.reasons,[])
})
test('rejects unsafe, ambiguous or out of order windows',()=>{
  for(const patch of [{hidden:[4,8]},{switchAt:9},{front:[9,12]},{span:[10,10]},{clear:[0,4]},
    {contact:[3,23,23,2]},{contact:[9,23,23,25]},{contact:[9,112,23,3]},
    {contact:null},{maxTravel:0},{minPixels:-1},{backing:plan.export},{rate:[0,1]},
    {width:6000,height:6000}]){
    assert.throws(()=>checkCrossing({...plan,...patch}))
  }
  assert.throws(()=>crossingMeter(plan)(7,null,[],[]),/raster/)
})
test('decoded delivery exposes a single frame of show-through despite correct controls',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'crossing test '))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const movie=(name,key,damage=false,rate=30)=>{
    const f=join(dir,name+'.mov'),delivery=key==='film',frames=[]
    for(let i=delivery?0:4;i<(delivery?30:19);i++)frames.push(shot(i,damage&&i===11?'leak':'')[key])
    const input=['-f','rawvideo','-pixel_format','rgb24','-video_size',width+'x'+height,'-framerate',String(rate),'-i','pipe:0']
    if(delivery)input.push('-f','lavfi','-i','anullsrc=sample_rate=48000:channel_layout=stereo:d=1','-c:a','pcm_s16le')
    const run=spawnSync('ffmpeg',['-v','error','-n',...input,'-c:v','png','-threads:v','2','-pix_fmt','rgb24',f],{input:Buffer.concat(frames)})
    assert.equal(run.status,0,run.stderr?.toString())
    return f
  }
  const hash=f=>sha(readFileSync(f))
  const a=movie('clean','film'),b=movie('damaged','film',true),c=movie('clean backing','back'),d=movie('depth','masks')
  const q={...plan,export:hash(a),backing:hash(c),masks:hash(d)}
  const ok=await crossing(q,a,c,d)
  verify(ok,'crossing')
  assert.equal(ok.state,'matched');assert.equal(ok.checked,15)
  const bad=await crossing({...q,export:hash(b)},b,c,d)
  assert.equal(bad.state,'review')
  assert.deepEqual(bad.issues,[{at:11,reasons:['show-through']}])
  const e=movie('bad clock','back',false,25)
  await assert.rejects(crossing({...q,backing:hash(e)},a,e,d),/clock/)
  writeFileSync(c,'changed')
  await assert.rejects(crossing(q,a,c,d),/changed/)
})

test('a palm strike needs overlap at the contact and a squeeze followed by a rebound',()=>{
  const q={...plan,switchAt:10,hidden:[8,9],clear:[4,6],contact:[12,50,30,3],
    compression:{axis:'y',before:10,after:15,minimum:.25}}
  const a=shot(12)
  a.film=shot(12,'leak').film
  for(let j=0;j<size;j+=3)a.masks[j+2]=a.masks[j]
  const observe=crossingMeter(q)
  const row=observe(12,a.film,a.back,a.masks)
  assert.deepEqual(row.reasons,[])
  const rows=Array.from({length:15},()=>row)
  assert.equal(checkCompression(q,rows).matched,false)
  rows[8]={extent:{x:16,y:6}}
  assert.equal(checkCompression(q,rows).matched,true)
  assert.equal(checkCompression({...q,compression:{...q.compression,axis:'x'}},rows).matched,false)
  rows[11]={extent:{x:18,y:5}}
  assert.equal(checkCompression(q,rows).matched,false)
  const wrong=crossingMeter({...q,contact:[12,64,30,3]})
  assert.ok(wrong(12,a.film,a.back,a.masks).reasons.includes('contact-region'))
  for(const c of [null,{...q.compression,before:12},{...q.compression,after:19},{...q.compression,minimum:0},{...q.compression,axis:'z'}])
    assert.throws(()=>checkCrossing({...q,compression:c}),/Bracket/)
})
