// F-173-T02: check-rules refuses a rule that nothing stands behind, and a check that never runs. npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ruleId } from '../core/tools/check-rules.mjs';
import { runsPython } from '../core/tools/ci-commands.mjs';
import { instructionId } from '../core/tools/procedures.mjs';
import {
  CI,
  ON,
  SAFETY,
  WAITS,
  agents,
  check,
  gitIn,
  judged,
  names,
  stamp,
  step,
  tooled,
  PACKAGE,
} from './rules-fixture.mjs';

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

test('a pytest file is a proof when a package script CI runs reaches it, and not when nothing runs it', (t) => {
  const proof = 'api/tests/test_names.py';
  const scripts = (extra) => JSON.stringify({ scripts: { ...PACKAGE.scripts, ...extra } });
  const ci = CI + '      - run: npm run test:py\n';
  const files = (script) => ({
    [proof]: '',
    'package.json': scripts(script),
    '.github/workflows/ci.yml': ci,
  });
  const entry = { ...names, proof };
  assert.equal(check(t, { entry, files: files({ 'test:py': 'python -m pytest api' }) }).code, 0);
  assert.equal(check(t, { entry, files: files({ 'test:py': `pytest ${proof}` }) }).code, 0);
  assert.equal(check(t, { entry, files: files({ 'test:py': 'pytest' }) }).code, 0);
  const lost = check(t, { entry, files: files({ 'test:py': 'pytest other' }) });
  assert.match(lost.out, /api\/tests\/test_names\.py never runs in CI/);
  assert.match(check(t, { entry, files: { [proof]: '' } }).out, /never runs in CI/);
  // a Python file that is no test is no proof
  assert.match(
    check(t, { entry: { ...names, proof: 'api/names.py' }, files: { 'api/names.py': '' } }).out,
    /a check is no proof of itself/,
  );
});

test('a pytest or unittest command in a CI step is a proof too; naming pytest without a run of tests is not', (t) => {
  const proof = 'api/tests/test_names.py';
  const entry = { ...names, proof };
  const step = (run) => ({ [proof]: '', '.github/workflows/ci.yml': `${CI}      - run: ${run}\n` });
  const script = (run) => ({
    ...step('npm run test:py'),
    'package.json': JSON.stringify({ scripts: { ...PACKAGE.scripts, 'test:py': run } }),
  });
  for (const run of [
    'pytest',
    'pytest api',
    `pytest -q ${proof}`,
    'python -m pytest api',
    'python3 -m unittest api/tests/test_names.py',
    '.venv/bin/pytest api',
    'uv run pytest api',
    'poetry run python -m pytest api',
    'coverage run -m pytest api',
  ])
    for (const files of [step(run), script(run)]) assert.equal(check(t, { entry, files }).code, 0, run);
  for (const run of [
    'pip install pytest',
    'python -m pip install pytest',
    'uv pip install pytest',
    'uv add pytest',
    'pytest --version',
    'pytest --collect-only api',
    'pytest other',
    'pytest api || true',
  ])
    for (const files of [step(run), script(run)])
      assert.match(check(t, { entry, files }).out, /test_names\.py never runs in CI/, run);
});

