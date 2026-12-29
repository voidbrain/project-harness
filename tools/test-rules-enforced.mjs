// F-173-T02 (owner 2026-12-29: "what's the point of making rules if then nothing enforces them", "we must check that
// rules are enforced and applied, and we must enforce that", "i dont want to go back to this next month again"):
// check-rules refuses a rule that nothing stands behind, and a check that never runs. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ruleId } from '../core/tools/check-rules.mjs';

const tool = fileURLToPath(new URL('../core/tools/check-rules.mjs', import.meta.url));
const SAFETY = [
  'On its own: branch, commit.',
  'Asks first: repository settings.',
  'Never: merge with a failing check.',
];
const agents = (...rules) =>
  `## Rules\n\n<!-- safety:start -->\n${SAFETY.map((r) => `- ${r}\n`).join('')}<!-- safety:end -->\n\n${rules.map((r) => `- ${r}\n`).join('')}`;
const CI = 'jobs:\n  checks:\n    steps:\n      - run: npm run check:fast\n      - run: npm test\n';
const PACKAGE = {
  scripts: {
    'check:fast': 'npm run lint && npm run check:names',
    lint: 'eslint .',
    'check:names': 'node tools/check-names.mjs',
    'check:lost': 'node tools/check-lost.mjs',
    test: 'node --test test/*.test.mjs',
  },
};
const judged = Object.fromEntries(
  SAFETY.map((r) => [ruleId(r), { rule: r.slice(0, 20), by: 'judgement', who: 'the owner' }]),
);
const step = (status) => JSON.stringify({ id: 'F-001-T01', status });

/** Runs check-rules in a project with one more rule, `rule`, and its entry. */
function check(t, { rule = 'Names are plain words.', entry, open = 0, files = {}, args = [] } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'harness enforced '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const all = {
    'AGENTS.md': agents(rule),
    'package.json': JSON.stringify(PACKAGE),
    '.github/workflows/ci.yml': CI,
    'tools/check-names.mjs': '',
    'tools/check-lost.mjs': '',
    'test/names.test.mjs': '',
    'docs/work/tasks/F-001-T01.json': step('ready'),
    'docs/rules-enforced.json': JSON.stringify({
      version: 1,
      open,
      rules: { ...judged, ...(entry && { [ruleId(rule)]: { rule: 'Names', ...entry } }) },
    }),
    ...files,
  };
  for (const [path, text] of Object.entries(all)) {
    if (text === null) continue;
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  cpSync(tool, join(dir, 'tools/check-rules.mjs'));
  const r = spawnSync(process.execPath, [join(dir, 'tools/check-rules.mjs'), ...args], { cwd: dir, encoding: 'utf8' });
  return { code: r.status, out: `${r.stdout}${r.stderr}`, dir };
}
const names = { by: 'check', check: 'check:names', proof: 'test/names.test.mjs' };

test('a rule with a check that CI runs, and a test that shows the refusal, passes', (t) => {
  const r = check(t, { entry: names });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /4 rules: 1 checked, 3 for judgement, 0 open/);
});

test('a rule nobody answered for is refused, and so is every rule when the list is missing', (t) => {
  let r = check(t);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /AGENTS\.md: nothing stands behind this rule[\s\S]*Names are plain words/);
  r = check(t, { entry: names, files: { 'docs/rules-enforced.json': null } });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /4 rule/);
});

test('a reworded rule is a new rule; an entry whose rule is gone is refused', (t) => {
  const r = check(t, { entry: names, files: { 'AGENTS.md': agents('Names are short plain words.') } });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /nothing stands behind this rule/);
  assert.match(r.out, /its rule is gone or reworded: Names/);
});

