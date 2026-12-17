import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, readFileSync, writeFileSync, copyFileSync, symlinkSync, rmSync, readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {plan} from '../../studio/plan.mjs'

const fixture = JSON.parse(readFileSync(new URL('../../../product/studio-week/four-queues.json', import.meta.url)))
const entry = new URL('../../scripts/studio.mjs', import.meta.url)
function project(t, input = fixture) {
  const cwd = mkdtempSync(join(tmpdir(), 'Comp Room '))
  t.after(() => rmSync(cwd, {recursive:true, force:true}))
  copyFileSync(entry, join(cwd, 'studio.mjs'))
  const save = (file, data) => writeFileSync(join(cwd, file), JSON.stringify(data))
  const read = file => readFileSync(join(cwd, file), 'utf8')
  const run = (status, ...args) => {
    const r = spawnSync(process.execPath, ['studio.mjs', ...args], {cwd, encoding:'utf8'})
    assert.equal(r.status, status, r.stderr || r.stdout || r.error?.message)
    return status === 0 ? r.stdout : r.stderr
  }
  save('scene.json', input)
  return {cwd, run, read, save}
}

test('one standalone entry in both packages validates, plans and renders without source modules', t => {
  const {run, read} = project(t)
  assert.deepEqual(readFileSync(entry), readFileSync(new URL('../../../claude/comp-room/scripts/studio.mjs', import.meta.url)))
  assert.ok(readFileSync(entry).length <= 262144)
  assert.equal(JSON.parse(run(0, 'validate', 'scene.json')).ok, true)
  run(0, 'plan', 'scene.json', '--out', 'take 1.json')
  const first = read('take 1.json')
  assert.deepEqual(JSON.parse(first), JSON.parse(JSON.stringify(plan(fixture))))
  run(0, 'plan', 'scene.json', '--out', 'take 2.json')
  assert.equal(read('take 2.json'), first)
  run(0, 'preview', 'take 1.json', '--out', 'first cut')
  const page = read('first cut/index.html')
  assert.match(page, /canvas[^>]+id="picture"/)
  assert.ok(page.includes(plan(fixture).hash))
  run(3, 'preview', 'take 2.json', '--out', 'first cut')
  assert.equal(read('first cut/index.html'), page)
})

test('bad input and unsupported operations fail before creating a destination', t => {
  const broken = structuredClone(fixture)
  broken.objects[1].target = 'gone'
  const {run, cwd} = project(t, broken)
  assert.match(run(2, 'plan', 'scene.json', '--out', 'x'), /objects\[1\]\.target/)
  assert.match(run(2, 'validate', 'studio.mjs'), /JSON/)
  assert.match(run(2, 'render', 'scene.json', '--out', 'x'), /validate/)
  run(2, 'preview', 'scene.json', '--out', 'x')
  assert.deepEqual(readdirSync(cwd).sort(), ['scene.json', 'studio.mjs'])
})

test('the stamp enters below the crop, then hits the paper on frame 168', () => {
  for (const direction of ['converge','switchboard','overflow']) {
    const {frames} = plan({...fixture, direction})
    const {stamp, camera} = frames[150]
    const top = (stamp.at[1] - 0.06 - camera.at[1]) * camera.zoom + 0.5
    assert.ok(top > 1, direction)
    assert.equal(frames[168].stamp.press, 1)
    assert.deepEqual(frames[168].stamp.at, fixture.objects[2].at)
  }
})

test('a scene edit or a single computed frame edit invalidates the plan before preview', t => {
  const {run, save, cwd} = project(t)
  const receipt = plan(fixture)
  for (const edit of [
    p => p.scene.revision++, p => p.frames[168].sample++, p => p.hash = 'old',
  ]) {
    const copy = structuredClone(receipt)
    edit(copy)
    save('receipt.json', copy)
    assert.match(run(3, 'preview', 'receipt.json', '--out', 'board'), /stale/)
    assert.ok(!readdirSync(cwd).includes('board'))
  }
})

test('preserves existing files and refuses symlink conflicts', t => {
  const {run, read, cwd} = project(t)
  const before = read('scene.json')
  symlinkSync('scene.json', join(cwd, 'other.json'), 'file')
  for (const dest of ['scene.json', 'other.json']) run(3, 'plan', 'scene.json', '--out', dest)
  assert.equal(read('scene.json'), before)
  assert.equal(readdirSync(cwd).length, 3)
})

test('user text cannot close the preview data block', t => {
  const input = structuredClone(fixture)
  const bait = '</script><script>window.broken=true</script>'
  input.words[0].text = bait
  const {run, read} = project(t, input)
  run(0, 'plan', 'scene.json', '--out', 'safe.json')
  run(0, 'preview', 'safe.json', '--out', 'board')
  assert.ok(!read('board/index.html').includes(bait))
  assert.equal(JSON.parse(read('safe.json')).scene.words[0].text, bait)
})
