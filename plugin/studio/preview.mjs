// The emitted board has no imports, fetches, storage or server. Only the two
// bundled functions below are code. Review text and plan fields stay data.
import { createHash } from 'node:crypto';
import { printshop } from './printshop.mjs';
import { sharedClock, reviewClock, landmarks, previewRanges } from './timeline.mjs';
import { contactSheet } from './contact-sheet.mjs';
import { proxyRecorder } from './proxy.mjs';

function view(plan) {
  if (!plan?.frames?.length || !plan?.lanes?.length || plan.frames.length !== plan.scene?.format?.frames) {
    throw new TypeError('Preview needs the complete frame and lane samples from a studio plan.');
  }
  const { id, revision, format, style, objects, events } = plan.scene;
  const { hash, frames, lanes, approximations, direction } = plan;
  return {scene:{id,revision,format,style,objects,events}, hash,frames,lanes,approximations,direction};
}

export function preview(plan) {
  return documentFor(view(plan));
}

export function compare(plans, titles, audio) {
  const clock = sharedClock(plans, audio);
  const renderer = createHash('sha256').update(String(printshop) + String(contactSheet)).digest('hex');
  const versions = plans.map((plan,index) => {
    const title = Array.isArray(titles) ? titles[index] : titles?.[plan.direction];
    if (typeof title !== 'string' || !title.trim()) throw new TypeError('Supply a title for ' + plan.direction + '.');
    return {...view(plan), title, ranges:previewRanges(plan,renderer)};
  });
  return documentFor({versions,clock});
}

// Developer-side comparison of rendered JPEG frames. Use the same player,
// audio clock, note format and recorder. Never splice a supplied renderer
// or filename into the page. A shared image table also deduplicates holds.
export function picturePair({id, format, shots, hits, views, words = []}, audio) {
  const total = format?.frames;
  if (!Number.isSafeInteger(total) || total < 1 || ![format.width,format.height,format.audioHz,
    format.rate?.[0],format.rate?.[1]].every(n => Number.isSafeInteger(n) && n > 0) ||
    !Array.isArray(shots) || shots.at(-1)?.span?.[1] !== total ||
    shots.some(({span:[a,b]},i) => a !== (i ? shots[i-1].span[1] : 0) || !Number.isInteger(b) || b <= a) ||
    !Array.isArray(hits) || hits.some(f => !Number.isInteger(f) || f < 0 || f >= total)) {
    throw new TypeError('Expected one complete frame schedule.');
  }
  if (!Array.isArray(views) || views.length !== 2 || views[0].direction === views[1].direction ||
      views.some(v => ![v.direction,v.title].every(s => typeof s === 'string' && s.trim())))
    throw new TypeError('Supply two distinct views.');
  const clock = reviewClock({format,shots,words}, audio);
  const scene = {id, revision:1, format, objects:[], events:hits.map(hit => ({hit}))};
  const images = [], indexes = new Map();
  const versions = views.map(({direction,title,pictures,approximations}) => {
    if (!Array.isArray(pictures) || pictures.length !== total) throw new TypeError('Supply every frame of both views.');
    const hash = createHash('sha256').update(JSON.stringify({scene,shots,direction}));
    const frames = Array.from(pictures, (bytes,f) => {
      if (!Buffer.isBuffer(bytes) || bytes[0] !== 255 || bytes[1] !== 216 || bytes[2] !== 255)
        throw new TypeError('Expected a JPEG at frame ' + f);
      const key = createHash('sha256').update(bytes).digest('hex');
      hash.update(key);
      if (!indexes.has(key)) {
        indexes.set(key,images.length);
        images.push('data:image/jpeg;base64,' + bytes.toString('base64'));
      }
      return {f, picture:indexes.get(key), shot:shots.find(s => f < s.span[1]).id, active:[direction], pages:[],
        sample:Math.round(f * format.audioHz * format.rate[1] / format.rate[0])};
    });
    const digest = hash.digest('hex');
    const ranges = shots.map(({id,span}) => ({id,span,frame:Math.floor((span[0]+span[1])/2),key:digest}));
    return {scene,hash:digest,direction,title,frames,ranges,approximations};
  });
  return documentFor({versions,clock,images});
}

