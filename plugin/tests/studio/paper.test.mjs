import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {spawnSync} from 'node:child_process'
import {sha,verify} from '../../studio/spot.mjs'
import {paper,measurePaper} from '../../studio/paper.mjs'

const width=160,height=96
const p={schema:1,width,height,rate:[30,1],frames:30,span:[8,23],contact:[13,23],hold:[16,23]}

function frame(at,mode){
  const n=width*height,back=Buffer.alloc(n*3,200),image=Buffer.from(back),plates=Buffer.alloc(n*3)
  const x=58+at*2,y=at<13?14:29
  function box(l,t,w,h,fn){
    for(let j=t;j<t+h;j++)for(let k=l;k<l+w;k++)fn((j*width+k)*3)
  }
  const dy=at<13?14:5,drift=mode==='lag'?-13:0
  const lift=mode==='floating'?30:dy
  box(x+5,y+lift,26,26,i=>{plates[i+1]=92})
  if(mode!=='flat')box(x+5+drift,y+lift,26,26,i=>image.fill(122,i,i+3))
  box(x,y,26,26,i=>{
    plates[i]=255
    if(mode==='missing')image.fill(200,i,i+3)
    else if(mode!=='cast-only')image.fill(39,i,i+3)
  })
  if(at>=16&&mode!=='no-title')box(13,20,30,12,i=>{
    plates[i+2]=255;back.fill(58,i,i+3);image.fill(58,i,i+3)
  })
  if(mode==='erased')box(13,20,30,12,i=>image.fill(200,i,i+3))
  if(mode==='covered')plates[((y+11)*width+x+6)*3+2]=255
  if(mode==='moved')box(0,0,33,12,i=>image.fill(14,i,i+3))
  return {image,back,plates}
}

test('paper separates contact, expected air, a slipped cast, missing art, one covered pixel and unrelated movement',()=>{
  const get=(at,mode)=>{
    const {image,back,plates}=frame(at,mode)
    return measurePaper(p,at,image,back,plates)
  }
  for(let f=8;f<23;f++)assert.deepEqual(get(f).reasons,[])
  for(const [mode,reason] of [['lag','shadow'],['flat','shadow'],['floating','contact'],['missing','foreground'],['cast-only','foreground'],
    ['covered','occlusion'],['no-title','lettering'],['moved','background'],['erased','lettering']]){
    const row=get(18,mode)
    assert.ok(row.reasons.includes(reason),JSON.stringify(row))
  }
  assert.equal(get(18,'covered').covered,1)
  assert.deepEqual(get(9,'floating').reasons,[])
  assert.throws(()=>measurePaper(p,10,Buffer.alloc(4),Buffer.alloc(12),Buffer.alloc(12)),/size/)
})

test('paper reads aligned lossless plates against a delivered movie and catches a one-frame slip',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'paper lab '))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const write=(name,channel,delivery=false,damage=false,rate=30)=>{
    const out=join(dir,name+'.mov'),frames=[]
    for(let i=delivery?0:8;i<(delivery?30:23);i++)
      frames.push(frame(i,damage&&i===18?'lag':'ok')[channel])
    const input=['-f','rawvideo','-pixel_format','rgb24','-video_size',width+'x'+height,'-framerate',String(rate),'-i','pipe:0']
    if(delivery)input.push('-f','lavfi','-i','anullsrc=sample_rate=48000:channel_layout=stereo:d=1','-c:a','pcm_s16le')
    const run=spawnSync('ffmpeg',['-v','error','-n',...input,'-c:v','png','-threads:v','2','-pix_fmt','rgb24',out],{input:Buffer.concat(frames)})
    assert.equal(run.status,0,run.stderr?.toString())
    return out
  }
  const masks=write('mask','plates'),back=write('clean','back'),film=write('film','image',true)
  const hash=f=>sha(readFileSync(f))
  const plan={...p,export:hash(film),backing:hash(back),masks:hash(masks)}
  const result=await paper(plan,film,back,masks)
  assert.equal(result.checked,15)
  assert.equal(result.state,'matched')
  assert.equal(result.rows[0].at,8)
  assert.equal(result.rows.at(-1).at,22)
  verify(result,'paper')
  const shifted=write('slip','image',true,true)
  await assert.rejects(paper(plan,shifted,back,masks),/changed/i)
  const failed=await paper({...plan,export:hash(shifted)},shifted,back,masks)
  assert.equal(failed.state,'review')
  assert.deepEqual(failed.issues.map(r=>r.at),[18])
  const early=write('wrong','plates',false,false,25)
  await assert.rejects(paper({...plan,masks:hash(early)},film,back,early),/clock/)
  await assert.rejects(paper({...plan,hold:[4,19]},film,back,masks),/span/)
  await assert.rejects(paper({...plan,contact:[12,12]},film,back,masks),/span/)
  writeFileSync(masks,'broken')
  await assert.rejects(paper(plan,film,back,masks),/changed/i)
})
