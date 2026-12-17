// Directed previews from the same perspective renderer as the master.
// The cache is private and disposable. No prior delivery is ever writable.
import {join,resolve,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync,lstatSync,mkdirSync,existsSync} from 'node:fs'
import {availableParallelism} from 'node:os'
import {execFileSync,spawn} from 'node:child_process'
import {pipeline} from 'node:stream/promises'
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads'
import {zstdCompressSync,zstdDecompressSync} from 'node:zlib'
import {volumePlan,solidFrame} from './volume.mjs'
import {tools} from './draw.mjs'
import {sound} from './sound.mjs'
import {readPcm16} from './wav.mjs'
import {print,sha,verify,seal} from './spot.mjs'

const here=fileURLToPath(import.meta.url)
const check=(test,message)=>{if(!test)throw new TypeError(message)}
const fingerprint=value=>sha(JSON.stringify(value))
const stages=['sketch','blockout','animatic','look','export']
const limits={
  sketch:'Five poses. Use for framing only. No timing or sound.',
  blockout:'Every pose at low resolution. Silent. Check edge crossings, texture and type at full size.',
  animatic:'Every frame and the intended sound. Judge timing here. Check the type and light at full size.',
  look:'One full-resolution exposure. Check movement and the final grade in the movie.',
  export:'Full-size master with PCM. Check playback and sound separately on your target device.'
}
const filenames={sketch:'sketch.png',blockout:'blockout.mp4',animatic:'animatic.mp4',look:'look.png',export:'master.mov'}
const integer=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b
const data=(path,max=256000000)=>{
  const stat=lstatSync(path)
  check(stat.isFile()&&stat.size<=max,'Expected a bounded local file')
  return readFileSync(path)
}
const save=(path,bytes)=>writeFileSync(path,Buffer.isBuffer(bytes)?bytes:print(bytes),{mode:0o600,flag:'wx'})
const load=path=>JSON.parse(data(path,8000000))
const silent=['-v','error','-nostdin','-xerror','-n']
const ff=args=>execFileSync('ffmpeg',[...silent,...args],{timeout:120000,maxBuffer:8000000})
const keys=(v,names)=>check(v&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).every(k=>names.split(' ').includes(k)),'Check fields '+names)

export function recipe(spec){
  keys(spec,'schema scene font seed grade look audio')
  const {scene,font,seed,grade,look,audio}=spec
  check(spec.schema===1&&scene&&!scene.world&&['stroke','condensed'].includes(font),'Choose a mechanism and stroke or condensed lettering')
  const plan=volumePlan(scene)
  check(integer(seed,0,0xffffffff)&&integer(look,0,scene.frames-1)&&Array.isArray(grade)&&grade.length===3&&
    grade.every(v=>Number.isFinite(v)&&v>=.7&&v<=1.3),'Check seed, look frame and three RGB multipliers')
  if(audio!==null){
    keys(audio,'file sha256 rights note')
    check(typeof audio.file==='string'&&/\.wav$/i.test(audio.file)&&/^[a-f0-9]{64}$/.test(audio.sha256)&&
      ['owned','licensed','permitted'].includes(audio.rights)&&typeof audio.note==='string'&&audio.note.trim()&&
      audio.note.length<=240,'Identify the permitted local audio')
  }
  return plan
}

function source(spec,dir){
  if(!spec.audio)return
  const bytes=data(resolve(dir,spec.audio.file),2200000)
  check(sha(bytes)===spec.audio.sha256,'Stale audio. Confirm the replacement before revising the input digest.')
  readPcm16(bytes,48000,spec.scene.frames*1600)
  return bytes
}

// Allow for the shutter interval. The press is static through hit-18.
// A compass needle begins its swing immediately, so its hit matters earlier.
export function frameSpec(spec,renderer,width,scale,f){
  const {scene:{object,orbit,frames,hit,bounce,title,finish},font,seed,grade}=spec
  const printed=object==='compass'||f>=hit
  const moving=object==='compass'||f>=hit-18
  return {renderer,width,scale,f,object,orbit,frames,finish,grade,seed,
    ...(moving?{hit,bounce}:{}),...(printed?{font,title}:{})}
}

export function schedule(spec,renderer,stage){
  const {scene:{width,frames,hit}}=spec
  check(stages.includes(stage),'Unknown preview')
  const size=stage==='sketch'?144:stage==='blockout'?180:stage==='animatic'?Math.min(288,width):width
  const scale=['look','export'].includes(stage)?2:1
  const indexes=stage==='sketch'?[0,Math.floor(hit/2),hit-8,hit,frames-1]:stage==='look'?[spec.look]:
    Array.from({length:frames},(_,f)=>f)
  const entries=indexes.map(f=>({f,key:fingerprint(frameSpec(spec,renderer,size,scale,f))}))
  return {stage,size,height:size*4/3,scale,entries}
}

