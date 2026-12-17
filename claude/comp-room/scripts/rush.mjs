// Generated from plugin/studio/ by scripts/build.mjs. Edit the sources.

// ../studio/rush.mjs
import { join, resolve, dirname } from "node:path";
import { fileURLToPath as fileURLToPath2 } from "node:url";
import { readFileSync, writeFileSync, lstatSync, mkdirSync, existsSync } from "node:fs";
import { availableParallelism } from "node:os";
import { execFileSync as execFileSync2, spawn as spawn3 } from "node:child_process";
import { pipeline } from "node:stream/promises";
import { Worker as Worker2, isMainThread as isMainThread2, workerData as workerData2, parentPort as parentPort2 } from "node:worker_threads";
import { zstdCompressSync, zstdDecompressSync } from "node:zlib";

// ../studio/volume.mjs
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

// ../studio/draw.mjs
import { execFileSync, spawn as spawn2 } from "node:child_process";

// ../studio/spot.mjs
import { createHash } from "node:crypto";
import { promisify as promisify2 } from "node:util";
import { execFile as execFile2 } from "node:child_process";

// ../studio/portrait.mjs
import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
var execute = promisify(execFile);

// ../studio/wav.mjs
function readPcm16(wav, hz, samples) {
  const tag = (i) => wav.toString("ascii", i, i + 4);
  if (!Buffer.isBuffer(wav) || wav.length < 44 || tag(0) !== "RIFF" || tag(8) !== "WAVE" || wav.readUInt32LE(4) + 8 !== wav.length) throw new TypeError("Malformed WAV data.");
  let block, size, offset;
  for (let i = 12; i + 8 <= wav.length; ) {
    const length = wav.readUInt32LE(i + 4);
    if (i + 8 + length > wav.length) throw new TypeError("Truncated WAV data.");
    if (tag(i) === "fmt ") {
      if (block || length < 16 || wav.readUInt16LE(i + 8) !== 1 || ![1, 2].includes(wav.readUInt16LE(i + 10)) || wav.readUInt32LE(i + 12) !== hz || wav.readUInt16LE(i + 22) !== 16) throw new TypeError("Use 16-bit PCM WAV at " + hz + " Hz.");
      block = wav.readUInt16LE(i + 10) * 2;
      if (wav.readUInt16LE(i + 20) !== block || wav.readUInt32LE(i + 16) !== block * hz) {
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
  return { channels: block / 2, pcm: wav.subarray(offset, offset + size) };
}
function writePcm16(pcm, hz, channels) {
  const bytes = pcm.length * 2;
  const wav = Buffer.alloc(44 + bytes);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + bytes, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(channels, 22);
  wav.writeUInt32LE(hz, 24);
  wav.writeUInt32LE(hz * channels * 2, 28);
  wav.writeUInt16LE(channels * 2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(bytes, 40);
  for (let i = 0; i < pcm.length; i++) wav.writeInt16LE(pcm[i], 44 + 2 * i);
  return wav;
}

// ../studio/spot.mjs
var run = promisify2(execFile2);
var need = (ok, reason) => {
  if (!ok) throw new TypeError(reason);
};
var sha = (data2) => createHash("sha256").update(data2).digest("hex");
var seal = (data2) => ({ ...data2, hash: sha(JSON.stringify(data2)) });
function verify(value, kind) {
  const { hash, ...rest } = value ?? {};
  need(
    rest.schema === 1 && rest.kind === kind && sha(JSON.stringify(rest)) === hash,
    "Changed or missing " + kind + ". Return to the original inputs."
  );
}
var print = (o) => JSON.stringify(o, null, 2) + "\n";

// ../studio/ink.mjs
var glyphs = {
  A: "08 30 68|16 56",
  B: "08 00 40 51 52 43 03|43 64 67 58 08",
  C: "61 50 20 01 07 18 58 67",
  D: "08 00 30 51 62 66 57 38 08",
  E: "60 00 08 68|04 44",
  F: "60 00 08|04 44",
  G: "61 50 10 01 07 18 58 67 64 34",
  H: "00 08|60 68|04 64",
  I: "10 50|30 38|18 58",
  J: "60 66 57 48 18 07 06",
  K: "08 00|60 04 68",
  L: "00 08 68",
  M: "08 00 35 60 68",
  N: "08 00 68 60",
  O: "10 50 61 67 58 18 07 01 10",
  P: "08 00 50 61 63 54 04",
  Q: "10 50 61 66 48 18 07 01 10|45 68",
  R: "08 00 50 61 63 54 04|34 68",
  S: "61 50 10 01 03 14 54 65 67 58 18 07",
  T: "00 60|30 38",
  U: "00 07 18 58 67 60",
  V: "00 38 60",
  W: "00 18 34 58 60",
  X: "00 68|60 08",
  Y: "00 34 60|34 38",
  Z: "00 60 08 68",
  0: "10 50 61 67 58 18 07 01 10",
  1: "02 30 38|18 58",
  2: "01 10 50 61 63 08 68",
  3: "01 10 50 61 63 54 24|54 65 67 58 18 07",
  4: "50 58|50 05 06 66",
  5: "60 00 04 14 54 65 67 58 18 07",
  6: "61 50 10 01 07 18 58 67 65 54 04",
  7: "00 60 28",
  8: "14 03 01 10 50 61 63 54 14 05 07 18 58 67 65 54",
  9: "64 14 03 01 10 50 61 67 58 18 07",
  "-": "04 64",
  "/": "60 08",
  ".": "38 38"
};
var printable = (s) => typeof s === "string" && s.trim() === s && s.length > 0 && s.length <= 14 && [...s].every((c) => c === " " || Object.hasOwn(glyphs, c));
var rgb = (str) => [1, 3, 5].map((i) => parseInt(str.slice(i, i + 2), 16));

// ../studio/passage.mjs
var tau = Math.PI * 2;

// ../studio/sound.mjs
import { createHash as createHash2 } from "node:crypto";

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
  for (const id of Object.keys(edits)) {
    if (!result.some((cue) => cue.id === id)) throw new TypeError("Unknown sound cue " + id + ".");
  }
  return result;
}

// ../studio/foley.mjs
var tau2 = 2 * Math.PI;
function random(name) {
  let state = 2166136261;
  for (const c of name) state = Math.imul(state ^ c.charCodeAt(0), 16777619);
  return () => {
    state = Math.imul(1664525, state) + 1013904223 >>> 0;
    return state / 4294967296;
  };
}
function band(hz, low, high) {
  let a = 0, b = 0;
  const smooth = 1 - Math.exp(-tau2 * high / hz);
  const reject = 1 - Math.exp(-tau2 * low / hz);
  return (x) => {
    a += smooth * (x - a);
    b += reject * (a - b);
    return a - b;
  };
}
function wood(buffer, hz, rng) {
  const crack = band(hz, 900, 7200);
  const hollow = band(hz, 220, 1100);
  for (let i = 0; i < buffer.length; i++) {
    const t = i / hz;
    const noise = rng() * 2 - 1;
    const strike = 1.14 * crack(noise) * Math.exp(-245 * t) + 0.82 * hollow(noise) * Math.exp(-71 * t);
    const body2 = 0.82 * Math.sin(tau2 * (113 * t + 0.79 * (1 - Math.exp(-93 * t)))) * Math.exp(-24 * t);
    const grain = 0.51 * Math.sin(tau2 * 288 * t + 0.8) * Math.exp(-31 * t) + 0.47 * Math.sin(tau2 * 473 * t) * Math.exp(-51 * t) + 0.29 * Math.sin(tau2 * 914 * t + 1.7) * Math.exp(-66 * t) + 0.15 * Math.sin(tau2 * 2146 * t) * Math.exp(-107 * t);
    buffer[i] = strike + body2 + grain;
  }
}
function paper(buffer, hz, rng, feed) {
  const edge2 = band(hz, 1450, 9300);
  const brush = band(hz, 480, 4100);
  const rate = 0.88 + rng() * 0.24;
  const slap = 365 + rng() * 230;
  const wrinkles = Array.from({ length: 9 }, () => ({
    time: 9e-3 + rng() * 0.072,
    level: 0.18 + rng() * 0.81,
    decay: 160 + rng() * 230
  })).sort((a, b) => a.time - b.time);
  for (let i = 0; i < buffer.length; i++) {
    const t = i / hz * rate;
    let flick = 0.71 * Math.exp(-239 * t);
    for (const wrinkle of wrinkles) {
      if (wrinkle.time > t) break;
      flick += wrinkle.level * Math.exp(-wrinkle.decay * (t - wrinkle.time));
    }
    const air = Math.sin(Math.PI * Math.min(1, t / 0.16)) ** 1.25;
    const slip = air * (0.65 + 0.27 * Math.sin(tau2 * 28 * t) + 0.11 * Math.sin(tau2 * 43 * t));
    const snap = (feed ? 0.28 : 0.56) * Math.sin(tau2 * slap * t + 0.4) * Math.exp(-89 * t);
    buffer[i] = snap + edge2(rng() * 2 - 1) * flick + brush(rng() * 2 - 1) * slip;
  }
}
function foley(cue, index, hz) {
  const heavy = cue.material === "wood";
  const feed = cue.verb === "feed";
  const rng = random(cue.id + "/" + index);
  const source2 = new Float32Array(Math.round(hz * (heavy ? 0.34 : 0.213)));
  if (cue.material === "metal") {
    for (let i = 0; i < source2.length; i++) {
      const t = i / hz;
      source2[i] = (rng() - 0.5) * Math.exp(-410 * t) + Math.sin(tau2 * 479 * t + 0.1) * Math.exp(-32 * t) + 0.57 * Math.sin(tau2 * 1527 * t + 0.3) * Math.exp(-24 * t);
    }
  } else if (heavy) wood(source2, hz, rng);
  else paper(source2, hz, rng, feed);
  const target = heavy ? 0.45 : (feed ? 0.097 : 0.15) * (0.83 + 0.23 * rng());
  for (const [delay, gain] of [[0.011, 0.088], [0.023, 0.051], [0.047, 0.025]]) {
    const samples = Math.round(hz * delay);
    for (let i = source2.length - 1; i >= samples; i--) source2[i] += source2[i - samples] * gain;
  }
  let peak = 0;
  for (const x of source2) peak = Math.max(peak, Math.abs(x));
  const factor = 32767 * target * 10 ** (cue.gainDb / 20) / peak;
  return Int32Array.from(source2, (value, i) => Math.round(value * factor * Math.min(1, (source2.length - i - 1) / (hz * 7e-3))));
}

// ../studio/sound.mjs
var digest = (bytes) => createHash2("sha256").update(bytes).digest("hex");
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
  const schedule2 = cues(plan, edits);
  const { frames, rate, audioHz } = plan.scene.format;
  const samples = Math.round(frames * rate[1] * audioHz / rate[0]);
  const input = dialogue === void 0 ? null : readPcm16(dialogue, audioHz, samples);
  const channels = input?.channels ?? 1;
  const files = {};
  const stems = {};
  const tracks = { paper: new Int32Array(samples), wood: new Int32Array(samples) };
  if (schedule2.some((cue) => cue.material === "metal")) tracks.metal = new Int32Array(samples);
  function expand(mono) {
    return channels === 1 ? mono : Int32Array.from({ length: mono.length * 2 }, (_, i) => mono[i >> 1]);
  }
  for (const [position, cue] of schedule2.entries()) {
    const track = tracks[cue.material];
    const waves = cue.contacts.map((contact, index) => {
      const wave = foley(cue, index, audioHz);
      contact.samples = Math.min(wave.length, samples - contact.sample);
      contact.tailTrimmed = contact.samples !== wave.length;
      return wave;
    });
    const last = cue.contacts.at(-1);
    const clip2 = new Int32Array(last.sample + last.samples - cue.sample);
    if (!mute && !cue.muted) {
      for (const [index, contact] of cue.contacts.entries()) {
        const start = contact.sample - cue.sample;
        for (let i = 0; i < contact.samples; i++) clip2[start + i] += waves[index][i];
      }
    }
    for (let i = 0; i < clip2.length; i++) track[cue.sample + i] += clip2[i];
    const name = "cue-" + String(position + 1).padStart(2, "0");
    Object.assign(cue, save2(name, expand(clip2)), { samples: clip2.length });
  }
  const mix2 = new Int32Array(samples * channels);
  function save2(name, pcm) {
    const peak = verifyPeak(pcm, name);
    const file = name + ".wav";
    files[file] = writePcm16(pcm, audioHz, channels);
    return { file, peak, sha256: digest(files[file]) };
  }
  if (input && !mute) {
    for (let i = 0; i < mix2.length; i++) mix2[i] = input.pcm.readInt16LE(i * 2);
  }
  stems.dialogue = save2("dialogue", mix2);
  for (const [name, mono] of Object.entries(tracks)) {
    const stem = expand(mono);
    stems[name] = save2(name, stem);
    for (let i = 0; i < mix2.length; i++) mix2[i] += stem[i];
  }
  const master = save2("mix", mix2);
  const active = schedule2.filter((cue) => !mute && !cue.muted).sort((a, b) => a.sample - b.sample);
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
    dialogue: input ? { sha256: digest(dialogue) } : null,
    source: tracks.metal ? "Original synthesized metal and wood" : "Original synthesized paper and wood",
    cues: schedule2,
    stems,
    master,
    markers,
    syncEvents
  };
  return { manifest, files };
}

// ../studio/draw.mjs
var run2 = (cmd, args) => execFileSync(cmd, args, { timeout: 18e4, maxBuffer: 64e6, stdio: ["ignore", "pipe", "pipe"] });
function tools() {
  const check3 = (cmd, flag) => String(run2(cmd, ["-hide_banner", flag]));
  const encoders = check3("ffmpeg", "-encoders"), filters = check3("ffmpeg", "-filters");
  const missing = ["libx264", "aac", "mjpeg", "pcm_s16le"].filter((name) => !encoders.split(/\s+/).includes(name));
  for (const op of ["trim", "crop", "vstack", "scale", "format", "setpts"]) if (!filters.split(/\s+/).includes(op)) missing.push(op);
  if (Number(process.versions.node.split(".")[0]) < 24) missing.push("Node 24+");
  return seal({
    schema: 1,
    kind: "tools",
    node: process.versions.node,
    platform: process.platform,
    arch: process.arch,
    ffmpeg: check3("ffmpeg", "-version").split("\n")[0],
    ffprobe: check3("ffprobe", "-version").split("\n")[0],
    codecs: sha(encoders + filters),
    font: "Comp Room stroke alphabet 1",
    missing,
    applications: "Not probed. This renderer never calls a native authoring application."
  });
}

// ../studio/solid.mjs
var X = [1, 0, 0];
var Y = [0, 1, 0];
var Z = [0, 0, 1];
var tau3 = Math.PI * 2;
var add = (a, b, t = 1) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t];
var mul = (a, t) => [a[0] * t, a[1] * t, a[2] * t];
var dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
var cross = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];
var unit = (p) => mul(p, 1 / (Math.hypot(...p) || 1));
var sat = (t) => Math.max(0, Math.min(1, t));
var curve = (t) => sat(t) ** 3 * (10 + sat(t) * (-15 + 6 * sat(t)));
var step = (t, a, b) => curve((t - a) / (b - a));
var basis = (axis) => unit(cross(Math.abs(axis[2]) < 0.9 ? Z : Y, axis));
function geometry(font = "stroke") {
  const points = [], faces = [], anchors = {}, names = ["table"];
  let object = 0;
  function part(name) {
    if (!names.includes(name)) names.push(name);
    object = names.indexOf(name);
  }
  function mark(name, p) {
    anchors[name] = p;
  }
  function face(a, b, c, mat) {
    faces.push([a, b, c, mat, object]);
  }
  function vertex(p, n) {
    return points.push([p, n]) - 1;
  }
  function strip(a, b, mat) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      face(a[i], a[j], b[j], mat);
      face(a[i], b[j], b[i], mat);
    }
  }
  function revolve(center, axis, profile, mat, count = 48) {
    const u = basis(axis), v = cross(axis, u);
    const spokes = Array.from({ length: count }, (_, i) => add(mul(u, Math.cos(i * tau3 / count)), v, Math.sin(i * tau3 / count)));
    for (let j = 1; j < profile.length; j++) {
      let ring = function(radius, h) {
        const base = add(center, axis, h);
        return spokes.map((s, i) => vertex(add(base, s, radius), dir[i]));
      };
      const [r0, h0] = profile[j - 1], [r1, h1] = profile[j];
      const r = h1 - h0, axial = r0 - r1;
      const dir = spokes.map((s) => unit(add(mul(s, r), axis, axial)));
      strip(ring(r0, h0), ring(r1, h1), mat);
    }
  }
  function rod(a, b, r, material, count = 16, bevel = 0) {
    const delta = add(b, a, -1), h = Math.hypot(...delta);
    if (h < 1e-5) return;
    const e = Math.min(bevel, r * 0.8, h * 0.4);
    const profile = e ? [[0, 0], [r - e, 0], [r, e], [r, h - e], [r - e, h], [0, h]] : [[0, 0], [r, 0], [r, h], [0, h]];
    revolve(a, mul(delta, 1 / h), profile, material, count);
  }
  function block(center, size, mat, radius = 0.025, bevel = 0.015, axis = Y, right = X) {
    const [w, h, d] = size.map((s) => s / 2), deep = cross(right, axis);
    const rad2 = Math.min(w, d, radius), bev = Math.min(rad2 * 0.9, h * 0.8, bevel);
    const pos = (x, y, z) => add(add(mul(right, x), axis, y), deep, z);
    const outline = [];
    for (let i = 0; i < 4; i++) {
      const x = (i === 0 || i === 3 ? 1 : -1) * (w - rad2), z = (i < 2 ? 1 : -1) * (d - rad2);
      const steps = rad2 > 0.04 ? 7 : 2;
      for (let j = 0; j <= steps; j++) {
        const t = (i + j / steps) * Math.PI / 2;
        outline.push([x, z, Math.cos(t), Math.sin(t)]);
      }
    }
    const ring = (dy, r, tilt) => outline.map(([x, z, nx, nz]) => vertex(
      add(center, pos(x + nx * r, dy, z + nz * r)),
      pos(nx * Math.cos(tilt), Math.sin(tilt), nz * Math.cos(tilt))
    ));
    const low = ring(-h + bev, rad2, 0), high = ring(h - bev, rad2, 0);
    strip(low, high, mat);
    for (const s of [-1, 1]) {
      const lid = ring(h * s, rad2 - bev, s * Math.PI / 2);
      if (bev > 0) {
        const mid = ring((h - 0.293 * bev) * s, rad2 - 0.293 * bev, s * Math.PI / 4);
        strip(s > 0 ? high : low, mid, mat);
        strip(mid, lid, mat);
      }
      const centerPoint = vertex(add(center, axis, h * s), mul(axis, s));
      for (let i = 0; i < lid.length; i++) face(centerPoint, lid[i], lid[(i + 1) % lid.length], mat);
    }
  }
  function polygon(pts, normal, mat) {
    const ids = pts.map((p) => vertex(p, normal));
    for (let i = 2; i < ids.length; i++) face(ids[0], ids[i - 1], ids[i], mat);
  }
  function label(str, origin, x, up2, height, mat, weight = 0.132) {
    const normal = cross(x, up2);
    const narrow = font === "condensed";
    if (narrow) weight *= 0.82;
    const at = (u, v) => add(add(origin, x, height * u * (narrow ? 0.72 : 1)), up2, height * v);
    for (let i = 0; i < str.length; i++) {
      if (str[i] === " ") continue;
      const left = (i - (str.length - 1) * 0.5) * 0.98 - 0.34;
      for (const chain of glyphs[str[i]].split("|")) {
        let prev;
        for (const p of chain.split(" ")) {
          const next = at(left + p[0] * 0.68 / 6, 0.5 - p[1] / 8);
          if (prev) {
            const delta = add(next, prev, -1), side = mul(unit(cross(normal, delta)), height * weight * 0.5);
            const forward = mul(unit(delta), height * weight * 0.42);
            const a = add(prev, forward, -1), b = add(next, forward);
            polygon([add(a, side), add(a, side, -1), add(b, side, -1), add(b, side)], normal, mat);
          }
          prev = next;
        }
      }
    }
  }
  return { points, faces, names, anchors, part, mark, rod, block, revolve, polygon, label };
}
function camera(eye, target, width, height, focal, shift = 0) {
  const z = unit(add(eye, target, -1)), x = unit(cross(Y, z)), y = cross(z, x);
  const project = (p) => {
    const q = add(p, eye, -1), depth = -dot(q, z);
    if (depth <= 0.01) throw Error("Geometry crossed the camera");
    return [width / 2 + focal * dot(q, x) / depth, height * (0.5 + shift) - focal * dot(q, y) / depth, 1 / depth];
  };
  return { x, y, z, eye, project, focal };
}
function pass(mesh, w, h, project, shadow = false) {
  const z = new Float32Array(w * h);
  if (shadow) z.fill(-100);
  const nx = shadow ? null : new Float32Array(w * h), ny = shadow ? null : new Float32Array(w * h), nz = shadow ? null : new Float32Array(w * h);
  const ids = shadow ? null : new Uint16Array(w * h), materials = shadow ? null : new Uint16Array(w * h);
  const p = mesh.points.map(([point, normal]) => {
    const [u, v, d] = project(point);
    return [u, v, d, normal[0] * d, normal[1] * d, normal[2] * d];
  });
  for (const [aa, bb, cc, mat, id] of mesh.faces) {
    const a = p[aa], b = p[bb], c = p[cc];
    const ax = a[0], ay = a[1], bx = b[0] - ax, by = b[1] - ay, cx = c[0] - ax, cy = c[1] - ay;
    const area = bx * cy - by * cx;
    if (Math.abs(area) < 1e-6) continue;
    const left = Math.max(0, Math.ceil(Math.min(ax, b[0], c[0]) - 0.5)), right = Math.min(w - 1, Math.floor(Math.max(ax, b[0], c[0]) - 0.5));
    const top = Math.max(0, Math.ceil(Math.min(ay, b[1], c[1]) - 0.5)), bottom = Math.min(h - 1, Math.floor(Math.max(ay, b[1], c[1]) - 0.5));
    if (left > right || top > bottom) continue;
    const du = cy / area, dv = -by / area;
    for (let j = top; j <= bottom; j++) {
      let u = (left + 0.5 - ax) * du - (j + 0.5 - ay) * cx / area;
      let v = (left + 0.5 - ax) * dv + (j + 0.5 - ay) * bx / area;
      for (let x = left, k = j * w + left; x <= right; x++, k++, u += du, v += dv) {
        const r = 1 - u - v;
        if (u < -1e-7 || v < -1e-7 || r < -1e-7) continue;
        const depth = a[2] * r + b[2] * u + c[2] * v;
        if (z[k] >= depth) continue;
        z[k] = depth;
        if (shadow) continue;
        nx[k] = a[3] * r + b[3] * u + c[3] * v;
        ny[k] = a[4] * r + b[4] * u + c[4] * v;
        nz[k] = a[5] * r + b[5] * u + c[5] * v;
        ids[k] = id;
        materials[k] = mat;
      }
    }
  }
  return { z, nx, ny, nz, ids, materials };
}
var light = unit([-0.74, 1.25, 0.78]);
var lx = unit(cross(Y, light));
var ly = cross(light, lx);
var mapSize = 640;
var scale = mapSize / 8;
var lamp = (p) => [mapSize / 2 + scale * dot(p, lx), mapSize / 2 - scale * dot(p, ly), dot(p, light)];
function occlusion(map, x, y, z, bias) {
  const u = mapSize / 2 + scale * (x * lx[0] + y * lx[1] + z * lx[2]) | 0;
  const v = mapSize / 2 - scale * (x * ly[0] + y * ly[1] + z * ly[2]) | 0;
  if (u < 5 || v < 5 || u >= mapSize - 5 || v >= mapSize - 5) return 0;
  const k = v * mapSize + u, depth = x * light[0] + y * light[1] + z * light[2] + bias;
  let count = 0;
  for (let b = -2; b <= 2; b++) {
    const i = k + b * mapSize;
    count += (map[i - 2] > depth) + (map[i - 1] > depth) + (map[i] > depth) + (map[i + 1] > depth) + (map[i + 2] > depth);
  }
  return count / 25;
}
var clip = (q) => Math.max(0, Math.min(255, q + 0.5));
function probe(mesh, view, w, h) {
  const { project } = camera(view.eye, view.target, 1, h / w, view.focal, view.shift);
  const points = mesh.points.map(([point]) => project(point));
  return Object.fromEntries(Object.entries(mesh.anchors).map(([id, point]) => {
    const [x, y] = project(point);
    let nearest = 0, part = 0;
    for (const [aa, bb, cc, , object] of mesh.faces) {
      const a = points[aa], b = points[bb], c = points[cc];
      if (x < Math.min(a[0], b[0], c[0]) || x > Math.max(a[0], b[0], c[0]) || y < Math.min(a[1], b[1], c[1]) || y > Math.max(a[1], b[1], c[1])) continue;
      const bx = b[0] - a[0], by = b[1] - a[1], cx = c[0] - a[0], cy = c[1] - a[1];
      const area = bx * cy - by * cx;
      if (Math.abs(area) < 1e-14) continue;
      const u = ((x - a[0]) * cy - (y - a[1]) * cx) / area, v = ((y - a[1]) * bx - (x - a[0]) * by) / area;
      if (u < 0 || v < 0 || u + v > 1) continue;
      const q = a[2] * (1 - u - v) + b[2] * u + c[2] * v;
      if (q > nearest) {
        nearest = q;
        part = object;
      }
    }
    return [id, mesh.names[part]];
  }));
}
function photograph(mesh, materials, view, w, h) {
  const { eye, target, focal } = view;
  const cam = camera(eye, target, w, h, focal * w, view.shift);
  const stage = mesh.stage;
  const shadow = pass(mesh, mapSize, mapSize, stage ? (p) => lamp([p[0] - 4, p[1], p[2]].map((s) => s * 0.52)) : lamp, true).z;
  const shadeAt = stage ? (x, y, t, bias) => occlusion(shadow, (x - 4) * 0.52, y * 0.52, t * 0.52, bias) : ((x, y, t, bias) => occlusion(shadow, x, y, t, bias));
  const { z, nx, ny, nz, ids, materials: mat } = pass(mesh, w, h, cam.project);
  if (mesh.sensor) mesh.sensor({ z, ids, names: mesh.names });
  const buf = Buffer.allocUnsafe(w * h * 3), f = cam.focal, dx = cam.x, dy = cam.y, dz = cam.z;
  const counts = mesh.names.map(() => 0);
  let floorShadow = 0, occluded = 0, seed = 12345;
  for (let j = 0, k = 0, l = 0; j < h; j++) {
    const sy = (h * (0.5 + (view.shift ?? 0)) - 0.5 - j) / f;
    for (let i = 0; i < w; i++, k++) {
      const sx = (i + 0.5 - w / 2) / f;
      const vx = dz[0] - sx * dx[0] - sy * dy[0], vy = dz[1] - sx * dx[1] - sy * dy[1], vz = dz[2] - sx * dx[2] - sy * dy[2];
      const surface = z[k] > 0;
      const d = surface ? 1 / z[k] : eye[1] / Math.max(1e-4, vy);
      const x = eye[0] - d * vx, y = surface ? eye[1] - d * vy : 0, t = eye[2] - d * vz;
      seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
      const grain = seed / 4294967296 - 0.5;
      counts[ids[k]]++;
      if (!surface) {
        const r = (stage ? Math.min(x * x, (x - 4) ** 2, (x - 8) ** 2) : x * x) + t * t;
        const shade3 = r < 24 ? shadeAt(x, y, t, 0.016) * sat((24 - r) * 0.125) : 0;
        if (shade3 > 0.5) floorShadow++;
        const lightPool = 1 / (1 + 0.19 * r);
        const foot = 1 / (1 + 0.13 * r ** 4);
        const a2 = (1 - shade3 * 0.57) * (1 - 0.79 * foot);
        const level = (0.11 + 0.89 * lightPool) * a2;
        const surfaceGrain = grain * 7;
        buf[l++] = clip(6 + level * 51 + surfaceGrain);
        buf[l++] = clip(10 + level * 65 + surfaceGrain);
        buf[l++] = clip(14 + level * 77 + surfaceGrain);
        continue;
      }
      const inv = 1 / Math.sqrt(nx[k] * nx[k] + ny[k] * ny[k] + nz[k] * nz[k] || 1);
      const a = nx[k] * inv, b = ny[k] * inv, c = nz[k] * inv;
      const facing = sat((a * vx + b * vy + c * vz) / Math.sqrt(1 + sx * sx + sy * sy));
      const ndl = sat(a * light[0] + b * light[1] + c * light[2]);
      const shade2 = ndl > 0.01 ? shadeAt(x, y, t, 0.018 + 0.037 * (1 - ndl)) : 0;
      if (shade2 > 0.6) occluded++;
      const material = materials[mat[k]], m = material[3], rough = material[4];
      const invView = 1 / Math.sqrt(1 + sx * sx + sy * sy);
      const rx = 2 * facing * a - vx * invView, ry = 2 * facing * b - vy * invView, rz = 2 * facing * c - vz * invView;
      const fresnel = (1 - facing) ** 4;
      const rim = sat(0.51 * a + 0.45 * b - 0.73 * c);
      const key = sat(rx * light[0] + ry * light[1] + rz * light[2]);
      const bounce = 0.32 + 0.18 * b + 0.07 * rim;
      const direct = ndl * (1 - shade2 * 0.81);
      const stripe = sat(1 - Math.abs(rx + 0.64) / (rough * 0.46 + 0.089)) * sat(0.69 + 0.68 * ry);
      const strip2 = sat(1 - Math.abs(rz + 0.47) / (0.085 + rough * 0.3)) * sat(rx + 0.6);
      const glint = key ** (12 + 100 * (1 - rough)) * (1 - shade2 * 0.88);
      const metallic = 0.3 + 0.36 * ry + 0.8 * stripe + 0.72 * strip2 + 0.38 * rim;
      let nearby = 0;
      const s = Math.max(1, Math.round(w / 174));
      if (i > 4 * s && i < w - 4 * s && j > 4 * s && j < h - 4 * s) {
        for (let r = s; r <= s * 4; r *= 2) {
          const distance = r * d / f;
          const du = k + r, dv = k + r * w;
          const aa = d - 1 / z[du], bb = d - 1 / z[k - r], cc = d - 1 / z[dv], dd = d - 1 / z[k - r * w];
          nearby += sat(aa / distance - 0.77) * sat(1 - aa * 1.85) + sat(bb / distance - 0.77) * sat(1 - bb * 1.85);
          nearby += sat(cc / distance - 0.77) * sat(1 - cc * 1.85) + sat(dd / distance - 0.77) * sat(1 - dd * 1.85);
        }
      }
      const ambient = (0.68 + 0.32 * sat(y * 4)) * (1 - 0.042 * nearby);
      const reflect = m * (metallic + 0.45 * direct) + (0.68 * direct + bounce) * (1 - m);
      const value = material[5] !== void 0 ? Math.max(material[5], ambient * reflect) : stage && (mat[k] === 8 || mat[k] === 10 || mat[k] === 4 && y > 2) ? Math.max(0.97, ambient * reflect) : ambient * reflect;
      const highlight = glint * (126 + 90 * m) + (1 - rough) * ((stripe + strip2) * 43 + fresnel * 92) + rim ** 4 * 41;
      let texture = grain * (3 + 6 * rough) + m * Math.sin(y * 1592 + x * 0.5) * 2;
      if (material[6] === "wood") {
        const line = 19 * x + Math.sin(t * 2 + x * 0.34) * 1.2 + 2 * Math.cos(7 * t - 0.85 * x);
        texture += Math.sin(line) * 3 + Math.sin(5 * line) * 2 + Math.cos(19 * line) * 2;
      }
      if (material[6] === "cloth") texture += 5 * Math.sin(310 * x) * Math.cos(252 * y) + grain * 14;
      buf[l++] = clip(material[0] * value + highlight + texture);
      buf[l++] = clip(material[1] * value + highlight + texture);
      buf[l++] = clip(material[2] * value + highlight * (1 + 0.14 * rim) + texture);
    }
  }
  const bounds = [1, 1, 0, 0];
  for (const [point] of mesh.points) {
    const [u, v] = cam.project(point);
    bounds[0] = Math.min(bounds[0], u / w);
    bounds[1] = Math.min(bounds[1], v / h);
    bounds[2] = Math.max(bounds[2], u / w);
    bounds[3] = Math.max(bounds[3], v / h);
  }
  const rays = mesh.checkRays ? probe(mesh, view, w, h) : null;
  const landmarks2 = Object.fromEntries(Object.entries(mesh.anchors).map(([name, p]) => {
    const [u, v, q] = cam.project(p), i = Math.floor(v) * w + Math.floor(u);
    return [name, {
      world: p,
      screen: [u / w, v / h],
      depth: 1 / q,
      front: u >= 0 && v >= 0 && u < w && v < h ? mesh.names[ids[i]] : null,
      ...rays ? { ray: rays[name] } : {}
    }];
  }));
  return { pixels: buf, stats: {
    bounds,
    vertices: mesh.points.length,
    triangles: mesh.faces.length,
    floorShadow,
    occluded,
    visible: Object.fromEntries(mesh.names.map((s, i) => [s, counts[i]])),
    landmarks: landmarks2
  } };
}

