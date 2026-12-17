import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

test('packaged review resolves clip paths from the manifest and binds a private request to the correct cut', t => {
  const cwd = mkdtempSync(join(tmpdir(),'Local board '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const file = name => join(cwd,name)
  const write = (name,value)=>writeFileSync(file(name),JSON.stringify(value))
  const read = name=>JSON.parse(readFileSync(file(name)))
  const run = (status,...args)=>{
    const script = fileURLToPath(new URL('../../scripts/studio.mjs',import.meta.url))
    const r = spawnSync(process.execPath,[script,...args],{cwd,encoding:'utf8'})
    assert.equal(r.status,status,r.stderr||r.stdout)
    return r.stderr
  }
  mkdirSync(file('sources'))
  copyFileSync(new URL('../../library/arsenal/stills/piece-flip.jpg',import.meta.url),file('sources/poster.jpg'))
  const item = {id:'passage',title:'Passage',frames:60,start:375,objects:['page/14'],still:'poster.jpg'}
  const manifest = {schema:1,id:'reel',revision:2,rate:[30,1],directions:[item]}
  const review = ['review','sources/input.json','--out','local']
  const pending = {...item,clip:'film.mp4',still:undefined}
  write('sources/input.json',{...manifest,directions:[pending]})
  assert.match(run(2,...review),/No picture available/)
  assert.equal(existsSync(file('local')),false)
  write('sources/input.json',{...manifest,directions:[{...pending,still:'poster.jpg'}]})
  run(0,...review)
  run(3,...review)
  const meta = read('local/review.json')
  assert.deepEqual(readFileSync(file('local/'+meta.entries[0].still)),readFileSync(file('sources/poster.jpg')))
  assert.ok(!readFileSync(file('local/index.html'),'utf8').includes(cwd))
  const note = {schema:1,kind:'frame-note',board:'reel',revision:2,hash:meta.hash,choice:'passage',
    frame:386,object:'page/14',rect:[0,.5,.8,.4],text:'Keep the page in view.'}
  const request = ['request','local/review.json','--note','download.json','--out']
  write('download.json',note)
  run(0,...request,'accepted.json')
  assert.deepEqual(read('accepted.json'),note)
  run(3,...request,'accepted.json')
  write('download.json',{...note,revision:1})
  assert.match(run(3,...request,'failed'),/Stale/)
  write('download.json',{...note,frame:11})
  run(2,...request,'failed')
  writeFileSync(file('download.json'),'{"personal":"PRIVATE",oops}')
  assert.doesNotMatch(run(2,...request,'failed'),/PRIVATE/)
  assert.equal(existsSync(file('failed')),false)
  write('sources/input.json',{...manifest,directions:[{...item,still:'../poster.jpg'}]})
  assert.match(run(2,'review','sources/input.json','--out','blocked'),/owned root/)
  assert.equal(existsSync(file('blocked')),false)
})
