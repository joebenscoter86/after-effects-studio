// Read-only with respect to the installed plugin. Use a disposable test profile.
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs'
import assert from 'node:assert/strict'
import {tmpdir} from 'node:os'
import {createHash} from 'node:crypto'

const root=join(process.env.HOME,'Library/Application Support/Comp Room/Mac Preview')
const read=p=>JSON.parse(readFileSync(p))
const receipt=read(join(root,'receipt.json'))
const plugin=join(process.env.HOME,'.codex/plugins/cache/comp-room-mac-preview/after-effects-studio',receipt.version)
const out=mkdtempSync(join(tmpdir(),'Comp Room Edit '))
const path=n=>join(out,n)
const json=(n,value)=>writeFileSync(path(n),JSON.stringify(value),{flag:'wx'})
const digest=n=>createHash('sha256').update(readFileSync(n)).digest('hex')
const run=(cmd,...args)=>execFileSync(cmd,args,{cwd:out,encoding:'utf8',timeout:30000,
  env:{HOME:process.env.HOME,PATH:'/usr/bin:/bin:/usr/sbin:/sbin'}})
const desk=(action,...names)=>run('/bin/sh',join(plugin,'scripts/room'),'scripts/desk.mjs','notes',action,...names.map(path))
const ffmpeg=join(root,'bin','ffmpeg')
run(ffmpeg,'-nostdin','-v','error','-f','lavfi','-i','testsrc2=size=270x480:rate=30:duration=3',
    '-f','lavfi','-i','sine=d=3:r=48000','-c:v','libx264','-c:a','aac','source.mp4')
const before=digest(path('source.mp4'))
json('map.json',{title:'Test',version:'01',frames:90,fps:30,beats:[{f:0,label:'Opening'}],words:[{f:12,w:'Hold'}]})
desk('open','source.mp4','map.json','original')
const cut=read(path('original/cut.json')).hash
json('notes.json',{cut,notes:[{id:1,f:12,end:13,mode:'edit',box:null,body:'Hold this header.'}]})
desk('check','original','notes.json','directions.json')
json('edits.json',{version:'02',changes:[{id:1,label:'Hold',detail:'Hold the header.',
  moves:[{start:12,end:36,rect:[0,0,270,100],from:12,count:1}]}]})
desk('plan','original','directions.json','edits.json','plan.json')
desk('render','original','plan.json','candidate')
assert.equal(read(path('candidate/result.json')).protectedFrames,90)
assert.equal(digest(path('original/cut.mp4')),before)
assert.notEqual(digest(path('candidate/cut.mp4')),before)
const audio=n=>run(ffmpeg,'-nostdin','-v','error','-i',path(n),'-map','0:a','-c','copy','-f','hash','-')
assert.equal(audio('source.mp4'),audio('candidate/cut.mp4'))
assert.match(readFileSync(path('candidate/compare.html'),'utf8'),/Revised/)
json('picks.json',{plan:read(path('plan.json')).hash,picks:[{id:1,action:'keep'}]})
desk('choose','original','plan.json','picks.json','kept.json')
assert.deepEqual(read(path('kept.json')),read(path('plan.json')))
console.log('90-frame picture revision, source, audio, comparison and keep passed in',out)
