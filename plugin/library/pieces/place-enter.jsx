// piece: place-enter
// name: In from a stage to a place
// does: Joins a face card beat to a place: the stage's camera takes over from its drift and pushes into something dark on the stage until that dark fills the frame, the frame holds the ground's dark for a few frames, and the place opens. The stage and the place stay two comps, each with its own renderer, laid in one parent comp.
// use it for: going from the speaker's stage into a place a passage happens in; the cut into a place from a face card beat
// job: hand-over; support: establish-place, move-camera
// provides: transition: cut; camera: push
// works with: piece-stage, piece-place, piece-place-flight
// renderer: classic
// call: PCS.placeEnter(st, pl, { parent, name, t, toward, push, dark, into })
// option st: what PCS.stage returned
// option pl: what PCS.place returned (or the pl of a built place, as PCS.placeTable returns it)
// option parent: a comp to lay both in (default a new one, Classic 3D, the stage's size, the ground's colour, lasting to the place's end)
// option name: the new parent comp's name (default '<stage> into <place>')
// option t: when the push starts, in seconds (required); the stage layer starts at 0, so t is the same in the stage and the parent
// option toward: what the camera pushes into: a layer in the stage (the push ends square on its face, close enough that it covers the frame) or a stage position [x, y, z] (the push ends 40 px short of it, along the line from the camera)
// option push: seconds the push takes (default 0.55)
// option dark: seconds the dark holds (default 0.1, three frames at 30 fps; at another rate the same seconds); 0 for none
// option into: seconds into the place where it opens (default 0)
// returns: { parent, stageLayer, placeLayer, dark }: the parent comp, the stage's layer (it ends at t + push), the place's layer (it starts at t + push + dark) and the dark solid between them (null with dark 0)
// example:
//   var st = PCS.stage({ name: 'BEAT 4', duration: 3, replace: true });
//   var door = PCS.plate(st.comp, { name: 'door', w: 520, h: 760, round: 40, color: PCS.S.ground, pos: [540, 640, 0] });
//   var pl = PCS.place({ name: 'PLACE 1', duration: 6, replace: true });
//   PCS.placeFlight(pl, { stations: stations, legs: [{ to: 'far', arrive: 0, travel: 0 }, { to: 'near', arrive: 1.2, travel: 1.2 }] });
//   var en = PCS.placeEnter(st, pl, { name: 'BEAT 4 INTO PLACE 1', t: 2.0, toward: door, into: 0.25 });
// note: the stage side is Advanced 3D and stays so; the place and the parent are Classic. Neither nested comp's renderer is changed.
// note: what the camera pushes into must be dark and big enough to fill the frame square on; the piece makes no dark thing of its own on the stage. An opening in the ground's colour that takes no light (its Accepts Lights off) renders as the dark exactly, so the cut into the dark does not step; a lit dark plate renders lighter than the dark.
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
  var fr = sc.frameDuration; var k = sc.width / 1080;
  var snap = function (v) { return Math.round(v / fr) * fr; };
  var dflt = function (v, d) { return (v === undefined || v === null) ? d : v; };
  var t = o.t; var end = snap(t + dflt(o.push, 0.55)); var open = end + snap(dflt(o.dark, 0.1)); var into = dflt(o.into, 0);
  if (end - t < 2 * fr) { throw new Error('placeEnter: the push is shorter than two frames'); }
  if (end > sc.duration + 0.0005) { PCS.warnings.push('placeEnter: the push ends at ' + end + ' s, after the stage comp ends (' + sc.duration + ' s)'); }
  var arrive = end - fr;   // the last frame the stage shows
  var norm = function (v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  // where the camera is at t, before anything changes
  var CP = PCS.TG(cam).property('ADBE Position'); var CA = PCS.TG(cam).property('ADBE Anchor Point');
  var eye0 = CP.valueAtTime(t, false); var look0 = CA.valueAtTime(t, false);
  // where the push ends: square on the face of the layer, close enough that it covers the frame; or short of a point
  var zoom = cam.property('ADBE Camera Options Group').property('ADBE Camera Zoom').valueAtTime(arrive, false);
  var look1; var eye1;
  if (o.toward instanceof Array) {
    look1 = o.toward; var back = norm([eye0[0] - look1[0], eye0[1] - look1[1], eye0[2] - look1[2]]);
    eye1 = [look1[0] + back[0] * 40 * k, look1[1] + back[1] * 40 * k, look1[2] + back[2] * 40 * k];
  } else {
    var L = o.toward; if (L.containingComp.id !== sc.id) { throw new Error('placeEnter: toward "' + L.name + '" is not in the stage comp ' + sc.name); }
    var r = L.sourceRectAtTime(arrive, false); var cx = r.left + r.width / 2; var cy = r.top + r.height / 2;
    var sca = PCS.TG(L).property('ADBE Scale').valueAtTime(arrive, false);
    var w = r.width * Math.abs(sca[0]) / 100; var h = r.height * Math.abs(sca[1]) / 100;
    look1 = PCS.toWorld(L, [cx, cy, 0], arrive);
    var front = PCS.toWorld(L, [cx, cy, -100], arrive);   // a layer's face looks toward -z in its own space
    var n = norm([front[0] - look1[0], front[1] - look1[1], front[2] - look1[2]]);
    // the frame at distance D is width * D / zoom across; 0.8 of the face leaves room for its round corners
    var D = 0.8 * zoom * Math.min(w / sc.width, h / sc.height);
    eye1 = [look1[0] + n[0] * D, look1[1] + n[1] * D, look1[2] + n[2] * D];
  }
  // the push: takes the camera from wherever the drift has it at t, eases out of it and arrives fast
  var keyPush = function (p, from, to) {
    PCS.kfFrom(p, [[t, from], [arrive, to]]);
    var a = p.nearestKeyIndex(t); var b = p.nearestKeyIndex(arrive);
    AE.setEase(p, a, 70, 70);   // out of the drift with no jump
    var B = KeyframeInterpolationType.BEZIER; var LIN = KeyframeInterpolationType.LINEAR;
    p.setInterpolationTypeAtKey(b, LIN, B);   // into the dark at speed: the cut, not the camera, stops it
    if (p.isSpatial) {
      for (var j = a; j <= b; j++) { p.setSpatialAutoBezierAtKey(j, false); p.setSpatialTangentsAtKey(j, [0, 0, 0], [0, 0, 0]); }
    }
  };
  keyPush(CP, eye0, eye1); keyPush(CA, look0, look1);
  // a face card slides down off the frame in the push's first half
  var fc = null; try { fc = sc.layer('face card'); } catch (e) { fc = null; }
  if (fc) {
    var FP = PCS.TG(fc).property('ADBE Position'); var f0 = FP.valueAtTime(t, false);
    var fd = snap((end - t) / 2); PCS.kfFrom(FP, [[t, f0], [t + fd, [f0[0], f0[1] + 1400 * k]]]);
    PCS.hideAfter(fc, t + fd);
  }
  // the parent: both comps laid in it, with the dark between them
  var parent = o.parent;
  if (!parent) {
    parent = app.project.items.addComp(o.name || (sc.name + ' into ' + pl.comp.name), sc.width, sc.height, 1, Math.max(open + pl.comp.duration - into, end), 1 / fr);
    parent.bgColor = S.ground;
    parent.renderer = 'ADBE Advanced 3d';
    if (parent.renderer !== 'ADBE Advanced 3d') { throw new Error('placeEnter: the Classic 3D renderer did not take'); }
  }
  var sl = parent.layers.add(sc); sl.startTime = 0; sl.inPoint = 0; sl.outPoint = end;
  var dk = null;
  if (open - end > fr / 2) {
    dk = parent.layers.addSolid(S.ground, 'enter dark', parent.width, parent.height, 1); dk.inPoint = end; dk.outPoint = open;
  }
  var plL = parent.layers.add(pl.comp); plL.startTime = open - into; plL.inPoint = open;
  if (plL.outPoint > parent.duration + 0.0005) { PCS.warnings.push('placeEnter: the place runs past the end of ' + parent.name); }
  if (sc.renderer !== 'ADBE Calder') { PCS.warnings.push('placeEnter: the stage comp is not Advanced 3D (' + sc.renderer + ')'); }
  return { parent: parent, stageLayer: sl, placeLayer: plL, dark: dk };
};