// F-173-T95: the options of a Python test command are told from its paths, and the folder it runs in counts.
test('a Python test command is read with its options, its paths and its folder', () => {
  const file = 'api/tests/test_names.py';
  for (const run of [
    'pytest --cov=src',
    'pytest --cov src',
    'python -m pytest api',
    'pytest -n 4 --maxfail=2 -p no:cacheprovider ./api/tests/',
    'pytest api --ignore=api/old',
    'pytest api/tests/test_names.py::test_one',
    'pytest api # all of them',
    'pytest api > out.txt',
    'cd api && pytest',
    'cd api && pytest tests',
    'cd ./api/tests && python -m pytest test_names.py',
    'uv run --directory api --locked pytest',
    'uv run --locked --extra dev python -m pytest api',
    'poetry -C api run pytest tests',
    'python -W error -m pytest api',
    'coverage run --source=api -m pytest',
    'python -m unittest discover -s api/tests -p "test_*.py"',
  ])
    assert.equal(runsPython(run, file), true, run);
  for (const run of [
    'pytest other --cov=api',
    'pytest other --cov api',
    'pytest --ignore=api/tests',
    `pytest --ignore ${file}`,
    'pytest api --ignore-glob=api/tests/*',
    'pytest other --rootdir=api',
    'pytest other # api',
    'cd other && pytest',
    'cd other && pytest api',
    'cd api && cd ../other && pytest',
    'cd "$PLACE" && pytest',
    'cd .. && pytest',
    'pytest --fixtures api',
    'pytest --markers',
    'pytest --setup-plan api',
    'pytest -k other',
    'pytest -m "not slow"',
    'pytest -m unit',
    "pytest -m 'unit and not slow' api",
    'uv run pytest -m smoke tests',
    'pytest -mslow',
    `pytest --deselect ${file}`,
    'uv run --directory other pytest',
    'uv run --directory other pytest api',
    'pytest --strict-markers other',
  ])
    assert.equal(runsPython(run, file), false, run);
  for (const run of ['pip install pytest', 'node tools/pytest.mjs', 'ruff check api'])
    assert.equal(runsPython(run, file), null, run);
});
test('a workflow step or a package script that changes the folder is followed, and a listed test file is not a run', (t) => {
  const proof = 'api/tests/test_names.py';
  const entry = { ...names, proof };
  const flow = (text) => check(t, { entry, files: { [proof]: '', '.github/workflows/ci.yml': CI + text } });
  for (const good of [
    '      - run: pytest\n        working-directory: api\n',
    '      - run: |\n          cd api\n          pytest tests\n',
  ])
    assert.equal(flow(good).code, 0, good);
  for (const bad of [
    '      - run: pytest\n        working-directory: other\n',
    '      - run: |\n          cd other\n          pytest\n',
    `      - run: pytest --ignore=${proof}\n`,
    `      - run: pytest other # ${proof}\n`,
  ])
    assert.match(flow(bad).out, /test_names\.py never runs in CI/, bad);
});

