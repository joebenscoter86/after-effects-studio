// Compile editorial decisions to a source list, native layer timings and a review map.
// Frames on beds are absolute. Art and bridges start on frame zero of their own precomp.
import {createHash} from 'node:crypto'

function requireValue(ok, reason) {
  if (!ok) throw new TypeError(reason)
}
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const integer = (v,min,max) => Number.isSafeInteger(v) && v >= min && v <= max
function name(value, field) {
  requireValue(typeof value === 'string' && /^[a-z][a-z0-9-]{0,39}$/.test(value) &&
    value !== 'constructor',field+' needs a short lowercase ID')
  return value
}
function copy(value, field) {
  requireValue(typeof value === 'string' && value.trim() && value.length <= 320 && !/[\u0000-\u001f]/.test(value),
    field+' needs a short description')
  return value.trim()
}
function fields(input, keys, label) {
  requireValue(input && typeof input==='object' && !Array.isArray(input), 'Expected '+label)
  for (const key of Object.keys(input)) requireValue(keys.includes(key),label+' has an unsupported field '+key)
}

export function direct(input) {
  fields(input,['schema','format','intent','cues','beats','mix','maxCuts'],'reel')
  const {schema,format,cues,beats,maxCuts,mix=false} = input
  fields(format,['width','height','rate','frames'],'format')
  const {width,height,rate,frames} = format
  requireValue(schema===1 && integer(width,4,30000) && integer(height,4,30000) &&
    Array.isArray(rate) && rate.length===2 && rate.every(n=>integer(n,1,1000000)) &&
    rate[0]/rate[1]>=1 && rate[0]/rate[1]<=99 && integer(frames,1,10800*rate[0]/rate[1]),'Invalid reel format')
  requireValue(typeof mix==='boolean','mix must be true or false')
  requireValue(Array.isArray(cues) && cues.length && Array.isArray(beats) && beats.length && beats.length<=250,
    'Supply timed cues and 1 to 250 beats')
  requireValue(maxCuts===undefined || integer(maxCuts,beats.length-1,249),'Edit exceeds the brief’s cut limit')
  const times=new Map(), ids=new Set(), places=new Map()
  let last=-1
  for (const cue of cues) {
    fields(cue,['id','frame'],'cue')
    const id=name(cue.id,'cue')
    requireValue(!times.has(id) && integer(cue.frame,last+1,frames-1),'Duplicate or out-of-order cue '+id)
    times.set(id,cue.frame)
    last=cue.frame
  }
  const shots=beats.map((b,i)=>{
    fields(b,['id','cue','lead','hold','mode','subject','action','join','behind','place','camera','change'],'beat '+i)
    const id=name(b.id,'beat '+i), hit=times.get(b.cue)
    requireValue(!ids.has(id) && hit!==undefined,id+' needs a unique ID and known cue')
    ids.add(id)
    requireValue(integer(b.lead,0,hit) && integer(b.hold,1,frames),id+' needs lead and hold in frames')
    const start=hit-b.lead, mode=b.mode
    requireValue(i || start===0,'First shot must cover frame zero')
    requireValue(['studio','split','world','picture'].includes(mode),id+' has an unsupported mode')
    requireValue(b.behind===undefined || (typeof b.behind==='boolean' && ['studio','split'].includes(mode)),
      id+' needs a speaker bed for foreground overlap')
    const shot={id,mode,subject:name(b.subject,id+' subject'),action:copy(b.action,id+' action'),
      cue:b.cue,start,hit,read:[hit,hit+b.hold],behind:b.behind===true}
    if (mode==='world') {
      shot.place=name(b.place,id+' place')
      shot.camera=copy(b.camera,id+' camera')
      if (places.has(b.place)) {
        shot.returnTo=places.get(b.place)
        shot.change=copy(b.change,id+' return to '+b.place)
      } else requireValue(b.change===undefined,id+' has no earlier visit to '+b.place)
      places.set(b.place,id)
    } else requireValue(b.place===undefined && b.camera===undefined && b.change===undefined,id+' has no world')
    return shot
  })
  const layers=[], bridges=[], markers=new Map(), checks=new Set([0,frames-1])
  function mark(frame,text) {
    if (!markers.has(frame)) markers.set(frame,[])
    markers.get(frame).push(text)
    checks.add(frame)
  }
  function add(source,start,end,offset=0,mate=null) {
    layers.push({source,start,end,offset,mate})
  }
  for (const [i,shot] of shots.entries()) {
    const {id,start,mode,hit,read}=shot, previous=shots[i-1], join=beats[i].join
    const end=shot.end=shots[i+1]?.start ?? frames
    requireValue(read[1]<=end,id+' loses its read hold before the next shot')
    if (!i) requireValue(join===undefined,'The opening has no incoming join')
    else {
      checks.add(start-1)
      if (join?.cut!==undefined) {
        fields(join,['cut'],id+' join')
        shot.cut=copy(join.cut,id+' cut reason')
      } else {
        fields(join,['via','pre','post','move'],id+' join')
        requireValue(join.via===previous.subject,id+' must carry the outgoing subject '+previous.subject+' or motivate a cut')
        requireValue(integer(join.pre,1,start-previous.read[1]) && integer(join.post,1,hit-start),
          id+' bridge must cross the cut without covering either read hold')
        const a=start-join.pre, b=start+join.post, move=copy(join.move,id+' crossing')
        bridges.push({source:'bridge-'+id,via:join.via,from:previous.id,to:id,start:a,cut:start,end:b,move})
        mark(a,move)
        checks.add(b-1)
      }
    }
    mark(start,id+' / '+mode)
    mark(hit,shot.action)
    checks.add(Math.floor((hit+read[1]-1)/2))
    checks.add(read[1]-1)
    if (mode==='studio' || mode==='split') add(mode,start,end,start)
    add('art-'+id,start,end)
    if (shot.behind) {
      add(mode+'-matte',start,end,start)
      add(mode,start,end,start,layers.length-1)
    }
  }
  for (const b of bridges) add(b.source,b.start,b.end)
  if (mix) add('mix',0,frames)
  const needs=new Map()
  for (const {source,start,end,offset} of layers)
    needs.set(source,Math.max(needs.get(source)??0,offset+end-start))
  const result={kind:'reel',schema:1,inputHash:digest(input),intent:copy(input.intent,'Viewer takeaway'),format,
    shots,bridges,layers,sources:Array.from(needs,([id,minFrames])=>({id,minFrames})),
    markers:Array.from(markers,([frame,notes])=>({frame,notes})).sort((a,b)=>a.frame-b.frame),
    inspect:[...checks].sort((a,b)=>a-b)}
  return {...result,hash:digest(result)}
}
