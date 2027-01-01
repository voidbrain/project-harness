// F-173-T28: work copies stand in one folder, `jobFolder` in .harness.json (default ../jobs/<project>); the night script
// and the sweep read only that setting.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { night } from '../core/tools/new.mjs';

// Windows may refuse a link to a folder without a right (EPERM): the test then fails and says so, never passes in silence.
const linkFolder = (target, path) => {
  try {
    symlinkSync(target, path, 'dir');
  } catch (e) {
    if (e.code === 'EPERM') assert.fail(`this system refuses a link to a folder without a right: ${e.message}`);
    throw e;
  }
};
// B-239: on Windows the sweep has neither lsof nor /proc to ask who uses a copy, so it keeps every copy and says so. That
// is what these tests ask of it there: nothing is removed, and no copy is passed over in silence.
const WINDOWS = process.platform === 'win32';
const keptUnasked = (stdout, copies) => {
  for (const wt of copies) assert.ok(existsSync(wt), stdout);
  assert.equal(stdout.match(/processes cannot be checked/g)?.length, copies.length, stdout);
};
// the home folder, as macOS and Linux name it and as Windows does
const homeIn = (home) => ({ ...process.env, HOME: home, USERPROFILE: home });
const sweep = fileURLToPath(new URL('../core/tools/worktree-sweep.mjs', import.meta.url));
const nightArgs = (repo) => [
  '--name',
  'night-01',
  '--deadline',
  '06:00',
  '--repo',
  repo,
  '--cleanup',
  'true',
  '--stage',
  'one',
  '--minutes',
  '5',
  '--run',
  'true',
];

function project(t) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'job setting ')));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const root = join(base, 'app');
  const home = join(base, 'home');
  for (const dir of [root, join(home, '.nerv')]) mkdirSync(dir, { recursive: true });
  const git = (...args) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: root, stdio: 'pipe' });
  git('init', '-q', '-b', 'main');
  git('commit', '-q', '--allow-empty', '-m', 'start');
  return { base, root, home, git };
}

test('the night script puts its work copy in the job folder: the default, then the setting', (t) => {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'job setting ')));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const root = join(base, 'app');
  mkdirSync(root);
  assert.ok(night(nightArgs(root)).includes(`WORK="${join(base, 'jobs', 'app')}/night-night-01-`));
  writeFileSync(join(root, '.harness.json'), JSON.stringify({ jobFolder: '../elsewhere/<project>' }));
  const text = night(nightArgs(root));
  assert.ok(text.includes(`WORK="${join(base, 'elsewhere', 'app')}/night-night-01-`));
  assert.ok(!text.includes('.worktrees'));
});

test('the log of a night run stands in the job folder unless --log names one', (t) => {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'job setting ')));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const root = join(base, 'app');
  mkdirSync(root);
  const text = night(nightArgs(root));
  assert.ok(text.includes(`LOG="${join(base, 'jobs', 'app')}/night-night-01.log"`));
  assert.ok(text.indexOf('mkdir -p "$(dirname "$LOG")"') < text.indexOf('log "night night-01: queued"'));
  assert.ok(night([...nightArgs(root), '--log', 'my.log']).includes(`LOG='my.log'`));
});

test('the sweep knows a job only in the job folder', (t) => {
  const { base, root, home, git } = project(t);
  const out = () => {
    const r = spawnSync(process.execPath, [sweep], {
      cwd: root,
      env: homeIn(home),
      encoding: 'utf8',
    });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout;
  };
  mkdirSync(join(base, 'jobs', 'app'), { recursive: true });
  mkdirSync(join(base, 'other'), { recursive: true });
  git('worktree', 'add', '-q', '-b', 'coding/old', join(base, 'app.worktrees-old-job-zero'));
  assert.doesNotMatch(out(), /jobsDatabase/, 'a folder outside the job folder');
  git('worktree', 'add', '-q', '-b', 'coding/zero', join(base, 'jobs', 'app', 'job-zero'));
  assert.match(out(), /worktreeSweep\.jobsDatabase/, 'the default job folder');
  writeFileSync(join(root, '.harness.json'), JSON.stringify({ jobFolder: '../other' }));
  assert.doesNotMatch(out(), /jobsDatabase/, 'the setting moves the job folder');
  git('worktree', 'add', '-q', '-b', 'coding/one', join(base, 'other', 'job-one'));
  assert.match(out(), /worktreeSweep\.jobsDatabase/, 'a job in the set folder');
});

