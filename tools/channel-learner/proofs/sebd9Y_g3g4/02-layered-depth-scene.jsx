// Technique 2: layered depth scene from Z spacing, built on the brief's art (sky, cloud, figure).
// Every layer gets the 3D switch; sky pushed far back and scaled up to cover; one cloud cut-out used three
// times at three depths; figure at Z 0; word behind the figure; camera parented to a 3D null whose Z is the scrub.
// args: prelude (path to prelude.jsx), art (folder holding sky.png, cloud.png, figure.png), font (optional)
$.evalFile(args.prelude);

var ZOOM = 1400; // review target: camera about 1400 px from the figure so a push of ~470 grows the figure 1.5x and the word 1.23x (was ASSUMED 2666.7, too weak).
var NAME = "02 layered depth scene";
var c;
var CX = 540, CY = 960;
var FIGS = (args.figScale || 112);

// --- art import into folder "art 02" (own folder: cleared and re-imported on a re-run) ---
var i, it, folder = null;
for (i = app.project.numItems; i >= 1; i--) {
  it = app.project.item(i);
  if (it instanceof CompItem && (it.name === NAME || it.name === "02 cloud cut-out")) it.remove();
}
for (i = app.project.numItems; i >= 1; i--) {
  it = app.project.item(i);
  if (it instanceof FolderItem && it.name === "art 02") { folder = it; }
}
if (folder) { for (i = folder.numItems; i >= 1; i--) folder.item(i).remove(); }
else { folder = app.project.items.addFolder("art 02"); }
function imp(n) {
  var f = app.project.importFile(new ImportOptions(new File(args.art + "/" + n)));
  f.parentFolder = folder;
  return f;
}
var skyF = imp("sky.png"), cloudF = imp("cloud.png"), figF = imp("figure.png");

// --- cloud cut-out precomp: the cloud at 60% (art sizing, so the recipe's Scale values stay literal) ---
var CK = 0.72;
var PUSH = 470;
var pre = P.freshComp("02 cloud cut-out", Math.round(1024 * CK), Math.round(688 * CK), 29.97, 5.005, [0, 0, 0]);
var pl = pre.layers.add(cloudF);
P.tf(pl, "ADBE Scale").setValue([CK * 100, CK * 100]);
P.tf(pl, "ADBE Position").setValue([pre.width / 2, pre.height / 2]);
var bc = P.effect(pl, "ADBE Brightness & Contrast 2"); // lift the grey-blue underside: review wants bright white clouds
bc.property(1).setValue(80); bc.property(2).setValue(25);
pre.parentFolder = folder;

c = P.freshComp(NAME, 1080, 1920, 29.97, 5.005, [0, 0, 0]);

function place(layer, pos, scale) {
  layer.threeDLayer = true;
  P.tf(layer, "ADBE Position").setValue(pos);
  P.tf(layer, "ADBE Scale").setValue([scale, scale, scale]);
}
function zf(z) { return ZOOM / (ZOOM + z); } // projection factor at null Z 0

// --- camera and its control null ---
var cam = c.layers.addCamera("Camera 1", [CX, CY]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
var nul = c.layers.addNull(c.duration);
nul.name = "camera control null";
nul.threeDLayer = true;
P.tf(nul, "ADBE Position").setValue([CX, CY, 0]);
cam.parent = nul;
cam.property("ADBE Transform Group").property("ADBE Position").setValue([0, 0, -ZOOM]);

// --- sky: Z 3780, Scale 370% (recipe) ---
var sky = c.layers.add(skyF);
sky.name = "sky";
place(sky, [CX, CY, 3780], 370);

// --- clouds: one cut-out, three copies at the recipe's Z and Scale; positions chosen from projected targets ---
function cloudPos(zv, sc, tx, ty) { // screen target of the layer centre -> layer position
  var f = zf(zv);
  return [CX + (tx - CX) / f, CY + (ty - CY) / f];
}
var far = c.layers.add(pre); far.name = "cloud far";
var p3 = cloudPos(1116.1, 295.7, 470, 110);
place(far, [p3[0], p3[1], 1116.1], 295.7);
P.tf(far, "ADBE Opacity").setValue(100);
P.effect(far, "Gaussian Blur").property("Blurriness").setValue(6);
var mid = c.layers.add(pre); mid.name = "cloud mid";
var p2 = cloudPos(372.1, 194.9, 160, 1560);
place(mid, [p2[0], p2[1], 372.1], 194.9);
var near = c.layers.add(pre); near.name = "cloud near"; // mirrored against the mid copy
var p1 = cloudPos(-379.2, 133.5, 900, 1720);
place(near, [p1[0], p1[1], -379.2], 133.5);
P.tf(near, "ADBE Scale").setValue([-133.5, 133.5, 133.5]);

// --- word behind the figure: Z 1094, first state ---
var fontName = args.font || "Montserrat-Black";
var word = P.text(c, "SKYDIVE", { size: 135.1, font: fontName, name: "word", pos: [CX, 700] });
var fontUsed = word.property("ADBE Text Properties").property("ADBE Text Document").value.font;
var w0 = word.sourceRectAtTime(0, false).width;
var f = zf(1094);
var ws = (1080 * 0.66) / (w0 * f) * 100; // 66% of frame width on screen
var wy = CY + (830 - CY) / f;            // vertical middle at 43% (recipe 41-44%; 44% with the arm that high hid every letter, 41% left the helmet clear of it) of frame height (review target)
place(word, [CX, wy, 1094], ws);

// --- figure: Z 0, 136% of file size (content about 85% of frame width), body centre near 55% height ---
var fg = c.layers.add(figF);
fg.name = "figure";
place(fg, [CX, 1085, 0], FIGS);

// --- the scrub: null Z 0 -> 548 -> 0 (substitute for the author's unkeyed hand scrub) ---
var np = P.tf(nul, "ADBE Position");
np.setValueAtTime(0, [CX, CY, 0]);
np.setValueAtTime(2.5, [CX, CY, PUSH]);
np.setValueAtTime(5.0, [CX, CY, 0]);

// stack: figure, word, near, mid, far, sky, null, camera
fg.moveToBeginning();
word.moveAfter(fg);
near.moveAfter(word);
mid.moveAfter(near);
far.moveAfter(mid);
sky.moveAfter(far);
nul.moveToEnd(); cam.moveToEnd();
var names = [], k;
for (k = 1; k <= c.numLayers; k++) names.push(c.layer(k).name);
return { comp: c.name, id: c.id, order: names, fontUsed: fontUsed, wordScale: ws, wordWidth: w0 };
