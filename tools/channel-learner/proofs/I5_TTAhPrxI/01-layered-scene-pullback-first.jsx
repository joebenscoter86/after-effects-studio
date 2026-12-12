// Technique 01: layered-image scene with one hero, supporting pieces, and the pull-back (hold, hard pull, creep).
// VERIFY: new shape layers' default Position/Anchor ([0,0] assumed; script sets both explicitly)
// VERIFY: "ADBE Vector Rect Size", "ADBE Vector Rect Position", "ADBE Vector Rect Roundness", "ADBE Vector Position" (ellipse position)
// VERIFY: "ADBE Vector Graphic - Fill" and "ADBE Vector Fill Color"
// VERIFY: P.effect takes match names here: "ADBE Ramp" (props found by display names Start of Ramp, Start Color, End of Ramp, End Color), "ADBE Gaussian Blur 2" (prop Blurriness)
// VERIFY: layer.parent = null layer keeps local values (null sits at identity at parenting time, so either way is fine)
// VERIFY: font "Arial-BoldMT" exists
// VERIFY: KeyframeEase / setTemporalEaseAtKey on the 2-D/3-D Scale property (needs 3 ease entries for Scale)
// SUBSTITUTE: the recipe's art (AI generated, green-screen cut out) is replaced by shapes, solids and Gradient Ramps.
$.evalFile(args.prelude);

// ---- local helpers (candidates for the prelude) ----
function fillOf(sh, color) {
  var c = P.contents(sh);
  var f = c.addProperty("ADBE Vector Graphic - Fill");
  var idx = f.propertyIndex;
  P.contents(sh).property(idx).property("ADBE Vector Fill Color").setValue(color);
}
function blob(sh, size, pos) {
  var e = P.ellipse(sh, size);
  P.contents(sh).property(e.propertyIndex).property("ADBE Vector Position").setValue(pos);
}
function flat(layer) {
  P.tf(layer, "ADBE Position").setValue([0, 0]);
  P.tf(layer, "ADBE Anchor Point").setValue([0, 0]);
}
// A single-rectangle shape layer.
function rectLayer(comp, name, size, pos, color, round, rot) {
  var sh = P.shape(comp, name);
  var r = P.contents(sh).addProperty("ADBE Vector Shape - Rect");
  var ri = r.propertyIndex;
  P.contents(sh).property(ri).property("ADBE Vector Rect Size").setValue(size);
  P.contents(sh).property(ri).property("ADBE Vector Rect Position").setValue(pos);
  P.contents(sh).property(ri).property("ADBE Vector Rect Roundness").setValue(round || 0);
  fillOf(sh, color);
  flat(sh.layer);
  if (rot) P.tf(sh.layer, "ADBE Rotate Z").setValue(rot);
  return sh.layer;
}
function ramp(layer, p0, c0, p1, c1) {
  var e = P.effect(layer, "ADBE Ramp");
  e.property("Start of Ramp").setValue(p0);
  e.property("Start Color").setValue(c0);
  e.property("End of Ramp").setValue(p1);
  e.property("End Color").setValue(c1);
}
function blur(layer, amount, name) {
  var e = P.effect(layer, "ADBE Gaussian Blur 2");
  e.property("Blurriness").setValue(amount);
  if (name) e.name = name;
}

// ---- scene precomp, 16:9, laid out in shares of 1920 x 1080 (rest pose of the recipe) ----
var S = P.freshComp("01 scene (precomp)", 1920, 1080, 24, 5, [0.1, 0.4, 0.8]);

var sky = P.solid(S, "sky", [0.3, 0.8, 1], 1920, 1080);          // cyan sky, saturated
ramp(sky, [960, 0], [0.2, 0.62, 0.95], [960, 540], [0.55, 0.93, 1]);

// headline behind the figure: 23-76% of width, 25-49% of height
var head = P.text(S, "MOTION", { size: 330, font: "Arial-BoldMT", color: [1, 1, 1], pos: [1250 - 150, 400], name: "headline" });
P.tf(head, "ADBE Position").setValue([960, 400]); // ASSUMED: size/tracking chosen so it spans about 1020 px; one word stands in for the recipe's two

