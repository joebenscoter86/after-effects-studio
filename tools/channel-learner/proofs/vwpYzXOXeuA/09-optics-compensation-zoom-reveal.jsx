// Technique 09: Optics Compensation warp-zoom reveal of a flat Claude screen.
// Stack (top to bottom): screenshot (precomp "09 screen", TECH Optics Compensation), dark solid 70%, background clip stand-in.
// VERIFY:
// - display name "Optics Compensation" via P.effect (recipe: match name ADBE Optics Compensation, "fairly sure")
// - effect parameters set by INDEX: 1 Field Of View, 2 Reverse Lens Distortion, 3 FOV Orientation, 4 View Center, 5 Optimal Pixels, 6 Resize
// - FOV Orientation menu: 1 Horizontal assumed (also the default, so left alone)
// - Resize menu: left at its default (recipe says Off); check it reads Off
// - Optimal Pixels / Reverse Lens Distortion are checkboxes taking 1
// - View Center is in layer pixels of the 1080x1920 precomp layer; 540,960 set explicitly
// - Gradient Ramp property names: Start of Ramp, Start Color, End of Ramp, End Color
// - effect renamed to "TECH Optics Compensation"; re-fetched by name afterwards
// - whether FOV 180 on a precomp layer really leaves nothing (recipe: flat grey is the solid over footage)
// - args.artDir (or args.art) is the shared-art folder holding screens/
$.evalFile(args.prelude);

var W = 1080, H = 1920, FPS = 60;
var art = args.artDir || args.art;
var c = P.freshComp("09 optics zoom", W, H, FPS, 4.5, [0.098, 0.098, 0.098]);

// --- screen precomp: chat-build-connector, framed on the greeting and its composer ---
// ASSUMED: lead notes say fill the height (~122 %), but the composer (1310 px wide in the 2736 px file) would then be 1594 px,
// wider than the 1080 frame. So scale 0.78 (composer ~1022 px) and centre the composer; the empty chat ground
// (#191919) fills above and below, the sidebar is out of frame to the left. Type is about 25 px body, 50 px greeting.
var sc = P.freshComp("09 screen", W, H, FPS, 4.5, [0.098, 0.098, 0.098]);
var imgItem = app.project.importFile(new ImportOptions(new File(art + "/screens/chat-build-connector.png")));
var imgLayer = sc.layers.add(imgItem);
var s = 78;
P.tf(imgLayer, "ADBE Scale").setValue([s, s]);
// composer centre in the file: about x 1655, y 800 (original px). Put it at (540, 940).
var ax = 1655, ay = 800;
P.tf(imgLayer, "ADBE Anchor Point").setValue([ax, ay]);
P.tf(imgLayer, "ADBE Position").setValue([540, 940]);
// ground fill (#191919, sampled from the screen) so the precomp is edge to edge above and below the scaled screen
var gnd = P.solid(sc, "chat ground", [0.098, 0.098, 0.098], W, H);
gnd.moveToEnd();

// --- background clip stand-in: a soft two-colour ramp ---
var bg = P.solid(c, "background clip", [0.796, 0.773, 0.718], W, H); // stand-in plate #CBC5B7 (brief): under 70% black gives ~R61 G59 B55

// --- dark solid at 70 % over it: gives the flat grey seen at FOV 180 ---
var dark = P.solid(c, "dark solid", [0, 0, 0], W, H);
P.tf(dark, "ADBE Opacity").setValue(70);

// --- the screenshot with the effect ---
var shot = c.layers.add(sc);
shot.name = "screenshot";
shot.moveToBeginning();
var fx = P.effect(shot, "Optics Compensation");
fx.name = "TECH Optics Compensation";
fx = shot.property("ADBE Effect Parade").property("TECH Optics Compensation");
fx.property(2).setValue(1);              // Reverse Lens Distortion on
fx.property(4).setValue([W / 2, H / 2]); // View Center = layer centre
fx.property(5).setValue(1);              // Optimal Pixels on
// FOV Orientation stays Horizontal, Resize stays Off (defaults)

// Field Of View: 180 -> 0 over 24 frames at 25 fps = 0.96 s, i.e. 23 frames at 24 fps.
// ASSUMED: first key at 0.5 s; linear keys (recipe: no ease shown).
var t0 = 0.5, t1 = t0 + 0.96;
var fov = fx.property(1);
fov.setValueAtTime(t0, 179.99); // the effect's maximum is 179.99998: 180 throws
fov.setValueAtTime(t1, 0);

return { comp: c.name, id: c.id, layers: c.numLayers, screenW: imgItem.width, screenH: imgItem.height };
