// F-173-T28: work copies stand in one folder, `jobFolder` in .harness.json (default ../jobs/<project>); the night script
// and the sweep read only that setting.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { night } from '../core/tools/new.mjs';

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

test('the sweep knows a job only in the job folder', (t) => {
  const { base, root, home, git } = project(t);
  const out = () => {
    const r = spawnSync(process.execPath, [sweep], {
      cwd: root,
      env: { ...process.env, HOME: home },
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
  const swept = () =>
    spawnSync(process.execPath, [sweep], { cwd: root, env: { ...process.env, HOME: home }, encoding: 'utf8' });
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
