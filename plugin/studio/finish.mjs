// Prepare verified local media for an editable production. AE remains a separate,
// supervised step. A design describes the staging and never contains host code.
import {readFile,writeFile,lstat,mkdir} from 'node:fs/promises'
import {createReadStream} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {seal,verify,sha,print,subtitles} from './spot.mjs'
import {readPcm16,writePcm16} from './wav.mjs'
import {format as videoFormat} from './portrait.mjs'
import {sound} from './sound.mjs'
import {compileIdeas,makeLayer} from './director.mjs'
import {editorial,editorialUsage} from './editorial.mjs'
import {commissionCommand,commissionUsage} from './commission.mjs'
import {pitchCommand,pitchUsage} from './pitch.mjs'
import {volumeCommand,volumeUsage,workerMode} from './volume.mjs'

const need=(ok,reason)=>{if(!ok)throw new TypeError(reason)}
const json=async path=>JSON.parse(await readFile(path,'utf8'))
const run=promisify(execFile)
const integer=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b
const id=s=>typeof s==='string'&&/^[a-z][a-z0-9-]{0,39}$/.test(s)&&s!=='constructor'

async function media(path){
  const stat=await lstat(path)
  need(stat.isFile()&&stat.size>0,'Expected a local media file.')
  const digest=createHash('sha256')
  for await(const chunk of createReadStream(path))digest.update(chunk)
  return {path,bytes:stat.size,sha256:digest.digest('hex')}
}
export async function speaker(score,path){
  verify(score,'spot')
  const take=await media(resolve(path))
  need(take.sha256===score.source,'Recording changed since spotting.')
  return seal({schema:1,kind:'speaker',format:score.format,source:take,picture:score.picture,
    hold:score.hold,score:score.hash,root:'Speaker '+score.hash.slice(0,12)})
}
async function probe(path,format){
  const still=/\.png$/i.test(path)
  need(still||/\.(mov|mp4)$/i.test(path),'Use MOV, MP4 or single PNG plates.')
  const file=await media(path)
  const args=['-v','error','-protocol_whitelist','file','-f',still?'png_pipe':'mov','-select_streams','v',
    '-show_streams','-show_entries','stream=width,height,nb_frames,avg_frame_rate,r_frame_rate,sample_aspect_ratio,start_time:stream_side_data=rotation',
    '-of','json',path]
  const streams=JSON.parse((await run('ffprobe',args,{timeout:30000})).stdout).streams
  need(streams?.length===1,'Supply one picture per plate.')
  const s=streams[0], [n,d]=format.rate
  need(s.width===format.width&&s.height===format.height,'Plate dimensions differ from the study.')
  if(!still){
    const spec=videoFormat(s),[a,b]=spec.rate.split('/').map(Number)
    need(a*d===b*n&&Number(s.start_time)===0&&spec.frames<=format.frames+Math.ceil(n/d)*30,
      'Conform the plate rate, start and length to the study.')
    const pts=JSON.parse((await run('ffprobe',['-v','error','-protocol_whitelist','file','-f','mov','-select_streams','v:0',
      '-show_entries','packet=pts_time','-of','json',path],{timeout:60000,maxBuffer:4000000})).stdout)
    const times=pts.packets.map(p=>Number(p.pts_time)).sort((a,b)=>a-b)
    need(times.length===spec.frames&&times.every((v,i)=>Math.abs(v*n/d-i)<.05),'Variable frame rate in plate.')
    return {...file,frames:spec.frames,still}
  }
  return {...file,still}
}

// Stems are deliberately the full length of the cut. Refuse clipping and
// truncated sources instead of normalizing, looping or fading a performance.
export function master(format,tracks){
  const samples=Math.round(format.frames*48000*format.rate[1]/format.rate[0])
  const data=new Float64Array(samples*2)
  for(const {wav,gainDb} of tracks){
    need(Number.isFinite(gainDb)&&gainDb>=-72&&gainDb<=24,'Check stem gain in dB.')
    const {channels,pcm}=readPcm16(wav,48000,samples),gain=10**(gainDb/20)
    for(let i=0;i<samples;i++){
      const j=i*channels*2
      data[i*2]+=pcm.readInt16LE(j)*gain
      data[i*2+1]+=pcm.readInt16LE(channels===1?j:j+2)*gain
    }
  }
  let peak=0
  for(const v of data)peak=Math.max(peak,Math.abs(v))
  need(peak>0&&peak<32767,'Mix is silent or clips. Check all stem levels.')
  return {wav:writePcm16(Int16Array.from(data,Math.round),48000,2),peakDb:20*Math.log10(peak/32768)}
}

