/**
 * One-command development backend: starts the embedded Postgres, waits for it to accept
 * connections, then starts the API server (watch mode). Ctrl+C stops both.
 *
 *   npm run dev:stack
 */

import { spawn, type ChildProcess } from 'node:child_process';
import { connect } from 'node:net';

const DB_PORT = 5433;
const isWindows = process.platform === 'win32';

function run(args: readonly string[]): ChildProcess {
  return spawn('npx', [...args], { stdio: 'inherit', shell: isWindows, cwd: process.cwd() });
}

function portOpen(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = connect({ port, host: '127.0.0.1' });
    socket.once('connect', () => { socket.destroy(); resolve(true); });
    socket.once('error', () => resolve(false));
    socket.setTimeout(1000, () => { socket.destroy(); resolve(false); });
  });
}

async function waitForPort(port: number, timeoutMs: number): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await portOpen(port)) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Port ${port} did not open within ${timeoutMs / 1000}s`);
}

const children: ChildProcess[] = [];

function shutdown(code: number): void {
  for (const child of children) {
    if (!child.killed) child.kill();
  }
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

(async () => {
  console.log('[dev-stack] starting embedded Postgres…');
  const db = run(['tsx', 'scripts/dev-db.ts']);
  children.push(db);
  db.on('exit', (code) => {
    console.error(`[dev-stack] database exited (code ${code ?? '?'}) — stopping.`);
    shutdown(code ?? 1);
  });

  await waitForPort(DB_PORT, 120_000);
  console.log('[dev-stack] database ready — starting API server…');

  const api = run(['tsx', 'watch', 'server.ts']);
  children.push(api);
  api.on('exit', (code) => {
    console.error(`[dev-stack] API exited (code ${code ?? '?'}) — stopping.`);
    shutdown(code ?? 1);
  });
})().catch((error) => {
  console.error('[dev-stack]', error instanceof Error ? error.message : error);
  shutdown(1);
});
