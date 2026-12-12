// Technique 06 (art build): twelve 3D icons spread into an even row by one proportional X step,
// all sharing scale, y and z; a camera then pulls back over the finished row.
// args: prelude, art (folder holding backdrop.png, statue.png, icon-01..12.png), before (true = icons piled at one x)
// Resolved VERIFY items are in build-notes.md (Run first).
$.evalFile(args.prelude);
var c = P.freshComp("06 spread icon row", 1080, 1920, 29.97, 5, [0.05, 0.07, 0.12]);

// Sizes measured on the tutorial's picture (layout: line), carried to the tall frame by the row's share of width.
var ZOOM = 1500;           // camera Zoom (a length; ASSUMED, row sizes below follow from it)
var CAM_Z0 = -1500;        // nearest camera state
var CAM_Z1 = -2120;        // pulled back: row 87 % -> 55 % of the width (ratio 0.632)
var ROW_Z = -453;          // tutorial -805.2 x 0.5625
var ICON_SCALE = 16.5;     // tile 290 px -> about 67 px on screen at the nearest state (icon about 0.84 of the pitch)
var STEP = 56;             // x pitch -> about 78 px on screen at the nearest state; row 87 % of width
var ROW_Y = 1352;          // layout y: lands the row's centre line about 79 % down at the nearest state
var X1 = 540 - 5.5 * STEP; // Icon 1 leftmost, row centred
var START = 40 / 29.97;    // 1;10 at 29.97 fps

// remove an earlier import of this art (its comp is already gone) so a re-run does not pile up copies
var q;
for (q = app.project.numItems; q >= 1; q--) {
  if (app.project.item(q).name === "art 06" && app.project.item(q) instanceof FolderItem) {
    var fo = app.project.item(q), z;
    for (z = fo.numItems; z >= 1; z--) fo.item(z).remove();
    fo.remove();
  }
}
var folder = app.project.items.addFolder("art 06");
function imp(name) {
  var f = new File(args.art + "/" + name);
  var it = app.project.importFile(new ImportOptions(f));
  it.parentFolder = folder;
  return it;
}

// 2D plates at the bottom
var bg = c.layers.add(imp("backdrop.png"));
bg.name = "Backdrop";
var st = c.layers.add(imp("statue.png"));
st.name = "Statue";
P.tf(st, "ADBE Scale").setValue([88.9, 88.9]);   // 1339 px -> about 1190 px (62 % of height)
P.tf(st, "ADBE Position").setValue([540, 1690 - 595]);  // feet at 88 % down

// twelve icons, Icon 1 added first so Icon 12 ends on top
var n, ic;
for (n = 1; n <= 12; n++) {
  ic = c.layers.add(imp("icon-" + (n < 10 ? "0" : "") + n + ".png"));
  ic.name = "Icon " + n;
  ic.threeDLayer = true;
  P.tf(ic, "ADBE Anchor Point").setValue([145, 145, 0]);
  P.tf(ic, "ADBE Scale").setValue([ICON_SCALE, ICON_SCALE, ICON_SCALE]);
  var x = args.before ? 540 : X1 + (n - 1) * STEP;
  P.tf(ic, "ADBE Position").setValue([x, ROW_Y, ROW_Z]);
  ic.inPoint = START;
}

// camera: pre-made pull-back
var cam = c.layers.addCamera("Camera 1", [540, 960]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
// a camera's Point of Interest has match name ADBE Anchor Point
P.tf(cam, "ADBE Anchor Point").setValue([540, 960, 0]);
var cp = P.tf(cam, "ADBE Position");
cp.setValueAtTime(START, [540, 960, CAM_Z0]);
cp.setValueAtTime(4.5, [540, 960, CAM_Z1]);
cp.setTemporalEaseAtKey(1, [new KeyframeEase(0, 60)], [new KeyframeEase(0, 60)]);
cp.setTemporalEaseAtKey(2, [new KeyframeEase(0, 60)], [new KeyframeEase(0, 60)]);

return { comp: c.name, id: c.id, layers: c.numLayers };
