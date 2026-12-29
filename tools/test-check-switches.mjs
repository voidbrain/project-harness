// The switches outside the repository that rules rest on (core/tools/check-switches.mjs). Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { branchProtected, hooksOff, tagsProtected } from '../core/tools/check-switches.mjs';

const rule = (type, contexts = []) => ({
  type,
  parameters: { required_status_checks: contexts.map((context) => ({ context })) },
});

test('F-173-T13: main counts as protected only with a required check, by either of the two settings', () => {
  const branch = (contexts) => ({ protected: true, protection: { required_status_checks: { contexts } } });
  assert.equal(branchProtected(branch(['check']), []), true);
  assert.equal(branchProtected(branch([]), [rule('required_status_checks', ['check'])]), true);
  assert.equal(branchProtected(branch([]), [rule('deletion'), rule('non_fast_forward')]), false);
  assert.equal(branchProtected(branch([]), [rule('required_status_checks')]), false);
  assert.equal(branchProtected({ protected: false }, []), false);
});

test('F-173-T13: published versions count as protected only when they can be neither moved nor deleted', () => {
  const set = (over) => ({
    target: 'tag',
    enforcement: 'active',
    conditions: { ref_name: { include: ['refs/tags/v*'], exclude: [] } },
    rules: [{ type: 'deletion' }, { type: 'update' }],
    ...over,
  });
  assert.equal(tagsProtected([set({})], 'v*'), true);
  assert.equal(tagsProtected([set({ enforcement: 'disabled' })], 'v*'), false);
  assert.equal(tagsProtected([set({ target: 'branch' })], 'v*'), false);
  assert.equal(tagsProtected([set({ rules: [{ type: 'deletion' }] })], 'v*'), false);
  assert.equal(tagsProtected([set({ conditions: { ref_name: { include: ['refs/tags/x*'] } } })], 'v*'), false);
  assert.equal(tagsProtected([], 'v*'), false);
});

test('F-166-T01: a session in Claude Code without the guard, or with half of it, is told', () => {
  const hook = (command, matcher) => [{ matcher, hooks: [{ type: 'command', command }] }];
  const both = {
    hooks: {
      PreToolUse: hook('node "$d/tools/guard.mjs" claude', 'Bash|Edit|MultiEdit|Write|Agent|Task'),
      SessionEnd: hook('node "$d/tools/left-processes.mjs" --session-end'),
    },
  };
  assert.deepEqual(hooksOff([both]), []);
  assert.deepEqual(
    hooksOff([{ hooks: { PreToolUse: both.hooks.PreToolUse } }, { hooks: { SessionEnd: both.hooks.SessionEnd } }]),
    [],
  );
  assert.equal(hooksOff([{}]).length, 2);
  assert.equal(hooksOff([{ ...both, disableAllHooks: true }]).length, 2);
  assert.match(
    hooksOff([{ hooks: { ...both.hooks, PreToolUse: hook('node tools/guard.mjs claude', 'Bash') } }])[0],
    /Edit/,
  );
});
