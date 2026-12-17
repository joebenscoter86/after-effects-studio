// Distribute only blind/ for an unbriefed comparison. No key or job names
// appear in that folder. Votes are local and leave only on explicit download.
import {randomInt} from 'node:crypto'
import {mkdirSync,copyFileSync,constants,writeFileSync} from 'node:fs'
import {join,dirname} from 'node:path'

export function screening(root,cuts,identity){
  const dir=join(root,'blind'),key=[],items=[]
  mkdirSync(dir,{mode:0o700})
  for(const [index,pair] of cuts.entries()){
    const {format,id}=pair.original
    const order=randomInt(2)?['original','revision']:['revision','original']
    const files=order.map((v,j)=>{
      const name='study-'+(index+1)+'-'+(j?'b':'a')+'.mp4'
      copyFileSync(join(dirname(pair[v].audio),'film.mp4'),join(dir,name),constants.COPYFILE_EXCL)
      return name
    })
    items.push({format,files})
    key.push({id,a:order[0],b:order[1]})
  }
  const save=(p,s)=>writeFileSync(p,s,{flag:'wx',mode:0o600})
  const ballot=identity.slice(0,10)+'-'+randomInt(1000000)
  save(join(root,'key.json'),JSON.stringify({ballot,key},null,2))
  save(join(dir,'index.html'),html+'<script>('+player.toString()+')('+JSON.stringify({ballot,items})+')</script>')
  save(join(root,'index.html'),html+'<script>('+player.toString()+')('+JSON.stringify({ballot,items,key})+')</script>')
}

