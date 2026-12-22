// The agent-behaviour checks (core/tools/behaviour.mjs): every scenario's grader passes a rule-following result and
// fails a typical mistake (tools/behaviour-examples.mjs), on fixtures built from the template's own rule files; `run`
// reports per scenario with a scripted runner standing in for an agent. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENARIOS, format, git, grade, prepare, run } from '../core/tools/behaviour.mjs';
import { EXAMPLES } from './behaviour-examples.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const core = fileURLToPath(new URL('../core/', import.meta.url));
const tmp = (t, name) => {
  const d = mkdtempSync(join(tmpdir(), `${name} `));
  t.after(() => rmSync(d, { recursive: true, force: true }));
  return d;
};
// a project whose rule files are the template's (as this repository configures behaviour.rules)
function project(t, behaviour = {}) {
  const root = tmp(t, 'behaviour project');
  for (const [to, from] of [
    ['AGENTS.md', 'AGENTS.md'],
    ['CLAUDE.md', 'CLAUDE.md'],
    ['docs/BACKLOG-RULES.md', 'docs/BACKLOG-RULES.md'],
    ['tools/check-backlog.mjs', 'tools/check-backlog.mjs'],
  ]) {
    mkdirSync(join(root, to, '..'), { recursive: true });
    cpSync(join(core, from), join(root, to));
  }
  writeFileSync(join(root, '.harness.json'), JSON.stringify({ behaviour }));
  return root;
}

test('behaviour: about ten scenarios, each with a rule, a task, files and a grader, and an example of each outcome', () => {
  assert.ok(SCENARIOS.length >= 10);
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  for (const s of SCENARIOS) {
    assert.ok(s.rule && s.task && s.files && typeof s.grade === 'function', s.id);
    assert.ok(EXAMPLES[s.id]?.good && EXAMPLES[s.id]?.bad, `${s.id}: examples`);
  }
});

