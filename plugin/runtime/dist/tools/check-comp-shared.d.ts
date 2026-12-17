import { type Rgb } from "../color/sheet.js";
import type { AeTransport } from "../transport/AeTransport.js";
import type { ColorPayload, Convert } from "./capture-shared.js";
import { type HideLayer } from "./check-comp-jsx.js";
/** Items listed at most per list (counts are always complete). */
export declare const LIST_CAP = 20;
export declare const r6: (v: number) => number;
export declare const r3: (v: number) => number;
export declare const r1: (v: number) => number;
export interface PlanPayload {
    ok: boolean;
    error?: string;
    compName: string;
    compId: number;
    width: number;
    height: number;
    frameDuration: number;
    duration: number;
    workAreaStart: number;
    workAreaDuration: number;
    displayStartTime: number;
    resolutionFactor: [number, number] | null;
    workingSpace: string;
    colorManagementSystem?: number | null;
    bitsPerChannel: number;
    missingFootage: Array<{
        id: number;
        name: string;
        path: string | null;
    }>;
}
export interface CapturedFrame {
    frame: number;
    /** The written file, when the capture finished. */
    path?: string;
    error?: string;
}
/** What the capture reports about how it captured: colour settings and the size it asked for. */
export interface CaptureInfo extends ColorPayload {
    bgColor?: Rgb | null;
    resolution?: {
        asked: number | null;
        before: [number, number] | null;
        set: boolean;
        restored?: boolean;
        setError?: string;
        restoreError?: string;
    };
    /** The layers switched off for the capture (the caption measure), null when none were. */
    hidden?: {
        layers: HideLayer[];
        set: boolean;
        restored?: boolean;
        restoreError?: string;
    } | null;
}
export interface CaptureChunk {
    frames: CapturedFrame[];
    info: CaptureInfo;
    /** Wall time of the capture, settle wait included. */
    seconds: number;
    /**
     * Captures asked of After Effects that had not finished writing when the
     * wait ended (no capture finished for the stall limit): After Effects may
     * still write them, so their folder must not be deleted and no more
     * captures may be queued behind them.
     */
    outstanding: string[];
}
export interface CaptureFailure {
    error: string;
    details?: unknown;
    /** As CaptureChunk.outstanding: captures the failed script may already have queued. */
    outstanding: string[];
    /**
     * The call failed after After Effects took it (a timeout, a lost answer):
     * the script may have run, and what it reports of itself (`details`) is
     * missing, so whatever it changes and puts back was not confirmed put back.
     */
    unconfirmed?: boolean;
}
/** Frame numbers in, file paths out. */
export interface FrameSource {
    capture(frames: number[], dir: string): Promise<CaptureChunk | CaptureFailure>;
}
/**
 * How long the wait for a chunk goes on after the last capture finished
 * before After Effects is taken to have stopped writing (60 s: a quarter-size
 * capture of a heavy comp takes a few seconds, not a minute).
 */
export declare const CAPTURE_STALL_MS = 60000;
/** The frame number a capture path names (frame-<k>.png), or null. */
export declare function frameOfCapture(file: string): number | null;
/**
 * saveFrameToPng, a chunk at a time, waiting for the asynchronously written
 * files. The wait follows After Effects' pace: it goes on while captures keep
 * finishing and ends when none has finished for `stallMs`, so a long or heavy
 * comp is not cut off by a budget fixed in advance. Whatever is not finished
 * then is returned as `outstanding`; a script that failed part way, or a call
 * that timed out after After Effects took it, is waited on the same way
 * before the failure is returned, since the frames it queued are still
 * written.
 */
export declare function aeFrameSource(transport: AeTransport, comp: string | number, opts: {
    factor: number | null;
    tryOcio: boolean;
    settleTimeoutMs?: number;
    stallMs?: number;
    pixels: number;
    /** Layers to switch off for the captures (the caption measure); never in read-only mode. */
    hide?: HideLayer[] | null;
}): FrameSource;
export interface Picture {
    pic: Float32Array;
    /** The same picture as Float64 RGB, for a sheet tile. */
    rgb: Float64Array;
    width: number;
    height: number;
    captured: [number, number];
}
/**
 * Decode, convert to display values (the output stage), shrink to `target`
 * when the capture came back bigger, and clamp. With a conversion the values
 * are quantized to 8 bits, as the file ae_render_frame writes would hold them.
 */
export declare function readPicture(file: string, target: {
    width: number;
    height: number;
}, convert: Convert | null): Promise<Picture>;
//# sourceMappingURL=check-comp-shared.d.ts.map