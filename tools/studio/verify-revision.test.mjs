import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {compareMasters} from './verify-revision.mjs'

const options={skip:['ffmpeg','ffprobe'].some(exe=>spawnSync(exe,['-version']).status!==0)}
const base={frames:12,picture:[[0,5],[6,12]],sound:[[0,6],[7,12]],original:'0'.repeat(64)}
function setup(t){
  const dir=mkdtempSync(join(tmpdir(),'revision check '))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const a=join(dir,'one.mov'),b=join(dir,'two.mov')
  // One bright frame, then a single sample in the right channel at the first
  // instant of frame 6. A mono or left-channel-only check must not pass.
  for(const file of [a,b]){
    const source=file===a?'anullsrc=r=48000:cl=stereo':'aevalsrc=0|if(eq(n\\,9600)\\,0.75\\,0):s=48000'
    execFileSync('ffmpeg',['-v','error','-nostdin','-f','lavfi','-i','color=c=black:size=64x96:r=30',
      '-f','lavfi','-i',source,'-t','0.4','-vf',file===a?'null':"drawbox=w=9:h=10:c=white:t=fill:enable='eq(n,5)'",
      '-c:v','png','-pix_fmt','rgb24','-c:a','pcm_s24le',file])
  }
  return {a,b,plan:{...base,original:createHash('sha256').update(readFileSync(a)).digest('hex')}}
}
test('honor half-open limits, compare both channels and catch missing edits',options,async t=>{
  const {a,b,plan}=setup(t)
  const change={picture:[[5,6]],sound:[[6,7]]}
  const expected=await compareMasters(a,b,{...plan,change})
  assert.equal(expected.pass,true)
  assert.deepEqual(expected.picture.changed,change.picture)
  assert.deepEqual(expected.sound.changed,change.sound)
  assert.equal(expected.samplesPerChannel,19200)
  const absent=await compareMasters(a,a,{...plan,change})
  assert(!absent.pass)
  assert.deepEqual(absent.sound.missingChanges,change.sound)
  assert.deepEqual(absent.picture.missingChanges,change.picture)
  const out=await compareMasters(a,b,{...plan,picture:[[5,12]],sound:[[0,7]]})
  assert(!out.pass)
  assert.deepEqual(out.picture.lockFailures,change.picture)
  assert.deepEqual(out.sound.lockFailures,change.sound)
  await assert.rejects(compareMasters(b,a,plan),/Original master changed/)
  await assert.rejects(compareMasters(a,b,{...plan,frames:13}),/duration/)
})
test('bad locks or conflicting rules fail before decoding',async()=>{
  for(const sound of [[],[[1,1]],[[3,6],[5,8]],[[0,13]],[[0.5,1]],[[1]]]){
    await assert.rejects(compareMasters('a','b',{...base,sound}),assert.AssertionError)
  }
  await assert.rejects(compareMasters('a','b',{...base,change:{picture:[[4,6]]}}),/overlaps/)
  await assert.rejects(compareMasters('a','b',{...base,change:{audio:[[1,2]]}}),/Unknown/)
  await assert.rejects(compareMasters('a','b',{...base,locks:[]}),/Unknown/)
})
