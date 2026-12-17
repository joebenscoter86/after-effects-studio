// Generated from plugin/studio/journey.mjs. Edit the sources.
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// ../studio/portrait.mjs
import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
var execute;
var init_portrait = __esm({
  "../studio/portrait.mjs"() {
    execute = promisify(execFile);
  }
});

// ../studio/wav.mjs
var init_wav = __esm({
  "../studio/wav.mjs"() {
  }
});

// ../studio/spot.mjs
import { createHash } from "node:crypto";
import { promisify as promisify2 } from "node:util";
import { execFile as execFile2 } from "node:child_process";
function verify(value, kind) {
  const { hash, ...rest } = value ?? {};
  need(
    rest.schema === 1 && rest.kind === kind && sha(JSON.stringify(rest)) === hash,
    "Changed or missing " + kind + ". Return to the original inputs."
  );
}
var run, need, sha, seal, print;
var init_spot = __esm({
  "../studio/spot.mjs"() {
    init_portrait();
    init_wav();
    run = promisify2(execFile2);
    need = (ok, reason) => {
      if (!ok) throw new TypeError(reason);
    };
    sha = (data) => createHash("sha256").update(data).digest("hex");
    seal = (data) => ({ ...data, hash: sha(JSON.stringify(data)) });
    print = (o) => JSON.stringify(o, null, 2) + "\n";
  }
});

