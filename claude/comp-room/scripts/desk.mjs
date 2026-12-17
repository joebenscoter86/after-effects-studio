// Generated from the local director entry. Edit plugin/studio/.

// ../studio/desk.mjs
import { lstatSync as lstatSync11, readFileSync as readFileSync11, writeFileSync as writeFileSync9, unlinkSync as unlinkSync3 } from "node:fs";
import { dirname as dirname5, resolve as resolve13 } from "node:path";

// ../studio/standard.mjs
import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync, writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { resolve } from "node:path";

// ../studio/portrait.mjs
import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
var execute = promisify(execFile);
function refuse(message, exitCode = 2) {
  throw Object.assign(new Error(message), { exitCode });
}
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
  const frames2 = Number(count);
  if (!Number.isInteger(w) || !Number.isInteger(h) || w <= 0 || h <= 0 || w % 2 || h % 2 || w > 8192 || h > 8192 || !Number.isSafeInteger(frames2) || frames2 < 1 || !/^\d+\/\d+$/.test(rate) || rate !== nominal || rate.split("/").some((n) => !Number.isSafeInteger(+n) || +n <= 0) || sar && sar !== "1:1" || side.some((s) => s.rotation))
    refuse("Use an upright, square-pixel, constant-rate MOV or MP4 with even dimensions and a known frame count.");
  let filters = [];
  if (region2 !== void 0) {
    if (!/^\d+,\d+,\d+,\d+$/.test(region2)) refuse("Expected --region x,y,width,height in source pixels.");
    const [x, y, width2, height2] = region2.split(",").map(Number);
    if (!width2 || !height2 || x + width2 > w || y + height2 > h) refuse("The matte region must fit inside the source.");
    filters = ["crop=" + [width2, height2, x, y].join(":"), "pad=" + [w, h, x, y, "black"].join(":")];
  }
  return { w, h, frames: frames2, rate, filters };
}

