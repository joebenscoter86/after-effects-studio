// Local playback only. Match the listener's place by story beat, never by
// absolute time across two different edits. Keep all user text out of HTML.
export function matchingFrame(beats,from,frame,selection){
  if(!from)return 0
  const same=selection.find(s=>s.id===from.id)
  if(!same){
    const next=selection.find(s=>beats.indexOf(s.id)>beats.indexOf(from.id))
    return (next??selection.at(-1)).cut[0]
  }
  const [a,b]=same.cut,elapsed=frame-from.cut[0]
  const offset=from.take===same.take?elapsed+from.span[0]-same.span[0]:
    elapsed*(b-a)/(from.cut[1]-from.cut[0])
  return Math.min(b-1,Math.max(a,a+offset))
}

export function comparison(plan){
  const {rate,options,performances,distinct,recommend,brief}=plan
  const data={rate:rate[0]/rate[1],options:options.map(({mode,selection,reason,frames,cuts,omitted})=>
    ({mode,selection,reason,frames,cuts,omitted})),performances,recommend,beats:brief.beats.map(b=>b.id)}
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self' file: blob:">
<title>Comp Room · Performance review</title>
<style>
*{box-sizing:border-box}body{background:#17151a;color:#faf4e8;margin:0;font:15px/1.5 system-ui,sans-serif}
main{max-width:1040px;margin:auto;padding:clamp(16px,4vw,58px)}
header,nav{display:flex;align-items:center;justify-content:space-between;gap:12px}
header{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#e2ae90;border-bottom:1px solid #433940;padding-bottom:15px}
article{display:grid;grid-template-columns:42fr 58fr;gap:clamp(20px,4vw,56px);margin:32px 0}
aside{position:sticky;top:20px;align-self:start;min-width:0}
video{background:#0a090b;display:block;width:100%;max-height:76vh;aspect-ratio:9/16;border-radius:10px}
section{min-width:0;overflow-wrap:anywhere}aside details{margin-top:12px}input{max-width:100%;padding:8px 0}
h1{font:normal clamp(36px,4.5vw,54px)/1.1 Georgia,serif;letter-spacing:-.035em;margin:0 0 18px}
button,a{color:#eab999;font:inherit}button{background:transparent;text-align:left;cursor:pointer;border:0}
nav button{border:1px solid #66514c;border-radius:8px;flex:1;padding:9px 14px;font-weight:600}
nav button[aria-pressed=true]{color:#211821;background:#f2c7a9}small{font-size:12px;font-weight:400;display:block}
p,details{color:#c9bbc1}summary{cursor:pointer;color:#eab999}ol{margin:10px 0 24px;list-style:none;padding:0}
li{border-bottom:1px solid #433940;padding:6px 0}li button{width:100%;display:flex;gap:14px;color:#ece5df;padding:7px 4px}
li button[aria-current=true]{color:#ffccaa;background:#372931;border-radius:4px}
time{font:13px/1.8 monospace;color:#ecbb9d}li details{padding:0 6px 4px 58px;font-size:13px}
footer{display:flex;justify-content:space-between}a{text-underline-offset:4px}
@media(max-width:670px){article{grid-template-columns:1fr;margin:16px 0}aside{position:static}video{max-height:43svh}header{font-size:10px}h1{font-size:33px}nav{gap:6px}nav button{padding:7px}}
</style><main>
<header><strong>Comp Room</strong>Performance review</header>
<article><aside><video playsinline controls preload="metadata"></video>
<details id="original"><summary>Compare with an original</summary>
<small>Select a local viewing copy. It stays on this device.</small>
<input aria-label="Original take" type="file" accept="video/*"><video id="raw" controls playsinline></video>
</details></aside><section>
<h1>Listen for the cut</h1>
<nav aria-label="Compare edits"></nav>
<p id="note" aria-live="polite"></p>
<footer><a id="review">Edit decisions</a><a id="film">Open film ↗</a></footer>
<ol></ol><details><summary>All source passages</summary><div id="sources"></div></details>
</section></article></main>
<script>
const position=${matchingFrame.toString()}
const {rate,options,performances,recommend,beats}=${JSON.stringify(data).replaceAll('<','\\u003c')}
const $=s=>document.querySelector(s),v=$('video'),list=$('ol')
const raw=$('#raw')
$('input').onchange=e=>{
  const file=e.target.files[0]
  if(!file)return
  if(raw.src)URL.revokeObjectURL(raw.src)
  raw.src=URL.createObjectURL(file)
}
v.onplay=()=>raw.pause()
raw.onplay=()=>v.pause()
$('#original').ontoggle=e=>{if(!e.target.open)raw.pause()}
const make=(p,name,txt)=>{const e=document.createElement(name);e.textContent=txt;p.append(e);return e}
const clock=f=>Math.floor(f/rate/60)+':'+String(Math.floor(f/rate)%60).padStart(2,'0')
let current
const playing=()=>current?.selection.find(s=>s.cut[0]<=v.currentTime*rate&&v.currentTime*rate<s.cut[1])
function show(o){
  if(current===o)return
  const from=playing(),resume=!v.paused
  const target=position(beats,from,v.currentTime*rate,o.selection)
  current=o
  v.onloadedmetadata=()=>{v.currentTime=target/rate;if(resume)v.play().catch(()=>{})}
  v.src=o.mode+'/review.mp4'
  $('#review').href=o.mode+'/index.html'
  $('#film').href=o.mode+'/review.mp4'
  $('#note').textContent=${distinct?"o.reason+(o.omitted.length?' Skipped '+o.omitted.join(', ')+'.':'')":"'The brief leaves both edits with the same timing.'"}
  for(const [i,button] of Array.from($('nav').children).entries())button.setAttribute('aria-pressed',options[i]===o)
  list.replaceChildren()
  for(const s of o.selection){
    const li=make(list,'li',''),jump=make(li,'button','')
    const r=performances.find(r=>r.id===s.take)
    make(jump,'time',clock(s.cut[0]))
    make(jump,'span',r.copy)
    jump.onclick=()=>{v.currentTime=s.cut[0]/rate;v.play().catch(()=>{})}
    const info=make(li,'details','')
    make(info,'summary',s.source+' · '+s.id)
    make(info,'p',s.why)
  }
}
v.ontimeupdate=()=>{
  const now=playing()
  list.querySelectorAll('button').forEach((btn,i)=>btn.setAttribute('aria-current',current.selection[i]===now))
}
for(const o of options){
  const btn=make($('nav'),'button',o.mode==='restrained'?'Restrained':'Brisk')
  make(btn,'small',(o.frames/rate).toFixed(1)+'s · '+o.cuts+' cuts')
  btn.onclick=()=>show(o)
}
for(const r of performances){
  const p=make($('#sources'),'p',r.source+' / '+r.id+' · '+r.span.join('–')+'f')
  make(p,'small',[r.copy,r.restart?'Restart':'',r.unresolved?'Check disputed speech':'',r.dispute,r.resolution].filter(Boolean).join(' · '))
}
show(options.find(o=>o.mode===recommend))
</script></html>`
}
