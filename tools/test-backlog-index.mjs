// F-110: the live index builder reads two invented backlogs into node:sqlite rows; an unknown layout is a problem row.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';

const tool = resolve('core/tools/backlog-index.mjs');
const env = {
  ...process.env,
  GIT_AUTHOR_NAME: 'Fixture',
  GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
  GIT_COMMITTER_NAME: 'Fixture',
  GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
  GH_TOKEN: '',
  GITHUB_TOKEN: '',
};
const temp = (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness backlog index '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const put = (root, path, content) => {
  mkdirSync(resolve(root, path, '..'), { recursive: true });
  writeFileSync(join(root, path), typeof content === 'string' ? content : JSON.stringify(content, null, 2));
};
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { env, encoding: 'utf8' }).trim();
// A throwaway repository on branch main with an invented origin; returns its commit.
function repository(root, files) {
  for (const [path, content] of Object.entries(files)) put(root, path, content);
  git(root, 'init', '-q', '-b', 'main');
  git(root, 'remote', 'add', 'origin', 'https://github.com/example/alpha.git');
  git(root, 'add', '.');
  git(root, 'commit', '-qm', 'fixture');
  return git(root, 'rev-parse', 'HEAD');
}
const run = (cwd, ...args) => spawnSync(process.execPath, [tool, ...args], { cwd, env, encoding: 'utf8' });
const build = (cwd, db, repo, source, ...more) => {
  const r = run(cwd, 'build', '--db', db, '--repo', repo, '--source', source, ...more);
  assert.equal(r.status, 0, r.stderr);
};
const dump = (cwd, db) => {
  const r = run(cwd, 'dump', '--db', db);
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
};

const task = (id, fields) => ({
  version: 1,
  id,
  parent: id.slice(0, 5),
  goal: 'An invented outcome',
  acceptance: ['Observable result'],
  dependsOn: [],
  resources: ['src/a.txt'],
  capabilities: ['bounded-edit'],
  privacy: 'Invented fixture',
  validation: ['node --test'],
  escalation: ['Stop on ambiguity'],
  ...fields,
});
const effort = (fields) => ({ size: 'small', estimate: '1 h', basis: 'Fixture', reviewed: '2026-11-26', ...fields });
const recordSource = (id, title, status, priority, pr) =>
  `### ${id}\n\n**${title}**\n\n| Signal | Priority | Status | Effort |\n|---|---|---|---|\n| 🔴 | ${priority} | ${status} | 🟢 Small |\n\n` +
  `💻 **→ Human action required: No**<br />Next: from tasks.\n\n| | |\n|---|---|\n| **Issue** | An issue. |\n| **Reproduce** | Steps. |\n| **Check** | A check. |\n\n` +
  `<details>\n<summary>Evidence</summary>\n\n| Field | Value |\n|---|---|\n| PR / evidence | ${pr} |\n| Opened | 2026-11-26 |\n\n</details>\n\n---\n\n`;
// Source-owned records with step files: an open feature with a closed step that names a PR, an owner step and a
// dependency on another repository's step; a bug with one ready step.
const sourceOwned = {
  '.harness.json': {
    workItems: {
      enabled: true,
      layout: 'docs/work/layout.json',
      records: 'docs/work/records',
      tasks: 'docs/work/tasks',
      profiles: 'docs/agents/model-profiles.json',
      featurePlans: true,
    },
  },
  'docs/work/layout.json': {
    version: 1,
    segments: [{ text: '# Alpha backlog\n\n## Work items\n\n' }, { records: 'all' }],
  },
  'docs/agents/model-profiles.json': {
    version: 1,
    profiles: [{ id: 'fixture', model: 'invented', status: 'candidate', capabilities: ['bounded-edit'], evidence: [] }],
  },
  'docs/work/records/F-001.md': recordSource(
    'F-001',
    'Invented feature',
    'Open',
    '🔶 P2',
    '[#12](https://github.com/example/alpha/pull/12); [other](https://github.com/example/beta/pull/99)',
  ),
  'docs/work/records/B-002.md': recordSource('B-002', 'Invented bug', 'Open', '🔺 P1', '—'),
  'docs/work/tasks/F-001-T01.json': task('F-001-T01', {
    title: 'First step',
    status: 'closed',
    effort: effort({ agentHours: 0 }),
    prs: [{ pr: 12 }],
    evidence: [{ date: '2026-12-01', text: 'Ran the suite', link: 'docs/run.md' }],
    results: [{ date: '2026-12-02', by: 'owner', kind: 'owner', result: 'passed' }],
    history: [{ date: '2026-12-03', text: 'Landed', pr: 12 }],
  }),
  'docs/work/tasks/F-001-T02.json': task('F-001-T02', {
    title: 'Owner decides',
    status: 'planned',
    runner: 'owner',
    areas: ['design', 'work-graph'],
    category: 'owner-check',
    dependsOn: ['F-001-T01'],
    effort: effort({ ownerHours: 0.5, ownerKind: 'decision' }),
  }),
  'docs/work/tasks/B-002-T01.json': task('B-002-T01', {
    title: 'Fix the bug',
    status: 'ready',
    runner: 'night',
    areas: ['backend'],
    category: 'code',
    notBefore: '2026-12-15',
    worker: 'session',
    dependsOn: ['beta:F-003-T01'],
    effort: effort({ agentHours: 1 }),
  }),
};
// The authored four-column backlog: a P1 bug and a feature waiting on human action.
const authored = {
  'docs/BACKLOG.md':
    '# Gamma backlog\n\n## Work items\n\n' +
    '### B-004\n\n**Invented crash**\n\n| Signal | Priority | Status | Effort |\n|---|---|---|---|\n| 🔴 | 🔺 P1 | Open | 🟢 Small |\n\n' +
    '💻 **→ Human action required: No**<br />Next: reproduce it.\n\n| Field | Value |\n|---|---|\n| PR / evidence | #7 |\n\n---\n\n' +
    '### F-005\n\n**Invented choice**\n\n| Signal | Priority | Status | Effort |\n|---|---|---|---|\n| 🟣 | 🔹 P3 | Blocked | 🟡 Medium |\n\n' +
    '🧑 **→ Human action required: Yes**<br />The owner picks a colour.\n\n| Field | Value |\n|---|---|\n| PR / evidence | — |\n\n---\n',
};

