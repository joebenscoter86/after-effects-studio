// Run with the local root of the specialist evaluation, after host inspection.
import {resolve,join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const root=resolve(process.argv[2]),read=name=>readFileSync(join(root,name)),get=name=>JSON.parse(read(name))
const hash=data=>createHash('sha256').update(data).digest('hex')
const ff=(name,...args)=>execFileSync('ffmpeg',['-v','error','-xerror','-i',join(root,name),...args,'pipe:1'])
const frames=path=>ff(path,'-an','-f','framemd5').toString().trim().split('\n').filter(l=>!l.startsWith('#'))
const pcm=(path,c=0)=>ff(path,'-vn','-af','pan=mono|c0=c'+c,'-f','s16le')
const origin={},report=[],channels=['code','blender','vector','hybrid']
const diff=(a,b)=>a.flatMap((v,i)=>v===b[i]?[]:[i])
const sq=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
for(const variant of ['original','paint','title','time']){
  const code='code-'+variant,link='link-'+variant
  const j=get(code+'/scene.json'),geo=get(code+'/geometry.json').frames,pass=get(link+'/plates/passes.json')
  assert.equal(hash(read(link+'/press.blend')),pass.blend)
  const sound=pcm(code+'/stems/mix.wav')
  assert.equal(sound.length,2*j.frames*1600)
  assert.equal(new Int16Array(sound.buffer,sound.byteOffset,sound.length/2).findIndex(x=>x!==0),j.hit*1600)
  assert.equal(pass.anchors.findIndex(a=>a.bottom<=.50101),j.hit)
  let screenError=0,dieError=0
  for(const [i,row] of pass.anchors.entries()){
    const points=geo[i].landmarks
    for(const k of ['stock','contact','handle','hinge'])screenError=Math.max(screenError,sq(row[k],points[k].screen))
    dieError=Math.max(dieError,Math.abs(row.bottom-points.contact.world[1]))
    assert.equal(row.imprint,i>=j.hit)
  }
  assert(screenError<.00001&&dieError<.001)
  const changes={}
  for(const name of [...channels,'beauty','groups']){
    const isAE=['vector','hybrid'].includes(name)
    const movie=(isAE?'revised/':'')+name+'-'+variant+'/'+(isAE?'render.mov':'master.mov')
    const picture=frames(channels.includes(name)?movie:link+'/plates/'+name+'/%04d.png')
    assert.equal(picture.length,j.frames)
    if(channels.includes(name)){
      assert(pcm(movie).equals(sound),name+' channel one')
      if(isAE)assert(pcm(movie,1).equals(sound),name+' channel two')
    }
    origin[name]??=picture
    const changed=diff(picture,origin[name])
    changes[name]=[changed.length,changed[0],changed.at(-1)]
    if(variant==='paint')assert.equal(changed.length,name==='groups'?0:j.frames,name)
    if(variant==='time')assert(changed.length>15&&changed[0]>=j.hit-5-17,name)
    if(variant==='title')assert(name==='groups'?changed.length===0:changed.length>=5&&changed[0]>=j.hit,name)
  }
  const ae={}
  for(const prefix of ['vector3','hybrid2']){
    const base='native/'+prefix+'-built'+(variant==='original'?'':'-'+variant)+'.aep'
    const binding=get(base+'.json'),v=get(base+'.view.json'),hybrid=prefix==='hybrid2'
    assert.equal(hash(read(base)),binding.hash)
    assert.equal(v.caption,j.title)
    assert.equal(v.when,geo.findIndex((p,i)=>i>j.hit&&p.gap>=.45))
    assert.equal(v.font,'HelveticaNeue-CondensedBlack')
    assert.equal(v.captionKeys,3)
    assert(v.audio&&v.audioStart===0)
    assert.equal(hash(readFileSync(v.layers.find(l=>l.name==='Impact').source)),pass.sound)
    assert.equal(v.layers.filter(l=>l.kind==='ADBE Text Layer').length,hybrid?1:2)
    assert.equal(v.layers.filter(l=>l.kind==='ADBE Camera Layer'&&l.position===j.frames).length,1)
    if(hybrid){
      assert.deepEqual(v.media,[30,j.frames/30,true])
      assert.equal(v.layers.find(l=>l.name==='Blender linked plate').source,join(root,link,'plates/beauty/0000.png'))
    }else assert.equal(v.imprint,j.title)
    let max=0
    const scale=j.width/4.65,toWorld=([x,y,z])=>[(x-j.width/2)/scale,(j.height/2-y)/scale,-z/scale]
    for(const [i,r] of v.poses.entries()){
      const {view,landmarks,joint}=geo[i]
      max=Math.max(max,sq(toWorld(r.eye),view.eye),sq(toWorld(r.target),view.target),Math.abs(view.focal-r.zoom/j.width))
      if(!hybrid){
        const [x,y,z]=toWorld(r.die)
        max=Math.max(max,sq(toWorld(r.handle),landmarks.handle.world),Math.abs(r.spin+90+joint*180/Math.PI)/180,
          sq([x,y-.068,z-.38],landmarks.contact.world))
      }
    }
    assert(max<.0001,'Camera or object drift '+max)
    ae[prefix]={max,layers:v.layers.length,paths:v.layers.filter(l=>l.kind==='ADBE Vector Layer').length}
  }
  report.push({variant,screenError,dieError,ae,changes,hit:j.hit,samples:sound.length/2,first:j.hit*1600})
}
console.log(JSON.stringify(report,null,2))
