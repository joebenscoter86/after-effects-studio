// Technique 5: camera flyover over flat layers with animated depth of field, vignette and forced motion blur.
// VERIFY: camera property match names "ADBE Camera Options Group", "ADBE Camera Depth of Field", "ADBE Camera Focus Distance", "ADBE Camera Aperture", "ADBE Camera Blur Level", "ADBE Iris Shape"
// VERIFY: Iris Shape enum number for Fast Rectangle (assumed 1; menu order Fast Rectangle, Triangle, Square, Pentagon ...)
// VERIFY: comp.layers.addCamera("Camera 1", [x, y]) makes a Two-Node camera (autoOrient to POI) and returns a CameraLayer
// VERIFY: camera.property("ADBE Transform Group").property("ADBE Anchor Point") exists; Zoom at "ADBE Camera Zoom" under "ADBE Camera Options Group"
// VERIFY: P.effect(layer, "CC Vignette") and "CC Force Motion Blur" accept the display names (else use match names CC Vignette / CC Force Motion Blur)
// VERIFY: CC Vignette property display names "Amount", "Angle of View", "Center", "Pin High"; Pin High may be named "Pin Highlights"
// VERIFY: CC Force Motion Blur property display names "Motion Blur Samples", "Override Shutter Settings", "Shutter Angle", "Shutter Phase"
// VERIFY: KeyframeEase / setTemporalEaseAtKey on the spatial camera Position and Point of Interest takes a one-element array
// VERIFY: addSolid(...) then layer.adjustmentLayer = true makes the solid an adjustment layer
// VERIFY: the screen image path: args.art (full file) or args.artDir + "/screens/claude-tailor-answer.png"; 2736 x 1578
// VERIFY: masks on a 3D precomp layer follow the layer in 3D (expected)
// ASSUMED: comp 60 fps (the recipe's time display is at 60 fps); 5 s long, camera move 0 to 4 s, then holds
// ASSUMED: camera Zoom 1500 px = the recipe's 39.6 degrees horizontal field of view in a 1080-wide comp (recipe: 2666.7 px in 1920 wide)
// ASSUMED: aperture 160 px at start (recipe 282.3 px at 2666.7 zoom, scaled by 1500 / 2666.7), 120 px at end (recipe gives no end value)
// ASSUMED: start and end camera Position / Point of Interest values (recipe gives the recipe's end values for a 1920x1080 scene, not usable here); path is a slanted drift
// ASSUMED: piece depths (z) so that focus has something to separate; piece boxes read off the screen by eye, as in technique 1
// ASSUMED: Focus Distance keyed 0 s on the "compare and match" piece, 4 s on "answer opening"
// SUBSTITUTE: orbit tool -> keys on camera Position and Point of Interest
// SUBSTITUTE: Typewriter preset on new text (steps 1-2) is left out: it is technique 04's job, and the Claude screen has no line to retype here
$.evalFile(args.prelude);

var GROUND = [0, 0, 0];  // third build: ground taken to black (review: reference ground Y 0-5)
var artPath = args.art || (args.artDir + "/screens/claude-tailor-answer.png");
var S = 1920 / 1578;
var CX = 1004, CY = 789;
function toComp(x, y) { return [(x - CX) * S + 540, (y - CY) * S + 960]; }
function dist(a, b) { var dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2]; return Math.sqrt(dx * dx + dy * dy + dz * dz); }

// name, left, top, right, bottom (screen px), z in comp
var PIECES = [
  ["prompt bubble", 726, 137, 1409, 441, -700],
  ["used docs card", 598, 491, 1409, 639, 0],
  ["answer opening", 605, 675, 1357, 761, 0],
  ["compare and match", 598, 781, 1409, 1178, 0],
  ["gaps heading", 605, 1199, 1190, 1243, 600],
  ["reply box", 598, 1410, 1409, 1498, 900]
];

var sc = P.freshComp("05 screen", 1080, 1920, 60, 5, GROUND);
var f = app.project.importFile(new ImportOptions(new File(artPath)));
var img = sc.layers.add(f);
img.name = "screen image";
var lv = P.effect(img, "ADBE Easy Levels2");
lv.property("Input Black").setValue(0.098);  // chat ground 25/255 -> 0
P.tf(img, "ADBE Anchor Point").setValue([CX, CY]);
P.tf(img, "ADBE Position").setValue([540, 960]);
P.tf(img, "ADBE Scale").setValue([S * 100, S * 100]);

var c = P.freshComp("05 camera flyover", 1080, 1920, 60, 5, GROUND);

