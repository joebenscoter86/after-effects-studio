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
import { errorCode, exitCodeFor, firstSentence, imageExtension, leftOutLine, parseArgs, refusal, saveImages, unknownKeys } from '../call.mjs';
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

test('call: run as a script from a path that holds a space (a symlinked checkout), it still runs', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pieces call '));
  try {
    fs.symlinkSync(path.join(ROOT, 'tools', 'pieces'), path.join(dir, 'pieces'), 'dir');
    // --preserve-symlinks-main keeps the path as given, so import.meta.url holds the space, URL-encoded (%20)
    for (const flags of [[], ['--preserve-symlinks-main']]) {
      const r = spawnSync(process.execPath, [...flags, path.join(dir, 'pieces', 'call.mjs')], { cwd: ROOT, encoding: 'utf8', timeout: 30000 });
      assert.equal(r.status, 2, `${flags.join(' ')}: ${r.stderr}`);
      assert.match(r.stderr, /^usage: node tools\/pieces\/call\.mjs/m, flags.join(' '));
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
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
  assert.deepEqual(parseArgs(['ae_arsenal']), { tool: 'ae_arsenal', args: {}, out: null, timeout: 600, images: null, list: false, describe: false });
  assert.deepEqual(parseArgs(['--timeout', '30', 'ae_x', '{"a":[1]}', '--out', 'r.txt']), { tool: 'ae_x', args: { a: [1] }, out: 'r.txt', timeout: 30, images: null, list: false, describe: false });
  assert.throws(() => parseArgs(['a', '{}', 'extra']), /one tool/);
});

// ---------- what a tool takes, and keeping what it returns (Task 17b A) ----------

test('call: parseArgs reads --list, --describe and --images', () => {
  assert.deepEqual(parseArgs(['--list']), { tool: null, args: {}, out: null, timeout: 600, images: null, list: true, describe: false });
  assert.deepEqual(parseArgs(['ae_library', '--describe']), { tool: 'ae_library', args: {}, out: null, timeout: 600, images: null, list: false, describe: true });
  assert.equal(parseArgs(['--images', 'stills', 'ae_arsenal', GET_TABLE]).images, 'stills');
  assert.throws(() => parseArgs(['--list', 'ae_library']), /--list takes no tool/);
  assert.throws(() => parseArgs(['--describe']), /no tool name/);
  assert.throws(() => parseArgs(['ae_library', '--describe', '{}']), /--describe takes no argument object/);
  assert.throws(() => parseArgs(['ae_library', '--images']), /--images needs a directory/);
});

test('call: unknownKeys names the top-level keys a schema does not have; a schema that allows more refuses none', () => {
  const schema = { type: 'object', properties: { compNameOrId: {}, from: {}, to: {} } };
  assert.deepEqual(unknownKeys(schema, { compNameOrId: 'A', start: 1, end: 2 }), ['start', 'end']);
  assert.deepEqual(unknownKeys(schema, { compNameOrId: 'A', from: 1 }), []);
  assert.deepEqual(unknownKeys(schema, {}), []);
  assert.deepEqual(unknownKeys({ ...schema, additionalProperties: true }, { start: 1 }), []);
  assert.deepEqual(unknownKeys({ ...schema, additionalProperties: { type: 'number' } }, { start: 1 }), []);
  assert.deepEqual(unknownKeys({ ...schema, additionalProperties: false }, { start: 1 }), ['start']);
  assert.deepEqual(unknownKeys({ type: 'object' }, { x: 1 }), ['x']);
  const message = refusal('ae_check_comp', schema, ['start', 'end']);
  assert.match(message, /ae_check_comp has no argument start, end/);
  assert.match(message, /it takes: compNameOrId, from, to/);
});

test('call: firstSentence stops at the first full stop that ends a sentence', () => {
  assert.equal(firstSentence('Render one or more frames to PNG. Use to visually verify edits.'), 'Render one or more frames to PNG.');
  assert.equal(firstSentence('Full layer info: keyframes (incl. interpolation names). layerIndex is 1-based.'), 'Full layer info: keyframes (incl. interpolation names).');
  assert.equal(firstSentence('No full stop at all'), 'No full stop at all');
});

test('call: saveImages writes <tool>-<n>.<ext> from 1, makes the directory, and numbers on from what is there', () => {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pieces-images-')), 'made', 'here');
  const png = { type: 'image', mimeType: 'image/png', data: Buffer.from('png1').toString('base64') };
  const jpg = { type: 'image', mimeType: 'image/jpeg', data: Buffer.from('jpg2').toString('base64') };
  const first = saveImages(dir, 'ae_arsenal', [png, jpg]);
  assert.deepEqual(first.map((f) => path.basename(f)), ['ae_arsenal-1.png', 'ae_arsenal-2.jpg']);
  assert.equal(fs.readFileSync(first[1], 'utf8'), 'jpg2');
  // a second call into the same directory does not overwrite the first's pictures
  const second = saveImages(dir, 'ae_arsenal', [jpg]);
  assert.deepEqual(second.map((f) => path.basename(f)), ['ae_arsenal-3.jpg']);
  assert.equal(fs.readFileSync(first[0], 'utf8'), 'png1');
  // another tool counts its own pictures
  assert.deepEqual(saveImages(dir, 'ae_render_frame', [png]).map((f) => path.basename(f)), ['ae_render_frame-1.png']);
  // a tool name cannot lead a file out of the directory
  for (const f of saveImages(dir, '../../escape', [png])) assert.equal(path.dirname(f), path.resolve(dir));
  assert.equal(imageExtension('image/webp'), 'webp');
  assert.equal(imageExtension('image/svg+xml'), 'svg');
  assert.equal(imageExtension(undefined), 'bin');
});

test('call: leftOutLine counts the pictures and says --images keeps them', () => {
  assert.equal(leftOutLine(1), 'left out 1 image part; --images <dir> keeps them');
  assert.equal(leftOutLine(3), 'left out 3 image parts; --images <dir> keeps them');
});

test('call: --list prints every tool with the first sentence of its description, exit 0', built, () => {
  const r = call('--list');
  assert.equal(r.status, 0, r.stderr);
  const lines = r.stdout.trim().split('\n');
  assert.ok(lines.length >= 14, `${lines.length} tools`);
  assert.ok(lines.some((l) => /^ae_render_frame: Render one or more frames to PNG\.$/.test(l)), r.stdout);
  assert.ok(lines.some((l) => l.startsWith('ae_library: ')), r.stdout);
});

test('call: <tool> --describe prints the description, then the input schema as JSON, without calling the tool', built, () => {
  const r = call('ae_library', '--describe');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^ae_library: Read the bundled/);
  const schema = JSON.parse(r.stdout.slice(r.stdout.indexOf('\n{') + 1));
  assert.ok(schema.properties.document && schema.properties.section, r.stdout);
  const none = call('ae_no_such_tool', '--describe');
  assert.equal(none.status, 1, none.stderr);
  assert.match(none.stderr, /Tool ae_no_such_tool not found/);
});

