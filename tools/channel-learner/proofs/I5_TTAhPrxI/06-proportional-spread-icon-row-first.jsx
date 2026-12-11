// Technique 06: a stack of twelve 3D icons spread into an even row by one proportional step in X,
// all sharing the same scale, y and z; a camera then pulls back over the finished row.
// VERIFY: "ADBE Ramp" and its properties ADBE Ramp-0001 (start point), -0002 (start color), -0003 (end point), -0004 (end color)
// VERIFY: "ADBE Vector Shape - Rect", "ADBE Vector Rect Size", "ADBE Vector Rect Roundness", "ADBE Vector Rect Position"
// VERIFY: camera Zoom match name "ADBE Camera Options Group" > "ADBE Camera Zoom"; two-node camera POI = "ADBE Transform Group" > "ADBE Point of Interest"
// VERIFY: setting layer.inPoint on a shape layer to delay its start (1;10 = 34 frames) is accepted and leaves the layer's content visible from then
// VERIFY: 2D bg/grass layers at the bottom of the stack still render behind the 3D layers
// VERIFY: keyframe easing via setTemporalEaseAtKey with KeyframeEase(0,60) on a 3D Position (one dimension of ease)
$.evalFile(args.prelude);
var c = P.freshComp("06 spread icon row", 1080, 1920, 24, 5, [0.05, 0.07, 0.12]);

// Lengths from the tutorial's 1920x1080 comp are scaled by 1080/1920 = 0.5625 (see build-notes).
var ZOOM = 1500;          // ASSUMED: camera zoom (tutorial's camera is not given)
var ICON_SRC = 290;       // icon "file" size, anchor 145,145 (recipe)
var ICON_SCALE = 16.1;    // ASSUMED: chosen so the row spans about 87 % of the width at the nearest camera state
var ROW_Z = -453;         // tutorial -805.2 x 0.5625
var ROW_Y = 1226;         // ASSUMED: row sits low in the tall frame (tutorial: 79 % down)
var STEP = 54.7;          // x pitch per layer, tutorial 44.7 px at its zoom, re-derived for this camera
var X1 = 540 - 5.5 * STEP; // Icon 1 (leftmost); row centred in the frame
var START = 34 / 24;      // 1;10

// --- stand-in scenery (bottom of the stack: added first, moved to the bottom at the end) ---
var bg = P.solid(c, "sky", [0.30, 0.45, 0.65], 1080, 1920);
var grass = P.solid(c, "grass", [0.2, 0.5, 0.2], 1080, 900);
P.tf(grass, "ADBE Position").setValue([540, 1470]);
var ramp = P.effect(grass, "ADBE Ramp");
ramp.property("ADBE Ramp-0001").setValue([540, 0]);
ramp.property("ADBE Ramp-0002").setValue([0.35, 0.65, 0.25]);
ramp.property("ADBE Ramp-0003").setValue([540, 900]);
ramp.property("ADBE Ramp-0004").setValue([0.08, 0.3, 0.1]);

// statue: plinth, body and head, grey, in the comp plane (z 0), behind the row
var st = P.shape(c, "statue");
var cont = P.contents(st);
var r1 = cont.addProperty("ADBE Vector Shape - Rect");
cont.property(r1.propertyIndex).property("ADBE Vector Rect Size").setValue([260, 700]);
cont.property(r1.propertyIndex).property("ADBE Vector Rect Position").setValue([0, 0]);
var e1 = cont.addProperty("ADBE Vector Shape - Ellipse");
cont.property(e1.propertyIndex).property("ADBE Vector Ellipse Size").setValue([170, 170]);
cont.property(e1.propertyIndex).property("ADBE Vector Position").setValue([0, -420]);
var f1 = cont.addProperty("ADBE Vector Graphic - Fill");
cont.property(f1.propertyIndex).property("ADBE Vector Fill Color").setValue([0.72, 0.72, 0.7]);
P.tf(st.layer, "ADBE Position").setValue([540, 1000, 0]);
st.layer.threeDLayer = true;

var title = P.text(c, "TOOLS", { size: 150, name: "title", pos: [540, 320] });
title.threeDLayer = true;

// --- twelve icons, Icon 1 added first so Icon 12 ends on top (stack layers 1-12 = Icon 12 ... Icon 1) ---
var n, ic, k, g, rc, fl;
for (n = 1; n <= 12; n++) {
  ic = P.shape(c, "Icon " + n);
  g = P.contents(ic);
  rc = g.addProperty("ADBE Vector Shape - Rect");
  g.property(rc.propertyIndex).property("ADBE Vector Rect Size").setValue([ICON_SRC, ICON_SRC]);
  g.property(rc.propertyIndex).property("ADBE Vector Rect Roundness").setValue(60);
  g.property(rc.propertyIndex).property("ADBE Vector Rect Position").setValue([145, 145]);
  fl = g.addProperty("ADBE Vector Graphic - Fill");
  g.property(fl.propertyIndex).property("ADBE Vector Fill Color").setValue([1, 1, 1]);
  ic.layer.threeDLayer = true;
  P.tf(ic.layer, "ADBE Anchor Point").setValue([145, 145, 0]);
  P.tf(ic.layer, "ADBE Scale").setValue([ICON_SCALE, ICON_SCALE, ICON_SCALE]);
  // Steps 4-5 as values: every layer shares y and z; x steps evenly from Icon 1 (the proportional scrub's result).
  P.tf(ic.layer, "ADBE Position").setValue([X1 + (n - 1) * STEP, ROW_Y, ROW_Z]);
  ic.layer.inPoint = START;
}

// --- camera, pre-made move: pulls back over the finished row ---
var cam = c.layers.addCamera("Camera 1", [540, 960]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
P.tf(cam, "ADBE Point of Interest").setValue([540, 960, 0]);
var cp = P.tf(cam, "ADBE Position");
// ASSUMED: tutorial camera keys are unknown; z -1500 -> -2120 gives row about 87 % -> 55 % of width.
cp.setValueAtTime(START, [540, 960, -ZOOM]);
cp.setValueAtTime(4.5, [540, 960, -2120]);
cp.setTemporalEaseAtKey(1, [new KeyframeEase(0, 60)], [new KeyframeEase(0, 60)]);
cp.setTemporalEaseAtKey(2, [new KeyframeEase(0, 60)], [new KeyframeEase(0, 60)]);

// scenery to the bottom of the stack
grass.moveToEnd();
bg.moveToEnd();

return { comp: c.name, id: c.id, layers: c.numLayers };
