// ae_check_comp's place measures (place kit): a wash over the frame (the
// darkest fifth of each frame by luma against the style's ground colour; a
// tint over the shadows is a `tinted` stretch) and type under a caption (the
// picture in a caption's box, captured with the captions switched off, is
// busy where it holds readable type). The measures themselves
// runs on pictures made here in memory; the tool runs through its real
// handler with an in-process fake transport (the same three scripts as
// check-comp.test.ts: the plan, the captures as synthetic PNGs, a canned
// structure read). The caption parts of the capture and structure scripts
// run against mock comps. Nothing here can reach After Effects.

import { promises as fs } from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { encodePngSrgb8 } from "../src/color/png16.js";
import { busyness, frameCast, shadowTint } from "../src/color/place-measures.js";
import { checkCompTool } from "../src/tools/check-comp.js";
import { captureJsx, IDLE_TIME_DRIVEN, structureJsx } from "../src/tools/check-comp-jsx.js";
import type { AeTransport, EvalRequest, EvalResult } from "../src/transport/AeTransport.js";

const CW = 1080;
const CH = 1920;
const FPS = 30;
const GROUND: [number, number, number] = [16, 16, 18];

type Rgb = [number, number, number];

/** A place at night: the lower 40% of the frame in shadow (`shadow`, 0..255), the rest a lit grey with a moving card. */
function place(shadow: Rgb, k: number, w: number, h: number): Float64Array {
  const rgb = new Float64Array(w * h * 3);
  const lit = Math.round(h * 0.6);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      const c = y >= lit ? shadow.map((v) => v / 255) : [0.35, 0.34, 0.33];
      rgb[i] = c[0];
      rgb[i + 1] = c[1];
      rgb[i + 2] = c[2];
    }
  }
  // A card that moves, so the piece is not one frozen stretch.
  const s = w / CW;
  for (let y = Math.round(400 * s); y < Math.round(560 * s); y++)
    for (let x = Math.round((80 + 12 * k) * s); x < Math.round((240 + 12 * k) * s); x++) {
      const i = (y * w + x) * 3;
      rgb[i] = 0.85;
      rgb[i + 1] = 0.8;
      rgb[i + 2] = 0.75;
    }
  return rgb;
}

/** The same picture as Float32 display values, for shadowTint directly. */
function pic(shadow: Rgb, w = 270, h = 480): Float32Array {
  return Float32Array.from(place(shadow, 0, w, h));
}

const NO_STRUCTURE = {
  ok: true,
  bounds: { layersChecked: 1, samples: 20, total: 0, findings: [], skipped: [] },
  fonts: { ok: true, count: 0, fonts: [] },
  footage: { ok: true, count: 0, items: [] },
  nestedCompIds: [1],
  expressions: { compsWalked: 1, propertiesVisited: 40, total: 0, truncated: false, errors: [] },
};

type Paint = (k: number, w: number, h: number) => Float64Array;

/**
 * `structure`: the structure read to return (default NO_STRUCTURE).
 * `hidden`: what a capture with layers switched off (`_hide`) shows
 * (default `paint`). `calls`: every request is recorded here. `width`: the
 * comp's width (default 1080; the height keeps the 9:16 shape).
 * `hiddenLost`: a capture with layers switched off writes its files but its
 * call fails as if After Effects took it and the answer never came back.
 * `hiddenNotRestored`: such a capture reports that a layer's switch could not
 * be put back, with this error.
 */
function fakeAe(
  frames: number,
  paint: Paint,
  opts: {
    structure?: Record<string, unknown>;
    hidden?: Paint;
    calls?: EvalRequest[];
    width?: number;
    hiddenLost?: boolean;
    hiddenNotRestored?: string;
    plan?: Record<string, unknown>;
  } = {},
): AeTransport {
  const cw = opts.width ?? CW;
  const ch = Math.round((cw * CH) / CW);
  const ok = (result: unknown): EvalResult => ({
    ok: true,
    result,
    error: null,
    errorCode: null,
    stack: null,
    logs: [],
    durationMs: 0,
  });
  return {
    async execute(req: EvalRequest) {
      opts.calls?.push(req);
      if (req.label === "check_comp_plan") {
        return ok({
          ok: true,
          compName: "Main",
          compId: 1,
          width: cw,
          height: ch,
          frameDuration: 1 / FPS,
          duration: frames / FPS,
          workAreaStart: 0,
          workAreaDuration: frames / FPS,
          displayStartTime: 0,
          resolutionFactor: [1, 1],
          workingSpace: "None",
          colorManagementSystem: 0,
          bitsPerChannel: 8,
          missingFootage: [],
          ...opts.plan,
        });
      }
      if (req.label === "check_comp_capture") {
        const nums = JSON.parse(/var _frameNums = (.*);/.exec(req.code)![1]) as number[];
        const paths = JSON.parse(/var _paths = (.*);/.exec(req.code)![1]) as string[];
        const factor = JSON.parse(/var _factor = (.*);/.exec(req.code)![1]) as number | null;
        const hide = JSON.parse(/var _hide = (.*);/.exec(req.code)?.[1] ?? "null") as
          | unknown[]
          | null;
        const draw = hide !== null ? (opts.hidden ?? paint) : paint;
        const d = factor ?? 1;
        const w = Math.round(cw / d);
        const h = Math.round(ch / d);
        const out = [];
        for (const [i, k] of nums.entries()) {
          await fs.mkdir(path.dirname(paths[i]), { recursive: true });
          await fs.writeFile(paths[i], encodePngSrgb8(w, h, draw(k, w, h)));
          out.push({
            ok: true,
            frame: k,
            writtenTo: paths[i],
            time: (k + 0.25) / FPS,
            captureKind: "direct",
          });
        }
        if (hide !== null && opts.hiddenLost) {
          return { ...ok(null), ok: false, error: "timed out waiting for After Effects to answer" };
        }
        return ok({
          ok: true,
          frames: out,
          captureKind: "direct",
          resolution: {
            asked: factor,
            before: [1, 1],
            set: factor !== null && factor !== 1,
            restored: true,
          },
          hidden:
            hide === null
              ? null
              : opts.hiddenNotRestored !== undefined
                ? { layers: hide, set: true, restored: false, restoreError: opts.hiddenNotRestored }
                : { layers: hide, set: true, restored: true },
          workingSpace: "None",
          bitsPerChannel: 8,
          projectFile: null,
          bgColor: [0, 0, 0],
        });
      }
      if (req.label === "check_comp_structure") return ok(opts.structure ?? NO_STRUCTURE);
      return { ...ok(null), ok: false, error: `unexpected call ${req.label}` };
    },
  } as AeTransport;
}

type Structured = Record<string, any>;
async function check(args: Record<string, unknown>, transport: AeTransport) {
  const out = await checkCompTool.handler(
    { compNameOrId: "Main", outDir: dir, ...args } as never,
    transport,
  );
  const sc = out.structuredContent as Structured;
  return { res: out.isError ? sc : (sc.result as Structured), isError: out.isError === true };
}

let dir: string;
beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), "ae-check-place-"));
});
afterEach(async () => {
  await fs.rm(dir, { recursive: true, force: true });
});

describe("shadowTint: the colour of the darkest fifth against the ground", () => {
  it("reads the shadows' mean colour and how far it leans from the ground's own balance", () => {
    const warm = shadowTint(pic([22, 16, 9]), 270, 480, GROUND)!;
    for (const [i, v] of [22, 16, 9].entries()) expect(warm.meanRgb[i]).toBeCloseTo(v, 0);
    expect(warm.tint).toBeGreaterThanOrEqual(14);
    expect(warm.tint).toBeLessThanOrEqual(16);
    const neutral = shadowTint(pic([10, 10, 11]), 270, 480, GROUND)!;
    expect(neutral.tint).toBeLessThanOrEqual(2);
  });

  it("a ground that is itself slightly blue reads 0 when the shadows match it", () => {
    expect(shadowTint(pic(GROUND), 270, 480, GROUND)!.tint).toBeLessThan(0.5);
  });

  it("passes the example table's clean build and fails its faulty one at the default 12", () => {
    const clean = shadowTint(pic([24, 23, 21]), 270, 480, GROUND)!;
    const faulty = shadowTint(pic([55, 43, 27]), 270, 480, GROUND)!;
    expect(clean.tint).toBeCloseTo(5, 0);
    expect(faulty.tint).toBeCloseTo(30, 0);
    expect(clean.tint).toBeLessThanOrEqual(12);
    expect(faulty.tint).toBeGreaterThan(12);
  });

  it("takes exactly the darkest fifth: brighter pixels do not lift it", () => {
    // 30% of the frame dark warm, 70% bright blue: the darkest 20% is all warm.
    const w = 10;
    const h = 10;
    const p = new Float32Array(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      const c = i < 30 ? [40, 20, 10] : [60, 90, 200];
      p.set(
        c.map((v) => v / 255),
        i * 3,
      );
    }
    const r = shadowTint(p, w, h, [0, 0, 0])!;
    expect(r.meanRgb.map((v) => Math.round(v))).toEqual([40, 20, 10]);
    expect(r.tint).toBeCloseTo(30, 1);
  });

  it("a frame with no pixels reports nothing", () => {
    expect(shadowTint(new Float32Array(0), 0, 0, GROUND)).toBeNull();
  });
});

describe("ae_check_comp: a wash over the frame", () => {
  it("a neutral dark place against its ground reports no tinted stretch", async () => {
    const { res, isError } = await check(
      { ground: GROUND },
      fakeAe(30, (k, w, h) => place([10, 10, 11], k, w, h)),
    );
    expect(isError).toBe(false);
    expect(res.stretches.filter((s: any) => s.kind === "tinted")).toEqual([]);
    expect(res.tint.checked).toBe(true);
    expect(res.tint.ground).toEqual(GROUND);
    expect(res.tint.max.tint).toBeLessThanOrEqual(2);
    expect(res.thresholds.tintAbove).toBe(12);
  });

  it("warm shadows report one tinted stretch over every frame, with the worst tint and its colour", async () => {
    const { res } = await check(
      { ground: GROUND },
      fakeAe(30, (k, w, h) => place([22, 16, 9], k, w, h)),
    );
    const tinted = res.stretches.filter((s: any) => s.kind === "tinted");
    expect(tinted).toHaveLength(1);
    expect(tinted[0].from.frame).toBe(0);
    expect(tinted[0].to.frame).toBe(29);
    expect(tinted[0].worst.tint).toBeGreaterThanOrEqual(14);
    expect(tinted[0].worst.tint).toBeLessThanOrEqual(16);
    for (const [i, v] of [22, 16, 9].entries())
      expect(tinted[0].worst.meanRgb[i]).toBeCloseTo(v, 0);
    expect(tinted[0].reading).toMatch(/darkest fifth/);
    expect(res.counts.stretches.tinted).toBe(1);
  });

  it("thresholds.tintAbove moves the line", async () => {
    const { res } = await check(
      { ground: GROUND, thresholds: { tintAbove: 20 } },
      fakeAe(10, (k, w, h) => place([22, 16, 9], k, w, h)),
    );
    expect(res.stretches.filter((s: any) => s.kind === "tinted")).toEqual([]);
    expect(res.thresholds.tintAbove).toBe(20);
  });

  it("without a ground colour the measure is skipped and says so", async () => {
    const { res } = await check(
      {},
      fakeAe(10, (k, w, h) => place([22, 16, 9], k, w, h)),
    );
    expect(res.tint).toEqual({ checked: false, reason: "no ground colour given" });
    expect(res.stretches.filter((s: any) => s.kind === "tinted")).toEqual([]);
  });

  it("a ground given in the style's 0 to 1 form is checked, with a note to multiply it by 255", async () => {
    const { res, isError } = await check(
      { ground: [0.063, 0.063, 0.071] },
      fakeAe(10, (k, w, h) => place([10, 10, 11], k, w, h)),
    );
    expect(isError).toBe(false);
    expect(res.tint.checked).toBe(true);
    expect(res.tint.note).toMatch(/0 to 1.*255/);
    const plain = await check(
      { ground: GROUND },
      fakeAe(10, (k, w, h) => place([10, 10, 11], k, w, h)),
    );
    expect(plain.res.tint.note).toBeUndefined();
  });

  it("a true black ground [0, 0, 0] is measured with no note about the 0 to 1 form", async () => {
    const { res } = await check({ ground: [0, 0, 0] }, fakeAe(6, flatPlace));
    expect(res.tint.checked).toBe(true);
    expect(res.tint.note).toBeUndefined();
  });

  it("with a ground given, the missing-footage and colour-managed paths say tint was not checked, and why", async () => {
    for (const plan of [
      { missingFootage: [{ id: 9, name: "gone.png", path: "/no/gone.png" }] },
      { workingSpace: "sRGB IEC61966-2.1", colorManagementSystem: 0 },
    ]) {
      const withGround = await check({ ground: GROUND }, fakeAe(6, flatPlace, { plan }));
      expect(withGround.res.picture.checked).toBe(false);
      expect(withGround.res.tint).toEqual({
        checked: false,
        reason: "the picture checks were not run (see `picture`)",
      });
      const without = await check({}, fakeAe(6, flatPlace, { plan }));
      expect(without.res.tint).toEqual({ checked: false, reason: "no ground colour given" });
    }
  });

  it("rejects a ground that is not an RGB triple 0 to 255", async () => {
    const ae = fakeAe(10, (k, w, h) => place([22, 16, 9], k, w, h));
    for (const ground of [
      [16, 16],
      [16, 16, 300],
      [16, -1, 18],
      [0.1, 0.1, Number.NaN],
      "16,16,18",
    ]) {
      const { res, isError } = await check({ ground }, ae);
      expect(isError).toBe(true);
      expect(JSON.stringify(res)).toMatch(/INVALID_ARGS/);
      expect(JSON.stringify(res)).toMatch(/ground/);
    }
    const bad = await check({ ground: GROUND, thresholds: { tintAbove: -1 } }, ae);
    expect(bad.isError).toBe(true);
    expect(JSON.stringify(bad.res)).toMatch(/tintAbove/);
  });
});

