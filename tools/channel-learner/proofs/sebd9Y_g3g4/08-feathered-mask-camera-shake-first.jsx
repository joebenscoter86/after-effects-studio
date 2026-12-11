// Technique 08: feathered mask on a planet's horizon + wiggle() on a two-node camera's Point of Interest.
// VERIFY: "ADBE Mask Parade", "ADBE Mask Atom", "ADBE Mask Shape", "ADBE Mask Feather" (feather is a 2D value [x,y])
// VERIFY: P.effect(layer, "Gradient Ramp") accepts the display name (P.effect passes it to addProperty); property names "Start of Ramp", "Start Color", "End of Ramp", "End Color", "Ramp Shape" set by display name
// VERIFY: Ramp Shape enum: 1 = Linear Ramp
// VERIFY: comp.layers.addCamera("Camera 1", [x,y]) makes a Two-Node camera (it has a Point of Interest)
// VERIFY: camera "Camera Options" > "Zoom" found by display name; Point of Interest by display name
// VERIFY: shape-layer vertex tangents for the closed mask path (tangents are relative to vertices)
// VERIFY: mask.name set to "TECH ..." works (MaskPropertyGroup.name is writable)
$.evalFile(args.prelude);

var W = 1080, H = 1920;
var c = P.freshComp("08 feathered mask camera shake", W, H, 24, 5, [0, 0, 0]);

// ASSUMED: camera geometry scaled from the tutorial's 1920-wide comp (Zoom 1866.7) to 1080 wide: x 0.5625
var ZOOM = 1050;
var FEATHER = (args.feather !== undefined) ? args.feather : 36; // ASSUMED: recipe 28 px on a 1536-px layer (1.8%); raised to ~3.8% of this 950-px layer so the band reads on screen (recipe says to raise if narrower)

// Sky: black backdrop (2D, never visible edge) and stars on a deep 3D layer.
P.solid(c, "sky black", [0, 0, 0]);

var st = P.shape(c, "stars");
var sg = st.layer.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group");
var i, seed = 7, rx, ry, rs, e;
for (i = 0; i < 70; i++) {
  seed = (seed * 9301 + 49297) % 233280; rx = seed / 233280;
  seed = (seed * 9301 + 49297) % 233280; ry = seed / 233280;
  seed = (seed * 9301 + 49297) % 233280; rs = seed / 233280;
  e = sg.addProperty("ADBE Vector Shape - Ellipse");
  e.property("ADBE Vector Ellipse Size").setValue([2 + rs * 3, 2 + rs * 3]);
  e.property("ADBE Vector Ellipse Position").setValue([(rx - 0.5) * 1080, (ry - 0.5) * 1500 - 300]);
}
var f = sg.addProperty("ADBE Vector Graphic - Fill");
sg.property(f.propertyIndex).property("ADBE Vector Fill Color").setValue([1, 1, 1, 1]);
st.layer.threeDLayer = true;
P.tf(st.layer, "ADBE Position").setValue([540, 960, 3000]);
P.tf(st.layer, "ADBE Scale").setValue([400, 400, 400]);

// Planet: a solid with a gradient (bright blue rim on top, dark below), 3D, scaled 156.3 %.
var pl = P.solid(c, "planet", [0.1, 0.3, 0.8], 1700, 950);
var gr = P.effect(pl, "Gradient Ramp");
gr.property("Start of Ramp").setValue([850, 140]);
gr.property("Start Color").setValue([0.35, 0.7, 1, 1]);
gr.property("End of Ramp").setValue([850, 700]);
gr.property("End Color").setValue([0.02, 0.04, 0.14, 1]);
gr.property("Ramp Shape").setValue(1);
pl.threeDLayer = true;
P.tf(pl, "ADBE Scale").setValue([156.3, 156.3, 156.3]);
// ASSUMED: z 1420 (tutorial 2523.9 x 0.5625); y chosen so the crown lands ~78 % down the 1920 frame
P.tf(pl, "ADBE Position").setValue([540, 2734, 1420]);

// The mask: three points along the horizon (left, crown, right) then closed underneath the layer.
// ASSUMED: vertex positions (recipe gives none for this layer size).
var shp = new Shape();
shp.vertices = [[0, 300], [850, 150], [1700, 300], [1700, 950], [0, 950]];
shp.inTangents = [[0, 0], [-420, 0], [-300, -40], [0, 0], [0, 0]];
shp.outTangents = [[300, -40], [420, 0], [0, 0], [0, 0], [0, 0]];
shp.closed = true;
var mp = pl.property("ADBE Mask Parade");
var m = mp.addProperty("ADBE Mask Atom");
m = pl.property("ADBE Mask Parade").property(m.propertyIndex);
m.name = "TECH Mask 1 feathered horizon";
m.property("ADBE Mask Shape").setValue(shp);
m.maskMode = MaskMode.ADD;
m.inverted = false;
m.property("ADBE Mask Feather").setValue([FEATHER, FEATHER]);

// Big white word and a floating figure stand-in (unmasked, 3D so the camera shakes them too).
var wd = P.text(c, "ORBIT", { size: 300, pos: [540, 576], name: "word", font: args.font || "Poppins-Light" });
wd.threeDLayer = true;
P.tf(wd, "ADBE Position").setValue([540, 576, 0]);

var fg = P.shape(c, "figure");
fg.layer.name = "figure";
var fgc = fg.layer.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group");
var hd = fgc.addProperty("ADBE Vector Shape - Ellipse");
hd.property("ADBE Vector Ellipse Size").setValue([90, 90]);
hd.property("ADBE Vector Ellipse Position").setValue([0, -90]);
var bd = fgc.addProperty("ADBE Vector Shape - Rect");
bd.property("ADBE Vector Rect Size").setValue([120, 170]);
bd.property("ADBE Vector Rect Roundness").setValue(40);
bd.property("ADBE Vector Rect Position").setValue([0, 30]);
var ff = fgc.addProperty("ADBE Vector Graphic - Fill");
fgc.property(ff.propertyIndex).property("ADBE Vector Fill Color").setValue([0.92, 0.92, 0.95, 1]);
fg.layer.threeDLayer = true;
P.tf(fg.layer, "ADBE Position").setValue([540, 640, -200]);

// Two-node camera, then the wiggle on its Point of Interest.
var cam = c.layers.addCamera("Camera 1", [540, 960]);
cam.property("Camera Options").property("Zoom").setValue(ZOOM);
P.tf(cam, "ADBE Position").setValue([540, 960, -ZOOM]);
var poi = cam.property("ADBE Transform Group").property("Point of Interest");
poi.setValue([540, 960, 0]);
// ASSUMED: amplitude kept at the recipe's 12 (about 1.1 % of this 1080 width, twice the tutorial's fraction).
poi.expression = "wiggle(1.3,12)";

return { comp: c.name, id: c.id, layers: c.numLayers, feather: FEATHER };
