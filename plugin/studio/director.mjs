// The host supplies the ideas. Every screenable decision is bound to the same
// take, word clock, native layer keys and protected reading intervals.
import {readFile,lstat} from 'node:fs/promises'
import {join} from 'node:path'
import {direct} from './direct.mjs'
import {sound} from './sound.mjs'
import {phrases,subtitles,sha,seal,verify,print} from './spot.mjs'
import {auditionPage} from './audition-page.mjs'

const need=(ok,msg)=>{if(!ok) throw new TypeError(msg)}
const list=(a,min,max)=>Array.isArray(a)&&a.length>=min&&a.length<=max
const label=x=>typeof x==='string'&&x.trim()&&x.length<=500&&!/[\u0000-\u001f]/.test(x)
const ink=x=>typeof x==='string'&&/^#[\da-f]{6}$/i.test(x)
const id=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,39}$/.test(x)&&x!=='constructor'
const bounded=x=>Number.isFinite(x)&&Math.abs(x)<=100000
const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max
const hash=x=>sha(JSON.stringify(x))

function clock(score,t,end=false){
  const token=typeof t==='string' && /^w(\d+)([+-]\d+)?$/.exec(t)
  const f=token ? score.words[+token[1]]?.f+Number(token[2]??0) : t
  need(integer(f,0,score.format.frames-(end?0:1)),'Invalid frame or word anchor '+t)
  return f
}
function artwork(parts){
  need(list(parts,1,200),'Use filled or stroked vector parts.')
  for(const part of parts){
    need(list(part,3,3)&&ink(part[0])&&bounded(part[1])&&part[1]>=0&&list(part[2],1,1000),
      'Each part needs a hex colour, stroke width and shapes.')
    for(const op of part[2]){
      need(Array.isArray(op)&&(
        (op[0]==='p' && op.length===2 && list(op[1],2,2000) &&
          op[1].every(v=>list(v,2,2)&&v.every(bounded))) ||
        (['r','e'].includes(op[0])&&op.length===5&&op.slice(1).every(bounded)&&op[3]>0&&op[4]>0)),
        'Expected a rectangle, ellipse or point path.')
    }
  }
  return parts
}

// Subdivide ease into ordinary editable keys. Both renderers interpolate these
// same samples. Do not depend on the operator's default AE spatial handles.
function motion(poses,score,span,linear){
  need(list(poses,1,1000),'Each layer needs at least one pose.')
  const tracks={position:[],scale:[],rotation:[],opacity:[]}
  let prev
  for(const pose of poses){
    need(list(pose,3,7)&&pose.slice(1).every(bounded),'Pose needs frame, x, y and optional scale, angle, opacity and height.')
    const [time,x,y,s=100,r=0,a=100,sy=s]=pose
    const f=clock(score,time,true), v=[x,y,s,sy,r,a]
    need(f>=span[0] && f<=span[1] && (!prev || f>prev.f) && a>=0 && a<=100,
      'Order distinct poses inside the layer span. Opacity is 0 to 100.')
    const steps=!prev||linear?1:Math.min(12,f-prev.f)
    for(let j=1;j<=steps;j++){
      const k=prev?prev.f+Math.round((f-prev.f)*j/steps):f
      const u=prev?(k-prev.f)/(f-prev.f):1, t=u*u*(3-2*u)
      const [X,Y,S,H,R,A]=j===steps?v:v.map((z,i)=>Math.round((prev.v[i]+(z-prev.v[i])*t)*10000)/10000)
      tracks.position.push([k,X,Y])
      tracks.scale.push([k,S,H])
      tracks.rotation.push([k,R])
      tracks.opacity.push([k,A])
    }
    prev={v,f}
  }
  for(const [key,rows] of Object.entries(tracks)){
    if(rows.every(row=>row.slice(1).every((v,i)=>v===rows[0][i+1]))) tracks[key]=[rows[0]]
  }
  return tracks
}

