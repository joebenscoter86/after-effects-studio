// piece: place-things
// name: Things that stand and lie in a place
// does: Puts things in a lit Classic 3D place: a page or screen standing on the ground with a thin rim and a soft contact shadow at its foot, a thing lying flat on the ground the right way up from the lens, and upright cut-outs facing the lens. Each one casts the lamp's shadow as its kind should; when its art cannot be read it is a flat card in the style's surface colour, with a warning.
// use it for: the things a place holds: a document, a screen or a note standing where the camera goes to it, a map or a card lying on the ground, props that stand around them and soft things at the lens's edge for depth
// job: establish-place; support: add-depth, show-real-screen
// provides: depth: z-stack; depth: shadow; depth: parallax
// works with: piece-place
// renderer: classic
// call: PCS.placeStand(pl, { name, src, at, on, behind, width, lean, rim, shadow, lineHeight, from, to }); PCS.placeLie(pl, { name, src, at, width }); PCS.placeProp(pl, { name, src, at, height, shadow, near, foot, top, surface })
// option pl: what PCS.place returned; every layer made here is seated under its lights
// option name: the layer's name; the rim and contact shadow are named '<name> rim' and '<name> contact'
// option src: a comp, a footage item or the path of an image; one that cannot be read is a flat card and a warning
// option at: [x, z], a ground position: a standing thing's or a prop's foot middle, a lying thing's near edge middle
// option on: placeStand, a thing it stands on (a layer placeProp made with surface, the example's base, say): its foot at that thing's surface row, at the thing's position, 4 in front of its face (scaled by width / 1080: near enough to sit on it, far enough not to fight it in depth); at is then not read. With on there is no contact shadow (it would lie on the ground, not on the thing). A thing with no surface throws before anything is made
// option behind: placeStand with on, true stands it 4 behind the thing's face instead, so the thing hides its foot (for a surface at the thing's top edge)
// option surface: placeProp, the source row a thing stood on it stands at, measured on the art like foot and top: on a top seen from above, a row in the top's back half (the example's plinth: its top runs from row 11 to its front edge at row 150, its surface 50), where a thing stood on it reads as standing on the top from the stations that see it; check what it stands up to with placeFraming's row; written as the comment word surface=
// option width: placeStand and placeLie, the thing's width on the ground (default 600)
// option lean: placeStand, degrees its top leans back from upright, away from the lens, about its foot (default 0)
// option rim: placeStand, the width of its edge line in px, in the style's type colour (default 3; 0 for none)
// option shadow: the contact shadow's opacity at the foot (placeStand default 55, placeProp default 45; 0 for none)
// option lineHeight: placeStand, the distance from one line of its type to the next (baseline to baseline), in the art's own pixels, before any scaling: a page comp whose text has leading 44 has lineHeight 44. It marks the thing as read (the caption check measures its lines on screen with it); omit it for a thing that is not read. Leaning past 12 degrees with it warns
// option from, to: placeStand, when it comes in and goes out, in seconds (default the whole comp)
// option height: placeProp, how high it stands on the ground (default 500). Without top it spans from the foot row up to the image's first row, any transparent margin above the thing included, so a cut-out with a margin over it stands shorter than height by that margin; with top it is the thing's own height, from top to the foot
// option near: placeProp, true for a thing at the lens's edge: it casts no shadow and has no contact shadow
// option foot: placeProp, the source row the thing stands on (default its bottom edge); give it when the cut-out has a transparent margin below the thing, or the thing floats by that margin. height is then measured from that row up
// option top: placeProp, the art's first opaque row (default none: the image's top edge); give it with foot, both measured on the image, and height is the thing's own height on the ground
// returns: placeStand and placeProp, the layer; placeLie, { layer, point(u, v) }: point gives the ground [x, z] that source pixel (u, v) lies on
// example:
//   var pl = PCS.place({ name: 'PLACE 1', duration: 8, replace: true });
//   var page = PCS.placeStand(pl, { name: 'notes', src: notesComp, at: [0, 1500], width: 760, lean: 6, lineHeight: 44 });
//   var map = PCS.placeLie(pl, { name: 'map', src: '/path/to/map.png', at: [0, 700], width: 900 });
//   var spot = map.point(480, 200);
//   PCS.placeProp(pl, { name: 'lamp post', src: '/path/to/post.png', at: [-420, 1200], height: 700 });
//   PCS.placeProp(pl, { name: 'leaf', src: '/path/to/leaf.png', at: [380, -600], height: 520, near: true });
// note: a standing thing and a prop cast the lamp's shadow but take no light themselves, so the art reads at its own colours; a lying thing takes the lamp's light and the shadows that fall on it; a near prop takes and casts nothing.
// note: comment words: a standing thing 'place=stand srcw=<source width>' and 'lineh=<lineHeight>' when given; a lying thing 'place=lie srcw=', a prop 'place=prop' (and 'surface=<row>' when given). Read them with PCS.num.
// note: a lying thing lies at y = -1, just over the ground; its top edge is the far one, so it reads the right way up from the lens.
// note: a standing thing's rim is a child layer named '<name> rim' (comment word 'place=rim'): it follows the page's position, but not its opacity or its effects. To bring a thing in or out whole, with its rim and contact shadow, use PCS.placeShow (piece-place-states).
// note: default sizes are for a comp 1080 wide, and scale by its width / 1080.
// ---
PCS.need('place');
// What the three share: the art or its stand-in card, the material for a kind, and the soft shadow at a foot.
PCS.placeKit = {
  layer: function (pl, who, o, card) {
    var S = PCS.S; var k = pl.comp.width / 1080; var item = null; var src = o.src; var what;
    if (src instanceof CompItem || src instanceof FootageItem) {
      what = '"' + src.name + '"';
      if (!(src instanceof FootageItem && src.footageMissing)) { item = src; }
    } else if (typeof src === 'string' && src) {
      what = src;
      if (new File(src).exists) { try { item = PCS.importOnce(src); } catch (e) { item = null; } }
    } else { what = 'no art'; }
    var L;
    if (item) { L = pl.comp.layers.add(item); } else {
      PCS.warnings.push(who + ': could not read ' + what + ' for "' + o.name + '"; a flat card stands in');
      L = pl.comp.layers.addSolid(S.surface, o.name + ' card', Math.round(card[0] * k), Math.round(card[1] * k), 1);
    }
    L.name = o.name; L.threeDLayer = true; L.motionBlur = true;
    return pl.seat(L);
  },
  mat: function (L, cast, lights, shadows) {
    PCS.sp(L, PCS.MG, 'ADBE Casts Shadows', cast ? 1 : 0); PCS.sp(L, PCS.MG, 'ADBE Accepts Lights', lights ? 1 : 0); PCS.sp(L, PCS.MG, 'ADBE Accepts Shadows', shadows ? 1 : 0);
  },
  // a soft dark oval lying just over the ground at a foot, a little toward the lens and left (where the lamp throws shadows)
  contact: function (pl, name, at, w, opacity) {
    var k = pl.comp.width / 1080;
    // the solid is wider than the oval by more than its feather on every side, so the soft edge is never cut at its bounds (lesson 85)
    var C = pl.comp.layers.addSolid([0, 0, 0], name, 520, 280, 1); C.name = name; C.comment = 'place=contact'; C.threeDLayer = true; C.motionBlur = true;
    var m = C.property('ADBE Mask Parade').addProperty('ADBE Mask Atom');
    m.property('ADBE Mask Shape').setValue(PCS.roundRect(260, 140, 360, 120, 60)); m.property('ADBE Mask Feather').setValue([60, 60]);
    var T = PCS.TG(C); var s = 100 * w / 360;
    T.property('ADBE Anchor Point').setValue([260, 140, 0]); T.property('ADBE Position').setValue([at[0] - w * 0.06, -2, at[1] - 40 * k]);
    T.property('ADBE Scale').setValue([s, s, 100]); T.property('ADBE Rotate X').setValue(pl.lay); T.property('ADBE Opacity').setValue(opacity);
    PCS.placeKit.mat(C, false, false, false);
    return pl.seat(C);
  },
  // stands a layer with its foot's middle at the ground position [x, z], scaled to s percent; row, the source row it stands on
  foot: function (L, at, s, row) {
    var T = PCS.TG(L);
    T.property('ADBE Anchor Point').setValue([L.source.width / 2, (row === undefined || row === null) ? L.source.height : row, 0]);
    T.property('ADBE Position').setValue([at[0], 0, at[1]]); T.property('ADBE Scale').setValue([s, s, 100]);
  }
};
PCS.placeStand = function (pl, o) {
  var S = PCS.S; var K = PCS.placeKit; var k = pl.comp.width / 1080;
  var dflt = function (v, d) { return (v === undefined || v === null) ? d : v; };
  // on another thing: its foot at that thing's surface (the image row its comment word surface= names), at its
  // position, GAP in front of its face (or behind it), checked before anything is made
  var on = o.on || null; var stand = null; var GAP = 4 * k;
  if (on) {
    if (!(on instanceof AVLayer) || on.containingComp.id !== pl.comp.id) { throw new Error('placeStand: on is a thing of this place (a layer placeProp made)'); }
    var row = (on.source && on.source.mainSource instanceof SolidSource) ? 0 : PCS.num(on, 'surface', -1);   // a stand-in card: its top edge
    if (row < 0) { throw new Error('placeStand: "' + on.name + '" has no surface: give its slot (or placeProp) surface, the image row a thing stands at on it'); }
    var top = PCS.toWorld(on, [on.source.width / 2, row, 0], 0);
    stand = [top[0], top[1], top[2] + (o.behind ? GAP : -GAP)];
  }
  var L = K.layer(pl, 'placeStand', o, [600, 800]);
  var sw = L.source.width; var sh = L.source.height; var width = dflt(o.width, 600 * k); var s = 100 * width / sw;
  var at = stand ? [stand[0], stand[2]] : (o.at || [0, 1500 * k]);
  K.foot(L, at, s);
  if (stand) { PCS.TG(L).property('ADBE Position').setValue(stand); }
  // lean: the top goes back, away from the lens; which sign of X rotation does that is measured
  var lean = dflt(o.lean, 0); var rx = PCS.TG(L).property('ADBE Rotate X');
  if (lean) { rx.setValue(-lean); if (PCS.toWorld(L, [sw / 2, 0, 0], 0)[2] < at[1]) { rx.setValue(lean); } }
  K.mat(L, true, false, false);
  L.comment = 'place=stand srcw=' + sw + (o.lineHeight ? ' lineh=' + o.lineHeight : '');
  if (o.lineHeight && Math.abs(lean) > 12) { PCS.warnings.push('placeStand: "' + o.name + '" leans ' + lean + ' degrees; its type (lines ' + o.lineHeight + ' px high) will not read well past 12'); }
  var made = [L];
  // the rim: a thin line round its edge, a shape layer riding on it just in front of its face
  var rim = dflt(o.rim, 3);
  if (rim > 0) {
    var R = pl.comp.layers.addShape(); R.name = o.name + ' rim'; R.comment = 'place=rim'; R.threeDLayer = true; R.motionBlur = true;
    var g = R.property('ADBE Root Vectors Group').addProperty('ADBE Vector Group'); g.name = 'rim';
    g.property('ADBE Vectors Group').addProperty('ADBE Vector Shape - Rect'); g.property('ADBE Vectors Group').addProperty('ADBE Vector Graphic - Stroke');
    var v = R.property('ADBE Root Vectors Group').property('rim').property('ADBE Vectors Group');
    v.property('ADBE Vector Shape - Rect').property('ADBE Vector Rect Size').setValue([sw, sh]);
    v.property('ADBE Vector Graphic - Stroke').property('ADBE Vector Stroke Color').setValue(S.type);
    v.property('ADBE Vector Graphic - Stroke').property('ADBE Vector Stroke Width').setValue(rim * 100 / s);
    R.parent = L; PCS.zero(R);
    PCS.TG(R).property('ADBE Anchor Point').setValue([0, 0, 0]); PCS.TG(R).property('ADBE Position').setValue([sw / 2, sh / 2, -1]);
    PCS.TG(R).property('ADBE Scale').setValue([100, 100, 100]);
    K.mat(R, true, false, false); pl.seat(R); made.push(R);
  }
  var shadow = stand ? 0 : dflt(o.shadow, 55);   // on another thing: no contact shadow (it would lie on the ground)
  if (shadow > 0) { made.push(K.contact(pl, o.name + ' contact', at, width * 1.05, shadow)); }
  for (var i = 0; i < made.length; i++) {
    if (o.from !== undefined) { made[i].inPoint = o.from; }
    if (o.to !== undefined) { made[i].outPoint = o.to; }
  }
  return L;
};
PCS.placeLie = function (pl, o) {
  var K = PCS.placeKit; var k = pl.comp.width / 1080;
  var L = K.layer(pl, 'placeLie', o, [600, 400]);
  var sw = L.source.width; var sh = L.source.height; var width = (o.width === undefined || o.width === null) ? 600 * k : o.width; var s = 100 * width / sw;
  var at = o.at || [0, 900 * k]; var T = PCS.TG(L);
  T.property('ADBE Anchor Point').setValue([sw / 2, sh, 0]); T.property('ADBE Position').setValue([at[0], -1, at[1]]); T.property('ADBE Scale').setValue([s, s, 100]);
  // pl.lay puts a layer's top edge nearest the lens, which reads upside down from it: lie the other way, so the
  // bottom edge (the near one, at its at) is nearest. Measured, not assumed.
  T.property('ADBE Rotate X').setValue(-pl.lay);
  if (PCS.toWorld(L, [sw / 2, 0, 0], 0)[2] < at[1]) { T.property('ADBE Rotate X').setValue(pl.lay); }
  K.mat(L, false, true, true);
  L.comment = 'place=lie srcw=' + sw;
  // where its pixels land: three corners measured, the rest in proportion (it is a flat plane)
  var p0 = PCS.toWorld(L, [0, 0, 0], 0); var pu = PCS.toWorld(L, [sw, 0, 0], 0); var pv = PCS.toWorld(L, [0, sh, 0], 0);
  return {
    layer: L,
    point: function (u, v) {
      var a = u / sw; var b = v / sh;
      return [p0[0] + (pu[0] - p0[0]) * a + (pv[0] - p0[0]) * b, p0[2] + (pu[2] - p0[2]) * a + (pv[2] - p0[2]) * b];
    }
  };
};
PCS.placeProp = function (pl, o) {
  var K = PCS.placeKit; var k = pl.comp.width / 1080;
  if (o.top !== undefined && o.top !== null && o.foot !== undefined && o.foot !== null && o.top >= o.foot) { throw new Error('placeProp: "' + o.name + '" has top ' + o.top + ', not above its foot row ' + o.foot); }
  var L = K.layer(pl, 'placeProp', o, [400, 600]);
  // the foot row: a cut-out's transparent margin under the thing would leave it floating by that margin (lesson 87)
  var row = (o.foot === undefined || o.foot === null) ? L.source.height : Math.max(1, Math.min(L.source.height, o.foot));
  // the top row: given, height spans the art itself (top to foot); not given, it spans from the image's top edge
  var card = L.source && L.source.mainSource instanceof SolidSource;   // the stand-in card has no margin to leave out
  var top = (o.top === undefined || o.top === null || card) ? 0 : o.top;
  if (top < 0 || top >= row) { L.remove(); throw new Error('placeProp: "' + o.name + '" has top ' + top + ', not above its foot row ' + row); }
  var height = (o.height === undefined || o.height === null) ? 500 * k : o.height; var s = 100 * height / (row - top);
  var at = o.at || [0, 1200 * k];
  K.foot(L, at, s, row);
  K.mat(L, !o.near, false, false);
  L.comment = 'place=prop' + (o.near ? ' near=1' : '') + ((o.surface === undefined || o.surface === null) ? '' : ' surface=' + o.surface);
  var shadow = (o.shadow === undefined || o.shadow === null) ? 45 : o.shadow;
  if (!o.near && shadow > 0) { K.contact(pl, o.name + ' contact', at, L.source.width * s / 100, shadow); }
  return L;
};
