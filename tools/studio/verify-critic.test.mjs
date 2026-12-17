import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import test from 'node:test'
import {screening, checkResponses} from './verify-critic.mjs'

const movie = 'test fixture'
const entry = {protocol: 4, id: 'acb01234', sha256: createHash('sha256').update(movie).digest('hex'),
  start: 120, end: 300, note: 'Private rationale', target: 'secret'}
const answer = {id: entry.id, sha256: entry.sha256, playback: {
  startedAt: '2026-12-16T01:00:00Z', ended: true, visible: true, muted: false, volume: 1,
  rate: 1, wallSeconds: 6.2, duration: 6, position: 6, playedRanges: [[0, 6]]},
  firstImpression: {savedAt: '2026-12-16T01:00:10Z', text: 'Initial response'},
  review: {stance: 'Explaining', subtext: 'Here is how', relation: 'supports', severity: 'unknown', sound: 'Unavailable', polish: 'None', impact: 'Cannot tell', clarity: 'clear', meaning: 'Idea', craft: 'Timing', fit: 'Tone', savedAt: '2026-12-16T01:00:30Z', decision: 'abstain', reason: 'Unsure',
    earliest: 'None', preserve: 'None', repair: 'None', check: 'None'}}

test('operator data stays out and the exact private registration binds the folder', t => {
  const dir = mkdtempSync(join(tmpdir(), 'screen-'))
  t.after(() => rmSync(dir, {recursive: true, force: true}))
  const folder = join(dir, 'viewing')
  mkdirSync(folder)
  const manifest = join(dir, 'key.json')
  const video = join(folder, entry.id + '.mp4')
  const page = join(folder, 'index.html')
  writeFileSync(manifest, JSON.stringify([entry]))
  writeFileSync(video, movie)
  const frozen = screening(folder, manifest, 'prepare')
  const verify = () => screening(folder, manifest, frozen.registration)
  assert.deepEqual(verify(), frozen)
  const html = readFileSync(page, 'utf8')
  assert.doesNotMatch(html, /Private rationale|secret/)
  assert.throws(() => screening(folder, manifest, 'prepare'), /inventory/)
  writeFileSync(manifest, JSON.stringify([{...entry, target: 'other'}]))
  assert.throws(verify, /registered/)
  writeFileSync(manifest, JSON.stringify([entry]))
  writeFileSync(video, 'swapped')
  assert.throws(verify, /movie/)
  writeFileSync(video, movie)
  writeFileSync(page, html + ' ')
  assert.throws(verify, /player/)
  writeFileSync(page, html)
  writeFileSync(join(folder, '.extra'), 'Private rationale')
  assert.throws(verify, /inventory/)
})

test('accepts a complete abstention and rejects mismatches or missing observation', () => {
  const verify = row => checkResponses([entry], {schema: 4, responses: [row]})
  verify(answer)
  for (const patch of [{id: '00000000'}, {sha256: 'f'.repeat(64)},
    {review: {...answer.review, reason: '  '}}, {review: {...answer.review, decision: 'maybe'}},
    {firstImpression: {...answer.firstImpression, savedAt: answer.playback.startedAt}}]) {
    assert.throws(() => verify({...answer, ...patch}))
  }
  for (const patch of [{muted: true}, {visible: false}, {rate: 2}, {wallSeconds: 1},
    {playedRanges: [[0, 1], [2, 6]]}, {playedRanges: [[0, 5]]}, {duration: 4}]) {
    assert.throws(() => verify({...answer, playback: {...answer.playback, ...patch}}))
  }
})

test('clear can ship or fail, and a legacy receipt cannot bypass craft review', () => {
  const verify = (review, schema = 4) => checkResponses([entry], {schema, responses: [{...answer, review}]})
  for (const [severity, decision] of Object.entries({ready: 'keep', optional: 'keep', blocking: 'reject', unknown: 'abstain'})) {
    verify({...answer.review, severity, decision})
    for (const wrong of ['keep', 'reject', 'abstain'].filter(x => x !== decision)) {
      assert.throws(() => verify({...answer.review, severity, decision: wrong}))
    }
  }
  assert.throws(() => verify(answer.review, 3))
  assert.throws(() => verify(answer.review, 2))
  for (const field of ['stance', 'subtext', 'relation', 'clarity', 'meaning', 'craft', 'fit', 'severity', 'sound', 'polish', 'impact']) {
    assert.throws(() => verify({...answer.review, [field]: ' '}))
  }
  assert.throws(() => verify(answer.review, 1))
})

test('voice mismatches block delivery while intentional contrast can ship', () => {
  for (const [severity, decision] of Object.entries({ready: 'keep', optional: 'keep', blocking: 'reject', unknown: 'abstain'})) {
    for (const relation of ['supports', 'contrast', 'distorts', 'unresolved']) {
      const review = {...answer.review, severity, decision, relation}
      const verify = () => checkResponses([entry], {schema: 4, responses: [{...answer, review}]})
      if ((relation === 'distorts' && severity !== 'blocking') ||
          (relation === 'unresolved' && decision === 'keep')) assert.throws(verify, /voice/)
      else verify()
    }
  }
})
