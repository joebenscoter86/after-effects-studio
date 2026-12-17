// Proof scene for the place-enter piece: a minimal face card beat (a stage, a stand-in speaker card and one dark plate
// above it, an opening that takes no light) goes into the example world place-table: from t 1.0 the stage's camera pushes into the dark plate until it fills the
// frame, the frame holds the ground's dark for three frames, and the place opens with its camera already travelling.
// Four frames side by side: the stage, mid-push, the dark, the place.
// Run in one eval.run (rollback: false):
//   $.evalFile(File('<library>/pieces/pcs-core.jsx')); $.evalFile(File('<library>/pieces/proof/place-enter.jsx'));
//   return PCS_PROOF('house');
// Makes one new comp named 'CR PIECE PROOF place-enter <style>' holding its stage comp and its place comp (named after it,
// so a rerun replaces the set). Then, for a moment, a second stage laid 1.5 s into a main comp (stretched to 120 %) and
// entered there, and a third whose camera rides a null, each with its comps, read and removed. It throws when an
// assertion fails.
function PCS_PROOF(styleName) {
  var id = styleName || PCS.STYLE_DEFAULT;
  PCS.warnings = []; PCS.use(id);
  PCS.need('stage'); PCS.need('plate'); PCS.need('place-table'); PCS.need('place-flight'); PCS.need('place-enter');
  var S = PCS.S; var name = 'CR PIECE PROOF place-enter ' + id;
  var fail = function (what) { throw new Error('place-enter proof: ' + what); };
  var old = PCS.findItem(name); if (old) { PCS.removeComp(old); }
  // the stage: a stand-in speaker card at the bottom and one dark plate above it, the thing the camera pushes into
  var st = PCS.stage({ name: name + ' stage', duration: 1.8, replace: true }); var c = st.comp;
  var fc = c.layers.addShape(); fc.name = 'face card';
  var g = fc.property('ADBE Root Vectors Group');
  var part = function (nm, shape, col) {
    var grp = g.addProperty('ADBE Vector Group'); grp.name = nm; var v = grp.property('ADBE Vectors Group');
    v.addProperty('ADBE Vector Shape - Group').property('ADBE Vector Shape').setValue(shape);
    v.addProperty('ADBE Vector Graphic - Fill').property('ADBE Vector Fill Color').setValue(col);
  };
  part('shoulders', PCS.roundRect(540, 1650, 560, 320, 160), PCS.mix(S.quiet, S.ground, 0.35));
  part('head', PCS.roundRect(540, 1380, 230, 270, 115), PCS.mix(S.quiet, S.ground, 0.35));
  part('card', PCS.roundRect(540, 1360, 1040, 740, 56), PCS.mix(S.backplate, S.quiet, 0.25));
  PCS.TG(fc).property('ADBE Position').setValue([0, 0]); PCS.TG(fc).property('ADBE Anchor Point').setValue([0, 0]);
  fc.moveToBeginning();
  var door = PCS.plate(c, { name: 'door', w: 520, h: 760, round: 40, color: S.ground, pos: [540, 640, 0] });
  PCS.sp(door, PCS.MG, 'ADBE Accepts Lights', 0);   // an opening: it takes no light, so it renders as the ground's dark
  // the place (the example table), its camera already on its way from the opening view to the first landmark when it opens
  var tb = PCS.placeTable({ name: name + ' place', duration: 1.2, replace: true }); var pl = tb.pl;
  if (pl.blockout) { fail('the table place built as a blockout: ' + PCS.warnings.join(' | ')); }
  var fl = PCS.placeFlight(pl, { stations: tb.stations, legs: [{ to: 'open', arrive: 0, travel: 0 }, { to: 'landmark-1', arrive: 1.0, travel: 1.0 }] });
  var t = 1.0; var into = 0.25;
  var drift = PCS.TG(st.cam).property('ADBE Position');
  var keysBefore = drift.numKeys;
  var en = PCS.placeEnter(st, pl, { name: name, t: t, toward: door, into: into });
  var P = en.parent; var fr = P.frameDuration; var push = 0.55; var dark = 0.1;
  // timing: the stage ends at t + push, the dark holds, the place opens at t + push + dark, each within a frame
  if (Math.abs(en.stageLayer.outPoint - (t + push)) > fr + 0.0005) { fail('the stage layer ends at ' + en.stageLayer.outPoint + ' s, not ' + (t + push)); }
  if (Math.abs(en.placeLayer.inPoint - (t + push + dark)) > fr + 0.0005) { fail('the place layer starts at ' + en.placeLayer.inPoint + ' s, not ' + (t + push + dark)); }
  if (!en.dark || Math.abs(en.dark.inPoint - en.stageLayer.outPoint) > 0.0005 || Math.abs(en.dark.outPoint - en.placeLayer.inPoint) > 0.0005) { fail('the dark does not fill the gap between the stage and the place'); }
  if (Math.round((en.dark.outPoint - en.dark.inPoint) / fr) !== 3) { fail('the dark holds ' + Math.round((en.dark.outPoint - en.dark.inPoint) / fr) + ' frames, not 3'); }
  var dc = en.dark.source.mainSource.color;
  if (Math.abs(dc[0] - S.ground[0]) > 0.002 || Math.abs(dc[1] - S.ground[1]) > 0.002 || Math.abs(dc[2] - S.ground[2]) > 0.002) { fail('the dark is not the ground colour'); }
  if (Math.abs(en.placeLayer.startTime - (en.placeLayer.inPoint - into)) > 0.0005) { fail('the place opens ' + (en.placeLayer.inPoint - en.placeLayer.startTime) + ' s into itself, not ' + into); }
  // renderers: the parent Classic, the stage still Advanced 3D, the place Classic
  if (P.renderer !== 'ADBE Advanced 3d') { fail('the parent\'s renderer is ' + P.renderer); }
  if (c.renderer !== 'ADBE Calder') { fail('the stage\'s renderer is now ' + c.renderer); }
  if (pl.comp.renderer !== 'ADBE Advanced 3d') { fail('the place\'s renderer is now ' + pl.comp.renderer); }
  // the push takes over from the drift: the camera before t is where the drift had it, and at t there is no jump
  if (drift.numKeys > keysBefore + 1) { fail('the camera has ' + drift.numKeys + ' keys'); }
  var step = function (a, b) { return Math.sqrt(Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2) + Math.pow(a[2] - b[2], 2)); };
  var e0 = drift.valueAtTime(t - fr, false); var e1 = drift.valueAtTime(t, false); var e2 = drift.valueAtTime(t + fr, false);
  if (step(e0, e1) > 3 || step(e1, e2) > 3) { fail('the camera jumps at t: ' + step(e0, e1) + ' then ' + step(e1, e2) + ' px a frame'); }
  // it arrives at speed: its last step into the dark is at least the push's average step a frame
  var endT = en.stageLayer.outPoint - fr; var whole = step(drift.valueAtTime(t, false), drift.valueAtTime(endT, false)) / ((endT - t) / fr);
  var lastStep = step(drift.valueAtTime(endT - fr, false), drift.valueAtTime(endT, false));
  if (!(lastStep >= whole)) { fail('the camera slows into the dark: its last step is ' + lastStep + ' px, the average ' + whole); }
  // at the last frame of the push the door covers the frame: its four corners are off screen on every side
  var last = en.stageLayer.outPoint - fr; var rc = door.sourceRectAtTime(last, false);
  var corners = [[rc.left, rc.top], [rc.left + rc.width, rc.top], [rc.left, rc.top + rc.height], [rc.left + rc.width, rc.top + rc.height]];
  var sx = []; var sy = [];
  for (var q = 0; q < 4; q++) { var sc = PCS.onScreen(door, [corners[q][0], corners[q][1], 0], last); sx.push(sc[0]); sy.push(sc[1]); }
  if (!(Math.min.apply(null, sx) < 0 && Math.max.apply(null, sx) > c.width && Math.min.apply(null, sy) < 0 && Math.max.apply(null, sy) > c.height)) {
    fail('at the last frame of the push the door spans x ' + Math.min.apply(null, sx) + '..' + Math.max.apply(null, sx) + ', y ' + Math.min.apply(null, sy) + '..' + Math.max.apply(null, sy));
  }
  // the face card has slid off by the end of the push
  var fy = PCS.TG(fc).property('ADBE Position').valueAtTime(last, false)[1];
  if (fy < 1300 || PCS.TG(fc).property('ADBE Opacity').valueAtTime(last, false) !== 0) { fail('the face card is still on screen at the end of the push'); }
  // the place's camera is travelling when the place opens
  var ra = PCS.TG(fl.rigA).property('ADBE Position');
  var m0 = ra.valueAtTime(into, false); var m1 = ra.valueAtTime(into + fr, false);
  if (!(step(m0, m1) > 5)) { fail('the place\'s camera moves ' + step(m0, m1) + ' px in its first frame, so it opens on a still'); }

  // ---- the way in inside a comp that already exists: a stage laid into a reel's main comp 1.5 s in, stretched to
  // 120 %, entered with parent and stageLayer; read in the main comp's time, then removed (the still is the first case)
  var comps = function () { var n = 0; for (var ci = 1; ci <= app.project.numItems; ci++) { if (app.project.item(ci) instanceof CompItem) { n++; } } return n; };
  var st2 = PCS.stage({ name: name + ' stage two', duration: 2.2, replace: true }); var c2 = st2.comp;
  var door2 = PCS.placeOpening(st2, { name: 'door', at: [540, 640, 0], size: [520, 760], round: 40, t: 0.3 });
  if (door2.property(PCS.MG).property('ADBE Accepts Lights').value !== 0 || door2.property(PCS.MG).property('ADBE Casts Shadows').value !== 0 || door2.property(PCS.MG).property('ADBE Accepts Shadows').value !== 0) { fail('the opening takes light or shadow'); }
  var dsc = PCS.TG(door2).property('ADBE Scale');
  if (dsc.valueAtTime(0.2, false)[0] !== 0 || Math.abs(dsc.valueAtTime(0.5, false)[0] - 100) > 0.01) { fail('the opening is not shut at 0.2 s and open by 0.5 s'); }
  var tb2 = PCS.placeTable({ name: name + ' place two', duration: 1.2, replace: true, things: false });
  var old2 = PCS.findItem(name + ' main'); if (old2) { PCS.removeComp(old2); }
  var main = app.project.items.addComp(name + ' main', 1080, 1920, 1, 6, 30); main.bgColor = S.ground;
  main.layers.addSolid(S.quiet, 'before the stage', 1080, 1920, 1);
  var sl2 = main.layers.add(c2); sl2.startTime = 1.5; sl2.stretch = 120; sl2.name = 'BEAT';
  var cap2 = main.layers.addText('a caption'); cap2.name = 'caption'; cap2.outPoint = 2.2;
  var drift2 = PCS.TG(st2.cam).property('ADBE Position');
  var before = comps(); var t2 = 2.4; var fr2 = main.frameDuration;
  var en2 = PCS.placeEnter({ comp: c2, cam: st2.cam }, tb2.pl, { parent: main, stageLayer: sl2, t: t2, toward: door2 });
  if (comps() !== before) { fail('entering inside an existing comp made ' + (comps() - before) + ' comps'); }
  if (en2.parent.id !== main.id || en2.stageLayer.index !== sl2.index) { fail('entering inside an existing comp did not use its comp and stage layer'); }
  var end2 = Math.round((t2 + push) / fr2) * fr2; var open2 = end2 + Math.round(dark / fr2) * fr2;
  if (Math.abs(sl2.outPoint - end2) > 0.0005) { fail('the stage layer ends at ' + sl2.outPoint + ' s, not ' + end2 + ' in the main comp'); }
  if (!en2.dark || Math.abs(en2.dark.inPoint - end2) > 0.0005 || Math.abs(en2.dark.outPoint - open2) > 0.0005) { fail('the dark is not between ' + end2 + ' and ' + open2 + ' s in the main comp'); }
  if (Math.abs(en2.placeLayer.inPoint - open2) > 0.0005) { fail('the place opens at ' + en2.placeLayer.inPoint + ' s, not ' + open2); }
  if (en2.placeLayer.containingComp.id !== main.id || en2.placeLayer.source.id !== tb2.pl.comp.id) { fail('the place is not one comp level under the main comp'); }
  if (!(en2.placeLayer.index === en2.dark.index - 1 && en2.dark.index === sl2.index - 1 && cap2.index === 1)) { fail('the place and the dark are not just above the stage layer, under the caption (' + en2.placeLayer.index + ', ' + en2.dark.index + ', ' + sl2.index + ', ' + cap2.index + ')'); }
  // the push rides the stage's camera at the stage's own times: (main time - 1.5) / 1.2
  var ts2 = (t2 - 1.5) / 1.2; var as2 = (end2 - fr2 - 1.5) / 1.2;
  var hasKey = function (p, tm) { for (var kk = 1; kk <= p.numKeys; kk++) { if (Math.abs(p.keyTime(kk) - tm) < 0.0005) { return true; } } return false; };
  if (!hasKey(drift2, ts2) || !hasKey(drift2, as2)) { fail('the push is not keyed at the stage times ' + ts2 + ' and ' + as2 + ' s'); }
  // the last frame of the push is the dark, edge to edge, in the main comp's render: nine cells all the ground's colour
  var lastMain = end2 - fr2;
  var rc2 = door2.sourceRectAtTime(as2, false); var dx = []; var dy = [];
  var dcs = [[rc2.left, rc2.top], [rc2.left + rc2.width, rc2.top], [rc2.left, rc2.top + rc2.height], [rc2.left + rc2.width, rc2.top + rc2.height]];
  for (var dq = 0; dq < 4; dq++) { var sp2 = PCS.onScreen(door2, [dcs[dq][0], dcs[dq][1], 0], as2); dx.push(sp2[0]); dy.push(sp2[1]); }
  if (!(Math.min.apply(null, dx) < 0 && Math.max.apply(null, dx) > c2.width && Math.min.apply(null, dy) < 0 && Math.max.apply(null, dy) > c2.height)) { fail('at the last frame of the push the opening does not cover the frame'); }
  var probe = app.project.items.addComp(name + ' probe', main.width, main.height, 1, main.duration, 1 / fr2);
  probe.layers.add(main); var rd = probe.layers.addNull(); var col = rd.property('ADBE Effect Parade').addProperty('ADBE Color Control').property(1);
  var worst = 0;
  for (var gy = 0; gy < 3; gy++) {
    for (var gx = 0; gx < 3; gx++) {
      col.expression = 'thisComp.layer(2).sampleImage([' + (180 + 360 * gx) + ', ' + (320 + 640 * gy) + '], [180, 320], true, time)';
      var cv = col.valueAtTime(lastMain, false);
      for (var ch2 = 0; ch2 < 3; ch2++) { worst = Math.max(worst, Math.abs(cv[ch2] - S.ground[ch2]) * 255); }
    }
  }
  var prb = rd.source; probe.remove(); try { if (prb.usedIn.length === 0) { prb.remove(); } } catch (eP) {}
  if (worst > 2) { fail('the last frame of the push is not the dark edge to edge: a cell is ' + worst.toFixed(1) + ' of 255 off the ground'); }

  // ---- a stage whose camera rides a null: { comp, cam } with cam the null; the push moves the null, not the camera ----
  var old3 = PCS.findItem(name + ' rig stage'); if (old3) { PCS.removeComp(old3); }
  var c3 = app.project.items.addComp(name + ' rig stage', 1080, 1920, 1, 2, 30); c3.renderer = 'ADBE Calder'; c3.bgColor = S.quiet;
  var rig = c3.layers.addNull(); rig.name = 'rig'; rig.threeDLayer = true;
  var cam3 = c3.layers.addCamera('rig camera', [540, 960]); PCS.TG(cam3).property('ADBE Position').setValue([540, 960, -1500]); cam3.parent = rig;   // addCamera leaves it at [0, 0, -1500], looking across
  var door3 = PCS.placeOpening({ comp: c3 }, { at: [540, 640, 0] });
  var en3 = PCS.placeEnter({ comp: c3, cam: rig }, tb2.pl, { name: name + ' rig into place', t: 0.6, toward: door3 });
  if (PCS.TG(cam3).property('ADBE Position').numKeys || !PCS.TG(rig).property('ADBE Position').numKeys) { fail('with a rig the push keyed the camera, not the null it rides'); }
  var last3 = en3.stageLayer.outPoint - c3.frameDuration; var rc3 = door3.sourceRectAtTime(last3, false); var ex = []; var ey = [];
  var ecs = [[rc3.left, rc3.top], [rc3.left + rc3.width, rc3.top], [rc3.left, rc3.top + rc3.height], [rc3.left + rc3.width, rc3.top + rc3.height]];
  for (var eq = 0; eq < 4; eq++) { var sp3 = PCS.onScreen(door3, [ecs[eq][0], ecs[eq][1], 0], last3); ex.push(sp3[0]); ey.push(sp3[1]); }
  if (!(Math.min.apply(null, ex) < 0 && Math.max.apply(null, ex) > c3.width && Math.min.apply(null, ey) < 0 && Math.max.apply(null, ey) > c3.height)) { fail('with a rig, at the last frame of the push the opening spans x ' + Math.min.apply(null, ex) + '..' + Math.max.apply(null, ex) + ', y ' + Math.min.apply(null, ey) + '..' + Math.max.apply(null, ey)); }
  PCS.removeComp(en3.parent); PCS.removeComp(c3); PCS.removeComp(main); PCS.removeComp(c2); PCS.removeComp(tb2.pl.comp);
  return { comp: P.name, id: P.id, frames: [0.9, 1.3, 1.6, 1.9], across: true, warnings: PCS.warnings };
}
