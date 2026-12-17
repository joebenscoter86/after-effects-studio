import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const template = readFileSync(new URL('./critic.html', import.meta.url), 'utf8')
const cases = [
  {id: 'a1a1a1a1', sha256: 'a'.repeat(64)},
  {id: 'b2b2b2b2', sha256: 'b'.repeat(64)}
]
const fields = ['meaning', 'stance', 'subtext', 'craft', 'fit', 'sound', 'impact', 'polish', 'reason', 'earliest', 'preserve', 'repair', 'check']

function screening({storage = new Map(), order = cases, canSave = true} = {}) {
  const elements = new Map()
  const listeners = new Map()
  let now = 0
  let blob
  function el(id) {
    if (!elements.has(id)) elements.set(id, {
      id, hidden: true, value: '', listeners: new Map(),
      querySelector: () => ({focus() {}}),
      setCustomValidity(message) { this.invalid = Boolean(message) },
      reportValidity() { return !this.invalid },
      addEventListener(type, listener) { this.listeners.set(type, listener) },
      reset() {
        const inputs = id === 'first-form' ? ['impression'] : ['clarity', 'relation', 'severity', ...fields]
        for (const input of inputs) el(input).value = ''
      }
    })
    return elements.get(id)
  }
  const film = Object.assign(el('film'), {
    src: '', currentTime: 0, duration: 4, paused: true, ended: false, seeking: false,
    played: {length: 0},
    play() { this.paused = false; return Promise.resolve() },
    pause() { this.paused = true },
    load() { Object.assign(this, {currentTime: 0, ended: false, seeking: false, played: {length: 0}}) },
    getAttribute() { return this.src },
    removeAttribute() { this.src = '' }
  })
  const document = {
    hidden: false,
    getElementById: el,
    addEventListener(type, listener) { listeners.set(type, listener) },
    createElement: () => ({click() {}, remove() {}}),
    body: {append() {}}
  }
  vm.runInNewContext(template.match(/<script>([\s\S]*?)<\/script>/)[1].replace('__CASES__', JSON.stringify(order)), {
    document, window: {addEventListener() {}},
    performance: {now: () => now},
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem(key, value) {
        if (!canSave) throw new Error('storage denied')
        storage.set(key, value)
      }
    },
    FormData: class { get(id) { return el(id).value } },
    Blob, URL: {createObjectURL(value) { blob = value; return 'blob:test' }},
    setTimeout() {}
  })
  function end(ranges = [[0, 4]], wall = 4000) {
    now += wall
    Object.assign(film, {
      currentTime: 4, ended: true, paused: true,
      played: {length: ranges.length, start: i => ranges[i][0], end: i => ranges[i][1]}
    })
    film.listeners.get('ended')()
  }
  function submit(id) {
    const form = el(id)
    form.onsubmit({preventDefault() {}, currentTarget: form})
  }
  return {
    el, film, end, submit, storage, document,
    rows: () => JSON.parse(storage.values().next().value),
    showAgain: () => listeners.get('visibilitychange')(),
    output: async () => JSON.parse(await blob.text())
  }
}

test('uses one injected list with sibling media and no remote loading', () => {
  assert.equal(template.match(/__CASES__/g).length, 1)
  assert.match(template, /default-src 'none'; media-src file: 'self'/)
  assert.match(template, /If this were the first thing you got back, what would you do with it\?/)
  const page = screening()
  assert.equal(page.film.src, './a1a1a1a1.mp4')
  assert.equal(page.el('review').hidden, true)
  assert.equal(page.film.controls, false)
})

test('retries missing coverage, short elapsed time, mute, hidden page, and seek', () => {
  const page = screening()
  const start = () => page.el('watch').onclick()
  start()
  page.end([[0, 0.5], [2, 4]])
  start()
  page.end([[0, 4]], 200)
  start()
  page.film.muted = true
  page.film.listeners.get('volumechange')()
  start()
  page.document.hidden = true
  page.showAgain()
  page.document.hidden = false
  start()
  page.film.listeners.get('seeking')()
  assert.equal(page.el('first').hidden, true)
  assert.equal(page.el('intro').hidden, false)
  assert.deepEqual(page.rows()[0].interrupted.map(row => row.reason), [
    'Playback did not cover the full passage.',
    'Playback did not cover the full passage.',
    'Playback was muted.',
    'The screening went out of view.',
    'Playback moved to another position.'
  ])
  start()
  page.end()
  assert.equal(page.el('first').hidden, false)
  assert.equal(page.el('review').hidden, true)
  assert.equal(page.rows()[0].playback.ended, true)
})

