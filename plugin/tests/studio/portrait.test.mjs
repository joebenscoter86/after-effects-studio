import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync,copyFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {spawnSync} from 'node:child_process'
import {format} from '../../studio/portrait.mjs'

const stream={width:1080,height:1920,nb_frames:'301',avg_frame_rate:'30000/1001',r_frame_rate:'30000/1001'}
test('preserve the full source canvas, fractional rate and frame count for a head region',()=>{
  assert.deepEqual(format(stream,'122,300,749,612'),{
    w:1080,h:1920,frames:301,rate:'30000/1001',filters:['crop=749:612:122:300','pad=1080:1920:122:300:black']})
  assert.deepEqual(format(stream).filters,[])
})
test('reject invalid coverage and transforms before running the matte helper',()=>{
  for (const input of ['1,2,3','10,2,1080,1','0,1910,12,11','0,0,0,3','1,1,2,2;scale=4:4','-1,0,32,32'])
    assert.throws(()=>format(stream,input),/region/)
  for (const patch of [{width:23},{height:0},{nb_frames:'N/A'},{sample_aspect_ratio:'2:1'},
    {side_data_list:[{rotation:-90}]},{avg_frame_rate:'30/1'},{r_frame_rate:'30/0',avg_frame_rate:'30/0'}])
    assert.throws(()=>format({...stream,...patch}),/upright/)
})
function folder(t) {
  const cwd=mkdtempSync(join(tmpdir(),'portrait test '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  copyFileSync(new URL('../../scripts/studio.mjs',import.meta.url),join(cwd,'studio.mjs'))
  return cwd
}
test('a standalone bundle refuses to overwrite even when a dependency or source is missing',t=>{
  const cwd=folder(t)
  writeFileSync(join(cwd,'existing.mov'),'artist')
  const cmd=['studio.mjs','portrait','missing.mov','--out']
  assert.equal(spawnSync(process.execPath,[...cmd,'existing.mov'],{cwd}).status,3)
  assert.equal(readFileSync(join(cwd,'existing.mov'),'utf8'),'artist')
  assert.equal(spawnSync(process.execPath,[...cmd,'wrong.mp4'],{cwd}).status,2)
  assert.equal(readdirSync(cwd).length,2)
})
test('optional Mac round trip keeps all four frames with no detected person',t=>{
  if(process.platform!=='darwin'||process.env.STUDIO_TEST_VISION!=='1')return t.skip('Opt in on a Mac with Swift and FFmpeg')
  const cwd=folder(t)
  function run(command,args) {
    const result=spawnSync(command,args,{cwd,encoding:'utf8',timeout:120000})
    assert.equal(result.status,0,result.stderr)
    return result.stdout
  }
  run('ffmpeg',['-v','error','-f','lavfi','-i','color=blue:s=192x320:r=30','-frames:v','4','tiny clip.mov'])
  run(process.execPath,['studio.mjs','portrait','tiny clip.mov','--out','key.mov','--region','10,20,90,120'])
  assert.equal(run('ffprobe',['-v','error','-show_entries','stream=nb_frames','-of','csv=p=0','key.mov']).trim(),'4')
  assert.deepEqual(readdirSync(cwd).sort(),['key.mov','studio.mjs','tiny clip.mov'])
})
