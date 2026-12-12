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
//# sourceMappingURL=place-measures.d.ts.map