// ../studio/spot.mjs
import { createHash } from "node:crypto";
import { promisify as promisify2 } from "node:util";
import { execFile as execFile2 } from "node:child_process";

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
function writePcm16(pcm2, hz, channels) {
  const bytes2 = pcm2.length * 2;
  const wav = Buffer.alloc(44 + bytes2);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + bytes2, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(channels, 22);
  wav.writeUInt32LE(hz, 24);
  wav.writeUInt32LE(hz * channels * 2, 28);
  wav.writeUInt16LE(channels * 2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(bytes2, 40);
  for (let i = 0; i < pcm2.length; i++) wav.writeInt16LE(pcm2[i], 44 + 2 * i);
  return wav;
}

// ../studio/spot.mjs
var run = promisify2(execFile2);
var need = (ok, reason) => {
  if (!ok) throw new TypeError(reason);
};
var sha = (data) => createHash("sha256").update(data).digest("hex");
var seal = (data) => ({ ...data, hash: sha(JSON.stringify(data)) });
function verify(value, kind) {
  const { hash: hash2, ...rest } = value ?? {};
  need(
    rest.schema === 1 && rest.kind === kind && sha(JSON.stringify(rest)) === hash2,
    "Changed or missing " + kind + ". Return to the original inputs."
  );
}
var print = (o) => JSON.stringify(o, null, 2) + "\n";

// ../studio/standard.mjs
var need2 = (ok, s) => {
  if (!ok) throw new TypeError(s);
};
var id = (x) => typeof x === "string" && /^[a-z][a-z0-9-]{0,59}$/.test(x);
var line = (x) => typeof x === "string" && x.trim() && x.length <= 600 && !/[\x00-\x1f]/.test(x);
var fields = ["owner", "project", "medium", "context"];
function check(book, job, now) {
  need2(book?.schema === 1 && fields.every((k) => id(book[k]) && book[k] === job[k]), "Use references for this owner, project, medium and context");
  need2(typeof book.until === "string" && Date.parse(book.until) > now, "Renew expired reference permission");
  const clips = book.clips;
  need2(
    Array.isArray(clips) && clips.length > 0 && clips.length <= 6 && new Set(clips.map((c) => c.id)).size === clips.length,
    "Select one to six distinct excerpts"
  );
  for (const c of clips) need2(id(c.id) && [c.basis, c.observe, c.limit].every(line) && Array.isArray(c.span) && c.span.length === 2 && c.span.every(Number.isSafeInteger) && c.span[0] >= 0 && c.span[0] < c.span[1], "Name the excerpt, frame range, basis, observation and transfer limit");
}
function bytes(file, limit2 = 64e6) {
  const f = lstatSync(file);
  need2(f.isFile() && f.size > 0 && f.size <= limit2, "Use a small regular reference file");
  return readFileSync(file);
}
var call = (cmd, args) => execFileSync(
  cmd,
  ["-v", "error", "-protocol_whitelist", "file", "-f", "mov", ...args],
  { stdio: ["ignore", "pipe", "pipe"], timeout: 9e4, maxBuffer: 1e6 }
);
function probe(path2) {
  return format(JSON.parse(call("ffprobe", ["-select_streams", "v:0", "-show_streams", "-of", "json", path2])).streams[0]);
}
function references(spec, dir, out, now = Date.now()) {
  check(spec, spec, now);
  const inputs = spec.clips.map((c) => {
    const path2 = resolve(dir, c.file);
    need2(lstatSync(path2).isFile(), "Use a local MOV or MP4");
    const { rate, frames: frames2 } = probe(path2), [n, d] = rate.split("/").map(Number), [start, end] = c.span;
    need2(end <= frames2 && (end - start) * d / n <= 15, "Choose up to 15 seconds within the source");
    return { path: path2, rate, start, end, n, d };
  });
  mkdirSync(out, { mode: 448 });
  const clips = inputs.map(({ path: path2, rate, start, end, n, d }, i) => {
    const { id: id5, basis: basis2, observe: observe2, limit: limit2, span: span5 } = spec.clips[i], dest = resolve(out, id5 + ".mp4");
    call("ffmpeg", [
      "-nostdin",
      "-xerror",
      "-n",
      "-i",
      path2,
      "-map",
      "0:v:0",
      "-map",
      "0:a:0?",
      "-map_metadata",
      "-1",
      "-map_chapters",
      "-1",
      "-vf",
      "trim=start_frame=" + start + ":end_frame=" + end + ",setpts=PTS-STARTPTS",
      "-af",
      "atrim=start=" + start * d / n + ":end=" + end * d / n + ",asetpts=PTS-STARTPTS",
      "-c:v",
      "libx264",
      "-crf",
      "16",
      "-preset",
      "veryfast",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      dest
    ]);
    chmodSync(dest, 384);
    const copy = probe(dest);
    need2(copy.frames === end - start && copy.rate === rate, "Check the excerpt clock");
    return { id: id5, basis: basis2, observe: observe2, limit: limit2, span: span5, rate, digest: sha(bytes(dest)) };
  });
  const { owner, project, medium, context, until } = spec;
  const book = seal({ schema: 1, kind: "reference-reel", owner, project, medium, context, until, clips });
  writeFileSync(resolve(out, "reel.json"), print(book), { mode: 384, flag: "wx" });
  return book.hash;
}
function openReel(ref, job, dir, now = Date.now(), copyTo) {
  need2(line(ref?.folder) && typeof ref.hash === "string", "Point to the private reference folder and its hash");
  const root = resolve(dir, ref.folder);
  need2(lstatSync(root).isDirectory(), "Select a real reference folder");
  const data = bytes(resolve(root, "reel.json"), 64e3), book = JSON.parse(data);
  verify(book, "reference-reel");
  need2(book.hash === ref.hash, "Recheck the reference version");
  check(book, job, now);
  if (copyTo) mkdirSync(copyTo, { mode: 448 });
  for (const c of book.clips) {
    const file = c.id + ".mp4", movie2 = bytes(resolve(root, file));
    need2(sha(movie2) === c.digest, "Changed reference movie");
    if (copyTo) writeFileSync(resolve(copyTo, file), movie2, { flag: "wx", mode: 384 });
  }
  if (copyTo) writeFileSync(resolve(copyTo, "reel.json"), data, { flag: "wx", mode: 384 });
  return book;
}
function qualify(pair, scope2, dir, now) {
  const review = pair.review;
  need2(review?.independent === true && ["original", "house"].includes(review.mode), "Get an independent craft review before prediction");
  let book;
  if (review.mode === "house" || pair.references !== void 0) {
    need2(
      review.mode === "house" && pair.references?.hash && review.reel === pair.references.hash,
      "Judge against the same reference reel the artist received"
    );
    book = openReel(pair.references, scope2, dir, now);
  } else need2(review.reel === void 0, "Supply the reference folder for a house comparison");
  const held = [];
  for (const t of pair.treatments) {
    const r = review[t.id];
    need2(r && r.digest === t.digest, "Review the exact export for each side");
    need2(
      ["pass", "hold"].includes(r.verdict) && [r.action, r.continuity, r.finish].every(line),
      "Record the action, handoff, finish and decision for each export"
    );
    if (book) need2(book.clips.some((c) => c.id === r.example) && line(r.comparison), "Compare each export with a specific excerpt");
    if (r.verdict === "hold") held.push(t.id);
  }
  need2(!held.length, "Hold " + pair.id + " (" + held.sort().join(", ") + "). Rework before inviting a choice.");
  return { mode: review.mode, reel: book?.hash ?? null, until: book?.until ?? null, review: sha(JSON.stringify(review)) };
}

// ../studio/desk.mjs
import { fileURLToPath as fileURLToPath4 } from "node:url";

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
function decisions(profile, scope2) {
  if (profile === void 0) return [];
  if (profile?.schema !== 1 || !scoped(profile)) throw new TypeError("Expected a scoped schema 1 preference file.");
  if (profile.owner !== scope2.owner || profile.project !== scope2.project) return [];
  if (!Array.isArray(profile.decisions)) throw new TypeError("Expected a list of decisions.");
  for (const vote of profile.decisions) {
    if (!ids(vote?.comparison) || vote.comparison.length < (vote.pick === null ? 1 : 2) || !(vote.pick === null || vote.comparison.includes(vote.pick)) || typeof vote.reason !== "string" || !vote.reason.trim() || !Number.isFinite(vote.confidence) || vote.confidence <= 0 || vote.confidence > 1 || !ids(vote.prefer) || !ids(vote.avoid) || overlaps(vote.prefer, vote.avoid) || !(vote.prefer.length || vote.avoid.length) || vote.pick === null && vote.prefer.length) {
      throw new TypeError("A decision needs a comparison, pick or null, reason, confidence and explicit traits. A rejection can only record traits to avoid.");
    }
  }
  return profile.decisions;
}
function rank(treatments, preferences, constraints) {
  if (!scoped(constraints)) throw new TypeError("Specify the current owner and project.");
  const { require: required = [], exclude = [] } = constraints;
  if (!ids(required) || !ids(exclude) || overlaps(required, exclude))
    throw new TypeError("Required and excluded traits must be distinct.");
  if (!Array.isArray(treatments) || !treatments.length || !ids(treatments.map((t) => t?.id)))
    throw new TypeError("Expected treatments with distinct ids.");
  const votes = decisions(preferences, constraints);
  const ranking = [], excluded = [];
  for (const { id: id5, fit, traits } of treatments) {
    if (!ids(traits) || !Number.isFinite(fit) || fit < 0 || fit > 100)
      throw new TypeError("Each treatment needs distinct traits and a brief fit from 0 to 100.");
    if (!required.every((tag) => traits.includes(tag)) || overlaps(traits, exclude)) {
      excluded.push(id5);
      continue;
    }
    let preference = 0;
    for (const vote of votes) {
      if (overlaps(traits, vote.avoid)) preference -= vote.confidence;
      else if (overlaps(traits, vote.prefer)) preference += vote.confidence;
    }
    ranking.push({ id: id5, fit, preference });
  }
  ranking.sort((a, b) => b.fit - a.fit || b.preference - a.preference);
  return { schema: 1, ranking, excluded };
}

// ../studio/taste-ledger.mjs
var need3 = (ok, s) => {
  if (!ok) throw new TypeError(s);
};
var id2 = (v) => typeof v === "string" && /^[a-z][a-z0-9-]{0,59}$/.test(v);
var text = (x) => typeof x === "string" && x.trim() && x.length <= 550 && !/[\x00-\x1f]/.test(x);
var date = (x) => typeof x === "string" && Number.isFinite(Date.parse(x)) && new Date(x).toISOString() === x;
var same = (a, b) => a.owner === b.owner && a.project === b.project;
var scope = (p) => id2(p?.owner) && id2(p.project);
var validHash = (h) => typeof h === "string" && /^[0-9a-f]{64}$/.test(h);
var basis = ["explicit", "inferred"];
var axes = ["fit", "craft", "post", "comprehension", "technical"];
var instructions = ["prefer", "avoid"];
var time = (t) => new Date(t).toISOString();
function status(log) {
  verify(log, "creator-history");
  need3(scope(log) && Array.isArray(log.events) && log.events.length <= 500, "Use a private scoped history");
  const all = /* @__PURE__ */ new Set(), active2 = /* @__PURE__ */ new Map(), sources = /* @__PURE__ */ new Set();
  let enabled = true;
  for (const e of log.events) {
    need3(id2(e.id) && !all.has(e.id) && date(e.at), "Each event needs a distinct ID and date");
    all.add(e.id);
    if (e.action === "note") {
      need3(
        [e.medium, e.context, e.area, e.trait, e.source].every(id2) && axes.includes(e.axis) && basis.includes(e.basis) && instructions.includes(e.vote) && text(e.reason) && text(e.direction) && Number.isFinite(e.confidence) && e.confidence > 0 && e.confidence <= 1 && date(e.until) && e.until > e.at,
        "Name the evidence, scope, axis, trait, confidence, reason, direction and expiry"
      );
      const key2 = [e.source, e.axis, e.medium, e.context, e.trait].join("/");
      need3(!sources.has(key2), "Do not count the same observation twice");
      sources.add(key2);
      active2.set(e.id, { e, key: key2 });
    } else if (e.action === "undo") {
      need3(text(e.reason) && active2.has(e.target), "Undo a current observation by ID with a reason");
      sources.delete(active2.get(e.target).key);
      active2.delete(e.target);
    } else {
      need3(text(e.reason) && e.action === (enabled ? "disable" : "enable"), "Change the current state with a reason");
      enabled = !enabled;
    }
  }
  return { enabled, active: [...active2.values()].map((x) => x.e) };
}
function recordTaste(input3, prior, now = Date.now()) {
  need3(input3?.schema === 1 && scope(input3) && Array.isArray(input3.events) && input3.events.length, "Provide scoped events");
  if (prior) {
    status(prior);
    need3(same(prior, input3) && input3.previous === prior.hash, "Use the latest history for this owner and project");
  } else need3(!input3.previous, "Missing history");
  const events = [...prior?.events ?? [], ...input3.events.map((e) => ({ ...e, at: time(now) }))];
  const next = seal({
    schema: 1,
    kind: "creator-history",
    owner: input3.owner,
    project: input3.project,
    previous: prior?.hash ?? null,
    events
  });
  status(next);
  return next;
}
function effective(history, scope2, now) {
  if (!history || !same(history, scope2)) return [];
  const { enabled, active: active2 } = status(history);
  if (!enabled) return [];
  const rows = active2.filter((r) => r.axis === "fit" && r.medium === scope2.medium && r.context === scope2.context && r.at <= time(now) && r.until > time(now) && r.basis === "explicit" && r.confidence >= 0.65);
  const seen = /* @__PURE__ */ new Set(), result = [];
  for (const r of rows.sort((a, b) => b.confidence - a.confidence)) {
    if (seen.has(r.trait) || rows.some((other) => other.trait === r.trait && other.vote !== r.vote)) continue;
    seen.add(r.trait);
    result.push(r);
  }
  return result;
}
function weigh(job, history, now = Date.now()) {
  const q = job?.constraints;
  need3(job?.schema === 1 && scope(q) && id2(q.medium) && id2(q.context), "Set owner, project, medium and context");
  const rules = effective(history, q, now);
  const decisions2 = rules.map((r) => ({
    comparison: ["preferred", "other"],
    pick: "preferred",
    reason: r.reason,
    confidence: r.confidence,
    prefer: r.vote === "prefer" ? [r.trait] : [],
    avoid: r.vote === "avoid" ? [r.trait] : []
  }));
  const ranked = rank(job.treatments, { schema: 1, owner: q.owner, project: q.project, decisions: decisions2 }, q);
  need3(q.compare === void 0 || ["ideas", "execution"].includes(q.compare), "Compare ideas or execution");
  let options2 = ranked.ranking;
  if (q.compare === "ideas") {
    const labels = new Map(job.treatments.map((t) => [t.id, t.premise])), seen = /* @__PURE__ */ new Set();
    options2 = options2.filter((t) => {
      const premise = labels.get(t.id);
      need3(id2(premise), "Name the shared action or payoff of each eligible idea");
      if (seen.has(premise)) return false;
      seen.add(premise);
      return true;
    });
    ranked.shortlist = options2.map((t) => t.id);
    if (options2.length < 2) ranked.repitch = "Pitch a different action or payoff that meets the brief.";
  }
  const [first, next] = options2;
  const tied = next && next.fit === first.fit && Math.abs(next.preference - first.preference) < 0.2;
  const pick = ranked.repitch || !first || tied ? null : first.id;
  return { ...ranked, pick, active: rules.map((e) => e.id) };
}
function guidance(job, history, now = Date.now()) {
  const q = job?.constraints;
  need3(scope(q) && id2(q.medium) && id2(q.context) && Array.isArray(job.treatments), "Use a scoped comparison");
  const { pick, repitch, shortlist } = weigh(job, history, now);
  need3(!repitch, repitch);
  const winning = job.treatments.find((r) => r.id === pick);
  const rows = effective(history, q, now).filter((r) => winning && r.vote === "prefer" === winning.traits.includes(r.trait) && !(q.require ?? []).includes(r.trait) && !(q.exclude ?? []).includes(r.trait) && job.treatments.some((t) => (!shortlist || shortlist.includes(t.id)) && t.traits.includes(r.trait)));
  need3(rows.length, "No supported direction. Commission without a profile.");
  const group = Map.groupBy(rows, (r) => r.area);
  const preferences = [...group].map(([area, rs]) => ({
    area,
    basis: "explicit",
    direction: rs.map((r) => r.direction).join(" "),
    evidence: rs.map((r) => r.id).join(", ")
  }));
  need3(preferences.length <= 24 && preferences.every((p) => p.direction.length <= 800), "Use fewer directions");
  return {
    schema: 1,
    kind: "creator-profile",
    owner: q.owner,
    project: q.project,
    medium: q.medium,
    context: q.context,
    revision: history.events.length,
    history: history.hash,
    until: rows.map((r) => r.until).sort()[0],
    preferences
  };
}
function predict(trial, history, now = Date.now(), dir = process.cwd()) {
  need3(trial?.schema === 1 && scope(trial) && id2(trial.id) && Array.isArray(trial.pairs) && trial.pairs.length >= 1 && trial.pairs.length <= 24, "Use one to twenty-four blind pairs");
  const seen = /* @__PURE__ */ new Set(), movies = /* @__PURE__ */ new Set();
  const pairs = trial.pairs.map((p) => {
    need3(id2(p.id) && !seen.has(p.id) && text(p.brief) && ["vertical", "wide"].includes(p.format) && p.treatments?.length === 2 && p.treatments.map((x) => x.id).sort().join("/") === "a/b", "Use unique A/B pairs");
    seen.add(p.id);
    const clips = ["a", "b"].map((k) => p.treatments.find((t) => t.id === k).digest);
    for (const h of clips) {
      need3(validHash(h) && !movies.has(h), "Pin distinct movies by digest");
      movies.add(h);
    }
    const job = { schema: 1, treatments: p.treatments, constraints: {
      ...p.constraints,
      owner: trial.owner,
      project: trial.project,
      context: p.context,
      medium: p.medium
    } };
    const craft = qualify(p, job.constraints, dir, now);
    const neutral = weigh(job, null, now), personal = weigh(job, history, now);
    need3(neutral.ranking.length === 2, "Both sides must meet the brief");
    need3(!neutral.repitch, neutral.repitch);
    const editor = p.editor ?? null;
    need3(!editor || ["a", "b", null].includes(editor.pick) && text(editor.reason), "Check the independent choice");
    return {
      id: p.id,
      format: p.format,
      clips,
      craft,
      brief: p.brief,
      editor,
      briefPick: neutral.pick,
      neutral: neutral.pick ?? editor?.pick ?? null,
      personal: personal.pick,
      active: personal.active
    };
  });
  return seal({
    schema: 1,
    kind: "private-prediction",
    owner: trial.owner,
    project: trial.project,
    id: trial.id,
    at: time(now),
    input: sha(JSON.stringify(trial)),
    history: history && same(history, trial) ? history.hash : null,
    pairs
  });
}
function summary(rows, mode) {
  const counts = { wins: 0, losses: 0, ties: 0, neither: 0, skipped: 0, abstained: 0, belowBar: 0 };
  for (const r of rows) counts[r[mode]]++;
  const n = counts.wins + counts.losses;
  if (!n) return { ...counts, called: n, wilson95: null };
  const p = counts.wins / n, z = 1.95996398454, q = z * z / n;
  const half = z * Math.sqrt((p * (1 - p) + q / 4) / n);
  return { ...counts, called: n, wilson95: [-1, 1].map((s) => +((p + q / 2 + s * half) / (1 + q)).toFixed(4)) };
}
function compare(rows) {
  const counts = {
    bothRight: 0,
    bothWrong: 0,
    personalRight: 0,
    neutralRight: 0,
    personalOnly: 0,
    neutralOnly: 0,
    bothAbstained: 0
  };
  let decisive = 0;
  for (const { personal: p, neutral: n } of rows) {
    if (!["wins", "losses", "abstained"].includes(p)) continue;
    decisive++;
    if (p === "abstained") counts[n === "abstained" ? "bothAbstained" : "neutralOnly"]++;
    else if (n === "abstained") counts.personalOnly++;
    else if (p === n) counts[p === "wins" ? "bothRight" : "bothWrong"]++;
    else counts[p === "wins" ? "personalRight" : "neutralRight"]++;
  }
  const shared = counts.personalRight + counts.neutralRight + counts.bothRight + counts.bothWrong;
  return { decisive, shared, ...counts };
}
function scoreTrial(plan, votes) {
  verify(plan, "private-prediction");
  need3(votes?.kind === "blind-ballot" && votes.schema === 1 && votes.trial === plan.hash && Array.isArray(votes.answers) && votes.answers.length > 0 && votes.answers.length <= plan.pairs.length, "Use a matching ballot with at least one answer");
  const answers = new Map(votes.answers.map((row) => {
    if (row?.position === void 0) return [row?.id, row];
    const { position, ...choice } = row;
    need3(
      row.id === void 0 && Number.isInteger(position) && position >= 1 && position <= plan.pairs.length,
      "Identify each pair once by position or ID"
    );
    const id5 = plan.pairs[position - 1].id;
    return [id5, { id: id5, ...choice }];
  }));
  const pending = plan.pairs.filter((p) => !answers.has(p.id)).map((p) => p.id);
  need3(votes.answers.length + pending.length === plan.pairs.length, "Use a single answer per registered pair");
  const results = plan.pairs.filter((p) => answers.has(p.id)).map((pair) => {
    const choice = answers.get(pair.id);
    const valid = ["a", "b", "tie", "neither", "skip"];
    need3((choice.craft === "neither" || valid.includes(choice.fit)) && (!choice.reason || text(choice.reason)) && axes.every((k) => choice[k] === void 0 || valid.includes(choice[k])), "Each pair needs a fit vote or a craft rejection");
    const { fit } = choice;
    const outcome = (pick) => choice.craft === "neither" ? "belowBar" : fit === "skip" ? "skipped" : fit === "neither" ? "neither" : fit === "tie" ? "ties" : !pick ? "abstained" : pick === fit ? "wins" : "losses";
    return {
      id: pair.id,
      format: pair.format,
      personal: outcome(pair.personal),
      neutral: outcome(pair.neutral),
      ...pending.length ? {} : { forecast: { personal: pair.personal, neutral: pair.neutral } },
      choice
    };
  });
  return seal({
    schema: 1,
    kind: "choice-results",
    trial: plan.hash,
    n: results.length,
    pending,
    results,
    personal: summary(results, "personal"),
    neutral: summary(results, "neutral"),
    paired: compare(results),
    formats: Object.fromEntries([...Map.groupBy(results, (r) => r.format)].map(([format2, rows]) => [format2, { n: rows.length, personal: summary(rows, "personal"), neutral: summary(rows, "neutral"), paired: compare(rows) }])),
    limits: "Compare accuracy only on shared calls. Intervals describe called A/B choices only. Small and related examples limit inference. No approval, profile update or release."
  });
}

// ../studio/blind-screen.mjs
import {
  lstatSync as lstatSync2,
  readFileSync as readFileSync2,
  openSync,
  readSync,
  closeSync,
  writeFileSync as writeFileSync2,
  mkdirSync as mkdirSync2,
  copyFileSync,
  constants,
  chmodSync as chmodSync2,
  unlinkSync,
  rmdirSync
} from "node:fs";
import { createHash as createHash2 } from "node:crypto";
import { execFileSync as execFileSync2 } from "node:child_process";
import { join, resolve as resolve2 } from "node:path";
var need4 = (x, m) => {
  if (!x) throw Error(m);
};
function inspect(file, format2) {
  const call2 = (cmd, args) => execFileSync2(cmd, args, { timeout: 6e4, maxBuffer: 8e6, stdio: ["ignore", "pipe", "pipe"] });
  const input3 = ["-protocol_whitelist", "file", "-f", "mov", "-i", file];
  const streams = JSON.parse(call2("ffprobe", [
    "-v",
    "error",
    ...input3,
    "-show_entries",
    "stream=codec_type,codec_name,width,height,sample_aspect_ratio,r_frame_rate,avg_frame_rate,nb_frames,start_time,duration,channels,sample_rate:stream_side_data=rotation",
    "-of",
    "json"
  ])).streams;
  const v = streams.find((s) => s.codec_type === "video"), a = streams.find((s) => s.codec_type === "audio");
  need4(
    streams.length === 2 && v?.codec_name === "h264" && a?.codec_name === "aac" && (format2 === "wide" ? v.width > v.height : format2 === "vertical" && v.height > v.width) && v.nb_frames > 0 && +v.duration > 0 && +v.duration <= 30 && v.avg_frame_rate === v.r_frame_rate && !v.side_data_list?.some((s) => s.rotation) && +v.start_time === 0 && +a.start_time === 0 && Math.abs(v.duration - a.duration) < 0.025,
    "Use matching constant-rate H.264/AAC cuts up to 30 seconds with aligned streams"
  );
  const audio = call2("ffmpeg", ["-nostdin", "-xerror", "-v", "error", ...input3, "-map", "0:a", "-f", "hash", "-hash", "sha256", "-"]);
  return JSON.stringify([streams, audio.toString()]);
}
function digest(file) {
  const fd = openSync(file, "r"), block = Buffer.allocUnsafe(1024 * 1024), hash2 = createHash2("sha256");
  try {
    let n;
    while (n = readSync(fd, block, 0, block.length, null)) hash2.update(block.subarray(0, n));
    return hash2.digest("hex");
  } finally {
    closeSync(fd);
  }
}
function prepare(plan, folder, copy) {
  verify(plan, "private-prediction");
  const dir = resolve2(folder);
  need4(lstatSync2(dir).isDirectory(), "Use a real screening directory");
  need4(plan.pairs.length >= 1 && plan.pairs.length <= 24, "Use one to twenty-four pairs");
  let size = 0;
  return plan.pairs.map((p, index) => {
    need4(/^[a-z][a-z0-9-]{0,59}$/.test(p.id), "Invalid pair name");
    let contract2;
    const clips = ["a", "b"].map((k, i) => {
      const file = join(dir, p.id + "-" + k + ".mp4"), stat = lstatSync2(file);
      size += stat.size;
      need4(stat.isFile() && stat.size > 0, "Use regular movie files");
      if (copy) need4(stat.size <= 5e8 && size <= 24e8, "Keep each film under 500 MB and the set under 2.4 GB");
      else need4(size <= 64e6, "Keep this screening under 64 MB or use theatre");
      const name = "film-" + String(index + 1).padStart(2, "0") + "-" + k + ".mp4";
      const movie2 = copy ? copy(file, name) : file, bytes2 = copy ? null : readFileSync2(file);
      need4((bytes2 ? sha(bytes2) : digest(movie2)) === p.clips[i], "The screening differs from the registered prediction");
      const probe3 = inspect(movie2, p.format);
      need4(!contract2 || contract2 === probe3, "Match picture clocks, framing and decoded sound");
      contract2 = probe3;
      return bytes2 ? "data:video/mp4;base64," + bytes2.toString("base64") : name;
    });
    need4(
      p.craft?.review && (!p.craft.until || Date.parse(p.craft.until) > Date.now()),
      "Review craft against current references before making a new screening"
    );
    return { clips };
  });
}
function screen(plan, folder) {
  return ballotPage(plan.hash, prepare(plan, folder));
}
function theatre(plan, folder, out) {
  const root = resolve2(out), created = [];
  mkdirSync2(root, { mode: 448 });
  try {
    const pairs = prepare(plan, folder, (file, name) => {
      const dest = join(root, name);
      copyFileSync(file, dest, constants.COPYFILE_EXCL);
      created.push(dest);
      chmodSync2(dest, 384);
      return dest;
    });
    writeFileSync2(join(root, "index.html"), ballotPage(plan.hash, pairs, true), { flag: "wx", mode: 384 });
  } catch (error) {
    for (const dest of created) unlinkSync(dest);
    rmdirSync(root);
    throw error;
  }
}
function ballotPage(hash2, pairs, local2 = false) {
  const data = JSON.stringify({ trial: hash2, pairs: pairs.map(({ clips }) => clips) }).replaceAll("<", "\\u003c");
  const template = readFileSync2(new URL("../assets/blind-player.html", import.meta.url), "utf8");
  const page2 = local2 ? template.replace("media-src data:", "media-src file: 'self'") : template;
  return page2.replace("/*SCREENING_DATA*/null", () => data);
}

// ../studio/board.mjs
import { createHash as createHash3 } from "node:crypto";
import { readFile, lstat, realpath } from "node:fs/promises";
import { join as join2, extname } from "node:path";

// ../studio/review.mjs
var full = [0, 0, 1, 1];
var frame = (n) => Number.isSafeInteger(n) && n >= 0;
var span = (a) => Array.isArray(a) && a.length === 2 && a.every(frame) && a[0] < a[1];
var list = (a) => Array.isArray(a) ? a : [];
var inside = (f, [a, b]) => f >= a && f < b;
var need5 = (ok, reason) => {
  if (!ok) throw new TypeError(reason);
};
function region(rect2) {
  need5(Array.isArray(rect2) && rect2.length === 4 && rect2.every((n) => Number.isFinite(n) && n >= 0 && n <= 1) && rect2[2] > 0 && rect2[3] > 0 && rect2[0] + rect2[2] <= 1 && rect2[1] + rect2[3] <= 1, "Expected a normalized picture region.");
  return rect2;
}
function findings(plan, checks) {
  const { frames: frames2, width: width2, height: height2, rate } = plan?.format ?? {};
  need5(plan?.schema === 1 && frame(plan.compId) && [width2, height2, frames2].every((n) => frame(n) && n > 0) && Array.isArray(rate) && rate.length === 2 && rate.every((n) => frame(n) && n > 0) && checks?.schema === 1 && Array.isArray(checks.chunks), "Supply a schema 1 comp plan and ordered check chunks.");
  for (const key2 of ["reads", "hits", "holds"]) need5(plan[key2] === void 0 || Array.isArray(plan[key2]), "Expected " + key2 + " list.");
  const holds = list(plan.holds);
  need5(
    holds.every((h) => span(h?.span) && h.span[1] <= frames2 && typeof h.reason === "string" && h.reason.trim()),
    "Holds need a valid span and reason."
  );
  const problems = [], unknown = [], observed = [], reads = [], coverage = [], cursors = [];
  function missing(scope2, reason, range2) {
    unknown.push({ scope: scope2, reason: reason || "Not measured", ...range2 ? { span: range2 } : {} });
  }
  function rectFor(box2) {
    if (!box2) return full;
    const { x = box2.x0, y = box2.y0, width: w = box2.x1 - x, height: h = box2.y1 - y } = box2;
    if (![x, y, w, h].every(Number.isFinite)) return full;
    const a = Math.max(0, x / width2), b = Math.max(0, y / height2);
    const c = Math.min(1, (x + w) / width2), d = Math.min(1, (y + h) / height2);
    return c > a && d > b ? [a, b, c - a, d - b] : full;
  }
  function add(kind, range2, detail, rect2 = full, status2 = "warning") {
    if (!span(range2) || range2[1] > frames2) return missing(kind, "Missing or out-of-range finding location");
    const hold = kind === "frozen" && holds.find((h) => h.span[0] <= range2[0] && h.span[1] >= range2[1]);
    const row = { kind, span: range2, rect: region(rect2), detail: String(detail || kind), status: hold ? "intentional-hold" : status2 };
    if (hold) observed.push({ ...row, reason: hold.reason });
    else problems.push(row);
  }
  function point2(kind, f, detail, box2) {
    add(kind, [f, f + 1], detail, rectFor(box2));
  }
  let expected = 0, terminal = false, covered = 0, structure, captions;
  let tintCount = 0;
  for (const [i, chunk] of checks.chunks.entries()) {
    const r = chunk?.result ?? chunk;
    const comp = r?.comp, from = r?.checked?.from?.frame, to = r?.checked?.to?.frame;
    need5(
      chunk?.ok !== false && comp?.id === plan.compId && comp.size?.[0] === width2 && comp.size?.[1] === height2 && Number.isFinite(comp.frameRate) && Math.abs(comp.frameRate - rate[0] / rate[1]) < 1e-4 && r.range?.from?.frame === 0 && r.range?.to?.frame === frames2 - 1,
      "Wrong composition, format or requested range in chunk " + i + "."
    );
    need5(!terminal && frame(from) && frame(to) && from === expected && from <= to && to < frames2 && frame(r.step) && r.step > 0, "Missing, duplicate or out-of-order cursor at chunk " + i + ".");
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
    for (const flag of list(r.flags)) point2(flag.kind, flag.frame, flag.reading, flag.box);
    for (const s of list(r.stretches)) add(s.kind, [s.from?.frame, s.to?.frame + 1], s.reading, rectFor(s.box));
    if (r.next === null) {
      terminal = true;
      structure = r.structure;
      captions = r.captions;
      expected = to + 1;
    } else if (r.next === void 0) {
      need5(i === checks.chunks.length - 1, "Cannot continue through a missing cursor.");
      missing("cursor", "No terminal cursor");
      expected = to + 1;
    } else {
      expected = r.next.startFrame;
      need5(frame(expected) && expected > to && expected < frames2 && expected === to + r.step, "Invalid continuation cursor.");
    }
  }
  const pictureComplete = terminal && covered === frames2 && expected === frames2;
  if (!terminal || expected !== frames2) missing("cursor", "No complete final page", expected < frames2 ? [expected, frames2] : void 0);
  if (tintCount !== cursors.length || !terminal) missing("tint", "Ground comparison absent on one or more pages");
  if (!structure?.checked) missing("structure", structure?.reason);
  else {
    for (const key2 of ["missingFonts", "missingFootage", "expressionErrors", "offFrame"]) {
      const section = structure[key2];
      if (!frame(section?.count) || section.truncated || section.omitted) missing(key2, "Absent or truncated native inventory");
      if (key2 === "offFrame") {
        for (const f of list(section?.findings))
          add("offFrame", [f.from?.frame, f.to?.frame + 1], f.reading, rectFor(f.box));
        if (section?.count > list(section?.findings).length) missing("bounds", "Missing off-frame locations");
      } else if (section?.count > 0) add(key2, [0, frames2], section.count + " reported. Check the native inventory for scope.");
    }
    if (!structure.offFrame?.layersChecked) missing("bounds", "No top-level text bounds measured");
    for (const skip of list(structure.offFrame?.skipped)) missing("bounds", skip.reason || "Skipped layer bounds");
  }
  const reading2 = structure?.reading;
  if (!reading2?.checked) missing("reading", reading2?.reason);
  if (reading2?.omitted || reading2?.findingsOmitted) missing("reading", "Truncated reading evidence");
  for (const item of list(reading2?.items))
    if (item.reason || !Number.isFinite(item.lineHeightPx)) missing("reading", item.layer + ": " + (item.reason ?? "no height"));
  for (const issue of list(reading2?.findings)) point2("small-type", issue.at?.frame, issue.reading);
  if (!captions?.checked || !captions.samples) missing("captions", captions?.reason ?? "No caption samples");
  if (captions?.omitted || captions?.captureError || captions?.readingsOmitted) missing("captions", "Incomplete native samples");
  for (const skip of [...list(captions?.skipped), ...list(captions?.notChecked)])
    missing("captions", skip.reason, frame(skip.frame) ? [skip.frame, skip.frame + 1] : void 0);
  for (const c of list(captions?.findings)) point2("type-under-caption", c.at?.frame, c.layer + " over " + c.over, c.box);
  for (const c of list(captions?.tooSmall)) point2("small-type", c.at?.frame, c.layer + " at " + c.lineHeightPx + " px", c.box);
  for (const r of list(plan.reads)) {
    need5(
      r.layer && r.rest && span(r.span) && span(r.visible) && r.span[1] <= frames2 && r.visible[1] <= frames2 && [r.masked, r.maskVerified].every((v) => v === void 0 || typeof v === "boolean"),
      "Supply the layer, nominal read and visible edit interval in master frames."
    );
    const a = Math.max(r.span[0], r.visible[0]), b = Math.min(r.span[1], r.visible[1]);
    const active2 = a < b ? [a, b] : null, target = active2 ? Math.floor((a + b) / 2) : null;
    const row = { layer: r.layer, via: r.via ?? null, span: r.span, visible: active2, target, measured: false };
    reads.push(row);
    if (!active2) {
      missing(r.layer, "No visible intersection", r.span);
      continue;
    }
    if (r.masked && r.maskVerified !== true) {
      missing(r.layer, "Mask visibility unverified", active2);
      continue;
    }
    const items = list(reading2?.items).filter((m) => m.layer === r.layer && (m.via ?? null) === (r.via ?? null) && m.rest === r.rest && m.at?.frame === target && Number.isFinite(m.lineHeightPx) && !m.reason);
    if (!reading2?.checked || items.length !== 1 || !coverage.some((c) => c.complete && inside(target, c.span)))
      missing(r.layer, "No unique measured visible midpoint", active2);
    else {
      row.measured = true;
      row.lineHeightPx = items[0].lineHeightPx;
    }
  }
  for (const hit of list(plan.hits)) {
    need5(hit.id && frame(hit.frame) && hit.frame < frames2 && frame(hit.tolerance ?? 0), "Bad planned contact.");
    const seen = list(checks.hits).filter((x) => x.id === hit.id);
    if (seen.length !== 1 || !frame(seen[0].frame) || seen[0].frame >= frames2 || !seen[0].evidence?.trim()) {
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
    compId: plan.compId,
    format: plan.format,
    pictureComplete,
    covered,
    coverage,
    cursors,
    nextStartFrame: !terminal && expected < frames2 ? expected : null,
    reads,
    unknown,
    observed,
    findings: problems,
    chapters
  };
}

// ../studio/board.mjs
var sha2 = (bytes2) => createHash3("sha256").update(bytes2).digest("hex");
var id3 = (s) => typeof s === "string" && /^[a-z0-9][a-z0-9._-]{0,95}$/i.test(s);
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
  const keys2 = ["schema", "kind", "board", "revision", "hash", "choice", "frame"];
  if (note.kind === "frame-note") {
    keys2.push("object", "rect", "text");
    if (!entry.clip && !entry.still) throw new TypeError("Missing picture. Select another cut.");
    if (!entry.objects.includes(note.object)) throw new TypeError("Unknown object.");
    if (typeof note.text !== "string" || !note.text.trim() || note.text.length > 2e3)
      throw new TypeError("Write a note of 1 to 2000 characters.");
    const r = note.rect;
    if (!Array.isArray(r) || r.length !== 4 || !r.every((n) => Number.isFinite(n) && n >= 0 && n <= 1) || !r[2] || !r[3] || r[0] + r[2] > 1 || r[1] + r[3] > 1)
      throw new TypeError("Draw a rectangle inside the picture.");
  }
  if (Object.keys(note).length !== keys2.length || !keys2.every((key2) => Object.hasOwn(note, key2)))
    throw new TypeError("Unexpected request fields.");
  return note;
}
async function local(root, name, suffix) {
  if (typeof name !== "string" || /[:\\\x00-\x1f]/.test(name) || name.split("/").some((p) => !p || p === "." || p === "..") || !suffix.includes(extname(name).toLowerCase()))
    invalid("Expected a relative media file inside the owned root.");
  let file = root;
  try {
    for (const part of name.split("/")) {
      file = join2(file, part);
      const stat = await lstat(file);
      if (stat.isSymbolicLink()) invalid("Symlinks outside or inside the owned root are not allowed.");
      if (file === join2(root, name) && !stat.isFile()) invalid("Expected a regular file.");
    }
    if (await realpath(file) !== file) invalid("File outside the owned root.");
    return await readFile(file);
  } catch (e) {
    if (e.code === "ENOENT") return null;
    throw e;
  }
}
function movie(bytes2, item, rate) {
  if (!bytes2) return false;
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
  const get = (list2, type) => list2.find((x) => x.type === type)?.data;
  try {
    const root = boxes(bytes2);
    if (root[0]?.type !== "ftyp" || !get(root, "mdat")?.length) return false;
    const tracks2 = boxes(get(root, "moov")).filter((x) => x.type === "trak");
    let found = false;
    for (const track of tracks2) {
      const media = boxes(get(boxes(track.data), "mdia"));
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
      const frames2 = get(table, "stsz").readUInt32BE(8);
      if (!frames2 || frames2 > get(root, "mdat").length) return false;
      if (!item) continue;
      const timing = get(table, "stts"), mdhd = get(media, "mdhd");
      const scale = mdhd.readUInt32BE(mdhd[0] ? 20 : 12);
      if (frames2 !== item.frames || timing.readUInt32BE(4) !== 1 || timing.readUInt32BE(8) !== frames2 || timing.readUInt32BE(12) * rate[0] !== scale * rate[1])
        invalid("Clip frame count or constant rate disagrees with " + item.id + ".");
    }
    return found;
  } catch (error) {
    if (error.message?.startsWith("Clip frame count")) throw error;
  }
  return false;
}
function imageType(bytes2) {
  if (bytes2?.length > 20 && bytes2.readUInt16BE(0) === 65496 && bytes2.readUInt16BE(bytes2.length - 2) === 65497) return "jpg";
  if (bytes2?.length > 32 && bytes2.toString("hex", 0, 8) === "89504e470d0a1a0a" && bytes2.toString("ascii", 12, 16) === "IHDR" && bytes2.toString("ascii", bytes2.length - 8, bytes2.length - 4) === "IEND") return "png";
}
async function reviewBoard(input3, { root, catalog, libraryRoot, proofRoot, pins } = {}) {
  if (input3?.schema !== 1 || !id3(input3.id) || !natural(input3.revision) || !input3.revision || !Array.isArray(input3.rate) || input3.rate.length !== 2 || !input3.rate.every((n) => natural(n) && n > 0 && n <= 1e7) || !Array.isArray(input3.directions) || !input3.directions.length || !Array.isArray(input3.variants ?? []) || !root)
    invalid("Supply an owned root, board id, positive revision, rational rate and directions.");
  root = await realpath(root);
  const files = {}, entries = [], shelf = [], stored = /* @__PURE__ */ new Map();
  function keep(bytes2, ext) {
    const hash2 = sha2(bytes2);
    if (!stored.has(hash2)) {
      const name = "media-" + stored.size + "." + ext;
      files[name] = bytes2;
      stored.set(hash2, name);
    }
    return stored.get(hash2);
  }
  for (const group of ["directions", "variants"]) for (const item of input3[group] ?? []) {
    const { title, objects: objects2, frames: frames2, start = 0, chapters = [], label: caption = "Preview" } = item ?? {};
    if (!id3(item?.id) || entries.some((e) => e.id === item.id) || !label(title) || !label(caption) || !natural(frames2) || !frames2 || !natural(start) || !natural(start + frames2) || !Array.isArray(objects2) || !objects2.length || new Set(objects2).size !== objects2.length || !objects2.every((o) => typeof o === "string" && o.split("/").every(id3) && o.length <= 180) || !Array.isArray(chapters) || !chapters.every((c) => label(c?.title) && natural(c.frame) && c.frame < frames2))
      invalid("Each cut needs a unique id, title, valid frames, object IDs and valid chapters.");
    const data = item.clip === void 0 ? null : await local(root, item.clip, [".mp4"]);
    if (data && !movie(data, item, input3.rate)) invalid("Invalid or unsupported H.264 MP4 for " + item.id + ".");
    const still = item.still === void 0 ? null : await local(root, item.still, [".jpg", ".jpeg", ".png"]);
    if (still && !imageType(still)) invalid("Invalid JPEG or PNG still.");
    entries.push({
      id: item.id,
      group,
      title,
      label: caption,
      objects: objects2,
      start,
      frames: frames2,
      chapters: chapters.map(({ title: title2, frame: frame2, rect: rect2 }) => ({ title: title2, frame: frame2, ...rect2 !== void 0 ? { rect: region(rect2) } : {} })),
      clip: data && keep(data, "mp4"),
      still: still && keep(still, imageType(still))
    });
  }
  const review = { schema: 1, id: input3.id, revision: input3.revision, rate: input3.rate, entries };
  review.hash = sha2(JSON.stringify([review, [...stored.keys()]]));
  if (libraryRoot) libraryRoot = await realpath(libraryRoot);
  let recipes;
  if (proofRoot && pins) {
    proofRoot = await realpath(proofRoot).catch((e) => {
      if (e.code !== "ENOENT") throw e;
    });
  }
  if (proofRoot && pins) {
    const index = await local(proofRoot, "index.json", [".json"]);
    if (index) {
      try {
        recipes = JSON.parse(index.toString())?.recipes;
      } catch {
      }
    }
  }
  for (const entry of catalog?.entries ?? []) {
    const { id: key2, name, level, still, line: line3, status: status2 } = entry;
    if (!id3(key2) || !label(name) || !["style", "world", "recipe"].includes(level)) continue;
    const card = { id: key2, name, level, line: typeof line3 === "string" ? line3 : "" };
    if (libraryRoot && still?.path === "arsenal/stills/" + key2 + ".jpg") {
      const bytes2 = await local(libraryRoot, still.path, [".jpg"]);
      if (imageType(bytes2) === "jpg" && sha2(bytes2) === still.sha256) card.still = keep(bytes2, "jpg");
    }
    const pin = pins?.[key2], proof = recipes?.[key2];
    if (level === "recipe" && status2 === "proven" && proof?.video === key2 + ".mp4" && !proof.sourceChanged && /^[a-f0-9]{64}$/.test(proof.sha256) && proof.sha256 === pin?.sha256) {
      const bytes2 = await local(proofRoot, proof.video, [".mp4"]);
      if (bytes2 && sha2(bytes2) === pin.copySha256 && movie(bytes2)) card.clip = keep(bytes2, "mp4");
    }
    shelf.push(card);
  }
  files["review.json"] = JSON.stringify(review, null, 2) + "\n";
  files["index.html"] = page({ review, shelf });
  return files;
}
function page(data) {
  const script = ("(" + player + ")(" + validateRequest + ")").replace(/\r\n?/g, "\n");
  const hash2 = createHash3("sha256").update(script).digest("base64");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; media-src file: 'self'; img-src file: 'self'; style-src 'unsafe-inline'; script-src 'sha256-${hash2}'; base-uri 'none'; form-action 'none'">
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
function player(check4) {
  const el = (name) => document.getElementById(name);
  const { review, shelf } = JSON.parse(el("data").textContent);
  const { entries, id: id5, revision, hash: hash2, rate } = review;
  const fps = rate[0] / rate[1];
  let current, video, frame2 = 0, rect2, drag;
  const buttons = /* @__PURE__ */ new Map();
  const make = (tag, text6 = "") => {
    const node = document.createElement(tag);
    node.textContent = text6;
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
    rect2 = r;
    el("mark").hidden = !r;
    if (r) ["left", "top", "width", "height"].forEach((key2, i) => el("mark").style[key2] = 100 * r[i] + "%");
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
    const active2 = video;
    mark(null);
    el("play").textContent = "Pause";
    active2.play().catch(() => {
      if (video === active2) pause();
    });
    function tick() {
      if (video !== active2 || active2.paused) return;
      display(Math.floor(active2.currentTime * fps + 1e-6));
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
      for (const key2 of ["scrub", "play", "next", "back"]) el(key2).disabled = !yes;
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
      const active2 = video = make("video");
      active2.playsInline = true;
      active2.preload = "auto";
      active2.onerror = () => {
        if (video === active2) still("Clip missing or unreadable");
      };
      active2.onended = () => {
        if (video === active2) {
          pause();
          display(item.frames - 1);
        }
      };
      active2.onloadedmetadata = () => {
        if (video === active2 && active2.paused) seek(frame2);
      };
      active2.src = item.clip;
      el("picture").replaceChildren(active2);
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
  function point2(e) {
    const b = surface.getBoundingClientRect();
    const clamp = (x) => Math.min(1, Math.max(0, x));
    return [clamp((e.clientX - b.left) / b.width), clamp((e.clientY - b.top) / b.height)];
  }
  surface.onpointerdown = (e) => {
    if (e.button || !e.isPrimary) return;
    if (video && !video.paused) display(Math.floor(video.currentTime * fps + 1e-6));
    pause();
    surface.setPointerCapture(e.pointerId);
    drag = point2(e);
    message("");
    mark(null);
  };
  surface.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return;
    const [x, y] = point2(e);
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
  function save5(kind) {
    pause();
    const note = { schema: 1, kind, board: id5, revision, hash: hash2, choice: current.id, frame: frame2 + current.start };
    if (kind === "frame-note") Object.assign(note, { object: el("object").value, rect: rect2, text: el("text").value });
    try {
      check4(review, note);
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
  el("choose").onclick = () => save5("selection");
  el("save").onclick = () => save5("frame-note");
  el("load").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 65536) throw new Error("Request is too large.");
      const note = check4(review, JSON.parse(await file.text()));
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
  el("identity").textContent = id5 + " \xB7 Revision " + revision;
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
        const local2 = current.start + frame2 - item.start;
        choose(item, local2 >= 0 && local2 < item.frames ? local2 : 0);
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
        const proof = make("video");
        proof.controls = true;
        proof.playsInline = true;
        proof.preload = "none";
        if (card.still) proof.poster = card.still;
        proof.onerror = () => proof.replaceWith(fallback());
        proof.src = card.clip;
        article.append(proof);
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

// ../studio/workbench.mjs
import { readFileSync as readFileSync3, writeFileSync as writeFileSync3, lstatSync as lstatSync3, mkdirSync as mkdirSync3 } from "node:fs";
import { dirname, resolve as resolve3, join as join3 } from "node:path";

// ../studio/review-page.mjs
import { createHash as createHash4 } from "node:crypto";
function reviewPage(desk, bind2) {
  const script = ("(" + controller + ")(" + bind2 + ")").replaceAll("\r\n", "\n");
  const digest6 = createHash4("sha256").update(script).digest("base64");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; media-src file: 'self'; script-src 'sha256-${digest6}'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Comp Room \xB7 Director\u2019s desk</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#101416;color:#f3f1e9;font:15px/1.4 system-ui;color-scheme:dark}
main{margin:auto;padding:22px;max-width:1200px}header,nav,.line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}header{justify-content:space-between;border-bottom:1px solid #383e41;padding-bottom:14px}
header strong{font-size:14px;letter-spacing:.16em}h1{font:normal 30px Georgia;margin:0}h2{font-size:17px;margin:10px 0 5px}
button,select,textarea,.load{background:#22292c;color:inherit;border:1px solid #4a5355;border-radius:8px;font:inherit;padding:9px 11px;min-width:0;max-width:100%;min-height:40px}button,.load,summary,select{cursor:pointer}button:hover,.load:hover{border-color:#f4c681}button:disabled{opacity:.5}#accept,#play{background:#fabf76;color:#202220;border-color:transparent;font-weight:600}
p{margin:6px 0}small,summary,.muted{color:#bac7c6;font-size:14px}#current,#msg,.weak{color:#ffcb87}.failed{color:#ffa096}.pass{color:#abdbc4}
.grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,360px);gap:24px}section,aside{min-width:0;overflow-wrap:anywhere}
#deck{display:flex;align-items:center;justify-content:center;gap:5px;background:#080a0b;border-radius:12px;overflow:hidden}
video{display:block;width:auto;max-width:100%;max-height:56vh}#screen{position:relative;max-width:100%;touch-action:none;cursor:crosshair;user-select:none}
#deck.compare #screen,#deck.compare #ref{max-width:49%}
#mark{position:absolute;border:2px solid #ffba5d;box-shadow:0 0 0 1px #191916;border-radius:100%;pointer-events:none}
#dots{position:absolute;inset:0;pointer-events:none}i{width:8px;height:8px;position:absolute;transform:translate(-50%,-50%);border:1px solid #101416;border-radius:50%;background:#ffda8d;box-shadow:0 0 0 2px #21272a66}
#scrub,textarea{width:100%;accent-color:#ffc77d}#scrub{margin:11px 0}textarea{margin-top:7px;resize:vertical;display:block}#time{font:13px ui-monospace,monospace;margin-left:auto}
#cut{flex:1}nav{padding:14px 0}.load{position:relative;overflow:hidden}.load input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%}
aside{padding-top:12px}.group,details{border-top:1px solid #394343;padding:12px 0}#story{margin:0 0 12px}.group .line{margin-top:9px}
#history,#checks,#objects{font-size:14px}#history p{white-space:pre-wrap}
[hidden]{display:none!important}
@media(max-width:780px){main{padding:12px}.grid{display:block}header{padding-bottom:8px}h1{font-size:23px}video{max-height:40svh}nav{padding:9px 0}aside{padding-top:8px}button,select,.load{padding:8px;font-size:14px}textarea{font-size:16px}#story{font-size:14px}.group{padding:9px 0}}
</style></head><body><main>
<header><strong>COMP ROOM</strong><h1>Director\u2019s desk</h1><small id="identity"></small></header>
<div class="grid"><section>
<nav><select id="cut" aria-label="Preview cut"></select><select id="pair" aria-label="Compare with"></select></nav>
<div id="deck"><div id="screen"><video playsinline id="hero" preload="auto"></video><div id="dots"></div><div id="mark" hidden></div></div><video playsinline id="ref" muted hidden></video></div>
<input id="scrub" type="range" value="0" min="0" step="1" aria-label="Timeline">
<div class="line"><button id="play">Play</button><button id="back">\u22121</button><button id="next">+1</button><label><input type="checkbox" id="pins" checked> Anchors</label><output id="time"></output></div>
<p class="muted" id="target"></p>
<p id="msg" role="status" aria-live="polite"></p>
<div class="group">
<label for="note">Drag a circle around one anchor on the first picture.</label>
<textarea rows="2" id="note" maxlength="1200" placeholder="Describe the change"></textarea>
<div class="line"><button id="add">Pin note</button><button id="save">Save session</button><label class="load">Open session<input type="file" id="restore" accept=".json"></label></div>
<p class="muted">Local review only. Save before closing. Nothing here edits a source or grants publishing permission.</p></div>
</section><aside><p id="story"></p>
<div class="group"><strong id="current"></strong>
<div class="line"><button id="accept">Choose preview</button><button id="undo">Undo choice</button></div></div>
<div class="group"><strong>Production</strong><p id="cost"></p><div id="checks"></div></div>
<details open><summary>Intake and assets</summary><p id="assets"></p></details>
<details open><summary>Editable at this frame</summary><div id="objects"></div></details>
<details open><summary>History and notes</summary><div id="history"></div></details>
</aside></div></main>
<script type="application/json" id="desk">${JSON.stringify(desk).replaceAll("<", "\\u003c")}</script>
<script>${script}</script></body></html>`;
}
function controller(bind2) {
  const $ = (id5) => document.getElementById(id5);
  const desk = JSON.parse($("desk").textContent), fps = desk.rate[0] / desk.rate[1];
  const hero = $("hero"), ref = $("ref"), surface = $("screen"), cuts = desk.entries;
  const info = (s) => $("msg").textContent = s;
  const get = (id5) => cuts.find((c) => c.id === id5);
  const para = (parent, str, cls = "") => {
    const p = document.createElement("p");
    p.textContent = str;
    p.className = cls;
    $(parent).append(p);
  };
  let current, frame2 = 0, box2, drag, events = [], stack = [desk.chosen], lastShot;
  const pick = () => stack.at(-1);
  $("identity").textContent = desk.id + " \xB7 v" + desk.revision;
  $("story").textContent = desk.brief;
  $("assets").textContent = [desk.intake, ...desk.assets].join(" \xB7 ");
  $("cost").textContent = desk.stage + " \xB7 " + (desk.spentMs / 1e3).toFixed(1) + " of " + (desk.budgetMs / 1e3).toFixed(0) + " s \xB7 " + desk.cents + "\xA2";
  $("cut").replaceChildren(...cuts.map((c) => new Option(c.title, c.id)));
  function update(next = events) {
    const choices = [desk.chosen], log = [];
    if (next.length > 200) throw Error("Session limit reached");
    for (const e of next) {
      if (e.action === "accept" && get(e.choice) && choices.at(-1) !== e.choice && Object.keys(e).length === 2) {
        choices.push(e.choice);
        log.push("Chose " + get(e.choice).title);
      } else if (e.action === "undo" && choices.length > 1 && Object.keys(e).length === 1) {
        log.push("Undid " + get(choices.pop()).title);
      } else if (e.action === "note" && Object.keys(e).length === 2) {
        const n = bind2(desk, e.request);
        log.push(get(n.choice).title + " \xB7 f" + n.frame + " \xB7 " + n.shot + " / " + n.object + " \xB7 " + n.text);
      } else throw Error("Invalid session");
    }
    events = next;
    stack = choices;
    $("current").textContent = "Chosen \xB7 " + get(pick()).title;
    $("accept").disabled = current.id === pick();
    $("undo").disabled = stack.length === 1;
    $("history").replaceChildren();
    for (const text6 of [...desk.history, ...log]) para("history", text6);
  }
  function mark(b) {
    box2 = b;
    $("mark").hidden = !b;
    if (b) ["left", "top", "width", "height"].forEach((k, j) => $("mark").style[k] = 100 * b[j] + "%");
  }
  function display(n) {
    n = Math.max(0, Math.min(current.frames - 1, n));
    if (n !== frame2) mark(null);
    frame2 = n;
    $("scrub").value = n;
    $("time").textContent = "f" + n + " / " + (current.frames - 1);
    const s = current.shots.find((s2) => n >= s2.start && n < s2.start + s2.samples.length), sample = s.samples[n - s.start];
    if (lastShot !== s) {
      lastShot = s;
      $("objects").replaceChildren();
      for (const o of s.objects) para("objects", o.id + " \xB7 " + o.status + " \xB7 " + o.control);
    }
    $("target").textContent = current.title + " \xB7 " + s.id + " \xB7 source " + sample.tick + " \xB7 " + s.revision.slice(0, 8);
    $("dots").replaceChildren();
    if ($("pins").checked && hero.paused) for (const p of sample.marks) {
      const dot = document.createElement("i");
      dot.style.left = 100 * p.x + "%";
      dot.style.top = 100 * p.y + "%";
      dot.dataset.object = p.id;
      $("dots").append(dot);
    }
  }
  function pause() {
    hero.pause();
    ref.pause();
    ref.playbackRate = 1;
    $("play").textContent = "Play";
  }
  function seek(n) {
    pause();
    display(n);
    for (const v of ref.hidden ? [hero] : [hero, ref]) if (v.readyState >= 1) v.currentTime = (frame2 + 0.15) / fps;
  }
  function pair() {
    const other = get($("pair").value);
    ref.hidden = !other;
    $("deck").classList.toggle("compare", !!other);
    if (other) ref.src = other.clip;
    seek(frame2);
  }
  function preview(id5) {
    pause();
    mark(null);
    info("");
    drag = null;
    current = get(id5);
    $("cut").value = id5;
    $("scrub").max = current.frames - 1;
    $("pair").replaceChildren(new Option("Compare\u2026", ""), ...cuts.filter((c) => c.id !== id5).map((c) => new Option(c.title, c.id)));
    $("checks").replaceChildren();
    for (const c of current.checks) para("checks", c.name + " \xB7 " + c.status + " \xB7 " + c.detail, c.status === "pass" ? "pass" : c.status === "failed" ? "failed" : "weak");
    if (!current.checks.length) para("checks", "No checks supplied", "weak");
    hero.src = current.clip;
    pair();
    update();
  }
  for (const v of [hero, ref]) {
    v.onloadedmetadata = () => {
      if (v.paused) v.currentTime = (frame2 + 0.15) / fps;
    };
    v.onerror = () => {
      pause();
      info("Footage missing or unavailable");
    };
  }
  $("pair").onchange = pair;
  $("cut").onchange = (e) => preview(e.target.value);
  $("scrub").oninput = (e) => seek(+e.target.value);
  $("pins").onchange = () => display(frame2);
  $("back").onclick = () => seek(frame2 - 1);
  $("next").onclick = () => seek(frame2 + 1);
  function tick() {
    if (hero.paused) return;
    display(Math.floor(hero.currentTime * fps + 1e-5));
    if (!ref.hidden && !ref.seeking) {
      const delta = hero.currentTime - ref.currentTime;
      if (Math.abs(delta) > 1 / fps) ref.currentTime = hero.currentTime;
      ref.playbackRate = 1 + Math.max(-0.06, Math.min(0.06, delta * 4));
    }
    requestAnimationFrame(tick);
  }
  hero.onended = () => seek(current.frames - 1);
  $("play").onclick = async () => {
    if (!hero.paused) return seek(Math.floor(hero.currentTime * fps + 1e-5));
    if (frame2 === current.frames - 1) seek(0);
    mark(null);
    $("play").textContent = "Pause";
    try {
      await Promise.all((ref.hidden ? [hero] : [hero, ref]).map((v) => v.play()));
      tick();
    } catch {
      pause();
      info("Wait for both clips to load and retry.");
    }
  };
  const point2 = (e) => {
    const b = surface.getBoundingClientRect(), u = (x) => Math.min(1, Math.max(0, x));
    return [u((e.clientX - b.left) / b.width), u((e.clientY - b.top) / b.height)];
  };
  surface.onpointerdown = (e) => {
    if (!e.isPrimary || e.button || hero.readyState < 2 || hero.seeking || hero.error) return;
    if (!hero.paused) seek(Math.floor(hero.currentTime * fps + 1e-5));
    surface.setPointerCapture(e.pointerId);
    drag = point2(e);
    mark(null);
    info("");
  };
  surface.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return;
    const [x, y] = point2(e);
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
  $("add").onclick = () => {
    const request = { schema: 1, kind: "circle", desk: desk.hash, choice: current.id, frame: frame2, text: $("note").value, rect: box2 };
    try {
      const n = bind2(desk, request);
      update([...events, { action: "note", request }]);
      info("Pinned to " + n.shot + " / " + n.object + " \xB7 f" + n.frame);
      mark(null);
      $("note").value = "";
    } catch (e) {
      info(e.message);
    }
  };
  $("accept").onclick = () => update([...events, { action: "accept", choice: current.id }]);
  $("undo").onclick = () => update([...events, { action: "undo" }]);
  $("restore").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    try {
      if (!file || file.size > 1e6) throw Error("Choose a session file under 1 MB.");
      const s = JSON.parse(await file.text());
      if (s.schema !== 1 || s.kind !== "desk-session" || s.desk !== desk.hash || Object.keys(s).length !== 4 || !Array.isArray(s.events))
        throw Error("Stale or incorrect session");
      update(s.events);
      preview(pick());
      info("Reopened session");
    } catch (err) {
      info(err.message);
    }
  };
  $("save").onclick = () => {
    const value = { schema: 1, kind: "desk-session", desk: desk.hash, events };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }));
    a.download = "session-" + desk.hash.slice(0, 10) + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2e4);
  };
  preview(pick());
}

// ../studio/workbench.mjs
var check2 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var integer = (v) => Number.isSafeInteger(v) && v >= 0;
var id4 = (v) => typeof v === "string" && /^[a-z][a-z0-9-]{0,59}$/.test(v);
var line2 = (v) => typeof v === "string" && v.trim() && v.length <= 600 && !/[\x00-\x1f]/.test(v);
var digest2 = (v) => typeof v === "string" && /^[a-f0-9]{64}$/.test(v);
var unit = (n) => Number.isFinite(n) && n >= 0 && n <= 1;
function tracks(cut) {
  check2(
    id4(cut.id) && line2(cut.title) && integer(cut.frames) && cut.frames > 0 && cut.frames <= 3e4 && Array.isArray(cut.shots) && cut.shots.length && Array.isArray(cut.checks) && cut.checks.every((c) => line2(c.name) && ["pass", "weak", "missing", "failed"].includes(c.status) && line2(c.detail)),
    "Describe each cut, its shots and actual checks"
  );
  const seen = /* @__PURE__ */ new Set();
  let end = 0;
  for (const s of cut.shots) {
    check2(
      id4(s.id) && !seen.has(s.id) && digest2(s.revision) && id4(s.source) && s.start === end && Array.isArray(s.samples) && s.samples.length > 0 && Array.isArray(s.objects) && s.objects.length,
      "Supply distinct, contiguous shots and source revisions"
    );
    seen.add(s.id);
    const ids2 = /* @__PURE__ */ new Set();
    for (const o of s.objects) {
      check2(
        id4(o.id) && !ids2.has(o.id) && line2(o.control) && ["linked", "editable", "baked"].includes(o.status),
        "Describe editability for each unique object"
      );
      ids2.add(o.id);
    }
    for (const sample of s.samples) {
      check2(
        Number.isSafeInteger(sample.tick) && Array.isArray(sample.marks) && sample.marks.every((m) => ids2.has(m.id) && unit(m.x) && unit(m.y)) && new Set(sample.marks.map((m) => m.id)).size === sample.marks.length,
        "Map every output frame to a source tick and visible anchors"
      );
    }
    end += s.samples.length;
  }
  check2(end === cut.frames, "Incomplete shot coverage");
  return [...new Set(cut.shots.flatMap((s) => s.objects.map((o) => o.id)))];
}
async function prepare2(input3, root) {
  const { id: job, revision, rate, cuts, brief, intake, assets, stage, history, spentMs, budgetMs, cents, chosen } = input3;
  check2(input3.schema === 1 && id4(job) && integer(revision) && revision > 0 && [brief, intake, stage].every(line2) && [assets, history].every((a) => Array.isArray(a) && a.every(line2)) && integer(spentMs) && integer(budgetMs) && spentMs <= budgetMs && integer(cents) && Array.isArray(cuts) && cuts.length > 0 && cuts.length <= 16 && cuts.some((c) => c.id === chosen) && cuts.every((c) => c.frames === cuts[0].frames), "Check brief, cost, history, selected cut and matched timelines");
  const directions = cuts.map((c) => ({ id: c.id, title: c.title, frames: c.frames, clip: c.clip, objects: tracks(c) }));
  const files = await reviewBoard({ schema: 1, id: job, revision, rate, directions }, { root });
  const board = JSON.parse(files["review.json"]);
  const entries = cuts.map((c, i) => {
    const { clip } = board.entries[i];
    check2(clip, "Missing footage for " + c.id);
    return { id: c.id, title: c.title, frames: c.frames, clip, digest: sha(files[clip]), shots: c.shots, checks: c.checks };
  });
  delete files["index.html"];
  delete files["review.json"];
  const desk = seal({
    schema: 1,
    kind: "director-desk",
    id: job,
    revision,
    rate,
    chosen,
    intake,
    stage,
    brief,
    assets,
    history,
    spentMs,
    budgetMs,
    cents,
    entries
  });
  return { desk, files };
}
function bind(desk, request) {
  function need18(ok, msg) {
    if (!ok) throw new TypeError(msg);
  }
  const { choice, frame: frame2, rect: rect2, text: text6 } = request ?? {};
  need18(request?.schema === 1 && request.desk === desk.hash && request.kind === "circle" && Object.keys(request).length === 7, "Stale or malformed note");
  const cut = desk.entries.find((c) => c.id === choice);
  need18(cut && Number.isSafeInteger(frame2) && frame2 >= 0 && frame2 < cut.frames, "Choose a frame inside this cut");
  need18(typeof text6 === "string" && text6.trim() && text6.length <= 1200 && Array.isArray(rect2) && rect2.length === 4 && rect2.every((v) => Number.isFinite(v) && v >= 0 && v <= 1) && rect2[2] > 0 && rect2[3] > 0 && rect2[0] + rect2[2] <= 1.0000001 && rect2[1] + rect2[3] <= 1.0000001, "Write a note and circle the object");
  const shot = cut.shots.find((s) => frame2 >= s.start && frame2 < s.start + s.samples.length);
  const sample = shot.samples[frame2 - shot.start];
  const [x, y, w, h] = rect2;
  const hits = sample.marks.filter((m) => ((m.x - x) / w - 0.5) ** 2 + ((m.y - y) / h - 0.5) ** 2 <= 0.2500001);
  need18(hits.length === 1, hits.length ? "Ambiguous region. Circle a single anchor." : "No visible anchor. Try a different frame.");
  const object = shot.objects.find((o) => o.id === hits[0].id);
  return {
    choice,
    frame: frame2,
    shot: shot.id,
    source: shot.source,
    revision: shot.revision,
    tick: sample.tick,
    object: object.id,
    control: object.control,
    status: object.status,
    rect: rect2,
    text: text6
  };
}
function resolveSession(desk, session) {
  verify(desk, "director-desk");
  check2(session?.schema === 1 && session.kind === "desk-session" && session.desk === desk.hash && Array.isArray(session.events) && session.events.length <= 200 && Object.keys(session).length === 4, "Stale desk or malformed session");
  const stack = [desk.chosen], notes = [];
  for (const e of session.events) {
    if (e.action === "accept") {
      check2(Object.keys(e).length === 2 && desk.entries.some((c) => c.id === e.choice) && stack.at(-1) !== e.choice, "Invalid choice");
      stack.push(e.choice);
    } else if (e.action === "undo") {
      check2(Object.keys(e).length === 1 && stack.length > 1, "Nothing to undo");
      stack.pop();
    } else {
      check2(e.action === "note" && Object.keys(e).length === 2, "Unsupported action");
      notes.push(bind(desk, e.request));
    }
  }
  return seal({
    schema: 1,
    kind: "desk-receipt",
    desk: desk.hash,
    session: sha(JSON.stringify(session)),
    chosen: stack.at(-1),
    notes,
    actions: session.events.length,
    permission: "Review only. No project change, spending or publication."
  });
}
function trace(old, session, fresh, choice) {
  const result = resolveSession(old, session);
  verify(fresh, "director-desk");
  const cut = fresh.entries.find((c) => c.id === choice);
  check2(old.id === fresh.id && old.revision < fresh.revision && cut && result.notes.length, "Choose a later revision in the same project");
  const notes = result.notes.map((n) => {
    const s = cut.shots.find((s2) => s2.id === n.shot && s2.source === n.source && s2.objects.some((o) => o.id === n.object));
    check2(s?.samples.filter((sample) => sample.tick === n.tick).length === 1, "Missing or ambiguous source tick. Inspect before reattaching.");
    const hits = s.samples.flatMap((r, i) => r.tick !== n.tick ? [] : r.marks.filter((m) => m.id === n.object).map((m) => ({ frame: s.start + i, x: m.x, y: m.y }))) ?? [];
    check2(hits.length === 1, "Missing, obscured or ambiguous source tick. Inspect before reattaching.");
    return { original: n, target: {
      ...hits[0],
      shot: s.id,
      object: n.object,
      revision: s.revision,
      source: s.source,
      tick: n.tick,
      choice
    }, requiresReview: true };
  });
  return seal({ schema: 1, kind: "desk-trace", from: result.hash, to: fresh.hash, notes });
}
function inspectDesk(file) {
  const desk = JSON.parse(readFileSync3(file));
  verify(desk, "director-desk");
  for (const e of desk.entries) {
    check2(/^media-\d+\.mp4$/.test(e.clip), "Invalid review path");
    const p = join3(dirname(file), e.clip);
    check2(lstatSync3(p).isFile() && sha(readFileSync3(p)) === e.digest, "Changed review footage");
  }
  return desk;
}
async function mount(file, out) {
  const { desk, files } = await prepare2(JSON.parse(readFileSync3(file)), dirname(resolve3(file)));
  const html2 = reviewPage(desk, bind);
  mkdirSync3(out, { mode: 448 });
  for (const [name, bytes2] of Object.entries({ ...files, "desk.json": print(desk), "index.html": html2 })) {
    writeFileSync3(join3(out, name), bytes2, { mode: 384, flag: "wx" });
  }
  return desk.hash;
}

// ../studio/responses.mjs
import { execFileSync as execFileSync3 } from "node:child_process";
import { writeFileSync as writeFileSync4, readFileSync as readFileSync4, mkdirSync as mkdirSync4 } from "node:fs";
import { fileURLToPath } from "node:url";
import { join as join4, resolve as resolve4 } from "node:path";
var check3 = (ok, m) => {
  if (!ok) throw new TypeError(m);
};
var save = (path2, value) => writeFileSync4(path2, print(value), { flag: "wx", mode: 384 });
function options(project) {
  const { spec, scope: scope2, revision, extra, paint, maxMs, cents } = project;
  check3(project.schema === 1 && ["base", "alternatives"].includes(scope2) && Number.isSafeInteger(revision) && revision > 0 && Number.isSafeInteger(maxMs) && maxMs >= 1e3 && maxMs <= 3e5 && cents === 0, "Set scope, revision, milliseconds and zero spend");
  const scene = spec.scene;
  check3(spec.audio === null && scene.object === "press" && scene.frames >= 100 && scene.frames <= 180 && scene.hit >= 70 && scene.hit <= scene.frames - 25, "Use an original mechanical press with generated contact sound");
  const base = { id: "original", title: "Original", spec };
  if (scope2 === "base") return [base];
  check3(Number.isSafeInteger(extra) && extra >= 6 && extra <= scene.hit - 49 && /^#[a-f0-9]{6}$/i.test(paint) && scene.finish.paint.toLowerCase() !== paint.toLowerCase(), "Choose a new shared enamel and a longer read");
  const list2 = [
    ["still", "Front lock", [0, 0], 0, 0],
    ["swing", "Side reveal", [-92, 21], 0.075, 3],
    ["reverse", "Reverse arc", [141, -24], 0.12, 6],
    ["turn", "Full turn", [-328, 8], 0.03, 1],
    ["profile", "Profile", [59, 44], 0.19, 10],
    ["return", "Over the shoulder", [-173, -10], 0.02, 13]
  ];
  return [base, ...list2.map(([id5, title, orbit, bounce, lead]) => ({
    id: id5,
    title,
    spec: { ...spec, scene: {
      ...scene,
      revision: scene.revision + 1,
      orbit,
      bounce,
      hit: scene.hit - extra - lead,
      finish: { ...scene.finish, paint }
    } }
  }))];
}
function explore(project, out) {
  const began = performance.now(), list2 = options(project), folder = resolve4(out);
  const rush = fileURLToPath(new URL("./rush.mjs", import.meta.url));
  const { maxMs, revision, spec } = project;
  const cuts = [], unique = /* @__PURE__ */ new Set();
  const budget = () => {
    const left = Math.floor(maxMs - (performance.now() - began));
    check3(left > 0, "Rehearsal budget exhausted. Preserve completed previews.");
    return left;
  };
  mkdirSync4(folder, { mode: 448 });
  save(join4(folder, "input.json"), project);
  for (const { id: id5, title, spec: recipe } of list2) {
    const f = join4(folder, id5 + ".json"), dir = join4(folder, id5);
    save(f, recipe);
    execFileSync3(
      process.execPath,
      [rush, "build", f, join4(folder, "cache"), dir, "animatic"],
      { timeout: budget(), killSignal: "SIGKILL", stdio: ["ignore", "pipe", "pipe"] }
    );
    const record2 = JSON.parse(readFileSync4(join4(dir, "rush.json")));
    verify(record2, "rush");
    const row = record2.rows.find((r) => r.stage === "animatic");
    const hash2 = sha(readFileSync4(join4(dir, "animatic.mp4")));
    check3(hash2 === record2.outputs["animatic.mp4"] && !unique.has(hash2), "Missing, changed or duplicate preview");
    unique.add(hash2);
    const source = record2.outputs["recipe.json"];
    const points = [
      ["front", "bridge", "Shared enamel"],
      ["handle", "arm", "Lever and bounce"],
      ["contact", "die", "Stamp travel"],
      ["stock", "card", "Stock finish"]
    ];
    const samples = row.frames.map((frame2) => ({
      tick: frame2.f - recipe.scene.hit,
      marks: points.flatMap(([key2, id6]) => {
        const p = frame2.landmarks[key2], [x, y] = p.screen;
        return p.front === id6 && [x, y].every((n) => n >= 0 && n <= 1) ? [{ id: id6, x, y }] : [];
      })
    }));
    const objects2 = points.map(([, id6, control]) => ({ id: id6, status: "editable", control }));
    const shots = [{ id: "strike", source: "press", revision: source, start: 0, samples, objects: objects2 }];
    const hold = recipe.scene.frames - recipe.scene.hit;
    cuts.push({
      id: id5,
      title,
      frames: row.frames.length,
      clip: id5 + "/animatic.mp4",
      shots,
      checks: [
        { name: "Preview", status: "pass", detail: row.frames.length + " frames, contact f" + recipe.scene.hit + ", " + hold + " frames from contact through end." },
        { name: "Detail", status: "weak", detail: "Timing resolution. Check the mark after the die lifts." },
        { name: "Delivery", status: "missing", detail: "Final rendering and device review pending." }
      ]
    });
    budget();
  }
  const deadline = budget();
  const brief = {
    schema: 1,
    id: spec.scene.id,
    revision,
    rate: [30, 1],
    cuts,
    chosen: "original",
    brief: project.brief,
    intake: "Original code model and generated impact. Select a shot and review the final read.",
    assets: ["Press geometry", "Enamel and alloy", "Procedural contact sound"],
    stage: "Animatic",
    history: [
      "Source v" + spec.scene.revision + " \xB7 " + spec.scene.finish.paint,
      ...list2.length > 1 ? ["Shared enamel " + project.paint + " \xB7 at least " + project.extra + " more frames after impact"] : []
    ],
    spentMs: maxMs - deadline,
    budgetMs: maxMs,
    cents: 0
  };
  save(join4(folder, "brief.json"), brief);
  return print({ variants: cuts.length - 1, spentMs: brief.spentMs, budgetMs: maxMs, cents: 0 });
}

// ../studio/branch.mjs
import { existsSync, lstatSync as lstatSync4, mkdirSync as mkdirSync5, readFileSync as readFileSync5, writeFileSync as writeFileSync5 } from "node:fs";
import { execFileSync as execFileSync4 } from "node:child_process";
import { join as join5, resolve as resolve5 } from "node:path";
import { fileURLToPath as fileURLToPath2 } from "node:url";
import { isDeepStrictEqual as equal } from "node:util";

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
function ink(width2, height2) {
  const k = width2 / 720, pixels = Buffer.alloc(width2 * height2 * 3);
  function poly(points, color, opacity = 1) {
    if (opacity <= 0) return;
    const pts = points.map(([x, y]) => [k * x, k * y]);
    let low = height2, high = 0;
    for (const [, y] of pts) {
      low = Math.min(y, low);
      high = Math.max(y, high);
    }
    const [r, g, b] = color;
    for (let y = Math.max(0, Math.floor(low)); y < Math.min(height2, Math.ceil(high)); y++) {
      let lx = width2, hx = 0, n = 0;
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
      const start = Math.max(0, Math.floor(lx)), end = Math.min(width2, Math.ceil(hx));
      const alpha = opacity * n / 2;
      for (let x = start, i = 3 * (width2 * y + start); x < end; x++, i += 3) {
        const a = alpha * (Math.min(x + 1, hx) - Math.max(x, lx));
        pixels[i] = mix(pixels[i], r, a) + 0.5;
        pixels[i + 1] = mix(pixels[i + 1], g, a) + 0.5;
        pixels[i + 2] = mix(pixels[i + 2], b, a) + 0.5;
      }
    }
  }
  function box2(x, y, w, h, c, a) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, a);
  }
  function disc(x, y, r, c, a) {
    if (r <= 0) return;
    const steps = Math.max(8, Math.min(64, Math.ceil(r * 2)));
    poly(Array.from({ length: steps }, (_, i) => [x + r * Math.cos(i * 6.283185 / steps), y + r * Math.sin(i * 6.283185 / steps)]), c, a);
  }
  function line3(x, y, u, v, d, c, a) {
    const l = Math.hypot(u - x, v - y);
    if (!l) return;
    const i = (v - y) * d / (2 * l), j = (x - u) * d / (2 * l);
    poly([[x - i, y - j], [x + i, y + j], [u + i, v + j], [u - i, v - j]], c, a);
  }
  function type(copy, x, y, h, c, { alpha = 1, width: width3 = 0.69, weight = 0.135, tracking = 0.22 } = {}) {
    const step = h * (width3 + tracking), d = h * weight;
    for (const ch of copy) {
      if (ch !== " ") {
        const lines = glyphs[ch].split("|");
        for (const path2 of lines) {
          let prior;
          for (const code2 of path2.split(" ")) {
            const p = [x + code2[0] * h * width3 / 6, y + code2[1] * h / 8];
            if (prior) line3(...prior, ...p, d, c, alpha);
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
        line3(x + start[0] * h, y + start[1] * h, x + u * h, y + v * h, 0.146 * h, c, a);
        disc(x + u * h, y + v * h, 0.073 * h, c, a);
        start = [u, v];
      };
      const path2 = paths[ch];
      if (!path2) throw Error("Missing display digit");
      let start = path2[0];
      disc(x + h * start[0], y + start[1] * h, 0.073 * h, c, a);
      for (const p of path2.slice(1)) {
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
  return { pixels, poly, box: box2, disc, line: line3, type, numeral };
}

// ../studio/passage.mjs
var need6 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var integer2 = (v, a, b) => Number.isSafeInteger(v) && v >= a && v <= b;
var unit2 = (t) => Math.min(1, Math.max(0, t));
var ease = (t) => unit2(t) ** 3 * (10 + unit2(t) * (-15 + 6 * unit2(t)));
var ramp = (v, a, b) => ease((v - a) / (b - a));
var tau = Math.PI * 2;
function keys(o, list2) {
  need6(o && Object.getPrototypeOf(o) === Object.prototype && Object.keys(o).every((k) => list2.split(" ").includes(k)), "Expected " + list2);
}
function passage(job, map) {
  keys(job, "schema id kind revision span panel focus style mechanism cards");
  const { schema, id: id5, kind, revision, span: span5, style, mechanism, cards, focus, panel } = job;
  need6(
    schema === 1 && kind === "passage" && typeof id5 === "string" && /^[a-z][a-z0-9-]{0,50}$/.test(id5) && integer2(revision, 1, 9999),
    "Expected a versioned passage"
  );
  need6(
    ["type", "press", "search"].includes(mechanism) && Array.isArray(cards) && cards.length >= 3 && cards.length <= 20,
    "Select a mechanism with 3 to 20 cards"
  );
  const { format: format2, words, screens } = map, { rate: [num, den], width: width2, height: height2 } = format2;
  need6(integer2(width2, 180, 1440) && width2 % 2 === 0 && width2 * 16 === height2 * 9 && integer2(num, 1, 1e6) && integer2(den, 1, 1e6) && num / den >= 23 && num / den <= 61 && format2.audioHz === 48e3 && [1, 2].includes(format2.channels), "Use a vertical 48 kHz cut");
  need6(Array.isArray(span5) && span5.length === 2 && integer2(span5[0], 0, format2.frames - 1) && integer2(span5[1], span5[0] + 1, format2.frames) && !span5.some((f) => words.some((w) => w.f < f && w.end > f)), "Keep whole words in range");
  need6(!screens.some((s) => s.cut[0] < span5[1] && s.cut[1] > span5[0]), "Preserve the existing screen insert");
  const frames2 = span5[1] - span5[0], fps = num / den;
  need6(
    frames2 <= Math.min(fps * 30, 900) && Number.isFinite(panel) && panel >= 0.54 && panel <= 0.65 && Number.isFinite(focus) && focus >= 0 && focus <= 1,
    "Check crop and duration up to 30s"
  );
  keys(style, "paper ground accent");
  for (const key2 of ["paper", "ground", "accent"]) need6(/^#[a-f0-9]{6}$/i.test(style[key2]), "Use hex colors");
  const sample = (f) => Math.round(f * 48e3 * den / num);
  const copy = words.filter((w) => w.f >= span5[0] && w.end <= span5[1]).map((w, i) => ({ id: "word-" + i, f: w.f - span5[0], text: w.w }));
  const starts = cards.map((c, i) => {
    keys(c, "at word lead lines tag");
    const { at: at2, word, lead, lines } = c;
    need6(
      integer2(at2, span5[0], span5[1] - 1) && integer2(lead, 0, Math.ceil(0.6 * fps)) && copy.some((w) => w.f + span5[0] === at2 && w.text === word),
      "Bind each card to a word at its absolute cut frame"
    );
    need6(Array.isArray(lines) && lines.length === 2 && lines.every(printable), "Write two short lines per card");
    need6(c.tag === void 0 || printable(c.tag), "Use a short tag");
    const f = at2 - lead - span5[0];
    need6(i !== 0 || f === 0, "Start the first card at the selection edge");
    return f;
  });
  const shots = starts.map((f, i) => {
    const end = starts[i + 1] ?? frames2;
    need6(end - f >= Math.ceil(0.62 * fps), "Leave reading time for each beat");
    return { id: "beat-" + i, span: [f, end], lines: cards[i].lines, ...cards[i].tag ? { tag: cards[i].tag } : {} };
  });
  const objects2 = [{ id: "carrier", kind: "graphic", mechanism }, { id: "lettering", kind: "type" }];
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
  const edits = Object.fromEntries(events.map((e) => [e.id, { gainDb: mechanism === "search" ? -25 : -18 }]));
  const scene = {
    schema: 1,
    id: id5,
    revision,
    sourceHash: map.hash,
    style,
    format: { ...format2, frames: frames2, samples: sample(frames2) },
    words: copy,
    objects: objects2,
    events,
    shots
  };
  return seal({ schema: 1, kind: "passage", scene, job, hits, contacts: [], edits });
}
function passagePainter(plan) {
  const { scene, job: { style, mechanism, panel } } = plan;
  const { width: width2, height: height2, rate: [n, d] } = scene.format;
  const h = 2 * Math.round(height2 * panel / 2), g = ink(width2, h);
  const { pixels, box: box2, disc, line: line3, poly, type } = g;
  const paper3 = rgb(style.paper), dark = rgb(style.ground), color = rgb(style.accent), black = [0, 2, 4];
  const soft = blend(paper3, dark, 0.48), shadow = blend(black, dark, 0.24);
  const base = Buffer.alloc(pixels.length);
  let seed = 333;
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < width2; i++) {
    seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
    const u = i / width2 - 0.5, v = j / h - 0.26, b = 11 * (seed / 4294967296 - 0.5);
    const light = Math.exp(-6 * (u * u + v * v));
    for (let q = 0; q < 3; q++) base[k++] = Math.min(255, Math.max(0, dark[q] + b + light * (12 + 0.06 * color[q]) - 6 * v));
  }
  function center(s, x, y, w, max, c, a = 1, spacing = 0.24, weight = 0.145) {
    const H = Math.min(max, w / (s.length * (0.67 + spacing) - spacing));
    type(s, x - (s.length * (0.67 + spacing) - spacing) * H / 2, y - H / 2, H, c, { alpha: a, width: 0.67, weight, tracking: spacing });
  }
  function burst(x, y, a, r, col) {
    for (let i = 0; i < 12; i++) {
      const t = i * tau / 12 + a;
      line3(x + Math.cos(t) * r * 0.23, y + Math.sin(t) * r * 0.23, x + Math.cos(t) * r, y + Math.sin(t) * r, r * 0.16, col);
    }
  }
  function press(i, t, lines) {
    const q = ramp(t, -1, 6), settle = 12 * Math.exp(-0.24 * Math.max(0, t - 6)) * Math.sin(0.55 * Math.max(0, t - 6));
    const dy = 398 * q + settle;
    function ticket(y, [top, bottom], idx) {
      if (y > 720) return;
      for (let j = 7; j >= 1; j--) box2(101 - j * 2, y + j * 2, 518 + j * 4, 388, black, 0.11);
      box2(101, y, 518, 388, blend(paper3, dark, 0.04));
      for (let k = 0; k < 36; k++) {
        const v = k / 36;
        box2(101, y + 388 * v, 518, 11, shadow, 0.06 * v + 0.075 * (0.5 + 0.5 * Math.cos(v * tau)));
      }
      for (let k = 0; k < 13; k++) {
        for (const x of [119, 601]) disc(x, y + 14 + 30 * k, 6, shadow);
      }
      box2(146, y + 26, 428, 45, dark);
      burst(171, y + 48, 0, 13, color);
      const tag = scene.shots[idx].tag;
      if (tag) center(tag, 360, y + 48, 292, 24, paper3, 1, 0.29);
      else for (let k = 0; k < 41; k++) box2(231 + k * 6, y + 39, k * 13 % 4 + 1, 20, paper3, 0.9);
      burst(548, y + 48, 0, 13, color);
      center(top, 360, y + 132, 397, 42, dark);
      center(bottom, 360, y + 226, 395, 80, dark, 1, 0.21, 0.175);
      for (let k = 0; k < 39; k++) box2(150 + k * 11, y + 293, 6, 1.8, dark, 0.7);
      for (let k = 0; k < scene.shots.length; k++) disc(172 + 376 * k / (scene.shots.length - 1), y + 333, k === idx ? 9 : 5, k === idx ? color : dark);
      for (let k = 0; k < 34; k++) poly([[101 + k * 15.25, y + 388], [116.25 + k * 15.25, y + 388], [108.625 + k * 15.25, y + 380]], dark);
    }
    if (i) ticket(149 + dy + 360 * ramp(t, 3, 12), scene.shots[i - 1].lines, i - 1);
    ticket(149 + dy - 398, lines, i);
    base.copy(pixels, 0, 0, Math.round(150 * width2 / 720) * width2 * 3);
    for (let j = 0; j < 27; j++) box2(101, 150 + j, 518, 1, black, 0.72 * (1 - j / 27) ** 2);
    box2(55, 57, 610, 96, shadow);
    for (let j = 0; j < 47; j++) box2(77, 98 + j, 566, 1.5, blend(black, soft, 0.16 + 0.52 * Math.sin(j * Math.PI / 47) ** 3));
    for (let k = 0; k < 24; k++) box2(83 + 23 * k, 106, 1, 30, shadow, 0.48);
    for (const x of [96, 624]) {
      disc(x, 108, 33, shadow);
      disc(x, 108, 27, soft);
      disc(x, 108, 24, dark);
      burst(x, 108, (i + q) * 1.9, 17, color);
    }
    box2(148, 78, 424, 4, paper3, 0.16);
    box2(148, 78, 424 * (i + q) / scene.shots.length, 4, color);
  }
  function search(i, t, [a, b]) {
    const sweep = ramp(t, 0, 9), sign = i % 2 ? -1 : 1;
    const time2 = scene.shots[i].span[0] * 30 * d / n + t;
    const x = 360 + sign * (84 - 168 * sweep), y = 308 + 13 * Math.sin(time2 * 0.046);
    for (let j = 0; j < 20; j++) {
      const v2 = 75 + j * 26;
      for (let k = 0; k < 10; k++) {
        const u2 = 60 + k * 61, len = 14 + (k * 19 + j * 13) % 41;
        box2(u2, v2, len, 5, paper3, 0.1 + 0.13 * ((j + k) % 3 === 0));
      }
    }
    line3(x, 38, x, 600, 1, color, 0.8);
    line3(41, y, 679, y, 1, color, 0.8);
    for (let k = 0; k < 2; k++) {
      const u2 = k ? 655 : 65;
      box2(u2, 44, 1, 38, paper3);
      box2(u2 - (k ? 38 : 0), 44, 38, 1, paper3);
      box2(u2, 562, 1, 38, paper3);
      box2(u2 - (k ? 38 : 0), 600, 38, 1, paper3);
    }
    const angle = (x - 360) * 8e-3;
    const u = Math.sin(angle), v = Math.cos(angle);
    for (const [length, size, c] of [[325, 68, black], [321, 60, soft], [317, 52, dark]]) {
      line3(x + u * 175, y + v * 175, x + u * length, y + v * length, size, c);
    }
    for (let j = 248; j < 306; j += 7) line3(x + u * j - v * 22, y + v * j + u * 22, x + u * j + v * 22, y + v * j - u * 22, 2, soft, 0.6);
    for (let j = 6; j >= 1; j--) disc(x, y + j * 3, 217 + j * 2, black, 0.12);
    for (const [r, c] of [[218, soft], [215, shadow], [208, paper3], [203, dark], [186, soft], [184, shadow]]) disc(x, y, r, c);
    for (let j = 0; j < 80; j++) {
      const theta = j * tau / 80 + (i + sweep) * 0.32, cos = Math.cos(theta), sin = Math.sin(theta);
      const r = j % 5 ? 195 : 190;
      line3(x + cos * r, y + sin * r, x + cos * 201, y + sin * 201, j % 5 ? 1 : 3, j % 5 ? soft : color);
    }
    for (let j = 0; j < 10; j++) {
      const r = 173 - j * 8;
      disc(x, y, r, soft, 0.013);
    }
    const reveal = ramp(t, 1, 6), tag = scene.shots[i].tag;
    if (!tag) burst(x, y - 125, time2 * 0.018, 21, color);
    else center(tag, x, y - 118, 212, 21, paper3, reveal);
    center(a, x, y - 49, 310, 37, paper3, reveal);
    center(b, x, y + 22, 334, 63, color, reveal, 0.2, 0.16);
    box2(x - 99, y + 80, 198, 1, soft, 0.44);
    for (let j = 0; j < scene.shots.length; j++) disc(x - 73 + 146 * j / (scene.shots.length - 1), y + 112, j === i ? 6 : 3, j === i ? color : soft);
    const scan = y - 149 + 298 * sweep;
    const half = Math.sqrt(166 ** 2 - (scan - y) ** 2);
    box2(x - half, scan, half * 2, 3, color, 1 - sweep);
  }
  function kinetic(i, t, [a, b]) {
    const edge = ramp(t, -2, 5), sign = i % 2 ? 1 : -1;
    const wave = t < 6 ? 0 : Math.sin((t - 6) * 0.52) * Math.exp(-(t - 6) * 0.23);
    const s = 0.2 + 0.05 * (1 - edge) + 0.019 * wave;
    const y = 317 + wave * 9;
    const x = 360 + sign * (1 - edge) * 43;
    const tail = ramp(t, 0, 6);
    center(a, x, y - 103, 566, 59, paper3, edge, 0.28, 0.117);
    box2(70, y - 30, 580, 1, paper3, 0.26);
    box2(sign > 0 ? 70 : 650 - 580 * tail, y - 32, 580 * tail, 5, color);
    center(b, 360 - sign * (1 - tail) * 47, y + 79, 562, 134, color, tail, s, 0.178);
    const angle = i * 0.33 + edge * 0.33 + t * 0.015;
    if (scene.shots[i].tag) center(scene.shots[i].tag, 360, 92, 431, 35, paper3, edge);
    else burst(360, 92, angle, 39, color);
    for (let j = 0; j < scene.shots.length; j++) {
      const x2 = 360 + 34 * (j - (scene.shots.length - 1) / 2);
      box2(x2 - 11, 541, 22, 4, j <= i ? paper3 : soft, j <= i ? 0.9 : 0.28);
    }
  }
  return { h, paint(f) {
    base.copy(pixels);
    const i = scene.shots.findIndex((s) => f < s.span[1]), shot = scene.shots[i];
    const t = (f - shot.span[0]) * 30 * d / n;
    ({ press, search, type: kinetic })[mechanism](i, t, shot.lines);
    return pixels;
  } };
}

// ../studio/sound.mjs
import { createHash as createHash5 } from "node:crypto";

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
        const at2 = atRest.get(p.id);
        if (at2 && at2[0] === p.at[0] && at2[1] === p.at[1]) {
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
  const { frames: frames2, rate: [num, den], audioHz } = format2;
  const sampleAt = (frame2) => Math.round(frame2 * den * audioHz / num);
  const total = sampleAt(frames2);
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
      const frame2 = f + offsetFrames;
      if (frame2 < 0 || frame2 >= frames2 || sampleAt(frame2) >= total) {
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
  for (const id5 of Object.keys(edits)) {
    if (!result.some((cue) => cue.id === id5)) throw new TypeError("Unknown sound cue " + id5 + ".");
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
    const body = 0.82 * Math.sin(tau2 * (113 * t + 0.79 * (1 - Math.exp(-93 * t)))) * Math.exp(-24 * t);
    const grain = 0.51 * Math.sin(tau2 * 288 * t + 0.8) * Math.exp(-31 * t) + 0.47 * Math.sin(tau2 * 473 * t) * Math.exp(-51 * t) + 0.29 * Math.sin(tau2 * 914 * t + 1.7) * Math.exp(-66 * t) + 0.15 * Math.sin(tau2 * 2146 * t) * Math.exp(-107 * t);
    buffer[i] = strike + body + grain;
  }
}
function paper(buffer, hz, rng, feed) {
  const edge = band(hz, 1450, 9300);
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
    buffer[i] = snap + edge(rng() * 2 - 1) * flick + brush(rng() * 2 - 1) * slip;
  }
}
function foley(cue, index, hz) {
  const heavy = cue.material === "wood";
  const feed = cue.verb === "feed";
  const rng = random(cue.id + "/" + index);
  const source = new Float32Array(Math.round(hz * (heavy ? 0.34 : 0.213)));
  if (cue.material === "metal") {
    for (let i = 0; i < source.length; i++) {
      const t = i / hz;
      source[i] = (rng() - 0.5) * Math.exp(-410 * t) + Math.sin(tau2 * 479 * t + 0.1) * Math.exp(-32 * t) + 0.57 * Math.sin(tau2 * 1527 * t + 0.3) * Math.exp(-24 * t);
    }
  } else if (heavy) wood(source, hz, rng);
  else paper(source, hz, rng, feed);
  const target = heavy ? 0.45 : (feed ? 0.097 : 0.15) * (0.83 + 0.23 * rng());
  for (const [delay, gain] of [[0.011, 0.088], [0.023, 0.051], [0.047, 0.025]]) {
    const samples = Math.round(hz * delay);
    for (let i = source.length - 1; i >= samples; i--) source[i] += source[i - samples] * gain;
  }
  let peak = 0;
  for (const x of source) peak = Math.max(peak, Math.abs(x));
  const factor = 32767 * target * 10 ** (cue.gainDb / 20) / peak;
  return Int32Array.from(source, (value, i) => Math.round(value * factor * Math.min(1, (source.length - i - 1) / (hz * 7e-3))));
}

// ../studio/sound.mjs
var digest3 = (bytes2) => createHash5("sha256").update(bytes2).digest("hex");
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
  const schedule3 = cues(plan, edits);
  const { frames: frames2, rate, audioHz } = plan.scene.format;
  const samples = Math.round(frames2 * rate[1] * audioHz / rate[0]);
  const input3 = dialogue === void 0 ? null : readPcm16(dialogue, audioHz, samples);
  const channels = input3?.channels ?? 1;
  const files = {};
  const stems = {};
  const tracks2 = { paper: new Int32Array(samples), wood: new Int32Array(samples) };
  if (schedule3.some((cue) => cue.material === "metal")) tracks2.metal = new Int32Array(samples);
  function expand(mono) {
    return channels === 1 ? mono : Int32Array.from({ length: mono.length * 2 }, (_, i) => mono[i >> 1]);
  }
  for (const [position, cue] of schedule3.entries()) {
    const track = tracks2[cue.material];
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
    Object.assign(cue, save5(name, expand(clip)), { samples: clip.length });
  }
  const mix2 = new Int32Array(samples * channels);
  function save5(name, pcm2) {
    const peak = verifyPeak(pcm2, name);
    const file = name + ".wav";
    files[file] = writePcm16(pcm2, audioHz, channels);
    return { file, peak, sha256: digest3(files[file]) };
  }
  if (input3 && !mute) {
    for (let i = 0; i < mix2.length; i++) mix2[i] = input3.pcm.readInt16LE(i * 2);
  }
  stems.dialogue = save5("dialogue", mix2);
  for (const [name, mono] of Object.entries(tracks2)) {
    const stem = expand(mono);
    stems[name] = save5(name, stem);
    for (let i = 0; i < mix2.length; i++) mix2[i] += stem[i];
  }
  const master = save5("mix", mix2);
  const active2 = schedule3.filter((cue) => !mute && !cue.muted).sort((a, b) => a.sample - b.sample);
  const markers = active2.map((cue) => ({ frame: cue.frame, label: cue.id }));
  const syncEvents = active2.map((cue) => ({ name: cue.id, time: cue.sample / audioHz }));
  files["markers.json"] = Buffer.from(JSON.stringify(markers, null, 2) + "\n");
  const manifest = {
    schema: 1,
    scene: plan.scene.id,
    revision: plan.scene.revision,
    planHash: plan.hash,
    rate,
    frames: frames2,
    audioHz,
    samples,
    channels,
    pcmBits: 16,
    mute,
    dialogue: input3 ? { sha256: digest3(dialogue) } : null,
    source: tracks2.metal ? "Original synthesized metal and wood" : "Original synthesized paper and wood",
    cues: schedule3,
    stems,
    master,
    markers,
    syncEvents
  };
  return { manifest, files };
}

// ../studio/branch.mjs
var need7 = (ok, m) => {
  if (!ok) throw new TypeError(m);
};
var engine = fileURLToPath2(new URL("./production.mjs", import.meta.url));
var hash = (h) => typeof h === "string" && /^[a-f0-9]{64}$/.test(h);
var text2 = (v) => typeof v === "string" && v.trim() && v.length <= 480 && !/[\x00-\x1f]/.test(v);
var save2 = (file, data) => writeFileSync5(file, print(data), { flag: "wx", mode: 384 });
var regular = (file) => {
  const s = lstatSync4(file);
  need7(s.isFile() && s.size <= 1e9, "Expected a regular drawing file");
  return readFileSync5(file);
};
var json = (file) => JSON.parse(regular(file));
var dig = (file) => sha(regular(file));
var range = (v, n) => Array.isArray(v) && v.length === 2 && v.every(Number.isSafeInteger) && v[0] >= 0 && v[1] > v[0] && v[1] <= n;
var inside2 = (f, list2) => list2.some(([a, b]) => a <= f && f < b);
function changes(a, b) {
  need7(a.length === b.length, "Observation count changed");
  const out = [];
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) continue;
    if (out.at(-1)?.[1] === i) out.at(-1)[1]++;
    else out.push([i, i + 1]);
  }
  return out;
}
var editable = ["headline", "copy", "tag", "lead"];
var at = (cards, index, key2) => key2 === "headline" ? cards[index].lines[0] : key2 === "copy" ? cards[index].lines[1] : cards[index][key2] ?? null;
function set(cards, index, key2, v) {
  const card = cards[index];
  if (key2 === "lead") need7(Number.isSafeInteger(v) && v >= 0, "Lead is in frames");
  else need7(key2 === "tag" && v === null || printable(v), "Use supported text of at most fourteen characters per line");
  if (key2 === "headline" || key2 === "copy") card.lines[key2 === "headline" ? 0 : 1] = v;
  else if (v === null) delete card.tag;
  else card[key2] = v;
}
function merge(base, artist, request) {
  const { cards: bc, revision: br, ...a } = base, { cards: ac, revision: ar, ...b } = artist;
  need7(base.kind === "passage" && equal(a, b) && br <= ar && bc.length === ac.length && bc.every((c, i) => c.at === ac[i].at && c.word === ac[i].word), "Incompatible sources or changed word anchors. Reconcile manually.");
  need7(
    request?.schema === 1 && typeof request.branch === "string" && /^[a-z][a-z0-9-]{0,50}$/.test(request.branch) && text2(request.intent) && Array.isArray(request.edits) && request.edits.length > 0 && request.edits.length <= 80 && Object.keys(request).every((k) => ["schema", "branch", "base", "observed", "intent", "edits", "locks"].includes(k)),
    "Supply a named branch, intent and explicit shot edits"
  );
  const entries = /* @__PURE__ */ new Map();
  for (const op of request.edits) {
    const key2 = op.shot + "/" + op.field;
    need7(
      /^beat-(0|[1-9]\d?)$/.test(op.shot) && Number(op.shot.slice(5)) < bc.length && editable.includes(op.field) && Object.hasOwn(op, "to") && !entries.has(key2) && Object.keys(op).every((k) => ["shot", "field", "from", "to", "resolution"].includes(k)),
      "Use each existing shot and supported field once"
    );
    entries.set(key2, op);
  }
  const target = structuredClone(artist), conflicts = [], preserved = [], writes = [], decisions2 = [];
  for (const [i] of bc.entries()) for (const field of editable) {
    const shot = "beat-" + i, op = entries.get(shot + "/" + field);
    const before = at(bc, i, field), now = at(ac, i, field);
    const manual = before !== now;
    if (!op) {
      if (manual) preserved.push({ shot, field, value: now });
      continue;
    }
    need7(before === op.from && before !== op.to, "Stale or unchanged proposed field");
    if (manual && now !== op.to) {
      if (!op.resolution) {
        conflicts.push({ shot, field, before, now, proposed: op.to });
        continue;
      }
      const { choice, observed, reason } = op.resolution;
      need7(["keep", "branch"].includes(choice) && observed === now && text2(reason), "Resolve the exact observed field explicitly");
      decisions2.push({ shot, field, choice, observed, reason });
      if (choice === "keep") {
        preserved.push({ shot, field, value: now });
        continue;
      }
    } else need7(!op.resolution, "Unexpected resolution");
    if (now !== op.to) {
      set(target.cards, i, field, op.to);
      writes.push({ shot, field, from: now, to: op.to });
    } else preserved.push({ shot, field, value: now });
  }
  target.revision += Number(writes.length > 0);
  return { conflicts, preserved, writes, decisions: decisions2, target };
}
function readDrawing(root) {
  const dir = resolve5(root), file = (name) => join5(dir, name);
  for (const name of ["", "input", "stems"]) need7(lstatSync4(file(name)).isDirectory(), "Use the actual drawing folder");
  const receipt = json(file("delivery.json")), plan = json(file("plan.json")), job = json(file("scene.json"));
  verify(receipt, "drawing");
  verify(plan, "passage");
  const map = json(file("input/map.json")), take = json(file("input/receipt.json"));
  verify(map, "cut");
  verify(take, "rough-cut");
  need7(take.hash === receipt.input && take.mapHash === map.hash && take.sourceHash === map.sourceHash && ["map.json", "voice.wav", "rough.mov"].every((n) => dig(file("input/" + n)) === take.outputs[n]), "Changed footage or source map");
  need7(receipt.planHash === plan.hash && equal(job, plan.job) && equal(passage(job, map), plan) && receipt.engine === dig(engine) && receipt.engine === dig(file("production.mjs")) && receipt.graphics.length === plan.scene.format.frames && receipt.graphics.every(hash), "Unverified drawing or renderer. Rebuild a separate base.");
  for (const name of ["scene.json", "master.mov", "plan.json", "review.mp4", "index.html", "route.json", "stems/dialogue.wav", "stems/mix.wav", "stems/mix.json", "stems/markers.json"])
    need7(hash(receipt.outputs[name]), "Incomplete drawing receipt");
  for (const [name, h] of Object.entries(receipt.outputs)) {
    need7(
      /^(?:stems\/)?[a-z0-9-]+\.(?:mp4|html|mov|json|wav)$/.test(name) && dig(file(name)) === h,
      "Changed drawing output. Save manual changes as a new rendered delivery."
    );
  }
  return { receipt, plan, map, job, file };
}
function blocks(pcm2, format2) {
  const { rate: [n, d], frames: frames2, channels } = format2;
  const at2 = (f) => Math.round(f * 48e3 * d / n) * channels * 2;
  need7(pcm2.length === at2(frames2), "Incomplete master audio");
  return Array.from({ length: frames2 }, (_, f) => sha(pcm2.subarray(at2(f), at2(f + 1))));
}
var pcm = (wav, fmt) => readPcm16(wav, 48e3, fmt.samples).pcm;
var schedule = (plan) => plan.hits.map(({ id: id5, f, sample }) => ({ id: id5, frame: f, sample }));
var cacheKeys = (plan, pixels, tracks2) => pixels.map((art, i) => sha(JSON.stringify([art, tracks2[i], plan.scene.sourceHash, i])));
function protect(delta, locks, n) {
  need7(Array.isArray(locks) && locks.every((l) => range(l, n)), "Use half-open frame locks");
  const hits = [...delta.picture, ...delta.sound].filter(([a, b]) => locks.some(([x, y]) => a < y && x < b));
  need7(!hits.length, "A protected range would change");
}
function impact(baseFolder, currentFolder, request) {
  const old = readDrawing(baseFolder), live = readDrawing(currentFolder);
  need7(
    request.base === old.receipt.hash && request.observed === live.receipt.hash && old.receipt.input === live.receipt.input,
    "Stale request. Inspect both branches again."
  );
  const { conflicts, preserved, writes, decisions: decisions2, target } = merge(old.job, live.job, request);
  const common = { schema: 1, kind: "change-plan", request, conflicts, preserved, writes, decisions: decisions2 };
  if (conflicts.length || !writes.length) return seal({ ...common, state: conflicts.length ? "conflict" : "unchanged" });
  const plan = passage(target, live.map), brush = passagePainter(plan);
  const fmt = plan.scene.format;
  const graphics = Array.from({ length: fmt.frames }, (_, f) => sha(brush.paint(f)));
  const dialogue = regular(live.file("stems/dialogue.wav"));
  const track = sound(plan, { dialogue, edits: plan.edits });
  const current = blocks(pcm(regular(live.file("stems/mix.wav")), fmt), fmt);
  const future = blocks(pcm(track.files["mix.wav"], fmt), fmt);
  const picture = changes(live.receipt.graphics, graphics), audio = changes(current, future);
  const oldKeys = cacheKeys(live.plan, live.receipt.graphics, current), newKeys = cacheKeys(plan, graphics, future);
  const before = schedule(live.plan), after = schedule(plan);
  const delta = {
    picture,
    sound: audio,
    cache: changes(oldKeys, newKeys),
    objects: [...new Set(writes.flatMap((w) => w.field === "lead" ? ["carrier", "lettering"] : ["lettering"]))],
    layers: plan.scene.shots.flatMap((s, i) => equal(s, live.plan.scene.shots[i]) ? [] : [s.id]),
    captions: writes.filter((w) => w.field !== "lead").map((w) => w.shot + "/" + w.field),
    cues: after.flatMap((v, i) => equal(v, before[i]) ? [] : [{ from: before[i], to: v }]),
    stems: Object.keys(track.files).filter((k) => sha(track.files[k]) !== live.receipt.outputs["stems/" + k]),
    assets: [],
    dialogue: sha(dialogue)
  };
  protect(delta, request.locks, fmt.frames);
  return seal({ ...common, state: "ready", target, delta, expected: {
    plan: plan.hash,
    graphics: sha(JSON.stringify(graphics)),
    mix: sha(track.files["mix.wav"]),
    keys: sha(JSON.stringify(newKeys))
  } });
}
function observe(drawing) {
  const run3 = (args) => execFileSync4("ffmpeg", [
    "-nostdin",
    "-v",
    "error",
    "-xerror",
    "-protocol_whitelist",
    "file",
    "-f",
    "mov",
    "-i",
    drawing.file("master.mov"),
    ...args,
    "-"
  ], { timeout: 12e4, maxBuffer: 24e6 });
  const hashes = String(run3(["-map", "0:v:0", "-fps_mode", "passthrough", "-f", "framehash", "-hash", "sha256"])).trim().split("\n").filter((line3) => line3.startsWith("0,")).map((line3, i) => {
    const fields3 = line3.split(",").map((s) => s.trim());
    need7(Number(fields3[2]) === i && hash(fields3[5]), "Incomplete frame clock");
    return fields3[5];
  });
  const fmt = drawing.plan.scene.format;
  need7(hashes.length === fmt.frames, "Incomplete decoded master");
  const samples = run3(["-map", "0:a:0", "-f", "s16le"]);
  need7(samples.equals(pcm(regular(drawing.file("stems/mix.wav")), fmt)), "Master audio differs from committed mix");
  return { hashes, tracks: blocks(samples, fmt) };
}
function confirm(source, branch, plan) {
  const live = readDrawing(source), next = readDrawing(branch);
  const { request, expected, delta } = plan;
  need7(live.receipt.hash === request.observed && live.receipt.input === next.receipt.input && equal(next.job, plan.target) && next.plan.hash === expected.plan && sha(JSON.stringify(next.receipt.graphics)) === expected.graphics && next.receipt.outputs["stems/mix.wav"] === expected.mix && next.receipt.outputs["stems/dialogue.wav"] === delta.dialogue, "Unrelated changes or stale delivery. Preserve both versions.");
  const a = observe(live), b = observe(next);
  const keys2 = cacheKeys(next.plan, next.receipt.graphics, b.tracks);
  const before = schedule(live.plan);
  const actual = {
    picture: changes(a.hashes, b.hashes),
    sound: changes(a.tracks, b.tracks),
    cache: changes(cacheKeys(live.plan, live.receipt.graphics, a.tracks), keys2),
    layers: next.plan.scene.shots.filter((s, i) => !equal(s, live.plan.scene.shots[i])).map((s) => s.id),
    cues: schedule(next.plan).flatMap((v, i) => equal(v, before[i]) ? [] : [{ from: before[i], to: v }]),
    stems: Object.keys(next.receipt.outputs).filter((k) => k.startsWith("stems/") && k !== "stems/mix.json" && next.receipt.outputs[k] !== live.receipt.outputs[k]).map((k) => k.slice(6))
  };
  protect(actual, request.locks, b.hashes.length);
  need7(
    sha(JSON.stringify(keys2)) === expected.keys && Object.entries(actual).every(([k, v]) => equal(v, delta[k])),
    "Decoded master changed outside the forecast or a predicted edit did not render. Keep the playable parent."
  );
  const locked = b.hashes.filter((_, i) => inside2(i, request.locks)).length;
  return seal({
    schema: 1,
    kind: "branch-receipt",
    change: plan.hash,
    parent: live.receipt.hash,
    delivery: next.receipt.hash,
    observed: actual,
    frames: b.hashes.length,
    locked,
    master: next.receipt.outputs["master.mov"],
    review: next.receipt.outputs["review.mp4"],
    protection: "Decoded master pictures and PCM. Distribution encodes are separate."
  });
}
function revise(base, live, plan, folder, inspect3 = false) {
  verify(plan, "change-plan");
  need7(plan.state === "ready", "Resolve conflicts and plan a real change first");
  const dir = resolve5(folder), at2 = (n) => join5(dir, n);
  const old = readDrawing(live);
  need7(plan.request.observed === old.receipt.hash, "Stale parent");
  const parent = { hash: old.receipt.hash, file: old.file("review.mp4") };
  if (!existsSync(dir)) {
    if (inspect3) return { state: "absent", parent };
    need7(equal(plan, impact(base, live, plan.request)), "Replan with the exact original and inspected deliveries");
    mkdirSync5(dir, { mode: 448 });
    save2(at2("change.json"), plan);
    save2(at2("new-scene.json"), plan.target);
    execFileSync4(
      process.execPath,
      [engine, "redraw", resolve5(live), at2("movie"), at2("new-scene.json")],
      { timeout: 28e4, stdio: ["ignore", "pipe", "pipe"] }
    );
  }
  need7(
    lstatSync4(dir).isDirectory() && equal(json(at2("change.json")), plan) && equal(json(at2("new-scene.json")), plan.target),
    "Different branch or changed input. Use a new branch folder."
  );
  const already = existsSync(at2("receipt.json"));
  if (!existsSync(at2("movie/delivery.json"))) {
    need7(!already, "Committed delivery missing. Return to the parent.");
    return { state: "incomplete", parent, retry: "Keep this attempt. Inspect the parent before using a fresh branch." };
  }
  const receipt = confirm(live, at2("movie"), plan);
  if (already) need7(equal(json(at2("receipt.json")), receipt), "Branch receipt changed");
  else if (!inspect3) save2(at2("receipt.json"), receipt);
  return { state: already || !inspect3 ? "verified" : "verified-unrecorded", parent, file: at2("movie/review.mp4"), receipt };
}

// ../studio/export-review.mjs
import { spawn as spawn2, execFileSync as execFileSync5 } from "node:child_process";
import { openSync as openSync2, readSync as readSync2, closeSync as closeSync2, fstatSync, lstatSync as lstatSync5 } from "node:fs";
import { createHash as createHash6 } from "node:crypto";
import { resolve as resolve6 } from "node:path";
var need8 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var integer3 = (n) => Number.isSafeInteger(n) && n >= 0;
var rgb2 = (v) => Array.isArray(v) && v.length === 3 && v.every((n) => integer3(n) && n <= 255);
var span2 = (v, n) => Array.isArray(v) && v.length === 2 && v.every(integer3) && v[0] < v[1] && v[1] <= n;
var code = (v) => typeof v === "string" && /^[a-z][a-z0-9-]{0,63}$/.test(v);
var text3 = (s) => typeof s === "string" && s.trim() && s.length <= 500;
var within = (f, v) => v[0] <= f && f < v[1];
var full2 = [0, 0, 1, 1];
var input = (p) => ["-v", "error", "-nostdin", "-xerror", "-protocol_whitelist", "file", "-f", "mov", "-i", resolve6(p)];
var bounded = { timeout: 18e4, maxBuffer: 48e6, stdio: ["ignore", "pipe", "pipe"] };
function movieDigest(path2, reference = false) {
  const max = reference ? 4e9 : 12e8;
  const before = lstatSync5(path2);
  need8(
    before.isFile() && before.size > 0 && before.size <= max,
    reference ? "Expected a local reference MOV or MP4 within 4 GB" : "Expected a local delivery MOV or MP4 within 1.2 GB"
  );
  const fd = openSync2(path2, "r");
  try {
    const start = fstatSync(fd);
    need8(start.isFile() && start.dev === before.dev && start.ino === before.ino && start.size === before.size, "Movie changed before hashing");
    const digest6 = createHash6("sha256");
    const chunk = Buffer.allocUnsafe(Math.min(1024 * 1024, start.size));
    for (let pos = 0; pos < start.size; ) {
      const n = readSync2(fd, chunk, 0, Math.min(chunk.length, start.size - pos), pos);
      need8(n > 0, "Truncated movie");
      digest6.update(chunk.subarray(0, n));
      pos += n;
    }
    const end = fstatSync(fd);
    need8(start.size === end.size && start.mtimeMs === end.mtimeMs, "Movie changed during hashing");
    return digest6.digest("hex");
  } finally {
    closeSync2(fd);
  }
}
var dims = ({ width: w, height: h }) => [w, h];
var clock = (f, s) => Math.round(f * 48e3 * s.rate[1] / s.rate[0]);
var active = (spec, row) => [Math.max(row.span[0], row.visible?.[0] ?? 0), Math.min(row.span[1], row.visible?.[1] ?? spec.frames)];
function contract(s) {
  need8(s?.schema === 1 && code(s.id) && text3(s.basis) && [s.reference, s.export].every((d) => typeof d === "string" && /^[a-f0-9]{64}$/.test(d)) && s.reference !== s.export && integer3(s.frames) && s.frames > 0 && s.frames <= 7200 && Array.isArray(s.rate) && s.rate.length === 2 && s.rate.every((v) => integer3(v) && v > 0) && s.rate[0] / s.rate[1] >= 10 && s.rate[0] / s.rate[1] <= 120 && dims(s).every((v) => integer3(v) && v >= 32 && v <= 4096) && s.frames * s.width * s.height <= 4e9 && clock(s.frames, s) <= 22e6 && ["strict", "distribution"].includes(s.mode) && [1, 2].includes(s.channels) && typeof s.alpha === "boolean" && typeof s.native === "boolean" && (!s.native || integer3(s.compId)) && Array.isArray(s.checks) && s.checks.length <= 128, "Pin a bounded independent reference and export with a checked format and scope");
  const ids2 = /* @__PURE__ */ new Set(["audio-start", "audio-tail", "layout", "picture", "waveform", "silence", "alpha", "channel-left", "channel-right"]);
  for (const c of s.checks) {
    need8(
      code(c.id) && !ids2.has(c.id) && span2(c.span, s.frames) && (!c.visible || span2(c.visible, s.frames)),
      "Use a distinct check id and in-range half-open times"
    );
    ids2.add(c.id);
    region(c.rect);
    switch (c.kind) {
      case "count":
        need8(rgb2(c.color) && integer3(c.tolerance) && c.tolerance <= 80 && integer3(c.minPixels) && c.minPixels > 0 && integer3(c.expected), "Declare separate colored marks");
        break;
      case "word":
        need8(text3(c.expected) && text3(c.evidence) && c.color && rgb2(c.color) && integer3(c.minPixels) && c.minPixels > 0 && integer3(c.tolerance) && c.tolerance <= 80, "Pin a checked word and its visible ink");
        break;
      case "read":
        need8(text3(c.expected) && ["voice", "caption", "graphic"].includes(c.channel), "Declare exactly what must be read or heard");
        break;
      case "impact":
        need8(
          integer3(c.at) && within(c.at, c.span) && integer3(c.toleranceSamples) && Number.isFinite(c.minimum) && c.minimum > 0 && c.minimum <= 1,
          "Declare the peak, minimum and timing tolerance"
        );
        break;
      case "plate":
      case "hold":
      case "cut":
      case "motion":
        break;
      default:
        throw Error("Unsupported export check");
    }
  }
  return s;
}
function probe2(path2, s) {
  const cmd = (args) => JSON.parse(execFileSync5("ffprobe", ["-v", "error", "-protocol_whitelist", "file", "-f", "mov", "-of", "json", ...args, resolve6(path2)], bounded));
  const { streams } = cmd(["-show_streams"]);
  const [video] = streams.filter((x) => x.codec_type === "video"), [audio] = streams.filter((x) => x.codec_type === "audio");
  need8(streams.length === 2 && video?.width === s.width && video.height === s.height && audio?.sample_rate === "48000" && [1, 2].includes(audio.channels) && Number.isFinite(+audio.duration) && Number.isFinite(+video.duration) && Math.abs(+video.start_time) < 1e-5, "Check stream geometry, origin and 48 kHz sound");
  const frames2 = cmd(["-select_streams", "v:0", "-show_frames", "-show_entries", "frame=best_effort_timestamp_time"]).frames;
  need8(frames2?.length === s.frames && frames2.every((f, i) => Math.abs(Number(f.best_effort_timestamp_time) - i * s.rate[1] / s.rate[0]) <= 1e-4) && Math.abs(video.duration - s.frames * s.rate[1] / s.rate[0]) <= 1e-4, "Incomplete picture or timestamp drift");
  const a = execFileSync5("ffmpeg", [...input(path2), "-map", "0:a:0", "-ar", "48000", "-f", "s16le", "-"], { ...bounded, maxBuffer: 96e6 });
  const samples = Math.round(audio.duration * 48e3);
  const decoded = a.length / (2 * audio.channels), length = Math.min(samples, decoded);
  need8(integer3(decoded) && integer3(length) && samples > 0, "Invalid decoded sample count");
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
      frames: frames2.length,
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
  const done = new Promise((resolve14) => {
    child.on("error", () => resolve14(-1));
    child.on("close", resolve14);
  });
  let data = Buffer.allocUnsafe(size), at2 = 0;
  try {
    for await (const buf of child.stdout) {
      for (let pos = 0; pos < buf.length; ) {
        const length = Math.min(buf.length - pos, size - at2);
        buf.copy(data, at2, pos, pos + length);
        at2 += length;
        pos += length;
        if (at2 === size) {
          yield data;
          data = Buffer.allocUnsafe(size);
          at2 = 0;
        }
      }
    }
    need8(at2 === 0 && await done === 0, "Incomplete RGBA decode");
  } finally {
    if (child.exitCode === null) child.kill();
  }
}
var box = (s, [x, y, w, h]) => [Math.floor(x * s.width), Math.floor(y * s.height), Math.min(s.width, Math.ceil((x + w) * s.width)), Math.min(s.height, Math.ceil((y + h) * s.height))];
var dist = (a, b, i) => Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]), Math.abs(a[i + 3] - b[i + 3]));
function inspectPixels(s, a, b, area = full2) {
  const [x0, y0, x1, y1] = box(s, area), lossy = s.mode === "distribution", tile = 16;
  let left = s.width, top = s.height, right = 0, bottom = 0, peak = 0;
  for (let y = y0; y < y1; y += tile) for (let x = x0; x < x1; x += tile) {
    let sum = 0;
    const mx = Math.min(x1, x + tile), my = Math.min(y1, y + tile);
    for (let v = y; v < my; v++) {
      let k = 4 * (v * s.width + x);
      for (let u = x; u < mx; u++, k += 4) sum += dist(a, b, k);
    }
    const delta = sum / ((mx - x) * (my - y));
    if (delta > (lossy ? 20 : 0)) {
      left = Math.min(left, x);
      right = Math.max(right, mx);
      top = Math.min(top, y);
      bottom = Math.max(bottom, my);
      peak = Math.max(peak, delta);
    }
  }
  return !right ? null : { rect: [left / s.width, top / s.height, (right - left) / s.width, (bottom - top) / s.height], peak };
}
function moving(s, a, b, area) {
  if (!a) return false;
  const [l, t, r, h] = box(s, area);
  let active2 = 0;
  for (let y = t; y < h; y++) for (let x = l; x < r; x++) {
    if (dist(a, b, 4 * (y * s.width + x)) > (s.mode === "strict" ? 0 : 22)) active2++;
  }
  return active2 / ((r - l) * (h - t));
}
function colored(s, buf, c) {
  const [x, y, r, b] = box(s, c.rect), w = r - x, h = b - y;
  const map = new Uint8Array(w * h), queue = new Int32Array(w * h);
  let pixels = 0, groups = 0;
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) {
    const p = 4 * ((j + y) * s.width + x + i);
    if (buf[p + 3] > 127 && Math.max(Math.abs(buf[p] - c.color[0]), Math.abs(buf[p + 1] - c.color[1]), Math.abs(buf[p + 2] - c.color[2])) <= c.tolerance) {
      map[k] = 1;
      pixels++;
    }
  }
  for (let j = 0; j < map.length; j++) if (map[j]) {
    let n = 0, m = 0;
    const push = (p) => {
      if (map[p]) {
        map[p] = 0;
        queue[n++] = p;
      }
    };
    push(j);
    while (m < n) {
      const p = queue[m++];
      if (p % w) push(p - 1);
      if (p % w < w - 1) push(p + 1);
      if (p >= w) push(p - w);
      if (p + w < map.length) push(p + w);
    }
    if (n >= c.minPixels) groups++;
  }
  return { pixels, groups };
}
function compareSound(s, ref, dst, issue, unknown) {
  const n = clock(s.frames, s);
  need8(ref.pcm.length === n && ref.info.start === 0 && ref.info.samples === n, "Check the reference audio clock");
  if (dst.info.channels !== s.channels) issue("layout", 0, s.frames, full2, "Unexpected output channels");
  const b = dst.pcm, a = ref.pcm;
  const offset = dst.info.start;
  if (!Number.isFinite(offset)) unknown.push({ id: "audio", reason: "Missing sample origin" });
  else if (offset !== 0) issue("audio-start", 0, Math.min(s.frames, Math.max(1, Math.ceil(Math.abs(offset) / clock(1, s)))), full2, "Start offset " + offset + " samples");
  if (n !== b.length || n !== dst.info.samples || b.length !== dst.info.samples) {
    const sample = Math.min(n, b.length, dst.info.samples);
    const f = Math.max(0, Math.min(s.frames - 1, Math.floor(sample * s.rate[0] / (48e3 * s.rate[1]))));
    issue("audio-tail", f, s.frames, full2, "Expected " + n + " presented samples. Measured " + b.length + " at the stated trim.");
  }
  const gain = s.mode === "distribution" && ref.info.channels === 1 && dst.info.channels === 2 ? Math.SQRT1_2 : 1;
  for (let f = 0; f < s.frames; f++) {
    let aa = 0, bb = 0, ab = 0;
    const lo = clock(f, s), hi = clock(f + 1, s);
    if (hi > b.length) continue;
    for (let i = lo; i < hi; i++) {
      aa += a[i] * a[i];
      bb += b[i] * b[i];
      ab += a[i] * b[i];
    }
    const corr = ab / Math.max(1, Math.sqrt(aa * bb)), ratio2 = Math.sqrt(bb / Math.max(1, aa)) / gain;
    if (s.mode === "strict" ? aa + bb - 2 * ab !== 0 : aa / (hi - lo) < 36 ? bb / (hi - lo) > 225 : corr < 0.83 || ratio2 < 0.6 || ratio2 > 1.55)
      issue(bb === 0 ? "silence" : "waveform", f, f + 1, full2, "Decoded mix differs from the intended signal");
  }
  for (const c of s.checks.filter((x) => x.kind === "impact")) {
    const locate = (pcm2) => {
      let level = 0, index = null;
      for (let i = clock(c.span[0], s); i < Math.min(clock(c.span[1], s), pcm2.length); i++)
        if (Math.abs(pcm2[i]) > level) {
          level = Math.abs(pcm2[i]);
          index = i;
        }
      return level >= 32768 * c.minimum ? index : null;
    };
    const expected = clock(c.at, s), baseline = locate(a), seen = locate(b);
    if (baseline === null || Math.abs(baseline - expected) > c.toleranceSamples) unknown.push({ id: c.id, reason: "Reference peak does not establish this cue" });
    else if (seen === null || Math.abs(seen - expected) > c.toleranceSamples) {
      const f = seen === null ? c.at : Math.max(0, Math.min(s.frames - 1, Math.floor((seen + 0.5) * s.rate[0] / (48e3 * s.rate[1]))));
      issue(c.id, Math.min(c.at, f), Math.max(c.at, f) + 1, c.rect, seen === null ? "Impact missing" : "Peak displaced by " + (seen - expected) + " samples");
    }
  }
}
function reconcile(s, extra, issue, unknown) {
  if (extra) need8(extra.schema === 1 && extra.export === s.export, "Stale observation for a different movie");
  const checks = [];
  for (const c of s.checks.filter((v) => v.kind === "read")) {
    const [a, b] = active(s, c);
    const list2 = (extra?.readings ?? []).filter((r3) => r3.id === c.id && r3.channel === c.channel && r3.instance === c.instance);
    const r2 = list2[0];
    if (b <= a || list2.length !== 1 || !integer3(r2.at) || r2.at < a || r2.at >= b || !text3(r2.actual) || !text3(r2.method) || r2.obscured !== false) {
      unknown.push({ id: c.id, reason: "Missing unique, visible, in-range observation for this instance" });
      continue;
    }
    checks.push({ id: c.id, at: r2.at, channel: c.channel, method: r2.method });
    if (c.expected !== r2.actual) issue(c.id, r2.at, r2.at + 1, c.rect, "Expected \u201C" + c.expected + "\u201D but observed \u201C" + r2.actual + "\u201D");
  }
  if (!s.native) return { requested: false, checks };
  if (!extra?.plan || !extra?.pages) {
    unknown.push({ id: "native", reason: "Missing required native check pages" });
    return { requested: true, checks };
  }
  const n = extra.plan.format;
  need8(extra.plan.compId === s.compId && n.frames === s.frames && n.width === s.width && n.height === s.height && n.rate.join() === s.rate.join(), "Wrong native clock or geometry");
  const r = findings(extra.plan, extra.pages);
  if (!r.pictureComplete) unknown.push({ id: "native", reason: "Incomplete picture coverage" });
  unknown.push(...r.unknown);
  for (const row of r.findings) issue("native-" + row.kind, ...row.span, row.rect, row.detail, row.status);
  return { requested: true, checks, pages: r.cursors, covered: r.covered, observed: r.observed, reads: r.reads };
}
function combine(a, b) {
  const l = Math.min(a[0], b[0]), t = Math.min(a[1], b[1]);
  return [l, t, Math.min(1, Math.max(a[0] + a[2], b[0] + b[2])) - l, Math.min(1, Math.max(a[1] + a[3], b[1] + b[3])) - t];
}
function picturePass(s) {
  const issues = [], unknown = [], last = /* @__PURE__ */ new Map(), coverage = {};
  const issue = (id5, start, end, rect2, detail, status2 = "observed") => {
    const prior2 = last.get(id5);
    if (prior2 && prior2.span[1] === start && prior2.detail === detail && prior2.status === status2) {
      prior2.span[1] = end;
      prior2.rect = combine(prior2.rect, rect2);
      return;
    }
    const r = { id: id5, span: [start, end], rect: rect2, detail, status: status2 };
    last.set(id5, r);
    issues.push(r);
  };
  const checks = s.checks.filter((c) => !["impact", "read"].includes(c.kind));
  const gaps = /* @__PURE__ */ new Set();
  for (const c of checks) {
    const [a, b] = active(s, c);
    coverage[c.id] = { asked: Math.max(0, b - a), checked: 0 };
    if (a >= b) unknown.push({ id: c.id, reason: "No visible intersection" });
  }
  let prior, previous, frames2 = 0;
  function frame2(f, a, b) {
    const mismatch = inspectPixels(s, a, b);
    if (mismatch) issue("picture", f, f + 1, mismatch.rect, "Full-picture difference from the approved control");
    for (const c of checks) {
      if (!within(f, active(s, c))) continue;
      coverage[c.id].checked++;
      const err = (msg) => issue(c.id, f, f + 1, c.rect, msg);
      if (c.kind === "count") {
        if (colored(s, a, c).groups !== c.expected) gaps.add(c.id);
        const count = colored(s, b, c).groups;
        if (count !== c.expected) err("Expected " + c.expected + " distinct components. Found " + count + ".");
      } else if (c.kind === "word") {
        if (colored(s, a, c).pixels < c.minPixels) gaps.add(c.id);
        if (colored(s, b, c).pixels < c.minPixels || inspectPixels(s, a, b, c.rect))
          err("Visible ink differs from checked copy \u201C" + c.expected + "\u201D");
      } else if (c.kind === "plate") {
        if (inspectPixels(s, a, b, c.rect)) err("Changed picture within the requested region");
      } else {
        if (!prior) {
          gaps.add(c.id);
          continue;
        }
        const expected = moving(s, prior, a, c.rect), seen = moving(s, previous, b, c.rect);
        const ok = (value) => c.kind === "cut" ? value > 0.4 : c.kind === "motion" ? value > 2e-3 : value <= 2e-3;
        if (!ok(expected)) gaps.add(c.id);
        if (!ok(seen)) err("Expected " + c.kind + " in this region");
      }
    }
    prior = a;
    previous = b;
    frames2++;
  }
  function finish() {
    for (const id5 of gaps) unknown.push({ id: id5, reason: "The control does not establish the requested property" });
    if (frames2 !== s.frames || Object.values(coverage).some((c) => c.asked !== c.checked))
      unknown.push({ id: "coverage", reason: "Incomplete picture coverage" });
    issues.sort((x, y) => x.span[0] - y.span[0]);
    return { frames: frames2, coverage, issues, unknown, chapters: issues.map((f) => ({ frame: f.span[0], rect: f.rect, title: (f.id + " \xB7 " + f.detail).slice(0, 280) })) };
  }
  return { issue, unknown, frame: frame2, finish };
}
async function examine(spec, reference, film, extra) {
  const s = contract(spec), start = performance.now();
  const check4 = () => need8(movieDigest(reference, true) === s.reference && movieDigest(film) === s.export, "Stale or substituted picture. Pin the intended movies.");
  check4();
  const { issue, unknown, frame: frame2, finish } = picturePass(s);
  const native = reconcile(s, extra, issue, unknown);
  const left = probe2(reference, s), right = probe2(film, s);
  if (s.alpha) {
    const alpha = (v) => /^(rgba|bgra|argb|abgr|yuva|gbrap|ya\d)/.test(v);
    if (!alpha(left.info.format)) unknown.push({ id: "alpha", reason: "No reference alpha" });
    if (!alpha(right.info.format)) issue("alpha", 0, s.frames, full2, "Expected an alpha stream");
  }
  compareSound(s, left, right, issue, unknown);
  if (right.channels.length === 2) {
    compareSound(s, { ...left, pcm: left.channels.at(-1) }, { ...right, pcm: right.channels[1] }, (id5, ...args) => {
      if (!["audio-tail", "audio-start", "layout"].includes(id5)) issue("right-" + id5, ...args);
    }, unknown);
  } else if (left.channels.length === 2) unknown.push({ id: "downmix", reason: "Validate the intended stereo fold separately" });
  const size = s.width * s.height * 4;
  const lhs = pictures(reference, size), rhs = pictures(film, size);
  try {
    for (let f = 0; f < s.frames; f++) {
      const [a, b] = await Promise.all([lhs.next(), rhs.next()]);
      need8(!a.done && !b.done, "Missing decoded frames");
      frame2(f, a.value, b.value);
    }
    need8((await lhs.next()).done && (await rhs.next()).done, "Unexpected extra frames");
  } finally {
    await Promise.all([lhs.return(), rhs.return()]);
  }
  check4();
  const report = finish();
  return seal({
    schema: 1,
    kind: "export-check",
    contract: sha(JSON.stringify(s)),
    reference: s.reference,
    export: s.export,
    state: report.issues.length ? "review" : report.unknown.length ? "unknown" : "matched",
    mode: s.mode,
    native,
    audio: { reference: left.info, export: right.info, asked: clock(s.frames, s), checked: Math.min(right.pcm.length, clock(s.frames, s)) },
    ...report,
    ms: Math.ceil(performance.now() - start),
    limits: "Checks the supplied control, declared marks and readings only. Word checks compare pixels to a labeled reference. A matching export is not creative or semantic approval."
  });
}
function validateReview(report, file, plan) {
  verify(report, "export-check");
  contract(plan);
  need8(
    report.contract === sha(JSON.stringify(plan)) && report.export === plan.export && report.export === movieDigest(file),
    "Stale export report"
  );
  need8(report.frames === plan.frames && report.audio.checked === report.audio.asked && report.audio.asked === clock(plan.frames, plan) && report.audio.export.samples === report.audio.checked && report.audio.export.channels === plan.channels && plan.checks.every((c) => {
    const [a, b] = active(plan, c);
    if (c.kind === "impact") return true;
    if (c.kind === "read") return report.native.checks.some((row) => row.id === c.id && row.channel === c.channel && within(row.at, [a, b]));
    const seen = report.coverage[c.id];
    return b > a && seen?.asked === b - a && seen.checked === b - a;
  }) && (!plan.native || report.native.covered === plan.frames && report.native.pages?.length > 0) && report.state === "matched" && !report.issues.length && !report.unknown.length, "No complete matched measurement");
  return report.hash;
}

// ../studio/critic.mjs
import { execFileSync as execFileSync6 } from "node:child_process";
import { lstatSync as lstatSync6, readFileSync as readFileSync6, writeFileSync as writeFileSync7, mkdirSync as mkdirSync7, copyFileSync as copyFileSync3, constants as constants3, mkdtempSync, rmSync, chmodSync as chmodSync3 } from "node:fs";
import { join as join7, resolve as resolve7, dirname as dirname3 } from "node:path";
import { isDeepStrictEqual as equal2 } from "node:util";

// ../studio/screening.mjs
import { randomInt } from "node:crypto";
import { mkdirSync as mkdirSync6, copyFileSync as copyFileSync2, constants as constants2, writeFileSync as writeFileSync6 } from "node:fs";
import { join as join6, dirname as dirname2 } from "node:path";
function screening(root, cuts, identity) {
  const dir = join6(root, "blind"), key2 = [], items = [];
  mkdirSync6(dir, { mode: 448 });
  for (const [index, pair] of cuts.entries()) {
    const { format: format2, id: id5 } = pair.original;
    const order2 = randomInt(2) ? ["original", "revision"] : ["revision", "original"];
    const files = order2.map((v, j) => {
      const name = "study-" + (index + 1) + "-" + (j ? "b" : "a") + ".mp4";
      copyFileSync2(join6(dirname2(pair[v].audio), "film.mp4"), join6(dir, name), constants2.COPYFILE_EXCL);
      return name;
    });
    items.push({ format: format2, files });
    key2.push({ id: id5, a: order2[0], b: order2[1] });
  }
  const save5 = (p, s) => writeFileSync6(p, s, { flag: "wx", mode: 384 });
  const ballot = identity.slice(0, 10) + "-" + randomInt(1e6);
  save5(join6(root, "key.json"), JSON.stringify({ ballot, key: key2 }, null, 2));
  save5(join6(dir, "index.html"), html + "<script>(" + player2.toString() + ")(" + JSON.stringify({ ballot, items }) + ")</script>");
  save5(join6(root, "index.html"), html + "<script>(" + player2.toString() + ")(" + JSON.stringify({ ballot, items, key: key2 }) + ")</script>");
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
function player2({ items, key: key2, ballot }) {
  const $ = (s) => document.querySelector(s), els = (s) => Array.from(document.querySelectorAll(s));
  const [a, b] = els("video"), slider = $("input"), votes = items.map(() => ({ note: "", vote: null }));
  let i = 0, fps = 24, side = 0, token2 = 0;
  function pause() {
    token2++;
    a.pause();
    b.pause();
    $("#play").textContent = "Play";
  }
  function show2(f) {
    slider.value = f;
    $("#time").textContent = String(f).padStart(3, "0") + "f";
  }
  function seek(frame2) {
    pause();
    const f = Math.min(+slider.max, Math.max(0, frame2));
    a.currentTime = b.currentTime = (f + 0.05) / fps;
    show2(f);
  }
  function update() {
    const vote = votes[i].vote, answer = vote && key2?.[i];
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
    show2(0);
    [a, b].forEach((v, j) => {
      v.src = (key2 ? "blind/" : "") + files[j];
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
    const id5 = ++token2;
    try {
      await Promise.all([a.play(), b.play()]);
    } catch {
      if (id5 === token2) {
        pause();
        $("#result").textContent = "Playback stopped. Check both files.";
      }
      return;
    }
    if (id5 !== token2) return;
    $("#play").textContent = "Pause";
    function tick() {
      if (id5 !== token2) return;
      const frame2 = Math.floor(a.currentTime * fps);
      if (a.ended || b.ended) {
        seek(+slider.max);
        return;
      }
      if (!b.seeking && Math.abs(a.currentTime - b.currentTime) > 1.1 / fps) b.currentTime = a.currentTime;
      show2(Math.min(+slider.max, frame2));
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

// ../studio/critic.mjs
var need9 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var text4 = (s) => typeof s === "string" && s.trim() && s.length <= 12e3;
var fields2 = (v, keys2) => keys2.split(" ").every((k) => text4(v?.[k]));
var small = (file) => {
  const st = lstatSync6(file);
  need9(st.isFile() && st.size > 0 && st.size <= 5e8, "Use a regular short film or receipt under 500 MB");
  return readFileSync6(file);
};
var json2 = (root, file) => JSON.parse(small(join7(root, file)));
var digest4 = (file) => sha(small(file));
var run2 = (cmd, args) => execFileSync6(cmd, ["-v", "error", ...args], { timeout: 6e4, maxBuffer: 4e6, stdio: "pipe" });
var input2 = (file) => ["-protocol_whitelist", "file", "-f", "mov", "-i", resolve7(file)];
function inspect2(file, silent) {
  const hash2 = digest4(file);
  const { streams } = JSON.parse(run2("ffprobe", [
    ...input2(file),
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
  const v = videos[0], frames2 = Number(v.nb_frames), rate = v.avg_frame_rate.split("/").map(Number);
  need9(v.codec_name === "h264" && Number(v.start_time) === 0 && Number.isSafeInteger(frames2) && frames2 > 0 && frames2 <= 7200 && rate[1] === 1 && rate[0] >= 12 && rate[0] <= 60 && v.r_frame_rate === v.avg_frame_rate && Math.abs(Number(v.duration) * rate[0] - frames2) < 0.01, "Use a short constant whole fps H.264 viewing copy");
  const packets = run2("ffmpeg", ["-nostdin", "-xerror", ...input2(file), "-map", "0:v:0", "-c", "copy", "-f", "framehash", "-"]);
  need9(packets.toString().split("\n").filter((s) => s.startsWith("0,")).length === frames2, "Missing movie packets");
  return { hash: hash2, format: { frames: frames2, rate, width: v.width, height: v.height }, pictures: sha(packets) };
}
function silentCopy(movie2, out) {
  const original = inspect2(movie2, false);
  const tmp = mkdtempSync(join7(dirname3(resolve7(out)), ".muted-")), film = join7(tmp, "silent.mp4");
  try {
    run2("ffmpeg", [
      "-nostdin",
      "-xerror",
      "-n",
      ...input2(movie2),
      "-map",
      "0:v:0",
      "-map_metadata",
      "-1",
      "-map_chapters",
      "-1",
      "-c",
      "copy",
      "-f",
      "mp4",
      film
    ]);
    const copy = inspect2(film, true);
    need9(original.pictures === copy.pictures, "Presentation clock changed");
    chmodSync3(film, 384);
    copyFileSync3(film, out, constants3.COPYFILE_EXCL);
    return copy.hash;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
function firstRead(movie2, muted, reading2) {
  need9(["agent", "person", "builder"].includes(reading2?.viewer) && fields2(reading2, "method silent"), "Save the first account and method");
  const silent = inspect2(muted, true), full3 = inspect2(movie2, false);
  need9(silent.pictures === full3.pictures && equal2(silent.format, full3.format), "Different silent picture or clock");
  return seal({
    schema: 1,
    kind: "silent-account",
    movie: full3.hash,
    silent: silent.hash,
    pictures: full3.pictures,
    format: full3.format,
    viewer: reading2.viewer,
    method: reading2.method,
    account: reading2.silent
  });
}
function restoreInstruction(scene, frame2) {
  const shot = scene.shots.find((s) => s.span[0] <= frame2 && frame2 < s.span[1]);
  if (!shot || shot.tag) return null;
  const [start, end] = shot.span;
  const words = scene.words.filter((w) => w.f >= start && w.f < end);
  const phrase = words.map((w) => w.text.toUpperCase().replaceAll("\u2019", "'")).join(" ").replace(/[.?!]$/, "");
  const parts = /^(DON'T|DO NOT|NEVER) ([A-Z]+) ([A-Z0-9 ]+)$/.exec(phrase);
  if (!parts || /\b(OR|AND|BUT|JUST|ONLY|IF|UNLESS|NEVER|NO|NOT|ALWAYS|EVER)\b/.test(parts[3])) return null;
  const [, prefix, verb, object] = parts, [from, copy] = shot.lines;
  if (![verb, verb + " THIS"].includes(from) || object !== copy || /^(DO|NOT|JUST|ONLY|ALWAYS|EVER|NEVER)$/.test(verb)) return null;
  const to = (prefix === "NEVER" ? "NEVER " : "DO NOT ") + verb;
  if (!printable(to)) return null;
  return { span: shot.span, words, edit: { shot: shot.id, field: "headline", from, to } };
}
function remedy(root, first, review) {
  verify(first, "silent-account");
  const delivery = json2(root, "delivery.json"), plan = json2(root, "plan.json");
  verify(delivery, "drawing");
  verify(plan, "passage");
  need9(first.movie === delivery.outputs["review.mp4"] && delivery.planHash === plan.hash && digest4(join7(root, "review.mp4")) === first.movie, "Changed delivery or first account");
  need9(
    review?.first === first.hash && fields2(review, "method heard takeaway uncertainty craft weakest prediction") && Number.isSafeInteger(review.frame) && review.frame >= 0 && review.frame < first.format.frames && ["reversed-instruction", "taste", "unclear", "other"].includes(review.finding) && Object.keys(review).every((k) => "first method heard takeaway uncertainty craft weakest prediction frame finding".split(" ").includes(k)),
    "Record a linked full review, one observed frame, diagnosis and prediction without replacement text"
  );
  const basis2 = { schema: 1, kind: "critic-trial", first, review, parent: delivery.hash, approval: null };
  const match = review.finding === "reversed-instruction" && restoreInstruction(plan.scene, review.frame);
  if (!match) return seal({ ...basis2, state: "abstain", reason: "No unique supported reversal. Keep the parent and review manually." });
  const [a, b] = match.span, n = first.format.frames;
  const change = impact(root, root, {
    schema: 1,
    branch: "restore-instruction",
    base: delivery.hash,
    observed: delivery.hash,
    locks: [[0, a], [b, n]].filter(([l, r]) => l < r),
    edits: [match.edit],
    intent: "Test whether the first reading preserves the spoken instruction."
  });
  const d = change.delta;
  need9(change.state === "ready" && d.picture.length && !d.cues.length && !d.sound.length && !d.stems.length && equal2(d.layers, [match.edit.shot]), "A correction must change one card without changing sound or cues");
  return seal({ ...basis2, state: "proposed", match, change });
}
function repair(root, trial, folder, inspectOnly = false) {
  verify(trial, "critic-trial");
  need9(trial.state === "proposed" && equal2(trial, remedy(root, trial.first, trial.review)), "Inspect the original diagnosis before repairing");
  const branch = revise(root, root, trial.change, folder, inspectOnly);
  if (branch.state !== "verified") return branch;
  const { scene } = json2(join7(folder, "movie"), "plan.json"), { edit } = trial.match;
  const card = scene.shots.find((s) => s.id === edit.shot);
  need9(card.lines[0] === edit.to && !restoreInstruction(scene, trial.review.frame) && branch.receipt.review === digest4(branch.file), "Recheck the delivered instruction and original frame");
  return seal({
    schema: 1,
    kind: "critic-recheck",
    trial: trial.hash,
    state: "blind-comparison",
    branch,
    span: card.span,
    lines: card.lines,
    test: trial.review.prediction,
    approval: null
  });
}
function compareCuts(pairs, dir) {
  need9(Array.isArray(pairs) && pairs.length > 0 && pairs.length <= 10, "Supply one to ten pairs");
  mkdirSync7(dir, { mode: 448 });
  const records = [], cuts = pairs.map(({ original, revision, question }, i) => {
    const a = inspect2(original, false), b = inspect2(revision, false);
    need9(fields2({ question }, "question") && equal2(a.format, b.format) && a.hash !== b.hash, "Compare two distinct matched cuts and state the question");
    const id5 = "pair-" + (i + 1);
    records.push({ id: id5, original: a.hash, revision: b.hash, question });
    function stage(file, which) {
      const at2 = join7(dir, id5 + "-" + which);
      mkdirSync7(at2, { mode: 448 });
      const movie2 = join7(at2, "film.mp4");
      copyFileSync3(file, movie2, constants3.COPYFILE_EXCL);
      return { id: id5, format: a.format, audio: movie2 };
    }
    return { original: stage(original, "original"), revision: stage(revision, "revision") };
  });
  screening(dir, cuts, sha(JSON.stringify(records)));
  const key2 = json2(dir, "key.json");
  const receipt = seal({ schema: 1, kind: "blind-cuts", records, key: key2 });
  verifyCuts(dir, receipt);
  writeFileSync7(join7(dir, "receipt.json"), print(receipt), { flag: "wx", mode: 384 });
  return key2.ballot;
}
function verifyCuts(dir, receipt) {
  verify(receipt, "blind-cuts");
  need9(equal2(receipt.key, json2(dir, "key.json")), "Different screening key");
  receipt.records.forEach((pair, i) => {
    for (const side of ["a", "b"]) {
      const choice = receipt.key.key[i][side];
      need9(pair[choice] === digest4(join7(dir, "blind", "study-" + (i + 1) + "-" + side + ".mp4")), "A viewing copy changed");
    }
  });
}
function resolveCuts(dir, answers) {
  const receipt = json2(dir, "receipt.json");
  verifyCuts(dir, receipt);
  const { key: key2, records } = receipt;
  need9(answers?.ballot === key2.ballot && Array.isArray(answers.votes) && answers.votes.length === records.length && ["agent", "person"].includes(answers.viewer) && fields2(answers, "method"), "Supply this independent screening, viewer and method");
  const results = records.map(({ id: id5, question }, i) => {
    const answer = answers.votes[i];
    need9(
      answer?.id === id5 && fields2(answer, "a b reason") && ["a", "b", "tie", "neither", "unsure"].includes(answer.pick) && ["a", "b"].every((k) => ["understood", "uncertain", "misread", "unjudged"].includes(answer.reading?.[k])),
      "Keep both first accounts, comprehension and a separate blind pick for each pair in order"
    );
    if (Object.hasOwn(answer, "vote")) need9(
      { A: "a", B: "b", Even: "tie", Unsure: "unsure" }[answer.vote] === answer.pick,
      "The recorded screening vote disagrees with the pick"
    );
    const choice = key2.key[i][answer.pick] ?? answer.pick;
    const recommend = choice === "revision" && answer.reading[answer.pick] === "understood";
    return { id: id5, question, choice, answer, next: recommend ? "creator-review" : "keep-original" };
  });
  return seal({
    schema: 1,
    kind: "critic-choice",
    screening: receipt.hash,
    viewer: answers.viewer,
    method: answers.method,
    results,
    approval: null
  });
}

// ../studio/supervise.mjs
import { spawn as spawn3 } from "node:child_process";
import { fileURLToPath as fileURLToPath3 } from "node:url";
import { join as join8, dirname as dirname4, resolve as resolve8 } from "node:path";
import {
  lstatSync as lstatSync7,
  readFileSync as readFileSync7,
  writeFileSync as writeFileSync8,
  copyFileSync as copyFileSync4,
  renameSync,
  readdirSync,
  existsSync as existsSync2,
  mkdirSync as mkdirSync8,
  unlinkSync as unlinkSync2,
  constants as constants4
} from "node:fs";
import { randomUUID } from "node:crypto";
import { isDeepStrictEqual as equal3 } from "node:util";
var need10 = (ok, m) => {
  if (!ok) throw new TypeError(m);
};
var save3 = (file, data) => writeFileSync8(file, typeof data === "string" ? data : print(data), { flag: "wx", flush: true, mode: 384 });
var publish = (file, data) => {
  const tmp = file + "." + randomUUID();
  save3(tmp, data);
  renameSync(tmp, file);
};
var small2 = (p, n) => {
  const s = lstatSync7(p);
  need10(s.isFile() && s.size <= n, "Expected a regular local file in scope");
  return readFileSync7(p);
};
var digest5 = (p) => sha(small2(p, 5e8));
var read = (p) => JSON.parse(small2(p, 2e6));
var text5 = (t) => typeof t === "string" && t.trim() && t.length <= 8e3;
var token = (t) => typeof t === "string" && /^[a-z][a-z0-9-]{0,63}$/.test(t);
var exact = (o, s) => o && typeof o === "object" && equal3(Object.keys(o).sort(), s.split(" ").sort());
var installed = (name) => fileURLToPath3(new URL("./" + name + ".mjs", import.meta.url));
var build = () => ["desk", "production"].map((k) => digest5(installed(k)));
var order = ["intake", "direct", "revise", "judge"];
var nonnegative = (n) => Number.isSafeInteger(n) && n >= 0;
var escape = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
var path = (n, name = "") => join8("attempt-" + n, "work", name);
function tree(root) {
  need10(lstatSync7(root).isDirectory(), "Missing or linked work folder");
  const files = {};
  function walk(dir) {
    for (const name of readdirSync(join8(root, dir)).sort()) {
      const file = join8(dir, name), p = join8(root, file);
      if (lstatSync7(p).isDirectory()) walk(file);
      else files[file] = digest5(p);
    }
  }
  walk("");
  return files;
}
function validateCommission(job) {
  const l = job?.limits;
  need10(exact(job, "schema owner id brief source words requires limits") && job.schema === 1 && token(job.owner) && token(job.id) && text5(job.brief) && Array.isArray(job.words) && job.words.length > 0 && job.words.length < 1500 && ["portable", "after-effects", "blender"].includes(job.requires) && exact(job.source, "file sha256") && typeof job.source.file === "string" && /^[a-zA-Z0-9][a-zA-Z0-9 _.-]{0,90}\.(?:mp4|mov)$/i.test(job.source.file) && typeof job.source.sha256 === "string" && /^[a-f0-9]{64}$/.test(job.source.sha256), "Supply a named private job, short local recording, checked words and route");
  need10(exact(l, "wallMs stageMs reviewMs attempts humanSeconds cents") && Object.values(l).every(nonnegative) && l.cents === 0 && l.attempts >= 1 && l.attempts <= 16 && l.wallMs <= 864e5 && l.stageMs > 0 && l.stageMs <= 36e5 && l.reviewMs >= l.stageMs && l.reviewMs < l.wallMs && l.humanSeconds <= 86400, "Set a wall limit, stage limit, review reserve, attempts, rescue seconds and zero cents");
}
function guard(l, elapsed, stage, attempts, human) {
  need10(nonnegative(elapsed), "Clock moved backwards");
  need10(!["intake", "direct"].includes(stage) || elapsed + l.stageMs <= l.wallMs - l.reviewMs, "Protect the review reserve");
  need10(elapsed + l.stageMs <= l.wallMs, "Wall budget exhausted");
  need10(attempts < l.attempts, "Attempt budget exhausted");
  need10(nonnegative(human) && human <= l.humanSeconds, "Human rescue limit exceeded");
}
function bounded2(script, args, deadline, cancelled) {
  return new Promise((ok, fail) => {
    const left = deadline - Date.now();
    if (left <= 0 || cancelled()) return fail(Error("Time exhausted or cancelled before dispatch"));
    if (process.platform === "win32") return fail(Error("This bounded worker requires POSIX process groups"));
    const t = performance.now();
    const child = spawn3(process.execPath, [script, ...args], { detached: true, stdio: ["ignore", "ignore", "pipe"] });
    let reason = "", detail = "";
    child.stderr.on("data", (b) => {
      detail = (detail + b.toString()).slice(-500);
    });
    const timer = setInterval(() => {
      if (reason || !child.pid) return;
      if (cancelled()) reason = "Cancelled during work";
      else if (Date.now() >= deadline || performance.now() - t >= left) reason = "Stage ran out of time";
      if (reason) try {
        process.kill(-child.pid, "SIGKILL");
      } catch (e) {
        if (e.code !== "ESRCH") reason += " \xB7 inspect worker";
      }
    }, 25);
    child.once("error", (e) => {
      clearInterval(timer);
      fail(e);
    });
    child.once("close", (code2) => {
      clearInterval(timer);
      if (reason || code2 !== 0 || Date.now() > deadline || performance.now() - t > left)
        fail(Error(reason || detail.trim() || "Local stage failed or ran out of time"));
      else ok();
    });
  });
}
function inventory(root, job) {
  const file = (name) => join8(root, name);
  const attempts = readdirSync(root).filter((s) => /^attempt-\d+$/.test(s));
  const state = { steps: [], attempts: attempts.length, humanSeconds: 0, parent: job.hash };
  let last = job.started;
  for (let i = 1; i <= attempts.length; i++) {
    const dir = file("attempt-" + i);
    need10(lstatSync7(dir).isDirectory(), "Nonconsecutive attempts or linked folder");
    const header = read(join8(dir, "started.json"));
    verify(header, "dispatch");
    need10(header.attempt === i && header.parent === state.parent && header.stage === order[state.steps.length] && header.started >= last && nonnegative(header.humanSeconds), "Stale dispatch or inconsistent clock");
    state.humanSeconds += header.humanSeconds;
    last = header.started;
    const done = join8(dir, "receipt.json");
    if (!existsSync2(done)) {
      need10(existsSync2(join8(dir, "failed.json")), "Uncertain attempt. Inspect the partial folder before starting a new job.");
      const stop = read(join8(dir, "failed.json"));
      verify(stop, "failed-stage");
      need10(stop.dispatch === header.hash, "Changed failure record");
      state.parent = stop.hash;
      state.finished = stop.finished;
      state.stopped = stop.reason;
      need10(i === attempts.length, "Unexpected retry after failure");
      break;
    }
    const receipt = read(done);
    verify(receipt, "work-stage");
    need10(
      receipt.dispatch === header.hash && receipt.finished >= last && equal3(tree(join8(dir, "work")), receipt.files),
      "Changed receipt or output. Preserve this attempt."
    );
    last = receipt.finished;
    state.steps.push({ id: header.stage, attempt: i, ms: last - header.started, work: receipt.work, hash: receipt.hash, ...receipt.result });
    state.parent = receipt.hash;
  }
  need10(Date.now() >= last, "Clock moved backwards");
  if (state.steps.length === order.length) state.finished = last;
  return state;
}
async function perform(root, plan, state, action, run3) {
  const stage = order[state.steps.length], folder = join8(root, path(state.attempts + 1));
  const at2 = (n) => join8(folder, n), prev = (i, n) => join8(root, path(state.steps[i].attempt, n));
  const { job } = plan;
  const desk = (...args) => run3("desk", ...args), produce = (...args) => run3("production", ...args);
  save3(at2("action.json"), action);
  if (stage === "intake") {
    need10(job.requires === "portable", "Required " + job.requires + " authoring is unavailable in this worker. No flattening.");
    const src = join8(plan.directory, job.source.file);
    need10(existsSync2(src), "Missing recording " + job.source.file);
    need10(digest5(src) === job.source.sha256, "Changed source recording");
    copyFileSync4(src, at2("raw.mov"), constants4.COPYFILE_EXCL);
    need10(digest5(at2("raw.mov")) === job.source.sha256, "Source changed during intake");
    save3(at2("source.json"), { schema: 1, assets: [{ id: "take", file: "raw.mov", role: "take", words: job.words }] });
    await produce("ingest", at2("source.json"), at2("lock.json"));
    const lock = read(at2("lock.json"));
    verify(lock, "sources");
    need10(lock.assets[0].frames <= 1800 && lock.format.rate[1] === 1, "Use a short whole fps recording");
    await desk("cadence", at2("raw.mov"), String(lock.assets[0].frames), at2("cadence.json"));
    const cadence2 = read(at2("cadence.json"));
    verify(cadence2, "source-cadence");
    need10(cadence2.source === job.source.sha256, "Wrong source timing record");
    return { source: lock.hash, frames: lock.assets[0].frames, route: job.requires, inspect: cadence2.inspect };
  }
  const a = action.data;
  if (stage === "direct") {
    const spans = state.steps[0].inspect;
    if (spans.length) need10(Array.isArray(a?.timing) && a.timing.length === spans.length && a.timing.every((v, i) => equal3(v?.span, spans[i]) && text5(v.note)), "Inspect and record each source hold before directing");
    need10(exact(a, "options chosen reason scene clips" + (spans.length ? " timing" : "")) && Array.isArray(a.options) && a.options.length >= 2 && a.options.length <= 5 && a.options.every(text5) && new Set(a.options).size === a.options.length && a.options.includes(a.chosen) && text5(a.reason) && a.scene?.kind === "passage", "Record competing ideas, selection, reasoning, cut and new art");
    save3(at2("edit.json"), { schema: 1, sourceHash: state.steps[0].source, clips: a.clips });
    save3(at2("art.json"), a.scene);
    await produce("cut", prev(0, "lock.json"), prev(0, ""), at2("edit.json"), at2("take"));
    const map = read(at2("take/map.json"));
    need10(equal3(a.scene.span, [0, map.format.frames]), "Account for the complete selected cut");
    await produce("draw", at2("take"), at2("art.json"), at2("film"));
    await desk("mute", at2("film/review.mp4"), at2("silent.mp4"));
    return { decision: a.chosen, why: a.reason, timing: a.timing ?? [], frames: map.format.frames, film: path(state.attempts + 1, "film/review.mp4") };
  }
  const original = prev(1, "film");
  if (stage === "revise") {
    need10(
      exact(a, "viewer method silent heard issue prediction frame edit") && ["agent", "person"].includes(a.viewer) && ["method", "silent", "heard", "issue", "prediction"].every((n) => text5(a[n])) && nonnegative(a.frame),
      "Save an independent account, weakest frame, proposed test and one edit"
    );
    const first = read(join8(original, "delivery.json")), shots = read(join8(original, "plan.json")).scene.shots;
    const shot = shots.find((s) => s.id === a.edit?.shot);
    need10(shot && a.frame >= shot.span[0] && a.frame < shot.span[1] && a.edit.field !== "lead", "Choose one card at the observed frame and preserve timing");
    save3(at2("viewer.json"), { viewer: a.viewer, method: a.method, silent: a.silent });
    await desk("first", join8(original, "review.mp4"), prev(1, "silent.mp4"), at2("viewer.json"), at2("first.json"));
    const [l, r] = shot.span;
    save3(at2("request.json"), {
      schema: 1,
      branch: "response",
      intent: a.issue,
      base: first.hash,
      observed: first.hash,
      edits: [a.edit],
      locks: [[0, l], [r, first.format.frames]].filter(([u, v]) => u < v)
    });
    await desk("impact", original, original, at2("request.json"), at2("forecast.json"));
    await desk("revise", original, original, at2("forecast.json"), at2("branch"));
    const change = read(at2("branch/receipt.json"));
    verify(change, "branch-receipt");
    need10(!change.observed.sound.length && !change.observed.cues.length && change.observed.picture.length, "Recheck changed pictures and fixed sound");
    save3(at2("pairs.json"), [{ original: join8(original, "review.mp4"), revision: at2("branch/movie/review.mp4"), question: a.prediction }]);
    await desk("compare", at2("pairs.json"), at2("screen"));
    return {
      decision: a.issue,
      protected: change.locked,
      changed: change.observed.picture,
      film: path(state.attempts + 1, "branch/movie/review.mp4"),
      blind: path(state.attempts + 1, "screen/blind/index.html"),
      ballot: read(at2("screen/key.json")).ballot
    };
  }
  need10(exact(a, "answers judgment") && text5(a.judgment), "Keep the blind accounts, vote and remaining limitations");
  save3(at2("answers.json"), a.answers);
  await desk("choose", prev(2, "screen"), at2("answers.json"), at2("choice.json"));
  const result = read(at2("choice.json")).results[0];
  const revised = result.next === "creator-review";
  const audits = [];
  for (const [id5, dir] of [["original", original], ["revision", prev(2, "branch/movie")]]) {
    const receipt = read(join8(dir, "delivery.json")), f = receipt.format;
    const check4 = {
      schema: 1,
      id: id5,
      basis: "Full master comparison. See the independent account for meaning.",
      reference: receipt.outputs["master.mov"],
      export: receipt.outputs["review.mp4"],
      mode: "distribution",
      width: f.width,
      height: f.height,
      rate: f.rate,
      frames: f.frames,
      channels: 2,
      alpha: false,
      native: false,
      checks: []
    };
    save3(at2(id5 + ".json"), check4);
    await desk("examine", at2(id5 + ".json"), join8(dir, "master.mov"), join8(dir, "review.mp4"), at2(id5 + "-audit.json"));
    await desk("check-export", at2(id5 + ".json"), join8(dir, "review.mp4"), at2(id5 + "-audit.json"));
    audits.push(read(at2(id5 + "-audit.json")).hash);
  }
  return { decision: result.next, why: a.judgment, audits, view: state.steps[revised ? 2 : 1].film, approval: null };
}
function show(root, plan, state, status2, reason) {
  const elapsedMs = (state.finished ?? Date.now()) - plan.started;
  const steps = state.steps;
  const report = {
    schema: 1,
    id: plan.job.id,
    owner: plan.job.owner,
    started: plan.started,
    status: status2,
    reason,
    ...state,
    next: order[steps.length] ?? null,
    elapsedMs,
    limits: plan.job.limits,
    build: plan.build,
    localCents: 0,
    hostCost: null
  };
  const link = (p, label2) => p ? '<a href="' + escape(p) + '">' + label2 + "</a>" : "";
  const list2 = steps.map((s) => "<li><b>" + s.id + "</b> \xB7 " + s.ms + " ms<p>" + escape(s.decision ?? "Source locked") + "</p>" + escape(s.why ?? "") + (s.inspect?.length ? "<p>Check source frames " + escape(s.inspect.map(([a, b]) => a + "\u2013" + (b - 1)).join(", ")) + "</p>" : "") + (s.timing ?? []).map((v) => "<p>" + escape(v.note) + "</p>").join("") + link(s.film, "Watch") + link(s.blind, "Compare") + link(s.view, "Review selection") + link("attempt-" + s.attempt + "/receipt.json", "Receipt") + "</li>").join("");
  publish(join8(root, "morning.json"), report);
  publish(join8(root, "index.html"), '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Comp Room \xB7 Private production</title><style>body{background:#122222;color:#fff4d6;font:17px/1.45 system-ui;margin:6vh auto;padding:24px;max-width:41em;overflow-wrap:anywhere}h1{font:48px Georgia}li{border-top:1px solid #547367;padding:20px}a{display:inline-block;color:#e6c17e;padding:12px 20px 0 0}</style><header>COMP ROOM\u3000 /\u3000 ' + escape(report.id) + "</header><h1>" + escape(status2) + "</h1><p>" + escape(reason) + "</p><ol>" + list2 + "</ol>" + Math.round(elapsedMs / 1e3) + " seconds elapsed \xB7 " + state.humanSeconds + " seconds of reported human work \xB7 $0 local calls \xB7 Host use unmetered<br>" + link("morning.json", "Full journal") + "<p>Private production. Show a new viewer only the blind copies.</p>");
  return report;
}
async function supervise(op, root, input3) {
  root = resolve8(root);
  const at2 = (name) => join8(root, name);
  if (op === "begin") {
    const job2 = read(input3);
    validateCommission(job2);
    mkdirSync8(root, { mode: 448 });
    save3(at2("plan.json"), seal({
      schema: 1,
      kind: "commission-journal",
      job: job2,
      started: Date.now(),
      nonce: randomUUID(),
      directory: dirname4(resolve8(input3)),
      build: build()
    }));
  }
  need10(lstatSync7(root).isDirectory(), "Choose the actual private job directory");
  const plan = read(at2("plan.json"));
  verify(plan, "commission-journal");
  const { job } = plan;
  validateCommission(job);
  if (op === "cancel") {
    save3(at2("cancel.json"), { job: plan.hash, at: Date.now() });
    return { status: "cancel requested", id: job.id };
  }
  need10(["begin", "advance", "status"].includes(op), "Unknown job command");
  const pinned = equal3(build(), plan.build);
  need10(pinned || op === "status", "Package changed. Preserve this job and begin separately.");
  const lock = at2("active.json");
  save3(lock, { pid: process.pid, started: Date.now(), job: plan.hash });
  const cancelled = () => existsSync2(at2("cancel.json"));
  let state = { steps: [], attempts: 0, humanSeconds: 0, parent: plan.hash }, attempt, header;
  const work = [];
  const report = (s, r) => show(root, plan, state, s, r);
  try {
    state = inventory(root, plan);
    if (!pinned) state.packageNote = "Inspected prior package receipts only. Start a new job to use this package.";
    const stage = order[state.steps.length], l = job.limits;
    if (state.stopped) return report(cancelled() ? "cancelled" : "stopped", state.stopped);
    if (!stage) return report("review", "Both cuts checked. Inspect the choice and its limitations.");
    if (cancelled()) return report("cancelled", "Keep the previous cut. No further dispatch.");
    if (!pinned) return report("stopped", state.packageNote);
    if (op === "status") {
      guard(l, Date.now() - plan.started, stage, state.attempts, state.humanSeconds);
      return report("paused", "Waiting for " + stage);
    }
    const action = op === "begin" ? { owner: job.owner, parent: plan.hash, stage: "intake", humanSeconds: 0, data: {} } : read(input3);
    need10(exact(action, "owner parent stage humanSeconds data") && action.owner === job.owner && action.parent === state.parent && action.stage === stage && nonnegative(action.humanSeconds), "Use the current owner, parent receipt, stage and human seconds");
    const started = Date.now(), human = state.humanSeconds + action.humanSeconds;
    guard(l, started - plan.started, stage, state.attempts, human);
    const i = state.attempts + 1;
    const deadline = started + l.stageMs;
    header = seal({ schema: 1, kind: "dispatch", attempt: i, stage, started, parent: state.parent, humanSeconds: action.humanSeconds });
    const dir = at2("attempt-" + i);
    mkdirSync8(dir, { mode: 448 });
    save3(join8(dir, "started.json"), header);
    attempt = dir;
    mkdirSync8(join8(dir, "work"), { mode: 448 });
    const run3 = async (script, command, ...args) => {
      const t = Date.now();
      try {
        await bounded2(installed(script), [command, ...args], deadline, cancelled);
      } finally {
        work.push({ script, command, ms: Date.now() - t });
      }
    };
    show(root, plan, { ...state, attempts: i, humanSeconds: human }, "working", "Running " + stage);
    const result = await perform(root, plan, state, action, run3);
    const files = tree(join8(dir, "work"));
    for (const s of state.steps) {
      const done = read(at2("attempt-" + s.attempt + "/receipt.json"));
      verify(done, "work-stage");
      need10(done.hash === s.hash && equal3(done.files, tree(at2(path(s.attempt)))), "Earlier deliverable changed during work");
    }
    const finished = Date.now();
    need10(!cancelled() && finished >= started && finished <= deadline, "Cancelled or stage deadline passed");
    const receipt = seal({ schema: 1, kind: "work-stage", dispatch: header.hash, finished, files, result, work });
    save3(join8(dir, "receipt.json"), receipt);
    attempt = null;
    state.steps.push({ id: stage, attempt: i, ms: finished - started, work, hash: receipt.hash, ...result });
    state.attempts = i;
    state.humanSeconds = human;
    state.parent = receipt.hash;
    if (stage === "judge") state.finished = finished;
    return stage === "judge" ? report("review", "Both cuts checked. Inspect the choice and its limitations.") : report("paused", "Safe boundary. Next step is " + order[state.steps.length]);
  } catch (e) {
    if (attempt) {
      state.attempts++;
      state.humanSeconds += header.humanSeconds;
      const failure = seal({ schema: 1, kind: "failed-stage", dispatch: header.hash, finished: Date.now(), work, reason: e.message });
      save3(join8(attempt, "failed.json"), failure);
      state.finished = failure.finished;
      state.parent = failure.hash;
    }
    return report(cancelled() ? "cancelled" : "stopped", e.message);
  } finally {
    unlinkSync2(lock);
  }
}

// ../studio/tally.mjs
import { lstatSync as lstatSync8, readFileSync as readFileSync8 } from "node:fs";

// ../studio/plates.mjs
import { execFileSync as execFileSync7, spawn as spawn5 } from "node:child_process";
import { resolve as resolve10 } from "node:path";

// ../studio/readback.mjs
import { execFile as execFile3, spawn as spawn4 } from "node:child_process";
import { join as join9, resolve as resolve9 } from "node:path";
import { tmpdir } from "node:os";
import { lstat as lstat2, mkdtemp, readFile as readFile2, rm, writeFile } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { promisify as promisify3 } from "node:util";
var execute2 = promisify3(execFile3);
var need11 = (ok, m) => {
  if (!ok) throw new TypeError(m);
};
var int = (x, min, max) => Number.isSafeInteger(x) && min <= x && x <= max;
var normalized = (s) => s.normalize("NFC").trim().replace(/\s+/gu, " ");
var round = (x) => Math.round(x * 1e4) / 1e4;
var rect = (b) => Array.isArray(b) && b.length === 4 && b.every(Number.isFinite) && b[2] > 0 && b[3] > 0;
var fits = ([x, y, w, h], [l, t, u, v]) => x >= l - 1e-7 && y >= t - 1e-7 && x + w <= l + u + 1e-7 && y + h <= t + v + 1e-7;
function schedule2(plan, script) {
  contract({ ...plan, mode: "distribution", alpha: false, native: false, channels: 2, checks: [] });
  const { reviewWidth: width2, frames: frames2, safe, minHeight, minHold, tolerance, phrases, rate } = plan;
  const height2 = Math.round(width2 * plan.height / plan.width);
  need11(int(width2, 128, plan.width) && int(height2, 32, plan.height) && int(minHeight, 1, height2) && rect(safe) && fits(safe, [0, 0, 1, 1]) && int(minHold, 1, frames2) && int(tolerance, 0, 12) && ["exact", "fold"].includes(plan.letterCase), "Specify review width, minimum ink height, safe area, minimum hold, timing tolerance and case policy");
  need11(
    script?.frames === frames2 && Number.isFinite(script.fps) && Math.abs(script.fps - rate[0] / rate[1]) < 1e-4 && Array.isArray(script.lines) && Array.isArray(phrases) && int(phrases.length, 1, 64) && script.lines.length === phrases.length,
    "Match the transcript clock and supply one hold per line"
  );
  const indices = [], events = [];
  let end = 0, last = 0;
  for (const [i, p] of phrases.entries()) {
    const { line: line3, words } = script.lines[i] ?? {};
    need11(typeof line3 === "string" && line3.length <= 500 && Array.isArray(words) && int(words.length, 1, 60) && words.every((w) => typeof w?.text === "string" && /^\S+$/u.test(w.text)) && normalized(line3) === normalized(words.map((w) => w.text).join(" ")), "Keep each transcript line and every punctuated word intact");
    const span5 = p?.span;
    need11(Array.isArray(span5) && span5.length === 2 && int(span5[0], end, frames2 - 1) && int(span5[1], span5[0] + 1, frames2) && Array.isArray(p.cues) && words.length === p.cues.length, "Supply ordered, disjoint half-open reading holds and one visual cue per word");
    for (const [j, w] of words.entries()) {
      const cue = p.cues[j];
      need11(int(w.frame, last, frames2 - 1) && int(cue, 0, frames2 - 1), "Use ordered word times and in-range visual cues");
      last = w.frame;
      events.push({ phrase: i, word: j, spoken: w.frame, cue, delta: cue - w.frame });
    }
    end = span5[1];
    for (let f = span5[0]; f < end; f++) indices.push(f);
  }
  need11(indices.length <= 600 && indices.length * width2 * height2 <= 36e7, "Check at most 600 frames and 360 megapixels of holds");
  return { width: width2, height: height2, indices, events };
}
function reading(blocks2) {
  need11(
    Array.isArray(blocks2) && blocks2.length <= 64 && blocks2.every((b) => typeof b?.text === "string" && b.text.length <= 1e3 && rect(b.box) && Number.isFinite(b.confidence) && b.confidence >= 0 && b.confidence <= 1),
    "Malformed Vision response"
  );
  const rows = [];
  for (const b of [...blocks2].sort((a, b2) => a.box[1] - b2.box[1])) {
    const [, y, , h] = b.box;
    const row = rows.find((r) => Math.min(r.top + r.height, y + h) - Math.max(r.top, y) >= 0.5 * Math.min(h, r.height));
    if (row) row.parts.push(b);
    else rows.push({ top: y, height: h, parts: [b] });
  }
  return normalized(rows.flatMap((r) => r.parts.sort((a, b) => a.box[0] - b.box[0])).map((b) => b.text).join(" "));
}
function checkTiming(plan, script, index, events, issues) {
  const [start, end] = plan.phrases[index].span;
  const minimum = Math.max(plan.minHold, Math.ceil(0.22 * script.lines[index].words.length * plan.rate[0] / plan.rate[1]));
  const timing = events.filter((e) => e.phrase === index && (Math.abs(e.delta) > plan.tolerance || e.cue >= end || e.spoken >= end));
  if (timing.length) issues.push({ phrase: index, reason: "cue", words: timing.map((e) => e.word) });
  if (end - start < minimum) issues.push({ phrase: index, reason: "short-hold", minimum });
  return minimum;
}
function assessReadback(plan, script, observed) {
  const { width: width2, height: height2, indices, events } = schedule2(plan, script);
  need11(Array.isArray(observed) && observed.length === indices.length, "Incomplete optical read");
  const compare2 = (t) => plan.letterCase === "fold" ? normalized(t).toLowerCase() : normalized(t);
  const issues = [], holds = [];
  let offset = 0;
  for (const [index, p] of plan.phrases.entries()) {
    const expected = script.lines[index].line;
    const [start, end] = p.span;
    const minimum = checkTiming(plan, script, index, events, issues);
    let best = 0, run3 = 0;
    const frames2 = [];
    for (let at2 = start; at2 < end; at2++) {
      const blocks2 = observed[offset++], seen = reading(blocks2), reasons = [];
      if (compare2(seen) !== compare2(expected)) reasons.push("copy");
      if (blocks2.some((b) => !fits(b.box, plan.safe))) reasons.push("margin");
      if (blocks2.some((b) => b.box[3] * height2 + 1e-5 < plan.minHeight)) reasons.push("small");
      if (blocks2.some((b) => b.confidence < 0.5)) reasons.push("uncertain");
      if (reasons.length) issues.push({ phrase: index, at: at2, reasons });
      run3 = reasons.length ? 0 : run3 + 1;
      best = Math.max(best, run3);
      frames2.push({ at: at2, seen, boxes: blocks2.map((b) => b.box.map(round)), confidence: blocks2.map((b) => round(b.confidence)) });
    }
    holds.push({ expected, span: p.span, minimum, longestClear: best, frames: frames2 });
  }
  return seal({
    schema: 1,
    kind: "type-readback",
    contract: sha(JSON.stringify(plan)),
    reference: plan.reference,
    export: plan.export,
    state: issues.length ? "review" : "matched",
    size: [width2, height2],
    checked: offset,
    method: "Vision en-US, correction off. Cue times provided by caller. Review optical disagreements visually.",
    events,
    holds,
    issues
  });
}
async function optical(file, binary, plan, width2, height2) {
  const tests = plan.phrases.map(({ span: [a, b] }) => "between(n," + a + "," + (b - 1) + ")");
  const vf = "select='" + tests.join("+") + "',scale=" + width2 + ":" + height2 + ":flags=lanczos";
  const jobs = [];
  function run3(cmd, args, stdio) {
    const child = spawn4(cmd, args, { stdio, timeout: 18e4 });
    jobs.push(child);
    let err = "";
    child.stderr.on("data", (b) => {
      err = (err + b.toString()).slice(-640);
    });
    const done = new Promise((ok, fail) => {
      child.on("error", fail);
      child.on("close", (code2) => code2 === 0 ? ok() : fail(Error("Decode or recognition failed. " + err)));
    });
    return { child, done };
  }
  try {
    const decode2 = run3("ffmpeg", [
      "-v",
      "error",
      "-nostdin",
      "-xerror",
      "-protocol_whitelist",
      "file",
      "-f",
      "mov",
      "-noautorotate",
      "-i",
      resolve9(file),
      "-map",
      "0:v:0",
      "-vf",
      vf,
      "-fps_mode",
      "passthrough",
      "-pix_fmt",
      "rgba",
      "-f",
      "rawvideo",
      "-"
    ], ["ignore", "pipe", "pipe"]);
    const reader = run3(binary, [String(width2), String(height2)], ["pipe", "pipe", "pipe"]);
    const parts = [];
    let bytes2 = 0;
    const receive = async () => {
      for await (const part of reader.child.stdout) {
        bytes2 += part.length;
        need11(bytes2 <= 8e6, "Unexpectedly large Vision response");
        parts.push(part);
      }
    };
    await Promise.all([decode2.done, reader.done, pipeline(decode2.child.stdout, reader.child.stdin), receive()]);
    const report = Buffer.concat(parts).toString("utf8").trim();
    return report ? report.split("\n").map((line3) => JSON.parse(line3)) : [];
  } finally {
    for (const child of jobs) if (child.exitCode === null) child.kill();
  }
}
async function readScript(plan, transcript) {
  const st = await lstat2(transcript);
  need11(st.isFile() && st.size > 0 && st.size <= 2e6, "Use a small regular transcript file");
  const bytes2 = await readFile2(transcript);
  need11(sha(bytes2) === plan?.reference, "Transcript changed");
  return JSON.parse(bytes2);
}
async function reviewRaster(film, plan) {
  const { info } = probe2(film, plan);
  need11(info.start === 0 && info.samples === Math.round(plan.frames * 48e3 * plan.rate[1] / plan.rate[0]) && info.decoded >= info.samples, "Check the delivered sound clock");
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
    resolve9(film)
  ], { timeout: 3e4 });
  const [video] = JSON.parse(stdout).streams;
  need11(
    ["1:1", void 0].includes(video?.sample_aspect_ratio) && !video?.side_data_list?.some((s) => s.rotation),
    "Use an upright square-pixel render"
  );
}
async function readback(plan, film, transcript) {
  const script = await readScript(plan, transcript), { width: width2, height: height2 } = schedule2(plan, script);
  const check4 = () => need11(movieDigest(film) === plan.export, "Delivery changed");
  check4();
  need11(process.platform === "darwin", "Optical readback needs macOS, Apple Vision and Swift");
  await reviewRaster(film, plan);
  const dir = await mkdtemp(join9(tmpdir(), "type-readback-"));
  try {
    const code2 = true ? '// The reader gets pixels only. Never send the expected copy as a hint.\nimport Foundation\nimport CoreGraphics\nimport Vision\n\nstruct Reading: Encodable {\n    let text: String\n    let box: [Double]\n    let confidence: Float\n}\nfunc fail(_ message: String) -> Never {\n    FileHandle.standardError.write(Data((message + "\\n").utf8))\n    exit(1)\n}\nlet args = CommandLine.arguments\nguard args.count == 3, let width = Int(args[1]), let height = Int(args[2]),\n      (32...4096).contains(width), (32...4096).contains(height) else { fail("Check the review size.") }\nlet input = FileHandle.standardInput\nlet limit = width * height * 4\nlet space = CGColorSpaceCreateDeviceRGB()\nlet opts = CGBitmapInfo(rawValue: CGImageAlphaInfo.noneSkipLast.rawValue)\nlet request = VNRecognizeTextRequest()\nrequest.recognitionLevel = .accurate\nrequest.recognitionLanguages = ["en-US"]\nrequest.usesLanguageCorrection = false\nrequest.minimumTextHeight = 0.008\nlet encoder = JSONEncoder()\ndo {\n    while true {\n        var bytes = Data()\n        while bytes.count < limit {\n            let chunk = input.readData(ofLength: limit - bytes.count)\n            if chunk.isEmpty { break }\n            bytes.append(chunk)\n        }\n        if bytes.isEmpty { break }\n        guard bytes.count == limit else { fail("Incomplete picture.") }\n        try autoreleasepool {\n            guard let source = CGDataProvider(data: bytes as CFData),\n                  let image = CGImage(width: width, height: height, bitsPerComponent: 8, bitsPerPixel: 32,\n                    bytesPerRow: width * 4, space: space, bitmapInfo: opts, provider: source, decode: nil,\n                    shouldInterpolate: false, intent: .defaultIntent) else { fail("Invalid raster.") }\n            try VNImageRequestHandler(cgImage: image, orientation: .up).perform([request])\n            let lines = (request.results ?? []).compactMap { block -> Reading? in\n                guard let hit = block.topCandidates(1).first else { return nil }\n                let r = block.boundingBox\n                return Reading(text: hit.string, box: [r.minX, 1 - r.maxY, r.width, r.height],\n                               confidence: hit.confidence)\n            }\n            guard lines.count <= 64 else { fail("Limit the scene to 64 text regions per frame.") }\n            var json = try encoder.encode(lines)\n            json.append(10)\n            FileHandle.standardOutput.write(json)\n        }\n    }\n} catch { fail("Vision could not read the frames. \\(error.localizedDescription)") }\n' : await readFile2(new URL("./readback.swift", import.meta.url), "utf8");
    const source = join9(dir, "readback.swift"), binary = join9(dir, "readback");
    await writeFile(source, code2, { mode: 384 });
    await execute2("/usr/bin/swiftc", [source, "-o", binary], { timeout: 12e4 });
    const observed = await optical(film, binary, plan, width2, height2);
    check4();
    await readScript(plan, transcript);
    return assessReadback(plan, script, observed);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

// ../studio/plates.mjs
var need12 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var span3 = (v) => Array.isArray(v) && v.length === 2 && v.every(Number.isSafeInteger) && v[0] >= 0 && v[1] > v[0];
function checkPass(p) {
  need12(p?.schema === 1 && [p.frames, p.width, p.height].every((n) => Number.isSafeInteger(n) && n > 0 && n <= 8192) && p.width * p.height <= 9e6 && Array.isArray(p.rate) && p.rate.length === 2 && p.rate.every((n) => Number.isSafeInteger(n) && n > 0 && n <= 12e4) && p.rate[0] / p.rate[1] >= 1 && p.rate[0] / p.rate[1] <= 120 && p.frames * p.rate[1] / p.rate[0] <= 180, "Check film format");
  need12(span3(p.span) && p.span[1] <= p.frames, "Use a nonempty frame span within the film");
  const count = p.span[1] - p.span[0];
  need12(count <= 600 && p.width * p.height * count <= 6e8, "Check up to 600 frames and 600 megapixels per pass");
}
function plate(file, p) {
  const count = p.span[1] - p.span[0], seconds = p.rate[1] / p.rate[0];
  const { streams, frames: frames2 } = JSON.parse(execFileSync7("ffprobe", [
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
    resolve10(file)
  ], { timeout: 9e4, maxBuffer: 4e6 }));
  const v = streams?.[0];
  need12(streams?.length === 1 && v?.codec_name === "png" && v.pix_fmt === "rgb24" && v.width === p.width && v.height === p.height && !v.side_data_list?.some((s) => s.rotation), "Use a matching upright RGB24 PNG-in-MOV control with no audio");
  need12(frames2?.length === count && Math.abs(+v.duration - count * seconds) < 1e-4 && frames2.every((f, i) => Math.abs(+f.best_effort_timestamp_time - i * seconds) < 1e-4), "Check plate clock, length and frame zero");
}
async function* decode(file, p, delivery) {
  const filter = delivery ? ["-vf", "trim=start_frame=" + p.span[0] + ":end_frame=" + p.span[1]] : [];
  const child = spawn5("ffmpeg", [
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
    resolve10(file),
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
  const bytes2 = Buffer.allocUnsafe(p.width * p.height * 3);
  let used = 0;
  try {
    for await (const part of child.stdout) {
      let offset = 0;
      while (offset < part.length) {
        const n = part.copy(bytes2, used, offset);
        used += n;
        offset += n;
        if (used === bytes2.length) {
          yield bytes2;
          used = 0;
        }
      }
    }
    need12(await done && used === 0, "Incomplete plate decode. " + error);
  } finally {
    if (child.exitCode === null) child.kill();
    await done;
  }
}
async function comparePlates(plan, film, controls, measure) {
  const files = [film, ...controls.map((c) => c.path)];
  const hashes = [plan.export, ...controls.map((c) => c.hash)];
  need12(hashes.every((h) => typeof h === "string" && /^[0-9a-f]{64}$/.test(h)), "Pin the delivery and every control");
  const check4 = () => files.forEach((file, i) => need12(movieDigest(file, i !== 0) === hashes[i], "Plate input changed"));
  check4();
  await reviewRaster(film, plan);
  for (const c of controls) plate(c.path, plan);
  const streams = files.map((file, i) => decode(file, plan, i === 0));
  const rows = [], issues = [];
  try {
    for (let at2 = plan.span[0]; at2 < plan.span[1]; at2++) {
      const next = await Promise.all(streams.map((stream) => stream.next()));
      need12(next.every((v) => !v.done), "Short plate pass");
      const row = measure(at2, ...next.map((v) => v.value));
      rows.push(row);
      if (row.reasons.length) issues.push({ at: at2, reasons: row.reasons });
    }
    need12((await Promise.all(streams.map((stream) => stream.next()))).every((v) => v.done), "Long plate pass");
  } finally {
    await Promise.all(streams.map((stream) => stream.return()));
  }
  check4();
  return { rows, issues };
}

// ../studio/tally.mjs
var need13 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var int2 = (n, lo, hi) => Number.isSafeInteger(n) && n >= lo && n <= hi;
var key = (v) => typeof v === "string" && /^[\w.-]{1,64}$/.test(v);
var applies = { gte: (x, y) => x >= y, gt: (x, y) => x > y, lte: (x, y) => x <= y, lt: (x, y) => x < y };
var limit = 256;
function totals(rule, bytes2) {
  const { id: id5, group, value, op, threshold } = rule ?? {};
  const cols = [id5, group, value];
  need13(cols.every(key) && new Set(cols).size === 3 && typeof op === "string" && Object.hasOwn(applies, op) && Number.isSafeInteger(threshold), "Use separate ID, group and integer columns and a comparison");
  need13(Buffer.isBuffer(bytes2) && bytes2.length > 0 && bytes2.length <= 1e6, "Expected a small table");
  const text6 = new TextDecoder("utf-8", { fatal: true }).decode(bytes2).replace(/\r\n/g, "\n").replace(/\n$/, "");
  need13(!/["\r\0]/.test(text6), "Use simple unquoted CSV");
  const [columns, ...lines] = text6.split("\n").map((line3) => line3.split(","));
  need13(columns.length <= 64 && columns.every(key) && new Set(columns).size === columns.length && cols.every((c) => columns.includes(c)) && int2(lines.length, 1, limit), "Check header and row count");
  const [i, g, v] = cols.map((c) => columns.indexOf(c));
  const groups = /* @__PURE__ */ new Map(), ids2 = /* @__PURE__ */ new Set();
  const records = lines.map((row) => {
    const item = row[i], name = row[g], raw = row[v], amount = Number(raw);
    need13(row.length === columns.length && key(item) && key(name) && !ids2.has(item), "Check row shape, groups and unique IDs");
    need13(/^-?(0|[1-9]\d*)$/.test(raw) && Number.isSafeInteger(amount), "Use exact integer measurements");
    ids2.add(item);
    const selected = applies[op](amount, threshold);
    if (!groups.has(name)) groups.set(name, { group: name, total: 0, selected: 0 });
    const entry = groups.get(name);
    entry.total++;
    if (selected) entry.selected++;
    return { id: item, group: name, value: amount, selected };
  });
  return seal({
    schema: 1,
    kind: "totals",
    source: sha(bytes2),
    rule: { id: id5, group, value, op, threshold },
    total: records.length,
    selected: records.filter((r) => r.selected).length,
    groups: [...groups.values()],
    records
  });
}
function readTotals(rule, file) {
  const s = lstatSync8(file);
  need13(s.isFile() && s.size <= 1e6, "Use a local table under 1 MB");
  return totals(rule, readFileSync8(file));
}
var band2 = (b) => Array.isArray(b) && b.length === 2 && b.every((rgb3) => Array.isArray(rgb3) && rgb3.length === 3 && rgb3.every((c) => int2(c, 0, 255))) && b[0].every((c, i) => c <= b[1][i]);
var inBand = (b, r, g, v) => r >= b[0][0] && r <= b[1][0] && g >= b[0][1] && g <= b[1][1] && v >= b[0][2] && v <= b[1][2];
function inside3([x, y, w, h], a, b) {
  return x <= a && a < x + w && y <= b && b < y + h;
}
function intersects([x, y, w, h], [i, j, u, v]) {
  return i < x + w && x < i + u && j < y + h && y < j + v;
}
function prepareTally(p, table) {
  checkPass(p);
  need13(p.source === table.source, "Source changed");
  const { width: w, height: h, detector: d, zones, anchors } = p;
  need13(int2(d?.difference, 1, 255) && int2(d.minArea, 4, w * h) && int2(d.maxArea, d.minArea, w * h) && int2(d.minInk, 1, d.maxArea) && int2(d.maxBlank, 0, d.minInk - 1) && band2(d.ink) && (d.body === void 0 || band2(d.body)), "Check object size, difference and marker calibration");
  need13(
    Array.isArray(zones) && zones.length === table.groups.length && new Set(zones.map((z) => z.group)).size === zones.length,
    "Give every group one distinct zone"
  );
  const areas = zones.map(({ group, box: box2 }) => {
    const entry = table.groups.find((r) => r.group === group);
    need13(entry && Array.isArray(box2) && box2.length === 4 && box2.every(Number.isSafeInteger), "Check group name and pixel bounds");
    const [x, y, a, b] = box2;
    need13(x >= 0 && y >= 0 && a > 0 && b > 0 && x + a <= w && y + b <= h, "Zone outside picture");
    return { ...entry, box: box2 };
  });
  need13(areas.every((z, i) => areas.slice(0, i).every((other) => !intersects(z.box, other.box))), "Overlapping zones");
  if (anchors !== void 0) {
    need13(
      Array.isArray(anchors) && anchors.length === table.total && new Set(anchors.map((a) => a.id)).size === anchors.length,
      "Provide one anchor for every ID or omit anchors"
    );
    for (const { id: id5, x, y, radius } of anchors) {
      const row = table.records.find((r) => r.id === id5);
      need13(row && int2(x, 0, w - 1) && int2(y, 0, h - 1) && int2(radius, 1, Math.max(w, h)) && inside3(areas.find((a) => a.group === row.group).box, x, y), "Check anchor ID, center and radius");
    }
  }
  return areas;
}
function objects(p, picture, empty) {
  const { width: w, height: h, detector: d } = p, n = w * h;
  need13(picture.length === 3 * n && empty.length === 3 * n, "Check frame size");
  const map = new Uint8Array(n), queue = new Uint32Array(n);
  for (let k = 0, i = 0; k < n; k++, i += 3) {
    const r = picture[i], g = picture[i + 1], b = picture[i + 2];
    const delta = Math.max(Math.abs(r - empty[i]), Math.abs(g - empty[i + 1]), Math.abs(b - empty[i + 2]));
    if (delta >= d.difference && (!d.body || inBand(d.body, r, g, b))) map[k] = inBand(d.ink, r, g, b) ? 2 : 1;
  }
  const items = [];
  let end, ink2;
  function add(k) {
    if (!map[k]) return;
    if (map[k] === 2) ink2++;
    map[k] = 0;
    queue[end++] = k;
  }
  for (let k = 0; k < n; k++) {
    if (!map[k]) continue;
    end = ink2 = 0;
    add(k);
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let head = 0; head < end; head++) {
      const q = queue[head], x = q % w, y = (q - x) / w;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
      if (x > 0) add(q - 1);
      if (x + 1 < w) add(q + 1);
      if (y > 0) add(q - w);
      if (y + 1 < h) add(q + w);
    }
    if (end < d.minArea) continue;
    if (items.length === limit) return { items, overflow: true };
    items.push({
      box: [x0, y0, x1 - x0 + 1, y1 - y0 + 1],
      area: end,
      ink: ink2,
      selected: ink2 >= d.minInk ? true : ink2 <= d.maxBlank ? false : null
    });
  }
  return { items, overflow: false };
}
function measureTally(p, table, areas, at2, picture, empty) {
  const { items, overflow } = objects(p, picture, empty);
  const reasons = /* @__PURE__ */ new Set(), seen = /* @__PURE__ */ new Set();
  const groups = areas.map(({ group }) => ({ group, total: 0, selected: 0 }));
  if (overflow) reasons.add("overflow");
  for (const o of items) {
    const [x, y, w, h] = o.box, cx = x + (w - 1) / 2, cy = y + (h - 1) / 2;
    if (o.area > p.detector.maxArea) reasons.add("oversize");
    if (o.selected === null) reasons.add("uncertain");
    if (x === 0 || y === 0 || x + w === p.width || y + h === p.height) reasons.add("edge");
    const index = areas.findIndex((z) => inside3(z.box, cx, cy));
    if (index < 0) {
      reasons.add("outside");
      continue;
    }
    const g = groups[index];
    o.group = g.group;
    g.total++;
    if (o.selected) g.selected++;
    if (!p.anchors) continue;
    const matches = p.anchors.filter((a) => Math.hypot(cx - a.x, cy - a.y) <= a.radius);
    if (matches.length !== 1 || seen.has(matches[0].id)) {
      reasons.add("registration");
      continue;
    }
    o.id = matches[0].id;
    seen.add(o.id);
    const row = table.records.find((r) => r.id === o.id);
    if (row.group !== g.group || row.selected !== o.selected) reasons.add("identity");
  }
  if (p.anchors && seen.size !== table.total) reasons.add("registration");
  const selected = items.filter((o) => o.selected).length;
  if (items.length !== table.total) reasons.add("total");
  if (selected !== table.selected) reasons.add("selected");
  if (groups.some((g, i) => g.total !== areas[i].total || g.selected !== areas[i].selected)) reasons.add("group");
  return { at: at2, total: items.length, selected, groups, items, reasons: [...reasons] };
}
async function tally(plan, source, film, backing) {
  const table = readTotals(plan.rule, source), areas = prepareTally(plan, table);
  const { rows, issues } = await comparePlates(
    plan,
    film,
    [{ path: backing, hash: plan.backing }],
    (...args) => measureTally(plan, table, areas, ...args)
  );
  need13(readTotals(plan.rule, source).source === table.source, "Source changed during review");
  return seal({
    schema: 1,
    kind: "tally",
    contract: sha(JSON.stringify(plan)),
    table,
    export: plan.export,
    backing: plan.backing,
    identities: !!plan.anchors,
    state: issues.length ? "review" : "matched",
    checked: rows.length,
    rows,
    issues,
    method: "Connected regions and marker ink in a calibrated hold. Check words, sound, identity and motion separately."
  });
}

// ../studio/paper.mjs
var need14 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var inside4 = (at2, [a, b]) => at2 >= a && at2 < b;
var span4 = (v) => Array.isArray(v) && v.length === 2 && v.every(Number.isSafeInteger) && v[0] >= 0 && v[1] > v[0];
var round2 = (v) => Math.round(v * 1e4) / 1e4;
var ratio = (a, b) => b ? round2(a / b) : null;
function validate(p) {
  checkPass(p);
  need14(
    [p.contact, p.hold].every((v) => span4(v) && v[0] >= p.span[0] && v[1] <= p.span[1]),
    "Use contact and type hold intervals within the visible cutout span"
  );
}
function beside(mask, i, w, h) {
  const y = Math.floor(i / w), x = i - y * w;
  for (let j = -2; j <= 2; j++) {
    if (y + j < 0 || y + j >= h) continue;
    for (let k = -2; k <= 2; k++) {
      if (x + k >= 0 && x + k < w && mask[(i + j * w + k) * 3] >= 128) return true;
    }
  }
  return false;
}
function measurePaper(p, at2, frame2, back, mask) {
  const { width: w, height: h } = p, n = w * h * 3;
  need14([frame2, back, mask].every((a) => a?.length === n), "Check raster size");
  let area = 0, drawn = 0, cast = 0, dark = 0, edge = 0, text6 = 0, covered = 0, stray = 0, field = 0, firstCover = null;
  let lostInk = 0, sumX = 0, sumY = 0, shadowX = 0, shadowY = 0;
  const landed = inside4(at2, p.contact), reading2 = inside4(at2, p.hold);
  for (let i = 0; i < n; i += 3) {
    const a = mask[i], g = mask[i + 1], b = mask[i + 2];
    if (b >= 128) {
      text6++;
      if (a >= 128) {
        covered++;
        firstCover ??= [i / 3 % w, Math.floor(i / 3 / w)];
      }
    }
    const dr = back[i] - frame2[i], dg = back[i + 1] - frame2[i + 1], db = back[i + 2] - frame2[i + 2];
    const change = Math.max(Math.abs(dr), Math.abs(dg), Math.abs(db));
    if (b >= 128 && change > 48) lostInk++;
    if (a >= 128) {
      area++;
      sumX += i / 3 % w;
      sumY += Math.floor(i / 3 / w);
      const g8 = g / 255;
      const overCast = Math.max(Math.abs(dr - back[i] * g8), Math.abs(dg - back[i + 1] * g8), Math.abs(db - back[i + 2] * g8));
      if (change >= 14 && overCast >= 14) drawn++;
    } else if (a < 32 && g >= 22) {
      cast++;
      const drop = 0.2126 * dr + 0.7152 * dg + 0.0722 * db;
      if (drop >= Math.max(4, Math.min(14, g * 0.1))) {
        dark++;
        shadowX += i / 3 % w;
        shadowY += Math.floor(i / 3 / w);
        if (beside(mask, i / 3, w, h)) edge++;
      }
    } else if (a < 8 && g < 4) {
      field++;
      if (change > 36) stray++;
    }
  }
  const reasons = [];
  if (area < 16 || drawn < 0.3 * area) reasons.push("foreground");
  if (cast < 8 || dark < 0.65 * cast) reasons.push("shadow");
  if (landed && edge < 3) reasons.push("contact");
  if (reading2 && (text6 < 8 || lostInk > 0.12 * text6)) reasons.push("lettering");
  if (reading2 && covered) reasons.push("occlusion");
  if (!field || stray > Math.max(16, field * 0.012)) reasons.push("background");
  return {
    at: at2,
    landed,
    reading: reading2,
    area,
    drawn: ratio(drawn, area),
    center: area ? [round2(sumX / area), round2(sumY / area)] : null,
    cast,
    dark: ratio(dark, cast),
    shadowCenter: dark ? [round2(shadowX / dark), round2(shadowY / dark)] : null,
    edge,
    text: text6,
    lostInk,
    covered,
    firstCover,
    stray,
    field,
    reasons
  };
}
async function paper2(plan, film, backing, masks) {
  validate(plan);
  const controls = [{ path: backing, hash: plan.backing }, { path: masks, hash: plan.masks }];
  const { rows, issues } = await comparePlates(plan, film, controls, (...args) => measurePaper(plan, ...args));
  return seal({
    schema: 1,
    kind: "paper",
    contract: sha(JSON.stringify(plan)),
    export: plan.export,
    backing: plan.backing,
    masks: plan.masks,
    state: issues.length ? "review" : "matched",
    checked: rows.length,
    method: "Foreground, exposed cast, contact boundary and protected type against supplied controls. Inspect light, copy and motion separately.",
    rows,
    issues
  });
}

// ../studio/strokes.mjs
import { execFileSync as execFileSync8 } from "node:child_process";
import { resolve as resolve11 } from "node:path";
var need15 = (ok, m) => {
  if (!ok) throw new TypeError(m);
};
var round3 = (x) => Math.round(x * 1e3) / 1e3;
function compareInk(mask, picture, { width: w, height: h, safe, minHeight, polarity }, wordCount) {
  const size = w * h;
  need15(mask.length === size && picture.length === size && ["light", "dark"].includes(polarity), "Check raster size and ink polarity");
  const [l, t, a, b] = safe, visited = new Uint8Array(size), q = new Int32Array(size);
  const offsets = [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1];
  const surround = [-w * 3, 3 * w, -3, 3, -2 * w - 2, -2 * w + 2, 2 * w - 2, 2 * w + 2];
  const val = (i) => polarity === "light" ? picture[i] : 255 - picture[i];
  let contrast = 255, coverage = 1, worst = null, components = 0, tall = 0, margin = false, fragments = 0;
  for (let start = 0; start < size; start++) {
    if (mask[start] < 100 || visited[start]) continue;
    let end = 1, x0 = w, y0 = h, x1 = 0, y1 = 0, bg = 0, count = 0;
    q[0] = start;
    visited[start] = 1;
    for (let j = 0; j < end; j++) {
      const i = q[j], x = i % w, y = (i - x) / w;
      x0 = Math.min(x, x0);
      x1 = Math.max(x, x1);
      y0 = Math.min(y, y0);
      y1 = Math.max(y, y1);
      for (const delta of offsets) {
        const k = i + delta;
        if (mask[k] >= 100 && !visited[k] && Math.abs(x - k % w) <= 1) {
          visited[k] = 1;
          q[end++] = k;
        }
      }
      if (x >= 3 && x < w - 3 && y >= 3 && y < h - 3) {
        for (const delta of surround) {
          const k = i + delta;
          if (mask[k] < 22) {
            bg += val(k);
            count++;
          }
        }
      }
    }
    if (x0 < l * w - 1e-6 || y0 < t * h - 1e-6 || x1 + 1 > (l + a) * w + 1e-6 || y1 + 1 > (t + b) * h + 1e-6) margin = true;
    if (end < 3) {
      fragments++;
      continue;
    }
    components++;
    if (y1 - y0 + 1 >= minHeight) tall++;
    const ground = count ? bg / count : 255;
    let sum = 0, clear = 0;
    for (let j = 0; j < end; j++) {
      const delta = val(q[j]) - ground;
      sum += delta;
      if (delta >= 44) clear++;
    }
    if (clear / end < coverage || !worst && sum / end < 48) worst = [x0, y0, x1 + 1, y1 + 1];
    coverage = Math.min(coverage, clear / end);
    contrast = Math.min(contrast, sum / end);
  }
  const reasons = [];
  if (components < wordCount || fragments) reasons.push("control");
  if (tall < wordCount) reasons.push("small");
  if (margin) reasons.push("margin");
  if (components === 0 || coverage < 0.8 || contrast < 48) reasons.push("ink");
  return {
    components,
    fragments,
    tall,
    contrast: components ? round3(contrast) : null,
    coverage: components ? round3(coverage) : null,
    worst,
    reasons
  };
}
function frames(path2, plan, w, h, total) {
  const tests = plan.phrases.map(({ span: [a, b] }) => "between(n," + a + "," + (b - 1) + ")");
  const vf = "select='" + tests.join("+") + "',scale=" + w + ":" + h + ":flags=lanczos";
  const pixels = execFileSync8("ffmpeg", [
    "-v",
    "error",
    "-nostdin",
    "-xerror",
    "-protocol_whitelist",
    "file",
    "-f",
    "mov",
    "-noautorotate",
    "-i",
    resolve11(path2),
    "-map",
    "0:v:0",
    "-vf",
    vf,
    "-fps_mode",
    "passthrough",
    "-pix_fmt",
    "gray",
    "-f",
    "rawvideo",
    "-"
  ], { timeout: 18e4, maxBuffer: total + 4096 });
  need15(pixels.length === total, "Incomplete hold decode");
  return pixels;
}
async function strokes(plan, film, transcript, matte) {
  const script = await readScript(plan, transcript);
  const { width: width2, height: height2, indices, events } = schedule2(plan, script);
  const size = width2 * height2, total = indices.length * size;
  need15(
    total <= 64e6 && ["light", "dark"].includes(plan.polarity) && plan.control !== plan.export,
    "Use a separate type pass, light or dark ink, and at most 64 megapixels of reading holds"
  );
  const check4 = () => need15(movieDigest(film) === plan.export && movieDigest(matte, true) === plan.control, "Delivery or type pass changed");
  check4();
  await reviewRaster(film, plan);
  await reviewRaster(matte, { ...plan, width: width2, height: height2 });
  const type = frames(matte, plan, width2, height2, total), ink2 = frames(film, plan, width2, height2, total);
  const holds = [], issues = [];
  let offset = 0;
  for (const [index, p] of plan.phrases.entries()) {
    const minimum = checkTiming(plan, script, index, events, issues);
    let run3 = 0, best = 0;
    const rows = [];
    for (let at2 = p.span[0]; at2 < p.span[1]; at2++) {
      const block = (b) => b.subarray(offset, offset + size);
      const r = compareInk(block(type), block(ink2), { ...plan, width: width2, height: height2 }, p.cues.length);
      offset += size;
      if (r.reasons.length) issues.push({ phrase: index, at: at2, reasons: r.reasons });
      run3 = r.reasons.length ? 0 : run3 + 1;
      best = Math.max(best, run3);
      rows.push({ at: at2, ...r });
    }
    holds.push({ span: p.span, minimum, longestClear: best, frames: rows });
  }
  check4();
  await readScript(plan, transcript);
  return seal({
    schema: 1,
    kind: "type-strokes",
    contract: sha(JSON.stringify(plan)),
    reference: plan.reference,
    export: plan.export,
    control: plan.control,
    state: issues.length ? "review" : "matched",
    size: [width2, height2],
    checked: indices.length,
    method: "Local contrast against an independent type pass. Supplied cue marks. Check spelling separately.",
    events,
    holds,
    issues
  });
}

// ../studio/target.mjs
import { lstatSync as lstatSync9, readFileSync as readFileSync9 } from "node:fs";
import { execFileSync as execFileSync9 } from "node:child_process";
var need16 = (ok, msg) => {
  if (!ok) throw new TypeError(msg);
};
var point = (v) => Array.isArray(v) && v.length === 2 && v.every((n) => Number.isFinite(n) && Math.abs(n) < 1e6);
var within2 = ([x, y], w, h) => x >= 0 && x < w && y >= 0 && y < h;
var cross = ([x, y], [u, v], [a, b]) => (u - x) * (b - y) - (v - y) * (a - x);
var inside5 = (q, p) => q.every((u, i) => cross(u, q[(i + 1) % 4], p) >= 0);
var round4 = (n) => Math.round(n * 1e3) / 1e3;
function screenMap(q, [w, h]) {
  need16(Array.isArray(q) && q.length === 4 && q.every(point) && q.every((p, i) => cross(p, q[(i + 1) % 4], q[(i + 2) % 4]) > 0.01), "Supply a convex upright screen in TL TR BR BL order");
  const [[x, y], [a, b], [c, d], [e, f]] = q;
  const u = a - c, v = b - d, r = e - c, s = f - d, t = x - a + c - e, z = y - b + d - f, det = u * s - r * v;
  const g = (t * s - r * z) / det, k = (u * z - t * v) / det;
  need16(Math.min(1 + g, 1 + k, 1 + g + k) > 1e-7, "Unstable screen perspective");
  const project = ([i, j]) => {
    const X = i / w, Y = j / h, D = 1 + g * X + k * Y;
    return [(x + X * (a - x + g * a) + Y * (e - x + k * e)) / D, (y + X * (b - y + g * b) + Y * (f - y + k * f)) / D];
  };
  project.inverse = ([px, py]) => {
    const A = a - x + g * (a - px), B = e - x + k * (e - px), C = b - y + g * (b - py), D = f - y + k * (f - py);
    const denom = A * D - B * C;
    return [w * ((px - x) * D - (py - y) * B) / denom, h * ((py - y) * A - (px - x) * C) / denom];
  };
  return project;
}
function validate2(s) {
  contract({
    schema: s?.schema,
    id: s?.id,
    basis: s?.basis,
    reference: s?.before,
    export: s?.export,
    width: s?.width,
    height: s?.height,
    rate: s?.rate,
    frames: s?.frames,
    channels: 2,
    alpha: false,
    native: false,
    mode: "distribution",
    checks: []
  });
  const { viewport, control, click, samples, tip } = s;
  need16(/^[a-f0-9]{64}$/.test(s.after) && s.after !== s.before && s.after !== s.export, "Pin two distinct button states");
  need16(point(viewport) && viewport.every((n) => Number.isInteger(n) && n > 0 && n <= 8192), "Expected CSS viewport size");
  need16(Array.isArray(control) && control.length === 4 && control.every(Number.isFinite), "Expected a live control rectangle");
  const [x, y, w, h] = control;
  need16(x >= 0 && y >= 0 && w >= 8 && h >= 8 && x + w <= viewport[0] && y + h <= viewport[1], "Control must fit in its viewport");
  need16(
    click?.trusted === true && point(click.point) && within2([click.point[0] - x, click.point[1] - y], w, h),
    "Expected the logged browser click inside the control"
  );
  need16(point(tip) && within2(tip, s.width, s.height), "Supply the visible tip reading in delivery pixels");
  need16(
    Array.isArray(samples) && samples.length >= 10 && samples.length <= 120 && samples.every((p, i) => Number.isSafeInteger(p?.at) && p.at >= 0 && p.at < s.frames && (!i || p.at === samples[i - 1].at + 1)),
    "Supply 10 to 120 consecutive in-range samples"
  );
  need16(
    Number.isSafeInteger(click.at) && click.at >= samples[0].at + 3 && click.at <= samples.at(-1).at - 3,
    "Include the contact frame and at least three frames on each side"
  );
  for (const row of samples) screenMap(row.screen, viewport);
}
function screenshot(path2, hash2, viewport) {
  const st = lstatSync9(path2);
  need16(st.isFile() && st.size <= 64e6, "Use a regular PNG screenshot under 64 MB");
  const png = readFileSync9(path2);
  need16(
    sha(png) === hash2 && png.length >= 33 && png.toString("hex", 0, 8) === "89504e470d0a1a0a" && png.toString("ascii", 12, 16) === "IHDR",
    "Changed or missing PNG screenshot"
  );
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
  need16(
    w >= viewport[0] && h >= viewport[1] && w * h <= 16777216 && w * viewport[1] === h * viewport[0],
    "Use full viewport images with square pixels at CSS size or larger"
  );
  const pixels = execFileSync9("ffmpeg", [
    "-v",
    "error",
    "-xerror",
    "-protocol_whitelist",
    "pipe",
    "-f",
    "png_pipe",
    "-i",
    "pipe:0",
    "-frames:v",
    "1",
    "-pix_fmt",
    "rgba",
    "-f",
    "rawvideo",
    "-"
  ], { input: png, maxBuffer: w * h * 4 + 4096, timeout: 15e3 });
  need16(pixels.length === w * h * 4, "Incomplete PNG");
  return pixels;
}
function patch(s, pixels, project) {
  const [x, y, w, h] = s.control;
  const width2 = project ? s.width : Math.round(Math.sqrt(pixels.length / 4 * s.viewport[0] / s.viewport[1]));
  const height2 = pixels.length / 4 / width2, scale = width2 / s.viewport[0];
  const values = [];
  const luma = (i) => pixels[i] * 0.2126 + pixels[i + 1] * 0.7152 + pixels[i + 2] * 0.0722;
  for (let j = 0; j < 32; j++) for (let i = 0; i < 96; i++) {
    const p = [x + w * (i + 0.5) / 96, y + h * (j + 0.5) / 32];
    const [a, b] = project ? project(p) : p.map((v) => v * scale);
    if (!within2([a, b], width2, height2)) return null;
    const px = Math.max(0, a - 0.5), py = Math.max(0, b - 0.5), ix = Math.floor(px), iy = Math.floor(py);
    const f = px - ix, g = py - iy, left = 4 * (ix + iy * width2), right = left + (ix + 1 < width2 ? 4 : 0);
    const down = iy + 1 < height2 ? width2 * 4 : 0;
    values.push((1 - g) * ((1 - f) * luma(left) + f * luma(right)) + g * ((1 - f) * luma(left + down) + f * luma(right + down)));
  }
  const mean = values.reduce((x2, y2) => x2 + y2, 0) / values.length;
  const centered = values.map((v) => v - mean);
  const norm = Math.sqrt(centered.reduce((a, x2) => a + x2 * x2, 0));
  return { mean, signal: centered.map((x2) => norm ? x2 / norm : 0), contrast: norm / Math.sqrt(values.length) };
}
var similarity = (a, b) => a.signal.reduce((sum, x, i) => sum + x * b.signal[i], 0);
function foreground(s, data, project, reference, live, shot) {
  const [x, y, w, h] = s.control, [px, py] = s.tip;
  const width2 = Math.round(Math.sqrt(reference.length / 4 * s.viewport[0] / s.viewport[1]));
  const height2 = reference.length / 4 / width2, scale = width2 / s.viewport[0];
  const R = Math.max(6, Math.round(0.015 * s.height));
  const light = (p, i) => p[i] * 0.2126 + p[i + 1] * 0.7152 + p[i + 2] * 0.0722;
  let changed = 0;
  for (let j = Math.max(0, Math.floor(py - R)); j < Math.min(s.height, py + R); j++) {
    for (let i = Math.max(0, Math.floor(px - R)); i < Math.min(s.width, px + R); i++) {
      if ((i - px) ** 2 + (j - py) ** 2 > R * R) continue;
      const [a, b] = project.inverse([i + 0.5, j + 0.5]);
      if (!within2([a - x, b - y], w, h)) continue;
      let lo = 255, hi = 0;
      const X = Math.floor(a * scale), Y = Math.floor(b * scale);
      for (let v = Math.max(0, Y - 1); v <= Math.min(height2 - 1, Y + 1); v++) {
        for (let u = Math.max(0, X - 1); u <= Math.min(width2 - 1, X + 1); u++) {
          const value2 = light(reference, (v * width2 + u) * 4);
          lo = Math.min(lo, value2);
          hi = Math.max(hi, value2);
        }
      }
      const value = light(data, (j * s.width + i) * 4);
      const map = (n) => shot.mean + (n - live.mean) * shot.contrast / live.contrast;
      if (value < map(lo) - 56 || value > map(hi) + 56) changed++;
    }
  }
  return changed;
}
function measureTarget(s, pre, post) {
  validate2(s);
  const old = patch(s, pre), next = patch(s, post);
  need16(
    Math.min(old.contrast, next.contrast) >= 12 && similarity(old, next) < 0.94,
    "Indistinct states. Choose a control with a clear shape or label change"
  );
  const [x, y, w, h] = s.control;
  const rows = [], issues = [];
  let contact;
  function frame2(data) {
    need16(rows.length < s.samples.length && data.length === 4 * s.width * s.height, "Unexpected sample");
    const { at: at2, screen: screen2 } = s.samples[rows.length];
    const project = screenMap(screen2, s.viewport);
    const corners = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(project);
    const expected = project(s.click.point);
    const problems = [];
    if (at2 === s.click.at) {
      const distance = Math.hypot(expected[0] - s.tip[0], expected[1] - s.tip[1]);
      const insideControl = inside5(corners, s.tip);
      contact = { at: at2, expected, tip: s.tip, insideControl, errorPx: round4(distance) };
      if (!insideControl || distance > s.height * 0.03) problems.push("pointer");
    }
    const sample = patch(s, data, project);
    const row = { at: at2, corners, problems };
    if (!sample || !corners.every(([a, b]) => a >= 0 && a <= s.width && b >= 0 && b <= s.height)) problems.push("cropped");
    else {
      const before = similarity(sample, old), after = similarity(sample, next);
      const isAfter = after > before;
      if (at2 === s.click.at) {
        contact.foregroundPixels = foreground(s, data, project, isAfter ? post : pre, isAfter ? next : old, sample);
        if (contact.foregroundPixels < 6) problems.push("no-visible-mark");
      }
      Object.assign(row, { before: round4(before), after: round4(after), contrast: round4(sample.contrast) });
      if (sample.contrast < 12 || Math.max(before, after) < 0.62 || Math.abs(before - after) < 0.04) problems.push("indistinct");
      else {
        row.state = isAfter ? "after" : "before";
        if (isAfter && at2 < s.click.at - 1 || !isAfter && at2 > s.click.at) problems.push("timing");
      }
    }
    if (problems.length) issues.push({ at: at2, problems });
    rows.push(row);
  }
  function finish() {
    need16(rows.length === s.samples.length && contact, "Incomplete contact window");
    const onset = rows.find((r) => r.state === "after")?.at ?? null;
    if (onset === null || rows.some((r) => r.state === "before" && r.at > onset)) issues.push({ at: s.click.at, problems: ["response"] });
    return seal({
      schema: 1,
      kind: "target-check",
      contract: sha(JSON.stringify(s)),
      export: s.export,
      state: issues.length ? "review" : "matched",
      contact,
      onset,
      issues,
      rows
    });
  }
  return { frame: frame2, finish };
}
async function examineTarget(s, film, before, after) {
  validate2(s);
  const check4 = () => need16(movieDigest(film) === s.export, "Changed or missing delivery");
  check4();
  const m = measureTarget(s, screenshot(before, s.before, s.viewport), screenshot(after, s.after, s.viewport));
  probe2(film, s);
  let i = 0;
  for await (const pixels of pictures(film, 4 * s.width * s.height)) {
    if (i >= s.samples[0].at && i <= s.samples.at(-1).at) m.frame(pixels);
    i++;
  }
  need16(i === s.frames, "Incomplete decode");
  check4();
  return m.finish();
}

// ../studio/cadence.mjs
import { execFileSync as execFileSync10 } from "node:child_process";
import { lstatSync as lstatSync10, readFileSync as readFileSync10 } from "node:fs";
import { resolve as resolve12 } from "node:path";
function stalls(values) {
  const spans = [];
  for (let i = 1; i < values.length; i++) {
    if (values[i] < 60) continue;
    let j = i + 1;
    while (j < values.length && values[j] <= 8 && j - i <= 6) j++;
    if (j - i >= 3 && j - i <= 6 && values[j] >= 60) spans.push([i, j]);
  }
  return spans;
}
var width = 108;
var height = 192;
function edgeHolds(pictures2) {
  const found = [], size = width * height;
  if (pictures2.length % size) throw Error("Supply complete 108 by 192 luma frames");
  for (const [edge, start, across, step, span5, depth] of [
    ["top", 0, 1, width, width, height],
    ["bottom", size - width, 1, -width, width, height],
    ["left", 0, width, 1, height, width],
    ["right", width - 1, width, -1, height, width]
  ]) {
    const track = [];
    for (let f = 0; f < pictures2.length; f += size) {
      const base = pictures2[f + start + across * Math.floor(span5 / 2)];
      let n = 0;
      if (base <= 28) {
        lines: for (; n < depth; n++) {
          let misses = 0;
          const row = f + start + n * step;
          for (let i = 0; i < span5; i++) {
            if (Math.abs(pictures2[row + i * across] - base) > 3 && ++misses > span5 * 0.015) break lines;
          }
        }
      }
      track.push(n / depth);
    }
    for (let i = 0; i < track.length; ) {
      if (track[i] < 0.1) {
        i++;
        continue;
      }
      const begin = i;
      let peak = i;
      do {
        if (track[i] > track[peak]) peak = i;
        i++;
      } while (track[i] >= 0.1);
      if (begin > 0 && i < track.length && i - begin >= 2 && track[peak] >= 0.15 && track[peak] < 0.6)
        found.push({ edge, span: [begin, i], peak, fraction: +track[peak].toFixed(3) });
    }
  }
  return found;
}
function cadence(file, frames2) {
  const stat = lstatSync10(file);
  if (!stat.isFile() || stat.size > 5e8 || !Number.isSafeInteger(frames2) || frames2 < 1 || frames2 > 1800)
    throw Error("Supply a short local recording and its frame count");
  const source = sha(readFileSync10(file));
  const size = width * height;
  const pictures2 = execFileSync10("ffmpeg", [
    "-nostdin",
    "-v",
    "error",
    "-xerror",
    "-protocol_whitelist",
    "file",
    "-f",
    "mov",
    "-i",
    resolve12(file),
    "-map",
    "0:v:0",
    "-an",
    "-vf",
    "scale=108:192:flags=area,format=gray",
    "-frames:v",
    String(frames2 + 1),
    "-fps_mode",
    "passthrough",
    "-f",
    "rawvideo",
    "-"
  ], {
    maxBuffer: (frames2 + 1) * size,
    timeout: 6e4,
    stdio: ["ignore", "pipe", "pipe"]
  });
  if (pictures2.length !== frames2 * size || sha(readFileSync10(file)) !== source) throw Error("Source count or content changed");
  const values = [0];
  for (let p = size; p < pictures2.length; p += size) {
    let delta = 0;
    for (let i = p; i < p + size; i++) delta += Math.max(0, Math.abs(pictures2[i] - pictures2[i - size]) - 5);
    values.push(Math.round(delta * 1e3 / size));
  }
  return seal({
    schema: 1,
    kind: "source-cadence",
    source,
    frames: frames2,
    values,
    inspect: stalls(values),
    edges: edgeHolds(pictures2),
    limits: "Short quiet intervals and temporary dark edges on reduced luma. Check masks and deliberate bars. Check the actual movement. No interpolation or timing changes."
  });
}

// ../studio/desk.mjs
var need17 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var read2 = (path2) => {
  const stat = lstatSync11(path2);
  need17(stat.isFile() && stat.size <= 2e6, "Choose a small regular JSON file");
  try {
    return JSON.parse(readFileSync11(path2));
  } catch {
    throw Error("Cannot read private JSON file");
  }
};
var save4 = (p, value) => writeFileSync9(p, typeof value === "string" ? value : print(value), { flag: "wx", mode: 384 });
var usage = "desk.mjs references examples.json new-folder | record events.json new-history.json [previous.json] | weigh options.json new.json [history.json] | guide options.json history.json new-profile.json | predict trial.json new-key.json [history.json] | screen key.json films new.html | theatre key.json films new-folder | score key.json answers.json new.json | forget history.json HASH --confirm-remove";
var boardUsage = "mount brief.json new-folder | session desk.json decisions.json new.json | trace old-desk.json decisions.json new-desk.json cut new.json | explore plan.json new-folder";
function main([op, ...a]) {
  if (op === "reject" && a.length === 2) return import("./journey.mjs").then(({ reject }) => reject(a[0], read2(a[1])));
  if (op === "decision" && a.length === 4) return import("./journey.mjs").then(({ decision }) => decision(a[0], a[1], read2(a[2]), a[3]));
  if (op === "challenge" && a.length === 4) return import("./journey.mjs").then(({ challenge }) => challenge(a[0], a[1], read2(a[2]), a[3]));
  if (op === "notes") return import("./journey.mjs").then(({ notebook }) => notebook(a));
  let record2, out;
  const [x, y, z] = a;
  if (["begin", "advance"].includes(op) && a.length === 2 || ["status", "cancel"].includes(op) && a.length === 1) {
    return supervise(op, x, y).then((report) => {
      if (["stopped", "cancelled"].includes(report.status)) process.exitCode = 3;
      return print({ id: report.id, status: report.status, reason: report.reason, parent: report.parent, next: report.next });
    });
  }
  if (op === "job-help") return "begin new-folder job.json | advance folder action.json | status folder | cancel folder | cadence source.mov frames new.json";
  if (op === "cadence" && a.length === 3) {
    const result = cadence(x, Number(y));
    save4(z, result);
    return print({ hash: result.hash, frames: result.frames, inspect: result.inspect, edges: result.edges });
  }
  if (op === "references" && a.length === 2) return references(read2(x), dirname5(resolve13(x)), y);
  if (["record", "predict", "weigh"].includes(op) && [2, 3].includes(a.length)) {
    const fn = { record: recordTaste, predict, weigh }[op];
    record2 = fn(read2(x), z ? read2(z) : void 0, Date.now(), dirname5(resolve13(x)));
    out = y;
  } else if (a.length === 3 && op === "forget") {
    const log = read2(x);
    verify(log, "creator-history");
    need17(log.hash === y && z === "--confirm-remove", "Identify and confirm just this private history");
    unlinkSync3(x);
    return "Removed that local history file. Other versions, reports and exports remain separate.";
  } else if (a.length === 3 && op === "theatre") {
    theatre(read2(x), y, z);
    return "Open index.html in the new offline screening folder";
  } else if (a.length === 3 && op === "screen") {
    save4(z, screen(read2(x), y));
    return "Saved private offline screening";
  } else if (a.length === 3 && ["guide", "score"].includes(op)) {
    record2 = (op === "guide" ? guidance : scoreTrial)(read2(x), read2(y));
    out = z;
  } else if (a.length === 2 && op === "mount") return mount(x, y);
  else if (a.length === 2 && op === "explore") return explore(read2(x), y);
  else if (a.length === 3 && op === "session") {
    record2 = resolveSession(inspectDesk(x), read2(y));
    out = z;
  } else if (a.length === 5 && op === "trace") {
    record2 = trace(inspectDesk(x), read2(y), inspectDesk(z), a[3]);
    out = a[4];
  } else if (a.length === 2 && op === "mute") return silentCopy(x, y);
  else if (a.length === 4 && op === "first") {
    record2 = firstRead(x, y, read2(z));
    out = a[3];
  } else if (a.length === 4 && op === "remedy") {
    record2 = remedy(x, read2(y), read2(z));
    out = a[3];
    save4(out, record2);
    return print({ state: record2.state, reason: record2.reason, edit: record2.match?.edit, hash: record2.hash });
  } else if (a.length === 4 && ["repair", "revisit"].includes(op)) {
    record2 = repair(x, read2(y), z, op === "revisit");
    if (record2.state !== "blind-comparison") process.exitCode = 2;
    save4(a[3], record2);
    return print({ state: record2.state, span: record2.span, lines: record2.lines, hash: record2.hash });
  } else if (a.length === 2 && op === "compare") return compareCuts(read2(x), y);
  else if (a.length === 3 && op === "choose") {
    record2 = resolveCuts(x, read2(y));
    out = z;
  } else if (a.length === 4 && op === "impact") {
    record2 = impact(x, y, read2(z));
    out = a[3];
    save4(out, record2);
    return print({ hash: record2.hash, state: record2.state, conflicts: record2.conflicts, delta: record2.delta });
  } else if (a.length === 4 && ["revise", "inspect"].includes(op)) {
    const status2 = revise(x, y, read2(z), a[3], op === "inspect");
    if (status2.state !== "verified") process.exitCode = 2;
    return print(status2);
  } else if (op === "totals" && a.length === 3) {
    const report = readTotals(read2(x), y);
    save4(z, report);
    return print({ source: report.source, total: report.total, selected: report.selected, groups: report.groups, hash: report.hash });
  } else if (op === "follow" && a.length === 3 || op === "locate" && a.length >= 4 || op === "crossing" && a.length === 5) {
    return import("./journey.mjs").then(
      ({ follow, locate, crossing }) => op === "crossing" ? crossing(read2(x), y, z, a[3]) : op === "follow" ? follow(read2(x), y) : locate(read2(x), y, a.slice(2, -1))
    ).then((r) => {
      save4(a.at(-1), r);
      if (r.state !== "matched") process.exitCode = 2;
      return print({ state: r.state, checked: r.checked, issues: r.issues.length, hash: r.hash });
    });
  } else if (a.length === 4 && op === "readback" || a.length === 5 && ["strokes", "paper", "tally"].includes(op)) {
    const run3 = op === "readback" ? readback : op === "paper" ? paper2 : op === "tally" ? tally : strokes;
    return run3(read2(x), y, z, a[3]).then((r) => {
      save4(a.at(-1), r);
      if (r.state !== "matched") process.exitCode = 2;
      return print({ state: r.state, checked: r.checked, issues: r.issues.length, hash: r.hash });
    });
  } else if (a.length === 5 && op === "target") {
    return examineTarget(read2(x), y, z, a[3]).then((r) => {
      save4(a[4], r);
      if (r.state !== "matched") process.exitCode = 2;
      return print({ state: r.state, contact: r.contact, onset: r.onset, issues: r.issues.length, hash: r.hash });
    });
  } else if ([4, 5].includes(a.length) && op === "examine") {
    return examine(read2(x), y, z, a[4] ? read2(a[4]) : void 0).then((r) => {
      save4(a[3], r);
      if (r.state !== "matched") process.exitCode = 2;
      return print({ state: r.state, frames: r.frames, issues: r.issues.length, unknown: r.unknown.length, hash: r.hash, ms: r.ms });
    });
  } else if (a.length === 3 && op === "check-export") return validateReview(read2(z), y, read2(x));
  else if (op === "--help") return usage + " | notes open|check|plan|render|choose (see notes --help) | " + boardUsage + " | impact base artist request.json new.json | revise|inspect base artist plan.json branch-folder | examine plan.json reference.mov export.mp4 new.json [observations.json] | crossing plan.json film.mp4 backing.mov masks.mov new.json | follow plan.json film.mp4 new.json | locate plan.json film.mp4 cue.wav [...cue.wav] new.json | totals rule.json data.csv new.json | tally plan.json data.csv film.mp4 backing.mov new.json | paper plan.json film.mp4 backing.mov masks.mov new.json | strokes plan.json export.mp4 transcript.json type.mov new.json | readback plan.json export.mp4 transcript.json new.json | target plan.json export.mp4 before.png after.png new.json | check-export plan.json export.mp4 report.json | challenge first.mp4 alternative.mp4 shot.json new-folder | reject comparison-folder reasons.json | decision comparison-folder export.mp4 choice.json new-folder | mute film.mp4 silent.mp4 | first film.mp4 silent.mp4 account.json new.json | remedy original first.json review.json trial.json | repair|revisit original trial.json branch result.json | compare pairs.json screening | choose screening answers.json new.json";
  else throw Error(usage + " | job-help");
  save4(out, record2);
  return record2.hash ?? "Saved local decision";
}
if (process.argv[1] && resolve13(process.argv[1]) === fileURLToPath4(import.meta.url)) {
  try {
    console.log(await main(process.argv.slice(2)));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
export {
  main
};
