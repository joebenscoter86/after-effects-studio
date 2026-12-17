// Offline CR-38 operator tool. Only opaque IDs and media digests reach the player.
// Register the private manifest hash before review. Never accept a new hash at intake.
import {createHash} from 'node:crypto'
import {lstatSync, readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const need = (ok, message) => { if (!ok) throw Error(message) }
const digest = data => createHash('sha256').update(data).digest('hex')

function regular(path, limit = 2e6) {
  const stat = lstatSync(path)
  need(stat.isFile() && stat.nlink === 1 && stat.size > 0 && stat.size <= limit, 'Expected a bounded regular file')
  return readFileSync(path)
}

export function screening(folder, manifest, registration, receipt) {
  const bytes = regular(manifest)
  const hash = digest(bytes)
  const build = registration === 'prepare'
  need(build ? !receipt : registration === hash, 'Use the previously registered manifest')
  const entries = JSON.parse(bytes)
  need(Array.isArray(entries) && entries.length > 0, 'Missing cases')
  const cases = entries.map(({id, sha256}) => {
    need(typeof id === 'string' && /^[0-9a-f]{8}$/.test(id) &&
      typeof sha256 === 'string' && /^[0-9a-f]{64}$/.test(sha256), 'Invalid case identity')
    return {id, sha256}
  })
  const expected = new Set(cases.map(c => c.id + '.mp4'))
  need(expected.size === cases.length && new Set(cases.map(c => c.sha256)).size === cases.length, 'Duplicate case or movie')
  if (!build) expected.add('index.html')
  need(lstatSync(folder).isDirectory() && readdirSync(folder).length === expected.size &&
    readdirSync(folder).every(name => expected.has(name)), 'Unexpected screening inventory')
  for (const c of cases) {
    need(digest(regular(join(folder, c.id + '.mp4'), 100e6)) === c.sha256, 'Changed movie')
  }
  const version = entries[0].protocol ?? 1
  need(entries.every(e => (e.protocol ?? 1) === version) &&
    (version === 4 || (!build && [1, 2, 3].includes(version))), 'Use protocol 4 for all new cases')
  const page = join(folder, 'index.html')
  // Verify archived pages without maintaining a second copy of the player.
  let template = readFileSync(new URL('./critic.html', import.meta.url), 'utf8')
  if (version < 4) {
    template = regular(page).toString().replace(JSON.stringify(cases), '__CASES__')
    const expectedHash = {
      1: 'c51746b6fc82d3c81f1de725c3a20120c02efed78a9b78e3d8c7a5a8d36ba82d',
      2: 'a4bbd25e9cf32cd8af592e631baba6dc512a62b9404f0f5180a3721c98d01c48',
      3: '6e49c1cee07d73aa1f100a21e4cd85fb88d081fc68102a8adbf15d95f5f377cc'
    }[version]
    need(digest(template) === expectedHash, 'Changed legacy player')
  }
  need(template.split('__CASES__').length === 2, 'Invalid player template')
  const html = template.replace('__CASES__', JSON.stringify(cases))
  if (build) writeFileSync(page, html, {flag: 'wx', mode: 0o600})
  need(regular(page).toString() === html, 'Changed player')
  const result = {registration: hash, player: digest(html), count: cases.length}
  if (receipt) {
    const raw = regular(receipt)
    checkResponses(entries, JSON.parse(raw))
    result.responses = digest(raw)
  }
  return result
}

// Checks internal consistency only. A browser receipt cannot prove identity or attention.
export function checkResponses(entries, {schema, responses}) {
  need([1, 2, 3, 4].includes(schema) && entries.every(e => (e.protocol ?? 1) === schema) && Array.isArray(responses) && responses.length === entries.length, 'Incomplete screening')
  let previous = 0
  for (const [i, row] of responses.entries()) {
    const {id, sha256, start, end} = entries[i]
    need(id === row.id && sha256 === row.sha256, 'Case mismatch')
    const {playback: p, firstImpression: first, review: r} = row
    const duration = (end - start) / 30
    need(Number.isFinite(duration) && duration > 0 && p?.ended === true && p.visible === true &&
      p.muted === false && p.volume > 0 && p.volume <= 1 && p.rate === 1 &&
      [p.wallSeconds, p.duration, p.position].every(Number.isFinite) &&
      Math.abs(p.duration - duration) < 0.08 && Math.abs(p.position - p.duration) < 0.08 &&
      p.wallSeconds >= p.duration - 0.08, 'Invalid playback')
    let through = 0
    for (const [a, b] of p.playedRanges) {
      need(Number.isFinite(a) && Number.isFinite(b) && a >= 0 && a <= through + 0.08 &&
        b >= a && b <= p.duration + 0.08, 'Invalid playback range')
      through = Math.max(through, b)
    }
    need(through >= p.duration - 0.08, 'Truncated playback')
    const began = Date.parse(p.startedAt)
    const locked = Date.parse(first?.savedAt)
    const saved = Date.parse(r?.savedAt)
    need(previous <= began && began + 1000 * (p.duration - 0.08) <= locked && locked <= saved, 'Invalid response order')
    previous = saved
    if (schema === 4) {
      need([r.stance, r.subtext].every(x => typeof x === 'string' && x.trim()) &&
        ['supports', 'contrast', 'distorts', 'unresolved'].includes(r.relation) &&
        (r.relation !== 'distorts' || r.decision === 'reject') &&
        (r.relation !== 'unresolved' || r.decision !== 'keep'), 'Missing or inconsistent voice judgment')
    }
    if (schema >= 3) {
      const verdict = new Map([['ready', 'keep'], ['optional', 'keep'], ['blocking', 'reject'], ['unknown', 'abstain']])
      need(verdict.get(r.severity) === r.decision &&
        [r.sound, r.impact, r.polish].every(x => typeof x === 'string' && x.trim()), 'Missing or inconsistent shipping judgment')
    }
    if (schema >= 2) {
      need(['clear', 'unclear', 'unsure'].includes(r.clarity) &&
        [r.meaning, r.craft, r.fit].every(x => typeof x === 'string' && x.trim()), 'Missing craft judgment')
    }
    need(['keep', 'reject', 'abstain'].includes(r.decision) &&
      [first.text, r.reason, r.earliest, r.preserve, r.repair, r.check].every(x => typeof x === 'string' && x.trim()),
      'Incomplete response')
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2)
  need(args.length === 3 || args.length === 4, 'Use folder private-manifest prepare|registered-sha256 [responses]')
  console.log(JSON.stringify(screening(...args)))
}
