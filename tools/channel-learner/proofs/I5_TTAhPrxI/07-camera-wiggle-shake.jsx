// VERIFY resolved: camera Point of Interest match name is ADBE Anchor Point (ADBE Point of Interest returns null).
// Technique 07: handheld shake = wiggle(1,AMP) on the Point of Interest of a two-node camera parented to a null.
// Built on the brief's art (backdrop, statue, two branches) with a two-line title behind the statue.
// args: prelude (path), art (folder with backdrop.png, statue.png, branch-left.png, branch-right.png), font (optional), before (optional: wiggle off)
// Changes from the blind script (-first): art replaces shape stand-ins; two-line title per brief; depths from the brief (backdrop +1200, title +300, statue 0, branches -400);
// the gradient-ramp sky and shape blobs are gone. Zoom/amplitude scaling kept (Zoom 1866.7 x 0.5625, amp 8 x 0.5625).
$.evalFile(args.prelude);

var W = 1080, H = 1920, CX = 540, CY = 960;
var K = W / 1920;
var ZOOM = 1866.7 * K;       // 1050
var AMP = 8 * K;             // 4.5
var c = P.freshComp("07 camera wiggle shake", W, H, 24, 5, [0.05, 0.06, 0.1]);

var artFolder = null, i;
for (i = 1; i <= app.project.numItems; i++) {
  if (app.project.item(i) instanceof FolderItem && app.project.item(i).name === "art 07") artFolder = app.project.item(i);
}
if (!artFolder) artFolder = app.project.items.addFolder("art 07");
function importArt(name) {
  var j, it;
  for (j = 1; j <= app.project.numItems; j++) {
    it = app.project.item(j);
    if (it instanceof FootageItem && it.parentFolder === artFolder && it.name === name) return it;
  }
  it = app.project.importFile(new ImportOptions(new File(args.art + "/" + name)));
  it.parentFolder = artFolder;
  return it;
}
// screen-space helpers: a layer at depth z looks (ZOOM+z)/ZOOM times its scale
function f(z) { return (ZOOM + z) / ZOOM; }
function wpos(sx, sy, z) { return [CX + (sx - CX) * f(z), CY + (sy - CY) * f(z), z]; }
function put(l, sx, sy, z, screenScalePct) {
  l.threeDLayer = true;
  var s = screenScalePct * f(z);
  P.tf(l, "ADBE Position").setValue(wpos(sx, sy, z));
  P.tf(l, "ADBE Scale").setValue([s, s, s]);
}

// backdrop: far, fills the frame with 4 % margin for the shake
var bd = c.layers.add(importArt("backdrop.png")); bd.name = "backdrop";
put(bd, CX, CY, 1200, 104);

// title: two lines, white, z +300, lines ~12 % of height, block y 22-44 %
var fnt = args.font || "Arial-Black";
var t = P.text(c, "COMP\rROOM", { size: 200, name: "title", font: fnt, color: [1, 1, 1], pos: [0, 0] });
var td = t.property("ADBE Text Properties").property("ADBE Text Document");
var d = td.value; d.leading = 215; td.setValue(d);
var r = t.sourceRectAtTime(0, false);
P.tf(t, "ADBE Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2]);
put(t, 480, 612, 300, 100);

// statue: figure ~62 % of height, base at 93 %, anchor bottom-centre of the art
var st = c.layers.add(importArt("statue.png")); st.name = "statue";
P.tf(st, "ADBE Anchor Point").setValue([298.5, 1016, 0]);
put(st, CX, 1786, 0, 117);

// branches: near, corner-anchored at the frame corners, 105 % on screen
var bl = c.layers.add(importArt("branch-left.png")); bl.name = "branch left";
P.tf(bl, "ADBE Anchor Point").setValue([0, 0, 0]);
put(bl, 0, 0, -400, 105);
var br = c.layers.add(importArt("branch-right.png")); br.name = "branch right";
P.tf(br, "ADBE Anchor Point").setValue([688, 0, 0]);
put(br, W, 0, -400, 105);

// order top to bottom: branch right, branch left, statue, title, backdrop (camera added on top below)
bd.moveToEnd();
t.moveBefore(bd);
st.moveBefore(t);
bl.moveBefore(st);
br.moveBefore(bl);

// control null, then the two-node camera parented to it
var n = c.layers.addNull();
n.name = "cam control";
n.threeDLayer = true;
P.tf(n, "ADBE Position").setValue([CX, CY, 0]);
var cam = c.layers.addCamera("TECH camera", [CX, CY]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
cam.parent = n;
P.tf(cam, "ADBE Position").setValue([0, 0, -ZOOM]);
P.tf(cam, "ADBE Anchor Point").setValue([0, 0, 0]);
// the one technique step: expression on Point of Interest
var poi = P.tf(cam, "ADBE Anchor Point");
poi.expression = "wiggle(1," + AMP + ")";
if (args.before) poi.expressionEnabled = false;
cam.moveToBeginning();

return { comp: c.name, id: c.id, layers: c.numLayers, font: t.property("ADBE Text Properties").property("ADBE Text Document").value.font, poiExpr: poi.expression };
