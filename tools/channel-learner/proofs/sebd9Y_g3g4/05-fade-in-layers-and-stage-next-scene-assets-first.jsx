// Technique 5: fade assets in and out so one scene hands over to the next while a 3D camera moves.
// Word fades out first, sky fades into the star field, planet fades up beneath; figure 2 and clouds get no keys.
// VERIFY: effect display names "Gradient Ramp" (props "Start of Ramp", "End of Ramp", "Start Color", "End Color") and "Fractal Noise" (props "Contrast", "Brightness", "Scale")
// VERIFY: ADBE Camera Options Group / ADBE Camera Zoom match names
// VERIFY: camera.autoOrient = AutoOrientType.NO_AUTO_ORIENT, then parent = null layer, then Position set after parenting (parent set by script does not compensate)
// VERIFY: opacity setTemporalEaseAtKey takes a one-element array of KeyframeEase for Opacity
// VERIFY: setting layer.inPoint on a solid / shape layer trims its start as expected
// VERIFY: P.ellipse then second addProperty of an ellipse; refetching contents by index 1 and 2
// VERIFY: 3D text with the 2D anchor from P.text; position set with three values
// VERIFY: Fractal Noise settings give sparse star-like speckle (Contrast / Brightness values are guesses)
$.evalFile(args.prelude);

var FPS = 24;
function T(f) { return f / 29.97; } // tutorial frames (29.97 fps) to seconds

var c = P.freshComp("05 fade handover", 1080, 1920, FPS, 5, [0, 0, 0]);

function fillShape(sh, color) {
  var cont = P.contents(sh);
  var f = cont.addProperty("ADBE Vector Graphic - Fill");
  var idx = f.propertyIndex;
  P.contents(sh).property(idx).property("ADBE Vector Fill Color").setValue(color);
}

// A stand-in figure: body ellipse plus head ellipse, one shape layer.
function figure(name, color, pos, scale, rot) {
  var sh = P.shape(c, name);
  P.ellipse(sh, [300, 440]);
  P.ellipse(sh, [170, 170]);
  var cont = P.contents(sh);
  cont.property(2).property("ADBE Vector Ellipse Position").setValue([0, -300]);
  fillShape(sh, color);
  var l = sh.layer;
  l.threeDLayer = true;
  P.tf(l, "ADBE Position").setValue(pos);
  P.tf(l, "ADBE Scale").setValue([scale, scale, scale]);
  if (rot) P.tf(l, "ADBE Rotate Z").setValue(rot);
  return l;
}

// Bottom of the stack first (new layers go on top).
// 1. sky: pale gradient, far enough to hold the first scene
var sky = P.solid(c, "sky", [0.7, 0.85, 1], 1080, 1920);
sky.threeDLayer = true;
var fx = P.effect(sky, "Gradient Ramp");
fx.property("Start of Ramp").setValue([540, 0]);
fx.property("End of Ramp").setValue([540, 1920]);
fx.property("Start Color").setValue([0.55, 0.78, 1]);
fx.property("End Color").setValue([0.95, 0.97, 1]);
P.tf(sky, "ADBE Position").setValue([540, 960, 1800]);
P.tf(sky, "ADBE Scale").setValue([240, 240, 240]);

// 2. star field: black solid with speckle
var space = P.solid(c, "space", [0, 0, 0], 1080, 1920);
space.threeDLayer = true;
var fn = P.effect(space, "Fractal Noise");
fn.property("Contrast").setValue(500);
fn.property("Brightness").setValue(-220);
fn.property("Scale").setValue(8);
P.tf(space, "ADBE Position").setValue([540, 960, 3700]);
P.tf(space, "ADBE Scale").setValue([400, 400, 400]);

// 3. planet curve at the bottom (not further back than the space layer)
var pl = P.shape(c, "planet");
P.ellipse(pl, [3200, 3000]);
fillShape(pl, [0.05, 0.15, 0.4]);
var plc = P.stroke(pl, [0.4, 0.7, 1], 60, 1);
var planet = pl.layer;
planet.threeDLayer = true;
P.tf(planet, "ADBE Position").setValue([540, 2158, 3500]);

