// Technique 5: fade assets in and out so one scene hands over to the next while a 3D camera moves. Built on the brief's art.
// Word fades out first, sky fades into the star field, planet fades up beneath; figure 2 and clouds get no keys.
// args: prelude (path), art (folder holding the brief's png files)
// VERIFY (resolved on the run, see build-notes): camera Zoom match name; parent then Position; opacity ease arrays;
//   inPoint trim; font name; Drop Shadow property names.
$.evalFile(args.prelude);

var FPS = 29.97;
function T(f) { return f / 29.97; } // tutorial frames to seconds
var W = 1080, H = 1920;
var c = P.freshComp("05 fade handover", W, H, FPS, 5, [0, 0, 0]);

// ---- camera geometry (Zoom 1500 = the tutorial's 39.6 degree horizontal view in a 1080 frame) ----
var ZOOM = 1500;
var Y0 = 4460;        // ASSUMED: camera null starts 1500 up (y larger) and travels down to y 960 (things slide down the frame)
var DZ = 1200;        // ASSUMED: camera null travels 1200 forward in Z
var CAMY0 = 960 + Y0, CAMY1 = 960, CAMZ0 = 0, CAMZ1 = DZ;
function F(z, camz) { return ZOOM / (ZOOM + z - camz); } // apparent scale of a layer at depth z
// place a layer so that at camera state (camy, camz) it sits at screen (sx, sy) with apparent size app (1 = art px)
function place(layer, z, sx, sy, camy, camz, app) {
  var f = F(z, camz);
  P.tf(layer, "ADBE Position").setValue([540 + (sx - 540) / f, camy + (sy - 960) / f, z]);
  P.tf(layer, "ADBE Scale").setValue([100 * app / f, 100 * app / f, 100 * app / f]);
}

// ---- art ----
var folder = null, i;
for (i = 1; i <= app.project.numItems; i++) {
  if (app.project.item(i) instanceof FolderItem && app.project.item(i).name === "art 05") folder = app.project.item(i);
}
if (!folder) folder = app.project.items.addFolder("art 05");
function art(name) {
  var k, it;
  for (k = 1; k <= app.project.numItems; k++) {
    it = app.project.item(k);
    if (it instanceof FootageItem && it.parentFolder === folder && it.name === name) return it;
  }
  it = app.project.importFile(new ImportOptions(new File(args.art + "/" + name)));
  it.parentFolder = folder;
  return it;
}
function addArt(file, lname) {
  var l = c.layers.add(art(file));
  l.name = lname;
  l.threeDLayer = true;
  return l;
}
// A layer pinned to the camera at a fixed depth offset (a far plate: same framing all through the move).
function pin(layer, off) {
  var f = ZOOM / (ZOOM + off);
  var cover = 1.436 * 1.0;
  P.tf(layer, "ADBE Scale").setValue([100 * cover / f, 100 * cover / f, 100 * cover / f]);
  P.tf(layer, "ADBE Position").setValue([540, 960, off]);
  P.tf(layer, "ADBE Position").expression =
    'var r = thisComp.layer("camera null").transform.position; [540, r[1], r[2] + ' + off + '];';
}

// Bottom of the stack first.
var space = addArt("stars.png", "space");   pin(space, 3000);
var sky = addArt("sky.png", "sky");         pin(sky, 2600);
var planet = addArt("planet.png", "planet"); pin(planet, 2800);

// clouds (no keys), screen positions given at the START pose except cloud 1, given at the END pose
var cloudF = art("cloud.png");
function cloud(n, z, sx, sy, camy, camz, app) {
  var l = c.layers.add(cloudF);
  l.name = "cloud " + n;
  l.threeDLayer = true;
  place(l, z, sx, sy, camy, camz, app);
  return l;
}
var cl1 = cloud(1, 900, -190, 1961, CAMY1, CAMZ1, 0.5);   // the bottom-left corner fragment at the end
var cl2 = cloud(2, 1200, 800, 1450, CAMY0, CAMZ0, 0.5);
var cl3 = cloud(3, 500, 250, 700, CAMY0, CAMZ0, 0.45);

var fig1 = addArt("figure1.png", "figure 1");
place(fig1, 600, 540, 1267, CAMY0, CAMZ0, 1.087);            // 70 % of the height, centred 55 % down at the start
var fig2 = addArt("figure2.png", "figure 2");
place(fig2, 300, 540, 1100, CAMY1, CAMZ1, 0.596);            // 39 % of the width; centre 57 % down so the far boot dips to about 74 % (recipe 52 % centre assumed a taller figure)