// Layers: build the masked pieces first (bottom of stack later via moveToEnd)
var base = c.layers.add(sc);
base.name = "piece";
var i, sh, a, b, m;
for (i = 0; i < PIECES.length; i++) {
  base.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
  m = base.property("ADBE Mask Parade").property(i + 1);
  m.name = "Mask " + PIECES[i][0];
  sh = new Shape();
  a = toComp(PIECES[i][1], PIECES[i][2]);
  b = toComp(PIECES[i][3], PIECES[i][4]);
  sh.vertices = [[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]];
  sh.closed = true;
  base.property("ADBE Mask Parade").property(i + 1).property("ADBE Mask Shape").setValue(sh);
  base.property("ADBE Mask Parade").property(i + 1).maskMode = MaskMode.NONE;
}
var layers = [base];
for (i = 1; i < PIECES.length; i++) layers.push(base.duplicate());
var centres = [];
for (i = 0; i < layers.length; i++) {
  layers[i].name = PIECES[i][0];
  layers[i].property("ADBE Mask Parade").property(i + 1).maskMode = MaskMode.ADD;
  layers[i].threeDLayer = true;
  P.tf(layers[i], "ADBE Position").setValue([540, 960, PIECES[i][5]]);
  a = toComp(PIECES[i][1], PIECES[i][2]);
  b = toComp(PIECES[i][3], PIECES[i][4]);
  centres.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, PIECES[i][5]]);
}

// Ground plane behind everything so the camera never sees a hole
var bg = P.solid(c, "ground plane", GROUND, 9000, 9000);
bg.threeDLayer = true;
P.tf(bg, "ADBE Position").setValue([540, 960, 700]);
bg.moveToEnd();

// Camera
var cam = c.layers.addCamera("TECH camera", [540, 960]);
// fourth build: lens narrowed to the reference's ~23 deg vertical view (Zoom 4700), camera backed off K times along the same lines (same angles)
var K = 4700 / 1500;
var camPos0 = [560 + 140 * K, 1000 + 120 * K, -1500 * K], camPos1 = [540 + 549 * K, 1300 + 215 * K, -1433 * K];
var poi0 = [560, 1000, 0], poi1 = [540, 1300, 0];
P.tf(cam, "ADBE Position").setValueAtTime(0, camPos0);
P.tf(cam, "ADBE Position").setValueAtTime(4, camPos1);
P.tf(cam, "ADBE Anchor Point").setValueAtTime(0, poi0);
P.tf(cam, "ADBE Anchor Point").setValueAtTime(4, poi1);
var ease = [new KeyframeEase(0, 40)];
for (i = 1; i <= 2; i++) {
  P.tf(cam, "ADBE Position").setTemporalEaseAtKey(i, ease, ease);
  P.tf(cam, "ADBE Anchor Point").setTemporalEaseAtKey(i, ease, ease);
}

var opt = cam.property("ADBE Camera Options Group");
opt.property("ADBE Camera Zoom").setValue(4700);
opt.property("ADBE Camera Depth of Field").setValue(1);
var fd0 = dist(camPos0, centres[3]);
var fd1 = dist(camPos1, centres[2]);
opt.property("ADBE Camera Focus Distance").setValueAtTime(0, fd0);
opt.property("ADBE Camera Focus Distance").setValueAtTime(4, fd1);
opt.property("ADBE Camera Aperture").setValueAtTime(0, 300 * K);  // blur per aperture falls as 1/K when distances scale, z spread kept
opt.property("ADBE Camera Aperture").setValueAtTime(4, 260 * K);
opt.property("ADBE Camera Blur Level").setValue(100);
opt.property("ADBE Iris Shape").setValue(1);

// Finish: vignette, then forced motion blur on top
var vg = P.solid(c, "TECH vignette", [0, 0, 0], 1080, 1920);
vg.adjustmentLayer = true;
var v = P.effect(vg, "CC Vignette");
v.property("Amount").setValue(100);
v.property("Angle of View").setValue(45);
v.property("Center").setValue([540, 960]);
v.property("Pin Highlights").setValue(0);

var mb = P.solid(c, "TECH motion blur", [0, 0, 0], 1080, 1920);
mb.adjustmentLayer = true;
var e = P.effect(mb, "CC Force Motion Blur");
e.property("Motion Blur Samples").setValue(8);
e.property("Override Shutter Settings").setValue(1);
e.property("Shutter Angle").setValue(180);
e.property("Shutter Phase").setValue(0);

return { comp: c.name, id: c.id, layers: c.numLayers, focus0: fd0, focus1: fd1 };