// Each record binds a content key to its metadata and its actual bytes.
// Corruption stops the build. A fresh cache is always safe.
export function record(cache,key,value){
  check(/^[a-f0-9]{64}$/.test(key),'Bad cache key')
  const path=join(cache,key+'.bin')
  if(value){
    const meta=Buffer.from(JSON.stringify({key,...value.info})+'\n')
    const body=Buffer.concat([meta,value.bytes])
    save(path,Buffer.concat([Buffer.from(sha(body)),body]))
  }
  if(!existsSync(path))return null
  const packed=data(path,512000000),body=packed.subarray(64),split=body.indexOf(10)
  check(split>0&&split<6000000&&sha(body)===packed.toString('ascii',0,64),'Stale cache bytes. Keep the previous movie and use a fresh cache.')
  const {key:found,...info}=JSON.parse(body.subarray(0,split))
  check(found===key,'Cache key mismatch')
  return {info,bytes:body.subarray(split+1)}
}

function shade(pixels,seed,grade){
  let s=seed
  if(!seed&&grade.every(v=>v===1))return
  for(let i=0;i<pixels.length;i+=3){
    s=(Math.imul(s,1664525)+1013904223)>>>0
    const texture=seed?(s/4294967296-.5)*4:0
    for(let c=0;c<3;c++)pixels[i+c]=Math.min(255,Math.max(0,Math.round(grade[c]*pixels[i+c]+texture)))
  }
}
if(!isMainThread&&workerData?.kind==='rush'){
  const {spec,size,height,scale}=workerData
  const job={...spec.scene,width:size,height,font:spec.font}
  parentPort.on('message',f=>{
    const {pixels,evidence}=solidFrame(job,f,scale)
    shade(pixels,spec.seed,spec.grade)
    const bytes=zstdCompressSync(pixels)
    parentPort.postMessage({bytes,info:{...evidence,raw:sha(pixels)}},[bytes.buffer])
  })
}

async function* pictures(spec,task,cache,log){
  const {size,height,scale,entries}=task
  const pending=new Map(),workers=[]
  const count=Math.min(6,Math.max(1,availableParallelism()-2),entries.length)
  function dispatch(i,index){
    if(index>=entries.length)return
    const {f,key}=entries[index]
    if(pending.has(key)||existsSync(join(cache,key+'.bin')))return
    const worker=workers[i]??=new Worker(new URL(import.meta.url),{workerData:{kind:'rush',spec,size,height,scale}})
    pending.set(key,new Promise(done=>{
      const finish=result=>{
        worker.off('error',error);worker.off('exit',exit);worker.off('message',finish)
        done(result)
      }
      const error=e=>finish({error:e}),exit=()=>error(Error('Frame worker stopped'))
      worker.once('message',finish);worker.once('error',error);worker.once('exit',exit)
      worker.postMessage(f)
    }))
  }
  try{
    for(let i=0;i<count;i++)dispatch(i,i)
    for(let n=0;n<entries.length;n++){
      const {f,key}=entries[n]
      if(pending.has(key)){
        const value=await pending.get(key)
        if(value.error)throw value.error
        pending.delete(key)
        record(cache,key,value)
        log.rendered.push(f)
      }else log.reused++
      dispatch(n%count,n+count)
      const item=record(cache,key)
      check(item?.info.f===f,'Missing pose')
      const length=size*height*scale**2*3
      const pixels=zstdDecompressSync(item.bytes,{maxOutputLength:length})
      check(pixels.length===length&&sha(pixels)===item.info.raw,'Unexpected raster')
      log.frames.push(item.info)
      yield pixels
    }
  }finally{await Promise.all(workers.filter(Boolean).map(w=>w.terminate()))}
}

async function encode(spec,task,cache,log,path,mix){
  const {size,height,scale,stage}=task
  const still=stage==='look'||stage==='sketch',full=stage==='export'
  const filter='scale='+size+':'+height+':flags=lanczos'
  const encoder=spawn('ffmpeg',[...silent,'-f','rawvideo','-pix_fmt','rgb24','-s',size*scale+'x'+height*scale,
    '-framerate','30','-i','pipe:0',...(mix?['-f','wav','-i',mix]:[]),
    ...(still?['-vf',stage==='sketch'?'tile=5x1':filter,'-frames:v','1','-update','1']:
      ['-vf',filter+',format=yuv420p','-threads','4','-c:v','libx264','-g',full?'1':'30','-qp',full?'14':'18',
        '-preset','veryfast',...(mix?['-c:a',full?'pcm_s16le':'aac',...(!full?['-b:a','160k']:[])]:[]),
        '-movie_timescale','48000','-movflags','+faststart']),path],
    {stdio:['pipe','ignore','pipe'],timeout:480000})
  let errors=''
  encoder.stderr.on('data',b=>{errors=(errors+b).slice(-1500)})
  const done=new Promise((ok,fail)=>{
    encoder.once('error',fail)
    encoder.once('close',s=>s===0?ok():fail(Error('Encode failed '+errors)))
  })
  try{await Promise.all([pipeline(pictures(spec,task,cache,log),encoder.stdin),done])}
  finally{if(encoder.exitCode===null)encoder.kill()}
}