const expectedSourceOwned = (commit) => ({
  schema: 1,
  tables: {
    sources: [{ repo: 'alpha', owner_name: 'example/alpha', ref: 'main', commit_sha: commit, layout: 'source-owned' }],
    records: [
      {
        repo: 'alpha',
        id: 'B-002',
        kind: 'B',
        title: 'Invented bug',
        status: 'Open',
        priority: '🔺 P1',
        effort: '🟢 Small',
        human_action: 'No',
        next: '💻 → Next: B-002-T01 — Fix the bug (Planned).',
        file: 'docs/work/records/B-002.md',
        archived: 0,
      },
      {
        repo: 'alpha',
        id: 'F-001',
        kind: 'F',
        title: 'Invented feature',
        status: 'Open',
        priority: '🔶 P2',
        effort: '🟢 Small',
        human_action: 'Decision',
        next: '🧑 → Next: 🤔 F-001-T02 — Owner decides (Planned).',
        file: 'docs/work/records/F-001.md',
        archived: 0,
      },
    ],
    steps: [
      {
        repo: 'alpha',
        id: 'B-002-T01',
        parent: 'B-002',
        title: 'Fix the bug',
        status: 'ready',
        owner_kind: null,
        agent_hours: 1,
        owner_hours: null,
        runner: 'night',
        areas: '["backend"]',
        category: 'code',
        not_before: '2026-12-15',
        worker: 'session',
        evidence: null,
        results: null,
        history: null,
        file: 'docs/work/tasks/B-002-T01.json',
      },
      {
        repo: 'alpha',
        id: 'F-001-T01',
        parent: 'F-001',
        title: 'First step',
        status: 'closed',
        owner_kind: null,
        agent_hours: 0,
        owner_hours: null,
        runner: null,
        areas: null,
        category: null,
        not_before: null,
        worker: null,
        evidence: '[{"date":"2026-12-01","text":"Ran the suite","link":"docs/run.md"}]',
        results: '[{"date":"2026-12-02","by":"owner","kind":"owner","result":"passed"}]',
        history: '[{"date":"2026-12-03","text":"Landed","pr":12}]',
        file: 'docs/work/tasks/F-001-T01.json',
      },
      {
        repo: 'alpha',
        id: 'F-001-T02',
        parent: 'F-001',
        title: 'Owner decides',
        status: 'planned',
        owner_kind: 'decision',
        agent_hours: null,
        owner_hours: 0.5,
        runner: 'owner',
        areas: '["design","work-graph"]',
        category: 'owner-check',
        not_before: null,
        worker: null,
        evidence: null,
        results: null,
        history: null,
        file: 'docs/work/tasks/F-001-T02.json',
      },
    ],
    depends_on: [
      { repo: 'alpha', item: 'B-002-T01', target: 'beta:F-003-T01', file: 'docs/work/tasks/B-002-T01.json' },
      { repo: 'alpha', item: 'F-001-T02', target: 'F-001-T01', file: 'docs/work/tasks/F-001-T02.json' },
    ],
    prs: [
      {
        repo: 'alpha',
        item: 'F-001',
        number: 12,
        state: null,
        merged_at: null,
        ci: null,
        file: 'docs/work/records/F-001.md',
      },
      {
        repo: 'alpha',
        item: 'F-001-T01',
        number: 12,
        state: null,
        merged_at: null,
        ci: null,
        file: 'docs/work/tasks/F-001-T01.json',
      },
    ],
    problems: [],
  },
});
const expectedAuthored = (commit) => ({
  schema: 1,
  tables: {
    sources: [{ repo: 'gamma', owner_name: 'example/alpha', ref: 'main', commit_sha: commit, layout: 'authored' }],
    records: [
      {
        repo: 'gamma',
        id: 'B-004',
        kind: 'B',
        title: 'Invented crash',
        status: 'Open',
        priority: '🔺 P1',
        effort: '🟢 Small',
        human_action: 'No',
        next: '💻 → Human action required: No Next: reproduce it.',
        file: 'docs/BACKLOG.md',
        archived: 0,
      },
      {
        repo: 'gamma',
        id: 'F-005',
        kind: 'F',
        title: 'Invented choice',
        status: 'Blocked',
        priority: '🔹 P3',
        effort: '🟡 Medium',
        human_action: 'Yes',
        next: '🧑 → Human action required: Yes The owner picks a colour.',
        file: 'docs/BACKLOG.md',
        archived: 0,
      },
    ],
    steps: [],
    depends_on: [],
    prs: [{ repo: 'gamma', item: 'B-004', number: 7, state: null, merged_at: null, ci: null, file: 'docs/BACKLOG.md' }],
    problems: [],
  },
});

