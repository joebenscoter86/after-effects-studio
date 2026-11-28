// Technique 02: a real app screen in one shot: brushed in, typed, popped in block by block,
// flown over with depth of field while a figure counts, peeled away by a page turn.
// Comps: "02 screen brought to life" (main), "02 screen", "02 shot", "02 brush matte". 1080x1920, 30 fps, 12.5 s.
//
// VERIFY: (names, enums and behaviours not tested; no After Effects was available)
// VERIFY: app.fonts.allFonts structure (array of family arrays; font.familyName / styleName / postScriptName) used to find Newsreader Regular; the script throws if none is found
// VERIFY: Inter PostScript name "Inter-Regular" (given by the lead notes); text layer font assignment by PostScript name
// VERIFY: text animator: addProperty("ADBE Text Animator") may or may not come with a Range Selector; the script adds one only when the selectors group is empty
// VERIFY: Range Selector match names "ADBE Text Index Start", "ADBE Text Range Advanced", "ADBE Text Levels Max Ease" (= Smoothness)
// RESOLVED (lead, third run): "ADBE Text Levels Max Ease" is Ease High; Smoothness is "ADBE Text Selector Smoothness" (it read 100 after the first two builds, so each character faded in over a frame)
// VERIFY: animator property "ADBE Text Opacity"
// VERIFY: Deep Glow 2 added with match name PEDG2; its properties looked up by display names "Radius" and "Exposure"; Glow Mode (Exponential) and Blend (Screen) left at the effect's defaults
// VERIFY: Levels match name "ADBE Pro Levels2", property "Input Black"; the recipe says 0 -> 0.098; if the effect works in 0..255 in this project the end value is 25
// VERIFY: CC Vignette properties "Amount", "Angle of View", "Center", "Pin Highlights" (checkbox or number: set with 0)
// VERIFY: CC Force Motion Blur properties "Motion Blur Samples", "Override Shutter Angle", "Shutter Angle", "Shutter Phase"
// VERIFY: Iris Shape value 1 = Fast Rectangle ("ADBE Iris Shape")
// VERIFY: camera option match names "ADBE Camera Options Group", "ADBE Camera Zoom", "ADBE Camera Depth of Field", "ADBE Camera Focus Distance", "ADBE Camera Aperture", "ADBE Camera Blur Level"
// VERIFY: setTemporalEaseAtKey on a 3-D Position / Point of Interest wants three KeyframeEase per direction
// VERIFY: separated Position dimension names "ADBE Position_0", "ADBE Position_1", "ADBE Position_2" on a 3-D layer
// VERIFY: Roughen Edges ("ADBE Roughen Edges", property "Border"), Turbulent Displace ("ADBE Turbulent Displace", "Amount", "Size"), Gaussian Blur ("ADBE Gaussian Blur 2", "Blurriness", "Repeat Edge Pixels")
// VERIFY: CC Page Turn menu values: Controls 5 = Bottom Right Corner, Render 1 = Front & Back Page, Back Page value = the layer's own index
// VERIFY: layer.setTrackMatte(matteLayer, TrackMatteType.LUMA) exists in this AE version
// VERIFY: layer.timeRemapEnabled then outPoint must be set back to the comp duration
// VERIFY: a shape layer's default Position: the script sets Position and Anchor to 0,0 so path coordinates are frame pixels
$.evalFile(args.prelude);

// OFF: one offset (s, <= 0) applied to every time after the brush has covered the frame (review fix 3):
// the typing key sits one frame after the strokes' last visible change, so the first character shows within 0.1 s of it; OFF = that key - 2.7. Brush times and the presenter's remap stay as written.
var OFF = (args.off !== undefined) ? args.off : -0.5; // second review measured the strokes' last visible change at 2.167 s (frame 65): typing key at 2.2 s, first character at 2.233 s
var NOHOLD = !!args.noHold; // measuring: leave the white hold out so the brush alone shows when it covers
var HOLD_AT = (args.holdAt !== undefined) ? args.holdAt : 65 / 30; // hold fades 2.167-2.267 s, from the strokes' last visible change (the brush alone reads min 0.957, never 1)
var W = 1080, H = 1920, FPS = 30, DUR = 12.5 + OFF;
var artDir = args.artDir || "~/Assets/comp-room-studies/channel-study/composed/proof/shared-art";
var artFile = args.art || (artDir + "/claude-tailor-answer.png");
var presenterFile = args.presenter || (artDir + "/presenter.mp4");

