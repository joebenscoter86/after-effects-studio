// The whole-piece check (finish plan, stage 1): the measuring behind
// ae_check_comp. Frames arrive one at a time, in order; each is measured and
// dropped. What is kept: the previous frame's picture (to measure the change
// into the next one), one small record per frame and one per pair. At the end
// the records become one report: flagged moments (the `diff` flag kinds of
// motion.ts over the whole range) and stretches (frozen, near-black,
// near-white, clipped and, given the style's ground colour, tinted: the place
// measures of place-measures.ts). Numbers and places only; it never passes or fails a
// piece. A held title is a frozen stretch: the report states it, the reader
// judges.
//
// Pictures are display values 0..1, RGB per pixel (motion.ts pictureOf): the
// picture as the viewer sees it (stage 'output' of ae_render_frame).

import type { Box } from "./matte.js";
import { frameCast, shadowTint, type Rgb, type ShadowTint } from "./place-measures.js";
import {
  DIFF_DEFAULTS,
  pictureChange,
  summarizeSeries,
  type DiffThresholds,
  type SeriesFlag,
  type SeriesPair,
} from "./motion.js";

export interface WatchThresholds extends Omit<DiffThresholds, "amplify"> {
  /** A run of pairs with no visible change is reported as frozen when it lasts at least this long, seconds. */
  frozenSeconds: number;
  /** A pair shows no visible change when at most this share of pixels changed by more than changeAbove. */
  frozenShare: number;
  /** A pixel is near-black when its brightest channel is at or below this. */
  darkBelow: number;
  /** A pixel is near-white when its darkest channel is at or above this. */
  lightAbove: number;
  /** A frame is near-black when at least this share of its pixels is near-black ... */
  blackShare: number;
  /** ... or its mean luma is at or below this. */
  blackMean: number;
  /** A frame is near-white when at least this share of its pixels is near-white ... */
  whiteShare: number;
  /** ... or its mean luma is at or above this. */
  whiteMean: number;
  /** A frame is clipped high when at least this share of its pixels is at the top code in all three channels. */
  clipHighShare: number;
  /** The same at the bottom code; null (the default) measures it but never flags it. */
  clipLowShare: number | null;
  /** A frame is tinted when its darkest fifth leans from the ground colour by more than this, 0..255 (needs a ground colour). */
  tintAbove: number;
  /** The checked range has a colour cast when the median of its frames' frameCast (chroma over luma x 100 above the shadows) is over this (needs a ground colour). */
  castAbove: number;
  /** A caption sample is a finding when the picture in its box (captions off) is busier than this, 0..255 (needs `captions`). */
  busyAbove: number;
  /** A caption sample counts a readable thing under it when the thing's on-screen box covers more than this share of the caption's box, 0..1. */
  overlapAbove: number;
  /** A page read at a rest is a finding when one of its lines is shorter on screen than this, comp pixels (26 at 1080 wide; the default scales with the comp's width). */
  lineHeightBelow: number;
}

export type WatchThresholdArgs = Partial<WatchThresholds>;

