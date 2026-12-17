import {createHash} from 'node:crypto'

export function reviewPage(desk,bind){
  const script=('('+controller+')('+bind+')').replaceAll('\r\n','\n')
  const digest=createHash('sha256').update(script).digest('base64')
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; media-src file: 'self'; script-src 'sha256-${digest}'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Comp Room · Director’s desk</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#101416;color:#f3f1e9;font:15px/1.4 system-ui;color-scheme:dark}
main{margin:auto;padding:22px;max-width:1200px}header,nav,.line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}header{justify-content:space-between;border-bottom:1px solid #383e41;padding-bottom:14px}
header strong{font-size:14px;letter-spacing:.16em}h1{font:normal 30px Georgia;margin:0}h2{font-size:17px;margin:10px 0 5px}
button,select,textarea,.load{background:#22292c;color:inherit;border:1px solid #4a5355;border-radius:8px;font:inherit;padding:9px 11px;min-width:0;max-width:100%;min-height:40px}button,.load,summary,select{cursor:pointer}button:hover,.load:hover{border-color:#f4c681}button:disabled{opacity:.5}#accept,#play{background:#fabf76;color:#202220;border-color:transparent;font-weight:600}
p{margin:6px 0}small,summary,.muted{color:#bac7c6;font-size:14px}#current,#msg,.weak{color:#ffcb87}.failed{color:#ffa096}.pass{color:#abdbc4}
.grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,360px);gap:24px}section,aside{min-width:0;overflow-wrap:anywhere}
#deck{display:flex;align-items:center;justify-content:center;gap:5px;background:#080a0b;border-radius:12px;overflow:hidden}
video{display:block;width:auto;max-width:100%;max-height:56vh}#screen{position:relative;max-width:100%;touch-action:none;cursor:crosshair;user-select:none}
#deck.compare #screen,#deck.compare #ref{max-width:49%}
#mark{position:absolute;border:2px solid #ffba5d;box-shadow:0 0 0 1px #191916;border-radius:100%;pointer-events:none}
#dots{position:absolute;inset:0;pointer-events:none}i{width:8px;height:8px;position:absolute;transform:translate(-50%,-50%);border:1px solid #101416;border-radius:50%;background:#ffda8d;box-shadow:0 0 0 2px #21272a66}
#scrub,textarea{width:100%;accent-color:#ffc77d}#scrub{margin:11px 0}textarea{margin-top:7px;resize:vertical;display:block}#time{font:13px ui-monospace,monospace;margin-left:auto}
#cut{flex:1}nav{padding:14px 0}.load{position:relative;overflow:hidden}.load input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%}
aside{padding-top:12px}.group,details{border-top:1px solid #394343;padding:12px 0}#story{margin:0 0 12px}.group .line{margin-top:9px}
#history,#checks,#objects{font-size:14px}#history p{white-space:pre-wrap}
[hidden]{display:none!important}
@media(max-width:780px){main{padding:12px}.grid{display:block}header{padding-bottom:8px}h1{font-size:23px}video{max-height:40svh}nav{padding:9px 0}aside{padding-top:8px}button,select,.load{padding:8px;font-size:14px}textarea{font-size:16px}#story{font-size:14px}.group{padding:9px 0}}
</style></head><body><main>
<header><strong>COMP ROOM</strong><h1>Director’s desk</h1><small id="identity"></small></header>
<div class="grid"><section>
<nav><select id="cut" aria-label="Preview cut"></select><select id="pair" aria-label="Compare with"></select></nav>
<div id="deck"><div id="screen"><video playsinline id="hero" preload="auto"></video><div id="dots"></div><div id="mark" hidden></div></div><video playsinline id="ref" muted hidden></video></div>
<input id="scrub" type="range" value="0" min="0" step="1" aria-label="Timeline">
<div class="line"><button id="play">Play</button><button id="back">−1</button><button id="next">+1</button><label><input type="checkbox" id="pins" checked> Anchors</label><output id="time"></output></div>
<p class="muted" id="target"></p>
<p id="msg" role="status" aria-live="polite"></p>
<div class="group">
<label for="note">Drag a circle around one anchor on the first picture.</label>
<textarea rows="2" id="note" maxlength="1200" placeholder="Describe the change"></textarea>
<div class="line"><button id="add">Pin note</button><button id="save">Save session</button><label class="load">Open session<input type="file" id="restore" accept=".json"></label></div>
<p class="muted">Local review only. Save before closing. Nothing here edits a source or grants publishing permission.</p></div>
</section><aside><p id="story"></p>
<div class="group"><strong id="current"></strong>
<div class="line"><button id="accept">Choose preview</button><button id="undo">Undo choice</button></div></div>
<div class="group"><strong>Production</strong><p id="cost"></p><div id="checks"></div></div>
<details open><summary>Intake and assets</summary><p id="assets"></p></details>
<details open><summary>Editable at this frame</summary><div id="objects"></div></details>
<details open><summary>History and notes</summary><div id="history"></div></details>
</aside></div></main>
<script type="application/json" id="desk">${JSON.stringify(desk).replaceAll('<','\\u003c')}</script>
<script>${script}</script></body></html>`
}

function controller(bind){
  const $=id=>document.getElementById(id)
  const desk=JSON.parse($('desk').textContent),fps=desk.rate[0]/desk.rate[1]
  const hero=$('hero'),ref=$('ref'),surface=$('screen'),cuts=desk.entries
  const info=s=>$('msg').textContent=s
  const get=id=>cuts.find(c=>c.id===id)
  const para=(parent,str,cls='')=>{
    const p=document.createElement('p');p.textContent=str;p.className=cls;$(parent).append(p)
  }
  let current,frame=0,box,drag,events=[],stack=[desk.chosen],lastShot
  const pick=()=>stack.at(-1)
  $('identity').textContent=desk.id+' · v'+desk.revision
  $('story').textContent=desk.brief
  $('assets').textContent=[desk.intake,...desk.assets].join(' · ')
  $('cost').textContent=desk.stage+' · '+(desk.spentMs/1000).toFixed(1)+' of '+(desk.budgetMs/1000).toFixed(0)+' s · '+desk.cents+'¢'
  $('cut').replaceChildren(...cuts.map(c=>new Option(c.title,c.id)))
  function update(next=events){
    const choices=[desk.chosen],log=[]
    if(next.length>200)throw Error('Session limit reached')
    for(const e of next){
      if(e.action==='accept'&&get(e.choice)&&choices.at(-1)!==e.choice&&Object.keys(e).length===2){
        choices.push(e.choice);log.push('Chose '+get(e.choice).title)
      }else if(e.action==='undo'&&choices.length>1&&Object.keys(e).length===1){
        log.push('Undid '+get(choices.pop()).title)
      }else if(e.action==='note'&&Object.keys(e).length===2){
        const n=bind(desk,e.request)
        log.push(get(n.choice).title+' · f'+n.frame+' · '+n.shot+' / '+n.object+' · '+n.text)
      }else throw Error('Invalid session')
    }
    events=next;stack=choices
    $('current').textContent='Chosen · '+get(pick()).title
    $('accept').disabled=current.id===pick()
    $('undo').disabled=stack.length===1
    $('history').replaceChildren()
    for(const text of [...desk.history,...log])para('history',text)
  }
  function mark(b){
    box=b;$('mark').hidden=!b
    if(b)['left','top','width','height'].forEach((k,j)=>$('mark').style[k]=100*b[j]+'%')
  }
  function display(n){
    n=Math.max(0,Math.min(current.frames-1,n))
    if(n!==frame)mark(null)
    frame=n;$('scrub').value=n
    $('time').textContent='f'+n+' / '+(current.frames-1)
    const s=current.shots.find(s=>n>=s.start&&n<s.start+s.samples.length),sample=s.samples[n-s.start]
    if(lastShot!==s){
      lastShot=s;$('objects').replaceChildren()
      for(const o of s.objects)para('objects',o.id+' · '+o.status+' · '+o.control)
    }
    $('target').textContent=current.title+' · '+s.id+' · source '+sample.tick+' · '+s.revision.slice(0,8)
    $('dots').replaceChildren()
    if($('pins').checked&&hero.paused)for(const p of sample.marks){
      const dot=document.createElement('i')
      dot.style.left=100*p.x+'%';dot.style.top=100*p.y+'%';dot.dataset.object=p.id
      $('dots').append(dot)
    }
  }
  function pause(){hero.pause();ref.pause();ref.playbackRate=1;$('play').textContent='Play'}
  function seek(n){
    pause();display(n)
    for(const v of ref.hidden?[hero]:[hero,ref])if(v.readyState>=1)v.currentTime=(frame+.15)/fps
  }
  function pair(){
    const other=get($('pair').value)
    ref.hidden=!other;$('deck').classList.toggle('compare',!!other)
    if(other)ref.src=other.clip
    seek(frame)
  }
  function preview(id){
    pause();mark(null);info('');drag=null;current=get(id);$('cut').value=id
    $('scrub').max=current.frames-1
    $('pair').replaceChildren(new Option('Compare…',''),...cuts.filter(c=>c.id!==id).map(c=>new Option(c.title,c.id)))
    $('checks').replaceChildren()
    for(const c of current.checks)para('checks',c.name+' · '+c.status+' · '+c.detail,c.status==='pass'?'pass':c.status==='failed'?'failed':'weak')
    if(!current.checks.length)para('checks','No checks supplied','weak')
    hero.src=current.clip;pair();update()
  }
  for(const v of [hero,ref]){
    v.onloadedmetadata=()=>{if(v.paused)v.currentTime=(frame+.15)/fps}
    v.onerror=()=>{pause();info('Footage missing or unavailable')}
  }
  $('pair').onchange=pair;$('cut').onchange=e=>preview(e.target.value)
  $('scrub').oninput=e=>seek(+e.target.value)
  $('pins').onchange=()=>display(frame)
  $('back').onclick=()=>seek(frame-1);$('next').onclick=()=>seek(frame+1)
  function tick(){
    if(hero.paused)return
    display(Math.floor(hero.currentTime*fps+.00001))
    if(!ref.hidden&&!ref.seeking){
      const delta=hero.currentTime-ref.currentTime
      if(Math.abs(delta)>1/fps)ref.currentTime=hero.currentTime
      ref.playbackRate=1+Math.max(-.06,Math.min(.06,delta*4))
    }
    requestAnimationFrame(tick)
  }
  hero.onended=()=>seek(current.frames-1)
  $('play').onclick=async()=>{
    if(!hero.paused)return seek(Math.floor(hero.currentTime*fps+.00001))
    if(frame===current.frames-1)seek(0)
    mark(null);$('play').textContent='Pause'
    try{await Promise.all((ref.hidden?[hero]:[hero,ref]).map(v=>v.play()));tick()}
    catch{pause();info('Wait for both clips to load and retry.')}
  }
  const point=e=>{
    const b=surface.getBoundingClientRect(),u=x=>Math.min(1,Math.max(0,x))
    return [u((e.clientX-b.left)/b.width),u((e.clientY-b.top)/b.height)]
  }
  surface.onpointerdown=e=>{
    if(!e.isPrimary||e.button||hero.readyState<2||hero.seeking||hero.error)return
    if(!hero.paused)seek(Math.floor(hero.currentTime*fps+.00001))
    surface.setPointerCapture(e.pointerId);drag=point(e);mark(null);info('')
  }
  surface.onpointermove=e=>{
    if(!drag||!e.isPrimary)return
    const [x,y]=point(e)
    mark([Math.min(x,drag[0]),Math.min(y,drag[1]),Math.abs(x-drag[0]),Math.abs(y-drag[1])])
  }
  surface.onpointerup=e=>{surface.onpointermove(e);drag=null}
  surface.onpointercancel=()=>{drag=null;mark(null)}
  $('add').onclick=()=>{
    const request={schema:1,kind:'circle',desk:desk.hash,choice:current.id,frame,text:$('note').value,rect:box}
    try{
      const n=bind(desk,request)
      update([...events,{action:'note',request}])
      info('Pinned to '+n.shot+' / '+n.object+' · f'+n.frame)
      mark(null);$('note').value=''
    }catch(e){info(e.message)}
  }
  $('accept').onclick=()=>update([...events,{action:'accept',choice:current.id}])
  $('undo').onclick=()=>update([...events,{action:'undo'}])
  $('restore').onchange=async e=>{
    const file=e.target.files[0];e.target.value=''
    try{
      if(!file||file.size>1000000)throw Error('Choose a session file under 1 MB.')
      const s=JSON.parse(await file.text())
      if(s.schema!==1||s.kind!=='desk-session'||s.desk!==desk.hash||Object.keys(s).length!==4||!Array.isArray(s.events))
        throw Error('Stale or incorrect session')
      update(s.events);preview(pick());info('Reopened session')
    }catch(err){info(err.message)}
  }
  $('save').onclick=()=>{
    const value={schema:1,kind:'desk-session',desk:desk.hash,events}
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}))
    a.download='session-'+desk.hash.slice(0,10)+'.json'
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
  }
  preview(pick())
}
