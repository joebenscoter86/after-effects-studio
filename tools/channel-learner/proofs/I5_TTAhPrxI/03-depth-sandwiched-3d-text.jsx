// Technique 03 (art build): a 3D title slotted between the hills layer (above it) and the sky layer (below it),
// so the subject covers the middle letters and the hill crest cuts the foot of the big word.
// Stack, top to bottom: camera, subject, hills, title, sky. Needs args.prelude and args.art (folder with sky.png, hills.png, subject.png).
// Optional args: font (postscript name), hillShift, textY (screen y of the block middle), subjY, bigWidth (share of width).
// Lengths of recipe 02/03 scaled by 1080/1920 (zoom 1867 -> 1050, Z 2555.5 -> 1437, 5111 -> 2875, text 3683.6 -> 2072).
$.evalFile(args.prelude);
var W = 1080, H = 1920, k = W / 1920;
var ZOOM = 1867 * k;
var ZSUBJ = 0, ZHILL = 2555.5 * k, ZTEXT = 3683.6 * k, ZSKY = 5111 * k;
function sizeKeep(z) { return (z + ZOOM) / ZOOM * 100; }
function persp(z) { return ZOOM / (z + ZOOM); }
var hillShift = args.hillShift === undefined ? 14 : args.hillShift;   // screen px the hills are dragged down (recipe: Y +291.4 of 1080)
var textY = args.textY === undefined ? 607 : args.textY;
var subjY = args.subjY === undefined ? 0 : args.subjY;
var hillRot = args.hillRot === undefined ? -7 : args.hillRot;       // degrees; art layout fix: the art crest falls 7 deg, the recipe's 0.5 deg
var subjScale = args.subjScale === undefined ? 122 : args.subjScale;
var bigShare = args.bigWidth === undefined ? 0.875 : args.bigWidth;

function importArt(folder, name) {
  var i, q;
  for (i = 1; i <= app.project.numItems; i++) {
    q = app.project.item(i);
    if (q.name === name && q.parentFolder === folder) return q;
  }
  var f = new File(args.art + "/" + name);
  if (!f.exists) throw new Error("missing art " + f.fsName);
  var it = app.project.importFile(new ImportOptions(f));
  it.parentFolder = folder;
  return it;
}
var folder = null, i;
for (i = 1; i <= app.project.numItems; i++) {
  var it0 = app.project.item(i);
  if (it0 instanceof FolderItem && it0.name === "art 03") folder = it0;
}
if (!folder) folder = app.project.items.addFolder("art 03");
var aSky = importArt(folder, "sky.png"), aHill = importArt(folder, "hills.png"), aSub = importArt(folder, "subject.png");

var c = P.freshComp("03 depth sandwiched 3d text", W, H, 29.97002997002997, 4, [0, 0, 0]);
function place(item, name) { var l = c.layers.add(item); l.name = name; l.threeDLayer = true; return l; }

// bottom of the stack first (layers.add puts each new layer on top)
var sky = place(aSky, "sky");
P.tf(sky, "ADBE Anchor Point").setValue([540, 965, 0]);
P.tf(sky, "ADBE Position").setValue([540, 960, ZSKY]);
var ss = sizeKeep(ZSKY) * 1.02;
P.tf(sky, "ADBE Scale").setValue([ss, ss, ss]);

// ---- title: two lines, left aligned, white, no stroke, 3D
var t = c.layers.addText("MOTION\rDESIGN");
t.name = "title";
var prop = t.property("ADBE Text Properties").property("ADBE Text Document");
var d = prop.value;
d.resetCharStyle();
d.fontSize = 100;
d.font = args.font || "Inter-Black";
d.fillColor = [1, 1, 1];
d.applyFill = true;
d.applyStroke = false;
d.justification = ParagraphJustification.LEFT_JUSTIFY;
prop.setValue(d);
t.threeDLayer = true;
var fontUsed = prop.value.font;
// the layer's scale: recipe 386.4 % is 1.30 x the size-keeping 297 %; the same ratio here
var tsc = sizeKeep(ZTEXT) * (386.4 / 297.0);
var screenF = persp(ZTEXT) * tsc / 100;
var r0 = t.sourceRectAtTime(0, false);          // widest line is DESIGN at the first size
var big = 100 * (bigShare * W / screenF) / r0.width;
d = prop.value;
d.fontSize = big;
prop.setValue(d);
d = prop.value;
var small = d.characterRange(0, 6);
small.fontSize = big * 0.44;                    // recipe: small word 23 % wide against 52 %
prop.setValue(d);
var r = t.sourceRectAtTime(0, false);
P.tf(t, "ADBE Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2, 0]);
var ty = H / 2 + (textY - H / 2) / persp(ZTEXT);
P.tf(t, "ADBE Position").setValue([540, ty, ZTEXT]);
P.tf(t, "ADBE Scale").setValue([tsc, tsc, tsc]);

// ---- hills: dragged down by hillShift on screen
var hill = place(aHill, "hills");
// anchor on the crest's middle (39 % of the art's height, brief) so the tilt and the 1.18 over-scale (keeps the corners covered after the tilt) pivot on the crest
P.tf(hill, "ADBE Anchor Point").setValue([540, 753, 0]);
P.tf(hill, "ADBE Position").setValue([540, 960 + (753 + hillShift - 960) / persp(ZHILL), ZHILL]);
var hs = sizeKeep(ZHILL) * (args.hillOver || 1.3);
P.tf(hill, "ADBE Scale").setValue([hs, hs, hs]);
P.tf(hill, "ADBE Rotate Z").setValue(hillRot);

// ---- subject at Z 0, nearest
var sub = place(aSub, "subject");
P.tf(sub, "ADBE Anchor Point").setValue([540, 1920, 0]);   // bottom centre, so scaling keeps the legs off the bottom edge
P.tf(sub, "ADBE Position").setValue([540, 1920 + subjY, ZSUBJ]);
P.tf(sub, "ADBE Scale").setValue([subjScale, subjScale, subjScale]);

// ---- camera on top
var cam = c.layers.addCamera("Camera 1", [540, 960]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
P.tf(cam, "ADBE Position").setValue([540, 960, -ZOOM]);

return { comp: c.name, id: c.id, layers: c.numLayers, font: fontUsed, big: big, r0w: r0.width, rect: [r.left, r.top, r.width, r.height], ty: ty, tsc: tsc };
