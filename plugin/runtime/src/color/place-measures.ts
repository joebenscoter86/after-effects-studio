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
//
// A cast over the whole piece (frameCast): a wash that leaves near-black
// shadows alone (a warm grade over a dark place) is not seen by shadowTint.
// Above the darkest fifth, each pixel's chroma (largest minus smallest
// channel) as a share of its luma; the frame's value is the median of those.
// One frame swings with what fills it (a cream landmark close to the lens),
// so the watcher judges the median of the frames' values over the range.
//
// Type under a caption (busyness): a burned-in caption laid over readable type
// in the place (a document's text, a screen) fights it. With the captions
// switched off, the picture inside a caption's box is busy where it holds
// type: neighbouring pixels step between light and dark.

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

/**
 * How busy a picture is inside `box` ([x0, y0, x1, y1] in its pixels, x1 and
 * y1 exclusive, clamped to the picture): the mean absolute Rec. 709 luma
 * difference (the weights of shadowTint) between neighbouring pixels across
 * and down, both of each pair inside the box, in 0..255 codes. Flat ground
 * reads 0; rows of type 3 px light and dark read well over 20. 0 for a box
 * with no neighbouring pairs.
 */
export function busyness(
  pic: Float32Array,
  width: number,
  height: number,
  box: [number, number, number, number],
): number {
  const x0 = Math.max(0, Math.floor(box[0]));
  const y0 = Math.max(0, Math.floor(box[1]));
  const x1 = Math.min(width, Math.ceil(box[2]));
  const y1 = Math.min(height, Math.ceil(box[3]));
  if (x1 - x0 < 1 || y1 - y0 < 1 || pic.length < width * height * 3) return 0;
  const luma = (x: number, y: number) => {
    const i = (y * width + x) * 3;
    return 0.2126 * pic[i] + 0.7152 * pic[i + 1] + 0.0722 * pic[i + 2];
  };
  let sum = 0;
  let pairs = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const l = luma(x, y);
      if (x + 1 < x1) {
        sum += Math.abs(luma(x + 1, y) - l);
        pairs++;
      }
      if (y + 1 < y1) {
        sum += Math.abs(luma(x, y + 1) - l);
        pairs++;
      }
    }
  }
  return pairs === 0 ? 0 : r2((sum / pairs) * 255);
}

/** Chroma-over-luma bins of frameCast: 0.05 apart up to 400 (x 100); the last bin holds everything above. */
const CAST_BIN = 0.05;
const CAST_BINS = 8000;
/** Pixels at or below this luma are left out of frameCast: their chroma over luma is noise. */
const CAST_LUMA_FLOOR = 2 / 255;

/**
 * How coloured a frame is above its shadows: over the pixels brighter than
 * the darkest fifth by Rec. 709 luma (and above two 8-bit steps), the median
 * of chroma over luma x 100, where chroma is the largest minus the smallest
 * channel. Sign-free: a warm and a cool cast read alike; a grey picture
 * reads 0. Median to the nearest 0.05. Null for a picture with no pixels.
 */
export function frameCast(pic: Float32Array, width: number, height: number): number | null {
  const n = width * height;
  if (n <= 0 || pic.length < n * 3) return null;
  const luma = new Float32Array(n);
  const lumaBins = new Uint32Array(BINS);
  for (let p = 0, i = 0; p < n; p++, i += 3) {
    const l = 0.2126 * pic[i] + 0.7152 * pic[i + 1] + 0.0722 * pic[i + 2];
    luma[p] = l;
    lumaBins[l <= 0 ? 0 : l >= 1 ? BINS - 1 : Math.floor(l * BINS)]++;
  }
  // The bin where the darkest fifth ends: pixels in bins above it are measured.
  const want = Math.max(1, Math.ceil(n * SHADOW_SHARE));
  let cut = 0;
  let below = 0;
  while (below + lumaBins[cut] < want) below += lumaBins[cut++];
  const counts = new Uint32Array(CAST_BINS);
  let m = 0;
  for (let p = 0, i = 0; p < n; p++, i += 3) {
    const l = luma[p];
    if (l <= CAST_LUMA_FLOOR) continue;
    const b = l >= 1 ? BINS - 1 : Math.floor(l * BINS);
    if (b <= cut) continue;
    const r = pic[i];
    const g = pic[i + 1];
    const bl = pic[i + 2];
    const max = r > g ? (r > bl ? r : bl) : g > bl ? g : bl;
    const min = r < g ? (r < bl ? r : bl) : g < bl ? g : bl;
    const v = ((max - min) / l) * 100;
    counts[Math.min(CAST_BINS - 1, Math.floor(v / CAST_BIN))]++;
    m++;
  }
  if (m === 0) return 0;
  const half = Math.floor(m / 2);
  let seen = 0;
  let k = 0;
  while (seen + counts[k] <= half) seen += counts[k++];
  return r2((k + 0.5) * CAST_BIN);
}
