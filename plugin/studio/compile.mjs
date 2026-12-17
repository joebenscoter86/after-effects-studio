// Offline compiler for the 2D printshop. The native side accepts geometry and
// integer-frame keys, never expressions, callbacks or user-supplied scripts.
import {createHash} from 'node:crypto'
import {isDeepStrictEqual} from 'node:util'
import {plan as rebuild} from './plan.mjs'

const round = n => Math.round(n * 10000) / 10000
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const clean = value => JSON.parse(JSON.stringify(value, (_, n) => typeof n === 'number' ? round(n) : n))

// Adjacent primitives using one ink share a native vector group. Art is in
// painter's order, in units of 1/1000 of the short side, like printshop.mjs.
function drawing() {
  const parts = []
  function add(color, width, primitive) {
    const last = parts.at(-1)
    if (last && last[0] === color && last[1] === width) last[2].push(primitive)
    else parts.push([color, width, [primitive]])
  }
  const box = (x, y, w, h, color, radius = 0, stroke = 0) => add(color, stroke, ['r', x, y, w, h, radius])
  const oval = (x, y, rx, ry, color, stroke = 0) => add(color, stroke, ['e', x, y, rx, ry])
  const disc = (x, y, r, color, stroke = 0) => oval(x, y, r, r, color, stroke)
  const path = (points, color, width = 0) => add(color, width, ['p', points])
  const line = (x, y, X, Y, color, width = 1) => path([[x, y], [X, Y]], color, width)
  function screw(x, y, r = 5) {
    disc(x, y + 1, r + 1, '#151611')
    disc(x, y, r, '#dba860')
    line(x - r / 2, y + r / 3, x + r / 2, y - r / 3, '#413325', 1.5)
  }
  return {parts, box, oval, disc, path, line, screw}
}

// One editable die for the imprint on the approved form and the isolated tag.
function impression(g, size, color) {
  const polar = (degrees, radius, offset = 0) => {
    const a = (degrees - 7) * Math.PI / 180
    return [(radius * Math.sin(a) + offset * Math.cos(a)) * size,
      (offset * Math.sin(a) - radius * Math.cos(a)) * size]
  }
  for (const [r, width] of [[96, 7.5], [85, 2.2], [66, 3]]) g.disc(0, 0, r * size, color, width * size)
  for (let i = 0; i < 40; i++) if (i % 10)
    g.path([polar(i * 9, 78.5), polar(i * 9, 73)], color, 3 * size)
  for (let i = 0; i < 4; i++) g.path([[82,0],[78,2],[76,7],[74,2],[69,0],[74,-2],[76,-7],[78,-2]]
    .map(([r, x]) => polar(i * 90, r, x)), color)
  g.path([[-51,-3],[-39,-16],[-14,8],[40,-35],[51,-22],[-16,38]]
    .map(([x, y]) => polar(0, -y, x)), color)
}

function form({paper, accent}, lead, overflow) {
  const {parts, path, box, line, disc} = drawing()
  box(-57, -75, 127, 164, '#070e0d44', 5)
  box(-56, -72, 120, 156, '#0b100f66', 2)
  if (overflow && !lead) for (let i = 4; i; i--)
    box(-60 - i * 2, -79 + i * 4, 120, 158, i % 2 ? '#d9b780' : '#895e37')
  const edge = lead ? [[-60,-81],[39,-81],[60,-60],[60,76],[-60,76]] : [[-60,-81],[60,-81],[60,76],[-60,76]]
  path(edge.map(([x,y]) => [x,y+2]), '#af8960')
  path(edge, paper)
  line(-59, -80, 38, -80, '#fffcef', 1)
  if (lead) {
    path([[39,-81],[36,-55],[60,-60]], '#82624480')
    path([[39,-81],[39,-60],[60,-60]], '#d5b992')
    path([[39,-81],[40,-63],[60,-60]], '#fff5d9')
  } else box(42,-81,10,18,'#648783')
  for (let i = 0; i < 18; i++) disc(-59.6, -75 + 8.45*i, 1.2, '#574734')
  line(-50,-74,-50,69,'#b5875e50')
  disc(-33,-59,11.3,lead ? accent : '#2d4b4a')
  if (!lead) disc(-33,-59,6,paper)
  box(-15,-66,43,4,'#233333')
  box(-15,-57,32,1.7,'#665d4a')
  box(-15,-53,22,1.7,'#665d4a')
  line(-44,-41,47,-41,'#34352e',1.8)
  for (let i = 0; i < 3; i++) box(-44,-33+13*i,6,6,'#827b68',.2,.9)
  for (let i = 0; i < 3; i++) {
    box(-34,-33+i*13,20-i*2,1.5,'#827b68')
    box(-34,-29+i*13,10+i*3,.9,'#827b68')
    box(-44,10+i*6,15+i*4,1.4,'#827b68')
  }
  for (const r of [23,26]) disc(14,1,r,'#c0ab8590',.7)
  line(-44,35,47,35,'#827b68',.8)
  line(0,59,47,59,'#827b68',.8)
  for (let i = 0; i < 14; ++i) box(-44+i*2.3,44,.45+(i*5%7)*.16,14,'#403e37')
  path([[4,57,0,0,13,-17],[13,47,3,-5,-4,10],[21,53,-8,5,7,-4],[23,56,-4,4,3,-1],[43,52]],'#23373a',1.1)
  return parts
}

