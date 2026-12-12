// Technique 10 (art build): a 3D title placed in the depth of a camera-swing scene on generated art, then one Lumetri grade.
// args.prelude, args.art (folder holding the art files; default ~/... not needed: pass it)
$.evalFile(args.prelude);
var c = P.freshComp("10 3d title tag and grade", 1080, 1920, 24, 5, [0, 0, 0]);
var W = 1080, H = 1920, ZOOM = 1500;

// import art into project folder "art 10"
var folder = null, i;
for (i = 1; i <= app.project.numItems; i++) { var it0 = app.project.item(i); if (it0 instanceof FolderItem && it0.name === "art 10") folder = it0; }
if (!folder) folder = app.project.items.addFolder("art 10");
function imp(name) {
  for (var k = 1; k <= app.project.numItems; k++) { var a = app.project.item(k); if (a instanceof FootageItem && a.parentFolder.id === folder.id && a.name === name) return a; }
  var f = app.project.importFile(new ImportOptions(new File(args.art + "/" + name)));
  f.parentFolder = folder; return f;
}
// place layer so it appears centred at (cx,cy) with visible scale vs (percent) when at depth z (camera 1500 in front of z=0)
function place(l, cx, cy, vs, z) {
  var f = (ZOOM + z) / ZOOM;
  l.threeDLayer = true;
  P.tf(l, "ADBE Position").setValue([540 + (cx - 540) * f, 960 + (cy - 960) * f, z]);
  var s = vs * f;
  P.tf(l, "ADBE Scale").setValue([s, s, s]);
}
function art(file, name) { var l = c.layers.add(imp(file)); l.name = name; return l; }

var bd = art("backdrop.png", "backdrop");
// backdrop: visible scale 107% (slight overscan so the swing never shows an edge)
place(bd, 540, 960, 107, 2000);
var tl = art("train-a.png", "train left");  place(tl, 289, 820, 39, 1000);
var tr = art("train-b.png", "train right"); place(tr, 790, 824, 39.5, 1000);
var pm = art("palm.png", "palm");           place(pm, 221, 1037, 57, -300);
var fg = art("figure.png", "figure");       place(fg, 432, 1379, 45, -400);

// title: Montserrat ExtraBold if installed, else Arial Black
var fontName = "Arial-Black";
try { var fl = app.fonts.getFontsByFamilyNameAndStyleName("Montserrat", "ExtraBold"); if (fl && fl.length) fontName = fl[0].postScriptName; } catch (e) {}
var t = P.text(c, "HARBOR LINE RUSH", { size: 71, color: [1, 1, 1], font: args.font || fontName, name: "TECH title tag" });
var rect = t.sourceRectAtTime(0, false);
var TZ = -350, ff = (ZOOM + TZ) / ZOOM;
var vs = 756 / rect.width * 100; // 70% of comp width
place(t, 540, args.titleY || 679, vs, TZ);

// grain: technique 09's jittering Overlay texture (grain image tiled in a precomp, Overlay 30 %, 3D in front, posterizeTime(8)+wiggle(10,100))
var tileC = P.freshComp("10 grain tile", 1512, 2688, 24, 5, [0.5, 0.5, 0.5]);
var gf = app.project.importFile(new ImportOptions(new File(args.grain)));
gf.parentFolder = folder;
var gi = tileC.layers.add(gf); gi.name = "grain image";
P.tf(gi, "ADBE Scale").setValue([args.pitchScale || 52.7, args.pitchScale || 52.7]);
var mt = gi.property("ADBE Effect Parade").addProperty("ADBE Tile");
var k;
for (k = 1; k <= mt.numProperties; k++) { if (mt.property(k).name === "Output Width" || mt.property(k).name === "Output Height") mt.property(k).setValue(300); }
// strength: the texture file alone gives about 5 grey levels at Overlay 30 %; a Levels stretch on the texture (not the layer opacity) brings it to the reference's ~11
var lv = gi.property("ADBE Effect Parade").addProperty("ADBE Easy Levels2");
lv.property("Input Black").setValue(args.lvBlack || 0.235);
lv.property("Input White").setValue(args.lvWhite || 0.588);
var grain = c.layers.add(tileC);
grain.name = "TECH grain";
grain.blendingMode = BlendingMode.OVERLAY;
P.tf(grain, "ADBE Opacity").setValue(args.grainOpacity || 30);
grain.threeDLayer = true;
var zg = -600, sg = 100 * (zg + 1500) / ZOOM;
var gpos = P.tf(grain, "ADBE Position");
gpos.setValue([540, 960, zg]);
P.tf(grain, "ADBE Scale").setValue([sg, sg, sg]);
gpos.expression = "posterizeTime(8)\nwiggle(10,100)";

// camera on a pivot null
var nul = c.layers.addNull(c.duration);
nul.name = "camera pivot"; nul.threeDLayer = true;
P.tf(nul, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(nul, "ADBE Position").setValue([540, 960, 300]);
P.tf(nul, "ADBE Rotate Y").expression = "Math.sin(time * Math.PI * 2 / thisComp.duration) * " + (args.swing || 0.62) + ";";
var cam = c.layers.addCamera("Camera 1", [540, 960]);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
cam.parent = nul;
P.tf(cam, "ADBE Position").setValue([0, 0, -1800]);

// grade
var adj = c.layers.addSolid([1, 1, 1], "TECH grade", W, H, 1, c.duration);
adj.adjustmentLayer = true; adj.moveToBeginning();
var lu = P.effect(adj, "ADBE Lumetri");
lu = adj.property("ADBE Effect Parade").property(lu.propertyIndex);
lu.name = "TECH Lumetri";
lu.property("Exposure").setValue(0.5);
// SUBSTITUTE: S curve (RGB Curves points not scriptable) = Lumetri Contrast
lu.property("Contrast").setValue(25);
// SUBSTITUTE: shadows wheel toward blue
var cb = P.effect(adj, "ADBE Color Balance 2");
cb = adj.property("ADBE Effect Parade").property(cb.propertyIndex);
cb.name = "TECH shadows to blue";
cb.property("Shadow Red Balance").setValue(-8);
cb.property("Shadow Green Balance").setValue(-3);
cb.property("Shadow Blue Balance").setValue(12);

return { comp: c.name, id: c.id, layers: c.numLayers, font: t.property("ADBE Text Properties").property("ADBE Text Document").value.font, titleScale: vs, capH: rect.height };
