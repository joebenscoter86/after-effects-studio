// The place measures of ae_check_comp (place kit): faults of a lit 3D place a
// viewer notices that the whole-piece measures of watch.ts do not see. Each is
// a pure function of one frame's picture (display values 0..1, RGB per pixel,
// as watch.ts) and returns numbers only; the watcher turns them into
// stretches.
//
// A wash over the frame (shadowTint): a warm backdrop or a coloured light can
// tint the whole frame, and the shadows show it first. The darkest fifth of
// the frame by luma should carry the style's ground colour; how far its mean
// leans from the ground's own channel balance is the tint.

export type Rgb = [number, number, number];

export interface ShadowTint {
  /** Mean colour of the darkest fifth of the pixels by luma, 0..255 per channel. */
  meanRgb: Rgb;
  /** Largest minus smallest of meanRgb − ground per channel, 0..255: 0 when the shadows lean the way the ground does. */
  tint: number;
}

/** The share of pixels, darkest first by luma, that stands for the frame's shadows. */
export const SHADOW_SHARE = 0.2;

/** Luma bins of the darkest-fifth search: 1/4096 of the range, a sixteenth of an 8-bit step. */
const BINS = 4096;

const r2 = (v: number) => Math.round(v * 100) / 100;

/**
 * The mean colour of the darkest fifth of a picture by Rec. 709 luma (the
 * weights of watch.ts measureFrame) and its tint against `ground` (0..255).
 * Null for a picture with no pixels.
 */
export function shadowTint(
  pic: Float32Array,
  width: number,
  height: number,
  ground: Rgb,
): ShadowTint | null {
  const n = width * height;
  if (n <= 0 || pic.length < n * 3) return null;
  const want = Math.max(1, Math.ceil(n * SHADOW_SHARE));
  // Pass 1: luma bins. Pass 2: sum the pixels below the bin where the darkest
  // fifth ends, and the right share of that bin.
  const binOf = new Uint16Array(n);
  const counts = new Uint32Array(BINS);
  for (let p = 0, i = 0; p < n; p++, i += 3) {
    const l = 0.2126 * pic[i] + 0.7152 * pic[i + 1] + 0.0722 * pic[i + 2];
    const b = l <= 0 ? 0 : l >= 1 ? BINS - 1 : Math.floor(l * BINS);
    binOf[p] = b;
    counts[b]++;
  }
  let cut = 0;
  let below = 0;
  while (below + counts[cut] < want) below += counts[cut++];
  const sum = [0, 0, 0];
  const edge = [0, 0, 0];
  for (let p = 0, i = 0; p < n; p++, i += 3) {
    const b = binOf[p];
    if (b > cut) continue;
    const into = b < cut ? sum : edge;
    into[0] += pic[i];
    into[1] += pic[i + 1];
    into[2] += pic[i + 2];
  }
  const share = (want - below) / counts[cut];
  const meanRgb = [0, 1, 2].map((c) => r2(((sum[c] + edge[c] * share) / want) * 255)) as Rgb;
  const d = meanRgb.map((v, c) => v - ground[c]);
  return { meanRgb, tint: r2(Math.max(...d) - Math.min(...d)) };
}
