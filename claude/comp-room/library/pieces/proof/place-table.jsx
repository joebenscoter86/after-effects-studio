// Proof scene for the place-table world: the table built whole from its shipped art, a page of native text (notes.md)
// standing on the plinth's top at the far end, an accent line laid along the map's path from the first landmark to the
// plinth, and a camera flown through four of its stations: the low opening view (the near things soft at the lens's
// edge), the first landmark, the page on the plinth (read there) and the wide view from high on the right.
// Four frames side by side: open, landmark-1, far, wide.
// Run in one eval.run (rollback: false):
//   $.evalFile(File('<library>/pieces/pcs-core.jsx')); $.evalFile(File('<library>/pieces/proof/place-table.jsx'));
//   return PCS_PROOF('house');
// PCS_PROOF(style, fault) takes a second argument for the picture checks' fixtures, absent for the proof itself:
//   'tint'     a sepia Tint adjustment layer over the whole frame;
//   'caption'  a caption (a 2D text layer named 'caption', centred, its middle at 62% of the frame's height, on screen
//              only during the rest at far) with the far station moved so the page's lines lie under it there;
//   'small'    the far station's eye pulled back along its view, so the page's lines are small.
// Makes one new comp named 'CR PIECE PROOF place-table <style>' and its page comp (named after it, so a rerun replaces
// the set), and for a moment a second, art-less comp that it removes; touches nothing else. It throws when an assertion fails.
function PCS_PROOF(styleName, fault) {
  var id = styleName || PCS.STYLE_DEFAULT;
  PCS.warnings = []; PCS.use(id);
  PCS.need('place-table'); PCS.need('place-things'); PCS.need('place-states'); PCS.need('place-flight');
  var S = PCS.S; var name = 'CR PIECE PROOF place-table ' + id;
  var fail = function (what) { throw new Error('place-table proof: ' + what); };
  var dimOf = function (L) { var T = L.property('ADBE Effect Parade').property('dim'); return T ? T.property(3).value : 0; };
  if (fault !== undefined && fault !== null && fault !== 'tint' && fault !== 'caption' && fault !== 'small') { fail('fault "' + fault + '" is not tint, caption or small'); }
  var old = PCS.findItem(name + ' (blockout)'); if (old) { PCS.removeComp(old); }
  // with a missing ground the place still builds, as a blockout with a warning
  var probe = PCS.placeTable({ name: name + ' probe', duration: 1, replace: true, things: false, art: { ground: '/no/such.png' } });
  if (probe.pl.blockout !== true) { fail('with no ground art the place is not marked a blockout'); }
  if (PCS.warnings.length !== 1 || PCS.warnings[0].indexOf('/no/such.png') < 0) { fail('a missing ground gave ' + PCS.warnings.length + ' warnings: ' + PCS.warnings.join(' | ')); }
  var probeThings = 0; for (var pk in probe.things) { if (probe.things.hasOwnProperty(pk)) { probeThings++; } }
  if (probeThings) { fail('things: false still built ' + probeThings + ' things'); }
  PCS.removeComp(probe.pl.comp); PCS.warnings = [];
  // with one thing's art missing, its flat card stands in and the place is a blockout too, with its things and stations
  var thin = PCS.placeTable({ name: name + ' probe', duration: 1, replace: true, art: { 'landmark-1': '/no/such/landmark.png' } });
  if (thin.pl.blockout !== true) { fail('with landmark-1\'s art missing the place is not marked a blockout'); }
  var bn = name + ' probe (blockout)';
  if (thin.pl.comp.name !== bn) { fail('with landmark-1\'s art missing the comp is named "' + thin.pl.comp.name + '", not "' + bn + '"'); }
  if (!thin.things['landmark-1'] || !thin.things.map || !thin.things.base || !thin.stations.far) { fail('with landmark-1\'s art missing the build did not return its things and stations'); }
  PCS.removeComp(thin.pl.comp); PCS.warnings = [];
  // dressed with other art: slots lays fields over a copy of the data; art alone on a cut-out warns that its foot is the shipped art's
  var data = PCS.readPlace('table'); var lib = PCS.dir + '/places/table/';
  var badSlot = null; try { PCS.placeBuild(data, { name: name + ' probe', duration: 1, replace: true, slots: { tower: { height: 10 } } }); } catch (eSlot) { badSlot = String(eSlot.message || eSlot); }
  if (!badSlot || badSlot.indexOf('"tower"') < 0 || PCS.findItem(name + ' probe')) { fail('slots naming no slot of the place did not throw before building: ' + badSlot); }
  var dressed = PCS.placeBuild(data, { name: name + ' probe', duration: 1, replace: true,
    art: { 'landmark-2': lib + 'landmark-3.png' },
    slots: { 'landmark-1': { file: lib + 'landmark-4.png', foot: 639, top: 40, height: 300, at: [0, 2650] }, 'near-left': { lit: 0.3 } } });
  var footWarn = []; for (var fw = 0; fw < PCS.warnings.length; fw++) { if (PCS.warnings[fw].indexOf('no foot in slots') >= 0) { footWarn.push(PCS.warnings[fw]); } }
  if (footWarn.length !== 1 || footWarn[0].indexOf('"landmark-2"') < 0) { fail('art on a cut-out with no foot gave ' + footWarn.length + ' foot warnings: ' + footWarn.join(' | ')); }
  var d1 = dressed.things['landmark-1'];
  if (d1.source.name !== 'landmark-4.png') { fail('slots file did not dress landmark-1: it shows ' + d1.source.name); }
  var d1f = PCS.toWorld(d1, null, 0); var d1t = PCS.toWorld(d1, [d1.source.width / 2, 40, 0], 0);
  if (Math.abs(d1f[0]) > 1 || Math.abs(d1f[2] - 2650) > 1 || Math.abs(d1f[1]) > 0.5) { fail('slots at did not move landmark-1: its foot is at ' + d1f.join(', ')); }
  if (Math.abs(d1t[1] + 300) > 2) { fail('slots top and height: landmark-1\'s top row is ' + (-d1t[1]) + ' above the ground, not 300'); }
  if (dimOf(dressed.things['near-left']) !== 70) { fail('slots lit 0.3 dims near-left by ' + dimOf(dressed.things['near-left']) + ', not 70'); }
  var s1 = data.slots[3];
  if (s1.id !== 'landmark-1' || s1.file !== 'landmark-1.png' || s1.height !== 430 || s1.at[0] !== -230 || s1.top !== undefined || data.slots[8].id !== 'near-left' || data.slots[8].lit !== 0.6) { fail('placeBuild changed the data object it was given'); }
  PCS.removeComp(dressed.pl.comp); PCS.warnings = [];

  var t = PCS.placeTable({ name: name, duration: 6, replace: true });
  var pl = t.pl; var c = pl.comp;
  if (pl.blockout !== false) { fail('the shipped art is there, but the place is a blockout'); }
  if (PCS.warnings.length) { fail('the shipped art gave warnings: ' + PCS.warnings.join(' | ')); }
  if (c.renderer !== 'ADBE Advanced 3d') { fail('renderer is ' + c.renderer); }
  var want = ['open', 'landmark-1', 'landmark-2', 'landmark-3', 'landmark-4', 'far', 'wide'];
  for (var w = 0; w < want.length; w++) {
    var st = t.stations[want[w]];
    if (!st || !st.eye || !st.look || st.eye.length !== 3 || st.look.length !== 3) { fail('no station "' + want[w] + '" with an eye and a look'); }
  }
  var slots = ['map', 'landmark-1', 'landmark-2', 'landmark-3', 'landmark-4', 'base', 'near-left', 'near-right'];
  for (var s = 0; s < slots.length; s++) { if (!t.things[slots[s]]) { fail('no thing for slot ' + slots[s]); } }
  // each landmark stands on its plateau: its foot is where the map's plateau middle (measured on the art) lies
  var map = t.things.map; var plateaus = [[414, 1575], [736, 1112], [288, 692], [746, 313]];
  for (var p = 0; p < 4; p++) {
    var L = t.things['landmark-' + (p + 1)]; var on = map.point(plateaus[p][0], plateaus[p][1]);
    var foot = PCS.toWorld(L, null, 0);   // its anchor is its foot (its slot's foot row)
    if (Math.abs(foot[1]) > 0.5) { fail('landmark-' + (p + 1) + '\'s foot is at y ' + foot[1] + ', not on the ground'); }
    if (Math.abs(foot[0] - on[0]) > 3 || Math.abs(foot[2] - on[1]) > 3) { fail('landmark-' + (p + 1) + ' stands at [' + foot[0] + ', ' + foot[2] + '], not on its plateau at [' + on.join(', ') + ']'); }
  }
  if (dimOf(t.things['near-left']) !== 40 || dimOf(t.things['landmark-1']) !== 0) { fail('lit: the near cards are dimmed ' + dimOf(t.things['near-left']) + ', the observatory ' + dimOf(t.things['landmark-1'])); }

  // the page: a small comp of native text, standing on the plinth's top, a little behind its face
  var pc = app.project.items.addComp(c.name + ' notes.md', 760, 520, 1, 6, 30); pc.bgColor = S.surface;
  var bg = pc.layers.addSolid(S.surface, 'notes paper', 760, 520, 1); bg.name = 'paper';
  var head = pc.layers.addText('notes.md'); PCS.setText(head, { size: 58, color: S.type, anchor: 'left' });
  var hd = head.property('ADBE Text Properties').property('ADBE Text Document'); var hv = hd.value; hv.justification = ParagraphJustification.LEFT_JUSTIFY; hd.setValue(hv);
  var hr = head.sourceRectAtTime(0, false); PCS.TG(head).property('ADBE Anchor Point').setValue([hr.left, hr.top, 0]); PCS.TG(head).property('ADBE Position').setValue([56, 60]);
  var notes = ['- water the plants on monday', '- the blue chair goes by the door', '- call back about the lamp', '- buy rope and two hooks', '- the shelf is 90 cm wide', '- sweep before friday'];
  var body = pc.layers.addText(notes.join('\r')); var bd = body.property('ADBE Text Properties').property('ADBE Text Document'); var bv = bd.value;
  bv.fontSize = 32; bv.fillColor = S.type; bv.justification = ParagraphJustification.LEFT_JUSTIFY; bv.leading = 44;
  var fo = PCS.font(S.weight); if (fo) { bv.fontObject = fo; } bd.setValue(bv);
  var br = body.sourceRectAtTime(0, false); PCS.TG(body).property('ADBE Anchor Point').setValue([br.left, br.top, 0]); PCS.TG(body).property('ADBE Position').setValue([56, 170]);
  var base = t.things.base; var top = PCS.toWorld(base, [base.source.width / 2, 11, 0], 0);   // row 11: the plinth's top edge in its art
  var page = PCS.placeStand(pl, { name: 'page', src: pc, at: [top[0], top[2] + 20], width: 640, shadow: 0, lineHeight: 44 });
  var pp = PCS.TG(page).property('ADBE Position'); var pv0 = pp.value; pp.setValue([pv0[0], top[1] + 6, pv0[2]]);

  // the line: from the observatory along the map's path, over each plateau, to the plinth's front
  var path = [[360, 1640], [300, 1440], [310, 1340], [470, 1285], [650, 1255], [720, 1200], [736, 1112], [770, 1000], [700, 920], [520, 875], [360, 830],
    [288, 692], [320, 580], [470, 480], [650, 420], [746, 313], [790, 150], [800, 0]];
  var pts = []; for (var q = 0; q < path.length; q++) { pts.push(map.point(path[q][0], path[q][1])); }
  pts.push([top[0], top[2] - 90]);
  var line = PCS.placeLine(pl, { name: 'route', points: pts, t: 1.0, dur: 2.2, width: 10 });

  // the flight: open, the first landmark, the page on the plinth (read there), then high and wide
  var stations = t.stations; stations.far.focus = page; stations.far.reads = page;
  var pageLines = function () { return PCS.toWorld(page, [380, 170 + 3 * 44, 0], 0); };   // the middle of the page's lines
  if (fault === 'small') {
    var e = stations.far.eye; var k0 = stations.far.look;
    stations.far.eye = [k0[0] + (e[0] - k0[0]) * 3.2, k0[1] + (e[1] - k0[1]) * 3.2, k0[2] + (e[2] - k0[2]) * 3.2];
  }
  if (fault === 'caption') {
    // lift the camera so the lines drop to the caption row: on screen, y moves by zoom * dy / depth
    var mid = pageLines(); var depth = mid[2] - stations.far.eye[2];
    var nowY = 960 + 1400 * (mid[1] - stations.far.look[1]) / depth; var dy = (1190 - nowY) * depth / 1400;
    stations.far.eye = [stations.far.eye[0], stations.far.eye[1] - dy, stations.far.eye[2]]; stations.far.look = [stations.far.look[0], stations.far.look[1] - dy, stations.far.look[2]];
  }
  // the framing from each station, before any flight: far frames the page on screen and clear of a caption row at
  // 62 % of the height; wide holds the four landmarks; near-left is behind the lens from far
  var capRow = [Math.round(c.height * 0.62) - 60, Math.round(c.height * 0.62) + 60];
  var layersBefore = c.numLayers; var itemsBefore = app.project.numItems;
  var framed = PCS.placeFraming(pl, stations, { page: page, base: t.things.base, map: t.things.map, 'landmark-1': t.things['landmark-1'], 'landmark-2': t.things['landmark-2'],
    'landmark-3': t.things['landmark-3'], 'landmark-4': t.things['landmark-4'], 'near-left': t.things['near-left'] }, { row: capRow });
  if (c.numLayers !== layersBefore || app.project.numItems !== itemsBefore) { fail('placeFraming left ' + (c.numLayers - layersBefore) + ' layers and ' + (app.project.numItems - itemsBefore) + ' items behind'); }
  var fp = framed.far.page;
  if (!fault && (fp.onScreen !== 1 || fp.behind || fp.underRow !== 0)) { fail('from far the page frames as ' + fp.box.join(', ') + ' (on screen ' + fp.onScreen + ', under the row ' + fp.underRow + ')'); }
  for (var lm = 1; lm <= 4; lm++) { var fw4 = framed.wide['landmark-' + lm]; if (fw4.onScreen !== 1 || fw4.behind) { fail('from wide landmark-' + lm + ' frames as ' + fw4.box.join(', ') + ' (on screen ' + fw4.onScreen + ')'); } }
  if (framed.far['near-left'].behind !== true) { fail('from far the near cards are behind the lens, but framing says behind ' + framed.far['near-left'].behind); }
  if (framed.open['near-left'].behind !== false) { fail('from open the near cards are in front of the lens, but framing says behind'); }
  // the shares are measured, not only 1 or 0: from wide the near cards stand at the frame's lower-left corner, partly in it
  var nlw = framed.wide['near-left'];
  if (!(nlw.onScreen > 0 && nlw.onScreen < 1)) { fail('from wide the near cards frame as ' + nlw.box.join(', ') + ', on screen ' + nlw.onScreen + ', not partly'); }
  // and a band over the page is covered: a row the page lies under reads more than 0. The row is taken from the page's own
  // box from far, so it holds under every fault (small pulls far back); under the caption fault it is the caption row itself
  var fb = framed.far.page.box; var fm = Math.round((fb[1] + fb[3]) / 2);
  var lineRow = fault === 'caption' ? capRow : [fm - 50, fm + 50];
  var under = PCS.placeFraming(pl, { far: stations.far }, { page: page }, { row: lineRow }).far.page.underRow;
  if (!(under > 0)) { fail('the page lies under the row [' + lineRow.join(', ') + '] from far, but framing says underRow ' + under); }
  if (fault === 'caption' && !(framed.far.page.underRow > 0)) { fail('under the caption fault the page\'s lines are in the caption row, but framing says underRow ' + framed.far.page.underRow); }
  var midway = null; try { PCS.placeFraming(pl, { far: stations.far }, [page, PCS.findItem(name + ' notes.md').layer(1)]); } catch (eF) { midway = String(eF.message || eF); }
  if (!midway || c.numLayers !== layersBefore || app.project.numItems !== itemsBefore) { fail('placeFraming throwing midway left the comp changed (' + midway + ')'); }
  // throwing after its camera is made (a zoom After Effects refuses) leaves the comp as found too
  var late = null; try { PCS.placeFraming(pl, { far: stations.far }, { page: page }, { zoom: -5 }); } catch (eZ) { late = String(eZ.message || eZ); }
  if (!late || c.numLayers !== layersBefore || app.project.numItems !== itemsBefore) { fail('placeFraming throwing after its camera was made left the comp changed (' + late + ', ' + (c.numLayers - layersBefore) + ' layers)'); }
  var legs = [
    { to: 'open', arrive: 0, travel: 0 },
    { to: 'landmark-1', arrive: 1.7, travel: 1.3 },
    { to: 'far', arrive: 3.4, travel: 1.4 },
    { to: 'wide', arrive: 5.2, travel: 1.2 }
  ];
  var fl = PCS.placeFlight(pl, { stations: stations, legs: legs, hops: [{ t: 2.1, dur: 1.2, by: [0, -260, 0] }] });
  // no leg of the example's flight is too fast to read (the small fault pulls far back, so its legs may warn)
  if (!fault) {
    for (var pg = 0; pg < fl.legs.length; pg++) { if (!(fl.legs[pg].picture <= 0.3)) { fail('the leg ' + fl.legs[pg].from + ' to ' + fl.legs[pg].to + ' moves ' + fl.legs[pg].picture + ' of the frame in one frame'); } }
    for (var wn = 0; wn < PCS.warnings.length; wn++) { if (PCS.warnings[wn].indexOf('placeFlight:') === 0) { fail('the flight warned: ' + PCS.warnings[wn]); } }
  }
  var mk = fl.camera.property('ADBE Marker'); var said = false;
  for (var m = 1; m <= mk.numKeys; m++) { if (mk.keyValue(m).comment === 'rest far reads=page') { said = true; } }
  if (!said) { fail('no rest marker says the page is read at far'); }
  // the framing agrees with the real flight resting at far: the page's corners on screen at its arrival, within 2 px
  var pr = page.sourceRectAtTime(0, false); var cs = [[pr.left, pr.top], [pr.left + pr.width, pr.top], [pr.left + pr.width, pr.top + pr.height], [pr.left, pr.top + pr.height]];
  var bx = [Infinity, Infinity, -Infinity, -Infinity];
  for (var cq = 0; cq < 4; cq++) { var os = PCS.onScreen(page, [cs[cq][0], cs[cq][1], 0], legs[2].arrive); bx = [Math.min(bx[0], os[0]), Math.min(bx[1], os[1]), Math.max(bx[2], os[0]), Math.max(bx[3], os[1])]; }
  for (var bq = 0; bq < 4; bq++) { if (Math.abs(bx[bq] - fp.box[bq]) > 2) { fail('placeFraming puts the page at ' + fp.box.join(', ') + ' from far, the flight resting there at ' + bx.join(', ')); } }
  // the focus stays in front of the lens all the way: a focus point the camera has flown past reads 0, a full blur
  var fdp = fl.camera.property('ADBE Camera Options Group').property('ADBE Camera Focus Distance');
  for (var ff = 0; ff < Math.round(c.duration / c.frameDuration); ff++) {
    var fdv = fdp.valueAtTime(ff * c.frameDuration, false);
    if (!(fdv > 200 * c.width / 1080)) { fail('at ' + (ff * c.frameDuration).toFixed(3) + ' s the focus distance is ' + fdv + ': the focus is behind or at the lens'); }
  }
  // at far, the page's lines are on screen and (unless asked otherwise) clear of the caption row
  var restFar = 3.7; var lt = PCS.onScreen(page, [380, 170, 0], restFar); var lb = PCS.onScreen(page, [380, 170 + 6 * 44, 0], restFar);
  if (lt[1] < 0 || lb[1] > c.height || lt[0] < 0 || lt[0] > c.width) { fail('at far the page\'s lines are off screen (' + lt.join(', ') + ' to ' + lb.join(', ') + ')'); }
  var row = Math.round(c.height * 0.62);
  if (!fault && lb[1] > row - 60) { fail('at far the page\'s last line is at y ' + lb[1] + ', into the caption row at ' + row); }
  var lineHeightOnScreen = (lb[1] - lt[1]) / 6;
  if (!fault && lineHeightOnScreen < 40) { fail('at far one line of the page is ' + lineHeightOnScreen + ' px high, too small to read'); }
  if (fault === 'small' && lineHeightOnScreen > 24) { fail('the small fault left the lines ' + lineHeightOnScreen + ' px high'); }
  if (fault === 'caption') {
    if (!(lt[1] - 40 < row && lb[1] + 40 > row)) { fail('the caption row at ' + row + ' does not lie over the page\'s lines (' + lt[1] + ' to ' + lb[1] + ')'); }
    var cap = c.layers.addText('what it learns'); cap.name = 'caption'; PCS.setText(cap, { size: 64, color: S.type });
    PCS.TG(cap).property('ADBE Position').setValue([c.width / 2, row]);
    // on screen only while the camera rests at far, as a reel's caption lasts its phrase: the caption check samples a
    // caption's stretch two frames in, at its middle and two frames before it goes, so all three fall on the page
    cap.inPoint = legs[2].arrive; cap.outPoint = legs[3].arrive - legs[3].travel;
  }
  if (fault === 'tint') {
    var adj = c.layers.addSolid([0, 0, 0], 'sepia', c.width, c.height, 1); adj.adjustmentLayer = true;
    var tn = adj.property('ADBE Effect Parade').addProperty('ADBE Tint');
    tn.property(1).setValue([0.16, 0.10, 0.04]); tn.property(2).setValue([1, 0.86, 0.62]); tn.property(3).setValue(70);
  }
  // the line lies on the table and stays the accent colour
  var lc = line.layer.property('ADBE Root Vectors Group').property('line').property('ADBE Vectors Group').property('ADBE Vector Graphic - Stroke').property('ADBE Vector Stroke Color').value;
  if (Math.abs(lc[0] - S.accent[0]) > 0.002 || Math.abs(lc[1] - S.accent[1]) > 0.002 || Math.abs(lc[2] - S.accent[2]) > 0.002) { fail('the line is not the accent colour'); }
  // every rendered layer sits under the lights, the vignette over them
  for (var r = 1; r <= c.numLayers; r++) {
    var RL = c.layer(r); if (RL.index === pl.vignette.index || !(RL instanceof AVLayer) || RL.nullLayer || RL.adjustmentLayer || RL.name === 'caption') { continue; }
    if (RL.index < pl.ambient.index) { fail('"' + RL.name + '" sits above the lights'); }
  }
  return { comp: c.name, id: c.id, frames: [0.3, 2.0, 3.6, 5.4], across: true, warnings: PCS.warnings };
}
