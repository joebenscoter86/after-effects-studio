// Technique 04: chained camera moves. camera -> control null 1 -> control null 2; the two moves overlap,
// and a star-field backdrop is switched in at the speed peak of null 2's move (hard cut, no fade).
// VERIFY: cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT makes the Two-Node camera behave as one node (no Point of Interest aim) so the rise does not tilt it
// VERIFY: layers.addCamera(name, [x,y]) then "ADBE Camera Options Group" > "ADBE Camera Zoom" settable in comp pixels
// VERIFY: setTemporalEaseAtKey on Position (spatial) takes an array of ONE KeyframeEase; the helper below uses 1 when prop.isSpatial
// VERIFY: KeyframeEase(speed, influence) speed unit on Position is pixels per second along the path
// VERIFY: setting layer.parent does not change the child's property values (no jump compensation), so values are set after parenting
// VERIFY: a child shape layer (stars) parented to the backdrop solid uses the parent's layer space (0..width, 0..height) and inherits its 372 % scale
// VERIFY: layer.inPoint can be set after creation on a layer whose startTime is 0 (stars and backdrop appear at 1.533 s)
// VERIFY: font "Arial-BoldMT" exists (falls back silently if not)
// VERIFY: null.threeDLayer = true then Anchor Point setValue([0,0,0]) takes three values
// VERIFY: 3D layers with no light render flat-lit (no light layer is added)
$.evalFile(args.prelude);

// ASSUMED: 9:16, 24 fps, 5 s. The recipe's comp is 1920x1080 at 29.97 fps; its frame times are read here as seconds
// (0;11 -> 0.367 s, 3;18 -> 3.6 s, 1;16 -> 1.533 s, 3;00 -> 3 s).
var c = P.freshComp("04 chained camera moves", 1080, 1920, 24, 5, [0, 0, 0]);

// All tutorial lengths (positions about the centre, Z, sizes) are scaled by K = 1080/1920 so the framing and the
// camera's angles stay those of the 16:9 original; the tall frame shows more above and below.
var K = 1080 / 1920;
var CX = 540, CY = 960;
// ASSUMED: lens not shown. Zoom 1866.7 (35 mm on a 1920 frame) x K.
var ZC = 1866.7 * K;
function wx(x) { return CX + (x - 960) * K; }
function wy(y) { return CY + (y - 540) * K; }
function wz(z) { return z * K; }

// Helpers (candidates for the prelude)
function addFill(sh, color) {
  var g = P.contents(sh);
  var f = g.addProperty("ADBE Vector Graphic - Fill");
  P.contents(sh).property(f.propertyIndex).property("ADBE Vector Fill Color").setValue(color);
}
function addRect(sh, size, pos) {
  var r = P.contents(sh).addProperty("ADBE Vector Shape - Rect");
  var i = r.propertyIndex;
  P.contents(sh).property(i).property("ADBE Vector Rect Size").setValue(size);
  P.contents(sh).property(i).property("ADBE Vector Rect Position").setValue(pos);
}
function addEllipse(sh, size, pos) {
  var e = P.contents(sh).addProperty("ADBE Vector Shape - Ellipse");
  var i = e.propertyIndex;
  P.contents(sh).property(i).property("ADBE Vector Ellipse Size").setValue(size);
  P.contents(sh).property(i).property("ADBE Vector Ellipse Position").setValue(pos);
}
// Put a layer where it appears at on-screen offset (sx, sy) from the frame centre at the camera's start pose,
// at depth z, and return the world size that gives an on-screen size.
function dist(z) { return z + ZC; }
function worldSize(onscreen, z) { return onscreen * dist(z) / ZC; }
function place(layer, sx, sy, z, scalePct) {
  var d = dist(z) / ZC;
  P.tf(layer, "ADBE Position").setValue([CX + sx * d, CY + sy * d, z]);
  P.tf(layer, "ADBE Scale").setValue([scalePct, scalePct, scalePct]);
}
function ease(prop, keyIdx, inSpeed, inInf, outSpeed, outInf) {
  var n = prop.isSpatial ? 1 : 3;
  var ei = [], eo = [], i;
  for (i = 0; i < n; i++) {
    ei.push(new KeyframeEase(inSpeed, inInf));
    eo.push(new KeyframeEase(outSpeed, outInf));
  }
  prop.setTemporalEaseAtKey(keyIdx, ei, eo);
}

