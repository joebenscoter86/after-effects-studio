// What ae_check_comp and its measures share: the capture path (frame numbers
// in, file paths out), reading a capture as the viewer sees it, the plan the
// first script returns, and small helpers for rounding and list lengths.
import { promises as fs } from "node:fs";
import * as path from "node:path";
import { decodePng } from "../color/png16.js";
import { settleTimeoutFor, stampFiles, waitForSettled, } from "../color/settled-read.js";
import { resample } from "../color/sheet.js";
import { captureJsx } from "./check-comp-jsx.js";
/** Items listed at most per list (counts are always complete). */
export const LIST_CAP = 20;
export const r6 = (v) => Math.round(v * 1e6) / 1e6;
export const r3 = (v) => Math.round(v * 1e3) / 1e3;
export const r1 = (v) => Math.round(v * 10) / 10;
/**
 * How long the wait for a chunk goes on after the last capture finished
 * before After Effects is taken to have stopped writing (60 s: a quarter-size
 * capture of a heavy comp takes a few seconds, not a minute).
 */
export const CAPTURE_STALL_MS = 60_000;
/** The frame number a capture path names (frame-<k>.png), or null. */
export function frameOfCapture(file) {
    const m = /frame-(\d+)\.png$/.exec(file);
    return m ? Number(m[1]) : null;
}
const frameFile = (dir, frame) => path.join(dir, `frame-${frame}.png`).replace(/\\/g, "/");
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
export function aeFrameSource(transport, comp, opts) {
    const stallMs = opts.stallMs ?? CAPTURE_STALL_MS;
    const drain = async (paths, before) => {
        if (paths.length === 0)
            return {
                settled: new Set(),
                outstanding: [],
                unsettled: [],
            };
        const settle = await waitForSettled(paths, {
            timeoutMs: opts.settleTimeoutMs ?? settleTimeoutFor(paths.length, opts.pixels),
            before,
            stallMs,
        });
        return {
            settled: new Set(settle.settled.map((i) => paths[i])),
            outstanding: settle.unsettled.map((u) => u.path),
            unsettled: settle.unsettled,
        };
    };
    return {
        async capture(frames, dir) {
            const t0 = performance.now();
            const paths = frames.map((k) => frameFile(dir, k));
            await fs.mkdir(dir, { recursive: true });
            const before = await stampFiles(paths);
            const result = await transport.execute({
                code: captureJsx(comp, frames, paths, opts.factor, opts.tryOcio, opts.hide ?? null),
                label: "check_comp_capture",
                timeoutMs: 60_000 + frames.length * 5_000,
            });
            if (!result.ok) {
                // A call that never reached After Effects queued nothing; one that
                // timed out after After Effects took it may have queued any of them.
                const error = result.error ?? "capture call failed";
                if (/never picked up/i.test(error))
                    return { error, details: result, outstanding: [] };
                const d = await drain(paths, before);
                return { error, details: result, outstanding: d.outstanding, unconfirmed: true };
            }
            const payload = result.result;
            const rendered = payload?.frames ?? [];
            const ok = rendered.filter((f) => f.ok && typeof f.writtenTo === "string");
            const okPaths = ok.map((f) => f.writtenTo);
            const okBefore = ok.map((f) => before[frames.indexOf(f.frame)]);
            if (!payload || payload.ok !== true) {
                // The script stopped part way: the frames it asked for before that are still written.
                const d = await drain(okPaths, okBefore);
                return {
                    error: payload?.error ?? "capture reported no result",
                    details: {
                        resolution: payload?.resolution,
                        ...(payload?.hidden ? { hidden: payload.hidden } : {}),
                    },
                    outstanding: d.outstanding,
                };
            }
            const d = await drain(okPaths, okBefore);
            const out = frames.map((frame) => {
                const r = rendered.find((f) => f.frame === frame);
                if (!r)
                    return { frame, error: "not captured" };
                if (!r.ok)
                    return { frame, error: r.error ?? "capture failed" };
                if (!d.settled.has(r.writtenTo)) {
                    const u = d.unsettled.find((x) => x.path === r.writtenTo);
                    return {
                        frame,
                        error: `the capture had not finished writing when the wait ended (no capture finished for ${(stallMs / 1000).toFixed(0)} s; ${u?.state ?? "missing"}): After Effects may still write it`,
                    };
                }
                return { frame, path: r.writtenTo };
            });
            return {
                frames: out,
                info: {
                    captureKind: payload.captureKind ?? null,
                    workingSpace: payload.workingSpace,
                    bitsPerChannel: payload.bitsPerChannel,
                    projectFile: payload.projectFile ?? null,
                    bgColor: payload.bgColor ?? null,
                    resolution: payload.resolution,
                    hidden: payload.hidden ?? null,
                },
                seconds: (performance.now() - t0) / 1000,
                outstanding: d.outstanding,
            };
        },
    };
}
/**
 * Decode, convert to display values (the output stage), shrink to `target`
 * when the capture came back bigger, and clamp. With a conversion the values
 * are quantized to 8 bits, as the file ae_render_frame writes would hold them.
 */
export async function readPicture(file, target, convert) {
    const img = decodePng(await fs.readFile(file));
    if (convert)
        convert(img.rgb);
    let rgb = img.rgb;
    let width = img.width;
    let height = img.height;
    if (width > target.width + 1 || height > target.height + 1) {
        rgb = resample(img, target.width, target.height);
        width = target.width;
        height = target.height;
    }
    const pic = new Float32Array(rgb.length);
    for (let i = 0; i < rgb.length; i++) {
        const v = rgb[i] < 0 ? 0 : rgb[i] > 1 ? 1 : rgb[i];
        pic[i] = convert ? Math.round(v * 255) / 255 : v;
        rgb[i] = pic[i];
    }
    return { pic, rgb, width, height, captured: [img.width, img.height] };
}
//# sourceMappingURL=check-comp-shared.js.map