/**
 * Why these values (the diff ones are motion.ts DIFF_DEFAULTS, reasons there):
 * - frozenSeconds 0.5: fifteen frames at 30 fps. A viewer notices motion
 *   stopping well inside half a second; a two- or three-frame hold is a
 *   stutter (flagged on its own), not a freeze.
 * - frozenShare 0.00002: two pixels in 100,000 (about three at 270x480): no
 *   pixel visibly changed, allowing a couple of noisy pixels. Grain stays
 *   below changeAbove (0.04), so a grainy still reads as frozen, which it is
 *   to a viewer.
 * - darkBelow 0.04 / lightAbove 0.96: ten 8-bit steps from black or white.
 * - blackShare / whiteShare 0.99: the whole frame, give or take a small
 *   element (a 2% white title on black is not a black frame).
 * - blackMean 0.01 / whiteMean 0.99: two to three 8-bit steps from black or
 *   white on average, whatever the pixels are.
 * - clipHighShare 0.005: half a percent of the frame (about 10,000 pixels at
 *   1080x1920, a 100 px square) at 255 in all three channels: a blown
 *   highlight a viewer sees as a flat white patch. Pure white graphics are at
 *   the top code by design; the box says where, the reader judges.
 * - clipLowShare null: a pure black background is at the bottom code
 *   everywhere by design; set it (for footage) to flag crushed blacks.
 * - tintAbove 12: twelve 8-bit steps between the shadows' most and least
 *   leaning channels, after the ground's own balance. Measured live on the
 *   place kit's example table (quality/fixtures/place, LESSONS 88): the clean
 *   build reads 5.8 at its page rest and 7.04 at worst over all 180 frames
 *   (a near landmark filling the frame as the camera flies past it), the
 *   build washed by a sepia tint 28.4 to 32.0; at 8 the clean build sat
 *   within a third of the line. A cast that sits in the mid-tones over
 *   near-black shadows is not seen by this measure (LESSONS 88).
 * - castAbove 22: the median over the checked range of each frame's median
 *   chroma over luma x 100 above its shadows (frameCast). Measured live
 *   (LESSONS 88): the example table's builds 14.4 to 14.5, a fixed earlier
 *   build 12.0 and 12.4, the sepia build 48.8, the earlier build before its
 *   fix 29.4. A place whose own materials are strongly coloured reads higher:
 *   raise castAbove for it.
 * - busyAbove 7: seven 8-bit steps of luma, on average, between neighbouring
 *   pixels inside a caption's box with the captions off. Measured live on the
 *   place kit's example table (LESSONS 88): the clean build 4.3 in the
 *   caption's box at the page rest, the build with the page's lines under the
 *   caption 10.8 to 13.2 (6 left the clean build within a third of the line).
 *   Any fine texture reads busy too, not only type: columns and a clock
 *   tower 14, a contour map up to 18.6 (LESSONS 91); such a box is flagged.
 * - lineHeightBelow 26: comp pixels of one line of a page the camera rests
 *   on to be read, at a 1080-wide comp; unless given, ae_check_comp scales it
 *   by the checked comp's width (46 at 1920). About the height of a small
 *   caption line on a phone; a page whose lines are a few pixels high cannot
 *   be read. Measured live on the place kit's example table (LESSONS 88): the
 *   page at its rest 43.3 px (40.7 lifted for the caption), pulled back 13.3;
 *   those figures are for the fixtures' earlier page (set by hand, before the
 *   far station was re-framed), which now measures 44.
 */
export const WATCH_DEFAULTS: WatchThresholds = {
  changeAbove: DIFF_DEFAULTS.changeAbove,
  spikeRatio: DIFF_DEFAULTS.spikeRatio,
  holdRatio: DIFF_DEFAULTS.holdRatio,
  quietBelow: DIFF_DEFAULTS.quietBelow,
  movingShare: DIFF_DEFAULTS.movingShare,
  window: DIFF_DEFAULTS.window,
  repeatBelow: DIFF_DEFAULTS.repeatBelow,
  frozenSeconds: 0.5,
  frozenShare: 0.00002,
  darkBelow: 0.04,
  lightAbove: 0.96,
  blackShare: 0.99,
  blackMean: 0.01,
  whiteShare: 0.99,
  whiteMean: 0.99,
  clipHighShare: 0.005,
  clipLowShare: null,
  tintAbove: 12,
  castAbove: 22,
  busyAbove: 7,
  overlapAbove: 0.1,
  lineHeightBelow: 26,
};

const LIMITS: Record<
  keyof WatchThresholds,
  { min: number; max: number; int?: boolean; above?: boolean; nullable?: boolean }
> = {
  changeAbove: { min: 0, max: 1 },
  spikeRatio: { min: 1, max: 1000, above: true },
  holdRatio: { min: 0, max: 1, above: true },
  quietBelow: { min: 0, max: 1 },
  movingShare: { min: 0, max: 1 },
  window: { min: 1, max: 16, int: true },
  repeatBelow: { min: 0, max: 1 },
  frozenSeconds: { min: 0, max: 3600, above: true },
  frozenShare: { min: 0, max: 1 },
  darkBelow: { min: 0, max: 1 },
  lightAbove: { min: 0, max: 1 },
  blackShare: { min: 0, max: 1, above: true },
  blackMean: { min: 0, max: 1 },
  whiteShare: { min: 0, max: 1, above: true },
  whiteMean: { min: 0, max: 1 },
  clipHighShare: { min: 0, max: 1, above: true },
  clipLowShare: { min: 0, max: 1, above: true, nullable: true },
  tintAbove: { min: 0, max: 255 },
  castAbove: { min: 0, max: 10000 },
  busyAbove: { min: 0, max: 255 },
  overlapAbove: { min: 0, max: 1 },
  lineHeightBelow: { min: 0, max: 10000 },
};

