// Offline comparison of an installed player's samples and a native inspection.
// Feed data collected on opposite sides of the handoff. Do not use compiler
// predictions as substitutes for measured positions.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

export function compareReplay(graph, stored, samples) {
  const receipt = stored?.result ?? stored
  const errors = []
  const check = (condition,message) => { if (!condition) errors.push(message) }
  if (!graph?.landmarks?.length || !receipt?.ok || ![graph.layers, graph.markers,
    receipt.layers, receipt.markers, receipt.landmarks, samples?.frames].every(Array.isArray))
    throw new TypeError('Supply a graph, successful native inspection and browser samples')
  for (const key of ['hash','planHash','sceneHash','root','revision'])
    check(receipt[key]===graph[key], 'Native identity changed at '+key)
  check(samples.hash===graph.planHash,'Wrong preview plan')
  check(!receipt.conflicts?.length,'Native conflicts')
  // The artist may have left untagged layers anywhere in the stack. Compare
  // relative managed order, but keep real AE indices for depth and samples.
  const managed = receipt.layers.filter(l=>l.id!==null).sort((a,b)=>a.index-b.index)
  const layers = new Map(managed.map(l=>[l.id,l]))
  const ids = new Set(receipt.layers.map(l=>l.layerId))
  check([...ids].every(Number.isInteger) && ids.size===receipt.layers.length && layers.size===graph.layers.length &&
    managed.length===graph.layers.length, 'Duplicate or missing layers')
  const indexes=receipt.layers.map(l=>l.index).sort((a,b)=>a-b)
  check(indexes.every((index,i)=>index===i+1),'Stack mismatch in native inventory')
  for (const [i, layer] of graph.layers.entries()) {
    const actual = layers.get(layer.id)
    check(managed[graph.layers.length-i-1]?.id===layer.id,'Stack mismatch '+layer.id)
    check(actual?.parentId===(layer.parent ? layers.get(layer.parent)?.layerId : null),'Parent mismatch '+layer.id)
    check(actual?.locked===!!layer.locked, 'Lock mismatch '+layer.id)
    check(layer.span.every((f,k)=>actual?.span?.[k]===f),'Span mismatch '+layer.id)
  }
  const markers = graph.markers.map(({label,f})=>{
    const measured = receipt.markers.find(m=>m.label===label)?.f
    check(Number.isInteger(measured) && Math.abs(measured-f)<=1,'Missing or mistimed marker '+label)
    return {label,f,measured}
  })
  check(markers.length===receipt.markers.length,'Unexpected marker count')
  const {width,height}=graph.format
  const points=[]
  const views=new Map(samples.frames.map(row=>[row.f,row]))
  check(views.size===samples.frames.length,'Duplicate browser frame')
  const pair=v=>Array.isArray(v) && v.length===2 && v.every(Number.isFinite)
  for (const {id,f} of graph.landmarks) {
    const native = receipt.landmarks.filter(p=>p.id===id && p.f===f)
    const matches = views.get(f)?.points?.filter(p=>p.id===id)
    const point = matches?.[0]
    if (native.length!==1 || matches?.length!==1 || !native[0].visible || !point.visible ||
        !pair(point.at) || !pair(native[0].xy)) {
      errors.push('Missing or hidden sample '+id+' at '+f)
      continue
    }
    const xy=point.at.map((n,i)=>n*(i?height:width))
    const error=Math.hypot(...xy.map((n,i)=>native[0].xy[i]-n))
    check(Number.isFinite(error) && error<=height*.03,'Projection mismatch '+id+' at '+f)
    check(native[0].index===layers.get(id)?.index,'Layer identity mismatch '+id+' at '+f)
    points.push({id,f,errorPx:+error.toFixed(5)})
  }
  // Rank only objects visible and modelled on both sides. The proxy draws back
  // to front. The native stack has the frontmost layer at index 1.
  const frames=new Set(graph.landmarks.map(p=>p.f))
  for (const f of frames) {
    const view=views.get(f)
    let index=Infinity
    let depth=-Infinity
    for (const point of (view?.points ?? []).filter(p=>p.visible).sort((a,b)=>a.depth-b.depth)) {
      const layer=layers.get(point.id)
      check(Number.isFinite(point.depth) && point.depth>depth && layer?.span?.[0]<=f &&
        layer.span[1]>f && layer.index<index,'Depth mismatch '+point.id+' at '+f)
      index=layer?.index
      depth=point.depth
    }
  }
  check(points.length>=10 && frames.size>=10,'Insufficient measured landmarks')
  return {ok:errors.length===0,errors,layers:layers.size,
    ...(managed.length===receipt.layers.length?{}:{unmanaged:receipt.layers.length-managed.length}),
    frames:frames.size,markers,points,
    limitPx:height*.03,maxErrorPx:points.length?Math.max(...points.map(p=>p.errorPx)):null}
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const files=process.argv.slice(2)
  if (files.length!==3) throw new Error('Usage: node replay.mjs graph.json inspect.json browser.json')
  const report=compareReplay(...files.map(path=>JSON.parse(readFileSync(path,'utf8'))))
  console.log(JSON.stringify(report,null,2))
  if (!report.ok) process.exitCode=1
}
