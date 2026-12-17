// Sampled contact actions in 2D. Positions use the caller's world units, with
// +y toward the stopping surface. Rotation is clockwise in degrees. The mass
// is relative art direction, not a simulation of a particular alloy.
const masses = {paper:1,metal:16}
const unit = t => Math.max(0,Math.min(1,t))
const mix = (a,b,t) => a+(b-a)*t
const rad = Math.PI/180

// Each object has its own phase. Seeking or adding another object must not
// advance somebody else's random stream.
function variation(seed,id) {
  let n=seed|0
  for (const ch of id) n=Math.imul(n^ch.charCodeAt(0),16777619)
  n=Math.imul(n^(n>>>16),0x45d9f3b)
  return ((n^(n>>>16))>>>0)/4294967296
}

function body(spec) {
  const {material,seed,id,hit}=spec
  if (!Object.hasOwn(masses,material) || typeof id!=='string' || !id ||
      !Number.isSafeInteger(seed) || !Number.isSafeInteger(hit) || hit<0)
    throw new TypeError('An action needs an ID, integer seed, material and contact frame.')
  return {mass:masses[material],phase:variation(seed,id)}
}

// The contact frame is exact. Light stock flexes and kicks back. A billet
// has a shorter, stiffer response to the same impulse, with no reverse travel
// before impact. Clamp after a finite rest so holds have identical samples.
export function settle(age,mass,phase) {
  const duration=mass===1?17:5
  if (age<=0 || age>=duration) return {lift:0,angle:0}
  const t=age/duration
  const envelope=(1-t)**2 / Math.sqrt(mass)
  const swing=Math.sin(t*Math.PI*2.5)*envelope
  return {lift:Math.abs(swing)*(.22+.1*phase),angle:(phase>.5?1:-1)*17*swing}
}

// Shared travel and contact for paper, metal, loose parts or a stack. "half"
// is the unrotated half size. Project the rotating corners onto the normal
// before placing the centre, so even the leading corner cannot cross the stop.
export function feed(spec) {
  const {mass,phase}=body(spec)
  const {start,hit,from,half,surface}=spec
  if (!(start<hit) || ![...from,...half,surface].every(Number.isFinite) || half.some(n=>n<=0) ||
      from[1]+half[1]>surface) throw new TypeError('The feed must start clear of the surface.')
  const travel = surface-half[1]-from[1]
  return f=>{
    const t=unit((f-start)/(hit-start))
    const arrival=mass===1?t:t*t
    const flutter=Math.sin(t*Math.PI)*Math.sin(phase*6.28+t*16)/mass
    const response=settle(f-hit,mass,phase)
    const angle=flutter*13+response.angle
    const radius=Math.abs(Math.sin(angle*rad))*half[0]+Math.cos(angle*rad)*half[1]
    const gap=travel*(1-arrival)+half[1]*response.lift
    return {at:[from[0]+half[0]*.24*flutter,surface-radius-gap],angle,gap,surface,contact:f===hit}
  }
}

export function stop(spec) {
  return feed({...spec,surface:spec.stopY})
}

// Each sheet is registered to the previous seat, even while that sheet is
// still settling. Pitch is the visible strip left exposed by the next sheet.
export function stack(spec) {
  if (!(spec.pitch>0) || !Number.isSafeInteger(spec.row) || spec.row<0) throw new TypeError('Invalid stack row.')
  return stop({...spec,stopY:spec.stopY-spec.row*spec.pitch})
}

// Travel toward the press bed, dwell, lift. The die never passes through the
// bed. An elastic handle response is separate from the contact position.
export function stamp(spec) {
  const {mass,phase}=body(spec)
  const {start,hit,end,throwDistance}=spec
  if (start>hit || end<=hit || !(throwDistance>0)) throw new TypeError('Invalid stamp stroke.')
  return f=>{
    const approach=f>=hit?1:unit((f-start)/(hit-start))**(mass===1?1.7:3)
    const u=f<=hit?0:unit((f-hit-1)/Math.max(1,end-hit-1))
    const press=approach*(1-u*u*(3-2*u))
    return {press,gap:(1-press)*throwDistance,angle:settle(f-hit,mass,phase).angle,contact:f===hit}
  }
}

// A contact releases several small pieces. Each follows an independent arc
// above the worktop; the second, shorter bounce shares the same rest law.
export function scatter(spec) {
  const {mass,phase}=body(spec)
  const {hit,from,radius,side}=spec
  const duration=Math.round((16+phase*6)/Math.sqrt(Math.sqrt(mass)))
  return f=>{
    const age=f-hit
    if (age<0 || age>duration+5) return null
    const t=unit(age/duration)
    const impact=settle(age-duration,mass,phase)
    const lift=4*t*(1-t)*(.25+.65*phase)+impact.lift
    return {id:spec.id,at:[from[0]+side*radius[0]*(.4+(.5+phase*.3)*(1-(1-t)**2)),from[1]-radius[1]*lift],
      angle:side*(phase*180+t*240)+impact.angle,scale:unit((duration+5-age)/6),contact:age===duration}
  }
}

export function operators(desk,format,count) {
  const {width,height}=format
  const short=Math.min(width,height)
  const size=Math.min(1,height/short/1.45, .82*width/short/(count*.4))
  const positions=Array.from({length:count},(_,i)=>({
    at:[count===1?desk.at[0]-Math.max(0,width-height)*.14/width:.5+((i+.5)/count-.5)*.82,desk.at[1]+.198],
    scale:size,
  }))
  // The clerk closest to the ink pad holds the stamp.
  const distance=o=>Math.abs(o.at[0]-desk.at[0]+.15)
  positions.sort((a,b)=>distance(a)-distance(b))
  return positions.map((o,i)=>({...o,id:desk.id+'/clerk'+(i?'/'+String(i+1).padStart(2,'0'):'')}))
}
