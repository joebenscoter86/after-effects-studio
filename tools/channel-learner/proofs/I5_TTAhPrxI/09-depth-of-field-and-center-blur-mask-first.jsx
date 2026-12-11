// Technique 09: camera depth of field (tried, then off) plus a feathered Fast Box Blur band that keeps headline-band readable, then Motion Blur on 3D layers.
// VERIFY: P.effect with display names "Fast Box Blur", "Fractal Noise" (match names ADBE Box Blur2, ADBE Fractal Noise); P.effect throws if the name is not accepted
// VERIFY: Fast Box Blur properties found by display name "Blur Radius", "Iterations", "Blur Dimensions", "Repeat Edge Pixels" (guess ADBE Box Blur2-0001..0004)
// VERIFY: Blur Dimensions enum: 3 = Horizontal and Vertical (1 horizontal, 2 vertical)
// VERIFY: camera property match names ADBE Camera Options Group / ADBE Camera Zoom / ADBE Camera Depth of Field / ADBE Camera Focus Distance / ADBE Camera Aperture / ADBE Camera Blur Level
// VERIFY: Gradient Ramp match name ADBE Ramp, properties "Start of Ramp", "End of Ramp", "Start Color", "End Color"
// VERIFY: mask match names ADBE Mask Parade / ADBE Mask Atom / ADBE Mask Shape / ADBE Mask Feather / ADBE Mask Mode
// VERIFY: Fractal Noise on an overlay-blended 3D solid gives usable grass texture; comp.shutterAngle 270 accepted
// VERIFY: KeyframeEase on camera Position temporal ease takes a one-element array
$.evalFile(args.prelude);

// Local helper (candidate for the prelude): solid fill on a shape layer made by P.shape.
function addFill(sh, color) {
  var c = P.contents(sh);
  var f = c.addProperty("ADBE Vector Graphic - Fill");
  var idx = f.propertyIndex;
  P.contents(sh).property(idx).property("ADBE Vector Fill Color").setValue(color);
}
function rectShape(c, name, w, h, round, color, pos) {
  var sh = P.shape(c, name);
  var r = P.contents(sh).addProperty("ADBE Vector Shape - Rect");
  r.property("ADBE Vector Rect Size").setValue([w, h]);
  r.property("ADBE Vector Rect Roundness").setValue(round);
  addFill(sh, color);
  sh.layer.threeDLayer = true;
  P.tf(sh.layer, "ADBE Position").setValue(pos);
  return sh.layer;
}
function ellipseShape(c, name, w, h, color, pos) {
  var sh = P.shape(c, name);
  P.ellipse(sh, [w, h]);
  addFill(sh, color);
  sh.layer.threeDLayer = true;
  P.tf(sh.layer, "ADBE Position").setValue(pos);
  return sh.layer;
}

// Scale: tutorial comp is 1920 wide, ours 1080 wide.
var K = 1080 / 1920;
var ZOOM = 1866.7 * K;            // 1050
var APERTURE = 223.7 * K;         // 125.8
var FOCUS = 1875.3 * K;           // 1054.8 (statue sits at z 0, camera ends at z -ZOOM)
var RADIUS = 5.5 * K;             // 3.1
var FEATHER = 214.1 * K;          // 120.4

var c = P.freshComp("09 depth of field and center blur mask", 1080, 1920, 24, 4, [0.05, 0.07, 0.08]);

// Stand-in scene, bottom to top (each new layer lands on top).
// Sky (far)
var sky = P.solid(c, "sky", [0.5, 0.7, 0.9], 1080, 1920);
sky.threeDLayer = true;
P.tf(sky, "ADBE Position").setValue([540, 960, 1500]);
P.tf(sky, "ADBE Scale").setValue([260, 260, 260]);
var rp = P.effect(sky, "ADBE Ramp");
rp.property("Start of Ramp").setValue([540, 0]);
rp.property("End of Ramp").setValue([540, 1920]);
rp.property("Start Color").setValue([0.35, 0.55, 0.85]);
rp.property("End Color").setValue([0.9, 0.93, 0.95]);

// Hill at the horizon (about 50 % down)
var hill = ellipseShape(c, "hill", 3000, 900, [0.35, 0.55, 0.3], [540, 1250, 1000]);

