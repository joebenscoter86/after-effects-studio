// piece: place
// name: A lit place a passage happens in
// does: Makes a Classic 3D place: a ground plane tiled from an image, a far backdrop, one lamp that casts shadows, a low ambient and a soft vignette, from the art you give it; with no art each slot is a flat card in the style's colours and the comp is marked as a blockout. Builds a place from its data too.
// use it for: a passage or a whole piece that happens in one place, with things standing and lying on the ground and a camera that goes to them; not one cutaway beat with extruded objects (piece-room does that)
// job: establish-place; support: add-depth, light-the-hero
// provides: environment: place; floor: ground; light: key; depth: shadow
// renderer: classic
// call: PCS.place({ name, duration, width, height, fps, replace, ground, backdrop, lamp, ambient, vignette }); PCS.readPlace(name or path); PCS.placeBuild(data, { name, duration, replace, art, slots, setting, things }); PCS.placeFraming(pl, stations, things, { row, t, zoom }); PCS.placeOn(pl, thing, px)
// option name, duration: the new comp's name (default 'PLACE') and length in seconds (default 10); a comp with an art slot missing is named '<name> (blockout)'
// option width, height, fps: the comp's size and rate (default 1080 x 1920 at 30); every default distance scales by width / 1080
// option replace: true rebuilds the comp in its place: an earlier comp of this name (or its blockout) is removed first with what only it used, and the new one goes in the same folder. It refuses a comp used inside another
// option ground: { art, tile, size, keep }: art, the path of a tileable image seen from above; tile [across, deep], how many times it repeats (default [2, 3], mirrored at the edges); size, the side of one tile on the ground (default 2048); keep, the share of the art's own colour kept (default 0.10, the rest goes toward the style's ground)
// option backdrop: { art, z, x, y, scale, keep }: art, the far picture; z, its distance (default 9500); x, y, where its middle hangs (default 0, -1500; move it to bring a part of the art, a lamp's beam say, into view); scale, the width it covers at its distance as a percent of 1080 px, whatever the art's own pixel size (default 720: 7776 wide; 1080-wide art is scaled by exactly that percent, art 1520 wide by 0.71 of it, so both cover the same; the card that stands in for missing art is scaled by it as its own size); keep (default 0.45). It takes no light
// option lamp: { from, at, intensity, cone, feather, shadow, diffusion, color }: the one spot light, from [x, y, z] at [x, y, z] (default from [2600, -3800, 7600], up and right behind the place, at [-200, 0, 2200]); intensity 150, cone 78, feather 90, shadow (its darkness, default 80; 0 casts none), diffusion 30, color the style's key colour
// option ambient: the ambient light's intensity (default 28)
// option vignette: the corners' darkening as opacity (default 60; 0 for none)
// option name or path: readPlace, a place's name ('table' reads places/table.json beside the pieces) or the absolute path of a place's JSON file anywhere (its relative files are then read from <the json's folder>/<its id>/, the folder carried on the data as data.dir)
// option art: placeBuild, { <slot id>: path }: another image for a slot, the path-only form of slots (its foot, top and height stay the data's; a cut-out slot given one this way warns)
// option slots: placeBuild, { <slot id>: { file, at, width, height, foot, top, surface, lit, keep } }: any of a slot's fields, laid over the data's for this build only (the data object is not changed); file is an image's path (in the data too: an absolute file, a leading / or a drive letter and colon, is read as it is; a relative one from the place's folder); an id the data has no slot for throws before anything is made. Give a cut-out a new file with its foot, top and height measured on that image (and surface, for a thing something else stands on)
// option at: placeBuild, a slot's at: [x, z] on the ground, or, for a cut-out, { on, px, dx, dz }: a pixel px [x, y] of a lying slot's own image (on, its id; the map, say), plus dx across and dz away from the lens; lying slots are built first, so the point is that thing's own (as PCS.placeOn gives it). A station's eye or look, in the data or the stations returned, may be { on, px, y, dx, dz } the same way, y its height as in [x, y, z] (up is negative; default 0, on the ground), dx and dz moving it from the point. On a slot that does not lie, or with no px, it throws before anything is made
// option setting: placeBuild, { ground, backdrop, lamp, ambient, vignette }: laid over the data's setting for this build only, key by key (an object's fields over the data's: setting: { backdrop: { z: 7200 } } keeps its x, y and scale)
// option stations: placeFraming, what placeBuild returned as stations, or { <id>: { eye, look } } (other fields are not read)
// option things: placeFraming, the layers to frame: an array of layers or an object of them, as placeBuild returns things (placeLie's { layer, point } is taken by its layer); each is named by its key, or by its layer name in an array
// option row: placeFraming, [y0, y1], a band of the frame in comp px (a caption row, say); each entry then also says underRow
// option t, zoom: placeFraming, the time the things are read at, in seconds (default 0): each box is of what the thing shows then, a placeGrow 'grow' or 'rise' part way included; and the camera's zoom (default placeFlight's, 1400 at 1080 wide)
// option px: placeOn, [x, y], a pixel of the lying thing's own image (thing: what placeLie made, or its layer)
// returns: { comp, ground, backdrop, lamp, ambient, vignette, lay, blockout, at(x, z), seat(layer), keep(layer, share), warnings }; placeBuild { pl, things, stations }; placeFraming { <station id>: { <thing name>: { box: [x0, y0, x1, y1], onScreen, behind, shown, underRow } } }: box, the corners on screen of what the thing shows at t, in comp px, rounded; onScreen, the share of the box inside the frame (0 to 1, two places; 0 when nothing shows); shown, the share of the thing's own area that shows at t (1 unless it grows or rises); behind, true when a corner is behind the lens (then the box is not to be trusted); underRow, with row only, the share of the row's band the box covers (0 is clear of it); placeOn [x, z], the ground position under that pixel
// example:
//   var pl = PCS.place({ name: 'PLACE 1', duration: 8, replace: true, ground: { art: '/path/to/ground.jpg' }, backdrop: { art: '/path/to/backdrop.jpg' } });
//   var spotOnGround = pl.at(-300, 1400);
//   var built = PCS.placeBuild(PCS.readPlace('table'), { name: 'PLACE 2', duration: 8, slots: { 'landmark-1': { file: '/path/to/tower.png', height: 520, foot: 2010, top: 64, at: { on: 'map', px: [414, 1575] } } }, setting: { backdrop: { z: 7200 } } });
//   var spotOnMap = PCS.placeOn(built.pl, built.things.map, [736, 1112]);   // [x, z] under that pixel of the map
//   var seen = PCS.placeFraming(built.pl, built.stations, built.things, { row: [1130, 1250] });
//   return seen.far;   // { base: { box: [..], onScreen: 1, behind: false, underRow: 0.67 }, map: {..}, ... }: every thing seen from far, before any flight (the plinth fills the caption row there, so it is held dim while captions run)
// note: the place's coordinates: the ground is the plane y = 0, up is negative y, z grows away from the lens and x = 0 is the middle; pl.at(x, z) is the point [x, 0, z] on the ground. The ground's middle is at z 1800 and it reaches 1.5 tiles toward the lens and away from it.
// note: pl.lay is the X rotation (90 or -90) that lays a flat layer down with its top edge nearest the lens; it is measured on the ground, so use it for anything you lay on the ground.
// note: in Classic 3D a light reaches only the layers below it in the stack. A layer added to the place lands on top, unlit and casting no shadow, until pl.seat(layer) puts it under the lights.
// note: the place has no camera; add one (two-node, its point of interest down the ground) or fly one through it.
// note: colour stays where the lamp falls: keep desaturates each art layer on its own (pl.keep(layer, share) does the same to a thing put in the place), and the vignette is a black solid with an inverted soft mask. Never put a tint or colour effect over the whole frame.
// note: PCS.readPlace(name) reads places/<name>.json beside the pieces, PCS.readPlace(path) any place's JSON file by its absolute path; PCS.placeBuild(data, o) builds its setting, its things (each slot of data.slots through piece-place-things, its art its file: an absolute file as it is, a relative one from data.dir/<id>/ when the data was read by path, else places/<id>/; or o.art[<slot id>] or o.slots[<slot id>].file) and a copy of its camera stations, with o.name, o.duration the comp's and o.things false for the setting alone; it returns { pl, things, stations }. piece-place-table is such a place.
// note: placeFraming shows where things land on screen from each station, with no flight and no render: it frames them through a camera of its own at each station's eye and look (the camera placeFlight makes, resting there, sees the same within a pixel or two), and removes it again, also when it throws. Check a page is on screen and clear of the caption row with it before writing the flight. A box is what the layer shows at t (a cut-out's transparent margin too): a page part way through rising is framed to the ground line, a page with placeRows whole (its dimmed rows still show). A part hidden behind something else still counts: a thing whose foot stands behind and below another's top, seen from the station, is framed whole, so read its box and underRow with that in mind.
// note: a slot in a place's data can carry lit, the share of its art's brightness it shows (default 1; below 1 a Tint named 'dim' holds it darker, which PCS.placeDim keys later if asked: placeDim takes over that Tint, so a slot held at lit 0.6 that placeDim later lights ends at full brightness, and while dim shows placeDim's dim, not its lit), and keep, the share of its art's own colour it keeps, the rest going toward the style's ground (a thing slot; the setting's ground and backdrop take keep in data.setting).
// ---
PCS.need('spot');
PCS.place = function (o) {
  o = o || {}; var S = PCS.S;
  var W = o.width || 1080; var H = o.height || 1920; var k = W / 1080;
  var gr = o.ground || {}; var bd = o.backdrop || {}; var lp = o.lamp || {};
  var dflt = function (v, d) { return (v === undefined || v === null) ? d : v; };
  var sc = function (v) { return [v[0] * k, v[1] * k, v[2] * k]; };
  var nm = o.name || 'PLACE'; var blank = nm + ' (blockout)'; var folder = null; var same = [];
  for (var i = 1; i <= app.project.numItems; i++) {
    var it = app.project.item(i); if (it instanceof CompItem && (it.name === nm || it.name === blank)) { same.push(it); }
  }
  if (same.length && !o.replace) { PCS.warnings.push('place: a comp named "' + same[0].name + '" already exists; pass replace: true to rebuild it in its place'); }
  if (same.length && o.replace) {
    for (var u = 0; u < same.length; u++) { if (same[u].usedIn.length) { throw new Error('place: "' + same[u].name + '" is used inside ' + same[u].usedIn[0].name + ', so it was not replaced'); } }
    folder = same[0].parentFolder;
    for (var r = 0; r < same.length; r++) { PCS.removeComp(same[r]); }
  }
  // which art slots have a file; a missing one is a flat card and a warning
  var art = function (slot, path) {
    if (path && new File(path).exists) { return PCS.importOnce(path); }
    PCS.warnings.push('place: no ' + slot + ' art' + (path ? ' at ' + path : ' given') + '; a flat card stands in');
    return null;
  };
  var gArt = art('ground', gr.art); var bArt = art('backdrop', bd.art);
  var blockout = !gArt || !bArt;
  var comp = app.project.items.addComp(blockout ? blank : nm, W, H, 1, dflt(o.duration, 10), dflt(o.fps, 30));
  if (folder && folder !== app.project.rootFolder) { comp.parentFolder = folder; }
  comp.bgColor = S.ground; comp.motionBlur = true; comp.shutterAngle = 180;
  comp.renderer = 'ADBE Advanced 3d';
  if (comp.renderer !== 'ADBE Advanced 3d') { throw new Error('place: the Classic 3D renderer did not take'); }
  var mat = function (L, cast, lights, shadows) {
    PCS.sp(L, PCS.MG, 'ADBE Casts Shadows', cast ? 1 : 0); PCS.sp(L, PCS.MG, 'ADBE Accepts Lights', lights ? 1 : 0); PCS.sp(L, PCS.MG, 'ADBE Accepts Shadows', shadows ? 1 : 0);
  };
  // keep: a Tint on this one layer maps the art to grey leaning to the ground's hue, and keeps that share of its own colour
  var keep = function (L, share) {
    var g = S.ground; var m = Math.max(g[0], g[1], g[2]);
    var T = L.property('ADBE Effect Parade').addProperty('ADBE Tint'); T.name = 'keep';
    T.property(1).setValue([0, 0, 0]); T.property(2).setValue([1 - (m - g[0]), 1 - (m - g[1]), 1 - (m - g[2])]);
    T.property(3).setValue(Math.round(100 * (1 - Math.max(0, Math.min(1, share)))));
  };
  // the ground: one tile 'size' across, repeated tile[0] x tile[1] with mirrored edges, its middle at z 1800
  var tile = gr.tile || [2, 3]; var side = dflt(gr.size, 2048 * k); var gz = 1800 * k; var ground;
  if (gArt) {
    ground = comp.layers.add(gArt);
    var mt = ground.property('ADBE Effect Parade').addProperty('ADBE Tile');
    mt.property('Output Width').setValue(100 * tile[0]); mt.property('Output Height').setValue(100 * tile[1]); mt.property('Mirror Edges').setValue(1);
    keep(ground, dflt(gr.keep, 0.10));
  } else {
    ground = comp.layers.addSolid(S.surface, 'place ground', Math.round(side * tile[0]), Math.round(side * tile[1]), 1);
  }
  ground.name = 'place ground'; ground.comment = 'place=ground'; ground.threeDLayer = true; ground.motionBlur = true;
  if (gArt) { var gs = 100 * side / gArt.width; PCS.TG(ground).property('ADBE Scale').setValue([gs, gs, 100]); }
  PCS.TG(ground).property('ADBE Anchor Point').setValue([ground.source.width / 2, ground.source.height / 2, 0]);
  PCS.TG(ground).property('ADBE Position').setValue([0, 0, gz]);
  // which way X rotation lays a layer's +y away from the lens: measured, not assumed
  var lay = 90; PCS.TG(ground).property('ADBE Rotate X').setValue(lay);
  if (PCS.toWorld(ground, [ground.source.width / 2, ground.source.height, 0], 0)[2] < gz) { lay = -90; PCS.TG(ground).property('ADBE Rotate X').setValue(lay); }
  mat(ground, false, true, true);
  // the backdrop: far off, takes no light, fills the frame from wherever the camera goes
  var backdrop;
  if (bArt) { backdrop = comp.layers.add(bArt); keep(backdrop, dflt(bd.keep, 0.45)); }
  else { backdrop = comp.layers.addSolid(PCS.mix(S.ground, S.quiet, 0.5), 'place backdrop', 1520, 2688, 1); }
  backdrop.name = 'place backdrop'; backdrop.comment = 'place=backdrop'; backdrop.threeDLayer = true; backdrop.motionBlur = true;
  // its size: scale is the width it covers at its distance, as a percent of 1080 px, so art of any pixel size lands
  // the same (1080-wide art at scale s is scaled s %); the stand-in card is scaled by it as its own size
  var bs = dflt(bd.scale, 720 * k); if (bArt) { bs = 1080 * bs / bArt.width; }
  PCS.TG(backdrop).property('ADBE Anchor Point').setValue([backdrop.source.width / 2, backdrop.source.height / 2, 0]);
  PCS.TG(backdrop).property('ADBE Position').setValue([dflt(bd.x, 0), dflt(bd.y, -1500 * k), dflt(bd.z, 9500 * k)]);
  PCS.TG(backdrop).property('ADBE Scale').setValue([bs, bs, 100]);
  mat(backdrop, false, false, false);
  // the lamp, up and to the right behind the place, so shadows fall toward the lens; a low ambient under it
  var dark = dflt(lp.shadow, 80);
  var lamp = PCS.spot(comp, {
    name: 'place lamp', pos: lp.from || sc([2600, -3800, 7600]), aim: lp.at || sc([-200, 0, 2200]), color: lp.color || S.keyColor,
    intensity: dflt(lp.intensity, 150), cone: dflt(lp.cone, 78), feather: dflt(lp.feather, 90), shadow: dark > 0, darkness: dark, diffusion: dflt(lp.diffusion, 30)
  });
  var ambient = comp.layers.addLight('place ambient', [W / 2, H / 2]); ambient.lightType = LightType.AMBIENT;
  PCS.sp(ambient, 'ADBE Light Options Group', 'ADBE Light Intensity', dflt(o.ambient, 28));
  // the vignette: black, an inverted soft ellipse; nothing else over the frame
  var vig = comp.layers.addSolid([0, 0, 0], 'place vignette', W, H, 1); vig.comment = 'place=vignette';
  var rx = W * 750 / 1080; var ry = H * 1100 / 1920; var cx = W / 2; var cy = H * 900 / 1920; var e = 0.5523;
  var sh = new Shape();
  sh.vertices = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
  sh.inTangents = [[-e * rx, 0], [0, -e * ry], [e * rx, 0], [0, e * ry]];
  sh.outTangents = [[e * rx, 0], [0, e * ry], [-e * rx, 0], [0, -e * ry]];
  sh.closed = true;
  var mk = vig.property('ADBE Mask Parade').addProperty('ADBE Mask Atom');
  mk.property('ADBE Mask Shape').setValue(sh); mk.property('ADBE Mask Feather').setValue([520 * k, 520 * k]); mk.inverted = true;
  var vo = dflt(o.vignette, 60); PCS.TG(vig).property('ADBE Opacity').setValue(vo); if (!vo) { vig.enabled = false; }
  // In Classic 3D a light reaches only the layers below it: the lights go to the top, under the 2D vignette, and every
  // layer put in the place is seated under them (pl.seat), or it is neither lit nor casts a shadow.
  ground.moveToEnd(); backdrop.moveToEnd(); ambient.moveToBeginning(); lamp.moveToBeginning(); vig.moveToBeginning();
  return {
    comp: comp, ground: ground, backdrop: backdrop, lamp: lamp, ambient: ambient, vignette: vig, lay: lay, blockout: blockout,
    at: function (x, z) { return [x, 0, z]; },
    seat: function (L) { if (L.index < ambient.index) { L.moveAfter(ambient); } return L; },
    keep: keep,
    warnings: PCS.warnings
  };
};
// A place's data file: places/<name>.json beside the pieces, or a place's JSON file anywhere by its absolute path; read
// by path, the data carries its folder as data.dir, so its relative files are read from <that folder>/<its id>/.
PCS.readPlace = function (name) {
  var byPath = PCS.placeView.abs(name);
  var path = byPath ? name : PCS.dir + '/places/' + name + '.json'; var f = new File(path); f.encoding = 'UTF-8';
  if (!f.exists) { throw new Error('readPlace: no place file at ' + path); }
  if (!f.open('r')) { throw new Error('readPlace: could not open ' + path); }
  var text = f.read(); f.close();
  var data = eval('(' + text + ')');   // ExtendScript has no JSON object; a place's data file is read as a script would be
  if (byPath) { data.dir = f.parent.fsName; }
  return data;
};
// Builds a place from its data: the setting from data.setting (PCS.place's options), then each slot in data.slots, in order,
// and a copy of data.stations. A slot's image is its file when that is absolute, else <data.dir>/<id>/<file> when the data
// carries its folder (read by path), else places/<id>/<file>; or o.art[<slot id>] when given; one that cannot be
// read stands in as the kit's flat card, with a warning (and the comp is a blockout when it is the ground or the backdrop).
// Slot kinds: ground and backdrop (the setting's art), lie (PCS.placeLie, width), prop (PCS.placeProp, height and foot),
// near (a prop at the lens's edge) and base (a prop something else stands on). A slot's lit (default 1) is the share of
// its art's brightness it shows: below 1, a Tint named 'dim' holds it darker, which PCS.placeDim keys later if asked; a
// thing slot's keep is the share of its art's own colour kept, the rest going toward the style's ground, as the setting's
// ground and backdrop take it (pl.keep). A thing whose art cannot be read stands in as the kit's flat card (a solid), and
// then the place is a blockout too: pl.blockout is true and the comp is named '<name> (blockout)', as for the setting.
// o.things false builds the setting and the stations only. o.slots lays fields over the data's slots for this build
// (a copy; the data object is not changed); o.art[<slot id>] is the same as o.slots[<slot id>].file, which wins when
// both are given. A cut-out (prop, near, base) given another image with no foot in o.slots warns: its foot, top and
// height are the shipped art's. Returns { pl, things: { <slot id>: layer, or placeLie's { layer, point } for a lie }, stations }.
PCS.placeBuild = function (data, o) {
  o = o || {}; var set = data.setting || {}; var opt = {}; var key; var sub; var part; var art = o.art || {}; var over = o.slots || {};
  var copy = function (v) {
    if (v instanceof Array) { var a = []; for (var n = 0; n < v.length; n++) { a.push(copy(v[n])); } return a; }
    if (v && typeof v === 'object') { var c = {}; for (var q in v) { if (v.hasOwnProperty(q)) { c[q] = copy(v[q]); } } return c; }
    return v;
  };
  // where a slot's file is read from: as it is when absolute, else the place's folder
  var dir = (data.dir ? data.dir : PCS.dir + '/places') + '/' + data.id + '/';
  var pathOf = function (s) { return s.path || (s.file ? (PCS.placeView.abs(s.file) ? s.file : dir + s.file) : null); };
  // the slots for this build: the data's, each with o.slots' fields laid over a copy
  var given = data.slots || []; var slots = []; var known = {}; var ids = [];
  for (var gi = 0; gi < given.length; gi++) { known[given[gi].id] = true; ids.push(given[gi].id); }
  for (var oid in over) { if (over.hasOwnProperty(oid) && !known[oid]) { throw new Error('placeBuild: slots names "' + oid + '", but the place has no such slot (its slots: ' + ids.join(', ') + ')'); } }
  for (var si = 0; si < given.length; si++) {
    var sl = copy(given[si]); var ov = over[sl.id] || {}; var newArt = false;
    for (var f in ov) { if (ov.hasOwnProperty(f)) { sl[f] = copy(ov[f]); } }
    if (ov.file) { sl.path = ov.file; newArt = true; } else if (art[sl.id]) { sl.path = art[sl.id]; newArt = true; }
    if (newArt && given[si].file && sl.path === pathOf(given[si])) { newArt = false; }   // the data's own image: its foot, top and height fit it
    var cut = sl.kind === 'prop' || sl.kind === 'near' || sl.kind === 'base';
    if (cut && newArt && ov.foot === undefined && new File(sl.path).exists) {
      PCS.warnings.push('placeBuild: slot "' + sl.id + '" has another image but no foot in slots, so its foot (' + (given[si].foot === undefined ? 'the bottom edge' : 'row ' + given[si].foot) + '), top and height (' + given[si].height + ') are the shipped art\'s; give slots: { \'' + sl.id + '\': { foot, top, height } } measured on the new image');
    }
    slots.push(sl);
  }
  // a position given on a lying thing, { on, px, dx, dz }, or a station's eye or look, { on, px, y }: on names a lie slot
  var onOf = function (v) { return (v && typeof v === 'object' && !(v instanceof Array) && v.on !== undefined) ? v : null; };
  var kinds = {}; for (var ki = 0; ki < slots.length; ki++) { kinds[slots[ki].id] = slots[ki].kind; }
  var checkOn = function (v, where) {
    var w = onOf(v); if (!w) { return; }
    if (kinds[w.on] !== 'lie') { throw new Error('placeBuild: ' + where + ' is given on "' + w.on + '", which is ' + (kinds[w.on] ? 'a ' + kinds[w.on] + ' slot' : 'no slot of the place') + '; on names a lying slot (kind lie)'); }
    if (!(w.px instanceof Array) || w.px.length !== 2) { throw new Error('placeBuild: ' + where + ' is on "' + w.on + '" with no px [x, y], a pixel of its image'); }
  };
  for (var ci = 0; ci < slots.length; ci++) {
    if (slots[ci].kind === 'lie' && onOf(slots[ci].at)) { throw new Error('placeBuild: slot "' + slots[ci].id + '" lies on the ground: its at is [x, z], not on another thing'); }
    checkOn(slots[ci].at, 'slot "' + slots[ci].id + '"');
  }
  var dStations = data.stations || {};
  for (var sid in dStations) {
    if (!dStations.hasOwnProperty(sid)) { continue; }
    checkOn(dStations[sid].eye, 'station "' + sid + '"\'s eye'); checkOn(dStations[sid].look, 'station "' + sid + '"\'s look');
    if (o.things === false && (onOf(dStations[sid].eye) || onOf(dStations[sid].look))) { throw new Error('placeBuild: station "' + sid + '"\'s ' + (onOf(dStations[sid].eye) ? 'eye' : 'look') + ' is on "' + (onOf(dStations[sid].eye) || onOf(dStations[sid].look)).on + '", which is not built with things: false; give it as [x, y, z], or build the things'); }
  }
  // the setting: the data's, with o.setting laid over it key by key (an object's fields over the data's), on copies
  var overSet = o.setting || {};
  for (key in set) {
    if (!set.hasOwnProperty(key)) { continue; }
    if (set[key] && typeof set[key] === 'object' && !(set[key] instanceof Array)) {
      part = {}; for (sub in set[key]) { if (set[key].hasOwnProperty(sub)) { part[sub] = copy(set[key][sub]); } } opt[key] = part;
    } else { opt[key] = copy(set[key]); }
  }
  for (key in overSet) {
    if (!overSet.hasOwnProperty(key)) { continue; }
    var ov2 = overSet[key];
    if (ov2 && typeof ov2 === 'object' && !(ov2 instanceof Array) && opt[key] && typeof opt[key] === 'object' && !(opt[key] instanceof Array)) {
      for (sub in ov2) { if (ov2.hasOwnProperty(sub)) { opt[key][sub] = copy(ov2[sub]); } }
    } else { opt[key] = copy(ov2); }
  }
  var setSlots = ['ground', 'backdrop'];
  for (var i = 0; i < setSlots.length; i++) {
    var path = (over[setSlots[i]] && over[setSlots[i]].file) || art[setSlots[i]] || null;
    for (var j = 0; j < slots.length && !path; j++) { if (slots[j].kind === setSlots[i]) { path = pathOf(slots[j]); } }
    if (path) { if (!opt[setSlots[i]]) { opt[setSlots[i]] = {}; } opt[setSlots[i]].art = path; }
  }
  opt.name = o.name || data.title || data.id; if (o.duration !== undefined) { opt.duration = o.duration; }
  if (o.replace !== undefined) { opt.replace = o.replace; }
  var pl = PCS.place(opt); var things = {}; var cards = [];
  var dim = function (L, lit) {
    if (lit === undefined || lit >= 1) { return; }
    var T = L.property('ADBE Effect Parade').addProperty('ADBE Tint'); T.name = 'dim';
    T.property(1).setValue([0, 0, 0]); T.property(2).setValue([0, 0, 0]); T.property(3).setValue(Math.round(100 * (1 - Math.max(0, lit))));
  };
  for (var g = 0; g < slots.length; g++) {
    if (slots[g].kind === 'ground') { dim(pl.ground, slots[g].lit); } else if (slots[g].kind === 'backdrop') { dim(pl.backdrop, slots[g].lit); }
  }
  // where a position given on a lying thing lands: that thing's own point(px), and dx, dz added
  var ground = function (v) {
    var w = onOf(v); if (!w) { return v; }
    var g = things[w.on].point(w.px[0], w.px[1]);
    return [g[0] + (w.dx || 0), g[1] + (w.dz || 0)];
  };
  if (o.things !== false) {
    PCS.need('place-things');
    // lying things first, so a thing given on one finds it; then the rest, each in the data's order
    var order = [];
    for (var lo = 0; lo < slots.length; lo++) { if (slots[lo].kind === 'lie') { order.push(slots[lo]); } }
    for (var ro = 0; ro < slots.length; ro++) { if (slots[ro].kind !== 'lie') { order.push(slots[ro]); } }
    for (var t = 0; t < order.length; t++) {
      var s = order[t]; var made; var L;
      if (s.kind === 'ground' || s.kind === 'backdrop') { continue; }
      if (s.kind === 'lie') { made = PCS.placeLie(pl, { name: s.id, src: pathOf(s), at: s.at, width: s.width }); L = made.layer; }
      else if (s.kind === 'prop' || s.kind === 'near' || s.kind === 'base') { made = L = PCS.placeProp(pl, { name: s.id, src: pathOf(s), at: ground(s.at), height: s.height, foot: s.foot, top: s.top, surface: s.surface, near: s.kind === 'near' }); }
      else { throw new Error('placeBuild: slot "' + s.id + '" is of kind "' + s.kind + '", not ground, backdrop, lie, prop, near or base'); }
      L.comment += ' slot=' + s.kind;
      // a slot's art is an image; a solid in its place is the kit's stand-in card, so the place is a blockout
      if (L.source && L.source.mainSource instanceof SolidSource) { cards.push(s.id); }
      else if (s.keep !== undefined) { pl.keep(L, s.keep); }
      dim(L, s.lit);
      things[s.id] = made;
    }
  }
  if (cards.length) {
    pl.blockout = true;
    var bn = opt.name + ' (blockout)'; if (pl.comp.name !== bn) { pl.comp.name = bn; }
  }
  // the stations, copied; an eye or a look given on a lying thing is that thing's point, at height y (default 0)
  var stations = copy(dStations);
  for (var sk in stations) {
    if (!stations.hasOwnProperty(sk)) { continue; }
    var parts = ['eye', 'look'];
    for (var pp = 0; pp < 2; pp++) {
      var w2 = onOf(stations[sk][parts[pp]]); if (!w2) { continue; }
      if (!things[w2.on]) { throw new Error('placeBuild: station "' + sk + '"\'s ' + parts[pp] + ' is on "' + w2.on + '", which was not built (things: false)'); }
      var g2 = things[w2.on].point(w2.px[0], w2.px[1]);
      stations[sk][parts[pp]] = [g2[0] + (w2.dx || 0), w2.y || 0, g2[1] + (w2.dz || 0)];
    }
  }
  return { pl: pl, things: things, stations: stations };
};
// The ground position [x, z] a pixel of a lying thing lies on: px [x, y] in its own image's pixels. The same mapping as
// placeLie's point, for code that runs after the build (placeLine's points and placeStand's at take its result).
PCS.placeOn = function (pl, thing, px) {
  var L = (thing && thing.layer && thing.point) ? thing.layer : thing;
  if (!(L instanceof AVLayer) || (' ' + (L.comment || '') + ' ').indexOf(' place=lie ') < 0) { throw new Error('placeOn: give it a lying thing (what placeLie made, or its layer)'); }
  if (!(px instanceof Array) || px.length !== 2) { throw new Error('placeOn: px is [x, y], a pixel of "' + L.name + '"\'s image'); }
  var sw = L.source.width; var sh = L.source.height;
  var p0 = PCS.toWorld(L, [0, 0, 0], 0); var pu = PCS.toWorld(L, [sw, 0, 0], 0); var pv = PCS.toWorld(L, [0, sh, 0], 0);
  var a = px[0] / sw; var b = px[1] / sh;
  return [p0[0] + (pu[0] - p0[0]) * a + (pv[0] - p0[0]) * b, p0[2] + (pu[2] - p0[2]) * a + (pv[2] - p0[2]) * b];
};
// What placeFraming and placeFlight share: the things as a list, what part of a thing shows at a time, and where a
// point lands on screen from an eye looking at a look.
PCS.placeView = {
  // an absolute path: a leading / (or \\), or a drive letter and colon
  abs: function (p) { return typeof p === 'string' && /^([\/\\]|[A-Za-z]:)/.test(p); },
  // the things, by name: an object's keys (as placeBuild returns them), or an array's layer names; placeLie's
  // { layer, point } is taken by its layer. Each must be a layer of comp.
  list: function (things, comp, who) {
    var list = [];
    var layerOf = function (v) { return (v && v.point && v.layer) ? v.layer : v; };
    if (things instanceof Array) { for (var a = 0; a < things.length; a++) { var al = layerOf(things[a]); list.push({ name: (al && al.name) ? al.name : 'thing ' + (a + 1), layer: al }); } }
    else if (things) { for (var tn in things) { if (things.hasOwnProperty(tn)) { list.push({ name: tn, layer: layerOf(things[tn]) }); } } }
    for (var n = 0; n < list.length; n++) {
      var L = list[n].layer;
      if (!(L instanceof AVLayer) || L.containingComp.id !== comp.id) { throw new Error(who + ': "' + list[n].name + '" is not a layer of ' + comp.name); }
    }
    return list;
  },
  // the part of a layer's source it shows at t: its source rect, cut to the bounds of its 'grow' or 'rise' mask
  // (placeGrow's) when it has one; { rect: [x0, y0, x1, y1], share } (share: of the whole source rect, 0 to 1)
  shown: function (L, t) {
    var r = L.sourceRectAtTime(t, false); var x0 = r.left; var y0 = r.top; var x1 = r.left + r.width; var y1 = r.top + r.height;
    var all = Math.max(1e-6, (x1 - x0) * (y1 - y0));
    var masks = L.property('ADBE Mask Parade'); var m = null;
    try { m = masks.property('grow') || masks.property('rise'); } catch (e) { m = null; }
    if (m) {
      var vs = m.property('ADBE Mask Shape').valueAtTime(t, false).vertices;
      var mx0 = Infinity; var my0 = Infinity; var mx1 = -Infinity; var my1 = -Infinity;
      for (var i = 0; i < vs.length; i++) { mx0 = Math.min(mx0, vs[i][0]); my0 = Math.min(my0, vs[i][1]); mx1 = Math.max(mx1, vs[i][0]); my1 = Math.max(my1, vs[i][1]); }
      x0 = Math.max(x0, mx0); y0 = Math.max(y0, my0); x1 = Math.min(x1, mx1); y1 = Math.min(y1, my1);
      if (!(x1 > x0)) { x1 = x0; }
      if (!(y1 > y0)) { y1 = y0; }   // nothing shows yet: an empty box at the row it comes from
    }
    return { rect: [x0, y0, x1, y1], share: Math.max(0, (x1 - x0) * (y1 - y0)) / all };
  },
  // where the point p [x, y, z] lands through a two-node camera at eye looking at look (no roll), zoom and a W x H
  // frame: [x, y, depth along the view]; depth 0 or less is at or behind the lens
  project: function (eye, look, zoom, W, H, p) {
    var f = [look[0] - eye[0], look[1] - eye[1], look[2] - eye[2]]; var fl = Math.sqrt(f[0] * f[0] + f[1] * f[1] + f[2] * f[2]) || 1;
    f = [f[0] / fl, f[1] / fl, f[2] / fl];
    var r = [f[2], 0, -f[0]]; var rl = Math.sqrt(r[0] * r[0] + r[2] * r[2]) || 1; r = [r[0] / rl, 0, r[2] / rl];   // down x view: level, to the right
    var d = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];                  // view x right: down the frame
    var v = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]];
    var z = v[0] * f[0] + v[1] * f[1] + v[2] * f[2];
    if (!(z > 1e-6)) { return [NaN, NaN, z]; }
    return [W / 2 + zoom * (v[0] * r[0] + v[1] * r[1] + v[2] * r[2]) / z, H / 2 + zoom * (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / z, z];
  }
};
// Where things land on screen from each station, with no flight and no render. A camera of its own (two-node, at the
// station's eye, its point of interest the look, the zoom placeFlight gives) goes on top of the stack for the reading, so
// it is the one the comp looks through; one null per thing, parented to it, reads the four corners of what it shows at
// t on screen (toComp) and in the comp's space (toWorld). Everything it adds is removed in the end, also when it throws.
PCS.placeFraming = function (pl, stations, things, o) {
  o = o || {}; var comp = pl.comp; var W = comp.width; var H = comp.height; var k = W / 1080;
  var t = (o.t === undefined || o.t === null) ? 0 : o.t; var zoom = (o.zoom === undefined || o.zoom === null) ? 1400 * k : o.zoom;
  var row = o.row || null;
  if (row && (!(row instanceof Array) || row.length !== 2 || !(row[1] > row[0]))) { throw new Error('placeFraming: row is [y0, y1], y1 below y0, in comp px'); }
  var ids = [];
  for (var id in stations) {
    if (!stations.hasOwnProperty(id)) { continue; }
    var st = stations[id];
    if (!st || !(st.eye instanceof Array) || !(st.look instanceof Array) || st.eye.length !== 3 || st.look.length !== 3) { throw new Error('placeFraming: station "' + id + '" has no eye and look [x, y, z]'); }
    ids.push(id);
  }
  var list = PCS.placeView.list(things, comp, 'placeFraming');
  var made = []; var out = {};
  try {
    var readers = [];
    for (var n = 0; n < list.length; n++) {
      var L = list[n].layer;
      // what it shows at t: a grow or rise in progress shows only its shown rows
      var sh = PCS.placeView.shown(L, t); var r = { left: sh.rect[0], top: sh.rect[1], width: sh.rect[2] - sh.rect[0], height: sh.rect[3] - sh.rect[1] };
      var corners = [[r.left, r.top], [r.left + r.width, r.top], [r.left + r.width, r.top + r.height], [r.left, r.top + r.height]];
      var N = comp.layers.addNull(); made.push(N); N.threeDLayer = true; N.parent = L; PCS.zero(N);
      // parenting by script keeps the null where it was by scaling it against its parent's scale: undo that, so the
      // null's space is the thing's own and a corner in the thing's pixels is a corner in the null's
      PCS.TG(N).property('ADBE Anchor Point').setValue([0, 0, 0]); PCS.TG(N).property('ADBE Position').setValue([0, 0, 0]); PCS.TG(N).property('ADBE Scale').setValue([100, 100, 100]);
      var fx = N.property('ADBE Effect Parade'); var sc = []; var wd = [];
      for (var q = 0; q < 4; q++) {
        var P2 = fx.addProperty('ADBE Point Control'); P2.property(1).expression = 'var p = toComp([' + corners[q][0] + ', ' + corners[q][1] + ', 0]); [p[0], p[1]];';
        var P3 = fx.addProperty('ADBE Point3D Control'); P3.property(1).expression = 'toWorld([' + corners[q][0] + ', ' + corners[q][1] + ', 0])';
      }
      readers.push({ name: list[n].name, fx: N.property('ADBE Effect Parade'), shown: sh.share });
    }
    var cam = comp.layers.addCamera('P framing camera', [W / 2, H / 2]); made.push(cam);
    cam.autoOrient = AutoOrientType.CAMERA_OR_POINT_OF_INTEREST; cam.inPoint = 0; cam.outPoint = comp.duration;
    cam.property('ADBE Camera Options Group').property('ADBE Camera Zoom').setValue(zoom);
    var r2 = function (v) { return Math.round(v * 100) / 100; };
    for (var s = 0; s < ids.length; s++) {
      var sta = stations[ids[s]]; var e = sta.eye; var lk = sta.look;
      PCS.TG(cam).property('ADBE Position').setValue(e); PCS.TG(cam).property('ADBE Anchor Point').setValue(lk);
      var vl = Math.sqrt(Math.pow(lk[0] - e[0], 2) + Math.pow(lk[1] - e[1], 2) + Math.pow(lk[2] - e[2], 2)) || 1;
      var dir = [(lk[0] - e[0]) / vl, (lk[1] - e[1]) / vl, (lk[2] - e[2]) / vl];
      var seen = {};
      for (var m = 0; m < readers.length; m++) {
        var x0 = Infinity; var y0 = Infinity; var x1 = -Infinity; var y1 = -Infinity; var behind = false;
        for (var c = 0; c < 4; c++) {
          var p = readers[m].fx.property(2 * c + 1).property(1).valueAtTime(t, false);
          var w = readers[m].fx.property(2 * c + 2).property(1).valueAtTime(t, false);
          if ((w[0] - e[0]) * dir[0] + (w[1] - e[1]) * dir[1] + (w[2] - e[2]) * dir[2] <= 1) { behind = true; }
          x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
        }
        var area = Math.max(1e-6, (x1 - x0) * (y1 - y0));
        var ix = Math.max(0, Math.min(x1, W) - Math.max(x0, 0)); var iy = Math.max(0, Math.min(y1, H) - Math.max(y0, 0));
        var entry = { box: [Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1)], onScreen: behind || !(readers[m].shown > 0) ? 0 : r2(Math.min(1, ix * iy / area)), behind: behind, shown: r2(readers[m].shown) };
        if (row) {
          var bx = Math.max(0, Math.min(x1, W) - Math.max(x0, 0)) / W; var by = Math.max(0, Math.min(y1, row[1]) - Math.max(y0, row[0])) / (row[1] - row[0]);
          entry.underRow = behind ? 0 : r2(bx * by);
        }
        seen[readers[m].name] = entry;
      }
      out[ids[s]] = seen;
    }
  } finally {
    for (var d = made.length - 1; d >= 0; d--) {
      try { var src = made[d].source; made[d].remove(); if (src && src.usedIn.length === 0) { src.remove(); } } catch (err) {}
    }
  }
  return out;
};
