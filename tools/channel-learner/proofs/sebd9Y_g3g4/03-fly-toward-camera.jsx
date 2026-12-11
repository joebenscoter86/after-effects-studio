// Technique 3: subject flies toward the camera (Z keys with a front-loaded ease) + one-node camera pushed by a parent null.
// Art build: backdrop, two cloud banks, a skydiver cut-out and a text word, from PROOF/03/art (args.art).
// VERIFY: setTemporalEaseAtKey on a 3D Position (spatial) property takes an array of ONE KeyframeEase each for in and out.
// VERIFY: KeyframeEase influence floor: 0.1 is accepted (recipe shows 0.01 % in the panel; AE floors at 0.1).
// VERIFY: camera.property("ADBE Camera Options Group").property("ADBE Camera Zoom") is the Zoom.
// VERIFY: setting camera.parent = null-layer keeps the camera's own Position values; position is set after parenting anyway.
// VERIFY: null created by addNull is 3D-able; its Anchor Point is set to [0,0,0] so camera Position [0,0,-zoom] is relative to the null's Position.
// VERIFY: font name args.font || "Arial-Black" exists (not a substitute).
$.evalFile(args.prelude);

var k = 1080 / 1920;            // ASSUMED: the tutorial's 1920x1080 scene is scaled by its width into the 1080-wide tall frame; every length below is x k
var zoom = 2666.7 * k;          // ASSUMED: tutorial lens unknown; AE default 50 mm on a 1920 comp = 2666.7, scaled by k (lesson 70)
var cx = 540, cy = 960;         // picture centre (null rest X, Y)
var c = P.freshComp("03 fly toward camera", 1080, 1920, 29.97, 5.005, [0.04, 0.4, 0.78]);

// ---- art: import into project folder "art 03" (reuse what is there on a re-run)
var folder = null, i, it;
for (i = 1; i <= app.project.numItems; i++) {
  it = app.project.item(i);
  if (it instanceof FolderItem && it.name === "art 03") folder = it;
}
if (!folder) folder = app.project.items.addFolder("art 03");
function art(name) {
  var j, x;
  for (j = 1; j <= app.project.numItems; j++) {
    x = app.project.item(j);
    if (x instanceof FootageItem && x.name === name && x.parentFolder === folder) return x;
  }
  x = app.project.importFile(new ImportOptions(new File(args.art + "/" + name)));
  x.parentFolder = folder;
  return x;
}

// screen (end of the push, camera at Z 0) -> world X/Y for a layer at depth z
function world(sx, sy, z) {
  var sc = zoom / (zoom + z);
  return [cx + (sx - cx) / sc, cy + (sy - cy) / sc];
}
function setPos(l, pos, scale) {
  l.threeDLayer = true;
  P.tf(l, "ADBE Position").setValue(pos);
  if (scale) P.tf(l, "ADBE Scale").setValue(scale);
}

// Sky (far). Oversize so the push never shows an edge: at the start the camera is farthest.
var skyZ = 2400;   // behind the word (word Z is about 1369); the brief's Z 1500 would put the sky in front of the word here
var sky = c.layers.add(art("backdrop.png"));
sky.name = "sky";
setPos(sky, [cx, cy, skyZ], [320, 320, 320]);

// Cloud banks: brief gives the width and centre as seen at rest (end of the push); lay them out from that.
function cloud(file, name, sx, sy, z, wantW) {
  var l = c.layers.add(art(file));
  l.name = name;
  var sc = zoom / (zoom + z);
  var pct = 100 * wantW / sc / 1024;
  var p = world(sx, sy, z);
  setPos(l, [p[0], p[1], z], [pct, pct, pct]);
  return l;
}
cloud("cloud-a.png", "cloud-left", 0.20 * 1080, 0.80 * 1920, 600 * k, 1100);
cloud("cloud-b.png", "cloud-right", 0.75 * 1080, 0.83 * 1920, 400 * k, 900);

// The big white word. Depth chosen so the camera push grows it ~1.2x (recipe): (zoom+push+zw)/(zoom+zw)=1.2
var push = 1020 * k;
var zw = (1.2 * zoom - zoom - push) / (1 - 1.2);
var wsc = zoom / (zoom + zw);
var fontName = args.font || "Arial-Black";
var fontHits = app.fonts.getFontsByPostScriptName(fontName).length;
var word = P.text(c, "FREEFALL", { size: 270, font: fontName, color: [1, 1, 1], name: "word" });
var r = word.sourceRectAtTime(0, false);
var wantW = 0.86 * 1080 / wsc;                 // brief: 86 % of the comp width at the end of the push
var sPct = 100 * wantW / r.width;
var wy = cy + (0.30 * 1920 - cy) / wsc;        // vertical centre 30 % from the top at the end (brief 44 %: at 44 % the 73 %-tall subject's torso hid the whole word; 30 % leaves the helmet over the middle letters only)
setPos(word, [cx, wy + (args.wordDy || 0), zw], [sPct, sPct, sPct]);

// Subject: skydiver, anchor at the torso centre (50 %, 45 % of the image); 73 % of comp height at rest.
var subj = c.layers.add(art("subject.png"));
subj.name = "subject";
var sub = 79.3;  // measured: the cut-out's ink is 62.6 % of the comp height at 68 %; 79.3 % gives the recipe's 73 % (top 23 %, feet 96 %)
subj.threeDLayer = true;
P.tf(subj, "ADBE Anchor Point").setValue([688, 921.6]);
P.tf(subj, "ADBE Scale").setValue([sub, sub, sub]);
var sy = 1010;   // torso anchor Y that puts the ink at 23 %..96 % of the height (measured; the brief's 60 % is the image centre)
var zs0 = 880 * k;
var sp = P.tf(subj, "ADBE Position");
var sx = cx + 30;  // nudged right so the outstretched glove's fingertip is not cut by the left edge
sp.setValueAtTime(0, [sx, sy, zs0]);
sp.setValueAtTime(2.46, [sx, sy, 0]); // the shortened end key, about 2.4-2.5 s (step 9; recipe reads it from the ruler)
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
// sharp peak at the left key: speed 0, influence floor (0.1; the panel shows 0.01 %); right key in-influence 100 (measured fit, see notes)
np.setTemporalEaseAtKey(1, [new KeyframeEase(0, 100)], [new KeyframeEase(0, 0.1)]);
np.setTemporalEaseAtKey(2, [new KeyframeEase(0, 100)], [new KeyframeEase(0, 100)]);

var cam = c.layers.addCamera("camera", [cx, cy]);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(zoom);
cam.parent = nul;
P.tf(cam, "ADBE Position").setValue([0, 0, -zoom]);

return { comp: c.name, id: c.id, layers: c.numLayers, wordZ: zw, wordScalePct: sPct, fontHits: fontHits, textRect: [r.left, r.top, r.width, r.height] };
