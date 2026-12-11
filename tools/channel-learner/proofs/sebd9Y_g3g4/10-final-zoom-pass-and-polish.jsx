// Technique 10: closing push of a chained camera rig (camera -> control 1 -> control 2 -> control 3) through a sky scene
// into a star scene, eased front-loaded, with the comp's Motion Blur on and a slow drift on the second-scene figure.
// VERIFY: cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT keeps the Two-Node camera from aiming at a Point of Interest
// VERIFY: layers.addCamera(name, [x,y]) then "ADBE Camera Options Group" > "ADBE Camera Zoom" settable in comp pixels
// VERIFY: setTemporalEaseAtKey on a spatial Position takes an array of ONE KeyframeEase; speed unit is pixels per second
// VERIFY: KeyframeEase influence 99 accepted (range 0.1 to 100)
// VERIFY: comp.motionBlur, comp.shutterAngle = 360 (allowed 0 to 720), comp.shutterPhase = -180
// VERIFY: layer.motionBlur settable on shape, text and solid layers; "instanceof AVLayer" is false for the camera so it is skipped
// VERIFY: "ADBE Rotate Z" on a 3D layer is the Z Rotation (a 3D layer also has X/Y rotation under other names)
// VERIFY: font "Arial-BoldMT" exists (falls back silently if not)
// VERIFY: null.threeDLayer = true then Anchor Point setValue([0,0,0]) takes three values
// VERIFY: Gradient Ramp property names "Start of Ramp", "End of Ramp", "Start Color", "End Color"
// VERIFY: Tint effect property "Amount to Tint"
// VERIFY: 3D layers with no light render flat-lit (no light layer is added)
$.evalFile(args.prelude);

// ASSUMED: 9:16, 24 fps, 6 s (recipe: 29.97 fps, 16:9). Timecodes read as seconds + frames/30 and rounded to 24 fps frames.
var c = P.freshComp("10 final zoom pass and polish", 1080, 1920, 24, 6, [0, 0, 0]);
var FPS = 24;

// Tutorial lengths (Z, offsets) scale by K = 1080/1920 so the camera's angles stay the tutorial's.
var K = 1080 / 1920;
var CX = 540, CY = 960;
// ASSUMED: the Zoom is not given. 1866.7 (35 mm on a 1920 frame) x K, as in technique 04.
var ZC = 1866.7 * K;
function wz(z) { return z * K; }

