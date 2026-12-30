// F-147-T02: the worktree sweep lists each worktree's installs and build output with their size, frees them only in a
// worktree that is clean, pushed, idle and has no process inside, and removes a worktree whose branch is merged; dry
// run unless --apply; never the primary checkout.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const tool = fileURLToPath(new URL('../core/tools/worktree-sweep.mjs', import.meta.url));
const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
};
const git = (cwd, ...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim();
const write = (dir, files) => {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), content);
  }
};
const install = (dir) => write(dir, { 'node_modules/pkg/index.js': 'x'.repeat(4096), 'dist/app.js': 'built\n' });

// A primary checkout published to a bare origin, and worktrees beside it.
function repo(t) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'worktree sweep ')));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const root = join(base, 'app');
  mkdirSync(root);
  git(root, 'init', '-q', '-b', 'main');
  write(root, { '.gitignore': 'node_modules/\ndist/\n.angular/\n', 'src/a.txt': 'v1\n' });
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'start');
  git(root, 'clone', '-q', '--bare', root, join(base, 'origin.git'));
  git(root, 'remote', 'add', 'origin', join(base, 'origin.git'));
  git(root, 'fetch', '-q', 'origin');
  install(root);
  const lane = (name, { commit = true, push = true } = {}) => {
    const dir = join(base, name);
    git(root, 'worktree', 'add', '-q', '-b', name, dir, 'origin/main');
    if (commit) {
      write(dir, { [`src/${name}.txt`]: name + '\n' });
      git(dir, 'add', '-A');
      git(dir, 'commit', '-q', '-m', name);
    }
    if (push) git(dir, 'push', '-q', 'origin', name);
    install(dir);
    return dir;
  };
  return { base, root, lane };
}
const sweep = (cwd, ...args) => {
  const r = spawnSync(process.execPath, [tool, ...args], { cwd, env, encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
};

test('F-147-T02: a dry run lists every worktree with its install size and changes nothing', (t) => {
  const { root, lane } = repo(t);
  const done = lane('done');
  const r = sweep(root, '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /primary checkout/);
  assert.match(r.out, new RegExp(`${done.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}.*\\d+(\\.\\d+)? [KMG]B`));
  assert.match(r.out, /would free/);
  assert.match(r.out, /--apply/);
  assert.ok(existsSync(join(done, 'node_modules')) && existsSync(join(root, 'node_modules')));
});

test('F-147-T02: --apply frees installs only in a clean, pushed, idle worktree; never the primary checkout', (t) => {
  const { root, lane } = repo(t);
  const done = lane('done');
  const dirty = lane('dirty');
  write(dirty, { 'src/a.txt': 'edited\n' });
  const unpushed = lane('unpushed', { push: false });
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(!existsSync(join(done, 'node_modules')) && !existsSync(join(done, 'dist')), r.out);
  assert.ok(existsSync(join(done, 'src/done.txt')), 'tracked files stay');
  assert.ok(existsSync(join(dirty, 'node_modules')), 'dirty kept');
  assert.ok(existsSync(join(unpushed, 'node_modules')), 'unpushed kept');
  assert.ok(existsSync(join(root, 'node_modules')), 'primary kept');
  assert.match(r.out, /uncommitted changes/);
  assert.match(r.out, /not pushed/);
});

test('F-147-T02: a worktree touched within the idle minutes keeps its installs (default 30)', (t) => {
  const { root, lane } = repo(t);
  const busy = lane('recent');
  const r = sweep(root, '--apply');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(busy, 'node_modules')));
  assert.match(r.out, /active/);
});

test('F-147-T02: a worktree with a running process inside is never touched', async (t) => {
  const { root, lane } = repo(t);
  const dir = lane('running');
  const child = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 60000)'], { cwd: dir, stdio: 'ignore' });
  t.after(() => child.kill());
  await new Promise((resolve) => child.once('spawn', resolve));
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(dir, 'node_modules')), r.out);
  assert.match(r.out, new RegExp(`process ${child.pid}`));
});

test('F-147-T02: --apply removes a worktree whose branch is merged; a fresh one at the default tip stays', (t) => {
  const { root, lane } = repo(t);
  const merged = lane('merged');
  git(root, 'merge', '-q', '--no-ff', '-m', 'Merge merged', 'merged');
  git(root, 'push', '-q', 'origin', 'main');
  git(root, 'fetch', '-q', 'origin');
  const fresh = lane('fresh', { commit: false, push: false });
  git(fresh, 'merge', '-q', '--ff-only', 'origin/main');
  let r = sweep(root, '--idle', '0');
  assert.match(r.out, /merged.*would remove/);
  assert.ok(existsSync(merged));
  r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(!existsSync(merged), r.out);
  assert.doesNotMatch(git(root, 'worktree', 'list'), /\[merged\]/);
  assert.ok(existsSync(join(fresh, 'src/a.txt')), 'the fresh lane is not removed');
});

test('F-147-T02: a tracked dist is not an install and is never deleted', (t) => {
  const { root, lane } = repo(t);
  const dir = lane('tracked');
  write(dir, { '.gitignore': 'node_modules/\n', 'dist/kept.js': 'tracked\n' });
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'track dist');
  git(dir, 'push', '-q', 'origin', 'tracked');
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(dir, 'dist/kept.js')));
  assert.ok(!existsSync(join(dir, 'node_modules')));
});

test('F-147-T02: an invalid --idle is refused', (t) => {
  const { root } = repo(t);
  for (const bad of ['-1', 'soon', '']) {
    const r = sweep(root, '--idle', bad);
    assert.equal(r.code, 2, bad);
    assert.match(r.out, /--idle/);
  }
  assert.equal(sweep(root, '--bogus').code, 2);
});

// F-147-T03: --check-disk is the free-disk guard a project's heavy-test lock or script runs first.
test('F-147-T03: --check-disk refuses below disk.minFreeGB, passes at 0, names an invalid setting', (t) => {
  const { root } = repo(t);
  write(root, { '.harness.json': JSON.stringify({ disk: { minFreeGB: 1e9 } }) });
  let r = sweep(root, '--check-disk');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /GB free.*below.*1000000000 GB/);
  assert.match(r.out, /worktree:sweep/);
  write(root, { '.harness.json': JSON.stringify({ disk: { minFreeGB: 0 } }) });
  assert.equal(sweep(root, '--check-disk').code, 0);
  write(root, { '.harness.json': JSON.stringify({ disk: { minFreeGB: '10' } }) });
  r = sweep(root, '--check-disk');
  assert.equal(r.code, 2, r.out);
  assert.match(r.out, /disk\.minFreeGB/);
});

// Review of #551 (blocker): a lane with no commits of its own, or a detached worktree, is not merged when main moves.
test('F-147-T02: a branch with no commits of its own and a detached worktree are never removed as merged', (t) => {
  const { base, root, lane } = repo(t);
  const planning = lane('planning', { commit: false });
  const detached = join(base, 'detached');
  git(root, 'worktree', 'add', '-q', '--detach', detached, 'origin/main');
  write(root, { 'src/b.txt': 'main moves\n' });
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'main moves');
  git(root, 'push', '-q', 'origin', 'main');
  git(root, 'fetch', '-q', 'origin');
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(planning, 'src/a.txt')), r.out);
  assert.ok(existsSync(join(detached, 'src/a.txt')), r.out);
  assert.doesNotMatch(r.out, /removed/);
});

// Review of #551: a process that holds a file open inside the worktree, from a working folder elsewhere, counts too.
test('F-147-T02: a worktree with a file held open by a process outside it is never touched', async (t) => {
  const { root, lane } = repo(t);
  const dir = lane('openfile');
  const file = join(dir, 'node_modules/pkg/index.js');
  const child = spawn(
    process.execPath,
    ['-e', `require('fs').openSync(${JSON.stringify(file)}, 'r'); console.log('open'); setTimeout(() => {}, 60000)`],
    { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] },
  );
  t.after(() => child.kill());
  await new Promise((resolve) => child.stdout.once('data', resolve));
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(file), r.out);
  assert.match(r.out, new RegExp(`process ${child.pid}`));
});

