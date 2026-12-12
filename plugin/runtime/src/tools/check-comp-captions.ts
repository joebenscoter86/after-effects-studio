// Type under a caption (ae_check_comp, place kit): capture the structure
// read's sample frames with the caption layers switched off and measure how
// busy the picture is inside each caption's box. Busy alone cannot tell type
// from fine texture (contour lines, columns: LESSONS 91), so a sample is a
// finding only when the structure read also found a readable thing under the
// caption (a text layer, a page with lineh=, a comp's text layers), big
// enough on screen to read, covering more than overlapAbove of its box.

import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import * as path from "node:path";

import { busyness } from "../color/place-measures.js";
import type { AeTransport } from "../transport/AeTransport.js";
import type { Convert } from "./capture-shared.js";
import type { HideLayer } from "./check-comp-jsx.js";
import {
  aeFrameSource,
  LIST_CAP,
  r1,
  r6,
  readPicture,
  type CaptureInfo,
  type PlanPayload,
} from "./check-comp-shared.js";

/** What the caption measure reads of the tool's arguments. */
export interface CaptionArgs {
  compNameOrId: string | number;
  colorManaged?: "auto" | "off";
  settleTimeoutMs?: number;
  captions?: { layers: string[] };
}

/** A caption box in comp pixels: [x0, x1) across, [y0, y1) down. */
export interface CaptionBox {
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
    samples: Array<{
      frame: number;
      box?: CaptionBox;
      error?: string;
      under?: UnderThing[];
      notChecked?: UnderNotChecked[];
    }>;
  }>;
}

/** A readable thing whose on-screen box overlaps a caption sample's box (the structure read). */
export interface UnderThing {
  layer: string;
  /** The layer of the checked comp it is nested in, or null. */
  via: string | null;
  kind: "text" | "page";
  /** The share of the caption's box it covers, 0..1. */
  overlap: number;
  box: CaptionBox;
  /** One of its lines on screen, comp pixels, when known (lineh=, or a text layer's font size). */
  lineHeightPx?: number;
}

/** A readable thing visible at a sample whose box could not be worked out there. */
export interface UnderNotChecked {
  layer: string;
  via: string | null;
  reason: string;
}

/** The captions part of the structure read. */
export interface CaptionsPayload {
  layers: CaptionLayerPayload[];
  /** A transient null of the under-caption projection that could not be removed, one line each. */
  removeErrors?: string[];
}

/** Every sample's busy is listed up to this many. */
const READINGS_CAP = 300;

/** A caption box narrower or shorter than this in the captured frame is not measured. */
export const CAPTION_MIN_BOX_PX = 8;

/**
 * The captions section when it is not measured: not asked for, read-only
 * (the caption layers cannot be switched off), or `reason`.
 */
export function captionsNotMeasured(
  args: CaptionArgs,
  readOnly: boolean,
  reason: string,
): Record<string, unknown> {
  if (!args.captions) return { checked: false, reason: "not asked for: no `captions` given" };
  if (readOnly)
    return {
      checked: false,
      reason:
        "read-only: captions cannot be hidden, and what lies under them cannot be projected (it adds a temporary null)",
    };
  return { checked: false, reason };
}

/**
 * Type under a caption: capture every sample frame the structure read chose
 * with all the caption layers it found switched off (the capture script puts
 * them back, even when it fails), then measure the picture inside each
 * sample's caption box, scaled to the captured frame and clamped to it.
 */