function track(length, direction) {
  const {parts, box, line, screw, disc} = drawing()
  const relay = direction === 'switchboard', edge = direction === 'overflow' ? 83 : 64
  box(-76,-length-900,152,900,'#192724',9)
  box(-64,-length-900,128,900,'#33423b',9)
  for (let i=1;i<=6;i++) box(-68,-length-i*100,136,12,'#15211e',3)
  box(-edge-6,-length,2*edge+12,length,'#0b1716')
  box(-edge+5,-length,2*edge-10,length,'#273532')
  box(-edge+16,-length,2*edge-32,length,'#32413d')
  for (let y=-length+20; y<0; y+=25) line(-edge+10,y,edge-10,y,'#cedbc921',2)
  for (const s of [-1,1]) {
    const x = edge*s
    line(x,-length-870,x,-length,'#687561',3)
    box(x-4,-length,8,length,'#805631')
    box(x-3,-length,4,length,'#cca569')
    box(x-3,-length,1.2,length,'#fce3a1')
    for (let y=-length+70; y < -34; y+=165) {
      box(x-7,y,14,34,'#181a13',3)
      box(x-7,y,14,29,'#b48249',3)
      box(x-6,y+1,12,6,'#e7be78',3)
      screw(x,y+14,4)
    }
  }
  const y = -length
  box(-92,y-48,184,87,'#0b1210',17)
  box(-92,y-55,184,80,'#7d9680',16)
  box(-91,y-51,182,75,'#354f46',15)
  box(-89,y-27,178,50,'#213933',15)
  box(-80,y-24,160,38,'#101713',9)
  box(-72,y-18,144,24,'#966437',5)
  box(-71,y-16,142,8,'#f4ca88',5)
  box(-65,y-3,130,7,'#0e1310',2)
  for (const s of [-1,1]) screw(s*76,y-38)
  if (relay) {
    disc(0,y-39,19,'#111e18')
    disc(0,y-39,15,'#ffac44')
    disc(-4,y-44,6,'#fff8bf')
  } else for (let i=-4;i<=4;i++) line(i*8-3,y-33,i*8+3,y-45,'#111810',3)
  box(-78,-18,156,60,'#0b1211',14)
  box(-78,-22,156,55,'#b9975d',14)
  box(-77,-21,154,53,'#384e44',14)
  box(-76,-13,152,44,'#263a31',13)
  box(-49,-5,98,19,'#0a1412',5)
  box(-44,0,88,9,'#c8ae72',2)
  screw(-65,5); screw(65,5)
  return parts
}

