// F-173-T71: `new.mjs refused` writes down work that was right and a check refused, one file per refusal, and says so
// at the second identical one (core/tools/refused-work.mjs). Invented projects.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';

const tool = join(process.cwd(), 'core/tools/new.mjs');
const project = () => {
  const dir = mkdtempSync(join(tmpdir(), 'refused-'));
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'invented-shop', version: '1.0.0' }));
  writeFileSync(join(dir, '.harness.json'), JSON.stringify({ version: '4.2.0' }));
  return dir;
};
const run = (dir, ...args) => spawnSync(process.execPath, [tool, 'refused', ...args], { cwd: dir, encoding: 'utf8' });
const REFUSAL = [
  '--check',
  'check:conventions',
  '--rule',
  'no-orphan-part',
  '--why',
  'The part is used by the next step',
];
const files = (dir) => (existsSync(join(dir, 'docs/work/refused')) ? readdirSync(join(dir, 'docs/work/refused')) : []);

test('writes one file with the check, the rule, the reason, the repository and the harness version', () => {
  const dir = project();
  try {
    const r = run(dir, ...REFUSAL);
    assert.equal(r.status, 0, r.stderr);
    const [name, ...more] = files(dir);
    assert.equal(more.length, 0);
    assert.match(name, /^\d{4}-\d{2}-\d{2}-check-conventions-[0-9a-f]{8}\.json$/);
    const data = JSON.parse(readFileSync(join(dir, 'docs/work/refused', name), 'utf8'));
    assert.deepEqual(data, {
      check: 'check:conventions',
      rule: 'no-orphan-part',
      why: 'The part is used by the next step',
      repository: 'invented-shop',
      harness: '4.2.0',
    });
    assert.match(r.stdout, new RegExp(name));
    assert.doesNotMatch(r.stdout, /same check/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the same check with the same rule a second time says so and names the file to bring to the harness', () => {
  const dir = project();
  try {
    assert.equal(run(dir, ...REFUSAL).status, 0);
    const r = run(
      dir,
      '--check',
      'check:conventions',
      '--rule',
      'No-Orphan-Part',
      '--why',
      'Another job, the same refusal',
    );
    assert.equal(r.status, 0, r.stderr);
    assert.equal(files(dir).length, 2);
    assert.match(r.stdout, /refused before/);
    const written = files(dir).find((f) =>
      readFileSync(join(dir, 'docs/work/refused', f), 'utf8').includes('Another job'),
    );
    assert.match(r.stdout, new RegExp(`bring .*${written}`));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('another rule or another check is not the same refusal', () => {
  const dir = project();
  try {
    run(dir, ...REFUSAL);
    const r = run(dir, '--check', 'check:conventions', '--rule', 'other-rule', '--why', 'A different rule');
    assert.doesNotMatch(r.stdout, /refused before/);
    const s = run(dir, '--check', 'check:backlog', '--rule', 'no-orphan-part', '--why', 'A different check');
    assert.doesNotMatch(s.stdout, /refused before/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('refuses a missing option, a path outside the repository and a second line, and writes nothing', () => {
  const dir = project();
  try {
    for (const bad of [
      ['--check', 'check:x', '--rule', 'r'],
      ['--check', 'Not A Name', '--rule', 'r', '--why', 'w'],
      ['--check', 'check:x', '--rule', 'r', '--why', 'It lives in /Users/someone/work/file.txt'],
      ['--check', 'check:x', '--rule', 'r', '--why', 'See C:\\Users\\someone\\file.txt'],
      ['--check', 'check:x', '--rule', 'r', '--why', 'First line\nsecond line'],
    ]) {
      const r = run(dir, ...bad);
      assert.notEqual(r.status, 0, bad.join(' '));
    }
    assert.deepEqual(files(dir), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a route of the program is no path outside the repository, a folder above it is', () => {
  const dir = project();
  try {
    const why = (text) => run(dir, '--check', 'check:x', '--rule', 'r', '--why', text).status;
    assert.equal(why('The route /api/items/ is called from a worker'), 0);
    assert.notEqual(why('See ../other-shop/list.txt'), 0);
    assert.notEqual(why('See ~/list.txt'), 0);
    assert.notEqual(why('See (/home/someone/list.txt)'), 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('an earlier file that cannot be read is named, and the new one is written', () => {
  const dir = project();
  try {
    assert.equal(run(dir, ...REFUSAL).status, 0);
    const [first] = files(dir);
    writeFileSync(join(dir, 'docs/work/refused', first), '{ "check": ');
    const r = run(dir, ...REFUSAL.slice(0, -1), 'Another job, the same refusal');
    assert.equal(r.status, 0, r.stderr);
    assert.equal(files(dir).length, 2);
    assert.match(r.stdout, new RegExp(`cannot be read.*${first}|${first}.*cannot be read`));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
