#!/usr/bin/env node
// The accepted proof videos, pinned: which render Joe accepted for each proven recipe, and a fixed copy of it.
//
//   node tools/channel-learner/proof-videos.mjs record [--ids a,b] [--video <id>=<path>] [--replace]
//   node tools/channel-learner/proof-videos.mjs sync [--out ~/Assets/comp-room-studies/proofs]
//   node tools/channel-learner/proof-videos.mjs check
//
// record: for each proven recipe in the drafts' catalog with no entry yet (or the --ids given), pins the render in its
//   proof folder (the folder of its still in proof-stills.json: build.mov, else build.mp4) with its sha256, and the
//   tutorial's reference.mp4 beside it, in product/arsenal-drafts/proof-videos.json. A proof saved as a still only is
//   pinned as a still. --video names the render for one recipe when it is somewhere else. An entry already there is
//   never changed without --replace: a later rebuild in the same folder must not become the accepted proof.
// sync: makes the fixed copies the Comp Room Shelf plays, <out>/<id>.mp4 (H.264, full size) and <out>/refs/<id>.mp4,
//   and <out>/index.json. A copy is made only from a source whose sha256 still matches the pin; a source changed since
//   is left alone and flagged, and a copy already made survives its source being moved or deleted.
// check: exit 1 when a proven recipe has no pin or a pinned source has changed; the list says which.
// Paths in the manifest are relative to the repository root, through quality/renders/channel-study.

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DRAFTS = 'product/arsenal-drafts';
export const MANIFEST = `${DRAFTS}/proof-videos.json`;
export const OUT = path.join(os.homedir(), 'Assets', 'comp-room-studies', 'proofs');

const readJSON = (p, fallback) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : fallback);
const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
export const saveJSON = (p, o) => fs.writeFileSync(p, JSON.stringify(sorted(o), null, 1) + '\n');

export function sha256File(p) {
  const h = crypto.createHash('sha256');
  const fd = fs.openSync(p, 'r');
  const buf = Buffer.alloc(1 << 20);
  try { for (let n; (n = fs.readSync(fd, buf, 0, buf.length, null)) > 0;) h.update(buf.subarray(0, n)); } finally { fs.closeSync(fd); }
  return h.digest('hex');
}

/** The proven recipes in the drafts' catalog, by the id the shipped catalog and the shelf use. */
export function provenIds(catalog) {
  return (catalog.recipes || catalog.entries || [])
    .filter((r) => (r.level || 'recipe') === 'recipe' && /^proven\b/.test(String(r.status || '')))
    .map((r) => r.id);
}

/** The render and reference in a proof folder (repo-relative paths), or nulls. */
export function proofFiles(dir, root = ROOT) {
  const has = (f) => fs.existsSync(path.join(root, dir, f));
  const video = ['build.mov', 'build.mp4'].find(has);
  return { video: video ? `${dir}/${video}` : null, reference: has('reference.mp4') ? `${dir}/reference.mp4` : null };
}

/**
 * Pin renders. Returns { manifest, added: [id], kept: [id], refused: [{ id, why }] }.
 * opts: { catalog, stills (proof-stills.json), manifest, ids?, videoFor? { id: path }, replace?, root?, today? }
 */
export function record({ catalog, stills, manifest = {}, ids, videoFor = {}, replace = false, root = ROOT, today = new Date().toISOString().slice(0, 10) }) {
  const proven = new Set(provenIds(catalog));
  const want = ids?.length ? ids : [...proven];
  const out = { ...manifest }, added = [], kept = [], refused = [];
  for (const id of want) {
    if (!proven.has(id)) { refused.push({ id, why: 'not proven in the drafts' }); continue; }
    if (out[id] && !replace) { kept.push(id); continue; }
    const still = stills[id] || null;
    const dir = still ? path.dirname(still) : null;
    const found = dir ? proofFiles(dir, root) : { video: null, reference: null };
    const video = videoFor[id] || found.video;
    if (video) {
      if (!fs.existsSync(path.join(root, video))) { refused.push({ id, why: `no file at ${video}` }); continue; }
      out[id] = { video, sha256: sha256File(path.join(root, video)), reference: found.reference, ...(still ? { still } : {}), recorded: today };
    } else if (still) {
      out[id] = { still, recorded: today };
    } else { refused.push({ id, why: 'no proof render and no still' }); continue; }
    added.push(id);
  }
  return { manifest: out, added, kept, refused };
}

function ffmpeg(args) { execFileSync('ffmpeg', ['-y', '-v', 'error', ...args], { stdio: ['ignore', 'ignore', 'pipe'] }); }

/** Default copy: H.264 at the render's own size (even), no sound; references at most 1280 on the long side. */
export function transcode(src, dst, { reference = false } = {}) {
  const tmp = dst.replace(/\.mp4$/, '.part.mp4');
  const vf = reference ? "scale='if(gt(iw,ih),min(1280,iw),-2)':'if(gt(iw,ih),-2,min(1280,ih))'" : 'scale=trunc(iw/2)*2:trunc(ih/2)*2';
  ffmpeg(['-i', src, '-map', '0:v:0', '-an', '-vf', vf, '-c:v', 'libx264', '-crf', reference ? '23' : '20', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tmp]);
  fs.renameSync(tmp, dst);
}

