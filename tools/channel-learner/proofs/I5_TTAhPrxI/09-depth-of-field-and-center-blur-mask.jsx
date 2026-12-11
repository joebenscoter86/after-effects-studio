// Technique 09: camera depth of field (tried, then off) plus a feathered Fast Box Blur band that keeps the headline band readable, then Motion Blur on 3D layers.
// Built on the brief's art (backdrop, meadow, statue, two branches); headline and icons drawn here.
// args: prelude (path), art (folder with the five PNGs), font (optional), before (optional: blur band off), dof (optional: camera Depth of Field on = the "tried" state)
// Changes from the blind script (-first): art replaces the stand-in scene; headline is two layers sized from the brief (4 % and 8 % of height); 11 line icons;
// 29.97 fps, 3 s comp with an 82-frame pull-back (recipe); end camera at -ZOOM, start from the recipe's played frames; Drop Shadow on icons.
$.evalFile(args.prelude);

var W = 1080, H = 1920, CX = 540, CY = 960;
var K = W / 1920;
var ZOOM = 1866.7 * K;            // 1050
var APERTURE = 223.7 * K;         // 125.8
var FOCUS = 1875.3 * K;           // 1054.8
var RADIUS = 5.5 * K;             // 3.1
var FEATHER = 214.1 * K;          // 120.4
var FPS = 29.97, DUR = 3, MOVE = 82 / FPS;

var c = P.freshComp("09 depth of field and center blur mask", W, H, FPS, DUR, [0.05, 0.07, 0.08]);

var i, j, it, artFolder = null;
for (i = 1; i <= app.project.numItems; i++) {
  if (app.project.item(i) instanceof FolderItem && app.project.item(i).name === "art 09") artFolder = app.project.item(i);
}
if (!artFolder) artFolder = app.project.items.addFolder("art 09");
function importArt(name) {
  for (j = 1; j <= app.project.numItems; j++) {
    it = app.project.item(j);
    if (it instanceof FootageItem && it.parentFolder === artFolder && it.name === name) return it;
  }
  it = app.project.importFile(new ImportOptions(new File(args.art + "/" + name)));
  it.parentFolder = artFolder;
  return it;
}
// a layer at depth z looks (ZOOM+z)/ZOOM times its scale (camera at -ZOOM, the end state)
function f(z) { return (ZOOM + z) / ZOOM; }
function wpos(sx, sy, z) { return [CX + (sx - CX) * f(z), CY + (sy - CY) * f(z), z]; }
function put(l, sx, sy, z, pct) {
  l.threeDLayer = true;
  var s = pct * f(z);
  P.tf(l, "ADBE Position").setValue(wpos(sx, sy, z));
  P.tf(l, "ADBE Scale").setValue([s, s, s]);
}

// backdrop: far, covers with a margin
var bd = c.layers.add(importArt("backdrop.png")); bd.name = "backdrop";
put(bd, CX, CY, 1200, 104);

// meadow: lower half, top edge about 45 % down, feathered top so no hard line at the horizon
var md = c.layers.add(importArt("meadow.png")); md.name = "meadow";
put(md, CX, 860 + 960, 200, 100);
var mm = md.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
var mmk = md.property("ADBE Mask Parade").property(mm.propertyIndex);
var ms = new Shape();
ms.vertices = [[-100, 80], [1180, 80], [1180, 2020], [-100, 2020]];
ms.closed = true;
mmk.property("ADBE Mask Shape").setValue(ms);
mmk.property("ADBE Mask Feather").setValue([160, 160]);

// headline: two lines, white, behind the statue (z +300). Line 1 cap 4 % of height, line 2 cap 8 %.
var fnt = args.font || "Arial-Black";
var h1 = P.text(c, "INSIDE THE", { size: 107, name: "headline 1", font: fnt, color: [1, 1, 1] });
put(h1, CX, 326, 300, 100);
var h2 = P.text(c, "STUDIO", { size: 214, name: "headline 2", font: fnt, color: [1, 1, 1] });
put(h2, CX, 490, 300, 100);

// TECH: feathered blur band, adjustment layer just above the meadow and headline, below the statue and icons
var blur = P.solid(c, "TECH blur band", [1, 1, 1], W, H);
blur.adjustmentLayer = true;
var fx = P.effect(blur, "Fast Box Blur");
fx.property("Blur Radius").setValue(RADIUS);
fx.property("Iterations").setValue(3);
fx.property("Blur Dimensions").setValue(1);
fx.property("Repeat Edge Pixels").setValue(1);
var mp = blur.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
var mk = blur.property("ADBE Mask Parade").property(mp.propertyIndex);
var shp = new Shape();
shp.vertices = [[90, 230], [990, 230], [990, 1480], [90, 1480]];
shp.closed = true;
mk.property("ADBE Mask Shape").setValue(shp);
mk.property("ADBE Mask Feather").setValue([FEATHER, FEATHER]);
mk.maskMode = MaskMode.ADD; // VERIFY resolved: "ADBE Mask Mode" is not a property here; the MaskPropertyGroup's maskMode attribute is
if (args.before) blur.enabled = false;

// statue: head top at 27 % down (y 518), centred on x 49 %, plinth off the bottom, z 0
var st = c.layers.add(importArt("statue.png")); st.name = "statue";
P.tf(st, "ADBE Anchor Point").setValue([635.5, 35, 0]);
put(st, 529, 518, 0, 57);

