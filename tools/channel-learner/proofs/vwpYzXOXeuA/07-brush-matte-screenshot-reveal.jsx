// Technique 07: screenshot revealed over a presenter clip by a brush-stroke luma matte, after a dim-down.
// args.artDir = the proof's shared-art folder (holds presenter.mp4 and screens/chat-make-skill.png).
//
// VERIFY:
// VERIFY: layer.setTrackMatte(matteLayer, TrackMatteType.LUMA) exists in 2027 (older: layer.trackMatteType = ...)
// VERIFY: matte layer must sit directly above the matted layer; enabled=false after setTrackMatte keeps the matte working
// VERIFY: display names "Roughen Edges", "Turbulent Displace" (match names ADBE Roughen Edges / ADBE Turbulent Displace not relied on)
// VERIFY: Roughen Edges params by name: "Border", "Edge Sharpness", "Scale", "Complexity", "Evolution"
// VERIFY: Turbulent Displace params by name: "Amount", "Size", "Evolution"
// VERIFY: Trim Paths match names "ADBE Vector Filter - Trim", "ADBE Vector Trim End"
// VERIFY: new shape layer's Position reads [0,0] so path vertices are in comp pixels (P.path assumes this)
// VERIFY: solid.adjustmentLayer = true is settable
// VERIFY: layers.add(footageItem) for the mp4 gives a 5.2 s layer at 25 fps; comp is 25 fps to match
// VERIFY: importing a PNG with ImportOptions gives a 2736x1578 item (anchor = its centre)
// VERIFY: expression "time*200" on an effect's Evolution is accepted (angle property)
$.evalFile(args.prelude);

if (!args.artDir) throw new Error("args.artDir is required (the shared-art folder)");
var W = 1080, H = 1920, FPS = 25, DUR = 5.2;
var T0 = 0.6; // when the brush starts (after the dim-down), seconds

function importOnce(path) {
  var f = new File(path);
  if (!f.exists) throw new Error("missing art: " + path);
  var i, it;
  for (i = 1; i <= app.project.numItems; i++) {
    it = app.project.item(i);
    if (it instanceof FootageItem && it.mainSource instanceof FileSource && it.mainSource.file && it.mainSource.file.fsName === f.fsName) return it;
  }
  return app.project.importFile(new ImportOptions(f));
}

// Remove earlier builds (main comp first, then its parts).
var T0b=0; var oldNames = ["07 brush matte reveal", "screen", "brush matte"];
var k, n;
for (k = 0; k < oldNames.length; k++) {
  for (n = app.project.numItems; n >= 1; n--) {
    if (app.project.item(n) instanceof CompItem && app.project.item(n).name === oldNames[k]) app.project.item(n).remove();
  }
}

var presenterItem = importOnce(args.artDir + "/presenter.mp4");
var screenItem = importOnce(args.artDir + "/screens/chat-make-skill.png");

// ---- precomp "screen": the Claude screen scaled to fill the height, slid to frame the chat column
var sc = P.freshComp("screen", W, H, FPS, DUR, [0.098, 0.098, 0.098]); // chat ground #191919
var ground = P.solid(sc, "ground 191919", [25/255, 25/255, 25/255]); // run 2: a precomp has no background, so a ground solid fills above and below the 74 % screen
var img = sc.layers.add(screenItem);
img.name = "claude screen";
var s = 74; // run 2: 74 % so the chat column's text (about 1315 source px) fits the 1080 frame with ~50 px each side; the ground fills above and below
// ASSUMED: frame the answer text; source x 1530 (of 2736) lands on the frame's centre. Image anchor is its centre.
P.tf(img, "ADBE Scale").setValue([s, s]);
P.tf(img, "ADBE Position").setValue([W / 2 - (1642 - screenItem.width / 2) * s / 100, H / 2]);

