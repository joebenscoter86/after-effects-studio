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

// Art build (brief.md): sky plate with the sun, bridge cut-out; art folder passed as args.art.
var folder = app.project.items.addFolder("art 08");
function imp(n) {
  var io = new ImportOptions(new File(args.art + "/" + n));
  var it = app.project.importFile(io);
  it.parentFolder = folder;
  return it;
}
var skyIt = imp("sky.png");
var bridgeIt = imp("bridge.png");
var sky = c.layers.add(skyIt);
sky.name = "Sky";
// Sun pixel from the brief (732,1103); recipe 63.5 % / 54 % applies to the example, brief wins on the art.
var sx = 732, sy = 1103;
var bridge = c.layers.add(bridgeIt);
bridge.name = "Bridge";
// Recipe step 1: the bridge layer already carries Fast Box Blur 0.5 / 3.
var fb = P.effect(bridge, "ADBE Box Blur2");
fb.property("Blur Radius").setValue(0.5);
fb.property("Iterations").setValue(3);

// Step 1-2: duplicate; the copy lands above. The upper one keeps the plain name, the lower gets "+ Radial".
var dup = bridge.duplicate();
dup.name = "Bridge";
var lower = c.layer(2);
lower.name = "Bridge + Radial";
var upper = c.layer(1);
upper.name = "Bridge";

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

// Art lift (not a technique value): the copy's own pixels are dim, so brighten what the blur reads. Exposure sits above the radial blur.
var ex = P.effect(lower, "ADBE Exposure2");
ex.name = "TECH art lift";
ex = lower.property("ADBE Effect Parade").property("TECH art lift");
ex.property("Exposure").setValue(args.lift === undefined ? 2 : args.lift);
ex.moveTo(1);

// Steps 7-8: ellipse mask around the sun, feathered. Flat 2D layers: scaled from 420x300 on a 1920 frame (x0.5625) and feather 199-334 -> ASSUMED 150.
var mk = lower.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
mk = lower.property("ADBE Mask Parade").property(mk.propertyIndex);
mk.name = "TECH sun mask";
var cx = sx - 0.025 * W, cy = sy, rx = 118, ry = 85, k = 0.5523;
var es = new Shape();
es.vertices = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
es.inTangents = [[-rx * k, 0], [0, -ry * k], [rx * k, 0], [0, ry * k]];
es.outTangents = [[rx * k, 0], [0, ry * k], [-rx * k, 0], [0, -ry * k]];
es.closed = true;
mk.property("ADBE Mask Shape").setValue(es);
mk.property("ADBE Mask Feather").setValue([150, 150]);

return { comp: c.name, id: c.id, layers: c.numLayers };
