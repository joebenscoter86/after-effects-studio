// Compare the pictures from two short studies. Location evidence can contradict
// a claim about a shot, but it can't say whether a treatment is any good.
import {writeFileSync,readFileSync,lstatSync} from "node:fs"
import {execFileSync} from 'node:child_process'
import {join,resolve} from 'node:path'
import {inspectStudy} from './critic.mjs'
import {folder,json,need,save,text} from './notebook.mjs'
import {seal,sha,print,verify} from './spot.mjs'

const run=(args,options={})=>execFileSync('ffmpeg',['-v','error','-nostdin','-xerror',...args],
  {timeout:60000,stdio:'pipe',...options})

export function challenge(first,alternative,plan,out){
  const {question,at,focus}=plan??{}
  need(text(question,500)&&Array.isArray(focus)&&focus.length===4&&
    focus.every(n=>Number.isFinite(n)&&n>=0&&n<=1),'Give a visual question and normalized focus [left,top,right,bottom]')
  const a=inspectStudy(first),b=inspectStudy(alternative)
  const {width,height,frames,rate}=a.format
  need(JSON.stringify(a.format)===JSON.stringify(b.format)&&frames<=8*rate[0]&&
    width*height<=4096*2160&&width>=32&&height>=32,'Match dimensions, frame rate and length on studies up to eight seconds')
  need(Number.isSafeInteger(at)&&at>0&&at<frames-1,'Place the action inside the study with a frame on either side')
  const scale=Math.min(1,256/Math.max(width,height))
  const w=Math.round(width*scale),h=Math.round(height*scale),size=w*h*3
  const [l,t,r,d]=focus.map((n,i)=>Math.round(n*(i%2?h:w)))
  need(r>l&&d>t,'The focus must cover an area at preview size')
  function decode(file){
    const pixels=run(['-protocol_whitelist','file','-f','mov','-i',resolve(file),'-map','0:v:0',
      '-vf','scale='+w+':'+h,'-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-'],
      {maxBuffer:size*(frames+1)})
    need(pixels.length===size*frames,'Incomplete study decode')
    return pixels
  }
  const x=decode(first),y=decode(alternative)
  const changes=[]
  let peak=at,inside=0,outside=0
  for(let f=0;f<frames;f++){
    let hit=0,other=0
    for(let i=0,j=size*f;i<w*h;i++,j+=3){
      if(Math.abs(x[j]-y[j])<18&&Math.abs(x[j+1]-y[j+1])<18&&Math.abs(x[j+2]-y[j+2])<18)continue
      if(i%w>=l&&i%w<r&&i>=w*t&&i<w*d)hit++
      else other++
    }
    if(hit>inside){peak=f;inside=hit}
    outside=Math.max(outside,other)
    changes.push([hit,other])
  }
  // Include the lead-in and follow-through. Consecutive frames alone can
  // hide a hold or make two different actions look identical.
  const reach=Math.round(rate[0]*0.5)
  const samples=[...new Set([0,Math.max(0,at-reach),at-1,at,at+1,Math.min(frames-1,at+reach),peak,frames-1])].sort((u,v)=>u-v)
  const strip=Buffer.concat([x,y].flatMap(p=>samples.map(f=>p.subarray(f*size,(f+1)*size))))
  const png=run(['-f','rawvideo','-pix_fmt','rgb24','-s',w+'x'+h,'-i','-',
    '-vf','tile='+samples.length+'x2:padding=3','-frames:v','1','-c:v','png','-f','image2pipe','-'],
    {input:strip,maxBuffer:4e6})
  need(inspectStudy(first).hash===a.hash&&inspectStudy(alternative).hash===b.hash,'A study changed during comparison')
  const signal=inside?'inspect-focus':outside?'outside-focus-only':'no-visible-difference'
  const next=(inside?'Watch both at speed. Which action serves the question and preserves clarity? Keep either or reject both.':
    'No material change detected in the focus at preview size. Check full resolution. If interaction was intended, try a different action.')+
    ' Would either treatment earn the film on its own? If both fall short, run desk.mjs reject before extending either one.'
  const report=seal({schema:1,kind:'creative-comparison',first:a.hash,alternative:b.hash,format:a.format,
    question,at,focus,preview:[w,h],samples,sheet:sha(png),signal,changes,next,approval:null})
  folder(out)
  save(join(out,'comparison.json'),report)
  // PNG bytes must be written directly, outside the JSON writer.
  writeFileSync(join(out,'comparison.png'),png,{flag:'wx',mode:0o600})
  return print({signal,samples,next})
}

