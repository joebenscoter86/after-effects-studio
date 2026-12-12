// Technique 10: Motion Blur layer switch on every 3D layer + comp Enable Motion Blur, over a camera pull-out loop. Built on the brief's art.
// args: prelude (path), art (folder with sky.png, meadow.png, statue.png, branch-left.png, branch-right.png, icon-01..12.png), before (true = switches off)
$.evalFile(args.prelude);
var W = 1080, H = 1920, ZOOM = 1800; // zoom is a length; close view = camera 639 forward (statue 1.55x)
var T0 = 1.335, T1 = 2.735;           // pull-out 1;10 .. about 2;22 (recipe: bounded under ~1.5 s)
var c = P.freshComp("10 motion blur final", W, H, 29.97, 5, [0.1, 0.2, 0.1]);
var HOR = 979;                         // horizon at 51 % down

// --- art folder
var artFolder = null, i, it;
for (i = 1; i <= app.project.numItems; i++) {
  it = app.project.item(i);
  if (it instanceof FolderItem && it.name === "art 10") artFolder = it;
}
if (!artFolder) artFolder = app.project.items.addFolder("art 10");
function importArt(name) {
  var j, f;
  for (j = 1; j <= app.project.numItems; j++) {
    f = app.project.item(j);
    if (f instanceof FootageItem && f.parentFolder === artFolder && f.name === name) return f;
  }
  f = app.project.importFile(new ImportOptions(new File(args.art + "/" + name)));
  f.parentFolder = artFolder;
  return f;
}

