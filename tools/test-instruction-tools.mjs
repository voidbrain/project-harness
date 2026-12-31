// F-173-T26: instructions that an existing tool refuses since then: what a pull request says, claims, integrations, usage
// imports, the free disk before a heavy run, a linked node_modules and a standalone skill's version.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pullProblems } from '../core/tools/check-pr-record.mjs';
import { checkToolCall } from '../core/tools/guard.mjs';
import { notYours, transition } from '../core/tools/task-claims.mjs';
import { LIVE } from './fixture-records.mjs';
import { check, gitIn, tooled } from './rules-fixture.mjs';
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
    // these tests ask other rules: the repair rule (tools/test-repair-pull.mjs) is answered
    said: `No repair: these tests ask other rules.\n${more.said ?? ''}`,
    reconciles: more.reconciles ?? false,
    finishesB: false,
    known: '',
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
  const run = (said, stamp = template) =>
    ask({ changed, stamp, said: `Kind of change: rule change\nBehaviour run: ${said}` });
  assert.equal(run('before the release'), '');
  for (const said of ['none was made', 'not done yet', 'skipped for now', 'no run was made'])
    assert.match(run(said), /Behaviour run:/, said);
  // a project that has a runner is asked too
  const page = [{ path: 'AGENTS.md', lines: 3 }];
  const said = 'Kind of change: rule change';
  assert.match(ask({ changed: page, stamp: { behaviour: { runner: 'x' } }, said }), /Behaviour run:/);
  assert.equal(ask({ changed: page, said }), '');
});

test('a changed harness file cites its review by somebody else, or why it has none', () => {
  const template = { template: { path: '.' } };
  const tool = [{ path: 'core/tools/a.mjs', lines: 40 }];
  assert.match(ask({ changed: tool, stamp: template }), /Review:/);
  assert.equal(ask({ changed: tool, stamp: template, said: 'Review: a second session, two findings repaired' }), '');
  assert.equal(ask({ changed: tool, stamp: template, said: 'No review: only the copies change' }), '');
  // a review that is still to come is none; `Review: no findings` is one
  for (const said of [
    'Review: still open',
    'Review: open until a reader has time',
    'Review: pending, a second reader',
    'Review: not yet done',
    '**Review:** to do later',
    'Review: second reader, NOT READY, four findings',
    'Review: not yet ready',
  ])
    assert.match(ask({ changed: tool, stamp: template, said }), /Review:/, said);
  assert.equal(ask({ changed: tool, stamp: template, said: 'Review: no findings by a second session' }), '');
  // the reader looked again
  const again = 'Review: second reader, NOT READY\nReview: second reader, ready at abc1234';
  assert.equal(ask({ changed: tool, stamp: template, said: again }), '');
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
  git('commit', '-qm', 'docs: a rule\n\nNo repair: a rule page.');
  const event = join(dir, 'event.json');
  const says = (head) =>
    writeFileSync(event, JSON.stringify({ pull_request: { number: 42, body: null, base, head, user: {} } }));
  says({ ref: 'x' });
  const run = () => node(dir, [resolve('core/tools/check-pr-record.mjs')], { GITHUB_EVENT_PATH: event });
  assert.match(run().stderr, /Kind of change/);
  // main moved on after the event: CI reads a merge of both, and what another pull request says is not this one's
  git('switch', '-qc', 'work');
  git('branch', '-qf', 'main', base.sha);
  git('switch', '-q', 'main');
  git('commit', '-q', '--allow-empty', '-m', 'docs: another\n\nKind of change: wording fix');
  git('merge', '-q', '--no-ff', '-m', 'the merge that CI reads', 'work');
  says({ ref: 'x', sha: git('rev-parse', 'work').trim() });
  assert.match(run().stderr, /Kind of change/);
  git('switch', '-q', 'work');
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

test('the claim itself is refused for a step that waits for the owner', (t) => {
  const task = (more) => ({
    version: 1,
    id: 'F-001-T01',
    parent: 'F-001',
    title: 'Invented',
    goal: 'g',
    status: 'ready',
    acceptance: ['a'],
    dependsOn: [],
    resources: ['src/a.ts'],
    capabilities: ['bounded-edit'],
    privacy: 'Invented.',
    validation: ['v'],
    escalation: ['e'],
    effort: { size: 'small', estimate: '1 h', basis: 'Invented.', reviewed: '2026-01-02', ...more },
  });
  const claim = (more) => {
    const dir = folder(t, {
      '.harness.json': {
        workItems: {
          enabled: true,
          layout: 'docs/work/layout.json',
          records: 'docs/work/records',
          tasks: 'docs/work/tasks',
          profiles: 'docs/work/profiles.json',
        },
      },
      'docs/work/profiles.json': { version: 1, profiles: [] },
      'docs/work/layout.json': { version: 1, segments: [{ records: 'all' }] },
      'docs/work/records/F-001.md':
        '# F-001\n\n## Issue\n\nInvented.\n\n## Reproduce\n\nInvented.\n\n## Check\n\nInvented.\n',
      'docs/work/records/F-001.json': {
        version: 1,
        id: 'F-001',
        kind: 'feature',
        title: 'Invented',
        priority: 'P1',
        opened: '2026-01-02',
        reviewed: '2026-01-02',
      },
      'docs/work/tasks/F-001-T01.json': task(more),
    });
    return node(dir, [resolve('core/tools/task-claims.mjs'), 'acquire', '--task', 'F-001-T01', '--owner', 'a']).stderr;
  };
  assert.match(claim({ ownerKind: 'decision', ownerHours: 1 }), /F-001-T01 waits for the owner \(decision\)/);
  assert.doesNotMatch(claim({ agentHours: 1 }), /waits for the owner/);
});

test('check:skills ends with an error when a published skill changed under its old version', (t) => {
  const dir = folder(t);
  const listed = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0');
  for (const f of listed.filter((f) => f && existsSync(f) && !LIVE.test(f)))
    cpSync(resolve(f), join(dir, f), { recursive: true });
  const git = (...args) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: dir, stdio: 'pipe' });
  git('init', '-qb', 'main');
  git('add', '-A');
  git('commit', '-qm', 'one');
  git('tag', 'v1.0.0');
  const check = () => node(dir, ['tools/skills.mjs', 'check']);
  assert.equal(check().status, 0, check().stderr);
  appendFileSync(join(dir, 'skills/docs-hygiene/SKILL.md'), '\nMore.\n');
  assert.match(check().stderr, /skills\/docs-hygiene changed since v1\.0\.0/);
  assert.equal(check().status, 1);
});

