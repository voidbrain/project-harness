// F-173-T25: one heavy run on a machine at a time. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { isHeavy } from '../core/tools/heavy.mjs';
import { checkToolCall } from '../core/tools/guard.mjs';

const tool = resolve('core/tools/heavy.mjs');
const folder = (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness heavy '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const env = (dir) => ({ ...process.env, HARNESS_HEAVY_LOCK: join(dir, 'lock'), HARNESS_HEAVY: '', CI: '' });

test('what is heavy: a suite, a build, a browser run; not one test file, nor a look at the options', () => {
  for (const line of [
    'npm test',
    'npm run build',
    'npm run -s check:fast',
    'npm run test:tools',
    'nice -n 10 npm run test:browser',
    'node --test',
    'node --test test/*.test.ts',
    'node --import ./a.mjs --test test/a.test.ts test/b.test.ts',
    'node_modules/.bin/ng build',
    'ng test bricks --watch=false',
    'node_modules/.bin/playwright test e2e/a.spec.ts',
  ])
    assert.equal(isHeavy(line.split(' ')), true, line);
  for (const line of [
    'node --test test/a.test.ts',
    'node --test --test-timeout=60000 test/a.test.ts',
    'node --test --test-name-pattern a test/a.test.ts',
    'npm run lint',
    'npm run build --help',
    'ng version',
    'playwright --version',
    'node tools/heavy.mjs -- npm test',
    'git commit -m test',
  ])
    assert.equal(isHeavy(line.split(' ')), false, line);
});

test('the guard refuses a heavy run outside the queue and names the command that passes', () => {
  const call = (command) =>
    checkToolCall(resolve('.'), { tool_name: 'Bash', tool_input: { command }, cwd: resolve('.') }, {}).filter(
      (f) => f.rule === 'heavy-run',
    );
  assert.match(call('cd /x && npm run test:tools')[0].message, /node tools\/heavy\.mjs -- npm run test:tools/);
  assert.equal(call("bash -c 'npm test'").length, 1);
  assert.deepEqual(call('node tools/heavy.mjs -- npm run test:tools'), []);
  assert.deepEqual(call('HARNESS_GUARD_ALLOW=heavy-run npm test'), []);
});

test('two heavy runs never overlap, and each gives its own exit code', async (t) => {
  const dir = folder(t),
    log = join(dir, 'log');
  const work = (name, code) =>
    `const f=require('fs');f.appendFileSync(${JSON.stringify(log)},'+${name}');setTimeout(()=>{f.appendFileSync(${JSON.stringify(log)},'-${name}');process.exit(${code})},400)`;
  const run = (name, code) =>
    new Promise((done) =>
      spawn(process.execPath, [tool, '--', process.execPath, '-e', work(name, code)], { env: env(dir) }).on(
        'exit',
        done,
      ),
    );
  assert.deepEqual(await Promise.all([run('a', 0), run('b', 3)]), [0, 3]);
  assert.match(readFileSync(log, 'utf8'), /^(\+a-a\+b-b|\+b-b\+a-a)$/);
  assert.equal(existsSync(join(dir, 'lock')), false);
});

test('a place left by a run that ended is taken over; inside a run, and in CI, nothing waits', (t) => {
  const dir = folder(t),
    lock = join(dir, 'lock');
  mkdirSync(lock);
  writeFileSync(join(lock, 'holder.json'), JSON.stringify({ pid: 2 ** 30, command: 'gone' }));
  const run = (more) =>
    spawnSync(process.execPath, [tool, '--', process.execPath, '-e', ''], {
      env: { ...env(dir), ...more },
      timeout: 15_000,
    }).status;
  assert.equal(run({}), 0);
  mkdirSync(lock);
  writeFileSync(join(lock, 'holder.json'), JSON.stringify({ pid: process.pid, command: 'this test' }));
  assert.equal(run({ HARNESS_HEAVY: '1' }), 0);
  assert.equal(run({ CI: 'true' }), 0);
  assert.equal(existsSync(lock), true);
});

test('stopping the run stops what it runs', async (t) => {
  const dir = folder(t),
    log = join(dir, 'log');
  const child = spawn(
    process.execPath,
    [
      tool,
      '--',
      process.execPath,
      '-e',
      `require('fs').writeFileSync(${JSON.stringify(log)},String(process.pid));setInterval(()=>{},1000)`,
    ],
    { env: env(dir) },
  );
  for (let i = 0; i < 100 && !(existsSync(log) && readFileSync(log, 'utf8')); i++)
    await new Promise((d) => setTimeout(d, 100));
  const pid = Number(readFileSync(log, 'utf8'));
  child.kill('SIGTERM');
  await new Promise((done) => child.on('exit', done));
  assert.throws(() => process.kill(pid, 0), 'what it ran has ended');
  assert.equal(existsSync(join(dir, 'lock')), false);
});
