import {createHash} from 'node:crypto'
import {materials, validate} from './scene.mjs'
import {scatter, stamp as stroke, stack as register, operators} from './actions.mjs'

const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const mix = (a, b, t) => a + (b - a) * t
const between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)]
const progress = (f, a, b) => f >= b ? 1 : f <= a ? 0 : (f - a) / (b - a)
const smooth = t => t * t * (3 - 2 * t)
const ease = (f, a, b) => smooth(progress(f, a, b))
const pad = i => String(i + 1).padStart(2, '0')

// Paths are ordered polylines from the top of the feed through the socket to
// the stamp and desk. Interpolate these same segments for the travelling page.
function lanePaths(source, stamp, desk, direction) {
  const [x, y] = source.at
  const width = Math.min(0.64 + 0.04 * (source.count - 4), 1.8 * x, 1.8 * (1 - x))
  const socketY = mix(y, stamp.at[1], direction === 'overflow' ? 0.7 : 0.58)
  return Array.from({length: source.count}, (_, i) => {
    const laneX = source.count === 1 ? x : x + width * (i / (source.count - 1) - 0.5)
    const socket = [laneX, socketY]
    const bend = direction === 'switchboard'
      ? [[laneX, mix(socketY, stamp.at[1], 0.3)], [stamp.at[0], mix(socketY, stamp.at[1], 0.85)]]
      : [[mix(laneX, stamp.at[0], 0.15), mix(socketY, stamp.at[1], 0.35)]]
    return {id: source.id + '/' + pad(i), socket, path: [[laneX, y / 6], [laneX, y], socket, ...bend, stamp.at, desk.at]}
  })
}

function along(path, y) {
  for (let i = 1; i < path.length; ++i) {
    const a = path[i - 1], b = path[i]
    if (y <= b[1]) return between(a, b, progress(y, a[1], b[1]))
  }
  return path.at(-1)
}

