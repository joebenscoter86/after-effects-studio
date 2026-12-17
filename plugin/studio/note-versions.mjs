// Offline comparison. Both cuts share the original speech clock.
export function versionPage(c,plan,result){
  const data={title:c.title,version:plan.version,frames:c.frames,fps:c.fps,width:c.width,height:c.height,
    plan:plan.hash,result:result.hash,pending:plan.pending.length,changes:plan.changes}
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self' file:; base-uri 'none'; form-action 'none'">
<title>Comp Room · Review changes</title>
<style>
:root{color-scheme:dark;--text:#f2ede5;--quiet:#b6aea7;--line:#ffffff23;--accent:#ff9467}
*{box-sizing:border-box}
body{margin:0;background:radial-gradient(ellipse at 27% 50%,#2d231f,transparent 49%),#121212;min-height:100svh;color:var(--text);font:15px -apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif}
header,footer,.switch,.choice,.foot,.keys,nav,.pair{display:flex;align-items:center;gap:8px}
header,footer,.pair{justify-content:space-between}
header{padding:0 4%;height:68px;border-bottom:1px solid var(--line)}
.brand{font-size:18px;font-weight:650;letter-spacing:-.5px}.brand:before{content:'';display:inline-block;background:radial-gradient(circle,var(--accent) 41%,transparent 47%);border:1px solid var(--accent);outline:1px dotted var(--accent);outline-offset:3px;width:18px;height:18px;border-radius:50%;margin:0 13px -2px 4px}
button,textarea,a{color:inherit;font:inherit}button,a{font-size:14px;cursor:pointer;background:none;border:0;border-radius:8px;padding:10px 12px;text-decoration:none}
button:hover,a:hover{background:#ffffff12}button:focus-visible,a:focus-visible{outline:2px solid var(--accent)}a{color:var(--quiet)}
main{display:grid;grid-template-columns:minmax(308px,1fr) minmax(334px,455px);gap:clamp(40px,7vw,113px);max-width:1140px;padding:25px 32px;margin:auto;align-items:center;min-height:calc(100dvh - 68px)}
section{width:100%;max-width:var(--size);justify-self:end}
video{display:block;width:100%;aspect-ratio:var(--ratio);border-radius:12px;background:black;box-shadow:0 14px 74px #0007}
.keys{justify-content:center;margin-top:12px}.keys button,output,time,small,.flag{font:12px ui-monospace,Menlo,monospace}.keys button{padding:7px 9px;background:#ffffff0a}.keys output{margin:0 6px}
.flag{color:var(--accent);letter-spacing:.095em;text-transform:uppercase}small,time{color:var(--quiet)}
h1{font-size:clamp(32px,4vw,54px);letter-spacing:-.05em;font-weight:580;margin:11px 0 21px}h2{font-size:23px;font-weight:570;letter-spacing:-.7px;line-height:1.15;margin:11px 0}
p{line-height:1.45;color:#cac2bb;margin:7px 0 15px;overflow-wrap:anywhere}
.switch{padding:4px;background:#1c1b1b;border:1px solid var(--line);border-radius:11px;margin-bottom:10px}
.switch button,.choice button{flex:1;padding:11px 7px;font-weight:580}
button[aria-pressed=true]{background:var(--text);color:#1b1615}
#entry{margin-top:25px}
#cues{margin:18px 0}.cue{border-top:1px solid var(--line);border-radius:0;text-align:left;width:100%;padding:12px 0;display:grid;grid-template-columns:62px 1fr 20px;align-items:center}
.cue:last-child{border-bottom:1px solid var(--line)}.cue span{font-size:15px}.cue em{font-style:normal;color:var(--accent)}.cue[aria-current=true] time{color:var(--accent)}
.choice{margin-top:18px}.choice button{border:1px solid var(--line)}
.choice button[aria-pressed=true]{background:#562d20;border-color:#ff9669;color:#ffd3bc}
textarea{width:100%;resize:vertical;background:#ffffff08;border-radius:8px;border:1px solid var(--line);padding:12px;margin-top:9px}
footer{margin-top:14px;flex-wrap:wrap}footer a{padding-left:0}
#share{color:var(--accent);font-weight:550;padding-right:0}
#status{font-size:13px;color:var(--quiet);min-height:18px}
dialog{width:min(90vw,425px);border-radius:18px;background:#232323;border:1px solid var(--line);padding:25px}dialog::backdrop{background:#000a}
[hidden]{display:none!important}#nav button{padding:4px 10px}
@media(max-width:790px){main{display:flex;flex-direction:column;padding:14px 15px;min-height:0;gap:15px}section{width:min(100%,var(--mobile))}header{height:54px;gap:0}header a{font-size:12px;padding:6px}.brand{font-size:15px}.brand:before{margin-right:9px;width:15px;height:15px}article{width:min(100%,480px);display:flex;flex-direction:column}.switch{order:-2}#tip{order:-1;margin-bottom:15px;font-size:11px;text-align:center}.keys{gap:6px;margin-top:8px}.keys button{padding:6px}h1{font-size:31px;margin:7px 0}#entry{margin-top:13px}#nav{display:flex}.cue span{font-size:14px}}
</style>
<header><div class="brand">Comp Room</div><nav><a href="index.html">Leave notes</a><a href="cut.mp4">MP4 ↗</a></nav></header>
<main><section><video id="player" controls playsinline preload="auto"></video>
<div class="keys"><button id="prev">−1 f</button><button id="next">+1 f</button><output id="pos"></output><button id="rate">1×</button><button id="replay">Replay</button></div></section>
<article><div class="flag" id="version"></div><h1 id="title"></h1>
<div class="switch"><button id="original">Original</button><button id="revision">Revised</button></div>
<small id="tip">Switch on the same word with V or the buttons above.</small>
<div id="entry"><div class="pair"><small id="counter"></small><div id="nav"><button id="back">←</button><button id="forth">→</button></div></div>
<h2 id="title2"></h2><p id="detail"></p><div id="cues"></div>
<div class="choice"><button id="keep">Keep</button><button id="refine">Refine</button><button id="undo">Undo</button></div>
<textarea hidden rows="3" maxlength="1800" id="body" placeholder="What should change?" aria-label="Refinement"></textarea></div>
<footer><a href="index.html">Add a new note ↗</a><button id="share">Copy decisions</button></footer>
<div id="status" role="status"></div></article></main>
<dialog id="shareBox"><h2 id="copyState"></h2><p>Paste these decisions into the conversation to apply them on a fresh version. Both cuts stay available.</p><textarea id="payload" rows="6" readonly></textarea><button id="close">Done</button></dialog>
<script id="data" type="application/json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script><script>(${versions.toString()})()</script></html>`
}

function versions(){
 const $=id=>document.getElementById(id),d=JSON.parse($('data').textContent),v=$('player')
 const key='decision:'+d.result,rate=d.fps,max=d.frames-1
 const stamp=f=>[Math.floor(f/60/rate),Math.floor(f/rate)%60,f%rate].map(x=>String(x).padStart(2,'0')).join(':')
 const set=(el,on)=>el.setAttribute('aria-pressed',String(on))
 const say=s=>$('status').textContent=s
 const css=document.documentElement.style
 css.setProperty('--ratio',d.width+'/'+d.height)
 css.setProperty('--size','max(306px,calc((100dvh - 165px)*'+d.width/d.height+'))')
 css.setProperty('--mobile','max(242px,calc((100svh - 301px)*'+d.width/d.height+'))')
 $('title').textContent=d.title
 $('version').textContent=d.version
 let selected=true,pending=false,t=0,running=false,speed=1,index=0,token=0,picks={}
 try{picks=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
 function play(){v.play().catch(e=>{if(e.name!=='AbortError')say('Press play to continue.')})}
 function tick(){
  const f=Math.min(max,Math.floor((pending?t:v.currentTime)*rate+.001))
  $('pos').textContent=stamp(f)
  const cue=[...$('cues').children]
  cue.forEach((button,i)=>button.setAttribute('aria-current',String(f>=button.frame&&(!cue[i+1]||f<cue[i+1].frame))))
 }
 function seek(time,start){
  t=Math.max(0,Math.min(time,(max+.01)/rate));running=start
  if(!pending){v.pause();v.currentTime=t;if(start)play()}
  tick()
 }
 function swap(revised){
  if(!pending){t=v.currentTime;running=!v.paused&&!v.ended}
  v.pause();selected=revised;pending=true
  const n=++token
  set($('revision'),selected);set($('original'),!selected)
  v.onloadedmetadata=()=>{
   if(n!==token)return
   pending=false;v.playbackRate=speed;seek(t,running)
  }
  v.src=selected?'cut.mp4':'before.mp4';v.load();tick()
 }
 function jump(f){seek(f/rate,true);if(innerWidth<=790)window.scrollTo(0,0)}
 function update(){
  const {id}=d.changes[index],p=picks[id]
  for(const a of ['keep','refine','undo'])set($(a),p?.action===a)
  $('body').hidden=p?.action!=='refine'
  $('body').value=p?.body||''
 }
 function show(i){
  index=(i+d.changes.length)%d.changes.length
  const n=d.changes[index]
  $('counter').textContent='CHANGE '+(index+1)+' / '+d.changes.length+(d.pending?'   ·   '+d.pending+' OPEN':'')
  $('nav').hidden=d.changes.length<2
  $('title2').textContent=n.label
  $('detail').textContent=n.detail
  $('cues').replaceChildren()
  const stops=n.cues?.length?n.cues:n.moves.map((m,k)=>({f:m.start,label:'Change '+(k+1)}))
  for(const {f,label} of stops){
   const button=document.createElement('button')
   button.className='cue';button.frame=f
   for(const [tag,s] of [['time',stamp(f).slice(0,5)],['span',label],['em','▷']]){
    const el=document.createElement(tag);el.textContent=s;button.appendChild(el)
   }
   button.onclick=()=>jump(Math.max(0,f-Math.round(rate*1.25)))
   $('cues').appendChild(button)
  }
  update();tick()
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(picks));say('Saved here. Copy decisions to send them back.')}
  catch{say('Session only. Copy decisions to keep them.')}
 }
 for(const a of ['keep','refine','undo'])$(a).onclick=()=>{
   const id=d.changes[index].id
   if(picks[id]?.action===a)delete picks[id]
   else picks[id]={id,action:a,body:picks[id]?.body??''}
   update();save()
   if(a==='refine'&&!$('body').hidden)$('body').focus()
 }
 $('body').oninput=()=>{picks[d.changes[index].id].body=$('body').value;save()}
 $('share').onclick=async()=>{
  let choices=[]
  for(const [i,n] of d.changes.entries()){
   const p=picks[n.id]
   if(!p||(p.action==='refine'&&!p.body.trim())){
    show(i);say('Choose Keep, Refine with a note, or Undo for this change.');return
   }
   choices.push({id:n.id,action:p.action,...p.action==='refine'?{body:p.body}:{}})
  }
  const s=JSON.stringify({plan:d.plan,picks:choices},null,2)
  $('payload').value=s
  try{await navigator.clipboard.writeText(s);$('copyState').textContent='Decisions copied'}
  catch{$('copyState').textContent='Copy these decisions'}
  $('shareBox').showModal();$('payload').select()
 }
 $('close').onclick=()=>$('shareBox').close()
 $('back').onclick=()=>show(index-1);$('forth').onclick=()=>show(index+1)
 $('original').onclick=()=>{if(selected)swap(false)}
 $('revision').onclick=()=>{if(!selected)swap(true)}
 $('prev').onclick=()=>seek((Math.floor(v.currentTime*rate+.001)-.99)/rate,false)
 $('next').onclick=()=>seek((Math.floor(v.currentTime*rate+.001)+1.01)/rate,false)
 $('replay').onclick=()=>seek(0,true)
 $('rate').onclick=()=>{speed=speed===1?.5:1;v.playbackRate=speed;$('rate').textContent=speed+'×'}
 document.onkeydown=e=>{
  if(e.target.tagName==='TEXTAREA'||e.metaKey||e.altKey||e.ctrlKey||$('shareBox').open)return
  if(e.key.toLowerCase()==='v')swap(!selected)
  if(e.key===','||e.key==='.')$(e.key===','?'prev':'next').click()
 }
 v.ontimeupdate=tick;v.onseeked=tick
 v.onerror=()=>say('Keep both movies beside the comparison.')
 show(0);swap(true)
}
