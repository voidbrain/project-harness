// F-173-T25: one heavy run on a machine at a time. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isHeavy, isSmall } from '../core/tools/heavy.mjs';
import { checkToolCall } from '../core/tools/guard.mjs';

const tool = resolve('core/tools/heavy.mjs');
const folder = (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness heavy '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const env = (dir) => ({
  ...process.env,
  HARNESS_HEAVY_LOCK: join(dir, 'lock'),
  HARNESS_HEAVY: '',
  CI: '',
  GITHUB_ACTIONS: '',
});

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
    // found by the reader of 18.0.0
    'npm --prefix app test',
    'npm -w web run build',
    'pnpm --filter web test',
    'yarn workspace web test',
    'yarn vitest',
    'pnpm exec playwright test',
    'npm exec vitest',
    'npx playwright test',
    'env CI=1 ng test',
    'node --test test',
    'bunx vitest',
    'bunx --bun vitest run',
    'pnpx playwright test',
    'bun x vitest',
    'npx --yes vitest',
  ])
    assert.equal(isHeavy(line.split(' ')), true, line);
  for (const line of [
    'node --test test/a.test.ts',
    'node --test --test-timeout=60000 test/a.test.ts',
    'node --test --test-name-pattern a test/a.test.ts',
    'node --test test/a.mjs',
    'node --import ./a.mjs --test test/a.mjs',
    'npm --prefix test run lint',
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
  // the command it names is one that runs: npx and an assignment stay in it
  assert.match(call('npx playwright test')[0].message, /heavy\.mjs -- npx playwright test/);
  assert.match(call('CI=1 ng test')[0].message, /heavy\.mjs -- env CI=1 ng test/);
  assert.deepEqual(call('node tools/heavy.mjs -- npm run test:tools'), []);
  assert.deepEqual(call('HARNESS_GUARD_ALLOW=heavy-run npm test'), []);
});

test('the guard refuses a variable that skips the line, before the command or exported ahead of it', () => {
  const rules = (command) =>
    checkToolCall(resolve('.'), { tool_name: 'Bash', tool_input: { command }, cwd: resolve('.') }, {}).map(
      (f) => f.rule,
    );
  const run = 'node tools/heavy.mjs -- npm test';
  for (const line of [
    `GITHUB_ACTIONS=true ${run}`,
    `env HARNESS_HEAVY=1-2 ${run}`,
    `HARNESS_HEAVY_LOCK=/tmp/mine ${run}`,
    `export GITHUB_ACTIONS=1 && ${run}`,
    `export HARNESS_HEAVY="1-2"; cd /x; ${run}`,
    `bash -c 'GITHUB_ACTIONS=1 ${run}'`,
    `GITHUB_ACTIONS=1 bash -c '${run}'`,
    `HARNESS_HEAVY=1-2 bash -lc 'cd /x && ${run}'`,
    `env GITHUB_ACTIONS=1 sh -c "npm test"`,
    `GITHUB_ACTIONS=1; export GITHUB_ACTIONS; ${run}`,
    'GITHUB_ACTIONS=1 npm test',
  ])
    assert.ok(rules(line).includes('heavy-run'), line);
  for (const line of [
    `GITHUB_ACTIONS= ${run}`,
    `HARNESS_HEAVY_MINUTES=10 ${run}`,
    'GITHUB_ACTIONS=true node --test test/a.test.ts',
    `git commit -m "GITHUB_ACTIONS=1 is refused" && ${run}`,
  ])
    assert.deepEqual(rules(line), [], line);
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
  assert.equal(existsSync(join(dir, 'lock', 'now')), false);
});

const node = (code) => [process.execPath, '-e', code];
const start = (dir, command, more = {}) => {
  const child = spawn(process.execPath, [tool, '--', ...command], { env: { ...env(dir), ...more } });
  let said = '';
  child.stderr.on('data', (d) => (said += d));
  child.ended = new Promise((done) => child.on('exit', done));
  child.said = () => said;
  return child;
};
const until = async (what, ms = 15_000) => {
  for (const end = Date.now() + ms; Date.now() < end; await new Promise((d) => setTimeout(d, 50))) if (what()) return;
  assert.fail(`did not happen: ${what}`);
};
const write = (path, text) => `require('fs').appendFileSync(${JSON.stringify(path)},${JSON.stringify(text)});`;
const said = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : '');

