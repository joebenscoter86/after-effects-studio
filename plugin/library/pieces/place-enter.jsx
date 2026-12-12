// piece: place-enter
// name: In from a stage to a place
// does: Joins a face card beat to a place: the stage's camera takes over from its drift and pushes into a dark opening on the stage until that dark fills the frame, the frame holds the ground's dark for a few frames, and the place opens. The stage and the place stay two comps, each with its own renderer, laid in one parent comp: a new one, or the comp the stage is already a layer of. It makes the dark opening too.
// use it for: going from the speaker's stage into a place a passage happens in; the cut into a place from a face card beat
// job: hand-over; support: establish-place, move-camera
// provides: transition: cut; camera: push
// works with: piece-stage, piece-place, piece-place-flight
// renderer: classic
// call: PCS.placeEnter(st, pl, { parent, stageLayer, cutStage, name, t, toward, push, dark, into }); PCS.placeOpening(st, { name, at, on, offset, size, round, t, open })
// option st: what PCS.stage returned, or { comp, cam } for a stage PCS.stage did not make: comp, the stage comp; cam, its camera, or the null its camera rides (a null with no parent; the push then moves it along the camera's view without turning, so the target ends in the middle of the frame)
// option pl: what PCS.place returned (or the pl of a built place, as PCS.placeTable returns it)
// option parent: a comp to lay both in (default a new one, Classic 3D, the stage's size, the ground's colour, lasting to the place's end); an existing comp is not resized and its renderer is not changed
// option stageLayer: with parent, the stage already laid in it as a layer (a reel's main comp, say, the stage starting partway through, stretched or not): no comp is made and no stage layer laid; t, push, dark and into are the parent's times, and the push is keyed on the stage's camera at the matching stage times (the layer's start time and stretch are honoured; time remapping is refused). The dark and the place go just above that layer, so the place is one comp level under the parent
// option cutStage: false leaves the stage layer's out point where it was (default: it ends at the end of the push)
// option name: the new parent comp's name (default '<stage> into <place>')
// option t: when the push starts, in seconds in the parent (required); a stage layer it lays itself starts at 0, so t is then the same in the stage
// option toward: what the camera pushes into: a layer in the stage, as PCS.placeOpening makes it (the push ends square on its face, close enough that it covers the frame) or a stage position [x, y, z] (the push ends 40 px short of it, along the line from the camera)
// option at, on, offset: placeOpening, where the opening sits: at, a point [x, y, z] in the stage comp, facing the lens as an unrotated layer does; or on, a layer of the stage whose face it sits on (it is parented to it, a pixel in front, turned as it is), its middle moved by offset [x, y] in comp px (default [0, 0])
// option size, round: placeOpening, its width and height in comp px (default [520, 760]) and its corner radius (default 40)
// option t, open: placeOpening, when it starts to open, in seconds in the stage comp's own time (not a parent's), and the seconds it takes to scale open from nothing (default 0.2); no t: it is there from the start
// option push: seconds the push takes (default 0.55)
// option dark: seconds the dark holds (default 0.1, three frames at 30 fps; at another rate the same seconds); 0 for none
// option into: seconds into the place where it opens (default 0)
// returns: placeEnter { parent, stageLayer, placeLayer, dark }: the parent comp, the stage's layer (it ends at t + push unless cutStage is false), the place's layer (it starts at t + push + dark) and the dark solid between them (null with dark 0); placeOpening, the opening's layer (a shape layer, comment word 'place=opening'), what toward takes
// example:
//   var st = PCS.stage({ name: 'BEAT 4', duration: 3, replace: true });
//   var door = PCS.placeOpening(st, { at: [540, 640, 0], size: [520, 760], round: 40, t: 1.6 });
//   var t = PCS.placeTable({ name: 'PLACE 1', duration: 6, replace: true }); var pl = t.pl;
//   PCS.placeFlight(pl, { stations: t.stations, things: t.things, legs: [{ to: 'open', arrive: 0, travel: 0 }, { to: 'landmark-1', arrive: 1.3, travel: 1.3 }] });
//   var en = PCS.placeEnter(st, pl, { name: 'BEAT 4 INTO PLACE 1', t: 2.0, toward: door, into: 0.25 });
//   // or into a comp that already holds the stage as a layer, 12.4 s in: no comp made, the place laid just above the stage
//   var mainComp = PCS.findItem('MAIN');   // a reel's main comp, with BEAT 4 laid in it as a layer
//   var en2 = PCS.placeEnter({ comp: st.comp, cam: st.cam }, pl, { parent: mainComp, stageLayer: mainComp.layer('BEAT 4'), t: 14.0, toward: door, into: 0.25 });
// note: the stage side is Advanced 3D and stays so; the place and the parent are Classic. Neither nested comp's renderer is changed.
// note: what the camera pushes into must be dark and big enough to fill the frame square on. PCS.placeOpening makes it: in the ground's colour, taking no light (its Accepts Lights off) and no shadow, it renders as the dark exactly, so the cut into the dark does not step; a lit dark plate renders lighter than the dark.
// note: the push eases out of where the drift has the camera at t, so there is no jump, and arrives at speed on the last frame the stage shows: the cut to the dark stops it, not the camera. A face card on the stage slides down off the frame in the push's first half.
// note: the place should already be moving when it opens, or the cut out of the dark lands on a still frame: its first leg should be travelling at t + push + dark, which is 'into' seconds into the place (make its first move leave at 0 and pass into 0.2 to 0.3). This piece does not make the flight.
// note: times are snapped to whole frames, so the dark is a whole number of frames.
// note: leaving a place is a plain cut on a held frame; other ways in and out are added when proven.
// ---
PCS.need('stage'); PCS.need('place'); PCS.need('hide');
PCS.placeEnter = function (st, pl, o) {
  o = o || {}; var S = PCS.S; var sc = st.comp; var cam = st.cam;
  if (o.t === undefined || o.t === null) { throw new Error('placeEnter: t is required'); }
  if (!o.toward) { throw new Error('placeEnter: toward is required'); }
  if (!sc || !(sc instanceof CompItem) || !cam) { throw new Error('placeEnter: st is what PCS.stage returned, or { comp, cam }: the stage comp and its camera (or the null its view rides)'); }
  // a stage already laid in a comp: its layer's start time and stretch map the parent's time to the stage's
  var given = o.stageLayer || null; var parent = o.parent;
  if (given) {
    if (!parent) { throw new Error('placeEnter: stageLayer needs parent, the comp it is a layer of'); }
    if (given.containingComp.id !== parent.id) { throw new Error('placeEnter: stageLayer "' + given.name + '" is not a layer of ' + parent.name); }
    if (!given.source || given.source.id !== sc.id) { throw new Error('placeEnter: stageLayer "' + given.name + '" does not show the stage comp ' + sc.name); }
    if (given.timeRemapEnabled) { throw new Error('placeEnter: stageLayer "' + given.name + '" has time remapping on; the push needs its plain start time and stretch'); }
    if (!(given.stretch > 0)) { throw new Error('placeEnter: stageLayer "' + given.name + '" plays backwards (stretch ' + given.stretch + ')'); }
  }
  var start = given ? given.startTime : 0; var stretch = given ? given.stretch / 100 : 1;
  var local = function (v) { return (v - start) / stretch; };   // a parent time in the stage comp's time
  var fr = given ? parent.frameDuration : sc.frameDuration; var k = sc.width / 1080;
  var snap = function (v) { return Math.round(v / fr) * fr; };
  var dflt = function (v, d) { return (v === undefined || v === null) ? d : v; };
  var t = o.t; var end = snap(t + dflt(o.push, 0.55)); var open = end + snap(dflt(o.dark, 0.1)); var into = dflt(o.into, 0);
  if (end - t < 2 * fr) { throw new Error('placeEnter: the push is shorter than two frames'); }
  var arrive = end - fr;   // the last frame the stage shows, in the parent's time
  var tS = local(t); var arriveS = local(arrive);
  if (local(end) > sc.duration + 0.0005) { PCS.warnings.push('placeEnter: the push ends at ' + local(end) + ' s in the stage comp, after it ends (' + sc.duration + ' s)'); }
  var norm = function (v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  var dist = function (a, b) { return Math.sqrt(Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2) + Math.pow(a[2] - b[2], 2)); };
  // the camera the view is seen through: cam itself, or the camera that rides the null cam
  var rides = !(cam instanceof CameraLayer); var lens = cam;
  if (rides) {
    if (cam.parent) { throw new Error('placeEnter: the null "' + cam.name + '" the view rides has a parent; give the top null of the rig'); }
    lens = null;
    for (var ci = 1; ci <= sc.numLayers && !lens; ci++) {
      var CL = sc.layer(ci); if (!(CL instanceof CameraLayer)) { continue; }
      for (var up = CL.parent; up; up = up.parent) { if (up.index === cam.index) { lens = CL; break; } }
    }
    if (!lens) { throw new Error('placeEnter: no camera in ' + sc.name + ' rides "' + cam.name + '"'); }
  }
  var CP = PCS.TG(cam).property('ADBE Position'); var CA = rides ? null : PCS.TG(cam).property('ADBE Anchor Point');
  // where the camera is at t, before anything changes, and which way it looks
  var eye0 = rides ? PCS.toWorld(lens, [0, 0, 0], tS) : CP.valueAtTime(tS, false);
  var ahead = rides ? norm((function (a) { return [a[0] - eye0[0], a[1] - eye0[1], a[2] - eye0[2]]; })(PCS.toWorld(lens, [0, 0, 100], tS))) : null;
  var look0 = rides ? null : CA.valueAtTime(tS, false);
  // where the push ends: square on the face of the layer, close enough that it covers the frame; or short of a point.
  // A rig that rides a null only moves (it does not turn): it ends on the line it looks along, the target in the middle.
  var zoom = lens.property('ADBE Camera Options Group').property('ADBE Camera Zoom').valueAtTime(arriveS, false);
  var look1; var eye1;
  if (o.toward instanceof Array) {
    look1 = o.toward; var back = rides ? [-ahead[0], -ahead[1], -ahead[2]] : norm([eye0[0] - look1[0], eye0[1] - look1[1], eye0[2] - look1[2]]);
    eye1 = [look1[0] + back[0] * 40 * k, look1[1] + back[1] * 40 * k, look1[2] + back[2] * 40 * k];
  } else {
    var L = o.toward; if (L.containingComp.id !== sc.id) { throw new Error('placeEnter: toward "' + L.name + '" is not in the stage comp ' + sc.name); }
    var r = L.sourceRectAtTime(arriveS, false); var cx = r.left + r.width / 2; var cy = r.top + r.height / 2;
    // its face's size in the stage's space, parents and all
    var w = dist(PCS.toWorld(L, [r.left, cy, 0], arriveS), PCS.toWorld(L, [r.left + r.width, cy, 0], arriveS));
    var h = dist(PCS.toWorld(L, [cx, r.top, 0], arriveS), PCS.toWorld(L, [cx, r.top + r.height, 0], arriveS));
    look1 = PCS.toWorld(L, [cx, cy, 0], arriveS);
    var front = PCS.toWorld(L, [cx, cy, -100], arriveS);   // a layer's face looks toward -z in its own space
    var n = rides ? [-ahead[0], -ahead[1], -ahead[2]] : norm([front[0] - look1[0], front[1] - look1[1], front[2] - look1[2]]);
    // the frame at distance D is width * D / zoom across; 0.8 of the face leaves room for its round corners
    var D = 0.8 * zoom * Math.min(w / sc.width, h / sc.height);
    eye1 = [look1[0] + n[0] * D, look1[1] + n[1] * D, look1[2] + n[2] * D];
  }
  // the push: takes the camera from wherever the drift has it at t, eases out of it and arrives fast
  var keyPush = function (p, from, to) {
    PCS.kfFrom(p, [[tS, from], [arriveS, to]]);
    var a = p.nearestKeyIndex(tS); var b = p.nearestKeyIndex(arriveS);
    AE.setEase(p, a, 70, 70);   // out of the drift with no jump
    var B = KeyframeInterpolationType.BEZIER; var LIN = KeyframeInterpolationType.LINEAR;
    p.setInterpolationTypeAtKey(b, LIN, B);   // into the dark at speed: the cut, not the camera, stops it
    if (p.isSpatial) {
      for (var j = a; j <= b; j++) { p.setSpatialAutoBezierAtKey(j, false); p.setSpatialTangentsAtKey(j, [0, 0, 0], [0, 0, 0]); }
    }
  };
  if (rides) {
    var p0 = CP.valueAtTime(tS, false);
    keyPush(CP, p0, [p0[0] + eye1[0] - eye0[0], p0[1] + eye1[1] - eye0[1], p0[2] + eye1[2] - eye0[2]]);
  } else { keyPush(CP, eye0, eye1); keyPush(CA, look0, look1); }
  // a face card slides down off the frame in the push's first half
  var fc = null; try { fc = sc.layer('face card'); } catch (e) { fc = null; }
  if (fc) {
    var FP = PCS.TG(fc).property('ADBE Position'); var f0 = FP.valueAtTime(tS, false);
    var fd = snap((end - t) / 2); PCS.kfFrom(FP, [[tS, f0], [local(t + fd), [f0[0], f0[1] + 1400 * k]]]);
    PCS.hideAfter(fc, local(t + fd));
  }
  // the parent: both comps laid in it, with the dark between them, all above the stage's layer
  var made = 0;
  if (!parent) {
    parent = app.project.items.addComp(o.name || (sc.name + ' into ' + pl.comp.name), sc.width, sc.height, 1, Math.max(open + pl.comp.duration - into, end), 1 / fr);
    parent.bgColor = S.ground;
    parent.renderer = 'ADBE Advanced 3d';
    if (parent.renderer !== 'ADBE Advanced 3d') { throw new Error('placeEnter: the Classic 3D renderer did not take'); }
  }
  var sl = given;
  if (!sl) { sl = parent.layers.add(sc); sl.startTime = 0; sl.inPoint = 0; }
  if (o.cutStage !== false) { sl.outPoint = end; }
  var dk = null;
  if (open - end > fr / 2) {
    dk = parent.layers.addSolid(S.ground, 'enter dark', parent.width, parent.height, 1); dk.inPoint = end; dk.outPoint = open; dk.moveBefore(sl);
  }
  var plL = parent.layers.add(pl.comp); plL.startTime = open - into; plL.inPoint = open; plL.moveBefore(dk || sl);
  if (plL.outPoint > parent.duration + 0.0005) { PCS.warnings.push('placeEnter: the place runs past the end of ' + parent.name); }
  if (sc.renderer !== 'ADBE Calder') { PCS.warnings.push('placeEnter: the stage comp is not Advanced 3D (' + sc.renderer + ')'); }
  return { parent: parent, stageLayer: sl, placeLayer: plL, dark: dk };
};
// The dark opening a push goes into: a flat rounded card on the stage in the ground's colour that takes no light and
// casts and takes no shadow, so it renders as the ground's dark exactly (lesson 86). At a stage point, or on a layer's
// face (parented to it, a pixel in front, its size in comp px whatever the layer's scale). It scales open from nothing.
PCS.placeOpening = function (st, o) {
  o = o || {}; var S = PCS.S; var sc = st.comp || st; var k = sc.width / 1080;
  if (!o.at && !o.on) { throw new Error('placeOpening: give at, a point in the stage comp, or on, a layer it sits on'); }
  var size = o.size || [520 * k, 760 * k]; var round = (o.round === undefined || o.round === null) ? 40 * k : o.round;
  var L = sc.layers.addShape(); L.name = o.name || 'opening'; L.comment = 'place=opening';
  var c = L.property('ADBE Root Vectors Group').addProperty('ADBE Vector Group').property('ADBE Vectors Group');
  var rc = c.addProperty('ADBE Vector Shape - Rect');
  rc.property('ADBE Vector Rect Size').setValue(size); rc.property('ADBE Vector Rect Roundness').setValue(round);
  c.addProperty('ADBE Vector Graphic - Fill').property('ADBE Vector Fill Color').setValue(S.ground);
  L.threeDLayer = true;
  PCS.sp(L, PCS.MG, 'ADBE Accepts Lights', 0); PCS.sp(L, PCS.MG, 'ADBE Casts Shadows', 0); PCS.sp(L, PCS.MG, 'ADBE Accepts Shadows', 0);
  var T = PCS.TG(L); var full = [100, 100, 100];
  T.property('ADBE Anchor Point').setValue([0, 0, 0]);
  if (o.on) {
    var on = o.on; if (on.containingComp.id !== sc.id) { throw new Error('placeOpening: on "' + on.name + '" is not in the stage comp ' + sc.name); }
    var r = on.sourceRectAtTime(o.t || 0, false); var off = o.offset || [0, 0];
    L.parent = on; PCS.zero(L);
    var os = PCS.TG(on).property('ADBE Scale').value;
    full = [100 * 100 / (os[0] || 100), 100 * 100 / (os[1] || 100), 100];
    T.property('ADBE Position').setValue([r.left + r.width / 2 + off[0] * 100 / (os[0] || 100), r.top + r.height / 2 + off[1] * 100 / (os[1] || 100), -1]);
  } else { T.property('ADBE Position').setValue(o.at); }
  T.property('ADBE Scale').setValue(full);
  if (o.t !== undefined && o.t !== null) {
    var dur = (o.open === undefined || o.open === null) ? 0.2 : o.open;
    PCS.kf(T.property('ADBE Scale'), [[o.t, [0, 0, full[2]]], [o.t + dur, full]]);
  }
  return PCS.seat(sc, L);
};
