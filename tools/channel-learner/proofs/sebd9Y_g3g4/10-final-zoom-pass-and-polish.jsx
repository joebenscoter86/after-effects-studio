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

// Camera start pose is world Z = -ZC; the push is wz(436) = 245 px. RUN 3: no layer is passed by the camera. Depths are derived from
// the recipe's growth targets (sky headline 58 -> 75 %, star headline 49 -> 73.5 %), the hand-over frame and the ease's progress there.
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
var FONT = args.font || "Montserrat-Black";
var MOVE = wz(436);

// ---- Camera rig first (the depths need the ease's progress). Control 3: Z -950 -> -514.
var cam = c.layers.addCamera("camera", [CX, CY]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZC);
cam.property("ADBE Camera Options Group").property("ADBE Camera Depth of Field").setValue(0);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
var n1 = c.layers.addNull(); n1.name = "cam control 1";
var n2 = c.layers.addNull(); n2.name = "cam control 2";
// SUBSTITUTE: the tutorial duplicates control 2 and deletes the extra key; here control 3 is a fresh null.
var n3 = c.layers.addNull(); n3.name = "TECH cam control 3";
n1.threeDLayer = true; n2.threeDLayer = true; n3.threeDLayer = true;
P.tf(n1, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(n2, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(n3, "ADBE Anchor Point").setValue([0, 0, 0]);
n3.moveToEnd(); n2.moveToEnd(); n1.moveToEnd(); cam.moveToEnd();
cam.parent = n1; n1.parent = n2; n2.parent = n3;
P.tf(n1, "ADBE Position").setValue([0, 0, 0]);
P.tf(n2, "ADBE Position").setValue([0, 0, 0]);
P.tf(cam, "ADBE Position").setValue([0, 0, -ZC + wz(950)]);

// RUN 3: the push is played over about 3 s (the played clip: sky growth from clip frame 73, star headline still growing at 164, 91 frames
// at 30 fps) instead of the key ruler's 1.64 s, so both scenes show their growth. Keys at frame 12 and 12 + 72.
var F0 = args.f0 || 12, FN = args.fn || 72;
var T0 = F0 / FPS, T1 = (F0 + FN) / FPS;
var p3 = P.tf(n3, "ADBE Position");
p3.setValueAtTime(T0, [CX, CY, wz(-950)]);
p3.setValueAtTime(T1, [CX, CY, wz(-514)]);
// Recipe curve 0.78, 0.00, 0.00, 0.99: out influence 33.33 / speed = move / (influence x duration) so the value handle is the move (run 2), in speed 0 influence 99.
var durS = FN / FPS;
ease(p3, 1, 0, 33.33, MOVE / (0.3333 * durS), 33.33);
ease(p3, 2, 0, 99, 0, 33.33);

// Hand-over frame; the growth targets (sky 75 %, star 49 %) are set at the middle of the 6-frame fade, HF + 3
var HF = args.hf || (F0 + 34);
var PH = (P.tf(n3, "ADBE Position").valueAtTime((HF + 3) / FPS, false)[2] - wz(-950)) / MOVE;
var GS = 75 / 58, GT = 1.5;        // growth targets: sky headline 58 -> 75 %, star headline 49 -> 73.5 %
var dSky = MOVE * PH / (1 - 1 / GS);   // sky headline distance from the camera at the start
var d1 = MOVE * (1 - PH) / (GT - 1);   // star headline distance at the END (growth d1*GT / d1)
var ZEND = -ZC + MOVE;                  // camera world Z at the end
function zAtEnd(d) { return ZEND + d; } // world Z of a layer d in front of the camera at the end
function zAtStart(d) { return -ZC + d; }

// ---- Art helpers (brief: art/brief.md; project folder "art 10"; args.artDir is the art folder)
function addArt(fn, name, onW, sx, sy, z, flip) {  // onW, sx, sy at the START distance
  var it = artItem(fn);
  var l = c.layers.add(it);
  l.name = name; l.threeDLayer = true;
  var pct = worldSize(onW, z) / it.width * 100;
  P.tf(l, "ADBE Position").setValue([CX + sx * dist(z) / ZC, CY + sy * dist(z) / ZC, z]);
  P.tf(l, "ADBE Scale").setValue([flip ? -pct : pct, pct, pct]);
  return l;
}
function addArtEnd(fn, name, onWEnd, sx, sy, z) {  // onW, sx, sy at the END distance
  var it = artItem(fn);
  var l = c.layers.add(it);
  var dE = dist(z) - MOVE;
  l.name = name; l.threeDLayer = true;
  var pct = onWEnd * dE / ZC / it.width * 100;
  P.tf(l, "ADBE Position").setValue([CX + sx * dE / ZC, CY + sy * dE / ZC, z]);
  P.tf(l, "ADBE Scale").setValue([pct, pct, pct]);
  return l;
}

// ---- Star scene: space picture, headline 2 and figure 2 (all sit ahead of the camera's end pose: never passed)
// RUN 3: space sits 2000 ahead of the end pose (grows only 1.03x over the push) and is sized to cover the frame already at the hand-over; lifted 25 px so the rim stays at the bottom ~7 %.
var bd = addArtEnd("space.png", "space", 1.06 * 1920 * 752 / 1344, 0, -25, zAtEnd(2000));
var H2Z = zAtEnd(d1);
var head2 = P.text(c, "ADVANCES", { size: 300, font: FONT, color: [1, 1, 1], name: "headline 2" });
head2.threeDLayer = true;
var h2r = head2.sourceRectAtTime(0, false);
var h2e = 0.735 * 1080, h2dE = dist(H2Z) - MOVE;
var h2pct = h2e * h2dE / ZC / h2r.width * 100;
P.tf(head2, "ADBE Position").setValue([CX - (h2r.left + h2r.width / 2) * h2pct / 100 * 0 + 0, CY - 330 * h2dE / ZC, H2Z]);
P.tf(head2, "ADBE Scale").setValue([h2pct, h2pct, h2pct]);
var F2Z = zAtEnd(d1 * 0.8);
var fig2 = addArtEnd("pilot-space.png", "pilot 2", 0.55 * 1080 / 0.94, 0, 40, F2Z);
var fig2Base = P.tf(fig2, "ADBE Position").value;

// ---- Sky scene (before the hand-over): headline 1, pilot 1, clouds, sky, all ahead of the camera's end pose
var SKYZ = zAtStart(dSky * 2.2);
var sky = addArt("sky.png", "sky", 1.1 * 1920 * 752 / 1344, 0, 0, SKYZ);
var cz = zAtStart(dSky * 1.15);
var cl1 = addArt("cloud-big.png", "cloud 1", 864, -270, 538, cz, false);
var cl2 = addArt("cloud-low.png", "cloud 2", 918, 302, 384, cz - 8, false);
var cl3 = addArt("cloud-big.png", "cloud 3", 560, -230, -600, cz - 12, true);
var H1Z = zAtStart(dSky);
var head1 = P.text(c, "RISE", { size: 300, font: FONT, color: [1, 1, 1], name: "headline 1" });
head1.threeDLayer = true;
var h1r = head1.sourceRectAtTime(0, false);
place(head1, 0, -80, H1Z, worldSize(0.58 * 1080, H1Z) / h1r.width * 100);
var F1Z = zAtStart(dSky * 0.62);
var fig1 = addArt("pilot-sky.png", "pilot 1", 0.22 * 1080, -11, 40, F1Z);

// ---- Hand-over: sky layers fade out and space layers fade in over 6 frames from HF (headline 1 ghosts on a little longer)
function fade(l, f0, f1, v0, v1) {
  var o = P.tf(l, "ADBE Opacity");
  o.setValueAtTime(f0 / FPS, v0); o.setValueAtTime(f1 / FPS, v1);
}
var skyL = [sky, cl2, cl3, fig1];
var si;
for (si = 0; si < skyL.length; si++) fade(skyL[si], HF, HF + 6, 100, 0);
fade(cl1, HF, HF + 5, 100, 0);
fade(head1, HF + 2, HF + 12, 100, 0);
var starL = [bd, head2, fig2];
for (si = 0; si < starL.length; si++) fade(starL[si], HF, HF + 6, 0, 100);

// Colour adjustment layer on top of the stack
var adj = c.layers.addSolid([1, 1, 1], "colour adjustment", c.width, c.height, 1, c.duration);
adj.adjustmentLayer = true;
var adjFx = P.effect(adj, "Tint");
adjFx.property("Amount to Tint").setValue(8);
var ord = [sky, cl3, cl1, cl2, head1, fig1, bd, head2, fig2, adj], oi;
for (oi = 0; oi < ord.length; oi++) ord[oi].moveToBeginning();

// ---- Motion blur: comp switch on, every layer's blur switch on, shutter above 180 degrees
// ASSUMED: shutter angle 360 (recipe infers "much longer than 180"; not shown)
c.motionBlur = true;
c.shutterAngle = 360;
c.shutterPhase = -180;
try { c.motionBlurSamplesPerFrame = 64; c.motionBlurAdaptiveSampleLimit = 256; } catch (e1) {}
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
// RUN 3: 90 screen px at the figure's end distance (world px = screen px x distance / ZC)
var f2d = (dist(F2Z) - MOVE) / ZC;
pf.setValueAtTime(c.duration - 1 / FPS, [fig2Base[0], fig2Base[1] + 90 * f2d, fig2Base[2]]);

var fnt = c.layer("headline 1").property("ADBE Text Properties").property("ADBE Text Document").value;
return { font: fnt.font, comp: c.name, id: c.id, layers: c.numLayers, zoom: ZC, PH: PH, HF: HF, dSky: dSky, d1: d1, pushFrom: T0, pushTo: T1, cameraParent: cam.parent.name, n2Parent: n2.parent.name };
