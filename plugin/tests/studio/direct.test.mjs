import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {readFileSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {direct} from '../../studio/direct.mjs'
import {host} from './mock-ae.mjs'

const reel=()=>JSON.parse(readFileSync(new URL('../../../product/studio-week/second-clap.json',import.meta.url)))
const cut=direct(reel())
test('a fresh user can compile the short example from the installed direction guide',()=>{
  const guide=readFileSync(new URL('../../library/language/studio-direction.md',import.meta.url),'utf8')
  const example=JSON.parse(guide.split('```json')[1].split('```')[0])
  const plan=direct(example)
  assert.deepEqual(plan.bridges.map(b=>[b.start,b.cut,b.end]),[[63,72,84]])
  assert.deepEqual(plan.sources.map(s=>s.id),
    ['studio','art-strike','studio-matte','split','art-trace','bridge-trace','mix'])
})
const pure={
  schema:1,intent:'A seed makes a shadow and the shadow tells the time.',
  format:{width:1920,height:1080,rate:[24000,1001],frames:156},
  cues:[{id:'noon',frame:18},{id:'dusk',frame:92}],
  beats:[
    {id:'pod',mode:'picture',cue:'noon',lead:18,hold:28,subject:'seed',action:'A seed rolls into sunlight.'},
    {id:'clock',mode:'picture',cue:'dusk',lead:20,hold:32,subject:'shadow',action:'Its shadow sweeps past the hour.',
      join:{via:'seed',pre:8,post:16,move:'One seed tips up onto its rim and casts the first shadow.'}}
  ]
}

test('two different briefs travel through both package entries with a deterministic plan', t=>{
  const dir=mkdtempSync(join(tmpdir(),'new reel '))
  t.after(()=>rmSync(dir,{force:true,recursive:true}))
  for (const [key,input] of Object.entries({echo:reel(),seed:pure})) {
    writeFileSync(join(dir,key+'.json'),JSON.stringify(input))
    for (const root of ['plugin','claude/comp-room']) {
      const script=fileURLToPath(new URL('../../../'+root+'/scripts/studio.mjs',import.meta.url))
      const output=key+'-'+root.split('/')[0]+'.json'
      const run=()=>spawnSync(process.execPath,[script,'direct',key+'.json','--out',output],{cwd:dir,encoding:'utf8'})
      const r=run()
      assert.equal(r.status,0,r.stderr)
      assert.equal(run().status,3)
      assert.deepEqual(JSON.parse(readFileSync(join(dir,output))),direct(input))
    }
  }
  assert.deepEqual(direct(pure).layers.map(l=>l.source),['art-pod','art-clock','bridge-clock'])
})

test('retime moves both ends of the crossing and keeps the returning split on the master clock',()=>{
  const other=reel()
  other.cues[3].frame+=12
  const changed=direct(other)
  assert.deepEqual(changed.bridges.map(b=>[b.start,b.cut,b.end]),[[63,72,84],[133,144,160],[252,264,278]])
  const split=changed.layers.filter(l=>l.source==='split')
  assert.deepEqual(split.map(l=>[l.start,l.offset,l.end]),[[72,72,144],[264,264,348]])
  assert.deepEqual(changed.shots[4],cut.shots[4])
  assert.equal(changed.shots[4].returnTo,'wall')
  for (const b of changed.bridges)
    for (const f of [b.start,b.cut-1,b.cut,b.end-1]) assert.ok(changed.inspect.includes(f))
  assert.notEqual(changed.hash,cut.hash)
  assert.equal(changed.layers[3].mate,2)
  assert.equal(changed.layers.at(-1).source,'mix')
})

test('reject missing continuity, unreadable holds, unmotivated cuts and unsupported directions',()=>{
  for (const [edit,message] of [
    [r=>{r.maxCuts=2},/cut limit/],
    [r=>{r.beats[0].lead=11},/frame zero/],
    [r=>{r.beats[0].hold=100},/read hold/],
    [r=>{r.beats[1].join.pre=30},/bridge/],
    [r=>{r.beats[1].join.post=22},/bridge/],
    [r=>{r.beats[1].join.via='different'},/outgoing/],
    [r=>{delete r.beats[2].join},/join/],
    [r=>{r.beats[2].behind=true},/speaker/],
    [r=>{r.beats[4].join.cut=' '},/cut reason/],
    [r=>{delete r.beats[4].change},/return to/],
    [r=>{r.beats[3].mode='custom'},/mode/],
    [r=>{r.beats[2].code='hello'},/unsupported field/],
    [r=>{r.cues[1].frame=12},/order/],
    [r=>{r.beats[1].cue='absent'},/known cue/],
    [r=>{r.beats[2].id='strike'},/unique/],
  ]) {
    const r=reel()
    edit(r)
    assert.throws(()=>direct(r),message)
  }
})

// Use the real ES3 adapter. The simulated host checks wiring only.
function prepare(g=cut){
  const {api,project:p,load}=host()
  p.renderQueue={numItems:0}
  const items={},add=p.items.addComp
  p.itemByID=id=>Array.from({length:p.numItems},(_,i)=>p.item(i+1)).find(i=>i.id===id)
  for(const {id,minFrames} of g.sources){
    const {width,height,rate}=g.format
    const c=add(id,width,height,1,minFrames*rate[1]/rate[0],rate[0]/rate[1])
    Object.assign(c,{pixelAspect:1,hasVideo:true,hasAudio:true})
    items[id]=c.id
  }
  p.items.addComp=(...args)=>{
    const c=add(...args)
    c.pixelAspect=1
    c.layers.add=source=>{
      const l=c.layers.addShape()
      return Object.assign(l,{source,stretch:100,hasAudio:true,setTrackMatte(matte,type){
        assert.equal(type,'luma')
        this.trackMatteType=type
        this.trackMatteLayer=matte
      }})
    }
    return c
  }
  const options={project:p.file.fsName,title:'Test',items,hash:g.hash}
  load(JSON.stringify(g))
  const apply=(data=g)=>{load(JSON.stringify(data)); return api.assemble('owned/graph.json',options)}
  return {p,options,apply,inspect:()=>api.inspectReel('owned/graph.json',options)}
}

test('native helper makes one editable master with absolute beds, luma, single mix and each bridge once',()=>{
  const {p,apply,inspect}=prepare()
  assert.throws(inspect,/No matching master/)
  const receipt=apply(), c=p.itemByID(receipt.compId)
  assert.equal(receipt.markers,cut.markers.length)
  for (const [i,l] of cut.layers.entries()) {
    const item=receipt.layers[i]
    assert.deepEqual([item.role,item.start,item.end,item.offset],[l.source,l.start,l.end,l.offset])
    assert.equal(item.mate,l.mate===null?null:receipt.layers[l.mate].id)
    assert.equal(c.layer(c.numLayers-i).audioEnabled,l.source==='mix')
  }
  assert.throws(()=>apply(),/already exists/)
  p.dirty=true
  assert.deepEqual(inspect(),receipt)
  c.layer(2).startTime+=1/30
  assert.throws(inspect,/timing/)
  c.layer(2).startTime-=1/30
  c.layer(c.numLayers-3).trackMatteLayer=null
  assert.throws(inspect,/matte/)
  assert.equal(p.numItems,cut.sources.length+1)
  assert.equal(prepare(direct(pure)).apply().layers.length,3)
})

test('wrong owner, edited plan, missing media, mixed rates or short matte fail before creating a master',()=>{
  for(const [edit,reason] of [
    [({options})=>{options.project='other'},/project/],
    [({p})=>{p.renderQueue.numItems=1},/queue/],
    [({p})=>{p.dirty=true},/clean/],
    [({options})=>{delete options.items.mix},/distinct/],
    [({p})=>{p.item(1).frameDuration=1/25},/rate/],
    [({p})=>{p.item(1).footageMissing=true},/Missing/],
    [({p,options})=>{p.itemByID(options.items['studio-matte']).duration-=1/30},/short/],
  ]) {
    const h=prepare()
    edit(h)
    assert.throws(()=>h.apply(),reason)
    assert.equal(h.p.numItems,cut.sources.length)
  }
  assert.throws(()=>prepare().apply({...cut,intent:'changed'}),/Altered graph/)
})
