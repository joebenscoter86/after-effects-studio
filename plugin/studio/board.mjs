// A private, relocatable directory. The host owns the root and writes files once.
//
// Minimal input (a 30-frame constant-rate H.264 clip, local to root):
// {"schema":1,"id":"job","revision":1,"rate":[30,1],"directions":[
//   {"id":"a","title":"First","clip":"a.mp4","frames":30,"objects":["page"]}]}
// Optional variants use the same shape. start offsets absolute review frames.
// chapters:[{frame:0,title:"Intro"}] use the clip's local clock. A still can
// stand in for a missing clip. Only review.json and the downloaded JSON are
// needed by validateRequest. A selection omits object, rect and text.
// {"schema":1,"kind":"frame-note","board":"job","revision":1,"hash":"<review.hash>",
//  "choice":"a","frame":12,"object":"page","rect":[0.1,0.3,0.2,0.4],"text":"Lift it"}
// rect = normalized left, top, width, height in the uncropped picture.
import { createHash } from 'node:crypto'
import { readFile, lstat, realpath } from 'node:fs/promises'
import { join, extname } from 'node:path'
import {region} from './review.mjs'

const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const id = s => typeof s === 'string' && /^[a-z0-9][a-z0-9._-]{0,95}$/i.test(s)
const label = s => typeof s === 'string' && s.trim() && s.length <= 300
const natural = n => Number.isSafeInteger(n) && n >= 0
const invalid = message => { throw new TypeError(message) }

// Self-contained so a file:// import and a host import enforce the same contract.
export function validateRequest(review, note) {
  if (review?.schema !== 1 || !Array.isArray(review.entries) || !/^[a-f0-9]{64}$/.test(review.hash) ||
      note?.schema !== 1 || !['selection','frame-note'].includes(note.kind))
    throw new TypeError('Expected a schema 1 selection or frame note.')
  if (note.board !== review.id || note.revision !== review.revision || note.hash !== review.hash)
    throw Object.assign(new TypeError('Stale revision or different board. Open the matching review.'), {exitCode:3})
  const entry = review.entries.find(item => item.id === note.choice)
  if (!entry || !Number.isSafeInteger(note.frame) || note.frame < entry.start || note.frame >= entry.start + entry.frames)
    throw new TypeError('Unknown choice or frame outside this cut.')
  const keys = ['schema','kind','board','revision','hash','choice','frame']
  if (note.kind === 'frame-note') {
    keys.push('object','rect','text')
    if (!entry.clip && !entry.still) throw new TypeError('Missing picture. Select another cut.')
    if (!entry.objects.includes(note.object)) throw new TypeError('Unknown object.')
    if (typeof note.text !== 'string' || !note.text.trim() || note.text.length > 2000)
      throw new TypeError('Write a note of 1 to 2000 characters.')
    const r = note.rect
    if (!Array.isArray(r) || r.length !== 4 || !r.every(n => Number.isFinite(n) && n >= 0 && n <= 1) ||
        !r[2] || !r[3] || r[0]+r[2] > 1 || r[1]+r[3] > 1)
      throw new TypeError('Draw a rectangle inside the picture.')
  }
  if (Object.keys(note).length !== keys.length || !keys.every(key => Object.hasOwn(note,key)))
    throw new TypeError('Unexpected request fields.')
  return note
}

async function local(root, name, suffix) {
  if (typeof name !== 'string' || /[:\\\x00-\x1f]/.test(name) ||
      name.split('/').some(p => !p || p === '.' || p === '..') || !suffix.includes(extname(name).toLowerCase()))
    invalid('Expected a relative media file inside the owned root.')
  let file = root
  try {
    for (const part of name.split('/')) {
      file = join(file,part)
      const stat = await lstat(file)
      if (stat.isSymbolicLink()) invalid('Symlinks outside or inside the owned root are not allowed.')
      if (file === join(root,name) && !stat.isFile()) invalid('Expected a regular file.')
    }
    if (await realpath(file) !== file) invalid('File outside the owned root.')
    return await readFile(file)
  } catch (e) {
    if (e.code === 'ENOENT') return null
    throw e
  }
}

