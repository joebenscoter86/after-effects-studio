import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {proxyRecorder} from '../../studio/proxy.mjs'

for (const manual of [true,false]) {
  test(manual ? 'capture follows each painted frame' : 'a browser without requestFrame uses the original rate',async()=>{
    const events=[]
    const canvas={
      getContext:()=>({drawImage:()=>events.push('draw')}),
      captureStream:fps=>{
        events.push(fps)
        const track={stop:()=>events.push('stop')}
        if (manual) track.requestFrame=()=>events.push('request')
        return {getTracks:()=>[track],getVideoTracks:()=>[track]}
      }
    }
    class MediaRecorder {
      static isTypeSupported() {return true}
      start() {this.state='recording'}
      stop() {this.ondataavailable({data:new Blob(['film'])});this.onstop()}
    }
    const create=vm.runInNewContext('('+proxyRecorder.toString()+')',{
      window:{MediaRecorder}, MediaRecorder, Blob, document:{createElement:()=>canvas}
    })
    const start=create({width:1080,height:1920,captureStream:true},null,[30000,1001])
    const recording=await start()
    recording.copy()
    const file=await recording.finish()
    assert.equal(file.extension,'mp4')
    assert.deepEqual(events,manual ? [0,'draw','request','draw','request','stop']
      : [0,'stop',30000/1001,'draw','draw','stop'])
  })
}
