import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { picturePair } from '../../../plugin/studio/preview.mjs';

const first = Buffer.from([255,216,255,224,1]);
const second = Buffer.from([255,216,255,224,2]);
const fixture = () => ({
  id:'pilot', format:{width:360,height:640,rate:[30,1],frames:6,audioHz:48000},
  shots:[{id:'cover',span:[0,4]},{id:'signal',span:[4,6]}],hits:[0,4],
  views:['a','b'].map((direction,i)=>({
    direction, title:'Test ' + direction,
    pictures: Array.from({length:6}, (_,f)=>f<4+i ? first : second)
  }))
});
const board = html => JSON.parse(html.match(/<script type="application\/json" id="plan">([^<]+)<\/script>/)[1]);

test('two rendered views share the P2 clock, frame-note anchors and repeated JPEGs', () => {
  const pair = fixture();
  const html = picturePair(pair);
  const {versions,images,clock} = board(html);
  assert.equal(images.length, 2);
  assert.equal(versions.length, 2);
  assert.deepEqual(clock.cues, []);
  assert.deepEqual(versions.map(v=>v.frames[4].picture), [1,0]);
  assert.deepEqual(versions.map(v=>v.frames[4].shot), ['signal','signal']);
  assert.deepEqual(versions.map(v=>v.frames[4].sample), [6400,6400]);
  pair.views[0].pictures[4] = first;
  const next = board(picturePair(pair));
  assert.notEqual(next.versions[0].hash,versions[0].hash);
  assert.equal(next.versions[1].hash,versions[1].hash);
});

test('pair data stays inert and only the bundled player is authorized', () => {
  const pair = fixture();
  pair.views[0].title = '</script><script>alert(1)</script>';
  const html = picturePair(pair);
  assert.ok(!html.includes(pair.views[0].title));
  assert.equal(board(html).versions[0].title, pair.views[0].title);
  const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
  assert.ok(html.includes("script-src 'sha256-" + createHash('sha256').update(script).digest('base64') + "'"));
  assert.throws(()=>picturePair(pair,{src:'https://invalid.example/guide.wav'}), /WAV/);
});

test('an incomplete pair, mismatched pictures, broken clock or external media fails closed', () => {
  for (const damage of [
    p=>p.views.pop(), p=>p.views[0].pictures.pop(), p=>p.views[1].direction='a',
    p=>p.shots[1].span[0]++, p=>p.hits.push(6), p=>p.format.rate[0]=0,
    p=>p.views[0].pictures[0]='https://invalid.example/frame.jpg'
  ]) {
    const pair = fixture();
    damage(pair);
    assert.throws(()=>picturePair(pair), TypeError);
  }
});
