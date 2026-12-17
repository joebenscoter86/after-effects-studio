import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { plan } from '../../studio/plan.mjs'
import { sound } from '../../studio/sound.mjs'
import { cues } from '../../studio/cues.mjs'
import { readPcm16, writePcm16 } from '../../studio/wav.mjs'

const scene = JSON.parse(readFileSync(new URL('../../../product/studio-week/four-queues.json',import.meta.url)))
const p = plan(scene)
const hz = scene.format.audioHz
const samples = 768000
const i16 = wav => new Int16Array(wav.buffer,wav.byteOffset+44,(wav.length-44)/2)
const silent = pcm => pcm.every(v => v === 0)
const voice = Int16Array.from({length:samples},(_,i)=> i < 321*1600 || i>=330*1600 ?
  Math.round(4600*Math.sin(2*Math.PI*191*i/hz)) : 0)
const dialogue = writePcm16(voice,hz,1)
const primary = sound(p,{dialogue})

test('named contacts separate the stamp from the stop and follow physical stack arrivals', () => {
  const base = cues(p)
  assert.deepEqual(base.map(c=>[c.id,c.material,c.frame,c.sample]),[
    ['send','paper',24,38400],['impact','wood',168,268800],['pile','paper',210,336000]
  ])
  assert.equal(base[0].inferred,true)
  assert.deepEqual(base[2].contacts.map(c=>c.frame),[210,223,235,248,261,274,286,299])
  const {manifest,files} = primary
  assert.equal(manifest.planHash,p.hash)
  assert.deepEqual(manifest.syncEvents.map(e=>e.time),[.8,5.6,7])
  assert.deepEqual(JSON.parse(files['markers.json']),manifest.markers)
  assert.equal(manifest.markers.filter(m=>m.frame===168).length,1)
  assert.ok(silent(i16(files['mix.wav']).subarray(321*1600,330*1600)))
  const seven = structuredClone(scene)
  seven.objects.find(o=>o.kind==='lanes').count=7
  const more = sound(plan(seven),{dialogue})
  assert.equal(more.manifest.cues[2].contacts.length,14)
  assert.deepEqual(more.files['wood.wav'],files['wood.wav'])
  assert.notEqual(more.manifest.stems.paper.sha256,manifest.stems.paper.sha256)
})

test('stems and movable clips independently sum to the master with dry speech intact', () => {
  const {manifest,files} = primary
  assert.deepEqual(files['dialogue.wav'],dialogue)
  const dry = Int32Array.from(voice)
  const moved = Int32Array.from(voice)
  for (const name of ['wood','paper']) {
    const stem = i16(files[name+'.wav'])
    for (let i=0;i<stem.length;i++) dry[i]+=stem[i]
  }
  for (const cue of manifest.cues) {
    const clip = i16(files[cue.file])
    assert.equal(clip.length,cue.samples)
    assert.notEqual(clip[0],0)
    assert.equal(clip.at(-1),0)
    for (let i=0;i<clip.length;i++) moved[cue.sample+i]+=clip[i]
  }
  const mix = Int32Array.from(i16(files['mix.wav']))
  assert.deepEqual(dry,mix)
  assert.deepEqual(moved,mix)
  assert.ok(manifest.master.peak < 1 && manifest.master.peak > .1)
})

test('offset or a scene edit shifts the same wood by 19,200 samples and nothing else', () => {
  const retime = structuredClone(scene)
  for (const event of retime.events) if (['stamp','stop'].includes(event.verb)) event.hit+=12
  const a = sound(p,{dialogue,edits:{impact:{offsetFrames:12}}})
  const b = sound(plan(retime),{dialogue})
  const wood = i16(primary.files['wood.wav'])
  const shifted = i16(a.files['wood.wav'])
  assert.equal(wood.findIndex(x=>x!==0),268800)
  assert.equal(shifted.findIndex(x=>x!==0),288000)
  assert.deepEqual(wood.subarray(0,-19200),shifted.subarray(19200))
  for (const name of ['paper.wav','dialogue.wav','cue-01.wav','cue-02.wav','cue-03.wav']) {
    assert.deepEqual(primary.files[name],a.files[name])
  }
  assert.deepEqual(a.files,b.files)
  assert.equal(a.manifest.cues[1].frame,180)
  assert.equal(a.manifest.syncEvents[1].time,6)
})