test('a place left by a run that ended is taken over; what runs inside a run, and CI, do not wait', async (t) => {
  const dir = folder(t),
    now = join(dir, 'lock', 'now');
  mkdirSync(now, { recursive: true });
  writeFileSync(join(now, 'run.json'), JSON.stringify({ pid: 2 ** 30, command: 'gone', key: 'k' }));
  assert.equal(await start(dir, node('')).ended, 0);
  mkdirSync(now);
  writeFileSync(join(now, 'run.json'), JSON.stringify({ pid: process.pid, command: 'this test', key: 'k' }));
  assert.equal(await start(dir, node(''), { HARNESS_HEAVY: 'k' }).ended, 0);
  assert.equal(await start(dir, node(''), { GITHUB_ACTIONS: 'true' }).ended, 0);
  assert.equal(existsSync(now), true);
});

test('CI=1 or a made-up HARNESS_HEAVY does not skip the line', async (t) => {
  const dir = folder(t),
    log = join(dir, 'log');
  const first = start(dir, node(`${write(log, 'a')}setTimeout(()=>{${write(log, 'A')}},800)`));
  await until(() => said(log) === 'a');
  await Promise.all([
    start(dir, node(write(log, 'b')), { CI: '1' }).ended,
    start(dir, node(write(log, 'b')), { HARNESS_HEAVY: '1' }).ended,
    first.ended,
  ]);
  assert.equal(said(log), 'aAbb');
});

test('first come, first served; --list says who runs and who waits', async (t) => {
  const dir = folder(t),
    log = join(dir, 'log'),
    go = join(dir, 'go');
  const list = () =>
    JSON.parse(spawnSync(process.execPath, [tool, '--list', '--json'], { env: env(dir), encoding: 'utf8' }).stdout);
  assert.deepEqual(list(), { running: null, waiting: [] });
  const all = [
    start(dir, node(`setInterval(()=>{if(require('fs').existsSync(${JSON.stringify(go)}))process.exit()},50)`)),
  ];
  await until(() => list().running?.group);
  for (const name of ['1', '2', '3']) {
    all.push(start(dir, node(write(log, name))));
    await until(() => list().waiting.length === Number(name));
  }
  await until(() => /1 before this one/.test(all[2].said()));
  writeFileSync(go, '');
  await Promise.all(all.map((c) => c.ended));
  assert.equal(said(log), '123');
  assert.deepEqual(list(), { running: null, waiting: [] });
});

test('a killed dispatcher keeps its place while what it started still works', async (t) => {
  const dir = folder(t),
    log = join(dir, 'log');
  const first = start(dir, node(`${write(log, 'a')}setTimeout(()=>{${write(log, 'A')}},1500)`));
  await until(() => said(log) === 'a');
  first.kill('SIGKILL');
  await first.ended;
  assert.equal(await start(dir, node(write(log, 'b'))).ended, 0);
  assert.equal(said(log), 'aAb');
});

// F-173-T26, the leftovers of the second reader of 18.0.0. SECONDS is how long a run may be silent.
const quick = { HARNESS_HEAVY_SILENT_SECONDS: '1' };
const forever = (path) =>
  node(`require('fs').writeFileSync(${JSON.stringify(path)},String(process.pid));setInterval(()=>{},1000)`);
// one that ended under a parent that stands still is still listed, as a zombie
const gone = (pid) =>
  /^(Z.*)?$/.test(spawnSync('ps', ['-o', 'stat=', '-p', String(pid)], { encoding: 'utf8' }).stdout.trim());