// ---- Sky: gradient solid, farthest. ASSUMED depth 2600 (the sky's Z is not shown).
var SKYZ = 2600;
var sky = P.solid(c, "sky", [0.5, 0.8, 0.9], 6000, 9000);
sky.threeDLayer = true;
var ramp = P.effect(sky, "Gradient Ramp");
ramp.property("Start of Ramp").setValue([3000, 0]);
ramp.property("End of Ramp").setValue([3000, 9000]);
ramp.property("Start Color").setValue([0.75, 0.93, 0.97]);
ramp.property("End Color").setValue([0.2, 0.62, 0.82]);
P.tf(sky, "ADBE Position").setValue([CX, CY - 500, SKYZ]);

// ---- Three cloud banks (white ellipses), depths ASSUMED: big top-left 1100, lower-left 900, lower-right 100 (the one the camera passes).
function cloudBank(name, onW, sx, sy, z) {
  var cl = P.shape(c, name);
  addEllipse(cl, [260, 150], [-70, 20]);
  addEllipse(cl, [200, 130], [70, 30]);
  addEllipse(cl, [170, 110], [-130, 50]);
  addEllipse(cl, [190, 100], [20, -40]);
  addFill(cl, [1, 1, 1]);
  cl.layer.threeDLayer = true;
  place(cl.layer, sx, sy, z, worldSize(onW, z) / 400 * 100);
  return cl.layer;
}
cloudBank("cloud top-left", 432, -230, -560, 1100);
cloudBank("cloud lower-left", 300, -260, 500, 900);
cloudBank("cloud lower-right", 378, 250, 560, 100);

// ---- The big word, about 58 % of the width, centred about 45 % down.
var WORDZ = 700;
var word = P.text(c, "RISE", { size: 300, font: args.font || "Arial-BoldMT", color: [1, 1, 1], name: "word" });
word.threeDLayer = true;
var wr = word.sourceRectAtTime(0, false);
var wantW = worldSize(0.58 * 1080, WORDZ);
var wScale = wantW / wr.width * 100;
place(word, 0, -96, WORDZ, wScale);
// P.text set the anchor at the text middle and Position to the comp centre; place() reset Position and Scale.
var capOnScreen = wr.height * wScale / 100 * ZC / dist(WORDZ);

// ---- Figure, in front of the word, about 2.9 x the word's capital height, hand up-left.
var FIGZ = 400;
var fig = P.shape(c, "figure");
addEllipse(fig, [120, 120], [0, -240]);
addRect(fig, [150, 260], [0, -30]);
addRect(fig, [55, 230], [-40, 215]);
addRect(fig, [55, 230], [40, 215]);
P.path(fig, [[-75, -140], [-45, -105], [-160, -320], [-195, -295]], null, null, true);
addFill(fig, [0.95, 0.95, 0.97]);
fig.layer.threeDLayer = true;
place(fig.layer, 0, 110, FIGZ, worldSize(2.9 * capOnScreen, FIGZ) / 630 * 100);

// ---- Backdrop (step 7-8): star-field image 2752 x 1536 (scaled by K), anchor at its centre, Scale 372 %,
// Position 960, -812, 3723.4, in-point 1;16. Layer 1 of the stack; depth (not stack order) puts the word, figure and
// cloud in front of it and the sky behind it.
var BDW = 2752 * K, BDH = 1536 * K;
var bd = P.solid(c, "backdrop stars", [0, 0, 0], BDW, BDH);
bd.threeDLayer = true;
P.tf(bd, "ADBE Anchor Point").setValue([BDW / 2, BDH / 2, 0]);
P.tf(bd, "ADBE Position").setValue([wx(960), wy(-812), wz(3723.4)]);
P.tf(bd, "ADBE Scale").setValue([372, 372, 372]);

