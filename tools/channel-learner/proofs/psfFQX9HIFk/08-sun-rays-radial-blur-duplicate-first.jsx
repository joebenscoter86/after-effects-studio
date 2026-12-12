// Technique 8: sun rays from a duplicated layer with a Brightest-mode CC Radial Fast Blur, masked to the sun.
// VERIFY: effect display names "Gradient Ramp", "Fast Box Blur", "CC Radial Fast Blur" are accepted by P.effect (canAddProperty); match names would be ADBE Ramp, ADBE Box Blur2, CC Radial Fast Blur
// VERIFY: Gradient Ramp property names "Start of Ramp", "End of Ramp", "Start Color", "End Color"
// VERIFY: Fast Box Blur property names "Blur Radius", "Iterations"
// VERIFY: CC Radial Fast Blur property names "Center", "Amount", "Zoom"; Zoom menu 1 Standard, 2 Brightest, 3 Darkest
// VERIFY: a new shape layer's Position/Anchor are set here to [0,0] so shape coordinates equal comp coordinates
// VERIFY: layer.duplicate() puts the copy directly above the source and the source object stays the lower layer
// VERIFY: "ADBE Vector Graphic - Fill" and "ADBE Vector Shape - Group" inside a second group added by addProperty("ADBE Vector Group")
$.evalFile(args.prelude);
var W = 1080, H = 1920;
var c = P.freshComp("08 sun rays radial blur", W, H, 24, 4, [0, 0, 0]);

// Sky (stand-in): dusk gradient, bottom layer.
var sky = P.solid(c, "sky", [0.5, 0.3, 0.4], W, H);
sky.name = "sky";
var ramp = P.effect(sky, "Gradient Ramp");
ramp.property("Start of Ramp").setValue([W / 2, 0]);
ramp.property("End of Ramp").setValue([W / 2, H]);
ramp.property("Start Color").setValue([0.35, 0.2, 0.45]);
ramp.property("End Color").setValue([1.0, 0.55, 0.35]);

// Sun / effect centre: 63.5 % across, 54 % down (recipe).
var sx = 0.635 * W, sy = 0.54 * H;

// Bridge cut-out (transparent sky): pillars, deck, and a bright sun glint in the gap.
var sh = P.shape(c, "bridge");
P.tf(sh.layer, "ADBE Anchor Point").setValue([0, 0]);
P.tf(sh.layer, "ADBE Position").setValue([0, 0]);
function rect(x0, y0, x1, y1) {
  return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
}
var g1 = sh.layer.property("ADBE Root Vectors Group").property(1);
g1.name = "structure";
var cont = g1.property("ADBE Vectors Group");
var px = [40, 250, 440, 860, 1000];
var i, p, s;
for (i = 0; i < px.length; i++) {
  p = cont.addProperty("ADBE Vector Shape - Group");
  s = new Shape();
  s.vertices = rect(px[i], sy - 150, px[i] + 70, sy + 400);
  s.closed = true;
  p.property("ADBE Vector Shape").setValue(s);
}
p = cont.addProperty("ADBE Vector Shape - Group");
s = new Shape();
s.vertices = rect(0, sy + 60, W, sy + 130);
s.closed = true;
p.property("ADBE Vector Shape").setValue(s);
var f = cont.addProperty("ADBE Vector Graphic - Fill");
cont.property(f.propertyIndex).property("ADBE Vector Fill Color").setValue([0.75, 0.35, 0.25, 1]);
// Sun glint group (second group). ASSUMED: the bright source lives in the bridge layer.
var root = sh.layer.property("ADBE Root Vectors Group");
var g2 = root.addProperty("ADBE Vector Group");
g2 = root.property(g2.propertyIndex);
g2.name = "sun glint";
var cont2 = g2.property("ADBE Vectors Group");
var e = cont2.addProperty("ADBE Vector Shape - Ellipse");
cont2.property(e.propertyIndex).property("ADBE Vector Ellipse Size").setValue([46, 46]);
cont2.property(e.propertyIndex).property("ADBE Vector Ellipse Position").setValue([sx, sy]);
var f2 = cont2.addProperty("ADBE Vector Graphic - Fill");
cont2.property(f2.propertyIndex).property("ADBE Vector Fill Color").setValue([1, 0.9, 0.55, 1]);

// The bridge layer already carries Fast Box Blur, Radius 0.5, Iterations 3 (recipe step 1).
var bridge = c.layer("bridge");
var fb = P.effect(bridge, "Fast Box Blur");
fb.property("Blur Radius").setValue(0.5);
fb.property("Iterations").setValue(3);

// Step 1-2: duplicate; the copy lands above. The upper one keeps the plain name, the lower gets "+ Radial".
var dup = bridge.duplicate();
dup.name = "bridge";
var lower = c.layer(2);
lower.name = "bridge + Radial";
var upper = c.layer(1);
upper.name = "bridge";

// Step 6 first (remove copied Fast Box Blur from the lower copy), then add the radial blur.
var fx = lower.property("ADBE Effect Parade");
while (fx.numProperties > 0) {
  fx.property(1).remove();
}
// Steps 3-5.
var rb = P.effect(lower, "CC Radial Fast Blur");
rb.name = "TECH CC Radial Fast Blur";
rb = lower.property("ADBE Effect Parade").property("TECH CC Radial Fast Blur");
rb.property("Zoom").setValue(2); // Brightest
rb.property("Amount").setValue(82.3);
rb.property("Center").setValue([sx, sy]);

// Steps 7-8: ellipse mask around the sun, feathered. Flat 2D layers: scaled from 420x300 on a 1920 frame (x0.5625) and feather 199-334 -> ASSUMED 150.
var mk = lower.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
mk = lower.property("ADBE Mask Parade").property(mk.propertyIndex);
mk.name = "TECH sun mask";
var cx = 0.61 * W, cy = sy, rx = 118, ry = 85, k = 0.5523;
var es = new Shape();
es.vertices = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
es.inTangents = [[-rx * k, 0], [0, -ry * k], [rx * k, 0], [0, ry * k]];
es.outTangents = [[rx * k, 0], [0, ry * k], [-rx * k, 0], [0, -ry * k]];
es.closed = true;
mk.property("ADBE Mask Shape").setValue(es);
mk.property("ADBE Mask Feather").setValue([150, 150]);

return { comp: c.name, id: c.id, layers: c.numLayers };
