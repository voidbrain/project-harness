// F-165-T01: core/tools/passed-tree.mjs, the plan output that lets main skip a tree its pull request passed in full.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TOOL = fileURLToPath(new URL('../core/tools/passed-tree.mjs', import.meta.url));
const { heavySteps, mayBePartial, passedInFull, testedHead } = existsSync(TOOL) ? await import(TOOL) : {};
const PATH_CI = '.github/workflows/ci.yml';
const CI = `name: CI
jobs:
  check:
    outputs:
      tree_passed: \${{ steps.tree.outputs.tree_passed }}
    steps:
      - name: Lint
        run: npm run lint
      - name: Unit tests # slow
        if: steps.plan.outputs.records_only != 'true' && steps.tree.outputs.tree_passed != 'true'
        run: npm test
  e2e:
    needs: check
    steps:
      # tree_passed != 'true' in a comment counts for nothing
      - name: 'Browser tests'
        if: needs.check.outputs.tree_passed != 'true'
        run: npm run e2e
`;

const RECORDS = JSON.stringify({ verification: { enabled: true, level: 'records' } });

function repository(t) {
  const root = mkdtempSync(join(tmpdir(), 'passed tree '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (...a) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'gc.auto=0', ...a], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  const commit = (path, text) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
    git('add', '-A');
    git('commit', '-qm', path);
  };
  const merge = () => git('merge', '-q', '--no-ff', '-m', 'merge', 'work');
  git('init', '-q', '-b', 'main');
  commit(PATH_CI, CI);
  commit('.harness.json', RECORDS);
  git('switch', '-qc', 'work');
  commit('src/a.ts', 'a\n');
  const head = git('rev-parse', 'HEAD');
  git('switch', '-q', 'main');
  return { root, git, commit, merge, head };
}

test('the tested head: a merge with exactly the tree of a head that holds the main it landed on (F-165-T01)', (t) => {
  const { root, git, commit, merge, head } = repository(t);
  assert.equal(testedHead(root), null, 'not a merge');
  merge();
  assert.equal(testedHead(root), head);
  git('reset', '-q', '--hard', 'HEAD^1');
  commit('b.ts', 'b\n');
  merge();
  assert.equal(testedHead(root), null, 'main moved on: another tree');
  // main held b.ts only while the pull request ran: the same tree again, but the run tested it together with b.ts
  git('reset', '-q', '--hard', 'HEAD^1');
  git('revert', '--no-edit', 'HEAD');
  merge();
  assert.equal(git('rev-parse', 'HEAD^{tree}'), git('rev-parse', `${head}^{tree}`));
  assert.equal(testedHead(root), null, 'main moved on beside the head');
  git('reset', '-q', '--hard', 'HEAD^1');
  git('merge', '-q', '--squash', 'work');
  git('commit', '-qm', 'squash');
  assert.equal(testedHead(root), null, 'a squash has no head to look up');
});

test('the heavy steps are read from the workflow; one that cannot be read is an error (F-165-T01)', () => {
  assert.deepEqual(heavySteps(CI), ['Unit tests', 'Browser tests']);
  assert.deepEqual(heavySteps('jobs:\n  check:\n    steps:\n      - run: npm test\n'), []);
  const step = (text) => `jobs:\n  check:\n    steps:\n      - name: Lint\n        run: x\n${text}`;
  for (const [what, text] of Object.entries({
    'no name': step("      - if: steps.tree.outputs.tree_passed != 'true'\n        run: npm test\n"),
    'a name GitHub computes': step(
      "      - name: Test ${{ matrix.part }}\n        if: steps.tree.outputs.tree_passed != 'true'\n        run: x\n",
    ),
    'a condition over several lines': step(
      "      - name: Test\n        if: >-\n          steps.tree.outputs.tree_passed != 'true'\n        run: x\n",
    ),
    'an input of a reusable workflow': step(
      '  e2e:\n    uses: ./.github/workflows/e2e.yml\n    with:\n      tree_passed: ${{ needs.check.outputs.tree_passed }}\n',
    ),
    'a condition on a job': step(
      "  e2e:\n    if: needs.check.outputs.tree_passed != 'true'\n    steps:\n      - run: x\n",
    ),
  }))
    assert.throws(() => heavySteps(text), /tree_passed/, what);
});