export function makeLayer(d,score,art,media=false){
  const {width:w,frames}=score.format
  need(id(d?.id),'Expected an artwork ID.')
  const span=d.span===undefined?[0,frames]:d.span
  need(list(span,2,2),'Expected a two-frame range for '+d.id)
  const range=[clock(score,span[0]),clock(score,span[1],true)]
  need(range[0]<range[1],'Empty layer '+d.id)
  const layer={id:d.id,name:d.id,span:range,...motion(d.poses,score,range,d.linear===true)}
  if(media)return layer
  if(d.text!==undefined){
    const {size,color,font,face,maxWidth=w*.84}=d
    need(!d.parts && label(d.text) && bounded(size)&&size>=1&&ink(color)&&
      label(font)&&label(face)&&bounded(maxWidth)&&maxWidth>0,'Text needs copy, size, colour, font, face and optional maxWidth.')
    layer.text=d.text
    layer.style={size,color,font,face,maxWidth}
  } else {
    art[d.id]=artwork(d.parts)
    layer.art=d.id
  }
  return layer
}

function picture(score,idea,cut,captions){
  const {width:w,height:h,frames}=score.format
  const layers=[],art={},seen=new Set(),side=Math.min(w,h)
  const add=d=>{
    need(!seen.has(d?.id),'Expected a distinct artwork ID.')
    const layer=makeLayer(d,score,art)
    seen.add(d.id)
    layers.push(layer)
  }
  need(ink(idea.background)&&list(idea.layers,1,1200),'Supply a background and original animation layers.')
  add({id:'ground',parts:[[idea.background,0,[['r',0,0,w,h]]]],poses:[[0,0,0]]})
  for(const layer of idea.layers) add(layer)
  const action=layers.slice(1)
  for(const shot of cut.shots){
    need(action.some(l=>l.span[0]<=shot.hit && l.span[1]>=shot.read[1]),
      'Sketch the read in '+shot.id+'. No artwork covers it.')
  }
  need(action.some(l=>['position','scale','rotation','opacity'].some(k=>l[k].length>1)),
    'Each treatment needs actual motion.')
  const signature=hash(action.map(l=>[l.span,l.position,l.scale,l.rotation,l.opacity,
    l.art?art[l.id].map(([,width,ops])=>[width,ops]):l.text]))
  if(idea.captions){
    const {font,face,color,size=side*.054,y=h*.83}=idea.captions
    for(const [i,{text,span:[a,b]}] of captions.entries()){
      const land=Math.min(Math.round(.12*score.format.rate[0]/score.format.rate[1]),Math.floor((b-a)/4))
      const poses=land>1?[[a,w/2,y+size*.2,98,0,55,90],[a+land,w/2,y]]:[[a,w/2,y]]
      add({id:'caption-'+i,text,span:[a,b],poses,font,face,color,size,maxWidth:w*.82})
    }
  }
  const markers=cut.markers.map(m=>({f:m.frame,label:m.notes.join(' / ')}))
  const graph=seal({kind:'animatic',schema:1,revision:1,root:'Sketch '+idea.id+' '+hash([score.hash,idea]).slice(0,10),
    planHash:cut.hash,sceneHash:score.hash,format:{...score.format,audioHz:48000},
    layers,art,markers,landmarks:[],warnings:['Timing sketch. Verify the art, font metrics and final plates separately.']})
  need(Buffer.byteLength(print(graph))<4000000,'Sketch exceeds the native 4 MB limit. Simplify the motion.')
  return {graph,signature}
}

function treatment(score,t,maxCuts){
  need(id(t?.id)&&[t.title,t.premise,t.risk,t.payoff].every(label)&&list(t.beats,1,250),
    'Name each idea, premise, risk, payoff and beats.')
  const cues=[], events=[],hits=[],edits={}
  const beats=t.beats.map(b=>{
    const {at,start,sound:cue,...beat}=b
    const frame=clock(score,at)
    cues.push({id:b.id,frame})
    if(cue){
      need(['wood','paper','metal'].includes(cue.material)&&Number.isFinite(cue.gainDb),
        'Choose a material and gainDb for a contact.')
      events.push({id:b.id,hit:frame,span:[frame,frame+1]})
      hits.push({id:b.id,object:b.subject,verb:'contact',cue:cue.material,f:frame,sample:Math.round(frame*score.format.rate[1]*48000/score.format.rate[0])})
      edits[b.id]={gainDb:cue.gainDb}
    }
    return {...beat,cue:b.id,lead:frame-clock(score,start)}
  })
  const reel={schema:1,intent:t.intent,format:score.format,mix:true,maxCuts,cues,beats}
  const cut=direct(reel)
  const captions=phrases(score.words,score.format,t.breaks,t.keepWithPrevious)
  const {graph,signature}=picture(score,t,cut,captions)
  const audio={scene:{format:graph.format,id:t.id,events,revision:1},hash:cut.hash,hits,contacts:[]}
  return {graph,signature,reel,cut,captions,audio,edits}
}

