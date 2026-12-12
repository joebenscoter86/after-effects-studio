// Proof scene for the place piece: a place with no art (a blockout), seen from a camera low over the near ground, looking
// down the ground toward the backdrop, with the lamp's pool and shadows falling from the upper right behind.
// Run in one eval.run (rollback: false):
//   $.evalFile(File('<library>/pieces/pcs-core.jsx')); $.evalFile(File('<library>/pieces/proof/place.jsx'));
//   return PCS_PROOF('house');
// Makes one new comp named 'CR PIECE PROOF place <style> (blockout)' (an earlier one of the same name is replaced) and,
// for a moment, a second one at 1920 x 1080 that it measures and removes; touches nothing else.
// Its still is the frame at PCS_PROOF(...).frame. It throws when an assertion fails.
function PCS_PROOF(styleName) {
  var id = styleName || PCS.STYLE_DEFAULT;
  PCS.warnings = []; PCS.use(id);
  PCS.need('place');
  var name = 'CR PIECE PROOF place ' + id;
  var fail = function (what) { throw new Error('place proof: ' + what); };
  var pl = PCS.place({ name: name, duration: 4, replace: true });
  var c = pl.comp;
  if (c.renderer !== 'ADBE Advanced 3d') { fail('renderer is ' + c.renderer + ', not Classic 3D'); }
  if (pl.blockout !== true) { fail('no art was given, but blockout is ' + pl.blockout); }
  if (c.name !== name + ' (blockout)') { fail('the comp is named "' + c.name + '", not marked as a blockout'); }
  var slots = ['ground', 'backdrop'];
  if (PCS.warnings.length !== slots.length) { fail(PCS.warnings.length + ' warnings for ' + slots.length + ' missing slots: ' + PCS.warnings.join(' | ')); }
  for (var s = 0; s < slots.length; s++) {
    var said = false;
    for (var w = 0; w < PCS.warnings.length; w++) { if (PCS.warnings[w].indexOf(slots[s]) >= 0) { said = true; } }
    if (!said) { fail('no warning names the missing ' + slots[s]); }
  }
  if (pl.lay !== 90 && pl.lay !== -90) { fail('lay is ' + pl.lay); }
  var g = pl.ground.source; var near = PCS.toWorld(pl.ground, [g.width / 2, 0, 0], 0); var far = PCS.toWorld(pl.ground, [g.width / 2, g.height, 0], 0);
  if (!(far[2] > near[2])) { fail('the ground\'s far edge is at z ' + far[2] + ', not beyond its near edge at z ' + near[2]); }
  if (Math.abs(near[1]) > 0.5 || Math.abs(far[1]) > 0.5) { fail('the ground is not the plane y = 0 (' + near[1] + ', ' + far[1] + ')'); }
  var p = pl.at(120, 900); if (p[0] !== 120 || p[1] !== 0 || p[2] !== 900) { fail('at(120, 900) gave ' + p.join(', ')); }
  // the same place on a landscape frame: its defaults scale by width / 1080
  var wide = PCS.place({ name: name + ' wide', duration: 1, width: 1920, height: 1080, replace: true });
  var k = 1920 / 1080; var want = [2600 * k, -3800 * k, 7600 * k];
  var got = PCS.TG(wide.lamp).property('ADBE Position').value;
  var wc = wide.comp; PCS.removeComp(wc);
  for (var i = 0; i < 3; i++) { if (Math.abs(got[i] - want[i]) > 0.5) { fail('on a 1920 frame the lamp is at ' + got.join(', ') + ', not ' + want.join(', ')); } }
  PCS.warnings = PCS.warnings.slice(0, slots.length);
  // a plain card standing on the ground, so the still shows which way the lamp throws its shadow
  var card = c.layers.addSolid(PCS.S.quiet, 'proof card', 420, 620, 1); card.threeDLayer = true;
  PCS.TG(card).property('ADBE Anchor Point').setValue([210, 620, 0]); PCS.TG(card).property('ADBE Position').setValue(pl.at(-120, 1300));
  PCS.TG(card).property('ADBE Rotate Y').setValue(-12); PCS.sp(card, PCS.MG, 'ADBE Casts Shadows', 1);
  pl.seat(card);
  if (!(card.index > pl.lamp.index && card.index > pl.ambient.index && pl.vignette.index < pl.lamp.index)) { fail('the card is not under the lights, or the vignette not over them'); }
  // the proof's own view: a camera low over the near ground, looking down the place
  var cam = c.layers.addCamera('proof camera', [540, 960]);
  PCS.TG(cam).property('ADBE Position').setValue([0, -430, -1760]);
  PCS.TG(cam).property('ADBE Anchor Point').setValue([0, -260, 3300]);
  return { comp: c.name, id: c.id, frame: 2, lay: pl.lay, warnings: PCS.warnings };
}
