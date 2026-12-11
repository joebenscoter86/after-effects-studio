// Technique 07: Puppet pins on a cutout figure (the diver art), two poses per moved pin, eased to a speed hump, optional time-reverse.
// args: { prelude, art (folder holding backdrop.png and diver.png), reverse (optional) }
// Run 2 (art build). The first, shape-stand-in version is 07-puppet-pin-limb-motion-first.jsx.
// SUBSTITUTE: Puppet Pin Tool clicks -> pins added as properties. Time-Reverse Keyframes (Alt+R) -> key times flipped in script when args.reverse is true.
// SUBSTITUTE: the Graph Editor handle drag -> setTemporalEaseAtKey with speed 0, influence 36.28 (the one value the recipe shows).
$.evalFile(args.prelude);

var W = 1080, H = 1920, FPS = 29.97, DUR = 5;
var T0 = 0.5, T1 = 2.0; // keys 1.5 s apart (45 frames at the tutorial's rate, f027738)

// ---- art
// re-run: remove this technique's earlier comp and art folder (its footage goes with it)
var ri, rit;
for (ri = app.project.numItems; ri >= 1; ri--) {
  rit = app.project.item(ri);
  if (rit instanceof CompItem && rit.name === "07 puppet pin limb motion") rit.remove();
}
for (ri = app.project.numItems; ri >= 1; ri--) {
  rit = app.project.item(ri);
  if (rit instanceof FolderItem && rit.name === "art 07") {
    while (rit.numItems > 0) rit.item(1).remove();
    rit.remove();
  }
}
var folder = app.project.items.addFolder("art 07");
var bdItem = app.project.importFile(new ImportOptions(new File(args.art + "/backdrop.png")));
var dvItem = app.project.importFile(new ImportOptions(new File(args.art + "/diver.png")));
bdItem.parentFolder = folder;
dvItem.parentFolder = folder;

var comp = P.freshComp("07 puppet pin limb motion", W, H, FPS, DUR, [0.008, 0.035, 0.047]);

var bd = comp.layers.add(bdItem);
bd.name = "backdrop";
P.tf(bd, "ADBE Position").setValue([W / 2, H / 2]);

// title: heavy geometric sans, one word, ~58% of comp width, cap height ~13% of height
var title = P.text(comp, "SEA", { size: 330, color: [1, 1, 1], pos: [W / 2, 595], name: "title", font: "Montserrat-ExtraBold" });

// diver: ~69% of comp width, left edge x 15%, top y 31%
var L = comp.layers.add(dvItem);
L.name = "diver";
var sc = 760 / dvItem.width * 100;
P.tf(L, "ADBE Scale").setValue([sc, sc]);
P.tf(L, "ADBE Position").setValue([162 + 380, 595 + dvItem.height * sc / 200]);

var pz = P.effect(L, "ADBE FreePin3");
pz.name = "Puppet";
function meshGroup() {
  return L.property("ADBE Effect Parade").property(1).property("ADBE FreePin3 ARAP Group").property("ADBE FreePin3 Mesh Group");
}
// the mesh does not exist until added (the Pin Tool does this on the first click): add its atom, then read it by index
meshGroup().addProperty("ADBE FreePin3 Mesh Atom");
function pinsGroup() {
  return meshGroup().property(1).property("ADBE FreePin3 PosPins");
}
var mesh = meshGroup().property(1);
mesh.property("ADBE FreePin3 Mesh Tri Density").setValue(10);
mesh.property("ADBE FreePin3 Mesh Expansion").setValue(3);

// seven pins in the diver's own pixels (1101 x 793): [x, y, dx, dy] (dx,dy = pose offset; 0,0 = anchor)
var spec = [
  [229, 129, 0, 0],       // 1 helmet (anchor)
  [41, 283, -30, -70],    // 2 reaching left hand (moved)
  [745, 312, 0, 0],       // 3 right hand (anchor)
  [852, 494, 20, -70],    // 4 far knee (moved)
  [997, 413, 55, -100],   // 5 far boot (moved)
  [664, 717, 25, -80],    // 6 near knee (moved)
  [896, 688, 60, -110]    // 7 near boot (moved)
];
var i, k, pin, pos, a, b, moved;
var pg = pinsGroup();
for (i = 0; i < spec.length; i++) {
  pg = pinsGroup();
  pg.addProperty("ADBE FreePin3 PosPin Atom");
}
for (i = 1; i <= spec.length; i++) {
  pin = pinsGroup().property(i);
  pos = pin.property("ADBE FreePin3 PosPin Position");
  a = [spec[i - 1][0], spec[i - 1][1]];
  moved = (spec[i - 1][2] !== 0 || spec[i - 1][3] !== 0);
  b = [a[0] + spec[i - 1][2], a[1] + spec[i - 1][3]];
  if (!moved) { pos.setValueAtTime(T0, a); continue; }
  if (args.reverse) { pos.setValueAtTime(T0, b); pos.setValueAtTime(T1, a); }
  else { pos.setValueAtTime(T0, a); pos.setValueAtTime(T1, b); }
  var ein = new KeyframeEase(0, 36.28);
  var eout = new KeyframeEase(0, 36.28);
  for (k = 1; k <= 2; k++) pos.setTemporalEaseAtKey(k, [ein], [eout]);
}
pz.name = "TECH Puppet";
return { comp: comp.name, id: comp.id, pins: pinsGroup().numProperties };
