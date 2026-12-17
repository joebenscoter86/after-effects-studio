import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync,symlinkSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {critique,recheck,lesson} from '../../studio/lesson.mjs'

const spec=()=>({
  schema:1,id:'beacon',revision:1,format:{width:16,height:16,rate:[24,1],frames:96},
  account:'The lamp stays on.',kind:'interpretation',observation:'The status still looks live after shutdown.',
  evidence:'Seen at 47 and 48',change:'Dim the lamp on contact.',span:[40,55],
  preserve:'Keep the clock and the original edit.',principle:'A status light should respond to the switch.',
  question:'What changed?',criterion:'Listeners should be able to tell when the power was cut.',
  controls:[39,55],tests:[{id:'lamp',frames:[47,48],rect:[0,0,.5,1],metric:'color-share',low:[175,0,0],high:[255,125,125],max:.1}]
})
const enabled=spawnSync('ffmpeg',['-version']).status===0
function setup(t){
  const root=mkdtempSync(join(tmpdir(),'single correction '))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const frame=(dir,n)=>join(root,dir,'f-'+n+'.png')
  function paint(on){
    const data=Buffer.alloc(16*16*3)
    for(let y=0;y<16;y++)for(let x=0;x<16;x++)data[(y*16+x)*3]=on||x>=8?255:0
    const r=spawnSync('ffmpeg',['-v','error','-f','rawvideo','-pix_fmt','rgb24','-video_size','16x16','-i','-','-frames:v','1',
      '-c:v','png','-f','image2pipe','-'],{input:data})
    assert.equal(r.status,0,String(r.stderr))
    return r.stdout
  }
  const on=paint(true),off=paint(false)
  for(const dir of ['old','new']){
    mkdirSync(join(root,dir))
    for(const n of [39,47,48,55])writeFileSync(frame(dir,n),dir==='new'&&n!==39&&n!==55?off:on)
  }
  return {root,frame,on,off,old:join(root,'old'),changed:join(root,'new')}
}

test('a preference and an accurate reading are independent. Ties and dissent survive the comparison', {skip:!enabled},async t=>{
  const f=setup(t)
  const trial=await critique(spec(),f.old)
  const result=await recheck(trial,f.changed)
  const viewer={id:'one',source:'agent',method:'silent, still frames',pick:'original',reason:'easier to track',
    original:{account:'It still seemed on.',reading:'misread'},
    candidate:{account:'It switched off.',reading:'understood'}}
  const vote={schema:1,resultHash:result.hash,viewers:[viewer]}
  assert.equal(lesson(trial,result,vote).next,'keep-original')
  viewer.pick='candidate'
  assert.equal(lesson(trial,result,vote).next,'creator-review')
  const second={...viewer,id:'two',pick:'tie',candidate:{account:'No idea',reading:'uncertain'}}
  vote.viewers.push(second)
  const report=lesson(trial,result,vote)
  assert.deepEqual(report.unresolved,['two'])
  assert.deepEqual(report.dissent,['two'])
  assert.equal(report.next,'keep-original')
  assert.equal(report.approval,null)
  assert.throws(()=>lesson(trial,result,{...vote,resultHash:'wrong'}),/different/)
  assert.throws(()=>lesson(trial,{...result,id:'wrong'},vote),/Changed/)
  const original=await recheck(trial,f.old)
  assert.throws(()=>lesson(trial,original,{...vote,resultHash:original.hash}),/failed/)
  vote.viewers.push(second)
  assert.throws(()=>lesson(trial,result,vote),/distinct/)
})

test('a measurement improves in the selected region. Approval remains external', {skip:!enabled},async t=>{
  const f=setup(t)
  const p=spec()
  p.tests.push({id:'luma',rect:[0,0,.5,1],frames:[48],metric:'mean-luma',max:.08})
  const trial=await critique(p,f.old)
  assert.ok(trial.baseline.measurements.every(m=>!m.within))
  const result=await recheck(trial,f.changed)
  assert.deepEqual(result.changedTests,[47,48])
  assert.deepEqual(result.violations,[])
  assert.equal(result.next,'blind-comparison')
  assert.equal(result.approval,null)
  assert.equal((await recheck(trial,f.old)).next,'reconsider')
  writeFileSync(f.frame('new',39),f.off)
  const bad=await recheck(trial,f.changed)
  assert.deepEqual(bad.changedControls,[39])
  assert.equal(bad.next,'protect-original')
  trial.proposal.tests[0].max=.9
  await assert.rejects(recheck(trial,f.changed),/Changed trial/)
})

test('no forced improvement if baseline meets the measurement. Missing, linked and wrong-sized frames block', {skip:!enabled},async t=>{
  const f=setup(t),p=spec()
  await assert.rejects(critique(p,f.changed),/already meets/)
  p.format.width=32
  await assert.rejects(critique(p,f.old),/size/)
  p.format.width=16
  rmSync(f.frame('old',48))
  await assert.rejects(critique(p,f.old),/Missing/)
  symlinkSync(f.frame('new',48),f.frame('old',48))
  await assert.rejects(critique(p,f.old),/linked/)
})

test('reject ambiguous span, absent evidence, controls inside the edit and tests outside it before decoding',async()=>{
  for(const edit of [
    p=>p.controls.pop(), p=>p.controls.push(46),p=>p.span.reverse(),p=>p.tests[0].frames.push(80),
    p=>p.kind='success',p=>p.tests[0].rect[2]=3,p=>p.tests[0].high[2]=999,p=>p.tests[0].metric='code',
    p=>p.tests[0].max=1,p=>p.evidence=' ',p=>p.account='',p=>p.tests.push(p.tests[0])
  ]){
    const p=spec()
    edit(p)
    await assert.rejects(critique(p,'unused'),e=>e instanceof TypeError&&!e.exitCode)
  }
})

test('both shipped CLIs preserve a failed recheck and refuse to overwrite its evidence', {skip:!enabled},t=>{
  const f=setup(t)
  writeFileSync(join(f.root,'case.json'),JSON.stringify(spec()))
  for(const root of ['plugin','claude/comp-room']){
    const cli=fileURLToPath(new URL('../../../'+root+'/scripts/studio.mjs',import.meta.url))
    const prefix=root.split('/')[0]
    const run=(status,...args)=>{
      const r=spawnSync(process.execPath,[cli,...args],{cwd:f.root,encoding:'utf8'})
      assert.equal(r.status,status,r.stderr)
    }
    const trial=prefix+'-trial.json', report=prefix+'-report.json'
    run(0,'critique','case.json','--frames','old','--out',trial)
    run(3,'recheck',trial,'--frames','old','--out',report)
    run(3,'recheck',trial,'--frames','new','--out',report)
    assert.equal(JSON.parse(readFileSync(join(f.root,report))).next,'reconsider')
    run(0,'recheck',trial,'--frames','new','--out',prefix+'-fixed.json')
  }
})
