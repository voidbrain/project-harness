// Throwaway repositories for the guard's tests: a project with a bare remote standing in for GitHub.
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const core = fileURLToPath(new URL('../core/tools/', import.meta.url));
export const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
};
env.TMPDIR = '/nowhere'; // these repositories stand for real ones: the guard leaves trials in the temp folder alone
for (const k of ['CI', 'HARNESS_HOME', 'GITHUB_ACTIONS', 'HARNESS_GUARD_ALLOW']) delete env[k];

const MAX = 64 * 1024 * 1024;
export const git = (cwd, ...args) =>
  execFileSync('git', args, { cwd, env, encoding: 'utf8', maxBuffer: MAX, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
export const tryGit = (cwd, args, extra = {}) => {
  const r = spawnSync('git', args, { cwd, env: { ...env, ...extra }, encoding: 'utf8', maxBuffer: MAX });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
export const write = (dir, files) => {
  for (const [p, c] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), c);
  }
};
export const commit = (dir, message) => {
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', message);
};
export const guard = (dir, args, input = '', extra = {}) => {
  const r = spawnSync(process.execPath, [join(dir, 'tools', 'guard.mjs'), ...args], {
    cwd: dir,
    env: { ...env, ...extra },
    input,
    encoding: 'utf8',
  });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
export const archive = (...records) =>
  `# Closed backlog — 2026\n\n## Closed 2026-11-01\n\n${records.map((r) => `### ${r}\n\n**${r} title**\n\nClosed 2026-11-01.\n\n---\n`).join('\n')}`;

// a project on main with one archived record, published to a bare remote, the guard installed
export function project(t) {
  const dir = mkdtempSync(join(tmpdir(), 'harness guard '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const work = join(dir, 'work'),
    remote = join(dir, 'remote.git');
  mkdirSync(join(work, 'tools'), { recursive: true });
  git(work, 'init', '-q', '-b', 'main');
  for (const f of ['guard.mjs', 'shell-words.mjs', 'heavy.mjs', 'out-of-sight.mjs', 'own-notes.mjs', 'inside-only.mjs'])
    cpSync(join(core, f), join(work, 'tools', f));
  write(work, { 'docs/archive/backlog-2026.md': archive('F-001'), 'docs/BACKLOG.md': '# Backlog\n' });
  commit(work, 'start');
  git(dir, 'clone', '-q', '--bare', work, remote);
  git(work, 'remote', 'add', 'origin', remote);
  git(work, 'fetch', '-q', 'origin');
  git(work, 'remote', 'set-head', 'origin', '-a');
  return work;
}

// B-218: a reviewer's `npm ci` ran in the primary checkout, because a failed clone or cd left the shell there.
export const shared = (t) => {
  const dir = project(t);
  const lane = join(dirname(dir), 'lane');
  git(dir, 'worktree', 'add', '-q', '-b', 'lane', lane);
  mkdirSync(join(dir, 'web'));
  const call = (command, cwd = dir, extra = {}) =>
    guard(dir, ['claude'], JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd }), extra);
  return { dir, lane, call };
};
