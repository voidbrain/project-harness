// F-108-T02: install dependencies in a worktree with `npm ci`, never through a linked node_modules. A link shares
// another checkout's install: a different lockfile on this branch then runs against the wrong packages, and `npm ci`
// here would delete the other checkout's modules. It works from the project root (the folder above tools/), wherever
// it is started.
import { existsSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
let linked = false;
try {
  linked = lstatSync(join(root, 'node_modules')).isSymbolicLink();
} catch {
  // no node_modules yet
}
if (linked) {
  console.error(
    'node_modules is a link to another checkout: each worktree installs its own. Remove the link only (`rm node_modules`; on Windows `rmdir node_modules`), then run `npm run deps:install` again.',
  );
  process.exitCode = 1;
} else if (!existsSync(join(root, 'package-lock.json'))) {
  console.error('No package-lock.json in the project root: `npm ci` needs one. Commit the lockfile, then run again.');
  process.exitCode = 1;
} else {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const r = spawnSync(npm, ['ci', '--no-audit', '--no-fund'], {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  process.exitCode = r.status ?? 1;
}