// Keep the approved contour of the gesture and move its framing separately.
function shifted(track,move){
  if(!move)return track
  need(Array.isArray(move)&&move.length&&move.every((r,i)=>r.length===3&&integer(r[0],(move[i-1]?.[0]??-1)+1,1080000)&&
    r.slice(1).every(v=>Number.isFinite(v)&&Math.abs(v)<=100000)),'Supply ordered frame and x,y shifts.')
  const sample=(rows,f)=>{
    const i=rows.findIndex(t=>t[0]>=f)
    if(i<0)return rows.at(-1).slice(1)
    if(!i)return rows[0].slice(1)
    const a=rows[i-1],b=rows[i],k=(f-a[0])/(b[0]-a[0])
    return [1,2].map(j=>a[j]+k*(b[j]-a[j]))
  }
  const times=[...new Set([...track,...move].map(r=>r[0]))].sort((a,b)=>a-b)
  return times.map(f=>{
    const [x,y]=sample(track,f),[dx,dy]=sample(move,f)
    return [f,x+dx,y+dy]
  })
}

// Reuse the selected phrase boundaries. Accented phrases get one restrained
// overshoot. A very short phrase goes straight to its final readable pose.
function typeRun(d,captions,format,cut,design){
  const {from=0,to=captions.length,x=format.width/2,y:baseY=format.height*.78,accents=[],omit=[],accent={}}=d.captions
  need(integer(from,0,captions.length-1)&&integer(to,from+1,captions.length)&&
    [accents,omit].every(list=>Array.isArray(list)&&list.every(i=>integer(i,from,to-1))),'Use indices from captions.json.')
  const windows=new Map()
  for(const [index,first,last] of d.captions.windows??[]){
    need(integer(index,from,to-1)&&!windows.has(index)&&!omit.includes(index)&&
      integer(first,captions[index].span[0],captions[index].span[1]-1)&&integer(last,first+1,captions[index].span[1]),
      'Trim within the original spoken phrase or omit a duplicate.')
    windows.set(index,[first,last])
  }
  const fps=format.rate[0]/format.rate[1]
  return captions.flatMap(({text,span:[a,b]},i)=>{
    if(i<from||i>=to||omit.includes(i))return []
    if(windows.has(i))[a,b]=windows.get(i)
    const stress=accents.includes(i),style=stress?{...d.captions,...accent}:d.captions
    const shot=cut.shots.find(s=>s.start<=a&&a<s.end)
    const stage=design.shots?.[shot?.id]
    const y=stage?.captionY??d.captions.positions?.[stage?.mode]??baseY
    const top=y-style.size*.65,bottom=y+style.size*.88
    need(top>=0&&bottom<=format.height,'Caption '+i+' is outside the picture.')
    for(const s of cut.shots){
      if(s.end<=a||b<=s.start)continue
      const band=design.shots?.[s.id]?.avoid
      if(band)need(bottom<=band[0]||top>=band[1],'Caption '+i+' crosses the protected band in '+s.id)
    }
    const land=Math.min(Math.round(.105*fps),Math.floor((b-a)*.23))
    const poses=land<2?[[a,x,y]]:[[a,x,y+style.size*.28,95,0,62,84],
      [a+land,x,y,stress?103:100,0,100,stress?107:100]]
    if(stress&&land>=2)poses.push([a+2*land,x,y])
    return [{id:d.id+'-'+i,slot:d.slot,text,span:[a,b],poses,font:style.font,face:style.face,size:style.size,
      color:style.color,maxWidth:style.maxWidth}]
  })
}