/** Ends a dispatcher and what it started, also when the test fails. The number is read while its file is there. */
const killed = (t, child, path) => {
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

test('what a killed dispatcher started is stopped by the next in line once its time is over', async (t) => {
  const dir = folder(t),
    pid = join(dir, 'pid');
  const first = start(dir, forever(pid), { HARNESS_HEAVY_MINUTES: '0.05' });
  killed(t, first, pid);
  await until(() => said(pid) && JSON.parse(said(join(dir, 'lock', 'now', 'run.json')) || '{}').group);
  first.kill('SIGKILL');
  assert.equal(await start(dir, node(''), quick).ended, 0);
  assert.equal(gone(Number(said(pid))), true);
});

test('a process group whose number was given to somebody else is left alone', async (t) => {
  const dir = folder(t),
    pid = join(dir, 'pid'),
    now = join(dir, 'lock', 'now');
  const other = spawn(process.execPath, forever(pid).slice(1), { detached: true, stdio: 'ignore' });
  killed(t, other, pid);
  await until(() => said(pid));
  mkdirSync(now, { recursive: true });
  const old = { pid: 2 ** 30, command: 'gone', key: 'k', until: Date.now() - 1000, group: other.pid };
  for (const started of ['Mon Jan  5 10:00:00 2026', undefined]) {
    mkdirSync(now, { recursive: true });
    writeFileSync(join(now, 'run.json'), JSON.stringify({ ...old, started }));
    assert.equal(await start(dir, node(''), quick).ended, 0);
    assert.equal(gone(other.pid), false);
  }
});

// The second reader of 18.0.1.
/** A run past its limit whose dispatcher was killed: what `worker` started still works, and the file says `more`. */
const left = async (t, dir, worker, more) => {
  const pid = join(dir, 'pid'),
    now = join(dir, 'lock', 'now');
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

test('a session that may not run ps says so, and stops waiting at its limit', async (t) => {
  const dir = folder(t),
    log = join(dir, 'log'),
    bin = join(dir, 'bin');
  mkdirSync(bin);
  writeFileSync(join(bin, 'ps'), '#!/bin/sh\nexit 1\n', { mode: 0o755 });
  const child = await left(t, dir, forever);
  const next = start(dir, node(write(log, 'b')), {
    ...quick,
    HARNESS_HEAVY_MINUTES: '0.03',
    PATH: `${bin}:${process.env.PATH}`,
  });
  t.after(() => next.kill('SIGKILL'));
  assert.equal(await next.ended, 75);
  assert.match(next.said(), /cannot read ps/);
  assert.match(next.said(), new RegExp(`group ${child.pid}\\b`), 'it names what is still there');
  assert.equal(said(log), '', 'it never works beside it');
  assert.equal(gone(child.pid), false, 'nor ends what may be somebody else’s');
});

test('a session that may not run ps waits for what is left, and never works beside it', async (t) => {
  const dir = folder(t),
    log = join(dir, 'log'),
    bin = join(dir, 'bin');
  mkdirSync(bin);
  writeFileSync(join(bin, 'ps'), '#!/bin/sh\necho "ps: Operation not permitted" >&2\nexit 1\n', { mode: 0o755 });
  const child = await left(t, dir, forever);
  const next = start(dir, node(write(log, 'b')), { ...quick, PATH: `${bin}:${process.env.PATH}` });
  t.after(() => next.kill('SIGKILL'));
  await new Promise((d) => setTimeout(d, 2000));
  assert.equal(said(log), '');
  assert.equal(gone(child.pid), false);
  child.kill('SIGKILL');
  assert.equal(await next.ended, 0);
  assert.equal(said(log), 'b');
});

// its two files come in as arguments, not inside the code
const parentOf = (worker) => (path) => [
  ...node(
    `const c=require('child_process').spawn(process.execPath,['-e','setInterval(()=>{},1000)'],{stdio:'ignore'});const f=require('fs');f.writeFileSync(process.argv[1],String(c.pid));f.writeFileSync(process.argv[2],String(process.pid));setInterval(()=>{},1000)`,
  ),
  worker,
  path,
];
// Linux works a start out from the boot time: `ps` may say a second more or less than the clock did (seen in CI)
for (const [when, late] of [
  ['', 0],
  [', also when ps says that it began a second before the run', 1500],
])
  test(`a worker whose group leader has gone is ended before the next run${when}`, async (t) => {
    const dir = folder(t),
      worker = join(dir, 'worker');
    const more = late ? { since: new Date(Date.now() + late).toISOString() } : {};
    const child = await left(t, dir, parentOf(worker), more);
    child.kill('SIGKILL');
    await new Promise((done) => ((child.exitCode ?? child.signalCode) ? done() : child.on('exit', done)));
    assert.equal(gone(Number(said(worker))), false);
    assert.equal(await start(dir, node(''), quick).ended, 0);
    assert.equal(gone(Number(said(worker))), true);
  });

test('a ps whose clock is seconds beside ours does not hide what is left of a run', async (t) => {
  const dir = folder(t),
    worker = join(dir, 'worker'),
    bin = join(dir, 'bin');
  mkdirSync(bin);
  // the real answer, with every start five seconds early
  writeFileSync(
    join(bin, 'ps'),
    `#!${process.execPath}
const { stdout, status } = require('child_process').spawnSync('/bin/ps', process.argv.slice(2), { encoding: 'utf8' });
const early = (text) => { const [day, date, time, year] = new Date(Date.parse(text + ' UTC') - 5000).toUTCString().replace(/^(\\w+), (\\d+) (\\w+) (\\d+) (\\S+) GMT$/, '$1|$3 $2|$5|$4').split('|'); return [day, date, time, year].join(' '); };
process.stdout.write(stdout.replace(/\\w{3} \\w{3} +\\d+ \\d\\d:\\d\\d:\\d\\d \\d{4}/g, early));
process.exitCode = status;
`,
    { mode: 0o755 },
  );
  const child = await left(t, dir, parentOf(worker));
  child.kill('SIGKILL');
  await new Promise((done) => ((child.exitCode ?? child.signalCode) ? done() : child.on('exit', done)));
  assert.equal(await start(dir, node(''), { ...quick, PATH: `${bin}:${process.env.PATH}` }).ended, 0);
  assert.equal(gone(Number(said(worker))), true);
});

test('a run whose start ps now says a second later is still the same run', async (t) => {
  const dir = folder(t);
  const started = new Date(Date.now() - 1500).toUTCString().replace(' GMT', '');
  const child = await left(t, dir, forever, { started });
  assert.equal(await start(dir, node(''), quick).ended, 0);
  assert.equal(gone(child.pid), true);
});

test('a run that 18.0.0 started, without its start in the file, is ended past its limit too', async (t) => {
  const dir = folder(t);
  const child = await left(t, dir, forever, { started: undefined });
  assert.equal(await start(dir, node(''), quick).ended, 0);
  assert.equal(gone(child.pid), true);
});

test('a dispatcher that stands still (SIGSTOP) does not hold the line after its time', async (t) => {
  const dir = folder(t),
    pid = join(dir, 'pid');
  const first = start(dir, forever(pid), { HARNESS_HEAVY_MINUTES: '0.05' });
  killed(t, first, pid);
  await until(() => said(pid) && JSON.parse(said(join(dir, 'lock', 'now', 'run.json')) || '{}').group);
  first.kill('SIGSTOP');
  assert.equal(await start(dir, node(''), quick).ended, 0);
  assert.equal(gone(Number(said(pid))), true);
});

test('a waiter that stands still is passed, and has its turn when it goes on', async (t) => {
  const dir = folder(t),
    log = join(dir, 'log'),
    go = join(dir, 'go');
  const first = start(
    dir,
    node(`setInterval(()=>{if(require('fs').existsSync(${JSON.stringify(go)}))process.exit()},50)`),
  );
  await until(() => existsSync(join(dir, 'lock', 'now', 'run.json')));
  const second = start(dir, node(write(log, '2')), quick);
  t.after(() => second.kill('SIGKILL'));
  await until(() => /Waiting/.test(second.said()));
  second.kill('SIGSTOP');
  const third = start(dir, node(write(log, '3')), quick);
  await until(() => /Waiting/.test(third.said()));
  writeFileSync(go, '');
  await first.ended;
  assert.equal(await third.ended, 0);
  second.kill('SIGCONT');
  assert.equal(await second.ended, 0);
  assert.equal(said(log), '32');
});

test('a waiting run that is stopped leaves the line', async (t) => {
  const dir = folder(t),
    log = join(dir, 'log');
  const first = start(dir, node(`${write(log, 'a')}setTimeout(()=>{},1200)`));
  await until(() => said(log) === 'a');
  const second = start(dir, node(write(log, 'b')));
  await until(() => /Waiting/.test(second.said()));
  second.kill('SIGTERM');
  assert.equal(await second.ended, 143);
  await first.ended;
  assert.equal(said(log), 'a');
  assert.deepEqual(readdirSync(join(dir, 'lock', 'line')), []);
});

test('what a run leaves in the background ends with it, and a run over its time is stopped', async (t) => {
  const dir = folder(t),
    log = join(dir, 'log');
  const background = `const c=require('child_process').spawn(process.execPath,['-e','setInterval(()=>{},1000)'],{stdio:'ignore'});c.unref();require('fs').writeFileSync(${JSON.stringify(log)},String(c.pid))`;
  assert.equal(await start(dir, node(background)).ended, 0);
  assert.throws(() => process.kill(Number(said(log)), 0));
  const late = start(dir, node('setInterval(()=>{},1000)'), { HARNESS_HEAVY_MINUTES: '0.01' });
  assert.equal(await late.ended, 124);
  assert.match(late.said(), /Stopped after 0\.01 minutes/);
});

test('where it cannot write it runs at once and says so; it deletes nothing it did not make', async (t) => {
  const dir = folder(t),
    file = join(dir, 'file'),
    old = join(dir, 'old');
  writeFileSync(file, '');
  const run = start(dir, node(''), { HARNESS_HEAVY_LOCK: join(file, 'lock') });
  assert.equal(await run.ended, 0);
  assert.match(run.said(), /Not in line/);
  mkdirSync(old);
  writeFileSync(join(old, 'mine'), 'x');
  assert.equal(await start(dir, node(''), { HARNESS_HEAVY_LOCK: old }).ended, 0);
  assert.equal(said(join(old, 'mine')), 'x');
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
  assert.equal(existsSync(join(dir, 'lock', 'now')), false);
});

/** A machine whose busy part and free memory (both in %) the test says. */
const machine = (dir, busy, memory) => {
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
const small = (dir, name, code) => {
  const file = join(dir, `${name}.test.mjs`);
  writeFileSync(
    file,
    `import { test } from 'node:test'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); test('x', () => { ${code} });`,
  );
  return ['node', '--test', file];
};
const mac = { skip: process.platform !== 'darwin' && 'the free memory is read on a Mac only' };

test('a small run goes beside a big one while the machine has room; a second big one waits', mac, async (t) => {
  const dir = folder(t),
    log = join(dir, 'log'),
    go = join(dir, 'go'),
    room = machine(dir, 40, 80);
  const big = start(
    dir,
    node(`setInterval(()=>{if(require('fs').existsSync(${JSON.stringify(go)}))process.exit()},50)`),
    room,
  );
  await until(() => existsSync(join(dir, 'lock', 'now', 'run.json')));
  const other = start(dir, node(write(log, 'B')), room);
  await until(() => /before this one/.test(other.said()));
  assert.equal(await start(dir, small(dir, 'a', write(log, 'a')), room).ended, 0);
  assert.match(said(log), /^a+$/, 'the big one still waits');
  writeFileSync(go, '');
  await Promise.all([big.ended, other.ended]);
  assert.match(said(log), /^a+B$/);
  assert.deepEqual(readdirSync(join(dir, 'lock')).sort(), ['line'], 'no place is left behind');
});

test('at most two small runs go beside, and none on a busy machine or one short of memory', mac, async (t) => {
  for (const [busy, memory] of [
    [80, 80],
    [40, 20],
  ]) {
    const dir = folder(t),
      log = join(dir, 'log'),
      room = machine(dir, busy, memory);
    const big = start(dir, node(`${write(log, 'b')}setTimeout(()=>{${write(log, 'B')}},4000)`), room);
    await until(() => said(log) === 'b');
    await Promise.all([start(dir, small(dir, 'a', write(log, 'a')), room).ended, big.ended]);
    assert.match(said(log), /^bBa+$/, `busy ${busy}, memory ${memory}`);
  }
  const dir = folder(t),
    go = join(dir, 'go'),
    room = machine(dir, 40, 80);
  const hold = `const { existsSync } = require('fs'); const at = new Int32Array(new SharedArrayBuffer(4)); while (!existsSync(${JSON.stringify(go)})) Atomics.wait(at, 0, 0, 50);`;
  const all = [
    start(dir, node(`setInterval(()=>{if(require('fs').existsSync(${JSON.stringify(go)}))process.exit()},50)`), room),
  ];
  await until(() => existsSync(join(dir, 'lock', 'now', 'run.json')));
  for (const n of ['1', '2', '3'])
    all.push(start(dir, small(dir, n, hold), { ...room, HARNESS_HEAVY_PAUSE_SECONDS: '0' }));
  const list = () =>
    JSON.parse(spawnSync(process.execPath, [tool, '--list', '--json'], { env: env(dir), encoding: 'utf8' }).stdout);
  await until(() => list().beside?.length === 2);
  await new Promise((done) => setTimeout(done, 1000));
  assert.equal(list().beside.length, 2);
  assert.equal(list().waiting.length, 1);
  writeFileSync(go, '');
  await Promise.all(all.map((c) => c.ended));
});

test('what is small: a type check, the quick checks, a few test files; never a browser, a build or a script', () => {
  for (const line of [
    'node_modules/.bin/tsc --noEmit -p .',
    'npm run -s check:fast',
    'node --test --test-timeout=60000 test/a.test.ts test/b.test.ts',
  ])
    assert.equal(isSmall(line.split(' ')), true, line);
  for (const line of [
    'npm test',
    'npm run build',
    'sh /x/all.sh',
    'node --test',
    'node --test test/*.test.ts',
    'node --test test/a.test.ts test/page.browser.mjs',
    'node_modules/.bin/ng test',
    'node_modules/.bin/playwright test e2e/a.spec.ts',
    `node --test ${Array.from({ length: 13 }, (_, i) => `test/${i}.test.ts`).join(' ')}`,
  ])
    assert.equal(isSmall(line.split(' ')), false, line);
});
