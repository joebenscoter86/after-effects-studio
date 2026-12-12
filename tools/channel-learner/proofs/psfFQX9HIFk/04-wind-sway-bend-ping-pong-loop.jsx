// Technique 04: gentle wind sway on a tall cut-out: CC Bend It, Bend keyed twice, Easy Ease, loopOut("pingpong").
// Built on the brief's art (PROOF/04/art): backdrop, palm, dune-front. args.before = true switches the effect off.
// Recipe values: Bend -2.0 at 0, 0.5 at 49 frames of 29.97 fps (1.635 s); Easy Ease; loopOut('pingpong').
// Brief values (layer pixels = comp pixels, 1080x1920): Start 529,1440; End 560,20.
$.evalFile(args.prelude);
var fps = 24;
var c = P.freshComp("04 wind sway bend", 1080, 1920, fps, 6, [0.04, 0.05, 0.08]);
var artDir = args.artDir; // absolute path of PROOF/04/art, passed by the caller
var folder = null, i;
for (i = 1; i <= app.project.numItems; i++) { if (app.project.item(i) instanceof FolderItem && app.project.item(i).name === "art 04") folder = app.project.item(i); }
if (!folder) folder = app.project.items.addFolder("art 04");
function imp(name) {
  for (var k = 1; k <= app.project.numItems; k++) {
    var it = app.project.item(k);
    if (it instanceof FootageItem && it.parentFolder === folder && it.name === name) return it;
  }
  var f = app.project.importFile(new ImportOptions(new File(artDir + "/" + name)));
  f.parentFolder = folder;
  return f;
}
var dune = c.layers.add(imp("dune-front.png")); dune.name = "dune-front";
var palm = c.layers.add(imp("palm.png")); palm.name = "palm";
var bg = c.layers.add(imp("backdrop.png")); bg.name = "backdrop";
var L = [dune, palm, bg];
for (i = 0; i < L.length; i++) {
  L[i].property("ADBE Transform Group").property("ADBE Position").setValue([540, 960]);
  L[i].property("ADBE Transform Group").property("ADBE Scale").setValue([100, 100]);
}
dune.moveToBeginning(); palm.moveAfter(dune); bg.moveToEnd();

var fx = P.effect(palm, "CC Bend It");
fx.name = "TECH CC Bend It";
fx = palm.property("ADBE Effect Parade").property("TECH CC Bend It");
fx.property("Start").setValue([529, args.startY || 1440]);
fx.property("End").setValue([560, 20]);
var bend = fx.property("Bend");
bend.setValueAtTime(0, -2.0);
bend.setValueAtTime(49 / 29.97, 0.5);
var e1 = new KeyframeEase(0, 33.33), e2 = new KeyframeEase(0, 33.33);
bend.setTemporalEaseAtKey(1, [e1], [e1]);
bend.setTemporalEaseAtKey(2, [e2], [e2]);
bend.expression = "loopOut('pingpong')";
if (args.before) fx.enabled = false;
var names = [], j;
for (j = 1; j <= fx.numProperties; j++) names.push(fx.property(j).matchName + "=" + fx.property(j).name);
return { comp: c.name, id: c.id, layers: c.numLayers, bendKeys: bend.numKeys, props: names };