function inspect(path,task,audio){
  const {stage,size,height,entries}=task
  const inputs=['-protocol_whitelist','file','-f','mov','-i',path]
  if(stage==='sketch'||stage==='look'){
    ff(['-f','png_pipe','-i',path,'-f','null','-'])
    return
  }
  const streams=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-of','json',...inputs],
    {timeout:120000})).streams
  const video=streams.find(s=>s.codec_type==='video'),voice=streams.find(s=>s.codec_type==='audio')
  check(video?.width===size&&video.height===height&&Number(video.nb_read_frames)===entries.length&&
    Number(video.start_time)===0&&video.avg_frame_rate==='30/1'&&!!voice===!!audio,'Preview clock drift')
  if(!audio)return
  const samples=entries.length*1600
  const expected=readPcm16(audio,48000,samples)
  const pcm=ff([...inputs,'-vn','-f','s16le','pipe:1'])
  const padding=pcm.length/(2*expected.channels)-samples
  check(Number(voice.start_time)===0&&Number(voice.sample_rate)===48000&&voice.channels===expected.channels&&
    Math.round(Number(voice.duration)*48000)===samples&&padding>=0&&padding<1024&&
    (stage!=='export'||pcm.equals(expected.pcm)),'Preview sound drift')
}

function board(rows){
  const cards=rows.map(({stage,name,size,height,edges})=>{
    const media=name.endsWith('.png')?'<img alt="'+stage+'" src="'+name+'">':
      '<video playsinline preload="metadata" controls src="'+(stage==='export'?'review.mp4':name)+'"></video>'
    const caution=edges.length?'<details><summary>Check fine edges at '+edges.length+' poses</summary>At these frames an anchor and the nearest pixel see different surfaces. Inspect full size. '+edges.join(', ')+'</details>':''
    return '<section><header><b>'+stage+'</b> '+size+' × '+height+'</header>'+media+'<p>'+limits[stage]+'</p>'+caution+'</section>'
  })
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; media-src \'self\' file:; img-src \'self\' file:; style-src \'unsafe-inline\'">'+
    '<title>Comp Room • Camera studies</title><style>body{margin:auto;padding:4vw;max-width:1100px;background:#121516;color:#ece5d8;font:16px/1.44 system-ui}main{display:grid;gap:2rem;grid-template-columns:repeat(auto-fit,minmax(min(400px,100%),1fr))}header{padding:12px 0;border-top:1px solid #494c4b}section:first-child{grid-column:1/-1}b{display:inline-block;width:9em;color:#ffad75;text-transform:uppercase;letter-spacing:.13em;font-size:.84em}img,video{width:100%;max-height:75vh;object-fit:contain}p{color:#c0bcb5}</style><h1>Camera studies</h1><main>'+cards.join('')+'</main></html>'
}

export function auditRush(folder){
  const receipt=load(join(folder,'rush.json'))
  verify(receipt,'rush')
  for(const [name,hash] of Object.entries(receipt.outputs)){
    check([...Object.values(filenames),'review.mp4','mix.wav','input.wav','recipe.json','index.html'].includes(name)&&
      sha(data(join(folder,name),512000000))===hash,'Changed preview '+name)
  }
  const spec=load(join(folder,'recipe.json'))
  recipe(spec)
  const track=sound(volumePlan(spec.scene),{dialogue:source(spec,folder),edits:{impact:{gainDb:-4}}})
  const audio=track.files['mix.wav']
  check(sha(audio)===receipt.outputs['mix.wav'],'Changed sound')
  check(receipt.rows.length>0&&receipt.rows.length<=stages.length,'Missing stages')
  for(const [i,row] of receipt.rows.entries()){
    const task=schedule(spec,receipt.renderer,stages[i])
    check(row.stage===stages[i]&&filenames[row.stage]===row.name&&receipt.outputs[row.name]&&
      task.entries.length===row.frames.length&&task.entries.every(({key,f},n)=>row.keys[n]===key&&row.frames[n].f===f),
      'Changed exposure schedule')
    inspect(join(folder,row.name),task,['animatic','export'].includes(row.stage)?audio:null)
    if(row.stage==='export')inspect(join(folder,'review.mp4'),{...task,stage:'review'},audio)
  }
  return {hash:receipt.hash,through:receipt.rows.at(-1).stage,frames:spec.scene.frames}
}

