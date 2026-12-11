// Technique 10: Motion Blur layer switch on every 3D layer + comp Enable Motion Blur, over a camera pull-out loop.
// VERIFY: P.effect display names "Gradient Ramp", "Gaussian Blur", "Fast Box Blur", "Tint"
// VERIFY: effect property display names: "Start of Ramp", "Start Color", "End of Ramp", "End Color", "Blurriness", "Blur Radius" (Fast Box Blur; may be "Blurriness"), "Amount to Tint"
// VERIFY: setting layer.parent keeps local transform values (not compensated); positions are set AFTER parenting
// VERIFY: camera.autoOrient = AutoOrientType.NO_AUTO_ORIENT is accepted; "ADBE Camera Options Group" / "ADBE Camera Zoom"
// VERIFY: comp.motionBlur, comp.shutterAngle, comp.shutterPhase, comp.workAreaStart/workAreaDuration exist
// VERIFY: shape matchNames ADBE Vector Rect Size / Position / Roundness, ADBE Vector Ellipse Size / Position
// VERIFY: ADBE Mask Atom, ADBE Mask Shape, ADBE Mask Feather, mask.inverted
// VERIFY: KeyframeEase on a 3D spatial Position key takes one ease object per setTemporalEaseAtKey call
$.evalFile(args.prelude);
var W = 1080, H = 1920, ZOOM = 1800; // ASSUMED zoom 1800 = wide-view camera distance (recipe 04's value not in this recipe)
var c = P.freshComp("10 motion blur final", W, H, 24, 5, [0.1, 0.2, 0.1]);

