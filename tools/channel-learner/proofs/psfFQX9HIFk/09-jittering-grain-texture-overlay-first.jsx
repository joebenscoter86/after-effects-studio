// Technique 09: choppy jittering grain overlay (Overlay, 30 %, 3D, posterizeTime(8) + wiggle(10,100)) in front of a 3D scene.
// VERIFY: effect display names "Gradient Ramp", "Fractal Noise", "Gaussian Blur"
// VERIFY: Fractal Noise control display names "Contrast", "Brightness", "Scale" (used via property("<name>"))
// VERIFY: Gradient Ramp control names "Start of Ramp", "Start Color", "End of Ramp", "End Color"
// VERIFY: Gaussian Blur "Blurriness"
// VERIFY: camera Zoom match name "ADBE Camera Zoom" in group "ADBE Camera Options Group"
// VERIFY: BlendingMode.OVERLAY
// VERIFY: that the 4240x2626 solid at 61 % keeps covering the frame at the far wiggle extents (see notes)
// SUBSTITUTE: the free grunge texture image is replaced by a solid with Fractal Noise (no downloaded assets).
$.evalFile(args.prelude);
var c = P.freshComp("09 grain overlay", 1080, 1920, 24, 5, [0.05, 0.05, 0.08]);

// Camera: Zoom 1500 at Z -1500, so a layer at Z 0 shows at 100 %.
var cam = c.layers.addCamera("Camera", [540, 960]);
cam.property("ADBE Transform Group").property("ADBE Position").setValue([540, 960, -1500]);
cam.property("ADBE Transform Group").property("ADBE Point of Interest").setValue([540, 960, 0]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(1500); // ASSUMED: recipe's camera is not given

// Scene stand-ins at different depths; scale = (1500 + z) / 1500 to keep their on-screen size.
var bg = P.solid(c, "sky", [1, 1, 1], 1080, 1920);
bg.threeDLayer = true;
P.tf(bg, "ADBE Position").setValue([540, 960, 1500]);
P.tf(bg, "ADBE Scale").setValue([200, 200, 200]);
var g = P.effect(bg, "Gradient Ramp");
g.property("Start of Ramp").setValue([540, 0]);
g.property("Start Color").setValue([0.95, 0.45, 0.6]);
g.property("End of Ramp").setValue([540, 1920]);
g.property("End Color").setValue([0.98, 0.75, 0.55]);

var bridge = P.solid(c, "bridge", [0.2, 0.15, 0.25], 1080, 260);
bridge.threeDLayer = true;
P.tf(bridge, "ADBE Position").setValue([540, 1000, 600]);
P.tf(bridge, "ADBE Scale").setValue([140, 140, 140]);

var label = P.text(c, "GRAIN", { size: 160, name: "label", pos: [540, 700] });
label.threeDLayer = true;

var car = P.solid(c, "car (foreground, blurred)", [0.9, 0.2, 0.2], 520, 260);
car.threeDLayer = true;
P.tf(car, "ADBE Position").setValue([540, 1500, -200]);
P.tf(car, "ADBE Scale").setValue([87, 87, 87]);
var b = P.effect(car, "Gaussian Blur");
b.property("Blurriness").setValue(12);

// The grain: stand-in texture, same pixel size as the tutorial's still (4240 x 2626).
var g1 = P.solid(c, "TECH grain texture", [0.5, 0.5, 0.5], 4240, 2626);
var fn = P.effect(g1, "Fractal Noise");
fn.property("Contrast").setValue(250);   // ASSUMED: gritty grain, strong enough to show at 30 %
fn.property("Scale").setValue(12);       // ASSUMED: fine dots
g1.blendingMode = BlendingMode.OVERLAY;
P.tf(g1, "ADBE Opacity").setValue(30);
g1.threeDLayer = true;
// Z must put it nearer the camera than everything (car is at Z -200). Camera is at -1500; distance 900.
var pos = P.tf(g1, "ADBE Position");
pos.setValue([540, 960, -600]); // ASSUMED: recipe's -1130 belongs to its own camera
// Scale so it still covers the frame: view at distance 900 is 648 x 1152, plus the wiggle; 61 % gives 1602 tall.
P.tf(g1, "ADBE Scale").setValue([61, 61, 61]); // ASSUMED: recipe's 27.1 % belongs to its own camera and layer depth
pos.expression = "posterizeTime(8)\nwiggle(10,100)";
g1.moveToBeginning();

return { comp: c.name, id: c.id, layers: c.numLayers };