export function resolveWatchThresholds(args: WatchThresholdArgs = {}): WatchThresholds {
  const out = { ...WATCH_DEFAULTS };
  for (const key of Object.keys(WATCH_DEFAULTS) as Array<keyof WatchThresholds>) {
    const v = args[key];
    if (typeof v === "number" || (v === null && LIMITS[key].nullable)) {
      (out as Record<string, number | null>)[key] = v;
    }
  }
  return out;
}

/** Null when the threshold object is acceptable, else what is wrong with it. */
export function watchArgsError(args: Record<string, unknown>): string | null {
  for (const [key, value] of Object.entries(args)) {
    const limit = LIMITS[key as keyof WatchThresholds];
    if (!limit) {
      return `\`thresholds.${key}\` is not an option (options: ${Object.keys(LIMITS).join(", ")})`;
    }
    if (value === null && limit.nullable) continue;
    if (typeof value !== "number" || !Number.isFinite(value)) {
      return `\`thresholds.${key}\` must be a number${limit.nullable ? " or null" : ""}`;
    }
    const low = limit.above ? value <= limit.min : value < limit.min;
    if (low || value > limit.max || (limit.int && !Number.isInteger(value))) {
      const range = limit.above
        ? `above ${limit.min} and at most ${limit.max}`
        : `${limit.min} to ${limit.max}`;
      return `\`thresholds.${key}\` must be ${limit.int ? "a whole number " : ""}${range}, not ${value}`;
    }
  }
  return null;
}

/** A display value at or above this is the 8-bit top code (255). */
export const TOP_CODE = 254.5 / 255;
/** A display value at or below this is the 8-bit bottom code (0). */
export const BOTTOM_CODE = 0.5 / 255;

export interface ClipStats {
  /** Share of pixels at the code, per channel. */
  r: number;
  g: number;
  b: number;
  /** Share of pixels at the code in all three channels (clipped to white, or to black). */
  all: number;
  /** The box around the pixels at the code in all three channels, measured pixels; null when none. */
  box: Box | null;
}

export interface FrameMeasure {
  /** Mean of Rec. 709 luma (0.2126 r + 0.7152 g + 0.0722 b) of the display values. */
  meanLuma: number;
  /** Share of pixels whose brightest channel is at or below darkBelow. */
  darkShare: number;
  /** Share of pixels whose darkest channel is at or above lightAbove. */
  lightShare: number;
  clipHigh: ClipStats;
  clipLow: ClipStats;
  /** The darkest fifth's colour against the ground (place-measures.ts); only when a ground colour is given. */
  shadow?: ShadowTint | null;
  /** How coloured the frame is above its shadows (frameCast); only when a ground colour is given. */
  cast?: number | null;
}

const r6 = (v: number) => Math.round(v * 1e6) / 1e6;

