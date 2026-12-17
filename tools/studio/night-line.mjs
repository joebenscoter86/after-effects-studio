// Generate local, fictional rushes and exercise the two packaged entry points.
// macOS only for synthetic artwork / voice. The edit itself uses Node and FFmpeg.
import assert from 'node:assert/strict'
import {execFileSync,spawn} from 'node:child_process'
import {mkdirSync,readFileSync,writeFileSync,renameSync,copyFileSync,appendFileSync,existsSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {pipeline} from 'node:stream/promises'
import {once} from 'node:events'
import {writePcm16,readPcm16} from '../../plugin/studio/wav.mjs'
import {sha} from '../../plugin/studio/spot.mjs'

const local=p=>fileURLToPath(new URL(p,import.meta.url))
const hosts=['../../plugin','../../claude/comp-room'].map(p=>local(p+'/scripts/production.mjs'))
assert.equal(process.argv.length,3,'node tools/studio/night-line.mjs new-folder')
const root=resolve(process.argv[2])
mkdirSync(root,{mode:0o700})
const input=join(root,'source')
mkdirSync(input)
const json=(p,v)=>writeFileSync(join(root,p),JSON.stringify(v,null,2)+'\n',{flag:'wx'})
const read=p=>JSON.parse(readFileSync(join(root,p)))
const run=(cmd,args)=>execFileSync(cmd,args,{cwd:root,timeout:120000,maxBuffer:16000000})
const ff=['-v','error','-nostdin','-n']
const cli=(i,...args)=>JSON.parse(run(process.execPath,[hosts[i],...args]))
const paint=join(root,'paint')
run('swiftc',['-O',local('night-line.swift'),'-o',paint])

// These are approximate word windows for the generated voice, never a claim
// of forced alignment. The guard ranges have additional handles at each end.
const words=(line,edges)=>line.split(' ').map((w,i)=>({w,f:edges[i],end:edges[i+1],confidence:null}))
const clips=[
  {id:'reject',frames:183,lines:[
    [7,'The last train...',[7,12,22,42]],
    [62,'The last train to Meridian leaves from platform five.',[62,66,77,90,95,113,122,129,143,157]]]},
  {id:'journey',frames:190,lines:[
    [9,'The last train to Meridian leaves from platform three.',[9,13,24,37,42,60,69,76,90,103]]]},
  {id:'last',frames:163,lines:[
    [6,'It does not stop at Harbor.',[6,10,16,24,34,37,55]],
    [76,'For Harbor, change at Union.',[76,82,102,114,119,137]]]},
  {id:'sign',frames:62}]
function voice({id,lines,frames}){
  const pcm=new Int16Array(frames*1600)
  // A train bed, two wheel contacts per cycle and the board's mechanical latch.
  let seed=12,slow=0
  for(let i=0;i<pcm.length;i++){
    const t=i/48000,tau=t*2*Math.PI
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    const noise=seed/2147483648-1
    slow=slow*.98+noise*.02
    const tick=(x,s)=>x>=0?Math.exp(-x*s):0
    const roll=3200*slow+183*Math.sin(tau*59)+69*Math.sin(tau*118)
    const wheels=(tick(t%.43,28)+tick(t%.43-.11,31))*noise*640
    const latch=id==='journey'?(tick(t-2.32,48)+tick(t-2.42,54))*noise*3900:0
    pcm[i]=Math.round((roll+wheels+latch)*Math.min(1,t*16,(frames/30-t)*16))
  }
  for(const [f,line] of lines){
    const path=id+'-'+f+'.aiff'
    run('say',['-v','Daniel','-r','155','-o',path,line])
    const b=run('ffmpeg',[...ff,'-i',path,'-ar','48000','-ac','1','-f','s16le','pipe:1'])
    let high=1
    for(let i=0;i<b.length;i+=2)high=Math.max(high,Math.abs(b.readInt16LE(i)))
    assert.ok(f*1600+b.length/2<=pcm.length,'Synthetic voice overran the take')
    for(let i=0;i<b.length;i+=2)pcm[f*1600+i/2]+=Math.round(b.readInt16LE(i)*22100/high)
  }
  writeFileSync(join(root,id+'.wav'),writePcm16(pcm,48000,1))
}
for(const clip of clips){
  const {id,frames,lines}=clip
  if(lines)voice(clip)
  const art=spawn(paint,[id,String(frames)],{cwd:root,stdio:['ignore','pipe','inherit']})
  const encoder=spawn('ffmpeg',[...ff,'-f','rawvideo','-pixel_format','bgra','-video_size','720x1280','-framerate','30','-i','pipe:0',
    ...(lines?['-i',id+'.wav','-c:a','copy']:[]),'-pix_fmt','yuv420p','-c:v','libx264','-crf','14','-preset','veryfast',
    '-threads','4','-movie_timescale','48000','source/'+id+'.mov'],{cwd:root,stdio:['pipe','ignore','inherit']})
  const [a,b]=await Promise.all([once(art,'close'),once(encoder,'close'),pipeline(art.stdout,encoder.stdin)])
  assert.equal(a[0],0);assert.equal(b[0],0)
}
const assets=clips.map(({id,lines})=>({id,file:id+'.mov',role:lines?'take':'screen',
  ...(lines?{words:lines.flatMap(([,line,edges])=>words(line,edges))}:{})}))
const rules=[
  {id:'withdrawn-five',mode:'omit',source:'reject',span:[137,162]},
  {id:'platform-three',mode:'keep',source:'journey',span:[67,106]},
  {id:'does-not-stop',mode:'keep',source:'last',span:[4,57]},
  {id:'transfer',mode:'keep',source:'last',span:[72,142]}]
json('source/index.json',{schema:1,assets,rules})
const {sourceHash}=cli(0,'ingest','source/index.json','sources.json')
const edit={schema:1,sourceHash,clips:[
  {id:'start',source:'reject',span:[0,56],keep:false,reason:'false start'},
  {id:'wrong',source:'reject',span:[56,183],keep:false,reason:'withdrawn number'},
  {id:'pickup',source:'journey',span:[0,123],keep:true},
  {id:'gap',source:'journey',span:[123,190],keep:false,reason:'excess pause'},
  {id:'transfer',source:'last',span:[0,163],keep:true}],
  inserts:[{id:'platform',source:'sign',span:[0,62],over:{source:'journey',frame:61}}]}
json('decisions.json',edit)
writeFileSync(join(root,'list.txt'),"file source/reject.mov\nfile source/journey.mov\nfile source/last.mov\n")
run('ffmpeg',[...ff,'-f','concat','-safe','1','-i','list.txt','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','rushes.mp4'])
const first=cli(0,'cut','sources.json','source','decisions.json','selected')
const map=read('selected/map.json')
assert.deepEqual(map.clips.map(c=>c.cut),[null,null,[0,123],null,[123,286]])
assert.deepEqual(map.screens[0].cut,[61,123])
assert.equal(map.format.samples,457600)
// Independent expected sequence. Compare every frame of the delivered copy
// to its selected source at thumbnail resolution, including both hard cuts.
const pixels=90*160
const gray=path=>run('ffmpeg',[...ff,'-i',path,'-vf','scale=90:160:flags=area,format=gray','-f','rawvideo','pipe:1'])
const expected=Buffer.concat([gray('source/journey.mov').subarray(0,61*pixels),gray('source/sign.mov'),gray('source/last.mov')])
const actual=gray('selected/review.mp4')
assert.equal(actual.length,286*pixels)
assert.equal(expected.length,actual.length)
const errors=Array.from({length:286},(_,i)=>actual.subarray(i*pixels,(i+1)*pixels)
  .reduce((sum,value,j)=>sum+Math.abs(value-expected[i*pixels+j]),0)/pixels)
const maxMeanLumaError=Math.max(...errors)
assert.ok(maxMeanLumaError<1,'Review picture differs from expected source order')
assert.equal(map.words.map(w=>w.w).join(' '),'The last train to Meridian leaves from platform three. It does not stop at Harbor. For Harbor, change at Union.')
const decoded=readPcm16(readFileSync(join(root,'selected/voice.wav')),48000,457600).pcm
assert.deepEqual(decoded,Buffer.concat([readFileSync(join(root,'journey.wav')).subarray(44,44+123*3200),readFileSync(join(root,'last.wav')).subarray(44)]))
const moved='relocated inputs'
renameSync(input,join(root,moved))
const second=cli(1,'cut','sources.json',moved,'decisions.json','replayed')
assert.deepEqual(second,first)
const restored=structuredClone(edit)
restored.clips[0].keep=true
json('restore.json',restored)
cli(1,'cut','sources.json',moved,'restore.json','restored')
assert.deepEqual(read('restored/map.json').screens[0].cut,[117,179])
const failures=[]
function refuse(input,filename,re){
  try{cli(0,'cut','sources.json',input,filename,'failed')}
  catch(e){
    const message=e.stderr.toString().trim()
    assert.match(message,re);assert.ok(!existsSync(join(root,'failed')))
    failures.push(message);return
  }
  assert.fail('An unsafe edit was admitted')
}
const bad=structuredClone(edit);bad.clips[1].keep=true
json('wrong.json',bad);refuse(moved,'wrong.json',/withdrawn-five/)
const no=structuredClone(edit)
no.clips.pop()
no.clips.push(...[[0,16],[16,24],[24,163]].map((span,i)=>({id:'clip-'+i,source:'last',span,keep:i!==1})))
json('reversal.json',no);refuse(moved,'reversal.json',/does-not-stop/)
const copy=join(root,'damaged')
mkdirSync(copy)
for(const a of read('sources.json').assets){
  const name=join(root,moved,a.file)
  assert.equal(sha(readFileSync(name)),a.sha256)
  copyFileSync(name,join(copy,a.file))
}
appendFileSync(join(copy,'journey.mov'),'test drift')
refuse(copy,'decisions.json',/Changed source journey/)
const result={first,match:true,unchanged:true,maxMeanLumaError,failures,restored:read('restored/map.json').format}
json('checks.json',result)
console.log(JSON.stringify(result,null,2))
