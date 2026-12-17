import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readPcm16,writePcm16} from '../../plugin/studio/wav.mjs'
const sha=x=>createHash('sha256').update(x).digest('hex')
const cli=fileURLToPath(new URL('screened-cut.mjs',import.meta.url))

test('the private editor selects the matching picture, exact samples and markers, refusing ties or stale media',t=>{
  const root=mkdtempSync(resolve(tmpdir(),'private edit '))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const file=k=>resolve(root,k)
  const put=(k,data)=>writeFileSync(file(k),JSON.stringify(data))
  const run=()=>spawnSync(process.execPath,[cli,'.','choices.json','selected'],{cwd:root,encoding:'utf8'})
  const key=['first','last'].map(id=>({id,a:'revision',b:'original'}))
  const ballot='ballot-id',layers=key.map(({id},i)=>({id,span:[i,i+1]}))
  put('key.json',{ballot,key})
  for(const v of ['original','revision']){
    const media=key.map(({id})=>{
      const path=file(v+'-'+id),content=v+' '+id
      writeFileSync(path,content)
      return {path,id,sha256:sha(content)}
    })
    const path=file(v+'.wav'),wav=writePcm16(new Int16Array(8000).fill(v==='revision'?2:1),48000,2)
    writeFileSync(path,wav)
    const body={format:{frames:2,rate:[24,1]},layers,media,markers:[0,1].map(f=>({f,label:v})),audio:{path,sha256:sha(wav)}}
    put(v+'.json',{...body,hash:sha(JSON.stringify(body))})
  }
  const votes=[{vote:'A'},{vote:'B'}]
  for(const choices of [{ballot:'wrong',votes},{ballot,votes:[votes[0],{vote:'Even'}]},
    {ballot,votes,polish:{first:{reason:'test',path:file('original-first'),sha256:'bad'}}}]){
    put('choices.json',choices)
    assert.notEqual(run().status,0)
    assert.ok(!existsSync(file('selected')))
  }
  put('choices.json',{ballot,votes})
  const r=run()
  assert.equal(r.status,0,r.stderr)
  const {hash,...selected}=JSON.parse(readFileSync(file('selected/screened.json')))
  assert.equal(hash,sha(JSON.stringify(selected)))
  assert.deepEqual(selected.media.map(m=>m.path),[file('revision-first'),file('original-last')])
  assert.deepEqual(selected.markers.map(m=>m.label),['revision','original'])
  const {pcm}=readPcm16(readFileSync(selected.audio.path),48000,4000)
  assert.equal(pcm.readInt16LE(7998),2)
  assert.equal(pcm.readInt16LE(8000),1)
  assert.notEqual(run().status,0)
})
