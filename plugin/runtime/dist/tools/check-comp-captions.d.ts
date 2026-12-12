import type { AeTransport } from "../transport/AeTransport.js";
import type { Convert } from "./capture-shared.js";
import { type PlanPayload } from "./check-comp-shared.js";
/** What the caption measure reads of the tool's arguments. */
export interface CaptionArgs {
    compNameOrId: string | number;
    colorManaged?: "auto" | "off";
    settleTimeoutMs?: number;
    captions?: {
        layers: string[];
    };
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
/** A caption box narrower or shorter than this in the captured frame is not measured. */
export declare const CAPTION_MIN_BOX_PX = 8;
/**
 * The captions section when it is not measured: not asked for, read-only
 * (the caption layers cannot be switched off), or `reason`.
 */
export declare function captionsNotMeasured(args: CaptionArgs, readOnly: boolean, reason: string): Record<string, unknown>;
/**
 * Type under a caption: capture every sample frame the structure read chose
 * with all the caption layers it found switched off (the capture script puts
 * them back, even when it fails), then measure the picture inside each
 * sample's caption box, scaled to the captured frame and clamped to it.
 */
export declare function measureCaptions(transport: AeTransport, args: CaptionArgs, plan: PlanPayload, layers: CaptionLayerPayload[], ctx: {
    outDir: string;
    target: {
        width: number;
        height: number;
    };
    convert: Convert | null;
    busyAbove: number;
    overlapAbove: number;
    lineHeightBelow: number;
    chunkFrames: number;
    /** The capture's downsample factor, as the tool resolved it (default 4). */
    downsample: number;
    stallMs?: number;
}): Promise<{
    section: Record<string, unknown>;
    outstanding: string[];
    notes: string[];
}>;
//# sourceMappingURL=check-comp-captions.d.ts.map