// Technique 08 (art build): grade adjustment layer + edge-only spin blur + colour fringes on stacked adjustment layers.
// args: prelude, art (folder with backdrop.png, statue.png, grass-fore.png, branch-top.png), spin (default 4), font (optional), before (true: both adjustment layers off)
// Changes from the blind script (08-grade-and-vignette-first.jsx):
//  - art from the brief replaces shape stand-ins; layer order and names per brief (Backdrop, Statue, Grass L, Grass R, Branch, Branch L, Title, Effects, Color)
//  - Radial Blur DOES have Random Seed ("ADBE Radial Blur-0006"); set to 0 per recipe
//  - VR Chromatic Aberrations has no "Amount": properties are Aberration (Red)/(Green)/(Blue) (match names "Mettle SkyBox Chromatic Aberrat-0004/5/6")
//  - Lumetri "Shadow Tint" does not exist (wheels are inside a blob): Shadow tint stand-in is Color Balance (ADBE Color Balance 2) on the Color layer; Lumetri Contrast stands in for the S curve
$.evalFile(args.prelude);
var W = 1080, H = 1920;
// rebuild (third): three comps. "08 blurred" = art + Effects (spin blur, inverted mask); "08 fringe" = plain R/G/B channel split of it;
// "08 grade and vignette" = blurred + fringe (inverted feathered mask, so the split shows only in the outer ring) + Color on top.
P.freshComp("08 grade and vignette", W, H, 24, 4, [0, 0, 0]);
(function () { var q, n; for (q = app.project.numItems; q >= 1; q--) { n = app.project.item(q); if (n instanceof CompItem && (n.name === "08 grade and vignette" || n.name === "08 fringe")) n.remove(); } })();
var c = P.freshComp("08 blurred", W, H, 24, 4, [0, 0, 0]);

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
place("grass-fore.png", "Grass L", 1344, H + (args.grassDrop || 260), -S, S);
place("grass-fore.png", "Grass R", 1344, H + 260, S, S);
// the art hangs from the top-left and spans the full width: at 144 % it hid the statue, so each branch is a corner piece (brief: composition wins)
place("branch-top.png", "Branch L", 0, 0, 45, 45, 0, 0);
place("branch-top.png", "Branch", 0, 0, -60, 60, 0, W);
// Effects layer (below Color)
var fx = c.layers.addSolid([1, 1, 1], "Effects", W, H, 1, c.duration);
fx.adjustmentLayer = true;
var rb = P.effect(fx, "ADBE Radial Blur");
// ASSUMED: spin 4 (recipe 2.0 gives ~38 px at the lower corners; the picture shows 100-150 px on 1920 wide, 56-84 px on 1080)
rb.property("Amount").setValue(args.spin || 2);
rb.property("Type").setValue(1);
rb.property("Center").setValue([W / 2, H / 2]);
rb.property("Antialiasing (Best Quality)").setValue(1);
rb.property("Random Seed").setValue(0);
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

function ringMask(layer) {
  var m = layer.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
  var j = m.propertyIndex;
  layer.property("ADBE Mask Parade").property(j).property("ADBE Mask Shape").setValue(sh);
  layer.property("ADBE Mask Parade").property(j).inverted = true;
  layer.property("ADBE Mask Parade").property(j).property("ADBE Mask Feather").setValue([248, 248]);
}
// fringe comp: G, R, B copies of the blurred picture, R and B moved in opposite directions, added
var blurred = c;
var fc = P.freshComp("08 fringe", W, H, 24, 4, [0, 0, 0]);
var off = args.off || 6;
// Scale stays 100 %. The shift is done inside Motion Tile (Tile Center) with Mirror Edges, so no edge strip is left uncovered.
function chan(name, keep, dx, dy, add) {
  var l = fc.layers.add(blurred);
  l.name = name;
  var e = P.effect(l, "ADBE Shift Channels");
  e.property("Take Red From").setValue(keep === 0 ? 2 : 10);
  e.property("Take Green From").setValue(keep === 1 ? 3 : 10);
  e.property("Take Blue From").setValue(keep === 2 ? 4 : 10);
  if (dx !== 0 || dy !== 0) {
    var mt = P.effect(l, "ADBE Tile");
    mt.property("Tile Center").setValue([W / 2 + dx, H / 2 + dy]);
    mt.property("Output Width").setValue(100);
    mt.property("Output Height").setValue(100);
    mt.property("Mirror Edges").setValue(1);
  }
  if (add) l.blendingMode = BlendingMode.ADD;
  return l;
}
chan("Fringe G", 1, 0, 0, false);
chan("Fringe R", 0, -off, -off, true);
chan("Fringe B", 2, off, off, true);

var main = P.freshComp("08 grade and vignette", W, H, 24, 4, [0, 0, 0]);
main.layers.add(blurred).name = "Blurred";
var fl = main.layers.add(fc);
fl.name = "Fringe";
ringMask(fl);
// title sits in the crisp middle, above the split, so it is neither blurred nor fringed
var title = P.text(main, "STAY SHARP", { size: 115, name: "Title", pos: [540, 200], font: args.font || "Montserrat-ExtraBold" });

// white title on a cloud needs a soft shadow to stay readable
var ds = P.effect(title, "ADBE Drop Shadow");
ds.property("Opacity").setValue(115);
ds.property("Distance").setValue(6);
ds.property("Softness").setValue(24);


// Color layer on top
var grade = main.layers.addSolid([1, 1, 1], "Color", W, H, 1, main.duration);
grade.adjustmentLayer = true;
var cb = P.effect(grade, "ADBE Color Balance 2");
cb.property("Shadow Red Balance").setValue(args.sr !== undefined ? args.sr : -12);
cb.property("Shadow Green Balance").setValue(args.sg !== undefined ? args.sg : 0);
cb.property("Shadow Blue Balance").setValue(args.sb !== undefined ? args.sb : 28);
var lum = P.effect(grade, "ADBE Lumetri");
lum.property("Contrast").setValue(args.contrast || 15);

if (args.before) { fx.enabled = false; grade.enabled = false; fl.enabled = false; }
return { comp: main.name, layers: main.numLayers, blurredLayers: blurred.numLayers, titleFont: title.property("ADBE Text Properties").property("ADBE Text Document").value.font };