// Grass (meadow layer; the blur band sits just above it)
var grass = P.solid(c, "meadow", [0.25, 0.5, 0.2], 1800, 1100);
grass.threeDLayer = true;
P.tf(grass, "ADBE Position").setValue([540, 1500, 0]);
var gr = P.effect(grass, "ADBE Ramp");
gr.property("Start of Ramp").setValue([900, 950]);
gr.property("End of Ramp").setValue([900, 1650]);
gr.property("Start Color").setValue([0.4, 0.62, 0.3]);
gr.property("End Color").setValue([0.12, 0.3, 0.1]);
var tex = P.solid(c, "meadow texture", [0.5, 0.5, 0.5], 1800, 1100);
tex.threeDLayer = true;
P.tf(tex, "ADBE Position").setValue([540, 1500, 0]);
var fn = P.effect(tex, "Fractal Noise");
tex.blendingMode = BlendingMode.OVERLAY;

// Near branches (top corners, in front of everything, to be softened by depth of field if on)
var br1 = ellipseShape(c, "branch left", 700, 420, [0.1, 0.22, 0.1], [60, 160, -450]);
var br2 = ellipseShape(c, "branch right", 700, 500, [0.1, 0.22, 0.1], [1020, 200, -450]);

// Headline, behind the statue
var head = P.text(c, "BEHIND\nTHE\nSCENES", { size: 190, name: "headline", pos: [540, 600] });
head.threeDLayer = true;
P.tf(head, "ADBE Position").setValue([540, 620, 300]);

// TECH: feathered blur band, adjustment layer just above the meadow-side layers and below the statue and icons
var blur = P.solid(c, "TECH blur band", [1, 1, 1], 1080, 1920);
blur.adjustmentLayer = true;
var fx = P.effect(blur, "Fast Box Blur");
fx.property("Blur Radius").setValue(RADIUS);
fx.property("Iterations").setValue(3);
fx.property("Blur Dimensions").setValue(3);
fx.property("Repeat Edge Pixels").setValue(1);
var mp = blur.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
var mk = blur.property("ADBE Mask Parade").property(mp.propertyIndex);
var shp = new Shape();
shp.vertices = [[90, 380], [990, 380], [990, 1480], [90, 1480]];
shp.closed = true;
mk.property("ADBE Mask Shape").setValue(shp);
mk.property("ADBE Mask Feather").setValue([FEATHER, FEATHER]);
mk.property("ADBE Mask Mode").setValue(MaskMode.ADD);

// Statue (sharp, z 0): head top at 27 % down (y 520)
var body = rectShape(c, "statue body", 260, 1250, 60, [0.95, 0.95, 0.97], [500, 1330, 0]);
var sh = ellipseShape(c, "statue head", 150, 170, [0.95, 0.95, 0.97], [500, 605, 0]);

// Icon row in front of the statue (about 7 icons across 59 % of the width)
var icons = [];
var i;
for (i = 0; i < 7; i++) {
  // z -150: perspective scales by 1050/900 = 1.17 about the centre, so the row is laid out narrower
  icons.push(ellipseShape(c, "icon " + (i + 1), 56, 56, [1, 1, 1], [540 + (i - 3) * 78, 1310, -150]));
}

// Camera: zoom scaled with the picture, pull-back over the comp.
var cam = c.layers.addCamera("camera", [540, 960]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
cam.property("ADBE Transform Group").property("ADBE Position").setValue([540, 960, -ZOOM]);
var pos = cam.property("ADBE Transform Group").property("ADBE Position");
pos.setValueAtTime(0.2, [540, 960, -ZOOM * 0.67]);
pos.setValueAtTime(3.4, [540, 960, -ZOOM]);
// Starts fast, settles slowly (recipe 04's ease is not given here).
pos.setTemporalEaseAtKey(1, [new KeyframeEase(0, 16)], [new KeyframeEase(0, 16)]);
pos.setTemporalEaseAtKey(2, [new KeyframeEase(0, 90)], [new KeyframeEase(0, 90)]);

// Camera Options: Depth of Field. The recipe turns it on, finds the headline unreadable, then turns it off.
// ASSUMED: the finished build has it off (step 3); pass args.dof = true to see the "tried" state.
var co = cam.property("ADBE Camera Options Group");
co.property("ADBE Camera Depth of Field").setValue(args.dof ? 1 : 0);
co.property("ADBE Camera Focus Distance").setValue(FOCUS);
co.property("ADBE Camera Aperture").setValue(APERTURE);
co.property("ADBE Camera Blur Level").setValue(100);

// Step 7: Motion Blur switch on every 3D layer (and the comp's button).
c.motionBlur = true;
c.shutterAngle = 270; // ASSUMED: the shutter angle is unknown; a long shutter was suggested by the streaks
for (i = 1; i <= c.numLayers; i++) {
  if (c.layer(i).threeDLayer) c.layer(i).motionBlur = true;
}

return { comp: c.name, id: c.id, layers: c.numLayers };
