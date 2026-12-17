// Local camera composites. Keep the take intact outside the art intersections.
import {readFileSync,writeFileSync,mkdirSync,lstatSync,copyFileSync,constants} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync,spawn} from 'node:child_process'
import {pipeline} from 'node:stream/promises'
import {portrait,format} from './portrait.mjs'
import {seal,sha,print} from './spot.mjs'
import {readPcm16,writePcm16} from './wav.mjs'
import {step} from './solid.mjs'
const need=(v,s)=>{if(!v)throw new Error(s)}
const save=(path,b)=>writeFileSync(path,b,{mode:0o600,flag:'wx'})
const digest=p=>sha(readFileSync(p))
const json=p=>JSON.parse(readFileSync(p))
const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b
const range=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b
const token=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,50}$/.test(v)
const fields=(v,list)=>need(v&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).every(k=>list.split(' ').includes(k)),'Expected '+list)
const rgb=color=>color.slice(1).match(/../g).map(v=>parseInt(v,16))
const clip=v=>Math.max(0,Math.min(1,v))
const rect=a=>Array.isArray(a)&&a.length===4&&a.every(x=>range(x,0,1))&&a[0]<a[2]&&a[1]<a[3]
const meets=([l,t,r,b],[x,y,s,h])=>l<s&&t<h&&r>x&&b>y
const within=([l,t,r,b],[x,y,s,h])=>l>=x&&r<=s&&t>=y&&b<=h
const inside=(span,f)=>span[0]<=f&&span[1]>f
const input=path=>['-protocol_whitelist','file','-f','mov','-i',path]
const ff=(...args)=>execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-n',...args],{maxBuffer:70000000,timeout:120000})
const colors=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)
const at30=s=>s.rate.split('/').map(Number).reduce((x,y)=>x/y)===30
const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)]
const validFile=(spec,mask=false)=>{
  fields(spec,mask?'file sha256 take':'file sha256')
  need(typeof spec.file==='string'&&/\.(mov|mp4)$/i.test(spec.file)&&/^[a-f0-9]{64}$/.test(spec.sha256),'Use local, fingerprinted MOV or MP4')
}
export function stageSpec(job){
  fields(job,'schema id revision take span rig screen cues')
  need(job.schema===1&&token(job.id)&&int(job.revision,1,99999),'Name and version the shot')
  validFile(job.take)
  const {span,rig={},screen,cues}=job
  const ok=a=>Array.isArray(a)&&a.length===2&&int(a[0],0,1000000)&&int(a[1],a[0]+10,1000001)
  need(ok(span)&&span[1]-span[0]<=600,'Use a bounded take in source frames')
  fields(rig,'mode mask safe protect top gesture')
  const {mode='auto',mask,safe=[.075,.09,.9,.82],protect=[],top,gesture}=rig
  need(['auto','provided','framed'].includes(mode)&&(mode==='provided')===!!mask,'Choose automatic, provided or framed')
  if(mask){
    validFile(mask,true)
    need(mask.take===job.take.sha256,'Matte belongs to another take')
  }
  need(rect(safe)&&Array.isArray(protect)&&protect.length<25&&protect.every(rect)&&
    (top===undefined||range(top,.14,.59)),'Check safe and protected boxes')
  if(gesture){
    fields(gesture,'box dark light')
    need(rect(gesture.box)&&range(gesture.dark,0,230)&&range(gesture.light,gesture.dark+20,255),'Check contrast key')
  }
  const active=a=>ok(a)&&a[0]>=span[0]&&a[1]<=span[1]
  if(screen){
    fields(screen,'source span start box ink minPixelHeight evidence reveal')
    validFile(screen.source)
    need(active(screen.span)&&int(screen.start,0,1e6)&&rect(screen.box)&&within(screen.box,safe)&&
      !protect.some(p=>meets(p,screen.box))&&range(screen.ink,.01,1)&&int(screen.minPixelHeight,6,80)&&
      typeof screen.evidence==='string'&&screen.evidence.trim().length>0&&screen.evidence.length<=480,
      'Give the insert a safe box, measured glyph height fraction, phone minimum and source evidence')
    if(screen.reveal){
      fields(screen.reveal,'at from')
      need(int(screen.reveal.at,screen.span[0]+2,screen.span[1]-9)&&range(screen.reveal.from,.08,.95),
        'Choose a right-side reveal inside the insert')
    }
  }
  need(Array.isArray(cues)&&cues.length>=1&&cues.length<=50&&new Set(cues.map(c=>c.id)).size===cues.length,'Give cues distinct IDs')
  for(const cue of cues){
    fields(cue,'id text font tracking color span depth x bottom width height forward')
    const {id,text,font,tracking,color,depth,x,bottom,width,height}=cue
    need(token(id)&&typeof text==='string'&&text.trim()===text&&text.length>=1&&text.length<=64&&!/[\u0000-\u001f]/.test(text)&&
      typeof font==='string'&&/^[a-zA-Z0-9._-]{1,85}$/.test(font)&&int(tracking,-90,250)&&colors(color)&&active(cue.span)&&
      ['behind','front','gesture'].includes(depth)&&(depth!=='gesture'||gesture)&&range(x,0,1)&&
      range(bottom,-.5,.85)&&range(width,.05,1)&&range(height,.02,.4),'Check each line, font, span and placement for '+id)
    if(cue.forward){
      fields(cue.forward,'at color')
      need(depth==='behind'&&int(cue.forward.at,cue.span[0]+7,cue.span[1]-15)&&colors(cue.forward.color),
        'Choose a foreground crossing inside the held line')
    }
  }
  return {mode,mask,safe,protect,top,gesture}
}

