// A named hit owns a gesture. Its contacts, mute and level move together.
// All time conversion uses the original integer frame, including at 30000/1001.
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)

function contactFrames(plan, event) {
  const {hit, span:[,end]} = event
  const contacts = new Set([hit])
  if (plan.contacts) {
    for (const c of plan.contacts) if (c.event===event.id) contacts.add(c.f)
    return [...contacts].sort((a,b)=>a-b)
  }
  if (event.verb === 'feed') {
    // A short accelerating feed-roller rhythm. The final partial turn
    // leaves the track quiet before the stamp stroke.
    const turns = Math.min(10, plan.lanes.length * 2)
    for (let i = 1; i < turns; i++) {
      const f = hit + Math.round((end - hit) * .93 * (1 - (1 - i / turns) ** 1.55))
      if (f < end) contacts.add(f)
    }
  } else if (event.verb === 'stack') {
    // A page touches the pile on the first sample at its final position.
    // Skew can still settle after contact. Do not count the stamped output.
    const atRest = new Map(plan.frames[end - 1].pages.filter(p => !p.stamped).map(p => [p.id,p.at]))
    for (let f = hit; f < end; f++) {
      for (const p of plan.frames[f].pages) {
        const at = atRest.get(p.id)
        if (at && at[0] === p.at[0] && at[1] === p.at[1]) {
          contacts.add(f)
          atRest.delete(p.id)
        }
      }
    }
  }
  return [...contacts].sort((a,b) => a-b)
}

export function cues(plan, edits = {}) {
  if (!record(edits)) throw new TypeError('Sound edits must be keyed by hit ID.')
  const {format, events} = plan.scene
  const {frames, rate:[num,den], audioHz} = format
  const sampleAt = frame => Math.round(frame * den * audioHz / num)
  const total = sampleAt(frames)
  // The dry tracks, integer accumulator and WAVs share a bounded in-memory job.
  if (audioHz < 8000 || audioHz > 192000 || total < 1 || total > 8_388_608) {
    throw new TypeError('Sound needs 8–192 kHz and at most 8,388,608 samples per channel.')
  }
  const result = []
  for (const hit of plan.hits) {
    // Feed receives a paper gesture by default. All other unscored hits
    // stay dry, especially the coincident stop and the isolated end mark.
    const material = plan.materials?.lanes==='metal' && ['feed','stack'].includes(hit.verb)
      ? 'metal' : hit.cue ?? (hit.verb === 'feed' ? 'paper' : undefined)
    if (!material) continue
    const event = events.find(e => e.id === hit.id)
    if (!event || event.hit !== hit.f || hit.sample !== sampleAt(hit.f) || !['paper','wood','metal'].includes(material)) {
      throw new TypeError('Unsupported or stale sound hit ' + hit.id + '.')
    }
    const edit = Object.hasOwn(edits,hit.id) ? edits[hit.id] : {}
    if (!record(edit) || Object.keys(edit).some(k => !['gainDb','offsetFrames','muted'].includes(k))) {
      throw new TypeError('Invalid sound edit for ' + hit.id + '. Use gainDb, offsetFrames or muted.')
    }
    const {offsetFrames = 0, gainDb = 0, muted = false} = edit
    if (plan.contacts && offsetFrames<0) throw new TypeError('Contact sounds cannot precede the collision.')
    if (!Number.isSafeInteger(offsetFrames) || !Number.isFinite(gainDb) ||
        gainDb < -90 || gainDb > 12 || typeof muted !== 'boolean') {
      throw new TypeError('Invalid edit for ' + hit.id + '. Use integer frames, −90 to +12 dB and a boolean mute.')
    }
    const contacts = contactFrames(plan,event).map(f => {
      const frame = f + offsetFrames
      if (frame < 0 || frame >= frames || sampleAt(frame) >= total) {
        throw new TypeError('Sound edit for ' + hit.id + ' moves a contact outside the cut.')
      }
      return {frame, sample:sampleAt(frame)}
    })
    result.push({
      id:hit.id, object:hit.object, verb:hit.verb, material, inferred:!hit.cue,
      hit:hit.f, ...contacts[0], offsetFrames, gainDb, muted, contacts
    })
  }
  for (const id of Object.keys(edits)) {
    if (!result.some(cue => cue.id === id)) throw new TypeError('Unknown sound cue ' + id + '.')
  }
  return result
}
