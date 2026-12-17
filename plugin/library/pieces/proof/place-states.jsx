// Proof scene for the place-states piece: the place-things scene (a blockout place, a page titled notes.md standing on
// the ground, a card lying in front of it, a cut-out prop) with what they do over time: the page comes in and stays dim
// until its moment, then lights with a warm pool under it; an accent line draws along the ground from the near right to
// the page's foot; the prop grows up from its foot. Three frames side by side: before, during and after.
// Run in one eval.run (rollback: false):
//   $.evalFile(File('<library>/pieces/pcs-core.jsx')); $.evalFile(File('<library>/pieces/proof/place-states.jsx'));
//   return PCS_PROOF('house');
// Makes one new comp named 'CR PIECE PROOF place-states <style> (blockout)' and its page and card comps (named after it,
// so a rerun replaces the set); touches nothing else.
// Then, in a second blockout place it reads from the render and removes (named '<comp> again'): a page lit for two
// windows (dim, lit, dim, lit, dim), a page shown, gone and shown again, a bar grown in two stretches and a page rising
// out of the ground, each a later call adding to what is there; that page and a bar framed mid-way (placeFraming at t), a
// page held dim for the whole comp and lit later, and a page, a show and a bar whose times say when the change lands. And in a third (named '<comp> rows'), one band of rows
// lit on a standing page, moved by a later call and brought back; on a page that moves and grows; and on a lying page, either way round.
// Its still is the frames at PCS_PROOF(...).frames, side by side. It throws when an assertion fails.
function PCS_PROOF(styleName) {
  var id = styleName || PCS.STYLE_DEFAULT;
  PCS.warnings = []; PCS.use(id);
  PCS.need('place-states');
  var S = PCS.S; var name = 'CR PIECE PROOF place-states ' + id;
  var fail = function (what) { throw new Error('place-states proof: ' + what); };
  var near = function (a, b) { return Math.abs(a[0] - b[0]) <= 1 && Math.abs(a[1] - b[1]) <= 1; };
  var same = function (a, b) { return Math.abs(a[0] - b[0]) < 0.002 && Math.abs(a[1] - b[1]) < 0.002 && Math.abs(a[2] - b[2]) < 0.002; };
  var pl = PCS.place({ name: name, duration: 4, replace: true });
  var c = pl.comp;
  // the place-things scene: a page of native text standing on the ground, a card lying in front of it, a prop beside it
  var sheet = function (title, lines, w, h, paper) {
    var pc = app.project.items.addComp(c.name + ' ' + title, w, h, 1, 4, 30); pc.bgColor = paper;
    var bg = pc.layers.addSolid(paper, title + ' paper', w, h, 1); bg.name = 'paper';
    var head = pc.layers.addText(title); PCS.setText(head, { size: 58, color: S.type, anchor: 'left' });
    var hd = head.property('ADBE Text Properties').property('ADBE Text Document'); var hv = hd.value; hv.justification = ParagraphJustification.LEFT_JUSTIFY; hd.setValue(hv);
    var hr = head.sourceRectAtTime(0, false); PCS.TG(head).property('ADBE Anchor Point').setValue([hr.left, hr.top, 0]); PCS.TG(head).property('ADBE Position').setValue([56, 60]);
    if (lines) {
      var body = pc.layers.addText(lines.join('\r')); var bd = body.property('ADBE Text Properties').property('ADBE Text Document'); var bv = bd.value;
      bv.fontSize = 32; bv.fillColor = S.type; bv.justification = ParagraphJustification.LEFT_JUSTIFY; bv.leading = 44;
      var fo = PCS.font(S.weight); if (fo) { bv.fontObject = fo; } bd.setValue(bv);
      var br = body.sourceRectAtTime(0, false); PCS.TG(body).property('ADBE Anchor Point').setValue([br.left, br.top, 0]); PCS.TG(body).property('ADBE Position').setValue([56, 170]);
    }
    return pc;
  };
  var notes = ['- water the plants on monday', '- the blue chair goes by the door', '- call back about the lamp', '- buy rope and two hooks', '- the shelf is 90 cm wide', '- sweep before friday'];
  var pageSrc = sheet('notes.md', notes, 760, 520, S.surface);
  var page = PCS.placeStand(pl, { name: 'page', src: pageSrc, at: [-60, 1500], width: 760, lean: 6, lineHeight: 44 });
  var cardSrc = sheet('card', null, 600, 380, S.quiet);
  PCS.placeLie(pl, { name: 'card', src: cardSrc, at: [300, 820], width: 520 });
  var shown = PCS.warnings.length;
  var prop = PCS.placeProp(pl, { name: 'prop', src: '/no/such/file.png', at: [-600, 1350], height: 420 });
  PCS.warnings = PCS.warnings.slice(0, shown);   // the prop's missing art is the place-things proof's business
  var P_rim = function (L) { return PCS.placeStates.companions(L).rim; };
  var opa = function (L, t) { return PCS.TG(L).property('ADBE Opacity').valueAtTime(t, false); };

  // placeShow: the page and its rim and contact shadow come in whole at 0.2 and go whole at 3.6
  var rim = c.layer('page rim'); var contact = c.layer('page contact');
  var full = [[page, opa(page, 0)], [rim, opa(rim, 0)], [contact, opa(contact, 0)]];
  var from = 0.2; var to = 3.6; var sd = 0.15;
  PCS.placeShow(page, { from: from, to: to, dur: sd });
  for (var f = 0; f < full.length; f++) {
    var FL = full[f][0];
    if (opa(FL, from - 0.05) !== 0) { fail('"' + FL.name + '" is at opacity ' + opa(FL, from - 0.05) + ' before it comes in'); }
    if (Math.abs(opa(FL, from + sd + 0.01) - full[f][1]) > 0.01) { fail('"' + FL.name + '" is at opacity ' + opa(FL, from + sd + 0.01) + ' once in, not its own ' + full[f][1]); }
    if (opa(FL, to + sd + 0.01) !== 0) { fail('"' + FL.name + '" is at opacity ' + opa(FL, to + sd + 0.01) + ' after it goes'); }
  }

  // placeDim: the page stays dim until 1.0, lights over 0.2 s, with a warm pool on the ground under it
  var lit = 1.0; var dd = 0.2;
  var dim = PCS.placeDim(page, { lit: lit, dur: dd, pool: true });
  var tint = page.property('ADBE Effect Parade').property('dim');
  if (!tint) { fail('the page has no Tint named dim'); }
  var amt = tint.property(3);
  if (!(amt.valueAtTime(lit - 0.1, false) > 0)) { fail('the Tint amount before lit is ' + amt.valueAtTime(lit - 0.1, false)); }
  if (amt.valueAtTime(lit + dd, false) !== 0) { fail('the Tint amount at lit + dur is ' + amt.valueAtTime(lit + dd, false) + ', not 0'); }
  if (!dim.pool) { fail('pool: true made no pool'); }
  if (dim.pool.index < pl.ambient.index) { fail('the pool sits above the lights'); }
  if (!same(dim.pool.source.mainSource.color, S.keyColor)) { fail('the pool is not the style\'s key colour'); }
  var pw = PCS.toWorld(dim.pool, [dim.pool.source.width / 2, dim.pool.source.height / 2, 0], 0);
  if (Math.abs(pw[1]) > 1 || Math.abs(pw[0] + 60) > 60 || Math.abs(pw[2] - 1500) > 200) { fail('the pool is at ' + pw.join(', ') + ', not on the ground under the page'); }

  // placeLine: an accent line drawn along the ground from the near right to the page's foot, 0.8 s to 2.0 s
  var pts = [[420, 450], [-260, 950], [-60, 1400]]; var lt = 0.8; var ld = 1.2;
  var line = PCS.placeLine(pl, { name: 'route', points: pts, t: lt, dur: ld });
  if (!near(line.head(lt), pts[0])) { fail('head(t) is [' + line.head(lt).join(', ') + '], not the first point'); }
  if (!near(line.head(lt + ld), pts[pts.length - 1])) { fail('head(t + dur) is [' + line.head(lt + ld).join(', ') + '], not the last point'); }
  var mid = line.head(lt + ld / 2);
  if (near(mid, pts[0]) || near(mid, pts[pts.length - 1])) { fail('head halfway is at an end: ' + mid.join(', ')); }
  // the path itself lies on the given points, at y = -2, whichever way laying it down turned it
  var path = line.layer.property('ADBE Root Vectors Group').property(1).property('ADBE Vectors Group').property('ADBE Vector Shape - Group').property('ADBE Vector Shape').value;
  for (var v = 0; v < pts.length; v++) {
    var wv = PCS.toWorld(line.layer, [path.vertices[v][0], path.vertices[v][1], 0], 0);
    if (!near([wv[0], wv[2]], pts[v]) || Math.abs(wv[1] + 2) > 0.5) { fail('the path\'s point ' + v + ' lies at [' + wv.join(', ') + '], not [' + pts[v][0] + ', -2, ' + pts[v][1] + ']'); }
  }
  var lines = [line.layer, line.glow];
  for (var g = 0; g < lines.length; g++) {
    var st = lines[g].property('ADBE Root Vectors Group').property(1).property('ADBE Vectors Group').property('ADBE Vector Graphic - Stroke');
    if (!same(st.property('ADBE Vector Stroke Color').value, S.accent)) { fail('"' + lines[g].name + '" is ' + st.property('ADBE Vector Stroke Color').value.join(', ') + ', not the accent'); }
    if (lines[g].index < pl.ambient.index) { fail('"' + lines[g].name + '" sits above the lights'); }
  }

  // placeGrow: the prop shows its lower 150 px before 1.6 s and all 600 by 2.2 s, its foot on the ground throughout
  var gt = 1.6; var gd = 0.6; var sh = prop.source.height;
  PCS.placeGrow(prop, { t: gt, dur: gd, rows: [150, sh] });
  var mk = prop.property('ADBE Mask Parade').property('grow').property('ADBE Mask Shape');
  var topAt = function (t) { var vs = mk.valueAtTime(t, false).vertices; var m = vs[0][1]; for (var i = 1; i < vs.length; i++) { m = Math.min(m, vs[i][1]); } return m; };
  if (Math.abs(topAt(gt - 0.1) - (sh - 150)) > 0.5) { fail('before t the prop shows from ' + topAt(gt - 0.1) + ', not ' + (sh - 150)); }
  if (Math.abs(topAt(gt + gd) - 0) > 0.5) { fail('after t + dur the prop shows from ' + topAt(gt + gd) + ', not 0'); }
  for (var ft = 0; ft < 2; ft++) {
    var fw = PCS.toWorld(prop, [prop.source.width / 2, sh, 0], ft ? gt + gd : 0);
    if (Math.abs(fw[1]) > 1 || !near([fw[0], fw[2]], [-600, 1350])) { fail('the growing prop\'s foot is at ' + fw.join(', ')); }
  }

  // the proof's own view: the place-things camera
  var cam = c.layers.addCamera('proof camera', [540, 960]);
  PCS.TG(cam).property('ADBE Position').setValue([0, -1050, -900]);
  PCS.TG(cam).property('ADBE Anchor Point').setValue([0, -80, 1400]);

  // ---- calling a state again, and a page that rises: a second blockout place, read and removed (the still is the first) ----
  var shownWarnings = PCS.warnings.length;
  var xp = PCS.place({ name: name + ' again', duration: 4, replace: true }); var xc = xp.comp;
  var xcam = xc.layers.addCamera('proof camera', [540, 960]);
  PCS.TG(xcam).property('ADBE Position').setValue([0, -1050, -900]); PCS.TG(xcam).property('ADBE Anchor Point').setValue([0, -80, 1400]);
  var card = function (title, w, h) {   // a plain light card, so lit, dim and gone read apart in a render
    var pc = app.project.items.addComp(xc.name + ' ' + title, w, h, 1, 4, 30);
    pc.layers.addSolid(S.type, title + ' paper', w, h, 1); return pc;
  };
  var A = PCS.placeStand(xp, { name: 'lamp page', src: card('lamp', 400, 300), at: [-280, 1500], width: 400, rim: 0, shadow: 0 });
  var B = PCS.placeStand(xp, { name: 'show page', src: card('show', 400, 300), at: [280, 1500], width: 400, rim: 0, shadow: 0 });
  var C = PCS.placeProp(xp, { name: 'grow bar', src: '/no/such/bar.png', at: [-560, 1100], height: 400 });
  var R = PCS.placeStand(xp, { name: 'rise page', src: card('rise', 300, 400), at: [520, 900], width: 300, shadow: 0 });
  PCS.warnings = PCS.warnings.slice(0, shownWarnings);   // the bar's missing art is the place-things proof's business
  // rendered luma: the place comp laid in a probe comp, read by sampleImage at a point on screen (not key values)
  var probe = app.project.items.addComp(xc.name + ' probe', xc.width, xc.height, 1, xc.duration, 1 / xc.frameDuration);
  probe.layers.add(xc); var reader = probe.layers.addNull();
  var colour = reader.property('ADBE Effect Parade').addProperty('ADBE Color Control').property(1);
  var luma = function (L, tm) {
    var at = PCS.onScreen(L, [L.source.width / 2, L.source.height / 2, 0], tm);
    colour.expression = 'thisComp.layer(2).sampleImage([' + at[0] + ', ' + at[1] + '], [24, 24], true, time)';
    var v = colour.valueAtTime(tm, false); return Math.round(1000 * (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2])) / 1000;
  };
  var threw = function (f) { try { f(); } catch (e) { return String(e.message || e); } return null; };

  // placeDim with two windows: dim, lit, dim, lit, dim at five times, read from the render
  PCS.placeDim(A, { lit: [[0.5, 1.0], [1.6, 2.1]], fade: 0.15 });
  var at5 = [0.3, 0.8, 1.35, 1.9, 2.6]; var reads = [];
  for (var a5 = 0; a5 < at5.length; a5++) { reads.push(luma(A, at5[a5])); }
  var litLeast = Math.min(reads[1], reads[3]); var dimMost = Math.max(reads[0], reads[2], reads[4]);
  if (!(litLeast > 1.8 * dimMost)) { fail('lit twice, the page reads ' + reads.join(', ') + ' at ' + at5.join(', ') + ' s: not dim, lit, dim, lit, dim'); }
  // a later placeDim adds after what is there; one that starts before the keys there throws and changes nothing
  var amtA = A.property('ADBE Effect Parade').property('dim').property(3); var nA = amtA.numKeys;
  var early = threw(function () { PCS.placeDim(A, { lit: 1.8 }); });
  if (!early || early.indexOf('lamp page') < 0 || amtA.numKeys !== nA) { fail('a placeDim before the keys already set did not throw cleanly (' + early + ', ' + amtA.numKeys + ' keys)'); }
  PCS.placeDim(A, { lit: [[3.0, 3.4]], fade: 0.15 });
  if (amtA.numKeys !== nA + 4) { fail('a later placeDim left ' + amtA.numKeys + ' keys, not ' + (nA + 4)); }
  if (Math.abs(amtA.valueAtTime(0.8, false)) > 0.01 || !(amtA.valueAtTime(2.8, false) > 60) || Math.abs(amtA.valueAtTime(3.25, false)) > 0.01) { fail('after a later placeDim the dim amount reads ' + amtA.valueAtTime(0.8, false) + ', ' + amtA.valueAtTime(2.8, false) + ', ' + amtA.valueAtTime(3.25, false) + ' at 0.8, 2.8 and 3.25 s'); }
  // a pool follows a later placeDim from the value its keys give, not the value scaled by its thing's opacity
  var D2 = PCS.placeStand(xp, { name: 'pool page', src: card('pool', 300, 200), at: [0, 2200], width: 300, rim: 0, shadow: 0 });
  PCS.TG(D2).property('ADBE Opacity').setValue(50);
  var dp = PCS.placeDim(D2, { lit: 0.5, pool: true }).pool; var dpo = PCS.TG(dp).property('ADBE Opacity'); var nP = dpo.numKeys;
  PCS.placeDim(D2, { lit: [[3.0, 3.4]], fade: 0.15 });
  if (dpo.numKeys !== nP + 4 || Math.abs(dpo.valueAtTime(3.0, true) - 40) > 0.01 || Math.abs(dpo.valueAtTime(3.2, true) - 40) > 0.01 || Math.abs(dpo.valueAtTime(3.6, true)) > 0.01) {
    fail('the pool after a later placeDim keys ' + dpo.numKeys + ' keys and reads ' + dpo.valueAtTime(3.0, true) + ', ' + dpo.valueAtTime(3.2, true) + ', ' + dpo.valueAtTime(3.6, true) + ' at 3.0, 3.2 and 3.6 s, not 40, 40, 0');
  }
  // windows out of order or closer than the fade throw before anything is made
  if (!threw(function () { PCS.placeDim(B, { lit: [[1.0, 1.5], [1.6, 2.0]], fade: 0.2 }); }) || B.property('ADBE Effect Parade').property('dim')) { fail('windows closer than their fade did not throw before changing anything'); }

  // placeShow in, out and in again, read from the render
  PCS.placeShow(B, { from: 0.2, to: 0.8 });
  var nB = PCS.TG(B).property('ADBE Opacity').numKeys;
  if (!threw(function () { PCS.placeShow(B, { from: 0.5 }); }) || PCS.TG(B).property('ADBE Opacity').numKeys !== nB) { fail('a placeShow before the keys already set did not throw cleanly'); }
  PCS.placeShow(B, { from: 1.4 });
  var bIn = luma(B, 0.5); var bOut = luma(B, 1.1); var bAgain = luma(B, 1.9);
  if (!(bIn > 2 * bOut && bAgain > 2 * bOut && Math.abs(bIn - bAgain) < 0.05)) { fail('shown, gone and shown again, the page reads ' + bIn + ', ' + bOut + ', ' + bAgain); }

  // placeGrow in two stretches: 100 rows, then 300 from 0.6 s, then all from 1.5 s, its foot on the ground throughout
  var ch = C.source.height;
  PCS.placeGrow(C, { t: 0.3, dur: 0.3, rows: [100, 300] });
  PCS.placeGrow(C, { t: 1.2, dur: 0.3, rows: [300, ch] });
  if (PCS.warnings.length !== shownWarnings) { fail('a second stretch from where the first ended warned: ' + PCS.warnings.slice(shownWarnings).join(' | ')); }
  var gm = C.property('ADBE Mask Parade').property('grow').property('ADBE Mask Shape');
  var rowsAt = function (tm) { var vs = gm.valueAtTime(tm, false).vertices; var m = vs[0][1]; for (var i = 1; i < vs.length; i++) { m = Math.min(m, vs[i][1]); } return Math.round(ch - m); };
  if (rowsAt(0.2) !== 100 || rowsAt(0.9) !== 300 || rowsAt(1.7) !== ch) { fail('growing in two stretches it shows ' + rowsAt(0.2) + ', ' + rowsAt(0.9) + ', ' + rowsAt(1.7) + ' rows at 0.2, 0.9 and 1.7 s'); }

  // placeGrow as 'rise': top first, the foot arriving last, nothing below the ground line
  var rh = R.source.height; var rw = R.source.width; var rt = 0.4; var rd = 0.8;
  PCS.placeGrow(R, { t: rt, dur: rd, as: 'rise' });
  var ap = PCS.TG(R).property('ADBE Anchor Point'); var rs = PCS.TG(R).property('ADBE Scale').value[1] / 100;
  var rm = R.property('ADBE Mask Parade').property('rise').property('ADBE Mask Shape');
  var maskFoot = function (tm) { var vs = rm.valueAtTime(tm, false).vertices; var m = vs[0][1]; for (var i = 1; i < vs.length; i++) { m = Math.max(m, vs[i][1]); } return m; };
  var half = rt + rd / 2;
  if (Math.abs(ap.valueAtTime(half, false)[1] - rh / 2) > 1) { fail('halfway through rising the ground is at row ' + ap.valueAtTime(half, false)[1] + ' of ' + rh + ', not the middle'); }
  var topHalf = PCS.toWorld(R, [rw / 2, 0, 0], half);
  if (Math.abs(topHalf[1] + rs * rh / 2) > 2) { fail('halfway through rising its top is at y ' + topHalf[1] + ', not ' + (-rs * rh / 2)); }
  var tms = [rt - 0.1, half, rt + rd + 0.1];
  for (var mt = 0; mt < tms.length; mt++) {
    var gr = ap.valueAtTime(tms[mt], false)[1];
    if (Math.abs(maskFoot(tms[mt]) - gr) > 0.5) { fail('at ' + tms[mt] + ' s the rise mask ends at row ' + maskFoot(tms[mt]) + ', not at the ground\'s row ' + gr); }
    if (Math.abs(PCS.toWorld(R, [rw / 2, gr, 0], tms[mt])[1]) > 1) { fail('at ' + tms[mt] + ' s the row at the ground is not on the ground'); }
  }
  var rf = PCS.toWorld(R, [rw / 2, rh, 0], rt + rd);
  if (Math.abs(rf[1]) > 1 || !near([rf[0], rf[2]], [520, 900])) { fail('risen, its foot is at ' + rf.join(', ') + ', not on the ground at [520, 900]'); }
  var rimR = P_rim(R);
  if (!rimR || Math.abs(rimR.property('ADBE Root Vectors Group').property('rim').property('ADBE Vectors Group').property('ADBE Vector Shape - Rect').property('ADBE Vector Rect Size').valueAtTime(half, false)[1] - rh / 2) > 1) { fail('halfway through rising the rim is not the shown part'); }
  if (!threw(function () { PCS.placeGrow(R, { t: 2, rows: [0, 100] }); })) { fail('growing a layer that rises did not throw'); }

  // placeFraming reads what shows at t: halfway through rising, the page's box ends at the ground line (not below it) and
  // shows about half of it; risen, the whole box. A bar part grown shows that share (100 rows at 0.2 s, 300 at 0.8 s)
  var view = { cam: { eye: [0, -1050, -900], look: [0, -80, 1400] } };
  var fHalf = PCS.placeFraming(xp, view, { rise: R, bar: C }, { t: half }).cam; var fEnd = PCS.placeFraming(xp, view, { rise: R }, { t: rt + rd + 0.1 }).cam.rise;
  if (Math.abs(fHalf.rise.box[3] - fEnd.box[3]) > 2 || !(fHalf.rise.box[1] > fEnd.box[1] + 20)) { fail('halfway through rising the page frames as ' + fHalf.rise.box.join(', ') + ', risen as ' + fEnd.box.join(', ') + ': not ending at the ground line'); }
  if (Math.abs(fHalf.rise.shown - 0.5) > 0.02 || fEnd.shown !== 1) { fail('rising, the page shows ' + fHalf.rise.shown + ' halfway and ' + fEnd.shown + ' risen, not 0.5 and 1'); }
  if (Math.abs(fHalf.bar.shown - 300 / ch) > 0.01) { fail('grown to 300 rows by ' + half + ' s the bar shows ' + fHalf.bar.shown + ' of itself, not ' + (300 / ch)); }
  var fEarly = PCS.placeFraming(xp, view, { bar: C }, { t: 0.2 }).cam.bar;
  if (Math.abs(fEarly.shown - 100 / ch) > 0.01) { fail('at 0.2 s the bar shows ' + fEarly.shown + ' of itself, not ' + (100 / ch)); }

  // placeDim lit: false holds a thing dim for the whole comp; a later call lights it from there; one after keys throws
  var DP = PCS.placeStand(xp, { name: 'dim page', src: card('dim', 300, 200), at: [-200, 2600], width: 300, rim: 0, shadow: 0 });
  PCS.placeDim(DP, { lit: false });
  var eAmt = DP.property('ADBE Effect Parade').property('dim').property(3);
  if (eAmt.numKeys !== 0 || Math.abs(eAmt.valueAtTime(0, false) - 65) > 0.01 || Math.abs(eAmt.valueAtTime(3.9, false) - 65) > 0.01) { fail('lit: false keyed ' + eAmt.numKeys + ' keys and dims ' + eAmt.valueAtTime(0, false) + ' at 0 s, not 65 for the whole comp'); }
  var dpDim = luma(DP, 1.0);
  PCS.placeDim(DP, { lit: [[2.0, 2.6]] });
  if (Math.abs(eAmt.valueAtTime(1.9, false) - 65) > 0.01 || Math.abs(eAmt.valueAtTime(2.3, false)) > 0.01 || Math.abs(eAmt.valueAtTime(3.0, false) - 65) > 0.01) { fail('lit after lit: false reads ' + eAmt.valueAtTime(1.9, false) + ', ' + eAmt.valueAtTime(2.3, false) + ', ' + eAmt.valueAtTime(3.0, false) + ' at 1.9, 2.3 and 3.0 s'); }
  if (!(luma(DP, 2.3) > 1.8 * dpDim)) { fail('held dim, then lit, the page reads ' + dpDim + ' and ' + luma(DP, 2.3)); }
  var nE = eAmt.numKeys; var keyed = threw(function () { PCS.placeDim(DP, { lit: false }); });
  if (!keyed || keyed.indexOf('dim page') < 0 || eAmt.numKeys !== nE || Math.abs(eAmt.valueAtTime(2.3, false)) > 0.01) { fail('lit: false on a thing with keys did not throw cleanly (' + keyed + ')'); }

  // land: the time given is when the change is complete, the fade leading up to it
  var F = PCS.placeStand(xp, { name: 'land page', src: card('land', 300, 200), at: [200, 2600], width: 300, rim: 0, shadow: 0 });
  PCS.placeDim(F, { lit: 1.0, fade: 0.2, land: true });
  var fAmt = F.property('ADBE Effect Parade').property('dim').property(3);
  if (Math.abs(fAmt.valueAtTime(1.0, false)) > 0.01 || Math.abs(fAmt.valueAtTime(0.8, false) - 65) > 0.01 || !(fAmt.valueAtTime(0.9, false) > 1 && fAmt.valueAtTime(0.9, false) < 64)) { fail('placeDim land: the dim reads ' + fAmt.valueAtTime(0.8, false) + ', ' + fAmt.valueAtTime(0.9, false) + ', ' + fAmt.valueAtTime(1.0, false) + ' at 0.8, 0.9 and 1.0 s'); }
  PCS.placeShow(F, { from: 0.5, to: 1.5, dur: 0.15, land: true });
  if (opa(F, 0.35) !== 0 || Math.abs(opa(F, 0.5) - 100) > 0.01 || Math.abs(opa(F, 1.35) - 100) > 0.01 || opa(F, 1.5) !== 0) { fail('placeShow land: the opacity reads ' + opa(F, 0.35) + ', ' + opa(F, 0.5) + ', ' + opa(F, 1.35) + ', ' + opa(F, 1.5) + ' at 0.35, 0.5, 1.35 and 1.5 s'); }
  var LB = PCS.placeProp(xp, { name: 'land bar', src: '/no/such/land.png', at: [-700, 2200], height: 300 });
  PCS.warnings = PCS.warnings.slice(0, shownWarnings);
  var lbh = LB.source.height; PCS.placeGrow(LB, { t: 1.0, dur: 0.3, rows: [0, lbh], land: true });
  var lbm = LB.property('ADBE Mask Parade').property('grow').property('ADBE Mask Shape');
  var lbTop = function (tm) { var vs = lbm.valueAtTime(tm, false).vertices; var m = vs[0][1]; for (var i = 1; i < vs.length; i++) { m = Math.min(m, vs[i][1]); } return m; };
  if (Math.abs(lbTop(0.7) - lbh) > 0.5 || Math.abs(lbTop(1.0)) > 0.5) { fail('placeGrow land: the bar shows from row ' + lbTop(0.7) + ' at 0.7 s and ' + lbTop(1.0) + ' at 1.0 s, not ' + lbh + ' and 0'); }
  // a page that rises with its contact shadow: the shadow comes up from nothing with it, to its own value
  var RS = PCS.placeStand(xp, { name: 'rise shadow page', src: card('rise shadow', 300, 400), at: [900, 3400], width: 300 });
  var rsc = PCS.placeStates.companions(RS).contact; var rsFull = PCS.TG(rsc).property('ADBE Opacity').value;
  PCS.placeGrow(RS, { t: 0.5, dur: 0.6, as: 'rise' });
  var rso = PCS.TG(rsc).property('ADBE Opacity');
  if (!(rsFull > 0) || rso.valueAtTime(0.4, false) !== 0 || Math.abs(rso.valueAtTime(1.2, false) - rsFull) > 0.01 || !(rso.valueAtTime(0.8, false) > 0 && rso.valueAtTime(0.8, false) < rsFull)) { fail('rising, the page\'s contact shadow reads ' + rso.valueAtTime(0.4, false) + ', ' + rso.valueAtTime(0.8, false) + ', ' + rso.valueAtTime(1.2, false) + ' at 0.4, 0.8 and 1.2 s, not 0, between, ' + rsFull); }
  // rise on a lying thing throws, changing nothing
  var LY = PCS.placeLie(xp, { name: 'lying rise', src: card('lying rise', 300, 200), at: [-900, 3400], width: 300 });
  var lyAp = PCS.TG(LY.layer).property('ADBE Anchor Point');
  var lyRose = threw(function () { PCS.placeGrow(LY.layer, { t: 0.5, as: 'rise' }); });
  if (!lyRose || lyRose.indexOf('lying rise') < 0 || lyAp.numKeys !== 0 || LY.layer.property('ADBE Mask Parade').property('rise')) { fail('rise on a lying thing did not throw before changing anything (' + lyRose + ')'); }
  // placeShow with a to before it is fully in throws, changing nothing
  var SE = PCS.placeStand(xp, { name: 'show early page', src: card('show early', 300, 200), at: [0, 3400], width: 300, rim: 0, shadow: 0 });
  var early2 = threw(function () { PCS.placeShow(SE, { from: 1.0, to: 1.05, dur: 0.15 }); });
  if (!early2 || early2.indexOf('show early page') < 0 || PCS.TG(SE).property('ADBE Opacity').numKeys !== 0) { fail('placeShow with to before from + dur did not throw before changing anything (' + early2 + ')'); }
  var pc0 = probe.layer(1).source; probe.remove(); try { if (pc0 && pc0.usedIn.length === 0) { pc0.remove(); } } catch (e0) {}
  PCS.removeComp(xc);

  // ---- placeRows: one band of a page lit, the rest dimmed, read from the render in a third blockout place (removed) ----
  var rp = PCS.place({ name: name + ' rows', duration: 4, replace: true }); var rc = rp.comp;
  var rcam = rc.layers.addCamera('proof camera', [540, 960]);
  PCS.TG(rcam).property('ADBE Position').setValue([0, -1050, -900]); PCS.TG(rcam).property('ADBE Anchor Point').setValue([0, -80, 1400]);
  var plain = function (title, w, h) { var pc = app.project.items.addComp(rc.name + ' ' + title, w, h, 1, 4, 30); pc.layers.addSolid(S.type, title + ' paper', w, h, 1); return pc; };
  var P1 = PCS.placeStand(rp, { name: 'rows page', src: plain('rows', 400, 300), at: [-260, 1200], width: 500, shadow: 0 });
  var P2 = PCS.placeStand(rp, { name: 'moving page', src: plain('moving', 400, 300), at: [300, 1200], width: 400, shadow: 0 });
  var P3 = PCS.placeLie(rp, { name: 'lying page', src: plain('lying', 400, 300), at: [0, 500], width: 500 });
  PCS.warnings = PCS.warnings.slice(0, shownWarnings);
  var rprobe = app.project.items.addComp(rc.name + ' probe', rc.width, rc.height, 1, rc.duration, 1 / rc.frameDuration);
  rprobe.layers.add(rc); var rreader = rprobe.layers.addNull();
  var rcol = rreader.property('ADBE Effect Parade').addProperty('ADBE Color Control').property(1);
  // the rendered luma, 0 to 255, round a point of a page's art at a time
  var at255 = function (L, uv, tm) {
    var o2 = PCS.onScreen(L, [uv[0], uv[1], 0], tm);
    rcol.expression = 'thisComp.layer(2).sampleImage([' + o2[0] + ', ' + o2[1] + '], [3, 3], true, time)';
    var v = rcol.valueAtTime(tm, false); return Math.round(2550 * (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2])) / 10;
  };
  var keptRows = function (what, a, b) { if (Math.abs(a - b) > 2) { fail(what + ' reads ' + b + ', not unchanged from ' + a + ' (within 2)'); } };
  var dimmed = function (what, a, b) { if (!(b > 0.30 * a && b < 0.40 * a)) { fail(what + ' reads ' + b + ', not about 0.35 of its ' + a); } };
  // a standing page: rows 120 to 180 lit from 0.3, then rows 200 to 260 from 1.2, the whole page back from 2.0
  var IN1 = [200, 150]; var OUT = [200, 60]; var IN2 = [200, 230];
  var b1 = at255(P1, IN1, 0.2); var bo = at255(P1, OUT, 0.2); var b2 = at255(P1, IN2, 0.2);
  var v1 = PCS.placeRows(P1, { rows: [120, 180], t: 0.3 }).veil;
  if (!v1 || !v1.parent || v1.parent.index !== P1.index || v1.index < rp.ambient.index) { fail('the veil is not a child of its page seated under the lights'); }
  var mat3 = [['ADBE Casts Shadows', 0], ['ADBE Accepts Lights', 0], ['ADBE Accepts Shadows', 0]];
  for (var m3 = 0; m3 < 3; m3++) { if (v1.property(PCS.MG).property(mat3[m3][0]).value !== mat3[m3][1]) { fail('the veil\'s ' + mat3[m3][0] + ' is on'); } }
  PCS.placeRows(P1, { rows: [200, 260], t: 1.2, until: 2.0 });
  var vo = PCS.TG(v1).property('ADBE Opacity'); var nV = vo.numKeys;
  if (!threw(function () { PCS.placeRows(P1, { rows: [0, 50], t: 1.5 }); }) || vo.numKeys !== nV) { fail('a placeRows before the keys already set did not throw cleanly'); }
  keptRows('the lit rows at 0.9 s', b1, at255(P1, IN1, 0.9)); dimmed('above the rows at 0.9 s', bo, at255(P1, OUT, 0.9)); dimmed('the next rows at 0.9 s', b2, at255(P1, IN2, 0.9));
  keptRows('the moved rows at 1.8 s', b2, at255(P1, IN2, 1.8)); dimmed('the first rows at 1.8 s', b1, at255(P1, IN1, 1.8));
  keptRows('the first rows back at 2.6 s', b1, at255(P1, IN1, 2.6)); keptRows('above the rows back at 2.6 s', bo, at255(P1, OUT, 2.6));
  // a page that moves and grows: its veil follows, and what the page does not show yet is not dimmed
  var pp2 = PCS.TG(P2).property('ADBE Position'); var p20 = pp2.value;
  pp2.setValueAtTime(1.0, p20); pp2.setValueAtTime(1.4, [p20[0] + 140, p20[1], p20[2] - 120]);
  PCS.placeGrow(P2, { t: 2.5, dur: 0.3, rows: [150, 300] });
  // (each read against the same point at the same time before the rows were set: the vignette darkens a page that moves)
  var g18 = at255(P2, [200, 210], 1.8); var u18 = at255(P2, [200, 280], 1.8); var hid9 = at255(P2, [200, 60], 0.9); var a32 = at255(P2, [200, 60], 3.2);
  PCS.placeRows(P2, { rows: [180, 240], t: 0.3 });
  keptRows('the moved page\'s lit rows at 1.8 s', g18, at255(P2, [200, 210], 1.8)); dimmed('the moved page under its rows at 1.8 s', u18, at255(P2, [200, 280], 1.8));
  keptRows('where the page is not grown yet, at 0.9 s', hid9, at255(P2, [200, 60], 0.9));
  dimmed('the grown page above its rows at 3.2 s', a32, at255(P2, [200, 60], 3.2));
  // a lying page
  var l0 = at255(P3.layer, [200, 150], 0.2); var lo0 = at255(P3.layer, [200, 250], 0.2);
  PCS.placeRows(P3, { rows: [100, 200], t: 0.3 });
  keptRows('the lying page\'s lit rows at 0.9 s', l0, at255(P3.layer, [200, 150], 0.9)); dimmed('the lying page under its rows at 0.9 s', lo0, at255(P3.layer, [200, 250], 0.9));
  // a lying page turned the other way round (its face's -z points into the ground): the veil still sits on its upper side
  var P4 = PCS.placeLie(rp, { name: 'turned page', src: plain('turned', 400, 300), at: [380, 450], width: 300 });
  var rx4 = PCS.TG(P4.layer).property('ADBE Rotate X'); rx4.setValue(-rx4.value);
  var t0 = at255(P4.layer, [200, 150], 0.2); var to0 = at255(P4.layer, [200, 250], 0.2);
  PCS.placeRows(P4, { rows: [100, 200], t: 0.3 });
  keptRows('the turned page\'s lit rows at 0.9 s', t0, at255(P4.layer, [200, 150], 0.9)); dimmed('the turned page under its rows at 0.9 s', to0, at255(P4.layer, [200, 250], 0.9));
  var rpc = rprobe.layer(1).source; rprobe.remove(); try { if (rpc && rpc.usedIn.length === 0) { rpc.remove(); } } catch (e5) {}
  PCS.removeComp(rc);
  return { comp: c.name, id: c.id, frames: [0.4, 1.4, 2.4], across: true, warnings: PCS.warnings };
}
