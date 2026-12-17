import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {sha,verify} from '../../studio/spot.mjs'
import {compareInk,strokes} from '../../studio/strokes.mjs'

const width=160,height=90
const opts={width,height,minHeight:16,safe:[.05,.08,.9,.84],polarity:'light'}
const mask=Buffer.alloc(width*height)
for(let y=18;y<70;y++)mask.fill(250,y*width+25,y*width+31)
for(let y=64;y<70;y++)mask.fill(250,y*width+36,y*width+42)
const photo=Buffer.from(mask.map(v=>v?181:30))
test('the independent stroke control includes punctuation, polarity and safe area',()=>{
  const read=(f,p={})=>compareInk(mask,f,{...opts,...p},1)
  const ok=read(photo)
  assert.deepEqual(ok.reasons,[])
  assert.equal(ok.components,2)
  assert.equal(ok.tall,1)
  assert.equal(ok.coverage,1)
  assert.equal(read(photo.map(b=>255-b),{polarity:'dark'}).contrast,151)
  assert.deepEqual(read(photo,{polarity:'dark'}).reasons,['ink'])
  const lost=Buffer.from(photo)
  for(let i=64;i<70;i++)lost.fill(30,i*width+36,i*width+42)
  assert.deepEqual(read(lost).worst,[36,64,42,70])
  assert.deepEqual(read(lost).reasons,['ink'])
  assert.deepEqual(read(photo,{safe:[.17,0,.8,1]}).reasons,['margin'])
  assert.deepEqual(read(photo,{minHeight:56}).reasons,['small'])
})
test('absent, flat and sparse controls do not clear a read',()=>{
  const flat=Buffer.alloc(width*height,255)
  assert.ok(compareInk(flat,flat,opts,1).reasons.includes('ink'))
  assert.ok(compareInk(Buffer.alloc(width*height),photo,opts,1).reasons.includes('control'))
  assert.ok(compareInk(mask,photo,opts,3).reasons.includes('control'))
  assert.throws(()=>compareInk(mask,Buffer.alloc(1),opts,1),/raster/)
})
test('a one-frame missing period in actual MOVs breaks the read and stale controls fail',async t=>{
  if(spawnSync('ffmpeg',['-version']).status!==0)return t.skip('Requires ffmpeg')
  const dir=mkdtempSync(join(tmpdir(),'ink test '))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const film=join(dir,'film.mov'),matte=join(dir,'type.mov'),transcript=join(dir,'script.json')
  function movie(file,image,damage){
    const frames=Array.from({length:30},()=>Buffer.from(image))
    if(damage)for(let i=64;i<70;i++)frames[16].fill(30,i*width+36,i*width+42)
    const result=spawnSync('ffmpeg',['-v','error','-f','rawvideo','-pix_fmt','gray','-s','160x90','-r','30','-i','-',
      '-f','lavfi','-i','anullsrc=r=48000:cl=mono:d=1','-c:v','png','-threads:v','2','-c:a','pcm_s16le',file],
      {input:Buffer.concat(frames)})
    assert.equal(result.status,0,result.stderr.toString())
    return sha(readFileSync(file))
  }
  writeFileSync(transcript,JSON.stringify({frames:30,fps:30,lines:[{line:'I.',words:[{text:'I.',frame:1}]}]}))
  const plan={...opts,schema:1,frames:30,id:'type',rate:[30,1],basis:'A stem and dot',reviewWidth:160,
    control:movie(matte,mask),export:movie(film,photo,true),reference:sha(readFileSync(transcript)),
    tolerance:1,letterCase:'exact',minHold:24,phrases:[{span:[4,28],cues:[1]}]}
  const r=await strokes(plan,film,transcript,matte)
  verify(r,'type-strokes')
  assert.equal(r.checked,24)
  assert.deepEqual(r.issues,[{phrase:0,at:16,reasons:['ink']}])
  assert.equal(r.holds[0].longestClear,12)
  await assert.rejects(strokes({...plan,control:'a'.repeat(64)},film,transcript,matte),/changed/)
  await assert.rejects(strokes({...plan,control:plan.export},film,transcript,film),/separate/)
})
