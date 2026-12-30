// F-173: what the independent readings of check-rules found, each refused now. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ruleId } from '../core/tools/check-rules.mjs';
import { hashOf } from '../core/tools/tighter.mjs';
import { CI, PACKAGE, SAFETY, check, gitIn, judged, names, stamp, step, tooled } from './rules-fixture.mjs';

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
  const git = (...args) => gitIn(dir, ...args);
  git('init', '-q', '-b', 'main');
  git('add', '-A');
  git('commit', '-qm', 'before');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  const run = (env) => tooled(dir, [], env);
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

test('F-173-T34: Dependabot settings a project extended are its own; built views need their workflow, others do not', (t) => {
  const core = ['core/.github/dependabot.yml', 'core/.github/workflows/backlog-views.yml', 'core/tools/new.mjs'];
  const list = JSON.stringify({ version: '1.0.0', core, files: Object.fromEntries(core.map((f) => [f, 'x'])) });
  const missing = (stamp) =>
    check(t, {
      entry: names,
      files: {
        '.harness.json': JSON.stringify({ version: '1.0.0', copied: { 'a.md': 'core/a.md' }, ...stamp }),
        'tools/harness-files.json': list,
      },
    })
      .out.split('\n')
      .flatMap((l) => /: core\/(\S+) is neither in "copied"/.exec(l)?.[1] ?? []);
  const [dependabot, views, tool] = core.map((f) => f.slice(5));
  assert.deepEqual(missing({}), [dependabot, tool], 'no source-owned records, so no views to publish');
  assert.deepEqual(missing({ workItems: { enabled: true } }), [dependabot, views, tool]);
  assert.deepEqual(missing({ workItems: { enabled: true, views: 'live' } }), [dependabot, tool]);
  const adapted = Object.fromEntries(core.map((f) => [f.slice(5), f]));
  assert.deepEqual(missing({ workItems: { enabled: true }, adapted }), [views, tool], 'no other file is adapted away');
});

test('F-173-T31: a landing section that would stop every lander is refused before it is on main', (t) => {
  const said = (text) =>
    check(t, { entry: names, files: { '.harness.json': text } })
      .out.split('\n')
      .filter((l) => /^\.harness\.json/.test(l) && /landing|JSON/.test(l))
      .join('\n');
  const landing = (value) => said(JSON.stringify({ landing: value }));
  const url = 'http://127.0.0.1:9/may-merge';
  assert.match(landing({ mergeCheck: url, note: 'why' }), /landing\.note is not known/);
  assert.match(landing({ mergeCheck: null }), /landing\.mergeCheck must be a local http URL/);
  assert.match(landing({ waitService: 'http://example.com/' }), /landing\.waitService must be a local http URL/);
  assert.match(landing([url]), /landing must be an object/);
  assert.match(said(`{ "landing": { "mergeCheck": "${url}" }, }`), /cannot be read .*JSON/);
  assert.match(said('[]'), /not a JSON object/);
  assert.equal(landing({ mergeCheck: url, waitService: 'http://localhost:9/' }), '');
  assert.equal(said('{}'), '');
});

test("F-173-T34: Dependabot's newer pin of an action is no change of a copied workflow, all else is", (t) => {
  const flow = `on: push\njobs:\n  a:\n    steps:\n      - uses: actions/checkout@${'a'.repeat(40)} # v4.1.0\n      - run: ls\n`;
  const source = 'core/.github/workflows/maintenance.yml';
  const changed = (text) => {
    const files = {
      '.harness.json': JSON.stringify({ version: '1.0.0', copied: { '.github/workflows/maintenance.yml': source } }),
      'tools/harness-files.json': JSON.stringify({ version: '1.0.0', core: [], files: { [source]: hashOf(flow) } }),
      '.github/workflows/maintenance.yml': text,
    };
    return /maintenance\.yml is the harness's, and was changed here/.test(check(t, { entry: names, files }).out);
  };
  assert.equal(changed(flow), false);
  assert.equal(changed(flow.replace(/@a+ # v4.1.0/, `@${'b'.repeat(40)} # v5`)), false);
  assert.equal(changed(flow.replace(/@a+ # v4.1.0/, '@v5')), true, 'a tag is no pin');
  assert.equal(changed(flow.replace('actions/checkout', 'evil/checkout')), true);
  assert.equal(changed(flow.replace('run: ls', 'run: ls -a')), true);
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
