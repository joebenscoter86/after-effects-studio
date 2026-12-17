import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,rmSync,readFileSync,writeFileSync,symlinkSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {reviewBoard,validateRequest} from '../../studio/board.mjs'

const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const libraryRoot = new URL('../../library/',import.meta.url)
const catalog = JSON.parse(readFileSync(new URL('arsenal/catalog.json',libraryRoot)))
const still = readFileSync(new URL('arsenal/stills/piece-flip.jpg',libraryRoot))
const entry = (id='one') => ({id,title:'Cut '+id,frames:30,start:100,clip:'cuts/lost.mp4',
  still:'cuts/frame.jpg',objects:['page','lanes/01'],chapters:[{title:'Turn',frame:12}]})
const manifest = (item=entry()) => ({schema:1,id:'test',revision:2,rate:[30,1],directions:[item]})
const data = files => JSON.parse(files['index.html'].match(/id="data">([^<]+)<\/script>/)[1])
function setup(t) {
  const root = mkdtempSync(join(tmpdir(),'review-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  mkdirSync(join(root,'cuts'))
  writeFileSync(join(root,'cuts/frame.jpg'),still)
  return root
}
function note(review) {
  return {schema:1,kind:'frame-note',board:'test',revision:2,hash:review.hash,choice:'one',frame:112,
    object:'lanes/01',rect:[.25,.12,.75,.5],text:'</textarea><script>bad()</script>'}
}

test('three directions, six variants and the shipped Shelf work offline without an index', async t=>{
  const root=setup(t)
  const attack='</script><img onerror="bad()">'
  const input={...manifest(),directions:[{...entry(),title:attack},entry('b'),entry('c')],
    variants:Array.from({length:6},(_,i)=>entry('v'+i))}
  const files=await reviewBoard(input,{root,libraryRoot,catalog})
  const html=files['index.html']
  const {review,shelf}=data(files)
  assert.deepEqual(JSON.parse(files['review.json']),review)
  assert.equal(review.entries.length,9)
  assert.equal(review.hash,data(await reviewBoard(input,{root})).review.hash)
  assert.equal(review.entries[0].title,attack)
  assert.equal(review.entries[0].clip,null)
  assert.deepEqual(files[review.entries[0].still],still)
  assert.equal(shelf.length,catalog.entries.length)
  assert.deepEqual(new Set(shelf.map(c=>c.level)),new Set(['style','world','recipe']))
  assert.equal(shelf.filter(c=>c.still).length,catalog.entries.filter(c=>c.still).length)
  assert.ok(shelf.every(c=>!c.clip))
  assert.ok(!html.includes(root) && !html.includes('lost.mp4') && !html.includes(attack))
  assert.match(html,/Missing proof/)
  const script=html.match(/<script>([\s\S]*)<\/script>/)[1]
  assert.ok(html.includes("script-src 'sha256-"+createHash('sha256').update(script).digest('base64')+"'"))
  assert.doesNotMatch(script,/innerHTML|\beval\(|new Function|fetch\(|XMLHttpRequest|https?:\/\//)
})

test('host accepts only a bound frame note or selection, never executable fields',async t=>{
  const root=setup(t)
  const {review}=data(await reviewBoard(manifest(),{root}))
  const n=note(review)
  assert.deepEqual(validateRequest(review,JSON.parse(JSON.stringify(n))),n)
  const {object,rect,text,...selection}={...n,kind:'selection'}
  assert.deepEqual(validateRequest(review,selection),selection)
  for(const patch of [{kind:'execute'},{object:'other'},{frame:99},{frame:130},{frame:100.5},
    {rect:[1,0,1,1]},{rect:[0,0,0,1]},{rect:[0,0,1,NaN]},{rect:[0,0,1]},{rect:null},
    {text:''},{text:'x'.repeat(2001)},{choice:'other'},{jsx:'doStuff()'},{kind:'selection'}])
    assert.throws(()=>validateRequest(review,{...n,...patch}),TypeError)
  for(const patch of [{board:'other'},{revision:1},{hash:'0'.repeat(64)}])
    assert.throws(()=>validateRequest(review,{...n,...patch}),{exitCode:3})
  const {review:changed}=data(await reviewBoard(manifest({...entry(),title:'Changed'}),{root}))
  assert.throws(()=>validateRequest(changed,n),/Stale/)
  const {review:missing}=data(await reviewBoard(manifest({...entry(),still:'absent.png'}),{root}))
  assert.throws(()=>validateRequest(missing,note(missing)),/Missing picture/)
})

test('reject traversal, symlinks, malformed media and unsupported schedules',async t=>{
  const root=setup(t)
  symlinkSync(join(root,'cuts'),join(root,'alias'),'dir')
  for(const still of ['../file.jpg','/file.jpg','https://site/x.jpg','alias/frame.jpg',
    'cuts/../frame.jpg','C:\\file.jpg','cuts/frame.svg','cuts/frame.jpg?x'])
    await assert.rejects(reviewBoard(manifest({...entry(),still}),{root}),/owned root/)
  writeFileSync(join(root,'file.mp4'),'\x00\x00\x00\x10ftypisommdat')
  writeFileSync(join(root,'bad.jpg'),'<html>')
  for(const patch of [{clip:'file.mp4'},{still:'bad.jpg'},{frames:0},{objects:['a','a']},
    {objects:['../file']},{chapters:[{frame:30,title:'Late'}]}])
    await assert.rejects(reviewBoard(manifest({...entry(),...patch}),{root}),TypeError)
  await assert.rejects(reviewBoard({...manifest(),variants:[entry()]},{root}),/unique/)
  await assert.rejects(reviewBoard({...manifest(),rate:[30,0]},{root}),/rational/)
})

test('proof needs accepted id, original pin and matching transcoded bytes, otherwise use checked still',async t=>{
  const root=setup(t)
  const video='piece-flip.mp4'
  const src=join(root,video)
  const result=spawnSync('ffmpeg',['-v','error','-f','lavfi','-i','color=blue:s=64x64:r=30:d=1','-c:v','libx264',src])
  if(result.error?.code==='ENOENT') return t.skip('Optional ffmpeg needed to generate the H.264 control.')
  assert.equal(result.status,0,result.stderr?.toString())
  const external=readFileSync(src)
  const offset=external.indexOf('url ')
  assert.ok(offset>0)
  external.writeUInt32BE(0,offset+4)
  writeFileSync(join(root,'external.mp4'),external)
  await assert.rejects(reviewBoard(manifest({...entry(),clip:'external.mp4'}),{root}),/Invalid/)
  const original='a'.repeat(64)
  const copySha256=hash(readFileSync(src))
  const recipe=catalog.entries.find(e=>e.id==='piece-flip')
  const options={root,libraryRoot,proofRoot:root,catalog:{entries:[recipe]},pins:{[recipe.id]:{sha256:original,copySha256}}}
  const board=()=>reviewBoard(manifest({...entry(),clip:video}),options)
  const index=(sha256,video)=>writeFileSync(join(root,'index.json'),JSON.stringify({recipes:{[recipe.id]:{sha256,video}}}))
  assert.ok(!data(await board()).shelf[0].clip)
  index(original,video)
  const files=await board()
  const {shelf,review}=data(files)
  assert.equal(shelf[0].clip,review.entries[0].clip)
  assert.deepEqual(files[shelf[0].clip],readFileSync(src))
  await assert.rejects(reviewBoard(manifest({...entry(),clip:video,frames:31}),options),/frame count/)
  index('0'.repeat(64),video)
  assert.ok(!data(await board()).shelf[0].clip)
  index(original,'../other.mp4')
  assert.ok(!data(await board()).shelf[0].clip)
  index(original,video)
  options.pins[recipe.id].copySha256='f'.repeat(64)
  const mismatched=data(await board()).shelf[0]
  assert.ok(mismatched.still && !mismatched.clip)
  options.catalog.entries=[{...recipe,still:{...recipe.still,sha256:original}}]
  assert.ok(!data(await board()).shelf[0].still)
})
