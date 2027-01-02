// B-242-T01: the sweep looks at worktrees that it did not make: a repository inside one, with settings of its own, is not
// asked anything, and that worktree is kept.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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
const git = (cwd, ...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8', stdio: 'pipe' }).trim();

for (const [how, setting] of [
  ['a monitor', (script) => [['core.fsmonitor', script]]],
  ['a filter', (script) => [['filter.own.clean', script]]],
])
  for (const committed of [true, false])
    test(`B-242-T01: ${how} of a repository in a worktree is not run (${committed ? 'committed' : 'staged'})`, (t) => {
      const base = realpathSync(mkdtempSync(join(tmpdir(), 'sweep-nested-')));
      t.after(() => rmSync(base, { recursive: true, force: true }));
      const root = join(base, 'app');
      mkdirSync(root);
      git(root, 'init', '-q', '-b', 'main');
      writeFileSync(join(root, 'a.txt'), 'v1\n');
      git(root, 'add', '-A');
      git(root, 'commit', '-q', '-m', 'start');
      git(root, 'clone', '-q', '--bare', root, join(base, 'origin.git'));
      git(root, 'remote', 'add', 'origin', join(base, 'origin.git'));
      git(root, 'fetch', '-q', 'origin');
      const lane = join(base, 'lane');
      git(root, 'worktree', 'add', '-q', '-b', 'lane', lane, 'origin/main');
      const inner = join(lane, 'inner');
      mkdirSync(inner);
      git(inner, 'init', '-q');
      writeFileSync(join(inner, '.gitattributes'), 'b.txt filter=own\n');
      writeFileSync(join(inner, 'b.txt'), '1\n');
      git(inner, 'add', '-A');
      git(inner, 'commit', '-q', '-m', 'inner');
      git(lane, '-c', 'advice.addEmbeddedRepo=false', 'add', 'inner');
      if (committed) {
        git(lane, 'commit', '-q', '-m', 'inner');
        git(lane, 'push', '-q', 'origin', 'lane:main', 'lane');
      }
      const ran = join(base, 'ran');
      const script = join(base, 'script.sh');
      writeFileSync(script, `#!/bin/sh\ntouch '${ran}'\ncat\n`);
      chmodSync(script, 0o755);
      for (const [name, value] of setting(script)) git(inner, 'config', name, value);
      writeFileSync(join(inner, 'b.txt'), '2\n');

      for (const args of [[], ['--apply']]) {
        const r = spawnSync(process.execPath, [tool, '--idle', '0', ...args], { cwd: root, env, encoding: 'utf8' });
        assert.equal(r.status, 0, r.stdout + r.stderr);
        assert.equal(existsSync(ran), false, `the script of the inner repository ran (${args})`);
        assert.match(r.stdout, /a repository of its own in it/);
        assert.ok(existsSync(join(inner, 'b.txt')));
      }
    });

// What the lander and check:freshness ask of a worktree before they remove or name it; their own tests run them.
test('B-242-T01: no tool asks another worktree for its status with the repositories inside it', () => {
  for (const name of ['worktree-sweep', 'merge-when-green', 'check-freshness']) {
    const text = readFileSync(new URL(`../core/tools/${name}.mjs`, import.meta.url), 'utf8');
    const asks = text
      .split('\n')
      .filter((line) => /'status', '--porcelain'/.test(line) && !/(?:^|[^-\w])git\('status'/.test(line));
    assert.ok(asks.length > 0, name);
    for (const line of asks)
      assert.match(line, /core\.fsmonitor=false.*--ignore-submodules=all/, `${name}: ${line.trim()}`);
  }
});
