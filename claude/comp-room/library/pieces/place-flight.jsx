// piece: place-flight
// name: A camera that flies from one thing to the next in a place
// does: Flies a two-node camera through a lit Classic 3D place on stacked control nulls: it moves through named stations by a list of legs timed in seconds, lands on each with a long ease, rests there with a slow creep, can swing wide through one roving key and hop over something on the way, and keeps its focus locked on the thing it looks at, with depth of field on so what is far goes soft. Each rest is a marker on the camera saying which station it is and what is read there.
// use it for: the camera of a place: going from the thing being talked about to the next one, landing and resting long enough to read it; not a cutaway beat's push-in on one object
// job: move-camera; support: add-depth, hand-over
// provides: camera: travel; camera: depth-of-field; camera: focus-lock; depth: parallax
// works with: piece-place, piece-place-things, piece-place-states, 02-camera-null-rig-and-depth-spacing, 04-eased-camera-move-with-overlapping-null-keys
// renderer: classic
// call: PCS.placeFlight(pl, { stations, legs, hops, things, zoom, aperture, blur })
// option pl: what PCS.place returned
// option stations: { <id>: { eye, look, focus, reads } }: eye, where the camera is [x, y, z]; look, the point it looks at; focus, a point or a layer it focuses on (default its look; a layer is focused at its middle, and followed if it moves; held exactly for the whole rest, however near); reads, the layer read at this station (named in its rest's marker)
// option legs: [{ to, arrive, travel, via, creep, fast }], in order: to, a station id; arrive, when it lands, in seconds; travel, seconds the move takes (the first leg's 0: the opening view); via { eye, look }, one roving key halfway, so the move swings wide through it; creep [dx, dy, dz], how far the eye drifts while it rests after landing (default [0, -4, 30]); fast, true for a whip meant to smear: its leg gives neither warning (too fast, passing close)
// option hops: [{ t, dur, by }]: a rise and fall of the eye by [x, y, z] from t over dur seconds, on top of the path (default none)
// option things: the place's things, as placeBuild returns them (an object of layers, placeLie's { layer, point } taken by its layer) or an array of layers; pass them, and the pages you added, so each leg is measured for passing close to a thing (see the note on a leg that passes close). Default none: nothing is measured that way
// option zoom: the camera's zoom (default 1400)
// option aperture: its aperture (default 55); blur: its blur level in percent (default 100)
// returns: { camera, rigA, rigB, look, focus, rests: [{ id, from, to, reads }], legs: [{ from, to, travel, picture, thing, crossing }] }: the camera 'P camera', the nulls P_RIG_A (the path), P_RIG_B (the hops), P_LOOK and P_FOCUS, the rests in order (reads is the layer, or null), and each leg after the first with picture, the most its picture moves in one frame (see the note on a leg too fast), and thing and crossing, the thing it passes fastest (its name, or null with no things) and how fast it crosses the frame (see the note on a leg that passes close)
// example:
//   var pl = PCS.place({ name: 'PLACE 1', duration: 6, replace: true });
//   var page = PCS.placeStand(pl, { name: 'notes', src: notesComp, at: [0, 1500], width: 760 });
//   var fl = PCS.placeFlight(pl, {
//     stations: { wide: { eye: [0, -1050, -900], look: [0, -80, 1400] }, notes: { eye: [0, -360, 300], look: [0, -260, 1500], focus: page, reads: page } },
//     legs: [{ to: 'wide', arrive: 0, travel: 0 }, { to: 'notes', arrive: 2, travel: 1.2, via: { eye: [700, -900, -300], look: [200, -150, 1300] } }],
//     hops: [{ t: 1.2, dur: 0.5, by: [0, -200, 0] }]
//   });
// note: each leg keys the eye and the look at arrive - travel (where the last rest left them) and at arrive (the new station), easing 60 out and 85 in; between an arrival and the next departure the eye creeps, easing 50/50. The focus null moves over the leg's last 6 frames, by an expression on P_FOCUS.
// note: the camera's position is P_RIG_A plus P_RIG_B and its point of interest P_LOOK, by expression; its focus distance is P_FOCUS's depth along the view, so whatever P_FOCUS sits on is sharp. While travelling only, it is kept from falling under half the distance to the look, eased in over a leg's first 6 frames and out over its last 6 (a leg under 12 frames: over half of it each), so it is the same at both ends of a leg as at the rests: P_FOCUS holds the last station's focus until the leg's last 6 frames, and a point the camera flies past would read 0 or less and blur the whole frame. During a rest the station's own focus holds exactly, a near one too.
// note: rest markers: on 'P camera', one per leg after the first, from its arrive to the next leg's departure (the last to the comp's end), comment 'rest <id>' or 'rest <id> reads=<layer name>'.
// note: a leg too fast to read warns (PCS.warnings), naming it '<from id> to <to id>', its travel and the time it suggests; it changes no key. The measure is picture: in each frame of the leg, how far the view turns plus how far the eye moves in distances to the look, as a share of the frame's height seen as an angle (from the zoom), over each leg's travel with its via and any hop in it (the rests are not measured). Over 0.3 in one frame the picture smears: a leg of 0.63 s flown from high over a table to its far end measured 0.38 and rendered as a smear; a second of 0.63 s, up from low beside the table, smeared too and measures 0.43 to 0.47 depending on where it looked. The example place's proof legs run at 0.07 to 0.13, and the time suggested brings a leg to about 0.2 (the two fast legs above, flown at the times suggested, measure 0.19, the leg over the table, and 0.21, the leg up from low), read from the path without its hops, which keep their own times; when a hop alone sets the pace the warning says so. Give the leg that time by leaving earlier, or cut to the station; a via swings the path and does not slow it. A short hop between two stations close together (its whole move under 0.3) never warns, however brief.
// note: a leg that passes close to a thing warns too (PCS.warnings), naming the leg and each thing over the limit with its figure, worst first, and a time for the leg; it changes no key, and fast: true silences it. The measure is crossing: in each frame of the leg, how far the points of a 5 x 5 grid over what the thing shows move on screen (the fastest of those inside the frame in that frame and the one before), as a share of the frame's height, while half the grid or more is in the frame; the figure is the most it keeps up for three frames in a row, so a thing that flicks out past the frame's edge in a frame or two is not counted. Over 0.07 it streaks: rendered in the example place, a cut-out moving 0.061 of the height in a frame read and one moving 0.073 was a smear. A leg of 40 frames flown low over the table past a cut-out 400 high, from eye [-60, -1350, 1250] to [-60, -760, 3950] by a via at [0, -1500, 3100], measures 0.087 and streaks it through the bottom of the frame; at 3 s it measures 0.05 and reads. Each thing is measured over what it shows when the leg lands: one that has not begun to grow or rise by then is not measured for that leg. Only things that stand are measured (placeStand, placeProp): a lying thing is the floor the camera flies over, and a near prop is soft at the lens's edge by design. The time it suggests is the leg's time scaled to bring it to 0.05, under the limit (the 40-frame leg above, flown at the 2.4 s suggested, measures 0.06). Raise the path over the thing (a via or a hop), pass further from it, or give the leg that time. The example place's legs measure 0.018 to 0.066.
// note: it throws, before making any layer, when a leg names an unknown station, when a leg leaves before the one before it arrives (naming both), when a leg after the first has no travel, when a hop has no dur (0 or less), overlaps another hop or spans a leg's arrive (the camera would be off the station's eye as it lands), when things names a layer that is not in the comp, or when the comp already has a flight. Should a measure throw after its nulls are made, they are removed again before the error goes on.
// note: the nulls and the camera go on top of the stack, over the vignette: they take no light, so they never sit between the lights and the things. The comp's motion blur (the place sets it) blurs the move.
// note: default distances are for a comp 1080 wide, and scale by its width / 1080.
// ---
PCS.need('place');
PCS.placeFlight = function (pl, o) {
  o = o || {}; var comp = pl.comp; var k = comp.width / 1080; var fr = comp.frameDuration;
  var dflt = function (v, d) { return (v === undefined || v === null) ? d : v; };
  var st = o.stations || {}; var legs = o.legs || [];
  // validation first: nothing is made until the whole flight is known to be sound
  if (!legs.length) { throw new Error('placeFlight: legs is empty'); }
  for (var c = 1; c <= comp.numLayers; c++) {
    var nm = comp.layer(c).name;
    if (nm === 'P camera' || nm === 'P_RIG_A' || nm === 'P_RIG_B' || nm === 'P_LOOK' || nm === 'P_FOCUS') { throw new Error('placeFlight: "' + comp.name + '" already has a flight (a layer named ' + nm + ')'); }
  }
  for (var v = 0; v < legs.length; v++) {
    var lg = legs[v];
    if (!st.hasOwnProperty(lg.to) || !st[lg.to] || !st[lg.to].eye || !st[lg.to].look) { throw new Error('placeFlight: leg ' + (v + 1) + ' goes to "' + lg.to + '", which is no station with an eye and a look'); }
    if (v === 0) { continue; }
    var travel = dflt(lg.travel, 0);
    if (!(travel > 0)) { throw new Error('placeFlight: the leg to "' + lg.to + '" has no travel; only the first leg may have none'); }
    if (lg.arrive - travel < legs[v - 1].arrive - 0.0005) {
      throw new Error('placeFlight: the leg to "' + lg.to + '" leaves at ' + (lg.arrive - travel) + ' s, before the leg to "' + legs[v - 1].to + '" arrives at ' + legs[v - 1].arrive + ' s');
    }
  }
  var hops = (o.hops || []).slice(0); hops.sort(function (a, b) { return a.t - b.t; });
  for (var hv = 0; hv < hops.length; hv++) {
    var hp = hops[hv]; var hName = 'placeFlight: the hop at ' + hp.t + ' s';
    if (!(hp.dur > 0)) { throw new Error(hName + ' has dur ' + hp.dur + '; a hop takes a dur over 0'); }
    if (hv && hp.t < hops[hv - 1].t + hops[hv - 1].dur - 0.0005) { throw new Error(hName + ' starts before the hop at ' + hops[hv - 1].t + ' s ends at ' + (hops[hv - 1].t + hops[hv - 1].dur) + ' s; hops do not overlap'); }
    for (var ha = 0; ha < legs.length; ha++) {
      if (hp.t < legs[ha].arrive - 0.0005 && hp.t + hp.dur > legs[ha].arrive + 0.0005) { throw new Error(hName + ' runs to ' + (hp.t + hp.dur) + ' s, over the leg to "' + legs[ha].to + '" arriving at ' + legs[ha].arrive + ' s; a hop ends by the arrival, so the camera lands on the station\'s eye'); }
    }
  }
  var list = PCS.placeView.list(o.things || [], comp, 'placeFlight');   // the things a leg may pass close to
  var add = function (a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; };
  var creepOf = function (lg) { return lg.creep || [0, -4 * k, 30 * k]; };
  var focusOf = function (s) { return dflt(s.focus, s.look); };
  // key rows [time, value, ease out, ease in]; a row at the time of the one before it merges into it
  var push = function (rows, t, val, out, inn) {
    var last = rows[rows.length - 1];
    if (last && Math.abs(last[0] - t) < fr / 2) { last[1] = val; last[2] = out; return; }
    rows.push([t, val, out, inn]);
  };
  var keyRows = function (p, rows) {
    while (p.numKeys > 0) { p.removeKey(1); }
    for (var i = 0; i < rows.length; i++) { p.setValueAtTime(rows[i][0], rows[i][1]); }
    var B = KeyframeInterpolationType.BEZIER;
    for (var j = 1; j <= p.numKeys; j++) {
      var row = rows[j - 1];
      p.setInterpolationTypeAtKey(j, B, B);
      p.setTemporalEaseAtKey(j, [new KeyframeEase(0, Math.max(0.1, row[3]))], [new KeyframeEase(0, Math.max(0.1, row[2]))]);
      p.setSpatialAutoBezierAtKey(j, false); p.setSpatialTangentsAtKey(j, [0, 0, 0], [0, 0, 0]);
    }
  };
  // one roving key: the move passes through it on its way, without stopping, and swings wide
  var rove = function (p, t, val) {
    p.setValueAtTime(t, val); var j = p.nearestKeyIndex(t); var B = KeyframeInterpolationType.BEZIER;
    p.setInterpolationTypeAtKey(j, B, B); p.setSpatialAutoBezierAtKey(j, true);
    try { p.setRovingAtKey(j, true); } catch (e) { PCS.warnings.push('placeFlight: the key at ' + t + ' s could not rove: ' + e.toString()); }
  };
  var eyeRows = []; var lookRows = []; var rests = []; var end = comp.duration;
  for (var i = 0; i < legs.length; i++) {
    var s = st[legs[i].to]; var arrive = legs[i].arrive;
    if (i > 0) {
      var ps = st[legs[i - 1].to]; var dep = arrive - legs[i].travel;
      var rested = dep - legs[i - 1].arrive >= fr / 2;   // with no rest between the legs there is no creep
      push(eyeRows, dep, rested ? add(ps.eye, creepOf(legs[i - 1])) : ps.eye, 60, 50); push(lookRows, dep, ps.look, 60, 50);
    }
    push(eyeRows, arrive, s.eye, 50, 85); push(lookRows, arrive, s.look, 50, 85);
    if (i > 0) {
      var to = (i + 1 < legs.length) ? legs[i + 1].arrive - legs[i + 1].travel : end;
      rests.push({ id: legs[i].to, from: arrive, to: to, reads: s.reads || null });
    }
  }
  var lastLeg = legs[legs.length - 1];
  if (end > lastLeg.arrive + fr / 2) { push(eyeRows, end, add(st[lastLeg.to].eye, creepOf(lastLeg)), 50, 50); push(lookRows, end, st[lastLeg.to].look, 50, 50); }
  // the nulls: the path, the hops on top of it, the look and the focus
  var made = function (name, p) {
    var N = comp.layers.addNull(); rig.push(N); N.name = name; N.threeDLayer = true;
    PCS.TG(N).property('ADBE Anchor Point').setValue([0, 0, 0]); PCS.TG(N).property('ADBE Position').setValue(p);
    return N;
  };
  var first = st[legs[0].to]; var f0 = focusOf(first); var rig = [];
  // everything made from here on is removed again if anything throws, so a retry does not find half a flight
  try {
    var rigA = made('P_RIG_A', first.eye); var rigB = made('P_RIG_B', [0, 0, 0]); var look = made('P_LOOK', first.look);
    var focus = made('P_FOCUS', (f0 instanceof Array) ? f0 : first.look);
    keyRows(PCS.TG(rigA).property('ADBE Position'), eyeRows); keyRows(PCS.TG(look).property('ADBE Position'), lookRows);
    for (var r = 1; r < legs.length; r++) {
      var via = legs[r].via; if (!via) { continue; }
      var mid = legs[r].arrive - legs[r].travel / 2;
      if (via.eye) { rove(PCS.TG(rigA).property('ADBE Position'), mid, via.eye); }
      if (via.look) { rove(PCS.TG(look).property('ADBE Position'), mid, via.look); }
    }
    // the hops: up by 'by' halfway, back to nothing at the end
    if (hops.length) {
      var hopRows = [];
      for (var h = 0; h < hops.length; h++) {
        push(hopRows, hops[h].t, [0, 0, 0], 50, 50); push(hopRows, hops[h].t + hops[h].dur / 2, hops[h].by, 50, 50); push(hopRows, hops[h].t + hops[h].dur, [0, 0, 0], 50, 50);
      }
      keyRows(PCS.TG(rigB).property('ADBE Position'), hopRows);
    }
    // a leg too fast to read: in each frame of the leg, how far the view turns plus how far the eye moves in look distances,
    // as a share of the frame's height seen as an angle (from the zoom); past FAST of it in one frame the picture smears.
    // The time it suggests brings the leg to EASY, as the example place's legs run. It reads the keyed path (vias and hops
    // too), warns and changes nothing.
    var FAST = 0.3; var EASY = 0.2; var fov = 2 * Math.atan(comp.height / 2 / dflt(o.zoom, 1400 * k));
    var PA = PCS.TG(rigA).property('ADBE Position'); var PB = PCS.TG(rigB).property('ADBE Position'); var PK = PCS.TG(look).property('ADBE Position');
    var sub = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; };
    var len = function (a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); };
    // hops: true reads the eye with the hops on P_RIG_B (what the picture does); false, the path alone (what leaving earlier slows:
    // hops are keyed at their own times and do not stretch with the leg)
    var viewAt = function (tm, hops) { var e0 = hops ? add(PA.valueAtTime(tm, false), PB.valueAtTime(tm, false)) : PA.valueAtTime(tm, false); return { e: e0, v: sub(PK.valueAtTime(tm, false), e0) }; };
    var peakOf = function (t0, t1, hops) {
      var pk = 0;
      for (var ft = t0; ft < t1 - 0.0005; ft += fr) {
        var VA = viewAt(ft, hops); var VB = viewAt(ft + fr, hops); var da = len(VA.v); var db = len(VB.v);
        var cs = (VA.v[0] * VB.v[0] + VA.v[1] * VB.v[1] + VA.v[2] * VB.v[2]) / Math.max(1e-9, da * db);
        var turn = Math.acos(Math.max(-1, Math.min(1, cs))); var moved = len(sub(VB.e, VA.e)) / Math.max(1e-9, Math.min(da, db));
        pk = Math.max(pk, (turn + moved) / fov);
      }
      return pk;
    };
    var r2 = function (x) { return Math.round(x * 100) / 100; }; var r3 = function (x) { return Math.round(x * 1000) / 1000; }; var pace = [];
    for (var fv = 1; fv < legs.length; fv++) {
      var lt0 = legs[fv].arrive - legs[fv].travel; var peak = peakOf(lt0, legs[fv].arrive, true);
      pace.push({ from: legs[fv - 1].to, to: legs[fv].to, travel: legs[fv].travel, picture: r2(peak) });
      if (peak > FAST && !legs[fv].fast) {
        var said = 'placeFlight: the leg ' + legs[fv - 1].to + ' to ' + legs[fv].to + ' travels in ' + r2(legs[fv].travel) + ' s and its picture moves ' + r2(peak) + ' of the frame\'s height in one frame (over ' + FAST + ', it reads as a smear): ';
        var path = peakOf(lt0, legs[fv].arrive, false);
        if (path > FAST) {
          // the time from the path alone: a hop keeps its own times when the leg leaves earlier
          var need = Math.ceil(10 * legs[fv].travel * path / EASY - 0.0001) / 10;
          said += 'give it at least ' + need + ' s (leave earlier), or cut to the station' + (peak > path + 0.005 ? ', and give a hop in it more time' : '');
        } else {
          said += 'its path alone moves ' + r2(path) + ', so a hop in it sets the pace: give the hop more time or move it out of the leg, or cut to the station';
        }
        PCS.warnings.push(said + '; fast: true on the leg keeps it as a whip');
      }
    }
    // A leg that passes close to a thing (crossing): in each frame of the leg, how far the points of a 5 x 5 grid over what
    // the thing shows move on screen (the fastest of those inside the frame in that frame and the one before), as a share
    // of the frame's height, counted while half the grid or more is in the frame; the figure is the most it keeps up for
    // HOLD frames in a row. Past CROSS it streaks. Measured in renders of the example place: a cut-out moving 0.061 of the
    // height in a frame still read, one moving 0.073 was a smear; a thing that streaks for a frame or two as it leaves the
    // frame's edge is not counted, one that streaks for three frames or more is. Things that stand only (placeStand,
    // placeProp): a lying thing is the floor the camera flies over, and a near prop is soft at the lens's edge by design.
    // Read from the keyed path, the hops included, through the camera's own projection; it warns and changes nothing.
    var CROSS = 0.07; var CALM = 0.05; var HOLD = 3; var GRID = 5; var VIEW = PCS.placeView; var W = comp.width; var H = comp.height; var zm = dflt(o.zoom, 1400 * k);
    var made2 = [];
    var inside = function (q) { return q[2] > 20 * k && q[0] >= 0 && q[0] <= W && q[1] >= 0 && q[1] <= H; };
    try {
      var grids = [];
      for (var gi = 0; gi < list.length; gi++) {
        var GL = list[gi].layer; var words = ' ' + (GL.comment || '') + ' ';
        if (words.indexOf(' place=stand ') < 0 && words.indexOf(' place=prop ') < 0) { continue; }
        if (words.indexOf(' near=1 ') >= 0) { continue; }
        var GN = comp.layers.addNull(); made2.push(GN); GN.threeDLayer = true; GN.parent = GL; PCS.zero(GN);
        PCS.TG(GN).property('ADBE Anchor Point').setValue([0, 0, 0]); PCS.TG(GN).property('ADBE Position').setValue([0, 0, 0]); PCS.TG(GN).property('ADBE Scale').setValue([100, 100, 100]);
        grids.push({ name: list[gi].name, layer: GL, fx: GN.property('ADBE Effect Parade') });
      }
      var NP = GRID * GRID;
      for (var cl = 1; cl < legs.length; cl++) {
        var c0 = legs[cl].arrive - legs[cl].travel; var c1 = legs[cl].arrive; var worst = { thing: null, crossing: 0 }; var over = [];
        for (var gj = 0; gj < grids.length; gj++) {
          var G = grids[gj];
          // the grid over what it shows when the camera lands: a thing part way through growing or rising is read as
          // far as it shows then, and one that shows nothing yet at the landing is not measured for this leg
          var sr = VIEW.shown(G.layer, c1);
          if (!(sr.share > 0)) { continue; }
          while (G.fx.numProperties) { G.fx.property(1).remove(); }
          for (var py = 0; py < GRID; py++) {
            for (var px = 0; px < GRID; px++) {
              var gx = sr.rect[0] + (sr.rect[2] - sr.rect[0]) * px / (GRID - 1); var gy = sr.rect[1] + (sr.rect[3] - sr.rect[1]) * py / (GRID - 1);
              G.fx.addProperty('ADBE Point3D Control').property(1).expression = 'toWorld([' + gx + ', ' + gy + ', 0])';
            }
          }
          // its points in the place: read at both ends of the leg, and every frame only when it moves
          var ends = [[], []];
          for (var pi = 1; pi <= NP; pi++) { ends[0].push(G.fx.property(pi).property(1).valueAtTime(c0, false)); ends[1].push(G.fx.property(pi).property(1).valueAtTime(c1, false)); }
          var still = true;
          for (var ps = 0; ps < NP && still; ps++) { if (len(sub(ends[0][ps], ends[1][ps])) > 0.5) { still = false; } }
          var speeds = []; var prev = null; var prevIn = 0;
          for (var ct = c0; ct < c1 + fr / 2; ct += fr) {
            var seen = viewAt(ct, true); var lk = PK.valueAtTime(ct, false); var now = []; var nowIn = 0;
            for (var pj = 1; pj <= NP; pj++) {
              var q2 = VIEW.project(seen.e, lk, zm, W, H, still ? ends[0][pj - 1] : G.fx.property(pj).property(1).valueAtTime(ct, false));
              now.push(q2); if (inside(q2)) { nowIn++; }
            }
            if (prev) {
              var sp = -1;   // -1: under half of it in the frame, not counted
              if (2 * prevIn >= NP && 2 * nowIn >= NP) {
                sp = 0;
                for (var pk2 = 0; pk2 < NP; pk2++) {
                  if (!inside(prev[pk2]) || !inside(now[pk2])) { continue; }   // coming into the frame or going out of it
                  sp = Math.max(sp, Math.sqrt(Math.pow(now[pk2][0] - prev[pk2][0], 2) + Math.pow(now[pk2][1] - prev[pk2][1], 2)) / H);
                }
              }
              speeds.push(sp);
            }
            prev = now; prevIn = nowIn;
          }
          // what it keeps up: the slowest of HOLD frames in a row, at its most
          var held = 0;
          for (var hs = 0; hs + HOLD <= speeds.length; hs++) {
            var lo = Infinity; for (var hk = hs; hk < hs + HOLD; hk++) { lo = Math.min(lo, speeds[hk]); }
            held = Math.max(held, lo);
          }
          if (held > worst.crossing) { worst = { thing: G.name, crossing: held }; }
          if (held > CROSS) { over.push({ name: G.name, crossing: held }); }
        }
        pace[cl - 1].thing = worst.thing; pace[cl - 1].crossing = r3(worst.crossing);
        if (over.length && !legs[cl].fast) {
          over.sort(function (a, b) { return b.crossing - a.crossing; });
          var named = []; for (var on = 0; on < over.length; on++) { named.push('"' + over[on].name + '" ' + over[on].crossing.toFixed(3)); }
          var needC = Math.ceil(10 * legs[cl].travel * over[0].crossing / CALM - 0.0001) / 10;
          PCS.warnings.push('placeFlight: the leg ' + legs[cl - 1].to + ' to ' + legs[cl].to + ' passes close to ' + named.join(', ') + ' (the share of the frame\'s height it crosses in a frame, kept up for ' + HOLD + ' frames; over ' + CROSS + ' it streaks): raise the path over it, pass further from it, or give the leg more time (about ' + needC + ' s, leaving earlier); fast: true on the leg keeps it as a whip');
        }
      }
    } finally {
      for (var dm = made2.length - 1; dm >= 0; dm--) {
        try { var dsrc = made2[dm].source; made2[dm].remove(); if (dsrc && dsrc.usedIn.length === 0) { dsrc.remove(); } } catch (eD) {}
      }
    }
    // the focus: each station's point, or its layer's middle followed live; it moves over the leg's last 6 frames
    var spec = function (f) {
      if (f instanceof Array) { return '[' + f[0] + ', ' + f[1] + ', ' + f[2] + ']'; }
      var at = (f.source && f.source.width) ? '[' + f.source.width / 2 + ', ' + f.source.height / 2 + ', 0]' : PCS.ref(f) + '.transform.anchorPoint';
      return PCS.ref(f) + '.toWorld(' + at + ')';
    };
    var ex = 'function at(i) {\n';
    for (var li = 0; li < legs.length; li++) { ex += '  if (i == ' + li + ') { return ' + spec(focusOf(st[legs[li].to])) + '; }\n'; }
    ex += '  return value;\n}\nvar w = [';
    for (var q = 0; q < legs.length; q++) {
      var t1 = legs[q].arrive; var t0 = q ? Math.max(t1 - 6 * fr, t1 - legs[q].travel) : t1;
      ex += (q ? ', ' : '') + '[' + t0 + ', ' + t1 + ']';
    }
    ex += '];\nvar v = at(0);\nfor (var i = 1; i < w.length; i++) { if (time >= w[i][0]) { v = (w[i][1] > w[i][0]) ? ease(time, w[i][0], w[i][1], at(i - 1), at(i)) : at(i); } }\nv;';
    PCS.TG(focus).property('ADBE Position').expression = ex;
    // the camera: two nodes, on the rig; depth of field on, its focus on P_FOCUS
    var cam = comp.layers.addCamera('P camera', [comp.width / 2, comp.height / 2]); rig.push(cam); cam.name = 'P camera';
    cam.autoOrient = AutoOrientType.CAMERA_OR_POINT_OF_INTEREST;
    PCS.TG(cam).property('ADBE Position').expression = 'thisComp.layer("P_RIG_A").transform.position + thisComp.layer("P_RIG_B").transform.position';
    PCS.TG(cam).property('ADBE Anchor Point').expression = 'thisComp.layer("P_LOOK").transform.position';
    var CO = cam.property('ADBE Camera Options Group');
    CO.property('ADBE Camera Zoom').setValue(dflt(o.zoom, 1400 * k)); CO.property('ADBE Camera Depth of Field').setValue(1);
    CO.property('ADBE Camera Aperture').setValue(dflt(o.aperture, 55 * k)); CO.property('ADBE Camera Blur Level').setValue(dflt(o.blur, 100));
    // the focus distance: P_FOCUS's depth along the view; while travelling (s over 0) never under half the look's distance
    var fx = 'var c = transform.position, l = transform.pointOfInterest - c, f = thisComp.layer("P_FOCUS").transform.position - c, d = dot(f, normalize(l)), s = 0;\nvar w = [';
    for (var tw = 1; tw < legs.length; tw++) {
      var a0 = legs[tw].arrive - legs[tw].travel; var a1 = legs[tw].arrive; var rr = Math.min(6 * fr, (a1 - a0) / 2);
      fx += (tw > 1 ? ', ' : '') + '[' + a0 + ', ' + a1 + ', ' + rr + ']';
    }
    fx += '];\nfor (var i = 0; i < w.length; i++) { if (time > w[i][0] && time < w[i][1]) { s = Math.min(ease(time, w[i][0], w[i][0] + w[i][2], 0, 1), ease(time, w[i][1] - w[i][2], w[i][1], 1, 0)); } }\ns > 0 ? Math.max(d, s * length(l) / 2) : d;';
    CO.property('ADBE Camera Focus Distance').expression = fx;
    // the rests, as markers on the camera that last the rest
    var mk = cam.property('ADBE Marker');
    for (var m = 0; m < rests.length; m++) {
      var mv = new MarkerValue('rest ' + rests[m].id + (rests[m].reads ? ' reads=' + rests[m].reads.name : ''));
      mv.duration = Math.max(0, rests[m].to - rests[m].from); mk.setValueAtTime(rests[m].from, mv);
    }
  } catch (eRig) {
    for (var rr0 = rig.length - 1; rr0 >= 0; rr0--) { try { var rsrc = rig[rr0].source; rig[rr0].remove(); if (rsrc && rsrc.usedIn.length === 0) { rsrc.remove(); } } catch (eRm) {} }
    throw eRig;
  }
  return { camera: cam, rigA: rigA, rigB: rigB, look: look, focus: focus, rests: rests, legs: pace };
};
