// Technique 01 (art build): layered scene with one hero, supporting pieces, and the pull-back (hold, hard pull, creep).
// Needs args.prelude and args.art (the folder holding sky.png, hills.png, hero.png, foliage-left.png, foliage-right.png).
$.evalFile(args.prelude);

function fillOf(sh, color) {
  var c = P.contents(sh);
  var f = c.addProperty("ADBE Vector Graphic - Fill");
  var idx = f.propertyIndex;
  P.contents(sh).property(idx).property("ADBE Vector Fill Color").setValue(color);
}
function flat(layer) {
  P.tf(layer, "ADBE Position").setValue([0, 0]);
  P.tf(layer, "ADBE Anchor Point").setValue([0, 0]);
}
function importArt(folder, name) {
  var f = new File(args.art + "/" + name);
  if (!f.exists) throw new Error("missing art " + f.fsName);
  var io = new ImportOptions(f);
  var it = app.project.importFile(io);
  it.parentFolder = folder;
  return it;
}
function place(comp, item, name, anchor, pos, scale) {
  var l = comp.layers.add(item);
  l.name = name;
  P.tf(l, "ADBE Anchor Point").setValue(anchor);
  P.tf(l, "ADBE Position").setValue(pos);
  P.tf(l, "ADBE Scale").setValue([scale, scale, 100]);
  return l;
}
function blur(layer, amount) {
  var e = P.effect(layer, "ADBE Gaussian Blur 2");
  e.property("Blurriness").setValue(amount);
  try { e.property("Repeat Edge Pixels").setValue(1); } catch (err) {}
  // darken slightly (brief): Hue/Saturation master lightness
  var h = P.effect(layer, "ADBE HUE SATURATION");
  h.property("Master Lightness").setValue(-45);
  return e;
}

// project folder for the art (reuse on re-run)
var folder = null, i;
for (i = 1; i <= app.project.numItems; i++) {
  var it0 = app.project.item(i);
  if (it0 instanceof FolderItem && it0.name === "art 01") folder = it0;
}
if (!folder) folder = app.project.items.addFolder("art 01");
var items = {};
var names = ["sky", "hills", "hero", "foliage-left", "foliage-right"];
for (i = 0; i < names.length; i++) {
  var found = null, k;
  for (k = 1; k <= app.project.numItems; k++) {
    var q = app.project.item(k);
    if (q.name === names[i] + ".png" && q.parentFolder === folder) found = q;
  }
  items[names[i]] = found || importArt(folder, names[i] + ".png");
}

var C = P.freshComp("01 layered scene", 1080, 1920, 29.97002997002997, 4.5, [0.04, 0.2, 0.5]);
C.parentFolder = app.project.rootFolder;

// back to front
var sky = place(C, items["sky"], "SKY", [376, 672], [540, 960], 143.6);

// headline: two stacked words, each sized to span ~53% of the width (23-76%), 25-49% of the height
var wordA = P.text(C, "MOTION", { size: 200, font: "Arial-Black", color: [1, 1, 1], pos: [540, 330], name: "HEADLINE 1" });
var wordB = P.text(C, "DESIGN", { size: 200, font: "Arial-Black", color: [1, 1, 1], pos: [540, 500], name: "HEADLINE 2" });
var ws = [wordA, wordB], w;
for (w = 0; w < 2; w++) {
  var r = ws[w].sourceRectAtTime(0, false);
  var s = 864 / r.width * 100;
  P.tf(ws[w], "ADBE Scale").setValue([s, s, 100]);
}

// crest (53% of the image) lands at 50% of comp height: image top at 960 - 0.53*H, centre = top + H/2
var HH = 1344 * 1.55;
var hills = place(C, items["hills"], "HILLS", [376, 672], [540, 960 - 0.53 * HH + HH / 2], 155);

// icon row: 8 white simple shapes, 23-80% of width at 67% of height
var icons = P.shape(C, "ICON ROW");
var gi, c0 = P.contents(icons);
for (gi = 0; gi < 12; gi++) {
  // two groups of six either side of the hero's legs (legs span x 355-717 at this height); inner icons tuck slightly behind the legs
  var cx = gi < 6 ? 60 + gi * 56 : 740 + (gi - 6) * 56;
  var rc = P.contents(icons).addProperty("ADBE Vector Shape - Rect");
  var ri = rc.propertyIndex;
  P.contents(icons).property(ri).property("ADBE Vector Rect Size").setValue([40, 52]);
  P.contents(icons).property(ri).property("ADBE Vector Rect Position").setValue([cx, 1600]);
  P.contents(icons).property(ri).property("ADBE Vector Rect Roundness").setValue(gi % 2 ? 20 : 8);
}
fillOf(icons, [1, 1, 1]);
flat(icons.layer);

