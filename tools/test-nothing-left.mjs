// F-173-T68: after a whole test run nothing of it is left (core/tools/nothing-left.mjs): no folder of its own, no
// server or browser in the project's folder or in a folder of the run. The projects here are invented. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { whatIsLeft } from '../core/tools/nothing-left.mjs';

const tool = fileURLToPath(new URL('../core/tools/nothing-left.mjs', import.meta.url));
const tree = '/work/shop.worktrees/job-1';

test('a clean run leaves nothing', () => {
  assert.deepEqual(
    whatIsLeft({ tree, folders: [], processes: [{ pid: 5, parent: 1, cwd: '/elsewhere', command: 'zsh' }] }),
    [],
  );
});

test('a folder of the run that is still there is named', () => {
  const left = whatIsLeft({ tree, folders: ['/tmp/shop-test-a1'], processes: [], exists: () => true });
  assert.equal(left.length, 1);
  assert.match(left[0], /folder .*shop-test-a1/);
});

test('a folder that is gone is not named', () => {
  assert.deepEqual(whatIsLeft({ tree, folders: ['/tmp/shop-test-a1'], processes: [], exists: () => false }), []);
});

test('a server in the project folder is named by PID', () => {
  const left = whatIsLeft({
    tree,
    folders: [],
    processes: [{ pid: 77, parent: 1, cwd: `${tree}/web`, command: 'node' }],
  });
  assert.equal(left.length, 1);
  assert.match(left[0], /process 77 node/);
});

test('a browser of the run is named; a server or browser of another job is not, for it is not to be stopped', () => {
  const left = whatIsLeft({
    tree,
    folders: ['/tmp/shop-test-a1'],
    exists: () => false,
    processes: [
      { pid: 89, parent: 1, cwd: `${tree}/web`, command: 'chrome-headless-shell' },
      { pid: 90, parent: 1, cwd: '/tmp/shop-test-a1/profile', command: 'node' },
      { pid: 91, parent: 1, cwd: '/work/shop.worktrees/job-2', command: 'chrome-headless-shell' },
      { pid: 92, parent: 1, cwd: '/', command: 'chrome-headless-shell' },
    ],
  });
  assert.deepEqual(
    left.map((l) => l.split(' ').slice(0, 2).join(' ')),
    ['process 89', 'process 90'],
  );
});

test('the command line: exit 1 and the names when a folder is left, 0 when none is', () => {
  const root = mkdtempSync(join(tmpdir(), 'nothing-left-'));
  try {
    const project = join(root, 'shop');
    const leftover = join(project, 'run-folder');
    mkdirSync(leftover, { recursive: true });
    writeFileSync(join(leftover, 'x'), '');
    const dirty = spawnSync('node', [tool, project, leftover], { encoding: 'utf8' });
    assert.equal(dirty.status, 1);
    assert.match(dirty.stdout, /run-folder/);
    rmSync(leftover, { recursive: true });
    // started in the project itself, as CI does, neither tool names the program it asks
    for (const name of ['nothing-left.mjs', 'left-processes.mjs']) {
      const inside = spawnSync('node', [join(tool, '..', name)], { cwd: project, encoding: 'utf8' });
      assert.equal(inside.status, 0, inside.stdout);
    }
    const clean = spawnSync('node', [tool, project, leftover], { encoding: 'utf8' });
    assert.equal(clean.status, 0);
    assert.match(clean.stdout, /Nothing left/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
