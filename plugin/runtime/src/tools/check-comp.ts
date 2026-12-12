// ae_check_comp (finish plan, stage 1): one call that walks a comp's work
// area (or a given range), measures every frame in Node and lists what a
// viewer would notice: flagged moments, stretches, structure findings read
// from the project, and one contact sheet of the flagged moments.
//
// A tool of its own rather than another ae_render_frame option: that tool
// renders at most 32 frames a call and keeps whole frames for its per-frame
// reports; this one streams hundreds of frames at a reduced size, holds only
// the previous frame and small records, and returns one report. It shares
// ae_render_frame's capture pieces (the saveFrameToPng snippet, the OCIO
// display-transform capture, the colour conversion and the settled read).
//
// The capture path sits behind FrameSource (frame numbers in, file paths out)
// so a render-queue PNG sequence can be added later without touching the
// measuring.

import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { z } from "zod";

import { decodePng, encodePngSrgb8, type DecodedPng } from "../color/png16.js";
import { busyness } from "../color/place-measures.js";
import { settleTimeoutFor, stampFiles, waitForSettled, type FileStamp, type UnsettledFile } from "../color/settled-read.js";
import { composeContactSheet, LABEL_CHAR_PX, resample, type Rgb } from "../color/sheet.js";
import {
  PieceWatcher,
  resolveWatchThresholds,
  watchArgsError,
  type MomentFlag,
  type PieceFindings,
  type Stretch,
  type WatchThresholds,
} from "../color/watch.js";
import { rejectedOutputPath } from "../config.js";
import { errorResult } from "../errors.js";
import { readOnlyMode } from "../policy.js";
import type { AeTransport } from "../transport/AeTransport.js";
import { colorConversion, iccManagedReason, type ColorPayload, type Convert } from "./capture-shared.js";
import {
  captureJsx,
  IDLE_TIME_DRIVEN,
  planJsx,
  structureJsx,
  type HideLayer,
  type StructureOptions,
} from "./check-comp-jsx.js";
import { defineTool, jsonResult, toMcpResult, type ArgsOf } from "./define-tool.js";

// ---------------------------------------------------------------------------
// The capture path
// ---------------------------------------------------------------------------

export interface CapturedFrame {
  frame: number;
  /** The written file, when the capture finished. */
  path?: string;
  error?: string;
}

/** What the capture reports about how it captured: colour settings and the size it asked for. */
export interface CaptureInfo extends ColorPayload {
  bgColor?: Rgb | null;
  resolution?: {
    asked: number | null;
    before: [number, number] | null;
    set: boolean;
    restored?: boolean;
    setError?: string;
    restoreError?: string;
  };
  /** The layers switched off for the capture (the caption measure), null when none were. */
  hidden?: {
    layers: HideLayer[];
    set: boolean;
    restored?: boolean;
    restoreError?: string;
  } | null;
}

export interface CaptureChunk {
  frames: CapturedFrame[];
  info: CaptureInfo;
  /** Wall time of the capture, settle wait included. */
  seconds: number;
  /**
   * Captures asked of After Effects that had not finished writing when the
   * wait ended (no capture finished for the stall limit): After Effects may
   * still write them, so their folder must not be deleted and no more
   * captures may be queued behind them.
   */
  outstanding: string[];
}

export interface CaptureFailure {
  error: string;
  details?: unknown;
  /** As CaptureChunk.outstanding: captures the failed script may already have queued. */
  outstanding: string[];
}

/** Frame numbers in, file paths out. */
export interface FrameSource {
  capture(frames: number[], dir: string): Promise<CaptureChunk | CaptureFailure>;
}

/**
 * How long the wait for a chunk goes on after the last capture finished
 * before After Effects is taken to have stopped writing (60 s: a quarter-size
 * capture of a heavy comp takes a few seconds, not a minute).
 */
export const CAPTURE_STALL_MS = 60_000;

/** The frame number a capture path names (frame-<k>.png), or null. */
export function frameOfCapture(file: string): number | null {
  const m = /frame-(\d+)\.png$/.exec(file);
  return m ? Number(m[1]) : null;
}

const frameFile = (dir: string, frame: number) =>
  path.join(dir, `frame-${frame}.png`).replace(/\\/g, "/");

/**
 * saveFrameToPng, a chunk at a time, waiting for the asynchronously written
 * files. The wait follows After Effects' pace: it goes on while captures keep
 * finishing and ends when none has finished for `stallMs`, so a long or heavy
 * comp is not cut off by a budget fixed in advance. Whatever is not finished
 * then is returned as `outstanding`; a script that failed part way, or a call
 * that timed out after After Effects took it, is waited on the same way
 * before the failure is returned, since the frames it queued are still
 * written.
 */
export function aeFrameSource(
  transport: AeTransport,
  comp: string | number,
  opts: {
    factor: number | null;
    tryOcio: boolean;
    settleTimeoutMs?: number;
    stallMs?: number;
    pixels: number;
    /** Layers to switch off for the captures (the caption measure); never in read-only mode. */
    hide?: HideLayer[] | null;
  },
): FrameSource {
  const stallMs = opts.stallMs ?? CAPTURE_STALL_MS;
  const drain = async (paths: string[], before: FileStamp[]) => {
    if (paths.length === 0) return { settled: new Set<string>(), outstanding: [] as string[], unsettled: [] as UnsettledFile[] };
    const settle = await waitForSettled(paths, {
      timeoutMs: opts.settleTimeoutMs ?? settleTimeoutFor(paths.length, opts.pixels),
      before,
      stallMs,
    });
    return {
      settled: new Set(settle.settled.map((i) => paths[i])),
      outstanding: settle.unsettled.map((u) => u.path),
      unsettled: settle.unsettled,
    };
  };
  return {
    async capture(frames, dir) {
      const t0 = performance.now();
      const paths = frames.map((k) => frameFile(dir, k));
      await fs.mkdir(dir, { recursive: true });
      const before = await stampFiles(paths);
      const result = await transport.execute({
        code: captureJsx(comp, frames, paths, opts.factor, opts.tryOcio, opts.hide ?? null),
        label: "check_comp_capture",
        timeoutMs: 60_000 + frames.length * 5_000,
      });
      if (!result.ok) {
        // A call that never reached After Effects queued nothing; one that
        // timed out after After Effects took it may have queued any of them.
        const error = result.error ?? "capture call failed";
        if (/never picked up/i.test(error)) return { error, details: result, outstanding: [] };
        const d = await drain(paths, before);
        return { error, details: result, outstanding: d.outstanding };
      }
      const payload = result.result as
        | (CaptureInfo & {
            ok: boolean;
            error?: string;
            frames?: Array<{ ok: boolean; frame: number; writtenTo?: string; error?: string }>;
          })
        | null;
      const rendered = payload?.frames ?? [];
      const ok = rendered.filter((f) => f.ok && typeof f.writtenTo === "string");
      const okPaths = ok.map((f) => f.writtenTo as string);
      const okBefore = ok.map((f) => before[frames.indexOf(f.frame)]);
      if (!payload || payload.ok !== true) {
        // The script stopped part way: the frames it asked for before that are still written.
        const d = await drain(okPaths, okBefore);
        return {
          error: payload?.error ?? "capture reported no result",
          details: { resolution: payload?.resolution, ...(payload?.hidden ? { hidden: payload.hidden } : {}) },
          outstanding: d.outstanding,
        };
      }
      const d = await drain(okPaths, okBefore);
      const out: CapturedFrame[] = frames.map((frame) => {
        const r = rendered.find((f) => f.frame === frame);
        if (!r) return { frame, error: "not captured" };
        if (!r.ok) return { frame, error: r.error ?? "capture failed" };
        if (!d.settled.has(r.writtenTo as string)) {
          const u = d.unsettled.find((x) => x.path === r.writtenTo);
          return {
            frame,
            error: `the capture had not finished writing when the wait ended (no capture finished for ${(stallMs / 1000).toFixed(0)} s; ${u?.state ?? "missing"}): After Effects may still write it`,
          };
        }
        return { frame, path: r.writtenTo as string };
      });
      return {
        frames: out,
        info: {
          captureKind: payload.captureKind ?? null,
          workingSpace: payload.workingSpace,
          bitsPerChannel: payload.bitsPerChannel,
          projectFile: payload.projectFile ?? null,
          bgColor: payload.bgColor ?? null,
          resolution: payload.resolution,
          hidden: payload.hidden ?? null,
        },
        seconds: (performance.now() - t0) / 1000,
        outstanding: d.outstanding,
      };
    },
  };
}

// ---------------------------------------------------------------------------
// Reading a capture as the viewer sees it
// ---------------------------------------------------------------------------