// place: (sx, sy) = where the layer's anchor sits on screen at the WIDE view; k keeps that screen size at depth z
function place(layer, z, sx, sy, pct) {
  var k = (ZOOM + z) / ZOOM;
  layer.threeDLayer = true;
  P.tf(layer, "ADBE Position").setValue([W / 2 + (sx - W / 2) * k, H / 2 + (sy - H / 2) * k, z]);
  var s = (pct || 100) * k;
  P.tf(layer, "ADBE Scale").setValue([s, s, s]);
}
function rectShape(x1, y1, x2, y2) {
  var s = new Shape();
  s.vertices = [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
  s.closed = true;
  return s;
}
function addMask(layer, shape, feather, inverted) {
  layer.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
  var m = layer.property("ADBE Mask Parade").property(1);
  m.property("ADBE Mask Shape").setValue(shape);
  m.property("ADBE Mask Feather").setValue([feather, feather]);
  if (inverted) m.inverted = true;
}
function dirBlur(layer, dir, len) {
  var e = P.effect(layer, "ADBE Motion Blur"); // Directional Blur
  e.property("Direction").setValue(dir);
  e.property("Blur Length").setValue(len);
}

var mbLayers = [];

// sky (far)
var sky = c.layers.add(importArt("sky.png")); sky.name = "Sky";
place(sky, 1500, W / 2, 960, 118);
mbLayers.push(sky);

// meadow: horizon at row 761 of the file (39.6 %); scaled 120 %, moved so the horizon lands at 51 %
var mead = c.layers.add(importArt("meadow.png")); mead.name = "Meadow";
place(mead, 400, W / 2, HOR + (960 - 761) * 1.2, 120);
dirBlur(mead, -20, 48); // streaks come from the blur work (recipe 09 look), not from the shutter
mbLayers.push(mead);

// headline: two text layers (line 2 big, line 1 small), Montserrat ExtraBold, behind the statue
var FONT = "Montserrat-ExtraBold";
var KH = (ZOOM + 300) / ZOOM;
function line(txt, sz) {
  var l = P.text(c, txt, { size: sz, font: FONT, color: [1, 1, 1] });
  return l;
}
var h2 = line("BLUR", 100);
var r = h2.sourceRectAtTime(0, false);
var sz2 = 100 * (0.8 * W) / r.width;
h2 = (function () { h2.remove(); return line("BLUR", sz2); })();
var r2 = h2.sourceRectAtTime(0, false);
h2.name = "Headline line 2";
place(h2, 300, W / 2, HOR - r2.height / 2, 100);
var h1 = line("MOTION", 66);
var r1 = h1.sourceRectAtTime(0, false);
h1.name = "Headline line 1";
place(h1, 300, W / 2 - 0.4 * W + r1.width / 2 + 4, HOR - r2.height - 26 - r1.height / 2, 100); // left edge flush with line 2
mbLayers.push(h1); mbLayers.push(h2);
var headInfo = { font: h2.property("ADBE Text Properties").property("ADBE Text Document").value.font, w2: r2.width, h2: r2.height, h1: r1.height, sz2: sz2 };

// blur band (recipe 09): 2D adjustment layer above headline and meadow, below the statue and icons
var band = c.layers.addSolid([1, 1, 1], "Blur band", W, H, 1, c.duration);
band.adjustmentLayer = true;
var fb = P.effect(band, "Fast Box Blur");
fb.property("Blur Radius").setValue(3.1);
fb.property("Iterations").setValue(3);
fb.property("Blur Dimensions").setValue(1);
fb.property("Repeat Edge Pixels").setValue(1);
addMask(band, rectShape(0, 800, W, 1180), 120, false);
mbLayers.push(band);

// statue: figure bbox x150-635 of 752 (485 wide) -> 30 % of comp width = 324 px: scale 66.8 %; head top (file y 12) at 28 % down
var st = c.layers.add(importArt("statue.png")); st.name = "Statue";
var sc = 324 / 485;
place(st, 0, 529 - 16 * sc, 0.28 * H - 12 * sc + 672 * sc, sc * 100);
addMask(st, rectShape(-100, -100, 900, 1230), 160, false); // robe dissolves into the grass: the file's figure ends above the frame bottom
mbLayers.push(st);

// icons: twelve, one row, centre 66 % down, in point 1;10
var icons = [];
var PITCH = 72, X0 = W / 2 - 6 * PITCH;
for (i = 0; i < 12; i++) {
  var n = (i < 9 ? "0" : "") + (i + 1);
  var ic = c.layers.add(importArt("icon-" + n + ".png")); ic.name = "Icon " + n;
  place(ic, -200, X0 + PITCH * (i + 0.5), 0.66 * H, 68);
  ic.inPoint = T0;
  mbLayers.push(ic);
}

// branches, nearest: blurred copy + sharper lower tips
function branch(name, file, anchor, sx, dir, tipY) {
  var b = c.layers.add(importArt(file)); b.name = name;
  P.tf(b, "ADBE Anchor Point").setValue(anchor);
  place(b, -300, sx, 0, 62);
  var tip = b.duplicate(); tip.name = name + " tips";
  P.effect(b, "ADBE Gaussian Blur 2").property("Blurriness").setValue(20);
  dirBlur(b, dir, 40);
  addMask(tip, rectShape(0, tipY, 1024, 900), 140, false);
  P.effect(tip, "ADBE Gaussian Blur 2").property("Blurriness").setValue(2.5);
  mbLayers.push(b); mbLayers.push(tip);
  return b;
}
branch("Branch L", "branch-left.png", [0, 0], 0, 6, 470);
branch("Branch R", "branch-right.png", [1024, 0], W, 146, 520);

// camera on a parented null pair
var outer = c.layers.addNull(); outer.name = "camera outer null"; outer.threeDLayer = true;
var inner = c.layers.addNull(); inner.name = "camera inner null"; inner.threeDLayer = true;
outer.enabled = false; inner.enabled = false;
var cam = c.layers.addCamera("Camera", [W / 2, H / 2]);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
P.tf(outer, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(inner, "ADBE Anchor Point").setValue([0, 0, 0]);
cam.parent = inner;
inner.parent = outer;
P.tf(inner, "ADBE Position").setValue([0, 0, 0]);
P.tf(cam, "ADBE Position").setValue([0, 0, -ZOOM]);
mbLayers.push(outer); mbLayers.push(inner);

// move: close (camera forward 639, 197 px low so the head reaches the top edge) held to 1;10, pull-out to wide, hold, small drift 3.1-3.9 s
var pos = P.tf(outer, "ADBE Position");
var times = [0, T0, T1, 3.1, 3.9];
var vals = [[540, 1157, 639], [540, 1157, 639], [540, 960, 0], [540, 960, 0], [528, 938, 0]];
var infl = [[33, 33], [21, 21], [37, 37], [33, 33], [33, 33]];
var n2;
for (n2 = 0; n2 < times.length; n2++) pos.setValueAtTime(times[n2], vals[n2]);
for (n2 = 1; n2 <= times.length; n2++) {
  pos.setInterpolationTypeAtKey(n2, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
  pos.setTemporalEaseAtKey(n2, [new KeyframeEase(0, infl[n2 - 1][0])], [new KeyframeEase(0, infl[n2 - 1][1])]);
}

// vignette + grade on top (no motion blur switch)
var vig = P.solid(c, "Vignette", [0, 0, 0], W, H);
addMask(vig, rectShape(120, 200, W - 120, H - 200), 400, true);
P.tf(vig, "ADBE Opacity").setValue(55);
var grade = c.layers.addSolid([1, 1, 1], "Grade", W, H, 1, c.duration);
grade.adjustmentLayer = true;
var tn = P.effect(grade, "ADBE Tint");
tn.property("Map Black To").setValue([0.02, 0.1, 0.14]);
tn.property("Map White To").setValue([1, 1, 0.96]);
tn.property("Amount to Tint").setValue(22);

// THE TECHNIQUE: Motion Blur switch on every 3D layer (not the camera, not the two top adjustment layers), then the comp button.
if (!args.before) {
  for (i = 0; i < mbLayers.length; i++) mbLayers[i].motionBlur = true;
}
c.motionBlur = true;
c.shutterAngle = 180;
c.shutterPhase = -90;
c.workAreaStart = 0;
c.workAreaDuration = 4.404;

return { comp: c.name, id: c.id, layers: c.numLayers, motionBlurLayers: mbLayers.length, head: headInfo, camZoom: ZOOM, fonts: headInfo.font };
