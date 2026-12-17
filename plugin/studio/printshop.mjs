// This function is copied intact into an offline browser document by preview().
// Distances in the set are per 1,000 units on the short side. Only the planner
// supplies page poses, contacts, routes and camera samples, even when seeking.
export function printshop(canvas, plan) {
  const { scene, lanes, direction } = plan;
  const { ground, paper, accent } = scene.style;
  const relay = direction === 'switchboard', overflow = direction === 'overflow';
  const pixels = Math.min(canvas.width, canvas.height) / 1000;
  const W = canvas.width / pixels, H = canvas.height / pixels;
  const project = ([x, y]) => [x * W, y * H];
  const object = kind => project(scene.objects.find(o => o.kind === kind).at);
  const [dx, dy] = object('desk'), [sx, sy] = object('stamp');
  const [mx, my] = object('imprint');
  const key = plan.frames[0].pages[0]?.id;
  const tau = 2 * Math.PI;
  let ctx = canvas.getContext('2d', {alpha: false});
  function at(x, y, angle = 0, size = 1) {
    ctx.save();
    ctx.translate(x, y);
    if (angle) ctx.rotate(angle);
    if (size !== 1) ctx.scale(size, size);
  }
  function pop() { ctx.restore(); }
  function gradient(g, colors) {
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function linear(x1, y1, x2, y2, ...colors) {
    return gradient(ctx.createLinearGradient(x1, y1, x2, y2), colors);
  }
  function glow(x, y, r, ...colors) {
    return gradient(ctx.createRadialGradient(x, y, 0, x, y, r), colors);
  }
  function finish(fill, stroke, weight, path) {
    if (fill) { ctx.fillStyle = fill; if (path) ctx.fill(path); else ctx.fill(); }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      if (path) ctx.stroke(path); else ctx.stroke();
    }
  }
  function box(x, y, w, h, fill, radius = 0, stroke, weight = 1) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, radius);
    finish(fill, stroke, weight);
  }
  function oval(x, y, w, h, fill, stroke, weight = 1) {
    ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, tau);
    finish(fill, stroke, weight);
  }
  function disc(x, y, r, fill, stroke, weight) { oval(x, y, r, r, fill, stroke, weight); }
  function shape(d, fill, stroke, weight = 1) { finish(fill, stroke, weight, new Path2D(d)); }
  function line(x, y, u, v, stroke, weight = 1) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(u, v); finish(null, stroke, weight);
  }
  function shade(x, y, w, h, alpha = .8) {
    at(x, y);
    ctx.scale(w, h);
    ctx.globalAlpha *= alpha;
    box(-1, -1, 2, 2, glow(0, 0, 1, '#080704', '#080704a0', '#08070400'));
    pop();
  }
  function brass(x, y, w, h) {
    return linear(x, y, x + w, y + h, '#845128', '#f9db91', '#c98a46', '#694222', '#e2ad65');
  }
  function screw(x, y, r = 5) {
    disc(x, y + r * .3, r + 1, '#181813');
    disc(x, y, r, brass(x - r, y - r, 2 * r, r));
    line(x - r * .52, y + r * .32, x + r * .52, y - r * .32, '#342517', r * .27);
  }
  // Repeatable surface grain. No frame-order-dependent randomness.
  function random(seed) {
    return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  }
  function raster(width, height) {
    const image = document.createElement('canvas');
    image.width = width; image.height = height;
    return image;
  }
  const fleck = raster(320, 320);
  {
    const ink = fleck.getContext('2d');
    const dots = ink.createImageData(fleck.width, fleck.height);
    const rng = random(91);
    for (let i = 0; i < dots.data.length; i += 4) {
      const tone = rng() < .5 ? 0 : 255;
      dots.data.set([tone, tone, tone, Math.floor(27 * rng())], i);
    }
    ink.putImageData(dots, 0, 0);
  }
  const grain = ctx.createPattern(fleck, 'repeat');
  // Flat artwork is drawn only once at print resolution. Keep shadows with
  // the relevant plate, not with the moving camera.
  function plate(w, h, density, draw) {
    const source = raster(Math.ceil(w * density), Math.ceil(h * density));
    const output = ctx;
    ctx = source.getContext('2d');
    ctx.scale(density, density);
    ctx.translate(w / 2, h / 2);
    ctx.lineCap = ctx.lineJoin = 'round';
    draw();
    ctx = output;
    return (x = 0, y = 0) => ctx.drawImage(source, x - w / 2, y - h / 2, w, h);
  }

  // Both the contact and the final plate use exactly this dry-ink die.
  const seal = plate(220, 220, 4, () => {
    at(0, 0, -.12);
    disc(0, 0, 96, null, accent, 7.5);
    disc(0, 0, 85, null, accent, 2.2);
    disc(0, 0, 66, null, accent, 3);
    for (let i = 0; i < 40; i++) {
      at(0, 0, i * tau / 40);
      if (i % 10 === 0) shape('M0 -82 L2 -78 L7 -76 L2 -74 L0 -69 L-2 -74 L-7 -76 L-2 -78 Z', accent);
      else line(0, -78.5, 0, -73, accent, 3);
      pop();
    }
    shape('M-51 -3 L-39 -16 L-14 8 L40 -35 L51 -22 L-16 38 Z', accent);
    // Missing ink in the rubber face is present on both impressions.
    ctx.globalCompositeOperation = 'destination-out';
    const rng = random(71);
    for (let i = 0; i < 3900; i++) {
      ctx.globalAlpha = .25 + rng() * .75;
      const r = rng() ** 4;
      oval(rng() * 204 - 102, rng() * 204 - 102, .18 + 1.2 * r, .1 + .55 * r, '#000');
    }
    pop();
  });
  function impression(x, y, radius) {
    at(x, y, 0, radius / 100); seal(); pop();
  }
  function endPlate() {
    box(-W, -H, W * 3, H * 3, paper);
    box(-W, -H, W * 3, H * 3, linear(0, 0, W, H, '#fff8d777', '#faffff00', '#ad794642'));
    const rng = random(172);
    for (let i = 0; i < 2300; i++) {
      const x = rng() * W, y = rng() * H;
      line(x, y, x + rng() * 10 - 5, y + rng() * 6 - 3, '#79533024', .35 + rng() * 1.2);
    }
    impression(mx, my, 302);
  }

  function stationery(lead, variant) {
    return plate(210, 258, 3.7, () => {
      const rng = random(94 + variant);
      const rule = '#827b68';
      const edge = lead ? 'M-60 -79 H39 L60 -58 V78 H-60 Z' : 'M-60 -79 H60 V78 H-60 Z';
      ctx.shadowColor = '#08060099';
      ctx.shadowBlur = 29; ctx.shadowOffsetX = 15; ctx.shadowOffsetY = 21;
      shape(edge, '#85613d');
      ctx.shadowColor = 'transparent';
      at(0, -2);
      shape(edge, paper, '#fff7dd', .8);
      shape(edge, linear(-56, -80, 37, 85, '#fffdeb80', '#ffda9900', '#eda96319', '#865a332f'));
      ctx.save();
      ctx.clip(new Path2D(edge));
      for (let i = 0; i < 1350; i++) {
        const x = -60 + rng() * 120, y = -79 + rng() * 157;
        line(x, y, x - 1 + rng() * 3, y + rng() * 2, i % 3 ? '#854c271f' : '#fffce88a', .18 + rng() * .34);
      }
      for (let i = 0; i < 18; i++) {
        disc(-59.5, -73 + i * 8.45, 1.2, '#ad916c');
        disc(-60, -73 + i * 8.45, 1.2, '#534530');
      }
      pop();
      line(-50, -72, -50, 71, '#a674562b', 1);
      if (lead) {
        shape('M39 -79 L37 -55 Q48 -54 60 -58 Z', '#66512b62');
        shape('M39 -79 L39 -58 L60 -58 Z', linear(39, -58, 49, -70, '#fffce6', '#d1b997', '#f9e8c7'), '#fffceb', .6);
      }
      const color = lead ? accent : '#2d4b4a';
      disc(-33, -57, 11.3, color);
      if (!lead) disc(-33, -57, 6, paper);
      // A printed form with a deliberately blank seal well, no lettering.
      box(-15, -64, 43, 4, '#233333');
      for (let i = 0; i < 2; i++) box(-15, -55 + i * 4, 32 - 10 * i, 1.7, '#655b48');
      line(-44, -39, 47, -39, '#34352e', 1.8);
      for (let i = 0; i < 3; i++) {
        box(-44, -31 + 13 * i, 6, 6, null, .2, rule, .9);
        box(-34, -31 + 13 * i, 14 + rng() * 9, 1.5, rule);
        box(-34, -27 + 13 * i, 8 + rng() * 10, .9, rule);
      }
      disc(14, 3, 26, null, '#c0ab855c', 1);
      disc(14, 3, 23, null, '#c0ab855c', .6);
      for (let i = 0; i < 3; i++) {
        box(-44, 12 + 6 * i, 13 + rng() * 12, 1.4, '#aa9776');
      }
      line(-44, 37, 47, 37, rule, .8);
      for (let x = -44; x < -12; x += 1.5 + rng() * 1.7) box(x, 46, .4 + rng() * 1.1, 14, '#45443b');
      line(0, 61, 47, 61, '#86785f', .75);
      shape('M4 59 Q21 37 13 49 Q8 61 20 54 T22 58 Q22 60 31 55 L43 54', null, '#273b40', 1.05);
      if (!lead) box(42, -79, 10, 18, variant % 2 ? '#ab8050' : '#537771');
      pop();
    });
  }
  const hero = stationery(true, 0);
  const stock = [stationery(false, 1), stationery(false, 2)];
  const laneIndex = new Map(lanes.map((lane, i) => [lane.id, i]));
  function sheet(p) {
    const lead = p.id === key;
    const [x, y] = project(p.at);
    at(x, y, p.angle * Math.PI / 180, p.scale);
    if (overflow && !lead) {
      shade(0, 59, 87, 56);
      for (let i = 4; i > 0; i--) {
        at(i * -2, i * 4, -.016 * i);
        box(-60, -79, 120, 158, i % 2 ? '#d9b780' : '#eacf9d', .5, '#715336', .8);
        pop();
      }
    }
    (lead ? hero : stock[laneIndex.get(p.lane) % 2])();
    if (overflow && !lead) {
      shape('M-60 65 Q3 82 60 63 L60 81 Q3 88 -60 76 Z', '#28211577');
      shape('M-60 63 Q3 75 60 61 L60 69 Q3 84 -60 72 Z', linear(0, 62, 0, 81, '#fffbe5', '#f6e2bd', '#b2956a'));
      shape('M-60 64 Q3 78 60 63', null, '#fff8db', 1.4);
    }
    if (p.stamped) impression(0, 0, 39);
    pop();
  }

  const laneSize = Math.min(1, 5 / lanes.length);
  const stop = scene.events.find(e => e.verb === 'stop').hit;
  const reveal = scene.events.find(e => e.verb === 'reveal').hit;
  const lamp = plate(120, 120, 3, () => {
    disc(0, 0, 60, glow(0, 0, 60, '#ffac2899', '#ff811c66', '#ff550000'));
    disc(0, 0, 19, '#150e08', '#bb8a46', 3);
    disc(0, 0, 15, glow(-4, -5, 20, '#fffeed', '#ffe095', '#ff981b', '#c94a10'));
    oval(-5, -7, 6, 3.5, '#fff9de');
  });
  const hopper = plate(228, 182, 3, () => {
    shade(0, 19, 115, 72);
    box(-92, -48, 184, 87, '#100f0b', 17, '#503c25', 3);
    box(-92, -55, 184, 80, linear(0, -54, 0, 36, '#7f967e', '#36504b', '#172926'), 16, '#b4b28e', 1.5);
    box(-80, -24, 160, 38, '#111711', 9, '#d2b475', 2);
    box(-72, -18, 144, 24, linear(0, -18, 0, 6, '#986637', '#f1c886', '#986637', '#2a241b'), 5);
    box(-65, -3, 130, 7, '#100e0a', 2);
    screw(-76, -38); screw(76, -38);
    if (!relay) {
      for (let i = -4; i <= 4; i++) line(i * 8 - 3, -33, i * 8 + 3, -45, '#111810', 3);
    }
  });
  function floor() {
    box(-W, -H, 3 * W, 3 * H, ground);
    box(-W, -H, 3 * W, 3 * H, glow(W * .34, H * .25, H, '#45655bba', '#3b514d88', '#08090800'));
    // The track starts under a slotted feeder. The opening move catches
    // its housing overhead before we descend to the desk.
    for (const lane of lanes) {
      const [x, y] = project(lane.path[0]);
      at(x, y, 0, laneSize);
      box(-76, -900, 152, 900, linear(-76, 0, 76, 0, '#161e1d', '#46534b', '#1b2726'), 9, '#181f1f', 8);
      for (const side of [-1, 1]) {
        line(57 * side, -895, 57 * side, -21, '#5e6754', 4);
        line(62 * side, -895, 62 * side, -21, '#151b17', 3);
      }
      for (let i = 1; i < 6; i++) {
        const y = -i * 100;
        box(-68, y - 8, 136, 12, linear(0, y - 8, 0, y + 4, '#44524b', '#222b28'), 3);
        for (const side of [-1, 1]) screw(59 * side, y - 3, 3);
      }
      pop();
    }
    box(-W, -H, 3 * W, H, linear(0, -420, 0, 0, '#0d120ffa', '#0d1212aa', '#0d121200'));
    // Small registration holes and board seams move at set scale.
    for (let x = 0; x < W; x += 96) {
      for (let y = 0; y <= H; y += 96) disc(x, y, 1.6, '#a9cfbc32');
    }
    for (const x of [30, W - 30]) {
      line(x, -H, x, 2 * H, '#cfbd7e25', 2);
      line(x + 6, -H, x + 6, 2 * H, '#141a14', 2);
      for (let y = 130; y < H; y += 426) screw(x, y, 5);
    }
  }
  function rails(frame) {
    const paths = lanes.map(lane => {
      const path = new Path2D();
      const points = lane.path.map(project);
      const [[x, y]] = points;
      path.moveTo(x, y);
      const socketY = project(lane.socket)[1];
      path.lineTo(x, socketY);
      const bend = new Path2D();
      bend.moveTo(x, socketY);
      for (const p of points.slice(3, -1)) bend.lineTo(...p);
      return {path, bend, x, y, socketY};
    });
    // The path's centreline is exactly the planner's polyline, including its
    // corners. Progress on the belt is a change in material, not path geometry.
    const width = (overflow ? 154 : relay ? 39 : 118) * laneSize;
    function stroke(path, size, color) { finish(null, color, size, path); }
    for (const {bend} of paths) {
      // Each guide tapers into a narrow brass lead, so the separate
      // approaches stay countable as they reach the same desk.
      for (const [size, color] of [[33, '#080e0e'], [29, '#bc904f'], [24, '#1b231e'], [8, '#516459']]) {
        stroke(bend, (relay ? .5 : 1) * size * laneSize, color);
      }
    }
    for (const [extra, color] of [[16, '#080e0d8c'], [8, '#a48651'], [5, '#544a38'], [0, '#1e2927']]) {
      for (const {path} of paths) stroke(path, width + extra * laneSize, color);
    }
    const travel = Math.min(frame.f, stop);
    for (const [index, {x, y, socketY, path}] of paths.entries()) {
      const lit = index === 0 || frame.open > (index - .5) / lanes.length;
      const channel = linear(x - width / 2, 0, x + width / 2, 0, '#0e1718', '#34423f', '#34413e', '#28302e', '#0e1616');
      stroke(path, width, channel);
      ctx.save();
      ctx.setLineDash(relay ? [7, 10] : [2, 23]);
      ctx.lineDashOffset = -travel * 5;
      ctx.lineCap = 'butt';
      stroke(path, width - 12 * laneSize, '#ffffff18');
      ctx.restore();
      at(x, y, 0, laneSize);
      const length = (socketY - y) / laneSize;
      if (relay) {
        for (const sign of [-1, 1]) {
          line(57 * sign, -22, 57 * sign, length, '#090d0e', 9);
          line(57 * sign - 1, -22, 57 * sign - 1, length, '#af7648', 4);
          line(57 * sign - 2, -22, 57 * sign - 2, length, '#ffcc88', 1);
        }
      } else {
        for (const sign of [-1, 1]) {
          const edge = sign * (overflow ? 83 : 64);
          const trim = brass(edge - 4, 0, 8, 0);
          box(edge - 4, 0, 8, length, trim);
          for (let t = 70; t < length; t += 165) {
            box(edge - 7, t, 14, 34, '#211c12', 3);
            box(edge - 7, t, 14, 30, brass(edge, t, 1, 28), 3);
            screw(edge, t + 15, 4);
          }
        }
      }
      hopper();
      if (relay) {
        if (lit) lamp(0, -39);
        else disc(0, -39, 17, '#462c18', '#b78643', 2);
      }
      if (overflow) {
        for (const side of [-1, 1]) {
          const edge = 83 * side;
          box(edge - 10, length - 260, 20, 318, '#765637', 7, '#352b1e', 2);
          box(edge - 10, length - 259, 20, 310, brass(edge - 10, 0, 20, 0), 7);
        }
      }
      at(0, length);
      box(-78, -18, 156, 60, '#101915', 14, '#0e1614', 4);
      box(-78, -22, 156, 55, linear(0, -22, 0, 34, '#61786a', '#263833', '#1a2320'), 14, '#c9a967', 1.5);
      for (const i of [-1, 1]) screw(65 * i, 5);
      if (!relay) {
        box(-49, -5, 98, 19, '#0a1412', 5, '#9e854a', 1);
        box(-44, 0, 88, 9, frame.f < stop ? '#c8ae72' : accent, 2);
      }
      pop();
      pop();
    }
  }
  function barriers(frame) {
    // Raised stop bars sit just beyond the bottom corners of the waiting pages.
    for (const lane of lanes) {
      const [x, y] = project(lane.socket);
      at(x, y, 0, laneSize);
      if (relay) {
        const lampY = 86;
        if (frame.f >= stop) lamp(0, lampY);
        else disc(0, lampY, 17, '#362711', '#ac854f', 3);
      } else if (frame.f >= stop) {
        box(-74, 70, 148, 21, '#060907aa', 6);
        box(-73, 70, 146, 15, linear(0, 70, 0, 84, '#ffd9a9', accent, '#9c2416'), 5);
        screw(-64, 77, 4.5); screw(64, 77, 4.5);
      }
      pop();
    }
  }

  const deskWidth = .68 * W, deskHeight = .172 * H;
  const halfW = deskWidth / 2, halfH = deskHeight / 2;
  const padX = sx - dx, padY = sy - dy;
  const cast=plan.frames[0].operators;
  const humanScale = cast?.[0].scale ?? Math.min(1, H / 1450);
  const [seatX,seatY] = cast?project(cast[0].at):[dx - Math.max(0, W - H) * .14,dy + H * .198];
  const switchX = (relay ? -.282 : -.15) * W, switchY = -.005 * H;
  const bench = plate(deskWidth + 110, deskHeight + 125, 2.8, () => {
    ctx.shadowColor = '#000b'; ctx.shadowBlur = 74; ctx.shadowOffsetX = 32; ctx.shadowOffsetY = 49;
    box(-halfW, -halfH, deskWidth, deskHeight + 18, '#351f13', 24);
    ctx.shadowColor = 'transparent';
    box(-halfW, -halfH, deskWidth, deskHeight + 13, linear(-halfW, 0, halfW, 0, '#5d301d', '#b0753e', '#532818'), 18);
    box(-halfW, -halfH, deskWidth, deskHeight, linear(-halfW, -halfH, halfW, halfH, '#cc965c', '#995624', '#88472a', '#ac6c3e'), 19, '#ffce91', 2);
    const rng = random(67);
    for (let i = 0; i < 610; i++) {
      const x = (rng() - .5) * (deskWidth - 25);
      const y = (rng() - .5) * (deskHeight - 12);
      line(x, y, Math.min(halfW - 8, x + rng() * 176), y + rng() * 2, i % 2 ? '#2d140d44' : '#ffd29134', .4 + rng() * 1.5);
    }
    box(12 - halfW, 12 - halfH, deskWidth - 24, deskHeight - 24, null, 12, '#572e1a', 2);
    box(15 - halfW, 15 - halfH, deskWidth - 30, deskHeight - 30, null, 12, '#d9a765', 2);
    for (const i of [-1, 1]) for (const j of [-1, 1]) screw(i * (halfW - 24), j * (halfH - 24), 6);
    // Leather blotter and brass bosses. The feed and out tray share one top.
    const w = .54 * W;
    box(-w / 2, 24 - halfH, w, deskHeight - 48, linear(-230, -140, 210, 147, '#395852', '#203934', '#122522'), 13, '#44281a', 4);
    box(6 - w / 2, 30 - halfH, w - 12, deskHeight - 60, null, 9, '#cba564', 1.5);
    ctx.setLineDash([4, 5]);
    box(10 - w / 2, 34 - halfH, w - 20, deskHeight - 68, null, 8, '#cba5647a', 1);
    ctx.setLineDash([]);
    at((overflow ? .12 : .17) * W, -.01 * H);
    box(-75, -89, 150, 186, '#150f0a8c', 6);
    box(-75, -93, 150, 181, linear(-100, -90, 110, 100, '#453824', '#664123', '#352415'), 7, '#bb8548', 3);
    box(-69, -86, 138, 167, null, 4, '#dab96c', 1);
    pop();
    // The struck surface, left empty when the accepted page clears it.
    at(padX, padY);
    disc(0, 3, 67, '#180e0b', '#130f0a', 3);
    disc(0, 0, 65, brass(-53, -42, 100, 95));
    disc(0, 0, 58, '#17211d', '#0e0d09', 1.5);
    disc(0, 0, 49, null, '#85714b', 1.3);
    for (let i = 0; i < 4; i++) {
      at(0, 0, tau * i / 4); line(0, -34, 0, -53, '#bea274', 2); pop();
    }
    pop();
    // A fountain pen and ribbed brass cap in the far groove.
    at((relay ? 1 : -1) * (halfW - 43), 0, .03, Math.min(1, H / 1500));
    box(-6, -100, 18, 204, '#2913088c', 6);
    box(-8, -102, 16, 192, linear(-8, 0, 8, 0, '#0c1a1a', '#46605a', '#101817'), 6);
    for (const y of [-88, -39, -31, 74]) box(-9, y, 18, 4, brass(-9, 0, 18, 0), 2);
    shape('M-8 82 H8 L0 106 Z', '#dfc585');
    line(-3, -84, -3, -52, '#eeb766', 3);
    pop();
  });

  function consoleSwitch(frame) {
    at(dx + switchX, dy + switchY);
    if (relay) {
      // Separate sockets route across the desk to the same switch.
      for (const [index, lane] of lanes.entries()) {
        const [x, y] = project(lane.socket);
        const path = new Path2D();
        const pin = 72 * ((index + .5) / lanes.length - .5);
        const fromX = x - dx - switchX, fromY = y - dy - switchY + 86 * laneSize;
        path.moveTo(fromX, fromY);
        const routeY = fromY + 20 + (index + .3) * 20 * laneSize;
        path.bezierCurveTo(fromX, routeY, fromX, routeY, fromX - 18, routeY);
        path.lineTo(pin + 17, routeY);
        path.quadraticCurveTo(pin, routeY, pin, routeY + 23);
        path.lineTo(pin, -36);
        for (const [size, color] of [[15, '#0f0c09'], [10, '#b77a38'], [3, '#fcd39b']]) {
          finish(null, color, size, path);
        }
      }
    }
    shade(8, 10, 88, 106);
    if (relay) {
      box(-48, -64, 96, 128, '#080c0e', 10, brass(-50, -70, 80, 124), 5);
      box(-20, -40, 40, 80, '#383c35', 19, '#bd9653', 2);
      line(0, 6, 0, frame.f < stop ? -31 : 29, '#efcb7e', 10);
      const y = frame.f < stop ? -31 : 29;
      disc(0, y, 18, glow(-6, y - 7, 23, '#fff2c3', accent, '#773124'));
    } else {
      // Open ink pad on a hinge.
      box(-53, -63, 106, 149, '#151616', 13, '#0a0f0e', 5);
      box(-51, -68, 102, 112, '#3f3f33', 13, brass(-50, -50, 100, 92), 3);
      box(-43, -60, 86, 96, linear(-44, -71, 43, 41, '#6b2417', '#b23926', '#722016'), 12, '#210f0a', 3);
      disc(0, -13, 32, null, '#5b1b1377', 4);
      box(-42, 50, 84, 12, brass(-42, 0, 84, 1), 4);
      box(-21, 64, 42, 17, '#535142', 3, '#d3aa68', 2);
    }
    pop();
  }

  function clerk(frame, person) {
    if (frame.reveal <= 0) return;
    const live = Math.max(0, frame.f - reveal);
    const [px,py]=person?project(person.at):[seatX,seatY];
    at(px, py, 0, humanScale);
    ctx.globalAlpha = Math.min(1, 2 * frame.reveal);
    shade(20, 47, 300, 256);
    // Curved back of the office chair, lapels, bent arms and bright cuffs.
    box(-150, -55, 300, 247, '#241e17', 97, '#37281c', 15);
    box(-145, -66, 285, 246, '#734128', 93, '#a96e42', 5);
    const wool = linear(-97, -69, 115, 138, '#ddb165', '#b37236', '#663a28');
    shape('M-121 137 Q-169 63 -139 21 Q-119 -10 -77 -19 H78 Q123 -8 142 27 Q166 69 123 142 Q-1 200 -121 137Z', wool, '#60331d', 4);
    shape('M-67 2 L0 156 L65 4 Z', '#ebe3cb');
    shape('M-20 40 H22 L10 72 L23 118 L0 157 L-20 119 L-9 71 Z', accent);
    shape('M-68 -4 L-95 38 L-67 49 L-81 66 L-13 146 Z M68 -4 L95 38 L67 49 L81 66 L13 146 Z', '#85502c');
    shape('M98 52 Q157 117 193 5 L198 -132 L128 -133 L115 -12 Q126 4 98 52Z', wool, '#382016', 3);
    line(138, -10, 141, -92, '#e0a55e', 4);
    shape('M127 -105 L194 -95 L194 -133 L130 -141 Z', '#f8eccc');
    if (person && person!==cast[0]) {
      box(132,-167,54,51,'#f5ae6e',17);
      box(128,-135,62,22,'#f8eccc',5);
    }
    // One little upward glance and blink after the camera has settled.
    const blink = Math.min(1, Math.abs(live - 37) / 3);
    const glance = Math.min(1, Math.max(0, (live - 8) / 8)) - Math.min(1, Math.max(0, (live - 42) / 9));
    at(0, -45 - 3 * glance, -.056 + .045 * glance);
    shade(5, 19, 147, 150);
    const skin = linear(-96, -66, 68, 106, '#ffdc9b', '#e99a61', '#a4492b');
    for (const s of [-1, 1]) {
      oval(s * 86, 3, 21, 26, '#d98b57', '#4c2418', 3);
      oval(s * 90, 3, 9, 11, '#a54d2a');
    }
    box(-85, -109, 170, 203, skin, 77, '#462719', 4);
    shape('M-85 9 C-115 -58 -84 -116 -55 -120 C-22 -163 61 -130 75 -98 Q88 -91 105 -99 Q102 -79 85 -69 Q98 -37 85 3 L72 -7 Q67 -60 44 -65 Q-9 -35 -59 -54 Q-72 -51 -72 -18 Z', linear(-87, -114, 84, -45, '#523124', '#2d211e', '#120f0f'));
    shape('M-76 -78 Q-45 -138 39 -112 M-59 -79 Q-17 -78 38 -100', null, '#7e5239', 4);
    for (const s of [-1, 1]) {
      oval(s * 54, 30, 20, 10, '#cd512f66');
      line(s * 23, -43, s * 58, -35, '#4e291c', 8);
      const x = s * 41;
      disc(x, 0, 33, '#ffe3b9ac', '#201c17', 7);
      oval(x + glance * 6, -5, 8, 13 * blink + 1, '#1c1916');
      if (blink > .6) disc(x - 2 + glance * 6, -9, 2, '#fff9df');
      shape(s < 0 ? 'M-65 -9 Q-61 -22 -48 -25' : 'M17 -9 Q21 -22 34 -25', null, '#fffad7bd', 4);
    }
    line(-8, -4, 8, -4, '#211c18', 6);
    shape('M-1 3 Q-17 29 1 25 L10 22', '#cd7146', '#a45533', 3);
    shape('M0 37 Q-19 21 -38 47 Q-18 56 0 45 Q15 56 39 47 Q26 23 0 37', '#36221b');
    oval(2, 63, 10, 6, '#562a21');
    pop();
    pop();
  }
  function hands(frame) {
    if (!frame.stamp.visible) return;
    const [x, y] = project(frame.stamp.at);
    const gripX = x - 10 * humanScale;
    const gripY = y + 153 * humanScale;
    // The hand follows the seal even before its owner comes into view.
    // Keep both endpoints attached when the same stage is framed in 16:9.
    const elbow = new Path2D();
    const shoulderX = seatX - 111 * humanScale;
    elbow.moveTo(shoulderX, seatY + 22 * humanScale);
    elbow.bezierCurveTo(shoulderX - 62 * humanScale, seatY + 58 * humanScale,
      gripX + 5 * humanScale, gripY + 60 * humanScale, gripX, gripY);
    finish(null, '#462516', 73 * humanScale, elbow);
    finish(null, linear(gripX, gripY, shoulderX, seatY + 36,
      '#c98b4b', '#a96b33', '#774324'), 68 * humanScale, elbow);
    for (const side of [-1, 1]) {
      if (side > 0 && frame.reveal <= 0) continue;
      if (side < 0) at(gripX, gripY, -.08, humanScale);
      else {
        at(seatX + 159 * humanScale, seatY - 125 * humanScale, .06, humanScale);
        ctx.globalAlpha = Math.min(1, 2 * frame.reveal);
      }
      shade(6, 8, 58, 67);
      box(-27, -42, 54, 61, '#cc774c', 23);
      for (let i = 0; i < 4; i++) {
        const y = -48 - (i === 1 ? 6 : 0);
        box(-27 + i * 14, y, 14, 38, linear(0, y, 0, -14, '#ffbf7f', '#d67a47'), 7, '#9e512e', 1);
      }
      box(-30, -4, 61, 28, '#ece2ca', 5, '#bfa77b', 2);
      screw(18, 11, 3);
      pop();
    }
  }
  function press(frame) {
    if (!frame.stamp.visible) return;
    const [x, y] = project(frame.stamp.at);
    const lift = 1 - frame.stamp.press;
    at(x, y, 0, humanScale);
    shade(5 + 17 * lift, 4 + 9 * lift, 97 + 18 * lift, 81, .98);
    // Thick rubber foot, turned brass barrel and enamel handle. Collapse
    // the gap to the shadow at contact and lift the handle clear on release.
    disc(0, 0, 54, '#351511', '#270d09', 2);
    disc(0, -3, 51, '#74221a', '#e97049', 2);
    const rim = brass(-55, -50, 109, 95);
    for (let i = 0; i < 3; i++) disc(0, 2 + i * 4, 53, rim, '#4f301a', 1.2);
    disc(0, 10, 45, '#654225', '#f5c97c', 2);
    disc(0, 10, 39, '#2b2019', '#a8783d', 3);
    at(0, 6, .1 * lift);
    box(-22, -6, 44, 55, brass(-22, 0, 44, 0), 11);
    box(-28, 26, 56, 17, brass(-28, 0, 56, 0), 6, '#3b2411', 2);
    const enamel = linear(-34, 22, 34, 22, '#6d2415', accent, '#ff8660', '#be3321', '#57150f');
    const squish = 1 - frame.stamp.press * .16;
    ctx.scale(1, squish);
    shape('M-22 35 Q-13 60 -35 77 C-66 116 -15 139 22 124 Q58 107 35 77 Q12 58 22 35 Z', enamel, '#631808', 2);
    oval(0, 97, 43, 34, glow(-16, 77, 51, '#ffab78', accent, '#9e2716', '#6c1b0c'), '#5d1308', 1.5);
    oval(-17, 80, 10, 5, '#ffd0a8aa');
    pop();
    pop();
  }
  return frame => {
    ctx.setTransform(pixels, 0, 0, pixels, 0, 0);
    ctx.lineJoin = ctx.lineCap = 'round';
    at(W / 2, H / 2, 0, frame.camera.zoom);
    const [x, y] = project(frame.camera.at);
    ctx.translate(-x, -y);
    if (frame.imprint) {
      endPlate();
    } else {
      floor();
      rails(frame);
      if (cast) for (const person of cast) clerk(frame,person);
      else clerk(frame);
      bench(dx, dy);
      consoleSwitch(frame);
      for (let i = frame.pages.length - 1; i >= 0; i--) {
        const p = frame.pages[i];
        if (p.scale > 0) sheet(p);
      }
      barriers(frame);
      for (const fleck of frame.flecks??[]) {
        const [fx,fy]=project(fleck.at);
        at(fx,fy,fleck.angle*Math.PI/180,fleck.scale);
        box(-6,-2.5,12,5,'#efbe69',1);
        box(-6,-2.5,12,1.5,'#ffecb5',1);
        pop();
      }
      press(frame);
      hands(frame);
      // Pool of warm light across the working surface. Broad soft-edged
      // diagonal shadows travel with the room as the camera backs away.
      const beam = linear(W * .13, H * .33, W * .86, H * .16,
        '#0e140e44', '#261e151e', '#ffe2ab15', '#ffedbd10', '#e9b76308', '#0d12102e', '#12161038');
      box(-W, -H, 3 * W, 3 * H, beam);
      box(-W, -H, 3 * W, 3 * H,
        glow(dx, dy - 120, .65 * W, '#ffc77b10', '#ffc77b00', '#12120c0a'));
      if (frame.reveal > 0) {
        ctx.globalAlpha = frame.reveal;
        box(-W, -H, 3 * W, 3 * H, glow(dx, dy + 125, 795,
          '#fff1cb14', '#ffd68c0a', '#05111120', '#06101032'));
      }
    }
    pop();
    const lens = glow(W * .47, H * .45, Math.hypot(W, H) * .59,
      '#160d0000', '#160d0000', '#160d000a', frame.imprint ? '#61381425' : '#05060595');
    box(0, 0, W, H, lens);
    ctx.resetTransform();
    ctx.globalAlpha = frame.imprint ? .69 : .45;
    box(0, 0, canvas.width, canvas.height, grain);
    ctx.globalAlpha = 1;
  };
}