test('muting one contact and muting all exports are different operations', () => {
  const muted = sound(p,{dialogue,mute:true})
  for (const [name,file] of Object.entries(muted.files)) if (name.endsWith('.wav')) assert.ok(silent(i16(file)))
  assert.deepEqual(muted.manifest.markers,[])
  const single = sound(p,{edits:{impact:{muted:true}}})
  assert.ok(silent(i16(single.files['wood.wav'])))
  assert.ok(silent(i16(single.files['dialogue.wav'])))
  assert.equal(single.manifest.dialogue,null)
  assert.deepEqual(single.files['paper.wav'],single.files['mix.wav'])
  assert.deepEqual(single.manifest.markers.map(m=>m.label),['send','pile'])
  const low = sound(p,{edits:{impact:{gainDb:-6}}})
  assert.ok(Math.abs(low.manifest.stems.wood.peak / primary.manifest.stems.wood.peak - 10**(-6/20))<.0001)
})

test('unsupported edits, wrong dialogue format, out-of-bounds offsets and clipping fail closed', () => {
  for (const edits of [null,[],{missing:{}},{block:{}},{impact:{start:22}},{impact:{muted:1}},
      {pile:{offsetFrames:200}},{impact:{offsetFrames:.25}},{impact:{gainDb:NaN}},{send:{offsetFrames:-25}}]) {
    assert.throws(()=>cues(p,edits),TypeError)
  }
  assert.throws(()=>sound(p,{mute:'false'}),/mute/)
  assert.throws(()=>sound(p,{dialogue:Buffer.alloc(4)}),/WAV/)
  assert.throws(()=>sound(p,{dialogue:writePcm16(voice,44100,1)}),/Hz/)
  assert.throws(()=>sound(p,{dialogue:writePcm16(voice.slice(1),hz,1)}),/length/)
  assert.throws(()=>sound(p,{edits:{impact:{gainDb:12}}}),/clip/)
  assert.throws(()=>sound(p,{dialogue:writePcm16(new Int16Array(samples).fill(32767),hz,1)}),/clip/)
})

test('absolute samples at a rational frame rate retain stereo channel separation', () => {
  const fractional = structuredClone(scene)
  fractional.format.rate=[30000,1001]
  const f = plan(fractional)
  const length = Math.round(480*1001*hz/30000)
  const stereo = new Int16Array(length*2)
  stereo[0]=1140
  stereo[1]=-450
  const source = writePcm16(stereo,hz,2)
  const {manifest,files}=sound(f,{dialogue:source,edits:{impact:{offsetFrames:12}}})
  assert.equal(manifest.samples,length)
  assert.equal(manifest.cues[1].sample,Math.round(180*1001*hz/30000))
  assert.equal(readPcm16(files['mix.wav'],hz,length).channels,2)
  assert.deepEqual(i16(files['mix.wav']).slice(0,2),stereo.slice(0,2))
  assert.deepEqual(source,files['dialogue.wav'])
})

// Keep the codec test entirely in memory. The full picture/AAC proof is a
// separate screening. PCM tests above still run on machines without ffmpeg.
const hasFfmpeg = spawnSync('ffmpeg',['-version']).status===0
test('decoded lossless impulses move only the intended marker and the muted master stays silent',
  {skip:hasFfmpeg ? false : 'ffmpeg unavailable'}, () => {
    function filter(source,args) {
      const r=spawnSync('ffmpeg',['-nostdin','-v','error','-xerror','-i','pipe:0',...args,'pipe:1'],
        {input:source,maxBuffer:4*1024*1024})
      assert.equal(r.status,0,r.stderr.toString())
      return r.stdout
    }
    function decode(wav) {
      const bytes=filter(filter(wav,['-c:a','flac','-f','flac']),['-f','s16le'])
      return new Int16Array(bytes.buffer,bytes.byteOffset,bytes.length/2)
    }
    for (const shift of [0,12]) {
      const pulse = new Int16Array(samples)
      for (const hit of cues(p,{impact:{offsetFrames:shift}})) pulse[hit.sample]=20000
      const result=decode(writePcm16(pulse,hz,1))
      const indexes = []
      for (let i=0;i<result.length;i++) if (result[i]) indexes.push(i)
      assert.deepEqual(indexes,[38400,268800+shift*1600,336000])
    }
    assert.ok(silent(decode(sound(p,{dialogue,mute:true}).files['mix.wav'])))
  })
