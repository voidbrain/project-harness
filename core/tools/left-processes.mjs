#!/usr/bin/env node
// F-173-T11: what a session leaves running. `node tools/left-processes.mjs [worktree]` names the processes whose folder is
// the worktree (default: the current one) or inside it, one "<pid> <command> (<folder>)" per line, to stop by PID, never
// by pattern. It exits 1 when there are any, so a script can wait for none. Needs lsof (macOS, Linux).
// `--session-end` is a Claude Code SessionEnd hook: it reads the hook's JSON on stdin and stops (SIGTERM) what that session
// started and left in any linked worktree. A process is the session's when its environment holds the session's id; one
// outside a worktree, such as a viewer the person still looks at, stays. After /clear or a resume the work goes on: nothing.
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Processes from `lsof -d cwd -FpRcn` output: one { pid, parent, cwd, command } per process. */
export function parseLsof(text) {
  const found = [];
  for (const line of text.split('\n')) {
    const value = line.slice(1);
    if (line.startsWith('p')) found.push({ pid: Number(value), parent: 0, cwd: '', command: '' });
    else if (line.startsWith('R') && found.length) found.at(-1).parent = Number(value);
    else if (line.startsWith('c') && found.length) found.at(-1).command = value;
    else if (line.startsWith('n') && found.length) found.at(-1).cwd = value;
  }
  return found;
}

/** The processes whose folder is the worktree or inside it; never `self` nor what started it: the shell, the agent and
 * its terminal are the session, not something it left. */
export function leftProcesses(worktree, processes, self = process.pid) {
  const base = worktree.replace(/\/+$/, '');
  const parents = new Map(processes.map((p) => [p.pid, p.parent]));
  const session = new Set();
  for (let pid = self; pid > 0 && !session.has(pid); pid = parents.get(pid) ?? 0) session.add(pid);
  return processes.filter((p) => !session.has(p.pid) && (p.cwd === base || p.cwd.startsWith(`${base}/`)));
}

/** The processes `id`'s session started and left in a linked worktree; never the session itself. */
export function ofSession(processes, { id, envOf, inWorktree, self = process.pid }) {
  if (!id) return [];
  const mine = new RegExp(`(?:^|\\s)CLAUDE_CODE_SESSION_ID=${id.replace(/[^\w-]/g, '')}(?:\\s|$)`);
  const parents = new Map(processes.map((p) => [p.pid, p.parent]));
  const session = new Set();
  for (let pid = self; pid > 0 && !session.has(pid); pid = parents.get(pid) ?? 0) session.add(pid);
  return processes.filter((p) => !session.has(p.pid) && inWorktree(p.cwd) && mine.test(envOf(p.pid)));
}

// a linked worktree has a file named .git, a primary checkout a folder
function linkedWorktree(folder) {
  for (let dir = folder; dir.startsWith('/'); dir = dirname(dir)) {
    const git = statSync(join(dir, '.git'), { throwIfNoEntry: false });
    if (git) return git.isFile();
    if (dir === '/') return false;
  }
  return false;
}
const environment = (pid) => {
  try {
    return process.platform === 'linux'
      ? readFileSync(`/proc/${pid}/environ`, 'utf8').replaceAll('\0', ' ')
      : execFileSync('ps', ['-Eww', '-o', 'command=', '-p', String(pid)], { encoding: 'utf8', stdio: 'pipe' });
  } catch {
    return ''; // gone, or another user's
  }
};
function lsof() {
  try {
    return execFileSync('lsof', ['-d', 'cwd', '-FpRcn'], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch (e) {
    if (e.stdout) return e.stdout; // it exits 1 when it could not read every process
    throw e;
  }
}

const isMain = () => {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};
if (isMain() && process.argv.includes('--session-end')) {
  const { session_id: id = '', reason = '' } = JSON.parse(readFileSync(0, 'utf8') || '{}');
  if (!['clear', 'resume'].includes(reason))
    for (const p of ofSession(parseLsof(lsof()), { id, envOf: environment, inWorktree: linkedWorktree })) {
      process.kill(p.pid, 'SIGTERM');
      console.log(`stopped ${p.pid} ${p.command} (${p.cwd})`);
    }
} else if (isMain()) {
  const tree = realpathSync(resolve(process.argv[2] ?? process.cwd()));
  const left = leftProcesses(tree, parseLsof(lsof()));
  for (const p of left) console.log(`${p.pid} ${p.command} (${p.cwd})`);
  console.log(left.length ? `${left.length} process(es) left in ${tree}: stop each by PID.` : 'No process left.');
  process.exitCode = left.length ? 1 : 0;
}
