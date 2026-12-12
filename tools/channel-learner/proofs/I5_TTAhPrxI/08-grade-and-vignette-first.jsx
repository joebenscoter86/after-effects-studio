// Technique 08: colour grade + edge-only spin blur + colour fringes on stacked adjustment layers.
// VERIFY: P.effect takes display names here: "Gradient Ramp", "Lumetri Color", "Radial Blur", "VR Chromatic Aberrations" (match names guessed: ADBE Ramp, ADBE Lumetri, ADBE Radial Blur, ADBE VR Chromatic Aberrations)
// VERIFY: Lumetri property display names "Shadow Tint" (colour; Color Wheels shadows puck) and "Contrast" (Basic Correction)
// VERIFY: Radial Blur property names "Amount", "Type" (menu 1 Spin, 2 Zoom), "Center", "Antialiasing (Best Quality)" (1 Low, 2 High). Radial Blur has no Random Seed control in stock AE; recipe's Random Seed 0 is skipped.
// VERIFY: VR Chromatic Aberrations property name "Amount" (the stand-in for the free RGB-split plugin; its controls may differ, e.g. "Chromatic Aberrations" / "Amount")
// VERIFY: Gradient Ramp properties "Start of Ramp", "End of Ramp", "Start Color", "End Color"
// VERIFY: mask match name "ADBE Mask Atom", shape "ADBE Mask Shape", feather "ADBE Mask Feather", inverted property .inverted
// VERIFY: Shape Rect/Ellipse position match names "ADBE Vector Rect Position", "ADBE Vector Ellipse Position", Rect size "ADBE Vector Rect Size", fill "ADBE Vector Graphic - Fill", "ADBE Vector Fill Color"
// VERIFY: adjustment layer made by addSolid then adjustmentLayer = true
// SUBSTITUTE: Lumetri RGB Curves S-curve cannot be set by script; the Lumetri "Contrast" slider stands in for it.
// SUBSTITUTE: the free third-party RGB-split plugin is replaced by stock VR Chromatic Aberrations.
$.evalFile(args.prelude);
var W = 1080, H = 1920;
var c = P.freshComp("08 grade and vignette", W, H, 24, 4, [0, 0, 0]);

function fillShape(sh, color) {
  var cs = P.contents(sh);
  cs.addProperty("ADBE Vector Graphic - Fill");
  var idx = cs.numProperties;
  P.contents(sh).property(idx).property("ADBE Vector Fill Color").setValue(color);
}

// Sky: vertical gradient, pale to blue (neutral, slightly flat on purpose)
var sky = P.solid(c, "sky", [1, 1, 1]);
var g = P.effect(sky, "Gradient Ramp");
g.property("Start of Ramp").setValue([540, 0]);
g.property("End of Ramp").setValue([540, 1300]);
g.property("Start Color").setValue([0.55, 0.75, 0.95]);
g.property("End Color").setValue([0.85, 0.92, 0.95]);

// Grass: dashed thick line, gives streak-able texture along the bottom
var gr = P.shape(c, "grass");
P.path(gr, [[-600, 700], [600, 700]], null, null, false);
var gs = P.stroke(gr, [0.35, 0.7, 0.25, 1], 700, 1);
P.dashes(gr, gs, 8, 12);

// Branches in the top corners
var br = P.shape(c, "branches");
P.path(br, [[-560, -980], [-300, -700], [-120, -420]], null, null, false);
P.path(br, [[560, -980], [330, -740], [180, -520]], null, null, false);
P.stroke(br, [0.15, 0.4, 0.15, 1], 46, 2);

// Statue: body runs off the bottom edge, head above
var st = P.shape(c, "statue");
var cs = P.contents(st);
cs.addProperty("ADBE Vector Shape - Rect");
P.contents(st).property(1).property("ADBE Vector Rect Size").setValue([360, 1100]);
P.contents(st).property(1).property("ADBE Vector Rect Position").setValue([0, 540]);
cs = P.contents(st);
cs.addProperty("ADBE Vector Shape - Ellipse");
var ei = P.contents(st).numProperties;
P.contents(st).property(ei).property("ADBE Vector Ellipse Size").setValue([210, 250]);
P.contents(st).property(ei).property("ADBE Vector Ellipse Position").setValue([0, -140]);
fillShape(st, [0.96, 0.96, 0.94, 1]);

// Title in the middle: must stay crisp
P.text(c, "STAY SHARP", { size: 120, name: "title", pos: [540, 560] });

// Grade layer on top
var grade = c.layers.addSolid([1, 1, 1], "TECH Color", W, H, 1, c.duration);
grade.adjustmentLayer = true;
var lum = P.effect(grade, "Lumetri Color");
// ASSUMED: shadows pushed about 22% towards blue/cyan, down and slightly right
lum.property("Shadow Tint").setValue([0.55, 0.72, 1, 1]);
lum.property("Contrast").setValue(args.contrast || 18);

// Effects layer below the grade
var fx = c.layers.addSolid([1, 1, 1], "TECH Effects", W, H, 1, c.duration);
fx.adjustmentLayer = true;
fx.moveAfter(grade);
var rb = P.effect(fx, "Radial Blur");
// ASSUMED: spin 6 (recipe 2.0 gives ~35 px streaks; the picture shows 100-150 px)
rb.property("Amount").setValue(args.spin || 6);
rb.property("Type").setValue(1);
rb.property("Center").setValue([W / 2, H / 2]);
rb.property("Antialiasing (Best Quality)").setValue(1);
var ca = P.effect(fx, "VR Chromatic Aberrations");
// ASSUMED: amount 5 as the recipe's Position 5
ca.property("Amount").setValue(5);

// Inverted full-frame ellipse mask, feather 248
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

return { comp: c.name, layers: c.numLayers };