function identity(){
  // The installed script is a single bundle. Include sibling sources in development.
  const files=here.endsWith('/studio/rush.mjs')?['rush','volume','solid','mechanisms','ink','sound','foley','cues','wav','spot']
    .map(f=>join(dirname(here),f+'.mjs')):[here]
  return fingerprint(files.map(f=>sha(data(f))))
}

export async function build(file,cache,out,through='animatic'){
  const start=performance.now(),input=data(file,80000),spec=JSON.parse(input)
  const plan=recipe(spec),audio=source(spec,dirname(resolve(file)))
  check(stages.includes(through),'Choose sketch, blockout, animatic, look or export')
  const env=tools()
  check(!env.missing.length,'Missing renderer dependencies '+env.missing.join(', '))
  const renderer=fingerprint([identity(),env.hash])
  const track=sound(plan,{dialogue:audio,edits:{impact:{gainDb:-4}}})
  const mix=track.files['mix.wav']
  if(!existsSync(cache))mkdirSync(cache,{mode:0o700})
  check(lstatSync(cache).isDirectory(),'Choose a private cache directory')
  mkdirSync(out,{mode:0o700})
  const at=n=>join(out,n),outputs={},rows=[]
  const retain=name=>{outputs[name]=sha(data(at(name),512000000))}
  const write=(name,bytes)=>{save(at(name),bytes);retain(name)}
  write('mix.wav',mix)
  if(audio)write('input.wav',audio)
  write('recipe.json',{...spec,audio:spec.audio?{...spec.audio,file:'input.wav'}:null})
  const setup=performance.now()-start
  for(const stage of stages.slice(0,stages.indexOf(through)+1)){
    const t=performance.now(),task=schedule(spec,renderer,stage)
    const {size,height,entries}=task,name=filenames[stage],path=at(name)
    const include=['animatic','export'].includes(stage)
    const keys=entries.map(e=>e.key),key=fingerprint([renderer,stage,keys,include?outputs['mix.wav']:null])
    const cached=record(cache,key)
    const log={stage,name,size,height,keys,rendered:[],reused:0,frames:[],cached:!!cached,limit:limits[stage]}
    if(cached){
      check(cached.info.frames.length===keys.length,'Incomplete cached geometry')
      log.frames=cached.info.frames
      log.reused=entries.length
      save(path,cached.bytes)
    }else{
      await encode(spec,task,cache,log,path,include?at('mix.wav'):null)
      inspect(path,task,include?mix:null)
      record(cache,key,{info:{frames:log.frames},bytes:data(path,512000000)})
    }
    retain(name)
    if(stage==='export'){
      const k=fingerprint(['review',renderer,outputs[name]])
      const preview=record(cache,k)
      if(preview)save(at('review.mp4'),preview.bytes)
      else{
        ff(['-protocol_whitelist','file','-f','mov','-i',path,'-c:v','libx264','-crf','15','-preset','veryfast',
          '-threads','4','-c:a','aac','-b:a','160k','-movie_timescale','48000','-movflags','+faststart',at('review.mp4')])
        inspect(at('review.mp4'),{...task,stage:'review'},mix)
        record(cache,k,{info:{},bytes:data(at('review.mp4'))})
      }
      retain('review.mp4')
    }
    log.edges=log.frames.filter(frame=>Object.values(frame.landmarks).some(p=>p.front!==p.ray)).map(p=>p.f)
    log.ms=performance.now()-t
    log.elapsed=performance.now()-start
    rows.push(log)
  }
  check(data(file,80000).equals(input)&&(!audio||audio.equals(source(spec,dirname(resolve(file))))),'Input changed during preview')
  write('index.html',Buffer.from(board(rows)))
  const result=seal({schema:1,kind:'rush',renderer,env,planHash:plan.hash,setup,rows,outputs})
  save(at('rush.json'),result)
  return {index:resolve(out,'index.html'),hash:result.hash,setup,total:performance.now()-start,
    stages:rows.map(({stage,ms,elapsed,cached,rendered,reused})=>({stage,ms,elapsed,cached,rendered:rendered.length,reused}))}
}

const usage='rush.mjs build recipe.json cache new-folder [sketch|blockout|animatic|look|export] | audit delivery'
if(isMainThread&&process.argv[1]&&resolve(process.argv[1])===here){
  const [op,...args]=process.argv.slice(2)
  try{
    if(op==='build'&&[3,4].includes(args.length))console.log(print(await build(...args)))
    else if(op==='audit'&&args.length===1)console.log(print(auditRush(...args)))
    else if(op==='--help')console.log(usage)
    else throw Error(usage)
  }catch(e){console.error(e.message);process.exitCode=2}
}
