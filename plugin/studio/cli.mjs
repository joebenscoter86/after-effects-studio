// Local planning only. No calls into After Effects, model provider or network.
import {readFile, mkdir, writeFile, unlink, link, rmdir} from 'node:fs/promises'
import {dirname, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {randomUUID} from 'node:crypto'
import {isDeepStrictEqual} from 'node:util'
import {validate} from './scene.mjs'
import {plan} from './plan.mjs'
import {preview, compare} from './preview.mjs'
import {compile} from './compile.mjs'
import {diff} from './diff.mjs'
import {sound} from './sound.mjs'
import {rank} from './taste.mjs'
import {reviewBoard, validateRequest} from './board.mjs'
import {portrait} from './portrait.mjs'
import {spot} from './spot.mjs'
import {audition,develop} from './director.mjs'
import {direct} from './direct.mjs'
import {begin,checkpoint,resume} from './run.mjs'
import {findings} from './review.mjs'
import {critique,recheck,lesson} from './lesson.mjs'

const help = [
  'node scripts/studio.mjs spot <take.mov> --words <words.json> --brief <brief.txt> --out <new-folder>',
  'node scripts/studio.mjs spot <take.mov> --model <local.bin> [--language en] [--terms <names.json>] --brief <brief.txt> --out <new-folder>',
  'node scripts/studio.mjs audition <spot.json> --ideas <ideas.json> [--original <audition.json> --trial <trial.json>] --out <new-folder>',
  'node scripts/studio.mjs develop <audition.json> --pick <pick.json|recommended> --out <new-folder>',
  'node scripts/studio.mjs findings <plan.json> --checks <check.json> --out <new-findings.json>',
  'node scripts/studio.mjs critique <proposal.json> --frames <original-folder> --out <new-trial.json>',
  'node scripts/studio.mjs recheck <trial.json> --frames <candidate-folder> --out <new-result.json>',
  'node scripts/studio.mjs lesson <trial.json> --result <result.json> --verdict <verdict.json> --out <new-lesson.json>',
  'node scripts/studio.mjs direct <reel.json> --out <new-cut.json>',
  'node scripts/studio.mjs begin <job.json> --out <new-folder>',
  'node scripts/studio.mjs checkpoint <run.json> --event <event.json>',
  'node scripts/studio.mjs resume <run.json>',
  'node scripts/studio.mjs portrait <take.mov> --out <new-matte.mov> [--region x,y,width,height]',
  'node scripts/studio.mjs review <board.json> --out <new-folder>',
  'node scripts/studio.mjs request <review.json> --note <download.json> --out <new-request.json>',
  'node scripts/studio.mjs rank <options.json> --out <new-ranking.json> [--preferences <local-file.json>]',
  'node scripts/studio.mjs compare <treatments.json> --out <new-folder> [--audio <guide.wav> [--captions <cues.json>]]',
  'node scripts/studio.mjs select <treatments.json> --out <new-scene.json> [--direction <id>]',
  'node scripts/studio.mjs validate <scene.json>',
  'node scripts/studio.mjs plan <scene.json> --out <new-plan.json>',
  'node scripts/studio.mjs preview <plan.json> --out <new-folder>',
  'node scripts/studio.mjs compile <plan.json> --out <new-graph.json> [--root <unique-name>]',
  'node scripts/studio.mjs receipt <scene.json> --inspection <first-inspection.json> --out <new-receipt.json>',
  'node scripts/studio.mjs diff <receipt.json> <observed.json> <proposal.json> --out <new-patch.json>',
  'node scripts/studio.mjs sound <plan.json> --out <new-folder> [--dialogue <voice.wav>] [--edits <edits.json>] [--mute yes|no]',
].join('\n')

function reject(reason, code = 2) {
  throw Object.assign(new Error(reason), {exitCode: code})
}

// A killed write can leave a temporary file, never a truncated final receipt.
// link also refuses an existing file (including a symlink) without a check/write race.
async function publish(file, data) {
  const temp = file + '.' + randomUUID() + '.tmp'
  try {
    await writeFile(temp, data, {flag:'wx', mode:0o600, flush:true})
    await link(temp, file)
  } finally {
    await unlink(temp).catch(() => {})
  }
}

async function writeFolder(out, files, entry) {
  await mkdir(out, {mode:0o700})
  const written = []
  try {
    // Publish the entry last so an interrupted board or mix cannot look complete.
    for (const name of [...Object.keys(files).filter(key => key !== entry), entry]) {
      if (!/^[a-z0-9_-]+\.(?:wav|json|srt|txt|html|mp4|png|jpg)$/i.test(name)) throw new Error('Unexpected output name.')
      const data = files[name]
      const path = resolve(out, name)
      await publish(path, data)
      written.push(path)
    }
  } catch (error) {
    for (const path of written) await unlink(path).catch(() => {})
    await rmdir(out).catch(() => {})
    throw error
  }
  console.log(resolve(out, entry))
}

const board = (out, html) => writeFolder(out, {'index.html':html}, 'index.html')

async function json(file) {
  try { return JSON.parse(await readFile(file, 'utf8')) }
  catch (error) { reject('Cannot read JSON input. ' + error.message) }
}

function checked(scene, prefix = '') {
  const result = validate(scene)
  if (!result.ok) reject(prefix + JSON.stringify(result, null, 2))
  return result
}

function treatments(input) {
  if (input?.schema !== 1 || !Array.isArray(input.treatments) || input.treatments.length !== 3)
    reject('Supply a schema 1 file with three treatments.')
  const ids = new Set()
  for (const [index, t] of input.treatments.entries()) {
    checked(t?.scene, 'treatments[' + index + '].scene ')
    if (typeof t.title !== 'string' || !t.title.trim() || ids.has(t.id) || t.id !== t.scene.direction)
      reject('treatments[' + index + '] needs a title and a distinct id matching its scene direction.')
    ids.add(t.id)
  }
  return input.treatments
}

async function main(args) {
  const [op, source, ...rest] = args
  if (args.length === 1 && ['-h','--help'].includes(op)) return console.log(help)
  const flags = {compare:['audio','captions'], select:['direction'], validate:[], plan:[], preview:[], compile:['root'],
    spot:['words','brief','model','language','terms'], audition:['ideas','original','trial'], develop:['pick'],
    findings:['checks'], critique:['frames'], recheck:['frames'], lesson:['result','verdict'],
    receipt:['inspection'], diff:[], sound:['dialogue','edits','mute'], rank:['preferences'],
    review:[], request:['note'], portrait:['region'], direct:[], begin:[], checkpoint:['event'], resume:[]}
  if (!Object.hasOwn(flags, op) || !source) reject(help)
  const inputs = op === 'diff' ? rest.splice(0,2) : []
  if (op === 'diff' && (inputs.length!==2 || inputs.some(v=>v.startsWith('--')))) reject(help)
  const opts = Object.create(null)
  for (let i=0; i<rest.length; i+=2) {
    const name = rest[i].slice(2)
    if (!rest[i].startsWith('--') || !['out', ...flags[op]].includes(name) ||
        !rest[i+1]?.trim() || rest[i+1].startsWith('--') || opts[name]) reject(help)
    opts[name] = rest[i+1]
  }
  if (op === 'resume' || op === 'checkpoint') {
    if (opts.out || (op==='checkpoint' && !opts.event)) reject(help)
    const state = op==='resume' ? await resume(resolve(source)) :
      await checkpoint(resolve(source),await json(opts.event),publish)
    console.log(JSON.stringify(state,null,2))
    if (state.next==='stop') process.exitCode=3
    return
  }
  if (op === 'validate' ? rest.length : !opts.out) reject(help)
  if (opts.captions && !opts.audio) reject('--captions requires --audio')
  if (opts.mute && !['yes','no'].includes(opts.mute)) reject('--mute expects yes or no')
  if (['spot','audition','develop'].includes(op)) {
    if (op==='spot' && (!opts.brief || !!opts.words===!!opts.model || (!opts.model && (opts.language || opts.terms)))) reject(help)
    if (op==='audition' && (!opts.ideas || !!opts.original!==!!opts.trial)) reject(help)
    if (op==='develop' && !opts.pick) reject(help)
    const root=dirname(resolve(source))
    let files
    try {
      if (op==='spot') files=await spot(resolve(source),opts.words && await json(opts.words),resolve(opts.brief),
        opts.model && {model:resolve(opts.model),language:opts.language,terms:opts.terms && await json(opts.terms)})
      if (op==='audition') files=await audition(await json(source),await json(opts.ideas),root,
        opts.original && await json(opts.original),opts.trial && await json(opts.trial))
      if (op==='develop') files=await develop(await json(source),opts.pick==='recommended'?undefined:await json(opts.pick),root)
    } catch (error) {
      if (error instanceof TypeError || error instanceof RangeError) reject(error.message)
      if (error.code==='ENOENT') reject('Missing local input or tool. Check the take, brief, audio, ffmpeg and ffprobe.',3)
      throw error
    }
    return writeFolder(resolve(opts.out),files,{spot:'spot.json',audition:'index.html',develop:'production.json'}[op])
  }
  if (op === 'portrait') {
    await portrait(resolve(source),resolve(opts.out),opts.region)
    return console.log(resolve(opts.out))
  }
  const input = await json(source)
  if (op === 'validate') return console.log(JSON.stringify(checked(input)))
  const out = resolve(opts.out)
  if (op==='begin') {
    const run = await begin(input,source,out)
    return writeFolder(out,{'run.json':JSON.stringify(run,null,2)+'\n'},'run.json')
  }
  let result
  if (op === 'diff') {
    const [observed,proposal] = await Promise.all(inputs.map(json))
    try { result = diff(input, observed, proposal) }
    catch (error) { if (error instanceof TypeError || error instanceof RangeError) reject(error.message); throw error }
    await publish(out, JSON.stringify(result,null,2)+'\n')
    console.log(out)
    if (!result.ok) reject('Revision blocked. Inspect conflicts in the saved report before changing the project.', 3)
    return
  }
  if (op === 'compare') {
    const choices = treatments(input)
    const plans = choices.map(t => plan(t.scene))
    let audio
    if (opts.audio) {
      const captions = opts.captions && await json(opts.captions)
      let bytes
      try { bytes = await readFile(opts.audio) }
      catch (error) { reject('Cannot read audio. ' + error.message) }
      audio = {src:'data:audio/wav;base64,' + bytes.toString('base64'), captions}
    }
    let page
    try { page = compare(plans, choices.map(t => t.title), audio) }
    catch (error) { if (error instanceof TypeError) reject(error.message); throw error }
    return board(out, page)
  }
  if (op === 'review') {
    const libraryRoot = fileURLToPath(new URL('../library/',import.meta.url))
    const catalog = await json(resolve(libraryRoot, 'arsenal/catalog.json'))
    let files
    try { files = await reviewBoard(input,{root:dirname(resolve(source)),catalog,libraryRoot}) }
    catch (error) { if (error instanceof TypeError) reject(error.message); throw error }
    // A partial comparison or a supplied still remains useful. Never consume
    // the destination with an empty review while the film is rendering.
    if (!JSON.parse(files['review.json']).entries.some(entry=>entry.clip||entry.still))
      reject('No picture available for review. Finish the export or supply a local still, then retry.')
    return writeFolder(out, files, 'index.html')
  }
  if (['findings','critique','recheck','lesson'].includes(op)) {
    if (flags[op].some(key=>!opts[key])) reject(help)
    try {
      if (op==='findings') result=findings(input,await json(opts.checks))
      else if (op==='lesson') result=lesson(input,await json(opts.result),await json(opts.verdict))
      else result=await (op==='critique'?critique:recheck)(input,resolve(opts.frames))
    } catch (error) {
      if (error instanceof TypeError) reject(error.message,error.exitCode)
      if (error.code==='ENOENT') reject('This check needs local ffmpeg and full-size PNGs.',3)
      throw error
    }
    await publish(out,JSON.stringify(result,null,2)+'\n')
    console.log(out)
    if ((op==='recheck' && result.next!=='blind-comparison') || (op==='findings' && !result.pictureComplete))
      reject('Incomplete or conflicting evidence. Open the report and preserve the current version.',3)
    return
  }
  if (op === 'direct') {
    try { result = direct(input) }
    catch (error) { if (error instanceof TypeError) reject(error.message); throw error }
  } else if (op === 'request') {
    if (!opts.note) reject(help)
    let note
    try { note = JSON.parse(await readFile(opts.note, 'utf8')) }
    catch { reject('Cannot read the review request as JSON.') }
    try { result = validateRequest(input, note) }
    catch (error) { if (error instanceof TypeError) reject(error.message,error.exitCode); throw error }
  } else if (op === 'rank') {
    if (input?.schema !== 1) reject('Supply a schema 1 comparison with constraints and treatments.')
    let preferences
    if (opts.preferences) {
      // A JSON parse error can contain a fragment of someone's private note.
      try { preferences = JSON.parse(await readFile(opts.preferences, 'utf8')) }
      catch { reject('Cannot read the local preference file as JSON.') }
    }
    try { result = rank(input.treatments, preferences, input.constraints) }
    catch (error) { if (error instanceof TypeError) reject(error.message); throw error }
  } else if (op === 'select') {
    const id = opts.direction ?? input?.choice?.id
    result = treatments(input).find(t => t.id === id)?.scene
    if (!result) reject('Select a valid treatment with --direction.')
  } else if (op === 'receipt') {
    if (!opts.inspection) reject(help)
    checked(input)
    const first = await json(opts.inspection)
    if (!first?.ok || !first.project || !first.root || !first.proof || !Array.isArray(first.layers) ||
        first.conflicts?.length || !first.layers.every(l=>l && (!l.id || l.fields)))
      reject('A clean detailed inspection is required. Save the result of CRStudio.inspect(root,null,true).')
    const original = compile(plan(input),{root:first.root})
    const tags = new Set(first.layers.map(l=>l.id).filter(Boolean))
    if (original.hash!==first.hash || original.planHash!==first.planHash || original.sceneHash!==first.sceneHash ||
        original.revision!==first.revision || tags.size!==original.layers.length ||
        first.layers.filter(l=>l.id).length!==tags.size || original.layers.some(l=>!tags.has(l.id)))
      reject('The inspection and source scene do not describe the same build.',3)
    result = {...first,scene:input}
  } else if (op === 'plan') {
    checked(input)
    result = plan(input)
  } else {
    // Recompute both preview and native inputs. Never pass through supplied geometry.
    checked(input?.scene)
    const expected = plan(input.scene)
    if (!isDeepStrictEqual(JSON.parse(JSON.stringify(expected)), input))
      reject('Plan is stale. Recreate it from the scene.', 3)
    if (op === 'preview') return board(out, preview(expected))
    if (op === 'sound') {
      const edits = opts.edits && await json(opts.edits)
      let dialogue, mix
      if (opts.dialogue) {
        try { dialogue = await readFile(opts.dialogue) }
        catch (error) { reject('Cannot read dialogue. ' + error.message) }
      }
      try { mix = sound(expected,{dialogue,edits,mute:opts.mute==='yes'}) }
      catch (error) { if (error instanceof TypeError || error instanceof RangeError) reject(error.message); throw error }
      return writeFolder(out,{...mix.files,'cues.json':JSON.stringify(mix.manifest,null,2)+'\n'},'cues.json')
    }
    try { result = compile(expected, opts.root ? {root:opts.root} : {}) }
    catch (error) { if (error instanceof TypeError || error instanceof RangeError) reject(error.message); throw error }
  }
  await publish(out, JSON.stringify(result, null, 2) + '\n')
  console.log(out)
}

main(process.argv.slice(2)).catch(error => {
  if (error.code === 'EEXIST') {
    console.error(process.argv[2]==='checkpoint' ? 'Concurrent update. Resume and inspect. Do not retry a write.' :
      'Output exists. Choose a new file or folder.')
    process.exitCode = 3
  } else {
    console.error(error.message)
    process.exitCode = error.exitCode || 1
  }
})