export function compose(record,handoff,design,portrait,plates,audio){
  verify(record,'audition')
  const {score,ideas}=record, {format}=score, {frames}=format
  const select=handoff?.pick, index=ideas.treatments.findIndex(t=>t.id===select?.id)
  if(select?.kind==='directed-pick')verify(select,'directed-pick')
  need(handoff?.stage==='animatic'&&index>=0&&select.audition===record.hash&&select.graph===record.graphs[index]&&
    design?.schema===1&&design.graph===select.graph&&id(design.id),'Use the exact selected study and choice.')
  const {graph,cut,captions}=compileIdeas(score,ideas)[index]
  need(!design.title||typeof design.title==='string'&&design.title.trim()&&design.title.length<=140,'Supply a short title.')
  need(handoff.source===score.source&&graph.hash===design.graph&&cut.hash===handoff.cut,'Rebuild from the original take and shot plan.')
  if(portrait){
    verify(portrait,'speaker')
    need(portrait.score===score.hash&&portrait.source.sha256===score.source,'Wrong speaker or recording.')
  }
  const art={},layers=[],seen=new Set(),used=new Set(),inherited=[],slots=new Map()
  const byId=new Map(graph.layers.map(l=>[l.id,l]))
  need(Array.isArray(design.layers)&&design.layers.length&&design.layers.length<=1200,'Specify the picture layers in painter order.')
  const staged=design.layers.flatMap(d=>d?.captions?typeRun(d,captions,format,cut,design):[d])
  need(staged.length<=1600,'Too many layers after expanding the captions.')
  for(const d of staged){
    need(d&&id(d.id)&&!seen.has(d.id),'Expected a unique production layer ID.')
    seen.add(d.id)
    let layer
    if(d.keep){
      const src=byId.get(d.keep)
      need(src&&!d.media&&!d.poses&&!d.text&&!d.parts,'Unknown or conflicting study layer '+d.keep)
      const [a,b]=d.span??src.span
      need(integer(a,src.span[0],src.span[1]-1)&&integer(b,a+1,src.span[1]),'Cannot extend an inherited layer.')
      const [dx,dy]=d.shift??[0,0]
      need([dx,dy].every(k=>Number.isFinite(k)&&Math.abs(k)<100000),'Invalid stage shift.')
      layer={...src,id:d.id,name:d.id,span:[a,b],position:shifted(src.position,d.move).map(([f,x,y])=>[f,x+dx,y+dy])}
      if(src.art){art[d.id]=graph.art[src.art];layer.art=d.id}
      inherited.push([d.id,d.keep])
    }else if(d.media){
      const actor=d.media==='speaker', source=actor?portrait:plates.get(d.media)
      need(source&&!d.text&&!d.parts,'Missing or conflicting media '+d.media)
      const [a,b]=d.span??[0,frames], offset=actor?a:d.offset??0
      need(integer(a,0,frames-1)&&integer(b,a+1,frames)&&integer(offset,0,100000)&&
        (actor?d.offset===undefined:source.still?offset===0:offset+b-a<=source.frames),'Short or retimed source '+d.media)
      layer=makeLayer({...d,poses:d.poses??[[a,0,0]],span:[a,b]},score,art,true)
      layer.media=d.media;layer.offset=offset
      used.add(d.media)
    }else layer=makeLayer(d,score,art)
    if(d.tracking!==undefined){
      need(layer.text&&integer(d.tracking,-150,500),'Tracking needs editable type and a value from -150 to 500.')
      layer.style={...layer.style,tracking:d.tracking}
    }
    if(d.opacity){
      need(Array.isArray(d.opacity)&&d.opacity.length&&d.opacity.every((r,i)=>r.length===2&&
        integer(r[0],(d.opacity[i-1]?.[0]??-1)+1,frames)&&Number.isFinite(r[1])&&r[1]>=0&&r[1]<=100),
        'Use ordered frame and opacity pairs.')
      layer.opacity=d.opacity
    }
    if(d.slot!==undefined){
      need(layer.text&&id(d.slot),'Give only text an exclusive slot with a short name.')
      if(!slots.has(d.slot))slots.set(d.slot,[])
      slots.get(d.slot).push(layer)
    }
    layers.push(layer)
  }
  // Check reuse of the same reading space in time order, independent of stack order.
  for(const [name,group] of slots){
    group.sort((a,b)=>a.span[0]-b.span[0])
    for(let i=1;i<group.length;i++){
      const a=group[i-1],b=group[i],start=b.span[0],end=Math.min(a.span[1],b.span[1])
      need(start>=end,'Text slot '+name+': '+a.id+' and '+b.id+' overlap at frames '+start+'–'+(end-1)+'.')
    }
  }
  need(inherited.length,'Carry at least one selected study layer into the production.')
  for(const k of plates.keys())need(used.has(k),'Unbound plate '+k)
  const shots=cut.shots.map(s=>{
    const entry=design.shots?.[s.id],mode=entry?.mode
    need(['studio','split','world','picture'].includes(mode),'Stage every shot including '+s.id)
    if(entry.avoid!==undefined)need(Array.isArray(entry.avoid)&&entry.avoid.length===2&&
      integer(entry.avoid[0],0,format.height-1)&&integer(entry.avoid[1],entry.avoid[0]+1,format.height),'Supply a vertical band to protect.')
    const covers=l=>l.span[0]<=s.hit&&l.span[1]>=s.read[1]&&
      l.opacity.some((r,i)=>r[1]>0&&(l.opacity[i-1]?.[0]??-1)<s.read[1]&&(l.opacity[i+1]?.[0]??frames)>s.hit)
    if(mode==='studio'||mode==='split'){
      const actor=layers.findIndex(l=>l.media==='speaker'&&covers(l))
      need(actor>=0,'Speaker must cover the read in '+s.id)
      if(entry.behind)need(layers.some((l,i)=>i<actor&&l.id===entry.behind&&l.text&&covers(l)),'Missing behind-head text in '+s.id)
    }
    if(mode==='world')need(plates.has(entry.plate)&&!plates.get(entry.plate).still&&
      layers.some(l=>l.media===entry.plate&&covers(l)),'World needs a moving plate on its read in '+s.id)
    return {...s,mode,behind:entry.behind??null,plate:entry.plate??null,avoid:entry.avoid??null}
  })
  const markers=cut.markers.map(m=>({f:m.frame,label:m.notes.map(t=>{
    const shot=shots.find((s,i)=>s.start===m.frame&&t===s.id+' / '+cut.shots[i].mode)
    return shot?shot.id+' / '+shot.mode:t
  }).join(' / ')}))
  const film=seal({kind:'production',schema:1,revision:1,root:'Film '+design.id+' '+sha(JSON.stringify(design)).slice(0,10),
    planHash:cut.hash,sceneHash:graph.hash,format:graph.format,layers,art,markers,landmarks:[],
    speaker:used.has('speaker')?portrait:null,media:[...plates].map(([id,file])=>({id,...file})),audio,shots,inherited,
    warnings:['Check the rendered crossings, matte edges, fonts, voice and music by ear.']})
  need(Buffer.byteLength(print(film))<4000000,'The native graph must fit under 4 MB.')
  const board={schema:1,id:design.id,revision:1,rate:format.rate,directions:[{id:design.id,title:design.title||design.id,
    clip:'film.mp4',frames,label:'Production',objects:[...new Set(shots.map(s=>s.subject))],
    chapters:shots.map(s=>({frame:s.hit,title:s.action.slice(0,290)}))}]}
  return {'film.json':print(film),'board.json':print(board),'captions.srt':subtitles(captions,format),
    'inspect.json':print({schema:1,projectApproval:null,source:record.hash,choice:select.id,graph:film.hash,transcription:score.transcription,
      shots,joins:cut.bridges,frames:[...new Set([...cut.inspect,...layers.filter(l=>l.media).flatMap(l=>[l.span[0],l.span[1]-1])])].sort((a,b)=>a-b)})}
}

