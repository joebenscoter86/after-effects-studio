// Private review copy. Only a proposed edit list can leave the page.
// The media and the original decision file stay untouched.
export function cutPage(map,edit,rules){
  const data=JSON.stringify({edit,clips:map.clips,screens:map.screens,format:map.format,rules,
    words:map.words.map(({f,end,w})=>({f,end,w}))}).replaceAll('<','\\u003c')
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self' file:">
<title>Comp Room · Rough cut</title>
<style>
*{box-sizing:border-box}body{background:#111313;color:#ebeae4;font:15px/1.45 system-ui,sans-serif;margin:0}
header,main{width:min(1060px,92%);margin:auto}header,header div,.row,.head,footer,nav{display:flex;align-items:center;justify-content:space-between;gap:12px}
header{border-bottom:1px solid #383c39;padding:23px 0}strong{font-size:19px;letter-spacing:-.04em}
i{background:repeating-linear-gradient(to right,#f5bc65 0 5px,transparent 5px 8px);width:22px;height:19px;transform:skew(-17deg);margin-left:3px}
main{display:grid;grid-template-columns:minmax(0,44fr) minmax(0,56fr);gap:6%;padding:34px 0 50px}
aside{align-self:start;position:sticky;top:12px}video{width:100%;max-height:calc(100vh - 213px);display:block;background:#070808;border-radius:7px}
small,output,.head,nav,.state{font:12px/1.5 ui-monospace,Menlo,monospace;color:#a6b0ac;letter-spacing:.035em}
.head,.state{text-transform:uppercase;letter-spacing:.095em}.head{margin:6px 0 16px}nav{margin-top:12px;flex-wrap:wrap}
nav div{display:flex;gap:6px}#source{color:#f5bc65;margin-top:12px;display:block;overflow-wrap:anywhere}
button,a{color:inherit;font:inherit;border:0;cursor:pointer;background:none;text-decoration:none;padding:0}nav button,.action,a{padding:7px 12px;border:1px solid #49504b;border-radius:6px;font:13px system-ui}
button:hover,a:hover,button:focus-visible{color:#ffc56d;border-color:#ffc56d}
#words{line-height:1.5;font-size:clamp(20px,2.2vw,29px);letter-spacing:-.025em;max-height:32vh;overflow:auto;margin:0 0 32px}
#words button{font:inherit;letter-spacing:inherit;border-radius:4px;max-width:100%;overflow-wrap:anywhere}
#words .lit{color:#ffc56d;background:#382e20}
.row{border-top:1px solid #333937;padding:13px 0}.row div{min-width:0;overflow-wrap:anywhere}.row b{display:block;font-weight:550}.row small{display:block;margin-top:4px}
.state{color:#94d8b6;font-size:11px}.out .state{color:#abaeab}.out b{color:#acaeac}.out .action,.pending .state{color:#ffc56d}
.pending b{color:#fff}.action{flex-shrink:0}footer{border-top:1px solid #333937;padding-top:17px;flex-wrap:wrap}
#export{background:#ffcb7c;color:#231f19;font-weight:600;border:none}#export:disabled{background:#252927;color:#a2a7a4;cursor:default}p{color:#a6b0ac;font-size:13px}
@media(max-width:740px){main{display:block;padding-top:16px}aside{position:static;margin-bottom:27px}video{max-height:50vh}header{padding:14px 0}header small{font-size:10px}.row small{font-size:10px}header,main{width:91%}strong{font-size:17px}}
</style>
<header><div><i></i><strong>Comp Room</strong></div><small id="meta"></small></header>
<main><aside>
<video controls playsinline preload="auto" src="./review.mp4"></video>
<nav><div><button id="back" aria-label="Previous frame">−1f</button><button id="forward" aria-label="Next frame">+1f</button></div><output id="frame"></output></nav>
<small id="source"></small>
</aside>
<section><div class="head">Cut transcript <span id="duration"></span></div><div id="words"></div>
<div class="head">Edit decisions <span id="removed"></span></div><section id="rows"></section>
<footer><a href="./map.json" download>Source map ↓</a><button class="action" id="export" disabled>Export revised edit ↓</button></footer>
<p id="note" role="status">Select a word or a kept range to seek. Restoring a range creates a proposal. Render the exported edit in a new folder to hear the change.</p>
</section></main>
<script>
'use strict'
const {edit,clips,screens,format,rules,words}=${data}
const el=id=>document.getElementById(id),player=document.querySelector('video')
const fps=format.rate[0]/format.rate[1],last=format.frames-1
const sec=n=>(n/fps).toFixed(2)+' s',span=a=>a[0]+'–'+(a[1]-1)
const current=()=>Math.min(last,Math.floor(player.currentTime*fps+1e-6))
const inside=(r,f)=>r.cut&&r.cut[0]<=f&&f<r.cut[1]
function add(root,tag,label,style=''){
 const item=document.createElement(tag);item.textContent=label;item.className=style;root.append(item);return item
}
function seek(f){player.pause();player.currentTime=(Math.max(0,Math.min(last,f))+.25)/fps}
el('back').onclick=()=>seek(current()-1)
el('forward').onclick=()=>seek(current()+1)
el('duration').textContent=sec(format.frames)
el('meta').textContent='ROUGH CUT  /  '+format.width+' × '+format.height
el('removed').textContent=sec(clips.reduce((s,c)=>s+(c.keep?0:c.span[1]-c.span[0]),0))+' removed'
const links=words.map(w=>{
 const b=add(el('words'),'button',w.w);b.onclick=()=>seek(w.f);el('words').append(' ');return b
})
if(!words.length)el('words').textContent='No timed words.'
const propose=el('export')
function update(){
 const count=clips.filter((c,i)=>!c.keep&&edit.clips[i].keep).length
 propose.disabled=!count
 el('note').textContent=count?'Restore '+count+' '+(count===1?'range':'ranges')+' in the exported proposal. The player still shows the original cut.':'The original edit is unchanged.'
}
for(const [i,c] of [...clips,...screens].entries()){
 const r=add(el('rows'),'div','',c.cut?'row':'row out'),left=add(r,'div','')
 const blocked=rules.some(s=>s.mode==='omit'&&s.source===c.source&&s.span[0]<c.span[1]&&c.span[0]<s.span[1])
 const tag=add(left,'span',c.over?'Screen':c.keep?'Kept':blocked?'Excluded':'Removed','state')
 add(left,'b',c.reason||c.id)
 add(left,'small',c.source+'  ·  '+span(c.span)+'f  ·  '+sec(c.span[1]-c.span[0]))
 if(c.cut)add(r,'button','Go to '+c.cut[0]+'f','action').onclick=()=>seek(c.cut[0])
 else if(blocked)add(r,'small','Protected')
 else{
   const b=add(r,'button','Restore','action')
   b.onclick=()=>{
    const selected=edit.clips[i].keep=!edit.clips[i].keep
    tag.textContent=selected?'Proposed':'Removed';b.textContent=selected?'Undo':'Restore'
    r.classList.toggle('pending',selected);update()
   }
 }
}
propose.onclick=()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify(edit,null,2)],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download='revised-edit.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
let prior=-1
function render(){
 const f=current()
 if(f!==prior){
   prior=f
   const clip=clips.find(c=>inside(c,f)),insert=screens.find(s=>inside(s,f))
   const describe=c=>c.source+' '+(f+c.span[0]-c.cut[0])+'f'
   el('frame').textContent=f+' / '+last+'f  ·  '+Number(fps.toFixed(3))+' fps'
   el('source').textContent='Source   '+describe(clip)+(insert?'    /    Screen   '+describe(insert):'')
   links.forEach((b,i)=>b.classList.toggle('lit',words[i].f<=f&&f<words[i].end))
 }
 requestAnimationFrame(render)
}
render()
</script></html>`
}