test('locks the verbatim impression before replay and resumes in the exact order', () => {
  let page = screening()
  const {storage} = page
  page.el('impression').value = 'Skip this gate'
  page.submit('first-form')
  assert.equal(page.rows()[0].firstImpression, undefined)
  page.el('watch').onclick()
  page.end()
  page = screening({storage})
  assert.equal(page.el('first').hidden, false)
  const verbatim = '  My answer.\nNext line.  '
  page.el('impression').value = verbatim
  page.submit('first-form')
  assert.equal(page.el('review').hidden, false)
  assert.equal(page.film.controls, true)
  page.el('impression').value = 'Replacement attempt'
  page.submit('first-form')
  assert.equal(page.rows()[0].firstImpression.text, verbatim)
  page = screening({storage})
  assert.equal(page.el('review').hidden, false)
  const reversed = screening({storage, order: [...cases].reverse()})
  assert.equal(reversed.el('intro').hidden, false)
  assert.equal(reversed.film.src, './b2b2b2b2.mp4')
  assert.equal(storage.size, 2)
  screening({storage, order: [{...cases[0], sha256: 'c'.repeat(64)}, cases[1]]})
  assert.equal(storage.size, 3)
})

test('exports only after every passage has a complete response', async () => {
  const page = screening()
  page.el('export').onclick()
  await assert.rejects(page.output())
  for (const [index, severity] of ['optional', 'blocking'].entries()) {
    assert.equal(page.film.src, './' + cases[index].id + '.mp4')
    page.el('watch').onclick()
    page.end()
    page.el('impression').value = 'Impression ' + index
    page.submit('first-form')
    page.el('severity').value = severity
    page.submit('review-form')
    assert.equal(page.el('review').hidden, false)
    for (const id of fields) page.el(id).value = 'Observed beat'
    page.submit('review-form')
    assert.equal(page.el('review').hidden, false)
    page.el('clarity').value = 'clear'
    page.el('relation').value = 'distorts'
    if (index === 0) {
      page.submit('review-form')
      assert.equal(page.el('conflict').hidden, false)
      page.el('relation').value = 'contrast'
    }
    page.el('craft').value = ' '
    page.submit('review-form')
    assert.equal(page.el('review').hidden, false)
    page.el('craft').value = 'The motion hides the payoff'
    for (const field of ['stance', 'subtext', 'relation', 'sound', 'impact', 'polish', 'severity']) {
      const value = page.el(field).value
      page.el(field).value = ' '
      page.submit('review-form')
      assert.equal(page.el('review').hidden, false)
      page.el(field).value = value
    }
    page.submit('review-form')
  }
  assert.equal(page.el('finished').hidden, false)
  assert.equal(page.el('player').hidden, true)
  page.el('export').onclick()
  const result = await page.output()
  assert.equal(result.schema, 4)
  assert.deepEqual(result.responses.map(({id, sha256}) => ({id, sha256})), cases)
  assert.deepEqual(result.responses.map(row => row.firstImpression.text), ['Impression 0', 'Impression 1'])
  assert.deepEqual(result.responses.map(row => row.review.decision), ['keep', 'reject'])
  assert.deepEqual(result.responses.map(row => row.review.relation), ['contrast', 'distorts'])
  assert.equal(result.responses[0].review.severity, 'optional')
  assert.equal(result.responses[0].review.clarity, 'clear')
  assert.deepEqual(result.responses[1].playback.playedRanges, [[0, 4]])
  const resumed = screening({storage: page.storage})
  assert.equal(resumed.el('finished').hidden, false)
})

test('stops before playback when local storage is unavailable', () => {
  const page = screening({canSave: false})
  assert.equal(page.el('unavailable').hidden, false)
  assert.equal(page.el('intro').hidden, true)
  assert.equal(page.film.src, '')
})
