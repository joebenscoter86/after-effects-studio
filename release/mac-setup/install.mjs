// Private Apple Silicon channel. The AppKit launcher validates both host binaries.
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { chmodSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  realpathSync, renameSync, rmSync, copyFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'

const resource = import.meta.dirname
// The CLI canonicalizes paths such as /var to /private/var on macOS.
const home = realpathSync(process.env.HOME)
const base = join(home, 'Library/Application Support/Comp Room')
const root = join(base, 'Mac Preview')
const tools = join(root, 'bin')
const plugin = 'after-effects-studio'
const market = 'comp-room-mac-preview'
const id = plugin+'@'+market
const cli = process.argv[3]
const node = join(tools,'node')
const hashes = {
  node:'83f766c7d54f39f0f8f99bf6ae4364c1db505399c2fb270155d3d975d2789c37',
  codex:'39acf979729dd290f9a24ee38b2914e036c91b65952872e28ae2a6b88a7db7c1'
}
const catalog = join(root,'catalog')
const cache = join(home,'.codex/plugins/cache',market,plugin)
const archive = join(resource,'payload.zip')
const build = JSON.parse(readFileSync(join(resource,'build.json')))
const media = {
  url:'https://github.com/jellyfin/jellyfin-ffmpeg/releases/download/v8.1.3-2/jellyfin-ffmpeg_8.1.3-2_portable_macarm64-gpl.tar.xz',
  tar:'d898cc819e7c4e9219d6410ddbdaada0838f14bec6ff89e283639915394cb43f',
  ffmpeg:'e953803964c1281b3821aedca2fb0e486c61aef107f950d3ffc24f632d994677',
  ffprobe:'521743b80d71cbbac90ffe18ce356430478d0dc1393c7cd6e92f35457b51bb92'
}
const digest = path => createHash('sha256').update(readFileSync(path)).digest('hex')
const fail = msg => {throw new Error(msg)}
function matches(path, expected) {
  return existsSync(path) && lstatSync(path).isFile() && digest(path)===expected
}
const save = (path,value) => writeFileSync(path, JSON.stringify(value,null,2)+'\n',{mode:0o600})
const read = path => JSON.parse(readFileSync(path))
const report = message => console.log(message)
let problem = 'Couldn’t verify the private studio tools. Try a fresh copy of Setup.'
function run(exe,args,timeout=45000) {
  return execFileSync(exe,args,{cwd:base,encoding:'utf8',timeout,stdio:['ignore','pipe','pipe']})
}
const codex = (...args) => run(cli,['plugin',...args])
function marketplace() {
  const list = JSON.parse(codex('marketplace','list','--json')).marketplaces
  const found = list.find(m=>m.name===market)
  if(found && found.root!==catalog) fail('A different preview owns this catalog. No changes made.')
  return !!found
}
function installed() {
  return JSON.parse(codex('list','--marketplace',market,'--json')).installed.find(i=>i.pluginId===id)
}
function verifyFiles(path, files) {
  for (const [file,hash] of Object.entries(files)) {
    if (!matches(join(path,file),hash)) fail('A studio file did not match this build. Please get a fresh copy of Setup.')
  }
}
function receipt() {
  const path = join(root,'receipt.json')
  if(!lstatSync(root).isDirectory() || !existsSync(path) || !lstatSync(path).isFile()) fail('This folder belongs to another installation. It was left alone.')
  const info=read(path)
  if(info.id!==id || info.root!==root) fail('This preview was moved. Its files were left alone.')
  return info
}
function confirm(info) {
  if(!matches(node,hashes.node) || !matches(join(root,'codex'),hashes.codex))
    fail('This preview uses older or changed tools. Remove Preview, then install again. Your projects stay in place.')
  const state = installed()
  if(!state?.installed || !state.enabled || state.version!==info.version || state.source?.path!==join(catalog,'plugins',plugin))
    fail('Codex did not confirm this installation. Check that local plugins are allowed in ChatGPT.')
  const folder=join(cache,state.version)
  verifyFiles(folder,info.files)
  const help=run('/bin/sh',[join(folder,'scripts/room'),'scripts/desk.mjs','notes','--help'])
  if(!help.includes('notes open')) fail('The editorial desk did not start.')
}
function getTools(stage) {
  const bin=join(stage,'bin'), tar=join(stage,'media.tar.xz')
  mkdirSync(bin)
  report('Downloading the video tools…')
  problem='The video tools could not be downloaded. Check your connection and try again.'
  run('/usr/bin/curl',['-q','--fail','--silent','--location','--proto','=https','--proto-redir','=https',
    '--connect-timeout','15','--max-time','150','--max-filesize','34000000','--output',tar,media.url],165000)
  report('Checking the download…')
  problem='The video tools could not be verified. Please try again with a fresh download.'
  if(!matches(tar,media.tar)) fail(problem)
  run('/usr/bin/tar',['-xf',tar,'-C',bin,'ffmpeg','ffprobe'])
  rmSync(tar)
  for(const name of ['ffmpeg','ffprobe']){
    const p=join(bin,name)
    if(!matches(p,media[name])) fail(problem)
    chmodSync(p,0o700)
  }
  for(const [source, target, hash] of [[process.execPath,join(bin,'node'),hashes.node],[cli,join(stage,'codex'),hashes.codex]]){
    copyFileSync(source,target)
    chmodSync(target,0o700)
    if(!matches(target,hash))fail('Private tool copy could not be verified.')
  }
  testMovie(bin,stage)
}
function testMovie(bin,dir){
  problem='The video tools did not pass a short playback check. Nothing was added to Codex.'
  report('Testing picture and sound…')
  for(const name of ['ffmpeg','ffprobe']) if(!matches(join(bin,name),media[name])) fail(problem)
  const sample=join(dir,'check.mp4')
  run(join(bin,'ffmpeg'),['-nostdin','-v','error','-f','lavfi','-i','color=c=black:s=180x320:r=30:d=1',
    '-f','lavfi','-i','sine=d=1:r=48000','-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac',sample])
  const streams=JSON.parse(run(join(bin,'ffprobe'),['-v','error','-show_streams','-of','json',sample])).streams
  if(!streams.some(s=>s.codec_name==='h264'&&s.nb_frames==='30')||!streams.some(s=>s.codec_name==='aac')) fail(problem)
  rmSync(sample)
}
function prepare(stage){
  report('Preparing the studio…')
  problem='The studio package could not be verified. Please get a fresh copy of Setup.'
  if(!matches(archive,build.archive_sha256))fail(problem)
  const cat=join(stage,'catalog'), folder=join(cat,'plugins',plugin)
  mkdirSync(join(cat,'.agents/plugins'),{recursive:true})
  mkdirSync(join(cat,'plugins'))
  run('/usr/bin/ditto',['-x','-k',archive,join(cat,'plugins')])
  verifyFiles(folder,build.files)
  save(join(cat,'.agents/plugins/marketplace.json'),{
    name:market,interface:{displayName:'Comp Room Preview'},plugins:[{name:plugin,category:'Productivity',
      source:{source:'local',path:'./plugins/'+plugin},policy:{installation:'AVAILABLE',authentication:'ON_INSTALL'}}]})
  const info={id,root,version:build.plugin_version,archive:build.archive_sha256,files:{...build.files}}
  const modify=(name,fn)=>{
    const p=join(folder,name)
    fn(p)
    info.files[name]=digest(p)
  }
  modify('.mcp.json',p=>{
    const m=read(p),server=m.mcpServers[plugin]
    server.command=node
    server.env.PATH=tools+':/usr/bin:/bin:/usr/sbin:/sbin'
    save(p,m)
  })
  modify('.codex-plugin/plugin.json',p=>{
    const m=read(p)
    m.interface.displayName='Comp Room'
    m.interface.shortDescription='Make and revise films with motion graphics.'
    m.interface.longDescription='Use Comp Room (CompRoom) to brief, direct, edit and review a video from your footage. Work locally in code or use After Effects when requested.'
    m.description=m.interface.longDescription
    m.interface.defaultPrompt=['Use Comp Room to turn my recording into a reel. Pitch a direction first.','Use Comp Room to direct and edit my reel. Surprise me.','Use Comp Room to revise my cut from these notes.']
    save(p,m)
  })
  modify('scripts/room',p=>writeFileSync(p,[
    '#!/bin/sh','set -eu','export PATH="$HOME/Library/Application Support/Comp Room/Mac Preview/bin:/usr/bin:/bin:/usr/sbin:/sbin"',
    'cd "$(dirname "$0")/.."','exec node "$@"',''].join('\n')))
  for(const skill of readdirSync(join(folder,'skills'))){
    modify('skills/'+skill+'/SKILL.md',p=>{
      const source=readFileSync(p,'utf8'), end=source.indexOf('\n---\n')
      if(end<0) fail(problem)
      const tip='\nMac preview. For each local command put "$HOME/Library/Application Support/Comp Room/Mac Preview/bin" first on PATH. This supplies node, ffmpeg and ffprobe. From the plugin root you can also use /bin/sh scripts/room scripts/desk.mjs in place of node scripts/desk.mjs. Use absolute project paths. These tools are private to the preview. Code-only work needs no Adobe application. Never ask the creator to install a system runtime.\n'
      writeFileSync(p,source.slice(0,end+5)+tip+source.slice(end+5))
    })
  }
  save(join(stage,'receipt.json'),info)
  return info
}
function detach(){
  if(!marketplace())return
  if(installed())codex('remove',id)
  codex('marketplace','remove',market)
  if(marketplace())fail('Codex still lists this preview. Try removing it again.')
}
function remove(){
  problem='Could not remove the preview. Quit ChatGPT and try again.'
  if(!existsSync(root)) {
    if(marketplace())fail('The catalog has no matching installation receipt. No files were removed.')
    return
  }
  receipt()
  detach()
  rmSync(root,{recursive:true})
}
function install(stage){
  problem='Couldn’t read the Codex plugin list. Check that your account allows local plugins.'
  const existing=marketplace()
  if(existsSync(root)){
    const info=receipt()
    if(info.archive!==build.archive_sha256)fail('A different version is installed. Remove that preview before installing this one.')
    if(!existing)fail('The catalog was disconnected. Remove this preview, then install again.')
    confirm(info)
    testMovie(tools,stage)
    return
  }
  if(existing || existsSync(dirname(cache)) && readdirSync(dirname(cache)).length)fail('A previous preview is still registered. Its files were left alone.')
  getTools(stage)
  const info=prepare(stage)
  problem='Codex could not enable Comp Room. Check your workspace plugin settings and try again.'
  report('Connecting to Codex…')
  renameSync(stage,root)
  try {
    codex('marketplace','add',catalog)
    codex('add',id)
    report('Checking the installed copy…')
    confirm(info)
  } catch(e) {
    try {detach();rmSync(root,{recursive:true})}
    catch {fail('Setup was interrupted. Choose Remove Preview before trying again.')}
    throw e
  }
}
try {
  if(!['install','remove'].includes(process.argv[2]) || process.arch!=='arm64' || Number(process.versions.node.split('.')[0])<24 || !cli || !matches(process.execPath,hashes.node) || !matches(cli,hashes.codex))
    fail(problem)
  process.umask(0o077)
  // The embedded CLI rejects an explicit CODEX_HOME that does not yet exist.
  if(process.env.CODEX_HOME!==join(process.env.HOME,'.codex'))fail('Setup needs the default ChatGPT profile.')
  process.env.HOME=home
  process.env.CODEX_HOME=join(home,'.codex')
  mkdirSync(process.env.CODEX_HOME,{recursive:true})
  mkdirSync(base,{recursive:true})
  if(!lstatSync(base).isDirectory())fail('Setup needs a private folder in Application Support.')
  const stage=mkdtempSync(join(base,'.preparing-'))
  try {
    if(process.argv[2]==='remove')remove()
    else install(stage)
  }finally {if(existsSync(stage))rmSync(stage,{recursive:true})}
  report('Done')
} catch(e){
  // Do not forward CLI diagnostics, private paths or server responses to the GUI.
  console.error(e.code || e.status!==undefined || e instanceof SyntaxError ? problem : e.message)
  process.exitCode=1
}