function comparison(root){
  const pair=json(join(root,'comparison.json'))
  verify(pair,'creative-comparison')
  const sheet=join(root,'comparison.png'),st=lstatSync(sheet)
  need(st.isFile()&&st.size<=4e6&&sha(readFileSync(sheet))===pair.sheet,'Changed comparison sheet')
  return pair
}

// A failed pair needs no finished film. Preserve the studies for review.
export function reject(root,notes){
  const pair=comparison(root)
  const {first,alternative,rethink}=notes??{}
  need([first,alternative,rethink].every(s=>text(s,1000)),
    'Name what failed in each study and what to rethink')
  const next='Keep both studies. Change the underlying direction within the brief and remaining budget, or report the unresolved draft.'
  const record=seal({schema:1,kind:'creative-rejection',comparison:pair.hash,
    first,alternative,rethink,chosenStudy:null,approval:null,next})
  save(join(root,'rejection.json'),record)
  return print({chosenStudy:null,next})
}

// Pin the director's claims to actual frames. Neither pixel deltas nor these
// checks can determine if the two ideas are good or even honestly described.
export function decision(root,film,choice,out){
  const pair=comparison(root)
  need(!lstatSync(join(root,'rejection.json'),{throwIfNoEntry:false}),
    'Both studies were rejected. Compare a new pair in a fresh folder.')
  need(pair.first!==pair.alternative&&pair.signal!=='no-visible-difference',
    'No distinct visual studies detected. Review at full size and document subtle or audio differences manually.')
  const {first,alternative,winner,tradeoff,passage,later}=choice??{}
  const distinct=(a,b)=>a.trim().toLowerCase().replace(/\s+/g,' ')!==b.trim().toLowerCase().replace(/\s+/g,' ')
  need([first,alternative].every(idea=>['cue','action','advantage'].every(k=>text(idea?.[k],600)))&&
    distinct(first.action,alternative.action)&&distinct(first.advantage,alternative.advantage),
    'Give two distinct actions, their source cues and the best case for each')
  need(['first','alternative'].includes(winner)&&text(tradeoff,1000),'Choose a study and describe the tradeoff')
  const {hash,format}=inspectStudy(film)
  const {frames,width,height}=format
  need(width*height<=4096*2160&&width>=32&&height>=32,'Use an upright viewing copy up to 4K')
  need([passage,later].every(b=>text(b?.seen,600)&&Number.isSafeInteger(b.at)&&b.at>0&&b.at<frames-1)&&
    later.at>passage.at+2&&distinct(passage.seen,later.seen),'Describe two separate export beats in order with room on both sides')
  const samples=[passage,later].flatMap(b=>[b.at-1,b.at,b.at+1])
  const select=samples.map(f=>'eq(n\\,'+f+')').join('+')
  const scale=Math.min(1,480/Math.max(width,height))
  const w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale))
  const pixels=run(['-protocol_whitelist','file','-f','mov','-i',resolve(film),'-map','0:v:0',
    '-vf','select='+select+',scale='+w+':'+h,'-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-'],
    {maxBuffer:5e6})
  need(pixels.length===samples.length*w*h*3,'Could not decode all six export frames')
  const png=run(['-f','rawvideo','-pix_fmt','rgb24','-s',w+'x'+h,'-i','-','-vf','tile=3x2:padding=3',
    '-frames:v','1','-c:v','png','-f','image2pipe','-'],{input:pixels,maxBuffer:5e6})
  need(inspectStudy(film).hash===hash,'Export changed during review')
  const record=seal({schema:1,kind:'creative-decision',comparison:pair.hash,signal:pair.signal,
    chosenStudy:pair[winner],film:hash,format,choice,samples,sheet:sha(png),approval:null})
  folder(out)
  writeFileSync(join(out,'export.png'),png,{flag:'wx',mode:0o600})
  save(join(out,'decision.json'),record)
  return print({winner,samples,signal:pair.signal,next:'Inspect export.png and play both beats with sound. Verify the stated observations.'})
}