function documentFor(board) {
  // Keep scene values out of HTML and executable code. Audio is validated PCM.
  const multi = !!board.versions;
  const data = JSON.stringify(board).replaceAll('<', '\\u003c');
  const extras = multi ? `,${contactSheet},${proxyRecorder}` : '';
  const script = `(${player})(${printshop},${landmarks}${extras})`.replace(/\r\n?/g, '\n');
  const checksum = createHash('sha256').update(script).digest('base64');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${checksum}'; style-src 'unsafe-inline'; media-src data:; img-src data:; base-uri 'none'; form-action 'none'">
<title>Comp Room · Playback</title>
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
${multi ? comparisonStyle : ''}
</style>
</head>
<body>
<main class="${multi ? 'comparison' : ''}">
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
      <button id="back" aria-label="Previous frame" title="Previous frame (left arrow)">−1</button>
      <button id="step" aria-label="Next frame" title="Next frame (right arrow)">+1</button>
      <button id="hit" title="Next hit (N)">Next hit</button>
    </div>
    <small><b>Sketch</b> · ${board.clock?.src ? 'Guide audio' : 'Silent proxy'}</small>
    <button id="mark">Frame note</button>
  </nav>
  </section>
  ${multi ? comparisonPanel : ''}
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
    ${multi ? '<p>Number keys switch direction. C toggles captions. A proxy records at playback speed in this tab. Leave it visible while recording. It may skip frames under load.</p>' : ''}
    <p>Space to play or pause. Left and right arrows step one frame. N jumps to the next hit. Home and End seek the first and last frames. Notes download as local JSON.</p>
  </details>
</main>
<script type="application/json" id="plan">${data}</script>
<script>${script}</script>
</body>
</html>`;
}

const comparisonPanel = `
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

const comparisonStyle = `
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

// Serialized into the offline document. Keep all browser state private to it.
async function player(renderer, project, makeSheet, makeRecorder) {
  const byId = id => document.getElementById(id);
  const board = JSON.parse(byId('plan').textContent);
  const versions = board.versions || [board];
  const { rate, width, height } = versions[0].scene.format;
  const { cues = [], src, anchors } = board.clock || {};
  const end = versions[0].frames.length - 1;
  const hits = [...new Set(versions[0].scene.events.map(e => e.hit))].sort((a, b) => a - b);
  const screen = byId('picture');
  screen.width = width;
  screen.height = height;
  const scrub = byId('scrub');
  const playButton = byId('play');
  const editor = byId('editor');
  const subject = byId('subject');
  const note = byId('note');
  const frameTime = 1000 * rate[1] / rate[0];
  const percent = f => (100 * f / Math.max(end, 1)) + '%';
  const audio = src ? byId('guide') : null;
  const multi = !!board.versions;
  const painters = [];
  if (board.images) {
    byId('status').textContent = 'Preparing local frames…';
    const pictures = board.images.map(src => {
      const image = new Image();
      image.src = src;
      return image;
    });
    try { await Promise.all(pictures.map(p => p.decode())); }
    catch { byId('status').textContent = 'Cannot decode the embedded pictures.'; return; }
    if (pictures.some(p => p.naturalWidth !== width || p.naturalHeight !== height)) {
      byId('status').textContent = 'Picture size does not match the cut.';
      return;
    }
    const ctx = screen.getContext('2d');
    renderer = () => frame => ctx.drawImage(pictures[frame.picture],0,0,width,height);
    project = (plan,f) => ({f, shot:plan.frames[f].shot, sample:plan.frames[f].sample, points:[]});
  }
  const selection = multi ? JSON.stringify(['studio-direction',location.pathname,versions[0].scene.id]) : '';
  const status = message => { if (multi) byId('status').textContent = message; };
  const hint = () => status(!audio && !cues.length ? 'Silent comparison. Switch at any frame.' : anchors ? 'Timing words only. No transcribed dialogue.' :
    'Switch at any frame. The guide track keeps playing.');
  let current = -1, take, plan, animation = null, captioned = multi && cues.length > 0, text = '';
  let recording = null, busy = false, record;
  scrub.max = end;
  for (const f of hits) {
    const pin = document.createElement('i');
    pin.style.left = percent(f);
    byId('marks').append(pin);
  }
  function image(i,f) {
    painters[i] ??= renderer(screen,versions[i]);
    painters[i](versions[i].frames[f]);
  }
  const sheet = multi ? makeSheet(versions,screen,image,select,seek) : null;

  function drawCaption(sample) {
    const cue = cues.find(({span}) => sample.f >= span[0] && sample.f < span[1]);
    text = captioned && cue ? cue.text : '';
    if (!text) return;
    const ctx = screen.getContext('2d');
    const size = Math.round(Math.min(width,height) * .056);
    const limit = width * .82;
    const lines = [];
    ctx.save();
    ctx.font = '700 ' + size + 'px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    for (const phrase of text.split('\n')) {
      let line = '';
      for (const word of phrase.split(/\s+/)) {
        const next = line ? line + ' ' + word : word;
        if (line && ctx.measureText(next).width > limit) { lines.push(line); line = word; }
        else line = next;
      }
      if (line) lines.push(line);
    }
    const row = size * 1.23;
    const w = Math.min(limit, Math.max(...lines.map(line => ctx.measureText(line).width))) + size;
    const h = lines.length * row + size * .45;
    // The reveal needs the lower third for the operator's face. Keep the
    // stamp action and the closing circle clear of type in the other shots.
    const y = cue.top ? height * .09 : height * .91 - h;
    ctx.fillStyle = '#111714ed';
    ctx.beginPath();
    ctx.roundRect((width-w)/2,y,w,h,size * .26);
    ctx.fill();
    ctx.fillStyle = '#fff6df';
    lines.forEach((line,i) => ctx.fillText(line,width/2,y+h/2+row*(i-(lines.length-1)/2),limit));
    ctx.restore();
  }
  function show(f, redraw = false) {
    if (!redraw && current === f) return;
    const sample = plan.frames[f];
    image(take,f);
    if (multi) {
      drawCaption(sample);
      if (plan.frames[current]?.shot !== sample.shot || redraw) sheet.active(take,f);
      recording?.copy();
    }
    current = f;
    scrub.value = f;
    byId('frame').textContent = 'F ' + String(f).padStart(3, '0') + ' / ' + end;
    byId('time').textContent = (f * frameTime / 1000).toFixed(2) + ' s';
    byId('active').textContent = [sample.shot, ...sample.active].join(' · ');
    byId('progress').style.width = percent(f);
  }
  function select(direction) {
    const i = versions.findIndex(p => p.direction === direction);
    if (i < 0) throw new RangeError('Unknown treatment');
    if (busy || editor.open) return;
    take = i;
    plan = versions[take];
    const {scene} = plan;
    byId('identity').textContent = [scene.id, plan.direction, 'v' + scene.revision].join('   ·   ');
    byId('limits').textContent = 'Illustrated 2D proxy. Native lighting, depth and motion blur are unverified. ' +
      (plan.approximations || []).map(a => typeof a === 'string' ? a : JSON.stringify(a)).join(' ');
    if (multi) {
      sheet.show(take);
      try { localStorage.setItem(selection,direction); }
      catch { location.hash = direction; }
    }
    show(Math.max(0,current),true);
  }
  function captions(on) {
    if (!multi || busy || !cues.length) return;
    captioned = !!on;
    byId('captions').setAttribute('aria-pressed',String(captioned));
    show(current,true);
  }
  function pause() {
    if (animation !== null) cancelAnimationFrame(animation);
    animation = null;
    audio?.pause();
    playButton.textContent = 'Play';
  }
  function seek(f) {
    if (!Number.isInteger(f) || f < 0 || f > end) throw new RangeError('Frame outside this cut');
    if (busy) return;
    pause();
    if (audio) audio.currentTime = f * frameTime / 1000;
    show(f);
  }
  function play() {
    if (animation !== null || editor.open) return;
    if (current === end) seek(0);
    const origin = performance.now() - current * frameTime;
    playButton.textContent = 'Pause';
    if (audio) audio.play().catch(error => {
      if (error.name === 'AbortError') return;
      pause();
      stopExport(false);
      status('Guide playback unavailable. ' + error.message);
    });
    // Re-sample the one media clock on every display tick. Switching views
    // never restarts it. Silent boards use the same mapping on a local clock.
    function tick(now) {
      const elapsed = audio ? audio.currentTime * 1000 : now - origin;
      const frame = Math.max(current,Math.floor(elapsed / frameTime + 1e-7));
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
    if (animation !== null) pause(); else play();
  }
  function advance() { seek(hits.find(f => f > current) ?? hits[0] ?? 0); }
  function step(delta) { seek(Math.max(0, Math.min(end, current + delta))); }
  function download(blob, filename) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  function exporting(value) {
    busy = value;
    for (const button of document.querySelectorAll('button:not(#export), #scrub')) button.disabled = busy;
    byId('mute').disabled = busy || !audio;
    byId('captions').disabled = busy || !cues.length;
    byId('captions').setAttribute('aria-pressed',String(captioned));
    byId('export').textContent = busy ? 'Cancel' : 'Save proxy';
  }
  async function stopExport(save) {
    if (!recording) return;
    const output = recording;
    recording = null;
    try {
      const result = await output.finish();
      if (save) {
        download(result.blob, plan.direction + '-proxy.' + result.extension);
        status('Proxy downloaded' + (audio && !audio.muted ? ' with guide audio.' : ' without sound.'));
      } else hint();
    } catch (error) { status('Export failed. ' + error.message); }
    finally { exporting(false); }
  }
  async function exportProxy() {
    if (busy) { pause(); return stopExport(false); }
    const muted = audio?.muted;
    seek(0);
    exporting(true);
    try {
      record ??= makeRecorder(screen,audio,rate);
      recording = await record();
      status('Recording ' + (muted || !audio ? 'silently' : 'with audio') + '. Keep this tab visible.');
      play();
    } catch (error) {
      exporting(false);
      status('Export failed. ' + error.message);
    }
  }

  playButton.onclick = screen.onclick = toggle;
  byId('back').onclick = () => step(-1);
  byId('step').onclick = () => step(1);
  byId('hit').onclick = advance;
  scrub.oninput = () => seek(scrub.valueAsNumber);
  scrub.onpointerdown = pause;
  document.addEventListener('keydown', event => {
    if (busy || editor.open || event.metaKey || event.altKey || event.ctrlKey) return;
    if (event.key === ' ' && event.target.tagName === 'BUTTON') return;
    if (event.key === ' ') toggle();
    else if (event.key === 'ArrowLeft') step(-1);
    else if (event.key === 'ArrowRight') step(1);
    else if (event.key === 'Home') seek(0);
    else if (event.key === 'End') seek(end);
    else if (event.key.toLowerCase() === 'n') advance();
    else if (multi && /^[123]$/.test(event.key) && versions[Number(event.key)-1]) select(versions[Number(event.key)-1].direction);
    else if (multi && event.key.toLowerCase() === 'c') captions(!captioned);
    else return;
    event.preventDefault();
  });
  let at;
  byId('mark').onclick = () => {
    pause();
    at = plan.frames[current];
    byId('anchor').textContent = 'Frame ' + at.f + ' · ' + at.shot;
    subject.replaceChildren();
    const ids = [...at.active, ...at.pages.map(p => p.id), ...plan.scene.objects.map(o => o.id)];
    for (const id of new Set(ids)) subject.add(new Option(id, id));
    note.value = '';
    byId('save').disabled = true;
    editor.showModal();
  };
  note.oninput = () => { byId('save').disabled = !note.value.trim(); };
  byId('cancel').onclick = () => editor.close();
  byId('save').onclick = () => {
    if (!note.value.trim()) { note.focus(); return; }
    const mark = {
      schema: 1, kind: 'frame-note', scene: plan.scene.id, revision: plan.scene.revision,
      hash: plan.hash, direction: plan.direction, frame: at.f, shot: at.shot,
      object: subject.value, text: note.value.trim()
    };
    download(new Blob([JSON.stringify(mark,null,2)],{type:'application/json'}),'frame-' + at.f + '.json');
    editor.close();
  };
  let initial;
  if (multi) {
    if (audio) {
      audio.onerror = () => status('Cannot decode the embedded guide audio.');
      audio.src = src;
      byId('mute').onclick = () => {
        audio.muted = !audio.muted;
        byId('mute').textContent = audio.muted ? 'Sound off' : 'Sound on';
        status(audio.muted ? 'Muted. The saved proxy will be silent.' : 'Guide audio will be included.');
      };
    } else byId('mute').textContent = 'Silent';
    byId('export').onclick = exportProxy;
    byId('captions').onclick = () => captions(!captioned);
    exporting(false);
    hint();
    try { initial = localStorage.getItem(selection); }
    catch { initial = location.hash.slice(1); }
  }
  window.studio = Object.freeze({
    seek, play, pause, select, captions,
    get frame() { return current; },
    get direction() { return plan.direction; },
    get caption() { return text; },
    get cache() { return sheet?.stats; },
    landmarks: (f = current) => project(plan,f)
  });
  select(versions.some(p => p.direction === initial) ? initial : versions[0].direction);
}
