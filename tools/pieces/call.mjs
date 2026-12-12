// Calls one tool of this worktree's built server (plugin/runtime/dist/index.js), not an installed plugin's.
//
//   node tools/pieces/call.mjs [--out <file>] [--timeout <seconds>] <tool name> ['<json object>' | @args.json]
//
//   node tools/pieces/call.mjs ae_arsenal '{"action":"get","id":"piece-place-table"}'
//   node tools/pieces/call.mjs --out /tmp/report.txt ae_check_comp @/tmp/check-args.json
//
// It prints the text parts of the result in order, as they came (a JSON reply is not re-formatted, so it pipes into
// another program); image parts are left out and counted on stderr. --out writes that text to a file instead.
// The arguments are a JSON object, given inline or read from a file with @path; none means {}. --timeout (default 600)
// bounds the call; the server is shut down however the call ends. The child gets this process's environment, so
// AE_MCP_ENABLE_EVAL=1 in front of the command enables eval.run as check.mjs does.
//
// Exit codes: 0 the result was printed; 1 the tool returned an error (its text on stderr), or the tool is unknown, or
// the call timed out; 2 bad arguments (a usage line), or the server is not built; 3 the tool failed because no
// After Effects could take the call (the server's error code AE_NOT_FOUND or NO_INSTANCE, plugin/runtime/src/errors.ts).
import fs from 'node:fs';
import { aeRunning, connect, SERVER } from './mcp-client.mjs';

/** The server's error codes for a call no After Effects could take: none found on this machine, or none running to reach. */
export const NO_AE_CODES = ['AE_NOT_FOUND', 'NO_INSTANCE'];

const USAGE = "usage: node tools/pieces/call.mjs [--out <file>] [--timeout <seconds>] <tool name> ['<json object>' | @args.json]";
const DEFAULT_TIMEOUT = 600;

/** The tool, its arguments, --out and --timeout from the command line; throws with what is wrong. */
export function parseArgs(argv) {
  const rest = []; let out = null; let timeout = DEFAULT_TIMEOUT;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out') {
      out = argv[++i];
      if (!out) throw new Error('--out needs a file');
    } else if (argv[i] === '--timeout') {
      timeout = Number(argv[++i]);
      if (!(timeout > 0)) throw new Error('--timeout needs a number of seconds above 0');
    } else rest.push(argv[i]);
  }
  if (rest.length < 1 || rest.length > 2) throw new Error(rest.length ? 'one tool name and at most one argument object' : 'no tool name');
  const [tool, raw = '{}'] = rest;
  let text = raw;
  if (raw.startsWith('@')) {
    try { text = fs.readFileSync(raw.slice(1), 'utf8'); } catch (e) { throw new Error(`cannot read ${raw.slice(1)}: ${e.code || e.message}`); }
  }
  let args;
  try { args = JSON.parse(text); } catch (e) { throw new Error(`the arguments are not JSON: ${e.message}`); }
  if (args === null || typeof args !== 'object' || Array.isArray(args)) throw new Error('the arguments must be a JSON object');
  return { tool, args, out, timeout };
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
    const timedOut = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`${a.tool} did not answer within ${a.timeout} s`)), ms); });
    const res = await Promise.race([client.callTool({ name: a.tool, arguments: a.args }, undefined, { timeout: ms, maxTotalTimeout: ms }), timedOut]);
    const code = exitCodeFor(res);
    const text = textOf(res);
    const images = (res.content || []).filter((x) => x.type === 'image').length;
    if (code === 3) {
      const why = aeRunning() ? 'no running After Effects could take the call' : 'After Effects is not open';
      console.error(`${why}; ${a.tool} needs it. Open it (or close its dialog) and call again.\n${text}`);
    } else if (code === 1) {
      console.error(text || `${a.tool} returned an error with no text`);
    } else {
      const printed = text.endsWith('\n') ? text : `${text}\n`;
      if (a.out) { fs.writeFileSync(a.out, printed); console.error(`wrote ${printed.length} characters to ${a.out}`); } else process.stdout.write(printed);
    }
    if (images) console.error(`left out ${images} image part${images === 1 ? '' : 's'}`);
    return code;
  } catch (e) {
    console.error(e.message);
    return 1;
  } finally {
    clearTimeout(timer);
    await close();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (e) => { console.error(e.stack || e.message); process.exitCode = 1; });
}
