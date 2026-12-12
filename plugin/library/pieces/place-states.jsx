// piece: place-states
// name: What things in a place do over time
// does: Gives things in a lit Classic 3D place their moments: one stays dim until its moment and then lights, with a warm pool on the ground under it; one comes in and goes whole, with its rim and contact shadow; one grows up from its foot; and an accent line with a soft glow draws itself along the ground between them, its end known at every moment so a camera can follow it.
// use it for: keeping a place alive while the camera travels it: the thing being talked about lights while the rest wait in the dark, a route drawn from one thing to the next, a stack or a bar that grows as a number goes up
// job: keep-it-alive; support: light-the-hero
// provides: light: glow; motion: draw-on
// works with: piece-place, piece-place-things
// renderer: classic
// call: PCS.placeDim(layer, { lit, dur, dim, pool }); PCS.placeShow(layer, { from, to, dur }); PCS.placeLine(pl, { name, points, t, dur, width }); PCS.placeGrow(layer, { t, dur, rows })
// option layer: a thing PCS.placeStand, PCS.placeLie or PCS.placeProp made (placeLie's .layer); its rim and contact shadow go with it
// option lit: placeDim, when it starts to light, in seconds (required); it is dim before and as built from lit + dur
// option dur: seconds the change takes (placeDim default 0.2, placeShow 0.15, placeLine 1, placeGrow 0.5)
// option dim: placeDim, the share of its brightness it keeps while dim (default 0.35); its colours stay, only darker
// option pool: placeDim, true adds a warm pool of light on the ground under it, in the style's key colour, that comes up as it lights
// option from, to: placeShow, when it comes in and when it goes, in seconds (from default 0; no to: it stays)
// option pl: placeLine, what PCS.place returned
// option name: placeLine, the line's layer name (default 'line'); its glow is '<name> glow'
// option points: placeLine, the ground positions [[x, z], ...] it runs through, in order, two or more; straight between them
// option t: placeLine and placeGrow, when it starts (default 0)
// option width: placeLine, the line's width (default 7)
// option rows: placeGrow, [fromPx, toPx]: how much of the source shows, measured up from its foot, before t and from t + dur
// returns: placeDim, { layer, pool } (pool is null without pool: true); placeShow and placeGrow, the layer; placeLine, { layer, glow, head(t) }: head gives the ground [x, z] of the line's drawn end at time t
// example:
//   var pl = PCS.place({ name: 'PLACE 1', duration: 8, replace: true });
//   var page = PCS.placeStand(pl, { name: 'notes', src: notesComp, at: [0, 1500], width: 760 });
//   PCS.placeShow(page, { from: 0.5 });
//   PCS.placeDim(page, { lit: 3, pool: true });
//   var route = PCS.placeLine(pl, { name: 'route', points: [[400, 500], [-200, 1000], [0, 1400]], t: 1, dur: 1.6 });
//   var bar = PCS.placeProp(pl, { name: 'bar', src: '/path/to/bar.png', at: [-500, 1300], height: 500 });
//   PCS.placeGrow(bar, { t: 2, dur: 0.6, rows: [120, 600] });
//   camNull.property('Position').expression = '...';   // or key a camera on route.head(t) at a few times
// note: the line and its glow take no light and cast no shadow, so they render as the accent itself; the glow is a wider, blurred, half-opaque stroke of the same colour in normal blend, so it never clips toward white. The line lies at y = -2, its glow at y = -1.5.
// note: placeDim keys a Tint named 'dim' (black and white both mapped to black) from 100 x (1 - dim) at lit to 0 at lit + dur, on the thing and its rim. The pool is '<name> pool', additive, and follows the thing's opacity by expression, so placeShow fades it too.
// note: companions are found as place-things makes them: the rim is the child layer with comment word 'place=rim', the contact shadow the layer named '<name> contact' with 'place=contact'. placeShow keys opacity on all of them, each to its own full value.
// note: placeGrow masks the source with a mask named 'grow' from its foot up (the bottom edge, which is the near edge of a lying thing), and keys the rim to the shown part.
// note: comment words: the line 'place=line', its glow 'place=glow', a pool 'place=pool'.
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
  }
};
PCS.placeDim = function (L, o) {
  var S = PCS.S; var P = PCS.placeStates; var comp = L.containingComp;
  if (o.lit === undefined) { throw new Error('placeDim: lit is required'); }
  var dur = P.dflt(o.dur, 0.2); var keep = Math.max(0, Math.min(1, P.dflt(o.dim, 0.35)));
  var co = P.companions(L); var dims = [L]; if (co.rim) { dims.push(co.rim); }
  for (var i = 0; i < dims.length; i++) {
    var fx = dims[i].property('ADBE Effect Parade'); var T = fx.property('dim');
    if (!T) { T = fx.addProperty('ADBE Tint'); T.name = 'dim'; }
    T.property(1).setValue([0, 0, 0]); T.property(2).setValue([0, 0, 0]);
    PCS.kf(T.property(3), [[o.lit, 100 * (1 - keep)], [o.lit + dur, 0]]);
  }
  var pool = null;
  if (o.pool) {
    var sw = L.source.width; var sh = L.source.height; var sx = PCS.TG(L).property('ADBE Scale').value[0];
    var mid = PCS.toWorld(L, [sw / 2, sh / 2, 0], o.lit);
    var w = sw * sx / 100 * 1.5;
    pool = comp.layers.addSolid(S.keyColor, L.name + ' pool', 640, 360, 1); pool.name = L.name + ' pool'; pool.comment = 'place=pool';
    pool.threeDLayer = true; pool.motionBlur = true; pool.blendingMode = BlendingMode.ADD;
    var m = pool.property('ADBE Mask Parade').addProperty('ADBE Mask Atom');
    // the solid is wider than the oval by more than its feather, so the soft edge is never cut at the solid's bounds (lesson 85)
    m.property('ADBE Mask Shape').setValue(PCS.roundRect(320, 180, 360, 160, 80)); m.property('ADBE Mask Feather').setValue([90, 90]);
    var PT = PCS.TG(pool); var s = 100 * w / 360;
    PT.property('ADBE Anchor Point').setValue([320, 180, 0]); PT.property('ADBE Position').setValue([mid[0], -0.5, mid[2]]);
    var ground = P.named(comp, 'place ground'); var amb = P.named(comp, 'place ambient');
    PT.property('ADBE Scale').setValue([s, s, 100]); PT.property('ADBE Rotate X').setValue(ground ? PCS.TG(ground).property('ADBE Rotate X').value : 90);
    PCS.kf(PT.property('ADBE Opacity'), [[o.lit, 0], [o.lit + dur, 40]]);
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
  var P = PCS.placeStates; var from = P.dflt(o.from, 0); var dur = P.dflt(o.dur, 0.15);
  var co = P.companions(L); var all = [L]; if (co.rim) { all.push(co.rim); } if (co.contact) { all.push(co.contact); }
  for (var i = 0; i < all.length; i++) {
    var p = PCS.TG(all[i]).property('ADBE Opacity'); var full = p.value;
    if (p.numKeys) { full = 0; for (var j = 1; j <= p.numKeys; j++) { full = Math.max(full, p.keyValue(j)); } }
    var keys = [[from, 0], [from + dur, full]];
    if (o.to !== undefined && o.to !== null) { keys.push([o.to, full]); keys.push([o.to + dur, 0]); }
    PCS.kf(p, keys);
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
  var P = PCS.placeStates; var t = P.dflt(o.t, 0); var dur = P.dflt(o.dur, 0.5);
  if (!o.rows || o.rows.length !== 2) { throw new Error('placeGrow: rows is [fromPx, toPx]'); }
  var sw = L.source.width; var sh = L.source.height;
  var rect = function (r) {
    var s = new Shape(); s.vertices = [[0, sh - r], [sw, sh - r], [sw, sh], [0, sh]]; s.closed = true; return s;
  };
  var masks = L.property('ADBE Mask Parade'); var m = masks.property('grow');
  if (!m) { m = masks.addProperty('ADBE Mask Atom'); m.name = 'grow'; }
  PCS.kf(m.property('ADBE Mask Shape'), [[t, rect(o.rows[0])], [t + dur, rect(o.rows[1])]]);
  var rim = P.companions(L).rim;
  if (rim) {
    var size = rim.property('ADBE Root Vectors Group').property('rim').property('ADBE Vectors Group').property('ADBE Vector Shape - Rect').property('ADBE Vector Rect Size');
    PCS.kf(size, [[t, [sw, o.rows[0]]], [t + dur, [sw, o.rows[1]]]]);
    PCS.kf(PCS.TG(rim).property('ADBE Position'), [[t, [sw / 2, sh - o.rows[0] / 2, -1]], [t + dur, [sw / 2, sh - o.rows[1] / 2, -1]]]);
  }
  return L;
};