interface Picture {
  pic: Float32Array;
  /** The same picture as Float64 RGB, for a sheet tile. */
  rgb: Float64Array;
  width: number;
  height: number;
  captured: [number, number];
}

/**
 * Decode, convert to display values (the output stage), shrink to `target`
 * when the capture came back bigger, and clamp. With a conversion the values
 * are quantized to 8 bits, as the file ae_render_frame writes would hold them.
 */
async function readPicture(
  file: string,
  target: { width: number; height: number },
  convert: Convert | null,
): Promise<Picture> {
  const img: DecodedPng = decodePng(await fs.readFile(file));
  if (convert) convert(img.rgb);
  let rgb = img.rgb;
  let width = img.width;
  let height = img.height;
  if (width > target.width + 1 || height > target.height + 1) {
    rgb = resample(img, target.width, target.height);
    width = target.width;
    height = target.height;
  }
  const pic = new Float32Array(rgb.length);
  for (let i = 0; i < rgb.length; i++) {
    const v = rgb[i] < 0 ? 0 : rgb[i] > 1 ? 1 : rgb[i];
    pic[i] = convert ? Math.round(v * 255) / 255 : v;
    rgb[i] = pic[i];
  }
  return { pic, rgb, width, height, captured: [img.width, img.height] };
}

// ---------------------------------------------------------------------------
// The tool
// ---------------------------------------------------------------------------

/** Items listed at most per list (counts are always complete). */
export const LIST_CAP = 20;
const DEFAULT_MAX_TILES = 12;

interface PlanPayload {
  ok: boolean;
  error?: string;
  compName: string;
  compId: number;
  width: number;
  height: number;
  frameDuration: number;
  duration: number;
  workAreaStart: number;
  workAreaDuration: number;
  displayStartTime: number;
  resolutionFactor: [number, number] | null;
  workingSpace: string;
  colorManagementSystem?: number | null;
  bitsPerChannel: number;
  missingFootage: Array<{ id: number; name: string; path: string | null }>;
}

interface StructurePayload {
  ok: boolean;
  error?: string;
  bounds: {
    layersChecked: number;
    samples: number;
    total: number;
    findings: Array<{
      index: number;
      name: string;
      type: string;
      edge: "left" | "top" | "right" | "bottom";
      from: number;
      to: number;
      byPx: number;
      extent: "partly" | "wholly";
      at: number;
      box: { x: number; y: number; width: number; height: number } | null;
      via: string;
    }>;
    skipped: Array<{ index: number; name: string; why: string }>;
  };
  fonts: { ok: boolean; error?: string; count?: number; fonts?: unknown[] };
  footage: {
    ok: boolean;
    count: number;
    items: Array<{ id: number; name: string; missingPath: string | null; usedInComps: string[] }>;
  };
  nestedCompIds?: number[];
  expressions: {
    compsWalked: number;
    propertiesVisited: number;
    total: number;
    truncated: boolean;
    errors: Array<{ comp: string; layer: string; index: number; property: string; error: string }>;
  };
  /** Present when caption layers were asked for. */
  captions?: { layers: CaptionLayerPayload[] };
  /** Missing when the script predates the idle report. */
  idle?: {
    layers: IdleLayer[];
    exempt: number;
    layersChecked: number;
  };
}

/** A caption box in comp pixels: [x0, x1) across, [y0, y1) down. */
interface CaptionBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** One caption layer as the structure script reads it: its stretches of one text and their samples. */
export interface CaptionLayerPayload {
  name: string;
  index?: number;
  /** Why the layer cannot be measured at all (not found, eye off, no bounds function). */
  error?: string;
  stretches?: Array<{
    from: number;
    to: number;
    text: string | null;
    samples: Array<{ frame: number; box?: CaptionBox; error?: string }>;
  }>;
}

/** One layer's on-screen span and its merged change intervals, as the structure script reads them. */
export interface IdleLayer {
  index: number;
  name: string;
  from: number;
  to: number;
  changes: "always" | Array<[number, number]>;
  /** Gaps between changes the viewer cannot see (opacity or scale 0): passed over. Missing in older payloads. */
  hidden?: Array<[number, number]>;
}

export interface IdleEntry {
  layer: string;
  index: number;
  from: number;
  to: number;
  seconds: number;
  reading: string;
}

export const DEFAULT_IDLE_SECONDS = 5;

/**
 * The idle report: for each layer, the longest stretch of its span with
 * nothing changing (span start to the first change, between changes, last
 * change to span end; on a tie the later stretch), listed when longer than
 * idleSeconds. A stretch the script found hidden (opacity or scale 0) is
 * passed over. Longest first, then by layer index.
 */
export function idleEntries(layers: IdleLayer[], idleSeconds: number): IdleEntry[] {
  const out: IdleEntry[] = [];
  if (!(idleSeconds > 0)) return out;
  for (const L of layers) {
    if (L.changes === "always") continue;
    let best: [number, number] | null = null;
    let cursor = L.from;
    const hidden = L.hidden ?? [];
    const consider = (a: number, b: number) => {
      if (hidden.some(([h0, h1]) => Math.abs(h0 - a) < 1e-6 && Math.abs(h1 - b) < 1e-6)) return;
      if (b - a > 1e-9 && (best === null || b - a >= best[1] - best[0] - 1e-9)) best = [a, b];
    };
    for (const [a, b] of [...L.changes].sort((x, y) => x[0] - y[0])) {
      consider(cursor, a);
      cursor = Math.max(cursor, b);
    }
    consider(cursor, L.to);
    if (best === null) continue;
    const [from, to] = best as [number, number];
    const seconds = r6(to - from);
    if (seconds <= idleSeconds + 1e-9) continue;
    out.push({
      layer: L.name,
      index: L.index,
      from: r6(from),
      to: r6(to),
      seconds,
      reading: `layer ${L.index} "${L.name}" is on screen with nothing changing on it from ${r6(from)} s to ${r6(to)} s (${seconds} s)`,
    });
  }
  return out.sort((a, b) => b.seconds - a.seconds || a.index - b.index);
}

const r6 = (v: number) => Math.round(v * 1e6) / 1e6;
const r3 = (v: number) => Math.round(v * 1e3) / 1e3;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Pick at most `cap` items, worst first, taking turns between kinds so no kind crowds the others out. */
function capWorst<T>(items: T[], kindOf: (x: T) => string, severity: (x: T) => number, cap: number): T[] {
  const byKind = new Map<string, T[]>();
  for (const it of items) {
    const k = kindOf(it);
    if (!byKind.has(k)) byKind.set(k, []);
    byKind.get(k)!.push(it);
  }
  for (const list of byKind.values()) list.sort((a, b) => severity(b) - severity(a));
  const out: T[] = [];
  const lists = [...byKind.values()];
  for (let round = 0; out.length < cap && lists.some((l) => l.length > round); round++) {
    for (const l of lists) if (round < l.length && out.length < cap) out.push(l[round]);
  }
  return out;
}

function countBy<T>(items: T[], kindOf: (x: T) => string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const it of items) out[kindOf(it)] = (out[kindOf(it)] ?? 0) + 1;
  return out;
}

const stretchSeverity = (s: Stretch) =>
  s.kind === "clipped-high" || s.kind === "clipped-low"
    ? (s.worst?.share ?? 0) * 1000 + s.frames
    : s.kind === "tinted"
      ? (s.worst?.tint ?? 0) * 1000 + s.frames
      : s.frames;
const flagSeverity = (f: MomentFlag) =>
  f.kind === "pop" || f.kind === "cut" ? f.ratio : 1 / (f.ratio + 1e-6);

const thresholdsSchema = z
  .record(z.string(), z.union([z.number(), z.null()]))
  .optional()
  .describe(
    "Override any threshold (the rest keep their defaults, all reported back as `thresholds`): " +
      "frozenSeconds 0.5 (a run with no visible change at least this long is a frozen stretch), " +
      "frozenShare 0.00002 (a pair shows no visible change when at most this share of pixels changed by more than changeAbove), " +
      "darkBelow 0.04 / lightAbove 0.96 (a pixel is near-black when its brightest channel is at or below, near-white when its darkest is at or above), " +
      "blackShare 0.99 / blackMean 0.01 (a frame is near-black when that share of pixels is near-black, or its mean luma is at or below), " +
      "whiteShare 0.99 / whiteMean 0.99 (the same for near-white), " +
      "clipHighShare 0.005 (a frame is clipped when that share of pixels is at 255 in all three channels), " +
      "clipLowShare null (the same at 0; null measures but never flags: a black background is at 0 by design), " +
      "tintAbove 8 (with `ground`: a frame is tinted when its darkest fifth leans from the ground colour by more than this, 0 to 255), " +
      "busyAbove 6 (with `captions`: a caption sample is a finding when the picture in the caption's box, captions off, is busier than this: the mean luma step between neighbouring pixels, 0 to 255), " +
      "and the diff thresholds of ae_render_frame: changeAbove 0.04, spikeRatio 3, holdRatio 0.25, quietBelow 0.002, " +
      "movingShare 0.0005, window 3, repeatBelow 0.0001.",
  );

