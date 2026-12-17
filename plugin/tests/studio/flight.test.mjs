import test from 'node:test'
import assert from 'node:assert/strict'
import {volumePlan,solidFrame} from '../../studio/volume.mjs'
import {place,journey} from '../../studio/flight.mjs'
import {sound} from '../../studio/sound.mjs'
import {verify} from '../../studio/spot.mjs'

const archive={schema:1,id:'report',revision:1,world:'archive',width:360,height:640,frames:263,span:[602,865],
  first:41,stops:[84,146],home:213,focus:.5,finish:{paint:'#185762',alloy:'#e3b071'},order:['line','page'],
  sheets:20,quotes:5,signs:{start:['REPORT','20 PAGES'],line:['QUOTE THE','EXACT LINE'],page:['ADD THE','PAGE NUMBER'],end:['CHECK','5 QUOTES']}}
const garden={schema:1,id:'seed',revision:1,world:'garden',width:640,height:360,frames:249,first:34,
  stops:[73,132],home:201,finish:{paint:'#296454',alloy:'#dd9648'},order:['water','sun'],signs:{
    start:['A SEEDLING','AT REST'],water:['ADD','WATER'],sun:['ADD','SUNLIGHT'],end:['IN','BLOOM']}}
test('one carrier and camera move from home through each station and back on both layouts',()=>{
  for(const j of [archive,garden]){
    const plan=volumePlan(j)
    verify(plan,'flight')
    assert.deepEqual(sound(plan).manifest.cues.map(c=>c.sample),[...j.stops,j.home].map(f=>f*1600))
    let prev
    for(let f=0;f<j.frames;f++){
      const p=journey(j,f)
      if(prev)assert.ok(Math.abs(prev.x-p.x)<.55)
      assert.deepEqual(p.state,j.order.filter((_,i)=>f>=j.stops[i]))
      prev=p
    }
    assert.equal(prev.x,0)
    assert.equal(prev.shift,j.span ? .22 : 0)
    assert.equal(journey(j,j.stops[0]).shift,0)
    const last=solidFrame(j,j.frames-1).evidence
    assert.ok(last.visible.carrier>0)
    if(j.world==='garden')assert.ok(last.visible.flower>0)
    for(let i=0;i<2;i++){
      const e=solidFrame(j,j.stops[i]).evidence
      const x=(i+1)*4
      assert.equal(e.landmarks['read-'+x].front,'station-'+x)
      assert.ok(e.landmarks['read-'+x].depth>e.landmarks.carrier.depth)
      if(j.order[i]==='sun')continue
      const a=e.landmarks['tool-'+x].world,b=e.landmarks['seat-'+x].world
      assert.ok(Math.hypot(...a.map((n,k)=>n-b[k]))<1e-8)
    }
  }
})
test('a middle reversal changes actual actions and preserves the opening and return',()=>{
  for(const j of [archive,garden]){
    const other={...j,order:j.order.slice().reverse()}
    for(const f of [0,j.first-1,j.home+18])assert.equal(solidFrame(j,f).evidence.raw,solidFrame(other,f).evidence.raw)
    for(const t of j.stops)assert.notEqual(solidFrame(j,t).evidence.raw,solidFrame(other,t).evidence.raw)
  }
})
test('change visible counts in the project and screen together or stop before rendering',()=>{
  for(const patch of [{sheets:7},{quotes:4},{stops:[83,110]},{order:['page','page']},{span:[0,10]},
    {world:'other'},{width:719},{focus:1.1},{home:148},{first:200},{unknown:1}]){
    assert.throws(()=>volumePlan({...archive,...patch}))
  }
  const j={...archive,sheets:7,signs:{...archive.signs,start:['REPORT','7 PAGES']}}
  volumePlan(j)
  assert.ok(place(j,0).mesh.faces.length<place(archive,0).mesh.faces.length)
})