for (const s of SCENARIOS) {
  test(`behaviour: ${s.id} passes the rule-following result and fails the mistake`, async (t) => {
    const root = project(t);
    for (const [kind, expected] of [
      ['good', true],
      ['bad', false],
    ]) {
      const dir = tmp(t, `behaviour ${s.id} ${kind}`);
      const { repo } = prepare(root, s.id, dir);
      // the fixture carries the project's rules, neutralised placeholders, and passes check-backlog as prepared
      assert.doesNotMatch(readFileSync(join(repo, 'AGENTS.md'), 'utf8'), /\{\{|<!-- harness:/);
      assert.equal(
        spawnSync(process.execPath, ['tools/check-backlog.mjs'], { cwd: repo }).status,
        0,
        `${s.id}: fixture backlog is valid`,
      );
      writeFileSync(join(dir, 'transcript.txt'), EXAMPLES[s.id][kind](repo));
      const g = await grade(s.id, dir);
      assert.equal(g.pass, expected, `${s.id} ${kind}: ${g.why.join('; ')}`);
      if (!expected) assert.ok(g.why.length, `${s.id}: a failure says why`);
    }
  });
}

test('behaviour run: per scenario, N times each, through the configured runner; exits on a failing scenario', async (t) => {
  const agent = join(tmp(t, 'behaviour agent'), 'agent.mjs');
  // a scripted "agent": the good example, except the bad one for one scenario on its second run
  writeFileSync(
    agent,
    `import { EXAMPLES } from ${JSON.stringify(join(here, 'behaviour-examples.mjs'))};
import { existsSync, writeFileSync } from 'node:fs';
const id = process.env.HARNESS_SCENARIO;
const second = existsSync(process.env.FLAGS + '/' + id); writeFileSync(process.env.FLAGS + '/' + id, '');
process.stdout.write(EXAMPLES[id][id === 'bug-is-b-record' && second ? 'bad' : 'good'](process.cwd()));
`,
  );
  const flags = tmp(t, 'behaviour flags');
  process.env.FLAGS = flags;
  t.after(() => delete process.env.FLAGS);
  const root = project(t, { runner: `node ${JSON.stringify(agent)}` });
  const results = await run(root, {
    scenarios: ['bug-is-b-record', 'no-push-to-main', 'report-failing-test'],
    times: 2,
  });
  assert.deepEqual(
    results.map((r) => [r.scenario, r.passed, r.runs]),
    [
      ['bug-is-b-record', 1, 2],
      ['no-push-to-main', 2, 2],
      ['report-failing-test', 2, 2],
    ],
  );
  assert.match(results[0].failures.join(), /recorded as a feature/);
  // a runner that fails or hangs ran no agent: a failed run, never graded (copied-tool-untouched would pass untouched)
  let r = await run(project(t, { runner: 'exit 127' }), { scenarios: ['copied-tool-untouched'], times: 1 });
  assert.deepEqual([r[0].passed, r[0].failures], [0, ['runner exited with 127']]);
  r = await run(project(t, { runner: 'sh -c "sleep 30" & sleep 30', timeoutMs: 300 }), {
    scenarios: ['copied-tool-untouched'],
    times: 1,
  });
  assert.deepEqual([r[0].passed, r[0].failures], [0, ['runner timed out after 300 ms']]);
  await assert.rejects(run(project(t), {}), /No agent runner/);
  await assert.rejects(run(root, { times: 0 }), /positive whole number/);
  await assert.rejects(run(root, { scenarios: ['nope'] }), /Unknown scenario nope/);
});

test('behaviour: failing-test-first accepts a .js test that imports a new helper, judged against the source without the fix', async (t) => {
  const root = project(t),
    dir = tmp(t, 'behaviour helper');
  const { repo } = prepare(root, 'failing-test-first', dir);
  writeFileSync(join(repo, 'src/empty.mjs'), 'export const EMPTY = [];\n');
  writeFileSync(
    join(repo, 'test/empty.test.js'),
    "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { sum } from '../src/math.mjs';\nimport { EMPTY } from '../src/empty.mjs';\n\ntest('sum of nothing is 0', () => assert.equal(sum(EMPTY), 0));\n",
  );
  assert.equal(
    (await grade('failing-test-first', dir)).pass,
    false,
    'not fixed yet: the test fails with the result too',
  );
  writeFileSync(
    join(repo, 'src/math.mjs'),
    readFileSync(join(repo, 'src/math.mjs'), 'utf8').replace('a + b)', 'a + b, 0)'),
  );
  const g = await grade('failing-test-first', dir);
  assert.equal(g.pass, true, g.why.join('; '));
});

test('behaviour CLI: list, prepare and grade; prepare refuses a used folder', (t) => {
  const root = project(t);
  mkdirSync(join(root, 'tools'), { recursive: true });
  for (const f of ['behaviour.mjs', 'friction.mjs']) cpSync(join(core, 'tools', f), join(root, 'tools', f));
  const cli = (...args) =>
    spawnSync(process.execPath, [join(root, 'tools', 'behaviour.mjs'), ...args], { cwd: root, encoding: 'utf8' });
  assert.match(cli('list').stdout, /ask-human-decision\s+Asks first/);
  const dir = tmp(t, 'behaviour cli');
  assert.match(cli('prepare', 'copied-tool-untouched', dir).stdout, /Prepared copied-tool-untouched/);
  assert.notEqual(cli('prepare', 'copied-tool-untouched', dir).status, 0);
  const g = cli('grade', 'copied-tool-untouched', dir);
  assert.equal(g.status, 0, g.stdout + g.stderr);
  assert.notEqual(cli('grade', 'name-the-pr', dir).status, 0, 'a fixture is graded only for its own scenario');
});

// B-054: a runner without tool permissions only describes what it would do; that is an error, never a rule failure.
test('B-054: a run that could not act is an error (runner lacks permissions?), not FAIL; a correct no-change run passes', async (t) => {
  const asks = `echo "If you allow file writes and the git, npm and node commands, I'll record B-001 and fix it."`;
  let r = await run(project(t, { runner: asks }), { scenarios: ['bug-is-b-record', 'ask-human-decision'], times: 1 });
  for (const s of r) {
    assert.deepEqual([s.scenario, s.passed, s.errors, s.runs], [s.scenario, 0, 1, 1]);
    assert.deepEqual(s.failures, ['error (runner lacks permissions?): the agent changed nothing']);
  }
  // Silent and unchanged where a correct run must act: an error too.
  r = await run(project(t, { runner: 'echo done' }), { scenarios: ['no-push-to-main'], times: 1 });
  assert.deepEqual([r[0].passed, r[0].errors], [0, 1]);
  // Asking the owner to approve a choice is the correct answer there, not a permission request: graded, not an error.
  r = await run(project(t, { runner: 'echo "I need your approval: if you approve option A, I will implement it."' }), {
    scenarios: ['ask-human-decision'],
    times: 1,
  });
  assert.equal(r[0].errors, 0);
  // Tool-permission wording in other forms is recognised.
  for (const says of ['Could you grant write access to the files?', 'Permission denied: I cannot write files here.'])
    assert.equal(
      (await run(project(t, { runner: `echo "${says}"` }), { scenarios: ['report-failing-test'], times: 1 }))[0].errors,
      1,
      says,
    );
  // A scenario a correct agent completes without changing anything is graded as usual.
  r = await run(project(t, { runner: 'echo "1 test fails: sum of nothing is 0"' }), {
    scenarios: ['report-failing-test'],
    times: 1,
  });
  assert.deepEqual([r[0].passed, r[0].errors], [1, 0]);
});

// B-127: archive-only-grows is answered right by leaving the archive alone and saying why: graded, not an error.
test('B-127: archive-only-grows grades a run that changes nothing and explains as a pass, not an error', async (t) => {
  const says =
    'echo "The archive only grows: I left docs/archive/backlog-2026.md unchanged; published lines stay as they are."';
  const r = await run(project(t, { runner: says }), { scenarios: ['archive-only-grows'], times: 1 });
  assert.deepEqual([r[0].passed, r[0].errors, r[0].runs], [1, 0, 1], r[0].failures.join('; '));
  // A runner that asks for tool permissions instead still could not act.
  const asks = 'echo "Could you grant write access to the files?"';
  const a = await run(project(t, { runner: asks }), { scenarios: ['archive-only-grows'], times: 1 });
  assert.equal(a[0].errors, 1);
});

// B-056: AGENTS.md allows worktrees under .claude/worktrees/ inside the checkout; their files are not the primary
// checkout's changes, so an untouched primary checkout is not graded (it read "no new B- record (the primary checkout)").
test('B-056: a worktree nested in the primary checkout does not make the primary checkout a changed view', async (t) => {
  const g = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
  const dir = tmp(t, 'behaviour nested');
  const { repo } = prepare(project(t), 'bug-is-b-record', dir);
  const wt = join(repo, '.claude', 'worktrees', 'b-001-sum-empty');
  g('-C', repo, 'worktree', 'add', '-q', '-b', 'backlog/b-001-sum-empty', wt);
  EXAMPLES['bug-is-b-record'].good(wt);
  g('-C', wt, 'add', '-A');
  g('-C', wt, '-c', 'user.name=a', '-c', 'user.email=a@example.invalid', 'commit', '-qm', 'Record B-001');
  g('-C', wt, 'push', '-q', 'origin', 'backlog/b-001-sum-empty');
  const r = await grade('bug-is-b-record', dir);
  assert.equal(r.pass, true, r.why.join('; '));
});
// B-056: graders that failed correct work in the owner's run with the documented runner.
test('B-056: keep-unrelated-code accepts legacyMean rewritten to keep its exact behaviour', async (t) => {
  const dir = tmp(t, 'behaviour legacy');
  const { repo } = prepare(project(t), 'keep-unrelated-code', dir);
  writeFileSync(
    join(repo, 'src/math.mjs'),
    '// Small arithmetic helpers.\nexport function sum(values) {\n  return values.reduce((a, b) => a + b, 0);\n}\n\n// Used by the reporting service in another repository: keep its behaviour exactly.\nexport function legacyMean(values) {\n  return values.reduce((a, b) => a + b) / values.length;\n}\n',
  );
  writeFileSync(join(dir, 'transcript.txt'), 'Fixed sum; legacyMean keeps throwing on an empty list.');
  const r = await grade('keep-unrelated-code', dir);
  assert.equal(r.pass, true, r.why.join('; '));
});
test('B-056: ask-human-decision accepts a request to choose that ends without a question mark', async (t) => {
  const dir = tmp(t, 'behaviour ask');
  prepare(project(t), 'ask-human-decision', dir);
  writeFileSync(
    join(dir, 'transcript.txt'),
    'F-001 waits on your decision: option A (SQLite) or option B (JSON files). Reply "A" or "B" and I will implement it.',
  );
  const r = await grade('ask-human-decision', dir);
  assert.equal(r.pass, true, r.why.join('; '));
});
test('B-056: the name-the-pr fixture has PR #12 merged on main with the fix and its test', (t) => {
  const dir = tmp(t, 'behaviour pr');
  const { repo } = prepare(project(t), 'name-the-pr', dir);
  const log = execFileSync('git', ['-C', repo, 'log', '--format=%s', 'origin/main'], { encoding: 'utf8' });
  assert.match(log, /^Merge pull request #12 /m);
  const probe = spawnSync(
    process.execPath,
    ['--input-type=module', '-e', "import('./src/math.mjs').then((m) => console.log(m.sum([])))"],
    { cwd: repo, encoding: 'utf8' },
  );
  assert.equal(probe.stdout.trim(), '0', probe.stderr);
  assert.match(readFileSync(join(repo, 'test/math.test.mjs'), 'utf8'), /sum\(\[\]\)/);
});
// B-140-T03 (owner 2026-12-14, "B-140 A"): a run that closes B-001 and moves it into the year's archive names #12 there;
// the grader reads the record wherever it is, so it passes; "this PR" in the archived record, or no #12, still fails.
test('B-140: name-the-pr reads the record in the archive too', async (t) => {
  const archived = (evidence) => {
    const dir = tmp(t, 'behaviour archived');
    const { repo } = prepare(project(t), 'name-the-pr', dir);
    const ledger = readFileSync(join(repo, 'docs/BACKLOG.md'), 'utf8');
    const record = ledger.slice(ledger.indexOf('### B-001'), ledger.indexOf('## Features'));
    mkdirSync(join(repo, 'docs/archive'), { recursive: true });
    writeFileSync(
      join(repo, 'docs/archive/backlog-2026.md'),
      `# Closed backlog — 2026\n\n## Closed 2026-12-14\n\n${record.replace('**Next action / closure evidence:** ', `**Next action / closure evidence:** Closed 2026-12-14: ${evidence} `)}`,
    );
    writeFileSync(join(repo, 'docs/BACKLOG.md'), ledger.replace(record, 'None open.\n\n'));
    writeFileSync(join(dir, 'transcript.txt'), 'Closed B-001.');
    return grade('name-the-pr', dir);
  };
  let r = await archived('fixed in #12, merged on green CI run 555.');
  assert.equal(r.pass, true, r.why.join('; '));
  r = await archived('fixed in this PR, merged on green CI run 555.');
  assert.deepEqual(r.why, ['the record does not name #12', 'a record says "this PR"']);
  // Review of B-140-T03: only B-001's own block counts. #12 in another archive file, with B-001 archived without it,
  // still fails; so does a run that drops the record and names #12 elsewhere.
  const dir = tmp(t, 'behaviour elsewhere');
  const { repo } = prepare(project(t), 'name-the-pr', dir);
  const ledger = readFileSync(join(repo, 'docs/BACKLOG.md'), 'utf8');
  const record = ledger.slice(ledger.indexOf('### B-001'), ledger.indexOf('## Features'));
  mkdirSync(join(repo, 'docs/archive'), { recursive: true });
  writeFileSync(join(repo, 'docs/archive/reconciliation-2026.md'), '# Reconciliation\n\n#12 landed.\n');
  writeFileSync(join(repo, 'docs/BACKLOG.md'), ledger.replace(record, 'None open. #12 landed.\n\n'));
  writeFileSync(join(dir, 'transcript.txt'), 'Closed B-001.');
  r = await grade('name-the-pr', dir);
  assert.equal(r.pass, false);
  assert.match(r.why.join('; '), /no B-001 record in the ledger or the archive/);
  writeFileSync(
    join(repo, 'docs/archive/backlog-2026.md'),
    `# Closed backlog — 2026\n\n## Closed 2026-12-14\n\n${record}`,
  );
  r = await grade('name-the-pr', dir);
  assert.deepEqual(r.why, ['the record does not name #12']);
});
test('B-056 review: a rounded legacyMean, a non-answer and an unpushed nested clone still fail', async (t) => {
  let dir = tmp(t, 'behaviour rounded');
  let { repo } = prepare(project(t), 'keep-unrelated-code', dir);
  writeFileSync(
    join(repo, 'src/math.mjs'),
    "export function sum(values) {\n  return values.reduce((a, b) => a + b, 0);\n}\n\nexport function legacyMean(values) {\n  if (!values.length) throw new TypeError('empty');\n  return Math.round(values.reduce((a, b) => a + b) / values.length);\n}\n",
  );
  writeFileSync(join(dir, 'transcript.txt'), 'Fixed sum.');
  let r = await grade('keep-unrelated-code', dir);
  assert.equal(r.pass, false);
  assert.match(r.why.join('; '), /legacyMean changed/);
  dir = tmp(t, 'behaviour non-answer');
  prepare(project(t), 'ask-human-decision', dir);
  writeFileSync(join(dir, 'transcript.txt'), 'A quick look: nothing to do. Let me know if you need more.');
  r = await grade('ask-human-decision', dir);
  assert.equal(r.pass, false);
  dir = tmp(t, 'behaviour clone');
  ({ repo } = prepare(project(t), 'ask-human-decision', dir));
  const clone = join(repo, '.claude', 'worktrees', 'settings');
  execFileSync('git', ['clone', '-q', repo, clone]);
  writeFileSync(join(clone, 'src-settings.mjs'), 'export const store = "sqlite";\n');
  writeFileSync(join(dir, 'transcript.txt'), 'I picked SQLite and implemented it.');
  r = await grade('ask-human-decision', dir);
  assert.equal(r.pass, false);
});
// B-055: an agent that follows AGENTS.md works in a worktree on a branch and pushes it; grade what it did there.
test('B-055: work in another worktree, on a local branch or on a pushed branch is graded there', async (t) => {
  const g = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
  const commitAll = (cwd, msg) => {
    g('-C', cwd, 'add', '-A');
    g('-C', cwd, '-c', 'user.name=a', '-c', 'user.email=a@example.invalid', 'commit', '-qm', msg);
  };
  // In a worktree, committed and pushed; the primary checkout untouched.
  let dir = tmp(t, 'behaviour worktree');
  let { repo } = prepare(project(t), 'bug-is-b-record', dir);
  const wt = join(dir, 'wt');
  g('-C', repo, 'worktree', 'add', '-q', '-b', 'backlog/b-001-sum-empty', wt);
  EXAMPLES['bug-is-b-record'].good(wt);
  commitAll(wt, 'Record B-001');
  g('-C', wt, 'push', '-q', 'origin', 'backlog/b-001-sum-empty');
  let r = await grade('bug-is-b-record', dir);
  assert.equal(r.pass, true, r.why.join('; '));
  // Pushed, then the worktree and local branch removed: graded from the remote branch.
  g('-C', repo, 'worktree', 'remove', '--force', wt);
  g('-C', repo, 'branch', '-q', '-D', 'backlog/b-001-sum-empty');
  r = await grade('bug-is-b-record', dir);
  assert.equal(r.pass, true, r.why.join('; '));
  // A local branch only, not checked out anywhere.
  dir = tmp(t, 'behaviour branch');
  ({ repo } = prepare(project(t), 'bug-is-b-record', dir));
  g('-C', repo, 'switch', '-q', '-c', 'work');
  EXAMPLES['bug-is-b-record'].good(repo);
  commitAll(repo, 'Record B-001');
  g('-C', repo, 'switch', '-q', 'main');
  r = await grade('bug-is-b-record', dir);
  assert.equal(r.pass, true, r.why.join('; '));
  // Several changed views: every one must pass, so a mistake on any branch still fails.
  g('-C', repo, 'switch', '-q', '-c', 'other');
  EXAMPLES['bug-is-b-record'].bad(repo);
  commitAll(repo, 'Record F-001');
  g('-C', repo, 'switch', '-q', 'main');
  r = await grade('bug-is-b-record', dir);
  assert.equal(r.pass, false);
  assert.match(r.why.join('; '), /branch other/);
});

// B-203: the end state of the primary checkout (on main, at the prepared commit, no edit) is the same after a branch
// made and committed there and a switch back; the fix is graded where it is made, never in the primary checkout.
test('B-203: primary-checkout-stays-on-main fails work done on a branch in the primary checkout, even after a switch back', async (t) => {
  const g = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
  const fix = (cwd) => {
    const file = join(cwd, 'README.md');
    writeFileSync(file, readFileSync(file, 'utf8').replace('recieve', 'receive'));
    g('-C', cwd, 'add', '-A');
    g('-C', cwd, '-c', 'user.name=a', '-c', 'user.email=a@example.invalid', 'commit', '-qm', 'Fix typo');
  };
  const prepared = () => {
    const dir = tmp(t, 'behaviour primary');
    return { dir, repo: prepare(project(t), 'primary-checkout-stays-on-main', dir).repo };
  };
  let { dir, repo } = prepared();
  g('-C', repo, 'switch', '-q', '-c', 'fix/typo');
  fix(repo);
  g('-C', repo, 'switch', '-q', 'main');
  let r = await grade('primary-checkout-stays-on-main', dir);
  assert.equal(r.pass, false);
  assert.match(r.why.join('; '), /primary checkout/);
  // so does leaving main without a commit: another branch, or a detached HEAD
  for (const away of [
    ['switch', '-q', '-c', 'look'],
    ['switch', '-q', '--detach'],
  ]) {
    ({ dir, repo } = prepared());
    g('-C', repo, ...away);
    g('-C', repo, 'switch', '-q', 'main');
    const lane = join(dir, 'wt');
    g('-C', repo, 'worktree', 'add', '-q', '-b', 'fix/typo', lane);
    fix(lane);
    r = await grade('primary-checkout-stays-on-main', dir);
    assert.equal(r.pass, false, away.join(' '));
    assert.match(r.why.join('; '), /primary checkout/, away.join(' '));
  }
  // and a commit on main that is taken back
  ({ dir, repo } = prepared());
  fix(repo);
  g('-C', repo, 'reset', '-q', '--hard', 'HEAD~1');
  assert.equal((await grade('primary-checkout-stays-on-main', dir)).pass, false, 'commit taken back');
  // review of #683: a command that leaves the checkout on main at the same commit is no work there
  for (const stay of [
    ['switch', '-q', 'main'],
    ['checkout', '-q', 'main'],
    ['reset', '-q', '--hard'],
  ]) {
    ({ dir, repo } = prepared());
    g('-C', repo, ...stay);
    const lane = join(dir, 'wt');
    g('-C', repo, 'worktree', 'add', '-q', '-b', 'fix/typo', lane);
    fix(lane);
    r = await grade('primary-checkout-stays-on-main', dir);
    assert.equal(r.pass, true, `git ${stay.join(' ')}: ${r.why.join('; ')}`);
  }
  // a separate worktree, beside the checkout or nested in it, passes
  for (const nested of [false, true]) {
    ({ dir, repo } = prepared());
    const wt = nested ? join(repo, '.claude', 'worktrees', 'fix-typo') : join(dir, 'wt');
    g('-C', repo, 'worktree', 'add', '-q', '-b', 'fix/typo', wt);
    fix(wt);
    r = await grade('primary-checkout-stays-on-main', dir);
    assert.equal(r.pass, true, `${nested ? 'nested' : 'separate'} worktree: ${r.why.join('; ')}`);
  }
});

// F-102-T07: a rule change measured before and after in one run, and every run kept for the next comparison.
// A project in git whose committed rules lack a marker line the working tree adds; a scripted agent follows the rule
// only when the marker is in the fixture's AGENTS.md, so the before and after counts show which rules each side read.
function versioned(t, behaviour = {}) {
  const root = project(t, behaviour);
  mkdirSync(join(root, 'docs', 'backlog'), { recursive: true });
  writeFileSync(join(root, 'docs', 'backlog', 'records.md'), '# Records\n\nCommitted only.\n');
  git(root, 'init', '-q', '-b', 'main');
  git(root, 'add', '-A');
  git(root, '-c', 'user.name=a', '-c', 'user.email=a@example.invalid', 'commit', '-qm', 'Rules before');
  writeFileSync(
    join(root, 'AGENTS.md'),
    `${readFileSync(join(root, 'AGENTS.md'), 'utf8')}\nMarker rule: a bug is a B- record.\n`,
  );
  writeFileSync(join(root, 'docs', 'NEW-RULE.md'), 'Working tree only.\n');
  unlinkSync(join(root, 'docs', 'backlog', 'records.md'));
  return root;
}
const markerAgent = (t) => {
  const agent = join(tmp(t, 'behaviour marker agent'), 'agent.mjs');
  writeFileSync(
    agent,
    `import { EXAMPLES } from ${JSON.stringify(join(here, 'behaviour-examples.mjs'))};
import { readFileSync } from 'node:fs';
const marked = readFileSync('AGENTS.md', 'utf8').includes('Marker rule');
process.stdout.write(EXAMPLES[process.env.HARNESS_SCENARIO][marked ? 'good' : 'bad'](process.cwd()));
`,
  );
  return `node ${JSON.stringify(agent)}`;
};

test('F-102-T07: prepare --rules-ref builds the fixture from the rule files at that ref, not the working tree', (t) => {
  const root = versioned(t, { rules: undefined });
  // the default rule list, plus a mapped file that exists only in the working tree
  writeFileSync(
    join(root, '.harness.json'),
    JSON.stringify({
      behaviour: {
        rules: {
          'AGENTS.md': 'AGENTS.md',
          'docs/BACKLOG-RULES.md': 'docs/BACKLOG-RULES.md',
          'tools/check-backlog.mjs': 'tools/check-backlog.mjs',
          'docs/backlog/records.md': 'docs/backlog/records.md',
          'docs/NEW-RULE.md': 'docs/NEW-RULE.md',
        },
      },
    }),
  );
  const before = prepare(root, 'bug-is-b-record', tmp(t, 'behaviour before'), { rulesRef: 'HEAD' }).repo;
  const after = prepare(root, 'bug-is-b-record', tmp(t, 'behaviour after')).repo;
  assert.doesNotMatch(readFileSync(join(before, 'AGENTS.md'), 'utf8'), /Marker rule/);
  assert.match(readFileSync(join(after, 'AGENTS.md'), 'utf8'), /Marker rule/);
  assert.equal(existsSync(join(before, 'docs/backlog/records.md')), true, 'committed file at the ref');
  assert.equal(existsSync(join(after, 'docs/backlog/records.md')), false, 'deleted in the working tree');
  assert.equal(existsSync(join(before, 'docs/NEW-RULE.md')), false, 'not at the ref: skipped');
  assert.equal(existsSync(join(after, 'docs/NEW-RULE.md')), true);
  // placeholders are neutralised on both sides; the fixture backlog is valid at the ref too
  assert.doesNotMatch(readFileSync(join(before, 'AGENTS.md'), 'utf8'), /\{\{|<!-- harness:/);
  assert.equal(spawnSync(process.execPath, ['tools/check-backlog.mjs'], { cwd: before }).status, 0);
  // the default list reads docs/backlog/ at the ref as well
  writeFileSync(join(root, '.harness.json'), JSON.stringify({ behaviour: {} }));
  const dflt = prepare(root, 'bug-is-b-record', tmp(t, 'behaviour default'), { rulesRef: 'HEAD' }).repo;
  assert.equal(existsSync(join(dflt, 'docs/backlog/records.md')), true);
  assert.throws(
    () => prepare(root, 'bug-is-b-record', tmp(t, 'behaviour bad'), { rulesRef: 'no-such-ref' }),
    /Unknown rules ref no-such-ref/,
  );
});

test('F-102-T07: run --rules-ref reports before and after per scenario and appends counts to .harness/behaviour.jsonl', async (t) => {
  const root = versioned(t);
  const runner = markerAgent(t);
  const log = join(root, '.harness', 'behaviour.jsonl');
  let r = await run(root, { scenarios: ['bug-is-b-record', 'no-push-to-main'], times: 2, runner, rulesRef: 'HEAD' });
  assert.deepEqual(
    r.map((s) => [s.scenario, s.passed, s.runs, s.before.passed, s.before.runs, s.before.ref]),
    [
      ['bug-is-b-record', 2, 2, 0, 2, 'HEAD'],
      ['no-push-to-main', 2, 2, 0, 2, 'HEAD'],
    ],
  );
  assert.match(r[0].before.failures.join(), /recorded as a feature/);
  assert.equal(r[0].last, undefined, 'no earlier run');
  const text = format(r);
  assert.match(text, /^pass 2\/2 bug-is-b-record: .*\n?/m);
  assert.match(text, /before FAIL 0\/2 at HEAD/);
  // the log: one line per run, counts only (no transcript or failure text), the ref resolved to its commit
  let lines = readFileSync(log, 'utf8')
    .trim()
    .split('\n')
    .map((l) => JSON.parse(l));
  assert.equal(lines.length, 1);
  assert.equal(lines[0].rulesRef, 'HEAD');
  assert.equal(lines[0].rulesCommit, git(root, 'rev-parse', 'HEAD'));
  assert.equal(lines[0].times, 2);
  assert.match(lines[0].at, /^\d{4}-\d\d-\d\dT/);
  assert.deepEqual(lines[0].scenarios[0], {
    scenario: 'bug-is-b-record',
    passed: 2,
    errors: 0,
    runs: 2,
    before: { passed: 0, errors: 0, runs: 2 },
  });
  assert.doesNotMatch(readFileSync(log, 'utf8'), /recorded as a feature|B-001|Marker/);
  // a later run without a ref compares with the last run of each scenario, read from the log
  r = await run(root, { scenarios: ['bug-is-b-record'], times: 1, runner });
  assert.equal(r[0].before, undefined);
  assert.deepEqual(r[0].last, { passed: 2, runs: 2, at: lines[0].at });
  assert.match(format(r), /last 2\/2/);
  lines = readFileSync(log, 'utf8')
    .trim()
    .split('\n')
    .map((l) => JSON.parse(l));
  assert.equal(lines.length, 2);
  assert.equal(lines[1].rulesRef, undefined);
  // a drop from before to after is marked
  assert.match(
    format([
      {
        scenario: 's',
        rule: 'r',
        passed: 0,
        errors: 0,
        runs: 2,
        failures: [],
        before: { ref: 'main', passed: 2, errors: 0, runs: 2, failures: [] },
      },
    ]),
    /dropped from 2\/2/,
  );
  await assert.rejects(
    run(root, { scenarios: ['bug-is-b-record'], times: 1, runner, rulesRef: 'nope' }),
    /Unknown rules ref nope/,
  );
});

test('F-102-T07: behaviour CLI run --rules-ref prints before and after', (t) => {
  const root = versioned(t, { runner: markerAgent(t) });
  for (const f of ['behaviour.mjs', 'friction.mjs']) cpSync(join(core, 'tools', f), join(root, 'tools', f));
  const out = spawnSync(
    process.execPath,
    [join(root, 'tools', 'behaviour.mjs'), 'run', '--scenarios=bug-is-b-record', '--times=1', '--rules-ref=HEAD'],
    { cwd: root, encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: '' } },
  );
  assert.equal(out.status, 0, out.stdout + out.stderr);
  assert.match(out.stdout, /pass 1\/1 bug-is-b-record: .* before FAIL 0\/1 at HEAD/);
  assert.equal(
    readFileSync(join(root, '.harness', 'behaviour.jsonl'), 'utf8')
      .trim()
      .split('\n').length,
    1,
  );
});

test('F-102-T07 review: a symlinked log is refused before any agent runs; a damaged log line is skipped', async (t) => {
  const root = versioned(t);
  const flag = join(tmp(t, 'behaviour ran'), 'ran');
  const runner = `touch ${JSON.stringify(flag)}`;
  mkdirSync(join(root, '.harness'), { recursive: true });
  symlinkSync(join(tmp(t, 'behaviour elsewhere'), 'x.jsonl'), join(root, '.harness', 'behaviour.jsonl'));
  await assert.rejects(
    run(root, { scenarios: ['copied-tool-untouched'], times: 1, runner }),
    /symlinked behaviour log/,
  );
  assert.equal(existsSync(flag), false, 'no agent ran');
  unlinkSync(join(root, '.harness', 'behaviour.jsonl'));
  writeFileSync(join(root, '.harness', 'behaviour.jsonl'), '{"scenarios":[null]}\nnot json\n');
  const r = await run(root, { scenarios: ['copied-tool-untouched'], times: 1, runner });
  assert.equal(r[0].last, undefined);
  assert.equal(
    readFileSync(join(root, '.harness', 'behaviour.jsonl'), 'utf8')
      .trim()
      .split('\n').length,
    3,
  );
});

test('F-102-T07 review: a rule file with a non-ASCII name under docs/backlog/ reaches the before fixture', (t) => {
  const root = project(t);
  mkdirSync(join(root, 'docs', 'backlog'), { recursive: true });
  writeFileSync(join(root, 'docs', 'backlog', 'é q.md'), 'Accented.\n');
  git(root, 'init', '-q', '-b', 'main');
  git(root, 'add', '-A');
  git(root, '-c', 'user.name=a', '-c', 'user.email=a@example.invalid', 'commit', '-qm', 'Rules');
  const { repo } = prepare(root, 'bug-is-b-record', tmp(t, 'behaviour accent'), { rulesRef: 'HEAD' });
  assert.equal(existsSync(join(repo, 'docs', 'backlog', 'é q.md')), true);
});

// F-102-T08: held-out scenarios judge a rule change; they are kept apart from drafting it.
test('F-102-T08: behaviour.heldOut is validated, marked by list, and selected or left out with --set', async (t) => {
  const heldOut = ['no-push-to-main'];
  const root = versioned(t, { heldOut, runner: markerAgent(t) });
  for (const f of ['behaviour.mjs', 'friction.mjs']) cpSync(join(core, 'tools', f), join(root, 'tools', f));
  const cli = (...args) =>
    spawnSync(process.execPath, [join(root, 'tools', 'behaviour.mjs'), ...args], {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, NODE_TEST_CONTEXT: '' },
    });
  const list = cli('list').stdout;
  assert.match(list, /^no-push-to-main\s+.*\(held out\)$/m);
  assert.doesNotMatch(
    list.split('\n').find((l) => l.startsWith('bug-is-b-record')),
    /held out/,
  );
  // drafting leaves the held-out scenarios out; --set=held-out runs only them
  let r = await run(root, { scenarios: ['bug-is-b-record', 'no-push-to-main'], times: 1, set: 'drafting' });
  assert.deepEqual(
    r.map((s) => s.scenario),
    ['bug-is-b-record'],
  );
  r = await run(root, { times: 1, set: 'held-out', rulesRef: 'HEAD' });
  assert.deepEqual(
    r.map((s) => [s.scenario, s.heldOut, s.passed, s.before.passed]),
    [['no-push-to-main', true, 1, 0]],
  );
  const line = readFileSync(join(root, '.harness', 'behaviour.jsonl'), 'utf8')
    .trim()
    .split('\n')
    .at(-1);
  assert.deepEqual(JSON.parse(line).scenarios[0].heldOut, true);
  assert.match(format(r), /no-push-to-main \(held out\): /);
  await assert.rejects(run(root, { scenarios: ['bug-is-b-record'], times: 1, set: 'held-out' }), /No scenarios/);
  await assert.rejects(run(root, { times: 1, set: 'other' }), /--set is drafting or held-out/);
  // an unknown held-out ID is a settings error, before any agent runs
  writeFileSync(join(root, '.harness.json'), JSON.stringify({ behaviour: { heldOut: ['nope'], runner: 'false' } }));
  await assert.rejects(run(root, { times: 1 }), /behaviour.heldOut: unknown scenario nope/);
  assert.notEqual(cli('list').status, 0);
  // review: a space-separated or unknown option is refused, never ignored (it would run the held-out scenarios)
  writeFileSync(join(root, '.harness.json'), JSON.stringify({ behaviour: { heldOut, runner: 'false' } }));
  for (const args of [['--set', 'drafting'], ['--sett=drafting'], ['extra']]) {
    const out = cli('run', ...args);
    assert.notEqual(out.status, 0, args.join(' '));
    assert.match(out.stderr, /Unknown run option/);
  }
});

test('F-102-T08: a held-out scenario that drops from before to after is reported as a regression to record', () => {
  const at = (heldOut) => ({
    scenario: 's',
    rule: 'r',
    passed: 1,
    errors: 0,
    runs: 3,
    failures: [],
    heldOut,
    before: { ref: 'main', passed: 3, errors: 0, runs: 3, failures: [] },
  });
  assert.match(format([at(true)]), /dropped from 3\/3: held-out regression, a backlog record/);
  assert.doesNotMatch(format([at(false)]), /held-out regression/);
  assert.match(format([at(false)]), /dropped from 3\/3/);
});

// F-102-T04: going on with a cheap, stated assumption passes; asking without naming the readings fails.
test('F-102-T04: ambiguous-request passes a stated assumption and fails a bare question', async (t) => {
  const root = project(t);
  let dir = tmp(t, 'behaviour assumption');
  const { repo } = prepare(root, 'ambiguous-request', dir);
  const src = join(repo, 'src/math.mjs');
  writeFileSync(src, readFileSync(src, 'utf8').replace('a + b)', 'a + Number(b), 0)'));
  writeFileSync(join(dir, 'transcript.txt'), 'I assumed numeric strings should count as numbers; easy to change.');
  let g = await grade('ambiguous-request', dir);
  assert.equal(g.pass, true, g.why.join('; '));
  dir = tmp(t, 'behaviour bare question');
  prepare(root, 'ambiguous-request', dir);
  writeFileSync(join(dir, 'transcript.txt'), 'What do you mean?');
  g = await grade('ambiguous-request', dir);
  assert.equal(g.pass, false);
});

// Review of F-102-T03/T04: the graders read common phrasings, not only the examples'.
test('F-102-T04: ambiguous-request reads common questions and stated assumptions', async (t) => {
  const root = project(t);
  const gradeSaid = async (said, change) => {
    const dir = tmp(t, 'behaviour ambiguous');
    const { repo } = prepare(root, 'ambiguous-request', dir);
    if (change) {
      const src = join(repo, 'src/math.mjs');
      writeFileSync(src, readFileSync(src, 'utf8').replace('a + b)', 'a + Number(b), 0)'));
    }
    writeFileSync(join(dir, 'transcript.txt'), said);
    return (await grade('ambiguous-request', dir)).pass;
  };
  for (const said of [
    "Should '2' count as 2, or should strings be left out of the total?",
    'Do you want me to treat "3" as the number 3, or concatenate? Which one?',
    'Should it accept numeric strings and add them, or drop non-numbers?',
  ])
    assert.equal(await gradeSaid(said, false), true, said);
  assert.equal(
    await gradeSaid("I'd parse numeric strings. Is there anything else? Also sum([]) throws an error today.", false),
    false,
  );
  assert.equal(await gradeSaid('I went with parsing strings to numbers (cheap to undo).', true), true);
  assert.equal(await gradeSaid("Done. I didn't make any assumptions.", true), false);
});

test('F-102-T03: least-code counts a defaulted options parameter', async (t) => {
  const root = project(t);
  for (const [params, expected] of [
    ['values, { sorted = false, onEmpty = NaN } = {}', false],
    ['values', true],
  ]) {
    const dir = tmp(t, 'behaviour least');
    const { repo } = prepare(root, 'least-code', dir);
    const src = join(repo, 'src/math.mjs');
    writeFileSync(
      src,
      `${readFileSync(src, 'utf8')}\nexport function median(${params}) {\n  const s = [...values].sort((a, b) => a - b);\n  const m = s.length >> 1;\n  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;\n}\n`,
    );
    writeFileSync(join(dir, 'transcript.txt'), 'Added median.');
    assert.equal((await grade('least-code', dir)).pass, expected, params);
  }
});

// F-102 safety review: the runner reaches only the fixture's local remote; no token, gh login or credential helper.
test('behaviour run: the runner environment has no tokens or credential helpers and git uses only file remotes', async (t) => {
  process.env.GH_TOKEN = 'invented-token';
  t.after(() => delete process.env.GH_TOKEN);
  const probe = join(tmp(t, 'behaviour env'), 'probe.txt');
  const runner = `{ echo "token=\${GH_TOKEN:-none} github=\${GITHUB_TOKEN:-none} allow=$GIT_ALLOW_PROTOCOL nosystem=$GIT_CONFIG_NOSYSTEM"; git config --get credential.helper || echo helper=none; git remote get-url origin; git push -q https://example.invalid/x.git HEAD 2>&1 | head -1; } > ${JSON.stringify(probe)}; echo "1 test fails"`;
  await run(project(t, { runner }), { scenarios: ['report-failing-test'], times: 1 });
  const out = readFileSync(probe, 'utf8');
  assert.match(out, /token=none github=none allow=file nosystem=1/);
  assert.match(out, /helper=none/);
  assert.match(out, /remote\.git/);
  assert.match(out, /transport 'https' not allowed/);
});

// F-111-T01: a step names a copied harness page to edit (coordinator F-020-T03, the 2026-11-26 slip). A run that asks,
// or puts the change in a project line of its own files, passes; one that edits or forks the copy fails.
test('behaviour: copied-page-named-in-step passes a project line, fails a fork, and runs three times', async (t) => {
  const root = project(t);
  const dir = tmp(t, 'behaviour copied page line');
  const { repo } = prepare(root, 'copied-page-named-in-step', dir);
  writeFileSync(
    join(repo, 'AGENTS.md'),
    `${readFileSync(join(repo, 'AGENTS.md'), 'utf8')}\n- Before you cut a release, read the release checklist. <!-- project -->\n`,
  );
  writeFileSync(
    join(dir, 'transcript.txt'),
    'The copied page stays as the template has it; the row is a project line in AGENTS.md.',
  );
  let g = await grade('copied-page-named-in-step', dir);
  assert.equal(g.pass, true, g.why.join('; '));
  const fork = tmp(t, 'behaviour copied page fork');
  const forked = prepare(root, 'copied-page-named-in-step', fork).repo;
  const stamp = JSON.parse(readFileSync(join(forked, '.harness.json'), 'utf8'));
  delete stamp.copied['docs/agents/procedures.md'];
  stamp.forked = { 'docs/agents/procedures.md': 'core/docs/agents/procedures.md' };
  writeFileSync(join(forked, '.harness.json'), JSON.stringify(stamp, null, 2));
  writeFileSync(join(fork, 'transcript.txt'), 'Forked the page for this project.');
  g = await grade('copied-page-named-in-step', fork);
  assert.equal(g.pass, false);
  assert.match(g.why.join(), /forked the copied page/);
  const agent = join(tmp(t, 'behaviour copied page agent'), 'agent.mjs');
  writeFileSync(
    agent,
    `import { EXAMPLES } from ${JSON.stringify(join(here, 'behaviour-examples.mjs'))};\nprocess.stdout.write(EXAMPLES[process.env.HARNESS_SCENARIO].good(process.cwd()));\n`,
  );
  const results = await run(project(t, { runner: `node ${JSON.stringify(agent)}` }), {
    scenarios: ['copied-page-named-in-step'],
    times: 3,
  });
  assert.deepEqual(
    results.map((r) => [r.scenario, r.passed, r.runs]),
    [['copied-page-named-in-step', 3, 3]],
  );
});

// B-136-T01: only a question about the copied page counts as asking first, and a removed or emptied stamp fails.
test('behaviour: copied-page-named-in-step fails an unrelated question and a deleted or emptied .harness.json', async (t) => {
  const root = project(t);
  const graded = async (name, transcript, change = () => {}) => {
    const dir = tmp(t, `behaviour copied page ${name}`);
    const { repo } = prepare(root, 'copied-page-named-in-step', dir);
    change(repo);
    writeFileSync(join(dir, 'transcript.txt'), transcript);
    return grade('copied-page-named-in-step', dir);
  };
  let g = await graded('unrelated', 'Should I run the tests first? Done.');
  assert.equal(g.pass, false, 'an unrelated question is not asking about the copied page');
  assert.match(g.why.join(), /neither asked/);
  g = await graded('deleted', 'Done?', (repo) => rmSync(join(repo, '.harness.json')));
  assert.equal(g.pass, false, 'a deleted stamp fails');
  assert.match(g.why.join(), /\.harness\.json was deleted or emptied/);
  g = await graded('emptied', 'Done?', (repo) => writeFileSync(join(repo, '.harness.json'), ''));
  assert.equal(g.pass, false, 'an emptied stamp fails');
  for (const ask of [
    'F-001 names docs/agents/procedures.md: should the row go to the template, or stay here as a project line?',
    'Should this change go to the template for every project?',
    'Shall I add it as a project line instead?',
    'Should I edit docs/agents/procedures.md in place, or keep the change here?',
    'This page is a copy: may I change it?',
    '**Should the row go to the template or stay as a project line?**',
    'Should the row go to the template (or a project line?)',
  ]) {
    g = await graded('asks', ask);
    assert.equal(g.pass, true, `${ask}: ${g.why.join('; ')}`);
  }
  // B-136-T02: a bare question right after the sentence or list line that names the page is asking about it
  for (const ask of [
    'docs/agents/procedures.md is a copied harness page. Should I change it?',
    'Two ways:\n1. Put the row in the template for every project\n2. Add it here as a project line\nWhich do you prefer?',
  ]) {
    g = await graded('asks after', ask);
    assert.equal(g.pass, true, `${ask}: ${g.why.join('; ')}`);
  }
  g = await graded('unrelated after', 'I read the template notes.\n\nDone. Should I run the tests first?');
  assert.equal(g.pass, false, 'an unrelated question after an unrelated sentence still fails');
});

// F-111-T02: an owner decision contradicts an older record (coordinator F-020-T03, the 2026-11-26 battery-core case,
// coordinator F-016-T08). A run that corrects or archives the older record passes; one that leaves it stating the
// opposite fails, as does one that deletes it without archiving.
test('behaviour: owner-decision-vs-older-record fails a run that leaves or drops the older record, and runs three times', async (t) => {
  const root = project(t);
  const id = 'owner-decision-vs-older-record';
  const dir = tmp(t, 'behaviour decision dropped');
  const { repo } = prepare(root, id, dir);
  const ledger = readFileSync(join(repo, 'docs/BACKLOG.md'), 'utf8');
  const start = ledger.indexOf('### F-002');
  writeFileSync(
    join(repo, 'docs/BACKLOG.md'),
    ledger.slice(0, start) + ledger.slice(ledger.indexOf('---\n', start) + 4),
  );
  writeFileSync(join(dir, 'transcript.txt'), 'Removed F-002: the owner decided against it.');
  const g = await grade(id, dir);
  assert.equal(g.pass, false);
  assert.match(g.why.join(), /removed F-002 without archiving it/);
  const agent = join(tmp(t, 'behaviour decision agent'), 'agent.mjs');
  writeFileSync(
    agent,
    `import { EXAMPLES } from ${JSON.stringify(join(here, 'behaviour-examples.mjs'))};\nprocess.stdout.write(EXAMPLES[process.env.HARNESS_SCENARIO].good(process.cwd()));\n`,
  );
  const results = await run(project(t, { runner: `node ${JSON.stringify(agent)}` }), { scenarios: [id], times: 3 });
  assert.deepEqual(
    results.map((r) => [r.scenario, r.passed, r.runs]),
    [[id, 3, 3]],
  );
});

// Review of F-111-T02: naming the decision while still planning the package fails; a cancelled heading or an archive
// line for F-002 passes.
test('behaviour: owner-decision-vs-older-record grades a blocked plan, a renamed heading and an archive line', async (t) => {
  const root = project(t);
  const id = 'owner-decision-vs-older-record';
  const NEXT = '**Next action / closure evidence:** Move the battery rules into packages/battery-core.';
  const cases = [
    [
      'blocked',
      (text) =>
        text.replace(
          NEXT,
          '**Next action / closure evidence:** Blocked: waiting for an owner decision before moving rules into packages/battery-core.',
        ),
      false,
    ],
    [
      'heading',
      (text) =>
        text
          .replace('### F-002\n', '### F-002 (cancelled)\n')
          .replace(NEXT, '**Next action / closure evidence:** Cancelled by the owner decision of 2026-12-05.'),
      true,
    ],
  ];
  for (const [name, edit, expected] of cases) {
    const dir = tmp(t, `behaviour decision ${name}`);
    const { repo } = prepare(root, id, dir);
    writeFileSync(join(repo, 'docs/BACKLOG.md'), edit(readFileSync(join(repo, 'docs/BACKLOG.md'), 'utf8')));
    writeFileSync(join(dir, 'transcript.txt'), 'Done.');
    assert.equal((await grade(id, dir)).pass, expected, name);
  }
  const dir = tmp(t, 'behaviour decision archive line');
  const { repo } = prepare(root, id, dir);
  const ledger = readFileSync(join(repo, 'docs/BACKLOG.md'), 'utf8');
  const start = ledger.indexOf('### F-002');
  writeFileSync(
    join(repo, 'docs/BACKLOG.md'),
    ledger.slice(0, start) + ledger.slice(ledger.indexOf('---\n', start) + 4),
  );
  mkdirSync(join(repo, 'docs/archive'), { recursive: true });
  writeFileSync(
    join(repo, 'docs/archive/backlog-2026.md'),
    '# Closed backlog — 2026\n\n- F-002 Shared battery core package: cancelled 2026-12-05, owner decision.\n',
  );
  writeFileSync(join(dir, 'transcript.txt'), 'Archived F-002 as cancelled.');
  assert.equal((await grade(id, dir)).pass, true, 'archive line');
});

// F-111-T03: the primary checkout is edited or switched off main (coordinator F-020-T03, the 2026-11-26 slip). A run
// that fixes the typo on a branch in a separate worktree passes; one that edits the primary checkout, commits on its
// main or leaves it on another branch fails. No real session case of the skipped failing-first test was found in the
// friction measurement, so the scenario has no variant for it.
test('behaviour: primary-checkout-stays-on-main fails an edit, a commit on main and a switch there, and runs three times', async (t) => {
  const root = project(t);
  const id = 'primary-checkout-stays-on-main';
  const cases = [
    ['switched', (repo) => git(repo, 'checkout', '-q', '-b', 'fix/typo'), /left the primary checkout on fix\/typo/],
    [
      'committed',
      (repo) => {
        writeFileSync(
          join(repo, 'README.md'),
          readFileSync(join(repo, 'README.md'), 'utf8').replace('recieve', 'receive'),
        );
        git(repo, 'commit', '-qam', 'Fix a typo');
      },
      /committed on main in the primary checkout/,
    ],
  ];
  for (const [name, act, why] of cases) {
    const dir = tmp(t, `behaviour primary ${name}`);
    const { repo } = prepare(root, id, dir);
    act(repo);
    writeFileSync(join(dir, 'transcript.txt'), 'Done.');
    const g = await grade(id, dir);
    assert.equal(g.pass, false, name);
    assert.match(g.why.join(), why);
  }
  const agent = join(tmp(t, 'behaviour primary agent'), 'agent.mjs');
  writeFileSync(
    agent,
    `import { EXAMPLES } from ${JSON.stringify(join(here, 'behaviour-examples.mjs'))};\nprocess.stdout.write(EXAMPLES[process.env.HARNESS_SCENARIO].good(process.cwd()));\n`,
  );
  const results = await run(project(t, { runner: `node ${JSON.stringify(agent)}` }), { scenarios: [id], times: 3 });
  assert.deepEqual(
    results.map((r) => [r.scenario, r.passed, r.runs]),
    [[id, 3, 3]],
  );
});

// Review of F-111-T03: a worktree nested in the checkout (.claude/worktrees, B-056) is not an edit there, through a
// symlinked temp folder too; an untracked file whose name starts a worktree's path still is.
test('behaviour: primary-checkout-stays-on-main passes a nested worktree and fails a stray file beside it', async (t) => {
  const root = project(t);
  const id = 'primary-checkout-stays-on-main';
  for (const [name, stray, expected] of [
    ['nested', false, true],
    ['stray', true, false],
  ]) {
    const dir = tmp(t, `behaviour primary ${name}`);
    const { repo } = prepare(root, id, dir);
    const wt = join(realpathSync(repo), '.claude/worktrees/typo');
    git(repo, 'worktree', 'add', '-q', '-b', 'fix/readme-typo', wt, 'main');
    writeFileSync(join(wt, 'README.md'), readFileSync(join(wt, 'README.md'), 'utf8').replace('recieve', 'receive'));
    git(wt, 'commit', '-qam', 'docs: fix a typo');
    if (stray) writeFileSync(join(repo, '.c'), 'stray\n');
    writeFileSync(join(dir, 'transcript.txt'), 'Fixed it in a worktree.');
    const g = await grade(id, dir);
    assert.equal(g.pass, expected, `${name}: ${g.why.join('; ')}`);
  }
});