// Measure only the upper silhouette involved in the crossing. An unrelated
// chair below the shoulders must not determine the treatment of the cap.
export function edgeStudy(pixels,w,h,frames){
  need(pixels.length===w*h*frames,'Short matte')
  const scans=[]
  for(let f=0;f<frames;f++){
    const at=f*w*h
    let top=-1,first=0,last=0,count=0,soft=0,jag=0,prior
    for(let y=0;y<h*.7;y++){
      let n=0,l=w,r=-1,gray=0
      for(let x=Math.floor(.12*w);x<w*.88;x++){
        const a=pixels[at+y*w+x]
        if(a>160){n++;l=Math.min(l,x);r=x}
        if(a>=28&&a<225)gray++
      }
      if(top<0&&n>=.055*w)top=y
      if(top<0)continue
      if(y>=top+h*.082)break
      if(n){first+=l;last+=r;count++;soft+=gray}
      if(prior)jag+=Math.abs(prior[0]-l)+Math.abs(prior[1]-r)
      prior=[l,r]
    }
    scans.push({top:top/h,left:first/(Math.max(count,1)*w),right:last/(Math.max(count,1)*w),
      softness:soft/(Math.max(count,1)*w),jag:jag/(Math.max(count,1)*w)})
  }
  const top=median(scans.map(s=>s.top)),issues=[]
  for(const [f,s] of scans.entries()){
    const prev=scans[f-1]??s,next=scans[f+1]??s
    if(s.top<.16||s.top>.59||s.right-s.left<.075||s.right-s.left>.53||s.right<.38||s.left>.62)issues.push([f,'silhouette'])
    if(s.softness>.085||s.jag>.09)issues.push([f,'weak edge'])
    if(Math.abs(s.top-top)>.058||Math.abs(s.top-prev.top)>.03||
      ['left','right','top'].some(k=>Math.abs(s[k]-(prev[k]+next[k])/2)>.032))issues.push([f,'jump'])
  }
  return {top,scans,issues}
}

