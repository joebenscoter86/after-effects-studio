// Technique 2: two-node 35 mm camera + one null controller at the bottom of the stack, all artwork layers 3D.
// VERIFY: "ADBE Ramp" is Gradient Ramp; its properties "ADBE Ramp-0001" Start of Ramp, -0002 Start Color, -0003 End of Ramp, -0004 End Color
// VERIFY: comp.layers.addCamera creates a Two-Node camera (it should; there is no type argument)
// VERIFY: camera "ADBE Camera Options Group" > "ADBE Camera Zoom", "ADBE Camera Depth of Field" (set 0 = off)
// VERIFY: Focal Length / Film Size / Angle of View are not scriptable; only Zoom is set (1050 px = 1866.67 * 1080/1920)
// VERIFY: label index 3 = Aqua (palette: 1 Red, 2 Yellow, 3 Aqua, 4 Pink, 5 Lavender, 6 Peach, 7 Sea Foam, 8 Blue, 9 Green, 10 Purple, 11 Orange, 12 Brown...)
// VERIFY: after camera.parent = null, camera Position / Point of Interest are in the null's layer space (null anchor 50,50 sits at world 540,960), so [50,50,-1050] lands at world 540,960,-1050
// VERIFY: nullLayer.threeDLayer = true is allowed on a null (the recipe infers it)
// VERIFY: layer.moveToEnd() and layer.moveBefore(other) give order: artwork..., null, camera
// ASSUMED: camera parented to the null (recipe's unknowns say not shown); null named "TECH cam control 1", camera "TECH Camera 1" so the runner can disable them
$.evalFile(args.prelude);
var c = P.freshComp("02 camera with null controller", 1080, 1920, 24, 5, [0, 0, 0]);

function ramp(layer, p0, c0, p1, c1) {
  var e = P.effect(layer, "ADBE Ramp");
  e.property("ADBE Ramp-0001").setValue(p0);
  e.property("ADBE Ramp-0002").setValue(c0);
  e.property("ADBE Ramp-0003").setValue(p1);
  e.property("ADBE Ramp-0004").setValue(c1);
}
function block(name, w, h, color, pos) {
  var l = P.solid(c, name, color, w, h);
  P.tf(l, "ADBE Position").setValue(pos);
  return l;
}

// 1. flat three-layer scene, bottom to top: backdrop, bridge-and-trains, person (+ bike)
var back = block("backdrop", 994, 1574, [0.9, 0.5, 0.6], [540, 960]);
ramp(back, [0, 0], [0.95, 0.45, 0.6], [0, 1574], [0.2, 0.3, 0.5]);
var bridge = block("bridge and trains", 1015, 24, [0.15, 0.1, 0.15], [540, 902]);
var trains = block("trains", 842, 200, [0.3, 0.2, 0.3], [540, 792]);
trains.moveAfter(bridge);
var bike = block("motorbike", 238, 1000, [0.1, 0.1, 0.12], [637, 1420]);
var person = block("person", 205, 1920, [0.05, 0.05, 0.06], [425, 960]);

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
trains.threeDLayer = true;
bike.threeDLayer = true;
person.threeDLayer = true;
n.threeDLayer = true;
P.tf(n, "ADBE Position").setValue([540, 960, 0]);
// camera follows the null
cam.parent = n;
P.tf(cam, "ADBE Position").setValue([50, 50, -1050]);
P.tf(cam, "ADBE Anchor Point").setValue([0, 0, 0]);
cam.property("ADBE Transform Group").property("ADBE Anchor Point");
return { comp: c.name, id: c.id, layers: c.numLayers };
