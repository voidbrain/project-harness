// F-108-T02: install dependencies in a worktree with `npm ci`, never through a linked node_modules. A link shares
// another checkout's install: a different lockfile on this branch then runs against the wrong packages, and `npm ci`
// here would delete the other checkout's modules.
import { lstatSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

let linked = false;
try {
  linked = lstatSync('node_modules').isSymbolicLink();
} catch {
  // no node_modules yet
}
if (linked) {
  console.error(
    'node_modules is a link to another checkout: each worktree installs its own. Run `rm node_modules` (removes only the link) and then `npm run deps:install` again.',
  );
  process.exitCode = 1;
} else {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const r = spawnSync(npm, ['ci', '--no-audit', '--no-fund'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  process.exitCode = r.status ?? 1;
}
