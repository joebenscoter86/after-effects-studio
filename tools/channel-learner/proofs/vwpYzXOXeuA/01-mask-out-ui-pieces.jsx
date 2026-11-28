// Technique 1: cut a flat page screenshot into one layer per element, one mask per layer.
// VERIFY: MaskMode.NONE / MaskMode.ADD enum names exist and setValue on "ADBE Mask Mode" accepts them
// VERIFY: layer.property("ADBE Mask Parade").addProperty("ADBE Mask Atom") returns a mask; "ADBE Mask Shape" and "ADBE Mask Mode" match names
// VERIFY: the screen image path: args.art (full file) or args.artDir + "/screens/claude-tailor-answer.png"; the file is 2736 x 1578
// VERIFY: ImportOptions + app.project.importFile works on a PNG here, and comp.layers.add(footageItem) returns the layer
// VERIFY: P.effect(layer, "Checkerboard") display name; its "Color" property name and that Color is the square colour (not a base)
// VERIFY: layer.duplicate() returns the new layer, placed directly above the original
// VERIFY: layer.guideLayer = true on the grid layer is accepted (grid is off by default)
// VERIFY: Comp named "01 screen" (not "screen") so other proofs' scripts do not remove it
// ASSUMED: piece outlines read off the 2736 x 1578 screen by eye (see PIECES); the recipe gives no coordinates
// SUBSTITUTE: the viewer's transparency grid button -> a Checkerboard solid "viewer grid" under the pieces, on when args.solo is set
$.evalFile(args.prelude);

var GROUND = [25 / 255, 25 / 255, 25 / 255];
var artPath = args.art || (args.artDir + "/screens/claude-tailor-answer.png");

// Phone framing: the screen is scaled to fill the 1920 height and slid so the chat column is centred.
var S = 1920 / 1578;
var CX = 1004, CY = 789; // chat column centre, in screen pixels
function toComp(x, y) { return [(x - CX) * S + 540, (y - CY) * S + 960]; }

// Piece boxes in screen pixels: name, left, top, right, bottom
var PIECES = [
  ["prompt bubble", 721, 129, 1415, 448],
  ["used docs card", 592, 480, 1415, 647],
  ["answer opening", 598, 666, 1415, 776],
  ["compare and match", 598, 774, 1415, 1183],
  ["reply box", 592, 1403, 1415, 1568]
];

// Precomp holding the screen, framed for 9:16 (the tutorial's "screenshot")
var sc = P.freshComp("01 screen", 1080, 1920, 60, 4, GROUND);
var f = app.project.importFile(new ImportOptions(new File(artPath)));
var artFolder = app.project.items.addFolder("art 01"); f.parentFolder = artFolder;
var img = sc.layers.add(f);
img.name = "screen image";
P.tf(img, "ADBE Anchor Point").setValue([CX, CY]);
P.tf(img, "ADBE Position").setValue([540, 960]);
P.tf(img, "ADBE Scale").setValue([S * 100, S * 100]);

var c = P.freshComp("01 mask out ui pieces", 1080, 1920, 60, 4, GROUND);
var base = c.layers.add(sc);
base.name = "TECH piece";

// One mask per piece on the first layer, all set to None first (do not duplicate before this)
var i, j, m, mp, sh, a, b, v;
for (i = 0; i < PIECES.length; i++) {
  base.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
  m = base.property("ADBE Mask Parade").property(i + 1);
  m.name = "Mask " + PIECES[i][0];
  sh = new Shape();
  a = toComp(PIECES[i][1], PIECES[i][2]);
  b = toComp(PIECES[i][3], PIECES[i][4]);
  sh.vertices = [[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]];
  sh.closed = true;
  base.property("ADBE Mask Parade").property(i + 1).property("ADBE Mask Shape").setValue(sh);
  base.property("ADBE Mask Parade").property(i + 1).maskMode = MaskMode.NONE;
}

// One layer per mask: duplicate, then leave exactly one mask on Add
var layers = [base];
for (i = 1; i < PIECES.length; i++) {
  layers.push(base.duplicate());
}
for (i = 0; i < layers.length; i++) {
  layers[i].name = "TECH piece " + PIECES[i][0];
  layers[i].property("ADBE Mask Parade").property(i + 1).maskMode = MaskMode.ADD;
}

// Viewer grid stand-in, bottom of the stack, off unless a solo piece is asked for
var grid = P.solid(c, "viewer grid", [1, 1, 1], 1080, 1920);
var ck = P.effect(grid, "Checkerboard");
ck.property("Color").setValue([0.6, 0.6, 0.6, 1]);
grid.moveToEnd();
grid.enabled = false;
grid.guideLayer = true;

// Optional: show one piece alone on the grid (the recipe's check)
if (args.solo !== undefined) {
  grid.enabled = true;
  for (i = 0; i < layers.length; i++) layers[i].enabled = (i === args.solo);
}
return { comp: c.name, id: c.id, layers: c.numLayers, pieces: PIECES.length };
