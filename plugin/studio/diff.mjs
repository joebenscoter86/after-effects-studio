// Recompile both sides of the typed edit. Only a managed field whose proposed
// value differs can be written. Native IDs establish identity, never array order.
import {createHash} from 'node:crypto'
import {isDeepStrictEqual as equal} from 'node:util'
import {plan} from './plan.mjs'
import {compile} from './compile.mjs'

const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const sign = patch => ({...patch, hash:hash(patch)})
const index = rows => new Map(rows.map(row => [row.id,row]))
const transform = ['position','rotation','scale','opacity','anchor']
const idFields = ['project','root','rootId','compId','revision','hash','sceneHash','planHash','format']
const proof = o => hash([o.project,o.rootId,o.compId,o.hash,o.format,o.layers,o.markers])

// AE can expose an unused third axis and stores float32 values. Only collapse
// these differences when recognizing that the same destination already exists.
function reached(observed, proposed, field) {
  const now=observed?.values
  return Array.isArray(now) && now.length===proposed.length && proposed.every((row,i)=>{
    const want = field==='scale' && row.length===2 ? [...row,row[1]] : row
    return want.every((n,j)=>Math.abs(n-now[i]?.[j])<=.0003)
  })
}

function dependants(layers, changed) {
  const affected = new Set(changed)
  // The compiler emits a topological ordering, including the camera parent.
  for (const layer of layers) if (affected.has(layer.parent)) affected.add(layer.id)
  return [...affected]
}

