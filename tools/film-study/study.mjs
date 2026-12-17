// D2. The regions and thresholds belong to one approved local render. Never run the
// recipe on a different movie and mistake the output for a measurement of this one.
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { probeVideo, readFrames } from '../../plugin/runtime/dist/video/decode.js';
import { runCensus, runShots } from '../../plugin/runtime/dist/video/run-shots-census.js';
import { runTrack } from '../../plugin/runtime/dist/video/run-track.js';
import { runMoves } from '../../plugin/runtime/dist/video/run-moves.js';
import { FFPROBE, runTool } from '../../plugin/runtime/dist/operations/delivery-sound.js';

const proof = '01-red-x-then-wipe-then-tick';
// Keep this study tied to the approved bytes even if the proof catalog changes.
const sha256 = 'f2b15769cb06a0f5a7dec4fbc431ddfcbf2d38d00f464133563dcb5f99fcaf0b';
const strip = [0, 960, 1080, 192];
const save = (out, name, data) => writeFile(join(out, name), JSON.stringify(data, null, 2) + '\n', {flag: 'wx'});
const load = async path => JSON.parse(await readFile(path, 'utf8'));
const range = numbers => [Math.min(...numbers), Math.max(...numbers)];

function check(result) {
  if (!result?.ok) throw new Error(result?.error || 'Video operation unavailable');
  return result;
}

// Count pixels unlike BOTH settled states. An instantaneous replacement has no
// separator. Reject wide, disconnected or ambiguous peaks instead of linking them.
export function column(gray, before, after, width) {
  const counts = new Uint32Array(width);
  for (let i = 0; i < gray.length; i++) {
    if (Math.abs(gray[i] - before[i]) > 12 && Math.abs(gray[i] - after[i]) > 12) counts[i % width]++;
  }
  const threshold = gray.length / width / 2;
  const left = counts.findIndex(n => n >= threshold);
  const right = counts.findLastIndex(n => n >= threshold);
  if (left < 0 || right - left > 2 || (right - left === 2 && counts[left + 1] < threshold)) return null;
  return counts.indexOf(Math.max(...counts));
}

// A measurement needs a continuous, monotonically advancing edge that traverses
// the strip. Don't fill in skipped frames, repeated positions or shot boundaries.
export function crossing(xs, breaks = []) {
  const first = xs.findIndex(x => x !== null);
  const last = xs.findLastIndex(x => x !== null);
  if (first <= 0 || last >= xs.length - 1 || last - first < 3 ||
      xs[first] > 2 || xs[last] < strip[2] - 3 || breaks.some(f => f >= first && f <= last + 1)) return null;
  for (let f = first + 1; f <= last; f++) {
    const dx = xs[f] - xs[f - 1];
    if (xs[f] === null || !(dx > 0 && dx <= strip[2] / 10)) return null;
  }
  return { span: [first, last + 1], x: xs.slice(first, last + 1) };
}

async function edge(info, breaks) {
  const options = {crop: strip, width: strip[2], height: strip[3], gray: true};
  const end = info.frames - 1;
  let before, after;
  for await (const frame of readFrames(info, {...options, from:end, to:end})) after = frame.data;
  if (!after) throw new Error('No final frame to compare with the opening frame.');
  const xs = [];
  for await (const {data} of readFrames(info, {...options, from:0, to:end})) {
    before ??= data;
    xs.push(column(data, before, after, strip[2]));
  }
  return xs.length === info.frames ? crossing(xs, breaks) : null;
}

// One original shot. Only the onset of the same 24-frame pulse changes.
export function trial(offset) {
  const clear = 60;
  return {
    schema: 1, format: { width:1080, height:1920, rate:[30,1], frames:120, audio:false },
    intent: 'A lighthouse returns to service when its storm cover lifts.',
    art: 'Original shapes. Fixed night sky, ivory tower, dark lens at [540,680], distant buoy at [980,680]. No type.',
    cover: { rect:[380,525,320,310], motion:'Lift straight up. Linearly interpolate the bottom edge in pixels, holding outside the keys.', bottom:[[24,835],[clear,0]] },
    pulse: {
      at: clear + offset,
      shape: 'Amber beam from the lens to the buoy. Triangle vertices [540,680], [1000,590], [1000,770].',
      motion: 'Relative frame and percent brightness of lens and beam together. Linear between keys, zero outside.',
      keys: [[0,10],[9,100],[17,100],[23,10]]
    }
  };
}

