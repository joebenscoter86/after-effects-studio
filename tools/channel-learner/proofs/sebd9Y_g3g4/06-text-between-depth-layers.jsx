// Technique 06: a headline stands between layers in a 3D camera scene: in front of the star backdrop and planet's
// horizon, just behind the cut-out subject, so the subject covers part of the word. Depth (Z), not stack order, decides.
// Art build: backdrop.png, planet.png, probe.png from args.art (PROOF/06/art), folder "art 06".
// VERIFY (resolved in the run notes): font present and not a substitute; duplicate() opacity keys removed; camera.parent keeps values;
// setTemporalEaseAtKey on 3D Position takes one ease; "ADBE Camera Zoom" match name.
$.evalFile(args.prelude);

var W = 1080, H = 1920, ZOOM = 1500; // ASSUMED: tutorial lens unknown; 2666.7 x (1080/1920) = 1500 (lesson 70)
var c = P.freshComp("06 text between depth layers", W, H, 29.97, 5.005, [0.0157, 0.0235, 0.051]);

// ---- art import into folder "art 06" ----
var folder = null, i, it;
for (i = 1; i <= app.project.numItems; i++) {
  it = app.project.item(i);
  if (it instanceof FolderItem && it.name === "art 06") folder = it;
}
if (!folder) folder = app.project.items.addFolder("art 06");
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
function proj(z) { return ZOOM / (ZOOM + z); }  // projected scale at depth z with the camera at rest (end state), at -ZOOM
function world(sx, sy, z) { var s = proj(z); return [W / 2 + (sx - W / 2) / s, H / 2 + (sy - H / 2) / s]; }
function place(l, sx, sy, z, screenScale) { // screenScale: on-screen scale (1 = 100 %) the layer should show at rest
  var p = world(sx, sy, z), pct = 100 * screenScale / proj(z);
  l.threeDLayer = true;
  P.tf(l, "ADBE Position").setValue([p[0], p[1], z]);
  P.tf(l, "ADBE Scale").setValue([pct, pct, pct]);
}

// ---- backdrop: furthest layer. Covers the frame at the camera's start (farther back), so scaled up ----
var BZ = 3400;
var bd = c.layers.add(art("backdrop.png"));
bd.name = "Backdrop";
place(bd, W / 2, H / 2, BZ, 3.8 * proj(BZ)); // 380 % layer scale

// ---- planet: crest about 70 % down at the centre, bottom of the plate on the comp's bottom edge ----
var PZ = 2523.9;
var plItem = art("planet.png"); // 2160 x 639, crest 20 px below the plate top at the centre
var CREST = 20, crestY = 0.70 * H;
var ps = (H - crestY) / (plItem.height - CREST); // on-screen scale that puts the plate bottom on the comp bottom edge
var fill = c.layers.addShape();
fill.name = "Planet fill (below the plate)";
var pl = c.layers.add(plItem);
pl.name = "Planet";
pl.threeDLayer = true;
P.tf(pl, "ADBE Anchor Point").setValue([plItem.width / 2, CREST, 0]);
ps = ps * 1.15; // overscan: the bottom edge stays below the frame while the camera is still farther back
place(pl, W / 2, crestY, PZ, ps);
// planet fill: the plate's dark ocean colour below its bottom edge, so the camera's start (farther back) shows no gap
fill.threeDLayer = true;
var fr = fill.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
var frc = fill.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group");
var rect = frc.addProperty("ADBE Vector Shape - Rect");
rect.property("ADBE Vector Rect Size").setValue([plItem.width * 3, 2400]);
rect.property("ADBE Vector Rect Position").setValue([0, plItem.height - CREST + 1200 - 2]);
var ff = frc.addProperty("ADBE Vector Graphic - Fill");
var ffi = ff.propertyIndex;
fill.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property(ffi).property("ADBE Vector Fill Color").setValue(args.fillColor || [0.02, 0.07, 0.10]);
// same transform as the plate (anchor at the crest point)
P.tf(fill, "ADBE Anchor Point").setValue([0, 0, 0]);
fill.moveAfter(pl); // below the plate in the stack
// fill's layer origin = plate's crest point: positions match the plate's anchor, so set the same Position / Scale
P.tf(fill, "ADBE Position").setValue(P.tf(pl, "ADBE Position").value);
P.tf(fill, "ADBE Scale").setValue(P.tf(pl, "ADBE Scale").value);