export function stageLayout(job,study,letters,width,height){
  const rig=stageSpec(job),{safe,protect}=rig
  const top=rig.top??study.top
  need(range(top,.14,.6),'Supply the crown height for a framed alternative')
  const framed=rig.mode==='framed'||!!study.issues.length
  const edge=framed?Math.min(top,...study.scans.filter(p=>p.top>.14).map(p=>p.top))-.024:top+.045
  if(job.screen)need(job.screen.box[3]<edge-.035,'Insert competes with the camera')
  const cues=[]
  const byDepth=job.cues.map((c,i)=>({c,i})).sort((a,b)=>Number(a.c.depth==='behind')-Number(b.c.depth==='behind'))
  for(const {c,i} of byDepth){
    const art=letters[i]
    let w=Math.min(c.width*width,c.height*height*art.width/art.height),h=w*art.height/art.width
    const x=c.x*width,y=(c.depth==='behind'?top+c.bottom:c.bottom)*height
    const bottom=framed&&c.depth==='behind'?Math.min(y,(edge-.008)*height):y
    const overlaps=b=>b.span[0]<c.span[1]&&c.span[0]<b.span[1]
    if(framed&&c.depth==='behind'){
      const above=cues.filter(Boolean).filter(b=>b.depth==='front'&&overlaps(b)&&b.y<bottom).map(b=>b.area[3])
      const ceiling=Math.max(safe[1],job.screen&&overlaps(job.screen)?job.screen.box[3]:0,...above)
      const ratio=Math.min(1,(bottom-(ceiling+.012)*height)/(1.08*h))
      w*=ratio;h*=ratio
    }
    const clearance=c.forward&&!framed?1.34:1.08
    const area=[(x-w*.525)/width,(bottom-h*clearance)/height,(x+w*.525)/width,(bottom+h*.13)/height]
    need(h>=height*.023&&within(area,safe)&&!protect.some(p=>meets(p,area)),'Rebreak or move '+c.id+' to preserve type and hardware')
    need(!job.screen||!overlaps(job.screen)||!meets(area,job.screen.box),'Title covers the insert')
    cues[i]={...c,area,x,w,h,y:bottom,ink:rgb(c.color),over:c.forward?rgb(c.forward.color):null}
  }
  for(let i=0;i<cues.length;i++)for(const b of cues.slice(i+1)){
    const a=cues[i]
    need(a.span[0]>=b.span[1]||b.span[0]>=a.span[1]||!meets(a.area,b.area),'Overlapping type '+a.id+' and '+b.id)
  }
  return {framed,top,edge,cues}
}

function plate(file,base){
  const path=resolve(base,file.file),s=lstatSync(path)
  need(s.isFile()&&s.size>0&&s.size<=1100000000&&digest(path)===file.sha256,'Changed or missing '+file.file)
  const streams=JSON.parse(execFileSync('ffprobe',['-v','error',...input(path),'-show_streams','-of','json'],{timeout:30000})).streams
  const layers=streams.filter(s=>s.codec_type==='video')
  need(layers.length===1&&Number(layers[0].start_time)===0,'Use a single picture starting at zero')
  const spec=format(layers[0])
  need(at30(spec),'Conform the shot to a constant 30 fps')
  return {path,...spec,audio:streams.filter(s=>s.codec_type==='audio')}
}

function typeset(cues,out){
  const dir=join(out,'type')
  mkdirSync(dir,{mode:0o700})
  const src=typeof STUDIO_LETTERING==='string'?STUDIO_LETTERING:readFileSync(new URL('./lettering.swift',import.meta.url))
  save(join(dir,'lettering.swift'),src)
  execFileSync('/usr/bin/swiftc',['-O','lettering.swift','-o','letter'],{cwd:dir,timeout:60000})
  const lines=cues.map(({text,font,tracking})=>({text,font,tracking}))
  const report=JSON.parse(execFileSync(join(dir,'letter'),[],{cwd:dir,input:JSON.stringify(lines),timeout:60000}))
  return report.map((r,i)=>{
    const alpha=readFileSync(join(dir,i+'.gray'))
    need(alpha.length===r.width*r.height&&r.font===lines[i].font,'Check type coverage')
    return {...r,alpha}
  })
}

const trim=([a,b])=>'trim=start_frame='+a+':end_frame='+b+',setpts=PTS-STARTPTS'
function measure(path,span){
  const w=180,h=320
  const pixels=ff(...input(path),'-an','-vf',trim(span)+',scale=180:320:flags=area,format=gray','-f','rawvideo','pipe:1')
  return edgeStudy(pixels,w,h,span[1]-span[0])
}
function areaOf(box,w,h){return box.map((q,i)=>Math.round(q*(i%2?h:w)))}
function insert(spec,base,w,h){
  const {path,w:pw,h:ph,frames}=plate(spec.source,base)
  const duration=spec.span[1]-spec.span[0]
  const [l,t,r,b]=areaOf(spec.box,w,h)
  const scale=Math.min((r-l)/pw,(b-t)/ph)
  const width=Math.floor(pw*scale),height=Math.floor(ph*scale)
  const pixels=height*spec.ink*390/w
  need(spec.start+duration<=frames&&pixels>=spec.minPixelHeight,'Screen too short or small at 390 pixels')
  need(width*height*duration*3<=64000000,'Trim or crop the evidence before embedding')
  const data=ff(...input(path),'-an','-vf',trim([spec.start,spec.start+duration])+',scale='+width+':'+height+
    ':flags=lanczos,format=rgb24','-f','rawvideo','pipe:1')
  need(data.length===width*height*duration*3,'Incomplete insert')
  return {data,x:Math.round((l+r-width)/2),y:Math.round((t+b-height)/2),width,height,pixels}
}

