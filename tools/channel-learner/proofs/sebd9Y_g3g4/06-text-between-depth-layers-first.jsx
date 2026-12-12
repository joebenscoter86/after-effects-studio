// Technique 06: a headline stands between layers in a 3D camera scene: in front of the star backdrop and planet's
// horizon, just behind the cut-out subject, so the subject's helmet covers part of the word. Depth (Z), not stack order, decides.
//
// VERIFY:
// - font "Arial-Black" (PostScript name) exists; the recipe's face is an SF-like Black weight. Pass args.font to override.
// - layer.duplicate() returns the new layer; its Opacity keys are removed with removeKey(1) in a loop.
// - Setting layer.parent on a camera keeps its local values (null sits at 0,0,0 so it should not matter).
// - KeyframeEase on a 3D Position (spatial) property takes an array of ONE ease for setTemporalEaseAtKey.
// - cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom") match name for Zoom.
// - Shape layer groups: "ADBE Vector Shape - Rect" / "ADBE Vector Rect Size" / "ADBE Vector Rect Roundness".
// - Set of 3D transform: threeDLayer true before setting 3-value Position/Anchor/Scale.
$.evalFile(args.prelude);

var W = 1080, H = 1920, ZOOM = 1500; // ASSUMED: zoom 1500 (recipe: unknown); tutorial comp was 1920x1080, we use 9:16
var c = P.freshComp("06 text between depth layers", W, H, 24, 5, [0, 0, 0]);
function proj(z) { return ZOOM / (ZOOM + z); } // projected scale of a layer at depth z, camera at -ZOOM

// small helper (candidate for the prelude): a filled group on a shape layer, returns the group contents
function addFillGroup(layer, name, color) {
  var g = layer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
  g.name = name;
  var cont = g.property("ADBE Vectors Group");
  return { group: g, contents: cont, color: color };
}
function finishFill(layer, gi, color) {
  var g = layer.property("ADBE Root Vectors Group").property(gi);
  var f = g.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
  g.property("ADBE Vectors Group").property(f.propertyIndex).property("ADBE Vector Fill Color").setValue(color);
}
function flat(layer, pos) { // shape layers: anchor 0,0 so contents are in comp-sized layer coordinates
  layer.threeDLayer = true;
  P.tf(layer, "ADBE Anchor Point").setValue([0, 0, 0]);
  P.tf(layer, "ADBE Position").setValue(pos);
}

// ---- backdrop: stars at Z 6000 (stand-in for the star field) ----
var stars = c.layers.addShape();
stars.name = "stars backdrop";
flat(stars, [0, 0, 6000]);
var sg = stars.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
var seed = 7, i, x, y, s, e;
for (i = 0; i < 90; i++) {
  seed = (seed * 1103515245 + 12345) % 2147483648; x = -2300 + (seed % 5700);
  seed = (seed * 1103515245 + 12345) % 2147483648; y = -3900 + (seed % 9700);
  seed = (seed * 1103515245 + 12345) % 2147483648; s = 8 + (seed % 14);
  e = stars.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Ellipse");
  e.property("ADBE Vector Ellipse Size").setValue([s, s]);
  e.property("ADBE Vector Ellipse Position").setValue([x, y]);
}
finishFill(stars, 1, [1, 1, 1]);

// ---- first headline (for the earlier shot), with opacity keys; the duplicate inherits them ----
var TEXTZ = 2592.8;     // recipe: final Z
var WORDFRAC = 0.56;    // recipe: word is about 56 % of the picture width
var TEXTY = 480;        // recipe: word's vertical middle about 25 % from top (screen y of 1920)
var textLayerY = H / 2 + (TEXTY - H / 2) / proj(TEXTZ); // layer Y that projects to TEXTY
var font = args.font || "Arial-Black"; // ASSUMED
var h1 = P.text(c, "DAYBREAK", { size: 135.1, font: font, tracking: -10, name: "headline" });
h1.threeDLayer = true;
var op = P.tf(h1, "ADBE Opacity");
op.setValueAtTime(0, 0);
op.setValueAtTime(0.5, 100);

// ---- step 2: duplicate the headline ----
var h2 = h1.duplicate();
h2.name = "headline 2";
h1.outPoint = 1.625; // the first headline belongs to the earlier shot (ASSUMED out point)

// step 6: delete the inherited opacity keys, leave 100 %
var op2 = P.tf(h2, "ADBE Opacity");
while (op2.numKeys > 0) op2.removeKey(1);
op2.setValue(100);

// step 7: retype to the new eight-letter word
var tp = h2.property("ADBE Text Properties").property("ADBE Text Document");
var d = tp.value;
d.text = "EXPLORER";
tp.setValue(d);

