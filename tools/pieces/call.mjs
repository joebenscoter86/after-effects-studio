// Calls one tool of this worktree's built server (plugin/runtime/dist/index.js), not an installed plugin's.
//
//   node tools/pieces/call.mjs [--out <file>] [--images <dir>] [--timeout <seconds>] <tool name> ['<json object>' | @args.json]
//   node tools/pieces/call.mjs <tool name> --describe
//   node tools/pieces/call.mjs --list
//
//   node tools/pieces/call.mjs ae_arsenal '{"action":"get","id":"piece-place-table"}'
//   node tools/pieces/call.mjs --images /tmp/stills ae_arsenal '{"action":"browse","level":"world"}'
//   node tools/pieces/call.mjs --out /tmp/report.txt ae_check_comp @/tmp/check-args.json
//
// It prints the text parts of the result in order, as they came (a JSON reply is not re-formatted, so it pipes into
// another program). --out writes that text to a file instead. Image parts are left out, and one stderr line says how
// many and that --images keeps them; with --images <dir> each is written to <dir>/<tool>-<n>.<ext> (n from 1, the
// extension from the part's MIME type, the directory made if missing) and its path printed on stderr. n goes on from
// the highest <tool>-<n> already in the directory, so a second call into the same directory adds pictures and never
// overwrites the first call's; a file is never written outside the directory given.
// The arguments are a JSON object, given inline or read from a file with @path; none means {}. Before the call, the
// object's top-level keys are checked against the tool's own input schema from the server's tool list: a key the
// schema does not name is refused (exit 2) with the keys the tool takes, because the server would drop it silently and
// run the call without it. A schema that allows other keys (additionalProperties true, or a schema for them) is not
// checked; the server's schemas leave additionalProperties unset and drop the keys they do not name, so they are.
// --list prints every tool's name and the first sentence of its description, one per line; <tool> --describe prints
// the tool's description, then its input schema as JSON, and does not call the tool. Neither needs After Effects.
// --timeout (default 600) bounds the call; the server is shut down however the call ends. The child gets this
// process's environment, so AE_MCP_ENABLE_EVAL=1 in front of the command enables eval.run as check.mjs does.
//
// Exit codes: 0 the result was printed (and for --list and --describe, the listing or the description); 1 the tool
// returned an error (its text on stderr), or the tool is unknown (also for --describe), or the call timed out; 2 bad
// arguments (a usage line), an argument key the tool's schema does not have (named on stderr, the tool not called), or
// the server is not built; 3 the tool failed because no After Effects could take the call (the server's error code
// AE_NOT_FOUND or NO_INSTANCE, plugin/runtime/src/errors.ts).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { aeRunning, connect, SERVER } from './mcp-client.mjs';

/** The server's error codes for a call no After Effects could take: none found on this machine, or none running to reach. */
export const NO_AE_CODES = ['AE_NOT_FOUND', 'NO_INSTANCE'];

const USAGE = [
  "usage: node tools/pieces/call.mjs [--out <file>] [--images <dir>] [--timeout <seconds>] <tool name> ['<json object>' | @args.json]",
  '       node tools/pieces/call.mjs <tool name> --describe   (its description and input schema; the tool is not called)',
  '       node tools/pieces/call.mjs --list                   (every tool and the first sentence of its description)',
  '  --images <dir> writes each picture to <dir>/<tool>-<n>.<ext>, n numbered on from those already there, so nothing is overwritten',
].join('\n');
const DEFAULT_TIMEOUT = 600;

/** The tool, its arguments, --out, --images, --timeout, --list and --describe from the command line; throws with what is wrong. */
export function parseArgs(argv) {
  const rest = []; let out = null; let images = null; let timeout = DEFAULT_TIMEOUT; let list = false; let describe = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out') {
      out = argv[++i];
      if (!out) throw new Error('--out needs a file');
    } else if (argv[i] === '--images') {
      images = argv[++i];
      if (!images) throw new Error('--images needs a directory');
    } else if (argv[i] === '--timeout') {
      timeout = Number(argv[++i]);
      if (!(timeout > 0)) throw new Error('--timeout needs a number of seconds above 0');
    } else if (argv[i] === '--list') list = true;
    else if (argv[i] === '--describe') describe = true;
    else rest.push(argv[i]);
  }
  if (list) {
    if (rest.length || describe) throw new Error('--list takes no tool name or arguments');
    return { tool: null, args: {}, out, timeout, images, list, describe };
  }
  if (describe && rest.length > 1) throw new Error('--describe takes no argument object');
  if (rest.length < 1 || rest.length > 2) throw new Error(rest.length ? 'one tool name and at most one argument object' : 'no tool name');
  const [tool, raw = '{}'] = rest;
  let text = raw;
  if (raw.startsWith('@')) {
    try { text = fs.readFileSync(raw.slice(1), 'utf8'); } catch (e) { throw new Error(`cannot read ${raw.slice(1)}: ${e.code || e.message}`); }
  }
  let args;
  try { args = JSON.parse(text); } catch (e) { throw new Error(`the arguments are not JSON: ${e.message}`); }
  if (args === null || typeof args !== 'object' || Array.isArray(args)) throw new Error('the arguments must be a JSON object');
  return { tool, args, out, timeout, images, list, describe };
}

