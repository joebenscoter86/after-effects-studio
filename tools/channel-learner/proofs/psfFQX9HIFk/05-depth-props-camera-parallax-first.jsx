// Technique 5: extra 3D props at different depths, then a camera rig slid sideways with a pingpong loop.
// VERIFY: "ADBE Ramp" effect with controls found by display names "Start of Ramp", "Start Color", "End of Ramp", "End Color"
// VERIFY: "CC Bend It" effect (display name) and its "Bend" control name
// VERIFY: camera Zoom match name "ADBE Camera Zoom" under "ADBE Camera Options Group"
// VERIFY: camera.parent = rig keeps the camera's local Position (I set Position [0,0,-1500] after parenting, relative to the rig whose anchor I set to 0,0,0)
// VERIFY: setTemporalEaseAtKey on a 3D Position takes ONE KeyframeEase per call (temporal dimension count 1)
// VERIFY: "ADBE Vector Rect Size", "ADBE Vector Ellipse Size", "ADBE Vector Rect Roundness", "ADBE Vector Fill Color", "ADBE Vector Position" inside "ADBE Vector Transform Group"
// VERIFY: layer.autoOrient = AutoOrientType.NO_AUTO_ORIENT on the camera (so it looks straight down +Z)
// VERIFY: shape layers' default Position after addShape (I set it explicitly)
$.evalFile(args.prelude);

var K = 0.5625;          // 1080 / 1920: the tutorial's 16:9 picture scaled to our width
var D = 1500;            // camera zoom: 2666.7 (tutorial 1920 comp, assumed default camera) x K
var FPS = 24;
var KEYF = 66;           // 82 frames at 29.97 fps = 2.74 s -> 66 frames at 24
var KEYT = KEYF / FPS;

function cx(px) { return 540 + (px - 960) * K; }
function cy(py) { return 960 + (py - 540) * K; }
function fz(z) { return D / (D + z); }
// world Position of a layer whose origin should appear at picture point (ax, ay) from a camera at rest
function lpos(ax, ay, z) {
  var F = fz(z);
  return [540 + (cx(ax) - 540) / F, 960 + (cy(ay) - 960) / F, z];
}

function addItem(layer, it, unit) {
  var root = layer.property("ADBE Root Vectors Group");
  var g = root.addProperty("ADBE Vector Group");
  var gi = g.propertyIndex;
  var cont = root.property(gi).property("ADBE Vectors Group");
  var ell = (it.k === "ell");
  cont.addProperty(ell ? "ADBE Vector Shape - Ellipse" : "ADBE Vector Shape - Rect");
  cont = root.property(gi).property("ADBE Vectors Group");
  cont.property(ell ? "ADBE Vector Shape - Ellipse" : "ADBE Vector Shape - Rect")
    .property(ell ? "ADBE Vector Ellipse Size" : "ADBE Vector Rect Size").setValue([it.w * unit, it.h * unit]);
  if (!ell && it.r) {
    cont.property("ADBE Vector Shape - Rect").property("ADBE Vector Rect Roundness").setValue(it.r * unit);
  }
  cont.addProperty("ADBE Vector Graphic - Fill");
  cont = root.property(gi).property("ADBE Vectors Group");
  cont.property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(it.col);
  root.property(gi).property("ADBE Vector Transform Group").property("ADBE Vector Position").setValue([(it.x || 0) * unit, (it.y || 0) * unit]);
}

// A 3D shape layer. items are in picture units as they APPEAR (offsets from the layer origin, which appears at ax, ay).
function prop(comp, name, ax, ay, z, sc, items) {
  var l = comp.layers.addShape();
  l.name = name;
  var F = fz(z);
  var unit = K / ((sc / 100) * F);
  var i;
  for (i = 0; i < items.length; i++) addItem(l, items[i], unit);
  l.threeDLayer = true;
  P.tf(l, "ADBE Position").setValue(lpos(ax, ay, z));
  P.tf(l, "ADBE Scale").setValue([sc, sc, sc]);
  return l;
}

var c = P.freshComp("05 depth props camera parallax", 1080, 1920, FPS, 5.5, [0.1, 0.05, 0.12]);
var pre = P.freshComp("05 bridge pre", 1080, 1920, FPS, 5.5, [0, 0, 0]);

// ---- Bridge pre-comp: drawn at the size things appear after the layer is scaled up for its depth
var ZB = 600 * K;                  // ASSUMED: bridge depth (recipe gives none); chosen so the bridge shifts about 0.7 x the road
var FB = fz(ZB);
function bx(px) { return 540 + (cx(px) - 540) * FB; }
function by(py) { return 960 + (cy(py) - 960) * FB; }
function flat(comp, name, x, y, w, h, col) {
  var l = comp.layers.addShape();
  l.name = name;
  addItem(l, { k: "rect", w: w, h: h, col: col }, 1);
  P.tf(l, "ADBE Position").setValue([x, y]);
  return l;
}
flat(pre, "water", 540, by(650), 2600 * K * FB, 380 * K * FB, [0.55, 0.3, 0.5]);
flat(pre, "deck", 540, by(435), 2600 * K * FB, 70 * K * FB, [0.25, 0.12, 0.3]);
var t1 = flat(pre, "train 1", bx(561.4), by(387), 787 * K * FB, 181 * K * FB, [0.95, 0.85, 0.85]);
var t2 = flat(pre, "train 2", bx(1373.8), by(387), 787 * K * FB, 181 * K * FB, [0.85, 0.75, 0.9]);
var p1 = P.tf(t1, "ADBE Position");
p1.setValueAtTime(0, [bx(561.4), by(387)]);
p1.setValueAtTime(KEYT, [bx(574.1), by(387)]);
P.tf(pre.layer("train 1"), "ADBE Position").expression = "loopOut('pingpong')";
var p2 = P.tf(t2, "ADBE Position");
p2.setValueAtTime(0, [bx(1373.8), by(387)]);
p2.setValueAtTime(KEYT, [bx(1359.8), by(387)]);
P.tf(pre.layer("train 2"), "ADBE Position").expression = "loopOut('pingpong')";

