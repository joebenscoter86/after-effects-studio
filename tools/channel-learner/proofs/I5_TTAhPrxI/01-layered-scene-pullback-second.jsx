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
  h.property("Master Lightness").setValue(-30);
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
var wordA = P.text(C, "DEEP", { size: 200, font: "Arial-Black", color: [1, 1, 1], pos: [540, 600], name: "HEADLINE 1" });
var wordB = P.text(C, "VIEW", { size: 200, font: "Arial-Black", color: [1, 1, 1], pos: [540, 820], name: "HEADLINE 2" });
var ws = [wordA, wordB], w;
for (w = 0; w < 2; w++) {
  var r = ws[w].sourceRectAtTime(0, false);
  var s = 572 / r.width * 100;
  P.tf(ws[w], "ADBE Scale").setValue([s, s, 100]);
}

// crest (53% of the image) lands at 50% of comp height: image top at 960 - 0.53*H, centre = top + H/2
var HH = 1344 * 1.55;
var hills = place(C, items["hills"], "HILLS", [376, 672], [540, 960 - 0.53 * HH + HH / 2], 155);

// icon row: 8 white simple shapes, 23-80% of width at 67% of height
var icons = P.shape(C, "ICON ROW");
var gi, c0 = P.contents(icons);
for (gi = 0; gi < 8; gi++) {
  var cx = 248 + gi * ((864 - 248) / 7);
  var rc = P.contents(icons).addProperty("ADBE Vector Shape - Rect");
  var ri = rc.propertyIndex;
  P.contents(icons).property(ri).property("ADBE Vector Rect Size").setValue([46, 46]);
  P.contents(icons).property(ri).property("ADBE Vector Rect Position").setValue([cx, 1286]);
  P.contents(icons).property(ri).property("ADBE Vector Rect Roundness").setValue(gi % 2 ? 23 : 10);
}
fillOf(icons, [1, 1, 1]);
flat(icons.layer);

// hero: figure x 106-612 of 752 (width 506) -> 42% of comp width = 454 px => scale 90%
var hs = 0.9;
var hero = place(C, items["hero"], "HERO", [376, 672], [529 + (376 - 359) * hs, 518 - 24 * hs + 672 * hs], 90);

var fl = place(C, items["foliage-left"], "FOLIAGE L", [0, 0], [0, 0], 55);
blur(fl, 60);
var fr = place(C, items["foliage-right"], "FOLIAGE R", [1023, 0], [1080, 0], 55);
blur(fr, 60);

// pull-back null at the hero
var nul = C.layers.addNull();
nul.name = "pull-back null";
P.tf(nul, "ADBE Anchor Point").setValue([540, 900]);
P.tf(nul, "ADBE Position").setValue([540, 900]);
var n;
for (n = 1; n <= C.numLayers; n++) {
  if (C.layer(n) !== nul) C.layer(n).parent = nul;
}
// recording seconds minus 21.6: hold to 0.6, pull hard to 1.6, creep to 2.2. Figure width 37/37/26/20/18 % -> scale 205/205/144/111/100
var sc = P.tf(nul, "ADBE Scale");
sc.setValueAtTime(0, [205, 205, 205]);
sc.setValueAtTime(0.6, [205, 205, 205]);
sc.setValueAtTime(1.2, [144, 144, 144]);
sc.setValueAtTime(1.6, [111, 111, 111]);
sc.setValueAtTime(2.2, [100, 100, 100]);
sc.setValueAtTime(4.4, [100, 100, 100]);
var ez = new KeyframeEase(0, 40);
var lin = new KeyframeEase(0, 0.1);
sc.setTemporalEaseAtKey(2, [ez, ez, ez], [ez, ez, ez]);
sc.setTemporalEaseAtKey(5, [ez, ez, ez], [ez, ez, ez]);
nul.enabled = false;

// layer order front to back: foliage R, L, hero, icons, hills, headline, sky, null
fr.moveToBeginning();
fl.moveAfter(fr);
hero.moveAfter(fl);
icons.layer.moveAfter(hero);
hills.moveAfter(icons.layer);
wordB.moveAfter(hills);
wordA.moveAfter(wordB);
sky.moveAfter(wordA);
nul.moveToEnd();

var out = [];
for (n = 1; n <= C.numLayers; n++) out.push(n + ":" + C.layer(n).name);
return { comp: C.name, layers: out, font: wordA.property("ADBE Text Properties").property("ADBE Text Document").value.font };