// ---- headline: first headline (earlier shot) with opacity keys; the duplicate inherits them ----
var TEXTZ = 2592.8;     // recipe: final Z
var WORDFRAC = 0.84;    // brief: word about 84 % of the comp width (recipe: 56 % of a 16:9 picture)
var TEXTY = 0.30 * H;   // brief: vertical middle about 30 % from the top
var font = args.font || "Arial-Black";
var h1 = P.text(c, "DAYBREAK", { size: 135.1, font: font, tracking: -10, name: "headline" });
h1.threeDLayer = true;
var op = P.tf(h1, "ADBE Opacity");
op.setValueAtTime(0, 0);
op.setValueAtTime(0.5, 100);

// step 2: duplicate
var h2 = h1.duplicate();
h2.name = "Headline";
h1.outPoint = 1.625; // ASSUMED out point of the earlier shot's headline
// step 6: delete the inherited opacity keys, leave 100 %
var op2 = P.tf(h2, "ADBE Opacity");
while (op2.numKeys > 0) op2.removeKey(1);
op2.setValue(100);
// step 7: retype
var tp = h2.property("ADBE Text Properties").property("ADBE Text Document");
var d = tp.value;
d.text = "ADVANCES";
tp.setValue(d);
// step 4: recentre the anchor on the word
var r = h2.sourceRectAtTime(2, false);
P.tf(h2, "ADBE Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2, 0]);
var sc = 100 * (W * WORDFRAC) / (r.width * proj(TEXTZ));
var tp2 = world(W / 2, TEXTY, TEXTZ);
P.tf(h2, "ADBE Position").setValue([tp2[0], tp2[1], TEXTZ]);
P.tf(h2, "ADBE Scale").setValue([sc, sc, sc]);
// step 3: in-point about 1;15
h2.outPoint = c.duration;
h2.inPoint = 1 + 15 / 29.97;
// first headline: same placement, nearer (recipe's earlier Z 2453)
var r1 = h1.sourceRectAtTime(0, false);
P.tf(h1, "ADBE Anchor Point").setValue([r1.left + r1.width / 2, r1.top + r1.height / 2, 0]);
var p1 = world(W / 2, TEXTY, 2453);
P.tf(h1, "ADBE Position").setValue([p1[0], p1[1], 2453]);
var sc1 = 100 * (W * WORDFRAC) / (r1.width * proj(2453));
P.tf(h1, "ADBE Scale").setValue([sc1, sc1, sc1]);

// ---- subject (probe): nearest layer, Z smaller than the headline's ----
var SZ = 2200;
var sbItem = art("probe.png");
var sub = c.layers.add(sbItem);
sub.name = "Subject";
var subY = args.subY || 0.43 * H; // brief says 36 %; lowered so the dish covers the lower half of one or two letters, not four
place(sub, W / 2, subY, SZ, 920 / sbItem.width);

// ---- camera on a control layer; end state = the layout above (camera at -ZOOM), start state farther back and lower ----
var nul = c.layers.addNull();
nul.name = "camera control";
nul.threeDLayer = true;
P.tf(nul, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(nul, "ADBE Position").setValue([0, 0, 0]);
var cam = c.layers.addCamera("Camera 1", [W / 2, H / 2]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
P.tf(cam, "ADBE Position").setValue([W / 2, H / 2, -ZOOM]);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT; // one-node: looks straight down +Z, no Point of Interest
cam.parent = nul;
var np = P.tf(nul, "ADBE Position");
// Review: the move is large and starts at the cut to space (the headline's in-point, 1.5 s), easing out over ~1.2 s:
// word top down ~15 % of H, crest ~20 %, word width +13 %. Start state: camera lower (y +DY) and farther back (z -DZ).
var DY = args.dy || 1040, DZ = args.dz || 530, T0 = 1 + 15 / 29.97, T1 = T0 + (args.dur || 1.2);
np.setValueAtTime(T0, [0, DY, -DZ]);
np.setValueAtTime(T1, [0, 0, 0]);
var ezOut = [new KeyframeEase(args.v0 || 2500, 30)], ezIn = [new KeyframeEase(0, 85)];
np.setTemporalEaseAtKey(1, ezIn, ezOut);
np.setTemporalEaseAtKey(2, ezIn, ezIn);
nul.moveToBeginning();
cam.moveToBeginning();

return { comp: c.name, id: c.id, layers: c.numLayers, textScale: sc, planetScreenScale: ps, fontSub: h2.property("ADBE Text Properties").property("ADBE Text Document").value.font };