// step 4: recentre the anchor on the word (recipe's 86.2,-46.7 belongs to its own text box; ours is centred by measurement)
var r = h2.sourceRectAtTime(2, false);
P.tf(h2, "ADBE Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2, 0]);
// steps 5-13 end state: Z 2592.8, scaled so the word is 56 % of the width, high in the frame
var sc = 100 * (W * WORDFRAC) / (r.width * proj(TEXTZ));
P.tf(h2, "ADBE Position").setValue([W / 2, textLayerY, TEXTZ]);
P.tf(h2, "ADBE Scale").setValue([sc, sc, sc]);
// step 3: in-point about 1;15 (24 fps: 1 s + 15 frames)
h2.outPoint = c.duration;
h2.inPoint = 1 + 15 / 24;

// first headline: same placement, a touch nearer (recipe's earlier Z 2453)
var r1 = h1.sourceRectAtTime(0, false);
P.tf(h1, "ADBE Anchor Point").setValue([r1.left + r1.width / 2, r1.top + r1.height / 2, 0]);
var sc1 = 100 * (W * WORDFRAC) / (r1.width * proj(2453));
P.tf(h1, "ADBE Position").setValue([W / 2, H / 2 + (TEXTY - H / 2) / proj(2453), 2453]);
P.tf(h1, "ADBE Scale").setValue([sc1, sc1, sc1]);

// ---- planet at Z 2523.9: big blue disc, crest about 70 % down (recipe), lowered per step 12 ----
var PZ = 2523.9, R = 3000;
var crestScreen = 0.70 * H;
var planetY = H / 2 + (crestScreen - H / 2) / proj(PZ) + R; // crest layer y = planetY - R
var pl = c.layers.addShape();
pl.name = "planet";
flat(pl, [W / 2, planetY, PZ]);
var pg = pl.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
var pe = pl.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Ellipse");
pe.property("ADBE Vector Ellipse Size").setValue([R * 2, R * 2]);
finishFill(pl, 1, [0.08, 0.2, 0.45]);
// limb: a pale blue stroke on the same group
var pc = pl.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group");
var ps = pc.addProperty("ADBE Vector Graphic - Stroke");
var psi = ps.propertyIndex;
pl.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property(psi).property("ADBE Vector Stroke Color").setValue([0.4, 0.7, 1]);
pl.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property(psi).property("ADBE Vector Stroke Width").setValue(60);

// ---- subject: stand-in astronaut (helmet + body) at Z 1800, in front of the text ----
var SZ = 1800, fs = proj(SZ);
var helmetScreen = [390, 570, 90]; // screen x, y, radius: helmet top at y 480 = the middle of the letters, over letters 2-3
function lx(sx) { return W / 2 + (sx - W / 2) / fs; }
function ly(sy) { return H / 2 + (sy - H / 2) / fs; }
var sub = c.layers.addShape();
sub.name = "subject";
flat(sub, [0, 0, SZ]);
var root = sub.property("ADBE Root Vectors Group");
// body group first (behind helmet)
root.addProperty("ADBE Vector Group");
var bc = root.property(1).property("ADBE Vectors Group");
var br = bc.addProperty("ADBE Vector Shape - Rect");
br.property("ADBE Vector Rect Size").setValue([420, 900]);
br.property("ADBE Vector Rect Position").setValue([lx(450), ly(870)]);
bc.property(br.propertyIndex).property("ADBE Vector Rect Roundness").setValue(160);
finishFill(sub, 1, [0.85, 0.87, 0.9]);
// helmet group
root.addProperty("ADBE Vector Group");
var hc = root.property(2).property("ADBE Vectors Group");
var he = hc.addProperty("ADBE Vector Shape - Ellipse");
he.property("ADBE Vector Ellipse Size").setValue([helmetScreen[2] * 2 / fs, helmetScreen[2] * 2 / fs]);
he.property("ADBE Vector Ellipse Position").setValue([lx(helmetScreen[0]), ly(helmetScreen[1])]);
finishFill(sub, 2, [0.95, 0.95, 0.97]);
// visor group
root.addProperty("ADBE Vector Group");
var vc = root.property(3).property("ADBE Vectors Group");
var ve = vc.addProperty("ADBE Vector Shape - Ellipse");
ve.property("ADBE Vector Ellipse Size").setValue([helmetScreen[2] * 1.3 / fs, helmetScreen[2] * 1.1 / fs]);
ve.property("ADBE Vector Ellipse Position").setValue([lx(helmetScreen[0] + 10), ly(helmetScreen[1] + 10)]);
finishFill(sub, 3, [0.1, 0.12, 0.2]);
P.tf(sub, "ADBE Rotate Z").setValue(-10); // ASSUMED: slight tilt about the layer origin (VERIFY match name "ADBE Rotate Z" on a 3D layer)

// ---- camera on a control layer ----
var nul = c.layers.addNull();
nul.name = "camera control";
nul.threeDLayer = true;
P.tf(nul, "ADBE Position").setValue([0, 0, 0]);
var cam = c.layers.addCamera("Camera 1", [W / 2, H / 2]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
P.tf(cam, "ADBE Position").setValue([W / 2, H / 2, -ZOOM]);
P.tf(cam, "ADBE Point of Interest").setValue([W / 2, H / 2, 0]);
cam.parent = nul;
// step 15: control layer Position keys at about 0.64 s and 3.17 s (the played state); values ASSUMED
var np = P.tf(nul, "ADBE Position");
np.setValueAtTime(0.64, [0, 0, 0]);
np.setValueAtTime(3.17, [0, -90, 450]);
var ez = [new KeyframeEase(0, 60)];
np.setTemporalEaseAtKey(1, ez, ez);
np.setTemporalEaseAtKey(2, ez, ez);
nul.enabled = true;
nul.moveToBeginning();
cam.moveToBeginning();

return { comp: c.name, id: c.id, layers: c.numLayers, textScale: sc };
