// The processes a session leaves behind (core/tools/left-processes.mjs): only those whose
// folder is in the session's worktree. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leftProcesses, parseLsof } from '../core/tools/left-processes.mjs';

const tree = '/work/project.worktrees/job-1';

test('only processes whose folder is in the worktree are named', () => {
  const found = leftProcesses(tree, [
    { pid: 10, cwd: tree, command: 'node server.js' },
    { pid: 11, cwd: `${tree}/packages/app`, command: 'vite' },
    { pid: 12, cwd: '/work/project.worktrees/job-10', command: 'another job' },
    { pid: 13, cwd: '/work/project', command: 'the primary checkout' },
  ]);
  assert.deepEqual(
    found.map((p) => p.pid),
    [10, 11],
  );
});

test('the tool itself is never named', () => {
  const found = leftProcesses(tree, [{ pid: 42, cwd: tree, command: 'node' }], 42);
  assert.deepEqual(found, []);
});

test('the session is never named: the shell, the agent and the terminal it runs in', () => {
  const found = leftProcesses(
    tree,
    [
      { pid: 1, parent: 0, cwd: '/', command: 'launchd' },
      { pid: 20, parent: 1, cwd: tree, command: 'zsh' },
      { pid: 30, parent: 20, cwd: tree, command: 'agent' },
      { pid: 40, parent: 30, cwd: tree, command: 'sh' },
      { pid: 50, parent: 40, cwd: tree, command: 'node' },
      { pid: 60, parent: 30, cwd: tree, command: 'a watcher the agent started' },
      { pid: 70, parent: 1, cwd: tree, command: 'a server left by its shell' },
    ],
    50,
  );
  assert.deepEqual(
    found.map((p) => p.pid),
    [60, 70],
  );
});

test('lsof field output becomes one entry per process', () => {
  const out = `p10\nR1\ncnode\nn${tree}\np11\nR10\ncvite\nn/elsewhere\n`;
  assert.deepEqual(parseLsof(out), [
    { pid: 10, parent: 1, cwd: tree, command: 'node' },
    { pid: 11, parent: 10, cwd: '/elsewhere', command: 'vite' },
  ]);
});
