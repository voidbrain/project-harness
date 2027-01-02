// F-173-T28: where work copies of coding jobs and night runs stand: `jobFolder` in .harness.json, `<project>` the
// repository's folder name, a relative path from the repository, `~/` the home folder; default ../jobs/<project>.
// tools/new.mjs (night) and tools/worktree-sweep.mjs both read it here. And how git is asked in such a copy (B-242).
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';

/** The project's settings; {} without a .harness.json. One that cannot be read is an error, never the defaults. */
export function readStamp(root) {
  const file = join(root, '.harness.json');
  try {
    return JSON.parse(readFileSync(file, 'utf8')) ?? {};
  } catch (e) {
    if (e.code === 'ENOENT') return {};
    throw Error(`${file} cannot be read: ${e.message}`, { cause: e });
  }
}

export function jobFolder(repo) {
  const root = resolve(repo);
  const setting = readStamp(root).jobFolder ?? '../jobs/<project>';
  if (typeof setting !== 'string' || !setting.trim())
    throw Error(`jobFolder in .harness.json is a folder path; found ${JSON.stringify(setting)}`);
  const path = setting.replaceAll('<project>', basename(root));
  return path.startsWith('~/') ? join(homedir(), path.slice(2)) : resolve(root, path);
}

/** Where a job's copy may stand: the folder of the setting, and <repo>.worktrees, where they stood before 18.5.0. */
export const jobFolders = (repo) => {
  const root = resolve(repo);
  return [jobFolder(root), join(dirname(root), `${basename(root)}.worktrees`)];
};

const folders = new Map(); // worktree -> the repository's own folder for it
const OFF = ['core.fsmonitor=false', 'core.hooksPath=/dev/null', 'log.showSignature=false'].flatMap((s) => ['-c', s]);

/** B-242: reads which folder the repository keeps for each of its worktrees, for `gitIn`. */
export function knowWorktrees(cwd) {
  const r = spawnSync('git', ['-C', cwd, 'rev-parse', '--path-format=absolute', '--git-common-dir'], {
    encoding: 'utf8',
  });
  const all = join(r.stdout.trim(), 'worktrees');
  let ids = [];
  try {
    ids = readdirSync(all);
  } catch {
    /* no worktree but the primary one */
  }
  for (const id of ids)
    try {
      const path = dirname(resolve(all, id, readFileSync(join(all, id, 'gitdir'), 'utf8').trim()));
      folders.set(realpathSync.native(path), join(all, id));
    } catch {
      /* its folder is gone */
    }
}

/** B-242: how git is asked in a folder: in a worktree through the repository's own folder for it, never through the
 * `.git` that lies in the worktree, which whoever worked there can have replaced; no hook or monitor runs. */
export function gitIn(dir, args) {
  const path = onDisk(dir);
  const own = folders.get(path);
  return {
    args: [...OFF, '-C', dir, ...args],
    env: own ? { ...process.env, GIT_DIR: own, GIT_WORK_TREE: path } : process.env,
  };
}
/** Whether `gitIn` knows the repository's own folder for this worktree. */
export const knownWorktree = (dir) => folders.has(onDisk(dir));
/** As the disk spells it: a path can be given in another letter case, or through a link. */
function onDisk(dir) {
  try {
    return realpathSync.native(dir);
  } catch {
    return dir;
  }
}