// ../studio/note-page.mjs
function notePage(data) {
  const embedded = JSON.stringify(data).replaceAll("<", "\\u003c");
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self' file:; img-src data:; base-uri 'none'; form-action 'none'">
<title>Comp Room \u2022 Editorial</title>
<style>
:root{color-scheme:dark;--fg:#f6f2ed;--dim:#b1ada9;--mut:#918e8c;--rule:#ffffff19;--accent:#ff9268;--paper:#211f1f;--mono:ui-monospace,'SF Mono',monospace}
*{box-sizing:border-box}
body{margin:0;background:#131313;color:var(--fg);font:15px -apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif;-webkit-font-smoothing:antialiased}
button,textarea,input{font:inherit;color:inherit}button{cursor:pointer;border:0;background:none;padding:8px 11px;border-radius:8px;font-size:14px;font-weight:540}
button:hover{background:#ffffff0e}button:disabled{cursor:default;opacity:.4}button:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
button[aria-pressed=true]{color:var(--accent);background:#ff926814}
[hidden]{display:none!important}svg{display:block;width:19px;height:19px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.7}
header,.row,.title,.controls,.tabs,nav,.action,.switch,.cta,.inline,.stamp,.rail{display:flex;align-items:center;gap:9px}
header{height:68px;border-bottom:1px solid var(--rule);padding:0 3.2vw;gap:16px;background:#171717}.brand{font-weight:640;font-size:18px;letter-spacing:-.55px}.brand:before{display:inline-block;content:"";width:17px;height:17px;margin:0 14px 0 5px;vertical-align:-1px;border:1px solid var(--accent);border-radius:100%;outline:1.5px dotted var(--accent);outline-offset:3px;background:radial-gradient(circle,var(--accent) 38%,transparent 43%)}
.breadcrumb{padding-left:17px;border-left:1px solid var(--rule);color:var(--dim);font-size:14px}#saveState{margin-left:auto;font-size:12px;color:var(--dim)}.cta{background:var(--fg);color:#161616;font-weight:630;padding:10px 16px}.cta:hover{background:#fff}
main{display:grid;grid-template-columns: minmax(340px,1fr) minmax(384px,450px);height:calc(100dvh - 68px);min-height:648px;max-width:1610px;margin:auto}
.stage{padding:21px 33px 19px;min-width:0;display:grid;grid-template-rows:auto 1fr auto;gap:14px;background:radial-gradient(ellipse,#302926 0,transparent 72%)}
.title{justify-content:space-between;gap:8px}h1{font-size:20px;font-weight:570;letter-spacing:-.6px;margin:0}.label{font-size:11px;font-family:var(--mono);letter-spacing:.06em;color:var(--dim)}.title span{background:#ffffff0e;padding:6px 9px;border-radius:5px}
.cover{position:relative;min-height:0;display:grid;place-items:center}.picture{position:absolute;max-width:100%;max-height:100%;border-radius:11px;overflow:hidden;background:#040404;box-shadow:0 15px 50px #0006,0 0 0 1px #ffffff1f;touch-action:manipulation}
video,#glass{width:100%;height:100%;position:absolute;inset:0;object-fit:contain;display:block}#glass{outline-offset:-3px;cursor:pointer}#glass.drawing{cursor:crosshair;touch-action:none}
#selection{border:2px solid var(--accent);position:absolute;pointer-events:none;background:#ff92680e;box-shadow:0 0 0 1px #0006,0 0 0 110vmax #0004;border-radius:6px}
#middle{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#161515ad;backdrop-filter:blur(9px);border-radius:50%;padding:18px;pointer-events:none;border:1px solid #ffffff44}#middle svg{width:26px;height:26px}
.transport{max-width:930px;width:100%;margin:auto}.rail{height:48px;position:relative;isolation:isolate}#wave,#seek,#markers{position:absolute;width:100%;inset:0;height:100%}#seek{opacity:0;margin:0;cursor:pointer}#markers{pointer-events:none}#markers button{pointer-events:auto;position:absolute;top:-2px;width:13px;height:13px;background:var(--accent);border:2px solid #201e1c;transform:translateX(-50%);padding:0}
.rail:focus-within{outline:1px solid var(--accent)}.controls{justify-content:space-between;margin-top:6px}nav{gap:2px}nav button{padding:9px;color:#f8f6f3}.controls output,.time{font:12px var(--mono);color:var(--dim);white-space:nowrap}#clock{color:var(--fg)}.action{gap:1px}.action button{display:flex;align-items:center;gap:6px}
aside{min-height:0;min-width:0;display:flex;flex-direction:column;border-left:1px solid var(--rule);background:#1a1919}
.composer{padding:25px 23px 21px;border-bottom:1px solid var(--rule)}
.switch{gap:3px}.switch button{font-size:13px;color:var(--dim);padding:8px 10px}.switch button[aria-pressed=true]{color:#fff;background:#ffffff13}
.stamp{min-width:0;margin:15px 0 11px;justify-content:space-between}.stamp b{font-weight:550;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stamp .time{color:var(--accent);padding:6px 0}#range{font-size:12px;padding:6px;white-space:nowrap;color:var(--dim);text-decoration:underline;text-underline-offset:3px}
.entry{background:#242323;border:1px solid #ffffff26;border-radius:13px;padding:13px;box-shadow:0 6px 16px #0002}
.entry:focus-within{border-color:#ebaa8e95}textarea{width:100%;height:83px;resize:vertical;display:block;min-height:55px;max-height:190px;background:transparent;line-height:1.45;border:none;outline:none!important;padding:0 2px}
textarea::placeholder{color:#aaa5a2}.row{justify-content:space-between;flex-wrap:wrap}.row button{font-size:13px}
#add{background:var(--accent);color:#24150d;font-weight:650;padding:9px 16px;margin-left:auto}#add:disabled{opacity:.62}#add:hover:not(:disabled){background:#ffa17d}
#mark{display:flex;gap:6px;align-items:center;padding-left:5px}#discard{color:var(--dim)}.helper{color:var(--dim);font-size:12px;line-height:1.45;margin:12px 1px 0}
.tabs{gap:19px;padding:0 24px;border-bottom:1px solid var(--rule)}
.tabs button{border-radius:0;padding:17px 0 14px;color:var(--dim);border-bottom:2px solid transparent}
.tabs button[aria-pressed=true]{color:var(--fg);background:none;border-color:var(--accent)}
#number{padding:2px 7px;border-radius:6px;background:#ffffff10;color:var(--dim);font-size:12px;margin-left:6px}
.scroll{overflow:auto;min-height:0;flex:1;scrollbar-width:thin}
#blank{padding:22px 24px 9px}.muted{color:var(--dim)}#blank p{font-size:14px;line-height:1.5;margin:0 0 18px}#blank strong{display:block;margin-bottom:6px;font-size:16px;font-weight:570}
#beats{padding:0 16px 13px}#beats button,.line{display:flex;align-items:baseline;gap:19px;width:100%;padding:10px 9px;text-align:left;line-height:1.45;color:#d1cdca;font-weight:450}.line{display:block;padding:12px 22px;border-radius:0;border-bottom:1px solid var(--rule)}
#beats button.here,.line.here{background:#ffffff08;color:var(--fg)}.here .time,.here .label{color:var(--accent)}.line .label{margin-bottom:6px;display:block}
.note{padding:17px 21px;border-bottom:1px solid var(--rule)}.note p{margin:10px 0;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.43}.note button{font-size:12px;padding:5px 6px}.note .time{color:var(--accent);padding:5px 0}.note .actions{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.actions span{margin-right:auto;color:#bdb6ad;font-size:12px}.note .label{font-size:10px}
footer{display:flex;align-items:center;justify-content:space-between;padding:13px 19px;gap:6px;border-top:1px solid var(--rule)}footer button,footer span{font-size:12px;color:var(--dim)}
#status{color:var(--accent);line-height:1.4}dialog{width:min(490px,90vw);background:#252423;border:1px solid #ffffff28;padding:24px;border-radius:15px}dialog::backdrop{background:#000a}dialog h2{margin:0;font-size:20px}dialog p{line-height:1.5}dialog textarea{outline:1px solid var(--rule)!important;padding:8px;height:130px;margin:15px 0;font:12px var(--mono)}
@media(max-width:1010px){.stage{padding-inline:19px}.controls output{font-size:11px}.controls{gap:4px}.controls button{padding:7px}.breadcrumb{display:none}.composer{padding:19px 17px}.duration{display:none}}
@media(max-width:785px){
header{height:54px;padding-inline:14px;gap:6px}.brand{font-size:15px}#saveState{font-size:11px}.cta{padding:8px;font-size:12px}.cta svg{display:none}
main{display:block;height:auto;min-height:0}.stage{padding:10px 14px 8px;gap:8px}.cover{height:clamp(238px,46svh,660px)}.title h1{font-size:16px}.title span{font-size:10px}.rail{height:32px}.controls{margin-top:3px}.action button,nav button{padding:6px}.controls output{font-size:10px}.composer{padding:11px 14px}.stamp{margin:5px 0}.entry{padding:10px}textarea{height:55px;font-size:16px}.helper{margin-top:7px}.action{gap:0}.switch button{padding:6px 7px}.scroll{max-height:67svh}aside{border-left:none}.stage{background:#101010}.transport{max-width:540px}footer{padding-bottom:20px}}
</style>
<header><div class="brand">Comp Room</div><span class="breadcrumb">Editorial review</span><span id="saveState">Private review</span>
<button class="cta" id="copy">Copy notes <i data-ico="copy"></i></button></header>
<main><section class="stage">
<div class="title"><h1 id="title"></h1><span class="label" id="version"></span></div>
<div class="cover" id="cover"><div class="picture" id="picture">
<video id="movie" playsinline preload="auto"></video><div id="glass" role="button" tabindex="0" aria-label="Play or pause film"><div id="selection" hidden></div><div id="middle" data-ico="play"></div></div></div></div>
<div class="transport">
<div class="rail"><canvas id="wave"></canvas><input aria-label="Film position" type="range" min="0" step="1" id="seek"><div id="markers"></div></div>
<div class="controls"><output><span id="clock"></span><span class="duration" id="length"></span></output>
<nav><button id="prev" title="Previous frame (,)" aria-label="Previous frame" data-ico="back"></button><button id="play" aria-label="Play" title="Play or pause (space)" data-ico="play"></button><button id="next" title="Next frame (.)" aria-label="Next frame" data-ico="forward"></button></nav>
<div class="action"><button id="rate" title="Playback speed">1\xD7</button><button id="mute" aria-label="Mute" data-ico="sound"></button><button id="expand" aria-label="Full screen" data-ico="expand"></button></div></div>
</div></section>
<aside>
<div class="composer"><div class="switch"><button id="edit">Change</button><button id="keep">Keep</button><button id="film">Whole film</button></div>
<div class="stamp"><button class="time" id="pin"></button><b id="shot"></b><button id="range">Set end</button></div>
<div class="entry"><textarea id="body" maxlength="1800" placeholder="What would you change here?" aria-label="Editorial note"></textarea>
<div class="row"><button id="mark"><i data-ico="box"></i><span>Mark picture</span></button><button id="discard" hidden>Cancel</button><button id="add">Add note</button></div></div>
<p class="helper" id="help">Type or use keyboard dictation. The first word pins the moment.</p></div>
<div class="tabs"><button id="notesTab">Notes<span id="number">0</span></button><button id="wordsTab">Transcript</button></div>
<section class="scroll" id="scroll"><div id="notes"></div><div id="blank"><strong>Watch the cut</strong><p class="muted">Pause anywhere to leave a note. You can also jump straight to a scene.</p><div class="label">SCENES</div></div><div id="beats"></div><div id="words" hidden></div></section>
<footer><span role="status" id="status">Notes stay in this browser until you share.</span><button id="download">Save file \u2193</button></footer></aside></main>
<dialog id="dialog"><h2 id="msg"></h2><p>Paste the notes into your Comp Room conversation. The frame, spoken words and any marks travel with each note.</p><textarea readonly id="payload" aria-label="Notes to copy"></textarea><div class="row"><button id="select">Select all</button><button id="close" class="cta">Done</button></div></dialog>
<script type="application/json" id="cut">${embedded}</script>
<script>(${client.toString()})()</script></html>`;
}
function client() {
  const $ = (id2) => document.getElementById(id2);
  const c = JSON.parse($("cut").textContent), v = $("movie"), fps = c.fps, last = c.frames - 1, store = "comp-room-notes:" + c.hash;
  const icons = { play: "M6 3L21 12L6 21Z", pause: "M8 5V19 M16 5V19", back: "M5 5V19 M19 5L8 12L19 19Z", forward: "M19 5V19 M5 5L16 12L5 19Z", box: "M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15", expand: "M4 10V4H10 M14 4H20V10 M4 14V20H10 M14 20H20V14", copy: "M9 9H21V21H9Z M5 15H3V3H15V5", sound: "M3 9H7L12 5V19L7 15H3Z M15 8Q19 12 15 16M18 5Q25 12 18 19", off: "M3 9H7L12 5V19L7 15H3Z M16 9L22 15 M16 15L22 9" };
  function icon(el, k) {
    el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[k] + '" ' + (k === "play" ? 'fill="currentColor"' : k === "pause" ? 'stroke-width="4"' : "") + "/></svg>";
  }
  document.querySelectorAll("[data-ico]").forEach((el) => icon(el, el.dataset.ico));
  const make = (parent, tag, label, cls, click) => {
    const item = document.createElement(tag);
    item.textContent = label;
    if (cls) item.className = cls;
    if (click) item.onclick = click;
    parent.appendChild(item);
    return item;
  };
  function time(f) {
    return [Math.floor(f / (60 * fps)), Math.floor(f / fps) % 60, f % fps].map((x) => String(x).padStart(2, "0")).join(":");
  }
  const limit = (x) => Math.min(last, Math.max(0, x));
  const frame = () => limit(Math.floor(v.currentTime * fps + 1e-3));
  const at = (f) => c.beats.findLastIndex((b) => b.f <= f);
  const say = (s) => $("status").textContent = s;
  const mark = (el, bool) => el.setAttribute("aria-pressed", String(bool));
  let notes = [], id = 0, pin = null, stop = null, box = null, mode = "edit", editing = 0, drawing = false, drag = null, inspecting = null;
  let wordTab = false, hasPlayed = false;
  function save2() {
    try {
      localStorage.setItem(store, JSON.stringify({ notes, id, pin, stop, box, mode, editing, body: $("body").value }));
      $("saveState").textContent = "Saved locally";
    } catch {
      $("saveState").textContent = "Session only";
    }
  }
  try {
    const saved = JSON.parse(localStorage.getItem(store));
    if (saved && Array.isArray(saved.notes)) {
      ;
      ({ notes, id, pin, stop, box, mode, editing } = saved);
      $("body").value = saved.body;
    }
  } catch {
    $("saveState").textContent = "Session only";
  }
  $("title").textContent = c.title;
  document.title = c.title + " \xB7 Comp Room";
  $("version").textContent = c.version;
  $("seek").max = last;
  $("length").textContent = " / " + time(c.frames).slice(0, 5);
  function paint() {
    const canvas = $("wave"), g = canvas.getContext("2d"), w = canvas.width, h = canvas.height;
    g.clearRect(0, 0, w, h);
    if (pin !== null && stop !== null) {
      g.fillStyle = "#ff926823";
      g.fillRect(w * pin / c.frames, 0, w * (stop - pin) / c.frames, h);
    }
    const u = frame() / last;
    for (const [i, p] of c.peaks.entries()) {
      const step = w / c.peaks.length, px = step * i;
      g.fillStyle = px <= w * u ? "#ff9268" : "#797470";
      g.fillRect(px, h * (0.5 - 4e-3 * p), step * 0.68, Math.max(2, h * 8e-3 * p));
    }
    g.fillStyle = "#f8f4ed";
    g.fillRect(Math.min(w - 3, w * u), 0, 3, h);
  }
  function fit() {
    const b = $("cover"), scale = Math.min(b.clientWidth / c.width, b.clientHeight / c.height);
    $("picture").style.width = Math.round(scale * c.width) + "px";
    $("picture").style.height = Math.round(scale * c.height) + "px";
    $("wave").width = Math.ceil($("wave").clientWidth * 2);
    $("wave").height = Math.ceil($("wave").clientHeight * 2);
    paint();
  }
  fit();
  new ResizeObserver(fit).observe($("cover"));
  function jump(f) {
    v.pause();
    v.currentTime = (limit(f) + 0.01) / fps;
    hasPlayed = true;
    inspecting = null;
    tick();
  }
  function toggle() {
    if (drawing) return;
    if (v.paused) {
      hasPlayed = true;
      inspecting = null;
      v.play().catch(() => say("Press play to resume."));
    } else v.pause();
  }
  function showBox(b) {
    const m = $("selection");
    m.hidden = !b;
    if (!b) return;
    Object.assign(m.style, { left: b[0] * 100 + "%", top: b[1] * 100 + "%", width: (b[2] - b[0]) * 100 + "%", height: (b[3] - b[1]) * 100 + "%" });
  }
  function tick() {
    const f = frame(), p = pin ?? f;
    $("middle").hidden = hasPlayed || drawing || !!box || !!inspecting;
    $("clock").textContent = time(f);
    $("pin").textContent = mode === "film" ? "All" : time(p) + (stop === null ? "" : " \u2013 " + time(stop - 1));
    $("shot").textContent = mode === "film" ? c.title : c.beats[at(p)].label;
    $("seek").value = f;
    if (!drag) showBox(box && f >= p && f < (stop ?? p + 1) ? box : inspecting?.f === f ? inspecting.box : null);
    for (const [i, x] of c.beats.entries()) {
      $("beats").children[i].classList.toggle("here", i === at(f));
      $("words").children[i].classList.toggle("here", i === at(f));
    }
    paint();
  }
  function tab(words) {
    wordTab = words;
    mark($("notesTab"), !words);
    mark($("wordsTab"), words);
    $("notes").hidden = words;
    $("blank").hidden = words || notes.length > 0;
    $("beats").hidden = $("blank").hidden;
    $("words").hidden = !words;
    $("scroll").scrollTop = words ? $("words").children[at(frame())].offsetTop - $("words").offsetTop : 0;
  }
  for (const [i, b] of c.beats.entries()) {
    const jumpBeat = () => {
      jump(b.f);
      if (innerWidth <= 785) $("cover").scrollIntoView({ block: "center" });
    };
    const item = make($("beats"), "button", "", "", jumpBeat);
    make(item, "span", time(b.f).slice(0, 5), "time");
    make(item, "span", b.label);
    const line = make($("words"), "button", "", "line", jumpBeat);
    make(line, "span", time(b.f).slice(0, 5) + "   " + b.label, "label");
    for (const word of c.words.filter((x) => at(x.f) === i)) {
      const span2 = make(line, "span", word.w + " ");
      span2.onclick = (e) => {
        e.stopPropagation();
        jump(word.f);
        if (innerWidth <= 785) $("cover").scrollIntoView({ block: "center" });
      };
    }
  }
  function form() {
    for (const key of ["edit", "keep", "film"]) mark($(key), key === mode);
    $("body").placeholder = mode === "keep" ? "What should stay exactly as it is?" : mode === "film" ? "Any direction for the entire cut?" : "What would you change here?";
    $("mark").hidden = $("range").hidden = mode === "film";
    $("mark").lastElementChild.textContent = drawing ? "Cancel mark" : box ? "Clear mark" : "Mark picture";
    $("glass").classList.toggle("drawing", drawing);
    mark($("mark"), drawing || !!box);
    $("discard").hidden = !editing && !box && pin === null && !$("body").value && !drawing;
    $("add").textContent = editing ? "Update note" : "Add note";
    $("add").disabled = !$("body").value.trim() || drawing;
    $("range").textContent = stop === null ? "Set end" : "Clear end";
    $("help").textContent = drawing ? "Drag over the part of the picture you mean." : mode === "film" ? "This direction applies to this cut only." : pin === null ? "Type or use keyboard dictation. The first word pins the moment." : "Scrub ahead and choose Set end for a range. Click the time to return.";
    tick();
  }
  function clear() {
    pin = stop = box = inspecting = drag = null;
    editing = 0;
    mode = "edit";
    drawing = false;
    $("body").value = "";
    form();
  }
  for (const key of ["edit", "keep", "film"]) $(key).onclick = () => {
    if (key === "film") {
      pin = stop = box = drag = null;
      drawing = false;
    } else if (mode === "film" && $("body").value) pin = frame();
    mode = key;
    form();
    save2();
  };
  $("body").onfocus = () => v.pause();
  $("body").oninput = () => {
    if (pin === null && mode !== "film") pin = frame();
    form();
    save2();
  };
  $("pin").onclick = () => jump(pin ?? frame());
  $("range").onclick = () => {
    v.pause();
    if (stop !== null) stop = null;
    else if (pin === null) {
      pin = frame();
      say("Start pinned. Move ahead, then set the end.");
    } else if (frame() < pin) {
      say("Choose an end after the start.");
      return;
    } else stop = frame() + 1;
    form();
    save2();
  };
  $("mark").onclick = () => {
    v.pause();
    if (box || drawing) {
      box = null;
      drawing = false;
    } else {
      pin ??= frame();
      jump(pin);
      drawing = true;
    }
    form();
    save2();
  };
  const glass = $("glass");
  function xy(e) {
    const r = glass.getBoundingClientRect(), frac = (x) => Math.max(0, Math.min(1, Math.round(x * 1e4) / 1e4));
    return [frac((e.clientX - r.left) / r.width), frac((e.clientY - r.top) / r.height)];
  }
  glass.onpointerdown = (e) => {
    if (!drawing) return;
    if (pin !== null && frame() !== pin) jump(pin);
    e.preventDefault();
    glass.setPointerCapture(e.pointerId);
    drag = xy(e);
  };
  function area(e) {
    const [x, y] = xy(e), [a, b] = drag;
    return [Math.min(x, a), Math.min(y, b), Math.max(x, a), Math.max(y, b)];
  }
  glass.onpointermove = (e) => {
    if (drag) showBox(area(e));
  };
  glass.onpointercancel = () => {
    drag = null;
    showBox(null);
  };
  glass.onpointerup = (e) => {
    if (!drawing) {
      toggle();
      return;
    }
    if (!drag) return;
    const b = area(e);
    drag = null;
    if (b[2] - b[0] < 0.01 || b[3] - b[1] < 0.01) {
      showBox(null);
      return;
    }
    box = b;
    drawing = false;
    form();
    save2();
    $("body").focus({ preventScroll: true });
  };
  glass.onkeydown = (e) => {
    if (e.key === "Enter") toggle();
  };
  function inspect2(n) {
    jump(n.f);
    inspecting = n;
    tick();
    if (innerWidth <= 785) $("cover").scrollIntoView({ block: "center" });
  }
  function list() {
    $("number").textContent = notes.length;
    $("copy").disabled = $("download").disabled = !notes.length;
    $("notes").replaceChildren();
    $("markers").replaceChildren();
    for (const n of notes) {
      const el = make($("notes"), "div", "", "note"), top = make(el, "div", "", "row");
      const label = n.mode === "film" ? "Whole film" : time(n.f) + (n.end > n.f + 1 ? " \u2013 " + time(n.end - 1) : "");
      if (n.mode !== "film") {
        const dot = make($("markers"), "button", "", "", () => inspect2(n));
        dot.title = label + " \xB7 " + n.body;
        dot.style.left = n.f / last * 100 + "%";
        dot.setAttribute("aria-label", "Note " + n.id + " at " + label);
      }
      make(top, "button", label, "time", () => inspect2(n));
      make(top, "span", (n.box ? "MARKED   " : "") + (n.mode === "keep" ? "KEEP" : "NOTE") + "  " + n.id, "label");
      make(el, "p", n.body);
      const bar = make(el, "div", "", "actions");
      make(bar, "span", n.mode === "film" ? "" : c.beats[at(n.f)].label);
      make(bar, "button", "Edit", "", () => {
        if (editing || $("body").value.trim()) {
          say("Finish the current note first.");
          return;
        }
        editing = n.id;
        pin = n.mode === "film" ? null : n.f;
        stop = n.mode === "film" || n.end === n.f + 1 ? null : n.end;
        box = n.box;
        mode = n.mode;
        drawing = false;
        $("body").value = n.body;
        inspect2(n);
        form();
        save2();
        $("body").focus();
      });
      const del = make(bar, "button", "Delete", "", () => {
        if (del.textContent === "Delete") {
          del.textContent = "Confirm";
          setTimeout(() => del.textContent = "Delete", 3500);
          return;
        }
        notes = notes.filter((x) => x !== n);
        if (editing === n.id) clear();
        inspecting = null;
        list();
        save2();
        tick();
      });
    }
    tab(wordTab);
  }
  $("discard").onclick = () => {
    clear();
    save2();
    say("Draft cleared.");
  };
  $("add").onclick = () => {
    if (!$("body").value.trim() || drawing) return;
    if (!editing && notes.length >= 120) {
      say("Save this batch first.");
      return;
    }
    const f = mode === "film" ? 0 : pin ?? frame();
    const n = { id: editing || ++id, f, end: mode === "film" ? c.frames : stop ?? f + 1, box, mode, body: $("body").value.trim() };
    notes = notes.filter((x) => x.id !== n.id).concat(n).sort((a, b) => a.f - b.f || a.id - b.id);
    clear();
    wordTab = false;
    list();
    save2();
    const item = $("notes").children[notes.indexOf(n)];
    $("scroll").scrollTop = item.offsetTop - $("notes").offsetTop;
    say("Copy notes when ready, then paste in chat.");
  };
  $("notesTab").onclick = () => tab(false);
  $("wordsTab").onclick = () => tab(true);
  function packet() {
    if (editing || $("body").value.trim()) {
      say("Finish the current note first.");
      $("body").focus();
      return;
    }
    return JSON.stringify({ cut: c.hash, notes: notes.map((n) => {
      const i = c.words.findLastIndex((w) => w.f <= n.f);
      return { ...n, at: time(n.f), scene: c.beats[at(n.f)].label, words: c.words.slice(Math.max(0, i - 4), i + 6).map((w) => w.w).join(" ") };
    }) }, null, 2);
  }
  $("copy").onclick = async () => {
    const s = packet();
    if (!s) return;
    $("payload").value = s;
    let copied = false;
    try {
      await navigator.clipboard.writeText(s);
      copied = true;
    } catch {
    }
    $("msg").textContent = copied ? "Notes copied" : "Copy the selected notes";
    $("dialog").showModal();
    if (!copied) $("payload").select();
  };
  $("select").onclick = () => $("payload").select();
  $("close").onclick = () => $("dialog").close();
  $("download").onclick = () => {
    const s = packet();
    if (!s) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([s], { type: "application/json" }));
    a.download = "comp-room-" + c.hash.slice(0, 10) + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
  };
  $("seek").oninput = () => jump(Number($("seek").value));
  $("play").onclick = toggle;
  $("prev").onclick = () => jump(frame() - 1);
  $("next").onclick = () => jump(frame() + 1);
  $("mute").onclick = () => {
    v.muted = !v.muted;
    icon($("mute"), v.muted ? "off" : "sound");
    $("mute").ariaLabel = v.muted ? "Unmute" : "Mute";
  };
  $("rate").onclick = () => {
    v.playbackRate = { 1: 0.5, 0.5: 0.75, 0.75: 1 }[v.playbackRate] || 1;
    $("rate").textContent = v.playbackRate + "\xD7";
  };
  $("expand").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if ($("cover").requestFullscreen) await $("cover").requestFullscreen();
      else v.webkitEnterFullscreen();
    } catch {
      say("Full screen unavailable.");
    }
  };
  document.onkeydown = (e) => {
    if ($("dialog").open) return;
    if (e.target.tagName === "TEXTAREA") {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) $("add").click();
      return;
    }
    if (e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.key === " " && e.target.tagName !== "BUTTON") {
      e.preventDefault();
      toggle();
    }
    if (e.key === "," || e.key === ".") jump(frame() + (e.key === "." ? 1 : -1));
    if (e.key.toLowerCase() === "n") {
      v.pause();
      e.preventDefault();
      $("body").focus();
    }
  };
  v.onloadedmetadata = () => {
    if (pin !== null) jump(pin);
    tick();
  };
  v.onpause = () => {
    icon($("play"), "play");
    $("play").ariaLabel = "Play";
    tick();
  };
  v.onplay = () => {
    icon($("play"), "pause");
    $("play").ariaLabel = "Pause";
    tick();
  };
  v.onseeked = tick;
  v.ontimeupdate = tick;
  v.onerror = () => say("Cannot open the film. Keep cut.mp4 beside this page.");
  v.src = "cut.mp4";
  list();
  form();
}
var init_note_page = __esm({
  "../studio/note-page.mjs"() {
  }
});

// ../studio/note-versions.mjs
function versionPage(c, plan, result) {
  const data = {
    title: c.title,
    version: plan.version,
    frames: c.frames,
    fps: c.fps,
    width: c.width,
    height: c.height,
    plan: plan.hash,
    result: result.hash,
    pending: plan.pending.length,
    changes: plan.changes
  };
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self' file:; base-uri 'none'; form-action 'none'">
<title>Comp Room \xB7 Review changes</title>
<style>
:root{color-scheme:dark;--text:#f2ede5;--quiet:#b6aea7;--line:#ffffff23;--accent:#ff9467}
*{box-sizing:border-box}
body{margin:0;background:radial-gradient(ellipse at 27% 50%,#2d231f,transparent 49%),#121212;min-height:100svh;color:var(--text);font:15px -apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif}
header,footer,.switch,.choice,.foot,.keys,nav,.pair{display:flex;align-items:center;gap:8px}
header,footer,.pair{justify-content:space-between}
header{padding:0 4%;height:68px;border-bottom:1px solid var(--line)}
.brand{font-size:18px;font-weight:650;letter-spacing:-.5px}.brand:before{content:'';display:inline-block;background:radial-gradient(circle,var(--accent) 41%,transparent 47%);border:1px solid var(--accent);outline:1px dotted var(--accent);outline-offset:3px;width:18px;height:18px;border-radius:50%;margin:0 13px -2px 4px}
button,textarea,a{color:inherit;font:inherit}button,a{font-size:14px;cursor:pointer;background:none;border:0;border-radius:8px;padding:10px 12px;text-decoration:none}
button:hover,a:hover{background:#ffffff12}button:focus-visible,a:focus-visible{outline:2px solid var(--accent)}a{color:var(--quiet)}
main{display:grid;grid-template-columns:minmax(308px,1fr) minmax(334px,455px);gap:clamp(40px,7vw,113px);max-width:1140px;padding:25px 32px;margin:auto;align-items:center;min-height:calc(100dvh - 68px)}
section{width:100%;max-width:var(--size);justify-self:end}
video{display:block;width:100%;aspect-ratio:var(--ratio);border-radius:12px;background:black;box-shadow:0 14px 74px #0007}
.keys{justify-content:center;margin-top:12px}.keys button,output,time,small,.flag{font:12px ui-monospace,Menlo,monospace}.keys button{padding:7px 9px;background:#ffffff0a}.keys output{margin:0 6px}
.flag{color:var(--accent);letter-spacing:.095em;text-transform:uppercase}small,time{color:var(--quiet)}
h1{font-size:clamp(32px,4vw,54px);letter-spacing:-.05em;font-weight:580;margin:11px 0 21px}h2{font-size:23px;font-weight:570;letter-spacing:-.7px;line-height:1.15;margin:11px 0}
p{line-height:1.45;color:#cac2bb;margin:7px 0 15px;overflow-wrap:anywhere}
.switch{padding:4px;background:#1c1b1b;border:1px solid var(--line);border-radius:11px;margin-bottom:10px}
.switch button,.choice button{flex:1;padding:11px 7px;font-weight:580}
button[aria-pressed=true]{background:var(--text);color:#1b1615}
#entry{margin-top:25px}
#cues{margin:18px 0}.cue{border-top:1px solid var(--line);border-radius:0;text-align:left;width:100%;padding:12px 0;display:grid;grid-template-columns:62px 1fr 20px;align-items:center}
.cue:last-child{border-bottom:1px solid var(--line)}.cue span{font-size:15px}.cue em{font-style:normal;color:var(--accent)}.cue[aria-current=true] time{color:var(--accent)}
.choice{margin-top:18px}.choice button{border:1px solid var(--line)}
.choice button[aria-pressed=true]{background:#562d20;border-color:#ff9669;color:#ffd3bc}
textarea{width:100%;resize:vertical;background:#ffffff08;border-radius:8px;border:1px solid var(--line);padding:12px;margin-top:9px}
footer{margin-top:14px;flex-wrap:wrap}footer a{padding-left:0}
#share{color:var(--accent);font-weight:550;padding-right:0}
#status{font-size:13px;color:var(--quiet);min-height:18px}
dialog{width:min(90vw,425px);border-radius:18px;background:#232323;border:1px solid var(--line);padding:25px}dialog::backdrop{background:#000a}
[hidden]{display:none!important}#nav button{padding:4px 10px}
@media(max-width:790px){main{display:flex;flex-direction:column;padding:14px 15px;min-height:0;gap:15px}section{width:min(100%,var(--mobile))}header{height:54px;gap:0}header a{font-size:12px;padding:6px}.brand{font-size:15px}.brand:before{margin-right:9px;width:15px;height:15px}article{width:min(100%,480px);display:flex;flex-direction:column}.switch{order:-2}#tip{order:-1;margin-bottom:15px;font-size:11px;text-align:center}.keys{gap:6px;margin-top:8px}.keys button{padding:6px}h1{font-size:31px;margin:7px 0}#entry{margin-top:13px}#nav{display:flex}.cue span{font-size:14px}}
</style>
<header><div class="brand">Comp Room</div><nav><a href="index.html">Leave notes</a><a href="cut.mp4">MP4 \u2197</a></nav></header>
<main><section><video id="player" controls playsinline preload="auto"></video>
<div class="keys"><button id="prev">\u22121 f</button><button id="next">+1 f</button><output id="pos"></output><button id="rate">1\xD7</button><button id="replay">Replay</button></div></section>
<article><div class="flag" id="version"></div><h1 id="title"></h1>
<div class="switch"><button id="original">Original</button><button id="revision">Revised</button></div>
<small id="tip">Switch on the same word with V or the buttons above.</small>
<div id="entry"><div class="pair"><small id="counter"></small><div id="nav"><button id="back">\u2190</button><button id="forth">\u2192</button></div></div>
<h2 id="title2"></h2><p id="detail"></p><div id="cues"></div>
<div class="choice"><button id="keep">Keep</button><button id="refine">Refine</button><button id="undo">Undo</button></div>
<textarea hidden rows="3" maxlength="1800" id="body" placeholder="What should change?" aria-label="Refinement"></textarea></div>
<footer><a href="index.html">Add a new note \u2197</a><button id="share">Copy decisions</button></footer>
<div id="status" role="status"></div></article></main>
<dialog id="shareBox"><h2 id="copyState"></h2><p>Paste these decisions into the conversation to apply them on a fresh version. Both cuts stay available.</p><textarea id="payload" rows="6" readonly></textarea><button id="close">Done</button></dialog>
<script id="data" type="application/json">${JSON.stringify(data).replaceAll("<", "\\u003c")}</script><script>(${versions.toString()})()</script></html>`;
}
function versions() {
  const $ = (id) => document.getElementById(id), d = JSON.parse($("data").textContent), v = $("player");
  const key = "decision:" + d.result, rate = d.fps, max = d.frames - 1;
  const stamp = (f) => [Math.floor(f / 60 / rate), Math.floor(f / rate) % 60, f % rate].map((x) => String(x).padStart(2, "0")).join(":");
  const set = (el, on) => el.setAttribute("aria-pressed", String(on));
  const say = (s) => $("status").textContent = s;
  const css = document.documentElement.style;
  css.setProperty("--ratio", d.width + "/" + d.height);
  css.setProperty("--size", "max(306px,calc((100dvh - 165px)*" + d.width / d.height + "))");
  css.setProperty("--mobile", "max(242px,calc((100svh - 301px)*" + d.width / d.height + "))");
  $("title").textContent = d.title;
  $("version").textContent = d.version;
  let selected = true, pending = false, t = 0, running = false, speed = 1, index = 0, token = 0, picks = {};
  try {
    picks = JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
  }
  function play() {
    v.play().catch((e) => {
      if (e.name !== "AbortError") say("Press play to continue.");
    });
  }
  function tick() {
    const f = Math.min(max, Math.floor((pending ? t : v.currentTime) * rate + 1e-3));
    $("pos").textContent = stamp(f);
    const cue = [...$("cues").children];
    cue.forEach((button, i) => button.setAttribute("aria-current", String(f >= button.frame && (!cue[i + 1] || f < cue[i + 1].frame))));
  }
  function seek(time, start) {
    t = Math.max(0, Math.min(time, (max + 0.01) / rate));
    running = start;
    if (!pending) {
      v.pause();
      v.currentTime = t;
      if (start) play();
    }
    tick();
  }
  function swap(revised) {
    if (!pending) {
      t = v.currentTime;
      running = !v.paused && !v.ended;
    }
    v.pause();
    selected = revised;
    pending = true;
    const n = ++token;
    set($("revision"), selected);
    set($("original"), !selected);
    v.onloadedmetadata = () => {
      if (n !== token) return;
      pending = false;
      v.playbackRate = speed;
      seek(t, running);
    };
    v.src = selected ? "cut.mp4" : "before.mp4";
    v.load();
    tick();
  }
  function jump(f) {
    seek(f / rate, true);
    if (innerWidth <= 790) window.scrollTo(0, 0);
  }
  function update() {
    const { id } = d.changes[index], p = picks[id];
    for (const a of ["keep", "refine", "undo"]) set($(a), p?.action === a);
    $("body").hidden = p?.action !== "refine";
    $("body").value = p?.body || "";
  }
  function show(i) {
    index = (i + d.changes.length) % d.changes.length;
    const n = d.changes[index];
    $("counter").textContent = "CHANGE " + (index + 1) + " / " + d.changes.length + (d.pending ? "   \xB7   " + d.pending + " OPEN" : "");
    $("nav").hidden = d.changes.length < 2;
    $("title2").textContent = n.label;
    $("detail").textContent = n.detail;
    $("cues").replaceChildren();
    const stops = n.cues?.length ? n.cues : n.moves.map((m, k) => ({ f: m.start, label: "Change " + (k + 1) }));
    for (const { f, label } of stops) {
      const button = document.createElement("button");
      button.className = "cue";
      button.frame = f;
      for (const [tag, s] of [["time", stamp(f).slice(0, 5)], ["span", label], ["em", "\u25B7"]]) {
        const el = document.createElement(tag);
        el.textContent = s;
        button.appendChild(el);
      }
      button.onclick = () => jump(Math.max(0, f - Math.round(rate * 1.25)));
      $("cues").appendChild(button);
    }
    update();
    tick();
  }
  function save2() {
    try {
      localStorage.setItem(key, JSON.stringify(picks));
      say("Saved here. Copy decisions to send them back.");
    } catch {
      say("Session only. Copy decisions to keep them.");
    }
  }
  for (const a of ["keep", "refine", "undo"]) $(a).onclick = () => {
    const id = d.changes[index].id;
    if (picks[id]?.action === a) delete picks[id];
    else picks[id] = { id, action: a, body: picks[id]?.body ?? "" };
    update();
    save2();
    if (a === "refine" && !$("body").hidden) $("body").focus();
  };
  $("body").oninput = () => {
    picks[d.changes[index].id].body = $("body").value;
    save2();
  };
  $("share").onclick = async () => {
    let choices = [];
    for (const [i, n] of d.changes.entries()) {
      const p = picks[n.id];
      if (!p || p.action === "refine" && !p.body.trim()) {
        show(i);
        say("Choose Keep, Refine with a note, or Undo for this change.");
        return;
      }
      choices.push({ id: n.id, action: p.action, ...p.action === "refine" ? { body: p.body } : {} });
    }
    const s = JSON.stringify({ plan: d.plan, picks: choices }, null, 2);
    $("payload").value = s;
    try {
      await navigator.clipboard.writeText(s);
      $("copyState").textContent = "Decisions copied";
    } catch {
      $("copyState").textContent = "Copy these decisions";
    }
    $("shareBox").showModal();
    $("payload").select();
  };
  $("close").onclick = () => $("shareBox").close();
  $("back").onclick = () => show(index - 1);
  $("forth").onclick = () => show(index + 1);
  $("original").onclick = () => {
    if (selected) swap(false);
  };
  $("revision").onclick = () => {
    if (!selected) swap(true);
  };
  $("prev").onclick = () => seek((Math.floor(v.currentTime * rate + 1e-3) - 0.99) / rate, false);
  $("next").onclick = () => seek((Math.floor(v.currentTime * rate + 1e-3) + 1.01) / rate, false);
  $("replay").onclick = () => seek(0, true);
  $("rate").onclick = () => {
    speed = speed === 1 ? 0.5 : 1;
    v.playbackRate = speed;
    $("rate").textContent = speed + "\xD7";
  };
  document.onkeydown = (e) => {
    if (e.target.tagName === "TEXTAREA" || e.metaKey || e.altKey || e.ctrlKey || $("shareBox").open) return;
    if (e.key.toLowerCase() === "v") swap(!selected);
    if (e.key === "," || e.key === ".") $(e.key === "," ? "prev" : "next").click();
  };
  v.ontimeupdate = tick;
  v.onseeked = tick;
  v.onerror = () => say("Keep both movies beside the comparison.");
  show(0);
  swap(true);
}
var init_note_versions = __esm({
  "../studio/note-versions.mjs"() {
  }
});

// ../studio/note-render.mjs
var note_render_exports = {};
__export(note_render_exports, {
  choosePlan: () => choosePlan,
  notePlan: () => notePlan,
  runNotes: () => runNotes
});
import { join as join2, dirname, resolve as resolve4 } from "node:path";
import { execFileSync as execFileSync4 } from "node:child_process";
import { lstatSync as lstatSync3, copyFileSync, constants, chmodSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
function blocked(move, n, c) {
  if (!overlap(move.start, move.end, n.f, n.end)) return false;
  if (!n.box) return true;
  const d = normalize(move.rect, c);
  return overlap(d[0], d[2], n.box[0], n.box[2]) && overlap(d[1], d[3], n.box[1], n.box[3]);
}
function notePlan(c, d, request) {
  verify(d, "directions");
  need8(isDeepStrictEqual(bindNotes(c, d), d), "Return to the reviewed notes");
  const changes = request.changes;
  need8(text(request.version, 64) && Array.isArray(changes) && changes.length > 0 && changes.length <= 32, "Name the revision and specify its changes");
  const used = /* @__PURE__ */ new Set(), spans = [], locks = d.notes.filter((n) => n.mode === "keep");
  const result = changes.map((change) => {
    const { id, label, detail, moves } = change;
    const note = d.notes.find((n) => n.id === id);
    need8(note && note.mode !== "keep" && !used.has(id), "Unknown, protected or duplicate note");
    used.add(id);
    need8(!change.question && text(label) && text(detail, 1200) && Array.isArray(moves) && moves.length, "Clarify this note before rendering");
    const layers = moves.map((m) => {
      const { start, end, rect } = m;
      need8(int2(start) && int2(end) && start < end && end <= c.frames, "Change exceeds the original time available");
      need8(Array.isArray(rect) && rect.length === 4 && rect.every((n) => int2(n) && !(n % 2)) && rect[2] > 0 && rect[3] > 0 && rect[0] + rect[2] <= c.width && rect[1] + rect[3] <= c.height, "Use an even pixel rectangle within the picture");
      const part = { start, end, rect };
      if (m.plate !== void 0) {
        need8(typeof m.plate === "string" && /^[a-f0-9]{64}$/.test(m.plate) && m.from === void 0 && m.count === void 0, "Supply a single plate digest");
        part.plate = m.plate;
      } else {
        need8(int2(m.from) && int2(m.count) && m.count > 0 && m.count <= end - start && m.from + m.count <= c.frames, "Unknown source or insufficient handles");
        part.from = m.from;
        part.count = m.count;
      }
      need8(!locks.some((n) => blocked(part, n, c)), "Protected moment. Resolve the conflict with the editor.");
      need8(!spans.some((s) => touches(s, part)), "Overlapping changes. Clarify the affected region first.");
      spans.push(part);
      return part;
    });
    need8(note.mode === "film" || layers.some((p) => blocked(p, note, c)), "Change misses the marked moment");
    const cues2 = change.cues ?? [];
    need8(Array.isArray(cues2) && cues2.length <= 90 && cues2.every((k, i) => text(k.label) && int2(k.f) && layers.some((m) => m.start <= k.f && k.f < m.end) && (!i || k.f > cues2[i - 1].f)), "Check change cue frames");
    return { id, label, detail, moves: layers, cues: cues2.map(({ f, label: label2 }) => ({ f, label: label2 })) };
  });
  need8(spans.length <= 32, "Break this pass into smaller reviews");
  return seal({
    schema: 1,
    kind: "note-plan",
    cut: c.hash,
    directions: d,
    version: request.version,
    changes: result,
    pending: d.notes.filter((n) => !used.has(n.id) && n.mode !== "keep").map((n) => n.id)
  });
}
function plate2(dir, m, c) {
  const root = join2(dir, "media");
  need8(lstatSync3(root).isDirectory(), "Missing plate folder");
  const p = join2(root, m.plate + ".mp4");
  need8(movie(p) === m.plate, "Changed picture plate");
  const tracks = JSON.parse(execFileSync4("ffprobe", ["-v", "error", "-protocol_whitelist", "file", "-show_streams", "-of", "json", "-i", p])).streams;
  const s = tracks[0];
  need8(tracks.length === 1 && s.codec_name === "h264" && s.pix_fmt === "yuv420p" && s.width === m.rect[2] && s.height === m.rect[3] && s.avg_frame_rate === c.fps + "/1" && s.r_frame_rate === s.avg_frame_rate && +s.nb_frames === m.end - m.start, "Plate does not match the intended region and cadence");
  return p;
}
function perFrame(file, mask) {
  return ff([...input2(file), "-map", "0:v:0", "-vf", mask, "-fps_mode", "passthrough", "-f", "framemd5", "pipe:1"]).toString().split("\n").filter((x) => /^\d/.test(x)).map((x) => x.split(",").at(-1).trim());
}
function render(root, dir, c, plan, out) {
  const start = Date.now();
  verify(plan, "note-plan");
  need8(isDeepStrictEqual(plan, notePlan(c, plan.directions, plan)), "Plan no longer matches the cut");
  const moves = plan.changes.flatMap((n) => n.moves);
  const base = resolve4(root, "cut.mp4");
  const args = ["-filter_complex_threads", "2", ...input2(base)];
  const chain = ["[0:v]settb=1/" + c.fps + ",setpts=N[base0]"];
  const masks = [];
  const assets = [];
  moves.forEach((m, i) => {
    const [x, y, w, h] = m.rect;
    const n = i + 1;
    const p = m.plate ? plate2(dir, m, c) : base;
    if (m.plate) assets.push([p, m.plate]);
    if (!m.plate) args.push("-ss", (m.from / c.fps).toFixed(8));
    args.push(...input2(p));
    const length = m.end - m.start;
    const extract = m.plate ? "" : ",crop=" + [w, h, x, y].join(":") + ",tpad=stop_mode=clone:stop=" + (length - m.count);
    chain.push("[" + n + ":v]trim=end_frame=" + (m.count ?? length) + extract + ",settb=1/" + c.fps + ",setpts=N+" + m.start + "[p" + i + "]");
    const when = ":enable='between(n," + m.start + "," + (m.end - 1) + ")'";
    chain.push("[base" + i + "][p" + i + "]overlay=x=" + x + ":y=" + y + ":eof_action=pass" + when + "[base" + n + "]");
    masks.push("drawbox=x=" + x + ":y=" + y + ":w=" + w + ":h=" + h + ":color=black:t=fill" + when);
  });
  const mask = masks.join(",");
  chain.push("[base" + moves.length + "]split=2[master][audit]", "[audit]" + mask + "[protected]");
  folder(out);
  const before = join2(out, "before.mp4"), after = join2(out, "cut.mp4");
  copyFileSync(base, before, constants.COPYFILE_EXCL | constants.COPYFILE_FICLONE);
  chmodSync(before, 384);
  if (assets.length) {
    const media = join2(out, "media");
    folder(media);
    for (const [digest2, path] of new Map(assets.map(([p, h]) => [h, p]))) {
      const platePath = join2(media, digest2 + ".mp4");
      copyFileSync(path, platePath, constants.COPYFILE_EXCL | constants.COPYFILE_FICLONE);
      chmodSync(platePath, 384);
      need8(movie(platePath) === digest2, "Changed during copy");
    }
  }
  save(join2(out, "plan.json"), plan);
  const hashes = ff([
    ...args,
    "-filter_complex",
    chain.join(";"),
    "-map",
    "[master]",
    "-map",
    "0:a:0",
    "-c:v",
    "libx264",
    "-crf",
    "13",
    "-preset",
    "veryfast",
    "-threads:v",
    "3",
    "-g",
    String(c.fps * 2),
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "copy",
    "-movflags",
    "+faststart",
    "-movie_timescale",
    "48000",
    after,
    "-map",
    "[protected]",
    "-fps_mode",
    "passthrough",
    "-f",
    "framemd5",
    "pipe:1"
  ]).toString().split("\n").filter((x) => /^\d/.test(x)).map((x) => x.split(",").at(-1).trim());
  chmodSync(after, 384);
  const size = probe2(after, c);
  need8(size.width === c.width && size.height === c.height, "Changed output size");
  need8(movie(before) === c.movie && movie(base) === c.movie && assets.every(([p, h]) => movie(p) === h), "Source changed during render");
  need8(hashes.length === c.frames && isDeepStrictEqual(hashes, perFrame(before, mask)), "Protected master changed");
  const audio = sound(before);
  need8(sound(after) === audio, "Audio changed");
  const cut = { ...c, version: plan.version, movie: movie(after) };
  delete cut.hash;
  const now = seal(cut);
  const record = seal({
    schema: 1,
    kind: "note-result",
    plan: plan.hash,
    parent: c.hash,
    child: now.hash,
    movie: now.movie,
    protectedFrames: hashes.length,
    protected: sha(hashes.join("")),
    audio,
    ms: Date.now() - start
  });
  save(join2(out, "cut.json"), now);
  save(join2(out, "index.html"), notePage(now));
  save(join2(out, "compare.html"), versionPage(c, plan, record));
  save(join2(out, "result.json"), record);
  return record.hash;
}
function choosePlan(c, plan, choices) {
  verify(plan, "note-plan");
  need8(plan.cut === c.hash && choices?.plan === plan.hash && Array.isArray(choices.picks) && choices.picks.length === plan.changes.length, "Wrong revision or missing choices");
  const keep = [], refine = [];
  for (const change of plan.changes) {
    const pick = choices.picks.find((p) => p.id === change.id);
    need8(pick && ["keep", "undo", "refine"].includes(pick.action), "Decide each note separately");
    if (pick.action === "keep") keep.push(change);
    if (pick.action === "refine") {
      need8(text(pick.body, 1800), "Describe the refinement");
      refine.push({ id: pick.id, body: pick.body });
    }
  }
  const selection = keep.length ? notePlan(c, plan.directions, { version: plan.version, changes: keep }) : null;
  return { selection, refine, restore: !keep.length };
}
function runNotes(op, a) {
  const [root, path, file, output] = a, c = openCut(root);
  if (op === "plan" && a.length === 4) {
    const plan = notePlan(c, json(path), json(file));
    save(output, plan);
    return plan.hash;
  }
  if (op === "render" && a.length === 3) return render(root, dirname(resolve4(path)), c, json(path), file);
  if (op === "choose" && a.length === 4) {
    const result = choosePlan(c, json(path), json(file));
    save(output, result.selection ?? { restore: c.hash });
    return JSON.stringify({ restore: result.restore, refine: result.refine });
  }
  throw Error("Check notes arguments");
}
var overlap, touches, normalize, ff, input2, sound;
var init_note_render = __esm({
  "../studio/note-render.mjs"() {
    init_spot();
    init_notebook();
    init_note_page();
    init_note_versions();
    overlap = (a, b, x, y) => a < y && b > x;
    touches = (s, r) => overlap(s.start, s.end, r.start, r.end) && [0, 1].every((i) => overlap(s.rect[i], s.rect[i] + s.rect[i + 2], r.rect[i], r.rect[i] + r.rect[i + 2]));
    normalize = (rect, c) => [rect[0] / c.width, rect[1] / c.height, (rect[0] + rect[2]) / c.width, (rect[1] + rect[3]) / c.height];
    ff = (args) => execFileSync4("ffmpeg", ["-v", "error", "-nostdin", "-xerror", "-n", ...args], { maxBuffer: 128e6 });
    input2 = (p) => ["-threads", "2", "-protocol_whitelist", "file", "-i", p];
    sound = (p) => sha(ff([...input2(p), "-map", "0:a:0", "-c", "copy", "-f", "adts", "pipe:1"]));
  }
});

// ../studio/notebook.mjs
import { readFileSync as readFileSync2, writeFileSync, lstatSync as lstatSync4, mkdirSync, copyFileSync as copyFileSync2, chmodSync as chmodSync2, constants as constants2 } from "node:fs";
import { join as join3 } from "node:path";
import { execFileSync as execFileSync5 } from "node:child_process";
function regular(p, size) {
  const s = lstatSync4(p);
  need8(s.isFile() && s.size > 0 && s.size <= size, "Expected a bounded local file");
}
function json(p) {
  regular(p, 4e6);
  return JSON.parse(readFileSync2(p, "utf8"));
}
function movie(p) {
  regular(p, 1e9);
  return sha(readFileSync2(p));
}
function folder(p) {
  mkdirSync(p, { mode: 448 });
}
function checkMap(m) {
  need8(m && text(m.title) && text(m.version, 64) && int2(m.frames) && m.frames > 0 && m.frames <= 3e4 && int2(m.fps) && m.fps >= 1 && m.fps <= 60 && Array.isArray(m.beats) && m.beats.length > 0 && m.beats.length <= 600 && Array.isArray(m.words) && m.words.length <= 2e4, "Describe the film, integer frame rate, beats and transcript");
  for (const [i, b] of m.beats.entries())
    need8(text(b.label) && int2(b.f) && b.f < m.frames && (i ? b.f > m.beats[i - 1].f : b.f === 0), "Check beat labels and increasing start frames");
  for (const [i, w] of m.words.entries())
    need8(text(w.w) && int2(w.f) && w.f < m.frames && (!i || w.f >= m.words[i - 1].f), "Check word order and frames");
  return m;
}
function probe2(file, m) {
  const list = JSON.parse(execFileSync5("ffprobe", ["-v", "error", "-protocol_whitelist", "file", "-show_streams", "-of", "json", "-i", file])).streams;
  const v = list.find((x) => x.codec_type === "video"), a = list.find((x) => x.codec_type === "audio");
  need8(list.length === 2 && a?.codec_name === "aac" && v?.codec_name === "h264" && v.pix_fmt === "yuv420p" && v.avg_frame_rate === m.fps + "/1" && v.r_frame_rate === v.avg_frame_rate && Number(v.nb_frames) === m.frames && v.width * v.height <= 4096 * 2160 && Math.abs(Number(v.start_time)) < 1e-3 && Math.abs(Number(a.start_time)) < 1e-3 && Math.abs(Number(a.duration) - m.frames / m.fps) < 0.051, "Use a matching constant-rate H.264 and AAC review MP4 starting at zero");
  return { width: v.width, height: v.height };
}
function openCut(dir) {
  need8(lstatSync4(dir).isDirectory(), "Expected a review folder");
  const cut = json(join3(dir, "cut.json"));
  verify(cut, "notebook");
  checkMap(cut);
  need8(movie(join3(dir, "cut.mp4")) === cut.movie, "Stale movie. Open the bound cut.");
  return cut;
}
function waveform(file) {
  const pcm = execFileSync5("ffmpeg", ["-nostdin", "-v", "error", "-protocol_whitelist", "file", "-i", file, "-vn", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], { maxBuffer: 64e6 });
  return Array.from({ length: 220 }, (_, i) => {
    let top = 0;
    for (let j = Math.floor(i * pcm.length / 440); j < Math.floor((i + 1) * pcm.length / 440); j++) top = Math.max(top, Math.abs(pcm.readInt16LE(j * 2)));
    return Math.round(100 * Math.sqrt(top / 32768));
  });
}
function createRoom(file, m, dir) {
  checkMap(m);
  const digest2 = movie(file);
  folder(dir);
  const path = join3(dir, "cut.mp4");
  copyFileSync2(file, path, constants2.COPYFILE_EXCL | constants2.COPYFILE_FICLONE);
  chmodSync2(path, 384);
  need8(movie(path) === digest2, "Source changed during copy");
  const cut = seal({
    schema: 1,
    kind: "notebook",
    title: m.title,
    version: m.version,
    frames: m.frames,
    fps: m.fps,
    beats: m.beats.map(({ f, label }) => ({ f, label })),
    words: m.words.map(({ w, f }) => ({ w, f })),
    ...probe2(path, m),
    movie: digest2,
    peaks: waveform(path)
  });
  save(join3(dir, "cut.json"), cut);
  save(join3(dir, "index.html"), notePage(cut));
  return cut.hash;
}
function bindNotes(cut, packet) {
  verify(cut, "notebook");
  need8(packet?.cut === cut.hash, "Stale notes. Return to the reviewed cut.");
  need8(Array.isArray(packet.notes) && packet.notes.length > 0 && packet.notes.length <= 120, "Supply 1\u2013120 notes");
  const ids = /* @__PURE__ */ new Set();
  const notes = packet.notes.map((n) => {
    const { id, f, end, box, body, mode } = n;
    need8(int2(id) && id > 0 && !ids.has(id) && text(body, 1800) && ["edit", "keep", "film"].includes(mode), "Check note IDs, text and type");
    ids.add(id);
    need8(int2(f) && int2(end) && f < end && end <= cut.frames, "Invalid note range");
    need8(box === null || Array.isArray(box) && box.length === 4 && box.every((x) => Number.isFinite(x) && x >= 0 && x <= 1) && box[0] < box[2] && box[1] < box[3] && mode !== "film", "Invalid picture mark");
    const beat = cut.beats.findLastIndex((x) => x.f <= f);
    const word = cut.words.findLastIndex((x) => x.f <= f);
    const phrase = cut.words.slice(Math.max(0, word - 4), word + 6).map((x) => x.w).join(" ");
    return { id, f, end, box, body, mode, beat: cut.beats[beat].label, word, phrase };
  });
  return seal({ schema: 1, kind: "directions", cut: cut.hash, notes });
}
async function notebook([op, ...args]) {
  const [first, second, third] = args;
  if (op === "open" && args.length === 3) return createRoom(first, json(second), third);
  if (op === "check" && args.length === 3) {
    const result = bindNotes(openCut(first), json(second));
    save(third, result);
    return result.hash;
  }
  if (["plan", "render", "choose"].includes(op)) return (await Promise.resolve().then(() => (init_note_render(), note_render_exports))).runNotes(op, args);
  const help = "notes open film.mp4 map.json new-folder | check folder notes.json new.json | plan folder directions.json edits.json new.json | render folder plan.json new-folder | choose folder plan.json picks.json new.json";
  if (op === "--help") return help;
  throw Error(help);
}
var need8, int2, text, save;
var init_notebook = __esm({
  "../studio/notebook.mjs"() {
    init_spot();
    init_note_page();
    need8 = (v, m) => {
      if (!v) throw new TypeError(m);
    };
    int2 = (n) => Number.isSafeInteger(n) && n >= 0;
    text = (s, n = 180) => typeof s === "string" && !!s.trim() && s.length <= n && !/[\u0000-\u0008\u000b-\u001f]/.test(s);
    save = (path, x) => writeFileSync(path, typeof x === "string" ? x : print(x), { flag: "wx", mode: 384 });
  }
});

// ../studio/export-review.mjs
init_spot();
import { spawn as spawn2, execFileSync } from "node:child_process";
import { openSync, readSync, closeSync, fstatSync, lstatSync } from "node:fs";
import { createHash as createHash2 } from "node:crypto";
import { resolve } from "node:path";
var need2 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var integer = (n) => Number.isSafeInteger(n) && n >= 0;
var input = (p) => ["-v", "error", "-nostdin", "-xerror", "-protocol_whitelist", "file", "-f", "mov", "-i", resolve(p)];
var bounded = { timeout: 18e4, maxBuffer: 48e6, stdio: ["ignore", "pipe", "pipe"] };
function movieDigest(path, reference = false) {
  const max = reference ? 4e9 : 12e8;
  const before = lstatSync(path);
  need2(
    before.isFile() && before.size > 0 && before.size <= max,
    reference ? "Expected a local reference MOV or MP4 within 4 GB" : "Expected a local delivery MOV or MP4 within 1.2 GB"
  );
  const fd = openSync(path, "r");
  try {
    const start = fstatSync(fd);
    need2(start.isFile() && start.dev === before.dev && start.ino === before.ino && start.size === before.size, "Movie changed before hashing");
    const digest2 = createHash2("sha256");
    const chunk = Buffer.allocUnsafe(Math.min(1024 * 1024, start.size));
    for (let pos = 0; pos < start.size; ) {
      const n = readSync(fd, chunk, 0, Math.min(chunk.length, start.size - pos), pos);
      need2(n > 0, "Truncated movie");
      digest2.update(chunk.subarray(0, n));
      pos += n;
    }
    const end = fstatSync(fd);
    need2(start.size === end.size && start.mtimeMs === end.mtimeMs, "Movie changed during hashing");
    return digest2.digest("hex");
  } finally {
    closeSync(fd);
  }
}
function probe(path, s) {
  const cmd = (args) => JSON.parse(execFileSync("ffprobe", ["-v", "error", "-protocol_whitelist", "file", "-f", "mov", "-of", "json", ...args, resolve(path)], bounded));
  const { streams } = cmd(["-show_streams"]);
  const [video] = streams.filter((x) => x.codec_type === "video"), [audio] = streams.filter((x) => x.codec_type === "audio");
  need2(streams.length === 2 && video?.width === s.width && video.height === s.height && audio?.sample_rate === "48000" && [1, 2].includes(audio.channels) && Number.isFinite(+audio.duration) && Number.isFinite(+video.duration) && Math.abs(+video.start_time) < 1e-5, "Check stream geometry, origin and 48 kHz sound");
  const frames = cmd(["-select_streams", "v:0", "-show_frames", "-show_entries", "frame=best_effort_timestamp_time"]).frames;
  need2(frames?.length === s.frames && frames.every((f, i) => Math.abs(Number(f.best_effort_timestamp_time) - i * s.rate[1] / s.rate[0]) <= 1e-4) && Math.abs(video.duration - s.frames * s.rate[1] / s.rate[0]) <= 1e-4, "Incomplete picture or timestamp drift");
  const a = execFileSync("ffmpeg", [...input(path), "-map", "0:a:0", "-ar", "48000", "-f", "s16le", "-"], { ...bounded, maxBuffer: 96e6 });
  const samples = Math.round(audio.duration * 48e3);
  const decoded = a.length / (2 * audio.channels), length = Math.min(samples, decoded);
  need2(integer(decoded) && integer(length) && samples > 0, "Invalid decoded sample count");
  const raw = new Int16Array(a.buffer, a.byteOffset, length * audio.channels);
  const channels = audio.channels === 1 ? [raw] : [0, 1].map((c) => {
    const mono = new Int16Array(length);
    for (let i = 0; i < length; i++) mono[i] = raw[2 * i + c];
    return mono;
  });
  return {
    pcm: channels[0],
    channels,
    info: {
      frames: frames.length,
      samples,
      decoded,
      start: Math.round(audio.start_time * 48e3),
      channels: audio.channels,
      codec: audio.codec_name,
      format: video.pix_fmt
    }
  };
}
async function* pictures(file, size) {
  const child = spawn2("ffmpeg", [
    ...input(file),
    "-map",
    "0:v:0",
    "-fps_mode",
    "passthrough",
    "-threads",
    "2",
    "-pix_fmt",
    "rgba",
    "-f",
    "rawvideo",
    "-"
  ], { timeout: 18e4, stdio: ["ignore", "pipe", "ignore"] });
  const done = new Promise((resolve7) => {
    child.on("error", () => resolve7(-1));
    child.on("close", resolve7);
  });
  let data = Buffer.allocUnsafe(size), at = 0;
  try {
    for await (const buf of child.stdout) {
      for (let pos = 0; pos < buf.length; ) {
        const length = Math.min(buf.length - pos, size - at);
        buf.copy(data, at, pos, pos + length);
        at += length;
        pos += length;
        if (at === size) {
          yield data;
          data = Buffer.allocUnsafe(size);
          at = 0;
        }
      }
    }
    need2(at === 0 && await done === 0, "Incomplete RGBA decode");
  } finally {
    if (child.exitCode === null) child.kill();
  }
}

// ../studio/readback.mjs
import { execFile as execFile3, spawn as spawn3 } from "node:child_process";
import { join, resolve as resolve2 } from "node:path";
import { promisify as promisify3 } from "node:util";
init_spot();
var execute2 = promisify3(execFile3);
var need3 = (ok, m) => {
  if (!ok) throw new TypeError(m);
};
async function reviewRaster(film, plan) {
  const { info } = probe(film, plan);
  need3(info.start === 0 && info.samples === Math.round(plan.frames * 48e3 * plan.rate[1] / plan.rate[0]) && info.decoded >= info.samples, "Check the delivered sound clock");
  const { stdout } = await execute2("ffprobe", [
    "-v",
    "error",
    "-protocol_whitelist",
    "file",
    "-f",
    "mov",
    "-select_streams",
    "v:0",
    "-show_entries",
    "stream=sample_aspect_ratio:stream_side_data=rotation",
    "-of",
    "json",
    resolve2(film)
  ], { timeout: 3e4 });
  const [video] = JSON.parse(stdout).streams;
  need3(
    ["1:1", void 0].includes(video?.sample_aspect_ratio) && !video?.side_data_list?.some((s) => s.rotation),
    "Use an upright square-pixel render"
  );
}

// ../studio/follow.mjs
init_spot();
var need4 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var int = (n, lo, hi) => Number.isSafeInteger(n) && n >= lo && n <= hi;
var band = (a) => Array.isArray(a) && a.length === 2 && a.every((v) => Array.isArray(v) && v.length === 3 && v.every((n) => int(n, 0, 255))) && a[0].every((n, i) => n <= a[1][i]);
var inside = (a, i, [lo, hi]) => a[i] >= lo[0] && a[i] <= hi[0] && a[i + 1] >= lo[1] && a[i + 1] <= hi[1] && a[i + 2] >= lo[2] && a[i + 2] <= hi[2];
function checkShot(p) {
  need4(p?.schema === 1 && int(p.width, 1, 8192) && int(p.height, 1, 8192) && p.width * p.height <= 9e6 && int(p.frames, 1, 8192) && Array.isArray(p.rate) && p.rate.length === 2 && p.rate.every((n) => int(n, 1, 12e4)) && p.rate[0] / p.rate[1] >= 1 && p.rate[0] / p.rate[1] <= 120 && p.frames * p.rate[1] / p.rate[0] <= 180 && typeof p.export === "string" && /^[0-9a-f]{64}$/.test(p.export), "Pin the delivery, size and clock");
}
function prepareFollow(p) {
  checkShot(p);
  const { body, accent, cell, minPixels, maxPixels, dominant, span: span2, guide, maxTravel, maxRatio, width: w, height: h } = p;
  need4(Array.isArray(span2) && span2.length === 2 && int(span2[0], 0, p.frames - 1) && int(span2[1], span2[0] + 1, p.frames) && w * h * p.frames <= 24e8, "Use a visible span and at most 2400 decoded megapixels");
  need4(band(body) && int(cell, 2, 64) && int(minPixels, 4, w * h) && int(maxPixels, minPixels, w * h) && int(maxTravel, 1, w + h) && Number.isFinite(maxRatio) && maxRatio > 1 && maxRatio <= 100, "Check signature and movement limits");
  if (dominant !== void 0) need4(Array.isArray(dominant) && dominant.length === 2 && int(dominant[0], 0, 2) && int(dominant[1], 1, 255), "Check dominant channel and margin");
  if (accent !== void 0) need4(band(accent?.color) && int(accent.minPixels, 1, w * h) && accent.color[0].some((n, i) => n > body[1][i] || accent.color[1][i] < body[0][i]), "Give the accent a separate color range");
  if (guide !== void 0) need4(Array.isArray(guide) && guide.length === span2[1] - span2[0] && guide.every((g) => Array.isArray(g) && g.length === 3 && g.every(Number.isFinite) && g[0] >= 0 && g[0] < w && g[1] >= 0 && g[1] < h && g[2] > 0 && g[2] <= w + h), "Supply one expected center and tolerance per requested frame");
}
function tracker(p) {
  prepareFollow(p);
  const { width: w, height: h, body, cell, dominant, minPixels, maxPixels, accent } = p;
  const cols = Math.ceil(w / cell) + 2, size = cols * (Math.ceil(h / cell) + 2);
  const weight = new Uint32Array(size), queue = new Uint32Array(size);
  const edges = [-1, 1, -cols, cols, -cols - 1, -cols + 1, cols - 1, cols + 1];
  const [channel, margin] = dominant ?? [0, 0];
  let previous;
  return (at, a) => {
    need4(a.length === w * h * 4, "Expected one RGBA frame");
    weight.fill(0);
    for (let y2 = 0, i = 0; y2 < h; y2++) {
      const base = (1 + Math.floor(y2 / cell)) * cols + 1;
      for (let x2 = 0; x2 < w; x2++, i += 4) {
        if (!inside(a, i, body)) continue;
        if (dominant && a[i + channel] - Math.max(a[i + (channel + 1) % 3], a[i + (channel + 2) % 3]) < margin) continue;
        weight[base + Math.floor(x2 / cell)]++;
      }
    }
    let count = 0, biggest = 0, runnerUp = 0, box;
    for (let k = 0; k < size; k++) {
      if (!weight[k]) continue;
      let n = weight[k], end = 1, left = w, right = 0, top = h, bottom = 0;
      queue[0] = k;
      weight[k] = 0;
      for (let q = 0; q < end; q++) {
        const j = queue[q], x2 = (j % cols - 1) * cell, y2 = (Math.floor(j / cols) - 1) * cell;
        left = Math.min(left, x2);
        right = Math.max(right, Math.min(w, x2 + cell));
        top = Math.min(top, y2);
        bottom = Math.max(bottom, Math.min(h, y2 + cell));
        for (const offset of edges) {
          const r2 = j + offset;
          if (weight[r2]) {
            queue[end++] = r2;
            n += weight[r2];
            weight[r2] = 0;
          }
        }
      }
      if (n >= minPixels) count++;
      if (n > biggest) {
        runnerUp = biggest;
        biggest = n;
        box = [left, top, right, bottom];
      } else runnerUp = Math.max(runnerUp, n);
    }
    const reasons = [];
    const row = { at, count, pixels: biggest, runnerUp, reasons };
    if (!count) {
      reasons.push("missing");
      previous = void 0;
      return row;
    }
    if (count > 1) {
      reasons.push("duplicate");
      previous = void 0;
      return row;
    }
    if (biggest > maxPixels) reasons.push("oversize");
    const [l, t, r, b] = box;
    if (!l || !t || r === w || b === h) reasons.push("edge");
    const x = (l + r) / 2, y = (t + b) / 2;
    row.center = [x, y];
    row.box = box;
    if (accent) {
      let n = 0;
      for (let v = t; v < b; v++) for (let u = l; u < r; u++) if (inside(a, (v * w + u) * 4, accent.color)) n++;
      row.accent = n;
      if (n < accent.minPixels) reasons.push("accent");
    }
    if (p.guide) {
      const [gx, gy, radius] = p.guide[at - p.span[0]];
      row.error = Math.hypot(gx - x, gy - y);
      if (row.error > radius) reasons.push("off-path");
    }
    if (previous) {
      row.travel = Math.hypot(x - previous.center[0], y - previous.center[1]);
      if (row.travel > p.maxTravel) reasons.push("jump");
      if (Math.max(previous.pixels / biggest, biggest / previous.pixels) > p.maxRatio) reasons.push("size");
    }
    previous = row;
    return row;
  };
}
async function follow(p, film) {
  const measure = tracker(p);
  const check = () => need4(movieDigest(film) === p.export, "Delivery changed");
  check();
  await reviewRaster(film, p);
  let frames = 0;
  const rows = [], issues = [];
  for await (const a of pictures(film, p.width * p.height * 4)) {
    const at = frames++;
    if (at < p.span[0] || at >= p.span[1]) continue;
    const row = measure(at, a);
    if (row.reasons.length) issues.push({ at, reasons: row.reasons });
    rows.push(row);
  }
  need4(frames === p.frames, "Incomplete picture");
  check();
  return seal({
    schema: 1,
    kind: "follow",
    contract: sha(JSON.stringify(p)),
    export: p.export,
    state: issues.length ? "review" : "matched",
    checked: rows.length,
    rows,
    issues,
    method: "Color and optional accent within cell-aligned bounds. Inspect contact, look-alikes and occlusion separately."
  });
}

// ../studio/locate.mjs
import { execFileSync as execFileSync2 } from "node:child_process";
import { lstatSync as lstatSync2, readFileSync } from "node:fs";
init_spot();
var need5 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var hz = 48e3;
var block = 8;
var clock = (p, f) => Math.round(f * hz * p.rate[1] / p.rate[0]);
function fft(real, imag, reverse) {
  const n = real.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const a = real[i], b = imag[i];
      real[i] = real[j];
      imag[i] = imag[j];
      real[j] = a;
      imag[j] = b;
    }
  }
  for (let span2 = 2; span2 <= n; span2 *= 2) {
    const step = (reverse ? 2 : -2) * Math.PI / span2, c = Math.cos(step), s = Math.sin(step);
    for (let i = 0; i < n; i += span2) {
      let x = 1, y = 0;
      for (let j = i; j < i + span2 / 2; j++) {
        const k = j + span2 / 2;
        const re = x * real[k] - y * imag[k], im = x * imag[k] + y * real[k];
        real[k] = real[j] - re;
        imag[k] = imag[j] - im;
        real[j] += re;
        imag[j] += im;
        const u = x * c - y * s;
        y = y * c + x * s;
        x = u;
      }
    }
  }
  if (reverse) for (let i = 0; i < n; i++) {
    real[i] /= n;
    imag[i] /= n;
  }
}
function reduce(a) {
  const v = new Float64Array(Math.floor(a.length / block));
  for (let i = 0; i < v.length; i++) for (let j = 0; j < block; j++) v[i] += a[i * block + j];
  return v;
}
function power(a) {
  const energy = new Float64Array(a.length + 1);
  for (let i = 0; i < a.length; i++) energy[i + 1] = energy[i] + a[i] * a[i];
  return energy;
}
function position(mix2, clip) {
  need5(clip.length >= 2400 && clip.length <= 96e3 && clip.length <= mix2.length && mix2.length <= hz * 60, "Use a 50 ms\u20132 s cue in a mix up to one minute");
  const m = reduce(mix2), c = reduce(clip);
  const n = 2 ** Math.ceil(Math.log2(m.length + c.length));
  const a = new Float64Array(n), b = new Float64Array(n), x = new Float64Array(n), y = new Float64Array(n);
  const energy = power(m), level = power(c).at(-1);
  need5(level > c.length * block * block * 4, "Silent or unusable cue");
  a.set(m);
  x.set(c.reverse());
  fft(a, b, false);
  fft(x, y, false);
  for (let i = 0; i < n; i++) {
    const u = a[i] * x[i] - b[i] * y[i];
    b[i] = a[i] * y[i] + b[i] * x[i];
    a[i] = u;
  }
  fft(a, b, true);
  const scores = new Float64Array(m.length - c.length + 1);
  let best = 0;
  for (let i = 0; i < scores.length; i++) {
    const norm = energy[i + c.length] - energy[i];
    scores[i] = norm > 0 ? a[i + c.length - 1] / Math.sqrt(norm * level) : 0;
    if (scores[i] > scores[best]) best = i;
  }
  let other = 0;
  for (let i = 0; i < scores.length; i++) if (Math.abs(i - best) * block >= 2400) other = Math.max(other, scores[i]);
  let start = 0, peak = -1;
  const full = power(clip).at(-1);
  for (let i = Math.max(0, best * block - block); i <= Math.min(mix2.length - clip.length, best * block + block); i++) {
    let dot = 0, norm = 0;
    for (let k = 0; k < clip.length; k++) {
      const v = mix2[i + k];
      dot += v * clip[k];
      norm += v * v;
    }
    const value = norm ? dot / Math.sqrt(norm * full) : 0;
    if (value > peak) {
      start = i;
      peak = value;
    }
  }
  const bound = (x2) => Math.min(1, Math.max(-1, x2));
  return { start, peak: bound(peak), coarse: bound(scores[best]), other: bound(other) };
}
function stem(file, digest2, channels, length) {
  const stat = lstatSync2(file);
  need5(stat.isFile() && stat.size > 0 && stat.size <= 32e6, "Expected a regular local PCM WAV");
  const input4 = readFileSync(file);
  need5(sha(input4) === digest2, "Cue changed");
  const args = ["-v", "error", "-protocol_whitelist", "pipe", "-f", "wav", "-i", "pipe:0"];
  const options = { input: input4, timeout: 3e4, maxBuffer: 24e6 };
  const { streams } = JSON.parse(execFileSync2("ffprobe", ["-count_frames", "-show_entries", "stream=codec_name,sample_rate,channels", "-of", "json", ...args], options));
  const s = streams?.[0];
  need5(streams?.length === 1 && s?.sample_rate === "48000" && s.channels === channels && /^pcm_(s16|s24|s32|f32)le$/.test(s.codec_name), "Match the delivery with 48 kHz PCM");
  const raw = execFileSync2("ffmpeg", ["-xerror", ...args, "-map", "0:a:0", "-f", "s16le", "-"], options);
  need5(raw.length === length * channels * 2, "Use a full-length isolated track");
  return Array.from({ length: channels }, (_, j) => Int16Array.from({ length }, (_2, i) => raw.readInt16LE(2 * (i * channels + j))));
}
function assessHit(p, c, mix2, source) {
  const [from, to] = c.span.map((f) => clock(p, f)), offset = clock(p, c.hit) - from;
  const target = clock(p, c.at);
  const reasons = /* @__PURE__ */ new Set();
  const channels = mix2.map((m, i) => {
    const r = position(m, source[i].subarray(from, to));
    const problem = r.peak < p.minimum || r.coarse <= 0 ? "weak" : r.coarse - r.other < p.margin ? "ambiguous" : null;
    if (problem) {
      reasons.add(problem);
      return { ...r, problem, sample: null, delta: null };
    }
    const sample = r.start + offset, delta = sample - target;
    if (Math.abs(delta) > p.tolerance) reasons.add("shift");
    return { ...r, sample, delta };
  });
  return { id: c.id, at: c.at, target, channels, reasons: [...reasons] };
}
function prepareCues(p, files) {
  checkShot(p);
  const frame = (f) => Number.isSafeInteger(f) && f >= 0 && f < p.frames;
  need5(
    clock(p, p.frames) <= 60 * hz && p.frames * p.width * p.height <= 24e8 && Array.isArray(p.cues) && p.cues.length === files.length && files.length > 0 && files.length <= 8 && Number.isFinite(p.minimum) && p.minimum >= 0.1 && p.minimum <= 1 && Number.isFinite(p.margin) && p.margin >= 0.01 && p.margin <= 1 && Number.isSafeInteger(p.tolerance) && p.tolerance >= 0 && p.tolerance <= hz * 0.05,
    "Give one track per cue, correlation and uniqueness limits and a tolerance in samples"
  );
  const seen = /* @__PURE__ */ new Set();
  for (const c of p.cues) {
    need5(typeof c?.id === "string" && /^[a-zA-Z0-9_.-]{1,64}$/.test(c.id) && !seen.has(c.id) && typeof c.source === "string" && /^[0-9a-f]{64}$/.test(c.source) && frame(c.at) && frame(c.hit) && Array.isArray(c.span) && c.span.length === 2 && frame(c.span[0]) && Number.isSafeInteger(c.span[1]) && c.span[0] <= c.hit && c.hit < c.span[1] && c.span[1] <= p.frames, "Pin each distinct cue, its reference window and the expected frame");
    const duration = clock(p, c.span[1]) - clock(p, c.span[0]);
    need5(duration >= 2400 && duration <= 96e3, "Use a 50 ms\u20132 s cue");
    seen.add(c.id);
  }
}
function locate(p, film, files) {
  prepareCues(p, files);
  const check = () => need5(movieDigest(film) === p.export, "Delivery changed");
  check();
  const { channels, info } = probe(film, p);
  const length = clock(p, p.frames);
  need5(info.start === 0 && info.samples === length && info.decoded >= length, "Check mix origin and coverage");
  const rows = p.cues.map((c, i) => assessHit(p, c, channels, stem(files[i], c.source, channels.length, length)));
  check();
  const issues = rows.filter((r) => r.reasons.length).map(({ id, reasons }) => ({ id, reasons }));
  return seal({
    schema: 1,
    kind: "locate",
    contract: sha(JSON.stringify(p)),
    export: p.export,
    checked: rows.length,
    state: issues.length ? "review" : "matched",
    rows,
    issues,
    method: "Per-channel waveform search with sample refinement. Repeated or altered recordings require listening. Review visible contact separately."
  });
}

// ../studio/plates.mjs
import { execFileSync as execFileSync3, spawn as spawn4 } from "node:child_process";
import { resolve as resolve3 } from "node:path";
var need6 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var span = (v) => Array.isArray(v) && v.length === 2 && v.every(Number.isSafeInteger) && v[0] >= 0 && v[1] > v[0];
function checkPass(p) {
  need6(p?.schema === 1 && [p.frames, p.width, p.height].every((n) => Number.isSafeInteger(n) && n > 0 && n <= 8192) && p.width * p.height <= 9e6 && Array.isArray(p.rate) && p.rate.length === 2 && p.rate.every((n) => Number.isSafeInteger(n) && n > 0 && n <= 12e4) && p.rate[0] / p.rate[1] >= 1 && p.rate[0] / p.rate[1] <= 120 && p.frames * p.rate[1] / p.rate[0] <= 180, "Check film format");
  need6(span(p.span) && p.span[1] <= p.frames, "Use a nonempty frame span within the film");
  const count = p.span[1] - p.span[0];
  need6(count <= 600 && p.width * p.height * count <= 6e8, "Check up to 600 frames and 600 megapixels per pass");
}
function plate(file, p) {
  const count = p.span[1] - p.span[0], seconds = p.rate[1] / p.rate[0];
  const { streams, frames } = JSON.parse(execFileSync3("ffprobe", [
    "-v",
    "error",
    "-protocol_whitelist",
    "file",
    "-f",
    "mov",
    "-show_entries",
    "stream=codec_name,pix_fmt,width,height,duration:stream_side_data=rotation:frame=best_effort_timestamp_time",
    "-of",
    "json",
    resolve3(file)
  ], { timeout: 9e4, maxBuffer: 4e6 }));
  const v = streams?.[0];
  need6(streams?.length === 1 && v?.codec_name === "png" && v.pix_fmt === "rgb24" && v.width === p.width && v.height === p.height && !v.side_data_list?.some((s) => s.rotation), "Use a matching upright RGB24 PNG-in-MOV control with no audio");
  need6(frames?.length === count && Math.abs(+v.duration - count * seconds) < 1e-4 && frames.every((f, i) => Math.abs(+f.best_effort_timestamp_time - i * seconds) < 1e-4), "Check plate clock, length and frame zero");
}
async function* decode(file, p, delivery) {
  const filter = delivery ? ["-vf", "trim=start_frame=" + p.span[0] + ":end_frame=" + p.span[1]] : [];
  const child = spawn4("ffmpeg", [
    "-v",
    "error",
    "-nostdin",
    "-xerror",
    "-protocol_whitelist",
    "file",
    "-f",
    "mov",
    "-threads",
    "3",
    "-noautorotate",
    "-i",
    resolve3(file),
    "-map",
    "0:v:0",
    ...filter,
    "-fps_mode",
    "passthrough",
    "-threads",
    "1",
    "-pix_fmt",
    "rgb24",
    "-f",
    "rawvideo",
    "-"
  ], { timeout: 18e4, stdio: ["ignore", "pipe", "pipe"] });
  let error = "";
  child.stderr.on("data", (b) => {
    error = (error + b).slice(-1e3);
  });
  const done = new Promise((ok) => {
    child.on("error", (e) => {
      error = e.message;
      ok(false);
    });
    child.on("close", (c) => ok(c === 0));
  });
  const bytes = Buffer.allocUnsafe(p.width * p.height * 3);
  let used = 0;
  try {
    for await (const part of child.stdout) {
      let offset = 0;
      while (offset < part.length) {
        const n = part.copy(bytes, used, offset);
        used += n;
        offset += n;
        if (used === bytes.length) {
          yield bytes;
          used = 0;
        }
      }
    }
    need6(await done && used === 0, "Incomplete plate decode. " + error);
  } finally {
    if (child.exitCode === null) child.kill();
    await done;
  }
}
async function comparePlates(plan, film, controls, measure) {
  const files = [film, ...controls.map((c) => c.path)];
  const hashes = [plan.export, ...controls.map((c) => c.hash)];
  need6(hashes.every((h) => typeof h === "string" && /^[0-9a-f]{64}$/.test(h)), "Pin the delivery and every control");
  const check = () => files.forEach((file, i) => need6(movieDigest(file, i !== 0) === hashes[i], "Plate input changed"));
  check();
  await reviewRaster(film, plan);
  for (const c of controls) plate(c.path, plan);
  const streams = files.map((file, i) => decode(file, plan, i === 0));
  const rows = [], issues = [];
  try {
    for (let at = plan.span[0]; at < plan.span[1]; at++) {
      const next = await Promise.all(streams.map((stream) => stream.next()));
      need6(next.every((v) => !v.done), "Short plate pass");
      const row = measure(at, ...next.map((v) => v.value));
      rows.push(row);
      if (row.reasons.length) issues.push({ at, reasons: row.reasons });
    }
    need6((await Promise.all(streams.map((stream) => stream.next()))).every((v) => v.done), "Long plate pass");
  } finally {
    await Promise.all(streams.map((stream) => stream.return()));
  }
  check();
  return { rows, issues };
}

// ../studio/crossing.mjs
init_spot();
var need7 = (ok, msg) => {
  if (!ok) throw new TypeError(msg);
};
var within = (n, [lo, hi]) => lo <= n && n < hi;
var interval = (v, min, max) => Array.isArray(v) && v.length === 2 && v.every(Number.isSafeInteger) && min <= v[0] && v[0] < v[1] && v[1] <= max;
var ratio = (n, d) => d ? Math.round(1e4 * n / d) / 1e4 : null;
var integer2 = (n, a, b) => Number.isSafeInteger(n) && n >= a && n <= b;
function checkCrossing(p) {
  checkPass(p);
  const { width: w, height: h, span: [a, b], clear, hidden, front, switchAt, contact } = p;
  need7(interval(clear, a, b) && interval(hidden, clear[1], b) && integer2(switchAt, hidden[1], b - 1) && interval(front, switchAt, b), "Give ordered clear, hidden and foreground intervals and the first frame in front");
  need7(
    Array.isArray(contact) && contact.length === 4 && integer2(contact[0], a, b - 1) && integer2(contact[1], 0, w - 1) && integer2(contact[2], 0, h - 1) && integer2(contact[3], 1, Math.min(96, Math.ceil(Math.min(w, h) * 0.1))),
    "Use [frame,x,y,radius] near the point of contact"
  );
  if (p.compression !== void 0) {
    const c = p.compression;
    need7(
      c && ["x", "y"].includes(c.axis) && integer2(c.before, switchAt, contact[0] - 1) && integer2(c.after, contact[0] + 1, b - 1) && Number.isFinite(c.minimum) && c.minimum >= 0.05 && c.minimum <= 0.95,
      "Bracket a foreground landing with a reference and a rebound on the intended axis"
    );
  }
  need7(integer2(p.minPixels, 16, w * h) && integer2(p.maxTravel, 1, w + h), "Set the minimum object area and maximum center travel");
  need7((/* @__PURE__ */ new Set([p.export, p.backing, p.masks])).size === 3, "Use different delivery, backing and mask controls");
}
function crossingMeter(p) {
  checkCrossing(p);
  const { width: w, height: h, contact: [hit, x, y, r] } = p;
  const n = w * h * 3;
  let previous;
  return (at, film, back, mask) => {
    need7([film, back, mask].every((v) => v?.length === n), "Check crossing raster size");
    const behind = at < p.switchAt;
    let mass = 0, shown = 0, error = 0, over = 0, sx = 0, sy = 0, area = 0;
    let buried = 0, bleed = 0, revealed = 0, contrast = 0, onHand = 0, changed = 0;
    let firstLeak = null, left = w, right = -1, top = h, bottom = -1;
    for (let i = 0; i < n; i += 3) {
      const a = mask[i], g = mask[i + 1], b = mask[i + 2];
      if (!(a || b)) continue;
      const target = behind ? a * (1 - g / 255) : a;
      error += Math.abs(b - target);
      mass += a;
      shown += b;
      over += a * g / 255;
      if (a < 128) continue;
      const u = i / 3 % w, v = Math.floor(i / 3 / w);
      area++;
      sx += u;
      sy += v;
      left = Math.min(left, u);
      right = Math.max(right, u);
      top = Math.min(top, v);
      bottom = Math.max(bottom, v);
      const delta = Math.max(Math.abs(film[i] - back[i]), Math.abs(film[i + 1] - back[i + 1]), Math.abs(film[i + 2] - back[i + 2]));
      if (target >= 160) {
        revealed++;
        if (delta >= 20) contrast++;
      }
      if (g >= 245 && a >= 192) {
        if (behind) {
          buried++;
          if (delta >= 40) {
            bleed++;
            firstLeak ??= [u, v];
          }
        } else {
          onHand++;
          if (delta >= 20) changed++;
        }
      }
    }
    const reasons = [], center = area ? [sx / area, sy / area] : null;
    const travel = center && previous ? Math.hypot(center[0] - previous[0], center[1] - previous[1]) : null;
    previous = center;
    if (area < p.minPixels) reasons.push("missing-solid");
    if (travel > p.maxTravel) reasons.push("jump");
    if (error > mass * 0.035) reasons.push("wrong-depth");
    if (within(at, p.clear) && (!mass || over > mass * 0.05 || shown < mass * 0.95)) reasons.push("not-clear");
    if (within(at, p.hidden) && (!mass || over < mass * 0.98 || shown > mass * 0.02 || buried < p.minPixels / 2)) reasons.push("not-hidden");
    if (within(at, p.front) && (!mass || over < mass * 0.1 || shown < mass * 0.95 || onHand < Math.max(8, area * 0.04))) reasons.push("no-front-overlap");
    if (buried >= 12 && bleed > Math.max(3, buried * 0.09)) reasons.push("show-through");
    if (revealed >= 12 && contrast < revealed * 0.3) reasons.push("weak-solid");
    if (onHand >= 8 && changed < onHand * 0.3) reasons.push("missing-front");
    let touch = null;
    if (at === hit) {
      let prop = 0, hand = 0, outside = 0, both = 0;
      for (let v = Math.max(y - r, 0); v <= Math.min(h - 1, y + r); v++) for (let u = Math.max(x - r, 0); u <= Math.min(w - 1, x + r); u++) {
        if ((u - x) ** 2 + (v - y) ** 2 > r * r) continue;
        const j = (v * w + u) * 3;
        if (mask[j] >= 128) prop++;
        if (mask[j + 1] >= 128) {
          hand++;
          if (mask[j] >= 128) both++;
        } else outside++;
      }
      touch = { prop, hand, outside, both };
      if (p.compression ? both * 2 < hand + outside : !prop || !hand || !outside) reasons.push("contact-region");
    }
    const extent = area ? { x: right - left + 1, y: bottom - top + 1 } : null;
    return {
      at,
      behind,
      area,
      center,
      extent,
      travel,
      overlap: ratio(over, mass),
      visible: ratio(shown, mass),
      error: ratio(error, mass),
      buried,
      bleed,
      firstLeak,
      revealed,
      contrast,
      onHand,
      changed,
      touch,
      reasons
    };
  };
}
function checkCompression(plan, rows) {
  const c = plan.compression;
  if (!c) return null;
  const at = plan.contact[0];
  const size = (k) => rows[k - plan.span[0]].extent?.[c.axis] ?? 0;
  const before = size(c.before), impact2 = size(at), after = size(c.after);
  const reference = Math.min(before, after);
  return {
    at,
    axis: c.axis,
    before,
    impact: impact2,
    after,
    drop: ratio(reference - impact2, reference),
    matched: impact2 > 0 && reference - impact2 >= reference * c.minimum
  };
}
async function crossing(plan, film, backing, masks) {
  const measure = crossingMeter(plan);
  const controls = [{ path: backing, hash: plan.backing }, { path: masks, hash: plan.masks }];
  const { rows } = await comparePlates(plan, film, controls, measure);
  const compression = checkCompression(plan, rows);
  if (compression && !compression.matched) rows[compression.at - plan.span[0]].reasons.push("no-compression");
  const issues = rows.filter((r) => r.reasons.length).map(({ at, reasons }) => ({ at, reasons }));
  return seal({
    schema: 1,
    kind: "crossing",
    contract: sha(JSON.stringify(plan)),
    export: plan.export,
    backing: plan.backing,
    masks: plan.masks,
    state: issues.length ? "review" : "matched",
    checked: rows.length,
    method: "Solid coverage, depth, contact neighborhood and film contrast against a clean backing. Inspect edges, performance, sound and physical response separately.",
    compression,
    rows,
    issues
  });
}

// ../studio/journey.mjs
init_notebook();

// ../studio/challenge.mjs
import { writeFileSync as writeFileSync3, readFileSync as readFileSync4, lstatSync as lstatSync6 } from "node:fs";
import { execFileSync as execFileSync7 } from "node:child_process";
import { join as join5, resolve as resolve6 } from "node:path";

// ../studio/critic.mjs
import { execFileSync as execFileSync6 } from "node:child_process";
import { lstatSync as lstatSync5, readFileSync as readFileSync3, writeFileSync as writeFileSync2, mkdirSync as mkdirSync2, copyFileSync as copyFileSync3, constants as constants3, mkdtempSync, rmSync, chmodSync as chmodSync3 } from "node:fs";
import { join as join4, resolve as resolve5, dirname as dirname2 } from "node:path";
init_spot();

// ../studio/branch.mjs
import { fileURLToPath } from "node:url";
init_spot();

// ../studio/passage.mjs
init_spot();
var tau = Math.PI * 2;

// ../studio/foley.mjs
var tau2 = 2 * Math.PI;

// ../studio/sound.mjs
init_wav();

// ../studio/branch.mjs
init_wav();
var engine = fileURLToPath(new URL("./production.mjs", import.meta.url));

// ../studio/critic.mjs
var need9 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var small = (file) => {
  const st = lstatSync5(file);
  need9(st.isFile() && st.size > 0 && st.size <= 5e8, "Use a regular short film or receipt under 500 MB");
  return readFileSync3(file);
};
var digest = (file) => sha(small(file));
var run2 = (cmd, args) => execFileSync6(cmd, ["-v", "error", ...args], { timeout: 6e4, maxBuffer: 4e6, stdio: "pipe" });
var input3 = (file) => ["-protocol_whitelist", "file", "-f", "mov", "-i", resolve5(file)];
var inspectStudy = (file) => inspect(file, void 0);
function inspect(file, silent) {
  const hash = digest(file);
  const { streams } = JSON.parse(run2("ffprobe", [
    ...input3(file),
    "-show_entries",
    "stream=codec_type,codec_name,width,height,start_time,r_frame_rate,avg_frame_rate,nb_frames,duration:stream_side_data=rotation",
    "-of",
    "json"
  ]));
  const videos = streams.filter((v2) => v2.codec_type === "video");
  if (silent === void 0) {
    need9(!videos[0]?.side_data_list?.some((s) => s.rotation), "Use an upright study without rotation metadata");
    silent = streams.length === 1;
  }
  need9(
    videos.length === 1 && streams.length === (silent ? 1 : 2) && streams.filter((v2) => v2.codec_type === "audio").length === (silent ? 0 : 1),
    "Use one video and the requested sound condition"
  );
  const v = videos[0], frames = Number(v.nb_frames), rate = v.avg_frame_rate.split("/").map(Number);
  need9(v.codec_name === "h264" && Number(v.start_time) === 0 && Number.isSafeInteger(frames) && frames > 0 && frames <= 7200 && rate[1] === 1 && rate[0] >= 12 && rate[0] <= 60 && v.r_frame_rate === v.avg_frame_rate && Math.abs(Number(v.duration) * rate[0] - frames) < 0.01, "Use a short constant whole fps H.264 viewing copy");
  const packets = run2("ffmpeg", ["-nostdin", "-xerror", ...input3(file), "-map", "0:v:0", "-c", "copy", "-f", "framehash", "-"]);
  need9(packets.toString().split("\n").filter((s) => s.startsWith("0,")).length === frames, "Missing movie packets");
  return { hash, format: { frames, rate, width: v.width, height: v.height }, pictures: sha(packets) };
}

// ../studio/challenge.mjs
init_notebook();
init_spot();
var run3 = (args, options = {}) => execFileSync7(
  "ffmpeg",
  ["-v", "error", "-nostdin", "-xerror", ...args],
  { timeout: 6e4, stdio: "pipe", ...options }
);
function challenge(first, alternative, plan, out) {
  const { question, at, focus } = plan ?? {};
  need8(text(question, 500) && Array.isArray(focus) && focus.length === 4 && focus.every((n) => Number.isFinite(n) && n >= 0 && n <= 1), "Give a visual question and normalized focus [left,top,right,bottom]");
  const a = inspectStudy(first), b = inspectStudy(alternative);
  const { width, height, frames, rate } = a.format;
  need8(JSON.stringify(a.format) === JSON.stringify(b.format) && frames <= 8 * rate[0] && width * height <= 4096 * 2160 && width >= 32 && height >= 32, "Match dimensions, frame rate and length on studies up to eight seconds");
  need8(Number.isSafeInteger(at) && at > 0 && at < frames - 1, "Place the action inside the study with a frame on either side");
  const scale = Math.min(1, 256 / Math.max(width, height));
  const w = Math.round(width * scale), h = Math.round(height * scale), size = w * h * 3;
  const [l, t, r, d] = focus.map((n, i) => Math.round(n * (i % 2 ? h : w)));
  need8(r > l && d > t, "The focus must cover an area at preview size");
  function decode2(file) {
    const pixels = run3(
      [
        "-protocol_whitelist",
        "file",
        "-f",
        "mov",
        "-i",
        resolve6(file),
        "-map",
        "0:v:0",
        "-vf",
        "scale=" + w + ":" + h,
        "-fps_mode",
        "passthrough",
        "-pix_fmt",
        "rgb24",
        "-f",
        "rawvideo",
        "-"
      ],
      { maxBuffer: size * (frames + 1) }
    );
    need8(pixels.length === size * frames, "Incomplete study decode");
    return pixels;
  }
  const x = decode2(first), y = decode2(alternative);
  const changes = [];
  let peak = at, inside2 = 0, outside = 0;
  for (let f = 0; f < frames; f++) {
    let hit = 0, other = 0;
    for (let i = 0, j = size * f; i < w * h; i++, j += 3) {
      if (Math.abs(x[j] - y[j]) < 18 && Math.abs(x[j + 1] - y[j + 1]) < 18 && Math.abs(x[j + 2] - y[j + 2]) < 18) continue;
      if (i % w >= l && i % w < r && i >= w * t && i < w * d) hit++;
      else other++;
    }
    if (hit > inside2) {
      peak = f;
      inside2 = hit;
    }
    outside = Math.max(outside, other);
    changes.push([hit, other]);
  }
  const reach = Math.round(rate[0] * 0.5);
  const samples = [.../* @__PURE__ */ new Set([0, Math.max(0, at - reach), at - 1, at, at + 1, Math.min(frames - 1, at + reach), peak, frames - 1])].sort((u, v) => u - v);
  const strip = Buffer.concat([x, y].flatMap((p) => samples.map((f) => p.subarray(f * size, (f + 1) * size))));
  const png = run3(
    [
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgb24",
      "-s",
      w + "x" + h,
      "-i",
      "-",
      "-vf",
      "tile=" + samples.length + "x2:padding=3",
      "-frames:v",
      "1",
      "-c:v",
      "png",
      "-f",
      "image2pipe",
      "-"
    ],
    { input: strip, maxBuffer: 4e6 }
  );
  need8(inspectStudy(first).hash === a.hash && inspectStudy(alternative).hash === b.hash, "A study changed during comparison");
  const signal = inside2 ? "inspect-focus" : outside ? "outside-focus-only" : "no-visible-difference";
  const next = (inside2 ? "Watch both at speed. Which action serves the question and preserves clarity? Keep either or reject both." : "No material change detected in the focus at preview size. Check full resolution. If interaction was intended, try a different action.") + " Would either treatment earn the film on its own? If both fall short, run desk.mjs reject before extending either one.";
  const report = seal({
    schema: 1,
    kind: "creative-comparison",
    first: a.hash,
    alternative: b.hash,
    format: a.format,
    question,
    at,
    focus,
    preview: [w, h],
    samples,
    sheet: sha(png),
    signal,
    changes,
    next,
    approval: null
  });
  folder(out);
  save(join5(out, "comparison.json"), report);
  writeFileSync3(join5(out, "comparison.png"), png, { flag: "wx", mode: 384 });
  return print({ signal, samples, next });
}
function comparison(root) {
  const pair = json(join5(root, "comparison.json"));
  verify(pair, "creative-comparison");
  const sheet = join5(root, "comparison.png"), st = lstatSync6(sheet);
  need8(st.isFile() && st.size <= 4e6 && sha(readFileSync4(sheet)) === pair.sheet, "Changed comparison sheet");
  return pair;
}
function reject(root, notes) {
  const pair = comparison(root);
  const { first, alternative, rethink } = notes ?? {};
  need8(
    [first, alternative, rethink].every((s) => text(s, 1e3)),
    "Name what failed in each study and what to rethink"
  );
  const next = "Keep both studies. Change the underlying direction within the brief and remaining budget, or report the unresolved draft.";
  const record = seal({
    schema: 1,
    kind: "creative-rejection",
    comparison: pair.hash,
    first,
    alternative,
    rethink,
    chosenStudy: null,
    approval: null,
    next
  });
  save(join5(root, "rejection.json"), record);
  return print({ chosenStudy: null, next });
}
function decision(root, film, choice, out) {
  const pair = comparison(root);
  need8(
    !lstatSync6(join5(root, "rejection.json"), { throwIfNoEntry: false }),
    "Both studies were rejected. Compare a new pair in a fresh folder."
  );
  need8(
    pair.first !== pair.alternative && pair.signal !== "no-visible-difference",
    "No distinct visual studies detected. Review at full size and document subtle or audio differences manually."
  );
  const { first, alternative, winner, tradeoff, passage: passage2, later } = choice ?? {};
  const distinct = (a, b) => a.trim().toLowerCase().replace(/\s+/g, " ") !== b.trim().toLowerCase().replace(/\s+/g, " ");
  need8(
    [first, alternative].every((idea) => ["cue", "action", "advantage"].every((k) => text(idea?.[k], 600))) && distinct(first.action, alternative.action) && distinct(first.advantage, alternative.advantage),
    "Give two distinct actions, their source cues and the best case for each"
  );
  need8(["first", "alternative"].includes(winner) && text(tradeoff, 1e3), "Choose a study and describe the tradeoff");
  const { hash, format: format2 } = inspectStudy(film);
  const { frames, width, height } = format2;
  need8(width * height <= 4096 * 2160 && width >= 32 && height >= 32, "Use an upright viewing copy up to 4K");
  need8([passage2, later].every((b) => text(b?.seen, 600) && Number.isSafeInteger(b.at) && b.at > 0 && b.at < frames - 1) && later.at > passage2.at + 2 && distinct(passage2.seen, later.seen), "Describe two separate export beats in order with room on both sides");
  const samples = [passage2, later].flatMap((b) => [b.at - 1, b.at, b.at + 1]);
  const select = samples.map((f) => "eq(n\\," + f + ")").join("+");
  const scale = Math.min(1, 480 / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale)), h = Math.max(1, Math.round(height * scale));
  const pixels = run3(
    [
      "-protocol_whitelist",
      "file",
      "-f",
      "mov",
      "-i",
      resolve6(film),
      "-map",
      "0:v:0",
      "-vf",
      "select=" + select + ",scale=" + w + ":" + h,
      "-fps_mode",
      "passthrough",
      "-pix_fmt",
      "rgb24",
      "-f",
      "rawvideo",
      "-"
    ],
    { maxBuffer: 5e6 }
  );
  need8(pixels.length === samples.length * w * h * 3, "Could not decode all six export frames");
  const png = run3([
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgb24",
    "-s",
    w + "x" + h,
    "-i",
    "-",
    "-vf",
    "tile=3x2:padding=3",
    "-frames:v",
    "1",
    "-c:v",
    "png",
    "-f",
    "image2pipe",
    "-"
  ], { input: pixels, maxBuffer: 5e6 });
  need8(inspectStudy(film).hash === hash, "Export changed during review");
  const record = seal({
    schema: 1,
    kind: "creative-decision",
    comparison: pair.hash,
    signal: pair.signal,
    chosenStudy: pair[winner],
    film: hash,
    format: format2,
    choice,
    samples,
    sheet: sha(png),
    approval: null
  });
  folder(out);
  writeFileSync3(join5(out, "export.png"), png, { flag: "wx", mode: 384 });
  save(join5(out, "decision.json"), record);
  return print({ winner, samples, signal: pair.signal, next: "Inspect export.png and play both beats with sound. Verify the stated observations." });
}
export {
  challenge,
  crossing,
  decision,
  follow,
  locate,
  notebook,
  reject
};
