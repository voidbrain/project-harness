// F-173-T02 (owner 2026-12-29: "what's the point of making rules if then nothing enforces them", "we must check that
// rules are enforced and applied, and we must enforce that", "i dont want to go back to this next month again"):
// check-rules refuses a rule that nothing stands behind, and a check that never runs. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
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
const CI = 'on: pull_request\njobs:\n  checks:\n    steps:\n      - run: npm run check:fast\n      - run: npm test\n';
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
  for (const f of ['check-rules.mjs', 'ci-commands.mjs']) cpSync(join(dirname(tool), f), join(dir, 'tools', f));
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
  const set = {
    '.harness.json': JSON.stringify({
      ...ON,
      off: { 'check:lost': { reason: 'x', decided: 'the owner' } },
      conventions: { uiRoles: 'a.json' },
    }),
  };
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

// F-173-T03 (owner 2026-12-29: "other dormant settings?"): a check that is there and switched off says so, with a reason.
const ON = {
  audit: { dependencies: 'enforce' },
  sourceSize: { maxLines: 600 },
  mainWorkflows: [],
  workItems: { enabled: true, categoryRequired: true },
  coverage: { summary: 'coverage/x.json', enforce: true },
  conventions: { pureDirs: [['src/core/', []]] },
};
const WAITS = { reason: 'x', decided: 'the owner' };
const stamp = (change = {}) => ({
  '.harness.json': JSON.stringify({
    stacks: ['core', 'angular'],
    ...ON,
    off: { 'check:lost': { reason: 'needs a printer', decided: 'the owner' } },
    ...change,
  }),
  'docs/entities.json': '{"entities":[]}',
});

test('F-173-T03: with every setting on, or off for a written reason, the project passes', (t) => {
  let r = check(t, { entry: names, files: stamp() });
  assert.equal(r.code, 0, r.out);
  r = check(t, {
    entry: names,
    files: stamp({
      stacks: ['core'],
      conventions: undefined,
      coverage: undefined,
      off: {
        'check:lost': { reason: 'x', decided: 'the owner' },
        coverage: { reason: 'no code yet', step: 'F-001-T01' },
      },
    }),
  });
  assert.equal(r.code, 0, r.out);
});

test('F-173-T03: each dormant setting is refused by its name', (t) => {
  for (const [key, change] of [
    ['audit.dependencies', { audit: { dependencies: 'warn' } }],
    ['sourceSize', { sourceSize: undefined }],
    ['mainWorkflows', { mainWorkflows: undefined }],
    ['workItems.categoryRequired', { workItems: { enabled: true } }],
    ['coverage', { coverage: undefined }],
    ['coverage.enforce', { coverage: { summary: 'x' } }],
    ['conventions.pureDirs', { conventions: { pureDirs: [] } }],
    ['check:lost', { off: {} }],
  ]) {
    const r = check(t, { entry: names, files: stamp(change) });
    assert.equal(r.code, 1, key);
    assert.ok(r.out.includes(`${key} is switched off, and nothing says why`), `${key}: ${r.out}`);
  }
  let r = check(t, {
    entry: names,
    files: { ...stamp(), '.github/workflows/nightly.yml': 'on:\n  schedule:\n    - cron: "0 1 * * *"\n' },
  });
  assert.match(r.out, /mainWorkflows is switched off/, 'a nightly run that is not named');
  const flow = (on) =>
    check(t, { entry: names, files: { ...stamp(), '.github/workflows/after.yml': `on:\n${on}` } }).out;
  assert.match(flow('  push:\n    branches: [main]\n'), /switch it on, naming after\.yml/, 'a run after a merge');
  assert.doesNotMatch(flow('  push:\n    tags: ["v*"]\n'), /mainWorkflows/, 'a release has its reader');
  r = check(t, { entry: names, files: { ...stamp(), 'docs/entities.json': null } });
  assert.match(r.out, /docs\/entities\.json is switched off, and nothing says why/);
});

