// Technique 02 (art build): two-node 35 mm camera parented to a cyan control null; sky / ground / subject spread in Z and scale-compensated.
// Needs args.prelude and args.art (folder holding sky.png, ground.png, subject.png).
// Camera Point of Interest is matchName "ADBE Anchor Point" in the camera's transform group. Label 3 = Aqua; camera Zoom "ADBE Camera Zoom" under "ADBE Camera Options Group".
$.evalFile(args.prelude);
var W = 1080, H = 1920;

function importArt(folder, name) {
  var i, q;
  for (i = 1; i <= app.project.numItems; i++) {
    q = app.project.item(i);
    if (q.name === name && q.parentFolder === folder) return q;
  }
  var f = new File(args.art + "/" + name);
  if (!f.exists) throw new Error("missing art " + f.fsName);
  var it = app.project.importFile(new ImportOptions(f));
  it.parentFolder = folder;
  return it;
}
var folder = null, i;
for (i = 1; i <= app.project.numItems; i++) {
  var it0 = app.project.item(i);
  if (it0 instanceof FolderItem && it0.name === "art 02") folder = it0;
}
if (!folder) folder = app.project.items.addFolder("art 02");
var aSky = importArt(folder, "sky.png"), aGround = importArt(folder, "ground.png"), aSub = importArt(folder, "subject.png");

var c = P.freshComp("02 camera null rig", W, H, 29.97002997002997, 4, [0, 0, 0]);

// Recipe lengths scale by 1080/1920 (Zoom, Z) so the net scales match the brief (sky ~0.72, ground ~0.74).
var k = W / 1920;
var zoom = 1867 * k;
var zGround = 2555.5 * k;
var zSky = 5111.0 * k;
var sGround = 176.2, sSky = 269.2, sSub = 33;

var cam = c.layers.addCamera("Camera 1", [W / 2, H / 2]);
cam.name = "Camera 1";
var nul = c.layers.addNull();
nul.name = "cam control";
function place(item, name) { var l = c.layers.add(item); l.name = name; return l; }
var sky = place(aSky, "sky");
var ground = place(aGround, "ground");
var sub = place(aSub, "subject");

sky.threeDLayer = true; ground.threeDLayer = true; sub.threeDLayer = true; nul.threeDLayer = true;

P.tf(nul, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(nul, "ADBE Position").setValue([0, 0, 0]);
cam.parent = nul;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(zoom);
P.tf(cam, "ADBE Position").setValue([W / 2, H / 2, -zoom]);
P.tf(cam, "ADBE Anchor Point").setValue([W / 2, H / 2, 0]);
cam.label = 3; nul.label = 3;

// Z spread, then compensating scale (Z left alone). SUBSTITUTE: typed Z values for the Ctrl+Alt drag.
P.tf(sky, "ADBE Anchor Point").setValue([810, 1440, 0]);
P.tf(sky, "ADBE Position").setValue([W / 2, H / 2, zSky]);
P.tf(sky, "ADBE Scale").setValue([sSky, sSky, sSky]);
P.tf(ground, "ADBE Anchor Point").setValue([810, 1440, 0]);
P.tf(ground, "ADBE Position").setValue([W / 2, H / 2, zGround]);
P.tf(ground, "ADBE Scale").setValue([sGround, sGround, sGround]);
// Subject: anchor top centre of file; hood top ~25% down (y 480), centre ~52% across.
P.tf(sub, "ADBE Anchor Point").setValue([2219 / 2, 0, 0]);
P.tf(sub, "ADBE Position").setValue([562, 480, 0]);
P.tf(sub, "ADBE Scale").setValue([sSub, sSub, sSub]);
return { comp: c.name, id: c.id, layers: c.numLayers };