const CHECK_COMP_SHAPE = {
  compNameOrId: z.union([z.string(), z.number()]).describe("Composition name or numeric item id."),
  from: z
    .number()
    .nonnegative()
    .optional()
    .describe("Start of the range, seconds from the comp's start (default: the work area's start)."),
  to: z
    .number()
    .positive()
    .optional()
    .describe("End of the range (exclusive), seconds from the comp's start (default: the work area's end)."),
  startFrame: z
    .number()
    .int()
    .nonnegative()
    .optional()
    .describe("Continue a range: the `next.startFrame` an earlier call returned (same other arguments)."),
  every: z
    .number()
    .int()
    .min(1)
    .max(60)
    .optional()
    .describe(
      "Check every Nth frame (default 1, every frame). Above 1 is faster but a one-frame pop or flash between " +
        "checked frames is missed, a stutter can no longer be told from a short hold, and stretch ends are " +
        "known to within N − 1 frames; the result says so in `notes`.",
    ),
  downsample: z
    .number()
    .int()
    .min(1)
    .max(8)
    .optional()
    .describe(
      "Capture size: 1 full, 2 half, 4 quarter (default; 270×480 for 1080×1920). Applied through the comp's " +
        "resolutionFactor before saveFrameToPng and put back afterwards, even when the script fails. Whether " +
        "saveFrameToPng honours it is measured on the PNG that comes back (`capture`): a full-size capture is " +
        "shrunk in Node to the asked size, so the numbers mean the same either way.",
    ),
  maxFrames: z
    .number()
    .int()
    .min(1)
    .max(2000)
    .optional()
    .describe("Frames checked per call at most (default 300); the rest is left for `next`."),
  chunkFrames: z
    .number()
    .int()
    .min(1)
    .max(300)
    .optional()
    .describe(
      "Frames per After Effects script (default 100). A script returns as soon as it has asked for the frames; " +
        "the files arrive over the following seconds. The next chunk is asked for only once every capture of " +
        "this one has finished, so After Effects never holds more than one chunk in its queue.",
    ),
  thresholds: thresholdsSchema,
  ground: z
    .array(z.number())
    .optional()
    .describe(
      "The style's ground colour, [r, g, b] 0 to 255: the style block's `ground` (0 to 1) times 255, so the house's 0.063, 0.063, 0.071 is [16, 16, 18]. Given, the darkest fifth of each " +
        "frame by luma is measured against it: its mean colour, and its tint (the largest minus the smallest channel " +
        "of that colour less the ground, so shadows that lean the way the ground does read 0). Frames past " +
        "tintAbove are a tinted stretch: a colour cast over the shadows. Without it the measure is skipped: `tint.checked` is false and `tint.reason` says why. " +
        "A ground whose three values are all at or below 1 is still measured, with `tint.note` saying it looks like the 0 to 1 form.",
    ),
  captions: z
    .object({
      layers: z
        .array(z.string().min(1))
        .min(1)
        .describe("Names of the burned-in caption layers in the checked comp (top-level layers; the first of each name)."),
    })
    .optional()
    .describe(
      "Type under a caption: for each caption layer and each stretch it is on screen with one source text (clipped to the range and to " +
        "opacity above 0), three samples (two frames after it appears, its middle, two frames before it goes; a stretch under five frames " +
        "once, at its middle) are captured with every caption layer switched off (one undo step, every switch put back, even when the " +
        "capture fails), and the picture inside the caption's box (from the structure read, scaled to the capture) is measured: `busy`, " +
        "the mean luma step between neighbouring pixels, 0 to 255. A sample busier than busyAbove is a finding: the caption sits on " +
        "readable type. Reported as `captions` { checked, busyAbove, samples, findings [{ layer, text, at, box, busy }], skipped [{ layer, reason }] }; " +
        "a layer not found, with no readable bounds, or a box under 8 px in the capture lands in skipped. Measured on the call that reaches " +
        "the end of the range, with the structure checks; not in read-only mode (`captions.checked` false and `captions.reason` say why).",
    ),
  safeArea: z
    .object({
      percent: z
        .number()
        .min(0)
        .max(45)
        .optional()
        .describe("Inset on each side, as a percent of the frame's width (left/right) and height (top/bottom)."),
      px: z.number().min(0).optional().describe("Inset on each side, comp pixels."),
    })
    .optional()
    .describe("Check bounds against a safe area instead of the frame edge (default: the frame)."),
  boundsOf: z
    .enum(["text", "all"])
    .optional()
    .describe(
      "Which layers the bounds check measures: 'text' (default) or 'all' visible layers with pixels. Other " +
        "layer types are opt-in because backgrounds and shapes bleed off frame on purpose.",
    ),
  boundsStep: z
    .number()
    .positive()
    .optional()
    .describe("Bounds are sampled at every keyframe time and every boundsStep seconds (default 0.1)."),
  structure: z
    .boolean()
    .optional()
    .describe("Run the structure checks on the call that reaches the end of the range (default true)."),
  idleSeconds: z
    .number()
    .min(0)
    .optional()
    .describe(
      `The idle report (structure.idle) lists layers on screen longer than this with nothing changing on them (default ${DEFAULT_IDLE_SECONDS} s; 0 turns it off). ` +
        "A report for the reviewer, never a fault.",
    ),
  colorManaged: z
    .enum(["auto", "off"])
    .optional()
    .describe("'auto' (default) measures the picture after colour conversion, as ae_render_frame; 'off' the raw capture."),
  settleTimeoutMs: z
    .number()
    .int()
    .positive()
    .optional()
    .describe(
      "How long to wait for the first captures of each chunk (default: grows with the chunk). The wait then goes on " +
        "for as long as captures keep finishing, so a long or heavy comp is not cut off by it.",
    ),
  stallTimeoutMs: z
    .number()
    .int()
    .positive()
    .optional()
    .describe(
      `After Effects is taken to have stopped writing when no capture has finished for this long (default ${CAPTURE_STALL_MS / 1000} s). ` +
        "The check then queues nothing more, keeps the capture folder (After Effects may still write into it) and " +
        "says how many captures were outstanding and where to continue.",
    ),
  outDir: z
    .string()
    .optional()
    .describe("Folder for the contact sheet and its frames (default: a new folder under the system temp folder)."),
  sheet: z
    .union([
      z.boolean(),
      z.object({
        maxTiles: z.number().int().min(1).max(48).optional(),
        thumbWidth: z.number().int().min(64).max(1024).optional(),
      }),
    ])
    .optional()
    .describe("The contact sheet of flagged moments (default on, at most 12 tiles; the rest are counted)."),
};

type Args = ArgsOf<typeof CHECK_COMP_SHAPE>;

