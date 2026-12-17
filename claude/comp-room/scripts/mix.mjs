// Generated from plugin/studio/ by scripts/build.mjs. Edit the sources.

// ../studio/mixer.mjs
import { readFileSync, writeFileSync, mkdirSync, lstatSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// ../studio/wav.mjs
function readPcm16(wav2, hz2, samples) {
  const tag = (i) => wav2.toString("ascii", i, i + 4);
  if (!Buffer.isBuffer(wav2) || wav2.length < 44 || tag(0) !== "RIFF" || tag(8) !== "WAVE" || wav2.readUInt32LE(4) + 8 !== wav2.length) throw new TypeError("Malformed WAV data.");
  let block, size, offset;
  for (let i = 12; i + 8 <= wav2.length; ) {
    const length = wav2.readUInt32LE(i + 4);
    if (i + 8 + length > wav2.length) throw new TypeError("Truncated WAV data.");
    if (tag(i) === "fmt ") {
      if (block || length < 16 || wav2.readUInt16LE(i + 8) !== 1 || ![1, 2].includes(wav2.readUInt16LE(i + 10)) || wav2.readUInt32LE(i + 12) !== hz2 || wav2.readUInt16LE(i + 22) !== 16) throw new TypeError("Use 16-bit PCM WAV at " + hz2 + " Hz.");
      block = wav2.readUInt16LE(i + 10) * 2;
      if (wav2.readUInt16LE(i + 20) !== block || wav2.readUInt32LE(i + 16) !== block * hz2) {
        throw new TypeError("Invalid WAV channel alignment.");
      }
    }
    if (tag(i) === "data") {
      if (size !== void 0) throw new TypeError("Use one continuous audio stream.");
      size = length;
      offset = i + 8;
    }
    i += 8 + length + (length & 1);
  }
  if (!block || size !== samples * block) throw new TypeError("WAV length must equal the entire cut (" + samples + " samples).");
  return { channels: block / 2, pcm: wav2.subarray(offset, offset + size) };
}
function writePcm16(pcm2, hz2, channels) {
  const bytes = pcm2.length * 2;
  const wav2 = Buffer.alloc(44 + bytes);
  wav2.write("RIFF", 0);
  wav2.writeUInt32LE(36 + bytes, 4);
  wav2.write("WAVEfmt ", 8);
  wav2.writeUInt32LE(16, 16);
  wav2.writeUInt16LE(1, 20);
  wav2.writeUInt16LE(channels, 22);
  wav2.writeUInt32LE(hz2, 24);
  wav2.writeUInt32LE(hz2 * channels * 2, 28);
  wav2.writeUInt16LE(channels * 2, 32);
  wav2.writeUInt16LE(16, 34);
  wav2.write("data", 36);
  wav2.writeUInt32LE(bytes, 40);
  for (let i = 0; i < pcm2.length; i++) wav2.writeInt16LE(pcm2[i], 44 + 2 * i);
  return wav2;
}

// ../studio/sound.mjs
import { createHash } from "node:crypto";

// ../studio/cues.mjs
var record = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
function contactFrames(plan, event) {
  const { hit, span: [, end] } = event;
  const contacts = /* @__PURE__ */ new Set([hit]);
  if (plan.contacts) {
    for (const c of plan.contacts) if (c.event === event.id) contacts.add(c.f);
    return [...contacts].sort((a, b) => a - b);
  }
  if (event.verb === "feed") {
    const turns = Math.min(10, plan.lanes.length * 2);
    for (let i = 1; i < turns; i++) {
      const f = hit + Math.round((end - hit) * 0.93 * (1 - (1 - i / turns) ** 1.55));
      if (f < end) contacts.add(f);
    }
  } else if (event.verb === "stack") {
    const atRest = new Map(plan.frames[end - 1].pages.filter((p) => !p.stamped).map((p) => [p.id, p.at]));
    for (let f = hit; f < end; f++) {
      for (const p of plan.frames[f].pages) {
        const at = atRest.get(p.id);
        if (at && at[0] === p.at[0] && at[1] === p.at[1]) {
          contacts.add(f);
          atRest.delete(p.id);
        }
      }
    }
  }
  return [...contacts].sort((a, b) => a - b);
}
function cues(plan, edits = {}) {
  if (!record(edits)) throw new TypeError("Sound edits must be keyed by hit ID.");
  const { format: format2, events } = plan.scene;
  const { frames, rate: [num, den], audioHz } = format2;
  const sampleAt = (frame) => Math.round(frame * den * audioHz / num);
  const total = sampleAt(frames);
  if (audioHz < 8e3 || audioHz > 192e3 || total < 1 || total > 8388608) {
    throw new TypeError("Sound needs 8\u2013192 kHz and at most 8,388,608 samples per channel.");
  }
  const result = [];
  for (const hit of plan.hits) {
    const material = plan.materials?.lanes === "metal" && ["feed", "stack"].includes(hit.verb) ? "metal" : hit.cue ?? (hit.verb === "feed" ? "paper" : void 0);
    if (!material) continue;
    const event = events.find((e) => e.id === hit.id);
    if (!event || event.hit !== hit.f || hit.sample !== sampleAt(hit.f) || !["paper", "wood", "metal"].includes(material)) {
      throw new TypeError("Unsupported or stale sound hit " + hit.id + ".");
    }
    const edit = Object.hasOwn(edits, hit.id) ? edits[hit.id] : {};
    if (!record(edit) || Object.keys(edit).some((k) => !["gainDb", "offsetFrames", "muted"].includes(k))) {
      throw new TypeError("Invalid sound edit for " + hit.id + ". Use gainDb, offsetFrames or muted.");
    }
    const { offsetFrames = 0, gainDb = 0, muted = false } = edit;
    if (plan.contacts && offsetFrames < 0) throw new TypeError("Contact sounds cannot precede the collision.");
    if (!Number.isSafeInteger(offsetFrames) || !Number.isFinite(gainDb) || gainDb < -90 || gainDb > 12 || typeof muted !== "boolean") {
      throw new TypeError("Invalid edit for " + hit.id + ". Use integer frames, \u221290 to +12 dB and a boolean mute.");
    }
    const contacts = contactFrames(plan, event).map((f) => {
      const frame = f + offsetFrames;
      if (frame < 0 || frame >= frames || sampleAt(frame) >= total) {
        throw new TypeError("Sound edit for " + hit.id + " moves a contact outside the cut.");
      }
      return { frame, sample: sampleAt(frame) };
    });
    result.push({
      id: hit.id,
      object: hit.object,
      verb: hit.verb,
      material,
      inferred: !hit.cue,
      hit: hit.f,
      ...contacts[0],
      offsetFrames,
      gainDb,
      muted,
      contacts
    });
  }
  for (const id2 of Object.keys(edits)) {
    if (!result.some((cue) => cue.id === id2)) throw new TypeError("Unknown sound cue " + id2 + ".");
  }
  return result;
}

// ../studio/foley.mjs
var tau = 2 * Math.PI;
function random(name) {
  let state = 2166136261;
  for (const c of name) state = Math.imul(state ^ c.charCodeAt(0), 16777619);
  return () => {
    state = Math.imul(1664525, state) + 1013904223 >>> 0;
    return state / 4294967296;
  };
}
function band(hz2, low, high) {
  let a = 0, b = 0;
  const smooth = 1 - Math.exp(-tau * high / hz2);
  const reject = 1 - Math.exp(-tau * low / hz2);
  return (x) => {
    a += smooth * (x - a);
    b += reject * (a - b);
    return a - b;
  };
}
function wood(buffer, hz2, rng) {
  const crack = band(hz2, 900, 7200);
  const hollow = band(hz2, 220, 1100);
  for (let i = 0; i < buffer.length; i++) {
    const t = i / hz2;
    const noise = rng() * 2 - 1;
    const strike = 1.14 * crack(noise) * Math.exp(-245 * t) + 0.82 * hollow(noise) * Math.exp(-71 * t);
    const body = 0.82 * Math.sin(tau * (113 * t + 0.79 * (1 - Math.exp(-93 * t)))) * Math.exp(-24 * t);
    const grain = 0.51 * Math.sin(tau * 288 * t + 0.8) * Math.exp(-31 * t) + 0.47 * Math.sin(tau * 473 * t) * Math.exp(-51 * t) + 0.29 * Math.sin(tau * 914 * t + 1.7) * Math.exp(-66 * t) + 0.15 * Math.sin(tau * 2146 * t) * Math.exp(-107 * t);
    buffer[i] = strike + body + grain;
  }
}
function paper(buffer, hz2, rng, feed) {
  const edge = band(hz2, 1450, 9300);
  const brush = band(hz2, 480, 4100);
  const rate = 0.88 + rng() * 0.24;
  const slap = 365 + rng() * 230;
  const wrinkles = Array.from({ length: 9 }, () => ({
    time: 9e-3 + rng() * 0.072,
    level: 0.18 + rng() * 0.81,
    decay: 160 + rng() * 230
  })).sort((a, b) => a.time - b.time);
  for (let i = 0; i < buffer.length; i++) {
    const t = i / hz2 * rate;
    let flick = 0.71 * Math.exp(-239 * t);
    for (const wrinkle of wrinkles) {
      if (wrinkle.time > t) break;
      flick += wrinkle.level * Math.exp(-wrinkle.decay * (t - wrinkle.time));
    }
    const air = Math.sin(Math.PI * Math.min(1, t / 0.16)) ** 1.25;
    const slip = air * (0.65 + 0.27 * Math.sin(tau * 28 * t) + 0.11 * Math.sin(tau * 43 * t));
    const snap = (feed ? 0.28 : 0.56) * Math.sin(tau * slap * t + 0.4) * Math.exp(-89 * t);
    buffer[i] = snap + edge(rng() * 2 - 1) * flick + brush(rng() * 2 - 1) * slip;
  }
}
function foley(cue, index, hz2) {
  const heavy = cue.material === "wood";
  const feed = cue.verb === "feed";
  const rng = random(cue.id + "/" + index);
  const source2 = new Float32Array(Math.round(hz2 * (heavy ? 0.34 : 0.213)));
  if (cue.material === "metal") {
    for (let i = 0; i < source2.length; i++) {
      const t = i / hz2;
      source2[i] = (rng() - 0.5) * Math.exp(-410 * t) + Math.sin(tau * 479 * t + 0.1) * Math.exp(-32 * t) + 0.57 * Math.sin(tau * 1527 * t + 0.3) * Math.exp(-24 * t);
    }
  } else if (heavy) wood(source2, hz2, rng);
  else paper(source2, hz2, rng, feed);
  const target = heavy ? 0.45 : (feed ? 0.097 : 0.15) * (0.83 + 0.23 * rng());
  for (const [delay, gain2] of [[0.011, 0.088], [0.023, 0.051], [0.047, 0.025]]) {
    const samples = Math.round(hz2 * delay);
    for (let i = source2.length - 1; i >= samples; i--) source2[i] += source2[i - samples] * gain2;
  }
  let peak = 0;
  for (const x of source2) peak = Math.max(peak, Math.abs(x));
  const factor = 32767 * target * 10 ** (cue.gainDb / 20) / peak;
  return Int32Array.from(source2, (value, i) => Math.round(value * factor * Math.min(1, (source2.length - i - 1) / (hz2 * 7e-3))));
}

// ../studio/sound.mjs
var digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
function verifyPeak(track, name) {
  let peak = 0;
  for (const value of track) {
    if (value < -32768 || value > 32767) {
      throw new TypeError(name + " would clip. Lower the cue gain or supply a quieter dialogue track.");
    }
    peak = Math.max(peak, Math.abs(value));
  }
  return peak / 32768;
}
function sound(plan, { dialogue, edits, mute = false } = {}) {
  if (typeof mute !== "boolean") throw new TypeError("Expected a boolean master mute.");
  const schedule = cues(plan, edits);
  const { frames, rate, audioHz } = plan.scene.format;
  const samples = Math.round(frames * rate[1] * audioHz / rate[0]);
  const input2 = dialogue === void 0 ? null : readPcm16(dialogue, audioHz, samples);
  const channels = input2?.channels ?? 1;
  const files = {};
  const stems = {};
  const tracks = { paper: new Int32Array(samples), wood: new Int32Array(samples) };
  if (schedule.some((cue) => cue.material === "metal")) tracks.metal = new Int32Array(samples);
  function expand(mono) {
    return channels === 1 ? mono : Int32Array.from({ length: mono.length * 2 }, (_, i) => mono[i >> 1]);
  }
  for (const [position, cue] of schedule.entries()) {
    const track = tracks[cue.material];
    const waves = cue.contacts.map((contact, index) => {
      const wave = foley(cue, index, audioHz);
      contact.samples = Math.min(wave.length, samples - contact.sample);
      contact.tailTrimmed = contact.samples !== wave.length;
      return wave;
    });
    const last = cue.contacts.at(-1);
    const clip = new Int32Array(last.sample + last.samples - cue.sample);
    if (!mute && !cue.muted) {
      for (const [index, contact] of cue.contacts.entries()) {
        const start = contact.sample - cue.sample;
        for (let i = 0; i < contact.samples; i++) clip[start + i] += waves[index][i];
      }
    }
    for (let i = 0; i < clip.length; i++) track[cue.sample + i] += clip[i];
    const name = "cue-" + String(position + 1).padStart(2, "0");
    Object.assign(cue, save2(name, expand(clip)), { samples: clip.length });
  }
  const mix = new Int32Array(samples * channels);
  function save2(name, pcm2) {
    const peak = verifyPeak(pcm2, name);
    const file2 = name + ".wav";
    files[file2] = writePcm16(pcm2, audioHz, channels);
    return { file: file2, peak, sha256: digest(files[file2]) };
  }
  if (input2 && !mute) {
    for (let i = 0; i < mix.length; i++) mix[i] = input2.pcm.readInt16LE(i * 2);
  }
  stems.dialogue = save2("dialogue", mix);
  for (const [name, mono] of Object.entries(tracks)) {
    const stem = expand(mono);
    stems[name] = save2(name, stem);
    for (let i = 0; i < mix.length; i++) mix[i] += stem[i];
  }
  const master = save2("mix", mix);
  const active = schedule.filter((cue) => !mute && !cue.muted).sort((a, b) => a.sample - b.sample);
  const markers = active.map((cue) => ({ frame: cue.frame, label: cue.id }));
  const syncEvents = active.map((cue) => ({ name: cue.id, time: cue.sample / audioHz }));
  files["markers.json"] = Buffer.from(JSON.stringify(markers, null, 2) + "\n");
  const manifest = {
    schema: 1,
    scene: plan.scene.id,
    revision: plan.scene.revision,
    planHash: plan.hash,
    rate,
    frames,
    audioHz,
    samples,
    channels,
    pcmBits: 16,
    mute,
    dialogue: input2 ? { sha256: digest(dialogue) } : null,
    source: tracks.metal ? "Original synthesized metal and wood" : "Original synthesized paper and wood",
    cues: schedule,
    stems,
    master,
    markers,
    syncEvents
  };
  return { manifest, files };
}

// ../studio/spot.mjs
import { createHash as createHash2 } from "node:crypto";
import { promisify as promisify2 } from "node:util";
import { execFile as execFile2 } from "node:child_process";

// ../studio/portrait.mjs
import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
var execute = promisify(execFile);

// ../studio/spot.mjs
var run = promisify2(execFile2);
var need = (ok, reason) => {
  if (!ok) throw new TypeError(reason);
};
var sha = (data) => createHash2("sha256").update(data).digest("hex");
var seal = (data) => ({ ...data, hash: sha(JSON.stringify(data)) });
function verify(value, kind) {
  const { hash: hash2, ...rest } = value ?? {};
  need(
    rest.schema === 1 && rest.kind === kind && sha(JSON.stringify(rest)) === hash2,
    "Changed or missing " + kind + ". Return to the original inputs."
  );
}
var print = (o) => JSON.stringify(o, null, 2) + "\n";

// ../studio/mixer.mjs
var hz = 48e3;
var check = (ok, m) => {
  if (!ok) throw new TypeError(m);
};
var range = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
var int = (v, a, b) => Number.isSafeInteger(v) && range(v, a, b);
var id = (s) => typeof s === "string" && /^[a-z][a-z0-9-]{0,59}$/.test(s);
var keys = (p, names2) => check(p && Object.getPrototypeOf(p) === Object.prototype && Object.keys(p).every((k) => names2.split(" ").includes(k)), "Check fields " + names2);
var get = (path) => JSON.parse(readFileSync(path));
var hash = (p) => sha(readFileSync(p));
var save = (path, data) => writeFileSync(path, Buffer.isBuffer(data) ? data : print(data), { mode: 384, flag: "wx" });
var gain = (db2) => 10 ** (db2 / 20);
var db = (x) => 20 * Math.log10(Math.max(1e-6, x));
var radians = 2 * Math.PI;
var soft = (t) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, t)));
var unit = (x) => Math.max(-32768, Math.min(32767, Math.round(x)));
var input = (file2) => ["-protocol_whitelist", "file", "-f", "mov", "-i", file2];
var ff = (argv) => execFileSync("ffmpeg", ["-v", "error", "-nostdin", "-xerror", "-n", ...argv], { maxBuffer: 64e6, timeout: 24e4 });
var route = ["dialogue", "music", "room", "foley"];
function measured(wav2) {
  const proc = spawnSync("ffmpeg", [
    "-nostdin",
    "-hide_banner",
    "-nostats",
    "-f",
    "wav",
    "-i",
    "pipe:0",
    "-af",
    "loudnorm=I=-17:TP=-1.5:LRA=9:print_format=json",
    "-f",
    "null",
    "-"
  ], { input: wav2, timeout: 9e4 });
  const raw = proc.stderr?.toString() ?? "";
  check(proc.status === 0 && raw.includes('"input_i"'), "Loudness measurement failed");
  const p = JSON.parse(raw.slice(raw.lastIndexOf("{"), raw.lastIndexOf("}") + 1));
  return { integrated: Number(p.input_i), truePeak: Number(p.input_tp), range: Number(p.input_lra) };
}
function pcm(wav2, n, ch) {
  const b = readPcm16(wav2, hz, n);
  check(b.channels === ch, "Wrong channel count");
  return Int16Array.from({ length: n * ch }, (_, i) => b.pcm.readInt16LE(i * 2));
}
function file(root, name, digest2) {
  const path = join(root, name);
  check(lstatSync(path).isFile() && hash(path) === digest2, "Changed " + name);
  return path;
}
function source(root, track) {
  const path = resolve(root, track.file);
  check(
    ["owned", "licensed", "permitted"].includes(track.rights) && typeof track.note === "string" && track.note.trim().length && track.note.length <= 240 && /\.wav$/i.test(path) && lstatSync(path).isFile() && lstatSync(path).size <= 64e6,
    "Document permission and use a local 48 kHz PCM WAV"
  );
  const bytes = readFileSync(path);
  check(sha(bytes) === track.sha256, "Changed bed source");
  const { pcm: data, channels } = readPcm16(bytes, hz, track.samples);
  check(int(track.samples, 4800, 12e6) && int(track.start, 0, track.samples - 1) && int(track.end, track.start + 4800, track.samples) && int(track.crossfade, 48, Math.min(48e3, (track.end - track.start) / 3)), "Check loop edges and crossfade samples");
  return { data, channels };
}
function loop(track, src, n, ch) {
  const { data, channels } = src, { start, end, crossfade: d } = track;
  check(channels === 1 || channels === ch, "Use a mono bed or the mix channel count");
  check(track.loop === true || track.loop === false && end - start >= n, "Bed is too short. Supply explicit loop permission or a longer file.");
  const out = new Float32Array(n * ch);
  let t = start;
  for (let i = 0; i < n; i++, t++) {
    if (t === end) t = start + d;
    const x = track.loop && t >= end - d ? (t - end + d) / d : 0;
    for (let c = 0; c < ch; c++) {
      const value = (k) => data.readInt16LE((k * channels + c % channels) * 2);
      out[i * ch + c] = x ? value(t) * Math.cos(Math.PI * x / 2) + value(start + t - end + d) * Math.sin(Math.PI * x / 2) : value(t);
    }
  }
  return out;
}
function instrument(m, n, ch) {
  check(int(m.bpm, 40, 168) && int(m.beats, 2, 64) && Array.isArray(m.notes) && m.notes.length >= 1 && m.notes.length <= 96 && m.notes.length <= m.beats * 5, "Use a bounded motif");
  const beat = 60 * hz / m.bpm, out = new Float32Array(n * ch);
  for (const note of m.notes) {
    check(Array.isArray(note) && note.length === 4 && range(note[0], 0, m.beats - 1e-3) && int(note[1], 31, 87) && range(note[2], 0.05, 4) && range(note[3], 0, 1), "Use beat, MIDI pitch, length in beats and velocity");
    const [at, pitch, length, velocity] = note;
    const frequency = 440 * 2 ** ((pitch - 69) / 12), pan = 0.09 * Math.sin(2.4 * pitch), duration = Math.round(length * beat);
    const count = Math.min(n, duration + Math.round(0.42 * hz));
    const wave = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const t = i / hz, p = radians * frequency * t;
      const body = Math.sin(p) + 0.26 * Math.sin(p * 2.003 + 0.12) * Math.exp(-4 * t) + 0.09 * Math.sin(p * 3.02) * Math.exp(-14 * t);
      const env = soft(t / 0.012) * Math.exp(-(pitch < 52 ? 1.9 : 3) * t) * soft((count - i) / (0.42 * hz));
      wave[i] = body * env * velocity * 8200;
    }
    for (let start = at; start * beat < n; start += m.beats) {
      const a = Math.round(start * beat);
      for (let i = 0; i < count && a + i < n; i++) for (let c = 0; c < ch; c++)
        out[(a + i) * ch + c] += wave[i] * (ch === 1 ? 1 : 1 + (c ? pan : -pan));
    }
  }
  const delay = Math.round(0.75 * beat) * ch;
  for (let i = delay; i < out.length; i++) out[i] += 0.12 * out[i - delay];
  return out;
}
function mixSpec(job) {
  keys(job, "schema id revision cut drawing target room music quiet hits");
  check(job.schema === 1 && id(job.id) && int(job.revision, 1, 99999) && /^[a-f0-9]{64}$/.test(job.cut), "Bind the versioned sound edit to a cut receipt");
  if (job.drawing) {
    keys(job.drawing, "folder hash levels");
    check(typeof job.drawing.folder === "string" && /^[a-f0-9]{64}$/.test(job.drawing.hash), "Identify the drawing delivery");
  }
  const t = job.target;
  keys(t, "lufs peak margin duck attack release edge fade");
  check(range(t.lufs, -24, -14) && range(t.peak, -6, -1) && range(t.margin, 9, 30) && range(t.duck, 0, 18) && int(t.attack, 2, 100) && int(t.release, 40, 1200) && int(t.edge, 0, 25) && int(t.fade, 5, 2e3), "Check mix targets and transition lengths");
  const common = "file sha256 rights note samples start end loop crossfade gain";
  if (job.room) {
    keys(job.room, common);
    check(range(job.room.gain, -50, 18), "Check ambience gain");
  }
  if (job.music) {
    keys(job.music, job.music.file ? common : "bpm beats notes gain");
    check(range(job.music.gain, -80, 6), "Check music level");
  }
  for (const name of ["hits", "quiet"]) check(
    Array.isArray(job[name]) && job[name].length <= 96,
    "Specify short lists of sounds and rests"
  );
  check(new Set([...job.hits, ...job.quiet].map((h) => h.id)).size === job.hits.length + job.quiet.length, "Use distinct edit IDs");
  for (const h of job.hits) {
    keys(h, "id clip offset material gain");
    check(id(h.id) && ["metal", "wood", "paper"].includes(h.material) && range(h.gain, -60, -3), "Check accent material and gain");
  }
  for (const q of job.quiet) {
    keys(q, "id clip offset frames");
    check(id(q.id) && int(q.frames, 1, 9e3), "Name each rest");
  }
  return t;
}
function positions(job, map) {
  const { format: { frames, rate: [num, den] } } = map;
  const sample = (f) => Math.round(f * den * hz / num);
  function anchor(h) {
    const clip = map.clips.find((c) => c.id === h.clip && c.cut);
    check(clip && int(h.offset, 0, clip.cut[1] - clip.cut[0] - 1), "Missing or shifted cut for " + h.id);
    const frame = clip.cut[0] + h.offset;
    return { frame, sample: sample(frame) };
  }
  const hits = job.hits.map((h) => ({ ...h, ...anchor(h) }));
  const quiet = job.quiet.map((q) => {
    const at = anchor(q), end = at.frame + q.frames;
    check(end <= frames, "Rest crosses the cut end");
    return { ...q, ...at, endSample: sample(end) };
  });
  return { hits, quiet };
}
function voiceEdits(dry, map, t, ch) {
  const envelope = [], out = Float32Array.from(dry);
  for (const { cutSamples: [a, b], source: source2 } of map.runs) {
    const words = map.words.filter((w) => w.cutSamples[0] < b && w.cutSamples[1] > a);
    const lead = words.length ? Math.max(0, words[0].cutSamples[0] - a) : 0;
    const tail = words.length ? Math.max(0, b - words.at(-1).cutSamples[1]) : 0;
    const left = Math.min(t.edge * 48, lead), right = Math.min(t.edge * 48, tail);
    for (let i = 0; i < left; i++) for (let c = 0; c < ch; c++) out[(a + i) * ch + c] *= soft(i / left);
    for (let i = 0; i < right; i++) for (let c = 0; c < ch; c++) out[(b - 1 - i) * ch + c] *= soft(i / right);
    envelope.push({ source: source2, a, b, lead, tail, left, right });
  }
  return { out, envelope };
}
function levelVoice(dry, job, map, measuredVoice) {
  const { samples: n, channels: ch } = map.format, t = job.target;
  const { out, envelope } = voiceEdits(dry, map, t, ch);
  const dbLift = t.lufs - measuredVoice.integrated;
  check(range(dbLift, -24, 24), "Dialogue needs a separate level or noise repair");
  const boost = gain(dbLift), ceiling = 32767 * gain(t.peak - 2.7);
  const control = new Float32Array(n).fill(1);
  for (let i = 0; i < n; i++) {
    let p = 0;
    for (let c = 0; c < ch; c++) p = Math.max(p, Math.abs(out[i * ch + c]));
    control[i] = Math.min(1, ceiling / Math.max(1, p * boost));
  }
  const attack = Math.exp(-1 / 180), release = Math.exp(-1 / 3200);
  for (let i = n - 2; i >= 0; i--) control[i] = Math.min(control[i], 1 - attack * (1 - control[i + 1]));
  let minimum = 1;
  for (let i = 0; i < n; i++) {
    if (i) control[i] = Math.min(control[i], 1 - release * (1 - control[i - 1]));
    minimum = Math.min(minimum, control[i]);
    for (let c = 0; c < ch; c++) out[i * ch + c] *= boost * control[i];
  }
  return { dialogue: Int16Array.from(out, unit), settings: { dbLift, deepestReduction: db(minimum), envelope } };
}
function duck(dialogue, n, ch, t) {
  const control = new Float32Array(n);
  const down = Math.exp(-1 / (t.attack * 48)), up = Math.exp(-1 / (t.release * 48));
  for (let a = 0; a < n; a += 480) {
    const b = Math.min(a + 480, n);
    let power = 0;
    for (let i = a * ch; i < b * ch; i++) power += dialogue[i] ** 2;
    const level = db(Math.sqrt(power / ((b - a) * ch)) / 32768);
    control.fill(soft((level + 48) / 16), a, b);
  }
  for (let i = n - 2; i >= 0; i--) control[i] = Math.max(control[i], control[i + 1] * down);
  for (let i = 1; i < n; i++) control[i] = Math.max(control[i], control[i - 1] * up);
  return control;
}
function energy(a, ch = 1) {
  let peak = 0, power = 0, jump = 0;
  for (let i = 0; i < a.length; i++) {
    peak = Math.max(Math.abs(a[i]), peak);
    power += a[i] ** 2;
    if (i >= ch) jump = Math.max(jump, Math.abs(a[i] - a[i - ch]));
  }
  return { peak: db(peak / 32768), rms: db(Math.sqrt(power / a.length) / 32768), jump: db(jump / 32768) };
}
function masking(stems, n, ch, margin) {
  const { dialogue, music, room } = stems;
  check([dialogue, music, room].every((s) => s.length === n * ch), "Short stem or changed channel layout");
  let voice = 0, bed = 0, worst = Infinity, at = null, active = 0;
  for (let a = 0; a < n; a += 4800) {
    const b = Math.min(n, a + 9600);
    let v = 0, m = 0;
    for (let i = a * ch; i < b * ch; i++) {
      v += dialogue[i] ** 2;
      m += (music[i] + room[i]) ** 2;
    }
    const rms = db(Math.sqrt(v / ((b - a) * ch)) / 32768);
    if (rms < -33) continue;
    const gap = 10 * Math.log10(v / Math.max(1, m));
    if (gap < worst) {
      worst = gap;
      at = a;
    }
    voice += v;
    bed += m;
    active++;
  }
  check(active > 0, "No measurable speech");
  const difference = 10 * Math.log10(voice / Math.max(1, bed));
  check(difference >= margin && worst >= margin - 8, "Music or ambience masks dialogue near sample " + at + ". Active margin " + difference.toFixed(2) + " dB, worst " + worst.toFixed(2) + " dB");
  return { active, difference, worst, at };
}
function drawing(root, job, map, n, ch, voice) {
  const { folder, hash: expected, levels = {} } = job.drawing;
  const dir = resolve(root, folder), d = get(join(dir, "delivery.json"));
  verify(d, "drawing");
  check(d.hash === expected && d.input === job.cut, "Drawing or cut revision changed");
  const plan = get(file(dir, "plan.json", d.outputs["plan.json"]));
  verify(plan, plan.kind);
  const { rate: [num, den], width, height } = map.format, [a, b] = d.span;
  const start = Math.round(a * hz * den / num), end = Math.round(b * hz * den / num);
  check(
    plan.hash === d.planHash && plan.scene.sourceHash === map.hash && end <= n && start >= 0 && start < end && plan.job.span.join() === d.span.join() && d.format.width === width && d.format.height === height && d.format.rate.join() === map.format.rate.join() && d.format.samples === end - start && d.format.channels === ch,
    "Drawing does not match this performance"
  );
  const source2 = readPcm16(readFileSync(file(dir, "stems/dialogue.wav", d.outputs["stems/dialogue.wav"])), hz, end - start);
  check(source2.channels === ch && source2.pcm.equals(voice.subarray(start * ch * 2, end * ch * 2)), "Drawing has another reading");
  keys(levels, plan.hits.map((h) => h.id).join(" "));
  const edits = {};
  for (const h of plan.hits) {
    const value = levels[h.id] ?? plan.edits?.[h.id]?.gainDb ?? -15;
    check(range(value, -90, 0), "Set drawing levels in dB from -90 to 0");
    edits[h.id] = { gainDb: value, muted: value === -90 };
  }
  const track = sound(plan, { edits });
  const mono = pcm(track.files["mix.wav"], end - start, 1);
  const events = plan.hits.map((h) => ({ id: h.id, object: h.object, verb: h.verb, frame: h.f + a, sample: h.sample + start, level: edits[h.id].gainDb }));
  check(events.every((e) => Math.abs(e.sample - Math.round(e.frame * hz * den / num)) <= 1), "Frame boundary mismatch");
  return { path: file(dir, "master.mov", d.outputs["master.mov"]), span: d.span, events, start, mono };
}
function beds(root, job, n, ch, dialogue, events, scene) {
  const { target: t } = job;
  const bed = (spec) => loop(spec, source(root, spec), n, ch);
  const music = job.music ? job.music.file ? bed(job.music) : instrument(job.music, n, ch) : new Float32Array(n * ch);
  const room = job.room ? bed(job.room) : new Float32Array(n * ch);
  const fx = new Int32Array(n * ch);
  if (scene) for (let i = 0; i < scene.mono.length; i++) for (let c = 0; c < ch; c++) fx[(scene.start + i) * ch + c] = scene.mono[i];
  for (const h of events.hits) {
    const wave = foley({ ...h, gainDb: h.gain }, 0, hz);
    check(h.sample + wave.length <= n, "Leave a complete impact tail");
    for (let i = 0; i < wave.length; i++) for (let c = 0; c < ch; c++) fx[(h.sample + i) * ch + c] += wave[i];
  }
  const silence = new Float32Array(n).fill(1), fade = t.fade * 48;
  for (const q of events.quiet) {
    const a = q.sample, b = q.endSample;
    for (let i = Math.max(0, a - fade); i < Math.min(n, b + fade); i++)
      silence[i] = Math.min(silence[i], soft(Math.max(a - i, i - b, 0) / fade));
  }
  const control = duck(dialogue, n, ch, t), background = gain(job.room?.gain ?? 0), level = gain(job.music?.gain ?? 0);
  const out = { music: new Int16Array(n * ch), room: new Int16Array(n * ch), foley: new Int16Array(n * ch) };
  const automation = [];
  for (let i = 0; i < n; i++) {
    const edge = soft(Math.min(i, n - i - 1) / fade);
    const reduction = control[i] * t.duck;
    const adjusted = level * gain(-reduction) * edge * silence[i];
    if (i % 480 === 0) automation.push([i, Math.round(reduction * 100) / 100, Math.round(silence[i] * 1e3) / 1e3]);
    for (let c = 0; c < ch; c++) {
      const k = i * ch + c;
      const m = music[k] * adjusted, r = room[k] * background * edge, f = fx[k] * silence[i];
      check(Math.max(Math.abs(m), Math.abs(r), Math.abs(f)) < 32767, "An individual stem clips. Lower its gain");
      out.music[k] = unit(m);
      out.room[k] = unit(r);
      out.foley[k] = unit(f);
    }
  }
  return { out, automation };
}
function sum(stems, n, ch, t) {
  const mix = new Int16Array(n * ch);
  for (const k of route) check(stems[k].length === mix.length, "Short " + k + " stem");
  const separation = masking(stems, n, ch, t.margin);
  for (let i = 0; i < mix.length; i++) {
    const x = stems.dialogue[i] + stems.music[i] + stems.room[i] + stems.foley[i];
    check(x >= -32768 && x <= 32767, "The mix would clip. Lower the levels");
    mix[i] = x;
  }
  return { mix, separation };
}
function render(path, scene, voice, master, review, format2) {
  const video = [];
  if (scene) {
    const [a, b] = scene.span, [num, den] = format2.rate;
    const cuts = [
      ...a ? ["[0:v]trim=end_frame=" + a] : [],
      "[2:v]trim=end_frame=" + (b - a),
      ...b < format2.frames ? ["[0:v]trim=start_frame=" + b] : []
    ];
    const filter = cuts.map((c, i) => c + ",setsar=1,setpts=PTS-STARTPTS[s" + i + "];").join("") + cuts.map((_, i) => "[s" + i + "]").join("") + "concat=n=" + cuts.length + ":v=1:a=0,setpts=N*" + den + "/" + num + "/TB[film]";
    video.push(...input(scene.path), "-filter_complex", filter, "-r", num + "/" + den);
  }
  ff([
    ...input(path),
    "-f",
    "wav",
    "-i",
    voice,
    ...video,
    "-map",
    scene ? "[film]" : "0:v",
    "-map",
    "1:a",
    ...scene ? ["-c:v", "libx264", "-g", "30", "-crf", "15", "-preset", "veryfast", "-threads", "5", "-pix_fmt", "yuv420p"] : ["-c:v", "copy"],
    "-c:a",
    "pcm_s16le",
    "-movie_timescale",
    "48000",
    master
  ]);
  ff([...input(master), "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movie_timescale", "48000", "-movflags", "+faststart", review]);
}
function clock(path, format2, pcmBytes) {
  const { frames, samples, channels, rate, width, height } = format2;
  const streams = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-count_frames", "-show_streams", "-of", "json", path], { timeout: 9e4 })).streams;
  const a = streams.find((x) => x.codec_type === "audio"), v = streams.find((x) => x.codec_type === "video");
  check(a && a.channels === channels && Number(a.start_time) === 0 && Number(a.sample_rate) === hz && Math.round(Number(a.duration) * hz) === samples && v && v.width === width && v.height === height && Number(v.nb_read_frames) === frames && Number(v.start_time) === 0 && v.avg_frame_rate === rate.join("/"), "Short tail or changed movie clock");
  const decoded = ff([...input(path), "-vn", "-f", "s16le", "pipe:1"]);
  const padded = decoded.length / (2 * channels) - samples;
  check(padded >= 0 && padded < 1024 && (!pcmBytes || decoded.equals(pcmBytes)), "Tail or PCM mismatch");
  const delivered = decoded.subarray(0, samples * channels * 2);
  return { codec: a.codec_name, start: 0, samples, padded, channels, meters: measured(writePcm16(new Int16Array(
    delivered.buffer,
    delivered.byteOffset,
    samples * channels
  ), hz, channels)) };
}
var wav = (data, ch) => writePcm16(data, hz, ch);
var names = [...route.map((k) => k + ".wav"), "mix.wav", "master.mov", "review.mp4", "score.json", "automation.json", "dry.wav"];
function bedsIn(job) {
  return ["room", "music"].filter((k) => job[k]?.file);
}
function replayScore(job, root) {
  const score = structuredClone(job);
  for (const k of bedsIn(job)) score[k].file = k + "-source.wav";
  if (score.drawing) score.drawing.folder = resolve(root, score.drawing.folder);
  return score;
}
function targets(m, t) {
  check(
    Number.isFinite(m.integrated) && Math.abs(m.integrated - t.lufs) <= 1.5 && m.truePeak <= t.peak,
    "Outside loudness or true peak target. Measured " + JSON.stringify(m)
  );
}
function audit(root) {
  const at = (name) => join(root, name);
  const r = get(at("mix.json"));
  verify(r, "mix");
  const { format: format2, job } = r, { samples: n, channels: ch } = format2;
  mixSpec(job);
  check(int(n, 1, 84e5) && [1, 2].includes(ch), "Bad receipt format");
  for (const name of names) file(root, name, r.outputs[name]);
  for (const k of bedsIn(job)) file(root, k + "-source.wav", job[k].sha256);
  const bytes = readFileSync(at("mix.wav"));
  const stems = Object.fromEntries(route.map((k) => [k, pcm(readFileSync(at(k + ".wav")), n, ch)]));
  const { mix, separation } = sum(stems, n, ch, job.target);
  check(wav(mix, ch).equals(bytes), "Stem sum differs");
  const master = clock(at("master.mov"), format2, readPcm16(bytes, hz, n).pcm);
  const review = clock(at("review.mp4"), format2);
  targets(master.meters, job.target);
  targets(review.meters, job.target);
  return { hash: r.hash, master, review, separation };
}
function mixCut(cut, filePath, out) {
  const job = get(filePath), root = dirname(resolve(filePath)), t = mixSpec(job);
  const receipt = get(join(cut, "receipt.json"));
  verify(receipt, "rough-cut");
  check(receipt.hash === job.cut, "Changed performance");
  const read = (name) => file(cut, name, receipt.outputs[name]);
  const map = get(read("map.json")), source2 = read("rough.mov"), dry = readFileSync(read("voice.wav"));
  verify(map, "cut");
  const { format: format2 } = map, { audioHz, samples: n, channels: ch, rate: [num, den] } = format2;
  check(receipt.mapHash === map.hash && receipt.sourceHash === map.sourceHash && JSON.stringify(format2) === JSON.stringify(receipt.format) && n === Math.round(format2.frames * hz * den / num) && int(n, 48e3, 84e5) && audioHz === hz && [1, 2].includes(ch), "Invalid cut binding");
  const raw = pcm(dry, n, ch);
  const scene = job.drawing ? drawing(root, job, map, n, ch, readPcm16(dry, hz, n).pcm) : null;
  const events = positions(job, map);
  check(!scene || scene.events.every((e) => !events.hits.some((h) => h.id === e.id)), "Duplicate contact");
  const meter = measured(dry);
  let { dialogue, settings } = levelVoice(raw, job, map, meter);
  const first = measured(wav(dialogue, ch));
  if (first.integrated < t.lufs - 0.4) {
    const corrected = { integrated: meter.integrated - Math.min(3, t.lufs - first.integrated) };
    ({ dialogue, settings } = levelVoice(raw, job, map, corrected));
  }
  settings.first = first;
  const { out: tracks, automation } = beds(root, job, n, ch, dialogue, events, scene);
  const stems = { dialogue, ...tracks };
  const { mix, separation } = sum(stems, n, ch, t);
  const masterWav = wav(mix, ch), predicted = measured(masterWav);
  targets(predicted, t);
  const at = (name) => join(out, name);
  mkdirSync(out, { mode: 448 });
  for (const key of route) save(at(key + ".wav"), wav(stems[key], ch));
  const replay = replayScore(job, root);
  for (const k of bedsIn(job)) {
    const source3 = readFileSync(resolve(root, job[k].file));
    check(sha(source3) === job[k].sha256, "Bed changed during export");
    save(at(replay[k].file), source3);
  }
  save(at("score.json"), replay);
  save(at("dry.wav"), dry);
  save(at("mix.wav"), masterWav);
  save(at("automation.json"), { schema: 1, units: ["sample", "duckDb", "effectsAndMusicGain"], points: automation, settings });
  render(source2, scene, at("mix.wav"), at("master.mov"), at("review.mp4"), format2);
  const master = clock(at("master.mov"), format2, readPcm16(masterWav, hz, n).pcm);
  const review = clock(at("review.mp4"), format2);
  targets(master.meters, t);
  targets(review.meters, t);
  for (const f of ["rough.mov", "map.json", "voice.wav"]) read(f);
  for (const k of bedsIn(job)) check(hash(resolve(root, job[k].file)) === job[k].sha256, "Changed bed");
  check(get(join(cut, "receipt.json")).hash === job.cut && sha(print(get(filePath))) === sha(print(job)), "Input changed");
  if (scene) {
    const folder = resolve(root, job.drawing.folder), current = get(join(folder, "delivery.json"));
    verify(current, "drawing");
    check(current.hash === job.drawing.hash, "Drawing changed during export");
    for (const name of ["master.mov", "plan.json", "stems/dialogue.wav"]) file(folder, name, current.outputs[name]);
  }
  const levels = Object.fromEntries(route.map((name) => [name, energy(stems[name], ch)]));
  const result = seal({
    schema: 1,
    kind: "mix",
    format: format2,
    job: replay,
    dry: meter,
    levels,
    separation,
    events: { ...events, actions: scene?.events ?? [] },
    master,
    review,
    outputs: Object.fromEntries(names.map((name) => [name, hash(at(name))]))
  });
  save(at("mix.json"), result);
  return { review: resolve(at("review.mp4")), hash: result.hash, meters: review.meters, margin: separation.difference };
}
var usage = "mix.mjs render cut-folder score.json new-folder | audit mix-folder";
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, ...args] = process.argv.slice(2);
  try {
    if (cmd === "render" && args.length === 3) console.log(print(mixCut(...args)));
    else if (cmd === "audit" && args.length === 1) console.log(print(audit(...args)));
    else if (cmd === "--help") console.log(usage);
    else throw Error(usage);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
export {
  audit,
  clock,
  energy,
  instrument,
  loop,
  masking,
  mixCut,
  mixSpec,
  positions,
  sum
};
