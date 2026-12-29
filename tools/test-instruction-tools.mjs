// F-173-T26: instructions that an existing tool refuses since then: what a pull request says, claims, integrations, usage
// imports, the free disk before a heavy run, a linked node_modules and a standalone skill's version.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pullProblems } from '../core/tools/check-pr-record.mjs';
import { checkToolCall } from '../core/tools/guard.mjs';
import { notYours, transition } from '../core/tools/task-claims.mjs';
import { staleSkills } from './skills.mjs';

const folder = (t, files = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'instruction tools '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), typeof text === 'string' ? text : JSON.stringify(text));
  }
  return dir;
};
const node = (dir, args, env = {}) =>
  spawnSync(process.execPath, args, { cwd: dir, encoding: 'utf8', env: { ...process.env, ...env } });

const ask = (more = {}) =>
  pullProblems({
    pull: { base: { ref: 'main' }, head: { ref: 'fix/a' }, body: '', ...more.pull },
    stamp: { defaultBranch: 'main', version: '1.0.0', forked: { 'tools/own.mjs': 'ours' }, ...more.stamp },
    changed: more.changed ?? [],
    said: more.said ?? '',
    reconciles: more.reconciles ?? false,
  }).join('\n');

test('a pull request goes to the default branch; a draft on top of another one may wait there', () => {
  assert.equal(ask(), '');
  assert.match(ask({ pull: { base: { ref: 'feat/b' } } }), /goes to feat\/b, not main/);
  assert.equal(ask({ pull: { base: { ref: 'feat/b' }, draft: true } }), '');
});

test('a changed rule page says its kind; the harness names the behaviour run of a rule change', () => {
  for (const path of ['AGENTS.md', 'CLAUDE.md', 'docs/BACKLOG-RULES.md', 'docs/backlog/steps.md']) {
    const changed = [{ path, lines: 3 }];
    assert.match(ask({ changed }), /Kind of change/, path);
    assert.equal(ask({ changed, pull: { body: '**Kind of change:** wording fix' } }), '');
    assert.equal(ask({ changed, said: 'docs: x\n\nKind of change: rule change' }), '');
    assert.equal(ask({ changed, reconciles: true }), '');
    assert.equal(ask({ changed, pull: { head: { ref: 'train/1-2' } } }), '');
  }
  const template = { template: { path: '.' } };
  const changed = [{ path: 'core/AGENTS.md', lines: 3 }];
  assert.match(ask({ changed, stamp: template }), /Kind of change/);
  assert.match(ask({ changed, stamp: template, said: 'Kind of change: rule change' }), /Behaviour run:/);
  assert.equal(
    ask({ changed, stamp: template, said: 'Kind of change: rule change\nBehaviour run: before the release' }),
    '',
  );
});

test('a changed harness file cites its review by somebody else, or why it has none', () => {
  const template = { template: { path: '.' } };
  const tool = [{ path: 'core/tools/a.mjs', lines: 40 }];
  assert.match(ask({ changed: tool, stamp: template }), /Review:/);
  assert.equal(ask({ changed: tool, stamp: template, said: 'Review: a second session, two findings repaired' }), '');
  assert.equal(ask({ changed: tool, stamp: template, said: 'No review: only the copies change' }), '');
  // a review that is still to come is none; `Review: no findings` is one
  for (const said of ['Review: pending, a second reader', 'Review: not yet done', '**Review:** to do later'])
    assert.match(ask({ changed: tool, stamp: template, said }), /Review:/, said);
  assert.equal(ask({ changed: tool, stamp: template, said: 'Review: no findings by a second session' }), '');
  assert.equal(ask({ changed: [{ path: 'core/tools/a.mjs', lines: 4 }], stamp: template }), '');
  assert.equal(ask({ changed: [{ path: 'core/docs/a.md', lines: 40 }], stamp: template }), '');
  assert.match(ask({ changed: [{ path: 'tools/own.mjs', lines: 40 }] }), /Review:/);
  assert.equal(ask({ changed: [{ path: 'src/a.ts', lines: 400 }] }), '');
});

test('the check reads the change and what its commits and records say', (t) => {
  const dir = folder(t, { '.harness.json': { version: '1.0.0' }, 'AGENTS.md': 'a\n' });
  const git = (...args) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], {
      cwd: dir,
      encoding: 'utf8',
    });
  git('init', '-qb', 'main');
  git('add', '-A');
  git('commit', '-qm', 'main');
  const base = { ref: 'main', sha: git('rev-parse', 'HEAD').trim() };
  mkdirSync(join(dir, 'docs/work/records'), { recursive: true });
  writeFileSync(join(dir, 'docs/work/records/F-001.md'), 'In #42.\n');
  writeFileSync(join(dir, 'AGENTS.md'), 'b\n');
  git('add', '-A');
  git('commit', '-qm', 'docs: a rule');
  const event = join(dir, 'event.json');
  writeFileSync(
    event,
    JSON.stringify({ pull_request: { number: 42, body: null, base, head: { ref: 'x' }, user: {} } }),
  );
  const run = () => node(dir, [resolve('core/tools/check-pr-record.mjs')], { GITHUB_EVENT_PATH: event });
  assert.match(run().stderr, /Kind of change/);
  git('commit', '-q', '--allow-empty', '-m', 'docs: say it\n\nKind of change: wording fix');
  assert.equal(run().status, 0, run().stderr);
});

