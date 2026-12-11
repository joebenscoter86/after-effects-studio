// Technique 06: handheld sway = wiggle(0.5, 8) on a two-node camera's Point of Interest. Built on the brief's art.
// args: prelude (path), artDir (folder holding the 06 art files), before (optional: true switches the shake off)
// Scale: the recipe's comp is 1920 wide with Zoom 1866.7 and amplitude 8; this frame is 1080 wide, so
// Zoom = 1866.7 * 1080/1920 = 1050 and amplitude = 8 * 0.5625 = 4.5 (the same 0.25 degree swing).
$.evalFile(args.prelude);
var W = 1080, H = 1920, D = 1050;
var c = P.freshComp("06 handheld camera wiggle", W, H, 24, 5, [0.05, 0.03, 0.08]);

var folder = null, i;
for (i = 1; i <= app.project.numItems; i++) {
  if (app.project.item(i) instanceof FolderItem && app.project.item(i).name === "art 06") folder = app.project.item(i);
}
if (!folder) folder = app.project.items.addFolder("art 06");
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
function fz(z) { return D / (D + z); }
// Put the layer's anchor at frame point (ax, ay) as seen at rest, at depth z, with apparent size pct (percent of file size).
function place(l, anchor, ax, ay, z, pct) {
  var F = fz(z), s = pct / F;
  l.threeDLayer = true;
  P.tf(l, "ADBE Anchor Point").setValue(anchor);
  P.tf(l, "ADBE Position").setValue([540 + (ax - 540) / F, 960 + (ay - 960) / F, z]);
  P.tf(l, "ADBE Scale").setValue([s, s, s]);
}
function img(file, name, anchor, ax, ay, z, pct) {
  var l = c.layers.add(art(file));
  l.name = name;
  place(l, anchor, ax, ay, z, pct);
  return l;
}

// Back to front (the first layer added sits on top, so add front to back).
img("car.png", "Car", [1016, 1796], 1200, 2016, -150, 50.5);
img("scooter.png", "Scooter", [1012, 2034], 700, 1843, 0, 30.8);
img("figure.png", "Figure", [711, 2663], 454, 1786, 100, 39.8);
img("palm.png", "Palm", [748, 2688], 151, 1536, 250, 41.5);

// Road: plain solid 79-100 % of height, gradient, plus a thin lane line at 88 %.
var lane = P.solid(c, "Lane line", [0.93, 0.9, 0.85], 1200, 4);
place(lane, [600, 2], 540, 0.88 * H, 500, 100);
var road = P.solid(c, "Road", [0.16, 0.13, 0.19], 1200, 520);
place(road, [600, 0], 540, 0.79 * H, 500, 100);
var rp = P.effect(road, "ADBE Ramp");
rp.property("Start of Ramp").setValue([600, 0]);
rp.property("Start Color").setValue([0.165, 0.133, 0.188]);
rp.property("End of Ramp").setValue([600, 520]);
rp.property("End Color").setValue([0.106, 0.086, 0.149]);

// Backing behind the barrier: the cut-out leaves a see-through gap between guardrail and concrete.
var back = P.solid(c, "Barrier backing", [0.2, 0.16, 0.22], 1200, 300);
place(back, [600, 0], 540, 1290, 520, 100);
img("barrier.png", "Barrier", [752, 1344], 540, 960, 500, 72);
img("viaduct.png", "Viaduct", [1024, 1376], 540, 0.62 * H, 800, 71.2);
var sk = img("skyline.png", "Skyline", [752, 2688], 540, 0.62 * H, 1100, 86.2);
sk.opacity = 85;
var bl = P.effect(sk, "ADBE Gaussian Blur 2");
bl.property("Blurriness").setValue(0.8);
img("sky.png", "Sky", [752, 1344], 540, 960, 1500, 100);

// The scene's own move: a null that drifts and loops; the camera is parented to it.
var mv = c.layers.addNull(5);
mv.name = "camera move";
mv.threeDLayer = true;
P.tf(mv, "ADBE Position").setValue([0, 0, 0]);
// SUBSTITUTE: the earlier techniques' parallax loop, as a slow looping sine drift on the null.
P.tf(mv, "ADBE Position").expression = "[Math.sin(time*Math.PI*2/5)*60, Math.cos(time*Math.PI*2/5)*20, 0]";

var cam = c.layers.addCamera("camera", [W / 2, H / 2]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(D);
P.tf(cam, "ADBE Position").setValue([W / 2, H / 2, -D]);
P.tf(cam, "ADBE Anchor Point").setValue([W / 2, H / 2, 0]);
cam.parent = mv;

// The technique. TECH switch: a null the expression reads, so "before" is one switch.
var sw = c.layers.addNull(5);
sw.name = "TECH shake switch";
sw.enabled = !(args.before === true);
P.tf(cam, "ADBE Anchor Point").expression =
  'thisComp.layer("TECH shake switch").enabled ? wiggle(0.5,4.5) : value;';

return { comp: c.name, id: c.id, layers: c.numLayers };