/**
 * Make the fixed copies and index.json in `out`. Returns { index, report: [{ id, state }] } where state is
 * copied | current | still | source-changed | source-missing (a copy made before is kept in the last two).
 */
export function sync({ manifest, out = OUT, root = ROOT, copy = transcode }) {
  fs.mkdirSync(path.join(out, 'refs'), { recursive: true });
  const prev = readJSON(path.join(out, 'index.json'), { recipes: {} }).recipes || {};
  const recipes = {}, report = [];
  // The proof folder under channel-study (<study>/proof/<nn>), from the reference, the render or the still.
  const dirOf = (p) => (p && !p.includes('/proof/mobile/') ? path.dirname(p).replace(/^.*?channel-study\//, '') : null);
  for (const [id, e] of Object.entries(manifest)) {
    const proofDir = dirOf(e.reference) || dirOf(e.video) || dirOf(e.still);
    if (!e.video) { recipes[id] = { video: null, still: true, proofDir, recorded: e.recorded }; report.push({ id, state: 'still' }); continue; }
    const src = path.join(root, e.video), dst = path.join(out, `${id}.mp4`);
    const have = fs.existsSync(dst) && prev[id]?.sha256 === e.sha256;
    let state;
    if (!fs.existsSync(src)) state = 'source-missing';
    else if (sha256File(src) !== e.sha256) state = 'source-changed';
    else if (have) state = 'current';
    else { copy(src, dst); state = 'copied'; }
    const made = fs.existsSync(dst) && (state === 'copied' || state === 'current' || prev[id]?.sha256 === e.sha256);
    let ref = null;
    if (e.reference) {
      const rsrc = path.join(root, e.reference), rdst = path.join(out, 'refs', `${id}.mp4`);
      if (!fs.existsSync(rdst) && fs.existsSync(rsrc)) copy(rsrc, rdst, { reference: true });
      if (fs.existsSync(rdst)) ref = `refs/${id}.mp4`;
    }
    recipes[id] = { video: made ? `${id}.mp4` : null, sha256: e.sha256, ref, proofDir, recorded: e.recorded, ...(state.startsWith('source') ? { [state === 'source-changed' ? 'sourceChanged' : 'sourceMissing']: true } : {}) };
    report.push({ id, state });
  }
  const index = { note: 'Written by tools/channel-learner/proof-videos.mjs sync from product/arsenal-drafts/proof-videos.json. Do not edit.', recipes: sorted(recipes) };
  fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index, null, 1) + '\n');
  return { index, report };
}

/** Problems: proven recipes with no pin, and pinned sources that changed. Missing sources are listed apart. */
export function check({ catalog, manifest, root = ROOT }) {
  const unpinned = provenIds(catalog).filter((id) => !manifest[id]);
  const changed = [], missing = [];
  for (const [id, e] of Object.entries(manifest)) {
    if (!e.video) continue;
    const src = path.join(root, e.video);
    if (!fs.existsSync(src)) missing.push(id);
    else if (sha256File(src) !== e.sha256) changed.push(id);
  }
  return { unpinned, changed, missing };
}

function main(argv) {
  const [cmd, ...rest] = argv;
  const opt = (name) => { const i = rest.indexOf(name); return i >= 0 ? rest[i + 1] : undefined; };
  const all = (name) => rest.flatMap((a, i) => (a === name ? [rest[i + 1]] : []));
  const catalog = readJSON(path.join(ROOT, DRAFTS, 'catalog.json'), { recipes: [] });
  const manifestPath = path.join(ROOT, MANIFEST);
  const manifest = readJSON(manifestPath, {});
  if (cmd === 'record') {
    const stills = readJSON(path.join(ROOT, DRAFTS, 'proof-stills.json'), {});
    const videoFor = Object.fromEntries(all('--video').map((s) => [s.slice(0, s.indexOf('=')), s.slice(s.indexOf('=') + 1)]));
    const ids = opt('--ids')?.split(',').filter(Boolean);
    const r = record({ catalog, stills, manifest, ids, videoFor, replace: rest.includes('--replace') });
    saveJSON(manifestPath, r.manifest);
    console.log(JSON.stringify({ added: r.added.length, kept: r.kept.length, refused: r.refused }));
    return r.refused.length ? 1 : 0;
  }
  if (cmd === 'sync') {
    const out = (opt('--out') || OUT).replace(/^~(?=\/)/, os.homedir());
    const { report } = sync({ manifest, out });
    const count = (s) => report.filter((r) => r.state === s).map((r) => r.id);
    const flagged = [...count('source-changed'), ...count('source-missing')];
    console.log(JSON.stringify({ out, copied: count('copied').length, current: count('current').length, still: count('still').length, sourceChanged: count('source-changed'), sourceMissing: count('source-missing') }));
    return flagged.length ? 1 : 0;
  }
  if (cmd === 'check') {
    const r = check({ catalog, manifest });
    console.log(JSON.stringify(r));
    return r.unpinned.length || r.changed.length ? 1 : 0;
  }
  console.error('usage: proof-videos.mjs record [--ids a,b] [--video id=path] [--replace] | sync [--out dir] | check');
  return 2;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
