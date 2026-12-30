// The processes a session leaves behind (core/tools/left-processes.mjs): only those whose
// folder is in the session's worktree. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { leftProcesses, ofSession, parseLsof, stopAll } from '../core/tools/left-processes.mjs';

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

test('F-173-T11: at the end of a session only what that session started in a worktree is stopped', () => {
  const env = {
    10: 'node server.js CLAUDE_CODE_SESSION_ID=mine HOME=/x',
    11: 'vite CLAUDE_CODE_SESSION_ID=another',
    12: 'node lander.mjs',
    13: 'node viewer.js CLAUDE_CODE_SESSION_ID=mine',
    14: 'node x.js CLAUDE_CODE_SESSION_ID=mine2',
    15: 'tmux CLAUDE_CODE_SESSION_ID=mine',
    20: 'claude CLAUDE_CODE_SESSION_ID=mine',
  };
  const processes = [
    { pid: 10, parent: 1, cwd: tree, command: 'node' },
    { pid: 11, parent: 1, cwd: tree, command: 'vite' },
    { pid: 12, parent: 1, cwd: tree, command: 'node' },
    { pid: 13, parent: 1, cwd: '/work/project', command: 'node' },
    { pid: 14, parent: 1, cwd: tree, command: 'node' },
    { pid: 15, parent: 1, cwd: tree, command: 'tmux' },
    { pid: 20, parent: 1, cwd: tree, command: 'claude' },
    { pid: 50, parent: 20, cwd: tree, command: 'node' },
  ];
  const inWorktree = (dir) => dir.startsWith(tree);
  const mine = ofSession(processes, { id: 'mine', envOf: (pid) => env[pid] ?? '', inWorktree, self: 50 });
  assert.deepEqual(
    mine.map((p) => p.pid),
    [10],
    'not another session, not one without a session, not outside a worktree, not the session itself',
  );
  assert.deepEqual(ofSession(processes, { id: '', envOf: (pid) => env[pid] ?? '', inWorktree, self: 50 }), []);
});

test(
  'F-173-T11: the end-of-session hook stops a real process of that session, and only then',
  { skip: process.platform === 'win32' },
  async () => {
    const dir = mkdtempSync(join(tmpdir(), 'harness-end-'));
    writeFileSync(join(dir, '.git'), 'gitdir: elsewhere\n'); // a linked worktree has a file here, a primary checkout a folder
    const start = (id) =>
      spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], {
        cwd: dir,
        env: { ...process.env, CLAUDE_CODE_SESSION_ID: id },
        stdio: 'ignore',
      });
    const mine = start('end-test-mine'),
      other = start('end-test-other', 'CLAUDE_CODE_SESSION_ID=end-test-mine'); // named in its arguments only
    try {
      const ended = new Promise((done) => mine.on('exit', (code, signal) => done(signal)));
      const tool = fileURLToPath(new URL('../core/tools/left-processes.mjs', import.meta.url));
      const run = (reason) =>
        spawnSync(process.execPath, [tool, '--session-end'], {
          encoding: 'utf8',
          input: JSON.stringify({ hook_event_name: 'SessionEnd', session_id: 'end-test-mine', reason }),
        });
      assert.match(run('clear').stdout, /0 stopped/, 'the conversation goes on');
      assert.equal(mine.exitCode, null);
      assert.match(run('prompt_input_exit').stdout, new RegExp(`stopped ${mine.pid} `));
      assert.equal(await ended, 'SIGTERM');
      assert.equal(other.exitCode, null);
      assert.equal(other.signalCode, null);
    } finally {
      mine.kill();
      other.kill();
      rmSync(dir, { recursive: true, force: true });
    }
  },
);

test('F-173-T11: a process that ends during the clean-up does not cancel it, and odd input stops nothing', () => {
  const tried = [];
  const gone = (pid) => {
    tried.push(pid);
    if (pid === 1) throw Object.assign(Error('gone'), { code: 'ESRCH' });
  };
  assert.deepEqual(stopAll([{ pid: 1 }, { pid: 2 }], gone), [{ pid: 2 }]);
  assert.deepEqual(tried, [1, 2]);
  const tool = fileURLToPath(new URL('../core/tools/left-processes.mjs', import.meta.url));
  for (const input of ['', 'null', '{', '{"session_id":5}', '{}']) {
    const r = spawnSync(process.execPath, [tool, '--session-end'], { encoding: 'utf8', input });
    assert.deepEqual([r.status, r.stdout, r.stderr], [0, 'Session end: 0 stopped.\n', ''], input);
  }
});
