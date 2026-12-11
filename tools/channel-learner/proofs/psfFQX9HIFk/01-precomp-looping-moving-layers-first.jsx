// Technique 01: bridge with two converging trains, packed into one pre-comp.
// VERIFY: layer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group") then re-fetch by numProperties (last group)
// VERIFY: "ADBE Vector Graphic - Fill" and "ADBE Vector Fill Color" match names
// VERIFY: setTemporalEaseAtKey on Position takes ONE KeyframeEase per direction (2D position, not separated)
// VERIFY: new shape layers start at Position [0,0]; the script sets Position explicitly anyway
// VERIFY: comp.layers.precompose([1,2,3], name, true) leaves one layer at index 1 in the outer comp
// VERIFY: 82 frames at 29.97 = 2.7361 s is used as the second key time (comp runs 24 fps)
// SUBSTITUTE: the three imported PNG artworks (bridge, two train cars) are replaced by shape layers drawn at "native" size.
// SUBSTITUTE: selecting keys + F9 and the Pre-compose dialog are done with setTemporalEaseAtKey and layers.precompose.
$.evalFile(args.prelude);

var W = 1080, H = 1920;
var k = W / 1920; // tutorial comp was 1920 wide; everything is scaled by this
// ASSUMED: the 1920x1080 scene is shown at 0.5625 on the tall frame, centred (comp centre 960,540 -> 540,960)
function mx(x) { return W / 2 + (x - 960) * k; }
function my(y) { return H / 2 + (y - 540) * k; }

// remove earlier builds (outer comp via freshComp, inner pre-comp by name)
var INNER = "bridge and trains";
var i, it;
for (i = app.project.numItems; i >= 1; i--) {
  it = app.project.item(i);
  if (it instanceof CompItem && it.name === INNER) it.remove();
}
var c = P.freshComp("01 precomp looping moving layers", W, H, 24, 6, [0, 0, 0]);

// add one filled rectangle group to a shape layer (centre cx,cy in the layer's own pixels)
function rect(layer, w, h, cx, cy, color) {
  var root = layer.property("ADBE Root Vectors Group");
  root.addProperty("ADBE Vector Group");
  var gi = root.numProperties;
  var cont = root.property(gi).property("ADBE Vectors Group");
  var p = cont.addProperty("ADBE Vector Shape - Group");
  var s = new Shape();
  s.vertices = [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]];
  s.closed = true;
  cont = root.property(gi).property("ADBE Vectors Group");
  cont.property(p.propertyIndex).property("ADBE Vector Shape").setValue(s);
  cont.addProperty("ADBE Vector Graphic - Fill");
  cont = root.property(gi).property("ADBE Vectors Group");
  cont.property(cont.numProperties).property("ADBE Vector Fill Color").setValue(color);
}

// Layers are added bottom-up so the final stack is bridge (top), train A, train B.
function train(name) {
  var l = c.layers.addShape();
  l.name = name;
  // native size 1623 x 516, centre on the layer origin
  rect(l, 1623, 516, 0, 0, [0.16, 0.36, 0.78]);      // blue body
  rect(l, 1623, 70, 0, 120, [0.78, 0.8, 0.84]);      // silver band
  var x;
  for (x = -640; x <= 640; x += 320) rect(l, 200, 150, x, -90, [0.85, 0.93, 1]); // windows
  rect(l, 1623, 40, 0, -238, [0.62, 0.64, 0.7]);     // roof strip
  return l;
}
var trainB = train("train B");
var trainA = train("train A");

var bridge = c.layers.addShape();
bridge.name = "bridge";
// native size about 1651 x 499 (109.5 % of it spans 94 % of the tutorial's width); centre on the origin
var BW = 1651, BH = 499;
var pink = [0.95, 0.55, 0.45];
var deep = [0.86, 0.4, 0.3];
var top = -BH / 2;
rect(bridge, BW, 0.06 * BH, 0, top + 0.03 * BH, deep);                  // roof line
var px;
for (px = 0; px < 2; px++) rect(bridge, 30, 0.2 * BH, -BW / 2 + 15 + px * (BW - 30), top + 0.16 * BH, deep); // end posts
rect(bridge, BW, 0.25 * BH, 0, top + 0.385 * BH, pink);                 // deck + rail, 26 % to 51 % of its height
rect(bridge, BW, 0.02 * BH, 0, top + 0.26 * BH, deep);                  // top rail edge
// nine pillars, pitch about 11.8 % of the bridge width, last two closer (10 %, 9 %)
var pitch = [0.118, 0.118, 0.118, 0.118, 0.118, 0.118, 0.118, 0.10, 0.09];
var total = 0;
for (i = 0; i < 8; i++) total += pitch[i];
// ASSUMED: the gaps list is the 8 gaps between 9 pillars; 7 even gaps then 10 % and 9 % would be 9 gaps, so the last gap is dropped
var tot8 = 0;
for (i = 0; i < 8; i++) tot8 += pitch[i];
var sx = -tot8 * BW / 2;
var pxp = sx;
for (i = 0; i < 9; i++) {
  rect(bridge, 0.029 * BW, 0.49 * BH, pxp, top + 0.51 * BH + 0.245 * BH, pink);
  if (i < 8) pxp += pitch[i] * BW;
}

// stack: bridge on top, then A, then B. Added bottom-up: bridge was added last, so it is on top already.

// transforms: scale by recipe percentage times k (art is drawn at tutorial pixel size)
function setScale(l, pct) { P.tf(l, "ADBE Scale").setValue([pct * k, pct * k, 100]); }
setScale(trainA, 44.6);
setScale(trainB, 44.6);
setScale(bridge, 109.5);
P.tf(bridge, "ADBE Position").setValue([mx(960), my(613)]);

// trains: positions after the +73 y drag
var tEnd = 82 / 29.97;
var pa = P.tf(trainA, "ADBE Position");
var pb = P.tf(trainB, "ADBE Position");
pa.setValueAtTime(0, [mx(543), my(387)]);
pb.setValueAtTime(0, [mx(1394), my(387)]);
// ASSUMED: train A's end x is about 574 (inferred in the recipe)
pa.setValueAtTime(tEnd, [mx(574), my(387)]);
pb.setValueAtTime(tEnd, [mx(1359.8), my(387)]);

// Easy Ease (F9): influence 33.333, speed 0, both sides
var layers = [trainA, trainB];
var li, ki, pr, ease;
for (li = 0; li < 2; li++) {
  pr = P.tf(layers[li], "ADBE Position");
  for (ki = 1; ki <= pr.numKeys; ki++) {
    pr.setInterpolationTypeAtKey(ki, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
    ease = new KeyframeEase(0, 33.333);
    pr.setTemporalEaseAtKey(ki, [ease], [ease]);
  }
}

// pre-compose all three layers into one, keeping their attributes inside
c.layers.precompose([1, 2, 3], INNER, true);

return { comp: c.name, layers: c.numLayers, inner: INNER };
