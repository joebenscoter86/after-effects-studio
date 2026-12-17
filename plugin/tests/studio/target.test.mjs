import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {execFileSync,spawnSync} from 'node:child_process'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {tmpdir} from 'node:os'
import {measureTarget,screenMap} from '../../studio/target.mjs'
import {sha,verify} from '../../studio/spot.mjs'

const width=192,height=96,screen=[[0,0],[192,0],[192,96],[0,96]]
const spec={schema:1,id:'demo',width,height,frames:12,rate:[30,1],before:'a'.repeat(64),after:'b'.repeat(64),
  export:'c'.repeat(64),viewport:[width,height],control:[24,16,144,64],tip:[145,39],basis:'Local synthetic pointer',
  click:{trusted:true,at:6,point:[145,39]},samples:Array.from({length:12},(_,at)=>({at,screen}))}
const picture=(changed,pointer=false)=>{
  const p=Buffer.alloc(width*height*4)
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const i=4*(x+width*y)
    const mark=pointer&&x>=145&&x<154&&y>=39&&y<48
    const ink=x>39&&x<124&&y>25&&y<70&&(changed?x%19>8:y%15>7)
    const fill=x>=24&&x<168&&y>=16&&y<80
    p.fill(mark||ink?18:fill?221:66,i,i+3)
    p[i+3]=255
  }
  return p
}
const pre=picture(false),post=picture(true),hit=picture(true,true)
function run(plan={},first=6,ptr=true){
  const {frame,finish}=measureTarget({...spec,...plan},pre,post)
  for(let i=0;i<12;i++)frame(i<first?pre:i===6&&ptr?hit:post)
  return finish()
}
test('the perspective map round trips off-center controls even with the viewport partly outside the film',()=>{
  const quad=[[-8,5],[92,4],[80,55],[10,62]]
  const p=screenMap(quad,spec.viewport)
  for(const [i,corner] of screen.entries())assert(Math.hypot(...p(corner).map((x,k)=>x-quad[i][k]))<1e-6)
  const center=p([96,48])
  assert(Math.abs(center[1]-(5+4+55+62)/4)>1)
  for(const q of [[.1,.1],[170,32],[191,95]])assert(Math.hypot(...p.inverse(p(q)).map((x,k)=>x-q[k]))<1e-6)
  for(const q of [quad.slice(1),quad.toReversed(),[quad[0],quad[2],quad[1],quad[3]],screen.map(()=>[0,0])])
    assert.throws(()=>screenMap(q,spec.viewport),/convex/)
})
test('derives a visible response from decoded frames, not just the claimed time',()=>{
  const ok=run()
  verify(ok,'target-check')
  assert.equal(ok.state,'matched')
  assert.equal(ok.contact.errorPx,0)
  assert.ok(ok.contact.foregroundPixels>=6)
  assert.equal(ok.onset,6)
  for(const index of [1,9,12])assert(run({},index).issues.some(i=>i.problems.includes('timing')))
  const missing=run({},6,false)
  assert.deepEqual(missing.issues,[{at:6,problems:['no-visible-mark']}])
  const off=run({tip:[180,41]})
  assert.equal(off.contact.insideControl,false)
  assert(off.issues[0].problems.includes('pointer'))
  assert(run({tip:[128,40]}).issues[0].problems.includes('pointer'))
  assert(run({samples:spec.samples.map(r=>({...r,screen:screen.map(([x,y])=>[x-28,y])}))}).issues[0].problems.includes('cropped'))
})
test('refuses ambiguous observations, miss clicks, bad time windows, and unreadable states',()=>{
  for(const bad of [{click:{...spec.click,trusted:false}},{click:{...spec.click,point:[168,41]}},{viewport:[0,20]},
    {control:[1,1,2,2]}, {tip:[-1,23]}, {samples:spec.samples.slice(1,9)},{samples:spec.samples.filter(r=>r.at!==4)},
    {click:{...spec.click,at:11}},{after:spec.before},{samples:[...spec.samples,spec.samples[0]]}]){
    assert.throws(()=>run(bad))
  }
  assert.throws(()=>measureTarget(spec,pre,pre),/Indistinct/)
  assert.throws(()=>measureTarget(spec,pre,Buffer.alloc(pre.length)),/Indistinct/)
  assert.throws(()=>measureTarget(spec,pre,post).finish(),/Incomplete/)
})
test('bundled desk checks a film, rejects stale inputs and never overwrites the receipt',t=>{
  const root=mkdtempSync(join(tmpdir(),'real click '))
  t.after(()=>rmSync(root,{force:true,recursive:true}))
  const [a,b,m,p,o]=['pre.png','post.png','film.mp4','plan.json','out.json'].map(k=>join(root,k))
  const desk=fileURLToPath(new URL('../../scripts/desk.mjs',import.meta.url))
  function make(input,args){
    execFileSync('ffmpeg',['-nostdin','-v','error','-f','rawvideo','-video_size','192x96','-pix_fmt','rgba',
      '-framerate','30','-i','pipe:0',...args],{input})
  }
  for(const [data,path] of [[pre,a],[post,b]])make(data,['-frames:v','1','-update','1',path])
  make(Buffer.concat(spec.samples.map(({at})=>at<6?pre:at===6?hit:post)),['-f','lavfi','-i','anullsrc=r=48000:cl=stereo',
    '-t','0.4','-c:v','libx264','-pix_fmt','yuv420p','-crf','12','-c:a','aac',m])
  const plan={...spec,export:sha(readFileSync(m)),before:sha(readFileSync(a)),after:sha(readFileSync(b))}
  const invoke=(q=plan,output=o)=>{
    writeFileSync(p,JSON.stringify(q))
    return spawnSync(process.execPath,[desk,'target',p,m,a,b,output],{encoding:'utf8'})
  }
  const result=invoke()
  assert.equal(result.status,0,result.stdout+result.stderr)
  const ok=readFileSync(o)
  verify(JSON.parse(ok),'target-check')
  assert.notEqual(invoke().status,0)
  assert.deepEqual(readFileSync(o),ok)
  assert.equal(invoke({...plan,tip:[187,51]},o+'-miss').status,2)
  assert.equal(JSON.parse(readFileSync(o+'-miss')).state,'review')
  assert.match(invoke({...plan,export:spec.export}).stderr,/delivery/)
  assert.match(invoke({...plan,after:spec.after}).stderr,/screenshot/)
  assert.match(invoke({...plan,frames:14}).stderr,/timestamp/)
})