test('F-173-T03: a reason is written, its step is open, and it goes when the check is on', (t) => {
  const off = (key, value, change = {}) =>
    check(t, {
      entry: names,
      files: {
        ...stamp({ ...change, off: { 'check:lost': { reason: 'x', decided: 'the owner' }, [key]: value } }),
        'docs/work/tasks/F-001-T02.json': step('closed'),
      },
    }).out;
  assert.match(
    off('sourceSize', { reason: ' ' }, { sourceSize: undefined }),
    /sourceSize is switched off, and nothing says why/,
  );
  assert.match(
    off('sourceSize', { reason: 'x', step: 'F-001-T02' }, { sourceSize: undefined }),
    /F-001-T02 is closed, and sourceSize is still off/,
  );
  assert.match(
    off('sourceSize', { reason: 'x', step: 'F-009-T09' }, { sourceSize: undefined }),
    /F-009-T09 does not exist/,
  );
  assert.match(off('sourceSize', { reason: 'x' }), /sourceSize is on: take it out of "off"/);
  assert.match(off('nonsense', { reason: 'x' }), /"off" names nonsense, which is no check here/);
});

test('F-173-T03: a safety line that goes or changes is refused', (t) => {
  const shared = (lines) => ({
    'tools/rules-enforced.json': JSON.stringify({ version: 1, open: 0, safety: lines.map(ruleId), rules: {} }),
  });
  assert.equal(check(t, { entry: names, files: shared(SAFETY) }).code, 0);
  const r = check(t, { entry: names, files: shared([...SAFETY, 'Never: read a key.']) });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /a line of the harness's safety block is gone or reworded/);
  const more = check(t, { entry: names, files: shared(SAFETY.slice(1)) });
  assert.match(more.out, /safety line that is neither the harness's nor marked <!-- project -->/);
});

// F-173-T04 (promised to the owner 2026-12-29): a repair brings the test that keeps it repaired.
test('F-173-T04: a bug step is finished only with its test, or why none can show it', (t) => {
  const { dir } = check(t, { entry: names });
  const git = (...args) =>
    spawnSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], {
      encoding: 'utf8',
    });
  const bug = (id, status, ...acceptance) =>
    writeFileSync(
      join(dir, `docs/work/tasks/${id}.json`),
      JSON.stringify({ id, parent: id.slice(0, 5), status, acceptance }),
    );
  bug('B-001-T01', 'implemented', 'Repaired before the rule.');
  bug('B-002-T01', 'ready', 'It works.');
  git('init', '-q', '-b', 'main');
  git('add', '-A');
  git('commit', '-qm', 'before');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  const run = () => {
    const r = spawnSync(process.execPath, [join(dir, 'tools/check-rules.mjs')], { cwd: dir, encoding: 'utf8' });
    return { code: r.status, out: `${r.stdout}${r.stderr}` };
  };
  assert.equal(run().code, 0, run().out);
  bug('B-002-T01', 'implemented', 'It works.');
  assert.match(run().out, /B-002-T01: a repaired bug names the test that keeps it repaired/);
  assert.equal(run().code, 1);
  bug('B-002-T01', 'implemented', 'Failing test first: test/nowhere.test.mjs');
  assert.equal(run().code, 1, 'a test that does not exist');
  bug('B-002-T01', 'implemented', 'Failing test first: test/names.test.mjs');
  assert.equal(run().code, 0, run().out);
  bug('B-002-T01', 'closed', 'No test: only the printer shows it');
  assert.equal(run().code, 0, run().out);
});

// F-173-T05: the harness's files and rules are changed in the harness, not in one project.
test('F-173-T05: a copied file changed here is refused, unless it is a fork with its reason', (t) => {
  const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16);
  const list = (version = '15.0.0') => ({
    'tools/harness-files.json': JSON.stringify({ version, files: { 'core/tools/check-names.mjs': hash('same\n') } }),
  });
  const mine = (change) =>
    stamp({
      off: { 'check:lost': WAITS, 'deps:audit': WAITS, 'check:source-sizes': WAITS },
      version: '15.0.0',
      copied: { 'tools/check-names.mjs': 'core/tools/check-names.mjs' },
      ...change,
    });
  const run = (text, change, version) =>
    check(t, { entry: names, files: { ...mine(change), ...list(version), 'tools/check-names.mjs': text } });
  assert.equal(run('same\n').code, 0, run('same\n').out);
  assert.match(run('other\n').out, /tools\/check-names\.mjs is the harness's, and was changed here/);
  assert.equal(run('other\n', { forked: { 'tools/check-names.mjs': { why: 'ours reads a queue' } } }).code, 0);
  assert.match(run('other\n', { forked: { 'tools/check-names.mjs': { why: '' } } }).out, /was changed here/);
  assert.match(run('same\n', {}, '15.1.0').out, /harness-files\.json is of 15\.1\.0, and the project says 15\.0\.0/);
});

