// Private, offline. User strings are assigned with textContent or value.
export function notePage(data){
  const embedded=JSON.stringify(data).replaceAll('<','\\u003c')
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self' file:; img-src data:; base-uri 'none'; form-action 'none'">
<title>Comp Room • Editorial</title>
<style>
:root{color-scheme:dark;--fg:#f6f2ed;--dim:#b1ada9;--mut:#918e8c;--rule:#ffffff19;--accent:#ff9268;--paper:#211f1f;--mono:ui-monospace,'SF Mono',monospace}
*{box-sizing:border-box}
body{margin:0;background:#131313;color:var(--fg);font:15px -apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif;-webkit-font-smoothing:antialiased}
button,textarea,input{font:inherit;color:inherit}button{cursor:pointer;border:0;background:none;padding:8px 11px;border-radius:8px;font-size:14px;font-weight:540}
button:hover{background:#ffffff0e}button:disabled{cursor:default;opacity:.4}button:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
button[aria-pressed=true]{color:var(--accent);background:#ff926814}
[hidden]{display:none!important}svg{display:block;width:19px;height:19px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.7}
header,.row,.title,.controls,.tabs,nav,.action,.switch,.cta,.inline,.stamp,.rail{display:flex;align-items:center;gap:9px}
header{height:68px;border-bottom:1px solid var(--rule);padding:0 3.2vw;gap:16px;background:#171717}.brand{font-weight:640;font-size:18px;letter-spacing:-.55px}.brand:before{display:inline-block;content:"";width:17px;height:17px;margin:0 14px 0 5px;vertical-align:-1px;border:1px solid var(--accent);border-radius:100%;outline:1.5px dotted var(--accent);outline-offset:3px;background:radial-gradient(circle,var(--accent) 38%,transparent 43%)}
.breadcrumb{padding-left:17px;border-left:1px solid var(--rule);color:var(--dim);font-size:14px}#saveState{margin-left:auto;font-size:12px;color:var(--dim)}.cta{background:var(--fg);color:#161616;font-weight:630;padding:10px 16px}.cta:hover{background:#fff}
main{display:grid;grid-template-columns: minmax(340px,1fr) minmax(384px,450px);height:calc(100dvh - 68px);min-height:648px;max-width:1610px;margin:auto}
.stage{padding:21px 33px 19px;min-width:0;display:grid;grid-template-rows:auto 1fr auto;gap:14px;background:radial-gradient(ellipse,#302926 0,transparent 72%)}
.title{justify-content:space-between;gap:8px}h1{font-size:20px;font-weight:570;letter-spacing:-.6px;margin:0}.label{font-size:11px;font-family:var(--mono);letter-spacing:.06em;color:var(--dim)}.title span{background:#ffffff0e;padding:6px 9px;border-radius:5px}
.cover{position:relative;min-height:0;display:grid;place-items:center}.picture{position:absolute;max-width:100%;max-height:100%;border-radius:11px;overflow:hidden;background:#040404;box-shadow:0 15px 50px #0006,0 0 0 1px #ffffff1f;touch-action:manipulation}
video,#glass{width:100%;height:100%;position:absolute;inset:0;object-fit:contain;display:block}#glass{outline-offset:-3px;cursor:pointer}#glass.drawing{cursor:crosshair;touch-action:none}
#selection{border:2px solid var(--accent);position:absolute;pointer-events:none;background:#ff92680e;box-shadow:0 0 0 1px #0006,0 0 0 110vmax #0004;border-radius:6px}
#middle{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#161515ad;backdrop-filter:blur(9px);border-radius:50%;padding:18px;pointer-events:none;border:1px solid #ffffff44}#middle svg{width:26px;height:26px}
.transport{max-width:930px;width:100%;margin:auto}.rail{height:48px;position:relative;isolation:isolate}#wave,#seek,#markers{position:absolute;width:100%;inset:0;height:100%}#seek{opacity:0;margin:0;cursor:pointer}#markers{pointer-events:none}#markers button{pointer-events:auto;position:absolute;top:-2px;width:13px;height:13px;background:var(--accent);border:2px solid #201e1c;transform:translateX(-50%);padding:0}
.rail:focus-within{outline:1px solid var(--accent)}.controls{justify-content:space-between;margin-top:6px}nav{gap:2px}nav button{padding:9px;color:#f8f6f3}.controls output,.time{font:12px var(--mono);color:var(--dim);white-space:nowrap}#clock{color:var(--fg)}.action{gap:1px}.action button{display:flex;align-items:center;gap:6px}
aside{min-height:0;min-width:0;display:flex;flex-direction:column;border-left:1px solid var(--rule);background:#1a1919}
.composer{padding:25px 23px 21px;border-bottom:1px solid var(--rule)}
.switch{gap:3px}.switch button{font-size:13px;color:var(--dim);padding:8px 10px}.switch button[aria-pressed=true]{color:#fff;background:#ffffff13}
.stamp{min-width:0;margin:15px 0 11px;justify-content:space-between}.stamp b{font-weight:550;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stamp .time{color:var(--accent);padding:6px 0}#range{font-size:12px;padding:6px;white-space:nowrap;color:var(--dim);text-decoration:underline;text-underline-offset:3px}
.entry{background:#242323;border:1px solid #ffffff26;border-radius:13px;padding:13px;box-shadow:0 6px 16px #0002}
.entry:focus-within{border-color:#ebaa8e95}textarea{width:100%;height:83px;resize:vertical;display:block;min-height:55px;max-height:190px;background:transparent;line-height:1.45;border:none;outline:none!important;padding:0 2px}
textarea::placeholder{color:#aaa5a2}.row{justify-content:space-between;flex-wrap:wrap}.row button{font-size:13px}
#add{background:var(--accent);color:#24150d;font-weight:650;padding:9px 16px;margin-left:auto}#add:disabled{opacity:.62}#add:hover:not(:disabled){background:#ffa17d}
#mark{display:flex;gap:6px;align-items:center;padding-left:5px}#discard{color:var(--dim)}.helper{color:var(--dim);font-size:12px;line-height:1.45;margin:12px 1px 0}
.tabs{gap:19px;padding:0 24px;border-bottom:1px solid var(--rule)}
.tabs button{border-radius:0;padding:17px 0 14px;color:var(--dim);border-bottom:2px solid transparent}
.tabs button[aria-pressed=true]{color:var(--fg);background:none;border-color:var(--accent)}
#number{padding:2px 7px;border-radius:6px;background:#ffffff10;color:var(--dim);font-size:12px;margin-left:6px}
.scroll{overflow:auto;min-height:0;flex:1;scrollbar-width:thin}
#blank{padding:22px 24px 9px}.muted{color:var(--dim)}#blank p{font-size:14px;line-height:1.5;margin:0 0 18px}#blank strong{display:block;margin-bottom:6px;font-size:16px;font-weight:570}
#beats{padding:0 16px 13px}#beats button,.line{display:flex;align-items:baseline;gap:19px;width:100%;padding:10px 9px;text-align:left;line-height:1.45;color:#d1cdca;font-weight:450}.line{display:block;padding:12px 22px;border-radius:0;border-bottom:1px solid var(--rule)}
#beats button.here,.line.here{background:#ffffff08;color:var(--fg)}.here .time,.here .label{color:var(--accent)}.line .label{margin-bottom:6px;display:block}
.note{padding:17px 21px;border-bottom:1px solid var(--rule)}.note p{margin:10px 0;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.43}.note button{font-size:12px;padding:5px 6px}.note .time{color:var(--accent);padding:5px 0}.note .actions{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.actions span{margin-right:auto;color:#bdb6ad;font-size:12px}.note .label{font-size:10px}
footer{display:flex;align-items:center;justify-content:space-between;padding:13px 19px;gap:6px;border-top:1px solid var(--rule)}footer button,footer span{font-size:12px;color:var(--dim)}
#status{color:var(--accent);line-height:1.4}dialog{width:min(490px,90vw);background:#252423;border:1px solid #ffffff28;padding:24px;border-radius:15px}dialog::backdrop{background:#000a}dialog h2{margin:0;font-size:20px}dialog p{line-height:1.5}dialog textarea{outline:1px solid var(--rule)!important;padding:8px;height:130px;margin:15px 0;font:12px var(--mono)}
@media(max-width:1010px){.stage{padding-inline:19px}.controls output{font-size:11px}.controls{gap:4px}.controls button{padding:7px}.breadcrumb{display:none}.composer{padding:19px 17px}.duration{display:none}}
@media(max-width:785px){
header{height:54px;padding-inline:14px;gap:6px}.brand{font-size:15px}#saveState{font-size:11px}.cta{padding:8px;font-size:12px}.cta svg{display:none}
main{display:block;height:auto;min-height:0}.stage{padding:10px 14px 8px;gap:8px}.cover{height:clamp(238px,46svh,660px)}.title h1{font-size:16px}.title span{font-size:10px}.rail{height:32px}.controls{margin-top:3px}.action button,nav button{padding:6px}.controls output{font-size:10px}.composer{padding:11px 14px}.stamp{margin:5px 0}.entry{padding:10px}textarea{height:55px;font-size:16px}.helper{margin-top:7px}.action{gap:0}.switch button{padding:6px 7px}.scroll{max-height:67svh}aside{border-left:none}.stage{background:#101010}.transport{max-width:540px}footer{padding-bottom:20px}}
</style>
<header><div class="brand">Comp Room</div><span class="breadcrumb">Editorial review</span><span id="saveState">Private review</span>
<button class="cta" id="copy">Copy notes <i data-ico="copy"></i></button></header>
<main><section class="stage">
<div class="title"><h1 id="title"></h1><span class="label" id="version"></span></div>
<div class="cover" id="cover"><div class="picture" id="picture">
<video id="movie" playsinline preload="auto"></video><div id="glass" role="button" tabindex="0" aria-label="Play or pause film"><div id="selection" hidden></div><div id="middle" data-ico="play"></div></div></div></div>
<div class="transport">
<div class="rail"><canvas id="wave"></canvas><input aria-label="Film position" type="range" min="0" step="1" id="seek"><div id="markers"></div></div>
<div class="controls"><output><span id="clock"></span><span class="duration" id="length"></span></output>
<nav><button id="prev" title="Previous frame (,)" aria-label="Previous frame" data-ico="back"></button><button id="play" aria-label="Play" title="Play or pause (space)" data-ico="play"></button><button id="next" title="Next frame (.)" aria-label="Next frame" data-ico="forward"></button></nav>
<div class="action"><button id="rate" title="Playback speed">1×</button><button id="mute" aria-label="Mute" data-ico="sound"></button><button id="expand" aria-label="Full screen" data-ico="expand"></button></div></div>
</div></section>
<aside>
<div class="composer"><div class="switch"><button id="edit">Change</button><button id="keep">Keep</button><button id="film">Whole film</button></div>
<div class="stamp"><button class="time" id="pin"></button><b id="shot"></b><button id="range">Set end</button></div>
<div class="entry"><textarea id="body" maxlength="1800" placeholder="What would you change here?" aria-label="Editorial note"></textarea>
<div class="row"><button id="mark"><i data-ico="box"></i><span>Mark picture</span></button><button id="discard" hidden>Cancel</button><button id="add">Add note</button></div></div>
<p class="helper" id="help">Type or use keyboard dictation. The first word pins the moment.</p></div>
<div class="tabs"><button id="notesTab">Notes<span id="number">0</span></button><button id="wordsTab">Transcript</button></div>
<section class="scroll" id="scroll"><div id="notes"></div><div id="blank"><strong>Watch the cut</strong><p class="muted">Pause anywhere to leave a note. You can also jump straight to a scene.</p><div class="label">SCENES</div></div><div id="beats"></div><div id="words" hidden></div></section>
<footer><span role="status" id="status">Notes stay in this browser until you share.</span><button id="download">Save file ↓</button></footer></aside></main>
<dialog id="dialog"><h2 id="msg"></h2><p>Paste the notes into your Comp Room conversation. The frame, spoken words and any marks travel with each note.</p><textarea readonly id="payload" aria-label="Notes to copy"></textarea><div class="row"><button id="select">Select all</button><button id="close" class="cta">Done</button></div></dialog>
<script type="application/json" id="cut">${embedded}</script>
<script>(${client.toString()})()</script></html>`
}

function client(){
  const $=id=>document.getElementById(id)
  const c=JSON.parse($('cut').textContent),v=$('movie'),fps=c.fps,last=c.frames-1,store='comp-room-notes:'+c.hash
  const icons={play:'M6 3L21 12L6 21Z',pause:'M8 5V19 M16 5V19',back:'M5 5V19 M19 5L8 12L19 19Z',forward:'M19 5V19 M5 5L16 12L5 19Z',box:'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15',expand:'M4 10V4H10 M14 4H20V10 M4 14V20H10 M14 20H20V14',copy:'M9 9H21V21H9Z M5 15H3V3H15V5',sound:'M3 9H7L12 5V19L7 15H3Z M15 8Q19 12 15 16M18 5Q25 12 18 19',off:'M3 9H7L12 5V19L7 15H3Z M16 9L22 15 M16 15L22 9'}
  function icon(el,k){
    el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'" '+(k==='play'?'fill="currentColor"':k==='pause'?'stroke-width="4"':'')+'/></svg>'
  }
  document.querySelectorAll('[data-ico]').forEach(el=>icon(el,el.dataset.ico))
  const make=(parent,tag,label,cls,click)=>{
    const item=document.createElement(tag)
    item.textContent=label
    if(cls)item.className=cls
    if(click)item.onclick=click
    parent.appendChild(item)
    return item
  }
  function time(f){return [Math.floor(f/(60*fps)),Math.floor(f/fps)%60,f%fps].map(x=>String(x).padStart(2,'0')).join(':')}
  const limit=x=>Math.min(last,Math.max(0,x))
  const frame=()=>limit(Math.floor(v.currentTime*fps+.001))
  const at=f=>c.beats.findLastIndex(b=>b.f<=f)
  const say=s=>$('status').textContent=s
  const mark=(el,bool)=>el.setAttribute('aria-pressed',String(bool))
  let notes=[],id=0,pin=null,stop=null,box=null,mode='edit',editing=0,drawing=false,drag=null,inspecting=null
  let wordTab=false,hasPlayed=false
  function save(){
    try{
      localStorage.setItem(store,JSON.stringify({notes,id,pin,stop,box,mode,editing,body:$('body').value}))
      $('saveState').textContent='Saved locally'
    }catch{$('saveState').textContent='Session only'}
  }
  try{
    const saved=JSON.parse(localStorage.getItem(store))
    if(saved&&Array.isArray(saved.notes)){
      ;({notes,id,pin,stop,box,mode,editing}=saved)
      $('body').value=saved.body
    }
  }catch{$('saveState').textContent='Session only'}
  $('title').textContent=c.title
  document.title=c.title+' · Comp Room'
  $('version').textContent=c.version
  $('seek').max=last
  $('length').textContent=' / '+time(c.frames).slice(0,5)
  function paint(){
    const canvas=$('wave'),g=canvas.getContext('2d'),w=canvas.width,h=canvas.height
    g.clearRect(0,0,w,h)
    if(pin!==null&&stop!==null){g.fillStyle='#ff926823';g.fillRect(w*pin/c.frames,0,w*(stop-pin)/c.frames,h)}
    const u=frame()/last
    for(const [i,p] of c.peaks.entries()){
      const step=w/c.peaks.length,px=step*i
      g.fillStyle=px<=w*u?'#ff9268':'#797470'
      g.fillRect(px,h*(.5-.004*p),step*.68,Math.max(2,h*.008*p))
    }
    g.fillStyle='#f8f4ed'
    g.fillRect(Math.min(w-3,w*u),0,3,h)
  }
  function fit(){
    const b=$('cover'),scale=Math.min(b.clientWidth/c.width,b.clientHeight/c.height)
    $('picture').style.width=Math.round(scale*c.width)+'px'
    $('picture').style.height=Math.round(scale*c.height)+'px'
    $('wave').width=Math.ceil($('wave').clientWidth*2)
    $('wave').height=Math.ceil($('wave').clientHeight*2)
    paint()
  }
  fit();new ResizeObserver(fit).observe($('cover'))
  function jump(f){
    v.pause();v.currentTime=(limit(f)+.01)/fps;hasPlayed=true;inspecting=null;tick()
  }
  function toggle(){
    if(drawing)return
    if(v.paused){hasPlayed=true;inspecting=null;v.play().catch(()=>say('Press play to resume.'))}
    else v.pause()
  }
  function showBox(b){
    const m=$('selection')
    m.hidden=!b
    if(!b)return
    Object.assign(m.style,{left:b[0]*100+'%',top:b[1]*100+'%',width:(b[2]-b[0])*100+'%',height:(b[3]-b[1])*100+'%'})
  }
  function tick(){
    const f=frame(),p=pin??f
    $('middle').hidden=hasPlayed||drawing||!!box||!!inspecting
    $('clock').textContent=time(f)
    $('pin').textContent=mode==='film'?'All':time(p)+(stop===null?'':' – '+time(stop-1))
    $('shot').textContent=mode==='film'?c.title:c.beats[at(p)].label
    $('seek').value=f
    if(!drag)showBox(box&&f>=p&&f<(stop??p+1)?box:inspecting?.f===f?inspecting.box:null)
    for(const [i,x] of c.beats.entries()){
      $('beats').children[i].classList.toggle('here',i===at(f))
      $('words').children[i].classList.toggle('here',i===at(f))
    }
    paint()
  }
  function tab(words){
    wordTab=words
    mark($('notesTab'),!words);mark($('wordsTab'),words)
    $('notes').hidden=words
    $('blank').hidden=words||notes.length>0
    $('beats').hidden=$('blank').hidden
    $('words').hidden=!words
    $('scroll').scrollTop=words?$('words').children[at(frame())].offsetTop-$('words').offsetTop:0
  }
  for(const [i,b] of c.beats.entries()){
    const jumpBeat=()=>{jump(b.f);if(innerWidth<=785)$('cover').scrollIntoView({block:'center'})}
    const item=make($('beats'),'button','','',jumpBeat)
    make(item,'span',time(b.f).slice(0,5),'time')
    make(item,'span',b.label)
    const line=make($('words'),'button','','line',jumpBeat)
    make(line,'span',time(b.f).slice(0,5)+'   '+b.label,'label')
    for(const word of c.words.filter(x=>at(x.f)===i)){
      const span=make(line,'span',word.w+' ')
      span.onclick=e=>{e.stopPropagation();jump(word.f);if(innerWidth<=785)$('cover').scrollIntoView({block:'center'})}
    }
  }
  function form(){
    for(const key of ['edit','keep','film'])mark($(key),key===mode)
    $('body').placeholder=mode==='keep'?'What should stay exactly as it is?':mode==='film'?'Any direction for the entire cut?':'What would you change here?'
    $('mark').hidden=$('range').hidden=mode==='film'
    $('mark').lastElementChild.textContent=drawing?'Cancel mark':box?'Clear mark':'Mark picture'
    $('glass').classList.toggle('drawing',drawing);mark($('mark'),drawing||!!box)
    $('discard').hidden=!editing&&!box&&pin===null&&!$('body').value&&!drawing
    $('add').textContent=editing?'Update note':'Add note'
    $('add').disabled=!$('body').value.trim()||drawing
    $('range').textContent=stop===null?'Set end':'Clear end'
    $('help').textContent=drawing?'Drag over the part of the picture you mean.':mode==='film'?'This direction applies to this cut only.':pin===null?'Type or use keyboard dictation. The first word pins the moment.':'Scrub ahead and choose Set end for a range. Click the time to return.'
    tick()
  }
  function clear(){
    pin=stop=box=inspecting=drag=null;editing=0;mode='edit';drawing=false;$('body').value='';form()
  }
  for(const key of ['edit','keep','film'])$(key).onclick=()=>{
    if(key==='film'){pin=stop=box=drag=null;drawing=false}
    else if(mode==='film'&&$('body').value)pin=frame()
    mode=key;form();save()
  }
  $('body').onfocus=()=>v.pause()
  $('body').oninput=()=>{
    if(pin===null&&mode!=='film')pin=frame()
    form();save()
  }
  $('pin').onclick=()=>jump(pin??frame())
  $('range').onclick=()=>{
    v.pause()
    if(stop!==null)stop=null
    else if(pin===null){pin=frame();say('Start pinned. Move ahead, then set the end.')}
    else if(frame()<pin){say('Choose an end after the start.');return}
    else stop=frame()+1
    form();save()
  }
  $('mark').onclick=()=>{
    v.pause()
    if(box||drawing){box=null;drawing=false}
    else{pin??=frame();jump(pin);drawing=true}
    form();save()
  }
  const glass=$('glass')
  function xy(e){
    const r=glass.getBoundingClientRect(),frac=x=>Math.max(0,Math.min(1,Math.round(x*10000)/10000))
    return [frac((e.clientX-r.left)/r.width),frac((e.clientY-r.top)/r.height)]
  }
  glass.onpointerdown=e=>{
    if(!drawing)return
    if(pin!==null&&frame()!==pin)jump(pin)
    e.preventDefault();glass.setPointerCapture(e.pointerId);drag=xy(e)
  }
  function area(e){
    const [x,y]=xy(e),[a,b]=drag
    return [Math.min(x,a),Math.min(y,b),Math.max(x,a),Math.max(y,b)]
  }
  glass.onpointermove=e=>{if(drag)showBox(area(e))}
  glass.onpointercancel=()=>{drag=null;showBox(null)}
  glass.onpointerup=e=>{
    if(!drawing){toggle();return}
    if(!drag)return
    const b=area(e);drag=null
    if(b[2]-b[0]<.01||b[3]-b[1]<.01){showBox(null);return}
    box=b;drawing=false;form();save();$('body').focus({preventScroll:true})
  }
  glass.onkeydown=e=>{if(e.key==='Enter')toggle()}
  function inspect(n){
    jump(n.f);inspecting=n;tick()
    if(innerWidth<=785)$('cover').scrollIntoView({block:'center'})
  }
  function list(){
    $('number').textContent=notes.length
    $('copy').disabled=$('download').disabled=!notes.length
    $('notes').replaceChildren();$('markers').replaceChildren()
    for(const n of notes){
      const el=make($('notes'),'div','','note'),top=make(el,'div','','row')
      const label=n.mode==='film'?'Whole film':time(n.f)+(n.end>n.f+1?' – '+time(n.end-1):'')
      if(n.mode!=='film'){
        const dot=make($('markers'),'button','','',()=>inspect(n))
        dot.title=label+' · '+n.body;dot.style.left=(n.f/last*100)+'%'
        dot.setAttribute('aria-label','Note '+n.id+' at '+label)
      }
      make(top,'button',label,'time',()=>inspect(n))
      make(top,'span',(n.box?'MARKED   ':'')+(n.mode==='keep'?'KEEP':'NOTE')+'  '+n.id,'label')
      make(el,'p',n.body)
      const bar=make(el,'div','','actions')
      make(bar,'span',n.mode==='film'?'':c.beats[at(n.f)].label)
      make(bar,'button','Edit','',()=>{
        if(editing||$('body').value.trim()){say('Finish the current note first.');return}
        editing=n.id;pin=n.mode==='film'?null:n.f;stop=n.mode==='film'||n.end===n.f+1?null:n.end;box=n.box;mode=n.mode;drawing=false
        $('body').value=n.body;inspect(n);form();save();$('body').focus()
      })
      const del=make(bar,'button','Delete','',()=>{
        if(del.textContent==='Delete'){del.textContent='Confirm';setTimeout(()=>del.textContent='Delete',3500);return}
        notes=notes.filter(x=>x!==n);if(editing===n.id)clear();inspecting=null;list();save();tick()
      })
    }
    tab(wordTab)
  }
  $('discard').onclick=()=>{clear();save();say('Draft cleared.')}
  $('add').onclick=()=>{
    if(!$('body').value.trim()||drawing)return
    if(!editing&&notes.length>=120){say('Save this batch first.');return}
    const f=mode==='film'?0:pin??frame()
    const n={id:editing||++id,f,end:mode==='film'?c.frames:stop??f+1,box,mode,body:$('body').value.trim()}
    notes=notes.filter(x=>x.id!==n.id).concat(n).sort((a,b)=>a.f-b.f||a.id-b.id)
    clear();wordTab=false;list();save()
    const item=$('notes').children[notes.indexOf(n)]
    $('scroll').scrollTop=item.offsetTop-$('notes').offsetTop
    say('Copy notes when ready, then paste in chat.')
  }
  $('notesTab').onclick=()=>tab(false);$('wordsTab').onclick=()=>tab(true)
  function packet(){
    if(editing||$('body').value.trim()){say('Finish the current note first.');$('body').focus();return}
    return JSON.stringify({cut:c.hash,notes:notes.map(n=>{
      const i=c.words.findLastIndex(w=>w.f<=n.f)
      return {...n,at:time(n.f),scene:c.beats[at(n.f)].label,words:c.words.slice(Math.max(0,i-4),i+6).map(w=>w.w).join(' ')}
    })},null,2)
  }
  $('copy').onclick=async()=>{
    const s=packet();if(!s)return
    $('payload').value=s
    let copied=false
    try{await navigator.clipboard.writeText(s);copied=true}catch{}
    $('msg').textContent=copied?'Notes copied':'Copy the selected notes'
    $('dialog').showModal();if(!copied)$('payload').select()
  }
  $('select').onclick=()=>$('payload').select()
  $('close').onclick=()=>$('dialog').close()
  $('download').onclick=()=>{
    const s=packet();if(!s)return
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([s],{type:'application/json'}));a.download='comp-room-'+c.hash.slice(0,10)+'.json'
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  $('seek').oninput=()=>jump(Number($('seek').value))
  $('play').onclick=toggle;$('prev').onclick=()=>jump(frame()-1);$('next').onclick=()=>jump(frame()+1)
  $('mute').onclick=()=>{v.muted=!v.muted;icon($('mute'),v.muted?'off':'sound');$('mute').ariaLabel=v.muted?'Unmute':'Mute'}
  $('rate').onclick=()=>{v.playbackRate=({1:.5,.5:.75,.75:1})[v.playbackRate]||1;$('rate').textContent=v.playbackRate+'×'}
  $('expand').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else if($('cover').requestFullscreen)await $('cover').requestFullscreen();else v.webkitEnterFullscreen()}
    catch{say('Full screen unavailable.')}
  }
  document.onkeydown=e=>{
    if($('dialog').open)return
    if(e.target.tagName==='TEXTAREA'){
      if(e.key==='Enter'&&(e.metaKey||e.ctrlKey))$('add').click()
      return
    }
    if(e.metaKey||e.altKey||e.ctrlKey)return
    if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}
    if(e.key===','||e.key==='.')jump(frame()+(e.key==='.'?1:-1))
    if(e.key.toLowerCase()==='n'){v.pause();e.preventDefault();$('body').focus()}
  }
  v.onloadedmetadata=()=>{if(pin!==null)jump(pin);tick()}
  v.onpause=()=>{icon($('play'),'play');$('play').ariaLabel='Play';tick()}
  v.onplay=()=>{icon($('play'),'pause');$('play').ariaLabel='Pause';tick()}
  v.onseeked=tick;v.ontimeupdate=tick
  v.onerror=()=>say('Cannot open the film. Keep cut.mp4 beside this page.')
  v.src='cut.mp4';list();form()
}