// the big white word, centred about 30 % down at the start
var WZ = 560; // in front of figure 1 (z 600) so the word reads whole
var wf = ZOOM / (ZOOM + WZ);
var word = P.text(c, "FLY", { size: 270, name: "word", font: "Montserrat-ExtraBold", tracking: 20 });
word.threeDLayer = true;
P.tf(word, "ADBE Position").setValue([540, CAMY0 + (576 - 960) / wf, WZ]);
P.tf(word, "ADBE Scale").setValue([100 / wf, 100 / wf, 100 / wf]);
var sh = P.effect(word, "ADBE Drop Shadow");
sh.property("Shadow Color").setValue([0.373, 0.498, 0.659]);
sh.property("Opacity").setValue(63.75); // 25 % on the 0-255 scale
sh.property("Direction").setValue(180);
sh.property("Distance").setValue(6 * wf * 0 + 4);

// ---- camera rig: one null (Anchor 0,0,0) and a camera parented to it ----
var rig = c.layers.addNull(5);
rig.name = "camera null";
rig.threeDLayer = true;
P.tf(rig, "ADBE Anchor Point").setValue([0, 0, 0]);
var cam = c.layers.addCamera("Camera", [540, 960]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
cam.parent = rig;
P.tf(cam, "ADBE Position").setValue([0, 0, -ZOOM]);
var rp = P.tf(rig, "ADBE Position");
rp.setValueAtTime(T(11), [540, CAMY0, CAMZ0]);
rp.setValueAtTime(T(114), [540, CAMY1, CAMZ1]);
rp = P.tf(rig, "ADBE Position");
var ez = new KeyframeEase(0, 33.33);
rp.setTemporalEaseAtKey(1, [ez], [ez]);
rp.setTemporalEaseAtKey(2, [ez], [ez]);

// ---- the technique: short opacity keys on only some layers ----
var tSpace = T(46); // 1;16

// word: 100 % at 1;13, 0 % at 1;22, curve 0.78, 0.00, 0.00, 0.99
var wo = P.tf(word, "ADBE Opacity");
wo.setValueAtTime(T(43), 100);
wo.setValueAtTime(T(52), 0);
wo = P.tf(word, "ADBE Opacity");
var ez33 = new KeyframeEase(0, 33.33); // plain Easy Ease (recipe: the 0.78/0/0/0.99 curve is rejected)
wo.setTemporalEaseAtKey(1, [ez33], [ez33]);
wo.setTemporalEaseAtKey(2, [ez33], [ez33]);

// space: trimmed to start at 1;16, 0 to 100 % over 5 frames, no ease
space.inPoint = tSpace;
var so = P.tf(space, "ADBE Opacity");
so.setValueAtTime(tSpace, 0);
so.setValueAtTime(tSpace + T(5), 100);

// sky: fades out over the same 5 frames (the recipe gives no sky keys; brief: faded as the star plate fades in)
var ko = P.tf(sky, "ADBE Opacity");
ko.setValueAtTime(tSpace, 100);
ko.setValueAtTime(tSpace + T(5), 0);

// planet: trimmed to the handover, 0 to 100 % over 10 frames, Easy Ease
planet.inPoint = tSpace;
var po = P.tf(planet, "ADBE Opacity");
po.setValueAtTime(tSpace, 0);
po.setValueAtTime(tSpace + T(10), 100);
po = P.tf(planet, "ADBE Opacity");
var easy = new KeyframeEase(0, 33.33);
po.setTemporalEaseAtKey(1, [easy], [easy]);
po.setTemporalEaseAtKey(2, [easy], [easy]);

// motion blur
c.motionBlur = true;
word.motionBlur = true; fig1.motionBlur = true; fig2.motionBlur = true;
cl1.motionBlur = true; cl2.motionBlur = true; cl3.motionBlur = true;

var d = word.property("ADBE Text Properties").property("ADBE Text Document").value;
return { comp: c.name, id: c.id, layers: c.numLayers, font: d.font, subst: (app.fonts.getFontsByPostScriptName ? app.fonts.getFontsByPostScriptName("Montserrat-ExtraBold").length : "n/a") };
