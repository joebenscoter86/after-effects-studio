import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {spawnSync} from 'node:child_process'
import {sha,verify} from '../../studio/spot.mjs'
import {totals,prepareTally,measureTally,tally} from '../../studio/tally.mjs'

const rule={id:'serial',group:'tray',value:'weight',op:'gte',threshold:700}
const csv='serial,weight,tray\np,700,left\nq,699,left\nr,612,right\ns,750,right\n'
const count=(data=csv,r=rule)=>totals(r,Buffer.from(data))
const table=count()
const width=160,height=90
const anchors=['p','q','r','s'].map((id,i)=>({id,x:20+i*40,y:44,radius:9}))
const p={schema:1,width,height,frames:30,rate:[30,1],span:[8,24],source:table.source,rule,
  zones:[{group:'right',box:[80,0,80,height]},{group:'left',box:[0,0,80,height]}],anchors,
  detector:{difference:53,minArea:45,maxArea:288,minInk:24,maxBlank:3,ink:[[200,100,0],[255,200,85]]}}
const areas=prepareTally(p,table)
const empty=Buffer.alloc(width*height*3,18)
function draw(mode){
  const image=Buffer.from(empty)
  function box(x,y,w,h,color){
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)image.set(color,(j*width+i)*3)
  }
  const selected=mode==='swap'?'qs':mode==='group'?'pq':mode==='faint'?'s':mode==='extra'?'pqs':'ps'
  const off=[135,181,204],on=[237,134,34]
  for(const {id,x,y} of anchors){
    if(id==='r'&&mode==='missing')continue
    box(x-6+(mode==='shift'&&id==='p'?11:0),y-6,12,12,selected.includes(id)?on:off)
  }
  if(mode==='ghost')box(70,14,9,10,off)
  if(mode==='touch')box(20,43,40,2,off)
  if(mode==='faint')box(18,42,3,4,on)
  if(mode==='replace'){box(94,38,12,12,[18,18,18]);box(113,38,12,12,off)}
  if(mode==='edge'){box(94,38,12,12,[18,18,18]);box(94,0,12,12,off)}
  return image
}
test('totals uses exact integers and unique IDs with named columns',()=>{
  assert.equal(table.total,4)
  assert.equal(table.selected,2)
  assert.deepEqual(table.groups.map(g=>g.selected),[1,1])
  assert.equal(count(csv.replaceAll('\n','\r\n'),{...rule,op:'gt'}).selected,1)
  assert.equal(count(csv,{...rule,op:'lt'}).selected,2)
  assert.equal(count(csv,{...rule,op:'lte'}).selected,3)
  verify(table,'totals')
  for(const input of ['700.0','', ' 700','9007199254740993','700e0','"700"'])
    assert.throws(()=>count(csv.replace('700',input)))
  for(const input of [csv.replace('q,','p,'),csv.replace('tray','serial'),csv.replace('p,','p,a,'),csv.repeat(70)])
    assert.throws(()=>count(input))
  for(const bad of [{group:'serial'},{value:'missing'},{op:'constructor'},{threshold:NaN}])
    assert.throws(()=>count(csv,{...rule,...bad}))
})

test('blind segmentation counts extras and misses before matching identities',()=>{
  const see=mode=>measureTally(p,table,areas,8,draw(mode),empty)
  assert.deepEqual(see('ok').reasons,[])
  assert.equal(see('missing').total,3)
  assert.equal(see('ghost').total,5)
  assert.equal(see('extra').selected,3)
  assert.deepEqual(see('swap').reasons,['identity'])
  for(const [mode,why]of [['group','group'],['touch','oversize'],['replace','registration'],['shift','registration'],['edge','edge'],['faint','uncertain']])
    assert.ok(see(mode).reasons.includes(why),mode)
  assert.throws(()=>prepareTally({...p,anchors:anchors.slice(1)},table),/anchor/)
  assert.throws(()=>prepareTally({...p,zones:[p.zones[0],{group:'left',box:[30,0,80,90]}]},table),/Overlapping/)
  assert.throws(()=>prepareTally({...p,source:'stale'},table),/changed/)
  assert.throws(()=>prepareTally({...p,detector:{...p.detector,maxBlank:24}},table),/calibration/)
})

test('full hold reads one-frame swaps, rejects a changed input and runs the CLI without overwriting',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'count check '))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  function video(name,bad=false){
    const path=join(dir,name+'.mov'),images=[],plate=name==='clean'
    const input=['-f','rawvideo','-pixel_format','rgb24','-s',width+'x'+height,'-r','30','-i','pipe:0']
    for(let i=0;i<(plate?16:30);i++)images.push(plate?empty:draw(bad&&i===23?'swap':'ok'))
    if(!plate)input.push('-f','lavfi','-i','anullsrc=sample_rate=48000:channel_layout=stereo:d=1','-c:a','pcm_s16le')
    const cmd=spawnSync('ffmpeg',['-v','error','-n',...input,'-c:v','png','-threads:v','2','-pix_fmt','rgb24',path],{input:Buffer.concat(images)})
    assert.equal(cmd.status,0,cmd.stderr.toString())
    return path
  }
  const hash=f=>sha(readFileSync(f))
  const data=join(dir,'records.csv'),newFile=join(dir,'new.json'),spec=join(dir,'plan.json')
  writeFileSync(data,csv)
  const film=video('film'),bad=video('bad',true),back=video('clean')
  const plan={...p,export:hash(film),backing:hash(back)}
  const report=await tally(plan,data,film,back)
  verify(report,'tally')
  assert.equal(report.checked,16)
  assert.equal(report.state,'matched')
  await assert.rejects(tally(plan,data,bad,back),/changed/)
  writeFileSync(spec,JSON.stringify({...plan,export:hash(bad)}))
  const run=()=>spawnSync(process.execPath,['plugin/studio/desk.mjs','tally',spec,data,bad,back,newFile],{cwd:new URL('../../..',import.meta.url)})
  const first=run()
  assert.equal(first.status,2,first.stderr.toString())
  assert.deepEqual(JSON.parse(readFileSync(newFile)).issues,[{at:23,reasons:['identity']}])
  const before=hash(newFile)
  assert.equal(run().status,1)
  assert.equal(hash(newFile),before)
  writeFileSync(data,csv.replace('699','700'))
  await assert.rejects(tally(plan,data,film,back),/Source changed/)
})
