// Technique 10: a 3D title placed in the depth of a camera-swing scene, then one Lumetri grade on an adjustment layer.
// VERIFY: "ADBE Lumetri" is the Lumetri Color match name (recipe build notes say so)
// VERIFY: Lumetri property display names "Exposure" and "Contrast" resolve through effect.property(name); if not, find them under Basic Correction > Light
// VERIFY: Color Balance match name "ADBE Color Balance 2" and its properties "Shadow Red Balance", "Shadow Green Balance", "Shadow Blue Balance"
// VERIFY: Gradient Ramp "ADBE Ramp" with "ADBE Ramp-0001".."-0004" = Start of Ramp, Start Color, End of Ramp, End Color
// VERIFY: Noise "ADBE Noise" with "ADBE Noise-0001" = Amount of Noise
// VERIFY: layer.autoOrient = AutoOrientType.NO_AUTO_ORIENT turns the camera's point of interest off (one-node camera)
// VERIFY: camera local position [0,0,-1800] under a null whose Anchor is [0,0,0] puts the camera 1800 in front of the null
// VERIFY: "ADBE Rotate Y" is the 3D layer's Y Rotation; "ADBE Orientation" exists on 3D layers
// VERIFY: font PostScript name (args.font, default "Arial-Black"); the recipe's brand face is not given
// VERIFY: blendingMode BlendingMode.OVERLAY on the grain solid
$.evalFile(args.prelude);
var c = P.freshComp("10 3d title tag and grade", 1080, 1920, 24, 5, [0, 0, 0]);
var W = 1080, H = 1920;
var ZOOM = 1500; // camera at z = -1500 from the pivot plane z=0 stays 1:1; scale of a layer at depth z = ZOOM/(ZOOM+z+...)

function to3d(l, pos, scale) {
  l.threeDLayer = true;
  P.tf(l, "ADBE Position").setValue(pos);
  if (scale) P.tf(l, "ADBE Scale").setValue([scale, scale, scale]);
}

// Sky: pink ramp, far away. Solid is oversized to cover the frame at depth.
var sky = P.solid(c, "sky", [0.9, 0.5, 0.65], 4000, 6000);
var r = P.effect(sky, "ADBE Ramp");
r = sky.property("ADBE Effect Parade").property(r.propertyIndex);
r.property("ADBE Ramp-0001").setValue([2000, 0]);
r.property("ADBE Ramp-0002").setValue([0.45, 0.55, 0.85]);
r.property("ADBE Ramp-0003").setValue([2000, 4500]);
r.property("ADBE Ramp-0004").setValue([1.0, 0.65, 0.7]);
to3d(sky, [540, 960, 2000], 100);

// Two trains (stand-ins), far side of the pivot, swinging against the title.
var trainL = P.solid(c, "train left", [0.2, 0.22, 0.3], 635, 511);
to3d(trainL, [159, 530, 600], 100);
var trainR = P.solid(c, "train right", [0.28, 0.2, 0.3], 635, 511);
to3d(trainR, [903, 530, 600], 100);

// Bridge: a dark bar at the pivot plane.
var bridge = P.solid(c, "bridge", [0.12, 0.1, 0.16], 1500, 260);
to3d(bridge, [540, 1250, 300], 100);

// Standing figure, near the camera, so the title has a same-direction neighbour.
var fig = P.solid(c, "figure", [0.08, 0.06, 0.1], 90, 380);
to3d(fig, [380, 1500, -300], 100);

// The title tag: white all caps, 3D, nearer the camera than the trains.
var t = P.text(c, "NIGHT TRAIN RUSH", { size: 71, color: [1, 1, 1], font: args.font || "Arial-Black", name: "TECH title tag" }); // ASSUMED font
var rect = t.sourceRectAtTime(0, false);
// Target on-screen width 594 px (55% of 1080; ASSUMED wider than the recipe's 26.5% because the frame is tall). Depth scale at z=-300 is 1500/1200 = 1.25.
var sc = 594 / 1.25 / rect.width * 100;
to3d(t, [702, 473, -300], sc);

// Grain on top of the scene: noise, overlay.
var grain = P.solid(c, "grain", [0.5, 0.5, 0.5], W, H);
var n = P.effect(grain, "ADBE Noise");
grain.property("ADBE Effect Parade").property(n.propertyIndex).property("ADBE Noise-0001").setValue(0.12);
grain.blendingMode = BlendingMode.OVERLAY;

// Camera on a null: orbit about the pivot plane z=300 so near layers swing one way, far layers the other.
var nul = c.layers.addNull(c.duration);
nul.name = "camera pivot";
nul.threeDLayer = true;
P.tf(nul, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(nul, "ADBE Position").setValue([540, 960, 300]);
P.tf(nul, "ADBE Rotate Y").expression = "Math.sin(time * Math.PI * 2 / thisComp.duration) * 1.5;"; // ASSUMED 1.5 degrees, one full back-and-forth per comp so it loops
var cam = c.layers.addCamera("Camera 1", [540, 960]);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
cam.parent = nul;
P.tf(cam, "ADBE Position").setValue([0, 0, -1800]);

// The grade: an adjustment layer at the top, everything TECH-named so it can be switched off.
var adj = c.layers.addSolid([1, 1, 1], "TECH grade", W, H, 1, c.duration);
adj.adjustmentLayer = true;
adj.moveToBeginning();
var lu = P.effect(adj, "ADBE Lumetri");
lu = adj.property("ADBE Effect Parade").property(lu.propertyIndex);
lu.name = "TECH Lumetri";
lu.property("Exposure").setValue(0.5);
// SUBSTITUTE: the S curve (RGB Curves points cannot be scripted) = a little Lumetri Contrast
lu.property("Contrast").setValue(25);
// SUBSTITUTE: the shadows colour wheel pushed toward blue = Color Balance shadow balance, a few percent toward blue
var cb = P.effect(adj, "ADBE Color Balance 2");
cb = adj.property("ADBE Effect Parade").property(cb.propertyIndex);
cb.name = "TECH shadows to blue";
cb.property("Shadow Red Balance").setValue(-8);
cb.property("Shadow Green Balance").setValue(-3);
cb.property("Shadow Blue Balance").setValue(12);

return { comp: c.name, id: c.id, layers: c.numLayers, titleScale: sc };