// ---- precomp "brush matte": white on black, five thick round-capped strokes drawn on with Trim Paths
// SUBSTITUTE: stands in for the downloaded brush/ink matte clip (3840x2160, 60 fps, 1.6 s) the author imports.
var bm = P.freshComp("brush matte", W, H, FPS, DUR, [0, 0, 0]);
var bg = P.solid(bm, "black", [0, 0, 0]);
// Run 3: near-vertical strokes ("/" lean, about 22 deg from vertical) laid one after another from left to right, each drawn on quickly,
// so the reveal front is near vertical and travels left to right (review of run 2: the first build rose from the bottom).
var NS = 14, STEP = 200, DRAWT = 0.2, STAG = 0.12, LEAN = 0.364, LEAN_TOP = 0.58, YB = 640; // run 4: 20 deg lean below y 640, 30 deg above (recipe: steeper in the upper third)
// // LEAN = dx/dy, about 8.5 deg from vertical // 13 strokes: the leftmost start far enough left to cover the top-left corner (strokes lean right going up)
var i, sh, tr, ti, trimEnd, bx;
for (i = 0; i < NS; i++) {
  bx = -1240 + STEP * i; // x of the stroke centre line at the frame bottom (y 1920)
  sh = P.shape(bm, "stroke " + (i + 1));
  // Run 3 fix: a new shape layer sits at Position [540,960] (comp centre), not [0,0]; the earlier builds' strokes were offset by that.
  P.tf(sh.layer, "ADBE Position").setValue([0, 0]);
  P.path(sh, [[bx - LEAN * 580, 2500], [bx + LEAN * (1920 - YB), YB], [bx + LEAN * (1920 - YB) + LEAN_TOP * (YB + 200), -200]], null, null, false); // bottom to top; last strokes run past the right edge
  P.stroke(sh, [1, 1, 1, 1], 340, 2);
  tr = P.contents(sh).addProperty("ADBE Vector Filter - Trim");
  ti = tr.propertyIndex;
  trimEnd = P.contents(sh).property(ti).property("ADBE Vector Trim End");
  trimEnd.setValueAtTime(T0 + STAG * i, 0);
  trimEnd.setValueAtTime(T0 + STAG * i + DRAWT, 100);
  var rg = P.effect(sh.layer, "Roughen Edges");
  rg.property("Border").setValue(60);
  rg.property("Edge Sharpness").setValue(1.5);
  rg.property("Scale").setValue(120);
  rg.property("Complexity").setValue(3);
  rg.property("Evolution").expression = "time*200";
}
var adj = P.solid(bm, "ragged edge", [1, 1, 1]);
adj.adjustmentLayer = true;
var td = P.effect(adj, "Turbulent Displace");
td.property("Amount").setValue(70); // ASSUMED
td.property("Size").setValue(140); // ASSUMED
td.property("Evolution").expression = "time*150";

var bl = P.effect(adj, "Gaussian Blur"); bl.property("Blurriness").setValue(args.blur || 30); try { bl.property("Repeat Edge Pixels").setValue(1); } catch (e) {} // soft dry-brush fray

// ---- main comp
var c = P.freshComp("07 brush matte reveal", W, H, FPS, DUR, [0, 0, 0]);
var pres = c.layers.add(presenterItem);
pres.name = "presenter";
var pw = pres.width, ph = pres.height;
if (pw !== W || ph !== H) {
  var ps = Math.max(W / pw, H / ph) * 100;
  P.tf(pres, "ADBE Scale").setValue([ps, ps]);
}

var dim = P.solid(c, "TECH dim", [0, 0, 0]);
var dop = P.tf(dim, "ADBE Opacity");
// Recipe: 0 % to 70 % over 15 frames (0.6 s), linear. ASSUMED start 0.2 s so the dim is seen before the brush at 1.2 s.
dop.setValueAtTime(0.2, 0);
dop.setValueAtTime(0.2 + 15 / FPS, 70);

var scr = c.layers.add(sc);
scr.name = "TECH screen";
var matte = c.layers.add(bm);
matte.name = "TECH brush matte";
// matte is directly above the screen layer (newest layer goes on top)
scr.setTrackMatte(matte, TrackMatteType.LUMA); // recipe: first try Alpha shows the whole page; Luma is the fix
matte.enabled = false; // the matte's eye off

return { comp: c.name, id: c.id, layers: c.numLayers, matte: scr.trackMatteType };