export const checkCompTool = defineTool({
  name: "ae_check_comp",
  title: "Check comp",
  description:
    "Check a whole comp the way a viewer would watch it, in one call: walks the work area (or `from`..`to`), " +
    "renders every frame (or every `every`th) at a reduced size, measures each in Node and lists what stands out. " +
    "Flagged moments (`flags`, sorted by time): a one-frame pop or flash, a cut or jump, a stutter (a frame " +
    "repeated while the frames around move) and a repeat at the edge of the range — the `diff` flags of " +
    "ae_render_frame over the whole piece. Stretches: frozen (no visible change for at least frozenSeconds; a " +
    "held title is legitimate, the report states the fact), near-black and near-white frames, and clipping " +
    "(pixels at 255 in all three channels, with the box where they sit; per-channel shares alongside), and, given " +
    "the style's `ground` colour, tinted frames (a colour cast over the shadows: the darkest fifth's mean colour " +
    "leans from the ground's by more than tintAbove; `tint` gives the most tinted frame either way). " +
    "Given the reel's `captions` layers, type under a caption: the picture in each caption's box, captured with the captions " +
    "switched off, is measured for how busy it is (`captions`: a caption laid over readable type in the place). " +
    "Structure, read from the project on the call that reaches the end of the range: text layers whose bounds " +
    "leave the frame (or `safeArea`) while visible — layer, time range, edge, by how many pixels, partly or " +
    "wholly outside — missing fonts and footage, expressions in error (in nested comps too), and a report (not " +
    "faults) of layers on screen and visible with nothing changing on them for longer than `idleSeconds`. One contact " +
    "sheet tiles the flagged moments, labelled with time and kind; the frames on it are kept beside it, every " +
    "other capture is deleted as soon as it is measured. A clean comp returns empty lists and no sheet. " +
    "Bounded: at most `maxFrames` frames a call (default 300); when the range is not finished the result " +
    "says where to continue (`next.startFrame`): call again with the same arguments plus that startFrame. " +
    "Captures are asked of After Effects a chunk at a time, the next chunk only once every capture of the last has " +
    "finished writing, and the wait follows After Effects' pace (it goes on while captures keep arriving), so a long " +
    "comp is not cut off part way. The check never returns with its captures still queued unless After Effects " +
    "stopped writing (none finished for `stallTimeoutMs`): it then asks for nothing more, keeps the capture folder " +
    "instead of deleting it, and says so in `captureQueue`; `coverage` says how many of the call's frames were measured. " +
    "Numbers are display values of the picture the viewer sees (stage 'output', after colour conversion, " +
    "as ae_render_frame writes the file), with the thresholds used; it never says pass or fail. Times are " +
    "seconds from the comp's start (frame × frame duration), ignoring the display start time.",
  group: "render",
  // Like ae_render_frame: survives read-only mode (it renders and reads, and
  // the check is the point of a review session). Not a never-touches-the-
  // project tool: the reduced size is the comp's resolutionFactor, set and
  // put back in each capture script, and a colour-managed capture adds and
  // removes a transient adjustment layer — one undo step each. Read-only
  // mode skips both and shrinks full-size captures in Node instead.
  blockedInReadOnly: false,
  effect: "write",
  inputShape: CHECK_COMP_SHAPE,
  handler: async (args, transport) => {
    const invalid = (message: string) => errorResult("INVALID_ARGS", message);
    if (args.thresholds !== undefined) {
      const err = watchArgsError(args.thresholds as Record<string, unknown>);
      if (err) return invalid(err);
    }
    if (args.ground !== undefined) {
      const g = args.ground as unknown;
      if (
        !Array.isArray(g) ||
        g.length !== 3 ||
        !g.every((v) => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 255)
      ) {
        return invalid(`\`ground\` must be an RGB triple [r, g, b], each 0 to 255, not ${JSON.stringify(g)}`);
      }
    }
    if (args.captions !== undefined) {
      const c = args.captions as unknown;
      const layers = c !== null && typeof c === "object" && !Array.isArray(c) ? (c as { layers?: unknown }).layers : undefined;
      if (!Array.isArray(layers) || layers.length === 0 || !layers.every((n) => typeof n === "string" && n.length > 0)) {
        return invalid(`\`captions\` must be { layers: [names] } with at least one layer name, not ${JSON.stringify(c)}`);
      }
    }
    if (args.from !== undefined && args.to !== undefined && args.to <= args.from) {
      return invalid("`to` must be after `from`");
    }
    if (args.safeArea && (args.safeArea.percent === undefined) === (args.safeArea.px === undefined)) {
      return invalid("`safeArea` takes exactly one of `percent` or `px`");
    }
    if (args.outDir !== undefined) {
      const rejection = rejectedOutputPath(args.outDir);
      if (rejection !== null) return errorResult("IO", rejection, { hint: "Pick a folder outside the mailbox." });
    }
    return checkComp(args, transport);
  },
});

/** The frames of the range, from frame `first` (inclusive) to `end` (exclusive), every `every`. */
function sampled(first: number, end: number, every: number): number[] {
  const out: number[] = [];
  for (let k = first; k < end; k += every) out.push(k);
  return out;
}

