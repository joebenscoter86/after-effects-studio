// Generated from plugin/studio/ by scripts/build.mjs. Edit the sources.

// ../studio/finish.mjs
import { readFile as readFile5, writeFile as writeFile4, lstat as lstat4, mkdir as mkdir3 } from "node:fs/promises";
import { createReadStream as createReadStream3 } from "node:fs";
import { createHash as createHash5 } from "node:crypto";
import { resolve as resolve8, dirname as dirname5 } from "node:path";
import { fileURLToPath as fileURLToPath5 } from "node:url";
import { execFile as execFile3 } from "node:child_process";
import { promisify as promisify3 } from "node:util";

// ../studio/spot.mjs
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { join as join2 } from "node:path";
import { tmpdir } from "node:os";
import { lstat as lstat2, readFile as readFile2, mkdtemp as mkdtemp2, rm as rm2 } from "node:fs/promises";
import { promisify as promisify2 } from "node:util";
import { execFile as execFile2 } from "node:child_process";

// ../studio/portrait.mjs
import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
import { pipeline } from "node:stream/promises";
import { chmod, link, lstat, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
var execute = promisify(execFile);
function refuse(message, exitCode = 2) {
  throw Object.assign(new Error(message), { exitCode });
}
var local = ["-v", "error", "-protocol_whitelist", "file", "-f", "mov"];
function format(video, region) {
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
  if (region !== void 0) {
    if (!/^\d+,\d+,\d+,\d+$/.test(region)) refuse("Expected --region x,y,width,height in source pixels.");
    const [x, y, width, height] = region.split(",").map(Number);
    if (!width || !height || x + width > w || y + height > h) refuse("The matte region must fit inside the source.");
    filters = ["crop=" + [width, height, x, y].join(":"), "pad=" + [w, h, x, y, "black"].join(":")];
  }
  return { w, h, frames, rate, filters };
}
async function probe(path) {
  const { stdout } = await execute("ffprobe", [
    ...local,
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
async function segment(input2, destination, binary, { w, h, rate, filters }) {
  const size = w + "x" + h;
  const jobs = [];
  function run5(command, args, label3, stdio) {
    const child = spawn(command, args, { stdio });
    jobs.push(child);
    let reason = "";
    child.stderr.on("data", (b) => {
      reason = (reason + b.toString()).slice(-600);
    });
    const done = new Promise((resolve9, reject) => {
      child.on("error", reject);
      child.on("close", (code) => code === 0 ? resolve9() : reject(new Error(label3 + " failed. " + reason)));
    });
    return { child, done };
  }
  try {
    const decode = run5("ffmpeg", [
      "-nostdin",
      ...local,
      "-noautorotate",
      "-i",
      input2,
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
    const vision = run5(binary, [String(w), String(h)], "Apple Vision", ["pipe", "pipe", "pipe"]);
    const encode = run5(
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
async function portrait(input2, output, region) {
  if (!/\.mov$/i.test(output)) refuse("Choose a new .mov for the matte.");
  if (await lstat(output).catch((e) => {
    if (e.code !== "ENOENT") throw e;
  })) refuse("Choose an unused matte path.", 3);
  if (process.platform !== "darwin") refuse("Automatic person mattes require macOS with Apple Vision.", 3);
  if (!(await lstat(input2)).isFile() || !/[.](mov|mp4)$/i.test(input2)) refuse("Choose a local MOV or MP4 file.");
  const dir2 = await mkdtemp(join(dirname(output), ".portrait-"));
  try {
    const spec = format(await probe(input2), region);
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
` : await readFile(new URL("./portrait.swift", import.meta.url), "utf8");
    const source = join(dir2, "portrait.swift"), binary = join(dir2, "portrait"), movie2 = join(dir2, "matte.mov");
    await writeFile(source, code, { mode: 384 });
    await execute("/usr/bin/swiftc", ["-O", source, "-o", binary], { timeout: 12e4 });
    await segment(input2, movie2, binary, spec);
    const seen = format(await probe(movie2));
    if (["w", "h", "frames", "rate"].some((k) => seen[k] !== spec[k])) refuse("Matte cadence or size differs from source. No output published.");
    await chmod(movie2, 384);
    await link(movie2, output);
  } catch (error) {
    if (error.code === "ENOENT") refuse("Apple Vision requires Swift, ffmpeg and ffprobe on this Mac.", 3);
    throw error;
  } finally {
    await rm(dir2, { recursive: true, force: true });
  }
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
  const bytes2 = pcm.length * 2;
  const wav = Buffer.alloc(44 + bytes2);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + bytes2, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(channels, 22);
  wav.writeUInt32LE(hz2, 24);
  wav.writeUInt32LE(hz2 * channels * 2, 28);
  wav.writeUInt16LE(channels * 2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(bytes2, 40);
  for (let i = 0; i < pcm.length; i++) wav.writeInt16LE(pcm[i], 44 + 2 * i);
  return wav;
}

// ../studio/spot.mjs
var run = promisify2(execFile2);
var hz = 48e3;
var need = (ok, reason) => {
  if (!ok) throw new TypeError(reason);
};
var sha = (data) => createHash("sha256").update(data).digest("hex");
var seal = (data) => ({ ...data, hash: sha(JSON.stringify(data)) });
function verify(value, kind) {
  const { hash: hash3, ...rest } = value ?? {};
  need(
    rest.schema === 1 && rest.kind === kind && sha(JSON.stringify(rest)) === hash3,
    "Changed or missing " + kind + ". Return to the original inputs."
  );
}
var print = (o) => JSON.stringify(o, null, 2) + "\n";
function phrases(words, format2, breaks = [], keepWithPrevious = []) {
  const { rate: [n, d], frames } = format2, fps2 = n / d;
  need(Array.isArray(breaks) && breaks.every((i, j) => Number.isInteger(i) && i > (breaks[j - 1] ?? 0) && i < words.length && words[i].f > words[i - 1].f), "Breaks need ordered, distinct word starts after word zero.");
  const hard = new Set(breaks), best = [], choice = [];
  need(Array.isArray(keepWithPrevious) && keepWithPrevious.every((i) => Number.isInteger(i) && i > 0 && i < words.length && !hard.has(i)), "Use word indices distinct from mandatory breaks.");
  const joined = new Set(keepWithPrevious);
  best[words.length] = 0;
  for (let i = words.length - 1; i >= 0; i--) {
    best[i] = Infinity;
    let text2 = "";
    for (let j = i; j < Math.min(i + 12, words.length); j++) {
      if (j > i && hard.has(j)) break;
      text2 += (j > i ? " " : "") + words[j].w;
      const next = words[j + 1], after = next?.f ?? frames, gap = after - (words[j].end ?? after);
      if (next && (after <= words[j].f || joined.has(j + 1))) continue;
      const end = gap > fps2 * 0.48 ? words[j].end + Math.round(fps2 * 0.18) : after;
      const duration = (end - words[i].f) / fps2;
      const length = [...text2].length;
      const cost = best[j + 1] + 2 + Math.max(0, length - 21) ** 2 * 0.32 + Math.max(0, j - i - 4) * 5 + Math.max(0, 0.68 - duration) ** 2 * 45 + Math.max(0, duration - 2) ** 2 * 4 + (j === i && duration < 0.72 ? 3 : 0) + (/[.!?…]["’”]?$/.test(text2) ? -1.8 : /[,;:]$/.test(text2) ? -1 : 0) + (/^(a|an|the|of|to|your|its|my|their|and|for|in|that)$/i.test(words[j].w) ? 2 : 0);
      if (cost < best[i]) {
        best[i] = cost;
        choice[i] = { span: [words[i].f, end], words: [i, j + 1], text: text2 };
      }
      if (gap > fps2 * 0.48 || /[.!?…]["’”]?$/.test(text2)) break;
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
  return captions.map(({ text: text2, span: [a, b] }, i) => [i + 1, time(a) + " --> " + time(b), text2, ""].join("\n")).join("\n");
}
function transcript(rows) {
  need(Array.isArray(rows), "Missing Whisper word segments.");
  const words = [];
  for (const row of rows) {
    const word = row?.text?.trim();
    if (!word) continue;
    const { from, to } = row.offsets ?? {};
    need(
      Number.isSafeInteger(from) && from >= 0 && Number.isSafeInteger(to) && to >= from,
      "Expected Whisper word offsets in milliseconds."
    );
    words.push({ word, start: from / 1e3, end: to / 1e3 });
  }
  need(words.length && words.length <= 3e3, "No usable local transcript. Supply checked word timings.");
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
async function transcribe(take, { model, language = "auto", terms }) {
  need(
    (await lstat2(model)).isFile() && /^[a-z]{2,3}$|^auto$/.test(language),
    "Choose a local whisper.cpp model and a language code or auto."
  );
  need(
    terms === void 0 || Array.isArray(terms) && terms.length > 0 && terms.length <= 32 && terms.every((s) => typeof s === "string" && s.trim() && s.length <= 64 && !/[\u0000-\u001f]/.test(s)),
    "Terms must be a short JSON list of spellings."
  );
  const dir2 = await mkdtemp2(join2(tmpdir(), "studio-voice-"));
  try {
    const wav = join2(dir2, "voice.wav");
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
    async function pass2(name2, prompt = []) {
      const dest = join2(dir2, name2);
      try {
        await run(
          "whisper-cli",
          ["-m", model, "-l", language, "-oj", "-of", dest, "-f", wav, "-ml", "1", "-sow", ...prompt],
          { timeout: 3e5, maxBuffer: 4e6 }
        );
        return transcript(JSON.parse(await readFile2(dest + ".json", "utf8")).transcription);
      } catch {
        throw new TypeError("Local transcription failed. Check whisper-cli, the model and language, or supply --words.");
      }
    }
    const first = await pass2("first");
    const draft = terms ? await pass2("hinted", ["--prompt", terms.join(", ") + "."]) : first;
    const changes = terms ? disagreements(first, draft) : [];
    return { draft, first, review: { method: "whisper-cli", language, passes: terms ? 2 : 1, changes, approved: false } };
  } finally {
    await rm2(dir2, { recursive: true, force: true });
  }
}
async function inspectTake(take) {
  need(/\.(mov|mp4)$/i.test(take) && (await lstat2(take)).isFile(), "Use a local MOV or MP4 take.");
  const local2 = ["-v", "error", "-protocol_whitelist", "file", "-f", "mov"];
  const probe4 = await run("ffprobe", [...local2, "-show_streams", "-of", "json", take], { timeout: 3e4 });
  const streams = JSON.parse(probe4.stdout).streams;
  const video = streams.filter((s) => s.codec_type === "video"), audio = streams.filter((s) => s.codec_type === "audio");
  need(
    video.length === 1 && audio.length === 1 && [1, 2].includes(audio[0].channels) && [video[0], audio[0]].every((s) => Number(s.start_time) === 0),
    "Use a single picture and one mono or stereo dialogue stream, both starting at zero."
  );
  const spec = format(video[0]), hash3 = createHash("sha256");
  const [n, d] = spec.rate.split("/").map(Number);
  need(spec.frames * d <= 170 * n && n / d <= 99, "Use a short constant-rate take up to 170 seconds.");
  const times = await run("ffprobe", [
    ...local2,
    "-select_streams",
    "v:0",
    "-show_entries",
    "packet=pts_time",
    "-of",
    "json",
    take
  ], { timeout: 6e4, maxBuffer: 4e6 });
  const stamps = JSON.parse(times.stdout).packets.map((p) => Number(p.pts_time)).sort((a, b) => a - b);
  need(
    stamps.length === spec.frames && stamps.every((v, i) => Math.abs(v * n / d - i) < 0.05),
    "Irregular video timestamps. Conform the take and word timings first."
  );
  for await (const chunk of createReadStream(take)) hash3.update(chunk);
  const { stdout: pcm } = await run("ffmpeg", [
    "-nostdin",
    "-xerror",
    ...local2,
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
  return { spec, source: hash3.digest("hex"), channels: audio[0].channels, pcm };
}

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
    const { offsetFrames = 0, gainDb = 0, muted: muted2 = false } = edit;
    if (plan.contacts && offsetFrames < 0) throw new TypeError("Contact sounds cannot precede the collision.");
    if (!Number.isSafeInteger(offsetFrames) || !Number.isFinite(gainDb) || gainDb < -90 || gainDb > 12 || typeof muted2 !== "boolean") {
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
      muted: muted2,
      contacts
    });
  }
  for (const id5 of Object.keys(edits2)) {
    if (!result.some((cue) => cue.id === id5)) throw new TypeError("Unknown sound cue " + id5 + ".");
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
    const body2 = 0.82 * Math.sin(tau * (113 * t + 0.79 * (1 - Math.exp(-93 * t)))) * Math.exp(-24 * t);
    const grain = 0.51 * Math.sin(tau * 288 * t + 0.8) * Math.exp(-31 * t) + 0.47 * Math.sin(tau * 473 * t) * Math.exp(-51 * t) + 0.29 * Math.sin(tau * 914 * t + 1.7) * Math.exp(-66 * t) + 0.15 * Math.sin(tau * 2146 * t) * Math.exp(-107 * t);
    buffer[i] = strike + body2 + grain;
  }
}
function paper(buffer, hz2, rng, feed) {
  const edge2 = band(hz2, 1450, 9300);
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
    buffer[i] = snap + edge2(rng() * 2 - 1) * flick + brush(rng() * 2 - 1) * slip;
  }
}
function foley(cue, index, hz2) {
  const heavy = cue.material === "wood";
  const feed = cue.verb === "feed";
  const rng = random(cue.id + "/" + index);
  const source = new Float32Array(Math.round(hz2 * (heavy ? 0.34 : 0.213)));
  if (cue.material === "metal") {
    for (let i = 0; i < source.length; i++) {
      const t = i / hz2;
      source[i] = (rng() - 0.5) * Math.exp(-410 * t) + Math.sin(tau * 479 * t + 0.1) * Math.exp(-32 * t) + 0.57 * Math.sin(tau * 1527 * t + 0.3) * Math.exp(-24 * t);
    }
  } else if (heavy) wood(source, hz2, rng);
  else paper(source, hz2, rng, feed);
  const target = heavy ? 0.45 : (feed ? 0.097 : 0.15) * (0.83 + 0.23 * rng());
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
var digest = (bytes2) => createHash2("sha256").update(bytes2).digest("hex");
function verifyPeak(track, name2) {
  let peak = 0;
  for (const value of track) {
    if (value < -32768 || value > 32767) {
      throw new TypeError(name2 + " would clip. Lower the cue gain or supply a quieter dialogue track.");
    }
    peak = Math.max(peak, Math.abs(value));
  }
  return peak / 32768;
}
function sound(plan, { dialogue, edits: edits2, mute = false } = {}) {
  if (typeof mute !== "boolean") throw new TypeError("Expected a boolean master mute.");
  const schedule = cues(plan, edits2);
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
    const clip2 = new Int32Array(last.sample + last.samples - cue.sample);
    if (!mute && !cue.muted) {
      for (const [index, contact] of cue.contacts.entries()) {
        const start = contact.sample - cue.sample;
        for (let i = 0; i < contact.samples; i++) clip2[start + i] += waves[index][i];
      }
    }
    for (let i = 0; i < clip2.length; i++) track[cue.sample + i] += clip2[i];
    const name2 = "cue-" + String(position + 1).padStart(2, "0");
    Object.assign(cue, save7(name2, expand(clip2)), { samples: clip2.length });
  }
  const mix2 = new Int32Array(samples * channels);
  function save7(name2, pcm) {
    const peak = verifyPeak(pcm, name2);
    const file = name2 + ".wav";
    files[file] = writePcm16(pcm, audioHz, channels);
    return { file, peak, sha256: digest(files[file]) };
  }
  if (input2 && !mute) {
    for (let i = 0; i < mix2.length; i++) mix2[i] = input2.pcm.readInt16LE(i * 2);
  }
  stems.dialogue = save7("dialogue", mix2);
  for (const [name2, mono] of Object.entries(tracks)) {
    const stem = expand(mono);
    stems[name2] = save7(name2, stem);
    for (let i = 0; i < mix2.length; i++) mix2[i] += stem[i];
  }
  const master2 = save7("mix", mix2);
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
    master: master2,
    markers,
    syncEvents
  };
  return { manifest, files };
}

// ../studio/direct.mjs
import { createHash as createHash3 } from "node:crypto";
function requireValue(ok, reason) {
  if (!ok) throw new TypeError(reason);
}
var digest2 = (value) => createHash3("sha256").update(JSON.stringify(value)).digest("hex");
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
function fields(input2, keys2, label3) {
  requireValue(input2 && typeof input2 === "object" && !Array.isArray(input2), "Expected " + label3);
  for (const key of Object.keys(input2)) requireValue(keys2.includes(key), label3 + " has an unsupported field " + key);
}
function direct(input2) {
  fields(input2, ["schema", "format", "intent", "cues", "beats", "mix", "maxCuts"], "reel");
  const { schema, format: format2, cues: cues2, beats, maxCuts, mix: mix2 = false } = input2;
  fields(format2, ["width", "height", "rate", "frames"], "format");
  const { width, height, rate, frames } = format2;
  requireValue(schema === 1 && integer(width, 4, 3e4) && integer(height, 4, 3e4) && Array.isArray(rate) && rate.length === 2 && rate.every((n) => integer(n, 1, 1e6)) && rate[0] / rate[1] >= 1 && rate[0] / rate[1] <= 99 && integer(frames, 1, 10800 * rate[0] / rate[1]), "Invalid reel format");
  requireValue(typeof mix2 === "boolean", "mix must be true or false");
  requireValue(
    Array.isArray(cues2) && cues2.length && Array.isArray(beats) && beats.length && beats.length <= 250,
    "Supply timed cues and 1 to 250 beats"
  );
  requireValue(maxCuts === void 0 || integer(maxCuts, beats.length - 1, 249), "Edit exceeds the brief\u2019s cut limit");
  const times = /* @__PURE__ */ new Map(), ids = /* @__PURE__ */ new Set(), places = /* @__PURE__ */ new Map();
  let last = -1;
  for (const cue of cues2) {
    fields(cue, ["id", "frame"], "cue");
    const id5 = name(cue.id, "cue");
    requireValue(!times.has(id5) && integer(cue.frame, last + 1, frames - 1), "Duplicate or out-of-order cue " + id5);
    times.set(id5, cue.frame);
    last = cue.frame;
  }
  const shots = beats.map((b, i) => {
    fields(b, ["id", "cue", "lead", "hold", "mode", "subject", "action", "join", "behind", "place", "camera", "change"], "beat " + i);
    const id5 = name(b.id, "beat " + i), hit = times.get(b.cue);
    requireValue(!ids.has(id5) && hit !== void 0, id5 + " needs a unique ID and known cue");
    ids.add(id5);
    requireValue(integer(b.lead, 0, hit) && integer(b.hold, 1, frames), id5 + " needs lead and hold in frames");
    const start = hit - b.lead, mode = b.mode;
    requireValue(i || start === 0, "First shot must cover frame zero");
    requireValue(["studio", "split", "world", "picture"].includes(mode), id5 + " has an unsupported mode");
    requireValue(
      b.behind === void 0 || typeof b.behind === "boolean" && ["studio", "split"].includes(mode),
      id5 + " needs a speaker bed for foreground overlap"
    );
    const shot = {
      id: id5,
      mode,
      subject: name(b.subject, id5 + " subject"),
      action: copy(b.action, id5 + " action"),
      cue: b.cue,
      start,
      hit,
      read: [hit, hit + b.hold],
      behind: b.behind === true
    };
    if (mode === "world") {
      shot.place = name(b.place, id5 + " place");
      shot.camera = copy(b.camera, id5 + " camera");
      if (places.has(b.place)) {
        shot.returnTo = places.get(b.place);
        shot.change = copy(b.change, id5 + " return to " + b.place);
      } else requireValue(b.change === void 0, id5 + " has no earlier visit to " + b.place);
      places.set(b.place, id5);
    } else requireValue(b.place === void 0 && b.camera === void 0 && b.change === void 0, id5 + " has no world");
    return shot;
  });
  const layers = [], bridges = [], markers = /* @__PURE__ */ new Map(), checks = /* @__PURE__ */ new Set([0, frames - 1]);
  function mark(frame, text2) {
    if (!markers.has(frame)) markers.set(frame, []);
    markers.get(frame).push(text2);
    checks.add(frame);
  }
  function add2(source, start, end, offset = 0, mate = null) {
    layers.push({ source, start, end, offset, mate });
  }
  for (const [i, shot] of shots.entries()) {
    const { id: id5, start, mode, hit, read: read2 } = shot, previous = shots[i - 1], join8 = beats[i].join;
    const end = shot.end = shots[i + 1]?.start ?? frames;
    requireValue(read2[1] <= end, id5 + " loses its read hold before the next shot");
    if (!i) requireValue(join8 === void 0, "The opening has no incoming join");
    else {
      checks.add(start - 1);
      if (join8?.cut !== void 0) {
        fields(join8, ["cut"], id5 + " join");
        shot.cut = copy(join8.cut, id5 + " cut reason");
      } else {
        fields(join8, ["via", "pre", "post", "move"], id5 + " join");
        requireValue(join8.via === previous.subject, id5 + " must carry the outgoing subject " + previous.subject + " or motivate a cut");
        requireValue(
          integer(join8.pre, 1, start - previous.read[1]) && integer(join8.post, 1, hit - start),
          id5 + " bridge must cross the cut without covering either read hold"
        );
        const a = start - join8.pre, b = start + join8.post, move = copy(join8.move, id5 + " crossing");
        bridges.push({ source: "bridge-" + id5, via: join8.via, from: previous.id, to: id5, start: a, cut: start, end: b, move });
        mark(a, move);
        checks.add(b - 1);
      }
    }
    mark(start, id5 + " / " + mode);
    mark(hit, shot.action);
    checks.add(Math.floor((hit + read2[1] - 1) / 2));
    checks.add(read2[1] - 1);
    if (mode === "studio" || mode === "split") add2(mode, start, end, start);
    add2("art-" + id5, start, end);
    if (shot.behind) {
      add2(mode + "-matte", start, end, start);
      add2(mode, start, end, start, layers.length - 1);
    }
  }
  for (const b of bridges) add2(b.source, b.start, b.end);
  if (mix2) add2("mix", 0, frames);
  const needs = /* @__PURE__ */ new Map();
  for (const { source, start, end, offset } of layers)
    needs.set(source, Math.max(needs.get(source) ?? 0, offset + end - start));
  const result = {
    kind: "reel",
    schema: 1,
    inputHash: digest2(input2),
    intent: copy(input2.intent, "Viewer takeaway"),
    format: format2,
    shots,
    bridges,
    layers,
    sources: Array.from(needs, ([id5, minFrames]) => ({ id: id5, minFrames })),
    markers: Array.from(markers, ([frame, notes]) => ({ frame, notes })).sort((a, b) => a.frame - b.frame),
    inspect: [...checks].sort((a, b) => a - b)
  };
  return { ...result, hash: digest2(result) };
}

// ../studio/director.mjs
var need2 = (ok, msg) => {
  if (!ok) throw new TypeError(msg);
};
var list = (a, min, max) => Array.isArray(a) && a.length >= min && a.length <= max;
var label = (x) => typeof x === "string" && x.trim() && x.length <= 500 && !/[\u0000-\u001f]/.test(x);
var ink = (x) => typeof x === "string" && /^#[\da-f]{6}$/i.test(x);
var id = (x) => typeof x === "string" && /^[a-z][a-z0-9-]{0,39}$/.test(x) && x !== "constructor";
var bounded = (x) => Number.isFinite(x) && Math.abs(x) <= 1e5;
var integer2 = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
var hash = (x) => sha(JSON.stringify(x));
function clock(score, t, end = false) {
  const token3 = typeof t === "string" && /^w(\d+)([+-]\d+)?$/.exec(t);
  const f = token3 ? score.words[+token3[1]]?.f + Number(token3[2] ?? 0) : t;
  need2(integer2(f, 0, score.format.frames - (end ? 0 : 1)), "Invalid frame or word anchor " + t);
  return f;
}
function artwork(parts) {
  need2(list(parts, 1, 200), "Use filled or stroked vector parts.");
  for (const part of parts) {
    need2(
      list(part, 3, 3) && ink(part[0]) && bounded(part[1]) && part[1] >= 0 && list(part[2], 1, 1e3),
      "Each part needs a hex colour, stroke width and shapes."
    );
    for (const op of part[2]) {
      need2(
        Array.isArray(op) && (op[0] === "p" && op.length === 2 && list(op[1], 2, 2e3) && op[1].every((v) => list(v, 2, 2) && v.every(bounded)) || ["r", "e"].includes(op[0]) && op.length === 5 && op.slice(1).every(bounded) && op[3] > 0 && op[4] > 0),
        "Expected a rectangle, ellipse or point path."
      );
    }
  }
  return parts;
}
function motion(poses, score, span, linear) {
  need2(list(poses, 1, 1e3), "Each layer needs at least one pose.");
  const tracks = { position: [], scale: [], rotation: [], opacity: [] };
  let prev;
  for (const pose2 of poses) {
    need2(list(pose2, 3, 7) && pose2.slice(1).every(bounded), "Pose needs frame, x, y and optional scale, angle, opacity and height.");
    const [time, x, y, s = 100, r = 0, a = 100, sy = s] = pose2;
    const f = clock(score, time, true), v = [x, y, s, sy, r, a];
    need2(
      f >= span[0] && f <= span[1] && (!prev || f > prev.f) && a >= 0 && a <= 100,
      "Order distinct poses inside the layer span. Opacity is 0 to 100."
    );
    const steps = !prev || linear ? 1 : Math.min(12, f - prev.f);
    for (let j = 1; j <= steps; j++) {
      const k = prev ? prev.f + Math.round((f - prev.f) * j / steps) : f;
      const u = prev ? (k - prev.f) / (f - prev.f) : 1, t = u * u * (3 - 2 * u);
      const [X2, Y2, S, H, R, A] = j === steps ? v : v.map((z, i) => Math.round((prev.v[i] + (z - prev.v[i]) * t) * 1e4) / 1e4);
      tracks.position.push([k, X2, Y2]);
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
function makeLayer(d, score, art, media2 = false) {
  const { width: w, frames } = score.format;
  need2(id(d?.id), "Expected an artwork ID.");
  const span = d.span === void 0 ? [0, frames] : d.span;
  need2(list(span, 2, 2), "Expected a two-frame range for " + d.id);
  const range3 = [clock(score, span[0]), clock(score, span[1], true)];
  need2(range3[0] < range3[1], "Empty layer " + d.id);
  const layer = { id: d.id, name: d.id, span: range3, ...motion(d.poses, score, range3, d.linear === true) };
  if (media2) return layer;
  if (d.text !== void 0) {
    const { size, color, font, face, maxWidth = w * 0.84 } = d;
    need2(!d.parts && label(d.text) && bounded(size) && size >= 1 && ink(color) && label(font) && label(face) && bounded(maxWidth) && maxWidth > 0, "Text needs copy, size, colour, font, face and optional maxWidth.");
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
  const add2 = (d) => {
    need2(!seen.has(d?.id), "Expected a distinct artwork ID.");
    const layer = makeLayer(d, score, art);
    seen.add(d.id);
    layers.push(layer);
  };
  need2(ink(idea.background) && list(idea.layers, 1, 1200), "Supply a background and original animation layers.");
  add2({ id: "ground", parts: [[idea.background, 0, [["r", 0, 0, w, h]]]], poses: [[0, 0, 0]] });
  for (const layer of idea.layers) add2(layer);
  const action = layers.slice(1);
  for (const shot of cut.shots) {
    need2(
      action.some((l) => l.span[0] <= shot.hit && l.span[1] >= shot.read[1]),
      "Sketch the read in " + shot.id + ". No artwork covers it."
    );
  }
  need2(
    action.some((l) => ["position", "scale", "rotation", "opacity"].some((k) => l[k].length > 1)),
    "Each treatment needs actual motion."
  );
  const signature = hash(action.map((l) => [
    l.span,
    l.position,
    l.scale,
    l.rotation,
    l.opacity,
    l.art ? art[l.id].map(([, width, ops]) => [width, ops]) : l.text
  ]));
  if (idea.captions) {
    const { font, face, color, size = side * 0.054, y = h * 0.83 } = idea.captions;
    for (const [i, { text: text2, span: [a, b] }] of captions.entries()) {
      const land = Math.min(Math.round(0.12 * score.format.rate[0] / score.format.rate[1]), Math.floor((b - a) / 4));
      const poses = land > 1 ? [[a, w / 2, y + size * 0.2, 98, 0, 55, 90], [a + land, w / 2, y]] : [[a, w / 2, y]];
      add2({ id: "caption-" + i, text: text2, span: [a, b], poses, font, face, color, size, maxWidth: w * 0.82 });
    }
  }
  const markers = cut.markers.map((m) => ({ f: m.frame, label: m.notes.join(" / ") }));
  const graph = seal({
    kind: "animatic",
    schema: 1,
    revision: 1,
    root: "Sketch " + idea.id + " " + hash([score.hash, idea]).slice(0, 10),
    planHash: cut.hash,
    sceneHash: score.hash,
    format: { ...score.format, audioHz: 48e3 },
    layers,
    art,
    markers,
    landmarks: [],
    warnings: ["Timing sketch. Verify the art, font metrics and final plates separately."]
  });
  need2(Buffer.byteLength(print(graph)) < 4e6, "Sketch exceeds the native 4 MB limit. Simplify the motion.");
  return { graph, signature };
}
function treatment(score, t, maxCuts) {
  need2(
    id(t?.id) && [t.title, t.premise, t.risk, t.payoff].every(label) && list(t.beats, 1, 250),
    "Name each idea, premise, risk, payoff and beats."
  );
  const cues2 = [], events = [], hits = [], edits2 = {};
  const beats = t.beats.map((b) => {
    const { at, start, sound: cue, ...beat } = b;
    const frame = clock(score, at);
    cues2.push({ id: b.id, frame });
    if (cue) {
      need2(
        ["wood", "paper", "metal"].includes(cue.material) && Number.isFinite(cue.gainDb),
        "Choose a material and gainDb for a contact."
      );
      events.push({ id: b.id, hit: frame, span: [frame, frame + 1] });
      hits.push({ id: b.id, object: b.subject, verb: "contact", cue: cue.material, f: frame, sample: Math.round(frame * score.format.rate[1] * 48e3 / score.format.rate[0]) });
      edits2[b.id] = { gainDb: cue.gainDb };
    }
    return { ...beat, cue: b.id, lead: frame - clock(score, start) };
  });
  const reel = { schema: 1, intent: t.intent, format: score.format, mix: true, maxCuts, cues: cues2, beats };
  const cut = direct(reel);
  const captions = phrases(score.words, score.format, t.breaks, t.keepWithPrevious);
  const { graph, signature } = picture(score, t, cut, captions);
  const audio = { scene: { format: graph.format, id: t.id, events, revision: 1 }, hash: cut.hash, hits, contacts: [] };
  return { graph, signature, reel, cut, captions, audio, edits: edits2 };
}
function compileIdeas(score, ideas) {
  verify(score, "spot");
  need2(ideas?.schema === 1 && ideas.spot === score.hash, "These directions belong to another take or brief.");
  const { treatments, recommend, why, maxCuts, opening } = ideas;
  need2(list(treatments, 3, 3) && new Set(treatments.map((t) => t?.id)).size === 3 && treatments.some((t) => t?.id === recommend) && label(why), "Give three distinct directions, one recommendation and the reason.");
  need2(integer2(opening, 1, score.format.frames), "Choose an opening length in frames.");
  const builds = treatments.map((t) => treatment(score, t, maxCuts));
  need2(new Set(builds.map((b) => b.signature)).size === 3, "A recolour is not a new action. Change the storyboard.");
  return builds;
}

// ../studio/editorial.mjs
import { createReadStream as createReadStream2, constants } from "node:fs";
import { copyFile, lstat as lstat3, mkdir, readFile as readFile3, writeFile as writeFile2 } from "node:fs/promises";
import { createHash as createHash4 } from "node:crypto";
import { resolve } from "node:path";

// ../studio/editorial-page.mjs
function editorialPage(review, decision, other, taste) {
  const data = JSON.stringify([{ review, decision, taste }, ...other ? [other] : []]).replaceAll("<", "\\u003c");
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self' file:">
<title>Comp Room \xB7 Editorial director</title>
<style>
*{box-sizing:border-box}
:root{--ink:#222325;--rule:#cecac1;--red:#aa381e;--green:#166449;--paper:#f6f4ed}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.43 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
main{max-width:1280px;margin:auto;padding:0 clamp(18px,4vw,62px) 36px}
header,footer,.row,.tools,nav,section{display:flex;align-items:center;gap:12px}
header,footer{justify-content:space-between;border-bottom:1px solid var(--ink);padding:19px 0;margin-bottom:24px}
header strong{font-size:21px;letter-spacing:-1px}header strong:before{content:"";display:inline-block;background:linear-gradient(90deg,var(--red) 47%,transparent 47% 54%,var(--ink) 54%);width:23px;height:17px;margin-right:9px;transform:skew(-14deg)}
footer{border:0;border-top:1px solid var(--rule);margin:28px 0 0;font-size:13px;color:#61605b}
small,.label,.status,#time,nav button{font:600 11px/1.45 ui-monospace,Menlo,monospace;text-transform:uppercase;letter-spacing:1.1px}
#desk{display:grid;grid-template-columns:minmax(285px, min(39%,43vh)) 1fr;gap:clamp(26px,5vw,68px);align-items:start}
aside{position:sticky;top:12px;background:#1d1c1b;border-radius:7px;color:white;overflow:hidden;box-shadow:0 9px 28px #1e10111a}
video{display:block;width:100%;aspect-ratio:9/16;background:#100d0f;max-height:72vh;object-fit:contain}
#time{font-size:11px;letter-spacing:.3px;text-align:center;flex:1;color:#f2dbab}
button,summary{font:inherit;cursor:pointer}button{border:1px solid var(--rule);border-radius:5px;background:none;padding:8px 14px;color:inherit;font-size:14px;font-weight:560}
button:hover{background:#8481771c}button:focus-visible,summary:focus-visible{outline:3px solid #ce8735;outline-offset:2px}
button[aria-pressed=true],.primary{background:var(--ink);border-color:var(--ink);color:white}
.primary:hover{background:#404144}
.tools{padding:7px;gap:4px}.tools button{border:0;padding:5px 9px;font-size:17px}
section{justify-content:space-between;flex-wrap:wrap}
article{min-width:0;overflow-wrap:anywhere}
#versions{display:flex;gap:4px}
nav{gap:5px;padding:18px 0 24px}nav button{flex:1;padding:7px 0;letter-spacing:0;font-size:12px;min-width:26px}nav{flex-wrap:wrap}
nav button.flag{color:var(--red);border-color:var(--red)}nav button.flag[aria-pressed=true]{background:var(--red);color:white}
h1{font:400 clamp(25px,2.65vw,39px)/1.13 Georgia,serif;letter-spacing:-.7px;margin:10px 0 18px}
.status{border-radius:4px;padding:5px 8px;background:#e6e2da}
.mark{color:var(--red);background:#fae4da}
.good{color:var(--green);background:#dfebe2}
.row{gap:8px;flex-wrap:wrap}
#channels{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:22px 0 12px}
#channels div{padding:10px 11px;border-radius:5px}#channels small{letter-spacing:.55px}
#channels b{display:block;font-size:15px}
#finding{font-size:17px;margin:14px 0}
#action{border-left:3px solid var(--red);padding:5px 16px;margin:15px 0}
details{border-top:1px solid var(--rule);margin:0;padding:12px 0}
summary{font-weight:600;font-size:15px}
p{margin:8px 0;white-space:pre-line}
details p{font-size:15px}details small{display:block;margin:13px 0 3px;color:#655d50}
#proof{margin-top:20px}#err{color:var(--red)}[hidden]{display:none!important}
#profile nav button{text-transform:capitalize;flex:1 0 auto;font:560 14px -apple-system,BlinkMacSystemFont,sans-serif;padding:9px}
#profile h1{font-size:clamp(23px,2.1vw,32px)}
#profile label{display:block;margin:20px 0 8px}textarea{display:block;width:100%;border:1px solid var(--rule);background:#fffdf9;color:var(--ink);border-radius:5px;font:inherit;padding:11px;margin:7px 0;resize:vertical}
@media(max-width:740px){
#desk{grid-template-columns:1fr;gap:18px}aside{position:static;width:min(100%,26vh);margin:auto}
video{max-height:43vh}.tools{gap:0;padding:5px}.tools button{padding:4px 6px}#time{font-size:9px}
nav{padding:12px 0}header{padding:12px 0;margin-bottom:14px}header .label{font-size:10px}
#channels{grid-template-columns:repeat(2,1fr)}footer{align-items:start;flex-direction:column}
button{padding:8px 10px}.row{gap:5px}}
</style>
<main>
<header><strong>Comp Room</strong><span class="label">Editorial director</span></header>
<div id="desk">
<aside><video controls playsinline preload="auto" aria-label="Reviewed film"></video>
<div class="tools"><button id="back" aria-label="Previous frame">\u2190</button><span id="time"></span><button id="next" aria-label="Next frame">\u2192</button></div></aside>
<article>
<section><div id="versions"></div><div class="status" id="status"></div></section>
<p role="alert" id="err"></p>
<div id="profile" hidden></div>
<div id="story">
<nav aria-label="Story passages"></nav>
<section><small id="where"></small><small id="state"></small></section>
<h1></h1>
<div class="row"><button class="primary" id="play">Play passage</button><button id="voice">Original voice</button><button id="still">Evidence frame</button></div>
<audio preload="auto" src="voice.wav"></audio>
<div id="channels"></div>
<p id="finding"></p><p id="action"></p>
<div id="proof"></div>
</div>
</article></div>
<footer><span>Review evidence only \xB7 Creator approval stays separate</span><span>Local screening &nbsp; / &nbsp; <span id="format"></span></span></footer>
</main>
<script>
const cuts=${data};
(${screen.toString()})(cuts)
</script></html>`;
}
function screen(cuts) {
  const $ = (s) => document.querySelector(s);
  const el = (tag, value, cls = "") => {
    const e = document.createElement(tag);
    e.textContent = value;
    e.className = cls;
    return e;
  };
  const { rate: [n, d], frames } = cuts[0].review.reading.format, rate = n / d;
  const video = $("video"), audio = $("audio"), pair = cuts.length === 2;
  const taste = cuts[0].taste, notes = /* @__PURE__ */ new Map();
  let personal = !!taste, area = 0;
  const stamp2 = (f) => (f / rate).toFixed(2) + "s";
  const pad = (i) => String(i).padStart(2, "0");
  const labels = { consistent: "Consistent", revise: "Revision needed", "verify-source": "Verify source", clarify: "Clarify" };
  const tone = (s) => s === "consistent" ? "good" : s ? "mark" : "";
  const first = cuts[0].decision?.notes.findIndex((o) => o.status !== "consistent");
  let index = first >= 0 ? first : 0, version = 0, end = null;
  const current = () => cuts[version].review.passages[index];
  const evidence = () => cuts[version].decision?.notes[index]?.frame ?? Math.floor((current().span[0] + current().span[1]) / 2);
  const pause = () => {
    video.pause();
    audio.pause();
    end = null;
    $("#voice").textContent = "Original voice";
    $("#play").textContent = "Play passage";
  };
  function seek(f) {
    pause();
    video.currentTime = (Math.max(0, Math.min(frames - 1, f)) + 0.1) / rate;
  }
  function details(title2, items) {
    const group = el("details", "");
    group.append(el("summary", title2));
    for (const [key, value] of items) group.append(el("small", key), el("p", value));
    $("#proof").append(group);
  }
  function personalView() {
    const root = $("#profile"), example = taste.examples[area];
    const tabs = el("nav", "");
    tabs.setAttribute("aria-label", "Taste preferences");
    taste.examples.forEach((p, i) => {
      const b = el("button", p.area);
      b.setAttribute("aria-pressed", String(i === area));
      b.onclick = () => {
        area = i;
        draw2();
        seek(p.frame);
      };
      tabs.append(b);
    });
    const sample2 = el("button", "Play around frame " + example.frame, "primary");
    const still = el("button", "Show frame");
    still.onclick = () => seek(example.frame);
    sample2.onclick = async () => {
      if (!video.paused) {
        pause();
        return;
      }
      seek(example.frame - Math.round(2 * rate));
      end = Math.min(frames / rate, example.frame / rate + 3);
      try {
        await video.play();
      } catch {
        pause();
        sample2.textContent = "Check local media";
      }
    };
    const row = el("div", "", "row");
    row.append(sample2, still);
    const label3 = el("label", "Notes on this choice");
    const input2 = el("textarea", "");
    input2.rows = 2;
    input2.maxLength = 800;
    input2.placeholder = "What would you keep or change?";
    input2.value = notes.get(area) || "";
    label3.append(input2);
    const save7 = el("button", "Save notes");
    const help = el("p", "Notes stay on this page until saved. The profile stays unchanged.");
    save7.disabled = !notes.size;
    input2.oninput = () => {
      if (input2.value.trim()) notes.set(area, input2.value);
      else notes.delete(area);
      save7.disabled = !notes.size;
    };
    save7.onclick = () => {
      const data = { schema: 1, kind: "taste-notes", review: taste.hash, film: taste.film, notes: [...notes].map(([i, text2]) => {
        const { area: area2, frame } = taste.examples[i];
        return { area: area2, frame, text: text2 };
      }) };
      const a = el("a", "");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
      a.download = "taste-notes-" + taste.film.slice(0, 12) + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
    };
    const rationale = el("details", "");
    rationale.append(el("summary", "Why this direction"), el("p", taste.why), el("p", taste.protect));
    root.replaceChildren(
      tabs,
      el("small", example.basis + " \xB7 " + example.choice),
      el("h1", example.direction),
      row,
      el("p", example.why),
      el("small", "In the film"),
      el("p", example.seen),
      rationale,
      label3,
      save7,
      help
    );
  }
  function draw2() {
    const { review: r, decision: result } = cuts[version];
    const p = current(), o = result?.notes[index], viewer = r.reading.account;
    const held = result?.next === "hold-for-review";
    $("#status").textContent = !result ? "Awaiting review" : held ? "Hold for review" : "Ready for creator review";
    $("#status").className = "status " + (!result ? "" : held ? "mark" : "good");
    $("#versions").replaceChildren();
    $("#profile").hidden = !personal;
    $("#story").hidden = personal;
    if (taste) for (const [i, name2] of ["Personal direction", "Story review"].entries()) {
      const b = el("button", name2);
      b.setAttribute("aria-pressed", String(personal === (i === 0)));
      b.onclick = () => {
        if (personal === (i === 0)) return;
        personal = i === 0;
        draw2();
        seek(personal ? taste.examples[area].frame : evidence());
      };
      $("#versions").append(b);
    }
    else if (pair) for (const [i, name2] of ["First cut", "Revision"].entries()) {
      const b = el("button", name2);
      b.setAttribute("aria-pressed", String(i === version));
      b.onclick = () => {
        if (version !== i) {
          const f = Math.floor(video.currentTime * rate);
          version = i;
          load(f);
        }
      };
      $("#versions").append(b);
    }
    else $("#versions").append(el("small", "Film review"));
    if (personal) {
      personalView();
      return;
    }
    $("#story nav").replaceChildren();
    for (const [i, q] of r.passages.entries()) {
      const flag = result && result.notes[i].status !== "consistent";
      const b = el("button", pad(i + 1) + (flag ? " !" : ""), flag ? "flag" : "");
      b.title = q.point;
      b.setAttribute("aria-label", q.point + (flag ? " \xB7 review needed" : ""));
      b.setAttribute("aria-pressed", String(i === index));
      b.onclick = () => {
        index = i;
        draw2();
        seek(evidence());
      };
      $("#story nav").append(b);
    }
    $("#where").textContent = pad(index + 1) + "  /  " + stamp2(p.span[0]) + " \u2013 " + stamp2(p.span[1]);
    $("#state").textContent = labels[o?.status] || "Check this passage";
    $("#state").className = "status " + tone(o?.status);
    $("#story h1").textContent = p.point;
    $("#channels").replaceChildren();
    if (o) for (const [k, title2] of [["voice", "Voice"], ["caption", "Caption"], ["graphic", "Graphic"], ["silent", "Muted read"]]) {
      const v = o[k], box = el("div", "", v === "supports" ? "good" : v === "neutral" ? "" : "mark");
      box.append(el("small", title2), el("b", v[0].toUpperCase() + v.slice(1)));
      $("#channels").append(box);
    }
    $("#finding").textContent = o?.observation || p.evidence;
    $("#action").hidden = !o?.action;
    $("#action").textContent = o?.action || "";
    $("#still").textContent = "Frame " + evidence();
    $("#proof").replaceChildren();
    details("Recording and captions", [
      ["Source \xB7 " + p.basis, p.evidence],
      ["Subtitle file", p.cues.map((c) => c.text).join(" ") || "No cue here."],
      ["Review prompts", p.leads.join(" \xB7 ") || "Review the full passage."],
      ["Machine transcript \u2192 subtitle \xB7 clues only", p.disputed.map((c) => (c.first || "\u2205") + " \u2192 " + (c.draft || "\u2205")).join("   /   ") || (r.transcription === "none" ? "No speech recognition run." : "No differences flagged here.")]
    ]);
    const cues2 = el("div", "", "row");
    for (const cue of p.cues) {
      const f = Math.floor((cue.span[0] + cue.span[1]) / 2);
      const b = el("button", stamp2(cue.span[0]) + " \xB7 " + cue.text);
      b.onclick = () => seek(Math.max(p.span[0], Math.min(p.span[1] - 1, f)));
      cues2.append(b);
    }
    $("#proof details").append(cues2);
    if (pair) details("Compare the muted readings", cuts.map(({ review }, i) => [i ? "Revision" : "First cut", review.reading.account.silent]));
    details("First viewing", [
      ["Without sound", viewer.silent],
      ["Heard", viewer.heard],
      ["Takeaway", viewer.takeaway],
      ["Uncertainty", viewer.uncertainty],
      ["Method \xB7 " + viewer.viewer, viewer.method]
    ]);
    details("What the speaker meant", [["Thesis", r.intent.account.thesis], ["Listening method", r.intent.account.method]]);
  }
  function load(f) {
    pause();
    draw2();
    video.onloadedmetadata = () => seek(f);
    video.src = version ? "revision.mp4" : "film.mp4";
  }
  async function play(player) {
    const active = !player.paused;
    pause();
    if (active) return;
    const [a, b] = current().span;
    player.currentTime = a / rate;
    end = b / rate;
    try {
      await player.play();
      $(player === video ? "#play" : "#voice").textContent = "Pause";
    } catch {
      $("#err").textContent = "Playback failed. Check the local media files.";
      pause();
    }
  }
  function tick() {
    if (end !== null) {
      if (!video.paused && video.currentTime >= end) seek(Math.round(end * rate) - 1);
      else if (!audio.paused && audio.currentTime >= end) pause();
    }
    const shown = audio.paused ? video : audio;
    const frame = Math.min(frames - 1, Math.floor(shown.currentTime * rate));
    if (!personal && end === null && video.readyState >= 2 && !video.seeking && shown === video) {
      const i = cuts[version].review.passages.findIndex((p) => frame >= p.span[0] && frame < p.span[1]);
      if (i !== -1 && i !== index) {
        index = i;
        draw2();
      }
    }
    const time = (shown === audio ? "Voice" : "F " + frame) + "  /  " + stamp2(frame);
    if ($("#time").textContent !== time) $("#time").textContent = time;
    requestAnimationFrame(tick);
  }
  video.onplay = () => {
    if (!audio.paused) {
      audio.pause();
      end = null;
      $("#voice").textContent = "Original voice";
    }
  };
  video.onended = audio.onended = pause;
  video.onpause = () => {
    if (video.paused && audio.paused) {
      end = null;
      $("#play").textContent = "Play passage";
    }
  };
  video.onerror = () => {
    $("#err").textContent = "Cannot load the picture. Keep the review folder together.";
  };
  $("#voice").onclick = () => play(audio);
  $("#play").onclick = () => play(video);
  $("#still").onclick = () => seek(evidence());
  $("#back").onclick = () => seek(Math.min(frames - 1, Math.floor(video.currentTime * rate)) - 1);
  $("#next").onclick = () => seek(Math.floor(video.currentTime * rate) + 1);
  $("#format").textContent = frames + " frames \xB7 " + Number(rate.toFixed(3)) + " fps";
  load(taste ? taste.examples[0].frame : evidence());
  tick();
}

// ../studio/editorial.mjs
var need3 = (ok, msg) => {
  if (!ok) throw new TypeError(msg);
};
var plain = (s) => typeof s === "string" && s.trim().length > 0 && s.length <= 12e3 && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s);
var text = (o, fields6) => {
  for (const k of fields6) need3(plain(o?.[k]), "Missing or invalid " + k + ".");
};
var fps = (f) => f.rate[0] / f.rate[1];
var range = (f, [a, b]) => Number.isInteger(f) && a <= f && f < b;
var json = async (file) => JSON.parse(await readFile3(file, "utf8"));
var save = (file, data) => writeFile2(file, data, { flag: "wx", mode: 384 });
async function digest3(path) {
  need3((await lstat3(path)).isFile(), "Use a regular local file.");
  const hash3 = createHash4("sha256");
  for await (const chunk of createReadStream2(path)) hash3.update(chunk);
  return hash3.digest("hex");
}
function clock2({ spec, channels, pcm }) {
  const format2 = { frames: spec.frames, rate: spec.rate.split("/").map(Number) };
  const seconds = pcm.length / (2 * channels * 48e3);
  need3(seconds > 0 && Math.abs(seconds - spec.frames / fps(format2)) <= 0.5, "Check the duration of the audio.");
  let audible = false;
  for (let i = 0; i < pcm.length && !audible; i += 2) audible = Math.abs(pcm.readInt16LE(i)) > 1;
  need3(audible, "Silent audio. This review requires a spoken recording.");
  return format2;
}
function sharedDialogue(a, b) {
  const mono = ({ pcm, channels }, i) => {
    const j = i * 2 * channels;
    return channels === 1 ? pcm.readInt16LE(j) : (pcm.readInt16LE(j) + pcm.readInt16LE(j + 2)) / 2;
  };
  const end = Math.min(a.pcm.length / (2 * a.channels), b.pcm.length / (2 * b.channels));
  let aa = 0, ab = 0, bb = 0;
  for (let i = 0; i < end; i += 7) {
    const x = mono(a, i), y = mono(b, i);
    ab += x * y;
    aa += x * x;
    bb += y * y;
  }
  const match = ab / Math.sqrt(aa * bb);
  need3(match >= 0.2, "Weak dialogue match. Check the take, mix, polarity and export sync before comparing.");
  return match;
}
function record2(kind, source, format2, account) {
  text(account, ["method"]);
  if (kind === "reading") {
    need3(["agent", "person", "builder"].includes(account.viewer), "Identify the viewer.");
    text(account, ["silent", "heard", "takeaway", "uncertainty"]);
  } else {
    need3(kind === "intent", "Unknown account type.");
    text(account, ["thesis"]);
    need3(
      Array.isArray(account.claims) && account.claims.length > 0 && account.claims.length <= 128,
      "Describe the points a viewer must understand."
    );
    let cursor = 0;
    const ids = /* @__PURE__ */ new Set();
    for (const c of account.claims) {
      text(c, ["id", "point", "evidence"]);
      need3(/^[a-z][a-z0-9-]{0,59}$/.test(c.id) && !ids.has(c.id), "Use a distinct short claim id.");
      ids.add(c.id);
      need3(["heard", "uncertain", "confirmed"].includes(c.basis), "Identify how the point is known.");
      need3(Array.isArray(c.span) && c.span.length === 2 && c.span[0] === cursor && Number.isInteger(c.span[1]) && c.span[1] > cursor, "Cover the recording in consecutive passages.");
      cursor = c.span[1];
    }
    need3(cursor === format2.frames, "The last passage must reach the end of the recording.");
  }
  return seal({ schema: 1, kind, source, format: format2, account });
}
function parseSrt(s, format2) {
  need3(typeof s === "string" && s.trim() && s.length < 5e5, "Supply the final SRT.");
  const frame = (stamp2) => {
    const m = /^(\d\d):([0-5]\d):([0-5]\d)[,.](\d{3})$/.exec(stamp2);
    need3(m, "Invalid subtitle time.");
    return Math.round((3600 * m[1] + 60 * m[2] + Number(m[3]) + m[4] / 1e3) * fps(format2));
  };
  let end = 0;
  return s.trim().replaceAll("\r", "").split(/\n[ \t]*\n+/).map((block, i) => {
    const [n, time, ...lines] = block.split("\n"), copy2 = lines.join(" ").trim();
    const stamps = time?.split(/\s+-->\s+/);
    need3(/^\d+$/.test(n) && stamps?.length === 2 && plain(copy2), "Check subtitle " + (i + 1));
    const [a, b] = stamps.map(frame);
    need3(a >= end && b > a && b <= format2.frames, "Outside the cut, empty or overlapping subtitle " + (i + 1));
    end = b;
    return { span: [a, b], text: copy2 };
  });
}
function prompts(copy2) {
  const s = copy2.toLowerCase().replaceAll("\u2019", "'");
  const prompts2 = [];
  if (/\b(?:\w+n't|cannot|never|nothing|no|not|without|neither|none)\b/.test(s)) prompts2.push("negation");
  if (/\d|[$€£%]|\b(?:free|costs?|only|zero|one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million|billion|percent)\b/.test(s)) prompts2.push("amount or terms");
  if (/\b(?:could|may|if|unless|might|would|must|except|until|imagine|probably|maybe)\b/.test(s)) prompts2.push("qualification");
  if (/\b(?:dm|comment|subscribe|join|apply|sign up|send|book|call|click|download|buy)\b/.test(s)) prompts2.push("next step");
  return prompts2;
}
function passages(intent, reading, cues2, recognized) {
  verify(intent, "intent");
  verify(reading, "reading");
  const f = reading.format, h = intent.format, rate = fps(f);
  need3(
    fps(h) === rate && f.frames >= h.frames && f.frames - h.frames <= Math.ceil(rate * 0.5) + 2,
    "Use the same edit clock with only a short tail hold. Conform the recording first."
  );
  const words = cues2.flatMap((c) => c.text.split(/\s+/).map((word) => ({ word, start: c.span[0] / rate })));
  need3(words.length <= 3e3, "Use at most 3000 subtitle words.");
  const changes = recognized ? disagreements(recognized, words, "draft") : [];
  return intent.account.claims.map((claim, i) => {
    const span = [claim.span[0], claim.span[1] === h.frames ? f.frames : claim.span[1]];
    const visible = cues2.filter((c) => c.span[0] < span[1] && c.span[1] > span[0]);
    const copy2 = visible.map((c) => c.text).join(" ");
    const leads = prompts(copy2);
    if (!i) leads.push("opening");
    if (span[1] === f.frames) leads.push("ending");
    if (!visible.length) leads.push("no subtitle");
    const disputed = changes.filter((c) => range(Math.min(f.frames - 1, Math.round(c.seconds * rate)), span));
    if (disputed.length) leads.push("transcript differs");
    return { ...claim, span, leads, cues: visible, disputed };
  });
}
function template(review) {
  return { schema: 1, reviewHash: review.hash, observations: review.passages.map(({ id: id5 }) => ({
    id: id5,
    frame: null,
    voice: "",
    caption: "",
    graphic: "",
    silent: "",
    observation: "",
    action: ""
  })) };
}
function decide(review, answers) {
  verify(review, "editorial");
  need3(answers?.schema === 1 && answers.reviewHash === review.hash, "Judgment belongs to a different review.");
  const { notes, next, chapters } = judgePassages(review.passages, answers.observations);
  return seal({
    schema: 1,
    kind: "editorial-decision",
    reviewHash: review.hash,
    film: review.reading.source,
    notes,
    chapters,
    next,
    approval: null
  });
}
function judgePassages(passages2, list2) {
  need3(passages2.length && Array.isArray(list2) && list2.length === passages2.length, "Account for every passage.");
  const notes = passages2.map((p, i) => {
    const o = list2[i];
    need3(o?.id === p.id && range(o.frame, p.span), "Missing, reordered or out-of-range evidence for " + p.id);
    text(o, ["observation"]);
    const channels = ["voice", "caption", "graphic", "silent"];
    for (const key of channels) {
      need3(["supports", "contradicts", "unclear"].includes(o[key]) || ["caption", "graphic"].includes(key) && o[key] === "neutral", "Describe " + key + " for " + p.id);
    }
    const conflicts = channels.filter((k) => o[k] === "contradicts");
    const open = channels.filter((k) => o[k] === "unclear");
    const status = p.basis === "uncertain" ? "verify-source" : conflicts.length ? "revise" : open.length ? "clarify" : "consistent";
    if (status !== "consistent") text(o, ["action"]);
    else need3(o.action === "" || plain(o.action), "Invalid action.");
    const { id: id5, frame, voice, caption, graphic, silent, observation, action } = o;
    return { id: id5, frame, voice, caption, graphic, silent, observation, action, status, conflicts, open };
  });
  const unresolved = notes.filter((n) => n.status !== "consistent");
  const next = unresolved.length ? "hold-for-review" : "creator-review";
  return { notes, chapters: unresolved.map((n) => ({ frame: n.frame, title: (n.status + " \xB7 " + n.action).slice(0, 290) })), next };
}
async function bind(kind, file, input2, dest) {
  const media2 = await inspectTake(resolve(file));
  const result = record2(kind, media2.source, clock2(media2), await json(input2));
  await save(dest, print(result));
  return result.hash;
}
async function openAccount(kind, file, accountPath) {
  const account = await json(accountPath);
  verify(account, kind);
  const media2 = await inspectTake(resolve(file));
  need3(
    record2(kind, media2.source, clock2(media2), account.account).hash === account.hash,
    "Changed " + kind + " media or clock. Collect a new account."
  );
  return { media: media2, account };
}
async function prepare(intentPath, readingPath, take, film, srt, out, model) {
  const { account: intent, media: media2 } = await openAccount("intent", take, intentPath);
  const { account: reading, media: mix2 } = await openAccount("reading", film, readingPath);
  const dialogueMatch = sharedDialogue(media2, mix2);
  const subtitles2 = await readFile3(srt, "utf8"), cues2 = parseSrt(subtitles2, reading.format);
  const raw = media2.pcm;
  const voice = writePcm16(new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2), 48e3, media2.channels);
  const recognized = model ? await transcribe(resolve(take), { model: resolve(model) }) : null;
  const review = seal({
    schema: 1,
    kind: "editorial",
    intent,
    reading,
    dialogueMatch,
    voice: sha(voice),
    subtitles: sha(subtitles2),
    transcription: recognized ? "whisper-cli, unprompted" : "none",
    passages: passages(intent, reading, cues2, recognized?.first)
  });
  await mkdir(out, { mode: 448 });
  const path = (name2) => resolve(out, name2);
  await copyFile(film, path("film.mp4"), constants.COPYFILE_EXCL);
  need3(await digest3(path("film.mp4")) === reading.source, "Film changed during copy.");
  await save(path("voice.wav"), voice);
  await save(path("captions.srt"), subtitles2);
  await save(path("review.json"), print(review));
  await save(path("observations.json"), print(template(review)));
  await save(path("index.html"), editorialPage(review));
  return review.hash;
}
async function checkedReport(folder, answers) {
  const path = (name2) => resolve(folder, name2);
  const review = await json(path("review.json"));
  let decision;
  if (answers) decision = decide(review, await json(answers));
  else {
    decision = await json(path("decision.json"));
    verify(decision, "editorial-decision");
    const replay = decide(review, { schema: 1, reviewHash: decision.reviewHash, observations: decision.notes });
    need3(replay.hash === decision.hash, "Decision and review disagree.");
  }
  for (const [file, expected] of [["film.mp4", review.reading.source], ["voice.wav", review.voice], ["captions.srt", review.subtitles]])
    need3(await digest3(path(file)) === expected, "Changed review media: " + file);
  return { review, decision };
}
async function publish(folder, answers) {
  const path = (name2) => resolve(folder, name2);
  const { review, decision } = await checkedReport(folder, answers);
  await save(path("decision.json"), print(decision));
  await save(path("report.html"), editorialPage(review, decision));
  return decision;
}
async function compare(first, next, out) {
  const a = await checkedReport(first), b = await checkedReport(next);
  need3(
    a.review.intent.hash === b.review.intent.hash && a.review.voice === b.review.voice && a.review.reading.format.frames === b.review.reading.format.frames && a.decision.film !== b.decision.film,
    "Compare distinct films on the same source, claims and clock."
  );
  await mkdir(out, { mode: 448 });
  for (const [dir2, src, name2, hash3] of [
    [first, "film.mp4", "film.mp4", a.decision.film],
    [next, "film.mp4", "revision.mp4", b.decision.film],
    [first, "voice.wav", "voice.wav", a.review.voice]
  ]) {
    const file = resolve(out, name2);
    await copyFile(resolve(dir2, src), file, constants.COPYFILE_EXCL);
    need3(await digest3(file) === hash3, "Media changed during copy.");
  }
  await save(resolve(out, "index.html"), editorialPage(a.review, a.decision, b));
  return resolve(out, "index.html");
}
var editorialUsage = "intent take.mov claims.json new-intent.json | reading film.mp4 first.json new-reading.json | editorial intent.json reading.json take.mov film.mp4 captions.srt new-folder [--model local.bin] | decide folder observations.json | compare-readings first-folder revised-folder new-folder";
async function editorial(cmd, a) {
  if (cmd === "compare-readings" && a.length === 3) return compare(...a);
  if ((cmd === "reading" || cmd === "intent") && a.length === 3) return bind(cmd, ...a);
  if (cmd === "editorial" && (a.length === 6 || a.length === 8 && a[6] === "--model")) {
    need3(/\.mp4$/i.test(a[3]), "Use a browser playable MP4.");
    return prepare(...a.slice(0, 6), a[7]);
  }
  if (cmd === "decide" && a.length === 2) {
    const result = await publish(...a);
    if (result.next === "hold-for-review") process.exitCode = 3;
    return result.next + " \xB7 " + resolve(a[0], "report.html");
  }
  throw new TypeError(editorialUsage);
}

// ../studio/commission.mjs
import { mkdir as mkdir2, readFile as readFile4, writeFile as writeFile3 } from "node:fs/promises";
import { dirname as dirname2, resolve as resolve3 } from "node:path";

// ../studio/standard.mjs
import { lstatSync, readFileSync, writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { resolve as resolve2 } from "node:path";
var need4 = (ok, s) => {
  if (!ok) throw new TypeError(s);
};
var id2 = (x) => typeof x === "string" && /^[a-z][a-z0-9-]{0,59}$/.test(x);
var line = (x) => typeof x === "string" && x.trim() && x.length <= 600 && !/[\x00-\x1f]/.test(x);
var fields2 = ["owner", "project", "medium", "context"];
function check(book, job, now) {
  need4(book?.schema === 1 && fields2.every((k) => id2(book[k]) && book[k] === job[k]), "Use references for this owner, project, medium and context");
  need4(typeof book.until === "string" && Date.parse(book.until) > now, "Renew expired reference permission");
  const clips = book.clips;
  need4(
    Array.isArray(clips) && clips.length > 0 && clips.length <= 6 && new Set(clips.map((c) => c.id)).size === clips.length,
    "Select one to six distinct excerpts"
  );
  for (const c of clips) need4(id2(c.id) && [c.basis, c.observe, c.limit].every(line) && Array.isArray(c.span) && c.span.length === 2 && c.span.every(Number.isSafeInteger) && c.span[0] >= 0 && c.span[0] < c.span[1], "Name the excerpt, frame range, basis, observation and transfer limit");
}
function bytes(file, limit = 64e6) {
  const f = lstatSync(file);
  need4(f.isFile() && f.size > 0 && f.size <= limit, "Use a small regular reference file");
  return readFileSync(file);
}
function openReel(ref, job, dir2, now = Date.now(), copyTo) {
  need4(line(ref?.folder) && typeof ref.hash === "string", "Point to the private reference folder and its hash");
  const root = resolve2(dir2, ref.folder);
  need4(lstatSync(root).isDirectory(), "Select a real reference folder");
  const data = bytes(resolve2(root, "reel.json"), 64e3), book = JSON.parse(data);
  verify(book, "reference-reel");
  need4(book.hash === ref.hash, "Recheck the reference version");
  check(book, job, now);
  if (copyTo) mkdirSync(copyTo, { mode: 448 });
  for (const c of book.clips) {
    const file = c.id + ".mp4", movie2 = bytes(resolve2(root, file));
    need4(sha(movie2) === c.digest, "Changed reference movie");
    if (copyTo) writeFileSync(resolve2(copyTo, file), movie2, { flag: "wx", mode: 384 });
  }
  if (copyTo) writeFileSync(resolve2(copyTo, "reel.json"), data, { flag: "wx", mode: 384 });
  return book;
}

// ../studio/commission.mjs
import { homedir } from "node:os";
var need5 = (ok, msg) => {
  if (!ok) throw new TypeError(msg);
};
var id3 = (v) => typeof v === "string" && /^[a-z][a-z0-9-]{0,63}$/.test(v);
var line2 = (v, max = 800) => typeof v === "string" && v.trim() && v.length <= max && !/[\u0000-\u001f]/.test(v);
var read = async (file) => JSON.parse(await readFile4(file, "utf8"));
var save2 = (file, data) => writeFile3(file, data, { flag: "wx", mode: 384 });
function commission(intent, job, profile, dir2 = process.cwd()) {
  verify(intent, "intent");
  const { format: format2, source, account } = intent;
  need5(
    format2?.rate?.length === 2 && Array.isArray(format2.rate) && format2.rate.every((v) => Number.isSafeInteger(v) && v > 0),
    "Check the performance clock."
  );
  record2("intent", source, format2, account);
  need5(
    job?.schema === 1 && id3(job.owner) && id3(job.project) && id3(job.medium) && line2(job.brief, 6e3),
    "Identify the owner, project, medium and current brief."
  );
  const directions = /* @__PURE__ */ new Map();
  if (profile !== void 0) {
    if (profile?.history !== void 0) {
      need5(profile.project === job.project && id3(job.context) && profile.context === job.context && Date.parse(profile.until) > Date.now() && job.history === profile.history && /^[a-f0-9]{64}$/.test(job.history), "Refresh this project direction against the current private history.");
    }
    need5(
      profile?.kind === "creator-profile" && profile.schema === 1 && profile.owner === job.owner && profile.medium === job.medium && Number.isSafeInteger(profile.revision) && profile.revision > 0,
      "Use only a profile for this owner and medium."
    );
    need5(
      Array.isArray(profile.preferences) && profile.preferences.length > 0 && profile.preferences.length <= 24,
      "Provide a short list of creator preferences."
    );
    for (const p of profile.preferences) {
      need5(id3(p?.area) && !directions.has(p.area) && ["explicit", "inferred"].includes(p.basis) && line2(p.direction) && line2(p.evidence), "Use distinct taste areas with direction, basis and evidence.");
      directions.set(p.area, { area: p.area, direction: p.direction, basis: p.basis });
    }
  }
  const overrides = job.overrides ?? {};
  need5(typeof overrides === "object" && !Array.isArray(overrides), "Use named overrides.");
  for (const [area, value] of Object.entries(overrides)) {
    need5(directions.has(area) && (value === null || line2(value)), "Override a known preference with an instruction or null.");
    if (value === null) directions.delete(area);
    else directions.set(area, { area, basis: "current brief", direction: value });
  }
  const taste = [...directions.values()];
  const reel = job.references === void 0 ? null : openReel(job.references, job, dir2);
  const brief = [
    job.brief,
    "",
    "What the speaker means",
    account.thesis,
    ...account.claims.map((c) => c.id + " [" + c.span.join(",") + ")" + (c.basis === "uncertain" ? " CHECK SOURCE" : "") + " \xB7 " + c.point),
    ...reel ? [
      "",
      "Private references \xB7 watch each excerpt in this folder before drawing.",
      "Study what changes on screen and what carries through. Keep the new subject in charge.",
      ...reel.clips.flatMap((c) => ["references/" + c.id + ".mp4 \xB7 " + c.basis, c.observe, "Transfer limit \xB7 " + c.limit])
    ] : [],
    ...taste.length ? [
      "",
      "Creator preferences for this commission",
      "Preserve the argument first. Follow the current brief over defaults. Use your own judgment about how to express them.",
      ...taste.map((p) => p.area + " (" + p.basis + ") \xB7 " + p.direction)
    ] : []
  ].join("\n").trim();
  need5(brief.length < 24e3, "Make the direction and claims more concise for spotting.");
  return seal({
    schema: 1,
    kind: "commission",
    owner: job.owner,
    project: job.project,
    medium: job.medium,
    ...reel ? { references: { folder: "references", hash: reel.hash }, context: job.context } : {},
    intent: intent.hash,
    source,
    format: format2,
    claims: account.claims.map(({ id: id5, basis: basis2, span }) => ({ id: id5, basis: basis2, span })),
    profile: profile ? { revision: profile.revision, hash: seal(profile).hash } : null,
    taste,
    brief
  });
}
function choose(plan, book, decision) {
  verify(plan, "commission");
  verify(book, "audition");
  const { score, ideas } = book;
  verify(score, "spot");
  need5(
    score.source === plan.source && score.picture === plan.format.frames && score.format.rate.join("/") === plan.format.rate.join("/") && score.brief === plan.brief,
    "Use the commissioned take, frame clock and exact brief before choosing."
  );
  need5(!plan.claims.some((c) => c.basis === "uncertain"), "Resolve the uncertain source passage before choosing.");
  const builds = compileIdeas(score, ideas);
  need5(builds.every((b, i) => b.graph.hash === book.graphs[i]), "Rescreen the changed study.");
  const index = ideas.treatments.findIndex((t) => t.id === decision?.id);
  need5(
    index >= 0 && line2(decision.why, 1600) && line2(decision.protect, 1600),
    "Name one screened idea, the trade-off and how its staging preserves meaning."
  );
  const choices2 = decision.taste ?? {};
  need5(
    typeof choices2 === "object" && !Array.isArray(choices2) && Object.keys(choices2).length === plan.taste.length,
    "Account for the active preferences only."
  );
  const taste = plan.taste.map(({ area }) => {
    const item = choices2[area];
    need5(["follow", "adapt", "omit"].includes(item?.choice) && line2(item.why), "Explain the choice for " + area + ".");
    return { area, choice: item.choice, why: item.why };
  });
  const { graph, cut } = builds[index];
  const claims = plan.claims.map((c) => {
    const [a, b] = c.span;
    const shots = cut.shots.filter((s) => s.start < b && s.end > a).map((s) => s.id);
    need5(shots.length, "No shot covers " + c.id);
    return { id: c.id, span: c.span, shots };
  });
  return seal({
    schema: 1,
    kind: "directed-pick",
    commission: plan.hash,
    intent: plan.intent,
    audition: book.hash,
    id: decision.id,
    graph: graph.hash,
    why: decision.why,
    protect: decision.protect,
    taste,
    claims,
    approval: null
  });
}
function reflection(plan, handoff, review, proof) {
  verify(plan, "commission");
  verify(review, "editorial");
  const pick = handoff?.pick;
  verify(pick, "directed-pick");
  need5(
    pick.commission === plan.hash && handoff.stage === "animatic" && handoff.source === plan.source && handoff.brief === plan.brief && pick.intent === review.intent.hash && review.intent.source === plan.source,
    "Use the corresponding production handoff, commission and reviewed performance."
  );
  need5(proof?.film === review.reading.source && proof.examples && plan.taste.length && Object.keys(proof.examples).length === plan.taste.length, "Supply an example for each active area on this exact export.");
  const examples = plan.taste.map((p, i) => {
    const item = proof.examples[p.area], decision = pick.taste[i];
    need5(decision?.area === p.area && Number.isInteger(item?.frame) && item.frame >= 0 && item.frame < review.reading.format.frames && line2(item.seen), "Check frame and observation for " + p.area + ".");
    return { ...p, ...decision, frame: item.frame, seen: item.seen };
  });
  return seal({
    schema: 1,
    kind: "taste-review",
    owner: plan.owner,
    project: plan.project,
    profile: plan.profile,
    review: review.hash,
    film: proof.film,
    pick: pick.hash,
    why: pick.why,
    protect: pick.protect,
    examples,
    approval: null
  });
}
function feedback(report, download) {
  verify(report, "taste-review");
  need5(
    download?.schema === 1 && download.kind === "taste-notes" && download.review === report.hash && download.film === report.film && Array.isArray(download.notes) && download.notes.length > 0,
    "Use saved notes for this exact review and film."
  );
  const remaining = new Map(report.examples.map((p) => [p.area, p.frame]));
  const notes = download.notes.map(({ area, frame, text: text2 }) => {
    need5(
      remaining.has(area) && remaining.get(area) === frame && typeof text2 === "string" && text2.trim() && text2.length <= 800 && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text2),
      "Use one nonempty note per reviewed area at its example frame."
    );
    remaining.delete(area);
    return { area, frame, text: text2.trim() };
  });
  return seal({
    schema: 1,
    kind: "taste-feedback",
    review: report.hash,
    film: report.film,
    profile: report.profile,
    project: report.project,
    owner: report.owner,
    notes,
    approval: null,
    update: null
  });
}
var commissionUsage = "commission intent.json job.json new-folder [--profile file.json | --personal] | choose commission.json audition.json rationale.json new-pick.json | reflect commission.json production.json desk examples.json | feedback taste.json notes.json new-feedback.json";
async function commissionCommand(cmd, args) {
  if (cmd === "feedback" && args.length === 3) {
    const result = feedback(await read(args[0]), await read(args[1]));
    await save2(args[2], print(result));
    return result.hash;
  }
  if (cmd === "reflect" && args.length === 4) {
    const [plan, handoff, folder, proof] = args;
    const { review, decision } = await checkedReport(folder);
    const report = reflection(await read(plan), await read(handoff), review, await read(proof));
    await save2(resolve3(folder, "taste.json"), print(report));
    await save2(resolve3(folder, "taste.html"), editorialPage(review, decision, void 0, report));
    return resolve3(folder, "taste.html");
  }
  if (cmd === "choose" && args.length === 4) {
    const pick = choose(await read(args[0]), await read(args[1]), await read(args[2]));
    await save2(args[3], print(pick));
    return pick.hash;
  }
  if (cmd === "commission" && (args.length === 3 || args.length === 5 && args[3] === "--profile" || args.length === 4 && args[3] === "--personal")) {
    const [source, file, out, flag] = args, job = await read(file);
    need5(id3(job?.owner), "Use a short owner ID.");
    const profile = flag === "--personal" ? resolve3(homedir(), ".config", "comp-room", "profiles", job.owner + ".json") : args[4];
    const dir2 = dirname2(resolve3(file));
    const plan = commission(await read(source), job, profile === void 0 ? void 0 : await read(profile), dir2);
    await mkdir2(out, { mode: 448 });
    if (plan.references) openReel(job.references, job, dir2, Date.now(), resolve3(out, "references"));
    await save2(resolve3(out, "brief.txt"), plan.brief + "\n");
    await save2(resolve3(out, "commission.json"), print(plan));
    return plan.hash;
  }
  throw new TypeError(commissionUsage);
}

// ../studio/pitch.mjs
import { execFileSync } from "node:child_process";
import { randomInt } from "node:crypto";
import { mkdirSync as mkdirSync2, readFileSync as readFileSync2, writeFileSync as writeFileSync2 } from "node:fs";
import { join as join3, dirname as dirname3, resolve as resolve4 } from "node:path";
import { fileURLToPath } from "node:url";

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
var need6 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var integer3 = (v, a, b) => Number.isSafeInteger(v) && v >= a && v <= b;
var tau2 = Math.PI * 2;
function keys(o, list2) {
  need6(o && Object.getPrototypeOf(o) === Object.prototype && Object.keys(o).every((k) => list2.split(" ").includes(k)), "Expected " + list2);
}
function passage(job, map) {
  keys(job, "schema id kind revision span panel focus style mechanism cards");
  const { schema, id: id5, kind, revision, span, style, mechanism, cards, focus, panel } = job;
  need6(
    schema === 1 && kind === "passage" && typeof id5 === "string" && /^[a-z][a-z0-9-]{0,50}$/.test(id5) && integer3(revision, 1, 9999),
    "Expected a versioned passage"
  );
  need6(
    ["type", "press", "search"].includes(mechanism) && Array.isArray(cards) && cards.length >= 3 && cards.length <= 20,
    "Select a mechanism with 3 to 20 cards"
  );
  const { format: format2, words, screens } = map, { rate: [num, den], width, height } = format2;
  need6(integer3(width, 180, 1440) && width % 2 === 0 && width * 16 === height * 9 && integer3(num, 1, 1e6) && integer3(den, 1, 1e6) && num / den >= 23 && num / den <= 61 && format2.audioHz === 48e3 && [1, 2].includes(format2.channels), "Use a vertical 48 kHz cut");
  need6(Array.isArray(span) && span.length === 2 && integer3(span[0], 0, format2.frames - 1) && integer3(span[1], span[0] + 1, format2.frames) && !span.some((f) => words.some((w) => w.f < f && w.end > f)), "Keep whole words in range");
  need6(!screens.some((s) => s.cut[0] < span[1] && s.cut[1] > span[0]), "Preserve the existing screen insert");
  const frames = span[1] - span[0], fps2 = num / den;
  need6(
    frames <= Math.min(fps2 * 30, 900) && Number.isFinite(panel) && panel >= 0.54 && panel <= 0.65 && Number.isFinite(focus) && focus >= 0 && focus <= 1,
    "Check crop and duration up to 30s"
  );
  keys(style, "paper ground accent");
  for (const key of ["paper", "ground", "accent"]) need6(/^#[a-f0-9]{6}$/i.test(style[key]), "Use hex colors");
  const sample2 = (f) => Math.round(f * 48e3 * den / num);
  const copy2 = words.filter((w) => w.f >= span[0] && w.end <= span[1]).map((w, i) => ({ id: "word-" + i, f: w.f - span[0], text: w.w }));
  const starts = cards.map((c, i) => {
    keys(c, "at word lead lines tag");
    const { at, word, lead, lines } = c;
    need6(
      integer3(at, span[0], span[1] - 1) && integer3(lead, 0, Math.ceil(0.6 * fps2)) && copy2.some((w) => w.f + span[0] === at && w.text === word),
      "Bind each card to a word at its absolute cut frame"
    );
    need6(Array.isArray(lines) && lines.length === 2 && lines.every(printable), "Write two short lines per card");
    need6(c.tag === void 0 || printable(c.tag), "Use a short tag");
    const f = at - lead - span[0];
    need6(i !== 0 || f === 0, "Start the first card at the selection edge");
    return f;
  });
  const shots = starts.map((f, i) => {
    const end = starts[i + 1] ?? frames;
    need6(end - f >= Math.ceil(0.62 * fps2), "Leave reading time for each beat");
    return { id: "beat-" + i, span: [f, end], lines: cards[i].lines, ...cards[i].tag ? { tag: cards[i].tag } : {} };
  });
  const objects = [{ id: "carrier", kind: "graphic", mechanism }, { id: "lettering", kind: "type" }];
  const material = { type: "wood", press: "paper", search: "metal" }[mechanism];
  const events = shots.map(({ span: [f, end] }, i) => ({
    id: "change-" + i,
    object: "carrier",
    verb: "stop",
    span: [f, end],
    hit: f + Math.round(fps2 * 0.2),
    cue: material
  }));
  const hits = events.map((e) => ({ ...e, f: e.hit, sample: sample2(e.hit) }));
  const edits2 = Object.fromEntries(events.map((e) => [e.id, { gainDb: mechanism === "search" ? -25 : -18 }]));
  const scene = {
    schema: 1,
    id: id5,
    revision,
    sourceHash: map.hash,
    style,
    format: { ...format2, frames, samples: sample2(frames) },
    words: copy2,
    objects,
    events,
    shots
  };
  return seal({ schema: 1, kind: "passage", scene, job, hits, contacts: [], edits: edits2 });
}

// ../studio/pitch.mjs
var need7 = (ok, msg) => {
  if (!ok) throw new TypeError(msg);
};
var line3 = (x) => typeof x === "string" && !!x.trim() && x.length <= 1500;
var distinct = (a) => new Set(a).size === a.length;
var get = (path) => JSON.parse(readFileSync2(path));
var save3 = (file, value) => writeFileSync2(file, print(value), { mode: 384, flag: "wx" });
var digest4 = (file) => sha(readFileSync2(file));
var engine = join3(dirname3(fileURLToPath(import.meta.url)), "production.mjs");
var muted = { ground: "#101010", paper: "#f6f6f6", accent: "#b5b5b5" };
var dir = (p) => mkdirSync2(p, { mode: 448 });
function outline(map, receipt, intent, story) {
  verify(map, "cut");
  verify(receipt, "rough-cut");
  verify(intent, "intent");
  need7(receipt.mapHash === map.hash && receipt.sourceHash === map.sourceHash && receipt.outputs["rough.mov"] === intent.source && map.format.frames === intent.format.frames && map.format.rate.join() === intent.format.rate.join(), "Read this exact cut first");
  const { span, beats } = story;
  need7(story.schema === 1 && Array.isArray(span) && span.length === 2 && Number.isSafeInteger(span[0]) && Number.isSafeInteger(span[1]) && span[0] >= 0 && span[1] <= map.format.frames && span[1] > span[0], "Select an interval in the source");
  for (const k of ["audience", "takeaway", "ambiguity", "hook", "setup", "proof", "payoff"]) need7(line3(story[k]), "Describe " + k);
  const claims = intent.account.claims.filter((c) => c.span[0] < span[1] && c.span[1] > span[0]);
  need7(claims.length && !claims.some((c) => c.basis === "uncertain"), "Resolve the disputed passage first");
  need7(Array.isArray(beats) && beats.length >= 3 && beats.length <= 20, "Supply 3 to 20 handoffs");
  const cards = beats.map(({ at, word, lead, why }) => {
    need7(line3(why), "Explain the purpose of each handoff");
    return { at, word, lead, lines: ["A", "B"] };
  });
  const validation = passage({
    schema: 1,
    id: "check",
    kind: "passage",
    mechanism: "type",
    style: muted,
    revision: 1,
    span,
    focus: 0.5,
    panel: 0.56,
    cards
  }, map);
  const clock3 = validation.scene.shots.map((s, i) => ({ ...beats[i], span: s.span }));
  return seal({ schema: 1, kind: "outline", intent: intent.hash, input: receipt.hash, map: map.hash, claims, story, clock: clock3 });
}
function proposals(map, story, assignment, direction) {
  verify(map, "cut");
  verify(story, "outline");
  verify(assignment, "commission");
  need7(assignment.intent === story.intent && map.hash === story.map, "Changed assignment or source");
  const { choices: choices2, focus, panel, recommended, why, budgetMs, reserveMs } = direction;
  need7(direction.schema === 1 && Number.isSafeInteger(budgetMs) && Number.isSafeInteger(reserveMs) && reserveMs >= 1e3 && budgetMs > reserveMs && budgetMs <= 36e5, "Set a local time limit with a reserve for the selected build");
  need7(Array.isArray(choices2) && choices2.length === 3 && distinct(choices2.map((c) => c.mechanism)) && choices2.some((c) => c.mechanism === recommended) && line3(why), "Recommend one of three different mechanisms");
  need7(distinct(choices2.map((c) => c.argument)) && distinct(choices2.map((c) => c.opening)), "Describe a different argument and opening for each study");
  const ideas = choices2.map((c) => {
    const { mechanism, argument, opening, reject, lines, tags } = c;
    need7(!tags || Array.isArray(tags) && tags.length === story.clock.length && tags.every((t) => t === null || line3(t)), "Supply one optional tag per beat");
    need7(
      [argument, opening, reject].every(line3) && Array.isArray(lines) && lines.length === story.clock.length,
      "Explain the argument, opening, reason to pass and picture at every beat"
    );
    const job = {
      schema: 1,
      kind: "passage",
      id: mechanism,
      mechanism,
      revision: 1,
      panel,
      focus,
      style: muted,
      span: story.story.span,
      cards: story.clock.map(({ at, word, lead }, i) => ({ at, word, lead, lines: lines[i], ...tags?.[i] ? { tag: tags[i] } : {} }))
    };
    const plan = passage(job, map);
    return { mechanism, argument, opening, reject, job, plan: plan.hash };
  });
  const [start, end] = story.story.span;
  const passages2 = story.claims.map((c) => ({ ...c, span: [Math.max(c.span[0], start) - start, Math.min(c.span[1], end) - start] }));
  return seal({
    schema: 1,
    kind: "proposals",
    outline: story.hash,
    commission: assignment.hash,
    source: story.input,
    passages: passages2,
    recommended,
    why,
    ideas,
    budgetMs,
    reserveMs,
    providerCents: 0,
    hostCost: "unmetered"
  });
}
function run2(bin, args, ms) {
  need7(Number.isFinite(ms) && ms >= 1, "Time limit reached. Keep completed studies and preserve the reserve.");
  return execFileSync(bin, args, { timeout: Math.floor(ms), stdio: ["ignore", "pipe", "pipe"] });
}
var draw = (args, ms) => JSON.parse(run2(process.execPath, [engine, ...args], ms));
var elapsed = (t) => Math.ceil(performance.now() - t);
function screen2(cut, book, root) {
  const t = performance.now(), left = () => book.budgetMs - book.reserveMs - elapsed(t);
  const executable = digest4(engine);
  dir(root);
  dir(join3(root, "silent"));
  save3(join3(root, "proposals.json"), book);
  const order = [...book.ideas];
  for (let i = order.length - 1; i > 0; i--) {
    const index = randomInt(i + 1), tmp = order[i];
    order[i] = order[index];
    order[index] = tmp;
  }
  const films = [];
  for (const [i, idea] of order.entries()) {
    const label3 = String.fromCharCode(65 + i), scene = join3(root, label3 + ".json"), out = join3(root, label3);
    save3(scene, idea.job);
    const start = performance.now();
    const result = draw(["draw", cut, scene, out], left());
    const renderMs = elapsed(start), film = get(join3(out, "delivery.json"));
    verify(film, "drawing");
    need7(
      film.engine === executable && film.input === book.source && film.hash === result.hash && film.planHash === idea.plan,
      "Rendered a different study"
    );
    const name2 = join3(root, "silent", label3 + ".mp4");
    run2("ffmpeg", [
      "-nostdin",
      "-v",
      "error",
      "-n",
      "-protocol_whitelist",
      "file",
      "-f",
      "mov",
      "-i",
      join3(out, "review.mp4"),
      "-map",
      "0:v:0",
      "-an",
      "-map_metadata",
      "-1",
      "-c:v",
      "copy",
      "-movflags",
      "+faststart",
      name2
    ], left());
    films.push({
      label: label3,
      mechanism: idea.mechanism,
      delivery: film.hash,
      movie: film.outputs["review.mp4"],
      silent: digest4(name2),
      renderMs,
      elapsedMs: elapsed(start)
    });
  }
  need7(left() > 0, "Over time. Keep the original roll and leave the selection unbuilt.");
  const room = seal({ schema: 1, kind: "studies", book: book.hash, executable, films, spentMs: elapsed(t), reserveMs: book.reserveMs });
  save3(join3(root, "studies.json"), room);
  return { silent: join3(root, "silent"), spentMs: room.spentMs, reserveMs: room.reserveMs };
}
function selection(book, room, choice) {
  verify(book, "proposals");
  verify(room, "studies");
  need7(
    room.book === book.hash && choice.schema === 1 && choice.room === room.hash && line3(choice.reason) && line3(choice.protect),
    "Record the exact screening, choice and protected meaning"
  );
  const film = room.films.find((f) => choice.label === "recommended" ? f.mechanism === book.recommended : f.label === choice.label);
  need7(film, "Select a screened film");
  const idea = book.ideas.find((i) => i.mechanism === film.mechanism);
  need7(choice.movie === film.movie, "Locate the judgment in the screened movie");
  const check3 = judgePassages(book.passages, choice.observations);
  const job = { ...idea.job, revision: 2, style: choice.style ?? idea.job.style };
  return seal({
    schema: 1,
    kind: "study-pick",
    room: room.hash,
    reason: choice.reason,
    protect: choice.protect,
    check: check3,
    label: film.label,
    delivery: film.delivery,
    job
  });
}
function develop(folder, choice, out) {
  const book = get(join3(folder, "proposals.json")), room = get(join3(folder, "studies.json"));
  const pick = selection(book, room, choice);
  const source = join3(folder, pick.label), review = get(join3(source, "delivery.json"));
  verify(review, "drawing");
  const trial = book.ideas.find((i) => i.mechanism === pick.job.mechanism);
  need7(review.input === book.source && review.planHash === trial.plan, "Changed assignment or trial");
  const record3 = room.films.find((f) => f.label === pick.label);
  need7(
    pick.delivery === review.hash && review.engine === room.executable && digest4(engine) === room.executable && digest4(join3(source, "review.mp4")) === record3.movie && digest4(join3(folder, "silent", pick.label + ".mp4")) === record3.silent,
    "Study or renderer changed. Screen it again."
  );
  dir(out);
  save3(join3(out, "selection.json"), pick);
  if (pick.check.next !== "creator-review") return { status: "hold", notes: pick.check.notes };
  const start = performance.now();
  passage(pick.job, get(join3(source, "input/map.json")));
  save3(join3(out, "scene.json"), pick.job);
  const result = draw(["redraw", source, join3(out, "movie"), join3(out, "scene.json")], room.reserveMs);
  const delivery = get(join3(out, "movie", "delivery.json"));
  verify(delivery, "drawing");
  need7(delivery.input === review.input && delivery.hash === result.hash && delivery.engine === review.engine, "Wrong recorded source or tool");
  const complete = seal({
    schema: 1,
    kind: "developed-study",
    pick: pick.hash,
    delivery: result.hash,
    buildMs: elapsed(start),
    providerCents: 0,
    hostCost: "unmetered",
    approval: null
  });
  save3(join3(out, "result.json"), complete);
  return { ...result, buildMs: complete.buildMs };
}
var pitchUsage = "outline cut intent.json story.json new.json | pitch cut outline.json commission.json directions.json new-folder | select-study room choice.json new-folder";
function pitchCommand(cmd, args) {
  const [root, a, b, c, d] = args;
  if (cmd === "outline" && args.length === 4) {
    const result = outline(get(join3(root, "map.json")), get(join3(root, "receipt.json")), get(a), get(b));
    save3(c, result);
    return result.hash;
  }
  if (cmd === "pitch" && args.length === 5) {
    const map = get(join3(root, "map.json")), story = get(a);
    const book = proposals(map, story, get(b), get(c));
    return screen2(root, book, d);
  }
  if (cmd === "select-study" && args.length === 3) return develop(resolve4(root), get(a), resolve4(b));
  throw new TypeError(pitchUsage);
}

// ../studio/volume.mjs
import { fileURLToPath as fileURLToPath2 } from "node:url";
import { resolve as resolve5, join as join5 } from "node:path";
import { availableParallelism } from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { execFileSync as execFileSync4, spawn as spawn3 } from "node:child_process";
import { constants as constants2, copyFileSync, readFileSync as readFileSync3, writeFileSync as writeFileSync3, mkdirSync as mkdirSync3 } from "node:fs";
import { pipeline as pipeline2 } from "node:stream/promises";

// ../studio/draw.mjs
import { execFileSync as execFileSync3, spawn as spawn2 } from "node:child_process";

// ../studio/routes.mjs
import { execFileSync as execFileSync2 } from "node:child_process";
import { existsSync, lstatSync as lstatSync2, readdirSync } from "node:fs";
import { join as join4 } from "node:path";
var need8 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var label2 = (v) => typeof v === "string" && v.trim().length > 0 && v.length <= 255;
var token = (v) => label2(v) && /^[a-zA-Z0-9_][a-zA-Z0-9_.-]*$/.test(v);
var hash2 = (v) => typeof v === "string" && /^[a-f0-9]{64}$/.test(v);
var unique = (a) => Array.isArray(a) && new Set(a).size === a.length;
var digest5 = (value) => sha(JSON.stringify(value));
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
function fields3(o, names) {
  need8(
    o && Object.getPrototypeOf(o) === Object.prototype && Object.keys(o).every((k) => names.split(" ").includes(k)),
    "Expected fields " + names
  );
}
function installation(folder, binary) {
  const mac = join4(folder, "Contents", "MacOS", binary);
  if (!existsSync(mac)) return null;
  const manifest = join4(folder, "Contents", "Info.plist");
  let version;
  try {
    version = execFileSync2(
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
    for (const name2 of apps.filter((s) => /^Adobe After Effects \d{4}$/.test(s))) {
      ae = installation(join4("/Applications", name2, name2 + ".app"), "After Effects");
      if (ae) break;
    }
    blender = installation("/Applications/Blender.app", "Blender");
  }
  return seal({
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
  need8(["code-only", "standard-installations", "simulation", "requested-bridge"].includes(c.scope), "Unknown inventory scope");
  verify(c.code, "tools");
  need8(Array.isArray(c.code.missing), "Missing codec check");
  for (const host of ["ae", "blender"]) {
    const item = c[host];
    if (item === null) continue;
    const basis2 = c.scope === "simulation" ? "simulated" : c.scope === "requested-bridge" ? "pending-inspection" : "files-only";
    need8(
      c.scope !== "code-only" && label2(item?.version) && item.verified === basis2,
      "Invalid " + host + " capability"
    );
  }
}
function checkScene(scene) {
  const { format: format2, shots, objects } = scene;
  need8(scene.schema === 1 && token(scene.id) && Array.isArray(shots) && shots.length > 0 && shots.length <= 250 && Array.isArray(objects) && objects.length > 0 && objects.length <= 1e3, "Expected a versioned scene with shots and objects");
  need8(format2?.audioHz === 48e3 && Number.isSafeInteger(format2.frames) && format2.frames > 0 && [format2.width, format2.height].every((v) => Number.isSafeInteger(v) && v > 0 && v <= 16384) && Array.isArray(format2.rate) && format2.rate.length === 2 && format2.rate.every((v) => Number.isSafeInteger(v) && v > 0 && v <= 1e6) && Number.isSafeInteger(format2.frames * format2.audioHz * format2.rate[1]), "Invalid format or audio clock");
  need8(objects.every((o) => token(o.id) && token(o.kind)) && unique(objects.map((o) => o.id)), "Use unique objects");
  need8(shots.every(({ id: id5, span }, i) => token(id5) && Array.isArray(span) && span.length === 2 && span[0] === (i ? shots[i - 1].span[1] : 0) && Number.isSafeInteger(span[1]) && span[1] > span[0]) && unique(shots.map((s) => s.id)) && shots.at(-1).span[1] === format2.frames, "Partition the complete shot clock");
}
var roles = ["model", "type", "graphic", "footage"];
var outputs = ["movie", "aep", "blend"];
var edits = ["source", "native-text", "native-shape", "mesh", "linked", "baked"];
function dependencies(assets, root, digestFile) {
  need8(Array.isArray(assets) && assets.length <= 500 && unique(assets.map((a) => a.id)), "Duplicate asset");
  const records = /* @__PURE__ */ new Map();
  for (const a of assets) {
    fields3(a, "id file sha256 kind");
    need8(token(a.id) && token(a.file) && hash2(a.sha256) && ["font", "recording", "art", "cache", "sound"].includes(a.kind), "Invalid asset");
    const path = join4(root, a.file);
    let error;
    try {
      if (!lstatSync2(path).isFile() || digestFile(path) !== a.sha256) error = "changed";
    } catch {
      error = "missing";
    }
    records.set(a.id, { ...a, state: error ?? "available" });
  }
  return records;
}
function planShot(shot, spec, scene, assets, caps) {
  fields3(spec, "id objects assets need effects prefer alpha color");
  const { objects, assets: ids = [], need: requires = ["movie"], effects = [], prefer = [], alpha = "opaque", color = "sdr-default" } = spec;
  need8(
    unique(ids) && ids.every((k) => assets.has(k)) && unique(requires) && requires.length > 0 && requires.every((k) => outputs.includes(k)) && unique(effects) && effects.every(token) && unique(prefer) && prefer.every((k) => ["ae", "blender", "code"].includes(k)) && ["opaque", "straight", "premultiplied"].includes(alpha) && ["sdr-default", "rec709", "srgb", "linear"].includes(color),
    "Invalid assets, format or promises for " + shot.id
  );
  need8(Array.isArray(objects) && objects.length && unique(objects.map((o) => o.id)), "Declare each shot object once");
  const referenced = objects.map((o) => {
    fields3(o, "id role edit");
    const found = scene.objects.find((item) => item.id === o.id);
    need8(found && roles.includes(o.role) && edits.includes(o.edit), "Unknown object, role or edit promise");
    return found;
  });
  const bound = ids.map((k) => assets.get(k));
  const attempts = choices.map((name2) => {
    const ae = name2.includes("ae"), blender = name2.includes("blender");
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
      if (fx === "native-type" && ae || fx === "cycles" && blender || fx === "paths" || fx === "linked-media" || ["extract", "passage", "solid"].includes(fx) && name2 === "code") continue;
      reasons.push("Unsupported effect " + fx);
    }
    const controls = objects.map(({ id: id5, role, edit }) => {
      let control = role === "footage" ? "linked" : role === "model" && blender ? "mesh" : role === "type" && ae ? "native-text" : role === "graphic" && ae ? "native-shape" : "source";
      if (edit !== "source" && edit !== "baked" && edit !== control) reasons.push(id5 + " requires " + edit);
      if (role === "footage" && edit === "source") reasons.push(id5 + " is linked footage");
      if (edit === "baked") control = "baked";
      const owner = role === "footage" ? "media" : control === "mesh" ? "blender" : control.startsWith("native-") ? "ae" : name2 === "blender" ? "blender" : "code";
      return { id: id5, role, owner, control, linkedInAe: ae && ["blender", "code", "media"].includes(owner) };
    });
    const used = ["code", ...blender ? ["blender"] : [], ...ae ? ["ae"] : []];
    const score = prefer.reduce((s, k, i) => s + (used.includes(k) ? 10 * (prefer.length - i) : 0), 0) - used.length;
    return { name: name2, score, used, controls, reasons };
  });
  const selected = attempts.filter((a) => !a.reasons.length).sort((a, b) => b.score - a.score)[0];
  const { rate, audioHz } = scene.format;
  const samples = shot.span.map((f) => Math.round(f * audioHz * rate[1] / rate[0]));
  const relevant = (scene.events ?? []).filter((e) => e.span[0] < shot.span[1] && e.span[1] > shot.span[0]);
  const signature = digest5({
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
  return { id: shot.id, span: shot.span, samples, signature, assets: bound, requires, effects, alpha, color, route: route2, rejected };
}
function route(work, caps, { root = ".", digestFile, previous } = {}) {
  checkInventory(caps);
  fields3(work, "schema scene shots assets preserve");
  need8(work.schema === 1, "Invalid route request");
  const { scene, shots, assets = [], preserve = [] } = work;
  checkScene(scene);
  need8(
    Array.isArray(shots) && shots.length === scene.shots.length && shots.every((s, i) => s.id === scene.shots[i].id),
    "Use every scene shot in order"
  );
  const files = dependencies(assets, root, digestFile);
  if (previous) {
    verify(previous, "route");
    need8(previous.id === scene.id, "Cannot reuse a different project");
    need8(previous.scope === "simulation" === (caps.scope === "simulation"), "Keep simulated and local decisions separate");
    for (const prior of previous.shots.filter((s) => s.approval)) {
      const pin = preserve.find((p) => p.id === prior.id);
      need8(
        pin && pin.approval === prior.approval && pin.sha256 === prior.artifact.sha256,
        "Keep the existing approval and artifact or start a separate proposal"
      );
    }
  }
  need8(Array.isArray(preserve) && unique(preserve.map((p) => p.id)) && preserve.every((p) => shots.some((s) => s.id === p.id)), "Unknown preserved shot");
  const decisions = scene.shots.map((shot, i) => {
    const decision = planShot(shot, shots[i], scene, files, caps);
    const prior = previous?.shots.find((r) => r.id === shot.id);
    const keep = preserve.find((p) => p.id === shot.id);
    if (keep) {
      fields3(keep, "id file sha256 approval");
      need8(prior?.route && token(keep.file) && hash2(keep.sha256) && label2(keep.approval), "Provide a previous route, artifact hash and approval");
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
  return seal(structuredClone({
    schema: 1,
    kind: "route",
    id: scene.id,
    sceneHash: digest5(scene),
    requestHash: digest5(work),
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
  need8(caps.scope !== "simulation" && plan.scope !== "simulation", "Simulations cannot run");
  const now = route(work, caps, context);
  need8(
    plan.hash === now.hash && plan.status === "planned" && plan.shots.every((s, i) => !["hold", "preserve"].includes(s.state) && s.route?.name === expected && s.signature === now.shots[i]?.signature && same(s.route, now.shots[i].route)),
    "Route changed or unavailable. Keep approved work and replan affected shots."
  );
}

// ../studio/draw.mjs
var need9 = (ok, why) => {
  if (!ok) throw new TypeError(why);
};
var run3 = (cmd, args) => execFileSync3(cmd, args, { timeout: 18e4, maxBuffer: 64e6, stdio: ["ignore", "pipe", "pipe"] });
function tools() {
  const check3 = (cmd, flag) => String(run3(cmd, ["-hide_banner", flag]));
  const encoders = check3("ffmpeg", "-encoders"), filters = check3("ffmpeg", "-filters");
  const missing = ["libx264", "aac", "mjpeg", "pcm_s16le"].filter((name2) => !encoders.split(/\s+/).includes(name2));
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
function selectVoice(wav, { samples, channels, rate }, [start, end]) {
  const time = (f) => Math.round(f * 48e3 * rate[1] / rate[0]);
  const input2 = readPcm16(wav, 48e3, samples);
  need9(input2.channels === channels, "Dialogue layout changed");
  const frames = time(end - start);
  const data = new Int16Array(frames * channels);
  for (let i = 0; i < frames; i++) {
    const src = Math.min(time(start) + i, time(end) - 1);
    for (let c = 0; c < channels; c++) data[i * channels + c] = input2.pcm.readInt16LE(2 * (src * channels + c));
  }
  return writePcm16(data, 48e3, channels);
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
  function part(name2) {
    if (!names.includes(name2)) names.push(name2);
    object = names.indexOf(name2);
  }
  function mark(name2, p) {
    anchors[name2] = p;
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
        return spokes.map((s, i) => vertex(add(base, s, radius), dir2[i]));
      };
      const [r0, h0] = profile[j - 1], [r1, h1] = profile[j];
      const r = h1 - h0, axial = r0 - r1;
      const dir2 = spokes.map((s) => unit(add(mul(s, r), axis, axial)));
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
    const [w, h, d] = size.map((s) => s / 2), deep2 = cross(right, axis);
    const rad2 = Math.min(w, d, radius), bev = Math.min(rad2 * 0.9, h * 0.8, bevel);
    const pos = (x, y, z) => add(add(mul(right, x), axis, y), deep2, z);
    const outline2 = [];
    for (let i = 0; i < 4; i++) {
      const x = (i === 0 || i === 3 ? 1 : -1) * (w - rad2), z = (i < 2 ? 1 : -1) * (d - rad2);
      const steps = rad2 > 0.04 ? 7 : 2;
      for (let j = 0; j <= steps; j++) {
        const t = (i + j / steps) * Math.PI / 2;
        outline2.push([x, z, Math.cos(t), Math.sin(t)]);
      }
    }
    const ring = (dy, r, tilt) => outline2.map(([x, z, nx, nz]) => vertex(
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
  function label3(str, origin, x, up2, height, mat, weight = 0.132) {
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
  return { points, faces, names, anchors, part, mark, rod, block, revolve, polygon, label: label3 };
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
  for (const [aa, bb, cc, mat, id5] of mesh.faces) {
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
        ids[k] = id5;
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
function probe2(mesh, view, w, h) {
  const { project } = camera(view.eye, view.target, 1, h / w, view.focal, view.shift);
  const points = mesh.points.map(([point]) => project(point));
  return Object.fromEntries(Object.entries(mesh.anchors).map(([id5, point]) => {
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
    return [id5, mesh.names[part]];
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
        const shade2 = r < 24 ? shadeAt(x, y, t, 0.016) * sat((24 - r) * 0.125) : 0;
        if (shade2 > 0.5) floorShadow++;
        const lightPool = 1 / (1 + 0.19 * r);
        const foot = 1 / (1 + 0.13 * r ** 4);
        const a2 = (1 - shade2 * 0.57) * (1 - 0.79 * foot);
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
      const shade = ndl > 0.01 ? shadeAt(x, y, t, 0.018 + 0.037 * (1 - ndl)) : 0;
      if (shade > 0.6) occluded++;
      const material = materials[mat[k]], m = material[3], rough = material[4];
      const invView = 1 / Math.sqrt(1 + sx * sx + sy * sy);
      const rx = 2 * facing * a - vx * invView, ry = 2 * facing * b - vy * invView, rz = 2 * facing * c - vz * invView;
      const fresnel = (1 - facing) ** 4;
      const rim = sat(0.51 * a + 0.45 * b - 0.73 * c);
      const key = sat(rx * light[0] + ry * light[1] + rz * light[2]);
      const bounce = 0.32 + 0.18 * b + 0.07 * rim;
      const direct2 = ndl * (1 - shade * 0.81);
      const stripe = sat(1 - Math.abs(rx + 0.64) / (rough * 0.46 + 0.089)) * sat(0.69 + 0.68 * ry);
      const strip2 = sat(1 - Math.abs(rz + 0.47) / (0.085 + rough * 0.3)) * sat(rx + 0.6);
      const glint = key ** (12 + 100 * (1 - rough)) * (1 - shade * 0.88);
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
      const reflect = m * (metallic + 0.45 * direct2) + (0.68 * direct2 + bounce) * (1 - m);
      const value = material[5] !== void 0 ? Math.max(material[5], ambient * reflect) : stage && (mat[k] === 8 || mat[k] === 10 || mat[k] === 4 && y > 2) ? Math.max(0.97, ambient * reflect) : ambient * reflect;
      const highlight = glint * (126 + 90 * m) + (1 - rough) * ((stripe + strip2) * 43 + fresnel * 92) + rim ** 4 * 41;
      let texture = grain * (3 + 6 * rough) + m * Math.sin(y * 1592 + x * 0.5) * 2;
      if (material[6] === "wood") {
        const line4 = 19 * x + Math.sin(t * 2 + x * 0.34) * 1.2 + 2 * Math.cos(7 * t - 0.85 * x);
        texture += Math.sin(line4) * 3 + Math.sin(5 * line4) * 2 + Math.cos(19 * line4) * 2;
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
  const rays = mesh.checkRays ? probe2(mesh, view, w, h) : null;
  const landmarks2 = Object.fromEntries(Object.entries(mesh.anchors).map(([name2, p]) => {
    const [u, v, q] = cam.project(p), i = Math.floor(v) * w + Math.floor(u);
    return [name2, {
      world: p,
      screen: [u / w, v / h],
      depth: 1 / q,
      front: u >= 0 && v >= 0 && u < w && v < h ? mesh.names[ids[i]] : null,
      ...rays ? { ray: rays[name2] } : {}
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
var ink3 = 5;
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
function check2(g, center, right, vertical, scale2, material) {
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
  const { part, rod, revolve, block, mark, label: label3 } = g;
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
  for (let j = 0; j < 3; j++) block([-0.72, paper3 + 2e-3, 0.81 - 0.056 * j], [0.16 + 0.06 * j, 4e-3, 0.016], ink3, 0, 0);
  for (let j = 0; j < 18; j++) block([0.39 + 0.022 * j, paper3 + 3e-3, 0.83], [j % 2 ? 0.014 : 7e-3, 5e-3, 0.17], ink3, 0, 0);
  if (p.f >= job.hit) {
    part("imprint");
    label3(job.title, [0, paper3 + 2e-3, 0.215], X, up, Math.min(0.188, 1.27 / job.title.length), red, 0.17);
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
  const { rod, part, revolve, mark, label: label3, polygon } = g;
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
    rod(at(t, i % 3 ? 0.999 : 0.9), at(t, 1.101), i % 3 ? 7e-3 : 0.014, i === 0 ? red : ink3, 6);
  }
  for (let j = 0; j < 8; j++) {
    const t = j * tau3 / 8, r = j % 2 ? 0.46 : 0.689;
    polygon([at(t, r), at(t - 0.69, 0.16), at(t, 0)], Y, ink3);
    polygon([at(t, r), at(t + 0.69, 0.16), at(t, 0)], Y, brass);
  }
  for (let j = 0; j < 4; j++) label3("NESW"[j], at(j * tau3 / 4, 0.801, 0.513), X, up, 0.122, j ? ink3 : red);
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
  label3(job.title, add(lid, y, 0.239), X, mul(z, -1), Math.min(0.23, 1.52 / job.title.length), ivory);
  mark("cap", add(lid, y, 0.239));
  part("inside");
  rod(add(lid, y, 1e-3), add(lid, y, 4e-3), 1.235, enamel, 84);
  for (const r of [0.73, 0.79, 1.13]) {
    revolve(lid, y, [[r, -3e-3], [r + 0.019, -3e-3], [r + 0.019, 2e-3]], metal, 72);
  }
  check2(g, add(lid, y, -0.015), X, z, 0.94, metal);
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
function variation(seed, id5) {
  let n = seed | 0;
  for (const ch of id5) n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
  n = Math.imul(n ^ n >>> 16, 73244475);
  return ((n ^ n >>> 16) >>> 0) / 4294967296;
}
function body(spec) {
  const { material, seed, id: id5, hit } = spec;
  if (!Object.hasOwn(masses, material) || typeof id5 !== "string" || !id5 || !Number.isSafeInteger(seed) || !Number.isSafeInteger(hit) || hit < 0)
    throw new TypeError("An action needs an ID, integer seed, material and contact frame.");
  return { mass: masses[material], phase: variation(seed, id5) };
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
var need10 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var integer4 = (v, a, b) => Number.isSafeInteger(v) && v >= a && v <= b;
var shape = (o, k) => need10(o && Object.getPrototypeOf(o) === Object.prototype && Object.keys(o).every((n) => k.split(" ").includes(n)), "Expected " + k);
function flightPlan(job) {
  shape(job, "schema id revision world width height frames span first stops home finish order signs focus sheets quotes");
  const { schema, id: id5, revision, world, width, height, frames, span, first, stops, home, finish, order, signs, focus } = job;
  const paper3 = world === "archive";
  need10(schema === 1 && typeof id5 === "string" && /^[a-z][a-z0-9-]{0,49}$/.test(id5) && integer4(revision, 1, 9999) && ["archive", "garden"].includes(world), "Use a versioned flight");
  need10(integer4(width, 360, 1280) && width % 2 === 0 && integer4(height, 360, 1280) && height % 2 === 0 && (span ? width * 16 === height * 9 : width * 9 === height * 16) && integer4(frames, 200, 450), "Use 9:16 with a presenter or 16:9 without one");
  if (span) need10(Array.isArray(span) && span.length === 2 && integer4(span[0], 0, 99999) && span[1] === span[0] + frames && Number.isFinite(focus) && focus >= 0 && focus <= 1, "Select the source and crop");
  need10(integer4(first, 30, 100) && Array.isArray(stops) && stops.length === 2 && integer4(stops[0], first + 35, frames) && integer4(stops[1], stops[0] + 58, frames) && integer4(home, stops[1] + 64, frames - 40), "Leave time for travel, readings and the return");
  const roles2 = paper3 ? ["line", "page"] : ["water", "sun"];
  if (paper3) need10(integer4(job.sheets, 2, 40) && integer4(job.quotes, 1, 10), "Declare the page and quotation counts");
  else need10(job.quotes === void 0 && job.sheets === void 0, "Use counts on the report only");
  need10(Array.isArray(order) && order.length === 2 && roles2.every((k) => order.includes(k)), "Use both stations once");
  shape(signs, ["start", ...roles2, "end"].join(" "));
  for (const key of ["start", ...roles2, "end"]) {
    const pair = signs[key];
    need10(Array.isArray(pair) && pair.length === 2 && pair.every((s) => printable(s) && s.length <= 11), "Two short lines per screen");
  }
  if (paper3) {
    const start2 = (signs.start.join(" ").match(/[0-9]+/g) ?? []).join();
    const end = (signs.end.join(" ").match(/[0-9]+/g) ?? []).join();
    need10(
      [String(job.sheets), [job.sheets, job.quotes].join()].includes(start2) && end === String(job.quotes),
      "Match the screen and the visible count"
    );
  }
  shape(finish, "paint alloy");
  for (const s of [finish.paint, finish.alloy]) need10(typeof s === "string" && /^#[a-f0-9]{6}$/i.test(s), "Supply paint and metal colors");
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
    scene: { schema, id: id5, revision, format: format2, objects, events, shots, style: finish },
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
var ink4 = 5;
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
function sign(g, x, copy2, reveal, archive, active, count) {
  const { part, block, label: label3, mark, rod } = g;
  part("station-" + x);
  const line4 = (s, y, max, m) => label3(s, [x, y, -0.65], X, Y, Math.min(max, 2.55 / s.length), m, 0.16);
  for (const dx of [-1.25, 1.25]) {
    rod([x + dx, 0.01, -1], [x + dx, 3.12, -1], 0.079, alloy, 12);
    rod([x + dx, 0.01, -1], [x + dx, 0.12, -1], 0.22, paint, 18, 0.02);
  }
  block([x, 2.71, -0.87], [3.18, 1.52, 0.348], paint, 0.16, 0.06);
  block([x, 2.71, -0.694], [3.02, 0.052, 1.395], alloy, archive ? 0.106 : 0.372, 0.011, Z);
  block([x, 2.71, -0.66], [2.927, 0.016, 1.295], ink4, archive ? 0.084 : 0.35, 3e-3, Z);
  if (reveal > 0) {
    line4(copy2[0], 2.993, 0.273, archive ? cyan : leaf);
    line4(copy2[1], 2.506, 0.407, paper2);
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
  const { rod, block, part, mark, label: label3, revolve } = g;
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
    const id5 = (archive ? ["line", "page"] : ["water", "sun"])[i];
    const c = state.includes(id5) ? i ? gold : cyan : dark;
    rod([x - 0.139 + i * 0.278, 0.51 + lift, 0.885], [x - 0.139 + i * 0.278, 0.51 + lift, 0.907], 0.052, c, 18);
  }
  if (archive) {
    part("card");
    block([x, 0.749, 0.23], [1.6, 0.22, 0.992], dark, 0.115, 0.034);
    const thickness = 0.26 / job.sheets;
    for (let j = 0; j < job.sheets; j++) block([x + 6e-3 * Math.sin(j * 32), 0.86 + (j + 0.5) * thickness, 0.23], [1.49, thickness, 0.91], paper2, 0.012, 0);
    for (let i = 0; i < 2; i++) {
      const id5 = i ? "page" : "line", u = x + (i ? 0.32 : -0.32);
      if (state.includes(id5)) {
        label3(i ? "PAGE" : "LINE", [u, 1.122, 0.23], X, back, 0.117, ink4, 0.158);
        block([u, 1.124, 0.383], [0.486, 6e-3, 0.036], i ? red2 : paint, 2e-3, 1e-3);
      }
    }
    const quantity = job.quotes, plural = quantity === 1 ? "" : "S";
    const status = state.length === 2 ? quantity + " CITED" : state.includes("line") ? quantity + " QUOTE" + plural : f >= job.first ? quantity + " POINT" + plural : "REPORT";
    label3(status, [x, 0.747, 0.732], X, Y, 0.142, paper2);
    mark("stock", [x, 1.12, 0.23]);
  } else {
    part("pot");
    revolve([x, 0.64, 0.187], Y, [[0, 0], [0.326, 0], [0.403, 0.338], [0.444, 0.36], [0.444, 0.434], [0.343, 0.434], [0.343, 0.389], [0, 0.389]], clay, 40);
    rod([x, 1.027, 0.187], [x, 1.038, 0.187], 0.349, ink4, 36);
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
var here = fileURLToPath2(import.meta.url);
var need11 = (v, m) => {
  if (!v) throw new TypeError(m);
};
var int = (v, a, b) => Number.isSafeInteger(v) && v >= a && v <= b;
var get2 = (p) => JSON.parse(readFileSync3(p));
var digest6 = (p) => sha(readFileSync3(p));
var save4 = (p, x) => writeFileSync3(p, Buffer.isBuffer(x) ? x : print(x), { flag: "wx", mode: 384 });
var ff = (args) => execFileSync4("ffmpeg", ["-nostdin", "-loglevel", "error", "-xerror", "-n", ...args], { timeout: 18e4, maxBuffer: 16e6 });
var fields4 = (a, list2) => need11(a && Object.getPrototypeOf(a) === Object.prototype && Object.keys(a).every((k) => list2.split(" ").includes(k)), "Expected " + list2);
function volumePlan(job) {
  if (job.world) return seal({ schema: 1, kind: "flight", ...flightPlan(job) });
  fields4(job, "schema id revision object width height frames hit bounce orbit finish title");
  const { schema, id: id5, revision, object, width, height, frames, hit, bounce, orbit, finish, title: title2 } = job;
  need11(schema === 1 && typeof id5 === "string" && /^[a-z][a-z0-9-]{0,49}$/.test(id5) && int(revision, 1, 99999) && ["press", "compass"].includes(object), "Choose a versioned mechanism");
  need11(int(width, 180, 1080) && width % 6 === 0 && width * 4 === height * 3 && int(frames, 80, 300) && int(hit, 36, frames - 25) && Number.isFinite(bounce) && bounce >= 0 && bounce <= 0.4, "Check 3:4 dimensions, hit, bounce and duration");
  need11(Array.isArray(orbit) && orbit.length === 2 && orbit.every((a) => Number.isFinite(a) && Math.abs(a) <= 720) && Math.abs(orbit[1] - orbit[0]) <= 400, "Use a single orbit in degrees");
  fields4(finish, "paint alloy");
  need11([finish.paint, finish.alloy].every((s) => typeof s === "string" && /^#[0-9a-f]{6}$/i.test(s)), "Choose paint and alloy in hex");
  need11(typeof title2 === "string" && /^[A-Z0-9][A-Z0-9 -]{0,8}$/.test(title2) && title2 === title2.trim(), "Supply a 1 to 9 character label");
  const parts = object === "press" ? ["feet", "base", "card", "imprint", "tower", "rear", "bridge", "die", "piston", "spring", "arm"] : ["case", "dial", "needle", "hinge", "lid", "outside", "inside"];
  const objects = parts.map((id6) => ({ id: id6, kind: "mesh", assembly: object, ...["imprint", "outside"].includes(id6) ? { title: title2 } : {} }));
  const event = { id: "impact", object: object === "press" ? "die" : "lid", verb: "stamp", hit, span: [hit - 17, frames], cue: object === "press" ? "wood" : "metal" };
  const format2 = { width, height, frames, rate: [30, 1], audioHz: 48e3, channels: 1, samples: frames * 1600 };
  const scene = { schema, id: id5, revision, format: format2, objects, events: [event], style: finish, shots: [{ id: "orbit", span: [0, frames], orbit, bounce }] };
  return seal({ schema: 1, kind: "mechanism", scene, contacts: [], hits: [{ ...event, f: hit, sample: hit * 1600 }] });
}
function solidFrame(job, f, scale2 = 1) {
  need11(int(f, 0, job.frames - 1) && [1, 2].includes(scale2), "Check frame and sampling");
  const assemble = job.world ? place : construct;
  const { mesh, pose: center, materials } = assemble(job, f);
  const w = job.width * scale2, h = job.height * scale2;
  const { stats, pixels } = photograph(mesh, materials, center.view, w, h);
  const [x, y, r, b] = stats.bounds;
  if (job.world) {
    const carrier = stats.landmarks.carrier;
    need11(
      carrier.front === "carrier" && carrier.screen[1] > center.shift * 2 && carrier.screen[1] < 1,
      "Lost the carrier at frame " + f
    );
  } else need11(x >= 0 && y >= 0 && r <= 1 && b <= 1, "Silhouette clipped at frame " + f + ". Adjust the orbit.");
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
async function* framesOf(job, evidence) {
  const count = Math.min(5, Math.max(1, availableParallelism() - 1));
  const workers = [];
  const start = (worker, f) => new Promise((resolve9) => {
    const finish = (reply) => {
      worker.off("error", fail);
      worker.off("exit", exit);
      worker.off("message", finish);
      resolve9(reply);
    };
    const fail = (error) => finish({ error }), exit = (code) => fail(Error("Frame worker stopped " + code));
    worker.once("message", finish);
    worker.once("error", fail);
    worker.once("exit", exit);
    worker.postMessage(f);
  });
  try {
    const pending = [];
    for (let i = 0; i < count; i++) {
      const worker = new Worker(new URL(import.meta.url), { workerData: { kind: "volume", job } });
      workers.push(worker);
      pending.push(start(worker, i));
    }
    for (let f = 0; f < job.frames; f++) {
      const i = f % count, reply = await pending[i];
      if (reply.error) throw reply.error;
      need11(reply.evidence.f === f, "Out of order frame");
      evidence.push(reply.evidence);
      if (f + count < job.frames) pending[i] = start(workers[i], f + count);
      yield reply.pixels;
    }
  } finally {
    await Promise.all(workers.map((w) => w.terminate()));
  }
}
function composite(job, source) {
  const scale2 = "scale=iw/2:ih/2:flags=lanczos,format=yuv420p";
  if (!source) return ["-vf", scale2];
  const { width, height, span: [a, b], focus, first, home } = job;
  const h = 2 * Math.round(0.22 * height), y = 2 * Math.round(focus * (height - h) / 2);
  function ease(start, length) {
    const v = "clip((n-1-(" + start + "))/" + length + ",0,1)";
    return "pow(" + v + ",3)*(10+" + v + "*(-15+6*" + v + "))";
  }
  const reveal = ease(first - 9, 28) + "-(" + ease(home - 5, 23) + ")";
  const filter = "[0:v]" + scale2 + "[set];[2:v]trim=start_frame=" + a + ":end_frame=" + b + ",setpts=PTS-STARTPTS,crop=" + [width, h, 0, y].join(":") + ",format=yuv420p[host];[set][host]overlay=x=0:y='-" + h + "*(" + reveal + ")':shortest=1[final]";
  return ["-protocol_whitelist", "file", "-f", "mov", "-i", source, "-filter_complex", filter, "-map", "[final]", "-map", "1:a"];
}
async function movie(job, soundPath, master2, review, source) {
  const encoder = spawn3(
    "ffmpeg",
    [
      "-nostdin",
      "-v",
      "error",
      "-xerror",
      "-n",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgb24",
      "-s",
      job.width * 2 + "x" + job.height * 2,
      "-framerate",
      "30",
      "-i",
      "pipe:0",
      "-f",
      "wav",
      "-i",
      soundPath,
      ...composite(job, source),
      "-threads",
      "4",
      "-c:v",
      "libx264",
      "-g",
      "1",
      "-qp",
      "14",
      "-preset",
      "veryfast",
      "-c:a",
      "pcm_s16le",
      "-movie_timescale",
      "48000",
      master2
    ],
    { stdio: ["pipe", "ignore", "pipe"], timeout: 3e5 }
  );
  let errors = "";
  encoder.stderr.on("data", (s) => {
    errors = (errors + s).slice(-1200);
  });
  const done = new Promise((ok, fail) => {
    encoder.once("error", fail);
    encoder.once("close", (s) => s === 0 ? ok() : fail(Error("Encoding stopped. " + errors)));
  });
  const evidence = [];
  try {
    await Promise.all([pipeline2(framesOf(job, evidence), encoder.stdin), done]);
  } finally {
    if (encoder.exitCode === null) encoder.kill();
  }
  const mov = ["-protocol_whitelist", "file", "-f", "mov", "-i"];
  const pcm = ff([...mov, master2, "-vn", "-f", "s16le", "pipe:1"]);
  need11(pcm.equals(readPcm16(readFileSync3(soundPath), 48e3, job.frames * 1600).pcm), "PCM drift");
  ff([
    ...mov,
    master2,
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
    "-b:a",
    "160k",
    "-movflags",
    "+faststart",
    "-movie_timescale",
    "48000",
    review
  ]);
  const info = JSON.parse(execFileSync4("ffprobe", ["-v", "error", "-count_frames", "-show_streams", "-of", "json", review]));
  const video = info.streams.find((s) => s.codec_type === "video"), audio = info.streams.find((s) => s.codec_type === "audio");
  need11(Number(video.nb_read_frames) === job.frames && video.width === job.width && video.height === job.height && video.avg_frame_rate === "30/1" && Number(audio.sample_rate) === 48e3 && Number(audio.start_time) === 0, "Delivery clock drift");
  return evidence;
}
var volumeUsage = "volume scene.json new-folder | flight scene.json new-folder [cut] | revolve bundle new-folder [revised.json]";
function dialogueFor(job, root, plan) {
  need11(root, "Provide the checked cut for the presenter");
  const at = (n) => join5(root, n);
  const receipt = get2(at("receipt.json")), map = get2(at("map.json"));
  verify(receipt, "rough-cut");
  verify(map, "cut");
  const names = ["rough.mov", "voice.wav", "map.json", "receipt.json"];
  const check3 = () => need11(names.slice(0, -1).every((n) => digest6(at(n)) === receipt.outputs[n]) && get2(at("receipt.json")).hash === receipt.hash, "Changed source assets");
  check3();
  const { format: format2 } = map, [a, b] = job.span;
  need11(
    receipt.mapHash === map.hash && map.sourceHash === receipt.sourceHash && format2.width === job.width && format2.height === job.height && format2.rate.join() === "30,1" && format2.audioHz === 48e3 && format2.frames >= b && !map.screens.some((s) => s.cut[0] < b && s.cut[1] > a) && !job.span.some((f) => map.words.some((w) => w.f < f && w.end > f)),
    "Use a matching 30 fps rough cut without divided words or screen inserts"
  );
  const dialogue = selectVoice(readFileSync3(at("voice.wav")), map.format, job.span);
  const words = map.words.filter((w) => w.f >= a && w.end <= b).map((w, i) => ({ id: "word-" + i, f: w.f - a, text: w.w }));
  const { hash: hash3, ...base } = plan;
  const linked = seal({ ...base, scene: {
    ...plan.scene,
    sourceHash: receipt.hash,
    words,
    format: { ...plan.scene.format, channels: format2.channels }
  } });
  function stage(out) {
    mkdirSync3(out, { mode: 448 });
    for (const name2 of names) copyFileSync(at(name2), join5(out, name2), constants2.COPYFILE_EXCL);
    check3();
    need11(names.every((name2) => digest6(at(name2)) === digest6(join5(out, name2))), "Changed cut during copy");
    return join5(out, "rough.mov");
  }
  return { dialogue, plan: linked, stage, source: receipt.hash };
}
async function volumeCommand(cmd, args) {
  const start = performance.now(), [file, out, edit] = args, replay = cmd === "revolve";
  need11(args.length === 2 || (replay || cmd === "flight") && args.length === 3, volumeUsage);
  const job = get2(replay ? edit ?? join5(file, "scene.json") : file), base = volumePlan(job);
  need11(replay || cmd === "flight" === !!job.world && (!job.world || !!job.span === !!edit), volumeUsage);
  const engine2 = digest6(here), code = tools(), caps = inventory(code);
  const previous = replay ? get2(join5(file, "delivery.json")) : null;
  if (replay) {
    verify(previous, "volume");
    need11(
      previous.engine === engine2 && code.hash === previous.tools.hash && previous.outputs["scene.json"] === digest6(join5(file, "scene.json")),
      "Changed source or engine. Use the packaged scene and renderer."
    );
    need11(!edit || job.id === previous.id && job.revision > previous.revision, "Advance the same project revision");
    const original = get2(join5(file, "scene.json"));
    need11(job.world === original.world, "Keep the same flight or create a separate project");
    if (job.world && edit && job.order.join() !== original.order.join()) {
      const { revision, order, ...unchanged } = original;
      const { revision: next, order: newOrder, ...wanted } = job;
      need11(JSON.stringify(unchanged) === JSON.stringify(wanted), "Change only the order for a protected reversal");
    }
  }
  const take = job.span ? dialogueFor(job, replay ? join5(file, "input") : edit, base) : null;
  if (previous) need11(
    (previous.source ?? null) === (take?.source ?? null) && (!take || get2(join5(file, "scene.json")).span.join() === job.span.join()),
    "Keep the approved source and selection"
  );
  const plan = take?.plan ?? base;
  const objects = plan.scene.objects.map(({ id: id5, kind }) => ({ id: id5, role: kind === "mesh" ? "model" : kind, edit: kind === "footage" ? "linked" : "source" }));
  const work = { schema: 1, scene: plan.scene, shots: plan.scene.shots.map(({ id: id5 }) => ({ id: id5, effects: ["solid"], objects })) };
  const routing = route(work, caps);
  requireRoute(routing, work, caps, "code");
  const track = sound(plan, { dialogue: take?.dialogue, edits: Object.fromEntries(plan.hits.map((h) => [h.id, { gainDb: job.world ? -15 : -4 }])) });
  const at = (name2) => join5(out, name2);
  mkdirSync3(out, { mode: 448 });
  mkdirSync3(at("stems"), { mode: 448 });
  copyFileSync(here, at("finish.mjs"), constants2.COPYFILE_EXCL);
  save4(at("scene.json"), job);
  save4(at("route.json"), routing);
  save4(at("stems/mix.json"), track.manifest);
  for (const [name2, bytes2] of Object.entries(track.files)) save4(at("stems/" + name2), bytes2);
  const records = await movie(job, at("stems/" + track.manifest.master.file), at("master.mov"), at("review.mp4"), take?.stage(at("input")));
  if (previous && edit && job.world && job.order.join() !== get2(join5(file, "scene.json")).order.join()) {
    const filePath = join5(file, "geometry.json");
    need11(digest6(filePath) === previous.outputs["geometry.json"], "Changed flight evidence");
    const old = get2(filePath).frames;
    need11(records.slice(0, job.first).every((r, i) => r.raw === old[i]?.raw), "Protected opening changed");
  }
  save4(at("geometry.json"), { schema: 1, format: plan.scene.format, space: "right-handed, Y up, +Z front", frames: records });
  const names = ["scene.json", "route.json", "geometry.json", "master.mov", "review.mp4", "stems/mix.json", ...Object.keys(track.files).map((n) => "stems/" + n)];
  const outputs2 = Object.fromEntries(names.map((n) => [n, digest6(at(n))]));
  need11(digest6(here) === engine2 && digest6(at("finish.mjs")) === engine2, "Engine changed during the render");
  const delivery = seal({
    schema: 1,
    kind: "volume",
    engine: engine2,
    tools: code,
    id: job.id,
    revision: job.revision,
    format: plan.scene.format,
    ...take ? { source: take.source } : {},
    outputs: outputs2
  });
  if (previous && !edit) need11(delivery.hash === previous.hash, "Rebuild drift. Keep the earlier result.");
  save4(at("delivery.json"), delivery);
  return { movie: resolve5(at("review.mp4")), hash: delivery.hash, frames: job.frames, ms: Math.round(performance.now() - start) };
}

// ../studio/transfer.mjs
import { join as join6, resolve as resolve6 } from "node:path";
import { readFileSync as readFileSync4, writeFileSync as writeFileSync4, mkdirSync as mkdirSync4, lstatSync as lstatSync3, realpathSync, readdirSync as readdirSync2 } from "node:fs";
import { fileURLToPath as fileURLToPath3 } from "node:url";
import { execFileSync as execFileSync5 } from "node:child_process";
var need12 = (ok, m) => {
  if (!ok) throw new Error(m);
};
var get3 = (p) => JSON.parse(readFileSync4(p));
var save5 = (p, data) => writeFileSync4(p, data, { flag: "wx", mode: 384 });
var digest7 = (p) => sha(readFileSync4(p));
var round = (x) => Math.round(x * 1e6) / 1e6;
var vec = (p) => p.map(round);
var types = ["blender", "ae", "blender-ae"];
var transferUsage = "transfer volume-folder blender|ae|blender-ae new-folder | plate-press transfer-folder new-folder | bind-press transfer-folder saved.aep sha256 new-request.json [original-transfer]";
function split({ names, points, faces }, base) {
  const parts = {};
  for (const [a, b, c, mat, index] of faces) {
    const name2 = names[index];
    if (base && !["die", "piston", "spring", "arm"].includes(name2)) continue;
    const part = parts[name2] ??= { ids: /* @__PURE__ */ new Map(), xyz: [], tris: [] };
    const ids = [a, b, c].map((i) => {
      if (!part.ids.has(i)) {
        part.ids.set(i, part.xyz.length);
        part.xyz.push(vec(points[i][0]));
      }
      return part.ids.get(i);
    });
    if (!base) {
      const [[p, n], [q], [r]] = [points[a], points[b], points[c]];
      const normal = cross(add(q, p, -1), add(r, p, -1));
      if (dot(normal, normal) < 1e-18) continue;
      if (dot(normal, n) < 0) ids.reverse();
      part.tris.push([...ids, mat]);
    }
  }
  for (const part of Object.values(parts)) delete part.ids;
  return parts;
}
function transferPlan(job, target, caps) {
  const { scene } = volumePlan(job);
  need12(types.includes(target) && job.object === "press", "Only the press has specialist controls");
  const blender = target !== "ae", ae = target !== "blender";
  if (target === "ae") need12(job.orbit.every((a) => Math.abs(a) <= 45), "Keep the illustrated view within 45 degrees of the front");
  const objects = scene.objects.map(({ id: id5 }) => blender ? { id: id5, role: "model", edit: "mesh" } : id5 === "imprint" ? { id: id5, role: "type", edit: "native-text" } : { id: id5, role: "graphic", edit: "native-shape" });
  if (ae) {
    scene.objects.push({ id: "caption", kind: "type", title: job.title }, { id: "rule", kind: "path" });
    objects.push({ id: "caption", role: "type", edit: "native-text" }, { id: "rule", role: "graphic", edit: "native-shape" });
  }
  const work = { schema: 1, scene, shots: [{
    id: "orbit",
    objects,
    need: [...ae ? ["aep"] : [], ...blender ? ["blend"] : []],
    effects: [...ae ? ["native-type", "paths"] : [], ...blender ? ["cycles"] : []]
  }] };
  const selected = route(work, caps);
  requireRoute(selected, work, caps, target);
  return selected;
}
function pressData(job, blender) {
  volumePlan(job);
  need12(job.object === "press", "Expected a press");
  const { mesh, materials } = construct(job, job.hit);
  const parts = blender ? split(mesh) : null;
  const poses = [];
  for (let f = 0; f < job.frames; f++) {
    const { mesh: mesh2, pose: { view, gap, joint } } = construct(job, f);
    poses.push({ view, gap, joint, anchors: mesh2.anchors });
    if (!blender || f < job.hit - 17 || f > job.hit + 23) continue;
    const moving = split(mesh2, true);
    for (const [name2, { xyz }] of Object.entries(moving)) {
      need12(xyz.length === parts[name2].xyz.length, "Topology change on " + name2);
      (parts[name2].keys ??= []).push([f, xyz]);
    }
  }
  return { job, materials, poses, parts };
}
function checked(root, name2, expected) {
  const path = join6(root, name2);
  need12(lstatSync3(path).isFile() && realpathSync(path) === path && digest7(path) === expected, "Changed or missing " + name2);
  return path;
}
function transferCommand(cmd, args) {
  if (cmd === "bind-press") return bind2(args);
  if (cmd === "plate-press") return plateMovie(args);
  const [input2, target, out] = args;
  need12(args.length === 3 && types.includes(target), transferUsage);
  const root = realpathSync(input2), delivery = get3(join6(root, "delivery.json")), code = tools();
  verify(delivery, "volume");
  need12(code.hash === delivery.tools.hash, "Check tool versions");
  checked(root, "finish.mjs", delivery.engine);
  const job = get3(checked(root, "scene.json", delivery.outputs["scene.json"]));
  const mix2 = readFileSync4(checked(root, "stems/mix.wav", delivery.outputs["stems/mix.wav"]));
  const plan = transferPlan(job, target, inventory(code, { specialists: true }));
  need12(job.id === delivery.id && job.revision === delivery.revision, "Source revision mismatch");
  readPcm16(mix2, 48e3, job.frames * 1600);
  const bytes2 = JSON.stringify(pressData(job, target !== "ae"));
  const data = sha(bytes2), sound2 = sha(mix2), action = delivery.hash;
  const sources = { "action.json": bytes2, "mix.wav": mix2, "route.json": print(plan) };
  if (target !== "ae") {
    const author = true ? '"""Comp Room press. Run in background with --factory-startup, --disable-autoexec.\nUse -- build for a fresh scene or -- revise on the previous, verified .blend.\nReopen the result with -- render for the transparent beauty and ID plates.\n"""\nimport bpy\nimport hashlib\nimport json\nimport sys\nfrom pathlib import Path\nfrom mathutils import Vector\nfrom bpy_extras.object_utils import world_to_camera_view\n\nroot = Path(__file__).resolve().parent\nscene = bpy.context.scene\noutput = root / "press.blend"\nargs = sys.argv[sys.argv.index("--")+1:]\nsource = "__ACTION_HASH__"\nsound = "__MIX_HASH__"\n\n\ndef check(ok, why):\n    if not ok:\n        raise RuntimeError(why)\n\n\ndef digest(path):\n    check(path.is_file() and not path.is_symlink(), "Missing or indirect file")\n    return hashlib.sha256(path.read_bytes()).hexdigest()\n\n\ncheck(bpy.app.background and args in (["build"], ["revise"], ["render"], ["proof"]), "Use background mode and one command")\ncheck(digest(root/"action.json") == source and digest(root/"mix.wav") == sound, "Changed action or mix")\ndata = json.loads((root/"action.json").read_bytes())\njob, parts, poses = data["job"], data["parts"], data["poses"]\nlabels = ["Rubber", "Enamel", "Alloy", "Chrome", "Stock", "Ink", "Vermilion", "Brass"]\nrgb = {"base": (1,0,0), "feet": (1,0,0), "tower": (1,0,0), "bridge": (1,0,0), "rear": (1,0,0),\n       "die": (0,1,0), "piston": (0,1,0), "arm": (0,1,0), "spring": (0,1,0),\n       "imprint": (0,0,1), "card": (0,0,1)}\n\n\ndef at(v):\n    return Vector((v[0], -v[2], v[1]))\n\n\ndef link(name, block, p):\n    obj = bpy.data.objects.new(name, block)\n    scene.collection.objects.link(obj)\n    obj.location = p\n    return obj\n\n\ndef finish(i, create):\n    name = labels[i]\n    m = bpy.data.materials.new(name) if create else bpy.data.materials[name]\n    m.use_nodes = True\n    node = m.node_tree.nodes.get("Principled BSDF")\n    r,g,b,metal,rough = data["materials"][i]\n    m.diffuse_color = [pow(x/255, 2.2) for x in (r,g,b)] + [1]\n    node.inputs["Base Color"].default_value = m.diffuse_color\n    node.inputs["Metallic"].default_value = metal\n    node.inputs["Roughness"].default_value = rough\n\n\ndef part(name):\n    info = parts[name]\n    mesh = bpy.data.meshes.new(name)\n    mesh.from_pydata([at(v) for v in info["xyz"]], [], [f[:3] for f in info["tris"]])\n    for label in labels:\n        mesh.materials.append(bpy.data.materials[label])\n    mesh.polygons.foreach_set("material_index", [f[3] for f in info["tris"]])\n    mesh.update()\n    obj = link(name, mesh, (0,0,0))\n    obj.color = [*rgb[name],1]\n    if name == "imprint":\n        obj["label"] = job["title"]\n        for f, hidden in [(job["hit"]-1, True), (job["hit"], False)]:\n            obj.hide_render = hidden\n            obj.keyframe_insert("hide_render", frame=f)\n            obj.hide_viewport = hidden\n            obj.keyframe_insert("hide_viewport", frame=f)\n    if "keys" in info:\n        obj.shape_key_add(name="Contact", from_mix=False)\n        keys = mesh.shape_keys\n        keys.use_relative = False\n        for frame, xyz in info["keys"]:\n            key = obj.shape_key_add(name="Frame %03d" % frame, from_mix=False)\n            key.interpolation = "KEY_LINEAR"\n            key.data.foreach_set("co", [a for x,y,z in xyz for a in (x,-z,y)])\n            keys.eval_time = key.frame\n            keys.keyframe_insert("eval_time",frame=frame)\n\n\ndef animate():\n    cam = scene.camera\n    for i, pose in enumerate(poses):\n        view = pose["view"]\n        eye = at(view["eye"])\n        cam.location = eye\n        cam.rotation_euler = (at(view["target"])-eye).to_track_quat("-Z","Y").to_euler()\n        cam.data.lens = view["focal"]*36\n        for key in ("location","rotation_euler"):\n            cam.keyframe_insert(key,frame=i)\n        for name in ("contact", "stock", "handle", "hinge"):\n            obj = scene.objects[name]\n            obj.location = at(pose["anchors"][name])\n            obj.keyframe_insert("location",frame=i)\n\n\ndef build():\n    check(not bpy.data.filepath, "Start with factory settings and no input file")\n    bpy.ops.wm.read_factory_settings(use_empty=True)\n    global scene\n    scene = bpy.context.scene\n    scene.name = "Press"\n    scene.render.engine = "CYCLES"\n    scene.cycles.device = "CPU"\n    scene.cycles.samples = 8\n    scene.cycles.use_denoising = True\n    scene.cycles.max_bounces = 4\n    scene.cycles.use_animated_seed = False\n    scene.render.film_transparent = True\n    scene.render.resolution_percentage = 100\n    scene.render.resolution_x = job["width"]\n    scene.render.resolution_y = job["height"]\n    scene.render.fps = 30\n    scene.render.use_sequencer = False\n    scene.render.image_settings.file_format = "PNG"\n    scene.render.image_settings.color_mode = "RGBA"\n    scene.render.image_settings.color_depth = "8"\n    scene.frame_start, scene.frame_end = 0, job["frames"]-1\n    scene.world = bpy.data.worlds.new("Skylight")\n    scene.world.color = (.17,.21,.28)\n    for name, loc, power, size, color in [\n        ("Window",(-3,-3,6),440,4,(1,.91,.78)), ("Rim",(2,1,5),630,3,(.78,.94,1)),\n        ("Strip",(3,-4,2),145,2,(.94,.97,1)), ("Bounce",(-4,2,2),170,2,(1,.74,.52))]:\n        lamp = bpy.data.lights.new(name,"AREA")\n        lamp.energy, lamp.size, lamp.color = power, size, color\n        o = link(name,lamp,loc)\n        o.rotation_euler = (Vector((0,0,1.4))-o.location).to_track_quat("-Z","Y").to_euler()\n    for i in range(len(labels)):\n        finish(i, True)\n    for name in parts:\n        part(name)\n    bpy.ops.mesh.primitive_plane_add(size=50)\n    floor = bpy.context.object\n    floor.name = "Ground"\n    floor.is_shadow_catcher = True\n    camera = bpy.data.cameras.new("Orbit")\n    camera.sensor_fit = "HORIZONTAL"\n    camera.sensor_width = 36\n    scene.camera = link("Orbit",camera,(0,0,0))\n    for name in ("stock","contact","handle","hinge"):\n        link(name,None,(0,0,0)).empty_display_size = .05\n    animate()\n    scene.sequence_editor_create().strips.new_sound("Impact",str(root/"mix.wav"),1,0)\n\n\ndef previous():\n    path = Path(bpy.data.filepath)\n    check(path.name == "press.blend" and path.resolve() == path, "Reopen the saved local source")\n    record = json.loads((path.parent/"source.json").read_bytes())\n    check(digest(path) == record["blend"] and scene.get("action") == record["action"] and\n          digest(path.parent/"mix.wav") == record["sound"], "Changed source. Keep it and review edits first.")\n    return record\n\n\ndef revise():\n    old = previous()["job"]\n    check(old["revision"] < job["revision"] and all(old[k] == job[k] for k in old if k not in\n          ("title","hit","finish","revision")), "Advance a compatible revision")\n    for i in (1,2):\n        if old["finish"] != job["finish"]:\n            finish(i, False)\n    if old["hit"] != job["hit"] or old["title"] != job["title"]:\n        for name, p in parts.items():\n            if name == "imprint" or ("keys" in p and old["hit"] != job["hit"]):\n                bpy.data.objects.remove(scene.objects[name],do_unlink=True)\n                part(name)\n    if old["hit"] != job["hit"]:\n        animate()\n    strip = scene.sequence_editor.strips["Impact"]\n    strip.sound = bpy.data.sounds.load(str(root/"mix.wav"),check_existing=False)\n\n\ndef save_source():\n    check(not output.exists() and not (root/"source.json").exists(), "Use a fresh folder")\n    if args[0] == "build":\n        build()\n    else:\n        revise()\n    scene["action"] = source\n    scene["hit"] = job["hit"]\n    scene.frame_set(0)\n    scene.render.filepath = "//preview/"\n    scene.sequence_editor.strips["Impact"].sound.filepath = "//mix.wav"\n    bpy.ops.wm.save_as_mainfile(filepath=str(output),relative_remap=False,compress=True)\n    with (root/"source.json").open("x") as f:\n        json.dump(dict(blend=digest(output),action=source,sound=sound,job=job,version=bpy.app.version_string),f)\n\n\ndef render():\n    record = previous()\n    check(Path(bpy.data.filepath) == output and record["action"] == source and record["sound"] == sound,\n          "Reopen this revision")\n    check(Path(bpy.path.abspath(scene.sequence_editor.strips["Impact"].sound.filepath)).resolve() == root/"mix.wav",\n          "Relink the exact sound")\n    test = args[0] == "proof"\n    folder = root / ("proof" if test else "plates")\n    folder.mkdir()\n    frames = [0,job["hit"],scene.frame_end] if test else range(job["frames"])\n    anchors = []\n    scene.render.use_persistent_data = True\n    for layer in ("beauty","groups"):\n        if layer == "groups":\n            # Red is fixed housing, green is moving hardware, blue is the stock.\n            scene.objects["Ground"].hide_render = True\n            scene.cycles.samples = 1\n            scene.cycles.use_denoising = False\n            scene.view_settings.view_transform = "Raw"\n            m = bpy.data.materials.new("Groups")\n            m.use_nodes = True\n            nodes = m.node_tree.nodes\n            color = nodes.new("ShaderNodeObjectInfo").outputs["Color"]\n            emit = nodes.new("ShaderNodeEmission")\n            m.node_tree.links.new(color,emit.inputs[0])\n            m.node_tree.links.new(emit.outputs[0],nodes.get("Material Output").inputs["Surface"])\n            bpy.context.view_layer.material_override = m\n        (folder/layer).mkdir()\n        for f in frames:\n            scene.frame_set(f)\n            if layer == "beauty":\n                row = {}\n                for k in ("stock","contact","handle","hinge"):\n                    p = world_to_camera_view(scene,scene.camera,scene.objects[k].matrix_world.translation)\n                    row[k] = [p.x,1-p.y]\n                row["bottom"] = min(v.co.z for v in scene.objects["die"].evaluated_get(bpy.context.evaluated_depsgraph_get()).data.vertices)\n                row["imprint"] = not scene.objects["imprint"].hide_render\n                anchors.append(row)\n            scene.render.filepath = str(folder/layer/("%04d.png" % f))\n            bpy.ops.render.render(write_still=True)\n    with (folder/"passes.json").open("x") as f:\n        hashes = {p.relative_to(folder).as_posix():digest(p) for p in sorted(folder.glob("*/*.png"))}\n        json.dump(dict(**record,anchors=anchors,files=hashes),f)\n\n\nif args[0] in ("build","revise"):\n    save_source()\nelse:\n    render()\n' : readFileSync4(new URL("./press.py", import.meta.url), "utf8");
    sources["press.py"] = author.replace("__ACTION_HASH__", data).replace("__MIX_HASH__", sound2);
  }
  const outputs2 = Object.fromEntries(Object.entries(sources).map(([name2, value]) => [name2, sha(value)]));
  const packet = seal({ schema: 1, kind: "transfer", target, action, engine: digest7(fileURLToPath3(import.meta.url)), job, outputs: outputs2 });
  mkdirSync4(out, { mode: 448 });
  for (const [name2, value] of Object.entries(sources)) save5(join6(out, name2), value);
  save5(join6(out, "transfer.json"), print(packet));
  return { path: resolve6(out), hash: packet.hash, target, stage: "prepared", hostsStarted: 0 };
}
function checkPasses(root, packet) {
  const { job, outputs: outputs2 } = packet;
  const folder = join6(root, "plates"), p = get3(join6(folder, "passes.json"));
  need12(p.action === outputs2["action.json"] && p.sound === outputs2["mix.wav"] && JSON.stringify(p.job) === JSON.stringify(job) && p.anchors?.length === job.frames, "Passes belong to another revision");
  checked(root, "press.blend", p.blend);
  need12(p.anchors.findIndex((r) => r.bottom < 0.50101) === job.hit && p.anchors.every((r, i) => Number.isFinite(r.bottom) && r.bottom >= 0.50099 && r.imprint === i >= job.hit), "Wrong die or imprint timing");
  for (const layer of ["beauty", "groups"]) {
    need12(readdirSync2(join6(folder, layer)).length === job.frames, "Incomplete or mixed sequence");
    for (let f = 0; f < job.frames; f++) {
      const name2 = layer + "/" + String(f).padStart(4, "0") + ".png";
      const path = checked(folder, name2, p.files[name2]);
      const png = readFileSync4(path);
      need12(png.toString("hex", 0, 8) === "89504e470d0a1a0a" && png.readUInt32BE(16) === job.width && png.readUInt32BE(20) === job.height && png[24] === 8 && png[25] === 6, "Expected matching RGBA plates");
    }
  }
  return digest7(join6(folder, "passes.json"));
}
function revisionOf(base, next) {
  const { job: a, target } = base, { job: b } = next;
  need12(target === next.target && b.revision > a.revision && ["id", "object", "frames", "width", "height", "bounce", "orbit"].every((k) => JSON.stringify(a[k]) === JSON.stringify(b[k])), "Advance a compatible press revision");
  return { paint: b.finish.paint !== a.finish.paint, alloy: b.finish.alloy !== a.finish.alloy, title: b.title !== a.title, hit: b.hit !== a.hit };
}
function binding(folder, plateOnly = false) {
  const root = realpathSync(folder), p = get3(join6(root, "transfer.json"));
  verify(p, "transfer");
  const { job, target, outputs: outputs2 } = p;
  need12((plateOnly ? ["blender", "blender-ae"] : ["ae", "blender-ae"]).includes(target), "Wrong specialist target");
  const plan = transferPlan(job, target, inventory(tools(), { specialists: true }));
  need12(sha(print(plan)) === outputs2["route.json"], "Changed application, tools or route");
  checked(root, "route.json", outputs2["route.json"]);
  checked(root, "action.json", outputs2["action.json"]);
  const sound2 = checked(root, "mix.wav", outputs2["mix.wav"]);
  readPcm16(readFileSync4(sound2), 48e3, job.frames * 1600);
  const hybrid = target !== "ae";
  const { parts, ...motion2 } = pressData(job, hybrid);
  need12(sha(JSON.stringify({ ...motion2, parts })) === outputs2["action.json"], "Action changed");
  const pass2 = hybrid ? checkPasses(root, p) : null;
  const identity = sha(JSON.stringify([p.hash, pass2]));
  const plate2 = hybrid ? join6(root, "plates/beauty/0000.png") : null;
  return { target, identity, sound: sound2, plate: plate2, ...motion2 };
}
function plateMovie(args) {
  need12(args.length === 2, transferUsage);
  const [folder, out] = args, root = realpathSync(folder);
  const { job, identity, sound: sound2 } = binding(root, true);
  const { width, height, frames } = job, at = (name2) => resolve6(out, name2);
  const ff3 = (argv) => execFileSync5("ffmpeg", ["-nostdin", "-v", "error", "-n", "-xerror", ...argv], { timeout: 12e4, maxBuffer: 2e6 });
  mkdirSync4(out, { mode: 448 });
  const master2 = at("master.mov"), review = at("review.mp4");
  ff3([
    "-f",
    "lavfi",
    "-i",
    "color=0xf3e7c4:size=" + width + "x" + height + ":rate=30",
    "-protocol_whitelist",
    "file",
    "-f",
    "image2",
    "-framerate",
    "30",
    "-start_number",
    "0",
    "-i",
    join6(root, "plates/beauty/%04d.png"),
    "-f",
    "wav",
    "-i",
    sound2,
    "-filter_complex",
    "[0:v][1:v]overlay=shortest=1:format=rgb,format=yuv420p[out]",
    "-map",
    "[out]",
    "-map",
    "2:a",
    "-threads",
    "4",
    "-c:v",
    "libx264",
    "-g",
    "1",
    "-qp",
    "14",
    "-c:a",
    "pcm_s16le",
    "-movie_timescale",
    "48000",
    master2
  ]);
  const mov = ["-protocol_whitelist", "file", "-f", "mov", "-i", master2];
  need12(ff3([...mov, "-vn", "-f", "s16le", "pipe:1"]).equals(readPcm16(readFileSync4(sound2), 48e3, frames * 1600).pcm), "Sound drift");
  ff3([...mov, "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", "-movie_timescale", "48000", review]);
  const streams = JSON.parse(execFileSync5("ffprobe", ["-v", "error", "-count_frames", "-show_streams", "-of", "json", review])).streams;
  need12(
    streams.some((v) => v.codec_type === "video" && v.width === width && v.height === height && Number(v.nb_read_frames) === frames && v.avg_frame_rate === "30/1") && streams.some((a) => a.codec_type === "audio" && Number(a.sample_rate) === 48e3 && Number(a.start_time) === 0),
    "Check plate clocks"
  );
  need12(identity === binding(root, true).identity, "Source changed while composing");
  const receipt = seal({ schema: 1, kind: "plate", identity, master: digest7(master2), review: digest7(review), frames });
  save5(at("delivery.json"), print(receipt));
  return { review, hash: receipt.hash, frames };
}
function revealFrame(job, poses) {
  const at = poses.findIndex((p, i) => i > job.hit && p.gap >= 0.45);
  need12(at > job.hit && at + 8 < job.frames, "Leave room for the imprint to clear");
  return at;
}
function bind2(args) {
  const [input2, path, hash3, out, prior] = args;
  need12([4, 5].includes(args.length) && /^[a-f0-9]{64}$/.test(hash3) && /\.aep$/i.test(path) && resolve6(path) === realpathSync(path) && digest7(path) === hash3, transferUsage);
  const next = binding(input2), base = prior ? binding(prior) : null;
  const delta = base ? revisionOf(base, next) : null;
  const code = true ? '// Function body for the inspected local eval.run controller. No switching,\n// file writes, external scripts, expressions, queue or nested undo groups.\nvar P=app.project, j=args.job, poses=args.poses, W=j.width, H=j.height, K=W/4.65;\nvar comp,old,i,L,T,rate=30,zero=[0,0],gold=2,ink=5,red=6,paper=4,paint=1,chrome=3;\nfunction requirePress(ok,message){if(!ok)throw Error(message);}\nrequirePress(P && P.file && P.file.fsName===args.project && P.dirty===false &&\n  P.renderQueue.numItems===0 && !P.renderQueue.rendering && P.bitsPerChannel===8,"Check saved 8 bpc scratch project and queue");\nrequirePress(app.fonts.getFontsByPostScriptName("HelveticaNeue-CondensedBlack").length,"Check Helvetica Neue Condensed Black");\nif(args.prior){\n  requirePress(P.numItems===(args.plate?3:2),"Expected the original transfer alone");\n  for(i=1;i<=P.numItems;i++)if(P.item(i) instanceof CompItem)old=P.item(i);\n  requirePress(old && old.comment===args.prior && old.width===W && old.height===H &&\n    old.frameRate===rate && Math.round(rate*old.duration)===j.frames,"Expected exact prior composition");\n  comp=old.duplicate();\n}else{\n  requirePress(P.numItems===0,"Start with an empty saved scratch project");\n  comp=P.items.addComp("Press",W,H,1,j.frames/rate,rate);\n}\ncomp.name=(args.plate?"Linked ":"Illustrated ")+j.id+" v"+j.revision;\ncomp.comment=args.identity;\n\nfunction xyz(x,y,z){return [W/2+x*K,H/2-y*K,-z*K];}\nfunction world(a){return xyz(a[0],a[1],a[2]);}\nfunction color(n){\n  var c=args.materials[n];\n  return [c[0]/255,c[1]/255,c[2]/255];\n}\nfunction move(layer,pos,rx){\n  if(pos.length===3)layer.threeDLayer=true;\n  layer.transform.position.setValue(pos);\n  if(rx)layer.transform.xRotation.setValue(rx);\n}\nfunction path(name,pos,w,h,r,mat,rx,vertices){\n  var layer=comp.layers.addShape(),group=layer.property("ADBE Root Vectors Group"),s,line,t;\n  layer.name=name;layer.comment="material-"+mat;\n  if(vertices){\n    line=group.addProperty("ADBE Vector Shape - Group");\n    s=new Shape();s.vertices=vertices;s.closed=true;\n    line.property("ADBE Vector Shape").setValue(s);\n  }else{\n    line=group.addProperty("ADBE Vector Shape - Rect");\n    line.property("ADBE Vector Rect Size").setValue([w*K,h*K]);\n    line.property("ADBE Vector Rect Roundness").setValue(r*K);\n  }\n  group.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(color(mat));\n  move(layer,pos,rx);\n  return layer;\n}\nfunction textValue(layer,size,maxWidth){\n  var p=layer.property("ADBE Text Properties").property("ADBE Text Document"),d=p.value,b;\n  d.text=j.title;d.font="HelveticaNeue-CondensedBlack";d.fontSize=size;\n  d.applyFill=true;d.fillColor=color(red);d.applyStroke=false;d.tracking=55;\n  d.justification=ParagraphJustification.CENTER_JUSTIFY;p.setValue(d);\n  b=layer.sourceRectAtTime(j.hit/rate,false);\n  if(b.width>maxWidth){d.fontSize=size*maxWidth/b.width;p.setValue(d);b=layer.sourceRectAtTime(j.hit/rate,false);}\n  layer.transform.anchorPoint.setValue(layer.threeDLayer?[b.left+b.width/2,b.top+b.height/2,0]:[b.left+b.width/2,b.top+b.height/2]);\n}\nfunction caption(name,pos,rx){\n  var l=comp.layers.addText(j.title);l.name=name;move(l,pos,rx);\n  textValue(l,rx ? .31*K:.43*K,rx?1.23*K:2*K);\n  return l;\n}\nfunction media(name,path,seq){\n  var opt=new ImportOptions(new File(path)),item,l;\n  if(seq){opt.sequence=true;opt.forceAlphabetical=false;}\n  item=P.importFile(opt);\n  if(seq){\n    item.mainSource.conformFrameRate=30;\n    item.mainSource.alphaMode=AlphaMode.STRAIGHT;\n    requirePress(item.width===W && item.height===H && Math.round(rate*item.duration)===j.frames,"Check plate sequence");\n  }else requirePress(item.hasAudio && Math.abs(item.duration-j.frames/rate)<.0001,"Check impact mix");\n  if(old){l=comp.layer(name);l.replaceSource(item,false);}\n  else {l=comp.layers.add(item);l.name=name;}\n  return l;\n}\nfunction draw(){\n  var q,side,v,k,pts=[],cam=comp.layers.addCamera("Orbit",[W/2,H/2]);\n  for(k=0;k<j.frames;k++){\n    v=poses[k].view;\n    cam.transform.position.setValueAtTime(k/rate,world(v.eye));\n    cam.transform.pointOfInterest.setValueAtTime(k/rate,world(v.target));\n  }\n  cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(W*v.focal);\n  path("Orbit shadow",xyz(.08,-.02,-.09),3.04,2.56,.32,ink,-90).transform.opacity.setValue(args.plate?7:16);\n  if(args.plate){\n    media("Blender linked plate",args.plate,true);\n    return;\n  }\n  for(side=-1;side<=1;side+=2){\n    path("Foot "+side,xyz(side,.064,.82),.34,.14,.05,ink);\n    path("Foot rear "+side,xyz(side,.064,-.82),.34,.14,.05,ink);\n  }\n  path("Base edge",xyz(0,.25,1.15),2.64,.34,.06,paint);\n  path("Base pinstripe",xyz(0,.24,1.16),2.62,.033,.01,gold);\n  for(side=-1;side<=1;side+=2)path("Side "+side,xyz(1.31*side,.25,0),2.28,.34,.04,ink).transform.yRotation.setValue(90);\n  path("Base",xyz(0,.421,0),2.65,2.33,.1,paint,-90);\n  path("Bed",xyz(0,.46,.22),1.97,1.65,.05,ink,-90);\n  path("Card",xyz(0,.501,.27),1.76,1.55,.035,paper,-90);\n  for(q=0;q<3;q++)path("Card line "+q,xyz(-.58,.508,.8-.06*q),.26+.07*q,.024,0,ink,-90);\n  for(q=0;q<10;q++)path("Index "+q,xyz(.36+.04*q,.509,.8),q%2 ? .025:.013,.17,0,ink,-90);\n  caption("Imprint",xyz(0,.507,.215),-90);\n  path("Rear",xyz(0,1.7,-.92),.83,2.47,.14,gold);\n  path("Tower",xyz(0,1.7,-.66),.77,2.47,.12,paint);\n  path("Tower inset",xyz(0,1.28,-.62),.21,1.18,.1,ink);\n  path("Bridge",xyz(0,2.4,-.2),.73,1.5,.15,paint,-90);\n  path("Bridge lip",xyz(0,2.39,.54),.8,.52,.095,paint);\n  for(q=0;q<3;q++)path("Inlay "+q,xyz(0,2.315+q*.075,.56),.27,.031,.01,gold);\n  path("Guide",xyz(0,2.63,.2),.48,.085,.03,gold);\n  path("Socket",xyz(0,2.12,.2),.48,.06,.015,gold);\n  path("Seat",xyz(0,1.3,.2),.4,.125,.025,gold);\n  path("Die",xyz(0,1,.58),1.58,.136,.025,ink);\n  path("Die edge",xyz(0,1,.6),1.65,.18,.036,gold);\n  path("Die lip",xyz(0,1,.61),1.65,.063,.02,paint);\n  path("Die top",xyz(0,1,.2),1.64,.81,.08,gold,-90);\n  path("Piston",xyz(0,2,.18),.202,2,0,chrome);\n  path("Rod light",xyz(-.06,2,.195),.034,2,0,paper);\n  for(q=0;q<5;q++){\n    pts=[[0,-.022*K],[.29*K,-.076*K],[.29*K,-.022*K],[0,.046*K],[-.29*K,.093*K],[-.29*K,.041*K]];\n    path("Spring "+q,xyz(0,1,.32),0,0,0,chrome,0,pts);\n  }\n  for(side=-1;side<=1;side+=2){\n    path("Arm "+side,xyz(side*.2,2.86,-.78),.13,1.76,.05,gold).transform.anchorPoint.setValue([0,-.88*K,0]);\n    path("Grip "+side,xyz(side*.55,3,0),.58,.333,.15,red);\n    path("Ferrule "+side,xyz(side*.32,3,0),.061,.32,.03,gold);\n  }\n  path("Pin",xyz(0,2.86,-.78),.92,.174,.07,chrome);\n  path("Handle",xyz(0,3,0),1.68,.185,.06,chrome);\n}\nfunction keys(layer,times,values){\n  var k=layer.numKeys;\n  while(k)layer.removeKey(k--);\n  layer.setValuesAtTimes(times,values);\n}\nfunction stamp(){\n  var f,a,g,side,name,clock=[],track={},q,k,t,p,base=j.hit/rate;\n  function push(n,v){if(!track[n])track[n]=[];track[n].push(v);}\n  if(!args.plate){\n    comp.layer("Imprint").inPoint=base;\n    for(f=0;f<j.frames;f++){\n      clock.push(f/rate);a=poses[f].anchors;g=a.contact[1];p=a.handle;\n      push("Seat",xyz(0,g+.32,.2));push("Die",xyz(0,g+.068,.58));\n      push("Die edge",xyz(0,g+.177,.6));push("Die top",xyz(0,g+.273,.2));push("Die lip",xyz(0,g+.254,.61));\n      push("Piston",xyz(0,(g+3.16+poses[f].gap)/2,.18));\n      push("Rod light",xyz(-.06,(g+3.16+poses[f].gap)/2,.195));\n      for(q=0;q<5;q++)push("Spring "+q,xyz(0,g+.34+(2.09-g-.34)*(q+.5)/5,.32));\n      push("Handle",world(p));\n      for(side=-1;side<=1;side+=2){\n        push("Grip "+side,xyz(side*.55,p[1],p[2]+.035));push("Ferrule "+side,xyz(side*.32,p[1],p[2]+.044));\n        push("Arm "+side,-90-poses[f].joint*180/Math.PI);\n      }\n    }\n    for(name in track)if(track.hasOwnProperty(name)){\n      t=comp.layer(name).transform;\n      keys(name.indexOf("Arm ")===0?t.xRotation:t.position,clock,track[name]);\n    }\n  }\n  // The strike is the cause. The audience should discover the mark on the\n  // paper before reading the larger type. Follow the lift on a revised cue.\n  base=args.reveal/rate;\n  var l=comp.layer("Caption");\n  l.inPoint=base;\n  keys(l.transform.scale,[base,base+3/rate,base+8/rate],[[118,65],[97,108],[100,100]]);\n  for(side=-1;side<=1;side+=2){\n    l=comp.layer("Rule "+side);l.inPoint=base;\n    keys(l.transform.scale,[base,base+7/rate],[[0,100],[100,100]]);\n  }\n}\nif(!old){\n  path("Field",[W/2,H/2],4.7,6.3,0,paper);\n  media("Impact",args.sound,false);\n  draw();\n  caption("Caption",[W*.5,H*.93],0);\n  for(i=-1;i<=1;i+=2)path("Rule "+i,[W*(.5+i*.334),H*.93],.72,.03,.01,red);\n  stamp();\n}else{\n  if(args.plate)media("Blender linked plate",args.plate,true);\n  if(args.delta.title){\n    textValue(comp.layer("Caption"),.43*K,2*K);\n    if(!args.plate)textValue(comp.layer("Imprint"),.31*K,1.23*K);\n  }\n  if(args.delta.hit)media("Impact",args.sound,false);\n  stamp();\n  if(!args.plate && (args.delta.paint || args.delta.alloy)){\n    for(i=1;i<=comp.numLayers;i++){\n      L=comp.layer(i);\n      if(L.comment==="material-1" || L.comment==="material-2"){\n        T=L.property("ADBE Root Vectors Group").property("ADBE Vector Graphic - Fill");\n        T.property("ADBE Vector Fill Color").setValue(color(Number(L.comment.slice(9))));\n      }\n    }\n  }\n}\nreturn {comp:comp.id,identity:comp.comment,name:comp.name,layers:comp.numLayers,project:P.file.fsName};\n' : readFileSync4(new URL("./press.jsx", import.meta.url), "utf8");
  const request = { operation: "eval.run", timeoutMs: 6e4, args: { code, args: {
    project: realpathSync(path),
    ...next,
    reveal: revealFrame(next.job, next.poses),
    prior: base?.identity ?? null,
    delta
  } } };
  need12(digest7(path) === hash3, "Project changed during preflight");
  save5(out, JSON.stringify(request));
  return { request: resolve6(out), identity: next.identity, project: hash3, hash: digest7(out), stage: "pending live inspection", hostsStarted: 0 };
}

// ../studio/presenter.mjs
import { readFileSync as readFileSync5, writeFileSync as writeFileSync5, mkdirSync as mkdirSync5, lstatSync as lstatSync4, copyFileSync as copyFileSync2, constants as constants3 } from "node:fs";
import { dirname as dirname4, join as join7, resolve as resolve7 } from "node:path";
import { fileURLToPath as fileURLToPath4 } from "node:url";
import { execFileSync as execFileSync6, spawn as spawn4 } from "node:child_process";
import { pipeline as pipeline3 } from "node:stream/promises";
var need13 = (v, s) => {
  if (!v) throw new Error(s);
};
var save6 = (path, b) => writeFileSync5(path, b, { mode: 384, flag: "wx" });
var digest8 = (p) => sha(readFileSync5(p));
var json2 = (p) => JSON.parse(readFileSync5(p));
var int2 = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
var range2 = (n, a, b) => Number.isFinite(n) && n >= a && n <= b;
var token2 = (v) => typeof v === "string" && /^[a-z][a-z0-9-]{0,50}$/.test(v);
var fields5 = (v, list2) => need13(v && Object.getPrototypeOf(v) === Object.prototype && Object.keys(v).every((k) => list2.split(" ").includes(k)), "Expected " + list2);
var rgb2 = (color) => color.slice(1).match(/../g).map((v) => parseInt(v, 16));
var rect = (a) => Array.isArray(a) && a.length === 4 && a.every((x) => range2(x, 0, 1)) && a[0] < a[2] && a[1] < a[3];
var meets = ([l, t, r, b], [x, y, s, h]) => l < s && t < h && r > x && b > y;
var within = ([l, t, r, b], [x, y, s, h]) => l >= x && r <= s && t >= y && b <= h;
var inside = (span, f) => span[0] <= f && span[1] > f;
var input = (path) => ["-protocol_whitelist", "file", "-f", "mov", "-i", path];
var ff2 = (...args) => execFileSync6("ffmpeg", ["-nostdin", "-v", "error", "-xerror", "-n", ...args], { maxBuffer: 7e7, timeout: 12e4 });
var colors = (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
var at30 = (s) => s.rate.split("/").map(Number).reduce((x, y) => x / y) === 30;
var median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
var validFile = (spec, mask = false) => {
  fields5(spec, mask ? "file sha256 take" : "file sha256");
  need13(typeof spec.file === "string" && /\.(mov|mp4)$/i.test(spec.file) && /^[a-f0-9]{64}$/.test(spec.sha256), "Use local, fingerprinted MOV or MP4");
};
function stageSpec(job) {
  fields5(job, "schema id revision take span rig screen cues");
  need13(job.schema === 1 && token2(job.id) && int2(job.revision, 1, 99999), "Name and version the shot");
  validFile(job.take);
  const { span, rig = {}, screen: screen3, cues: cues2 } = job;
  const ok = (a) => Array.isArray(a) && a.length === 2 && int2(a[0], 0, 1e6) && int2(a[1], a[0] + 10, 1000001);
  need13(ok(span) && span[1] - span[0] <= 600, "Use a bounded take in source frames");
  fields5(rig, "mode mask safe protect top gesture");
  const { mode = "auto", mask, safe = [0.075, 0.09, 0.9, 0.82], protect = [], top, gesture } = rig;
  need13(["auto", "provided", "framed"].includes(mode) && mode === "provided" === !!mask, "Choose automatic, provided or framed");
  if (mask) {
    validFile(mask, true);
    need13(mask.take === job.take.sha256, "Matte belongs to another take");
  }
  need13(rect(safe) && Array.isArray(protect) && protect.length < 25 && protect.every(rect) && (top === void 0 || range2(top, 0.14, 0.59)), "Check safe and protected boxes");
  if (gesture) {
    fields5(gesture, "box dark light");
    need13(rect(gesture.box) && range2(gesture.dark, 0, 230) && range2(gesture.light, gesture.dark + 20, 255), "Check contrast key");
  }
  const active = (a) => ok(a) && a[0] >= span[0] && a[1] <= span[1];
  if (screen3) {
    fields5(screen3, "source span start box ink minPixelHeight evidence reveal");
    validFile(screen3.source);
    need13(
      active(screen3.span) && int2(screen3.start, 0, 1e6) && rect(screen3.box) && within(screen3.box, safe) && !protect.some((p) => meets(p, screen3.box)) && range2(screen3.ink, 0.01, 1) && int2(screen3.minPixelHeight, 6, 80) && typeof screen3.evidence === "string" && screen3.evidence.trim().length > 0 && screen3.evidence.length <= 480,
      "Give the insert a safe box, measured glyph height fraction, phone minimum and source evidence"
    );
    if (screen3.reveal) {
      fields5(screen3.reveal, "at from");
      need13(
        int2(screen3.reveal.at, screen3.span[0] + 2, screen3.span[1] - 9) && range2(screen3.reveal.from, 0.08, 0.95),
        "Choose a right-side reveal inside the insert"
      );
    }
  }
  need13(Array.isArray(cues2) && cues2.length >= 1 && cues2.length <= 50 && new Set(cues2.map((c) => c.id)).size === cues2.length, "Give cues distinct IDs");
  for (const cue of cues2) {
    fields5(cue, "id text font tracking color span depth x bottom width height forward");
    const { id: id5, text: text2, font, tracking, color, depth, x, bottom, width, height } = cue;
    need13(token2(id5) && typeof text2 === "string" && text2.trim() === text2 && text2.length >= 1 && text2.length <= 64 && !/[\u0000-\u001f]/.test(text2) && typeof font === "string" && /^[a-zA-Z0-9._-]{1,85}$/.test(font) && int2(tracking, -90, 250) && colors(color) && active(cue.span) && ["behind", "front", "gesture"].includes(depth) && (depth !== "gesture" || gesture) && range2(x, 0, 1) && range2(bottom, -0.5, 0.85) && range2(width, 0.05, 1) && range2(height, 0.02, 0.4), "Check each line, font, span and placement for " + id5);
    if (cue.forward) {
      fields5(cue.forward, "at color");
      need13(
        depth === "behind" && int2(cue.forward.at, cue.span[0] + 7, cue.span[1] - 15) && colors(cue.forward.color),
        "Choose a foreground crossing inside the held line"
      );
    }
  }
  return { mode, mask, safe, protect, top, gesture };
}
function edgeStudy(pixels, w, h, frames) {
  need13(pixels.length === w * h * frames, "Short matte");
  const scans = [];
  for (let f = 0; f < frames; f++) {
    const at = f * w * h;
    let top2 = -1, first = 0, last = 0, count = 0, soft = 0, jag = 0, prior;
    for (let y = 0; y < h * 0.7; y++) {
      let n = 0, l = w, r = -1, gray = 0;
      for (let x = Math.floor(0.12 * w); x < w * 0.88; x++) {
        const a = pixels[at + y * w + x];
        if (a > 160) {
          n++;
          l = Math.min(l, x);
          r = x;
        }
        if (a >= 28 && a < 225) gray++;
      }
      if (top2 < 0 && n >= 0.055 * w) top2 = y;
      if (top2 < 0) continue;
      if (y >= top2 + h * 0.082) break;
      if (n) {
        first += l;
        last += r;
        count++;
        soft += gray;
      }
      if (prior) jag += Math.abs(prior[0] - l) + Math.abs(prior[1] - r);
      prior = [l, r];
    }
    scans.push({
      top: top2 / h,
      left: first / (Math.max(count, 1) * w),
      right: last / (Math.max(count, 1) * w),
      softness: soft / (Math.max(count, 1) * w),
      jag: jag / (Math.max(count, 1) * w)
    });
  }
  const top = median(scans.map((s) => s.top)), issues = [];
  for (const [f, s] of scans.entries()) {
    const prev = scans[f - 1] ?? s, next = scans[f + 1] ?? s;
    if (s.top < 0.16 || s.top > 0.59 || s.right - s.left < 0.075 || s.right - s.left > 0.53 || s.right < 0.38 || s.left > 0.62) issues.push([f, "silhouette"]);
    if (s.softness > 0.085 || s.jag > 0.09) issues.push([f, "weak edge"]);
    if (Math.abs(s.top - top) > 0.058 || Math.abs(s.top - prev.top) > 0.03 || ["left", "right", "top"].some((k) => Math.abs(s[k] - (prev[k] + next[k]) / 2) > 0.032)) issues.push([f, "jump"]);
  }
  return { top, scans, issues };
}
function stageLayout(job, study, letters, width, height) {
  const rig = stageSpec(job), { safe, protect } = rig;
  const top = rig.top ?? study.top;
  need13(range2(top, 0.14, 0.6), "Supply the crown height for a framed alternative");
  const framed = rig.mode === "framed" || !!study.issues.length;
  const edge2 = framed ? Math.min(top, ...study.scans.filter((p) => p.top > 0.14).map((p) => p.top)) - 0.024 : top + 0.045;
  if (job.screen) need13(job.screen.box[3] < edge2 - 0.035, "Insert competes with the camera");
  const cues2 = [];
  const byDepth = job.cues.map((c, i) => ({ c, i })).sort((a, b) => Number(a.c.depth === "behind") - Number(b.c.depth === "behind"));
  for (const { c, i } of byDepth) {
    const art = letters[i];
    let w = Math.min(c.width * width, c.height * height * art.width / art.height), h = w * art.height / art.width;
    const x = c.x * width, y = (c.depth === "behind" ? top + c.bottom : c.bottom) * height;
    const bottom = framed && c.depth === "behind" ? Math.min(y, (edge2 - 8e-3) * height) : y;
    const overlaps = (b) => b.span[0] < c.span[1] && c.span[0] < b.span[1];
    if (framed && c.depth === "behind") {
      const above = cues2.filter(Boolean).filter((b) => b.depth === "front" && overlaps(b) && b.y < bottom).map((b) => b.area[3]);
      const ceiling = Math.max(safe[1], job.screen && overlaps(job.screen) ? job.screen.box[3] : 0, ...above);
      const ratio = Math.min(1, (bottom - (ceiling + 0.012) * height) / (1.08 * h));
      w *= ratio;
      h *= ratio;
    }
    const clearance = c.forward && !framed ? 1.34 : 1.08;
    const area = [(x - w * 0.525) / width, (bottom - h * clearance) / height, (x + w * 0.525) / width, (bottom + h * 0.13) / height];
    need13(h >= height * 0.023 && within(area, safe) && !protect.some((p) => meets(p, area)), "Rebreak or move " + c.id + " to preserve type and hardware");
    need13(!job.screen || !overlaps(job.screen) || !meets(area, job.screen.box), "Title covers the insert");
    cues2[i] = { ...c, area, x, w, h, y: bottom, ink: rgb2(c.color), over: c.forward ? rgb2(c.forward.color) : null };
  }
  for (let i = 0; i < cues2.length; i++) for (const b of cues2.slice(i + 1)) {
    const a = cues2[i];
    need13(a.span[0] >= b.span[1] || b.span[0] >= a.span[1] || !meets(a.area, b.area), "Overlapping type " + a.id + " and " + b.id);
  }
  return { framed, top, edge: edge2, cues: cues2 };
}
function plate(file, base) {
  const path = resolve7(base, file.file), s = lstatSync4(path);
  need13(s.isFile() && s.size > 0 && s.size <= 11e8 && digest8(path) === file.sha256, "Changed or missing " + file.file);
  const streams = JSON.parse(execFileSync6("ffprobe", ["-v", "error", ...input(path), "-show_streams", "-of", "json"], { timeout: 3e4 })).streams;
  const layers = streams.filter((s2) => s2.codec_type === "video");
  need13(layers.length === 1 && Number(layers[0].start_time) === 0, "Use a single picture starting at zero");
  const spec = format(layers[0]);
  need13(at30(spec), "Conform the shot to a constant 30 fps");
  return { path, ...spec, audio: streams.filter((s2) => s2.codec_type === "audio") };
}
function typeset(cues2, out) {
  const dir2 = join7(out, "type");
  mkdirSync5(dir2, { mode: 448 });
  const src = true ? '// Local Core Text outlines. One tightly cropped 8-bit coverage map per line.\nimport Foundation\nimport CoreText\nimport CoreGraphics\n\nstruct Line:Decodable {let text:String;let font:String;let tracking:Double}\nstruct Result:Encodable {let font:String;let width:Int;let height:Int}\nfunc reject(_ s:String)->Never {\n    FileHandle.standardError.write(Data((s+"\\n").utf8))\n    exit(1)\n}\nlet inputs=try JSONDecoder().decode([Line].self,from:FileHandle.standardInput.readDataToEndOfFile())\nvar report=[Result]()\nfor (index,entry) in inputs.enumerated(){\n    let size:CGFloat=180\n    let face=CTFontCreateWithName(entry.font as CFString,size,nil)\n    if (CTFontCopyPostScriptName(face) as String) != entry.font {reject("Unavailable face "+entry.font)}\n    let text=NSAttributedString(string:entry.text,attributes:[\n        NSAttributedString.Key(kCTFontAttributeName as String):face,\n        NSAttributedString.Key(kCTKernAttributeName as String):size*entry.tracking/1000\n    ])\n    let line=CTLineCreateWithAttributedString(text)\n    let path=CGMutablePath()\n    for run in CTLineGetGlyphRuns(line) as! [CTRun]{\n        let attributes=CTRunGetAttributes(run) as NSDictionary\n        let actual=attributes[kCTFontAttributeName] as! CTFont\n        if (CTFontCopyPostScriptName(actual) as String) != entry.font {reject("Unexpected substitute in "+entry.font)}\n        for i in 0..<CTRunGetGlyphCount(run){\n            var glyph=CGGlyph(),p=CGPoint()\n            CTRunGetGlyphs(run,CFRange(location:i,length:1),&glyph)\n            CTRunGetPositions(run,CFRange(location:i,length:1),&p)\n            if glyph==0 {reject("Missing glyph in "+entry.font)}\n            if let outline=CTFontCreatePathForGlyph(actual,glyph,nil) {\n                path.addPath(outline,transform:CGAffineTransform(translationX:p.x,y:p.y))\n            }\n        }\n    }\n    let b=path.boundingBoxOfPath\n    if b.isEmpty || b.width>20000 || b.height>600 {reject("Empty or excessive line")}\n    let scale=min(3,2600/b.width)\n    let w=Int(ceil(b.width*scale))+4,h=Int(ceil(b.height*scale))+4\n    guard let c=CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:w,\n        space:CGColorSpaceCreateDeviceGray(),bitmapInfo:CGImageAlphaInfo.none.rawValue) else {reject("Type raster failed")}\n    c.setFillColor(gray:0,alpha:1);c.fill(CGRect(x:0,y:0,width:w,height:h))\n    c.translateBy(x:2-b.minX*scale,y:2-b.minY*scale)\n    c.scaleBy(x:scale,y:scale)\n    c.addPath(path);c.setFillColor(gray:1,alpha:1);c.fillPath()\n    try Data(bytes:c.data!,count:w*h).write(to:URL(fileURLWithPath:String(index)+".gray"),options:.withoutOverwriting)\n    report.append(Result(font:entry.font,width:w,height:h))\n}\nFileHandle.standardOutput.write(try JSONEncoder().encode(report))\n' : readFileSync5(new URL("./lettering.swift", import.meta.url));
  save6(join7(dir2, "lettering.swift"), src);
  execFileSync6("/usr/bin/swiftc", ["-O", "lettering.swift", "-o", "letter"], { cwd: dir2, timeout: 6e4 });
  const lines = cues2.map(({ text: text2, font, tracking }) => ({ text: text2, font, tracking }));
  const report = JSON.parse(execFileSync6(join7(dir2, "letter"), [], { cwd: dir2, input: JSON.stringify(lines), timeout: 6e4 }));
  return report.map((r, i) => {
    const alpha = readFileSync5(join7(dir2, i + ".gray"));
    need13(alpha.length === r.width * r.height && r.font === lines[i].font, "Check type coverage");
    return { ...r, alpha };
  });
}
var trim = ([a, b]) => "trim=start_frame=" + a + ":end_frame=" + b + ",setpts=PTS-STARTPTS";
function measure(path, span) {
  const w = 180, h = 320;
  const pixels = ff2(...input(path), "-an", "-vf", trim(span) + ",scale=180:320:flags=area,format=gray", "-f", "rawvideo", "pipe:1");
  return edgeStudy(pixels, w, h, span[1] - span[0]);
}
function areaOf(box, w, h) {
  return box.map((q, i) => Math.round(q * (i % 2 ? h : w)));
}
function insert(spec, base, w, h) {
  const { path, w: pw, h: ph, frames } = plate(spec.source, base);
  const duration = spec.span[1] - spec.span[0];
  const [l, t, r, b] = areaOf(spec.box, w, h);
  const scale2 = Math.min((r - l) / pw, (b - t) / ph);
  const width = Math.floor(pw * scale2), height = Math.floor(ph * scale2);
  const pixels = height * spec.ink * 390 / w;
  need13(spec.start + duration <= frames && pixels >= spec.minPixelHeight, "Screen too short or small at 390 pixels");
  need13(width * height * duration * 3 <= 64e6, "Trim or crop the evidence before embedding");
  const data = ff2(...input(path), "-an", "-vf", trim([spec.start, spec.start + duration]) + ",scale=" + width + ":" + height + ":flags=lanczos,format=rgb24", "-f", "rawvideo", "pipe:1");
  need13(data.length === width * height * duration * 3, "Incomplete insert");
  return { data, x: Math.round((l + r - width) / 2), y: Math.round((t + b - height) / 2), width, height, pixels };
}
function blend2(frame, p, color, a) {
  const b = 1 - a;
  frame[p] = Math.round(frame[p] * b + color[0] * a);
  frame[p + 1] = Math.round(frame[p + 1] * b + color[1] * a);
  frame[p + 2] = Math.round(frame[p + 2] * b + color[2] * a);
}
function sample({ alpha, width, height }, x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), u = x - ix, v = y - iy, a = iy * width + ix;
  if (ix < 0 || iy < 0 || ix >= width - 1 || iy >= height - 1) return 0;
  return ((alpha[a] * (1 - u) + alpha[a + 1] * u) * (1 - v) + (alpha[a + width] * (1 - u) + alpha[a + width + 1] * u) * v) / 255;
}
function title(c, art, frame, w, h, f, framed, gesture) {
  const [start, end] = c.span;
  const attack = step(f, start - 1, start + 4), settle2 = step(f, start + 4, start + 9);
  const pulse = attack - settle2, exit = step(f, end - 4, end);
  const beat = c.forward && !framed ? f - c.forward.at : -99;
  const forward = step(beat, 4, 6), rise = 0.3 * step(beat, 0, 5) - 0.2 * step(beat, 6, 13);
  const width = c.w * (1 + 0.036 * pulse - 0.05 * (1 - attack)), height = c.h * (0.8 + 0.2 * attack + 0.04 * pulse);
  const left = c.x - width * 0.5, top = c.y - height + c.h * (0.105 * (1 - attack) - 0.035 * exit - rise);
  const [l, t, r, b] = gesture ? areaOf(gesture.box, w, h) : [0, 0, 0, 0];
  let pixels = 0, behind = 0, front = 0;
  for (let y = Math.floor(top); y <= Math.ceil(top + height); y++) {
    for (let x = Math.floor(left); x <= Math.ceil(left + width); x++) {
      const a = sample(art, (x - left + 0.5) * art.width / width, (y - top + 0.5) * art.height / height);
      const p = (y * w + x) * 4;
      if (forward && frame[p + 3] && a < 1) {
        const shade = sample(art, (x - left + 0.5) * art.width / width, (y - top + 0.5 - h * 4e-3) * art.height / height);
        if (shade) blend2(frame, p, navy, 0.68 * shade * forward * (1 - a) * (1 - exit) * frame[p + 3] / 255);
      }
      if (!a) continue;
      let mask = 0;
      if (c.depth === "behind" && !framed) mask = frame[p + 3] / 255;
      if (c.depth === "gesture" && x >= l && x < r && y >= t && y < b) {
        const light2 = frame[p] * 0.32 + frame[p + 1] * 0.58 + frame[p + 2] * 0.1;
        mask = step(light2, gesture.dark, gesture.light);
      }
      behind += mask * a * (1 - forward);
      pixels += a;
      blend2(frame, p, c.ink, a * (1 - mask) * (1 - forward) * attack * (1 - exit));
      if (forward) {
        const coverage = forward / (1 - (1 - mask) * (1 - forward) * a * attack * (1 - exit));
        blend2(frame, p, c.over, a * coverage * attack * (1 - exit));
        front += mask * a * forward;
      }
    }
  }
  return {
    id: c.id,
    span: [Math.floor(left), Math.floor(top), Math.ceil(left + width), Math.ceil(top + height)],
    coverage: pixels,
    hidden: behind / Math.max(1, pixels),
    front: front / Math.max(1, pixels)
  };
}
var navy = [15, 23, 30];
var deep = [17, 19, 19];
var accent = [255, 197, 104];
function picture2(frame, w, h, f, setup) {
  const { layout, letters, job, rig, screen: screen3 } = setup;
  const { edge: edge2, framed, cues: cues2 } = layout;
  const band2 = job.screen?.span;
  const opened = band2 ? step(f, band2[0] - 10, band2[0]) - step(f, band2[1], band2[1] + 10) : 0;
  const limit = Math.min(h, Math.floor(edge2 * h));
  const [l, t, r, b] = screen3 ? areaOf(job.screen.box, w, h) : [0, 0, 0, 0];
  const reveal = job.screen?.reveal;
  const endX = screen3 ? screen3.x + screen3.width * (reveal ? reveal.from + (1 - reveal.from) * step(f, reveal.at - 1, reveal.at + 6) : 1) : 0;
  for (let y = 0; y < limit; y++) {
    const shade = 0.46 * (1 - step(y, 0.16 * h, limit)), open = opened * (framed || y < limit - 1 ? 1 : 0.6);
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4, clear = framed ? 1 : 1 - frame[p + 3] / 255;
      if (!clear) continue;
      blend2(frame, p, navy, shade * clear);
      if (!open) continue;
      blend2(frame, p, deep, open * clear);
      if (y >= limit - 2) blend2(frame, p, accent, open * clear * 0.72);
      if (x >= l && x < r && y >= t && y < b && inside(band2, f) && x >= screen3.x && x < endX && y >= screen3.y && y < screen3.y + screen3.height) {
        const off = 3 * ((f - band2[0]) * screen3.width * screen3.height + (y - screen3.y) * screen3.width + x - screen3.x);
        frame[p] = screen3.data[off];
        frame[p + 1] = screen3.data[off + 1];
        frame[p + 2] = screen3.data[off + 2];
      }
    }
  }
  const visible = [];
  for (const [i, c] of cues2.entries()) if (inside(c.span, f)) {
    const reading = title(c, letters[i], frame, w, h, f, framed, rig.gesture);
    const area = reading.span.map((x, i2) => x / (i2 % 2 ? h : w));
    need13(within(area, rig.safe) && !rig.protect.some((p) => meets(area, p)), "Moving art left its limits at " + f);
    need13(reading.hidden < 0.48, "Too much copy hidden at " + f);
    if (c.forward && !framed && f === c.forward.at + 5) need13(reading.hidden + reading.front < 4e-3, "Lift must clear the crown at " + f);
    visible.push(reading);
  }
  return { f, visible, open: opened, screenRight: opened ? Math.ceil(endX) : null };
}
async function render(setup, master2, sound2) {
  const { job, take, mask, layout } = setup, { w, h } = take;
  const network = ["-nostdin", "-v", "error", "-xerror", "-n"];
  const cut = trim(job.span), filters = layout.framed ? ["-vf", cut + ",format=rgba"] : [...input(mask), "-filter_complex", "[0:v]" + cut + ",format=rgb24[bg];[1:v]" + cut + ",format=gray[m];[bg][m]alphamerge,format=rgba[base]", "-map", "[base]"];
  const decode = spawn4(
    "ffmpeg",
    [...network, ...input(take.path), ...filters, "-an", "-f", "rawvideo", "pipe:1"],
    { stdio: ["ignore", "pipe", "pipe"], timeout: 18e4 }
  );
  const encode = spawn4(
    "ffmpeg",
    [
      ...network,
      "-f",
      "rawvideo",
      "-pixel_format",
      "rgba",
      "-video_size",
      w + "x" + h,
      "-framerate",
      "30",
      "-i",
      "pipe:0",
      "-f",
      "wav",
      "-i",
      sound2,
      "-threads",
      "5",
      "-pix_fmt",
      "yuv420p",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-g",
      "1",
      "-qp",
      "14",
      "-c:a",
      "pcm_s16le",
      "-movie_timescale",
      "48000",
      master2
    ],
    { stdio: ["pipe", "ignore", "pipe"], timeout: 18e4 }
  );
  const finish = (p) => new Promise((ok, fail) => {
    let errors = "";
    p.stderr.on("data", (s) => {
      errors = (errors + s).slice(-1024);
    });
    p.once("error", fail);
    p.once("close", (v) => v === 0 ? ok() : fail(Error("Compositing stopped. " + errors)));
  });
  const evidence = [];
  async function* sequence() {
    const size = w * h * 4;
    let offset = 0, frame = Buffer.allocUnsafe(size), f = job.span[0];
    for await (const block of decode.stdout) {
      let index = 0;
      while (index < block.length) {
        const n = Math.min(block.length - index, size - offset);
        block.copy(frame, offset, index, index + n);
        offset += n;
        index += n;
        if (offset === size) {
          evidence.push(picture2(frame, w, h, f++, setup));
          yield frame;
          frame = Buffer.allocUnsafe(size);
          offset = 0;
        }
      }
    }
    need13(!offset && f === job.span[1], "Incomplete camera or mask sequence");
  }
  try {
    await Promise.all([finish(decode), finish(encode), pipeline3(sequence(), encode.stdin)]);
  } finally {
    for (const p of [decode, encode]) if (p.exitCode === null) p.kill();
  }
  return evidence;
}
async function present(args) {
  need13(args.length === 2, "present scene.json new-folder");
  const [file, folder] = args, base = dirname4(resolve7(file)), out = resolve7(folder), at = (n) => join7(out, n);
  const job = json2(file), rig = stageSpec(job);
  need13(process.platform === "darwin", "Presenter lettering uses local macOS Core Text");
  const take = plate(job.take, base), { w, h, frames, audio } = take;
  need13(
    w * 16 === h * 9 && w >= 360 && w <= 1080 && frames <= 1800 && job.span[1] <= frames && audio.length === 1 && Number(audio[0].start_time) === 0 && Number(audio[0].sample_rate) === 48e3 && [1, 2].includes(audio[0].channels),
    "Use up to one minute of 9:16 camera with one zero-based 48 kHz track"
  );
  const screen3 = job.screen ? insert(job.screen, base, w, h) : null;
  mkdirSync5(out, { mode: 448 });
  const mask = at("person.mov");
  let study = { top: rig.top, issues: [], scans: [] }, reason = null;
  if (rig.mask) {
    const plateMask = plate(rig.mask, base);
    need13(w === plateMask.w && h === plateMask.h && frames === plateMask.frames, "Rig matte clock or dimensions changed");
    copyFileSync2(plateMask.path, mask, constants3.COPYFILE_EXCL);
    need13(digest8(mask) === rig.mask.sha256, "Matte changed during copy");
    study = measure(mask, job.span);
  } else if (rig.mode === "auto") {
    try {
      await portrait(take.path, mask);
      study = measure(mask, job.span);
    } catch (e) {
      if (!rig.top) throw e;
      reason = "Automatic extraction unavailable. " + e.message.slice(0, 220);
      study.issues.push([0, "unavailable"]);
    }
  }
  save6(at("edges.json"), print({ study, reason }));
  const letters = typeset(job.cues, out), layout = stageLayout(job, study, letters, w, h);
  if (job.screen) need13(rig.protect.every((box) => box[1] > layout.edge), "Reposition the seam above protected equipment");
  const [a, b] = job.span, count = b - a, channels = audio[0].channels;
  const pcm = ff2(...input(take.path), "-vn", "-af", "atrim=start_sample=" + a * 1600 + ":end_sample=" + b * 1600, "-f", "s16le", "pipe:1");
  need13(pcm.length === count * 1600 * channels * 2, "Short dialogue");
  save6(at("voice.wav"), writePcm16(new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length / 2), 48e3, channels));
  const evidence = await render({ take, mask, layout, job, letters, rig, screen: screen3 }, at("master.mov"), at("voice.wav"));
  const master2 = input(at("master.mov"));
  need13(
    ff2(...master2, "-vn", "-f", "s16le", "pipe:1").equals(readPcm16(readFileSync5(at("voice.wav")), 48e3, count * 1600).pcm),
    "PCM changed"
  );
  ff2(
    ...master2,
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
    "-movflags",
    "+faststart",
    "-movie_timescale",
    "48000",
    at("review.mp4")
  );
  const info = JSON.parse(execFileSync6("ffprobe", ["-v", "error", "-count_frames", "-show_streams", "-of", "json", at("review.mp4")]));
  need13(info.streams.some((s) => s.codec_type === "video" && Number(s.nb_read_frames) === count && s.width === w && s.height === h && s.avg_frame_rate === "30/1") && info.streams.some((s) => s.codec_type === "audio" && Number(s.start_time) === 0 && Number(s.sample_rate) === 48e3 && Math.abs(Number(s.duration) - count / 30) < 3e-5), "Review clock changed");
  for (const source of [job.take, rig.mask, job.screen?.source].filter(Boolean)) {
    need13(digest8(resolve7(base, source.file)) === source.sha256, "Inputs changed during render");
  }
  const decision = layout.framed ? "framed" : rig.mode === "auto" ? "vision" : "provided";
  const assets = ["review.mp4", "voice.wav", "master.mov", "edges.json", ...!reason && rig.mode !== "framed" ? ["person.mov"] : []];
  const result = seal({
    schema: 1,
    kind: "presenter",
    job,
    engine: digest8(fileURLToPath4(import.meta.url)),
    decision,
    reason,
    rig,
    layout,
    screen: screen3 ? { box: job.screen.box, estimatedPixels: screen3.pixels } : null,
    fonts: letters.map(({ font, alpha }) => ({ font, sha256: sha(alpha) })),
    frames: evidence,
    outputs: Object.fromEntries(assets.map((k) => [k, digest8(at(k))]))
  });
  save6(at("delivery.json"), print(result));
  return { review: at("review.mp4"), hash: result.hash, decision, issues: study.issues.length, frames: count };
}

// ../studio/finish.mjs
var need14 = (ok, reason) => {
  if (!ok) throw new TypeError(reason);
};
var json3 = async (path) => JSON.parse(await readFile5(path, "utf8"));
var run4 = promisify3(execFile3);
var integer5 = (n, a, b) => Number.isSafeInteger(n) && n >= a && n <= b;
var id4 = (s) => typeof s === "string" && /^[a-z][a-z0-9-]{0,39}$/.test(s) && s !== "constructor";
async function media(path) {
  const stat = await lstat4(path);
  need14(stat.isFile() && stat.size > 0, "Expected a local media file.");
  const digest9 = createHash5("sha256");
  for await (const chunk of createReadStream3(path)) digest9.update(chunk);
  return { path, bytes: stat.size, sha256: digest9.digest("hex") };
}
async function speaker(score, path) {
  verify(score, "spot");
  const take = await media(resolve8(path));
  need14(take.sha256 === score.source, "Recording changed since spotting.");
  return seal({
    schema: 1,
    kind: "speaker",
    format: score.format,
    source: take,
    picture: score.picture,
    hold: score.hold,
    score: score.hash,
    root: "Speaker " + score.hash.slice(0, 12)
  });
}
async function probe3(path, format2) {
  const still = /\.png$/i.test(path);
  need14(still || /\.(mov|mp4)$/i.test(path), "Use MOV, MP4 or single PNG plates.");
  const file = await media(path);
  const args = [
    "-v",
    "error",
    "-protocol_whitelist",
    "file",
    "-f",
    still ? "png_pipe" : "mov",
    "-select_streams",
    "v",
    "-show_streams",
    "-show_entries",
    "stream=width,height,nb_frames,avg_frame_rate,r_frame_rate,sample_aspect_ratio,start_time:stream_side_data=rotation",
    "-of",
    "json",
    path
  ];
  const streams = JSON.parse((await run4("ffprobe", args, { timeout: 3e4 })).stdout).streams;
  need14(streams?.length === 1, "Supply one picture per plate.");
  const s = streams[0], [n, d] = format2.rate;
  need14(s.width === format2.width && s.height === format2.height, "Plate dimensions differ from the study.");
  if (!still) {
    const spec = format(s), [a, b] = spec.rate.split("/").map(Number);
    need14(
      a * d === b * n && Number(s.start_time) === 0 && spec.frames <= format2.frames + Math.ceil(n / d) * 30,
      "Conform the plate rate, start and length to the study."
    );
    const pts = JSON.parse((await run4("ffprobe", [
      "-v",
      "error",
      "-protocol_whitelist",
      "file",
      "-f",
      "mov",
      "-select_streams",
      "v:0",
      "-show_entries",
      "packet=pts_time",
      "-of",
      "json",
      path
    ], { timeout: 6e4, maxBuffer: 4e6 })).stdout);
    const times = pts.packets.map((p) => Number(p.pts_time)).sort((a2, b2) => a2 - b2);
    need14(times.length === spec.frames && times.every((v, i) => Math.abs(v * n / d - i) < 0.05), "Variable frame rate in plate.");
    return { ...file, frames: spec.frames, still };
  }
  return { ...file, still };
}
function master(format2, tracks) {
  const samples = Math.round(format2.frames * 48e3 * format2.rate[1] / format2.rate[0]);
  const data = new Float64Array(samples * 2);
  for (const { wav, gainDb } of tracks) {
    need14(Number.isFinite(gainDb) && gainDb >= -72 && gainDb <= 24, "Check stem gain in dB.");
    const { channels, pcm } = readPcm16(wav, 48e3, samples), gain = 10 ** (gainDb / 20);
    for (let i = 0; i < samples; i++) {
      const j = i * channels * 2;
      data[i * 2] += pcm.readInt16LE(j) * gain;
      data[i * 2 + 1] += pcm.readInt16LE(channels === 1 ? j : j + 2) * gain;
    }
  }
  let peak = 0;
  for (const v of data) peak = Math.max(peak, Math.abs(v));
  need14(peak > 0 && peak < 32767, "Mix is silent or clips. Check all stem levels.");
  return { wav: writePcm16(Int16Array.from(data, Math.round), 48e3, 2), peakDb: 20 * Math.log10(peak / 32768) };
}
function shifted(track, move) {
  if (!move) return track;
  need14(Array.isArray(move) && move.length && move.every((r, i) => r.length === 3 && integer5(r[0], (move[i - 1]?.[0] ?? -1) + 1, 108e4) && r.slice(1).every((v) => Number.isFinite(v) && Math.abs(v) <= 1e5)), "Supply ordered frame and x,y shifts.");
  const sample2 = (rows, f) => {
    const i = rows.findIndex((t) => t[0] >= f);
    if (i < 0) return rows.at(-1).slice(1);
    if (!i) return rows[0].slice(1);
    const a = rows[i - 1], b = rows[i], k = (f - a[0]) / (b[0] - a[0]);
    return [1, 2].map((j) => a[j] + k * (b[j] - a[j]));
  };
  const times = [...new Set([...track, ...move].map((r) => r[0]))].sort((a, b) => a - b);
  return times.map((f) => {
    const [x, y] = sample2(track, f), [dx, dy] = sample2(move, f);
    return [f, x + dx, y + dy];
  });
}
function typeRun(d, captions, format2, cut, design) {
  const { from = 0, to = captions.length, x = format2.width / 2, y: baseY = format2.height * 0.78, accents = [], omit = [], accent: accent2 = {} } = d.captions;
  need14(integer5(from, 0, captions.length - 1) && integer5(to, from + 1, captions.length) && [accents, omit].every((list2) => Array.isArray(list2) && list2.every((i) => integer5(i, from, to - 1))), "Use indices from captions.json.");
  const windows = /* @__PURE__ */ new Map();
  for (const [index, first, last] of d.captions.windows ?? []) {
    need14(
      integer5(index, from, to - 1) && !windows.has(index) && !omit.includes(index) && integer5(first, captions[index].span[0], captions[index].span[1] - 1) && integer5(last, first + 1, captions[index].span[1]),
      "Trim within the original spoken phrase or omit a duplicate."
    );
    windows.set(index, [first, last]);
  }
  const fps2 = format2.rate[0] / format2.rate[1];
  return captions.flatMap(({ text: text2, span: [a, b] }, i) => {
    if (i < from || i >= to || omit.includes(i)) return [];
    if (windows.has(i)) [a, b] = windows.get(i);
    const stress = accents.includes(i), style = stress ? { ...d.captions, ...accent2 } : d.captions;
    const shot = cut.shots.find((s) => s.start <= a && a < s.end);
    const stage = design.shots?.[shot?.id];
    const y = stage?.captionY ?? d.captions.positions?.[stage?.mode] ?? baseY;
    const top = y - style.size * 0.65, bottom = y + style.size * 0.88;
    need14(top >= 0 && bottom <= format2.height, "Caption " + i + " is outside the picture.");
    for (const s of cut.shots) {
      if (s.end <= a || b <= s.start) continue;
      const band2 = design.shots?.[s.id]?.avoid;
      if (band2) need14(bottom <= band2[0] || top >= band2[1], "Caption " + i + " crosses the protected band in " + s.id);
    }
    const land = Math.min(Math.round(0.105 * fps2), Math.floor((b - a) * 0.23));
    const poses = land < 2 ? [[a, x, y]] : [
      [a, x, y + style.size * 0.28, 95, 0, 62, 84],
      [a + land, x, y, stress ? 103 : 100, 0, 100, stress ? 107 : 100]
    ];
    if (stress && land >= 2) poses.push([a + 2 * land, x, y]);
    return [{
      id: d.id + "-" + i,
      slot: d.slot,
      text: text2,
      span: [a, b],
      poses,
      font: style.font,
      face: style.face,
      size: style.size,
      color: style.color,
      maxWidth: style.maxWidth
    }];
  });
}
function compose(record3, handoff, design, portrait2, plates, audio) {
  verify(record3, "audition");
  const { score, ideas } = record3, { format: format2 } = score, { frames } = format2;
  const select = handoff?.pick, index = ideas.treatments.findIndex((t) => t.id === select?.id);
  if (select?.kind === "directed-pick") verify(select, "directed-pick");
  need14(handoff?.stage === "animatic" && index >= 0 && select.audition === record3.hash && select.graph === record3.graphs[index] && design?.schema === 1 && design.graph === select.graph && id4(design.id), "Use the exact selected study and choice.");
  const { graph, cut, captions } = compileIdeas(score, ideas)[index];
  need14(!design.title || typeof design.title === "string" && design.title.trim() && design.title.length <= 140, "Supply a short title.");
  need14(handoff.source === score.source && graph.hash === design.graph && cut.hash === handoff.cut, "Rebuild from the original take and shot plan.");
  if (portrait2) {
    verify(portrait2, "speaker");
    need14(portrait2.score === score.hash && portrait2.source.sha256 === score.source, "Wrong speaker or recording.");
  }
  const art = {}, layers = [], seen = /* @__PURE__ */ new Set(), used = /* @__PURE__ */ new Set(), inherited = [], slots = /* @__PURE__ */ new Map();
  const byId = new Map(graph.layers.map((l) => [l.id, l]));
  need14(Array.isArray(design.layers) && design.layers.length && design.layers.length <= 1200, "Specify the picture layers in painter order.");
  const staged = design.layers.flatMap((d) => d?.captions ? typeRun(d, captions, format2, cut, design) : [d]);
  need14(staged.length <= 1600, "Too many layers after expanding the captions.");
  for (const d of staged) {
    need14(d && id4(d.id) && !seen.has(d.id), "Expected a unique production layer ID.");
    seen.add(d.id);
    let layer;
    if (d.keep) {
      const src = byId.get(d.keep);
      need14(src && !d.media && !d.poses && !d.text && !d.parts, "Unknown or conflicting study layer " + d.keep);
      const [a, b] = d.span ?? src.span;
      need14(integer5(a, src.span[0], src.span[1] - 1) && integer5(b, a + 1, src.span[1]), "Cannot extend an inherited layer.");
      const [dx, dy] = d.shift ?? [0, 0];
      need14([dx, dy].every((k) => Number.isFinite(k) && Math.abs(k) < 1e5), "Invalid stage shift.");
      layer = { ...src, id: d.id, name: d.id, span: [a, b], position: shifted(src.position, d.move).map(([f, x, y]) => [f, x + dx, y + dy]) };
      if (src.art) {
        art[d.id] = graph.art[src.art];
        layer.art = d.id;
      }
      inherited.push([d.id, d.keep]);
    } else if (d.media) {
      const actor = d.media === "speaker", source = actor ? portrait2 : plates.get(d.media);
      need14(source && !d.text && !d.parts, "Missing or conflicting media " + d.media);
      const [a, b] = d.span ?? [0, frames], offset = actor ? a : d.offset ?? 0;
      need14(integer5(a, 0, frames - 1) && integer5(b, a + 1, frames) && integer5(offset, 0, 1e5) && (actor ? d.offset === void 0 : source.still ? offset === 0 : offset + b - a <= source.frames), "Short or retimed source " + d.media);
      layer = makeLayer({ ...d, poses: d.poses ?? [[a, 0, 0]], span: [a, b] }, score, art, true);
      layer.media = d.media;
      layer.offset = offset;
      used.add(d.media);
    } else layer = makeLayer(d, score, art);
    if (d.tracking !== void 0) {
      need14(layer.text && integer5(d.tracking, -150, 500), "Tracking needs editable type and a value from -150 to 500.");
      layer.style = { ...layer.style, tracking: d.tracking };
    }
    if (d.opacity) {
      need14(
        Array.isArray(d.opacity) && d.opacity.length && d.opacity.every((r, i) => r.length === 2 && integer5(r[0], (d.opacity[i - 1]?.[0] ?? -1) + 1, frames) && Number.isFinite(r[1]) && r[1] >= 0 && r[1] <= 100),
        "Use ordered frame and opacity pairs."
      );
      layer.opacity = d.opacity;
    }
    if (d.slot !== void 0) {
      need14(layer.text && id4(d.slot), "Give only text an exclusive slot with a short name.");
      if (!slots.has(d.slot)) slots.set(d.slot, []);
      slots.get(d.slot).push(layer);
    }
    layers.push(layer);
  }
  for (const [name2, group] of slots) {
    group.sort((a, b) => a.span[0] - b.span[0]);
    for (let i = 1; i < group.length; i++) {
      const a = group[i - 1], b = group[i], start = b.span[0], end = Math.min(a.span[1], b.span[1]);
      need14(start >= end, "Text slot " + name2 + ": " + a.id + " and " + b.id + " overlap at frames " + start + "\u2013" + (end - 1) + ".");
    }
  }
  need14(inherited.length, "Carry at least one selected study layer into the production.");
  for (const k of plates.keys()) need14(used.has(k), "Unbound plate " + k);
  const shots = cut.shots.map((s) => {
    const entry = design.shots?.[s.id], mode = entry?.mode;
    need14(["studio", "split", "world", "picture"].includes(mode), "Stage every shot including " + s.id);
    if (entry.avoid !== void 0) need14(Array.isArray(entry.avoid) && entry.avoid.length === 2 && integer5(entry.avoid[0], 0, format2.height - 1) && integer5(entry.avoid[1], entry.avoid[0] + 1, format2.height), "Supply a vertical band to protect.");
    const covers = (l) => l.span[0] <= s.hit && l.span[1] >= s.read[1] && l.opacity.some((r, i) => r[1] > 0 && (l.opacity[i - 1]?.[0] ?? -1) < s.read[1] && (l.opacity[i + 1]?.[0] ?? frames) > s.hit);
    if (mode === "studio" || mode === "split") {
      const actor = layers.findIndex((l) => l.media === "speaker" && covers(l));
      need14(actor >= 0, "Speaker must cover the read in " + s.id);
      if (entry.behind) need14(layers.some((l, i) => i < actor && l.id === entry.behind && l.text && covers(l)), "Missing behind-head text in " + s.id);
    }
    if (mode === "world") need14(plates.has(entry.plate) && !plates.get(entry.plate).still && layers.some((l) => l.media === entry.plate && covers(l)), "World needs a moving plate on its read in " + s.id);
    return { ...s, mode, behind: entry.behind ?? null, plate: entry.plate ?? null, avoid: entry.avoid ?? null };
  });
  const markers = cut.markers.map((m) => ({ f: m.frame, label: m.notes.map((t) => {
    const shot = shots.find((s, i) => s.start === m.frame && t === s.id + " / " + cut.shots[i].mode);
    return shot ? shot.id + " / " + shot.mode : t;
  }).join(" / ") }));
  const film = seal({
    kind: "production",
    schema: 1,
    revision: 1,
    root: "Film " + design.id + " " + sha(JSON.stringify(design)).slice(0, 10),
    planHash: cut.hash,
    sceneHash: graph.hash,
    format: graph.format,
    layers,
    art,
    markers,
    landmarks: [],
    speaker: used.has("speaker") ? portrait2 : null,
    media: [...plates].map(([id5, file]) => ({ id: id5, ...file })),
    audio,
    shots,
    inherited,
    warnings: ["Check the rendered crossings, matte edges, fonts, voice and music by ear."]
  });
  need14(Buffer.byteLength(print(film)) < 4e6, "The native graph must fit under 4 MB.");
  const board = { schema: 1, id: design.id, revision: 1, rate: format2.rate, directions: [{
    id: design.id,
    title: design.title || design.id,
    clip: "film.mp4",
    frames,
    label: "Production",
    objects: [...new Set(shots.map((s) => s.subject))],
    chapters: shots.map((s) => ({ frame: s.hit, title: s.action.slice(0, 290) }))
  }] };
  return {
    "film.json": print(film),
    "board.json": print(board),
    "captions.srt": subtitles(captions, format2),
    "inspect.json": print({
      schema: 1,
      projectApproval: null,
      source: record3.hash,
      choice: select.id,
      graph: film.hash,
      transcription: score.transcription,
      shots,
      joins: cut.bridges,
      frames: [.../* @__PURE__ */ new Set([...cut.inspect, ...layers.filter((l) => l.media).flatMap((l) => [l.span[0], l.span[1] - 1])])].sort((a, b) => a - b)
    })
  };
}
async function prepare2(book, draft, file, out) {
  const record3 = await json3(book), handoff = await json3(resolve8(draft, "production.json")), design = await json3(file);
  verify(record3, "audition");
  verify(record3.score, "spot");
  const relative = (p) => resolve8(dirname5(file), p);
  const portrait2 = design.speaker ? await json3(relative(design.speaker)) : null;
  if (portrait2) need14((await media(portrait2.source.path)).sha256 === record3.score.source, "Speaker bytes changed.");
  const plates = /* @__PURE__ */ new Map(), format2 = record3.score.format;
  for (const [key, path] of Object.entries(design.plates ?? {})) {
    need14(id4(key) && key !== "speaker", "Use short plate names distinct from speaker.");
    plates.set(key, await probe3(relative(path), format2));
  }
  const wav = await readFile5(resolve8(draft, "mix.wav"));
  const index = record3.ideas.treatments.findIndex((t) => t.id === handoff.pick?.id);
  need14(
    index >= 0 && sha(wav) === handoff.mix && sha(await readFile5(resolve8(dirname5(book), "track-" + index + ".wav"))) === handoff.mix,
    "The selected screening soundtrack changed."
  );
  const dialogue = await readFile5(resolve8(draft, "dialogue.wav"));
  need14(sha(dialogue) === record3.score.dialogue.sha256, "Dialogue differs from the original score.");
  const { audio: plan, edits: edits2 } = compileIdeas(record3.score, record3.ideas)[index];
  need14(sound(plan, { dialogue, edits: edits2 }).manifest.master.sha256 === handoff.mix, "Soundtrack does not belong to the chosen direction.");
  const tracks = [{ wav, gainDb: design.voiceDb ?? 0, source: handoff.mix }];
  need14(!design.stems || Array.isArray(design.stems) && design.stems.length <= 8, "Supply up to eight sound beds.");
  for (const stem of design.stems ?? []) {
    const path = relative(stem.path);
    const stat = await lstat4(path);
    need14(stat.isFile() && stat.size <= 4e7, "Use a local PCM WAV stem.");
    const wav2 = await readFile5(path);
    tracks.push({ wav: wav2, gainDb: stem.gainDb ?? 0, source: sha(wav2) });
  }
  const mix2 = master(format2, tracks);
  const audio = {
    path: resolve8(out, "master.wav"),
    bytes: mix2.wav.length,
    sha256: sha(mix2.wav),
    peakDb: mix2.peakDb,
    stems: tracks.map(({ source, gainDb }) => ({ source, gainDb }))
  };
  const files = compose(record3, handoff, design, portrait2, plates, audio);
  return { "master.wav": mix2.wav, ...files };
}
async function cli(args) {
  const [cmd, ...a] = args;
  if (cmd === "present") return console.log(print(await present(a)));
  if (["transfer", "bind-press", "plate-press"].includes(cmd)) return console.log(print(transferCommand(cmd, a)));
  if (["volume", "flight", "revolve"].includes(cmd)) return console.log(print(await volumeCommand(cmd, a)));
  if (["outline", "pitch", "select-study"].includes(cmd)) {
    const result = pitchCommand(cmd, a);
    if (result.status === "hold") process.exitCode = 3;
    return console.log(print(result));
  }
  if (["commission", "choose", "reflect", "feedback"].includes(cmd)) return console.log(await commissionCommand(cmd, a));
  if (["intent", "reading", "editorial", "decide", "compare-readings"].includes(cmd)) return console.log(await editorial(cmd, a));
  if (cmd === "speaker" && a.length === 3) {
    const s = await speaker(await json3(a[0]), a[1]);
    await writeFile4(a[2], print(s), { flag: "wx", mode: 384 });
    return console.log(s.hash);
  }
  if (cmd === "build" && a.length === 4) {
    const out = resolve8(a[3]), files = await prepare2(...a);
    await mkdir3(out, { mode: 448 });
    for (const name2 of ["master.wav", "captions.srt", "board.json", "inspect.json", "film.json"])
      await writeFile4(resolve8(out, name2), files[name2], { flag: "wx", mode: 384 });
    return console.log(JSON.parse(files["film.json"]).hash);
  }
  if (cmd === "verify" && a.length === 1) {
    const g = await json3(a[0]);
    verify(g, "production");
    for (const f of [...g.media, g.audio, ...g.speaker ? [g.speaker.source] : []]) {
      need14((await media(f.path)).sha256 === f.sha256, "Changed media. Rebuild before opening AE.");
    }
    return console.log(g.hash);
  }
  const usage = "finish.mjs speaker spot.json take.mov speaker.json | build audition.json draft design.json new-folder | verify film.json | " + commissionUsage + " | " + editorialUsage + " | " + pitchUsage;
  if (cmd === "--help") return console.log(usage + " | " + volumeUsage + " | " + transferUsage + " | present scene.json new-folder");
  throw new TypeError(usage);
}
if (!workerMode && process.argv[1] && resolve8(process.argv[1]) === fileURLToPath5(import.meta.url))
  cli(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 2;
  });
export {
  compose,
  master,
  prepare2 as prepare,
  speaker
};
