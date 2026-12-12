// Technique 5: extra 3D props at different depths, then a camera rig slid sideways with a pingpong loop. Built on the brief's art.
// args: prelude (path), artDir (folder holding the 05 art files)
// Geometry: "block" = the tutorial's 1920 x 1080 picture. In the 1080 x 1920 frame the block sits at the bottom (top y 840) and is panned left by 420,
// so block point (bx, by) appears at frame (bx - 420, 840 + by).
// Depth: camera Zoom D = 353 (tutorial, derived from the played car shift 61 px vs rig sweep 44 px at Z -100) x 0.5625 = 200. A layer at Z shifts F = D/(D+Z) x the rig sweep.
// Each layer's Scale = its apparent scale / F so it looks the same size at rest whatever its depth.
$.evalFile(args.prelude);

var K = 0.5625;
var D = 200;
var FPS = 24;
var KEYF = 66;           // 82 frames at 29.97 fps = 2.74 s -> 66 frames at 24
var KEYT = KEYF / FPS;
var OX = -420, OY = 840;

function fz(z) { return D / (D + z); }
// world Position for a layer whose anchor should appear at frame point (ax, ay) when the camera is at rest
function lpos(ax, ay, z) {
  var F = fz(z);
  return [540 + (ax - 540) / F, 960 + (ay - 960) / F, z];
}
function bpt(bx, by) { return [bx + OX, by + OY]; }

// ---- art
var folder = null, i;
for (i = 1; i <= app.project.numItems; i++) {
  if (app.project.item(i) instanceof FolderItem && app.project.item(i).name === "art 05") folder = app.project.item(i);
}
if (!folder) folder = app.project.items.addFolder("art 05");
function art(name) {
  var j, it;
  for (j = 1; j <= app.project.numItems; j++) {
    it = app.project.item(j);
    if (it instanceof FootageItem && it.name === name && it.parentFolder === folder) return it;
  }
  var f = app.project.importFile(new ImportOptions(new File(args.artDir + "/" + name)));
  f.parentFolder = folder;
  return f;
}

function place(l, anchor, ax, ay, z, apparentPct) {
  var F = fz(z);
  var s = apparentPct / F;
  l.threeDLayer = true;
  P.tf(l, "ADBE Anchor Point").setValue(anchor);
  P.tf(l, "ADBE Position").setValue(lpos(ax, ay, z));
  P.tf(l, "ADBE Scale").setValue([s, s, s]);
}

var c = P.freshComp("05 depth props camera parallax", 1080, 1920, FPS, 5.5, [0.1, 0.05, 0.12]);
var pre = P.freshComp("05 bridge pre", 1920, 1080, FPS, 5.5, [0, 0, 0]);
pre.parentFolder = folder;

// ---- Bridge pre-comp (block size): bridge plate at 143 %, two trams at 61 % carrying their own keys and loop
var lb = pre.layers.add(art("bridge.png"));
lb.name = "bridge";
P.tf(lb, "ADBE Position").setValue([960, 540]);
P.tf(lb, "ADBE Scale").setValue([142.86, 142.86]);
var ta = pre.layers.add(art("train-a.png"));
ta.name = "train 1";
P.tf(ta, "ADBE Scale").setValue([61, 61]);
var tb = pre.layers.add(art("train-b.png"));
tb.name = "train 2";
P.tf(tb, "ADBE Scale").setValue([61, 61]);
// left train's right end at 870, right train's left end at 1016 (recipe), wheels on the track at block y 430
var ax0 = 870 - 396, bx0 = 1016 + 396;
var p1 = P.tf(ta, "ADBE Position");
p1.setValueAtTime(0, [ax0, 430 - 137]);
p1.setValueAtTime(KEYT, [ax0 + 12.7, 430 - 137]);
var p2 = P.tf(tb, "ADBE Position");
p2.setValueAtTime(0, [bx0, 430 - 134]);
p2.setValueAtTime(KEYT, [bx0 - 14, 430 - 134]);
var ease = new KeyframeEase(0, 33.3);
p1 = P.tf(pre.layer("train 1"), "ADBE Position");
p1.setTemporalEaseAtKey(1, [ease], [ease]);
p1.setTemporalEaseAtKey(2, [ease], [ease]);
p1.expression = "loopOut('pingpong')";
p2 = P.tf(pre.layer("train 2"), "ADBE Position");
p2.setTemporalEaseAtKey(1, [ease], [ease]);
p2.setTemporalEaseAtKey(2, [ease], [ease]);
p2.expression = "loopOut('pingpong')";

// ---- Main comp
var rig = c.layers.addNull(c.duration);
rig.name = "TECH cam control 1";
rig.threeDLayer = true;
P.tf(rig, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(rig, "ADBE Position").setValue([540, 960, 0]);

// sky: far back, 10 % oversize so the slide never shows an edge
var sky = c.layers.add(art("sky.png"));
sky.name = "sky";
place(sky, [376, 672], 540, 960, 470, 144 * 1.1);

var br = c.layers.add(pre);
br.name = "bridge + trains";
place(br, [960, 540], 540, 840 + 540, 330, 100);

var tree = c.layers.add(art("tree.png"));
tree.name = "TECH tree";
place(tree, [106, 1000], 60, 1575, 295, 130 * fz(295));   // recipe Scale 130 % at Z 295 (Zs scaled by 0.5625) kept as given: layer Scale 130
P.tf(tree, "ADBE Scale").setValue([130, 130, 130]);
var bend = P.effect(tree, "CC Bend It");
bend = tree.property("ADBE Effect Parade").property(bend.propertyIndex);
bend.property("Start").setValue([106, 1000]);
bend.property("End").setValue([106, 60]);
bend.property("Bend").setValueAtTime(0, 0);
bend.property("Bend").setValueAtTime(39 / FPS, 25);   // ASSUMED value; recipe gives key frames only
bend.property("Bend").expression = "loopOut('pingpong')";

var road = c.layers.add(art("road.png"));
road.name = "road";
place(road, [672, 376], 540, 840 + 540, 164, 142.86);

var fig = c.layers.add(art("figure.png"));
fig.name = "figure";
place(fig, [308, 1000], 225, 1790, 133, 60);

var car = c.layers.add(art("car.png"));
car.name = "TECH car";
place(car, [584, 440], 930, 1824, -56, 66.8);

// ---- Camera on the rig
var cam = c.layers.addCamera("Camera 1", [540, 960]);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(D);
cam.parent = rig;
P.tf(cam, "ADBE Position").setValue([0, 0, -D]);

// ---- Rig keys: frame 0 shifted 25 px (recipe 44 of 1920 -> 25 of 1080), frame 66 at rest, Easy Ease, then the loop
var rp = P.tf(rig, "ADBE Position");
rp.setValueAtTime(0, [565, 960, 0]);
rp.setValueAtTime(KEYT, [540, 960, 0]);
rp = P.tf(rig, "ADBE Position");
rp.setTemporalEaseAtKey(1, [ease], [ease]);
rp.setTemporalEaseAtKey(2, [ease], [ease]);
rp.expression = "loopOut('pingpong')";

return { comp: c.name, id: c.id, layers: c.numLayers };