test('F-110: source-owned records and step files become rows', (t) => {
  const root = temp(t),
    repo = join(root, 'alpha'),
    commit = repository(repo, sourceOwned);
  build(root, 'index.db', 'alpha', repo);
  assert.deepEqual(JSON.parse(dump(root, 'index.db')), expectedSourceOwned(commit));
});

test('F-113: an index file written before the runner column dumps with runner null and gains it on the next build', (t) => {
  const root = temp(t),
    repo = join(root, 'alpha'),
    commit = repository(repo, sourceOwned);
  const old = new DatabaseSync(join(root, 'index.db'));
  old.exec(
    'CREATE TABLE sources (repo, owner_name, ref, commit_sha, read_at, layout); CREATE TABLE records (repo, id, kind, title, status, priority, effort, human_action, next, file, archived); CREATE TABLE depends_on (repo, item, target, file); CREATE TABLE prs (repo, item, number, state, merged_at, ci, file); CREATE TABLE problems (repo, file, message); CREATE TABLE steps (repo, id, parent, title, status, owner_kind, agent_hours, owner_hours, file); PRAGMA user_version = 1',
  );
  old.exec("INSERT INTO steps VALUES ('alpha', 'F-001-T01', 'F-001', 'Old row', 'ready', NULL, 1, NULL, 'old.json')");
  old.close();
  // Read-only, before any build: the missing columns read null.
  assert.deepEqual(JSON.parse(dump(root, 'index.db')).tables.steps[0].runner, null);
  assert.deepEqual(JSON.parse(dump(root, 'index.db')).tables.steps[0].areas, null);
  build(root, 'index.db', 'alpha', repo);
  assert.deepEqual(JSON.parse(dump(root, 'index.db')), expectedSourceOwned(commit));
});

test('F-114: an index file written on 10.26.0 (with runner, without areas) dumps with runner preserved and areas null, then gains areas on build', (t) => {
  const root = temp(t),
    repo = join(root, 'alpha'),
    commit = repository(repo, sourceOwned);
  const prev = new DatabaseSync(join(root, 'index.db'));
  prev.exec(
    'CREATE TABLE sources (repo, owner_name, ref, commit_sha, read_at, layout); CREATE TABLE records (repo, id, kind, title, status, priority, effort, human_action, next, file, archived); CREATE TABLE depends_on (repo, item, target, file); CREATE TABLE prs (repo, item, number, state, merged_at, ci, file); CREATE TABLE problems (repo, file, message); CREATE TABLE steps (repo, id, parent, title, status, owner_kind, agent_hours, owner_hours, file, runner); PRAGMA user_version = 1',
  );
  prev.exec(
    "INSERT INTO steps VALUES ('alpha', 'F-001-T01', 'F-001', 'Old row', 'ready', NULL, 1, NULL, 'old.json', 'agent')",
  );
  prev.close();
  const before = JSON.parse(dump(root, 'index.db')).tables.steps[0];
  assert.equal(before.runner, 'agent');
  assert.equal(before.areas, null);
  // F-127-T04: so is the category column, added the same way.
  assert.equal(before.category, null);
  build(root, 'index.db', 'alpha', repo);
  assert.deepEqual(JSON.parse(dump(root, 'index.db')), expectedSourceOwned(commit));
});