test('the setting may start at the home folder; one that is no path, and settings that cannot be read, stop both tools', (t) => {
  const { root, home, git } = project(t);
  const swept = () => spawnSync(process.execPath, [sweep], { cwd: root, env: homeIn(home), encoding: 'utf8' });
  const set = (text) => writeFileSync(join(root, '.harness.json'), text);
  set(JSON.stringify({ jobFolder: '~/work/<project>' }));
  assert.ok(night(nightArgs(root)).includes(`WORK="${join(homedir(), 'work', 'app')}/night-night-01-`));
  mkdirSync(join(home, 'work/app'), { recursive: true });
  git('worktree', 'add', '-q', '-b', 'coding/home', join(home, 'work/app/job-home'));
  assert.match(swept().stdout, /worktreeSweep\.jobsDatabase/);
  for (const [text, says] of [
    ['{ "jobFolder": 5 }', /jobFolder in \.harness\.json is a folder path; found 5/],
    ['{ "jobFolder": " " }', /jobFolder in \.harness\.json is a folder path/],
    ['{ not json', /\.harness\.json cannot be read/],
  ]) {
    set(text);
    assert.throws(() => night(nightArgs(root)), says);
    const r = swept();
    assert.notEqual(r.status, 0, text);
    assert.match(`${r.stdout}${r.stderr}`, says);
  }
});

