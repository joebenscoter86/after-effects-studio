// Private screening lab. Join a saved blind ballot to the pair only after
// answers are locked. A supervised replacement is identified in the report.
import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {readPcm16,writePcm16} from '../../plugin/studio/wav.mjs'
const [folder,choices,out]=process.argv.slice(2)
const read=file=>JSON.parse(readFileSync(file))
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const hash=object=>sha(JSON.stringify(object))
const save=(file,data)=>writeFileSync(join(out,file),JSON.stringify(data,null,2)+'\n',{flag:'wx'})
const {key,ballot}=read(join(folder,'key.json')),results=read(choices)
assert.equal(results.ballot,ballot)
assert.equal(results.votes.length,key.length)
const raw={},plans={}
for(const v of ['original','revision']){
  const {hash:sum,...plan}=read(join(folder,v+'.json'))
  assert.equal(hash(plan),sum)
  const wave=readFileSync(plan.audio.path)
  assert.equal(sha(wave),plan.audio.sha256)
  const pcm=readPcm16(wave,48000,plan.format.frames*2000)
  assert.equal(pcm.channels,2)
  raw[v]=pcm.pcm
  plans[v]=plan
}
const {format,layers}=plans.original
assert.deepEqual(plans.revision.format,format)
assert.deepEqual(plans.revision.layers,layers)
assert.deepEqual(format.rate,[24,1])
assert.equal(key.length,layers.length)
const edits=[],media=[],markers=[],tracks=[]
for(const [i,choice] of results.votes.entries()){
  const side=choice.vote.toLowerCase()
  assert.ok(side==='a'||side==='b','Resolve every tie privately before a final edit.')
  const {id}=key[i],version=key[i][side],plan=plans[version],source=plan.media[i]
  const [start,end]=layers[i].span
  assert.equal(source.id,id)
  assert.equal(sha(readFileSync(source.path)),source.sha256)
  const change=results.polish?.[id]
  const selected={...source}
  if(change){
    assert.ok(change.reason&&change.path&&change.sha256)
    selected.path=resolve(change.path)
    selected.bytes=lstatSync(selected.path).size
    selected.sha256=sha(readFileSync(selected.path))
    assert.equal(selected.sha256,change.sha256)
  }
  edits.push({id,side,version,source:source.sha256,used:selected.sha256,change:change?.reason??null})
  media.push(selected)
  markers.push(...plan.markers.filter(m=>m.f>=start&&m.f<end))
  tracks.push(raw[version].subarray(start*8000,end*8000))
}
const samples=Buffer.concat(tracks)
assert.equal(samples.length,format.frames*8000)
const wav=writePcm16(new Int16Array(samples.buffer,samples.byteOffset,samples.byteLength/2),48000,2)
const graph={...plans.original,root:'Screened cut '+hash(edits).slice(0,10),planHash:hash(edits),media,markers,
  audio:{path:resolve(out,'screened.wav'),bytes:wav.length,sha256:sha(wav)}}
mkdirSync(out,{mode:0o700})
writeFileSync(graph.audio.path,wav,{flag:'wx'})
save('screened.json',{...graph,hash:hash(graph)})
save('choices.json',{ballot,edits})
