// piece: place-table
// name: A work table at night, seen low as a landscape
// does: Builds a whole place from shipped art: a dark ruled work table seen low so it reads as a landscape, a dark room behind it with one lamp beam from the upper right, a paper relief map lying on the table with a winding path over four plateaus, a cream paper model standing on each plateau (an observatory, a greenhouse, a clock tower, a theatre), a stepped plinth at the far end for the thing the passage arrives at, and soft paper things at the lens's edge. It comes with seven camera stations, from a low opening view down the table to a wide view from high on the right.
// use it for: a passage that travels from one idea to the next and arrives at one thing: each landmark a step, the plinth the place where the last thing stands, the map's path the way between them; start here, then put the passage's own pages and screens in it
// level: world
// job: establish-place; support: move-camera, add-depth
// provides: environment: place; floor: ground; light: key; camera: travel; depth: parallax; depth: shadow
// works with: piece-place, piece-place-things, piece-place-states, piece-place-flight, piece-place-enter
// renderer: classic
// data: places/table.json
// cost: 0.099 s/frame, its proof comp's 240 frames at 1080 x 1920, Classic 3D, including encoding to an H.264 movie, 2026-12-12, an Apple silicon laptop; the second run 0.019 s/frame from the cache
// call: PCS.placeTable({ name, duration, replace, art, slots, setting, things })
// option name, duration, replace: the comp's name (default 'PLACE table'), its length in seconds and whether to rebuild an earlier one of that name, as PCS.place takes them
// option art: { <slot id>: path } swaps any slot's image for another of the same kind, keeping the slot's other fields (a missing file is a flat card and a warning). A cut-out (a landmark, the base, a near thing) keeps the shipped art's foot row and height, which fit only the shipped image, and warns: dress it with slots instead
// option slots: { <slot id>: { file, at, width, height, foot, top, surface, lit, keep } }: any of a slot's fields laid over the data's for this build (the data is not changed). For another cut-out give file with its own foot and top (its last and first opaque rows) and the height it should stand, e.g. slots: { 'landmark-1': { file: '/path/to/tower.png', foot: 2010, top: 64, height: 520 } }; at moves it (the stations do not follow), as [x, z] or on the map, { on: 'map', px: [x, y] }, a pixel of the map's image (dx, dz move it from there)
// option setting: { ground, backdrop, lamp, ambient, vignette }: laid over the data's setting, key by key (setting: { backdrop: { z: 7200 } }); a backdrop slot given other art of any pixel size covers the same width as the shipped one
// option things: false builds the setting (ground, backdrop, lamp) and returns the stations, with no map, landmarks, plinth or near things
// returns: { pl, things, stations }: pl as PCS.place returns it; things by slot id ('map' is placeLie's { layer, point }, the rest their layers); stations by id, { eye, look, focus }, ready for PCS.placeFlight
// art ground: a dark graphite drafting table with a faint pale ruled grid, seen from directly above; JPEG 1024 x 1024, opaque, tileable; tiled 3 x 3 at 2560 a tile, its middle at [0, 1800], shown at 0.7 of its brightness; prompt form: ground from above
// art backdrop: a dark empty room at night, one soft warm-white lamp beam falling from the upper right through faint dust, the lower third dark; JPEG 1080 x 1920, opaque; hung behind the table at z 7000, its middle at x -1730, y 3500 and 11340 wide (scale 1050, a percent of 1080 px) so the beam falls across the upper frame from the low opening view and the wall still fills the wide view, at 0.65 of its brightness, taking no light; prompt form: backdrop
// art map: a paper relief map from above, layered cut paper with thin pale contour lines, four flat cream plateaus along one winding pale path from the bottom edge to the top; JPEG 1140 x 2016, opaque; lying on the table 1680 wide, its bottom edge (plateau 1's end) near the lens at [0, 2000], its top edge at z 4971, keeping 0.4 of its own colour and shown at 0.8 of its brightness, so its unlit parts read as graphite and its plateaus and path as cream where the lamp falls; prompt form: lying thing
// art landmark-1: a cream paper model of a domed observatory with a telescope, lit from the upper right; PNG 820 x 804, transparent; standing on the map's nearest plateau at [-230, 2650], 430 high from its foot at row 793; prompt form: object cut-out
// art landmark-2: a cream paper model of a glass greenhouse with a gabled roof; PNG 820 x 724, transparent; on the second plateau at [245, 3332], 380 high from row 714; prompt form: object cut-out
// art landmark-3: a cream paper model of a tall clock tower with a pointed roof; PNG 279 x 820, transparent; on the third plateau at [-416, 3951], 620 high from row 813; prompt form: object cut-out
// art landmark-4: a cream paper model of a columned theatre with steps; PNG 820 x 649, transparent; on the farthest plateau at [259, 4510], 330 high from row 639; prompt form: object cut-out
// art base: a three-tier cream paper plinth, its top flat for something to stand on; PNG 820 x 614, transparent; past the map's far end at [0, 5050], 470 high from row 603, its surface row 80 (the middle row of its top face, rows 11 to 150); prompt form: object cut-out
// art near-left: a short stack of cream index cards seen close and low; PNG 820 x 470, transparent; at the opening view's lower left at [-360, 900], 250 high from row 460, shown at 0.6 of its brightness, no shadow; prompt form: near prop
// art near-right: a dark graphite pencil lying at an angle, a cream band near its end; PNG 820 x 315, transparent; at the opening view's lower right at [360, 1020], 220 high from row 307, at 0.6, no shadow; prompt form: near prop
// station open: eye [0, -400, 200], look [0, -250, 2600]: low over the near table, the near things soft at the frame's edges, the map and its landmarks rising ahead like a landscape, the lamp's beam crossing the wall behind from the upper right
// station landmark-1: eye [-120, -640, 1350], look [-230, -150, 2650]: the observatory on the nearest plateau, whole, from a little above, the path running on behind it
// station landmark-2: eye [140, -640, 2030], look [245, -150, 3332]: the greenhouse on the second plateau
// station landmark-3: eye [-250, -760, 2600], look [-416, -260, 3951]: the clock tower on the third plateau, a little higher for its height
// station landmark-4: eye [150, -620, 3210], look [259, -140, 4510]: the theatre on the farthest plateau, the plinth beyond it
// station far: eye [-80, -720, 3850], look [0, -510, 5050]: the plinth square on, with room above it for a page about 640 wide standing on its top (its lines high in the frame; the page's foot 49 px above the caption row [1130, 1250], its lines 44 px high)
// station wide: eye [820, -2850, 620], look [0, -260, 3300]: high on the right, the whole table at once: the map, the four landmarks in a line and the plinth at the end
// example:
//   var t = PCS.placeTable({ name: 'PLACE 1', duration: 6, replace: true });
//   var page = PCS.placeStand(t.pl, { name: 'page', src: pageComp, on: t.things.base, width: 640, lineHeight: 44 });   // standing on the plinth's top
//   t.stations.far.focus = page; t.stations.far.reads = page; t.things.page = page;
//   var seen = PCS.placeFraming(t.pl, t.stations, { page: page, base: t.things.base }, { row: [1130, 1250] });   // check seen.far.page: onScreen 1, underRow 0
//   PCS.placeDim(t.things.base, { lit: false, dim: 0.45 });   // captions run during far: the cream plinth fills their row (seen.far.base.underRow 0.67), so it is held dim; at 0.45 white captions over it read
//   PCS.placeFlight(t.pl, { stations: t.stations, things: t.things, legs: [{ to: 'open', arrive: 0, travel: 0 }, { to: 'landmark-1', arrive: 1.7, travel: 1.3 }, { to: 'far', arrive: 4.6, travel: 2.6 }] });
//   PCS.placeLine(t.pl, { name: 'route', points: [t.things.map.point(360, 1640), t.things.map.point(746, 313), [0, 4960]], t: 1.0, dur: 2.2 });
// note: this is an example place, built from places/table.json and the art in places/table/; read the data file (PCS.readPlace('table')) to see each slot's fields, and to make another place the same way (PCS.placeBuild(PCS.readPlace('<name>'), o)).
// note: for one cutaway beat with extruded objects use piece-room; a place is for a passage the camera travels through.
// note: the map's plateau middles, in its pixels, are (414, 1575), (736, 1112), (288, 692) and (746, 313), nearest first; t.things.map.point(u, v) gives the ground position of any pixel, to lay a route along its path.
// note: the plinth's top runs from row 11 of its art (461 up) to its front edge at row 150; stand a page on it with PCS.placeStand(t.pl, { on: t.things.base, ... }): its foot at the slot's surface, row 80, 4 in front of the plinth's face, with no contact shadow; behind: true stands it 4 behind, where the plinth hides it below its top edge. The proof's page is stood this way, and far frames it clear of the caption row. The legs from landmark-1 to far and from far to wide take 2.6 and 2.0 s: at 1.4 and 1.2 s they streak the clock tower as they pass it.
// note: the near things stand between the opening view and the map; from landmark-1 on they are behind the camera, and the wide view looks down past them.
// ---
PCS.need('place');
PCS.placeTable = function (o) {
  return PCS.placeBuild(PCS.readPlace('table'), o || {});
};
