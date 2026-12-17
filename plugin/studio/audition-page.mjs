// Self-contained offline player. The voice is the clock, including on a switch.
// No project paths, external fonts, scripts, or executable input from the brief.
function playbook(book){
  const $=id=>document.getElementById(id)
  const {show,opening,hash,recommend,why}=book
  const {width,height,frames,rate:[n,d]}=show[0].graph.format, fps=n/d
  const canvas=$('frame'), ctx=canvas.getContext('2d')
  canvas.width=width
  canvas.height=height
  const tracks=show.map(s=>new Audio(s.track))
  let selected=0, frame=0, playing=false, limit=frames, visible=true, silent=false, tick, run=0
  function sample(keys,f){
    if(f<=keys[0][0]) return keys[0].slice(1)
    const k=keys.findIndex(row=>row[0]>f)
    if(k<0) return keys.at(-1).slice(1)
    const a=keys[k-1], b=keys[k], t=(f-a[0])/(b[0]-a[0])
    return a.slice(1).map((v,i)=>v+(b[i+1]-v)*t)
  }
  function draw(layer,graph,f){
    if(f<layer.span[0]||f>=layer.span[1]||(!visible&&layer.id.startsWith('caption-')))return
    ctx.save()
    const [x,y]=sample(layer.position,f), [w,h]=sample(layer.scale,f)
    ctx.translate(x,y)
    ctx.rotate(sample(layer.rotation,f)[0]*Math.PI/180)
    ctx.scale(w/100,h/100)
    ctx.globalAlpha=sample(layer.opacity,f)[0]/100
    if(layer.text){
      const style=layer.style
      ctx.font=style.size+'px "'+style.face.replace(/["\\]/g,'')+'", sans-serif'
      ctx.textAlign='left'
      ctx.textBaseline='alphabetic'
      ctx.fillStyle=style.color
      const m=ctx.measureText(layer.text), mw=m.actualBoundingBoxLeft+m.actualBoundingBoxRight
      const scale=Math.min(1,style.maxWidth/Math.max(mw,1))
      ctx.scale(scale,scale)
      ctx.fillText(layer.text,m.actualBoundingBoxLeft-mw/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)
    }else{
      for(const [ink,stroke,ops] of graph.art[layer.art]){
        ctx.beginPath()
        for(const [shape,a,b,c,d] of ops){
          if(shape==='r')ctx.rect(a,b,c,d)
          else if(shape==='e'){ctx.moveTo(a+c,b);ctx.ellipse(a,b,c,d,0,0,Math.PI*2)}
          else{
            ctx.moveTo(...a[0])
            for(let i=1;i<a.length;i++)ctx.lineTo(...a[i])
            if(!stroke)ctx.closePath()
          }
        }
        if(stroke){
          ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=ink;ctx.lineWidth=stroke;ctx.stroke()
        }else{ctx.fillStyle=ink;ctx.fill()}
      }
    }
    ctx.restore()
  }
  const number=i=>String(i).padStart(2,'0')
  function paint(t){
    frame=Math.min(frames-1,Math.max(0,t))
    const {graph,shots}=show[selected]
    ctx.clearRect(0,0,width,height)
    for(const layer of graph.layers)draw(layer,graph,frame)
    $('scrub').value=frame
    $('clock').textContent=(frame/fps).toFixed(2)+'s  /  '+(frames/fps).toFixed(2)+'s'
    $('counter').textContent='F '+String(frame).padStart(4,'0')
    const i=shots.findIndex(s=>s.start<=frame&&s.end>frame)
    for(const [j,b] of Array.from($('cuts').children).entries())b.setAttribute('aria-current',String(i===j))
    $('cue').textContent=number(i+1)+'   /   '+shots[i].action
    $('cue').title=shots[i].action
  }
  function stop(){
    playing=false
    run++
    tracks[selected].pause()
    cancelAnimationFrame(tick)
    $('play').textContent='Play'
  }
  function start(){
    stop()
    const serial=run,audio=tracks[selected]
    if(frame>=limit-1)paint(0)
    audio.currentTime=frame/fps
    audio.muted=silent
    playing=true
    $('play').textContent='Pause'
    function sync(){
      if(!playing||serial!==run)return
      const next=Math.floor(audio.currentTime*fps)
      if(next>=limit||audio.ended){
        stop()
        paint(limit-1)
        return
      }
      if(next!==frame)paint(next)
      tick=requestAnimationFrame(sync)
    }
    audio.play().then(sync).catch(()=>{
      if(serial===run){stop();$('cue').textContent='Audio is unavailable. Keep all WAV files beside this page.'}
    })
  }
  function jump(f){
    stop()
    if(f>=limit)limit=frames
    paint(f)
  }
  function switchTo(i){
    const resume=playing
    stop()
    selected=i
    const t=show[i]
    for(const [j,btn] of Array.from($('tabs').children).entries())btn.setAttribute('aria-pressed',String(i===j))
    $('name').textContent=t.title
    $('story').textContent=t.premise
    $('risk').textContent=t.risk
    $('payoff').textContent=t.payoff
    $('cuts').replaceChildren()
    for(const [j,s] of t.shots.entries()){
      const b=document.createElement('button')
      b.textContent=number(j+1)+'  '+s.id.replaceAll('-',' ')
      b.onclick=()=>jump(s.start)
      b.title=s.action
      $('cuts').append(b)
    }
    paint(frame)
    if(resume)start()
  }
  $('scrub').max=frames-1
  $('scrub').oninput=()=>jump(Number($('scrub').value))
  $('play').onclick=()=>{if(playing)stop();else{limit=frames;start()}}
  $('opener').onclick=()=>{jump(0);limit=opening;start()}
  $('mute').onclick=()=>{
    silent=!silent
    tracks[selected].muted=silent
    $('mute').textContent=silent?'Unmute':'Mute'
  }
  $('subs').onclick=()=>{
    visible=!visible
    $('subs').textContent=visible?'Hide captions':'Show captions'
    paint(frame)
  }
  canvas.onclick=()=>$('play').click()
  $('save').onclick=()=>{
    const t=show[selected]
    const pick={schema:1,audition:hash,graph:t.graph.hash,id:t.id}
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(pick,null,2)],{type:'application/json'}))
    a.download='pick-'+t.id+'.json'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  }
  document.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return
    if(['1','2','3'].includes(e.key))switchTo(+e.key-1)
    else if(e.key==='ArrowRight'||e.key==='ArrowLeft')jump(frame+(e.key==='ArrowRight'?1:-1))
    else if(e.key===' '&&e.target.tagName!=='BUTTON')$('play').click()
    else return
    e.preventDefault()
  }
  for(const [i,t] of show.entries()){
    const tab=document.createElement('button')
    tab.textContent=number(i+1)+'    '+t.title
    tab.onclick=()=>switchTo(i)
    $('tabs').append(tab)
  }
  $('recommend').textContent=show.find(t=>t.id===recommend).title
  $('why').textContent=why
  switchTo(0)
}

