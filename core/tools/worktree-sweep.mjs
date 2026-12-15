#!/usr/bin/env node
// F-147-T02: parallel lanes each hold an install (one node_modules per worktree) and build output; left behind they
// filled a 926 GB disk on 2026-12-15. `node tools/worktree-sweep.mjs [--apply] [--idle N]` lists the repository's
// worktrees with the size of their installs and build output (node_modules, dist, .angular/cache at the top level and
// one folder down, only when git ignores them). With --apply it frees them in a worktree that is clean, whose commit
// is on the remote, that nothing touched for N minutes (default 30; the last HEAD move or install) and that no
// process runs inside; a worktree whose branch is merged into the default branch is removed instead. A dry run
// (the default) only says what it would do. It never touches the primary checkout, a locked worktree, a dirty or
// unpushed one, or one with a process inside (lsof, else /proc; when neither answers, none is touched).
// F-147-T03: `--check-disk` (and diskCheck, which deps:install runs first) refuses heavy work below disk.minFreeGB of
// free space (.harness.json, default 10; 0 turns it off): exit 1 below it, 2 on an invalid setting.
import {
  existsSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  realpathSync,
  rmSync,
  statfsSync,
  statSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const INSTALLS = ['node_modules', 'dist', join('.angular', 'cache')];
const git = (cwd, ...args) => {
  const r = spawnSync('git', ['-C', cwd, ...args], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
};
const real = (p) => {
  try {
    return realpathSync(p);
  } catch {
    return p;
  }
};

/** The repository's worktrees, the primary checkout first, from `git worktree list --porcelain`. */
export function worktrees(cwd) {
  const out = git(cwd, 'worktree', 'list', '--porcelain');
  if (out === null) throw Error('not a git repository');
  return out
    .split('\n\n')
    .filter(Boolean)
    .map((block, i) => {
      const w = { primary: i === 0 };
      for (const line of block.split('\n')) {
        const [key, ...rest] = line.split(' ');
        const value = rest.join(' ');
        if (key === 'worktree') w.path = real(value);
        else if (key === 'HEAD') w.head = value;
        else if (key === 'branch') w.branch = value.replace(/^refs\/heads\//, '');
        else if (['bare', 'locked', 'prunable', 'detached'].includes(key)) w[key] = true;
      }
      return w;
    });
}

/** The installs and build output a worktree holds that git ignores (a tracked dist is source, never an install). */
export function installs(dir) {
  const bases = [''];
  for (const d of readdirSync(dir, { withFileTypes: true }))
    if (d.isDirectory() && !d.name.startsWith('.') && !INSTALLS.includes(d.name)) bases.push(d.name);
  const found = bases.flatMap((b) => INSTALLS.map((i) => join(b, i))).filter((p) => existsSync(join(dir, p)));
  if (!found.length) return [];
  const r = spawnSync('git', ['-C', dir, 'check-ignore', ...found], { encoding: 'utf8' });
  const ignored = new Set(r.stdout.split('\n').filter(Boolean));
  return found.filter((p) => ignored.has(p));
}

/** Kilobytes under each path (du -sk); null when du does not answer. */
function kilobytes(dir, paths) {
  if (!paths.length) return 0;
  const r = spawnSync('du', ['-sk', ...paths], { cwd: dir, encoding: 'utf8' });
  if (r.status !== 0 && !r.stdout) return null;
  return r.stdout
    .split('\n')
    .filter(Boolean)
    .reduce((sum, line) => sum + Number(line.split(/\s/)[0]), 0);
}
export const human = (kb) =>
  kb === null
    ? '? KB'
    : kb >= 1048576
      ? `${(kb / 1048576).toFixed(1)} GB`
      : kb >= 1024
        ? `${(kb / 1024).toFixed(1)} MB`
        : `${kb} KB`;

/** Each worktree with its installs and their size in KB, without judging them (check:freshness reads this). */
export function list(cwd) {
  return worktrees(cwd)
    .filter((w) => !w.bare && !w.prunable && existsSync(w.path))
    .map((w) => {
      const paths = installs(w.path);
      return { ...w, installs: paths, kb: kilobytes(w.path, paths) };
    });
}

/** The working folder of every process: lsof, else /proc; null when neither answers. */
function processFolders() {
  const r = spawnSync('lsof', ['-w', '-d', 'cwd', '-Fpn'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.stdout) {
    const out = [];
    let pid;
    for (const line of r.stdout.split('\n'))
      if (line[0] === 'p') pid = Number(line.slice(1));
      else if (line[0] === 'n') out.push({ pid, cwd: line.slice(1) });
    return out;
  }
  if (!existsSync('/proc')) return null;
  const out = [];
  for (const pid of readdirSync('/proc').filter((p) => /^\d+$/.test(p)))
    try {
      out.push({ pid: Number(pid), cwd: readlinkSync(`/proc/${pid}/cwd`) });
    } catch {
      /* gone, or not ours to read */
    }
  return out;
}

function defaultBranch(root) {
  try {
    const b = JSON.parse(readFileSync(join(root, '.harness.json'), 'utf8')).defaultBranch;
    if (b) return b;
  } catch {
    /* no stamp */
  }
  return git(root, 'symbolic-ref', '--short', 'refs/remotes/origin/HEAD')?.replace(/^origin\//, '') ?? 'main';
}

// Seconds since the epoch of the last HEAD move in this worktree or the last change to its installs.
function lastTouched(w) {
  const times = [Number(git(w.path, 'log', '-g', '-1', '--format=%ct', 'HEAD')) * 1000 || 0];
  for (const p of w.installs) times.push(statSync(join(w.path, p)).mtimeMs);
  return Math.max(...times);
}

/** Judge each worktree and, with apply, act: { path, branch, installs, kb, state, action }. */
export function sweep(cwd, { apply = false, idle = 30, now = Date.now() } = {}) {
  const all = list(cwd);
  const root = all.find((w) => w.primary)?.path ?? real(cwd);
  const main = defaultBranch(root);
  const tip = git(root, 'rev-parse', '--verify', '--quiet', `origin/${main}`);
  const folders = processFolders();
  return all.map((w) => {
    const keep = (state) => ({ ...w, state, action: 'kept' });
    if (w.primary) return keep('primary checkout');
    if (w.locked) return keep('locked');
    if (folders === null) return keep('processes cannot be checked (no lsof or /proc)');
    const inside = folders.find((f) => f.cwd === w.path || f.cwd.startsWith(w.path + sep));
    if (inside) return keep(`process ${inside.pid} runs inside`);
    if (git(w.path, 'status', '--porcelain') !== '') return keep('uncommitted changes');
    if (!git(w.path, 'branch', '-r', '--contains', 'HEAD')) return keep('commits not pushed');
    const minutes = Math.floor((now - lastTouched(w)) / 60000);
    if (minutes < idle) return keep(`active ${minutes} min ago`);
    const merged =
      tip &&
      w.branch !== main &&
      w.head !== tip &&
      spawnSync('git', ['-C', root, 'merge-base', '--is-ancestor', w.head, tip]).status === 0;
    if (merged) {
      if (!apply) return { ...w, state: 'merged', action: 'would remove' };
      const r = spawnSync('git', ['-C', root, 'worktree', 'remove', w.path], { encoding: 'utf8' });
      return { ...w, state: 'merged', action: r.status === 0 ? 'removed' : `not removed: ${r.stderr.trim()}` };
    }
    if (!w.installs.length) return keep('no installs');
    if (!apply) return { ...w, state: `idle ${minutes} min`, action: 'would free' };
    for (const p of w.installs) rmSync(join(w.path, p), { recursive: true, force: true });
    return { ...w, state: `idle ${minutes} min`, action: 'freed' };
  });
}

/** Free space against disk.minFreeGB: { ok, freeGB, minGB, message }; throws on an invalid setting. */
export function diskCheck(root) {
  let stamp = {};
  try {
    stamp = JSON.parse(readFileSync(join(root, '.harness.json'), 'utf8'));
  } catch {
    /* no stamp: the default */
  }
  const minGB = stamp.disk?.minFreeGB === undefined ? 10 : stamp.disk.minFreeGB;
  if (typeof minGB !== 'number' || !(minGB >= 0))
    throw Error(
      `disk.minFreeGB in .harness.json is a number of GB, 0 or more (0 turns the guard off); found ${JSON.stringify(minGB)}`,
    );
  const { bavail, bsize } = statfsSync(root);
  const freeGB = (bavail * bsize) / 1024 ** 3;
  const ok = minGB === 0 || freeGB >= minGB;
  return {
    ok,
    freeGB,
    minGB,
    message: ok
      ? `${freeGB.toFixed(1)} GB free (disk.minFreeGB ${minGB}).`
      : `${freeGB.toFixed(1)} GB free, below disk.minFreeGB ${minGB} GB: free idle installs first with npm run worktree:sweep (node tools/worktree-sweep.mjs; a dry run, then --apply), then start again.`,
  };
}

if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === '--check-disk') {
    try {
      const d = diskCheck(git(process.cwd(), 'rev-parse', '--show-toplevel') ?? process.cwd());
      (d.ok ? console.log : console.error)(d.message);
      process.exit(d.ok ? 0 : 1);
    } catch (e) {
      console.error(e.message);
      process.exit(2);
    }
  }
  let apply = false,
    idle = 30;
  try {
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '--apply') apply = true;
      else if (args[i] === '--idle') {
        const v = args[++i];
        idle = Number(v);
        if (!/^\d+$/.test(v ?? '')) throw Error('--idle takes whole minutes (0 or more)');
      } else throw Error(`unknown option ${args[i]}: use [--apply] [--idle N] or --check-disk`);
    }
  } catch (e) {
    console.error(`worktree-sweep: ${e.message}`);
    process.exit(2);
  }
  const rows = sweep(process.cwd(), { apply, idle });
  let total = 0;
  for (const w of rows) {
    total += w.kb ?? 0;
    console.log(
      `${w.path}  [${w.branch ?? 'detached'}]  ${human(w.kb)}${w.installs.length ? ` (${w.installs.join(', ')})` : ''}  ${w.state}: ${w.action}`,
    );
  }
  console.log(`${rows.length} worktree(s), ${human(total)} of installs and build output.`);
  if (!apply && rows.some((w) => w.action.startsWith('would')))
    console.log('Dry run: nothing changed. Run again with --apply to act.');
}