// Helpers (candidates for the prelude)
function addFill(sh, color) {
  var f = P.contents(sh).addProperty("ADBE Vector Graphic - Fill");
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
// Distance from the camera's START pose to a plane at world Z; world size that shows as `onscreen` px at that distance.
function dist(z) { return z + ZC; }
function worldSize(onscreen, z) { return onscreen * dist(z) / ZC; }
// Put a layer where it shows at offset (sx, sy) from the frame centre at the start pose.
function place(layer, sx, sy, z, scalePct) {
  var d = dist(z) / ZC;
  P.tf(layer, "ADBE Position").setValue([CX + sx * d, CY + sy * d, z]);
  P.tf(layer, "ADBE Scale").setValue([scalePct, scalePct, scalePct]);
}
function ease(prop, keyIdx, inSpeed, inInf, outSpeed, outInf) {
  var ei = [new KeyframeEase(inSpeed, inInf)];
  var eo = [new KeyframeEase(outSpeed, outInf)];
  prop.setTemporalEaseAtKey(keyIdx, ei, eo);
}
function addFigure(name) {
  var fig = P.shape(c, name);
  addEllipse(fig, [120, 120], [0, -240]);
  addRect(fig, [150, 260], [0, -30]);
  addRect(fig, [55, 230], [-40, 215]);
  addRect(fig, [55, 230], [40, 215]);
  P.path(fig, [[-75, -140], [-45, -105], [-160, -320], [-195, -295]], null, null, true);
  addFill(fig, [0.95, 0.95, 0.97]);
  fig.layer.threeDLayer = true;
  return fig.layer; // about 390 wide, 560 tall
}
function addCloud(name, onW, sx, sy, z) {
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

// Camera start pose is world Z = -ZC. The rig's push is 436 tutorial units = wz(436) px, so the sky-scene layers sit
// between world Z -1050 and -805 (the camera's start and end) and are passed during the push.
// ASSUMED: every depth below (the recipe gives only the depth stack's order and the headline growth 58 % -> 76 %).

// ---- Art (brief: PROOF/10/art/brief.md). Imported into the project folder "art 10"; args.artDir is the art folder.
var artFolder = null, ai;
for (ai = 1; ai <= app.project.numItems; ai++) {
  if (app.project.item(ai) instanceof FolderItem && app.project.item(ai).name === "art 10") artFolder = app.project.item(ai);
}
if (!artFolder) artFolder = app.project.items.addFolder("art 10");
function artItem(fn) {
  var k, it;
  for (k = 1; k <= artFolder.numItems; k++) { it = artFolder.item(k); if (it.name === fn) return it; }
  it = app.project.importFile(new ImportOptions(new File(args.artDir + "/" + fn)));
  it.parentFolder = artFolder;
  return it;
}
function addArt(fn, name, onW, sx, sy, z, flip) {
  var it = artItem(fn);
  var l = c.layers.add(it);
  l.name = name;
  l.threeDLayer = true;
  var pct = worldSize(onW, z) / it.width * 100;
  P.tf(l, "ADBE Position").setValue([CX + sx * dist(z) / ZC, CY + sy * dist(z) / ZC, z]);
  P.tf(l, "ADBE Scale").setValue([flip ? -pct : pct, pct, pct]);
  return l;
}
var FONT = args.font || "Montserrat-Black";

// ---- Star scene (second scene), far to near: space picture (planet rim is in the picture), headline, figure 2
// space.png 752x1344: on screen 1.03 x frame height at the END of the push (dist 1400+805 = 2205), so the rim fills the bottom ~7 %.
var bd = addArt("space.png", "space", 1.03 * 1920 * 752 / 1344, 0, 0, 1400);
// (addArt's onW is the on-screen width at the START distance; rescale for the end distance)
P.tf(bd, "ADBE Scale").setValue([1.03 * 1920 / 1344 * 2205 / ZC * 100, 1.03 * 1920 / 1344 * 2205 / ZC * 100, 1.03 * 1920 / 1344 * 2205 / ZC * 100]);

// Headline: 58 % of the width at the start of the push, about 75 % at its end (dist 1063 -> 818).
var H2Z = 13;
var head2 = P.text(c, "ADVANCES", { size: 300, font: FONT, color: [1, 1, 1], name: "headline 2" });
head2.threeDLayer = true;
var h2r = head2.sourceRectAtTime(0, false);
place(head2, 0, -250, H2Z, worldSize(0.58 * 1080, H2Z) / h2r.width * 100);

// Figure 2 (pilot-space.png, drawn tilted): 55 % of the width at the END of the push, overlapping the headline's lower edge.
var F2Z = -20;
var endDist2 = dist(F2Z) - wz(436);
var fig2 = addArt("pilot-space.png", "pilot 2", 0.55 * 1080 / 0.94 * endDist2 / dist(F2Z), 0, 107, F2Z);
var fig2Base = P.tf(fig2, "ADBE Position").value;

// ---- Sky scene (first scene), passed by the camera during the push
var SKYZ = -860;
var sky = addArt("sky.png", "sky", 1.1 * 1920 * 752 / 1344, 0, 0, SKYZ);

var cl1 = addArt("cloud-big.png", "cloud 1", 864, -270, 538, -1000, false);
var cl2 = addArt("cloud-low.png", "cloud 2", 918, 302, 384, -990, false);
var cl3 = addArt("cloud-big.png", "cloud 3", 560, -230, -600, -985, true);

var H1Z = -930;
var head1 = P.text(c, "RISE", { size: 300, font: FONT, color: [1, 1, 1], name: "headline 1" });
head1.threeDLayer = true;
var h1r = head1.sourceRectAtTime(0, false);
place(head1, 0, -80, H1Z, worldSize(0.69 * 1080, H1Z) / h1r.width * 100);

var F1Z = -950;
var fig1 = addArt("pilot-sky.png", "pilot 1", 0.22 * 1080, -11, 40, F1Z);

// Colour adjustment layer on top of the stack (depth stack's last entry)
var adj = c.layers.addSolid([1, 1, 1], "colour adjustment", c.width, c.height, 1, c.duration);
adj.adjustmentLayer = true;
var adjFx = P.effect(adj, "Tint");
adjFx.property("Amount to Tint").setValue(8);
// Stack order from the brief (top to bottom): grade, pilot 2, headline 2, space, pilot 1, headline 1, cloud 2, cloud 1, cloud 3, sky
var ord = [sky, cl3, cl1, cl2, head1, fig1, bd, head2, fig2, adj], oi;
for (oi = 0; oi < ord.length; oi++) ord[oi].moveToBeginning();

// ---- Camera and the chain of three controls (camera -> control 1 -> control 2 -> control 3)
var cam = c.layers.addCamera("camera", [CX, CY]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZC);
cam.property("ADBE Camera Options Group").property("ADBE Camera Depth of Field").setValue(0);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;

var n1 = c.layers.addNull();
n1.name = "cam control 1";
var n2 = c.layers.addNull();
n2.name = "cam control 2";
// SUBSTITUTE: the tutorial duplicates control 2 and deletes the extra key; here control 3 is a fresh null.
var n3 = c.layers.addNull();
n3.name = "TECH cam control 3";
n1.threeDLayer = true;
n2.threeDLayer = true;
n3.threeDLayer = true;
P.tf(n1, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(n2, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(n3, "ADBE Anchor Point").setValue([0, 0, 0]);
n3.moveToEnd();
n2.moveToEnd();
n1.moveToEnd();
cam.moveToEnd();

cam.parent = n1;
n1.parent = n2;
n2.parent = n3;

// Controls 1 and 2 hold the origin; control 3 carries the rig to the frame centre at Z -950 (scaled).
P.tf(n1, "ADBE Position").setValue([0, 0, 0]);
P.tf(n2, "ADBE Position").setValue([0, 0, 0]);
P.tf(cam, "ADBE Position").setValue([0, 0, -ZC + wz(950)]);

// Control 3: Z -950 -> -514, keys at 2;10 (56 frames) and 3;29 (95 frames), the finished push.
var T0 = 56 / FPS, T1 = 95 / FPS;
var p3 = P.tf(n3, "ADBE Position");
p3.setValueAtTime(T0, [CX, CY, wz(-950)]);
p3.setValueAtTime(T1, [CX, CY, wz(-514)]);
// Recipe curve 0.78, 0.00, 0.00, 0.99: first key out influence 78 %, last key in speed 0 with influence 99 % (inferred).
// ASSUMED speed: the push is 245 px in 1.63 s (average 150 px/s). Value handle = speed x influence x duration must not
// pass the 245 px move or the curve overshoots, so speed 180 px/s (a little over 1.2x average) is the most allowed.
// RUN 1 (speed 180, influence 78) crawled for 16 frames then peaked mid-move: not the recipe's spike right after the first key.
// Influence 33.33 with speed 457 (value handle = 457 x 0.3333 x 1.625 s = 247 px, the move) front-loads it.
ease(P.tf(n3, "ADBE Position"), 1, 0, 33.33, 457, 33.33);
ease(P.tf(n3, "ADBE Position"), 2, 0, 99, 0, 33.33);
// Before the first key the rig holds the start value; after the last it holds the end (no loop, as in the recipe).

// ---- Motion blur: comp switch on, every layer's blur switch on, shutter above 180 degrees
// ASSUMED: shutter angle 360 (recipe infers "much longer than 180"; not shown)
c.motionBlur = true;
c.shutterAngle = 360;
c.shutterPhase = -180;
var i, L;
for (i = 1; i <= c.numLayers; i++) {
  L = c.layer(i);
  if (L instanceof AVLayer && !L.nullLayer) L.motionBlur = true;
}

// ---- Drift on figure 2 (step 7): Position key at the layer's start, a second further down.
// ASSUMED: end key at the comp end (the recipe's marker at 2;28 is where the value was typed; the second key is not shown);
// sinks 120 px (the recipe gives no distance).
var pf = P.tf(fig2, "ADBE Position");
pf.setValueAtTime(0, fig2Base);
pf.setValueAtTime(c.duration - 1 / FPS, [fig2Base[0], fig2Base[1] + 120, fig2Base[2]]);

var fnt = c.layer("headline 1").property("ADBE Text Properties").property("ADBE Text Document").value;
return { font: fnt.font, comp: c.name, id: c.id, layers: c.numLayers, zoom: ZC, pushFrom: T0, pushTo: T1, cameraParent: cam.parent.name, n2Parent: n2.parent.name };