// ---------------------------------------------------------------------------
// A cast over the whole range
// ---------------------------------------------------------------------------

/** A frame in bands of grey from dark to light, each multiplied by `tint` (1, 1, 1 for none), with a moving card. */
function washed(tint: Rgb, greyShadows = false): Paint {
  return (k, w, h) => {
    const rgb = new Float64Array(w * h * 3);
    for (let y = 0; y < h; y++) {
      const v = 0.05 + (0.85 * y) / h;
      const c = greyShadows && y < h * 0.25 ? [1, 1, 1] : tint;
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 3;
        rgb[i] = Math.min(1, v * c[0]);
        rgb[i + 1] = Math.min(1, v * c[1]);
        rgb[i + 2] = Math.min(1, v * c[2]);
      }
    }
    for (let y = 10; y < 30; y++)
      for (let x = 10 + k; x < 30 + k && x < w; x++) {
        const i = (y * w + x) * 3;
        rgb[i] = rgb[i + 1] = rgb[i + 2] = 0.9;
      }
    return rgb;
  };
}

describe("frameCast: how coloured the frame is above its shadows", () => {
  it("a grey frame reads near 0", () => {
    const p = Float32Array.from(washed([1, 1, 1])(0, 270, 480));
    expect(frameCast(p, 270, 480)).toBeLessThan(1);
  });

  it("a warm wash reads its chroma over luma, x 100", () => {
    // r 1.2, g 1, b 0.7 times a grey v: chroma 0.5 v, luma (0.2126*1.2 + 0.7152 + 0.0722*0.7) v = 1.02 v.
    const p = Float32Array.from(washed([1.2, 1, 0.7])(0, 270, 480));
    expect(frameCast(p, 270, 480)).toBeCloseTo(49, 0);
  });

  it("sees a cool cast as well as a warm one", () => {
    const p = Float32Array.from(washed([0.7, 1, 1.2])(0, 270, 480));
    expect(frameCast(p, 270, 480)).toBeGreaterThan(40);
  });

  it("leaves the darkest fifth out: coloured shadows alone do not raise it", () => {
    const w = 10;
    const h = 10;
    const p = new Float32Array(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      const c = i < 20 ? [0.1, 0.05, 0.02] : [0.5, 0.5, 0.5];
      p.set(c, i * 3);
    }
    expect(frameCast(p, w, h)).toBeLessThan(0.5);
  });

  it("a frame with no pixels reports nothing", () => {
    expect(frameCast(new Float32Array(0), 0, 0)).toBeNull();
  });
});

