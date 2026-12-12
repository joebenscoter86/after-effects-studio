// Technique 06: handheld sway = wiggle(0.5, 8) on a two-node camera's Point of Interest.
// Scaled for a 1080-wide comp: the recipe's comp is 1920 wide with Zoom 1866.7 and amplitude 8,
// so Zoom = 1866.7 * 1080/1920 = 1050 and amplitude = 8 * 0.5625 = 4.5 (same 0.25 degree swing).
// VERIFY: P.effect(layer, "ADBE Ramp") is the Gradient Ramp match name (a match name, not the display name "Gradient Ramp").
// VERIFY: expression `thisComp.layer("TECH shake switch").enabled` returns the layer's eye/enabled switch state.
// VERIFY: layer.parent = nullLayer keeps the camera's own Position values (no compensation) when set from script.
// VERIFY: camera addCamera("name", [x,y]) creates a two-node camera with Point of Interest; its default POI is the centre point given.
// VERIFY: layer.threeDLayer = true on solids/shapes; comp.layers.addNull() returns a Layer whose "Position" is settable.
$.evalFile(args.prelude);
var W = 1080, H = 1920, ZOOM = 1050;
var c = P.freshComp("06 handheld camera wiggle", W, H, 24, 5, [0.05, 0.03, 0.08]);

// Place a 3D solid at depth z, scaled so it fills the same screen size as at z=0 times k.
function depthSolid(name, color, w, h, x, y, z) {
  var l = P.solid(c, name, color, w, h);
  l.threeDLayer = true;
  var s = 100 * (ZOOM + z) / ZOOM;
  P.tf(l, "ADBE Position").setValue([x, y, z]);
  P.tf(l, "ADBE Scale").setValue([s, s, s]);
  return l;
}
// Screen-space coordinates (x,y) from the frame centre are kept by moving x,y with the same factor.
function atDepth(name, color, w, h, sx, sy, z) {
  var f = (ZOOM + z) / ZOOM;
  return depthSolid(name, color, w, h, W / 2 + (sx - W / 2) * f, H / 2 + (sy - H / 2) * f, z);
}

// Back to front: sky, sun, far skyline, railway, road, mid figure, near palm trunk.
var sky = atDepth("sky", [1, 0.5, 0.3], 1400, 2400, W / 2, H / 2, 1500);
var ramp = P.effect(sky, "ADBE Ramp");
ramp.property("Start of Ramp").setValue([700, 0]);
ramp.property("Start Color").setValue([0.15, 0.1, 0.35]);
ramp.property("End of Ramp").setValue([700, 2300]);
ramp.property("End Color").setValue([1, 0.55, 0.25]);
atDepth("sun", [1, 0.9, 0.5], 360, 360, 700, 900, 1200);
atDepth("far skyline", [0.25, 0.15, 0.3], 1300, 420, W / 2, 1050, 900);
atDepth("railway", [0.15, 0.1, 0.2], 1500, 60, W / 2, 1150, 500);
atDepth("road", [0.1, 0.08, 0.12], 1500, 520, W / 2, 1500, 200);
atDepth("figure", [0.05, 0.04, 0.06], 120, 420, 360, 1350, 0);
atDepth("palm trunk", [0.04, 0.12, 0.08], 80, 1100, 900, 1100, -300);
atDepth("palm leaves", [0.04, 0.2, 0.1], 420, 120, 900, 560, -300);

// The scene's own move: a null that drifts and loops; the camera is parented to it.
var mv = c.layers.addNull(5);
mv.name = "camera move";
mv.threeDLayer = true;
P.tf(mv, "ADBE Position").setValue([0, 0, 0]);
// SUBSTITUTE: the earlier techniques' parallax loop, as a slow looping sine drift on the null.
P.tf(mv, "ADBE Position").expression = "[Math.sin(time*Math.PI*2/5)*60, Math.cos(time*Math.PI*2/5)*20, 0]";

// Two-node camera at the recipe's zoom (scaled), aimed at the frame centre.
var cam = c.layers.addCamera("camera", [W / 2, H / 2]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
P.tf(cam, "ADBE Position").setValue([W / 2, H / 2, -ZOOM]);
P.tf(cam, "ADBE Point of Interest").setValue([W / 2, H / 2, 0]);
cam.parent = mv;

// The technique: a switch layer (named TECH so the runner can disable it for "before") and the expression.
var sw = c.layers.addNull(5);
sw.name = "TECH shake switch";
sw.enabled = true;
P.tf(cam, "ADBE Point of Interest").expression =
  'thisComp.layer("TECH shake switch").enabled ? wiggle(0.5,4.5) : value;';

return { comp: c.name, id: c.id, layers: c.numLayers };