function bench(w, h, pad, overflow) {
  const {parts, box, disc, line, screw} = drawing()
  const a = .34*w, b = .086*h
  box(9-a,16-b,2*a,2*b+14,'#070a0999',24)
  box(-a,18-b,2*a,2*b,'#351f13',24)
  box(-a,12-b,2*a,2*b,'#80502f',20)
  box(-a,-b,2*a,2*b,'#bc7745',19)
  for (let i=1;i<65;i++) {
    const y = -b+12+i*(2*b-24)/65
    const x = (i*317%541)/541*(2*a-128)-a+11
    line(x,y,x+32+i*41%82,y+1,'#60311955',i%3+.5)
  }
  box(12-a,12-b,2*a-24,2*b-24,'#5f311c',12,2)
  box(15-a,15-b,2*a-30,2*b-30,'#d9a765',12,1.6)
  for (const s of [-1,1]) for (const t of [-1,1]) screw(s*(a-24),t*(b-24),6)
  box(-.27*w,24-b,.54*w,2*b-48,'#142d29',13)
  box(7-.27*w,31-b,.54*w-14,2*b-62,'#cba564',9,1.5)
  box(11-.27*w,35-b,.54*w-22,2*b-70,'#243d35',9)
  const tray = (overflow ? .12 : .17)*w
  box(tray-75,-93-.01*h,150,184,'#533822',7)
  box(tray-69,-86-.01*h,138,167,'#dab96c',4,1.7)
  const [x, y] = pad
  disc(x,y,67,'#281c10'); disc(x,y,65,'#d6a763'); disc(x,y,58,'#1a211e')
  disc(x,y,49,'#786951',1.5)
  line(x-52,y,x+52,y,'#a38e5d',1); line(x,y-52,x,y+52,'#a38e5d',1)
  const ink = -.15*w
  box(ink-53,-68,106,149,'#121616',13)
  box(ink-51,-73,102,112,'#785833',13)
  box(ink-43,-65,86,96,'#983323',12)
  disc(ink,-18,32,'#6f281e',3)
  box(ink-42,45,84,12,'#dbad6a',4)
  box(ink-21,59,42,17,'#5c5944',3)
  box(35-a,-102,16,192,'#172321',6)
  for (const y of [-88,-39,-31,74]) box(34-a,y,18,4,'#c09956',2)
  return parts
}

function clerk(accent) {
  const {parts, box, oval, disc, path, line, screw} = drawing()
  box(-150,-55,300,247,'#241e17',97)
  box(-145,-66,285,246,'#734128',93)
  oval(0,63,146,108,'#b57336')
  path([[-67,2],[0,156],[65,4]],'#ebe3cb')
  path([[-20,40],[22,40],[10,72],[23,118],[0,157],[-20,119],[-9,71]],accent)
  for (const s of [-1,1]) path([[68*s,-4],[95*s,38],[67*s,49],[81*s,66],[13*s,146]],'#85502c')
  path([[98,52,0,0,59,65],[193,5,-36,112],[198,-132],[128,-133],[115,-12]],'#c68d49')
  line(138,-10,141,-92,'#e0a55e',4)
  hand(159,-125,{box,screw})
  oval(5,-26,113,119,'#38180955')
  for (const s of [-1,1]) {
    oval(s*86,-42,21,26,'#d98b57')
    oval(s*90,-42,9,11,'#a54d2a')
  }
  box(-87,-156,174,207,'#3e2118',78)
  box(-85,-154,170,203,'#e89b63',77)
  box(-81,-150,159,180,'#f6b775',72)
  path([[-85,-36,0,0,-30,-67],[-55,-165,-29,4,33,-43],[75,-143,-14,-32],[105,-144],
    [85,-114],[85,-42],[72,-52],[44,-110,0,0,-53,30],[-59,-99],[-72,-63]],'#271c1a')
  path([[-76,-123,0,0,31,-60],[39,-157,-84,-26]],'#855239',4)
  for (const s of [-1,1]) {
    oval(s*54,-15,20,10,'#ce532966')
    line(s*23,-88,s*58,-80,'#4e291c',8)
    disc(s*41,-45,36,'#201c17')
    disc(s*41,-45,29,'#ffe3b9')
    path([[s*41-24,-54,0,0,4,-13],[s*41-7,-70]],'#fffad7',4)
  }
  line(-8,-49,8,-49,'#211c18',6)
  path([[-1,-42,0,0,-16,26],[1,-20], [10,-23]],'#cd7146')
  path([[0,-8,0,0,-19,-16],[-38,2,19,-26,20,9],[0,0,-18,11,15,11],[39,2,-13,-24]],'#36221b')
  oval(2,18,10,6,'#562a21')
  return parts
}

function hand(x,y,{box,screw}) {
  box(x-27,y-42,54,61,'#cc774c',23)
  for (let i=0;i<4;i++) {
    const top=y-48-(i===1?6:0)
    box(x-27+i*14,top,14,38,'#a75332',7)
    box(x-26+i*14,top+1,12,30,'#ffba7a',6)
  }
  box(x-30,y-4,61,28,'#ece2ca',5)
  screw(x+18,y+11,3)
}

