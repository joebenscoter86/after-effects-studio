export type Rgb = [number, number, number];
export interface ShadowTint {
    /** Mean colour of the darkest fifth of the pixels by luma, 0..255 per channel. */
    meanRgb: Rgb;
    /** Largest minus smallest of meanRgb − ground per channel, 0..255: 0 when the shadows lean the way the ground does. */
    tint: number;
}
/** The share of pixels, darkest first by luma, that stands for the frame's shadows. */
export declare const SHADOW_SHARE = 0.2;
/**
 * The mean colour of the darkest fifth of a picture by Rec. 709 luma (the
 * weights of watch.ts measureFrame) and its tint against `ground` (0..255).
 * Null for a picture with no pixels.
 */
export declare function shadowTint(pic: Float32Array, width: number, height: number, ground: Rgb): ShadowTint | null;
/**
 * How busy a picture is inside `box` ([x0, y0, x1, y1] in its pixels, x1 and
 * y1 exclusive, clamped to the picture): the mean absolute Rec. 709 luma
 * difference (the weights of shadowTint) between neighbouring pixels across
 * and down, both of each pair inside the box, in 0..255 codes. Flat ground
 * reads 0; rows of type 3 px light and dark read well over 20. 0 for a box
 * with no neighbouring pairs.
 */
export declare function busyness(pic: Float32Array, width: number, height: number, box: [number, number, number, number]): number;
/**
 * How coloured a frame is above its shadows: over the pixels brighter than
 * the darkest fifth by Rec. 709 luma (and above two 8-bit steps), the median
 * of chroma over luma x 100, where chroma is the largest minus the smallest
 * channel. Sign-free: a warm and a cool cast read alike; a grey picture
 * reads 0. Median to the nearest 0.05. Null for a picture with no pixels.
 */
export declare function frameCast(pic: Float32Array, width: number, height: number): number | null;
//# sourceMappingURL=place-measures.d.ts.map