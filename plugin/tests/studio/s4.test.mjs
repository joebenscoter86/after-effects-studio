import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {feed,stack,stop,stamp,scatter} from '../../studio/actions.mjs'
import {plan} from '../../studio/plan.mjs'
import {compile} from '../../studio/compile.mjs'
import {landmarks} from '../../studio/timeline.mjs'
import {sound} from '../../studio/sound.mjs'
import {cues} from '../../studio/cues.mjs'
import {host} from './mock-ae.mjs'

const fixture=JSON.parse(readFileSync(new URL('../../../product/studio-week/four-queues.json',import.meta.url)))
function sample(count,material,operatorCount=1) {
  const scene=structuredClone(fixture)
  scene.objects[1].count=count
  scene.motion={material,seed:128,operatorCount}
  return plan(scene)
}
const paper=sample(4,'paper'), metal=sample(7,'metal')
const id='lanes/01/page/02'
const byId=(plan,f,id)=>plan.frames[f].pages.find(page=>page.id===id)
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b)

test('a second object uses the same leading-edge stop and stacked contacts at different sizes',()=>{
  for (const [id,material,half] of [['letter','paper',[6,8]],['counterweight','metal',[13,6]]]) {
    const spec={id,seed:18,material,half,from:[10,5],start:0,hit:37,stopY:100}
    const sample=stop(spec)
    for (let f=0;f<=70;f++) {
      const {at,angle,contact,gap}=sample(f)
      const theta=angle*Math.PI/180
      const leading=at[1]+Math.abs(Math.sin(theta))*half[0]+Math.cos(theta)*half[1]
      assert.ok(leading<=100+1e-8)
      assert.equal(contact,f===37)
      if (f<37) assert.ok(gap>0)
      if (contact) near(leading,100)
    }
    const stacked=stack({...spec,row:2,pitch:15})
    near(stacked(37).at[1]+half[1],70)
    assert.deepEqual(sample(60),sample(65))
    assert.deepEqual(sample(14),feed({...spec,surface:100})(14))
    assert.deepEqual(sample(39),stop(spec)(39))
    assert.notDeepEqual(sample(39),stop({...spec,seed:97})(39))
  }
})

test('identical visual geometry responds to mass, with deterministic finite secondary motion',()=>{
  const heavy=sample(4,'metal')
  assert.deepEqual(paper, sample(4,'paper'))
  assert.deepEqual(heavy.lanes,paper.lanes)
  assert.ok(byId(paper,100,id).at[1]-byId(heavy,100,id).at[1]>.07)
  const flutter=p=>Math.max(...p.frames.slice(40,155).map(frame=>Math.abs(byId(p,frame.f,id).angle)))
  assert.ok(flutter(paper)>flutter(heavy)*10)
  near(byId(heavy,174,id).angle,0)
  assert.notEqual(byId(paper,174,id).angle,0)
  assert.deepEqual(heavy.frames.slice(420),paper.frames.slice(420))
  const stroke=stamp({id:'die',seed:12,material:'metal',start:12,hit:20,end:33,throwDistance:60})
  for (let f=0;f<=50;f++) assert.ok(stroke(f).gap>=0)
  assert.equal(stroke(20).gap,0)
  const fleck=scatter({id:'brass',seed:11,material:'metal',hit:20,from:[0,20],side:1,radius:[10,8]})
  assert.equal(fleck(19),null)
  assert.ok(fleck(21).at[1]<20)
  assert.equal(fleck(52),null)
})

test('four and seven distinct lanes hold behind their stops without penetration, one approved sheet passes',()=>{
  for (const plan of [paper,metal]) {
    const {height,width}=plan.scene.format
    const short=Math.min(width,height)
    const scale=Math.min(1,5/plan.lanes.length)
    const front=plan.lanes.map(l=>l.id+'/page/02')
    const hold=front.map(id=>byId(plan,330,id))
    for (let i=1;i<hold.length;i++) assert.ok(hold[i].at[0]-hold[i-1].at[0]>.12*scale)
    for (const {id,event,f} of plan.contacts) {
      const lane=plan.lanes.find(l=>id.startsWith(l.id+'/'))
      const surface=lane.socket[1]+.07*short/height*scale
      for (const frame of plan.frames.slice(0,420)) {
        const page=frame.pages.find(p=>p.id===id)
        if (!page) continue
        const angle=page.angle*Math.PI/180
        const bottom=page.at[1]+(.06*Math.abs(Math.sin(angle))+.078*Math.cos(angle))*page.scale*short/height
        assert.ok(bottom<=surface+1e-8)
        if (event==='block' && frame.f===f) near(bottom,surface)
      }
    }
    assert.equal(plan.frames[330].pages.filter(p=>p.stamped).length,1)
    assert.equal(plan.frames[167].flecks.length,0)
    assert.equal(plan.frames[168].flecks.length,6)
    assert.equal(plan.frames[168].stamp.press,1)
    assert.equal(plan.frames[205].flecks.length,0)
  }
})

test('audio follows exact geometric contacts with no anticipation even at a rational frame rate',()=>{
  for (const initial of [paper,metal]) {
    const s=structuredClone(initial.scene)
    s.format.rate=[30000,1001]
    const p=plan(s)
    const result=sound(p)
    const pile=result.manifest.cues.find(c=>c.id==='pile')
    assert.deepEqual(pile.contacts.map(c=>c.frame),[...new Set(p.contacts.filter(c=>c.event==='pile').map(c=>c.f))])
    for (const c of pile.contacts) assert.equal(c.sample,Math.round(c.frame*48000*1001/30000))
    assert.equal(pile.material,s.motion.material)
    const wood=result.files['wood.wav']
    assert.ok(wood.subarray(44,44+p.frames[168].sample*2).every(n=>n===0))
    assert.ok(result.manifest.master.peak<1)
    assert.throws(()=>cues(p,{impact:{offsetFrames:-1}}),/precede/)
  }
})

test('operator count, loose parts and the original ending agree across native and preview paths',()=>{
  const p=sample(7,'paper',3), graph=compile(p)
  assert.equal(p.frames[330].operators.length,3)
  assert.equal(graph.layers.filter(l=>l.art==='clerk').length,3)
  assert.equal(graph.layers.filter(l=>l.art==='fleck').length,6)
  assert.deepEqual(graph.layers.at(-1),compile(paper).layers.at(-1))
  assert.deepEqual(p.frames.slice(420),metal.frames.slice(420))
  const {api,project}=host()
  const receipt=api.apply(graph,{project:project.file.fsName,root:graph.root,hash:graph.hash})
  assert.equal(receipt.ok,true)
  for (const point of receipt.landmarks) {
    const target=landmarks(p,point.f).points.find(o=>o.id===point.id)
    assert.ok(Math.hypot(point.xy[0]-target.at[0]*1080,point.xy[1]-target.at[1]*1920)<.01)
  }
  for (const motion of [{operatorCount:0},{operatorCount:8},{material:'unknown'},{seed:1.2}])
    assert.throws(()=>plan({...fixture,motion}),TypeError)
})
