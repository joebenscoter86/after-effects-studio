// Technique 04: gentle wind sway on a tall cut-out: CC Bend It, Bend keyed twice, Easy Ease, loopOut("pingpong").
// VERIFY: effect display/match name "CC Bend It" (P.effect throws if missing)
// VERIFY: CC Bend It control display names "Bend", "Start", "End" (looked up by name; fallback none)
// VERIFY: Bend direction: recipe says crown moves right as Bend rises (-2 -> 0.5)
// VERIFY: KeyframeEase(0, 33.33) on both keys of a 1D property via setTemporalEaseAtKey
// VERIFY: ADBE Vector Graphic - Fill match name for the palm's fill
// VERIFY: effect on a shape layer: Start/End read in comp pixels (layer is comp-sized, anchor at 0,0 of layer)
$.evalFile(args.prelude);
var fps = 24;
var c = P.freshComp("04 wind sway bend", 1080, 1920, fps, 6, [0.04, 0.05, 0.08]);

// Backdrop gradient (stand-in for the scene) and a static plumb line to judge the lean against.
var bg = P.solid(c, "backdrop", [0.1, 0.12, 0.2], 1080, 1920);
var gr = P.effect(bg, "ADBE Ramp");
gr.property("ADBE Ramp-0001").setValue([540, 0]);
gr.property("ADBE Ramp-0002").setValue([540, 1920]);
gr.property("ADBE Ramp-0003").setValue([0.55, 0.7, 0.85, 1]);
gr.property("ADBE Ramp-0005").setValue([0.9, 0.75, 0.55, 1]);
bg.name = "backdrop";

var plumb = P.solid(c, "plumb guide", [1, 1, 1], 4, 1700);
plumb.property("ADBE Transform Group").property("ADBE Position").setValue([540, 1000]);
plumb.property("ADBE Transform Group").property("ADBE Opacity").setValue(25);

// Palm stand-in: tapered trunk plus lens-shaped fronds, one shape layer, one fill.
var sh = P.shape(c, "palm");
P.path(sh, [[530, 1850], [550, 1850], [546, 330], [534, 330]], null, null, true);
var cx = 540, cy = 300, i, a, tx, ty, nx, ny, len = 230, w = 38;
var angles = [-170, -140, -105, -75, -40, -10];
for (i = 0; i < angles.length; i++) {
  a = angles[i] * Math.PI / 180;
  tx = cx + Math.cos(a) * len; ty = cy - Math.sin(a) * len * 0.8 + 60;
  nx = -Math.sin(a) * w; ny = -Math.cos(a) * w;
  P.path(sh, [[cx, cy], [(cx + tx) / 2 + nx, (cy + ty) / 2 + ny], [tx, ty], [(cx + tx) / 2 - nx, (cy + ty) / 2 - ny]], null, null, true);
}
var grp = P.contents(sh);
grp.addProperty("ADBE Vector Graphic - Fill");
grp = P.contents(sh);
grp.property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue([0.08, 0.2, 0.1, 1]);
var palm = sh.layer;
palm.name = "palm";

// The technique. Layer is comp-sized, so Start/End in comp pixels.
// Recipe: Start 343,810 on a 686x1080 layer (75% down); End 374,13 (about 1% from top, 5% of width right of the trunk line).
var fx = P.effect(palm, "CC Bend It");
fx.name = "TECH CC Bend It";
fx = palm.property("ADBE Effect Parade").property("TECH CC Bend It");
fx.property("Start").setValue([540, 1440]);
fx.property("End").setValue([570, 25]);
var bend = fx.property("Bend");
bend.setValueAtTime(0, -2.0);
bend.setValueAtTime(49 / 29.97, 0.5); // ASSUMED: second key at 49 frames of the 29.97 fps source, in seconds (1.635 s)
var e1 = new KeyframeEase(0, 33.33);
var e2 = new KeyframeEase(0, 33.33);
bend.setTemporalEaseAtKey(1, [e1], [e1]);
bend.setTemporalEaseAtKey(2, [e2], [e2]);
bend.expression = "loopOut('pingpong')";
// ASSUMED: the stand-in palm is far smaller on screen than the real crown; bend values kept as in the recipe (not scaled).

return { comp: c.name, id: c.id, layers: c.numLayers, bendKeys: bend.numKeys };
