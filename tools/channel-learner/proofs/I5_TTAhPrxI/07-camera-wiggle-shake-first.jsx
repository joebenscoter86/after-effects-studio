// Technique 07: handheld shake = wiggle on the Point of Interest of a two-node camera (parented to a null).
// VERIFY: addCamera type: comp.layers.addCamera(name, [x,y]) makes a two-node camera by default.
// VERIFY: camera.property("ADBE Camera Options Group").property("ADBE Camera Zoom") is Zoom in px.
// VERIFY: "ADBE Ramp-0001..0004" = Gradient Ramp Start Point, Start Color, End Point, End Color.
// VERIFY: parenting camera to a 3D null: POI/Position then read as offsets from the null (recipe says so); check the picture is framed and the POI wiggle turns the camera.
// VERIFY: "ADBE Point of Interest" and "ADBE Position" on the camera's transform group.
// VERIFY: "ADBE Vector Shape - Rect" with "ADBE Vector Rect Size"; "ADBE Vector Graphic - Fill" with "ADBE Vector Fill Color".
// VERIFY: the expression is not disabled by a layer switch; the runner "switches off" by camera POI expressionEnabled = false (camera layer is named "TECH camera").
$.evalFile(args.prelude);

var W = 1080, H = 1920;
var K = W / 1920;            // 0.5625: our comp's size ÷ the tutorial comp's size
var ZOOM = 1866.7 * K;       // 1050: Zoom scaled with the objects it frames (not by angle)
var AMP = 8 * K;             // 4.5 units: keeps the shake ~0.4 % of width like the tutorial's 8 in 1920
// ASSUMED: amplitude scaled with the comp size so the picture shift stays at the tutorial's share of width.
var c = P.freshComp("07 camera wiggle shake", W, H, 24, 5, [0.05, 0.06, 0.1]);

// helper (prelude candidate): filled rectangle or ellipse on a shape layer
function blob(name, kind, size, pos, color, z, rot) {
  var sh = P.shape(c, name);
  var g = P.contents(sh);
  if (kind === "ellipse") {
    P.ellipse(sh, size);
  } else {
    var r = g.addProperty("ADBE Vector Shape - Rect");
    r.property("ADBE Vector Rect Size").setValue(size);
  }
  var f = P.contents(sh).addProperty("ADBE Vector Graphic - Fill");
  P.contents(sh).property(f.propertyIndex).property("ADBE Vector Fill Color").setValue(color);
  sh.layer.threeDLayer = true;
  place(sh.layer, pos, z, rot);
  return sh.layer;
}
// put a layer at depth z and scale it so it keeps the size it would have at z = 0
function place(l, pos, z, rot) {
  var s = 100 * (ZOOM + z) / ZOOM;
  P.tf(l, "ADBE Position").setValue([pos[0], pos[1], z]);
  P.tf(l, "ADBE Scale").setValue([s, s, s]);
  if (rot) P.tf(l, "ADBE Rotate Z").setValue(rot);
}

// sky: gradient ramp on a far solid
var sky = P.solid(c, "sky", [0.1, 0.1, 0.2], W, H);
sky.threeDLayer = true;
place(sky, [W / 2, H / 2], 1500);
var ramp = P.effect(sky, "ADBE Ramp");
ramp.property("ADBE Ramp-0001").setValue([W / 2, 0]);
ramp.property("ADBE Ramp-0002").setValue([0.15, 0.2, 0.45]);
ramp.property("ADBE Ramp-0003").setValue([W / 2, H]);
ramp.property("ADBE Ramp-0004").setValue([0.95, 0.65, 0.45]);

// far hills
blob("far hills", "ellipse", [1800, 700], [W / 2, 1150], [0.2, 0.3, 0.4], 900);
// title behind the statue
var t = P.text(c, "COMP ROOM", { size: 150, name: "title", pos: [W / 2, 760], color: [1, 1, 1] });
t.threeDLayer = true;
place(t, [W / 2, 760], 400);
// statue: body + head
blob("statue body", "rect", [260, 900], [W / 2, 1400], [0.75, 0.75, 0.8], 0);
blob("statue head", "ellipse", [200, 240], [W / 2, 900], [0.8, 0.8, 0.85], 0);
// near hills / grass
blob("near hills", "ellipse", [1600, 600], [W / 2, 1750], [0.1, 0.35, 0.15], -150);
// icon row in front of the statue
var i, x;
for (i = 0; i < 6; i++) {
  x = 180 + i * 144;
  blob("icon " + (i + 1), "rect", [70, 70], [x, 1250], [0.95, 0.8, 0.25], -100);
}
// foreground branches (dark, near the camera)
blob("branch left", "rect", [700, 70], [150, 140], [0.05, 0.12, 0.05], -300, 25);
blob("branch right", "rect", [700, 70], [930, 220], [0.05, 0.12, 0.05], -300, -25);

// control null, then the two-node camera parented to it
var n = c.layers.addNull();
n.name = "cam control";
n.threeDLayer = true;
P.tf(n, "ADBE Position").setValue([W / 2, H / 2, 0]);
var cam = c.layers.addCamera("TECH camera", [W / 2, H / 2]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
cam.parent = n;
P.tf(cam, "ADBE Position").setValue([0, 0, -ZOOM]);
P.tf(cam, "ADBE Point of Interest").setValue([0, 0, 0]);
// the one technique step: expression on Point of Interest
P.tf(cam, "ADBE Point of Interest").expression = "wiggle(1," + AMP + ")";

return { comp: c.name, id: c.id, layers: c.numLayers };