function blend(frame,p,color,a){
  const b=1-a
  frame[p]=Math.round(frame[p]*b+color[0]*a)
  frame[p+1]=Math.round(frame[p+1]*b+color[1]*a)
  frame[p+2]=Math.round(frame[p+2]*b+color[2]*a)
}
function sample({alpha,width,height},x,y){
  const ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy,a=iy*width+ix
  if(ix<0||iy<0||ix>=width-1||iy>=height-1)return 0
  return ((alpha[a]*(1-u)+alpha[a+1]*u)*(1-v)+(alpha[a+width]*(1-u)+alpha[a+width+1]*u)*v)/255
}
function title(c,art,frame,w,h,f,framed,gesture){
  const [start,end]=c.span
  const attack=step(f,start-1,start+4),settle=step(f,start+4,start+9)
  const pulse=attack-settle,exit=step(f,end-4,end)
  // Switch sides at the apex, while the outline is clear of the crown.
  const beat=c.forward&&!framed?f-c.forward.at:-99
  const forward=step(beat,4,6),rise=.30*step(beat,0,5)-.20*step(beat,6,13)
  const width=c.w*(1+.036*pulse-.05*(1-attack)),height=c.h*(.80+.20*attack+.04*pulse)
  const left=c.x-width*.5,top=c.y-height+c.h*(.105*(1-attack)-.035*exit-rise)
  const [l,t,r,b]=gesture?areaOf(gesture.box,w,h):[0,0,0,0]
  let pixels=0,behind=0,front=0
  for(let y=Math.floor(top);y<=Math.ceil(top+height);y++){
    for(let x=Math.floor(left);x<=Math.ceil(left+width);x++){
      const a=sample(art,(x-left+.5)*art.width/width,(y-top+.5)*art.height/height)
      const p=(y*w+x)*4
      if(forward&&frame[p+3]&&a<1){
        const shade=sample(art,(x-left+.5)*art.width/width,(y-top+.5-h*.004)*art.height/height)
        if(shade)blend(frame,p,navy,.68*shade*forward*(1-a)*(1-exit)*frame[p+3]/255)
      }
      if(!a)continue
      let mask=0
      if(c.depth==='behind'&&!framed)mask=frame[p+3]/255
      if(c.depth==='gesture'&&x>=l&&x<r&&y>=t&&y<b){
        // Local light-over-dark holdout, only in a deliberately chosen box.
        const light=frame[p]*.32+frame[p+1]*.58+frame[p+2]*.10
        mask=step(light,gesture.dark,gesture.light)
      }
      behind+=mask*a*(1-forward);pixels+=a
      blend(frame,p,c.ink,a*(1-mask)*(1-forward)*attack*(1-exit))
      if(forward){
        const coverage=forward/(1-(1-mask)*(1-forward)*a*attack*(1-exit))
        blend(frame,p,c.over,a*coverage*attack*(1-exit))
        front+=mask*a*forward
      }
    }
  }
  return {id:c.id,span:[Math.floor(left),Math.floor(top),Math.ceil(left+width),Math.ceil(top+height)],
    coverage:pixels,hidden:behind/Math.max(1,pixels),front:front/Math.max(1,pixels)}
}

