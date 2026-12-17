import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {runInNewContext} from 'node:vm'
import {preview} from '../../studio/preview.mjs'

// A fixed mock of the planner seam. Timeline sampling belongs to the S1 tests.
function fixture() {
  const scene = JSON.parse(readFileSync(new URL('../../../product/studio-week/four-queues.json', import.meta.url)))
  const lanes = Array.from({length:4}, (_, i) => {
    const x = .2 + i * .2
    return {id:'lanes/' + i, socket:[x,.45], path:[[x,.04],[x,.24],[x,.45],[.5,.61],[.5,.65]]}
  })
  const frames = Array.from({length:scene.format.frames}, (_, f) => ({
    f, shot:scene.shots.find(s => f < s.span[1]).id,
    active:scene.events.filter(e => e.span[0] <= f && f < e.span[1]).map(e => e.object),
    camera:{at:[.5,.5],zoom:1}, open:1, reveal:Number(f>=330), imprint:f>=420,
    stamp:{visible:f>=150, at:[.5,.61], press:Number(f===168)},
    pages:[{id:'lead',lane:lanes[0].id,at:[.5,.61],angle:0,scale:1,stamped:f>=168}]
  }))
  return {scene, lanes, frames, direction:'converge', hash:'source-hash', approximations:['Sampled proxy']}
}

function parseBoard(html) {
  const [,data] = html.match(/<script type="application\/json" id="plan">([^<]*)<\/script>/)
  const [,code] = html.match(/<script>([\s\S]*)<\/script>/)
  return {data,code}
}

// Run the emitted document's own code without a service, over a minimal DOM.
// These checks exercise timing and control wiring. They make no pixel claims.
function openBoard(plan) {
  const {data,code} = parseBoard(preview(plan))
  let scheduled, download, keys
  const noop = () => {}
  const paint = new Proxy({
    createImageData(){ return {data:new Uint8ClampedArray(4)} },
    createRadialGradient(){ return {addColorStop:noop} },
    createLinearGradient(){ return {addColorStop:noop} }
  }, {get: (target, key) => target[key] ?? noop})
  const elements = new Map()
  const make = () => ({
    style:{}, append:noop, getContext:()=>paint, click:noop, replaceChildren:noop,
    add(option){this.value ??= option.value},
    showModal(){this.open=true}, close(){this.open=false}
  })
  function element(id) {
    if (!elements.has(id)) elements.set(id,make())
    return elements.get(id)
  }
  element('plan').textContent = data
  const window = {}
  runInNewContext(code, {
    window, performance:{now:()=>0}, setTimeout:noop, Blob,
    URL:{createObjectURL(file){download=file;return 'blob:local'}},
    Path2D:class {moveTo(){} lineTo(){} bezierCurveTo(){} quadraticCurveTo(){}},
    Option:class {constructor(text,value){this.value=value}},
    document:{createElement:make,getElementById:element,addEventListener(type,fn){if(type==='keydown')keys=fn}},
    requestAnimationFrame(fn){scheduled=fn;return 1}, cancelAnimationFrame(){scheduled=null}
  })
  return {studio:window.studio,element,download:()=>download,tick:t=>scheduled(t),
    key:key=>keys({key,target:{},preventDefault:noop})}
}

test('offline board permits only the bundled player script and treats user fields as data', () => {
  const p = fixture()
  const bait = '</script><script>alert("untrusted")</script>'
  p.approximations.push(bait)
  p.scene.notes = 'outside the player'
  const html = preview(p)
  const {code,data} = parseBoard(html)
  const digest = createHash('sha256').update(code).digest('base64')
  assert.ok(html.includes("default-src 'none'; script-src 'sha256-" + digest + "'"))
  assert.ok(!html.includes(bait) && !html.includes(p.scene.notes))
  assert.equal(JSON.parse(data).approximations.at(-1),bait)
  assert.equal(openBoard(p).element('limits').textContent.endsWith(bait),true)
  assert.equal(preview(p),html)
  p.frames.pop()
  assert.throws(()=>preview(p),/complete frame/)
})

test('both aspect ratios preserve the sample, active object and absolute frame after random seeks', () => {
  for (const [width,height,direction] of [[1080,1920,'converge'],[1920,1080,'switchboard'],[1080,1920,'overflow']]) {
    const p = fixture()
    Object.assign(p.scene.format,{width,height})
    p.direction=direction
    const {studio,element} = openBoard(p)
    assert.equal(element('picture').width,width)
    assert.equal(element('picture').height,height)
    for (const f of [479,168,330,0,479,330,168]) {
      studio.seek(f)
      assert.equal(studio.frame,f)
      assert.equal(element('scrub').value,f)
      assert.equal(element('active').textContent,[p.frames[f].shot,...p.frames[f].active].join(' · '))
    }
    for (const f of [-1,480,5.5,NaN]) assert.throws(()=>studio.seek(f),/outside/)
    assert.equal(openBoard(p).studio.frame,0)
  }
})

test('refresh skips, fractional rates, stepping, pause and coincident hits use one frame clock', () => {
  const p = fixture()
  p.scene.format.rate = [30000,1001]
  const {studio,element,tick,key} = openBoard(p)
  element('play').onclick()
  tick(5600)
  assert.equal(studio.frame,167)
  tick(5606)
  assert.equal(studio.frame,168)
  element('play').onclick()
  assert.equal(element('play').textContent,'Play')
  element('hit').onclick()
  assert.equal(studio.frame,210)
  key('n')
  assert.equal(studio.frame,330)
  key('ArrowLeft')
  assert.equal(studio.frame,329)
  element('step').onclick()
  assert.equal(studio.frame,330)
  element('scrub').valueAsNumber=461
  element('scrub').oninput()
  assert.equal(studio.frame,461)
  key('End')
  element('step').onclick()
  assert.equal(studio.frame,479)
  key(' ')
  assert.equal(studio.frame,0)
  tick(16017)
  assert.equal(studio.frame,479)
  assert.equal(element('play').textContent,'Play')
})

test('note captures the paused sample and chosen object, even after another seek', async () => {
  const {studio,element,download} = openBoard(fixture())
  studio.seek(168)
  element('mark').onclick()
  assert.equal(element('save').disabled,true)
  studio.seek(330)
  const text = 'Move this edge <script>onclick()</script>'
  element('note').value=text
  element('note').oninput()
  assert.equal(element('save').disabled,false)
  element('save').onclick()
  assert.deepEqual(JSON.parse(await download().text()),{
    schema:1,kind:'frame-note',scene:'four-queues',revision:1,hash:'source-hash',
    direction:'converge',frame:168,shot:'jam',object:'seal',text
  })
})