export async function prepare(book,draft,file,out){
  const record=await json(book),handoff=await json(resolve(draft,'production.json')),design=await json(file)
  verify(record,'audition');verify(record.score,'spot')
  const relative=p=>resolve(dirname(file),p)
  const portrait=design.speaker?await json(relative(design.speaker)):null
  if(portrait)need((await media(portrait.source.path)).sha256===record.score.source,'Speaker bytes changed.')
  const plates=new Map(),format=record.score.format
  for(const [key,path] of Object.entries(design.plates??{})){
    need(id(key)&&key!=='speaker','Use short plate names distinct from speaker.')
    plates.set(key,await probe(relative(path),format))
  }
  const wav=await readFile(resolve(draft,'mix.wav'))
  const index=record.ideas.treatments.findIndex(t=>t.id===handoff.pick?.id)
  need(index>=0&&sha(wav)===handoff.mix&&sha(await readFile(resolve(dirname(book),'track-'+index+'.wav')))===handoff.mix,
    'The selected screening soundtrack changed.')
  const dialogue=await readFile(resolve(draft,'dialogue.wav'))
  need(sha(dialogue)===record.score.dialogue.sha256,'Dialogue differs from the original score.')
  const {audio:plan,edits}=compileIdeas(record.score,record.ideas)[index]
  need(sound(plan,{dialogue,edits}).manifest.master.sha256===handoff.mix,'Soundtrack does not belong to the chosen direction.')
  const tracks=[{wav,gainDb:design.voiceDb??0,source:handoff.mix}]
  need(!design.stems||Array.isArray(design.stems)&&design.stems.length<=8,'Supply up to eight sound beds.')
  for(const stem of design.stems??[]){
    const path=relative(stem.path)
    const stat=await lstat(path)
    need(stat.isFile()&&stat.size<=40000000,'Use a local PCM WAV stem.')
    const wav=await readFile(path)
    tracks.push({wav,gainDb:stem.gainDb??0,source:sha(wav)})
  }
  const mix=master(format,tracks)
  const audio={path:resolve(out,'master.wav'),bytes:mix.wav.length,sha256:sha(mix.wav),peakDb:mix.peakDb,
    stems:tracks.map(({source,gainDb})=>({source,gainDb}))}
  const files=compose(record,handoff,design,portrait,plates,audio)
  return {'master.wav':mix.wav,...files}
}

