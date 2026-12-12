// Technique 03: layered depth by Z distance and scale.
// Every layer 3D; far layers pushed back in Z, then scaled up so they refill the frame; figure stays at Z 0.
// Camera (two-node) parented to a controller null; null Position Z keyed to show the parallax.
// VERIFY: "ADBE Ramp" is the Gradient Ramp match name; its props "ADBE Ramp-0001" Start of Ramp, -0002 Start Color, -0003 End of Ramp, -0004 End Color
// VERIFY: P.effect(layer, "ADBE Ramp") - prelude uses canAddProperty, which should accept a match name
// VERIFY: layer.parent = null layer on a 3D camera: camera Position is then relative to the null (null anchor 0,0,0), so camera is set to [0,0,-zoom]
// VERIFY: comp.layers.addCamera(name, [x,y]) gives a two-node camera; cameraOption.zoom set after
// VERIFY: shape match names "ADBE Vector Shape - Rect" / "ADBE Vector Rect Size" / "ADBE Vector Rect Position", "ADBE Vector Shape - Ellipse" / "ADBE Vector Ellipse Position", "ADBE Vector Graphic - Fill" / "ADBE Vector Fill Color"
// VERIFY: threeDLayer on a shape layer, scale about anchor [540,960] set explicitly
// VERIFY: camera moveToEnd leaves the camera at the bottom of the stack and still active camera
// ASSUMED: tall comp 1080x1920; Zoom 1867 * 1080/1920 = 1050; Z values scaled by 1080/1920 (road 49, bridge 321 then 530, backdrop 1745); scale percentages kept from the recipe (same scale-to-need factors, which come out nearly equal)
// ASSUMED: figure scale 47.9 %, Position Y 803*1920/1080 = 1428 (feet cut by the bottom edge); figure art drawn tall in layer space so it reads at that scale
// ASSUMED: bridge ends at Z 530 / 167.4 % (recipe's 943.x pushed); backdrop stays at 1745 / 372 %; road scale 131 %
// SUBSTITUTE: the hand-dragged, unkeyed scrub of the controller's Position Z is keyed here (0 until 1 s, then to 400 at 4 s, back to 0 at 5 s)
// SUBSTITUTE: Custom View 1 is a viewer setting and is not built
// Pass args.flat = true to build the "before" (all layers Z 0, scale 100 %, figure unchanged).
$.evalFile(args.prelude);
var W = 1080, H = 1920;
var FLAT = !!args.flat;
var ZOOM = 1050;
var c = P.freshComp("03 layered depth", W, H, 24, 5, [0, 0, 0]);

function rgb(r, g, b) { return [r / 255, g / 255, b / 255]; }