// ../studio/mechanisms.mjs
var rubber = 0;
var enamel = 1;
var metal = 2;
var edge = 3;
var ivory = 4;
var ink2 = 5;
var red = 6;
var brass = 7;
var up = [0, 0, -1];
function palette(finish) {
  return [
    [15, 19, 22, 0.08, 0.74],
    [...rgb(finish.paint), 0.14, 0.32],
    [...rgb(finish.alloy), 0.93, 0.22],
    [191, 211, 218, 0.94, 0.24],
    [243, 231, 196, 0.01, 0.88],
    [14, 24, 32, 0.02, 0.83],
    [246, 82, 25, 0.05, 0.38],
    [213, 150, 65, 0.91, 0.26]
  ];
}
function pose(job, f) {
  const { hit, frames, bounce, orbit, object } = job;
  const t = f - hit;
  const compression = step(t, -17, -6) * 0.34 + 0.66 * step(t, -6, 0);
  const settle2 = t <= 0 ? 0 : bounce * Math.abs(Math.sin(t * 0.61)) * Math.exp(-t / 5);
  const release = object === "press" ? step(t, 6, 22) : 0;
  const phase = compression * (1 - release) - settle2;
  const orbiting = step(f, 0, frames - 35);
  const elevation = step(f, frames - 45, frames - 9);
  const angle = (orbit[0] + (orbit[1] - orbit[0]) * orbiting) * tau3 / 360;
  const tilt = (object === "press" ? 20 + 17 * elevation : 31 + 22 * elevation) * tau3 / 360;
  const distance = object === "press" ? 8.1 : 7.3;
  const target = [0, object === "press" ? 1.83 - 0.23 * elevation : 1.18 - 0.85 * elevation, object === "press" ? 0 : -0.55 * (1 - elevation)];
  const eye = add(target, mul([Math.sin(angle) * Math.cos(tilt), Math.sin(tilt), Math.cos(angle) * Math.cos(tilt)], distance));
  const rear = step(f, 4, frames * 0.28) * (1 - step(f, frames * 0.52, frames * 0.74));
  return { f, phase, settle: settle2, release, impact: t === 0, view: { target, eye, focal: object === "press" ? 1.72 : 1.68 - 0.44 * rear + 0.23 * elevation } };
}
function check(g, center, right, vertical, scale2, material) {
  const pt = (x, y) => add(add(center, right, x * scale2), vertical, y * scale2);
  const u = pt(-0.47, 0), v = pt(-0.14, -0.31), w = pt(0.46, 0.34);
  g.rod(u, v, 0.081 * scale2, material, 12);
  g.rod(v, w, 0.081 * scale2, material, 12);
}
function screw(g, p, axis, r) {
  g.rod(p, add(p, axis, 0.018), r, edge, 20, 6e-3);
  const v = add(p, axis, 0.0185);
  g.rod(add(v, X, -r * 0.65), add(v, X, r * 0.65), r * 0.095, rubber, 6);
}
function press(g, job, p) {
  const { part, rod, revolve, block, mark, label } = g;
  part("feet");
  for (const x of [-1, 1]) for (const z of [-0.81, 0.81]) rod([x, 0, z], [x, 0.11, z], 0.148, rubber, 24, 0.02);
  part("base");
  block([0, 0.205, 0], [2.65, 0.27, 2.33], enamel, 0.24, 0.06);
  block([0, 0.343, 0], [2.56, 0.027, 2.24], metal, 0.21, 0.01);
  block([0, 0.401, 0], [2.5, 0.095, 2.18], enamel, 0.2, 0.04);
  for (const x of [-1.08, 1.08]) for (const z of [-0.9, 0.9]) screw(g, [x, 0.45, z], Y, 0.057);
  const paper3 = 0.501;
  block([0, 0.465, 0.22], [1.97, 0.032, 1.65], rubber, 0.062, 0.01);
  part("card");
  block([0, 0.491, 0.27], [1.76, 0.02, 1.55], ivory, 0.029, 6e-3);
  for (let j = 0; j < 3; j++) block([-0.72, paper3 + 2e-3, 0.81 - 0.056 * j], [0.16 + 0.06 * j, 4e-3, 0.016], ink2, 0, 0);
  for (let j = 0; j < 18; j++) block([0.39 + 0.022 * j, paper3 + 3e-3, 0.83], [j % 2 ? 0.014 : 7e-3, 5e-3, 0.17], ink2, 0, 0);
  if (p.f >= job.hit) {
    part("imprint");
    label(job.title, [0, paper3 + 2e-3, 0.215], X, up, Math.min(0.188, 1.27 / job.title.length), red, 0.17);
    for (const z of [-0.01, 0.44]) block([0, paper3 + 2e-3, z], [1.27, 4e-3, 0.021], red, 0, 0);
    mark("mark", [0, paper3 + 2e-3, 0.215]);
  }
  part("tower");
  block([0, 1.69, -0.78], [0.68, 2.49, 0.5], enamel, 0.13, 0.057);
  block([0, 0.697, -0.78], [0.87, 0.49, 0.59], enamel, 0.113, 0.055);
  block([0, 0.917, -0.78], [0.79, 0.052, 0.548], metal, 0.1, 0.016);
  part("rear");
  block([0, 1.73, -1.031], [0.42, 1.02, 0.026], metal, 0.012, 8e-3);
  for (let j = 0; j < 8; j++) block([0, 1.42 + 0.09 * j, -1.05], [0.288, 0.033, 0.018], rubber, 5e-3, 3e-3);
  mark("rear", [0, 1.74, -1.052]);
  part("bridge");
  block([0, 2.39, -0.26], [0.74, 0.38, 1.52], enamel, 0.16, 0.082);
  revolve([0, 2.39, 0.2], Y, [[0, -0.24], [0.34, -0.24], [0.41, -0.16], [0.41, 0.17], [0.36, 0.23], [0, 0.23]], enamel);
  for (const y of [2.12, 2.62]) rod([0, y, 0.2], [0, y + 0.073, 0.2], 0.259, metal, 48, 0.018);
  for (let j = 0; j < 3; j++) block([0, 2.32 + 0.067 * j, 0.61], [0.17, 0.022, 0.016], metal, 6e-3, 3e-3);
  mark("front", [0, 2.39, 0.62]);
  const gap = 0.76 * (1 - p.phase), bottom = paper3 + gap, top = bottom + 0.306;
  const pivot = [0, 2.86, -0.78], pin = [0, 2.86 + gap, 0.2];
  part("die");
  block([0, bottom + 0.051, 0.2], [1.55, 0.102, 0.699], rubber, 0.078, 0.019);
  block([0, bottom + 0.17, 0.2], [1.64, 0.16, 0.791], metal, 0.11, 0.034);
  block([0, bottom + 0.267, 0.2], [1.45, 0.077, 0.7], enamel, 0.091, 0.024);
  mark("contact", [0, bottom, 0.2]);
  mark("stock", [0, paper3, 0.2]);
  part("piston");
  rod([0, top, 0.2], pin, 0.131, edge, 44, 0.014);
  rod([0, top, 0.2], [0, top + 0.114, 0.2], 0.245, metal, 40, 0.018);
  rod([0, pin[1] - 0.134, 0.2], pin, 0.157, metal, 32, 0.01);
  const a = top + 0.114, b = 2.12;
  part("spring");
  let last;
  for (let j = 0; j <= 120; j++) {
    const t = j / 120, phi = t * tau3 * 5;
    const next = [0.179 * Math.sin(phi), a + (b - a) * t, 0.2 + 0.179 * Math.cos(phi)];
    if (last) rod(last, next, 0.028, edge, 7);
    last = next;
  }
  part("arm");
  const v = unit(add(pin, pivot, -1)), normal = [0, v[2], -v[1]];
  for (const x of [-0.216, 0.216]) {
    block(add(add(pivot, v, 0.78), X, x), [0.108, 0.226, 1.88], metal, 0.051, 0.024, normal);
    block(add(add(add(pivot, v, 1.15), X, x), X, 0.054 * Math.sign(x)), [0.012, 0.103, 0.497], rubber, 5e-3, 2e-3, normal);
  }
  for (const pos of [pivot, pin]) {
    rod(add(pos, X, -0.402), add(pos, X, 0.402), 0.102, edge, 30, 0.01);
    for (const s of [-1, 1]) {
      const a2 = add(pos, X, s * 0.319), b2 = add(pos, X, s * 0.384);
      rod(a2, b2, 0.149, metal, 30, 0.016);
      rod(b2, add(b2, X, s * 0.025), 0.073, rubber, 18, 7e-3);
    }
  }
  const grip = add(pivot, v, 1.73);
  rod(add(grip, X, -0.8), add(grip, X, 0.8), 0.115, edge, 32, 0.018);
  for (const s of [-1, 1]) {
    const side = mul(X, s);
    revolve(grip, side, [[0, 0.3], [0.154, 0.3], [0.185, 0.36], [0.199, 0.683], [0.171, 0.789], [0.117, 0.82], [0, 0.82]], red, 32);
    rod(add(grip, side, 0.326), add(grip, side, 0.355), 0.19, metal, 32, 6e-3);
    rod(add(grip, side, 0.819), add(grip, side, 0.835), 0.084, metal, 24, 7e-3);
  }
  mark("handle", grip);
  mark("hinge", pivot);
  p.joint = Math.atan2(v[1], v[2]);
  p.gap = gap;
}
function compass(g, job, p) {
  const { rod, part, revolve, mark, label, polygon } = g;
  const zero = [0, 0, 0];
  part("case");
  revolve(zero, Y, [[0, 0], [1.16, 0], [1.32, 0.06], [1.394, 0.14], [1.394, 0.4], [1.35, 0.465], [1.26, 0.498], [1.22, 0.498], [1.21, 0.368], [0, 0.368]], metal, 88);
  for (let i = 0; i < 80; i++) {
    const t = tau3 * i / 80, v = [Math.sin(t) * 1.39, 0.17, Math.cos(t) * 1.39];
    rod(v, add(v, Y, 0.193), 0.019, enamel, 6);
  }
  revolve(zero, Y, [[1.217, 0.478], [1.34, 0.466], [1.335, 0.5], [1.32, 0.52], [1.259, 0.52], [1.208, 0.49], [1.208, 0.365]], metal, 88);
  part("dial");
  rod([0, 0.365, 0], [0, 0.396, 0], 1.212, ivory, 80);
  const at = (t, r, h = 0.51) => [r * Math.sin(t), h - 0.112, -r * Math.cos(t)];
  for (let i = 0; i < 72; i++) {
    const t = tau3 * i / 72;
    rod(at(t, i % 3 ? 0.999 : 0.9), at(t, 1.101), i % 3 ? 7e-3 : 0.014, i === 0 ? red : ink2, 6);
  }
  for (let j = 0; j < 8; j++) {
    const t = j * tau3 / 8, r = j % 2 ? 0.46 : 0.689;
    polygon([at(t, r), at(t - 0.69, 0.16), at(t, 0)], Y, ink2);
    polygon([at(t, r), at(t + 0.69, 0.16), at(t, 0)], Y, brass);
  }
  for (let j = 0; j < 4; j++) label("NESW"[j], at(j * tau3 / 4, 0.801, 0.513), X, up, 0.122, j ? ink2 : red);
  mark("north", at(0, 0.8, 0.514));
  part("needle");
  const swing = (1 - step(p.f, 0, job.hit - 7)) * tau3 * 1.1 + Math.sin(p.f * 0.49) * Math.exp(-p.f * 0.042) * 0.8;
  for (const [t, m] of [[swing, red], [swing + Math.PI, edge]]) {
    polygon([at(t, 0.972, 0.515), at(t - 1.57, 0.11, 0.515), at(t, 0.01, 0.515), at(t + 1.57, 0.11, 0.515)], Y, m);
  }
  rod([0, 0.403, 0], [0, 0.421, 0], 0.11, metal, 22);
  mark("needle", at(swing, 0.82, 0.515));
  part("hinge");
  const pivot = [0, 0.52, -1.344];
  rod(add(pivot, X, -0.51), add(pivot, X, 0.51), 0.097, edge, 24, 0.013);
  for (const x of [-0.438, 0, 0.438]) {
    const a = add(pivot, X, x - 0.09);
    rod(a, add(a, X, 0.18), 0.112, metal, 24, 0.012);
  }
  mark("hinge", pivot);
  const theta = (1 - p.phase) * 1.83;
  const z = [0, Math.sin(theta), Math.cos(theta)], y = [0, Math.cos(theta), -Math.sin(theta)];
  const lid = add(pivot, z, 1.344);
  part("lid");
  revolve(lid, y, [
    [0, 4e-3],
    [1.25, 4e-3],
    [1.25, 0],
    [1.335, 0],
    [1.375, 0.045],
    [1.375, 0.127],
    [1.318, 0.18],
    [1.18, 0.216],
    [0, 0.216]
  ], metal, 88);
  part("outside");
  rod(add(lid, y, 0.211), add(lid, y, 0.236), 1.154, enamel, 84, 0.012);
  for (let j = 0; j < 24; j++) {
    const t = j * tau3 / 24, v = add(mul(X, Math.cos(t)), z, Math.sin(t));
    const a = add(lid, y, 0.237);
    rod(add(a, v, j % 3 ? 0.97 : 0.883), add(a, v, 1.038), j % 3 ? 9e-3 : 0.02, metal, 8);
  }
  label(job.title, add(lid, y, 0.239), X, mul(z, -1), Math.min(0.23, 1.52 / job.title.length), ivory);
  mark("cap", add(lid, y, 0.239));
  part("inside");
  rod(add(lid, y, 1e-3), add(lid, y, 4e-3), 1.235, enamel, 84);
  for (const r of [0.73, 0.79, 1.13]) {
    revolve(lid, y, [[r, -3e-3], [r + 0.019, -3e-3], [r + 0.019, 2e-3]], metal, 72);
  }
  check(g, add(lid, y, -0.015), X, z, 0.94, metal);
  mark("seal", add(lid, y, -0.04));
  mark("contact", add(lid, z, 1.31));
  mark("stock", [0, 0.52, 1.31]);
  p.gap = Math.sin(theta) * 2.654;
  p.joint = theta;
}
function construct(job, f) {
  const mesh = geometry(job.font), p = pose(job, f);
  if (job.font) mesh.checkRays = true;
  if (job.object === "press") press(mesh, job, p);
  else compass(mesh, job, p);
  return { mesh, pose: p, materials: palette(job.finish) };
}

