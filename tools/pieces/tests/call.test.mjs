// Tests for the local-build caller (tools/pieces/call.mjs). They start the real built server
// (plugin/runtime/dist/index.js) and call tools that need no After Effects; each takes about a second.
//   node --test 'tools/pieces/tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { errorCode, exitCodeFor, parseArgs } from '../call.mjs';
import { SERVER } from '../mcp-client.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const CALL = path.join(ROOT, 'tools', 'pieces', 'call.mjs');
const built = { skip: !fs.existsSync(SERVER) && 'the server is not built (node plugin/scripts/build.mjs)' };
const call = (...args) => spawnSync(process.execPath, [CALL, ...args], { cwd: ROOT, encoding: 'utf8', timeout: 30000 });
const GET_TABLE = '{"action":"get","id":"piece-place-table"}';

test('call: ae_arsenal get prints the entry\'s text, exit 0, and says on stderr how many pictures it left out', built, () => {
  const r = call('ae_arsenal', GET_TABLE);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /world level, runnable code/);
  assert.match(r.stderr, /left out 1 image/);
});

test('call: arguments from a file with @path, and --out writes the text there instead of stdout', built, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pieces-call-'));
  fs.writeFileSync(path.join(dir, 'args.json'), GET_TABLE);
  const out = path.join(dir, 'out.txt');
  const r = call('--out', out, 'ae_arsenal', `@${path.join(dir, 'args.json')}`);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, '');
  assert.match(fs.readFileSync(out, 'utf8'), /world level, runnable code/);
});

test('call: JSON text is printed as it came, so it pipes into JSON.parse', built, () => {
  const r = call('ae_arsenal', '{"action":"jobs"}');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout).ok, true);
});

test('call: bad arguments exit 2 with a usage line, without starting the server', () => {
  for (const args of [[], ['ae_arsenal', '{"action":'], ['ae_arsenal', '[1,2]'], ['ae_arsenal', '"get"'], ['--timeout', 'soon', 'ae_arsenal'], ['ae_arsenal', '@/no/such/args.json']]) {
    const r = call(...args);
    assert.equal(r.status, 2, `${args.join(' ')}: ${r.stderr}`);
    assert.match(r.stderr, /^usage: node tools\/pieces\/call\.mjs/m, args.join(' '));
  }
});

test('call: an unknown tool exits 1 with the server\'s message, promptly (the server is shut down)', built, () => {
  const t0 = Date.now();
  const r = call('ae_no_such_tool', '{}');
  assert.equal(r.status, 1, r.stderr);
  assert.match(r.stderr, /Tool ae_no_such_tool not found/);
  assert.ok(Date.now() - t0 < 15000, `took ${Date.now() - t0} ms`);
});

test('call: a call past --timeout exits 1 and says so, and the server is shut down', built, () => {
  const r = call('--timeout', '0.001', 'ae_arsenal', '{"action":"browse"}');
  assert.equal(r.status, 1, r.stderr);
  assert.match(r.stderr, /did not answer within 0\.001 s/);
});

test('call: exit codes: 0 done, 1 an error, 3 only when the server\'s error code says no After Effects took the call', () => {
  const ok = { content: [{ type: 'text', text: '{"ok":true}' }], isError: false };
  const okFalse = { content: [{ type: 'text', text: '{"ok":false,"error":"x"}' }] };
  const failed = (code, message) => ({ content: [{ type: 'text', text: `[${code}] ${message}` }], structuredContent: { ok: false, error: { code, message } }, isError: true });
  assert.equal(exitCodeFor(ok), 0);
  assert.equal(exitCodeFor(okFalse), 1);
  // an offline tool's own error (ae_arsenal with a bad id) is 1, whether or not After Effects is open
  assert.equal(exitCodeFor(failed('INVALID_ARGS', 'no entry piece-nope')), 1);
  assert.equal(exitCodeFor(failed('TIMEOUT', 'AE never answered')), 1);
  assert.equal(exitCodeFor(failed('NO_INSTANCE', 'no running After Effects instance')), 3);
  assert.equal(exitCodeFor(failed('AE_NOT_FOUND', 'After Effects is not installed')), 3);
  // the code is also read from the text alone: the "[CODE]" line, or a JSON envelope
  assert.equal(errorCode({ content: [{ type: 'text', text: '[NO_INSTANCE] none' }], isError: true }), 'NO_INSTANCE');
  assert.equal(errorCode({ content: [{ type: 'text', text: '{"ok":false,"error":{"code":"AE_NOT_FOUND"}}' }] }), 'AE_NOT_FOUND');
  assert.equal(errorCode(okFalse), undefined);
});

test('call: a real offline-tool error (ae_arsenal get of an unknown id) exits 1 with the server\'s words', built, () => {
  const r = call('ae_arsenal', '{"action":"get","id":"piece-no-such-piece"}');
  assert.equal(r.status, 1, r.stderr);
  assert.doesNotMatch(r.stderr, /After Effects is not open|could take the call/);
});

test('call: parseArgs reads the tool, the arguments and the flags', () => {
  assert.deepEqual(parseArgs(['ae_arsenal']), { tool: 'ae_arsenal', args: {}, out: null, timeout: 600 });
  assert.deepEqual(parseArgs(['--timeout', '30', 'ae_x', '{"a":[1]}', '--out', 'r.txt']), { tool: 'ae_x', args: { a: [1] }, out: 'r.txt', timeout: 30 });
  assert.throws(() => parseArgs(['a', '{}', 'extra']), /one tool/);
});