// Inspect the MP4 container in memory. Do not follow file references or use a
// decoder from PATH. The browser still reports actual playback failures.
function movie(bytes, item, rate) {
  if (!bytes) return false
  function boxes(buffer) {
    const result = []
    for (let pos = 0; pos < buffer.length;) {
      let size = buffer.readUInt32BE(pos)
      const type = buffer.toString('ascii',pos+4,pos+8)
      const head = size === 1 ? 16 : 8
      if (size === 1) size = Number(buffer.readBigUInt64BE(pos+8))
      if (size < head || size > buffer.length-pos || result.length > 4096) return []
      result.push({type,data:buffer.subarray(pos+head,pos+size)})
      pos += size
    }
    return result
  }
  const get = (list,type) => list.find(x=>x.type===type)?.data
  try {
    const root = boxes(bytes)
    if (root[0]?.type!=='ftyp' || !get(root,'mdat')?.length) return false
    const tracks = boxes(get(root,'moov')).filter(x=>x.type==='trak')
    let found = false
    for (const track of tracks) {
      const media = boxes(get(boxes(track.data),'mdia'))
      const info = boxes(get(media,'minf'))
      // Accept only self-contained samples, never an external data reference.
      const refs = get(boxes(get(info,'dinf')),'dref')
      const urls = boxes(refs.subarray(8))
      if (!urls.length || urls.length !== refs.readUInt32BE(4) ||
          urls.some(r=>r.type!=='url ' || r.data.length!==4 || r.data.readUInt32BE(0)!==1)) return false
      if (get(media,'hdlr').toString('ascii',8,12) !== 'vide') continue
      if (found) return false
      found = true
      const table = boxes(get(info,'stbl'))
      const codec = get(table,'stsd').toString('ascii',12,16)
      if (!['avc1','avc3'].includes(codec)) return false
      const frames = get(table,'stsz').readUInt32BE(8)
      if (!frames || frames>get(root,'mdat').length) return false
      if (!item) continue
      const timing = get(table,'stts'), mdhd = get(media,'mdhd')
      const scale = mdhd.readUInt32BE(mdhd[0] ? 20 : 12)
      if (frames !== item.frames || timing.readUInt32BE(4)!==1 ||
          timing.readUInt32BE(8)!==frames || timing.readUInt32BE(12)*rate[0] !== scale*rate[1])
        invalid('Clip frame count or constant rate disagrees with '+item.id+'.')
    }
    return found
  } catch (error) {
    if (error.message?.startsWith('Clip frame count')) throw error
  }
  return false
}

function imageType(bytes) {
  if (bytes?.length > 20 && bytes.readUInt16BE(0)===0xffd8 && bytes.readUInt16BE(bytes.length-2)===0xffd9) return 'jpg'
  if (bytes?.length > 32 && bytes.toString('hex',0,8)==='89504e470d0a1a0a' && bytes.toString('ascii',12,16)==='IHDR' && bytes.toString('ascii',bytes.length-8,bytes.length-4)==='IEND') return 'png'
}

