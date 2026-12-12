// piece: place-states
// name: What things in a place do over time
// does: Gives things in a lit Classic 3D place their moments: one stays dim until its moment and then lights (or lights and dims again over several windows), with a warm pool on the ground under it; one band of a page's lines stays lit while the rest of the page dims; one comes in and goes whole, with its rim and contact shadow; one grows up from its foot or rises out of the ground; and an accent line with a soft glow draws itself along the ground between them, its end known at every moment so a camera can follow it.
// use it for: keeping a place alive while the camera travels it: the thing being talked about lights while the rest wait in the dark, a route drawn from one thing to the next, a stack or a bar that grows as a number goes up, the one line of a page being talked about
// job: keep-it-alive; support: light-the-hero
// provides: light: glow; motion: draw-on
// works with: piece-place, piece-place-things
// renderer: classic
// call: PCS.placeDim(layer, { lit, fade, dim, pool, land }); PCS.placeShow(layer, { from, to, dur, land }); PCS.placeLine(pl, { name, points, t, dur, width }); PCS.placeGrow(layer, { t, dur, rows, as, land }); PCS.placeRows(layer, { rows, t, fade, dim, until })
// option layer: a thing PCS.placeStand, PCS.placeLie or PCS.placeProp made (placeLie's .layer); its rim and contact shadow go with it. placeRows takes a standing or lying page (placeLie's { layer, point } too)
// option lit: placeDim (required): a time in seconds, when it starts to light (dim before, as built from lit + fade); or windows [[t0, t1], ...], in order, each at least fade long and fade apart: it starts to light at each t0 and to dim at each t1, lit inside each window and dim outside; or false: dim for the whole comp (one thing held dim while another lights), with no keys, so a later call with a time or windows lights it from there; false on a thing that already has dim keys throws, changing nothing. Calling again: a second call on the same layer adds to what is there: its times must come after the keys already set (it throws, changing nothing, when they do not), it starts from what the thing shows then, and nothing earlier is removed
// option dur: seconds the change takes (placeShow 0.15, placeLine 1, placeGrow 0.5; placeDim takes it as fade)
// option fade: placeDim, seconds each lighting and each dimming takes (default 0.2); placeRows, seconds the rest of the page takes to dim, the lit rows to move and until to bring it back (default 0.3)
// option dim: placeDim and placeRows, the share of its brightness it (placeRows: the page outside the rows) keeps while dim (default 0.35); its colours stay, only darker
// option pool: placeDim, true adds a warm pool of light on the ground under it, in the style's key colour, that comes up as it lights and goes down as it dims; once made, the pool follows every later placeDim on the thing
// option from, to: placeShow, when it starts to come in and when it starts to go, in seconds (from default 0; no to: it stays; to comes after from + dur, or it throws, changing nothing); with land, when it is fully in and fully gone. Calling again: a second call on the same layer adds to what is there: its times must come after the keys already set (it throws, changing nothing, when they do not), it starts from what the thing shows then, and nothing earlier is removed, so in, out and in again is two calls
// option pl: placeLine, what PCS.place returned
// option name: placeLine, the line's layer name (default 'line'); its glow is '<name> glow'
// option points: placeLine, the ground positions [[x, z], ...] it runs through, in order, two or more; straight between them
// option t: placeLine, placeGrow and placeRows, when it starts (default 0); placeGrow with land, when it is complete
// option land: placeDim, placeShow and placeGrow, true makes each time given the moment the change is complete, its fade leading up to it (lit 2.4 with fade 0.2 lights from 2.2 and is lit at 2.4, on the word); default false, the time is where the change starts
// option width: placeLine, the line's width on the ground in comp px (default 7, scaled by width / 1080). On screen it narrows with distance, and a stretch running away from the lens narrows again with how flat it lies. Measured on the example table at z 2650 to 4300: from the wide view (high on the right) the default reads 2.1 to 2.7 px wide where it runs away from the lens and 1.4 to 2.4 where it runs across; from the low opening view 2.4 to 3.9 running away but under 1 px running across; from landmark-1 3.4 to 6.9 running away. The glow (four times as wide) carries it, but give 12 to 14 for a line to be followed from a high view
// option rows: placeRows (required), [y0, y1], the top and bottom of the lines kept lit, in the art's own pixels (the rows of the page's source, from its top edge, before any scaling); placeGrow, [fromPx, toPx]: how much of the source shows before t and from t + dur; for 'grow' measured up from its bottom edge (required), for 'rise' how much stands above the ground, measured down from its top edge (default [0, its foot row]: from nothing to standing whole). Calling again: a second call on the same layer adds to what is there: its times must come after the keys already set (it throws, changing nothing, when they do not), it starts from what the thing shows then, and nothing earlier is removed; rows[0] is then what shows (a different one warns)
// option until: placeRows, when the whole page comes back, in seconds, at least t + fade (default never). Calling again: a second call on the same page adds to what is there: its times must come after the keys already set (it throws, changing nothing, when they do not), it starts from what the page shows then, and nothing earlier is removed, so the lit rows move from where they were to its rows over its fade
// option as: placeGrow, 'grow' (default): revealed from its foot upward, standing still, its last rows first; 'rise': it comes up out of the ground, its top first and its foot arriving last, with nothing shown below the ground line. One layer either grows or rises
// returns: placeDim, { layer, pool } (pool is null without pool: true); placeShow and placeGrow, the layer; placeLine, { layer, glow, head(t) }: head gives the ground [x, z] of the line's drawn end at time t; placeRows, { veil }: the layer that dims the page
// example:
//   var pl = PCS.place({ name: 'PLACE 1', duration: 8, replace: true });
//   var page = PCS.placeStand(pl, { name: 'notes', src: notesComp, at: [0, 1500], width: 760 });
//   PCS.placeShow(page, { from: 0.5, to: 6 });
//   PCS.placeDim(page, { lit: [[1.2, 2.6], [4.0, 5.5]], pool: true });   // lit twice, dim before, between and after
//   PCS.placeShow(page, { from: 6.6 });                                 // a later call: in again after it went at 6
//   var route = PCS.placeLine(pl, { name: 'route', points: [[400, 500], [-200, 1000], [0, 1400]], t: 1, dur: 1.6 });
//   var bar = PCS.placeProp(pl, { name: 'bar', src: '/path/to/bar.png', at: [-500, 1300], height: 500 });
//   PCS.placeGrow(bar, { t: 2, dur: 0.6, rows: [120, 300] });
//   PCS.placeGrow(bar, { t: 4, dur: 0.6, rows: [300, 600] });   // a second stretch
//   var sign = PCS.placeStand(pl, { name: 'sign', src: signComp, at: [300, 1700], width: 400 });
//   PCS.placeGrow(sign, { t: 0.5, dur: 0.8, as: 'rise' });     // a page coming up out of the ground, top first
//   camNull.property('Position').expression = '...';   // or key a camera on route.head(t) at a few times
//   PCS.placeRows(page, { rows: [214, 262], t: 2.2 });            // the line at rows 214 to 262 stays lit, the rest of the page dims
//   PCS.placeRows(page, { rows: [302, 350], t: 3.4, until: 5 });  // a later call: the lit rows move down a line, then the page comes back
// note: the line and its glow take no light and cast no shadow, so they render as the accent itself; the glow is a wider, blurred, half-opaque stroke of the same colour in normal blend, so it never clips toward white. The line lies at y = -2, its glow at y = -1.5.
// note: placeDim keys a Tint named 'dim' (black and white both mapped to black) from 100 x (1 - dim) at lit to 0 at lit + fade, on the thing and its rim (with windows, back to 100 x (1 - dim) at each t1 + fade). The pool is '<name> pool', additive, and follows the thing's opacity by expression, so placeShow fades it too.
// note: companions are found as place-things makes them: the rim is the child layer with comment word 'place=rim', the contact shadow the layer named '<name> contact' with 'place=contact'. placeShow keys opacity on all of them, each to its own full value.
// note: placeGrow 'grow' masks the source with a mask named 'grow' from its foot up (the bottom edge, which is the near edge of a lying thing), and keys the rim to the shown part. 'rise' keys the anchor point's y (the source row at the ground) and a mask named 'rise' follows it by expression, as the rim does; the comment word 'rise=<foot row>' keeps the row it stands on whole; its contact shadow's opacity is keyed from 0 to its own value over the rise (so, like placeShow, a later call adds after its keys). 'rise' is for a thing that stands (placeStand, placeProp): on a lying thing it throws, changing nothing.
// note: placeRows lays a black solid '<page name> rows' (comment 'place=rows margin=<px>') on the page as its child, 2 px in front of its face, overhanging it by its rim's width (not below its foot) so the rim dims too; a mask named 'rows' cuts the lit rows out of it, and a mask named 'page' follows the page's grow or rise mask. Its opacity is 100 x (1 - dim), so the rows keep exactly what they showed, and it follows the page's opacity by expression. It takes no light, casts and accepts no shadow, and sits under the lights. It covers the page's whole rectangle, so it is for a rectangular page: where a page's art is transparent it darkens whatever is behind. It keeps what the page shows and multiplies with placeDim: on a page placeDim holds at 0.35, the rows stay at 0.35 and the rest falls to about 0.12.
// note: comment words: the line 'place=line', its glow 'place=glow', a pool 'place=pool', a veil 'place=rows'.
// ---
PCS.need('place-things');
PCS.placeStates = {
  dflt: function (v, d) { return (v === undefined || v === null) ? d : v; },
  named: function (comp, nm) { for (var i = 1; i <= comp.numLayers; i++) { if (comp.layer(i).name === nm) { return comp.layer(i); } } return null; },
  // the layers place-things made with a thing: its rim (a child) and its contact shadow (by name)
  companions: function (L) {
    var comp = L.containingComp; var out = { rim: null, contact: null };
    for (var i = 1; i <= comp.numLayers; i++) {
      var C = comp.layer(i); var words = ' ' + (C.comment || '') + ' ';
      if (C.parent && C.parent.index === L.index && words.indexOf(' place=rim ') >= 0) { out.rim = C; }
      if (C.name === L.name + ' contact' && words.indexOf(' place=contact ') >= 0) { out.contact = C; }
    }
    return out;
  },
  // A later call on the same layer adds to what is there. Every property it keys is checked before anything changes:
  // its first new key must come after the last key already set, or it throws, naming the layer and both times.
  after: function (who, L, p, t0) {
    if (!p.numKeys) { return; }
    var last = p.keyTime(p.numKeys);
    if (!(t0 > last + 0.0005)) {
      throw new Error(who + ': "' + L.name + '" already has keys on its ' + p.name + ' up to ' + (Math.round(last * 1000) / 1000) + ' s; a later call adds to them only after that, and this one starts at ' + (Math.round(t0 * 1000) / 1000) + ' s (nothing was changed)');
    }
  },
  // the keys added after what is there: on a property that has keys, the first new key takes the value its keys give at
  // that time, so it holds where the earlier keys left it until the new change starts; nothing earlier is removed
  add: function (p, keys) {
    if (p.numKeys) { keys[0][1] = p.valueAtTime(keys[0][0], true); }   // before any expression: a pool's opacity follows its thing's by one
    for (var i = 0; i < keys.length; i++) { p.setValueAtTime(keys[i][0], keys[i][1]); }
    PCS.ease(p);
  }
};
PCS.placeDim = function (L, o) {
  var S = PCS.S; var P = PCS.placeStates; var comp = L.containingComp;
  if (o.lit === undefined || o.lit === null) { throw new Error('placeDim: lit is required (a time, windows [[t0, t1], ...], or false)'); }
  var fade = P.dflt(o.fade, P.dflt(o.dur, 0.2)); var keep = Math.max(0, Math.min(1, P.dflt(o.dim, 0.35)));
  var D = 100 * (1 - keep); var lead = o.land ? fade : 0;   // land: each time given is when the change is complete
  // the changes: a time lights it from then on; windows light it inside each and dim it outside, in order; false keeps it dim
  var tint = []; var glow = []; var first;
  if (o.lit === false) {
    first = null;
  } else if (o.lit instanceof Array) {
    var ws = o.lit;
    if (!ws.length) { throw new Error('placeDim: lit is an empty list of windows'); }
    for (var w = 0; w < ws.length; w++) {
      if (!(ws[w] instanceof Array) || ws[w].length !== 2) { throw new Error('placeDim: lit window ' + (w + 1) + ' is not [t0, t1]'); }
      if (ws[w][1] - ws[w][0] < fade - 0.0005) { throw new Error('placeDim: lit window ' + (w + 1) + ' [' + ws[w].join(', ') + '] is shorter than its fade (' + fade + ' s)'); }
      if (w && ws[w][0] - ws[w - 1][1] < fade - 0.0005) { throw new Error('placeDim: lit window ' + (w + 1) + ' starts ' + (ws[w][0] - ws[w - 1][1]) + ' s after window ' + w + ' ends: they are in order and at least the fade (' + fade + ' s) apart'); }
      var a0 = ws[w][0] - lead; var a1 = ws[w][1] - lead;
      tint.push([a0, D], [a0 + fade, 0], [a1, 0], [a1 + fade, D]);
      glow.push([a0, 0], [a0 + fade, 40], [a1, 40], [a1 + fade, 0]);
    }
    first = ws[0][0] - lead;
  } else {
    var l0 = o.lit - lead;
    tint = [[l0, D], [l0 + fade, 0]]; glow = [[l0, 0], [l0 + fade, 40]]; first = l0;
  }
  var copy = function (rows) { var c = []; for (var i = 0; i < rows.length; i++) { c.push([rows[i][0], rows[i][1]]); } return c; };
  var co = P.companions(L); var dims = [L]; if (co.rim) { dims.push(co.rim); }
  var pool = null;
  for (var pi = 1; pi <= comp.numLayers; pi++) { var PL = comp.layer(pi); if (PL.name === L.name + ' pool' && (' ' + PL.comment + ' ').indexOf(' place=pool ') >= 0) { pool = PL; } }
  // checked before anything changes: a later call adds after the keys there, or throws; lit: false holds the thing dim
  // for the whole comp, so it comes before any keys (a later call with a time or windows lights it from there)
  if (first === null) {
    for (var cf = 0; cf < dims.length; cf++) {
      var TF = dims[cf].property('ADBE Effect Parade').property('dim');
      if (TF && TF.property(3).numKeys) { throw new Error('placeDim: "' + L.name + '" already has keys on its dim up to ' + (Math.round(TF.property(3).keyTime(TF.property(3).numKeys) * 1000) / 1000) + ' s; lit: false holds it dim for the whole comp, so it comes before any lighting (nothing was changed)'); }
    }
  }
  for (var c0 = 0; c0 < dims.length && first !== null; c0++) { var T0 = dims[c0].property('ADBE Effect Parade').property('dim'); if (T0) { P.after('placeDim', L, T0.property(3), first); } }
  if (pool && first !== null) { P.after('placeDim', L, PCS.TG(pool).property('ADBE Opacity'), first); }
  for (var i = 0; i < dims.length; i++) {
    var fx = dims[i].property('ADBE Effect Parade'); var T = fx.property('dim');
    if (!T) { T = fx.addProperty('ADBE Tint'); T.name = 'dim'; }
    T.property(1).setValue([0, 0, 0]); T.property(2).setValue([0, 0, 0]);
    if (first === null) { T.property(3).setValue(D); } else { P.add(T.property(3), copy(tint)); }
  }
  // an existing pool follows every later call; a new one is made when asked for
  if (pool) { if (first !== null) { P.add(PCS.TG(pool).property('ADBE Opacity'), copy(glow)); } }
  else if (o.pool) {
    var sw = L.source.width; var sh = L.source.height; var sx = PCS.TG(L).property('ADBE Scale').value[0];
    var mid = PCS.toWorld(L, [sw / 2, sh / 2, 0], first === null ? 0 : first);
    var wd = sw * sx / 100 * 1.5;
    pool = comp.layers.addSolid(S.keyColor, L.name + ' pool', 640, 360, 1); pool.name = L.name + ' pool'; pool.comment = 'place=pool';
    pool.threeDLayer = true; pool.motionBlur = true; pool.blendingMode = BlendingMode.ADD;
    var m = pool.property('ADBE Mask Parade').addProperty('ADBE Mask Atom');
    // the solid is wider than the oval by more than its feather, so the soft edge is never cut at the solid's bounds (lesson 85)
    m.property('ADBE Mask Shape').setValue(PCS.roundRect(320, 180, 360, 160, 80)); m.property('ADBE Mask Feather').setValue([90, 90]);
    var PT = PCS.TG(pool); var s = 100 * wd / 360;
    PT.property('ADBE Anchor Point').setValue([320, 180, 0]); PT.property('ADBE Position').setValue([mid[0], -0.5, mid[2]]);
    var ground = P.named(comp, 'place ground'); var amb = P.named(comp, 'place ambient');
    PT.property('ADBE Scale').setValue([s, s, 100]); PT.property('ADBE Rotate X').setValue(ground ? PCS.TG(ground).property('ADBE Rotate X').value : 90);
    if (first === null) { PT.property('ADBE Opacity').setValue(0); } else { PCS.kf(PT.property('ADBE Opacity'), glow); }
    PT.property('ADBE Opacity').expression = 'value * ' + PCS.ref(L) + '.transform.opacity / 100;';
    PCS.placeKit.mat(pool, false, false, false);
    if (L.inPoint > pool.inPoint) { pool.inPoint = L.inPoint; }
    if (L.outPoint < pool.outPoint) { pool.outPoint = L.outPoint; }
    // seated under the lights, like every layer in a place (pl.seat does the same)
    if (amb && pool.index < amb.index) { pool.moveAfter(amb); }
  }
  return { layer: L, pool: pool };
};
PCS.placeShow = function (L, o) {
  var P = PCS.placeStates; var dur = P.dflt(o.dur, 0.15); var lead = o.land ? dur : 0;   // land: in by from, gone by to
  var from = P.dflt(o.from, lead) - lead;
  if (o.to !== undefined && o.to !== null && !(o.to - lead > from + dur - 0.0005)) {
    throw new Error('placeShow: "' + L.name + '" goes at ' + o.to + ' s, before it is fully in at ' + (Math.round((from + dur) * 1000) / 1000) + ' s; to comes after from + dur (nothing was changed)');
  }
  var co = P.companions(L); var all = [L]; if (co.rim) { all.push(co.rim); } if (co.contact) { all.push(co.contact); }
  for (var c = 0; c < all.length; c++) { P.after('placeShow', L, PCS.TG(all[c]).property('ADBE Opacity'), from); }
  for (var i = 0; i < all.length; i++) {
    var p = PCS.TG(all[i]).property('ADBE Opacity'); var full = p.value;
    if (p.numKeys) { full = 0; for (var j = 1; j <= p.numKeys; j++) { full = Math.max(full, p.keyValue(j)); } }
    var keys = [[from, 0], [from + dur, full]];
    if (o.to !== undefined && o.to !== null) { keys.push([o.to - lead, full]); keys.push([o.to - lead + dur, 0]); }
    P.add(p, keys);
  }
  return L;
};
PCS.placeLine = function (pl, o) {
  var S = PCS.S; var P = PCS.placeStates; var comp = pl.comp; var k = comp.width / 1080;
  var pts = o.points;
  if (!pts || pts.length < 2) { throw new Error('placeLine: points needs two ground positions or more'); }
  var name = o.name || 'line'; var t = P.dflt(o.t, 0); var dur = P.dflt(o.dur, 1); var width = P.dflt(o.width, 7 * k);
  var make = function (nm, y) {
    var L = comp.layers.addShape(); L.name = nm; L.threeDLayer = true; L.motionBlur = true;
    var T = PCS.TG(L); T.property('ADBE Anchor Point').setValue([0, 0, 0]); T.property('ADBE Position').setValue([0, y, 0]);
    T.property('ADBE Rotate X').setValue(pl.lay);
    PCS.placeKit.mat(L, false, false, false);
    return pl.seat(L);
  };
  var core = make(name, -2); core.comment = 'place=line';
  // where the layer's own (u, v) lands on the ground, measured: ground = o + u * a + v * b; and back again
  var w0 = PCS.toWorld(core, [0, 0, 0], 0); var wu = PCS.toWorld(core, [1000, 0, 0], 0); var wv = PCS.toWorld(core, [0, 1000, 0], 0);
  var ax = (wu[0] - w0[0]) / 1000; var az = (wu[2] - w0[2]) / 1000; var bx = (wv[0] - w0[0]) / 1000; var bz = (wv[2] - w0[2]) / 1000;
  var det = ax * bz - az * bx;
  var toLocal = function (p) { var dx = p[0] - w0[0]; var dz = p[1] - w0[2]; return [(dx * bz - dz * bx) / det, (ax * dz - az * dx) / det]; };
  var toGround = function (q) { return [w0[0] + ax * q[0] + bx * q[1], w0[2] + az * q[0] + bz * q[1]]; };
  var local = []; for (var i = 0; i < pts.length; i++) { local.push(toLocal(pts[i])); }
  var draw = function (L, w) {
    var g = L.property('ADBE Root Vectors Group').addProperty('ADBE Vector Group'); g.name = 'line';
    var v = g.property('ADBE Vectors Group');
    var sh = new Shape(); sh.vertices = local; sh.closed = false;
    v.addProperty('ADBE Vector Shape - Group').property('ADBE Vector Shape').setValue(sh);
    var st = v.addProperty('ADBE Vector Graphic - Stroke');
    st.property('ADBE Vector Stroke Color').setValue(S.accent); st.property('ADBE Vector Stroke Width').setValue(w);
    try { st.property('ADBE Vector Stroke Line Cap').setValue(2); st.property('ADBE Vector Stroke Line Join').setValue(2); } catch (e) {}
    var tr = v.addProperty('ADBE Vector Filter - Trim').property('ADBE Vector Trim End');
    PCS.kf(tr, [[t, 0], [t + dur, 100]]);
    return tr;
  };
  var end = draw(core, width);
  // the glow: the same line wider, blurred and half opaque, just under the core; normal blend keeps it the accent
  var glow = make(name + ' glow', -1.5); glow.comment = 'place=glow';
  draw(glow, width * 4);
  var bl = glow.property('ADBE Effect Parade').addProperty('ADBE Gaussian Blur 2'); bl.property(1).setValue(14 * k);
  PCS.TG(glow).property('ADBE Opacity').setValue(55);
  if (glow.index < core.index) { glow.moveAfter(core); }
  var lens = []; var total = 0;
  for (var j = 1; j < local.length; j++) {
    var d = Math.sqrt(Math.pow(local[j][0] - local[j - 1][0], 2) + Math.pow(local[j][1] - local[j - 1][1], 2)); lens.push(d); total += d;
  }
  return {
    layer: core, glow: glow,
    // the drawn end at time t: Trim Paths' end share of the path's length, walked along its straight pieces
    head: function (time) {
      var go = total * Math.max(0, Math.min(100, end.valueAtTime(time, false))) / 100;
      for (var n = 0; n < lens.length; n++) {
        if (go <= lens[n] || n === lens.length - 1) {
          var f = lens[n] ? Math.min(1, go / lens[n]) : 0;
          return toGround([local[n][0] + (local[n + 1][0] - local[n][0]) * f, local[n][1] + (local[n + 1][1] - local[n][1]) * f]);
        }
        go -= lens[n];
      }
      return toGround(local[local.length - 1]);
    }
  };
};
PCS.placeGrow = function (L, o) {
  var P = PCS.placeStates; var dur = P.dflt(o.dur, 0.5); var t = P.dflt(o.t, o.land ? dur : 0) - (o.land ? dur : 0); var as = P.dflt(o.as, 'grow');
  if (as !== 'grow' && as !== 'rise') { throw new Error('placeGrow: as is \'grow\' or \'rise\', not "' + as + '"'); }
  var sw = L.source.width; var sh = L.source.height;
  var masks = L.property('ADBE Mask Parade'); var co = P.companions(L); var rim = co.rim;
  var other = masks.property(as === 'grow' ? 'rise' : 'grow');
  if (other) { throw new Error('placeGrow: "' + L.name + '" already ' + (as === 'grow' ? 'rises' : 'grows') + '; one layer either grows or rises (nothing was changed)'); }
  var rimSize = function () { return rim.property('ADBE Root Vectors Group').property('rim').property('ADBE Vectors Group').property('ADBE Vector Shape - Rect').property('ADBE Vector Rect Size'); };
  if (as === 'rise') {
    if ((' ' + (L.comment || '') + ' ').indexOf(' place=lie ') >= 0) { throw new Error('placeGrow: "' + L.name + '" lies on the ground; as: \'rise\' is for a thing that stands (placeStand, placeProp); grow it instead (nothing was changed)'); }
    // it comes up out of the ground: the source row at the ground (its anchor's y) goes from rows[0] to rows[1], measured
    // down from the art's top edge, and a mask shows only the rows above that, so nothing shows under the ground line
    var AP = PCS.TG(L).property('ADBE Anchor Point');
    var foot = PCS.num(L, 'rise', AP.numKeys ? AP.keyValue(AP.numKeys)[1] : AP.value[1]);
    var rr = o.rows || [0, foot];
    if (rr.length !== 2) { throw new Error('placeGrow: rows is [fromPx, toPx]'); }
    P.after('placeGrow', L, AP, t);
    var CO = co.contact ? PCS.TG(co.contact).property('ADBE Opacity') : null;
    if (CO) { P.after('placeGrow', L, CO, t); }
    if (AP.numKeys) {
      var at0 = AP.valueAtTime(t, false)[1];
      if (o.rows && Math.abs(at0 - rr[0]) > 0.5) { PCS.warnings.push('placeGrow: "' + L.name + '" shows ' + Math.round(at0) + ' rows at ' + t + ' s, not rows[0] ' + rr[0] + '; it rises on from what shows'); }
    }
    var a0 = AP.valueAtTime(t, false);
    P.add(AP, [[t, [a0[0], rr[0], a0[2]]], [t + dur, [a0[0], rr[1], a0[2]]]]);
    // its contact shadow comes up with it, from nothing to its own value, so no shadow lies on an empty spot
    if (CO) {
      var cFull = CO.value; if (CO.numKeys) { cFull = 0; for (var ck = 1; ck <= CO.numKeys; ck++) { cFull = Math.max(cFull, CO.keyValue(ck)); } }
      P.add(CO, [[t, 0], [t + dur, cFull]]);
    }
    var mr = masks.property('rise');
    if (!mr) {
      mr = masks.addProperty('ADBE Mask Atom'); mr.name = 'rise';
      mr.property('ADBE Mask Shape').expression = 'var h = Math.max(0, transform.anchorPoint[1]);\ncreatePath([[0, 0], [' + sw + ', 0], [' + sw + ', h], [0, h]], [], [], true);';
      if (!PCS.num(L, 'rise', 0)) { L.comment = (L.comment ? L.comment + ' ' : '') + 'rise=' + foot; }
      if (rim) {
        rimSize().expression = 'var h = Math.max(0, thisLayer.parent.transform.anchorPoint[1]);\n[' + sw + ', h];';
        PCS.TG(rim).property('ADBE Position').expression = 'var h = Math.max(0, thisLayer.parent.transform.anchorPoint[1]);\n[' + sw / 2 + ', h / 2, -1];';
      }
    }
    return L;
  }
  if (!o.rows || o.rows.length !== 2) { throw new Error('placeGrow: rows is [fromPx, toPx]'); }
  var rect = function (r) {
    var s = new Shape(); s.vertices = [[0, sh - r], [sw, sh - r], [sw, sh], [0, sh]]; s.closed = true; return s;
  };
  var m = masks.property('grow');
  var size = rim ? rimSize() : null; var rimPos = rim ? PCS.TG(rim).property('ADBE Position') : null;
  if (m) { P.after('placeGrow', L, m.property('ADBE Mask Shape'), t); }
  if (rim) { P.after('placeGrow', L, size, t); P.after('placeGrow', L, rimPos, t); }
  if (m && m.property('ADBE Mask Shape').numKeys) {
    var vs = m.property('ADBE Mask Shape').valueAtTime(t, false).vertices; var topY = vs[0][1];
    for (var v = 1; v < vs.length; v++) { topY = Math.min(topY, vs[v][1]); }
    if (Math.abs((sh - topY) - o.rows[0]) > 0.5) { PCS.warnings.push('placeGrow: "' + L.name + '" shows ' + Math.round(sh - topY) + ' rows at ' + t + ' s, not rows[0] ' + o.rows[0] + '; it grows on from what shows'); }
  }
  if (!m) { m = masks.addProperty('ADBE Mask Atom'); m.name = 'grow'; }
  P.add(m.property('ADBE Mask Shape'), [[t, rect(o.rows[0])], [t + dur, rect(o.rows[1])]]);
  if (rim) {
    P.add(size, [[t, [sw, o.rows[0]]], [t + dur, [sw, o.rows[1]]]]);
    P.add(rimPos, [[t, [sw / 2, sh - o.rows[0] / 2, -1]], [t + dur, [sw / 2, sh - o.rows[1] / 2, -1]]]);
  }
  return L;
};
// One band of rows of a page lit, the rest of it dimmed: a black veil riding on the page, just in front of its face (and
// of its rim), with the rows cut out of it. Its opacity is the dimming, so the rows keep exactly what they showed.
PCS.placeRows = function (L, o) {
  o = o || {}; var P = PCS.placeStates; var comp;
  if (L && L.layer && L.point) { L = L.layer; }   // placeLie's { layer, point }
  if (!(L instanceof AVLayer) || !L.source) { throw new Error('placeRows: give it a page a place-things piece made'); }
  comp = L.containingComp;
  var sw = L.source.width; var sh = L.source.height; var rows = o.rows;
  if (!(rows instanceof Array) || rows.length !== 2 || !(rows[1] > rows[0]) || rows[0] < 0 || rows[1] > sh) { throw new Error('placeRows: rows is [y0, y1], the top and bottom of the lines kept, in the art\'s own pixels (0 to ' + sh + '), y1 below y0'); }
  var t = P.dflt(o.t, 0); var fade = P.dflt(o.fade, 0.3); var keep = Math.max(0, Math.min(1, P.dflt(o.dim, 0.35)));
  var D = 100 * (1 - keep); var until = o.until;
  if (until !== undefined && until !== null && !(until >= t + fade - 0.0005)) { throw new Error('placeRows: until (' + until + ' s) comes before the rows have lit (t + fade, ' + (t + fade) + ' s)'); }
  var veil = null;
  for (var i = 1; i <= comp.numLayers; i++) {
    var C = comp.layer(i);
    if (C.name === L.name + ' rows' && C.parent && C.parent.index === L.index && (' ' + C.comment + ' ').indexOf(' place=rows ') >= 0) { veil = C; }
  }
  // the veil overhangs the page by its rim's width, so the rim dims with it; m is that margin, in the page's pixels
  var co = P.companions(L); var m = 0;
  if (co.rim) {
    try { m = Math.ceil(co.rim.property('ADBE Root Vectors Group').property('rim').property('ADBE Vectors Group').property('ADBE Vector Graphic - Stroke').property('ADBE Vector Stroke Width').value / 2) + 1; } catch (eR) { m = 0; }
  }
  if (veil) { m = PCS.num(veil, 'margin', 0); }
  var band = function (r) { var s = new Shape(); s.vertices = [[0, r[0] + m], [sw + 2 * m, r[0] + m], [sw + 2 * m, r[1] + m], [0, r[1] + m]]; s.closed = true; return s; };
  var opa; var cut;
  if (veil) {
    // a later call: checked before anything changes, then it adds after the keys there
    opa = PCS.TG(veil).property('ADBE Opacity'); cut = veil.property('ADBE Mask Parade').property('rows').property('ADBE Mask Shape');
    P.after('placeRows', L, opa, t); P.after('placeRows', L, cut, t);
    var was = cut.numKeys ? null : cut.value;
    var ck = [[t, was], [t + fade, band(rows)]]; P.add(cut, ck);
    var ok = [[t, 0], [t + fade, D]]; if (until !== undefined && until !== null) { ok.push([until, D], [until + fade, 0]); }
    P.add(opa, ok);
    return { veil: veil };
  }
  veil = comp.layers.addSolid([0, 0, 0], L.name + ' rows', sw + 2 * m, sh + 2 * m, 1);
  veil.name = L.name + ' rows'; veil.comment = 'place=rows margin=' + m; veil.threeDLayer = true; veil.motionBlur = true;
  veil.parent = L; PCS.zero(veil);
  var VT = PCS.TG(veil);
  VT.property('ADBE Anchor Point').setValue([sw / 2 + m, sh / 2 + m, 0]); VT.property('ADBE Scale').setValue([100, 100, 100]);
  // just in front of the face, toward the lens for a standing page and up from the ground for a lying one: measured
  VT.property('ADBE Position').setValue([sw / 2, sh / 2, -2]);
  var a0 = PCS.toWorld(L, [sw / 2, sh / 2, 0], t); var a1 = PCS.toWorld(veil, [sw / 2 + m, sh / 2 + m, 0], t);
  if ((a1[1] - a0[1]) + (a1[2] - a0[2]) > 0) { VT.property('ADBE Position').setValue([sw / 2, sh / 2, 2]); }
  // where the page shows: all of it, or what its grow or rise mask shows, with the margin round it but not below its
  // foot (a rising page's foot is the ground line, and nothing shows under it)
  var masks = veil.property('ADBE Mask Parade');
  var shown = masks.addProperty('ADBE Mask Atom'); shown.name = 'page'; shown.maskMode = MaskMode.ADD;
  shown.property('ADBE Mask Shape').expression = 'var m = ' + m + ', p = null;\n' +
    'try { p = parent.mask("grow").maskPath; } catch (e) { try { p = parent.mask("rise").maskPath; } catch (e2) { p = null; } }\n' +
    'var x0 = 0, y0 = 0, x1 = ' + sw + ', y1 = ' + sh + ';\n' +
    'if (p) { var q = p.points(); x0 = 1e9; y0 = 1e9; x1 = -1e9; y1 = -1e9; for (var i = 0; i < q.length; i++) { x0 = Math.min(x0, q[i][0]); y0 = Math.min(y0, q[i][1]); x1 = Math.max(x1, q[i][0]); y1 = Math.max(y1, q[i][1]); } }\n' +
    'if (x1 - x0 < 0.5 || y1 - y0 < 0.5) { x0 = x1 = y0 = y1 = 0; m = 0; }\n' +
    'createPath([[x0, y0], [x1 + 2 * m, y0], [x1 + 2 * m, y1 + m], [x0, y1 + m]], [], [], true);';
  cut = masks.addProperty('ADBE Mask Atom'); cut.name = 'rows'; cut.maskMode = MaskMode.SUBTRACT;
  cut.property('ADBE Mask Shape').setValue(band(rows));
  opa = VT.property('ADBE Opacity');
  var keys = [[t, 0], [t + fade, D]]; if (until !== undefined && until !== null) { keys.push([until, D], [until + fade, 0]); }
  PCS.kf(opa, keys);
  opa.expression = 'value * parent.transform.opacity / 100;';
  PCS.placeKit.mat(veil, false, false, false);
  veil.inPoint = L.inPoint; veil.outPoint = L.outPoint;
  var amb = P.named(comp, 'place ambient'); if (amb && veil.index < amb.index) { veil.moveAfter(amb); }   // seated, as pl.seat does
  return { veil: veil };
};
