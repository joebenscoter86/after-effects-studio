// Technique 2: two-node 35 mm camera + one null controller at the bottom of the stack, all artwork layers 3D.
// VERIFY: "ADBE Ramp" is Gradient Ramp; its properties "ADBE Ramp-0001" Start of Ramp, -0002 Start Color, -0003 End of Ramp, -0004 End Color
// VERIFY: comp.layers.addCamera creates a Two-Node camera (it should; there is no type argument)
// VERIFY: camera "ADBE Camera Options Group" > "ADBE Camera Zoom", "ADBE Camera Depth of Field" (set 0 = off)
// VERIFY: Focal Length / Film Size / Angle of View are not scriptable; only Zoom is set (1050 px = 1866.67 * 1080/1920)
// VERIFY: label index 3 = Aqua (palette: 1 Red, 2 Yellow, 3 Aqua, 4 Pink, 5 Lavender, 6 Peach, 7 Sea Foam, 8 Blue, 9 Green, 10 Purple, 11 Orange, 12 Brown...)
// VERIFY: after camera.parent = null, camera Position / Point of Interest are in the null's layer space (RESOLVED: a fresh null's anchor reads 0,0,0, not 50,50), so [0,0,-1050] lands at world 540,960,-1050
// VERIFY: nullLayer.threeDLayer = true is allowed on a null (the recipe infers it)
// VERIFY: layer.moveToEnd() and layer.moveBefore(other) give order: artwork..., null, camera
// ASSUMED (art build: ramp/solid stand-ins replaced by the brief's PNGs): camera parented to the null (recipe's unknowns say not shown); null named "TECH cam control 1", camera "TECH Camera 1" so the runner can disable them
$.evalFile(args.prelude);
var c = P.freshComp("02 camera with null controller", 1080, 1920, 24, 5, [0, 0, 0]);

// ART BUILD: the three artwork layers are the brief's PNGs (args.art = folder of backdrop.png, bridge.png, person.png)
var folder = app.project.items.addFolder("art 02");
function imp(name) {
  var it = app.project.importFile(new ImportOptions(new File(args.art + "/" + name)));
  it.parentFolder = folder;
  return it;
}
function art(item, name, scale, pos) {
  var l = c.layers.add(item);
  l.name = name;
  P.tf(l, "ADBE Scale").setValue([scale, scale, scale]);
  P.tf(l, "ADBE Position").setValue(pos);
  return l;
}
// bottom to top: backdrop, bridge, person (brief: scales 50 / 50 / 60 %, deck at y 900, person x 56 %, feet 4 % below frame)
var back = art(imp("backdrop.png"), "backdrop", 50, [540, 960]);
var bridge = art(imp("bridge.png"), "bridge", 50, [540, 871]);
var person = art(imp("person.png"), "person", 60, [605, 1398]);

// 2./3. camera: Two-Node, 35 mm preset (Zoom scaled to the 1080-wide comp), depth of field off
var cam = c.layers.addCamera("TECH Camera 1", [540, 960]);
var opts = cam.property("ADBE Camera Options Group");
opts.property("ADBE Camera Zoom").setValue(1050);
cam.property("ADBE Camera Options Group").property("ADBE Camera Depth of Field").setValue(0);
// 4. camera to the bottom
cam.moveToEnd();
// 5./6. null directly above the camera, renamed
var n = c.layers.addNull();
n.name = "TECH cam control 1";
n.moveBefore(cam);
// 7. one label colour on both
n.label = 3;
cam.label = 3;
// 9. 3D on for artwork and null (camera has no switch)
back.threeDLayer = true;
bridge.threeDLayer = true;
person.threeDLayer = true;
n.threeDLayer = true;
P.tf(n, "ADBE Position").setValue([540, 960, 0]);
// camera follows the null
cam.parent = n;
P.tf(cam, "ADBE Position").setValue([0, 0, -1050]);
// the Point of Interest is read in the null's space too (tested): [0,0,0] aims straight ahead at the null, the comp centre
P.tf(cam, "ADBE Anchor Point").setValue([0, 0, 0]);
return { comp: c.name, id: c.id, layers: c.numLayers };
