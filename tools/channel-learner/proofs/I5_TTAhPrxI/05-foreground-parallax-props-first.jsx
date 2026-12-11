// Technique 05: two copies of one cut-out tree, 3D, at two Z values, framing the top corners while an existing camera pull-back plays.
// The trees carry no keys; the parallax is all camera.
// VERIFY: camera Zoom match name "ADBE Camera Zoom" under "ADBE Camera Options Group"
// VERIFY: Position has ONE temporal ease dimension (setTemporalEaseAtKey with a one-item array) as in 04
// VERIFY: layer.duplicate() on a shape layer keeps the 3D switch, Position, Scale, and a fill that can then be re-coloured by index
// VERIFY: shape match names "ADBE Vector Graphic - Fill", "ADBE Vector Fill Color", "ADBE Vector Position" (ellipse), "ADBE Vector Ellipse Size"
// VERIFY: "ADBE Gaussian Blur 2" (property Blurriness) and "ADBE Ramp" (Start of Ramp, Start Color, End of Ramp, End Color)
// VERIFY: font "Arial-BoldMT" exists (override with args.font)
// VERIFY: a blurred 3D shape layer blurs inside its own layer bounds only (shape layers are comp sized, so the blur should not be clipped)
// SUBSTITUTE: the tree image (cut-out PNG, 1122 x 1402) is a shape layer of green blobs in the same image space; its anchor sits at 561, 701 as the recipe says.
// SUBSTITUTE: the tutorial's existing camera rig (two parenting nulls, eased move) is a single camera whose Z position carries the move, Bezier ease 0.76, 0, 0.24, 1.
// SUBSTITUTE: Custom View 1 (step 3) is a viewer setting only; nothing to build.
// ASSUMED: camera Zoom 2666.7 (50 mm on a 1920 comp, kept as a length because the stand-ins are near the tutorial's pixel sizes).
// ASSUMED: camera end distance = Zoom + 1288 so the nearer tree's perspective factor is 1.0 at rest and its recipe Scale 112.89 % is its on-screen size.
// ASSUMED: camera start distance is half the end distance: statue 2x larger at start (33 % to 17 % of width in the recipe): start distance 1977.
// ASSUMED: move runs 0.8 s to 3.2 s (recipe: statue halves between about 1.2 s and 3.1 s, canopies in by 3.0 s).
$.evalFile(args.prelude);

var ZOOM = 2666.7;
var CX = 540, CY = 960;
var Z1 = -1288, Z2 = -999.3;          // recipe values
var END_D = ZOOM + 1288;               // 3954.7
var START_D = END_D / 2;               // 1977.4
var S1 = ZOOM / (END_D + Z1);          // perspective factor of tree 1 at rest (1.0)
var S2 = ZOOM / (END_D + Z2);          // tree 2 at rest (about 0.90)

var c = P.freshComp("05 foreground parallax props", 1080, 1920, 24, 5, [0.04, 0.05, 0.08]);

function fillOf(sh, color) {
  var f = P.contents(sh).addProperty("ADBE Vector Graphic - Fill");
  P.contents(sh).property(f.propertyIndex).property("ADBE Vector Fill Color").setValue(color);
  return f.propertyIndex;
}
function blob(sh, cx, cy, w, h) {
  var e = P.ellipse(sh, [w, h]);
  P.contents(sh).property(e.propertyIndex).property("ADBE Vector Position").setValue([cx, cy]);
}

// ---- sky (z 1500)
var sky = P.solid(c, "sky", [0.4, 0.7, 1], 4000, 6000);
var r = P.effect(sky, "ADBE Ramp");
r.property("Start of Ramp").setValue([2000, 1000]);
r.property("Start Color").setValue([0.2, 0.5, 0.9]);
r.property("End of Ramp").setValue([2000, 3500]);
r.property("End Color").setValue([0.85, 0.93, 1]);
sky.threeDLayer = true;
P.tf(sky, "ADBE Position").setValue([CX, CY, 1500]);

// ---- title between sky and hill (z 800)
var head = P.text(c, "MOTION", { size: 300, font: args.font || "Arial-BoldMT", color: [1, 1, 1], name: "title", pos: [CX, 406] });
head.threeDLayer = true;
P.tf(head, "ADBE Position").setValue([CX, 406, 800]);

