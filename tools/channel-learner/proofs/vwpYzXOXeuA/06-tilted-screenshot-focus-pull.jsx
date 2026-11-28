// Technique 06: a whole Claude screen as a tilted 3D plane, corners filled by CC RepeTile, focus pull from soft to sharp.
// Camera parented to a 3D null; null X Rotation 37 / Y Rotation 42 tilts the view; Depth of Field keyed on Focus Distance and Aperture.
// VERIFY: match name "CC RepeTile" and its property display names "Expand Right", "Expand Left", "Expand Down", "Expand Up", "Tiling", "Blend Borders"
// VERIFY: CC RepeTile "Tiling" menu: 1 = Repeat (recipe's mode); read back after setting
// VERIFY: huge Expand values (up to ~4600 px) are accepted by CC RepeTile and the tiles render beyond the layer's bounds on a 3D layer
// VERIFY: camera.autoOrient = AutoOrientType.NO_AUTO_ORIENT makes a one-node camera (so the parent's rotation turns the view)
// VERIFY: camera.parent = null layer keeps the child's values as typed (set parent first, values after)
// VERIFY: match names "ADBE Camera Options Group", "ADBE Camera Zoom", "ADBE Camera Depth of Field", "ADBE Camera Focus Distance", "ADBE Camera Aperture"; Depth of Field On = 1
// VERIFY: null rotation match names "ADBE Rotate X", "ADBE Rotate Y", "ADBE Rotate Z", "ADBE Orientation"
// VERIFY: which sign of Y Rotation makes the LEFT edge nearer at 0 s; set args.flip = true to negate both Y values if the render shows the right edge nearer at 0 s
// VERIFY: footage layer's default anchor is the image centre; importFile of the PNG returns a FootageItem; comp.layers.add(footage) returns the layer
// VERIFY: effect.name can be renamed to "TECH ..." through the returned effect property
// SUBSTITUTE: the 5 s view (right edge nearer) has no recipe values; the null's rotation is keyed to an assumed end tilt (see ASSUMED)
$.evalFile(args.prelude);

var artPath = args.art || (args.artDir + "/screens/claude-tailor-answer.png");
var flip = args.flip ? -1 : 1;
var fps = 60;
var tEnd = 302 / fps; // 5.033 s, recipe frame 302 at 60 fps
var ref = 1080 / 1920; // recipe's pixel values are for a 1920 px wide comp; ours is 1080 wide
var ground = [25 / 255, 25 / 255, 25 / 255]; // #191919, chat ground

var c = P.freshComp("06 tilt and focus pull", 1080, 1920, fps, 5.5, ground);

// Screen, 3D. ASSUMED: scale so the screen's height fills the tall frame (about 122 %), so its text is phone-readable; the tilt and tile do the rest.
var f = app.project.importFile(new ImportOptions(new File(artPath)));
var plane = c.layers.add(f);
plane.name = "screen";
plane.threeDLayer = true;
var sc = args.scale || 105; // was fill-height: (1920 / f.height * 100);
P.tf(plane, "ADBE Position").setValue([540 - ((args.cx || 2040) - f.width / 2) * (sc / 100), 960, 0]); // slide so screen x = args.cx sits at the frame centre
P.tf(plane, "ADBE Scale").setValue([sc, sc, sc]);

// CC RepeTile, values from the recipe for a 1920 x 1080 layer, scaled by the layer's size (x 1.425 here).
var k = f.width / 1920;
var tile = P.effect(plane, "CC RepeTile");
tile.name = "TECH CC RepeTile";
tile = plane.property("ADBE Effect Parade").property("TECH CC RepeTile");
tile.property("Expand Right").setValue(Math.round(3248 * k));
tile.property("Expand Left").setValue(Math.round(569 * k));
tile.property("Expand Down").setValue(Math.round(609 * k));
tile.property("Expand Up").setValue(Math.round(1450 * k));
tile.property("Tiling").setValue(1); // Repeat
tile.property("Blend Borders").setValue(0);

// Null, 3D, at the comp centre, anchor at its origin.
var nul = c.layers.addNull();
nul.name = "Null 3";
nul.threeDLayer = true;
P.tf(nul, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(nul, "ADBE Position").setValue([540, 960, 0]);

// Camera: one-node, zoom scaled 2666.7 x 0.5625 = 1500 px (same 39.6 degrees horizontal), parented to the null.
var cam = c.layers.addCamera("Camera 1", [540, 960]);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
cam.parent = nul;
var zoom = Math.round(2666.7 * ref * 10) / 10;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(zoom);
P.tf(cam, "ADBE Position").setValue([0, 0, -zoom]); // in the null's space: zoom px behind the plane's centre
P.tf(cam, "ADBE Orientation").setValue([0, 0, 0]);

// Depth of Field on; Focus Distance and Aperture keyed at 0 s and 5 s (recipe values x ref).
var opt = cam.property("ADBE Camera Options Group");
opt.property("ADBE Camera Depth of Field").setValue(1);
var fd = opt.property("ADBE Camera Focus Distance");
fd.setValueAtTime(0, 2258.7 * ref);
// Rule (recipe 8a): end Focus Distance = camera-to-plane distance at the crisp band. The camera looks through the null's origin, which lies on the plane, so the plane at the frame centre is exactly the camera's distance from the null; the camera is dollied in to endDist, and focus follows it.
var endDist = args.endDist || 1300;
fd.setValueAtTime(tEnd, endDist + (args.focusOff === undefined ? -120 : args.focusOff));
cam.property("ADBE Transform Group").property("ADBE Position").setValueAtTime(0, [0, 0, -zoom]);
cam.property("ADBE Transform Group").property("ADBE Position").setValueAtTime(tEnd, [0, 0, -endDist]);
opt = cam.property("ADBE Camera Options Group");
var ap = opt.property("ADBE Camera Aperture");
ap.setValueAtTime(0, 1135.0 * ref);
ap.setValueAtTime(tEnd, args.endAp || 100);

// The tilt: null X 37, Y 42 at 0 s (recipe, final values). Orientation stays 0.
// ASSUMED: end view keyed on the null: X 25, Y -35 so the right edge is the nearer one at 5 s, as the recipe measures. Linear.
var rx = P.tf(nul, "ADBE Rotate X");
var ry = P.tf(nul, "ADBE Rotate Y");
P.tf(nul, "ADBE Rotate Z").setValue(0);
rx.setValueAtTime(0, 37);
rx.setValueAtTime(tEnd, args.endX === undefined ? 25 : args.endX);
ry.setValueAtTime(0, 42 * flip);
ry.setValueAtTime(tEnd, (args.endY === undefined ? -20 : args.endY) * flip);

return { comp: c.name, id: c.id, layers: c.numLayers, zoom: zoom, planeScale: sc, tile: tile.property("Tiling").value };