test('a check that is there and never runs is refused', (t) => {
  for (const [entry, files] of [
    [{ ...names, check: 'check:lost' }, {}],
    [{ ...names, check: 'tools/check-lost.mjs' }, {}],
    [names, { '.github/workflows/ci.yml': CI.replace('npm run check:fast', 'npm run lint') }],
    [
      names,
      {
        '.github/workflows/ci.yml': CI.replace(
          '- run: npm run check:fast',
          '- run: npm run check:fast\n        continue-on-error: true',
        ),
      },
    ],
    [names, { '.github/workflows/ci.yml': CI.replace('npm run check:fast', 'npm run check:fast || true') }],
    [
      names,
      {
        '.github/workflows/ci.yml': CI.replace(
          '- run: npm run check:fast',
          '- if: false\n        run: npm run check:fast',
        ),
      },
    ],
    [names, { '.github/workflows/ci.yml': CI.replace('- run: npm run check:fast', '# - run: npm run check:fast') }],
  ]) {
    const r = check(t, { entry, files });
    assert.equal(r.code, 1, JSON.stringify([entry, files]) + r.out);
    assert.match(r.out, /never runs in CI/);
  }
});

test('a check that does not exist, or that no test has seen refusing, is refused', (t) => {
  assert.match(check(t, { entry: { ...names, check: 'check:gone' } }).out, /check:gone does not exist/);
  assert.match(check(t, { entry: { by: 'check', check: 'check:names' } }).out, /no test shows that it refuses/);
  assert.match(
    check(t, { entry: { ...names, proof: 'test/gone.test.mjs' } }).out,
    /test\/gone\.test\.mjs does not exist/,
  );
  assert.match(
    check(t, { entry: { ...names, proof: 'tools/check-lost.mjs' } }).out,
    /tools\/check-lost\.mjs never runs in CI/,
  );
});

test('a check behind a setting is refused where the project lacks the setting', (t) => {
  const entry = { ...names, setting: 'conventions.uiRoles' };
  assert.match(check(t, { entry }).out, /needs conventions\.uiRoles in \.harness\.json/);
  const set = { '.harness.json': JSON.stringify({ conventions: { uiRoles: 'a.json' } }) };
  assert.equal(check(t, { entry, files: set }).code, 0);
});

test('an open rule needs a step that is still open, and the open ones never grow', (t) => {
  const entry = { by: 'open', step: 'F-001-T01' };
  assert.equal(check(t, { entry, open: 1 }).code, 0);
  for (const status of ['implemented', 'closed'])
    assert.match(
      check(t, { entry, open: 1, files: { 'docs/work/tasks/F-001-T01.json': step(status) } }).out,
      /F-001-T01 is (?:implemented|closed), and this rule is still open/,
    );
  assert.match(
    check(t, { entry, open: 1, files: { 'docs/work/tasks/F-001-T01.json': null } }).out,
    /F-001-T01 does not exist/,
  );
  assert.match(check(t, { entry, open: 0 }).out, /1 open rule\(s\), 0 allowed/);
  assert.match(check(t, { entry: names, open: 1 }).out, /lower "open" to 0/);
});

test('judgement names who decides; anything else is refused', (t) => {
  assert.match(check(t, { entry: { by: 'judgement' } }).out, /names nobody who decides/);
  assert.match(check(t, { entry: { by: 'hope' } }).out, /by must be check, judgement, open or text/);
});

test("the harness's own answers cover its rules in every project, and their checks must run there too", (t) => {
  const rule = 'Names are plain words.';
  const own = JSON.stringify({
    version: 1,
    rules: { [ruleId(rule)]: { rule: 'Names', by: 'check', check: 'check:names', proof: 'harness' } },
  });
  assert.equal(check(t, { files: { 'tools/rules-enforced.json': own } }).code, 0);
  const r = check(t, {
    files: {
      'tools/rules-enforced.json': own,
      '.github/workflows/ci.yml': CI.replace('npm run check:fast', 'npm run lint'),
    },
  });
  assert.match(r.out, /never runs in CI/);
  // A project may lack a rule of the harness: only its own entries can be out of date.
  const gone = JSON.stringify({
    version: 1,
    rules: { '00000000': { rule: 'Other stack', by: 'judgement', who: 'the owner' } },
  });
  assert.equal(check(t, { entry: names, files: { 'tools/rules-enforced.json': gone } }).code, 0);
});

test('area notes are read too', (t) => {
  const r = check(t, { entry: names, files: { 'docs/agents/areas/web.md': '# Web\n\n- Pages load fast.\n' } });
  assert.match(r.out, /docs\/agents\/areas\/web\.md: nothing stands behind this rule[\s\S]*Pages load fast/);
});
