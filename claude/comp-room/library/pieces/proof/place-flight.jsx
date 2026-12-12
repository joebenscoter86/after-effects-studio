// Proof scene for the place-flight piece: the place-things scene (a blockout place, a page titled notes.md standing on
// the ground, a card lying in front of it, a prop beside it and a tall prop far behind) flown through by a camera: from a
// wide opening view it swings out round to the right (one roving key) and lands over the card, rests, then hops up a
// little on its way to the page and rests on it, focused on the page so the far prop and the ground's far edge go soft;
// then it backs off to a last station, still looking at the page, focused on a point well short of half the distance
// to it (a near thing held sharp), whose rest must keep that near focus exactly.
// Three frames side by side: mid-swing (motion blur), the rest on the card, the rest on the page.
// Run in one eval.run (rollback: false):
//   $.evalFile(File('<library>/pieces/pcs-core.jsx')); $.evalFile(File('<library>/pieces/proof/place-flight.jsx'));
//   return PCS_PROOF('house');
// Makes one new comp named 'CR PIECE PROOF place-flight <style> (blockout)' and its page and card comps (named after it,
// so a rerun replaces the set); touches nothing else.
// Then, in three blockout places it reads and removes (named '<comp> fast', '<comp> eased' and '<comp> whip'): two legs
// of 0.63 s in the example place's scale that warn as too fast, a one-frame hop between close stations that does not;
// the same legs flown at the times the warnings suggest, under the limit; and the same legs marked fast: true, which do
// not warn and key the eye, the look and the hops the same. And in three more ('<comp> pass', 'calm' and 'whipped'):
// a leg of 40 frames low past two cut-outs that warns as passing close to one, the same leg at the time the warning
// suggests, which does not, and the same leg marked fast: true, which does not warn and keys the eye the same.
// Its still is the frames at PCS_PROOF(...).frames, side by side. It throws when an assertion fails.
function PCS_PROOF(styleName) {
  var id = styleName || PCS.STYLE_DEFAULT;
  PCS.warnings = []; PCS.use(id);
  PCS.need('place-things'); PCS.need('place-flight');
  var S = PCS.S; var name = 'CR PIECE PROOF place-flight ' + id;
  var fail = function (what) { throw new Error('place-flight proof: ' + what); };
  var dist = function (a, b) { return Math.sqrt(Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2) + Math.pow(a[2] - b[2], 2)); };
  var pl = PCS.place({ name: name, duration: 4, replace: true });
  var c = pl.comp;
  // the place-things scene: a page of native text standing on the ground, a card lying in front of it, props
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
  var card = PCS.placeLie(pl, { name: 'card', src: cardSrc, at: [300, 820], width: 520 });
  var shown = PCS.warnings.length;
  var prop = PCS.placeProp(pl, { name: 'prop', src: '/no/such/file.png', at: [-600, 1350], height: 420 });
  var farProp = PCS.placeProp(pl, { name: 'far prop', src: '/no/such/file.png', at: [700, 4000], height: 1500 });
  PCS.warnings = PCS.warnings.slice(0, shown);   // the props' missing art is the place-things proof's business

  var stations = {
    open: { eye: [0, -1050, -900], look: [0, -80, 1400], focus: [0, 0, 1200] },
    a: { eye: [380, -760, 150], look: [300, 0, 985], focus: [300, -1, 985] },
    b: { eye: [-40, -360, 300], look: [-60, -260, 1527], focus: page, reads: page },
    c: { eye: [-200, -500, 0], look: [-60, -260, 1527], focus: [-150, -450, 300] }
  };
  // validation comes first: an unknown station or overlapping legs throw before any layer is made
  var before = c.numLayers; var said = '';
  try { PCS.placeFlight(pl, { stations: stations, legs: [{ to: 'open', arrive: 0, travel: 0 }, { to: 'nowhere', arrive: 1, travel: 0.5 }] }); } catch (e1) { said = String(e1); }
  if (said.indexOf('"nowhere"') < 0) { fail('an unknown station did not throw a message naming it: ' + said); }
  if (c.numLayers !== before) { fail('an unknown station left ' + (c.numLayers - before) + ' layers behind'); }
  said = '';
  try {
    PCS.placeFlight(pl, { stations: stations, legs: [{ to: 'open', arrive: 0, travel: 0 }, { to: 'a', arrive: 1, travel: 0.5 }, { to: 'b', arrive: 1.2, travel: 0.5 }] });
  } catch (e2) { said = String(e2); }
  if (said.indexOf('"a"') < 0 || said.indexOf('"b"') < 0) { fail('overlapping legs did not throw a message naming both stations: ' + said); }
  if (c.numLayers !== before) { fail('overlapping legs left ' + (c.numLayers - before) + ' layers behind'); }
  // hops are checked first too: one with no dur, two that overlap, one over a leg's arrival each throw, making nothing
  var hopLegs = [{ to: 'open', arrive: 0, travel: 0 }, { to: 'a', arrive: 1, travel: 0.8 }, { to: 'b', arrive: 2.2, travel: 0.8 }];
  var badHops = [
    { hops: [{ t: 1.5, dur: 0, by: [0, -100, 0] }], says: 'has dur 0' },
    { hops: [{ t: 1.4, dur: 0.4, by: [0, -100, 0] }, { t: 1.6, dur: 0.3, by: [0, -100, 0] }], says: 'do not overlap' },
    { hops: [{ t: 0.8, dur: 0.4, by: [0, -100, 0] }], says: 'over the leg to "a"' }
  ];
  for (var bh = 0; bh < badHops.length; bh++) {
    said = ''; try { PCS.placeFlight(pl, { stations: stations, legs: hopLegs, hops: badHops[bh].hops }); } catch (eH) { said = String(eH); }
    if (said.indexOf(badHops[bh].says) < 0 || c.numLayers !== before) { fail('a bad hop (' + badHops[bh].says + ') did not throw before making anything: ' + said + ', ' + (c.numLayers - before) + ' layers'); }
  }
  // a measure that throws after the rig is made leaves nothing behind: a retry finds no half-made flight
  var realShown = PCS.placeView.shown; said = '';
  PCS.placeView.shown = function () { throw new Error('a measure failed'); };
  try { PCS.placeFlight(pl, { stations: stations, legs: hopLegs, things: { page: page } }); } catch (eM) { said = String(eM); } finally { PCS.placeView.shown = realShown; }
  var leftRig = false; for (var lr = 1; lr <= c.numLayers; lr++) { if (c.layer(lr).name.indexOf('P_') === 0 || c.layer(lr).name === 'P camera') { leftRig = true; } }
  if (said.indexOf('a measure failed') < 0 || c.numLayers !== before || leftRig) { fail('a flight whose measure threw left ' + (c.numLayers - before) + ' layers behind (' + said + ')'); }

  var legs = [
    { to: 'open', arrive: 0, travel: 0 },
    { to: 'a', arrive: 0.8, travel: 0.8, via: { eye: [900, -1000, -350], look: [450, -150, 1150] } },
    { to: 'b', arrive: 2.2, travel: 0.8 },
    { to: 'c', arrive: 3.4, travel: 0.6 }
  ];
  var hop = { t: 1.6, dur: 0.5, by: [0, -200, 0] };
  var fl = PCS.placeFlight(pl, { stations: stations, legs: legs, hops: [hop], things: { page: page, card: card, prop: prop, 'far prop': farProp } });
  var cam = fl.camera;
  if (cam.name !== 'P camera' || !(cam instanceof CameraLayer)) { fail('no camera named "P camera"'); }
  var want = {
    position: 'thisComp.layer("P_RIG_A").transform.position + thisComp.layer("P_RIG_B").transform.position',
    poi: 'thisComp.layer("P_LOOK").transform.position',
    focus: ['var c = transform.position, l = transform.pointOfInterest - c, f = thisComp.layer("P_FOCUS").transform.position - c, d = dot(f, normalize(l)), s = 0;\nvar w = [',
      '\ns > 0 ? Math.max(d, s * length(l) / 2) : d;']
  };
  var CO = cam.property('ADBE Camera Options Group');
  if (PCS.TG(cam).property('ADBE Position').expression !== want.position) { fail('the position expression is ' + PCS.TG(cam).property('ADBE Position').expression); }
  if (PCS.TG(cam).property('ADBE Anchor Point').expression !== want.poi) { fail('the point of interest expression is ' + PCS.TG(cam).property('ADBE Anchor Point').expression); }
  var fxs = CO.property('ADBE Camera Focus Distance').expression;
  if (fxs.indexOf(want.focus[0]) !== 0 || fxs.slice(fxs.length - want.focus[1].length) !== want.focus[1]) { fail('the focus distance expression is ' + fxs); }
  var opts = [['ADBE Camera Zoom', 1400], ['ADBE Camera Aperture', 55], ['ADBE Camera Blur Level', 100], ['ADBE Camera Depth of Field', 1]];
  for (var q = 0; q < opts.length; q++) { var ov = CO.property(opts[q][0]).value; if (Math.abs(ov - opts[q][1]) > 0.01) { fail(opts[q][0] + ' is ' + ov + ', not ' + opts[q][1]); } }
  var nulls = [['P_RIG_A', fl.rigA], ['P_RIG_B', fl.rigB], ['P_LOOK', fl.look], ['P_FOCUS', fl.focus]];
  for (var n = 0; n < nulls.length; n++) { if (!nulls[n][1] || nulls[n][1].name !== nulls[n][0] || !nulls[n][1].nullLayer || !nulls[n][1].threeDLayer) { fail('no 3D null named ' + nulls[n][0]); } }
  // at each arrival the camera's world position is the station's eye, and it looks at the station's look
  for (var i = 0; i < legs.length; i++) {
    var st = stations[legs[i].to]; var t = legs[i].arrive;
    var eye = PCS.toWorld(cam, [0, 0, 0], t);
    if (dist(eye, st.eye) > 1) { fail('at ' + t + ' s the camera is at [' + eye.join(', ') + '], not station ' + legs[i].to + '\'s eye [' + st.eye.join(', ') + ']'); }
    var poi = PCS.TG(cam).property('ADBE Anchor Point').valueAtTime(t, false);
    if (dist(poi, st.look) > 1) { fail('at ' + t + ' s the camera looks at [' + poi.join(', ') + '], not station ' + legs[i].to + '\'s look'); }
  }
  // the rest creeps: just before leaving station a the eye has drifted by the default creep, [0, -4, 30]
  var crept = PCS.TG(fl.rigA).property('ADBE Position').valueAtTime(legs[2].arrive - legs[2].travel, false);
  if (dist(crept, [380, -764, 180]) > 0.5) { fail('the eye at the end of rest a is [' + crept.join(', ') + '], not crept to [380, -764, 180]'); }
  // the swing: on its way to a the eye goes out wide to the right, well past both stations' x, through the roving key
  var wide = -1e9; var ra = PCS.TG(fl.rigA).property('ADBE Position');
  for (var sw = 0; sw <= 24; sw++) { wide = Math.max(wide, ra.valueAtTime(legs[1].arrive * sw / 24, false)[0]); }
  if (!(wide > 800)) { fail('on the way to a the camera reaches x ' + wide + ' at most, not swung wide to the right'); }
  var roving = 0; for (var rk = 1; rk <= ra.numKeys; rk++) { if (ra.keyRoving(rk)) { roving++; } }
  if (roving !== 1) { fail(roving + ' roving keys on the eye, not 1'); }
  // the hop: rig B is up by its 'by' halfway through, and back at zero by the arrival at b
  var hb = PCS.TG(fl.rigB).property('ADBE Position');
  if (dist(hb.valueAtTime(hop.t + hop.dur / 2, false), hop.by) > 0.5) { fail('halfway through the hop rig B is at ' + hb.valueAtTime(hop.t + hop.dur / 2, false).join(', ')); }
  if (dist(hb.valueAtTime(legs[2].arrive, false), [0, 0, 0]) > 0.01) { fail('rig B has not come back by the arrival at b'); }
  // focus locks: resting on b, the focus distance is the page's middle's depth along the view
  var tb = 2.5; var ce = PCS.toWorld(cam, [0, 0, 0], tb); var cl = PCS.TG(cam).property('ADBE Anchor Point').valueAtTime(tb, false);
  var mid = PCS.toWorld(page, [pageSrc.width / 2, pageSrc.height / 2, 0], tb);
  var L = [cl[0] - ce[0], cl[1] - ce[1], cl[2] - ce[2]]; var ll = Math.sqrt(L[0] * L[0] + L[1] * L[1] + L[2] * L[2]);
  var depth = ((mid[0] - ce[0]) * L[0] + (mid[1] - ce[1]) * L[1] + (mid[2] - ce[2]) * L[2]) / ll;
  var fd = CO.property('ADBE Camera Focus Distance').valueAtTime(tb, false);
  if (Math.abs(fd - depth) > 1) { fail('resting on b the focus distance is ' + fd + ', not the page\'s depth ' + depth); }
  // a near focus holds: resting on c, the focus distance is its focus point's depth, under half the look's distance
  var FD = CO.property('ADBE Camera Focus Distance'); var fp = stations.c.focus;
  var depthAt = function (tt, p) {
    var e = PCS.toWorld(cam, [0, 0, 0], tt); var lk = PCS.TG(cam).property('ADBE Anchor Point').valueAtTime(tt, false);
    var V = [lk[0] - e[0], lk[1] - e[1], lk[2] - e[2]]; var vl = Math.sqrt(V[0] * V[0] + V[1] * V[1] + V[2] * V[2]);
    return { depth: ((p[0] - e[0]) * V[0] + (p[1] - e[1]) * V[1] + (p[2] - e[2]) * V[2]) / vl, half: vl / 2 };
  };
  for (var tc = 3.4; tc < 4 - 0.0005; tc += 0.1) {
    var dc = depthAt(tc, fp); var fc = FD.valueAtTime(tc, false);
    if (!(dc.depth < dc.half)) { fail('station c\'s focus is not near: its depth ' + dc.depth + ' is not under half the look\'s distance ' + dc.half); }
    if (Math.abs(fc - dc.depth) > 0.5) { fail('resting on c at ' + tc.toFixed(2) + ' s the focus distance is ' + fc + ', not its near focus point\'s depth ' + dc.depth); }
  }
  // the focus distance has no step at either end of a leg: no frame's step is over three times the larger step beside it (plus 2 px)
  var fdf = []; var nf = Math.round(c.duration / c.frameDuration);
  for (var ff = 0; ff < nf; ff++) { fdf.push(FD.valueAtTime(ff * c.frameDuration, false)); }
  for (var fs = 1; fs < nf - 1; fs++) {
    var step = Math.abs(fdf[fs] - fdf[fs - 1]); var nb = Math.max(fs > 1 ? Math.abs(fdf[fs - 1] - fdf[fs - 2]) : 0, Math.abs(fdf[fs + 1] - fdf[fs]));
    if (step > 3 * nb + 2) { fail('the focus distance jumps ' + step.toFixed(1) + ' at ' + (fs * c.frameDuration).toFixed(3) + ' s, against ' + nb.toFixed(1) + ' beside it'); }
  }
  // the rests: markers on the camera, one per leg after the first, each lasting the rest
  if (fl.rests.length !== 3) { fail(fl.rests.length + ' rests, not 3'); }
  var mk = cam.property('ADBE Marker');
  if (mk.numKeys !== 3) { fail(mk.numKeys + ' markers on the camera, not 3'); }
  var comments = ['rest a', 'rest b reads=page', 'rest c']; var spans = [[0.8, 1.4], [2.2, 2.8], [3.4, 4]];
  for (var m = 0; m < 3; m++) {
    var mv = mk.keyValue(m + 1);
    if (mv.comment !== comments[m]) { fail('marker ' + (m + 1) + ' says "' + mv.comment + '", not "' + comments[m] + '"'); }
    if (Math.abs(mk.keyTime(m + 1) - spans[m][0]) > 0.001 || Math.abs(mv.duration - (spans[m][1] - spans[m][0])) > 0.001) { fail('marker ' + (m + 1) + ' runs ' + mk.keyTime(m + 1) + ' s for ' + mv.duration + ' s'); }
    if (fl.rests[m].id !== legs[m + 1].to || Math.abs(fl.rests[m].from - spans[m][0]) > 0.001 || Math.abs(fl.rests[m].to - spans[m][1]) > 0.001) { fail('rest ' + m + ' is ' + fl.rests[m].id + ' ' + fl.rests[m].from + ' to ' + fl.rests[m].to); }
  }
  if (fl.rests[0].reads !== null || fl.rests[1].reads !== page || fl.rests[2].reads !== null) { fail('the rests\' reads are wrong'); }
  // the place's stack still holds: the vignette over the lights, every rendered layer under them; the rig on top
  if (!(pl.vignette.index < pl.lamp.index && pl.lamp.index < pl.ambient.index)) { fail('the vignette is not over the lights'); }
  for (var r = 1; r <= c.numLayers; r++) {
    var RL = c.layer(r); if (RL.index === pl.vignette.index || !(RL instanceof AVLayer) || RL.nullLayer) { continue; }
    if (RL.index < pl.ambient.index) { fail('"' + RL.name + '" sits above the lights'); }
  }
  var rig = [cam, fl.rigA, fl.rigB, fl.look, fl.focus];
  for (var g = 0; g < rig.length; g++) { if (rig[g].index > pl.vignette.index) { fail('"' + rig[g].name + '" sits under the vignette, between the lights and the things'); } }
  if (!c.motionBlur) { fail('the comp\'s motion blur is off'); }
  // no leg of this flight is too fast to read, nor streaks a thing it passes: each picture is under 0.3, each crossing
  // (the thing it passes fastest, named) at most 0.07, and nothing warned
  for (var pg = 0; pg < fl.legs.length; pg++) {
    if (!(fl.legs[pg].picture <= 0.3)) { fail('the leg ' + fl.legs[pg].from + ' to ' + fl.legs[pg].to + ' moves ' + fl.legs[pg].picture + ' of the frame in one frame'); }
    if (!(fl.legs[pg].crossing <= 0.07) || typeof fl.legs[pg].thing !== 'string') { fail('the leg ' + fl.legs[pg].from + ' to ' + fl.legs[pg].to + ' passes "' + fl.legs[pg].thing + '" at ' + fl.legs[pg].crossing); }
  }
  for (var wn = 0; wn < PCS.warnings.length; wn++) { if (PCS.warnings[wn].indexOf('placeFlight:') === 0) { fail('the proof\'s own flight warned: ' + PCS.warnings[wn]); } }

  // ---- a leg too fast to read: two legs of 0.63 s in the example place's scale warn, a short hop does not, and fast:
  // true silences a leg without changing a key (in blockout places of their own, read and removed; the still is the first) ----
  var shownW = PCS.warnings.length;
  var cold = {
    low: { eye: [-420, -140, 1056], look: [-230, -150, 2650] }, map: { eye: [900, -3400, 400], look: [0, 0, 2500] },
    plinth: { eye: [0, -700, 4000], look: [0, -330, 5070] }, beside: { eye: [30, -710, 4020], look: [20, -330, 5070] }
  };
  var f19 = 19 / 30;
  // the two cold legs of t1 and t2 s, a rest of 0.5 s between them (a hop in it, which no leg measures), then the one-frame hop
  var coldLegs = function (fast, t1, t2) {
    return [{ to: 'low', arrive: 0, travel: 0 }, { to: 'map', arrive: t1, travel: t1, fast: fast }, { to: 'plinth', arrive: t1 + 0.5 + t2, travel: t2, fast: fast }, { to: 'beside', arrive: t1 + t2 + 1.0, travel: 1 / 30 }];
  };
  var flown = function (label, fast, t1, t2) {
    var xp = PCS.place({ name: name + ' ' + label, duration: t1 + t2 + 1.5, replace: true }); PCS.warnings = PCS.warnings.slice(0, shownW);
    var xf = PCS.placeFlight(xp, { stations: cold, legs: coldLegs(fast, t1 || f19, t2 || f19), hops: [{ t: (t1 || f19) + 0.1, dur: 0.3, by: [0, -60, 0] }] });
    var rows = []; var rigs = [xf.rigA, xf.look, xf.rigB];
    for (var rg = 0; rg < rigs.length; rg++) {
      var rp = PCS.TG(rigs[rg]).property('ADBE Position'); rows.push(rigs[rg].name + ' ' + rp.numKeys + ' keys');
      for (var rk2 = 1; rk2 <= rp.numKeys; rk2++) { rows.push(rp.keyTime(rk2).toFixed(4) + ':' + rp.keyValue(rk2).join(',')); }
    }
    var said2 = PCS.warnings.slice(shownW); PCS.warnings = PCS.warnings.slice(0, shownW); PCS.removeComp(xp.comp);
    return { legs: xf.legs, said: said2, keys: rows.join(' ') };
  };
  var slow = flown('fast', false, f19, f19);
  var names = ['low to map', 'map to plinth'];
  if (slow.said.length !== 2) { fail('two legs of 0.63 s gave ' + slow.said.length + ' warnings: ' + slow.said.join(' | ')); }
  for (var cw = 0; cw < 2; cw++) {
    var said3 = slow.said[cw]; var need = /at least ([\d.]+) s/.exec(said3);
    if (said3.indexOf('the leg ' + names[cw] + ' ') < 0 || said3.indexOf(' 0.63 s') < 0 || !need || !(parseFloat(need[1]) > f19)) { fail('the warning for ' + names[cw] + ' does not name the leg, its 0.63 s and a longer time: ' + said3); }
    if (!(slow.legs[cw].picture > 0.3)) { fail('the leg ' + names[cw] + ' moves only ' + slow.legs[cw].picture + ' of the frame in one frame'); }
  }
  // flown again at the times the warnings suggest, both legs are under the limit and nothing warns
  var t1s = parseFloat(/at least ([\d.]+) s/.exec(slow.said[0])[1]); var t2s = parseFloat(/at least ([\d.]+) s/.exec(slow.said[1])[1]);
  var eased = flown('eased', false, t1s, t2s);
  if (!(eased.legs[0].picture <= 0.3 && eased.legs[1].picture <= 0.3) || eased.said.length) { fail('flown at the suggested ' + t1s + ' and ' + t2s + ' s the legs move ' + eased.legs[0].picture + ' and ' + eased.legs[1].picture + ' (' + eased.said.join(' | ') + ')'); }
  if (!(slow.legs[2].picture < 0.3)) { fail('the one-frame hop to beside moves ' + slow.legs[2].picture + ' of the frame, not under 0.3'); }
  var whip = flown('whip', true, f19, f19);
  if (whip.said.length) { fail('fast: true still warned: ' + whip.said.join(' | ')); }
  if (whip.keys !== slow.keys) { fail('the warning changed the keys: ' + slow.keys + ' against ' + whip.keys); }

  // ---- a leg that passes close to a thing: a leg of 40 frames in the example place's scale flies low past two cut-outs
  // 400 and 380 high (a cold build's theatre and grandstand) and warns, naming one; flown at the time the warning names it
  // does not; fast: true silences it without changing a key (in blockout places of their own, read and removed) ----
  var passing = function (label, travel, fast) {
    var xp = PCS.place({ name: name + ' ' + label, duration: travel + 1, replace: true });
    var th = PCS.placeProp(xp, { name: 'theatre', src: '/no/such/theatre.png', at: [133, 4076], height: 400 });
    var gs = PCS.placeProp(xp, { name: 'grandstand', src: '/no/such/grandstand.png', at: [-276, 4706], height: 380 });
    PCS.warnings = PCS.warnings.slice(0, shownW);
    var before = xp.comp.numLayers;
    var xf = PCS.placeFlight(xp, { stations: { high: { eye: [-60, -1350, 1250], look: [-60, 380, 3550] }, plinth: { eye: [-60, -760, 3950], look: [100, -560, 5150] } },
      legs: [{ to: 'high', arrive: 0, travel: 0 }, { to: 'plinth', arrive: travel, travel: travel, fast: fast, via: { eye: [0, -1500, 3100], look: [50, -300, 4900] } }], things: { theatre: th, grandstand: gs } });
    var keys = []; var pa = PCS.TG(xf.rigA).property('ADBE Position');
    for (var kk = 1; kk <= pa.numKeys; kk++) { keys.push(pa.keyTime(kk).toFixed(4) + ':' + pa.keyValue(kk).join(',')); }
    var out = { leg: xf.legs[0], said: PCS.warnings.slice(shownW), keys: keys.join(' '), layers: xp.comp.numLayers - before };
    PCS.warnings = PCS.warnings.slice(0, shownW); PCS.removeComp(xp.comp);
    return out;
  };
  var close = passing('pass', 40 / 30, false);
  if (close.said.length !== 1 || close.said[0].indexOf('the leg high to plinth passes close to "theatre"') < 0 || !(close.leg.crossing > 0.07) || close.leg.thing !== 'theatre') { fail('a leg of 40 frames low past the theatre gave ' + close.said.length + ' warnings (crossing ' + close.leg.crossing + ' of ' + close.leg.thing + '): ' + close.said.join(' | ')); }
  if (close.layers !== 5) { fail('the crossing measure left ' + (close.layers - 5) + ' layers behind'); }
  var tc = parseFloat(/about ([\d.]+) s/.exec(close.said[0])[1]);
  var calm = passing('calm', tc, false);
  if (calm.said.length || !(calm.leg.crossing <= 0.07)) { fail('flown at the suggested ' + tc + ' s the leg passes the theatre at ' + calm.leg.crossing + ' (' + calm.said.join(' | ') + ')'); }
  var whipped = passing('whipped', 40 / 30, true);
  if (whipped.said.length || whipped.keys !== close.keys) { fail('fast: true on the close leg still warned or changed a key: ' + whipped.said.join(' | ')); }
  return { comp: c.name, id: c.id, frames: [0.2, 1.3, 2.6], across: true, warnings: PCS.warnings };
}