test('a check behind a setting is refused where the project lacks the setting', (t) => {
  const entry = { ...names, setting: 'conventions.uiRoles' };
  assert.match(check(t, { entry }).out, /needs conventions\.uiRoles in \.harness\.json/);
  const set = {
    '.harness.json': JSON.stringify({
      ...ON,
      off: { 'check:lost': WAITS },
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
        'check:lost': WAITS,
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
        ...stamp({ ...change, off: { 'check:lost': WAITS, [key]: value } }),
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
  assert.equal(
    run('other\n', { forked: { 'tools/check-names.mjs': { why: 'ours reads a queue of its own' } } }).code,
    0,
  );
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
  const { harnessLists, isCurrent } = await import('./harness-files.mjs');
  const lists = Object.entries(harnessLists());
  for (const [path, text] of lists)
    assert.ok(
      isCurrent(path, readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'), text),
      `${path}: node tools/harness-files.mjs`,
    );
  // a moved pin may wait for the release; a workflow without its hash may not
  const [path, text] = lists.find(([p]) => /harness-files/.test(p));
  const flow = Object.keys(JSON.parse(text).pinned)[0];
  const changed = (change) => {
    const list = JSON.parse(text);
    change(list.files);
    return isCurrent(path, JSON.stringify(list, null, 2), text);
  };
  assert.equal(
    changed((files) => (files[flow] = 'a'.repeat(16))),
    true,
  );
  assert.equal(
    changed((files) => delete files[flow]),
    false,
  );
  assert.equal(
    changed((files) => (files[flow] = '')),
    false,
  );
  assert.equal(
    changed((files) => (files['core/tools/new.mjs'] = 'a'.repeat(16))),
    false,
  );
});

// F-173-T21: script first.
test('F-173-T21: a skill or an agent says what in it needs judgement, or it is refused', (t) => {
  const run = (path, text) => check(t, { entry: names, files: { [path]: text } });
  const head = '---\nname: tidy\ndescription: Tidy the names.\n---\n\n';
  for (const path of ['skills/tidy/SKILL.md', '.claude/skills/tidy/SKILL.md', '.claude/agents/tidy.md']) {
    const bare = run(path, head + 'Run the script.\n');
    assert.equal(bare.code, 1, path);
    assert.match(bare.out, /tidy.*says nothing that needs judgement: make it a script or a check/);
    assert.equal(run(path, head + 'Judgement: yes.\n').code, 1, 'a word is no reason');
    const said = run(path, head + 'Judgement: which of two names a reader understands at once.\n');
    assert.equal(said.code, 0, said.out);
    const meta = run(
      path,
      head.replace('\n---\n\n', '\nmetadata:\n  judgement: which name a reader understands\n---\n\n'),
    );
    assert.equal(meta.code, 0, meta.out);
  }
});

// F-174-T06: an invented garden app whose pages nobody opens yet, with the harness's own answer and tools.
test('F-174-T06: the answer "by: check" of the page check is open while the project gives it no settings or no test', (t) => {
  const line = readFileSync('angular/docs/agents/angular.md', 'utf8')
    .split('\n')
    .find((l) => l.startsWith('- Every page passes the page check'));
  const id = instructionId(line);
  const shared = JSON.parse(readFileSync('core/tools/rules-enforced.json', 'utf8')).procedures[id];
  assert.equal(shared.by, 'check');
  const routes = "export const routes = [{ path: 'beds', component: Beds }];\n";
  const tool = (name) => readFileSync(`angular/tools/${name}`, 'utf8');
  const pages = { routes: ['/beds'], languages: ['en'], pairs: [] };
  const say = ({ own, pageCheck, test: browser, counted = 1 }) => {
    const r = check(t, {
      entry: names,
      files: {
        '.harness.json': JSON.stringify({
          stacks: ['core', 'angular'],
          ...ON,
          off: { 'check:lost': WAITS },
          pageCheck,
        }),
        'docs/entities.json': '{"entities":[]}',
        'docs/agents/angular.md': `# Garden\n\n${line}\n`,
        'src/app/app.routes.ts': routes,
        'src/main.ts': 'bootstrapApplication(App);\n',
        'tools/instruction-angular.mjs': tool('instruction-angular.mjs'),
        'tools/page-settings.mjs': tool('page-settings.mjs'),
        'tools/page-check.mjs': tool('page-check.mjs'),
        'tools/rules-enforced.json': JSON.stringify({
          version: '1.0.0',
          procedures: { [id]: shared },
          openProcedures: 0,
        }),
        'docs/instruction-counts.json': JSON.stringify({
          'pages-checked': { 'src/app/app.routes.ts': counted },
          'axe-per-route': { 'src/app/app.routes.ts': 1 },
        }),
        'e2e/beds.spec.ts': browser ?? '',
        'docs/rules-enforced.json': JSON.stringify({
          version: 1,
          open: 0,
          rules: { ...judged, [ruleId('Names are plain words.')]: { rule: 'Names', ...names } },
          ...(own && { procedures: { [id]: own }, openProcedures: 1 }),
        }),
      },
    });
    gitIn(r.dir, 'init', '-q', '-b', 'main');
    gitIn(r.dir, 'add', '-A');
    const again = tooled(r.dir);
    return `${again.stdout}${again.stderr}`;
  };
  const asks = /its check looks at nothing here \((.*?)\)/;
  assert.match(asks.exec(say({}))?.[1] ?? '', /no "pageCheck"/);
  assert.match(asks.exec(say({ pageCheck: pages }))?.[1] ?? '', /no browser test/);
  const waits = { by: 'open', step: 'F-001-T01', why: 'the page check has no browser test here yet' };
  assert.doesNotMatch(say({ own: waits }), /looks at nothing|openProcedures/);
  const runs = "import { checkPages } from '../tools/page-check.mjs';\n";
  assert.doesNotMatch(say({ pageCheck: pages, test: runs }), asks);
});