/**
 * The top-level keys of args that the tool's input schema does not name, in the order given; none when the schema
 * allows other keys (additionalProperties true or a schema). An unset additionalProperties counts as not allowing
 * them: the server's schemas leave it unset and its argument parser drops the keys they do not name.
 */
export function unknownKeys(schema, args) {
  const extra = schema?.additionalProperties;
  if (extra === true || (extra && typeof extra === 'object')) return [];
  const known = new Set(Object.keys(schema?.properties ?? {}));
  return Object.keys(args).filter((k) => !known.has(k));
}

/** The refusal for unknown keys: which keys, and the keys the tool takes. */
export function refusal(tool, schema, unknown) {
  const known = Object.keys(schema?.properties ?? {});
  return `${tool} has no argument ${unknown.join(', ')}; it takes: ${known.length ? known.join(', ') : 'no arguments'} (node tools/pieces/call.mjs ${tool} --describe shows what each means)`;
}

/** A description's first sentence: up to the first full stop followed by a space or the end, not one ending an abbreviation (incl., e.g.). */
export function firstSentence(description) {
  const text = String(description ?? '').trim().replace(/\s+/g, ' ');
  for (const m of text.matchAll(/[.!?](?= |$)/g)) {
    const word = /(\S*)$/.exec(text.slice(0, m.index))[1].replace(/^\(/, '').toLowerCase();
    if (!ABBREVIATIONS.has(word)) return text.slice(0, m.index + 1);
  }
  return text;
}
const ABBREVIATIONS = new Set(['incl', 'e.g', 'i.e', 'etc', 'vs', 'cf', 'approx']);

/** A picture's file extension from its MIME type: jpeg as jpg, svg+xml as svg, bin when there is none. */
export function imageExtension(mimeType) {
  const sub = /^image\/([a-z0-9.+-]+)$/i.exec(mimeType ?? '')?.[1]?.toLowerCase();
  if (!sub) return 'bin';
  if (sub === 'jpeg') return 'jpg';
  return sub.replace(/\+.*$/, '').replace(/[^a-z0-9]/g, '') || 'bin';
}

/**
 * Writes each image part to <dir>/<tool>-<n>.<ext>, n going on from the highest <tool>-<n> already in dir (from 1 in a
 * new one), and returns the paths. The directory is made if missing; a file is opened exclusively, so nothing that is
 * there is overwritten, and a tool name that is not a plain file name is made one, so nothing lands outside dir.
 */
export function saveImages(dir, tool, parts) {
  const base = path.resolve(dir);
  fs.mkdirSync(base, { recursive: true });
  const stem = String(tool).replace(/[^A-Za-z0-9_-]/g, '_');
  const taken = new RegExp(`^${stem}-(\\d+)\\.`);
  let n = Math.max(0, ...fs.readdirSync(base).map((f) => Number(taken.exec(f)?.[1] ?? 0)));
  return parts.map((part) => {
    for (;;) {
      const file = path.join(base, `${stem}-${++n}.${imageExtension(part.mimeType)}`);
      if (path.dirname(file) !== base) throw new Error(`refused to write ${file}: it is outside ${base}`);
      try { fs.writeFileSync(file, Buffer.from(part.data ?? '', 'base64'), { flag: 'wx' }); return file; } catch (e) { if (e.code !== 'EEXIST') throw e; }
    }
  });
}

/** The stderr line for pictures left out of the output. */
export const leftOutLine = (n) => `left out ${n} image part${n === 1 ? '' : 's'}; --images <dir> keeps them`;

/** Every tool the server lists, across pages. */
async function listTools(client) {
  const tools = []; let cursor;
  do { const page = await client.listTools(cursor ? { cursor } : undefined); tools.push(...page.tools); cursor = page.nextCursor; } while (cursor);
  return tools;
}

/** Whether a tool result is an error: flagged by the server, or a JSON reply with ok false. */
function isError(res) {
  if (res.isError) return true;
  const text = (res.content || []).find((x) => x.type === 'text')?.text;
  try { return JSON.parse(text).ok === false; } catch { return false; }
}

/**
 * The error code in a failed result's envelope ({ ok: false, error: { code } }): from structuredContent, from a JSON
 * text part, or from the "[CODE] message" first line errorResult writes. Undefined when there is none.
 */
export function errorCode(res) {
  const fromEnvelope = (j) => (j && typeof j.error === 'object' && j.error ? j.error.code : undefined);
  const sc = fromEnvelope(res.structuredContent);
  if (sc) return sc;
  const text = (res.content || []).find((x) => x.type === 'text')?.text ?? '';
  try { const j = fromEnvelope(JSON.parse(text)); if (j) return j; } catch { /* not JSON */ }
  return /^\[([A-Z_]+)\]/.exec(text)?.[1];
}

/** The exit code for a result: 0, 1 for an error, 3 when the server says no After Effects could take the call. */
export function exitCodeFor(res) {
  if (!isError(res)) return 0;
  return NO_AE_CODES.includes(errorCode(res)) ? 3 : 1;
}

const textOf = (res) => (res.content || []).filter((x) => x.type === 'text').map((x) => x.text).join('\n');

async function main(argv) {
  let a;
  try { a = parseArgs(argv); } catch (e) { console.error(`${e.message}\n${USAGE}`); return 2; }
  if (!fs.existsSync(SERVER)) { console.error('The server is not built: run `node plugin/scripts/build.mjs` first.'); return 2; }

  const { client, close } = await connect('pieces-call');
  let timer;
  try {
    const ms = a.timeout * 1000;
    // The SDK is given the same bound (timeout, maxTotalTimeout below); this local timer is the one that reports, in
    // these words, because it also covers the tool list, which the SDK call does not.
    const timedOut = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`${a.list ? 'the tool list' : a.tool} did not answer within ${a.timeout} s`)), ms); });
    const tools = await Promise.race([listTools(client), timedOut]);
    if (a.list) {
      process.stdout.write(tools.map((t) => `${t.name}: ${firstSentence(t.description)}\n`).join(''));
      return 0;
    }
    const tool = tools.find((t) => t.name === a.tool);
    if (a.describe) {
      if (!tool) { console.error(`Tool ${a.tool} not found; node tools/pieces/call.mjs --list names the tools`); return 1; }
      process.stdout.write(`${tool.name}: ${tool.description ?? ''}\n${JSON.stringify(tool.inputSchema ?? {}, null, 2)}\n`);
      return 0;
    }
    // An unknown tool goes on to the server, which says so in its own words.
    const unknown = tool ? unknownKeys(tool.inputSchema, a.args) : [];
    if (unknown.length) { console.error(refusal(a.tool, tool.inputSchema, unknown)); return 2; }
    const res = await Promise.race([client.callTool({ name: a.tool, arguments: a.args }, undefined, { timeout: ms, maxTotalTimeout: ms }), timedOut]);
    const code = exitCodeFor(res);
    const text = textOf(res);
    const images = (res.content || []).filter((x) => x.type === 'image');
    if (code === 3) {
      const why = aeRunning() ? 'no running After Effects could take the call' : 'After Effects is not open';
      console.error(`${why}; ${a.tool} needs it. Open it (or close its dialog) and call again.\n${text}`);
    } else if (code === 1) {
      console.error(text || `${a.tool} returned an error with no text`);
    } else {
      const printed = text.endsWith('\n') ? text : `${text}\n`;
      if (a.out) { fs.writeFileSync(a.out, printed); console.error(`wrote ${printed.length} characters to ${a.out}`); } else process.stdout.write(printed);
    }
    if (images.length && a.images) for (const file of saveImages(a.images, a.tool, images)) console.error(`wrote ${file}`);
    else if (images.length) console.error(leftOutLine(images.length));
    return code;
  } catch (e) {
    // A thrown error, a protocol-level McpError included, is never a result with an error code, so it exits 1, not 3,
    // even when After Effects is closed: only a tool's own result says no After Effects could take the call.
    console.error(e.message);
    return 1;
  } finally {
    clearTimeout(timer);
    await close();
  }
}

// Run as a script: compared as paths, not as a URL built by hand, so a checkout whose path holds a space (which the
// URL encodes) still runs; both sides real paths, so a symlinked path runs too.
const realOf = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realOf(path.resolve(process.argv[1])) === realOf(fileURLToPath(import.meta.url))) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (e) => { console.error(e.stack || e.message); process.exitCode = 1; });
}
