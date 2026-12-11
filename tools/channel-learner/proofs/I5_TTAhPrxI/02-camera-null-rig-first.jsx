// Technique 02: two-node 35 mm camera parented to a cyan control null; sky / ground / subject spread in Z and scale-compensated.
// VERIFY: label index 3 = Aqua (cyan) in AE's default label set
// VERIFY: "ADBE Camera Options Group" > "ADBE Camera Zoom" is the camera's Zoom; "ADBE Camera Aperture"/Film Size not set
// VERIFY: camera.parent = null layer keeps the local Position values as typed (no compensation); null anchor set to [0,0,0] so the null carries no offset
// VERIFY: "ADBE Mask Atom" / "ADBE Mask Shape" on a 3D solid
// VERIFY: Gradient Ramp display name "Gradient Ramp"; properties "Start of Ramp", "Start Color", "End of Ramp", "End Color"
// VERIFY: addNull() creates a 100x100 null; threeDLayer=true on a null then 3-value anchor/position accepted
$.evalFile(args.prelude);
var W = 1080, H = 1920;
var c = P.freshComp("02 camera null rig", W, H, 24, 4, [0, 0, 0]);

// Tutorial comp 1920 wide, Zoom ~1867 (35/36 x 1920). Our frame 1080 wide: every length scales by 1080/1920 so objects keep their share of the frame.
var k = W / 1920;
var zoom = 1867 * k;            // 1050
var zGround = 2555.5 * k;       // 1437
var zSky = 5111.0 * k;          // 2875
var sGround = 176.2, sSky = 269.2, sSub = 33;   // recipe's final scales

// Stack from the bottom: camera, null, sky, ground, subject (camera at the bottom, null right above it).
var cam = c.layers.addCamera("Camera 1", [W / 2, H / 2]);
cam.name = "Camera 1";
var nul = c.layers.addNull();
nul.name = "cam control";
var sky = P.solid(c, "sky", [0.55, 0.75, 0.95], 1500, 2700);
var ground = P.solid(c, "ground", [0.25, 0.55, 0.2], 1460, 1700);
var sub = P.shape(c, "subject");
var subL = sub.layer;

// Subject: hooded robe at 100% source size (shown at 33%).
var body = P.path(sub, [[-300, 700], [-160, 400], [160, 400], [300, 700], [491, 3788], [-491, 3788]], null, null, true);
P.ellipse(sub, [420, 520]);
var ell = P.contents(sub).property(P.contents(sub).numProperties);
ell.property("ADBE Vector Ellipse Position").setValue([0, 260]);
var g = P.contents(sub);
g.addProperty("ADBE Vector Graphic - Fill");
g = P.contents(sub);
g.property(g.numProperties).property("ADBE Vector Fill Color").setValue([0.96, 0.96, 0.98]);

// Sky gradient (effect colours are scriptable)
var gr = P.effect(sky, "Gradient Ramp");
gr.property("Start of Ramp").setValue([750, 0]);
gr.property("Start Color").setValue([0.35, 0.6, 0.92]);
gr.property("End of Ramp").setValue([750, 2700]);
gr.property("End Color").setValue([0.85, 0.93, 1]);

// Ground: hilly top edge by mask
var mk = ground.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
mk = ground.property("ADBE Mask Parade").property(mk.propertyIndex);
var sh = new Shape();
sh.vertices = [[-10, 90], [400, 10], [900, 100], [1470, 30], [1470, 1710], [-10, 1710]];
sh.inTangents = [[-150, 0], [-150, 0], [-150, 0], [-150, 0], [0, 0], [0, 0]];
sh.outTangents = [[150, 0], [150, 0], [150, 0], [150, 0], [0, 0], [0, 0]];
sh.closed = true;
mk.property("ADBE Mask Shape").setValue(sh);

// 3D on the pictures and the null
sky.threeDLayer = true; ground.threeDLayer = true; subL.threeDLayer = true; nul.threeDLayer = true;

// Null carries all camera motion: no offset of its own; camera sits in the null's space.
P.tf(nul, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(nul, "ADBE Position").setValue([0, 0, 0]);
cam.parent = nul;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(zoom);
P.tf(cam, "ADBE Position").setValue([W / 2, H / 2, -zoom]);
P.tf(cam, "ADBE Anchor Point"); // camera has Point of Interest instead
P.tf(cam, "ADBE Point of Interest").setValue([W / 2, H / 2, 0]);
cam.label = 3; nul.label = 3;   // cyan

// Z spread and compensating scale (Z first, scale after, Z left alone)
// SUBSTITUTE: the proportional Ctrl+Alt drag is replaced by typing the three Z values
P.tf(sky, "ADBE Position").setValue([W / 2, H / 2, zSky]);
P.tf(sky, "ADBE Scale").setValue([sSky, sSky, sSky]);
// Ground: layer centre chosen so its hill crest lands ~40% down the frame after projection (0.744 scale at Z)
P.tf(ground, "ADBE Position").setValue([W / 2, 1551, zGround]);
P.tf(ground, "ADBE Scale").setValue([sGround, sGround, sGround]);
subL.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(subL, "ADBE Position").setValue([W / 2, 800, 0]);   // ASSUMED: lowered so the base runs off the bottom edge
P.tf(subL, "ADBE Scale").setValue([sSub, sSub, sSub]);
return { comp: c.name, id: c.id, layers: c.numLayers };