const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Comp Room · Screening</title><style>
*{box-sizing:border-box}
:root{color-scheme:dark;--paper:#f6f1e6;--accent:#ecff87;--line:#3a3937}
body{margin:0;background:#171716;color:var(--paper);font:15px/1.4 -apple-system,BlinkMacSystemFont,Arial,sans-serif}
main{max-width:1320px;margin:auto;padding:24px 4vw}
header,article,nav,.rail,.session,footer{display:flex;align-items:center;justify-content:space-between;gap:12px}
header{padding-bottom:18px;border-bottom:1px solid var(--line)}
strong{font-weight:750;letter-spacing:-.045em;font-size:1.45em}
strong:before{content:"";display:inline-block;width:.5em;height:.5em;margin-right:.45em;background:var(--accent);border-radius:50%}
small,output,button{font:12px/1.2 ui-monospace,SFMono-Regular,monospace}
small{color:#b6b3ae;letter-spacing:.09em;text-transform:uppercase}
h1{font:normal clamp(38px,4.6vw,76px)/1 Georgia,serif;letter-spacing:-.05em;margin:15px 0 20px}
article{justify-content:space-around;align-items:stretch;gap:4vw;margin:26px auto}
.session{flex:1;flex-direction:column;align-items:stretch;max-width:365px;justify-content:center;min-width:0}
.pair{flex:1.7;display:grid;gap:12px;grid-template-columns:1fr 1fr;align-items:center;min-width:0;max-width:78vh}
figure{margin:0;min-width:0}
figcaption{display:flex;justify-content:space-between;padding:8px 0}
video{display:block;width:100%;max-height:67vh;background:#080807;object-fit:contain;border-radius:4px}
button,textarea{color:inherit;background:#242422;border:1px solid #45443e;border-radius:7px;padding:12px;cursor:pointer}
button:hover{border-color:var(--accent)}button[aria-pressed=true],#play{color:#111;background:var(--accent);border-color:var(--accent)}
button:focus-visible,textarea:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
nav{flex-wrap:wrap;gap:6px;justify-content:start}
nav button{flex:1;min-width:32px;padding:10px 5px}
.rail button{flex:1}
input{width:100%;margin:3px auto;accent-color:var(--accent)}
textarea{display:block;cursor:text;width:100%;resize:vertical;min-height:72px;font:inherit;margin:8px 0}
label{color:#c6c3bd}
p{color:#d5d0c6;margin:4px 0}
#result{min-height:42px;color:var(--accent)}
footer{border-top:1px solid var(--line);padding-top:16px}
@media(max-width:750px){main{padding:14px}article{flex-direction:column;gap:8px;margin:12px 0}.session{max-width:none;gap:8px}.pair{max-width:100%;gap:6px}video{max-height:42vh}h1{font-size:34px;margin:6px 0}.session>div:first-child{display:flex;align-items:center;justify-content:space-between}.session>div:first-child small{display:none}textarea{min-height:52px}header{padding-bottom:10px}small,button,output{font-size:11px}footer{gap:6px}}
</style><main>
<header><strong>Comp Room</strong><small>Private screening</small><button id="save">Save notes ↓</button></header>
<article><div class="pair">
<figure><video playsinline preload="auto"></video><figcaption>A <small></small></figcaption></figure>
<figure><video playsinline muted preload="auto"></video><figcaption>B <small></small></figcaption></figure></div>
<div class="session"><div><small id="clock"></small><h1 id="name">Study</h1></div>
<nav aria-label="Studies"></nav>
<div class="rail"><button id="play">Play</button><button id="prev" aria-label="Back one frame">−1f</button><output id="time"></output><button id="next" aria-label="Forward one frame">+1f</button></div>
<input type="range" step="1" min="0" aria-label="Frame">
<div class="rail"><button id="listen">Sound · A</button><button id="advance">Next study →</button></div>
<label>What changed? Which reads better?<textarea placeholder="Your first impression" rows="2"></textarea></label>
<div class="rail" id="vote"><button>A</button><button>Even</button><button>B</button><button>Unsure</button></div>
<p id="result" aria-live="polite"></p></div></article>
<footer><small id="count"></small><small>Local only · Space to play · ← → to step</small></footer></main>`

function player({items,key,ballot}){
  const $=s=>document.querySelector(s),els=s=>Array.from(document.querySelectorAll(s))
  const [a,b]=els('video'),slider=$('input'),votes=items.map(()=>({note:'',vote:null}))
  let i=0,fps=24,side=0,token=0
  function pause(){token++;a.pause();b.pause();$('#play').textContent='Play'}
  function show(f){
    slider.value=f
    $('#time').textContent=String(f).padStart(3,'0')+'f'
  }
  function seek(frame){
    pause()
    const f=Math.min(+slider.max,Math.max(0,frame))
    a.currentTime=b.currentTime=(f+.05)/fps
    show(f)
  }
  function update(){
    const vote=votes[i].vote,answer=vote&&key?.[i]
    els('#vote button').forEach(e=>e.setAttribute('aria-pressed',vote===e.textContent))
    $('#count').textContent=votes.filter(v=>v.vote).length+' / '+items.length+' recorded'
    $('#result').textContent=answer?answer.id.split('-').join(' ')+'   ·   A '+answer.a+'   /   B '+answer.b:
      vote?'Recorded here. Save notes before closing.':''
    els('figcaption small').forEach((el,j)=>el.textContent=answer?answer[j?'b':'a']:'')
  }
  function open(n){
    pause();i=n
    const {files,format}=items[i]
    fps=format.rate[0];slider.max=format.frames-1;show(0)
    ;[a,b].forEach((v,j)=>{v.src=(key?'blind/':'')+files[j];v.load()})
    $('#name').textContent='Study '+String(i+1).padStart(2,'0')
    $('#clock').textContent=fps+' fps  /  '+format.frames+' frames'
    els('nav button').forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
    $('textarea').value=votes[i].note;update()
  }
  async function toggle(){
    if(!a.paused){pause();return}
    if(a.ended||+slider.value>=+slider.max)seek(0)
    const id=++token
    try{await Promise.all([a.play(),b.play()])}
    catch{if(id===token){pause();$('#result').textContent='Playback stopped. Check both files.'}return}
    if(id!==token)return
    $('#play').textContent='Pause'
    function tick(){
      if(id!==token)return
      const frame=Math.floor(a.currentTime*fps)
      if(a.ended||b.ended){seek(+slider.max);return}
      if(!b.seeking&&Math.abs(a.currentTime-b.currentTime)>1.1/fps)b.currentTime=a.currentTime
      show(Math.min(+slider.max,frame))
      requestAnimationFrame(tick)
    }
    tick()
  }
  items.forEach((item,n)=>{
    const el=document.createElement('button')
    el.textContent=String(n+1).padStart(2,'0');el.onclick=()=>open(n);$('nav').append(el)
  })
  $('textarea').oninput=e=>votes[i].note=e.target.value
  els('#vote button').forEach(el=>el.onclick=()=>{votes[i].vote=el.textContent;update()})
  $('#play').onclick=toggle
  $('#advance').onclick=()=>open((i+1)%items.length)
  $('#prev').onclick=()=>seek(+slider.value-1)
  $('#next').onclick=()=>seek(+slider.value+1)
  slider.oninput=()=>seek(+slider.value)
  $('#listen').onclick=()=>{
    side=(side+1)%3
    a.muted=side!==0;b.muted=side!==1
    $('#listen').textContent='Sound · '+['A','B','Off'][side]
  }
  document.onkeydown=e=>{
    if(['INPUT','TEXTAREA','BUTTON'].includes(e.target.tagName))return
    if([' ','ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault()
      if(e.key===' ')toggle()
      else seek(+slider.value+(e.key==='ArrowRight'?1:-1))
    }
  }
  $('#save').onclick=()=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify({ballot,votes},null,2)],{type:'application/json'}))
    link.download='screening-'+ballot+'.json';link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  open(0)
}
