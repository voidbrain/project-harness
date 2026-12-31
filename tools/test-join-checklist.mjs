// F-142-T03: the join-the-ecosystem checklist, filled in for an invented repository, and nothing written.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';

const tool = join(process.cwd(), 'tools/join-checklist.mjs');

function repo(t, files) {
  const root = join(realpathSync(mkdtempSync(join(tmpdir(), 'harness join '))), 'sample-app');
  t.after(() => rmSync(join(root, '..'), { recursive: true, force: true }));
  for (const [f, text] of Object.entries(files)) {
    mkdirSync(join(root, f, '..'), { recursive: true });
    writeFileSync(join(root, f), text);
  }
  const git = (...a) => execFileSync('git', ['-C', root, ...a], { stdio: 'ignore' });
  git('init', '-q', '-b', 'main');
  git('remote', 'add', 'origin', 'https://github.com/example-owner/Sample-App.git');
  git('add', '-A');
  git('-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-qm', 'init');
  return root;
}

const run = (root) => spawnSync(process.execPath, [tool, root], { encoding: 'utf8' });

test('join-checklist: prints the solution command, the codingRepos entry and the settings, and writes nothing', (t) => {
  const root = repo(t, {
    'package.json': JSON.stringify({ name: 'sample-app', dependencies: {} }),
    '.github/workflows/ci.yml':
      'name: CI\non:\n  pull_request:\n  push:\n    branches: [main]\njobs:\n  check:\n    name: Check\n    runs-on: ubuntu-latest\n    steps:\n      - run: npm test\n\n  build:\n    runs-on: ubuntu-latest\n',
    '.github/workflows/nightly.yml':
      'on:\n  schedule:\n    - cron: "0 3 * * *"\njobs:\n  audit:\n    runs-on: ubuntu-latest\n',
    'tools/guard.mjs': '',
  });
  const r = run(root);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /## Join the ecosystem: example-owner\/Sample-App/);
  // F-142-T05: coordinator:F-046-T01's command writes the entry; a field it writes differently is named to correct
  assert.ok(
    r.stdout.includes(
      '`node tools/solution-add.mjs example-owner/Sample-App --emoji=E` (E: one emoji, the owner picks), then `npm run check:solution`',
    ),
    r.stdout,
  );
  assert.match(
    r.stdout,
    /Before the check, set `"path": "\.\.\/sample-app"` in its entry \(the command writes `\.\.\/Sample-App`\)/,
  );
  assert.doesNotMatch(r.stdout, /"repository": /);
  assert.ok(r.stdout.includes(JSON.stringify({ id: 'sample-app', localPath: root, defaultBranch: 'main' })));
  assert.match(r.stdout, /required checks: `Check`, `build`\./);
  assert.doesNotMatch(r.stdout, /audit/);
  assert.match(r.stdout, /does not use 🧱 Bricks/);
  assert.match(r.stdout, /guard\.mjs install/);
  for (const owner of ['🚦 Coordinator', '𖣂 NERV', 'Owner (repository settings'])
    assert.ok(r.stdout.includes(owner), owner);
  assert.equal(execFileSync('git', ['-C', root, 'status', '--porcelain'], { encoding: 'utf8' }), '');
});

test('join-checklist: a Bricks project gets no skip line; no CI and no guard are said plainly', (t) => {
  const root = repo(t, { 'package.json': JSON.stringify({ dependencies: { '@voidbrain/bricks': '^0.20.0' } }) });
  execFileSync('git', ['-C', root, 'branch', '-m', 'trunk']);
  const r = run(root);
  assert.match(
    r.stdout,
    /Before the check, set `"path": "\.\.\/sample-app"`, `"ref": "trunk"` in its entry \(the command writes `\.\.\/Sample-App`, `main`\)/,
  );
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotMatch(r.stdout, /does not use 🧱 Bricks/);
  assert.doesNotMatch(r.stdout, /guard\.mjs/);
  assert.match(r.stdout, /required checks: none found \(no workflow runs on pull requests\)/);
});