// hero: figure x 106-612 of 752 (width 506) -> 42% of comp width = 454 px => scale 90%
var hs = 1.25;  // rebuild: hero runs off the bottom edge, top stays ~27% down
var hero = place(C, items["hero"], "HERO", [376, 672], [529 + (376 - 359) * hs, 518 - 24 * hs + 672 * hs], hs * 100);

var fl = place(C, items["foliage-left"], "FOLIAGE L", [0, 0], [-100, -120], 66);
P.tf(fl, "ADBE Rotate Z").setValue(24);  // swing the branch down along the left edge
blur(fl, 50);
var fr = place(C, items["foliage-right"], "FOLIAGE R", [1023, 0], [1400, 20], 75);
blur(fr, 50);

// PARALLAX pull-back (rebuild): no shared parent. Each layer gets its own scale keys about its own fixed screen point Q.
// Recipe rates (end/start): hero 0.50, headline 0.82, icon row ~0.82, hills crest moves ~3% of height, sky none.
// Timing (recording s minus 21.6): hold to 0.6, hard pull to 1.6, creep to 2.2. u = share of the move done (from the old 205/205/144/111/100 figure widths).
var T = [0, 0.6, 1.2, 1.6, 2.2];
var U = [0, 0, 0.581, 0.905, 1];
function ease(prop, n) {
  var ez = new KeyframeEase(0, 40), arr = [], j;
  for (j = 0; j < n; j++) arr.push(ez);
  prop.setTemporalEaseAtKey(2, arr, arr);
  prop.setTemporalEaseAtKey(5, arr, arr);
}
function para(layer, Q, r) {
  var sp = P.tf(layer, "ADBE Scale"), pp = P.tf(layer, "ADBE Position");
  var s0 = sp.value, p0 = pp.value, t, k;
  for (t = 0; t < 5; t++) {
    k = 1 + (r - 1) * (1 - U[t]);
    sp.setValueAtTime(T[t], [s0[0] * k, s0[1] * k, s0[2]]);
    pp.setValueAtTime(T[t], [Q[0] + (p0[0] - Q[0]) * k, Q[1] + (p0[1] - Q[1]) * k]);
  }
  ease(sp, 3); ease(pp, 1);
}
para(hero, [540, 900], 2.0);                 // hero 0.50
para(wordA, [540, 700], 1 / 0.82);           // headline 0.82
para(wordB, [540, 700], 1 / 0.82);
para(icons.layer, [540, 700], 1 / 0.82);     // icon row rises from the bottom, 0.82
para(hills, [540, 700], 1.15);               // crest ~ +3% of height at the start, ends at 50%
// foliage grows in from outside the corners: own keys (off at 0.6, a sliver at 1.4, full at 2.2)
function foliageIn(layer, dx) {
  var pp = P.tf(layer, "ADBE Position"), sp = P.tf(layer, "ADBE Scale");
  var p0 = pp.value, s0 = sp.value;
  var ks = [[0, 1.0, 1.0], [0.6, 1.0, 1.0], [1.4, 0.8, 0.8], [2.2, 0, 0]];
  var q;
  for (q = 0; q < ks.length; q++) {
    var f = ks[q][1] > 0.99 ? 1 : (ks[q][1] > 0 ? 0.78 : 0);
    var ox = dx * (q < 2 ? 1.0 : (q == 2 ? 0.78 : 0)), oy = -560 * (q < 2 ? 1.0 : (q == 2 ? 0.68 : 0));
    pp.setValueAtTime(ks[q][0], [p0[0] + ox, p0[1] + oy]);
    var m = q < 2 ? 0.6 : (q == 2 ? 0.82 : 1);
    sp.setValueAtTime(ks[q][0], [s0[0] * m, s0[1] * m, s0[2]]);
  }
}
foliageIn(fl, -600);
foliageIn(fr, 600);

// layer order front to back: foliage R, L, hero, icons, hills, headline, sky, null
fr.moveToBeginning();
fl.moveAfter(fr);
hero.moveAfter(fl);
icons.layer.moveAfter(hero);
hills.moveAfter(icons.layer);
wordB.moveAfter(hills);
wordA.moveAfter(wordB);
sky.moveAfter(wordA);

var out = [];
for (n = 1; n <= C.numLayers; n++) out.push(n + ":" + C.layer(n).name);
return { comp: C.name, layers: out, font: wordA.property("ADBE Text Properties").property("ADBE Text Document").value.font };
