// F-173-T69: check:fast runs every light check that CI runs (core/tools/check-fast.mjs), on invented projects.
// Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');
const SCRIPTS = {
  lint: 'eslint .',
  'format:check': 'prettier --check .',
  typecheck: 'tsc --noEmit',
  test: 'node --test',
  build: 'node build.mjs',
  'test:browser': 'playwright test',
  'check:names': 'node tools/check-names.mjs',
  'check:pr': 'node tools/check-pr.mjs',
  'check:own': 'node tools/check-own.mjs',
};
const LIST = { checks: { core: ['check:names', 'check:pr'] } };
const flow = (...runs) =>
  `on: pull_request\njobs:\n  checks:\n    runs-on: ubuntu-latest\n    steps:\n${runs.map((r) => `      - run: ${r}\n`).join('')}`;

/** What the tool says of an invented project: its check:fast, the commands of its CI, and what may differ. */
function say(t, fast, ci, { stamp = {}, scripts = {}, files = {} } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'check fast '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const all = {
    'package.json': JSON.stringify({ scripts: { ...SCRIPTS, ...(fast && { 'check:fast': fast }), ...scripts } }),
    '.harness.json': JSON.stringify(stamp),
    'tools/harness-files.json': JSON.stringify(LIST),
    '.github/workflows/ci.yml': flow(...ci),
    ...files,
  };
  for (const [path, text] of Object.entries(all)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  for (const name of ['check-fast.mjs', 'ci-commands.mjs'])
    cpSync(join(root, 'core/tools', name), join(dir, 'tools', name));
  const r = spawnSync(process.execPath, ['tools/check-fast.mjs'], { cwd: dir, encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}
const passes = (r) => assert.equal(r.code, 0, r.out);
const refuses = (r, ...texts) => {
  assert.equal(r.code, 1, r.out);
  for (const text of texts) assert.match(r.out, text);
};

test('F-173-T69: a light check that CI runs and check:fast does not is named and refused', (t) => {
  const r = say(t, 'npm run lint', ['npm run lint', 'npm run -s check:names', 'npm run typecheck']);
  refuses(r, /check:names/, /typecheck/);
  assert.doesNotMatch(r.out, /\blint\b/, 'what both run is not named');
  passes(say(t, 'npm run lint && npm run check:names', ['npm run lint', 'npm run -s check:names']));
});

test('F-173-T69: both sides are spread out through the scripts they call', (t) => {
  const scripts = { verify: 'npm run lint && npm run more', more: 'npm run -s check:names' };
  refuses(say(t, 'npm run lint', ['npm run verify'], { scripts }), /check:names/);
  passes(say(t, 'npm run verify', ['npm run lint', 'npm run check:names'], { scripts }));
  passes(say(t, 'npm run lint', ['npm run check:fast']));
});

test('F-173-T69: a step that starts the tool of a check itself runs that check', (t) => {
  refuses(say(t, 'npm run lint', ['node tools/check-names.mjs --github']), /check:names/);
});

test('F-173-T69: a part whose failure check:fast swallows is not run by it', (t) => {
  refuses(say(t, 'npm run lint && (npm run check:names || true)', ['npm run check:names']), /check:names/);
});

test('F-173-T69: every workflow counts, and one that no change starts does not', (t) => {
  const files = (on) => ({ '.github/workflows/more.yml': flow('npm run check:names').replace('pull_request', on) });
  refuses(say(t, 'npm run lint', ['npm run lint'], { files: files('push') }), /check:names/);
  passes(say(t, 'npm run lint', ['npm run lint'], { files: files('workflow_dispatch') }));
});

test('F-173-T69: a test, a build, a browser run, an install and a check outside the list are not light', (t) => {
  passes(
    say(t, 'npm run lint', [
      'npm ci',
      'npm run lint',
      'npm test',
      'npm run build',
      'npm run test:browser',
      'npm run check:own',
    ]),
  );
});

test("F-173-T69: a check that needs CI's data is excused with its reason, and only while it is needed", (t) => {
  const notHere = (entry) => ({ stamp: { checkFast: { notHere: entry } } });
  const ci = ['npm run lint', 'npm run check:pr'];
  passes(say(t, 'npm run lint', ci, notHere({ 'check:pr': 'It reads the number of the pull request.' })));
  refuses(say(t, 'npm run lint', ci, notHere({ 'check:pr': ' ' })), /check:pr/, /why/);
  const both = 'npm run lint && npm run check:pr';
  refuses(say(t, both, ci, notHere({ 'check:pr': 'It reads the number.' })), /check:pr/, /take it out/);
  refuses(say(t, both, ci, notHere({ 'check:gone': 'It reads the number.' })), /check:gone/, /take it out/);
});

test('F-173-T69: a project without check:fast, or without the list, is told what to copy', (t) => {
  refuses(say(t, '', ['npm run lint']), /check:fast/, /core\/package-scripts\.json/);
  refuses(say(t, 'npm run lint', ['npm run lint'], { files: { 'tools/harness-files.json': '{}' } }), /harness-files/);
});

test("F-173-T69: the template's own check:fast holds the light checks of its two workflows", (t) => {
  const { checkFast } = JSON.parse(read('core/.harness.json'));
  const scripts = JSON.parse(read('core/package-scripts.json'));
  for (const stack of ['core', 'angular'])
    passes(
      say(t, '', [], {
        stamp: { checkFast },
        scripts,
        files: {
          'tools/harness-files.json': read('core/tools/harness-files.json'),
          '.github/workflows/ci.yml': read(`${stack}/.github/workflows/ci.yml`),
        },
      }),
    );
});
