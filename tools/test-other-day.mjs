// F-173-T66: the unit tests run once a week with another date, hour, time zone and home folder; what fails is a
// finding. Every project here is invented.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { otherDay, plan } from '../core/tools/other-day.mjs';

const made = (files) => {
  const dir = mkdtempSync(join(tmpdir(), 'other-day-'));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  return dir;
};
const home = (withRc) => {
  const dir = mkdtempSync(join(tmpdir(), 'other-home-'));
  if (withRc) writeFileSync(join(dir, '.shoprc'), 'open\n');
  return dir;
};
const SAME = { days: 0, hours: 0, tz: 'UTC' };
const run = (dir, there, command = ['node', '--test', 'shop.test.mjs'], setup) =>
  otherDay({ cwd: dir, command, setup, plan: { ...SAME, home: home(true), ...there } });

const suite = (body) => `import { test } from 'node:test';\nimport assert from 'node:assert/strict';\n${body}\n`;

test('the plan is one per week, and the next week has another', () => {
  const a = plan(new Date('2026-01-05T10:00:00Z'));
  assert.deepEqual(plan(new Date('2026-01-07T22:00:00Z')), a);
  assert.notDeepEqual(plan(new Date('2026-01-12T10:00:00Z')), a);
  for (let week = 0; week < 60; week++) {
    const p = plan(new Date(Date.UTC(2026, 0, 5 + 7 * week)));
    assert.ok(p.days >= 1 && p.hours >= 0 && p.hours < 24, JSON.stringify(p));
    assert.match(p.tz, /^[A-Z][A-Za-z_]+(\/[A-Za-z_]+)?$/);
  }
});

test('a test that holds the same year, the same zone and its own home folder passes', () => {
  const dir = made({
    'shop.test.mjs': suite(
      `test('a shop', () => {\n  assert.equal(new Date().getFullYear(), ${new Date().getFullYear()});\n});`,
    ),
  });
  assert.deepEqual(run(dir, {}), { ok: true, output: '' });
});

test('a test that holds a year fails on another date, and the finding says which', () => {
  const dir = made({
    'shop.test.mjs': suite(
      `test('a shop', () => {\n  assert.equal(new Date().getFullYear(), ${new Date().getFullYear()});\n});`,
    ),
  });
  const found = run(dir, { days: 800, hours: 5 });
  assert.equal(found.ok, false);
  assert.match(found.output, /800 days/);
  assert.match(found.output, /a shop/);
});

test('a test that holds a zone fails in another zone', () => {
  const dir = made({
    'shop.test.mjs': suite(
      `test('a shop', () => {\n  assert.ok(new Date(2026, 0, 1).toISOString().startsWith('2026-01-01'));\n});`,
    ),
  });
  assert.equal(run(dir, {}).ok, true);
  const found = run(dir, { tz: 'Pacific/Kiritimati' });
  assert.equal(found.ok, false);
  assert.match(found.output, /Pacific\/Kiritimati/);
});

test('a test that holds a home folder fails in another one', () => {
  const dir = made({
    'shop.test.mjs': suite(
      `import { existsSync } from 'node:fs';\nimport { homedir } from 'node:os';\nimport { join } from 'node:path';\ntest('a shop', () => {\n  assert.ok(existsSync(join(homedir(), '.shoprc')));\n});`,
    ),
  });
  assert.equal(run(dir, {}).ok, true);
  assert.equal(run(dir, { home: home(false) }).ok, false);
});

test('on another day the clock is still a whole Date: called without new, compared, and read from a text', () => {
  const dir = made({
    'shop.test.mjs': suite(
      `test('a shop', () => {
  const now = new Date();
  assert.ok(now instanceof Date && now.constructor === Date && Math.abs(now - Date.now()) < 1000);
  assert.equal(typeof Date(), 'string');
  assert.equal(new Date('2001-02-03T00:00:00Z').getTime(), Date.UTC(2001, 1, 3));
  assert.equal(Date.parse('2001-02-03T00:00:00Z'), Date.UTC(2001, 1, 3));
  class Day extends Date {}
  assert.ok(new Day() instanceof Day && new Day() - Date.now() < 1000);
});`,
    ),
  });
  assert.equal(run(dir, { days: 40 }).output, '');
});

test('F-174-T16: the setup runs first on the ordinary clock, and only the tests run on the other day', () => {
  const dir = made({
    'setup.mjs': `import { writeFileSync } from 'node:fs';\nwriteFileSync('year.txt', String(new Date().getFullYear()));\n`,
    'shop.test.mjs': suite(
      `import { readFileSync } from 'node:fs';\ntest('a shop', () => {\n  assert.equal(readFileSync('year.txt', 'utf8'), String(${new Date().getFullYear()}));\n  assert.notEqual(new Date().getFullYear(), ${new Date().getFullYear()});\n});`,
    ),
  });
  const found = run(dir, { days: 800 }, ['node', '--test', 'shop.test.mjs'], ['node', 'setup.mjs']);
  assert.equal(found.ok, true, found.output);
});

test('F-174-T16: a setup that fails is named as a failed setup, and the tests do not run', () => {
  const dir = made({
    'setup.mjs': `process.stderr.write('no such package\\n');\nprocess.exit(3);\n`,
    'shop.test.mjs': suite(`test('a shop', () => {\n  assert.ok(true);\n});`),
  });
  const found = run(dir, {}, ['node', '--test', 'shop.test.mjs'], ['node', 'setup.mjs']);
  assert.equal(found.ok, false);
  assert.match(found.output, /^Setup failed/);
  assert.match(found.output, /no such package/);
  assert.doesNotMatch(found.output, /Finding/);
});

