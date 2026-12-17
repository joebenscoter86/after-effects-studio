// Generated from plugin/studio/ by scripts/build.mjs. Edit the sources.

// ../studio/cli.mjs
import { readFile as readFile6, mkdir, writeFile as writeFile2, unlink, link as link2, rmdir } from "node:fs/promises";
import { dirname as dirname3, resolve as resolve2 } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID as randomUUID2 } from "node:crypto";
import { isDeepStrictEqual as isDeepStrictEqual2 } from "node:util";

// ../studio/scene.mjs
var actions = {
  feed: { kind: "lanes", shot: 0 },
  stamp: { kind: "stamp", shot: 1 },
  stop: { kind: "lanes", shot: 1 },
  stack: { kind: "lanes", shot: 1 },
  reveal: { kind: "desk", shot: 2 },
  hold: { kind: "imprint", shot: 3 }
};
var cameras = ["track", "hold", "pullback", "hold"];
var materials = Object.freeze({ desk: "wood", lanes: "paper", stamp: "metal", imprint: "ink" });
var record = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
var identifier = (v) => typeof v === "string" && /^[a-zA-Z0-9_][a-zA-Z0-9_.-]*$/.test(v);
var positive = (v) => Number.isSafeInteger(v) && v > 0;
var pair = (v, test) => Array.isArray(v) && v.length === 2 && test(v[0]) && test(v[1]);
var unit = (v) => Number.isFinite(v) && v >= 0 && v <= 1;
function validate(scene) {
  const errors = [];
  const error = (path, message) => errors.push({ path, message });
  if (!record(scene)) return { ok: false, errors: [{ path: "$", message: "Expected a scene object" }] };
  if (scene.schema !== 1) error("schema", "Only schema 1 is supported");
  if (!identifier(scene.id)) error("id", "Expected a scene ID");
  if (!positive(scene.revision)) error("revision", "Expected a positive integer");
  if (scene.motion !== void 0) {
    const motion3 = scene.motion;
    if (!record(motion3)) error("motion", "Expected motion settings");
    else {
      for (const key of Object.keys(motion3)) if (!["seed", "material", "operatorCount"].includes(key))
        error("motion." + key, "Unknown motion setting");
      if (motion3.seed !== void 0 && !Number.isSafeInteger(motion3.seed)) error("motion.seed", "Expected an integer");
      if (motion3.material !== void 0 && !["paper", "metal"].includes(motion3.material))
        error("motion.material", "Expected paper or metal");
      if (motion3.operatorCount !== void 0 && (!positive(motion3.operatorCount) || motion3.operatorCount > 7))
        error("motion.operatorCount", "Expected one through seven operators");
    }
  }
  if (scene.direction !== void 0 && !["converge", "overflow", "switchboard"].includes(scene.direction))
    error("direction", "Expected converge, overflow or switchboard");
  for (const color of ["ground", "paper", "accent"]) {
    const value = scene.style?.[color];
    if (typeof value !== "string" || !/^#[0-9a-fA-F]{6}$/.test(value))
      error("style." + color, "Expected a six-digit hex color");
  }
  const format2 = scene.format ?? {};
  for (const field of ["width", "height", "audioHz", "frames"])
    if (!positive(format2[field])) error("format." + field, "Expected a positive integer");
  const { frames, rate, audioHz } = format2;
  if (!pair(rate, positive)) error("format.rate", "Expected positive integer numerator and denominator");
  else if (positive(frames) && positive(audioHz) && !Number.isSafeInteger(frames * audioHz * rate[1]))
    error("format.rate", "Clock exceeds exact sample arithmetic");
  const frame2 = (v) => positive(frames) && Number.isSafeInteger(v) && v >= 0 && v < frames;
  const interval = (v) => pair(v, Number.isSafeInteger) && frame2(v[0]) && v[1] > v[0] && v[1] <= frames;
  const ids2 = /* @__PURE__ */ new Set();
  function rows(name2, visit) {
    const list3 = scene[name2];
    if (!Array.isArray(list3) || !list3.length) return error(name2, "Expected a nonempty array");
    for (const [i, row] of list3.entries()) {
      const path = name2 + "[" + i + "]";
      if (!record(row)) {
        error(path, "Expected an object");
        continue;
      }
      if (name2 !== "locks") {
        if (!identifier(row.id)) error(path + ".id", "Expected an ID without slashes or spaces");
        else if (ids2.has(row.id)) error(path + ".id", "Duplicate ID");
        else ids2.add(row.id);
      }
      visit(row, path, i);
    }
  }
  const words = /* @__PURE__ */ new Map();
  rows("words", (word, path) => {
    if (!frame2(word.f)) error(path + ".f", "Word is outside the cut");
    if (typeof word.text !== "string" || !word.text.trim()) error(path + ".text", "Missing word");
    words.set(word.id, word);
  });
  const shots = /* @__PURE__ */ new Map();
  let cursor = 0;
  rows("shots", (shot, path, i) => {
    if (!interval(shot.span)) error(path + ".span", "Expected [start,end) inside the cut");
    else {
      if (shot.span[0] !== cursor) error(path + ".span", "Shots must cover the cut without gaps or overlaps");
      cursor = shot.span[1];
    }
    if (shot.camera !== cameras[i]) error(path + ".camera", "Unsupported camera for this shot");
    shots.set(shot.id, shot);
  });
  if (cursor !== frames || scene.shots?.length !== cameras.length)
    error("shots", "Expected four shots covering the entire cut");
  const objects = /* @__PURE__ */ new Map();
  const kinds = /* @__PURE__ */ new Map();
  rows("objects", (obj, path) => {
    if (typeof obj.kind !== "string" || !Object.hasOwn(materials, obj.kind))
      error(path + ".kind", "Unsupported object kind");
    else if (kinds.has(obj.kind)) error(path + ".kind", "Duplicate object kind");
    else kinds.set(obj.kind, obj);
    if (!pair(obj.at, unit)) error(path + ".at", "Expected two normalized stage coordinates");
    if (obj.material !== void 0 && (typeof obj.kind !== "string" || obj.material !== materials[obj.kind]))
      error(path + ".material", "Unknown or incompatible material");
    if (obj.kind === "lanes") {
      if (!positive(obj.count)) error(path + ".count", "Expected a positive lane count");
      else if (positive(frames) && obj.count * frames > 48e3)
        error(path + ".count", "Preview supports up to 48,000 lane frames");
    }
    objects.set(obj.id, { obj, path });
  });
  for (const { obj, path } of objects.values()) {
    if (obj.kind === "lanes" || obj.kind === "stamp") {
      if (objects.get(obj.target)?.obj.kind !== "desk") error(path + ".target", "Expected the desk ID");
    } else if (obj.target !== void 0) error(path + ".target", "Desk and imprint must be roots to prevent target cycles");
  }
  const events = /* @__PURE__ */ new Map();
  rows("events", (event, path) => {
    if (!interval(event.span)) error(path + ".span", "Expected [start,end) inside the cut");
    if (!frame2(event.hit) || !interval(event.span) || event.hit < event.span[0] || event.hit >= event.span[1])
      error(path + ".hit", "Contact must be a frame inside the action");
    if (event.word !== void 0 && (!words.has(event.word) || words.get(event.word).f !== event.hit))
      error(path + ".word", "Expected a word at the contact frame");
    if (event.cue !== void 0 && !["wood", "paper"].includes(event.cue))
      error(path + ".cue", "Unsupported sound");
    if (typeof event.verb !== "string" || !Object.hasOwn(actions, event.verb))
      return error(path + ".verb", "Unsupported action");
    if (events.has(event.verb)) error(path + ".verb", "Duplicate action");
    const action = actions[event.verb];
    if (objects.get(event.object)?.obj.kind !== action.kind)
      error(path + ".object", "Expected a " + action.kind + " object");
    const shot = scene.shots?.[action.shot];
    if (interval(shot?.span) && interval(event.span) && (event.span[0] < shot.span[0] || event.span[1] > shot.span[1]))
      error(path + ".span", "Action extends outside its shot");
    events.set(event.verb, { event, path });
  });
  for (const verb of Object.keys(actions))
    if (!events.has(verb)) error("events", "Missing " + verb + " action");
  const locked = /* @__PURE__ */ new Map();
  rows("locks", (lock, path) => {
    if (!shots.has(lock.shot)) error(path + ".shot", "Unknown shot");
    if (locked.has(lock.shot)) error(path + ".shot", "Duplicate shot lock");
    if (!Array.isArray(lock.protect) || !lock.protect.length || lock.protect.some((v) => !["timing", "picture"].includes(v)) || new Set(lock.protect).size !== lock.protect.length)
      error(path + ".protect", "Expected timing or picture protection");
    else locked.set(lock.shot, lock.protect);
  });
  if (locked.get(scene.shots?.[3]?.id)?.length !== 2) error("locks", "Protect timing and picture of the final shot");
  if (!errors.length) {
    const { feed: feed2, stamp: stamp3, stop: stop2, stack: stack2, reveal, hold } = Object.fromEntries(events);
    const sequence = [feed2, stop2, stack2, reveal, hold];
    let next = 0;
    for (const { event, path } of sequence) {
      if (event.span[0] !== next) error(path + ".span", "Actions must meet at a cut or handoff");
      next = event.span[1];
    }
    if (next !== frames) error(hold.path + ".span", "Imprint must hold through the last frame");
    if (stamp3.event.hit !== stop2.event.hit) error(stamp3.path + ".hit", "Stamp and stop must meet on one frame");
    if (stamp3.event.span[1] > stop2.event.span[1]) error(stamp3.path + ".span", "Stamp must finish before stacking");
    if (hold.event.hit !== hold.event.span[0]) error(hold.path + ".hit", "Imprint starts on the cut");
    const lanes = kinds.get("lanes");
    const stampObject = kinds.get("stamp");
    if (lanes.count > 1 && (lanes.at[0] === 0 || lanes.at[0] === 1))
      error(objects.get(lanes.id).path + ".at", "Allow space on both sides of the lane center");
    if (lanes.at[1] >= stampObject.at[1] || stampObject.at[1] > kinds.get("desk").at[1])
      error(objects.get(stampObject.id).path + ".at", "Place the stamp below the lanes and on the near side of the desk");
  }
  return { ok: !errors.length, errors };
}

// ../studio/plan.mjs
import { createHash } from "node:crypto";

// ../studio/actions.mjs
var masses = { paper: 1, metal: 16 };
var unit2 = (t) => Math.max(0, Math.min(1, t));
var rad = Math.PI / 180;
function variation(seed, id3) {
  let n = seed | 0;
  for (const ch of id3) n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
  n = Math.imul(n ^ n >>> 16, 73244475);
  return ((n ^ n >>> 16) >>> 0) / 4294967296;
}
function body(spec) {
  const { material, seed, id: id3, hit } = spec;
  if (!Object.hasOwn(masses, material) || typeof id3 !== "string" || !id3 || !Number.isSafeInteger(seed) || !Number.isSafeInteger(hit) || hit < 0)
    throw new TypeError("An action needs an ID, integer seed, material and contact frame.");
  return { mass: masses[material], phase: variation(seed, id3) };
}
function settle(age, mass, phase) {
  const duration = mass === 1 ? 17 : 5;
  if (age <= 0 || age >= duration) return { lift: 0, angle: 0 };
  const t = age / duration;
  const envelope = (1 - t) ** 2 / Math.sqrt(mass);
  const swing = Math.sin(t * Math.PI * 2.5) * envelope;
  return { lift: Math.abs(swing) * (0.22 + 0.1 * phase), angle: (phase > 0.5 ? 1 : -1) * 17 * swing };
}
function feed(spec) {
  const { mass, phase } = body(spec);
  const { start, hit, from, half, surface } = spec;
  if (!(start < hit) || ![...from, ...half, surface].every(Number.isFinite) || half.some((n) => n <= 0) || from[1] + half[1] > surface) throw new TypeError("The feed must start clear of the surface.");
  const travel = surface - half[1] - from[1];
  return (f) => {
    const t = unit2((f - start) / (hit - start));
    const arrival = mass === 1 ? t : t * t;
    const flutter = Math.sin(t * Math.PI) * Math.sin(phase * 6.28 + t * 16) / mass;
    const response = settle(f - hit, mass, phase);
    const angle = flutter * 13 + response.angle;
    const radius = Math.abs(Math.sin(angle * rad)) * half[0] + Math.cos(angle * rad) * half[1];
    const gap = travel * (1 - arrival) + half[1] * response.lift;
    return { at: [from[0] + half[0] * 0.24 * flutter, surface - radius - gap], angle, gap, surface, contact: f === hit };
  };
}
function stop(spec) {
  return feed({ ...spec, surface: spec.stopY });
}
function stack(spec) {
  if (!(spec.pitch > 0) || !Number.isSafeInteger(spec.row) || spec.row < 0) throw new TypeError("Invalid stack row.");
  return stop({ ...spec, stopY: spec.stopY - spec.row * spec.pitch });
}
function stamp(spec) {
  const { mass, phase } = body(spec);
  const { start, hit, end, throwDistance } = spec;
  if (start > hit || end <= hit || !(throwDistance > 0)) throw new TypeError("Invalid stamp stroke.");
  return (f) => {
    const approach = f >= hit ? 1 : unit2((f - start) / (hit - start)) ** (mass === 1 ? 1.7 : 3);
    const u = f <= hit ? 0 : unit2((f - hit - 1) / Math.max(1, end - hit - 1));
    const press = approach * (1 - u * u * (3 - 2 * u));
    return { press, gap: (1 - press) * throwDistance, angle: settle(f - hit, mass, phase).angle, contact: f === hit };
  };
}
function scatter(spec) {
  const { mass, phase } = body(spec);
  const { hit, from, radius, side } = spec;
  const duration = Math.round((16 + phase * 6) / Math.sqrt(Math.sqrt(mass)));
  return (f) => {
    const age = f - hit;
    if (age < 0 || age > duration + 5) return null;
    const t = unit2(age / duration);
    const impact = settle(age - duration, mass, phase);
    const lift = 4 * t * (1 - t) * (0.25 + 0.65 * phase) + impact.lift;
    return {
      id: spec.id,
      at: [from[0] + side * radius[0] * (0.4 + (0.5 + phase * 0.3) * (1 - (1 - t) ** 2)), from[1] - radius[1] * lift],
      angle: side * (phase * 180 + t * 240) + impact.angle,
      scale: unit2((duration + 5 - age) / 6),
      contact: age === duration
    };
  };
}
function operators(desk, format2, count) {
  const { width, height } = format2;
  const short = Math.min(width, height);
  const size = Math.min(1, height / short / 1.45, 0.82 * width / short / (count * 0.4));
  const positions = Array.from({ length: count }, (_, i) => ({
    at: [count === 1 ? desk.at[0] - Math.max(0, width - height) * 0.14 / width : 0.5 + ((i + 0.5) / count - 0.5) * 0.82, desk.at[1] + 0.198],
    scale: size
  }));
  const distance = (o) => Math.abs(o.at[0] - desk.at[0] + 0.15);
  positions.sort((a, b) => distance(a) - distance(b));
  return positions.map((o, i) => ({ ...o, id: desk.id + "/clerk" + (i ? "/" + String(i + 1).padStart(2, "0") : "") }));
}

// ../studio/plan.mjs
var hash = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
var mix = (a, b, t) => a + (b - a) * t;
var between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
var progress = (f, a, b) => f >= b ? 1 : f <= a ? 0 : (f - a) / (b - a);
var smooth = (t) => t * t * (3 - 2 * t);
var ease = (f, a, b) => smooth(progress(f, a, b));
var pad = (i) => String(i + 1).padStart(2, "0");
function lanePaths(source, stamp3, desk, direction) {
  const [x, y] = source.at;
  const width = Math.min(0.64 + 0.04 * (source.count - 4), 1.8 * x, 1.8 * (1 - x));
  const socketY = mix(y, stamp3.at[1], direction === "overflow" ? 0.7 : 0.58);
  return Array.from({ length: source.count }, (_, i) => {
    const laneX = source.count === 1 ? x : x + width * (i / (source.count - 1) - 0.5);
    const socket = [laneX, socketY];
    const bend = direction === "switchboard" ? [[laneX, mix(socketY, stamp3.at[1], 0.3)], [stamp3.at[0], mix(socketY, stamp3.at[1], 0.85)]] : [[mix(laneX, stamp3.at[0], 0.15), mix(socketY, stamp3.at[1], 0.35)]];
    return { id: source.id + "/" + pad(i), socket, path: [[laneX, y / 6], [laneX, y], socket, ...bend, stamp3.at, desk.at] };
  });
}
function along(path, y) {
  for (let i = 1; i < path.length; ++i) {
    const a = path[i - 1], b = path[i];
    if (y <= b[1]) return between(a, b, progress(y, a[1], b[1]));
  }
  return path.at(-1);
}
function queue(scene, direction, lanes, objects, actions2, contacts) {
  const { desk, stamp: stamp3, imprint } = objects;
  const { feed: feed2, stop: stop2, stack: stack2, reveal, hold } = actions2;
  const [x, y] = stamp3.at;
  const { hit } = stop2;
  const overflow = direction === "overflow";
  const split = direction === "switchboard";
  const close = { at: [x, y - (overflow ? 0.08 : 0.055)], zoom: overflow ? 2.65 : 2.15 };
  const wide = { at: [0.5, 0.5], zoom: Math.min(1, 4 / lanes.length * 0.14 + 0.86) };
  const outlet = [Math.min(1, desk.at[0] + (overflow ? 0.12 : 0.17)), Math.max(0, desk.at[1] - 0.01)];
  const inkPad = [Math.max(0, desk.at[0] - 0.15), Math.min(1, desk.at[1] + 0.015)];
  const lead = lanes[0];
  const scale = Math.min(1, 5 / lanes.length);
  const first = lead.path[0][1];
  const launch = lead.path[1][1];
  const motion3 = scene.motion;
  const { seed = 1, material = "paper", operatorCount = 1 } = motion3 ?? {};
  const people = operators(desk, scene.format, operatorCount);
  const { width, height } = scene.format;
  const short = Math.min(width, height);
  const pressStroke = motion3 && stamp({
    id: stamp3.id,
    material: "metal",
    seed,
    hit,
    start: actions2.stamp.span[0],
    end: actions2.stamp.span[1],
    throwDistance: 0.26
  });
  const flecks = motion3 && Array.from({ length: 6 }, (_, i) => scatter({
    id: stamp3.id + "/fleck/" + pad(i),
    seed,
    material,
    hit,
    from: stamp3.at,
    side: i % 2 ? 1 : -1,
    radius: [0.114 * short / width, 0.149 * short / height]
  }));
  const rows = overflow ? 6 : 3;
  const sheets = [];
  for (const [i, lane] of lanes.entries()) {
    const socketY = lane.socket[1];
    const pitch = (socketY - launch) / (rows + 0.5);
    for (let row = rows - 1; row >= 0; --row) {
      const order = row % 2 ? i : lanes.length - 1 - i;
      const wave = ((row - 1) * lanes.length + order) / ((rows - 1) * lanes.length - 1);
      const arrival = row === 0 ? hit : Math.round(mix(stack2.hit, stack2.span[1] - 1, wave));
      const start = row === 0 ? mix(feed2.hit, hit, 0.15 * i / lanes.length) : arrival - (stack2.span[1] - stack2.span[0]) * 0.55;
      const id3 = lane.id + "/page/" + pad(row + 1);
      const sample2 = motion3 && stack({
        id: id3,
        material,
        seed,
        hit: arrival,
        start,
        from: [lane.socket[0] * width / short, first * height / short],
        half: [0.06 * scale, 0.078 * scale],
        stopY: socketY * height / short + 0.07 * scale,
        pitch: pitch * height / short,
        row
      });
      sheets.push({ i, lane, row, start, arrival, pitch, socketY, sample: sample2 });
      if (motion3) contacts.push({ id: id3, event: row ? stack2.id : stop2.id, f: arrival });
    }
  }
  const openWidth = Math.max(0.79, (lanes.at(-1).socket[0] - lead.socket[0]) / 0.82);
  const openAt = [objects.lanes.at[0], desk.at[1] - 0.09 - openWidth / 2];
  function camera(f, page2, opened, pull) {
    if (f >= reveal.span[0]) return { at: between(close.at, wide.at, pull), zoom: mix(close.zoom, wide.zoom, pull) };
    if (f >= stop2.span[0]) return close;
    const t = progress(f, feed2.hit, feed2.span[1]);
    const approach = ease(t, 0.76, 1);
    const openingZoom = split ? 4 : overflow ? 4.65 : 3.8;
    const width2 = mix(mix(1 / openingZoom, openWidth, opened), 1 / close.zoom, approach);
    const lookAhead = (split ? -0.03 : 0.03) * (1 - ease(f, feed2.span[0] - 5, feed2.hit));
    const follow = between([page2[0], page2[1] + lookAhead], openAt, opened);
    const at = between(follow, close.at, approach);
    const margin = width2 * 0.46 - 0.065 * scale;
    at[0] = Math.max(page2[0] - margin, Math.min(page2[0] + margin, at[0]));
    return { at, zoom: 1 / width2 };
  }
  return (f) => {
    if (f >= hold.span[0]) {
      return {
        camera: { at: imprint.at, zoom: 1 },
        pages: [],
        stamp: { visible: false, at: imprint.at, press: 0 },
        open: 0,
        reveal: 0,
        imprint: true
      };
    }
    const opened = ease(f, feed2.hit - 6, mix(feed2.hit, feed2.span[1], split ? 0.55 : 0.35));
    const pull = ease(f, reveal.span[0], reveal.hit);
    const sealing = actions2.stamp;
    const down = progress(f, sealing.span[0], hit);
    const up = ease(f, hit + 2, sealing.span[1]);
    const press = motion3 ? pressStroke(f).press : down ** 3 * (1 - up);
    const park = ease(f, sealing.span[1], stop2.span[1] - 1);
    const liftY = mix(Math.min(1, y + (f < hit ? 0.26 : 0.148)), y, press);
    const seal4 = [mix(x, inkPad[0], park), mix(liftY, inkPad[1], park * park)];
    const pages = [];
    function paper2(lane, index2, at, angle, size, stamped = false) {
      pages.push({ id: lane.id + "/page/" + pad(index2), lane: lane.id, at, angle, scale: scale * size, stamped });
    }
    for (const { i, lane, row, start, arrival, pitch, socketY, sample: sample2 } of sheets) {
      if (f <= start) continue;
      const t = progress(f, start, arrival);
      if (sample2) {
        const pose = sample2(f);
        paper2(lane, row + 1, [pose.at[0] * short / width, pose.at[1] * short / height], pose.angle, ease(t, 0, 0.14));
        continue;
      }
      const at = along(lane.path, mix(first, socketY - pitch * row, t));
      const tilt = (i + row) % 2 ? 1 : -1;
      const settle2 = ease(f, arrival - 4, arrival) - ease(f, arrival, arrival + 7);
      paper2(lane, row + 1, at, tilt * ((overflow ? 3 + row : 2) * t + 3 * settle2), ease(t, 0, 0.14));
    }
    const pass = ease(f, sealing.span[1] - 1, stop2.span[1] - 1);
    const travel = progress(f, feed2.span[0], hit);
    const position = mix(mix(first, launch, split ? 0.22 : 0.35), y, travel + 0.8 * travel ** 4 * (1 - travel));
    const carrier = between(f >= hit ? stamp3.at : along(lead.path, position), outlet, pass);
    paper2(lead, 0, carrier, mix(-6, 0, ease(f, feed2.span[0], hit)), 1, f >= hit);
    return {
      camera: camera(f, carrier, opened, pull),
      pages,
      stamp: { visible: f >= sealing.span[0], at: seal4, press },
      ...motion3 ? { operators: people, flecks: flecks.map((sample2) => sample2(f)).filter(Boolean) } : {},
      open: opened,
      reveal: pull,
      imprint: false
    };
  };
}
function plan(input) {
  const result = validate(input);
  if (!result.ok) {
    const first = result.errors[0];
    const error = new TypeError(first.path + ": " + first.message);
    error.errors = result.errors;
    throw error;
  }
  const scene = structuredClone(input);
  const { format: format2, direction = "converge" } = scene;
  const sample2 = (f) => Math.round(f * format2.audioHz * format2.rate[1] / format2.rate[0]);
  const objects = Object.fromEntries(scene.objects.map((obj) => [obj.kind, obj]));
  const actions2 = Object.fromEntries(scene.events.map((event) => [event.verb, event]));
  const lanes = lanePaths(objects.lanes, objects.stamp, objects.desk, direction);
  const contacts = [];
  const pose = queue(scene, direction, lanes, objects, actions2, contacts);
  const hits = scene.events.map(({ hit: f, span: span2, ...event }) => ({ ...event, f, sample: sample2(f) })).sort((a, b) => a.f - b.f);
  const frames = Array.from({ length: format2.frames }, (_, f) => {
    const shot = scene.shots.find(({ span: span2 }) => span2[0] <= f && f < span2[1]).id;
    const active = scene.events.filter(({ span: span2 }) => span2[0] <= f && f < span2[1]).map((event) => event.object);
    return { f, shot, sample: sample2(f), active, hits: hits.filter((hit) => hit.f === f).map((hit) => hit.id), ...pose(f) };
  });
  const output = {
    schema: 1,
    scene,
    sceneHash: hash(scene),
    direction,
    materials: { ...materials },
    lanes,
    hits,
    frames,
    approximations: ["2D stage projection", "Paper and stamp motion sketched without physical simulation"]
  };
  if (scene.motion) {
    output.materials.lanes = scene.motion.material ?? "paper";
    output.contacts = contacts.sort((a, b) => a.f - b.f);
  }
  return { ...output, hash: hash(output) };
}

// ../studio/preview.mjs
import { createHash as createHash3 } from "node:crypto";

// ../studio/printshop.mjs
function printshop(canvas, plan2) {
  const { scene, lanes, direction } = plan2;
  const { ground, paper: paper2, accent } = scene.style;
  const relay = direction === "switchboard", overflow = direction === "overflow";
  const pixels2 = Math.min(canvas.width, canvas.height) / 1e3;
  const W = canvas.width / pixels2, H = canvas.height / pixels2;
  const project = ([x, y]) => [x * W, y * H];
  const object = (kind) => project(scene.objects.find((o) => o.kind === kind).at);
  const [dx, dy] = object("desk"), [sx, sy] = object("stamp");
  const [mx, my] = object("imprint");
  const key = plan2.frames[0].pages[0]?.id;
  const tau2 = 2 * Math.PI;
  let ctx = canvas.getContext("2d", { alpha: false });
  function at(x, y, angle = 0, size = 1) {
    ctx.save();
    ctx.translate(x, y);
    if (angle) ctx.rotate(angle);
    if (size !== 1) ctx.scale(size, size);
  }
  function pop() {
    ctx.restore();
  }
  function gradient(g, colors) {
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function linear(x1, y1, x2, y2, ...colors) {
    return gradient(ctx.createLinearGradient(x1, y1, x2, y2), colors);
  }
  function glow(x, y, r, ...colors) {
    return gradient(ctx.createRadialGradient(x, y, 0, x, y, r), colors);
  }
  function finish(fill, stroke, weight, path) {
    if (fill) {
      ctx.fillStyle = fill;
      if (path) ctx.fill(path);
      else ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      if (path) ctx.stroke(path);
      else ctx.stroke();
    }
  }
  function box(x, y, w, h, fill, radius = 0, stroke, weight = 1) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    finish(fill, stroke, weight);
  }
  function oval(x, y, w, h, fill, stroke, weight = 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, tau2);
    finish(fill, stroke, weight);
  }
  function disc(x, y, r, fill, stroke, weight) {
    oval(x, y, r, r, fill, stroke, weight);
  }
  function shape(d, fill, stroke, weight = 1) {
    finish(fill, stroke, weight, new Path2D(d));
  }
  function line(x, y, u, v, stroke, weight = 1) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    finish(null, stroke, weight);
  }
  function shade(x, y, w, h, alpha = 0.8) {
    at(x, y);
    ctx.scale(w, h);
    ctx.globalAlpha *= alpha;
    box(-1, -1, 2, 2, glow(0, 0, 1, "#080704", "#080704a0", "#08070400"));
    pop();
  }
  function brass(x, y, w, h) {
    return linear(x, y, x + w, y + h, "#845128", "#f9db91", "#c98a46", "#694222", "#e2ad65");
  }
  function screw(x, y, r = 5) {
    disc(x, y + r * 0.3, r + 1, "#181813");
    disc(x, y, r, brass(x - r, y - r, 2 * r, r));
    line(x - r * 0.52, y + r * 0.32, x + r * 0.52, y - r * 0.32, "#342517", r * 0.27);
  }
  function random2(seed) {
    return () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  }
  function raster(width, height) {
    const image = document.createElement("canvas");
    image.width = width;
    image.height = height;
    return image;
  }
  const fleck = raster(320, 320);
  {
    const ink2 = fleck.getContext("2d");
    const dots = ink2.createImageData(fleck.width, fleck.height);
    const rng = random2(91);
    for (let i = 0; i < dots.data.length; i += 4) {
      const tone = rng() < 0.5 ? 0 : 255;
      dots.data.set([tone, tone, tone, Math.floor(27 * rng())], i);
    }
    ink2.putImageData(dots, 0, 0);
  }
  const grain = ctx.createPattern(fleck, "repeat");
  function plate(w, h, density, draw) {
    const source = raster(Math.ceil(w * density), Math.ceil(h * density));
    const output = ctx;
    ctx = source.getContext("2d");
    ctx.scale(density, density);
    ctx.translate(w / 2, h / 2);
    ctx.lineCap = ctx.lineJoin = "round";
    draw();
    ctx = output;
    return (x = 0, y = 0) => ctx.drawImage(source, x - w / 2, y - h / 2, w, h);
  }
  const seal4 = plate(220, 220, 4, () => {
    at(0, 0, -0.12);
    disc(0, 0, 96, null, accent, 7.5);
    disc(0, 0, 85, null, accent, 2.2);
    disc(0, 0, 66, null, accent, 3);
    for (let i = 0; i < 40; i++) {
      at(0, 0, i * tau2 / 40);
      if (i % 10 === 0) shape("M0 -82 L2 -78 L7 -76 L2 -74 L0 -69 L-2 -74 L-7 -76 L-2 -78 Z", accent);
      else line(0, -78.5, 0, -73, accent, 3);
      pop();
    }
    shape("M-51 -3 L-39 -16 L-14 8 L40 -35 L51 -22 L-16 38 Z", accent);
    ctx.globalCompositeOperation = "destination-out";
    const rng = random2(71);
    for (let i = 0; i < 3900; i++) {
      ctx.globalAlpha = 0.25 + rng() * 0.75;
      const r = rng() ** 4;
      oval(rng() * 204 - 102, rng() * 204 - 102, 0.18 + 1.2 * r, 0.1 + 0.55 * r, "#000");
    }
    pop();
  });
  function impression2(x, y, radius) {
    at(x, y, 0, radius / 100);
    seal4();
    pop();
  }
  function endPlate() {
    box(-W, -H, W * 3, H * 3, paper2);
    box(-W, -H, W * 3, H * 3, linear(0, 0, W, H, "#fff8d777", "#faffff00", "#ad794642"));
    const rng = random2(172);
    for (let i = 0; i < 2300; i++) {
      const x = rng() * W, y = rng() * H;
      line(x, y, x + rng() * 10 - 5, y + rng() * 6 - 3, "#79533024", 0.35 + rng() * 1.2);
    }
    impression2(mx, my, 302);
  }
  function stationery(lead, variant) {
    return plate(210, 258, 3.7, () => {
      const rng = random2(94 + variant);
      const rule = "#827b68";
      const edge = lead ? "M-60 -79 H39 L60 -58 V78 H-60 Z" : "M-60 -79 H60 V78 H-60 Z";
      ctx.shadowColor = "#08060099";
      ctx.shadowBlur = 29;
      ctx.shadowOffsetX = 15;
      ctx.shadowOffsetY = 21;
      shape(edge, "#85613d");
      ctx.shadowColor = "transparent";
      at(0, -2);
      shape(edge, paper2, "#fff7dd", 0.8);
      shape(edge, linear(-56, -80, 37, 85, "#fffdeb80", "#ffda9900", "#eda96319", "#865a332f"));
      ctx.save();
      ctx.clip(new Path2D(edge));
      for (let i = 0; i < 1350; i++) {
        const x = -60 + rng() * 120, y = -79 + rng() * 157;
        line(x, y, x - 1 + rng() * 3, y + rng() * 2, i % 3 ? "#854c271f" : "#fffce88a", 0.18 + rng() * 0.34);
      }
      for (let i = 0; i < 18; i++) {
        disc(-59.5, -73 + i * 8.45, 1.2, "#ad916c");
        disc(-60, -73 + i * 8.45, 1.2, "#534530");
      }
      pop();
      line(-50, -72, -50, 71, "#a674562b", 1);
      if (lead) {
        shape("M39 -79 L37 -55 Q48 -54 60 -58 Z", "#66512b62");
        shape("M39 -79 L39 -58 L60 -58 Z", linear(39, -58, 49, -70, "#fffce6", "#d1b997", "#f9e8c7"), "#fffceb", 0.6);
      }
      const color = lead ? accent : "#2d4b4a";
      disc(-33, -57, 11.3, color);
      if (!lead) disc(-33, -57, 6, paper2);
      box(-15, -64, 43, 4, "#233333");
      for (let i = 0; i < 2; i++) box(-15, -55 + i * 4, 32 - 10 * i, 1.7, "#655b48");
      line(-44, -39, 47, -39, "#34352e", 1.8);
      for (let i = 0; i < 3; i++) {
        box(-44, -31 + 13 * i, 6, 6, null, 0.2, rule, 0.9);
        box(-34, -31 + 13 * i, 14 + rng() * 9, 1.5, rule);
        box(-34, -27 + 13 * i, 8 + rng() * 10, 0.9, rule);
      }
      disc(14, 3, 26, null, "#c0ab855c", 1);
      disc(14, 3, 23, null, "#c0ab855c", 0.6);
      for (let i = 0; i < 3; i++) {
        box(-44, 12 + 6 * i, 13 + rng() * 12, 1.4, "#aa9776");
      }
      line(-44, 37, 47, 37, rule, 0.8);
      for (let x = -44; x < -12; x += 1.5 + rng() * 1.7) box(x, 46, 0.4 + rng() * 1.1, 14, "#45443b");
      line(0, 61, 47, 61, "#86785f", 0.75);
      shape("M4 59 Q21 37 13 49 Q8 61 20 54 T22 58 Q22 60 31 55 L43 54", null, "#273b40", 1.05);
      if (!lead) box(42, -79, 10, 18, variant % 2 ? "#ab8050" : "#537771");
      pop();
    });
  }
  const hero = stationery(true, 0);
  const stock = [stationery(false, 1), stationery(false, 2)];
  const laneIndex = new Map(lanes.map((lane, i) => [lane.id, i]));
  function sheet(p) {
    const lead = p.id === key;
    const [x, y] = project(p.at);
    at(x, y, p.angle * Math.PI / 180, p.scale);
    if (overflow && !lead) {
      shade(0, 59, 87, 56);
      for (let i = 4; i > 0; i--) {
        at(i * -2, i * 4, -0.016 * i);
        box(-60, -79, 120, 158, i % 2 ? "#d9b780" : "#eacf9d", 0.5, "#715336", 0.8);
        pop();
      }
    }
    (lead ? hero : stock[laneIndex.get(p.lane) % 2])();
    if (overflow && !lead) {
      shape("M-60 65 Q3 82 60 63 L60 81 Q3 88 -60 76 Z", "#28211577");
      shape("M-60 63 Q3 75 60 61 L60 69 Q3 84 -60 72 Z", linear(0, 62, 0, 81, "#fffbe5", "#f6e2bd", "#b2956a"));
      shape("M-60 64 Q3 78 60 63", null, "#fff8db", 1.4);
    }
    if (p.stamped) impression2(0, 0, 39);
    pop();
  }
  const laneSize = Math.min(1, 5 / lanes.length);
  const stop2 = scene.events.find((e) => e.verb === "stop").hit;
  const reveal = scene.events.find((e) => e.verb === "reveal").hit;
  const lamp = plate(120, 120, 3, () => {
    disc(0, 0, 60, glow(0, 0, 60, "#ffac2899", "#ff811c66", "#ff550000"));
    disc(0, 0, 19, "#150e08", "#bb8a46", 3);
    disc(0, 0, 15, glow(-4, -5, 20, "#fffeed", "#ffe095", "#ff981b", "#c94a10"));
    oval(-5, -7, 6, 3.5, "#fff9de");
  });
  const hopper = plate(228, 182, 3, () => {
    shade(0, 19, 115, 72);
    box(-92, -48, 184, 87, "#100f0b", 17, "#503c25", 3);
    box(-92, -55, 184, 80, linear(0, -54, 0, 36, "#7f967e", "#36504b", "#172926"), 16, "#b4b28e", 1.5);
    box(-80, -24, 160, 38, "#111711", 9, "#d2b475", 2);
    box(-72, -18, 144, 24, linear(0, -18, 0, 6, "#986637", "#f1c886", "#986637", "#2a241b"), 5);
    box(-65, -3, 130, 7, "#100e0a", 2);
    screw(-76, -38);
    screw(76, -38);
    if (!relay) {
      for (let i = -4; i <= 4; i++) line(i * 8 - 3, -33, i * 8 + 3, -45, "#111810", 3);
    }
  });
  function floor() {
    box(-W, -H, 3 * W, 3 * H, ground);
    box(-W, -H, 3 * W, 3 * H, glow(W * 0.34, H * 0.25, H, "#45655bba", "#3b514d88", "#08090800"));
    for (const lane of lanes) {
      const [x, y] = project(lane.path[0]);
      at(x, y, 0, laneSize);
      box(-76, -900, 152, 900, linear(-76, 0, 76, 0, "#161e1d", "#46534b", "#1b2726"), 9, "#181f1f", 8);
      for (const side of [-1, 1]) {
        line(57 * side, -895, 57 * side, -21, "#5e6754", 4);
        line(62 * side, -895, 62 * side, -21, "#151b17", 3);
      }
      for (let i = 1; i < 6; i++) {
        const y2 = -i * 100;
        box(-68, y2 - 8, 136, 12, linear(0, y2 - 8, 0, y2 + 4, "#44524b", "#222b28"), 3);
        for (const side of [-1, 1]) screw(59 * side, y2 - 3, 3);
      }
      pop();
    }
    box(-W, -H, 3 * W, H, linear(0, -420, 0, 0, "#0d120ffa", "#0d1212aa", "#0d121200"));
    for (let x = 0; x < W; x += 96) {
      for (let y = 0; y <= H; y += 96) disc(x, y, 1.6, "#a9cfbc32");
    }
    for (const x of [30, W - 30]) {
      line(x, -H, x, 2 * H, "#cfbd7e25", 2);
      line(x + 6, -H, x + 6, 2 * H, "#141a14", 2);
      for (let y = 130; y < H; y += 426) screw(x, y, 5);
    }
  }
  function rails(frame2) {
    const paths = lanes.map((lane) => {
      const path = new Path2D();
      const points = lane.path.map(project);
      const [[x, y]] = points;
      path.moveTo(x, y);
      const socketY = project(lane.socket)[1];
      path.lineTo(x, socketY);
      const bend = new Path2D();
      bend.moveTo(x, socketY);
      for (const p of points.slice(3, -1)) bend.lineTo(...p);
      return { path, bend, x, y, socketY };
    });
    const width = (overflow ? 154 : relay ? 39 : 118) * laneSize;
    function stroke(path, size, color) {
      finish(null, color, size, path);
    }
    for (const { bend } of paths) {
      for (const [size, color] of [[33, "#080e0e"], [29, "#bc904f"], [24, "#1b231e"], [8, "#516459"]]) {
        stroke(bend, (relay ? 0.5 : 1) * size * laneSize, color);
      }
    }
    for (const [extra, color] of [[16, "#080e0d8c"], [8, "#a48651"], [5, "#544a38"], [0, "#1e2927"]]) {
      for (const { path } of paths) stroke(path, width + extra * laneSize, color);
    }
    const travel = Math.min(frame2.f, stop2);
    for (const [index2, { x, y, socketY, path }] of paths.entries()) {
      const lit = index2 === 0 || frame2.open > (index2 - 0.5) / lanes.length;
      const channel = linear(x - width / 2, 0, x + width / 2, 0, "#0e1718", "#34423f", "#34413e", "#28302e", "#0e1616");
      stroke(path, width, channel);
      ctx.save();
      ctx.setLineDash(relay ? [7, 10] : [2, 23]);
      ctx.lineDashOffset = -travel * 5;
      ctx.lineCap = "butt";
      stroke(path, width - 12 * laneSize, "#ffffff18");
      ctx.restore();
      at(x, y, 0, laneSize);
      const length = (socketY - y) / laneSize;
      if (relay) {
        for (const sign2 of [-1, 1]) {
          line(57 * sign2, -22, 57 * sign2, length, "#090d0e", 9);
          line(57 * sign2 - 1, -22, 57 * sign2 - 1, length, "#af7648", 4);
          line(57 * sign2 - 2, -22, 57 * sign2 - 2, length, "#ffcc88", 1);
        }
      } else {
        for (const sign2 of [-1, 1]) {
          const edge = sign2 * (overflow ? 83 : 64);
          const trim = brass(edge - 4, 0, 8, 0);
          box(edge - 4, 0, 8, length, trim);
          for (let t = 70; t < length; t += 165) {
            box(edge - 7, t, 14, 34, "#211c12", 3);
            box(edge - 7, t, 14, 30, brass(edge, t, 1, 28), 3);
            screw(edge, t + 15, 4);
          }
        }
      }
      hopper();
      if (relay) {
        if (lit) lamp(0, -39);
        else disc(0, -39, 17, "#462c18", "#b78643", 2);
      }
      if (overflow) {
        for (const side of [-1, 1]) {
          const edge = 83 * side;
          box(edge - 10, length - 260, 20, 318, "#765637", 7, "#352b1e", 2);
          box(edge - 10, length - 259, 20, 310, brass(edge - 10, 0, 20, 0), 7);
        }
      }
      at(0, length);
      box(-78, -18, 156, 60, "#101915", 14, "#0e1614", 4);
      box(-78, -22, 156, 55, linear(0, -22, 0, 34, "#61786a", "#263833", "#1a2320"), 14, "#c9a967", 1.5);
      for (const i of [-1, 1]) screw(65 * i, 5);
      if (!relay) {
        box(-49, -5, 98, 19, "#0a1412", 5, "#9e854a", 1);
        box(-44, 0, 88, 9, frame2.f < stop2 ? "#c8ae72" : accent, 2);
      }
      pop();
      pop();
    }
  }
  function barriers(frame2) {
    for (const lane of lanes) {
      const [x, y] = project(lane.socket);
      at(x, y, 0, laneSize);
      if (relay) {
        const lampY = 86;
        if (frame2.f >= stop2) lamp(0, lampY);
        else disc(0, lampY, 17, "#362711", "#ac854f", 3);
      } else if (frame2.f >= stop2) {
        box(-74, 70, 148, 21, "#060907aa", 6);
        box(-73, 70, 146, 15, linear(0, 70, 0, 84, "#ffd9a9", accent, "#9c2416"), 5);
        screw(-64, 77, 4.5);
        screw(64, 77, 4.5);
      }
      pop();
    }
  }
  const deskWidth = 0.68 * W, deskHeight = 0.172 * H;
  const halfW = deskWidth / 2, halfH = deskHeight / 2;
  const padX = sx - dx, padY = sy - dy;
  const cast = plan2.frames[0].operators;
  const humanScale = cast?.[0].scale ?? Math.min(1, H / 1450);
  const [seatX, seatY] = cast ? project(cast[0].at) : [dx - Math.max(0, W - H) * 0.14, dy + H * 0.198];
  const switchX = (relay ? -0.282 : -0.15) * W, switchY = -5e-3 * H;
  const bench2 = plate(deskWidth + 110, deskHeight + 125, 2.8, () => {
    ctx.shadowColor = "#000b";
    ctx.shadowBlur = 74;
    ctx.shadowOffsetX = 32;
    ctx.shadowOffsetY = 49;
    box(-halfW, -halfH, deskWidth, deskHeight + 18, "#351f13", 24);
    ctx.shadowColor = "transparent";
    box(-halfW, -halfH, deskWidth, deskHeight + 13, linear(-halfW, 0, halfW, 0, "#5d301d", "#b0753e", "#532818"), 18);
    box(-halfW, -halfH, deskWidth, deskHeight, linear(-halfW, -halfH, halfW, halfH, "#cc965c", "#995624", "#88472a", "#ac6c3e"), 19, "#ffce91", 2);
    const rng = random2(67);
    for (let i = 0; i < 610; i++) {
      const x = (rng() - 0.5) * (deskWidth - 25);
      const y = (rng() - 0.5) * (deskHeight - 12);
      line(x, y, Math.min(halfW - 8, x + rng() * 176), y + rng() * 2, i % 2 ? "#2d140d44" : "#ffd29134", 0.4 + rng() * 1.5);
    }
    box(12 - halfW, 12 - halfH, deskWidth - 24, deskHeight - 24, null, 12, "#572e1a", 2);
    box(15 - halfW, 15 - halfH, deskWidth - 30, deskHeight - 30, null, 12, "#d9a765", 2);
    for (const i of [-1, 1]) for (const j of [-1, 1]) screw(i * (halfW - 24), j * (halfH - 24), 6);
    const w = 0.54 * W;
    box(-w / 2, 24 - halfH, w, deskHeight - 48, linear(-230, -140, 210, 147, "#395852", "#203934", "#122522"), 13, "#44281a", 4);
    box(6 - w / 2, 30 - halfH, w - 12, deskHeight - 60, null, 9, "#cba564", 1.5);
    ctx.setLineDash([4, 5]);
    box(10 - w / 2, 34 - halfH, w - 20, deskHeight - 68, null, 8, "#cba5647a", 1);
    ctx.setLineDash([]);
    at((overflow ? 0.12 : 0.17) * W, -0.01 * H);
    box(-75, -89, 150, 186, "#150f0a8c", 6);
    box(-75, -93, 150, 181, linear(-100, -90, 110, 100, "#453824", "#664123", "#352415"), 7, "#bb8548", 3);
    box(-69, -86, 138, 167, null, 4, "#dab96c", 1);
    pop();
    at(padX, padY);
    disc(0, 3, 67, "#180e0b", "#130f0a", 3);
    disc(0, 0, 65, brass(-53, -42, 100, 95));
    disc(0, 0, 58, "#17211d", "#0e0d09", 1.5);
    disc(0, 0, 49, null, "#85714b", 1.3);
    for (let i = 0; i < 4; i++) {
      at(0, 0, tau2 * i / 4);
      line(0, -34, 0, -53, "#bea274", 2);
      pop();
    }
    pop();
    at((relay ? 1 : -1) * (halfW - 43), 0, 0.03, Math.min(1, H / 1500));
    box(-6, -100, 18, 204, "#2913088c", 6);
    box(-8, -102, 16, 192, linear(-8, 0, 8, 0, "#0c1a1a", "#46605a", "#101817"), 6);
    for (const y of [-88, -39, -31, 74]) box(-9, y, 18, 4, brass(-9, 0, 18, 0), 2);
    shape("M-8 82 H8 L0 106 Z", "#dfc585");
    line(-3, -84, -3, -52, "#eeb766", 3);
    pop();
  });
  function consoleSwitch(frame2) {
    at(dx + switchX, dy + switchY);
    if (relay) {
      for (const [index2, lane] of lanes.entries()) {
        const [x, y] = project(lane.socket);
        const path = new Path2D();
        const pin = 72 * ((index2 + 0.5) / lanes.length - 0.5);
        const fromX = x - dx - switchX, fromY = y - dy - switchY + 86 * laneSize;
        path.moveTo(fromX, fromY);
        const routeY = fromY + 20 + (index2 + 0.3) * 20 * laneSize;
        path.bezierCurveTo(fromX, routeY, fromX, routeY, fromX - 18, routeY);
        path.lineTo(pin + 17, routeY);
        path.quadraticCurveTo(pin, routeY, pin, routeY + 23);
        path.lineTo(pin, -36);
        for (const [size, color] of [[15, "#0f0c09"], [10, "#b77a38"], [3, "#fcd39b"]]) {
          finish(null, color, size, path);
        }
      }
    }
    shade(8, 10, 88, 106);
    if (relay) {
      box(-48, -64, 96, 128, "#080c0e", 10, brass(-50, -70, 80, 124), 5);
      box(-20, -40, 40, 80, "#383c35", 19, "#bd9653", 2);
      line(0, 6, 0, frame2.f < stop2 ? -31 : 29, "#efcb7e", 10);
      const y = frame2.f < stop2 ? -31 : 29;
      disc(0, y, 18, glow(-6, y - 7, 23, "#fff2c3", accent, "#773124"));
    } else {
      box(-53, -63, 106, 149, "#151616", 13, "#0a0f0e", 5);
      box(-51, -68, 102, 112, "#3f3f33", 13, brass(-50, -50, 100, 92), 3);
      box(-43, -60, 86, 96, linear(-44, -71, 43, 41, "#6b2417", "#b23926", "#722016"), 12, "#210f0a", 3);
      disc(0, -13, 32, null, "#5b1b1377", 4);
      box(-42, 50, 84, 12, brass(-42, 0, 84, 1), 4);
      box(-21, 64, 42, 17, "#535142", 3, "#d3aa68", 2);
    }
    pop();
  }
  function clerk2(frame2, person) {
    if (frame2.reveal <= 0) return;
    const live = Math.max(0, frame2.f - reveal);
    const [px, py] = person ? project(person.at) : [seatX, seatY];
    at(px, py, 0, humanScale);
    ctx.globalAlpha = Math.min(1, 2 * frame2.reveal);
    shade(20, 47, 300, 256);
    box(-150, -55, 300, 247, "#241e17", 97, "#37281c", 15);
    box(-145, -66, 285, 246, "#734128", 93, "#a96e42", 5);
    const wool = linear(-97, -69, 115, 138, "#ddb165", "#b37236", "#663a28");
    shape("M-121 137 Q-169 63 -139 21 Q-119 -10 -77 -19 H78 Q123 -8 142 27 Q166 69 123 142 Q-1 200 -121 137Z", wool, "#60331d", 4);
    shape("M-67 2 L0 156 L65 4 Z", "#ebe3cb");
    shape("M-20 40 H22 L10 72 L23 118 L0 157 L-20 119 L-9 71 Z", accent);
    shape("M-68 -4 L-95 38 L-67 49 L-81 66 L-13 146 Z M68 -4 L95 38 L67 49 L81 66 L13 146 Z", "#85502c");
    shape("M98 52 Q157 117 193 5 L198 -132 L128 -133 L115 -12 Q126 4 98 52Z", wool, "#382016", 3);
    line(138, -10, 141, -92, "#e0a55e", 4);
    shape("M127 -105 L194 -95 L194 -133 L130 -141 Z", "#f8eccc");
    if (person && person !== cast[0]) {
      box(132, -167, 54, 51, "#f5ae6e", 17);
      box(128, -135, 62, 22, "#f8eccc", 5);
    }
    const blink = Math.min(1, Math.abs(live - 37) / 3);
    const glance = Math.min(1, Math.max(0, (live - 8) / 8)) - Math.min(1, Math.max(0, (live - 42) / 9));
    at(0, -45 - 3 * glance, -0.056 + 0.045 * glance);
    shade(5, 19, 147, 150);
    const skin = linear(-96, -66, 68, 106, "#ffdc9b", "#e99a61", "#a4492b");
    for (const s of [-1, 1]) {
      oval(s * 86, 3, 21, 26, "#d98b57", "#4c2418", 3);
      oval(s * 90, 3, 9, 11, "#a54d2a");
    }
    box(-85, -109, 170, 203, skin, 77, "#462719", 4);
    shape("M-85 9 C-115 -58 -84 -116 -55 -120 C-22 -163 61 -130 75 -98 Q88 -91 105 -99 Q102 -79 85 -69 Q98 -37 85 3 L72 -7 Q67 -60 44 -65 Q-9 -35 -59 -54 Q-72 -51 -72 -18 Z", linear(-87, -114, 84, -45, "#523124", "#2d211e", "#120f0f"));
    shape("M-76 -78 Q-45 -138 39 -112 M-59 -79 Q-17 -78 38 -100", null, "#7e5239", 4);
    for (const s of [-1, 1]) {
      oval(s * 54, 30, 20, 10, "#cd512f66");
      line(s * 23, -43, s * 58, -35, "#4e291c", 8);
      const x = s * 41;
      disc(x, 0, 33, "#ffe3b9ac", "#201c17", 7);
      oval(x + glance * 6, -5, 8, 13 * blink + 1, "#1c1916");
      if (blink > 0.6) disc(x - 2 + glance * 6, -9, 2, "#fff9df");
      shape(s < 0 ? "M-65 -9 Q-61 -22 -48 -25" : "M17 -9 Q21 -22 34 -25", null, "#fffad7bd", 4);
    }
    line(-8, -4, 8, -4, "#211c18", 6);
    shape("M-1 3 Q-17 29 1 25 L10 22", "#cd7146", "#a45533", 3);
    shape("M0 37 Q-19 21 -38 47 Q-18 56 0 45 Q15 56 39 47 Q26 23 0 37", "#36221b");
    oval(2, 63, 10, 6, "#562a21");
    pop();
    pop();
  }
  function hands(frame2) {
    if (!frame2.stamp.visible) return;
    const [x, y] = project(frame2.stamp.at);
    const gripX = x - 10 * humanScale;
    const gripY = y + 153 * humanScale;
    const elbow = new Path2D();
    const shoulderX = seatX - 111 * humanScale;
    elbow.moveTo(shoulderX, seatY + 22 * humanScale);
    elbow.bezierCurveTo(
      shoulderX - 62 * humanScale,
      seatY + 58 * humanScale,
      gripX + 5 * humanScale,
      gripY + 60 * humanScale,
      gripX,
      gripY
    );
    finish(null, "#462516", 73 * humanScale, elbow);
    finish(null, linear(
      gripX,
      gripY,
      shoulderX,
      seatY + 36,
      "#c98b4b",
      "#a96b33",
      "#774324"
    ), 68 * humanScale, elbow);
    for (const side of [-1, 1]) {
      if (side > 0 && frame2.reveal <= 0) continue;
      if (side < 0) at(gripX, gripY, -0.08, humanScale);
      else {
        at(seatX + 159 * humanScale, seatY - 125 * humanScale, 0.06, humanScale);
        ctx.globalAlpha = Math.min(1, 2 * frame2.reveal);
      }
      shade(6, 8, 58, 67);
      box(-27, -42, 54, 61, "#cc774c", 23);
      for (let i = 0; i < 4; i++) {
        const y2 = -48 - (i === 1 ? 6 : 0);
        box(-27 + i * 14, y2, 14, 38, linear(0, y2, 0, -14, "#ffbf7f", "#d67a47"), 7, "#9e512e", 1);
      }
      box(-30, -4, 61, 28, "#ece2ca", 5, "#bfa77b", 2);
      screw(18, 11, 3);
      pop();
    }
  }
  function press(frame2) {
    if (!frame2.stamp.visible) return;
    const [x, y] = project(frame2.stamp.at);
    const lift = 1 - frame2.stamp.press;
    at(x, y, 0, humanScale);
    shade(5 + 17 * lift, 4 + 9 * lift, 97 + 18 * lift, 81, 0.98);
    disc(0, 0, 54, "#351511", "#270d09", 2);
    disc(0, -3, 51, "#74221a", "#e97049", 2);
    const rim = brass(-55, -50, 109, 95);
    for (let i = 0; i < 3; i++) disc(0, 2 + i * 4, 53, rim, "#4f301a", 1.2);
    disc(0, 10, 45, "#654225", "#f5c97c", 2);
    disc(0, 10, 39, "#2b2019", "#a8783d", 3);
    at(0, 6, 0.1 * lift);
    box(-22, -6, 44, 55, brass(-22, 0, 44, 0), 11);
    box(-28, 26, 56, 17, brass(-28, 0, 56, 0), 6, "#3b2411", 2);
    const enamel = linear(-34, 22, 34, 22, "#6d2415", accent, "#ff8660", "#be3321", "#57150f");
    const squish = 1 - frame2.stamp.press * 0.16;
    ctx.scale(1, squish);
    shape("M-22 35 Q-13 60 -35 77 C-66 116 -15 139 22 124 Q58 107 35 77 Q12 58 22 35 Z", enamel, "#631808", 2);
    oval(0, 97, 43, 34, glow(-16, 77, 51, "#ffab78", accent, "#9e2716", "#6c1b0c"), "#5d1308", 1.5);
    oval(-17, 80, 10, 5, "#ffd0a8aa");
    pop();
    pop();
  }
  return (frame2) => {
    ctx.setTransform(pixels2, 0, 0, pixels2, 0, 0);
    ctx.lineJoin = ctx.lineCap = "round";
    at(W / 2, H / 2, 0, frame2.camera.zoom);
    const [x, y] = project(frame2.camera.at);
    ctx.translate(-x, -y);
    if (frame2.imprint) {
      endPlate();
    } else {
      floor();
      rails(frame2);
      if (cast) for (const person of cast) clerk2(frame2, person);
      else clerk2(frame2);
      bench2(dx, dy);
      consoleSwitch(frame2);
      for (let i = frame2.pages.length - 1; i >= 0; i--) {
        const p = frame2.pages[i];
        if (p.scale > 0) sheet(p);
      }
      barriers(frame2);
      for (const fleck2 of frame2.flecks ?? []) {
        const [fx, fy] = project(fleck2.at);
        at(fx, fy, fleck2.angle * Math.PI / 180, fleck2.scale);
        box(-6, -2.5, 12, 5, "#efbe69", 1);
        box(-6, -2.5, 12, 1.5, "#ffecb5", 1);
        pop();
      }
      press(frame2);
      hands(frame2);
      const beam = linear(
        W * 0.13,
        H * 0.33,
        W * 0.86,
        H * 0.16,
        "#0e140e44",
        "#261e151e",
        "#ffe2ab15",
        "#ffedbd10",
        "#e9b76308",
        "#0d12102e",
        "#12161038"
      );
      box(-W, -H, 3 * W, 3 * H, beam);
      box(
        -W,
        -H,
        3 * W,
        3 * H,
        glow(dx, dy - 120, 0.65 * W, "#ffc77b10", "#ffc77b00", "#12120c0a")
      );
      if (frame2.reveal > 0) {
        ctx.globalAlpha = frame2.reveal;
        box(-W, -H, 3 * W, 3 * H, glow(
          dx,
          dy + 125,
          795,
          "#fff1cb14",
          "#ffd68c0a",
          "#05111120",
          "#06101032"
        ));
      }
    }
    pop();
    const lens = glow(
      W * 0.47,
      H * 0.45,
      Math.hypot(W, H) * 0.59,
      "#160d0000",
      "#160d0000",
      "#160d000a",
      frame2.imprint ? "#61381425" : "#05060595"
    );
    box(0, 0, W, H, lens);
    ctx.resetTransform();
    ctx.globalAlpha = frame2.imprint ? 0.69 : 0.45;
    box(0, 0, canvas.width, canvas.height, grain);
    ctx.globalAlpha = 1;
  };
}

