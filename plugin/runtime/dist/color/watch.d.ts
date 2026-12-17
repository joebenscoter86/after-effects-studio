import type { Box } from "./matte.js";
import { type Rgb, type ShadowTint } from "./place-measures.js";
import { type DiffThresholds } from "./motion.js";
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
export declare const WATCH_DEFAULTS: WatchThresholds;
export declare function resolveWatchThresholds(args?: WatchThresholdArgs): WatchThresholds;
/** Null when the threshold object is acceptable, else what is wrong with it. */
export declare function watchArgsError(args: Record<string, unknown>): string | null;
/** A display value at or above this is the 8-bit top code (255). */
export declare const TOP_CODE: number;
/** A display value at or below this is the 8-bit bottom code (0). */
export declare const BOTTOM_CODE: number;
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
/** One pass over a picture: brightness, near-black / near-white shares, clipping. */
export declare function measureFrame(pic: Float32Array, width: number, height: number, t: Pick<WatchThresholds, "darkBelow" | "lightAbove">): FrameMeasure;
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
type Rgb3 = {
    r: number;
    g: number;
    b: number;
};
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
        meanLuma: {
            min: number;
            max: number;
        };
        clipHighAll: {
            max: number;
            frame: number | null;
        };
        clipLowAll: {
            max: number;
            frame: number | null;
        };
        pairChange: {
            median: number;
            max: number;
        };
        /** With a ground colour: the most tinted frame's darkest fifth; null when no frame could be measured. */
        shadowTint?: {
            tint: number;
            meanRgb: Rgb;
            frame: number;
            time: number;
        } | null;
        /** With a ground colour: the median of the owned frames' frameCast, near-black frames left out (null when none is left). */
        cast?: {
            median: number | null;
            frames: number;
            nearBlackLeftOut: number;
        };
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
    owned?: {
        from: number;
        to: number;
    };
    /** The range starts before / goes on after the frames this watcher sees. */
    openStart?: boolean;
    openEnd?: boolean;
    /** The style's ground colour, 0..255: given, each frame's darkest fifth is measured against it (tinted stretches). */
    ground?: Rgb;
}
export declare class PieceWatcher {
    private readonly t;
    private readonly o;
    private prev;
    private readonly frames;
    /** Pairs, split where a frame is missing or the size changes. */
    private readonly segments;
    private gaps;
    measureMs: number;
    constructor(opts: PieceOptions);
    /** Measure one frame (frames must arrive in increasing order) and keep only what the report needs. */
    add(f: WatchFrame): void;
    private point;
    private ownedFrame;
    private scaleBox;
    finish(): PieceFindings;
    /** The median of the frames' frameCast, near-black frames (a fade) left out so they do not drag it. */
    private castOf;
    private spansOwned;
    private momentOf;
    private edges;
    private frozenStretches;
    /** Runs of consecutive checked frames whose `score` is not null; the worst is the highest score. */
    private frameStretches;
}
export {};
//# sourceMappingURL=watch.d.ts.map