// Re-check of #551: a lane that only fast-forwarded to main (no commit of its own) is not merged when main moves again.
test('F-147-T02: a lane that only fast-forwarded to main is never removed as merged', (t) => {
  const { root, lane } = repo(t);
  const moveMain = (name) => {
    write(root, { [`src/${name}.txt`]: name + '\n' });
    git(root, 'add', '-A');
    git(root, 'commit', '-q', '-m', name);
    git(root, 'push', '-q', 'origin', 'main');
    git(root, 'fetch', '-q', 'origin');
  };
  const dir = lane('follower', { commit: false });
  moveMain('first');
  git(dir, 'merge', '-q', '--ff-only', 'origin/main');
  git(dir, 'push', '-q', 'origin', 'follower');
  moveMain('second');
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(dir, 'src/first.txt')), r.out);
  assert.doesNotMatch(r.out, /removed/);
});

// B-200-T01 (from 𖣂 NERV#2255): a job runner makes each coding job's worktree with `worktree add -b coding/<id>
// <repo>.worktrees/job-<id>` and runs it detached at the branch tip, so the sweep, which never removes a detached
// worktree, left every finished job on disk. A job's worktree is removed once its branch has commits of its own, all
// on the default branch, and the job runner's database (worktreeSweep.jobsDatabase, read only) does not show it active.
// A job that never committed (paused on a usage limit, waiting on the owner) may still resume: it stays.
function jobs(t) {
  const r = repo(t);
  const { base, root } = r;
  const wts = join(base, 'jobs', 'app'); // F-173-T28: the default job folder
  mkdirSync(wts, { recursive: true });
  const job = (id, { commit = true, merge = true, dir = wts } = {}) => {
    const wt = join(dir, `job-${id}`);
    git(root, 'worktree', 'add', '-q', '-b', `coding/${id}`, wt, 'origin/main');
    if (commit) {
      write(wt, { [`src/${id}.txt`]: id + '\n' });
      git(wt, 'add', '-A');
      // A job commits well before its work reaches main: its reflog entry a minute back, so no same-second tie.
      const earlier = `${Math.floor(Date.now() / 1000) - 60} +0000`;
      execFileSync('git', ['commit', '-q', '-m', id], { cwd: wt, env: { ...env, GIT_COMMITTER_DATE: earlier } });
      git(wt, 'push', '-q', 'origin', merge ? 'HEAD:main' : `HEAD:refs/heads/coding/${id}`);
      git(root, 'fetch', '-q', 'origin');
    }
    git(wt, 'checkout', '-q', '--detach', `coding/${id}`);
    return wt;
  };
  return { ...r, wts, job };
}

test('B-200-T01: a job worktree that never committed is kept, so the job can resume', (t) => {
  const { root, job } = jobs(t);
  const zero = job('zero', { commit: false });
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(zero, 'src/a.txt')), r.out);
  assert.match(git(root, 'worktree', 'list'), /job-zero/);
});

// F-173-T07 (owner 2026-12-29: "why we continue consuming space if we have auto clean?"): closing checks and reviews
// end without a commit of their own; 148 such folders filled the disk. Two days after its last run, a finished one goes.
// F-173-T28: the folder of work copies moved to ../jobs/<project>; the copies that stand in the old one stay jobs.
test('F-173-T28: a job in the old folder <repo>.worktrees is guarded and swept as one in the new folder', (t) => {
  const { base, root, wts, job } = jobs(t);
  const old = join(base, 'app.worktrees');
  mkdirSync(old);
  const at = { running: old, zero: old, done: old, running2: wts };
  const wt = Object.fromEntries(Object.entries(at).map(([id, dir]) => [id, job(id, { dir, commit: id !== 'zero' })]));
  // a running job stands on its branch: only the database says that it is at work
  for (const id of ['running', 'running2']) git(wt[id], 'checkout', '-q', `coding/${id}`);
  const db = join(base, 'jobs.sqlite');
  const d = new DatabaseSync(db);
  d.exec(`CREATE TABLE queue_jobs(job_id TEXT PRIMARY KEY, state TEXT NOT NULL);
    CREATE TABLE eva_jobs(id TEXT PRIMARY KEY, state TEXT NOT NULL, started TEXT NOT NULL);
    INSERT INTO queue_jobs VALUES ('running', 'running'), ('running2', 'running'), ('done', 'ended');
    INSERT INTO eva_jobs VALUES ('coding-done', 'completed', '1');`);
  d.close();
  write(root, { '.harness.json': JSON.stringify({ worktreeSweep: { jobsDatabase: db } }) });
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  for (const id of ['running', 'running2', 'zero']) assert.ok(existsSync(join(wt[id], 'src/a.txt')), `${id}: ${r.out}`);
  assert.match(r.out, /job-running .*the job database shows the job active/);
  assert.ok(!existsSync(wt.done), r.out);
});

test('F-173-T07: a job that finished two days ago without a commit is removed; a later, active or unknown one stays', (t) => {
  const { base, root, job } = jobs(t);
  const ids = ['old', 'fresh', 'paused', 'unknown', 'touched', 'limited', 'unsure', 'long', 'noend'];
  const wt = Object.fromEntries(ids.map((id) => [id, job(id, { commit: false })]));
  write(wt.touched, { 'src/a.txt': 'edited\n' });
  const db = join(base, 'jobs.sqlite');
  const d = new DatabaseSync(db);
  const ago = (hours) => new Date(Date.now() - hours * 3600_000).toISOString();
  d.exec(`CREATE TABLE queue_jobs(job_id TEXT PRIMARY KEY, state TEXT NOT NULL);
    CREATE TABLE eva_jobs(id TEXT PRIMARY KEY, state TEXT NOT NULL, started TEXT NOT NULL, ended TEXT);
    INSERT INTO queue_jobs VALUES ('old', 'ended'), ('paused', 'interrupted');
    INSERT INTO eva_jobs VALUES ('coding-long', 'completed', '${ago(99)}', '${ago(1)}'),
      ('coding-old', 'completed', '${ago(60)}', '${ago(49)}');
    INSERT INTO eva_jobs(id, state, started) VALUES ('coding-noend', 'completed', '${ago(60)}'), ('coding-fresh', 'completed', '${ago(47)}'),
      ('coding-paused', 'completed', '${ago(99)}'), ('coding-touched', 'completed', '${ago(99)}'),
      ('coding-limited', 'failed', '${ago(300)}'), ('coding-limited-l0a1b', 'running', '${ago(60)}'),
      ('coding-unsure', 'uncertain', '${ago(99)}'), ('coding-unsure-c0a1b', 'completed', '${ago(90)}');`);
  d.close();
  write(root, { '.harness.json': JSON.stringify({ worktreeSweep: { jobsDatabase: db } }) });
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(!existsSync(wt.old), r.out);
  for (const id of ids.slice(1)) assert.ok(existsSync(join(wt[id], 'src/a.txt')), `${id}: ${r.out}`);
});

test('B-200-T01: a merged job worktree is removed; a dirty, unmerged, active or stray one is kept', (t) => {
  const { base, root, job } = jobs(t);
  const merged = job('merged');
  const done = job('done');
  const dirty = job('dirty');
  write(dirty, { 'src/a.txt': 'edited\n' });
  const running = job('running');
  const unmerged = job('unmerged', { merge: false });
  mkdirSync(join(base, 'elsewhere'));
  const stray = job('stray', { dir: join(base, 'elsewhere') });
  const db = join(base, 'jobs.sqlite');
  const d = new DatabaseSync(db);
  d.exec(`CREATE TABLE queue_jobs(job_id TEXT PRIMARY KEY, state TEXT NOT NULL);
    CREATE TABLE eva_jobs(id TEXT PRIMARY KEY, state TEXT NOT NULL, started TEXT NOT NULL);
    INSERT INTO queue_jobs VALUES ('running', 'ended'), ('done', 'ended');
    INSERT INTO eva_jobs VALUES ('coding-running', 'completed', '1'), ('coding-running-rab12', 'running', '2'),
      ('coding-done', 'completed', '1');`);
  d.close();
  write(root, { '.harness.json': JSON.stringify({ worktreeSweep: { jobsDatabase: db } }) });
  let r = sweep(root, '--idle', '0');
  assert.match(r.out, /job-merged.*would remove/);
  r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(!existsSync(merged) && !existsSync(done), r.out);
  for (const kept of [dirty, running, unmerged, stray])
    assert.ok(existsSync(join(kept, 'src/a.txt')), `${kept}\n${r.out}`);
});

