import { z } from "zod";
export { aeFrameSource, CAPTURE_STALL_MS, frameOfCapture, LIST_CAP, type CaptureChunk, type CaptureFailure, type CaptureInfo, type CapturedFrame, type FrameSource, } from "./check-comp-shared.js";
export { CAPTION_MIN_BOX_PX, type CaptionLayerPayload } from "./check-comp-captions.js";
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
export declare const DEFAULT_IDLE_SECONDS = 5;
/**
 * The idle report: for each layer, the longest stretch of its span with
 * nothing changing (span start to the first change, between changes, last
 * change to span end; on a tie the later stretch), listed when longer than
 * idleSeconds. A stretch the script found hidden (opacity or scale 0) is
 * passed over. Longest first, then by layer index.
 */
export declare function idleEntries(layers: IdleLayer[], idleSeconds: number): IdleEntry[];
export declare const checkCompTool: import("./define-tool.js").ToolSpec<{
    compNameOrId: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
    from: z.ZodOptional<z.ZodNumber>;
    to: z.ZodOptional<z.ZodNumber>;
    startFrame: z.ZodOptional<z.ZodNumber>;
    every: z.ZodOptional<z.ZodNumber>;
    downsample: z.ZodOptional<z.ZodNumber>;
    maxFrames: z.ZodOptional<z.ZodNumber>;
    chunkFrames: z.ZodOptional<z.ZodNumber>;
    thresholds: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<readonly [z.ZodNumber, z.ZodNull]>>>;
    ground: z.ZodOptional<z.ZodArray<z.ZodNumber>>;
    captions: z.ZodOptional<z.ZodObject<{
        layers: z.ZodArray<z.ZodString>;
    }, z.core.$strip>>;
    safeArea: z.ZodOptional<z.ZodObject<{
        percent: z.ZodOptional<z.ZodNumber>;
        px: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>;
    boundsOf: z.ZodOptional<z.ZodEnum<{
        text: "text";
        all: "all";
    }>>;
    boundsStep: z.ZodOptional<z.ZodNumber>;
    structure: z.ZodOptional<z.ZodBoolean>;
    idleSeconds: z.ZodOptional<z.ZodNumber>;
    colorManaged: z.ZodOptional<z.ZodEnum<{
        auto: "auto";
        off: "off";
    }>>;
    settleTimeoutMs: z.ZodOptional<z.ZodNumber>;
    stallTimeoutMs: z.ZodOptional<z.ZodNumber>;
    outDir: z.ZodOptional<z.ZodString>;
    sheet: z.ZodOptional<z.ZodUnion<readonly [z.ZodBoolean, z.ZodObject<{
        maxTiles: z.ZodOptional<z.ZodNumber>;
        thumbWidth: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>]>>;
}>;
//# sourceMappingURL=check-comp.d.ts.map