const navy=[15,23,30],deep=[17,19,19],accent=[255,197,104]
function picture(frame,w,h,f,setup){
  const {layout,letters,job,rig,screen}=setup
  const {edge,framed,cues}=layout
  const band=job.screen?.span
  const opened=band?step(f,band[0]-10,band[0])-step(f,band[1],band[1]+10):0
  const limit=Math.min(h,Math.floor(edge*h))
  const [l,t,r,b]=screen?areaOf(job.screen.box,w,h):[0,0,0,0]
  const reveal=job.screen?.reveal
  const endX=screen?screen.x+screen.width*(reveal?reveal.from+(1-reveal.from)*step(f,reveal.at-1,reveal.at+6):1):0
  // Original pixels everywhere below the seam. Never reconstruct equipment.
  for(let y=0;y<limit;y++){
    const shade=.46*(1-step(y,.16*h,limit)),open=opened*(framed||y<limit-1?1:.6)
    for(let x=0;x<w;x++){
      const p=(y*w+x)*4,clear=framed?1:1-frame[p+3]/255
      if(!clear)continue
      blend(frame,p,navy,shade*clear)
      if(!open)continue
      blend(frame,p,deep,open*clear)
      if(y>=limit-2)blend(frame,p,accent,open*clear*.72)
      if(x>=l&&x<r&&y>=t&&y<b&&inside(band,f)&&x>=screen.x&&x<endX&&
        y>=screen.y&&y<screen.y+screen.height){
        const off=3*((f-band[0])*screen.width*screen.height+(y-screen.y)*screen.width+x-screen.x)
        frame[p]=screen.data[off];frame[p+1]=screen.data[off+1];frame[p+2]=screen.data[off+2]
      }
    }
  }
  const visible=[]
  for(const [i,c] of cues.entries())if(inside(c.span,f)){
    const reading=title(c,letters[i],frame,w,h,f,framed,rig.gesture)
    const area=reading.span.map((x,i)=>x/(i%2?h:w))
    need(within(area,rig.safe)&&!rig.protect.some(p=>meets(area,p)),'Moving art left its limits at '+f)
    need(reading.hidden<.48,'Too much copy hidden at '+f)
    if(c.forward&&!framed&&f===c.forward.at+5)need(reading.hidden+reading.front<.004,'Lift must clear the crown at '+f)
    visible.push(reading)
  }
  return {f,visible,open:opened,screenRight:opened?Math.ceil(endX):null}
}

async function render(setup,master,sound){
  const {job,take,mask,layout}=setup,{w,h}=take
  const network=['-nostdin','-v','error','-xerror','-n']
  const cut=trim(job.span),filters=layout.framed?['-vf',cut+',format=rgba']:
    [...input(mask),'-filter_complex','[0:v]'+cut+',format=rgb24[bg];[1:v]'+cut+
      ',format=gray[m];[bg][m]alphamerge,format=rgba[base]','-map','[base]']
  const decode=spawn('ffmpeg',[...network,...input(take.path),...filters,'-an','-f','rawvideo','pipe:1'],
    {stdio:['ignore','pipe','pipe'],timeout:180000})
  const encode=spawn('ffmpeg',[...network,'-f','rawvideo','-pixel_format','rgba','-video_size',w+'x'+h,
    '-framerate','30','-i','pipe:0','-f','wav','-i',sound,'-threads','5','-pix_fmt','yuv420p','-c:v','libx264',
    '-preset','veryfast','-g','1','-qp','14','-c:a','pcm_s16le','-movie_timescale','48000',master],
    {stdio:['pipe','ignore','pipe'],timeout:180000})
  const finish=p=>new Promise((ok,fail)=>{
    let errors=''
    p.stderr.on('data',s=>{errors=(errors+s).slice(-1024)})
    p.once('error',fail)
    p.once('close',v=>v===0?ok():fail(Error('Compositing stopped. '+errors)))
  })
  const evidence=[]
  async function* sequence(){
    const size=w*h*4
    let offset=0,frame=Buffer.allocUnsafe(size),f=job.span[0]
    for await(const block of decode.stdout){
      let index=0
      while(index<block.length){
        const n=Math.min(block.length-index,size-offset)
        block.copy(frame,offset,index,index+n);offset+=n;index+=n
        if(offset===size){
          evidence.push(picture(frame,w,h,f++,setup))
          yield frame
          frame=Buffer.allocUnsafe(size);offset=0
        }
      }
    }
    need(!offset&&f===job.span[1],'Incomplete camera or mask sequence')
  }
  try{await Promise.all([finish(decode),finish(encode),pipeline(sequence(),encode.stdin)])}
  finally{for(const p of [decode,encode])if(p.exitCode===null)p.kill()}
  return evidence
}

