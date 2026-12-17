// Original, silent test of the single timing variable in study.mjs.
// Absolute samples let two exported plates be compared without browser timing.
export function exposure(plan, f) {
  if (!Number.isInteger(f) || f < 0 || f >= plan.format.frames) throw new RangeError('Frame outside this trial');
  function linear(keys, t, outside) {
    if (t < keys[0][0]) return outside ?? keys[0][1];
    if (t > keys.at(-1)[0]) return outside ?? keys.at(-1)[1];
    const i = keys.findIndex(([at]) => t <= at);
    if (!i) return keys[0][1];
    const [a,x] = keys[i-1], [b,y] = keys[i];
    return x + (y-x)*(t-a)/(b-a);
  }
  return {
    bottom: linear(plan.cover.bottom, f),
    light: linear(plan.pulse.keys, f - plan.pulse.at, 0) / 100
  };
}

// Canvas rendering in the plan's 1080 x 1920 stage. No external art or fonts.
export function lighthouse(ctx, plan, {bottom, light}) {
  function rect(x,y,w,h,color) {
    ctx.fillStyle = color;
    ctx.fillRect(x,y,w,h);
  }
  function disc(x,y,r,color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,2*Math.PI);
    ctx.fill();
  }
  function poly(points,color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.closePath();
    ctx.fill();
  }
  function gradient(y,end,...colors) {
    const g = ctx.createLinearGradient(0,y,0,end);
    colors.forEach((c,i) => g.addColorStop(i/(colors.length-1),c));
    return g;
  }
  const dark = '#0d2232', deep = '#142d40', gold = '#f3c589', white = '#f5ebd1', red = '#bf4937';
  ctx.save();
  rect(0,0,1080,1920,gradient(0,680,'#08142e','#214268','#926786','#e8a375'));
  for (let i=0;i<90;i++) disc((i*7381)%1080, (i*i*313)%455, 1+(i%6)/4,'#ffe8ce97');
  disc(289,304,89,'#fbd5a2');
  poly([[0,611],[131,560],[173,580],[348,504],[623,605],[800,562],[914,610],[1080,588],[1080,680],[0,680]],'#604860');
  poly([[0,654],[220,581],[552,660],[711,620],[812,665],[1080,632],[1080,680],[0,680]],'#283d55');
  rect(0,680,1080,1240,gradient(680,1920,'#658297','#2d5769','#1e4056','#08172c'));
  for (let i=0;i<410;i++) {
    const y = 683 + i*i/140;
    rect((i*1013)%1080,y,16+(i*419)%65,2+i/105,i%3 ? '#132b424e' : '#a6d4d543');
    if (i%4===0) rect(259+(i*983)%66,y,6+i%12,3,'#fed49c7a');
  }
  // The distant buoy sits on the horizon, to the right of the lamp.
  rect(977,659,6,36,dark);
  disc(980,657,6,red);
  poly([[956,678],[1004,678],[996,694],[965,694]],red);
  rect(948,695,69,4,'#b5d7d1');
  poly([[0,1523],[337,1356],[608,1381],[748,1493],[920,1520],[1080,1725],[1080,1920],[0,1920]],dark);
  poly([[0,1620],[180,1498],[390,1490],[860,1542],[664,1670],[340,1602],[0,1818]],'#1a3846');
  poly([[0,1890],[233,1664],[502,1767],[668,1660],[1080,1860],[1080,1920],[0,1920]],'#071527');
  // Tapering tower with painted bands and a permanent shadow on the right.
  poly([[414,830],[666,830],[739,1480],[341,1480]],white);
  for (const y of [956,1220]) {
    const s = (y-830)*73/650;
    poly([[414-s,y],[666+s,y],[680+s,y+128],[400-s,y+128]],red);
  }
  poly([[573,830],[666,830],[739,1480],[583,1480]],'#22204363');
  for (const y of [881,1130,1391]) {
    disc(520,y,23,deep);
    rect(497,y,46,65,deep);
    rect(511,y,5,46,'#9aa7a2');
  }
  rect(313,1477,452,23,'#735743');
  rect(308,1500,462,29,deep);
  rect(386,541,308,291,dark);
  rect(397,555,286,246,'#325163');
  for (const x of [403,450,622,671]) rect(x,555,8,246,deep);
  rect(378,812,324,23,dark);
  disc(540,680,74,'#172d39');
  disc(540,680,59,'#48656a');
  rect(331,834,418,22,deep);
  rect(331,798,418,8,dark);
  for (let x=331;x<750;x+=41) rect(x,799,7,41,dark);
  if (light > 0) {
    ctx.save();
    ctx.globalAlpha = light;
    const beam = ctx.createLinearGradient(540,680,1000,680);
    beam.addColorStop(0,'#ffe996');
    beam.addColorStop(1,'#ffd4698b');
    poly([[540,680],[1000,590],[1000,770]],beam);
    const glow = ctx.createRadialGradient(540,680,19,540,680,200);
    glow.addColorStop(0,'#fff2a8');
    glow.addColorStop(1,'#ff9b2400');
    disc(540,680,200,glow);
    disc(540,680,59,'#fff8ca');
    ctx.restore();
  }
  const [x,,w,h] = plan.cover.rect;
  rect(x,bottom-h,w,h,'#162c38');
  rect(x+8,bottom-h+8,w-16,h-16,'#b34530');
  for (let y=bottom-286;y<bottom-35;y+=34) {
    rect(x+16,y,w-32,25,'#8c392d');
    rect(x+16,y,w-32,4,'#f38b54');
  }
  rect(x+14,bottom-21,w-28,7,gold);
  for (const cx of [441,639]) rect(cx,0,8,Math.max(0,bottom-h),dark);
  ctx.restore();
}