const HEAVY = ['Unit tests', 'Browser tests'];
const RUN = {
  id: 7,
  event: 'pull_request',
  status: 'completed',
  conclusion: 'success',
  head_sha: 'abc',
  path: PATH_CI,
  head_repository: { full_name: 'o/r' },
};
const ok = (name, ...steps) => ({
  name,
  conclusion: 'success',
  steps: steps.map((s) => ({ name: s, conclusion: 'success' })),
});
const JOBS = { total_count: 2, jobs: [ok('check', 'Lint', 'Unit tests'), ok('e2e', 'Browser tests')] };
const edit = (value, change) => {
  const copy = structuredClone(value);
  change(copy);
  return copy;
};

test('a full run: green, on this head, of this repository and workflow, every job and heavy step run (F-165-T01)', () => {
  const want = { head: 'abc', repo: 'o/r', path: PATH_CI, heavy: HEAVY };
  assert.equal(passedInFull(RUN, JOBS, want), true);
  for (const change of [
    { event: 'push' },
    { status: 'in_progress' },
    { conclusion: 'cancelled' },
    { conclusion: 'failure' },
    { head_sha: 'abd' },
    { path: '.github/workflows/other.yml' },
    { head_repository: { full_name: 'fork/r' } },
    { head_repository: null },
  ])
    assert.equal(passedInFull({ ...RUN, ...change }, JOBS, want), false, JSON.stringify(change));
  for (const [what, change] of Object.entries({
    'a records-only run: its heavy step was skipped': (j) => (j.jobs[0].steps[1].conclusion = 'skipped'),
    'a heavy step that failed': (j) => (j.jobs[1].steps[0].conclusion = 'failure'),
    'a heavy step that is not there': (j) => j.jobs[1].steps.pop(),
    'a job without its steps': (j) => delete j.jobs[1].steps,
    'a skipped job': (j) => (j.jobs[1].conclusion = 'skipped'),
    'a cancelled job': (j) => (j.jobs[1].conclusion = 'cancelled'),
    'an answer that leaves jobs out': (j) => (j.total_count = 101),
    'no jobs': (j) => ((j.jobs = []), (j.total_count = 0)),
  }))
    assert.equal(passedInFull(RUN, edit(JOBS, change), want), false, what);
  assert.equal(passedInFull(RUN, JOBS, { ...want, heavy: [] }), false, 'no heavy step to prove');
  assert.equal(passedInFull(RUN, JOBS, { ...want, heavy: [...HEAVY, 'Unit tests'] }), false, 'one of two such steps');
});

/** The real tool as CI runs it, on a merge that landed `work`, with a gh that answers from files. */
function ciRun(t, { env = {}, runs = [RUN], jobs = JOBS, gh = null, change = (r) => r.merge() } = {}) {
  const r = repository(t);
  change(r);
  const bin = join(r.root, '.git/bin'),
    out = join(r.root, '.git/output'),
    page = join(r.root, '.git/summary');
  mkdirSync(bin);
  const answer = runs?.map((x) => ({ ...x, head_sha: x.head_sha === 'abc' ? r.head : x.head_sha }));
  writeFileSync(join(bin, 'runs.json'), JSON.stringify({ workflow_runs: answer }));
  writeFileSync(join(bin, 'jobs.json'), JSON.stringify(jobs));
  writeFileSync(
    join(bin, 'gh'),
    gh ?? `#!/bin/sh\ncase "$2" in */jobs*) cat "${bin}/jobs.json";; *) cat "${bin}/runs.json";; esac\n`,
  );
  chmodSync(join(bin, 'gh'), 0o755);
  const result = spawnSync(process.execPath, [TOOL], {
    cwd: r.root,
    encoding: 'utf8',
    env: {
      PATH: `${bin}${delimiter}${process.env.PATH}`,
      GITHUB_EVENT_NAME: 'push',
      GITHUB_REF: 'refs/heads/main',
      GITHUB_REPOSITORY: 'o/r',
      GITHUB_WORKFLOW_REF: `o/r/${PATH_CI}@refs/heads/main`,
      GITHUB_OUTPUT: out,
      GITHUB_STEP_SUMMARY: page,
      ...env,
    },
  });
  const read = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : '');
  return { status: result.status, output: read(out), page: read(page), stderr: result.stderr };
}

