// Technique 05: two copies of one cut-out tree, 3D, at the recipe's two Z values, framing the top corners while a camera pull-back plays.
// The trees carry no keys; the parallax is all camera. Built on the brief's art (sky, hills, statue, tree).
// args: prelude (path), art (folder holding sky.png, hills.png, statue.png, tree.png), font (optional), before (optional: true switches the trees off)
// Changes from the blind script (-first): art replaces the shape stand-ins; tree is 896 x 1120 (anchor bottom-centre per brief), not 1122 x 1402;
// camera Zoom/distances re-derived so the near tree is ~1.5x the short side tall (recipe layout); statue pushed back so the trees do not swallow the frame at the start.
$.evalFile(args.prelude);

var ZM = 12800;  // fifth run: 7000 -> 8900 so each crown is ~1.5 px per image px and hangs from above the top edge
var _unused = 0;   // fourth run: 8600 -> 4700 so the trees render at ~0.66 x the width (review: first-run K 1.28 made them 1.2 x)                 // camera Zoom (a length)
var D_S = 2500, D_E = 8000; // third run: D_S 2500 -> 1900 so the moved near tree is off-frame at the start   // camera distance at start / at rest
var CX = 540, CY = 960;
var Z1 = -1288, Z2 = -999.3;   // recipe values (negative = towards the camera)
var Z_STATUE = 3000, Z_HILL = 3600, Z_TITLE = 4500, Z_SKY = 6000;
function K(z) { return ZM / (D_E + z); }   // perspective factor at rest
function wx(sx, z) { return CX + (sx - CX) / K(z); }
function wy(sy, z) { return CY + (sy - CY) / K(z); }

var c = P.freshComp("05 foreground parallax props", 1080, 1920, 29.97, 5, [0.04, 0.05, 0.08]);

var artFolder = null, i;
for (i = 1; i <= app.project.numItems; i++) {
  if (app.project.item(i) instanceof FolderItem && app.project.item(i).name === "art 05") artFolder = app.project.item(i);
}
if (!artFolder) artFolder = app.project.items.addFolder("art 05");
function importArt(name) {
  var j, it;
  for (j = 1; j <= app.project.numItems; j++) {
    it = app.project.item(j);
    if (it instanceof FootageItem && it.parentFolder === artFolder && it.name === name) return it;
  }
  it = app.project.importFile(new ImportOptions(new File(args.art + "/" + name)));
  it.parentFolder = artFolder;
  return it;
}
function place(layer, pos, scalePct) {
  layer.threeDLayer = true;
  P.tf(layer, "ADBE Position").setValue(pos);
  P.tf(layer, "ADBE Scale").setValue([scalePct, scalePct, scalePct]);
}

// sky: 752x1344, covers the frame at rest with 5 % margin
var sky = c.layers.add(importArt("sky.png")); sky.name = "SKY";
place(sky, [CX, CY, Z_SKY], 143.6 / K(Z_SKY) * 1.05);

// title between sky and hill: 7 % of the height, 30 % down
var fnt = args.font || "ArialRoundedMTBold";
var head = P.text(c, "MOTION", { size: 100, font: fnt, color: [1, 1, 1], name: "title", pos: [0, 0] });
var hs = 110 / 100 / K(Z_TITLE) * 100;
place(head, [CX, wy(740, Z_TITLE), Z_TITLE], hs);
var tsh = P.effect(head, "ADBE Drop Shadow");
tsh.property("Shadow Color").setValue([0.05, 0.25, 0.12]);
tsh.property("Opacity").setValue(150);
tsh.property("Direction").setValue(180);
tsh.property("Distance").setValue(6);
tsh.property("Softness").setValue(12);

// hills: crest at 74 % of the height at rest, grass off the bottom
var hills = c.layers.add(importArt("hills.png")); hills.name = "HILL";
place(hills, [CX, CY, Z_HILL], 143.6 / K(Z_HILL) * 1.04);

// statue: 540 px wide at rest, base at 83 % so the feet sit in the grass (hill art crest is lower than the brief says)
var st = c.layers.add(importArt("statue.png")); st.name = "STATUE";
var ss = 540 / 688 / K(Z_STATUE) * 100;
// anchor bottom-centre so Position is the base
P.tf(st, "ADBE Anchor Point").setValue([344, 1024, 0]);
place(st, [CX, wy(1590, Z_STATUE), Z_STATUE], ss);

