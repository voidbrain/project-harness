// F-173-T30: the small runs that go beside the big one. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isSmall } from '../core/tools/heavy.mjs';
import {
  tool,
  folder,
  env,
  node,
  start,
  until,
  write,
  said,
  quick,
  forever,
  gone,
  left,
  machine,
  small,
  mac,
} from './heavy-fixture.mjs';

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

test('what is small is read from what a command really runs; what nobody can tell is big', (t) => {
  const dir = folder(t);
  const put = (files) => {
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(join(dir, path, '..'), { recursive: true });
      writeFileSync(join(dir, path), text);
    }
  };
  const many = Array.from({ length: 13 }, (_, i) => `test/n${i}.test.ts`);
  put({
    ...Object.fromEntries(many.map((f) => [f, "import 'node:test';\n"])),
    'test/a.test.ts': "// a browser is not started here, nor npm test\nimport { b } from './help.ts';\n",
    'test/b.test.ts': "import 'node:test';\n",
    'test/help.ts': 'export const b = 1;\n',
    'test/page.browser.mjs': '',
    // a test file that starts a browser itself, through its helper, by its program, and one that starts a suite
    'e2e/axe.test.mjs': "import { chromium } from 'playwright-core';\n",
    'test/through.test.ts': "import { page } from './page.ts';\n",
    'test/page.ts': "const { chromium } = await import('playwright');\n",
    'test/program.test.ts': 'spawn(process.env.CHROME_BIN, []);\n',
    'test/suite.test.ts': "spawnSync('npm', ['test']);\n",
    'tools/check-a.mjs': 'process.exit(0);\n',
    'tools/check-c.mjs': "spawnSync(process.execPath, ['--test', ...files]);\n",
    // the product's own code counts where a test names it, not where that code uses more of it
    'src/driver.ts': "spawn(chrome, ['--headless']);\n",
    'src/page.ts': "import { drive } from './driver.ts';\n",
    'test/drives.test.ts': "import '../src/driver.ts';\n",
    'test/uses.test.ts': "import '../src/page.ts';\n",
    'tools/check-b.mjs': "execSync('npm run build');\n",
  });
  const all = (text, more = {}) =>
    put({
      'package.json': JSON.stringify({
        scripts: { 'check:fast': text, lint: 'eslint .', types: 'tsc --noEmit && npx tsc -p b', ...more },
      }),
    });
  const is = (line) => isSmall(line.split(' '), dir);
  for (const line of [
    'node_modules/.bin/tsc --noEmit -p .',
    'node --test --test-timeout=60000 test/a.test.ts test/b.test.ts',
    'node --test test/uses.test.ts',
    `node --test ${many.slice(1).join(' ')}`,
  ])
    assert.equal(is(line), true, line);
  for (const line of [
    'npm test',
    'npm run build',
    'sh /x/all.sh',
    'tsc --watch',
    'node --test',
    'node --test test/*.test.ts',
    'node --test test/none.test.ts',
    'node --test test/a.test.ts test/page.browser.mjs',
    'node --test e2e/axe.test.mjs',
    'node --test test/through.test.ts',
    'node --test test/drives.test.ts',
    'node --test test/program.test.ts',
    'node --test test/suite.test.ts',
    'node_modules/.bin/ng test',
    'node tools/check-a.mjs', // a program by itself: nobody says what it is
    'npm run lint -- e2e', // the script is read, not what is added to it
    'node_modules/.bin/playwright test e2e/a.spec.ts',
    `node --test ${many.join(' ')}`,
  ])
    assert.equal(is(line), false, line);
  const fast = (text, more) => {
    all(text, more);
    return is('npm run -s check:fast');
  };
  const checks = 'npm run lint && npm run -s types && prettier --check . && node tools/check-a.mjs --x';
  assert.equal(fast(checks), true);
  assert.equal(fast(`${checks} && npm run few`, { few: 'node --test test/b.test.ts' }), true);
  for (const [text, more] of [
    ['npm run lint && npm test', { test: 'node --test test/*.test.mjs' }],
    ['npm run test:tools', { 'test:tools': 'node --import ./tools/a.mjs --test tools/*.test.mjs' }],
    ['npm run lint && npm run build', { build: 'ng build' }],
    ['npm run one', { one: 'npm run two', two: 'eslint .' }], // more than one level down
    ['npm run gone'],
    ['npm run lint && ./all.sh'],
    ['npm run lint', { 'precheck:fast': 'ng build' }],
    ['node tools/check-b.mjs'],
    ['node tools/check-c.mjs'],
    [`node --test ${many.slice(5).join(' ')} && node --test ${many.slice(6).join(' ')}`], // 15 files in all
  ])
    assert.equal(fast(text, more), false, text);
  rmSync(join(dir, 'package.json'));
  assert.equal(is('npm run check:fast'), false, 'no script to read');
});

test('what a killed dispatcher left in a place beside is named, and ended by whoever waits next', async (t) => {
  for (const holder of [undefined, { pid: process.pid, command: 'this test', key: 'k' }]) {
    const dir = folder(t),
      log = join(dir, 'log'),
      lock = join(dir, 'lock');
    const child = await left(t, dir, forever, { command: 'left small run' }, 'beside-2');
    if (holder) {
      mkdirSync(join(lock, 'now'));
      writeFileSync(join(lock, 'now', 'run.json'), JSON.stringify(holder));
    }
    const list = (...args) =>
      spawnSync(process.execPath, [tool, '--list', ...args], { env: env(dir), encoding: 'utf8' });
    assert.match(list().stdout, /Left over.*: left small run/);
    assert.equal(JSON.parse(list('--json').stdout).left.length, 1);
    const next = start(dir, node(write(log, 'b')), quick);
    t.after(() => next.kill('SIGKILL'));
    await until(() => gone(child.pid)); // also while another run has the machine
    await until(() => !existsSync(join(lock, 'beside-2')));
    if (holder) rmSync(join(lock, 'now'), { recursive: true });
    assert.equal(await next.ended, 0);
    assert.equal(said(log), 'b');
  }
});

test('a place beside whose run still has its time is left alone', async (t) => {
  const dir = folder(t);
  const child = await left(t, dir, forever, { until: Date.now() + 60_000 }, 'beside-1');
  assert.equal(await start(dir, node(''), quick).ended, 0);
  assert.equal(gone(child.pid), false);
  assert.equal(existsSync(join(dir, 'lock', 'beside-1', 'run.json')), true);
});

test('a heavy run started inside a small one waits for the big place', async (t) => {
  const dir = folder(t),
    log = join(dir, 'log'),
    lock = join(dir, 'lock');
  for (const [place, key] of [
    ['now', 'big'],
    ['beside-1', 'small'],
  ]) {
    mkdirSync(join(lock, place), { recursive: true });
    writeFileSync(join(lock, place, 'run.json'), JSON.stringify({ pid: process.pid, command: place, key }));
  }
  const inside = start(dir, node(write(log, 'b')), { HARNESS_HEAVY: 'small' });
  t.after(() => inside.kill('SIGKILL'));
  await until(() => /before this one/.test(inside.said()));
  assert.equal(said(log), '');
  assert.equal(await start(dir, small(dir, 'a', ''), { HARNESS_HEAVY: 'small' }).ended, 0, 'a small one runs in it');
  assert.equal(await start(dir, node(''), { HARNESS_HEAVY: 'big' }).ended, 0, 'and any run in the big one');
  rmSync(join(lock, 'now'), { recursive: true });
  assert.equal(await inside.ended, 0);
  assert.equal(said(log), 'b');
});
