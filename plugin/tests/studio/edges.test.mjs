import test from 'node:test'
import assert from 'node:assert/strict'
import {edgeHolds} from '../../studio/cadence.mjs'

function luma(track,mode='bottom'){
  const data=Buffer.alloc(108*192*track.length,120)
  for(const [f,n] of track.entries())for(let y=0;y<192;y++)for(let x=0;x<108;x++){
    const d={top:y,bottom:191-y,right:107-x,left:x}[mode]
    if(d<n)data[(f*192+y)*108+x]=12+(x+y+f)%3
  }
  return data
}

test('find temporary dark edges on each side, including a tapered departure',()=>{
  for(const edge of ['top','bottom','left','right']){
    const [hold]=edgeHolds(luma([0,10,32,41,33,9,0],edge))
    assert.deepEqual(hold,{edge,span:[2,5],peak:3,fraction:['top','bottom'].includes(edge)?.214:.38})
  }
  assert.equal(edgeHolds(luma([0,48,48,0,48,48,0])).length,2)
})
test('persistent letterbox, isolated flash, full fade, dark texture and small inset are not this signal',()=>{
  for(const track of [[48,48,48,48],[0,48,0],[0,192,192,0],[0,9,9,0],[0,33,38,44],[44,38,33,0]])
    assert.deepEqual(edgeHolds(luma(track)),[])
  const texture=luma([0,48,48,0])
  for(let i=0;i<texture.length;i+=7)texture[i]=25
  assert.deepEqual(edgeHolds(texture),[])
  assert.throws(()=>edgeHolds(Buffer.alloc(100)),/complete/)
})
