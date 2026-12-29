// The guard's list of processes a session leaves behind (core/tools/guard.mjs, leftProcesses): only those whose
// folder is in the session's worktree. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leftProcesses, parseLsof } from '../core/tools/guard.mjs';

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

test('the guard itself is never named', () => {
  const found = leftProcesses(tree, [{ pid: 42, cwd: tree, command: 'guard' }], 42);
  assert.deepEqual(found, []);
});

test('lsof field output becomes one entry per process', () => {
  const out = `p10\ncnode\nn${tree}\np11\ncvite\nn/elsewhere\n`;
  assert.deepEqual(parseLsof(out), [
    { pid: 10, cwd: tree, command: 'node' },
    { pid: 11, cwd: '/elsewhere', command: 'vite' },
  ]);
});
