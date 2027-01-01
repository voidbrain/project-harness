// The switches outside the repository that rules rest on (core/tools/check-switches.mjs). Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { askGitHub, branchProtected, hookWorks, hooksOff, tagsProtected } from '../core/tools/check-switches.mjs';

const rule = (type, contexts = []) => ({
  type,
  parameters: { required_status_checks: contexts.map((context) => ({ context })) },
});

test('F-173-T13: main counts as protected only with a required check, by either of the two settings', () => {
  const branch = (contexts) => ({
    protected: true,
    protection: { required_status_checks: { contexts, enforcement_level: 'everyone' } },
  });
  assert.equal(branchProtected(branch(['check']), []), true);
  assert.equal(branchProtected(branch([]), [rule('required_status_checks', ['check'])]), true);
  assert.equal(branchProtected(branch([]), [rule('deletion'), rule('non_fast_forward')]), false);
  assert.equal(branchProtected(branch([]), [rule('required_status_checks')]), false);
  assert.equal(branchProtected({ protected: false }, []), false);
  const admins = { protection: { required_status_checks: { contexts: ['check'], enforcement_level: 'non_admins' } } };
  assert.equal(branchProtected(admins, []), false, 'an administrator goes past it');
});

test('F-173-T32: in the template workflows check:switches is a job of its own, never allowed to fail', () => {
  for (const flow of ['../angular/.github/workflows/ci.yml', '../solution/.github/workflows/ci.yml']) {
    const text = readFileSync(fileURLToPath(new URL(flow, import.meta.url)), 'utf8');
    const jobs = text.split(/^jobs:\n/m)[1]?.split(/^(?= {2}[\w-]+:\s*$)/m) ?? [];
    const holding = jobs.filter((job) => job.includes('check:switches'));
    if (!text.includes('check:switches')) continue; // a template without the check has no first-PR red to name
    assert.equal(holding.length, 1, `${flow}: one job runs it`);
    assert.doesNotMatch(holding[0], /continue-on-error/, `${flow}: check:rules refuses a swallowed failure`);
    assert.doesNotMatch(
      holding[0],
      /npm run (?:lint|test|build)\b/,
      `${flow}: the job runs nothing else that can fail`,
    );
  }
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
  const but = { ref_name: { include: ['refs/tags/v*'], exclude: ['refs/tags/v1*'] } };
  assert.equal(tagsProtected([set({ conditions: but })], 'v*'), false);
  assert.equal(tagsProtected([set({ bypass_actors: [{ bypass_mode: 'always' }] })], 'v*'), false);
  assert.equal(tagsProtected([], 'v*'), false);
});

test('F-166-T01: a session in Claude Code without the guard, or with half of it, is told', () => {
  const hook = (command, matcher) => [{ matcher, hooks: [{ type: 'command', command }] }];
  const works = (event, command) => !command.includes('echo'); // main() runs the command and looks at its answer
  const off = (...files) => hooksOff(files, works);
  const both = {
    hooks: {
      PreToolUse: hook('node "$d/tools/guard.mjs" claude', 'Bash|Edit|MultiEdit|Write|NotebookEdit|Agent|Task'),
      SessionEnd: hook('node "$d/tools/left-processes.mjs" --session-end'),
    },
  };
  assert.deepEqual(off(both), []);
  assert.deepEqual(
    off({ hooks: { PreToolUse: both.hooks.PreToolUse } }, { hooks: { SessionEnd: both.hooks.SessionEnd } }),
    [],
  );
  assert.deepEqual(off({ hooks: { ...both.hooks, PreToolUse: hook('node tools/guard.mjs claude', '.*') } }), []);
  assert.equal(off({}).length, 2);
  assert.equal(off({ ...both, disableAllHooks: true }).length, 2);
  assert.match(off({ hooks: { ...both.hooks, PreToolUse: hook('node tools/guard.mjs claude', 'Bash') } })[0], /Edit/);
  const old = hook('node tools/guard.mjs claude', 'Bash|Edit|MultiEdit|Write|Agent|Task');
  assert.match(off({ hooks: { ...both.hooks, PreToolUse: old } })[0] ?? '', /before: NotebookEdit/);
  assert.equal(
    off({ hooks: { ...both.hooks, PreToolUse: hook('echo guard.mjs claude') } }).length,
    1,
    'named, not run',
  );
});

test('F-166-T01: a hook counts only when its command really refuses, here in this folder', () => {
  const root = fileURLToPath(new URL('../core', import.meta.url));
  assert.equal(hookWorks(root)('PreToolUse', 'node tools/guard.mjs claude'), true);
  assert.equal(
    hookWorks(root)('PreToolUse', 'case "$CLAUDE_PROJECT_DIR" in /elsewhere*) node tools/guard.mjs claude ;; esac'),
    false,
  );
  assert.equal(hookWorks(root)('SessionEnd', 'node tools/left-processes.mjs --session-end'), true);
  assert.equal(hookWorks(root)('SessionEnd', ': tools/left-processes.mjs --session-end'), false);
});

test('F-173-T13: what GitHub refuses to say is a finding with a way out, never twelve seconds and a dead end', async () => {
  const answers = (over) => async (path) => {
    const a = { 'branches/main': { protection: {} }, 'rules/branches/main': [], ...over }[path];
    if (a instanceof Error) throw a;
    return a;
  };
  const no = Object.assign(Error('HTTP 403'), { status: 403 });
  const classic = { protection: { required_status_checks: { contexts: ['check'], enforcement_level: 'everyone' } } };
  assert.deepEqual(
    (await askGitHub({}, answers({ 'branches/main': classic, 'rules/branches/main': no }))).problems,
    [],
  );
  assert.match((await askGitHub({}, answers({ 'rules/branches/main': no }))).problems[0], /branchProtection/);
  const said = { branchProtection: { why: 'a private repository on the free plan has none', decided: '2026-12-29' } };
  assert.deepEqual((await askGitHub(said, answers({ 'rules/branches/main': no }))).problems, []);
  assert.equal(
    (await askGitHub({ branchProtection: { why: 'later' } }, answers({}))).problems.length,
    1,
    'who decided, and when',
  );
  await assert.rejects(askGitHub({}, answers({ 'rules/branches/main': Error('timeout') })), /timeout/);
});
