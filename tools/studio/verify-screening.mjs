// Internal CR-17 evidence check. Verify the exact offline handoff again after
// moving it. Do not print the private mapping, observations or forecasts.
import {lstatSync,readFileSync,readdirSync,createReadStream} from 'node:fs'
import {createHash} from 'node:crypto'
import {dirname,join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {predict} from '../../plugin/studio/taste-ledger.mjs'
import {ballotPage} from '../../plugin/studio/blind-screen.mjs'
import {verify,sha} from '../../plugin/studio/spot.mjs'

const need=(ok,message)=>{if(!ok)throw Error(message)}
function small(file){
  const st=lstatSync(file)
  need(st.isFile()&&st.size>0&&st.size<=2e6,'Use a small regular file')
  return readFileSync(file)
}
async function hash(file){
  const st=lstatSync(file)
  need(st.isFile()&&st.size>0&&st.size<=500e6,'Use a regular short movie')
  const h=createHash('sha256')
  for await(const bytes of createReadStream(file))h.update(bytes)
  return h.digest('hex')
}

export async function checkScreening(trialFile,keyFile,historyFile,folder,registered){
  const [trial,key,history]=[trialFile,keyFile,historyFile].map(file=>JSON.parse(small(file)))
  verify(key,'private-prediction')
  verify(history,'creator-history')
  need(key.hash===registered&&key.history===history.hash,'Use the registered key and its private history')
  // Reconstruct what was known then. This does not grant another screening.
  const replay=predict(trial,history,Date.parse(key.at),dirname(resolve(trialFile)))
  need(replay.hash===registered,'Prediction replay changed')
  need(key.pairs.length>=5&&new Set(key.pairs.map(p=>p.format)).size===2,'Need five pairs in two formats')
  need(lstatSync(folder).isDirectory(),'Use a real screening folder')
  const expected=new Set(['index.html']),rows=[]
  let accounts=0,bytes=0
  for(const [i,pair] of key.pairs.entries()){
    const p=trial.pairs[i],clips=[]
    need(p.review.mode==='house'&&p.editor&&pair.briefPick===null,
      'Use the same reference standard, equal brief fit and an independent neutral decision')
    for(const [j,k] of ['a','b'].entries()){
      const first=p.review[k].first
      verify(first,'silent-account')
      need(['agent','person'].includes(first.viewer)&&first.movie===pair.clips[j]&&first.account?.trim()&&
        first.method?.trim()&&/^[a-f0-9]{64}$/.test(first.silent),'Check first reading against this exact cut')
      accounts++
      const name='film-'+String(i+1).padStart(2,'0')+'-'+k+'.mp4',film=join(folder,name)
      expected.add(name)
      clips.push(name)
      need(await hash(film)===pair.clips[j],'Changed screening movie')
      bytes+=lstatSync(film).size
    }
    rows.push({clips})
  }
  need(readdirSync(folder).every(name=>expected.has(name)),'Unexpected file in the blind handoff')
  const page=small(join(folder,'index.html'))
  need(page.equals(Buffer.from(ballotPage(key.hash,rows,true))),'The player or order changed')
  return {registered,at:key.at,pairs:rows.length,accounts,bytes,player:sha(page)}
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  try{
    const args=process.argv.slice(2)
    need(args.length===5,'Use trial.json sealed.json history.json theatre-folder registered-hash')
    console.log(JSON.stringify(await checkScreening(...args),null,2))
  }catch(error){console.error(error.message);process.exitCode=1}
}
