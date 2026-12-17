import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,readFileSync,rmSync,existsSync,appendFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {spawnSync,execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {passage,passagePainter} from '../../studio/passage.mjs'
import {outline,proposals,selection} from '../../studio/pitch.mjs'
import {commission} from '../../studio/commission.mjs'
import {seal,sha,verify} from '../../studio/spot.mjs'
import {sound} from '../../studio/sound.mjs'

const words=['First','Next','Offer'].map((w,i)=>({w,f:40*i+2,end:40*i+16}))
const format={width:180,height:320,frames:120,rate:[30,1],audioHz:48000,channels:1}
const account={method:'Listened',thesis:'Free lessons.',claims:[
  {span:[0,80],id:'begin',basis:'heard',point:'Invite students.',evidence:'First line.'},
  {span:[80,120],id:'offer',basis:'heard',point:'Free coaching.',evidence:'I am doing free coaching.'}]}
const job={schema:1,owner:'local',project:'demo',medium:'reel',brief:'Read on mute.'}
const story={schema:1,audience:'Students',takeaway:'Lessons are free',ambiguity:'Sounds like no',hook:'Need help?',
  proof:'See the invitation',setup:'Invitation',payoff:'Free coaching',span:[0,120],
  beats:words.map(({w,f})=>({at:f,word:w,lead:2,why:'Explain '+w}))}
const direction={schema:1,focus:.5,panel:.57,budgetMs:90000,reserveMs:20000,recommended:'type',why:'Leave space.',
  choices:['type','press','search'].map(mechanism=>({mechanism,argument:'Argue '+mechanism,opening:'Show '+mechanism,
    reject:'Possible ambiguity',lines:[['HELP','WANTED'],['A NEW','CLASS'],['FREE','COACHING']],tags:[null,null,'TODAY']}))}
function fixture(){
  const map=seal({schema:1,kind:'cut',format,sourceHash:'source',words,screens:[]})
  const receipt=seal({schema:1,kind:'rough-cut',sourceHash:'source',outputs:{'rough.mov':'take'},mapHash:map.hash})
  const intent=seal({schema:1,kind:'intent',source:'take',format,account})
  const sketch=outline(map,receipt,intent,story),assignment=commission(intent,job)
  const book=proposals(map,sketch,assignment,direction)
  const room=seal({schema:1,kind:'studies',book:book.hash,films:[{label:'B',mechanism:'type',movie:'checked'}]})
  return {map,receipt,intent,sketch,assignment,book,room}
}
const choice=room=>({schema:1,room:room.hash,label:'recommended',reason:'Readable',protect:'Keep offer',
  movie:room.films.find(f=>f.mechanism==='type').movie,
  observations:account.claims.map(c=>({id:c.id,frame:c.span[0]+10,voice:'supports',graphic:'supports',
    silent:'supports',caption:'neutral',observation:c.point,action:''}))})

test('bind the exact rough cut and require source clarity, opening, trade-offs and cost reserve',()=>{
  const {map,receipt,intent,sketch,assignment}=fixture()
  const unclear=seal({schema:1,kind:'intent',source:'take',format,account:{...account,
    claims:account.claims.map(c=>({...c,basis:'uncertain'}))}})
  assert.throws(()=>outline(map,receipt,unclear,story),/disputed/)
  assert.throws(()=>outline(map,receipt,intent,{...story,proof:''}),/Describe proof/)
  assert.throws(()=>outline(map,receipt,intent,{...story,span:[3,120]}),/whole words/)
  for(const patch of [{reserveMs:0},{budgetMs:300},{why:''},{recommended:'other'},{choices:direction.choices.slice(1)}])
    assert.throws(()=>proposals(map,sketch,assignment,{...direction,...patch}))
  const revision=structuredClone(direction)
  revision.choices[0].opening=revision.choices[1].opening
  assert.throws(()=>proposals(map,sketch,assignment,revision),/different argument/)
  const foreign=seal({schema:1,kind:'intent',source:'another',format,account})
  assert.throws(()=>outline(map,receipt,foreign,story),/exact cut/)
  assert.throws(()=>proposals(map,sketch,commission(foreign,job),direction),/Changed assignment/)
})

test('three distinct drawings share shot edges and sample positions with a seekable frame function',()=>{
  const {book,map}=fixture()
  const images=book.ideas.map(idea=>{
    const plan=passage(idea.job,map)
    assert.equal(plan.hash,idea.plan)
    assert.deepEqual(plan.scene.shots.map(s=>s.span),[[0,40],[40,80],[80,120]])
    assert.deepEqual(plan.hits.map(h=>h.sample),[9600,73600,137600])
    assert.ok(sound(plan,{edits:plan.edits}).files)
    const p=passagePainter(plan),first=sha(p.paint(19))
    assert.notEqual(sha(p.paint(90)),first)
    assert.equal(sha(p.paint(19)),first)
    return first
  })
  assert.equal(new Set(images).size,3)
  for(const patch of [{word:'Other'},{lead:-1},{lines:['UNSUPPORTED!','A']},{tag:'invalid'}]){
    const scene=structuredClone(book.ideas[0].job)
    Object.assign(scene.cards[0],patch)
    assert.throws(()=>passage(scene,map))
  }
})

test('an offer cannot be reversed by a caption, gesture or both, even if the voice and viewer agree',()=>{
  const {room,book}=fixture()
  for(const keys of [['caption'],['graphic'],['graphic','caption']]){
    const pick=choice(room),claim=pick.observations[1]
    for(const key of keys)claim[key]='contradicts'
    claim.observation='I hear an offer but see a negation.'
    claim.action='Remove the strike and negative caption.'
    const result=selection(book,room,pick)
    assert.equal(result.check.next,'hold-for-review')
    assert.deepEqual(result.check.notes[1].conflicts.sort(),keys.sort())
  }
  const ok=choice(room)
  assert.equal(selection(book,room,ok).check.next,'creator-review')
  assert.throws(()=>selection(book,room,{...ok,movie:'unseen'}),/screened/)
  assert.throws(()=>selection(book,room,{...ok,room:'other'}),/screening/)
  assert.throws(()=>selection(book,room,{...ok,observations:[]}),/every passage/)
})

const available=['ffmpeg','ffprobe'].every(b=>spawnSync(b,['-version']).status===0)
test('packaged audition, silent copies, held review and exact cross-package development',{skip:!available},t=>{
  const cwd=mkdtempSync(join(tmpdir(),'studies '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const file=n=>join(cwd,n),get=n=>JSON.parse(readFileSync(file(n)))
  const put=(n,x)=>writeFileSync(file(n),JSON.stringify(x))
  const bin=(name,host=false)=>fileURLToPath(new URL((host?'../../../claude/comp-room/scripts/':'../../scripts/')+name+'.mjs',import.meta.url))
  const run=(status,script,...args)=>{
    const result=spawnSync(process.execPath,[script,...args],{cwd,encoding:'utf8',timeout:100000})
    assert.equal(result.status,status,result.stderr)
  }
  const prod=bin('production'),f=bin('finish'),other=bin('finish',true)
  execFileSync('ffmpeg',['-nostdin','-v','error','-f','lavfi','-i','testsrc2=size=180x320:rate=30:duration=4',
    '-f','lavfi','-i','sine=frequency=200:duration=4:sample_rate=48000','-c:a','pcm_s16le','-c:v','libx264','take.mov'],{cwd})
  put('in.json',{schema:1,locked:true,assets:[{id:'a',role:'take',file:'take.mov',words}]})
  run(0,prod,'ingest','in.json','lock.json')
  put('cut.json',{schema:1,sourceHash:get('lock.json').hash,clips:[{id:'all',source:'a',span:[0,120],keep:true}]})
  run(0,prod,'cut','lock.json','.','cut.json','cut')
  for(const [name,value] of Object.entries({account,job,story,direction}))put(name+'.json',value)
  run(0,f,'intent','cut/rough.mov','account.json','intent.json')
  run(0,f,'outline','cut','intent.json','story.json','outline.json')
  run(0,f,'commission','intent.json','job.json','assignment')
  run(0,f,'pitch','cut','outline.json','assignment/commission.json','direction.json','room')
  const room=get('room/studies.json')
  verify(room,'studies')
  const originals=room.films.map(({label,silent})=>{
    const name='room/silent/'+label+'.mp4'
    assert.equal(sha(readFileSync(file(name))),silent)
    const probe=execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_type,nb_frames','-of','json',name],{cwd})
    assert.deepEqual(JSON.parse(probe).streams,[{codec_type:'video',nb_frames:'120'}])
    return get('room/'+label+'/delivery.json').outputs['stems/dialogue.wav']
  })
  assert.equal(new Set(originals).size,1)
  const pick=choice(room),bad=structuredClone(pick)
  Object.assign(bad.observations[1],{graphic:'contradicts',action:'Remove strike.'})
  put('bad.json',bad)
  run(3,other,'select-study','room','bad.json','held')
  assert.equal(existsSync(file('held/movie')),false)
  put('pick.json',pick)
  run(0,other,'select-study','room','pick.json','final')
  const label=get('final/selection.json').label
  const source=get('room/'+label+'/delivery.json'),out=get('final/movie/delivery.json')
  assert.deepEqual(out.graphics,source.graphics)
  assert.equal(out.outputs['stems/dialogue.wav'],originals[0])
  assert.equal(get('final/result.json').approval,null)
  appendFileSync(file('room/silent/'+label+'.mp4'),'drift')
  run(2,f,'select-study','room','pick.json','changed')
  assert.equal(existsSync(file('changed')),false)
})
