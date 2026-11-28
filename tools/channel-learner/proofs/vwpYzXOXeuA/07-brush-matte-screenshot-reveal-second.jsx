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
var T0 = 1.2; // when the brush starts (after the dim-down), seconds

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
var oldNames = ["07 brush matte reveal", "screen", "brush matte"];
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
// ASSUMED: a white fill that fades in at the end so the page covers the whole frame (the recipe says it does) and then holds.
var endfill = P.solid(bm, "end fill", [1, 1, 1]);
var op = P.tf(endfill, "ADBE Opacity");
op.setValueAtTime(0, 0);
op.setValueAtTime(T0 + 1.55, 0);
op.setValueAtTime(T0 + 1.75, 100);

var bottoms = [2150, 1700, 1250, 800, 350]; // run 2: left-edge start y of five rising strokes, so the mass grows left to right // ASSUMED: bottom-centre x of five diagonal strokes leaning right (recipe: about five, about 60 deg; here steeper, because the frame is tall)
var i, sh, tr, ti, trimEnd;
for (i = 0; i < 5; i++) {
  sh = P.shape(bm, "stroke " + (i + 1));
  P.path(sh, [[-330, bottoms[i]], [1500, bottoms[i] - 520]], null, null, false);
  P.stroke(sh, [1, 1, 1, 1], 560, 2);
  tr = P.contents(sh).addProperty("ADBE Vector Filter - Trim");
  ti = tr.propertyIndex;
  trimEnd = P.contents(sh).property(ti).property("ADBE Vector Trim End");
  // ASSUMED: each stroke takes 1.2 s, starts 0.1 s after the one before: the whole brush runs 1.6 s like the author's clip. Linear.
  trimEnd.setValueAtTime(T0 + 0.1 * i, 0);
  trimEnd.setValueAtTime(T0 + 0.1 * i + 1.2, 100);
  var rg = P.effect(sh.layer, "Roughen Edges");
  rg.property("Border").setValue(70);
  rg.property("Edge Sharpness").setValue(1.5);
  rg.property("Scale").setValue(90);
  rg.property("Complexity").setValue(4);
  rg.property("Evolution").expression = "time*200";
}
var adj = P.solid(bm, "ragged edge", [1, 1, 1]);
adj.adjustmentLayer = true;
var td = P.effect(adj, "Turbulent Displace");
td.property("Amount").setValue(50); // ASSUMED
td.property("Size").setValue(90); // ASSUMED
td.property("Evolution").expression = "time*150";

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
