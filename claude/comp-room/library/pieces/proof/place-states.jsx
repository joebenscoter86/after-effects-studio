// Proof scene for the place-states piece: the place-things scene (a blockout place, a page titled notes.md standing on
// the ground, a card lying in front of it, a cut-out prop) with what they do over time: the page comes in and stays dim
// until its moment, then lights with a warm pool under it; an accent line draws along the ground from the near right to
// the page's foot; the prop grows up from its foot. Three frames side by side: before, during and after.
// Run in one eval.run (rollback: false):
//   $.evalFile(File('<library>/pieces/pcs-core.jsx')); $.evalFile(File('<library>/pieces/proof/place-states.jsx'));
//   return PCS_PROOF('house');
// Makes one new comp named 'CR PIECE PROOF place-states <style> (blockout)' and its page and card comps (named after it,
// so a rerun replaces the set); touches nothing else.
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
  return { comp: c.name, id: c.id, frames: [0.4, 1.4, 2.4], across: true, warnings: PCS.warnings };
}