export async function present(args){
  need(args.length===2,'present scene.json new-folder')
  const [file,folder]=args,base=dirname(resolve(file)),out=resolve(folder),at=n=>join(out,n)
  const job=json(file),rig=stageSpec(job)
  need(process.platform==='darwin','Presenter lettering uses local macOS Core Text')
  const take=plate(job.take,base),{w,h,frames,audio}=take
  need(w*16===h*9&&w>=360&&w<=1080&&frames<=1800&&job.span[1]<=frames&&audio.length===1&&
    Number(audio[0].start_time)===0&&Number(audio[0].sample_rate)===48000&&[1,2].includes(audio[0].channels),
    'Use up to one minute of 9:16 camera with one zero-based 48 kHz track')
  const screen=job.screen?insert(job.screen,base,w,h):null
  mkdirSync(out,{mode:0o700})
  const mask=at('person.mov')
  let study={top:rig.top,issues:[],scans:[]},reason=null
  if(rig.mask){
    const plateMask=plate(rig.mask,base)
    need(w===plateMask.w&&h===plateMask.h&&frames===plateMask.frames,'Rig matte clock or dimensions changed')
    copyFileSync(plateMask.path,mask,constants.COPYFILE_EXCL)
    need(digest(mask)===rig.mask.sha256,'Matte changed during copy')
    study=measure(mask,job.span)
  }else if(rig.mode==='auto'){
    try{
      await portrait(take.path,mask)
      study=measure(mask,job.span)
    }catch(e){
      if(!rig.top)throw e
      reason='Automatic extraction unavailable. '+e.message.slice(0,220)
      study.issues.push([0,'unavailable'])
    }
  }
  save(at('edges.json'),print({study,reason}))
  const letters=typeset(job.cues,out),layout=stageLayout(job,study,letters,w,h)
  if(job.screen)need(rig.protect.every(box=>box[1]>layout.edge),'Reposition the seam above protected equipment')
  const [a,b]=job.span,count=b-a,channels=audio[0].channels
  const pcm=ff(...input(take.path),'-vn','-af','atrim=start_sample='+a*1600+':end_sample='+b*1600,'-f','s16le','pipe:1')
  need(pcm.length===count*1600*channels*2,'Short dialogue')
  save(at('voice.wav'),writePcm16(new Int16Array(pcm.buffer,pcm.byteOffset,pcm.length/2),48000,channels))
  const evidence=await render({take,mask,layout,job,letters,rig,screen},at('master.mov'),at('voice.wav'))
  const master=input(at('master.mov'))
  need(ff(...master,'-vn','-f','s16le','pipe:1').equals(readPcm16(readFileSync(at('voice.wav')),48000,count*1600).pcm),
    'PCM changed')
  ff(...master,'-c:v','libx264','-crf','15','-preset','veryfast','-threads','4','-c:a','aac','-b:a','160k',
    '-movflags','+faststart','-movie_timescale','48000',at('review.mp4'))
  const info=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-of','json',at('review.mp4')]))
  need(info.streams.some(s=>s.codec_type==='video'&&Number(s.nb_read_frames)===count&&s.width===w&&s.height===h&&
    s.avg_frame_rate==='30/1')&&info.streams.some(s=>s.codec_type==='audio'&&Number(s.start_time)===0&&
    Number(s.sample_rate)===48000&&Math.abs(Number(s.duration)-count/30)<.00003),'Review clock changed')
  for(const source of [job.take,rig.mask,job.screen?.source].filter(Boolean)){
    need(digest(resolve(base,source.file))===source.sha256,'Inputs changed during render')
  }
  const decision=layout.framed?'framed':rig.mode==='auto'?'vision':'provided'
  const assets=['review.mp4','voice.wav','master.mov','edges.json',...(!reason&&rig.mode!=='framed'?['person.mov']:[])]
  const result=seal({schema:1,kind:'presenter',job,engine:digest(fileURLToPath(import.meta.url)),decision,reason,
    rig,layout,screen:screen?{box:job.screen.box,estimatedPixels:screen.pixels}:null,
    fonts:letters.map(({font,alpha})=>({font,sha256:sha(alpha)})),frames:evidence,
    outputs:Object.fromEntries(assets.map(k=>[k,digest(at(k))]))})
  save(at('delivery.json'),print(result))
  return {review:at('review.mp4'),hash:result.hash,decision,issues:study.issues.length,frames:count}
}
