// Generated from plugin/studio/ by scripts/build.mjs. Edit the sources.

// ../studio/production.mjs
import { createHash as createHash5, randomUUID as randomUUID2 } from "node:crypto";
import { execFileSync as execFileSync6 } from "node:child_process";
import {
  readFileSync as readFileSync3,
  writeFileSync as writeFileSync4,
  readdirSync as readdirSync2,
  lstatSync as lstatSync3,
  realpathSync as realpathSync3,
  mkdirSync as mkdirSync6,
  renameSync,
  existsSync as existsSync3,
  linkSync,
  unlinkSync,
  openSync,
  closeSync,
  readSync,
  copyFileSync as copyFileSync3,
  constants as constants3
} from "node:fs";
import { dirname as dirname4, join as join8, resolve as resolve6, relative } from "node:path";
import { fileURLToPath as fileURLToPath2 } from "node:url";

// ../studio/wav.mjs
function readPcm16(wav, hz3, samples2) {
  const tag = (i) => wav.toString("ascii", i, i + 4);
  if (!Buffer.isBuffer(wav) || wav.length < 44 || tag(0) !== "RIFF" || tag(8) !== "WAVE" || wav.readUInt32LE(4) + 8 !== wav.length) throw new TypeError("Malformed WAV data.");
  let block, size, offset;
  for (let i = 12; i + 8 <= wav.length; ) {
    const length2 = wav.readUInt32LE(i + 4);
    if (i + 8 + length2 > wav.length) throw new TypeError("Truncated WAV data.");
    if (tag(i) === "fmt ") {
      if (block || length2 < 16 || wav.readUInt16LE(i + 8) !== 1 || ![1, 2].includes(wav.readUInt16LE(i + 10)) || wav.readUInt32LE(i + 12) !== hz3 || wav.readUInt16LE(i + 22) !== 16) throw new TypeError("Use 16-bit PCM WAV at " + hz3 + " Hz.");
      block = wav.readUInt16LE(i + 10) * 2;
      if (wav.readUInt16LE(i + 20) !== block || wav.readUInt32LE(i + 16) !== block * hz3) {
        throw new TypeError("Invalid WAV channel alignment.");
      }
    }
    if (tag(i) === "data") {
      if (size !== void 0) throw new TypeError("Use one continuous audio stream.");
      size = length2;
      offset = i + 8;
    }
    i += 8 + length2 + (length2 & 1);
  }
  if (!block || size !== samples2 * block) throw new TypeError("WAV length must equal the entire cut (" + samples2 + " samples).");
  return { channels: block / 2, pcm: wav.subarray(offset, offset + size) };
}
function writePcm16(pcm, hz3, channels) {
  const bytes = pcm.length * 2;
  const wav = Buffer.alloc(44 + bytes);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + bytes, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(channels, 22);
  wav.writeUInt32LE(hz3, 24);
  wav.writeUInt32LE(hz3 * channels * 2, 28);
  wav.writeUInt16LE(channels * 2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(bytes, 40);
  for (let i = 0; i < pcm.length; i++) wav.writeInt16LE(pcm[i], 44 + 2 * i);
  return wav;
}

// ../studio/screening.mjs
import { randomInt } from "node:crypto";
import { mkdirSync, copyFileSync, constants, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
function screening(root, cuts, identity) {
  const dir = join(root, "blind"), key = [], items = [];
  mkdirSync(dir, { mode: 448 });
  for (const [index, pair] of cuts.entries()) {
    const { format: format2, id: id2 } = pair.original;
    const order = randomInt(2) ? ["original", "revision"] : ["revision", "original"];
    const files = order.map((v, j) => {
      const name = "study-" + (index + 1) + "-" + (j ? "b" : "a") + ".mp4";
      copyFileSync(join(dirname(pair[v].audio), "film.mp4"), join(dir, name), constants.COPYFILE_EXCL);
      return name;
    });
    items.push({ format: format2, files });
    key.push({ id: id2, a: order[0], b: order[1] });
  }
  const save2 = (p, s) => writeFileSync(p, s, { flag: "wx", mode: 384 });
  const ballot = identity.slice(0, 10) + "-" + randomInt(1e6);
  save2(join(root, "key.json"), JSON.stringify({ ballot, key }, null, 2));
  save2(join(dir, "index.html"), html + "<script>(" + player.toString() + ")(" + JSON.stringify({ ballot, items }) + ")</script>");
  save2(join(root, "index.html"), html + "<script>(" + player.toString() + ")(" + JSON.stringify({ ballot, items, key }) + ")</script>");
}
var html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Comp Room \xB7 Screening</title><style>
*{box-sizing:border-box}
:root{color-scheme:dark;--paper:#f6f1e6;--accent:#ecff87;--line:#3a3937}
body{margin:0;background:#171716;color:var(--paper);font:15px/1.4 -apple-system,BlinkMacSystemFont,Arial,sans-serif}
main{max-width:1320px;margin:auto;padding:24px 4vw}
header,article,nav,.rail,.session,footer{display:flex;align-items:center;justify-content:space-between;gap:12px}
header{padding-bottom:18px;border-bottom:1px solid var(--line)}
strong{font-weight:750;letter-spacing:-.045em;font-size:1.45em}
strong:before{content:"";display:inline-block;width:.5em;height:.5em;margin-right:.45em;background:var(--accent);border-radius:50%}
small,output,button{font:12px/1.2 ui-monospace,SFMono-Regular,monospace}
small{color:#b6b3ae;letter-spacing:.09em;text-transform:uppercase}
h1{font:normal clamp(38px,4.6vw,76px)/1 Georgia,serif;letter-spacing:-.05em;margin:15px 0 20px}
article{justify-content:space-around;align-items:stretch;gap:4vw;margin:26px auto}
.session{flex:1;flex-direction:column;align-items:stretch;max-width:365px;justify-content:center;min-width:0}
.pair{flex:1.7;display:grid;gap:12px;grid-template-columns:1fr 1fr;align-items:center;min-width:0;max-width:78vh}
figure{margin:0;min-width:0}
figcaption{display:flex;justify-content:space-between;padding:8px 0}
video{display:block;width:100%;max-height:67vh;background:#080807;object-fit:contain;border-radius:4px}
button,textarea{color:inherit;background:#242422;border:1px solid #45443e;border-radius:7px;padding:12px;cursor:pointer}
button:hover{border-color:var(--accent)}button[aria-pressed=true],#play{color:#111;background:var(--accent);border-color:var(--accent)}
button:focus-visible,textarea:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
nav{flex-wrap:wrap;gap:6px;justify-content:start}
nav button{flex:1;min-width:32px;padding:10px 5px}
.rail button{flex:1}
input{width:100%;margin:3px auto;accent-color:var(--accent)}
textarea{display:block;cursor:text;width:100%;resize:vertical;min-height:72px;font:inherit;margin:8px 0}
label{color:#c6c3bd}
p{color:#d5d0c6;margin:4px 0}
#result{min-height:42px;color:var(--accent)}
footer{border-top:1px solid var(--line);padding-top:16px}
@media(max-width:750px){main{padding:14px}article{flex-direction:column;gap:8px;margin:12px 0}.session{max-width:none;gap:8px}.pair{max-width:100%;gap:6px}video{max-height:42vh}h1{font-size:34px;margin:6px 0}.session>div:first-child{display:flex;align-items:center;justify-content:space-between}.session>div:first-child small{display:none}textarea{min-height:52px}header{padding-bottom:10px}small,button,output{font-size:11px}footer{gap:6px}}
</style><main>
<header><strong>Comp Room</strong><small>Private screening</small><button id="save">Save notes \u2193</button></header>
<article><div class="pair">
<figure><video playsinline preload="auto"></video><figcaption>A <small></small></figcaption></figure>
<figure><video playsinline muted preload="auto"></video><figcaption>B <small></small></figcaption></figure></div>
<div class="session"><div><small id="clock"></small><h1 id="name">Study</h1></div>
<nav aria-label="Studies"></nav>
<div class="rail"><button id="play">Play</button><button id="prev" aria-label="Back one frame">\u22121f</button><output id="time"></output><button id="next" aria-label="Forward one frame">+1f</button></div>
<input type="range" step="1" min="0" aria-label="Frame">
<div class="rail"><button id="listen">Sound \xB7 A</button><button id="advance">Next study \u2192</button></div>
<label>What changed? Which reads better?<textarea placeholder="Your first impression" rows="2"></textarea></label>
<div class="rail" id="vote"><button>A</button><button>Even</button><button>B</button><button>Unsure</button></div>
<p id="result" aria-live="polite"></p></div></article>
<footer><small id="count"></small><small>Local only \xB7 Space to play \xB7 \u2190 \u2192 to step</small></footer></main>`;
function player({ items, key, ballot }) {
  const $ = (s) => document.querySelector(s), els = (s) => Array.from(document.querySelectorAll(s));
  const [a, b] = els("video"), slider = $("input"), votes = items.map(() => ({ note: "", vote: null }));
  let i = 0, fps = 24, side = 0, token3 = 0;
  function pause() {
    token3++;
    a.pause();
    b.pause();
    $("#play").textContent = "Play";
  }
  function show(f) {
    slider.value = f;
    $("#time").textContent = String(f).padStart(3, "0") + "f";
  }
  function seek(frame) {
    pause();
    const f = Math.min(+slider.max, Math.max(0, frame));
    a.currentTime = b.currentTime = (f + 0.05) / fps;
    show(f);
  }
  function update() {
    const vote = votes[i].vote, answer = vote && key?.[i];
    els("#vote button").forEach((e) => e.setAttribute("aria-pressed", vote === e.textContent));
    $("#count").textContent = votes.filter((v) => v.vote).length + " / " + items.length + " recorded";
    $("#result").textContent = answer ? answer.id.split("-").join(" ") + "   \xB7   A " + answer.a + "   /   B " + answer.b : vote ? "Recorded here. Save notes before closing." : "";
    els("figcaption small").forEach((el, j) => el.textContent = answer ? answer[j ? "b" : "a"] : "");
  }
  function open(n) {
    pause();
    i = n;
    const { files, format: format2 } = items[i];
    fps = format2.rate[0];
    slider.max = format2.frames - 1;
    show(0);
    [a, b].forEach((v, j) => {
      v.src = (key ? "blind/" : "") + files[j];
      v.load();
    });
    $("#name").textContent = "Study " + String(i + 1).padStart(2, "0");
    $("#clock").textContent = fps + " fps  /  " + format2.frames + " frames";
    els("nav button").forEach((el, j) => el.setAttribute("aria-pressed", i === j));
    $("textarea").value = votes[i].note;
    update();
  }
  async function toggle() {
    if (!a.paused) {
      pause();
      return;
    }
    if (a.ended || +slider.value >= +slider.max) seek(0);
    const id2 = ++token3;
    try {
      await Promise.all([a.play(), b.play()]);
    } catch {
      if (id2 === token3) {
        pause();
        $("#result").textContent = "Playback stopped. Check both files.";
      }
      return;
    }
    if (id2 !== token3) return;
    $("#play").textContent = "Pause";
    function tick() {
      if (id2 !== token3) return;
      const frame = Math.floor(a.currentTime * fps);
      if (a.ended || b.ended) {
        seek(+slider.max);
        return;
      }
      if (!b.seeking && Math.abs(a.currentTime - b.currentTime) > 1.1 / fps) b.currentTime = a.currentTime;
      show(Math.min(+slider.max, frame));
      requestAnimationFrame(tick);
    }
    tick();
  }
  items.forEach((item, n) => {
    const el = document.createElement("button");
    el.textContent = String(n + 1).padStart(2, "0");
    el.onclick = () => open(n);
    $("nav").append(el);
  });
  $("textarea").oninput = (e) => votes[i].note = e.target.value;
  els("#vote button").forEach((el) => el.onclick = () => {
    votes[i].vote = el.textContent;
    update();
  });
  $("#play").onclick = toggle;
  $("#advance").onclick = () => open((i + 1) % items.length);
  $("#prev").onclick = () => seek(+slider.value - 1);
  $("#next").onclick = () => seek(+slider.value + 1);
  slider.oninput = () => seek(+slider.value);
  $("#listen").onclick = () => {
    side = (side + 1) % 3;
    a.muted = side !== 0;
    b.muted = side !== 1;
    $("#listen").textContent = "Sound \xB7 " + ["A", "B", "Off"][side];
  };
  document.onkeydown = (e) => {
    if (["INPUT", "TEXTAREA", "BUTTON"].includes(e.target.tagName)) return;
    if ([" ", "ArrowRight", "ArrowLeft"].includes(e.key)) {
      e.preventDefault();
      if (e.key === " ") toggle();
      else seek(+slider.value + (e.key === "ArrowRight" ? 1 : -1));
    }
  };
  $("#save").onclick = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify({ ballot, votes }, null, 2)], { type: "application/json" }));
    link.download = "screening-" + ballot + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1e3);
  };
  open(0);
}

// ../studio/booth.mjs
import { spawn as spawn3, execFileSync as execFileSync3 } from "node:child_process";
import { createInterface } from "node:readline";
import { existsSync as existsSync2, mkdirSync as mkdirSync3, readFileSync as readFileSync2, realpathSync } from "node:fs";
import { dirname as dirname3, join as join5, resolve as resolve3 } from "node:path";
import { fileURLToPath } from "node:url";

// ../studio/run.mjs
import { createHash, randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { lstat, readFile, readdir, realpath } from "node:fs/promises";
import { dirname as dirname2, join as join2, resolve, basename } from "node:path";
var hash = (data) => createHash("sha256").update(JSON.stringify(data)).digest("hex");
var seal = (data) => ({ ...data, hash: hash(data) });
var int = (x, min = 0) => Number.isSafeInteger(x) && x >= min;
var label = (x) => typeof x === "string" && x.trim() === x && x && x.length <= 1024 && !/[\u0000-\u001f]/.test(x);
var leaf = (x) => label(x) && !/[\\/:]/.test(x) && !x.startsWith(".");
function check(ok, reason, exitCode = 2) {
  if (!ok) throw Object.assign(new Error(reason), { exitCode });
}
function exact(obj, keys4) {
  check(
    obj && typeof obj === "object" && !Array.isArray(obj) && Object.keys(obj).every((k) => keys4.includes(k)),
    "Unexpected fields in local run data."
  );
}
async function fingerprint(root, file) {
  check(leaf(file), "Use a local filename.");
  const path = join2(root, file);
  const stat = await lstat(path).catch(() => null);
  check(stat?.isFile() && stat.size > 0, "Missing, linked or empty media or artifact: " + file, 3);
  const sum2 = createHash("sha256");
  for await (const chunk of createReadStream(path)) sum2.update(chunk);
  return { file, bytes: stat.size, sha256: sum2.digest("hex") };
}
async function vacant(root, file) {
  try {
    await lstat(join2(root, file));
  } catch (error) {
    if (error.code === "ENOENT") return;
    throw error;
  }
  check(false, "Output already exists: " + file, 3);
}
async function begin(job, source, out2) {
  exact(job, ["schema", "owner", "controller", "build", "project", "approved", "limits", "inputs", "playable", "steps"]);
  const { schema, owner, controller: controller2, build: build2, project, limits, inputs: inputs2, steps, approved, playable } = job;
  check(
    schema === 1 && [owner, controller2, build2, project].every(label) && typeof approved === "boolean",
    "Supply schema 1, owner, controller, build, exact project identity and approval state."
  );
  exact(limits, ["cents", "ms", "attempts"]);
  check(int(limits.cents) && int(limits.ms, 1) && int(limits.attempts, 1), "Invalid cost, wall time or attempt limit.");
  check(Array.isArray(inputs2) && inputs2.length > 0 && inputs2.every(leaf) && new Set(inputs2).size === inputs2.length && (playable === void 0 || inputs2.includes(playable)), "Name distinct local inputs including any prior playable.");
  check(Array.isArray(steps) && steps.length && steps.length <= 500, "Supply 1 to 500 operations.");
  const root = await realpath(dirname2(resolve(source))), files = new Set(inputs2), ids = /* @__PURE__ */ new Set();
  const directory = join2(await realpath(dirname2(resolve(out2))), basename(out2));
  for (const step of steps) {
    exact(step, ["id", "before", "after", "ms", "cents", "group", "output", "playable"]);
    check(
      [step.id, step.before, step.after].every(label) && step.before !== step.after && !ids.has(step.id) && int(step.ms, 1) && int(step.cents) && (step.group === void 0 || label(step.group)),
      "Each operation needs a unique ID, distinct before/after states and integer upper bounds."
    );
    ids.add(step.id);
    if (step.output !== void 0) {
      check(leaf(step.output) && !files.has(step.output) && join2(root, step.output) !== directory, "Unsafe or reused output name.");
      await vacant(root, step.output);
      files.add(step.output);
    }
    check(step.playable === void 0 || typeof step.playable === "boolean" && step.output, "Playable steps require an output.");
  }
  const media = [];
  for (const file of inputs2) media.push(await fingerprint(root, file));
  return seal({ schema: 1, run: randomUUID(), root, directory, started: Date.now(), job, media });
}
async function unseal(file) {
  let record3;
  try {
    if ((await lstat(file)).isFile()) record3 = JSON.parse(await readFile(file, "utf8"));
  } catch {
  }
  check(record3 && typeof record3 === "object", "Unreadable journal. Inspect before recovery.", 3);
  const { hash: digest4, ...data } = record3;
  check(digest4 === hash(data), "Journal digest changed. Inspect before recovery.", 3);
  return record3;
}
function operation(run4, index) {
  return hash([run4.hash, index, run4.job.steps[index].id]);
}
async function history(file) {
  const run4 = await unseal(file);
  check(
    basename(file) === "run.json" && await realpath(dirname2(file)) === run4.directory,
    "Wrong run directory.",
    3
  );
  const names = (await readdir(run4.directory)).filter((n) => /^\d+\.json$/.test(n)).sort();
  let last = run4, index = 0, phase = "planned", reserved = 0, attempts = 0, stopped;
  let playable = run4.job.playable;
  const media = [...run4.media], receipts = [], timings = /* @__PURE__ */ new Map();
  for (const [i, n] of names.entries()) {
    const record3 = await unseal(join2(run4.directory, n)), step = run4.job.steps[index];
    check(
      n === filename(i + 1) && step && record3.op === operation(run4, index) && record3.parent === last.hash && record3.at >= (last.at ?? run4.started) && (phase === "planned" && record3.phase === "sent" || phase === "sent" && ["observed", "unresolved"].includes(record3.phase) || phase === "observed" && ["verified", "unresolved"].includes(record3.phase)),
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
        const times2 = timings.get(step.group) ?? [];
        times2.push(record3.ms);
        timings.set(step.group, times2);
        if (times2.length >= 3 && times2.slice(-2).every((t) => t > times2[0] * 2))
          stopped = "Two successive builds took over twice the first duration in " + step.group + ". Reduce and inspect.";
      }
      index++;
      phase = "planned";
    }
  }
  return { run: run4, last, step: run4.job.steps[index], index, phase, reserved, attempts, receipts, media, playable, stopped, seq: names.length };
}
var filename = (n) => String(n).padStart(6, "0") + ".json";
async function status(h) {
  const { run: run4, last, step, index, phase, reserved, attempts, receipts, media, playable, stopped } = h;
  const { limits } = run4.job;
  const result = {
    schema: 1,
    run: run4.run,
    op: step ? operation(run4, index) : null,
    step: step?.id ?? null,
    phase: step ? phase : "complete",
    reservedCents: reserved,
    attempts,
    receipts,
    playable: playable ?? null,
    dispatch: false
  };
  const stop = (reason) => ({ ...result, next: "stop", reason });
  if (phase === "unresolved") return stop(last.reason);
  try {
    for (const input2 of media) {
      const found = await fingerprint(run4.root, input2.file);
      if (found.sha256 !== input2.sha256) return stop("Changed input or artifact: " + input2.file);
    }
    if (phase === "observed" && last.artifact) {
      const found = await fingerprint(run4.root, last.artifact.file);
      if (found.sha256 !== last.artifact.sha256) return stop("Output changed after observation. Inspect before recovery.");
    }
    if (phase === "sent") return { ...result, next: "inspect", reason: "Possible write. Inspect the live result. Never resend." };
    if (phase === "observed") return { ...result, next: "verify", reason: "Verify observed state again. Do not dispatch." };
    if (stopped) return stop(stopped);
    if (!step) return { ...result, next: "done" };
    if (!run4.job.approved) return stop("Approval is missing.");
    if (step.output) await vacant(run4.root, step.output);
    if (attempts >= limits.attempts) return stop("Attempt cap reached.");
    if (reserved + step.cents > Math.floor(limits.cents * 0.75)) return stop("Cost cap including the review reserve.");
    const now = Date.now();
    if (now < (last.at ?? run4.started) || now - run4.started + step.ms > Math.floor(limits.ms * 0.75))
      return stop("Clock changed or insufficient wall time including the review reserve.");
  } catch (error) {
    return stop(error.message);
  }
  return { ...result, next: "preflight", reason: "Inspect exact project, inputs, permission and preconditions before dispatch." };
}
async function resume(file) {
  return status(await history(file));
}
async function checkpoint(file, event, publish) {
  const h = await history(file), { run: run4, step, last, phase, seq } = h;
  const { job } = run4;
  exact(event, ["op", "phase", "project", "owner", "controller", "build", "state", "ms", "reason"]);
  check(step && event.op === operation(run4, h.index), "Stale or completed operation. Resume first.", 3);
  check(
    ["owner", "build", "controller", "project"].every((k) => event[k] === job[k]),
    "Project, owner, build or controller changed. Inspect before recovery.",
    3
  );
  const next = event.phase, unresolved = next === "unresolved";
  check(phase === "planned" && next === "sent" || phase === "sent" && (next === "observed" || unresolved) || phase === "observed" && (next === "verified" || unresolved), "Transition refused. Resume and inspect. Do not retry a write.", 3);
  const record3 = { op: event.op, phase: next, parent: last.hash };
  if (unresolved) {
    check(label(event.reason), "Describe the uncertain result.");
    record3.reason = event.reason;
  } else {
    check(
      event.state === (next === "sent" ? step.before : step.after),
      "Live state does not match. Stop and inspect. Mark an ambiguous write unresolved.",
      3
    );
    const view = await status(h);
    check(view.next !== "stop", view.reason, 3);
    record3.state = event.state;
    if (next === "observed") {
      check(int(event.ms, 1), "Report measured elapsed milliseconds.");
      record3.ms = event.ms;
      if (step.output) record3.artifact = await fingerprint(run4.root, step.output);
    }
    if (next === "verified") {
      record3.ms = last.ms;
      if (last.artifact) record3.artifact = last.artifact;
    }
  }
  record3.at = Date.now();
  check(record3.at >= (last.at ?? run4.started), "Clock moved backwards. Inspect before recovery.", 3);
  const name = filename(seq + 1);
  await publish(join2(run4.directory, name), JSON.stringify(seal(record3), null, 2) + "\n");
  return { op: event.op, phase: next, record: name, dispatch: next === "sent" };
}

// ../studio/routes.mjs
import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, readdirSync } from "node:fs";
import { join as join3 } from "node:path";

// ../studio/spot.mjs
import { createHash as createHash2 } from "node:crypto";
import { promisify as promisify2 } from "node:util";
import { execFile as execFile2 } from "node:child_process";

// ../studio/portrait.mjs
import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
var execute = promisify(execFile);
function refuse(message, exitCode = 2) {
  throw Object.assign(new Error(message), { exitCode });
}
function format(video2, region) {
  const {
    width: w,
    height: h,
    nb_frames: count,
    avg_frame_rate: rate,
    r_frame_rate: nominal,
    sample_aspect_ratio: sar,
    side_data_list: side = []
  } = video2 ?? {};
  const frames = Number(count);
  if (!Number.isInteger(w) || !Number.isInteger(h) || w <= 0 || h <= 0 || w % 2 || h % 2 || w > 8192 || h > 8192 || !Number.isSafeInteger(frames) || frames < 1 || !/^\d+\/\d+$/.test(rate) || rate !== nominal || rate.split("/").some((n) => !Number.isSafeInteger(+n) || +n <= 0) || sar && sar !== "1:1" || side.some((s) => s.rotation))
    refuse("Use an upright, square-pixel, constant-rate MOV or MP4 with even dimensions and a known frame count.");
  let filters = [];
  if (region !== void 0) {
    if (!/^\d+,\d+,\d+,\d+$/.test(region)) refuse("Expected --region x,y,width,height in source pixels.");
    const [x, y, width, height] = region.split(",").map(Number);
    if (!width || !height || x + width > w || y + height > h) refuse("The matte region must fit inside the source.");
    filters = ["crop=" + [width, height, x, y].join(":"), "pad=" + [w, h, x, y, "black"].join(":")];
  }
  return { w, h, frames, rate, filters };
}

// ../studio/spot.mjs
var run = promisify2(execFile2);
var need = (ok, reason) => {
  if (!ok) throw new TypeError(reason);
};
var sha = (data) => createHash2("sha256").update(data).digest("hex");
var seal2 = (data) => ({ ...data, hash: sha(JSON.stringify(data)) });
function verify(value, kind) {
  const { hash: hash3, ...rest } = value ?? {};
  need(
    rest.schema === 1 && rest.kind === kind && sha(JSON.stringify(rest)) === hash3,
    "Changed or missing " + kind + ". Return to the original inputs."
  );
}
function phrases(words, format2, breaks = [], keepWithPrevious = []) {
  const { rate: [n, d], frames } = format2, fps = n / d;
  need(Array.isArray(breaks) && breaks.every((i, j) => Number.isInteger(i) && i > (breaks[j - 1] ?? 0) && i < words.length && words[i].f > words[i - 1].f), "Breaks need ordered, distinct word starts after word zero.");
  const hard = new Set(breaks), best = [], choice = [];
  need(Array.isArray(keepWithPrevious) && keepWithPrevious.every((i) => Number.isInteger(i) && i > 0 && i < words.length && !hard.has(i)), "Use word indices distinct from mandatory breaks.");
  const joined = new Set(keepWithPrevious);
  best[words.length] = 0;
  for (let i = words.length - 1; i >= 0; i--) {
    best[i] = Infinity;
    let text3 = "";
    for (let j = i; j < Math.min(i + 12, words.length); j++) {
      if (j > i && hard.has(j)) break;
      text3 += (j > i ? " " : "") + words[j].w;
      const next = words[j + 1], after = next?.f ?? frames, gap = after - (words[j].end ?? after);
      if (next && (after <= words[j].f || joined.has(j + 1))) continue;
      const end = gap > fps * 0.48 ? words[j].end + Math.round(fps * 0.18) : after;
      const duration2 = (end - words[i].f) / fps;
      const length2 = [...text3].length;
      const cost = best[j + 1] + 2 + Math.max(0, length2 - 21) ** 2 * 0.32 + Math.max(0, j - i - 4) * 5 + Math.max(0, 0.68 - duration2) ** 2 * 45 + Math.max(0, duration2 - 2) ** 2 * 4 + (j === i && duration2 < 0.72 ? 3 : 0) + (/[.!?…]["’”]?$/.test(text3) ? -1.8 : /[,;:]$/.test(text3) ? -1 : 0) + (/^(a|an|the|of|to|your|its|my|their|and|for|in|that)$/i.test(words[j].w) ? 2 : 0);
      if (cost < best[i]) {
        best[i] = cost;
        choice[i] = { span: [words[i].f, end], words: [i, j + 1], text: text3 };
      }
      if (gap > fps * 0.48 || /[.!?…]["’”]?$/.test(text3)) break;
    }
  }
  const result = [];
  for (let i = 0; i < words.length; ) {
    const p = choice[i];
    need(p, "Cannot group these words. Check timings and phrase constraints at " + i);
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
  return captions.map(({ text: text3, span: [a, b] }, i) => [i + 1, time(a) + " --> " + time(b), text3, ""].join("\n")).join("\n");
}

// ../studio/routes.mjs
var need2 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var label2 = (v) => typeof v === "string" && v.trim().length > 0 && v.length <= 255;
var token = (v) => label2(v) && /^[a-zA-Z0-9_][a-zA-Z0-9_.-]*$/.test(v);
var hash2 = (v) => typeof v === "string" && /^[a-f0-9]{64}$/.test(v);
var unique = (a) => Array.isArray(a) && new Set(a).size === a.length;
var digest = (value) => sha(JSON.stringify(value));
var same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
var choices = ["code", "ae", "blender", "blender-ae"];
var conventions = {
  origin: "top left",
  axes: "right, down",
  stage: "normalized",
  timing: "zero-based frames, exclusive ends",
  samples: "nearest absolute edge",
  sound: "48000 Hz PCM",
  rotation: "clockwise degrees",
  pixelAspect: 1
};
function fields(o, names) {
  need2(
    o && Object.getPrototypeOf(o) === Object.prototype && Object.keys(o).every((k) => names.split(" ").includes(k)),
    "Expected fields " + names
  );
}
function installation(folder, binary) {
  const mac = join3(folder, "Contents", "MacOS", binary);
  if (!existsSync(mac)) return null;
  const manifest = join3(folder, "Contents", "Info.plist");
  let version;
  try {
    version = execFileSync(
      "/usr/bin/plutil",
      ["-extract", "CFBundleShortVersionString", "raw", "-o", "-", manifest],
      { encoding: "utf8", timeout: 3e3, stdio: ["ignore", "pipe", "ignore"] }
    ).trim();
  } catch {
    return null;
  }
  return label2(version) ? { version, location: folder, verified: "files-only" } : null;
}
function inventory(code, { specialists = false } = {}) {
  verify(code, "tools");
  let ae = null, blender = null;
  if (specialists && process.platform === "darwin" && existsSync("/Applications")) {
    const apps = readdirSync("/Applications").sort().reverse();
    for (const name of apps.filter((s) => /^Adobe After Effects \d{4}$/.test(s))) {
      ae = installation(join3("/Applications", name, name + ".app"), "After Effects");
      if (ae) break;
    }
    blender = installation("/Applications/Blender.app", "Blender");
  }
  return seal2({
    schema: 1,
    kind: "capabilities",
    scope: specialists ? "standard-installations" : "code-only",
    code,
    ae,
    blender
  });
}
function checkInventory(c) {
  verify(c, "capabilities");
  need2(["code-only", "standard-installations", "simulation", "requested-bridge"].includes(c.scope), "Unknown inventory scope");
  verify(c.code, "tools");
  need2(Array.isArray(c.code.missing), "Missing codec check");
  for (const host of ["ae", "blender"]) {
    const item = c[host];
    if (item === null) continue;
    const basis = c.scope === "simulation" ? "simulated" : c.scope === "requested-bridge" ? "pending-inspection" : "files-only";
    need2(
      c.scope !== "code-only" && label2(item?.version) && item.verified === basis,
      "Invalid " + host + " capability"
    );
  }
}
function checkScene(scene) {
  const { format: format2, shots, objects } = scene;
  need2(scene.schema === 1 && token(scene.id) && Array.isArray(shots) && shots.length > 0 && shots.length <= 250 && Array.isArray(objects) && objects.length > 0 && objects.length <= 1e3, "Expected a versioned scene with shots and objects");
  need2(format2?.audioHz === 48e3 && Number.isSafeInteger(format2.frames) && format2.frames > 0 && [format2.width, format2.height].every((v) => Number.isSafeInteger(v) && v > 0 && v <= 16384) && Array.isArray(format2.rate) && format2.rate.length === 2 && format2.rate.every((v) => Number.isSafeInteger(v) && v > 0 && v <= 1e6) && Number.isSafeInteger(format2.frames * format2.audioHz * format2.rate[1]), "Invalid format or audio clock");
  need2(objects.every((o) => token(o.id) && token(o.kind)) && unique(objects.map((o) => o.id)), "Use unique objects");
  need2(shots.every(({ id: id2, span }, i) => token(id2) && Array.isArray(span) && span.length === 2 && span[0] === (i ? shots[i - 1].span[1] : 0) && Number.isSafeInteger(span[1]) && span[1] > span[0]) && unique(shots.map((s) => s.id)) && shots.at(-1).span[1] === format2.frames, "Partition the complete shot clock");
}
var roles = ["model", "type", "graphic", "footage"];
var outputs = ["movie", "aep", "blend"];
var edits = ["source", "native-text", "native-shape", "mesh", "linked", "baked"];
function dependencies(assets, root, digestFile) {
  need2(Array.isArray(assets) && assets.length <= 500 && unique(assets.map((a) => a.id)), "Duplicate asset");
  const records = /* @__PURE__ */ new Map();
  for (const a of assets) {
    fields(a, "id file sha256 kind");
    need2(token(a.id) && token(a.file) && hash2(a.sha256) && ["font", "recording", "art", "cache", "sound"].includes(a.kind), "Invalid asset");
    const path = join3(root, a.file);
    let error;
    try {
      if (!lstatSync(path).isFile() || digestFile(path) !== a.sha256) error = "changed";
    } catch {
      error = "missing";
    }
    records.set(a.id, { ...a, state: error ?? "available" });
  }
  return records;
}
function planShot(shot, spec, scene, assets, caps) {
  fields(spec, "id objects assets need effects prefer alpha color");
  const { objects, assets: ids = [], need: requires = ["movie"], effects = [], prefer = [], alpha = "opaque", color = "sdr-default" } = spec;
  need2(
    unique(ids) && ids.every((k) => assets.has(k)) && unique(requires) && requires.length > 0 && requires.every((k) => outputs.includes(k)) && unique(effects) && effects.every(token) && unique(prefer) && prefer.every((k) => ["ae", "blender", "code"].includes(k)) && ["opaque", "straight", "premultiplied"].includes(alpha) && ["sdr-default", "rec709", "srgb", "linear"].includes(color),
    "Invalid assets, format or promises for " + shot.id
  );
  need2(Array.isArray(objects) && objects.length && unique(objects.map((o) => o.id)), "Declare each shot object once");
  const referenced = objects.map((o) => {
    fields(o, "id role edit");
    const found = scene.objects.find((item) => item.id === o.id);
    need2(found && roles.includes(o.role) && edits.includes(o.edit), "Unknown object, role or edit promise");
    return found;
  });
  const bound = ids.map((k) => assets.get(k));
  const attempts = choices.map((name) => {
    const ae = name.includes("ae"), blender = name.includes("blender");
    const reasons = [];
    if (caps.code.missing.length) reasons.push("Missing review tools " + caps.code.missing.join(", "));
    for (const dep of bound) {
      if (dep.state !== "available") reasons.push(dep.state + " " + dep.kind + " " + dep.id);
      if (dep.kind === "font" && !ae && !blender) reasons.push("This code renderer uses its built-in lettering");
    }
    if (ae && !caps.ae) reasons.push("After Effects unavailable");
    if (blender && !caps.blender) reasons.push("Blender unavailable");
    if (!ae && requires.includes("aep")) reasons.push("An editable AEP requires After Effects");
    if (!blender && requires.includes("blend")) reasons.push("A blend file requires Blender");
    if (!ae && !blender && (alpha !== "opaque" || color !== "sdr-default")) reasons.push("Current code finish uses opaque SDR defaults only");
    for (const fx of effects) {
      if (fx === "native-type" && ae || fx === "cycles" && blender || fx === "paths" || fx === "linked-media" || ["extract", "passage", "solid"].includes(fx) && name === "code") continue;
      reasons.push("Unsupported effect " + fx);
    }
    const controls = objects.map(({ id: id2, role, edit }) => {
      let control = role === "footage" ? "linked" : role === "model" && blender ? "mesh" : role === "type" && ae ? "native-text" : role === "graphic" && ae ? "native-shape" : "source";
      if (edit !== "source" && edit !== "baked" && edit !== control) reasons.push(id2 + " requires " + edit);
      if (role === "footage" && edit === "source") reasons.push(id2 + " is linked footage");
      if (edit === "baked") control = "baked";
      const owner = role === "footage" ? "media" : control === "mesh" ? "blender" : control.startsWith("native-") ? "ae" : name === "blender" ? "blender" : "code";
      return { id: id2, role, owner, control, linkedInAe: ae && ["blender", "code", "media"].includes(owner) };
    });
    const used = ["code", ...blender ? ["blender"] : [], ...ae ? ["ae"] : []];
    const score2 = prefer.reduce((s, k, i) => s + (used.includes(k) ? 10 * (prefer.length - i) : 0), 0) - used.length;
    return { name, score: score2, used, controls, reasons };
  });
  const selected = attempts.filter((a) => !a.reasons.length).sort((a, b) => b.score - a.score)[0];
  const { rate, audioHz } = scene.format;
  const samples2 = shot.span.map((f) => Math.round(f * audioHz * rate[1] / rate[0]));
  const relevant = (scene.events ?? []).filter((e) => e.span[0] < shot.span[1] && e.span[1] > shot.span[0]);
  const signature = digest({
    id: scene.id,
    format: scene.format,
    style: scene.style,
    shot,
    objects: referenced,
    events: relevant,
    words: (scene.words ?? []).filter((w) => w.f >= shot.span[0] && w.f < shot.span[1]),
    source: scene.sourceHash,
    locks: (scene.locks ?? []).filter((l) => l.shot === shot.id),
    spec,
    assets: bound.map(({ state, ...rest }) => rest)
  });
  const rejected = attempts.filter((a) => a !== selected).map((a) => ({
    name: a.name,
    reasons: a.reasons.length ? a.reasons : ["Lower preference or unnecessary application"]
  }));
  const route2 = selected ? {
    name: selected.name,
    objects: selected.controls,
    tools: selected.used.map((k) => [k, k === "code" ? caps.code.hash : caps[k].version]),
    reason: requires.join(" + ") + (prefer.length ? " with preference " + prefer.join(", ") : " with the fewest necessary applications")
  } : null;
  return { id: shot.id, span: shot.span, samples: samples2, signature, assets: bound, requires, effects, alpha, color, route: route2, rejected };
}
function route(work, caps, { root = ".", digestFile, previous } = {}) {
  checkInventory(caps);
  fields(work, "schema scene shots assets preserve");
  need2(work.schema === 1, "Invalid route request");
  const { scene, shots, assets = [], preserve = [] } = work;
  checkScene(scene);
  need2(
    Array.isArray(shots) && shots.length === scene.shots.length && shots.every((s, i) => s.id === scene.shots[i].id),
    "Use every scene shot in order"
  );
  const files = dependencies(assets, root, digestFile);
  if (previous) {
    verify(previous, "route");
    need2(previous.id === scene.id, "Cannot reuse a different project");
    need2(previous.scope === "simulation" === (caps.scope === "simulation"), "Keep simulated and local decisions separate");
    for (const prior of previous.shots.filter((s) => s.approval)) {
      const pin = preserve.find((p) => p.id === prior.id);
      need2(
        pin && pin.approval === prior.approval && pin.sha256 === prior.artifact.sha256,
        "Keep the existing approval and artifact or start a separate proposal"
      );
    }
  }
  need2(Array.isArray(preserve) && unique(preserve.map((p) => p.id)) && preserve.every((p) => shots.some((s) => s.id === p.id)), "Unknown preserved shot");
  const decisions = scene.shots.map((shot, i) => {
    const decision = planShot(shot, shots[i], scene, files, caps);
    const prior = previous?.shots.find((r) => r.id === shot.id);
    const keep = preserve.find((p) => p.id === shot.id);
    if (keep) {
      fields(keep, "id file sha256 approval");
      need2(prior?.route && token(keep.file) && hash2(keep.sha256) && label2(keep.approval), "Provide a previous route, artifact hash and approval");
      const [artifact] = dependencies([{ id: "approved", kind: "cache", file: keep.file, sha256: keep.sha256 }], root, digestFile).values();
      const ok = artifact.state === "available" && prior.signature === decision.signature && decision.assets.every((a) => a.state === "available");
      return {
        ...decision,
        state: ok ? "preserve" : "hold",
        route: ok ? prior.route : null,
        artifact,
        approval: keep.approval,
        reason: ok ? "Use approved bytes without rebuilding" : "Approved input changed. Preserve prior work and resolve the mismatch."
      };
    }
    if (!decision.route) return { ...decision, state: "hold", reason: "No available route meets every promise." };
    const stable = prior && prior.signature === decision.signature && same(prior.route, decision.route);
    return { ...decision, state: stable ? "unchanged" : prior ? "replan" : "plan" };
  });
  return seal2(structuredClone({
    schema: 1,
    kind: "route",
    id: scene.id,
    sceneHash: digest(scene),
    requestHash: digest(work),
    inventory: caps.hash,
    scope: caps.scope,
    conventions,
    format: scene.format,
    previous: previous?.hash ?? null,
    status: decisions.some((s) => s.state === "hold") ? "hold" : "planned",
    shots: decisions
  }));
}
function requireRoute(plan, work, caps, expected, context) {
  verify(plan, "route");
  verify(caps, "capabilities");
  need2(caps.scope !== "simulation" && plan.scope !== "simulation", "Simulations cannot run");
  const now = route(work, caps, context);
  need2(
    plan.hash === now.hash && plan.status === "planned" && plan.shots.every((s, i) => !["hold", "preserve"].includes(s.state) && s.route?.name === expected && s.signature === now.shots[i]?.signature && same(s.route, now.shots[i].route)),
    "Route changed or unavailable. Keep approved work and replan affected shots."
  );
}
function routeDrawing(plan, code, recording2) {
  const caps = inventory(code);
  const scene = { ...plan.scene, sourceHash: recording2, objects: [
    ...plan.scene.objects,
    ...plan.kind === "passage" ? [] : [{ id: "heading", kind: "type", open: plan.job.open, result: plan.job.result }],
    { id: "presenter", kind: "footage", focus: plan.job.focus, panel: plan.job.panel, span: plan.job.span }
  ] };
  const objects = scene.objects.map((o) => ({
    id: o.id,
    role: o.kind === "footage" ? "footage" : o.kind === "type" ? "type" : "graphic",
    edit: o.kind === "footage" ? "linked" : "source"
  }));
  const work = { schema: 1, scene, shots: scene.shots.map((s) => ({ id: s.id, objects, effects: [plan.kind] })) };
  const result = route(work, caps);
  requireRoute(result, work, caps, "code");
  return result;
}
function routeSequence(graph, code) {
  const caps = seal2({
    schema: 1,
    kind: "capabilities",
    scope: "requested-bridge",
    code,
    blender: null,
    ae: { version: "inspect live host", verified: "pending-inspection" }
  });
  const scene = {
    schema: 1,
    id: "sequence",
    sourceHash: graph.hash,
    format: graph.format,
    shots: graph.layers.map((l, i) => ({ id: "shot-" + i, span: l.span })),
    objects: graph.media.map((m, i) => ({ id: "media-" + i, kind: "footage", label: m.id, sha256: m.sha256 }))
  };
  need2(graph.layers.every((l, i) => l.media === graph.media[i]?.id), "Changed layer binding");
  const work = { schema: 1, scene, shots: scene.shots.map((s, i) => ({
    id: s.id,
    need: ["aep", "movie"],
    effects: ["linked-media"],
    objects: [{ id: "media-" + i, role: "footage", edit: "linked" }]
  })) };
  const result = route(work, caps);
  requireRoute(result, work, caps, "ae");
  return result;
}

// ../studio/draw.mjs
import { execFileSync as execFileSync2, spawn as spawn2 } from "node:child_process";
import { constants as constants2, copyFileSync as copyFileSync2, mkdirSync as mkdirSync2, readFileSync, writeFileSync as writeFileSync2 } from "node:fs";
import { join as join4, resolve as resolve2 } from "node:path";
import { pipeline } from "node:stream/promises";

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
var mix = (a, b, t) => a + (b - a) * t;
var blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
function ink(width, height) {
  const k = width / 720, pixels = Buffer.alloc(width * height * 3);
  function poly(points, color, opacity = 1) {
    if (opacity <= 0) return;
    const pts = points.map(([x, y]) => [k * x, k * y]);
    let low = height, high = 0;
    for (const [, y] of pts) {
      low = Math.min(y, low);
      high = Math.max(y, high);
    }
    const [r, g, b] = color;
    for (let y = Math.max(0, Math.floor(low)); y < Math.min(height, Math.ceil(high)); y++) {
      let lx = width, hx = 0, n = 0;
      for (const off of [0.25, 0.75]) {
        const cy = y + off;
        let x0 = Infinity, x1 = -Infinity;
        for (let j = 0, i = pts.length - 1; j < pts.length; i = j++) {
          const a = pts[i], z = pts[j];
          if (a[1] <= cy === z[1] <= cy) continue;
          const x = mix(a[0], z[0], (cy - a[1]) / (z[1] - a[1]));
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
        }
        if (x0 <= x1) {
          lx = n ? (lx + x0) / 2 : x0;
          hx = n ? (hx + x1) / 2 : x1;
          n++;
        }
      }
      const start = Math.max(0, Math.floor(lx)), end = Math.min(width, Math.ceil(hx));
      const alpha = opacity * n / 2;
      for (let x = start, i = 3 * (width * y + start); x < end; x++, i += 3) {
        const a = alpha * (Math.min(x + 1, hx) - Math.max(x, lx));
        pixels[i] = mix(pixels[i], r, a) + 0.5;
        pixels[i + 1] = mix(pixels[i + 1], g, a) + 0.5;
        pixels[i + 2] = mix(pixels[i + 2], b, a) + 0.5;
      }
    }
  }
  function box(x, y, w, h, c, a) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, a);
  }
  function disc(x, y, r, c, a) {
    if (r <= 0) return;
    const steps = Math.max(8, Math.min(64, Math.ceil(r * 2)));
    poly(Array.from({ length: steps }, (_, i) => [x + r * Math.cos(i * 6.283185 / steps), y + r * Math.sin(i * 6.283185 / steps)]), c, a);
  }
  function line(x, y, u, v, d, c, a) {
    const l = Math.hypot(u - x, v - y);
    if (!l) return;
    const i = (v - y) * d / (2 * l), j = (x - u) * d / (2 * l);
    poly([[x - i, y - j], [x + i, y + j], [u + i, v + j], [u - i, v - j]], c, a);
  }
  function type(copy, x, y, h, c, { alpha = 1, width: width2 = 0.69, weight = 0.135, tracking = 0.22 } = {}) {
    const step = h * (width2 + tracking), d = h * weight;
    for (const ch of copy) {
      if (ch !== " ") {
        const lines = glyphs[ch].split("|");
        for (const path of lines) {
          let prior;
          for (const code of path.split(" ")) {
            const p = [x + code[0] * h * width2 / 6, y + code[1] * h / 8];
            if (prior) line(...prior, ...p, d, c, alpha);
            disc(...p, d * 0.5, c, alpha);
            prior = p;
          }
        }
      }
      x += step;
    }
  }
  function numeral(n, x, y, h, c, a = 1) {
    const paths = {
      0: [[0.32, 0], [0.06, 0, 0, 0.19, 0, 0.5], [0, 0.81, 0.06, 1, 0.32, 1], [0.58, 1, 0.64, 0.81, 0.64, 0.5], [0.64, 0.19, 0.58, 0, 0.32, 0]],
      2: [[0, 0.25], [0.03, -0.1, 0.63, -0.1, 0.61, 0.26], [0.6, 0.52, 0.16, 0.62, 0, 1], [0.64, 1]],
      5: [[0.595, 0], [0.075, 0], [0.025, 0.485], [0.29, 0.21, 0.665, 0.4, 0.632, 0.7], [0.62, 1.06, 0.14, 1.105, 0, 0.84]]
    };
    for (const ch of String(n)) {
      let stroke = function(u, v) {
        line(x + start[0] * h, y + start[1] * h, x + u * h, y + v * h, 0.146 * h, c, a);
        disc(x + u * h, y + v * h, 0.073 * h, c, a);
        start = [u, v];
      };
      const path = paths[ch];
      if (!path) throw Error("Missing display digit");
      let start = path[0];
      disc(x + h * start[0], y + start[1] * h, 0.073 * h, c, a);
      for (const p of path.slice(1)) {
        if (p.length === 2) {
          stroke(...p);
          continue;
        }
        const [u, v] = start;
        for (let j = 1; j <= 14; j++) {
          const t = j / 14, s = 1 - t;
          stroke(
            u * s ** 3 + 3 * p[0] * s * s * t + 3 * p[2] * s * t * t + p[4] * t ** 3,
            v * s ** 3 + 3 * p[1] * s * s * t + 3 * p[3] * s * t * t + p[5] * t ** 3
          );
        }
      }
      x += 0.887 * h;
    }
  }
  return { pixels, poly, box, disc, line, type, numeral };
}

// ../studio/extract.mjs
var need3 = (v, s) => {
  if (!v) throw new TypeError(s);
};
var unit = (n) => Math.min(1, Math.max(0, n));
var ease = (t) => unit(t) ** 3 * (10 + unit(t) * (-15 + 6 * unit(t)));
var range = (x, a, b) => ease((x - a) / (b - a));
var out = (t) => 1 - (1 - unit(t)) ** 4;
var int2 = (n, a, b) => Number.isSafeInteger(n) && n >= a && n <= b;
function keys(obj, list) {
  need3(obj && Object.getPrototypeOf(obj) === Object.prototype && Object.keys(obj).every((k) => list.split(" ").includes(k)), "Expected " + list);
}
function extractPlan(job, map) {
  keys(job, "schema id revision kind span style focus panel sources open result timing gains");
  need3(job.schema === 1 && job.kind === "extract" && /^[a-z][a-z0-9-]{0,62}$/.test(job.id) && typeof job.id === "string" && int2(job.revision, 1, 99999), "Use a schema 1 extract scene with a short id and positive revision");
  const { format: format2 } = map, { rate: [n, d], width, height } = format2;
  need3(width * 16 === height * 9 && int2(width, 180, 1440) && width % 2 === 0 && int2(n, 1, 1e6) && int2(d, 1, 1e6) && n / d >= 23 && n / d <= 61 && format2.audioHz === 48e3 && [1, 2].includes(format2.channels), "Expected 9:16 at 23\u201361 fps with 48 kHz dialogue");
  const { span, style, focus, panel, sources, timing: t, gains = {}, open, result } = job;
  need3(Array.isArray(span) && span.length === 2 && int2(span[0], 0, format2.frames - 1) && int2(span[1], span[0] + 1, format2.frames), "Check source range");
  const frames = span[1] - span[0];
  need3(frames * d <= n * 30 && frames >= 90 && frames <= 900, "Choose 90\u2013900 frames up to 30s");
  for (const f of span) need3(!map.words.some((w) => w.f < f && w.end > f), "Selection divides a word");
  need3(!map.screens.some((s) => s.cut[0] < span[1] && s.cut[1] > span[0]), "Select presenter footage without baked screens");
  need3(printable(open) && printable(result), "Use 1\u201314 uppercase letters, digits, spaces or . / -");
  need3(
    Array.isArray(sources) && sources.length === 5 && sources.every((x, i) => int2(x, 1, 20) && (!i || x > sources[i - 1])),
    "Select five ascending page numbers from 1 to 20"
  );
  need3(Number.isFinite(focus) && focus >= 0 && focus <= 1 && Number.isFinite(panel) && panel >= 0.53 && panel <= 0.65, "Check source crop and panel ratio");
  keys(style, "paper ground accent");
  for (const k of ["paper", "ground", "accent"]) need3(/^#[a-f0-9]{6}$/i.test(style[k]), "Use hex colors");
  keys(t, "spread mark hit");
  const { spread, mark, hit } = t;
  need3(
    int2(spread, 14, frames) && int2(mark, spread + 10, frames) && int2(hit, mark + 60, frames - Math.ceil(0.85 * n / d)),
    "Leave time for the opening, transfer and final hold"
  );
  keys(gains, "turn select land");
  need3(Object.values(gains).every((x) => Number.isFinite(x) && x >= -90 && x <= 3), "Use cue gains between -90 and +3 dB");
  const sample = (f) => Math.round(f * 48e3 * d / n);
  const words = map.words.filter((w) => w.f >= span[0] && w.end <= span[1]).map((w, i) => ({ id: "word-" + i, f: w.f - span[0], text: w.w }));
  const sheets = Array.from({ length: 20 }, (_, i) => ({ id: "sheet-" + (i + 1), kind: "sheet", number: i + 1 }));
  const lines = sources.map((page, i) => ({ id: "line-" + (i + 1), kind: "excerpt", parent: "sheet-" + page, page }));
  const events = [
    { id: "turn", object: "sheets", verb: "feed", hit: spread, span: [0, mark], cue: "paper" },
    { id: "select", object: "citations", verb: "mark", hit: mark, span: [mark, hit - 20], cue: "paper" },
    { id: "land", object: "citations", verb: "stop", hit, span: [hit - 20, frames], cue: "wood" }
  ];
  const shots = [{ id: "report", span: [0, mark] }, { id: "collect", span: [mark, hit] }, { id: "review", span: [hit, frames] }];
  const scene = {
    schema: 1,
    id: job.id,
    revision: job.revision,
    sourceHash: map.hash,
    style,
    format: { ...format2, frames, samples: sample(frames) },
    words,
    shots,
    events,
    objects: [{ id: "sheets", kind: "group" }, { id: "citations", kind: "group" }, ...sheets, ...lines]
  };
  const hits = events.map((e) => ({ ...e, f: e.hit, sample: sample(e.hit) }));
  const contacts = lines.map((l, i) => ({ event: "select", f: mark + i * 4, object: l.id }));
  const edits2 = Object.fromEntries(events.map((e, i) => [e.id, { gainDb: gains[e.id] ?? [-8, -15, -12][i] }]));
  const poses = Array.from({ length: frames }, (_, f) => {
    const shift = range(f, hit - 39, hit - 4), spreadEase = range(f, 0, spread + 17);
    const turn = range(f, spread + 7, mark + 12);
    const camera = { tilt: mix(-0.078, 5e-3, turn) * (1 - shift), scale: mix(0.91, 1, turn) };
    const pages = sheets.map(({ id: id2 }, i) => {
      const col = i % 5, row = Math.floor(i / 5), ix = col - 2, iy = row - 1.5;
      const t2 = out((f - i % 5 * 1.4 - row * 1.8) / (spread + 7));
      const peel = range(f, hit - 32 + row * 2 + col, hit - 9 + row * 1.7 + col);
      const rise = Math.sin((t2 + peel) * Math.PI);
      const u = ix * 120 * camera.scale, v = iy * 110 * camera.scale;
      const z = 0.87 + 0.13 * t2 - 0.25 * peel;
      const x = 360 + mix(-i * 0.8 + 9, u - v * camera.tilt, t2) + 26 * rise + ix * 70 * peel;
      const y = 384 + mix(i * 1.5 - 16, v + u * camera.tilt, t2) - 86 * rise + 555 * peel;
      const angle = (1 - t2) * (i - 11) * 0.025 + camera.tilt * 0.7 + peel * ix * 0.19;
      return { id: id2, x, y, w: 86 * z, h: 97 * z, angle, bend: rise * 0.7, fade: 1 - peel };
    });
    const marks = lines.map(({ id: id2, page }, i) => {
      const p = pages[page - 1], offset = (i % 3 - 1) * 12 + 8;
      const select = out((f - mark - i * 4 + 5) / 10);
      const start = hit - 43 + i * 3, phase = unit((f - start) / (hit - 8 + i * 2 - start));
      const r = ease(phase), arc = Math.sin(Math.PI * phase);
      const lift = range(f, hit - 43, hit - 21);
      const col = (page - 1) % 5 - 2, row = Math.floor((page - 1) / 5) - 1.5;
      const sourceX = 360 + col * 120 - row * 0.55 - Math.sin(35e-4) * offset;
      const sourceY = 384 + row * 110 + col * 0.6 + Math.cos(35e-4) * offset;
      const age = f - (hit - 8 + i * 2);
      const rebound = age > 0 ? Math.sin(age * 0.54) * Math.exp(-age * 0.21) * 5 : 0;
      const attached = f < hit - 43;
      return {
        id: id2,
        page,
        select,
        r,
        x: attached ? p.x - Math.sin(p.angle) * offset : mix(sourceX, 360, r) + arc * (i % 2 ? 22 : -22),
        y: attached ? p.y + Math.cos(p.angle) * offset : mix(sourceY, 211 + i * 79, lift) - Math.sin(lift * Math.PI) * 22 + rebound,
        w: mix(0.79 * 86, 558, r),
        h: mix(97 * 0.095, 62, r),
        angle: attached ? p.angle : 35e-4 * (1 - lift) - 0.038 * arc
      };
    });
    return { f, sample: sample(f), shot: shots.find((s) => s.span[1] > f).id, camera, pages, marks, shift, spread: spreadEase };
  });
  return seal2({ schema: 1, kind: "extract", job, scene, hits, edits: edits2, contacts, frames: poses });
}
function panelPainter(plan) {
  const { width, height } = plan.scene.format;
  const { open, result, style, panel, timing } = plan.job;
  const h = 2 * Math.round(height * panel / 2), k = width / 720;
  const g = ink(width, h), { pixels, poly, box, line, type, disc, numeral } = g;
  const ground = rgb(style.ground), paper2 = rgb(style.paper), accent = rgb(style.accent);
  const black = [6, 8, 10], white = [255, 255, 248], muted = blend(paper2, ground, 0.55);
  const backdrop = Buffer.alloc(pixels.length);
  let seed = 5439;
  function random2() {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return seed / 4294967296;
  }
  for (let j = 0, i = 0; j < h; j++) for (let x = 0; x < width; x++) {
    const u = x / width, v = j / h;
    const bloom = Math.exp(-4 * ((u - 0.3) ** 2 + (v - 0.3) ** 2));
    const grain = 10 * (random2() - 0.5) - 12 * v * v;
    for (let q = 0; q < 3; q++) backdrop[i++] = Math.max(0, Math.min(255, ground[q] + grain + (0.09 * accent[q] + 8) * bloom));
  }
  function sheet(p, i) {
    const { x, y, w, h: h2, angle, fade, bend } = p;
    if (fade <= 0) return;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    function point(u, v) {
      const a2 = (u - 0.5) * w, b2 = (v - 0.5) * h2 + bend * (u - 0.5) ** 2 * h2 * 0.35;
      return [x + cos * a2 - sin * b2, y + sin * a2 + cos * b2];
    }
    function rect(u, v, a2, b2, c, alpha = 1) {
      poly([point(u, v), point(u + a2, v), point(u + a2, v + b2), point(u, v + b2)], c, alpha * fade);
    }
    for (let j = 6; j >= 1; j--) rect(-0.01 * j, 0.038 - 2e-3 * j, 1 + j * 0.024, 1 + 0.02 * j, black, 0.14);
    rect(0, 0.02, 1, 1, muted);
    const pageTone = blend(paper2, ground, 0.045 * (i % 3));
    rect(0, 0, 1, 1, pageTone);
    for (let j = 0; j < 7; j++) rect(j / 7, 0, 0.15, 1, black, 0.032 * j / 6 + 0.12 * bend * (j / 7) ** 2);
    rect(0.092, 0.087, 0.19, 0.042, ground, 0.94);
    rect(0.72, 0.088, 0.18, 0.024, ground, 0.79);
    rect(0.09, 0.166, 0.81, 0.012, ground, 0.7);
    for (let j = 0; j < 10; j++) {
      const v = 0.24 + 0.066 * j;
      rect(0.094, v, j === 9 ? 0.41 : 0.6 + (i * 27 + j * 53) % 13 / 65, 0.021, ground, 0.5);
    }
    const a = point(0.84, 0), b = point(1, 0), z = point(1, 0.14);
    poly([a, b, z], blend(ground, black, 0.6), fade);
    poly([a, z, point(0.84, 0.146)], blend(pageTone, ground, 0.32), fade);
  }
  function mark(p) {
    if (p.select <= 0) return;
    const { x, y, w, h: h2, angle, r, select, page } = p;
    const c = Math.cos(angle), s = Math.sin(angle);
    const at = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    const rect = (u, v, a, b, col, opacity = 1) => poly([at(u, v), at(u + a, v), at(u + a, v + b), at(u, v + b)], col, opacity);
    if (r > 0) for (let j = 1; j <= 5; j++) rect(-w / 2 - j, -h2 / 2 + 3, w + 2 * j, h2 + j, black, 0.18 * r);
    const fill = blend(accent, paper2, 0.98 * r);
    rect(-w / 2, -h2 / 2, w * select, h2, fill);
    const lit = range(r, 0.4, 1);
    const stripeH = h2 * mix(0.25, 0.08, r);
    rect(-w * 0.44 + w * 0.09 * r, -stripeH * 0.5, w * 0.71 * select * (1 - r * 0.28), stripeH, ground, 0.82);
    if (lit <= 0) return;
    rect(-w * 0.5, -h2 / 2, w * 0.093, h2, accent, lit);
    for (let j = 0; j < 2; j++) {
      const dot = at(-w * 0.465 + j * 10, -2);
      disc(...dot, 4.4 * lit, ground);
      poly([dot, at(-w * 0.465 + j * 10 + 3, 0), at(-w * 0.465 + j * 10 - 6, 9)], ground, lit);
    }
    rect(w * 0.203, -h2 * 0.28, 1, h2 * 0.56, ground, lit * 0.4);
    if (r > 0.89) {
      const [tx, ty] = at(w * 0.247, -10);
      type("P. " + String(page).padStart(2, "0"), tx - 6, ty, 20, ground, { alpha: range(r, 0.89, 1), weight: 0.15, tracking: 0.26 });
    }
  }
  function heading(copy, n, x, y, alpha) {
    if (alpha <= 0) return;
    numeral(n, x, y, 78, accent, alpha);
    const start = x + (n === 20 ? 157 : 91);
    const height2 = Math.min(46, (562 - start) / (copy.length * 0.93));
    type(copy, start, y + 38 - height2 / 2, height2, paper2, { alpha, width: 0.66, tracking: 0.27, weight: 0.158 });
  }
  return { h, paint(f) {
    backdrop.copy(pixels);
    const frame = plan.frames[f], { shift, spread } = frame;
    for (let i = 0; i < 41; i++) {
      const x = 60 + i * 15;
      box(x, 145, 1, i % 5 === 0 ? 9 : 4, paper2, i % 5 === 0 ? 0.5 : 0.25);
    }
    box(60, 144, 602, 1, paper2, 0.22);
    const scan = range(f, timing.mark - 8, timing.mark + 29) * (1 - shift);
    box(60, 143, 602 * scan, 2, accent, 0.95);
    const reveal = out((f + 2) / 17);
    const flip = range(f, timing.hit - 28, timing.hit - 16);
    const lift = range(f, timing.hit - 37, timing.hit - 28);
    heading(open, 20, 72, 38 + (1 - reveal) * 28 - 135 * lift, (1 - lift) * reveal);
    heading(result, 5, 72, 38 + (1 - flip) * 36, flip);
    const rate = range(f, timing.hit - 10, timing.hit + 9);
    for (let i = 0; i < 20; i++) {
      const a = 6.283185 * i / 20 + spread * 0.7 + scan * 0.7 + rate * 1.1;
      const r = 17 + rate * 6;
      line(618 + Math.cos(a) * r, 77 + Math.sin(a) * r, 618 + Math.cos(a) * 37, 77 + Math.sin(a) * 37, 3, i % 4 ? muted : accent);
    }
    frame.pages.forEach(sheet);
    frame.marks.forEach(mark);
    const y = 609;
    box(60, y, 602, 1, paper2, 0.27);
    type("01", 60, y + 20, 13, muted);
    type("02", 636, y + 20, 13, muted);
    box(109, y + 26, 502, 1.5, muted, 0.55);
    box(109, y + 26, 502 * unit((f + 1) / plan.frames.length), 2, accent);
    return pixels;
  } };
}

// ../studio/passage.mjs
var need4 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var integer = (v, a, b) => Number.isSafeInteger(v) && v >= a && v <= b;
var unit2 = (t) => Math.min(1, Math.max(0, t));
var ease2 = (t) => unit2(t) ** 3 * (10 + unit2(t) * (-15 + 6 * unit2(t)));
var ramp = (v, a, b) => ease2((v - a) / (b - a));
var tau = Math.PI * 2;
function keys2(o, list) {
  need4(o && Object.getPrototypeOf(o) === Object.prototype && Object.keys(o).every((k) => list.split(" ").includes(k)), "Expected " + list);
}
function passage(job, map) {
  keys2(job, "schema id kind revision span panel focus style mechanism cards");
  const { schema, id: id2, kind, revision, span, style, mechanism, cards, focus, panel } = job;
  need4(
    schema === 1 && kind === "passage" && typeof id2 === "string" && /^[a-z][a-z0-9-]{0,50}$/.test(id2) && integer(revision, 1, 9999),
    "Expected a versioned passage"
  );
  need4(
    ["type", "press", "search"].includes(mechanism) && Array.isArray(cards) && cards.length >= 3 && cards.length <= 20,
    "Select a mechanism with 3 to 20 cards"
  );
  const { format: format2, words, screens } = map, { rate: [num, den], width, height } = format2;
  need4(integer(width, 180, 1440) && width % 2 === 0 && width * 16 === height * 9 && integer(num, 1, 1e6) && integer(den, 1, 1e6) && num / den >= 23 && num / den <= 61 && format2.audioHz === 48e3 && [1, 2].includes(format2.channels), "Use a vertical 48 kHz cut");
  need4(Array.isArray(span) && span.length === 2 && integer(span[0], 0, format2.frames - 1) && integer(span[1], span[0] + 1, format2.frames) && !span.some((f) => words.some((w) => w.f < f && w.end > f)), "Keep whole words in range");
  need4(!screens.some((s) => s.cut[0] < span[1] && s.cut[1] > span[0]), "Preserve the existing screen insert");
  const frames = span[1] - span[0], fps = num / den;
  need4(
    frames <= Math.min(fps * 30, 900) && Number.isFinite(panel) && panel >= 0.54 && panel <= 0.65 && Number.isFinite(focus) && focus >= 0 && focus <= 1,
    "Check crop and duration up to 30s"
  );
  keys2(style, "paper ground accent");
  for (const key of ["paper", "ground", "accent"]) need4(/^#[a-f0-9]{6}$/i.test(style[key]), "Use hex colors");
  const sample = (f) => Math.round(f * 48e3 * den / num);
  const copy = words.filter((w) => w.f >= span[0] && w.end <= span[1]).map((w, i) => ({ id: "word-" + i, f: w.f - span[0], text: w.w }));
  const starts = cards.map((c, i) => {
    keys2(c, "at word lead lines tag");
    const { at, word, lead, lines } = c;
    need4(
      integer(at, span[0], span[1] - 1) && integer(lead, 0, Math.ceil(0.6 * fps)) && copy.some((w) => w.f + span[0] === at && w.text === word),
      "Bind each card to a word at its absolute cut frame"
    );
    need4(Array.isArray(lines) && lines.length === 2 && lines.every(printable), "Write two short lines per card");
    need4(c.tag === void 0 || printable(c.tag), "Use a short tag");
    const f = at - lead - span[0];
    need4(i !== 0 || f === 0, "Start the first card at the selection edge");
    return f;
  });
  const shots = starts.map((f, i) => {
    const end = starts[i + 1] ?? frames;
    need4(end - f >= Math.ceil(0.62 * fps), "Leave reading time for each beat");
    return { id: "beat-" + i, span: [f, end], lines: cards[i].lines, ...cards[i].tag ? { tag: cards[i].tag } : {} };
  });
  const objects = [{ id: "carrier", kind: "graphic", mechanism }, { id: "lettering", kind: "type" }];
  const material = { type: "wood", press: "paper", search: "metal" }[mechanism];
  const events = shots.map(({ span: [f, end] }, i) => ({
    id: "change-" + i,
    object: "carrier",
    verb: "stop",
    span: [f, end],
    hit: f + Math.round(fps * 0.2),
    cue: material
  }));
  const hits = events.map((e) => ({ ...e, f: e.hit, sample: sample(e.hit) }));
  const edits2 = Object.fromEntries(events.map((e) => [e.id, { gainDb: mechanism === "search" ? -25 : -18 }]));
  const scene = {
    schema: 1,
    id: id2,
    revision,
    sourceHash: map.hash,
    style,
    format: { ...format2, frames, samples: sample(frames) },
    words: copy,
    objects,
    events,
    shots
  };
  return seal2({ schema: 1, kind: "passage", scene, job, hits, contacts: [], edits: edits2 });
}
function passagePainter(plan) {
  const { scene, job: { style, mechanism, panel } } = plan;
  const { width, height, rate: [n, d] } = scene.format;
  const h = 2 * Math.round(height * panel / 2), g = ink(width, h);
  const { pixels, box, disc, line, poly, type } = g;
  const paper2 = rgb(style.paper), dark = rgb(style.ground), color = rgb(style.accent), black = [0, 2, 4];
  const soft = blend(paper2, dark, 0.48), shadow = blend(black, dark, 0.24);
  const base2 = Buffer.alloc(pixels.length);
  let seed = 333;
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < width; i++) {
    seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
    const u = i / width - 0.5, v = j / h - 0.26, b = 11 * (seed / 4294967296 - 0.5);
    const light = Math.exp(-6 * (u * u + v * v));
    for (let q = 0; q < 3; q++) base2[k++] = Math.min(255, Math.max(0, dark[q] + b + light * (12 + 0.06 * color[q]) - 6 * v));
  }
  function center(s, x, y, w, max, c, a = 1, spacing = 0.24, weight = 0.145) {
    const H = Math.min(max, w / (s.length * (0.67 + spacing) - spacing));
    type(s, x - (s.length * (0.67 + spacing) - spacing) * H / 2, y - H / 2, H, c, { alpha: a, width: 0.67, weight, tracking: spacing });
  }
  function burst(x, y, a, r, col) {
    for (let i = 0; i < 12; i++) {
      const t = i * tau / 12 + a;
      line(x + Math.cos(t) * r * 0.23, y + Math.sin(t) * r * 0.23, x + Math.cos(t) * r, y + Math.sin(t) * r, r * 0.16, col);
    }
  }
  function press(i, t, lines) {
    const q = ramp(t, -1, 6), settle = 12 * Math.exp(-0.24 * Math.max(0, t - 6)) * Math.sin(0.55 * Math.max(0, t - 6));
    const dy = 398 * q + settle;
    function ticket(y, [top, bottom], idx) {
      if (y > 720) return;
      for (let j = 7; j >= 1; j--) box(101 - j * 2, y + j * 2, 518 + j * 4, 388, black, 0.11);
      box(101, y, 518, 388, blend(paper2, dark, 0.04));
      for (let k = 0; k < 36; k++) {
        const v = k / 36;
        box(101, y + 388 * v, 518, 11, shadow, 0.06 * v + 0.075 * (0.5 + 0.5 * Math.cos(v * tau)));
      }
      for (let k = 0; k < 13; k++) {
        for (const x of [119, 601]) disc(x, y + 14 + 30 * k, 6, shadow);
      }
      box(146, y + 26, 428, 45, dark);
      burst(171, y + 48, 0, 13, color);
      const tag = scene.shots[idx].tag;
      if (tag) center(tag, 360, y + 48, 292, 24, paper2, 1, 0.29);
      else for (let k = 0; k < 41; k++) box(231 + k * 6, y + 39, k * 13 % 4 + 1, 20, paper2, 0.9);
      burst(548, y + 48, 0, 13, color);
      center(top, 360, y + 132, 397, 42, dark);
      center(bottom, 360, y + 226, 395, 80, dark, 1, 0.21, 0.175);
      for (let k = 0; k < 39; k++) box(150 + k * 11, y + 293, 6, 1.8, dark, 0.7);
      for (let k = 0; k < scene.shots.length; k++) disc(172 + 376 * k / (scene.shots.length - 1), y + 333, k === idx ? 9 : 5, k === idx ? color : dark);
      for (let k = 0; k < 34; k++) poly([[101 + k * 15.25, y + 388], [116.25 + k * 15.25, y + 388], [108.625 + k * 15.25, y + 380]], dark);
    }
    if (i) ticket(149 + dy + 360 * ramp(t, 3, 12), scene.shots[i - 1].lines, i - 1);
    ticket(149 + dy - 398, lines, i);
    base2.copy(pixels, 0, 0, Math.round(150 * width / 720) * width * 3);
    for (let j = 0; j < 27; j++) box(101, 150 + j, 518, 1, black, 0.72 * (1 - j / 27) ** 2);
    box(55, 57, 610, 96, shadow);
    for (let j = 0; j < 47; j++) box(77, 98 + j, 566, 1.5, blend(black, soft, 0.16 + 0.52 * Math.sin(j * Math.PI / 47) ** 3));
    for (let k = 0; k < 24; k++) box(83 + 23 * k, 106, 1, 30, shadow, 0.48);
    for (const x of [96, 624]) {
      disc(x, 108, 33, shadow);
      disc(x, 108, 27, soft);
      disc(x, 108, 24, dark);
      burst(x, 108, (i + q) * 1.9, 17, color);
    }
    box(148, 78, 424, 4, paper2, 0.16);
    box(148, 78, 424 * (i + q) / scene.shots.length, 4, color);
  }
  function search(i, t, [a, b]) {
    const sweep = ramp(t, 0, 9), sign = i % 2 ? -1 : 1;
    const time = scene.shots[i].span[0] * 30 * d / n + t;
    const x = 360 + sign * (84 - 168 * sweep), y = 308 + 13 * Math.sin(time * 0.046);
    for (let j = 0; j < 20; j++) {
      const v2 = 75 + j * 26;
      for (let k = 0; k < 10; k++) {
        const u2 = 60 + k * 61, len = 14 + (k * 19 + j * 13) % 41;
        box(u2, v2, len, 5, paper2, 0.1 + 0.13 * ((j + k) % 3 === 0));
      }
    }
    line(x, 38, x, 600, 1, color, 0.8);
    line(41, y, 679, y, 1, color, 0.8);
    for (let k = 0; k < 2; k++) {
      const u2 = k ? 655 : 65;
      box(u2, 44, 1, 38, paper2);
      box(u2 - (k ? 38 : 0), 44, 38, 1, paper2);
      box(u2, 562, 1, 38, paper2);
      box(u2 - (k ? 38 : 0), 600, 38, 1, paper2);
    }
    const angle = (x - 360) * 8e-3;
    const u = Math.sin(angle), v = Math.cos(angle);
    for (const [length2, size, c] of [[325, 68, black], [321, 60, soft], [317, 52, dark]]) {
      line(x + u * 175, y + v * 175, x + u * length2, y + v * length2, size, c);
    }
    for (let j = 248; j < 306; j += 7) line(x + u * j - v * 22, y + v * j + u * 22, x + u * j + v * 22, y + v * j - u * 22, 2, soft, 0.6);
    for (let j = 6; j >= 1; j--) disc(x, y + j * 3, 217 + j * 2, black, 0.12);
    for (const [r, c] of [[218, soft], [215, shadow], [208, paper2], [203, dark], [186, soft], [184, shadow]]) disc(x, y, r, c);
    for (let j = 0; j < 80; j++) {
      const theta = j * tau / 80 + (i + sweep) * 0.32, cos = Math.cos(theta), sin = Math.sin(theta);
      const r = j % 5 ? 195 : 190;
      line(x + cos * r, y + sin * r, x + cos * 201, y + sin * 201, j % 5 ? 1 : 3, j % 5 ? soft : color);
    }
    for (let j = 0; j < 10; j++) {
      const r = 173 - j * 8;
      disc(x, y, r, soft, 0.013);
    }
    const reveal = ramp(t, 1, 6), tag = scene.shots[i].tag;
    if (!tag) burst(x, y - 125, time * 0.018, 21, color);
    else center(tag, x, y - 118, 212, 21, paper2, reveal);
    center(a, x, y - 49, 310, 37, paper2, reveal);
    center(b, x, y + 22, 334, 63, color, reveal, 0.2, 0.16);
    box(x - 99, y + 80, 198, 1, soft, 0.44);
    for (let j = 0; j < scene.shots.length; j++) disc(x - 73 + 146 * j / (scene.shots.length - 1), y + 112, j === i ? 6 : 3, j === i ? color : soft);
    const scan = y - 149 + 298 * sweep;
    const half = Math.sqrt(166 ** 2 - (scan - y) ** 2);
    box(x - half, scan, half * 2, 3, color, 1 - sweep);
  }
  function kinetic(i, t, [a, b]) {
    const edge = ramp(t, -2, 5), sign = i % 2 ? 1 : -1;
    const wave = t < 6 ? 0 : Math.sin((t - 6) * 0.52) * Math.exp(-(t - 6) * 0.23);
    const s = 0.2 + 0.05 * (1 - edge) + 0.019 * wave;
    const y = 317 + wave * 9;
    const x = 360 + sign * (1 - edge) * 43;
    const tail = ramp(t, 0, 6);
    center(a, x, y - 103, 566, 59, paper2, edge, 0.28, 0.117);
    box(70, y - 30, 580, 1, paper2, 0.26);
    box(sign > 0 ? 70 : 650 - 580 * tail, y - 32, 580 * tail, 5, color);
    center(b, 360 - sign * (1 - tail) * 47, y + 79, 562, 134, color, tail, s, 0.178);
    const angle = i * 0.33 + edge * 0.33 + t * 0.015;
    if (scene.shots[i].tag) center(scene.shots[i].tag, 360, 92, 431, 35, paper2, edge);
    else burst(360, 92, angle, 39, color);
    for (let j = 0; j < scene.shots.length; j++) {
      const x2 = 360 + 34 * (j - (scene.shots.length - 1) / 2);
      box(x2 - 11, 541, 22, 4, j <= i ? paper2 : soft, j <= i ? 0.9 : 0.28);
    }
  }
  return { h, paint(f) {
    base2.copy(pixels);
    const i = scene.shots.findIndex((s) => f < s.span[1]), shot = scene.shots[i];
    const t = (f - shot.span[0]) * 30 * d / n;
    ({ press, search, type: kinetic })[mechanism](i, t, shot.lines);
    return pixels;
  } };
}

// ../studio/sound.mjs
import { createHash as createHash3 } from "node:crypto";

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
function cues(plan, edits2 = {}) {
  if (!record(edits2)) throw new TypeError("Sound edits must be keyed by hit ID.");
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
    const edit = Object.hasOwn(edits2, hit.id) ? edits2[hit.id] : {};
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
  for (const id2 of Object.keys(edits2)) {
    if (!result.some((cue) => cue.id === id2)) throw new TypeError("Unknown sound cue " + id2 + ".");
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
function band(hz3, low, high) {
  let a = 0, b = 0;
  const smooth = 1 - Math.exp(-tau2 * high / hz3);
  const reject = 1 - Math.exp(-tau2 * low / hz3);
  return (x) => {
    a += smooth * (x - a);
    b += reject * (a - b);
    return a - b;
  };
}
function wood(buffer, hz3, rng) {
  const crack = band(hz3, 900, 7200);
  const hollow = band(hz3, 220, 1100);
  for (let i = 0; i < buffer.length; i++) {
    const t = i / hz3;
    const noise = rng() * 2 - 1;
    const strike = 1.14 * crack(noise) * Math.exp(-245 * t) + 0.82 * hollow(noise) * Math.exp(-71 * t);
    const body = 0.82 * Math.sin(tau2 * (113 * t + 0.79 * (1 - Math.exp(-93 * t)))) * Math.exp(-24 * t);
    const grain = 0.51 * Math.sin(tau2 * 288 * t + 0.8) * Math.exp(-31 * t) + 0.47 * Math.sin(tau2 * 473 * t) * Math.exp(-51 * t) + 0.29 * Math.sin(tau2 * 914 * t + 1.7) * Math.exp(-66 * t) + 0.15 * Math.sin(tau2 * 2146 * t) * Math.exp(-107 * t);
    buffer[i] = strike + body + grain;
  }
}
function paper(buffer, hz3, rng, feed) {
  const edge = band(hz3, 1450, 9300);
  const brush = band(hz3, 480, 4100);
  const rate = 0.88 + rng() * 0.24;
  const slap = 365 + rng() * 230;
  const wrinkles = Array.from({ length: 9 }, () => ({
    time: 9e-3 + rng() * 0.072,
    level: 0.18 + rng() * 0.81,
    decay: 160 + rng() * 230
  })).sort((a, b) => a.time - b.time);
  for (let i = 0; i < buffer.length; i++) {
    const t = i / hz3 * rate;
    let flick = 0.71 * Math.exp(-239 * t);
    for (const wrinkle of wrinkles) {
      if (wrinkle.time > t) break;
      flick += wrinkle.level * Math.exp(-wrinkle.decay * (t - wrinkle.time));
    }
    const air = Math.sin(Math.PI * Math.min(1, t / 0.16)) ** 1.25;
    const slip = air * (0.65 + 0.27 * Math.sin(tau2 * 28 * t) + 0.11 * Math.sin(tau2 * 43 * t));
    const snap = (feed ? 0.28 : 0.56) * Math.sin(tau2 * slap * t + 0.4) * Math.exp(-89 * t);
    buffer[i] = snap + edge(rng() * 2 - 1) * flick + brush(rng() * 2 - 1) * slip;
  }
}
function foley(cue, index, hz3) {
  const heavy = cue.material === "wood";
  const feed = cue.verb === "feed";
  const rng = random(cue.id + "/" + index);
  const source = new Float32Array(Math.round(hz3 * (heavy ? 0.34 : 0.213)));
  if (cue.material === "metal") {
    for (let i = 0; i < source.length; i++) {
      const t = i / hz3;
      source[i] = (rng() - 0.5) * Math.exp(-410 * t) + Math.sin(tau2 * 479 * t + 0.1) * Math.exp(-32 * t) + 0.57 * Math.sin(tau2 * 1527 * t + 0.3) * Math.exp(-24 * t);
    }
  } else if (heavy) wood(source, hz3, rng);
  else paper(source, hz3, rng, feed);
  const target = heavy ? 0.45 : (feed ? 0.097 : 0.15) * (0.83 + 0.23 * rng());
  for (const [delay, gain] of [[0.011, 0.088], [0.023, 0.051], [0.047, 0.025]]) {
    const samples2 = Math.round(hz3 * delay);
    for (let i = source.length - 1; i >= samples2; i--) source[i] += source[i - samples2] * gain;
  }
  let peak = 0;
  for (const x of source) peak = Math.max(peak, Math.abs(x));
  const factor = 32767 * target * 10 ** (cue.gainDb / 20) / peak;
  return Int32Array.from(source, (value, i) => Math.round(value * factor * Math.min(1, (source.length - i - 1) / (hz3 * 7e-3))));
}

// ../studio/sound.mjs
var digest2 = (bytes) => createHash3("sha256").update(bytes).digest("hex");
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
function sound(plan, { dialogue: dialogue2, edits: edits2, mute = false } = {}) {
  if (typeof mute !== "boolean") throw new TypeError("Expected a boolean master mute.");
  const schedule = cues(plan, edits2);
  const { frames, rate, audioHz } = plan.scene.format;
  const samples2 = Math.round(frames * rate[1] * audioHz / rate[0]);
  const input2 = dialogue2 === void 0 ? null : readPcm16(dialogue2, audioHz, samples2);
  const channels = input2?.channels ?? 1;
  const files = {};
  const stems = {};
  const tracks = { paper: new Int32Array(samples2), wood: new Int32Array(samples2) };
  if (schedule.some((cue) => cue.material === "metal")) tracks.metal = new Int32Array(samples2);
  function expand(mono) {
    return channels === 1 ? mono : Int32Array.from({ length: mono.length * 2 }, (_, i) => mono[i >> 1]);
  }
  for (const [position, cue] of schedule.entries()) {
    const track = tracks[cue.material];
    const waves = cue.contacts.map((contact, index) => {
      const wave = foley(cue, index, audioHz);
      contact.samples = Math.min(wave.length, samples2 - contact.sample);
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
  const mix2 = new Int32Array(samples2 * channels);
  function save2(name, pcm) {
    const peak = verifyPeak(pcm, name);
    const file = name + ".wav";
    files[file] = writePcm16(pcm, audioHz, channels);
    return { file, peak, sha256: digest2(files[file]) };
  }
  if (input2 && !mute) {
    for (let i = 0; i < mix2.length; i++) mix2[i] = input2.pcm.readInt16LE(i * 2);
  }
  stems.dialogue = save2("dialogue", mix2);
  for (const [name, mono] of Object.entries(tracks)) {
    const stem = expand(mono);
    stems[name] = save2(name, stem);
    for (let i = 0; i < mix2.length; i++) mix2[i] += stem[i];
  }
  const master = save2("mix", mix2);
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
    samples: samples2,
    channels,
    pcmBits: 16,
    mute,
    dialogue: input2 ? { sha256: digest2(dialogue2) } : null,
    source: tracks.metal ? "Original synthesized metal and wood" : "Original synthesized paper and wood",
    cues: schedule,
    stems,
    master,
    markers,
    syncEvents
  };
  return { manifest, files };
}

// ../studio/preview.mjs
import { createHash as createHash4 } from "node:crypto";

// ../studio/printshop.mjs
function printshop(canvas, plan) {
  const { scene, lanes, direction } = plan;
  const { ground, paper: paper2, accent } = scene.style;
  const relay = direction === "switchboard", overflow = direction === "overflow";
  const pixels = Math.min(canvas.width, canvas.height) / 1e3;
  const W = canvas.width / pixels, H = canvas.height / pixels;
  const project = ([x, y]) => [x * W, y * H];
  const object = (kind) => project(scene.objects.find((o) => o.kind === kind).at);
  const [dx, dy] = object("desk"), [sx, sy] = object("stamp");
  const [mx, my] = object("imprint");
  const key = plan.frames[0].pages[0]?.id;
  const tau4 = 2 * Math.PI;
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
    ctx.ellipse(x, y, w, h, 0, 0, tau4);
    finish(fill, stroke, weight);
  }
  function disc(x, y, r, fill, stroke, weight) {
    oval(x, y, r, r, fill, stroke, weight);
  }
  function shape2(d, fill, stroke, weight = 1) {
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
  function plate(w, h, density, draw2) {
    const source = raster(Math.ceil(w * density), Math.ceil(h * density));
    const output = ctx;
    ctx = source.getContext("2d");
    ctx.scale(density, density);
    ctx.translate(w / 2, h / 2);
    ctx.lineCap = ctx.lineJoin = "round";
    draw2();
    ctx = output;
    return (x = 0, y = 0) => ctx.drawImage(source, x - w / 2, y - h / 2, w, h);
  }
  const seal3 = plate(220, 220, 4, () => {
    at(0, 0, -0.12);
    disc(0, 0, 96, null, accent, 7.5);
    disc(0, 0, 85, null, accent, 2.2);
    disc(0, 0, 66, null, accent, 3);
    for (let i = 0; i < 40; i++) {
      at(0, 0, i * tau4 / 40);
      if (i % 10 === 0) shape2("M0 -82 L2 -78 L7 -76 L2 -74 L0 -69 L-2 -74 L-7 -76 L-2 -78 Z", accent);
      else line(0, -78.5, 0, -73, accent, 3);
      pop();
    }
    shape2("M-51 -3 L-39 -16 L-14 8 L40 -35 L51 -22 L-16 38 Z", accent);
    ctx.globalCompositeOperation = "destination-out";
    const rng = random2(71);
    for (let i = 0; i < 3900; i++) {
      ctx.globalAlpha = 0.25 + rng() * 0.75;
      const r = rng() ** 4;
      oval(rng() * 204 - 102, rng() * 204 - 102, 0.18 + 1.2 * r, 0.1 + 0.55 * r, "#000");
    }
    pop();
  });
  function impression(x, y, radius) {
    at(x, y, 0, radius / 100);
    seal3();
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
    impression(mx, my, 302);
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
      shape2(edge, "#85613d");
      ctx.shadowColor = "transparent";
      at(0, -2);
      shape2(edge, paper2, "#fff7dd", 0.8);
      shape2(edge, linear(-56, -80, 37, 85, "#fffdeb80", "#ffda9900", "#eda96319", "#865a332f"));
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
        shape2("M39 -79 L37 -55 Q48 -54 60 -58 Z", "#66512b62");
        shape2("M39 -79 L39 -58 L60 -58 Z", linear(39, -58, 49, -70, "#fffce6", "#d1b997", "#f9e8c7"), "#fffceb", 0.6);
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
      shape2("M4 59 Q21 37 13 49 Q8 61 20 54 T22 58 Q22 60 31 55 L43 54", null, "#273b40", 1.05);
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
      shape2("M-60 65 Q3 82 60 63 L60 81 Q3 88 -60 76 Z", "#28211577");
      shape2("M-60 63 Q3 75 60 61 L60 69 Q3 84 -60 72 Z", linear(0, 62, 0, 81, "#fffbe5", "#f6e2bd", "#b2956a"));
      shape2("M-60 64 Q3 78 60 63", null, "#fff8db", 1.4);
    }
    if (p.stamped) impression(0, 0, 39);
    pop();
  }
  const laneSize = Math.min(1, 5 / lanes.length);
  const stop = scene.events.find((e) => e.verb === "stop").hit;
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
  function rails(frame) {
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
    const travel = Math.min(frame.f, stop);
    for (const [index, { x, y, socketY, path }] of paths.entries()) {
      const lit = index === 0 || frame.open > (index - 0.5) / lanes.length;
      const channel = linear(x - width / 2, 0, x + width / 2, 0, "#0e1718", "#34423f", "#34413e", "#28302e", "#0e1616");
      stroke(path, width, channel);
      ctx.save();
      ctx.setLineDash(relay ? [7, 10] : [2, 23]);
      ctx.lineDashOffset = -travel * 5;
      ctx.lineCap = "butt";
      stroke(path, width - 12 * laneSize, "#ffffff18");
      ctx.restore();
      at(x, y, 0, laneSize);
      const length2 = (socketY - y) / laneSize;
      if (relay) {
        for (const sign of [-1, 1]) {
          line(57 * sign, -22, 57 * sign, length2, "#090d0e", 9);
          line(57 * sign - 1, -22, 57 * sign - 1, length2, "#af7648", 4);
          line(57 * sign - 2, -22, 57 * sign - 2, length2, "#ffcc88", 1);
        }
      } else {
        for (const sign of [-1, 1]) {
          const edge = sign * (overflow ? 83 : 64);
          const trim = brass(edge - 4, 0, 8, 0);
          box(edge - 4, 0, 8, length2, trim);
          for (let t = 70; t < length2; t += 165) {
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
          box(edge - 10, length2 - 260, 20, 318, "#765637", 7, "#352b1e", 2);
          box(edge - 10, length2 - 259, 20, 310, brass(edge - 10, 0, 20, 0), 7);
        }
      }
      at(0, length2);
      box(-78, -18, 156, 60, "#101915", 14, "#0e1614", 4);
      box(-78, -22, 156, 55, linear(0, -22, 0, 34, "#61786a", "#263833", "#1a2320"), 14, "#c9a967", 1.5);
      for (const i of [-1, 1]) screw(65 * i, 5);
      if (!relay) {
        box(-49, -5, 98, 19, "#0a1412", 5, "#9e854a", 1);
        box(-44, 0, 88, 9, frame.f < stop ? "#c8ae72" : accent, 2);
      }
      pop();
      pop();
    }
  }
  function barriers(frame) {
    for (const lane of lanes) {
      const [x, y] = project(lane.socket);
      at(x, y, 0, laneSize);
      if (relay) {
        const lampY = 86;
        if (frame.f >= stop) lamp(0, lampY);
        else disc(0, lampY, 17, "#362711", "#ac854f", 3);
      } else if (frame.f >= stop) {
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
  const cast = plan.frames[0].operators;
  const humanScale = cast?.[0].scale ?? Math.min(1, H / 1450);
  const [seatX, seatY] = cast ? project(cast[0].at) : [dx - Math.max(0, W - H) * 0.14, dy + H * 0.198];
  const switchX = (relay ? -0.282 : -0.15) * W, switchY = -5e-3 * H;
  const bench = plate(deskWidth + 110, deskHeight + 125, 2.8, () => {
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
      at(0, 0, tau4 * i / 4);
      line(0, -34, 0, -53, "#bea274", 2);
      pop();
    }
    pop();
    at((relay ? 1 : -1) * (halfW - 43), 0, 0.03, Math.min(1, H / 1500));
    box(-6, -100, 18, 204, "#2913088c", 6);
    box(-8, -102, 16, 192, linear(-8, 0, 8, 0, "#0c1a1a", "#46605a", "#101817"), 6);
    for (const y of [-88, -39, -31, 74]) box(-9, y, 18, 4, brass(-9, 0, 18, 0), 2);
    shape2("M-8 82 H8 L0 106 Z", "#dfc585");
    line(-3, -84, -3, -52, "#eeb766", 3);
    pop();
  });
  function consoleSwitch(frame) {
    at(dx + switchX, dy + switchY);
    if (relay) {
      for (const [index, lane] of lanes.entries()) {
        const [x, y] = project(lane.socket);
        const path = new Path2D();
        const pin = 72 * ((index + 0.5) / lanes.length - 0.5);
        const fromX = x - dx - switchX, fromY = y - dy - switchY + 86 * laneSize;
        path.moveTo(fromX, fromY);
        const routeY = fromY + 20 + (index + 0.3) * 20 * laneSize;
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
      line(0, 6, 0, frame.f < stop ? -31 : 29, "#efcb7e", 10);
      const y = frame.f < stop ? -31 : 29;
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
  function clerk(frame, person) {
    if (frame.reveal <= 0) return;
    const live = Math.max(0, frame.f - reveal);
    const [px, py] = person ? project(person.at) : [seatX, seatY];
    at(px, py, 0, humanScale);
    ctx.globalAlpha = Math.min(1, 2 * frame.reveal);
    shade(20, 47, 300, 256);
    box(-150, -55, 300, 247, "#241e17", 97, "#37281c", 15);
    box(-145, -66, 285, 246, "#734128", 93, "#a96e42", 5);
    const wool = linear(-97, -69, 115, 138, "#ddb165", "#b37236", "#663a28");
    shape2("M-121 137 Q-169 63 -139 21 Q-119 -10 -77 -19 H78 Q123 -8 142 27 Q166 69 123 142 Q-1 200 -121 137Z", wool, "#60331d", 4);
    shape2("M-67 2 L0 156 L65 4 Z", "#ebe3cb");
    shape2("M-20 40 H22 L10 72 L23 118 L0 157 L-20 119 L-9 71 Z", accent);
    shape2("M-68 -4 L-95 38 L-67 49 L-81 66 L-13 146 Z M68 -4 L95 38 L67 49 L81 66 L13 146 Z", "#85502c");
    shape2("M98 52 Q157 117 193 5 L198 -132 L128 -133 L115 -12 Q126 4 98 52Z", wool, "#382016", 3);
    line(138, -10, 141, -92, "#e0a55e", 4);
    shape2("M127 -105 L194 -95 L194 -133 L130 -141 Z", "#f8eccc");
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
    shape2("M-85 9 C-115 -58 -84 -116 -55 -120 C-22 -163 61 -130 75 -98 Q88 -91 105 -99 Q102 -79 85 -69 Q98 -37 85 3 L72 -7 Q67 -60 44 -65 Q-9 -35 -59 -54 Q-72 -51 -72 -18 Z", linear(-87, -114, 84, -45, "#523124", "#2d211e", "#120f0f"));
    shape2("M-76 -78 Q-45 -138 39 -112 M-59 -79 Q-17 -78 38 -100", null, "#7e5239", 4);
    for (const s of [-1, 1]) {
      oval(s * 54, 30, 20, 10, "#cd512f66");
      line(s * 23, -43, s * 58, -35, "#4e291c", 8);
      const x = s * 41;
      disc(x, 0, 33, "#ffe3b9ac", "#201c17", 7);
      oval(x + glance * 6, -5, 8, 13 * blink + 1, "#1c1916");
      if (blink > 0.6) disc(x - 2 + glance * 6, -9, 2, "#fff9df");
      shape2(s < 0 ? "M-65 -9 Q-61 -22 -48 -25" : "M17 -9 Q21 -22 34 -25", null, "#fffad7bd", 4);
    }
    line(-8, -4, 8, -4, "#211c18", 6);
    shape2("M-1 3 Q-17 29 1 25 L10 22", "#cd7146", "#a45533", 3);
    shape2("M0 37 Q-19 21 -38 47 Q-18 56 0 45 Q15 56 39 47 Q26 23 0 37", "#36221b");
    oval(2, 63, 10, 6, "#562a21");
    pop();
    pop();
  }
  function hands(frame) {
    if (!frame.stamp.visible) return;
    const [x, y] = project(frame.stamp.at);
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
      if (side > 0 && frame.reveal <= 0) continue;
      if (side < 0) at(gripX, gripY, -0.08, humanScale);
      else {
        at(seatX + 159 * humanScale, seatY - 125 * humanScale, 0.06, humanScale);
        ctx.globalAlpha = Math.min(1, 2 * frame.reveal);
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
  function press(frame) {
    if (!frame.stamp.visible) return;
    const [x, y] = project(frame.stamp.at);
    const lift = 1 - frame.stamp.press;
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
    const squish = 1 - frame.stamp.press * 0.16;
    ctx.scale(1, squish);
    shape2("M-22 35 Q-13 60 -35 77 C-66 116 -15 139 22 124 Q58 107 35 77 Q12 58 22 35 Z", enamel, "#631808", 2);
    oval(0, 97, 43, 34, glow(-16, 77, 51, "#ffab78", accent, "#9e2716", "#6c1b0c"), "#5d1308", 1.5);
    oval(-17, 80, 10, 5, "#ffd0a8aa");
    pop();
    pop();
  }
  return (frame) => {
    ctx.setTransform(pixels, 0, 0, pixels, 0, 0);
    ctx.lineJoin = ctx.lineCap = "round";
    at(W / 2, H / 2, 0, frame.camera.zoom);
    const [x, y] = project(frame.camera.at);
    ctx.translate(-x, -y);
    if (frame.imprint) {
      endPlate();
    } else {
      floor();
      rails(frame);
      if (cast) for (const person of cast) clerk(frame, person);
      else clerk(frame);
      bench(dx, dy);
      consoleSwitch(frame);
      for (let i = frame.pages.length - 1; i >= 0; i--) {
        const p = frame.pages[i];
        if (p.scale > 0) sheet(p);
      }
      barriers(frame);
      for (const fleck2 of frame.flecks ?? []) {
        const [fx, fy] = project(fleck2.at);
        at(fx, fy, fleck2.angle * Math.PI / 180, fleck2.scale);
        box(-6, -2.5, 12, 5, "#efbe69", 1);
        box(-6, -2.5, 12, 1.5, "#ffecb5", 1);
        pop();
      }
      press(frame);
      hands(frame);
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
      if (frame.reveal > 0) {
        ctx.globalAlpha = frame.reveal;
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
      frame.imprint ? "#61381425" : "#05060595"
    );
    box(0, 0, W, H, lens);
    ctx.resetTransform();
    ctx.globalAlpha = frame.imprint ? 0.69 : 0.45;
    box(0, 0, canvas.width, canvas.height, grain);
    ctx.globalAlpha = 1;
  };
}

// ../studio/timeline.mjs
function landmarks(plan, f) {
  const frame = plan.frames[f];
  if (!Number.isInteger(f) || !frame) throw new RangeError("Frame outside this cut");
  const { shot, sample, camera } = frame;
  const { width, height } = plan.scene.format;
  const object = (kind) => plan.scene.objects.find((o) => o.kind === kind);
  const points = [];
  function point(id2, pos, active = true) {
    const at = pos.map((v, i) => (v - camera.at[i]) * camera.zoom + 0.5);
    points.push({ id: id2, at, depth: points.length, visible: active && at.every((v) => v >= 0 && v < 1) });
  }
  if (frame.imprint) {
    const mark = object("imprint");
    point(mark.id, mark.at);
  } else {
    for (const lane of plan.lanes) point(lane.id, lane.socket);
    const desk = object("desk");
    if (frame.operators) for (const person of frame.operators) point(person.id, person.at, frame.reveal > 0);
    else point(desk.id + "/clerk", [
      desk.at[0] - Math.max(0, width - height) * 0.14 / width,
      desk.at[1] + 0.198
    ], frame.reveal > 0);
    point(desk.id, desk.at);
    for (let i = frame.pages.length - 1; i >= 0; i--) {
      const p = frame.pages[i];
      point(p.id, p.at, p.scale > 0);
    }
    if (frame.flecks) for (const fleck of frame.flecks) point(fleck.id, fleck.at, fleck.scale > 0);
    if (frame.stamp.visible) point(object("stamp").id, frame.stamp.at);
  }
  return { f, shot, sample, points };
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
function verifyWav(src, hz3, samples2) {
  const prefix = "data:audio/wav;base64,";
  if (typeof src !== "string" || !src.startsWith(prefix)) throw new TypeError("Expected an embedded PCM WAV.");
  const b64 = src.slice(prefix.length);
  const wav = Buffer.from(b64, "base64");
  if (wav.toString("base64") !== b64) throw new TypeError("Malformed WAV data.");
  readPcm16(wav, hz3, samples2);
}

// ../studio/contact-sheet.mjs
function contactSheet(versions, screen, render2, select, seek) {
  const byId = (id2) => document.getElementById(id2);
  const buttons = [];
  const saved = [];
  const stats = { hits: 0, misses: 0, invalidated: [] };
  const thumbs = document.createElement("canvas");
  const scale = 196 / Math.max(screen.width, screen.height);
  thumbs.width = Math.round(screen.width * scale);
  thumbs.height = Math.round(screen.height * scale);
  const thumb = thumbs.getContext("2d");
  const path = location.pathname;
  for (const [i, plan] of versions.entries()) {
    const button = document.createElement("button");
    button.className = "version";
    button.dataset.id = plan.direction;
    button.onclick = () => select(plan.direction);
    const number = document.createElement("kbd");
    number.textContent = i + 1;
    const name = document.createElement("span");
    name.textContent = plan.title;
    button.append(number, name);
    byId("directions").append(button);
    buttons.push(button);
    const strip = [];
    for (const range2 of plan.ranges) {
      const slot = JSON.stringify(["studio-still-v1", path, plan.scene.id, plan.direction, range2.id]);
      let entry;
      try {
        entry = JSON.parse(sessionStorage.getItem(slot));
      } catch {
      }
      if (entry?.key === range2.key && typeof entry.src === "string" && entry.src.startsWith("data:image/jpeg;base64,")) {
        stats.hits++;
      } else {
        stats.misses++;
        if (entry) stats.invalidated.push({ direction: plan.direction, span: range2.span });
        render2(i, range2.frame);
        thumb.drawImage(screen, 0, 0, thumbs.width, thumbs.height);
        entry = { key: range2.key, src: thumbs.toDataURL("image/jpeg", 0.86) };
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
      label4.textContent = range2.id;
      still.append(image, label4);
      still.onclick = () => seek(range2.frame);
      still.title = "Frame " + range2.frame;
      strip.push(still);
    }
    saved.push(strip);
  }
  return {
    stats,
    show(i) {
      buttons.forEach((button, index) => button.setAttribute("aria-pressed", String(i === index)));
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
        const input2 = context.createMediaElementSource(audio);
        const output = context.createMediaStreamDestination();
        input2.connect(context.destination);
        input2.connect(output);
        sound2 = { context, output };
      }
      await sound2.context.resume();
    }
    let stream = canvas.captureStream(0);
    const track = stream.getVideoTracks()[0];
    const manual = typeof track.requestFrame === "function";
    if (!manual) {
      track.stop();
      stream = canvas.captureStream(rate[0] / rate[1]);
    }
    const copy = () => {
      ctx.drawImage(screen, 0, 0, canvas.width, canvas.height);
      if (manual) track.requestFrame();
    };
    if (voice) stream.addTrack(sound2.output.stream.getAudioTracks()[0].clone());
    const close = () => stream.getTracks().forEach((track2) => track2.stop());
    const chunks = [];
    let recorder;
    try {
      recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 18e5 });
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.start();
      copy();
    } catch (error) {
      close();
      throw error;
    }
    return {
      copy,
      finish() {
        return new Promise((resolve7, reject) => {
          recorder.onstop = () => {
            close();
            if (!chunks.length) return reject(new Error("The browser returned no video."));
            const type = mimeType.split(";")[0];
            resolve7({ blob: new Blob(chunks, { type }), extension: type.split("/")[1] });
          };
          if (recorder.state === "inactive") {
            close();
            reject(new Error("The browser encoder stopped early."));
          } else recorder.stop();
        });
      }
    };
  };
}

// ../studio/preview.mjs
function picturePair({ id: id2, format: format2, shots, hits, views, words = [] }, audio) {
  const total = format2?.frames;
  if (!Number.isSafeInteger(total) || total < 1 || ![
    format2.width,
    format2.height,
    format2.audioHz,
    format2.rate?.[0],
    format2.rate?.[1]
  ].every((n) => Number.isSafeInteger(n) && n > 0) || !Array.isArray(shots) || shots.at(-1)?.span?.[1] !== total || shots.some(({ span: [a, b] }, i) => a !== (i ? shots[i - 1].span[1] : 0) || !Number.isInteger(b) || b <= a) || !Array.isArray(hits) || hits.some((f) => !Number.isInteger(f) || f < 0 || f >= total)) {
    throw new TypeError("Expected one complete frame schedule.");
  }
  if (!Array.isArray(views) || views.length !== 2 || views[0].direction === views[1].direction || views.some((v) => ![v.direction, v.title].every((s) => typeof s === "string" && s.trim())))
    throw new TypeError("Supply two distinct views.");
  const clock = reviewClock({ format: format2, shots, words }, audio);
  const scene = { id: id2, revision: 1, format: format2, objects: [], events: hits.map((hit) => ({ hit })) };
  const images = [], indexes = /* @__PURE__ */ new Map();
  const versions = views.map(({ direction, title, pictures: pictures2, approximations }) => {
    if (!Array.isArray(pictures2) || pictures2.length !== total) throw new TypeError("Supply every frame of both views.");
    const hash3 = createHash4("sha256").update(JSON.stringify({ scene, shots, direction }));
    const frames = Array.from(pictures2, (bytes, f) => {
      if (!Buffer.isBuffer(bytes) || bytes[0] !== 255 || bytes[1] !== 216 || bytes[2] !== 255)
        throw new TypeError("Expected a JPEG at frame " + f);
      const key = createHash4("sha256").update(bytes).digest("hex");
      hash3.update(key);
      if (!indexes.has(key)) {
        indexes.set(key, images.length);
        images.push("data:image/jpeg;base64," + bytes.toString("base64"));
      }
      return {
        f,
        picture: indexes.get(key),
        shot: shots.find((s) => f < s.span[1]).id,
        active: [direction],
        pages: [],
        sample: Math.round(f * format2.audioHz * format2.rate[1] / format2.rate[0])
      };
    });
    const digest4 = hash3.digest("hex");
    const ranges = shots.map(({ id: id3, span }) => ({ id: id3, span, frame: Math.floor((span[0] + span[1]) / 2), key: digest4 }));
    return { scene, hash: digest4, direction, title, frames, ranges, approximations };
  });
  return documentFor({ versions, clock, images });
}
function documentFor(board) {
  const multi = !!board.versions;
  const data = JSON.stringify(board).replaceAll("<", "\\u003c");
  const extras = multi ? `,${contactSheet},${proxyRecorder}` : "";
  const script2 = `(${player2})(${printshop},${landmarks}${extras})`.replace(/\r\n?/g, "\n");
  const checksum = createHash4("sha256").update(script2).digest("base64");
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
    <small><b>Sketch</b> \xB7 ${board.clock?.src ? "Guide audio" : "Silent proxy"}</small>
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
<script>${script2}</script>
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
async function player2(renderer, project, makeSheet, makeRecorder) {
  const byId = (id2) => document.getElementById(id2);
  const board = JSON.parse(byId("plan").textContent);
  const versions = board.versions || [board];
  const { rate, width, height } = versions[0].scene.format;
  const { cues: cues2 = [], src, anchors } = board.clock || {};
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
  const multi = !!board.versions;
  const painters = [];
  if (board.images) {
    byId("status").textContent = "Preparing local frames\u2026";
    const pictures2 = board.images.map((src2) => {
      const image2 = new Image();
      image2.src = src2;
      return image2;
    });
    try {
      await Promise.all(pictures2.map((p) => p.decode()));
    } catch {
      byId("status").textContent = "Cannot decode the embedded pictures.";
      return;
    }
    if (pictures2.some((p) => p.naturalWidth !== width || p.naturalHeight !== height)) {
      byId("status").textContent = "Picture size does not match the cut.";
      return;
    }
    const ctx = screen.getContext("2d");
    renderer = () => (frame) => ctx.drawImage(pictures2[frame.picture], 0, 0, width, height);
    project = (plan2, f) => ({ f, shot: plan2.frames[f].shot, sample: plan2.frames[f].sample, points: [] });
  }
  const selection = multi ? JSON.stringify(["studio-direction", location.pathname, versions[0].scene.id]) : "";
  const status2 = (message) => {
    if (multi) byId("status").textContent = message;
  };
  const hint = () => status2(!audio && !cues2.length ? "Silent comparison. Switch at any frame." : anchors ? "Timing words only. No transcribed dialogue." : "Switch at any frame. The guide track keeps playing.");
  let current = -1, take, plan, animation = null, captioned = multi && cues2.length > 0, text3 = "";
  let recording2 = null, busy = false, record3;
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
  function drawCaption(sample) {
    const cue = cues2.find(({ span }) => sample.f >= span[0] && sample.f < span[1]);
    text3 = captioned && cue ? cue.text : "";
    if (!text3) return;
    const ctx = screen.getContext("2d");
    const size = Math.round(Math.min(width, height) * 0.056);
    const limit = width * 0.82;
    const lines = [];
    ctx.save();
    ctx.font = "700 " + size + "px system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    for (const phrase of text3.split("\n")) {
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
    const sample = plan.frames[f];
    image(take, f);
    if (multi) {
      drawCaption(sample);
      if (plan.frames[current]?.shot !== sample.shot || redraw) sheet.active(take, f);
      recording2?.copy();
    }
    current = f;
    scrub.value = f;
    byId("frame").textContent = "F " + String(f).padStart(3, "0") + " / " + end;
    byId("time").textContent = (f * frameTime / 1e3).toFixed(2) + " s";
    byId("active").textContent = [sample.shot, ...sample.active].join(" \xB7 ");
    byId("progress").style.width = percent(f);
  }
  function select(direction) {
    const i = versions.findIndex((p) => p.direction === direction);
    if (i < 0) throw new RangeError("Unknown treatment");
    if (busy || editor.open) return;
    take = i;
    plan = versions[take];
    const { scene } = plan;
    byId("identity").textContent = [scene.id, plan.direction, "v" + scene.revision].join("   \xB7   ");
    byId("limits").textContent = "Illustrated 2D proxy. Native lighting, depth and motion blur are unverified. " + (plan.approximations || []).map((a) => typeof a === "string" ? a : JSON.stringify(a)).join(" ");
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
      const frame = Math.max(current, Math.floor(elapsed / frameTime + 1e-7));
      if (frame > end || audio?.ended) {
        show(end);
        pause();
        stopExport(true);
        return;
      }
      show(frame);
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
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename2;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1e3);
  }
  function exporting(value) {
    busy = value;
    for (const button of document.querySelectorAll("button:not(#export), #scrub")) button.disabled = busy;
    byId("mute").disabled = busy || !audio;
    byId("captions").disabled = busy || !cues2.length;
    byId("captions").setAttribute("aria-pressed", String(captioned));
    byId("export").textContent = busy ? "Cancel" : "Save proxy";
  }
  async function stopExport(save2) {
    if (!recording2) return;
    const output = recording2;
    recording2 = null;
    try {
      const result = await output.finish();
      if (save2) {
        download(result.blob, plan.direction + "-proxy." + result.extension);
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
      recording2 = await record3();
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
    at = plan.frames[current];
    byId("anchor").textContent = "Frame " + at.f + " \xB7 " + at.shot;
    subject.replaceChildren();
    const ids = [...at.active, ...at.pages.map((p) => p.id), ...plan.scene.objects.map((o) => o.id)];
    for (const id2 of new Set(ids)) subject.add(new Option(id2, id2));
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
      scene: plan.scene.id,
      revision: plan.scene.revision,
      hash: plan.hash,
      direction: plan.direction,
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
      return plan.direction;
    },
    get caption() {
      return text3;
    },
    get cache() {
      return sheet?.stats;
    },
    landmarks: (f = current) => project(plan, f)
  });
  select(versions.some((p) => p.direction === initial) ? initial : versions[0].direction);
}

// ../studio/draw.mjs
var need5 = (ok, why) => {
  if (!ok) throw new TypeError(why);
};
var get = (file) => JSON.parse(readFileSync(file, "utf8"));
var quiet = ["-nostdin", "-v", "error", "-xerror", "-n"];
var mov = ["-protocol_whitelist", "file", "-f", "mov", "-i"];
var run2 = (cmd, args) => execFileSync2(cmd, args, { timeout: 18e4, maxBuffer: 64e6, stdio: ["ignore", "pipe", "pipe"] });
var ff = (args) => run2("ffmpeg", [...quiet, ...args]);
function tools() {
  const check4 = (cmd, flag) => String(run2(cmd, ["-hide_banner", flag]));
  const encoders = check4("ffmpeg", "-encoders"), filters = check4("ffmpeg", "-filters");
  const missing = ["libx264", "aac", "mjpeg", "pcm_s16le"].filter((name) => !encoders.split(/\s+/).includes(name));
  for (const op of ["trim", "crop", "vstack", "scale", "format", "setpts"]) if (!filters.split(/\s+/).includes(op)) missing.push(op);
  if (Number(process.versions.node.split(".")[0]) < 24) missing.push("Node 24+");
  return seal2({
    schema: 1,
    kind: "tools",
    node: process.versions.node,
    platform: process.platform,
    arch: process.arch,
    ffmpeg: check4("ffmpeg", "-version").split("\n")[0],
    ffprobe: check4("ffprobe", "-version").split("\n")[0],
    codecs: sha(encoders + filters),
    font: "Comp Room stroke alphabet 1",
    missing,
    applications: "Not probed. This renderer never calls a native authoring application."
  });
}
function selectVoice(wav, { samples: samples2, channels, rate }, [start, end]) {
  const time = (f) => Math.round(f * 48e3 * rate[1] / rate[0]);
  const input2 = readPcm16(wav, 48e3, samples2);
  need5(input2.channels === channels, "Dialogue layout changed");
  const frames = time(end - start);
  const data = new Int16Array(frames * channels);
  for (let i = 0; i < frames; i++) {
    const src = Math.min(time(start) + i, time(end) - 1);
    for (let c = 0; c < channels; c++) data[i * channels + c] = input2.pcm.readInt16LE(2 * (src * channels + c));
  }
  return writePcm16(data, 48e3, channels);
}
function pictures(path, format2, start = 0) {
  const bytes = ff([...mov, path, "-an", "-vf", "trim=start_frame=" + start + ":end_frame=" + (start + format2.frames) + ",scale=180:320:flags=area", "-fps_mode", "passthrough", "-c:v", "mjpeg", "-q:v", "5", "-f", "image2pipe", "pipe:1"]);
  const frames = [];
  for (let i = 0; i < bytes.length; ) {
    const end = bytes.indexOf(Buffer.from([255, 217]), i);
    need5(end > i, "Incomplete preview image");
    frames.push(bytes.subarray(i, end + 2));
    i = end + 2;
  }
  need5(frames.length === format2.frames, "Wrong number of preview images");
  return frames;
}
async function render(plan, take, mix2, master, film) {
  const { width, height, rate, frames, samples: samples2, channels } = plan.scene.format;
  const { span: [a, b], focus } = plan.job;
  const brush = plan.kind === "passage" ? passagePainter(plan) : panelPainter(plan);
  const y = 2 * Math.round(brush.h * focus / 2);
  const stack = "[1:v]trim=start_frame=" + a + ":end_frame=" + b + ",setpts=PTS-STARTPTS,crop=" + [width, height - brush.h, 0, y].join(":") + ",format=yuv420p[top];[0:v]format=yuv420p[ink];[top][ink]vstack=inputs=2:shortest=1,setsar=1[out]";
  const encoder = spawn2(
    "ffmpeg",
    [
      ...quiet,
      "-f",
      "rawvideo",
      "-pixel_format",
      "rgb24",
      "-video_size",
      width + "x" + brush.h,
      "-framerate",
      rate.join("/"),
      "-i",
      "pipe:0",
      ...mov,
      take,
      "-f",
      "wav",
      "-i",
      mix2,
      "-filter_complex",
      stack,
      "-map",
      "[out]",
      "-map",
      "2:a:0",
      "-fps_mode",
      "passthrough",
      "-c:v",
      "libx264",
      "-threads",
      "4",
      "-g",
      "1",
      "-qp",
      "16",
      "-preset",
      "veryfast",
      "-c:a",
      "pcm_s16le",
      "-movie_timescale",
      "48000",
      master
    ],
    { stdio: ["pipe", "ignore", "pipe"], timeout: 24e4 }
  );
  let error = "";
  encoder.stderr.on("data", (b2) => {
    error = (error + String(b2)).slice(-1e3);
  });
  const done = new Promise((ok, fail) => {
    encoder.once("error", fail);
    encoder.once("close", (s) => s === 0 ? ok() : fail(Error("Picture render failed. " + error)));
  });
  const raw = [];
  async function* artwork() {
    for (let f = 0; f < frames; f++) {
      const frame = Buffer.from(brush.paint(f));
      raw.push(sha(frame));
      yield frame;
    }
  }
  try {
    await Promise.all([pipeline(artwork(), encoder.stdin), done]);
  } finally {
    if (encoder.exitCode === null) encoder.kill();
  }
  const actual = ff([...mov, master, "-vn", "-f", "s16le", "pipe:1"]);
  need5(
    actual.equals(readPcm16(readFileSync(mix2), 48e3, samples2).pcm) && actual.length === samples2 * channels * 2,
    "Master PCM does not match the mix"
  );
  ff([
    ...mov,
    master,
    "-c:v",
    "libx264",
    "-crf",
    "15",
    "-threads",
    "4",
    "-preset",
    "veryfast",
    "-c:a",
    "aac",
    "-ac",
    "2",
    "-b:a",
    "192k",
    "-movie_timescale",
    "48000",
    "-movflags",
    "+faststart",
    film
  ]);
  return raw;
}
var inputs = ["map.json", "receipt.json", "rough.mov", "voice.wav"];
async function draw(root, job, out2, { digest: digest4, save: save2, here: here2, video: video2, replay = false }) {
  const capabilities = tools();
  need5(!capabilities.missing.length, "Missing dependencies " + capabilities.missing.join(", "));
  const source = replay ? join4(root, "input") : root;
  const src = (name) => join4(source, name);
  const receipt = get(src("receipt.json")), map = get(src("map.json"));
  verify(receipt, "rough-cut");
  verify(map, "cut");
  need5(receipt.mapHash === map.hash && receipt.sourceHash === map.sourceHash, "Wrong rough cut");
  const checkInputs = () => {
    for (const name of inputs.filter((n) => n !== "receipt.json"))
      need5(digest4(src(name)) === receipt.outputs[name], "Changed rough cut input " + name);
  };
  checkInputs();
  const original = replay ? get(join4(root, "delivery.json")) : null;
  const engine = digest4(here2);
  if (replay) {
    verify(original, "drawing");
    need5(original.engine === engine && original.tools.hash === capabilities.hash, "Replay toolchain changed");
    need5(original.input === receipt.hash && original.span.join() === job.span.join(), "Replay changed the selected take or its timing");
  }
  const plan = job.kind === "passage" ? passage(job, map) : extractPlan(job, map);
  const decisions = routeDrawing(plan, capabilities, receipt.hash);
  const { format: format2, shots } = plan.scene;
  const voice = selectVoice(readFileSync(src("voice.wav")), map.format, job.span);
  const track = sound(plan, { dialogue: voice, edits: plan.edits });
  const dir = resolve2(out2), at = (name) => join4(dir, name);
  mkdirSync2(dir, { mode: 448 });
  mkdirSync2(at("input"), { mode: 448 });
  mkdirSync2(at("stems"), { mode: 448 });
  for (const name of inputs) copyFileSync2(src(name), at("input/" + name), constants2.COPYFILE_EXCL);
  copyFileSync2(here2, at("production.mjs"), constants2.COPYFILE_EXCL);
  save2(at("scene.json"), job);
  save2(at("plan.json"), plan);
  save2(at("route.json"), decisions);
  save2(at("stems/mix.json"), track.manifest);
  for (const [name, bytes] of Object.entries(track.files))
    writeFileSync2(at("stems/" + name), bytes, { flag: "wx", mode: 384 });
  const take = at("input/rough.mov"), film = at("review.mp4"), master = at("master.mov");
  const raw = await render(plan, take, at("stems/" + track.manifest.master.file), master, film);
  video2(run2, film, format2, true);
  const picturesA = pictures(take, format2, job.span[0]), picturesB = pictures(film, format2);
  const views = [
    { title: "Original", direction: "source", pictures: picturesA, approximations: ["Source picture with the final mix"] },
    { title: "With artwork", direction: "drawn", pictures: picturesB, approximations: ["180 \xD7 320 viewing copy"] }
  ];
  const preview = picturePair(
    { id: job.id, format: format2, shots, hits: plan.hits.map((h) => h.f), views },
    "data:audio/wav;base64," + track.files[track.manifest.master.file].toString("base64")
  );
  save2(at("index.html"), preview);
  save2(at("replay.txt"), "From this directory run node production.mjs redraw . ../another-cut\nFor changes, copy scene.json, update its controls and append the edited file path to the command.\nThe source folder contains the entire private rough cut. Share only the movie when authorized.\n");
  checkInputs();
  need5(digest4(at("production.mjs")) === engine && digest4(here2) === engine && inputs.every((n) => digest4(src(n)) === digest4(at("input/" + n))), "Inputs changed during render");
  const files = ["scene.json", "plan.json", "route.json", "index.html", "review.mp4", "master.mov", "stems/mix.json", ...Object.keys(track.files).map((k) => "stems/" + k)];
  const outputs2 = Object.fromEntries(files.map((n) => [n, digest4(at(n))]));
  const delivery = seal2({
    schema: 1,
    kind: "drawing",
    engine,
    tools: capabilities,
    input: receipt.hash,
    span: job.span,
    format: format2,
    planHash: plan.hash,
    graphics: raw,
    outputs: outputs2
  });
  if (original && original.planHash === plan.hash)
    need5(Object.keys(outputs2).every((k) => outputs2[k] === original.outputs[k]), "Replay drift. Keep the original delivery.");
  save2(at("delivery.json"), delivery);
  return { file: film, frames: format2.frames, hash: delivery.hash, planHash: plan.hash, unchanged: original?.hash === delivery.hash };
}

// ../studio/booth.mjs
var base = dirname3(fileURLToPath(import.meta.url));
var requireOk = (test, message) => {
  if (!test) throw Error(message);
};
var read = (path) => JSON.parse(readFileSync2(path));
function controller() {
  const child = spawn3(process.execPath, [join5(base, "start.mjs")], { cwd: dirname3(base), stdio: ["pipe", "pipe", "inherit"] });
  const lines = createInterface({ input: child.stdout });
  let current = 0, waiting;
  function fail(error) {
    waiting?.reject(error);
  }
  child.on("error", fail);
  child.stdin.on("error", fail);
  child.on("close", () => fail(Error("Controller stopped. Inspect the live project.")));
  lines.on("line", (line) => {
    try {
      const event = JSON.parse(line);
      if (waiting && event.id === current) {
        if (event.error) fail(Error(event.error.message));
        else waiting.resolve(event.result);
      }
    } catch (e) {
      fail(e);
    }
  });
  function send(data) {
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", ...data }) + "\n");
  }
  async function ask(method, params, timeout = 3e4) {
    requireOk(!waiting, "Another operation is pending.");
    let timer;
    try {
      return await new Promise((resolve7, reject) => {
        waiting = { resolve: resolve7, reject };
        timer = setTimeout(() => reject(Error("Uncertain response. Inspect before continuing.")), timeout);
        send({ id: ++current, method, params });
      });
    } finally {
      clearTimeout(timer);
      waiting = void 0;
    }
  }
  return {
    async connect() {
      await ask("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "comp-room-sequence", version: "1" } });
      send({ method: "notifications/initialized", params: {} });
    },
    async call(name, args) {
      const response = await ask("tools/call", { name, arguments: args }, (args.timeoutMs ?? 3e4) + 15e3);
      const raw = response.content?.filter((p) => p.type === "text").map((p) => p.text).join("\n");
      requireOk(raw && !response.isError, raw?.slice(0, 700) || "Invalid native response.");
      const packet = JSON.parse(raw);
      requireOk(packet.ok !== false && packet.result?.ok !== false && packet.result?.value?.ok !== false, raw.slice(0, 700));
      return packet;
    },
    close() {
      child.stdin.end();
    }
  };
}
async function booth(args, { digest: digest4, save: save2, build: build2 }) {
  const [folder, target, fingerprint2, limit, consent] = args, ms = Number(limit);
  requireOk(args.length === 5 && consent === "--confirm-empty-scratch" && /^[0-9a-f]{64}$/.test(fingerprint2) && Number.isSafeInteger(ms) && ms > 0 && ms <= 144e5, "Expected sequence folder, saved empty AEP, its SHA-256, max milliseconds and --confirm-empty-scratch.");
  const root = realpathSync(folder), project = realpathSync(target);
  requireOk(project === resolve3(target) && /\.aep$/i.test(project) && digest4(project) === fingerprint2, "Wrong saved scratch project.");
  const record3 = read(join5(root, "sequence.json"));
  const jsx = readFileSync2(join5(base, "../library/scripts/studio.jsx"), "utf8");
  const data = ["original", "revision"].map((version, i) => {
    const path = join5(root, version + ".json"), g = read(path);
    requireOk(record3.outputs?.[i]?.hash === g.hash && record3.identity === g.planHash && g.root === "Sequence " + version + " " + record3.identity.slice(0, 10) && g.speaker === null && g.layers.length === g.media.length && g.media.length > 0 && g.media.length <= 32 && g.layers.every((l, j) => l.media === g.media[j].id && !l.art && !l.text) && g.audio.path === join5(root, version + ".wav"), "Unexpected plate sequence.");
    return { version, path, g, expected: { path, project, hash: g.hash, root: g.root } };
  });
  const verify3 = (d) => {
    const hash3 = execFileSync3(process.execPath, [join5(base, "finish.mjs"), "verify", d.path], { timeout: 6e4, encoding: "utf8" }).trim();
    requireOk(hash3 === d.g.hash, "Changed sequence or media.");
  };
  data.forEach(verify3);
  const code = tools();
  const routing = data.map((d) => routeSequence(d.g, code));
  const identity = { owner: "scratch", build: build2(), project, controller: "comp-room-sequence" };
  const steps = data.flatMap(({ version }) => [
    { id: version + "-build", before: "Saved baseline and verified sources", after: "Inspected and saved comp", ms: 12e4, cents: 0 },
    { id: version + "-deliver", before: "Inspected and saved comp", after: "Decoded export and idle queue", ms: 72e4, cents: 0, output: version + ".mp4", playable: true }
  ]);
  const job = {
    schema: 1,
    ...identity,
    approved: true,
    steps,
    inputs: ["sequence.json", "original.json", "revision.json", "original.wav", "revision.wav"],
    limits: { ms, cents: 0, attempts: 4 }
  };
  const journal = join5(root, "native"), file = join5(journal, "run.json");
  mkdirSync3(journal, { mode: 448 });
  save2(join5(journal, "routes.json"), routing);
  const run4 = await begin(job, join5(root, "sequence.json"), journal);
  save2(file, run4);
  const host = controller(), started = Date.now();
  let serial = 0;
  const call = async (name, args2 = {}) => {
    const result = await host.call(name, args2);
    save2(join5(journal, String(++serial).padStart(3, "0") + "-" + name + ".json"), result);
    return result;
  };
  const op = (operation2, args2 = {}, timeoutMs = 6e4) => call("ae_do", { operation: operation2, args: args2, timeoutMs });
  let items = 0, baseline = fingerprint2;
  async function inspect(allowDirty = false) {
    const state = await op("render.status"), p = state.context.project;
    requireOk(p?.file === project && (allowDirty || p.dirty === false) && p.numItems === items && state.result.rendering === false && state.result.numItems === 0 && digest4(project) === baseline, "Project, disk copy or queue changed. Inspect before continuing.");
    return p;
  }
  async function live(d, write = false) {
    const body = write ? "var g=CRStudio.readGraph(args.path); return CRStudio.apply(g,args);" : "return CRStudio.inspectFilm(args.path,args);";
    const packet = await op("eval.run", { code: jsx + "\n" + body, args: d.expected });
    const state = packet.result.value ?? packet.result;
    requireOk(state.hash === d.g.hash && state.compId && (!d.expected.compId || state.compId === d.expected.compId), "Unexpected project binding.");
    if (write) d.expected.compId = state.compId;
    else requireOk(state.layers === d.g.layers.length + 1 && state.tracks.length === d.g.media.length && state.audio, "Incomplete live timeline.");
    return state;
  }
  async function persist() {
    if ((await inspect(true)).dirty) {
      await call("ae_save_project");
      baseline = digest4(project);
    }
    await inspect();
  }
  const completed = [];
  try {
    await host.connect();
    await call("ae_version_info");
    await call("ae_context");
    await call("ae_catalog");
    for (const category of ["eval", "project", "render"]) await call("ae_catalog", { category });
    await inspect();
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i], d = data[Math.floor(i / 2)], render2 = i % 2 === 1;
      const view = await resume(file);
      requireOk(view.next === "preflight" && view.step === step.id, view.reason || "Inspect journal.");
      verify3(d);
      await inspect();
      if (render2) await live(d);
      const mark = (phase, state, extra = {}) => checkpoint(file, { ...identity, op: view.op, phase, state, ...extra }, save2);
      const t = Date.now();
      requireOk((await mark("sent", step.before)).dispatch, "Dispatch refused.");
      if (!render2) {
        await live(d, true);
        items += d.g.media.length + 3;
        await live(d);
        save2(join5(journal, d.version + "-binding.json"), d.expected);
      } else {
        const lint = await op("project.lint");
        requireOk(lint.result.findings?.length === 0, "Review project lint before export.");
        const outputPath = join5(root, step.output);
        requireOk(!existsSync2(outputPath), "Output already exists.");
        const result2 = (await op("render.deliver", { comp: d.expected.compId, preset: "vertical-reel", outputPath }, 66e4)).result;
        requireOk(result2.check?.passed && result2.outputPath === outputPath && !result2.fallback, "Inspect the export and preset.");
        const report = JSON.parse(execFileSync3(process.execPath, [join5(base, "verify-export.mjs"), outputPath], { timeout: 9e4, encoding: "utf8" }));
        save2(join5(journal, d.version + "-decode.json"), report);
        requireOk(report.fullDecodePassed === true, "Incomplete decode.");
      }
      await live(d);
      await persist();
      await mark("observed", step.after, { ms: Date.now() - t });
      await inspect();
      await live(d);
      verify3(d);
      await mark("verified", step.after);
      completed.push({ step: step.id, comp: d.expected.compId, ms: Date.now() - t, project: baseline });
    }
    const result = { completed, elapsedMs: Date.now() - started, status: await resume(file) };
    requireOk(result.status.next === "done", "Inspect handoff.");
    save2(join5(journal, "result.json"), result);
    return result;
  } catch (error) {
    save2(join5(journal, "stop.json"), { completed, reason: error.message, elapsedMs: Date.now() - started, action: "Inspect project and journal. Do not replay." });
    throw error;
  } finally {
    host.close();
  }
}

// ../studio/score.mjs
var hz = 48e3;
var tau3 = 2 * Math.PI;
function requireValue(ok, msg) {
  if (!ok) throw Error(msg);
}
var between = (x, a, b) => Number.isFinite(x) && x >= a && x <= b;
var freq = (key) => 440 * 2 ** ((key - 69) / 12);
function score({ frames, fps }, { events, chord = [], bedDb = -26 }) {
  requireValue(Number.isInteger(fps) && between(fps, 12, 60) && Number.isInteger(frames) && between(frames, 1, fps * 60), "Use 1\u201360 seconds or shorter on an integer 12\u201360 fps clock.");
  requireValue(Array.isArray(events) && events.length && events.length <= 256, "Supply 1\u2013256 contacts.");
  requireValue(Array.isArray(chord) && chord.length <= 8 && chord.every((x) => between(x, 24, 90)) && between(bedDb, -60, -12), "Invalid music voicing.");
  const at = (f) => Math.round(hz * f / fps), n = at(frames), mix2 = new Float32Array(n * 2);
  const put = (i, x, p) => {
    mix2[i * 2] += x * Math.sqrt(1 - p);
    mix2[i * 2 + 1] += x * Math.sqrt(1 + p);
  };
  chord.forEach((note, k) => {
    const omega = tau3 * freq(note), level = 10 ** (bedDb / 20) / Math.sqrt(chord.length);
    for (let i = 0; i < n; i++) {
      const t = i / hz, u = i / n, a = omega * t;
      const env = Math.min(1, t * 6, (n - i) / hz * 2.8) * (0.65 + 0.35 * Math.cos(tau3 * u * (1 + k % 3) + k));
      const tone = Math.sin(a) + 0.36 * Math.sin(2.002 * a + 0.15 * Math.sin(t * 4)) + 0.15 * Math.sin(3 * a);
      put(i, level * tone * env, k % 2 ? 0.43 : -0.43);
    }
  });
  const ids = /* @__PURE__ */ new Set();
  const hits = events.map(({ id: id2, frame, material, note = 64, gainDb = 0, pan = 0 }) => {
    requireValue(typeof id2 === "string" && /^[a-z0-9-]{1,64}$/.test(id2) && !ids.has(id2) && Number.isInteger(frame) && between(frame, 0, frames - 1) && between(pan, -1, 1) && between(gainDb, -60, 12) && between(note, 24, 100), "Invalid or repeated cue " + id2);
    requireValue(["wood", "paper", "feed", "metal", "bell", "bass", "air", "pluck"].includes(material), "Unknown contact material.");
    ids.add(id2);
    const start = at(frame), gain2 = 10 ** (gainDb / 20);
    if (["bell", "bass", "air", "pluck"].includes(material)) {
      const w = tau3 * freq(note);
      for (let j = 0; j < Math.min(n - start, 1.6 * hz); j++) {
        const t = j / hz, phase = w * t;
        let x;
        if (material === "bell") x = 0.19 * (Math.sin(phase) + 0.4 * Math.sin(2.003 * phase) + 0.3 * Math.sin(4.2 * phase) * Math.exp(-13 * t)) * Math.exp(-4.3 * t);
        if (material === "bass") x = 0.34 * Math.sin(phase + 3 * (1 - Math.exp(-66 * t))) * Math.exp(-10 * t);
        if (material === "pluck") x = 0.24 * (Math.sin(phase + 0.7 * Math.sin(2 * phase) * Math.exp(-16 * t)) + 0.22 * Math.sin(phase * 3)) * Math.exp(-13 * t);
        if (material === "air") x = 0.08 * Math.sin(phase * (1 + 0.9 * t) + 0.9 * Math.sin(phase * 2.03)) * Math.exp(-90 * (t - 0.17) ** 2);
        put(start + j, gain2 * x * Math.min(1, j / 72), pan);
      }
    } else {
      const wave = foley({ id: id2, material, verb: material, gainDb }, 0, hz);
      for (let j = 0; j < Math.min(n - start, wave.length); j++) put(start + j, wave[j] / 32768, pan);
    }
    return { id: id2, frame, sample: start, material };
  });
  let peak = 0;
  for (const x of mix2) peak = Math.max(peak, Math.abs(x));
  requireValue(peak > 1e-4, "Silent mix.");
  const gain = Math.min(1, 0.78 / peak);
  const pcm = Int16Array.from(mix2, (v, i) => Math.round(32767 * v * gain * Math.min(1, (mix2.length - i - 1) / 960)));
  return { wav: writePcm16(pcm, hz, 2), hits, peakBefore: peak, trimDb: 20 * Math.log10(gain) };
}

// ../studio/cut.mjs
import { execFileSync as execFileSync4, spawn as spawn4 } from "node:child_process";
import { writeFileSync as writeFileSync3, lstatSync as lstatSync2, mkdirSync as mkdirSync4, realpathSync as realpathSync2 } from "node:fs";
import { join as join6, resolve as resolve4, basename as basename2 } from "node:path";
import { pipeline as pipeline2 } from "node:stream/promises";

// ../studio/cut-page.mjs
function cutPage(map, edit, rules) {
  const data = JSON.stringify({
    edit,
    clips: map.clips,
    screens: map.screens,
    format: map.format,
    rules,
    words: map.words.map(({ f, end, w }) => ({ f, end, w }))
  }).replaceAll("<", "\\u003c");
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self' file:">
<title>Comp Room \xB7 Rough cut</title>
<style>
*{box-sizing:border-box}body{background:#111313;color:#ebeae4;font:15px/1.45 system-ui,sans-serif;margin:0}
header,main{width:min(1060px,92%);margin:auto}header,header div,.row,.head,footer,nav{display:flex;align-items:center;justify-content:space-between;gap:12px}
header{border-bottom:1px solid #383c39;padding:23px 0}strong{font-size:19px;letter-spacing:-.04em}
i{background:repeating-linear-gradient(to right,#f5bc65 0 5px,transparent 5px 8px);width:22px;height:19px;transform:skew(-17deg);margin-left:3px}
main{display:grid;grid-template-columns:minmax(0,44fr) minmax(0,56fr);gap:6%;padding:34px 0 50px}
aside{align-self:start;position:sticky;top:12px}video{width:100%;max-height:calc(100vh - 213px);display:block;background:#070808;border-radius:7px}
small,output,.head,nav,.state{font:12px/1.5 ui-monospace,Menlo,monospace;color:#a6b0ac;letter-spacing:.035em}
.head,.state{text-transform:uppercase;letter-spacing:.095em}.head{margin:6px 0 16px}nav{margin-top:12px;flex-wrap:wrap}
nav div{display:flex;gap:6px}#source{color:#f5bc65;margin-top:12px;display:block;overflow-wrap:anywhere}
button,a{color:inherit;font:inherit;border:0;cursor:pointer;background:none;text-decoration:none;padding:0}nav button,.action,a{padding:7px 12px;border:1px solid #49504b;border-radius:6px;font:13px system-ui}
button:hover,a:hover,button:focus-visible{color:#ffc56d;border-color:#ffc56d}
#words{line-height:1.5;font-size:clamp(20px,2.2vw,29px);letter-spacing:-.025em;max-height:32vh;overflow:auto;margin:0 0 32px}
#words button{font:inherit;letter-spacing:inherit;border-radius:4px;max-width:100%;overflow-wrap:anywhere}
#words .lit{color:#ffc56d;background:#382e20}
.row{border-top:1px solid #333937;padding:13px 0}.row div{min-width:0;overflow-wrap:anywhere}.row b{display:block;font-weight:550}.row small{display:block;margin-top:4px}
.state{color:#94d8b6;font-size:11px}.out .state{color:#abaeab}.out b{color:#acaeac}.out .action,.pending .state{color:#ffc56d}
.pending b{color:#fff}.action{flex-shrink:0}footer{border-top:1px solid #333937;padding-top:17px;flex-wrap:wrap}
#export{background:#ffcb7c;color:#231f19;font-weight:600;border:none}#export:disabled{background:#252927;color:#a2a7a4;cursor:default}p{color:#a6b0ac;font-size:13px}
@media(max-width:740px){main{display:block;padding-top:16px}aside{position:static;margin-bottom:27px}video{max-height:50vh}header{padding:14px 0}header small{font-size:10px}.row small{font-size:10px}header,main{width:91%}strong{font-size:17px}}
</style>
<header><div><i></i><strong>Comp Room</strong></div><small id="meta"></small></header>
<main><aside>
<video controls playsinline preload="auto" src="./review.mp4"></video>
<nav><div><button id="back" aria-label="Previous frame">\u22121f</button><button id="forward" aria-label="Next frame">+1f</button></div><output id="frame"></output></nav>
<small id="source"></small>
</aside>
<section><div class="head">Cut transcript <span id="duration"></span></div><div id="words"></div>
<div class="head">Edit decisions <span id="removed"></span></div><section id="rows"></section>
<footer><a href="./map.json" download>Source map \u2193</a><button class="action" id="export" disabled>Export revised edit \u2193</button></footer>
<p id="note" role="status">Select a word or a kept range to seek. Restoring a range creates a proposal. Render the exported edit in a new folder to hear the change.</p>
</section></main>
<script>
'use strict'
const {edit,clips,screens,format,rules,words}=${data}
const el=id=>document.getElementById(id),player=document.querySelector('video')
const fps=format.rate[0]/format.rate[1],last=format.frames-1
const sec=n=>(n/fps).toFixed(2)+' s',span=a=>a[0]+'\u2013'+(a[1]-1)
const current=()=>Math.min(last,Math.floor(player.currentTime*fps+1e-6))
const inside=(r,f)=>r.cut&&r.cut[0]<=f&&f<r.cut[1]
function add(root,tag,label,style=''){
 const item=document.createElement(tag);item.textContent=label;item.className=style;root.append(item);return item
}
function seek(f){player.pause();player.currentTime=(Math.max(0,Math.min(last,f))+.25)/fps}
el('back').onclick=()=>seek(current()-1)
el('forward').onclick=()=>seek(current()+1)
el('duration').textContent=sec(format.frames)
el('meta').textContent='ROUGH CUT  /  '+format.width+' \xD7 '+format.height
el('removed').textContent=sec(clips.reduce((s,c)=>s+(c.keep?0:c.span[1]-c.span[0]),0))+' removed'
const links=words.map(w=>{
 const b=add(el('words'),'button',w.w);b.onclick=()=>seek(w.f);el('words').append(' ');return b
})
if(!words.length)el('words').textContent='No timed words.'
const propose=el('export')
function update(){
 const count=clips.filter((c,i)=>!c.keep&&edit.clips[i].keep).length
 propose.disabled=!count
 el('note').textContent=count?'Restore '+count+' '+(count===1?'range':'ranges')+' in the exported proposal. The player still shows the original cut.':'The original edit is unchanged.'
}
for(const [i,c] of [...clips,...screens].entries()){
 const r=add(el('rows'),'div','',c.cut?'row':'row out'),left=add(r,'div','')
 const blocked=rules.some(s=>s.mode==='omit'&&s.source===c.source&&s.span[0]<c.span[1]&&c.span[0]<s.span[1])
 const tag=add(left,'span',c.over?'Screen':c.keep?'Kept':blocked?'Excluded':'Removed','state')
 add(left,'b',c.reason||c.id)
 add(left,'small',c.source+'  \xB7  '+span(c.span)+'f  \xB7  '+sec(c.span[1]-c.span[0]))
 if(c.cut)add(r,'button','Go to '+c.cut[0]+'f','action').onclick=()=>seek(c.cut[0])
 else if(blocked)add(r,'small','Protected')
 else{
   const b=add(r,'button','Restore','action')
   b.onclick=()=>{
    const selected=edit.clips[i].keep=!edit.clips[i].keep
    tag.textContent=selected?'Proposed':'Removed';b.textContent=selected?'Undo':'Restore'
    r.classList.toggle('pending',selected);update()
   }
 }
}
propose.onclick=()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify(edit,null,2)],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download='revised-edit.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
let prior=-1
function render(){
 const f=current()
 if(f!==prior){
   prior=f
   const clip=clips.find(c=>inside(c,f)),insert=screens.find(s=>inside(s,f))
   const describe=c=>c.source+' '+(f+c.span[0]-c.cut[0])+'f'
   el('frame').textContent=f+' / '+last+'f  \xB7  '+Number(fps.toFixed(3))+' fps'
   el('source').textContent='Source   '+describe(clip)+(insert?'    /    Screen   '+describe(insert):'')
   links.forEach((b,i)=>b.classList.toggle('lit',words[i].f<=f&&f<words[i].end))
 }
 requestAnimationFrame(render)
}
render()
</script></html>`;
}

// ../studio/cut.mjs
var hz2 = 48e3;
var check2 = (ok, why) => {
  if (!ok) throw new TypeError(why);
};
var integer2 = Number.isSafeInteger;
var token2 = (s) => typeof s === "string" && /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(s);
var valid = ([a, b], frames) => integer2(a) && integer2(b) && a >= 0 && b > a && b <= frames;
var inside = (span, frames) => Array.isArray(span) && span.length === 2 && valid(span, frames);
var overlap = ([a, b], [x, y]) => a < y && x < b;
var bounds = (range2, frame) => range2[0] <= frame && frame < range2[1];
var samples = ([n, d], f) => Math.round(f * d * hz2 / n);
var times = (span, rate) => span.map((f) => samples(rate, f));
var length = ([a, b]) => b - a;
function fields2(obj, allowed) {
  check2(obj && typeof obj === "object" && !Array.isArray(obj) && Object.keys(obj).every((k) => allowed.includes(k)), "Unexpected or missing object fields. Expected only " + allowed.join(", "));
}
function validateSources(lock) {
  verify(lock, "sources");
  const { format: format2, assets, rules, locked } = lock;
  const { width, height, rate, channels, audioHz } = format2;
  check2(Array.isArray(rate) && rate.length === 2 && rate.every((v) => integer2(v) && v > 0 && v <= 1e6) && rate[0] >= rate[1] && rate[0] <= 99 * rate[1] && [width, height].every((v) => integer2(v) && v > 0 && v <= 8192 && v % 2 === 0) && audioHz === hz2 && [1, 2].includes(channels), "Invalid format");
  check2(Array.isArray(assets) && assets.length >= 1 && assets.length <= 64 && Array.isArray(rules) && rules.length <= 1e3, "Expected source list and rules");
  const seen = /* @__PURE__ */ new Map();
  for (const a of assets) {
    check2(token2(a.id) && !seen.has(a.id) && ["screen", "take"].includes(a.role) && /^[a-f0-9]{64}$/.test(a.sha256) && integer2(a.frames) && a.frames > 0 && a.frames * rate[1] <= rate[0] * 3600, "Invalid or repeated source");
    seen.set(a.id, a);
    if (a.role === "screen") {
      check2(a.words === void 0, "A screen has no dialogue");
      continue;
    }
    check2(Array.isArray(a.words) && a.words.length <= 25e3, "Supply checked words for each take");
    let last = -1;
    for (const word of a.words) {
      fields2(word, ["w", "f", "end", "confidence"]);
      const { w, f, end, confidence } = word;
      check2(
        typeof w === "string" && w.trim() && w.length <= 120 && !/[\u0000-\u001f]/.test(w) && f >= last && valid([f, end], a.frames) && (confidence === void 0 || confidence === null || Number.isFinite(confidence) && confidence >= 0 && confidence <= 1),
        "Invalid word span, text or confidence in " + a.id
      );
      last = f;
    }
  }
  check2(assets.some((a) => a.role === "take") && (locked === void 0 || typeof locked === "boolean") && (!locked || assets.filter((a) => a.role === "take").length === 1), "Locked mode needs exactly one take");
  const ids = /* @__PURE__ */ new Set();
  for (const rule of rules) {
    fields2(rule, ["source", "span", "mode", "id"]);
    const a = seen.get(rule.source);
    check2(
      token2(rule.id) && !ids.has(rule.id) && ["keep", "omit"].includes(rule.mode) && a?.role === "take" && inside(rule.span, a.frames),
      "Invalid or duplicate editorial rule"
    );
    ids.add(rule.id);
  }
  return seen;
}
function mapCut(lock, edit) {
  const assets = validateSources(lock);
  fields2(edit, ["schema", "sourceHash", "clips", "inserts"]);
  check2(edit.schema === 1 && edit.sourceHash === lock.hash, "Stale source lock. Check the media and editorial rules.");
  const { clips, inserts = [] } = edit, { rate } = lock.format;
  check2(Array.isArray(clips) && clips.length > 0 && clips.length <= 1e3 && Array.isArray(inserts) && inserts.length <= 100, "Invalid edit list");
  const ids = /* @__PURE__ */ new Set(), rows = [], runs = [];
  let frames = 0;
  function asset(item, role) {
    const a = assets.get(item.source);
    check2(token2(item.id) && !ids.has(item.id) && a?.role === role && inside(item.span, a.frames), "Invalid range, role or duplicate ID " + item.id);
    ids.add(item.id);
    return a;
  }
  for (const c of clips) {
    fields2(c, ["id", "source", "span", "keep", "reason", "punch"]);
    asset(c, "take");
    if (c.punch !== void 0) {
      fields2(c.punch, ["zoom", "x", "y"]);
      const { zoom, x, y } = c.punch;
      check2(
        c.keep && Number.isFinite(zoom) && zoom > 1 && zoom <= 1.35 && [x, y].every((n) => Number.isFinite(n) && n >= 0 && n <= 1),
        "Invalid punch-in for " + c.id
      );
    }
    check2(typeof c.keep === "boolean" && (c.reason === void 0 || typeof c.reason === "string" && c.reason.length <= 500), "Each clip needs a keep decision");
    const cut2 = c.keep ? [frames, frames + length(c.span)] : null;
    rows.push({ ...c, sourceSamples: times(c.span, rate), cut: cut2, cutSamples: cut2 && times(cut2, rate) });
    if (!c.keep) continue;
    const prev = runs.at(-1);
    if (prev && prev.source === c.source && prev.span[1] === c.span[0]) {
      prev.span[1] = c.span[1];
      prev.cut[1] = cut2[1];
    } else runs.push({ source: c.source, span: [...c.span], cut: [...cut2] });
    frames = cut2[1];
  }
  for (const a of assets.values()) {
    if (a.role !== "take") continue;
    const parts = rows.filter((c) => c.source === a.id).sort((x, y) => x.span[0] - y.span[0]);
    check2(
      parts.every((c, i) => c.span[0] === (parts[i - 1]?.span[1] ?? 0)) && parts.at(-1)?.span[1] === a.frames,
      "Partition all source frames exactly once, including rejects, in " + a.id
    );
  }
  check2(frames > 0 && frames * rate[1] <= rate[0] * 170, "Select a nonempty cut of up to 170 seconds");
  check2(
    !lock.locked || runs.length === 1 && runs[0].span[0] === 0 && runs[0].span[1] === assets.get(runs[0].source).frames,
    "Locked take cannot be trimmed or reordered"
  );
  const contains = (source, [start, end]) => runs.find((r) => r.source === source && r.span[0] <= start && end <= r.span[1]);
  for (const { id: id2, source, span, mode } of lock.rules) {
    const allowed = mode === "keep" ? contains(source, span) : !runs.some((r) => r.source === source && overlap(r.span, span));
    check2(allowed, "Edit violates " + mode + " rule " + id2 + " on " + source + " at frames " + span.join("\u2013"));
  }
  const words = [];
  for (const run4 of runs) {
    run4.sourceSamples = times(run4.span, rate);
    run4.cutSamples = times(run4.cut, rate);
    run4.sampleAdjustment = length(run4.cutSamples) - length(run4.sourceSamples);
    const delta = run4.cut[0] - run4.span[0];
    for (const [index, w] of assets.get(run4.source).words.entries()) {
      const span = [w.f, w.end];
      if (!overlap(span, run4.span)) continue;
      check2(contains(run4.source, span), "Cut crosses word " + run4.source + " / " + index + " " + w.w);
      const cut2 = span.map((f) => f + delta);
      words.push({
        source: run4.source,
        index,
        span,
        sourceSamples: times(span, rate),
        w: w.w,
        f: cut2[0],
        end: cut2[1],
        cutSamples: times(cut2, rate),
        confidence: w.confidence ?? null
      });
    }
  }
  const screens = inserts.map((i) => {
    fields2(i, ["id", "source", "span", "over"]);
    fields2(i.over, ["source", "frame"]);
    asset(i, "screen");
    const { source, frame } = i.over;
    const run4 = integer2(frame) && contains(source, [frame, frame + length(i.span)]);
    check2(run4, "Screen anchor cut away or interrupted for " + i.id);
    const start = frame + run4.cut[0] - run4.span[0];
    return { ...i, cut: [start, start + length(i.span)] };
  }).sort((a, b) => a.cut[0] - b.cut[0]);
  for (let i = 1; i < screens.length; i++) check2(!overlap(screens[i - 1].cut, screens[i].cut), "Screen inserts overlap");
  const punches = rows.filter((c) => c.punch);
  const edges = [...new Set([...runs, ...screens, ...punches].flatMap((r) => r.cut))].sort((a, b) => a - b);
  const picture2 = edges.slice(1).map((end, i) => {
    const f = edges[i];
    const layer = screens.find((s) => bounds(s.cut, f)) ?? punches.find((r) => bounds(r.cut, f)) ?? runs.find((r) => bounds(r.cut, f));
    const start = layer.span[0] + f - layer.cut[0];
    return { source: layer.source, span: [start, start + end - f], cut: [f, end], ...layer.punch ? { punch: layer.punch } : {} };
  });
  return seal2({
    schema: 1,
    kind: "cut",
    sourceHash: lock.hash,
    format: { ...lock.format, frames, samples: samples(rate, frames) },
    clips: rows,
    runs,
    words,
    screens,
    picture: picture2
  });
}
var local = ["-protocol_whitelist", "file", "-f", "mov"];
var quiet2 = ["-v", "error", "-xerror", "-nostdin", "-n"];
var run3 = (cmd, args) => execFileSync4(cmd, args, { timeout: 18e4, maxBuffer: 64e6, stdio: ["ignore", "pipe", "pipe"] });
function input(root, name) {
  check2(
    typeof name === "string" && name === basename2(name) && !/[\\:\u0000-\u001f]/.test(name) && /\.(mov|mp4)$/i.test(name),
    "Use a local MOV or MP4 basename"
  );
  const file = join6(realpathSync2(root), name);
  check2(lstatSync2(file).isFile(), "Expected a regular media file for " + name);
  return file;
}
function probe(path, role) {
  const query = (extra) => JSON.parse(run3("ffprobe", ["-v", "error", ...local, ...extra, "-of", "json", path]));
  const { streams } = query(["-show_streams"]);
  const videos = streams.filter((s) => s.codec_type === "video"), audio = streams.filter((s) => s.codec_type === "audio");
  check2(videos.length === 1 && Number(videos[0].start_time) === 0, "Supply one picture starting at zero");
  const { w: width, h: height, frames, rate: clock } = format(videos[0]);
  const rate = clock.split("/").map(Number), [n, d] = rate;
  check2(frames * d <= 3600 * n && n / d <= 99 && n / d >= 1, "Use clips up to an hour at 1\u201399 fps");
  const pts = query(["-select_streams", "v:0", "-show_entries", "packet=pts_time"]).packets.map((p) => Number(p.pts_time)).sort((a, b) => a - b);
  check2(pts.length === frames && pts.every((t, i) => Math.abs(t * n / d - i) < 0.05), "Irregular video clock. Conform the media first.");
  if (role === "take") {
    const a = audio[0];
    check2(audio.length === 1 && [1, 2].includes(a.channels) && Number(a.start_time) === 0 && Math.abs(Number(a.duration) * n / d - frames) <= 1, "Expected mono or stereo dialogue aligned to picture within one frame");
  } else check2(!audio.length, "Supply a silent screen source");
  return { width, height, rate, frames, channels: audio[0]?.channels };
}
function ingest(index, root, destination, { digest: digest4, save: save2 }) {
  fields2(index, ["schema", "assets", "rules", "locked"]);
  check2(index.schema === 1 && Array.isArray(index.assets) && index.assets.length <= 64, "Invalid source index");
  let format2;
  const names = /* @__PURE__ */ new Set();
  const assets = index.assets.map((a) => {
    fields2(a, ["id", "file", "role", "words"]);
    const file = input(root, a.file);
    check2(!names.has(file), "Repeated media file");
    names.add(file);
    const sha256 = digest4(file);
    const { width, height, rate, frames, channels } = probe(file, a.role);
    if (!format2) format2 = { width, height, rate, audioHz: hz2 };
    check2(
      format2.width === width && format2.height === height && format2.rate.join("/") === rate.join("/"),
      "Conform all sources to the same dimensions and rate"
    );
    if (channels) {
      check2(!format2.channels || format2.channels === channels, "Match the dialogue channel layouts");
      format2.channels = channels;
    }
    check2(digest4(file) === sha256, "Source changed during ingest");
    return { ...a, sha256, frames };
  });
  const lock = seal2({ schema: 1, kind: "sources", format: format2, assets, rules: index.rules ?? [], locked: index.locked ?? false });
  validateSources(lock);
  save2(destination, lock);
  return { sourceHash: lock.hash, format: format2, sources: assets.map(({ id: id2, frames }) => ({ id: id2, frames })) };
}
function dialogue(map, files) {
  const { samples: samples2, channels } = map.format;
  const pcm = Buffer.alloc(samples2 * channels * 2);
  for (const r of map.runs) {
    const [start, end] = r.sourceSamples;
    const block = run3("ffmpeg", [
      ...quiet2,
      ...local,
      "-i",
      files.get(r.source),
      "-map",
      "0:a:0",
      "-af",
      "aresample=48000,atrim=start_sample=" + start + ":end_sample=" + end,
      "-f",
      "s16le",
      "pipe:1"
    ]);
    check2(block.length === (end - start) * channels * 2, "Incomplete dialogue in " + r.source + ". Conform the audio first.");
    const [a, b] = r.cutSamples.map((f) => f * channels * 2);
    block.copy(pcm, a, 0, Math.min(block.length, b - a));
    if (r.sampleAdjustment > 0) block.copy(pcm, b - channels * 2, block.length - channels * 2);
  }
  return pcm;
}
function processVideo(args, stdio) {
  const proc = spawn4("ffmpeg", [...quiet2, ...args], { stdio, timeout: 3e5 });
  let detail = "";
  proc.stderr.on("data", (b) => {
    detail = (detail + b.toString()).slice(-1e3);
  });
  const done = new Promise((resolve7, reject) => {
    proc.once("error", reject);
    proc.once("close", (code) => code === 0 ? resolve7() : reject(Error("Video conform failed. " + detail)));
  });
  done.catch(() => {
  });
  return { proc, done };
}
async function picture(map, files, wav, out2) {
  const { width, height, rate } = map.format;
  async function* planes() {
    for (const { source, span: [a, b], punch } of map.picture) {
      const filters = ["trim=start_frame=" + a + ":end_frame=" + b];
      if (punch) {
        const { x, y, zoom } = punch;
        const w = 2 * Math.floor(width / zoom / 2), h = 2 * Math.floor(height / zoom / 2);
        check2(w > 0 && h > 0, "Picture too small to punch in");
        const left = 2 * Math.round(x * (width - w) / 2), top = 2 * Math.round(y * (height - h) / 2);
        filters.push("crop=" + [w, h, left, top].join(":"), "scale=" + width + ":" + height + ":flags=lanczos", "setsar=1");
      }
      const { proc: proc2, done: done2 } = processVideo(
        [
          ...local,
          "-i",
          files.get(source),
          "-map",
          "0:v:0",
          "-vf",
          filters.join(","),
          "-fps_mode",
          "passthrough",
          "-pix_fmt",
          "yuv420p",
          "-f",
          "rawvideo",
          "pipe:1"
        ],
        ["ignore", "pipe", "pipe"]
      );
      let bytes = 0;
      try {
        for await (const data of proc2.stdout) {
          bytes += data.length;
          yield data;
        }
        await done2;
        check2(bytes === (b - a) * width * height * 1.5, "Incomplete picture in " + source);
      } finally {
        if (proc2.exitCode === null) proc2.kill();
      }
    }
  }
  const { proc, done } = processVideo(
    [
      "-f",
      "rawvideo",
      "-video_size",
      width + "x" + height,
      "-pixel_format",
      "yuv420p",
      "-framerate",
      rate.join("/"),
      "-i",
      "pipe:0",
      "-i",
      wav,
      "-map",
      "0:v:0",
      "-map",
      "1:a:0",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-crf",
      "15",
      "-threads",
      "4",
      "-c:a",
      "pcm_s16le",
      "-movie_timescale",
      "48000",
      out2
    ],
    ["pipe", "ignore", "pipe"]
  );
  try {
    await Promise.all([pipeline2(planes(), proc.stdin), done]);
  } finally {
    if (proc.exitCode === null) proc.kill();
  }
}
async function cut(lock, root, edit, folder, { digest: digest4, save: save2 }) {
  const map = mapCut(lock, edit), files = /* @__PURE__ */ new Map();
  const { words, format: format2 } = map;
  check2(words.length <= 3e3, "Shorten this cut to at most 3000 timed words.");
  const confirm = () => {
    for (const a of lock.assets) {
      const file = input(root, a.file);
      check2(digest4(file) === a.sha256, "Changed source " + a.id + ". Restore it or ingest a new version.");
      files.set(a.id, file);
    }
  };
  confirm();
  const dest = resolve4(folder), at = (name) => join6(dest, name);
  mkdirSync4(dest, { mode: 448 });
  save2(at("edit.json"), edit);
  save2(at("map.json"), map);
  const tokens = words.map(({ w, f, end, confidence }) => ({ w, f, t0: f * format2.rate[1] / format2.rate[0], t1: end * format2.rate[1] / format2.rate[0], confidence }));
  save2(at("words.json"), tokens);
  if (words.length) save2(at("captions.srt"), subtitles(phrases(words, format2), format2));
  const pcm = dialogue(map, files);
  const wav = at("voice.wav"), master = at("rough.mov"), review = at("review.mp4");
  writeFileSync3(wav, writePcm16(new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length / 2), hz2, format2.channels), { flag: "wx" });
  await picture(map, files, wav, master);
  const actual = probe(master, "take");
  check2(actual.frames === format2.frames && actual.rate.join("/") === format2.rate.join("/") && actual.width === format2.width && actual.height === format2.height && actual.channels === format2.channels, "Rough cut format mismatch");
  const decoded = run3("ffmpeg", [...quiet2, ...local, "-i", master, "-map", "0:a:0", "-f", "s16le", "pipe:1"]);
  check2(decoded.equals(pcm), "Rough cut PCM did not survive the export");
  run3("ffmpeg", [...quiet2, ...local, "-i", master, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movie_timescale", "48000", "-movflags", "+faststart", review]);
  check2(probe(review, "take").frames === format2.frames, "Preview duration mismatch");
  run3("ffmpeg", [...quiet2, ...local, "-i", review, "-f", "null", "-"]);
  confirm();
  save2(at("index.html"), cutPage(map, edit, lock.rules));
  const outputs2 = Object.fromEntries(["edit.json", "map.json", "words.json", ...words.length ? ["captions.srt"] : [], "voice.wav", "rough.mov", "review.mp4", "index.html"].map((name) => [name, digest4(at(name))]));
  const receipt = seal2({ schema: 1, kind: "rough-cut", sourceHash: lock.hash, mapHash: map.hash, format: format2, outputs: outputs2 });
  save2(at("receipt.json"), receipt);
  return receipt;
}

// ../studio/pace.mjs
import { mkdirSync as mkdirSync5 } from "node:fs";
import { join as join7, resolve as resolve5 } from "node:path";
import { execFileSync as execFileSync5 } from "node:child_process";

// ../studio/editorial.mjs
var need6 = (ok, msg) => {
  if (!ok) throw new TypeError(msg);
};
var plain = (s) => typeof s === "string" && s.trim().length > 0 && s.length <= 12e3 && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s);
var text = (o, fields3) => {
  for (const k of fields3) need6(plain(o?.[k]), "Missing or invalid " + k + ".");
};
function record2(kind, source, format2, account) {
  text(account, ["method"]);
  if (kind === "reading") {
    need6(["agent", "person", "builder"].includes(account.viewer), "Identify the viewer.");
    text(account, ["silent", "heard", "takeaway", "uncertainty"]);
  } else {
    need6(kind === "intent", "Unknown account type.");
    text(account, ["thesis"]);
    need6(
      Array.isArray(account.claims) && account.claims.length > 0 && account.claims.length <= 128,
      "Describe the points a viewer must understand."
    );
    let cursor = 0;
    const ids = /* @__PURE__ */ new Set();
    for (const c of account.claims) {
      text(c, ["id", "point", "evidence"]);
      need6(/^[a-z][a-z0-9-]{0,59}$/.test(c.id) && !ids.has(c.id), "Use a distinct short claim id.");
      ids.add(c.id);
      need6(["heard", "uncertain", "confirmed"].includes(c.basis), "Identify how the point is known.");
      need6(Array.isArray(c.span) && c.span.length === 2 && c.span[0] === cursor && Number.isInteger(c.span[1]) && c.span[1] > cursor, "Cover the recording in consecutive passages.");
      cursor = c.span[1];
    }
    need6(cursor === format2.frames, "The last passage must reach the end of the recording.");
  }
  return seal2({ schema: 1, kind, source, format: format2, account });
}
function prompts(copy) {
  const s = copy.toLowerCase().replaceAll("\u2019", "'");
  const prompts2 = [];
  if (/\b(?:\w+n't|cannot|never|nothing|no|not|without|neither|none)\b/.test(s)) prompts2.push("negation");
  if (/\d|[$€£%]|\b(?:free|costs?|only|zero|one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million|billion|percent)\b/.test(s)) prompts2.push("amount or terms");
  if (/\b(?:could|may|if|unless|might|would|must|except|until|imagine|probably|maybe)\b/.test(s)) prompts2.push("qualification");
  if (/\b(?:dm|comment|subscribe|join|apply|sign up|send|book|call|click|download|buy)\b/.test(s)) prompts2.push("next step");
  return prompts2;
}

// ../studio/pace-page.mjs
function matchingFrame(beats, from, frame, selection) {
  if (!from) return 0;
  const same2 = selection.find((s) => s.id === from.id);
  if (!same2) {
    const next = selection.find((s) => beats.indexOf(s.id) > beats.indexOf(from.id));
    return (next ?? selection.at(-1)).cut[0];
  }
  const [a, b] = same2.cut, elapsed = frame - from.cut[0];
  const offset = from.take === same2.take ? elapsed + from.span[0] - same2.span[0] : elapsed * (b - a) / (from.cut[1] - from.cut[0]);
  return Math.min(b - 1, Math.max(a, a + offset));
}
function comparison(plan) {
  const { rate, options, performances, distinct, recommend, brief } = plan;
  const data = { rate: rate[0] / rate[1], options: options.map(({ mode, selection, reason, frames, cuts, omitted }) => ({ mode, selection, reason, frames, cuts, omitted })), performances, recommend, beats: brief.beats.map((b) => b.id) };
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self' file: blob:">
<title>Comp Room \xB7 Performance review</title>
<style>
*{box-sizing:border-box}body{background:#17151a;color:#faf4e8;margin:0;font:15px/1.5 system-ui,sans-serif}
main{max-width:1040px;margin:auto;padding:clamp(16px,4vw,58px)}
header,nav{display:flex;align-items:center;justify-content:space-between;gap:12px}
header{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#e2ae90;border-bottom:1px solid #433940;padding-bottom:15px}
article{display:grid;grid-template-columns:42fr 58fr;gap:clamp(20px,4vw,56px);margin:32px 0}
aside{position:sticky;top:20px;align-self:start;min-width:0}
video{background:#0a090b;display:block;width:100%;max-height:76vh;aspect-ratio:9/16;border-radius:10px}
section{min-width:0;overflow-wrap:anywhere}aside details{margin-top:12px}input{max-width:100%;padding:8px 0}
h1{font:normal clamp(36px,4.5vw,54px)/1.1 Georgia,serif;letter-spacing:-.035em;margin:0 0 18px}
button,a{color:#eab999;font:inherit}button{background:transparent;text-align:left;cursor:pointer;border:0}
nav button{border:1px solid #66514c;border-radius:8px;flex:1;padding:9px 14px;font-weight:600}
nav button[aria-pressed=true]{color:#211821;background:#f2c7a9}small{font-size:12px;font-weight:400;display:block}
p,details{color:#c9bbc1}summary{cursor:pointer;color:#eab999}ol{margin:10px 0 24px;list-style:none;padding:0}
li{border-bottom:1px solid #433940;padding:6px 0}li button{width:100%;display:flex;gap:14px;color:#ece5df;padding:7px 4px}
li button[aria-current=true]{color:#ffccaa;background:#372931;border-radius:4px}
time{font:13px/1.8 monospace;color:#ecbb9d}li details{padding:0 6px 4px 58px;font-size:13px}
footer{display:flex;justify-content:space-between}a{text-underline-offset:4px}
@media(max-width:670px){article{grid-template-columns:1fr;margin:16px 0}aside{position:static}video{max-height:43svh}header{font-size:10px}h1{font-size:33px}nav{gap:6px}nav button{padding:7px}}
</style><main>
<header><strong>Comp Room</strong>Performance review</header>
<article><aside><video playsinline controls preload="metadata"></video>
<details id="original"><summary>Compare with an original</summary>
<small>Select a local viewing copy. It stays on this device.</small>
<input aria-label="Original take" type="file" accept="video/*"><video id="raw" controls playsinline></video>
</details></aside><section>
<h1>Listen for the cut</h1>
<nav aria-label="Compare edits"></nav>
<p id="note" aria-live="polite"></p>
<footer><a id="review">Edit decisions</a><a id="film">Open film \u2197</a></footer>
<ol></ol><details><summary>All source passages</summary><div id="sources"></div></details>
</section></article></main>
<script>
const position=${matchingFrame.toString()}
const {rate,options,performances,recommend,beats}=${JSON.stringify(data).replaceAll("<", "\\u003c")}
const $=s=>document.querySelector(s),v=$('video'),list=$('ol')
const raw=$('#raw')
$('input').onchange=e=>{
  const file=e.target.files[0]
  if(!file)return
  if(raw.src)URL.revokeObjectURL(raw.src)
  raw.src=URL.createObjectURL(file)
}
v.onplay=()=>raw.pause()
raw.onplay=()=>v.pause()
$('#original').ontoggle=e=>{if(!e.target.open)raw.pause()}
const make=(p,name,txt)=>{const e=document.createElement(name);e.textContent=txt;p.append(e);return e}
const clock=f=>Math.floor(f/rate/60)+':'+String(Math.floor(f/rate)%60).padStart(2,'0')
let current
const playing=()=>current?.selection.find(s=>s.cut[0]<=v.currentTime*rate&&v.currentTime*rate<s.cut[1])
function show(o){
  if(current===o)return
  const from=playing(),resume=!v.paused
  const target=position(beats,from,v.currentTime*rate,o.selection)
  current=o
  v.onloadedmetadata=()=>{v.currentTime=target/rate;if(resume)v.play().catch(()=>{})}
  v.src=o.mode+'/review.mp4'
  $('#review').href=o.mode+'/index.html'
  $('#film').href=o.mode+'/review.mp4'
  $('#note').textContent=${distinct ? "o.reason+(o.omitted.length?' Skipped '+o.omitted.join(', ')+'.':'')" : "'The brief leaves both edits with the same timing.'"}
  for(const [i,button] of Array.from($('nav').children).entries())button.setAttribute('aria-pressed',options[i]===o)
  list.replaceChildren()
  for(const s of o.selection){
    const li=make(list,'li',''),jump=make(li,'button','')
    const r=performances.find(r=>r.id===s.take)
    make(jump,'time',clock(s.cut[0]))
    make(jump,'span',r.copy)
    jump.onclick=()=>{v.currentTime=s.cut[0]/rate;v.play().catch(()=>{})}
    const info=make(li,'details','')
    make(info,'summary',s.source+' \xB7 '+s.id)
    make(info,'p',s.why)
  }
}
v.ontimeupdate=()=>{
  const now=playing()
  list.querySelectorAll('button').forEach((btn,i)=>btn.setAttribute('aria-current',current.selection[i]===now))
}
for(const o of options){
  const btn=make($('nav'),'button',o.mode==='restrained'?'Restrained':'Brisk')
  make(btn,'small',(o.frames/rate).toFixed(1)+'s \xB7 '+o.cuts+' cuts')
  btn.onclick=()=>show(o)
}
for(const r of performances){
  const p=make($('#sources'),'p',r.source+' / '+r.id+' \xB7 '+r.span.join('\u2013')+'f')
  make(p,'small',[r.copy,r.restart?'Restart':'',r.unresolved?'Check disputed speech':'',r.dispute,r.resolution].filter(Boolean).join(' \xB7 '))
}
show(options.find(o=>o.mode===recommend))
</script></html>`;
}

// ../studio/pace.mjs
var need7 = (ok, why) => {
  if (!ok) throw new TypeError(why);
};
var label3 = (v) => typeof v === "string" && v.trim().length > 0 && v.length <= 1e3;
var id = (v) => typeof v === "string" && /^[a-z][a-z0-9-]{0,59}$/.test(v);
var int3 = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
var unique2 = (a) => Array.isArray(a) && new Set(a).size === a.length;
var crosses = ([a, b], [c, d]) => a < d && b > c;
var sum = (a) => a.reduce((s, v) => s + v, 0);
var duration = ([a, b]) => b - a;
var modes = ["restrained", "brisk"];
function shape(o, names) {
  need7(o && typeof o === "object" && !Array.isArray(o) && Object.keys(o).every((k) => names.split(" ").includes(k)), "Check fields. Expected " + names);
}
function envelope(buffer, channels, frames, [n, d]) {
  const edge = (i) => Math.round(i * d * 16e3 / n);
  need7(buffer.length >= 2 * channels * (edge(frames) - 1), "Audio ends early. Conform the take first.");
  const levels = [];
  for (let i = 0; i < frames; i++) {
    const a = edge(i) * channels, b = Math.min(edge(i + 1) * channels, buffer.length / 2);
    let energy = 0;
    for (let j = a; j < b; j++) energy += (buffer.readInt16LE(j * 2) / 32768) ** 2;
    levels.push(Math.round(10 * Math.log10(1e-10 + energy / (b - a))));
  }
  return levels;
}
function listen(lock, brief, meters) {
  const sources = validateSources(lock), accounts = [], rows = /* @__PURE__ */ new Map();
  const rate = lock.format.rate[0] / lock.format.rate[1];
  need7(!lock.locked, "Locked performance. Keep the original take.");
  shape(brief, "schema sourceHash thesis method passages beats keep remove preferredHook targetSeconds maxCuts punch inserts prefer");
  need7(brief.schema === 1 && brief.sourceHash === lock.hash, "Stale editorial brief. Check the source lock.");
  need7(Array.isArray(brief.passages) && brief.passages.length > 0 && brief.passages.length <= 96, "Supply 1 to 96 source passages");
  for (const p of brief.passages) {
    shape(p, "id source span point evidence basis dispute resolution restart");
    need7(id(p.id) && sources.get(p.source)?.role === "take" && (!p.dispute || label3(p.dispute)) && (!p.resolution || label3(p.resolution)) && (p.restart === void 0 || typeof p.restart === "boolean"), "Check source, editorial notes and passage id");
  }
  for (const asset of sources.values()) {
    if (asset.role !== "take") continue;
    const levels = meters.get(asset.id);
    need7(levels?.length === asset.frames && levels.every(Number.isFinite), "Missing level measurements for " + asset.id);
    const claims = brief.passages.filter((p) => p.source === asset.id);
    const account = record2(
      "intent",
      asset.sha256,
      { frames: asset.frames, rate: lock.format.rate },
      { method: brief.method, thesis: brief.thesis, claims }
    );
    accounts.push(account);
    for (const c of claims) {
      need7(!rows.has(c.id), "Repeated passage " + c.id);
      const [a, b] = c.span;
      const words = asset.words.filter((w) => crosses([w.f, w.end], c.span));
      need7(words.every((w) => w.f >= a && w.end <= b), "Passage divides a word in " + c.id);
      const copy = words.map((w) => w.w).join(" ");
      const flags = prompts(copy);
      const low = words.filter((w) => w.confidence != null && w.confidence < 0.7).map((w) => w.w);
      const disputed = c.basis === "uncertain" || !!c.dispute || low.length > 0;
      const unresolved = disputed && !(c.basis === "confirmed" && label3(c.resolution));
      const sorted = levels.slice(a, b).sort((u, v) => u - v);
      const level = sorted[Math.floor(sorted.length * 0.93)];
      const gate = Math.max(-58, Math.min(-38, level - 26));
      let left = words[0]?.f ?? a, right = words.length ? Math.max(...words.map((w) => w.end)) : b;
      const gap = Math.max(2, Math.round(0.1 * rate));
      for (let i = left - 1; i >= a && left - i <= gap; i--) if (levels[i] > gate) left = i;
      for (let i = right; i < b && i - right < gap; i++) if (levels[i] > gate) right = i + 1;
      const intervals = [];
      for (let i = left; i < right; ) {
        if (levels[i] > gate) {
          i++;
          continue;
        }
        const start = i++;
        while (i < right && levels[i] <= gate) i++;
        if (i - start >= rate * 0.18) intervals.push([start, i]);
      }
      const rules = lock.rules.filter((r) => r.source === asset.id && crosses(r.span, c.span));
      for (const r of rules.filter((r2) => r2.mode === "keep")) {
        left = Math.min(left, Math.max(a, r.span[0]));
        right = Math.max(right, Math.min(b, r.span[1]));
      }
      for (const s of brief.inserts ?? []) {
        if (s.over?.source !== asset.id) continue;
        const x = s.over.frame, y = x + duration(s.span);
        if (crosses(c.span, [x, y])) {
          left = Math.min(left, Math.max(a, x));
          right = Math.max(right, Math.min(b, y));
        }
      }
      const pinned = rules.some((r) => r.mode === "keep");
      const forbidden = rules.filter((r) => r.mode === "omit");
      const excluded = forbidden.some((r) => crosses(r.span, [left, right]));
      const limits = [
        Math.max(a, ...forbidden.filter((r) => r.span[1] <= left).map((r) => r.span[1])),
        Math.min(b, ...forbidden.filter((r) => r.span[0] >= right).map((r) => r.span[0]))
      ];
      const speed = words.length * rate / (right - left);
      rows.set(c.id, {
        ...c,
        copy,
        flags,
        low,
        unresolved,
        core: [left, right],
        limits,
        gate,
        level,
        speed: Math.round(speed * 100) / 100,
        pauses: intervals,
        pinned,
        excluded
      });
    }
  }
  return { rows, accounts, rate };
}
function candidateSpan(row, levels, rate, brisk, hold, ratio) {
  const [a, b] = row.limits, [l, r] = row.core;
  const min = Math.max(1, Math.ceil(rate * 0.04));
  const room = Math.min(b - r, Math.max(min, Math.ceil(rate * hold)));
  need7(room >= Math.ceil(rate * hold), "Too little room for the requested hold after " + row.id);
  function edge(lo, hi, want) {
    let best = lo, cost = Infinity;
    for (let i = lo; i <= hi; i++) {
      const db = Math.max(levels[i - 1] ?? -100, levels[i] ?? -100);
      const value = Math.abs(i - want) + Math.max(0, db - row.gate) * 0.65;
      if (value < cost) {
        best = i;
        cost = value;
      }
    }
    return best;
  }
  const lead = Math.max(min, Math.round(rate * (brisk ? 0.07 : 0.15) * ratio));
  const tail = Math.max(room, Math.round(rate * (brisk ? 0.09 : 0.23) * ratio));
  const slack = Math.round(rate * 0.06 * ratio);
  const start = edge(Math.max(a, l - lead - slack), Math.max(a, l - min), l - lead);
  const end = edge(r + room, Math.min(b, r + tail + slack), r + tail);
  return [start, end];
}
function shortlist(brief, rows, rate) {
  const { beats, keep = [], remove = [], maxCuts = 999, targetSeconds = 170, prefer = "restrained", punch, inserts = [] } = brief;
  need7(unique2(keep) && unique2(remove) && [...keep, ...remove].every((k) => rows.has(k)), "Unknown or repeated passage pin");
  need7(Number.isFinite(targetSeconds) && targetSeconds > 0 && targetSeconds <= 170 && int3(maxCuts, 0, 999) && modes.includes(prefer), "Invalid duration, cut limit or preference");
  if (punch !== void 0) {
    shape(punch, "zoom x y");
    need7(Number.isFinite(punch.zoom) && punch.zoom > 1 && punch.zoom <= 1.35 && [punch.x, punch.y].every((n) => Number.isFinite(n) && n >= 0 && n <= 1), "Invalid focus or zoom");
  }
  need7(Array.isArray(beats) && beats.length > 0 && unique2(beats.map((b) => b.id)), "Supply ordered, distinct story beats");
  need7(Array.isArray(inserts) && inserts.length <= 100, "Invalid inserts");
  const seen = /* @__PURE__ */ new Set();
  let count = 1;
  const pool = beats.map((beat, index) => {
    shape(beat, "id choices optional hold emphasis");
    need7(id(beat.id) && unique2(beat.choices) && beat.choices.length > 0 && (beat.hold === void 0 || Number.isFinite(beat.hold) && beat.hold >= 0 && beat.hold <= 10) && ["optional", "emphasis"].every((k) => beat[k] === void 0 || typeof beat[k] === "boolean"), "Invalid beat " + beat.id);
    if (!index && brief.preferredHook !== void 0) need7(beat.choices.includes(brief.preferredHook), "Preferred hook is not an opening choice");
    const all = beat.choices.map((k) => {
      need7(rows.has(k) && !seen.has(k), "Unknown or reused performance " + k);
      seen.add(k);
      return rows.get(k);
    });
    const forced = all.filter((r) => keep.includes(r.id) || r.pinned);
    need7(forced.length <= 1, "Conflicting keep pins in " + beat.id);
    const options = (forced.length ? forced : all).filter((r) => !r.excluded && !r.restart && !r.unresolved && r.copy && r.level > -65 && !remove.includes(r.id) && r.limits[1] - r.core[1] >= Math.ceil(rate * (beat.hold ?? 0)));
    if (beat.optional && !forced.length && index) options.push(null);
    need7(options.length, "No usable performance for " + beat.id + ". Check pins, hold, speech and disputed words in " + all.map((r) => r.id).join(", "));
    count *= options.length;
    need7(count <= 2048, "Narrow this brief to at most 2048 alternative sequences.");
    return options;
  });
  for (const r of rows.values()) need7(seen.has(r.id) || r.restart && !r.pinned && !keep.includes(r.id), "Account for passage " + r.id);
  return pool;
}
function choose(lock, brief, data, meters, pool, mode) {
  const { rows, rate } = data, brisk = mode === "brisk";
  const { beats, inserts = [], maxCuts = 999, targetSeconds = 170 } = brief;
  let best, shortest = Infinity, leastCuts = Infinity, issue;
  const alternatives = [];
  function visit(selected, score2, previous) {
    const i = selected.length;
    if (i === pool.length) {
      alternatives.push({ selected, score: score2 });
      return;
    }
    for (const r of pool[i]) {
      const value = !r ? 0 : (i === 0 && r.id === brief.preferredHook ? 80 : 0) + (beats[i].optional && i ? brisk ? -16 : 14 : 0) - Math.abs((brisk ? 3.6 : 2.9) - r.speed) * 1.6 - Math.abs((brisk ? -17 : -21) - r.level) * 0.22 - (previous ? Math.abs(previous.level - r.level) * 0.25 : 0) - (brisk ? duration(r.core) / rate : 0);
      visit([...selected, r], score2 + value, r ?? previous);
    }
  }
  visit([], 0, null);
  alternatives.sort((a, b) => b.score - a.score);
  for (const { selected, score: score2 } of alternatives) {
    if (best && best.score >= score2) break;
    for (const ratio of [1, 0.66, 0]) {
      const clips = [], selection = [], chosen = /* @__PURE__ */ new Set();
      const push = (r, span, keep, reason, punch) => {
        if (duration(span)) clips.push({ id: "part-" + clips.length, source: r.source, span, keep, reason, ...punch ? { punch } : {} });
      };
      for (const [i, r] of selected.entries()) {
        if (!r) continue;
        chosen.add(r.id);
        const beat = beats[i], levels = meters.get(r.source);
        const span = candidateSpan(r, levels, rate, brisk, beat.hold ?? 0, ratio);
        const punch = brisk && beat.emphasis ? brief.punch : void 0;
        const why = [
          r.evidence,
          r.speed + " words/s",
          "voice " + r.level + " dBFS",
          r.core[0] - span[0] + "f in \xB7 " + (span[1] - r.core[1]) + "f out",
          punch ? "punch " + punch.zoom + "\xD7" : ""
        ].filter(Boolean).join(" \xB7 ");
        push(r, [r.span[0], span[0]], false, "Lead before " + beat.id);
        push(r, span, true, beat.id, punch);
        push(r, [span[1], r.span[1]], false, "Tail after " + beat.id);
        selection.push({ id: beat.id, take: r.id, span, source: r.source, why });
      }
      for (const r of rows.values()) if (!chosen.has(r.id)) {
        const i = beats.findIndex((b) => b.choices.includes(r.id));
        const why = r.restart ? "Restart" : r.unresolved ? "Unresolved speech" : brief.remove?.includes(r.id) || r.excluded ? "Excluded by brief" : r.limits[1] - r.core[1] < Math.ceil(rate * (beats[i].hold ?? 0)) ? "Insufficient space to hold" : !r.copy || r.level <= -65 ? "Missing or silent dialogue" : selected[i] ? "Alternate to " + selected[i].id : "Optional beat omitted for pace or limits";
        push(r, r.span, false, why);
      }
      const edit = { schema: 1, sourceHash: lock.hash, clips, inserts };
      const size = sum(clips.filter((c) => c.keep).map((c) => duration(c.span)));
      shortest = Math.min(size, shortest);
      if (size > Math.floor(rate * targetSeconds + 1e-8)) continue;
      let map;
      try {
        map = mapCut(lock, edit);
      } catch (e) {
        issue = e.message;
        continue;
      }
      const cuts = map.picture.length - 1;
      leastCuts = Math.min(cuts, leastCuts);
      if (cuts > maxCuts) continue;
      const value = score2 - (1 - ratio) * 5;
      if (!best || value > best.score) {
        let at = 0;
        for (const s of selection) {
          s.cut = [at, at + duration(s.span)];
          at = s.cut[1];
        }
        best = {
          mode,
          score: value,
          edit,
          selection,
          frames: map.format.frames,
          cuts,
          omitted: beats.filter((_, i) => !selected[i]).map((b) => b.id),
          reason: (brisk ? "Tighter handles, fewer optional asides" : "Longer handles and room for context") + (ratio === 1 ? "." : ". Tightened to respect the duration limit.")
        };
      }
      break;
    }
  }
  need7(best, shortest > Math.floor(rate * targetSeconds + 1e-8) ? "Duration impossible. Shortest candidate is " + shortest + " frames. Change the brief instead of clipping speech." : Number.isFinite(leastCuts) ? "Cut limit impossible. Need at least " + leastCuts + " picture changes." : issue ?? "No valid edit");
  return best;
}
function planPace(lock, brief, meters) {
  const data = listen(lock, brief, meters);
  const pool = shortlist(brief, data.rows, data.rate);
  const options = modes.map((m) => choose(lock, brief, data, meters, pool, m));
  const distinct = JSON.stringify(options[0].selection.map((s) => [s.take, s.span])) !== JSON.stringify(options[1].selection.map((s) => [s.take, s.span]));
  return seal2({
    schema: 1,
    kind: "pace",
    sourceHash: lock.hash,
    brief,
    accounts: data.accounts,
    performances: [...data.rows.values()],
    rate: lock.format.rate,
    distinct,
    options,
    recommend: brief.prefer ?? "restrained"
  });
}
async function pace(lock, root, brief, folder, { digest: digest4, save: save2, planOnly = false }) {
  validateSources(lock);
  const meters = /* @__PURE__ */ new Map();
  for (const a of lock.assets) {
    const file = input(root, a.file);
    need7(digest4(file) === a.sha256, "Changed source " + a.id);
    if (a.role !== "take") continue;
    const { rate, channels } = lock.format;
    need7(a.frames * rate[1] <= rate[0] * 600, "Use takes up to ten minutes for voice analysis");
    const pcm = execFileSync5("ffmpeg", [
      "-nostdin",
      "-v",
      "error",
      "-xerror",
      "-protocol_whitelist",
      "file",
      "-f",
      "mov",
      "-i",
      file,
      "-map",
      "0:a:0",
      "-ar",
      "16000",
      "-f",
      "s16le",
      "pipe:1"
    ], { timeout: 18e4, maxBuffer: 4e7 });
    meters.set(a.id, envelope(pcm, channels, a.frames, rate));
  }
  const plan = planPace(lock, brief, meters);
  const destination = resolve5(folder);
  mkdirSync5(destination, { mode: 448 });
  save2(join7(destination, "plan.json"), plan);
  const outputs2 = [];
  for (const option of plan.options) {
    if (planOnly) save2(join7(destination, option.mode + ".json"), option.edit);
    else outputs2.push(await cut(lock, root, option.edit, join7(destination, option.mode), { digest: digest4, save: save2 }));
  }
  if (!planOnly) {
    save2(join7(destination, "index.html"), comparison(plan));
    save2(join7(destination, "pair.json"), seal2({ schema: 1, kind: "pair", planHash: plan.hash, page: digest4(join7(destination, "index.html")), outputs: outputs2 }));
  }
  return {
    planOnly,
    distinct: plan.distinct,
    recommend: plan.recommend,
    options: plan.options.map(({ mode, frames, cuts, omitted }) => ({ mode, frames, cuts, omitted })),
    review: plan.performances.filter((p) => p.unresolved).map((p) => p.id)
  };
}

// ../studio/production.mjs
var here = fileURLToPath2(import.meta.url);
var script = (name) => join8(dirname4(here), name + ".mjs");
var read2 = (file) => JSON.parse(readFileSync3(file, "utf8"));
var check3 = (v, reason) => {
  if (!v) throw Error(reason);
};
var sha2 = (x) => createHash5("sha256").update(x).digest("hex");
var text2 = (x) => JSON.stringify(x, null, 2) + "\n";
var integer3 = (n, max) => Number.isSafeInteger(n) && n > 0 && n <= max;
function keys3(value, allowed) {
  check3(value && typeof value === "object" && !Array.isArray(value) && Object.keys(value).every((k) => allowed.includes(k)), "Unexpected job fields.");
}
function digest3(file) {
  const s = lstatSync3(file);
  check3(s.isFile() && s.size > 0, "Expected an ordinary, nonempty file at " + file);
  const fd = openSync(file, "r"), block = Buffer.allocUnsafe(1024 * 1024), h = createHash5("sha256");
  try {
    for (let n; (n = readSync(fd, block)) > 0; ) h.update(block.subarray(0, n));
  } finally {
    closeSync(fd);
  }
  return h.digest("hex");
}
var inventory2 = (paths) => Object.fromEntries([...new Set(paths)].map((p) => [p, digest3(p)]));
function tree(dir) {
  return readdirSync2(dir).sort().flatMap((k) => {
    const p = join8(dir, k);
    return lstatSync3(p).isDirectory() ? tree(p) : [p];
  });
}
function save(path, value, replace = false) {
  const temp = path + "." + randomUUID2();
  writeFileSync4(temp, typeof value === "string" ? value : text2(value), { flag: "wx", flush: true, mode: 384 });
  if (replace) renameSync(temp, path);
  else {
    try {
      linkSync(temp, path);
    } finally {
      unlinkSync(temp);
    }
  }
}
function summary(root, job, state) {
  const esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const links = Object.entries(state.links).map(([k, file]) => '<a href="' + relative(root, file).split(/[\\/]/).map(encodeURIComponent).join("/") + '">' + esc(k) + "</a>").join("");
  const rows = state.steps.map((s) => "<li>" + esc(s.id) + " <small>" + s.ms + " ms</small></li>").join("");
  save(join8(root, "morning.json"), state, true);
  save(join8(root, "index.html"), '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Comp Room</title><style>body{background:#151716;color:#f5f0e6;font:18px/1.5 system-ui;max-width:42em;margin:6vh auto;padding:20px}h1{font:3em Georgia}b,small{color:#b7c8bd}a{color:#c0edca;display:inline-block;margin:0 20px 14px 0}li{border-top:1px solid #3b413c;padding:7px}small{float:right}p{overflow-wrap:anywhere}</style><b>COMP ROOM &nbsp; / &nbsp; ' + esc(job.id) + "</b><h1>" + esc(state.status) + "</h1><p>" + esc(state.reason) + "</p>" + links + "<ol>" + rows + "</ol><p>" + Math.round(state.elapsedMs / 1e3) + "s elapsed \xB7 " + state.attempts + ' attempts \xB7 $0 in local provider calls. Host inference unmetered.</p><a href="morning.json">Receipts</a>', true);
  return state;
}
function video(run4, path, format2, mixed) {
  const flags = ["-v", "error", "-protocol_whitelist", "file", "-f", "mov"];
  const info = JSON.parse(run4("ffprobe", [...flags, "-show_streams", "-of", "json", path]));
  const v = info.streams.find((s) => s.codec_type === "video"), a = info.streams.find((s) => s.codec_type === "audio");
  const { frames, width, height, rate: [n, d] } = format2;
  check3(v && v.codec_name === "h264" && v.width === width && v.height === height && +v.nb_frames === frames && info.streams.filter((s) => s.codec_type === "video").length === 1, "Check H.264 picture size and frame count.");
  const times2 = JSON.parse(run4("ffprobe", [...flags, "-select_streams", "v:0", "-show_entries", "packet=pts_time,duration_time", "-of", "json", path])).packets;
  const stamps = times2.map((v2) => Number(v2.pts_time)).sort((a2, b) => a2 - b);
  check3(stamps.length === frames && stamps.every((t, i) => Math.abs(t * n / d - i) < 0.05) && Math.abs(Number(v.duration) * n / d - frames) < 0.1, "Irregular video clock or duration.");
  if (mixed) {
    check3(a && a.codec_name === "aac" && +a.sample_rate === 48e3 && a.channels === 2 && info.streams.filter((s) => s.codec_type === "audio").length === 1 && Math.abs(+a.start_time) < 1e-3 && Math.abs(+a.duration - frames * d / n) < d / n, "Check AAC layout, start and duration.");
    run4("ffmpeg", ["-nostdin", "-xerror", ...flags, "-i", path, "-map", "0:v:0", "-map", "0:a:0", "-f", "null", "-"]);
  } else check3(!a, "Supply a silent plate. A production must not discard recorded sound.");
}
function measure(run4, path, format2, checks) {
  if (checks === void 0) return [];
  check3(Array.isArray(checks) && checks.length > 0 && checks.length <= 12, "Use up to twelve sampled frames.");
  const { width, height, frames } = format2;
  return checks.map(({ frame, points, rgb: rgb2, tolerance, count }) => {
    check3(Number.isInteger(frame) && frame >= 0 && frame < frames && Array.isArray(points) && points.length > 0 && points.length <= 512 && Array.isArray(rgb2) && rgb2.length === 3 && rgb2.every((x) => Number.isInteger(x) && x >= 0 && x <= 255) && integer3(tolerance, 160) && Number.isInteger(count) && count >= 0 && count <= points.length, "Invalid visual test.");
    const pixels = run4("ffmpeg", [
      "-v",
      "error",
      "-nostdin",
      "-xerror",
      "-protocol_whitelist",
      "file",
      "-f",
      "mov",
      "-i",
      path,
      "-vf",
      "select=eq(n\\," + frame + ")",
      "-frames:v",
      "1",
      "-an",
      "-pix_fmt",
      "rgb24",
      "-f",
      "rawvideo",
      "pipe:1"
    ]);
    check3(pixels.length === width * height * 3, "Could not read visual test frame.");
    const unique3 = /* @__PURE__ */ new Set();
    const samples2 = points.map(([x, y]) => {
      check3(Number.isInteger(x) && x > 0 && x < width - 1 && Number.isInteger(y) && y > 0 && y < height - 1 && !unique3.has(y * width + x), "Supply distinct interior pixel coordinates.");
      unique3.add(y * width + x);
      const value = [0, 0, 0];
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++)
        for (let c = 0; c < 3; c++) value[c] += pixels[3 * ((y + j) * width + x + i) + c] / 9;
      const match = Math.hypot(...value.map((v, c) => v - rgb2[c])) <= tolerance;
      return { x, y, rgb: value.map(Math.round), match };
    });
    const observed = samples2.filter((s) => s.match).length;
    return { frame, expected: count, observed, pass: observed === count, samples: samples2 };
  });
}
function passages(job, input2, done) {
  const { fps, frames, width, height } = job.format;
  check3(integer3(fps, 60) && fps >= 12 && integer3(frames, 60 * fps) && integer3(width, 4096) && integer3(height, 4096), "Invalid motion format.");
  const format2 = { frames, width, height, rate: [fps, 1] };
  function mix2(id2, plate, track) {
    const fallback = id2 === "revision" && input2.repairPicture;
    return { id: id2, role: "motion artist", needs: [plate, track, ...fallback ? ["repairPicture"] : []], work({ out: out2, run: run4 }) {
      let path = input2[plate];
      const file = join8(out2, "film.mp4"), sheet = read2(input2[track]);
      video(run4, path, format2, false);
      const before = measure(run4, path, format2, sheet.checks);
      const repaired = before.some((item) => !item.pass);
      if (before.length) save(join8(out2, "before.json"), before);
      if (repaired) {
        check3(fallback, "Picture failed its declared checks. Inspect before.json.");
        path = fallback;
        video(run4, path, format2, false);
      }
      const { wav, ...sound2 } = score(job.format, sheet);
      writeFileSync4(join8(out2, "score.wav"), wav, { flag: "wx" });
      run4("ffmpeg", [
        "-nostdin",
        "-n",
        "-v",
        "error",
        "-xerror",
        "-protocol_whitelist",
        "file",
        "-f",
        "mov",
        "-i",
        path,
        "-i",
        join8(out2, "score.wav"),
        "-map",
        "0:v:0",
        "-map",
        "1:a:0",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-b:a",
        "256k",
        "-movflags",
        "+faststart",
        file
      ]);
      video(run4, file, format2, true);
      const after = measure(run4, file, format2, sheet.checks);
      if (after.length) save(join8(out2, "after.json"), after);
      check3(after.every((item) => item.pass), "Picture still disagrees with the brief. Inspect after.json. No further correction.");
      save(join8(out2, "timeline.json"), { schema: 1, id: job.id, version: id2, format: format2, plate: path, source: digest3(path), ...sound2 });
      return {
        links: { [id2 + " cut"]: file, ...repaired ? { "Rejected plate": input2[plate], "Before": join8(out2, "before.json"), "After": join8(out2, "after.json") } : {} },
        repaired,
        checks: after.map(({ frame, observed, expected }, i) => ({ frame, before: before[i].observed, observed, expected })),
        trimDb: sound2.trimDb,
        contacts: sound2.hits.length,
        decoded: frames
      };
    } };
  }
  return [mix2("original", "picture", "sound"), ...!job.revision ? [] : [mix2("revision", "newPicture", "newSound"), {
    id: "comparison",
    role: "editor",
    needs: [],
    review: true,
    work({ out: out2, studio, run: run4 }) {
      const dirs = ["original", "revision"].map((name) => done(name, "film.mp4"));
      const pixels = (file) => run4("ffmpeg", ["-nostdin", "-v", "error", "-xerror", "-i", file, "-an", "-vf", "scale=64:96:flags=area", "-pix_fmt", "rgb24", "-f", "rawvideo", "pipe:1"]);
      const a = pixels(dirs[0]), b = pixels(dirs[1]), size = 64 * 96 * 3;
      check3(a.length === b.length && a.length === frames * size, "Incomplete comparison.");
      const delta = [];
      for (let i = 0; i < frames; i++) {
        let sum2 = 0;
        for (let j = i * size; j < (i + 1) * size; j++) sum2 += Math.abs(a[j] - b[j]);
        delta.push(sum2 / size);
      }
      check3(delta.some((d) => d > 0.05), "No visible revision in the sampled picture. Inspect both cuts.");
      for (const span of job.protect ?? []) {
        const [s, e] = span;
        check3(Number.isInteger(s) && s >= 0 && integer3(e, frames) && s < e && delta.slice(s, e).every((d) => d <= 1), "Protected picture changed or invalid range.");
      }
      save(join8(out2, "delta.json"), delta);
      const directions = dirs.map((path, i) => {
        const key = i ? "revision" : "original", clip = key + ".mp4";
        copyFileSync3(path, join8(out2, clip), constants3.COPYFILE_EXCL);
        return { id: key, title: key, frames, objects: ["picture", "sound"], clip };
      });
      save(join8(out2, "board.json"), { schema: 1, id: job.id, revision: 2, rate: format2.rate, directions });
      studio("review", join8(out2, "board.json"), "--out", join8(out2, "desk"));
      return { links: { "Frame notes": join8(out2, "desk/index.html") }, peakDifference: Math.max(...delta), changedFrames: delta.filter((x) => x > 1).length };
    }
  }]];
}
function recording(job, input2, done) {
  const stage = (id2, role, needs, work, review = false) => ({ id: id2, role, needs: needs.split(" "), work, review });
  const book = () => done("audition", "room/audition.json");
  const film = () => done("assemble", "print/film.json");
  return [
    stage("listen", "source listener", "take claims", ({ finish, out: out2 }) => {
      finish("intent", input2.take, input2.claims, join8(out2, "intent.json"));
    }),
    stage("commission", "director", job.personal ? "brief profile" : "brief", ({ finish, out: out2 }) => {
      finish("commission", done("listen", "intent.json"), input2.brief, join8(out2, "assignment"), ...job.personal ? ["--profile", input2.profile] : []);
    }),
    stage("spot", "editor", "take words", ({ studio, out: out2 }) => {
      studio("spot", input2.take, "--words", input2.words, "--brief", done("commission", "assignment/brief.txt"), "--out", join8(out2, "clock"));
    }),
    stage("audition", "art director", "ideas", ({ studio, out: out2 }) => {
      studio("audition", done("spot", "clock/spot.json"), "--ideas", input2.ideas, "--out", join8(out2, "room"));
      return { links: { "Three directions and openings": join8(out2, "room/index.html") } };
    }),
    stage("develop", "creative director", "rationale", ({ studio, finish, out: out2 }) => {
      const choice = join8(out2, "pick.json");
      finish("choose", done("commission", "assignment/commission.json"), book(), input2.rationale, choice);
      studio("develop", book(), "--pick", choice, "--out", join8(out2, "draft"));
      return { selected: read2(choice).id };
    }),
    stage("assemble", "production designer", "design", ({ out: out2, finish }) => {
      finish("build", book(), done("develop", "draft"), input2.design, join8(out2, "print"));
      const graph = join8(out2, "print/film.json");
      finish("verify", graph);
      const g = read2(graph);
      return {
        links: { "Editable build plan": graph, "Captions": join8(out2, "print/captions.srt"), "Mix": join8(out2, "print/master.wav") },
        assets: inventory2([...g.media, ...g.speaker ? [g.speaker.source] : []].map((x) => x.path)),
        graph: g.hash
      };
    }),
    stage("native", "single AE controller", "movie project inspection", ({ finish, out: out2, run: run4 }) => {
      finish("verify", film());
      const g = read2(film()), proof = read2(input2.inspection);
      let nativeHash = g.hash;
      if (input2.baseline) {
        finish("verify", input2.baseline);
        const { hash: hash3, ...prior } = read2(input2.baseline);
        prior.audio.path = g.audio.path;
        check3(sha2(JSON.stringify(prior)) === g.hash, "Existing film differs from this build.");
        nativeHash = hash3;
      }
      check3(
        proof.film === nativeHash && proof.reopen?.live === nativeHash && proof.project === digest3(input2.project) && proof.render === digest3(input2.movie) && proof.audio === g.audio.sha256 && proof.captions === digest3(done("assemble", "print/captions.srt")),
        "Mismatched render, project, inspection or mix."
      );
      check3(proof.scan.frames === g.format.frames && proof.scan.missingFonts === 0 && proof.scan.missingFiles === 0 && proof.reopen.dirty === false && proof.reopen.queue === 0 && proof.reopen.expressionErrors?.length === 0 && proof.file.fullDecode === true, "Incomplete native inspection.");
      video(run4, input2.movie, g.format, true);
      save(join8(out2, "inspection.json"), proof);
      return {
        links: { "Film": input2.movie, "After Effects": input2.project, "Native inspection": join8(out2, "inspection.json") },
        replay: !!input2.baseline,
        unknown: proof.scan.unknown ?? [],
        decoded: g.format.frames
      };
    }, true),
    stage("screen", "independent viewer", input2.model ? "first model" : "first", ({ finish, out: out2 }) => {
      const view = join8(out2, "reading.json");
      finish("reading", input2.movie, input2.first, view);
      finish("editorial", done("listen", "intent.json"), view, input2.take, input2.movie, done("assemble", "print/captions.srt"), join8(out2, "desk"), ...input2.model ? ["--model", input2.model] : []);
      return { links: { "Editorial desk": join8(out2, "desk/index.html") } };
    }, true),
    stage("verdict", "editorial reviewer", "answers", ({ out: out2, finish }) => {
      const desk = join8(out2, "desk");
      mkdirSync6(desk);
      for (const name of ["review.json", "film.mp4", "captions.srt", "voice.wav"])
        copyFileSync3(done("screen", "desk/" + name), join8(desk, name), constants3.COPYFILE_EXCL);
      try {
        finish("decide", desk, input2.answers);
      } catch (e) {
        if (e.status !== 3 || !existsSync3(join8(desk, "decision.json"))) throw e;
      }
      const decision = read2(join8(desk, "decision.json"));
      return { links: { "Editorial decision": join8(desk, "report.html") }, decision: decision.next };
    }, true)
  ];
}
function validate(job) {
  keys3(job, ["schema", "id", "mode", "personal", "revision", "protect", "files", "limits", "format"]);
  check3(job.schema === 1 && typeof job.id === "string" && /^[a-z][a-z0-9-]{0,63}$/.test(job.id) && ["recording", "motion"].includes(job.mode), "Supply a schema 1 recording or motion job and a short lowercase id.");
  const l = job.limits;
  keys3(l, ["wallMs", "stageMs", "attempts", "cents"]);
  check3(
    l.cents === 0 && integer3(l.wallMs, 864e5) && integer3(l.stageMs, 36e5) && integer3(l.attempts, 100),
    "Local jobs require zero spend and positive wallMs, stageMs and attempts."
  );
  const motion = job.mode === "motion";
  keys3(job.files, motion ? ["picture", "sound", "newPicture", "newSound", "repairPicture"] : ["take", "claims", "words", "brief", "profile", "ideas", "rationale", "design", "movie", "project", "inspection", "baseline", "first", "answers", "model"]);
  check3(Object.values(job.files).every((v) => typeof v === "string" && v.trim() && !v.includes("://") && !v.includes("\0")), "Use local file paths.");
  if (motion) {
    keys3(job.format, ["width", "height", "fps", "frames"]);
    check3(typeof job.revision === "boolean" && !job.personal && (!job.protect || job.revision && Array.isArray(job.protect)), "Specify whether to build a revision.");
  } else check3(!job.revision && !job.protect && !job.format && (job.personal === void 0 || typeof job.personal === "boolean") && !!job.personal === !!job.files.profile, "Supply an explicit profile path only for personal direction.");
}
function build() {
  return sha2([here, script("studio"), script("finish")].map(digest3).join(":"));
}
function sealed(path, data) {
  save(path, { ...data, hash: sha2(JSON.stringify(data)) });
}
function load(path) {
  check3(lstatSync3(path).isFile(), "Use regular receipts.");
  const record3 = read2(path), { hash: hash3, ...body } = record3;
  check3(hash3 === sha2(JSON.stringify(body)), "Receipt changed. Inspect " + path);
  return record3;
}
function verify2(files) {
  for (const [path, sum2] of Object.entries(files)) check3(digest3(path) === sum2, "Changed input or output. Inspect " + path);
}
function produce(folder, options = {}) {
  const root = resolve6(folder);
  const manifest = join8(root, "production.json");
  if (options.source) {
    const source2 = realpathSync3(options.source), job2 = read2(source2);
    validate(job2);
    mkdirSync6(root, { mode: 448 });
    sealed(manifest, { job: job2, source: source2, started: Date.now(), build: build() });
  }
  const plan = load(manifest), { job, source, started } = plan;
  validate(job);
  const limits = job.limits, files = Object.fromEntries(Object.entries(job.files).map(([k, v]) => [k, resolve6(dirname4(source), v)]));
  const state = { schema: 1, id: job.id, mode: job.mode, started, build: plan.build, limits, attempts: 0, localCents: 0, hostCost: null, links: {}, steps: [] };
  const report = (status2, reason) => summary(root, job, { ...state, status: status2, reason, elapsedMs: Date.now() - started });
  const outputs2 = /* @__PURE__ */ new Map(), done = (id2, file) => join8(outputs2.get(id2), file);
  let parent = plan.hash;
  const stages = job.mode === "motion" ? passages(job, files, done) : recording(job, files, done);
  const lock = join8(root, "active.json");
  save(lock, { pid: process.pid, started: Date.now() });
  try {
    check3(plan.build === build(), "Package changed. Preserve this folder and start a new run.");
    const attempts = () => readdirSync2(root).filter((k) => /^attempt-\d+$/.test(k)).length;
    state.attempts = attempts();
    check3(Date.now() >= started, "The wall clock moved backwards.");
    const pinned = {};
    const accept = (receipt, stage) => {
      const { hash: hash3, parent: prior, details, inputs: inputs2, output, id: id2, attempt, ms } = receipt;
      check3(prior === parent && stage.id === id2 && integer3(attempt, state.attempts), "Receipt order changed.");
      const files2 = { ...inputs2, ...output, ...details.assets };
      for (const [path, sum2] of Object.entries(files2)) {
        check3(!pinned[path] || sum2 === pinned[path], "Conflicting fingerprints.");
        if (!pinned[path]) verify2({ [path]: sum2 });
        pinned[path] = sum2;
      }
      parent = hash3;
      outputs2.set(id2, join8(root, "attempt-" + attempt));
      Object.assign(state.links, details.links);
      state.steps.push({ id: id2, hash: hash3, ms, attempt, ...details });
    };
    for (const stage of stages) {
      const name = join8(root, stage.id + ".receipt.json");
      state.next = { step: stage.id, role: stage.role };
      if (existsSync3(name)) {
        accept(load(name), stage);
        continue;
      }
      const required = [...stage.needs, ...stage.id === "native" && files.baseline ? ["baseline"] : []];
      const missing = required.filter((k) => !files[k] || !existsSync3(files[k]));
      if (missing.length) {
        state.next.missing = Object.fromEntries(missing.map((k) => [k, files[k] ?? null]));
        return report("waiting", "Needed from " + stage.role + " for " + stage.id + ": " + missing.join(", ") + ". " + (missing.some((k) => !files[k]) ? "Add paths in a new job." : "Supply the named files, then resume."));
      }
      const inputs2 = inventory2(required.map((k) => files[k]));
      for (const [path, sum2] of Object.entries(inputs2)) check3(!pinned[path] || pinned[path] === sum2, "Input changed between stages.");
      const t = Date.now(), deadline = started + Math.floor(limits.wallMs * (stage.review ? 1 : 0.75));
      if (t < started || t + limits.stageMs > deadline) return report("stopped", "Insufficient wall time including the review reserve.");
      if (state.attempts >= limits.attempts) return report("stopped", "Attempt limit reached.");
      const attempt = ++state.attempts, out2 = join8(root, "attempt-" + attempt);
      mkdirSync6(out2, { mode: 448 });
      save(join8(out2, "dispatch.json"), { id: stage.id, attempt, inputs: inputs2, parent, started: t });
      report("working", "Local step " + stage.id + ". No native operation is dispatched.");
      const run4 = (exe, args) => {
        const timeout = limits.stageMs - (Date.now() - t);
        check3(timeout > 0 && timeout <= limits.stageMs, "Stage budget reached.");
        return execFileSync6(exe, args, { stdio: ["ignore", "pipe", "pipe"], timeout, killSignal: "SIGKILL", maxBuffer: 72 * 1024 * 1024 });
      };
      const cli = (name2) => (...args) => run4(process.execPath, [script(name2), ...args]);
      const details = stage.work({ out: out2, run: run4, studio: cli("studio"), finish: cli("finish") }) ?? {};
      verify2(inputs2);
      const output = inventory2(tree(out2));
      check3(Date.now() - t <= limits.stageMs && Date.now() >= t, "Stage ran past its time allowance.");
      sealed(name, { parent, id: stage.id, inputs: inputs2, output, details, ms: Date.now() - t, attempt });
      accept(load(name), stage);
      if (options.one && stage !== stages.at(-1)) {
        state.next = { step: stages[state.steps.length].id, role: stages[state.steps.length].role };
        return report("paused", "Safe boundary. Resume this folder to continue.");
      }
    }
    delete state.next;
    const verdict = state.steps.at(-1).decision;
    if (verdict && verdict !== "creator-review") return report("held", "Editorial decision: " + verdict + ". Keep the original and inspect the report.");
    return report("review", job.mode === "motion" ? "Screen picture, contact and sound. This is a local plate edit." : "Inspect the native evidence, story and creative choices. Creator approval remains open.");
  } catch (error) {
    return report("blocked", String(error.stderr?.toString().trim() || error.message).slice(0, 1500));
  } finally {
    unlinkSync(lock);
  }
}
function sequence(dest, folders) {
  check3(folders.length > 0 && folders.length <= 32, "Sequence 1\u201332 finished motion jobs.");
  const root = resolve6(dest), ids = /* @__PURE__ */ new Set(), cuts = [];
  for (const folder of folders) {
    const dir = resolve6(folder), plan = load(join8(dir, "production.json"));
    check3(plan.job.mode === "motion" && plan.job.revision && plan.build === build() && !ids.has(plan.job.id), "Use distinct paired jobs on this build.");
    ids.add(plan.job.id);
    let parent = plan.hash;
    const cut2 = {};
    for (const id2 of ["original", "revision", "comparison"]) {
      const item = load(join8(dir, id2 + ".receipt.json"));
      check3(item.parent === parent && item.id === id2, "Check sequence receipts.");
      verify2(item.inputs);
      verify2(item.output);
      parent = item.hash;
      if (id2 === "comparison") continue;
      const path = join8(dir, "attempt-" + item.attempt), timeline = join8(path, "timeline.json"), audio = join8(path, "score.wav");
      check3(item.output[timeline] && item.output[audio], "Missing timeline or sound.");
      const shot = read2(timeline);
      check3(shot.source === item.inputs[shot.plate] && shot.id === plan.job.id && shot.version === id2, "Mismatched plate.");
      cut2[id2] = { ...shot, audio, receipt: item.hash };
    }
    cuts.push(cut2);
  }
  const { width, height, rate } = cuts[0].original.format, fps = rate[0];
  const frames = cuts.reduce((a, c) => a + c.original.format.frames, 0);
  check3(frames <= fps * 180, "Keep sequences under three minutes.");
  const identity = sha2(JSON.stringify(cuts.map((c) => [c.original.receipt, c.revision.receipt])));
  mkdirSync6(root, { mode: 448 });
  const outputs2 = [];
  for (const version of ["original", "revision"]) {
    let cursor = 0;
    const layers = [], media = [], cue = /* @__PURE__ */ new Map(), pcm = new Int16Array(2 * Math.round(48e3 * frames / fps));
    const mark = (frame, label4) => cue.set(frame, [...cue.get(frame) ?? [], label4]);
    const file = (path2) => ({ path: path2, bytes: lstatSync3(path2).size, sha256: digest3(path2) });
    for (const cut2 of cuts) {
      const { format: format2, id: id2, plate, hits, audio } = cut2[version];
      const count = format2.frames, end = cursor + count;
      check3(format2.width === width && format2.height === height && format2.rate[0] === fps && format2.rate[1] === 1 && count === cut2.original.format.frames, "Conform the sequence before assembly.");
      const { channels, pcm: wave } = readPcm16(readFileSync3(audio), 48e3, Math.round(48e3 * count / fps));
      check3(channels === 2, "Stereo stems required.");
      const start = Math.round(48e3 * cursor / fps) * 2;
      const length2 = Math.min(wave.length / 2, 2 * Math.round(48e3 * end / fps) - start);
      for (let j = 0; j < length2; j++) pcm[start + j] = wave.readInt16LE(2 * j);
      media.push({ id: id2, ...file(plate), frames: count, still: false });
      layers.push({ id: id2, name: id2, media: id2, offset: 0, span: [cursor, end], position: [[0, 0, 0]], scale: [[0, 100]], opacity: [[0, 100]] });
      mark(cursor, id2);
      for (const h of hits) mark(cursor + h.frame, h.id);
      cursor = end;
    }
    const path = join8(root, version + ".wav");
    writeFileSync4(path, writePcm16(pcm, 48e3, 2), { flag: "wx" });
    const markers = [...cue].sort(([a], [b]) => a - b).map(([f, list]) => ({ f, label: list.join(" / ") }));
    const graph = {
      kind: "production",
      schema: 1,
      revision: 1,
      root: "Sequence " + version + " " + identity.slice(0, 10),
      planHash: identity,
      sceneHash: sha2(JSON.stringify(layers)),
      format: { width, height, rate, frames, audioHz: 48e3 },
      layers,
      art: {},
      markers,
      landmarks: [],
      speaker: null,
      media,
      audio: file(path),
      warnings: ["Plates are replaceable footage. Inspect actual picture and sound."]
    };
    const hash3 = sha2(JSON.stringify(graph));
    save(join8(root, version + ".json"), { ...graph, hash: hash3 });
    outputs2.push({ version, hash: hash3, layers: layers.length, frames, markers: markers.length });
  }
  screening(root, cuts, identity);
  save(join8(root, "sequence.json"), { schema: 1, identity, outputs: outputs2 });
  return outputs2;
}
var usage = "node scripts/production.mjs ingest index.json new-lock.json | pace lock.json media-folder brief.json new-folder [--plan] | cut lock.json media-folder edit.json new-folder | start job.json new-folder [--one] | resume folder [--one] | sequence new-folder run-folder ... | native sequence-folder scratch.aep sha256 limitMs --confirm-empty-scratch";
if (process.argv[1] && existsSync3(process.argv[1]) && realpathSync3(process.argv[1]) === here) {
  try {
    const args = process.argv.slice(2), one = args.at(-1) === "--one";
    if (one) args.pop();
    if (args[0] === "--help") console.log(usage + " | tools | draw cut-folder scene.json bundle | redraw bundle new-folder [edited-scene.json] | inventory new.json [--code-only] | route request.json inventory.json new.json [previous.json]");
    else if (args[0] === "inventory" && !one && (args.length === 2 || args.length === 3 && args[2] === "--code-only")) {
      const c = inventory(tools(), { specialists: args.length === 2 });
      save(resolve6(args[1]), c);
      console.log(text2(c));
    } else if (args[0] === "route" && !one && [4, 5].includes(args.length)) {
      const record3 = route(read2(args[1]), read2(args[2]), {
        root: dirname4(resolve6(args[1])),
        digestFile: digest3,
        previous: args[4] ? read2(args[4]) : void 0
      });
      save(resolve6(args[3]), record3);
      console.log(text2({ status: record3.status, scope: record3.scope, shots: record3.shots.map((s) => [s.id, s.state, s.route?.name ?? null]) }));
      if (record3.status === "hold") process.exitCode = 3;
    } else if (args[0] === "tools" && !one && args.length === 1) console.log(text2(tools()));
    else if (args[0] === "draw" && !one && args.length === 4)
      console.log(text2(await draw(args[1], read2(args[2]), args[3], { digest: digest3, save, here, video })));
    else if (args[0] === "redraw" && !one && [3, 4].includes(args.length))
      console.log(text2(await draw(args[1], read2(args[3] ?? join8(args[1], "scene.json")), args[2], { digest: digest3, save, here, video, replay: true })));
    else if (args[0] === "pace" && !one && (args.length === 5 || args.length === 6 && args[5] === "--plan"))
      console.log(text2(await pace(read2(args[1]), args[2], read2(args[3]), args[4], { digest: digest3, save, planOnly: args.length === 6 })));
    else if (args[0] === "ingest" && !one && args.length === 3) console.log(text2(ingest(read2(args[1]), dirname4(resolve6(args[1])), resolve6(args[2]), { digest: digest3, save })));
    else if (args[0] === "cut" && !one && args.length === 5) console.log(text2(await cut(read2(args[1]), args[2], read2(args[3]), args[4], { digest: digest3, save })));
    else if (args[0] === "native" && !one) console.log(text2(await booth(args.slice(1), { digest: digest3, save, build })));
    else if (args[0] === "sequence" && !one && args.length >= 3) console.log(text2(sequence(args[1], args.slice(2))));
    else {
      const [command, file, folder] = args;
      check3(command === "start" && args.length === 3 || command === "resume" && args.length === 2, usage);
      const result = produce(folder ?? file, { source: folder ? file : null, one });
      console.log(text2({ status: result.status, reason: result.reason, next: result.next, report: resolve6(folder ?? file, "index.html") }));
      if (!["review", "paused"].includes(result.status)) process.exitCode = 3;
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
export {
  produce,
  sequence
};