test('B-200-T01: an invalid worktreeSweep.jobsDatabase is refused', (t) => {
  const { root } = jobs(t);
  for (const bad of [7, '', ['a']]) {
    write(root, { '.harness.json': JSON.stringify({ worktreeSweep: { jobsDatabase: bad } }) });
    const r = sweep(root);
    assert.equal(r.code, 2, r.out);
    assert.match(r.out, /worktreeSweep\.jobsDatabase/);
  }
});

// Review of B-200-T01: a job branch moved to the default branch without a commit of its own (a fast-forward, a
// `branch -f` or an update-ref to origin/main) has not committed: it stays.
test('B-200-T01: a job branch moved to origin/main without a commit of its own is kept', (t) => {
  const { root, job } = jobs(t);
  const ff = job('ff', { commit: false });
  write(root, { 'src/b.txt': 'main moves\n' });
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'main moves');
  git(root, 'push', '-q', 'origin', 'main');
  git(root, 'fetch', '-q', 'origin');
  const later = { ...env, GIT_COMMITTER_DATE: `${Math.floor(Date.now() / 1000) + 60} +0000` };
  execFileSync('git', ['update-ref', 'refs/heads/coding/ff', 'origin/main'], { cwd: root, env: later });
  git(ff, 'checkout', '-q', '--detach', 'coding/ff');
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(ff, 'src/b.txt')), r.out);
});

// Review of B-200-T01: a job database that is set but cannot be read keeps every job worktree and says why.
test('B-200-T01: a set job database that cannot be read keeps a merged job worktree', (t) => {
  const { base, root, job } = jobs(t);
  const merged = job('merged');
  write(root, { '.harness.json': JSON.stringify({ worktreeSweep: { jobsDatabase: join(base, 'missing.sqlite') } }) });
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(merged), r.out);
  assert.match(r.out, /job database .* cannot be read/);
});

// sweep() takes the process list (probe), for a project's own tests on a system with neither lsof nor /proc.
test('B-200-T01: sweep() reads the processes from its probe', async (t) => {
  const { root, job } = jobs(t);
  const merged = job('merged');
  const { sweep: run } = await import(tool);
  const rows = run(root, { apply: true, idle: 0, probe: () => [{ pid: 4242, path: merged }] });
  assert.equal(rows.find((w) => w.path === merged)?.state, 'process 4242 uses it');
  assert.ok(existsSync(merged));
});

test('B-200-T01: a job branch pulled to main in the same second origin/main moved there is kept', (t) => {
  const { base, root, job } = jobs(t);
  const wt = job('pull', { commit: false });
  const other = join(base, 'other');
  git(base, 'clone', '-q', join(base, 'origin.git'), other);
  write(other, { 'src/c.txt': 'c\n' });
  git(other, 'add', '-A');
  git(other, 'commit', '-q', '-m', 'other');
  git(other, 'push', '-q', 'origin', 'main');
  git(wt, 'checkout', '-q', 'coding/pull');
  git(wt, 'pull', '-q', '--ff-only', 'origin', 'main');
  git(wt, 'checkout', '-q', '--detach', 'coding/pull');
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(wt, 'src/a.txt')), r.out);
});

test('B-200-T01: a job stopped by a usage limit (failed, with a reset time) is pending and kept', (t) => {
  const { base, root, job } = jobs(t);
  const limited = job('limited');
  const db = join(base, 'jobs.sqlite');
  const d = new DatabaseSync(db);
  d.exec(`CREATE TABLE queue_jobs(job_id TEXT PRIMARY KEY, state TEXT NOT NULL, reset_at TEXT);
    CREATE TABLE eva_jobs(id TEXT PRIMARY KEY, state TEXT NOT NULL, started TEXT NOT NULL);
    INSERT INTO queue_jobs VALUES ('limited', 'failed', '2999-01-01T10:00:00.000Z');
    INSERT INTO eva_jobs VALUES ('coding-limited', 'failed', '1');`);
  d.close();
  write(root, { '.harness.json': JSON.stringify({ worktreeSweep: { jobsDatabase: db } }) });
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(limited, 'src/a.txt')), r.out);
});

test('B-200-T01: a usage-limited job whose reset time has passed is finished; its merged worktree is removed', (t) => {
  const { base, root, job } = jobs(t);
  const old = job('old');
  const db = join(base, 'jobs.sqlite');
  const d = new DatabaseSync(db);
  d.exec(`CREATE TABLE queue_jobs(job_id TEXT PRIMARY KEY, state TEXT NOT NULL, reset_at TEXT);
    CREATE TABLE eva_jobs(id TEXT PRIMARY KEY, state TEXT NOT NULL, started TEXT NOT NULL);
    INSERT INTO queue_jobs VALUES ('old', 'failed', '2020-01-01T10:00:00.000Z');
    INSERT INTO eva_jobs VALUES ('coding-old', 'failed', '1');`);
  d.close();
  write(root, { '.harness.json': JSON.stringify({ worktreeSweep: { jobsDatabase: db } }) });
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(!existsSync(old), r.out);
});

test('B-200-T01: a usage-limited job keeps its worktree for a day past its reset, and while its reset time is unreadable', (t) => {
  const { base, root, job } = jobs(t);
  const recent = job('recent');
  const unreadable = job('unreadable');
  const db = join(base, 'jobs.sqlite');
  const d = new DatabaseSync(db);
  const twoHoursAgo = new Date(Date.now() - 2 * 3600_000).toISOString();
  d.exec(`CREATE TABLE queue_jobs(job_id TEXT PRIMARY KEY, state TEXT NOT NULL, reset_at TEXT);
    CREATE TABLE eva_jobs(id TEXT PRIMARY KEY, state TEXT NOT NULL, started TEXT NOT NULL);
    INSERT INTO queue_jobs VALUES ('recent', 'failed', '${twoHoursAgo}'), ('unreadable', 'failed', 'soon');
    INSERT INTO eva_jobs VALUES ('coding-recent', 'failed', '1'), ('coding-unreadable', 'failed', '2');`);
  d.close();
  write(root, { '.harness.json': JSON.stringify({ worktreeSweep: { jobsDatabase: db } }) });
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  for (const kept of [recent, unreadable]) assert.ok(existsSync(join(kept, 'src/a.txt')), `${kept}\n${r.out}`);
});

// 2026-12-22: a job runner moves a job's branch with update-ref (no message in its reflog) and main lands jobs with
// merge commits, so a branch tip on main's own first-parent line is main's commit, not the job's, whenever
// origin/<default> reached it here; when in doubt the worktree stays, and the sweep says why.
const pushMain = (base, ...names) => {
  const other = join(base, 'other');
  if (!existsSync(other)) git(base, 'clone', '-q', join(base, 'origin.git'), other);
  for (const name of names) {
    write(other, { [`src/${name}.txt`]: name + '\n' });
    git(other, 'add', '-A');
    git(other, 'commit', '-q', '-m', name);
  }
  git(other, 'push', '-q', 'origin', 'main');
};
const moveJob = (root, wt, id, commit) => {
  git(root, 'update-ref', `refs/heads/coding/${id}`, commit);
  git(wt, 'checkout', '-q', '--detach', `coding/${id}`);
};

test('B-200-T01: a job branch at a main commit that origin/main never pointed to here is kept', (t) => {
  const { base, root, job } = jobs(t);
  const wt = job('older', { commit: false });
  pushMain(base, 'first', 'second');
  git(root, 'fetch', '-q', 'origin');
  moveJob(root, wt, 'older', 'origin/main~1');
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(wt, 'src/first.txt')), r.out);
  assert.match(r.out, /job-older.*no commits of its own/);
});

test('B-200-T01: a job branch at a main commit it had before origin/main moved there is kept', (t) => {
  const { base, root, job } = jobs(t);
  const wt = job('early', { commit: false });
  pushMain(base, 'first');
  git(root, 'fetch', '-q', join(base, 'origin.git'), 'main'); // FETCH_HEAD only
  moveJob(root, wt, 'early', 'FETCH_HEAD');
  const later = { ...env, GIT_COMMITTER_DATE: `${Math.floor(Date.now() / 1000) + 60} +0000` };
  execFileSync('git', ['fetch', '-q', 'origin'], { cwd: root, env: later });
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(wt, 'src/first.txt')), r.out);
  assert.match(r.out, /job-early.*no commits of its own/);
});

