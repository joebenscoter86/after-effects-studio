import test from 'node:test';
import assert from 'node:assert/strict';
import { trial } from '../study.mjs';
import { exposure } from '../lighthouse.mjs';

test('the cover and the light have independent clocks, with no other timing change', () => {
  const controls = [-4,4].map(offset => {
    const p = trial(offset);
    return Array.from({length:p.format.frames}, (_, f) => exposure(p,f));
  });
  for (const samples of controls) {
    assert.deepEqual(samples.map(x=>x.bottom),controls[0].map(x=>x.bottom));
    assert.equal(samples.findIndex(x=>x.bottom<=0),60);
    assert.equal(samples.filter(x=>x.light>0).length,24);
  }
  assert.deepEqual(controls.map(samples=>samples.findIndex(x=>x.light>0)),[56,64]);
  assert.deepEqual(controls[0].slice(56,80).map(x=>x.light),controls[1].slice(64,88).map(x=>x.light));
  assert.deepEqual(controls[0].slice(88),controls[1].slice(88));
  assert.throws(()=>exposure(trial(4),120),RangeError);
});