export async function measureCaptions(
  transport: AeTransport,
  args: CaptionArgs,
  plan: PlanPayload,
  layers: CaptionLayerPayload[],
  ctx: {
    outDir: string;
    target: { width: number; height: number };
    convert: Convert | null;
    busyAbove: number;
    overlapAbove: number;
    lineHeightBelow: number;
    chunkFrames: number;
    /** The capture's downsample factor, as the tool resolved it (default 4). */
    downsample: number;
    stallMs?: number;
  },
): Promise<{ section: Record<string, unknown>; outstanding: string[]; notes: string[] }> {
  const fd = plan.frameDuration;
  const notes: string[] = [];
  const outstanding: string[] = [];
  // Skipped samples, one entry per layer and reason, with how many and the first time.
  const skips = new Map<
    string,
    { layer: string; why: string; count: number; first: number | null }
  >();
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
    under: UnderThing[];
    notChecked: UnderNotChecked[];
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
        else
          samples.push({
            layer: L.name,
            text: st.text,
            frame: sm.frame,
            box: sm.box,
            under: sm.under ?? [],
            notChecked: sm.notChecked ?? [],
          });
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
  type Listed = {
    layer: string;
    text: string | null;
    at: { frame: number; time: number };
    box: { x: number; y: number; width: number; height: number };
    busy: number;
  };
  const findings: Array<Listed & { over: string; via?: string; overlap: number }> = [];
  const texture: Array<Listed & { texture: true }> = [];
  const readings: Array<{ layer: string; frame: number; busy: number; over?: string }> = [];
  const tooSmall = new Map<
    string,
    {
      layer: string;
      via: string | null;
      lineHeightPx: number;
      at: { frame: number; time: number };
      samples: number;
    }
  >();
  const notChecked = new Map<
    string,
    { layer: string; via: string | null; reason: string; samples: number }
  >();
  for (const x of samples)
    for (const n of x.notChecked) {
      const key = `${n.via ?? ""}\u0000${n.layer}\u0000${n.reason}`;
      const e = notChecked.get(key) ?? { layer: n.layer, via: n.via, reason: n.reason, samples: 0 };
      e.samples++;
      notChecked.set(key, e);
    }
  /** The readable thing a sample's caption covers most, among those over overlapAbove and big enough to read. */
  const readableUnder = (x: Sample): UnderThing | null => {
    let best: UnderThing | null = null;
    for (const u of x.under) {
      if (!(u.overlap > ctx.overlapAbove)) continue;
      if (typeof u.lineHeightPx === "number" && u.lineHeightPx < ctx.lineHeightBelow) {
        const key = `${u.via ?? ""}\u0000${u.layer}`;
        const e = tooSmall.get(key) ?? {
          layer: u.layer,
          via: u.via,
          lineHeightPx: u.lineHeightPx,
          at: { frame: x.frame, time: r6(x.frame * fd) },
          samples: 0,
        };
        e.samples++;
        // The figure is the smallest sample's, with its frame.
        if (u.lineHeightPx < e.lineHeightPx) {
          e.lineHeightPx = u.lineHeightPx;
          e.at = { frame: x.frame, time: r6(x.frame * fd) };
        }
        tooSmall.set(key, e);
        continue;
      }
      if (best === null || u.overlap > best.overlap) best = u;
    }
    return best;
  };
  let measured = 0;
  let captureError: string | null = null;
  if (frames.length > 0) {
    const source = aeFrameSource(transport, args.compNameOrId, {
      factor: ctx.downsample,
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
        else if (!hidden && res.unconfirmed) notes.push(CAPTIONS_UNCONFIRMED);
        break;
      }
      if (res.info.hidden?.restored === false)
        notes.push(captionsNotRestored(res.info.hidden.restoreError));
      if (res.info.resolution?.set && res.info.resolution.restored === false) {
        notes.push(
          `the comp's resolution could not be put back to ${JSON.stringify(res.info.resolution.before)} after a capture with the captions off (${res.info.resolution.restoreError ?? "unknown error"}): set it in the comp panel`,
        );
      }
      for (const f of res.frames) {
        const at = samples.filter((x) => x.frame === f.frame);
        if (!f.path) {
          for (const x of at)
            skip(x.layer, `not captured: ${f.error ?? "capture failed"}`, x.frame);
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
              skip(
                x.layer,
                `its box is under ${CAPTION_MIN_BOX_PX} px in the ${pic.width}×${pic.height} capture`,
                x.frame,
              );
              continue;
            }
            const busy = busyness(pic.pic, pic.width, pic.height, [x0, y0, x1, y1]);
            measured++;
            const under = readableUnder(x);
            readings.push({
              layer: x.layer,
              frame: x.frame,
              busy,
              ...(under ? { over: under.layer } : {}),
            });
            if (busy > ctx.busyAbove) {
              const listed: Listed = {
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
              };
              if (under)
                findings.push({
                  ...listed,
                  over: under.layer,
                  ...(under.via !== null ? { via: under.via } : {}),
                  overlap: under.overlap,
                });
              else texture.push({ ...listed, texture: true });
            }
          }
        } catch (err) {
          for (const x of at)
            skip(
              x.layer,
              `could not read the capture: ${err instanceof Error ? err.message : String(err)}`,
              x.frame,
            );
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
      section: {
        checked: false,
        reason: `the frames with the captions switched off could not be captured: ${captureError}`,
      },
      outstanding,
      notes,
    };
  }
  const byTime = (a: Listed, b: Listed) =>
    a.at.frame - b.at.frame || a.layer.localeCompare(b.layer);
  findings.sort(byTime);
  texture.sort(byTime);
  readings.sort((a, b) => a.frame - b.frame || a.layer.localeCompare(b.layer));
  const skipped = skippedList();
  return {
    section: {
      checked: true,
      busyAbove: ctx.busyAbove,
      overlapAbove: ctx.overlapAbove,
      samples: measured,
      findings: findings.slice(0, LIST_CAP),
      ...(findings.length > LIST_CAP ? { omitted: findings.length - LIST_CAP } : {}),
      texture: texture.slice(0, LIST_CAP),
      ...(texture.length > LIST_CAP ? { textureOmitted: texture.length - LIST_CAP } : {}),
      readings: readings.slice(0, READINGS_CAP),
      ...(readings.length > READINGS_CAP
        ? { readingsOmitted: readings.length - READINGS_CAP }
        : {}),
      ...(tooSmall.size > 0 ? { tooSmall: [...tooSmall.values()].slice(0, LIST_CAP) } : {}),
      ...(notChecked.size > 0 ? { notChecked: [...notChecked.values()].slice(0, LIST_CAP) } : {}),
      skipped: skipped.slice(0, LIST_CAP),
      ...(captureError !== null ? { captureError } : {}),
    },
    outstanding,
    notes,
  };
}

const CAPTIONS_UNCONFIRMED =
  "a capture with the caption layers switched off reached After Effects but its answer did not come back, so putting the caption layers' eyes back on was not confirmed: check the caption layers' eyes in the comp panel";

const captionsNotRestored = (why: string | undefined) =>
  `a caption layer's switch could not be put back after the captions were switched off (${why ?? "unknown error"}): check the caption layers' eyes in the comp panel`;
