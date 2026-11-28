// Technique 02: staggered slide pop-in with a back ease, on the real Claude screen.
// The chat column's blocks are separate masked copies of the screen; each moves on Y Position
// (two keys, 40 frames apart, bezier 0.68,-0.55,0.27,1.55), staggered; the prompt bubble drops in from above.
//
// VERIFY:
// - args.artDir is the folder holding claude-tailor-answer.png (or args.screen is the full path); the script appends the file name.
// - Position.dimensionsSeparated = true works on a layer's Position, and the Y row is then "ADBE Position_1" (X "ADBE Position_0").
// - setTemporalEaseAtKey with one KeyframeEase per array on a separated (1-D) property, speed in px per second, signed.
// - KeyframeEase(speed, influence): out influence 68 on key 1 and in influence 73 on key 2 give the bezier x1=0.68 and 1-x2=0.73.
// - Mask shape set by setValue(Shape) on "ADBE Mask Shape"; mask vertices are in layer pixels, origin at the layer's top-left.
// - Comp 60 fps: freshComp takes frame rate 60 and duration 4.
// - Fill added to a shape group: "ADBE Vector Graphic - Fill", colour "ADBE Vector Fill Color".
// - Importing the same file twice: the script reuses an existing project item with the screen's name.
$.evalFile(args.prelude);

var FPS = 60;
var S = 1920 / 1578;               // screen scale (121.67 %)
var AX = 1000, AY = 789;           // anchor in source px; lands at comp (540, 960)
var GROUND = [25 / 255, 25 / 255, 25 / 255];

function cx(sx) { return 540 + (sx - AX) * S; }
function cy(sy) { return 960 + (sy - AY) * S; }

var c = P.freshComp("02 staggered pop-in", 1080, 1920, FPS, 4, GROUND);

// --- art
var f = new File(args.screen || (args.artDir + "/claude-tailor-answer.png"));
var footage = null, i, it;
for (i = 1; i <= app.project.numItems; i++) {
  it = app.project.item(i);
  if (it instanceof FootageItem && it.name === f.name) footage = it;
}
if (!footage) footage = app.project.importFile(new ImportOptions(f));

function placeScreen(name) {
  var l = c.layers.add(footage);
  l.name = name;
  P.tf(l, "ADBE Anchor Point").setValue([AX, AY]);
  P.tf(l, "ADBE Position").setValue([540, 960]);
  P.tf(l, "ADBE Scale").setValue([S * 100, S * 100]);
  return l;
}

// --- pieces (source px boxes). dir: "up" = rises from below the frame, "down" = drops from above.
// ASSUMED: rising offsets 0, 21, 40, 59 frames (card, paragraph, block, reply); bubble at 0 from above.
var pieces = [
  { name: "piece 5 reply box", box: [598, 1352, 1403, 1565], dir: "up", off: 59 },
  { name: "piece 4 compare block", box: [605, 780, 1403, 1350], dir: "up", off: 40 },
  { name: "piece 3 opening paragraph", box: [605, 673, 1403, 760], dir: "up", off: 21 },
  { name: "piece 2 docs card", box: [598, 497, 1403, 635], dir: "up", off: 0 },
  { name: "piece 1 prompt bubble", box: [725, 138, 1403, 437], dir: "down", off: 0 }
];

// base: whole screen
placeScreen("screen base");

// patches: ground colour over every place a piece is cut from (2 px larger than the box), one shape layer
var patch = P.shape(c, "cover patches");
patch.layer.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([0, 0]);
patch.layer.property("ADBE Transform Group").property("ADBE Position").setValue([0, 0]);
var k;
for (k = 0; k < pieces.length; k++) {
  var b = pieces[k].box;
  P.path(patch, [[cx(b[0]) - 2, cy(b[1]) - 2], [cx(b[2]) + 2, cy(b[1]) - 2], [cx(b[2]) + 2, cy(b[3]) + 2], [cx(b[0]) - 2, cy(b[3]) + 2]], null, null, true);
}
var fillGroup = P.contents(patch);
var fl = fillGroup.addProperty("ADBE Vector Graphic - Fill");
var fidx = fl.propertyIndex;
P.contents(patch).property(fidx).property("ADBE Vector Fill Color").setValue([GROUND[0], GROUND[1], GROUND[2], 1]);

// back ease on a separated Y Position
function backKeys(yprop, t0, v0, t1, v1) {
  yprop.setValueAtTime(t0, v0);
  yprop.setValueAtTime(t1, v1);
  var dv = v1 - v0, dt = t1 - t0;
  var outSpeed = (-0.55 * dv) / (0.68 * dt);
  var inSpeed = (-0.55 * dv) / (0.73 * dt);
  var rest = new KeyframeEase(0, 33.33);
  yprop.setInterpolationTypeAtKey(1, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
  yprop.setInterpolationTypeAtKey(2, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
  yprop.setTemporalEaseAtKey(1, [rest], [new KeyframeEase(outSpeed, 68)]);
  yprop.setTemporalEaseAtKey(2, [new KeyframeEase(inSpeed, 73)], [rest]);
}

for (k = 0; k < pieces.length; k++) {
  var p = pieces[k], bx = p.box;
  var l = placeScreen(p.name);
  var m = l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
  var mi = m.propertyIndex;
  var sh = new Shape();
  sh.vertices = [[bx[0], bx[1]], [bx[2], bx[1]], [bx[2], bx[3]], [bx[0], bx[3]]];
  sh.closed = true;
  l.property("ADBE Mask Parade").property(mi).property("ADBE Mask Shape").setValue(sh);

  var pos = P.tf(l, "ADBE Position");
  pos.dimensionsSeparated = true;
  var xp = P.tf(l, "ADBE Position_0");
  var yp = P.tf(l, "ADBE Position_1");
  xp.setValue(540);
  var startY;
  if (p.dir === "up") startY = 960 + (1920 + 10 - cy(bx[1]));      // piece top at 1930, below the frame
  else startY = 960 - (cy(bx[3]) + 10);                           // piece bottom 10 px above the frame
  var t0 = p.off / FPS;
  backKeys(yp, t0, startY, t0 + 40 / FPS, 960);
}

return { comp: c.name, id: c.id, layers: c.numLayers };