// B-151-T01: one record that fails the record check costs only that record, never the repository's other records and
// steps; the failing record is a problem row naming its file and the reason.
test('B-151: one failing record is a problem row; the other records and steps stay', (t) => {
  const root = temp(t),
    repo = join(root, 'alpha'),
    commit = repository(repo, {
      ...sourceOwned,
      'docs/work/records/B-003.md': '### B-003\n\n**Invented broken record**\n\nNo summary table.\n',
      'docs/work/tasks/B-003-T01.json': task('B-003-T01', {
        title: 'Broken record step',
        effort: effort({ agentHours: 1 }),
      }),
    });
  build(root, 'index.db', 'alpha', repo);
  const { tables } = JSON.parse(dump(root, 'index.db'));
  const expected = expectedSourceOwned(commit).tables;
  assert.deepEqual(tables.records, expected.records);
  assert.deepEqual(tables.steps, expected.steps);
  assert.equal(tables.problems.length, 1);
  assert.equal(tables.problems[0].file, 'docs/work/records/B-003.md');
  assert.match(tables.problems[0].message, /B-003/);
});

// B-155-T01: a step of another record that waits on the failing record's step keeps its repository in the index: the
// render no longer fails on the dropped step ("unknown dependency"), and the dependency stays as a row the coordinator
// can report.
test('B-155: a step waiting on a failing record step keeps the repository and its dependency row', (t) => {
  const root = temp(t),
    repo = join(root, 'alpha'),
    commit = repository(repo, {
      ...sourceOwned,
      'docs/work/tasks/F-001-T02.json': task('F-001-T02', {
        ...sourceOwned['docs/work/tasks/F-001-T02.json'],
        dependsOn: ['F-001-T01', 'B-003-T01'],
      }),
      'docs/work/records/B-003.md': '### B-003\n\n**Invented broken record**\n\nNo summary table.\n',
      'docs/work/tasks/B-003-T01.json': task('B-003-T01', {
        title: 'Broken record step',
        effort: effort({ agentHours: 1 }),
      }),
    });
  build(root, 'index.db', 'alpha', repo);
  const { tables } = JSON.parse(dump(root, 'index.db'));
  const expected = expectedSourceOwned(commit).tables;
  // B-155-T02 (deliberate change): F-001's row says its step waits on the dropped step, tested below
  assert.deepEqual(
    tables.records.map(({ next: _next, ...r }) => r),
    expected.records.map(({ next: _next, ...r }) => r),
  );
  assert.deepEqual(tables.steps, expected.steps);
  assert.deepEqual(
    tables.depends_on.filter((d) => d.item === 'F-001-T02').map((d) => d.target),
    ['B-003-T01', 'F-001-T01'],
  );
  assert.deepEqual(
    tables.problems.map((p) => p.file),
    ['docs/work/records/B-003.md'],
  );
});

// B-155-T02: the record row of a step that waits on a failing record's step says it waits (naming the step and the
// problem), never that its next step is ready.
test("B-155: the record row of a step waiting on a failing record's step says it waits", (t) => {
  const root = temp(t),
    repo = join(root, 'alpha');
  repository(repo, {
    ...sourceOwned,
    'docs/work/tasks/F-001-T02.json': task('F-001-T02', {
      ...sourceOwned['docs/work/tasks/F-001-T02.json'],
      dependsOn: ['F-001-T01', 'B-003-T01'],
    }),
    'docs/work/records/B-003.md': '### B-003\n\n**Invented broken record**\n\nNo summary table.\n',
    'docs/work/tasks/B-003-T01.json': task('B-003-T01', {
      title: 'Broken record step',
      effort: effort({ agentHours: 1 }),
    }),
  });
  build(root, 'index.db', 'alpha', repo);
  const { tables } = JSON.parse(dump(root, 'index.db'));
  const next = tables.records.find((r) => r.id === 'F-001').next;
  assert.match(next, /F-001-T02 waits on B-003-T01/);
  assert.match(next, /B-003 fails the record check/);
  assert.doesNotMatch(next, /\(Planned\)/);
});

// Review of #495: a closed step that waited on a failing record's step does not make its record wait, and two waiting
// steps of one record are both named.
test('B-155: only open waiting steps are named, every one of them', (t) => {
  const root = temp(t),
    repo = join(root, 'alpha');
  const broken = (id) => ({
    [`docs/work/records/${id}.md`]: `### ${id}\n\n**Invented broken record**\n\nNo summary table.\n`,
    [`docs/work/tasks/${id}-T01.json`]: task(`${id}-T01`, { title: 'Broken', effort: effort({ agentHours: 1 }) }),
  });
  const base = {
    ...sourceOwned,
    ...broken('B-003'),
    ...broken('B-004'),
    'docs/work/tasks/F-001-T01.json': task('F-001-T01', {
      ...sourceOwned['docs/work/tasks/F-001-T01.json'],
      dependsOn: ['B-003-T01'],
    }),
  };
  repository(repo, base);
  build(root, 'index.db', 'alpha', repo);
  const next = () => JSON.parse(dump(root, 'index.db')).tables.records.find((r) => r.id === 'F-001').next;
  assert.doesNotMatch(next(), /waits on/, 'a closed step waits on nothing');
  repository(join(root, 'beta'), {
    ...base,
    'docs/work/tasks/F-001-T02.json': task('F-001-T02', {
      ...sourceOwned['docs/work/tasks/F-001-T02.json'],
      dependsOn: ['B-003-T01', 'B-004-T01'],
    }),
  });
  build(root, 'beta.db', 'beta', join(root, 'beta'));
  const both = JSON.parse(dump(root, 'beta.db')).tables.records.find((r) => r.id === 'F-001').next;
  assert.match(both, /F-001-T02 waits on B-003-T01, B-004-T01; B-003, B-004 fail the record check/);
  assert.doesNotMatch(both, /F-001-T01 waits/);
});

