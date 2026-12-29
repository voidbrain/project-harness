// F-108-T04: tracked source files over sourceSize.maxLines are named; no setting, no check. F-173-T08 (owner 2026-12-29:
// enforce what exists): they fail, unless docs/source-sizes.json had them and they did not grow.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const tool = fileURLToPath(new URL('../core/tools/check-source-sizes.mjs', import.meta.url));
const lines = (n) => 'x\n'.repeat(n);
function project(t, stamp, files) {
  const dir = mkdtempSync(join(tmpdir(), 'source sizes '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  execFileSync('git', ['init', '-q'], { cwd: dir });
  if (stamp) writeFileSync(join(dir, '.harness.json'), JSON.stringify(stamp));
  for (const [name, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), body);
  }
  execFileSync('git', ['add', '-A'], { cwd: dir });
  return spawnSync(process.execPath, [tool], { cwd: dir, encoding: 'utf8' });
}

test('a file over the budget is named, and fails', (t) => {
  const r = project(t, { sourceSize: { maxLines: 10 } }, { 'src/big.ts': lines(11), 'src/small.ts': lines(10) });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /src\/big\.ts: 11 lines/);
  assert.doesNotMatch(r.stderr, /small\.ts/);
});

test('the default budget is 600 lines once the setting exists', (t) => {
  const r = project(t, { sourceSize: {} }, { 'src/a.mjs': lines(601), 'src/b.mjs': lines(600) });
  assert.match(r.stderr, /src\/a\.mjs: 601 lines/);
  assert.doesNotMatch(r.stderr, /b\.mjs/);
});

test('an excluded path and a non-source file are not listed', (t) => {
  const r = project(
    t,
    { sourceSize: { maxLines: 10, exclude: ['src/generated/'] } },
    { 'src/generated/api.ts': lines(50), 'docs/long.md': lines(50) },
  );
  assert.equal(r.status, 0);
  assert.doesNotMatch(r.stdout, /api\.ts|long\.md/);
});

test('with no sourceSize setting the check is off', (t) => {
  const r = project(t, {}, { 'src/big.ts': lines(5000) });
  assert.equal(r.status, 0);
  assert.doesNotMatch(r.stdout, /big\.ts/);
});

test('a malformed .harness.json or no git repository fails: a check that did not run is no pass', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'source sizes '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, '.harness.json'), '{bad');
  const bad = spawnSync(process.execPath, [tool], { cwd: dir, encoding: 'utf8' });
  assert.equal(bad.status, 1);
  assert.match(bad.stdout + bad.stderr, /could not run/);
  writeFileSync(join(dir, '.harness.json'), JSON.stringify({ sourceSize: {} }));
  assert.equal(spawnSync(process.execPath, [tool], { cwd: dir, encoding: 'utf8' }).status, 1);
});

test('an exclude written ./src/ or with backslashes still excludes', (t) => {
  const r = project(
    t,
    { sourceSize: { maxLines: 10, exclude: ['./src/gen/', 'lib\\vendor\\'] } },
    { 'src/gen/a.ts': lines(50), 'lib/vendor/b.js': lines(50) },
  );
  assert.equal(r.status, 0);
  assert.doesNotMatch(r.stderr, /a\.ts|b\.js/);
});

test('F-173-T08: a listed file may not grow; the list never rises and never gets longer', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'source sizes '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  execFileSync('git', ['init', '-q'], { cwd: dir });
  mkdirSync(join(dir, 'docs'));
  const put = (name, n) => {
    writeFileSync(join(dir, name), lines(n));
    execFileSync('git', ['add', '-A'], { cwd: dir });
  };
  const check = (...args) => spawnSync(process.execPath, [tool, ...args], { cwd: dir, encoding: 'utf8' });
  const list = () => JSON.parse(readFileSync(join(dir, 'docs/source-sizes.json'), 'utf8'));
  writeFileSync(join(dir, '.harness.json'), JSON.stringify({ sourceSize: { maxLines: 10 } }));
  put('a.ts', 20);
  assert.equal(check('--write').status, 0);
  assert.deepEqual(list(), { 'a.ts': 20 });
  put('a.ts', 21);
  assert.match(check('--write').stderr, /a\.ts: 21 lines, 20 allowed/);
  assert.deepEqual(list(), { 'a.ts': 20 });
  put('a.ts', 15);
  put('b.ts', 11);
  assert.match(check('--write').stderr, /b\.ts: 11 lines, over 10/);
  assert.deepEqual(list(), { 'a.ts': 15 });
});

test('F-173-T08: a tool copied from the harness is split there, so it is not counted here', (t) => {
  const stamp = { sourceSize: { maxLines: 10 }, copied: { 'tools/big.mjs': 'core/tools/big.mjs' } };
  assert.equal(project(t, stamp, { 'tools/big.mjs': lines(50) }).status, 0);
});

test('F-173 review: a listed file may be renamed; it may not be excluded, or called a copy, to let it grow', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'source sizes '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...a) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...a], {
      cwd: dir,
      stdio: 'ignore',
    });
  const put = (name, text) => {
    mkdirSync(join(dir, name, '..'), { recursive: true });
    writeFileSync(join(dir, name), text);
  };
  const check = () => {
    git('add', '-A');
    return spawnSync(process.execPath, [tool], { cwd: dir, encoding: 'utf8' });
  };
  const settings = (more = {}, exclude = []) =>
    put('.harness.json', JSON.stringify({ sourceSize: { maxLines: 10, exclude }, ...more }));
  git('init', '-q', '-b', 'main');
  settings();
  put('a.ts', lines(20));
  put('docs/source-sizes.json', '{ "a.ts": 20 }');
  assert.equal(check().status, 0);
  git('commit', '-qm', 'before');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  put('a.ts', lines(40));
  settings({}, ['a.ts']);
  assert.match(check().stderr, /a\.ts: 40 lines, excluded in this change/);
  put('.harness.json', JSON.stringify({ sourceSize: { maxLines: 50 } }));
  assert.match(check().stderr, /maxLines rose to 50/);
  settings({ copied: { 'a.ts': 'core/none.ts' } });
  put('tools/harness-files.json', '{ "files": {} }');
  assert.match(check().stderr, /a\.ts: 40 lines, 20 allowed/);
  settings();
  rmSync(join(dir, 'a.ts'));
  put('b.ts', lines(20));
  put('docs/source-sizes.json', '{ "b.ts": 20 }');
  assert.equal(check().status, 0, check().stderr);
  put('c.ts', lines(20));
  put('docs/source-sizes.json', '{ "b.ts": 20, "c.ts": 20 }');
  assert.match(check().stderr, /c\.ts was raised or added/);
});