test('B-200-T01: a job landed with a merge commit is removed, its branch moved with update-ref', (t) => {
  const { root, job } = jobs(t);
  const wt = job('landed', { commit: false });
  write(wt, { 'src/landed.txt': 'landed\n' });
  git(wt, 'add', '-A');
  git(wt, 'commit', '-q', '-m', 'landed'); // on the detached HEAD
  moveJob(root, wt, 'landed', git(wt, 'rev-parse', 'HEAD'));
  git(root, 'merge', '-q', '--no-ff', '-m', 'Merge landed', 'coding/landed');
  git(root, 'push', '-q', 'origin', 'main');
  git(root, 'fetch', '-q', 'origin');
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(!existsSync(wt), r.out);
});

test('B-200-T01: a kept job worktree says why: no commits of its own, not merged, or active in the database', (t) => {
  const { base, root, job } = jobs(t);
  job('zero', { commit: false });
  job('open', { merge: false });
  job('busy');
  const db = join(base, 'jobs.sqlite');
  jobDatabase(db, "INSERT INTO queue_jobs VALUES ('busy', 'running');").close();
  write(root, { '.harness.json': JSON.stringify({ worktreeSweep: { jobsDatabase: db } }) });
  const r = sweep(root, '--idle', '0');
  assert.match(r.out, /job-zero.*no commits of its own.*kept/);
  assert.match(r.out, /job-open.*not on main.*kept/);
  assert.match(r.out, /job-busy.*job database.*kept/);
});

const jobDatabase = (path, rows = '') => {
  const d = new DatabaseSync(path);
  d.exec(`CREATE TABLE queue_jobs(job_id TEXT PRIMARY KEY, state TEXT NOT NULL);
    CREATE TABLE eva_jobs(id TEXT PRIMARY KEY, state TEXT NOT NULL, started TEXT NOT NULL); ${rows}`);
  return d;
};

test('B-200-T01: a job that resumes while the sweep runs keeps its worktree', async (t) => {
  const { base, root, job } = jobs(t);
  const wt = job('resumed');
  const db = join(base, 'jobs.sqlite');
  const d = jobDatabase(db, "INSERT INTO eva_jobs VALUES ('coding-resumed', 'completed', '1');");
  let scans = 0;
  const probe = () => {
    // The first scan opens the sweep; the job's next run is recorded before the scan that precedes the removal.
    if (++scans === 2) d.exec("INSERT INTO eva_jobs VALUES ('coding-resumed-rab12', 'running', '2');");
    return [];
  };
  const { sweep: run } = await import(tool);
  const row = run(root, { apply: true, idle: 0, db, probe }).find((w) => w.path === wt);
  d.close();
  assert.equal(scans, 2);
  assert.ok(existsSync(join(wt, 'src/a.txt')), row?.action);
  assert.match(row.state, /job database/);
});

test('B-200-T01: an active job keeps its worktree when that worktree is on its branch, not detached', (t) => {
  const { base, root, job } = jobs(t);
  const wt = job('attached');
  git(wt, 'checkout', '-q', 'coding/attached');
  git(root, 'push', '-q', 'origin', 'coding/attached');
  const db = join(base, 'jobs.sqlite');
  jobDatabase(db, "INSERT INTO queue_jobs VALUES ('attached', 'running');").close();
  write(root, { '.harness.json': JSON.stringify({ worktreeSweep: { jobsDatabase: db } }) });
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(wt, 'src/a.txt')), r.out);
});

// Review of #633 at c290b8ac: runs after a package install (-p), a usage limit on a later run, commits another lane
// made, final run states, and a database that fails while the sweep runs.
test('B-200-T01: a job at a commit it did not make, landed by another lane or by a fast-forward, is kept', (t) => {
  const { base, root, lane, job } = jobs(t);
  const borrowed = job('borrowed', { commit: false });
  const oldMain = job('oldmain', { commit: false });
  pushMain(base, 'first');
  git(root, 'fetch', '-q', 'origin');
  moveJob(root, oldMain, 'oldmain', 'origin/main');
  const other = lane('other-lane'); // from main, merges main into itself below and lands by fast-forward
  moveJob(root, borrowed, 'borrowed', 'other-lane');
  pushMain(base, 'second');
  git(root, 'fetch', '-q', 'origin');
  moveJob(root, oldMain, 'oldmain', 'origin/main');
  git(other, 'merge', '-q', '--no-ff', '-m', 'Merge main', 'origin/main');
  git(other, 'push', '-q', 'origin', 'HEAD:main');
  git(root, 'fetch', '-q', 'origin');
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  for (const kept of [borrowed, oldMain]) assert.ok(existsSync(join(kept, 'src/a.txt')), `${kept}\n${r.out}`);
});

test('B-200-T01: every later run of a job counts, and a run that failed lately may still resume', (t) => {
  const { base, root, job } = jobs(t);
  const ids = ['installed', 'limited', 'timed', 'reconciled', 'longago'];
  const at = Object.fromEntries(ids.map((id) => [id, job(id)]));
  const days = (n) => new Date(Date.now() - n * 24 * 3600_000).toISOString();
  const db = join(base, 'jobs.sqlite');
  jobDatabase(
    db,
    `INSERT INTO eva_jobs VALUES ('coding-installed', 'completed', '${days(2)}'),
      ('coding-installed-pab12', 'running', '${days(1)}'), ('coding-limited', 'completed', '${days(9)}'),
      ('coding-limited-cab12', 'failed', '${days(7)}'), ('coding-timed', 'timed_out', '${days(1)}'),
      ('coding-reconciled', 'reconciled', '${days(1)}'), ('coding-longago', 'failed', '${days(9)}');`,
  ).close();
  write(root, { '.harness.json': JSON.stringify({ worktreeSweep: { jobsDatabase: db } }) });
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  for (const id of ['installed', 'limited', 'timed']) assert.ok(existsSync(at[id]), `${id}\n${r.out}`);
  for (const id of ['reconciled', 'longago']) assert.ok(!existsSync(at[id]), `${id}\n${r.out}`);
});

test('B-200-T01: a job database that fails while the sweep runs keeps the job worktrees and the sweep goes on', async (t) => {
  const { base, root, lane, job } = jobs(t);
  const wt = job('failing');
  const done = lane('done');
  const db = join(base, 'jobs.sqlite');
  const d = jobDatabase(db);
  const probe = () => {
    d.exec('DROP TABLE IF EXISTS queue_jobs');
    return [];
  };
  const { sweep: run } = await import(tool);
  const rows = run(root, { apply: true, idle: 0, db, probe });
  d.close();
  assert.match(rows.find((w) => w.path === wt).state, /job database .* cannot be read/);
  assert.ok(existsSync(wt));
  assert.equal(rows.find((w) => w.path === done).action, 'freed');
});

// B-210: the lander deletes a merged branch on origin and a fetch --prune drops its ref, so a landed lane is told from
// one that never landed by its own commit: still in the branch, and on the default branch.
test('B-210-T01: a landed worktree whose branch origin no longer has is removed; one that did not land stays', (t) => {
  const { base, root, lane } = repo(t);
  const landed = lane('landed');
  git(root, 'merge', '-q', '--no-ff', '-m', 'Merge landed', 'landed');
  git(root, 'push', '-q', 'origin', 'main');
  // its commit was dropped, the lane then followed main: nothing of it landed, it may be at work
  const dropped = lane('dropped', { push: false });
  git(dropped, 'reset', '-q', '--hard', 'origin/main');
  const follower = lane('follower', { commit: false });
  git(follower, 'merge', '-q', '--ff-only', 'origin/main');
  const never = lane('never', { push: false });
  const open = lane('open');
  const detached = join(base, 'detached');
  git(root, 'worktree', 'add', '-q', '--detach', detached, 'landed');
  git(root, 'push', '-q', 'origin', '--delete', 'landed', 'follower');
  git(root, 'fetch', '-q', '--prune', 'origin');
  assert.match(sweep(root, '--idle', '0').out, /\[landed\].*merged: would remove/);
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(!existsSync(landed), r.out);
  for (const kept of [dropped, follower, never, open, detached]) assert.ok(existsSync(join(kept, 'src/a.txt')), r.out);
  assert.equal(git(root, 'rev-parse', '--verify', 'landed').length, 40, 'its local branch stays');
});