test('F-173-T05: a rule of the harness that is gone or reworded says why', (t) => {
  const gone = 'Every bug has a test.';
  const files = {
    'tools/rules-enforced.json': JSON.stringify({
      version: 1,
      open: 0,
      expected: [ruleId(gone), ruleId(SAFETY[0])],
      rules: {},
    }),
  };
  const r = check(t, { entry: names, files });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /a rule of the harness is gone or reworded/);
  const own = JSON.stringify({
    version: 1,
    open: 0,
    without: { [ruleId(gone)]: 'there is no code here' },
    rules: { ...judged, [ruleId('Names are plain words.')]: { rule: 'N', ...names } },
  });
  assert.equal(check(t, { entry: names, files: { ...files, 'docs/rules-enforced.json': own } }).code, 0);
});

test('F-173-T03: a check that a step calls by its command runs; one with another ending does not', (t) => {
  const at = (command) =>
    check(t, {
      entry: { ...names, check: 'check:lost' },
      files: { '.github/workflows/ci.yml': `${CI}      - run: ${command}\n` },
    }).out;
  assert.doesNotMatch(at('node tools/check-lost.mjs --github'), /check:lost never runs/);
  assert.match(at('node tools/check-lost.mjsx'), /check:lost never runs/);
});

// c8a2ddf5: a copied tool is verified with this repository's own fixtures.
// a489f016, F-173-T05: the lists a project compares itself with are this release's.
test('the hashes and the rule lists that projects copy are fresh', async () => {
  const { harnessLists } = await import('./harness-files.mjs');
  for (const [path, text] of Object.entries(harnessLists()))
    assert.equal(
      readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'),
      text,
      `${path}: node tools/harness-files.mjs`,
    );
});

// The independent review of 2026-12-29 found each of these passing, or refused in an honest project.
const flow = (text) => ({ '.github/workflows/ci.yml': text });
test('F-173 review: a check in a job or a workflow that cannot stop anything does not count', (t) => {
  for (const text of [
    CI.replace('  checks:\n', '  checks:\n    if: false\n'),
    CI.replace('  checks:\n', '  checks:\n    continue-on-error: true\n'),
    CI.replace('on: pull_request', 'on:\n  workflow_dispatch:'),
    CI.replace('- run: npm run check:fast', '- name: npm run check:fast\n        run: ls'),
    CI.replace('npm run check:fast', 'npm run check:fast || exit 0'),
    CI.replace('npm run check:fast', 'echo npm run check:fast'),
    CI.replace('npm run check:fast', 'npm run check:fast | cat'),
    CI.replace('npm run check:fast', 'if npm run check:fast; then ls; fi'),
    CI.replace('run: npm run check:fast', 'run: |\n          npm run check:fast ||\n            true'),
    CI.replace('run: npm run check:fast', 'run: |\n          set +e\n          npm run check:fast\n          exit 0'),
    CI.replace('- run: npm run check:fast', '- if: "false"\n        run: npm run check:fast'),
    CI.replace('- run: npm run check:fast', "- if: github.event_name == 'never'\n        run: npm run check:fast"),
    CI.replace('on: pull_request', '"on": workflow_dispatch'),
    CI.replace('on: pull_request', 'on:\n  schedule:\n    - cron: "1 2 * * *"'),
    CI.replace('on: pull_request', 'on:\n  workflow_dispatch:\n    inputs:\n      push:\n        type: string'),
  ])
    assert.match(check(t, { entry: names, files: flow(text) }).out, /check:names never runs in CI/, text);
});

test('F-173 review: honest shapes of a workflow count', (t) => {
  for (const text of [
    `${CI}  later:\n    if: false\n    steps:\n      - run: ls\n`,
    CI.replace('npm run check:fast', 'npm run --if-present check:fast'),
    CI.replace(
      '- run: npm run check:fast',
      '- name: Fast\n        run: |\n          set -e\n          npm run check:fast',
    ),
    CI.replace('    steps:', '    strategy:\n      matrix:\n        script: [check:names, lint]\n    steps:').replace(
      'npm run check:fast',
      'npm run ${{ matrix.script }}',
    ),
    CI.replace('on: pull_request', 'on:\n  pull_request:\n  workflow_dispatch:').replaceAll('\n', '\r\n'),
    CI.replace('npm run check:fast', 'npm run check:fast && (gh pr view || true)'),
    CI.replace('run: npm run check:fast', 'run: >-\n          npm run\n          check:fast'),
    CI.replace('npm run check:fast', 'npm run check:fast || exit 1'),
    CI.replace(
      'run: npm run check:fast',
      'run: |\n          failed=0\n          npm run check:fast || failed=1\n          exit "$failed"',
    ),
    CI.replace(
      '- run: npm run check:fast',
      "- if: github.event_name == 'pull_request'\n        run: npm run check:fast",
    ),
  ])
    assert.equal(
      check(t, { entry: names, files: flow(text) }).code,
      0,
      text + check(t, { entry: names, files: flow(text) }).out,
    );
});