test('F-174-T16: the command line reads otherDay.setup from .harness.json', () => {
  const dir = made({
    '.harness.json': JSON.stringify({ otherDay: { setup: 'node setup.mjs', command: 'node --test shop.test.mjs' } }),
    'setup.mjs': `process.exit(3);\n`,
    'shop.test.mjs': suite(`test('a shop', () => {\n  assert.ok(true);\n});`),
  });
  const tool = join(process.cwd(), 'core/tools/other-day.mjs');
  const there = spawnSync(process.execPath, [tool, '--days=10', '--tz=UTC'], { cwd: dir, encoding: 'utf8' });
  assert.equal(there.status, 1, there.stdout + there.stderr);
  assert.match(there.stdout, /^Setup failed/);
});

test('F-174-T16: a setup that is blank or no text is a failed setup, and spaces in it count for nothing', () => {
  const tool = join(process.cwd(), 'core/tools/other-day.mjs');
  const asked = (setup) => {
    const dir = made({
      '.harness.json': JSON.stringify({ otherDay: { setup, command: 'node --test shop.test.mjs' } }),
      'setup.mjs': '',
      'shop.test.mjs': suite(`test('a shop', () => {\n  assert.ok(true);\n});`),
    });
    return spawnSync(process.execPath, [tool, '--days=10', '--tz=UTC'], { cwd: dir, encoding: 'utf8' });
  };
  for (const setup of [' ', '', 5, ['node', 'setup.mjs']]) {
    const there = asked(setup);
    assert.equal(there.status, 1, `${JSON.stringify(setup)}: ${there.stdout}${there.stderr}`);
    assert.match(there.stdout, /^Setup failed: "otherDay\.setup"/, JSON.stringify(setup));
  }
  const spaced = asked(' node   setup.mjs ');
  assert.equal(spaced.status, 0, spaced.stdout + spaced.stderr);
});

test('F-174-T16: the example of a setup installs inside the project, because the tests have an empty home folder', () => {
  for (const page of ['core/docs/agents/verification-groups.md', 'docs/apply/upgrades/18-11.md']) {
    const text = readFileSync(page, 'utf8');
    const example = text.match(/"setup": "([^"]+)"/)?.[1] ?? '';
    assert.match(example, /--target/, `${page}: ${example}`);
    assert.match(text, /home folder is empty/, page);
  }
});

test('F-174-T30: with the machine clock moved, a child with an empty environment sees the same date', () => {
  const dir = made({
    'shop.test.mjs': suite(
      `import { spawnSync } from 'node:child_process';\ntest('a shop', () => {\n  const child = spawnSync(process.execPath, ['-p', 'new Date().getFullYear()'], { env: {}, encoding: 'utf8' });\n  assert.equal(Number(child.stdout), new Date().getFullYear());\n});`,
    ),
  });
  const moved = [];
  const found = otherDay({
    cwd: dir,
    command: ['node', '--test', 'shop.test.mjs'],
    plan: { ...SAME, days: 800, home: home(true), machineClock: true, setClock: (ms) => moved.push(ms) },
  });
  assert.equal(found.ok, true, found.output);
  assert.equal(moved.length, 1);
  assert.ok(moved[0] > Date.now() + 799 * 86_400_000);
});

test('F-174-T30: without the machine clock the finding says that a process without NODE_OPTIONS keeps today', () => {
  const dir = made({ 'shop.test.mjs': suite(`test('a shop', () => {\n  assert.fail('no');\n});`) });
  const found = run(dir, { days: 3 });
  assert.equal(found.ok, false);
  assert.match(found.output, /without NODE_OPTIONS keep today's date/);
});

test('F-174-T30: the finding names every failed test, not only the last lines', () => {
  const many = Array.from({ length: 30 }, (_, i) => `test('shop ${i}', () => {\n  assert.fail('no');\n});`).join('\n');
  const dir = made({ 'shop.test.mjs': suite(many) });
  const found = run(dir, {});
  assert.equal(found.ok, false);
  for (let i = 0; i < 30; i++) assert.match(found.output, new RegExp(`shop ${i}\\b`));
});

test('F-174-T30: a setup for another system stops before any test and names both systems', () => {
  const dir = made({ 'shop.test.mjs': suite(`test('a shop', () => {\n  assert.ok(true);\n});`) });
  const found = otherDay({
    cwd: dir,
    command: ['node', '--test', 'shop.test.mjs'],
    setup: ['node', '-e', '0'],
    system: process.platform === 'linux' ? 'darwin' : 'linux',
    plan: { ...SAME, home: home(true) },
  });
  assert.equal(found.ok, false);
  assert.match(found.output, /^Setup failed: .*is for (linux|darwin), this is /);
});

test('the command line runs the command of the project with the plan it is given', () => {
  const dir = made({
    'shop.test.mjs': suite(`test('a shop', () => {\n  assert.equal(new Date().getFullYear(), 2001);\n});`),
  });
  mkdirSync(join(dir, 'empty'));
  const tool = join(process.cwd(), 'core/tools/other-day.mjs');
  const there = spawnSync(process.execPath, [tool, '--days=10', '--tz=UTC', '--', 'node', '--test', 'shop.test.mjs'], {
    cwd: dir,
    encoding: 'utf8',
  });
  assert.equal(there.status, 1, there.stdout + there.stderr);
  assert.match(there.stdout, /10 days/);
});