// B-211: in the C locale, a scheduled job's, lsof writes the bytes of a non-ASCII letter as \x escapes.
test('B-211-T01: a process in a worktree with a non-ASCII path is found in the C locale too', async (t) => {
  const { root, lane } = repo(t);
  const dir = lane('été');
  git(root, 'merge', '-q', '--no-ff', '-m', 'Merge it', 'été');
  git(root, 'push', '-q', 'origin', 'main');
  const child = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 60000)'], { cwd: dir, stdio: 'ignore' });
  t.after(() => child.kill());
  await new Promise((resolve) => child.once('spawn', resolve));
  for (const LC_ALL of ['C', 'en_US.UTF-8']) {
    const r = spawnSync(process.execPath, [tool, '--apply', '--idle', '0'], {
      cwd: root,
      env: { ...env, LC_ALL },
      encoding: 'utf8',
    });
    assert.equal(r.status, 0, r.stderr);
    assert.ok(existsSync(join(dir, 'node_modules')), r.stdout);
    assert.match(r.stdout, new RegExp(`process ${child.pid}`));
  }
});

test('B-211-T01: a folder whose name cannot be compared gives null, never "unused"', async () => {
  const { processUsing } = await import('../core/tools/worktree-sweep.mjs');
  const files = [{ pid: 7, path: '/w/lane/src' }];
  assert.equal(processUsing(files, '/w/lane').pid, 7);
  assert.equal(processUsing(files, '/w/lan'), undefined);
  assert.equal(processUsing(null, '/w/lane'), null);
  assert.equal(processUsing(files, '/w/a\\b'), null);
  assert.equal(processUsing(files, '/w/a\tb'), null);
  assert.equal(processUsing([{ pid: 8, path: '/w/\u00e9/src' }], '/w/e\u0301').pid, 8);
});

// Review of #681. The commits in these fixtures are old, so only the date HEAD moved can say "just now".
const LONG_AGO = { ...env, GIT_AUTHOR_DATE: '2026-01-01T10:00:00Z', GIT_COMMITTER_DATE: '2026-01-01T10:00:00Z' };
function landedLane(t, name) {
  const r = repo(t);
  const dir = r.lane(name, { commit: false, push: false });
  write(dir, { [`src/${name}.txt`]: name + '\n' });
  const old = (cwd, ...args) => execFileSync('git', args, { cwd, env: LONG_AGO, encoding: 'utf8' }).trim();
  old(dir, 'add', '-A');
  old(dir, 'commit', '-q', '-m', name);
  old(dir, 'push', '-q', 'origin', `${name}:main`);
  old(r.root, 'fetch', '-q', 'origin');
  rmSync(join(dir, 'node_modules'), { recursive: true });
  rmSync(join(dir, 'dist'), { recursive: true });
  return { ...r, dir };
}

test('B-210-T01: a landed branch checked out again a moment ago is active, whatever the date of its commit', (t) => {
  const { base, root, dir } = landedLane(t, 'again');
  assert.match(sweep(root).out, /\[again\].*merged: would remove/, 'HEAD moved long ago');
  git(root, 'worktree', 'remove', dir);
  git(root, 'worktree', 'add', '-q', join(base, 'second'), 'again');
  assert.match(sweep(root).out, /\[again\].*active 0 min ago: kept/);
});

// An agent outside the job runner is in no database, and between two of its commands no process has its folder: what it
// left there must keep it, also once its branch has landed and whatever the idle time.
test('B-223-T01: an agent that works on in its landed worktree, with no process there, keeps it', (t) => {
  const commit = (dir) => {
    write(dir, { 'src/more.txt': 'more\n' });
    git(dir, 'add', '-A');
    git(dir, 'commit', '-q', '-m', 'more');
  };
  for (const [name, work, why] of [
    ['edited', (dir) => write(dir, { 'src/a.txt': 'edited\n' }), 'uncommitted changes'],
    ['committed', commit, 'commits not pushed'],
    [
      'pushed',
      (dir) => {
        commit(dir);
        git(dir, 'push', '-q', 'origin', 'pushed');
      },
      'its commits are not on main',
    ],
    ['next', (dir) => git(dir, 'switch', '-q', '-c', 'next-task'), 'no commit of its own'],
  ]) {
    const { root, dir } = landedLane(t, name);
    assert.match(sweep(root, '--idle', '0').out, /merged: would remove/, `${name}: landed before the work`);
    work(dir);
    const r = sweep(root, '--apply', '--idle', '0');
    assert.equal(r.code, 0, r.out);
    assert.ok(existsSync(join(dir, 'src/a.txt')), `${name}\n${r.out}`);
    assert.match(r.out, new RegExp(`${why}.*: kept`), name);
  }
});

// The HEAD log of a worktree goes with it: a commit made there with HEAD detached, held by no branch, remote branch or
// tag, is then named by nothing, and git deletes it later (review of #702).
test('B-224-T01: a commit only the worktree itself names keeps it; one a tag holds does not', (t) => {
  const { root, dir } = landedLane(t, 'lost');
  git(dir, 'switch', '-q', '--detach');
  write(dir, { 'src/aside.txt': 'aside\n' });
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'aside');
  const commit = git(dir, 'rev-parse', 'HEAD');
  git(dir, 'switch', '-q', 'lost');
  let r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(dir, 'src/a.txt')), r.out);
  assert.match(r.out, new RegExp(`merged, but only its own log names the commit ${commit.slice(0, 9)}.*: kept`));
  git(root, 'tag', 'aside', commit);
  r = sweep(root, '--apply', '--idle', '0');
  assert.ok(!existsSync(dir), r.out);
});

test('B-224-T01: however HEAD was detached, and for a cherry-pick too, the commit keeps the worktree', (t) => {
  for (const [to, make] of [
    ['origin/main', ['commit', '-q', '--allow-empty', '-m', 'aside']],
    ['v1', ['commit', '-q', '--allow-empty', '-m', 'aside']],
    ['HEAD^{commit}', ['commit', '-q', '--allow-empty', '-m', 'aside']],
    ['HEAD~1', ['cherry-pick', '-x', 'ways']],
  ]) {
    const { root, dir } = landedLane(t, 'ways');
    git(root, 'tag', 'v1', 'origin/main');
    git(dir, 'checkout', '-q', '--detach', to);
    git(dir, ...make);
    git(dir, 'switch', '-q', 'ways');
    const r = sweep(root, '--apply', '--idle', '0');
    assert.equal(r.code, 0, r.out);
    assert.ok(existsSync(join(dir, 'src/a.txt')), `${to}\n${r.out}`);
    assert.match(r.out, /only its own log names the commit/, to);
  }
});

// refs/bisect and refs/worktree belong to one worktree: git deletes them with it (review of #704).
test('B-224-T01: a commit held only by a ref of the worktree itself keeps it', (t) => {
  for (const hold of [
    ['update-ref', 'refs/worktree/keep', 'HEAD'],
    ['bisect', 'bad'],
  ]) {
    const { root, dir } = landedLane(t, 'own-ref');
    git(dir, 'switch', '-q', '--detach');
    git(dir, 'commit', '-q', '--allow-empty', '-m', 'aside');
    if (hold[0] === 'bisect') git(dir, 'bisect', 'start');
    git(dir, ...hold);
    git(dir, 'switch', '-q', 'own-ref');
    const r = sweep(root, '--apply', '--idle', '0');
    assert.equal(r.code, 0, r.out);
    assert.ok(existsSync(join(dir, 'src/a.txt')), `${hold[0]}\n${r.out}`);
    assert.match(r.out, /only its own log names the commit/, hold[0]);
  }
});

test('B-224-T01: a commit replaced or dropped on a branch does not keep a landed worktree', (t) => {
  const { root, lane } = repo(t);
  const dir = lane('tidied', { push: false });
  const commit = (file, message) => {
    write(dir, { [`src/${file}.txt`]: file + '\n' });
    git(dir, 'add', '-A');
    git(dir, 'commit', '-q', '-m', message);
  };
  git(dir, 'commit', '-q', '--amend', '-m', 'amended');
  commit('dropped', 'dropped');
  git(dir, 'reset', '-q', '--hard', 'HEAD~1');
  commit('fix', 'fixup! amended');
  git(dir, '-c', 'sequence.editor=true', 'rebase', '-q', '-i', '--autosquash', 'origin/main');
  // amended while HEAD is detached, then taken into the branch
  git(dir, 'switch', '-q', '--detach');
  commit('last', 'last');
  git(dir, 'commit', '-q', '--amend', '-m', 'last, amended');
  const last = git(dir, 'rev-parse', 'HEAD');
  git(dir, 'switch', '-q', 'tidied');
  git(dir, 'merge', '-q', '--ff-only', last);
  commit('end', 'end');
  git(dir, 'push', '-q', 'origin', 'tidied:main');
  git(root, 'fetch', '-q', 'origin');
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(!existsSync(dir), r.out);
});