describe("ae_check_comp: a cast over the whole checked range", () => {
  it("a grey range is under castAbove: no note", async () => {
    const { res } = await check({ ground: GROUND }, fakeAe(20, washed([1, 1, 1])));
    expect(res.tint.cast).toMatchObject({ castAbove: 22, over: false, frames: 20 });
    expect(res.tint.cast.median).toBeLessThan(1);
    expect(res.thresholds.castAbove).toBe(22);
    expect(res.notes.some((n: string) => /colour cast over the whole checked range/.test(n))).toBe(
      false,
    );
  });

  it("a warm range over grey shadows is over castAbove: one note, and no tinted stretch", async () => {
    const { res } = await check({ ground: GROUND }, fakeAe(20, washed([1.2, 1, 0.7], true)));
    expect(res.tint.cast.over).toBe(true);
    expect(res.tint.cast.median).toBeCloseTo(49, 0);
    const notes = res.notes.filter((n: string) =>
      /colour cast over the whole checked range/.test(n),
    );
    expect(notes).toHaveLength(1);
    expect(notes[0]).toMatch(/is 4[89](\.[0-9]+)?, over castAbove 22/);
    expect(res.stretches.filter((s: any) => s.kind === "tinted")).toEqual([]);
  });

  it("near-black frames are left out of the median", async () => {
    const black: Paint = (k, w, h) => new Float64Array(w * h * 3);
    const paint: Paint = (k, w, h) => (k < 12 ? black(k, w, h) : washed([1.2, 1, 0.7])(k, w, h));
    const { res } = await check({ ground: GROUND }, fakeAe(20, paint));
    expect(res.tint.cast).toMatchObject({ frames: 8, nearBlackLeftOut: 12, over: true });
  });

  it("thresholds.castAbove moves the line", async () => {
    const { res } = await check(
      { ground: GROUND, thresholds: { castAbove: 60 } },
      fakeAe(10, washed([1.2, 1, 0.7])),
    );
    expect(res.tint.cast.over).toBe(false);
    expect(res.tint.cast.castAbove).toBe(60);
  });

  it("the first call of a split range judges its own frames: median, frames, scope, and a note that says how many of the range's frames", async () => {
    const { res } = await check(
      { ground: GROUND, maxFrames: 10 },
      fakeAe(20, washed([1.2, 1, 0.7])),
    );
    expect(res.next).not.toBeNull();
    expect(res.tint.cast).toMatchObject({ over: true, frames: 10, castAbove: 22 });
    expect(res.tint.cast.median).toBeCloseTo(49, 0);
    expect(res.tint.cast.scope).toMatch(/frames 0 to 9 only \(10 of the range's 20 frames\)/);
    const notes = res.notes.filter((n: string) => /colour cast/.test(n));
    expect(notes).toHaveLength(1);
    expect(notes[0]).toMatch(/over this call's frames 0 to 9 \(10 of the range's 20 frames/);
    expect(notes[0]).not.toMatch(/whole checked range/);
  });

  it("the last call of a split range judges its own frames and says so", async () => {
    const { res } = await check(
      { ground: GROUND, maxFrames: 10, startFrame: 10 },
      fakeAe(20, washed([1.2, 1, 0.7])),
    );
    expect(res.next).toBeNull();
    expect(res.tint.cast.over).toBe(true);
    expect(res.tint.cast.frames).toBe(10);
    expect(res.tint.cast.scope).toMatch(/frames 10 to 19 only \(10 of the range's 20 frames\)/);
    expect(res.notes.find((n: string) => /colour cast/.test(n))).toMatch(
      /over this call's frames 10 to 19/,
    );
  });

  it("a call over the whole range has no scope, and its note says the whole checked range", async () => {
    const { res } = await check(
      { ground: GROUND, maxFrames: 20 },
      fakeAe(20, washed([1.2, 1, 0.7])),
    );
    expect(res.next).toBeNull();
    expect(res.tint.cast.frames).toBe(20);
    expect(res.tint.cast.scope).toBeUndefined();
    expect(res.notes.find((n: string) => /colour cast/.test(n))).toMatch(
      /colour cast over the whole checked range/,
    );
  });
});

// ---------------------------------------------------------------------------
// Type under a caption
// ---------------------------------------------------------------------------

/** A caption's box in comp pixels, low in the frame (in the place's shadow). */
const CAPTION_BOX = { x0: 140, y0: 1500, x1: 940, y1: 1620 };

/** The place with rows of type, 3 px light and dark, filling `box` (comp pixels) in the captured picture. */
function underType(box: typeof CAPTION_BOX): Paint {
  return (k, w, h) => {
    const rgb = place([10, 10, 11], k, w, h);
    const s = w / CW;
    for (let y = Math.round(box.y0 * s); y < Math.round(box.y1 * s); y++) {
      const v = Math.floor(y / 3) % 2 === 0 ? 0.9 : 0.05;
      for (let x = Math.round(box.x0 * s); x < Math.round(box.x1 * s); x++)
        rgb.fill(v, (y * w + x) * 3, (y * w + x) * 3 + 3);
    }
    return rgb;
  };
}

const flatPlace: Paint = (k, w, h) => place([10, 10, 11], k, w, h);

/** A caption layer as the structure script reads it: one stretch per text, sampled at the given frames. */
function captionLayer(
  name: string,
  index: number,
  stretches: Array<{
    from: number;
    to: number;
    text: string;
    at: number[];
    box?: typeof CAPTION_BOX | null;
    under?: unknown[];
    notChecked?: unknown[];
  }>,
) {
  return {
    name,
    index,
    stretches: stretches.map((s) => ({
      from: s.from,
      to: s.to,
      text: s.text,
      samples: s.at.map((frame) =>
        s.box === null
          ? { frame, error: "no readable bounds (an empty text or a zero-size box)" }
          : {
              frame,
              box: s.box ?? CAPTION_BOX,
              under: s.under ?? [],
              notChecked: s.notChecked ?? [],
            },
      ),
    })),
  };
}

const withCaptions = (layers: unknown[]) => ({ ...NO_STRUCTURE, captions: { layers } });

const ONE_CAPTION = withCaptions([
  captionLayer("Captions", 3, [{ from: 0, to: 29, text: "the line", at: [2, 14, 27] }]),
]);

/** A page a place stands up, under most of the caption's box, its lines 40 px on screen. */
const PAGE_UNDER = {
  layer: "page",
  via: null,
  kind: "page",
  overlap: 0.6,
  box: { x0: 100, y0: 1400, x1: 700, y1: 1700 },
  lineHeightPx: 40,
};

/** The caption over the page at every sample. */
const ON_PAGE = withCaptions([
  captionLayer("Captions", 3, [
    { from: 0, to: 29, text: "the line", at: [2, 14, 27], under: [PAGE_UNDER] },
  ]),
]);

const hideOf = (calls: EvalRequest[]) =>
  calls
    .filter((c) => c.label === "check_comp_capture")
    .map(
      (c) =>
        JSON.parse(/var _hide = (.*);/.exec(c.code)![1]) as Array<{
          index: number;
          name: string;
        }> | null,
    );

describe("busyness: how busy the picture is inside a box", () => {
  const W = 40;
  const H = 30;
  function rows(period: number, box: [number, number, number, number]): Float32Array {
    const p = new Float32Array(W * H * 3).fill(0.05);
    for (let y = box[1]; y < box[3]; y++)
      for (let x = box[0]; x < box[2]; x++)
        if (Math.floor(y / period) % 2 === 0) p.fill(0.9, (y * W + x) * 3, (y * W + x) * 3 + 3);
    return p;
  }

  it("a flat box reads 0", () => {
    expect(busyness(new Float32Array(W * H * 3).fill(0.3), W, H, [0, 0, W, H])).toBe(0);
  });

  it("rows of 3 px light and dark read well over 20 (type-like)", () => {
    const b = busyness(rows(3, [0, 0, W, H]), W, H, [0, 0, W, H]);
    expect(b).toBeGreaterThan(20);
    // A third of the vertical steps cross a row edge of 0.85 (216.75 codes); no horizontal step does.
    const vertical = W * (H - 1);
    const across = (W - 1) * H;
    const edges = W * Math.floor((H - 1) / 3);
    expect(b).toBeCloseTo((edges * 0.85 * 255) / (vertical + across), 1);
  });

  it("measures inside the box only: busy pixels next to it do not count", () => {
    const p = rows(3, [0, 0, 20, H]);
    expect(busyness(p, W, H, [20, 0, W, H])).toBe(0);
    expect(busyness(p, W, H, [0, 0, 20, H])).toBeGreaterThan(20);
  });

  it("a box with no neighbouring pairs reads 0", () => {
    expect(busyness(rows(3, [0, 0, W, H]), W, H, [5, 5, 6, 6])).toBe(0);
  });
});

describe("ae_check_comp: type under a caption", () => {
  afterEach(() => {
    delete process.env.AE_MCP_READONLY;
  });

  it("a caption over a flat dark box reports no finding, and the samples are captured with the captions off", async () => {
    const calls: EvalRequest[] = [];
    const { res, isError } = await check(
      { captions: { layers: ["Captions"] } },
      fakeAe(30, flatPlace, { structure: ONE_CAPTION, calls }),
    );
    expect(isError).toBe(false);
    expect(res.captions).toMatchObject({
      checked: true,
      busyAbove: 7,
      samples: 3,
      findings: [],
      skipped: [],
    });
    expect(res.thresholds.busyAbove).toBe(7);
    const hides = hideOf(calls);
    // The main pass captures as it is; one more capture, with the caption layer off, holds the three samples.
    expect(hides[0]).toBeNull();
    const hidden = calls.filter((c) => c.label === "check_comp_capture" && hideOf([c])[0] !== null);
    expect(hidden).toHaveLength(1);
    expect(hideOf(hidden)[0]).toEqual([{ index: 3, name: "Captions" }]);
    expect(JSON.parse(/var _frameNums = (.*);/.exec(hidden[0].code)![1])).toEqual([2, 14, 27]);
    // The structure script was asked for the caption layers.
    const structure = calls.find((c) => c.label === "check_comp_structure")!;
    expect(structure.code).toMatch(/"captions":\["Captions"\]/);
  });

  it("a caption over rows of type on a page reports one finding per sample, each busy over 20, naming the page", async () => {
    const { res } = await check(
      { captions: { layers: ["Captions"] } },
      fakeAe(30, flatPlace, { structure: ON_PAGE, hidden: underType(CAPTION_BOX) }),
    );
    expect(res.captions.checked).toBe(true);
    expect(res.captions.samples).toBe(3);
    expect(res.captions.findings).toHaveLength(3);
    expect(res.captions.findings.map((f: any) => f.at.frame)).toEqual([2, 14, 27]);
    for (const f of res.captions.findings) {
      expect(f.layer).toBe("Captions");
      expect(f.text).toBe("the line");
      expect(f.busy).toBeGreaterThan(20);
      expect(f.box).toEqual({ x: 140, y: 1500, width: 800, height: 120 });
      expect(f.at.time).toBeCloseTo(f.at.frame / FPS, 6);
      expect(f.over).toBe("page");
      expect(f.overlap).toBe(0.6);
    }
    expect(res.captions.texture).toEqual([]);
    expect(res.captions.overlapAbove).toBe(0.1);
    expect(res.captions.readings.map((r: any) => [r.frame, r.over])).toEqual([
      [2, "page"],
      [14, "page"],
      [27, "page"],
    ]);
  });

  it("busy with no readable thing under it is texture, not a finding", async () => {
    const { res } = await check(
      { captions: { layers: ["Captions"] } },
      fakeAe(30, flatPlace, { structure: ONE_CAPTION, hidden: underType(CAPTION_BOX) }),
    );
    expect(res.captions.findings).toEqual([]);
    expect(res.captions.texture).toHaveLength(3);
    for (const t of res.captions.texture) {
      expect(t.texture).toBe(true);
      expect(t.busy).toBeGreaterThan(20);
    }
    expect(res.captions.readings).toHaveLength(3);
    expect(res.captions.readings.every((r: any) => r.over === undefined && r.busy > 20)).toBe(true);
  });

  it("a thing under the caption counts only past overlapAbove, and only when its lines are big enough to read", async () => {
    const sliver = { ...PAGE_UNDER, layer: "edge", overlap: 0.05 };
    const tiny = { ...PAGE_UNDER, layer: "far page", lineHeightPx: 12 };
    const structure = withCaptions([
      captionLayer("Captions", 3, [
        { from: 0, to: 29, text: "the line", at: [2, 14, 27], under: [sliver, tiny] },
      ]),
    ]);
    const { res } = await check(
      { captions: { layers: ["Captions"] } },
      fakeAe(30, flatPlace, { structure, hidden: underType(CAPTION_BOX) }),
    );
    expect(res.captions.findings).toEqual([]);
    expect(res.captions.texture).toHaveLength(3);
    expect(res.captions.tooSmall).toEqual([
      {
        layer: "far page",
        via: null,
        lineHeightPx: 12,
        at: { frame: 2, time: 0.066667 },
        samples: 3,
      },
    ]);
    const lower = await check(
      { captions: { layers: ["Captions"] }, thresholds: { overlapAbove: 0.01 } },
      fakeAe(30, flatPlace, { structure, hidden: underType(CAPTION_BOX) }),
    );
    expect(lower.res.captions.findings.map((f: any) => f.over)).toEqual(["edge", "edge", "edge"]);
  });

  it("a thing one level down is named with the layer it is nested in; things not checked are listed with the reason", async () => {
    const nested = {
      ...PAGE_UNDER,
      layer: "notes",
      via: "Place",
      kind: "text",
      lineHeightPx: undefined,
    };
    const structure = withCaptions([
      captionLayer("Captions", 3, [
        {
          from: 0,
          to: 29,
          text: "the line",
          at: [2, 14, 27],
          under: [nested],
          notChecked: [{ layer: "sign", via: "Room", reason: 'its layer "Room" is 3D' }],
        },
      ]),
    ]);
    const { res } = await check(
      { captions: { layers: ["Captions"] } },
      fakeAe(30, flatPlace, { structure, hidden: underType(CAPTION_BOX) }),
    );
    expect(res.captions.findings[0]).toMatchObject({ over: "notes", via: "Place", overlap: 0.6 });
    expect(res.captions.notChecked).toEqual([
      { layer: "sign", via: "Room", reason: 'its layer "Room" is 3D', samples: 3 },
    ]);
  });

  it("a projection null left behind is reported in a note", async () => {
    const structure = {
      ...ON_PAGE,
      captions: { ...ON_PAGE.captions, removeErrors: ["Main: layer locked"] },
    };
    const { res } = await check(
      { captions: { layers: ["Captions"] } },
      fakeAe(30, flatPlace, { structure, hidden: underType(CAPTION_BOX) }),
    );
    expect(res.notes.some((n: string) => /__mcp_under__.*Main: layer locked/.test(n))).toBe(true);
  });

  it("thresholds.busyAbove moves the line", async () => {
    const { res } = await check(
      { captions: { layers: ["Captions"] }, thresholds: { busyAbove: 100 } },
      fakeAe(10, flatPlace, { structure: ON_PAGE, hidden: underType(CAPTION_BOX) }),
    );
    expect(res.captions.busyAbove).toBe(100);
    expect(res.captions.findings).toEqual([]);
    expect(res.captions.samples).toBe(3);
    const bad = await check({ thresholds: { busyAbove: -1 } }, fakeAe(10, flatPlace));
    expect(bad.isError).toBe(true);
    expect(JSON.stringify(bad.res)).toMatch(/busyAbove/);
  });

  it("a caption layer with no readable bounds lands in skipped and the other caption is still measured", async () => {
    const structure = withCaptions([
      captionLayer("Words", 2, [{ from: 0, to: 9, text: "", at: [2, 4, 7], box: null }]),
      captionLayer("Captions", 3, [
        { from: 0, to: 29, text: "the line", at: [2, 14, 27], under: [PAGE_UNDER] },
      ]),
      { name: "Gone", error: 'no layer named "Gone" in comp Main' },
    ]);
    const calls: EvalRequest[] = [];
    const { res } = await check(
      { captions: { layers: ["Words", "Captions", "Gone"] } },
      fakeAe(30, flatPlace, { structure, hidden: underType(CAPTION_BOX), calls }),
    );
    expect(res.captions.checked).toBe(true);
    expect(res.captions.samples).toBe(3);
    expect(res.captions.findings).toHaveLength(3);
    expect(res.captions.findings.every((f: any) => f.layer === "Captions")).toBe(true);
    expect(res.captions.skipped).toHaveLength(2);
    expect(res.captions.skipped[0]).toEqual({
      layer: "Words",
      reason: expect.stringMatching(/no readable bounds.*3 samples.*first at/),
    });
    expect(res.captions.skipped[1]).toEqual({
      layer: "Gone",
      reason: 'no layer named "Gone" in comp Main',
    });
    // Both caption layers that exist are switched off for the capture.
    expect(hideOf(calls).filter((h) => h !== null)[0]).toEqual([
      { index: 2, name: "Words" },
      { index: 3, name: "Captions" },
    ]);
  });

  it("a box under 8 px in the captured frame is skipped with a reason", async () => {
    const structure = withCaptions([
      captionLayer("Tiny", 4, [
        { from: 0, to: 9, text: "x", at: [4], box: { x0: 100, y0: 1500, x1: 900, y1: 1520 } },
      ]),
    ]);
    const { res } = await check(
      { captions: { layers: ["Tiny"] } },
      fakeAe(10, flatPlace, { structure }),
    );
    expect(res.captions.samples).toBe(0);
    expect(res.captions.skipped).toEqual([
      { layer: "Tiny", reason: expect.stringMatching(/under 8 px/) },
    ]);
  });

  it("a box partly off frame is clamped to the frame", async () => {
    const structure = withCaptions([
      captionLayer("Wide", 4, [
        { from: 0, to: 9, text: "x", at: [4], box: { x0: -400, y0: 1500, x1: 1500, y1: 1620 } },
      ]),
    ]);
    const { res } = await check(
      { captions: { layers: ["Wide"] } },
      fakeAe(10, flatPlace, { structure }),
    );
    expect(res.captions.samples).toBe(1);
    expect(res.captions.findings).toEqual([]);
  });

  it("a capture with the captions off whose answer was lost says the eyes were not confirmed back on", async () => {
    const { res, isError } = await check(
      { captions: { layers: ["Captions"] }, settleTimeoutMs: 500, stallTimeoutMs: 500 },
      fakeAe(30, flatPlace, { structure: ONE_CAPTION, hiddenLost: true }),
    );
    expect(isError).toBe(false);
    expect(res.captions.checked).toBe(false);
    expect(res.captions.reason).toMatch(/timed out/);
    expect(res.notes.some((n: string) => /not confirmed.*caption layers' eyes/.test(n))).toBe(true);
  });

  it("a capture with the captions off that could not put a switch back says so in a note, naming the error", async () => {
    const { res, isError } = await check(
      { captions: { layers: ["Captions"] } },
      fakeAe(30, flatPlace, {
        structure: ONE_CAPTION,
        hiddenNotRestored: "3 Captions: layer is locked",
      }),
    );
    expect(isError).toBe(false);
    expect(res.captions.checked).toBe(true);
    const said = res.notes.filter((n: string) => /could not be put back/.test(n));
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(/3 Captions: layer is locked.*caption layers' eyes/);
  });

  it("every sample's busy is listed up to 300, and how many more were left out", async () => {
    const at = Array.from({ length: 305 }, (_, i) => i);
    const structure = withCaptions([
      captionLayer("Captions", 3, [{ from: 0, to: 305, text: "the line", at }]),
    ]);
    const { res } = await check(
      { captions: { layers: ["Captions"] }, maxFrames: 400, downsample: 8, sheet: false },
      fakeAe(305, flatPlace, { structure }),
    );
    expect(res.captions.samples).toBe(305);
    expect(res.captions.readings).toHaveLength(300);
    expect(res.captions.readingsOmitted).toBe(5);
  }, 60_000);

  it("a capture with the captions off that reports back adds no such note", async () => {
    const { res } = await check(
      { captions: { layers: ["Captions"] } },
      fakeAe(30, flatPlace, { structure: ONE_CAPTION }),
    );
    expect(res.notes.some((n: string) => /not confirmed/.test(n))).toBe(false);
  });

  it("in read-only mode the captions cannot be hidden: not measured, no findings, nothing switched off", async () => {
    process.env.AE_MCP_READONLY = "1";
    const calls: EvalRequest[] = [];
    const { res, isError } = await check(
      { captions: { layers: ["Captions"] } },
      fakeAe(6, flatPlace, { structure: ONE_CAPTION, hidden: underType(CAPTION_BOX), calls }),
    );
    expect(isError).toBe(false);
    expect(res.captions).toEqual({
      checked: false,
      reason:
        "read-only: captions cannot be hidden, and what lies under them cannot be projected (it adds a temporary null)",
    });
    expect(res.captions.findings).toBeUndefined();
    expect(hideOf(calls).every((h) => h === null)).toBe(true);
    // The structure read is not asked for captions, so it adds no null to project what lies under them.
    expect(calls.find((c) => c.label === "check_comp_structure")!.code).not.toMatch(
      /"captions":\[/,
    );
  }, 30_000);

  it("without `captions` the section says it was not asked for", async () => {
    const { res } = await check({}, fakeAe(10, flatPlace));
    expect(res.captions).toEqual({ checked: false, reason: "not asked for: no `captions` given" });
  });

  it("rejects captions that are not a list of layer names", async () => {
    const ae = fakeAe(10, flatPlace);
    for (const captions of [
      { layers: [] },
      { layers: [""] },
      { layers: "Captions" },
      ["Captions"],
      { layers: [3] },
    ]) {
      const { res, isError } = await check({ captions }, ae);
      expect(isError).toBe(true);
      expect(JSON.stringify(res)).toMatch(/INVALID_ARGS/);
      expect(JSON.stringify(res)).toMatch(/captions/);
    }
  });
});

// ---------------------------------------------------------------------------
// Type too small
// ---------------------------------------------------------------------------

/** The structure read's reading section: one item per rest marker with reads. */
const withReading = (items: unknown[]) => ({
  ...NO_STRUCTURE,
  reading: { items, removeErrors: [] },
});

const readItem = (o: Record<string, unknown>) => ({
  layer: "page",
  rest: "notes",
  place: "Main",
  via: null,
  at: 1.5,
  lineh: 44,
  scale: 1,
  ...o,
});

describe("ae_check_comp: type too small", () => {
  afterEach(() => {
    delete process.env.AE_MCP_READONLY;
  });

  it("a 44 px line seen at half size (22 px) is a finding and one at 40 px is not, against 26 at 1080 wide", async () => {
    const calls: EvalRequest[] = [];
    const structure = withReading([
      readItem({ lineHeightPx: 22 }),
      readItem({ layer: "sign", rest: "door", at: 3, lineHeightPx: 40 }),
    ]);
    const { res, isError } = await check({}, fakeAe(10, flatPlace, { structure, calls }));
    expect(isError).toBe(false);
    const reading = res.structure.reading;
    expect(reading.checked).toBe(true);
    expect(reading.lineHeightBelow).toBe(26);
    expect(reading.comp).toBe("Main");
    expect(res.thresholds.lineHeightBelow).toBe(26);
    expect(reading.items).toHaveLength(2);
    expect(reading.items[0]).toMatchObject({
      layer: "page",
      rest: "notes",
      at: { time: 1.5, frame: 45 },
      lineHeightPx: 22,
    });
    expect(reading.findings).toHaveLength(1);
    expect(reading.findings[0]).toMatchObject({ layer: "page", rest: "notes", lineHeightPx: 22 });
    expect(reading.findings[0].reading).toMatch(/22 px.*26/);
    // The structure script was asked to measure it.
    const s = calls.find((c) => c.label === "check_comp_structure")!;
    expect(s.code).toMatch(/"reading":true/);
  });

  it("a page too small under a caption in a frame the reading measured too is listed by both, with that frame and one figure", async () => {
    const rising = { ...PAGE_UNDER, layer: "rising page", lineHeightPx: 22 };
    const structure = {
      ...withCaptions([
        captionLayer("Captions", 3, [
          { from: 0, to: 29, text: "the line", at: [14], under: [rising] },
        ]),
      ]),
      reading: {
        items: [
          readItem({ layer: "rising page", rest: "far", at: (14 + 0.25) / 30, lineHeightPx: 22 }),
        ],
        removeErrors: [],
      },
    };
    const { res } = await check(
      { captions: { layers: ["Captions"] } },
      fakeAe(30, flatPlace, { structure, hidden: underType(CAPTION_BOX) }),
    );
    expect(res.captions.tooSmall).toEqual([
      {
        layer: "rising page",
        via: null,
        lineHeightPx: 22,
        at: { frame: 14, time: 0.466667 },
        samples: 1,
      },
    ]);
    const finding = res.structure.reading.findings[0];
    expect(finding).toMatchObject({ layer: "rising page", rest: "far", lineHeightPx: 22 });
    expect(finding.at.frame).toBe(res.captions.tooSmall[0].at.frame);
  });

  it("a 1920-wide comp uses a floor of 46", async () => {
    const structure = withReading([
      readItem({ lineHeightPx: 44 }),
      readItem({ rest: "b", lineHeightPx: 47 }),
    ]);
    const { res } = await check({}, fakeAe(6, flatPlace, { structure, width: 1920 }));
    expect(res.structure.reading.lineHeightBelow).toBe(46);
    expect(res.thresholds.lineHeightBelow).toBe(46);
    expect(res.structure.reading.findings.map((f: any) => f.lineHeightPx)).toEqual([44]);
  });

  it("an explicit lineHeightBelow is used as given, unscaled, and a bad one is refused", async () => {
    const structure = withReading([readItem({ lineHeightPx: 44 })]);
    const { res } = await check(
      { thresholds: { lineHeightBelow: 30 } },
      fakeAe(6, flatPlace, { structure, width: 1920 }),
    );
    expect(res.structure.reading.lineHeightBelow).toBe(30);
    expect(res.structure.reading.findings).toEqual([]);
    const bad = await check({ thresholds: { lineHeightBelow: -1 } }, fakeAe(6, flatPlace));
    expect(bad.isError).toBe(true);
    expect(JSON.stringify(bad.res)).toMatch(/lineHeightBelow/);
  });

  it("a place nested in the checked comp reports the number the script scaled and names the checked comp", async () => {
    const structure = withReading([
      readItem({ place: "Place", via: "Place", at: 2.5, scale: 0.5, lineHeightPx: 22 }),
    ]);
    const { res } = await check({}, fakeAe(6, flatPlace, { structure }));
    const reading = res.structure.reading;
    expect(reading.comp).toBe("Main");
    expect(reading.items[0]).toMatchObject({
      lineHeightPx: 22,
      place: "Place",
      via: "Place",
      scale: 0.5,
    });
    expect(reading.findings).toHaveLength(1);
    expect(reading.findings[0].reading).toMatch(/"Place"/);
  });

  it("an item the script could not measure is listed with its reason and the others are still measured", async () => {
    const structure = withReading([
      readItem({
        layer: "gone",
        lineh: undefined,
        scale: undefined,
        error: 'no layer named "gone" in comp Main',
      }),
      readItem({ lineHeightPx: 20 }),
    ]);
    const { res } = await check({}, fakeAe(6, flatPlace, { structure }));
    const reading = res.structure.reading;
    expect(reading.checked).toBe(true);
    expect(reading.items[0]).toMatchObject({
      layer: "gone",
      reason: 'no layer named "gone" in comp Main',
    });
    expect(reading.items[0].lineHeightPx).toBeUndefined();
    expect(reading.findings).toHaveLength(1);
    expect(reading.findings[0].layer).toBe("page");
  });

  it("no rest markers with reads: not measured, and says so", async () => {
    const { res } = await check({}, fakeAe(6, flatPlace, { structure: withReading([]) }));
    expect(res.structure.reading).toEqual({ checked: false, reason: "no rest markers with reads" });
  });

  it("a measuring null left behind is reported in a note", async () => {
    const structure = {
      ...NO_STRUCTURE,
      reading: { items: [readItem({ lineHeightPx: 40 })], removeErrors: ["Main: layer locked"] },
    };
    const { res } = await check({}, fakeAe(6, flatPlace, { structure }));
    expect(res.structure.reading.checked).toBe(true);
    // Once, in the report's notes; not again in the section.
    expect(
      res.notes.filter((n: string) => /__mcp_reading__.*Main: layer locked/.test(n)),
    ).toHaveLength(1);
    expect(res.structure.reading.notes).toBeUndefined();
  });

  it("findings past the list's cap say how many were left out", async () => {
    const items = Array.from({ length: 23 }, (_, i) =>
      readItem({ rest: `r${i}`, lineHeightPx: 20 }),
    );
    const { res } = await check({}, fakeAe(6, flatPlace, { structure: withReading(items) }));
    expect(res.structure.reading.findings).toHaveLength(20);
    expect(res.structure.reading.findingsOmitted).toBe(3);
    expect(res.structure.reading.omitted).toBe(3);
  });

  it("a measuring null left behind is noted on the missing-footage and ICC-managed paths too", async () => {
    const structure = {
      ...NO_STRUCTURE,
      reading: { items: [readItem({ lineHeightPx: 40 })], removeErrors: ["Main: layer locked"] },
    };
    const missing = await check(
      {},
      fakeAe(6, flatPlace, {
        structure,
        plan: { missingFootage: [{ id: 9, name: "gone.png", path: "/no/gone.png" }] },
      }),
    );
    expect(missing.res.picture.checked).toBe(false);
    expect(
      missing.res.notes.some((n: string) => /__mcp_reading__.*Main: layer locked/.test(n)),
    ).toBe(true);
    const icc = await check(
      {},
      fakeAe(6, flatPlace, {
        structure,
        plan: { workingSpace: "sRGB IEC61966-2.1", colorManagementSystem: 0 },
      }),
    );
    expect(icc.res.picture.checked).toBe(false);
    expect(icc.res.notes.some((n: string) => /__mcp_reading__.*Main: layer locked/.test(n))).toBe(
      true,
    );
  });

  it("in read-only mode the measure is not run: it would add a temporary null", async () => {
    process.env.AE_MCP_READONLY = "1";
    const calls: EvalRequest[] = [];
    const structure = withReading([readItem({ lineHeightPx: 22 })]);
    const { res, isError } = await check({}, fakeAe(6, flatPlace, { structure, calls }));
    expect(isError).toBe(false);
    expect(res.structure.reading.checked).toBe(false);
    expect(res.structure.reading.reason).toMatch(/read-only.*temporary null/);
    expect(res.structure.reading.findings).toBeUndefined();
    const s = calls.find((c) => c.label === "check_comp_structure")!;
    expect(s.code).not.toMatch(/"reading":true/);
  }, 30_000);
});

// ---------------------------------------------------------------------------
// The caption parts of the scripts, against mock comps
// ---------------------------------------------------------------------------

const AE_HELPERS = {
  safeGet: (fn: () => unknown, fallback: unknown) => {
    try {
      return fn();
    } catch {
      return fallback;
    }
  },
  errText: (e: unknown) => (e instanceof Error ? e.message : String(e)),
  valueToJson: (v: unknown) => v,
};

describe("capture script: caption layers switched off", () => {
  function run(code: string, comp: Record<string, any>, ensureParentDir: (p: string) => unknown) {
    const AE = { ...AE_HELPERS, findCompByNameOrId: () => comp, ensureParentDir };
    const app = { project: { workingSpace: "None", bitsPerChannel: 8, file: null } };
    return new Function("app", "AE", code)(app, AE) as Record<string, any>;
  }
  function mockComp() {
    const layers = [
      { index: 1, name: "Place", enabled: true, locked: false },
      { index: 2, name: "Captions", enabled: true, locked: true },
      { index: 3, name: "Words", enabled: true, locked: false },
    ];
    const seen: boolean[][] = [];
    const comp: Record<string, any> = {
      name: "Main",
      frameDuration: 1 / 30,
      bgColor: [0, 0, 0],
      resolutionFactor: [1, 1],
      numLayers: layers.length,
      layer: (i: number) => layers[i - 1],
      saveFrameToPng: () => seen.push(layers.map((l) => l.enabled)),
    };
    return { comp, layers, seen };
  }
  const HIDE = [
    { index: 2, name: "Captions" },
    { index: 3, name: "Words" },
  ];

  it("captures with the caption layers off and puts every switch back", () => {
    const { comp, layers, seen } = mockComp();
    const out = run(
      captureJsx("Main", [0, 1], ["/a/0.png", "/a/1.png"], 4, false, HIDE),
      comp,
      (p) => ({ fsName: p }),
    );
    expect(out.ok).toBe(true);
    expect(seen).toEqual([
      [true, false, false],
      [true, false, false],
    ]);
    expect(layers.map((l) => [l.enabled, l.locked])).toEqual([
      [true, false],
      [true, true],
      [true, false],
    ]);
    expect(out.hidden).toMatchObject({ set: true, restored: true });
    expect(comp.resolutionFactor).toEqual([1, 1]);
  });

  it("puts the caption layers back on when the capture throws part way", () => {
    const { comp, layers, seen } = mockComp();
    let n = 0;
    const out = run(
      captureJsx("Main", [0, 1, 2], ["/a/0.png", "/a/1.png", "/a/2.png"], 4, false, HIDE),
      comp,
      (p) => {
        if (++n === 2) throw new Error("disk full");
        return { fsName: p };
      },
    );
    expect(out.ok).toBe(false);
    expect(out.error).toMatch(/disk full/);
    expect(seen).toEqual([[true, false, false]]);
    expect(layers.map((l) => [l.enabled, l.locked])).toEqual([
      [true, false],
      [true, true],
      [true, false],
    ]);
    expect(out.hidden).toMatchObject({ set: true, restored: true });
    expect(comp.resolutionFactor).toEqual([1, 1]);
  });

  it("reports a switch it could not put back, names the layer and the error, and still puts the others back", () => {
    const { comp, layers, seen } = mockComp();
    // "Words" can be switched off, but switching it back on throws.
    let wordsOn = true;
    Object.defineProperty(layers[2], "enabled", {
      get: () => wordsOn,
      set: (v: boolean) => {
        if (v) throw new Error("the layer is locked by another script");
        wordsOn = v;
      },
    });
    const out = run(captureJsx("Main", [0], ["/a/0.png"], 4, false, HIDE), comp, (p) => ({
      fsName: p,
    }));
    expect(out.ok).toBe(true);
    expect(seen).toEqual([[true, false, false]]);
    expect(out.hidden).toMatchObject({ set: true, restored: false });
    expect(out.hidden.restoreError).toMatch(/^3 Words: the layer is locked by another script$/);
    // The caption layer went back on and locked as it was.
    expect([layers[1].enabled, layers[1].locked]).toEqual([true, true]);
  });

  it("changes nothing when a layer is no longer the caption it was read as", () => {
    const { comp, layers, seen } = mockComp();
    const out = run(
      captureJsx("Main", [0], ["/a/0.png"], 4, false, [{ index: 1, name: "Captions" }]),
      comp,
      (p) => ({ fsName: p }),
    );
    expect(out.ok).toBe(false);
    expect(out.error).toMatch(/Captions/);
    expect(seen).toEqual([]);
    expect(layers.every((l) => l.enabled)).toBe(true);
    expect(comp.resolutionFactor).toEqual([1, 1]);
  });

  it("touches no layer without a hide list", () => {
    const { comp, seen } = mockComp();
    const out = run(captureJsx("Main", [0], ["/a/0.png"], 4, false), comp, (p) => ({ fsName: p }));
    expect(out.ok).toBe(true);
    expect(out.hidden).toBeNull();
    expect(seen).toEqual([[true, true, true]]);
  });
});

describe("structure script: caption stretches and boxes", () => {
  class TextLayer {}
  class ShapeLayer {}
  class AVLayer {}
  class CompItem {}
  class FootageItem {}
  const PropertyType = { PROPERTY: 6212, INDEXED_GROUP: 6213, NAMED_GROUP: 6214 };

  function run(code: string, comp: Record<string, any>) {
    const AE = { ...AE_HELPERS, findCompByNameOrId: () => comp };
    const app = {
      fonts: { missingOrSubstitutedFonts: [] },
      project: { numItems: 0, item: () => null },
    };
    return new Function(
      "app",
      "AE",
      "TextLayer",
      "ShapeLayer",
      "AVLayer",
      "CompItem",
      "FootageItem",
      "PropertyType",
      code,
    )(app, AE, TextLayer, ShapeLayer, AVLayer, CompItem, FootageItem, PropertyType) as Record<
      string,
      any
    >;
  }

  /** A text layer whose text and opacity follow time; its box sits at comp y 1500 to 1620, or none when `rect` says so. */
  function textLayer(
    index: number,
    name: string,
    o: {
      inPoint: number;
      outPoint: number;
      text: (t: number) => string;
      opacity?: (t: number) => number;
      rect?: boolean;
    },
  ) {
    const opacity = {
      matchName: "ADBE Opacity",
      valueAtTime: (t: number) => (o.opacity ? o.opacity(t) : 100),
    };
    const transform = {
      matchName: "ADBE Transform Group",
      property: (n: string) => (n === "ADBE Opacity" ? opacity : undefined),
    };
    const doc = { valueAtTime: (t: number) => ({ text: o.text(t) }) };
    const textProps = { property: (n: string) => (n === "ADBE Text Document" ? doc : undefined) };
    return Object.assign(new TextLayer(), {
      index,
      name,
      enabled: true,
      inPoint: o.inPoint,
      outPoint: o.outPoint,
      numProperties: 0,
      property: (n: string) =>
        n === "ADBE Transform Group"
          ? transform
          : n === "ADBE Text Properties"
            ? textProps
            : undefined,
      sourceRectAtTime: () =>
        o.rect === false
          ? { left: 0, top: 0, width: 0, height: 0 }
          : { left: 0, top: -60, width: 800, height: 120 },
      sourcePointToComp: (p: number[]) => [p[0] + 140, p[1] + 1560],
    });
  }

  const OPTS = {
    from: 0,
    to: 2,
    step: 0.1,
    margins: [0, 0, 0, 0] as [number, number, number, number],
    boundsOf: "text" as const,
    maxSamples: 400,
    maxItems: 20,
    maxProperties: 50000,
    idleSeconds: 0,
    timeDriven: IDLE_TIME_DRIVEN.source,
  };

  function mockComp() {
    const comp: Record<string, any> = {
      name: "Main",
      id: 1,
      width: 1080,
      height: 1920,
      frameDuration: 1 / 30,
      time: 0.5,
    };
    const cap = textLayer(1, "Captions", {
      inPoint: 0,
      outPoint: 2,
      // "one" to 1 s, "two" after; gone (opacity 0) from frame 50.
      text: (t) => (t < 1 ? "one" : "two"),
      opacity: (t) => (t >= 50 / 30 ? 0 : 100),
    });
    const flash = textLayer(2, "Flash", { inPoint: 0.5, outPoint: 0.6, text: () => "hey" });
    const empty = textLayer(3, "Empty", {
      inPoint: 0,
      outPoint: 0.5,
      text: () => "",
      rect: false,
    });
    comp.numLayers = 3;
    comp.layer = (i: number) => [cap, flash, empty][i - 1];
    return comp;
  }

  it("reads one stretch per text, clipped to opacity above 0, sampled two frames in, the middle and two frames before it goes", () => {
    const comp = mockComp();
    const out = run(structureJsx("Main", { ...OPTS, captions: ["Captions"] }), comp);
    expect(out.ok).toBe(true);
    const [layer] = out.captions.layers;
    expect(layer).toMatchObject({ name: "Captions", index: 1 });
    expect(layer.stretches.map((s: any) => [s.from, s.to, s.text])).toEqual([
      [0, 29, "one"],
      [30, 49, "two"],
    ]);
    expect(layer.stretches[0].samples.map((s: any) => s.frame)).toEqual([2, 14, 27]);
    expect(layer.stretches[1].samples.map((s: any) => s.frame)).toEqual([32, 39, 47]);
    expect(layer.stretches[0].samples[0].box).toEqual({ x0: 140, y0: 1500, x1: 940, y1: 1620 });
    expect(comp.time).toBe(0.5);
  });

  it("samples a stretch shorter than five frames once, at its middle", () => {
    const out = run(structureJsx("Main", { ...OPTS, captions: ["Flash"] }), mockComp());
    const [layer] = out.captions.layers;
    // In 0.5 s to 0.6 s: frames 15 to 17 (their capture times 15.25 / 30 ... are inside it).
    expect(layer.stretches.map((s: any) => [s.from, s.to])).toEqual([[15, 17]]);
    expect(layer.stretches[0].samples.map((s: any) => s.frame)).toEqual([16]);
  });

  it("names a layer it cannot find and a sample with no readable bounds, and reads the rest", () => {
    const out = run(
      structureJsx("Main", { ...OPTS, captions: ["Gone", "Empty", "Flash"] }),
      mockComp(),
    );
    const [gone, empty, flash] = out.captions.layers;
    expect(gone).toEqual({ name: "Gone", error: 'no layer named "Gone" in comp Main' });
    expect(empty.stretches[0].samples.every((s: any) => /no readable bounds/.test(s.error))).toBe(
      true,
    );
    expect(flash.stretches[0].samples[0].box).toBeDefined();
  });

  it("reads no captions when none are asked for", () => {
    const out = run(structureJsx("Main", OPTS), mockComp());
    expect(out.captions).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// The reading part of the structure script, against mock comps
// ---------------------------------------------------------------------------

describe("structure script: the page read at each rest", () => {
  class TextLayer {}
  class ShapeLayer {}
  class AVLayer {}
  class CompItem {}
  class FootageItem {}
  const PropertyType = { PROPERTY: 6212, INDEXED_GROUP: 6213, NAMED_GROUP: 6214 };

  /** The project's root folder and the Solids folder addNull files its solid in (made on first use). */
  function mockProject() {
    const root: Record<string, any> = { numItems: 4 };
    const solids: Record<string, any> = { numItems: 0, inRoot: false };
    solids.remove = () => {
      root.numItems--;
      solids.inRoot = false;
    };
    return { root, solids };
  }
  type Proj = ReturnType<typeof mockProject>;

  function run(code: string, comp: Record<string, any>, proj: Proj) {
    const AE = { ...AE_HELPERS, findCompByNameOrId: () => comp };
    const app = {
      fonts: { missingOrSubstitutedFonts: [] },
      project: { numItems: 0, item: () => null, rootFolder: proj.root },
    };
    return new Function(
      "app",
      "AE",
      "TextLayer",
      "ShapeLayer",
      "AVLayer",
      "CompItem",
      "FootageItem",
      "PropertyType",
      code,
    )(app, AE, TextLayer, ShapeLayer, AVLayer, CompItem, FootageItem, PropertyType) as Record<
      string,
      any
    >;
  }

  const OPTS = {
    from: 0,
    to: 10,
    step: 0.1,
    margins: [0, 0, 0, 0] as [number, number, number, number],
    boundsOf: "text" as const,
    maxSamples: 400,
    maxItems: 20,
    maxProperties: 50000,
    idleSeconds: 0,
    timeDriven: IDLE_TIME_DRIVEN.source,
    reading: true,
  };

  /** A comp whose layers keep live indexes, with layers.addNull as After Effects files it. */
  function mockComp(name: string, proj: Proj, o: { throwOnRead?: boolean } = {}) {
    const list: Record<string, any>[] = [];
    const reads: Array<{ t: number; pt: number[]; expression: string }> = [];
    const sizes: Array<{ t: number; size: number[] }> = [];
    const comp: Record<string, any> = Object.assign(new CompItem(), {
      name,
      id: name.length,
      width: 1080,
      height: 1920,
      frameDuration: 1 / 30,
      duration: 10,
      time: 0,
      reads,
      sizes,
    });
    Object.defineProperty(comp, "numLayers", { get: () => list.length });
    comp.layer = (i: number) => list[i - 1];
    const live = (L: Record<string, any>) => {
      Object.defineProperty(L, "index", { get: () => list.indexOf(L) + 1 });
      return L;
    };
    comp.add = (L: Record<string, any>) => {
      list.push(live(L));
      return L;
    };
    comp.layers = {
      addNull: () => {
        if (!proj.solids.inRoot) {
          proj.solids.inRoot = true;
          proj.root.numItems++;
        }
        proj.solids.numItems++;
        const source = {
          parentFolder: proj.solids,
          remove: () => {
            proj.solids.numItems--;
          },
        };
        const pos: Record<string, any> = {
          expression: "",
          expressionError: "",
          valueAtTime(t: number) {
            if (o.throwOnRead) throw new Error("the expression engine stopped");
            // The shared expression: what shows of layer i (its source rect cut to its grow or rise
            // mask's bounds, which a mock layer gives as maskBoundsAt), then a point of it or its size.
            const h =
              /^var L = thisComp\.layer\((\d+)\); var r = L\.sourceRectAtTime\(time, false\);/.exec(
                pos.expression,
              )!;
            const L = comp.layer(Number(h[1]));
            const r = L.sourceRectAtTime(t);
            let sh = { left: r.left, top: r.top, width: r.width, height: r.height };
            const mb = L.maskBoundsAt ? L.maskBoundsAt(t) : null;
            if (mb) {
              const x0 = Math.max(sh.left, mb[0]);
              const y0 = Math.max(sh.top, mb[1]);
              const x1 = Math.min(sh.left + sh.width, mb[2]);
              const y1 = Math.min(sh.top + sh.height, mb[3]);
              sh = { left: x0, top: y0, width: Math.max(0, x1 - x0), height: Math.max(0, y1 - y0) };
            }
            if (/\[s\.width, s\.height, 0\]$/.test(pos.expression)) {
              sizes.push({ t, size: [sh.width, sh.height] });
              return [sh.width, sh.height, 0];
            }
            const u =
              /var q = \[s\.left \+ ([-\d.e]+) \* s\.width, s\.top \+ ([-\d.e]+) \* s\.height \+ ([-\d.e]+), 0\];/.exec(
                pos.expression,
              )!;
            const pt = [
              sh.left + Number(u[1]) * sh.width,
              sh.top + Number(u[2]) * sh.height + Number(u[3]),
            ];
            const d = /activeCamera/.test(pos.expression) && L.depthAt ? L.depthAt(pt, t) : 1;
            reads.push({ t, pt, expression: pos.expression });
            return [...L.toCompAt(pt, t), d];
          },
        };
        const tr = { property: (n: string) => (n === "ADBE Position" ? pos : undefined) };
        const N: Record<string, any> = live({
          name: "Null 1",
          enabled: true,
          nullLayer: true,
          inPoint: 0,
          outPoint: 10,
          numProperties: 0,
          source,
          property: (n: string) => (n === "ADBE Transform Group" ? tr : undefined),
          remove: () => list.splice(list.indexOf(N), 1),
        });
        list.unshift(N);
        return N;
      },
    };
    return comp;
  }

  /** The flight's camera with rest markers: [comment, time, duration]. */
  function camera(rests: Array<[string, number, number]>) {
    const markers = {
      numKeys: rests.length,
      keyValue: (k: number) => ({ comment: rests[k - 1][0], duration: rests[k - 1][2] }),
      keyTime: (k: number) => rests[k - 1][1],
    };
    return {
      name: "P camera",
      enabled: true,
      inPoint: 0,
      outPoint: 10,
      numProperties: 0,
      property: (n: string) => (n === "ADBE Marker" ? markers : undefined),
    };
  }

  /** A standing page 600 x 800 whose source maps to the comp at `seen` times its size, its middle at the comp's. */
  function page(name: string, comment: string, seen: number) {
    return Object.assign(new AVLayer(), {
      name,
      comment,
      enabled: true,
      inPoint: 0,
      outPoint: 10,
      numProperties: 0,
      source: { width: 600, height: 800 },
      property: () => undefined,
      sourceRectAtTime: () => ({ left: 0, top: 0, width: 600, height: 800 }),
      toCompAt: (pt: number[]) => [540 + (pt[0] - 300) * seen, 960 + (pt[1] - 400) * seen],
    });
  }

  /** A 2D transform: anchor, position, scale (percent, both axes), rotation 0, opacity 100. */
  function transform2D(anchor: number[], position: number[], scale: number) {
    const v = (x: unknown) => ({ valueAtTime: () => x });
    const props: Record<string, unknown> = {
      "ADBE Anchor Point": v(anchor),
      "ADBE Position": v(position),
      "ADBE Scale": v([scale, scale, 100]),
      "ADBE Rotate Z": v(0),
      "ADBE Opacity": v(100),
    };
    return { property: (n: string) => props[n] };
  }

  /**
   * A layer in `outer` that shows `inner`, at `scale` percent round the comp's middle, starting at `start` s; with
   * `parent`, parented to it; `threeD` and `collapse` set those switches.
   */
  function nest(
    outer: Record<string, any>,
    inner: Record<string, any>,
    scale: number,
    start = 0,
    o: {
      enabled?: boolean;
      inPoint?: number;
      outPoint?: number;
      parent?: Record<string, any>;
      threeD?: boolean;
      collapse?: boolean;
      anchor?: number[];
      position?: number[];
    } = {},
  ) {
    const tr = transform2D(o.anchor ?? [540, 960], o.position ?? [540, 960], scale);
    return outer.add(
      Object.assign(new AVLayer(), {
        name: inner.name,
        enabled: o.enabled ?? true,
        inPoint: o.inPoint ?? 0,
        outPoint: o.outPoint ?? 10,
        startTime: start,
        stretch: 100,
        numProperties: 0,
        source: inner,
        parent: o.parent ?? null,
        threeDLayer: o.threeD === true,
        collapseTransformation: o.collapse === true,
        property: (n: string) => (n === "ADBE Transform Group" ? tr : undefined),
      }),
    );
  }

  /** A null in `outer` at `scale` percent, its anchor at (0, 0) and its position `position`: a parent for a nesting layer. */
  function scaledNull(outer: Record<string, any>, scale: number, position: number[]) {
    const tr = transform2D([0, 0], position, scale);
    return outer.add({
      name: "scale null",
      enabled: true,
      nullLayer: true,
      inPoint: 0,
      outPoint: 10,
      numProperties: 0,
      parent: null,
      threeDLayer: false,
      property: (n: string) => (n === "ADBE Transform Group" ? tr : undefined),
    });
  }

  it("projects two points lineh apart down the page's middle at the rest's middle, and leaves the comp and project as found", () => {
    const proj = mockProject();
    const comp = mockComp("Main", proj);
    comp.add(
      camera([
        ["rest wide", 0, 1],
        ["rest notes reads=the notes page", 1, 1],
        ["rest pass reads=the notes page", 2.5, 1 / 60],
      ]),
    );
    comp.add(page("the notes page", "place=stand srcw=600 lineh=44", 0.5));
    const out = run(structureJsx("Main", OPTS), comp, proj);
    expect(out.ok).toBe(true);
    expect(out.reading.items).toEqual([
      {
        layer: "the notes page",
        rest: "notes",
        place: "Main",
        via: null,
        at: 1.508333,
        lineh: 44,
        scale: 1,
        lineHeightPx: 22,
      },
    ]);
    expect(out.reading.removeErrors).toEqual([]);
    // Two reads, at the rest's middle, 44 source pixels apart down the middle column; the page's index after the null was added.
    // Read in the frame that holds the rest's middle (frame 45), a quarter of a frame in, as the caption measure reads.
    expect(comp.reads.map((r: any) => [Math.round(r.t * 1e6) / 1e6, r.pt])).toEqual([
      [1.508333, [300, 378]],
      [1.508333, [300, 422]],
    ]);
    expect(comp.reads[0].expression).toMatch(/^var L = thisComp\.layer\(3\)/);
    expect(comp.sizes.map((r: any) => r.size)).toEqual([[600, 800]]);
    expect(comp.numLayers).toBe(2);
    expect(comp.layer(1).name).toBe("P camera");
    expect(proj.root.numItems).toBe(4);
    expect(proj.solids.numItems).toBe(0);
  });

  it("removes the null when the measurement throws, lists the item with the reason, and still measures the next", () => {
    const proj = mockProject();
    const comp = mockComp("Main", proj, { throwOnRead: true });
    comp.add(camera([["rest notes reads=page", 1, 1]]));
    comp.add(page("page", "place=stand srcw=600 lineh=44", 0.5));
    const place = mockComp("Place", proj);
    place.add(camera([["rest b reads=page", 0, 2]]));
    place.add(page("page", "place=stand srcw=600 lineh=40", 1));
    nest(comp, place, 100);
    const out = run(structureJsx("Main", OPTS), comp, proj);
    expect(out.ok).toBe(true);
    expect(out.reading.items[0]).toMatchObject({ layer: "page", rest: "notes" });
    expect(out.reading.items[0].error).toMatch(/could not be projected.*expression engine stopped/);
    expect(out.reading.items[0].lineHeightPx).toBeUndefined();
    expect(out.reading.items[1]).toMatchObject({ place: "Place", lineHeightPx: 40 });
    expect(comp.numLayers).toBe(3);
    expect(place.numLayers).toBe(2);
    expect(proj.root.numItems).toBe(4);
    expect(proj.solids.numItems).toBe(0);
  });

  it("a place nested at 50% in the checked comp reports the halved number at the checked comp's time", () => {
    const proj = mockProject();
    const comp = mockComp("Reel", proj);
    const place = mockComp("Place", proj);
    place.add(camera([["rest notes reads=page", 2, 1]]));
    place.add(page("page", "place=stand srcw=600 lineh=44", 1));
    nest(comp, place, 50, 1);
    const out = run(structureJsx("Reel", OPTS), comp, proj);
    expect(out.reading.items).toEqual([
      {
        layer: "page",
        rest: "notes",
        place: "Place",
        via: "Place",
        at: 3.508333,
        lineh: 44,
        scale: 0.5,
        lineHeightPx: 22,
      },
    ]);
    expect(place.reads[0].t).toBeCloseTo(2.508333, 5);
  });

  it("a place nested two levels down is listed, not measured", () => {
    const proj = mockProject();
    const comp = mockComp("Reel", proj);
    const mid = mockComp("Section", proj);
    const place = mockComp("Place", proj);
    place.add(camera([["rest notes reads=page", 2, 1]]));
    place.add(page("page", "place=stand srcw=600 lineh=44", 1));
    nest(mid, place, 100);
    nest(comp, mid, 100);
    const out = run(structureJsx("Reel", OPTS), comp, proj);
    expect(out.reading.items).toHaveLength(1);
    expect(out.reading.items[0]).toMatchObject({ layer: "page", rest: "notes", place: "Place" });
    expect(out.reading.items[0].error).toMatch(/two levels down/);
    expect(place.reads).toEqual([]);
  });

  it("names a reads layer it cannot find and one with no lineh word, and measures the rest", () => {
    const proj = mockProject();
    const comp = mockComp("Main", proj);
    comp.add(
      camera([
        ["rest a reads=gone", 0, 1],
        ["rest b reads=plain", 1, 1],
        ["rest c reads=page", 2, 1],
      ]),
    );
    comp.add(page("plain", "place=stand srcw=600", 1));
    comp.add(page("page", "place=stand srcw=600 lineh=30", 1));
    const out = run(structureJsx("Main", OPTS), comp, proj);
    const [gone, plain, ok] = out.reading.items;
    expect(gone.error).toBe('no layer named "gone" in comp Main');
    expect(plain.error).toMatch(/no lineh= word/);
    expect(ok.lineHeightPx).toBe(30);
    expect(comp.numLayers).toBe(3);
  });

  it("with no camera markers that name a page the reading is empty", () => {
    const proj = mockProject();
    const comp = mockComp("Main", proj);
    comp.add(camera([["rest wide", 0, 1]]));
    const out = run(structureJsx("Main", OPTS), comp, proj);
    expect(out.reading).toEqual({ items: [], removeErrors: [] });
  });

  it("a marker whose time cannot be read is listed with the reason, the other rests are measured and the rest of the report survives", () => {
    const proj = mockProject();
    const comp = mockComp("Main", proj);
    const cam = comp.add(
      camera([
        ["rest a reads=page", 1, 1],
        ["rest b reads=page", 3, 1],
      ]),
    );
    const markers = cam.property("ADBE Marker");
    const keyTime = markers.keyTime;
    markers.keyTime = (k: number) => {
      if (k === 1) throw new Error("the marker is gone");
      return keyTime(k);
    };
    comp.add(page("page", "place=stand srcw=600 lineh=44", 1));
    const out = run(structureJsx("Main", OPTS), comp, proj);
    expect(out.ok).toBe(true);
    expect(out.expressions).toBeDefined();
    expect(out.reading.items).toHaveLength(2);
    expect(out.reading.items[0]).toMatchObject({
      layer: "page",
      rest: "a",
      place: "Main",
      at: null,
    });
    expect(out.reading.items[0].error).toMatch(/could not be read.*the marker is gone/);
    expect(out.reading.items[1]).toMatchObject({ rest: "b", at: 3.508333, lineHeightPx: 44 });
  });

  it("a throw while measuring one rest becomes that rest's reason; the next rest and the rest of the report survive", () => {
    const proj = mockProject();
    const comp = mockComp("Main", proj);
    comp.add(
      camera([
        ["rest a reads=page", 1, 1],
        ["rest b reads=page", 3, 1],
      ]),
    );
    comp.add(page("page", "place=stand srcw=600 lineh=44", 1));
    // The first look for the page's layer (in the measure, after the rests are read) throws once.
    const layer = comp.layer;
    let armed = false;
    let thrown = false;
    const markers = comp.layer(1).property("ADBE Marker");
    const keyValue = markers.keyValue;
    markers.keyValue = (k: number) => {
      if (!thrown) armed = true;
      return keyValue(k);
    };
    comp.layer = (i: number) => {
      if (armed && i === 2) {
        armed = false;
        thrown = true;
        throw new Error("the layer went away");
      }
      return layer(i);
    };
    const out = run(structureJsx("Main", OPTS), comp, proj);
    expect(out.ok).toBe(true);
    expect(out.expressions.compsWalked).toBe(1);
    expect(out.reading.items[0]).toMatchObject({
      layer: "page",
      rest: "a",
      place: "Main",
      via: null,
      at: 1.508333,
    });
    expect(out.reading.items[0].error).toMatch(/could not be measured.*the layer went away/);
    expect(out.reading.items[1]).toMatchObject({ rest: "b", lineHeightPx: 44 });
    expect(comp.numLayers).toBe(2);
  });

  it("a nested place whose layer is switched off, or not on at the rest, is listed with the reason and not measured", () => {
    const proj = mockProject();
    const comp = mockComp("Reel", proj);
    const off = mockComp("Off", proj);
    off.add(camera([["rest notes reads=page", 2, 1]]));
    off.add(page("page", "place=stand srcw=600 lineh=44", 1));
    nest(comp, off, 100, 0, { enabled: false });
    const late = mockComp("Late", proj);
    late.add(camera([["rest notes reads=page", 2, 1]]));
    late.add(page("page", "place=stand srcw=600 lineh=44", 1));
    nest(comp, late, 100, 1, { inPoint: 4, outPoint: 8 });
    const out = run(structureJsx("Reel", OPTS), comp, proj);
    expect(out.reading.items).toHaveLength(2);
    expect(out.reading.items[0]).toMatchObject({ place: "Off", via: "Off", at: 2.508333 });
    expect(out.reading.items[0].error).toMatch(/"Off" in Reel is switched off/);
    expect(out.reading.items[0].lineHeightPx).toBeUndefined();
    expect(out.reading.items[1]).toMatchObject({ place: "Late", via: "Late", at: 3.508333 });
    expect(out.reading.items[1].error).toMatch(
      /"Late" in Reel is not on at 3.508333 s \(it is on from 4 s to 8 s\)/,
    );
    expect(off.reads).toEqual([]);
    expect(late.reads).toEqual([]);
  });

  it("a nesting layer whose in point is reported after its out point (stretched backwards) is on between the two", () => {
    const proj = mockProject();
    const comp = mockComp("Reel", proj);
    const back = mockComp("Back", proj);
    back.add(camera([["rest notes reads=page", 2, 1]]));
    back.add(page("page", "place=stand srcw=600 lineh=44", 1));
    nest(comp, back, 100, 0, { inPoint: 8, outPoint: 0 });
    const out = run(structureJsx("Reel", OPTS), comp, proj);
    expect(out.reading.items).toHaveLength(1);
    expect(out.reading.items[0].error).toBeUndefined();
    expect(out.reading.items[0]).toMatchObject({
      place: "Back",
      via: "Back",
      at: 2.508333,
      lineHeightPx: 44,
    });
  });

  it("a nesting layer whose in or out point cannot be read says so plainly, with no NaN", () => {
    const proj = mockProject();
    const comp = mockComp("Reel", proj);
    const blind = mockComp("Blind", proj);
    blind.add(camera([["rest notes reads=page", 2, 1]]));
    blind.add(page("page", "place=stand srcw=600 lineh=44", 1));
    const NL = nest(comp, blind, 100, 0);
    Object.defineProperty(NL, "inPoint", {
      get() {
        throw new Error("the layer is busy");
      },
    });
    const out = run(structureJsx("Reel", OPTS), comp, proj);
    expect(out.reading.items).toHaveLength(1);
    expect(out.reading.items[0].error).toMatch(
      /"Blind" in Reel: its in or out point could not be read/,
    );
    expect(out.reading.items[0].error).not.toMatch(/NaN/);
    expect(blind.reads).toEqual([]);
  });

  it("samples the visible part of a nested rest whose nominal frame 1351 misses the cut at 1343", () => {
    const proj = mockProject();
    const comp = mockComp("Reel", proj);
    comp.duration = 48.3;
    const place = mockComp("Place", proj);
    place.add(camera([["rest far reads=page", 144 / 30, 74 / 30]]));
    place.add(page("page", "place=stand lineh=44", 1));
    nest(comp, place, 50, 39, { inPoint: 39, outPoint: 1343 / 30 });
    const out = run(structureJsx("Reel", { ...OPTS, to: 48.3 }), comp, proj);
    expect(out.reading.items[0]).toMatchObject({ at: 44.275, lineHeightPx: 22 });
    expect(place.reads.map((r: any) => Math.floor(r.t * 30))).toEqual([158, 158]);
  });

  it("clips a rest to the requested half-open range before selecting a frame", () => {
    const proj = mockProject();
    const comp = mockComp("Main", proj);
    comp.add(camera([["rest a reads=page", 2, 4]]));
    comp.add(page("page", "place=stand lineh=44", 1));
    const out = run(structureJsx("Main", { ...OPTS, from: 5, to: 5.8 }), comp, proj);
    expect(out.reading.items[0]).toMatchObject({ at: 5.408333, lineHeightPx: 44 });
  });

  it("a rest outside the checked range is listed with the reason and not measured", () => {
    const proj = mockProject();
    const comp = mockComp("Main", proj);
    comp.add(
      camera([
        ["rest a reads=page", 1, 1],
        ["rest b reads=page", 5, 1],
      ]),
    );
    comp.add(page("page", "place=stand srcw=600 lineh=44", 1));
    const out = run(structureJsx("Main", { ...OPTS, from: 0, to: 4 }), comp, proj);
    expect(out.reading.items[0]).toMatchObject({ rest: "a", lineHeightPx: 44 });
    expect(out.reading.items[1]).toMatchObject({ rest: "b", at: 5.508333 });
    expect(out.reading.items[1].error).toMatch(/outside the checked range \(0 s to 4 s\)/);
    expect(comp.reads.map((r: any) => Math.round(r.t * 1e6) / 1e6)).toEqual([1.508333, 1.508333]);
  });

  // --- what lies under a caption -------------------------------------------------

  /** The caption: a text layer whose box is comp x 340 to 740, y 1170 to 1230, all the time. */
  function captionText() {
    const opacity = { valueAtTime: () => 100 };
    const tr = { property: (n: string) => (n === "ADBE Opacity" ? opacity : undefined) };
    const doc = { valueAtTime: () => ({ text: "the line", fontSize: 50 }) };
    const tp = { property: (n: string) => (n === "ADBE Text Document" ? doc : undefined) };
    return Object.assign(new TextLayer(), {
      name: "Captions",
      enabled: true,
      inPoint: 0,
      outPoint: 10,
      numProperties: 0,
      property: (n: string) =>
        n === "ADBE Transform Group" ? tr : n === "ADBE Text Properties" ? tp : undefined,
      sourceRectAtTime: () => ({ left: 0, top: -30, width: 400, height: 60 }),
      sourcePointToComp: (pt: number[]) => [pt[0] + 340, pt[1] + 1200],
      toCompAt: (pt: number[]) => [pt[0] + 340, pt[1] + 1200],
    });
  }

  /** A readable thing whose source rect (w x h) maps to the comp at `seen` times its size, its top left at (x, y). */
  function thing(
    kind: "text" | "page",
    name: string,
    o: {
      x: number;
      y: number;
      w?: number;
      h?: number;
      seen?: number;
      comment?: string;
      fontSize?: number;
      threeD?: boolean;
      depth?: number;
      inPoint?: number;
      outPoint?: number;
    },
  ) {
    const w = o.w ?? 400;
    const h = o.h ?? 200;
    const seen = o.seen ?? 1;
    const opacity = { valueAtTime: () => 100 };
    const tr = { property: (n: string) => (n === "ADBE Opacity" ? opacity : undefined) };
    const doc = { valueAtTime: () => ({ text: "a line of notes", fontSize: o.fontSize ?? 40 }) };
    const tp = { property: (n: string) => (n === "ADBE Text Document" ? doc : undefined) };
    const L: Record<string, any> = Object.assign(
      kind === "text" ? new TextLayer() : new AVLayer(),
      {
        name,
        comment: o.comment ?? "",
        enabled: true,
        threeDLayer: o.threeD === true,
        inPoint: o.inPoint ?? 0,
        outPoint: o.outPoint ?? 10,
        numProperties: 0,
        source: kind === "page" ? { width: w, height: h } : undefined,
        property: (n: string) =>
          n === "ADBE Transform Group" ? tr : n === "ADBE Text Properties" ? tp : undefined,
        sourceRectAtTime: () => ({ left: 0, top: 0, width: w, height: h }),
        sourcePointToComp: (pt: number[]) => [o.x + pt[0] * seen, o.y + pt[1] * seen],
        toCompAt: (pt: number[]) => [o.x + pt[0] * seen, o.y + pt[1] * seen],
      },
    );
    if (o.depth !== undefined)
      L.depthAt = (pt: number[]) => (pt[0] === 0 && pt[1] === 0 ? o.depth : 100);
    return L;
  }

  const UNDER_OPTS = { ...OPTS, reading: undefined, captions: ["Captions"] };
  const samplesOf = (out: Record<string, any>) => out.captions.layers[0].stretches[0].samples;

  it("under a caption: a 2D text layer and a 3D lineh= page under it are listed with their overlap and line height; one beside it is not", () => {
    const proj = mockProject();
    const comp = mockComp("Main", proj);
    comp.add(captionText());
    comp.add(thing("text", "note", { x: 340, y: 1100, fontSize: 40 }));
    comp.add(
      thing("page", "page", {
        x: 240,
        y: 1150,
        w: 600,
        h: 800,
        threeD: true,
        comment: "place=stand lineh=44",
      }),
    );
    comp.add(thing("page", "far page", { x: 40, y: 200, comment: "lineh=44" }));
    const out = run(structureJsx("Main", UNDER_OPTS), comp, proj);
    expect(out.ok).toBe(true);
    const samples = samplesOf(out);
    expect(samples.map((x: any) => x.frame)).toEqual([2, 149, 297]);
    for (const x of samples) {
      expect(x.notChecked).toEqual([]);
      expect(x.under).toHaveLength(2);
      expect(x.under[0]).toMatchObject({
        layer: "note",
        via: null,
        kind: "text",
        overlap: 1,
        lineHeightPx: 40,
      });
      expect(x.under[1]).toMatchObject({
        layer: "page",
        via: null,
        kind: "page",
        overlap: 1,
        lineHeightPx: 44,
      });
    }
    // The 3D page's points were read with the camera depth; the 2D note's without.
    expect(comp.reads.some((r: any) => /activeCamera/.test(r.expression))).toBe(true);
    // The null went, and its solid, and the Solids folder made for it.
    expect(comp.numLayers).toBe(4);
    expect(proj.root.numItems).toBe(4);
    expect(proj.solids.numItems).toBe(0);
    expect(out.captions.removeErrors).toEqual([]);
  });

  it("under a caption: a page too small to read is listed with its line height, for the tool to drop", () => {
    const proj = mockProject();
    const comp = mockComp("Main", proj);
    comp.add(captionText());
    comp.add(
      thing("page", "tiny", { x: 380, y: 1160, w: 600, h: 800, seen: 0.2, comment: "lineh=44" }),
    );
    const out = run(structureJsx("Main", UNDER_OPTS), comp, proj);
    const u = samplesOf(out)[0].under;
    expect(u).toHaveLength(1);
    expect(u[0].layer).toBe("tiny");
    expect(u[0].lineHeightPx).toBeCloseTo(8.8, 1);
  });

  it("under a caption: a corner behind the camera leaves the thing not checked at that sample", () => {
    const proj = mockProject();
    const comp = mockComp("Main", proj);
    comp.add(captionText());
    comp.add(
      thing("page", "page", {
        x: 240,
        y: 1150,
        w: 600,
        h: 800,
        threeD: true,
        comment: "lineh=44",
        depth: -5,
      }),
    );
    const out = run(structureJsx("Main", UNDER_OPTS), comp, proj);
    const x = samplesOf(out)[0];
    expect(x.under).toEqual([]);
    expect(x.notChecked).toEqual([
      { layer: "page", via: null, reason: "a corner is behind the camera" },
    ]);
  });

  it("under a caption: a comp's text layers one level down are mapped through the nesting layer; a 3D nesting layer is not checked", () => {
    const proj = mockProject();
    const comp = mockComp("Reel", proj);
    comp.add(captionText());
    const inner = mockComp("Card", proj);
    inner.add(thing("text", "card text", { x: 0, y: 0, fontSize: 30 }));
    const flatNest = nest(comp, inner, 100, 0);
    // The nesting layer's own 2D transform puts the card's (0, 0) at comp (340, 1150).
    const pos = { valueAtTime: () => [340, 1150] };
    const anchor = { valueAtTime: () => [0, 0] };
    const scale = { valueAtTime: () => [100, 100, 100] };
    const rot = { valueAtTime: () => 0 };
    const op = { valueAtTime: () => 100 };
    const tr = {
      property: (n: string) =>
        ({
          "ADBE Position": pos,
          "ADBE Anchor Point": anchor,
          "ADBE Scale": scale,
          "ADBE Rotate Z": rot,
          "ADBE Opacity": op,
        })[n],
    };
    flatNest.property = (n: string) => (n === "ADBE Transform Group" ? tr : undefined);
    const inner3 = mockComp("Room", proj);
    inner3.add(thing("text", "sign", { x: 0, y: 0 }));
    const deepNest = nest(comp, inner3, 100, 0);
    deepNest.threeDLayer = true;
    deepNest.property = flatNest.property;
    const out = run(structureJsx("Reel", UNDER_OPTS), comp, proj);
    const x = samplesOf(out)[0];
    expect(x.under).toHaveLength(1);
    expect(x.under[0]).toMatchObject({
      layer: "card text",
      via: "Card",
      kind: "text",
      overlap: 1,
      lineHeightPx: 30,
    });
    expect(x.notChecked).toEqual([
      { layer: "sign", via: "Room", reason: 'its layer "Room" is 3D' },
    ]);
    expect(inner.numLayers).toBe(1);
    expect(proj.solids.numItems).toBe(0);
  });

  it("under a caption: a comp laid in 3 s late has its text read at the comp's own time (the checked comp's time less 3 s)", () => {
    const proj = mockProject();
    const comp = mockComp("Reel", proj);
    comp.add(captionText());
    const inner = mockComp("Place", proj);
    // On only from 1.5 to 2.5 s of its own time: 4.5 to 5.5 s in the checked comp; the middle sample (frame 149) is then.
    inner.add(
      thing("text", "late text", { x: 0, y: 0, fontSize: 30, inPoint: 1.5, outPoint: 2.5 }),
    );
    const NL = nest(comp, inner, 100, 3);
    const pos = { valueAtTime: () => [340, 1150] };
    const anchor = { valueAtTime: () => [0, 0] };
    const scale = { valueAtTime: () => [100, 100, 100] };
    const rot = { valueAtTime: () => 0 };
    const op = { valueAtTime: () => 100 };
    const tr = {
      property: (n: string) =>
        ({
          "ADBE Position": pos,
          "ADBE Anchor Point": anchor,
          "ADBE Scale": scale,
          "ADBE Rotate Z": rot,
          "ADBE Opacity": op,
        })[n],
    };
    NL.property = (n: string) => (n === "ADBE Transform Group" ? tr : undefined);
    const out = run(structureJsx("Reel", UNDER_OPTS), comp, proj);
    const samples = samplesOf(out);
    expect(samples.map((x: any) => x.frame)).toEqual([2, 149, 297]);
    expect(samples[0].under).toEqual([]);
    expect(samples[1].under).toHaveLength(1);
    expect(samples[1].under[0]).toMatchObject({
      layer: "late text",
      via: "Place",
      overlap: 1,
      lineHeightPx: 30,
    });
    expect(samples[2].under).toEqual([]);
    // Its points were read at its own time: the sample's capture time less 3 s.
    expect(inner.reads.length).toBeGreaterThan(0);
    expect(inner.reads.every((r: any) => Math.abs(r.t - (149.25 / 30 - 3)) < 1e-6)).toBe(true);
  });

  it("a page mid-rise under a caption: both measures read its line by one function, in the same frame, on what shows of it", () => {
    const proj = mockProject();
    const comp = mockComp("Main", proj);
    comp.add(captionText());
    // The flight rests on the page from 4.88 s for 0.2 s: its middle, 4.98 s, is in frame 149, the caption's middle sample.
    comp.add(camera([["rest far reads=rising page", 4.88, 0.2]]));
    // A page 600 x 800 seen in perspective: rows lower down are nearer, so a line there is taller on screen.
    // Half way through rising, its rise mask shows its top 400 rows.
    const f = (y: number) => 1000 + 0.25 * y + (y * y) / 1600;
    const pg = thing("page", "rising page", {
      x: 0,
      y: 0,
      w: 600,
      h: 800,
      comment: "place=stand lineh=44",
    });
    pg.toCompAt = (pt: number[]) => [540 + (pt[0] - 300) * 0.5, f(pt[1])];
    pg.maskBoundsAt = () => [0, 0, 600, 400];
    comp.add(pg);
    const out = run(structureJsx("Main", { ...OPTS, captions: ["Captions"] }), comp, proj);
    expect(out.ok).toBe(true);
    const sample = out.captions.layers[0].stretches[0].samples.find((x: any) => x.frame === 149);
    const under = sample.under.find((u: any) => u.layer === "rising page");
    // Its box ends where its shown rows end (row 400, at y 1200), not at its foot (row 800, at 1600).
    expect(under.box).toEqual({ x0: 390, y0: 1000, x1: 690, y1: 1200 });
    // Both read the line round the middle of what shows (row 200): 22 px; round the whole page's middle (row 400) it is 33.
    expect(under.lineHeightPx).toBe(22);
    expect(out.reading.items).toEqual([
      {
        layer: "rising page",
        rest: "far",
        place: "Main",
        via: null,
        at: 4.975,
        lineh: 44,
        scale: 1,
        lineHeightPx: 22,
      },
    ]);
    // Read at one time, a quarter of a frame into frame 149, by both.
    const times: number[] = comp.reads.map((r: any) => Math.round(r.t * 1e6) / 1e6);
    expect([...new Set(times)].sort((a, b) => a - b)).toEqual([0.075, 4.975, 9.908333]);
    // Risen whole, the same page's line is read round row 400 by both.
    pg.maskBoundsAt = undefined;
    const risen = run(structureJsx("Main", { ...OPTS, captions: ["Captions"] }), comp, proj);
    expect(risen.reading.items[0].lineHeightPx).toBe(33);
    const s2 = risen.captions.layers[0].stretches[0].samples.find((x: any) => x.frame === 149);
    expect(s2.under.find((u: any) => u.layer === "rising page").lineHeightPx).toBe(33);
  });

  it("a place nested by a layer parented to a 50% null: both measures map the line through the whole chain and give one figure", () => {
    const proj = mockProject();
    const comp = mockComp("Reel", proj);
    comp.add(captionText());
    const place = mockComp("Place", proj);
    place.add(camera([["rest far reads=page", 4.88, 0.2]]));
    // Its lines 44 source px; the nesting layer is at 100 %, its parent null at 50 % round the frame's middle.
    place.add(
      thing("page", "page", { x: 240, y: 1240, w: 600, h: 400, comment: "place=stand lineh=44" }),
    );
    const half = scaledNull(comp, 50, [540, 960]);
    nest(comp, place, 100, 0, { parent: half, position: [0, 0] });
    const out = run(structureJsx("Reel", { ...OPTS, captions: ["Captions"] }), comp, proj);
    expect(out.ok).toBe(true);
    const sample = out.captions.layers[0].stretches[0].samples.find((x: any) => x.frame === 149);
    const under = sample.under.find((u: any) => u.layer === "page");
    expect(under).toMatchObject({ via: "Place", overlap: 0.75, lineHeightPx: 22 });
    expect(under.box).toEqual({ x0: 390, y0: 1100, x1: 690, y1: 1300 });
    expect(out.reading.items).toEqual([
      {
        layer: "page",
        rest: "far",
        place: "Place",
        via: "Place",
        at: 4.975,
        lineh: 44,
        scale: 0.5,
        lineHeightPx: 22,
      },
    ]);
    expect(place.numLayers).toBe(2);
    expect(proj.solids.numItems).toBe(0);
  });

  it("a 3D nesting layer and a collapsed one: both measures list the place's page with the reason, and measure nothing", () => {
    for (const [o, why] of [
      [{ threeD: true }, "is 3D"],
      [{ collapse: true }, "collapses transformations"],
    ] as const) {
      const proj = mockProject();
      const comp = mockComp("Reel", proj);
      comp.add(captionText());
      const place = mockComp("Place", proj);
      place.add(camera([["rest far reads=page", 4.88, 0.2]]));
      place.add(
        thing("page", "page", { x: 240, y: 1100, w: 600, h: 400, comment: "place=stand lineh=44" }),
      );
      nest(comp, place, 100, 0, o);
      const out = run(structureJsx("Reel", { ...OPTS, captions: ["Captions"] }), comp, proj);
      const sample = out.captions.layers[0].stretches[0].samples.find((x: any) => x.frame === 149);
      expect(sample.under).toEqual([]);
      expect(sample.notChecked).toEqual([
        { layer: "page", via: "Place", reason: `its layer "Place" ${why}` },
      ]);
      expect(out.reading.items).toHaveLength(1);
      expect(out.reading.items[0].lineHeightPx).toBeUndefined();
      expect(out.reading.items[0].error).toMatch(new RegExp(`its layer "Place" in Reel ${why}`));
      expect(place.reads).toEqual([]);
    }
  });

  it("under a caption: a guide layer and a layer used as a track matte show nothing themselves and are not listed", () => {
    const proj = mockProject();
    const comp = mockComp("Main", proj);
    comp.add(captionText());
    comp.add(thing("text", "note", { x: 340, y: 1100, fontSize: 40 }));
    comp.add(
      Object.assign(thing("text", "guide note", { x: 340, y: 1100, fontSize: 40 }), {
        guideLayer: true,
      }),
    );
    comp.add(
      Object.assign(thing("text", "matte note", { x: 340, y: 1100, fontSize: 40 }), {
        isTrackMatte: true,
      }),
    );
    const out = run(structureJsx("Main", UNDER_OPTS), comp, proj);
    for (const x of samplesOf(out)) {
      expect(x.under.map((u: any) => u.layer)).toEqual(["note"]);
      expect(x.notChecked).toEqual([]);
    }
  });

  it("a page whose rise mask shows nothing yet lies under no caption and is not measured at its rest", () => {
    const proj = mockProject();
    const comp = mockComp("Main", proj);
    comp.add(captionText());
    comp.add(camera([["rest far reads=rising page", 4.88, 0.2]]));
    const pg = thing("page", "rising page", {
      x: 240,
      y: 1150,
      w: 600,
      h: 800,
      comment: "place=stand lineh=44",
    });
    pg.maskBoundsAt = () => [0, 0, 600, 0];
    comp.add(pg);
    const out = run(structureJsx("Main", { ...OPTS, captions: ["Captions"] }), comp, proj);
    for (const x of out.captions.layers[0].stretches[0].samples) {
      expect(x.under).toEqual([]);
      expect(x.notChecked).toEqual([]);
    }
    expect(out.reading.items[0].lineHeightPx).toBeUndefined();
    expect(out.reading.items[0].error).toMatch(/nothing of it shows/);
  });

  it("reads nothing when the measure is not asked for", () => {
    const proj = mockProject();
    const comp = mockComp("Main", proj);
    comp.add(camera([["rest notes reads=page", 1, 1]]));
    comp.add(page("page", "place=stand srcw=600 lineh=44", 1));
    const out = run(structureJsx("Main", { ...OPTS, reading: undefined }), comp, proj);
    expect(out.reading).toBeUndefined();
    expect(comp.numLayers).toBe(2);
  });
});
