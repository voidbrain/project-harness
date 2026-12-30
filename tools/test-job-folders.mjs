// F-173-T07: without worktreeSweep.jobsDatabase a finished job that never committed keeps its folder. A project with job
// folders and no database hears it; one with the database, or with no job folder, does not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const tool = fileURLToPath(new URL('../core/tools/worktree-sweep.mjs', import.meta.url));

test('the sweep says that job folders have no database, and only then', (t) => {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'job folders ')));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const root = join(base, 'app');
  const home = join(base, 'home');
  for (const dir of [root, join(home, '.nerv'), join(base, 'app.worktrees')]) mkdirSync(dir, { recursive: true });
  const git = (...args) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: root, stdio: 'pipe' });
  git('init', '-q', '-b', 'main');
  git('commit', '-q', '--allow-empty', '-m', 'start');
  const out = () => {
    const r = spawnSync(process.execPath, [tool], { cwd: root, env: { ...process.env, HOME: home }, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout;
  };
  git('worktree', 'add', '-q', '-b', 'lane', join(base, 'app.worktrees', 'lane'));
  assert.doesNotMatch(out(), /jobsDatabase/, 'a worktree of a person');
  git('worktree', 'add', '-q', '-b', 'coding/zero', join(base, 'app.worktrees', 'job-zero'));
  assert.match(out(), /worktreeSweep\.jobsDatabase/);
  const database = (path) => {
    const d = new DatabaseSync(path);
    d.exec('CREATE TABLE queue_jobs(job_id TEXT PRIMARY KEY, state TEXT NOT NULL);');
    d.close();
  };
  database(join(base, 'jobs.sqlite'));
  writeFileSync(join(root, '.harness.json'), JSON.stringify({ worktreeSweep: { jobsDatabase: '../jobs.sqlite' } }));
  assert.doesNotMatch(out(), /jobsDatabase/, 'the setting');
  rmSync(join(root, '.harness.json'));
  database(join(home, '.nerv/nerv.sqlite'));
  assert.doesNotMatch(out(), /jobsDatabase/, 'the usual place');
});