test('main skips the heavy steps on a tree its pull request passed in full, and says which run (F-165-T01)', (t) => {
  const { status, output, page, stderr } = ciRun(t);
  assert.equal(output, 'tree_passed=true\n', stderr);
  assert.equal(status, 0);
  assert.match(page, /heavy steps are skipped.*run 7/i);
});

test('every other run, and every doubt, runs everything (F-165-T01)', (t) => {
  for (const [what, options] of Object.entries({
    'a pull request': { env: { GITHUB_EVENT_NAME: 'pull_request', GITHUB_REF: 'refs/pull/1/merge' } },
    'a tag': { env: { GITHUB_REF: 'refs/tags/v1.0.0' } },
    'another branch': { env: { GITHUB_REF: 'refs/heads/work' } },
    'a manual run': { env: { GITHUB_EVENT_NAME: 'workflow_dispatch' } },
    'an unknown event': { env: { GITHUB_EVENT_NAME: undefined } },
    'an unknown workflow': { env: { GITHUB_WORKFLOW_REF: undefined } },
    'a direct push': { change: (r) => r.commit('c.ts', 'c\n') },
    'main moved on': { change: (r) => (r.commit('c.ts', 'c\n'), r.merge()) },
    'no run on that head': { runs: [] },
    'a records-only run': { jobs: edit(JOBS, (j) => (j.jobs[0].steps[1].conclusion = 'skipped')) },
    'gh fails': { gh: '#!/bin/sh\necho no >&2\nexit 1\n' },
    'gh answers no JSON': { gh: '#!/bin/sh\necho sorry\n' },
    'gh answers another shape': { runs: undefined, gh: '#!/bin/sh\necho "{}"\n' },
  })) {
    const { status, output, page } = ciRun(t, options);
    assert.equal(output, 'tree_passed=false\n', what);
    assert.equal(status, 0, what);
    assert.doesNotMatch(page, /skipped/i, what);
  }
});

// A green step does not say how much it ran: where a run may be partial, only the full-suite job proves it was not.
const onWork = (path, text) => (r) => {
  r.git('switch', '-q', 'work');
  r.commit(path, text);
  r.head = r.git('rev-parse', 'HEAD');
  r.git('switch', '-q', 'main');
  r.merge();
};
const edited = (from, to) => onWork(PATH_CI, CI.replace(from, to));
const settings = (verification) => onWork('.harness.json', JSON.stringify({ verification }));
const GROUPS = { enabled: true, level: 'groups' };

test('a run that may be partial proves nothing without the full-suite job (F-165-T01)', (t) => {
  const e2e = '  e2e:\n    needs: check\n';
  for (const [what, change] of Object.entries({
    'a matrix, of which the run had 1 of 4 legs': edited(
      e2e,
      `${e2e}    strategy:\n      matrix:\n        part: [1, 2, 3, 4]\n`,
    ),
    'a heavy step that runs only the selected groups': edited(
      'run: npm run e2e',
      'run: npm run e2e -- ${{ needs.check.outputs.groups }}',
    ),
    'a job that hands its steps the selected groups': edited(
      e2e,
      `${e2e}    env:\n      GROUPS: \${{ needs.check.outputs.groups }}\n`,
    ),
    'a reusable workflow': edited('jobs:\n', 'jobs:\n  more:\n    uses: ./.github/workflows/more.yml\n'),
    'the groups level': settings(GROUPS),
    'no level': settings({ enabled: true }),
    'the planner is off': settings({ enabled: false }),
    'a full-suite job that did not run': settings({ ...GROUPS, fullJob: 'full-suite' }),
  })) {
    const { output, page } = ciRun(t, { change });
    assert.equal(output, 'tree_passed=false\n', what);
    assert.match(page, /full/i, what);
  }
});