/** One pass over a picture: brightness, near-black / near-white shares, clipping. */
export function measureFrame(
  pic: Float32Array,
  width: number,
  height: number,
  t: Pick<WatchThresholds, "darkBelow" | "lightAbove">,
): FrameMeasure {
  let luma = 0;
  let dark = 0;
  let light = 0;
  let hr = 0;
  let hg = 0;
  let hb = 0;
  let ha = 0;
  let lr = 0;
  let lg = 0;
  let lb = 0;
  let la = 0;
  let hx0 = width;
  let hy0 = height;
  let hx1 = -1;
  let hy1 = -1;
  let lx0 = width;
  let ly0 = height;
  let lx1 = -1;
  let ly1 = -1;
  const { darkBelow, lightAbove } = t;
  for (let y = 0; y < height; y++) {
    let i = y * width * 3;
    for (let x = 0; x < width; x++, i += 3) {
      const r = pic[i];
      const g = pic[i + 1];
      const b = pic[i + 2];
      luma += 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const max = r > g ? (r > b ? r : b) : g > b ? g : b;
      const min = r < g ? (r < b ? r : b) : g < b ? g : b;
      if (max <= darkBelow) dark++;
      if (min >= lightAbove) light++;
      if (max >= TOP_CODE) {
        if (r >= TOP_CODE) hr++;
        if (g >= TOP_CODE) hg++;
        if (b >= TOP_CODE) hb++;
        if (min >= TOP_CODE) {
          ha++;
          if (x < hx0) hx0 = x;
          if (x > hx1) hx1 = x;
          if (y < hy0) hy0 = y;
          if (y > hy1) hy1 = y;
        }
      }
      if (min <= BOTTOM_CODE) {
        if (r <= BOTTOM_CODE) lr++;
        if (g <= BOTTOM_CODE) lg++;
        if (b <= BOTTOM_CODE) lb++;
        if (max <= BOTTOM_CODE) {
          la++;
          if (x < lx0) lx0 = x;
          if (x > lx1) lx1 = x;
          if (y < ly0) ly0 = y;
          if (y > ly1) ly1 = y;
        }
      }
    }
  }
  const n = width * height || 1;
  const box = (x0: number, y0: number, x1: number, y1: number): Box | null =>
    x1 < 0 ? null : { x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
  return {
    meanLuma: r6(luma / n),
    darkShare: r6(dark / n),
    lightShare: r6(light / n),
    clipHigh: {
      r: r6(hr / n),
      g: r6(hg / n),
      b: r6(hb / n),
      all: r6(ha / n),
      box: box(hx0, hy0, hx1, hy1),
    },
    clipLow: {
      r: r6(lr / n),
      g: r6(lg / n),
      b: r6(lb / n),
      all: r6(la / n),
      box: box(lx0, ly0, lx1, ly1),
    },
  };
}

// ---------------------------------------------------------------------------
// The whole piece
// ---------------------------------------------------------------------------

export interface WatchFrame {
  /** Frame number, counted from the comp's first frame (0). */
  frame: number;
  /** Display values 0..1, RGB per pixel, width × height. */
  pic: Float32Array;
  width: number;
  height: number;
}

export interface FramePoint {
  frame: number;
  /** Seconds from the comp's start: frame × frame duration. */
  time: number;
}

export type MomentKind = "pop" | "cut" | "stutter" | "repeat";

export interface MomentFlag {
  kind: MomentKind;
  /** pop: the frame that differs from both neighbours; cut: the first frame after it; stutter / repeat: the frame that repeats the one before. */
  frame: number;
  time: number;
  /** cut: the frame before it. */
  fromFrame?: number;
  change: number;
  reference: number;
  ratio: number;
  /** Where the picture changed (comp pixels): the pair into the flagged frame. */
  box?: Box | null;
  atSeriesEdge?: boolean;
  besideRepeat?: boolean;
  reading: string;
}

export type StretchKind = "frozen" | "near-black" | "near-white" | "clipped-high" | "clipped-low" | "tinted";

export interface Stretch {
  kind: StretchKind;
  /** The first and last checked frame of the stretch. */
  from: FramePoint;
  to: FramePoint;
  /** to − from + 1. */
  frames: number;
  /** frames × frame duration. */
  seconds: number;
  /** With every above 1: the stretch may run up to this many frames further at each end. */
  uncertainFrames?: number;
  /** Begins at the first frame this call checked, or ends at its last, while the range goes on. */
  openStart?: boolean;
  openEnd?: boolean;
  /** The frame that reads furthest past the threshold, and its numbers. */
  worst?: {
    frame: number;
    time: number;
    share?: number;
    meanLuma?: number;
    channels?: Rgb3;
    /** tinted: the frame's tint and the mean colour of its darkest fifth, 0..255. */
    tint?: number;
    meanRgb?: Rgb;
  };
  /** frozen: the largest change of any pair in the stretch. */
  largestChange?: number;
  /** clipped: the box around the clipped pixels over the whole stretch, comp pixels. */
  box?: Box | null;
  reading: string;
}

type Rgb3 = { r: number; g: number; b: number };

export interface PieceFindings {
  step: number;
  /** Owned frames measured. */
  framesChecked: number;
  /** Pairs compared (owned or not). */
  pairs: number;
  /** All flags found in the owned frames, sorted by time. */
  flags: MomentFlag[];
  stretches: Stretch[];
  /** Over the owned frames: the extremes, so a clean report still says what was seen. */
  extremes: {
    meanLuma: { min: number; max: number };
    clipHighAll: { max: number; frame: number | null };
    clipLowAll: { max: number; frame: number | null };
    pairChange: { median: number; max: number };
    /** With a ground colour: the most tinted frame's darkest fifth; null when no frame could be measured. */
    shadowTint?: { tint: number; meanRgb: Rgb; frame: number; time: number } | null;
    /** With a ground colour: the median of the owned frames' frameCast, near-black frames left out (null when none is left). */
    cast?: { median: number | null; frames: number; nearBlackLeftOut: number };
  } | null;
  notes: string[];
}

export interface PieceOptions {
  thresholds: WatchThresholds;
  frameDuration: number;
  /** Frames between checked frames (1 = every frame). */
  every: number;
  /** Comp pixels per measured pixel (the capture's reduction), for boxes. */
  scale: number;
  /** The frames this call reports on; frames outside are context for the comparison. Default: all. */
  owned?: { from: number; to: number };
  /** The range starts before / goes on after the frames this watcher sees. */
  openStart?: boolean;
  openEnd?: boolean;
  /** The style's ground colour, 0..255: given, each frame's darkest fifth is measured against it (tinted stretches). */
  ground?: Rgb;
}

interface FrameRecord {
  frame: number;
  m: FrameMeasure;
}

interface PairRecord {
  from: number;
  to: number;
  change: number;
  changedShare: number;
  changedBounds: Box | null;
}

const fmt = (v: number) => v.toFixed(4);
const secs = (v: number) => `${r6(v)} s`;

export class PieceWatcher {
  private readonly t: WatchThresholds;
  private readonly o: PieceOptions;
  private prev: WatchFrame | null = null;
  private readonly frames: FrameRecord[] = [];
  /** Pairs, split where a frame is missing or the size changes. */
  private readonly segments: PairRecord[][] = [[]];
  private gaps = 0;
  measureMs = 0;

  constructor(opts: PieceOptions) {
    this.t = opts.thresholds;
    this.o = opts;
  }

  /** Measure one frame (frames must arrive in increasing order) and keep only what the report needs. */
  add(f: WatchFrame): void {
    const t0 = performance.now();
    const m = measureFrame(f.pic, f.width, f.height, this.t);
    if (this.o.ground) {
      m.shadow = shadowTint(f.pic, f.width, f.height, this.o.ground);
      m.cast = frameCast(f.pic, f.width, f.height);
    }
    this.frames.push({ frame: f.frame, m });
    const p = this.prev;
    if (p !== null) {
      const contiguous =
        f.frame === p.frame + this.o.every && f.width === p.width && f.height === p.height;
      if (!contiguous) {
        this.gaps++;
        if (this.segments[this.segments.length - 1].length > 0) this.segments.push([]);
      } else {
        const { all } = pictureChange(p.pic, f.pic, f.width, f.height, {
          ...this.t,
          amplify: 1,
        });
        this.segments[this.segments.length - 1].push({
          from: p.frame,
          to: f.frame,
          change: all.change,
          changedShare: all.changedShare,
          changedBounds: all.changedBounds,
        });
      }
    }
    this.prev = f;
    this.measureMs += performance.now() - t0;
  }

  private point(frame: number): FramePoint {
    return { frame, time: r6(frame * this.o.frameDuration) };
  }

  private ownedFrame(frame: number): boolean {
    const own = this.o.owned;
    return own === undefined || (frame >= own.from && frame <= own.to);
  }

  private scaleBox(b: Box | null): Box | null {
    if (b === null) return null;
    const s = this.o.scale;
    return {
      x: Math.floor(b.x * s),
      y: Math.floor(b.y * s),
      width: Math.ceil(b.width * s),
      height: Math.ceil(b.height * s),
    };
  }

  finish(): PieceFindings {
    const t = this.t;
    const every = this.o.every;
    const notes: string[] = [];
    const flags: MomentFlag[] = [];
    let pairCount = 0;
    for (const seg of this.segments) {
      pairCount += seg.length;
      if (seg.length === 0) continue;
      const series: SeriesPair[] = seg.map((p) => ({
        from: { index: p.from, time: r6(p.from * this.o.frameDuration) },
        to: { index: p.to, time: r6(p.to * this.o.frameDuration) },
        change: p.change,
        changedShare: p.changedShare,
      }));
      const summary = summarizeSeries(series, { ...t, amplify: 1 });
      for (const sf of summary.flags) {
        const flag = this.momentOf(sf, seg);
        if (this.ownedFrame(flag.frame)) flags.push(flag);
      }
    }
    flags.sort((a, b) => a.frame - b.frame);
    if (this.gaps > 0) {
      notes.push(
        `${this.gaps} gap${this.gaps > 1 ? "s" : ""} in the checked frames (a capture missing, or the size changed): pairs were not compared across ${this.gaps > 1 ? "them" : "it"}`,
      );
    }
    if (every > 1) {
      notes.push(
        `every ${every}: 1 frame in every ${every} was checked, so a one-frame pop or flash on a frame in between is missed; ` +
          `a stutter or repeat here means two frames ${every} apart look the same while the frames around them move; ` +
          `frozen and other stretches may run up to ${every - 1} frame${every > 2 ? "s" : ""} further at each end`,
      );
    }

    const owned = this.frames.filter((f) => this.ownedFrame(f.frame));
    const stretches = [
      ...this.frozenStretches(),
      ...this.frameStretches("near-black", (m) =>
        m.darkShare >= t.blackShare || m.meanLuma <= t.blackMean ? 1 - m.meanLuma : null,
      ),
      ...this.frameStretches("near-white", (m) =>
        m.lightShare >= t.whiteShare || m.meanLuma >= t.whiteMean ? m.meanLuma : null,
      ),
      ...this.frameStretches("clipped-high", (m) =>
        m.clipHigh.all >= t.clipHighShare ? m.clipHigh.all : null,
      ),
      ...(t.clipLowShare === null
        ? []
        : this.frameStretches("clipped-low", (m) =>
            m.clipLow.all >= (t.clipLowShare as number) ? m.clipLow.all : null,
          )),
      ...(this.o.ground === undefined
        ? []
        : this.frameStretches("tinted", (m) => (m.shadow && m.shadow.tint > t.tintAbove ? m.shadow.tint : null))),
    ].filter((s) => this.ownedFrame(s.from.frame) || this.ownedFrame(s.to.frame) || this.spansOwned(s));
    const order: StretchKind[] = ["frozen", "near-black", "near-white", "clipped-high", "clipped-low", "tinted"];
    stretches.sort((a, b) => a.from.frame - b.from.frame || order.indexOf(a.kind) - order.indexOf(b.kind));

    let extremes: PieceFindings["extremes"] = null;
    if (owned.length > 0) {
      let hi = { max: -1, frame: null as number | null };
      let lo = { max: -1, frame: null as number | null };
      let lmin = Infinity;
      let lmax = -Infinity;
      for (const f of owned) {
        lmin = Math.min(lmin, f.m.meanLuma);
        lmax = Math.max(lmax, f.m.meanLuma);
        if (f.m.clipHigh.all > hi.max) hi = { max: f.m.clipHigh.all, frame: f.frame };
        if (f.m.clipLow.all > lo.max) lo = { max: f.m.clipLow.all, frame: f.frame };
      }
      const changes = this.segments
        .flat()
        .filter((p) => this.ownedFrame(p.to))
        .map((p) => p.change)
        .sort((a, b) => a - b);
      if (hi.max <= 0) hi.frame = null;
      if (lo.max <= 0) lo.frame = null;
      let tinted: { tint: number; meanRgb: Rgb; frame: number; time: number } | null = null;
      for (const f of owned) {
        const sh = f.m.shadow;
        if (sh && (tinted === null || sh.tint > tinted.tint)) {
          tinted = { tint: sh.tint, meanRgb: sh.meanRgb, frame: f.frame, time: r6(f.frame * this.o.frameDuration) };
        }
      }
      extremes = {
        meanLuma: { min: lmin, max: lmax },
        clipHighAll: hi,
        clipLowAll: lo,
        pairChange: {
          median: changes.length > 0 ? changes[Math.floor((changes.length - 1) / 2)] : 0,
          max: changes.length > 0 ? changes[changes.length - 1] : 0,
        },
        ...(this.o.ground ? { shadowTint: tinted, cast: this.castOf(owned) } : {}),
      };
    }

    return {
      step: every,
      framesChecked: owned.length,
      pairs: pairCount,
      flags,
      stretches,
      extremes,
      notes,
    };
  }

  /** The median of the frames' frameCast, near-black frames (a fade) left out so they do not drag it. */
  private castOf(owned: FrameRecord[]): { median: number | null; frames: number; nearBlackLeftOut: number } {
    const t = this.t;
    const values: number[] = [];
    let black = 0;
    for (const f of owned) {
      if (f.m.darkShare >= t.blackShare || f.m.meanLuma <= t.blackMean) black++;
      else if (typeof f.m.cast === "number") values.push(f.m.cast);
    }
    values.sort((a, b) => a - b);
    const k = values.length;
    const median = k === 0 ? null : k % 2 ? values[(k - 1) / 2] : r6((values[k / 2 - 1] + values[k / 2]) / 2);
    return { median, frames: k, nearBlackLeftOut: black };
  }

  private spansOwned(s: Stretch): boolean {
    const own = this.o.owned;
    return own !== undefined && s.from.frame < own.from && s.to.frame > own.to;
  }

  private momentOf(sf: SeriesFlag, seg: PairRecord[]): MomentFlag {
    const every = this.o.every;
    const into = (frame: number) => seg.find((p) => p.to === frame);
    let frame: number;
    let fromFrame: number | undefined;
    if (sf.kind === "cut" && sf.between) {
      frame = sf.between[1].index;
      fromFrame = sf.between[0].index;
    } else {
      const ref = sf.frame ?? (sf.between ? sf.between[1] : undefined);
      frame = ref ? ref.index : seg[sf.pairs[0]].to;
    }
    const pair = into(frame);
    let reading = sf.reading;
    if (every > 1 && (sf.kind === "stutter" || sf.kind === "repeat")) {
      reading += ` (1 frame in every ${every} checked: frames ${frame - every} and ${frame} look the same; a hold of at least ${every + 1} frames, or motion that came back to the same place)`;
    }
    const flag: MomentFlag = {
      kind: sf.kind,
      frame,
      time: r6(frame * this.o.frameDuration),
      change: sf.change,
      reference: sf.reference,
      ratio: sf.ratio,
      reading,
    };
    if (fromFrame !== undefined) flag.fromFrame = fromFrame;
    if (pair) flag.box = this.scaleBox(pair.changedBounds);
    if (sf.atSeriesEdge) flag.atSeriesEdge = true;
    if (sf.besideRepeat) flag.besideRepeat = true;
    return flag;
  }

  private edges(from: number, to: number, first: number, last: number) {
    const out: { uncertainFrames?: number; openStart?: boolean; openEnd?: boolean } = {};
    if (this.o.every > 1) out.uncertainFrames = this.o.every - 1;
    if (this.o.openStart && from === first) out.openStart = true;
    if (this.o.openEnd && to === last) out.openEnd = true;
    return out;
  }

  private frozenStretches(): Stretch[] {
    const t = this.t;
    const fd = this.o.frameDuration;
    const out: Stretch[] = [];
    const first = this.frames[0]?.frame;
    const last = this.frames[this.frames.length - 1]?.frame;
    for (const seg of this.segments) {
      let i = 0;
      while (i < seg.length) {
        if (seg[i].changedShare > t.frozenShare) {
          i++;
          continue;
        }
        let j = i;
        let largest = seg[i].change;
        while (j + 1 < seg.length && seg[j + 1].changedShare <= t.frozenShare) {
          j++;
          largest = Math.max(largest, seg[j].change);
        }
        const from = seg[i].from;
        const to = seg[j].to;
        const frames = to - from + 1;
        const seconds = frames * fd;
        if (seconds >= t.frozenSeconds - 1e-9) {
          out.push({
            kind: "frozen",
            from: this.point(from),
            to: this.point(to),
            frames,
            seconds: r6(seconds),
            ...this.edges(from, to, first, last),
            largestChange: largest,
            reading:
              `no visible change from ${secs(from * fd)} to ${secs(to * fd)} (frames ${from} to ${to}, ${r6(seconds)} s): ` +
              `at most ${fmt(t.frozenShare * 100)}% of pixels changed by more than ${t.changeAbove} between checked frames. ` +
              "A held title or a still is legitimate; a stop in the middle of a move is not",
          });
        }
        i = j + 1;
      }
    }
    return out;
  }

  /** Runs of consecutive checked frames whose `score` is not null; the worst is the highest score. */
  private frameStretches(kind: StretchKind, score: (m: FrameMeasure) => number | null): Stretch[] {
    const fd = this.o.frameDuration;
    const every = this.o.every;
    const out: Stretch[] = [];
    const first = this.frames[0]?.frame;
    const last = this.frames[this.frames.length - 1]?.frame;
    let run: FrameRecord[] = [];
    const close = () => {
      if (run.length === 0) return;
      const from = run[0].frame;
      const to = run[run.length - 1].frame;
      let worst = run[0];
      for (const f of run) if ((score(f.m) as number) > (score(worst.m) as number)) worst = f;
      const frames = to - from + 1;
      const s: Stretch = {
        kind,
        from: this.point(from),
        to: this.point(to),
        frames,
        seconds: r6(frames * fd),
        ...this.edges(from, to, first, last),
        reading: "",
      };
      const when = `${secs(from * fd)} to ${secs(to * fd)} (frames ${from} to ${to})`;
      const m = worst.m;
      if (kind === "tinted") {
        const sh = m.shadow as ShadowTint;
        const g = this.o.ground as Rgb;
        s.worst = { frame: worst.frame, time: r6(worst.frame * fd), tint: sh.tint, meanRgb: sh.meanRgb };
        s.reading =
          `tinted from ${when}: the darkest fifth of the frame leans from the ground colour ${g.join(",")} by more than ${this.t.tintAbove}; ` +
          `at worst (frame ${worst.frame}) its mean colour is ${sh.meanRgb.join(",")}, tint ${sh.tint} (largest minus smallest channel of that colour less the ground). ` +
          "A colour cast over the shadows, from a backdrop, a coloured light or a wash; a grade the style asks for is legitimate";
      } else if (kind === "near-black" || kind === "near-white") {
        const share = kind === "near-black" ? m.darkShare : m.lightShare;
        s.worst = { frame: worst.frame, time: r6(worst.frame * fd), share, meanLuma: m.meanLuma };
        s.reading =
          `${kind} from ${when}: at worst (frame ${worst.frame}) mean luma ${fmt(m.meanLuma)}, ` +
          `${fmt(share * 100)}% of pixels ${kind === "near-black" ? `at or below ${this.t.darkBelow}` : `at or above ${this.t.lightAbove}`} in every channel`;
      } else {
        const c = kind === "clipped-high" ? m.clipHigh : m.clipLow;
        let box: Box | null = null;
        for (const f of run) {
          const b = (kind === "clipped-high" ? f.m.clipHigh : f.m.clipLow).box;
          if (b === null) continue;
          if (box === null) box = { ...b };
          else {
            const x1 = Math.max(box.x + box.width, b.x + b.width);
            const y1 = Math.max(box.y + box.height, b.y + b.height);
            box.x = Math.min(box.x, b.x);
            box.y = Math.min(box.y, b.y);
            box.width = x1 - box.x;
            box.height = y1 - box.y;
          }
        }
        s.box = this.scaleBox(box);
        s.worst = {
          frame: worst.frame,
          time: r6(worst.frame * fd),
          share: c.all,
          channels: { r: c.r, g: c.g, b: c.b },
        };
        const code = kind === "clipped-high" ? "255 (the top code)" : "0 (the bottom code)";
        s.reading =
          `${kind} from ${when}: at worst (frame ${worst.frame}) ${fmt(c.all * 100)}% of pixels at ${code} in all three channels ` +
          `(per channel r ${fmt(c.r * 100)}%, g ${fmt(c.g * 100)}%, b ${fmt(c.b * 100)}%)` +
          (s.box ? `, inside x ${s.box.x}..${s.box.x + s.box.width}, y ${s.box.y}..${s.box.y + s.box.height} (comp pixels)` : "");
      }
      out.push(s);
      run = [];
    };
    for (const f of this.frames) {
      const prev = run[run.length - 1];
      if (prev !== undefined && f.frame !== prev.frame + every) close();
      if (score(f.m) === null) close();
      else run.push(f);
    }
    close();
    return out;
  }
}