async function checkComp(args: Args, transport: AeTransport) {
  const started = performance.now();
  const every = args.every ?? 1;
  const downsample = args.downsample ?? 4;
  const maxFrames = args.maxFrames ?? 300;
  const chunkFrames = args.chunkFrames ?? 100;
  const t: WatchThresholds = resolveWatchThresholds(
    (args.thresholds ?? {}) as Record<string, number | null>,
  );
  const notes: string[] = [];

  const planRes = await transport.execute({
    code: planJsx(args.compNameOrId),
    label: "check_comp_plan",
  });
  if (!planRes.ok) return toMcpResult(planRes);
  const plan = planRes.result as PlanPayload;
  if (!plan || plan.ok !== true) return toMcpResult(planRes);
  const fd = plan.frameDuration;
  const compFrames = Math.max(1, Math.round(plan.duration / fd));

  // The range, in frames from the comp's first frame.
  const fromSec = args.from ?? plan.workAreaStart;
  const toSec = args.to ?? plan.workAreaStart + plan.workAreaDuration;
  const first = Math.max(0, Math.min(compFrames - 1, Math.floor(fromSec / fd + 1e-6)));
  const end = Math.max(first + 1, Math.min(compFrames, Math.ceil(toSec / fd - 1e-6)));
  const all = sampled(first, end, every);
  let startIdx = 0;
  if (args.startFrame !== undefined) {
    startIdx = all.findIndex((k) => k >= (args.startFrame as number));
    if (startIdx < 0) {
      return errorResult(
        "INVALID_ARGS",
        `startFrame ${args.startFrame} is past the range (frames ${first} to ${all[all.length - 1]})`,
      );
    }
  }
  const owned = all.slice(startIdx, startIdx + maxFrames);
  const ownedFrom = owned[0];
  const ownedTo = owned[owned.length - 1];
  const remaining = all.length - (startIdx + owned.length);
  // Context on either side so the comparison at the call's edges is the one a
  // single call over the whole range would make: before, the window plus a
  // frozen stretch's length; after, the window.
  const before = startIdx > 0 ? Math.min(startIdx, t.window + 1 + Math.ceil(t.frozenSeconds / (fd * every))) : 0;
  const after = remaining > 0 ? Math.min(remaining, t.window + 1) : 0;
  const frames = all.slice(startIdx - before, startIdx + owned.length + after);
  const next =
    remaining > 0
      ? {
          startFrame: ownedTo + every,
          time: r6((ownedTo + every) * fd),
          framesLeft: remaining,
        }
      : null;

  const outDir = path
    .resolve(
      args.outDir ??
        path.join(
          os.tmpdir(),
          "comp-room-check",
          `${String(plan.compName).replace(/[^A-Za-z0-9_-]+/g, "-").slice(0, 40)}-${Date.now()}`,
        ),
    )
    .replace(/\\/g, "/");
  const capDir = path.join(outDir, `captures-${randomUUID().slice(0, 8)}`).replace(/\\/g, "/");

  const readOnly = readOnlyMode();
  const target = {
    width: Math.max(1, Math.round(plan.width / downsample)),
    height: Math.max(1, Math.round(plan.height / downsample)),
  };
  const source = aeFrameSource(transport, args.compNameOrId, {
    factor: readOnly ? null : downsample,
    tryOcio: args.colorManaged !== "off" && !readOnly,
    settleTimeoutMs: args.settleTimeoutMs,
    stallMs: args.stallTimeoutMs,
    pixels: target.width * target.height,
  });

  const report: Record<string, unknown> = {
    comp: {
      name: plan.compName,
      id: plan.compId,
      size: [plan.width, plan.height],
      frameRate: r3(1 / fd),
      duration: r6(plan.duration),
    },
    range: {
      from: { frame: first, time: r6(first * fd) },
      to: { frame: all[all.length - 1], time: r6(all[all.length - 1] * fd) },
      source: args.from !== undefined || args.to !== undefined ? "from/to" : "work area",
      framesToCheck: all.length,
    },
    step: every,
  };

  // A comp with missing footage renders placeholder bars, not the piece:
  // nothing is captured (as ae_render_frame refuses); structure still runs.
  if (plan.missingFootage.length > 0) {
    report.picture = {
      checked: false,
      reason: `source media missing for comp ${plan.compName}; restore or relink it, then check again`,
    };
    report.missingFootage = plan.missingFootage;
    report.structure = (await runStructure(args, transport, plan, first, end, fd, [])).report;
    report.captions = captionsNotMeasured(args, readOnly, "the picture checks were not run (see `picture`)");
    report.next = null;
    report.timings = { totalSeconds: r3((performance.now() - started) / 1000) };
    return jsonResult({ result: report });
  }

  // Under Adobe's own colour management the picture would be measured on values
  // that do not match the viewer (stage 7): refuse the picture checks plainly.
  if (
    args.colorManaged !== "off" &&
    plan.workingSpace !== "None" &&
    plan.workingSpace !== "" &&
    plan.colorManagementSystem !== 1
  ) {
    report.picture = {
      checked: false,
      reason: `${iccManagedReason(plan.workingSpace, plan.bitsPerChannel)} The whole-piece check's picture checks (blank frames, black bars, pops, stutters, cuts, clipping, elements off frame) are tuned on display values, so they are not run.`,
    };
    report.structure = (await runStructure(args, transport, plan, first, end, fd, [])).report;
    report.captions = captionsNotMeasured(args, readOnly, "the picture checks were not run (see `picture`)");
    report.next = null;
    report.timings = { totalSeconds: r3((performance.now() - started) / 1000) };
    return jsonResult({ result: report });
  }

  // Capture and measure, a chunk at a time; each capture is deleted once
  // measured. The next chunk is asked for only when every capture of this one
  // has finished: a capture still outstanding (After Effects stopped writing,
  // or a failed script had already queued it) ends the pass, and the capture
  // folder is then kept, since deleting a folder After Effects is still
  // writing into raises an error box in After Effects (on a locked screen it
  // jammed After Effects overnight, 2026-11-12).
  let watcher: PieceWatcher | null = null;
  let info: CaptureInfo | null = null;
  let convert: Convert | null = null;
  const color: ColorPayload = {};
  let captureSeconds = 0;
  let readSeconds = 0;
  let captured: [number, number] | null = null;
  let measured: [number, number] | null = null;
  const failures: Array<{ frame: number; error: string }> = [];
  let captureError: { error: string; atFrame: number; details?: unknown } | null = null;
  let stalled: { atFrame: number } | null = null;
  const outstanding: string[] = [];
  const stallMs = args.stallTimeoutMs ?? CAPTURE_STALL_MS;
  let measuredFrames = 0;
  let measuredOwned = 0;
  let chunksAsked = 0;
  for (let c = 0; c < frames.length; c += chunkFrames) {
    const chunk = frames.slice(c, c + chunkFrames);
    chunksAsked++;
    const res = await source.capture(chunk, capDir);
    if ("error" in res) {
      captureError = { error: res.error, atFrame: chunk[0], details: res.details };
      outstanding.push(...res.outstanding);
      break;
    }
    captureSeconds += res.seconds;
    if (info === null) {
      info = res.info;
      Object.assign(color, res.info);
      if (args.colorManaged !== "off") convert = await colorConversion(color, transport);
    }
    if (res.info.resolution?.set && res.info.resolution.restored === false) {
      notes.push(
        `the comp's resolution could not be put back to ${JSON.stringify(res.info.resolution.before)} after a capture (${res.info.resolution.restoreError ?? "unknown error"}): set it in the comp panel`,
      );
    }
    for (const f of res.frames) {
      if (!f.path) {
        failures.push({ frame: f.frame, error: f.error ?? "capture failed" });
        continue;
      }
      const r0 = performance.now();
      try {
        const pic = await readPicture(f.path, target, convert);
        captured ??= pic.captured;
        measured ??= [pic.width, pic.height];
        watcher ??= new PieceWatcher({
          thresholds: t,
          frameDuration: fd,
          every,
          scale: plan.width / pic.width,
          owned: { from: ownedFrom, to: ownedTo },
          openStart: startIdx > 0,
          openEnd: remaining > 0,
          ...(args.ground ? { ground: args.ground as [number, number, number] } : {}),
        });
        watcher.add({ frame: f.frame, pic: pic.pic, width: pic.width, height: pic.height });
        measuredFrames++;
        if (f.frame >= ownedFrom && f.frame <= ownedTo) measuredOwned++;
      } catch (err) {
        failures.push({ frame: f.frame, error: `could not read the capture: ${err instanceof Error ? err.message : String(err)}` });
      }
      readSeconds += (performance.now() - r0) / 1000;
      await fs.rm(f.path, { force: true });
    }
    if (res.outstanding.length > 0) {
      outstanding.push(...res.outstanding);
      stalled = { atFrame: Math.min(...res.outstanding.map(frameOfCapture).filter((k) => k !== null)) };
      break;
    }
  }
  // Only a folder nothing more will be written into is deleted.
  if (outstanding.length === 0) await fs.rm(capDir, { recursive: true, force: true });

  const findings: PieceFindings | null = watcher ? watcher.finish() : null;
  const measureSeconds = watcher ? watcher.measureMs / 1000 : 0;

  // Where the check stops: a failed or stalled capture leaves `next` at the first frame not measured.
  let nextOut = next;
  const stopAt = captureError?.atFrame ?? stalled?.atFrame ?? null;
  if (stopAt !== null && Number.isFinite(stopAt) && stopAt <= ownedTo) {
    const at = Math.max(stopAt, ownedFrom);
    nextOut = { startFrame: at, time: r6(at * fd), framesLeft: all.length - all.indexOf(at) };
  }

  report.checked = {
    from: { frame: ownedFrom, time: r6(ownedFrom * fd) },
    to: { frame: ownedTo, time: r6(ownedTo * fd) },
    frames: findings?.framesChecked ?? 0,
    contextFrames: { before, after },
    captureFailures: failures.length,
  };
  report.next = nextOut;
  const asked = readOnly ? null : downsample;
  const resolution = info?.resolution;
  const honoured =
    captured === null ? null : Math.abs(captured[0] - target.width) <= 1 && Math.abs(captured[1] - target.height) <= 1;
  report.capture = {
    downsample,
    compSize: [plan.width, plan.height],
    askedSize: [target.width, target.height],
    capturedSize: captured,
    measuredSize: measured,
    resolutionFactor:
      asked === null
        ? "not touched (read-only mode): captured at the comp's own resolution and shrunk in Node"
        : resolution?.setError
          ? `could not be set (${resolution.setError}): captured at the comp's own resolution and shrunk in Node`
          : honoured === null
            ? "unknown: nothing was captured"
            : honoured
              ? `honoured: saveFrameToPng wrote ${captured![0]}×${captured![1]}`
              : `not honoured: saveFrameToPng wrote ${captured![0]}×${captured![1]}, shrunk in Node to ${measured?.[0]}×${measured?.[1]}`,
    captureKind: info?.captureKind ?? null,
    stage: "output",
    picture:
      convert !== null
        ? "display values of the picture the viewer sees, as ae_render_frame writes the file: after colour conversion (colorPipeline), clamped and rounded to 8 bits; the capture's RGB is already laid over the comp background, so transparent areas read that colour"
        : "the raw capture (colorManaged off, or the colour conversion failed: see colorWarning): working-space values, over the comp background",
    ...(color.colorPipeline ? { colorPipeline: color.colorPipeline } : {}),
    ...(color.colorWarning ? { colorWarning: color.colorWarning } : {}),
  };
  if (stalled !== null) {
    notes.push(
      `After Effects stopped writing captures: ${outstanding.length} had not finished when no capture had finished for ${r3(stallMs / 1000)} s, so nothing more was asked of it. ` +
        `What was measured is reported; call again with startFrame ${(nextOut ?? { startFrame: stalled.atFrame }).startFrame} to continue (look at After Effects first: a dialog, a full disk or its cache)`,
    );
  }
  if (captureError !== null) {
    report.captureError = captureError;
    notes.push(
      `capturing stopped at frame ${captureError.atFrame}: ${captureError.error}. What was measured is reported; call again with startFrame ${(nextOut ?? { startFrame: captureError.atFrame }).startFrame} to continue`,
    );
  }
  if (failures.length > 0) {
    report.captureFailures = failures.slice(0, LIST_CAP);
    notes.push(`${failures.length} frame${failures.length > 1 ? "s" : ""} could not be captured or read; the series is broken there (see captureFailures)`);
  }

  report.thresholds = t;
  const flags = findings?.flags ?? [];
  const stretches = findings?.stretches ?? [];
  const shownFlags = capWorst(flags, (f) => f.kind, flagSeverity, LIST_CAP).sort((a, b) => a.frame - b.frame);
  const shownStretches = capWorst(stretches, (s) => s.kind, stretchSeverity, LIST_CAP).sort(
    (a, b) => a.from.frame - b.from.frame,
  );
  report.counts = {
    flags: countBy(flags, (f) => f.kind),
    stretches: countBy(stretches, (s) => s.kind),
  };
  report.flags = shownFlags;
  if (shownFlags.length < flags.length) report.flagsOmitted = flags.length - shownFlags.length;
  report.stretches = shownStretches;
  if (shownStretches.length < stretches.length) report.stretchesOmitted = stretches.length - shownStretches.length;
  if (findings?.extremes) report.extremes = findings.extremes;
  report.tint = args.ground
    ? {
        checked: true,
        ground: args.ground,
        tintAbove: t.tintAbove,
        max: findings?.extremes?.shadowTint ?? null,
      }
    : { checked: false, reason: "no ground colour given" };
  if (args.ground && (args.ground as number[]).every((v) => v <= 1)) {
    (report.tint as Record<string, unknown>).note =
      `the ground colour ${JSON.stringify(args.ground)} looks like the style block's 0 to 1 form (every value at or below 1), so the shadows were measured against near-black: \`ground\` is 0 to 255, multiply each value by 255 (the house's 0.063, 0.063, 0.071 is [16, 16, 18])`;
  }
  notes.push(...(findings?.notes ?? []));

  // Structure: on the call that reaches the end of the range. Read after the
  // capture pass, so expressions have been evaluated (expressionError).
  let structureSeconds = 0;
  let structure: Record<string, unknown> | null = null;
  let captionLayers: CaptionLayerPayload[] | null = null;
  if (nextOut === null && args.structure !== false) {
    const s0 = performance.now();
    const ran = await runStructure(args, transport, plan, first, end, fd, args.captions && !readOnly ? args.captions.layers : []);
    structure = ran.report;
    captionLayers = ran.captions;
    structureSeconds = (performance.now() - s0) / 1000;
    report.structure = structure;
  } else {
    report.structure = {
      checked: false,
      reason:
        args.structure === false
          ? "structure: false"
          : "structure checks run on the call that reaches the end of the range (next is not null)",
    };
  }

  // Type under a caption: after the structure read (which gives the caption
  // boxes) and before the sheet, so a capture of it still outstanding holds
  // the sheet back like the main pass does.
  let captionsSeconds = 0;
  if (!args.captions || readOnly) report.captions = captionsNotMeasured(args, readOnly, "");
  else if (nextOut !== null)
    report.captions = captionsNotMeasured(args, readOnly, "captions are measured on the call that reaches the end of the range (next is not null)");
  else if (args.structure === false)
    report.captions = captionsNotMeasured(args, readOnly, "captions need the structure read for their boxes (structure: false)");
  else if (outstanding.length > 0)
    report.captions = captionsNotMeasured(args, readOnly, "captures of the check were still outstanding in After Effects, and none is queued behind them");
  else if (captionLayers === null)
    report.captions = captionsNotMeasured(
      args,
      readOnly,
      structure?.checked === false ? String(structure.reason) : "the structure read returned no caption layers",
    );
  else {
    const c0 = performance.now();
    const cap = await measureCaptions(transport, args, plan, captionLayers, {
      outDir,
      target,
      convert,
      busyAbove: t.busyAbove,
      chunkFrames,
      stallMs: args.stallTimeoutMs,
    });
    captionsSeconds = (performance.now() - c0) / 1000;
    report.captions = cap.section;
    outstanding.push(...cap.outstanding);
    notes.push(...cap.notes);
  }

  // The contact sheet: the flagged moments, captured again at the same size
  // and kept beside the sheet.
  let sheetSeconds = 0;
  report.sheet = null;
  if (args.sheet !== false && findings !== null && outstanding.length > 0) {
    report.sheet = {
      writtenTo: null,
      skipped: "no sheet: captures of the check were still outstanding in After Effects, and none is queued behind them",
    };
  } else if (args.sheet !== false && findings !== null) {
    const s0 = performance.now();
    const sheetOpts = typeof args.sheet === "object" ? args.sheet : {};
    const sheet = await makeSheet(
      source,
      outDir,
      shownFlags,
      shownStretches,
      structure,
      fd,
      { from: first, to: end - 1 },
      target,
      convert,
      sheetOpts.maxTiles ?? DEFAULT_MAX_TILES,
      sheetOpts.thumbWidth,
      `${ownedFrom}-${ownedTo}`,
    );
    sheetSeconds = (performance.now() - s0) / 1000;
    report.sheet = sheet.sheet;
    outstanding.push(...sheet.outstanding);
  }
  // The output folder goes only when it is empty and nothing more is coming into it.
  if (outstanding.length === 0) await fs.rmdir(outDir).catch(() => {});

  report.captureQueue =
    outstanding.length === 0
      ? {
          outstanding: 0,
          reading:
            "every capture asked of After Effects had finished writing before the check returned: nothing of the check is left in its queue",
        }
      : {
          outstanding: outstanding.length,
          folder: outstanding.some((p) => p.startsWith(capDir + "/")) ? capDir : outDir,
          frames: outstanding.map(frameOfCapture).filter((k) => k !== null).slice(0, LIST_CAP),
          reading:
            `${outstanding.length} capture${outstanding.length > 1 ? "s" : ""} asked of After Effects had not finished when the check returned ` +
            `(none had finished for ${r3(stallMs / 1000)} s); After Effects has no way to cancel them, so it may still write them. ` +
            "Their folder was kept, not deleted (deleting it while After Effects writes raises an error box there). Delete it once After Effects is idle.",
        };
  const coverageComplete = nextOut === next && failures.length === 0 && outstanding.length === 0;
  report.coverage = {
    framesAsked: owned.length,
    framesMeasured: measuredOwned,
    complete: coverageComplete && measuredOwned === owned.length,
    reading:
      coverageComplete && measuredOwned === owned.length
        ? `all ${owned.length} frames of this call were measured`
        : `${measuredOwned} of the ${owned.length} frames of this call were measured` +
          (stalled !== null
            ? "; the pass stopped because After Effects stopped writing captures"
            : captureError !== null
              ? "; the pass stopped on a failed capture"
              : "") +
          (failures.length > 0 ? `; ${failures.length} could not be captured or read` : "") +
          ". The findings cover the measured frames only.",
  };

  const total = (performance.now() - started) / 1000;
  report.timings = {
    captureSeconds: r3(captureSeconds),
    readSeconds: r3(readSeconds),
    measureSeconds: r3(measureSeconds),
    structureSeconds: r3(structureSeconds),
    captionsSeconds: r3(captionsSeconds),
    sheetSeconds: r3(sheetSeconds),
    totalSeconds: r3(total),
    framesCaptured: measuredFrames,
    chunks: chunksAsked,
    framesPerSecond: total > 0 ? r3(measuredFrames / total) : null,
    msPerFrame: measuredFrames > 0
      ? { capture: r3((captureSeconds * 1000) / measuredFrames), read: r3(((readSeconds - measureSeconds) * 1000) / measuredFrames), measure: r3((measureSeconds * 1000) / measuredFrames) }
      : null,
  };
  if (info?.resolution?.set || info?.captureKind === "ocio") {
    notes.push(
      `${info?.resolution?.set ? "the comp's resolution was set for the captures" : "a colour-managed capture layer was added"} and put back afterwards; After Effects still marks the project as changed (unsaved), which cannot be avoided`,
    );
  }
  if (readOnly) {
    notes.push("read-only mode: the comp's resolution and the OCIO capture layer were not touched, so captures were full size (slower) and colour came from the pure-math conversion");
  }
  report.notes = notes;
  return jsonResult({ result: report });
}

