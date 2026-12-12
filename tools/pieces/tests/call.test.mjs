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
import { exitCodeFor, parseArgs } from '../call.mjs';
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

test('call: exit codes: 0 done, 1 an error, 3 a known tool failed with After Effects not open', () => {
  const ok = { content: [{ type: 'text', text: '{"ok":true}' }], isError: false };
  const err = { content: [{ type: 'text', text: '{"ok":false,"error":"x"}' }], isError: true };
  const okFalse = { content: [{ type: 'text', text: '{"ok":false,"error":"x"}' }] };
  assert.equal(exitCodeFor(ok, { known: true, aeOpen: false }), 0);
  assert.equal(exitCodeFor(err, { known: true, aeOpen: true }), 1);
  assert.equal(exitCodeFor(okFalse, { known: true, aeOpen: true }), 1);
  assert.equal(exitCodeFor(err, { known: true, aeOpen: false }), 3);
  assert.equal(exitCodeFor(err, { known: false, aeOpen: false }), 1);
});

test('call: parseArgs reads the tool, the arguments and the flags', () => {
  assert.deepEqual(parseArgs(['ae_arsenal']), { tool: 'ae_arsenal', args: {}, out: null, timeout: 600 });
  assert.deepEqual(parseArgs(['--timeout', '30', 'ae_x', '{"a":[1]}', '--out', 'r.txt']), { tool: 'ae_x', args: { a: [1] }, out: 'r.txt', timeout: 30 });
  assert.throws(() => parseArgs(['a', '{}', 'extra']), /one tool/);
});