// ../studio/actions.mjs
var masses = { paper: 1, metal: 16 };
var unit2 = (t) => Math.max(0, Math.min(1, t));
var rad = Math.PI / 180;
function variation(seed, id) {
  let n = seed | 0;
  for (const ch of id) n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
  n = Math.imul(n ^ n >>> 16, 73244475);
  return ((n ^ n >>> 16) >>> 0) / 4294967296;
}
function body(spec) {
  const { material, seed, id, hit } = spec;
  if (!Object.hasOwn(masses, material) || typeof id !== "string" || !id || !Number.isSafeInteger(seed) || !Number.isSafeInteger(hit) || hit < 0)
    throw new TypeError("An action needs an ID, integer seed, material and contact frame.");
  return { mass: masses[material], phase: variation(seed, id) };
}
function settle(age, mass, phase) {
  const duration = mass === 1 ? 17 : 5;
  if (age <= 0 || age >= duration) return { lift: 0, angle: 0 };
  const t = age / duration;
  const envelope = (1 - t) ** 2 / Math.sqrt(mass);
  const swing = Math.sin(t * Math.PI * 2.5) * envelope;
  return { lift: Math.abs(swing) * (0.22 + 0.1 * phase), angle: (phase > 0.5 ? 1 : -1) * 17 * swing };
}
function stamp(spec) {
  const { mass, phase } = body(spec);
  const { start, hit, end, throwDistance } = spec;
  if (start > hit || end <= hit || !(throwDistance > 0)) throw new TypeError("Invalid stamp stroke.");
  return (f) => {
    const approach = f >= hit ? 1 : unit2((f - start) / (hit - start)) ** (mass === 1 ? 1.7 : 3);
    const u = f <= hit ? 0 : unit2((f - hit - 1) / Math.max(1, end - hit - 1));
    const press2 = approach * (1 - u * u * (3 - 2 * u));
    return { press: press2, gap: (1 - press2) * throwDistance, angle: settle(f - hit, mass, phase).angle, contact: f === hit };
  };
}

