// Repository-only opt-in metadata listing. No media, caption, cookie or
// model access. An error or challenge stops this single bounded attempt.
import {spawnSync} from 'node:child_process'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {bounds} from '../../plugin/studio/watchlist.mjs'

export function snapshot(plan,execute=spawnSync){
  const feed=bounds(plan)
  if(plan.metadata!==true||typeof plan.authority!=='string'||!plan.authority.trim()||plan.authority.length>360)
    throw Error('Log explicit permission to check this listing')
  const limit=plan.maxItems
  const start=performance.now()
  const proc=execute('yt-dlp',['--ignore-config','--flat-playlist','--skip-download','--dump-single-json',
    '--playlist-items','1:'+limit,'--retries','0','--extractor-retries','0','--socket-timeout',
    String(Math.max(1,Math.floor(plan.maxMs/1000))),feed],
    {encoding:'utf8',timeout:plan.maxMs,killSignal:'SIGKILL',maxBuffer:2000000,stdio:['ignore','pipe','pipe']})
  const elapsed=performance.now()-start
  const base={schema:1,feed,observed:new Date().toISOString(),elapsedMs:Math.round(elapsed),items:[]}
  if(/bot check|sign in|login|authentication|confirm you.?re not a bot/i.test(proc.stderr??''))
    return {...base,state:'access-stopped'}
  if(proc.error||proc.status!==0||elapsed>=plan.maxMs)return {...base,state:'unavailable'}
  const response=JSON.parse(proc.stdout)
  if(!Array.isArray(response.entries)||response.entries.length>limit)throw Error('Listing exceeded the requested count')
  const items=response.entries.map(row=>{
    if(!row||typeof row.id!=='string'||!/^[A-Za-z0-9_-]{11}$/.test(row.id))throw Error('Listing omitted an item ID')
    const creator=typeof row.channel_id==='string'&&/^UC[A-Za-z0-9_-]{22}$/.test(row.channel_id)?row.channel_id:null
    return {id:row.id,creator,access:['private','needs_auth','premium_only','subscriber_only'].includes(row.availability)?'unavailable':'available',
      published:/^\d{8}$/.test(row.upload_date??'')?row.upload_date:null}
  })
  return {...base,state:'ok',items}
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const [plan,out,flag,...extra]=process.argv.slice(2)
    if(flag!=='--list-permitted'||extra.length||!plan||!out||existsSync(out))throw Error('snapshot.mjs plan.json new.json --list-permitted')
    const value=snapshot(JSON.parse(readFileSync(plan)))
    writeFileSync(out,JSON.stringify(value,null,2)+'\n',{mode:0o600,flag:'wx'})
    console.log(value.state,value.items.length)
    if(value.state!=='ok')process.exitCode=value.state==='access-stopped'?3:2
  }catch(e){console.error(e.message);process.exitCode=1}
}
