import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync,existsSync,readdirSync,symlinkSync,renameSync} from 'node:fs'
import {intake,status,request,forget,youtube} from '../../../plugin/studio/reference.mjs'
import {run} from '../learn.mjs'

function fixture(t){
  const root=mkdtempSync(join(tmpdir(),'local-intake-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const vault=join(root,'library'),study=join(root,'external'),file=join(root,'plan.json')
  const spec={schema:1,source:'https://youtu.be/a1B2c3D4E5f?si=scrub',kind:'tutorial',mode:'audiovisual',language:'en',
    permission:{scope:'local-study',note:'Original test fixture.',until:new Date(Date.now()+86400000).toISOString()},
    rate:[30,1],span:[0,45],result:[5,40],crop:[0,0,128,72]}
  const save=(path,body)=>writeFileSync(path,JSON.stringify(body))
  const set=extra=>{const v={...spec,...extra};save(file,v);return v}
  set({})
  const media=(dir,sound=false)=>{
    const path=join(dir,'source.mp4')
    execFileSync('ffmpeg',['-v','error','-nostdin','-n','-f','lavfi','-i','testsrc2=size=128x72:rate=30:duration=2',
      ...(sound?['-f','lavfi','-i','sine=d=2:r=48000','-c:a','aac']:['-an']),'-threads','1','-c:v','libx264',path])
    return path
  }
  return {root,vault,study,file,spec,set,save,media}
}

test('normalize links, bind the time window and record no tracking query',t=>{
  const {root,spec}=fixture(t),first=request(spec,root)
  for(const source of ['https://www.youtube.com/watch?v=a1B2c3D4E5f&t=15','https://m.youtube.com/shorts/a1B2c3D4E5f']){
    assert.equal(request({...spec,source},root).key,first.key)
  }
  assert(!first.source.includes('scrub'))
  assert.notEqual(request({...spec,span:[1,45]},root).key,first.key)
  assert.notEqual(request({...spec,kind:'finished'},root).key,first.key)
  for(const url of ['http://youtu.be/a1B2c3D4E5f','https://user@youtu.be/a1B2c3D4E5f','https://youtube.com.invalid/watch?v=a1B2c3D4E5f',
    'https://www.youtube.com/watch?v=a1B2c3D4E5f&v=a1B2c3D4E5f','file:///missing'])assert.throws(()=>youtube(url))
  assert.throws(()=>request({...spec,span:[0,2000]},root),/Bound/)
  assert.throws(()=>request({...spec,permission:{}},root),/authority/)
})

test('an unbound link waits, permission and date precede any acquisition',async t=>{
  const {file,vault,study,spec,set}=fixture(t)
  const waiting=await intake(file,vault)
  assert.equal(waiting.state,'waiting-for-local-study')
  let n=0
  await assert.rejects(intake(file,vault,{study,collect:()=>n++}),/authority/)
  set({permission:{...spec.permission,scope:'authorized-download',until:'2000-01-01T00:00:00.000Z'}})
  await assert.rejects(intake(file,vault,{study,collect:()=>n++}),/expired/)
  assert.equal(n,0)
})

test('login stops the real gather path and ordinary retries never call it again',async t=>{
  const {file,vault,study,spec,set}=fixture(t)
  set({permission:{...spec.permission,scope:'authorized-download'}})
  let calls=0
  const deps={log(){},async fetchInfo(){calls++;throw Error('Login required. Sign in to watch.')}}
  const args=['intake',file,vault,'--study',study,'--gather']
  assert.equal(await run(args,deps),3)
  assert.equal(await run(args,deps),3)
  assert.equal(calls,1)
  set({source:'gone.mp4',kind:'finished'})
  assert.equal((await intake(file,vault)).state,'missing-media')
  assert.equal(readdirSync(vault).length,2)
})

test('cold interruption keeps the first attempt and a silent finished example resumes without words',async t=>{
  const {file,root,vault,set,media}=fixture(t)
  const path=media(root)
  set({source:path,kind:'finished'})
  const fail=await intake(file,vault,{analyze:async(a,b,c,out)=>{
    mkdirSync(out);writeFileSync(join(out,'lesson.mp4'),'unfinished')
    throw Error('simulated power loss')
  }})
  assert.equal(fail.state,'analysis-stopped')
  const done=await intake(file,vault)
  assert.equal(done.state,'ready')
  assert.equal(done.attempt,2)
  assert.equal(done.sound,false)
  assert.equal(done.transcript.confidence,'silent')
  assert(existsSync(join(vault,done.key,'pass-1','lesson.mp4')))
  assert.equal((await intake(file,vault)).packet,done.packet)
  renameSync(path,path+'.saved')
  assert.equal((await intake(file,vault)).state,'missing-media')
  writeFileSync(path,'not the same media')
  assert.equal((await intake(file,vault)).state,'source-changed')
  assert.equal((await status(vault,done.key)).packet,done.packet)
  writeFileSync(join(vault,done.directory,'result.mp4'),'damaged')
  await assert.rejects(status(vault,done.key),/Changed local evidence/)
})

test('media text is inert, low agreement stays disputed, one deletion preserves the original and other studies',async t=>{
  const {study,file,vault,root,set,save,media}=fixture(t)
  mkdirSync(study)
  const path=media(study,true),id='a1B2c3D4E5f'
  const command='touch '+join(root,'unwanted')
  save(join(study,'state.json'),{video:{id},steps:{timeline:{done:true}}})
  save(join(study,'timeline.json'),{video:{id,fps:30},chapters:[{sentences:[{words:[
    {t:.1,end:.5,text:command},{t:.7,end:.6,text:'wrong'}]}]}]})
  save(join(study,'transcript-check.json'),{agreement:.25})
  const a=await intake(file,vault,{study})
  assert.equal(a.state,'ready')
  assert.equal(a.transcript.confidence,'disputed')
  assert.equal(a.transcript.hold,true)
  assert(!JSON.stringify(a).includes(command))
  assert(readFileSync(join(vault,a.directory,'trace.json'),'utf8').includes(command))
  assert(!existsSync(join(root,'unwanted')))
  set({source:path,kind:'finished'})
  const b=await intake(file,vault)
  assert.equal(b.state,'ready')
  assert.throws(()=>forget(vault,a.key),/explicit/)
  assert.throws(()=>forget(vault,'../external','--confirm-remove'),/exact/)
  const odd=join(vault,a.directory,'artist-note')
  symlinkSync(path,odd)
  assert.throws(()=>forget(vault,a.key,'--confirm-remove'),/Unrecognized/)
  assert.equal((await status(vault,a.key)).packet,a.packet)
  rmSync(odd)
  assert.equal(forget(vault,a.key,'--confirm-remove').removed,a.key)
  assert(!existsSync(join(vault,a.key)))
  assert(existsSync(path))
  assert.equal((await status(vault,b.key)).packet,b.packet)
})