// Shape layer whose anchor is the comp centre so Scale works about the middle.
function newShapeLayer(name) {
  var l = c.layers.addShape();
  l.name = name;
  P.tf(l, "ADBE Anchor Point").setValue([W / 2, H / 2]);
  P.tf(l, "ADBE Position").setValue([W / 2, H / 2]);
  return l;
}
// kind: "rect" or "ellipse"; (cx, cy, w, h) in layer space.
function addBlock(layer, kind, cx, cy, w, h, color) {
  var root = layer.property("ADBE Root Vectors Group");
  var g = root.addProperty("ADBE Vector Group");
  var gi = g.propertyIndex;
  var contents = root.property(gi).property("ADBE Vectors Group");
  var shp;
  if (kind === "ellipse") {
    shp = contents.addProperty("ADBE Vector Shape - Ellipse");
    shp.property("ADBE Vector Ellipse Size").setValue([w, h]);
    shp.property("ADBE Vector Ellipse Position").setValue([cx, cy]);
  } else {
    shp = contents.addProperty("ADBE Vector Shape - Rect");
    shp.property("ADBE Vector Rect Size").setValue([w, h]);
    shp.property("ADBE Vector Rect Position").setValue([cx, cy]);
  }
  var f = contents.addProperty("ADBE Vector Graphic - Fill");
  var fi = f.propertyIndex;
  root.property(gi).property("ADBE Vectors Group").property(fi).property("ADBE Vector Fill Color").setValue([color[0], color[1], color[2], 1]);
}
// Rect by edges (x0,y0)-(x1,y1)
function addBox(layer, x0, y0, x1, y1, color) {
  addBlock(layer, "rect", (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, color);
}
function place(layer, z, scalePct) {
  layer.threeDLayer = true;
  if (FLAT) { z = 0; scalePct = 100; }
  P.tf(layer, "ADBE Position").setValue([W / 2, H / 2, z]);
  P.tf(layer, "ADBE Scale").setValue([scalePct, scalePct, scalePct]);
}

// ---- stack, built bottom to top ----
// camera (moved to the bottom at the end)
var cam = c.layers.addCamera("Camera 1", [W / 2, H / 2]);
cam.cameraOption.zoom.setValue(ZOOM);

// controller null
var ctrl = c.layers.addNull();
ctrl.name = "cam controller";
ctrl.threeDLayer = true;
P.tf(ctrl, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(ctrl, "ADBE Position").setValue([W / 2, H / 2, 0]);

// backdrop: sunset sky (Gradient Ramp solid)
var back = P.solid(c, "backdrop", [1, 0.6, 0.5], W, H);
var ramp = P.effect(back, "ADBE Ramp");
ramp.property("ADBE Ramp-0001").setValue([W / 2, 0]);
ramp.property("ADBE Ramp-0002").setValue([0.85, 0.35, 0.6, 1]);
ramp.property("ADBE Ramp-0003").setValue([W / 2, 1300]);
ramp.property("ADBE Ramp-0004").setValue([1, 0.62, 0.3, 1]);
place(back, 1745, 372);

// backdrop skyline: same Z and scale as the backdrop (extra layer, stands in for the skyline in the backdrop art)
var sky = newShapeLayer("backdrop skyline");
addBlock(sky, "ellipse", 540, 1250, 420, 420, rgb(255, 214, 140));
var towers = [[40, 1180], [150, 1120], [250, 1220], [340, 1060], [450, 1160], [560, 1100], [670, 1200], [780, 1090], [880, 1170], [980, 1130]];
var i;
for (i = 0; i < towers.length; i++) {
  addBox(sky, towers[i][0] - 45, towers[i][1], towers[i][0] + 45, 1400, rgb(92, 52, 92));
}
place(sky, 1745, 372);

// bridge with two train cars and railing
var bridge = newShapeLayer("bridge");
addBox(bridge, 59, 460, 508, 845, rgb(70, 120, 200));
addBox(bridge, 583, 460, 1026, 845, rgb(70, 120, 200));
addBox(bridge, 59, 520, 508, 560, rgb(200, 210, 225));
addBox(bridge, 583, 520, 1026, 560, rgb(200, 210, 225));
addBox(bridge, -200, 883, 1280, 960, rgb(60, 60, 70));
for (i = 0; i < 4; i++) {
  addBox(bridge, 40 + i * 300, 960, 120 + i * 300, 1382, rgb(60, 60, 70));
}
addBox(bridge, -200, 1130, 1280, 1146, rgb(150, 150, 160));
addBox(bridge, -200, 1200, 1280, 1216, rgb(150, 150, 160));
addBox(bridge, -200, 1270, 1280, 1286, rgb(150, 150, 160));
place(bridge, 530, 167.4);

// road: concrete barrier and dark road
var road = newShapeLayer("road");
addBox(road, -300, 1382, 1380, 1632, rgb(170, 170, 165));
addBox(road, -300, 1632, 1380, 2300, rgb(35, 35, 38));
place(road, 49, 131);

// figure with a parked bike (Z stays 0)
var fig = newShapeLayer("figure");
addBlock(fig, "ellipse", 540, 300, 260, 260, rgb(230, 190, 160));
addBox(fig, 350, 450, 730, 1500, rgb(30, 40, 70));
addBox(fig, 400, 1500, 700, 2060, rgb(25, 25, 35));
addBlock(fig, "ellipse", 1000, 1900, 300, 300, rgb(20, 20, 20));
addBox(fig, 780, 1500, 1200, 1780, rgb(190, 40, 40));
fig.threeDLayer = true;
P.tf(fig, "ADBE Position").setValue([W / 2, 1428, 0]);
P.tf(fig, "ADBE Scale").setValue([47.9, 47.9, 47.9]);

// ---- camera: parent to the controller, then keep it ZOOM in front of the picture plane ----
cam.parent = ctrl;
P.tf(cam, "ADBE Position").setValue([0, 0, -ZOOM]);
P.tf(cam, "ADBE Point of Interest").setValue([W / 2, H / 2, 0]);
cam.moveToEnd();

// ---- the scrub, keyed (SUBSTITUTE) ----
var pz = P.tf(ctrl, "ADBE Position");
pz.setValueAtTime(0, [W / 2, H / 2, 0]);
pz.setValueAtTime(1, [W / 2, H / 2, 0]);
pz.setValueAtTime(4, [W / 2, H / 2, 400]);
pz.setValueAtTime(5 - 1 / 24, [W / 2, H / 2, 0]);

return { comp: c.name, id: c.id, layers: c.numLayers };