// ---- hill (z 400): crest at about screen y 1100 at rest
var hill = P.shape(c, "hill");
var he = P.ellipse(hill, [6000, 2400]);
P.contents(hill).property(he.propertyIndex).property("ADBE Vector Ellipse Position").setValue([0, 1200]);
fillOf(hill, [0.16, 0.5, 0.2, 1]);
hill.layer.threeDLayer = true;
P.tf(hill.layer, "ADBE Position").setValue([CX, 1190, 400]);

// ---- statue / figure (z 0): head, robe running off the bottom, keyboard
var st = P.shape(c, "statue");
var se = P.ellipse(st, [240, 270]);
P.contents(st).property(se.propertyIndex).property("ADBE Vector Ellipse Position").setValue([0, -380]);
P.path(st, [[-130, -270], [130, -270], [240, 900], [-240, 900]], null, null, true);
fillOf(st, [0.78, 0.76, 0.72, 1]);
st.layer.threeDLayer = true;
P.tf(st.layer, "ADBE Position").setValue([CX, CY, 0]);
var kb = P.shape(c, "statue keyboard");
var kr = P.contents(kb).addProperty("ADBE Vector Shape - Rect");
P.contents(kb).property(kr.propertyIndex).property("ADBE Vector Rect Size").setValue([260, 50]);
fillOf(kb, [0.12, 0.12, 0.16, 1]);
kb.layer.threeDLayer = true;
P.tf(kb.layer, "ADBE Position").setValue([CX + 40, CY - 40, -5]);
P.tf(kb.layer, "ADBE Rotate Z").setValue(-14);

// ---- tree: image space 1122 x 1402, anchor 561, 701 (recipe); canopy hangs to image y 1030
var tree = P.shape(c, "TECH tree near");
var blobs = [
  [565, 500, 600, 500], [420, 700, 340, 300], [700, 720, 360, 320], [330, 860, 260, 240],
  [560, 880, 300, 260], [740, 860, 280, 260], [470, 940, 220, 170], [640, 945, 200, 150],
  [310, 640, 220, 200], [830, 650, 200, 220]
];
var i;
for (i = 0; i < blobs.length; i++) blob(tree, blobs[i][0], blobs[i][1], blobs[i][2], blobs[i][3]);
var fillIdx = fillOf(tree, [0.05, 0.28, 0.1, 1]); // nearer tree: darker, deeper green (recipe layout)
tree.layer.threeDLayer = true;
P.tf(tree.layer, "ADBE Anchor Point").setValue([561, 701, 0]);
// Position: screen target (940, 136) at rest, converted through the perspective factor around the camera centre.
P.tf(tree.layer, "ADBE Position").setValue([CX + (940 - CX) / S1, CY + (136 - CY) / S1, Z1]);
P.tf(tree.layer, "ADBE Scale").setValue([112.89, 112.89, 112.89]);
var bl = P.effect(tree.layer, "ADBE Gaussian Blur 2");
bl.name = "TECH near softness";
bl.property("Blurriness").setValue(6); // ASSUMED: recipe shows soft leaf edges on the near tree, no setting; a few px at this size

// ---- the duplicate: further, lighter, sharp, other corner
var t2 = tree.layer.duplicate();
t2.name = "TECH tree far";
var e2 = t2.property("ADBE Effect Parade");
e2.property("TECH near softness").remove();
var g = P.contents({ layer: t2 }).property(fillIdx);
g.property("ADBE Vector Fill Color").setValue([0.45, 0.8, 0.15, 1]); // bright lime, sharp-edged
P.tf(t2, "ADBE Position").setValue([CX + (70 - CX) / S2, CY + (132.1 - CY) / S2, Z2]);
P.tf(t2, "ADBE Scale").setValue([114.29, 114.29, 114.29]);

// ---- camera with the pull-back already in place
var cam = c.layers.addCamera("Camera 1", [CX, CY]);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
var cp = P.tf(cam, "ADBE Position");
cp.setValueAtTime(0.8, [CX, CY, -START_D]);
cp.setValueAtTime(3.2, [CX, CY, -END_D]);
var ezOut = new KeyframeEase(0, 76);
var ezIn = new KeyframeEase(0, 76);
cp.setTemporalEaseAtKey(1, [ezIn], [ezOut]);
cp.setTemporalEaseAtKey(2, [ezIn], [ezOut]);

return { comp: c.name, id: c.id, layers: c.numLayers, s1: S1, s2: S2 };
