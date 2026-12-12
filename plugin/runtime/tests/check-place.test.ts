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
import { busyness, shadowTint } from "../src/color/place-measures.js";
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
 * (default `paint`). `calls`: every request is recorded here.
 */
function fakeAe(
  frames: number,
  paint: Paint,
  opts: { structure?: Record<string, unknown>; hidden?: Paint; calls?: EvalRequest[] } = {},
): AeTransport {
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
          width: CW,
          height: CH,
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
        const w = Math.round(CW / d);
        const h = Math.round(CH / d);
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
          hidden: hide !== null ? { layers: hide, set: true, restored: true } : null,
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

  it("passes the example table's clean build and fails its faulty one at the default 8", () => {
    const clean = shadowTint(pic([24, 23, 21]), 270, 480, GROUND)!;
    const faulty = shadowTint(pic([55, 43, 27]), 270, 480, GROUND)!;
    expect(clean.tint).toBeCloseTo(5, 0);
    expect(faulty.tint).toBeCloseTo(30, 0);
    expect(clean.tint).toBeLessThanOrEqual(8);
    expect(faulty.tint).toBeGreaterThan(8);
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
    expect(res.thresholds.tintAbove).toBe(8);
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
          : { frame, box: s.box ?? CAPTION_BOX },
      ),
    })),
  };
}

const withCaptions = (layers: unknown[]) => ({ ...NO_STRUCTURE, captions: { layers } });

const ONE_CAPTION = withCaptions([
  captionLayer("Captions", 3, [{ from: 0, to: 29, text: "the line", at: [2, 14, 27] }]),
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
      busyAbove: 6,
      samples: 3,
      findings: [],
      skipped: [],
    });
    expect(res.thresholds.busyAbove).toBe(6);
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

  it("a caption over rows of type reports one finding per sample, each busy over 20", async () => {
    const { res } = await check(
      { captions: { layers: ["Captions"] } },
      fakeAe(30, flatPlace, { structure: ONE_CAPTION, hidden: underType(CAPTION_BOX) }),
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
    }
  });

  it("thresholds.busyAbove moves the line", async () => {
    const { res } = await check(
      { captions: { layers: ["Captions"] }, thresholds: { busyAbove: 100 } },
      fakeAe(10, flatPlace, { structure: ONE_CAPTION, hidden: underType(CAPTION_BOX) }),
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
      captionLayer("Captions", 3, [{ from: 0, to: 29, text: "the line", at: [2, 14, 27] }]),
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
      reason: "read-only: captions cannot be hidden",
    });
    expect(res.captions.findings).toBeUndefined();
    expect(hideOf(calls).every((h) => h === null)).toBe(true);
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
