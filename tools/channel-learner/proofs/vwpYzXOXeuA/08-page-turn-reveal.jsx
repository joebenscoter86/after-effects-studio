// Technique 08: page-turn reveal of a flat Claude screen over presenter footage (CC Page Turn on the screen layer).
// Stack: screen precomp (top, effect), black solid at 70% (middle), presenter clip (bottom).
// VERIFY:
// - match/display name "CC Page Turn" via P.effect (recipe: match name not verified)
// - effect property display names: Controls, Fold Position, Fold Direction, Fold Radius, Light Direction, Render, Back Page, Back Opacity, Paper Color
// - Controls menu index for "Bottom Right Corner" (assumed 5: Classic UI, Top Left, Top Right, Bottom Left, Bottom Right)
// - Render menu index for "Front & Back Page" (assumed 1)
// - Back Page is a layer-index property; setValue(own layer index) assumed to work (the recipe says it probably needs hand setting)
// - Fold Direction / Light Direction are angle props taking degrees (-60)
// - Fold Position as a 2D point in layer pixels of the 1080x1920 layer
// - KeyframeEase on a 2D spatial-less property: setTemporalEaseAtKey needs 2 ease objects (one per dimension) for Fold Position
// - args.artDir is the shared-art folder (contains presenter.mp4 and screens/)
// - effect renamed to "TECH CC Page Turn"; layer property Effects parade may be stale after rename, so re-fetch
$.evalFile(args.prelude);

var W = 1080, H = 1920, FPS = 25; // 25 fps: the recipe's comp rate, and the presenter clip's
var art = args.artDir || args.art;
var c = P.freshComp("08 page turn", W, H, FPS, 5, [0, 0, 0]);

// --- screen precomp: the Claude screen filled to the full height, slid to the Doc panel (right side). ---
// Named "08 screen" (not "screen") so it cannot collide with other techniques' precomps.
var sc = P.freshComp("08 screen", W, H, FPS, 5, [0.0980, 0.0980, 0.0980]);
var imgFile = new File(art + "/screens/claude-clean-answer.png");
var imgItem = app.project.importFile(new ImportOptions(imgFile));
var ground = P.solid(sc, "doc ground", [11/255, 11/255, 11/255], W, H); // Doc ground #0B0B0B fills above and below the screen
var imgLayer = sc.layers.add(imgItem);
var s = 95; // Doc header (x 1468) to text column end (x 2496) fits 1080 with ~50 px to spare; header kept in frame
imgLayer.property("ADBE Transform Group").property("ADBE Scale").setValue([s, s]);
// ASSUMED: the Doc panel sits at the right of the screen; show the image's right 1080 px
// centre the Doc text column (original x 1560-2500, centre 2030) on the frame; anchor is the image centre
imgLayer.property("ADBE Transform Group").property("ADBE Position").setValue([540 - (1998.5 - imgItem.width / 2) * s / 100, H / 2]); // window x 1430-2567

// --- main comp stack, bottom to top ---
var presFile = new File(art + "/presenter.mp4");
var presItem = app.project.importFile(new ImportOptions(presFile));
var pres = c.layers.add(presItem);
pres.name = "presenter";
pres.timeRemapEnabled = false;

var dark = P.solid(c, "TECH darken", [0, 0, 0], W, H);
var op = P.tf(dark, "ADBE Opacity");
op.setValueAtTime(0, 0);          // ASSUMED: first key value (recipe: not read); fades up before the screen arrives
op.setValueAtTime(0.3, 70);
dark.moveBefore(pres);            // above the footage

var screen = c.layers.add(sc);
screen.name = "screenshot";
screen.startTime = 0.3;           // in point: the screen arrives after the solid has faded up
screen.moveToBeginning();

// --- CC Page Turn ---
var fx = P.effect(screen, "CC Page Turn");
fx.name = "TECH CC Page Turn";
fx = screen.property("ADBE Effect Parade").property("TECH CC Page Turn");
fx.property("Controls").setValue(6);                  // Bottom Right Corner (menu range 1-6; 5 gave the wrong corner, tested)
fx.property("Fold Direction").setValue(-60);
fx.property("Fold Radius").setValue(50);              // recipe 50; ASSUMED not rescaled for the 1080-wide frame
fx.property("Light Direction").setValue(-60);
fx.property("Render").setValue(1);                    // Front & Back Page
fx.property("Back Page").setValue(screen.index);      // the screenshot layer itself
fx.property("Back Opacity").setValue(85);
fx.property("Paper Color").setValue([0.93, 0.91, 0.86, 1]); // ASSUMED: pale grey-cream

// Fold Position: flat -> far off the picture. Recipe: 1440,540 -> -3157,-1720 on 1920x1080 (first key is not a known value).
// ASSUMED: start at the bottom-right corner (page flat), end well off the top-left, scaled to the tall frame.
var fp = fx.property("Fold Position");
var t0 = 0.8, t1 = 1.8;           // ASSUMED: key times (recipe: not shown)
fp.setValueAtTime(t0, [W, H]);
fp.setValueAtTime(t1, [-2800, -700]); // fold line is perpendicular to this path: path 34 deg from horizontal -> fold leans ~56 deg
// Ease: recipe Influence 1%, Speed 100, ends not shown. ASSUMED: applied on the incoming side of the last key,
// so the fold travels and snaps in at the end.
var e1 = new KeyframeEase(100, 1);
var e2 = new KeyframeEase(100, 1);
fp.setTemporalEaseAtKey(2, [e1], [new KeyframeEase(0, 33)]); // Fold Position takes one ease (spatial point)

c.openInViewer;
return { comp: c.name, id: c.id, layers: c.numLayers, screenW: imgItem.width, screenH: imgItem.height };
