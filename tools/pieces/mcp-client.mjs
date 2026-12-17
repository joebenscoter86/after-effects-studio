// The client for this worktree's built server (plugin/runtime/dist/index.js), shared by the pieces check (check.mjs) and
// the one-tool caller (call.mjs): it starts the server over stdio with the runtime's own MCP SDK, and always shuts the
// child down again. Also how both tell that After Effects is not open, and how they read a tool's JSON reply.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SERVER = path.join(ROOT, 'plugin', 'runtime', 'dist', 'index.js');

/** Whether After Effects is running. macOS and Windows; elsewhere it cannot be open, so false. */
export function aeRunning(platform = process.platform) {
  if (platform === 'darwin') return spawnSync('pgrep', ['-x', 'After Effects']).status === 0;
  if (platform === 'win32') return /AfterFX\.exe/i.test(spawnSync('tasklist', ['/FI', 'IMAGENAME eq AfterFX.exe'], { encoding: 'utf8' }).stdout || '');
  return false;
}

/** The JSON a tool call returned (its first text part), or an error with the server's words. */
export function payload(res) {
  const text = (res.content || []).find((x) => x.type === 'text')?.text ?? '';
  let j; try { j = JSON.parse(text); } catch { throw new Error(text || 'no reply'); }
  if (res.isError || j.ok === false) throw new Error(j.error?.message || j.error || j.message || text);
  return j;
}

/**
 * Starts the built server and connects to it. `env` is added to this process's environment for the child.
 * Returns the SDK client and close(), which closes the connection and makes sure the child has exited.
 */
export async function connect(name, env = {}) {
  const require = createRequire(path.join(ROOT, 'plugin', 'runtime', 'package.json'));
  const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
  const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');
  const client = new Client({ name, version: '1' });
  const transport = new StdioClientTransport({
    command: process.execPath, args: [SERVER], cwd: path.dirname(path.dirname(SERVER)),
    env: { ...process.env, ...env }, stderr: 'ignore',
  });
  // The SDK's close ends the child's stdin, then sends SIGTERM and SIGKILL if it has not exited within 2 s of each.
  const close = async () => {
    try { await client.close(); } catch { /* already closed */ }
    try { await transport.close(); } catch { /* a no-op once the child is gone */ }
  };
  try {
    await client.connect(transport);
  } catch (e) {
    await close(); throw e;
  }
  return { client, close };
}