test('check:rules runs the instructions, refuses a breach and prints a warning', (t) => {
  const { dir } = check(t);
  const put = (path, text) => {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  };
  put('docs/instruction-counts.json', '{ "own-folder-path": { "docs/a.md": 1 } }');
  put('docs/a.md', 'clean\n');
  for (const args of [
    ['init', '-qb', 'main'],
    ['add', '-A'],
    ['commit', '-qm', 'main'],
    ['update-ref', 'refs/remotes/origin/main', 'HEAD'],
  ])
    gitIn(dir, ...args);
  let r = tooled(dir);
  assert.match(r.stdout, /! docs\/instruction-counts\.json: own-folder-path: docs\/a\.md has 0 now, 1 listed/);
  assert.doesNotMatch(r.stderr, /\[review-report\]|own-folder-path/);
  put('docs/reviews/skills/2026-01-05.md', '# Shop\n');
  r = tooled(dir);
  assert.match(r.stderr, /2026-01-05\.md: the report lacks .*\[review-report\]/);
  assert.equal(r.status, 1);
});

test('the maintenance workflow runs the Node version of the project that copied it', (t) => {
  const text = readFileSync('core/.github/workflows/maintenance.yml', 'utf8');
  assert.doesNotMatch(text, /node-version: *['"]?\d/);
  const [, script] = /node -p "(.*?)"\)/.exec(text);
  const version = (pkg) => node(folder(t, { 'package.json': pkg }), ['-p', script]).stdout.trim();
  assert.equal(version({ engines: { node: '>=24' } }), '>=24');
  assert.equal(version({}), '22');
});
