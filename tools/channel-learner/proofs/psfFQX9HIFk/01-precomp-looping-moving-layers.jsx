// Technique 01: bridge with two converging trains, packed into one pre-comp. Built on the brief's artwork.
// args.prelude, args.art (folder holding bridge.png, train-a.png, train-b.png)
$.evalFile(args.prelude);

var W = 1080, H = 1920, FPS = 29.97;
var k = W / 1920; // the tutorial's 1920-wide shares carried onto the 1080-wide frame
var INNER = "bridge and trains";
var i, it;
for (i = app.project.numItems; i >= 1; i--) {
  it = app.project.item(i);
  if (it instanceof CompItem && it.name === INNER) it.remove();
}
var c = P.freshComp("01 precomp looping moving layers", W, H, FPS, 10, [0, 0, 0]);

// art folder + imports (reuse earlier import if present)
var folder = null;
for (i = 1; i <= app.project.numItems; i++) {
  it = app.project.item(i);
  if (it instanceof FolderItem && it.name === "art 01") folder = it;
}
if (!folder) folder = app.project.items.addFolder("art 01");
function art(file) {
  var j, f;
  for (j = 1; j <= app.project.numItems; j++) {
    f = app.project.item(j);
    if (f instanceof FootageItem && f.name === file) return f;
  }
  var io = new ImportOptions(new File(args.art + "/" + file));
  var item = app.project.importFile(io);
  item.parentFolder = folder;
  return item;
}
var fB = art("train-b.png"), fA = art("train-a.png"), fBr = art("bridge.png");

// bottom-up: train B, train A, bridge (top)
var trainB = c.layers.add(fB); trainB.name = "train B";
var trainA = c.layers.add(fA); trainA.name = "train A";
var bridge = c.layers.add(fBr); bridge.name = "bridge";
trainA.moveToBeginning(); bridge.moveToBeginning();

// Brief: art at 100 %. Bridge centre (540, 998).
P.tf(bridge, "ADBE Position").setValue([540, 998]);

// Cars: brief's 36 px rest gap cannot hold the recipe's converging drift (1.7 % of width each) and still end at
// the recipe's 3.3 % gap, so the rest gap is widened: end gap = 36 px (recipe 3.3 % of 1080), start gap = 36 + 17.4 + 19.
var dA = 31 * k, dB = 34 * k;
var yA = 879, yB = 878.5;
var endA = 322.5, endB = 764.5; // centres at the end of the move (recipe layout: A 119-526, B 561-968 at the 0.5625 scale)
var tEnd = 82 / FPS;
var pa = P.tf(trainA, "ADBE Position");
var pb = P.tf(trainB, "ADBE Position");
pa.setValueAtTime(0, [endA - dA, yA]);
pb.setValueAtTime(0, [endB + dB, yB]);
pa.setValueAtTime(tEnd, [endA, yA]);
pb.setValueAtTime(tEnd, [endB, yB]);

// Easy Ease (F9)
var layers = [trainA, trainB];
var li, ki, pr, ease;
for (li = 0; li < 2; li++) {
  pr = P.tf(layers[li], "ADBE Position");
  for (ki = 1; ki <= pr.numKeys; ki++) {
    pr.setInterpolationTypeAtKey(ki, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
    ease = new KeyframeEase(0, 33.333);
    pr.setTemporalEaseAtKey(ki, [ease], [ease]);
  }
}

c.layers.precompose([1, 2, 3], INNER, true);
return { comp: c.name, layers: c.numLayers, inner: INNER };
