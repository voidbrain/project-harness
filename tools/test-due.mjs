// F-173-T26: what is due fails check:freshness at the start of a session. A run on GitHub only names it: a pull request
// did not cause a branch somebody else left. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { DUE, due, unnamed } from '../core/tools/due.mjs';

const put = (dir, files) => {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), typeof text === 'string' ? text : JSON.stringify(text));
  }
};
const git = (dir, ...args) =>
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], {
    cwd: dir,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
const save = (dir, files, message) => {
  put(dir, files);
  git(dir, 'add', '-A');
  git(dir, 'commit', '-qm', message);
};
const STAMP = {
  version: '1.0.0',
  verification: { enabled: false, reason: 'No CI here.' },
  workItems: { enabled: true, views: 'live' },
};
/** A project with nothing due, published; `run` gives what check:freshness says there. */
function project(t, stamp = {}, files = {}) {
  const top = mkdtempSync(join(tmpdir(), 'due '));
  t.after(() => rmSync(top, { recursive: true, force: true }));
  const dir = join(top, 'project');
  mkdirSync(dir);
  git(dir, 'init', '-qb', 'main');
  for (const f of ['check-freshness.mjs', 'impact-map.mjs', 'due.mjs'])
    cpSync(resolve('core/tools', f), join(dir, 'tools', f), { recursive: true });
  save(
    dir,
    {
      '.harness.json': { ...STAMP, ...stamp },
      'docs/audits/2026-10-29.md': '# audit\n',
      'docs/areas.json': { areas: [{ id: 'core', title: 'Core' }] },
      'docs/work/records/F-001.json': { id: 'F-001', status: 'Ready' },
      ...files,
    },
    'Start (#1)',
  );
  save(
    dir,
    { 'docs/work/tasks/F-001-T01.json': { id: 'F-001-T01', status: 'implemented', prs: [{ pr: 1 }] } },
    'x (#1)',
  );
  git(dir, 'clone', '-q', '--bare', dir, join(top, 'remote.git'));
  git(dir, 'remote', 'add', 'origin', join(top, 'remote.git'));
  git(dir, 'fetch', '-q', 'origin');
  git(dir, 'branch', '-q', '--set-upstream-to=origin/main');
  const run = (env = {}) => {
    const r = spawnSync(process.execPath, ['tools/check-freshness.mjs'], {
      cwd: dir,
      encoding: 'utf8',
      env: {
        ...process.env,
        GITHUB_ACTIONS: '',
        FRESHNESS_TODAY: '2026-10-30',
        HARNESS_HOME: join(top, 'none'),
        PATH: `${dirname(process.execPath)}:/usr/bin:/bin`,
        ...env,
      },
    });
    return { code: r.status, out: r.stdout + r.stderr };
  };
  return { dir, run };
}
const fails = (run, said) => {
  const r = run();
  assert.match(r.out, said);
  assert.equal(r.code, 1, r.out);
  assert.equal(run({ GITHUB_ACTIONS: 'true' }).code, 0, 'on GitHub it only says so');
};

test('nothing due passes', (t) => {
  const r = project(t).run();
  assert.equal(r.code, 0, r.out);
});
test('a branch that was merged and left, on GitHub or in a worktree', (t) => {
  const { dir, run } = project(t);
  git(dir, 'push', '-q', 'origin', 'HEAD~1:refs/heads/done');
  fails(run, /Merged branches are still on the remote/);
});
test('a checkout behind main', (t) => {
  const { dir, run } = project(t);
  git(dir, 'reset', '-q', '--hard', 'HEAD~1');
  fails(run, /This checkout is 1 commit\(s\) behind/);
});
test('a merged pull request that no step names, and a backlog that is behind', (t) => {
  const { dir, run } = project(t);
  save(dir, { 'src/a.ts': 'x\n' }, 'More (#7)');
  git(dir, 'push', '-q', 'origin', 'main');
  fails(run, /Merged #7 is named by no step/);
  const sha = git(dir, 'rev-parse', 'HEAD~2').slice(0, 7);
  save(
    dir,
    {
      '.harness.json': { ...STAMP, workItems: undefined },
      'docs/BACKLOG.md': `# B\n\nCurrent work ledger, reviewed against main \`${sha}\`.\n`,
    },
    'Ledger (#8)',
  );
  git(dir, 'push', '-q', 'origin', 'main');
  fails((env) => run({ FRESHNESS_TODAY: '2027-10-30', ...env }), /The backlog is behind main/);
});
test('a README that links to nothing', (t) => {
  fails(project(t, {}, { 'README.md': '# A\n\n[b](docs/b.md)\n' }).run, /README\.md links to files that do not exist/);
});
test('a date that has come', (t) => {
  const step = { id: 'F-001-T02', status: 'planned', notBefore: '2026-10-01' };
  fails(project(t, {}, { 'docs/work/tasks/F-001-T02.json': step }).run, /The date of F-001-T02 has come/);
});
test('a pending case that no open record names; one that is named only waits', (t) => {
  const evaluations = [{ name: 'pack', pending: [process.execPath, '-e', "console.log('case-a');process.exit(1)"] }];
  const { dir, run } = project(t, { evaluations });
  fails(run, /Evaluation pack: .*No open record or step names case-a/);
  save(dir, { 'docs/work/records/F-002.md': 'Waits: case-a.\n' }, 'name it (#1)');
  git(dir, 'push', '-q', 'origin', 'main');
  assert.equal(run().code, 0, run().out);
  assert.deepEqual(unnamed(dir, ['case-a', 'case']), ['case'], 'part of another name is no name');
});
test('a periodic page or a planner without its setting is refused everywhere: the change itself did it', (t) => {
  for (const [stamp, files, said] of [
    [{}, { 'docs/agents/walk.md': 'Do it every 7 days.\n' }, /names a run interval/],
    [{ verification: { enabled: false } }, {}, /planner is off without a recorded reason/],
  ]) {
    const { run } = project(t, stamp, files);
    for (const GITHUB_ACTIONS of ['', 'true']) {
      const r = run({ GITHUB_ACTIONS });
      assert.match(r.out, said);
      assert.equal(r.code, 1, r.out);
    }
  }
});
test('a safety release that is not taken fails check:harness and with it check:freshness', (t) => {
  const { dir, run } = project(t);
  const home = join(dir, '../harness');
  mkdirSync(home);
  git(home, 'init', '-qb', 'main');
  const release = (version, log) => {
    save(home, { VERSION: `${version}\n`, 'CHANGELOG.md': log }, version);
    git(home, 'tag', `v${version}`);
  };
  release('1.0.0', '# C\n\n## 1.0.0, x\n');
  release('1.1.0', '# C\n\n## 1.1.0, x\n\nMore.\n\n## 1.0.0, x\n');
  cpSync(resolve('core/tools/check-harness.mjs'), join(dir, 'tools/check-harness.mjs'));
  save(dir, {}, 'tool (#1)');
  git(dir, 'push', '-q', 'origin', 'main');
  assert.equal(run({ HARNESS_HOME: home }).code, 0, run({ HARNESS_HOME: home }).out);
  release('1.2.0', '# C\n\n## 1.2.0, x\n\nSafety or privacy fix: a.\n\n## 1.1.0, x\n\n## 1.0.0, x\n');
  const r = run({ HARNESS_HOME: home });
  assert.match(r.out, /reconcile the harness now/);
  assert.equal(r.code, 1);
  assert.equal(run({ HARNESS_HOME: home, GITHUB_ACTIONS: 'true' }).code, 0);
});
test('each kind of finding is one that check:freshness still says', () => {
  const said = readFileSync(resolve('core/tools/check-freshness.mjs'), 'utf8');
  for (const { says } of DUE) assert.ok(said.includes(says), says);
  assert.deepEqual(due(['Something else.'], {}), []);
});
