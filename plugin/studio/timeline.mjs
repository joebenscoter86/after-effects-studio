import { readPcm16 } from './wav.mjs';
import { createHash } from 'node:crypto';

const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

// Screen positions from the same stage projection as the canvas. Presence
// measures centre inclusion only. The caller must check overlap in the picture.
// This function is also serialized into the local board.
export function landmarks(plan, f) {
  const frame = plan.frames[f];
  if (!Number.isInteger(f) || !frame) throw new RangeError('Frame outside this cut');
  const { shot, sample, camera } = frame;
  const { width, height } = plan.scene.format;
  const object = kind => plan.scene.objects.find(o => o.kind === kind);
  const points = [];
  function point(id, pos, active = true) {
    const at = pos.map((v, i) => (v - camera.at[i]) * camera.zoom + .5);
    points.push({ id, at, depth: points.length, visible: active && at.every(v => v >= 0 && v < 1) });
  }
  if (frame.imprint) {
    const mark = object('imprint');
    point(mark.id, mark.at);
  } else {
    for (const lane of plan.lanes) point(lane.id, lane.socket);
    const desk = object('desk');
    if (frame.operators) for (const person of frame.operators) point(person.id,person.at,frame.reveal>0);
    else point(desk.id + '/clerk', [desk.at[0] - Math.max(0, width - height) * .14 / width,
      desk.at[1] + .198], frame.reveal > 0);
    point(desk.id, desk.at);
    for (let i = frame.pages.length - 1; i >= 0; i--) {
      const p = frame.pages[i];
      point(p.id, p.at, p.scale > 0);
    }
    if (frame.flecks) for (const fleck of frame.flecks) point(fleck.id,fleck.at,fleck.scale>0);
    if (frame.stamp.visible) point(object('stamp').id, frame.stamp.at);
  }
  return { f, shot, sample, points };
}

// One thumbnail per shot. The whole-plan hash would discard unrelated shots.
// Keep timing, selected materials, rendering code and every visible sample in
// the key, including changes to an asset that is not shown in the midpoint.
export function previewRanges(plan, renderer) {
  const { scene, frames, direction, lanes, materials } = plan;
  return scene.shots.map(shot => {
    const [start, end] = shot.span;
    const samples = frames.slice(start, end);
    const isolated = samples.every(frame => frame.imprint);
    const key = digest({
      renderer, owner:scene.id, format:scene.format, style:scene.style, shot,
      sourceHash:scene.sourceHash, recipe:scene.recipeRevision, samples,
      art:isolated ? scene.objects.filter(o => o.kind === 'imprint') :
        { direction, lanes, materials, objects:scene.objects,
          events:scene.events.filter(e => (e.verb === 'stop' && e.hit < end) ||
            (e.verb === 'reveal' && samples.some(frame => frame.reveal > 0))) }
    });
    return {id:shot.id, span:[start, end], frame:start + Math.floor((end - start) / 2), key};
  });
}

export function changedRanges(before, after) {
  const known = new Set(before.map(item => item.key));
  return after.filter(item => !known.has(item.key)).map(({span}) => span);
}

export function sharedClock(plans, audio) {
  if (!Array.isArray(plans) || plans.length !== 3 || new Set(plans.map(p => p.direction)).size !== 3) {
    throw new TypeError('Compare needs three distinct treatments.');
  }
  const { format, words } = plans[0].scene;
  const schedule = plan => digest({
    format: plan.scene.format, words: plan.scene.words.map(w => [w.id,w.f]),
    hits: plan.hits.map(h => [h.id,h.f,h.sample]), cuts: plan.scene.shots.map(s => s.span)
  });
  const timing = schedule(plans[0]);
  if (plans.some(p => schedule(p) !== timing)) {
    throw new TypeError('All treatments need the same format, words, cuts and hits.');
  }
  return reviewClock({format, words, shots:plans[0].scene.shots}, audio);
}

// Pre-rendered pairs have one timing strip shared by construction.
export function reviewClock({format, words, shots}, audio) {
  const [num, den] = format.rate;
  const src = typeof audio === 'string' ? audio : audio?.src;
  if (audio !== undefined) verifyWav(src, format.audioHz, Math.round(format.frames * den * format.audioHz / num));
  const captions = audio?.captions === undefined ? words.map((word, i) => ({
    span:[word.f, Math.min(word.f + Math.round(num / den), words[i + 1]?.f ?? format.frames)],
    text:word.text
  })) : audio.captions;
  if (!Array.isArray(captions)) throw new TypeError('Expected captions as timed text intervals.');
  const [revealStart, revealEnd] = shots[2]?.span ?? [0,0];
  let last = 0;
  const cues = captions.map((cue,i) => {
    if (!Array.isArray(cue?.span) || cue.span.length !== 2 || !cue.span.every(Number.isSafeInteger) ||
        cue.span[0] < last || cue.span[0] >= cue.span[1] || cue.span[1] > format.frames ||
        typeof cue.text !== 'string' || !cue.text.trim()) {
      throw new TypeError('Invalid or overlapping caption at captions[' + i + '].');
    }
    last = cue.span[1];
    // Keep a phrase in one place across cuts, especially on the pullback
    // where moving a caption mid-sentence would expose or cover the clerk.
    const [start,end] = cue.span;
    const top = (start < revealEnd && end > revealStart) || start < shots[0].span[1];
    return {span:cue.span, text:cue.text, top};
  });
  return {src, cues, anchors:audio?.captions === undefined};
}

// Decode only local PCM data. ffmpeg WAVs may include LIST and padded chunks,
// so the data section is not assumed to start at byte 44.
function verifyWav(src, hz, samples) {
  const prefix = 'data:audio/wav;base64,';
  if (typeof src !== 'string' || !src.startsWith(prefix)) throw new TypeError('Expected an embedded PCM WAV.');
  const b64 = src.slice(prefix.length);
  const wav = Buffer.from(b64, 'base64');
  if (wav.toString('base64') !== b64) throw new TypeError('Malformed WAV data.');
  readPcm16(wav,hz,samples);
}
