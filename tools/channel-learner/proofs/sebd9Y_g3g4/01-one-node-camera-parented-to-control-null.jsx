// Technique 01: a Two-Node 35 mm camera parented to a 3D control null ("handle").
// VERIFY: layers.addCamera(name, [x,y]) creates a Two-Node camera; camera.property("ADBE Camera Options Group") "ADBE Camera Zoom" is settable in comp pixels
// VERIFY: "ADBE Camera Depth of Field" is the DoF switch (0 = off, default off); Film Size / Focal Length are not exposed on a script camera (zoom is the lens)
// VERIFY: label index 3 = Aqua (teal) in the default label set; user labels may differ
// VERIFY: P.effect(layer, "Gradient Ramp") accepts the display name; properties "Start of Ramp", "End of Ramp", "Start Color", "End Color"
// VERIFY: shape layers accept threeDLayer = true; "ADBE Vector Rect Size", "ADBE Vector Ellipse Position", "ADBE Vector Graphic - Fill", "ADBE Vector Fill Color"
// VERIFY: setting camera.parent keeps the child's property values (no jump compensation), so the camera's Position is recomputed below
// VERIFY: comp frame rate 29.97 drop frame: the script API has no drop-frame setter, the timecode display is left as is
$.evalFile(args.prelude);

// ASSUMED: 9:16 comp, 5 s. The recipe's comp is 1920x1080, 29.97 fps, 10 s; frame rate kept at 29.97 as the recipe says.
var c = P.freshComp("01 camera control null", 1080, 1920, 29.97, 5, [0, 0, 0]);

// Step 2: the brief's three artwork files, imported into the project folder "art 01".
// args.art = folder holding backdrop.png, cloud.png, figure.png
var artFolder = null;
for (var fi = 1; fi <= app.project.numItems; fi++) {
  var it = app.project.item(fi);
  if (it instanceof FolderItem && it.name == "art 01") { artFolder = it; break; }
}
if (!artFolder) artFolder = app.project.items.addFolder("art 01");
function importArt(file) {
  for (var k = 1; k <= app.project.numItems; k++) {
    var q = app.project.item(k);
    if (q.name == file && q.parentFolder == artFolder) return q;
  }
  var io = new ImportOptions(new File(args.art + "/" + file));
  var item = app.project.importFile(io);
  item.parentFolder = artFolder;
  return item;
}
var skyItem = importArt("backdrop.png"), cloudItem = importArt("cloud.png"), figItem = importArt("figure.png");
var figure = c.layers.add(figItem); figure.name = "figure";
var cloudL = c.layers.add(cloudItem); cloudL.name = "cloud";
var sky = c.layers.add(skyItem); sky.name = "sky";
cloudL.moveAfter(figure); sky.moveAfter(cloudL);
function place(l, scale, x, y) {
  var t = l.property("ADBE Transform Group");
  t.property("ADBE Scale").setValue([scale, scale, scale]);
  t.property("ADBE Position").setValue([x, y]);
}
// brief: sky 66.7%, centred; cloud 103%, centre about x 50%, y 40%, left edge 2%; figure 112%, centre x 50%, y 48%
place(sky, 66.7, 540, 960);
place(cloudL, 103, 536.6, 768);
place(figure, 112, 540, 921.6);
var cloud = { layer: cloudL }, fig = { layer: figure };

// Step 4: camera, Two-Node, 35 mm preset, DoF off
var cam = c.layers.addCamera("TECH camera", [540, 960]);
// Zoom scaled with the framed object: 1866.7 px x (figure 1000 px tall here / 810 px in the tutorial, 75% of 1080) = 2305
var zoom = 1866.7 * 1000 / 810;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(zoom);
cam.property("ADBE Camera Options Group").property("ADBE Camera Depth of Field").setValue(0);
// ASSUMED: starting Position Z = minus the zoom, Point of Interest at the comp centre
cam.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([540, 960, 0]);
cam.property("ADBE Transform Group").property("ADBE Position").setValue([540, 960, -zoom]);

// Step 5: camera to the bottom of the stack
cam.moveToEnd();

// Step 6: null directly above the camera, plain name
var nul = c.layers.addNull();
nul.name = "TECH camera control";
nul.moveBefore(cam);

// Step 7: same label colour on both
nul.label = 3;
cam.label = 3;

// Step 8: 3D on for the null and the three images
nul.threeDLayer = true;
sky.threeDLayer = true;
cloud.layer.threeDLayer = true;
fig.layer.threeDLayer = true;

// Null sits at the comp centre, same Z as everything (Z = 0)
var nAnchor = nul.property("ADBE Transform Group").property("ADBE Anchor Point").value;
nul.property("ADBE Transform Group").property("ADBE Position").setValue([540, 960, 0]);

// Step 10: parent the camera to the null
cam.parent = nul;
// Script parenting does not compensate, so give the camera its world pose in the null's space
// (child = world - parent position + parent anchor) so the picture stays the same as without the camera.
var np = nul.property("ADBE Transform Group").property("ADBE Position").value;
var na = nul.property("ADBE Transform Group").property("ADBE Anchor Point").value;
cam.property("ADBE Transform Group").property("ADBE Position").setValue([540 - np[0] + na[0], 960 - np[1] + na[1], -zoom - np[2] + na[2]]);

return { comp: c.name, id: c.id, layers: c.numLayers, cameraParent: cam.parent.name };
