// Technique 7: faked depth of field on the brief's artwork. A masked Fast Box Blur on an adjustment layer over the backdrop,
// plus a Fast Box Blur with its own radius on each nearer layer.
// args: { prelude, artDir }  artDir = folder holding backdrop.png, bridge.png, ... (PROOF/07/art)
// args.before = true builds with every TECH blur at radius 0 (before frame)
$.evalFile(args.prelude);
var W = 1080, H = 1920;
var K = 1920 / 1080; // tutorial blur values are for a 1080-high comp; ours is 1920 high (shares of picture height kept)
var c = P.freshComp("07 masked depth blur", W, H, 24, 4, [0.1, 0.05, 0.12]);

// project folder art 07 (reuse if present)
var folder = null, i;
for (i = 1; i <= app.project.numItems; i++) {
  var it0 = app.project.item(i);
  if (it0 instanceof FolderItem && it0.name === "art 07") folder = it0;
}
if (!folder) folder = app.project.items.addFolder("art 07");
function imp(name) {
  var j;
  for (j = 1; j <= folder.numItems; j++) if (folder.item(j).name === name) return folder.item(j);
  var f = new File(args.artDir + "/" + name);
  var fi = app.project.importFile(new ImportOptions(f));
  fi.parentFolder = folder;
  return fi;
}
function place(file, name, left, top, scale) {
  var s = imp(file);
  var l = c.layers.add(s);
  l.name = name;
  var sc = scale || 100;
  P.tf(l, "ADBE Scale").setValue([sc, sc]);
  P.tf(l, "ADBE Position").setValue([left + s.width * sc / 200, top + s.height * sc / 200]);
  l.scale100 = sc;
  return l;
}
// radius = the tutorial's value; the on-screen radius is radius*K, set divided by the layer's scale
function blur(layer, radius, label) {
  var e = P.effect(layer, "ADBE Box Blur2");
  e.name = "TECH " + label;
  var r = radius * K / ((layer.scale100 || 100) / 100);
  e.property("Blur Radius").setValue(args.before ? 0 : r);
  e.property("Iterations").setValue(3);
  e.property("Blur Dimensions").setValue(1);
  e.property("Repeat Edge Pixels").setValue(1);
  return e;
}

// bottom to top: backdrop, blur mask, bridge, road, palm, figure, car
var back = place("backdrop.png", "backdrop", 0, 0, 100);

var adj = P.solid(c, "blur mask", [1, 1, 1], W, H);
adj.adjustmentLayer = true;
blur(adj, 4, "Fast Box Blur backdrop");
var mk = adj.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
mk = adj.property("ADBE Mask Parade").property(mk.propertyIndex);
var ms = new Shape();
ms.vertices = [[-300, 960], [W + 300, 960], [W + 300, H + 300], [-300, H + 300]]; // top edge 50 % down
ms.closed = true;
mk.property("ADBE Mask Shape").setValue(ms);
// Mask mode: a new mask is already Add (not inverted); neither "ADBE Mask Mode" nor .maskMode is settable here, so it is left at its default.
var maskProps = [], mpi;
for (mpi = 1; mpi <= mk.numProperties; mpi++) maskProps.push(mk.property(mpi).matchName + "=" + mk.property(mpi).name);
mk.property("ADBE Mask Feather").setValue([48 * K, 48 * K]);
if (args.before) adj.property("ADBE Effect Parade").property(1).enabled = false;

var bridge = place("bridge.png", "bridge", 0, 772, 100);
blur(bridge, 0.5, "Fast Box Blur bridge");

var road = place("road.png", "road", 0, 1380, 100);
blur(road, 1.7, "Fast Box Blur road");

var palm = place("palm.png", "palm", -40, 290, 100);
var bend = P.effect(palm, "CC Bend It");
bend.property("Bend").setValue(-2);
bend.property("Start").setValue([320, 1100]); // layer space, ASSUMED trunk base
bend.property("End").setValue([320, 150]);    // ASSUMED crown
blur(palm, 2, "Fast Box Blur palm");

var fig = place("figure.png", "figure", 330, H - 1056, 100); // no blur

var car = place("car.png", "car", 780, 1250, 170);
blur(car, 5, "Fast Box Blur car");

return { comp: c.name, id: c.id, layers: c.numLayers, maskProps: maskProps };
