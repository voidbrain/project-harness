import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  realpathSync,
  readdirSync,
  rmSync,
  symlinkSync,
  copyFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { maintenance } from './maintenance.mjs';
import { friction } from './friction.mjs';
const temp = () => realpathSync(mkdtempSync(join(tmpdir(), 'harness enforcement ')));
const put = (root, path, text) => {
  mkdirSync(join(root, path, '..'), { recursive: true });
  writeFileSync(join(root, path), text);
};
const reviewFiles = (root) =>
  readdirSync(join(root, 'docs/agents/maintenance-reviews'))
    .sort()
    .map((f) => join(root, 'docs/agents/maintenance-reviews', f));
test('maintenance fails missing/stale/changed evidence and broken outcomes; friction numbers suggest no rule changes (F-112-T01)', () => {
  const root = temp();
  try {
    put(
      root,
      '.harness.json',
      JSON.stringify({
        maintenance: { enabled: true, reviewDays: 7, requireMeasurement: true, inputs: ['AGENTS.md'] },
      }),
    );
    put(root, 'AGENTS.md', 'All rules apply');
    put(root, 'docs/BACKLOG.md', '### F-029\n');
    assert.throws(() => maintenance(root, ['check']));
    put(
      root,
      '.harness/outcomes.json',
      JSON.stringify([{ kind: 'none', disposition: 'no-change', evidence: 'No duplication found in reviewed rules.' }]),
    );
    assert.throws(() => maintenance(root, ['review', '--outcomes=.harness/outcomes.json']), /timed workflow/);
    friction(root, ['record', '--operation=reconciliation', '--duration-ms=10', '--conflicts=1']);
    maintenance(root, ['review', '--outcomes=.harness/outcomes.json']);
    assert.equal(maintenance(root, ['check']).candidates, undefined);
    put(root, 'AGENTS.md', 'Changed rules');
    assert.throws(() => maintenance(root, ['check']), /inputs changed/);
    maintenance(root, ['review', '--outcomes=.harness/outcomes.json']);
    // B-227 (deliberate change): each review is a file of its own, so all of them are made old here.
    for (const file of reviewFiles(root)) {
      const row = JSON.parse(readFileSync(file));
      row.reviewed = row.reviewed.replace(/^\d{4}/, '2000');
      writeFileSync(file, JSON.stringify(row));
    }
    assert.throws(() => maintenance(root, ['check']), /stale/);
    // the clock alone turns no pull request and no push to main red: the daily run asks for the review
    const event = process.env.GITHUB_EVENT_NAME;
    try {
      for (const name of ['pull_request', 'push']) {
        process.env.GITHUB_EVENT_NAME = name;
        assert.match(maintenance(root, ['check']).warnings.join(), /no review in the last 7 days/);
      }
      put(root, 'AGENTS.md', 'Changed again');
      assert.throws(() => maintenance(root, ['check']), /inputs changed/, 'what the branch changed still fails');
      put(root, 'AGENTS.md', 'Changed rules');
      process.env.GITHUB_EVENT_NAME = 'schedule';
      assert.throws(() => maintenance(root, ['check']), /stale/);
    } finally {
      if (event === undefined) delete process.env.GITHUB_EVENT_NAME;
      else process.env.GITHUB_EVENT_NAME = event;
    }
    put(
      root,
      '.harness/outcomes.json',
      JSON.stringify([{ kind: 'tool', disposition: 'backlog', target: 'F-999', evidence: 'Missing tool' }]),
    );
    assert.throws(() => maintenance(root, ['review', '--outcomes=.harness/outcomes.json']), /owning active/);
    assert.throws(() => maintenance(root, ['check', '--write']));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
// A Git repository with two reviewed inputs; review(text) records one outcome, commit() keeps the state.
function reviewed(t, maintenanceSettings = {}) {
  const root = temp();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (...args) => spawnSync('git', ['-C', root, ...args], { encoding: 'utf8' });
  const cfg = { enabled: true, reviewDays: 7, requireMeasurement: false, inputs: ['a.md', 'b.md'] };
  put(root, '.harness.json', JSON.stringify({ maintenance: { ...cfg, ...maintenanceSettings } }));
  put(root, '.gitignore', '.harness/\n');
  put(root, 'a.md', 'a\n');
  put(root, 'b.md', 'b\n');
  git('init', '-q', '-b', 'main');
  for (const [key, value] of [
    ['user.name', 'Fixture'],
    ['user.email', 'fixture@example.invalid'],
    ['gc.auto', '0'],
    ['maintenance.auto', 'false'],
  ])
    git('config', key, value);
  const review = (evidence, more = {}) => {
    put(
      root,
      '.harness/outcomes.json',
      JSON.stringify([{ kind: 'none', disposition: 'no-change', evidence, ...more }]),
    );
    return maintenance(root, ['review', '--outcomes=.harness/outcomes.json']);
  };
  const commit = (message) => {
    git('add', '-A');
    assert.equal(git('commit', '-qm', message).status, 0);
  };
  return { root, git, review, commit, check: () => maintenance(root, ['check']) };
}
test('B-227: two branches that change and review different inputs merge in either order, and the check passes', (t) => {
  const { root, git, review, commit, check } = reviewed(t);
  review('Start');
  commit('start');
  for (const name of ['a', 'b']) {
    git('switch', '-qc', name, 'main');
    put(root, `${name}.md`, `${name} changed\n`);
    assert.throws(check, new RegExp(`inputs changed: ${name}\\.md`));
    review(`Read ${name}`);
    commit(name);
  }
  for (const [first, second] of [
    ['a', 'b'],
    ['b', 'a'],
  ]) {
    git('switch', '-qc', `${first}-then-${second}`, 'main');
    for (const branch of [first, second]) {
      const merge = git('merge', '-q', '--no-edit', '--no-ff', branch);
      assert.equal(merge.status, 0, merge.stdout + merge.stderr);
    }
    assert.deepEqual(
      check()
        .outcomes.map((row) => row.evidence)
        .sort(),
      ['Read a', 'Read b', 'Start'],
    );
  }
});
test('B-227: the newest review of an input decides; an unreviewed, reverted or lost one fails by name', (t) => {
  const { root, review, check } = reviewed(t);
  review('Start');
  put(root, 'a.md', 'second\n');
  review('Second');
  assert.equal(check().enabled, true);
  put(root, 'a.md', 'a\n');
  assert.throws(check, /inputs changed: a\.md/, 'back to the first reviewed text');
  put(root, 'a.md', 'second\n');
  rmSync(reviewFiles(root).at(-1));
  assert.throws(check, /inputs changed: a\.md/, 'its review is gone');
  review('Again');
  put(root, 'b.md', 'both changed\n');
  put(root, 'a.md', 'both changed\n');
  assert.throws(check, /inputs changed: a\.md, b\.md/);
});
test('B-227: a changed policy, a future review and a review without evidence fail', (t) => {
  const { root, review, check } = reviewed(t);
  review('Start');
  const settings = readFileSync(join(root, '.harness.json'), 'utf8');
  put(root, '.harness.json', settings.replace('"reviewDays":7', '"reviewDays":30'));
  assert.throws(check, /policy changed/);
  review('Thirty days');
  assert.equal(check().enabled, true);
  put(root, '.harness.json', settings);
  assert.throws(check, /policy changed/, 'back to the first policy');
  review('Seven days again');
  const [first, , last] = reviewFiles(root);
  const edit = (file, change) => {
    const text = readFileSync(file, 'utf8');
    writeFileSync(file, JSON.stringify({ ...JSON.parse(text), ...change }));
    return () => writeFileSync(file, text);
  };
  let undo = edit(first, { outcomes: [{ kind: 'none', disposition: 'no-change', evidence: ' ' }] });
  assert.throws(check, /Invalid review outcome/, 'in an old review too');
  undo();
  undo = edit(last, { reviewed: new Date(Date.now() + 86400000).toISOString() });
  assert.throws(check, /future/);
  undo();
  assert.equal(check().enabled, true);
});
test('B-227: a target that is gone fails in the newest review and is named in an older one; a new review clears it', (t) => {
  const { root, review, check } = reviewed(t);
  put(root, 'tool.mjs', 'x\n');
  put(root, 'docs/BACKLOG.md', '### F-100\n');
  review('Built', { kind: 'tool', disposition: 'implemented', target: 'tool.mjs' });
  review('Planned', { kind: 'tool', disposition: 'backlog', target: 'F-100' });
  assert.equal(check().warnings, undefined);
  const [built, planned] = reviewFiles(root).map((file) => relative(root, file));
  put(root, 'docs/BACKLOG.md', '### F-101\n');
  assert.throws(
    check,
    (e) => e.message.includes(planned) && /owning active backlog record \(F-100\).*record review/.test(e.message),
  );
  rmSync(join(root, 'tool.mjs'));
  review('Looked at both');
  const { warnings } = check();
  assert.equal(warnings.length, 2, 'older reviews keep the finding visible');
  assert.ok(warnings[0].includes(built) && /Implemented target missing \(tool\.mjs\)/.test(warnings[0]));
  assert.ok(warnings[1].includes(planned));
});
test('B-227: no review is recorded on top of one dated in the future; its corrected date clears it', (t) => {
  const { root, review, check } = reviewed(t);
  review('Wrong clock');
  const [file] = reviewFiles(root);
  const right = readFileSync(file, 'utf8');
  writeFileSync(
    file,
    JSON.stringify({ ...JSON.parse(right), reviewed: new Date(Date.now() + 86400000).toISOString() }),
  );
  const named = (e) => e.message.includes(relative(root, file)) && /dated in the future/.test(e.message);
  assert.throws(check, named);
  assert.throws(() => review('Again'), named);
  assert.equal(reviewFiles(root).length, 1);
  writeFileSync(file, right);
  assert.equal(check().enabled, true);
});
test('B-227: the single receipt of earlier releases counts as the first review and is never written again', (t) => {
  const { root, review, check } = reviewed(t);
  const { policy, inputs, ...rest } = review('Old');
  rmSync(join(root, 'docs/agents/maintenance-reviews'), { recursive: true });
  const old = JSON.stringify({ ...rest, policy, inputs }, null, 2) + '\n';
  put(root, 'docs/agents/maintenance-review.json', old);
  assert.equal(check().enabled, true);
  put(root, 'a.md', 'new\n');
  // An outcomes file that still holds the recorded rows adds only its new one.
  const row = (evidence) => ({ kind: 'none', disposition: 'no-change', evidence });
  put(root, '.harness/outcomes.json', JSON.stringify([row('Old'), row('New')]));
  const added = maintenance(root, ['review', '--outcomes=.harness/outcomes.json']);
  assert.deepEqual(Object.keys(added.inputs), ['a.md']);
  assert.deepEqual(added.outcomes, [row('New')]);
  assert.equal(readFileSync(join(root, 'docs/agents/maintenance-review.json'), 'utf8'), old);
  assert.deepEqual(check().outcomes, [row('Old'), row('New')]);
});
test('B-044: a backlog outcome links a generated record heading with its anchor and link', () => {
  const root = temp();
  try {
    put(
      root,
      '.harness.json',
      JSON.stringify({
        maintenance: { enabled: true, reviewDays: 7, requireMeasurement: false, inputs: ['AGENTS.md'] },
      }),
    );
    put(root, 'AGENTS.md', 'All rules apply');
    put(root, 'docs/BACKLOG.md', '### <a id="f-029"></a>[✨ F-029](#top)\n\n### <a id="b-007"></a>[🐞 B-007](#top)\n');
    put(
      root,
      '.harness/outcomes.json',
      JSON.stringify([
        { kind: 'tool', disposition: 'backlog', target: 'F-029', evidence: 'Feature owns it' },
        { kind: 'rule', disposition: 'backlog', target: 'B-007', evidence: 'Bug owns it' },
      ]),
    );
    maintenance(root, ['review', '--outcomes=.harness/outcomes.json']);
    assert.doesNotThrow(() => maintenance(root, ['check']));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
test('maintenance rejects symlinked ancestors and does not overwrite another destination', () => {
  const root = temp(),
    outside = temp();
  try {
    put(
      root,
      '.harness.json',
      JSON.stringify({ maintenance: { enabled: true, reviewDays: 7, inputs: ['AGENTS.md'] } }),
    );
    put(root, 'AGENTS.md', 'rules');
    mkdirSync(join(outside, 'agents'));
    symlinkSync(outside, join(root, 'docs'));
    assert.throws(() => maintenance(root, ['review', '--outcomes=AGENTS.md']), /escapes/);
    rmSync(join(root, 'docs'));
    mkdirSync(join(root, 'docs/agents'), { recursive: true });
    symlinkSync(outside, join(root, 'docs/agents/maintenance-reviews'));
    assert.throws(() => maintenance(root, ['review', '--outcomes=AGENTS.md']), /symlink/);
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(outside, { recursive: true, force: true });
  }
});
test('opt-in coverage enforcement uses main baseline rather than a lowered PR baseline and fails missing data', () => {
  const root = temp();
  try {
    const git = (...args) => execFileSync('git', ['-C', root, ...args], { stdio: 'pipe' });
    git('init');
    mkdirSync(join(root, 'tools'));
    copyFileSync(new URL('./coverage-table.mjs', import.meta.url), join(root, 'tools/coverage-table.mjs'));
    const metrics = Object.fromEntries(['lines', 'statements', 'branches', 'functions'].map((key) => [key, 90]));
    put(root, 'docs/agents/coverage.json', JSON.stringify({ 'src/': metrics, all: metrics }));
    git('add', '.');
    git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-m', 'baseline');
    git('update-ref', 'refs/remotes/origin/main', 'HEAD');
    const cfg = { coverage: { enforce: true, drop: 0, summary: 'coverage/summary.json', folders: ['src/'] } };
    put(root, '.harness.json', JSON.stringify(cfg));
    const measured = Object.fromEntries(
      ['lines', 'statements', 'branches', 'functions'].map((key) => [key, { total: 10, covered: 8 }]),
    );
    put(root, 'coverage/summary.json', JSON.stringify({ [join(root, 'src/a.ts')]: measured }));
    put(
      root,
      'docs/agents/coverage.json',
      JSON.stringify({ 'src/': { ...metrics, lines: 0 }, all: { ...metrics, lines: 0 } }),
    );
    const run = () =>
      spawnSync(process.execPath, [join(root, 'tools/coverage-table.mjs'), '--check'], { encoding: 'utf8' });
    assert.equal(run().status, 1);
    // the change that is measured cannot widen its own tolerance: main's counts
    git('add', '.harness.json');
    git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-m', 'settings');
    git('update-ref', 'refs/remotes/origin/main', 'HEAD');
    cfg.coverage.drop = 100;
    put(root, '.harness.json', JSON.stringify(cfg));
    const widened = run();
    assert.equal(widened.status, 1);
    assert.match(widened.stdout, /more than 0 points down/);
    assert.doesNotMatch(widened.stdout, /coverage missing/);
    cfg.coverage.drop = 0;
    cfg.coverage.enforce = false;
    put(root, '.harness.json', JSON.stringify(cfg));
    assert.equal(run().status, 0);
    cfg.coverage.enforce = true;
    put(root, '.harness.json', JSON.stringify(cfg));
    rmSync(join(root, 'coverage/summary.json'));
    assert.equal(run().status, 1);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('session freshness automatically enforces 3.0 maintenance without breaking legacy warning mode', () => {
  const root = temp();
  try {
    mkdirSync(join(root, 'tools'));
    for (const file of ['check-freshness.mjs', 'due.mjs', 'impact-map.mjs', 'maintenance.mjs', 'friction.mjs'])
      copyFileSync(new URL('./' + file, import.meta.url), join(root, 'tools', file));
    put(root, '.harness.json', JSON.stringify({ version: '3.0.0' }));
    const run = () =>
      spawnSync(process.execPath, [join(root, 'tools/check-freshness.mjs')], { cwd: root, encoding: 'utf8' });
    assert.equal(run().status, 1);
    // F-173-T26 (deliberate change): a planner that is off without its reason fails, so the fixture has one
    const verification = { enabled: false, reason: 'Fixture: no CI.' };
    put(root, '.harness.json', JSON.stringify({ version: '2.2.2', verification }));
    assert.equal(run().status, 0);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('coverage enforcement cannot hide a regressed folder by removing it from configured folders', () => {
  const root = temp();
  try {
    const git = (...args) => execFileSync('git', ['-C', root, ...args], { stdio: 'pipe' });
    git('init');
    mkdirSync(join(root, 'tools'));
    copyFileSync(new URL('./coverage-table.mjs', import.meta.url), join(root, 'tools/coverage-table.mjs'));
    const metrics = Object.fromEntries(['lines', 'statements', 'branches', 'functions'].map((key) => [key, 90]));
    put(root, 'docs/agents/coverage.json', JSON.stringify({ 'src/a/': metrics, 'src/b/': metrics, all: metrics }));
    git('add', '.');
    git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-m', 'baseline');
    git('update-ref', 'refs/remotes/origin/main', 'HEAD');
    put(
      root,
      '.harness.json',
      JSON.stringify({ coverage: { enforce: true, drop: 0, summary: 'coverage/summary.json', folders: ['src/b/'] } }),
    );
    const metric = (c) =>
      Object.fromEntries(
        ['lines', 'statements', 'branches', 'functions'].map((key) => [key, { total: 10, covered: c }]),
      );
    put(
      root,
      'coverage/summary.json',
      JSON.stringify({ [join(root, 'src/a/a.ts')]: metric(8), [join(root, 'src/b/b.ts')]: metric(10) }),
    );
    const result = spawnSync(process.execPath, [join(root, 'tools/coverage-table.mjs'), '--check'], {
      encoding: 'utf8',
    });
    assert.equal(result.status, 1);
    assert.match(result.stdout, /src\/a\//);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('B-146: an enforced due audit prints an error naming the due areas and what clears it; exit code unchanged', () => {
  const root = temp();
  try {
    mkdirSync(join(root, 'tools'));
    for (const file of ['check-freshness.mjs', 'due.mjs', 'impact-map.mjs', 'check-audits.mjs'])
      copyFileSync(new URL('./' + file, import.meta.url), join(root, 'tools', file));
    // F-164-T01 (deliberate change): the planner is off with its reason, so the three warnings stay the same
    const verification = { enabled: false, reason: 'Fixture: no CI.' };
    put(root, '.harness.json', JSON.stringify({ version: '2.2.2', audit: { enforce: true }, verification }));
    const run = (...args) =>
      spawnSync(process.execPath, [join(root, 'tools/check-freshness.mjs'), ...args], { cwd: root, encoding: 'utf8' });
    let r = run('--github');
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(
      r.stdout + r.stderr,
      /^::error title=Audit due::Audit areas due \(7-day interval\): code, .*audit\.enforce.*docs\/audits\/<date>\.md.*npm run check:audits/m,
    );
    r = run();
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stderr, /^✗ Audit areas due \(7-day interval\): code, .*npm run check:audits/m);
    // The error counts in the summary (three warnings here, plus the audit), so the summary never reads Fresh beside it.
    assert.match(r.stdout, /^Freshness: 4 finding\(s\) above/m);
    assert.doesNotMatch(r.stdout, /^Fresh:/m);
    put(root, '.harness.json', JSON.stringify({ version: '2.2.2', verification }));
    r = run('--github');
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.doesNotMatch(r.stdout + r.stderr, /::error/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
