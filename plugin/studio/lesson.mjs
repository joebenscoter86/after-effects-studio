// A creative hypothesis stays a hypothesis. These tests can falsify a
// measurable prediction and catch damage to protected frames, not vote.
import {execFile} from 'node:child_process'
import {createHash} from 'node:crypto'
import {open,lstat} from 'node:fs/promises'
import {join} from 'node:path'
import {promisify} from 'node:util'
import {region} from './review.mjs'

const execute=promisify(execFile)
const hash=data=>createHash('sha256').update(data).digest('hex')
const seal=body=>({...body,hash:hash(JSON.stringify(body))})
const integer=(n,limit)=>Number.isSafeInteger(n)&&n>=0&&n<limit
const requireValue=(ok,msg)=>{if(!ok) throw new TypeError(msg)}
const conflict=msg=>{throw Object.assign(new TypeError(msg),{exitCode:3})}
const distinct=a=>Array.isArray(a)&&a.length>0&&a.length===new Set(a).size

function validate(p) {
  const {frames,width,height,rate}=p?.format??{}
  requireValue(p?.schema===1 && integer(p.revision,1e9) && p.revision>0 && integer(frames,1e7) &&
    [width,height].every(n=>integer(n,8193)&&n>0) && Array.isArray(rate) && rate.length===2 &&
    rate.every(n=>integer(n,1e7)&&n>0),'Use a versioned proposal with a frame count, dimensions and rational rate.')
  requireValue(['interpretation','taste','defect'].includes(p.kind),'Separate interpretation, taste and confirmed defect.')
  for(const key of ['id','account','observation','evidence','change','preserve','principle','question','criterion'])
    requireValue(typeof p[key]==='string' && p[key].trim() && p[key].length<=4000,'Supply '+key+'.')
  requireValue(Array.isArray(p.span) && p.span.length===2 && p.span.every(f=>integer(f,frames+1)) &&
    p.span[0]<p.span[1],'Choose one bounded edit span.')
  const inside=f=>f>=p.span[0]&&f<p.span[1]
  requireValue(distinct(p.controls)&&p.controls.every(f=>integer(f,frames)&&!inside(f)) &&
    (!p.span[0]||p.controls.includes(p.span[0]-1)) && (p.span[1]===frames||p.controls.includes(p.span[1])),
    'Protect distinct frames outside the edit, including the immediately adjacent frames.')
  requireValue(Array.isArray(p.tests) && distinct(p.tests.map(t=>t.id)),'Supply distinct tests for the same fix.')
  const samples=new Set(p.controls)
  for (const t of p.tests) {
    requireValue(typeof t.id==='string' && t.id.trim() && t.id.length<=80 && distinct(t.frames) &&
      t.frames.every(f=>integer(f,frames)&&inside(f)), 'Test frames must be inside the change.')
    region(t.rect)
    for (const f of t.frames) samples.add(f)
    requireValue(['color-share','mean-luma','edge-contrast'].includes(t.metric) &&
      [t.min??0,t.max??1].every(v=>Number.isFinite(v)&&v>=0&&v<=1) &&
      (t.min??0)<=(t.max??1) && ((t.min??0)>0 || (t.max??1)<1),'Specify a metric and meaningful 0 to 1 bounds.')
    if (t.metric==='color-share')
      requireValue([t.low,t.high].every(c=>Array.isArray(c)&&c.length===3&&c.every(v=>integer(v,256))) &&
        t.low.every((v,i)=>v<=t.high[i]),'Supply ordered RGB byte bounds.')
  }
  requireValue(samples.size<=500,'Limit each trial to 500 explicit frame samples.')
  return [...samples].sort((a,b)=>a-b)
}

// Decode individual, local, full-sized PNGs only. Do not interpolate, rescale,
// seek in a proxy, accept an ffmpeg URL or run supplied filters.
async function pixels(root,frame,{width,height}) {
  const file=join(root,'f-'+frame+'.png')
  let stat
  try {stat=await lstat(file)} catch {}
  if (!stat?.isFile()) conflict('Missing or linked full-size PNG at frame '+frame+'.')
  const header=Buffer.alloc(24)
  const handle=await open(file,'r')
  try {await handle.read(header,0,24,0)} finally {await handle.close()}
  if (header.toString('hex',0,8)!=='89504e470d0a1a0a' || header.readUInt32BE(16)!==width ||
      header.readUInt32BE(20)!==height) conflict('Wrong frame size or file format at '+frame+'.')
  const size=width*height*3
  const {stdout}=await execute('ffmpeg',['-v','error','-protocol_whitelist','file','-f','png_pipe','-i',file,
    '-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','pipe:1'],{encoding:'buffer',maxBuffer:size+4096,timeout:30000})
  if (stdout.length!==size) conflict('Incomplete decode at frame '+frame+'.')
  return stdout
}