export function auditionPage(book){
  const data=JSON.stringify(book).replaceAll('<','\\u003c')
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Comp Room · Direction study</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#171817;color:#f8f4e8;font:15px/1.48 system-ui,sans-serif}main{max-width:1200px;margin:auto;padding:0 4vw 28px}
header,footer,.transport,.time{display:flex;align-items:center;justify-content:space-between;gap:10px}
header{padding:24px 0;border-bottom:1px solid #454641;font:600 19px Georgia}
small,.time,summary,footer{font:11px/1.5 ui-monospace,monospace;color:#bbb9ae;text-transform:uppercase;letter-spacing:1.2px}
header small{color:#d5f593}.grid{display:grid;grid-template-columns:1.25fr 1fr;gap:5%;align-items:start}
.stage{background:#101110;display:grid;place-items:center}canvas{max-width:100%;max-height:60vh;cursor:pointer}
button{font:500 13px system-ui;cursor:pointer;background:#282a28;color:inherit;border:1px solid #41433e;border-radius:7px;padding:10px 13px}
button:hover,button:focus-visible{border-color:#d5f593}button[aria-pressed=true],#play,#save{background:#d5f593;color:#131811;border-color:transparent}
nav{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:20px 0}nav button{padding:14px;white-space:pre-wrap;text-align:left}
h1{font:normal clamp(32px,4vw,56px)/1.04 Georgia;margin:12px 0;letter-spacing:-1.4px}p{color:#cdcdc3;margin:6px 0 18px;overflow-wrap:anywhere}
#story{font:20px/1.35 Georgia;color:#faf4df}#cue{min-height:50px}details{border-block:1px solid #3a3d37;padding:15px 0;margin:18px 0}
summary{cursor:pointer;color:#d5f593}h2{font:normal 23px Georgia;margin-bottom:6px}#cuts,.transport{display:flex;gap:6px;flex-wrap:wrap;justify-content:start}
#cuts button{font:12px ui-monospace,monospace}#cuts button[aria-current=true]{border-color:#d5f593;color:#d5f593}input{display:block;width:100%;margin:16px 0;accent-color:#d5f593}.time{margin:10px 0}
footer{margin-top:24px;border-top:1px solid #454641;padding-top:16px}#play{min-width:70px}section,aside{min-width:0}
@media(max-width:760px){main{max-width:550px}.grid{display:block}header{padding:16px 0}nav{margin:12px 0}nav button,button{padding:9px 7px;font-size:12px}canvas{max-height:54vh}aside{margin-top:24px}footer{font-size:9px}#play{min-width:52px}}
</style>
<main><header>Comp Room <small>Direction study &nbsp; / &nbsp; 03</small></header>
<nav id="tabs" aria-label="Directions"></nav>
<div class="grid"><section><div class="stage"><canvas id="frame" aria-label="Animated sketch"></canvas></div>
<div class="time"><span id="clock"></span><span id="counter"></span></div>
<input id="scrub" type="range" min="0" step="1" aria-label="Frame">
<div class="transport"><button id="play">Play</button><button id="opener">Play opening</button><button id="mute">Mute</button><button id="subs">Hide captions</button></div>
</section><aside><small>Motion sketch</small><h1 id="name"></h1><p id="story"></p>
<small>Payoff</small><p id="payoff"></p><small>Watch for</small><p id="risk"></p>
<div id="cuts"></div><p id="cue"></p>
<details><summary>Director’s pick</summary><h2 id="recommend"></h2><p id="why"></p></details>
<button id="save">Save this choice ↓</button></aside></div>
<footer><span>1 – 3 &nbsp; Switch ideas</span><span>← → &nbsp; Step</span><span>Local sketch</span></footer></main>
<script>(${playbook.toString()})(${data})</script></html>`
}
