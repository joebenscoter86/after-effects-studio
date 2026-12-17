import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {validate} from '../../studio/scene.mjs'
import {plan} from '../../studio/plan.mjs'
const fixture = JSON.parse(readFileSync(new URL('../../../product/studio-week/four-queues.json',import.meta.url)))

test('one deterministic timeline with stable slots, frame boundaries and coincident contacts', () => {
  const a = plan(fixture)
  assert.deepEqual(a,plan(structuredClone(fixture)))
  assert.deepEqual(a.scene,fixture)
  assert.equal(a.frames.length,480)
  assert.equal(a.frames[149].shot,'race')
  assert.equal(a.frames[150].shot,'jam')
  assert.deepEqual(a.frames[168].hits,['impact','block'])
  assert.equal(a.frames[168].sample,268800)
  assert.deepEqual(a.frames[330].hits,['show'])
  assert.ok(a.frames[330].camera.zoom < a.frames[300].camera.zoom)
  assert.equal(a.lanes.length,4)
  const b = structuredClone(fixture)
  b.objects[1].count=7
  const c=plan(b)
  assert.notEqual(c.hash,a.hash)
  assert.deepEqual(c.lanes.slice(0,4).map(l=>l.id),a.lanes.map(l=>l.id))
  assert.deepEqual(c.frames.slice(420),a.frames.slice(420))
})

test('absolute timing and normalized coordinates survive another rate and aspect', () => {
  const scene=structuredClone(fixture)
  scene.format.rate=[30000,1001]
  scene.format.width=1920
  scene.format.height=1080
  const p=plan(scene)
  assert.equal(p.frames[479].sample,Math.round(479*48000*1001/30000))
  for (const l of p.lanes) for (const [x,y] of l.path) assert.ok(x>=0 && x<=1 && y>=0 && y<=1)
})

for (const [name,path,edit] of [
  ['duplicate','objects[2].id',s=>s.objects[2].id='desk'],
  ['unresolved target','objects[1].target',s=>s.objects[1].target='gone'],
  ['cycle','target',s=>s.objects[0].target='lanes'],
  ['negative','words[0].f',s=>s.words[0].f=-1],
  ['end frame','events[5].hit',s=>s.events[5].hit=480],
  ['unknown material','objects[2].material',s=>s.objects[2].material='unknown'],
  ['gap','shots[1].span',s=>s.shots[1].span[0]++],
  ['wrong anchor','events[0].word',s=>s.events[0].word='hope'],
  ['nonpositive rate','format.rate',s=>s.format.rate=[0,1]],
  ['no events','events',s=>s.events=[]],
  ['unsupported verb','events[0].verb',s=>s.events[0].verb='execute'],
  ['hand-edited reference','locks[0].shot',s=>s.locks[0].shot='absent'],
  ['unrecognized treatment','direction',s=>s.direction='missing'],
  ['missing palette','style.paper',s=>delete s.style.paper]
]) test(name+' is rejected at its field before planning',()=>{
  const bad=structuredClone(fixture)
  edit(bad)
  const r=validate(bad)
  assert.equal(r.ok,false)
  assert.ok(r.errors.some(e=>e.path.includes(path)),JSON.stringify(r))
  assert.throws(()=>plan(bad))
})
test('invalid input shapes produce errors, never an exception',()=>{
  for(const obj of [null,42,{}, {...fixture,objects:[null]}, {...fixture,shots:[{}]}, {...fixture,format:{frames:{toString:null}}}])
    assert.equal(validate(obj).ok,false)
})

test('input is preserved and the full plan survives a JSON round trip', () => {
  const scene = structuredClone(fixture)
  scene.notes = {private: true, extra: ['unknown data', 5]}
  const saved = structuredClone(scene)
  const a = plan(scene)
  const {hash, ...rest} = a
  const digest = data => createHash('sha256').update(JSON.stringify(data)).digest('hex')
  assert.equal(hash, digest(rest))
  assert.equal(a.sceneHash, digest(scene))
  assert.deepEqual(scene, saved)
  assert.deepEqual(JSON.parse(JSON.stringify(a)), a)
  scene.notes.extra.pop()
  assert.deepEqual(a.scene, saved)
  assert.notEqual(plan(scene).hash, hash)
  assert.deepEqual(a.materials, {desk: 'wood', lanes: 'paper', stamp: 'metal', imprint: 'ink'})
})

test('absolute hit clocks follow retiming and IDs follow references, not display names', () => {
  const scene = structuredClone(fixture)
  scene.format.rate = [30000, 1001]
  scene.objects[0].id = 'clerk'
  scene.objects[1].target = 'clerk'
  scene.objects[2].target = 'clerk'
  scene.events[4].object = 'clerk'
  scene.events[1].hit += 12
  scene.events[2].hit += 12
  const p = plan(scene)
  assert.deepEqual(p.frames[168].hits, [])
  assert.equal(p.frames[179].pages.some(page => page.stamped), false)
  assert.equal(p.frames[180].stamp.press, 1)
  assert.deepEqual(p.frames[180].hits, ['impact', 'block'])
  assert.deepEqual(p.frames[330].active, ['clerk'])
  assert.deepEqual(p.hits.map(hit => hit.f), [24, 180, 180, 210, 330, 420])
  for (const hit of p.hits) {
    assert.equal(hit.sample, Math.round(hit.f * 48000 * 1001 / 30000))
    assert.equal(p.frames[hit.f].sample, hit.sample)
  }
})