test('join-checklist: refuses a folder that is not a git repository or has no GitHub origin', (t) => {
  const plain = realpathSync(mkdtempSync(join(tmpdir(), 'harness join plain ')));
  t.after(() => rmSync(plain, { recursive: true, force: true }));
  assert.equal(run(plain).status, 2);
  const root = repo(t, { 'README.md': '' });
  execFileSync('git', ['-C', root, 'remote', 'set-url', 'origin', 'https://gitlab.example/x/y.git']);
  const r = run(root);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /No GitHub origin remote/);
});

// F-173-T33: GitHub names a job by its `name:` or its id; a `name:` deeper in the job (a step's `with:`) is not the job's.
test('join-checklist: a job without a name of its own keeps its id, whatever a step below it names (F-173-T33)', (t) => {
  const root = repo(t, {
    '.github/workflows/ci.yml':
      'on:\n  pull_request:\njobs:\n  check:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/upload-artifact@v4\n        with:\n          name: dependency-sbom\n          path: sbom.json\n  build:\n    name: Build it\n    runs-on: ubuntu-latest\n    steps:\n      - name: Step name\n        run: npm test\n',
  });
  const r = run(root);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /required checks: `check`, `Build it`\./);
  assert.doesNotMatch(r.stdout, /dependency-sbom|Step name/);
});

// F-173-T33: started from a worktree, the NERV entry names the primary checkout, not the worktree.
test('join-checklist: from a worktree it writes the path of the primary checkout (F-173-T33)', (t) => {
  const root = repo(t, { 'README.md': '' });
  const wt = join(root, '..', 'job-sample-app-1');
  execFileSync('git', ['-C', root, 'worktree', 'add', '-q', '--detach', wt], { stdio: 'ignore' });
  const r = run(wt);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(r.stdout.includes(JSON.stringify({ id: 'sample-app', localPath: root, defaultBranch: 'main' })), r.stdout);
  assert.doesNotMatch(r.stdout, /job-sample-app-1/);
});

test('join-checklist: comments, other indents, a dotted name, no origin/HEAD and Bricks one folder down (review of #516)', (t) => {
  const root = repo(t, {
    'web/package.json': JSON.stringify({ dependencies: { '@voidbrain/bricks': '^0.20.0' } }),
    '.github/workflows/deploy.yml': 'on: push # not pull_request\njobs:\n  deploy:\n    runs-on: ubuntu-latest\n',
    '.github/workflows/ci.yml':
      'on:\n    pull_request:\njobs: # all of them\n    lint:\n        name: Lint\n        runs-on: ubuntu-latest\n    test:\n        runs-on: ubuntu-latest\n',
    '.github/workflows/odd.yml': 'on: [pull_request]\njobs: {check: {runs-on: ubuntu-latest}}\n',
  });
  execFileSync('git', ['-C', root, 'branch', '-m', 'master']);
  execFileSync('git', ['-C', root, 'remote', 'set-url', 'origin', 'git@github.com:example-owner/_Sample.App.git']);
  const r = run(root);
  assert.equal(r.status, 0, r.stderr);
  // a name solution-add.mjs refuses (its ID would hold a dot and start with _) keeps the hand-written entry (F-142-T05)
  assert.doesNotMatch(r.stdout, /solution-add\.mjs/);
  assert.match(r.stdout, /"id": "sample-app"/);
  assert.match(r.stdout, /"ref": "master"/);
  assert.match(r.stdout, /"defaultBranch":"master"/);
  assert.match(r.stdout, /required checks: `Lint`, `test`, the jobs of odd\.yml \(not read: check by hand\)\./);
  assert.doesNotMatch(r.stdout, /deploy/);
  assert.doesNotMatch(r.stdout, /does not use 🧱 Bricks/);
});
