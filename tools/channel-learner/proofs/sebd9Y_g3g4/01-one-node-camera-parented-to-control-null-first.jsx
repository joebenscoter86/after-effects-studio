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

// Fill helper (defined here; candidate for the prelude)
function addFill(sh, color) {
  var g = P.contents(sh);
  var f = g.addProperty("ADBE Vector Graphic - Fill");
  P.contents(sh).property(f.propertyIndex).property("ADBE Vector Fill Color").setValue(color);
}
function addRect(sh, size, pos) {
  var r = P.contents(sh).addProperty("ADBE Vector Shape - Rect");
  var i = r.propertyIndex;
  P.contents(sh).property(i).property("ADBE Vector Rect Size").setValue(size);
  P.contents(sh).property(i).property("ADBE Vector Rect Position").setValue(pos);
}
function addEllipse(sh, size, pos) {
  var e = P.contents(sh).addProperty("ADBE Vector Shape - Ellipse");
  var i = e.propertyIndex;
  P.contents(sh).property(i).property("ADBE Vector Ellipse Size").setValue(size);
  P.contents(sh).property(i).property("ADBE Vector Ellipse Position").setValue(pos);
}

// Step 2: three flat stand-ins, sky at the bottom, cloud, figure on top.
var sky = P.solid(c, "sky", [0.62, 0.78, 0.92], 1080, 1920);
var ramp = P.effect(sky, "Gradient Ramp");
ramp.property("Start of Ramp").setValue([540, 0]);
ramp.property("End of Ramp").setValue([540, 1920]);
ramp.property("Start Color").setValue([0.45, 0.68, 0.92]);
ramp.property("End Color").setValue([0.88, 0.94, 0.98]);

var cloud = P.shape(c, "cloud");
addEllipse(cloud, [520, 300], [-60, 30]);
addEllipse(cloud, [380, 260], [190, 50]);
addEllipse(cloud, [340, 240], [-250, 70]);
addFill(cloud, [1, 1, 1]);
P.tf(cloud.layer, "ADBE Position").setValue([500, 880]);

// Step 3: figure sized to about 75% of the comp height (1440 px) - stand-in for the cut-out
var fig = P.shape(c, "figure");
addRect(fig, [400, 720], [0, 130]);
addEllipse(fig, [300, 300], [0, -330]);
addRect(fig, [110, 340], [-110, 640 - 80]);
addRect(fig, [110, 340], [110, 640 - 80]);
addFill(fig, [0.93, 0.93, 0.95]);
P.tf(fig.layer, "ADBE Position").setValue([540, 930]);

// Step 4: camera, Two-Node, 35 mm preset, DoF off
var cam = c.layers.addCamera("TECH camera", [540, 960]);
// ASSUMED: zoom scaled with the framed object: 1866.7 px (35 mm on a 1920 frame) x 1920/1080 (figure height on screen here / in the tutorial's comp) = 3318.5
var zoom = 1866.7 * 1920 / 1080;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(zoom);
cam.property("ADBE Camera Options Group").property("ADBE Camera Depth of Field").setValue(0);
// ASSUMED: starting Position Z = minus the zoom, Point of Interest at the comp centre
cam.property("ADBE Transform Group").property("ADBE Point of Interest").setValue([540, 960, 0]);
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