import {transferUsage,transferCommand} from './transfer.mjs'
import {present} from './presenter.mjs'
async function cli(args){
  const [cmd,...a]=args
  if(cmd==='present')return console.log(print(await present(a)))
  if(['transfer','bind-press','plate-press'].includes(cmd))return console.log(print(transferCommand(cmd,a)))
  if(['volume','flight','revolve'].includes(cmd))return console.log(print(await volumeCommand(cmd,a)))
  if(['outline','pitch','select-study'].includes(cmd)){
    const result=pitchCommand(cmd,a)
    if(result.status==='hold')process.exitCode=3
    return console.log(print(result))
  }
  if(['commission','choose','reflect','feedback'].includes(cmd))return console.log(await commissionCommand(cmd,a))
  if(['intent','reading','editorial','decide','compare-readings'].includes(cmd))return console.log(await editorial(cmd,a))
  if(cmd==='speaker'&&a.length===3){
    const s=await speaker(await json(a[0]),a[1])
    await writeFile(a[2],print(s),{flag:'wx',mode:0o600})
    return console.log(s.hash)
  }
  if(cmd==='build'&&a.length===4){
    const out=resolve(a[3]),files=await prepare(...a)
    await mkdir(out,{mode:0o700})
    for(const name of ['master.wav','captions.srt','board.json','inspect.json','film.json'])
      await writeFile(resolve(out,name),files[name],{flag:'wx',mode:0o600})
    return console.log(JSON.parse(files['film.json']).hash)
  }
  if(cmd==='verify'&&a.length===1){
    const g=await json(a[0]);verify(g,'production')
    for(const f of [...g.media,g.audio,...(g.speaker?[g.speaker.source]:[])]){
      need((await media(f.path)).sha256===f.sha256,'Changed media. Rebuild before opening AE.')
    }
    return console.log(g.hash)
  }
  const usage='finish.mjs speaker spot.json take.mov speaker.json | build audition.json draft design.json new-folder | verify film.json | '+commissionUsage+' | '+editorialUsage+' | '+pitchUsage
  if(cmd==='--help')return console.log(usage+' | '+volumeUsage+' | '+transferUsage+' | present scene.json new-folder')
  throw new TypeError(usage)
}
if(!workerMode&&process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))
  cli(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=2})