// B-195-T01: a bad note fragment (a misnamed file, a subfolder, a link renderLedger cannot relocate) fails the record
// check of its record only: that record is a problem row naming its file and the note, and the repository's other
// records and steps stay in the index.
const noteRecord = {
  'docs/work/records/B-003.json': {
    version: 1,
    id: 'B-003',
    kind: 'bug',
    title: 'Invented record with a bad note',
    priority: 'P2',
    opened: '2026-11-26',
    reviewed: '2026-11-26',
  },
  'docs/work/records/B-003.md': '# B-003\n\n## Issue\n\nAn issue.\n\n## Reproduce\n\nSteps.\n\n## Check\n\nA check.\n',
  'docs/work/tasks/B-003-T01.json': task('B-003-T01', { title: 'Bad note step', effort: effort({ agentHours: 1 }) }),
};
for (const [name, path, content] of [
  ['a misnamed note file', 'docs/work/notes/B-003/Misnamed note.md', 'Misnamed.\n'],
  ['a subfolder named like a note', 'docs/work/notes/B-003/2026-12-15-0800-folder.md/2026-12-15-inner.md', 'Inner.\n'],
  ['a link that cannot be relocated', 'docs/work/notes/B-003/2026-12-15-link.md', 'See [a](<a b.md>).\n'],
])
  test(`B-195: ${name} costs only its record; the rest of the repository stays`, (t) => {
    const root = temp(t),
      repo = join(root, 'alpha'),
      commit = repository(repo, { ...sourceOwned, ...noteRecord, [path]: content });
    build(root, 'index.db', 'alpha', repo);
    const { tables } = JSON.parse(dump(root, 'index.db'));
    const expected = expectedSourceOwned(commit).tables;
    assert.deepEqual(tables.records, expected.records);
    assert.deepEqual(tables.steps, expected.steps);
    assert.deepEqual(
      tables.problems.map((p) => p.file),
      ['docs/work/records/B-003.md'],
    );
    assert.match(tables.problems[0].message, /docs\/work\/notes\/B-003\//);
  });

// B-135-T01: a #N right after another repository's name ("NERV #404", "Harness #350", "nerv PR #405", "gauntlet-protocol
// #406", "nerv#974") is that repository's PR, not this one's; the names come from the caller (--others: the solution's
// other repositories). "#12", "PR #12", "Merged #59", "See #60", "F-002 #61", this repository's own name and a link to
// its PR still count (review of #457).
test('B-135: a #N after another repository name is not this repository PR', (t) => {
  const root = temp(t),
    repo = join(root, 'alpha'),
    field =
      'NERV #404, nerv#974 and Harness #350; nerv PR #405, gauntlet-protocol #406; PR #12, #56 and #57, Alpha #58, ' +
      'Merged #59, See #60, F-002 #61 ([#13](https://github.com/example/alpha/pull/13))';
  repository(repo, {
    ...sourceOwned,
    'docs/work/records/F-001.md': recordSource('F-001', 'Invented feature', 'Open', '🔶 P2', field),
  });
  build(root, 'index.db', 'alpha', repo, '--others', 'nerv,Harness,gauntlet-protocol,alpha');
  const { tables } = JSON.parse(dump(root, 'index.db'));
  assert.deepEqual(
    tables.prs
      .filter((p) => p.item === 'F-001')
      .map((p) => p.number)
      .sort((a, b) => a - b),
    [12, 13, 56, 57, 58, 59, 60, 61],
  );
});

test('F-110: an authored four-column backlog becomes rows', (t) => {
  const root = temp(t),
    repo = join(root, 'gamma'),
    commit = repository(repo, authored);
  build(root, 'index.db', 'gamma', repo);
  assert.deepEqual(JSON.parse(dump(root, 'index.db')), expectedAuthored(commit));
});

test('F-110: a second build of the same commit gives the same dump, and local changes are not read', (t) => {
  const root = temp(t),
    repo = join(root, 'alpha');
  repository(repo, sourceOwned);
  build(root, 'index.db', 'alpha', repo);
  const first = dump(root, 'index.db');
  put(repo, 'docs/work/records/B-002.md', recordSource('B-002', 'Edited, not committed', 'Open', '🔺 P1', '—'));
  build(root, 'index.db', 'alpha', repo);
  assert.equal(dump(root, 'index.db'), first);
  rmSync(join(root, 'index.db'));
  build(root, 'index.db', 'alpha', repo);
  assert.equal(dump(root, 'index.db'), first);
});

test('F-110: two repositories share one file; rebuilding one keeps the other', (t) => {
  const root = temp(t),
    alpha = join(root, 'alpha'),
    gamma = join(root, 'gamma');
  const a = repository(alpha, sourceOwned),
    g = repository(gamma, authored);
  build(root, 'index.db', 'alpha', alpha);
  build(root, 'index.db', 'gamma', gamma);
  build(root, 'index.db', 'alpha', alpha);
  const both = JSON.parse(dump(root, 'index.db')),
    one = expectedSourceOwned(a),
    two = expectedAuthored(g);
  for (const name of Object.keys(both.tables))
    assert.deepEqual(both.tables[name], [...one.tables[name], ...two.tables[name]], name);
});

test('F-110: an unknown layout is a problem row and no records', (t) => {
  const root = temp(t),
    repo = join(root, 'delta');
  repository(repo, { 'README.md': '# Delta\n\nNo backlog here.\n' });
  build(root, 'index.db', 'delta', repo);
  const { tables } = JSON.parse(dump(root, 'index.db'));
  assert.deepEqual(tables.records, []);
  assert.equal(tables.sources[0].layout, 'unknown');
  assert.equal(tables.problems.length, 1);
  assert.match(tables.problems[0].message, /unknown backlog layout/);
});

test('F-110: an unreadable ledger is a problem row naming its file', (t) => {
  const root = temp(t),
    repo = join(root, 'gamma');
  repository(repo, { 'docs/BACKLOG.md': '# Broken\n\n### F-009\n\nNo summary table.\n' });
  build(root, 'index.db', 'gamma', repo);
  const { tables } = JSON.parse(dump(root, 'index.db'));
  assert.deepEqual(tables.records, []);
  assert.equal(tables.problems.length, 1);
  assert.equal(tables.problems[0].file, 'docs/BACKLOG.md');
});

test('F-110: the command line refuses a malformed call', (t) => {
  const root = temp(t);
  for (const args of [
    [],
    ['build', '--db', 'x.db', '--repo', 'alpha'],
    ['build', '--db', 'x.db', '--repo', 'Alpha', '--source', '.'],
    ['build', '--db', 'x.db', '--repo', 'alpha', '--source', '.', '--remote', 'example/alpha@main'],
    ['dump'],
  ])
    assert.notEqual(run(root, ...args).status, 0, args.join(' '));
});

test('F-110: an unreadable repository is a problem row and replaces its earlier rows', (t) => {
  const root = temp(t),
    repo = join(root, 'alpha');
  repository(repo, sourceOwned);
  build(root, 'index.db', 'alpha', repo);
  rmSync(join(repo, '.git'), { recursive: true, force: true });
  build(root, 'index.db', 'alpha', repo);
  const { tables } = JSON.parse(dump(root, 'index.db'));
  assert.deepEqual(tables.records, []);
  assert.deepEqual(tables.steps, []);
  assert.equal(tables.sources.length, 1);
  assert.equal(tables.sources[0].layout, 'unreadable');
  assert.equal(tables.sources[0].commit_sha, null);
  assert.equal(tables.problems.length, 1);
  build(root, 'index.db', 'alpha', join(root, 'missing'));
  assert.equal(JSON.parse(dump(root, 'index.db')).tables.problems.length, 1);
});

test('F-110: importing the tool runs nothing, whatever the command line names', (t) => {
  const root = temp(t);
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(tool)})`, 'x'], {
    cwd: root,
    env,
    encoding: 'utf8',
  });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, '');
});

test('F-110: dump reads a file without changing it', (t) => {
  const root = temp(t),
    repo = join(root, 'gamma');
  repository(repo, authored);
  build(root, 'index.db', 'gamma', repo);
  const before = readFileSync(join(root, 'index.db'));
  dump(root, 'index.db');
  assert.deepEqual(readFileSync(join(root, 'index.db')), before);
  writeFileSync(join(root, 'other.db'), '');
  assert.notEqual(run(root, 'dump', '--db', 'other.db').status, 0);
  assert.equal(readFileSync(join(root, 'other.db'), 'utf8'), '');
});

// F-110-T03: a remote build on a fake GitHub client. The fake serves the routes a test gives it and logs each request
// with its Authorization header; anything else is a 404.
function fakeGitHub(root, routes) {
  const log = join(root, 'requests.log'),
    preload = join(root, 'fake-github.mjs');
  writeFileSync(join(root, 'routes.json'), JSON.stringify(routes));
  writeFileSync(
    preload,
    `import { readFileSync, appendFileSync } from 'node:fs';
const routes = JSON.parse(readFileSync(${JSON.stringify(join(root, 'routes.json'))}, 'utf8'));
globalThis.fetch = async (url, init = {}) => {
  const headers = new Headers(init.headers);
  appendFileSync(${JSON.stringify(log)}, JSON.stringify({ url: String(url), auth: headers.get('authorization') }) + '\\n');
  const r = routes[String(url)];
  if (!r) return new Response('{}', { status: 404 });
  if (r.file) return new Response(readFileSync(r.file), { status: 200 });
  return new Response(JSON.stringify(r.json ?? {}), { status: r.status ?? 200 });
};
`,
  );
  return { preload, requests: () => readFileSync(log, 'utf8').trim().split('\n').map(JSON.parse) };
}
const api = 'https://api.github.com/repos/example/alpha';
function remoteFixture(root) {
  const repo = join(root, 'alpha'),
    commit = repository(repo, sourceOwned),
    tarball = join(root, 'alpha.tar.gz');
  execFileSync('git', [
    '-C',
    repo,
    'archive',
    '--format=tar.gz',
    `--prefix=example-alpha-${commit.slice(0, 7)}/`,
    '-o',
    tarball,
    commit,
  ]);
  const head = 'c'.repeat(40);
  const routes = {
    [`${api}/commits/main`]: { json: { sha: commit } },
    [`${api}/tarball/${commit}`]: { file: tarball },
    [`${api}/pulls/12`]: {
      json: { number: 12, state: 'closed', merged_at: '2026-11-20T10:00:00Z', head: { sha: head } },
    },
    [`${api}/commits/${head}/check-runs?per_page=100`]: {
      json: {
        total_count: 2,
        check_runs: [
          { status: 'completed', conclusion: 'success' },
          { status: 'completed', conclusion: 'skipped' },
        ],
      },
    },
  };
  return { repo, commit, routes };
}
const remoteRun = (root, preload, extraEnv, ...args) =>
  spawnSync(process.execPath, ['--import', preload, tool, ...args], {
    cwd: root,
    env: { ...env, ...extraEnv },
    encoding: 'utf8',
  });

test('F-110-T03: a remote build gives the local dump plus PR state, merge time and CI', (t) => {
  const root = temp(t),
    { repo, commit, routes } = remoteFixture(root),
    fake = fakeGitHub(root, routes);
  build(root, 'local.db', 'alpha', repo);
  const r = remoteRun(
    root,
    fake.preload,
    { GH_TOKEN: 'fixture-token' },
    'build',
    '--db',
    'remote.db',
    '--repo',
    'alpha',
    '--remote',
    'example/alpha@main',
  );
  assert.equal(r.status, 0, r.stderr);
  const expected = expectedSourceOwned(commit);
  for (const row of expected.tables.prs)
    Object.assign(row, { state: 'merged', merged_at: '2026-11-20T10:00:00Z', ci: 'success' });
  assert.deepEqual(JSON.parse(dump(root, 'remote.db')), expected);
  const local = JSON.parse(dump(root, 'local.db'));
  for (const name of ['sources', 'records', 'steps', 'depends_on', 'problems'])
    assert.deepEqual(JSON.parse(dump(root, 'remote.db')).tables[name], local.tables[name], name);
  assert.ok(fake.requests().every((q) => q.auth === 'Bearer fixture-token'));
});

test('F-110-T03: the token comes from GITHUB_TOKEN too; without one, an unreadable PR is a problem row', (t) => {
  const root = temp(t),
    { routes } = remoteFixture(root);
  let fake = fakeGitHub(root, routes);
  let r = remoteRun(
    root,
    fake.preload,
    { GITHUB_TOKEN: 'other-token' },
    'build',
    '--db',
    'a.db',
    '--repo',
    'alpha',
    '--remote',
    'example/alpha@main',
  );
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fake.requests().every((q) => q.auth === 'Bearer other-token'));
  delete routes[`${api}/pulls/12`];
  rmSync(join(root, 'requests.log'));
  fake = fakeGitHub(root, routes);
  r = remoteRun(root, fake.preload, {}, 'build', '--db', 'b.db', '--repo', 'alpha', '--remote', 'example/alpha@main');
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fake.requests().every((q) => q.auth === null));
  const { tables } = JSON.parse(dump(root, 'b.db'));
  assert.equal(tables.records.length, 2);
  assert.ok(tables.prs.every((p) => p.state === null && p.ci === null));
  assert.equal(tables.problems.length, 1);
  assert.match(tables.problems[0].message, /#12/);
});

test('F-110-T03: an unreadable remote repository is a problem row, never no work', (t) => {
  const root = temp(t),
    fake = fakeGitHub(root, {});
  const r = remoteRun(
    root,
    fake.preload,
    {},
    'build',
    '--db',
    'x.db',
    '--repo',
    'alpha',
    '--remote',
    'example/alpha@main',
  );
  assert.equal(r.status, 0, r.stderr);
  const { tables } = JSON.parse(dump(root, 'x.db'));
  assert.deepEqual(tables.records, []);
  assert.equal(tables.sources[0].layout, 'unreadable');
  assert.equal(tables.sources[0].owner_name, 'example/alpha');
  assert.equal(tables.problems.length, 1);
  for (const bad of ['example/alpha', 'example@main', '../x/y@main'])
    assert.notEqual(
      remoteRun(root, fake.preload, {}, 'build', '--db', 'y.db', '--repo', 'alpha', '--remote', bad).status,
      0,
      bad,
    );
});

test('F-110-T03: a symlink in the snapshot is not followed', (t) => {
  const root = temp(t),
    outside = join(root, 'outside.md');
  writeFileSync(outside, authored['docs/BACKLOG.md'].replace('Invented crash', 'Outside the repository'));
  const repo = join(root, 'gamma');
  mkdirSync(join(repo, 'docs'), { recursive: true });
  symlinkSync(outside, join(repo, 'docs/BACKLOG.md'));
  repository(repo, { 'README.md': '# Gamma\n' });
  build(root, 'index.db', 'gamma', repo);
  const { tables } = JSON.parse(dump(root, 'index.db'));
  assert.deepEqual(tables.records, []);
  assert.ok(tables.problems.some((p) => p.file === 'docs/BACKLOG.md' && /symlink/.test(p.message)));
});

test('F-110-T03: a symlinked directory is removed unread and the rest is still read', (t) => {
  const root = temp(t),
    outside = join(root, 'outside');
  mkdirSync(outside);
  writeFileSync(join(outside, 'secret.md'), 'not read');
  const repo = join(root, 'gamma');
  mkdirSync(repo, { recursive: true });
  symlinkSync(outside, join(repo, 'ext'));
  symlinkSync('docs', join(repo, 'inner'));
  const commit = repository(repo, authored);
  build(root, 'index.db', 'gamma', repo);
  const { tables } = JSON.parse(dump(root, 'index.db'));
  assert.deepEqual(tables.records, expectedAuthored(commit).tables.records);
  assert.deepEqual(
    tables.problems.map((p) => p.file),
    ['ext', 'inner'],
  );
});

test('F-110-T03: CI reads every page of check runs', (t) => {
  const root = temp(t),
    { routes } = remoteFixture(root);
  const head = 'c'.repeat(40);
  routes[`${api}/commits/${head}/check-runs?per_page=100`] = {
    json: { total_count: 101, check_runs: Array(100).fill({ status: 'completed', conclusion: 'success' }) },
  };
  routes[`${api}/commits/${head}/check-runs?per_page=100&page=2`] = {
    json: { total_count: 101, check_runs: [{ status: 'completed', conclusion: 'failure' }] },
  };
  const fake = fakeGitHub(root, routes);
  const r = remoteRun(
    root,
    fake.preload,
    {},
    'build',
    '--db',
    'x.db',
    '--repo',
    'alpha',
    '--remote',
    'example/alpha@main',
  );
  assert.equal(r.status, 0, r.stderr);
  assert.ok(JSON.parse(dump(root, 'x.db')).tables.prs.every((p) => p.ci === 'failure'));
});

test('F-125-T03: a record kept as JSON plus prose gives the same rows as its Markdown form', (t) => {
  const root = temp(t),
    repo = join(root, 'alpha'),
    files = { ...sourceOwned };
  files['docs/work/records/B-002.json'] = {
    version: 1,
    id: 'B-002',
    kind: 'bug',
    title: 'Invented bug',
    priority: 'P1',
    opened: '2026-11-26',
    reviewed: '2026-11-26',
  };
  files['docs/work/records/B-002.md'] =
    '# B-002\n\n## Issue\n\nAn issue.\n\n## Reproduce\n\nSteps.\n\n## Check\n\nA check.\n';
  const commit = repository(repo, files);
  build(root, 'index.db', 'alpha', repo);
  assert.deepEqual(JSON.parse(dump(root, 'index.db')), expectedSourceOwned(commit));
});

// B-168: tar may stop reading at the end-of-archive marker (bsdtar 3.5); an archive piped to it then fails with EPIPE
// when node still writes the padding after it. An archive followed by 8 MB of zeros unpacks.
test('B-168: an archive with 8 MB of padding after its end unpacks', async (t) => {
  const { extract } = await import('../core/tools/backlog-index.mjs');
  const root = temp(t);
  mkdirSync(join(root, 'src'));
  writeFileSync(join(root, 'src', 'a.txt'), 'invented\n');
  const tar = execFileSync('tar', ['-c', '-C', join(root, 'src'), 'a.txt']);
  const out = join(root, 'out');
  mkdirSync(out);
  for (let n = 0; n < 5; n++) extract(Buffer.concat([tar, Buffer.alloc(8 * 1024 * 1024)]), out);
  assert.equal(readFileSync(join(out, 'a.txt'), 'utf8'), 'invented\n');
});
