// Technique 03: a 3D title slotted between the hill layer (above it) and the sky layer (below it),
// so the subject covers the middle letters and the hill crest cuts the foot of the big word.
// Stack, top to bottom: camera, subject, hill, title, sky.
//
// VERIFY: TextDocument.characterRange(start, end) exists and lets fontSize be set on one line (needs a recent AE; if it throws, the two sizes are the thing to fix)
// VERIFY: font postscript name "SFProDisplay-Black" (SF Pro Black); AE falls back silently when it is missing. Pass args.font to override (e.g. "Arial-Black")
// VERIFY: effect display name "Gradient Ramp" (match name ADBE Ramp) and its property display names "Start of Ramp", "End of Ramp", "Start Color", "End Color"
// VERIFY: comp.layers.addCamera(name, [x, y]) leaves the camera on top of the stack, and the camera's Zoom is settable with "ADBE Camera Options Group" / "ADBE Camera Zoom"
// VERIFY: a shape layer's Anchor Point [540,960] with vertices in 0..1080 x 0..1920 puts the shape on screen 1:1 at scale 100 % (before depth scaling)
// VERIFY: sourceRectAtTime on the two-size text gives a sensible block centre (anchor depends on it)
$.evalFile(args.prelude);

var W = 1080, H = 1920;
var ZOOM = 1050;          // recipe's ~1867 px (1920 wide) x 1080/1920
var ZSUBJ = 0, ZHILL = 2555.5, ZTEXT = 3683.6, ZSKY = 5111; // recipe 02 / 03 values kept
function sizeKeep(z) { return (z + ZOOM) / ZOOM * 100; }     // scale in % that makes a layer look 1:1 at depth z
function persp(z) { return ZOOM / (z + ZOOM); }              // screen factor at depth z

var c = P.freshComp("03 depth sandwiched 3d text", W, H, 24, 4, [0.5, 0.65, 0.85]);

// ---- sky (bottom of stack): pale blue gradient, Z 5111
var sky = P.solid(c, "sky", [0.6, 0.78, 0.95], W, H);
sky.threeDLayer = true;
var ramp = P.effect(sky, "ADBE Ramp");
ramp.property("Start of Ramp").setValue([540, 0]);
ramp.property("Start Color").setValue([0.45, 0.68, 0.92]);
ramp.property("End of Ramp").setValue([540, 1920]);
ramp.property("End Color").setValue([0.85, 0.93, 0.99]);
P.tf(sky, "ADBE Position").setValue([540, 960, ZSKY]);
var sks = sizeKeep(ZSKY) * 1.05; // a little over, so the edges never show
P.tf(sky, "ADBE Scale").setValue([sks, sks, sks]);

// ---- title: two lines, left aligned, white, no stroke
var t = c.layers.addText("MOTION\rDESIGN");
t.name = "title";
var prop = t.property("ADBE Text Properties").property("ADBE Text Document");
var d = prop.value;
d.resetCharStyle();
d.fontSize = 100; // ASSUMED: sizes not given. Big word sized so it is ~52 % of the width on screen at scale 386 %-equivalent
d.font = args.font || "SFProDisplay-Black";
d.fillColor = [1, 1, 1];
d.applyFill = true;
d.applyStroke = false;
d.justification = ParagraphJustification.LEFT_JUSTIFY;
prop.setValue(d);
d = prop.value;
var small = d.characterRange(0, 6); // "MOTION"
small.fontSize = 38; // ASSUMED: small word ~23 % of the width, big ~52 %
prop.setValue(d);
// anchor at the block's middle (recipe: anchor 476.7, 59.5; depends on its own text size)
var r = t.sourceRectAtTime(0, false);
t.threeDLayer = true;
P.tf(t, "ADBE Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2]);
// Position: X = half the comp width (recipe 960 of 1920), Z 3683.6.
// Y: put the block's middle on screen at y 899, inside the 16:9 band that frames the scene (ASSUMED, from the recipe's layout shares).
var ty = H / 2 + (899 - H / 2) / persp(ZTEXT);
P.tf(t, "ADBE Position").setValue([540, ty, ZTEXT]);
// Scale: recipe 386.4 % is 1.30 x the size-keeping 297 %; same ratio here.
var ts = sizeKeep(ZTEXT) * (386.4 / 297.0);
P.tf(t, "ADBE Scale").setValue([ts, ts, ts]);

// ---- hill layer: green ground with a crest, Z 2555.5, dragged lower (recipe: Y 540 -> 831.4, i.e. +291.4)
var hill = P.shape(c, "hill");
hill.layer.threeDLayer = true;
// crest drawn 85 px (291.4 x screen factor) above where it ends up: left 855 -> 869, right 972 -> 887 after the drag
var hp = P.path(hill, [[0, 869], [540, 868], [1080, 887], [1080, 2200], [0, 2200]],
  [[0, 0], [-180, -8], [-180, 6], [0, 0], [0, 0]],
  [[0, 0], [180, 8], [0, 0], [0, 0], [0, 0]], true);
var hf = P.contents(hill).addProperty("ADBE Vector Graphic - Fill");
P.contents(hill).property(hf.propertyIndex).property("ADBE Vector Fill Color").setValue([0.36, 0.6, 0.3, 1]);
P.tf(hill.layer, "ADBE Anchor Point").setValue([540, 960]);
P.tf(hill.layer, "ADBE Position").setValue([540, 960 + 291.4, ZHILL]);
var hs = sizeKeep(ZHILL);
P.tf(hill.layer, "ADBE Scale").setValue([hs, hs, hs]);

// ---- subject (top of the 3D stack): white hooded figure, Z 0, covers the middle letters
// ASSUMED: simple stand-in silhouette; apex at 26 % down the band, left edge ~1.6 % of the width right of the small word's end
var sub = P.shape(c, "subject");
sub.layer.threeDLayer = true;
P.path(sub, [[532, 814], [548, 840], [592, 905], [622, 1010], [700, 1300], [730, 2000], [340, 2000], [380, 1300], [450, 1010], [480, 905], [516, 840]],
  null, null, true);
var sf = P.contents(sub).addProperty("ADBE Vector Graphic - Fill");
P.contents(sub).property(sf.propertyIndex).property("ADBE Vector Fill Color").setValue([0.96, 0.96, 0.97, 1]);
P.tf(sub.layer, "ADBE Anchor Point").setValue([540, 960]);
P.tf(sub.layer, "ADBE Position").setValue([540, 960, ZSUBJ]);

// ---- camera on top (only layers beneath a camera are seen through it)
var cam = c.layers.addCamera("Camera 1", [540, 960]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
P.tf(cam, "ADBE Position").setValue([540, 960, -ZOOM]);

return { comp: c.name, id: c.id, layers: c.numLayers, textY: ty, textScale: ts };