// ---- Main comp, back to front
var rig = c.layers.addNull(c.duration);
rig.name = "TECH cam control 1";   // TECH: disabled/ignored for the "before" frame together with the other TECH layers
rig.threeDLayer = true;
P.tf(rig, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(rig, "ADBE Position").setValue([540, 960, 0]);

var sky = P.solid(c, "sky", [1, 0.6, 0.6], 1080, 1920);
var fx = P.effect(sky, "ADBE Ramp");
fx.property("Start of Ramp").setValue([540, 0]);
fx.property("Start Color").setValue([0.9, 0.45, 0.65]);
fx.property("End of Ramp").setValue([540, 1920]);
fx.property("End Color").setValue([1, 0.75, 0.4]);
sky.threeDLayer = true;
P.tf(sky, "ADBE Position").setValue([540, 960, 1500]);   // ASSUMED depth: scale 220 % is 1.1 x the frame as seen
P.tf(sky, "ADBE Scale").setValue([220, 220, 220]);

var br = c.layers.add(pre);
br.name = "bridge + trains";
br.threeDLayer = true;
P.tf(br, "ADBE Position").setValue([540, 960, ZB]);
P.tf(br, "ADBE Scale").setValue([100 / FB, 100 / FB, 100 / FB]);

// palm: recipe values in the tutorial's comp, scaled to ours (x 0.5625)
var palm = c.layers.addShape();
palm.name = "TECH palm";
addItem(palm, { k: "rect", w: 34, h: 580, x: 0, y: -137, col: [0.25, 0.15, 0.1] }, K / (1.3 * fz(525 * K)));
addItem(palm, { k: "ell", w: 384, h: 150, x: 0, y: -417, col: [0.1, 0.4, 0.2] }, K / (1.3 * fz(525 * K)));
palm.threeDLayer = true;
P.tf(palm, "ADBE Position").setValue([cx(126), cy(680), 525 * K]);
P.tf(palm, "ADBE Scale").setValue([130, 130, 130]);
var bend = P.effect(palm, "CC Bend It");
bend = palm.property("ADBE Effect Parade").property(bend.propertyIndex);
bend.property("Bend").setValueAtTime(0, 0);
bend.property("Bend").setValueAtTime(39 / FPS, 25);   // ASSUMED value; recipe gives key frames only (0 and ~49 at 29.97 fps)
bend.property("Bend").expression = "loopOut('pingpong')";

prop(c, "wall", 960, 775, 0, 100, [{ k: "rect", w: 2600, h: 80, col: [0.5, 0.3, 0.4] }]);
prop(c, "road", 960, 815, 0, 100, [{ k: "rect", w: 2600, h: 1500, y: 750, col: [0.3, 0.25, 0.32] }]);
prop(c, "figure", 826, 700, 0, 52.7, [
  { k: "rect", w: 200, h: 1650, y: 720, col: [0.1, 0.08, 0.12] },
  { k: "ell", w: 110, h: 130, y: -170, col: [0.1, 0.08, 0.12] },
  { k: "rect", w: 150, h: 1700, x: 229, y: 820, col: [0.18, 0.18, 0.22] }
]);
// car: ASSUMED apparent size and place (recipe: roof ~y 700, visible from ~70 % width to the right edge); X digits of Position are cut off in the recipe
prop(c, "TECH car", 1720, 1000, -100 * K, 117.8, [
  { k: "rect", w: 780, h: 600, y: 0, r: 60, col: [0.1, 0.35, 0.4] },
  { k: "rect", w: 40, h: 30, x: -224, y: -20, col: [1, 0.15, 0.1] }
]);

// ---- Camera on the rig
var cam = c.layers.addCamera("Camera 1", [540, 960]);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(D);
cam.parent = rig;
P.tf(cam, "ADBE Position").setValue([0, 0, -D]);

// ---- Rig keys: frame 0 shifted 25 px (2.3 % of width), frame 66 at rest, Easy Ease, then the loop
var rp = P.tf(rig, "ADBE Position");
rp.setValueAtTime(0, [565, 960, 0]);
rp.setValueAtTime(KEYT, [540, 960, 0]);
rp = P.tf(rig, "ADBE Position");
var ease = new KeyframeEase(0, 33.3);
rp.setTemporalEaseAtKey(1, [ease], [ease]);
rp.setTemporalEaseAtKey(2, [ease], [ease]);
rp.expression = "loopOut('pingpong')";

return { comp: c.name, id: c.id, layers: c.numLayers };
