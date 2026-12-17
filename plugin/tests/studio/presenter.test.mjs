import test from 'node:test'
import assert from 'node:assert/strict'
import {stageSpec,edgeStudy,stageLayout} from '../../studio/presenter.mjs'
const take={file:'rush.mov',sha256:'a'.repeat(64)},base={schema:1,id:'take',revision:1,take,span:[0,60]}
const cue={id:'claim',text:'WORD',font:'HelveticaNeue-Bold',tracking:-20,color:'#FFEFDA',depth:'behind',
  width:.75,height:.18,x:.49,bottom:.034,span:[2,42],forward:{at:26,color:'#FF7711'}}
const rig={top:.4,protect:[[.43,.51,.76,.85]]}
const job={...base,cues:[cue],rig}
const art={width:1350,height:500}
function frames(paint){
  const pixels=Buffer.alloc(180*320*60)
  for(let f=0;f<60;f++)for(let y=128;y<320;y++)pixels.fill(255,180*(320*f+y)+65,180*(320*f+y)+115)
  paint?.(pixels)
  return edgeStudy(pixels,180,320,60)
}
test('camera measures a stable crown and keeps a supplied rig optional',()=>{
  const study=frames()
  assert.equal(study.top,.4)
  assert.deepEqual(study.issues,[])
  assert.equal(stageSpec(job).mode,'auto')
  const l=stageLayout(job,study,[art],720,1280)
  assert(!l.framed&&l.edge>.4&&l.cues[0].y>512)
  assert.throws(()=>stageSpec({...job,rig:{mode:'provided',mask:{...take,take:'c'.repeat(64)}}}),/another take/)
  assert.throws(()=>stageSpec({...job,rig:{mode:'auto',mask:take}}),/provided/)
  assert.throws(()=>stageSpec({...job,take:{...take,sha256:'old'}}),/fingerprinted/)
})
test('a one-frame jump or a diffuse edge reframes the whole passage, not a single frame',()=>{
  const jump=frames(p=>p.fill(0,180*320*16,180*320*17))
  assert(jump.issues.some(([n,k])=>n===16&&k==='silhouette'))
  const line={...cue,id:'line',span:[5,32],depth:'front',forward:undefined,bottom:.21,height:.06}
  const l=stageLayout({...job,cues:[cue,line]},jump,[art,art],720,1280)
  assert(l.framed&&l.edge<.4&&l.cues[0].y<l.edge*1280&&l.cues[0].area[1]>l.cues[1].area[3])
  const soft=frames(p=>{for(let y=128;y<165;y++)p.fill(130,180*y+45,180*y+65)})
  assert(soft.issues.some(([n,k])=>n===0&&k==='weak edge'))
  assert.throws(()=>edgeStudy(Buffer.alloc(2),180,320,60),/Short/)
})
test('a bottom mic, gesture key, separate reading band and every line have independent limits',()=>{
  const study=frames()
  const layout=cues=>stageLayout({...job,cues},study,cues.map(()=>art),720,1280)
  assert.throws(()=>layout([{...cue,bottom:.2}]),/hardware/)
  assert.throws(()=>layout([{...cue,width:.15,text:'Longer',height:.021}]),/Rebreak/)
  assert.throws(()=>layout([cue,{...cue,id:'another'}]),/Overlapping/)
  assert.throws(()=>layout([{...cue,text:'bad\nbreak'}]),/line/)
  assert.throws(()=>layout([{...cue,forward:{at:39,color:'#112233'}}]),/foreground/)
  assert.throws(()=>layout([{...cue,depth:'gesture'}]),/placement/)
  const gesture={...cue,depth:'gesture',forward:undefined,x:.24,bottom:.70,width:.25}
  const set={...job,cues:[gesture],rig:{...rig,gesture:{box:[.11,.54,.4,.77],dark:40,light:100}}}
  assert.equal(stageLayout(set,study,[art],720,1280).cues[0].id,'claim')
  const screen={source:take,span:[5,38],start:0,box:[.1,.2,.88,.33],ink:.3,minPixelHeight:14,evidence:'Actual word seek'}
  assert.throws(()=>stageLayout({...job,screen},study,[art],720,1280),/insert/)
  assert.throws(()=>stageSpec({...job,screen:{...screen,evidence:''}}),/evidence/)
})