// ../studio/wav.mjs
function readPcm16(wav, hz2, samples) {
  const tag = (i) => wav.toString("ascii", i, i + 4);
  if (!Buffer.isBuffer(wav) || wav.length < 44 || tag(0) !== "RIFF" || tag(8) !== "WAVE" || wav.readUInt32LE(4) + 8 !== wav.length) throw new TypeError("Malformed WAV data.");
  let block, size, offset;
  for (let i = 12; i + 8 <= wav.length; ) {
    const length = wav.readUInt32LE(i + 4);
    if (i + 8 + length > wav.length) throw new TypeError("Truncated WAV data.");
    if (tag(i) === "fmt ") {
      if (block || length < 16 || wav.readUInt16LE(i + 8) !== 1 || ![1, 2].includes(wav.readUInt16LE(i + 10)) || wav.readUInt32LE(i + 12) !== hz2 || wav.readUInt16LE(i + 22) !== 16) throw new TypeError("Use 16-bit PCM WAV at " + hz2 + " Hz.");
      block = wav.readUInt16LE(i + 10) * 2;
      if (wav.readUInt16LE(i + 20) !== block || wav.readUInt32LE(i + 16) !== block * hz2) {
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
function writePcm16(pcm, hz2, channels) {
  const bytes = pcm.length * 2;
  const wav = Buffer.alloc(44 + bytes);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + bytes, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(channels, 22);
  wav.writeUInt32LE(hz2, 24);
  wav.writeUInt32LE(hz2 * channels * 2, 28);
  wav.writeUInt16LE(channels * 2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(bytes, 40);
  for (let i = 0; i < pcm.length; i++) wav.writeInt16LE(pcm[i], 44 + 2 * i);
  return wav;
}

// ../studio/timeline.mjs
import { createHash as createHash2 } from "node:crypto";
var digest = (value) => createHash2("sha256").update(JSON.stringify(value)).digest("hex");
function landmarks(plan2, f) {
  const frame2 = plan2.frames[f];
  if (!Number.isInteger(f) || !frame2) throw new RangeError("Frame outside this cut");
  const { shot, sample: sample2, camera } = frame2;
  const { width, height } = plan2.scene.format;
  const object = (kind) => plan2.scene.objects.find((o) => o.kind === kind);
  const points = [];
  function point(id3, pos, active = true) {
    const at = pos.map((v, i) => (v - camera.at[i]) * camera.zoom + 0.5);
    points.push({ id: id3, at, depth: points.length, visible: active && at.every((v) => v >= 0 && v < 1) });
  }
  if (frame2.imprint) {
    const mark = object("imprint");
    point(mark.id, mark.at);
  } else {
    for (const lane of plan2.lanes) point(lane.id, lane.socket);
    const desk = object("desk");
    if (frame2.operators) for (const person of frame2.operators) point(person.id, person.at, frame2.reveal > 0);
    else point(desk.id + "/clerk", [
      desk.at[0] - Math.max(0, width - height) * 0.14 / width,
      desk.at[1] + 0.198
    ], frame2.reveal > 0);
    point(desk.id, desk.at);
    for (let i = frame2.pages.length - 1; i >= 0; i--) {
      const p = frame2.pages[i];
      point(p.id, p.at, p.scale > 0);
    }
    if (frame2.flecks) for (const fleck of frame2.flecks) point(fleck.id, fleck.at, fleck.scale > 0);
    if (frame2.stamp.visible) point(object("stamp").id, frame2.stamp.at);
  }
  return { f, shot, sample: sample2, points };
}
function previewRanges(plan2, renderer) {
  const { scene, frames, direction, lanes, materials: materials2 } = plan2;
  return scene.shots.map((shot) => {
    const [start, end] = shot.span;
    const samples = frames.slice(start, end);
    const isolated = samples.every((frame2) => frame2.imprint);
    const key = digest({
      renderer,
      owner: scene.id,
      format: scene.format,
      style: scene.style,
      shot,
      sourceHash: scene.sourceHash,
      recipe: scene.recipeRevision,
      samples,
      art: isolated ? scene.objects.filter((o) => o.kind === "imprint") : {
        direction,
        lanes,
        materials: materials2,
        objects: scene.objects,
        events: scene.events.filter((e) => e.verb === "stop" && e.hit < end || e.verb === "reveal" && samples.some((frame2) => frame2.reveal > 0))
      }
    });
    return { id: shot.id, span: [start, end], frame: start + Math.floor((end - start) / 2), key };
  });
}
function sharedClock(plans, audio) {
  if (!Array.isArray(plans) || plans.length !== 3 || new Set(plans.map((p) => p.direction)).size !== 3) {
    throw new TypeError("Compare needs three distinct treatments.");
  }
  const { format: format2, words } = plans[0].scene;
  const schedule = (plan2) => digest({
    format: plan2.scene.format,
    words: plan2.scene.words.map((w) => [w.id, w.f]),
    hits: plan2.hits.map((h) => [h.id, h.f, h.sample]),
    cuts: plan2.scene.shots.map((s) => s.span)
  });
  const timing = schedule(plans[0]);
  if (plans.some((p) => schedule(p) !== timing)) {
    throw new TypeError("All treatments need the same format, words, cuts and hits.");
  }
  return reviewClock({ format: format2, words, shots: plans[0].scene.shots }, audio);
}
function reviewClock({ format: format2, words, shots }, audio) {
  const [num, den] = format2.rate;
  const src = typeof audio === "string" ? audio : audio?.src;
  if (audio !== void 0) verifyWav(src, format2.audioHz, Math.round(format2.frames * den * format2.audioHz / num));
  const captions = audio?.captions === void 0 ? words.map((word, i) => ({
    span: [word.f, Math.min(word.f + Math.round(num / den), words[i + 1]?.f ?? format2.frames)],
    text: word.text
  })) : audio.captions;
  if (!Array.isArray(captions)) throw new TypeError("Expected captions as timed text intervals.");
  const [revealStart, revealEnd] = shots[2]?.span ?? [0, 0];
  let last = 0;
  const cues2 = captions.map((cue, i) => {
    if (!Array.isArray(cue?.span) || cue.span.length !== 2 || !cue.span.every(Number.isSafeInteger) || cue.span[0] < last || cue.span[0] >= cue.span[1] || cue.span[1] > format2.frames || typeof cue.text !== "string" || !cue.text.trim()) {
      throw new TypeError("Invalid or overlapping caption at captions[" + i + "].");
    }
    last = cue.span[1];
    const [start, end] = cue.span;
    const top = start < revealEnd && end > revealStart || start < shots[0].span[1];
    return { span: cue.span, text: cue.text, top };
  });
  return { src, cues: cues2, anchors: audio?.captions === void 0 };
}
function verifyWav(src, hz2, samples) {
  const prefix = "data:audio/wav;base64,";
  if (typeof src !== "string" || !src.startsWith(prefix)) throw new TypeError("Expected an embedded PCM WAV.");
  const b64 = src.slice(prefix.length);
  const wav = Buffer.from(b64, "base64");
  if (wav.toString("base64") !== b64) throw new TypeError("Malformed WAV data.");
  readPcm16(wav, hz2, samples);
}

// ../studio/contact-sheet.mjs
function contactSheet(versions, screen, render, select, seek) {
  const byId = (id3) => document.getElementById(id3);
  const buttons = [];
  const saved = [];
  const stats = { hits: 0, misses: 0, invalidated: [] };
  const thumbs = document.createElement("canvas");
  const scale = 196 / Math.max(screen.width, screen.height);
  thumbs.width = Math.round(screen.width * scale);
  thumbs.height = Math.round(screen.height * scale);
  const thumb = thumbs.getContext("2d");
  const path = location.pathname;
  for (const [i, plan2] of versions.entries()) {
    const button = document.createElement("button");
    button.className = "version";
    button.dataset.id = plan2.direction;
    button.onclick = () => select(plan2.direction);
    const number = document.createElement("kbd");
    number.textContent = i + 1;
    const name2 = document.createElement("span");
    name2.textContent = plan2.title;
    button.append(number, name2);
    byId("directions").append(button);
    buttons.push(button);
    const strip = [];
    for (const range of plan2.ranges) {
      const slot = JSON.stringify(["studio-still-v1", path, plan2.scene.id, plan2.direction, range.id]);
      let entry;
      try {
        entry = JSON.parse(sessionStorage.getItem(slot));
      } catch {
      }
      if (entry?.key === range.key && typeof entry.src === "string" && entry.src.startsWith("data:image/jpeg;base64,")) {
        stats.hits++;
      } else {
        stats.misses++;
        if (entry) stats.invalidated.push({ direction: plan2.direction, span: range.span });
        render(i, range.frame);
        thumb.drawImage(screen, 0, 0, thumbs.width, thumbs.height);
        entry = { key: range.key, src: thumbs.toDataURL("image/jpeg", 0.86) };
        try {
          sessionStorage.setItem(slot, JSON.stringify(entry));
        } catch {
        }
      }
      const still = document.createElement("button");
      const image = document.createElement("img");
      image.src = entry.src;
      image.alt = "";
      const label4 = document.createElement("span");
      label4.textContent = range.id;
      still.append(image, label4);
      still.onclick = () => seek(range.frame);
      still.title = "Frame " + range.frame;
      strip.push(still);
    }
    saved.push(strip);
  }
  return {
    stats,
    show(i) {
      buttons.forEach((button, index2) => button.setAttribute("aria-pressed", String(i === index2)));
      byId("cuts").replaceChildren(...saved[i]);
    },
    active(i, f) {
      versions[i].ranges.forEach(({ span: [start, end] }, j) => {
        saved[i][j].setAttribute("aria-current", String(f >= start && f < end));
      });
    }
  };
}

// ../studio/proxy.mjs
function proxyRecorder(screen, audio, rate) {
  let sound2;
  return async function start() {
    if (!window.MediaRecorder || !screen.captureStream) throw new Error("This browser cannot record a canvas.");
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 640 / Math.max(screen.width, screen.height));
    canvas.width = Math.round(screen.width * scale / 2) * 2;
    canvas.height = Math.round(screen.height * scale / 2) * 2;
    const ctx = canvas.getContext("2d");
    const voice = audio && !audio.muted;
    const mimeType = (voice ? ["video/mp4;codecs=avc1.42E01E,mp4a.40.2"] : ["video/mp4;codecs=avc1.42E01E", "video/webm;codecs=vp8"]).find((type) => MediaRecorder.isTypeSupported(type));
    if (!mimeType) throw new Error(voice ? "Audio export needs H.264 and AAC. Mute to save a silent proxy." : "No supported video encoder in this browser.");
    if (voice) {
      if (!window.AudioContext) throw new Error("This browser cannot include the guide audio.");
      if (!sound2) {
        const context = new AudioContext();
        const input = context.createMediaElementSource(audio);
        const output = context.createMediaStreamDestination();
        input.connect(context.destination);
        input.connect(output);
        sound2 = { context, output };
      }
      await sound2.context.resume();
    }
    let stream = canvas.captureStream(0);
    const track2 = stream.getVideoTracks()[0];
    const manual = typeof track2.requestFrame === "function";
    if (!manual) {
      track2.stop();
      stream = canvas.captureStream(rate[0] / rate[1]);
    }
    const copy2 = () => {
      ctx.drawImage(screen, 0, 0, canvas.width, canvas.height);
      if (manual) track2.requestFrame();
    };
    if (voice) stream.addTrack(sound2.output.stream.getAudioTracks()[0].clone());
    const close = () => stream.getTracks().forEach((track3) => track3.stop());
    const chunks = [];
    let recorder;
    try {
      recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 18e5 });
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.start();
      copy2();
    } catch (error) {
      close();
      throw error;
    }
    return {
      copy: copy2,
      finish() {
        return new Promise((resolve3, reject2) => {
          recorder.onstop = () => {
            close();
            if (!chunks.length) return reject2(new Error("The browser returned no video."));
            const type = mimeType.split(";")[0];
            resolve3({ blob: new Blob(chunks, { type }), extension: type.split("/")[1] });
          };
          if (recorder.state === "inactive") {
            close();
            reject2(new Error("The browser encoder stopped early."));
          } else recorder.stop();
        });
      }
    };
  };
}

// ../studio/preview.mjs
function view(plan2) {
  if (!plan2?.frames?.length || !plan2?.lanes?.length || plan2.frames.length !== plan2.scene?.format?.frames) {
    throw new TypeError("Preview needs the complete frame and lane samples from a studio plan.");
  }
  const { id: id3, revision, format: format2, style, objects, events } = plan2.scene;
  const { hash: hash6, frames, lanes, approximations, direction } = plan2;
  return { scene: { id: id3, revision, format: format2, style, objects, events }, hash: hash6, frames, lanes, approximations, direction };
}
function preview(plan2) {
  return documentFor(view(plan2));
}
function compare(plans, titles, audio) {
  const clock2 = sharedClock(plans, audio);
  const renderer = createHash3("sha256").update(String(printshop) + String(contactSheet)).digest("hex");
  const versions = plans.map((plan2, index2) => {
    const title = Array.isArray(titles) ? titles[index2] : titles?.[plan2.direction];
    if (typeof title !== "string" || !title.trim()) throw new TypeError("Supply a title for " + plan2.direction + ".");
    return { ...view(plan2), title, ranges: previewRanges(plan2, renderer) };
  });
  return documentFor({ versions, clock: clock2 });
}
function documentFor(board2) {
  const multi = !!board2.versions;
  const data = JSON.stringify(board2).replaceAll("<", "\\u003c");
  const extras = multi ? `,${contactSheet},${proxyRecorder}` : "";
  const script = `(${player})(${printshop},${landmarks}${extras})`.replace(/\r\n?/g, "\n");
  const checksum = createHash3("sha256").update(script).digest("base64");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${checksum}'; style-src 'unsafe-inline'; media-src data:; img-src data:; base-uri 'none'; form-action 'none'">
<title>Comp Room \xB7 Playback</title>
<style>
*{box-sizing:border-box}
:root{color-scheme:dark;--accent:#ff865c;--line:#353a38;--dim:#a9b0ac}
body{margin:0;background:#101312;color:#f7f3e7;font:14px/1.4 system-ui,sans-serif}
main{max-width:1100px;margin:auto;padding:0 clamp(10px,3vw,30px)}
header,.row,nav,form,.scope{display:flex;align-items:center;justify-content:space-between;gap:8px}
header{height:56px}
strong{letter-spacing:-.03em;font-size:17px}
small{color:var(--dim);font-size:12px}
#identity{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
b{font-weight:600;color:var(--accent)}
.stage{display:grid;place-items:center;background:#080a09;border:1px solid #262a28;border-radius:5px;overflow:hidden}
canvas{cursor:pointer;display:block;width:auto;height:auto;max-width:100%;max-height:calc(100svh - 280px);min-height:0}
code,output{font:13px ui-monospace,Menlo,monospace;color:var(--dim)}
.row{padding-top:15px}
output{color:var(--accent)}
#active{flex:1;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.track{height:38px;position:relative;display:flex;align-items:center}
#marks{position:absolute;left:7px;right:7px;height:4px;background:#424644;border-radius:2px}
#marks i{position:absolute;background:#f2e4ce;width:2px;height:10px;top:-3px}
#progress{height:100%;background:var(--accent)}
input[type=range]{position:relative;cursor:pointer;background:transparent;appearance:none;margin:0;width:100%;height:36px}
input[type=range]::-webkit-slider-thumb{appearance:none;background:var(--accent);width:14px;height:14px;border-radius:50%}
input[type=range]::-moz-range-thumb{background:var(--accent);border:none;width:14px;height:14px;border-radius:50%}
button,select,textarea{border-radius:5px;color:inherit;font:inherit;background:#212523;border:1px solid var(--line);min-height:40px;padding:6px 12px}
button{display:grid;place-items:center;cursor:pointer;white-space:nowrap}
button:hover,select:hover{border-color:#949c96}
button:disabled{opacity:.5;cursor:default}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
#play,#save{background:var(--accent);color:#1a1510;font-weight:650;border:none}
#play{min-width:70px}
#note{margin:12px 0}
textarea{width:100%;resize:vertical;min-height:56px}
.scope{justify-content:start;min-width:0}
select{max-width:13em}
details{padding:8px 0 18px;color:var(--dim);font-size:12px}
summary{cursor:pointer}
nav,.scope{gap:6px}
@media(max-width:600px){
  header{height:44px}
  strong{font-size:15px}
  nav{flex-wrap:wrap}
  .scope{width:100%}
  button,select{padding:6px 9px;font-size:13px}
  #hit{flex:1}
  form{flex-wrap:wrap}
  form select{flex:1;min-width:0}
  #active,code,output{font-size:11px}
  .row{gap:6px}
  canvas{max-height:max(190px,calc(100svh - 302px))}
}
@media(max-height:520px) and (min-width:601px){canvas{max-height:52svh}}
${multi ? comparisonStyle : ""}
</style>
</head>
<body>
<main class="${multi ? "comparison" : ""}">
  <header><strong>Comp Room</strong><small id="identity"></small></header>
  <section>
  <div class="stage"><canvas id="picture" aria-label="Motion sketch"></canvas></div>
  <div class="row"><output id="frame"></output><code id="time"></code><code id="active"></code></div>
  <div class="track">
    <div id="marks"><div id="progress"></div></div>
    <input id="scrub" type="range" aria-label="Seek frame" min="0" step="1" value="0">
  </div>
  <nav aria-label="Playback">
    <div class="scope">
      <button id="play">Play</button>
      <button id="back" aria-label="Previous frame" title="Previous frame (left arrow)">\u22121</button>
      <button id="step" aria-label="Next frame" title="Next frame (right arrow)">+1</button>
      <button id="hit" title="Next hit (N)">Next hit</button>
    </div>
    <small><b>Sketch</b> \xB7 ${board2.clock?.src ? "Guide audio" : "Silent proxy"}</small>
    <button id="mark">Frame note</button>
  </nav>
  </section>
  ${multi ? comparisonPanel : ""}
  <dialog id="editor" style="border:1px solid var(--line);border-radius:9px;background:#161a18;width:min(460px,95vw)">
    <div class="scope"><strong id="anchor"></strong></div>
    <textarea id="note" autofocus required maxlength="2000" aria-label="Frame note" placeholder="What should change here?"></textarea>
    <form method="dialog">
      <select id="subject" aria-label="Object"></select>
      <button id="cancel" type="button">Cancel</button>
      <button id="save" type="button">Save JSON</button>
    </form>
  </dialog>
  <details><summary>Preview limits &amp; keys</summary>
    <p id="limits"></p>
    ${multi ? "<p>Number keys switch direction. C toggles captions. A proxy records at playback speed in this tab. Leave it visible while recording. It may skip frames under load.</p>" : ""}
    <p>Space to play or pause. Left and right arrows step one frame. N jumps to the next hit. Home and End seek the first and last frames. Notes download as local JSON.</p>
  </details>
</main>
<script type="application/json" id="plan">${data}</script>
<script>${script}</script>
</body>
</html>`;
}
var comparisonPanel = `
<aside>
  <h2>Directions</h2>
  <div id="directions" role="group" aria-label="Switch direction"></div>
  <div class="stills">
    <h2>Shots</h2>
    <div id="cuts"></div>
  </div>
  <div class="switches">
    <button id="captions" title="Toggle captions (C)" aria-pressed="true">CC</button>
    <button id="mute" title="Toggle guide sound">Sound on</button>
    <button id="export">Save proxy</button>
  </div>
  <small id="status" role="status"></small>
  <audio id="guide" preload="auto"></audio>
</aside>`;
var comparisonStyle = `
main.comparison{display:grid;grid-template-columns:minmax(0,1fr) 298px;column-gap:32px;max-width:930px}
.comparison header,.comparison details{grid-column:1/-1}
.comparison header{height:68px}
.comparison header strong{font-size:20px}
.comparison header small{text-transform:uppercase;letter-spacing:.11em;font-size:11px}
.comparison section,.comparison aside{min-width:0}
.comparison section{align-self:start}
.comparison .stage{background:radial-gradient(ellipse at center,#323936,#060807);border-radius:9px}
.comparison canvas{max-height:max(260px,calc(100svh - 254px))}
.comparison aside{display:flex;flex-direction:column;align-self:start;gap:13px}
.comparison h2{font-size:11px;text-transform:uppercase;letter-spacing:.16em;color:var(--dim);margin:0}
#directions{display:grid;gap:8px}
.version{display:flex;gap:14px;text-align:left;align-items:center;background:#171b19;border-radius:7px;padding:13px;font-weight:580;font-size:16px}
.version[aria-pressed=true]{border-color:var(--accent);color:#ff996c;background:#34241d}
.version[aria-pressed=true]:after{content:'';margin-left:auto;background:var(--accent);width:8px;height:8px;border-radius:50%}
.version span{white-space:normal;overflow-wrap:anywhere}
kbd{font:12px ui-monospace,Menlo,monospace;padding:4px 8px;color:var(--dim);border:1px solid #4c504c;border-radius:4px}
[aria-pressed=true] kbd{color:var(--accent);border-color:#8e523a}
#cuts{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:12px 0 4px}
#cuts button{padding:2px;border:1px solid transparent;background:none;white-space:normal;overflow-wrap:anywhere;color:var(--dim);min-width:0}
#cuts img{display:block;border-radius:4px;width:100%}
#cuts span{font-size:11px;text-transform:capitalize;margin:5px 0 1px}
#cuts button[aria-current=true]{border-color:var(--accent);color:var(--accent)}
#cuts button:hover{background:#2c302f}
.stills{margin-top:12px}
.switches{display:flex;gap:6px;border-top:1px solid var(--line);padding-top:18px}
.switches button{font-size:13px}
#captions[aria-pressed=true]{color:var(--accent);border-color:#9f6543}
#export{flex:1;color:#151817;background:#f0e9d7;font-weight:600}
#status{min-height:2em}
@media(max-width:830px){
  main.comparison{grid-template-columns:minmax(0,1fr);max-width:620px}
  .comparison header{height:48px}
  .comparison header strong{font-size:16px;white-space:nowrap}
  .comparison header small{font-size:11px;letter-spacing:0}
  .comparison aside{display:contents}
  .comparison h2,.stills,.version kbd,.version[aria-pressed=true]:after{display:none}
  #directions{grid-template-columns:repeat(auto-fit,minmax(30%,1fr));gap:5px;grid-row:2;margin:0 0 9px}
  .version{font-size:12px;justify-content:center;text-align:center;padding:4px 7px}
  .comparison canvas{max-height:max(195px,calc(100svh - 324px))}
  .switches{margin-top:10px;padding-top:10px}
  #status{margin-top:5px;min-height:0}
  .comparison nav{flex-wrap:wrap}
  .comparison .row{padding-top:8px}
}
`;
async function player(renderer, project, makeSheet, makeRecorder) {
  const byId = (id3) => document.getElementById(id3);
  const board2 = JSON.parse(byId("plan").textContent);
  const versions = board2.versions || [board2];
  const { rate, width, height } = versions[0].scene.format;
  const { cues: cues2 = [], src, anchors } = board2.clock || {};
  const end = versions[0].frames.length - 1;
  const hits = [...new Set(versions[0].scene.events.map((e) => e.hit))].sort((a, b) => a - b);
  const screen = byId("picture");
  screen.width = width;
  screen.height = height;
  const scrub = byId("scrub");
  const playButton = byId("play");
  const editor = byId("editor");
  const subject = byId("subject");
  const note = byId("note");
  const frameTime = 1e3 * rate[1] / rate[0];
  const percent = (f) => 100 * f / Math.max(end, 1) + "%";
  const audio = src ? byId("guide") : null;
  const multi = !!board2.versions;
  const painters = [];
  if (board2.images) {
    byId("status").textContent = "Preparing local frames\u2026";
    const pictures = board2.images.map((src2) => {
      const image2 = new Image();
      image2.src = src2;
      return image2;
    });
    try {
      await Promise.all(pictures.map((p) => p.decode()));
    } catch {
      byId("status").textContent = "Cannot decode the embedded pictures.";
      return;
    }
    if (pictures.some((p) => p.naturalWidth !== width || p.naturalHeight !== height)) {
      byId("status").textContent = "Picture size does not match the cut.";
      return;
    }
    const ctx = screen.getContext("2d");
    renderer = () => (frame2) => ctx.drawImage(pictures[frame2.picture], 0, 0, width, height);
    project = (plan3, f) => ({ f, shot: plan3.frames[f].shot, sample: plan3.frames[f].sample, points: [] });
  }
  const selection = multi ? JSON.stringify(["studio-direction", location.pathname, versions[0].scene.id]) : "";
  const status2 = (message) => {
    if (multi) byId("status").textContent = message;
  };
  const hint = () => status2(!audio && !cues2.length ? "Silent comparison. Switch at any frame." : anchors ? "Timing words only. No transcribed dialogue." : "Switch at any frame. The guide track keeps playing.");
  let current = -1, take, plan2, animation = null, captioned = multi && cues2.length > 0, text = "";
  let recording = null, busy = false, record3;
  scrub.max = end;
  for (const f of hits) {
    const pin = document.createElement("i");
    pin.style.left = percent(f);
    byId("marks").append(pin);
  }
  function image(i, f) {
    painters[i] ??= renderer(screen, versions[i]);
    painters[i](versions[i].frames[f]);
  }
  const sheet = multi ? makeSheet(versions, screen, image, select, seek) : null;
  function drawCaption(sample2) {
    const cue = cues2.find(({ span: span2 }) => sample2.f >= span2[0] && sample2.f < span2[1]);
    text = captioned && cue ? cue.text : "";
    if (!text) return;
    const ctx = screen.getContext("2d");
    const size = Math.round(Math.min(width, height) * 0.056);
    const limit = width * 0.82;
    const lines = [];
    ctx.save();
    ctx.font = "700 " + size + "px system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    for (const phrase of text.split("\n")) {
      let line = "";
      for (const word of phrase.split(/\s+/)) {
        const next = line ? line + " " + word : word;
        if (line && ctx.measureText(next).width > limit) {
          lines.push(line);
          line = word;
        } else line = next;
      }
      if (line) lines.push(line);
    }
    const row = size * 1.23;
    const w = Math.min(limit, Math.max(...lines.map((line) => ctx.measureText(line).width))) + size;
    const h = lines.length * row + size * 0.45;
    const y = cue.top ? height * 0.09 : height * 0.91 - h;
    ctx.fillStyle = "#111714ed";
    ctx.beginPath();
    ctx.roundRect((width - w) / 2, y, w, h, size * 0.26);
    ctx.fill();
    ctx.fillStyle = "#fff6df";
    lines.forEach((line, i) => ctx.fillText(line, width / 2, y + h / 2 + row * (i - (lines.length - 1) / 2), limit));
    ctx.restore();
  }
  function show(f, redraw = false) {
    if (!redraw && current === f) return;
    const sample2 = plan2.frames[f];
    image(take, f);
    if (multi) {
      drawCaption(sample2);
      if (plan2.frames[current]?.shot !== sample2.shot || redraw) sheet.active(take, f);
      recording?.copy();
    }
    current = f;
    scrub.value = f;
    byId("frame").textContent = "F " + String(f).padStart(3, "0") + " / " + end;
    byId("time").textContent = (f * frameTime / 1e3).toFixed(2) + " s";
    byId("active").textContent = [sample2.shot, ...sample2.active].join(" \xB7 ");
    byId("progress").style.width = percent(f);
  }
  function select(direction) {
    const i = versions.findIndex((p) => p.direction === direction);
    if (i < 0) throw new RangeError("Unknown treatment");
    if (busy || editor.open) return;
    take = i;
    plan2 = versions[take];
    const { scene } = plan2;
    byId("identity").textContent = [scene.id, plan2.direction, "v" + scene.revision].join("   \xB7   ");
    byId("limits").textContent = "Illustrated 2D proxy. Native lighting, depth and motion blur are unverified. " + (plan2.approximations || []).map((a) => typeof a === "string" ? a : JSON.stringify(a)).join(" ");
    if (multi) {
      sheet.show(take);
      try {
        localStorage.setItem(selection, direction);
      } catch {
        location.hash = direction;
      }
    }
    show(Math.max(0, current), true);
  }
  function captions(on) {
    if (!multi || busy || !cues2.length) return;
    captioned = !!on;
    byId("captions").setAttribute("aria-pressed", String(captioned));
    show(current, true);
  }
  function pause() {
    if (animation !== null) cancelAnimationFrame(animation);
    animation = null;
    audio?.pause();
    playButton.textContent = "Play";
  }
  function seek(f) {
    if (!Number.isInteger(f) || f < 0 || f > end) throw new RangeError("Frame outside this cut");
    if (busy) return;
    pause();
    if (audio) audio.currentTime = f * frameTime / 1e3;
    show(f);
  }
  function play() {
    if (animation !== null || editor.open) return;
    if (current === end) seek(0);
    const origin = performance.now() - current * frameTime;
    playButton.textContent = "Pause";
    if (audio) audio.play().catch((error) => {
      if (error.name === "AbortError") return;
      pause();
      stopExport(false);
      status2("Guide playback unavailable. " + error.message);
    });
    function tick(now) {
      const elapsed = audio ? audio.currentTime * 1e3 : now - origin;
      const frame2 = Math.max(current, Math.floor(elapsed / frameTime + 1e-7));
      if (frame2 > end || audio?.ended) {
        show(end);
        pause();
        stopExport(true);
        return;
      }
      show(frame2);
      animation = requestAnimationFrame(tick);
    }
    animation = requestAnimationFrame(tick);
  }
  function toggle() {
    if (busy) return;
    if (animation !== null) pause();
    else play();
  }
  function advance() {
    seek(hits.find((f) => f > current) ?? hits[0] ?? 0);
  }
  function step(delta) {
    seek(Math.max(0, Math.min(end, current + delta)));
  }
  function download(blob, filename2) {
    const link3 = document.createElement("a");
    link3.href = URL.createObjectURL(blob);
    link3.download = filename2;
    link3.click();
    setTimeout(() => URL.revokeObjectURL(link3.href), 1e3);
  }
  function exporting(value) {
    busy = value;
    for (const button of document.querySelectorAll("button:not(#export), #scrub")) button.disabled = busy;
    byId("mute").disabled = busy || !audio;
    byId("captions").disabled = busy || !cues2.length;
    byId("captions").setAttribute("aria-pressed", String(captioned));
    byId("export").textContent = busy ? "Cancel" : "Save proxy";
  }
  async function stopExport(save) {
    if (!recording) return;
    const output = recording;
    recording = null;
    try {
      const result = await output.finish();
      if (save) {
        download(result.blob, plan2.direction + "-proxy." + result.extension);
        status2("Proxy downloaded" + (audio && !audio.muted ? " with guide audio." : " without sound."));
      } else hint();
    } catch (error) {
      status2("Export failed. " + error.message);
    } finally {
      exporting(false);
    }
  }
  async function exportProxy() {
    if (busy) {
      pause();
      return stopExport(false);
    }
    const muted = audio?.muted;
    seek(0);
    exporting(true);
    try {
      record3 ??= makeRecorder(screen, audio, rate);
      recording = await record3();
      status2("Recording " + (muted || !audio ? "silently" : "with audio") + ". Keep this tab visible.");
      play();
    } catch (error) {
      exporting(false);
      status2("Export failed. " + error.message);
    }
  }
  playButton.onclick = screen.onclick = toggle;
  byId("back").onclick = () => step(-1);
  byId("step").onclick = () => step(1);
  byId("hit").onclick = advance;
  scrub.oninput = () => seek(scrub.valueAsNumber);
  scrub.onpointerdown = pause;
  document.addEventListener("keydown", (event) => {
    if (busy || editor.open || event.metaKey || event.altKey || event.ctrlKey) return;
    if (event.key === " " && event.target.tagName === "BUTTON") return;
    if (event.key === " ") toggle();
    else if (event.key === "ArrowLeft") step(-1);
    else if (event.key === "ArrowRight") step(1);
    else if (event.key === "Home") seek(0);
    else if (event.key === "End") seek(end);
    else if (event.key.toLowerCase() === "n") advance();
    else if (multi && /^[123]$/.test(event.key) && versions[Number(event.key) - 1]) select(versions[Number(event.key) - 1].direction);
    else if (multi && event.key.toLowerCase() === "c") captions(!captioned);
    else return;
    event.preventDefault();
  });
  let at;
  byId("mark").onclick = () => {
    pause();
    at = plan2.frames[current];
    byId("anchor").textContent = "Frame " + at.f + " \xB7 " + at.shot;
    subject.replaceChildren();
    const ids2 = [...at.active, ...at.pages.map((p) => p.id), ...plan2.scene.objects.map((o) => o.id)];
    for (const id3 of new Set(ids2)) subject.add(new Option(id3, id3));
    note.value = "";
    byId("save").disabled = true;
    editor.showModal();
  };
  note.oninput = () => {
    byId("save").disabled = !note.value.trim();
  };
  byId("cancel").onclick = () => editor.close();
  byId("save").onclick = () => {
    if (!note.value.trim()) {
      note.focus();
      return;
    }
    const mark = {
      schema: 1,
      kind: "frame-note",
      scene: plan2.scene.id,
      revision: plan2.scene.revision,
      hash: plan2.hash,
      direction: plan2.direction,
      frame: at.f,
      shot: at.shot,
      object: subject.value,
      text: note.value.trim()
    };
    download(new Blob([JSON.stringify(mark, null, 2)], { type: "application/json" }), "frame-" + at.f + ".json");
    editor.close();
  };
  let initial;
  if (multi) {
    if (audio) {
      audio.onerror = () => status2("Cannot decode the embedded guide audio.");
      audio.src = src;
      byId("mute").onclick = () => {
        audio.muted = !audio.muted;
        byId("mute").textContent = audio.muted ? "Sound off" : "Sound on";
        status2(audio.muted ? "Muted. The saved proxy will be silent." : "Guide audio will be included.");
      };
    } else byId("mute").textContent = "Silent";
    byId("export").onclick = exportProxy;
    byId("captions").onclick = () => captions(!captioned);
    exporting(false);
    hint();
    try {
      initial = localStorage.getItem(selection);
    } catch {
      initial = location.hash.slice(1);
    }
  }
  window.studio = Object.freeze({
    seek,
    play,
    pause,
    select,
    captions,
    get frame() {
      return current;
    },
    get direction() {
      return plan2.direction;
    },
    get caption() {
      return text;
    },
    get cache() {
      return sheet?.stats;
    },
    landmarks: (f = current) => project(plan2, f)
  });
  select(versions.some((p) => p.direction === initial) ? initial : versions[0].direction);
}

// ../studio/compile.mjs
import { createHash as createHash4 } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
var round = (n) => Math.round(n * 1e4) / 1e4;
var digest2 = (value) => createHash4("sha256").update(JSON.stringify(value)).digest("hex");
var clean = (value) => JSON.parse(JSON.stringify(value, (_, n) => typeof n === "number" ? round(n) : n));
function drawing() {
  const parts = [];
  function add(color, width, primitive) {
    const last = parts.at(-1);
    if (last && last[0] === color && last[1] === width) last[2].push(primitive);
    else parts.push([color, width, [primitive]]);
  }
  const box = (x, y, w, h, color, radius = 0, stroke = 0) => add(color, stroke, ["r", x, y, w, h, radius]);
  const oval = (x, y, rx, ry, color, stroke = 0) => add(color, stroke, ["e", x, y, rx, ry]);
  const disc = (x, y, r, color, stroke = 0) => oval(x, y, r, r, color, stroke);
  const path = (points, color, width = 0) => add(color, width, ["p", points]);
  const line = (x, y, X, Y, color, width = 1) => path([[x, y], [X, Y]], color, width);
  function screw(x, y, r = 5) {
    disc(x, y + 1, r + 1, "#151611");
    disc(x, y, r, "#dba860");
    line(x - r / 2, y + r / 3, x + r / 2, y - r / 3, "#413325", 1.5);
  }
  return { parts, box, oval, disc, path, line, screw };
}
function impression(g, size, color) {
  const polar = (degrees, radius, offset = 0) => {
    const a = (degrees - 7) * Math.PI / 180;
    return [
      (radius * Math.sin(a) + offset * Math.cos(a)) * size,
      (offset * Math.sin(a) - radius * Math.cos(a)) * size
    ];
  };
  for (const [r, width] of [[96, 7.5], [85, 2.2], [66, 3]]) g.disc(0, 0, r * size, color, width * size);
  for (let i = 0; i < 40; i++) if (i % 10)
    g.path([polar(i * 9, 78.5), polar(i * 9, 73)], color, 3 * size);
  for (let i = 0; i < 4; i++) g.path([[82, 0], [78, 2], [76, 7], [74, 2], [69, 0], [74, -2], [76, -7], [78, -2]].map(([r, x]) => polar(i * 90, r, x)), color);
  g.path([[-51, -3], [-39, -16], [-14, 8], [40, -35], [51, -22], [-16, 38]].map(([x, y]) => polar(0, -y, x)), color);
}
function form({ paper: paper2, accent }, lead, overflow) {
  const { parts, path, box, line, disc } = drawing();
  box(-57, -75, 127, 164, "#070e0d44", 5);
  box(-56, -72, 120, 156, "#0b100f66", 2);
  if (overflow && !lead) for (let i = 4; i; i--)
    box(-60 - i * 2, -79 + i * 4, 120, 158, i % 2 ? "#d9b780" : "#895e37");
  const edge = lead ? [[-60, -81], [39, -81], [60, -60], [60, 76], [-60, 76]] : [[-60, -81], [60, -81], [60, 76], [-60, 76]];
  path(edge.map(([x, y]) => [x, y + 2]), "#af8960");
  path(edge, paper2);
  line(-59, -80, 38, -80, "#fffcef", 1);
  if (lead) {
    path([[39, -81], [36, -55], [60, -60]], "#82624480");
    path([[39, -81], [39, -60], [60, -60]], "#d5b992");
    path([[39, -81], [40, -63], [60, -60]], "#fff5d9");
  } else box(42, -81, 10, 18, "#648783");
  for (let i = 0; i < 18; i++) disc(-59.6, -75 + 8.45 * i, 1.2, "#574734");
  line(-50, -74, -50, 69, "#b5875e50");
  disc(-33, -59, 11.3, lead ? accent : "#2d4b4a");
  if (!lead) disc(-33, -59, 6, paper2);
  box(-15, -66, 43, 4, "#233333");
  box(-15, -57, 32, 1.7, "#665d4a");
  box(-15, -53, 22, 1.7, "#665d4a");
  line(-44, -41, 47, -41, "#34352e", 1.8);
  for (let i = 0; i < 3; i++) box(-44, -33 + 13 * i, 6, 6, "#827b68", 0.2, 0.9);
  for (let i = 0; i < 3; i++) {
    box(-34, -33 + i * 13, 20 - i * 2, 1.5, "#827b68");
    box(-34, -29 + i * 13, 10 + i * 3, 0.9, "#827b68");
    box(-44, 10 + i * 6, 15 + i * 4, 1.4, "#827b68");
  }
  for (const r of [23, 26]) disc(14, 1, r, "#c0ab8590", 0.7);
  line(-44, 35, 47, 35, "#827b68", 0.8);
  line(0, 59, 47, 59, "#827b68", 0.8);
  for (let i = 0; i < 14; ++i) box(-44 + i * 2.3, 44, 0.45 + i * 5 % 7 * 0.16, 14, "#403e37");
  path([[4, 57, 0, 0, 13, -17], [13, 47, 3, -5, -4, 10], [21, 53, -8, 5, 7, -4], [23, 56, -4, 4, 3, -1], [43, 52]], "#23373a", 1.1);
  return parts;
}
function track(length, direction) {
  const { parts, box, line, screw, disc } = drawing();
  const relay = direction === "switchboard", edge = direction === "overflow" ? 83 : 64;
  box(-76, -length - 900, 152, 900, "#192724", 9);
  box(-64, -length - 900, 128, 900, "#33423b", 9);
  for (let i = 1; i <= 6; i++) box(-68, -length - i * 100, 136, 12, "#15211e", 3);
  box(-edge - 6, -length, 2 * edge + 12, length, "#0b1716");
  box(-edge + 5, -length, 2 * edge - 10, length, "#273532");
  box(-edge + 16, -length, 2 * edge - 32, length, "#32413d");
  for (let y2 = -length + 20; y2 < 0; y2 += 25) line(-edge + 10, y2, edge - 10, y2, "#cedbc921", 2);
  for (const s of [-1, 1]) {
    const x = edge * s;
    line(x, -length - 870, x, -length, "#687561", 3);
    box(x - 4, -length, 8, length, "#805631");
    box(x - 3, -length, 4, length, "#cca569");
    box(x - 3, -length, 1.2, length, "#fce3a1");
    for (let y2 = -length + 70; y2 < -34; y2 += 165) {
      box(x - 7, y2, 14, 34, "#181a13", 3);
      box(x - 7, y2, 14, 29, "#b48249", 3);
      box(x - 6, y2 + 1, 12, 6, "#e7be78", 3);
      screw(x, y2 + 14, 4);
    }
  }
  const y = -length;
  box(-92, y - 48, 184, 87, "#0b1210", 17);
  box(-92, y - 55, 184, 80, "#7d9680", 16);
  box(-91, y - 51, 182, 75, "#354f46", 15);
  box(-89, y - 27, 178, 50, "#213933", 15);
  box(-80, y - 24, 160, 38, "#101713", 9);
  box(-72, y - 18, 144, 24, "#966437", 5);
  box(-71, y - 16, 142, 8, "#f4ca88", 5);
  box(-65, y - 3, 130, 7, "#0e1310", 2);
  for (const s of [-1, 1]) screw(s * 76, y - 38);
  if (relay) {
    disc(0, y - 39, 19, "#111e18");
    disc(0, y - 39, 15, "#ffac44");
    disc(-4, y - 44, 6, "#fff8bf");
  } else for (let i = -4; i <= 4; i++) line(i * 8 - 3, y - 33, i * 8 + 3, y - 45, "#111810", 3);
  box(-78, -18, 156, 60, "#0b1211", 14);
  box(-78, -22, 156, 55, "#b9975d", 14);
  box(-77, -21, 154, 53, "#384e44", 14);
  box(-76, -13, 152, 44, "#263a31", 13);
  box(-49, -5, 98, 19, "#0a1412", 5);
  box(-44, 0, 88, 9, "#c8ae72", 2);
  screw(-65, 5);
  screw(65, 5);
  return parts;
}
function bench(w, h, pad2, overflow) {
  const { parts, box, disc, line, screw } = drawing();
  const a = 0.34 * w, b = 0.086 * h;
  box(9 - a, 16 - b, 2 * a, 2 * b + 14, "#070a0999", 24);
  box(-a, 18 - b, 2 * a, 2 * b, "#351f13", 24);
  box(-a, 12 - b, 2 * a, 2 * b, "#80502f", 20);
  box(-a, -b, 2 * a, 2 * b, "#bc7745", 19);
  for (let i = 1; i < 65; i++) {
    const y2 = -b + 12 + i * (2 * b - 24) / 65;
    const x2 = i * 317 % 541 / 541 * (2 * a - 128) - a + 11;
    line(x2, y2, x2 + 32 + i * 41 % 82, y2 + 1, "#60311955", i % 3 + 0.5);
  }
  box(12 - a, 12 - b, 2 * a - 24, 2 * b - 24, "#5f311c", 12, 2);
  box(15 - a, 15 - b, 2 * a - 30, 2 * b - 30, "#d9a765", 12, 1.6);
  for (const s of [-1, 1]) for (const t of [-1, 1]) screw(s * (a - 24), t * (b - 24), 6);
  box(-0.27 * w, 24 - b, 0.54 * w, 2 * b - 48, "#142d29", 13);
  box(7 - 0.27 * w, 31 - b, 0.54 * w - 14, 2 * b - 62, "#cba564", 9, 1.5);
  box(11 - 0.27 * w, 35 - b, 0.54 * w - 22, 2 * b - 70, "#243d35", 9);
  const tray = (overflow ? 0.12 : 0.17) * w;
  box(tray - 75, -93 - 0.01 * h, 150, 184, "#533822", 7);
  box(tray - 69, -86 - 0.01 * h, 138, 167, "#dab96c", 4, 1.7);
  const [x, y] = pad2;
  disc(x, y, 67, "#281c10");
  disc(x, y, 65, "#d6a763");
  disc(x, y, 58, "#1a211e");
  disc(x, y, 49, "#786951", 1.5);
  line(x - 52, y, x + 52, y, "#a38e5d", 1);
  line(x, y - 52, x, y + 52, "#a38e5d", 1);
  const ink2 = -0.15 * w;
  box(ink2 - 53, -68, 106, 149, "#121616", 13);
  box(ink2 - 51, -73, 102, 112, "#785833", 13);
  box(ink2 - 43, -65, 86, 96, "#983323", 12);
  disc(ink2, -18, 32, "#6f281e", 3);
  box(ink2 - 42, 45, 84, 12, "#dbad6a", 4);
  box(ink2 - 21, 59, 42, 17, "#5c5944", 3);
  box(35 - a, -102, 16, 192, "#172321", 6);
  for (const y2 of [-88, -39, -31, 74]) box(34 - a, y2, 18, 4, "#c09956", 2);
  return parts;
}
function clerk(accent) {
  const { parts, box, oval, disc, path, line, screw } = drawing();
  box(-150, -55, 300, 247, "#241e17", 97);
  box(-145, -66, 285, 246, "#734128", 93);
  oval(0, 63, 146, 108, "#b57336");
  path([[-67, 2], [0, 156], [65, 4]], "#ebe3cb");
  path([[-20, 40], [22, 40], [10, 72], [23, 118], [0, 157], [-20, 119], [-9, 71]], accent);
  for (const s of [-1, 1]) path([[68 * s, -4], [95 * s, 38], [67 * s, 49], [81 * s, 66], [13 * s, 146]], "#85502c");
  path([[98, 52, 0, 0, 59, 65], [193, 5, -36, 112], [198, -132], [128, -133], [115, -12]], "#c68d49");
  line(138, -10, 141, -92, "#e0a55e", 4);
  hand(159, -125, { box, screw });
  oval(5, -26, 113, 119, "#38180955");
  for (const s of [-1, 1]) {
    oval(s * 86, -42, 21, 26, "#d98b57");
    oval(s * 90, -42, 9, 11, "#a54d2a");
  }
  box(-87, -156, 174, 207, "#3e2118", 78);
  box(-85, -154, 170, 203, "#e89b63", 77);
  box(-81, -150, 159, 180, "#f6b775", 72);
  path([
    [-85, -36, 0, 0, -30, -67],
    [-55, -165, -29, 4, 33, -43],
    [75, -143, -14, -32],
    [105, -144],
    [85, -114],
    [85, -42],
    [72, -52],
    [44, -110, 0, 0, -53, 30],
    [-59, -99],
    [-72, -63]
  ], "#271c1a");
  path([[-76, -123, 0, 0, 31, -60], [39, -157, -84, -26]], "#855239", 4);
  for (const s of [-1, 1]) {
    oval(s * 54, -15, 20, 10, "#ce532966");
    line(s * 23, -88, s * 58, -80, "#4e291c", 8);
    disc(s * 41, -45, 36, "#201c17");
    disc(s * 41, -45, 29, "#ffe3b9");
    path([[s * 41 - 24, -54, 0, 0, 4, -13], [s * 41 - 7, -70]], "#fffad7", 4);
  }
  line(-8, -49, 8, -49, "#211c18", 6);
  path([[-1, -42, 0, 0, -16, 26], [1, -20], [10, -23]], "#cd7146");
  path([[0, -8, 0, 0, -19, -16], [-38, 2, 19, -26, 20, 9], [0, 0, -18, 11, 15, 11], [39, 2, -13, -24]], "#36221b");
  oval(2, 18, 10, 6, "#562a21");
  return parts;
}
function hand(x, y, { box, screw }) {
  box(x - 27, y - 42, 54, 61, "#cc774c", 23);
  for (let i = 0; i < 4; i++) {
    const top = y - 48 - (i === 1 ? 6 : 0);
    box(x - 27 + i * 14, top, 14, 38, "#a75332", 7);
    box(x - 26 + i * 14, top + 1, 12, 30, "#ffba7a", 6);
  }
  box(x - 30, y - 4, 61, 28, "#ece2ca", 5);
  screw(x + 18, y + 11, 3);
}
function stamp2(accent) {
  const g = drawing();
  const { parts, oval, disc, box } = g;
  oval(10, 11, 70, 63, "#180f0766");
  disc(0, 0, 55, "#351511");
  disc(0, -3, 51, "#af4823");
  disc(0, 4, 53, "#fee397");
  disc(0, 10, 53, "#93572c");
  disc(0, 9, 49, "#ebbd74");
  disc(0, 10, 43, "#52321d");
  disc(0, 10, 36, "#271c19");
  box(-22, 0, 44, 61, "#af7540", 11);
  box(-14, 1, 16, 60, "#f7d696", 8);
  box(-28, 32, 56, 17, "#daaa61", 6);
  oval(0, 86, 35, 51, "#6a291b");
  oval(0, 78, 33, 44, accent);
  oval(0, 104, 45, 36, "#602718");
  oval(0, 101, 43, 34, accent);
  oval(-16, 87, 13, 6, "#fff4ccac");
  hand(-10, 153, g);
  return parts;
}
function trackKeys(rows) {
  return rows.filter((row, i) => !i || i === rows.length - 1 || row.slice(1).some((n, j) => Math.abs(2 * n - rows[i - 1][j + 1] - rows[i + 1][j + 1]) > 1e-7));
}
function motion(states, read) {
  const rows = states.map((s) => [s.f, ...read(s)]);
  if (rows.every((row) => row.every((n, i) => !i || n === rows[0][i]))) return [rows[0]];
  return trackKeys(rows);
}
function compile(plan2, { root } = {}) {
  if (!isDeepStrictEqual(JSON.parse(JSON.stringify(plan(plan2.scene))), JSON.parse(JSON.stringify(plan2))))
    throw new TypeError("Stale or altered scene plan");
  const { scene, direction, frames, lanes, hits } = plan2;
  if (scene.world != null) throw new TypeError("Unsupported scene.world in the 2D printshop. Use PCS.placeBuild and the place flight adapter.");
  root ??= "CR Studio \u2022 " + scene.id + " \u2022 " + plan2.hash.slice(0, 10);
  if (typeof root !== "string" || !root.trim() || root.length > 100 || /[\x00-\x1f]/.test(root))
    throw new TypeError("Expected an explicit, single-line root name");
  const { format: format2, style, shots, revision } = scene;
  const { width, height } = format2;
  const px = Math.min(width, height) / 1e3;
  const w = width / px, h = height / px;
  const stage = ([x, y]) => [x * w, y * h];
  const obj = Object.fromEntries(scene.objects.map((o) => [o.kind, o]));
  const [dx, dy] = stage(obj.desk.at);
  const [sx, sy] = stage(obj.stamp.at);
  const people = frames[0].operators;
  const human = people?.[0].scale ?? Math.min(1, h / 1450);
  const seat = people ? stage(people[0].at) : [dx - Math.max(0, w - h) * 0.14, dy + h * 0.198];
  const feedScale = Math.min(1, 5 / lanes.length);
  const hit = (verb) => hits.find((event) => event.verb === verb).f;
  const cut = hit("hold"), impact = hit("stamp"), reveal = hit("reveal");
  const work = frames.slice(0, cut);
  const layers = [], art = {}, camera = "studio/camera";
  const span2 = [0, cut];
  const layer = (id3, name2, design, at, scale = 1, options = {}) => {
    layers.push({ id: id3, name: name2, art: design, parent: camera, span: span2, position: [[0, ...at]], scale: [[0, 100 * scale]], ...options });
  };
  const warnings = [
    "2D vector set. Surface grain, gradients and blur are approximated.",
    "Word and sound markers only. No recorded dialogue or audio is attached."
  ];
  layer(camera, "Camera \u2022 track and pullback", null, [0, 0], 1, {
    parent: null,
    position: motion(work, (s) => [width * (0.5 - s.camera.at[0] * s.camera.zoom), height * (0.5 - s.camera.at[1] * s.camera.zoom)]),
    scale: motion(work, (s) => [100 * px * s.camera.zoom])
  });
  const floor = drawing();
  floor.box(-w, -h, w * 3, h * 3, style.ground);
  for (let i = 0; i < 6; i++) floor.oval(w * 0.36, h * 0.34, w * (1.21 - i * 0.16), h * (0.85 - i * 0.1), "#88c5ac12");
  for (const x of [30, w - 30]) {
    floor.line(x, -h, x, h * 2, "#cfbd7e33", 2);
    floor.line(x + 6, -h, x + 6, h * 2, "#141a14", 2);
    for (let y = 130; y < h; y += 426) floor.screw(x, y);
  }
  art.floor = floor.parts;
  layer("studio/floor", "Machinist\u2019s bench", "floor", [0, 0]);
  for (const [i, lane] of lanes.entries()) {
    const g = drawing();
    const points = lane.path.slice(2, -1).map(stage);
    for (const [width2, color] of [[33, "#080e0e"], [29, "#bc904f"], [24, "#1b231e"], [8, "#516459"]])
      g.path(points, color, width2 * feedScale);
    art["guide" + i] = g.parts;
    layer(lane.id + "/guide", "Brass lead " + (i + 1), "guide" + i, [0, 0]);
  }
  const length = (lanes[0].socket[1] - lanes[0].path[0][1]) * h / feedScale;
  art.rail = track(length, direction);
  for (const [i, lane] of lanes.entries()) layer(lane.id, "Rail " + (i + 1), "rail", stage(lane.socket), feedScale);
  const clerkId = obj.desk.id + "/clerk";
  const show = work.filter((s) => s.reveal > 0);
  const clerkMotion = { span: [show[0].f, cut], opacity: motion(show, (s) => [Math.min(100, 200 * s.reveal)]) };
  art.clerk = clerk(style.accent);
  const eyes = drawing();
  for (const x of [-41, 41]) {
    eyes.oval(x, -5, 8, 14, "#1c1916");
    eyes.disc(x - 2, -9, 2, "#fff9df");
  }
  art.eyes = eyes.parts;
  for (const person of people ?? [{ id: clerkId }]) {
    const at = person.at ? stage(person.at) : seat;
    layer(person.id, "The approving clerk", "clerk", at, human, clerkMotion);
    layer(person.id + "/eyes", "A glance and blink", "eyes", at, human, {
      ...clerkMotion,
      position: motion(show, (s) => {
        const age = s.f - reveal;
        const unit3 = (n) => Math.min(1, Math.max(0, n));
        const glance = unit3((age - 8) / 8) - unit3((age - 42) / 9);
        return [at[0] + 6 * glance * human, at[1] - (45 + 3 * glance) * human];
      }),
      scale: motion(show, (s) => [100 * human, 100 * human * Math.max(0.08, Math.min(1, Math.abs(s.f - reveal - 37) / 3))])
    });
  }
  art.desk = bench(w, h, [sx - dx, sy - dy], direction === "overflow");
  layer(obj.desk.id, "Oak, leather and ink", "desk", [dx, dy]);
  art.form = form(style, true, false);
  art.stock = form(style, false, direction === "overflow");
  const hero = frames[0].pages[0].id;
  const pages = /* @__PURE__ */ new Map();
  for (const frame2 of work) for (const page2 of frame2.pages) {
    if (!pages.has(page2.id)) pages.set(page2.id, []);
    pages.get(page2.id).push({ f: frame2.f, ...page2 });
  }
  for (const page2 of work.at(-1).pages.slice().reverse()) {
    const samples = pages.get(page2.id);
    const keys = {
      span: [samples[0].f, cut],
      position: motion(samples, (p) => stage(p.at)),
      scale: motion(samples, (p) => [p.scale * 100]),
      rotation: motion(samples, (p) => [p.angle])
    };
    const isHero = page2.id === hero;
    layer(page2.id, isHero ? "01 \u2022 Folded request" : "Waiting \u2022 " + page2.id, isHero ? "form" : "stock", [0, 0], 1, keys);
    if (isHero) {
      const ink2 = drawing();
      impression(ink2, 0.39, style.accent);
      art.approval = ink2.parts;
      layer(page2.id + "/mark", "One approval", "approval", [0, 0], 1, { ...keys, span: [impact, cut] });
    }
  }
  const bar = drawing();
  bar.box(-74, 70, 148, 21, "#0e1311aa", 6);
  bar.box(-73, 70, 146, 15, style.accent, 5);
  bar.box(-71, 70, 142, 3, "#ffeec990", 3);
  bar.screw(-64, 77, 4.5);
  bar.screw(64, 77, 4.5);
  art.barrier = bar.parts;
  for (const [i, lane] of lanes.entries())
    layer(lane.id + "/barrier", "Stop " + (i + 1), "barrier", stage(lane.socket), feedScale, { span: [impact, cut] });
  const pressing = work.filter((s) => s.stamp.visible);
  if (scene.motion) {
    const scatter2 = drawing();
    scatter2.box(-6, -2.5, 12, 5, "#efbe69", 1);
    scatter2.box(-6, -2.5, 12, 1.5, "#ffecb5", 1);
    art.fleck = scatter2.parts;
    for (const fleck of frames[impact].flecks) {
      const samples = work.flatMap((frame2) => {
        const pose = frame2.flecks.find((p) => p.id === fleck.id);
        return pose ? [{ f: frame2.f, ...pose }] : [];
      });
      layer(fleck.id, "Loose brass shaving", "fleck", [0, 0], 1, {
        span: [impact, samples.at(-1).f + 1],
        position: motion(samples, (p) => stage(p.at)),
        rotation: motion(samples, (p) => [p.angle]),
        scale: motion(samples, (p) => [100 * p.scale])
      });
    }
  }
  const handSpan = [pressing[0].f, cut];
  const shoulder = [seat[0] - 111 * human, seat[1] + 22 * human];
  const grip = (s) => [w * s.stamp.at[0] - 10 * human, h * s.stamp.at[1] + 153 * human];
  const sleeve = drawing();
  sleeve.line(0, 0, 0, 100, "#462516", 73 * human);
  sleeve.line(0, 0, 0, 100, "#ac6f38", 68 * human);
  sleeve.line(-10 * human, 5, -10 * human, 98, "#e2a153", 4 * human);
  art.sleeve = sleeve.parts;
  const delta = (s) => grip(s).map((v, i) => v - shoulder[i]);
  layer(obj.desk.id + "/arm", "Reaching sleeve", "sleeve", shoulder, 1, {
    span: handSpan,
    scale: motion(pressing, (s) => [100, Math.hypot(...delta(s))]),
    rotation: motion(pressing, (s) => [Math.atan2(-delta(s)[0], delta(s)[1]) * 180 / Math.PI])
  });
  art.seal = stamp2(style.accent);
  layer(obj.stamp.id, "Seal \u2022 impact and return", "seal", [0, 0], human, {
    span: handSpan,
    position: motion(pressing, (s) => stage(s.stamp.at))
  });
  const tag = drawing();
  tag.box(-w, -h, 2 * w, 2 * h, style.paper);
  impression(tag, 3.02, style.accent);
  art.tag = tag.parts;
  const last = { parent: null, span: [cut, format2.frames], locked: true };
  layer(obj.imprint.id, "Locked \u2022 same imprint", "tag", [width / 2, height / 2], px, last);
  if (scene.plate != null || scene.plates?.length) {
    warnings.push("Missing plate. A blockout label is visible in the comp.");
    layer(
      "studio/blockout",
      "BLOCKOUT - MISSING PLATE",
      null,
      [width * 0.05, height * 0.12],
      1,
      { parent: null, text: "BLOCKOUT - MISSING PLATE", span: [0, format2.frames] }
    );
  }
  const markers = /* @__PURE__ */ new Map();
  function note(f, text) {
    if (!markers.has(f)) markers.set(f, []);
    markers.get(f).push(text);
  }
  for (const shot of shots) note(shot.span[0], "Shot " + shot.id);
  for (const word of scene.words) note(word.f, word.text);
  for (const event of hits) note(event.f, event.id + (event.cue ? " / " + event.cue : ""));
  const marks = [...markers].sort(([a], [b]) => a - b).map(([f, terms]) => ({ f, label: terms.join(" + ") }));
  const landmarks2 = [];
  function point(f, id3, at) {
    if (f < 0 || f >= format2.frames) return;
    const camera2 = frames[f].camera;
    const xy = at.map((n, i) => (0.5 + (n - camera2.at[i]) * camera2.zoom) * (i ? height : width));
    landmarks2.push({ f, id: id3, xy });
  }
  for (const f of [
    0,
    hit("feed"),
    Math.round(impact * 0.54),
    Math.round(impact * 0.714),
    shots[0].span[1] - 1,
    impact,
    hit("stack") - 1,
    hit("stack") + 30,
    shots[2].span[0],
    Math.floor((shots[2].span[0] + reveal) / 2),
    reveal,
    cut - 1
  ]) {
    const p = frames[f]?.pages.find((p2) => p2.id === hero);
    if (p) point(f, hero, p.at);
  }
  for (const f of [impact, hit("stack") - 1, reveal]) point(f, obj.stamp.id, frames[f].stamp.at);
  for (const lane of lanes) point(reveal, lane.id, lane.socket);
  point(reveal, obj.desk.id, obj.desk.at);
  if (people) for (const person of people) point(reveal, person.id, person.at);
  else point(reveal, clerkId, [seat[0] / w, seat[1] / h]);
  for (const f of [cut, format2.frames - 1]) point(f, obj.imprint.id, obj.imprint.at);
  const graph = clean({
    schema: 1,
    root,
    sceneHash: plan2.sceneHash,
    planHash: plan2.hash,
    revision,
    format: format2,
    direction,
    art,
    layers,
    shots,
    markers: marks,
    hits,
    landmarks: landmarks2,
    warnings
  });
  return { ...graph, hash: digest2(graph) };
}

// ../studio/diff.mjs
import { createHash as createHash5 } from "node:crypto";
import { isDeepStrictEqual as equal } from "node:util";
var hash2 = (value) => createHash5("sha256").update(JSON.stringify(value)).digest("hex");
var sign = (patch) => ({ ...patch, hash: hash2(patch) });
var index = (rows) => new Map(rows.map((row) => [row.id, row]));
var transform = ["position", "rotation", "scale", "opacity", "anchor"];
var idFields = ["project", "root", "rootId", "compId", "revision", "hash", "sceneHash", "planHash", "format"];
var proof = (o) => hash2([o.project, o.rootId, o.compId, o.hash, o.format, o.layers, o.markers]);
function reached(observed, proposed, field) {
  const now = observed?.values;
  return Array.isArray(now) && now.length === proposed.length && proposed.every((row, i) => {
    const want = field === "scale" && row.length === 2 ? [...row, row[1]] : row;
    return want.every((n, j) => Math.abs(n - now[i]?.[j]) <= 3e-4);
  });
}
function dependants(layers, changed) {
  const affected = new Set(changed);
  for (const layer of layers) if (affected.has(layer.parent)) affected.add(layer.id);
  return [...affected];
}
function diff(receipt, observed, proposal) {
  if (!Array.isArray(receipt?.scene?.objects) || !receipt.root || !Array.isArray(receipt.layers) || !observed || typeof observed !== "object")
    throw new TypeError("Provide the detailed native receipt with its source scene and a fresh inspection.");
  if (!Number.isSafeInteger(proposal?.base) || !Array.isArray(proposal.ops) || proposal.ops.length !== 1)
    throw new TypeError("Expected a base revision and one lane count operation.");
  const op = proposal.ops[0];
  if (!op || typeof op.id !== "string" || op.field !== "count" || !Number.isSafeInteger(op.from) || !Number.isSafeInteger(op.to) || op.from < 1 || op.to <= op.from)
    throw new TypeError("Only a lane count increase is supported.");
  const { root, scene } = receipt;
  const conflicts = [], preserved = [], updated = [], added = [];
  const conflict2 = (id3, field, reason, resolution = "Keep this edit and build a separate version, or restore this field and inspect again.") => conflicts.push({ id: id3, field, reason, resolution });
  const out = { schema: 1, kind: "patch", root, base: proposal.base, proposal, conflicts, preserved, updated, added };
  const refuse2 = () => sign({ ...out, ok: false, status: "conflict", touched: [] });
  const stale = "Inspect the intended saved project and plan from its verified revision.";
  if (!receipt.ok || !observed.ok) conflict2(root, "inspection", [...receipt.conflicts || [], ...observed.conflicts || []].join(", ") || "Unresolved inspection", stale);
  if (!Array.isArray(observed.layers) || !observed.proof || !receipt.proof)
    conflict2(root, "proof", "Detailed inspection required before and after the artist edit.", stale);
  for (const field of idFields) if (!equal(receipt[field], observed[field]))
    conflict2(root, field, "The inspection does not match the receipt.", stale);
  const source = scene.objects.find((o) => o.id === op.id && o.kind === "lanes");
  if (!source || source.count !== op.from || proposal.base !== scene.revision || proposal.base !== receipt.revision)
    conflict2(op.id, "base", "Stale revision or lane count.", stale);
  if (conflicts.length) return refuse2();
  const prior = compile(plan(scene), { root });
  if (prior.hash !== receipt.hash || prior.planHash !== receipt.planHash || prior.sceneHash !== receipt.sceneHash) {
    conflict2(root, "hash", "The applied graph does not match its scene or compiler.", stale);
    return refuse2();
  }
  const revised = structuredClone(scene);
  revised.revision++;
  revised.objects.find((o) => o.id === source.id).count = op.to;
  const next = plan(revised);
  const graph = compile(next, { root });
  const before = index(receipt.layers), current = index(observed.layers), target = index(graph.layers);
  const managed = index(prior.layers);
  for (const record3 of [receipt, observed]) if (record3.proof !== proof(record3))
    conflict2(root, "proof", "A saved native observation was altered or is incomplete.", stale);
  const protectedShots = scene.locks.map((lock) => ({ ...lock, span: scene.shots.find((s) => s.id === lock.shot).span }));
  for (const rows of [receipt.layers, observed.layers]) {
    const tags = /* @__PURE__ */ new Set(), native = /* @__PURE__ */ new Set();
    for (const layer of rows) {
      if (layer.id && (tags.has(layer.id) || !managed.has(layer.id))) conflict2(layer.id, "id", "Duplicate or unknown owned tag.", stale);
      if (!Number.isSafeInteger(layer.layerId) || native.has(layer.layerId)) conflict2(layer.id, "layerId", "Invalid native layer identity.", stale);
      native.add(layer.layerId);
      if (layer.id) tags.add(layer.id);
    }
  }
  for (const layer of prior.layers) {
    const { id: id3 } = layer;
    const base = before.get(id3), now = current.get(id3), desired = target.get(id3);
    if (!base || !now || base.layerId !== now.layerId || base.tagHash !== now.tagHash) {
      conflict2(id3, "layerId", "Owned layer missing, copied or retagged.", stale);
      continue;
    }
    if (!base.fields || !now.fields || !Array.isArray(now.expressions)) {
      conflict2(id3, "fields", "Incomplete native property inspection.", stale);
      continue;
    }
    if (now.expressions.length) conflict2(id3, "expression", "Expression on " + now.expressions.join(", ") + ".");
    if (now.effects) conflict2(id3, "effects", "Unexpected effect on a managed layer.");
    if (base.parentId !== now.parentId) conflict2(id3, "parentId", "The parent relationship changed.");
    const fields2 = [];
    for (const field of [...transform, "art", "span", "name", "enabled"]) {
      const a = base.fields[field] ?? base[field], b = now.fields[field] ?? now[field];
      if (a === void 0 || b === void 0) {
        conflict2(id3, field, "Incomplete field observation.", stale);
        continue;
      }
      const artist = !equal(a, b);
      const changed = field === "art" ? !equal(prior.art[layer.art], graph.art[desired.art]) : !equal(layer[field], desired[field]);
      if (field === "art" && (changed || layer.locked) && ![a, b].every((value) => typeof value === "string" && /^[a-f0-9]{64}$/.test(value))) {
        conflict2(id3, field, "The affected native artwork was not measured.", stale);
        continue;
      }
      if (field === "art" && !changed && !layer.locked && b === "untouched") continue;
      if (artist && layer.locked) conflict2(id3, field, "The locked image changed.", stale);
      if (!changed) {
        if (artist) preserved.push({ id: id3, field });
        continue;
      }
      if (artist) {
        if (field === "span" ? equal(b, desired.span) : field !== "art" && reached(b, desired[field], field))
          preserved.push({ id: id3, field });
        else conflict2(id3, field, "The artist and the proposal change the same field.");
        continue;
      }
      fields2.push(field);
    }
    if (layer.locked && !now.locked) conflict2(id3, "locked", "Protected layer was unlocked.", stale);
    if (!fields2.length) continue;
    if (now.locked) conflict2(id3, "locked", "The patch would change a locked layer.");
    for (const lock of protectedShots) if (lock.protect.includes("picture") && desired.span[0] < lock.span[1] && desired.span[1] > lock.span[0]) conflict2(id3, "picture", "Would change locked shot " + lock.shot + ".");
    updated.push({ id: id3, layerId: now.layerId, fields: fields2 });
  }
  for (const layer of graph.layers) if (!managed.has(layer.id)) added.push(layer.id);
  if (conflicts.length) return refuse2();
  const touched = [...updated.map((u) => u.id), ...added];
  const launch = graph.hits.find((hit) => hit.verb === "feed");
  const warnings = ["The lane count changed from " + op.from + " to " + op.to + ". Review the original word marker at frame " + launch.f + ", captions and recorded voice before delivery. They are preserved."];
  return sign({
    ...out,
    ok: true,
    status: "ready",
    revision: revised.revision,
    scene: revised,
    graph,
    warnings,
    expected: { project: observed.project, rootId: observed.rootId, compId: observed.compId, hash: observed.hash, proof: observed.proof },
    created: next.lanes.slice(source.count).map((l) => l.id),
    touched,
    affected: dependants(graph.layers, touched),
    protected: protectedShots
  });
}

// ../studio/sound.mjs
import { createHash as createHash6 } from "node:crypto";

// ../studio/cues.mjs
var record2 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
function contactFrames(plan2, event) {
  const { hit, span: [, end] } = event;
  const contacts = /* @__PURE__ */ new Set([hit]);
  if (plan2.contacts) {
    for (const c of plan2.contacts) if (c.event === event.id) contacts.add(c.f);
    return [...contacts].sort((a, b) => a - b);
  }
  if (event.verb === "feed") {
    const turns = Math.min(10, plan2.lanes.length * 2);
    for (let i = 1; i < turns; i++) {
      const f = hit + Math.round((end - hit) * 0.93 * (1 - (1 - i / turns) ** 1.55));
      if (f < end) contacts.add(f);
    }
  } else if (event.verb === "stack") {
    const atRest = new Map(plan2.frames[end - 1].pages.filter((p) => !p.stamped).map((p) => [p.id, p.at]));
    for (let f = hit; f < end; f++) {
      for (const p of plan2.frames[f].pages) {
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
function cues(plan2, edits = {}) {
  if (!record2(edits)) throw new TypeError("Sound edits must be keyed by hit ID.");
  const { format: format2, events } = plan2.scene;
  const { frames, rate: [num, den], audioHz } = format2;
  const sampleAt = (frame2) => Math.round(frame2 * den * audioHz / num);
  const total = sampleAt(frames);
  if (audioHz < 8e3 || audioHz > 192e3 || total < 1 || total > 8388608) {
    throw new TypeError("Sound needs 8\u2013192 kHz and at most 8,388,608 samples per channel.");
  }
  const result = [];
  for (const hit of plan2.hits) {
    const material = plan2.materials?.lanes === "metal" && ["feed", "stack"].includes(hit.verb) ? "metal" : hit.cue ?? (hit.verb === "feed" ? "paper" : void 0);
    if (!material) continue;
    const event = events.find((e) => e.id === hit.id);
    if (!event || event.hit !== hit.f || hit.sample !== sampleAt(hit.f) || !["paper", "wood", "metal"].includes(material)) {
      throw new TypeError("Unsupported or stale sound hit " + hit.id + ".");
    }
    const edit = Object.hasOwn(edits, hit.id) ? edits[hit.id] : {};
    if (!record2(edit) || Object.keys(edit).some((k) => !["gainDb", "offsetFrames", "muted"].includes(k))) {
      throw new TypeError("Invalid sound edit for " + hit.id + ". Use gainDb, offsetFrames or muted.");
    }
    const { offsetFrames = 0, gainDb = 0, muted = false } = edit;
    if (plan2.contacts && offsetFrames < 0) throw new TypeError("Contact sounds cannot precede the collision.");
    if (!Number.isSafeInteger(offsetFrames) || !Number.isFinite(gainDb) || gainDb < -90 || gainDb > 12 || typeof muted !== "boolean") {
      throw new TypeError("Invalid edit for " + hit.id + ". Use integer frames, \u221290 to +12 dB and a boolean mute.");
    }
    const contacts = contactFrames(plan2, event).map((f) => {
      const frame2 = f + offsetFrames;
      if (frame2 < 0 || frame2 >= frames || sampleAt(frame2) >= total) {
        throw new TypeError("Sound edit for " + hit.id + " moves a contact outside the cut.");
      }
      return { frame: frame2, sample: sampleAt(frame2) };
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
  for (const id3 of Object.keys(edits)) {
    if (!result.some((cue) => cue.id === id3)) throw new TypeError("Unknown sound cue " + id3 + ".");
  }
  return result;
}

// ../studio/foley.mjs
var tau = 2 * Math.PI;
function random(name2) {
  let state = 2166136261;
  for (const c of name2) state = Math.imul(state ^ c.charCodeAt(0), 16777619);
  return () => {
    state = Math.imul(1664525, state) + 1013904223 >>> 0;
    return state / 4294967296;
  };
}
function band(hz2, low, high) {
  let a = 0, b = 0;
  const smooth2 = 1 - Math.exp(-tau * high / hz2);
  const reject2 = 1 - Math.exp(-tau * low / hz2);
  return (x) => {
    a += smooth2 * (x - a);
    b += reject2 * (a - b);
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
    const body2 = 0.82 * Math.sin(tau * (113 * t + 0.79 * (1 - Math.exp(-93 * t)))) * Math.exp(-24 * t);
    const grain = 0.51 * Math.sin(tau * 288 * t + 0.8) * Math.exp(-31 * t) + 0.47 * Math.sin(tau * 473 * t) * Math.exp(-51 * t) + 0.29 * Math.sin(tau * 914 * t + 1.7) * Math.exp(-66 * t) + 0.15 * Math.sin(tau * 2146 * t) * Math.exp(-107 * t);
    buffer[i] = strike + body2 + grain;
  }
}
function paper(buffer, hz2, rng, feed2) {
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
    const snap = (feed2 ? 0.28 : 0.56) * Math.sin(tau * slap * t + 0.4) * Math.exp(-89 * t);
    buffer[i] = snap + edge(rng() * 2 - 1) * flick + brush(rng() * 2 - 1) * slip;
  }
}
function foley(cue, index2, hz2) {
  const heavy = cue.material === "wood";
  const feed2 = cue.verb === "feed";
  const rng = random(cue.id + "/" + index2);
  const source = new Float32Array(Math.round(hz2 * (heavy ? 0.34 : 0.213)));
  if (cue.material === "metal") {
    for (let i = 0; i < source.length; i++) {
      const t = i / hz2;
      source[i] = (rng() - 0.5) * Math.exp(-410 * t) + Math.sin(tau * 479 * t + 0.1) * Math.exp(-32 * t) + 0.57 * Math.sin(tau * 1527 * t + 0.3) * Math.exp(-24 * t);
    }
  } else if (heavy) wood(source, hz2, rng);
  else paper(source, hz2, rng, feed2);
  const target = heavy ? 0.45 : (feed2 ? 0.097 : 0.15) * (0.83 + 0.23 * rng());
  for (const [delay, gain] of [[0.011, 0.088], [0.023, 0.051], [0.047, 0.025]]) {
    const samples = Math.round(hz2 * delay);
    for (let i = source.length - 1; i >= samples; i--) source[i] += source[i - samples] * gain;
  }
  let peak = 0;
  for (const x of source) peak = Math.max(peak, Math.abs(x));
  const factor = 32767 * target * 10 ** (cue.gainDb / 20) / peak;
  return Int32Array.from(source, (value, i) => Math.round(value * factor * Math.min(1, (source.length - i - 1) / (hz2 * 7e-3))));
}

// ../studio/sound.mjs
var digest3 = (bytes) => createHash6("sha256").update(bytes).digest("hex");
function verifyPeak(track2, name2) {
  let peak = 0;
  for (const value of track2) {
    if (value < -32768 || value > 32767) {
      throw new TypeError(name2 + " would clip. Lower the cue gain or supply a quieter dialogue track.");
    }
    peak = Math.max(peak, Math.abs(value));
  }
  return peak / 32768;
}
function sound(plan2, { dialogue: dialogue2, edits, mute = false } = {}) {
  if (typeof mute !== "boolean") throw new TypeError("Expected a boolean master mute.");
  const schedule = cues(plan2, edits);
  const { frames, rate, audioHz } = plan2.scene.format;
  const samples = Math.round(frames * rate[1] * audioHz / rate[0]);
  const input = dialogue2 === void 0 ? null : readPcm16(dialogue2, audioHz, samples);
  const channels = input?.channels ?? 1;
  const files = {};
  const stems = {};
  const tracks = { paper: new Int32Array(samples), wood: new Int32Array(samples) };
  if (schedule.some((cue) => cue.material === "metal")) tracks.metal = new Int32Array(samples);
  function expand(mono) {
    return channels === 1 ? mono : Int32Array.from({ length: mono.length * 2 }, (_, i) => mono[i >> 1]);
  }
  for (const [position, cue] of schedule.entries()) {
    const track2 = tracks[cue.material];
    const waves = cue.contacts.map((contact, index2) => {
      const wave = foley(cue, index2, audioHz);
      contact.samples = Math.min(wave.length, samples - contact.sample);
      contact.tailTrimmed = contact.samples !== wave.length;
      return wave;
    });
    const last = cue.contacts.at(-1);
    const clip = new Int32Array(last.sample + last.samples - cue.sample);
    if (!mute && !cue.muted) {
      for (const [index2, contact] of cue.contacts.entries()) {
        const start = contact.sample - cue.sample;
        for (let i = 0; i < contact.samples; i++) clip[start + i] += waves[index2][i];
      }
    }
    for (let i = 0; i < clip.length; i++) track2[cue.sample + i] += clip[i];
    const name2 = "cue-" + String(position + 1).padStart(2, "0");
    Object.assign(cue, save(name2, expand(clip)), { samples: clip.length });
  }
  const mix2 = new Int32Array(samples * channels);
  function save(name2, pcm) {
    const peak = verifyPeak(pcm, name2);
    const file = name2 + ".wav";
    files[file] = writePcm16(pcm, audioHz, channels);
    return { file, peak, sha256: digest3(files[file]) };
  }
  if (input && !mute) {
    for (let i = 0; i < mix2.length; i++) mix2[i] = input.pcm.readInt16LE(i * 2);
  }
  stems.dialogue = save("dialogue", mix2);
  for (const [name2, mono] of Object.entries(tracks)) {
    const stem = expand(mono);
    stems[name2] = save(name2, stem);
    for (let i = 0; i < mix2.length; i++) mix2[i] += stem[i];
  }
  const master = save("mix", mix2);
  const active = schedule.filter((cue) => !mute && !cue.muted).sort((a, b) => a.sample - b.sample);
  const markers = active.map((cue) => ({ frame: cue.frame, label: cue.id }));
  const syncEvents = active.map((cue) => ({ name: cue.id, time: cue.sample / audioHz }));
  files["markers.json"] = Buffer.from(JSON.stringify(markers, null, 2) + "\n");
  const manifest = {
    schema: 1,
    scene: plan2.scene.id,
    revision: plan2.scene.revision,
    planHash: plan2.hash,
    rate,
    frames,
    audioHz,
    samples,
    channels,
    pcmBits: 16,
    mute,
    dialogue: input ? { sha256: digest3(dialogue2) } : null,
    source: tracks.metal ? "Original synthesized metal and wood" : "Original synthesized paper and wood",
    cues: schedule,
    stems,
    master,
    markers,
    syncEvents
  };
  return { manifest, files };
}

// ../studio/taste.mjs
var validId = (x) => typeof x === "string" && /^[a-z0-9][a-z0-9._-]{0,95}$/i.test(x);
function ids(values) {
  return Array.isArray(values) && values.every(validId) && new Set(values).size === values.length;
}
function scoped(value) {
  return validId(value?.owner) && validId(value.project);
}
function overlaps(traits, tags) {
  return tags.some((tag) => traits.includes(tag));
}
function decisions(profile, scope) {
  if (profile === void 0) return [];
  if (profile?.schema !== 1 || !scoped(profile)) throw new TypeError("Expected a scoped schema 1 preference file.");
  if (profile.owner !== scope.owner || profile.project !== scope.project) return [];
  if (!Array.isArray(profile.decisions)) throw new TypeError("Expected a list of decisions.");
  for (const vote of profile.decisions) {
    if (!ids(vote?.comparison) || vote.comparison.length < (vote.pick === null ? 1 : 2) || !(vote.pick === null || vote.comparison.includes(vote.pick)) || typeof vote.reason !== "string" || !vote.reason.trim() || !Number.isFinite(vote.confidence) || vote.confidence <= 0 || vote.confidence > 1 || !ids(vote.prefer) || !ids(vote.avoid) || overlaps(vote.prefer, vote.avoid) || !(vote.prefer.length || vote.avoid.length) || vote.pick === null && vote.prefer.length) {
      throw new TypeError("A decision needs a comparison, pick or null, reason, confidence and explicit traits. A rejection can only record traits to avoid.");
    }
  }
  return profile.decisions;
}
function rank(treatments2, preferences, constraints) {
  if (!scoped(constraints)) throw new TypeError("Specify the current owner and project.");
  const { require: required = [], exclude = [] } = constraints;
  if (!ids(required) || !ids(exclude) || overlaps(required, exclude))
    throw new TypeError("Required and excluded traits must be distinct.");
  if (!Array.isArray(treatments2) || !treatments2.length || !ids(treatments2.map((t) => t?.id)))
    throw new TypeError("Expected treatments with distinct ids.");
  const votes = decisions(preferences, constraints);
  const ranking = [], excluded = [];
  for (const { id: id3, fit, traits } of treatments2) {
    if (!ids(traits) || !Number.isFinite(fit) || fit < 0 || fit > 100)
      throw new TypeError("Each treatment needs distinct traits and a brief fit from 0 to 100.");
    if (!required.every((tag) => traits.includes(tag)) || overlaps(traits, exclude)) {
      excluded.push(id3);
      continue;
    }
    let preference = 0;
    for (const vote of votes) {
      if (overlaps(traits, vote.avoid)) preference -= vote.confidence;
      else if (overlaps(traits, vote.prefer)) preference += vote.confidence;
    }
    ranking.push({ id: id3, fit, preference });
  }
  ranking.sort((a, b) => b.fit - a.fit || b.preference - a.preference);
  return { schema: 1, ranking, excluded };
}

// ../studio/board.mjs
import { createHash as createHash7 } from "node:crypto";
import { readFile, lstat, realpath } from "node:fs/promises";
import { join, extname } from "node:path";

// ../studio/review.mjs
var full = [0, 0, 1, 1];
var frame = (n) => Number.isSafeInteger(n) && n >= 0;
var span = (a) => Array.isArray(a) && a.length === 2 && a.every(frame) && a[0] < a[1];
var list = (a) => Array.isArray(a) ? a : [];
var inside = (f, [a, b]) => f >= a && f < b;
var need = (ok, reason) => {
  if (!ok) throw new TypeError(reason);
};
function region(rect) {
  need(Array.isArray(rect) && rect.length === 4 && rect.every((n) => Number.isFinite(n) && n >= 0 && n <= 1) && rect[2] > 0 && rect[3] > 0 && rect[0] + rect[2] <= 1 && rect[1] + rect[3] <= 1, "Expected a normalized picture region.");
  return rect;
}
function findings(plan2, checks) {
  const { frames, width, height, rate } = plan2?.format ?? {};
  need(plan2?.schema === 1 && frame(plan2.compId) && [width, height, frames].every((n) => frame(n) && n > 0) && Array.isArray(rate) && rate.length === 2 && rate.every((n) => frame(n) && n > 0) && checks?.schema === 1 && Array.isArray(checks.chunks), "Supply a schema 1 comp plan and ordered check chunks.");
  for (const key of ["reads", "hits", "holds"]) need(plan2[key] === void 0 || Array.isArray(plan2[key]), "Expected " + key + " list.");
  const holds = list(plan2.holds);
  need(
    holds.every((h) => span(h?.span) && h.span[1] <= frames && typeof h.reason === "string" && h.reason.trim()),
    "Holds need a valid span and reason."
  );
  const problems = [], unknown = [], observed = [], reads = [], coverage = [], cursors = [];
  function missing(scope, reason, range) {
    unknown.push({ scope, reason: reason || "Not measured", ...range ? { span: range } : {} });
  }
  function rectFor(box) {
    if (!box) return full;
    const { x = box.x0, y = box.y0, width: w = box.x1 - x, height: h = box.y1 - y } = box;
    if (![x, y, w, h].every(Number.isFinite)) return full;
    const a = Math.max(0, x / width), b = Math.max(0, y / height);
    const c = Math.min(1, (x + w) / width), d = Math.min(1, (y + h) / height);
    return c > a && d > b ? [a, b, c - a, d - b] : full;
  }
  function add(kind, range, detail, rect = full, status2 = "warning") {
    if (!span(range) || range[1] > frames) return missing(kind, "Missing or out-of-range finding location");
    const hold = kind === "frozen" && holds.find((h) => h.span[0] <= range[0] && h.span[1] >= range[1]);
    const row = { kind, span: range, rect: region(rect), detail: String(detail || kind), status: hold ? "intentional-hold" : status2 };
    if (hold) observed.push({ ...row, reason: hold.reason });
    else problems.push(row);
  }
  function point(kind, f, detail, box) {
    add(kind, [f, f + 1], detail, rectFor(box));
  }
  let expected = 0, terminal = false, covered = 0, structure, captions;
  let tintCount = 0;
  for (const [i, chunk] of checks.chunks.entries()) {
    const r = chunk?.result ?? chunk;
    const comp = r?.comp, from = r?.checked?.from?.frame, to = r?.checked?.to?.frame;
    need(
      chunk?.ok !== false && comp?.id === plan2.compId && comp.size?.[0] === width && comp.size?.[1] === height && Number.isFinite(comp.frameRate) && Math.abs(comp.frameRate - rate[0] / rate[1]) < 1e-4 && r.range?.from?.frame === 0 && r.range?.to?.frame === frames - 1,
      "Wrong composition, format or requested range in chunk " + i + "."
    );
    need(!terminal && frame(from) && frame(to) && from === expected && from <= to && to < frames && frame(r.step) && r.step > 0, "Missing, duplicate or out-of-order cursor at chunk " + i + ".");
    cursors.push(from);
    const n = to - from + 1, count = r.coverage?.framesMeasured;
    const complete = r.step === 1 && r.checked.frames === n && r.checked.captureFailures === 0 && r.coverage?.complete === true && count === n && r.coverage.framesAsked === n && r.captureQueue?.outstanding === 0;
    if (complete) covered += n;
    else missing("picture", "Skipped, sampled, outstanding or failed captures", [from, to + 1]);
    coverage.push({ span: [from, to + 1], step: r.step, measured: count ?? null, complete });
    if (r.tint?.checked === true) tintCount++;
    if (r.tint?.cast?.over) add("cast", [from, to + 1], "Cast over the measured portion");
    if (r.capture?.colorWarning) missing("color", r.capture.colorWarning, [from, to + 1]);
    if (!Array.isArray(r.flags) || !Array.isArray(r.stretches) || r.flagsOmitted || r.stretchesOmitted)
      missing("picture", "Native findings absent or truncated", [from, to + 1]);
    for (const flag of list(r.flags)) point(flag.kind, flag.frame, flag.reading, flag.box);
    for (const s of list(r.stretches)) add(s.kind, [s.from?.frame, s.to?.frame + 1], s.reading, rectFor(s.box));
    if (r.next === null) {
      terminal = true;
      structure = r.structure;
      captions = r.captions;
      expected = to + 1;
    } else if (r.next === void 0) {
      need(i === checks.chunks.length - 1, "Cannot continue through a missing cursor.");
      missing("cursor", "No terminal cursor");
      expected = to + 1;
    } else {
      expected = r.next.startFrame;
      need(frame(expected) && expected > to && expected < frames && expected === to + r.step, "Invalid continuation cursor.");
    }
  }
  const pictureComplete = terminal && covered === frames && expected === frames;
  if (!terminal || expected !== frames) missing("cursor", "No complete final page", expected < frames ? [expected, frames] : void 0);
  if (tintCount !== cursors.length || !terminal) missing("tint", "Ground comparison absent on one or more pages");
  if (!structure?.checked) missing("structure", structure?.reason);
  else {
    for (const key of ["missingFonts", "missingFootage", "expressionErrors", "offFrame"]) {
      const section = structure[key];
      if (!frame(section?.count) || section.truncated || section.omitted) missing(key, "Absent or truncated native inventory");
      if (key === "offFrame") {
        for (const f of list(section?.findings))
          add("offFrame", [f.from?.frame, f.to?.frame + 1], f.reading, rectFor(f.box));
        if (section?.count > list(section?.findings).length) missing("bounds", "Missing off-frame locations");
      } else if (section?.count > 0) add(key, [0, frames], section.count + " reported. Check the native inventory for scope.");
    }
    if (!structure.offFrame?.layersChecked) missing("bounds", "No top-level text bounds measured");
    for (const skip of list(structure.offFrame?.skipped)) missing("bounds", skip.reason || "Skipped layer bounds");
  }
  const reading = structure?.reading;
  if (!reading?.checked) missing("reading", reading?.reason);
  if (reading?.omitted || reading?.findingsOmitted) missing("reading", "Truncated reading evidence");
  for (const item of list(reading?.items))
    if (item.reason || !Number.isFinite(item.lineHeightPx)) missing("reading", item.layer + ": " + (item.reason ?? "no height"));
  for (const issue of list(reading?.findings)) point("small-type", issue.at?.frame, issue.reading);
  if (!captions?.checked || !captions.samples) missing("captions", captions?.reason ?? "No caption samples");
  if (captions?.omitted || captions?.captureError || captions?.readingsOmitted) missing("captions", "Incomplete native samples");
  for (const skip of [...list(captions?.skipped), ...list(captions?.notChecked)])
    missing("captions", skip.reason, frame(skip.frame) ? [skip.frame, skip.frame + 1] : void 0);
  for (const c of list(captions?.findings)) point("type-under-caption", c.at?.frame, c.layer + " over " + c.over, c.box);
  for (const c of list(captions?.tooSmall)) point("small-type", c.at?.frame, c.layer + " at " + c.lineHeightPx + " px", c.box);
  for (const r of list(plan2.reads)) {
    need(
      r.layer && r.rest && span(r.span) && span(r.visible) && r.span[1] <= frames && r.visible[1] <= frames && [r.masked, r.maskVerified].every((v) => v === void 0 || typeof v === "boolean"),
      "Supply the layer, nominal read and visible edit interval in master frames."
    );
    const a = Math.max(r.span[0], r.visible[0]), b = Math.min(r.span[1], r.visible[1]);
    const active = a < b ? [a, b] : null, target = active ? Math.floor((a + b) / 2) : null;
    const row = { layer: r.layer, via: r.via ?? null, span: r.span, visible: active, target, measured: false };
    reads.push(row);
    if (!active) {
      missing(r.layer, "No visible intersection", r.span);
      continue;
    }
    if (r.masked && r.maskVerified !== true) {
      missing(r.layer, "Mask visibility unverified", active);
      continue;
    }
    const items = list(reading?.items).filter((m) => m.layer === r.layer && (m.via ?? null) === (r.via ?? null) && m.rest === r.rest && m.at?.frame === target && Number.isFinite(m.lineHeightPx) && !m.reason);
    if (!reading?.checked || items.length !== 1 || !coverage.some((c) => c.complete && inside(target, c.span)))
      missing(r.layer, "No unique measured visible midpoint", active);
    else {
      row.measured = true;
      row.lineHeightPx = items[0].lineHeightPx;
    }
  }
  for (const hit of list(plan2.hits)) {
    need(hit.id && frame(hit.frame) && hit.frame < frames && frame(hit.tolerance ?? 0), "Bad planned contact.");
    const seen = list(checks.hits).filter((x) => x.id === hit.id);
    if (seen.length !== 1 || !frame(seen[0].frame) || seen[0].frame >= frames || !seen[0].evidence?.trim()) {
      missing(hit.id, "Missing or ambiguous contact observation", [hit.frame, hit.frame + 1]);
      continue;
    }
    const actual = seen[0].frame;
    if (Math.abs(actual - hit.frame) > (hit.tolerance ?? 0))
      add(
        "missed-hit",
        [Math.min(actual, hit.frame), Math.max(actual, hit.frame) + 1],
        hit.id + " expected " + hit.frame + " observed " + actual + " (" + seen[0].evidence + ")",
        hit.rect,
        "observed"
      );
  }
  problems.sort((a, b) => a.span[0] - b.span[0]);
  const chapters = problems.map((x) => ({ frame: x.span[0], rect: x.rect, title: ("F" + x.span[0] + " \xB7 " + x.kind + " \xB7 " + x.detail).slice(0, 280) }));
  return {
    schema: 1,
    compId: plan2.compId,
    format: plan2.format,
    pictureComplete,
    covered,
    coverage,
    cursors,
    nextStartFrame: !terminal && expected < frames ? expected : null,
    reads,
    unknown,
    observed,
    findings: problems,
    chapters
  };
}

// ../studio/board.mjs
var sha = (bytes) => createHash7("sha256").update(bytes).digest("hex");
var id = (s) => typeof s === "string" && /^[a-z0-9][a-z0-9._-]{0,95}$/i.test(s);
var label = (s) => typeof s === "string" && s.trim() && s.length <= 300;
var natural = (n) => Number.isSafeInteger(n) && n >= 0;
var invalid = (message) => {
  throw new TypeError(message);
};
function validateRequest(review, note) {
  if (review?.schema !== 1 || !Array.isArray(review.entries) || !/^[a-f0-9]{64}$/.test(review.hash) || note?.schema !== 1 || !["selection", "frame-note"].includes(note.kind))
    throw new TypeError("Expected a schema 1 selection or frame note.");
  if (note.board !== review.id || note.revision !== review.revision || note.hash !== review.hash)
    throw Object.assign(new TypeError("Stale revision or different board. Open the matching review."), { exitCode: 3 });
  const entry = review.entries.find((item) => item.id === note.choice);
  if (!entry || !Number.isSafeInteger(note.frame) || note.frame < entry.start || note.frame >= entry.start + entry.frames)
    throw new TypeError("Unknown choice or frame outside this cut.");
  const keys = ["schema", "kind", "board", "revision", "hash", "choice", "frame"];
  if (note.kind === "frame-note") {
    keys.push("object", "rect", "text");
    if (!entry.clip && !entry.still) throw new TypeError("Missing picture. Select another cut.");
    if (!entry.objects.includes(note.object)) throw new TypeError("Unknown object.");
    if (typeof note.text !== "string" || !note.text.trim() || note.text.length > 2e3)
      throw new TypeError("Write a note of 1 to 2000 characters.");
    const r = note.rect;
    if (!Array.isArray(r) || r.length !== 4 || !r.every((n) => Number.isFinite(n) && n >= 0 && n <= 1) || !r[2] || !r[3] || r[0] + r[2] > 1 || r[1] + r[3] > 1)
      throw new TypeError("Draw a rectangle inside the picture.");
  }
  if (Object.keys(note).length !== keys.length || !keys.every((key) => Object.hasOwn(note, key)))
    throw new TypeError("Unexpected request fields.");
  return note;
}
async function local(root, name2, suffix) {
  if (typeof name2 !== "string" || /[:\\\x00-\x1f]/.test(name2) || name2.split("/").some((p) => !p || p === "." || p === "..") || !suffix.includes(extname(name2).toLowerCase()))
    invalid("Expected a relative media file inside the owned root.");
  let file = root;
  try {
    for (const part of name2.split("/")) {
      file = join(file, part);
      const stat = await lstat(file);
      if (stat.isSymbolicLink()) invalid("Symlinks outside or inside the owned root are not allowed.");
      if (file === join(root, name2) && !stat.isFile()) invalid("Expected a regular file.");
    }
    if (await realpath(file) !== file) invalid("File outside the owned root.");
    return await readFile(file);
  } catch (e) {
    if (e.code === "ENOENT") return null;
    throw e;
  }
}
function movie(bytes, item, rate) {
  if (!bytes) return false;
  function boxes(buffer) {
    const result = [];
    for (let pos = 0; pos < buffer.length; ) {
      let size = buffer.readUInt32BE(pos);
      const type = buffer.toString("ascii", pos + 4, pos + 8);
      const head = size === 1 ? 16 : 8;
      if (size === 1) size = Number(buffer.readBigUInt64BE(pos + 8));
      if (size < head || size > buffer.length - pos || result.length > 4096) return [];
      result.push({ type, data: buffer.subarray(pos + head, pos + size) });
      pos += size;
    }
    return result;
  }
  const get = (list3, type) => list3.find((x) => x.type === type)?.data;
  try {
    const root = boxes(bytes);
    if (root[0]?.type !== "ftyp" || !get(root, "mdat")?.length) return false;
    const tracks = boxes(get(root, "moov")).filter((x) => x.type === "trak");
    let found = false;
    for (const track2 of tracks) {
      const media = boxes(get(boxes(track2.data), "mdia"));
      const info = boxes(get(media, "minf"));
      const refs = get(boxes(get(info, "dinf")), "dref");
      const urls = boxes(refs.subarray(8));
      if (!urls.length || urls.length !== refs.readUInt32BE(4) || urls.some((r) => r.type !== "url " || r.data.length !== 4 || r.data.readUInt32BE(0) !== 1)) return false;
      if (get(media, "hdlr").toString("ascii", 8, 12) !== "vide") continue;
      if (found) return false;
      found = true;
      const table = boxes(get(info, "stbl"));
      const codec = get(table, "stsd").toString("ascii", 12, 16);
      if (!["avc1", "avc3"].includes(codec)) return false;
      const frames = get(table, "stsz").readUInt32BE(8);
      if (!frames || frames > get(root, "mdat").length) return false;
      if (!item) continue;
      const timing = get(table, "stts"), mdhd = get(media, "mdhd");
      const scale = mdhd.readUInt32BE(mdhd[0] ? 20 : 12);
      if (frames !== item.frames || timing.readUInt32BE(4) !== 1 || timing.readUInt32BE(8) !== frames || timing.readUInt32BE(12) * rate[0] !== scale * rate[1])
        invalid("Clip frame count or constant rate disagrees with " + item.id + ".");
    }
    return found;
  } catch (error) {
    if (error.message?.startsWith("Clip frame count")) throw error;
  }
  return false;
}
function imageType(bytes) {
  if (bytes?.length > 20 && bytes.readUInt16BE(0) === 65496 && bytes.readUInt16BE(bytes.length - 2) === 65497) return "jpg";
  if (bytes?.length > 32 && bytes.toString("hex", 0, 8) === "89504e470d0a1a0a" && bytes.toString("ascii", 12, 16) === "IHDR" && bytes.toString("ascii", bytes.length - 8, bytes.length - 4) === "IEND") return "png";
}
async function reviewBoard(input, { root, catalog, libraryRoot, proofRoot, pins } = {}) {
  if (input?.schema !== 1 || !id(input.id) || !natural(input.revision) || !input.revision || !Array.isArray(input.rate) || input.rate.length !== 2 || !input.rate.every((n) => natural(n) && n > 0 && n <= 1e7) || !Array.isArray(input.directions) || !input.directions.length || !Array.isArray(input.variants ?? []) || !root)
    invalid("Supply an owned root, board id, positive revision, rational rate and directions.");
  root = await realpath(root);
  const files = {}, entries = [], shelf = [], stored = /* @__PURE__ */ new Map();
  function keep(bytes, ext) {
    const hash6 = sha(bytes);
    if (!stored.has(hash6)) {
      const name2 = "media-" + stored.size + "." + ext;
      files[name2] = bytes;
      stored.set(hash6, name2);
    }
    return stored.get(hash6);
  }
  for (const group of ["directions", "variants"]) for (const item of input[group] ?? []) {
    const { title, objects, frames, start = 0, chapters = [], label: caption = "Preview" } = item ?? {};
    if (!id(item?.id) || entries.some((e) => e.id === item.id) || !label(title) || !label(caption) || !natural(frames) || !frames || !natural(start) || !natural(start + frames) || !Array.isArray(objects) || !objects.length || new Set(objects).size !== objects.length || !objects.every((o) => typeof o === "string" && o.split("/").every(id) && o.length <= 180) || !Array.isArray(chapters) || !chapters.every((c) => label(c?.title) && natural(c.frame) && c.frame < frames))
      invalid("Each cut needs a unique id, title, valid frames, object IDs and valid chapters.");
    const data = item.clip === void 0 ? null : await local(root, item.clip, [".mp4"]);
    if (data && !movie(data, item, input.rate)) invalid("Invalid or unsupported H.264 MP4 for " + item.id + ".");
    const still = item.still === void 0 ? null : await local(root, item.still, [".jpg", ".jpeg", ".png"]);
    if (still && !imageType(still)) invalid("Invalid JPEG or PNG still.");
    entries.push({
      id: item.id,
      group,
      title,
      label: caption,
      objects,
      start,
      frames,
      chapters: chapters.map(({ title: title2, frame: frame2, rect }) => ({ title: title2, frame: frame2, ...rect !== void 0 ? { rect: region(rect) } : {} })),
      clip: data && keep(data, "mp4"),
      still: still && keep(still, imageType(still))
    });
  }
  const review = { schema: 1, id: input.id, revision: input.revision, rate: input.rate, entries };
  review.hash = sha(JSON.stringify([review, [...stored.keys()]]));
  if (libraryRoot) libraryRoot = await realpath(libraryRoot);
  let recipes;
  if (proofRoot && pins) {
    proofRoot = await realpath(proofRoot).catch((e) => {
      if (e.code !== "ENOENT") throw e;
    });
  }
  if (proofRoot && pins) {
    const index2 = await local(proofRoot, "index.json", [".json"]);
    if (index2) {
      try {
        recipes = JSON.parse(index2.toString())?.recipes;
      } catch {
      }
    }
  }
  for (const entry of catalog?.entries ?? []) {
    const { id: key, name: name2, level, still, line, status: status2 } = entry;
    if (!id(key) || !label(name2) || !["style", "world", "recipe"].includes(level)) continue;
    const card = { id: key, name: name2, level, line: typeof line === "string" ? line : "" };
    if (libraryRoot && still?.path === "arsenal/stills/" + key + ".jpg") {
      const bytes = await local(libraryRoot, still.path, [".jpg"]);
      if (imageType(bytes) === "jpg" && sha(bytes) === still.sha256) card.still = keep(bytes, "jpg");
    }
    const pin = pins?.[key], proof2 = recipes?.[key];
    if (level === "recipe" && status2 === "proven" && proof2?.video === key + ".mp4" && !proof2.sourceChanged && /^[a-f0-9]{64}$/.test(proof2.sha256) && proof2.sha256 === pin?.sha256) {
      const bytes = await local(proofRoot, proof2.video, [".mp4"]);
      if (bytes && sha(bytes) === pin.copySha256 && movie(bytes)) card.clip = keep(bytes, "mp4");
    }
    shelf.push(card);
  }
  files["review.json"] = JSON.stringify(review, null, 2) + "\n";
  files["index.html"] = page({ review, shelf });
  return files;
}
function page(data) {
  const script = ("(" + player2 + ")(" + validateRequest + ")").replace(/\r\n?/g, "\n");
  const hash6 = createHash7("sha256").update(script).digest("base64");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; media-src file: 'self'; img-src file: 'self'; style-src 'unsafe-inline'; script-src 'sha256-${hash6}'; base-uri 'none'; form-action 'none'">
<title>Studio review</title>
<style>
*{box-sizing:border-box}body{font:15px/1.45 system-ui,sans-serif;background:#111715;color:#fcf7e8;margin:0;color-scheme:dark}
main{max-width:1240px;margin:auto;padding:18px 3vw}h1,h2,h3,p{margin:0}h1{font:28px Georgia,serif}h2{font-size:16px}
section,aside,div,article{min-width:0}header,.row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
header{justify-content:space-between;padding-bottom:13px;border-bottom:1px solid #414844}
small,label,.soft{color:#bfcbc6;font-size:13px}strong{color:#ffab86}button,input,textarea,select,.upload{
background:#212c28;color:inherit;font:inherit;border:1px solid #45514a;border-radius:7px;min-height:40px;min-width:0;padding:7px 11px;max-width:100%}
button,.upload{cursor:pointer;font-weight:550}button:hover,.upload:hover{border-color:#f6b599}
button:disabled{opacity:.45;cursor:auto}button[aria-pressed=true]{color:#ffd4be;background:#40281e;border-color:#fb9464}
:focus-visible,.upload:focus-within{outline:3px solid #ffe5ae;outline-offset:2px}
.primary{background:#ff9e72;color:#21160f;border-color:transparent}input[type=range]{accent-color:#ff9e72;width:100%;padding:0;margin:0;min-height:28px;cursor:pointer}
.grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(284px,31%);gap:22px}
#cuts,.shelf{margin-top:15px}.cut{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px;align-items:center}.cut small{width:78px}
.cut button{font-size:14px;display:flex;gap:8px;align-items:center;text-align:left;overflow-wrap:anywhere}.cut img{width:40px;height:35px;object-fit:contain}
#monitor{display:flex;align-items:center;justify-content:center;background:#050807;border-radius:9px;min-height:180px;margin:8px 0}
#surface{position:relative;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none}
#surface video,#surface img{display:block;max-height:59vh;max-width:100%;margin:auto}
#mark{position:absolute;pointer-events:none;box-shadow:inset 0 0 0 2px #ffed82,0 0 0 1px #13201a;background:#fbcc581f}
[hidden]{display:none!important}#title{overflow-wrap:anywhere}.caption{justify-content:space-between;margin-top:18px}
#chapters{margin-top:8px}#frame{font:14px ui-monospace,monospace;margin-left:auto}#status,#warning{color:#ffbb96;overflow-wrap:anywhere}
#status{min-height:22px}aside{display:grid;align-content:start;gap:10px;padding:18px 0}
textarea,aside select{width:100%;display:block;margin-top:5px}textarea{resize:vertical;min-height:90px}
.upload{position:relative;overflow:hidden;font-size:14px}.upload input{position:absolute;inset:0;opacity:0;width:100%;cursor:pointer}
.shelf{border-top:1px solid #414844;padding-top:14px}summary{font-size:18px;cursor:pointer}
#results{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(235px,100%),1fr));gap:14px;margin-top:14px}
article{background:#1c2421;padding:14px;border-radius:8px;overflow-wrap:anywhere}article img,article video{width:100%;height:166px;object-fit:contain;background:#101010}
article h3{font-size:16px;margin:8px 0}article p{font-size:14px;color:#d0dad5}#search{flex:auto}
@media(max-width:720px){main{padding:10px}.grid{display:block}#surface video,#surface img{max-height:65vh;max-height:clamp(180px,100svh - 220px,70svh)}h1{font-size:22px}
#cuts.pair{display:flex;gap:6px;margin-top:0}#cuts.pair .cut{display:flex;flex:1}#cuts.pair .cut small{display:none}#cuts.pair .cut button{width:100%}
#cuts{margin-top:9px}.cut{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.cut small{grid-column:1/-1}.cut img{display:none}.cut button{padding:4px 6px;justify-content:center;line-height:1.2;text-align:center}
.caption{margin-top:10px}button,.upload{padding:6px 9px;font-size:14px}aside{padding:10px 0}.row{gap:6px}#frame{font-size:12px}}
</style></head><body><main>
<header><h1>Studio review</h1><small id="identity"></small></header>
<nav id="cuts" aria-label="Choose a cut"></nav>
<div class="grid"><section>
<div class="row caption"><h2 id="title"></h2><small id="timing"></small></div>
<div id="monitor"><div id="surface" aria-label="Drag over the picture to mark a region">
<div id="picture"></div><div id="mark" hidden></div></div></div>
<div role="status" id="warning"></div>
<input id="scrub" type="range" min="0" step="1" aria-label="Frame">
<div class="row"><button id="play" class="primary">Play</button>
<button id="back" aria-label="Previous frame">\u22121</button><button id="next" aria-label="Next frame">+1</button>
<output id="frame"></output></div>
<select id="chapters" aria-label="Jump to chapter" hidden></select>
</section><aside>
<div class="row"><button id="choose">Export selection</button>
<label class="upload">Open request<input id="load" type="file" accept=".json,application/json"></label></div>
<h2>Frame note</h2><p class="soft">Drag on the picture to pause and mark a region. Use \u2190 and \u2192 to step.</p>
<label>Object<select id="object"></select></label>
<label>Change to request<textarea id="text" rows="3" maxlength="2000" placeholder="What should change here?"></textarea></label>
<div class="row"><button class="primary" id="save">Export note</button><button id="clear">Clear mark</button></div>
<p id="status" role="status"></p><small>Requests are local JSON files. Send one to the host for review. Nothing changes in the project here.</small>
</aside></div>
<details class="shelf"><summary>Browse the catalog</summary>
<div class="row" style="margin-top:12px"><select id="level" aria-label="Category"><option value="style">Styles</option><option value="world">Worlds</option><option value="recipe">Recipes</option></select>
<input id="search" placeholder="Find a look or technique" type="search" aria-label="Search catalog"><small id="count"></small></div>
<div id="results"></div></details></main>
<script type="application/json" id="data">${JSON.stringify(data).replaceAll("<", "\\u003c")}</script>
<script>${script}</script></body></html>`;
}
function player2(check2) {
  const el = (name2) => document.getElementById(name2);
  const { review, shelf } = JSON.parse(el("data").textContent);
  const { entries, id: id3, revision, hash: hash6, rate } = review;
  const fps = rate[0] / rate[1];
  let current, video, frame2 = 0, rect, drag;
  const buttons = /* @__PURE__ */ new Map();
  const make = (tag, text = "") => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };
  function message(value) {
    el("status").textContent = value;
  }
  function showPicture() {
    const monitor = el("monitor");
    const { top, bottom } = monitor.getBoundingClientRect();
    if (top < 0 || bottom > innerHeight) monitor.scrollIntoView({ block: "center" });
  }
  function mark(r) {
    rect = r;
    el("mark").hidden = !r;
    if (r) ["left", "top", "width", "height"].forEach((key, i) => el("mark").style[key] = 100 * r[i] + "%");
  }
  function display(n) {
    n = Math.max(0, Math.min(n, current.frames - 1));
    if (frame2 !== n) mark(null);
    frame2 = n;
    el("scrub").value = n;
    el("frame").textContent = "F " + (current.start + n) + " / " + (current.start + current.frames - 1);
  }
  function pause() {
    video?.pause();
    el("play").textContent = "Play";
  }
  function seek(n) {
    pause();
    display(n);
    if (video) video.currentTime = (frame2 + 0.25) / fps;
  }
  function toggle() {
    if (!video) return;
    if (!video.paused) {
      display(Math.floor(video.currentTime * fps + 1e-6));
      return pause();
    }
    if (frame2 === current.frames - 1) seek(0);
    const active = video;
    mark(null);
    el("play").textContent = "Pause";
    active.play().catch(() => {
      if (video === active) pause();
    });
    function tick() {
      if (video !== active || active.paused) return;
      display(Math.floor(active.currentTime * fps + 1e-6));
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  function choose(item, n = 0) {
    pause();
    current = item;
    message("");
    mark(null);
    drag = null;
    el("text").value = "";
    el("title").textContent = item.title;
    el("timing").textContent = item.label + " \xB7 " + (item.frames / fps).toFixed(2) + " s \xB7 " + (rate[1] === 1 ? rate[0] : rate.join("/")) + " fps";
    el("object").replaceChildren(...item.objects.map((o) => new Option(o, o)));
    el("chapters").hidden = !item.chapters.length;
    el("chapters").replaceChildren(new Option("Jump to chapter", ""), ...item.chapters.map((c) => new Option(c.title, c.frame)));
    buttons.forEach((b, k) => b.setAttribute("aria-pressed", String(k === item.id)));
    el("scrub").max = item.frames - 1;
    el("warning").textContent = "";
    const enable = (yes) => {
      for (const key of ["scrub", "play", "next", "back"]) el(key).disabled = !yes;
    };
    function still(why) {
      enable(false);
      video = null;
      el("warning").textContent = why + (item.still ? " \xB7 Still only" : " \xB7 Missing proof");
      el("picture").replaceChildren();
      if (!item.still) return;
      const img = make("img");
      img.alt = "Still for " + item.title;
      img.onerror = () => {
        if (current === item) {
          el("warning").textContent = "Missing clip and still.";
          img.remove();
        }
      };
      img.src = item.still;
      el("picture").append(img);
    }
    video = null;
    display(n);
    if (item.clip) {
      const active = video = make("video");
      active.playsInline = true;
      active.preload = "auto";
      active.onerror = () => {
        if (video === active) still("Clip missing or unreadable");
      };
      active.onended = () => {
        if (video === active) {
          pause();
          display(item.frames - 1);
        }
      };
      active.onloadedmetadata = () => {
        if (video === active && active.paused) seek(frame2);
      };
      active.src = item.clip;
      el("picture").replaceChildren(active);
      enable(true);
    } else still("Clip unavailable");
  }
  el("play").onclick = toggle;
  el("next").onclick = () => seek(frame2 + 1);
  el("back").onclick = () => seek(frame2 - 1);
  el("scrub").oninput = (e) => seek(Number(e.target.value));
  el("chapters").onchange = (e) => {
    if (e.target.value) {
      const chapter = current.chapters[e.target.selectedIndex - 1];
      seek(chapter.frame);
      mark(chapter.rect ?? null);
      showPicture();
    }
    e.target.value = "";
  };
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input,textarea,select") || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      seek(frame2 + (e.key === "ArrowLeft" ? -1 : 1));
    }
    if (e.code === "Space" && !e.target.matches("button")) {
      e.preventDefault();
      toggle();
    }
  });
  const surface = el("surface");
  function point(e) {
    const b = surface.getBoundingClientRect();
    const clamp = (x) => Math.min(1, Math.max(0, x));
    return [clamp((e.clientX - b.left) / b.width), clamp((e.clientY - b.top) / b.height)];
  }
  surface.onpointerdown = (e) => {
    if (e.button || !e.isPrimary) return;
    if (video && !video.paused) display(Math.floor(video.currentTime * fps + 1e-6));
    pause();
    surface.setPointerCapture(e.pointerId);
    drag = point(e);
    message("");
    mark(null);
  };
  surface.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return;
    const [x, y] = point(e);
    mark([Math.min(x, drag[0]), Math.min(y, drag[1]), Math.abs(x - drag[0]), Math.abs(y - drag[1])]);
  };
  surface.onpointerup = (e) => {
    surface.onpointermove(e);
    drag = null;
  };
  surface.onpointercancel = () => {
    drag = null;
    mark(null);
  };
  el("clear").onclick = () => {
    mark(null);
    message("");
  };
  function save(kind) {
    pause();
    const note = { schema: 1, kind, board: id3, revision, hash: hash6, choice: current.id, frame: frame2 + current.start };
    if (kind === "frame-note") Object.assign(note, { object: el("object").value, rect, text: el("text").value });
    try {
      check2(review, note);
      const a = make("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(note, null, 2)], { type: "application/json" }));
      a.download = kind + "-" + current.id + "-" + note.frame + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
      message("Exported " + a.download);
    } catch (error) {
      message(error.message);
    }
  }
  el("choose").onclick = () => save("selection");
  el("save").onclick = () => save("frame-note");
  el("load").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 65536) throw new Error("Request is too large.");
      const note = check2(review, JSON.parse(await file.text()));
      const item = entries.find((e2) => e2.id === note.choice);
      choose(item, note.frame - item.start);
      if (note.kind === "frame-note") {
        el("object").value = note.object;
        el("text").value = note.text;
        mark(note.rect);
      }
      message("Opened " + note.choice + " at frame " + note.frame + ".");
      showPicture();
    } catch (error) {
      message(error instanceof SyntaxError ? "Invalid request JSON." : error.message);
    }
  };
  el("identity").textContent = id3 + " \xB7 Revision " + revision;
  if (entries.length === 2 && entries[0].group !== entries[1].group) el("cuts").classList.add("pair");
  for (const group of ["directions", "variants"]) {
    const cuts = entries.filter((e) => e.group === group);
    if (!cuts.length) continue;
    const row = make("div");
    row.className = "cut";
    row.append(make("small", group === "directions" ? "Directions" : "Variants"));
    for (const item of cuts) {
      const button = make("button", item.title);
      if (item.still) {
        const img = make("img");
        img.alt = "";
        img.src = item.still;
        img.onerror = () => img.remove();
        button.prepend(img);
      }
      button.onclick = () => {
        const local3 = current.start + frame2 - item.start;
        choose(item, local3 >= 0 && local3 < item.frames ? local3 : 0);
        showPicture();
      };
      buttons.set(item.id, button);
      row.append(button);
    }
    el("cuts").append(row);
  }
  function browse() {
    const search = el("search").value.trim().toLowerCase();
    const matches = shelf.filter((card) => card.level === el("level").value && [card.name, card.id, card.line].join(" ").toLowerCase().includes(search));
    el("count").textContent = matches.length + " results";
    el("results").replaceChildren();
    if (!matches.length) el("results").append(make("p", shelf.length ? "No results." : "No catalog attached."));
    for (const card of matches) {
      let fallback = function() {
        const still = make("img");
        still.loading = "lazy";
        still.alt = card.name;
        const missing = make("small", "Missing proof");
        still.onerror = () => still.replaceWith(missing);
        if (card.still) still.src = card.still;
        return card.still ? still : missing;
      };
      const article = make("article");
      if (card.clip) {
        const proof2 = make("video");
        proof2.controls = true;
        proof2.playsInline = true;
        proof2.preload = "none";
        if (card.still) proof2.poster = card.still;
        proof2.onerror = () => proof2.replaceWith(fallback());
        proof2.src = card.clip;
        article.append(proof2);
      } else article.append(fallback());
      article.append(make("h3", card.name), make("p", card.line), make("small", card.id));
      el("results").append(article);
    }
  }
  el("level").onchange = browse;
  el("search").oninput = browse;
  browse();
  choose(entries[0]);
}

// ../studio/portrait.mjs
import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
import { pipeline } from "node:stream/promises";
import { chmod, link, lstat as lstat2, mkdtemp, readFile as readFile2, rm, writeFile } from "node:fs/promises";
import { dirname, join as join2 } from "node:path";
var execute = promisify(execFile);
function refuse(message, exitCode = 2) {
  throw Object.assign(new Error(message), { exitCode });
}
var local2 = ["-v", "error", "-protocol_whitelist", "file", "-f", "mov"];
function format(video, region2) {
  const {
    width: w,
    height: h,
    nb_frames: count,
    avg_frame_rate: rate,
    r_frame_rate: nominal,
    sample_aspect_ratio: sar,
    side_data_list: side = []
  } = video ?? {};
  const frames = Number(count);
  if (!Number.isInteger(w) || !Number.isInteger(h) || w <= 0 || h <= 0 || w % 2 || h % 2 || w > 8192 || h > 8192 || !Number.isSafeInteger(frames) || frames < 1 || !/^\d+\/\d+$/.test(rate) || rate !== nominal || rate.split("/").some((n) => !Number.isSafeInteger(+n) || +n <= 0) || sar && sar !== "1:1" || side.some((s) => s.rotation))
    refuse("Use an upright, square-pixel, constant-rate MOV or MP4 with even dimensions and a known frame count.");
  let filters = [];
  if (region2 !== void 0) {
    if (!/^\d+,\d+,\d+,\d+$/.test(region2)) refuse("Expected --region x,y,width,height in source pixels.");
    const [x, y, width, height] = region2.split(",").map(Number);
    if (!width || !height || x + width > w || y + height > h) refuse("The matte region must fit inside the source.");
    filters = ["crop=" + [width, height, x, y].join(":"), "pad=" + [w, h, x, y, "black"].join(":")];
  }
  return { w, h, frames, rate, filters };
}
async function probe(path) {
  const { stdout } = await execute("ffprobe", [
    ...local2,
    "-select_streams",
    "v:0",
    "-show_entries",
    "stream=width,height,nb_frames,avg_frame_rate,r_frame_rate,sample_aspect_ratio:stream_side_data=rotation",
    "-of",
    "json",
    path
  ], { timeout: 6e4 });
  return JSON.parse(stdout).streams?.[0];
}
async function segment(input, destination, binary, { w, h, rate, filters }) {
  const size = w + "x" + h;
  const jobs = [];
  function run2(command, args, label4, stdio) {
    const child = spawn(command, args, { stdio });
    jobs.push(child);
    let reason = "";
    child.stderr.on("data", (b) => {
      reason = (reason + b.toString()).slice(-600);
    });
    const done = new Promise((resolve3, reject2) => {
      child.on("error", reject2);
      child.on("close", (code) => code === 0 ? resolve3() : reject2(new Error(label4 + " failed. " + reason)));
    });
    return { child, done };
  }
  try {
    const decode = run2("ffmpeg", [
      "-nostdin",
      ...local2,
      "-noautorotate",
      "-i",
      input,
      "-map",
      "0:v:0",
      "-fps_mode",
      "passthrough",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "bgra",
      "pipe:1"
    ], "Decoding", ["ignore", "pipe", "pipe"]);
    const vision = run2(binary, [String(w), String(h)], "Apple Vision", ["pipe", "pipe", "pipe"]);
    const encode = run2(
      "ffmpeg",
      [
        "-nostdin",
        "-v",
        "error",
        "-f",
        "rawvideo",
        "-framerate",
        rate,
        "-pixel_format",
        "gray",
        "-video_size",
        size,
        "-i",
        "pipe:0",
        "-vf",
        [
          "lut=y='clip((val-25)*1.205,0,255)'",
          "gblur=sigma=0.85",
          ...filters,
          "format=yuv422p10le"
        ].join(","),
        "-c:v",
        "prores_ks",
        "-profile:v",
        "3",
        "-n",
        destination
      ],
      "Writing ProRes",
      ["pipe", "ignore", "pipe"]
    );
    await Promise.all([
      decode.done,
      vision.done,
      encode.done,
      pipeline(decode.child.stdout, vision.child.stdin),
      pipeline(vision.child.stdout, encode.child.stdin)
    ]);
  } finally {
    for (const job of jobs) if (job.exitCode === null && job.signalCode === null) job.kill();
  }
}
async function portrait(input, output, region2) {
  if (!/\.mov$/i.test(output)) refuse("Choose a new .mov for the matte.");
  if (await lstat2(output).catch((e) => {
    if (e.code !== "ENOENT") throw e;
  })) refuse("Choose an unused matte path.", 3);
  if (process.platform !== "darwin") refuse("Automatic person mattes require macOS with Apple Vision.", 3);
  if (!(await lstat2(input)).isFile() || !/[.](mov|mp4)$/i.test(input)) refuse("Choose a local MOV or MP4 file.");
  const dir = await mkdtemp(join2(dirname(output), ".portrait-"));
  try {
    const spec = format(await probe(input), region2);
    const code = true ? `// A single Vision sequence per take. All frames travel over local pipes.
// Resize the model's output to the source raster before emitting a luma plane.
import Foundation
import CoreVideo
import Vision
import Accelerate

let args = CommandLine.arguments
let input = FileHandle.standardInput, output = FileHandle.standardOutput, log = FileHandle.standardError
func report(_ s:String) { log.write(Data((s+"\\n").utf8)) }
guard args.count == 3, let w=Int(args[1]), let h=Int(args[2]), w>0, h>0, w<=8192, h<=8192 else {report("Pass width and height, then BGRA on stdin.");exit(2)}
let request = VNGeneratePersonSegmentationRequest()
request.qualityLevel = .accurate
request.outputPixelFormat = kCVPixelFormatType_OneComponent8
let handler = VNSequenceRequestHandler()
var frame=0
while true {
 var data=Data()
 while data.count < w*h*4 {
  let chunk=input.readData(ofLength: w*h*4-data.count)
  if chunk.isEmpty {break}
  data.append(chunk)
 }
 if data.isEmpty {break}
 guard data.count==w*h*4 else {report("Short frame \\(frame)");exit(1)}
 try autoreleasepool {
  var buffer:CVPixelBuffer?
  let err=CVPixelBufferCreate(kCFAllocatorDefault,w,h,kCVPixelFormatType_32BGRA,[kCVPixelBufferIOSurfacePropertiesKey:[:] as CFDictionary] as CFDictionary,&buffer)
  guard err == 0, let src=buffer else {report("Buffer allocation failed");exit(1)}
  CVPixelBufferLockBaseAddress(src,[])
  let stride=CVPixelBufferGetBytesPerRow(src)
  data.withUnsafeBytes { bytes in
   for y in 0..<h {memcpy(CVPixelBufferGetBaseAddress(src)!.advanced(by:stride*y),bytes.baseAddress!.advanced(by:w*y*4),w*4)}
  }
  CVPixelBufferUnlockBaseAddress(src,[])
  try handler.perform([request], on:src,orientation:.up)
  guard let mask=request.results?.first?.pixelBuffer, CVPixelBufferGetPixelFormatType(mask)==kCVPixelFormatType_OneComponent8 else {report("No result \\(frame)");exit(1)}
  let width=CVPixelBufferGetWidth(mask),height=CVPixelBufferGetHeight(mask),step=CVPixelBufferGetBytesPerRow(mask)
  CVPixelBufferLockBaseAddress(mask,.readOnly)
  var bytes=Data(count:w*h)
  let status: vImage_Error = bytes.withUnsafeMutableBytes { target in
   var src = vImage_Buffer(data:CVPixelBufferGetBaseAddress(mask),height:vImagePixelCount(height),width:vImagePixelCount(width),rowBytes:step)
   var dst = vImage_Buffer(data:target.baseAddress,height:vImagePixelCount(h),width:vImagePixelCount(w),rowBytes:w)
   return vImageScale_Planar8(&src,&dst,nil,vImage_Flags(kvImageHighQualityResampling))
  }
  CVPixelBufferUnlockBaseAddress(mask,.readOnly)
  guard status==kvImageNoError else {report("Resampling failed"); exit(1)}
  if frame%60==0 {report("\\(frame) \\(width)x\\(height)")}
  output.write(bytes)
  frame+=1
 }
}
report("done \\(frame)")
` : await readFile2(new URL("./portrait.swift", import.meta.url), "utf8");
    const source = join2(dir, "portrait.swift"), binary = join2(dir, "portrait"), movie2 = join2(dir, "matte.mov");
    await writeFile(source, code, { mode: 384 });
    await execute("/usr/bin/swiftc", ["-O", source, "-o", binary], { timeout: 12e4 });
    await segment(input, movie2, binary, spec);
    const seen = format(await probe(movie2));
    if (["w", "h", "frames", "rate"].some((k) => seen[k] !== spec[k])) refuse("Matte cadence or size differs from source. No output published.");
    await chmod(movie2, 384);
    await link(movie2, output);
  } catch (error) {
    if (error.code === "ENOENT") refuse("Apple Vision requires Swift, ffmpeg and ffprobe on this Mac.", 3);
    throw error;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

// ../studio/spot.mjs
import { createHash as createHash8 } from "node:crypto";
import { createReadStream } from "node:fs";
import { join as join3 } from "node:path";
import { tmpdir } from "node:os";
import { lstat as lstat3, readFile as readFile3, mkdtemp as mkdtemp2, rm as rm2 } from "node:fs/promises";
import { promisify as promisify2 } from "node:util";
import { execFile as execFile2 } from "node:child_process";
var run = promisify2(execFile2);
var hz = 48e3;
var need2 = (ok, reason) => {
  if (!ok) throw new TypeError(reason);
};
var sha2 = (data) => createHash8("sha256").update(data).digest("hex");
var seal = (data) => ({ ...data, hash: sha2(JSON.stringify(data)) });
function verify(value, kind) {
  const { hash: hash6, ...rest } = value ?? {};
  need2(
    rest.schema === 1 && rest.kind === kind && sha2(JSON.stringify(rest)) === hash6,
    "Changed or missing " + kind + ". Return to the original inputs."
  );
}
var print = (o) => JSON.stringify(o, null, 2) + "\n";
function token(row, i, fps, frames) {
  const w = row?.w ?? row?.word;
  const seconds = row?.t0 ?? row?.start;
  const f = row?.f ?? (Number.isFinite(seconds) ? Math.round(seconds * fps) : null);
  need2(typeof w === "string" && w.trim() && !/[\u0000-\u001f]/.test(w) && w.length <= 120 && Number.isInteger(f) && f >= 0 && f < frames, "Invalid word or onset at index " + i);
  need2(
    seconds === void 0 || Number.isFinite(seconds) && seconds >= 0 && Math.abs(seconds * fps - f) <= 1.01,
    "Conflicting seconds and frame clock at word " + i
  );
  const end = row.t1 ?? row.end;
  need2(
    end === void 0 || Number.isFinite(end) && end * fps >= f - 1 && end * fps <= frames + 1,
    "Invalid end at word " + i
  );
  return { w: w.trim(), f, ...end === void 0 ? {} : { end: Math.max(f + 1, Math.min(frames, Math.ceil(end * fps))) } };
}
function phrases(words, format2, breaks = [], keepWithPrevious = []) {
  const { rate: [n, d], frames } = format2, fps = n / d;
  need2(Array.isArray(breaks) && breaks.every((i, j) => Number.isInteger(i) && i > (breaks[j - 1] ?? 0) && i < words.length && words[i].f > words[i - 1].f), "Breaks need ordered, distinct word starts after word zero.");
  const hard = new Set(breaks), best = [], choice = [];
  need2(Array.isArray(keepWithPrevious) && keepWithPrevious.every((i) => Number.isInteger(i) && i > 0 && i < words.length && !hard.has(i)), "Use word indices distinct from mandatory breaks.");
  const joined = new Set(keepWithPrevious);
  best[words.length] = 0;
  for (let i = words.length - 1; i >= 0; i--) {
    best[i] = Infinity;
    let text = "";
    for (let j = i; j < Math.min(i + 12, words.length); j++) {
      if (j > i && hard.has(j)) break;
      text += (j > i ? " " : "") + words[j].w;
      const next = words[j + 1], after = next?.f ?? frames, gap = after - (words[j].end ?? after);
      if (next && (after <= words[j].f || joined.has(j + 1))) continue;
      const end = gap > fps * 0.48 ? words[j].end + Math.round(fps * 0.18) : after;
      const duration = (end - words[i].f) / fps;
      const length = [...text].length;
      const cost = best[j + 1] + 2 + Math.max(0, length - 21) ** 2 * 0.32 + Math.max(0, j - i - 4) * 5 + Math.max(0, 0.68 - duration) ** 2 * 45 + Math.max(0, duration - 2) ** 2 * 4 + (j === i && duration < 0.72 ? 3 : 0) + (/[.!?…]["’”]?$/.test(text) ? -1.8 : /[,;:]$/.test(text) ? -1 : 0) + (/^(a|an|the|of|to|your|its|my|their|and|for|in|that)$/i.test(words[j].w) ? 2 : 0);
      if (cost < best[i]) {
        best[i] = cost;
        choice[i] = { span: [words[i].f, end], words: [i, j + 1], text };
      }
      if (gap > fps * 0.48 || /[.!?…]["’”]?$/.test(text)) break;
    }
  }
  const result = [];
  for (let i = 0; i < words.length; ) {
    const p = choice[i];
    need2(p, "Cannot group these words. Check timings and phrase constraints at " + i);
    result.push(p);
    i = p.words[1];
  }
  return result;
}
function subtitles(captions, { rate: [n, d] }) {
  function time(f) {
    const ms = Math.round(f * d * 1e3 / n);
    return new Date(ms).toISOString().slice(11, 23).replace(".", ",");
  }
  return captions.map(({ text, span: [a, b] }, i) => [i + 1, time(a) + " --> " + time(b), text, ""].join("\n")).join("\n");
}
function spotting({ tokens, brief, video, channels, pcm, source, transcription }) {
  const { w: width, h: height, frames: picture2 } = video;
  const rate = video.rate.split("/").map(Number), [n, d] = rate, fps = n / d;
  need2(
    fps >= 1 && fps <= 99 && n <= 1e6 && d <= 1e6 && picture2 <= fps * 170,
    "Use a short constant-rate take up to 170 seconds."
  );
  need2(typeof brief === "string" && brief.trim() && brief.length <= 24e3, "Supply a short written brief.");
  need2(Array.isArray(tokens) && tokens.length && tokens.length <= 3e3, "Supply 1 to 3000 timed words.");
  const samples = pcm.length / (channels * 2);
  need2([1, 2].includes(channels) && Number.isInteger(samples) && samples > 0, "Missing mono or stereo dialogue.");
  const samplesAt = (f) => Math.round(f * d * hz / n);
  need2(Math.abs(samples - samplesAt(picture2)) <= hz * 0.5, "Audio and video differ by over half a second. Check the edit.");
  const frames = Math.max(picture2, Math.ceil(samples * n / (d * hz)) + 2);
  const format2 = { width, height, rate, frames };
  const data = Buffer.alloc(samplesAt(frames) * channels * 2);
  pcm.copy(data);
  const voice = writePcm16(new Int16Array(data.buffer, data.byteOffset, data.length / 2), hz, channels);
  const words = [], timing = [];
  for (const [i, t] of tokens.entries()) {
    const entry = token(t, i, fps, frames), last = words.at(-1)?.f;
    need2(i === 0 || entry.f >= last - 1, "Out-of-order time at word " + i + ". Check the transcript against the take.");
    need2(entry.f * hz / fps < samples, "Word " + i + " starts after the voice track.");
    if (i && entry.f <= last) {
      timing.push({ index: i, original: entry.f, shared: last });
      entry.f = last;
      if (entry.end !== void 0) entry.end = Math.max(entry.end, last + 1);
    }
    words.push(entry);
  }
  const captions = phrases(words, format2);
  const score = seal({
    schema: 1,
    kind: "spot",
    source,
    brief: brief.trim(),
    format: format2,
    dialogue: { sha256: sha2(voice), channels, hz, samples, paddedSamples: samplesAt(frames) },
    picture: picture2,
    hold: frames - picture2,
    timing,
    words,
    captions,
    transcription
  });
  const lines = captions.map((c) => c.span.join("\u2013") + "   " + words.slice(...c.words).map((w, i) => "[" + (c.words[0] + i) + "] " + w.w).join(" "));
  return {
    "voice.wav": voice,
    "captions.srt": subtitles(captions, format2),
    "spot.json": print(score),
    "script.txt": [
      score.brief,
      "",
      frames + " frames at " + video.rate + ". Hold the last picture for " + score.hold + " extra frames.",
      "Review " + timing.length + " shared word onsets. Each number in brackets is a word index.",
      "",
      ...lines,
      ""
    ].join("\n")
  };
}
function transcript(rows) {
  need2(Array.isArray(rows), "Missing Whisper word segments.");
  const words = [];
  for (const row of rows) {
    const word = row?.text?.trim();
    if (!word) continue;
    const { from, to } = row.offsets ?? {};
    need2(
      Number.isSafeInteger(from) && from >= 0 && Number.isSafeInteger(to) && to >= from,
      "Expected Whisper word offsets in milliseconds."
    );
    words.push({ word, start: from / 1e3, end: to / 1e3 });
  }
  need2(words.length && words.length <= 3e3, "No usable local transcript. Supply checked word timings.");
  return words;
}
function disagreements(a, b, anchor = "earliest") {
  const width = b.length + 1, dp = new Uint16Array((a.length + 1) * width);
  const norm = (v) => v.word.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const x = a.map(norm), y = b.map(norm);
  for (let i2 = a.length - 1; i2 >= 0; i2--) for (let j2 = b.length - 1; j2 >= 0; j2--) {
    const k = i2 * width + j2;
    dp[k] = x[i2] === y[j2] ? 1 + dp[k + width + 1] : Math.max(dp[k + 1], dp[k + width]);
  }
  const changes = [];
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && x[i] === y[j]) {
      i++;
      j++;
      continue;
    }
    const u = i, v = j;
    while ((i < a.length || j < b.length) && (i >= a.length || j >= b.length || x[i] !== y[j])) {
      const k = i * width + j;
      if (i < a.length && (j >= b.length || dp[k + width] >= dp[k + 1])) i++;
      else j++;
    }
    const onset = Math.min(a[u]?.start ?? Infinity, b[v]?.start ?? Infinity);
    changes.push({
      seconds: anchor === "draft" ? b[v]?.start ?? b.at(-1)?.start ?? onset : onset,
      first: a.slice(u, i).map((t) => t.word).join(" "),
      draft: b.slice(v, j).map((t) => t.word).join(" ")
    });
  }
  return changes;
}
function draftTail(words, seconds, fps) {
  const last = words.at(-1);
  const maxStart = (Math.ceil(seconds * fps) - 1) / fps;
  if (last.end <= seconds && Math.round(last.start * fps) / fps <= maxStart) return { words };
  const index2 = words.findIndex((w) => w.start >= seconds - 2);
  const start = words[index2]?.start;
  need2(
    last.end - seconds <= 1 && start < maxStart && words.slice(index2).every((w) => w.start >= start && w.end <= last.end),
    "Unreliable transcript tail. Check the ending and supply --words."
  );
  const scale = Math.min(1, (seconds - start) / (last.end - start), (maxStart - start) / (last.start - start || Number.EPSILON));
  const fit = (t) => start + (t - start) * scale;
  return {
    words: words.map((w, i) => i < index2 ? w : { ...w, start: fit(w.start), end: fit(w.end) }),
    tail: { index: index2, start, estimatedEnd: last.end, audioEnd: seconds, scale }
  };
}
async function transcribe(take, { model, language = "auto", terms }) {
  need2(
    (await lstat3(model)).isFile() && /^[a-z]{2,3}$|^auto$/.test(language),
    "Choose a local whisper.cpp model and a language code or auto."
  );
  need2(
    terms === void 0 || Array.isArray(terms) && terms.length > 0 && terms.length <= 32 && terms.every((s) => typeof s === "string" && s.trim() && s.length <= 64 && !/[\u0000-\u001f]/.test(s)),
    "Terms must be a short JSON list of spellings."
  );
  const dir = await mkdtemp2(join3(tmpdir(), "studio-voice-"));
  try {
    const wav = join3(dir, "voice.wav");
    await run("ffmpeg", [
      "-nostdin",
      "-xerror",
      "-v",
      "error",
      "-protocol_whitelist",
      "file",
      "-f",
      "mov",
      "-i",
      take,
      "-map",
      "0:a:0",
      "-ar",
      "16000",
      "-ac",
      "1",
      "-c:a",
      "pcm_s16le",
      "-n",
      wav
    ], { timeout: 9e4 });
    async function pass(name2, prompt = []) {
      const dest = join3(dir, name2);
      try {
        await run(
          "whisper-cli",
          ["-m", model, "-l", language, "-oj", "-of", dest, "-f", wav, "-ml", "1", "-sow", ...prompt],
          { timeout: 3e5, maxBuffer: 4e6 }
        );
        return transcript(JSON.parse(await readFile3(dest + ".json", "utf8")).transcription);
      } catch {
        throw new TypeError("Local transcription failed. Check whisper-cli, the model and language, or supply --words.");
      }
    }
    const first = await pass("first");
    const draft = terms ? await pass("hinted", ["--prompt", terms.join(", ") + "."]) : first;
    const changes = terms ? disagreements(first, draft) : [];
    return { draft, first, review: { method: "whisper-cli", language, passes: terms ? 2 : 1, changes, approved: false } };
  } finally {
    await rm2(dir, { recursive: true, force: true });
  }
}
async function inspectTake(take) {
  need2(/\.(mov|mp4)$/i.test(take) && (await lstat3(take)).isFile(), "Use a local MOV or MP4 take.");
  const local3 = ["-v", "error", "-protocol_whitelist", "file", "-f", "mov"];
  const probe2 = await run("ffprobe", [...local3, "-show_streams", "-of", "json", take], { timeout: 3e4 });
  const streams = JSON.parse(probe2.stdout).streams;
  const video = streams.filter((s) => s.codec_type === "video"), audio = streams.filter((s) => s.codec_type === "audio");
  need2(
    video.length === 1 && audio.length === 1 && [1, 2].includes(audio[0].channels) && [video[0], audio[0]].every((s) => Number(s.start_time) === 0),
    "Use a single picture and one mono or stereo dialogue stream, both starting at zero."
  );
  const spec = format(video[0]), hash6 = createHash8("sha256");
  const [n, d] = spec.rate.split("/").map(Number);
  need2(spec.frames * d <= 170 * n && n / d <= 99, "Use a short constant-rate take up to 170 seconds.");
  const times = await run("ffprobe", [
    ...local3,
    "-select_streams",
    "v:0",
    "-show_entries",
    "packet=pts_time",
    "-of",
    "json",
    take
  ], { timeout: 6e4, maxBuffer: 4e6 });
  const stamps = JSON.parse(times.stdout).packets.map((p) => Number(p.pts_time)).sort((a, b) => a - b);
  need2(
    stamps.length === spec.frames && stamps.every((v, i) => Math.abs(v * n / d - i) < 0.05),
    "Irregular video timestamps. Conform the take and word timings first."
  );
  for await (const chunk of createReadStream(take)) hash6.update(chunk);
  const { stdout: pcm } = await run("ffmpeg", [
    "-nostdin",
    "-xerror",
    ...local3,
    "-i",
    take,
    "-map",
    "0:a:0",
    "-ar",
    String(hz),
    "-f",
    "s16le",
    "pipe:1"
  ], { encoding: "buffer", timeout: 9e4, maxBuffer: 34e6 });
  return { spec, source: hash6.digest("hex"), channels: audio[0].channels, pcm };
}
async function spot(take, words, briefPath, localModel) {
  const brief = await readFile3(briefPath, "utf8");
  need2(brief.trim() && brief.length <= 24e3, "Supply a short written brief.");
  const { spec, source, channels, pcm } = await inspectTake(take);
  const [n, d] = spec.rate.split("/").map(Number);
  const spoken = localModel && await transcribe(take, localModel);
  const aligned = spoken && draftTail(spoken.draft, pcm.length / (channels * 2 * hz), n / d);
  if (aligned?.tail) spoken.review.tail = aligned.tail;
  const files = spotting({
    tokens: aligned?.words ?? words,
    brief,
    video: spec,
    channels,
    pcm,
    source,
    transcription: spoken?.review
  });
  if (spoken) {
    files["words.json"] = print(aligned.words);
    if (aligned.tail) files["raw-tail-pass.json"] = print(spoken.draft);
    files["first-pass.json"] = print(spoken.first);
    const notes = spoken.review.changes.map((c) => c.seconds.toFixed(2) + "s   " + (c.first || "\u2013") + "   \u2192   " + (c.draft || "\u2013"));
    if (aligned.tail) notes.unshift("Estimated final timings from word " + aligned.tail.index + " at " + aligned.tail.start.toFixed(2) + "s. The model ran past the voice or last onset frame. Listen and correct before use.");
    files["script.txt"] = ["Automatic transcript. Check wording and accents against the voice.", ...notes, "", files["script.txt"]].join("\n");
  }
  return files;
}

// ../studio/director.mjs
import { readFile as readFile4, lstat as lstat4 } from "node:fs/promises";
import { join as join4 } from "node:path";

// ../studio/direct.mjs
import { createHash as createHash9 } from "node:crypto";
function requireValue(ok, reason) {
  if (!ok) throw new TypeError(reason);
}
var digest4 = (value) => createHash9("sha256").update(JSON.stringify(value)).digest("hex");
var integer = (v, min, max) => Number.isSafeInteger(v) && v >= min && v <= max;
function name(value, field) {
  requireValue(typeof value === "string" && /^[a-z][a-z0-9-]{0,39}$/.test(value) && value !== "constructor", field + " needs a short lowercase ID");
  return value;
}
function copy(value, field) {
  requireValue(
    typeof value === "string" && value.trim() && value.length <= 320 && !/[\u0000-\u001f]/.test(value),
    field + " needs a short description"
  );
  return value.trim();
}
function fields(input, keys, label4) {
  requireValue(input && typeof input === "object" && !Array.isArray(input), "Expected " + label4);
  for (const key of Object.keys(input)) requireValue(keys.includes(key), label4 + " has an unsupported field " + key);
}
function direct(input) {
  fields(input, ["schema", "format", "intent", "cues", "beats", "mix", "maxCuts"], "reel");
  const { schema, format: format2, cues: cues2, beats, maxCuts, mix: mix2 = false } = input;
  fields(format2, ["width", "height", "rate", "frames"], "format");
  const { width, height, rate, frames } = format2;
  requireValue(schema === 1 && integer(width, 4, 3e4) && integer(height, 4, 3e4) && Array.isArray(rate) && rate.length === 2 && rate.every((n) => integer(n, 1, 1e6)) && rate[0] / rate[1] >= 1 && rate[0] / rate[1] <= 99 && integer(frames, 1, 10800 * rate[0] / rate[1]), "Invalid reel format");
  requireValue(typeof mix2 === "boolean", "mix must be true or false");
  requireValue(
    Array.isArray(cues2) && cues2.length && Array.isArray(beats) && beats.length && beats.length <= 250,
    "Supply timed cues and 1 to 250 beats"
  );
  requireValue(maxCuts === void 0 || integer(maxCuts, beats.length - 1, 249), "Edit exceeds the brief\u2019s cut limit");
  const times = /* @__PURE__ */ new Map(), ids2 = /* @__PURE__ */ new Set(), places = /* @__PURE__ */ new Map();
  let last = -1;
  for (const cue of cues2) {
    fields(cue, ["id", "frame"], "cue");
    const id3 = name(cue.id, "cue");
    requireValue(!times.has(id3) && integer(cue.frame, last + 1, frames - 1), "Duplicate or out-of-order cue " + id3);
    times.set(id3, cue.frame);
    last = cue.frame;
  }
  const shots = beats.map((b, i) => {
    fields(b, ["id", "cue", "lead", "hold", "mode", "subject", "action", "join", "behind", "place", "camera", "change"], "beat " + i);
    const id3 = name(b.id, "beat " + i), hit = times.get(b.cue);
    requireValue(!ids2.has(id3) && hit !== void 0, id3 + " needs a unique ID and known cue");
    ids2.add(id3);
    requireValue(integer(b.lead, 0, hit) && integer(b.hold, 1, frames), id3 + " needs lead and hold in frames");
    const start = hit - b.lead, mode = b.mode;
    requireValue(i || start === 0, "First shot must cover frame zero");
    requireValue(["studio", "split", "world", "picture"].includes(mode), id3 + " has an unsupported mode");
    requireValue(
      b.behind === void 0 || typeof b.behind === "boolean" && ["studio", "split"].includes(mode),
      id3 + " needs a speaker bed for foreground overlap"
    );
    const shot = {
      id: id3,
      mode,
      subject: name(b.subject, id3 + " subject"),
      action: copy(b.action, id3 + " action"),
      cue: b.cue,
      start,
      hit,
      read: [hit, hit + b.hold],
      behind: b.behind === true
    };
    if (mode === "world") {
      shot.place = name(b.place, id3 + " place");
      shot.camera = copy(b.camera, id3 + " camera");
      if (places.has(b.place)) {
        shot.returnTo = places.get(b.place);
        shot.change = copy(b.change, id3 + " return to " + b.place);
      } else requireValue(b.change === void 0, id3 + " has no earlier visit to " + b.place);
      places.set(b.place, id3);
    } else requireValue(b.place === void 0 && b.camera === void 0 && b.change === void 0, id3 + " has no world");
    return shot;
  });
  const layers = [], bridges = [], markers = /* @__PURE__ */ new Map(), checks = /* @__PURE__ */ new Set([0, frames - 1]);
  function mark(frame2, text) {
    if (!markers.has(frame2)) markers.set(frame2, []);
    markers.get(frame2).push(text);
    checks.add(frame2);
  }
  function add(source, start, end, offset = 0, mate = null) {
    layers.push({ source, start, end, offset, mate });
  }
  for (const [i, shot] of shots.entries()) {
    const { id: id3, start, mode, hit, read } = shot, previous = shots[i - 1], join7 = beats[i].join;
    const end = shot.end = shots[i + 1]?.start ?? frames;
    requireValue(read[1] <= end, id3 + " loses its read hold before the next shot");
    if (!i) requireValue(join7 === void 0, "The opening has no incoming join");
    else {
      checks.add(start - 1);
      if (join7?.cut !== void 0) {
        fields(join7, ["cut"], id3 + " join");
        shot.cut = copy(join7.cut, id3 + " cut reason");
      } else {
        fields(join7, ["via", "pre", "post", "move"], id3 + " join");
        requireValue(join7.via === previous.subject, id3 + " must carry the outgoing subject " + previous.subject + " or motivate a cut");
        requireValue(
          integer(join7.pre, 1, start - previous.read[1]) && integer(join7.post, 1, hit - start),
          id3 + " bridge must cross the cut without covering either read hold"
        );
        const a = start - join7.pre, b = start + join7.post, move = copy(join7.move, id3 + " crossing");
        bridges.push({ source: "bridge-" + id3, via: join7.via, from: previous.id, to: id3, start: a, cut: start, end: b, move });
        mark(a, move);
        checks.add(b - 1);
      }
    }
    mark(start, id3 + " / " + mode);
    mark(hit, shot.action);
    checks.add(Math.floor((hit + read[1] - 1) / 2));
    checks.add(read[1] - 1);
    if (mode === "studio" || mode === "split") add(mode, start, end, start);
    add("art-" + id3, start, end);
    if (shot.behind) {
      add(mode + "-matte", start, end, start);
      add(mode, start, end, start, layers.length - 1);
    }
  }
  for (const b of bridges) add(b.source, b.start, b.end);
  if (mix2) add("mix", 0, frames);
  const needs = /* @__PURE__ */ new Map();
  for (const { source, start, end, offset } of layers)
    needs.set(source, Math.max(needs.get(source) ?? 0, offset + end - start));
  const result = {
    kind: "reel",
    schema: 1,
    inputHash: digest4(input),
    intent: copy(input.intent, "Viewer takeaway"),
    format: format2,
    shots,
    bridges,
    layers,
    sources: Array.from(needs, ([id3, minFrames]) => ({ id: id3, minFrames })),
    markers: Array.from(markers, ([frame2, notes]) => ({ frame: frame2, notes })).sort((a, b) => a.frame - b.frame),
    inspect: [...checks].sort((a, b) => a - b)
  };
  return { ...result, hash: digest4(result) };
}

// ../studio/audition-page.mjs
function playbook(book) {
  const $ = (id3) => document.getElementById(id3);
  const { show, opening, hash: hash6, recommend, why } = book;
  const { width, height, frames, rate: [n, d] } = show[0].graph.format, fps = n / d;
  const canvas = $("frame"), ctx = canvas.getContext("2d");
  canvas.width = width;
  canvas.height = height;
  const tracks = show.map((s) => new Audio(s.track));
  let selected = 0, frame2 = 0, playing = false, limit = frames, visible = true, silent = false, tick, run2 = 0;
  function sample2(keys, f) {
    if (f <= keys[0][0]) return keys[0].slice(1);
    const k = keys.findIndex((row) => row[0] > f);
    if (k < 0) return keys.at(-1).slice(1);
    const a = keys[k - 1], b = keys[k], t = (f - a[0]) / (b[0] - a[0]);
    return a.slice(1).map((v, i) => v + (b[i + 1] - v) * t);
  }
  function draw(layer, graph, f) {
    if (f < layer.span[0] || f >= layer.span[1] || !visible && layer.id.startsWith("caption-")) return;
    ctx.save();
    const [x, y] = sample2(layer.position, f), [w, h] = sample2(layer.scale, f);
    ctx.translate(x, y);
    ctx.rotate(sample2(layer.rotation, f)[0] * Math.PI / 180);
    ctx.scale(w / 100, h / 100);
    ctx.globalAlpha = sample2(layer.opacity, f)[0] / 100;
    if (layer.text) {
      const style = layer.style;
      ctx.font = style.size + 'px "' + style.face.replace(/["\\]/g, "") + '", sans-serif';
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = style.color;
      const m = ctx.measureText(layer.text), mw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const scale = Math.min(1, style.maxWidth / Math.max(mw, 1));
      ctx.scale(scale, scale);
      ctx.fillText(layer.text, m.actualBoundingBoxLeft - mw / 2, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    } else {
      for (const [ink2, stroke, ops] of graph.art[layer.art]) {
        ctx.beginPath();
        for (const [shape, a, b, c, d2] of ops) {
          if (shape === "r") ctx.rect(a, b, c, d2);
          else if (shape === "e") {
            ctx.moveTo(a + c, b);
            ctx.ellipse(a, b, c, d2, 0, 0, Math.PI * 2);
          } else {
            ctx.moveTo(...a[0]);
            for (let i = 1; i < a.length; i++) ctx.lineTo(...a[i]);
            if (!stroke) ctx.closePath();
          }
        }
        if (stroke) {
          ctx.lineJoin = "round";
          ctx.lineCap = "round";
          ctx.strokeStyle = ink2;
          ctx.lineWidth = stroke;
          ctx.stroke();
        } else {
          ctx.fillStyle = ink2;
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }
  const number = (i) => String(i).padStart(2, "0");
  function paint(t) {
    frame2 = Math.min(frames - 1, Math.max(0, t));
    const { graph, shots } = show[selected];
    ctx.clearRect(0, 0, width, height);
    for (const layer of graph.layers) draw(layer, graph, frame2);
    $("scrub").value = frame2;
    $("clock").textContent = (frame2 / fps).toFixed(2) + "s  /  " + (frames / fps).toFixed(2) + "s";
    $("counter").textContent = "F " + String(frame2).padStart(4, "0");
    const i = shots.findIndex((s) => s.start <= frame2 && s.end > frame2);
    for (const [j, b] of Array.from($("cuts").children).entries()) b.setAttribute("aria-current", String(i === j));
    $("cue").textContent = number(i + 1) + "   /   " + shots[i].action;
    $("cue").title = shots[i].action;
  }
  function stop2() {
    playing = false;
    run2++;
    tracks[selected].pause();
    cancelAnimationFrame(tick);
    $("play").textContent = "Play";
  }
  function start() {
    stop2();
    const serial = run2, audio = tracks[selected];
    if (frame2 >= limit - 1) paint(0);
    audio.currentTime = frame2 / fps;
    audio.muted = silent;
    playing = true;
    $("play").textContent = "Pause";
    function sync() {
      if (!playing || serial !== run2) return;
      const next = Math.floor(audio.currentTime * fps);
      if (next >= limit || audio.ended) {
        stop2();
        paint(limit - 1);
        return;
      }
      if (next !== frame2) paint(next);
      tick = requestAnimationFrame(sync);
    }
    audio.play().then(sync).catch(() => {
      if (serial === run2) {
        stop2();
        $("cue").textContent = "Audio is unavailable. Keep all WAV files beside this page.";
      }
    });
  }
  function jump(f) {
    stop2();
    if (f >= limit) limit = frames;
    paint(f);
  }
  function switchTo(i) {
    const resume2 = playing;
    stop2();
    selected = i;
    const t = show[i];
    for (const [j, btn] of Array.from($("tabs").children).entries()) btn.setAttribute("aria-pressed", String(i === j));
    $("name").textContent = t.title;
    $("story").textContent = t.premise;
    $("risk").textContent = t.risk;
    $("payoff").textContent = t.payoff;
    $("cuts").replaceChildren();
    for (const [j, s] of t.shots.entries()) {
      const b = document.createElement("button");
      b.textContent = number(j + 1) + "  " + s.id.replaceAll("-", " ");
      b.onclick = () => jump(s.start);
      b.title = s.action;
      $("cuts").append(b);
    }
    paint(frame2);
    if (resume2) start();
  }
  $("scrub").max = frames - 1;
  $("scrub").oninput = () => jump(Number($("scrub").value));
  $("play").onclick = () => {
    if (playing) stop2();
    else {
      limit = frames;
      start();
    }
  };
  $("opener").onclick = () => {
    jump(0);
    limit = opening;
    start();
  };
  $("mute").onclick = () => {
    silent = !silent;
    tracks[selected].muted = silent;
    $("mute").textContent = silent ? "Unmute" : "Mute";
  };
  $("subs").onclick = () => {
    visible = !visible;
    $("subs").textContent = visible ? "Hide captions" : "Show captions";
    paint(frame2);
  };
  canvas.onclick = () => $("play").click();
  $("save").onclick = () => {
    const t = show[selected];
    const pick = { schema: 1, audition: hash6, graph: t.graph.hash, id: t.id };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(pick, null, 2)], { type: "application/json" }));
    a.download = "pick-" + t.id + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
  };
  document.onkeydown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (["1", "2", "3"].includes(e.key)) switchTo(+e.key - 1);
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") jump(frame2 + (e.key === "ArrowRight" ? 1 : -1));
    else if (e.key === " " && e.target.tagName !== "BUTTON") $("play").click();
    else return;
    e.preventDefault();
  };
  for (const [i, t] of show.entries()) {
    const tab = document.createElement("button");
    tab.textContent = number(i + 1) + "    " + t.title;
    tab.onclick = () => switchTo(i);
    $("tabs").append(tab);
  }
  $("recommend").textContent = show.find((t) => t.id === recommend).title;
  $("why").textContent = why;
  switchTo(0);
}
function auditionPage(book) {
  const data = JSON.stringify(book).replaceAll("<", "\\u003c");
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Comp Room \xB7 Direction study</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#171817;color:#f8f4e8;font:15px/1.48 system-ui,sans-serif}main{max-width:1200px;margin:auto;padding:0 4vw 28px}
header,footer,.transport,.time{display:flex;align-items:center;justify-content:space-between;gap:10px}
header{padding:24px 0;border-bottom:1px solid #454641;font:600 19px Georgia}
small,.time,summary,footer{font:11px/1.5 ui-monospace,monospace;color:#bbb9ae;text-transform:uppercase;letter-spacing:1.2px}
header small{color:#d5f593}.grid{display:grid;grid-template-columns:1.25fr 1fr;gap:5%;align-items:start}
.stage{background:#101110;display:grid;place-items:center}canvas{max-width:100%;max-height:60vh;cursor:pointer}
button{font:500 13px system-ui;cursor:pointer;background:#282a28;color:inherit;border:1px solid #41433e;border-radius:7px;padding:10px 13px}
button:hover,button:focus-visible{border-color:#d5f593}button[aria-pressed=true],#play,#save{background:#d5f593;color:#131811;border-color:transparent}
nav{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:20px 0}nav button{padding:14px;white-space:pre-wrap;text-align:left}
h1{font:normal clamp(32px,4vw,56px)/1.04 Georgia;margin:12px 0;letter-spacing:-1.4px}p{color:#cdcdc3;margin:6px 0 18px;overflow-wrap:anywhere}
#story{font:20px/1.35 Georgia;color:#faf4df}#cue{min-height:50px}details{border-block:1px solid #3a3d37;padding:15px 0;margin:18px 0}
summary{cursor:pointer;color:#d5f593}h2{font:normal 23px Georgia;margin-bottom:6px}#cuts,.transport{display:flex;gap:6px;flex-wrap:wrap;justify-content:start}
#cuts button{font:12px ui-monospace,monospace}#cuts button[aria-current=true]{border-color:#d5f593;color:#d5f593}input{display:block;width:100%;margin:16px 0;accent-color:#d5f593}.time{margin:10px 0}
footer{margin-top:24px;border-top:1px solid #454641;padding-top:16px}#play{min-width:70px}section,aside{min-width:0}
@media(max-width:760px){main{max-width:550px}.grid{display:block}header{padding:16px 0}nav{margin:12px 0}nav button,button{padding:9px 7px;font-size:12px}canvas{max-height:54vh}aside{margin-top:24px}footer{font-size:9px}#play{min-width:52px}}
</style>
<main><header>Comp Room <small>Direction study &nbsp; / &nbsp; 03</small></header>
<nav id="tabs" aria-label="Directions"></nav>
<div class="grid"><section><div class="stage"><canvas id="frame" aria-label="Animated sketch"></canvas></div>
<div class="time"><span id="clock"></span><span id="counter"></span></div>
<input id="scrub" type="range" min="0" step="1" aria-label="Frame">
<div class="transport"><button id="play">Play</button><button id="opener">Play opening</button><button id="mute">Mute</button><button id="subs">Hide captions</button></div>
</section><aside><small>Motion sketch</small><h1 id="name"></h1><p id="story"></p>
<small>Payoff</small><p id="payoff"></p><small>Watch for</small><p id="risk"></p>
<div id="cuts"></div><p id="cue"></p>
<details><summary>Director\u2019s pick</summary><h2 id="recommend"></h2><p id="why"></p></details>
<button id="save">Save this choice \u2193</button></aside></div>
<footer><span>1 \u2013 3 &nbsp; Switch ideas</span><span>\u2190 \u2192 &nbsp; Step</span><span>Local sketch</span></footer></main>
<script>(${playbook.toString()})(${data})</script></html>`;
}

// ../studio/director.mjs
var need3 = (ok, msg) => {
  if (!ok) throw new TypeError(msg);
};
var list2 = (a, min, max) => Array.isArray(a) && a.length >= min && a.length <= max;
var label2 = (x) => typeof x === "string" && x.trim() && x.length <= 500 && !/[\u0000-\u001f]/.test(x);
var ink = (x) => typeof x === "string" && /^#[\da-f]{6}$/i.test(x);
var id2 = (x) => typeof x === "string" && /^[a-z][a-z0-9-]{0,39}$/.test(x) && x !== "constructor";
var bounded = (x) => Number.isFinite(x) && Math.abs(x) <= 1e5;
var integer2 = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
var hash3 = (x) => sha2(JSON.stringify(x));
function clock(score, t, end = false) {
  const token2 = typeof t === "string" && /^w(\d+)([+-]\d+)?$/.exec(t);
  const f = token2 ? score.words[+token2[1]]?.f + Number(token2[2] ?? 0) : t;
  need3(integer2(f, 0, score.format.frames - (end ? 0 : 1)), "Invalid frame or word anchor " + t);
  return f;
}
function artwork(parts) {
  need3(list2(parts, 1, 200), "Use filled or stroked vector parts.");
  for (const part of parts) {
    need3(
      list2(part, 3, 3) && ink(part[0]) && bounded(part[1]) && part[1] >= 0 && list2(part[2], 1, 1e3),
      "Each part needs a hex colour, stroke width and shapes."
    );
    for (const op of part[2]) {
      need3(
        Array.isArray(op) && (op[0] === "p" && op.length === 2 && list2(op[1], 2, 2e3) && op[1].every((v) => list2(v, 2, 2) && v.every(bounded)) || ["r", "e"].includes(op[0]) && op.length === 5 && op.slice(1).every(bounded) && op[3] > 0 && op[4] > 0),
        "Expected a rectangle, ellipse or point path."
      );
    }
  }
  return parts;
}
function motion2(poses, score, span2, linear) {
  need3(list2(poses, 1, 1e3), "Each layer needs at least one pose.");
  const tracks = { position: [], scale: [], rotation: [], opacity: [] };
  let prev;
  for (const pose of poses) {
    need3(list2(pose, 3, 7) && pose.slice(1).every(bounded), "Pose needs frame, x, y and optional scale, angle, opacity and height.");
    const [time, x, y, s = 100, r = 0, a = 100, sy = s] = pose;
    const f = clock(score, time, true), v = [x, y, s, sy, r, a];
    need3(
      f >= span2[0] && f <= span2[1] && (!prev || f > prev.f) && a >= 0 && a <= 100,
      "Order distinct poses inside the layer span. Opacity is 0 to 100."
    );
    const steps = !prev || linear ? 1 : Math.min(12, f - prev.f);
    for (let j = 1; j <= steps; j++) {
      const k = prev ? prev.f + Math.round((f - prev.f) * j / steps) : f;
      const u = prev ? (k - prev.f) / (f - prev.f) : 1, t = u * u * (3 - 2 * u);
      const [X, Y, S, H, R, A] = j === steps ? v : v.map((z, i) => Math.round((prev.v[i] + (z - prev.v[i]) * t) * 1e4) / 1e4);
      tracks.position.push([k, X, Y]);
      tracks.scale.push([k, S, H]);
      tracks.rotation.push([k, R]);
      tracks.opacity.push([k, A]);
    }
    prev = { v, f };
  }
  for (const [key, rows] of Object.entries(tracks)) {
    if (rows.every((row) => row.slice(1).every((v, i) => v === rows[0][i + 1]))) tracks[key] = [rows[0]];
  }
  return tracks;
}
function makeLayer(d, score, art, media = false) {
  const { width: w, frames } = score.format;
  need3(id2(d?.id), "Expected an artwork ID.");
  const span2 = d.span === void 0 ? [0, frames] : d.span;
  need3(list2(span2, 2, 2), "Expected a two-frame range for " + d.id);
  const range = [clock(score, span2[0]), clock(score, span2[1], true)];
  need3(range[0] < range[1], "Empty layer " + d.id);
  const layer = { id: d.id, name: d.id, span: range, ...motion2(d.poses, score, range, d.linear === true) };
  if (media) return layer;
  if (d.text !== void 0) {
    const { size, color, font, face, maxWidth = w * 0.84 } = d;
    need3(!d.parts && label2(d.text) && bounded(size) && size >= 1 && ink(color) && label2(font) && label2(face) && bounded(maxWidth) && maxWidth > 0, "Text needs copy, size, colour, font, face and optional maxWidth.");
    layer.text = d.text;
    layer.style = { size, color, font, face, maxWidth };
  } else {
    art[d.id] = artwork(d.parts);
    layer.art = d.id;
  }
  return layer;
}
function picture(score, idea, cut, captions) {
  const { width: w, height: h, frames } = score.format;
  const layers = [], art = {}, seen = /* @__PURE__ */ new Set(), side = Math.min(w, h);
  const add = (d) => {
    need3(!seen.has(d?.id), "Expected a distinct artwork ID.");
    const layer = makeLayer(d, score, art);
    seen.add(d.id);
    layers.push(layer);
  };
  need3(ink(idea.background) && list2(idea.layers, 1, 1200), "Supply a background and original animation layers.");
  add({ id: "ground", parts: [[idea.background, 0, [["r", 0, 0, w, h]]]], poses: [[0, 0, 0]] });
  for (const layer of idea.layers) add(layer);
  const action = layers.slice(1);
  for (const shot of cut.shots) {
    need3(
      action.some((l) => l.span[0] <= shot.hit && l.span[1] >= shot.read[1]),
      "Sketch the read in " + shot.id + ". No artwork covers it."
    );
  }
  need3(
    action.some((l) => ["position", "scale", "rotation", "opacity"].some((k) => l[k].length > 1)),
    "Each treatment needs actual motion."
  );
  const signature = hash3(action.map((l) => [
    l.span,
    l.position,
    l.scale,
    l.rotation,
    l.opacity,
    l.art ? art[l.id].map(([, width, ops]) => [width, ops]) : l.text
  ]));
  if (idea.captions) {
    const { font, face, color, size = side * 0.054, y = h * 0.83 } = idea.captions;
    for (const [i, { text, span: [a, b] }] of captions.entries()) {
      const land = Math.min(Math.round(0.12 * score.format.rate[0] / score.format.rate[1]), Math.floor((b - a) / 4));
      const poses = land > 1 ? [[a, w / 2, y + size * 0.2, 98, 0, 55, 90], [a + land, w / 2, y]] : [[a, w / 2, y]];
      add({ id: "caption-" + i, text, span: [a, b], poses, font, face, color, size, maxWidth: w * 0.82 });
    }
  }
  const markers = cut.markers.map((m) => ({ f: m.frame, label: m.notes.join(" / ") }));
  const graph = seal({
    kind: "animatic",
    schema: 1,
    revision: 1,
    root: "Sketch " + idea.id + " " + hash3([score.hash, idea]).slice(0, 10),
    planHash: cut.hash,
    sceneHash: score.hash,
    format: { ...score.format, audioHz: 48e3 },
    layers,
    art,
    markers,
    landmarks: [],
    warnings: ["Timing sketch. Verify the art, font metrics and final plates separately."]
  });
  need3(Buffer.byteLength(print(graph)) < 4e6, "Sketch exceeds the native 4 MB limit. Simplify the motion.");
  return { graph, signature };
}
function treatment(score, t, maxCuts) {
  need3(
    id2(t?.id) && [t.title, t.premise, t.risk, t.payoff].every(label2) && list2(t.beats, 1, 250),
    "Name each idea, premise, risk, payoff and beats."
  );
  const cues2 = [], events = [], hits = [], edits = {};
  const beats = t.beats.map((b) => {
    const { at, start, sound: cue, ...beat } = b;
    const frame2 = clock(score, at);
    cues2.push({ id: b.id, frame: frame2 });
    if (cue) {
      need3(
        ["wood", "paper", "metal"].includes(cue.material) && Number.isFinite(cue.gainDb),
        "Choose a material and gainDb for a contact."
      );
      events.push({ id: b.id, hit: frame2, span: [frame2, frame2 + 1] });
      hits.push({ id: b.id, object: b.subject, verb: "contact", cue: cue.material, f: frame2, sample: Math.round(frame2 * score.format.rate[1] * 48e3 / score.format.rate[0]) });
      edits[b.id] = { gainDb: cue.gainDb };
    }
    return { ...beat, cue: b.id, lead: frame2 - clock(score, start) };
  });
  const reel = { schema: 1, intent: t.intent, format: score.format, mix: true, maxCuts, cues: cues2, beats };
  const cut = direct(reel);
  const captions = phrases(score.words, score.format, t.breaks, t.keepWithPrevious);
  const { graph, signature } = picture(score, t, cut, captions);
  const audio = { scene: { format: graph.format, id: t.id, events, revision: 1 }, hash: cut.hash, hits, contacts: [] };
  return { graph, signature, reel, cut, captions, audio, edits };
}
function compileIdeas(score, ideas) {
  verify(score, "spot");
  need3(ideas?.schema === 1 && ideas.spot === score.hash, "These directions belong to another take or brief.");
  const { treatments: treatments2, recommend, why, maxCuts, opening } = ideas;
  need3(list2(treatments2, 3, 3) && new Set(treatments2.map((t) => t?.id)).size === 3 && treatments2.some((t) => t?.id === recommend) && label2(why), "Give three distinct directions, one recommendation and the reason.");
  need3(integer2(opening, 1, score.format.frames), "Choose an opening length in frames.");
  const builds = treatments2.map((t) => treatment(score, t, maxCuts));
  need3(new Set(builds.map((b) => b.signature)).size === 3, "A recolour is not a new action. Change the storyboard.");
  return builds;
}
async function dialogue(root, score) {
  const path = join4(root, "voice.wav");
  need3((await lstat4(path)).isFile(), "Keep the original voice beside the score.");
  const bytes = await readFile4(path);
  need3(sha2(bytes) === score.dialogue.sha256, "The dialogue changed. Start from a fresh spot.");
  return bytes;
}
function protectedArt(graph, from, to) {
  if (from === to) return [];
  function section(track2, a, b) {
    function at(t) {
      const j = track2.findIndex((row) => row[0] >= t);
      if (j < 0) return track2.at(-1).slice(1);
      if (!j || track2[j][0] === t) return track2[j].slice(1);
      const u = track2[j - 1], v = track2[j], k = (t - u[0]) / (v[0] - u[0]);
      return u.slice(1).map((x, i) => x + (v[i + 1] - x) * k);
    }
    return [at(a), ...track2.filter((k) => k[0] > a && k[0] < b - 1), at(b - 1), at(b - 0.75)];
  }
  const rows = [];
  for (const layer of graph.layers) {
    const a = Math.max(from, layer.span[0]), b = Math.min(to, layer.span[1]);
    if (a >= b) continue;
    rows.push([
      a,
      b,
      layer.text,
      layer.style,
      graph.art[layer.art],
      ...["position", "scale", "rotation", "opacity"].map((k) => section(layer[k], a, b))
    ]);
  }
  return rows;
}
function guard(original, trial, score, builds) {
  verify(original, "audition");
  verify(trial, "trial");
  const { format: format2, span: span2 } = trial.proposal ?? {};
  const frames = score.format.frames;
  need3(
    original.score.hash === score.hash && format2?.width === score.format.width && format2.height === score.format.height && format2.frames === frames && hash3(format2.rate) === hash3(score.format.rate) && list2(span2, 2, 2) && integer2(span2[0], 0, frames - 1) && integer2(span2[1], span2[0] + 1, frames),
    "Use the same performance, brief and format for a local trial."
  );
  const before = compileIdeas(score, original.ideas);
  const changed = [];
  for (const [i, b] of builds.entries()) {
    const old = before[i];
    need3(
      old.graph.hash === original.graphs[i] && old.audio.scene.id === b.audio.scene.id,
      "Keep the original build and direction order for a local trial."
    );
    if (old.graph.hash === b.graph.hash) continue;
    need3(
      hash3([b.audio, b.edits]) === hash3([old.audio, old.edits]),
      "The shot plan or soundtrack changed. Keep this correction visual."
    );
    for (const [start, end] of [[0, span2[0]], [span2[1], frames]]) {
      need3(
        hash3(protectedArt(old.graph, start, end)) === hash3(protectedArt(b.graph, start, end)),
        "Artwork changed outside the trial at [" + start + ", " + end + "). Check interpolated keys."
      );
    }
    changed.push(b.audio.scene.id);
  }
  need3(changed.length === 1, "Revise exactly one direction for this comparison.");
  return { original: original.hash, trial: trial.hash, span: span2, id: changed[0], next: "Recheck native pixels before comparing." };
}
async function audition(score, ideas, root, original, trial) {
  const builds = compileIdeas(score, ideas);
  const voice = await dialogue(root, score);
  const repair = original !== void 0 || trial !== void 0 ? guard(original, trial, score, builds) : void 0;
  const record3 = seal({ kind: "audition", schema: 1, score, ideas, graphs: builds.map((b) => b.graph.hash), repair });
  const files = { "audition.json": print(record3), "voice.wav": voice };
  const show = builds.map(({ graph, cut, audio, edits }, i) => {
    const { id: id3, title, premise, risk, payoff } = ideas.treatments[i];
    const track2 = "track-" + i + ".wav";
    files[track2] = sound(audio, { dialogue: voice, edits }).files["mix.wav"];
    return { id: id3, title, premise, risk, payoff, track: track2, graph, shots: cut.shots };
  });
  files["index.html"] = auditionPage({ show, opening: ideas.opening, recommend: ideas.recommend, why: ideas.why, hash: record3.hash });
  return files;
}
async function develop(record3, pick, root) {
  verify(record3, "audition");
  if (pick?.kind === "directed-pick") verify(pick, "directed-pick");
  const { score, ideas } = record3;
  const selection = pick === void 0 ? "recommendation" : "saved-choice";
  if (pick === void 0) {
    const i = ideas.treatments.findIndex((t) => t.id === ideas.recommend);
    pick = { schema: 1, audition: record3.hash, graph: record3.graphs[i], id: ideas.recommend };
  }
  const index2 = ideas.treatments.findIndex((t) => t.id === pick?.id);
  need3(
    index2 >= 0 && pick.schema === 1 && pick.audition === record3.hash && pick.graph === record3.graphs[index2],
    "Wrong or stale selection. Use the matching audition and saved pick."
  );
  const { graph, reel, cut, captions, audio, edits } = compileIdeas(score, ideas)[index2];
  need3(graph.hash === pick.graph, "The sketch compiler changed. Screen the new directions.");
  const voice = await dialogue(root, score);
  const { manifest, files } = sound(audio, { dialogue: voice, edits });
  const preview2 = await readFile4(join4(root, "track-" + index2 + ".wav"));
  need3(sha2(preview2) === manifest.master.sha256, "The screening mix changed. Rebuild from the original spot.");
  const work = cut.shots.map((s, i) => {
    const outgoing = cut.bridges.find((b) => b.from === s.id);
    return {
      ...s,
      localHit: s.hit - s.start,
      role: "art-" + s.id,
      heard: score.words.filter((w) => w.f >= s.start && w.f < s.end).map((w) => w.w).join(" "),
      incoming: cut.bridges.find((b) => b.to === s.id) ?? null,
      outgoing: outgoing ?? null,
      previous: cut.shots[i - 1]?.id ?? null
    };
  });
  const seams = [...new Set(cut.shots.slice(1).flatMap((s) => [-2, -1, 0, 1].map((i) => s.start + i)).filter((f) => f >= 0 && f < score.format.frames))];
  const handoff = {
    schema: 1,
    stage: "animatic",
    approval: null,
    selection,
    pick,
    repair: record3.repair?.id === pick.id ? record3.repair : void 0,
    brief: score.brief,
    source: score.source,
    recommended: ideas.recommend,
    why: ideas.why,
    cut: cut.hash,
    mix: manifest.master.sha256,
    holdLastFrame: score.hold,
    checkOnsets: score.timing,
    transcription: score.transcription,
    work,
    sources: cut.sources,
    inspect: [.../* @__PURE__ */ new Set([...cut.inspect, ...seams, score.picture - 1])].sort((a, b) => a - b),
    next: "Inspect the sketch. Build the original artwork and verified sources before final assembly."
  };
  const board2 = {
    schema: 1,
    id: "study-" + record3.hash.slice(0, 16),
    revision: 1,
    rate: score.format.rate,
    directions: [{
      id: pick.id,
      title: ideas.treatments[index2].title.slice(0, 290),
      clip: "sketch.mp4",
      frames: score.format.frames,
      label: "Native timing study",
      objects: [...new Set(work.map((s) => s.subject))],
      chapters: work.map((s) => ({ frame: s.hit, title: (s.id + " / " + s.action).slice(0, 290) }))
    }]
  };
  return {
    ...files,
    "board.json": print(board2),
    "sound.json": print(manifest),
    "graph.json": print(graph),
    "cut.json": print(cut),
    "reel.json": print(reel),
    "captions.json": print(captions),
    "captions.srt": subtitles(captions, score.format),
    "production.json": print(handoff)
  };
}

// ../studio/run.mjs
import { createHash as createHash10, randomUUID } from "node:crypto";
import { createReadStream as createReadStream2 } from "node:fs";
import { lstat as lstat5, readFile as readFile5, readdir, realpath as realpath2 } from "node:fs/promises";
import { dirname as dirname2, join as join5, resolve, basename } from "node:path";
var hash4 = (data) => createHash10("sha256").update(JSON.stringify(data)).digest("hex");
var seal2 = (data) => ({ ...data, hash: hash4(data) });
var int = (x, min = 0) => Number.isSafeInteger(x) && x >= min;
var label3 = (x) => typeof x === "string" && x.trim() === x && x && x.length <= 1024 && !/[\u0000-\u001f]/.test(x);
var leaf = (x) => label3(x) && !/[\\/:]/.test(x) && !x.startsWith(".");
function check(ok, reason, exitCode = 2) {
  if (!ok) throw Object.assign(new Error(reason), { exitCode });
}
function exact(obj, keys) {
  check(
    obj && typeof obj === "object" && !Array.isArray(obj) && Object.keys(obj).every((k) => keys.includes(k)),
    "Unexpected fields in local run data."
  );
}
async function fingerprint(root, file) {
  check(leaf(file), "Use a local filename.");
  const path = join5(root, file);
  const stat = await lstat5(path).catch(() => null);
  check(stat?.isFile() && stat.size > 0, "Missing, linked or empty media or artifact: " + file, 3);
  const sum = createHash10("sha256");
  for await (const chunk of createReadStream2(path)) sum.update(chunk);
  return { file, bytes: stat.size, sha256: sum.digest("hex") };
}
async function vacant(root, file) {
  try {
    await lstat5(join5(root, file));
  } catch (error) {
    if (error.code === "ENOENT") return;
    throw error;
  }
  check(false, "Output already exists: " + file, 3);
}
async function begin(job, source, out) {
  exact(job, ["schema", "owner", "controller", "build", "project", "approved", "limits", "inputs", "playable", "steps"]);
  const { schema, owner, controller, build, project, limits, inputs, steps, approved, playable } = job;
  check(
    schema === 1 && [owner, controller, build, project].every(label3) && typeof approved === "boolean",
    "Supply schema 1, owner, controller, build, exact project identity and approval state."
  );
  exact(limits, ["cents", "ms", "attempts"]);
  check(int(limits.cents) && int(limits.ms, 1) && int(limits.attempts, 1), "Invalid cost, wall time or attempt limit.");
  check(Array.isArray(inputs) && inputs.length > 0 && inputs.every(leaf) && new Set(inputs).size === inputs.length && (playable === void 0 || inputs.includes(playable)), "Name distinct local inputs including any prior playable.");
  check(Array.isArray(steps) && steps.length && steps.length <= 500, "Supply 1 to 500 operations.");
  const root = await realpath2(dirname2(resolve(source))), files = new Set(inputs), ids2 = /* @__PURE__ */ new Set();
  const directory = join5(await realpath2(dirname2(resolve(out))), basename(out));
  for (const step of steps) {
    exact(step, ["id", "before", "after", "ms", "cents", "group", "output", "playable"]);
    check(
      [step.id, step.before, step.after].every(label3) && step.before !== step.after && !ids2.has(step.id) && int(step.ms, 1) && int(step.cents) && (step.group === void 0 || label3(step.group)),
      "Each operation needs a unique ID, distinct before/after states and integer upper bounds."
    );
    ids2.add(step.id);
    if (step.output !== void 0) {
      check(leaf(step.output) && !files.has(step.output) && join5(root, step.output) !== directory, "Unsafe or reused output name.");
      await vacant(root, step.output);
      files.add(step.output);
    }
    check(step.playable === void 0 || typeof step.playable === "boolean" && step.output, "Playable steps require an output.");
  }
  const media = [];
  for (const file of inputs) media.push(await fingerprint(root, file));
  return seal2({ schema: 1, run: randomUUID(), root, directory, started: Date.now(), job, media });
}
async function unseal(file) {
  let record3;
  try {
    if ((await lstat5(file)).isFile()) record3 = JSON.parse(await readFile5(file, "utf8"));
  } catch {
  }
  check(record3 && typeof record3 === "object", "Unreadable journal. Inspect before recovery.", 3);
  const { hash: digest5, ...data } = record3;
  check(digest5 === hash4(data), "Journal digest changed. Inspect before recovery.", 3);
  return record3;
}
function operation(run2, index2) {
  return hash4([run2.hash, index2, run2.job.steps[index2].id]);
}
async function history(file) {
  const run2 = await unseal(file);
  check(
    basename(file) === "run.json" && await realpath2(dirname2(file)) === run2.directory,
    "Wrong run directory.",
    3
  );
  const names = (await readdir(run2.directory)).filter((n) => /^\d+\.json$/.test(n)).sort();
  let last = run2, index2 = 0, phase = "planned", reserved = 0, attempts = 0, stopped;
  let playable = run2.job.playable;
  const media = [...run2.media], receipts = [], timings = /* @__PURE__ */ new Map();
  for (const [i, n] of names.entries()) {
    const record3 = await unseal(join5(run2.directory, n)), step = run2.job.steps[index2];
    check(
      n === filename(i + 1) && step && record3.op === operation(run2, index2) && record3.parent === last.hash && record3.at >= (last.at ?? run2.started) && (phase === "planned" && record3.phase === "sent" || phase === "sent" && ["observed", "unresolved"].includes(record3.phase) || phase === "observed" && ["verified", "unresolved"].includes(record3.phase)),
      "Broken run sequence. Inspect before recovery.",
      3
    );
    last = record3;
    phase = record3.phase;
    if (phase === "sent") {
      attempts++;
      reserved += step.cents;
    } else if (phase === "verified") {
      if (record3.artifact) media.push(record3.artifact);
      if (step.playable) playable = record3.artifact.file;
      receipts.push({ step: step.id, op: record3.op, receipt: n, hash: record3.hash });
      if (step.group) {
        const times = timings.get(step.group) ?? [];
        times.push(record3.ms);
        timings.set(step.group, times);
        if (times.length >= 3 && times.slice(-2).every((t) => t > times[0] * 2))
          stopped = "Two successive builds took over twice the first duration in " + step.group + ". Reduce and inspect.";
      }
      index2++;
      phase = "planned";
    }
  }
  return { run: run2, last, step: run2.job.steps[index2], index: index2, phase, reserved, attempts, receipts, media, playable, stopped, seq: names.length };
}
var filename = (n) => String(n).padStart(6, "0") + ".json";
async function status(h) {
  const { run: run2, last, step, index: index2, phase, reserved, attempts, receipts, media, playable, stopped } = h;
  const { limits } = run2.job;
  const result = {
    schema: 1,
    run: run2.run,
    op: step ? operation(run2, index2) : null,
    step: step?.id ?? null,
    phase: step ? phase : "complete",
    reservedCents: reserved,
    attempts,
    receipts,
    playable: playable ?? null,
    dispatch: false
  };
  const stop2 = (reason) => ({ ...result, next: "stop", reason });
  if (phase === "unresolved") return stop2(last.reason);
  try {
    for (const input of media) {
      const found = await fingerprint(run2.root, input.file);
      if (found.sha256 !== input.sha256) return stop2("Changed input or artifact: " + input.file);
    }
    if (phase === "observed" && last.artifact) {
      const found = await fingerprint(run2.root, last.artifact.file);
      if (found.sha256 !== last.artifact.sha256) return stop2("Output changed after observation. Inspect before recovery.");
    }
    if (phase === "sent") return { ...result, next: "inspect", reason: "Possible write. Inspect the live result. Never resend." };
    if (phase === "observed") return { ...result, next: "verify", reason: "Verify observed state again. Do not dispatch." };
    if (stopped) return stop2(stopped);
    if (!step) return { ...result, next: "done" };
    if (!run2.job.approved) return stop2("Approval is missing.");
    if (step.output) await vacant(run2.root, step.output);
    if (attempts >= limits.attempts) return stop2("Attempt cap reached.");
    if (reserved + step.cents > Math.floor(limits.cents * 0.75)) return stop2("Cost cap including the review reserve.");
    const now = Date.now();
    if (now < (last.at ?? run2.started) || now - run2.started + step.ms > Math.floor(limits.ms * 0.75))
      return stop2("Clock changed or insufficient wall time including the review reserve.");
  } catch (error) {
    return stop2(error.message);
  }
  return { ...result, next: "preflight", reason: "Inspect exact project, inputs, permission and preconditions before dispatch." };
}
async function resume(file) {
  return status(await history(file));
}
async function checkpoint(file, event, publish2) {
  const h = await history(file), { run: run2, step, last, phase, seq } = h;
  const { job } = run2;
  exact(event, ["op", "phase", "project", "owner", "controller", "build", "state", "ms", "reason"]);
  check(step && event.op === operation(run2, h.index), "Stale or completed operation. Resume first.", 3);
  check(
    ["owner", "build", "controller", "project"].every((k) => event[k] === job[k]),
    "Project, owner, build or controller changed. Inspect before recovery.",
    3
  );
  const next = event.phase, unresolved = next === "unresolved";
  check(phase === "planned" && next === "sent" || phase === "sent" && (next === "observed" || unresolved) || phase === "observed" && (next === "verified" || unresolved), "Transition refused. Resume and inspect. Do not retry a write.", 3);
  const record3 = { op: event.op, phase: next, parent: last.hash };
  if (unresolved) {
    check(label3(event.reason), "Describe the uncertain result.");
    record3.reason = event.reason;
  } else {
    check(
      event.state === (next === "sent" ? step.before : step.after),
      "Live state does not match. Stop and inspect. Mark an ambiguous write unresolved.",
      3
    );
    const view2 = await status(h);
    check(view2.next !== "stop", view2.reason, 3);
    record3.state = event.state;
    if (next === "observed") {
      check(int(event.ms, 1), "Report measured elapsed milliseconds.");
      record3.ms = event.ms;
      if (step.output) record3.artifact = await fingerprint(run2.root, step.output);
    }
    if (next === "verified") {
      record3.ms = last.ms;
      if (last.artifact) record3.artifact = last.artifact;
    }
  }
  record3.at = Date.now();
  check(record3.at >= (last.at ?? run2.started), "Clock moved backwards. Inspect before recovery.", 3);
  const name2 = filename(seq + 1);
  await publish2(join5(run2.directory, name2), JSON.stringify(seal2(record3), null, 2) + "\n");
  return { op: event.op, phase: next, record: name2, dispatch: next === "sent" };
}

// ../studio/lesson.mjs
import { execFile as execFile3 } from "node:child_process";
import { createHash as createHash11 } from "node:crypto";
import { open, lstat as lstat6 } from "node:fs/promises";
import { join as join6 } from "node:path";
import { promisify as promisify3 } from "node:util";
var execute2 = promisify3(execFile3);
var hash5 = (data) => createHash11("sha256").update(data).digest("hex");
var seal3 = (body2) => ({ ...body2, hash: hash5(JSON.stringify(body2)) });
var integer3 = (n, limit) => Number.isSafeInteger(n) && n >= 0 && n < limit;
var requireValue2 = (ok, msg) => {
  if (!ok) throw new TypeError(msg);
};
var conflict = (msg) => {
  throw Object.assign(new TypeError(msg), { exitCode: 3 });
};
var distinct = (a) => Array.isArray(a) && a.length > 0 && a.length === new Set(a).size;
function validate2(p) {
  const { frames, width, height, rate } = p?.format ?? {};
  requireValue2(p?.schema === 1 && integer3(p.revision, 1e9) && p.revision > 0 && integer3(frames, 1e7) && [width, height].every((n) => integer3(n, 8193) && n > 0) && Array.isArray(rate) && rate.length === 2 && rate.every((n) => integer3(n, 1e7) && n > 0), "Use a versioned proposal with a frame count, dimensions and rational rate.");
  requireValue2(["interpretation", "taste", "defect"].includes(p.kind), "Separate interpretation, taste and confirmed defect.");
  for (const key of ["id", "account", "observation", "evidence", "change", "preserve", "principle", "question", "criterion"])
    requireValue2(typeof p[key] === "string" && p[key].trim() && p[key].length <= 4e3, "Supply " + key + ".");
  requireValue2(Array.isArray(p.span) && p.span.length === 2 && p.span.every((f) => integer3(f, frames + 1)) && p.span[0] < p.span[1], "Choose one bounded edit span.");
  const inside2 = (f) => f >= p.span[0] && f < p.span[1];
  requireValue2(
    distinct(p.controls) && p.controls.every((f) => integer3(f, frames) && !inside2(f)) && (!p.span[0] || p.controls.includes(p.span[0] - 1)) && (p.span[1] === frames || p.controls.includes(p.span[1])),
    "Protect distinct frames outside the edit, including the immediately adjacent frames."
  );
  requireValue2(Array.isArray(p.tests) && distinct(p.tests.map((t) => t.id)), "Supply distinct tests for the same fix.");
  const samples = new Set(p.controls);
  for (const t of p.tests) {
    requireValue2(typeof t.id === "string" && t.id.trim() && t.id.length <= 80 && distinct(t.frames) && t.frames.every((f) => integer3(f, frames) && inside2(f)), "Test frames must be inside the change.");
    region(t.rect);
    for (const f of t.frames) samples.add(f);
    requireValue2(["color-share", "mean-luma", "edge-contrast"].includes(t.metric) && [t.min ?? 0, t.max ?? 1].every((v) => Number.isFinite(v) && v >= 0 && v <= 1) && (t.min ?? 0) <= (t.max ?? 1) && ((t.min ?? 0) > 0 || (t.max ?? 1) < 1), "Specify a metric and meaningful 0 to 1 bounds.");
    if (t.metric === "color-share")
      requireValue2([t.low, t.high].every((c) => Array.isArray(c) && c.length === 3 && c.every((v) => integer3(v, 256))) && t.low.every((v, i) => v <= t.high[i]), "Supply ordered RGB byte bounds.");
  }
  requireValue2(samples.size <= 500, "Limit each trial to 500 explicit frame samples.");
  return [...samples].sort((a, b) => a - b);
}
async function pixels(root, frame2, { width, height }) {
  const file = join6(root, "f-" + frame2 + ".png");
  let stat;
  try {
    stat = await lstat6(file);
  } catch {
  }
  if (!stat?.isFile()) conflict("Missing or linked full-size PNG at frame " + frame2 + ".");
  const header = Buffer.alloc(24);
  const handle = await open(file, "r");
  try {
    await handle.read(header, 0, 24, 0);
  } finally {
    await handle.close();
  }
  if (header.toString("hex", 0, 8) !== "89504e470d0a1a0a" || header.readUInt32BE(16) !== width || header.readUInt32BE(20) !== height) conflict("Wrong frame size or file format at " + frame2 + ".");
  const size = width * height * 3;
  const { stdout } = await execute2("ffmpeg", [
    "-v",
    "error",
    "-protocol_whitelist",
    "file",
    "-f",
    "png_pipe",
    "-i",
    file,
    "-frames:v",
    "1",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgb24",
    "pipe:1"
  ], { encoding: "buffer", maxBuffer: size + 4096, timeout: 3e4 });
  if (stdout.length !== size) conflict("Incomplete decode at frame " + frame2 + ".");
  return stdout;
}
function measure(rgb, { width, height }, test) {
  const [x, y, w, h] = test.rect;
  const x0 = Math.floor(x * width), y0 = Math.floor(y * height);
  const x1 = Math.min(width, Math.ceil((x + w) * width)), y1 = Math.min(height, Math.ceil((y + h) * height));
  let total = 0, count = 0;
  const light = (i) => (0.2126 * rgb[i] + 0.7152 * rgb[i + 1] + 0.0722 * rgb[i + 2]) / 255;
  for (let row = y0; row < y1; row++) for (let col = x0; col < x1; col++) {
    const i = (row * width + col) * 3;
    if (test.metric === "edge-contrast") {
      if (col > x0) {
        total += Math.abs(light(i) - light(i - 3));
        count++;
      }
      if (row > y0) {
        total += Math.abs(light(i) - light(i - 3 * width));
        count++;
      }
    } else {
      count++;
      if (test.metric === "mean-luma") total += light(i);
      else if (test.low.every((min, j) => rgb[i + j] >= min && rgb[i + j] <= test.high[j])) total++;
    }
  }
  requireValue2(count > 0, "No measurable pixels in the selected region.");
  return total / count;
}
async function sample(p, root) {
  const frames = validate2(p), digests = [], measurements = [];
  for (const frame2 of frames) {
    const bytes = await pixels(root, frame2, p.format);
    digests.push({ frame: frame2, rgb: hash5(bytes) });
    for (const test of p.tests.filter((t) => t.frames.includes(frame2))) {
      const value = measure(bytes, p.format, test);
      measurements.push({ id: test.id, frame: frame2, value, within: value >= (test.min ?? 0) && value <= (test.max ?? 1) });
    }
  }
  return { digests, measurements };
}
async function critique(proposal, root) {
  const baseline = await sample(proposal, root);
  if (!baseline.measurements.some((m) => !m.within))
    conflict("The baseline already meets these measurements. Do not prescribe this change from this test.");
  const chapters = baseline.measurements.filter((m) => !m.within).map((m) => ({
    frame: m.frame,
    title: "F" + m.frame + " \xB7 " + m.id + " \xB7 check the original",
    rect: proposal.tests.find((t) => t.id === m.id).rect
  }));
  return seal3({ schema: 1, kind: "trial", proposal, baseline, chapters });
}
async function recheck(trial, root) {
  const { hash: digest5, ...data } = trial;
  if (trial.schema !== 1 || trial.kind !== "trial" || digest5 !== hash5(JSON.stringify(data)))
    conflict("Changed trial. Recover the original proposal and measurements.");
  const { proposal: p, baseline } = trial;
  const candidate = await sample(p, root);
  const changedControls = [], changedTests = [];
  for (const [i, entry] of candidate.digests.entries()) {
    if (baseline.digests[i].frame !== entry.frame) conflict("Wrong sample set.");
    if (baseline.digests[i].rgb !== entry.rgb)
      (p.controls.includes(entry.frame) ? changedControls : changedTests).push(entry.frame);
  }
  const violations = candidate.measurements.filter((m) => !m.within);
  const next = changedControls.length ? "protect-original" : violations.length ? "reconsider" : "blind-comparison";
  return seal3({
    schema: 1,
    kind: "recheck",
    trialHash: digest5,
    id: p.id,
    revision: p.revision,
    changedControls,
    changedTests,
    candidate,
    violations,
    next,
    question: p.question,
    criterion: p.criterion,
    approval: null
  });
}
function lesson(trial, result, verdict) {
  for (const [record3, kind] of [[trial, "trial"], [result, "recheck"]]) {
    const { hash: digest5, ...data } = record3;
    if (record3.kind !== kind || record3.schema !== 1 || digest5 !== hash5(JSON.stringify(data)))
      conflict("Changed " + kind + " record. Recover the original evidence.");
  }
  if (trial.hash !== result.trialHash || result.hash !== verdict?.resultHash)
    conflict("This verdict and the measured edit belong to different trials.");
  if (result.next !== "blind-comparison") conflict("Resolve the failed recheck before judging a preference.");
  requireValue2(
    verdict.schema === 1 && Array.isArray(verdict.viewers) && distinct(verdict.viewers.map((v) => v.id)),
    "Use a distinct local ID per viewer."
  );
  const text = (s) => typeof s === "string" && s.trim() && s.length <= 4e3;
  const readings = ["understood", "uncertain", "misread", "unjudged"];
  const viewers = verdict.viewers.map((v) => {
    requireValue2(
      text(v.id) && ["agent", "person"].includes(v.source) && text(v.method) && ["original", "candidate", "tie"].includes(v.pick) && text(v.reason) && ["original", "candidate"].every((k) => text(v[k]?.account) && readings.includes(v[k].reading)),
      "Keep each original and candidate account, viewing method, pick, reason and separate comprehension judgment."
    );
    return {
      id: v.id,
      source: v.source,
      method: v.method,
      pick: v.pick,
      reason: v.reason,
      original: { account: v.original.account, reading: v.original.reading },
      candidate: { account: v.candidate.account, reading: v.candidate.reading }
    };
  });
  const support = viewers.filter((v) => v.pick === "candidate" && v.candidate.reading === "understood");
  const unresolved = viewers.filter((v) => v.candidate.reading !== "understood").map((v) => v.id);
  const dissent = viewers.filter((v) => v.pick !== "candidate").map((v) => v.id);
  const p = trial.proposal;
  return seal3({
    schema: 1,
    kind: "lesson",
    scope: "project",
    resultHash: result.hash,
    id: p.id,
    revision: p.revision,
    question: p.question,
    criterion: p.criterion,
    viewers,
    unresolved,
    dissent,
    next: support.length === viewers.length ? "creator-review" : "keep-original",
    proposedPrinciple: p.principle,
    approval: null
  });
}

// ../studio/cli.mjs
var help = [
  "node scripts/studio.mjs spot <take.mov> --words <words.json> --brief <brief.txt> --out <new-folder>",
  "node scripts/studio.mjs spot <take.mov> --model <local.bin> [--language en] [--terms <names.json>] --brief <brief.txt> --out <new-folder>",
  "node scripts/studio.mjs audition <spot.json> --ideas <ideas.json> [--original <audition.json> --trial <trial.json>] --out <new-folder>",
  "node scripts/studio.mjs develop <audition.json> --pick <pick.json|recommended> --out <new-folder>",
  "node scripts/studio.mjs findings <plan.json> --checks <check.json> --out <new-findings.json>",
  "node scripts/studio.mjs critique <proposal.json> --frames <original-folder> --out <new-trial.json>",
  "node scripts/studio.mjs recheck <trial.json> --frames <candidate-folder> --out <new-result.json>",
  "node scripts/studio.mjs lesson <trial.json> --result <result.json> --verdict <verdict.json> --out <new-lesson.json>",
  "node scripts/studio.mjs direct <reel.json> --out <new-cut.json>",
  "node scripts/studio.mjs begin <job.json> --out <new-folder>",
  "node scripts/studio.mjs checkpoint <run.json> --event <event.json>",
  "node scripts/studio.mjs resume <run.json>",
  "node scripts/studio.mjs portrait <take.mov> --out <new-matte.mov> [--region x,y,width,height]",
  "node scripts/studio.mjs review <board.json> --out <new-folder>",
  "node scripts/studio.mjs request <review.json> --note <download.json> --out <new-request.json>",
  "node scripts/studio.mjs rank <options.json> --out <new-ranking.json> [--preferences <local-file.json>]",
  "node scripts/studio.mjs compare <treatments.json> --out <new-folder> [--audio <guide.wav> [--captions <cues.json>]]",
  "node scripts/studio.mjs select <treatments.json> --out <new-scene.json> [--direction <id>]",
  "node scripts/studio.mjs validate <scene.json>",
  "node scripts/studio.mjs plan <scene.json> --out <new-plan.json>",
  "node scripts/studio.mjs preview <plan.json> --out <new-folder>",
  "node scripts/studio.mjs compile <plan.json> --out <new-graph.json> [--root <unique-name>]",
  "node scripts/studio.mjs receipt <scene.json> --inspection <first-inspection.json> --out <new-receipt.json>",
  "node scripts/studio.mjs diff <receipt.json> <observed.json> <proposal.json> --out <new-patch.json>",
  "node scripts/studio.mjs sound <plan.json> --out <new-folder> [--dialogue <voice.wav>] [--edits <edits.json>] [--mute yes|no]"
].join("\n");
function reject(reason, code = 2) {
  throw Object.assign(new Error(reason), { exitCode: code });
}
async function publish(file, data) {
  const temp = file + "." + randomUUID2() + ".tmp";
  try {
    await writeFile2(temp, data, { flag: "wx", mode: 384, flush: true });
    await link2(temp, file);
  } finally {
    await unlink(temp).catch(() => {
    });
  }
}
async function writeFolder(out, files, entry) {
  await mkdir(out, { mode: 448 });
  const written = [];
  try {
    for (const name2 of [...Object.keys(files).filter((key) => key !== entry), entry]) {
      if (!/^[a-z0-9_-]+\.(?:wav|json|srt|txt|html|mp4|png|jpg)$/i.test(name2)) throw new Error("Unexpected output name.");
      const data = files[name2];
      const path = resolve2(out, name2);
      await publish(path, data);
      written.push(path);
    }
  } catch (error) {
    for (const path of written) await unlink(path).catch(() => {
    });
    await rmdir(out).catch(() => {
    });
    throw error;
  }
  console.log(resolve2(out, entry));
}
var board = (out, html) => writeFolder(out, { "index.html": html }, "index.html");
async function json(file) {
  try {
    return JSON.parse(await readFile6(file, "utf8"));
  } catch (error) {
    reject("Cannot read JSON input. " + error.message);
  }
}
function checked(scene, prefix = "") {
  const result = validate(scene);
  if (!result.ok) reject(prefix + JSON.stringify(result, null, 2));
  return result;
}
function treatments(input) {
  if (input?.schema !== 1 || !Array.isArray(input.treatments) || input.treatments.length !== 3)
    reject("Supply a schema 1 file with three treatments.");
  const ids2 = /* @__PURE__ */ new Set();
  for (const [index2, t] of input.treatments.entries()) {
    checked(t?.scene, "treatments[" + index2 + "].scene ");
    if (typeof t.title !== "string" || !t.title.trim() || ids2.has(t.id) || t.id !== t.scene.direction)
      reject("treatments[" + index2 + "] needs a title and a distinct id matching its scene direction.");
    ids2.add(t.id);
  }
  return input.treatments;
}
async function main(args) {
  const [op, source, ...rest] = args;
  if (args.length === 1 && ["-h", "--help"].includes(op)) return console.log(help);
  const flags = {
    compare: ["audio", "captions"],
    select: ["direction"],
    validate: [],
    plan: [],
    preview: [],
    compile: ["root"],
    spot: ["words", "brief", "model", "language", "terms"],
    audition: ["ideas", "original", "trial"],
    develop: ["pick"],
    findings: ["checks"],
    critique: ["frames"],
    recheck: ["frames"],
    lesson: ["result", "verdict"],
    receipt: ["inspection"],
    diff: [],
    sound: ["dialogue", "edits", "mute"],
    rank: ["preferences"],
    review: [],
    request: ["note"],
    portrait: ["region"],
    direct: [],
    begin: [],
    checkpoint: ["event"],
    resume: []
  };
  if (!Object.hasOwn(flags, op) || !source) reject(help);
  const inputs = op === "diff" ? rest.splice(0, 2) : [];
  if (op === "diff" && (inputs.length !== 2 || inputs.some((v) => v.startsWith("--")))) reject(help);
  const opts = /* @__PURE__ */ Object.create(null);
  for (let i = 0; i < rest.length; i += 2) {
    const name2 = rest[i].slice(2);
    if (!rest[i].startsWith("--") || !["out", ...flags[op]].includes(name2) || !rest[i + 1]?.trim() || rest[i + 1].startsWith("--") || opts[name2]) reject(help);
    opts[name2] = rest[i + 1];
  }
  if (op === "resume" || op === "checkpoint") {
    if (opts.out || op === "checkpoint" && !opts.event) reject(help);
    const state = op === "resume" ? await resume(resolve2(source)) : await checkpoint(resolve2(source), await json(opts.event), publish);
    console.log(JSON.stringify(state, null, 2));
    if (state.next === "stop") process.exitCode = 3;
    return;
  }
  if (op === "validate" ? rest.length : !opts.out) reject(help);
  if (opts.captions && !opts.audio) reject("--captions requires --audio");
  if (opts.mute && !["yes", "no"].includes(opts.mute)) reject("--mute expects yes or no");
  if (["spot", "audition", "develop"].includes(op)) {
    if (op === "spot" && (!opts.brief || !!opts.words === !!opts.model || !opts.model && (opts.language || opts.terms))) reject(help);
    if (op === "audition" && (!opts.ideas || !!opts.original !== !!opts.trial)) reject(help);
    if (op === "develop" && !opts.pick) reject(help);
    const root = dirname3(resolve2(source));
    let files;
    try {
      if (op === "spot") files = await spot(
        resolve2(source),
        opts.words && await json(opts.words),
        resolve2(opts.brief),
        opts.model && { model: resolve2(opts.model), language: opts.language, terms: opts.terms && await json(opts.terms) }
      );
      if (op === "audition") files = await audition(
        await json(source),
        await json(opts.ideas),
        root,
        opts.original && await json(opts.original),
        opts.trial && await json(opts.trial)
      );
      if (op === "develop") files = await develop(await json(source), opts.pick === "recommended" ? void 0 : await json(opts.pick), root);
    } catch (error) {
      if (error instanceof TypeError || error instanceof RangeError) reject(error.message);
      if (error.code === "ENOENT") reject("Missing local input or tool. Check the take, brief, audio, ffmpeg and ffprobe.", 3);
      throw error;
    }
    return writeFolder(resolve2(opts.out), files, { spot: "spot.json", audition: "index.html", develop: "production.json" }[op]);
  }
  if (op === "portrait") {
    await portrait(resolve2(source), resolve2(opts.out), opts.region);
    return console.log(resolve2(opts.out));
  }
  const input = await json(source);
  if (op === "validate") return console.log(JSON.stringify(checked(input)));
  const out = resolve2(opts.out);
  if (op === "begin") {
    const run2 = await begin(input, source, out);
    return writeFolder(out, { "run.json": JSON.stringify(run2, null, 2) + "\n" }, "run.json");
  }
  let result;
  if (op === "diff") {
    const [observed, proposal] = await Promise.all(inputs.map(json));
    try {
      result = diff(input, observed, proposal);
    } catch (error) {
      if (error instanceof TypeError || error instanceof RangeError) reject(error.message);
      throw error;
    }
    await publish(out, JSON.stringify(result, null, 2) + "\n");
    console.log(out);
    if (!result.ok) reject("Revision blocked. Inspect conflicts in the saved report before changing the project.", 3);
    return;
  }
  if (op === "compare") {
    const choices = treatments(input);
    const plans = choices.map((t) => plan(t.scene));
    let audio;
    if (opts.audio) {
      const captions = opts.captions && await json(opts.captions);
      let bytes;
      try {
        bytes = await readFile6(opts.audio);
      } catch (error) {
        reject("Cannot read audio. " + error.message);
      }
      audio = { src: "data:audio/wav;base64," + bytes.toString("base64"), captions };
    }
    let page2;
    try {
      page2 = compare(plans, choices.map((t) => t.title), audio);
    } catch (error) {
      if (error instanceof TypeError) reject(error.message);
      throw error;
    }
    return board(out, page2);
  }
  if (op === "review") {
    const libraryRoot = fileURLToPath(new URL("../library/", import.meta.url));
    const catalog = await json(resolve2(libraryRoot, "arsenal/catalog.json"));
    let files;
    try {
      files = await reviewBoard(input, { root: dirname3(resolve2(source)), catalog, libraryRoot });
    } catch (error) {
      if (error instanceof TypeError) reject(error.message);
      throw error;
    }
    if (!JSON.parse(files["review.json"]).entries.some((entry) => entry.clip || entry.still))
      reject("No picture available for review. Finish the export or supply a local still, then retry.");
    return writeFolder(out, files, "index.html");
  }
  if (["findings", "critique", "recheck", "lesson"].includes(op)) {
    if (flags[op].some((key) => !opts[key])) reject(help);
    try {
      if (op === "findings") result = findings(input, await json(opts.checks));
      else if (op === "lesson") result = lesson(input, await json(opts.result), await json(opts.verdict));
      else result = await (op === "critique" ? critique : recheck)(input, resolve2(opts.frames));
    } catch (error) {
      if (error instanceof TypeError) reject(error.message, error.exitCode);
      if (error.code === "ENOENT") reject("This check needs local ffmpeg and full-size PNGs.", 3);
      throw error;
    }
    await publish(out, JSON.stringify(result, null, 2) + "\n");
    console.log(out);
    if (op === "recheck" && result.next !== "blind-comparison" || op === "findings" && !result.pictureComplete)
      reject("Incomplete or conflicting evidence. Open the report and preserve the current version.", 3);
    return;
  }
  if (op === "direct") {
    try {
      result = direct(input);
    } catch (error) {
      if (error instanceof TypeError) reject(error.message);
      throw error;
    }
  } else if (op === "request") {
    if (!opts.note) reject(help);
    let note;
    try {
      note = JSON.parse(await readFile6(opts.note, "utf8"));
    } catch {
      reject("Cannot read the review request as JSON.");
    }
    try {
      result = validateRequest(input, note);
    } catch (error) {
      if (error instanceof TypeError) reject(error.message, error.exitCode);
      throw error;
    }
  } else if (op === "rank") {
    if (input?.schema !== 1) reject("Supply a schema 1 comparison with constraints and treatments.");
    let preferences;
    if (opts.preferences) {
      try {
        preferences = JSON.parse(await readFile6(opts.preferences, "utf8"));
      } catch {
        reject("Cannot read the local preference file as JSON.");
      }
    }
    try {
      result = rank(input.treatments, preferences, input.constraints);
    } catch (error) {
      if (error instanceof TypeError) reject(error.message);
      throw error;
    }
  } else if (op === "select") {
    const id3 = opts.direction ?? input?.choice?.id;
    result = treatments(input).find((t) => t.id === id3)?.scene;
    if (!result) reject("Select a valid treatment with --direction.");
  } else if (op === "receipt") {
    if (!opts.inspection) reject(help);
    checked(input);
    const first = await json(opts.inspection);
    if (!first?.ok || !first.project || !first.root || !first.proof || !Array.isArray(first.layers) || first.conflicts?.length || !first.layers.every((l) => l && (!l.id || l.fields)))
      reject("A clean detailed inspection is required. Save the result of CRStudio.inspect(root,null,true).");
    const original = compile(plan(input), { root: first.root });
    const tags = new Set(first.layers.map((l) => l.id).filter(Boolean));
    if (original.hash !== first.hash || original.planHash !== first.planHash || original.sceneHash !== first.sceneHash || original.revision !== first.revision || tags.size !== original.layers.length || first.layers.filter((l) => l.id).length !== tags.size || original.layers.some((l) => !tags.has(l.id)))
      reject("The inspection and source scene do not describe the same build.", 3);
    result = { ...first, scene: input };
  } else if (op === "plan") {
    checked(input);
    result = plan(input);
  } else {
    checked(input?.scene);
    const expected = plan(input.scene);
    if (!isDeepStrictEqual2(JSON.parse(JSON.stringify(expected)), input))
      reject("Plan is stale. Recreate it from the scene.", 3);
    if (op === "preview") return board(out, preview(expected));
    if (op === "sound") {
      const edits = opts.edits && await json(opts.edits);
      let dialogue2, mix2;
      if (opts.dialogue) {
        try {
          dialogue2 = await readFile6(opts.dialogue);
        } catch (error) {
          reject("Cannot read dialogue. " + error.message);
        }
      }
      try {
        mix2 = sound(expected, { dialogue: dialogue2, edits, mute: opts.mute === "yes" });
      } catch (error) {
        if (error instanceof TypeError || error instanceof RangeError) reject(error.message);
        throw error;
      }
      return writeFolder(out, { ...mix2.files, "cues.json": JSON.stringify(mix2.manifest, null, 2) + "\n" }, "cues.json");
    }
    try {
      result = compile(expected, opts.root ? { root: opts.root } : {});
    } catch (error) {
      if (error instanceof TypeError || error instanceof RangeError) reject(error.message);
      throw error;
    }
  }
  await publish(out, JSON.stringify(result, null, 2) + "\n");
  console.log(out);
}
main(process.argv.slice(2)).catch((error) => {
  if (error.code === "EEXIST") {
    console.error(process.argv[2] === "checkpoint" ? "Concurrent update. Resume and inspect. Do not retry a write." : "Output exists. Choose a new file or folder.");
    process.exitCode = 3;
  } else {
    console.error(error.message);
    process.exitCode = error.exitCode || 1;
  }
});
