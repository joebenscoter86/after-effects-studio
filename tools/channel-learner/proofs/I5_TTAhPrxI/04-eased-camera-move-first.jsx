// Technique 4: eased camera move with overlapping null keys.
// Camera -> inner 3D null (Y move) -> outer 3D null (later Z pull-back); the two moves overlap in time.
// VERIFY: setting layer.parent in a script keeps the child's local values (no compensation). Parent is set BEFORE any value or key, so it should not matter.
// VERIFY: the camera's one-node behaviour: autoOrient = NO_AUTO_ORIENT is used; camera Zoom match name "ADBE Camera Zoom" under "ADBE Camera Options Group".
// VERIFY: child Position is measured from the parent null's anchor point (null default anchor = its centre), so inner offsets 0,-272,0 read as in the recipe.
// VERIFY: Position has ONE temporal ease dimension (setTemporalEaseAtKey with a one-item array).
// VERIFY: Gradient Ramp match name "ADBE Ramp"; properties fetched by display names "Start of Ramp", "Start Color", "End of Ramp", "End Color".
// VERIFY: shape match names "ADBE Vector Graphic - Fill", "ADBE Vector Ellipse Position", "ADBE Vector Shape - Group".
// VERIFY: font "Arial-BoldMT" exists (override with args.font).
$.evalFile(args.prelude);

var ZOOM = 2666.7;      // ASSUMED: recipe gives no zoom; 50 mm preset of a 1920 comp (2666.7), kept as a length because our objects are sized near the tutorial's pixel sizes
var CX = 540, CY = 960; // centre of our 1080 x 1920 comp (tutorial: 960, 540)

var c = P.freshComp("04 eased camera move", 1080, 1920, 24, 6, [0.05, 0.07, 0.1]);

function fillGroup(sh, color) {
  var cont = P.contents(sh);
  var f = cont.addProperty("ADBE Vector Graphic - Fill");
  P.contents(sh).property(f.propertyIndex).property("ADBE Vector Fill Color").setValue(color);
}

// --- stand-in scene, all 3D. Camera looks along +Z; larger z = farther.
// Sky (z 1500): oversized solid with a vertical gradient.
var sky = P.solid(c, "sky", [0.5, 0.7, 0.95], 4000, 6000);
var ramp = P.effect(sky, "ADBE Ramp");
ramp.property("Start of Ramp").setValue([2000, 1000]);
ramp.property("Start Color").setValue([0.25, 0.45, 0.85]);
ramp.property("End of Ramp").setValue([2000, 3500]);
ramp.property("End Color").setValue([0.95, 0.85, 0.7]);
sky.threeDLayer = true;
P.tf(sky, "ADBE Position").setValue([CX, CY, 1500]);

// Hills (z 300): a huge ellipse whose crest sits at the comp's vertical middle.
var hills = P.shape(c, "hills");
var he = P.ellipse(hills, [6000, 2400]);
P.contents(hills).property(he.propertyIndex).property("ADBE Vector Ellipse Position").setValue([0, 1200]);
fillGroup(hills, [0.2, 0.55, 0.25, 1]);
hills.layer.threeDLayer = true;
P.tf(hills.layer, "ADBE Position").setValue([CX, CY, 300]);

// Headline (z 600) behind the statue.
var head = P.text(c, "MOTION", { size: 190, font: args.font || "Arial-BoldMT", name: "headline", color: [1, 1, 1], pos: [CX, 520] });
head.threeDLayer = true;
P.tf(head, "ADBE Position").setValue([CX, 520, 600]);

// Statue (z 0): hood/head ellipse on a robe that runs off the bottom; head sits above the opening frame's top edge.
var st = P.shape(c, "statue");
var se = P.ellipse(st, [220, 260]);
P.contents(st).property(se.propertyIndex).property("ADBE Vector Ellipse Position").setValue([0, -480]);
P.path(st, [[-90, -360], [90, -360], [200, 1000], [-200, 1000]], null, null, true);
fillGroup(st, [0.78, 0.76, 0.72, 1]);
st.layer.threeDLayer = true;
P.tf(st.layer, "ADBE Position").setValue([CX, CY, 0]);

// --- control nulls and camera
var outer = c.layers.addNull(); outer.name = "ctrl outer"; outer.threeDLayer = true;
var inner = c.layers.addNull(); inner.name = "ctrl inner"; inner.threeDLayer = true;
var cam = c.layers.addCamera("Camera 1", [CX, CY]);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);

cam.parent = inner;
inner.parent = outer;
P.tf(cam, "ADBE Position").setValue([0, 0, -ZOOM]); // local offset: camera sits ZOOM in front of the null

function ease(prop, k, inInf, outInf) {
  prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
  prop.setTemporalEaseAtKey(k, [new KeyframeEase(0, inInf)], [new KeyframeEase(0, outInf)]);
}

// Inner null: Y move as offsets, 0 -> -272 over 0 to about 2:20 (2.667 s). Easy Ease, stretched influence.
// ASSUMED: influence 60 % (recipe: 50-76 %, inferred).
var ip = P.tf(inner, "ADBE Position");
ip.setValueAtTime(0, [0, 0, 0]);
ip.setValueAtTime(2.667, [0, -272, 0]);
ease(ip, 1, 60, 60);
ease(ip, 2, 60, 60);

// Outer null: later move, 1:10 (1.333 s) to 4:26 (4.863 s). Start 960,737,938 and end 960,779,156 re-centred on our frame.
var op = P.tf(outer, "ADBE Position");
op.setValueAtTime(1.333, [CX, CY + 197, 938]);
op.setValueAtTime(4.863, [CX, CY + 239, 156]);
// Before key 1 the outer null holds its first value, so the opening frame is the kept start (lower torso, head cropped).
ease(op, 1, 21, 21);   // out influence 21 % at key 1 (read from handles)
ease(op, 2, 37, 37);   // in influence 37 % at key 2 (read from handles)

return { comp: c.name, id: c.id, layers: c.numLayers };