function stamp(accent) {
  const g = drawing()
  const {parts, oval, disc, box} = g
  oval(10,11,70,63,'#180f0766')
  disc(0,0,55,'#351511')
  disc(0,-3,51,'#af4823')
  disc(0,4,53,'#fee397')
  disc(0,10,53,'#93572c')
  disc(0,9,49,'#ebbd74')
  disc(0,10,43,'#52321d')
  disc(0,10,36,'#271c19')
  box(-22,0,44,61,'#af7540',11)
  box(-14,1,16,60,'#f7d696',8)
  box(-28,32,56,17,'#daaa61',6)
  oval(0,86,35,51,'#6a291b')
  oval(0,78,33,44,accent)
  oval(0,104,45,36,'#602718')
  oval(0,101,43,34,accent)
  oval(-16,87,13,6,'#fff4ccac')
  hand(-10,153,g)
  return parts
}

// Store the ends of each linear run only. Curved and spatial animation retains
// the sampled vertices needed at frame boundaries. AE receives one batch per property.
function trackKeys(rows) {
  return rows.filter((row, i) => !i || i === rows.length-1 || row.slice(1).some((n,j) =>
    Math.abs(2*n - rows[i-1][j+1] - rows[i+1][j+1]) > 1e-7))
}
function motion(states, read) {
  const rows = states.map(s => [s.f,...read(s)])
  if (rows.every(row => row.every((n,i) => !i || n===rows[0][i]))) return [rows[0]]
  return trackKeys(rows)
}

