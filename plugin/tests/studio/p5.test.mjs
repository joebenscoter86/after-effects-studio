import test from 'node:test'
import assert from 'node:assert/strict'
import {findings} from '../../studio/review.mjs'
import {reviewBoard} from '../../studio/board.mjs'

const plan={schema:1,compId:9,format:{frames:1449,rate:[30,1],width:1080,height:1920}}
const page=(start,end,more={})=>({
  comp:{id:9,frameRate:30,size:[1080,1920]},range:{from:{frame:0},to:{frame:1448}},
  checked:{from:{frame:start},to:{frame:end-1},frames:end-start,captureFailures:0},
  step:1,next:end===1449?null:{startFrame:end},
  coverage:{framesAsked:end-start,framesMeasured:end-start,complete:true},
  captureQueue:{outstanding:0},flags:[],stretches:[],tint:{checked:true},...more
})
function input(){
  return {schema:1,chunks:[
    {ok:true,result:page(0,480)},page(480,960),page(960,1440),page(1440,1449,{
      structure:{checked:true,missingFonts:{count:0},missingFootage:{count:0},expressionErrors:{count:0},
        offFrame:{count:0,layersChecked:2},reading:{checked:true,items:[],findings:[]}},
      captions:{checked:true,samples:2,findings:[]}
    })]}
}

test('a complete control and real last cursor are distinct from empty, partial, failed and skipped checks',()=>{
  const good=findings(plan,input())
  assert.equal(good.pictureComplete,true)
  assert.equal(good.covered,1449)
  assert.deepEqual(good.cursors,[0,480,960,1440])
  assert.deepEqual(good.findings,[])
  assert.deepEqual(good.unknown,[])
  const missing=input()
  missing.chunks.pop()
  assert.equal(findings(plan,missing).nextStartFrame,1440)
  for (const apply of [
    x=>{x.chunks=[]},x=>{x.chunks.pop()},
    x=>{x.chunks[1].coverage.framesMeasured--},
    x=>{x.chunks[1].checked.captureFailures=1},
    x=>{x.chunks[1].captureQueue.outstanding=2},
    x=>{delete x.chunks[3].next},
    x=>{x.chunks[3].step=3}
  ]){
    const report=input()
    apply(report)
    const result=findings(plan,report)
    assert.equal(result.pictureComplete,false)
    assert.ok(result.unknown.length)
  }
})

test('reject stale, duplicate, misordered and incompatible scan pages',()=>{
  for(const apply of [
    x=>{x.chunks[1].comp.id=3},x=>{x.chunks.shift()},
    x=>{x.chunks[1].next.startFrame=480},x=>{x.chunks[1].comp.frameRate=24},
    x=>{x.chunks[1].next=null},x=>{delete x.chunks[1].next},x=>{x.chunks.push(x.chunks[3])},
    x=>{x.chunks[1].range.to.frame=1447}
  ]){
    const report=input()
    apply(report)
    assert.throws(()=>findings(plan,report))
  }
})

test('a tint, caption collision, small type and late hit retain their actual frames and clickable regions',async()=>{
  const checks=input()
  checks.chunks[1].stretches=[
    {kind:'tinted',from:{frame:504},to:{frame:511},reading:'shadow color'},
    {kind:'frozen',from:{frame:605},to:{frame:626},reading:'held'}]
  const last=checks.chunks[3]
  last.captions.findings=[{layer:'caption',over:'fact',at:{frame:722},box:{x:270,y:960,width:540,height:480}}]
  last.structure.reading.findings=[{at:{frame:889},reading:'small page'}]
  checks.hits=[{id:'click',frame:918,evidence:'rendered contact'}]
  const result=findings({...plan,holds:[{span:[604,627],reason:'hold for a read'}],
    hits:[{id:'click',frame:913,tolerance:1,rect:[0,0,.4,.4]}]},checks)
  assert.deepEqual(result.findings.map(f=>[f.kind,...f.span]),[
    ['tinted',504,512],['type-under-caption',722,723],['small-type',889,890],['missed-hit',913,919]])
  assert.equal(result.observed[0].status,'intentional-hold')
  assert.equal(result.findings[0].status,'warning')
  assert.equal(result.findings[3].status,'observed')
  const board={schema:1,id:'clip',revision:1,rate:[30,1],directions:[{
    id:'test',title:'Test',frames:1449,objects:['page'],chapters:result.chapters
  }]}
  const files=await reviewBoard(board,{root:process.cwd()})
  const chapter=JSON.parse(files['review.json']).entries[0].chapters[1]
  assert.deepEqual([chapter.frame,...chapter.rect],[722,.25,.5,.5,.25])
  board.directions[0].chapters[1].rect=[1,1,1,1]
  await assert.rejects(reviewBoard(board,{root:process.cwd()}),/region/)
})

test('f1351 is outside a read clipped at f1343. Masks, instance identity and a missing rest remain unknown',()=>{
  const checks=input(), reading=checks.chunks[3].structure.reading
  const read={layer:'page',rest:'notes',via:'A',span:[1314,1388],visible:[1120,1343]}
  const review=()=>findings({...plan,reads:[read]},checks).reads[0]
  const item={layer:'page',rest:'notes',via:'A',at:{frame:1351},lineHeightPx:23}
  reading.items=[item]
  assert.equal(review().target,1328)
  assert.equal(review().measured,false)
  item.at.frame=1328
  assert.equal(review().measured,true)
  read.via='B'
  assert.equal(review().measured,false)
  read.via='A'
  read.masked=true
  assert.equal(review().measured,false)
  read.maskVerified=true
  assert.equal(review().measured,true)
  read.visible=[1080,1314]
  assert.equal(review().visible,null)
  assert.equal(review().target,null)
  assert.equal(review().measured,false)
})

test('off-frame findings keep the affected interval and clamp the box to the actual frame',()=>{
  const checks=input()
  const section=checks.chunks.at(-1).structure.offFrame
  section.count=1
  section.findings=[{from:{frame:100},to:{frame:103},box:{x0:-120,y0:480,x1:270,y1:960},reading:'over left edge'}]
  const report=findings(plan,checks)
  assert.deepEqual(report.findings[0].span,[100,104])
  assert.deepEqual(report.chapters[0].rect,[0,.25,.25,.25])
})

test('completed picture measurements disclose truncated or absent independent evidence',()=>{
  const report=input()
  const end=report.chunks.at(-1)
  end.structure.expressionErrors.truncated=true
  end.captions={checked:false,reason:'not requested'}
  end.structure.reading={checked:false,reason:'no rest markers'}
  report.chunks[1].flagsOmitted=3
  const result=findings(plan,report)
  assert.ok(result.pictureComplete)
  assert.deepEqual(result.unknown.map(m=>m.scope),['picture','expressionErrors','reading','captions'])
})
