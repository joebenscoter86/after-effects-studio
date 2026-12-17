import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { plan } from '../../studio/plan.mjs'
import { compare } from '../../studio/preview.mjs'
import { landmarks, previewRanges, changedRanges, sharedClock } from '../../studio/timeline.mjs'

const {treatments} = JSON.parse(readFileSync(new URL('../../../product/studio-week/treatments.json',import.meta.url)))
const plans = treatments.map(t => plan(t.scene))
const titles = treatments.map(t => t.title)
const wav = (samples = 768000, rate = 48000) => {
  const bytes = Buffer.alloc(44 + samples*2)
  bytes.write('RIFF',0)
  bytes.writeUInt32LE(bytes.length-8,4)
  bytes.write('WAVEfmt ',8)
  bytes.writeUInt32LE(16,16)
  bytes.writeUInt16LE(1,20)
  bytes.writeUInt16LE(1,22)
  bytes.writeUInt32LE(rate,24)
  bytes.writeUInt32LE(rate*2,28)
  bytes.writeUInt16LE(2,32)
  bytes.writeUInt16LE(16,34)
  bytes.write('data',36)
  bytes.writeUInt32LE(samples*2,40)
  return 'data:audio/wav;base64,' + bytes.toString('base64')
}
const src = wav()

test('one WAV, one set of captions and three sampled cuts are embedded as inert data', () => {
  const text = '</script><img src=x onerror=alert(1)>'
  const captions = [{span:[0,24],text},{span:[24,90],text:'Second cue'}]
  const html = compare(plans,[text,...titles.slice(1)],{src,captions})
  assert.ok(!html.includes(text))
  assert.equal((html.match(/data:audio\/wav;base64,/g) || []).length,1)
  const data = JSON.parse(html.match(/<script type="application\/json" id="plan">([^<]+)<\/script>/)[1])
  assert.deepEqual(data.clock,{src,cues:captions.map(c=>({...c,top:true})),anchors:false})
  assert.equal(data.versions[0].title,text)
  assert.deepEqual(data.versions.map(p=>p.hash),plans.map(p=>p.hash))
  assert.deepEqual(data.versions.map(p=>p.frames[168].sample),[268800,268800,268800])
  const script = html.match(/<script>([\s\S]*)<\/script>/)[1]
  const checksum = createHash('sha256').update(script).digest('base64')
  assert.ok(html.includes("script-src 'sha256-" + checksum + "'"))
  assert.ok(!/https?:\/\/|getUserMedia|XMLHttpRequest|fetch\(/.test(script))
})

test('keep the whole spoken phrase above the clerk when it crosses the reveal cut', () => {
  const captions = [[140,172],[180,286],[286,321],[330,420],[420,480]].map(span=>({span,text:'Cue'}))
  assert.deepEqual(sharedClock(plans,{src,captions}).cues.map(c=>c.top),[true,false,true,true,false])
})

test('synthetic anchors are explicitly marked with or without guide audio', () => {
  const clock = sharedClock(plans)
  assert.equal(clock.anchors,true)
  assert.equal(clock.src,undefined)
  assert.deepEqual(clock.cues.map(c=>c.span[0]),[24,120,210,330])
  assert.deepEqual(sharedClock(plans,src),{...clock,src})
})

test('reject misaligned inputs and malformed WAVs and captions before rendering', () => {
  assert.throws(()=>compare([plans[0],plans[0],plans[1]],titles), /distinct/)
  assert.throws(()=>compare(plans,['No other titles']),/title/)
  const bad = structuredClone(plans)
  bad[0].hits[0].f++
  assert.throws(()=>compare(bad,titles), /same format/)
  for (const invalid of [null, 'file:///private.wav', 'data:audio/wav;base64,notawav', wav(767999),wav(768000,44100)]) {
    assert.throws(()=>sharedClock(plans,{src:invalid}),/WAV/)
  }
  for (const captions of [null, {}, [{span:[0,1],text:''}], [{span:[2.5,4],text:'A'}],
      [{span:[0,35],text:'A'},{span:[34,40],text:'B'}], [{span:[10,481],text:'A'}]]) {
    assert.throws(()=>sharedClock(plans,{src,captions}),/caption/)
  }
})

test('per-shot cache keys expire the changed source alone and preserve the locked mark', () => {
  const a = plans[0]
  const first = previewRanges(a,'brush-a')
  const revised = structuredClone(a.scene)
  revised.shots[1].sourceHash = 'fresh-art'
  revised.revision++
  const second = previewRanges(plan(revised),'brush-a')
  assert.deepEqual(changedRanges(first,second),[[150,300]])
  assert.deepEqual(changedRanges(first,previewRanges(a,'brush-a')),[])
  assert.equal(changedRanges(first,previewRanges(a,'brush-b')).length,4)
  const seven = structuredClone(a.scene)
  seven.objects.find(o=>o.kind==='lanes').count=7
  assert.deepEqual(changedRanges(first,previewRanges(plan(seven),'brush-a')),[[0,150],[150,300],[300,420]])
  const altered = structuredClone(a)
  altered.frames[319].camera.zoom += .1
  assert.deepEqual(changedRanges(first,previewRanges(altered,'brush-a')),[[300,420]])
})

test('projected contact, clerk and protected imprint share the sampled stages', () => {
  for (const p of plans) {
    const at = landmarks(p,168)
    const point = id => at.points.find(o=>o.id===id)
    const page = point('lanes/01/page/01')
    assert.deepEqual(page.at,point('seal').at)
    assert.ok(page.depth<point('seal').depth)
    assert.ok(point('seal').visible)
    assert.ok(!point('desk/clerk').visible)
    assert.equal(at.sample,268800)
    const hold = landmarks(p,330)
    assert.deepEqual(hold.points.find(o=>o.id==='desk').at,[.5,.65])
    assert.ok(hold.points.find(o=>o.id==='desk/clerk').visible)
    assert.equal(hold.points.filter(o=>o.id.startsWith('lanes/') && !o.id.includes('/page/') && o.visible).length,4)
    assert.deepEqual(landmarks(p,479).points,[{id:'end-mark',at:[.5,.5],depth:0,visible:true}])
    assert.throws(()=>landmarks(p,480),/outside/)
  }
})
