// The first renderer handles one queue sequence. Names, timing, framing, palette and
// copy are data. Reject a different action or shot structure before sampling a frame.
const actions = {
  feed:   {kind: 'lanes',   shot: 0},
  stamp:  {kind: 'stamp',   shot: 1},
  stop:   {kind: 'lanes',   shot: 1},
  stack:  {kind: 'lanes',   shot: 1},
  reveal: {kind: 'desk',    shot: 2},
  hold:   {kind: 'imprint', shot: 3},
}
const cameras = ['track', 'hold', 'pullback', 'hold']
export const materials = Object.freeze({desk: 'wood', lanes: 'paper', stamp: 'metal', imprint: 'ink'})
const record = v => v !== null && typeof v === 'object' && !Array.isArray(v)
const identifier = v => typeof v === 'string' && /^[a-zA-Z0-9_][a-zA-Z0-9_.-]*$/.test(v)
const positive = v => Number.isSafeInteger(v) && v > 0
const pair = (v, test) => Array.isArray(v) && v.length === 2 && test(v[0]) && test(v[1])
const unit = v => Number.isFinite(v) && v >= 0 && v <= 1

export function validate(scene) {
  const errors = []
  const error = (path, message) => errors.push({path, message})
  if (!record(scene)) return {ok: false, errors: [{path: '$', message: 'Expected a scene object'}]}
  if (scene.schema !== 1) error('schema', 'Only schema 1 is supported')
  if (!identifier(scene.id)) error('id', 'Expected a scene ID')
  if (!positive(scene.revision)) error('revision', 'Expected a positive integer')
  if (scene.motion !== undefined) {
    const motion=scene.motion
    if (!record(motion)) error('motion','Expected motion settings')
    else {
      for (const key of Object.keys(motion)) if (!['seed','material','operatorCount'].includes(key))
        error('motion.'+key,'Unknown motion setting')
      if (motion.seed!==undefined && !Number.isSafeInteger(motion.seed)) error('motion.seed','Expected an integer')
      if (motion.material!==undefined && !['paper','metal'].includes(motion.material))
        error('motion.material','Expected paper or metal')
      if (motion.operatorCount!==undefined && (!positive(motion.operatorCount) || motion.operatorCount>7))
        error('motion.operatorCount','Expected one through seven operators')
    }
  }
  if (scene.direction !== undefined && !['converge', 'overflow', 'switchboard'].includes(scene.direction))
    error('direction', 'Expected converge, overflow or switchboard')
  for (const color of ['ground', 'paper', 'accent']) {
    const value = scene.style?.[color]
    if (typeof value !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(value))
      error('style.' + color, 'Expected a six-digit hex color')
  }

  const format = scene.format ?? {}
  for (const field of ['width', 'height', 'audioHz', 'frames'])
    if (!positive(format[field])) error('format.' + field, 'Expected a positive integer')
  const {frames, rate, audioHz} = format
  if (!pair(rate, positive)) error('format.rate', 'Expected positive integer numerator and denominator')
  else if (positive(frames) && positive(audioHz) && !Number.isSafeInteger(frames * audioHz * rate[1]))
    error('format.rate', 'Clock exceeds exact sample arithmetic')
  const frame = v => positive(frames) && Number.isSafeInteger(v) && v >= 0 && v < frames
  const interval = v => pair(v, Number.isSafeInteger) && frame(v[0]) && v[1] > v[0] && v[1] <= frames

  const ids = new Set()
  function rows(name, visit) {
    const list = scene[name]
    if (!Array.isArray(list) || !list.length) return error(name, 'Expected a nonempty array')
    for (const [i, row] of list.entries()) {
      const path = name + '[' + i + ']'
      if (!record(row)) { error(path, 'Expected an object'); continue }
      if (name !== 'locks') {
        if (!identifier(row.id)) error(path + '.id', 'Expected an ID without slashes or spaces')
        else if (ids.has(row.id)) error(path + '.id', 'Duplicate ID')
        else ids.add(row.id)
      }
      visit(row, path, i)
    }
  }

  const words = new Map()
  rows('words', (word, path) => {
    if (!frame(word.f)) error(path + '.f', 'Word is outside the cut')
    if (typeof word.text !== 'string' || !word.text.trim()) error(path + '.text', 'Missing word')
    words.set(word.id, word)
  })

  const shots = new Map()
  let cursor = 0
  rows('shots', (shot, path, i) => {
    if (!interval(shot.span)) error(path + '.span', 'Expected [start,end) inside the cut')
    else {
      if (shot.span[0] !== cursor) error(path + '.span', 'Shots must cover the cut without gaps or overlaps')
      cursor = shot.span[1]
    }
    if (shot.camera !== cameras[i]) error(path + '.camera', 'Unsupported camera for this shot')
    shots.set(shot.id, shot)
  })
  if (cursor !== frames || scene.shots?.length !== cameras.length)
    error('shots', 'Expected four shots covering the entire cut')

  const objects = new Map()
  const kinds = new Map()
  rows('objects', (obj, path) => {
    if (typeof obj.kind !== 'string' || !Object.hasOwn(materials, obj.kind))
      error(path + '.kind', 'Unsupported object kind')
    else if (kinds.has(obj.kind)) error(path + '.kind', 'Duplicate object kind')
    else kinds.set(obj.kind, obj)
    if (!pair(obj.at, unit)) error(path + '.at', 'Expected two normalized stage coordinates')
    if (obj.material !== undefined && (typeof obj.kind !== 'string' || obj.material !== materials[obj.kind]))
      error(path + '.material', 'Unknown or incompatible material')
    if (obj.kind === 'lanes') {
      if (!positive(obj.count)) error(path + '.count', 'Expected a positive lane count')
      // Bound the expanded page data before accepting a request for offline playback.
      else if (positive(frames) && obj.count * frames > 48000)
        error(path + '.count', 'Preview supports up to 48,000 lane frames')
    }
    objects.set(obj.id, {obj, path})
  })
  for (const {obj, path} of objects.values()) {
    if (obj.kind === 'lanes' || obj.kind === 'stamp') {
      if (objects.get(obj.target)?.obj.kind !== 'desk') error(path + '.target', 'Expected the desk ID')
    } else if (obj.target !== undefined) error(path + '.target', 'Desk and imprint must be roots to prevent target cycles')
  }

  const events = new Map()
  rows('events', (event, path) => {
    if (!interval(event.span)) error(path + '.span', 'Expected [start,end) inside the cut')
    if (!frame(event.hit) || !interval(event.span) || event.hit < event.span[0] || event.hit >= event.span[1])
      error(path + '.hit', 'Contact must be a frame inside the action')
    if (event.word !== undefined && (!words.has(event.word) || words.get(event.word).f !== event.hit))
      error(path + '.word', 'Expected a word at the contact frame')
    if (event.cue !== undefined && !['wood', 'paper'].includes(event.cue))
      error(path + '.cue', 'Unsupported sound')
    if (typeof event.verb !== 'string' || !Object.hasOwn(actions, event.verb))
      return error(path + '.verb', 'Unsupported action')
    if (events.has(event.verb)) error(path + '.verb', 'Duplicate action')
    const action = actions[event.verb]
    if (objects.get(event.object)?.obj.kind !== action.kind)
      error(path + '.object', 'Expected a ' + action.kind + ' object')
    const shot = scene.shots?.[action.shot]
    if (interval(shot?.span) && interval(event.span) &&
        (event.span[0] < shot.span[0] || event.span[1] > shot.span[1]))
      error(path + '.span', 'Action extends outside its shot')
    events.set(event.verb, {event, path})
  })
  for (const verb of Object.keys(actions))
    if (!events.has(verb)) error('events', 'Missing ' + verb + ' action')

  const locked = new Map()
  rows('locks', (lock, path) => {
    if (!shots.has(lock.shot)) error(path + '.shot', 'Unknown shot')
    if (locked.has(lock.shot)) error(path + '.shot', 'Duplicate shot lock')
    if (!Array.isArray(lock.protect) || !lock.protect.length ||
        lock.protect.some(v => !['timing', 'picture'].includes(v)) || new Set(lock.protect).size !== lock.protect.length)
      error(path + '.protect', 'Expected timing or picture protection')
    else locked.set(lock.shot, lock.protect)
  })
  if (locked.get(scene.shots?.[3]?.id)?.length !== 2) error('locks', 'Protect timing and picture of the final shot')

  if (!errors.length) {
    const {feed, stamp, stop, stack, reveal, hold} = Object.fromEntries(events)
    const sequence = [feed, stop, stack, reveal, hold]
    let next = 0
    for (const {event, path} of sequence) {
      if (event.span[0] !== next) error(path + '.span', 'Actions must meet at a cut or handoff')
      next = event.span[1]
    }
    if (next !== frames) error(hold.path + '.span', 'Imprint must hold through the last frame')
    if (stamp.event.hit !== stop.event.hit) error(stamp.path + '.hit', 'Stamp and stop must meet on one frame')
    if (stamp.event.span[1] > stop.event.span[1]) error(stamp.path + '.span', 'Stamp must finish before stacking')
    if (hold.event.hit !== hold.event.span[0]) error(hold.path + '.hit', 'Imprint starts on the cut')
    const lanes = kinds.get('lanes')
    const stampObject = kinds.get('stamp')
    if (lanes.count > 1 && (lanes.at[0] === 0 || lanes.at[0] === 1))
      error(objects.get(lanes.id).path + '.at', 'Allow space on both sides of the lane center')
    if (lanes.at[1] >= stampObject.at[1] || stampObject.at[1] > kinds.get('desk').at[1])
      error(objects.get(stampObject.id).path + '.at', 'Place the stamp below the lanes and on the near side of the desk')
  }
  return {ok: !errors.length, errors}
}
