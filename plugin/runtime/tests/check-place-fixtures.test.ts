// The place measures of ae_check_comp on frames of After Effects itself: the
// place kit's example table (place-table's proof) built clean and with each
// fault, one frame each at quarter size from the rest that reads the page,
// captured as the check captures (quality/fixtures/place/README.md says how).
// Each comparison is against the default imported from the source, so a
// later change to a default re-runs it on these frames.
//
// Measured when the fixtures were made (2026-12-12, After Effects 2027,
// ground [16, 16, 18], the caption's box from the live report):
//   tint   ok.png 5.83 (darkest fifth 30.68, 28.96, 26.85)   tint.png 30.09 (54.98, 42.25, 26.89)
//   busy   ok.png 4.3   caption-hidden.png 11.76   caption.png (caption showing) 35.57
//   cast (frameCast) ok.png 15.13, tint.png 46.2; over the whole range (the check's median of
//   frames) clean 14.48, caption 14.48, small 14.43, tint 48.78, against castAbove 22.
//   tintAbove 12: ok 6.2 under (51 %), tint.png 18.1 over. busyAbove 7: ok 2.7 under (39 %),
//   caption-hidden.png 4.8 over (68 %).
//   The live checks over all 180 frames: clean tint at worst 7.04 (frame 76, a near landmark
//   filling the frame in the fly-past), the tint fault 30 to 32 on every frame; the caption
//   fault's three samples 10.79, 11.47, 13.17; one line of the page at the rest 43.3 px clean (the
//   fixtures' earlier page; the example's page as built now measures 44),
//   40.7 with the caption fault, 13.3 with the small fault (small.png is that frame; type size
//   is measured through the camera, not from pixels, so it has no comparison here). Its caption
//   box (no caption there, landmarks under it) reads busy 14.0: the caption measure does not
//   tell type from fine texture (LESSONS 91), so there is no "texture is not a finding" case.

import { readFileSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { busyness, frameCast, shadowTint } from "../src/color/place-measures.js";
import { decodePng } from "../src/color/png16.js";
import { WATCH_DEFAULTS } from "../src/color/watch.js";

const FIXTURES = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "..",
  "quality",
  "fixtures",
  "place",
);
const GROUND: [number, number, number] = [16, 16, 18];

/** The caption's box as the live report gave it, comp pixels at 1080 x 1920: x 348.9, y 1164, 382.2 x 52. */
const CAPTION_BOX_COMP = { x: 348.9, y: 1164, width: 382.2, height: 52 };

function frame(name: string): { pic: Float32Array; width: number; height: number } {
  const png = decodePng(readFileSync(path.join(FIXTURES, name)));
  return { pic: Float32Array.from(png.rgb), width: png.width, height: png.height };
}

/** The caption's box scaled to a fixture's size, [x0, y0, x1, y1]. */
function captionBox(width: number): [number, number, number, number] {
  const s = width / 1080;
  const b = CAPTION_BOX_COMP;
  return [b.x * s, b.y * s, (b.x + b.width) * s, (b.y + b.height) * s];
}

describe("place fixtures: frames of the example table at quarter size", () => {
  it("every fixture is 270 x 480", () => {
    for (const name of ["ok.png", "tint.png", "caption.png", "caption-hidden.png", "small.png"]) {
      const f = frame(name);
      expect([f.width, f.height], name).toEqual([270, 480]);
    }
  });

  it("a wash over the frame: the clean build's shadows are under tintAbove, the sepia build's over", () => {
    const ok = frame("ok.png");
    const tint = frame("tint.png");
    const okTint = shadowTint(ok.pic, ok.width, ok.height, GROUND)!.tint;
    const washed = shadowTint(tint.pic, tint.width, tint.height, GROUND)!.tint;
    expect(okTint).toBeLessThan(WATCH_DEFAULTS.tintAbove);
    expect(washed).toBeGreaterThan(WATCH_DEFAULTS.tintAbove);
  });

  it("a cast over the range, read on one frame: the clean build is under castAbove, the sepia build over", () => {
    const ok = frame("ok.png");
    const tint = frame("tint.png");
    expect(frameCast(ok.pic, ok.width, ok.height)).toBeLessThan(WATCH_DEFAULTS.castAbove);
    expect(frameCast(tint.pic, tint.width, tint.height)).toBeGreaterThan(WATCH_DEFAULTS.castAbove);
  });

  it("type under a caption: the caption's box is under busyAbove on the clean build and over with the page's lines under it", () => {
    const ok = frame("ok.png");
    const hidden = frame("caption-hidden.png");
    expect(busyness(ok.pic, ok.width, ok.height, captionBox(ok.width))).toBeLessThan(
      WATCH_DEFAULTS.busyAbove,
    );
    expect(
      busyness(hidden.pic, hidden.width, hidden.height, captionBox(hidden.width)),
    ).toBeGreaterThan(WATCH_DEFAULTS.busyAbove);
  });
});