// Stars: a shape layer parented to the backdrop (flat white dots, no shading)
var st = P.shape(c, "stars");
var seed = 7, n, rx, ry, rs;
function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
for (n = 0; n < 160; n++) {
  rx = (rnd() - 0.5) * BDW;
  ry = (rnd() - 0.5) * BDH;
  rs = 2 + rnd() * 5;
  addEllipse(st, [rs, rs], [rx, ry]);
}
addFill(st, [0.85, 0.92, 1]);
st.layer.threeDLayer = true;
st.layer.parent = bd;
P.tf(st.layer, "ADBE Position").setValue([BDW / 2, BDH / 2, 0]);

var CUT = 1.533;
bd.inPoint = CUT;
st.layer.inPoint = CUT;
bd.moveToBeginning();
st.layer.moveToBeginning();

// ---- Camera and the two controls (technique 01's chain, plus null 2 above)
var cam = c.layers.addCamera("camera", [CX, CY]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZC);
cam.property("ADBE Camera Options Group").property("ADBE Camera Depth of Field").setValue(0);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;

var n1 = c.layers.addNull();
n1.name = "control null 1";
var n2 = c.layers.addNull();
n2.name = "control null 2";
n1.threeDLayer = true;
n2.threeDLayer = true;
P.tf(n2, "ADBE Opacity").setValue(0);
P.tf(n1, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(n2, "ADBE Anchor Point").setValue([0, 0, 0]);

n2.moveToEnd();
n1.moveToEnd();
cam.moveToEnd();

// Chain: camera -> null 1 -> null 2
cam.parent = n1;
n1.parent = n2;

// Camera's own Position in null 1's space: world start is (centre, -ZC); null 2 holds (centre, -950 K), null 1 holds 0.
P.tf(cam, "ADBE Position").setValue([0, 0, -ZC + wz(950)]);

// Null 1: push, keys 0 and 3 s, reading 0,0,0 and 0,0,950 under null 2 (the re-valuing is an unrecorded step in the recipe).
var p1 = P.tf(n1, "ADBE Position");
p1.setValueAtTime(0, [0, 0, 0]);
p1.setValueAtTime(3, [0, 0, wz(950)]);
ease(P.tf(n1, "ADBE Position"), 1, 0, 33.33, 0, 33.33);
ease(P.tf(n1, "ADBE Position"), 2, 0, 33.33, 0, 33.33);

// Null 2: the lift. Key 1 at 0.367 s holds the start value, key 2 at 3.6 s goes up and forward.
var T1 = 0.367, T2 = 3.6;
var p2 = P.tf(n2, "ADBE Position");
p2.setValueAtTime(T1, [wx(960), wy(540), wz(-950)]);
p2.setValueAtTime(T2, [wx(960), wy(-886), wz(262)]);
// Overlap: null 2 starts (0.367 s) before null 1 ends (3 s).
// Speed graph with a sharp peak just after the first key and a long decay to the second.
// ASSUMED: the recipe gives no speed or influence numbers. Path length about 1053 px over 3.23 s (average about 326 px/s);
// first key leaves at 900 px/s with 70 % influence, second key arrives at 0 with 60 % influence. Tune on a preview.
ease(P.tf(n2, "ADBE Position"), 1, 0, 33.33, 900, 70);
ease(P.tf(n2, "ADBE Position"), 2, 0, 60, 0, 33.33);

return { comp: c.name, id: c.id, layers: c.numLayers, zoom: ZC, cameraParent: cam.parent.name, null1Parent: n1.parent.name };
