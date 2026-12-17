import assert from 'node:assert/strict';
import { test } from 'node:test';
import { access, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { column, crossing, study, trial } from '../study.mjs';

const width = 1080;
const solid = luma => new Uint8Array(width * 4).fill(luma);
const before = solid(32), after = solid(206);
const observe = frame => column(frame, before, after, width);
function separator(x) {
  const frame = before.slice();
  for (let row = 0; row < 4; row++) {
    frame.fill(206, row * width, row * width + x);
    frame[row * width + x] = 116;
  }
  return frame;
}
const sweep = [before, ...Array.from({length:25}, (_,i) => separator(Math.min(width-1,i*45))), after];

test('a continuous separator ends on the first clear frame, without inventing samples', () => {
  const measured = crossing(sweep.map(observe));
  assert.deepEqual(measured.span, [1,26]);
  assert.equal(measured.x.length, 25);
  assert.deepEqual([measured.x[0],measured.x[12],measured.x.at(-1)], [0,540,1079]);
});

test('a held clip, a cut and a flash have no motion path', () => {
  for (const frames of [[before,before,before,before], [before,before,after,after], [before,solid(255),before]]) {
    assert.equal(crossing(frames.map(observe)), null);
  }
  assert.equal(crossing(sweep.map(observe), [15]), null);
});

test('a repeated position, missing sample, reversal or implausible jump breaks the trace', () => {
  for (const frame of [sweep[9], before, sweep[8], separator(800)]) {
    assert.equal(crossing(sweep.with(10,frame).map(observe)), null);
  }
});

test('a different input is refused before any study files are written', async t => {
  const temp = await mkdtemp(join(tmpdir(), 'film-study-'));
  t.after(() => rm(temp, {recursive:true,force:true}));
  const file = join(temp,'other.mov'), out = join(temp,'output');
  await writeFile(file, 'wrong version');
  await assert.rejects(study(file,out), /pinned/);
  await assert.rejects(access(out), {code:'ENOENT'});
});

test('the lighthouse studies differ only in the pulse onset, four frames either side of clearance', () => {
  const a = trial(-4), b = trial(4);
  const clear = a.cover.bottom.at(-1)[0];
  assert.equal(a.pulse.at, clear - 4);
  assert.equal(b.pulse.at, clear + 4);
  assert.ok(b.pulse.at + b.pulse.keys.at(-1)[0] < b.format.frames);
  a.pulse.at = b.pulse.at;
  assert.deepEqual(a,b);
});
