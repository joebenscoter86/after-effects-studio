// Technique 08 (art build): grade adjustment layer + edge-only spin blur + colour fringes on stacked adjustment layers.
// args: prelude, art (folder with backdrop.png, statue.png, grass-fore.png, branch-top.png), spin (default 4), font (optional), before (true: both adjustment layers off)
// Changes from the blind script (08-grade-and-vignette-first.jsx):
//  - art from the brief replaces shape stand-ins; layer order and names per brief (Backdrop, Statue, Grass L, Grass R, Branch, Branch L, Title, Effects, Color)
//  - Radial Blur DOES have Random Seed ("ADBE Radial Blur-0006"); set to 0 per recipe
//  - VR Chromatic Aberrations has no "Amount": properties are Aberration (Red)/(Green)/(Blue) (match names "Mettle SkyBox Chromatic Aberrat-0004/5/6")
//  - Lumetri "Shadow Tint" does not exist (wheels are inside a blob): Shadow tint stand-in is Color Balance (ADBE Color Balance 2) on the Color layer; Lumetri Contrast stands in for the S curve
$.evalFile(args.prelude);
var W = 1080, H = 1920;
var c = P.freshComp("08 grade and vignette", W, H, 24, 4, [0, 0, 0]);

var artFolder = null, i;
for (i = 1; i <= app.project.numItems; i++) {
  if (app.project.item(i) instanceof FolderItem && app.project.item(i).name === "art 08") artFolder = app.project.item(i);
}
if (!artFolder) artFolder = app.project.items.addFolder("art 08");
function importArt(name) {
  var it, k;
  for (k = 1; k <= app.project.numItems; k++) {
    it = app.project.item(k);
    if (it instanceof FootageItem && it.parentFolder === artFolder && it.name === name) return it;
  }
  it = app.project.importFile(new ImportOptions(new File(args.art + "/" + name)));
  it.parentFolder = artFolder;
  return it;
}
// art is 752 x 1344; 143.6 % gives 1080 x 1930
var S = 143.6;
function place(name, layerName, anchorY, posY, sx, sy, anchorX, posX) {
  var l = c.layers.add(importArt(name));
  l.name = layerName;
  var t = l.property("ADBE Transform Group");
  t.property("ADBE Anchor Point").setValue([anchorX === undefined ? 376 : anchorX, anchorY]);
  t.property("ADBE Position").setValue([posX === undefined ? 540 : posX, posY]);
  t.property("ADBE Scale").setValue([sx, sy]);
  return l;
}
// built top-down as the brief's order is bottom-up: add bottom first (new layers land on top)
place("backdrop.png", "Backdrop", 672, 960, S, S);
// statue content spans y 30-1279 of the art: anchor on the plinth bottom (1279), 125 % so a title fits above the antlers
place("statue.png", "Statue", 1279, H, 125, 125);
// grass sits 110 px below the frame bottom (brief: bottom-aligned) so the plinth is not buried and the base still reaches the bottom edge
place("grass-fore.png", "Grass L", 1344, H + 110, -S, S);
place("grass-fore.png", "Grass R", 1344, H + 110, S, S);
// the art hangs from the top-left and spans the full width: at 144 % it hid the statue, so each branch is a corner piece (brief: composition wins)
place("branch-top.png", "Branch L", 0, 0, 45, 45, 0, 0);
place("branch-top.png", "Branch", 0, 0, -60, 60, 0, W);
var title = P.text(c, "STAY SHARP", { size: 115, name: "Title", pos: [540, 200], font: args.font || "Montserrat-ExtraBold" });

// white title on a cloud needs a soft shadow to stay readable
var ds = P.effect(title, "ADBE Drop Shadow");
ds.property("Opacity").setValue(115);
ds.property("Distance").setValue(6);
ds.property("Softness").setValue(24);

// Effects layer (below Color)
var fx = c.layers.addSolid([1, 1, 1], "Effects", W, H, 1, c.duration);
fx.adjustmentLayer = true;
var rb = P.effect(fx, "ADBE Radial Blur");
// ASSUMED: spin 4 (recipe 2.0 gives ~38 px at the lower corners; the picture shows 100-150 px on 1920 wide, 56-84 px on 1080)
rb.property("Amount").setValue(args.spin || 4);
rb.property("Type").setValue(1);
rb.property("Center").setValue([W / 2, H / 2]);
rb.property("Antialiasing (Best Quality)").setValue(1);
rb.property("Random Seed").setValue(0);
// stand-in for the free RGB-split plugin: stock VR Chromatic Aberrations (red and blue; green left at 0)
var ca = P.effect(fx, "Mettle SkyBox Chromatic Aberrat");
ca.property("Aberration (Red)").setValue(args.abr || 25);
ca.property("Aberration (Green)").setValue(0);
ca.property("Aberration (Blue)").setValue(-(args.abr || 25));

// inverted full-frame ellipse mask, feather 248 (1080 short side = tutorial's 1080 height)
var mk = fx.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
var mi = mk.propertyIndex;
var k = 0.5523, rx = W / 2, ry = H / 2;
var sh = new Shape();
sh.vertices = [[W / 2, 0], [W, H / 2], [W / 2, H], [0, H / 2]];
sh.inTangents = [[-rx * k, 0], [0, -ry * k], [rx * k, 0], [0, ry * k]];
sh.outTangents = [[rx * k, 0], [0, ry * k], [-rx * k, 0], [0, -ry * k]];
sh.closed = true;
fx.property("ADBE Mask Parade").property(mi).property("ADBE Mask Shape").setValue(sh);
fx.property("ADBE Mask Parade").property(mi).inverted = true;
fx.property("ADBE Mask Parade").property(mi).property("ADBE Mask Feather").setValue([248, 248]);

// Color layer on top
var grade = c.layers.addSolid([1, 1, 1], "Color", W, H, 1, c.duration);
grade.adjustmentLayer = true;
var cb = P.effect(grade, "ADBE Color Balance 2");
// stand-in for the Shadows wheel (~22 % towards blue/cyan, down and a little right)
cb.property("Shadow Red Balance").setValue(args.sr !== undefined ? args.sr : -12);
cb.property("Shadow Green Balance").setValue(args.sg !== undefined ? args.sg : 0);
cb.property("Shadow Blue Balance").setValue(args.sb !== undefined ? args.sb : 28);
var lum = P.effect(grade, "ADBE Lumetri");
lum.property("Contrast").setValue(args.contrast || 15);

if (args.before) { fx.enabled = false; grade.enabled = false; }
return { comp: c.name, layers: c.numLayers, titleFont: title.property("ADBE Text Properties").property("ADBE Text Document").value.font };