async function runStructure(
  args: Args,
  transport: AeTransport,
  plan: PlanPayload,
  first: number,
  end: number,
  fd: number,
  captions: string[],
): Promise<{ report: Record<string, unknown>; captions: CaptionLayerPayload[] | null }> {
  const pct = args.safeArea?.percent;
  const px = args.safeArea?.px;
  const margins: [number, number, number, number] =
    pct !== undefined
      ? [(plan.width * pct) / 100, (plan.height * pct) / 100, (plan.width * pct) / 100, (plan.height * pct) / 100]
      : px !== undefined
        ? [px, px, px, px]
        : [0, 0, 0, 0];
  const step = Math.max(fd, Math.round((args.boundsStep ?? 0.1) / fd) * fd);
  const opts: StructureOptions = {
    from: first * fd,
    to: end * fd,
    step,
    margins,
    boundsOf: args.boundsOf ?? "text",
    maxSamples: 400,
    maxItems: LIST_CAP,
    maxProperties: 50_000,
    idleSeconds: args.idleSeconds ?? DEFAULT_IDLE_SECONDS,
    timeDriven: IDLE_TIME_DRIVEN.source,
    ...(captions.length > 0 ? { captions } : {}),
  };
  const res = await transport.execute({
    code: structureJsx(args.compNameOrId, opts),
    label: "check_comp_structure",
    timeoutMs: 120_000,
  });
  if (!res.ok) return { report: { checked: false, reason: `structure script failed: ${res.error ?? "unknown"}` }, captions: null };
  const s = res.result as StructurePayload;
  if (!s || s.ok !== true)
    return { report: { checked: false, reason: `structure script failed: ${s?.error ?? "no result"}` }, captions: null };
  const offFrame = s.bounds.findings
    .map((f) => ({
      layer: { index: f.index, name: f.name, type: f.type },
      edge: f.edge,
      from: { time: r6(f.from), frame: Math.floor(f.from / fd + 1e-6) },
      to: { time: r6(f.to), frame: Math.floor(f.to / fd + 1e-6) },
      byPx: f.byPx,
      extent: f.extent,
      worstAt: { time: r6(f.at), frame: Math.floor(f.at / fd + 1e-6) },
      box: f.box,
      reading:
        `${f.type} layer ${f.index} "${f.name}" ${f.extent === "wholly" ? "is wholly" : "is partly"} past the ${f.edge} edge of the ${margins.some((m) => m > 0) ? "safe area" : "frame"} ` +
        `from ${r6(f.from)} s to ${r6(f.to)} s while visible, by up to ${f.byPx} px (at ${r6(f.at)} s)`,
    }))
    .sort((a, b) => a.from.time - b.from.time);
  const footageInComp = s.footage.items.filter((it) => it.usedInComps.length > 0);
  const idle = opts.idleSeconds > 0 && s.idle ? idleEntries(s.idle.layers, opts.idleSeconds) : [];
  const report = {
    checked: true,
    safeArea: {
      margins: { left: r6(margins[0]), top: r6(margins[1]), right: r6(margins[2]), bottom: r6(margins[3]) },
      against: margins.some((m) => m > 0) ? "safe area" : "frame edge",
    },
    offFrame: {
      count: s.bounds.total,
      layersChecked: s.bounds.layersChecked,
      samples: s.bounds.samples,
      sampleStep: r6(step),
      boundsOf: opts.boundsOf,
      findings: offFrame,
      ...(s.bounds.total > offFrame.length ? { omitted: s.bounds.total - offFrame.length } : {}),
      ...(s.bounds.skipped.length > 0 ? { skipped: s.bounds.skipped.slice(0, LIST_CAP) } : {}),
      note:
        "top-level layers of this comp only (not inside nested comps); sampled at keyframe times and every sampleStep " +
        "seconds, so a range's ends are known to within one step; a layer is visible when its eye is on, the time is " +
        "inside its in and out points and its own opacity is above 0 (a parent's opacity is not counted)",
    },
    missingFonts: s.fonts.ok
      ? { count: s.fonts.count ?? 0, fonts: (s.fonts.fonts ?? []).slice(0, LIST_CAP), scope: "project-wide" }
      : { count: null, error: s.fonts.error },
    missingFootage: {
      count: s.footage.count,
      items: footageInComp.slice(0, LIST_CAP).concat(
        s.footage.items.filter((it) => it.usedInComps.length === 0).slice(0, Math.max(0, LIST_CAP - footageInComp.length)),
      ),
      scope: "project-wide (usedInComps names the comps that use each)",
    },
    expressionErrors: {
      count: s.expressions.total,
      errors: s.expressions.errors,
      compsWalked: s.expressions.compsWalked,
      propertiesVisited: s.expressions.propertiesVisited,
      ...(s.expressions.truncated ? { truncated: true } : {}),
      note: "read after the frames were rendered (expressionError is filled in when a broken expression is set; read late in case a just-opened project fills it only when evaluated)",
    },
    // Listed last and apart: a report for the reviewer, never a fault. It adds
    // nothing to counts, flags, stretches or the sheet.
    idleReport: idleReportOf(s, opts.idleSeconds, idle),
    idle: idle.slice(0, LIST_CAP),
  };
  return { report, captions: s.captions?.layers ?? null };
}