// ---------- helpers (candidates for the prelude: findFootage, sx, sy) ----------
var K = 1920 / 1578; // 1.2167: screen px -> frame px
function sx(x) { return (x - 1004) * K + 540; }
function sy(y) { return (y - 789) * K + 960; }

function removeComps(names) {
  var i, j, it;
  for (j = 0; j < names.length; j++) {
    for (i = app.project.numItems; i >= 1; i--) {
      it = app.project.item(i);
      if (it instanceof CompItem && it.name === names[j]) it.remove();
    }
  }
}
function findFootage(path) {
  var f = new File(path);
  var i, it;
  for (i = 1; i <= app.project.numItems; i++) {
    it = app.project.item(i);
    if (it instanceof FootageItem && it.name === f.name) return it;
  }
  return app.project.importFile(new ImportOptions(f));
}
function box(comp, name, x0, y0, x1, y1, color) {
  // a comp-pixel box as a solid (screen px in, frame px out)
  var l0 = sx(x0), t0 = sy(y0), r0 = sx(x1), b0 = sy(y1);
  var w = Math.ceil(r0 - l0), h = Math.ceil(b0 - t0);
  var l = P.solid(comp, name, color, w, h);
  P.tf(l, "ADBE Position").setValue([l0 + w / 2, t0 + h / 2]);
  return l;
}
function findNewsreader() {
  var fams = app.fonts.allFonts;
  var i, j, f;
  for (i = 0; i < fams.length; i++) {
    for (j = 0; j < fams[i].length; j++) {
      f = fams[i][j];
      if (f.familyName.indexOf("Newsreader") === 0 && f.styleName === "Regular") return f.postScriptName;
    }
  }
  throw new Error("Newsreader Regular not found in app.fonts");
}
function easeAll(prop, idx, inE, outE) {
  // a spatial property (3-D Position, Point of Interest) takes one KeyframeEase per direction
  var n = (!prop.isSpatial && prop.value instanceof Array) ? prop.value.length : 1;
  var a = [], b = [], i;
  for (i = 0; i < n; i++) { a.push(inE); b.push(outE); }
  prop.setTemporalEaseAtKey(idx, a, b);
}

removeComps(["02 screen brought to life", "02 shot", "02 screen", "02 brush matte"]);

// =====================================================================
// 1. "02 screen": everything that belongs to the page itself
// =====================================================================
var scr = P.freshComp("02 screen", W, H, FPS, DUR, [0.098, 0.098, 0.098]);
var img = scr.layers.add(findFootage(artFile));
img.name = "screen";
P.tf(img, "ADBE Anchor Point").setValue([1004, 789]);
P.tf(img, "ADBE Position").setValue([540, 960]);
P.tf(img, "ADBE Scale").setValue([K * 100, K * 100]);

// recipe 04: patch in the bubble's fill, prompt retyped over it
box(scr, "prompt patch", 752, 290, 1400, 422, [37 / 255, 37 / 255, 37 / 255]);

var prompt = scr.layers.addText("compare this to what you know about me\rand write a resume for this exact job\rdescription");
// ASSUMED: the words (the recipe gives only the line ends "... know about me" / "... exact job" / "description") and the break after the first line's words
prompt.name = "prompt";
var pTp = prompt.property("ADBE Text Properties").property("ADBE Text Document");
var d = pTp.value;
d.resetCharStyle();
d.font = "Inter-Regular";
d.fontSize = 40;
d.fillColor = [240 / 255, 240 / 255, 240 / 255];
d.applyFill = true;
d.applyStroke = false;
d.justification = ParagraphJustification.LEFT_JUSTIFY;
pTp.setValue(d);
var r = prompt.sourceRectAtTime(0, false);
// first line 575 screen px wide (the first line is the widest)
var pSize = 40 * (575 * K) / r.width;
d = pTp.value;
d.fontSize = pSize;
d.autoLeading = false;
d.leading = 42 * K;
pTp.setValue(d);
P.tf(prompt, "ADBE Anchor Point").setValue([0, 0]);
// point text origin = left end of the first baseline; cap top of line 1 at screen y 299; Inter cap height 0.727 em
P.tf(prompt, "ADBE Position").setValue([sx(761), sy(299) + 0.727 * pSize]);