export function compileIdeas(score,ideas){
  verify(score,'spot')
  need(ideas?.schema===1 && ideas.spot===score.hash,'These directions belong to another take or brief.')
  const {treatments,recommend,why,maxCuts,opening}=ideas
  need(list(treatments,3,3)&&new Set(treatments.map(t=>t?.id)).size===3 &&
    treatments.some(t=>t?.id===recommend) && label(why),'Give three distinct directions, one recommendation and the reason.')
  need(integer(opening,1,score.format.frames),'Choose an opening length in frames.')
  const builds=treatments.map(t=>treatment(score,t,maxCuts))
  need(new Set(builds.map(b=>b.signature)).size===3,'A recolour is not a new action. Change the storyboard.')
  return builds
}

async function dialogue(root,score){
  const path=join(root,'voice.wav')
  need((await lstat(path)).isFile(),'Keep the original voice beside the score.')
  const bytes=await readFile(path)
  need(sha(bytes)===score.dialogue.sha256,'The dialogue changed. Start from a fresh spot.')
  return bytes
}
// Compare the sampled keys before and after a proposed local repair. Preserve
// painter order and copy even if regrouping captions changes their ordinal IDs.
function protectedArt(graph,from,to){
  if(from===to)return []
  function section(track,a,b){
    function at(t){
      const j=track.findIndex(row=>row[0]>=t)
      if(j<0)return track.at(-1).slice(1)
      if(!j||track[j][0]===t)return track[j].slice(1)
      const u=track[j-1],v=track[j],k=(t-u[0])/(v[0]-u[0])
      return u.slice(1).map((x,i)=>x+(v[i+1]-x)*k)
    }
    // ae_render_frame samples at FRAME_PICK = .25 inside the frame.
    // A changed outgoing slope on the last protected key is visible there.
    return [at(a),...track.filter(k=>k[0]>a&&k[0]<b-1),at(b-1),at(b-.75)]
  }
  const rows=[]
  for(const layer of graph.layers){
    const a=Math.max(from,layer.span[0]),b=Math.min(to,layer.span[1])
    if(a>=b)continue
    rows.push([a,b,layer.text,layer.style,graph.art[layer.art],
      ...['position','scale','rotation','opacity'].map(k=>section(layer[k],a,b))])
  }
  return rows
}

function guard(original,trial,score,builds){
  verify(original,'audition')
  verify(trial,'trial')
  const {format,span}=trial.proposal??{}
  const frames=score.format.frames
  need(original.score.hash===score.hash && format?.width===score.format.width &&
    format.height===score.format.height && format.frames===frames &&
    hash(format.rate)===hash(score.format.rate) && list(span,2,2) &&
    integer(span[0],0,frames-1) && integer(span[1],span[0]+1,frames),
    'Use the same performance, brief and format for a local trial.')
  const before=compileIdeas(score,original.ideas)
  const changed=[]
  for(const [i,b] of builds.entries()){
    const old=before[i]
    need(old.graph.hash===original.graphs[i] && old.audio.scene.id===b.audio.scene.id,
      'Keep the original build and direction order for a local trial.')
    if(old.graph.hash===b.graph.hash)continue
    need(hash([b.audio,b.edits])===hash([old.audio,old.edits]),
      'The shot plan or soundtrack changed. Keep this correction visual.')
    for(const [start,end] of [[0,span[0]],[span[1],frames]]){
      need(hash(protectedArt(old.graph,start,end))===hash(protectedArt(b.graph,start,end)),
        'Artwork changed outside the trial at ['+start+', '+end+'). Check interpolated keys.')
    }
    changed.push(b.audio.scene.id)
  }
  need(changed.length===1,'Revise exactly one direction for this comparison.')
  return {original:original.hash,trial:trial.hash,span,id:changed[0],next:'Recheck native pixels before comparing.'}
}

