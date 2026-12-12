// Proof scene for the place-enter piece: a minimal face card beat (a stage, a stand-in speaker card and one dark plate
// above it, an opening that takes no light) goes into the example world place-table: from t 1.0 the stage's camera pushes into the dark plate until it fills the
// frame, the frame holds the ground's dark for three frames, and the place opens with its camera already travelling.
// Four frames side by side: the stage, mid-push, the dark, the place.
// Run in one eval.run (rollback: false):
//   $.evalFile(File('<library>/pieces/pcs-core.jsx')); $.evalFile(File('<library>/pieces/proof/place-enter.jsx'));
//   return PCS_PROOF('house');
// Makes one new comp named 'CR PIECE PROOF place-enter <style>' holding its stage comp and its place comp (named after it,
// so a rerun replaces the set); touches nothing else. It throws when an assertion fails.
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
  return { comp: P.name, id: P.id, frames: [0.9, 1.3, 1.6, 1.9], across: true, warnings: PCS.warnings };
}
