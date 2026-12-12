// Technique 3: subject flies toward the camera (Z keys with a front-loaded ease) + one-node camera pushed by a parent null.
// VERIFY: setTemporalEaseAtKey on a 3D Position (spatial) property takes an array of ONE KeyframeEase each for in and out.
// VERIFY: KeyframeEase influence floor: 0.1 is accepted (recipe shows 0.01 % in the panel; AE floors at 0.1).
// VERIFY: "Gradient Ramp" and "Gaussian Blur" are accepted by canAddProperty/addProperty by display name (P.effect passes the name through).
// VERIFY: ramp property display names "Start of Ramp", "Start Color", "End of Ramp", "End Color"; blur "Blurriness".
// VERIFY: camera.property("ADBE Camera Options Group").property("ADBE Camera Zoom") is the Zoom.
// VERIFY: setting camera.parent = null-layer keeps the camera's own Position values (no jump compensation); position is set after parenting anyway.
// VERIFY: null created by addNull is 3D-able; its Anchor Point is set to [0,0,0] so camera Position [0,0,-zoom] is relative to the null's Position.
// VERIFY: ellipse position match name "ADBE Vector Ellipse Position"; rect "ADBE Vector Shape - Rect", "ADBE Vector Rect Size/Position/Roundness".
// VERIFY: font name args.font || "Arial-BoldMT" exists.
$.evalFile(args.prelude);

var k = 1080 / 1920;            // ASSUMED: the tutorial's 1920x1080 scene is scaled by its width into the 1080-wide tall frame; every length below is x k
var zoom = 2666.7 * k;          // ASSUMED: tutorial lens unknown; AE default 50 mm on a 1920 comp = 2666.7, scaled by k (lesson 70)
var cx = 540, cy = 960;         // picture centre (null rest X, Y)
var c = P.freshComp("03 fly toward camera", 1080, 1920, 24, 5, [0.5, 0.7, 0.95]);

// screen (end of the push, camera at Z 0) -> world X/Y for a layer at depth z
function world(sx, sy, z) {
  var sc = zoom / (zoom + z);
  return [cx + (sx - cx) / sc, cy + (sy - cy) / sc];
}
function set3(l, pos, scale) {
  l.threeDLayer = true;
  P.tf(l, "ADBE Position").setValue(pos);
  if (scale) P.tf(l, "ADBE Scale").setValue(scale);
}
function ellipseAt(sh, size, pos) {
  var e = P.ellipse(sh, size);
  e.property("ADBE Vector Ellipse Position").setValue(pos);
}
function fillOf(sh, color) {
  var cc = P.contents(sh);
  var f = cc.addProperty("ADBE Vector Graphic - Fill");
  var idx = f.propertyIndex;
  P.contents(sh).property(idx).property("ADBE Vector Fill Color").setValue(color);
  return idx;
}
function cloud(name, sx, sy, z, w) {
  var sh = P.shape(c, name);
  ellipseAt(sh, [w, w * 0.42], [0, 0]);
  ellipseAt(sh, [w * 0.6, w * 0.4], [-w * 0.3, -w * 0.08]);
  ellipseAt(sh, [w * 0.55, w * 0.38], [w * 0.28, -w * 0.1]);
  fillOf(sh, [1, 1, 1]);
  var l = sh.layer;
  var b = P.effect(l, "Gaussian Blur");
  b.property("Blurriness").setValue(w * 0.06);
  var p = world(sx, sy, z);
  set3(l, [p[0], p[1], z]);
  P.tf(l, "ADBE Opacity").setValue(90);
  return l;
}

// Sky (far), gradient from effects
var sky = P.solid(c, "sky", [0.5, 0.7, 0.95], 1080, 1920);
var ramp = P.effect(sky, "Gradient Ramp");
ramp.property("Start of Ramp").setValue([540, 0]);
ramp.property("Start Color").setValue([0.22, 0.5, 0.92]);
ramp.property("End of Ramp").setValue([540, 1920]);
ramp.property("End Color").setValue([0.82, 0.93, 1]);
set3(sky, [cx, cy, 3000], [400, 400, 400]);

// Three stacked cloud layers behind the word, one in front near the bottom corner
cloud("clouds far", 110, 230, 2300, 1000 * k * 1.3);
cloud("clouds mid", 960, 1700, 1900, 1100 * k * 1.3);
cloud("clouds mid left", 90, 1560, 1700, 900 * k * 1.3);
cloud("clouds near", 1000, 1860, 600, 700 * k * 1.3);