test('B-224-T01: a landed job worktree with a commit its branch does not have is kept', (t) => {
  const { root, job } = jobs(t);
  const wt = job('aside');
  write(wt, { 'src/more.txt': 'more\n' });
  git(wt, 'add', '-A');
  git(wt, 'commit', '-q', '-m', 'more');
  git(wt, 'checkout', '-q', '--detach', 'coding/aside');
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(wt, 'src/a.txt')), r.out);
  assert.match(r.out, /only its own log names the commit/);
});

test('B-210-T01: a landed branch re-created or renamed for the next task has not landed', (t) => {
  const { root, dir } = landedLane(t, 'first');
  git(dir, 'branch', '-m', 'next-task');
  const other = landedLane(t, 'reused');
  git(other.root, 'worktree', 'remove', other.dir);
  const again = join(other.base, 'reused again');
  // Main moved on since; on the same commit git records nothing, and only the idle time protects the worktree.
  git(other.root, 'commit', '-q', '--allow-empty', '-m', 'main moves');
  git(other.root, 'merge', '-q', '--no-edit', 'origin/main');
  git(other.root, 'push', '-q', 'origin', 'main');
  git(other.root, 'fetch', '-q', 'origin');
  git(other.root, 'worktree', 'add', '-q', '-B', 'reused', again, 'origin/main');
  for (const [at, kept] of [
    [root, dir],
    [other.root, again],
  ]) {
    const r = sweep(at, '--apply', '--idle', '0');
    assert.equal(r.code, 0, r.out);
    assert.ok(existsSync(join(kept, 'src/a.txt')), r.out);
  }
});

test('B-211-T01: a process list that is cut off, fails, is rubbish or lacks the sweep itself keeps every worktree', (t) => {
  const { base, root, dir } = landedLane(t, 'free');
  const bin = join(base, 'bin');
  for (const [name, script] of [
    ['killed', 'echo p1; echo n/tmp; echo p$PPID; echo n/tmp; kill -9 $$'],
    ['exit 1', 'echo p1; echo n/tmp; echo p$PPID; echo n/tmp; exit 1'],
    ['rubbish', 'echo "lsof: what?"'],
    ['without the sweep', 'echo p1; echo n/tmp'],
    ['silent', 'exit 0'],
  ]) {
    write(bin, { lsof: `#!/bin/sh\n${script}\n` });
    chmodSync(join(bin, 'lsof'), 0o755);
    const r = spawnSync(process.execPath, [tool, '--apply', '--idle', '0'], {
      cwd: root,
      env: { ...env, PATH: `${bin}:${env.PATH}` },
      encoding: 'utf8',
    });
    assert.equal(r.status, 0, r.stderr);
    assert.ok(existsSync(dir), `${name}: ${r.stdout}`);
    assert.match(r.stdout, /\[free\].*processes cannot be checked/, name);
  }
});

test('B-211-T01: a process list that takes too long is no list', (t) => {
  const { base } = repo(t);
  const bin = join(base, 'bin');
  write(bin, { lsof: '#!/bin/sh\necho p$PPID\necho n/tmp\nexec sleep 20\n' });
  chmodSync(join(bin, 'lsof'), 0o755);
  const code = `import(process.argv[2]).then((m) => console.log(m.processFiles({ timeout: 300 })))`;
  const r = spawnSync(process.execPath, ['-e', code, 'import only', tool], {
    env: { ...env, PATH: `${bin}:${env.PATH}` },
    encoding: 'utf8',
    timeout: 15000,
  });
  assert.equal(r.stdout.trim(), 'null', r.stderr);
});

test('B-210-T01: untracked work is seen when git is set not to show it', (t) => {
  const { root, dir } = landedLane(t, 'hidden');
  git(root, 'config', 'status.showUntrackedFiles', 'no');
  write(dir, { 'src/new.txt': 'work\n' });
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(dir, 'src/new.txt')), r.out);
  assert.match(r.out, /\[hidden\].*uncommitted changes: kept/);
});

test('B-210-T01: a landed worktree with ignored files of its own is kept and names them; rebuilt ones do not count', (t) => {
  const { root, dir } = landedLane(t, 'local');
  write(join(root, '.git'), {
    'info/exclude': '.local/\n.env\ndocs/BACKLOG.md\n.test-report.txt\ncoverage/\n.DS_Store\n',
  });
  write(dir, { '.local/é.txt': 'mine\n', '.env': 'x\n' });
  install(dir);
  let r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(dir, '.local/é.txt')) && existsSync(join(dir, '.env')), r.out);
  assert.match(r.out, /\[local\].*merged, but it holds ignored files: \.env, \.local\/.*freed/);
  assert.ok(!existsSync(join(dir, 'node_modules')), 'its installs are still freed');
  rmSync(join(dir, '.local'), { recursive: true });
  rmSync(join(dir, '.env'));
  install(dir);
  install(join(dir, 'packages/one'));
  write(dir, {
    'docs/BACKLOG.md': 'built\n',
    '.test-report.txt': 'x\n',
    'coverage/a.json': '{}\n',
    '.angular/cache/x': 'x\n',
    '.DS_Store': 'x\n',
  });
  mkdirSync(join(dir, '.local')); // an empty folder holds nothing to lose
  r = sweep(root, '--apply', '--idle', '0');
  assert.ok(!existsSync(dir), r.out);
});

test('B-210-T01: maintenance outcomes the committed receipt holds do not keep a landed worktree; a draft does', (t) => {
  const { root, dir } = landedLane(t, 'receipt');
  const [first, second, draft] = ['first', 'second', 'draft'].map((id) => ({ id, status: 'adopted' }));
  write(join(root, '.git'), { 'info/exclude': '.harness/review-outcomes.json\n' });
  write(dir, {
    'docs/agents/maintenance-review.json': JSON.stringify({ outcomes: [first] }, null, 2),
    'docs/agents/maintenance-reviews/2099-01-01T000000.000Z-0a.json': JSON.stringify({ outcomes: [second] }, null, 2), // B-227
  });
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'receipt');
  git(dir, 'push', '-q', 'origin', 'receipt:main');
  git(root, 'fetch', '-q', 'origin');
  for (const unrecorded of [JSON.stringify([draft, first]), '[{"id": "fir', '{}', '[]']) {
    write(dir, { '.harness/review-outcomes.json': unrecorded });
    const r = sweep(root, '--apply', '--idle', '0');
    assert.ok(existsSync(join(dir, '.harness/review-outcomes.json')), `${unrecorded}\n${r.out}`);
    assert.match(r.out, /\[receipt\].*holds ignored files: \.harness\/review-outcomes\.json/);
  }
  write(dir, { '.harness/review-outcomes.json': JSON.stringify([first, second]) });
  const r = sweep(root, '--apply', '--idle', '0');
  assert.ok(!existsSync(dir), r.out);
});

test('B-210-T01: a worktree that only checked out a landed branch is kept, and the sweep says why', (t) => {
  for (const args of [
    ['second', 'again'],
    ['-B', 'again', 'second', 'origin/main'],
  ]) {
    const { base, root, dir } = landedLane(t, 'again');
    git(root, 'worktree', 'remove', dir);
    const second = join(base, 'second');
    git(root, 'worktree', 'add', '-q', ...args.map((arg) => (arg === 'second' ? second : arg)));
    let r = sweep(root, '--apply', '--idle', '0');
    assert.ok(existsSync(join(second, 'src/a.txt')), r.out);
    assert.match(r.out, /\[again\].*merged, but no commit of its branch was made in this worktree.*: kept/);
    write(second, { 'src/more.txt': 'more\n' });
    git(second, 'add', '-A');
    git(second, 'commit', '-q', '-m', 'more');
    git(second, 'push', '-q', 'origin', 'again:main');
    git(root, 'fetch', '-q', 'origin');
    r = sweep(root, '--apply', '--idle', '0');
    assert.ok(!existsSync(second), `its own commit landed\n${r.out}`);
  }
});

