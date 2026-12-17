// Recompute the private presenter evaluation on a local test root.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
const root=resolve(process.argv[2]),at=p=>resolve(root,p)
const digest=p=>createHash('sha256').update(readFileSync(at(p))).digest('hex')
const get=s=>JSON.parse(readFileSync(at(s)))
const ff=(p,argv)=>execFileSync('ffmpeg',['-v','error','-xerror','-protocol_whitelist','file','-f','mov','-i',at(p),...argv,'pipe:1'],{maxBuffer:42000000})
const source=get('auto5/delivery.json').job.take
assert.equal(digest(source.file),source.sha256)
const zones=(file,region)=>ff(file,['-an','-vf',(file===source.file?'trim=start_frame=22:end_frame=191,setpts=PTS-STARTPTS,':'')+
  'crop='+region+',format=gray','-f','rawvideo'])
const stats={}
for(const area of ['160:399:365:878','204:142:246:642']){
  const a=zones(source.file,area)
  assert.equal(a.length%169,0)
  stats[area]={}
  for(const key of ['auto5','long5','weak5']){
    const b=zones(key+'/master.mov',area)
    assert.equal(b.length,a.length)
    const n=a.length/169
    let max=0
    for(let f=0;f<169;f++){
      let mae=0
      for(let i=f*n;i<(f+1)*n;i++)mae+=Math.abs(a[i]-b[i])
      max=Math.max(max,mae/n)
    }
    stats[area][key]=max
    assert(max<5,'Check luma change in '+area)
  }
}
const base=get('auto5/delivery.json')
assert.equal(base.decision,'vision')
assert.equal(get('weak5/delivery.json').decision,'framed')
assert.deepEqual(get('weak5/edges.json').study.issues.filter(r=>r[1]==='silhouette').map(r=>r[0]),[43,44])
assert.equal(digest('rig5/master.mov'),digest('auto5/master.mov'))
const sound=ff(source.file,['-vn','-af','atrim=start_sample=35200:end_sample=305600','-f','s16le'])
for(const key of ['auto5','long5','weak5','rig5']){
  const file=key+'/master.mov',receipt=get(key+'/delivery.json')
  assert.equal(receipt.outputs['master.mov'],digest(file))
  assert(ff(file,['-vn','-f','s16le']).equals(sound))
  assert.equal(receipt.frames.length,169)
  for(const [i,row] of receipt.frames.entries()){
    assert.equal(i+22,row.f)
    assert(row.visible.every(c=>c.hidden<.48))
  }
}
const proof=base.frames.filter(f=>f.visible.some(r=>r.id==='proof')).map(f=>f.visible.find(r=>r.id==='proof'))
assert(proof.some(r=>r.hidden>.02)&&proof.some(r=>r.front>.01))
assert.equal(proof[173-156].hidden+proof[173-156].front,0)
const clicks=get('tests/clicks.json')
assert.deepEqual(clicks.map(c=>c.word.span[0]),[101,126,149,161])
assert(clicks.every(c=>parseInt(c.at,10)===c.word.f&&c.source.endsWith(' '+c.word.span[0]+'f')))
const hand=base.frames.flatMap(f=>f.visible.filter(c=>c.id==='finger')).map(c=>c.hidden)
assert(Math.max(...hand)>.20)
console.log(JSON.stringify({stats,frames:base.frames.length,handPeak:Math.max(...hand),liftClear:173,voiceSamples:sound.length/2,
  pixelsAt390:base.screen.estimatedPixels},null,2))
