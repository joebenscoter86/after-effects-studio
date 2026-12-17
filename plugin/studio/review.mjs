// Consolidate native ae_check_comp pages. Coverage is a statement about
// samples, never a verdict on the edit. All public spans are [start,end).
const full=[0,0,1,1]
const frame=n=>Number.isSafeInteger(n) && n>=0
const span=a=>Array.isArray(a) && a.length===2 && a.every(frame) && a[0]<a[1]
const list=a=>Array.isArray(a)?a:[]
const inside=(f,[a,b])=>f>=a && f<b
const need=(ok,reason)=>{if (!ok) throw new TypeError(reason)}

export function region(rect) {
  need(Array.isArray(rect) && rect.length===4 && rect.every(n=>Number.isFinite(n)&&n>=0&&n<=1) &&
    rect[2]>0 && rect[3]>0 && rect[0]+rect[2]<=1 && rect[1]+rect[3]<=1,'Expected a normalized picture region.')
  return rect
}

export function findings(plan,checks) {
  const {frames,width,height,rate}=plan?.format??{}
  need(plan?.schema===1 && frame(plan.compId) && [width,height,frames].every(n=>frame(n)&&n>0) &&
    Array.isArray(rate) && rate.length===2 && rate.every(n=>frame(n)&&n>0) &&
    checks?.schema===1 && Array.isArray(checks.chunks),'Supply a schema 1 comp plan and ordered check chunks.')
  for (const key of ['reads','hits','holds']) need(plan[key]===undefined||Array.isArray(plan[key]),'Expected '+key+' list.')
  const holds=list(plan.holds)
  need(holds.every(h=>span(h?.span) && h.span[1]<=frames && typeof h.reason==='string' && h.reason.trim()),
    'Holds need a valid span and reason.')
  const problems=[], unknown=[], observed=[], reads=[], coverage=[], cursors=[]
  function missing(scope,reason,range) {
    unknown.push({scope,reason:reason||'Not measured',...(range?{span:range}:{})})
  }
  function rectFor(box) {
    if (!box) return full
    const {x=box.x0,y=box.y0,width:w=box.x1-x,height:h=box.y1-y}=box
    if (![x,y,w,h].every(Number.isFinite)) return full
    const a=Math.max(0,x/width), b=Math.max(0,y/height)
    const c=Math.min(1,(x+w)/width), d=Math.min(1,(y+h)/height)
    return c>a && d>b ? [a,b,c-a,d-b] : full
  }
  function add(kind,range,detail,rect=full,status='warning') {
    if (!span(range)||range[1]>frames) return missing(kind,'Missing or out-of-range finding location')
    const hold=kind==='frozen' && holds.find(h=>h.span[0]<=range[0] && h.span[1]>=range[1])
    const row={kind,span:range,rect:region(rect),detail:String(detail||kind),status:hold?'intentional-hold':status}
    if (hold) observed.push({...row,reason:hold.reason})
    else problems.push(row)
  }
  function point(kind,f,detail,box) { add(kind,[f,f+1],detail,rectFor(box)) }
  let expected=0,terminal=false,covered=0,structure,captions
  let tintCount=0
  for (const [i,chunk] of checks.chunks.entries()) {
    const r=chunk?.result??chunk
    const comp=r?.comp, from=r?.checked?.from?.frame,to=r?.checked?.to?.frame
    need(chunk?.ok!==false && comp?.id===plan.compId && comp.size?.[0]===width && comp.size?.[1]===height &&
      Number.isFinite(comp.frameRate) && Math.abs(comp.frameRate-rate[0]/rate[1])<.0001 &&
      r.range?.from?.frame===0 && r.range?.to?.frame===frames-1,
      'Wrong composition, format or requested range in chunk '+i+'.')
    need(!terminal && frame(from) && frame(to) && from===expected && from<=to && to<frames &&
      frame(r.step) && r.step>0,'Missing, duplicate or out-of-order cursor at chunk '+i+'.')
    cursors.push(from)
    const n=to-from+1, count=r.coverage?.framesMeasured
    const complete=r.step===1 && r.checked.frames===n && r.checked.captureFailures===0 &&
      r.coverage?.complete===true && count===n && r.coverage.framesAsked===n && r.captureQueue?.outstanding===0
    if (complete) covered+=n
    else missing('picture','Skipped, sampled, outstanding or failed captures',[from,to+1])
    coverage.push({span:[from,to+1],step:r.step,measured:count??null,complete})
    if (r.tint?.checked===true) tintCount++
    if (r.tint?.cast?.over) add('cast',[from,to+1],'Cast over the measured portion')
    if (r.capture?.colorWarning) missing('color',r.capture.colorWarning,[from,to+1])
    if (!Array.isArray(r.flags)||!Array.isArray(r.stretches)||r.flagsOmitted||r.stretchesOmitted)
      missing('picture','Native findings absent or truncated',[from,to+1])
    for (const flag of list(r.flags)) point(flag.kind,flag.frame,flag.reading,flag.box)
    for (const s of list(r.stretches)) add(s.kind,[s.from?.frame,s.to?.frame+1],s.reading,rectFor(s.box))
    if (r.next===null) {
      terminal=true
      structure=r.structure
      captions=r.captions
      expected=to+1
    } else if (r.next===undefined) {
      need(i===checks.chunks.length-1,'Cannot continue through a missing cursor.')
      missing('cursor','No terminal cursor')
      expected=to+1
    } else {
      expected=r.next.startFrame
      need(frame(expected) && expected>to && expected<frames &&
        expected===to+r.step,'Invalid continuation cursor.')
    }
  }
  const pictureComplete=terminal && covered===frames && expected===frames
  if (!terminal || expected!==frames) missing('cursor','No complete final page',expected<frames?[expected,frames]:undefined)
  if (tintCount!==cursors.length || !terminal) missing('tint','Ground comparison absent on one or more pages')
  if (!structure?.checked) missing('structure',structure?.reason)
  else {
    for (const key of ['missingFonts','missingFootage','expressionErrors','offFrame']) {
      const section=structure[key]
      if (!frame(section?.count) || section.truncated || section.omitted) missing(key,'Absent or truncated native inventory')
      if (key==='offFrame') {
        for (const f of list(section?.findings))
          add('offFrame',[f.from?.frame,f.to?.frame+1],f.reading,rectFor(f.box))
        if (section?.count>list(section?.findings).length) missing('bounds','Missing off-frame locations')
      } else if (section?.count>0) add(key,[0,frames],section.count+' reported. Check the native inventory for scope.')
    }
    if (!structure.offFrame?.layersChecked) missing('bounds','No top-level text bounds measured')
    for (const skip of list(structure.offFrame?.skipped)) missing('bounds',skip.reason||'Skipped layer bounds')
  }
  const reading=structure?.reading
  if (!reading?.checked) missing('reading',reading?.reason)
  if (reading?.omitted || reading?.findingsOmitted) missing('reading','Truncated reading evidence')
  for (const item of list(reading?.items))
    if (item.reason || !Number.isFinite(item.lineHeightPx)) missing('reading',item.layer+': '+(item.reason??'no height'))
  for (const issue of list(reading?.findings)) point('small-type',issue.at?.frame,issue.reading)
  if (!captions?.checked || !captions.samples) missing('captions',captions?.reason??'No caption samples')
  if (captions?.omitted || captions?.captureError || captions?.readingsOmitted) missing('captions','Incomplete native samples')
  for (const skip of [...list(captions?.skipped),...list(captions?.notChecked)])
    missing('captions',skip.reason,frame(skip.frame)?[skip.frame,skip.frame+1]:undefined)
  for (const c of list(captions?.findings)) point('type-under-caption',c.at?.frame,c.layer+' over '+c.over,c.box)
  for (const c of list(captions?.tooSmall)) point('small-type',c.at?.frame,c.layer+' at '+c.lineHeightPx+' px',c.box)

  // The host supplies projected master spans after time mapping. Never
  // transfer a reading across a trim, a masked interval or a different instance.
  for (const r of list(plan.reads)) {
    need(r.layer && r.rest && span(r.span) && span(r.visible) && r.span[1]<=frames && r.visible[1]<=frames &&
      [r.masked,r.maskVerified].every(v=>v===undefined||typeof v==='boolean'),
      'Supply the layer, nominal read and visible edit interval in master frames.')
    const a=Math.max(r.span[0],r.visible[0]), b=Math.min(r.span[1],r.visible[1])
    const active=a<b?[a,b]:null, target=active?Math.floor((a+b)/2):null
    const row={layer:r.layer,via:r.via??null,span:r.span,visible:active,target,measured:false}
    reads.push(row)
    if (!active) { missing(r.layer,'No visible intersection',r.span);continue }
    if (r.masked && r.maskVerified!==true) {missing(r.layer,'Mask visibility unverified',active);continue}
    const items=list(reading?.items).filter(m=>m.layer===r.layer && (m.via??null)===(r.via??null) &&
      m.rest===r.rest && m.at?.frame===target && Number.isFinite(m.lineHeightPx) && !m.reason)
    if (!reading?.checked || items.length!==1 || !coverage.some(c=>c.complete&&inside(target,c.span)))
      missing(r.layer,'No unique measured visible midpoint',active)
    else {row.measured=true;row.lineHeightPx=items[0].lineHeightPx}
  }
  for (const hit of list(plan.hits)) {
    need(hit.id && frame(hit.frame) && hit.frame<frames && frame(hit.tolerance??0),'Bad planned contact.')
    const seen=list(checks.hits).filter(x=>x.id===hit.id)
    if (seen.length!==1 || !frame(seen[0].frame) || seen[0].frame>=frames || !seen[0].evidence?.trim()) {
      missing(hit.id,'Missing or ambiguous contact observation',[hit.frame,hit.frame+1]);continue
    }
    const actual=seen[0].frame
    if (Math.abs(actual-hit.frame)>(hit.tolerance??0))
      add('missed-hit',[Math.min(actual,hit.frame),Math.max(actual,hit.frame)+1],
        hit.id+' expected '+hit.frame+' observed '+actual+' ('+seen[0].evidence+')',hit.rect,'observed')
  }
  problems.sort((a,b)=>a.span[0]-b.span[0])
  const chapters=problems.map(x=>({frame:x.span[0],rect:x.rect,title:('F'+x.span[0]+' · '+x.kind+' · '+x.detail).slice(0,280)}))
  return {schema:1,compId:plan.compId,format:plan.format,pictureComplete,covered,coverage,cursors,
    nextStartFrame:!terminal && expected<frames?expected:null,reads,unknown,observed,findings:problems,chapters}
}
