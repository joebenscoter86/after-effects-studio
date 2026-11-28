// Technique 3: a retyped figure counts up from 0 over a cover patch that hides the screen's own figure.
// Screen: claude-brain-answer.png, the Doc panel, the figure "6,000" in "shipping about 6,000 orders a week".
// VERIFY: P.effect(layer, "Deep Glow 2") accepts the display name (third-party plugin may be absent; script falls back to built-in "Glow")
// VERIFY: Deep Glow 2 property display names "Radius", "Exposure", "Glow Mode" (Exponential), "Blend Mode" (Screen), "Source Opacity"; enum/dropdown index values for Exponential and Screen
// VERIFY: built-in Glow display names "Glow Threshold", "Glow Radius", "Glow Intensity"
// VERIFY: font PostScript name "Inter-Regular" is installed (Inter-Regular per lead notes); check isSubstitute on the layer's font
// VERIFY: setting Source Text expression on a text layer via property("ADBE Text Properties").property("ADBE Text Document").expression
// VERIFY: "Slider Control" effect display name, and its property is "Slider"; matchName ADBE Slider Control
// VERIFY: KeyframeEase(0, 33) applied to both keys gives the gentle near-linear ease
// VERIFY: ImportOptions on a PNG at args.art (file) or args.artDir + "/screens/claude-brain-answer.png"
// VERIFY: ADBE Vector Shape - Rect and "ADBE Vector Rect Size" names; fill "ADBE Vector Graphic - Fill" / "ADBE Vector Fill Color"
// VERIFY: the expression's regex replace works in the After Effects JavaScript engine (it should; ES3 syntax only)
// VERIFY: P.text's anchor (centre of "6,000") sits at the middle of the digits, so the centred figure grows both ways around Position
$.evalFile(args.prelude);

var SW = 2736, SH = 1578;               // screen pixels
var S = 1920 / SH;                      // scale that fills the 1920 height (about 121.7 %)
var SHIFT = -1955;                      // ASSUMED: slides the Doc panel's bullet column into the 1080 frame
var FIG_CX = 1894, FIG_CY = 1191;       // measured on the screen: "6,000" spans x 1854-1934, digits y 1183-1199
var GROUND = [11 / 255, 11 / 255, 11 / 255]; // Doc panel ground #0B0B0B, sampled

var artFile = args.art ? args.art : (args.artDir + "/screens/claude-brain-answer.png");
var io = new ImportOptions(new File(artFile));
var footage = app.project.importFile(io);

// The 1080 x 1920 precomp "screen": the Doc panel framed at phone size.
var sc = P.freshComp("screen", 1080, 1920, 60, 5, GROUND);
var pic = sc.layers.add(footage);
pic.name = "screen art";
P.tf(pic, "ADBE Anchor Point").setValue([0, 0]);
P.tf(pic, "ADBE Position").setValue([SHIFT, 0]);
P.tf(pic, "ADBE Scale").setValue([S * 100, S * 100]);

// The technique comp. 60 fps as the recipe says; 5 s; the count takes 186 frames (3.1 s).
var c = P.freshComp("03 counting number", 1080, 1920, 60, 5, GROUND);
var scl = c.layers.add(sc);
scl.name = "screen";

var cx = FIG_CX * S + SHIFT;
var cy = FIG_CY * S;

// Step 1: cover the old figure with a patch in the ground's colour (hides "6,000" only; neighbours "about" ends x 1844, "orders" starts x 1944).
var cov = P.shape(c, "TECH cover");
var rc = P.contents(cov).addProperty("ADBE Vector Shape - Rect");
P.contents(cov).property(1).property("ADBE Vector Rect Size").setValue([88 * S, 44 * S]);
var fl = P.contents(cov).addProperty("ADBE Vector Graphic - Fill");
P.contents(cov).property(P.contents(cov).numProperties).property("ADBE Vector Fill Color").setValue([GROUND[0], GROUND[1], GROUND[2], 1]);
P.tf(cov.layer, "ADBE Position").setValue([cx, cy]);
P.tf(cov.layer, "ADBE Anchor Point").setValue([0, 0]);

// Step 2: the new figure. Inter Regular stand-in for Claude's sans; about 30 px on the 2736 screen, so 30 * S here.
var FONT_SIZE = args.fontSize ? args.fontSize : 29; // screen px; Inter, "6,000" about 80 screen px wide
var num = P.text(c, "6,000", { size: Math.round(FONT_SIZE * S * 10) / 10, font: args.font ? args.font : "Inter-Regular", color: [0.95, 0.95, 0.95], pos: [cx, cy], name: "TECH number" }); // ASSUMED: size 30 screen px, colour 0.95 grey
// Nudge so the digits' middle (not the text box's) is at the figure's centre.
var r = num.sourceRectAtTime(0, false);
P.tf(num, "ADBE Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2]);
P.tf(num, "ADBE Position").setValue([cx, cy]);

// Step 4 (SUBSTITUTE: the downloaded counter preset): Slider Control on the number layer plus our own Source Text expression.
var sl = P.effect(num, "ADBE Slider Control");
sl.name = "Slider Control";
var slider = num.property("ADBE Effect Parade").property("Slider Control").property("Slider");
// Step 6: key 0 at 0 s, 6000 at 186 frames (3.1 s). The figure ends at 6,000 (the screen's own number).
slider.setValueAtTime(0, 0);
slider.setValueAtTime(186 / 60, 6000);
var ease = new KeyframeEase(0, 33); // ASSUMED: gentle ease, near linear, slowing a little at the ends
slider.setTemporalEaseAtKey(1, [ease], [ease]);
slider.setTemporalEaseAtKey(2, [ease], [ease]);
num.property("ADBE Text Properties").property("ADBE Text Document").expression =
  'Math.round(effect("Slider Control")("Slider")).toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, ",")';

// Step 7: Deep Glow 2, lowered from its defaults. Radius scaled from the recipe's 173 for 18.5 px cap height (ratio 9.35).
var cap = 0.727 * 30 * S;
var fx;
if (num.property("ADBE Effect Parade").canAddProperty("DeepGlow2")) {
  fx = P.effect(num, "Deep Glow 2");
  fx.name = "TECH Deep Glow 2";
  var dg = num.property("ADBE Effect Parade").property("TECH Deep Glow 2");
  dg.property("Radius").setValue(Math.round(cap * 9.35));
  dg.property("Exposure").setValue(0.03);
  dg.property("Glow Mode").setValue(2);  // ASSUMED index: Exponential (VERIFY)
  dg.property("Blend Mode").setValue(2); // ASSUMED index: Screen (VERIFY)
  dg.property("Source Opacity").setValue(100);
} else {
  // SUBSTITUTE: built-in Glow standing in for the paid Deep Glow 2 when it is not installed.
  fx = P.effect(num, "Glow");
  fx.name = "TECH Deep Glow 2";
  var gl = num.property("ADBE Effect Parade").property("TECH Deep Glow 2");
  gl.property("Glow Threshold").setValue(100);  // ASSUMED (0-255 scale)
  gl.property("Glow Radius").setValue(75); // brief: haze 70-80 comp px out
  gl.property("Glow Intensity").setValue(0.5);  // ASSUMED
  gl.property("Glow Colors").setValue(1);  // Original Colors (fresh Glow reads A & B, grey-white)
}

// Layer order top to bottom: number, cover, screen.
return { comp: c.name, id: c.id, layers: c.numLayers, figure: [cx, cy], font: num.property("ADBE Text Properties").property("ADBE Text Document").value.font };