// ../studio/flight.mjs
var need2 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var integer = (v, a, b) => Number.isSafeInteger(v) && v >= a && v <= b;
var shape = (o, k) => need2(o && Object.getPrototypeOf(o) === Object.prototype && Object.keys(o).every((n) => k.split(" ").includes(n)), "Expected " + k);
function flightPlan(job) {
  shape(job, "schema id revision world width height frames span first stops home finish order signs focus sheets quotes");
  const { schema, id, revision, world, width, height, frames, span, first, stops, home, finish, order, signs, focus } = job;
  const paper3 = world === "archive";
  need2(schema === 1 && typeof id === "string" && /^[a-z][a-z0-9-]{0,49}$/.test(id) && integer(revision, 1, 9999) && ["archive", "garden"].includes(world), "Use a versioned flight");
  need2(integer(width, 360, 1280) && width % 2 === 0 && integer(height, 360, 1280) && height % 2 === 0 && (span ? width * 16 === height * 9 : width * 9 === height * 16) && integer(frames, 200, 450), "Use 9:16 with a presenter or 16:9 without one");
  if (span) need2(Array.isArray(span) && span.length === 2 && integer(span[0], 0, 99999) && span[1] === span[0] + frames && Number.isFinite(focus) && focus >= 0 && focus <= 1, "Select the source and crop");
  need2(integer(first, 30, 100) && Array.isArray(stops) && stops.length === 2 && integer(stops[0], first + 35, frames) && integer(stops[1], stops[0] + 58, frames) && integer(home, stops[1] + 64, frames - 40), "Leave time for travel, readings and the return");
  const roles = paper3 ? ["line", "page"] : ["water", "sun"];
  if (paper3) need2(integer(job.sheets, 2, 40) && integer(job.quotes, 1, 10), "Declare the page and quotation counts");
  else need2(job.quotes === void 0 && job.sheets === void 0, "Use counts on the report only");
  need2(Array.isArray(order) && order.length === 2 && roles.every((k) => order.includes(k)), "Use both stations once");
  shape(signs, ["start", ...roles, "end"].join(" "));
  for (const key of ["start", ...roles, "end"]) {
    const pair = signs[key];
    need2(Array.isArray(pair) && pair.length === 2 && pair.every((s) => printable(s) && s.length <= 11), "Two short lines per screen");
  }
  if (paper3) {
    const start2 = (signs.start.join(" ").match(/[0-9]+/g) ?? []).join();
    const end = (signs.end.join(" ").match(/[0-9]+/g) ?? []).join();
    need2(
      [String(job.sheets), [job.sheets, job.quotes].join()].includes(start2) && end === String(job.quotes),
      "Match the screen and the visible count"
    );
  }
  shape(finish, "paint alloy");
  for (const s of [finish.paint, finish.alloy]) need2(typeof s === "string" && /^#[a-f0-9]{6}$/i.test(s), "Supply paint and metal colors");
  const start = [0, first, stops[0] + 26, stops[1] + 26];
  const shots = ["start", ...order, "end"].map((key, i) => ({
    id: key,
    span: [start[i], start[i + 1] ?? frames],
    sign: signs[key],
    station: [0, 4, 8, 0][i]
  }));
  const events = [...stops, home].map((hit, i) => ({
    id: "seat-" + i,
    object: "carrier",
    verb: "stop",
    hit,
    span: shots[i + 1].span,
    cue: i === 2 ? "wood" : paper3 ? "paper" : "metal"
  }));
  const format2 = { width, height, frames, rate: [30, 1], audioHz: 48e3, channels: 1, samples: frames * 1600 };
  const objects = [
    { id: "carrier", kind: "mesh", world, ...paper3 ? { sheets: job.sheets, quotes: job.quotes } : {} },
    { id: "rail", kind: "mesh" },
    { id: "screens", kind: "type" },
    ...span ? [{ id: "presenter", kind: "footage", focus, span }] : []
  ];
  return {
    scene: { schema, id, revision, format: format2, objects, events, shots, style: finish },
    contacts: [],
    hits: events.map((e) => ({ ...e, f: e.hit, sample: e.hit * 1600 }))
  };
}
function journey(job, f) {
  const { first, stops: [a, b], home, span, order } = job;
  const i = step(f, first, a - 5), j = step(f, a + 26, b - 5), k = step(f, b + 26, home);
  const x = 4 * i + 4 * j - 8 * k;
  const energy = Math.sin(i * Math.PI) + Math.sin(j * Math.PI) - Math.sin(k * Math.PI);
  const shift = span ? 0.22 * (1 - step(f, first - 9, first + 19) + step(f, home - 5, home + 18)) : 0;
  const wide = span ? 0 : 1;
  const target = [x + 0.22 * energy, 1.8 - 0.04 * Math.cos(f * 0.055), 0];
  const eye = add(target, [0.5 * Math.sin(f * 0.04) - 0.76 * energy, 2.38 + 0.5 * energy, 6.7 + 0.48 * Math.abs(energy)]);
  const focal = (span ? 1.83 - shift : 0.91) + 0.022 * Math.sin(f * 0.052);
  const state = order.filter((_, index) => f >= job.stops[index]);
  return {
    f,
    x,
    shift,
    state,
    view: { target, eye, focal, shift },
    stations: [0, 4, 8],
    arrival: [a, b, home].includes(f),
    light: [-0.74, 1.25, 0.78],
    panel: wide ? "full" : "presenter"
  };
}
var dark = 0;
var paint = 1;
var alloy = 2;
var steel = 3;
var paper2 = 4;
var ink3 = 5;
var red2 = 6;
var gold = 7;
var cyan = 8;
var green = 9;
var leaf = 10;
var clay = 11;
var tint = (finish) => [
  [18, 24, 28, 0.09, 0.73],
  [...rgb(finish.paint), 0.12, 0.46],
  [...rgb(finish.alloy), 0.85, 0.24],
  [164, 180, 195, 0.9, 0.25],
  [255, 239, 213, 0.02, 0.83],
  [9, 24, 35, 0.02, 0.78],
  [251, 82, 30, 0.05, 0.4],
  [255, 188, 49, 0.2, 0.36],
  [60, 218, 255, 0.06, 0.28],
  [58, 149, 73, 0.02, 0.71],
  [169, 216, 89, 0.02, 0.51],
  [185, 79, 47, 0.01, 0.72]
];
var back = [0, 0, -1];
function sign(g, x, copy, reveal, archive, active, count) {
  const { part, block, label, mark, rod } = g;
  part("station-" + x);
  const line = (s, y, max, m) => label(s, [x, y, -0.65], X, Y, Math.min(max, 2.55 / s.length), m, 0.16);
  for (const dx of [-1.25, 1.25]) {
    rod([x + dx, 0.01, -1], [x + dx, 3.12, -1], 0.079, alloy, 12);
    rod([x + dx, 0.01, -1], [x + dx, 0.12, -1], 0.22, paint, 18, 0.02);
  }
  block([x, 2.71, -0.87], [3.18, 1.52, 0.348], paint, 0.16, 0.06);
  block([x, 2.71, -0.694], [3.02, 0.052, 1.395], alloy, archive ? 0.106 : 0.372, 0.011, Z);
  block([x, 2.71, -0.66], [2.927, 0.016, 1.295], ink3, archive ? 0.084 : 0.35, 3e-3, Z);
  if (reveal > 0) {
    line(copy[0], 2.993, 0.273, archive ? cyan : leaf);
    line(copy[1], 2.506, 0.407, paper2);
  }
  if (count) {
    for (let j = 0; j < count; j++) block([x + (j - (count - 1) / 2) * 0.19, 2.146, -0.641], [0.136, 0.056, 0.012], gold, 5e-3, 2e-3);
  } else block([x, 2.146, -0.641], [0.313, 0.032, 0.012], active ? gold : steel, 5e-3, 2e-3);
  if (reveal < 1) {
    const h = 1.306 * (1 - reveal);
    block([x, 3.36 - h / 2, -0.615], [2.96, 0.034, h], paint, archive ? 0.064 : 0.25, 3e-3, Z);
    block([x, 3.36 - h, -0.59], [2.96, 0.048, 0.048], alloy, 0.01, 3e-3);
  }
  mark("read-" + x, [x, 2.75, -0.638]);
  mark("left-" + x, [x - 1.32, 2.75, -0.638]);
  mark("right-" + x, [x + 1.32, 2.75, -0.638]);
}
function shelf(g, x) {
  const { block, part, rod } = g;
  part("archive");
  for (let j = 0; j < 3; j++) {
    const y = 3.92 + j * 0.21;
    rod([x - 2, y, -2.21], [x + 2, y, -2.21], 0.048, j === 0 ? alloy : paint, 10);
    rod([x - 2, 0.037, 2.3 + j * 0.12], [x + 2, 0.037, 2.3 + j * 0.12], 0.025, j === 0 ? alloy : dark, 8);
  }
  for (const s of [-1, 1]) {
    const u = x + 1.72 * s;
    block([u, 1.98, -1.63], [0.62, 3.96, 0.65], paint, 0.061, 0.028);
    for (let j = 0; j < 8; j++) {
      block([u, 0.31 + j * 0.471, -1.27], [0.538, 0.412, 0.15], dark, 0.03, 9e-3);
      block([u, 0.356 + j * 0.471, -1.189], [0.302, 0.103, 0.02], j % 3 ? paper2 : alloy, 7e-3, 2e-3);
      block([u, 0.212 + j * 0.471, -1.16], [0.2, 0.045, 0.065], steel, 0.01, 3e-3);
    }
  }
}
function growth(g, x, y, z, n, r = 1, background = false) {
  const { polygon, part, rod } = g;
  part("foliage");
  for (let i = 0; i < n; i++) {
    const t = i * 2.42, a = [x, y + i * 0.019, z], v = [Math.cos(t), 0, Math.sin(t)], side = [v[2], 0, -v[0]], len = r * (0.36 + 0.04 * (i % 4));
    const mid = add(add(a, v, len * 0.47), Y, len * 0.61);
    const end = add(add(a, v, len), Y, len * (0.49 + i % 3 * 0.32));
    for (const s of [-1, 1]) {
      const p = add(mid, side, s * len * 0.227), c = background ? s > 0 ? green : paint : s > 0 ? leaf : green;
      polygon([a, p, mid], Y, c);
      polygon([mid, p, end], Y, c);
    }
    rod(a, mid, r * 0.011, green, 5);
  }
}
function greenhouse(g, x) {
  const { rod, part, block } = g;
  part("frame");
  for (let i = 0; i < 16; i++) {
    const pt = (t) => [x + 2.01 * Math.cos(t), 2.37 + 1.685 * Math.sin(t), -1.91];
    rod(pt(Math.PI * i / 16), pt(Math.PI * (i + 1) / 16), 0.052, alloy, 9);
  }
  for (const s of [-1, 1]) {
    const u = x + 1.84 * s;
    rod([x + 2 * s, 0.01, -1.91], [x + 2 * s, 2.37, -1.91], 0.052, alloy, 9);
    block([u, 0.29, -1.49], [0.62, 0.59, 0.76], paint, 0.082, 0.03);
    growth(g, u, 0.57, -1.46, 10, 1.18, true);
    growth(g, u + 0.26 * s, 0.67, -1.86, 11, 2.04, true);
    for (let j = 0; j < 3; j++) growth(g, u + 0.5 * s, 0.02, -2.5 - j * 0.38, 7, 2.48 + j * 0.46, true);
  }
}
function stationTool(g, x, key, job, index, f) {
  const { block, rod, part, mark } = g;
  const hit = job.stops[index], age = f - hit;
  if (age <= -32) return;
  const firstVertex = g.points.length;
  part("tool-" + x);
  if (job.world === "archive") {
    const stroke = stamp({ start: hit - 8, hit, end: hit + 12, material: "metal", id: key, seed: 1, throwDistance: 0.53 })(f);
    const u = x + (key === "line" ? -0.32 : 0.32), y = 1.12 + stroke.gap;
    block([u, 1.89, -0.84], [0.29, 0.286, 0.25], steel, 0.03, 0.016);
    block([u, 1.77, -0.28], [0.355, 0.132, 1.25], alloy, 0.042, 0.017);
    block([u, 1.823, 0.202], [0.274, 0.04, 0.206], paint, 0.043, 0.011);
    rod([u, y, 0.23], [u, 1.75, 0.23], 0.092, steel, 18);
    block([u, y + 0.063, 0.23], [0.55, 0.125, 0.662], red2, 0.05, 0.016);
    mark("tool-" + x, [u, y, 0.23]);
    mark("seat-" + x, [u, 1.12, 0.23]);
  } else if (key === "water") {
    rod([x - 0.79, 2, -0.79], [x - 0.79, 1.58, -0.79], 0.068, alloy, 12);
    rod([x - 0.79, 1.58, -0.79], [x - 0.79, 1.58, 0.04], 0.068, alloy, 12);
    rod([x - 0.79, 1.58, 0.04], [x - 0.276, 1.58, 0.04], 0.068, alloy, 12);
    for (let j = 0; j < 4; j++) {
      const t = (age + 11 - j * 4) / 11;
      if (t >= 0 && t <= 1) {
        const a = [x - 0.276 + 0.063 * t, 1.54 - 0.502 * t * t, 0.04];
        rod(a, add(a, Y, 0.108), 0.049, cyan, 9, 0.019);
        if (!j) {
          mark("tool-" + x, a);
          mark("seat-" + x, [x - 0.213, 1.038, 0.04]);
        }
      }
    }
  } else {
    const u = x + 0.955, v = 1.56;
    rod([u, 2, -0.72], [u, v, -0.72], 0.038, alloy, 9);
    rod([u, v, -0.75], [u, v, -0.52], 0.266, gold, 36, 0.015);
    for (let j = 0; j < 10; j++) {
      const t = j * tau3 / 10 + f * 0.017, ax = Math.cos(t), ay = Math.sin(t);
      rod([u + ax * 0.33, v + ay * 0.33, -0.51], [u + ax * 0.417, v + ay * 0.417, -0.51], 0.024, gold, 6);
    }
    if (age >= -7 && age < 16) {
      for (let j = 0; j < 3; j++) rod([u - 0.28 + j * 0.08, v - 0.15 - j * 0.037, -0.51], [x - 0.16 + j * 0.22, 1.08, 0.02], 0.016, gold, 5);
    }
  }
  const lower = step(age, -32, -17) * (1 - step(age, 17, 32));
  if (lower < 1) for (let i = firstVertex; i < g.points.length; i++) {
    const v = g.points[i][0];
    v[1] = 1.96 + (v[1] - 1.96) * lower;
    v[2] = -0.85 + (v[2] + 0.85) * lower;
  }
}
function carriage(g, job, p) {
  const { x, state, f } = p, archive = job.world === "archive";
  const { rod, block, part, mark, label, revolve } = g;
  part("carrier");
  const rest = settle(f - job.home, 16, 0.35), lift = rest.lift * 0.06;
  for (const dx of [-0.664, 0.664]) {
    rod([x + dx, 0.246, -0.297], [x + dx, 0.246, 0.731], 0.182, dark, 20, 0.012);
    rod([x + dx, 0.246, 0.73], [x + dx, 0.246, 0.764], 0.152, alloy, 18, 0.01);
    rod([x + dx, 0.246, 0.76], [x + dx, 0.246, 0.771], 0.078, steel, 12);
  }
  block([x, 0.507 + lift, 0.2], [1.92, 0.207, 1.37], paint, 0.139, 0.032);
  block([x, 0.619 + lift, 0.2], [1.85, 0.043, 1.33], alloy, 0.087, 0.016);
  mark("carrier", [x, 0.54 + lift, 0.887]);
  for (let i = 0; i < 2; i++) {
    const id = (archive ? ["line", "page"] : ["water", "sun"])[i];
    const c = state.includes(id) ? i ? gold : cyan : dark;
    rod([x - 0.139 + i * 0.278, 0.51 + lift, 0.885], [x - 0.139 + i * 0.278, 0.51 + lift, 0.907], 0.052, c, 18);
  }
  if (archive) {
    part("card");
    block([x, 0.749, 0.23], [1.6, 0.22, 0.992], dark, 0.115, 0.034);
    const thickness = 0.26 / job.sheets;
    for (let j = 0; j < job.sheets; j++) block([x + 6e-3 * Math.sin(j * 32), 0.86 + (j + 0.5) * thickness, 0.23], [1.49, thickness, 0.91], paper2, 0.012, 0);
    for (let i = 0; i < 2; i++) {
      const id = i ? "page" : "line", u = x + (i ? 0.32 : -0.32);
      if (state.includes(id)) {
        label(i ? "PAGE" : "LINE", [u, 1.122, 0.23], X, back, 0.117, ink3, 0.158);
        block([u, 1.124, 0.383], [0.486, 6e-3, 0.036], i ? red2 : paint, 2e-3, 1e-3);
      }
    }
    const quantity = job.quotes, plural = quantity === 1 ? "" : "S";
    const status = state.length === 2 ? quantity + " CITED" : state.includes("line") ? quantity + " QUOTE" + plural : f >= job.first ? quantity + " POINT" + plural : "REPORT";
    label(status, [x, 0.747, 0.732], X, Y, 0.142, paper2);
    mark("stock", [x, 1.12, 0.23]);
  } else {
    part("pot");
    revolve([x, 0.64, 0.187], Y, [[0, 0], [0.326, 0], [0.403, 0.338], [0.444, 0.36], [0.444, 0.434], [0.343, 0.434], [0.343, 0.389], [0, 0.389]], clay, 40);
    rod([x, 1.027, 0.187], [x, 1.038, 0.187], 0.349, ink3, 36);
    const a = step(f, job.stops[0], job.stops[0] + 19), b = step(f, job.stops[1], job.stops[1] + 17);
    const height = 0.063 + 0.19 * a + 0.286 * b;
    rod([x, 1.035, 0.187], [x, 1.035 + height, 0.187], 0.032, green, 10);
    growth(g, x, 1.038, 0.187, 4, 0.32 + a * 0.59);
    if (b > 0) {
      part("flower");
      const y = 1.036 + height;
      for (let i = 0; i < 9; i++) {
        const t = i * tau3 / 9;
        rod([x, y, 0.196], [x + Math.sin(t) * 0.231 * b, y + Math.cos(t) * 0.231 * b, 0.2], 0.078 * b, gold, 12, 0.05 * b);
      }
      rod([x, y, 0.2], [x, y, 0.323], 0.112 * b, clay, 24, 0.021);
    }
    mark("sprout", [x, 1.034 + height, 0.187]);
  }
}
function place(job, f) {
  const g = geometry(), p = journey(job, f);
  g.stage = true;
  const { block, part, rod } = g, archive = job.world === "archive";
  part("rail");
  block([4, 0.025, 0.2], [13, 0.05, 1.62], dark, 0.19, 0.012);
  for (const z of [-0.257, 0.66]) rod([-2.45, 0.043, z], [10.45, 0.043, z], 0.021, alloy, 10);
  for (let i = 0; i <= 70; i++) block([-2.3 + i * 0.18, 0.052, 0.92], [0.035, 0.013, i % 5 === 0 ? 0.127 : 0.067], steel, 0, 0);
  for (let i = 0; i < 3; i++) {
    const x = i * 4, hit = job.stops[i - 1], end = f >= job.home - 22;
    if (archive) shelf(g, x);
    else greenhouse(g, x);
    const key = i ? job.order[i - 1] : end ? "end" : "start";
    const reveal = i ? step(f, hit - 20, hit - 8) * (1 - step(f, hit + 24, hit + 34)) : 1 - step(f, job.first, job.first + 14) + step(f, job.home - 18, job.home - 5);
    sign(
      g,
      x,
      job.signs[key],
      reveal,
      archive,
      i ? f >= hit : end,
      key === "end" || key === "start" && job.signs.start.every((s) => /[0-9]/.test(s)) ? job.quotes : null
    );
    if (i) stationTool(g, x, key, job, i - 1, f);
  }
  carriage(g, job, p);
  return { mesh: g, pose: p, materials: tint(job.finish) };
}

// ../studio/volume.mjs
var here = fileURLToPath(import.meta.url);
var need3 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var int = (v, a, b) => Number.isSafeInteger(v) && v >= a && v <= b;
var fields = (a, list) => need3(a && Object.getPrototypeOf(a) === Object.prototype && Object.keys(a).every((k) => list.split(" ").includes(k)), "Expected " + list);
function volumePlan(job) {
  if (job.world) return seal({ schema: 1, kind: "flight", ...flightPlan(job) });
  fields(job, "schema id revision object width height frames hit bounce orbit finish title");
  const { schema, id, revision, object, width, height, frames, hit, bounce, orbit, finish, title } = job;
  need3(schema === 1 && typeof id === "string" && /^[a-z][a-z0-9-]{0,49}$/.test(id) && int(revision, 1, 99999) && ["press", "compass"].includes(object), "Choose a versioned mechanism");
  need3(int(width, 180, 1080) && width % 6 === 0 && width * 4 === height * 3 && int(frames, 80, 300) && int(hit, 36, frames - 25) && Number.isFinite(bounce) && bounce >= 0 && bounce <= 0.4, "Check 3:4 dimensions, hit, bounce and duration");
  need3(Array.isArray(orbit) && orbit.length === 2 && orbit.every((a) => Number.isFinite(a) && Math.abs(a) <= 720) && Math.abs(orbit[1] - orbit[0]) <= 400, "Use a single orbit in degrees");
  fields(finish, "paint alloy");
  need3([finish.paint, finish.alloy].every((s) => typeof s === "string" && /^#[0-9a-f]{6}$/i.test(s)), "Choose paint and alloy in hex");
  need3(typeof title === "string" && /^[A-Z0-9][A-Z0-9 -]{0,8}$/.test(title) && title === title.trim(), "Supply a 1 to 9 character label");
  const parts = object === "press" ? ["feet", "base", "card", "imprint", "tower", "rear", "bridge", "die", "piston", "spring", "arm"] : ["case", "dial", "needle", "hinge", "lid", "outside", "inside"];
  const objects = parts.map((id2) => ({ id: id2, kind: "mesh", assembly: object, ...["imprint", "outside"].includes(id2) ? { title } : {} }));
  const event = { id: "impact", object: object === "press" ? "die" : "lid", verb: "stamp", hit, span: [hit - 17, frames], cue: object === "press" ? "wood" : "metal" };
  const format2 = { width, height, frames, rate: [30, 1], audioHz: 48e3, channels: 1, samples: frames * 1600 };
  const scene = { schema, id, revision, format: format2, objects, events: [event], style: finish, shots: [{ id: "orbit", span: [0, frames], orbit, bounce }] };
  return seal({ schema: 1, kind: "mechanism", scene, contacts: [], hits: [{ ...event, f: hit, sample: hit * 1600 }] });
}
function solidFrame(job, f, scale2 = 1) {
  need3(int(f, 0, job.frames - 1) && [1, 2].includes(scale2), "Check frame and sampling");
  const assemble = job.world ? place : construct;
  const { mesh, pose: center, materials } = assemble(job, f);
  const w = job.width * scale2, h = job.height * scale2;
  const { stats, pixels } = photograph(mesh, materials, center.view, w, h);
  const [x, y, r, b] = stats.bounds;
  if (job.world) {
    const carrier = stats.landmarks.carrier;
    need3(
      carrier.front === "carrier" && carrier.screen[1] > center.shift * 2 && carrier.screen[1] < 1,
      "Lost the carrier at frame " + f
    );
  } else need3(x >= 0 && y >= 0 && r <= 1 && b <= 1, "Silhouette clipped at frame " + f + ". Adjust the orbit.");
  const next = job.world ? journey(job, f + 1) : pose(job, f + 1);
  const fast = Math.hypot(...next.view.eye.map((v, i) => v - center.view.eye[i])) > 0.27 || !job.world && Math.abs(next.phase - center.phase) > 0.05;
  const moving = fast && f > 0 && f < job.frames - 1 && f !== job.hit;
  if (moving) {
    let exposure = function(t) {
      const { mesh: mesh2, pose: pose2 } = assemble(job, t);
      return photograph(mesh2, materials, pose2.view, w, h).pixels;
    };
    const before = exposure(f - 0.122), after = exposure(f + 0.122);
    for (let i = 0; i < pixels.length; i++) pixels[i] = before[i] + 2 * pixels[i] + after[i] + 2 >> 2;
  }
  return { pixels, evidence: { ...center, ...stats, exposures: moving ? 3 : 1, raw: sha(pixels) } };
}
var workerMode = !isMainThread && workerData?.kind === "volume";
if (workerMode) {
  volumePlan(workerData.job);
  parentPort.on("message", (f) => {
    const { pixels, evidence } = solidFrame(workerData.job, f, 2);
    parentPort.postMessage({ pixels, evidence }, [pixels.buffer]);
  });
}

// ../studio/rush.mjs
var here2 = fileURLToPath2(import.meta.url);
var check2 = (test, message) => {
  if (!test) throw new TypeError(message);
};
var fingerprint = (value) => sha(JSON.stringify(value));
var stages = ["sketch", "blockout", "animatic", "look", "export"];
var limits = {
  sketch: "Five poses. Use for framing only. No timing or sound.",
  blockout: "Every pose at low resolution. Silent. Check edge crossings, texture and type at full size.",
  animatic: "Every frame and the intended sound. Judge timing here. Check the type and light at full size.",
  look: "One full-resolution exposure. Check movement and the final grade in the movie.",
  export: "Full-size master with PCM. Check playback and sound separately on your target device."
};
var filenames = { sketch: "sketch.png", blockout: "blockout.mp4", animatic: "animatic.mp4", look: "look.png", export: "master.mov" };
var integer2 = (n, a, b) => Number.isSafeInteger(n) && n >= a && n <= b;
var data = (path, max = 256e6) => {
  const stat = lstatSync(path);
  check2(stat.isFile() && stat.size <= max, "Expected a bounded local file");
  return readFileSync(path);
};
var save = (path, bytes) => writeFileSync(path, Buffer.isBuffer(bytes) ? bytes : print(bytes), { mode: 384, flag: "wx" });
var load = (path) => JSON.parse(data(path, 8e6));
var silent = ["-v", "error", "-nostdin", "-xerror", "-n"];
var ff = (args) => execFileSync2("ffmpeg", [...silent, ...args], { timeout: 12e4, maxBuffer: 8e6 });
var keys = (v, names) => check2(v && Object.getPrototypeOf(v) === Object.prototype && Object.keys(v).every((k) => names.split(" ").includes(k)), "Check fields " + names);
function recipe(spec) {
  keys(spec, "schema scene font seed grade look audio");
  const { scene, font, seed, grade, look, audio } = spec;
  check2(spec.schema === 1 && scene && !scene.world && ["stroke", "condensed"].includes(font), "Choose a mechanism and stroke or condensed lettering");
  const plan = volumePlan(scene);
  check2(integer2(seed, 0, 4294967295) && integer2(look, 0, scene.frames - 1) && Array.isArray(grade) && grade.length === 3 && grade.every((v) => Number.isFinite(v) && v >= 0.7 && v <= 1.3), "Check seed, look frame and three RGB multipliers");
  if (audio !== null) {
    keys(audio, "file sha256 rights note");
    check2(typeof audio.file === "string" && /\.wav$/i.test(audio.file) && /^[a-f0-9]{64}$/.test(audio.sha256) && ["owned", "licensed", "permitted"].includes(audio.rights) && typeof audio.note === "string" && audio.note.trim() && audio.note.length <= 240, "Identify the permitted local audio");
  }
  return plan;
}
function source(spec, dir) {
  if (!spec.audio) return;
  const bytes = data(resolve(dir, spec.audio.file), 22e5);
  check2(sha(bytes) === spec.audio.sha256, "Stale audio. Confirm the replacement before revising the input digest.");
  readPcm16(bytes, 48e3, spec.scene.frames * 1600);
  return bytes;
}
function frameSpec(spec, renderer, width, scale2, f) {
  const { scene: { object, orbit, frames, hit, bounce, title, finish }, font, seed, grade } = spec;
  const printed = object === "compass" || f >= hit;
  const moving = object === "compass" || f >= hit - 18;
  return {
    renderer,
    width,
    scale: scale2,
    f,
    object,
    orbit,
    frames,
    finish,
    grade,
    seed,
    ...moving ? { hit, bounce } : {},
    ...printed ? { font, title } : {}
  };
}
function schedule(spec, renderer, stage) {
  const { scene: { width, frames, hit } } = spec;
  check2(stages.includes(stage), "Unknown preview");
  const size = stage === "sketch" ? 144 : stage === "blockout" ? 180 : stage === "animatic" ? Math.min(288, width) : width;
  const scale2 = ["look", "export"].includes(stage) ? 2 : 1;
  const indexes = stage === "sketch" ? [0, Math.floor(hit / 2), hit - 8, hit, frames - 1] : stage === "look" ? [spec.look] : Array.from({ length: frames }, (_, f) => f);
  const entries = indexes.map((f) => ({ f, key: fingerprint(frameSpec(spec, renderer, size, scale2, f)) }));
  return { stage, size, height: size * 4 / 3, scale: scale2, entries };
}
function record2(cache, key, value) {
  check2(/^[a-f0-9]{64}$/.test(key), "Bad cache key");
  const path = join(cache, key + ".bin");
  if (value) {
    const meta = Buffer.from(JSON.stringify({ key, ...value.info }) + "\n");
    const body3 = Buffer.concat([meta, value.bytes]);
    save(path, Buffer.concat([Buffer.from(sha(body3)), body3]));
  }
  if (!existsSync(path)) return null;
  const packed = data(path, 512e6), body2 = packed.subarray(64), split = body2.indexOf(10);
  check2(split > 0 && split < 6e6 && sha(body2) === packed.toString("ascii", 0, 64), "Stale cache bytes. Keep the previous movie and use a fresh cache.");
  const { key: found, ...info } = JSON.parse(body2.subarray(0, split));
  check2(found === key, "Cache key mismatch");
  return { info, bytes: body2.subarray(split + 1) };
}
function shade(pixels, seed, grade) {
  let s = seed;
  if (!seed && grade.every((v) => v === 1)) return;
  for (let i = 0; i < pixels.length; i += 3) {
    s = Math.imul(s, 1664525) + 1013904223 >>> 0;
    const texture = seed ? (s / 4294967296 - 0.5) * 4 : 0;
    for (let c = 0; c < 3; c++) pixels[i + c] = Math.min(255, Math.max(0, Math.round(grade[c] * pixels[i + c] + texture)));
  }
}
if (!isMainThread2 && workerData2?.kind === "rush") {
  const { spec, size, height, scale: scale2 } = workerData2;
  const job = { ...spec.scene, width: size, height, font: spec.font };
  parentPort2.on("message", (f) => {
    const { pixels, evidence } = solidFrame(job, f, scale2);
    shade(pixels, spec.seed, spec.grade);
    const bytes = zstdCompressSync(pixels);
    parentPort2.postMessage({ bytes, info: { ...evidence, raw: sha(pixels) } }, [bytes.buffer]);
  });
}
async function* pictures(spec, task, cache, log) {
  const { size, height, scale: scale2, entries } = task;
  const pending = /* @__PURE__ */ new Map(), workers = [];
  const count = Math.min(6, Math.max(1, availableParallelism() - 2), entries.length);
  function dispatch(i, index) {
    if (index >= entries.length) return;
    const { f, key } = entries[index];
    if (pending.has(key) || existsSync(join(cache, key + ".bin"))) return;
    const worker = workers[i] ??= new Worker2(new URL(import.meta.url), { workerData: { kind: "rush", spec, size, height, scale: scale2 } });
    pending.set(key, new Promise((done) => {
      const finish = (result) => {
        worker.off("error", error);
        worker.off("exit", exit);
        worker.off("message", finish);
        done(result);
      };
      const error = (e) => finish({ error: e }), exit = () => error(Error("Frame worker stopped"));
      worker.once("message", finish);
      worker.once("error", error);
      worker.once("exit", exit);
      worker.postMessage(f);
    }));
  }
  try {
    for (let i = 0; i < count; i++) dispatch(i, i);
    for (let n = 0; n < entries.length; n++) {
      const { f, key } = entries[n];
      if (pending.has(key)) {
        const value = await pending.get(key);
        if (value.error) throw value.error;
        pending.delete(key);
        record2(cache, key, value);
        log.rendered.push(f);
      } else log.reused++;
      dispatch(n % count, n + count);
      const item = record2(cache, key);
      check2(item?.info.f === f, "Missing pose");
      const length = size * height * scale2 ** 2 * 3;
      const pixels = zstdDecompressSync(item.bytes, { maxOutputLength: length });
      check2(pixels.length === length && sha(pixels) === item.info.raw, "Unexpected raster");
      log.frames.push(item.info);
      yield pixels;
    }
  } finally {
    await Promise.all(workers.filter(Boolean).map((w) => w.terminate()));
  }
}
async function encode(spec, task, cache, log, path, mix2) {
  const { size, height, scale: scale2, stage } = task;
  const still = stage === "look" || stage === "sketch", full = stage === "export";
  const filter = "scale=" + size + ":" + height + ":flags=lanczos";
  const encoder = spawn3(
    "ffmpeg",
    [
      ...silent,
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgb24",
      "-s",
      size * scale2 + "x" + height * scale2,
      "-framerate",
      "30",
      "-i",
      "pipe:0",
      ...mix2 ? ["-f", "wav", "-i", mix2] : [],
      ...still ? ["-vf", stage === "sketch" ? "tile=5x1" : filter, "-frames:v", "1", "-update", "1"] : [
        "-vf",
        filter + ",format=yuv420p",
        "-threads",
        "4",
        "-c:v",
        "libx264",
        "-g",
        full ? "1" : "30",
        "-qp",
        full ? "14" : "18",
        "-preset",
        "veryfast",
        ...mix2 ? ["-c:a", full ? "pcm_s16le" : "aac", ...!full ? ["-b:a", "160k"] : []] : [],
        "-movie_timescale",
        "48000",
        "-movflags",
        "+faststart"
      ],
      path
    ],
    { stdio: ["pipe", "ignore", "pipe"], timeout: 48e4 }
  );
  let errors = "";
  encoder.stderr.on("data", (b) => {
    errors = (errors + b).slice(-1500);
  });
  const done = new Promise((ok, fail) => {
    encoder.once("error", fail);
    encoder.once("close", (s) => s === 0 ? ok() : fail(Error("Encode failed " + errors)));
  });
  try {
    await Promise.all([pipeline(pictures(spec, task, cache, log), encoder.stdin), done]);
  } finally {
    if (encoder.exitCode === null) encoder.kill();
  }
}
function inspect(path, task, audio) {
  const { stage, size, height, entries } = task;
  const inputs = ["-protocol_whitelist", "file", "-f", "mov", "-i", path];
  if (stage === "sketch" || stage === "look") {
    ff(["-f", "png_pipe", "-i", path, "-f", "null", "-"]);
    return;
  }
  const streams = JSON.parse(execFileSync2(
    "ffprobe",
    ["-v", "error", "-count_frames", "-show_streams", "-of", "json", ...inputs],
    { timeout: 12e4 }
  )).streams;
  const video = streams.find((s) => s.codec_type === "video"), voice = streams.find((s) => s.codec_type === "audio");
  check2(video?.width === size && video.height === height && Number(video.nb_read_frames) === entries.length && Number(video.start_time) === 0 && video.avg_frame_rate === "30/1" && !!voice === !!audio, "Preview clock drift");
  if (!audio) return;
  const samples = entries.length * 1600;
  const expected = readPcm16(audio, 48e3, samples);
  const pcm = ff([...inputs, "-vn", "-f", "s16le", "pipe:1"]);
  const padding = pcm.length / (2 * expected.channels) - samples;
  check2(Number(voice.start_time) === 0 && Number(voice.sample_rate) === 48e3 && voice.channels === expected.channels && Math.round(Number(voice.duration) * 48e3) === samples && padding >= 0 && padding < 1024 && (stage !== "export" || pcm.equals(expected.pcm)), "Preview sound drift");
}
function board(rows) {
  const cards = rows.map(({ stage, name, size, height, edges }) => {
    const media = name.endsWith(".png") ? '<img alt="' + stage + '" src="' + name + '">' : '<video playsinline preload="metadata" controls src="' + (stage === "export" ? "review.mp4" : name) + '"></video>';
    const caution = edges.length ? "<details><summary>Check fine edges at " + edges.length + " poses</summary>At these frames an anchor and the nearest pixel see different surfaces. Inspect full size. " + edges.join(", ") + "</details>" : "";
    return "<section><header><b>" + stage + "</b> " + size + " \xD7 " + height + "</header>" + media + "<p>" + limits[stage] + "</p>" + caution + "</section>";
  });
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; media-src 'self' file:; img-src 'self' file:; style-src 'unsafe-inline'"><title>Comp Room \u2022 Camera studies</title><style>body{margin:auto;padding:4vw;max-width:1100px;background:#121516;color:#ece5d8;font:16px/1.44 system-ui}main{display:grid;gap:2rem;grid-template-columns:repeat(auto-fit,minmax(min(400px,100%),1fr))}header{padding:12px 0;border-top:1px solid #494c4b}section:first-child{grid-column:1/-1}b{display:inline-block;width:9em;color:#ffad75;text-transform:uppercase;letter-spacing:.13em;font-size:.84em}img,video{width:100%;max-height:75vh;object-fit:contain}p{color:#c0bcb5}</style><h1>Camera studies</h1><main>` + cards.join("") + "</main></html>";
}
function auditRush(folder) {
  const receipt = load(join(folder, "rush.json"));
  verify(receipt, "rush");
  for (const [name, hash] of Object.entries(receipt.outputs)) {
    check2([...Object.values(filenames), "review.mp4", "mix.wav", "input.wav", "recipe.json", "index.html"].includes(name) && sha(data(join(folder, name), 512e6)) === hash, "Changed preview " + name);
  }
  const spec = load(join(folder, "recipe.json"));
  recipe(spec);
  const track = sound(volumePlan(spec.scene), { dialogue: source(spec, folder), edits: { impact: { gainDb: -4 } } });
  const audio = track.files["mix.wav"];
  check2(sha(audio) === receipt.outputs["mix.wav"], "Changed sound");
  check2(receipt.rows.length > 0 && receipt.rows.length <= stages.length, "Missing stages");
  for (const [i, row] of receipt.rows.entries()) {
    const task = schedule(spec, receipt.renderer, stages[i]);
    check2(
      row.stage === stages[i] && filenames[row.stage] === row.name && receipt.outputs[row.name] && task.entries.length === row.frames.length && task.entries.every(({ key, f }, n) => row.keys[n] === key && row.frames[n].f === f),
      "Changed exposure schedule"
    );
    inspect(join(folder, row.name), task, ["animatic", "export"].includes(row.stage) ? audio : null);
    if (row.stage === "export") inspect(join(folder, "review.mp4"), { ...task, stage: "review" }, audio);
  }
  return { hash: receipt.hash, through: receipt.rows.at(-1).stage, frames: spec.scene.frames };
}
function identity() {
  const files = here2.endsWith("/studio/rush.mjs") ? ["rush", "volume", "solid", "mechanisms", "ink", "sound", "foley", "cues", "wav", "spot"].map((f) => join(dirname(here2), f + ".mjs")) : [here2];
  return fingerprint(files.map((f) => sha(data(f))));
}
async function build(file, cache, out, through = "animatic") {
  const start = performance.now(), input = data(file, 8e4), spec = JSON.parse(input);
  const plan = recipe(spec), audio = source(spec, dirname(resolve(file)));
  check2(stages.includes(through), "Choose sketch, blockout, animatic, look or export");
  const env = tools();
  check2(!env.missing.length, "Missing renderer dependencies " + env.missing.join(", "));
  const renderer = fingerprint([identity(), env.hash]);
  const track = sound(plan, { dialogue: audio, edits: { impact: { gainDb: -4 } } });
  const mix2 = track.files["mix.wav"];
  if (!existsSync(cache)) mkdirSync(cache, { mode: 448 });
  check2(lstatSync(cache).isDirectory(), "Choose a private cache directory");
  mkdirSync(out, { mode: 448 });
  const at = (n) => join(out, n), outputs = {}, rows = [];
  const retain = (name) => {
    outputs[name] = sha(data(at(name), 512e6));
  };
  const write = (name, bytes) => {
    save(at(name), bytes);
    retain(name);
  };
  write("mix.wav", mix2);
  if (audio) write("input.wav", audio);
  write("recipe.json", { ...spec, audio: spec.audio ? { ...spec.audio, file: "input.wav" } : null });
  const setup = performance.now() - start;
  for (const stage of stages.slice(0, stages.indexOf(through) + 1)) {
    const t = performance.now(), task = schedule(spec, renderer, stage);
    const { size, height, entries } = task, name = filenames[stage], path = at(name);
    const include = ["animatic", "export"].includes(stage);
    const keys2 = entries.map((e) => e.key), key = fingerprint([renderer, stage, keys2, include ? outputs["mix.wav"] : null]);
    const cached = record2(cache, key);
    const log = { stage, name, size, height, keys: keys2, rendered: [], reused: 0, frames: [], cached: !!cached, limit: limits[stage] };
    if (cached) {
      check2(cached.info.frames.length === keys2.length, "Incomplete cached geometry");
      log.frames = cached.info.frames;
      log.reused = entries.length;
      save(path, cached.bytes);
    } else {
      await encode(spec, task, cache, log, path, include ? at("mix.wav") : null);
      inspect(path, task, include ? mix2 : null);
      record2(cache, key, { info: { frames: log.frames }, bytes: data(path, 512e6) });
    }
    retain(name);
    if (stage === "export") {
      const k = fingerprint(["review", renderer, outputs[name]]);
      const preview = record2(cache, k);
      if (preview) save(at("review.mp4"), preview.bytes);
      else {
        ff([
          "-protocol_whitelist",
          "file",
          "-f",
          "mov",
          "-i",
          path,
          "-c:v",
          "libx264",
          "-crf",
          "15",
          "-preset",
          "veryfast",
          "-threads",
          "4",
          "-c:a",
          "aac",
          "-b:a",
          "160k",
          "-movie_timescale",
          "48000",
          "-movflags",
          "+faststart",
          at("review.mp4")
        ]);
        inspect(at("review.mp4"), { ...task, stage: "review" }, mix2);
        record2(cache, k, { info: {}, bytes: data(at("review.mp4")) });
      }
      retain("review.mp4");
    }
    log.edges = log.frames.filter((frame) => Object.values(frame.landmarks).some((p) => p.front !== p.ray)).map((p) => p.f);
    log.ms = performance.now() - t;
    log.elapsed = performance.now() - start;
    rows.push(log);
  }
  check2(data(file, 8e4).equals(input) && (!audio || audio.equals(source(spec, dirname(resolve(file))))), "Input changed during preview");
  write("index.html", Buffer.from(board(rows)));
  const result = seal({ schema: 1, kind: "rush", renderer, env, planHash: plan.hash, setup, rows, outputs });
  save(at("rush.json"), result);
  return {
    index: resolve(out, "index.html"),
    hash: result.hash,
    setup,
    total: performance.now() - start,
    stages: rows.map(({ stage, ms, elapsed, cached, rendered, reused }) => ({ stage, ms, elapsed, cached, rendered: rendered.length, reused }))
  };
}
var usage = "rush.mjs build recipe.json cache new-folder [sketch|blockout|animatic|look|export] | audit delivery";
if (isMainThread2 && process.argv[1] && resolve(process.argv[1]) === here2) {
  const [op, ...args] = process.argv.slice(2);
  try {
    if (op === "build" && [3, 4].includes(args.length)) console.log(print(await build(...args)));
    else if (op === "audit" && args.length === 1) console.log(print(auditRush(...args)));
    else if (op === "--help") console.log(usage);
    else throw Error(usage);
  } catch (e) {
    console.error(e.message);
    process.exitCode = 2;
  }
}
export {
  auditRush,
  build,
  frameSpec,
  recipe,
  record2 as record,
  schedule
};