var tp = prompt.property("ADBE Text Properties");
tp.property("ADBE Text Animators").addProperty("ADBE Text Animator");
var an = prompt.property("ADBE Text Properties").property("ADBE Text Animators").property(1);
an.property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity");
an = prompt.property("ADBE Text Properties").property("ADBE Text Animators").property(1);
an.property("ADBE Text Animator Properties").property("ADBE Text Opacity").setValue(0);
an = prompt.property("ADBE Text Properties").property("ADBE Text Animators").property(1);
if (an.property("ADBE Text Selectors").numProperties === 0) {
  an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
}
an = prompt.property("ADBE Text Properties").property("ADBE Text Animators").property(1);
var sel = an.property("ADBE Text Selectors").property(1);
sel.property("ADBE Text Range Advanced").property("ADBE Text Selector Smoothness").setValue(0); // Smoothness 0 %: each character whole
var st = sel.property("ADBE Text Percent Start"); // VERIFY resolved: "ADBE Text Index Start" is hidden (percent units); the visible Start is "ADBE Text Percent Start"
st.setValueAtTime(2.7 + OFF, 0);
st.setValueAtTime(4.3 + OFF, 100);
st.setInterpolationTypeAtKey(1, KeyframeInterpolationType.LINEAR);
st.setInterpolationTypeAtKey(2, KeyframeInterpolationType.LINEAR);

// recipe 03: cover over the screen's "40" and the counted figure over it
box(scr, "figure cover", 918, 1054, 963, 1087, [25 / 255, 25 / 255, 25 / 255]);
var serif = findNewsreader();
var fig = P.text(scr, "40", { size: 42, font: serif, color: [239 / 255, 239 / 255, 239 / 255], pos: [sx(940.5), sy(1070.5)], name: "figure" });
// ASSUMED: size 42 px puts Newsreader's lining digits near 22 screen px (26.8 frame px); the lead found Newsreader the closer match
var figTp = fig.property("ADBE Text Properties").property("ADBE Text Document");
var fontUsed = figTp.value.font;
figTp.expression = 'Math.round(effect("Slider Control")("Slider")).toString()';
var sl = P.effect(fig, "ADBE Slider Control");
var slider = fig.property("ADBE Effect Parade").property(sl.propertyIndex).property("ADBE Slider Control-0001");
slider.setValueAtTime(6.4 + OFF, 0);
slider.setValueAtTime(9.5 + OFF, 40);
slider.setTemporalEaseAtKey(1, [new KeyframeEase(0, 15)], [new KeyframeEase(0, 15)]);
slider.setTemporalEaseAtKey(2, [new KeyframeEase(9.7, 30)], [new KeyframeEase(9.7, 30)]);
var dg = P.effect(fig, "PEDG2");
dg.property("Radius").setValue(args.dgRadius || 330);
dg.property("Exposure").setValue(args.dgExposure || 0.065);

