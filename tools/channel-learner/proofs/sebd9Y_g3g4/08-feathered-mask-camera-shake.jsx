// Technique 08: feathered mask on a planet's horizon + wiggle() on a two-node camera's Point of Interest.
// Run 2 (art build). The first, stand-in version is 08-feathered-mask-camera-shake-first.jsx.
// args: { prelude, art (folder with backdrop-stars.png, planet-plate.png, probe.png), feather (optional), before (optional: feather 0, no wiggle), font (optional) }
// SUBSTITUTE: Pen tool clicks -> a scripted closed Shape along the measured rim of the plate.
$.evalFile(args.prelude);

var W = 1080, H = 1920;
// camera geometry scaled from the tutorial's 1920-wide comp (Zoom 1866.7) to 1080 wide: x 0.5625
var ZOOM = 1050;
// recipe: 28 px on a 1536-px layer = 1.8 % of layer height -> 35 px on the 1920-px plate (brief agrees)
var FEATHER = (args.feather !== undefined) ? args.feather : 70; // run 2 settled on 70 (3.6 % of layer height): see build-notes

// re-run: remove this technique's earlier comp and art folder
var ri, rit;
for (ri = app.project.numItems; ri >= 1; ri--) {
  rit = app.project.item(ri);
  if (rit instanceof CompItem && rit.name === "08 feathered mask camera shake") rit.remove();
}
for (ri = app.project.numItems; ri >= 1; ri--) {
  rit = app.project.item(ri);
  if (rit instanceof FolderItem && rit.name === "art 08") {
    while (rit.numItems > 0) rit.item(1).remove();
    rit.remove();
  }
}
var folder = app.project.items.addFolder("art 08");
var sItem = app.project.importFile(new ImportOptions(new File(args.art + "/backdrop-stars.png")));
var pItem = app.project.importFile(new ImportOptions(new File(args.art + "/planet-plate.png")));
var kItem = app.project.importFile(new ImportOptions(new File(args.art + "/probe.png")));
sItem.parentFolder = folder; pItem.parentFolder = folder; kItem.parentFolder = folder;

var c = P.freshComp("08 feathered mask camera shake", W, H, 29.97, 5, [0, 0, 0]);

// layer order, bottom to top: stars, planet, word, probe (add in reverse; each add lands on top)
// stars: 105 % so no edge shows when the camera turns
var st = c.layers.add(sItem); st.name = "stars";
st.threeDLayer = true;
P.tf(st, "ADBE Scale").setValue([105, 105, 105]);
P.tf(st, "ADBE Position").setValue([540, 960, 0]);

// planet plate, 105 %, moved up so the crown stays at 78 % down (rim at y 1490 unscaled)
var pl = c.layers.add(pItem); pl.name = "planet";
pl.threeDLayer = true;
P.tf(pl, "ADBE Scale").setValue([105, 105, 105]);
P.tf(pl, "ADBE Position").setValue([540, 933, 0]);

// mask: arc just above the rim glow (glow starts y 1480 at the centre, 1570 at the sides), closed underneath
// run 5: the path rides the rim's brightest line (measured: peak y 1520 centre, 1558 at x 200, 1593 at x 60), k = 3.2e-4
var vs = [], xs = [-60, 100, 270, 540, 810, 980, 1140], k = 3.2e-4, j, dx;
for (j = 0; j < xs.length; j++) { dx = xs[j] - 540; vs.push([xs[j], 1520 + k * dx * dx]); }
vs.push([1140, 2100]); vs.push([-60, 2100]);
var shp = new Shape();
shp.vertices = vs;
var zt = [], n = vs.length;
for (j = 0; j < n; j++) zt.push([0, 0]);
shp.inTangents = zt; shp.outTangents = zt;
shp.closed = true;
var mp = pl.property("ADBE Mask Parade");
var m = mp.addProperty("ADBE Mask Atom");
m = pl.property("ADBE Mask Parade").property(m.propertyIndex);
m.name = "TECH Mask 1 feathered horizon";
m.property("ADBE Mask Shape").setValue(shp);
m.maskMode = MaskMode.ADD;
m.inverted = false;
m.property("ADBE Mask Feather").setValue([args.before ? 0 : FEATHER, args.before ? 0 : FEATHER]);

// the word: heavy grotesque, one 7-letter word ~85 % of width, centre y 576
var wd = P.text(c, "VOYAGER", { size: args.wsize || 173, pos: [540, 576], name: "word", font: args.font || "Arial-Black", color: [0.9608, 0.9608, 0.9608] });
wd.threeDLayer = true;
P.tf(wd, "ADBE Position").setValue([540, 576, 0]);

// probe on top: 700 px wide, overlapping the word's lower letters
var pr = c.layers.add(kItem); pr.name = "probe";
pr.threeDLayer = true;
var sc = 700 / kItem.width * 100;
P.tf(pr, "ADBE Scale").setValue([sc, sc, sc]);
P.tf(pr, "ADBE Position").setValue([560, 850, 0]);

// two-node camera, then the wiggle on its Point of Interest
var cam = c.layers.addCamera("Camera 1", [540, 960]);
cam.property("Camera Options").property("Zoom").setValue(ZOOM);
P.tf(cam, "ADBE Position").setValue([540, 960, -ZOOM]);
var poi = cam.property("ADBE Transform Group").property("Point of Interest");
poi.setValue([540, 960, 0]);
if (!args.before) poi.expression = "wiggle(1.3,6.75)"; // 12 scaled 0.5625 with the scene (Zoom 1866.7 -> 1050): same angle as the tutorial's

var r = wd.sourceRectAtTime(0, false);
return { comp: c.name, id: c.id, layers: c.numLayers, feather: FEATHER, wordW: r.width * wd.property("ADBE Transform Group").property("ADBE Scale").value[0] / 100, wordH: r.height, font: wd.property("ADBE Text Properties").property("ADBE Text Document").value.font };