// The big white word: ~71 % of picture width and caps ~16.7 % of short side at the end of the push.
// Depth chosen so the camera push grows it ~1.2x: (zoom+push+zw)/(zoom+zw)=1.2
var push = 1020 * k;
var zw = (1.2 * zoom - zoom - push) / (1 - 1.2); // solves for zw
var wsc = zoom / (zoom + zw);
var word = P.text(c, "ARRIVE", { size: 270, font: args.font || "Arial-BoldMT", color: [1, 1, 1], name: "word" });
var r = word.sourceRectAtTime(0, false);
var wantW = 0.71 * 1080 / wsc;                 // layer width needed so it spans 71 % of the frame width at the end
var sPct = 100 * wantW / r.width;
var wy = cy + ((cy - 0.0) * 0 + (656 + 0.44 * 608 - cy)) / wsc; // vertical centre 44 % of the 608-px scene band (band top 656)
set3(word, [cx, wy, zw], [sPct, sPct, sPct]);

// Subject stand-in: pale figure, outstretched arm, feet at layer origin; anchor = feet.
var sh = P.shape(c, "subject");
var rb = P.contents(sh).addProperty("ADBE Vector Shape - Rect");
rb.property("ADBE Vector Rect Size").setValue([130, 300]);
rb.property("ADBE Vector Rect Position").setValue([0, -150]);
rb.property("ADBE Vector Rect Roundness").setValue(45);
ellipseAt(sh, [92, 92], [0, -345]);
var arm = P.contents(sh).addProperty("ADBE Vector Shape - Rect");
arm.property("ADBE Vector Rect Size").setValue([150, 34]);
arm.property("ADBE Vector Rect Position").setValue([105, -250]);
arm.property("ADBE Vector Rect Roundness").setValue(17);
fillOf(sh, [0.93, 0.93, 0.97]);
P.stroke(sh, [0.45, 0.5, 0.62, 1], 6, 2);
var subj = sh.layer;
var sub = 444 / 392 * 100;  // height 444 px at 1:1 (73 % of the 608-px short side of the scaled scene)
var feetY = 656 + 0.96 * 608;
set3(subj, [cx, feetY, 0], [sub, sub, sub]);
var zs0 = 880 * k;
var sp = P.tf(subj, "ADBE Position");
sp.setValueAtTime(0, [cx, feetY, zs0]);
sp.setValueAtTime(59 / 24, [cx, feetY, 0]); // ASSUMED: the shortened end key, about 2.4-2.5 s (step 9)
sp.setInterpolationTypeAtKey(1, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
sp.setInterpolationTypeAtKey(2, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
// left key: steep start ~450 px/s (x k), influence 16; right key: speed 0, influence 17
sp.setTemporalEaseAtKey(1, [new KeyframeEase(0, 16)], [new KeyframeEase(450 * k, 16)]);
sp.setTemporalEaseAtKey(2, [new KeyframeEase(0, 17)], [new KeyframeEase(0, 17)]);

// Camera null (3D, 0 % opacity), camera parented to it, one-node camera
var nul = c.layers.addNull();
nul.name = "camera null";
nul.threeDLayer = true;
P.tf(nul, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(nul, "ADBE Opacity").setValue(0);
var np = P.tf(nul, "ADBE Position");
np.setValueAtTime(0, [cx, cy, -1020 * k]);
np.setValueAtTime(3, [cx, cy, 0]);
np.setInterpolationTypeAtKey(1, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
np.setInterpolationTypeAtKey(2, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
// sharp peak at the left key: speed 0, influence floor (0.1; the panel shows 0.01 %).
// ASSUMED: right key in-influence 100 (recipe says "about half the segment", which gives only ~70 % at 1.43 s;
// 100 gives ~88 % at 1.43 s and ~73 % at 0.87 s, matching the recipe's measured -118.3 and -262.2 of -1020).
np.setTemporalEaseAtKey(1, [new KeyframeEase(0, 100)], [new KeyframeEase(0, 0.1)]);
np.setTemporalEaseAtKey(2, [new KeyframeEase(0, 100)], [new KeyframeEase(0, 100)]);

var cam = c.layers.addCamera("camera", [cx, cy]);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(zoom);
cam.parent = nul;
P.tf(cam, "ADBE Position").setValue([0, 0, -zoom]); // relative to the null (anchor 0,0,0), so world = null Position + this
// Keep the null above the scene in the stack is not needed; layer order does not matter for 3D.

return { comp: c.name, id: c.id, layers: c.numLayers, wordZ: zw, wordScalePct: sPct };
