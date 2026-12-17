// Type too small (ae_check_comp, place kit): at each rest where a place's
// flight says the viewer reads a page, the on-screen height of one line of
// that page, against a floor. The structure script measures it (see
// structureJsx: two points a line apart, projected through the camera by a
// transient null); this module turns its payload into `structure.reading`.

import { WATCH_DEFAULTS } from "../color/watch.js";
import { READING_NULL } from "./check-comp-jsx.js";
import { LIST_CAP, r6 } from "./check-comp-shared.js";

/** One rest with reads, as the structure script reports it. */
export interface ReadingItemPayload {
  /** The layer read at the rest. */
  layer: string;
  /** The rest's station id. */
  rest: string;
  /** The comp the place (and its camera) is in. */
  place: string;
  /** The layer of the checked comp that lays the place in it, or null when the place is the checked comp. */
  via: string | null;
  /** Sample at the visible middle in checked comp seconds, or diagnostic time when skipped. */
  at: number | null;
  /** The page's line height, source pixels (its comment word lineh=). */
  lineh?: number;
  /** The scale the height was multiplied by (the nesting layer's y scale, as a fraction; 1 when not nested). */
  scale?: number;
  /** One line's height on screen, checked comp pixels. */
  lineHeightPx?: number;
  /** Why it was not measured. */
  error?: string;
}

export interface ReadingPayload {
  items: ReadingItemPayload[];
  /** A measuring null (or its solid) that could not be removed, one line each. */
  removeErrors?: string[];
}

/** One rest with reads, as the report lists it. */
interface ReadingItem {
  layer: string;
  rest: string;
  at: { time: number; frame: number } | null;
  place?: string;
  via?: string;
  lineh?: number;
  scale?: number;
  lineHeightPx?: number;
  reason?: string;
}

/**
 * The floor at a comp `width` wide: the default (26 at 1080) scaled by width,
 * to the nearest whole pixel.
 */
export function scaledLineHeightFloor(width: number): number {
  return Math.round((WATCH_DEFAULTS.lineHeightBelow * width) / 1080);
}

/** The section when the measure is not run. */
export function readingNotMeasured(readOnly: boolean, reason: string): Record<string, unknown> {
  if (readOnly)
    return {
      checked: false,
      reason:
        "read-only: the measure adds a temporary null to the place's comp (to project the page's lines through its camera), so it is not run",
    };
  return { checked: false, reason };
}

/**
 * `structure.reading` from the structure script's payload, and the notes it
 * adds (a measuring null left behind), which go in the report's own notes
 * once, not in the section too. `comp` is the checked comp: every
 * height is in its pixels.
 */
export function readingSection(
  payload: ReadingPayload | undefined,
  o: { comp: string; frameDuration: number; lineHeightBelow: number },
): { section: Record<string, unknown>; notes: string[] } {
  if (!payload)
    return {
      section: readingNotMeasured(false, "the structure read returned no reading"),
      notes: [],
    };
  const notes = (payload.removeErrors ?? []).map(
    (why) =>
      `the reading measure's null "${READING_NULL}" may be left behind: ${why}. Delete it (and its solid) in the project`,
  );
  if (payload.items.length === 0)
    return { section: { checked: false, reason: "no rest markers with reads" }, notes };
  const fd = o.frameDuration;
  const at = (t: number | null) =>
    t === null ? null : { time: r6(t), frame: Math.floor(t / fd + 1e-6) };
  const items: ReadingItem[] = payload.items.map((it) => {
    const base: ReadingItem = {
      layer: it.layer,
      rest: it.rest,
      at: at(it.at),
      ...(it.via !== null ? { place: it.place, via: it.via } : {}),
    };
    if (it.error !== undefined || typeof it.lineHeightPx !== "number")
      return { ...base, reason: it.error ?? "not measured" };
    return { ...base, lineh: it.lineh, scale: it.scale, lineHeightPx: it.lineHeightPx };
  });
  const findings = items
    .filter((it) => it.lineHeightPx !== undefined && it.lineHeightPx < o.lineHeightBelow)
    .map((it) => ({
      layer: it.layer,
      rest: it.rest,
      at: it.at,
      lineHeightPx: it.lineHeightPx,
      reading:
        `at the rest "${it.rest}" (${it.at?.time ?? "?"} s) a line of "${it.layer}"` +
        (it.place !== undefined ? ` (in the place "${it.place}")` : "") +
        ` is ${it.lineHeightPx} px high on screen, under ${o.lineHeightBelow} px: too small to read`,
    }));
  return {
    section: {
      checked: true,
      lineHeightBelow: o.lineHeightBelow,
      comp: o.comp,
      items: items.slice(0, LIST_CAP),
      ...(items.length > LIST_CAP ? { omitted: items.length - LIST_CAP } : {}),
      findings: findings.slice(0, LIST_CAP),
      ...(findings.length > LIST_CAP ? { findingsOmitted: findings.length - LIST_CAP } : {}),
    },
    notes,
  };
}
