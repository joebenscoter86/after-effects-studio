// Technique 09: one adjustment layer with Lumetri Color (Shadows wheel toward blue) unifies a scene.
// VERIFY: "Lumetri Color" works with canAddProperty/addProperty as a display name (match name believed "ADBE Lumetri")
// VERIFY: the Shadows wheel property display name is "Shadow Tint" (believed match name "ADBE Lumetri-0013"? unsure); found by name search below
// VERIFY: Gradient Ramp property names "Start of Ramp", "Start Color", "End of Ramp", "End Color"
// VERIFY: Lumetri's RGB curve points are not reachable by script; left as hand work (see SUBSTITUTE)
// SUBSTITUTE: curve points (about 0.24 in/out and 0.77 in, 0.78 out) are drawn by hand in the Curves panel; they are almost on the diagonal, so none is built.
// SUBSTITUTE: Layer > New > Adjustment Layer is built with addSolid then adjustmentLayer = true.
$.evalFile(args.prelude);
var c = P.freshComp("09 adjustment layer grade", 1080, 1920, 24, 5, [0, 0, 0]);

// Stand-in scene (bottom to top): sky, cloud bank, figure, headline.
var sky = P.solid(c, "sky", [0.55, 0.62, 0.78], 1080, 1920);
var gr = P.effect(sky, "Gradient Ramp");
gr.property("Start of Ramp").setValue([540, 0]);
gr.property("Start Color").setValue([0.30, 0.45, 0.80, 1]);
gr.property("End of Ramp").setValue([540, 1920]);
gr.property("End Color").setValue([0.95, 0.85, 0.75, 1]);

var cl = P.shape(c, "clouds");
P.ellipse(cl, [900, 420]);
var clg = cl.layer.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group");
clg.addProperty("ADBE Vector Graphic - Fill");
clg.property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue([0.96, 0.95, 0.93, 1]);
P.tf(cl.layer, "ADBE Position").setValue([300, 1550]);

var fg = P.shape(c, "figure");
P.ellipse(fg, [260, 520]);
var fgg = fg.layer.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group");
fgg.addProperty("ADBE Vector Graphic - Fill");
fgg.property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue([0.88, 0.88, 0.9, 1]);
P.tf(fg.layer, "ADBE Position").setValue([540, 1000]);

P.text(c, "DREAMY", { size: 190, color: [1, 1, 1], pos: [540, 860], name: "headline" });

// The technique: full-frame adjustment layer at index 1.
var adj = c.layers.addSolid([1, 1, 1], "TECH grade", 1080, 1920, 1, c.duration);
adj.adjustmentLayer = true;
adj.moveToBeginning();
var lum = P.effect(adj, "Lumetri Color");
var found = null;
var i;
for (i = 1; i <= lum.numProperties; i++) {
  if (lum.property(i).name === "Shadow Tint") found = lum.property(i);
}
if (!found) throw new Error("Lumetri 'Shadow Tint' not found");
// ASSUMED: wheel pull 21% of radius, down and slightly right (blue/cyan side) -> tint colour a little off white toward blue.
found.setValue([0.90, 0.95, 1, 1]);
return { comp: c.name, id: c.id, layers: c.numLayers };
