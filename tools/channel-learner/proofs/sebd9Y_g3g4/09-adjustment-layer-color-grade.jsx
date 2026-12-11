// Technique 09: one adjustment layer with Lumetri Color (Shadows wheel toward blue) unifies a scene.
// VERIFY: "Lumetri Color" works with canAddProperty/addProperty as a display name (match name believed "ADBE Lumetri")
// VERIFY (resolved: no such property; the wheel is the custom-data "Wheels", 0047) Shadow Tint (believed match name "ADBE Lumetri-0013"? unsure); found by name search below
// VERIFY: Gradient Ramp property names "Start of Ramp", "Start Color", "End of Ramp", "End Color"
// VERIFY: Lumetri's RGB curve points are not reachable by script; left as hand work (see SUBSTITUTE)
// SUBSTITUTE: curve points (about 0.24 in/out and 0.77 in, 0.78 out) are drawn by hand in the Curves panel; they are almost on the diagonal, so none is built.
// SUBSTITUTE: Layer > New > Adjustment Layer is built with addSolid then adjustmentLayer = true.
$.evalFile(args.prelude);
var c = P.freshComp("09 adjustment layer grade", 1080, 1920, 29.97, 5, [0, 0, 0]);

// Art (brief): backdrop, headline, skydiver, then the grade layer on top.
var folder = null, k;
for (k = app.project.numItems; k >= 1; k--) { var it0 = app.project.item(k); if (it0 instanceof FolderItem && it0.name === "art 09") folder = it0; }
if (!folder) folder = app.project.items.addFolder("art 09");
function imp(name) {
  var j, ex;
  for (j = 1; j <= folder.numItems; j++) { if (folder.item(j).name === name) return folder.item(j); }
  ex = app.project.importFile(new ImportOptions(new File(args.art + "/" + name)));
  ex.parentFolder = folder;
  return ex;
}
var bd = c.layers.add(imp("backdrop.png"));
bd.name = "sky";
bd.property("ADBE Transform Group").property("ADBE Position").setValue([540, 960]);

// Font: heavy geometric sans if installed.
var fontName = null, cands = ["Montserrat-ExtraBold", "Poppins-ExtraBold", "Arial-Black", "HelveticaNeue-Bold"], fi, fj;
for (fi = 0; fi < cands.length && !fontName; fi++) {
  for (fj = 0; fj < app.fonts.length; fj++) { if (app.fonts[fj].postScriptName === cands[fi]) { fontName = cands[fi]; break; } }
}
var head = P.text(c, "DRIFT", { size: args.headSize || 245, color: [0.969, 0.969, 0.961], pos: [540, args.headY || 600], name: "headline", font: fontName || "Arial-Black", tracking: 30 });

var sd = c.layers.add(imp("skydiver.png"));
sd.name = "skydiver";
P.tf(sd, "ADBE Position").setValue([756, args.diverY || 1250]);

// The technique: full-frame adjustment layer at index 1.
var adj = c.layers.addSolid([1, 1, 1], "grade", 1080, 1920, 1, c.duration);
adj.adjustmentLayer = true;
adj.moveToBeginning();
var lum = P.effect(adj, "Lumetri Color");
// Shadows wheel (ADBE Lumetri-0047 "Wheels") and RGB Curve (ADBE Lumetri-0039) are custom-data properties (type 6419): no scripted value.
// SUBSTITUTE: Basic Correction > White Balance > Temperature (ADBE Lumetri-0007), a scriptable cool shift, in place of the Shadows wheel pull.
adj.enabled = !(args.before);
var tp = lum.property("ADBE Lumetri-0007");
tp.setValue(0);
// SUBSTITUTE (rebuild): Lumetri wheels/curves are custom data; Color Balance on the shadows stands in for the Shadows wheel pull (lead-notes).
var cb = P.effect(adj, "ADBE Color Balance 2");
var cbNames = [], q;
for (q = 1; q <= cb.numProperties; q++) cbNames.push(cb.property(q).matchName + "=" + cb.property(q).name);
var sh = args.shadow || [-30, 0, 20];
cb.property(1).setValue(sh[0]); cb.property(2).setValue(sh[1]); cb.property(3).setValue(sh[2]);
var hi = args.high || [0, 0, 0];
cb.property(7).setValue(hi[0]); cb.property(8).setValue(hi[1]); cb.property(9).setValue(hi[2]);
var rect = head.sourceRectAtTime(0, false);
var fnt = head.property("ADBE Text Properties").property("ADBE Text Document").value.font;
return { comp: c.name, id: c.id, layers: c.numLayers, font: fnt, cb: cbNames, headRect: [rect.width, rect.height] };
