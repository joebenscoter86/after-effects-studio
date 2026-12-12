import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { record, sync, check, sha256File } from '../proof-videos.mjs';

// A repository root with three proof folders: 01 rendered (with a reference), 02 a still only, 03 unproven.
function repo() {
  const root = fs.mkdtempSync(path.join(tmpdir(), 'proof-videos-'));
  const put = (rel, text) => { fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.writeFileSync(path.join(root, rel), text); };
  put('s/vid/proof/01/build.mov', 'accepted render');
  put('s/vid/proof/01/reference.mp4', 'tutorial');
  put('s/vid/proof/01/build.png', 'png');
  put('s/vid/proof/02/build.png', 'png');
  put('s/vid/proof/03/build.mov', 'never accepted');
  const catalog = { recipes: [
    { id: '01-rendered', status: 'proven' },
    { id: '02-still', status: 'proven' },
    { id: '03-unproven', status: 'unproven' },
  ] };
  const stills = { '01-rendered': 's/vid/proof/01/build.png', '02-still': 's/vid/proof/02/build.png', '03-unproven': 's/vid/proof/03/build.png' };
  return { root, put, catalog, stills };
}
const copy = (src, dst) => fs.copyFileSync(src, dst);

test('record pins the render in the proof folder with its checksum, and a still-only proof as a still', () => {
  const { root, catalog, stills } = repo();
  const r = record({ catalog, stills, root, today: '2026-12-11' });
  assert.deepEqual(r.added.sort(), ['01-rendered', '02-still']);
  assert.deepEqual(r.manifest['01-rendered'], {
    video: 's/vid/proof/01/build.mov', sha256: sha256File(path.join(root, 's/vid/proof/01/build.mov')),
    reference: 's/vid/proof/01/reference.mp4', still: 's/vid/proof/01/build.png', recorded: '2026-12-11',
  });
  assert.deepEqual(r.manifest['02-still'], { still: 's/vid/proof/02/build.png', recorded: '2026-12-11' });
  assert.equal(r.manifest['03-unproven'], undefined, 'an unproven recipe is never pinned');
  assert.deepEqual(record({ catalog, stills, root, ids: ['03-unproven'] }).refused, [{ id: '03-unproven', why: 'not proven in the drafts' }]);
});

test('a rebuild after acceptance never replaces the pin unless asked', () => {
  const { root, put, catalog, stills } = repo();
  const first = record({ catalog, stills, root }).manifest;
  put('s/vid/proof/01/build.mov', 'a later rebuild');
  const again = record({ catalog, stills, root, manifest: first });
  assert.deepEqual(again.kept.sort(), ['01-rendered', '02-still']);
  assert.equal(again.manifest['01-rendered'].sha256, first['01-rendered'].sha256);
  const replaced = record({ catalog, stills, root, manifest: first, ids: ['01-rendered'], replace: true });
  assert.notEqual(replaced.manifest['01-rendered'].sha256, first['01-rendered'].sha256);
});

test('--video pins a render kept outside the proof folder', () => {
  const { root, put, catalog, stills } = repo();
  put('s/proof/mobile/batch1-vid-02.mp4', 'phone render');
  const r = record({ catalog, stills, root, ids: ['02-still'], videoFor: { '02-still': 's/proof/mobile/batch1-vid-02.mp4' } });
  assert.equal(r.manifest['02-still'].video, 's/proof/mobile/batch1-vid-02.mp4');
});

test('sync copies only a matching source, and keeps the copy when the source changes or goes', () => {
  const { root, put, catalog, stills } = repo();
  const out = fs.mkdtempSync(path.join(tmpdir(), 'proof-videos-out-'));
  const { manifest } = record({ catalog, stills, root });
  let r = sync({ manifest, out, root, copy });
  assert.deepEqual(Object.fromEntries(r.report.map((x) => [x.id, x.state])), { '01-rendered': 'copied', '02-still': 'still' });
  assert.equal(fs.readFileSync(path.join(out, '01-rendered.mp4'), 'utf8'), 'accepted render');
  assert.equal(r.index.recipes['01-rendered'].ref, 'refs/01-rendered.mp4');
  assert.equal(r.index.recipes['01-rendered'].proofDir, 's/vid/proof/01', 'outside channel-study the path is kept whole');
  assert.equal(r.index.recipes['02-still'].proofDir, 's/vid/proof/02');
  assert.equal(sync({ manifest, out, root, copy }).report[0].state, 'current');

  put('s/vid/proof/01/build.mov', 'a later rebuild');
  r = sync({ manifest, out, root, copy });
  assert.equal(r.report[0].state, 'source-changed');
  assert.equal(fs.readFileSync(path.join(out, '01-rendered.mp4'), 'utf8'), 'accepted render', 'the accepted copy is kept');
  assert.equal(r.index.recipes['01-rendered'].video, '01-rendered.mp4');
  assert.equal(r.index.recipes['01-rendered'].sourceChanged, true);

  fs.rmSync(path.join(root, 's/vid/proof/01/build.mov'));
  r = sync({ manifest, out, root, copy });
  assert.equal(r.report[0].state, 'source-missing');
  assert.equal(r.index.recipes['01-rendered'].video, '01-rendered.mp4');
});

test('check names unpinned proven recipes and pinned sources that changed', () => {
  const { root, put, catalog, stills } = repo();
  const { manifest } = record({ catalog, stills, root, ids: ['01-rendered'] });
  put('s/vid/proof/01/build.mov', 'a later rebuild');
  assert.deepEqual(check({ catalog, manifest, root }), { unpinned: ['02-still'], changed: ['01-rendered'], missing: [] });
});
