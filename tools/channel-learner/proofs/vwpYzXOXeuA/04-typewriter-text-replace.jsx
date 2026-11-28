// Technique 4: cover a line of text with a patch, retype it matched, and type it on with a Typewriter-style animator.
// Screen: claude-tailor.png (composer prompt, two lines). Patch = composer fill #303030. Text = Inter Regular stand-in.
// VERIFY: args.artDir must hold claude-tailor.png (2736 x 1578); app.project.importFile with ImportOptions
// VERIFY: font postscript name "Inter-Regular" (check text layer's font / isSubstitute)
// VERIFY: addProperty("ADBE Text Animator") creates the animator WITH a default Range Selector (selector index 1); if not, add "ADBE Text Selector"
// VERIFY: match names "ADBE Text Opacity", "ADBE Text Percent Start", "ADBE Text Smoothness" (Advanced > Smoothness)
// VERIFY: TextDocument.leading is settable (needs fontSize set first; may need applyLeading-style handling) and leading units are px
// VERIFY: sourceRectAtTime on a left-justified point text gives left ~0 and width of the longest line (line 1)
// VERIFY: Position of the patch shape layer: group transform left at default, path centred on 0,0 via Rect Position
// VERIFY: setValueAtTime hold: setInterpolationTypeAtKey(.., KeyframeInterpolationType.HOLD, HOLD) on the patch's Opacity
// VERIFY: layer.property("ADBE Effect Parade") not used; no effects here
$.evalFile(args.prelude);

var K = 0.82; // screen scale: prompt line 1 (1163 px) -> 954 px, >=57 px to spare each side; composer box (1292 px) -> 1059 px, its right edge clips about 6 px
function sx(x) { return 540 + (x - 1218) * K; }
function sy(y) { return 960 + (y - 600) * K; }
var GROUND = [25 / 255, 25 / 255, 25 / 255];
var FILL = [48 / 255, 48 / 255, 48 / 255]; // composer fill sampled from claude-tailor-empty.png

// --- screen precomp (named "04 screen" so other proofs' "screen" precomps are not removed)
var pre = P.freshComp("04 screen", 1080, 1920, 60, 5, GROUND);
var io = new ImportOptions(new File(args.artDir + "/claude-tailor.png"));
var footage = null, fold = null, ii;
for (ii = 1; ii <= app.project.numItems; ii++) { var itm = app.project.item(ii); if (itm instanceof FolderItem && itm.name === "art 04") fold = itm; }
if (fold) { for (ii = 1; ii <= fold.numItems; ii++) if (fold.item(ii).name === "claude-tailor.png") footage = fold.item(ii); }
if (!footage) { footage = app.project.importFile(io); if (!fold) fold = app.project.items.addFolder("art 04"); footage.parentFolder = fold; }
var img = pre.layers.add(footage);
img.name = "claude-tailor";
P.tf(img, "ADBE Anchor Point").setValue([1218, 600]);
P.tf(img, "ADBE Position").setValue([540, 960]);
P.tf(img, "ADBE Scale").setValue([K * 100, K * 100]);

// --- main comp
var c = P.freshComp("04 typewriter retype", 1080, 1920, 60, 5, GROUND);
var sl = c.layers.add(pre);
sl.name = "screen";

// --- patch: one rectangle in the composer's own fill, covering both lines of the prompt
// original px box x 615..1810, y 446..548
var pw = (1878 - 600) * K, ph = (548 - 445) * K;
var cx = (sx(600) + sx(1878)) / 2, cy = (sy(445) + sy(548)) / 2;
var sh = P.shape(c, "TECH patch");
var con = P.contents(sh);
var rect = con.addProperty("ADBE Vector Shape - Rect");
rect.property("ADBE Vector Rect Size").setValue([pw, ph]);
var fillp = P.contents(sh).addProperty("ADBE Vector Graphic - Fill");
P.contents(sh).property(P.contents(sh).numProperties).property("ADBE Vector Fill Color").setValue(FILL);
var patch = sh.layer;
P.tf(patch, "ADBE Position").setValue([cx, cy]);
// ASSUMED: the old line shows for 0.5 s, then the patch cuts in as typing starts (so the swap can be seen)
var op = P.tf(patch, "ADBE Opacity");
op.setValueAtTime(0, 0);
op.setValueAtTime(0.5, 100);
op.setInterpolationTypeAtKey(1, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD);
op.setInterpolationTypeAtKey(2, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD);

// --- new text, left-justified, two lines, matched to the screen's prompt
var str = "compare this to what you know about me and write a resume for this exact job\rdescription";
var t = c.layers.addText(str);
t.name = "TECH new text";
var tp = t.property("ADBE Text Properties").property("ADBE Text Document");
var d = tp.value;
d.resetCharStyle();
d.fontSize = 33 * K;
d.font = "Inter-Regular";
d.fillColor = [236 / 255, 236 / 255, 236 / 255]; // ASSUMED: near white as the screen's prompt text
d.applyFill = true;
d.applyStroke = false;
d.justification = ParagraphJustification.LEFT_JUSTIFY;
d.leading = 48 * K; // screen's line pitch is 48 px
tp.setValue(d);
// Match the width: line 1 on the screen runs x 629..1792 (1163 px). Rescale the font size so Inter's line 1 is as wide.
var r = t.sourceRectAtTime(0, false);
var target = 1163 * K;
d = tp.value;
d.fontSize = d.fontSize * target / r.width;
d.leading = 48 * K;
tp.setValue(d);
r = t.sourceRectAtTime(0, false);
P.tf(t, "ADBE Anchor Point").setValue([r.left, 0]);
P.tf(t, "ADBE Position").setValue([sx(629), sy(483)]); // first baseline at original y 483

// --- Typewriter: Opacity 0 animator, Range Selector Start 0 -> 100
var an = t.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
var anim = t.property("ADBE Text Properties").property("ADBE Text Animators").property(an.propertyIndex);
anim.name = "Typewriter";
anim.property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity");
anim = t.property("ADBE Text Properties").property("ADBE Text Animators").property("Typewriter");
anim.property("ADBE Text Animator Properties").property("ADBE Text Opacity").setValue(0);
if (anim.property("ADBE Text Selectors").numProperties === 0) anim.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
anim = t.property("ADBE Text Properties").property("ADBE Text Animators").property("Typewriter");
var sel = anim.property("ADBE Text Selectors").property(1);
var advG = sel.property("ADBE Text Range Advanced");
var smo = null; for (var z = 1; advG && z <= advG.numProperties; z++) if (advG.property(z).name === "Smoothness") smo = advG.property(z);
if (!smo) { var names = []; for (var q = 1; q <= advG.numProperties; q++) names.push(advG.property(q).matchName + "/" + advG.property(q).name); throw new Error("selector props: " + names.join(", ")); }
smo.setValue(0); // hard edge: a character is either there or not
var st = sel.property("ADBE Text Percent Start");
// ASSUMED: typing starts at 0.5 s and the second key lands at 2.1 s (recipe: key near 1.6 s after the start)
st.setValueAtTime(0.5, 0);
st.setValueAtTime(2.1, 100);

return { comp: c.name, id: c.id, layers: c.numLayers };
