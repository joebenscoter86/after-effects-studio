// Moderated screenings. Only the anonymous folder is shown to a viewer.
// Commands, answers and original filenames stay with the operator.
import {randomBytes,createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {lstatSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {silentCopy,firstRead} from '../../plugin/studio/critic.mjs'

function check(ok,reason) { if (!ok) throw new Error(reason) }
const sha=data=>createHash('sha256').update(data).digest('hex')
const file=(path,limit=128000)=>{
  const s=lstatSync(path)
  check(s.isFile() && s.size>0 && s.size<=limit,'Use a bounded regular local file')
  return readFileSync(path)
}
const movie=path=>sha(file(path,500e6))
const words=value=>typeof value==='string' && value.trim().length>0 && value.length<=12000
const text=path=>{
  const body=file(path).toString('utf8').trim()
  check(words(body),'Supply the complete nonempty account, up to 12000 characters')
  return body
}
const put=(path,data)=>writeFileSync(path,data,{mode:0o600,flag:'wx'})
const json=(path,data)=>put(path,JSON.stringify(data,null,2)+'\n')
const load=path=>JSON.parse(file(path))
const fresh=()=>randomBytes(16).toString('hex')
const now=()=>new Date().toISOString()
const binding=p=>sha(JSON.stringify([p.schema,p.nonce,p.mode,p.film,p.silent,p.question,p.started,p.fps,p.duration]))

export function validateView(plan,reply) {
  check(reply?.schema===1 && reply.session===plan.session && reply.silent===plan.silent,'Different screening')
  check(words(reply.account),'Write the unprompted first account')
  check(reply.ended===true && Number.isFinite(reply.duration) && Number.isFinite(reply.position) &&
    Math.abs(reply.duration-plan.duration)<.001 &&
    Math.abs(reply.position-plan.duration)<.04 && Number.isFinite(reply.wallSeconds) &&
    reply.wallSeconds>=plan.duration-.25,'Incomplete first viewing')
  check(Array.isArray(reply.marks) && reply.marks.length<=100,'Invalid attention marks')
  let previous=0
  const marks=reply.marks.map(m=>{
    check(['confused','attention'].includes(m?.kind) && Number.isFinite(m.time) &&
      m.time>=previous && m.time<plan.duration,'Invalid attention mark')
    previous=m.time
    return {kind:m.kind,time:m.time,frame:Math.floor(m.time*plan.fps)}
  })
  check(['complete','interrupted'].includes(reply.playback),'Supply playback condition')
  check(reply.dropped===null || (Number.isSafeInteger(reply.dropped)&&reply.dropped>=0),'Invalid drop count')
  return {account:reply.account,marks,wallSeconds:reply.wallSeconds,playback:reply.playback,dropped:reply.dropped}
}

export function prepare(dir,source,questionPath,mode='rehearsal') {
  check(['rehearsal','person'].includes(mode),'Choose rehearsal or person')
  const question=text(questionPath)
  const film=movie(source)
  const show=join(dir,'show')
  mkdirSync(dir,{mode:0o700})
  mkdirSync(show,{mode:0o700})
  const silent=silentCopy(source,join(show,'picture.mp4'))
  // Derive the clock from a packet-verified silent copy. No account exists yet.
  const {streams:[stream]}=JSON.parse(execFileSync('ffprobe',['-v','error','-protocol_whitelist','file',
    '-f','mov','-i',resolve(show,'picture.mp4'),'-of','json','-show_entries','stream=avg_frame_rate,nb_frames']))
  const fps=Number(stream.avg_frame_rate.split('/')[0])
  const plan={schema:1,nonce:fresh(),mode,film,silent,question,started:now(),
    fps,duration:Number(stream.nb_frames)/fps}
  check(movie(source)===film,'Source changed while preparing screening')
  plan.session=binding(plan)
  const page=readFileSync(new URL('./first-view.html',import.meta.url),'utf8')
    .replace('__SCREENING__',JSON.stringify({session:plan.session,silent}))
  put(join(show,'index.html'),page)
  json(join(dir,'private.json'),{...plan,page:sha(page)})
  return {session:plan.session,mode,folder:'show',seconds:plan.duration}
}

function context(dir,source) {
  const plan=load(join(dir,'private.json'))
  check(plan.session===binding(plan),'Changed question or exposure conditions')
  const muted=join(dir,'show','picture.mp4')
  check(movie(source)===plan.film && movie(muted)===plan.silent &&
    sha(file(join(dir,'show','index.html')))===plan.page,'Changed screening material')
  return {plan,muted}
}

export function record(dir,source,response,device) {
  const {plan,muted}=context(dir,source)
  const data=validateView(plan,load(response))
  check(['phone','desktop','simulation','unknown'].includes(device),'Record the actual viewing device')
  check((plan.mode==='person' && device!=='simulation') || (plan.mode==='rehearsal' && device==='simulation'),'Keep rehearsals in simulation')
  const viewer=plan.mode==='person'?'person':'builder'
  const method='Moderated silent viewing, '+device+', '+data.playback+'. Device entered by operator. '+plan.mode+'.'
  const first=firstRead(source,muted,{viewer,method,silent:data.account})
  check(plan.film===first.movie && first.silent===plan.silent,'Screening changed')
  const reviewRequired=data.playback!=='complete'||device==='unknown'||data.dropped!==0
  const receipt={mode:plan.mode,reviewRequired,session:plan.session,plan:sha(file(join(dir,'private.json'))),time:now(),viewer,device,...data,first}
  json(join(dir,'first.json'),receipt)
  return {saved:'first.json',reviewRequired,digest:sha(file(join(dir,'first.json'))),question:plan.question}
}

export function reveal(dir,source,digest,answerPath) {
  const {plan,muted}=context(dir,source)
  const raw=file(join(dir,'first.json'),256000)
  check(sha(raw)===digest,'The saved first account changed')
  const receipt=JSON.parse(raw)
  check(receipt.plan===sha(file(join(dir,'private.json'))) && receipt.session===plan.session,'Different session')
  const {viewer,method}=receipt.first
  const again=firstRead(source,muted,{viewer,method,silent:receipt.account})
  check(again.hash===receipt.first.hash,'Cannot verify original reading')
  const answer=text(answerPath)
  const prompted=join(dir,'prompted.json')
  try {
    json(prompted,{session:plan.session,first:digest,question:plan.question,answer,time:now()})
  } catch(e) {
    if(e.code!=='EEXIST')throw e
    const prior=load(prompted)
    check(prior.first===digest && prior.answer===answer && prior.session===plan.session && prior.question===plan.question,'Prompted answer already recorded')
  }
  const folder=join(dir,'listen')
  mkdirSync(folder,{mode:0o700,recursive:true})
  check(lstatSync(folder).isDirectory(),'Use a local listening folder')
  const clip=join(folder,'screen.mp4')
  const input=f=>['-v','error','-nostdin','-xerror','-protocol_whitelist','file','-f','mov','-i',resolve(f),'-map','0:v:0','-map','0:a:0','-c','copy']
  const content=f=>execFileSync('ffmpeg',[...input(f),'-f','streamhash','-hash','sha256','-'])
  execFileSync('ffmpeg',[...input(source),'-n','-map_metadata','-1','-map_chapters','-1','-f','mp4',resolve(clip)])
  check(content(source).equals(content(clip)) && movie(source)===plan.film,'Recheck the listening copy before playback')
  return {saved:'prompted.json',listen:'listen/screen.mp4',automaticScore:null}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  const [command,...args]=process.argv.slice(2)
  const commands={prepare,record,reveal}
  try {
    check(Object.hasOwn(commands,command)&&args.length===4,
      'Use prepare NEW_DIR FILM QUESTION.txt rehearsal|person, record DIR FILM RESPONSE.json DEVICE or reveal DIR FILM FIRST_DIGEST ANSWER.txt')
    console.log(JSON.stringify(commands[command](...args),null,2))
  } catch(e) { console.error(e.message);process.exitCode=1 }
}