// 4. second figure: no opacity keys, enters from the top as the camera moves
var fig2 = figure("figure 2", [0.9, 0.55, 0.2], [540, 0, 2400], 84, 36);

// 5. three clouds: no keys
var i;
var cz = [1100, 1300, 1500];
var cx = [150, 900, 450];
var cy = [1500, 700, 300];
for (i = 0; i < 3; i++) {
  var cs = P.shape(c, "cloud " + (i + 1));
  P.ellipse(cs, [500, 200]);
  fillShape(cs, [1, 1, 1]);
  cs.layer.threeDLayer = true;
  P.tf(cs.layer, "ADBE Position").setValue([cx[i], cy[i], cz[i]]);
  P.tf(cs.layer, "ADBE Opacity").setValue(80);
}

// 6. first figure and the big white word
var fig1 = figure("figure 1", [0.2, 0.25, 0.45], [680, 1250, 1500], 100, 0);
var word = P.text(c, "FLY", { size: 800, name: "word" });
word.threeDLayer = true;
P.tf(word, "ADBE Position").setValue([540, 760, 1600]);

// Camera rig: one moving null (the tutorial has two nulls) and a camera parented to it.
var rig = c.layers.addNull(5);
rig.name = "camera null";
rig.threeDLayer = true;
var cam = c.layers.addCamera("Camera", [540, 960]);
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(1500); // ASSUMED: recipe does not give Zoom
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
cam.parent = rig;
P.tf(cam, "ADBE Position").setValue([0, 0, -1500]);
// ASSUMED: key values; the recipe gives only the key times 0;11 and 3;18 and the in-between readings
var rp = P.tf(rig, "ADBE Position");
rp.setValueAtTime(T(11), [540, 960, 0]);
rp.setValueAtTime(T(114), [540, -40, 2400]);
rp = P.tf(rig, "ADBE Position");
var ez = new KeyframeEase(0, 33.33);
rp.setTemporalEaseAtKey(1, [ez], [ez]);
rp.setTemporalEaseAtKey(2, [ez], [ez]);

// ---- the technique: short opacity keys on only some layers ----
var tSpace = T(46);        // 1;16 handover start
var easy = new KeyframeEase(0, 33.33);

// word: 100 % at 1;13, 0 % at 1;22, curve 0.78, 0.00, 0.00, 0.99 as influences (inferred)
var wo = P.tf(word, "ADBE Opacity");
wo.setValueAtTime(T(43), 100);
wo.setValueAtTime(T(52), 0);
wo = P.tf(word, "ADBE Opacity");
wo.setTemporalEaseAtKey(1, [new KeyframeEase(0, 16.67)], [new KeyframeEase(0, 78)]);
wo.setTemporalEaseAtKey(2, [new KeyframeEase(0, 99)], [new KeyframeEase(0, 16.67)]);

// space: trimmed to start at 1;16, 0 % to 100 % over about 5 frames, no ease
space.inPoint = tSpace;
var so = P.tf(space, "ADBE Opacity");
so.setValueAtTime(tSpace, 0);
so.setValueAtTime(tSpace + T(5), 100);

// sky: ASSUMED to fade out over the same 5 frames (recipe says the sky fades into the star field but gives no keys)
var ko = P.tf(sky, "ADBE Opacity");
ko.setValueAtTime(tSpace, 100);
ko.setValueAtTime(tSpace + T(5), 0);

// planet: trimmed to the handover, 0 % to 100 % over about 10 frames, Easy Ease
planet.inPoint = tSpace;
var po = P.tf(planet, "ADBE Opacity");
po.setValueAtTime(tSpace, 0);
po.setValueAtTime(tSpace + T(10), 100);
po = P.tf(planet, "ADBE Opacity");
po.setTemporalEaseAtKey(1, [easy], [easy]);
po.setTemporalEaseAtKey(2, [easy], [easy]);

// motion blur (said only as a later addition): layer switches on, comp switch on
c.motionBlur = true;
word.motionBlur = true;
fig1.motionBlur = true;
fig2.motionBlur = true;

return { comp: c.name, id: c.id, layers: c.numLayers };
