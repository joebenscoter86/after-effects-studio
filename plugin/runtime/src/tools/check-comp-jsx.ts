// The three scripts ae_check_comp runs inside After Effects (finish plan,
// stage 1). Everything else happens in Node.
//
//   planJsx       read-only: the comp's size, frame rate, work area and colour
//                 settings, and footage it uses that is missing.
//   captureJsx    one chunk of frames: saveFrameToPng at a reduced size
//                 (comp.resolutionFactor, set before and put back afterwards,
//                 also when the script throws), through AE's own display
//                 transform in a colour-managed project (_captureWithOcio,
//                 shared with ae_render_frame); for the caption measure, with
//                 the caption layers switched off and back on the same way.
//   structureJsx  text layers whose bounds leave the frame (or a safe area)
//                 while visible, missing fonts and footage, expressions in
//                 error, when something changes on each layer (for the idle
//                 report), the caption layers' stretches of one text with
//                 their boxes at sample frames, and the on-screen height of a
//                 line of each page read at a rest. Read-only, except that the
//                 last adds a null to measure with and removes it again.

import {
  COMP_CORNERS_FN,
  LIST_MISSING_FONTS_FN,
  LIST_MISSING_FOOTAGE_FN,
  MISSING_SOURCES_FN,
  OCIO_CAPTURE_FN,
  RENDER_FRAME_FN,
} from "../operations/snippets.js";
import { jsxVal } from "../registry.js";

/** Where inside a frame a capture is taken: a quarter in (see ae_render_frame FRAME_PICK). */
export const CHECK_FRAME_PICK = 0.25;

export function planJsx(compNameOrId: string | number): string {
  return `
        ${MISSING_SOURCES_FN}
        var _arg = ${jsxVal(compNameOrId)};
        var comp = AE.findCompByNameOrId(_arg);
        if (!comp) return { ok: false, error: "no comp matching " + String(_arg) };
        return {
            ok: true,
            compName: comp.name,
            compId: comp.id,
            width: comp.width,
            height: comp.height,
            frameDuration: comp.frameDuration,
            duration: comp.duration,
            workAreaStart: AE.safeGet(function () { return comp.workAreaStart; }, 0),
            workAreaDuration: AE.safeGet(function () { return comp.workAreaDuration; }, comp.duration),
            displayStartTime: AE.safeGet(function () { return comp.displayStartTime; }, 0),
            resolutionFactor: AE.safeGet(function () { return [comp.resolutionFactor[0], comp.resolutionFactor[1]]; }, null),
            workingSpace: AE.safeGet(function () { return app.project.workingSpace; }, "None"),
            colorManagementSystem: AE.safeGet(function () { return Number(app.project.colorManagementSystem); }, null),
            bitsPerChannel: AE.safeGet(function () { return app.project.bitsPerChannel; }, 8),
            missingFootage: _missingSources(comp)
        };
    `;
}

/** A caption layer to switch off for a capture: its index and the name it was read under. */
export interface HideLayer {
  index: number;
  name: string;
}

/**
 * One chunk of frames. `factor` null leaves the comp's resolution as it is
 * (read-only mode); otherwise the comp is set to [factor, factor] for the
 * captures and put back in a finally, so a throw anywhere in between still
 * restores it. saveFrameToPng uses the factor in force when it is called
 * (measured live, AE 2027: [2, 2] wrote 540x960 and [4, 4] 270x480 from a
 * 1080x1920 comp), so restoring it at the end of the same script is safe;
 * Node still measures the PNG that comes back and works either way. Each
 * call returns at once and the files are written over the following seconds:
 * the settle wait in Node scales with the frame count.
 *
 * `hide` (the caption measure) switches those layers off for the captures:
 * every layer is checked to still carry the name it was read under before
 * anything changes (nothing changes when one does not), each layer's eye and
 * lock are recorded before it is touched, and the finally that puts the
 * resolution back puts every recorded switch back too, newest first. The
 * whole script is one undo group (the transport's), as the resolution
 * change is. Never asked in read-only mode.
 */
export function captureJsx(
  compNameOrId: string | number,
  frames: number[],
  paths: string[],
  factor: number | null,
  tryOcio: boolean,
  hide: HideLayer[] | null = null,
): string {
  return `
        ${RENDER_FRAME_FN}
        ${OCIO_CAPTURE_FN}
        var _arg = ${jsxVal(compNameOrId)};
        var comp = AE.findCompByNameOrId(_arg);
        if (!comp) return { ok: false, error: "no comp matching " + String(_arg) };
        var _frameNums = ${jsxVal(frames)};
        var _paths = ${jsxVal(paths)};
        var _factor = ${jsxVal(factor)};
        var _hide = ${jsxVal(hide)};
        var _pick = ${jsxVal(CHECK_FRAME_PICK)};
        var _ws = AE.safeGet(function () { return app.project.workingSpace; }, "None");
        var _cms = AE.safeGet(function () { return Number(app.project.colorManagementSystem); }, null);
        // The OCIO Display Transform only under OCIO (not right under Adobe's ICC engine, measured 2026-11-12).
        var _useOcio = ${jsxVal(tryOcio)} && _ws !== "None" && _ws !== "" && _cms === 1;
        var _frames = [];
        function _renderAll(kind) {
            for (var _fi = 0; _fi < _frameNums.length; _fi++) {
                var _k = _frameNums[_fi];
                var _r = _renderFrame(comp, (_k + _pick) * comp.frameDuration, _paths[_fi], false);
                _r.frame = _k;
                _r.captureKind = kind;
                _frames.push(_r);
            }
        }
        var _res = { asked: _factor, before: null, set: false };
        var _hid = null;
        var _hidSaved = [];
        if (_hide !== null) {
            for (var _hc = 0; _hc < _hide.length; _hc++) {
                var _hcL = AE.safeGet(function () { return comp.layer(_hide[_hc].index); }, null);
                if (!_hcL || _hcL.name !== _hide[_hc].name) {
                    return { ok: false, error: "captions: layer " + _hide[_hc].index + ' is no longer "' + _hide[_hc].name + '"; nothing was switched off', resolution: _res, frames: [] };
                }
            }
            _hid = { layers: _hide, set: false };
        }
        var _renderError = null;
        try {
            if (_hide !== null) {
                for (var _hi = 0; _hi < _hide.length; _hi++) {
                    var _hL = comp.layer(_hide[_hi].index);
                    var _hs = { layer: _hL, enabled: _hL.enabled, locked: !!_hL.locked };
                    _hidSaved.push(_hs);
                    if (_hs.locked) _hL.locked = false;
                    if (_hL.enabled) _hL.enabled = false;
                }
                _hid.set = true;
            }
            _res.before = AE.safeGet(function () { return [comp.resolutionFactor[0], comp.resolutionFactor[1]]; }, null);
            if (_factor !== null && _res.before !== null && (_res.before[0] !== _factor || _res.before[1] !== _factor)) {
                try {
                    comp.resolutionFactor = [_factor, _factor];
                    _res.set = true;
                } catch (eSet) {
                    _res.setError = AE.errText(eSet);
                }
            }
            if (_useOcio) {
                var _maxT = (_frameNums[_frameNums.length - 1] + _pick) * comp.frameDuration;
                _captureWithOcio(comp, _maxT, _renderAll);
            }
            if (_frames.length === 0) _renderAll("direct");
        } catch (eRender) {
            _renderError = eRender;
        } finally {
            if (_res.set) {
                try {
                    comp.resolutionFactor = _res.before;
                    _res.restored = true;
                } catch (eRestore) {
                    _res.restored = false;
                    _res.restoreError = AE.errText(eRestore);
                }
            }
            if (_hid !== null) {
                var _notBack = [];
                for (var _hr = _hidSaved.length - 1; _hr >= 0; _hr--) {
                    var _hb = _hidSaved[_hr];
                    try {
                        if (_hb.layer.locked) _hb.layer.locked = false;
                        if (_hb.layer.enabled !== _hb.enabled) _hb.layer.enabled = _hb.enabled;
                        if (_hb.locked) _hb.layer.locked = true;
                    } catch (eBack) {
                        _notBack.push(AE.safeGet(function () { return _hb.layer.index + " " + _hb.layer.name; }, "?") + ": " + AE.errText(eBack));
                    }
                }
                _hid.restored = _notBack.length === 0;
                if (_notBack.length > 0) _hid.restoreError = _notBack.join("; ");
            }
        }
        if (_renderError !== null) return { ok: false, error: "capture failed: " + AE.errText(_renderError), resolution: _res, hidden: _hid, frames: _frames };
        return {
            ok: true,
            frames: _frames,
            captureKind: _frames.length > 0 ? _frames[0].captureKind : null,
            resolution: _res,
            hidden: _hid,
            workingSpace: _ws,
            bitsPerChannel: AE.safeGet(function () { return app.project.bitsPerChannel; }, 8),
            projectFile: app.project.file ? app.project.file.fsName.replace(/\\\\/g, "/") : null,
            bgColor: AE.safeGet(function () { return [comp.bgColor[0], comp.bgColor[1], comp.bgColor[2]]; }, null)
        };
    `;
}

