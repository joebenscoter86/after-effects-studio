// ae_check_comp's place measures (place kit): a wash over the frame. The
// darkest fifth of each frame by luma is compared with the style's ground
// colour; a tint over the shadows is a `tinted` stretch. The measure itself
// runs on pictures made here in memory; the tool runs through its real
// handler with an in-process fake transport (the same three scripts as
// check-comp.test.ts: the plan, the captures as synthetic PNGs, a canned
// structure read). Nothing here can reach After Effects.

import { promises as fs } from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { encodePngSrgb8 } from "../src/color/png16.js";
import { shadowTint } from "../src/color/place-measures.js";
import { checkCompTool } from "../src/tools/check-comp.js";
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

function fakeAe(
  frames: number,
  paint: (k: number, w: number, h: number) => Float64Array,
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
        const d = factor ?? 1;
        const w = Math.round(CW / d);
        const h = Math.round(CH / d);
        const out = [];
        for (const [i, k] of nums.entries()) {
          await fs.mkdir(path.dirname(paths[i]), { recursive: true });
          await fs.writeFile(paths[i], encodePngSrgb8(w, h, paint(k, w, h)));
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
          workingSpace: "None",
          bitsPerChannel: 8,
          projectFile: null,
          bgColor: [0, 0, 0],
        });
      }
      if (req.label === "check_comp_structure") return ok(NO_STRUCTURE);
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