test('F-173 review: a rule is not answered away', (t) => {
  assert.match(check(t, { entry: { by: 'text' } }).out, /"no rule" without a reason/);
  assert.equal(check(t, { entry: { by: 'text', why: 'this is only a link' } }).code, 0);
  assert.match(check(t, { entry: { by: 'text', why: 'x' } }).out, /"no rule" without a reason/);
  assert.match(check(t, { entry: { by: 'judgement', who: 'x' } }).out, /names nobody who decides/);
  assert.match(check(t, { entry: { ...names, proof: 'tools/check-names.mjs' } }).out, /no proof of itself/);
  for (const command of ['node tools/check-names.mjs || true', 'echo ok', 'node tools/check-names.mjs; exit 0'])
    assert.match(
      check(t, {
        entry: names,
        files: { 'package.json': JSON.stringify({ scripts: { ...PACKAGE.scripts, 'check:names': command } }) },
      }).out,
      /check:names never runs in CI/,
      command,
    );
  const swallowed = {
    scripts: {
      ...PACKAGE.scripts,
      'check:names': 'node tools/check-names.mjs || true',
      lint: 'npm run check:names; true',
    },
  };
  assert.match(
    check(t, {
      entry: { ...names, check: 'tools/check-names.mjs' },
      files: { 'package.json': JSON.stringify(swallowed) },
    }).out,
    /check-names\.mjs never runs in CI/,
  );
  assert.match(check(t, { entry: { ...names, proof: 'harness' } }).out, /proof of the harness's own answers only/);
  assert.match(check(t, { entry: { ...names, check: '.github/workflows/ci.yml' } }).out, /a workflow is no check/);
  const shared = { [ruleId('Names are plain words.')]: { rule: 'N', ...names } };
  const files = { 'tools/rules-enforced.json': JSON.stringify({ version: 1, open: 0, rules: shared }) };
  assert.match(check(t, { entry: { by: 'text', why: 'x' }, files }).out, /the harness says this is a rule/);
});

test("F-173 review: an open step of the harness is not the project's step of the same number", (t) => {
  const files = {
    'tools/rules-enforced.json': JSON.stringify({
      version: 1,
      open: 1,
      rules: { [ruleId('Names are plain words.')]: { rule: 'N', by: 'open', step: 'F-001-T01' } },
    }),
    'docs/work/tasks/F-001-T01.json': step('closed'),
  };
  assert.equal(check(t, { files }).code, 0, check(t, { files }).out);
});

test('F-173 review: "open" and the known sizes never rise above the default branch; a verified bug needs its test', (t) => {
  const entry = { by: 'open', step: 'F-001-T01' };
  const { dir } = check(t, { entry: names });
  const git = (...args) =>
    spawnSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args]);
  git('init', '-q', '-b', 'main');
  git('add', '-A');
  git('commit', '-qm', 'before');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  const run = (env = {}) =>
    spawnSync(process.execPath, [join(dir, 'tools/check-rules.mjs')], {
      cwd: dir,
      encoding: 'utf8',
      env: { ...process.env, ...env },
    });
  const rules = { ...judged, [ruleId('Names are plain words.')]: { rule: 'N', ...entry } };
  writeFileSync(join(dir, 'docs/rules-enforced.json'), JSON.stringify({ version: 1, open: 1, rules }));
  assert.match(run().stderr, /"open" rose from 0 to 1/);
  writeFileSync(join(dir, 'docs/work/tasks/B-003-T01.json'), JSON.stringify({ id: 'B-003-T01', status: 'verified' }));
  assert.match(run().stderr, /B-003-T01: a repaired bug names the test/);
  mkdirSync(join(dir, 'src'));
  writeFileSync(join(dir, 'src/inspector.ts'), '');
  writeFileSync(
    join(dir, 'docs/work/tasks/B-003-T01.json'),
    JSON.stringify({ id: 'B-003-T01', status: 'verified', acceptance: ['see src/inspector.ts'] }),
  );
  assert.match(run().stderr, /B-003-T01: a repaired bug names the test/, 'a file with "spec" in its name is no test');
  git('update-ref', '-d', 'refs/remotes/origin/main');
  assert.match(run({ GITHUB_ACTIONS: 'true' }).stderr, /fetch-depth: 0/);
});