// Return flat files for the host's no-overwrite publisher. root contains only
// authorized cuts. libraryRoot is the shipped library directory. Optional
// proofRoot contains the synced index.json and accepted clips. The trusted
// caller supplies pins[id] = {sha256, copySha256} separately from the brief.
export async function reviewBoard(input,{root,catalog,libraryRoot,proofRoot,pins}={}) {
  if (input?.schema!==1 || !id(input.id) || !natural(input.revision) || !input.revision ||
      !Array.isArray(input.rate) || input.rate.length!==2 || !input.rate.every(n=>natural(n)&&n>0&&n<=1e7) ||
      !Array.isArray(input.directions) || !input.directions.length || !Array.isArray(input.variants??[]) || !root)
    invalid('Supply an owned root, board id, positive revision, rational rate and directions.')
  root = await realpath(root)
  const files = {}, entries = [], shelf = [], stored = new Map()
  function keep(bytes,ext) {
    const hash = sha(bytes)
    if (!stored.has(hash)) {
      const name = 'media-'+stored.size+'.'+ext
      files[name] = bytes
      stored.set(hash,name)
    }
    return stored.get(hash)
  }
  for (const group of ['directions','variants']) for (const item of input[group]??[]) {
    const {title,objects,frames,start=0,chapters=[],label:caption='Preview'} = item??{}
    if (!id(item?.id) || entries.some(e=>e.id===item.id) || !label(title) || !label(caption) ||
        !natural(frames) || !frames || !natural(start) || !natural(start+frames) ||
        !Array.isArray(objects) || !objects.length || new Set(objects).size!==objects.length ||
        !objects.every(o=>typeof o==='string' && o.split('/').every(id) && o.length<=180) ||
        !Array.isArray(chapters) || !chapters.every(c=>label(c?.title)&&natural(c.frame)&&c.frame<frames))
      invalid('Each cut needs a unique id, title, valid frames, object IDs and valid chapters.')
    const data = item.clip===undefined ? null : await local(root,item.clip,['.mp4'])
    if (data && !movie(data,item,input.rate)) invalid('Invalid or unsupported H.264 MP4 for '+item.id+'.')
    const still = item.still===undefined ? null : await local(root,item.still,['.jpg','.jpeg','.png'])
    if (still && !imageType(still)) invalid('Invalid JPEG or PNG still.')
    entries.push({id:item.id,group,title,label:caption,objects,start,frames,chapters:chapters.map(({title,frame,rect})=>
      ({title,frame,...(rect!==undefined?{rect:region(rect)}:{})})),
      clip:data && keep(data,'mp4'),still:still && keep(still,imageType(still))})
  }
  // A note follows the edit. Changing the optional catalog does not stale it.
  const review={schema:1,id:input.id,revision:input.revision,rate:input.rate,entries}
  review.hash=sha(JSON.stringify([review,[...stored.keys()]]))
  if (libraryRoot) libraryRoot = await realpath(libraryRoot)
  let recipes
  if (proofRoot && pins) {
    proofRoot = await realpath(proofRoot).catch(e=>{if (e.code!=='ENOENT') throw e})
  }
  if (proofRoot && pins) {
    const index = await local(proofRoot,'index.json',['.json'])
    if (index) {
      try { recipes = JSON.parse(index.toString())?.recipes }
      catch { /* No verified optional index. Use the shipped stills. */ }
    }
  }
  for (const entry of catalog?.entries??[]) {
    const {id:key,name,level,still,line,status} = entry
    if (!id(key) || !label(name) || !['style','world','recipe'].includes(level)) continue
    const card = {id:key,name,level,line:typeof line==='string'?line:''}
    if (libraryRoot && still?.path==='arsenal/stills/'+key+'.jpg') {
      const bytes = await local(libraryRoot,still.path,['.jpg'])
      if (imageType(bytes)==='jpg' && sha(bytes)===still.sha256) card.still=keep(bytes,'jpg')
    }
    // The Shelf SHA is the original render, not the transcoded copy. Require
    // both identities from the host and never guess a path from a study.
    const pin = pins?.[key], proof = recipes?.[key]
    if (level==='recipe' && status==='proven' && proof?.video===key+'.mp4' && !proof.sourceChanged &&
        /^[a-f0-9]{64}$/.test(proof.sha256) && proof.sha256===pin?.sha256) {
      const bytes = await local(proofRoot,proof.video,['.mp4'])
      if (bytes && sha(bytes)===pin.copySha256 && movie(bytes)) card.clip=keep(bytes,'mp4')
    }
    shelf.push(card)
  }
  files['review.json']=JSON.stringify(review,null,2)+'\n'
  files['index.html']=page({review,shelf})
  return files
}