test('B-210-T01: coverage and .cache are rebuilt only at the top and in package folders', (t) => {
  const { root, dir } = landedLane(t, 'coverage');
  write(join(root, '.git'), { 'info/exclude': 'coverage/\n.cache/\n' });
  write(dir, { 'docs/coverage/notes.md': 'mine\n', 'docs/.cache/notes.md': 'mine\n' });
  let r = sweep(root, '--apply', '--idle', '0');
  assert.ok(existsSync(join(dir, 'docs/coverage/notes.md')), r.out);
  assert.match(r.out, /holds ignored files: docs\/\.cache\/, docs\/coverage\/.*kept/);
  rmSync(join(dir, 'docs'), { recursive: true });
  write(dir, { 'packages/one/package.json': '{}\n' });
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'package');
  git(dir, 'push', '-q', 'origin', 'coverage:main');
  git(root, 'fetch', '-q', 'origin');
  for (const at of ['', 'packages/one/']) write(dir, { [`${at}coverage/a.json`]: '{}\n', [`${at}.cache/a`]: 'x\n' });
  r = sweep(root, '--apply', '--idle', '0');
  assert.ok(!existsSync(dir), r.out);
});

test('B-210-T01: an edit hidden from git status with update-index keeps a landed worktree and is named', (t) => {
  for (const flag of ['--assume-unchanged', '--skip-worktree']) {
    const { root, dir } = landedLane(t, 'hidden');
    git(dir, 'update-index', flag, 'src/a.txt');
    write(dir, { 'src/a.txt': 'edited\n' });
    let r = sweep(root, '--apply', '--idle', '0');
    assert.ok(existsSync(join(dir, 'src/a.txt')), `${flag}\n${r.out}`);
    assert.match(r.out, /\[hidden\].*merged, but git is told to ignore changes in: src\/a\.txt: kept/);
    if (flag === '--assume-unchanged') continue;
    rmSync(join(dir, 'src/a.txt')); // as in a sparse checkout: marked, and not there
    r = sweep(root, '--apply', '--idle', '0');
    assert.ok(!existsSync(dir), r.out);
  }
});

test('B-210-T01: a lane rebased as its last step, or with only a cherry-pick, is removed once landed', (t) => {
  const { base, root, lane } = repo(t);
  const land = (branch) => {
    git(root, 'push', '-q', 'origin', `${branch}:main`);
    git(root, 'fetch', '-q', '--prune', 'origin');
  };
  const rebased = lane('rebased', { push: false });
  const picked = lane('picked', { commit: false, push: false });
  const idle = lane('no-work', { commit: false, push: false });
  const skipped = lane('forwarded', { commit: false, push: false });
  pushMain(base, 'moved');
  git(root, 'fetch', '-q', 'origin');
  git(rebased, 'rebase', '-q', 'origin/main');
  land('rebased');
  write(root, { 'src/hotfix.txt': 'hotfix\n' });
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'hotfix');
  git(picked, 'reset', '-q', '--hard', 'origin/main');
  git(picked, 'cherry-pick', 'main');
  land('picked');
  git(idle, 'rebase', '-q', 'origin/main'); // follows main, no work of its own
  git(skipped, 'cherry-pick', '--ff', 'origin/main~2');
  // The next task starts in a worktree whose last rebase landed: its picks belong to the old branch.
  const reused = lane('old-task', { push: false });
  git(join(base, 'other'), 'pull', '-q', '--ff-only', 'origin', 'main');
  pushMain(base, 'again');
  git(root, 'fetch', '-q', 'origin');
  git(reused, 'rebase', '-q', 'origin/main');
  land('old-task');
  git(reused, 'checkout', '-q', '-b', 'new-task', 'origin/main');
  git(reused, 'rebase', '-q', '--force-rebase', 'origin/main');
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  for (const gone of [rebased, picked]) assert.ok(!existsSync(gone), `${gone}\n${r.out}`);
  for (const kept of [idle, skipped, reused]) assert.ok(existsSync(join(kept, 'src/a.txt')), `${kept}\n${r.out}`);
});

test('B-210-T01: the sweep says why a worktree without installs stays', (t) => {
  const { root, lane } = repo(t);
  const bare = (dir) => ['node_modules', 'dist'].forEach((p) => rmSync(join(dir, p), { recursive: true }));
  bare(lane('open'));
  bare(lane('empty', { commit: false }));
  const loose = lane('loose', { commit: false });
  git(loose, 'checkout', '-q', '--detach');
  bare(loose);
  const { out } = sweep(root, '--idle', '0');
  assert.match(out, /\[open\].*its commits are not on main: kept/);
  assert.match(out, /\[empty\].*no commit of its own in its logs.*: kept/);
  assert.match(out, /loose {2}\[detached\].*detached, not a coding job's: kept/);
});

test('B-210-T01: a lane whose commit is only on its origin branch, dropped by a reset or a rebase, has not landed', (t) => {
  const { base, root, lane } = repo(t);
  const reset = lane('reset');
  const rebased = lane('dropped');
  pushMain(base, 'moved');
  git(root, 'fetch', '-q', 'origin');
  git(reset, 'reset', '-q', '--hard', 'origin/main');
  git(rebased, 'rebase', '-q', '--onto', 'origin/main', 'dropped');
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  for (const kept of [reset, rebased]) assert.ok(existsSync(join(kept, 'src/moved.txt')), `${kept}\n${r.out}`);
});

test('B-210-T01: a landed cherry-pick with a resolved conflict is removed', (t) => {
  const { root, lane } = repo(t);
  const picked = lane('conflict', { push: false, commit: false });
  write(root, { 'src/a.txt': 'fix\n' });
  git(root, 'commit', '-q', '-am', 'fix');
  write(picked, { 'src/a.txt': 'other\n' });
  git(picked, 'commit', '-q', '-am', 'other');
  git(picked, 'push', '-q', 'origin', 'conflict:main');
  git(root, 'fetch', '-q', 'origin');
  git(picked, 'checkout', '-q', '-b', 'next', 'origin/main');
  assert.throws(() => git(picked, 'cherry-pick', 'main'));
  write(picked, { 'src/a.txt': 'both\n' });
  git(picked, 'add', '-A');
  git(picked, '-c', 'core.editor=true', 'cherry-pick', '--continue');
  git(picked, 'push', '-q', 'origin', 'next:main');
  git(root, 'fetch', '-q', 'origin');
  const r = sweep(root, '--apply', '--idle', '0');
  assert.ok(!existsSync(picked), r.out);
});

test('B-210-T01: without the default branch of origin the sweep says so, for a job worktree too', (t) => {
  const { root, job } = jobs(t);
  job('early');
  git(root, 'update-ref', '-d', 'refs/remotes/origin/main');
  git(root, 'update-ref', 'refs/remotes/origin/other', 'coding/early');
  assert.match(sweep(root, '--idle', '0').out, /job-early.*no origin\/main to compare with/);
});

// B-235: lanes on one disk share an install through a link (`ln -s ../a/node_modules`).
function linked(t) {
  const { base, root, lane } = repo(t);
  write(root, { '.gitignore': 'node_modules\ndist\n' });
  git(root, 'commit', '-q', '-am', 'ignore links too');
  git(root, 'push', '-q', 'origin', 'main');
  git(root, 'fetch', '-q', 'origin');
  const link = (from, to) => {
    rmSync(join(from, 'node_modules'), { recursive: true, force: true });
    symlinkSync(join(to, 'node_modules'), join(from, 'node_modules'), 'junction');
  };
  return { base, root, lane, link };
}
const isLink = (dir) => lstatSync(join(dir, 'node_modules'), { throwIfNoEntry: false })?.isSymbolicLink() === true;

test('B-235-T01: an install that another worktree links to stays while the link exists, and the sweep goes on', (t) => {
  const { root, lane, link } = linked(t);
  const [a, b, c] = ['a', 'b', 'c'].map((name) => lane(name));
  link(b, a);
  for (const args of [
    ['--idle', '0'],
    ['--apply', '--idle', '0'],
  ]) {
    const r = sweep(root, ...args);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /\/a {2}.*b links to its node_modules: kept/);
  }
  assert.ok(existsSync(join(a, 'node_modules/pkg/index.js')), 'the shared install stays');
  assert.ok(isLink(b), 'a link holds no space, so it is not freed');
  assert.ok(!existsSync(join(b, 'dist')), 'its own build output is');
  assert.ok(!existsSync(join(c, 'node_modules')), 'the worktree after them is swept');
  rmSync(join(b, 'node_modules'));
  assert.equal(sweep(root, '--apply', '--idle', '0').code, 0);
  assert.ok(!existsSync(join(a, 'node_modules')), 'without the link it is freed');
});

