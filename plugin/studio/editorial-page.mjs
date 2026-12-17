// A portable screening desk. No fetching JSON (file://) and no review
// content interpreted as markup. Media paths are fixed by the publisher.
export function editorialPage(review,decision,other,taste){
  const data=JSON.stringify([{review,decision,taste},...(other?[other]:[])]).replaceAll('<','\\u003c')
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self' file:">
<title>Comp Room · Editorial director</title>
<style>
*{box-sizing:border-box}
:root{--ink:#222325;--rule:#cecac1;--red:#aa381e;--green:#166449;--paper:#f6f4ed}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.43 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
main{max-width:1280px;margin:auto;padding:0 clamp(18px,4vw,62px) 36px}
header,footer,.row,.tools,nav,section{display:flex;align-items:center;gap:12px}
header,footer{justify-content:space-between;border-bottom:1px solid var(--ink);padding:19px 0;margin-bottom:24px}
header strong{font-size:21px;letter-spacing:-1px}header strong:before{content:"";display:inline-block;background:linear-gradient(90deg,var(--red) 47%,transparent 47% 54%,var(--ink) 54%);width:23px;height:17px;margin-right:9px;transform:skew(-14deg)}
footer{border:0;border-top:1px solid var(--rule);margin:28px 0 0;font-size:13px;color:#61605b}
small,.label,.status,#time,nav button{font:600 11px/1.45 ui-monospace,Menlo,monospace;text-transform:uppercase;letter-spacing:1.1px}
#desk{display:grid;grid-template-columns:minmax(285px, min(39%,43vh)) 1fr;gap:clamp(26px,5vw,68px);align-items:start}
aside{position:sticky;top:12px;background:#1d1c1b;border-radius:7px;color:white;overflow:hidden;box-shadow:0 9px 28px #1e10111a}
video{display:block;width:100%;aspect-ratio:9/16;background:#100d0f;max-height:72vh;object-fit:contain}
#time{font-size:11px;letter-spacing:.3px;text-align:center;flex:1;color:#f2dbab}
button,summary{font:inherit;cursor:pointer}button{border:1px solid var(--rule);border-radius:5px;background:none;padding:8px 14px;color:inherit;font-size:14px;font-weight:560}
button:hover{background:#8481771c}button:focus-visible,summary:focus-visible{outline:3px solid #ce8735;outline-offset:2px}
button[aria-pressed=true],.primary{background:var(--ink);border-color:var(--ink);color:white}
.primary:hover{background:#404144}
.tools{padding:7px;gap:4px}.tools button{border:0;padding:5px 9px;font-size:17px}
section{justify-content:space-between;flex-wrap:wrap}
article{min-width:0;overflow-wrap:anywhere}
#versions{display:flex;gap:4px}
nav{gap:5px;padding:18px 0 24px}nav button{flex:1;padding:7px 0;letter-spacing:0;font-size:12px;min-width:26px}nav{flex-wrap:wrap}
nav button.flag{color:var(--red);border-color:var(--red)}nav button.flag[aria-pressed=true]{background:var(--red);color:white}
h1{font:400 clamp(25px,2.65vw,39px)/1.13 Georgia,serif;letter-spacing:-.7px;margin:10px 0 18px}
.status{border-radius:4px;padding:5px 8px;background:#e6e2da}
.mark{color:var(--red);background:#fae4da}
.good{color:var(--green);background:#dfebe2}
.row{gap:8px;flex-wrap:wrap}
#channels{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:22px 0 12px}
#channels div{padding:10px 11px;border-radius:5px}#channels small{letter-spacing:.55px}
#channels b{display:block;font-size:15px}
#finding{font-size:17px;margin:14px 0}
#action{border-left:3px solid var(--red);padding:5px 16px;margin:15px 0}
details{border-top:1px solid var(--rule);margin:0;padding:12px 0}
summary{font-weight:600;font-size:15px}
p{margin:8px 0;white-space:pre-line}
details p{font-size:15px}details small{display:block;margin:13px 0 3px;color:#655d50}
#proof{margin-top:20px}#err{color:var(--red)}[hidden]{display:none!important}
#profile nav button{text-transform:capitalize;flex:1 0 auto;font:560 14px -apple-system,BlinkMacSystemFont,sans-serif;padding:9px}
#profile h1{font-size:clamp(23px,2.1vw,32px)}
#profile label{display:block;margin:20px 0 8px}textarea{display:block;width:100%;border:1px solid var(--rule);background:#fffdf9;color:var(--ink);border-radius:5px;font:inherit;padding:11px;margin:7px 0;resize:vertical}
@media(max-width:740px){
#desk{grid-template-columns:1fr;gap:18px}aside{position:static;width:min(100%,26vh);margin:auto}
video{max-height:43vh}.tools{gap:0;padding:5px}.tools button{padding:4px 6px}#time{font-size:9px}
nav{padding:12px 0}header{padding:12px 0;margin-bottom:14px}header .label{font-size:10px}
#channels{grid-template-columns:repeat(2,1fr)}footer{align-items:start;flex-direction:column}
button{padding:8px 10px}.row{gap:5px}}
</style>
<main>
<header><strong>Comp Room</strong><span class="label">Editorial director</span></header>
<div id="desk">
<aside><video controls playsinline preload="auto" aria-label="Reviewed film"></video>
<div class="tools"><button id="back" aria-label="Previous frame">←</button><span id="time"></span><button id="next" aria-label="Next frame">→</button></div></aside>
<article>
<section><div id="versions"></div><div class="status" id="status"></div></section>
<p role="alert" id="err"></p>
<div id="profile" hidden></div>
<div id="story">
<nav aria-label="Story passages"></nav>
<section><small id="where"></small><small id="state"></small></section>
<h1></h1>
<div class="row"><button class="primary" id="play">Play passage</button><button id="voice">Original voice</button><button id="still">Evidence frame</button></div>
<audio preload="auto" src="voice.wav"></audio>
<div id="channels"></div>
<p id="finding"></p><p id="action"></p>
<div id="proof"></div>
</div>
</article></div>
<footer><span>Review evidence only · Creator approval stays separate</span><span>Local screening &nbsp; / &nbsp; <span id="format"></span></span></footer>
</main>
<script>
const cuts=${data};
(${screen.toString()})(cuts)
</script></html>`
}

function screen(cuts){
  const $=s=>document.querySelector(s)
  const el=(tag,value,cls='')=>{const e=document.createElement(tag);e.textContent=value;e.className=cls;return e}
  const {rate:[n,d],frames}=cuts[0].review.reading.format, rate=n/d
  const video=$('video'),audio=$('audio'),pair=cuts.length===2
  const taste=cuts[0].taste,notes=new Map()
  let personal=!!taste,area=0
  const stamp=f=>(f/rate).toFixed(2)+'s'
  const pad=i=>String(i).padStart(2,'0')
  const labels={consistent:'Consistent',revise:'Revision needed','verify-source':'Verify source',clarify:'Clarify'}
  const tone=s=>s==='consistent'?'good':s?'mark':''
  const first=cuts[0].decision?.notes.findIndex(o=>o.status!=='consistent')
  let index=first>=0?first:0,version=0,end=null
  const current=()=>cuts[version].review.passages[index]
  const evidence=()=>cuts[version].decision?.notes[index]?.frame??Math.floor((current().span[0]+current().span[1])/2)
  const pause=()=>{
    video.pause();audio.pause();end=null
    $('#voice').textContent='Original voice'
    $('#play').textContent='Play passage'
  }
  function seek(f){
    pause()
    video.currentTime=(Math.max(0,Math.min(frames-1,f))+.1)/rate
  }
  function details(title,items){
    const group=el('details','')
    group.append(el('summary',title))
    for(const [key,value] of items)group.append(el('small',key),el('p',value))
    $('#proof').append(group)
  }
  function personalView(){
    const root=$('#profile'),example=taste.examples[area]
    const tabs=el('nav','')
    tabs.setAttribute('aria-label','Taste preferences')
    taste.examples.forEach((p,i)=>{
      const b=el('button',p.area)
      b.setAttribute('aria-pressed',String(i===area))
      b.onclick=()=>{area=i;draw();seek(p.frame)}
      tabs.append(b)
    })
    const sample=el('button','Play around frame '+example.frame,'primary')
    const still=el('button','Show frame')
    still.onclick=()=>seek(example.frame)
    sample.onclick=async()=>{
      if(!video.paused){pause();return}
      seek(example.frame-Math.round(2*rate))
      end=Math.min(frames/rate,example.frame/rate+3)
      try{await video.play()}catch{pause();sample.textContent='Check local media'}
    }
    const row=el('div','','row')
    row.append(sample,still)
    const label=el('label','Notes on this choice')
    const input=el('textarea','')
    input.rows=2;input.maxLength=800
    input.placeholder='What would you keep or change?'
    input.value=notes.get(area)||''
    label.append(input)
    const save=el('button','Save notes')
    const help=el('p','Notes stay on this page until saved. The profile stays unchanged.')
    save.disabled=!notes.size
    input.oninput=()=>{
      if(input.value.trim())notes.set(area,input.value)
      else notes.delete(area)
      save.disabled=!notes.size
    }
    save.onclick=()=>{
      const data={schema:1,kind:'taste-notes',review:taste.hash,film:taste.film,notes:[...notes].map(([i,text])=>{
        const {area,frame}=taste.examples[i]
        return {area,frame,text}
      })}
      const a=el('a','')
      a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
      a.download='taste-notes-'+taste.film.slice(0,12)+'.json'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    }
    const rationale=el('details','')
    rationale.append(el('summary','Why this direction'),el('p',taste.why),el('p',taste.protect))
    root.replaceChildren(tabs,el('small',example.basis+' · '+example.choice),el('h1',example.direction),
      row,el('p',example.why),el('small','In the film'),el('p',example.seen),rationale,label,save,help)
  }
  function draw(){
    const {review:r,decision:result}=cuts[version]
    const p=current(),o=result?.notes[index],viewer=r.reading.account
    const held=result?.next==='hold-for-review'
    $('#status').textContent=!result?'Awaiting review':held?'Hold for review':'Ready for creator review'
    $('#status').className='status '+(!result?'':held?'mark':'good')
    $('#versions').replaceChildren()
    $('#profile').hidden=!personal
    $('#story').hidden=personal
    if(taste)for(const [i,name] of ['Personal direction','Story review'].entries()){
      const b=el('button',name)
      b.setAttribute('aria-pressed',String(personal===(i===0)))
      b.onclick=()=>{
        if(personal===(i===0))return
        personal=i===0;draw();seek(personal?taste.examples[area].frame:evidence())
      }
      $('#versions').append(b)
    }
    else if(pair)for(const [i,name] of ['First cut','Revision'].entries()){
      const b=el('button',name)
      b.setAttribute('aria-pressed',String(i===version))
      b.onclick=()=>{if(version!==i){const f=Math.floor(video.currentTime*rate);version=i;load(f)}}
      $('#versions').append(b)
    }else $('#versions').append(el('small','Film review'))
    if(personal){personalView();return}
    $('#story nav').replaceChildren()
    for(const [i,q] of r.passages.entries()){
      const flag=result&&result.notes[i].status!=='consistent'
      const b=el('button',pad(i+1)+(flag?' !':''),flag?'flag':'')
      b.title=q.point;b.setAttribute('aria-label',q.point+(flag?' · review needed':''))
      b.setAttribute('aria-pressed',String(i===index))
      b.onclick=()=>{index=i;draw();seek(evidence())}
      $('#story nav').append(b)
    }
    $('#where').textContent=pad(index+1)+'  /  '+stamp(p.span[0])+' – '+stamp(p.span[1])
    $('#state').textContent=labels[o?.status]||'Check this passage'
    $('#state').className='status '+tone(o?.status)
    $('#story h1').textContent=p.point
    $('#channels').replaceChildren()
    if(o)for(const [k,title] of [['voice','Voice'],['caption','Caption'],['graphic','Graphic'],['silent','Muted read']]){
      const v=o[k],box=el('div','',v==='supports'?'good':v==='neutral'?'':'mark')
      box.append(el('small',title),el('b',v[0].toUpperCase()+v.slice(1)))
      $('#channels').append(box)
    }
    $('#finding').textContent=o?.observation||p.evidence
    $('#action').hidden=!o?.action;$('#action').textContent=o?.action||''
    $('#still').textContent='Frame '+evidence()
    $('#proof').replaceChildren()
    details('Recording and captions',[['Source · '+p.basis,p.evidence],['Subtitle file',p.cues.map(c=>c.text).join(' ')||'No cue here.'],
      ['Review prompts',p.leads.join(' · ')||'Review the full passage.'],
      ['Machine transcript → subtitle · clues only',p.disputed.map(c=>(c.first||'∅')+' → '+(c.draft||'∅')).join('   /   ')||
        (r.transcription==='none'?'No speech recognition run.':'No differences flagged here.')]])
    const cues=el('div','','row')
    for(const cue of p.cues){
      const f=Math.floor((cue.span[0]+cue.span[1])/2)
      const b=el('button',stamp(cue.span[0])+' · '+cue.text)
      b.onclick=()=>seek(Math.max(p.span[0],Math.min(p.span[1]-1,f)))
      cues.append(b)
    }
    $('#proof details').append(cues)
    if(pair)details('Compare the muted readings',cuts.map(({review},i)=>[i?'Revision':'First cut',review.reading.account.silent]))
    details('First viewing',[['Without sound',viewer.silent],['Heard',viewer.heard],['Takeaway',viewer.takeaway],
      ['Uncertainty',viewer.uncertainty],['Method · '+viewer.viewer,viewer.method]])
    details('What the speaker meant',[['Thesis',r.intent.account.thesis],['Listening method',r.intent.account.method]])
  }
  function load(f){
    pause();draw()
    video.onloadedmetadata=()=>seek(f)
    video.src=version?'revision.mp4':'film.mp4'
  }
  async function play(player){
    const active=!player.paused
    pause()
    if(active)return
    const [a,b]=current().span
    player.currentTime=a/rate
    end=b/rate
    try{
      await player.play()
      $(player===video?'#play':'#voice').textContent='Pause'
    }catch{$('#err').textContent='Playback failed. Check the local media files.';pause()}
  }
  function tick(){
    if(end!==null){
      if(!video.paused&&video.currentTime>=end)seek(Math.round(end*rate)-1)
      else if(!audio.paused&&audio.currentTime>=end)pause()
    }
    const shown=audio.paused?video:audio
    const frame=Math.min(frames-1,Math.floor(shown.currentTime*rate))
    if(!personal&&end===null&&video.readyState>=2&&!video.seeking&&shown===video){
      const i=cuts[version].review.passages.findIndex(p=>frame>=p.span[0]&&frame<p.span[1])
      if(i!==-1&&i!==index){index=i;draw()}
    }
    const time=(shown===audio?'Voice':'F '+frame)+'  /  '+stamp(frame)
    if($('#time').textContent!==time)$('#time').textContent=time
    requestAnimationFrame(tick)
  }
  video.onplay=()=>{if(!audio.paused){audio.pause();end=null;$('#voice').textContent='Original voice'}}
  video.onended=audio.onended=pause
  video.onpause=()=>{if(video.paused&&audio.paused){end=null;$('#play').textContent='Play passage'}}
  video.onerror=()=>{$('#err').textContent='Cannot load the picture. Keep the review folder together.'}
  $('#voice').onclick=()=>play(audio)
  $('#play').onclick=()=>play(video)
  $('#still').onclick=()=>seek(evidence())
  $('#back').onclick=()=>seek(Math.min(frames-1,Math.floor(video.currentTime*rate))-1)
  $('#next').onclick=()=>seek(Math.floor(video.currentTime*rate)+1)
  $('#format').textContent=frames+' frames · '+Number(rate.toFixed(3))+' fps'
  load(taste?taste.examples[0].frame:evidence());tick()
}