// ---------------------------------------------------------------------------
// Type under a caption
// ---------------------------------------------------------------------------

/** A caption box narrower or shorter than this in the captured frame is not measured. */
export const CAPTION_MIN_BOX_PX = 8;

/**
 * The captions section when it is not measured: not asked for, read-only
 * (the caption layers cannot be switched off), or `reason`.
 */
function captionsNotMeasured(args: Args, readOnly: boolean, reason: string): Record<string, unknown> {
  if (!args.captions) return { checked: false, reason: "not asked for: no `captions` given" };
  if (readOnly) return { checked: false, reason: "read-only: captions cannot be hidden" };
  return { checked: false, reason };
}

/**
 * Type under a caption: capture every sample frame the structure read chose
 * with all the caption layers it found switched off (the capture script puts
 * them back, even when it fails), then measure the picture inside each
 * sample's caption box, scaled to the captured frame and clamped to it.
 */
async function measureCaptions(
  transport: AeTransport,
  args: Args,
  plan: PlanPayload,
  layers: CaptionLayerPayload[],
  ctx: {
    outDir: string;
    target: { width: number; height: number };
    convert: Convert | null;
    busyAbove: number;
    chunkFrames: number;
    stallMs?: number;
  },
): Promise<{ section: Record<string, unknown>; outstanding: string[]; notes: string[] }> {
  const fd = plan.frameDuration;
  const notes: string[] = [];
  const outstanding: string[] = [];
  // Skipped samples, one entry per layer and reason, with how many and the first time.
  const skips = new Map<string, { layer: string; why: string; count: number; first: number | null }>();
  const skip = (layer: string, why: string, frame: number | null) => {
    const key = `${layer}\u0000${why}`;
    const s = skips.get(key) ?? { layer, why, count: 0, first: frame };
    s.count++;
    if (frame !== null && (s.first === null || frame < s.first)) s.first = frame;
    skips.set(key, s);
  };
  interface Sample {
    layer: string;
    text: string | null;
    frame: number;
    box: CaptionBox;
  }
  const samples: Sample[] = [];
  const hide: HideLayer[] = [];
  for (const L of layers) {
    if (typeof L.index === "number") hide.push({ index: L.index, name: L.name });
    if (L.error) {
      skip(L.name, L.error, null);
      continue;
    }
    const stretches = L.stretches ?? [];
    if (stretches.length === 0) {
      skip(L.name, "not on screen in the checked range", null);
      continue;
    }
    for (const st of stretches) {
      for (const sm of st.samples) {
        if (sm.error || !sm.box) skip(L.name, sm.error ?? "no box", sm.frame);
        else samples.push({ layer: L.name, text: st.text, frame: sm.frame, box: sm.box });
      }
    }
  }
  const skippedList = () =>
    [...skips.values()].map((s) => ({
      layer: s.layer,
      reason:
        s.first === null
          ? s.why
          : `${s.why} (${s.count} sample${s.count > 1 ? "s" : ""}, first at ${r6(s.first * fd)} s)`,
    }));

  const frames = [...new Set(samples.map((x) => x.frame))].sort((a, b) => a - b);
  const findings: Array<{
    layer: string;
    text: string | null;
    at: { frame: number; time: number };
    box: { x: number; y: number; width: number; height: number };
    busy: number;
  }> = [];
  let measured = 0;
  let captureError: string | null = null;
  if (frames.length > 0) {
    const source = aeFrameSource(transport, args.compNameOrId, {
      factor: args.downsample ?? 4,
      tryOcio: args.colorManaged !== "off",
      settleTimeoutMs: args.settleTimeoutMs,
      stallMs: ctx.stallMs,
      pixels: ctx.target.width * ctx.target.height,
      hide,
    });
    const dir = path.join(ctx.outDir, `captions-${randomUUID().slice(0, 8)}`).replace(/\\/g, "/");
    for (let c = 0; c < frames.length; c += ctx.chunkFrames) {
      const chunk = frames.slice(c, c + ctx.chunkFrames);
      const res = await source.capture(chunk, dir);
      if ("error" in res) {
        captureError = res.error;
        outstanding.push(...res.outstanding);
        const hidden = (res.details as { hidden?: CaptureInfo["hidden"] } | undefined)?.hidden;
        if (hidden?.restored === false) notes.push(captionsNotRestored(hidden.restoreError));
        break;
      }
      if (res.info.hidden?.restored === false) notes.push(captionsNotRestored(res.info.hidden.restoreError));
      if (res.info.resolution?.set && res.info.resolution.restored === false) {
        notes.push(
          `the comp's resolution could not be put back to ${JSON.stringify(res.info.resolution.before)} after a capture with the captions off (${res.info.resolution.restoreError ?? "unknown error"}): set it in the comp panel`,
        );
      }
      for (const f of res.frames) {
        const at = samples.filter((x) => x.frame === f.frame);
        if (!f.path) {
          for (const x of at) skip(x.layer, `not captured: ${f.error ?? "capture failed"}`, x.frame);
          continue;
        }
        try {
          const pic = await readPicture(f.path, ctx.target, ctx.convert);
          const sx = pic.width / plan.width;
          const sy = pic.height / plan.height;
          for (const x of at) {
            const x0 = Math.max(0, Math.min(pic.width, Math.floor(x.box.x0 * sx)));
            const y0 = Math.max(0, Math.min(pic.height, Math.floor(x.box.y0 * sy)));
            const x1 = Math.max(0, Math.min(pic.width, Math.ceil(x.box.x1 * sx)));
            const y1 = Math.max(0, Math.min(pic.height, Math.ceil(x.box.y1 * sy)));
            if (x1 - x0 < CAPTION_MIN_BOX_PX || y1 - y0 < CAPTION_MIN_BOX_PX) {
              skip(x.layer, `its box is under ${CAPTION_MIN_BOX_PX} px in the ${pic.width}×${pic.height} capture`, x.frame);
              continue;
            }
            const busy = busyness(pic.pic, pic.width, pic.height, [x0, y0, x1, y1]);
            measured++;
            if (busy > ctx.busyAbove) {
              findings.push({
                layer: x.layer,
                text: x.text,
                at: { frame: x.frame, time: r6(x.frame * fd) },
                box: {
                  x: r1(x.box.x0),
                  y: r1(x.box.y0),
                  width: r1(x.box.x1 - x.box.x0),
                  height: r1(x.box.y1 - x.box.y0),
                },
                busy,
              });
            }
          }
        } catch (err) {
          for (const x of at)
            skip(x.layer, `could not read the capture: ${err instanceof Error ? err.message : String(err)}`, x.frame);
        }
        await fs.rm(f.path, { force: true });
      }
      if (res.outstanding.length > 0) {
        outstanding.push(...res.outstanding);
        captureError = "After Effects stopped writing the captures with the captions off";
        break;
      }
    }
    if (outstanding.length === 0) await fs.rm(dir, { recursive: true, force: true });
  }
  if (captureError !== null && measured === 0) {
    return {
      section: { checked: false, reason: `the frames with the captions switched off could not be captured: ${captureError}` },
      outstanding,
      notes,
    };
  }
  findings.sort((a, b) => a.at.frame - b.at.frame || a.layer.localeCompare(b.layer));
  const skipped = skippedList();
  return {
    section: {
      checked: true,
      busyAbove: ctx.busyAbove,
      samples: measured,
      findings: findings.slice(0, LIST_CAP),
      ...(findings.length > LIST_CAP ? { omitted: findings.length - LIST_CAP } : {}),
      skipped: skipped.slice(0, LIST_CAP),
      ...(captureError !== null ? { captureError } : {}),
    },
    outstanding,
    notes,
  };
}

