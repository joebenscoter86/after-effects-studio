import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = path => readFileSync(new URL('../../../' + path, import.meta.url), 'utf8');
const fixture = JSON.parse(read('product/studio-week/four-queues.json'));
const proposals = () => JSON.parse(read('product/studio-week/treatments.json'));

test('three standalone scenes preserve the shared clock, contacts, stage, palette and locked shot', () => {
  const { schema, brief, treatments } = proposals();
  assert.equal(schema, 1);
  assert.equal(brief.intent, fixture.intent);
  assert.deepEqual(treatments.map(t => t.id), ['converge', 'overflow', 'switchboard']);
  for (const { id, scene } of treatments) {
    assert.equal(scene.direction, id);
    const { direction, shots, ...rest } = scene;
    const { shots: expected, ...shared } = fixture;
    assert.deepEqual(rest, shared, id);
    assert.deepEqual(shots.map(({ aim, ...s }) => s), expected.map(({ aim, ...s }) => s), id);
    assert.deepEqual(shots.at(-1), expected.at(-1), id);
  }
});

test('reviewers have a choice, a specific middle and a bounded original-art sketch for each scene', () => {
  const { choice, treatments } = proposals();
  assert.ok(treatments.some(t => t.id === choice.id) && choice.reason && choice.condition);
  for (const key of ['premise', 'opening', 'withheld', 'change', 'midpoint', 'payoff', 'hardestShot']) {
    const ideas = treatments.map(t => t[key].trim());
    assert.ok(ideas.every(Boolean), key);
    assert.equal(new Set(ideas).size, treatments.length, key);
  }
  for (const t of treatments) {
    assert.ok(t.preservedObject && t.choose && t.reject && t.art.length, t.id);
    const { minutes: [low, high], usd, scope } = t.estimate;
    assert.ok(scope && low > 0 && low <= high, t.id);
    assert.deepEqual(usd, [0, 0], t.id);
  }
});

test('both packages index the same self-contained direction guide by its actual hash', () => {
  const guide = read('plugin/library/language/studio-direction.md');
  const digest = createHash('sha256').update(guide).digest('hex');
  for (const root of ['plugin', 'claude/comp-room']) {
    const { documents } = JSON.parse(read(root + '/library/manifest.json'));
    const entries = documents.filter(doc => doc.id === 'studio-direction');
    assert.equal(entries.length, 1, root);
    assert.equal(entries[0].sha256, digest, root);
    assert.equal(read(root + '/library/' + entries[0].path), guide, root);
  }
});
