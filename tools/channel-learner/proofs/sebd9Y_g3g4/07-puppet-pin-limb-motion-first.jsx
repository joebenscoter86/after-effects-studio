// Technique 07: Puppet pins on a cutout figure, two poses per moved pin, eased to a speed hump, optional time-reverse.
// VERIFY: Puppet effect match name "ADBE FreePin3" (display name "Puppet"); P.effect throws if missing.
// VERIFY: the effect's tree: "ADBE FreePin3 ARAP Group" > "ADBE FreePin3 Mesh Group" > "ADBE FreePin3 Mesh Atom" > "ADBE FreePin3 PosPins" (pins group).
// VERIFY: that PosPins accepts addProperty("ADBE FreePin3 PosPin Atom") from script (the recipe says pins are placed by hand; this is the SUBSTITUTE).
// VERIFY: the pin's Position property match name "ADBE FreePin3 PosPin Position" (found here by name "Position" instead).
// VERIFY: the new pin's initial position is (0,0) and must be set; and that setting it before keys is allowed.
// VERIFY: Puppet applies to a precomp layer (used because a shape layer may not take the Puppet effect's mesh).
// VERIFY: Mesh options Expansion 3 / Density 10 / Engine Advanced are not scripted (Advanced engine, Mesh Rotation Refinement 20 left as the effect's defaults); set them by hand if the effect shows them.
// SUBSTITUTE: Puppet Pin Tool clicks -> pins added as properties. Time-Reverse Keyframes (Alt+R) -> key times flipped in script when args.reverse is true.
// SUBSTITUTE: the Graph Editor handle drag -> setTemporalEaseAtKey with speed 0, influence 36.28 (the one value the recipe shows).
$.evalFile(args.prelude);

var W = 1080, H = 1920, FPS = 24, DUR = 5;
var T0 = 0.5, T1 = 2.0; // ASSUMED: keys 1.5 s apart (45 frames at the tutorial's rate, as read at f027738)
var comp = null;

// ---- figure precomp: a white-suited stand-in, drawn upright in a 700 x 900 comp
var fig = P.freshComp("07 figure", 700, 900, FPS, DUR, [0, 0, 0]);
fig.bgColor = [0, 0, 0];
function limb(name, verts, wdt) {
  var sh = P.shape(fig, name);
  P.path(sh, verts, null, null, false);
  var s = P.stroke(sh, [0.93, 0.95, 1, 1], wdt, 2);
  return sh;
}
// legs, arms (round-capped strokes), torso, head
limb("leg L", [[300, 520], [270, 680], [260, 820]], 70);
limb("leg R", [[400, 520], [440, 680], [450, 820]], 70);
limb("arm L", [[270, 330], [190, 420], [150, 520]], 56);
limb("arm R", [[430, 330], [510, 410], [560, 500]], 56);
limb("torso", [[350, 300], [350, 540]], 190);
var hd = P.shape(fig, "head");
P.ellipse(hd, [150, 150]);
P.stroke(hd, [0.93, 0.95, 1, 1], 6, 2);
hd.layer.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
hd.layer.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue([0.93, 0.95, 1, 1]);
P.tf(hd.layer, "ADBE Position").setValue([350, 190]);

// ---- main comp
comp = P.freshComp("07 puppet pin limb motion", W, H, FPS, DUR, [0.01, 0.015, 0.04]);

// stars
var i;
for (i = 0; i < 24; i++) {
  var st = P.shape(comp, "star " + i);
  P.ellipse(st, [5, 5]);
  var f = st.layer.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group");
  f.addProperty("ADBE Vector Graphic - Fill");
  f.property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue([1, 1, 1, 1]);
  P.tf(st.layer, "ADBE Position").setValue([(i * 397) % W, (i * 241) % 1300]);
}
// planet curve at the bottom (fills about the bottom 22%)
var pl = P.shape(comp, "planet");
P.ellipse(pl, [2600, 2600]);
var pc = P.contents(pl);
pc.addProperty("ADBE Vector Graphic - Fill");
pc.property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue([0.12, 0.2, 0.35, 1]);
P.tf(pl.layer, "ADBE Position").setValue([W / 2, H * 0.78 + 1300]);
// big title behind the figure
P.text(comp, "VOID", { size: 330, color: [1, 1, 1], pos: [W / 2, 600], name: "title" });

// figure layer
var L = comp.layers.add(fig);
L.name = "astronaut";
P.tf(L, "ADBE Position").setValue([W / 2, 900]);
P.tf(L, "ADBE Scale").setValue([120, 120]);

var pz = P.effect(L, "ADBE FreePin3");
pz.name = "Puppet";
// walk to the pin group
var pins = L.property("ADBE Effect Parade").property(pz.propertyIndex)
  .property("ADBE FreePin3 ARAP Group").property("ADBE FreePin3 Mesh Group").property(1)
  .property("ADBE FreePin3 Mesh Atom").property("ADBE FreePin3 PosPins");

// seven pins: [x, y, dx, dy] in the figure's own pixels; dx,dy = pose offset (0,0 = anchor)
var spec = [
  [350, 190, 0, 0],      // 1 head (anchor)
  [560, 500, 40, -70],   // 2 hand (moved)
  [270, 680, 0, 0],      // 3 knee L (anchor)
  [260, 820, 70, -120],  // 4 foot L (moved)
  [440, 680, 0, 0],      // 5 knee R (anchor)
  [450, 820, 80, -150],  // 6 foot R (moved)
  [150, 520, 0, -60]     // 7 other hand (moved)
];
for (i = 0; i < spec.length; i++) {
  pins.addProperty("ADBE FreePin3 PosPin Atom");
}
var k, pin, pos, a, b, moved, t0, t1;
for (i = 1; i <= spec.length; i++) {
  pin = L.property("ADBE Effect Parade").property(pz.propertyIndex)
    .property("ADBE FreePin3 ARAP Group").property("ADBE FreePin3 Mesh Group").property(1)
    .property("ADBE FreePin3 Mesh Atom").property("ADBE FreePin3 PosPins").property(i);
  pos = pin.property("Position");
  a = [spec[i - 1][0], spec[i - 1][1]];
  moved = (spec[i - 1][2] !== 0 || spec[i - 1][3] !== 0);
  b = [a[0] + spec[i - 1][2], a[1] + spec[i - 1][3]];
  // reversing = swapping which pose sits at which time
  t0 = T0; t1 = T1;
  if (args.reverse) { pos.setValueAtTime(t0, b); if (moved) pos.setValueAtTime(t1, a); }
  else { pos.setValueAtTime(t0, a); if (moved) pos.setValueAtTime(t1, b); }
  if (!moved) { pos.setValueAtTime(t0, a); }
  if (moved) {
    var ein = new KeyframeEase(0, 36.28);
    var eout = new KeyframeEase(0, 36.28);
    for (k = 1; k <= 2; k++) pos.setTemporalEaseAtKey(k, [ein], [eout]);
  }
}
// TECH marker: the pose animation lives in the effect; name it so the runner can disable it for a "before" frame.
pz.name = "TECH Puppet";
return { comp: comp.name, id: comp.id, pins: spec.length };