export interface StructureOptions {
  /** The checked range, comp seconds from the comp's start: [from, to). */
  from: number;
  to: number;
  /** Regular sample step for bounds, seconds. */
  step: number;
  /** Inset of the safe area from each edge, comp pixels: [left, top, right, bottom]. */
  margins: [number, number, number, number];
  /** "text": text layers only; "all": every visible layer that has pixels. */
  boundsOf: "text" | "all";
  /** Bounds samples per layer at most (evenly thinned beyond it). */
  maxSamples: number;
  /** Findings and errors reported at most, per list. */
  maxItems: number;
  /** Properties visited at most while looking for expression errors. */
  maxProperties: number;
  /** The idle report's threshold, seconds; 0 skips collecting change times. */
  idleSeconds: number;
  /** Source of the regex that marks an expression as time-driven (IDLE_TIME_DRIVEN). */
  timeDriven: string;
  /** Names of the caption layers whose stretches and boxes the caption measure needs (none: not read). */
  captions?: string[];
  /** Measure the page read at each rest of a flight (adds and removes a null: never in read-only mode). */
  reading?: boolean;
}

/**
 * An enabled expression whose text matches this counts as changing all the
 * time, Source Text included. A heuristic, read from the text alone: an
 * expression that reads another layer's keyed property (thisComp.layer("x")
 * .position, say) changes when that layer does, but counts here as static,
 * and an expression that names `time` but holds still counts as changing.
 */
