// Technique 09: choppy jittering grain overlay (Overlay, 30 %, 3D, posterizeTime(8) + wiggle(10,100)) in front of a 3D scene. Built on the brief's art.
// args: prelude (path), artDir (folder holding the 09 art files)
// Run 2 (art): scene is backdrop.png + boat.png; grain.png is the real texture (no Fractal Noise stand-in).
$.evalFile(args.prelude);
var FPS = 24, Zc = -1500, ZOOM = 1500;
function fz(z) { return ZOOM / (z - Zc); }           // screen scale of a layer at depth z
function lpos(ax, ay, z) { var F = fz(z); return [540 + (ax - 540) / F, 960 + (ay - 960) / F, z]; }

var folder = null, i;
for (i = 1; i <= app.project.numItems; i++) {
  if (app.project.item(i) instanceof FolderItem && app.project.item(i).name === "art 09") folder = app.project.item(i);
}
if (!folder) folder = app.project.items.addFolder("art 09");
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

var c = P.freshComp("09 grain overlay", 1080, 1920, FPS, 5, [0.05, 0.05, 0.08]);
var cam = c.layers.addCamera("Camera", [540, 960]);
P.tf(cam, "ADBE Position").setValue([540, 960, Zc]);
// POI stays at the comp centre (z 0) from addCamera; the camera group has no "ADBE Point of Interest" under Transform here
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);

var bg = c.layers.add(art("backdrop.png"));
bg.name = "scene-back";
bg.threeDLayer = true;
P.tf(bg, "ADBE Position").setValue([540, 960, 1500]);
P.tf(bg, "ADBE Scale").setValue([200, 200, 200]);

var boat = c.layers.add(art("boat.png"));
boat.name = "boat-near";
boat.threeDLayer = true;
var zb = -200, sb = 55 / fz(zb) ;           // 55 % on screen
P.tf(boat, "ADBE Position").setValue(lpos(378, 1382, zb));
P.tf(boat, "ADBE Scale").setValue([sb, sb, sb]);

// Run 3: the grain image tiled in a precomp so its dots land at about 4 px on screen (the review measured 10.4 px at one tile)
var PITCH_SCALE = 0.527;                      // grain.png shown at 52.7 % of native: 7.4 px native pitch -> 3.9 px
var tw = 1512, th = 2688;                     // 1.4x the comp, so the wiggle never shows an edge
var c0 = c;
var tile = P.freshComp("09 grain tile", tw, th, FPS, 5, [0.5, 0.5, 0.5]);
var gi = tile.layers.add(art("grain.png"));
gi.name = "grain image";
P.tf(gi, "ADBE Scale").setValue([PITCH_SCALE * 100, PITCH_SCALE * 100]);
var mt = gi.property("ADBE Effect Parade").addProperty("ADBE Tile");
var mtInfo = [], k;
for (k = 1; k <= mt.numProperties; k++) mtInfo.push(mt.property(k).matchName + "|" + mt.property(k).name);
for (k = 1; k <= mt.numProperties; k++) { if (mt.property(k).name === "Output Width") mt.property(k).setValue(300); if (mt.property(k).name === "Output Height") mt.property(k).setValue(300); }
c = c0;
var g1 = c.layers.add(tile);
g1.name = "TECH grain";
g1.blendingMode = BlendingMode.OVERLAY;
P.tf(g1, "ADBE Opacity").setValue(30);
g1.threeDLayer = true;
var zg = -600, sg = 100 / fz(zg);            // precomp pixels land 1:1 on screen
var pos = P.tf(g1, "ADBE Position");
pos.setValue([540, 960, zg]);
P.tf(g1, "ADBE Scale").setValue([sg, sg, sg]);
pos.expression = "posterizeTime(8)\nwiggle(10,100)";
g1.moveToBeginning();
return { comp: c.name, id: c.id, layers: c.numLayers, boatScale: sb, grainScale: sg, mt: mtInfo };