// Coordinates are stage fractions. Adapters project (at - camera.at) * zoom
// around the frame centre. Paper angles are clockwise degrees.
function queue(scene, direction, lanes, objects, actions, contacts) {
  const {desk, stamp, imprint} = objects
  const {feed, stop, stack, reveal, hold} = actions
  const [x, y] = stamp.at
  const {hit} = stop
  const overflow = direction === 'overflow'
  const split = direction === 'switchboard'
  const close = {at: [x, y - (overflow ? 0.08 : 0.055)], zoom: overflow ? 2.65 : 2.15}
  const wide = {at: [0.5, 0.5], zoom: Math.min(1, 4 / lanes.length * 0.14 + 0.86)}
  const outlet = [Math.min(1, desk.at[0] + (overflow ? 0.12 : 0.17)), Math.max(0, desk.at[1] - 0.01)]
  const inkPad = [Math.max(0, desk.at[0] - 0.15), Math.min(1, desk.at[1] + 0.015)]
  const lead = lanes[0]
  const scale = Math.min(1, 5 / lanes.length)
  const first = lead.path[0][1]
  const launch = lead.path[1][1]
  const motion=scene.motion
  const {seed=1,material='paper',operatorCount=1}=motion??{}
  const people=operators(desk,scene.format,operatorCount)
  const {width,height}=scene.format
  const short=Math.min(width,height)
  const pressStroke=motion && stroke({id:stamp.id,material:'metal',seed,hit,start:actions.stamp.span[0],
    end:actions.stamp.span[1],throwDistance:.26})
  const flecks=motion && Array.from({length:6},(_,i)=>scatter({id:stamp.id+'/fleck/'+pad(i),seed,material,hit,
    from:stamp.at,side:i%2?1:-1,radius:[.114*short/width,.149*short/height]}))
  const rows=overflow?6:3
  const sheets=[]
  for (const [i,lane] of lanes.entries()) {
    const socketY=lane.socket[1]
    const pitch=(socketY-launch)/(rows+.5)
    for (let row=rows-1;row>=0;--row) {
      const order=row%2?i:lanes.length-1-i
      const wave=((row-1)*lanes.length+order)/((rows-1)*lanes.length-1)
      const arrival=row===0?hit:Math.round(mix(stack.hit,stack.span[1]-1,wave))
      const start=row===0?mix(feed.hit,hit,.15*i/lanes.length):arrival-(stack.span[1]-stack.span[0])*.55
      const id=lane.id+'/page/'+pad(row+1)
      const sample=motion && register({id,material,seed,hit:arrival,start,from:[lane.socket[0]*width/short,first*height/short],
        half:[.06*scale,.078*scale],stopY:socketY*height/short+.07*scale,pitch:pitch*height/short,row})
      sheets.push({i,lane,row,start,arrival,pitch,socketY,sample})
      if (motion) contacts.push({id,event:row?stack.id:stop.id,f:arrival})
    }
  }
  // Fit all the rails but keep the common desk below the crop until the turn.
  const openWidth = Math.max(0.79, (lanes.at(-1).socket[0] - lead.socket[0]) / 0.82)
  const openAt = [objects.lanes.at[0], desk.at[1] - 0.09 - openWidth / 2]

  function camera(f, page, opened, pull) {
    if (f >= reveal.span[0]) return {at: between(close.at, wide.at, pull), zoom: mix(close.zoom, wide.zoom, pull)}
    if (f >= stop.span[0]) return close
    // Interpolate field width so the camera makes room for the next rail
    // before it pans. Keep the moving page inside the near edge on the push.
    const t = progress(f, feed.hit, feed.span[1])
    const approach = ease(t, 0.76, 1)
    const openingZoom = split ? 4 : overflow ? 4.65 : 3.8
    const width = mix(mix(1 / openingZoom, openWidth, opened), 1 / close.zoom, approach)
    const lookAhead = (split ? -0.03 : 0.03) * (1 - ease(f, feed.span[0] - 5, feed.hit))
    const follow = between([page[0], page[1] + lookAhead], openAt, opened)
    const at = between(follow, close.at, approach)
    const margin = width * 0.46 - 0.065 * scale
    at[0] = Math.max(page[0] - margin, Math.min(page[0] + margin, at[0]))
    return {at, zoom: 1 / width}
  }

  return f => {
    if (f >= hold.span[0]) {
      // The protected picture has no dependency on counts or offscreen queues.
      return {camera: {at: imprint.at, zoom: 1}, pages: [], stamp: {visible: false, at: imprint.at, press: 0},
        open: 0, reveal: 0, imprint: true}
    }
    const opened = ease(f, feed.hit - 6, mix(feed.hit, feed.span[1], split ? 0.55 : 0.35))
    const pull = ease(f, reveal.span[0], reveal.hit)
    const sealing = actions.stamp
    const down = progress(f, sealing.span[0], hit)
    const up = ease(f, hit + 2, sealing.span[1])
    const press = motion ? pressStroke(f).press : down ** 3 * (1 - up)
    // On the return the seal and the approved form part ways. Park the
    // handle to the left before the camera reveals the operator behind it.
    const park = ease(f, sealing.span[1], stop.span[1] - 1)
    // Enter from below the close crop, then lift only as far as the ink pad.
    const liftY = mix(Math.min(1, y + (f < hit ? 0.26 : 0.148)), y, press)
    const seal = [mix(x, inkPad[0], park), mix(liftY, inkPad[1], park * park)]
    const pages = []
    function paper(lane, index, at, angle, size, stamped = false) {
      pages.push({id: lane.id + '/page/' + pad(index), lane: lane.id, at, angle, scale: scale * size, stamped})
    }

    // A second sheet replaces the travelling one at the head of its queue.
    // Stagger arrivals but let the leading edge of every lane land on the same stop.
    for (const {i,lane,row,start,arrival,pitch,socketY,sample} of sheets) {
        if (f <= start) continue
        const t = progress(f, start, arrival)
        if (sample) {
          const pose=sample(f)
          paper(lane,row+1,[pose.at[0]*short/width,pose.at[1]*short/height],pose.angle,ease(t,0,.14))
          continue
        }
        const at = along(lane.path, mix(first, socketY - pitch * row, t))
        const tilt = (i + row) % 2 ? 1 : -1
        const settle = ease(f, arrival - 4, arrival) - ease(f, arrival, arrival + 7)
        paper(lane, row + 1, at, tilt * ((overflow ? 3 + row : 2) * t + 3 * settle), ease(t, 0, 0.14))
    }

    const pass = ease(f, sealing.span[1] - 1, stop.span[1] - 1)
    const travel = progress(f, feed.span[0], hit)
    const position = mix(mix(first, launch, split ? 0.22 : 0.35), y, travel + 0.8 * travel ** 4 * (1 - travel))
    const carrier = between(f >= hit ? stamp.at : along(lead.path, position), outlet, pass)
    paper(lead, 0, carrier, mix(-6, 0, ease(f, feed.span[0], hit)), 1, f >= hit)

    return {
      camera: camera(f, carrier, opened, pull),
      pages,
      stamp: {visible: f >= sealing.span[0], at: seal, press},
      ...(motion ? {operators:people,flecks:flecks.map(sample=>sample(f)).filter(Boolean)} : {}),
      open: opened, reveal: pull, imprint: false,
    }
  }
}

export function plan(input) {
  const result = validate(input)
  if (!result.ok) {
    const first = result.errors[0]
    const error = new TypeError(first.path + ': ' + first.message)
    error.errors = result.errors
    throw error
  }

  const scene = structuredClone(input)
  const {format, direction = 'converge'} = scene
  const sample = f => Math.round(f * format.audioHz * format.rate[1] / format.rate[0])
  const objects = Object.fromEntries(scene.objects.map(obj => [obj.kind, obj]))
  const actions = Object.fromEntries(scene.events.map(event => [event.verb, event]))
  const lanes = lanePaths(objects.lanes, objects.stamp, objects.desk, direction)
  const contacts=[]
  const pose = queue(scene, direction, lanes, objects, actions,contacts)
  const hits = scene.events.map(({hit: f, span, ...event}) => ({...event, f, sample: sample(f)}))
    .sort((a, b) => a.f - b.f)
  const frames = Array.from({length: format.frames}, (_, f) => {
    const shot = scene.shots.find(({span}) => span[0] <= f && f < span[1]).id
    const active = scene.events.filter(({span}) => span[0] <= f && f < span[1]).map(event => event.object)
    return {f, shot, sample: sample(f), active, hits: hits.filter(hit => hit.f === f).map(hit => hit.id), ...pose(f)}
  })
  const output = {
    schema: 1, scene, sceneHash: hash(scene), direction, materials: {...materials}, lanes, hits, frames,
    approximations: ['2D stage projection', 'Paper and stamp motion sketched without physical simulation'],
  }
  if (scene.motion) {
    output.materials.lanes=scene.motion.material??'paper'
    output.contacts=contacts.sort((a,b)=>a.f-b.f)
  }
  return {...output, hash: hash(output)}
}