test("a step that waits for the owner is not an agent's to claim", () => {
  assert.match(notYours({ effort: { ownerKind: 'decision' } }), /waits for the owner \(decision\)/);
  assert.match(notYours({ runner: 'owner' }), /waits for the owner/);
  assert.equal(notYours({ effort: { agentHours: 1 } }), '');
});

test('the shared numbers and views are held for minutes', () => {
  const claim = (minutes, resources) =>
    transition(
      { version: 1, fence: 0, claims: [] },
      'acquire',
      { task: 'F-001-T01', owner: 'a', baseline: 'a'.repeat(40), branch: 'b', minutes, resources },
      1000,
    );
  for (const shared of ['contract:backlog-ids', 'generated:backlog-views']) {
    assert.throws(() => claim(31, ['src/a.ts', shared]), /at most 30 minutes/);
    const { state } = claim(30, ['src/a.ts', shared]);
    const { owner, fence, leaseId } = state.claims[0];
    assert.throws(
      () => transition(state, 'renew', { task: 'F-001-T01', owner, fence, leaseId, minutes: 90 }, 2000),
      /at most 30 minutes/,
    );
  }
  assert.ok(claim(120, ['src/a.ts']));
});

test('an integration that a package runner starts names its exact version', (t) => {
  const run = (more) => {
    const dir = folder(t, {
      '.harness.json': {
        integrations: {
          recommendations: [{ id: 'playwright', reason: 'to look', lastChecked: '2026-01-02', ...more }],
        },
      },
      'package.json': {},
    });
    for (const f of ['mcp.mjs', 'mcp-catalog.json'])
      cpSync(resolve('core/tools', f), join(dir, 'tools', f), { recursive: true });
    return node(dir, ['tools/mcp.mjs', 'check']);
  };
  assert.match(run({}).stderr, /playwright: .*exact version/);
  assert.equal(run({ version: '1.2.3' }).status, 0);
  assert.equal(run({ disabled: true }).status, 0);
});

test('a usage import does not read a transcript or a credential store', (t) => {
  const dir = folder(t, {
    '.harness.json': {},
    '.claude/projects/x/a.json': '{}',
    '.codex/auth.json': '{}',
    'notes/session.jsonl': '{}',
    'a/.credentials.json': '{}',
  });
  for (const file of ['.claude/projects/x/a.json', '.codex/auth.json', 'notes/session.jsonl', 'a/.credentials.json']) {
    const r = node(dir, [
      resolve('core/tools/work-usage.mjs'),
      'allowance',
      '--format=normalized',
      `--file=${join(dir, file)}`,
    ]);
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /a transcript or a credential store/, file);
  }
});

test('a heavy run does not start on a full disk', (t) => {
  const dir = folder(t, { '.harness.json': { disk: { minFreeGB: 10_000_000 } } });
  const env = { HARNESS_HEAVY_LOCK: join(dir, 'lock'), HARNESS_HEAVY: '', GITHUB_ACTIONS: '' };
  const run = () =>
    node(dir, [resolve('core/tools/heavy.mjs'), '--', process.execPath, '-e', 'console.log("ran")'], env);
  let r = run();
  assert.equal(r.status, 75);
  assert.match(r.stderr, /free/);
  assert.equal(r.stdout, '');
  writeFileSync(join(dir, '.harness.json'), '{"disk":{"minFreeGB":0}}');
  r = run();
  assert.equal(r.stdout, 'ran\n');
});

test('the guard refuses a link to the node_modules of another checkout', () => {
  const rules = (command) =>
    checkToolCall(resolve('.'), { tool_name: 'Bash', tool_input: { command }, cwd: resolve('.') }, {}).map(
      (f) => f.rule,
    );
  for (const line of [
    'ln -s ../main/node_modules node_modules',
    'cd /x && ln -sfn /repo/node_modules .',
    'ln -s /repo/node_modules/',
    "bash -c 'ln -s /repo/node_modules node_modules'",
  ])
    assert.deepEqual(rules(line), ['linked-install'], line);
  for (const line of ['ln -s ../shared/config config', 'ls -s node_modules', 'ln -s node_modules/.bin/a a'])
    assert.deepEqual(rules(line), [], line);
});

test('a standalone skill that changed since the release has a new version of its own', () => {
  const affected = [
    { skill: 'a', version: '1.0.0', changed: true, published: true, staleVersion: true },
    { skill: 'b', version: '1.1.0', changed: true, published: true, staleVersion: false },
    { skill: 'c', version: '1.0.0', changed: false, published: true, staleVersion: true },
    { skill: 'd', version: '1.0.0', changed: true, published: false, staleVersion: true },
  ];
  assert.deepEqual(staleSkills(affected, 'v1.0.0'), [
    'skills/a changed since v1.0.0 and is still 1.0.0: raise metadata.version',
  ]);
});
