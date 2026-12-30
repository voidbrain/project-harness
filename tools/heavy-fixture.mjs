// What the tests of the dispatcher (core/tools/heavy.mjs) share: a line of its own for each test, runs, and what is left
// of one that was killed.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const tool = resolve('core/tools/heavy.mjs');
export const folder = (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness heavy '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};
export const env = (dir) => ({
  ...process.env,
  HARNESS_HEAVY_LOCK: join(dir, 'lock'),
  HARNESS_HEAVY: '',
  CI: '',
  GITHUB_ACTIONS: '',
});
export const node = (code) => [process.execPath, '-e', code];
export const start = (dir, command, more = {}) => {
  const child = spawn(process.execPath, [tool, '--', ...command], { env: { ...env(dir), ...more } });
  let said = '';
  child.stderr.on('data', (d) => (said += d));
  child.ended = new Promise((done) => child.on('exit', done));
  child.said = () => said;
  return child;
};
export const until = async (what, ms = 15_000) => {
  for (const end = Date.now() + ms; Date.now() < end; await new Promise((d) => setTimeout(d, 50))) if (what()) return;
  assert.fail(`did not happen: ${what}`);
};
export const write = (path, text) => `require('fs').appendFileSync(${JSON.stringify(path)},${JSON.stringify(text)});`;
export const said = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : '');
// F-173-T26, the leftovers of the second reader of 18.0.0. SECONDS is how long a run may be silent.
export const quick = { HARNESS_HEAVY_SILENT_SECONDS: '1' };
export const forever = (path) =>
  node(`require('fs').writeFileSync(${JSON.stringify(path)},String(process.pid));setInterval(()=>{},1000)`);
// one that ended under a parent that stands still is still listed, as a zombie
export const gone = (pid) =>
  /^(Z.*)?$/.test(spawnSync('ps', ['-o', 'stat=', '-p', String(pid)], { encoding: 'utf8' }).stdout.trim());
/** Ends a dispatcher and what it started, also when the test fails. The number is read while its file is there. */
export const killed = (t, child, path) => {
  let pid = 0;
  const look = setInterval(() => (pid ||= Number(said(path))), 50);
  t.after(() => {
    clearInterval(look);
    child.kill('SIGKILL');
    try {
      if (pid > 1) process.kill(-pid, 'SIGKILL'); // -0 would be this test's own group
    } catch {
      /* it has ended */
    }
  });
};
// The second reader of 18.0.1.
/** A run past its limit whose dispatcher was killed: what `worker` started still works, and the file says `more`. */
export const left = async (t, dir, worker, more, place = 'now') => {
  const pid = join(dir, 'pid'),
    now = join(dir, 'lock', place);
  const since = new Date().toISOString();
  const child = spawn(process.execPath, worker(pid).slice(1), { detached: true, stdio: 'ignore' });
  killed(t, child, pid);
  await until(() => said(pid));
  const started = spawnSync('ps', ['-o', 'lstart=', '-p', String(child.pid)], {
    encoding: 'utf8',
    env: { ...process.env, LC_ALL: 'C', TZ: 'UTC' },
  }).stdout.trim();
  mkdirSync(now, { recursive: true });
  const run = { pid: 2 ** 30, command: 'gone', key: 'k', since, until: Date.now() - 1, group: child.pid, started };
  writeFileSync(join(now, 'run.json'), JSON.stringify({ ...run, ...more }));
  return child;
};
/** A machine whose busy part and free memory (both in %) the test says. */
export const machine = (dir, busy, memory) => {
  const os = join(dir, 'os.mjs');
  writeFileSync(
    os,
    `import os from 'node:os'; import { syncBuiltinESMExports } from 'node:module';
let n = 0; os.cpus = () => [{ times: { idle: ++n * (100 - ${busy}), user: n * ${busy} } }]; syncBuiltinESMExports();`,
  );
  const bin = join(dir, 'bin');
  mkdirSync(bin, { recursive: true });
  writeFileSync(join(bin, 'sysctl'), `#!/bin/sh\necho ${memory}\n`, { mode: 0o755 });
  return {
    NODE_OPTIONS: `--import=${pathToFileURL(os).href}`,
    PATH: `${bin}:${process.env.PATH}`,
    NODE_TEST_CONTEXT: undefined,
  };
};
export const small = (dir, name, code) => {
  const file = join(dir, `${name}.test.mjs`);
  writeFileSync(
    file,
    `import { test } from 'node:test'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); test('x', () => { ${code} });`,
  );
  return ['node', '--test', file];
};
export const mac = { skip: process.platform !== 'darwin' && 'the free memory is read on a Mac only' };
