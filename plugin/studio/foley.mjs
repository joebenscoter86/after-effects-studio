// Original dry contact sounds. Excite thin paper and a resonant desk with
// fresh deterministic noise per gesture. Neither pitch nor noise seed depends
// on the start sample, so an edit moves exactly the same recording.
const tau = 2 * Math.PI
function random(name) {
  let state = 0x811c9dc5
  for (const c of name) state = Math.imul(state ^ c.charCodeAt(0),0x01000193)
  return () => {
    state = (Math.imul(1664525,state) + 1013904223) >>> 0
    return state / 4294967296
  }
}

function band(hz, low, high) {
  let a = 0, b = 0
  const smooth = 1 - Math.exp(-tau * high / hz)
  const reject = 1 - Math.exp(-tau * low / hz)
  return x => {
    a += smooth * (x - a)
    b += reject * (a - b)
    return a - b
  }
}

function wood(buffer, hz, rng) {
  const crack = band(hz,900,7200)
  const hollow = band(hz,220,1100)
  for (let i = 0; i < buffer.length; i++) {
    const t = i / hz
    const noise = rng() * 2 - 1
    // An initial slap, a short downward pitch bend and inharmonic modes.
    // Keep some weight above 300 Hz for small speakers.
    const strike = 1.14 * crack(noise) * Math.exp(-245 * t) +
      .82 * hollow(noise) * Math.exp(-71 * t)
    const body = .82 * Math.sin(tau * (113 * t + .79 * (1 - Math.exp(-93*t)))) * Math.exp(-24*t)
    const grain = .51 * Math.sin(tau * 288 * t + .8) * Math.exp(-31*t) +
      .47 * Math.sin(tau * 473 * t) * Math.exp(-51*t) +
      .29 * Math.sin(tau * 914 * t + 1.7) * Math.exp(-66*t) +
      .15 * Math.sin(tau * 2146 * t) * Math.exp(-107*t)
    buffer[i] = strike + body + grain
  }
}

function paper(buffer, hz, rng, feed) {
  const edge = band(hz,1450,9300)
  const brush = band(hz,480,4100)
  const rate = .88 + rng() * .24
  const slap = 365 + rng() * 230
  const wrinkles = Array.from({length:9}, () => ({
    time:.009 + rng() * .072, level:.18 + rng() * .81, decay:160 + rng() * 230
  })).sort((a,b) => a.time - b.time)
  for (let i = 0; i < buffer.length; i++) {
    const t = i / hz * rate
    let flick = .71 * Math.exp(-239*t)
    for (const wrinkle of wrinkles) {
      if (wrinkle.time > t) break
      flick += wrinkle.level * Math.exp(-wrinkle.decay * (t - wrinkle.time))
    }
    const air = Math.sin(Math.PI * Math.min(1,t/.16)) ** 1.25
    const slip = air * (.65 + .27 * Math.sin(tau*28*t) + .11 * Math.sin(tau*43*t))
    const snap = (feed ? .28 : .56) * Math.sin(tau*slap*t + .4) * Math.exp(-89*t)
    buffer[i] = snap + edge(rng()*2-1) * flick + brush(rng()*2-1) * slip
  }
}

export function foley(cue, index, hz) {
  const heavy = cue.material === 'wood'
  const feed = cue.verb === 'feed'
  const rng = random(cue.id + '/' + index)
  const source = new Float32Array(Math.round(hz * (heavy ? .34 : .213)))
  if (cue.material==='metal') {
    for (let i=0;i<source.length;i++) {
      const t=i/hz
      source[i]=(rng()-.5)*Math.exp(-410*t)+
        Math.sin(tau*479*t+.1)*Math.exp(-32*t)+.57*Math.sin(tau*1527*t+.3)*Math.exp(-24*t)
    }
  } else if (heavy) wood(source,hz,rng)
  else paper(source,hz,rng,feed)
  const target = heavy ? .45 : (feed ? .097 : .15) * (.83 + .23*rng())
  // Sparse, very short early reflections, all after the contact.
  for (const [delay,gain] of [[.011,.088],[.023,.051],[.047,.025]]) {
    const samples = Math.round(hz * delay)
    for (let i = source.length - 1; i >= samples; i--) source[i] += source[i - samples] * gain
  }
  let peak = 0
  for (const x of source) peak = Math.max(peak,Math.abs(x))
  const factor = 32767 * target * (10 ** (cue.gainDb / 20)) / peak
  return Int32Array.from(source,(value,i) => Math.round(value * factor * Math.min(1,(source.length-i-1)/(hz*.007))))
}