export async function audition(score,ideas,root,original,trial){
  const builds=compileIdeas(score,ideas)
  const voice=await dialogue(root,score)
  const repair=original!==undefined||trial!==undefined ? guard(original,trial,score,builds) : undefined
  const record=seal({kind:'audition',schema:1,score,ideas,graphs:builds.map(b=>b.graph.hash),repair})
  const files={'audition.json':print(record),'voice.wav':voice}
  const show=builds.map(({graph,cut,audio,edits},i)=>{
    const {id,title,premise,risk,payoff}=ideas.treatments[i]
    const track='track-'+i+'.wav'
    files[track]=sound(audio,{dialogue:voice,edits}).files['mix.wav']
    return {id,title,premise,risk,payoff,track,graph,shots:cut.shots}
  })
  files['index.html']=auditionPage({show,opening:ideas.opening,recommend:ideas.recommend,why:ideas.why,hash:record.hash})
  return files
}
export async function develop(record,pick,root){
  verify(record,'audition')
  if(pick?.kind==='directed-pick')verify(pick,'directed-pick')
  const {score,ideas}=record
  const selection=pick===undefined?'recommendation':'saved-choice'
  if(pick===undefined){
    const i=ideas.treatments.findIndex(t=>t.id===ideas.recommend)
    pick={schema:1,audition:record.hash,graph:record.graphs[i],id:ideas.recommend}
  }
  const index=ideas.treatments.findIndex(t=>t.id===pick?.id)
  need(index>=0 && pick.schema===1 && pick.audition===record.hash && pick.graph===record.graphs[index],
    'Wrong or stale selection. Use the matching audition and saved pick.')
  const {graph,reel,cut,captions,audio,edits}=compileIdeas(score,ideas)[index]
  need(graph.hash===pick.graph,'The sketch compiler changed. Screen the new directions.')
  const voice=await dialogue(root,score)
  const {manifest,files}=sound(audio,{dialogue:voice,edits})
  const preview=await readFile(join(root,'track-'+index+'.wav'))
  need(sha(preview)===manifest.master.sha256,'The screening mix changed. Rebuild from the original spot.')
  const work=cut.shots.map((s,i)=>{
    const outgoing=cut.bridges.find(b=>b.from===s.id)
    return {...s,localHit:s.hit-s.start,role:'art-'+s.id,
      heard:score.words.filter(w=>w.f>=s.start&&w.f<s.end).map(w=>w.w).join(' '),
      incoming:cut.bridges.find(b=>b.to===s.id)??null,
      outgoing:outgoing??null,previous:cut.shots[i-1]?.id??null}
  })
  const seams=[...new Set(cut.shots.slice(1).flatMap(s=>[-2,-1,0,1].map(i=>s.start+i))
    .filter(f=>f>=0&&f<score.format.frames))]
  const handoff={schema:1,stage:'animatic',approval:null,selection,pick,repair:record.repair?.id===pick.id?record.repair:undefined,brief:score.brief,source:score.source,
    recommended:ideas.recommend,why:ideas.why,cut:cut.hash,mix:manifest.master.sha256,
    holdLastFrame:score.hold,checkOnsets:score.timing,transcription:score.transcription,work,sources:cut.sources,
    inspect:[...new Set([...cut.inspect,...seams,score.picture-1])].sort((a,b)=>a-b),
    next:'Inspect the sketch. Build the original artwork and verified sources before final assembly.'}
  const board={schema:1,id:'study-'+record.hash.slice(0,16),revision:1,rate:score.format.rate,
    directions:[{id:pick.id,title:ideas.treatments[index].title.slice(0,290),clip:'sketch.mp4',
      frames:score.format.frames,label:'Native timing study',objects:[...new Set(work.map(s=>s.subject))],
      chapters:work.map(s=>({frame:s.hit,title:(s.id+' / '+s.action).slice(0,290)}))}]}
  return {...files,'board.json':print(board),'sound.json':print(manifest),'graph.json':print(graph),'cut.json':print(cut),
    'reel.json':print(reel),'captions.json':print(captions),'captions.srt':subtitles(captions,score.format),
    'production.json':print(handoff)}
}
