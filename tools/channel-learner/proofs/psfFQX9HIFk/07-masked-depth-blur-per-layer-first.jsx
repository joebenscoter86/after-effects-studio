// Technique 7: faked depth of field. A masked Fast Box Blur on an adjustment layer over the backdrop,
// plus a Fast Box Blur with its own radius on each nearer layer.
// VERIFY: P.effect(layer, "Fast Box Blur") - display name accepted by addProperty (match name ADBE Box Blur2)
// VERIFY: Fast Box Blur property names "Blur Radius", "Iterations", "Blur Dimensions", "Repeat Edge Pixels"
// VERIFY: Blur Dimensions menu: 1 = Horizontal and Vertical, 2 = Horizontal, 3 = Vertical
// VERIFY: "Gradient Ramp" properties "Start of Ramp", "Start Color", "End of Ramp", "End Color"
// VERIFY: "CC Bend It" display name and properties "Bend", "Start", "End"
// VERIFY: mask path match name "ADBE Mask Shape", feather "ADBE Mask Feather", mask mode via "ADBE Mask Mode" (MaskMode.ADDITIVE)
// VERIFY: layer.adjustmentLayer = true on a solid made with P.solid
// VERIFY: effect.name can be renamed to "TECH ..." (effect.name = ...)
$.evalFile(args.prelude);
var W = 1080, H = 1920;
var K = 1920 / 1080; // ASSUMED: the tutorial's pixel values are for a 1080-high comp; ours is 1920 high, so blur radii and feather are scaled by 1.78
var c = P.freshComp("07 masked depth blur", W, H, 24, 4, [0.1, 0.05, 0.12]);

function fillOf(sh, color) {
  var cont = P.contents(sh);
  var f = cont.addProperty("ADBE Vector Graphic - Fill");
  cont.property(f.propertyIndex).property("ADBE Vector Fill Color").setValue(color);
}
function rectPath(sh, x0, y0, x1, y1) {
  P.path(sh, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], null, null, true);
}
// One shape layer, one colour, many rectangles: boxes = [[x0,y0,x1,y1], ...] in comp pixels.
function boxes(name, color, list) {
  var sh = P.shape(c, name);
  var i;
  for (i = 0; i < list.length; i++) rectPath(sh, list[i][0], list[i][1], list[i][2], list[i][3]);
  fillOf(sh, color);
  return sh.layer;
}
function blur(layer, radius, label) {
  var e = P.effect(layer, "Fast Box Blur");
  e.name = "TECH " + label;
  e.property("Blur Radius").setValue(radius * K);
  e.property("Iterations").setValue(3);
  e.property("Blur Dimensions").setValue(1);
  e.property("Repeat Edge Pixels").setValue(1);
  return e;
}

// Build bottom to top: each addition lands on top of the stack.
// 1. backdrop: sunset gradient, sun disc and a far skyline that crosses the mask edge
var sky = P.solid(c, "backdrop sky", [0.9, 0.5, 0.3], W, H);
var g = P.effect(sky, "Gradient Ramp");
g.property("Start of Ramp").setValue([W / 2, 0]);
g.property("Start Color").setValue([0.25, 0.2, 0.5]);
g.property("End of Ramp").setValue([W / 2, H * 0.6]);
g.property("End Color").setValue([1, 0.62, 0.3]);
var sun = P.shape(c, "backdrop sun");
P.ellipse(sun, [300, 300]);
fillOf(sun, [1, 0.9, 0.6]);
P.tf(sun.layer, "ADBE Position").setValue([780, 780]);
var city = [];
var bx;
for (bx = 0; bx < 9; bx++) city.push([bx * 130 - 20, 760 + ((bx * 97) % 5) * 60, bx * 130 + 90, 1920]);
var sky2 = boxes("backdrop skyline", [0.45, 0.3, 0.45], city);
// thin bright window stripes in the skyline: show softness below the mask edge, sharpness above
var stripes = [];
var sy;
for (sy = 1000; sy < 1800; sy += 60) stripes.push([0, sy, W, sy + 8]);
var st = boxes("backdrop stripes", [1, 0.8, 0.5], stripes);