test('F-173 review: the list of copied files cannot be left out, nor a file of every project', (t) => {
  const copied = { copied: { 'tools/check-names.mjs': 'core/tools/check-names.mjs' }, version: '15.0.0' };
  assert.match(check(t, { entry: names, files: stamp(copied) }).out, /tools\/harness-files\.json is missing/);
  const list = (core) => ({ 'tools/harness-files.json': JSON.stringify({ version: '15.0.0', core, files: {} }) });
  const run = (core, change) =>
    check(t, { entry: names, files: { ...stamp({ ...copied, ...change }), ...list(core) } });
  assert.match(run(['core/tools/other.mjs'], { off: { 'core/tools/other.mjs': 1 } }).out, /neither/);
  assert.match(run(['core/tools/check-names.mjs']).out, /has no hash of core\/tools\/check-names\.mjs/);
  assert.match(run(['core/tools/other.mjs']).out, /core\/tools\/other\.mjs is neither in "copied" nor in "forked"/);
  assert.doesNotMatch(run(['core/tools/other.mjs'], { forked: { 'tools/other.mjs': { why: 'ours' } } }).out, /neither/);
});

test('F-173 review: a setting without the script that reads it is off, and off has an end or a decision', (t) => {
  const list = { 'tools/harness-files.json': JSON.stringify({ version: '15.0.0', core: [], files: {} }) };
  const r = check(t, { entry: names, files: { ...stamp({ version: '15.0.0' }), ...list } });
  assert.match(r.out, /deps:audit is switched off/);
  assert.match(r.out, /check:source-sizes is switched off/);
  assert.match(
    check(t, { entry: names, files: stamp({ sourceSize: { maxLines: 1e9 } }) }).out,
    /sourceSize is switched off/,
  );
  assert.match(
    check(t, { entry: names, files: stamp({ off: { 'check:lost': { reason: 'x' } } }) }).out,
    /check:lost is off without an end/,
  );
});

test('F-173 review: --write adds the missing entries and keeps the others', (t) => {
  const { dir, code } = check(t, { args: ['--write'] });
  assert.equal(code, 0);
  const { rules } = JSON.parse(readFileSync(join(dir, 'docs/rules-enforced.json'), 'utf8'));
  assert.deepEqual(rules[ruleId('Names are plain words.')], { rule: 'Names are plain words.', by: '' });
  assert.equal(rules[ruleId(SAFETY[0])].who, 'the owner');
});

test("F-173-T10: a harness rule in the project's own words keeps the harness's answer, another rule does not", (t) => {
  const model = '**A part**: first search the shared library.';
  const given = (more) =>
    JSON.stringify({
      version: 1,
      open: 0,
      expected: [ruleId(model)],
      rules: { [ruleId(model)]: { rule: model.slice(0, 30), by: 'check', check: 'check:names', proof: 'harness' } },
      ...more,
    });
  const entry = { by: 'check', check: 'check:names', proof: 'harness', like: ruleId(model) };
  const run = (rule, e) =>
    check(t, {
      rule,
      files: {
        'tools/rules-enforced.json': given(),
        'docs/rules-enforced.json': JSON.stringify({
          version: 1,
          open: 0,
          rules: { ...judged, [ruleId(rule)]: { rule: rule.slice(0, 30), ...e } },
        }),
      },
    });
  let r = run('**A part**: first search Bricks.', entry);
  assert.equal(r.code, 0, r.out);
  r = run('**A colour**: first search Bricks.', entry);
  assert.match(r.out, /"harness" is the proof of the harness's own answers only/, 'another rule');
  assert.match(r.out, /a rule of the harness is gone or reworded/);
  r = run('**A part**: first search Bricks.', {
    by: 'judgement',
    who: 'the independent reviewer',
    like: ruleId(model),
  });
  assert.match(r.out, /a rule of the harness is gone or reworded/, 'a weaker answer');
});