export function diff(receipt, observed, proposal) {
  if (!Array.isArray(receipt?.scene?.objects) || !receipt.root || !Array.isArray(receipt.layers) ||
      !observed || typeof observed!=='object')
    throw new TypeError('Provide the detailed native receipt with its source scene and a fresh inspection.')
  if (!Number.isSafeInteger(proposal?.base) || !Array.isArray(proposal.ops) || proposal.ops.length!==1)
    throw new TypeError('Expected a base revision and one lane count operation.')
  const op = proposal.ops[0]
  if (!op || typeof op.id!=='string' || op.field!=='count' || !Number.isSafeInteger(op.from) ||
      !Number.isSafeInteger(op.to) || op.from < 1 || op.to <= op.from)
    throw new TypeError('Only a lane count increase is supported.')
  const {root,scene} = receipt
  const conflicts=[], preserved=[], updated=[], added=[]
  const conflict = (id,field,reason,resolution='Keep this edit and build a separate version, or restore this field and inspect again.') =>
    conflicts.push({id,field,reason,resolution})
  const out={schema:1,kind:'patch',root,base:proposal.base,proposal,conflicts,preserved,updated,added}
  const refuse = () => sign({...out,ok:false,status:'conflict',touched:[]})
  const stale='Inspect the intended saved project and plan from its verified revision.'
  if (!receipt.ok || !observed.ok) conflict(root,'inspection', [...(receipt.conflicts||[]),...(observed.conflicts||[])].join(', ')||'Unresolved inspection',stale)
  if (!Array.isArray(observed.layers) || !observed.proof || !receipt.proof)
    conflict(root,'proof','Detailed inspection required before and after the artist edit.',stale)
  for (const field of idFields) if (!equal(receipt[field],observed[field]))
    conflict(root,field,'The inspection does not match the receipt.',stale)
  const source = scene.objects.find(o=>o.id===op.id && o.kind==='lanes')
  if (!source || source.count!==op.from || proposal.base!==scene.revision || proposal.base!==receipt.revision)
    conflict(op.id,'base','Stale revision or lane count.',stale)
  if (conflicts.length) return refuse()
  const prior = compile(plan(scene),{root})
  if (prior.hash!==receipt.hash || prior.planHash!==receipt.planHash || prior.sceneHash!==receipt.sceneHash) {
    conflict(root,'hash','The applied graph does not match its scene or compiler.',stale)
    return refuse()
  }

  const revised = structuredClone(scene)
  revised.revision++
  revised.objects.find(o=>o.id===source.id).count=op.to
  const next = plan(revised)
  const graph = compile(next,{root})
  const before = index(receipt.layers), current = index(observed.layers), target = index(graph.layers)
  const managed = index(prior.layers)
  for (const record of [receipt,observed]) if (record.proof!==proof(record))
    conflict(root,'proof','A saved native observation was altered or is incomplete.',stale)
  const protectedShots = scene.locks.map(lock=>({...lock,span:scene.shots.find(s=>s.id===lock.shot).span}))
  for (const rows of [receipt.layers,observed.layers]) {
    const tags = new Set(), native = new Set()
    for (const layer of rows) {
      if (layer.id && (tags.has(layer.id)||!managed.has(layer.id))) conflict(layer.id,'id','Duplicate or unknown owned tag.',stale)
      if (!Number.isSafeInteger(layer.layerId)||native.has(layer.layerId)) conflict(layer.id,'layerId','Invalid native layer identity.',stale)
      native.add(layer.layerId)
      if (layer.id) tags.add(layer.id)
    }
  }
  for (const layer of prior.layers) {
    const {id}=layer
    const base=before.get(id), now=current.get(id), desired=target.get(id)
    if (!base || !now || base.layerId!==now.layerId || base.tagHash!==now.tagHash) {
      conflict(id,'layerId','Owned layer missing, copied or retagged.',stale)
      continue
    }
    if (!base.fields || !now.fields || !Array.isArray(now.expressions)) {
      conflict(id,'fields','Incomplete native property inspection.',stale)
      continue
    }
    if (now.expressions.length) conflict(id,'expression','Expression on '+now.expressions.join(', ')+'.')
    if (now.effects) conflict(id,'effects','Unexpected effect on a managed layer.')
    if (base.parentId!==now.parentId) conflict(id,'parentId','The parent relationship changed.')
    const fields=[]
    for (const field of [...transform,'art','span','name','enabled']) {
      const a=base.fields[field]??base[field], b=now.fields[field]??now[field]
      if (a===undefined || b===undefined) { conflict(id,field,'Incomplete field observation.',stale);continue }
      const artist=!equal(a,b)
      const changed=field==='art' ? !equal(prior.art[layer.art],graph.art[desired.art]) : !equal(layer[field],desired[field])
      if (field==='art' && (changed || layer.locked) &&
          (![a,b].every(value=>typeof value==='string' && /^[a-f0-9]{64}$/.test(value)))) {
        conflict(id,field,'The affected native artwork was not measured.',stale)
        continue
      }
      if (field==='art' && !changed && !layer.locked && b==='untouched') continue
      if (artist && layer.locked) conflict(id,field,'The locked image changed.',stale)
      if (!changed) {
        if (artist) preserved.push({id,field})
        continue
      }
      if (artist) {
        if (field==='span' ? equal(b,desired.span) : field!=='art' && reached(b,desired[field],field))
          preserved.push({id,field})
        else conflict(id,field,'The artist and the proposal change the same field.')
        continue
      }
      fields.push(field)
    }
    if (layer.locked && !now.locked) conflict(id,'locked','Protected layer was unlocked.',stale)
    if (!fields.length) continue
    if (now.locked) conflict(id,'locked','The patch would change a locked layer.')
    for (const lock of protectedShots) if (lock.protect.includes('picture') &&
      desired.span[0]<lock.span[1] && desired.span[1]>lock.span[0]) conflict(id,'picture','Would change locked shot '+lock.shot+'.')
    updated.push({id,layerId:now.layerId,fields})
  }
  for (const layer of graph.layers) if (!managed.has(layer.id)) added.push(layer.id)
  if (conflicts.length) return refuse()
  const touched=[...updated.map(u=>u.id),...added]
  const launch = graph.hits.find(hit=>hit.verb==='feed')
  const warnings = ['The lane count changed from '+op.from+' to '+op.to+
    '. Review the original word marker at frame '+launch.f+', captions and recorded voice before delivery. They are preserved.']
  return sign({...out,ok:true,status:'ready',revision:revised.revision,scene:revised,graph,
    warnings,
    expected:{project:observed.project,rootId:observed.rootId,compId:observed.compId,hash:observed.hash,proof:observed.proof},
    created:next.lanes.slice(source.count).map(l=>l.id),touched,affected:dependants(graph.layers,touched),protected:protectedShots})
}