// =====================================================================
// 2. "02 brush matte": fourteen strokes, white on black
// =====================================================================
var bm = P.freshComp("02 brush matte", W, H, FPS, DUR, [0, 0, 0]);
var strokes = bm.layers.addShape();
strokes.name = "strokes";
P.tf(strokes, "ADBE Position").setValue([0, 0]);
P.tf(strokes, "ADBE Anchor Point").setValue([0, 0]);
var root = strokes.property("ADBE Root Vectors Group");
var tan20 = Math.tan(20 * Math.PI / 180), tan30 = Math.tan(30 * Math.PI / 180);
var i, g, gi, gc, sh, xb, pts;
for (i = 0; i < 14; i++) {
  root.addProperty("ADBE Vector Group");
  gi = root.numProperties;
  root.property(gi).name = "stroke " + (i + 1);
  // ASSUMED: strokes start 1100 px left of the frame so the first ones lean across the left edge; 200 px apart
  xb = -1240 + 200 * i;
  // bottom (y 2070) -> y 640 at 20 degrees -> top (y -150) at 30 degrees: leans like "/", steeper in the top third
  pts = [[xb - 211, 2500], [xb + 466, 640], [xb + 953, -200]]; // recipe layout line
  gc = root.property(gi).property("ADBE Vectors Group");
  gc.addProperty("ADBE Vector Shape - Group");
  var s = new Shape();
  s.vertices = pts;
  s.closed = false;
  root.property(gi).property("ADBE Vectors Group").property("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(s);
  root.property(gi).property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Stroke");
  var stk = root.property(gi).property("ADBE Vectors Group").property("ADBE Vector Graphic - Stroke");
  stk.property("ADBE Vector Stroke Color").setValue([1, 1, 1, 1]);
  stk.property("ADBE Vector Stroke Width").setValue(340);
  root.property(gi).property("ADBE Vectors Group").property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Line Cap").setValue(2);
  root.property(gi).property("ADBE Vectors Group").property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Line Join").setValue(2);
  root.property(gi).property("ADBE Vectors Group").addProperty("ADBE Vector Filter - Trim");
  var te = root.property(gi).property("ADBE Vectors Group").property("ADBE Vector Filter - Trim").property("ADBE Vector Trim End");
  te.setValueAtTime(0.8 + 0.12 * i, 0);
  te.setValueAtTime(0.8 + 0.12 * i + 0.2, 100);
}
var rough = P.effect(strokes, "ADBE Roughen Edges");
strokes.property("ADBE Effect Parade").property(rough.propertyIndex).property("Border").setValue(60);
var rp = strokes.property("ADBE Effect Parade").property(rough.propertyIndex);
rp.property("Edge Sharpness").setValue(1.5);
rp.property("Scale").setValue(120);
rp.property("Complexity").setValue(3);
rp.property("Evolution").expression = "time * 200";
// ASSUMED: Roughen Edges Border 40, Turbulent Displace Amount 30 / Size 150 (the recipe names the effects, not the values)
var adj = P.solid(bm, "displace and blur", [1, 1, 1], W, H);
adj.adjustmentLayer = true;
var td = P.effect(adj, "ADBE Turbulent Displace");
adj.property("ADBE Effect Parade").property(td.propertyIndex).property("Amount").setValue(70);
adj.property("ADBE Effect Parade").property(td.propertyIndex).property("Size").setValue(140);
adj.property("ADBE Effect Parade").property(td.propertyIndex).property("Evolution").expression = "time * 150";
var gb = P.effect(adj, "ADBE Gaussian Blur 2");
adj.property("ADBE Effect Parade").property(gb.propertyIndex).property("Blurriness").setValue(args.blur || 40);
adj.property("ADBE Effect Parade").property(gb.propertyIndex).property("Repeat Edge Pixels").setValue(1);
// the displace and the blur can leave dark edges at the frame border: a white solid takes over once the last stroke is done
var hold = P.solid(bm, "white hold", [1, 1, 1], W, H);
hold.inPoint = HOLD_AT;
P.tf(hold, "ADBE Opacity").setValueAtTime(HOLD_AT, 0);
P.tf(hold, "ADBE Opacity").setValueAtTime(HOLD_AT + 0.1, 100);
if (NOHOLD) hold.enabled = false;

// =====================================================================
// 3. "02 shot": ground, eight pieces, camera, three adjustment layers
// =====================================================================
var shot = P.freshComp("02 shot", W, H, FPS, DUR, [0, 0, 0]);
P.solid(shot, "ground", [25 / 255, 25 / 255, 25 / 255], W, H);

var pieces = [
  // name, left, top, right, bottom (screen px), depth, pop start (s or -1)
  ["header", 580, 0, 1428, 95, 0, -1],
  ["bubble", 722, 132, 1413, 445, -700, -1],
  ["docs card", 596, 488, 1411, 645, 0, 4.4 + OFF],
  ["opening paragraph", 600, 672, 1411, 765, 0, 4.75 + OFF],
  ["match block", 600, 776, 1411, 1180, 0, 5.067 + OFF],
  ["gaps", 600, 1192, 1411, 1345, 600, 5.383 + OFF],
  ["disclaimer", 770, 1352, 1240, 1394, 900, -1],
  ["reply box", 596, 1404, 1411, 1568, 900, -1]
];
var popExpr =
  'var t0=key(1).time, t1=key(2).time, s=key(1).value, e=key(2).value;\n' +
  'var u=Math.min(1,Math.max(0,(time-t0)/(t1-t0)));\n' +
  'function bx(p){return 3*(1-p)*(1-p)*p*0.2+3*(1-p)*p*p*0.85+p*p*p;}\n' +
  'function by(p){return 3*(1-p)*(1-p)*p*1.5+3*(1-p)*p*p*1+p*p*p;}\n' +
  'var lo=0,hi=1,m=0.5,i;\n' +
  'for(i=0;i<24;i++){m=(lo+hi)/2;if(bx(m)<u)lo=m;else hi=m;}\n' +
  's+(e-s)*by(m);';
var p, pl, dd, k, pm, m2, sh2;
for (i = 0; i < pieces.length; i++) {
  p = pieces[i];
  dd = p[5];
  k = (4700 + dd) / 4700;
  pl = shot.layers.add(scr);
  pl.name = p[0];
  pl.threeDLayer = true;
  P.tf(pl, "ADBE Scale").setValue([100 * k, 100 * k, 100 * k]);
  // one Add mask round the block (mask vertices = frame pixels of the unscaled precomp layer)
  pm = pl.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
  m2 = pl.property("ADBE Mask Parade").property(pm.propertyIndex);
  sh2 = new Shape();
  sh2.vertices = [[sx(p[1]), sy(p[2])], [sx(p[3]), sy(p[2])], [sx(p[3]), sy(p[4])], [sx(p[1]), sy(p[4])]];
  sh2.closed = true;
  m2.property("ADBE Mask Shape").setValue(sh2);
  m2.maskMode = MaskMode.ADD;
  if (p[6] < 0) {
    P.tf(pl, "ADBE Position").setValue([540, 960, dd]);
  } else {
    P.tf(pl, "ADBE Position").dimensionsSeparated = true;
    P.tf(pl, "ADBE Position_0").setValue(540);
    P.tf(pl, "ADBE Position_2").setValue(dd);
    // start with the block's top just below the frame; offsets from 960 scaled by k so it travels the same on screen
    var startY = 960 + (H - sy(p[2])) * k;
    var py = P.tf(pl, "ADBE Position_1");
    py.setValueAtTime(p[6], startY);
    py.setValueAtTime(p[6] + 0.667, 960);
    py.setInterpolationTypeAtKey(1, KeyframeInterpolationType.LINEAR);
    py.setInterpolationTypeAtKey(2, KeyframeInterpolationType.LINEAR);
    py.expression = popExpr; // recipe 02's cubic-bezier 0.2, 1.5, 0.85, 1 over the two linear keys
  }
}

var cam = shot.layers.addCamera("camera", [540, 960]);
var cOpt = cam.property("ADBE Camera Options Group");
cOpt.property("ADBE Camera Zoom").setValue(4700);
cOpt.property("ADBE Camera Depth of Field").setValue(1);
cOpt.property("ADBE Camera Blur Level").setValue(100);
cOpt.property("ADBE Iris Shape").setValue(1); // Fast Rectangle
var cpos = P.tf(cam, "ADBE Position");
var cpoi = P.tf(cam, "ADBE Anchor Point"); // a camera's Point of Interest has match name ADBE Anchor Point
cpos.setValueAtTime(6.1 + OFF, [540, 960, -4700]);
cpos.setValueAtTime(10.1 + OFF, [2260, 1974, -4490]);
cpoi.setValueAtTime(6.1 + OFF, [540, 960, 0]);
cpoi.setValueAtTime(10.1 + OFF, [540, 1300, 0]);
var e0 = new KeyframeEase(0, 40);
easeAll(cpos, 1, e0, e0); easeAll(cpos, 2, e0, e0);
easeAll(cpoi, 1, e0, e0); easeAll(cpoi, 2, e0, e0);
var ap = cOpt.property("ADBE Camera Aperture");
ap.setValueAtTime(6.1 + OFF, 0);
ap.setValueAtTime(10.1 + OFF, 815);
easeAll(ap, 1, e0, e0); easeAll(ap, 2, e0, e0);
var fd = cOpt.property("ADBE Camera Focus Distance");
fd.setValueAtTime(6.1 + OFF, 4700);
fd.setValueAtTime(10.1 + OFF, 4880);
easeAll(fd, 1, e0, e0); easeAll(fd, 2, e0, e0);
// ASSUMED: Aperture and Focus Distance use the camera's own ease (speed 0, 40 %); the recipe gives them "the same two times"

// adjustment layers, bottom to top: to black, vignette, motion blur
var ab = P.solid(shot, "TECH to black", [0, 0, 0], W, H);
ab.adjustmentLayer = true;
var lv = P.effect(ab, "ADBE Pro Levels2");
var ib = ab.property("ADBE Effect Parade").property(lv.propertyIndex).property("Input Black");
ib.setValueAtTime(6.1 + OFF, 0);
ib.setValueAtTime(10.1 + OFF, 0.098);
easeAll(ib, 1, e0, e0); easeAll(ib, 2, e0, e0);

var av = P.solid(shot, "TECH vignette", [0, 0, 0], W, H);
av.adjustmentLayer = true;
var vg = P.effect(av, "CC Vignette");
var vgp = av.property("ADBE Effect Parade").property(vg.propertyIndex);
vgp.property("Amount").setValue(100);
vgp.property("Angle of View").setValue(45);
vgp.property("Center").setValue([540, 960]);
vgp.property("Pin Highlights").setValue(0);
var vo = P.tf(av, "ADBE Opacity");
vo.setValueAtTime(6.1 + OFF, 0);
vo.setValueAtTime(10.1 + OFF, 100);
easeAll(vo, 1, e0, e0); easeAll(vo, 2, e0, e0);

var amb = P.solid(shot, "TECH motion blur", [0, 0, 0], W, H);
amb.adjustmentLayer = true;
var mb = P.effect(amb, "CC Force Motion Blur");
var mbp = amb.property("ADBE Effect Parade").property(mb.propertyIndex);
mbp.property("Motion Blur Samples").setValue(8);
mbp.property("Override Shutter Settings").setValue(1);
mbp.property("Shutter Angle").setValue(180);
mbp.property("Shutter Phase").setValue(0);
amb.inPoint = 6.1 + OFF; // starts with the camera so the pop-ins are not smeared

// =====================================================================
// 4. main comp: presenter, dim, shot (luma matte + page turn), brush matte
// =====================================================================
var c = P.freshComp("02 screen brought to life", W, H, FPS, DUR, [0, 0, 0]);
var pres = c.layers.add(findFootage(presenterFile));
pres.name = "presenter";
pres.timeRemapEnabled = true;
pres.outPoint = DUR;
// the clip is 5.2 s: comp time until the whole screen covers the frame (5.0 s), then offset 7.4 s, clamped inside the clip
pres.property("ADBE Time Remapping").expression =
  'var t = (time <= 5.0) ? time : time - 7.4;\n' +
  'Math.min(Math.max(t, 0), thisLayer.source.duration - 0.04);';
var scaleP = Math.max(W / pres.source.width, H / pres.source.height) * 100;
P.tf(pres, "ADBE Scale").setValue([scaleP, scaleP]);

var dim = P.solid(c, "dim", [0, 0, 0], W, H);
var dimO = P.tf(dim, "ADBE Opacity");
dimO.setValueAtTime(0.4, 0);
dimO.setValueAtTime(1.0, 70);
dimO.setValueAtTime(11.4 + OFF, 70);
dimO.setValueAtTime(12.0 + OFF, 0);
var k2;
for (k2 = 1; k2 <= 4; k2++) dimO.setInterpolationTypeAtKey(k2, KeyframeInterpolationType.LINEAR);

var shotL = c.layers.add(shot);
shotL.name = "shot";
var matteL = c.layers.add(bm);
matteL.name = "brush matte";
matteL.enabled = false;
shotL.setTrackMatte(matteL, TrackMatteType.LUMA);

var pt = P.effect(shotL, "CC Page Turn");
pt.name = "TECH page turn";
var ptp = shotL.property("ADBE Effect Parade").property(pt.propertyIndex);
ptp.property("Controls").setValue(6); // Bottom Right Corner (tested: 5 hid the left half of the page; 6 folds from the bottom-right corner)
ptp.property("Fold Direction").setValue(-60);
ptp.property("Fold Radius").setValue(50);
ptp.property("Light Direction").setValue(-60);
ptp.property("Render").setValue(1); // Front & Back Page
ptp.property("Back Page").setValue(shotL.index); // the shot layer itself, set after the stack is final
ptp.property("Back Opacity").setValue(85);
ptp.property("Paper Color").setValue([0.93, 0.91, 0.86, 1]);
var fp = ptp.property("Fold Position");
fp.setValueAtTime(10.5 + OFF, [1080, 1920]);
fp.setValueAtTime(11.5 + OFF, [-2800, -700]);
fp.setTemporalEaseAtKey(1, [new KeyframeEase(0, 33)], [new KeyframeEase(0, 33)]);
fp.setTemporalEaseAtKey(2, [new KeyframeEase(100, 1)], [new KeyframeEase(100, 1)]);
// ASSUMED: Fold Position's two dimensions share the same ease; the key times 10.5 and 11.5 s

c.openInViewer();
return { comp: c.name, id: c.id, layers: c.numLayers, shot: shot.name, screen: scr.name, brush: bm.name, serifFont: fontUsed, promptSize: pSize };