function page(data) {
  const script = ('('+player+')('+validateRequest+')').replace(/\r\n?/g,'\n')
  const hash = createHash('sha256').update(script).digest('base64')
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; media-src file: 'self'; img-src file: 'self'; style-src 'unsafe-inline'; script-src 'sha256-${hash}'; base-uri 'none'; form-action 'none'">
<title>Studio review</title>
<style>
*{box-sizing:border-box}body{font:15px/1.45 system-ui,sans-serif;background:#111715;color:#fcf7e8;margin:0;color-scheme:dark}
main{max-width:1240px;margin:auto;padding:18px 3vw}h1,h2,h3,p{margin:0}h1{font:28px Georgia,serif}h2{font-size:16px}
section,aside,div,article{min-width:0}header,.row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
header{justify-content:space-between;padding-bottom:13px;border-bottom:1px solid #414844}
small,label,.soft{color:#bfcbc6;font-size:13px}strong{color:#ffab86}button,input,textarea,select,.upload{
background:#212c28;color:inherit;font:inherit;border:1px solid #45514a;border-radius:7px;min-height:40px;min-width:0;padding:7px 11px;max-width:100%}
button,.upload{cursor:pointer;font-weight:550}button:hover,.upload:hover{border-color:#f6b599}
button:disabled{opacity:.45;cursor:auto}button[aria-pressed=true]{color:#ffd4be;background:#40281e;border-color:#fb9464}
:focus-visible,.upload:focus-within{outline:3px solid #ffe5ae;outline-offset:2px}
.primary{background:#ff9e72;color:#21160f;border-color:transparent}input[type=range]{accent-color:#ff9e72;width:100%;padding:0;margin:0;min-height:28px;cursor:pointer}
.grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(284px,31%);gap:22px}
#cuts,.shelf{margin-top:15px}.cut{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px;align-items:center}.cut small{width:78px}
.cut button{font-size:14px;display:flex;gap:8px;align-items:center;text-align:left;overflow-wrap:anywhere}.cut img{width:40px;height:35px;object-fit:contain}
#monitor{display:flex;align-items:center;justify-content:center;background:#050807;border-radius:9px;min-height:180px;margin:8px 0}
#surface{position:relative;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none}
#surface video,#surface img{display:block;max-height:59vh;max-width:100%;margin:auto}
#mark{position:absolute;pointer-events:none;box-shadow:inset 0 0 0 2px #ffed82,0 0 0 1px #13201a;background:#fbcc581f}
[hidden]{display:none!important}#title{overflow-wrap:anywhere}.caption{justify-content:space-between;margin-top:18px}
#chapters{margin-top:8px}#frame{font:14px ui-monospace,monospace;margin-left:auto}#status,#warning{color:#ffbb96;overflow-wrap:anywhere}
#status{min-height:22px}aside{display:grid;align-content:start;gap:10px;padding:18px 0}
textarea,aside select{width:100%;display:block;margin-top:5px}textarea{resize:vertical;min-height:90px}
.upload{position:relative;overflow:hidden;font-size:14px}.upload input{position:absolute;inset:0;opacity:0;width:100%;cursor:pointer}
.shelf{border-top:1px solid #414844;padding-top:14px}summary{font-size:18px;cursor:pointer}
#results{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(235px,100%),1fr));gap:14px;margin-top:14px}
article{background:#1c2421;padding:14px;border-radius:8px;overflow-wrap:anywhere}article img,article video{width:100%;height:166px;object-fit:contain;background:#101010}
article h3{font-size:16px;margin:8px 0}article p{font-size:14px;color:#d0dad5}#search{flex:auto}
@media(max-width:720px){main{padding:10px}.grid{display:block}#surface video,#surface img{max-height:65vh;max-height:clamp(180px,100svh - 220px,70svh)}h1{font-size:22px}
#cuts.pair{display:flex;gap:6px;margin-top:0}#cuts.pair .cut{display:flex;flex:1}#cuts.pair .cut small{display:none}#cuts.pair .cut button{width:100%}
#cuts{margin-top:9px}.cut{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.cut small{grid-column:1/-1}.cut img{display:none}.cut button{padding:4px 6px;justify-content:center;line-height:1.2;text-align:center}
.caption{margin-top:10px}button,.upload{padding:6px 9px;font-size:14px}aside{padding:10px 0}.row{gap:6px}#frame{font-size:12px}}
</style></head><body><main>
<header><h1>Studio review</h1><small id="identity"></small></header>
<nav id="cuts" aria-label="Choose a cut"></nav>
<div class="grid"><section>
<div class="row caption"><h2 id="title"></h2><small id="timing"></small></div>
<div id="monitor"><div id="surface" aria-label="Drag over the picture to mark a region">
<div id="picture"></div><div id="mark" hidden></div></div></div>
<div role="status" id="warning"></div>
<input id="scrub" type="range" min="0" step="1" aria-label="Frame">
<div class="row"><button id="play" class="primary">Play</button>
<button id="back" aria-label="Previous frame">−1</button><button id="next" aria-label="Next frame">+1</button>
<output id="frame"></output></div>
<select id="chapters" aria-label="Jump to chapter" hidden></select>
</section><aside>
<div class="row"><button id="choose">Export selection</button>
<label class="upload">Open request<input id="load" type="file" accept=".json,application/json"></label></div>
<h2>Frame note</h2><p class="soft">Drag on the picture to pause and mark a region. Use ← and → to step.</p>
<label>Object<select id="object"></select></label>
<label>Change to request<textarea id="text" rows="3" maxlength="2000" placeholder="What should change here?"></textarea></label>
<div class="row"><button class="primary" id="save">Export note</button><button id="clear">Clear mark</button></div>
<p id="status" role="status"></p><small>Requests are local JSON files. Send one to the host for review. Nothing changes in the project here.</small>
</aside></div>
<details class="shelf"><summary>Browse the catalog</summary>
<div class="row" style="margin-top:12px"><select id="level" aria-label="Category"><option value="style">Styles</option><option value="world">Worlds</option><option value="recipe">Recipes</option></select>
<input id="search" placeholder="Find a look or technique" type="search" aria-label="Search catalog"><small id="count"></small></div>
<div id="results"></div></details></main>
<script type="application/json" id="data">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>
<script>${script}</script></body></html>`
}

function player(check) {
  const el = name => document.getElementById(name)
  const {review,shelf} = JSON.parse(el('data').textContent)
  const {entries,id,revision,hash,rate} = review
  const fps = rate[0]/rate[1]
  let current, video, frame=0, rect, drag
  const buttons = new Map()
  const make = (tag,text='') => {
    const node = document.createElement(tag)
    node.textContent = text
    return node
  }
  function message(value) { el('status').textContent = value }
  function showPicture() {
    const monitor=el('monitor')
    const {top,bottom}=monitor.getBoundingClientRect()
    if (top<0 || bottom>innerHeight) monitor.scrollIntoView({block:'center'})
  }
  function mark(r) {
    rect = r
    el('mark').hidden = !r
    if (r) ['left','top','width','height'].forEach((key,i)=>el('mark').style[key]=100*r[i]+'%')
  }
  function display(n) {
    n = Math.max(0,Math.min(n,current.frames-1))
    if (frame!==n) mark(null)
    frame = n
    el('scrub').value = n
    el('frame').textContent = 'F '+(current.start+n)+' / '+(current.start+current.frames-1)
  }
  function pause() {
    video?.pause()
    el('play').textContent = 'Play'
  }
  function seek(n) {
    pause()
    display(n)
    // Seek inside the requested frame, including at fractional rates.
    if (video) video.currentTime = (frame+0.25)/fps
  }
  function toggle() {
    if (!video) return
    if (!video.paused) {
      display(Math.floor(video.currentTime*fps+1e-6))
      return pause()
    }
    if (frame===current.frames-1) seek(0)
    const active = video
    mark(null)
    el('play').textContent='Pause'
    active.play().catch(()=>{if (video===active) pause()})
    function tick() {
      if (video!==active || active.paused) return
      display(Math.floor(active.currentTime*fps+1e-6))
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
  function choose(item,n=0) {
    pause()
    current = item
    message('')
    mark(null)
    drag = null
    el('text').value=''
    el('title').textContent=item.title
    el('timing').textContent=item.label+' · '+(item.frames/fps).toFixed(2)+' s · '+(rate[1]===1?rate[0]:rate.join('/'))+' fps'
    el('object').replaceChildren(...item.objects.map(o=>new Option(o,o)))
    el('chapters').hidden = !item.chapters.length
    el('chapters').replaceChildren(new Option('Jump to chapter',''),...item.chapters.map(c=>new Option(c.title,c.frame)))
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===item.id)))
    el('scrub').max=item.frames-1
    el('warning').textContent=''
    const enable = yes => {
      for (const key of ['scrub','play','next','back']) el(key).disabled=!yes
    }
    function still(why) {
      enable(false)
      video=null
      el('warning').textContent=why+(item.still?' · Still only':' · Missing proof')
      el('picture').replaceChildren()
      if (!item.still) return
      const img = make('img')
      img.alt = 'Still for '+item.title
      img.onerror=()=>{if (current===item) {el('warning').textContent='Missing clip and still.';img.remove()}}
      img.src=item.still
      el('picture').append(img)
    }
    video=null
    display(n)
    if (item.clip) {
      const active = video = make('video')
      active.playsInline=true
      active.preload='auto'
      active.onerror=()=>{if(video===active) still('Clip missing or unreadable')}
      active.onended=()=>{if(video===active){pause();display(item.frames-1)}}
      active.onloadedmetadata=()=>{if(video===active && active.paused) seek(frame)}
      active.src=item.clip
      el('picture').replaceChildren(active)
      enable(true)
    } else still('Clip unavailable')
  }
  el('play').onclick=toggle
  el('next').onclick=()=>seek(frame+1)
  el('back').onclick=()=>seek(frame-1)
  el('scrub').oninput=e=>seek(Number(e.target.value))
  el('chapters').onchange=e=>{
    if (e.target.value) {
      const chapter=current.chapters[e.target.selectedIndex-1]
      seek(chapter.frame)
      mark(chapter.rect??null)
      showPicture()
    }
    e.target.value=''
  }
  document.addEventListener('keydown',e=>{
    if (e.target.matches('input,textarea,select') || e.altKey || e.metaKey || e.ctrlKey) return
    if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
      e.preventDefault()
      seek(frame+(e.key==='ArrowLeft'?-1:1))
    }
    if (e.code==='Space' && !e.target.matches('button')) { e.preventDefault(); toggle() }
  })
  const surface = el('surface')
  function point(e) {
    const b = surface.getBoundingClientRect()
    const clamp = x => Math.min(1,Math.max(0,x))
    return [clamp((e.clientX-b.left)/b.width),clamp((e.clientY-b.top)/b.height)]
  }
  surface.onpointerdown=e=>{
    if (e.button || !e.isPrimary) return
    if (video && !video.paused) display(Math.floor(video.currentTime*fps+1e-6))
    pause()
    surface.setPointerCapture(e.pointerId)
    drag=point(e)
    message('')
    mark(null)
  }
  surface.onpointermove=e=>{
    if (!drag || !e.isPrimary) return
    const [x,y]=point(e)
    mark([Math.min(x,drag[0]),Math.min(y,drag[1]),Math.abs(x-drag[0]),Math.abs(y-drag[1])])
  }
  surface.onpointerup=e=>{surface.onpointermove(e);drag=null}
  surface.onpointercancel=()=>{drag=null;mark(null)}
  el('clear').onclick=()=>{mark(null);message('')}
  function save(kind) {
    pause()
    const note={schema:1,kind,board:id,revision,hash,choice:current.id,frame:frame+current.start}
    if (kind==='frame-note') Object.assign(note,{object:el('object').value,rect,text:el('text').value})
    try {
      check(review,note)
      const a=make('a')
      a.href=URL.createObjectURL(new Blob([JSON.stringify(note,null,2)],{type:'application/json'}))
      a.download=kind+'-'+current.id+'-'+note.frame+'.json'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),10000)
      message('Exported '+a.download)
    } catch (error) { message(error.message) }
  }
  el('choose').onclick=()=>save('selection')
  el('save').onclick=()=>save('frame-note')
  el('load').onchange=async e=>{
    const file=e.target.files[0]
    e.target.value=''
    if (!file) return
    try {
      if (file.size>65536) throw new Error('Request is too large.')
      const note=check(review,JSON.parse(await file.text()))
      const item=entries.find(e=>e.id===note.choice)
      choose(item,note.frame-item.start)
      if (note.kind==='frame-note') {
        el('object').value=note.object
        el('text').value=note.text
        mark(note.rect)
      }
      message('Opened '+note.choice+' at frame '+note.frame+'.')
      showPicture()
    } catch (error) { message(error instanceof SyntaxError ? 'Invalid request JSON.' : error.message) }
  }
  el('identity').textContent=id+' · Revision '+revision
  if (entries.length===2 && entries[0].group!==entries[1].group) el('cuts').classList.add('pair')
  for (const group of ['directions','variants']) {
    const cuts=entries.filter(e=>e.group===group)
    if (!cuts.length) continue
    const row=make('div')
    row.className='cut'
    row.append(make('small',group==='directions'?'Directions':'Variants'))
    for (const item of cuts) {
      const button=make('button',item.title)
      if (item.still) {
        const img=make('img')
        img.alt=''
        img.src=item.still
        img.onerror=()=>img.remove()
        button.prepend(img)
      }
      button.onclick=()=>{
        // A passage inside a longer film should stay on the current source frame.
        const local=current.start+frame-item.start
        choose(item,local>=0 && local<item.frames ? local : 0)
        showPicture()
      }
      buttons.set(item.id,button)
      row.append(button)
    }
    el('cuts').append(row)
  }
  function browse() {
    const search=el('search').value.trim().toLowerCase()
    const matches=shelf.filter(card=>card.level===el('level').value &&
      [card.name,card.id,card.line].join(' ').toLowerCase().includes(search))
    el('count').textContent=matches.length+' results'
    el('results').replaceChildren()
    if (!matches.length) el('results').append(make('p',shelf.length?'No results.':'No catalog attached.'))
    for (const card of matches) {
      const article=make('article')
      function fallback() {
        const still=make('img')
        still.loading='lazy'
        still.alt=card.name
        const missing=make('small','Missing proof')
        still.onerror=()=>still.replaceWith(missing)
        if (card.still) still.src=card.still
        return card.still?still:missing
      }
      if (card.clip) {
        const proof=make('video')
        proof.controls=true
        proof.playsInline=true
        proof.preload='none'
        if (card.still) proof.poster=card.still
        proof.onerror=()=>proof.replaceWith(fallback())
        proof.src=card.clip
        article.append(proof)
      } else article.append(fallback())
      article.append(make('h3',card.name),make('p',card.line),make('small',card.id))
      el('results').append(article)
    }
  }
  el('level').onchange=browse
  el('search').oninput=browse
  browse()
  choose(entries[0])
}