export async function study(file, outDir) {
  const hash = createHash('sha256');
  for await (const bytes of createReadStream(file)) hash.update(bytes);
  if (hash.digest('hex') !== sha256) throw new Error('This study requires the pinned local proof.');
  const info = await probeVideo(file);
  if (!info || info.error || info.variableRate || info.nominalFps !== 30 || info.frames !== 180)
    throw new Error(info?.error || 'Expected 180 constant-rate frames at 30 fps. Check ffprobe.');
  const streams = await runTool(FFPROBE, ['-v','error','-show_entries','stream=codec_type','-of','json',file]);
  if (!streams || streams.failed) throw new Error('Unable to inspect stream types.');
  const audioStreams = JSON.parse(streams.stdout).streams.filter(s => s.codec_type === 'audio').length;
  await mkdir(outDir, {mode:0o700}); // Never overwrite an earlier study.
  const shots = check(await runShots({file,outDir,pictures:false}));
  const census = check(await runCensus({file,outDir,band:[0.12,0.96]}));
  const tracks = [];
  for (const [label, params] of [
    ['anchor', {region:[260,1740,380,100],ref:0,stage:true}],
    ['response', {region:[420,1470,240,240],ref:5,start:4,
      ink:{box:[460,1530,160,120],mask:{minChannel:[220,255]},curves:['size'],minPixels:8}}]
  ]) {
    const t = check(await runTrack({file,outDir:join(outDir,label),scaleRange:[0.9,1.1],...params},{workLong:288}));
    tracks.push({label,path:t.files.json});
  }
  const anchor = await load(tracks[0].path), response = await load(tracks[1].path);
  const breaks = [...shots.cuts, ...shots.swaps].map(c => c.frame)
    .concat(anchor.cuts, response.cuts, anchor.cadence.repeats, response.cadence.repeats);
  const sweep = await edge(info, breaks);
  const ink = response.inkFrames;
  const first = ink.findIndex(r => r.count > 0);
  if (!sweep || breaks.length || first <= 0 || ink.length !== 60 || ink.slice(first).some(r => !r.count) || anchor.frames.length !== info.frames ||
      anchor.match.matchedFrames !== info.frames || anchor.match.median < 0.95 || anchor.stage.gaps.length)
    throw new Error('Unmeasured handoff. Check cuts, repeats, tracking and masks in the private run.');
  const moves = check(await runMoves({tracks,shots:shots.files.json,census:census.files.json,outDir}));
  const gap = ink[first].index - sweep.span[1];
  if (gap <= 0 || gap > 12) throw new Error('No short clear interval to test. Inspect the evidence.');
  const measured = {
    schema:1, proof, sha256, video:shots.video, audioStreams,
    cuts:shots.cuts, swaps:shots.swaps, census:{band:census.band,step:census.window,labels:census.labels},
    anchor:{region:anchor.region,match:anchor.match,x:range(anchor.frames.map(f=>f.x)),y:range(anchor.frames.map(f=>f.y))},
    edge:{strip,...sweep}, response:{...response.ink,first:ink[first],lastChange:ink.findLast((r,i) => i && r.count !== ink[i-1].count).index},
    clearFrames:gap, channels:moves.moves.map(m => ({channel:m.channel,status:m.status})),
    limits:['The patch measures registration in one box.','The white stroke changes shape. A template opacity fit does not establish an opacity edit.','No sound timing measured.']
  };
  await save(outDir,'observations.json',measured);
  await save(outDir,'a.json',trial(-gap));
  await save(outDir,'b.json',trial(gap));
  return measured;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [file,flag,out,...extra] = process.argv.slice(2);
  if (!file || flag !== '--out' || !out || extra.length) {
    console.error('Usage: node tools/film-study/study.mjs MOVIE --out NEW_PRIVATE_DIRECTORY');
    process.exitCode = 2;
  } else {
    try {
      const result = await study(resolve(file), resolve(out));
      console.log(JSON.stringify({proof,clearFrames:result.clearFrames,plans:['a.json','b.json']}));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}