test('a job in the old folder <repo>.worktrees is guarded and swept as one in the new folder', (t) => {
  const { base, root, home, git } = project(t);
  git('clone', '-q', '--bare', root, join(base, 'origin.git'));
  git('remote', 'add', 'origin', join(base, 'origin.git'));
  git('fetch', '-q', 'origin');
  const at = {};
  for (const [id, folder, state] of [
    ['running', 'app.worktrees', 'running'],
    ['zero', 'app.worktrees', null],
    ['done', 'app.worktrees', 'ended'],
    ['running2', 'jobs/app', 'running'],
  ]) {
    const wt = join(base, folder, `job-${id}`);
    git('worktree', 'add', '-q', '-b', `coding/${id}`, wt, 'origin/main');
    at[id] = { wt, state };
    if (id === 'zero') {
      git('-C', wt, 'checkout', '-q', '--detach');
      continue;
    }
    // a job commits well before its work reaches main
    const when = { GIT_COMMITTER_DATE: `${Math.floor(Date.now() / 1000) - 60} +0000` };
    const who = ['-c', 'user.name=t', '-c', 'user.email=t@example.com'];
    execFileSync('git', [...who, 'commit', '-q', '--allow-empty', '-m', id], {
      cwd: wt,
      env: { ...process.env, ...when },
    });
    git('-C', wt, 'push', '-q', 'origin', 'HEAD:main'); // each starts from the one before
    git('fetch', '-q', 'origin');
    git('-C', wt, 'checkout', '-q', '--detach');
  }
  const d = new DatabaseSync(join(base, 'jobs.sqlite'));
  d.exec(`CREATE TABLE queue_jobs(job_id TEXT PRIMARY KEY, state TEXT NOT NULL);
    CREATE TABLE eva_jobs(id TEXT PRIMARY KEY, state TEXT NOT NULL, started TEXT NOT NULL);`);
  for (const [id, { state }] of Object.entries(at))
    if (state) d.prepare('INSERT INTO queue_jobs VALUES (?, ?)').run(id, state);
  d.exec("INSERT INTO eva_jobs VALUES ('coding-done', 'completed', '1')");
  d.close();
  writeFileSync(join(root, '.harness.json'), JSON.stringify({ worktreeSweep: { jobsDatabase: '../jobs.sqlite' } }));
  const env = homeIn(home);
  const r = spawnSync(process.execPath, [sweep, '--apply', '--idle', '0'], { cwd: root, env, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  if (WINDOWS)
    return keptUnasked(
      r.stdout,
      Object.values(at).map(({ wt }) => wt),
    );
  assert.ok(!existsSync(at.done.wt), r.stdout);
  for (const id of ['running', 'running2', 'zero']) assert.ok(existsSync(at[id].wt), `${id}: ${r.stdout}`);
  assert.match(r.stdout, /job-running .*the job database shows the job active/);
});

/** A copy of a job on its branch, its commit on main: by its commits alone it is merged. */
function landed({ base, root, git }, folder, id) {
  if (!existsSync(join(base, 'origin.git'))) {
    git('clone', '-q', '--bare', root, join(base, 'origin.git'));
    git('remote', 'add', 'origin', join(base, 'origin.git'));
    git('fetch', '-q', 'origin');
  }
  const wt = join(base, folder, `job-${id}`);
  git('worktree', 'add', '-q', '-b', `coding/${id}`, wt, 'origin/main');
  git('-C', wt, '-c', 'core.hooksPath=/dev/null', 'commit', '-q', '--allow-empty', '-m', id);
  git('-C', wt, 'push', '-q', 'origin', 'HEAD:main');
  git('fetch', '-q', 'origin');
  return wt;
}
function database(base, states) {
  const d = new DatabaseSync(join(base, 'jobs.sqlite'));
  d.exec(`CREATE TABLE queue_jobs(job_id TEXT PRIMARY KEY, state TEXT NOT NULL);
    CREATE TABLE eva_jobs(id TEXT PRIMARY KEY, state TEXT NOT NULL, started TEXT NOT NULL);`);
  for (const [id, state] of Object.entries(states)) d.prepare('INSERT INTO queue_jobs VALUES (?, ?)').run(id, state);
  d.close();
}
const apply = ({ root, home }, cwd = root) =>
  spawnSync(process.execPath, [sweep, '--apply', '--idle', '0'], {
    cwd,
    env: homeIn(home),
    encoding: 'utf8',
  });
const jobsDatabase = '../jobs.sqlite';

test('a running job stays wherever its copy stands: a job folder through a link, one of an earlier setting, any other', (t) => {
  const p = project(t);
  mkdirSync(join(p.base, 'disk'));
  linkFolder(join(p.base, 'disk'), join(p.base, 'link'));
  const at = {
    linked: landed(p, 'link', 'linked'),
    earlier: landed(p, 'jobs/app', 'earlier'),
    other: landed(p, 'other', 'other'),
    ended: landed(p, 'jobs/app', 'ended'),
  };
  database(p.base, { linked: 'running', earlier: 'running', other: 'interrupted', ended: 'ended' });
  writeFileSync(
    join(p.root, '.harness.json'),
    JSON.stringify({ jobFolder: '../link', worktreeSweep: { jobsDatabase } }),
  );
  const r = apply(p);
  assert.equal(r.status, 0, r.stderr);
  if (WINDOWS) return keptUnasked(r.stdout, Object.values(at));
  for (const id of ['linked', 'earlier', 'other']) assert.ok(existsSync(at[id]), `${id}: ${r.stdout}`);
  assert.equal(r.stdout.match(/the job database shows the job active/g)?.length, 3, r.stdout);
  assert.ok(!existsSync(at.ended), r.stdout);
});

test('a job folder through a link is known as the job folder', (t) => {
  const p = project(t);
  mkdirSync(join(p.base, 'disk'));
  linkFolder(join(p.base, 'disk'), join(p.base, 'link'));
  p.git('worktree', 'add', '-q', '-b', 'coding/zero', join(p.base, 'link', 'job-zero'));
  writeFileSync(join(p.root, '.harness.json'), JSON.stringify({ jobFolder: '../link' }));
  assert.match(apply(p).stdout, /worktreeSweep\.jobsDatabase/);
});

test('a database that cannot answer keeps every copy of a job, wherever it stands', (t) => {
  const p = project(t);
  const copies = [landed(p, 'jobs/app', 'one'), landed(p, 'other', 'two')];
  writeFileSync(join(p.root, '.harness.json'), JSON.stringify({ worktreeSweep: { jobsDatabase } }));
  for (const text of [null, 'no database']) {
    if (text) writeFileSync(join(p.base, 'jobs.sqlite'), text);
    const r = apply(p);
    assert.equal(r.status, 0, r.stderr);
    if (WINDOWS) {
      keptUnasked(r.stdout, copies);
      continue;
    }
    for (const wt of copies) assert.ok(existsSync(wt), r.stdout);
    assert.equal(r.stdout.match(/the job database .* cannot be read/g)?.length, 2, r.stdout);
  }
});

test('settings that cannot be read in the primary checkout alone are said in a plain sentence', (t) => {
  const p = project(t);
  const wt = landed(p, 'other', 'here');
  writeFileSync(join(p.root, '.harness.json'), '{ not json');
  const r = apply(p, wt);
  assert.equal(r.status, 2, r.stdout);
  assert.match(r.stderr, /^worktree-sweep: .*app[\\/]\.harness\.json cannot be read: [^\n]*\n$/);
  assert.ok(existsSync(wt));
});