function measure(rgb,{width,height},test) {
  const [x,y,w,h]=test.rect
  const x0=Math.floor(x*width),y0=Math.floor(y*height)
  const x1=Math.min(width,Math.ceil((x+w)*width)),y1=Math.min(height,Math.ceil((y+h)*height))
  let total=0,count=0
  const light=i=>(.2126*rgb[i]+.7152*rgb[i+1]+.0722*rgb[i+2])/255
  for(let row=y0;row<y1;row++) for(let col=x0;col<x1;col++){
    const i=(row*width+col)*3
    if(test.metric==='edge-contrast'){
      if(col>x0){total+=Math.abs(light(i)-light(i-3));count++}
      if(row>y0){total+=Math.abs(light(i)-light(i-3*width));count++}
    } else {
      count++
      if (test.metric==='mean-luma') total+=light(i)
      else if(test.low.every((min,j)=>rgb[i+j]>=min&&rgb[i+j]<=test.high[j])) total++
    }
  }
  requireValue(count>0,'No measurable pixels in the selected region.')
  return total/count
}

async function sample(p,root) {
  const frames=validate(p), digests=[], measurements=[]
  for(const frame of frames){
    const bytes=await pixels(root,frame,p.format)
    digests.push({frame,rgb:hash(bytes)})
    for(const test of p.tests.filter(t=>t.frames.includes(frame))){
      const value=measure(bytes,p.format,test)
      measurements.push({id:test.id,frame,value,within:value>=(test.min??0)&&value<=(test.max??1)})
    }
  }
  return {digests,measurements}
}

export async function critique(proposal,root) {
  const baseline=await sample(proposal,root)
  if (!baseline.measurements.some(m=>!m.within))
    conflict('The baseline already meets these measurements. Do not prescribe this change from this test.')
  const chapters=baseline.measurements.filter(m=>!m.within).map(m=>({
    frame:m.frame,title:'F'+m.frame+' · '+m.id+' · check the original',
    rect:proposal.tests.find(t=>t.id===m.id).rect
  }))
  return seal({schema:1,kind:'trial',proposal,baseline,chapters})
}

export async function recheck(trial,root) {
  const {hash:digest,...data}=trial
  if (trial.schema!==1 || trial.kind!=='trial' || digest!==hash(JSON.stringify(data)))
    conflict('Changed trial. Recover the original proposal and measurements.')
  const {proposal:p,baseline}=trial
  const candidate=await sample(p,root)
  const changedControls=[],changedTests=[]
  for (const [i,entry] of candidate.digests.entries()) {
    if (baseline.digests[i].frame!==entry.frame) conflict('Wrong sample set.')
    if (baseline.digests[i].rgb!==entry.rgb)
      (p.controls.includes(entry.frame)?changedControls:changedTests).push(entry.frame)
  }
  const violations=candidate.measurements.filter(m=>!m.within)
  const next=changedControls.length?'protect-original':violations.length?'reconsider':'blind-comparison'
  return seal({schema:1,kind:'recheck',trialHash:digest,id:p.id,revision:p.revision,changedControls,changedTests,
    candidate,violations,next,question:p.question,criterion:p.criterion,approval:null})
}

// Collect the viewer's verbatim answers before interpreting them. The host
// codes the reading against the predeclared question after the blind pick.
// Do not turn the builder's inference or a vote into creator approval.
export function lesson(trial,result,verdict) {
  for (const [record,kind] of [[trial,'trial'],[result,'recheck']]) {
    const {hash:digest,...data}=record
    if (record.kind!==kind || record.schema!==1 || digest!==hash(JSON.stringify(data)))
      conflict('Changed '+kind+' record. Recover the original evidence.')
  }
  if (trial.hash!==result.trialHash || result.hash!==verdict?.resultHash)
    conflict('This verdict and the measured edit belong to different trials.')
  if (result.next!=='blind-comparison') conflict('Resolve the failed recheck before judging a preference.')
  requireValue(verdict.schema===1 && Array.isArray(verdict.viewers) && distinct(verdict.viewers.map(v=>v.id)),
    'Use a distinct local ID per viewer.')
  const text=s=>typeof s==='string' && s.trim() && s.length<=4000
  const readings=['understood','uncertain','misread','unjudged']
  const viewers=verdict.viewers.map(v=>{
    requireValue(text(v.id) && ['agent','person'].includes(v.source) && text(v.method) &&
      ['original','candidate','tie'].includes(v.pick) && text(v.reason) &&
      ['original','candidate'].every(k=>text(v[k]?.account)&&readings.includes(v[k].reading)),
      'Keep each original and candidate account, viewing method, pick, reason and separate comprehension judgment.')
    return {id:v.id,source:v.source,method:v.method,pick:v.pick,reason:v.reason,
      original:{account:v.original.account,reading:v.original.reading},
      candidate:{account:v.candidate.account,reading:v.candidate.reading}}
  })
  const support=viewers.filter(v=>v.pick==='candidate'&&v.candidate.reading==='understood')
  const unresolved=viewers.filter(v=>v.candidate.reading!=='understood').map(v=>v.id)
  const dissent=viewers.filter(v=>v.pick!=='candidate').map(v=>v.id)
  const p=trial.proposal
  return seal({schema:1,kind:'lesson',scope:'project',resultHash:result.hash,id:p.id,revision:p.revision,
    question:p.question,criterion:p.criterion,viewers,unresolved,dissent,
    next:support.length===viewers.length?'creator-review':'keep-original',
    proposedPrinciple:p.principle,approval:null})
}
