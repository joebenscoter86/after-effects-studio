// Technique 03: layered depth by Z distance and scale, built on the art in PROOF/03/art (args.art = that folder).
// Every layer 3D; far layers pushed back in Z, then scaled up so they refill the frame; figure stays at Z 0.
// Camera (two-node) parented to a controller null; null Position Z keyed to show the parallax.
// Comp 1080x1920 (the proof's tall frame). ZOOM = 1867 * 1080/1920 = 1050. Z values = recipe Z / 1920 * 1080.
// Scale = recipe percent (scale-to-need factors kept) * 1080/1504, because every plate is 1504 px wide.
// Brief wins on composition: figure 40.6 % (about 53 % of comp height), feet at the bottom edge.
// Pass args.flat = true for the "before" (all layers Z 0, scale to just fill the frame).
$.evalFile(args.prelude);
var W = 1080, H = 1920, ZOOM = 1050;
var FLAT = !!args.flat;
var c = P.freshComp("03 layered depth", W, H, 24, 5, [0, 0, 0]);

// ---- import art into folder "art 03" (reuse on re-run) ----
var folder = null, i, it;
for (i = 1; i <= app.project.numItems; i++) {
  it = app.project.item(i);
  if (it instanceof FolderItem && it.name === "art 03") folder = it;
}
if (!folder) folder = app.project.items.addFolder("art 03");
function art(name) {
  var k, f;
  for (k = 1; k <= folder.numItems; k++) if (folder.item(k).name === name) return folder.item(k);
  f = app.project.importFile(new ImportOptions(new File(args.art + "/" + name)));
  f.parentFolder = folder;
  return f;
}
var fBack = art("backdrop.png"), fBridge = art("bridge.png"), fRoad = art("road.png"), fFig = art("figure.png");

// z, pct = recipe scale percent (of the layer filling the frame)
function place(layer, z, pct, fitW) {
  var s;
  layer.threeDLayer = true;
  if (FLAT) { z = 0; pct = 100; }
  s = pct * W / fitW;
  P.tf(layer, "ADBE Anchor Point").setValue([layer.source.width / 2, layer.source.height / 2, 0]);
  P.tf(layer, "ADBE Position").setValue([W / 2, H / 2, z]);
  P.tf(layer, "ADBE Scale").setValue([s, s, s]);
}

var cam = c.layers.addCamera("Camera 1", [W / 2, H / 2]);
cam.cameraOption.zoom.setValue(ZOOM);

var ctrl = c.layers.addNull();
ctrl.name = "cam controller";
ctrl.threeDLayer = true;
P.tf(ctrl, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(ctrl, "ADBE Position").setValue([W / 2, H / 2, 0]);

var back = c.layers.add(fBack); back.name = "backdrop"; place(back, 1750, 372, fBack.width);
var bridge = c.layers.add(fBridge); bridge.name = "bridge"; place(bridge, 530, 167.4, fBridge.width);
var road = c.layers.add(fRoad); road.name = "road"; place(road, 49, 131, fRoad.width);
var fig = c.layers.add(fFig); fig.name = "figure";
fig.threeDLayer = true;
P.tf(fig, "ADBE Anchor Point").setValue([fFig.width / 2, fFig.height / 2, 0]);
P.tf(fig, "ADBE Position").setValue([W / 2, 1430, 0]);
P.tf(fig, "ADBE Scale").setValue([40.6, 40.6, 40.6]);

// POI is set before parenting (after cam.parent the property read null)
var poi = P.tf(cam, "ADBE Point of Interest");
if (poi) poi.setValue([W / 2, H / 2, 0]);
cam.parent = ctrl;
P.tf(cam, "ADBE Position").setValue([0, 0, -ZOOM]);
cam.moveToEnd();

var pz = P.tf(ctrl, "ADBE Position");
pz.setValueAtTime(0, [W / 2, H / 2, 0]);
pz.setValueAtTime(1, [W / 2, H / 2, 0]);
pz.setValueAtTime(4, [W / 2, H / 2, 400]);
pz.setValueAtTime(5 - 1 / 24, [W / 2, H / 2, 0]);

return { comp: c.name, id: c.id, layers: c.numLayers };