// 2. adjustment layer: blur mask, directly above the backdrop layers, below the bridge
var adj = P.solid(c, "TECH blur mask", [1, 1, 1], W, H);
adj.adjustmentLayer = true;
blur(adj, 4, "Fast Box Blur backdrop");
var mk = adj.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
mk = adj.property("ADBE Mask Parade").property(mk.propertyIndex);
var ms = new Shape();
// ASSUMED: top edge 50 % down (960 px, the underside of the bridge deck); sides and bottom outside the picture
ms.vertices = [[-300, 960], [W + 300, 960], [W + 300, H + 300], [-300, H + 300]];
ms.closed = true;
mk.property("ADBE Mask Shape").setValue(ms);
mk.property("ADBE Mask Mode").setValue(MaskMode.ADDITIVE);
mk.property("ADBE Mask Feather").setValue([48 * K, 48 * K]);

// 3. bridge and trains (sharp, radius 0.5)
var bridge = boxes("bridge", [0.08, 0.06, 0.12], [
  [0, 730, W, 760], [0, 940, W, 960],       // rail and deck underside
  [30, 460, 480, 825], [580, 460, 1030, 825] // trains: 24-43 % down
]);
var i;
var piers = [];
for (i = 0; i < 9; i++) piers.push([i * 135 + 40, 960, i * 135 + 70, 1250]);
var pierLayer = boxes("bridge piers", [0.08, 0.06, 0.12], piers);
// ASSUMED: piers and deck are one layer in the tutorial; kept as two shape layers here, both blurred 0.5
var win = [];
for (i = 0; i < 7; i++) win.push([50 + i * 62, 520, 90 + i * 62, 580]);
var winL = boxes("bridge train windows", [1, 0.85, 0.5], win);
var bridgeLayers = [bridge, pierLayer, winL];
for (i = 0; i < 3; i++) blur(bridgeLayers[i], 0.5, "Fast Box Blur bridge");

// 4. palm (blur 2 + CC Bend It)
var palm = boxes("palm", [0.05, 0.12, 0.1], [[60, 230, 100, 1380]]);
var frSh = P.shape(c, "palm fronds");
var leaves = [[[80, 240], [330, 330], [80, 300]], [[80, 240], [-170, 340], [80, 300]], [[80, 240], [250, 140], [100, 290]], [[80, 240], [-100, 150], [60, 290]]];
for (i = 0; i < leaves.length; i++) P.path(frSh, leaves[i], null, null, true);
fillOf(frSh, [0.05, 0.12, 0.1]); // fill added after all paths, as in boxes()
var frl = frSh.layer;
var palmLayers = [palm, frl];
for (i = 0; i < 2; i++) {
  var bend = P.effect(palmLayers[i], "CC Bend It");
  bend.property("Bend").setValue(-2);   // ASSUMED: static; the tutorial's stopwatch may be animating it
  bend.property("Start").setValue([80, 1380]); // ASSUMED: trunk base
  bend.property("End").setValue([80, 230]);    // ASSUMED: crown
  blur(palmLayers[i], 2, "Fast Box Blur palm");
}

// 5. road: low band, 78-100 % down, radius 1.7
var road = boxes("road", [0.15, 0.13, 0.18], [[0, 1500, W, H]]);
var lanes = [];
for (i = 0; i < 6; i++) lanes.push([i * 200, 1640, i * 200 + 110, 1660]);
var lane = boxes("road lane marks", [0.9, 0.85, 0.7], lanes);
blur(road, 1.7, "Fast Box Blur road");
blur(lane, 1.7, "Fast Box Blur road");

// 6. figure (no blur): 37-48 % across, from 45 % down to the bottom
var fig = boxes("figure", [0.02, 0.02, 0.04], [[400, 960, 520, H]]);
var head = P.shape(c, "figure head");
P.ellipse(head, [110, 110]);
fillOf(head, [0.02, 0.02, 0.04]);
P.tf(head.layer, "ADBE Position").setValue([460, 900]);
var rim = boxes("figure rim light", [1, 0.7, 0.4], [[512, 980, 520, 1700]]);

// 7. car (nearest, lower right, blur 5, runs off right and bottom)
var car = boxes("car", [0.5, 0.05, 0.08], [[780, 1250, 1300, H + 100]]);
var tail = boxes("car tail lights", [1, 0.1, 0.1], [[800, 1300, 900, 1340], [1000, 1300, 1100, 1340]]);
var plate = boxes("car plate", [0.95, 0.95, 0.9], [[900, 1360, 1000, 1390]]);
var carLayers = [car, tail, plate];
for (i = 0; i < 3; i++) blur(carLayers[i], 5, "Fast Box Blur car");

return { comp: c.name, id: c.id, layers: c.numLayers };