test('call: an argument the tool does not take exits 2 before the call, naming it and the keys the tool takes', built, () => {
  // ae_library is offline, so a broken refusal calls it and fails here rather than reaching After Effects
  const r = call('ae_library', '{"documnet":"place-and-flight"}');
  assert.equal(r.status, 2, r.stderr);
  assert.match(r.stderr, /ae_library has no argument documnet/);
  assert.match(r.stderr, /it takes: document, query, section/);
  assert.equal(r.stdout, '');
});

test('call: --images keeps the arsenal\'s still as a file and prints its path on stderr', built, () => {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pieces-call-images-')), 'stills');
  const r = call('--images', dir, 'ae_arsenal', GET_TABLE);
  assert.equal(r.status, 0, r.stderr);
  const file = path.join(dir, 'ae_arsenal-1.jpg');
  assert.match(r.stderr, new RegExp(`wrote ${file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
  assert.equal(fs.readFileSync(file).subarray(0, 2).toString('hex'), 'ffd8');
  assert.doesNotMatch(r.stderr, /left out/);
});

test('call: without --images, the left-out line says how to keep the pictures', built, () => {
  const r = call('ae_arsenal', GET_TABLE);
  assert.match(r.stderr, /left out 1 image part; --images <dir> keeps them/);
});
