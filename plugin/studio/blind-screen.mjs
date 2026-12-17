import {lstatSync,readFileSync,openSync,readSync,closeSync,writeFileSync,mkdirSync,
  copyFileSync,constants,chmodSync,unlinkSync,rmdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {join,resolve} from 'node:path'
import {sha,verify} from './spot.mjs'

const need=(x,m)=>{if(!x)throw Error(m)}
function inspect(file,format){
  const call=(cmd,args)=>execFileSync(cmd,args,{timeout:60000,maxBuffer:8000000,stdio:['ignore','pipe','pipe']})
  const input=['-protocol_whitelist','file','-f','mov','-i',file]
  const streams=JSON.parse(call('ffprobe',['-v','error',...input,'-show_entries',
    'stream=codec_type,codec_name,width,height,sample_aspect_ratio,r_frame_rate,avg_frame_rate,nb_frames,start_time,duration,channels,sample_rate:stream_side_data=rotation',
    '-of','json'])).streams
  const v=streams.find(s=>s.codec_type==='video'),a=streams.find(s=>s.codec_type==='audio')
  need(streams.length===2&&v?.codec_name==='h264'&&a?.codec_name==='aac'&&
    (format==='wide'?v.width>v.height:format==='vertical'&&v.height>v.width)&&v.nb_frames>0&&
    +v.duration>0&&+v.duration<=30&&v.avg_frame_rate===v.r_frame_rate&&
    !v.side_data_list?.some(s=>s.rotation)&&+v.start_time===0&&+a.start_time===0&&Math.abs(v.duration-a.duration)<.025,
    'Use matching constant-rate H.264/AAC cuts up to 30 seconds with aligned streams')
  const audio=call('ffmpeg',['-nostdin','-xerror','-v','error',...input,'-map','0:a','-f','hash','-hash','sha256','-'])
  return JSON.stringify([streams,audio.toString()])
}

function digest(file){
  const fd=openSync(file,'r'),block=Buffer.allocUnsafe(1024*1024),hash=createHash('sha256')
  try{
    let n
    while((n=readSync(fd,block,0,block.length,null)))hash.update(block.subarray(0,n))
    return hash.digest('hex')
  }finally{closeSync(fd)}
}

// Check the bytes that will actually play. Never re-encode a judged film.
function prepare(plan,folder,copy){
  verify(plan,'private-prediction')
  const dir=resolve(folder)
  need(lstatSync(dir).isDirectory(),'Use a real screening directory')
  need(plan.pairs.length>=1&&plan.pairs.length<=24,'Use one to twenty-four pairs')
  let size=0
  return plan.pairs.map((p,index)=>{
    need(/^[a-z][a-z0-9-]{0,59}$/.test(p.id),'Invalid pair name')
    let contract
    const clips=['a','b'].map((k,i)=>{
      const file=join(dir,p.id+'-'+k+'.mp4'),stat=lstatSync(file)
      size+=stat.size
      need(stat.isFile()&&stat.size>0,'Use regular movie files')
      if(copy)need(stat.size<=500e6&&size<=2400e6,'Keep each film under 500 MB and the set under 2.4 GB')
      else need(size<=64e6,'Keep this screening under 64 MB or use theatre')
      const name='film-'+String(index+1).padStart(2,'0')+'-'+k+'.mp4'
      const movie=copy?copy(file,name):file,bytes=copy?null:readFileSync(file)
      need((bytes?sha(bytes):digest(movie))===p.clips[i],'The screening differs from the registered prediction')
      const probe=inspect(movie,p.format)
      need(!contract||contract===probe,'Match picture clocks, framing and decoded sound')
      contract=probe
      return bytes?'data:video/mp4;base64,'+bytes.toString('base64'):name
    })
    need(p.craft?.review&&(!p.craft.until||Date.parse(p.craft.until)>Date.now()),
      'Review craft against current references before making a new screening')
    return {clips}
  })
}

export function screen(plan,folder){
  return ballotPage(plan.hash,prepare(plan,folder))
}

export function theatre(plan,folder,out){
  const root=resolve(out),created=[]
  mkdirSync(root,{mode:0o700})
  try{
    const pairs=prepare(plan,folder,(file,name)=>{
      const dest=join(root,name)
      copyFileSync(file,dest,constants.COPYFILE_EXCL)
      created.push(dest)
      chmodSync(dest,0o600)
      return dest
    })
    writeFileSync(join(root,'index.html'),ballotPage(plan.hash,pairs,true),{flag:'wx',mode:0o600})
  }catch(error){
    for(const dest of created)unlinkSync(dest)
    rmdirSync(root)
    throw error
  }
}

export function ballotPage(hash,pairs,local=false){
  const data=JSON.stringify({trial:hash,pairs:pairs.map(({clips})=>clips)}).replaceAll('<','\\u003c')
  const template=readFileSync(new URL('../assets/blind-player.html',import.meta.url),'utf8')
  const page=local?template.replace('media-src data:',"media-src file: 'self'"):template
  return page.replace('/*SCREENING_DATA*/null',()=>data)
}