test('a heavy step that can run less on a pull request may be partial (F-165-T01)', () => {
  const records = { enabled: true, level: 'records' };
  const e2e = '  e2e:\n    needs: check\n';
  const run = (text) => CI.replace('run: npm test\n', `run: npm test ${text}\n`);
  for (const text of [
    run("${{ github.event_name == 'pull_request' && '-- --changed' || '' }}"),
    run('-- --since=${{ github.event.pull_request.base.sha }}'),
    run('-- --since=origin/${{ github.base_ref }}'),
    run('-- --branch=${{ github.head_ref }}'),
    run('-- --ref=${{ github.ref }}'),
    run("-- ${{ github['event_name'] }}"),
    run('-- --since=origin/$GITHUB_BASE_REF'),
    CI.replace(e2e, `${e2e}    env:\n      ONLY: \${{ github.event_name == 'pull_request' }}\n`),
    CI.replace(e2e, `${e2e}    env: { ONLY: '\${{ github.head_ref }}' }\n`),
    CI.replace('jobs:\n', 'env:\n  ONLY: ${{ github.base_ref }}\njobs:\n'),
  ]) {
    assert.notEqual(text, CI);
    assert.match(mayBePartial(text, records) ?? 'full', /event/, text);
  }
  // when a job runs, and which run a newer one cancels, does not change what a heavy step runs
  for (const text of [
    CI,
    CI.replace(e2e, `${e2e}    if: github.event_name == 'pull_request' || github.event_name == 'push'\n`),
    CI.replace('jobs:\n', 'concurrency:\n  group: ci-${{ github.ref }}\njobs:\n'),
    CI.replace('run: npm run lint', 'run: npm run lint -- ${{ github.base_ref }}'),
  ])
    assert.equal(mayBePartial(text, records), null, text);
});

test('the full-suite job of the settings proves such a run (F-165-T01)', (t) => {
  const change = settings({ ...GROUPS, fullJob: 'full-suite' });
  const jobs = edit(JOBS, (j) => (j.jobs.push(ok('full-suite', 'Everything passed')), (j.total_count = 3)));
  assert.equal(ciRun(t, { change, jobs }).output, 'tree_passed=true\n');
  jobs.jobs[2].conclusion = 'skipped';
  assert.equal(ciRun(t, { change, jobs }).output, 'tree_passed=false\n');
});

test('CI: every heavy step of the shipped workflows also waits on tree_passed, and the tool can read them (F-165-T01)', () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  for (const file of [PATH_CI, `angular/${PATH_CI}`, `solution/${PATH_CI}`]) {
    const text = readFileSync(join(root, file), 'utf8');
    const steps = text.split(/\n(?= {6}- )/).slice(1);
    const heavy = steps.filter((s) => /^ {8}if: .*records_only != 'true'/m.test(s));
    for (const s of heavy) assert.match(s, /^ {8}if: .*records_only != 'true' && .*tree_passed != 'true'$/m, file);
    assert.equal(heavySteps(text).length, heavy.length, file);
    if (!heavy.length) continue;
    assert.equal(mayBePartial(text, { enabled: true, level: 'records' }), null, `${file}: its green run is a full one`);
    const plan = steps.find((x) => /^ {8}id: plan$/m.test(x));
    assert.match(plan, /^ {8}if: github\.event_name == 'pull_request'/m, `${file}: silent on a push, which may skip`);
    const own = steps.filter((s) => /passed-tree\.mjs/.test(s));
    assert.equal(own.length, 1, file);
    assert.match(own[0], /^ {8}id: tree$/m);
    // the merge under test must not decide with its own tool to skip that tool's tests: main before it decides
    assert.match(own[0], /^ {8}if: github\.event_name == 'push'$/m, file);
    assert.match(own[0], /git show HEAD\^1:tools\/passed-tree\.mjs > "\$RUNNER_TEMP\/passed-tree\.mjs"/, file);
    assert.doesNotMatch(own[0], /node tools\//, file);
    assert.match(own[0], /^ {8}continue-on-error: true/m, `${file}: a step that fails leaves no output, and all runs`);
    assert.ok(text.indexOf(own[0]) < text.indexOf(heavy[0]), `${file}: before the heavy steps`);
    if (/needs\.check\.outputs\.tree_passed/.test(text))
      assert.match(text, /^ {6}tree_passed: \$\{\{ steps\.tree\.outputs\.tree_passed \}\}$/m, file);
  }
});