test('B-235-T01: a landed worktree is not removed while another links to its install', (t) => {
  const { root, lane, link } = linked(t);
  const landed = lane('landed');
  const other = lane('other');
  link(other, landed);
  git(root, 'merge', '-q', '--no-ff', '-m', 'Merge landed', 'landed');
  git(root, 'push', '-q', 'origin', 'main');
  git(root, 'fetch', '-q', 'origin');
  assert.match(sweep(root, '--idle', '0').out, /\/landed {2}.*other links to its node_modules: kept/);
  sweep(root, '--apply', '--idle', '0');
  assert.ok(existsSync(join(landed, 'node_modules/pkg')));
  rmSync(join(other, 'node_modules'));
  sweep(root, '--apply', '--idle', '0');
  assert.ok(!existsSync(landed));
});

test('B-235-T01: a link whose target is gone, or that leads round, stops nothing', (t) => {
  const { base, root, lane, link } = linked(t);
  const gone = lane('b-gone');
  const round = lane('c-round');
  const last = lane('d-last');
  link(gone, join(base, 'nowhere'));
  link(round, round);
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(isLink(gone) && isLink(round), r.out);
  assert.ok(!existsSync(join(last, 'node_modules')), r.out);
});

test('B-235-T01: a worktree that cannot be judged is kept with the reason, and the sweep goes on', async (t) => {
  const { root, lane } = repo(t);
  const vanished = lane('a-vanished');
  const last = lane('b-last');
  const { sweep: run } = await import('../core/tools/worktree-sweep.mjs');
  // What a build or another session does during a scan of minutes; a fixed process list, no lsof.
  const probe = () => {
    rmSync(join(vanished, 'dist'), { recursive: true, force: true });
    return [{ pid: process.pid, path: '/' }];
  };
  // A second later: the install above can be newer than a clock read in the same millisecond.
  const rows = run(root, { apply: true, idle: 0, now: Date.now() + 1000, probe });
  const row = rows.find((w) => w.path === vanished);
  assert.equal(row.action, 'kept');
  assert.match(row.state, /cannot be judged: ENOENT/);
  assert.ok(!existsSync(join(last, 'node_modules')), JSON.stringify(rows));
});

const symlink = (from, target) => {
  mkdirSync(dirname(from), { recursive: true });
  symlinkSync(target, from, 'junction');
};
// Two spellings of one folder: this disk does not tell letter case apart.
const oneCase = (t, base) => existsSync(join(base, 'APP')) || t.skip('a disk that tells letter case apart');

test('B-235-T01: a link written in another letter case holds the install, and the landed worktree', (t) => {
  const { base, root, lane } = linked(t);
  if (!oneCase(t, base)) return;
  const [a, landed, b] = ['a', 'landed', 'b'].map((name) => lane(name));
  rmSync(join(b, 'node_modules'), { recursive: true });
  symlink(join(b, 'node_modules'), join(base, 'A', 'NODE_MODULES'));
  symlink(join(b, 'web/node_modules'), join(base, 'LANDED', 'node_modules'));
  git(root, 'merge', '-q', '--no-ff', '-m', 'Merge landed', 'landed');
  git(root, 'push', '-q', 'origin', 'main');
  git(root, 'fetch', '-q', 'origin');
  const r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(a, 'node_modules/pkg')), r.out);
  assert.ok(existsSync(join(landed, 'node_modules/pkg')), r.out);
});

test('B-235-T01: a process in a worktree that git knows in another letter case is seen', async (t) => {
  const { base, root } = repo(t);
  if (!oneCase(t, base)) return;
  git(root, 'worktree', 'add', '-q', '-b', 'typed', join(base.replace('worktree sweep', 'WORKTREE sweep'), 'typed'));
  const dir = join(base, 'typed');
  write(dir, { 'src/typed.txt': 'typed\n' });
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'typed');
  git(dir, 'push', '-q', 'origin', 'typed');
  install(dir);
  const child = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 60000)'], { cwd: dir, stdio: 'ignore' });
  t.after(() => child.kill());
  await new Promise((resolve) => child.once('spawn', resolve));
  const r = sweep(root, '--apply', '--idle', '0');
  assert.ok(existsSync(join(dir, 'node_modules')), r.out);
});

test('B-235-T01: a worktree that cannot be read may hold a link, so the others keep their installs', (t) => {
  if (process.platform === 'win32' || process.getuid() === 0) return t.skip('no folder that this user cannot read');
  const { root, lane } = linked(t);
  const a = lane('a');
  const shut = lane('b-shut');
  chmodSync(shut, 0o000);
  t.after(() => existsSync(shut) && chmodSync(shut, 0o755));
  const r = sweep(root, '--apply', '--idle', '0');
  chmodSync(shut, 0o755);
  assert.equal(r.code, 0, r.out);
  assert.ok(existsSync(join(a, 'node_modules/pkg')), r.out);
  assert.match(r.out, /\/a {2}.*b-shut.*cannot be read.*: kept/);
  rmSync(shut, { recursive: true });
  assert.equal(sweep(root, '--apply', '--idle', '0').code, 0);
  assert.ok(!existsSync(join(a, 'node_modules')), 'a worktree whose folder is gone holds nothing');
});

test('B-235-T01: a link made while the sweep looks at the processes again is seen', async (t) => {
  const { root, lane } = linked(t);
  const a = lane('a');
  const b = lane('b', { push: false });
  rmSync(join(b, 'node_modules'), { recursive: true });
  const { sweep: run } = await import('../core/tools/worktree-sweep.mjs');
  let calls = 0;
  const probe = () => {
    if (++calls === 2) symlink(join(b, 'node_modules'), join(a, 'node_modules'));
    return [{ pid: process.pid, path: '/' }];
  };
  const rows = run(root, { apply: true, idle: 0, now: Date.now() + 1000, probe });
  assert.ok(existsSync(join(a, 'node_modules/pkg')), JSON.stringify(rows));
  assert.equal(rows.find((w) => w.path === a).action, 'kept');
});

test('B-235-T01: links two folders down, of single packages and of .angular hold what they lead to', (t) => {
  const { root, lane } = linked(t);
  write(root, { '.gitignore': 'node_modules\ndist\n.angular\n' });
  git(root, 'commit', '-q', '-am', 'ignore .angular');
  git(root, 'push', '-q', 'origin', 'main');
  git(root, 'fetch', '-q', 'origin');
  const targets = ['a', 'b', 'c', 'd'].map((name) => lane(name));
  const [a, b, c, d] = targets;
  write(d, { '.angular/cache/x': 'x' });
  const user = lane('user', { push: false });
  symlink(join(user, 'packages/web/node_modules'), join(a, 'node_modules'));
  symlink(join(user, 'node_modules/one'), join(b, 'node_modules/pkg'));
  symlink(join(user, 'node_modules/@scope/two'), join(c, 'node_modules/pkg'));
  symlink(join(user, '.angular'), join(d, '.angular'));
  const free = lane('free');
  let r = sweep(root, '--apply', '--idle', '0');
  assert.equal(r.code, 0, r.out);
  for (const dir of targets) assert.ok(existsSync(join(dir, 'node_modules/pkg')), `${dir}\n${r.out}`);
  assert.ok(existsSync(join(d, '.angular/cache/x')), r.out);
  assert.ok(!existsSync(join(free, 'node_modules')), r.out);
  // What a linked .angular leads to is never deleted through the link.
  git(user, 'push', '-q', 'origin', 'user');
  r = sweep(root, '--apply', '--idle', '0');
  assert.ok(!existsSync(join(user, 'node_modules')), r.out);
  assert.ok(existsSync(join(d, '.angular/cache/x')), r.out);
});