test('projected carrier is visible, meets the seal and clears the stop in each treatment', () => {
  const opening = new Set()
  for (const direction of ['converge', 'overflow', 'switchboard']) {
    for (const count of [4, 7]) {
      const scene = structuredClone(fixture)
      scene.direction = direction
      scene.objects[1].count = count
      const {frames, lanes} = plan(scene)
      const carrier = frames[0].pages[0].id
      const projected = frame => {
        const page = frame.pages.find(p => p.id === carrier)
        return page.at.map((n, i) => (n - frame.camera.at[i]) * frame.camera.zoom + 0.5)
      }
      assert.ok(Math.abs(projected(frames[0])[1] - projected(frames[3])[1]) > 0.01)
      assert.equal(frames[0].pages.length, 1)
      opening.add(frames[0].camera.zoom)
      for (const frame of frames.slice(0, 420)) {
        const [x, y] = projected(frame)
        const size = frame.camera.zoom * frame.pages.find(p => p.id === carrier).scale
        assert.ok(x >= 0.06 * size && x <= 1 - 0.06 * size && y >= 0.05 * size && y <= 1 - 0.05 * size,
          direction + ' frame ' + frame.f)
        if (frame.f < 120) {
          const bottom = frame.camera.at[1] + 0.5 / frame.camera.zoom
          assert.ok(bottom < scene.objects[0].at[1] - 0.086, 'The desk is visible on frame ' + frame.f)
        }
        const imprints = frame.pages.filter(page => page.stamped)
        assert.equal(imprints.length, Number(frame.f >= 168))
        if (imprints.length) assert.equal(imprints[0].id, carrier)
      }
      const hit = frames[168]
      assert.equal(hit.stamp.press, 1)
      assert.deepEqual(hit.pages.find(page => page.stamped).at, hit.stamp.at)
      assert.deepEqual(frames[209].stamp.at, [0.35, 0.665])
      assert.deepEqual(frames[330].stamp.at, frames[209].stamp.at)
      assert.ok(frames[209].pages.find(page => page.stamped).at[0] > hit.stamp.at[0])
      assert.ok(frames[299].pages.length > frames[210].pages.length)
      assert.equal(frames[300].reveal, 0)
      assert.equal(frames[330].reveal, 1)
      for (const lane of lanes) {
        assert.deepEqual(lane.path.at(-1), scene.objects[0].at)
        const waiting = frames[330].pages.filter(page => page.lane === lane.id && !page.stamped)
        assert.ok(waiting.length > 1)
        assert.ok(waiting.every(page => page.at[1] <= lane.socket[1]))
      }
      assert.ok(frames.slice(420).every(frame => frame.imprint && !frame.stamp.visible && !frame.pages.length))
    }
  }
  assert.equal(opening.size, 3)
})

for (const [name, path, edit] of [
  ['missing material reference', 'objects[2].material', s => s.objects[2].material = null],
  ['dangling event object', 'events[1].object', s => s.events[1].object = 'gone'],
  ['wrong object kind', 'events[1].object', s => s.events[1].object = 'desk'],
  ['event gap', 'events[3].span', s => s.events[2].span[1] = 209],
  ['span end is excluded', 'events[1].hit', s => s.events[1].hit = 184],
  ['unsynchronized stop', 'events[1].hit', s => s.events[1].hit++],
  ['shot overlap', 'shots[1].span', s => s.shots[1].span[0]--],
  ['missing picture lock', 'locks', s => s.locks[0].protect = ['timing']],
  ['unknown protection', 'locks[0].protect', s => s.locks[0].protect.push('anything')],
  ['unbounded lane count', 'objects[1].count', s => s.objects[1].count = 1e12],
  ['degenerate lanes', 'objects[1].at', s => s.objects[1].at[0] = 0],
  ['off-stage object', 'objects[3].at', s => s.objects[3].at[0] = 1.2],
  ['noninteger frame', 'words[0].f', s => s.words[0].f = 24.5],
  ['zero denominator', 'format.rate', s => s.format.rate[1] = 0],
  ['unsafe sample arithmetic', 'format.rate', s => s.format.audioHz = Number.MAX_SAFE_INTEGER],
  ['incompatible schema', 'schema', s => s.schema = 2],
]) test(name + ' has a diagnostic in the validation and planning APIs', () => {
  const scene = structuredClone(fixture)
  edit(scene)
  const result = validate(scene)
  assert.equal(result.ok, false)
  assert.ok(result.errors.some(e => e.path === path && e.message.length > 0), JSON.stringify(result.errors))
  assert.throws(() => plan(scene), err => {
    assert.deepEqual(err.errors, result.errors)
    return true
  })
})
