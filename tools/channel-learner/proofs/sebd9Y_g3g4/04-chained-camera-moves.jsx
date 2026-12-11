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

// CHANGED from the first run: comp 1080x1920 at 29.97 fps, 5.005 s (the study's other proofs); frame-count times read as
// frames at 29.97 (0;11 = 11 frames, 3;18 = 3 s + 18 frames, 1;16 = 1 s + 16 frames). Art from args.art (PROOF/04/art).
var FPS = 29.97;
var c = P.freshComp("04 chained camera moves", 1080, 1920, FPS, 5.005, [0, 0, 0]);

// Tutorial lengths are scaled by K = 1080/1920 so the camera's angles stay those of the 16:9 original.
var K = 1080 / 1920;
var CX = 540, CY = 960;
// ASSUMED: lens not shown. Zoom 1866.7 (35 mm on a 1920 frame) x K.
var ZC = 1866.7 * K;
function wx(x) { return CX + (x - 960) * K; }
function wy(y) { return CY + (y - 540) * K; }
function wz(z) { return z * K; }

function dist(z) { return z + ZC; }
function worldSize(onscreen, z) { return onscreen * dist(z) / ZC; }
// Put a layer where it appears at on-screen centre (px, py) in the frame at the camera's start pose, at depth z.
function placeAt(layer, px, py, z, onW, imgW) {
  var d = dist(z) / ZC, sc = worldSize(onW, z) / imgW * 100;
  P.tf(layer, "ADBE Position").setValue([CX + (px - CX) * d, CY + (py - CY) * d, z]);
  P.tf(layer, "ADBE Scale").setValue([sc, sc, sc]);
  return sc;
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

// ---- Art: project folder "art 04"
var folder = null, i, it, art = {};
for (i = 1; i <= app.project.numItems; i++) {
  it = app.project.item(i);
  if (it instanceof FolderItem && it.name === "art 04") folder = it;
}
if (!folder) folder = app.project.items.addFolder("art 04");
function art_(name) {
  var j, f;
  for (j = 1; j <= folder.numItems; j++) if (folder.item(j).name === name) return folder.item(j);
  f = app.project.importFile(new ImportOptions(new File(args.art + "/" + name)));
  f.parentFolder = folder;
  return f;
}
function addArt(file, lname) {
  var l = c.layers.add(art_(file));
  l.name = lname;
  l.threeDLayer = true;
  return l;
}

// ---- Sky: far. Depth 2600 (ASSUMED, not shown); 270 % (4374 px wide, 7776 tall, centred y 700) so the plate covers the 3754 x 6674 px the frame spans at that depth (a 240 % plate left a black bar at the bottom).
var SKYZ = 2600;
var sky = addArt("sky.png", "SKY");
P.tf(sky, "ADBE Position").setValue([CX, 700, SKYZ]);
P.tf(sky, "ADBE Scale").setValue([270, 270, 270]);

// ---- Clouds (brief: big top-left 55 % of width, centre 30 %/20 %; low ones 50-60 %, centres 22 %/72 % and 80 %/80 %)
var cb = addArt("cloud-big.png", "CLOUD BIG");
placeAt(cb, 0.30 * 1080, 0.20 * 1920, 1100, 0.55 * 1080, 1024);
var cl = addArt("cloud-low.png", "CLOUD LOW L");
placeAt(cl, 0.22 * 1080, 0.72 * 1920, 900, 0.54 * 1080, 1024);
var cr = addArt("cloud-low.png", "CLOUD LOW R");
var scr = placeAt(cr, 0.80 * 1080, 0.80 * 1920, 100, 0.60 * 1080, 1024);
P.tf(cr, "ADBE Scale").setValue([-scr, scr, scr]);

// ---- The word: 5 letters, white, heavy sans, ~58 % of the width, centred 45 % down.
var WORDZ = 700;
var fonts = ["Montserrat-ExtraBold", "Arial-Black", "ArialBlack", "Impact", "Arial-BoldMT"], fontUsed = "";
for (i = 0; i < fonts.length && !fontUsed; i++) {
  try { if (app.fonts.getFontsByPostScriptName(fonts[i]).length > 0) fontUsed = fonts[i]; } catch (e) {}
}
if (!fontUsed) fontUsed = "Arial-BoldMT";
var word = P.text(c, "ORBIT", { size: 300, font: fontUsed, color: [1, 1, 1], name: "WORD" });
word.threeDLayer = true;
var wr = word.sourceRectAtTime(0, false);
var wantW = worldSize(0.58 * 1080, WORDZ);
var wScale = wantW / wr.width * 100;
var dW = dist(WORDZ) / ZC;
P.tf(word, "ADBE Position").setValue([CX, CY + (0.45 * 1920 - CY) * dW, WORDZ]);
P.tf(word, "ADBE Scale").setValue([wScale, wScale, wScale]);
var capOnScreen = wr.height * wScale / 100 * ZC / dist(WORDZ);

// ---- Figure: nearest; 38 % of the comp height at the start, centre 52 %/62 %, in front of the word.
// Art is 688x1024, its visible bbox 13..635 x 35..982 (948 px tall): size so the visible figure is 730 px.
var FIGZ = 400;
var fig = addArt("figure.png", "FIGURE");
var d = dist(FIGZ) / ZC;
var fsc = worldSize(730, FIGZ) / 948 * 100;
P.tf(fig, "ADBE Position").setValue([CX + (0.52 * 1080 - CX) * d, CY + (0.62 * 1920 - CY) * d, FIGZ]);
P.tf(fig, "ADBE Scale").setValue([fsc, fsc, fsc]);

// ---- Backdrop (steps 7-8): stars.png 1620x2880, anchor at centre, in-point 1;16, layer 1; depth puts the word, figure and
// big cloud in front and the sky behind. Position 960,-812,3723.4 mapped. Scale 200 % (recipe 372 % was for a 2752 px image;
// 200 % of the 1620 px plate is 3240 px wide, covering the view at the cut, with stars about 1x on screen).
var BDZ = wz(3723.4);
var bd = addArt("stars.png", "STARS BACKDROP");
P.tf(bd, "ADBE Anchor Point").setValue([810, 1440, 0]);
P.tf(bd, "ADBE Position").setValue([wx(960), wy(-812), BDZ]);
P.tf(bd, "ADBE Scale").setValue([200, 200, 200]);

var CUT = 1 + 16 / FPS;
bd.inPoint = CUT;
bd.moveToBeginning();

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
var T1 = 11 / FPS, T2 = 3 + 18 / FPS;
var p2 = P.tf(n2, "ADBE Position");
// REBUILD (review: the lift drifted evenly). A third key on null 2 shapes the whip: a long creep out of key 1, a high speed through a
// middle key at frame 50 (just after the cut at 46), then a slow settle into key 3. Tuned by measuring the word's centre per frame
// (word steps in px of the 1920 frame: <=10 until frame 42, 21 at the cut, 36/43/44 at frames 48-50). TUNED values, not the author's.
var TB = 50 / FPS, FRAC = 0.45;
var kA = [wx(960), wy(540), wz(-950)], kC = [wx(960), wy(-886), wz(262)];
var kB = [kA[0] + (kC[0] - kA[0]) * FRAC, kA[1] + (kC[1] - kA[1]) * FRAC, kA[2] + (kC[2] - kA[2]) * FRAC];
p2.setValueAtTime(T1, kA);
p2.setValueAtTime(TB, kB);
p2.setValueAtTime(T2, kC);
var q = P.tf(n2, "ADBE Position"), ki;
for (ki = 1; ki <= 3; ki++) {
  q.setSpatialTangentsAtKey(ki, [0, 0, 0], [0, 0, 0]);   // straight path
  q.setInterpolationTypeAtKey(ki, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
}
ease(q, 1, 0, 33.33, 0, 90);
ease(q, 2, 1450, 10, 1450, 40);
ease(q, 3, 0, 50, 0, 33.33);

return { font: fontUsed, wScale: wScale, cap: capOnScreen, figScale: fsc, comp: c.name, id: c.id, layers: c.numLayers, zoom: ZC, cameraParent: cam.parent.name, null1Parent: n1.parent.name };