const captionsNotRestored = (why: string | undefined) =>
  `a caption layer's switch could not be put back after the captions were switched off (${why ?? "unknown error"}): check the caption layers' eyes in the comp panel`;

function idleReportOf(s: StructurePayload, idleSeconds: number, idle: IdleEntry[]): Record<string, unknown> {
  const base = {
    heading: "Report (not faults)",
    idleSeconds,
    count: idle.length,
    ...(idle.length > LIST_CAP ? { truncated: true } : {}),
  };
  if (idleSeconds === 0) return { ...base, reading: "the idle report is off (idleSeconds 0)" };
  if (!s.idle) return { ...base, reading: "the structure script returned no change times: the idle report was not made" };
  return {
    ...base,
    layersChecked: s.idle.layersChecked,
    exempt: s.idle.exempt,
    reading:
      idle.length === 0
        ? `no layer is on screen longer than ${idleSeconds} s with nothing changing on it`
        : `${idle.length} layer${idle.length > 1 ? "s are" : " is"} on screen longer than ${idleSeconds} s with nothing changing on ${idle.length > 1 ? "them" : "it"}, longest first` +
          (idle.length > LIST_CAP ? ` (the first ${LIST_CAP} listed)` : "") +
          ". " +
          "A report, not a fault: a held card can be intended; judge each against the brief. Not counted in counts or shown on the sheet.",
    note:
      "top-level layers of this comp, each over its on-screen span (in to out point, inside the comp); a change is a keyframe " +
      "on the layer (any property: effects, masks, text animators), on a parent's transform (not its opacity), on its track matte, a layer marker, a time-driven " +
      "expression (by its text: time, wiggle, loopIn/Out, valueAtTime, posterizeTime, Date; an expression reading another " +
      "layer counts as static), or for a precomp a keyframe one level down on an enabled layer or track matte (keyed time remap " +
      "or playing footage inside: always changing). A Wiggly Selector, Wiggle Paths or Wiggle Transform counts as always " +
      "changing; other effects that move with no keys (particles) count as static. Between two keys with equal values (and no " +
      "spatial curve) nothing moves. A stretch where the layer cannot be seen " +
      "(opacity 0, or scale 0 on it or a parent) is not listed. Exempt: cameras, lights, nulls, adjustment and guide layers, " +
      "footage and audio that plays, and unmasked solids and stills covering the frame with no other layer below them",
  };
}

/** Tile labels are short: a quarter-size portrait tile fits about 22 characters. */
const SHORT: Record<string, string> = {
  "near-black": "black",
  "near-white": "white",
  "clipped-high": "clip",
  "clipped-low": "crush",
};

interface SheetTile {
  frame: number;
  kinds: string[];
  /** Which moment of a finding the tile shows, when it is not the obvious one. */
  why?: string[];
}

async function makeSheet(
  source: FrameSource,
  outDir: string,
  flags: MomentFlag[],
  stretches: Stretch[],
  structure: Record<string, unknown> | null,
  fd: number,
  range: { from: number; to: number },
  target: { width: number; height: number },
  convert: Convert | null,
  maxTiles: number,
  thumbWidth: number | undefined,
  tag: string,
): Promise<{ sheet: Record<string, unknown> | null; outstanding: string[] }> {
  const tiles = new Map<number, SheetTile>();
  const add = (frame: number, kind: string, why?: string) => {
    const k = Math.max(range.from, Math.min(range.to, frame));
    const tile = tiles.get(k) ?? { frame: k, kinds: [] };
    if (!tile.kinds.includes(kind)) tile.kinds.push(kind);
    if (why !== undefined) (tile.why ??= []).push(why);
    tiles.set(k, tile);
  };
  for (const f of flags) add(f.frame, f.kind);
  for (const s of stretches) add(s.kind === "frozen" ? s.from.frame : (s.worst?.frame ?? s.from.frame), s.kind);
  const off =
    (
      structure?.offFrame as
        | { findings?: Array<{ edge: string; layer: { name: string }; from: { time: number; frame: number } }> }
        | undefined
    )?.findings ?? [];
  // The first sampled time past the edge, not worstAt: a layer wholly out at
  // its worst moment shows nothing on the tile.
  for (const o of off) {
    add(
      o.from.frame,
      `off-${o.edge}`,
      `off-${o.edge}: "${o.layer.name}" at the first sampled time past the ${o.edge} edge (${o.from.time} s), while still partly in frame; the finding's worstAt is when it is furthest out`,
    );
  }
  if (tiles.size === 0) return { sheet: null, outstanding: [] };
  const all = [...tiles.values()].sort((a, b) => a.frame - b.frame);
  const chosen = all.slice(0, maxTiles);
  const res = await source.capture(
    chosen.map((c) => c.frame),
    outDir,
  );
  if ("error" in res)
    return { sheet: { writtenTo: null, error: `the sheet's frames could not be captured: ${res.error}` }, outstanding: res.outstanding };
  const images: DecodedPng[] = [];
  const labels: string[] = [];
  const kept: Array<{ frame: number; time: number; kinds: string[]; why?: string[]; path: string }> = [];
  for (const c of chosen) {
    const got = res.frames.find((f) => f.frame === c.frame);
    if (!got?.path) continue;
    try {
      const pic = await readPicture(got.path, target, convert);
      await fs.writeFile(got.path, encodePngSrgb8(pic.width, pic.height, pic.rgb));
      images.push({ width: pic.width, height: pic.height, rgb: pic.rgb, bitDepth: 8 });
      kept.push({ frame: c.frame, time: r6(c.frame * fd), kinds: c.kinds, ...(c.why ? { why: c.why } : {}), path: got.path });
    } catch {
      await fs.rm(got.path, { force: true });
    }
  }
  if (images.length === 0)
    return { sheet: { writtenTo: null, error: "none of the sheet's frames could be read" }, outstanding: res.outstanding };
  const tileW = Math.min(thumbWidth ?? 320, images[0].width);
  const maxChars = Math.max(4, Math.floor((tileW - 4) / LABEL_CHAR_PX));
  for (const k of kept) labels.push(`${k.time.toFixed(2)}s ${k.kinds.map((x) => SHORT[x] ?? x).join("+")}`.slice(0, maxChars));
  const sheet = composeContactSheet(images, {
    columns: Math.min(4, images.length),
    thumbWidth: tileW,
    labels,
  });
  const sheetPath = path.join(outDir, `check-sheet-${tag}.png`).replace(/\\/g, "/");
  await fs.writeFile(sheetPath, encodePngSrgb8(sheet.width, sheet.height, sheet.rgb));
  return {
    sheet: {
      writtenTo: sheetPath,
      size: [sheet.width, sheet.height],
      tiles: kept.length,
      omitted: all.length - chosen.length,
      frames: kept,
      label:
        "each tile is labelled '<time>s <kind>' (several joined by +; black, white, clip and crush stand for near-black, near-white, clipped-high and clipped-low), time in seconds from the comp's start",
    },
    outstanding: res.outstanding,
  };
}