// trees: 896 x 1120, anchor bottom-centre
var treeSrc = importArt("tree.png");
var treeR = c.layers.add(treeSrc); treeR.name = "TECH TREE R";
treeR.threeDLayer = true;
P.tf(treeR, "ADBE Anchor Point").setValue([448, 1120, 0]);
var T_R = args.treeR || [1480, 1663];   // screen position of the anchor at rest
var T_L = args.treeL || [-400, 1663];
P.tf(treeR, "ADBE Position").setValue([wx(T_R[0], Z1), wy(T_R[1], Z1), Z1]);
P.tf(treeR, "ADBE Scale").setValue([112.89, 112.89, 112.89]);
var bl = P.effect(treeR, "ADBE Gaussian Blur 2");
bl.name = "TECH near softness";
bl.property("Blurriness").setValue(3);   // about 3.5 px on screen at rest (x 1.1289 x 1.28)
var ex = P.effect(treeR, "ADBE Exposure2");
ex.name = "TECH near grade";
ex.property("Exposure").setValue(args.exp !== undefined ? args.exp : -6);   // third run: was -1.4, too light on this art

var treeL = treeR.duplicate();
treeL.name = "TECH TREE L";
var efx = treeL.property("ADBE Effect Parade");
efx.property("TECH near grade").remove();
treeL.property("ADBE Effect Parade").property("TECH near softness").remove();
P.tf(treeL, "ADBE Position").setValue([wx(T_L[0], Z2), wy(T_L[1], Z2), Z2]);
P.tf(treeL, "ADBE Scale").setValue([114.29, 114.29, 114.29]);

// fifth run: canopy cut-out. The art is a whole round-crowned tree; the recipe's canopies hang from the top edge and taper downward
// (leaf share 0.58 at the top, 0.34 at 30 %, 0.18 at 40 %, none below 48 %). A mask in screen terms (at rest) turns each crown into that
// hanging shape and ends the trunk under the lowest leaves. Inner-edge profile: screen y -> distance of the canopy's inner edge from the frame's side edge.
var PROF_Y = args.profY || [-400, 190, 384, 576, 768, 900, 960];
var PROF_X = args.profX || [320, 320, 235, 150, 75, 40, 0];
function hangMask(layer, tx, ty, z, scalePct, rightSide) {
  var sc = scalePct / 100 * K(z), pts = [], q, sx, sy, u, v;
  var m = layer.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
  function toImg(px, py) { return [448 + (px - tx) / sc, 1120 + (py - ty) / sc]; }
  var outer = rightSide ? 1600 : -600;
  for (q = 0; q < PROF_Y.length; q++) {
    sx = rightSide ? 1080 - PROF_X[q] : PROF_X[q];
    pts.push(toImg(sx, PROF_Y[q]));
  }
  pts.push(toImg(outer, PROF_Y[PROF_Y.length - 1]));
  pts.push(toImg(outer, PROF_Y[0]));
  for (q = 0; q < pts.length; q++) if (pts[q][1] > 765) pts[q][1] = 765;   // no trunk under the lowest leaves
  var shp = new Shape();
  shp.vertices = pts;
  shp.closed = true;
  m.property("ADBE Mask Shape").setValue(shp);
  m.property("ADBE Mask Feather").setValue([args.cutFeather || 30, args.cutFeather || 30]);
}
hangMask(treeR, T_R[0], T_R[1], Z1, 112.89, true);
hangMask(treeL, T_L[0], T_L[1], Z2, 114.29, false);

// layer order, top to bottom: TREE R, TREE L, STATUE, HILL, title, SKY
treeR.moveToBeginning();
treeL.moveAfter(treeR);
st.moveAfter(treeL);
hills.moveAfter(st);
head.moveAfter(hills);
sky.moveToEnd();

// camera: pull-back, Bezier ease 0.76, 0, 0.24, 1 (influence 76 each side)
var cam = c.layers.addCamera("Camera 1", [CX, CY]);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZM);
var cp = P.tf(cam, "ADBE Position");
cp.setValueAtTime(args.t0 || 1.3, [CX, CY, -D_S]);
cp.setValueAtTime(args.t1 || 3.25, [CX, CY, -D_E]);
var ez = new KeyframeEase(0, 76);
cp.setInterpolationTypeAtKey(1, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
cp.setInterpolationTypeAtKey(2, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
cp.setTemporalEaseAtKey(1, [ez], [ez]);
cp.setTemporalEaseAtKey(2, [ez], [ez]);

if (args.before) { treeR.enabled = false; treeL.enabled = false; }
return { comp: c.name, id: c.id, layers: c.numLayers, kR: K(Z1), kL: K(Z2), font: head.property("ADBE Text Properties").property("ADBE Text Document").value.font };
