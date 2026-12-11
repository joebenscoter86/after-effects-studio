// Technique 4: eased camera move with overlapping null keys, built on the brief's art.
// Camera -> inner 3D null (Y rise) -> outer 3D null (Z pull-back); the two moves overlap in time.
// args: prelude (path), art (folder holding sky.png, hills.png, statue.png), font (optional)
$.evalFile(args.prelude);

var Z = 1830;           // camera Zoom, a length: chosen so the statue shrinks to ~0.53 over the outer move (Z/(Z-938) -> Z/(Z-156))
var CX = 540, CY = 960; // centre of our 1080 x 1920 comp (tutorial: 960, 540)
// Comp t=0 is the reference clip's first frame (comp 0;00;00;27 of the tutorial = 0.9 s), so every tutorial key time is shifted by -0.9 s.
var SHIFT = 0.9;
var T_IN0 = (args.inStart !== undefined) ? args.inStart : (0 - SHIFT), T_IN_END = 2.67 - SHIFT;      // inner rise: tutorial 0 -> 2:20, already 0.9 s under way when the clip opens
var T_OUT0 = 1.335 - SHIFT, T_OUT1 = T_OUT0 + ((args.outSpan !== undefined) ? args.outSpan : 2.5);   // outer pull-back: starts clip frame 13, at rest by clip frame ~82-86 (recipe 3:23 timing, 2.2-2.4 s)
var OUT_INF = (args.outInf !== undefined) ? args.outInf : 47;
var IN_OUT = (args.inOut !== undefined) ? args.inOut : 15, IN_IN = (args.inIn !== undefined) ? args.inIn : 90;   // inner rise: short ease-out, long ease-in (recipe step 5), peak before the clip opens
var Y0 = 1157, Y1 = (args.y1 !== undefined) ? args.y1 : 1340;   // outer Y: start / end (tutorial 737 / 779 re-centred; end retuned so the hood top rests at ~30 % of the height)
var HOODY = (args.hoodY !== undefined) ? args.hoodY : 717;      // world y of the statue file's top edge (hood top)
var SS = 95;                                                    // statue scale %

var c = P.freshComp("04 eased camera move", 1080, 1920, 29.97, 4.5, [0.05, 0.07, 0.1]);

// --- art
var artFolder = null, i;
for (i = 1; i <= app.project.numItems; i++) {
  if (app.project.item(i) instanceof FolderItem && app.project.item(i).name === "art 04") artFolder = app.project.item(i);
}
if (!artFolder) artFolder = app.project.items.addFolder("art 04");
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

function place(layer, pos, scalePct) {
  layer.threeDLayer = true;
  P.tf(layer, "ADBE Position").setValue(pos);
  P.tf(layer, "ADBE Scale").setValue([scalePct, scalePct, scalePct]);
}

// World layout (z larger = farther). Camera at start sits at z 938-Z = -892.
// statue z 0, hills z 2500, headline z 3500, sky z 6000.
// Scenes are laid out so the statue's head sits above the opening frame and rises into view.
var statue = c.layers.add(importArt("statue.png")); statue.name = "statue";
place(statue, [CX - 20, HOODY + 1344 * SS / 200, 0], SS);
var hills = c.layers.add(importArt("hills.png")); hills.name = "hills";
place(hills, [CX, 870, 2500], 490);
var sky = c.layers.add(importArt("sky.png")); sky.name = "sky";
place(sky, [CX, 1141, 6000], 905);

// Headline: Montserrat ExtraBold, two lines, white, soft shadow.
var head = P.text(c, "MOTION\rDESIGN", { size: 300, font: args.font || "Montserrat-ExtraBold", name: "headline", color: [1, 1, 1], pos: [CX, -450] });
head.threeDLayer = true;
var r = head.sourceRectAtTime(0, false);
var kStart = Z / (Z - 938 + 3500);                       // screen scale at the headline's depth at the start
var hs = (0.635 * 1080 / kStart) / r.width * 100;       // headline = 63.5 % of the comp width at the start
P.tf(head, "ADBE Scale").setValue([hs, hs, hs]);
P.tf(head, "ADBE Position").setValue([CX, -450, 3500]);
var sh = P.effect(head, "ADBE Drop Shadow");
sh.property("Shadow Color").setValue([0, 0, 0]);
sh.property("Opacity").setValue(38.25);   // 15 % of 0..255
sh.property("Direction").setValue(180);
sh.property("Distance").setValue(0);
sh.property("Softness").setValue(40 / kStart / (hs / 100));

// Layer order: sky bottom, headline, hills, statue on top
statue.moveToBeginning();
hills.moveAfter(statue);
head.moveAfter(hills);
sky.moveToEnd();

// --- control nulls and camera
var outer = c.layers.addNull(); outer.name = "ctrl outer"; outer.threeDLayer = true;
var inner = c.layers.addNull(); inner.name = "ctrl inner"; inner.threeDLayer = true;
P.tf(outer, "ADBE Anchor Point").setValue([0, 0, 0]);
P.tf(inner, "ADBE Anchor Point").setValue([0, 0, 0]);
var cam = c.layers.addCamera("Camera 1", [CX, CY]);
cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(Z);
outer.enabled = false; inner.enabled = false;

cam.parent = inner;
inner.parent = outer;
P.tf(cam, "ADBE Position").setValue([0, 0, -Z]);
P.tf(inner, "ADBE Position").setValue([0, 0, 0]);

function ease(prop, k, inInf, outInf) {
  prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
  prop.setTemporalEaseAtKey(k, [new KeyframeEase(0, inInf)], [new KeyframeEase(0, outInf)]);
}

// Inner null: Y rise as offsets, 0 -> -272, Easy Ease with stretched influence (recipe 50-76 %, 60 used).
var ip = P.tf(inner, "ADBE Position");
ip.setValueAtTime(T_IN0, [0, 0, 0]);
ip.setValueAtTime(T_IN_END, [0, -272, 0]);
ease(ip, 1, IN_OUT, IN_OUT);
ease(ip, 2, IN_IN, IN_IN);

// Outer null: pull-back, 1:10 to 4:26; recipe 960,737,938 -> 960,779,156 re-centred (x 540, y +197/+239 off our centre).
var op = P.tf(outer, "ADBE Position");
// keep the camera's height at clip frame 0 as before (it was 1157 + inner offset -46.75), whatever the inner ease gives
var innerAt0 = ip.valueAtTime(0, false)[1];
Y0 = Y0 - 46.75 - innerAt0 + (args.y0adj || 0);
op.setValueAtTime(T_OUT0, [CX, Y0, 938]);
op.setValueAtTime(T_OUT1, [CX, Y1, 156]);
ease(op, 1, OUT_INF, OUT_INF);
ease(op, 2, OUT_INF, OUT_INF);

return { comp: c.name, id: c.id, layers: c.numLayers, headScale: hs, parentInner: inner.parent && inner.parent.name, parentCam: cam.parent && cam.parent.name, innerAt0: innerAt0, Y0: Y0, camPos: P.tf(cam, "ADBE Position").value, innerPos: P.tf(inner, "ADBE Position").value };