var grass = P.solid(S, "grass", [0.2, 0.7, 0.2], 1920, 560);     // horizon at 50% of height
P.tf(grass, "ADBE Position").setValue([960, 800]);
ramp(grass, [960, 0], [0.25, 0.8, 0.2], [960, 560], [0.1, 0.45, 0.15]);
var hill = P.shape(S, "hill crest");
blob(hill, [2600, 300], [960, 600]);
fillOf(hill, [0.28, 0.82, 0.22]);
flat(hill.layer);
P.tf(hill.layer, "ADBE Position").setValue([0, 0]);
blur(grass, 12);

// icon row: 8 white tool icons, 23%-80% of width, at 67% of height, each about 3% of width
var icons = [];
var i;
for (i = 0; i < 8; i++) {
  icons.push(rectLayer(S, "icon " + (i + 1), [58, 58], [442 + i * 156, 724], [1, 1, 1], 14, 0));
}

// hero: the sharpest, brightest object. Pale figure, hood top at 27%, centred about 49%, about 18% wide, runs off the bottom
var plinth = rectLayer(S, "hero plinth", [420, 90], [940, 1040], [0.8, 0.85, 0.9], 6, 0);
var body = rectLayer(S, "hero body", [240, 820], [940, 700], [0.93, 0.96, 1], 110, 0);
var hood = rectLayer(S, "hero head", [150, 190], [940, 390], [0.97, 0.99, 1], 75, 0);
var kb = rectLayer(S, "hero keyboard", [170, 36], [1010, 520], [0.12, 0.12, 0.16], 6, -18);
var all = [plinth, body, hood, kb];

// supporting foliage in the top corners: darker green, strongly blurred, cropped by the frame
var fl = P.shape(S, "foliage left");
blob(fl, [520, 300], [250, 70]);
blob(fl, [420, 260], [480, 20]);
blob(fl, [300, 360], [140, 330]);
fillOf(fl, [0.07, 0.35, 0.12]);
flat(fl.layer);
blur(fl.layer, 40);
var fr = P.shape(S, "foliage right");
blob(fr, [560, 320], [1620, 60]);
blob(fr, [420, 300], [1400, 20]);
blob(fr, [380, 380], [1800, 380]);
fillOf(fr, [0.07, 0.35, 0.12]);
flat(fr.layer);
blur(fr.layer, 40);

// pull-back: every scene layer is parented to a null that scales about the hero (inferred camera/scale move)
var nul = S.layers.addNull();
nul.name = "pull-back null";
P.tf(nul, "ADBE Anchor Point").setValue([940, 560]);
P.tf(nul, "ADBE Position").setValue([940, 560]);
var n;
for (n = 1; n <= S.numLayers; n++) {
  if (S.layer(n) !== nul) S.layer(n).parent = nul;
}
// Times are the recording's seconds minus 21.6: hold to 0.6 (22.2), pull hard to 1.6 (23.2), creep to 2.2 (23.8).
// Figure width 37, 37, 26, 20, 18 per cent means scale 205, 205, 144, 111, 100.
var sc = P.tf(nul, "ADBE Scale");
sc.setValueAtTime(0, [205, 205, 205]);
sc.setValueAtTime(0.6, [205, 205, 205]);
sc.setValueAtTime(1.2, [144, 144, 144]);
sc.setValueAtTime(1.6, [111, 111, 111]);
sc.setValueAtTime(2.2, [100, 100, 100]);
sc.setValueAtTime(4.5, [100, 100, 100]);
// ASSUMED: the ease is not shown; easy ease on every key gives a smooth hold then pull
var ez = new KeyframeEase(0, 60);
for (n = 1; n <= sc.numKeys; n++) {
  sc.setTemporalEaseAtKey(n, [ez, ez, ez], [ez, ez, ez]);
}
nul.enabled = false; // a null is never rendered; the flag only hides it in the panel

// ---- main comp: 9:16, the 16:9 scene as a band in the middle ----
var c = P.freshComp("01 layered scene", 1080, 1920, 24, 5, [0.04, 0.04, 0.06]);
var sl = c.layers.add(S);
sl.name = "scene band";
P.tf(sl, "ADBE Scale").setValue([56.25, 56.25, 56.25]); // 1920 -> 1080 wide, 608 tall
P.tf(sl, "ADBE Position").setValue([540, 960]);
var cap = P.text(c, "one hero, quiet supports", { size: 52, font: "Arial-BoldMT", color: [0.85, 0.85, 0.9], pos: [540, 1450], name: "caption" });

return { comp: c.name, scene: S.name, layers: S.numLayers };
