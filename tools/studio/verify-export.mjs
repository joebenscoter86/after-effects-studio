// Synthetic acceptance lab for the installed desk. Only expected facts, a
// clean control and finished movies travel into the decoder. Faults stay here.
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {execFileSync,spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {ink} from '../../plugin/studio/ink.mjs'
import {sha} from '../../plugin/studio/spot.mjs'

const root=resolve(process.argv[2]),file=n=>join(root,n)
mkdirSync(root,{mode:0o700})
const save=(f,data)=>writeFileSync(file(f),Buffer.isBuffer(data)?data:JSON.stringify(data,null,2)+'\n',{flag:'wx'})
const digest=f=>sha(readFileSync(file(f)))
const [w,h,n]=[288,384,210],rate=[30000,1001],tick=f=>Math.round(f*48000*1001/30000)
const paper=[247,227,199],navy=[20,40,55],coral=[248,87,48],gold=[252,190,80],mint=[112,219,188]
const frame=f=>{
  const g=ink(w,h),{box,disc,type,pixels}=g
  const t=f>=100&&f<111?100:f
  box(0,0,720,960,t>=140?[58,83,95]:navy)
  type('CHECK 7',78,66,69,paper)
  type('NOT 3',78,179,46,mint)
  for(let j=0;j<7;j++)disc(83+j*90,322,29,coral)
  box(68,401,584,147,paper)
  type('PROOF',156,430,78,navy)
  const x=140+Math.round(t*3.5)%433
  disc(x+31,778,71,[6,17,20])
  disc(x,700,71,gold)
  box(62,655,596,23,mint)
  box(42+t%108,870,41,36,coral)
  const raw=Buffer.alloc(w*h*4)
  for(let i=0,k=0;i<w*h;i++,k+=4){
    raw[k]=pixels[i*3];raw[k+1]=pixels[i*3+1];raw[k+2]=pixels[i*3+2]
    raw[k+3]=i%w<7?120:255
  }
  return raw
}
const clean=Array.from({length:n},(_,i)=>frame(i)),changed=clean.map(b=>Buffer.from(b))
const key=[]
function fault(name,a,b,rect,alter){
  key.push({name,span:[a,b],rect})
  for(let f=a;f<b;f++){
    const [x,y,dx,dy]=rect
    for(let j=y;j<y+dy;j++)for(let i=x;i<x+dx;i++){
      const k=4*(j*w+i),p=alter(i,j,f,k)
      if(p)changed[f].set(p,k)
    }
  }
}
const fill=c=>()=>c,swap=(dx,dy)=>(x,y,f,k)=>clean[f].subarray(k+4*(w*dy+dx),k+4*(w*dy+dx)+4)
fault('missing-negation',4,8,[24,63,52,36],fill(navy))
fault('three-under-seven',12,16,[125,108,146,42],fill(navy))
fault('overlap',20,24,[89,164,118,25],swap(0,-138))
fault('too-small',28,32,[28,160,230,59],(x,y,f)=>x>=118&&x<175&&y>=181&&y<195?
  clean[f].subarray(((160+(y-181)*4)*w+28+(x-118)*4)*4,((160+(y-181)*4)*w+28+(x-118)*4)*4+4):paper)
fault('missing-glyph',36,39,[59,164,28,46],fill(paper))
fault('under-subtitle',43,47,[40,174,209,27],fill([10,15,17]))
fault('outside-bounds',52,55,[258,160,30,60],fill(paper))
fault('tint',60,65,[2,2,282,378],(x,y,f,k)=>[Math.min(255,clean[f][k]+38),clean[f][k+1],clean[f][k+2]])
fault('black-art',71,73,[0,100,288,124],fill([0,0,0]))
fault('frozen',79,86,[0,0,w,h],(x,y,f,k)=>clean[78].subarray(k,k+4))
fault('camera-jump',92,94,[0,0,258,h],swap(30,0))
fault('detached-shadow',116,120,[0,307,247,34],swap(38,0))
fault('wrong-depth',125,128,[45,262,192,9],fill(gold))
fault('matte-chatter',132,136,[2,0,5,h],(x,y,f,k)=>[...clean[f].subarray(k,k+3),f%2?255:0])
fault('missed-cut',140,143,[0,0,w,h],(x,y,f,k)=>clean[139].subarray(k,k+4))
fault('lost-pointer',150,157,[12,345,95,22],fill([58,83,95]))
fault('missing-reveal',164,170,[18,154,249,70],fill([58,83,95]))
const audio=Buffer.alloc(tick(n)*2)
for(let i=0;i<audio.length/2;i++){
  const quiet=i>=tick(100)&&i<tick(111)
  audio.writeInt16LE(quiet?0:Math.round(2200*Math.sin(i*.063+.11*Math.sin(.41*i))),i*2)
}
audio.writeInt16LE(26000,tick(32)*2)
const bad=Buffer.from(audio.subarray(0,audio.length-1056*2))
bad.writeInt16LE(0,tick(32)*2);bad.writeInt16LE(26000,tick(38)*2)
for(let i=tick(62);i<tick(70);i++)bad.writeInt16LE(Math.round(12400*Math.sin(i*.39)),2*i)
bad.fill(0,2*tick(83),2*tick(89))
for(let i=tick(171);i<tick(190);i++)bad.writeInt16LE(audio.readInt16LE((i-31)*2),2*i)
for(const [name,frames,pcm] of [['control',clean,audio],['safe',clean,audio],['trial',changed,bad]]){
  save(name+'.pcm',pcm)
  execFileSync('ffmpeg',['-nostdin','-v','error','-n','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,
    '-framerate',rate.join('/'),'-i','-','-f','s16le','-ar','48000','-ac','1','-i',file(name+'.pcm'),
    '-c:v','qtrle','-pix_fmt','argb','-c:a','pcm_s16le','-movie_timescale','48000','-metadata','title='+name,file(name+'.mov')],
    {input:Buffer.concat(frames),timeout:30000})
}
const all=[0,0,1,1]
const spec={schema:1,id:'bank',basis:'Authored control with seven distinct counters, a negation, a paper read and a deliberate hold.',
  reference:digest('control.mov'),width:w,height:h,rate,frames:n,channels:1,alpha:true,native:false,mode:'strict',
  checks:[
    {id:'quantity',kind:'count',span:[0,n],expected:7,rect:[.03,.27,.94,.13],color:coral,tolerance:16,minPixels:120},
    {id:'label',kind:'word',expected:'PROOF',evidence:'Original stroke word on the paper',span:[0,n],rect:[.18,.43,.60,.122],color:navy,minPixels:180,tolerance:16},
    {id:'verb',kind:'word',expected:'NOT 3',evidence:'Original negation',span:[0,n],rect:[.075,.157,.46,.12],color:mint,minPixels:60,tolerance:12},
    {id:'rest',kind:'hold',span:[101,111],rect:all},
    {id:'slide',kind:'motion',span:[72,90],rect:[0,.61,1,.30]},
    {id:'join',kind:'cut',span:[140,141],rect:all},
    {id:'click',kind:'impact',span:[28,44],rect:all,at:32,toleranceSamples:240,minimum:.6}
  ]}
const run=(host,...args)=>spawnSync(process.execPath,[fileURLToPath(new URL('../../'+host+'/scripts/desk.mjs',import.meta.url)),...args],
  {cwd:root,encoding:'utf8',timeout:60000})
for(const name of ['safe','trial']){
  const s={...spec,export:digest(name+'.mov')}
  save(name+'.json',s)
  const path=name+'-out.json'
  const cmd=run('plugin','examine',name+'.json','control.mov',name+'.mov',path)
  assert.equal(cmd.status,name==='safe'?0:2,cmd.stderr+cmd.stdout)
  const result=JSON.parse(readFileSync(file(path)))
  assert.equal(result.unknown.length,0,JSON.stringify(result.unknown))
  const validate=run('claude/comp-room','check-export',name+'.json',name+'.mov',path)
  assert.equal(validate.status===0,name==='safe',validate.stderr)
  if(name==='safe'){
    assert.deepEqual(result.issues,[])
    assert.notEqual(run('plugin','check-export','safe.json','trial.mov',path).status,0)
    continue
  }
  const match=(id,span)=>result.issues.find(r=>r.id===id&&r.span.join()===span.join())
  const positions=key.map(k=>{
    const r=match('picture',k.span)
    if(!r)return {...k,found:false}
    const [x,y,dx,dy]=r.rect
    const [l,t,a,b]=k.rect
    return {...k,found:x*w<l+a&&y*h<t+b&&(x+dx)*w>l&&(y+dy)*h>t,actual:r.rect}
  })
  const sound=[['click',32,39],['waveform',62,70],['silence',83,89],['waveform',171,190],['audio-tail',209,210]]
    .map(([id,a,b])=>({id,span:[a,b],found:!!match(id,[a,b])}))
  const extra=result.issues.filter(r=>r.id==='picture'&&!key.some(k=>r.span.join()===k.span.join()))
  save('comparison.json',{positions,sound,extra})
  assert(positions.concat(sound).every(k=>k.found),'Check comparison.json')
  assert.equal(extra.length,0)
  assert(result.issues.some(r=>r.id==='quantity'&&r.detail.endsWith('Found 3.')))
  for(const id of ['slide','join','verb','label'])assert(result.issues.some(r=>r.id===id),id)
  console.log(JSON.stringify({frames:result.frames,visual:positions.length,audio:sound.length,extra:extra.length,coverage:result.coverage}))
}
