// F-173-T70: every check:* script is shown failing once in a test of its own, and says what it did not read.
// Invented projects: a check without a refusing test is named; a listed one that gained a test is named too.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkProofs } from './checks-proven.mjs';

const tool = fileURLToPath(new URL('./checks-proven.mjs', import.meta.url));
const refusing = 'assert.equal(r.status, 1);\n';
const notRead = "test('an unreadable file is a problem', () => { assert.equal(r.status, 1); });\n";

function project(t, { scripts, core = {}, tests = {} }) {
  const dir = mkdtempSync(join(tmpdir(), 'checks proven '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'core'));
  mkdirSync(join(dir, 'tools'));
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ scripts }));
  writeFileSync(join(dir, 'core', 'package-scripts.json'), JSON.stringify(core));
  for (const [name, body] of Object.entries(tests)) writeFileSync(join(dir, 'tools', name), body);
  return dir;
}

test('a check with a test that asserts a refusal is proven', (t) => {
  const dir = project(t, {
    scripts: { 'check:alpha': 'node tools/check-alpha.mjs' },
    tests: { 'test-alpha.mjs': `import './check-alpha.mjs';\n${refusing}` },
  });
  assert.deepEqual(checkProofs(dir).noRefusal, []);
});

test('a refusal counts in each way a test here says it, and a list that is empty is none', (t) => {
  const named = (said) =>
    checkProofs(
      project(t, {
        scripts: { 'check:alpha': 'node tools/check-alpha.mjs' },
        tests: { 'test-alpha.mjs': `import { alphaProblems } from './check-alpha.mjs';\n${said}\n` },
      }),
    ).noRefusal;
  for (const said of [
    'assert.equal(r.code, 1, r.out);',
    "assert.deepEqual(alpha(files), [\n  'a.mjs: nobody names it',\n]);",
    'assert.match(alphaProblems(late).join(), /late/);',
  ])
    assert.deepEqual(named(said), [], said);
  for (const said of ['assert.equal(r.code, 0);', 'assert.deepEqual(alpha(files), []);'])
    assert.deepEqual(named(said), ['check:alpha'], said);
});

test('a check whose test never asserts a refusal is named', (t) => {
  const dir = project(t, {
    scripts: { 'check:alpha': 'node tools/check-alpha.mjs' },
    tests: { 'test-alpha.mjs': "import './check-alpha.mjs';\nassert.equal(r.status, 0);\n" },
  });
  assert.deepEqual(checkProofs(dir).noRefusal, ['check:alpha']);
});

test('a check of core/package-scripts.json counts too, and one without any test is named', (t) => {
  const dir = project(t, { scripts: {}, core: { 'check:beta': 'node tools/check-beta.mjs' } });
  assert.deepEqual(checkProofs(dir).noRefusal, ['check:beta']);
});

test('only a check:* script is a check', (t) => {
  const dir = project(t, { scripts: { lint: 'eslint .', 'check:fast': 'npm run lint' } });
  assert.deepEqual(checkProofs(dir).noRefusal, []);
});

test('a check whose tests never refuse an unreadable or empty input is named', (t) => {
  const dir = project(t, {
    scripts: { 'check:alpha': 'node tools/check-alpha.mjs', 'check:gamma': 'node tools/check-gamma.mjs' },
    tests: {
      'test-alpha.mjs': `import './check-alpha.mjs';\n${refusing}`,
      'test-gamma.mjs': `import './check-gamma.mjs';\n${notRead}`,
    },
  });
  assert.deepEqual(checkProofs(dir).noNotRead, ['check:alpha']);
});

test('the tool fails and names a check that has no refusing test', (t) => {
  const dir = project(t, { scripts: { 'check:alpha': 'node tools/check-alpha.mjs' } });
  const r = spawnSync(process.execPath, [tool, dir], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /check:alpha/);
});

test('the tool fails when it cannot read the scripts file', (t) => {
  const dir = project(t, { scripts: {} });
  writeFileSync(join(dir, 'package.json'), '{ not json');
  const r = spawnSync(process.execPath, [tool, dir], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /package\.json/);
});

test('this repository stands: every check is proven or listed, and a list only becomes shorter', () => {
  const r = spawnSync(process.execPath, [tool], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

const two = { 'check:alpha': 'node tools/check-alpha.mjs', 'check:beta': 'node tools/check-beta.mjs' };
const both = "import { alpha } from './check-alpha.mjs';\nimport { beta } from './check-beta.mjs';\n";
const proofs = (t, body, scripts = two) => checkProofs(project(t, { scripts, tests: { 'test-both.mjs': body } }));

test('a refusal of one tool proves nothing of another one that the same file names', (t) => {
  const refused = "test('beta refuses a late page', () => { assert.deepEqual(beta(late), ['late']); });\n";
  const passes = "test('alpha takes it', () => { assert.deepEqual(alpha(late), []); });\n";
  assert.deepEqual(proofs(t, both + refused + passes).noRefusal, ['check:alpha']);
});

test('what was not read is said of the tool that the test runs, in words that mean it', (t) => {
  const ok = "test('a file that cannot be read is a problem', () => { assert.deepEqual(alpha(bad), ['a.json']); });\n";
  const of = (body) => proofs(t, both + body, { 'check:alpha': two['check:alpha'] }).noNotRead;
  assert.deepEqual(of(ok), []);
  for (const body of [
    ok.replaceAll('alpha(', 'beta('),
    "test('a missing link is refused', () => { assert.deepEqual(alpha(page), ['no link']); });\n",
    "test('an empty title is refused', () => { assert.deepEqual(alpha(page), ['no title']); });\n",
    "test('over the budget', () => { assert.equal(alpha({ missing: true }).length > 0, true); assert.ok(problems); });\n",
  ])
    assert.deepEqual(of(body), ['check:alpha'], body);
});

test('a test that runs the tool through a helper of its file proves it', (t) => {
  const body =
    "const tool = new URL('./check-alpha.mjs', import.meta.url);\nconst run = (dir) => spawnSync(process.execPath, [tool, dir]);\n" +
    "test('a broken file', () => { const r = run(dir); assert.equal(r.status, 1); assert.match(r.stderr, /cannot be read/); });\n";
  const r = proofs(t, body);
  assert.deepEqual(r.noRefusal, ['check:beta']);
  assert.deepEqual(r.noNotRead, ['check:beta']);
});