// icon row: 11 white line icons, centred 68 % down, in front of the statue
var icons = [];
function iconShape(n, k) {
  var sh = P.shape(c, "icon " + n);
  var h = 31, t = k % 5;
  if (t === 0) { P.ellipse(sh, [2 * h, 2 * h]); }
  else if (t === 1) {
    var r = P.contents(sh).addProperty("ADBE Vector Shape - Rect");
    r.property("ADBE Vector Rect Size").setValue([2 * h, 2 * h]);
    r.property("ADBE Vector Rect Roundness").setValue(10);
  }
  else if (t === 2) { P.path(sh, [[0, -h], [h, h * 0.8], [-h, h * 0.8]], null, null, true); }
  else if (t === 3) { P.path(sh, [[-h, 0], [h, 0]], null, null, false); P.path(sh, [[0, -h], [0, h]], null, null, false); }
  else { P.path(sh, [[0, -h], [h, 0], [0, h], [-h, 0]], null, null, true); }
  P.stroke(sh, [1, 1, 1], 5, 2);
  var l = sh.layer;
  var ds = P.effect(l, "ADBE Drop Shadow");
  ds.property("Shadow Color").setValue([0.05, 0.1, 0.1, 1]);
  ds.property("Opacity").setValue(150);
  ds.property("Direction").setValue(110);
  ds.property("Distance").setValue(4);
  ds.property("Softness").setValue(8);
  return l;
}
for (i = 0; i < 11; i++) {
  var il = iconShape(i + 1, i);
  put(il, 540 + (i - 5) * 80, 1306, -150, 100);
  icons.push(il);
}

// branches: corner-anchored, nearest, about 105 % of the comp width
var bl = c.layers.add(importArt("branch-left.png")); bl.name = "branch L";
P.tf(bl, "ADBE Anchor Point").setValue([0, 0, 0]);
put(bl, 0, 0, -400, args.branchPct || 55);
var br = c.layers.add(importArt("branch-right.png")); br.name = "branch R";
P.tf(br, "ADBE Anchor Point").setValue([1024, 0, 0]);
put(br, W, 0, -400, args.branchPct || 55);

// Layer blur on the far/near layers (lead notes: DoF stays off; branches and grass get their softness from their own Fast Box Blur). args.noblur skips it (baseline).
function layerBlur(l, r, edge) {
  if (args.noblur) return;
  var e = P.effect(l, "Fast Box Blur");
  e.property("Blur Radius").setValue(r);
  e.property("Iterations").setValue(3);
  e.property("Blur Dimensions").setValue(1);
  e.property("Repeat Edge Pixels").setValue(edge ? 1 : 0);
}
layerBlur(bl, args.branchBlur || 6, false);
layerBlur(br, args.branchBlur || 6, false);
layerBlur(md, args.meadowBlur || 3, true);
layerBlur(bd, args.backdropBlur || 2, true);

// order top to bottom: branch R, branch L, icons (11..1), statue, blur band, headline 2, headline 1, meadow, backdrop
bd.moveToEnd();
md.moveBefore(bd);
h1.moveBefore(md);
h2.moveBefore(h1);
blur.moveBefore(h2);
st.moveBefore(blur);
for (i = 0; i < icons.length; i++) icons[i].moveBefore(st);
bl.moveToBeginning();
br.moveToBeginning();

// camera: pull-back from the recipe's played frames (statue about twice as large at the start), fast start, slow settle
var cam = c.layers.addCamera("camera", [CX, CY]);
var co = cam.property("ADBE Camera Options Group");
co.property("ADBE Camera Zoom").setValue(ZOOM);
var pos = P.tf(cam, "ADBE Position");
pos.setValueAtTime(0, [CX, CY, -ZOOM * 0.486]);
pos.setValueAtTime(0.7, [CX, CY, -ZOOM * 0.79]);
pos.setValueAtTime(MOVE, [CX, CY, -ZOOM]);
pos.setTemporalEaseAtKey(1, [new KeyframeEase(0, 25)], [new KeyframeEase(600, 25)]);
pos.setTemporalEaseAtKey(2, [new KeyframeEase(300, 40)], [new KeyframeEase(300, 40)]);
pos.setTemporalEaseAtKey(3, [new KeyframeEase(0, 70)], [new KeyframeEase(0, 70)]);
// Depth of Field: the recipe turns it on, finds the headline unreadable, then turns it off (step 3). Final state off; args.dof shows the tried state.
co.property("ADBE Camera Depth of Field").setValue(args.dof ? 1 : 0);
co.property("ADBE Camera Focus Distance").setValue(FOCUS);
co.property("ADBE Camera Aperture").setValue(APERTURE);
co.property("ADBE Camera Blur Level").setValue(100);

// Step 7: Motion Blur switch on every 3D layer (and the comp's button).
c.motionBlur = true;
c.shutterAngle = 270; // ASSUMED: the shutter angle is unknown
for (i = 1; i <= c.numLayers; i++) {
  if (c.layer(i).threeDLayer) c.layer(i).motionBlur = true;
}
var names = [];
for (i = 1; i <= c.numLayers; i++) names.push(c.layer(i).name);
return { comp: c.name, id: c.id, layers: names, font: h2.property("ADBE Text Properties").property("ADBE Text Document").value.font };
