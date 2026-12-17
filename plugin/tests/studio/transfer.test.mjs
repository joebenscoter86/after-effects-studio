import test from 'node:test'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,realpathSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pressData,transferPlan,revisionOf,revealFrame,checkPasses,transferCommand} from '../../studio/transfer.mjs'
import {sha,seal} from '../../studio/spot.mjs'
import {inventory} from '../../studio/routes.mjs'
import {construct} from '../../studio/mechanisms.mjs'

const job={schema:1,id:'press',revision:1,object:'press',width:360,height:480,frames:84,hit:54,
  orbit:[-32,-12],bounce:.076,title:'PROOF',finish:{paint:'#126269',alloy:'#edb75e'}}
const code=seal({schema:1,kind:'tools',node:'24',ffmpeg:'8',ffprobe:'8',missing:[]})
const pkg=version=>({version,location:'/Applications/Demo.app',verified:'files-only'})
const caps=seal({schema:1,kind:'capabilities',scope:'standard-installations',code,ae:pkg('27'),blender:pkg('5')})

test('a native plate never promises to turn a 3D mesh into a native shape',()=>{
  for(const target of ['ae','blender','blender-ae']){
    const r=transferPlan(job,target,caps).shots[0].route
    assert.equal(r.name,target)
    const part=id=>r.objects.find(p=>p.id===id)
    assert.equal(part('die').control,target==='ae'?'native-shape':'mesh')
    assert.equal(part('die').linkedInAe,target==='blender-ae')
    if(target!=='blender')assert.equal(part('caption').control,'native-text')
    assert.throws(()=>transferPlan(job,target,inventory(code)),/unavailable/)
  }
  assert.throws(()=>transferPlan({...job,orbit:[0,92]},'ae',caps),/front/)
  assert.throws(()=>transferPlan({...job,object:'compass'},'blender',caps),/press/)
})

test('the printable mark has independent topology and clearance follows the returning die',()=>{
  const {poses,parts}=pressData(job,true)
  assert.equal(Object.keys(parts).length,11)
  assert.equal(parts.imprint.keys,undefined)
  assert.equal(poses.findIndex(p=>p.gap===0),54)
  assert.equal(revealFrame(job,poses),69)
  const edit={...job,hit:59}
  assert.equal(revealFrame(edit,poses.map((_,f)=>construct(edit,f).pose)),74)
  for(const name of ['arm','spring','die','piston']){
    const p=parts[name]
    assert(p.tris.every(face=>face.slice(0,3).every(i=>i>=0&&i<p.xyz.length)))
    assert.deepEqual(p.keys.find(([f])=>f===54)[1],p.xyz)
    assert.notDeepEqual(p.keys[0][1],p.xyz)
  }
  assert.throws(()=>revealFrame(job,[]),/clear/)
})

test('relinking is limited to a forward edit of a matching transfer',()=>{
  const base={job,target:'ae'}
  const edit={...base,job:{...job,title:'FILED',revision:2}}
  assert.deepEqual(revisionOf(base,edit),{paint:false,alloy:false,title:true,hit:false})
  assert.throws(()=>revisionOf(edit,base),/Advance/)
  assert.throws(()=>revisionOf(base,{...edit,target:'blender-ae'}),/Advance/)
  assert.throws(()=>revisionOf(base,{...edit,job:{...edit.job,orbit:[0,1]}}),/Advance/)
  assert.throws(()=>transferCommand('bind-press',['x','bad.mov','sha','out']),/bind-press/)
})

test('reject mixed sequences, late impact and stale frames before a host can import',t=>{
  const root=mkdtempSync(join(realpathSync(tmpdir()),'press-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const info={job,outputs:{'action.json':'data','mix.wav':'mix'}}
  const p={job,action:'data',sound:'mix',blend:sha('source'),files:{},
    anchors:Array.from({length:84},(_,i)=>({bottom:i===54 ? .501:1,imprint:i>=54}))}
  const put=()=>writeFileSync(join(root,'plates','passes.json'),JSON.stringify(p))
  const header=Buffer.alloc(26)
  Buffer.from('89504e470d0a1a0a','hex').copy(header)
  header.writeUInt32BE(360,16);header.writeUInt32BE(480,20);header[24]=8;header[25]=6
  writeFileSync(join(root,'press.blend'),'source')
  for(const group of ['beauty','groups']){
    mkdirSync(join(root,'plates',group),{recursive:true})
    for(let i=0;i<84;i++){
      const name=group+'/'+String(i).padStart(4,'0')+'.png'
      writeFileSync(join(root,'plates',name),header)
      p.files[name]=sha(header)
    }
  }
  put()
  assert.equal(checkPasses(root,info).length,64)
  p.anchors[53].bottom=.501;put()
  assert.throws(()=>checkPasses(root,info),/timing/)
  p.anchors[53].bottom=1;put()
  writeFileSync(join(root,'plates/groups/0001.png'),'stale')
  assert.throws(()=>checkPasses(root,info),/Changed/)
  writeFileSync(join(root,'plates/beauty/9999.png'),'extra')
  assert.throws(()=>checkPasses(root,info),/mixed/)
})
