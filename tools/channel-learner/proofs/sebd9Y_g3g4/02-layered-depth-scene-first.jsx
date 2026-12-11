// Technique 2: layered depth scene from Z spacing.
// Every layer gets the 3D switch; sky pushed far back and scaled up to cover; clouds at three depths
// (copies of one cut-out, different scales); figure at Z 0; word behind the figure; camera parented to a
// 3D null whose Z is the "scrub".
//
// VERIFY:
// - Effect display names "Gradient Ramp" (props "Start of Ramp", "Start Color", "End of Ramp", "End Color") and "Gaussian Blur" ("Blurriness") work with P.effect (canAddProperty with a display name).
// - "ADBE Camera Options Group" / "ADBE Camera Zoom" for the camera's Zoom.
// - layer.autoOrient = AutoOrientType.NO_AUTO_ORIENT on a camera makes it a one-node camera (POI ignored).
// - Setting camera.parent = null-layer by script keeps the camera's local Position (does not compensate); local Position is [0, 0, -zoom].
// - "ADBE Vector Rect Size", "ADBE Vector Rect Position", "ADBE Vector Ellipse Position", "ADBE Vector Fill Color", "ADBE Vector Shape - Rect".
// - Font "Arial-Black" exists (recipe says weight Black); override with args.font.
// - layer.duplicate() keeps the 3D switch and the Gaussian Blur effect.
$.evalFile(args.prelude);

var ZOOM = 2666.7; // ASSUMED: the recipe never shows the tutorial camera's Zoom; 2666.7 is the 1920-wide default (the parent recipe's value), kept because objects are drawn at the tutorial's pixel sizes (ratio 1).
var c = P.freshComp("02 layered depth scene", 1080, 1920, 24, 5, [0, 0, 0]);
var CX = 540, CY = 960; // comp centre; tutorial centre 960,540 maps here (offsets from centre kept in y, compressed in x for the tall frame)

function addFill(sh, col) {
  var cont = P.contents(sh);
  var f = cont.addProperty("ADBE Vector Graphic - Fill");
  var idx = f.propertyIndex;
  P.contents(sh).property(idx).property("ADBE Vector Fill Color").setValue(col);
}
function ellAt(sh, size, pos) {
  var e = P.ellipse(sh, size);
  e.property("ADBE Vector Ellipse Position").setValue(pos);
}
function rectAt(sh, size, pos) {
  var r = P.contents(sh).addProperty("ADBE Vector Shape - Rect");
  r.property("ADBE Vector Rect Size").setValue(size);
  r.property("ADBE Vector Rect Position").setValue(pos);
}
function place(layer, pos, scale) {
  layer.threeDLayer = true;
  P.tf(layer, "ADBE Position").setValue(pos);
  P.tf(layer, "ADBE Scale").setValue([scale, scale, scale]);
}

// --- camera, then its control null (bottom of the stack) ---
var cam = c.layers.addCamera("Camera 1", [CX, CY]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
var nul = c.layers.addNull(c.duration);
nul.name = "camera control null";
nul.threeDLayer = true;
P.tf(nul, "ADBE Position").setValue([CX, CY, 0]);
cam.parent = nul;
cam.property("ADBE Transform Group").property("ADBE Position").setValue([0, 0, -ZOOM]);

// --- sky: pushed back to Z 3780 and scaled to 370% (recipe: 3750 first, 3780 final) ---
var sky = P.solid(c, "sky", [0.1, 0.7, 0.95], 2752, 1548);
var rp = P.effect(sky, "Gradient Ramp");
rp.property("Start of Ramp").setValue([1376, 0]);
rp.property("Start Color").setValue([0.8, 0.91, 0.98]);
rp.property("End of Ramp").setValue([1376, 1548]);
rp.property("End Color").setValue([0.05, 0.68, 0.95]);
place(sky, [CX, CY, 3780], 370);

// --- clouds: one cut-out (soft white blobs), three copies at three depths ---
var cl = P.shape(c, "cloud A");
ellAt(cl, [420, 280], [0, 0]);
ellAt(cl, [300, 240], [-130, -60]);
ellAt(cl, [320, 260], [120, -40]);
addFill(cl, [1, 1, 1]);
var blur = P.effect(cl.layer, "Gaussian Blur");
blur.property("Blurriness").setValue(40);
// ASSUMED positions (recipe gives only Z and Scale for the final state); X/Y chosen so projected centres land in the lower corners and the top.
// lower-right, nearest to camera (recipe: Z -379.2 first placement, Scale 133.5 in later rows)
place(cl.layer, [849, 1552, -379.2], 133.5);
var clB = cl.layer.duplicate(); clB.name = "cloud B"; // lower-left, behind the figure, Z 372.1, Scale 194.9
place(clB, [95, 1576, 372.1], 194.9);
var clC = clB.duplicate(); clC.name = "cloud C";      // top haze, far, Z 1116.1, Scale 295.7
place(clC, [341, -260, 1116.1], 295.7);

// --- word behind the figure: first state Z 1094 (later state in recipe: Z 2471, Scale 459.1) ---
var word = P.text(c, "MOUNTAIN", { size: 135.1, font: args.font || "Arial-Black", name: "word", pos: [CX, 812.5] });
var w0 = word.sourceRectAtTime(0, false).width;
var f = ZOOM / (ZOOM + 1094);
// ASSUMED: size the word to about 66% of the frame width on screen (recipe's tall-frame advice), not the tutorial's Scale 272.1.
var ws = (1080 * 0.66) / (w0 * f) * 100;
place(word, [CX, 812.5, 1094], ws); // Y: tutorial 392.5 is 147.5 above its centre; same offset above ours

// --- figure: Z 0, Scale 42.1, lowered 122 px from the centre (tutorial Y 540 -> 662) ---
var u = 1 / 0.421; // draw in final screen px, then Scale 42.1 shrinks it
var fg = P.shape(c, "figure");
ellAt(fg, [200 * u, 200 * u], [-40 * u, -300 * u]);          // helmet
rectAt(fg, [260 * u, 280 * u], [0, -50 * u]);                // body
rectAt(fg, [70 * u, 300 * u], [150 * u, -230 * u]);          // raised arm
rectAt(fg, [90 * u, 330 * u], [-60 * u, 240 * u]);           // leg
rectAt(fg, [90 * u, 330 * u], [60 * u, 240 * u]);            // leg
addFill(fg, [0.95, 0.5, 0.2]);
place(fg.layer, [CX, CY + 122, 0], 42.1);

// --- the scrub: null Z 0 -> 548 -> 0 ---
// SUBSTITUTE: the author drags the null's Z by hand with no keys; keys stand in so the proof moves. 548 is the largest value read.
var np = P.tf(nul, "ADBE Position");
np.setValueAtTime(0, [CX, CY, 0]);
np.setValueAtTime(2.5, [CX, CY, 548]);
np.setValueAtTime(5 - 1 / 24, [CX, CY, 0]);

return { comp: c.name, id: c.id, layers: c.numLayers, wordScale: ws, wordWidth: w0 };