export function compile(plan, {root} = {}) {
  if (!isDeepStrictEqual(JSON.parse(JSON.stringify(rebuild(plan.scene))), JSON.parse(JSON.stringify(plan))))
    throw new TypeError('Stale or altered scene plan')
  const {scene, direction, frames, lanes, hits} = plan
  if (scene.world != null) throw new TypeError('Unsupported scene.world in the 2D printshop. Use PCS.placeBuild and the place flight adapter.')
  root ??= 'CR Studio • ' + scene.id + ' • ' + plan.hash.slice(0,10)
  if (typeof root !== 'string' || !root.trim() || root.length > 100 || /[\x00-\x1f]/.test(root))
    throw new TypeError('Expected an explicit, single-line root name')
  const {format, style, shots, revision} = scene
  const {width, height} = format
  const px = Math.min(width,height)/1000
  const w = width/px, h = height/px
  const stage = ([x,y]) => [x*w,y*h]
  const obj = Object.fromEntries(scene.objects.map(o => [o.kind,o]))
  const [dx,dy] = stage(obj.desk.at)
  const [sx,sy] = stage(obj.stamp.at)
  const people=frames[0].operators
  const human = people?.[0].scale ?? Math.min(1,h/1450)
  const seat = people ? stage(people[0].at) : [dx-Math.max(0,w-h)*.14,dy+h*.198]
  const feedScale = Math.min(1,5/lanes.length)
  const hit = verb => hits.find(event => event.verb === verb).f
  const cut = hit('hold'), impact = hit('stamp'), reveal = hit('reveal')
  const work = frames.slice(0,cut)
  const layers = [], art = {}, camera = 'studio/camera'
  const span = [0,cut]
  const layer = (id, name, design, at, scale=1, options={}) => {
    layers.push({id,name,art:design,parent:camera,span,position:[[0,...at]],scale:[[0,100*scale]],...options})
  }
  const warnings = ['2D vector set. Surface grain, gradients and blur are approximated.',
    'Word and sound markers only. No recorded dialogue or audio is attached.']
  layer(camera,'Camera • track and pullback',null,[0,0],1,{
    parent:null,
    position:motion(work,s=>[width*(.5-s.camera.at[0]*s.camera.zoom),height*(.5-s.camera.at[1]*s.camera.zoom)]),
    scale:motion(work,s=>[100*px*s.camera.zoom]),
  })
  const floor = drawing()
  floor.box(-w,-h,w*3,h*3,style.ground)
  for (let i=0;i<6;i++) floor.oval(w*.36,h*.34,w*(1.21-i*.16),h*(.85-i*.1),'#88c5ac12')
  for (const x of [30,w-30]) {
    floor.line(x,-h,x,h*2,'#cfbd7e33',2)
    floor.line(x+6,-h,x+6,h*2,'#141a14',2)
    for (let y=130;y<h;y+=426) floor.screw(x,y)
  }
  art.floor = floor.parts
  layer('studio/floor','Machinist’s bench','floor',[0,0])
  for (const [i,lane] of lanes.entries()) {
    const g = drawing()
    const points = lane.path.slice(2,-1).map(stage)
    for (const [width,color] of [[33,'#080e0e'],[29,'#bc904f'],[24,'#1b231e'],[8,'#516459']])
      g.path(points,color,width*feedScale)
    art['guide'+i] = g.parts
    layer(lane.id+'/guide','Brass lead '+(i+1),'guide'+i,[0,0])
  }
  const length = (lanes[0].socket[1]-lanes[0].path[0][1])*h/feedScale
  art.rail = track(length,direction)
  for (const [i,lane] of lanes.entries()) layer(lane.id,'Rail '+(i+1),'rail',stage(lane.socket),feedScale)
  const clerkId = obj.desk.id+'/clerk'
  const show = work.filter(s=>s.reveal>0)
  const clerkMotion = {span:[show[0].f,cut],opacity:motion(show,s=>[Math.min(100,200*s.reveal)])}
  art.clerk = clerk(style.accent)
  const eyes = drawing()
  for (const x of [-41,41]) {
    eyes.oval(x,-5,8,14,'#1c1916')
    eyes.disc(x-2,-9,2,'#fff9df')
  }
  art.eyes = eyes.parts
  for (const person of people??[{id:clerkId}]) {
    const at=person.at?stage(person.at):seat
    layer(person.id,'The approving clerk','clerk',at,human,clerkMotion)
    layer(person.id+'/eyes','A glance and blink','eyes',at,human,{...clerkMotion,
      position:motion(show,s=>{
        const age = s.f-reveal
        const unit = n=>Math.min(1,Math.max(0,n))
        const glance = unit((age-8)/8)-unit((age-42)/9)
        return [at[0]+6*glance*human,at[1]-(45+3*glance)*human]
      }),
      scale:motion(show,s=>[100*human,100*human*Math.max(.08,Math.min(1,Math.abs(s.f-reveal-37)/3))]),
    })
  }
  art.desk = bench(w,h,[sx-dx,sy-dy],direction==='overflow')
  layer(obj.desk.id,'Oak, leather and ink','desk',[dx,dy])
  art.form = form(style,true,false)
  art.stock = form(style,false,direction==='overflow')
  const hero = frames[0].pages[0].id
  const pages = new Map()
  for (const frame of work) for (const page of frame.pages) {
    if (!pages.has(page.id)) pages.set(page.id,[])
    pages.get(page.id).push({f:frame.f,...page})
  }
  for (const page of work.at(-1).pages.slice().reverse()) {
    const samples = pages.get(page.id)
    const keys = {span:[samples[0].f,cut],position:motion(samples,p=>stage(p.at)),
      scale:motion(samples,p=>[p.scale*100]),rotation:motion(samples,p=>[p.angle])}
    const isHero = page.id===hero
    layer(page.id,isHero?'01 • Folded request':'Waiting • '+page.id,isHero?'form':'stock',[0,0],1,keys)
    if (isHero) {
      const ink = drawing()
      impression(ink,.39,style.accent)
      art.approval = ink.parts
      layer(page.id+'/mark','One approval','approval',[0,0],1,{...keys,span:[impact,cut]})
    }
  }
  const bar = drawing()
  bar.box(-74,70,148,21,'#0e1311aa',6)
  bar.box(-73,70,146,15,style.accent,5)
  bar.box(-71,70,142,3,'#ffeec990',3)
  bar.screw(-64,77,4.5); bar.screw(64,77,4.5)
  art.barrier = bar.parts
  for (const [i,lane] of lanes.entries())
    layer(lane.id+'/barrier','Stop '+(i+1),'barrier',stage(lane.socket),feedScale,{span:[impact,cut]})
  const pressing = work.filter(s=>s.stamp.visible)
  if (scene.motion) {
    const scatter=drawing()
    scatter.box(-6,-2.5,12,5,'#efbe69',1)
    scatter.box(-6,-2.5,12,1.5,'#ffecb5',1)
    art.fleck=scatter.parts
    for (const fleck of frames[impact].flecks) {
      const samples=work.flatMap(frame=>{
        const pose=frame.flecks.find(p=>p.id===fleck.id)
        return pose?[{f:frame.f,...pose}]:[]
      })
      layer(fleck.id,'Loose brass shaving','fleck',[0,0],1,{
        span:[impact,samples.at(-1).f+1],position:motion(samples,p=>stage(p.at)),
        rotation:motion(samples,p=>[p.angle]),scale:motion(samples,p=>[100*p.scale]),
      })
    }
  }
  const handSpan = [pressing[0].f,cut]
  const shoulder = [seat[0]-111*human,seat[1]+22*human]
  const grip = s => [w*s.stamp.at[0]-10*human,h*s.stamp.at[1]+153*human]
  const sleeve = drawing()
  sleeve.line(0,0,0,100,'#462516',73*human)
  sleeve.line(0,0,0,100,'#ac6f38',68*human)
  sleeve.line(-10*human,5,-10*human,98,'#e2a153',4*human)
  art.sleeve = sleeve.parts
  const delta = s => grip(s).map((v,i)=>v-shoulder[i])
  layer(obj.desk.id+'/arm','Reaching sleeve','sleeve',shoulder,1,{span:handSpan,
    scale:motion(pressing,s=>[100,Math.hypot(...delta(s))]),
    rotation:motion(pressing,s=>[Math.atan2(-delta(s)[0],delta(s)[1])*180/Math.PI]),
  })
  art.seal = stamp(style.accent)
  layer(obj.stamp.id,'Seal • impact and return','seal',[0,0],human,{span:handSpan,
    position:motion(pressing,s=>stage(s.stamp.at))})
  const tag = drawing()
  tag.box(-w,-h,2*w,2*h,style.paper)
  impression(tag,3.02,style.accent)
  art.tag = tag.parts
  const last = {parent:null,span:[cut,format.frames],locked:true}
  layer(obj.imprint.id,'Locked • same imprint','tag',[width/2,height/2],px,last)
  if (scene.plate != null || scene.plates?.length) {
    warnings.push('Missing plate. A blockout label is visible in the comp.')
    layer('studio/blockout','BLOCKOUT - MISSING PLATE',null,[width*.05,height*.12],1,
      {parent:null,text:'BLOCKOUT - MISSING PLATE',span:[0,format.frames]})
  }
  const markers = new Map()
  function note(f, text) {
    if (!markers.has(f)) markers.set(f,[])
    markers.get(f).push(text)
  }
  for (const shot of shots) note(shot.span[0],'Shot '+shot.id)
  for (const word of scene.words) note(word.f,word.text)
  for (const event of hits) note(event.f,event.id+(event.cue?' / '+event.cue:''))
  const marks = [...markers].sort(([a],[b])=>a-b).map(([f,terms])=>({f,label:terms.join(' + ')}))
  const landmarks = []
  function point(f, id, at) {
    if (f<0 || f>=format.frames) return
    const camera = frames[f].camera
    const xy = at.map((n,i)=>(.5+(n-camera.at[i])*camera.zoom)*(i?height:width))
    landmarks.push({f,id,xy})
  }
  for (const f of [0,hit('feed'),Math.round(impact*.54),Math.round(impact*.714),shots[0].span[1]-1,
    impact,hit('stack')-1,hit('stack')+30,shots[2].span[0],Math.floor((shots[2].span[0]+reveal)/2),reveal,cut-1]) {
    const p = frames[f]?.pages.find(p=>p.id===hero)
    if (p) point(f,hero,p.at)
  }
  for (const f of [impact,hit('stack')-1,reveal]) point(f,obj.stamp.id,frames[f].stamp.at)
  for (const lane of lanes) point(reveal,lane.id,lane.socket)
  point(reveal,obj.desk.id,obj.desk.at)
  if (people) for (const person of people) point(reveal,person.id,person.at)
  else point(reveal,clerkId,[seat[0]/w,seat[1]/h])
  for (const f of [cut,format.frames-1]) point(f,obj.imprint.id,obj.imprint.at)
  const graph = clean({schema:1,root,sceneHash:plan.sceneHash,planHash:plan.hash,revision,format,direction,
    art,layers,shots,markers:marks,hits,landmarks,warnings})
  return {...graph,hash:digest(graph)}
}
