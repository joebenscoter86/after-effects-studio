// Proof scene for the place-things piece: a blockout place with a page standing on the ground (made here from native
// text: a title and six lines of notes), a card lying in front of it, a cut-out prop beside it and a second prop at the
// lens's edge (near: no shadow), seen from a camera low over the near ground with the lamp behind on the right.
// Run in one eval.run (rollback: false):
//   $.evalFile(File('<library>/pieces/pcs-core.jsx')); $.evalFile(File('<library>/pieces/proof/place-things.jsx'));
//   return PCS_PROOF('house');
// Makes one new comp named 'CR PIECE PROOF place-things <style> (blockout)' and its page and card comps (named after it,
// so a rerun replaces the set); touches nothing else.
// It also places a cut-out with transparent margins with and without top, measures it and removes it again.
// Its still is the frame at PCS_PROOF(...).frame. It throws when an assertion fails.
function PCS_PROOF(styleName) {
  var id = styleName || PCS.STYLE_DEFAULT;
  PCS.warnings = []; PCS.use(id);
  PCS.need('place-things');
  var S = PCS.S; var name = 'CR PIECE PROOF place-things ' + id;
  var fail = function (what) { throw new Error('place-things proof: ' + what); };
  var near = function (a, b) { return Math.abs(a[0] - b[0]) <= 1 && Math.abs(a[1] - b[1]) <= 1; };
  var pl = PCS.place({ name: name, duration: 4, replace: true });
  var c = pl.comp; var shown = PCS.warnings.length;
  // a small comp of native text: the page's source, its lines 44 px apart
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
  var foot = PCS.toWorld(page, [pageSrc.width / 2, pageSrc.height, 0], 0);
  if (Math.abs(foot[1]) > 1) { fail('the page\'s foot is at y ' + foot[1] + ', not on the ground'); }
  if (!near([foot[0], foot[2]], [-60, 1500])) { fail('the page\'s foot is at [' + foot[0] + ', ' + foot[2] + '], not at its at [-60, 1500]'); }
  if (PCS.num(page, 'lineh', 0) !== 44) { fail('the page\'s comment says lineh ' + PCS.num(page, 'lineh', 0) + ' (' + page.comment + ')'); }
  if (PCS.num(page, 'srcw', 0) !== 760) { fail('the page\'s comment says srcw ' + PCS.num(page, 'srcw', 0)); }
  if (PCS.warnings.length !== shown) { fail('a lean of 6 warned: ' + PCS.warnings.slice(shown).join(' | ')); }
  // a card lying on the ground in front of the page; point(u, v) agrees with where each source pixel lands
  var cardSrc = sheet('card', null, 600, 380, S.quiet);
  var lie = PCS.placeLie(pl, { name: 'card', src: cardSrc, at: [300, 820], width: 520 });
  var corners = [[0, 0], [cardSrc.width, 0], [0, cardSrc.height], [cardSrc.width, cardSrc.height]];
  for (var q = 0; q < corners.length; q++) {
    var w = PCS.toWorld(lie.layer, [corners[q][0], corners[q][1], 0], 0); var p = lie.point(corners[q][0], corners[q][1]);
    if (!near(p, [w[0], w[2]])) { fail('point(' + corners[q].join(', ') + ') gave [' + p.join(', ') + '], but that pixel is at [' + w[0] + ', ' + w[2] + ']'); }
    if (Math.abs(w[1] + 1) > 0.5) { fail('the card lies at y ' + w[1] + ', not -1'); }
  }
  // read the right way up from the lens: its top edge (v = 0) is the far one, its bottom edge the near one at its at
  var nl = lie.point(0, cardSrc.height); var fl = lie.point(0, 0); var nr = lie.point(cardSrc.width, cardSrc.height);
  if (!near(nl, [300 - 260, 820])) { fail('the card\'s near-left corner is at [' + nl.join(', ') + '], not [40, 820]'); }
  if (!(fl[1] > nl[1])) { fail('the card\'s top edge is nearer the lens than its bottom edge (upside down from the camera)'); }
  if (!(nr[0] > nl[0])) { fail('the card is mirrored: its right edge is left of its left edge'); }
  // two cut-outs: one beside the page that casts a shadow, one at the lens's edge that does not; their art is missing
  shown = PCS.warnings.length;
  var prop = PCS.placeProp(pl, { name: 'prop', src: '/no/such/file.png', at: [-600, 1350], height: 420 });
  if (!prop || !prop.source) { fail('a prop with no art returned no layer'); }
  if (PCS.warnings.length !== shown + 1) { fail('a prop with no art gave ' + (PCS.warnings.length - shown) + ' warnings, not one'); }
  if (PCS.warnings[shown].indexOf('/no/such/file.png') < 0) { fail('the warning does not name the missing file: ' + PCS.warnings[shown]); }
  var edge = PCS.placeProp(pl, { name: 'edge prop', src: '/no/such/file.png', at: [470, -250], height: 600, near: true });
  var pf = PCS.toWorld(prop, [prop.source.width / 2, prop.source.height, 0], 0);
  if (Math.abs(pf[1]) > 1 || !near([pf[0], pf[2]], [-600, 1350])) { fail('the prop\'s foot is at ' + pf.join(', ')); }
  var cast = function (L) { return L.property(PCS.MG).property('ADBE Casts Shadows').value; };
  if (cast(edge) !== 0 || cast(prop) !== 1 || cast(page) !== 1) { fail('casts shadows: page ' + cast(page) + ', prop ' + cast(prop) + ', near prop ' + cast(edge)); }
  // everything is under the lights, with motion blur on
  for (var n = 1; n <= c.numLayers; n++) {
    var L = c.layer(n); if (L.index === pl.vignette.index || !(L instanceof AVLayer)) { continue; }
    if (L.index < pl.ambient.index) { fail('"' + L.name + '" sits above the lights'); }
    if (!L.motionBlur) { fail('"' + L.name + '" has motion blur off'); }
  }
  // a lineHeight on a page leaning past 12 degrees warns
  shown = PCS.warnings.length;
  PCS.placeStand(pl, { name: 'tilted page', src: pageSrc, at: [0, 3000], width: 300, lean: 20, lineHeight: 44 });
  if (PCS.warnings.length !== shown + 1) { fail('a lean of 20 with a lineHeight gave no warning'); }
  for (var r = c.numLayers; r >= 1; r--) {
    var TL = c.layer(r); if (TL.name.indexOf('tilted page') !== 0) { continue; }
    var ts = TL.source; TL.remove(); if (ts instanceof FootageItem && ts.usedIn.length === 0) { ts.remove(); }
  }
  PCS.warnings = PCS.warnings.slice(0, shown);
  // a cut-out with a transparent margin above and below the thing (opaque rows 100 to 560 of 600), placed both ways:
  // without top, height spans from its foot row to the image's top edge; with top, the thing itself is height tall
  var cut = app.project.items.addComp(c.name + ' cut-out', 400, 600, 1, 4, 30);
  var body0 = cut.layers.addSolid(S.quiet, 'thing', 300, 460, 1); PCS.TG(body0).property('ADBE Position').setValue([200, 330]);
  var plain = PCS.placeProp(pl, { name: 'margin prop', src: cut, at: [-300, 2600], height: 300, foot: 560, shadow: 0 });
  var topped = PCS.placeProp(pl, { name: 'topped prop', src: cut, at: [300, 2600], height: 300, foot: 560, top: 100, shadow: 0 });
  var f1 = PCS.toWorld(plain, [200, 560, 0], 0); var f2 = PCS.toWorld(topped, [200, 560, 0], 0);
  if (Math.abs(f1[1]) > 1 || Math.abs(f2[1]) > 1 || !near([f1[0], f1[2]], [-300, 2600]) || !near([f2[0], f2[2]], [300, 2600])) { fail('with and without top the foot is at ' + f1.join(', ') + ' and ' + f2.join(', ') + ', not on the ground at its at'); }
  var e1 = PCS.toWorld(plain, [200, 0, 0], 0); var v1 = PCS.toWorld(plain, [200, 100, 0], 0); var v2 = PCS.toWorld(topped, [200, 100, 0], 0);
  if (Math.abs(e1[1] + 300) > 2) { fail('without top the image\'s top edge is ' + (-e1[1]) + ' above the ground, not height 300'); }
  if (Math.abs(v2[1] + 300) > 2) { fail('with top the thing\'s visible top is ' + (-v2[1]) + ' above the ground, not height 300'); }
  if (!(-v1[1] < 300 - 40)) { fail('without top the thing\'s visible top is ' + (-v1[1]) + ' above the ground; the margin should take part of height'); }
  var tooHigh = null; try { PCS.placeProp(pl, { name: 'bad top', src: cut, height: 300, foot: 560, top: 560 }); } catch (eTop) { tooHigh = String(eTop.message || eTop); }
  if (!tooHigh || tooHigh.indexOf('bad top') < 0) { fail('a top at the foot row did not throw naming the prop'); }
  for (var cr = c.numLayers; cr >= 1; cr--) { var CL = c.layer(cr); if (CL.name === 'margin prop' || CL.name === 'topped prop' || CL.name === 'bad top') { CL.remove(); } }
  var thingSrc = body0.source; cut.remove(); try { if (thingSrc.usedIn.length === 0) { thingSrc.remove(); } } catch (eSrc) {}
  // the proof's own view: a camera low over the near ground, looking down the place toward the page
  var cam = c.layers.addCamera('proof camera', [540, 960]);
  PCS.TG(cam).property('ADBE Position').setValue([0, -1050, -900]);
  PCS.TG(cam).property('ADBE Anchor Point').setValue([0, -80, 1400]);
  return { comp: c.name, id: c.id, frame: 2, warnings: PCS.warnings };
}