// k = scale factor that keeps a layer's screen size the same at the wide view when it sits at depth z
function place(layer, z, sx, sy) {
  var k = (ZOOM + z) / ZOOM;
  layer.threeDLayer = true;
  P.tf(layer, "ADBE Position").setValue([W / 2 + (sx - W / 2) * k, H / 2 + (sy - H / 2) * k, z]);
  P.tf(layer, "ADBE Scale").setValue([100 * k, 100 * k, 100 * k]);
}
function part(layer, kind, size, pos, color, round) {
  var gi = layer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").propertyIndex;
  var m = (kind === "ellipse") ? "ADBE Vector Shape - Ellipse" : "ADBE Vector Shape - Rect";
  var pre = (kind === "ellipse") ? "ADBE Vector Ellipse " : "ADBE Vector Rect ";
  var cont = function () { return layer.property("ADBE Root Vectors Group").property(gi).property("ADBE Vectors Group"); };
  cont().addProperty(m);
  cont().property(m).property(pre + "Size").setValue(size);
  cont().property(m).property(pre + "Position").setValue(pos);
  if (round) cont().property(m).property("ADBE Vector Rect Roundness").setValue(round);
  cont().addProperty("ADBE Vector Graphic - Fill");
  cont().property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(color);
}
function ramp(layer, p1, c1, p2, c2) {
  var e = P.effect(layer, "Gradient Ramp");
  e.property("Start of Ramp").setValue(p1);
  e.property("Start Color").setValue(c1);
  e.property("End of Ramp").setValue(p2);
  e.property("End Color").setValue(c2);
}
function rectShape(x1, y1, x2, y2) {
  var s = new Shape();
  s.vertices = [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
  s.closed = true;
  return s;
}
function addMask(layer, shape, feather, inverted) {
  var mp = layer.property("ADBE Mask Parade");
  mp.addProperty("ADBE Mask Atom");
  var m = layer.property("ADBE Mask Parade").property(1);
  m.property("ADBE Mask Shape").setValue(shape);
  m.property("ADBE Mask Feather").setValue([feather, feather]);
  if (inverted) m.inverted = true;
}

var mbLayers = []; // layers that get the Motion Blur switch

// sky (far)
var sky = P.solid(c, "sky", [0.5, 0.7, 1], W, H);
ramp(sky, [540, 0], [0.25, 0.5, 0.95], [540, 1100], [0.85, 0.93, 1]);
place(sky, 1500, W / 2, H / 2);
mbLayers.push(sky);

// headline behind the statue, two lines
var head = P.text(c, "MOTION\rBLUR", { size: 170, name: "headline", pos: [540, 800] });
place(head, 300, 540, 800);
mbLayers.push(head);

// meadow: lower half from the horizon (51 % down)
var mead = P.solid(c, "meadow", [0.2, 0.6, 0.2], W, 940);
ramp(mead, [540, 0], [0.45, 0.75, 0.3], [540, 940], [0.05, 0.3, 0.12]);
var gb = P.effect(mead, "Gaussian Blur");
gb.property("Blurriness").setValue(12);
place(mead, 400, 540, 1450);
mbLayers.push(mead);

// blur band (recipe 09): 2D adjustment layer, Fast Box Blur radius 5.5, feathered mask on the horizon
var band = c.layers.addSolid([1, 1, 1], "blur band", W, H, 1, c.duration);
band.adjustmentLayer = true;
var fb = P.effect(band, "Fast Box Blur");
fb.property("Blur Radius").setValue(5.5);
addMask(band, rectShape(0, 780, W, 1120), 120, false); // 214.1 px on 1920 wide, scaled to 1080 wide
mbLayers.push(band);

// statue (white stand-in): head top at 28 % down, cut by the bottom edge
var st = c.layers.addShape();
st.name = "statue";
part(st, "rect", [200, 900], [0, 560], [1, 1, 1], 40);
part(st, "rect", [260, 140], [0, 180], [1, 1, 1], 60);
part(st, "ellipse", [110, 130], [0, 65], [1, 1, 1]);
part(st, "rect", [230, 36], [0, 360], [0.8, 0.85, 0.9], 12); // keyboard
place(st, 0, 540, 540);
mbLayers.push(st);

// branches (near, heavily blurred), top corners
var trees = [];
var tl = c.layers.addShape(); tl.name = "tree left";
part(tl, "ellipse", [520, 1000], [0, 0], [0.05, 0.25, 0.08]);
place(tl, -600, 60, 300);
P.effect(tl, "Gaussian Blur").property("Blurriness").setValue(40);
var tr = c.layers.addShape(); tr.name = "tree right";
part(tr, "ellipse", [520, 1000], [0, 0], [0.06, 0.3, 0.1]);
place(tr, -600, 1020, 320);
P.effect(tr, "Gaussian Blur").property("Blurriness").setValue(40);
mbLayers.push(tl); mbLayers.push(tr);

// twelve icons, in front of the statue, one row x 24-79 %, 66 % down, in point 1;10 (comp 24 fps -> 1.333 s)
var i, ic;
for (i = 0; i < 12; i++) {
  ic = c.layers.addShape();
  ic.name = "icon " + (i + 1);
  part(ic, "rect", [38, 38], [0, 0], [1, 1, 1], 9);
  place(ic, -300, 0.24 * W + 20 + i * 48.5, 0.66 * H);
  ic.inPoint = 1.333; // ASSUMED: 1;10 at 29.97 fps ~ 1.33 s
  mbLayers.push(ic);
}

// camera on a parented null pair
var outer = c.layers.addNull(); outer.name = "camera outer null"; outer.threeDLayer = true;
var inner = c.layers.addNull(); inner.name = "camera inner null"; inner.threeDLayer = true;
var cam = c.layers.addCamera("Camera", [W / 2, H / 2]);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
cam.parent = inner;
inner.parent = outer;
P.tf(outer, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(inner, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(inner, "ADBE Position").setValue([0, 0, 0]);
P.tf(cam, "ADBE Position").setValue([W / 2, H / 2, -ZOOM]);
mbLayers.push(outer); mbLayers.push(inner);

// move: close (camera 1.55x closer: z +639) hold to 1.33 s, pull out to wide by 2.4 s, hold, small drift 3.0-4.0 s
var pos = P.tf(outer, "ADBE Position");
var times = [0, 1.333, 2.4, 3.0, 4.0];
var vals = [[0, 0, 639], [0, 0, 639], [0, 0, 0], [0, 0, 0], [-8, 10, 0]]; // ASSUMED pull-out length ~1.07 s; drift size from the recipe's % figures
var n;
for (n = 0; n < times.length; n++) pos.setValueAtTime(times[n], vals[n]);
for (n = 1; n <= times.length; n++) {
  pos.setTemporalEaseAtKey(n, [new KeyframeEase(0, 60)], [new KeyframeEase(0, 60)]);
}

// grade + vignette on top (no motion blur switch on these)
var vig = P.solid(c, "vignette", [0, 0, 0], W, H);
addMask(vig, rectShape(120, 200, W - 120, H - 200), 400, true);
P.tf(vig, "ADBE Opacity").setValue(60);
var grade = c.layers.addSolid([1, 1, 1], "grade", W, H, 1, c.duration);
grade.adjustmentLayer = true;
var tn = P.effect(grade, "Tint");
tn.property("Amount to Tint").setValue(20);

// THE TECHNIQUE: Motion Blur switches on every 3D layer (not camera, not the top adjustment layers), then the comp button.
// TECH note: the switch is a layer property; "before" = c.motionBlur = false (or each layer.motionBlur = false).
for (i = 0; i < mbLayers.length; i++) mbLayers[i].motionBlur = true;
c.motionBlur = true;
c.shutterAngle = 180; // default; recipe says not shown
c.shutterPhase = -90; // ASSUMED default centred on the frame
c.workAreaStart = 0;
c.workAreaDuration = 4.43; // work area 0 to 4;13 at 29.97

return { comp: c.name, id: c.id, layers: c.numLayers, motionBlurLayers: mbLayers.length };
