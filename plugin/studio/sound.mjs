import { createHash } from 'node:crypto'
import { cues } from './cues.mjs'
import { foley } from './foley.mjs'
import { readPcm16, writePcm16 } from './wav.mjs'

const digest = bytes => createHash('sha256').update(bytes).digest('hex')

function verifyPeak(track, name) {
  let peak = 0
  for (const value of track) {
    if (value < -32768 || value > 32767) {
      throw new TypeError(name + ' would clip. Lower the cue gain or supply a quieter dialogue track.')
    }
    peak = Math.max(peak,Math.abs(value))
  }
  return peak / 32768
}

// No file access, microphone, resampling, normalization or automatic ducking.
// Dialogue samples remain untouched. A bad level fails before anything ships.
export function sound(plan, {dialogue, edits, mute = false} = {}) {
  if (typeof mute !== 'boolean') throw new TypeError('Expected a boolean master mute.')
  const schedule = cues(plan,edits)
  const {frames, rate, audioHz} = plan.scene.format
  const samples = Math.round(frames * rate[1] * audioHz / rate[0])
  const input = dialogue === undefined ? null : readPcm16(dialogue,audioHz,samples)
  const channels = input?.channels ?? 1
  const files = {}
  const stems = {}
  const tracks = {paper:new Int32Array(samples),wood:new Int32Array(samples)}
  if (schedule.some(cue=>cue.material==='metal')) tracks.metal=new Int32Array(samples)
  function expand(mono) {
    return channels === 1 ? mono : Int32Array.from({length:mono.length*2},(_,i)=>mono[i>>1])
  }
  for (const [position,cue] of schedule.entries()) {
    const track = tracks[cue.material]
    // Trim leading silence from each gesture. File names never derive from a
    // supplied identifier. A movable AE layer starts at cue.frame.
    const waves = cue.contacts.map((contact,index) => {
      const wave = foley(cue,index,audioHz)
      contact.samples = Math.min(wave.length,samples - contact.sample)
      contact.tailTrimmed = contact.samples !== wave.length
      return wave
    })
    const last = cue.contacts.at(-1)
    const clip = new Int32Array(last.sample + last.samples - cue.sample)
    if (!mute && !cue.muted) {
      for (const [index,contact] of cue.contacts.entries()) {
        const start = contact.sample - cue.sample
        for (let i = 0; i < contact.samples; i++) clip[start+i] += waves[index][i]
      }
    }
    for (let i = 0; i < clip.length; i++) track[cue.sample+i] += clip[i]
    const name = 'cue-' + String(position + 1).padStart(2,'0')
    Object.assign(cue, save(name,expand(clip)), {samples:clip.length})
  }
  const mix = new Int32Array(samples * channels)
  function save(name,pcm) {
    const peak = verifyPeak(pcm,name)
    const file = name + '.wav'
    files[file] = writePcm16(pcm,audioHz,channels)
    return {file,peak,sha256:digest(files[file])}
  }
  if (input && !mute) {
    for (let i=0; i < mix.length; i++) mix[i] = input.pcm.readInt16LE(i*2)
  }
  stems.dialogue = save('dialogue',mix)
  for (const [name,mono] of Object.entries(tracks)) {
    const stem = expand(mono)
    stems[name] = save(name,stem)
    for (let i=0; i < mix.length; i++) mix[i] += stem[i]
  }
  const master = save('mix',mix)
  const active = schedule.filter(cue=>!mute && !cue.muted).sort((a,b)=>a.sample-b.sample)
  const markers = active.map(cue=>({frame:cue.frame,label:cue.id}))
  const syncEvents = active.map(cue=>({name:cue.id,time:cue.sample / audioHz}))
  files['markers.json'] = Buffer.from(JSON.stringify(markers,null,2)+'\n')
  const manifest = {
    schema:1,scene:plan.scene.id,revision:plan.scene.revision,planHash:plan.hash,
    rate,frames,audioHz,samples,channels,pcmBits:16,mute,
    dialogue:input ? {sha256:digest(dialogue)} : null,
    source:tracks.metal?'Original synthesized metal and wood':'Original synthesized paper and wood', cues:schedule,
    stems,master,markers,syncEvents
  }
  return {manifest,files}
}