export const IDLE_TIME_DRIVEN = /\btime\b|wiggle\(|loopIn|loopOut|valueAtTime|posterizeTime|Date\(/;

/** The name of the null the reading measure adds while it measures and then removes. */
export const READING_NULL = "__mcp_reading__";

/** The name of the null the caption measure adds to project readable things' boxes, then removes. */
export const UNDER_NULL = "__mcp_under__";

/**
 * The structure checks. Expressions in error are read last, and the
 * whole script runs after the capture pass. Measured live (AE 2027):
 * expressionError is filled in as soon as a broken expression is set, before
 * any render ("Expression disabled. Error at line ..."), and expressionEnabled
 * stays true. Whether it is filled in a project just opened and not yet
 * rendered is not known, so the read stays after the capture pass.
 */
export function structureJsx(compNameOrId: string | number, o: StructureOptions): string {
  return `
        ${COMP_CORNERS_FN}
        ${LIST_MISSING_FONTS_FN}
        ${LIST_MISSING_FOOTAGE_FN}
        var _arg = ${jsxVal(compNameOrId)};
        var comp = AE.findCompByNameOrId(_arg);
        if (!comp) return { ok: false, error: "no comp matching " + String(_arg) };
        var _o = ${jsxVal(o)};
        var _W = comp.width;
        var _H = comp.height;
        var _fd = comp.frameDuration;
        var _safe = { left: _o.margins[0], top: _o.margins[1], right: _W - _o.margins[2], bottom: _H - _o.margins[3] };
        var _r1 = function (v) { return Math.round(v * 10) / 10; };
        var _r6 = function (v) { return Math.round(v * 1e6) / 1e6; };

        function _layerKind(L) {
            if (L instanceof TextLayer) return "text";
            if (L instanceof ShapeLayer) return "shape";
            if (L instanceof AVLayer) return "av";
            return null;
        }
        function _skipWhy(L, kind) {
            if (kind === null) return "camera or light";
            if (_o.boundsOf === "text" && kind !== "text") return "not text";
            if (AE.safeGet(function () { return L.guideLayer; }, false)) return "guide layer";
            if (AE.safeGet(function () { return L.adjustmentLayer; }, false)) return "adjustment layer";
            if (AE.safeGet(function () { return L.nullLayer; }, false)) return "null";
            if (AE.safeGet(function () { return L.isTrackMatte; }, false)) return "track matte";
            if (AE.safeGet(function () { return L.hasVideo; }, true) === false) return "no video";
            if (!L.enabled) return "hidden (eye off)";
            if (typeof L.sourceRectAtTime !== "function") return "no sourceRectAtTime";
            return null;
        }
        function _keyTimes(group, out, depth) {
            if (depth > 12) return;
            var n = AE.safeGet(function () { return group.numProperties; }, 0);
            for (var i = 1; i <= n; i++) {
                var p = AE.safeGet(function () { return group.property(i); }, null);
                if (!p) continue;
                if (AE.safeGet(function () { return p.propertyType; }, null) === PropertyType.PROPERTY) {
                    var nk = AE.safeGet(function () { return p.numKeys; }, 0);
                    for (var k = 1; k <= nk; k++) out.push(p.keyTime(k));
                } else {
                    _keyTimes(p, out, depth + 1);
                }
            }
        }
        function _sampleTimes(L) {
            var t0 = Math.max(_o.from, L.inPoint);
            var t1 = Math.min(_o.to, L.outPoint);
            var ts = [];
            if (t1 <= t0) return ts;
            for (var t = t0; t < t1 - 1e-9; t += _o.step) ts.push(t);
            var keys = [];
            _keyTimes(L, keys, 0);
            for (var ki = 0; ki < keys.length; ki++) {
                if (keys[ki] >= t0 && keys[ki] < t1) ts.push(keys[ki]);
            }
            ts.sort(function (a, b) { return a - b; });
            var out = [];
            for (var si = 0; si < ts.length; si++) {
                if (out.length === 0 || ts[si] - out[out.length - 1] > _fd / 2) out.push(ts[si]);
            }
            if (out.length <= _o.maxSamples) return out;
            var thin = [];
            for (var ti = 0; ti < _o.maxSamples; ti++) thin.push(out[Math.floor(ti * out.length / _o.maxSamples)]);
            return thin;
        }
        // Layer to comp space without sourcePointToComp: 2D transform math up
        // the parent chain. Null when a layer in the chain is 3D.
        function _toComp2D(L, pt, t) {
            var p = [pt[0], pt[1]];
            var cur = L;
            while (cur) {
                if (AE.safeGet(function () { return cur.threeDLayer; }, false)) return null;
                var tr = cur.property("ADBE Transform Group");
                var a = tr.property("ADBE Anchor Point").valueAtTime(t, false);
                var pos = tr.property("ADBE Position").valueAtTime(t, false);
                var sc = tr.property("ADBE Scale").valueAtTime(t, false);
                var rot = tr.property("ADBE Rotate Z").valueAtTime(t, false) * Math.PI / 180;
                var x = (p[0] - a[0]) * sc[0] / 100;
                var y = (p[1] - a[1]) * sc[1] / 100;
                p = [pos[0] + x * Math.cos(rot) - y * Math.sin(rot), pos[1] + x * Math.sin(rot) + y * Math.cos(rot)];
                cur = AE.safeGet(function () { return cur.parent; }, null);
            }
            return p;
        }
        function _boxAt(L, t) {
            var r = L.sourceRectAtTime(t, false);
            if (!r || r.width <= 0 || r.height <= 0) return null;
            var pts = null;
            try {
                var c = _compCorners(L, r);
                pts = [c.topLeft, c.topRight, c.bottomLeft, c.bottomRight];
            } catch (eSp) { pts = null; }
            var via = "sourcePointToComp";
            if (pts === null || !pts[0] || pts[0].length < 2) {
                via = "transform";
                pts = [];
                var corners = [[r.left, r.top], [r.left + r.width, r.top], [r.left, r.top + r.height], [r.left + r.width, r.top + r.height]];
                for (var ci = 0; ci < 4; ci++) {
                    var q = _toComp2D(L, corners[ci], t);
                    if (q === null) return { error: "3D layer: comp-space bounds not worked out" };
                    pts.push(q);
                }
            }
            var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
            for (var pi = 0; pi < 4; pi++) {
                if (pts[pi][0] < x0) x0 = pts[pi][0];
                if (pts[pi][0] > x1) x1 = pts[pi][0];
                if (pts[pi][1] < y0) y0 = pts[pi][1];
                if (pts[pi][1] > y1) y1 = pts[pi][1];
            }
            return { x0: x0, y0: y0, x1: x1, y1: y1, via: via };
        }
        function _visibleAt(L, t) {
            if (t < Math.min(L.inPoint, L.outPoint) || t >= Math.max(L.inPoint, L.outPoint)) return false;
            var op = AE.safeGet(function () { return L.property("ADBE Transform Group").property("ADBE Opacity").valueAtTime(t, false); }, 100);
            return op > 0;
        }

        var _bounds = { layersChecked: 0, samples: 0, findings: [], skipped: [], total: 0 };
        var _prevTime = comp.time;
        try {
            for (var li = 1; li <= comp.numLayers; li++) {
                var L = comp.layer(li);
                var kind = _layerKind(L);
                var why = _skipWhy(L, kind);
                if (why !== null) {
                    if (kind === "text" || _o.boundsOf === "all") _bounds.skipped.push({ index: L.index, name: L.name, why: why });
                    continue;
                }
                var times = _sampleTimes(L);
                if (times.length === 0) continue;
                _bounds.layersChecked++;
                var open = {};
                var finish = function (edge) {
                    var run = open[edge];
                    if (!run) return;
                    open[edge] = null;
                    _bounds.total++;
                    if (_bounds.findings.length < _o.maxItems) _bounds.findings.push(run);
                };
                var edges = ["left", "top", "right", "bottom"];
                for (var ti = 0; ti < times.length; ti++) {
                    var t = times[ti];
                    var box = null;
                    if (_visibleAt(L, t)) {
                        comp.time = t;
                        box = _boxAt(L, t);
                        _bounds.samples++;
                    }
                    if (box && box.error) {
                        _bounds.skipped.push({ index: L.index, name: L.name, why: box.error });
                        break;
                    }
                    var over = { left: 0, top: 0, right: 0, bottom: 0 };
                    var wholly = false;
                    if (box) {
                        over.left = _safe.left - box.x0;
                        over.top = _safe.top - box.y0;
                        over.right = box.x1 - _safe.right;
                        over.bottom = box.y1 - _safe.bottom;
                        wholly = box.x1 <= _safe.left || box.x0 >= _safe.right || box.y1 <= _safe.top || box.y0 >= _safe.bottom;
                    }
                    for (var ei = 0; ei < 4; ei++) {
                        var e = edges[ei];
                        if (!box || over[e] <= 0.5) { finish(e); continue; }
                        var run = open[e];
                        if (!run) {
                            run = { index: L.index, name: L.name, type: kind, edge: e, from: _r6(t), to: _r6(t), byPx: 0, extent: "partly", at: _r6(t), box: null, via: box.via };
                            open[e] = run;
                        }
                        run.to = _r6(t);
                        if (wholly) run.extent = "wholly";
                        if (over[e] > run.byPx) {
                            run.byPx = _r1(over[e]);
                            run.at = _r6(t);
                            run.box = { x: _r1(box.x0), y: _r1(box.y0), width: _r1(box.x1 - box.x0), height: _r1(box.y1 - box.y0) };
                        }
                    }
                }
                for (var fe = 0; fe < 4; fe++) finish(edges[fe]);
            }
        } finally {
            comp.time = _prevTime;
        }

        // Change times for the idle report (0.4.1), per top-level layer on
        // screen: merged intervals [a, b] in comp seconds inside the layer's
        // span [max(inPoint, 0), min(outPoint, comp.duration)] (a === b for an
        // instant: a key on its own, a marker), or "always". Between two keys
        // of one property the value moves, unless the first is a hold key or
        // the two key values are equal (numbers or arrays of numbers, within
        // a small tolerance, and no spatial curve between them).
        // Changes: keys on the layer (its effects, masks, text animators, any
        // property), keys on the transform of every parent up the chain
        // (but not its Opacity, which does not pass to the child), the same
        // on the layer's track matte, layer markers, a time-driven expression (IDLE_TIME_DRIVEN), and for a
        // precomp the keys one level down on its enabled layers (and track
        // mattes), mapped to outer time as startTime + inner * stretch / 100;
        // a precomp with keyed time remap, or one holding footage that plays,
        // changes all the time. Keyless motion changes all the time too: an
        // enabled Wiggly Selector on a text animator, and the Wiggle Paths
        // and Wiggle Transform shape operators (_selfAnimating). Other
        // effects that move with no keys (particle systems and the like)
        // are a known blind spot: they count as static. Audio levels are not
        // a change on screen. Node finds the longest gap.
        // A gap is on screen only where the layer can be seen: nothing
        // changes inside a gap, so its held values are read once, at its
        // midpoint; at opacity 0, or scale 0 on x or y on the layer or any
        // parent up the chain, the gap is listed in hidden and Node passes
        // over it. Only gaps longer than idleSeconds are read.
        // Exempt: cameras and lights, nulls, adjustment and guide layers,
        // footage and audio whose source plays, and solids and stills with no
        // enabled mask that cover the frame with no non-exempt layer below
        // them (grounds; a masked solid is a card).
        var _idle = { layers: [], exempt: 0, layersChecked: 0 };
        var _timeRe = new RegExp(_o.timeDriven);
        var _identity = function (t) { return t; };
        function _mapper(start, stretch) {
            return function (t) { return start + t * stretch / 100; };
        }
        function _drivenByTime(p) {
            if (!AE.safeGet(function () { return p.canSetExpression && p.expressionEnabled && p.expression !== ""; }, false)) return false;
            if (AE.safeGet(function () { return p.expressionError; }, "")) return false;
            return _timeRe.test(AE.safeGet(function () { return p.expression; }, ""));
        }
        // Groups that move with no keys and no expression while enabled.
        var _selfAnimating = {
            "ADBE Text Wiggly Selector": true,
            "ADBE Vector Filter - Roughen": true,
            "ADBE Vector Filter - Wiggler": true
        };
        // True when two key values are the same number, or the same numbers
        // element by element, within a small tolerance. Anything else (text
        // documents, shapes) is not compared and counts as different.
        function _sameNum(a, b) {
            if (typeof a !== "number" || typeof b !== "number" || !(a === a) || !(b === b)) return false;
            return Math.abs(a - b) <= Math.max(1e-4, 1e-6 * Math.max(Math.abs(a), Math.abs(b)));
        }
        function _sameValue(a, b) {
            if (typeof a === "number") return _sameNum(a, b);
            if (!(a instanceof Array) || !(b instanceof Array) || a.length !== b.length) return false;
            for (var vi = 0; vi < a.length; vi++) if (!_sameNum(a[vi], b[vi])) return false;
            return true;
        }
        function _zeroTangent(v) {
            if (!(v instanceof Array)) return false;
            for (var zi = 0; zi < v.length; zi++) if (!(typeof v[zi] === "number" && Math.abs(v[zi]) < 1e-6)) return false;
            return true;
        }
        // True when the value holds still from key k0 to key k1: equal values
        // and, on a spatial property, no curve out of k0 or into k1.
        function _pairStill(p, k0, k1) {
            var v0 = AE.safeGet(function () { return p.keyValue(k0); }, null);
            var v1 = AE.safeGet(function () { return p.keyValue(k1); }, null);
            if (!_sameValue(v0, v1)) return false;
            if (!AE.safeGet(function () { return p.isSpatial; }, false)) return true;
            return _zeroTangent(AE.safeGet(function () { return p.keyOutSpatialTangent(k0); }, null)) &&
                _zeroTangent(AE.safeGet(function () { return p.keyInSpatialTangent(k1); }, null));
        }
        // Collects change intervals of a property tree into out; true when
        // something in it changes all the time. skip: a matchName passed over.
        // A key pair moves unless it is held or its two values are equal.
        function _changeWalk(group, out, depth, map, skip) {
            if (depth > 12) return false;
            var always = false;
            var n = AE.safeGet(function () { return group.numProperties; }, 0);
            for (var i = 1; i <= n; i++) {
                var p = AE.safeGet(function () { return group.property(i); }, null);
                if (!p) continue;
                var mn = AE.safeGet(function () { return p.matchName; }, "");
                if (mn === "ADBE Audio Group" || (skip && mn === skip)) continue;
                if (AE.safeGet(function () { return p.propertyType; }, null) !== PropertyType.PROPERTY) {
                    if (_selfAnimating[mn] === true && AE.safeGet(function () { return p.enabled; }, true) !== false) always = true;
                    if (_changeWalk(p, out, depth + 1, map, skip)) always = true;
                    continue;
                }
                if (_drivenByTime(p)) always = true;
                var nk = AE.safeGet(function () { return p.numKeys; }, 0);
                var prev = null;
                for (var k = 1; k <= nk; k++) {
                    var t = map(p.keyTime(k));
                    out.push([t, t]);
                    var held = AE.safeGet(function () { return p.keyOutInterpolationType(k - 1) === KeyframeInterpolationType.HOLD; }, false);
                    if (prev !== null && mn !== "ADBE Marker" && !held && !_pairStill(p, k - 1, k)) out.push([Math.min(prev, t), Math.max(prev, t)]);
                    prev = t;
                }
            }
            return always;
        }
        function _plays(src) {
            if (!src || src instanceof CompItem) return false;
            if (AE.safeGet(function () { return src.mainSource.isStill; }, false)) return false;
            return AE.safeGet(function () { return src.duration; }, 0) > 0;
        }
        function _idleExempt(L) {
            if (!(L instanceof TextLayer || L instanceof ShapeLayer || L instanceof AVLayer)) return "camera or light";
            if (AE.safeGet(function () { return L.nullLayer; }, false)) return "null";
            if (AE.safeGet(function () { return L.adjustmentLayer; }, false)) return "adjustment layer";
            if (AE.safeGet(function () { return L.guideLayer; }, false)) return "guide layer";
            if (_plays(AE.safeGet(function () { return L.source; }, null))) return "footage that plays";
            return null;
        }
        function _hasEnabledMask(L) {
            var masks = AE.safeGet(function () { return L.property("ADBE Mask Parade"); }, null);
            var nm = AE.safeGet(function () { return masks.numProperties; }, 0);
            for (var mi = 1; mi <= nm; mi++) {
                var m = AE.safeGet(function () { return masks.property(mi); }, null);
                if (!m) continue;
                if (AE.safeGet(function () { return m.enabled; }, true) === false) continue;
                if (AE.safeGet(function () { return m.maskMode === MaskMode.NONE; }, false)) continue;
                return true;
            }
            return false;
        }
        function _isGround(L, t) {
            var src = AE.safeGet(function () { return L.source; }, null);
            if (!src || src instanceof CompItem) return false;
            if (_hasEnabledMask(L)) return false;
            var flat = AE.safeGet(function () { return src.mainSource instanceof SolidSource; }, false) ||
                AE.safeGet(function () { return src.mainSource.isStill; }, false);
            if (!flat) return false;
            comp.time = t;
            var box = null;
            try { box = _boxAt(L, t); } catch (eBox) { box = null; }
            if (!box || box.error) return false;
            return box.x0 <= 0.5 && box.y0 <= 0.5 && box.x1 >= _W - 0.5 && box.y1 >= _H - 0.5;
        }
        // The layer that mattes L: trackMatteLayer (2023 on, may be null),
        // or on the older API the layer above when a matte type is set.
        function _matteOf(L) {
            var tml = AE.safeGet(function () { return L.trackMatteLayer; }, undefined);
            if (tml !== undefined) return tml;
            if (!AE.safeGet(function () { return L.trackMatteType !== TrackMatteType.NO_TRACK_MATTE; }, false)) return null;
            var idx = AE.safeGet(function () { return L.index; }, 0);
            return idx > 1 ? AE.safeGet(function () { return comp.layer(idx - 1); }, null) : null;
        }
        // Changes of L and of its parents' transforms (opacity aside).
        function _ownChanges(L, out) {
            var always = _changeWalk(L, out, 0, _identity);
            var par = AE.safeGet(function () { return L.parent; }, null);
            for (var guard = 0; par && guard < 100; guard++) {
                var ptr = AE.safeGet(function () { return par.property("ADBE Transform Group"); }, null);
                if (ptr && _changeWalk(ptr, out, 0, _identity, "ADBE Opacity")) always = true;
                par = AE.safeGet(function () { return par.parent; }, null);
            }
            return always;
        }
        function _layerChanges(L, out) {
            var always = _ownChanges(L, out);
            // A track matte's changes show through the layer it mattes.
            var matte = _matteOf(L);
            if (matte && matte !== L) {
                if (_ownChanges(matte, out)) always = true;
                if (_plays(AE.safeGet(function () { return matte.source; }, null))) always = true;
            }
            var src = AE.safeGet(function () { return L.source; }, null);
            if (!(src && src instanceof CompItem)) return always;
            if (AE.safeGet(function () { return L.timeRemapEnabled; }, false)) {
                var tr = AE.safeGet(function () { return L.property("ADBE Time Remapping"); }, null);
                if (AE.safeGet(function () { return tr.numKeys; }, 0) > 0) return true;
            }
            var start = Number(AE.safeGet(function () { return L.startTime; }, 0)) || 0;
            var stretch = Number(AE.safeGet(function () { return L.stretch; }, 100));
            if (!(stretch === stretch)) stretch = 100;
            var map = _mapper(start, stretch);
            var nIn = AE.safeGet(function () { return src.numLayers; }, 0);
            for (var j = 1; j <= nIn; j++) {
                var IL = AE.safeGet(function () { return src.layer(j); }, null);
                if (!IL) continue;
                if (!AE.safeGet(function () { return IL.enabled; }, true) &&
                    !AE.safeGet(function () { return IL.isTrackMatte; }, false)) continue;
                if (_plays(AE.safeGet(function () { return IL.source; }, null))) always = true;
                if (_changeWalk(IL, out, 0, map)) always = true;
            }
            return always;
        }
        function _mergeWithin(raw, s0, s1) {
            var clipped = [];
            for (var ri = 0; ri < raw.length; ri++) {
                var a = raw[ri][0];
                var b = raw[ri][1];
                if (b < s0 || a > s1) continue;
                clipped.push([Math.max(a, s0), Math.min(b, s1)]);
            }
            clipped.sort(function (x, y) { return x[0] - y[0]; });
            var merged = [];
            for (var mi = 0; mi < clipped.length; mi++) {
                var last = merged.length > 0 ? merged[merged.length - 1] : null;
                if (last !== null && clipped[mi][0] <= last[1] + 1e-9) {
                    if (clipped[mi][1] > last[1]) last[1] = clipped[mi][1];
                } else {
                    merged.push([clipped[mi][0], clipped[mi][1]]);
                }
            }
            for (var ci = 0; ci < merged.length; ci++) merged[ci] = [_r6(merged[ci][0]), _r6(merged[ci][1])];
            return merged;
        }
        // True when nothing of L can be seen at t: its opacity is 0, or its
        // scale, or a parent's, is 0 on x or y. A parent's opacity does not
        // pass to the child, so it is not read.
        function _hiddenAt(L, t) {
            var op = AE.safeGet(function () { return L.property("ADBE Transform Group").property("ADBE Opacity").valueAtTime(t, false); }, 100);
            if (typeof op === "number" && op <= 0) return true;
            var cur = L;
            for (var guard = 0; cur && guard < 100; guard++) {
                var sc = AE.safeGet(function () { return cur.property("ADBE Transform Group").property("ADBE Scale").valueAtTime(t, false); }, null);
                if (sc && sc.length >= 2 && (Math.abs(sc[0]) < 1e-9 || Math.abs(sc[1]) < 1e-9)) return true;
                cur = AE.safeGet(function () { return cur.parent; }, null);
            }
            return false;
        }
        // The gaps of merged inside [a0, a1] longer than idleSeconds that
        // the viewer cannot see (the same gaps Node works out).
        function _hiddenGaps(L, merged, a0, a1) {
            var out = [];
            var cursor = a0;
            var check = function (a, b) {
                if (b - a > _o.idleSeconds + 1e-9 && _hiddenAt(L, (a + b) / 2)) out.push([a, b]);
            };
            for (var gi = 0; gi < merged.length; gi++) {
                check(cursor, merged[gi][0]);
                if (merged[gi][1] > cursor) cursor = merged[gi][1];
            }
            check(cursor, a1);
            return out;
        }
        if (_o.idleSeconds > 0) {
            var _idlePrevTime = comp.time;
            var _below = false;
            try {
                for (var ii = comp.numLayers; ii >= 1; ii--) {
                    var IdL = comp.layer(ii);
                    if (!AE.safeGet(function () { return IdL.enabled; }, true)) continue;
                    var s0 = Math.max(IdL.inPoint, 0);
                    var s1 = Math.min(IdL.outPoint, comp.duration);
                    if (!(s1 > s0)) continue;
                    var idleWhy = _idleExempt(IdL);
                    if (idleWhy === null && !_below && _isGround(IdL, s0)) idleWhy = "ground";
                    if (idleWhy !== null) {
                        _idle.exempt++;
                        continue;
                    }
                    _below = true;
                    _idle.layersChecked++;
                    var raw = [];
                    var always = _layerChanges(IdL, raw);
                    var merged = always ? null : _mergeWithin(raw, s0, s1);
                    _idle.layers.push({
                        index: IdL.index,
                        name: IdL.name,
                        from: _r6(s0),
                        to: _r6(s1),
                        changes: always ? "always" : merged,
                        hidden: always ? [] : _hiddenGaps(IdL, merged, _r6(s0), _r6(s1))
                    });
                }
            } finally {
                comp.time = _idlePrevTime;
            }
        }

        // The caption layers (the caption measure): for each name, the first
        // top-level layer of that name, its stretches of one text while
        // visible, and its box at each stretch's sample frames. Frames are
        // walked at their capture times ((k + pick) x frame duration) over
        // the checked range; a frame belongs to a stretch when the layer is
        // visible there (eye on, inside its in and out points, opacity above
        // 0) with the same source text as the frame before (a layer that is
        // not text has one text, null). A stretch is sampled two frames
        // after it starts, at its middle and two frames before it ends;
        // under five frames, once at its middle. Boxes are comp pixels.
        var _caps = null;
        var _capPick = ${jsxVal(CHECK_FRAME_PICK)};
        function _capLayerNamed(name) {
            for (var ni = 1; ni <= comp.numLayers; ni++) {
                var NL = comp.layer(ni);
                if (NL.name === name) return NL;
            }
            return null;
        }
        function _capSamples(a, b) {
            var mid = Math.floor((a + b) / 2);
            if (b - a + 1 < 5) return [mid];
            var out = [a + 2];
            if (mid !== a + 2) out.push(mid);
            if (b - 2 !== mid) out.push(b - 2);
            return out;
        }
        function _caption(name) {
            var CL = _capLayerNamed(name);
            if (!CL) return { name: name, error: 'no layer named "' + name + '" in comp ' + comp.name };
            var out = { name: name, index: CL.index, stretches: [] };
            if (!CL.enabled) { out.error = "hidden (eye off): not on screen"; return out; }
            if (typeof CL.sourceRectAtTime !== "function") { out.error = "no sourceRectAtTime: its box cannot be read"; return out; }
            var doc = CL instanceof TextLayer
                ? AE.safeGet(function () { return CL.property("ADBE Text Properties").property("ADBE Text Document"); }, null)
                : null;
            var k0 = Math.round(_o.from / _fd);
            var k1 = Math.round(_o.to / _fd);
            var run = null;
            for (var k = k0; k < k1; k++) {
                var t = (k + _capPick) * _fd;
                var vis = _visibleAt(CL, t);
                var txt = null;
                if (vis && doc) txt = AE.safeGet(function () { return String(doc.valueAtTime(t, false).text); }, null);
                if (run !== null && (!vis || txt !== run.text)) { out.stretches.push(run); run = null; }
                if (vis && run === null) run = { from: k, to: k, text: txt };
                if (run !== null) run.to = k;
            }
            if (run !== null) out.stretches.push(run);
            for (var si = 0; si < out.stretches.length; si++) {
                var st = out.stretches[si];
                var frames = _capSamples(st.from, st.to);
                st.samples = [];
                for (var fi = 0; fi < frames.length; fi++) {
                    var ft = (frames[fi] + _capPick) * _fd;
                    comp.time = ft;
                    var b = null;
                    var err = null;
                    try { b = _boxAt(CL, ft); } catch (eCap) { err = "its box could not be read: " + AE.errText(eCap); }
                    if (err === null && !b) err = "no readable bounds (an empty text or a zero-size box)";
                    else if (err === null && b.error) err = b.error;
                    st.samples.push(err !== null
                        ? { frame: frames[fi], error: err }
                        : { frame: frames[fi], box: { x0: _r1(b.x0), y0: _r1(b.y0), x1: _r1(b.x1), y1: _r1(b.y1) } });
                }
            }
            return out;
        }
        if (_o.captions && _o.captions.length > 0) {
            _caps = { layers: [] };
            var _capPrevTime = comp.time;
            try {
                for (var cni = 0; cni < _o.captions.length; cni++) _caps.layers.push(_caption(_o.captions[cni]));
            } finally {
                comp.time = _capPrevTime;
            }
        }

        // The page read at each rest (the reading measure). A place's flight
        // marks each rest on its camera "P camera": "rest <id> reads=<layer
        // name>" (the name runs to the end and may hold spaces), with a
        // duration; a rest under two frames is a pass-through and is passed
        // over. In the frame that holds the middle of the visible part of
        // the rest, read at the time the captured frames are read at,
        // the page's line is measured as the caption measure measures it
        // (_pageLines: two points lineh source pixels apart, lineh its comment
        // word from the place kit, round the middle of what shows of it, a
        // grow or rise mask included, projected through the camera by a toComp
        // expression on a transient null); the line's height on screen is the
        // distance between them, comp pixels. The null (and the solid After
        // Effects files with it, and a Solids folder made for it) is removed
        // in a finally, even when the measurement throws; the whole script is
        // one undo step (the transport's). The place is the checked comp or a comp laid in it
        // (one level down: times are mapped to the checked comp and the line's
        // two ends through that layer's 2D transform, its parents included, as
        // the caption measure maps them; a 3D, collapsed or time-remapped
        // nesting layer is listed with the reason); a place deeper down is
        // listed, not measured. So is a rest the viewer never sees: its
        // span outside the checked range, or a nested place whose layer is
        // switched off or not on during the rest. A throw while reading one rest
        // becomes that rest's reason; the rest of the report still comes back.
        var _reading = null;
        var _readNull = ${jsxVal(READING_NULL)};
        function _linehOf(L) {
            var c = String(AE.safeGet(function () { return L.comment; }, ""));
            var m = /(?:^|\\s)lineh=([0-9]+(?:\\.[0-9]+)?)(?:\\s|$)/.exec(c);
            return m ? Number(m[1]) : null;
        }
        function _restsOf(C) {
            var out = [];
            var n = AE.safeGet(function () { return C.numLayers; }, 0);
            for (var i = 1; i <= n; i++) {
                var CL = AE.safeGet(function () { return C.layer(i); }, null);
                if (!CL || AE.safeGet(function () { return CL.name; }, null) !== "P camera") continue;
                var mk = AE.safeGet(function () { return CL.property("ADBE Marker"); }, null);
                var nk = AE.safeGet(function () { return mk.numKeys; }, 0);
                for (var k = 1; k <= nk; k++) {
                    var mv = AE.safeGet(function () { return mk.keyValue(k); }, null);
                    if (!mv) continue;
                    var m = /^rest (\\S+) reads=(.+)$/.exec(String(mv.comment));
                    if (!m) continue;
                    var dur = Number(mv.duration) || 0;
                    if (dur < 2 * C.frameDuration - 1e-9) continue;
                    try {
                        out.push({ id: m[1], reads: m[2], t: mk.keyTime(k), duration: dur });
                    } catch (eK) {
                        out.push({ id: m[1], reads: m[2], t: null, error: "its rest marker's time could not be read: " + AE.errText(eK) });
                    }
                }
                break;
            }
            return out;
        }
        // The layer that lays a place in the checked comp: its time map, and
        // the layer itself (its 2D transform maps the place's points up).
        function _viaOf(NL) {
            var start = Number(AE.safeGet(function () { return NL.startTime; }, 0)) || 0;
            var stretch = Number(AE.safeGet(function () { return NL.stretch; }, 100));
            if (!(stretch === stretch)) stretch = 100;
            return {
                name: String(AE.safeGet(function () { return NL.name; }, "?")),
                layer: NL,
                enabled: AE.safeGet(function () { return NL.enabled; }, true) !== false,
                inPoint: Number(AE.safeGet(function () { return NL.inPoint; }, NaN)),
                outPoint: Number(AE.safeGet(function () { return NL.outPoint; }, NaN)),
                remapped: AE.safeGet(function () { return NL.timeRemapEnabled; }, false) === true,
                map: _mapper(start, stretch),
                // The other way: a time in the checked comp to the nested comp's time.
                unmap: function (t) { return stretch === 0 ? start : (t - start) * 100 / stretch; }
            };
        }
        // One rest's item: measured, or listed with the reason it was not
        // (a throw anywhere in the measure becomes the reason, so one bad
        // rest never ends the structure read).
        // When a rest is read, in the checked comp: in the frame that holds its
        // visible middle, where the captured frames are read (the frame's start plus
        // _capPick of a frame), as the caption measure reads its samples.
        function _restAt(r, via) {
            var a = via ? via.map(r.t) : r.t;
            var b = via ? via.map(r.t + r.duration) : r.t + r.duration;
            var start = Math.max(_o.from, Math.min(a, b));
            var end = Math.min(_o.to, Math.max(a, b));
            if (via) {
                start = Math.max(start, Math.min(via.inPoint, via.outPoint));
                end = Math.min(end, Math.max(via.inPoint, via.outPoint));
            }
            // Preserve the nominal diagnostic time for invisible rests.
            var frame = Math.floor((a + b) / (2 * _fd) + 1e-6);
            if (end > start) {
                var first = Math.ceil(start / _fd - _capPick - 1e-6);
                var last = Math.ceil(end / _fd - _capPick - 1e-6) - 1;
                if (first <= last) frame = Math.min(last, Math.max(first, Math.floor((start + end) / (2 * _fd) + 1e-6)));
            }
            return (frame + _capPick) * _fd;
        }
        function _measureRestSafe(P, r, via) {
            var base = function () {
                return { layer: r.reads, rest: r.id, place: AE.safeGet(function () { return P.name; }, "?"), via: via ? via.name : null, at: null };
            };
            if (r.t === null) { var it0 = base(); it0.error = r.error; return it0; }
            try {
                return _measureRest(P, r, via);
            } catch (eM) {
                var it1 = base();
                it1.at = AE.safeGet(function () { return _r6(_restAt(r, via)); }, null);
                it1.error = "it could not be measured: " + AE.errText(eM);
                return it1;
            }
        }
        function _measureRest(P, r, via) {
            var tc = _restAt(r, via);
            var item = { layer: r.reads, rest: r.id, place: P.name, via: via ? via.name : null, at: _r6(tc) };
            if (via && via.remapped) { item.error = 'its layer "' + via.name + '" in ' + comp.name + " has time remapping: when the rest is seen there is not worked out"; return item; }
            // As the caption measure: a 3D or collapsed nesting layer draws the place through the checked comp's own
            // camera, which a 2D mapping does not follow.
            if (via && AE.safeGet(function () { return via.layer.threeDLayer; }, false)) { item.error = 'its layer "' + via.name + '" in ' + comp.name + " is 3D: its line is not mapped to the checked comp"; return item; }
            if (via && AE.safeGet(function () { return via.layer.collapseTransformation; }, false)) { item.error = 'its layer "' + via.name + '" in ' + comp.name + " collapses transformations: its line is not mapped to the checked comp"; return item; }
            // A rest the viewer never sees in the checked range is listed, not measured.
            if (via && !via.enabled) { item.error = 'its layer "' + via.name + '" in ' + comp.name + " is switched off: the rest is not seen"; return item; }
            // A layer stretched backwards may report its in point after its out point: take the smaller and the larger.
            var vOn = via ? Math.min(via.inPoint, via.outPoint) : 0;
            var vOff = via ? Math.max(via.inPoint, via.outPoint) : 0;
            if (via && !(vOn === vOn && vOff === vOff)) {
                item.error = 'its layer "' + via.name + '" in ' + comp.name + ": its in or out point could not be read, so whether the rest is seen is not known";
                return item;
            }
            if (via && !(item.at >= vOn && item.at < vOff)) {
                item.error = 'its layer "' + via.name + '" in ' + comp.name + " is not on at " + item.at + " s (it is on from " + _r6(vOn) + " s to " + _r6(vOff) + " s): the rest is not seen";
                return item;
            }
            if (!(item.at >= _o.from - 1e-9 && item.at < _o.to - 1e-9)) {
                item.error = "the rest at " + item.at + " s is outside the checked range (" + _r6(_o.from) + " s to " + _r6(_o.to) + " s)";
                return item;
            }
            var r0 = via ? via.map(r.t) : r.t;
            var r1 = via ? via.map(r.t + r.duration) : r.t + r.duration;
            if (!(tc >= Math.min(r0, r1) - 1e-9 && tc < Math.max(r0, r1) - 1e-9)) {
                item.error = "no capture sample inside the visible rest";
                return item;
            }
            var TL = null;
            for (var ti = 1; ti <= P.numLayers; ti++) {
                if (P.layer(ti).name === r.reads) { TL = P.layer(ti); break; }
            }
            if (!TL) { item.error = 'no layer named "' + r.reads + '" in comp ' + P.name; return item; }
            var lh = _linehOf(TL);
            if (lh === null) { item.error = "its comment has no lineh= word (the height of one of its lines, source pixels)"; return item; }
            item.lineh = lh;
            var tp = via ? via.unmap(tc) : tc;
            var three = AE.safeGet(function () { return TL.threeDLayer; }, false) === true;
            var got = null;
            try {
                _withNull(P, _readNull, _reading.removeErrors, function (pos) { got = _pageLines(pos, TL, lh, three, [tp], false)[0]; });
            } catch (eP) {
                item.error = "its line could not be projected: " + AE.errText(eP);
                return item;
            }
            if (got.error) { item.error = got.error; return item; }
            // One level down: the line's two ends through the nesting layer's 2D transform, its parents included.
            var line = got.line;
            if (via) {
                var a0 = _toComp2D(via.layer, got.ends[0], tc);
                var a1 = _toComp2D(via.layer, got.ends[1], tc);
                if (a0 === null || a1 === null) { item.error = 'its layer "' + via.name + '" in ' + comp.name + " has a 3D parent: its line is not mapped to the checked comp"; return item; }
                line = Math.sqrt((a1[0] - a0[0]) * (a1[0] - a0[0]) + (a1[1] - a0[1]) * (a1[1] - a0[1]));
            }
            // scale: what the nesting took the line by (1 in the checked comp itself)
            item.scale = _r6(got.line > 0 ? line / got.line : 1);
            item.lineHeightPx = _r1(line);
            return item;
        }
        if (_o.reading) {
            _reading = { items: [], removeErrors: [] };
            var _rs0 = _restsOf(comp);
            for (var r0 = 0; r0 < _rs0.length; r0++) _reading.items.push(_measureRestSafe(comp, _rs0[r0], null));
            for (var rl = 1; rl <= comp.numLayers; rl++) {
                var RL = AE.safeGet(function () { return comp.layer(rl); }, null);
                if (!RL) continue;
                var RS = AE.safeGet(function () { return RL.source; }, null);
                if (!RS || !(RS instanceof CompItem)) continue;
                var _rs1 = _restsOf(RS);
                var _via = _viaOf(RL);
                for (var r1 = 0; r1 < _rs1.length; r1++) _reading.items.push(_measureRestSafe(RS, _rs1[r1], _via));
                for (var dl = 1; dl <= RS.numLayers; dl++) {
                    var DL = AE.safeGet(function () { return RS.layer(dl); }, null);
                    if (!DL) continue;
                    var DS = AE.safeGet(function () { return DL.source; }, null);
                    if (!DS || !(DS instanceof CompItem)) continue;
                    var _rs2 = _restsOf(DS);
                    for (var r2 = 0; r2 < _rs2.length; r2++) {
                        _reading.items.push({
                            layer: _rs2[r2].reads, rest: _rs2[r2].id, place: DS.name, via: RL.name, at: null,
                            error: "the place is nested two levels down (in " + RS.name + ", in " + comp.name + "): it is measured in the checked comp or one level down only; check " + RS.name + " itself"
                        });
                    }
                }
            }
        }

        // What lies under each caption sample (the caption measure): the
        // readable things of the checked comp and one level down, other
        // than the caption layers: text layers, layers whose comment carries
        // lineh= (a page a place stands up), and, through a comp layer, the
        // text layers its comp holds (the union of their own boxes, so a
        // page's margins do not count). At each sample time where a thing is
        // visible (not a guide layer or a track matte, eye on, inside its in and out points, opacity above 0;
        // through its nesting layer, that layer too), its source rect's
        // corners and two points one line apart down its middle are read in
        // its comp by a transient 3D null with a toComp expression (one
        // expression per point, read at every time), so 2D and 3D layers go
        // the same way; one level down they are mapped through the nesting
        // layer's 2D transform (a 3D, collapsed or time-remapped nesting
        // layer: not checked). A corner behind the camera: not checked at
        // that time. The nulls (and their solids, and a Solids folder made
        // for them) are removed in a finally. Each sample gains "under"
        // (things whose box overlaps the caption's: the share of the
        // caption's box, and one line's height on screen when known) and
        // "notChecked".
        var _underNullName = ${jsxVal(UNDER_NULL)};
        var _underRemoveErrors = [];
        function _withNull(P, nullName, removeErrors, fn) {
            var root = AE.safeGet(function () { return app.project.rootFolder; }, null);
            var rootBefore = root ? AE.safeGet(function () { return root.numItems; }, null) : null;
            var nul = null;
            var nulSrc = null;
            try {
                nul = P.layers.addNull();
                nulSrc = AE.safeGet(function () { return nul.source; }, null);
                nul.name = nullName;
                nul.threeDLayer = true;
                return fn(nul.property("ADBE Transform Group").property("ADBE Position"));
            } finally {
                var removeError = null;
                if (nul !== null) {
                    try { nul.remove(); } catch (eRm) { removeError = 'the layer "' + nullName + '" in comp ' + P.name + " could not be removed: " + AE.errText(eRm); }
                }
                if (nulSrc !== null && removeError === null) {
                    var folder = AE.safeGet(function () { return nulSrc.parentFolder; }, null);
                    try { nulSrc.remove(); } catch (eRs) { removeError = "the solid of the null could not be removed from the project: " + AE.errText(eRs); }
                    if (removeError === null && folder && root && folder !== root && rootBefore !== null &&
                        AE.safeGet(function () { return root.numItems; }, 0) > rootBefore &&
                        AE.safeGet(function () { return folder.numItems; }, 1) === 0) {
                        try { folder.remove(); } catch (eRf) { removeError = "the Solids folder made for the null could not be removed: " + AE.errText(eRf); }
                    }
                }
                if (removeError !== null) removeErrors.push(removeError);
            }
        }
        // What shows of layer i when the expression is read: its source rect,
        // cut to the bounds of its mask named grow or rise (what the place
        // kit's placeGrow keys; a page with placeRows shows whole). With pt
        // [fx, fy, dy], the expression a transient 3D null carries to read the
        // point fx across and fy down what shows, plus dy source pixels: [x, y]
        // where toComp puts it, and its depth along the active camera's view
        // (1 for a 2D layer, or when the comp has no camera). With no pt: what
        // shows, [width, height, 0] in source pixels.
        function _shownExpr(i, pt, three) {
            var head = "var L = thisComp.layer(" + i + "); var r = L.sourceRectAtTime(time, false); var s = { left: r.left, top: r.top, width: r.width, height: r.height }; " +
                "var mp = null; try { mp = L.mask('grow').maskPath; } catch (e0) { try { mp = L.mask('rise').maskPath; } catch (e1) { mp = null; } } " +
                "if (mp) { var vs = mp.points(); if (vs.length > 0) { var a0 = vs[0][0], b0 = vs[0][1], a1 = a0, b1 = b0; " +
                "for (var k = 1; k < vs.length; k++) { a0 = Math.min(a0, vs[k][0]); a1 = Math.max(a1, vs[k][0]); b0 = Math.min(b0, vs[k][1]); b1 = Math.max(b1, vs[k][1]); } " +
                "var x0 = Math.max(s.left, a0), y0 = Math.max(s.top, b0), x1 = Math.min(s.left + s.width, a1), y1 = Math.min(s.top + s.height, b1); " +
                "s = { left: x0, top: y0, width: Math.max(0, x1 - x0), height: Math.max(0, y1 - y0) }; } } ";
            if (!pt) return head + "[s.width, s.height, 0]";
            var q = "[s.left + " + pt[0] + " * s.width, s.top + " + pt[1] + " * s.height + " + pt[2] + ", 0]";
            return head + "var q = " + q + "; var p = L.toComp(q); var d = 1; " +
                (three ? "try { var c = thisComp.activeCamera; var e = c.toWorld([0, 0, 0]); d = dot(L.toWorld(q) - e, normalize(c.toWorld([0, 0, 1]) - e)); } catch (err) { d = 1; } " : "") +
                "[p[0], p[1], d]";
        }
        // The points a thing is read by: what shows of it at each time (its
        // size), its four corners when corners is true, and, with a line
        // height lh, two points lh apart round its middle. One entry per time:
        // { size, corners, line } (line: their distance on screen, its comp's
        // pixels; null with no lh), or { error } when nothing of it shows then
        // or a point is behind the camera. Both the caption measure and the
        // reading measure read a page's line by this one function.
        function _pageLines(pos, L, lh, three, ts, corners) {
            var pts = corners ? [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0]] : [];
            if (lh > 0) { pts.push([0.5, 0.5, -lh / 2]); pts.push([0.5, 0.5, lh / 2]); }
            var read = function (expr) {
                pos.expression = expr;
                var row = [];
                for (var n = 0; n < ts.length; n++) {
                    var v = pos.valueAtTime(ts[n], false);
                    var ee = AE.safeGet(function () { return pos.expressionError; }, "");
                    if (ee) throw new Error("the toComp expression failed: " + ee);
                    row.push([v[0], v[1], v[2]]);
                }
                return row;
            };
            var sizes = read(_shownExpr(L.index, null, three));
            var vals = [];
            for (var pq = 0; pq < pts.length; pq++) vals.push(read(_shownExpr(L.index, pts[pq], three)));
            var out = [];
            for (var nr = 0; nr < ts.length; nr++) {
                if (!(sizes[nr][0] > 0 && sizes[nr][1] > 0)) { out.push({ error: "nothing of it shows (its grow or rise mask shows none of it)" }); continue; }
                var cs = [];
                var behind = false;
                for (var cq = 0; cq < pts.length; cq++) {
                    var w = vals[cq][nr];
                    if (three && !(w[2] > 0)) behind = true;
                    cs.push([w[0], w[1]]);
                }
                if (behind) { out.push({ error: "a corner is behind the camera" }); continue; }
                var e = { size: [sizes[nr][0], sizes[nr][1]], corners: corners ? cs.slice(0, 4) : null, line: null, ends: null };
                if (lh > 0) {
                    var a = cs[cs.length - 2], b = cs[cs.length - 1];
                    e.ends = [a, b];
                    e.line = Math.sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1]));
                }
                out.push(e);
            }
            return out;
        }
        function _underKind(L) {
            if (L instanceof TextLayer) return "text";
            var c = String(AE.safeGet(function () { return L.comment; }, ""));
            if (/(?:^|\\s)lineh=[0-9]/.test(c)) return "page";
            return null;
        }
        // Seen in the picture: not a guide layer (it never renders) nor a layer used as a track matte (it shows
        // nothing itself), its eye on, inside its in and out points, its opacity above 0.
        function _visibleOn(L, t) {
            if (AE.safeGet(function () { return L.guideLayer; }, false) === true) return false;
            if (AE.safeGet(function () { return L.isTrackMatte; }, false) === true) return false;
            if (AE.safeGet(function () { return L.enabled; }, true) === false) return false;
            return AE.safeGet(function () { return _visibleAt(L, t); }, false) === true;
        }
        function _underThings(capIdx) {
            var out = [];
            for (var ui = 1; ui <= comp.numLayers; ui++) {
                var UL = AE.safeGet(function () { return comp.layer(ui); }, null);
                if (!UL || capIdx["i" + ui]) continue;
                var kind = _underKind(UL);
                if (kind) out.push({ L: UL, P: comp, kind: kind, nest: null, via: null });
                var US = AE.safeGet(function () { return UL.source; }, null);
                if (kind === "page" || !US || !(US instanceof CompItem)) continue;
                var nv = null;
                for (var di = 1; di <= AE.safeGet(function () { return US.numLayers; }, 0); di++) {
                    var DL = AE.safeGet(function () { return US.layer(di); }, null);
                    var dk = DL ? _underKind(DL) : null;
                    if (!dk) continue;
                    if (nv === null) nv = _viaOf(UL);
                    out.push({ L: DL, P: US, kind: dk, nest: UL, via: nv });
                }
            }
            return out;
        }
        function _underCaptions() {
            var capIdx = {};
            var times = [];
            var seen = {};
            for (var ci = 0; ci < _caps.layers.length; ci++) {
                var CLy = _caps.layers[ci];
                if (typeof CLy.index === "number") capIdx["i" + CLy.index] = true;
                var sts = CLy.stretches || [];
                for (var sj = 0; sj < sts.length; sj++) {
                    var sms = sts[sj].samples || [];
                    for (var sk = 0; sk < sms.length; sk++) {
                        sms[sk].under = [];
                        sms[sk].notChecked = [];
                        if (sms[sk].box && !seen["f" + sms[sk].frame]) { seen["f" + sms[sk].frame] = true; times.push(sms[sk].frame); }
                    }
                }
            }
            times.sort(function (a, b) { return a - b; });
            var things = _underThings(capIdx);
            // Per thing and sample frame: its box and line height in the checked comp, or why not.
            var got = {};
            var byComp = [];
            for (var hi = 0; hi < things.length; hi++) {
                var H = things[hi];
                H.at = {};
                H.need = [];
                for (var tj = 0; tj < times.length; tj++) {
                    var ts = (times[tj] + _capPick) * _fd;
                    if (H.nest === null) {
                        if (_visibleOn(H.L, ts)) H.need.push({ frame: times[tj], t: ts, tc: ts });
                        continue;
                    }
                    if (!_visibleOn(H.nest, ts)) continue;
                    var tm = H.via.unmap(ts);
                    if (!_visibleOn(H.L, tm)) continue;
                    var why = null;
                    if (H.via.remapped) why = 'its layer "' + H.nest.name + '" has time remapping';
                    else if (AE.safeGet(function () { return H.nest.threeDLayer; }, false)) why = 'its layer "' + H.nest.name + '" is 3D';
                    else if (AE.safeGet(function () { return H.nest.collapseTransformation; }, false)) why = 'its layer "' + H.nest.name + '" collapses transformations';
                    if (why !== null) { H.at["f" + times[tj]] = { error: why }; continue; }
                    H.need.push({ frame: times[tj], t: tm, tc: ts });
                }
                if (H.need.length === 0) continue;
                var bucket = null;
                for (var bj = 0; bj < byComp.length; bj++) if (byComp[bj].P === H.P) bucket = byComp[bj];
                if (bucket === null) { bucket = { P: H.P, things: [] }; byComp.push(bucket); }
                bucket.things.push(H);
            }
            for (var pc = 0; pc < byComp.length; pc++) {
                var B = byComp[pc];
                try {
                    _withNull(B.P, _underNullName, _underRemoveErrors, function (pos) {
                        for (var bt = 0; bt < B.things.length; bt++) {
                            var T = B.things[bt];
                            var three = AE.safeGet(function () { return T.L.threeDLayer; }, false) === true;
                            var lh = null;
                            if (T.kind === "page") lh = _linehOf(T.L);
                            else lh = AE.safeGet(function () { return Number(T.L.property("ADBE Text Properties").property("ADBE Text Document").valueAtTime(T.need[0].t, false).fontSize); }, null);
                            var ts = [];
                            for (var nt = 0; nt < T.need.length; nt++) ts.push(T.need[nt].t);
                            var seen = _pageLines(pos, T.L, lh, three, ts, true);
                            for (var nr = 0; nr < T.need.length; nr++) {
                                var N = T.need[nr];
                                var g = seen[nr];
                                if (g.error) {
                                    // Nothing of it shows: nothing lies under the caption (not a reason to list it).
                                    if (/nothing of it shows/.test(g.error)) continue;
                                    T.at["f" + N.frame] = { error: g.error };
                                    continue;
                                }
                                var cs = g.corners.slice(0);
                                if (g.ends) { cs.push(g.ends[0]); cs.push(g.ends[1]); }
                                if (T.nest !== null) {
                                    var mapped = [];
                                    for (var cq = 0; cq < cs.length; cq++) {
                                        var m = _toComp2D(T.nest, cs[cq], N.tc);
                                        if (m === null) break;
                                        mapped.push(m);
                                    }
                                    if (mapped.length < cs.length) { T.at["f" + N.frame] = { error: 'its layer "' + T.nest.name + '" is 3D or has a 3D parent' }; continue; }
                                    cs = mapped;
                                }
                                var bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
                                for (var cc = 0; cc < 4; cc++) {
                                    if (cs[cc][0] < bx0) bx0 = cs[cc][0];
                                    if (cs[cc][0] > bx1) bx1 = cs[cc][0];
                                    if (cs[cc][1] < by0) by0 = cs[cc][1];
                                    if (cs[cc][1] > by1) by1 = cs[cc][1];
                                }
                                var rec = { box: [bx0, by0, bx1, by1] };
                                if (cs.length === 6) {
                                    var lx = cs[5][0] - cs[4][0];
                                    var ly = cs[5][1] - cs[4][1];
                                    rec.lineHeightPx = _r1(Math.sqrt(lx * lx + ly * ly));
                                }
                                T.at["f" + N.frame] = rec;
                            }
                        }
                    });
                } catch (eU) {
                    for (var fe = 0; fe < B.things.length; fe++) {
                        for (var fq = 0; fq < B.things[fe].need.length; fq++) {
                            var fk = "f" + B.things[fe].need[fq].frame;
                            if (!B.things[fe].at[fk]) B.things[fe].at[fk] = { error: "its box could not be projected: " + AE.errText(eU) };
                        }
                    }
                }
            }
            // Each sample: the things whose box overlaps the caption's, as a share of the caption's box.
            for (var ck = 0; ck < _caps.layers.length; ck++) {
                var sts2 = _caps.layers[ck].stretches || [];
                for (var s2 = 0; s2 < sts2.length; s2++) {
                    var sms2 = sts2[s2].samples || [];
                    for (var s3 = 0; s3 < sms2.length; s3++) {
                        var S = sms2[s3];
                        if (!S.box) continue;
                        var area = Math.max(0, S.box.x1 - S.box.x0) * Math.max(0, S.box.y1 - S.box.y0);
                        for (var th = 0; th < things.length; th++) {
                            var Tg = things[th];
                            var r = Tg.at["f" + S.frame];
                            if (!r) continue;
                            if (r.error) { S.notChecked.push({ layer: Tg.L.name, via: Tg.nest !== null ? Tg.nest.name : null, reason: r.error }); continue; }
                            var ix = Math.min(S.box.x1, r.box[2]) - Math.max(S.box.x0, r.box[0]);
                            var iy = Math.min(S.box.y1, r.box[3]) - Math.max(S.box.y0, r.box[1]);
                            if (!(ix > 0 && iy > 0) || !(area > 0)) continue;
                            var u = { layer: Tg.L.name, via: Tg.nest !== null ? Tg.nest.name : null, kind: Tg.kind, overlap: Math.round(ix * iy / area * 1000) / 1000,
                                box: { x0: _r1(r.box[0]), y0: _r1(r.box[1]), x1: _r1(r.box[2]), y1: _r1(r.box[3]) } };
                            if (typeof r.lineHeightPx === "number") u.lineHeightPx = r.lineHeightPx;
                            S.under.push(u);
                        }
                    }
                }
            }
            _caps.removeErrors = _underRemoveErrors;
        }
        if (_caps !== null) _underCaptions();

        // Expressions in error, in this comp and every comp nested in it, each once.
        var _expr = { compsWalked: 0, propertiesVisited: 0, total: 0, errors: [], truncated: false };
        function _exprWalk(group, path, layerRef) {
            var n = AE.safeGet(function () { return group.numProperties; }, 0);
            for (var i = 1; i <= n; i++) {
                if (_expr.propertiesVisited >= _o.maxProperties) { _expr.truncated = true; return; }
                var p = AE.safeGet(function () { return group.property(i); }, null);
                if (!p) continue;
                _expr.propertiesVisited++;
                var name = AE.safeGet(function () { return p.name; }, "?");
                if (AE.safeGet(function () { return p.propertyType; }, null) === PropertyType.PROPERTY) {
                    if (!AE.safeGet(function () { return p.canSetExpression && p.expressionEnabled && p.expression !== ""; }, false)) continue;
                    var msg = AE.safeGet(function () { return p.expressionError; }, "");
                    if (!msg) continue;
                    _expr.total++;
                    if (_expr.errors.length < _o.maxItems) {
                        _expr.errors.push({ comp: layerRef.comp, layer: layerRef.layer, index: layerRef.index, property: path + name, error: "" + msg });
                    }
                } else {
                    _exprWalk(p, path + name + " > ", layerRef);
                }
            }
        }
        var _queue = [comp];
        var _seen = {};
        while (_queue.length > 0 && !_expr.truncated) {
            var C = _queue.shift();
            if (_seen["c" + C.id]) continue;
            _seen["c" + C.id] = true;
            _expr.compsWalked++;
            for (var xi = 1; xi <= C.numLayers; xi++) {
                var XL = C.layer(xi);
                _exprWalk(XL, "", { comp: C.name, layer: XL.name, index: XL.index });
                var src = AE.safeGet(function () { return XL.source; }, null);
                if (src && src instanceof CompItem && !_seen["c" + src.id]) _queue.push(src);
            }
        }

        var _structure = {
            ok: true,
            bounds: _bounds,
            fonts: _listMissingFonts(),
            footage: _listMissingFootage(),
            nestedCompIds: (function () { var ids = []; for (var k in _seen) { if (_seen.hasOwnProperty(k)) ids.push(Number(k.substring(1))); } return ids; })(),
            expressions: _expr,
            idle: _idle
        };
        if (_caps !== null) _structure.captions = _caps;
        if (_reading !== null) _structure.reading = _reading;
        return _structure;
    `;
}
