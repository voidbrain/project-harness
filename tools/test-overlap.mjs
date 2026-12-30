// F-129-T01 (owner 2026-12-07 chose "show neighbours"): check:overlap shows each added or reworded step's nearest open
// steps to read, and fails only on a near-copy no `relates` note settles and on a `supersedes` whose old step is still
// open. Invented steps.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { existingTools } from '../core/tools/overlap.mjs';

const tool = join(process.cwd(), 'core/tools/overlap.mjs');
const step = (id, title, goal, acceptance, more = {}) => ({
  version: 1,
  id,
  parent: id.slice(0, 5),
  title,
  goal,
  status: 'planned',
  acceptance,
  ...more,
});
const CARD = step(
  'F-001-T01',
  'One step card drawn in five sizes',
  'The graph, the Gantt and the calendar draw each step with one shared card component',
  ['bx-step-card renders a step in five sizes', 'The graph, Gantt and calendar use the card'],
);
// A near-copy: the same step written again.
const CARD_AGAIN = step('F-002-T01', 'One step card drawn in five sizes', CARD.goal, [
  'bx-step-card renders a step in five sizes',
  'The graph, Gantt and calendar use the card',
]);
// The same idea in other words: not a near-copy, but the nearest open step to read.
const REWORDED = step(
  'F-005-T01',
  'Every view draws a work item through a single tile',
  'Timeline bars, calendar blocks and graph boxes become one tile component in several sizes',
  ['One tile, several sizes', 'The calendar and the graph use the tile'],
);
const FILLER = [
  step('F-006-T01', 'Translate the settings page', 'Italian labels for every setting', [
    'Each label has an Italian text',
  ]),
  step('F-007-T01', 'Retry a failed upload', 'An upload that fails is tried again three times', [
    'Three retries, then an error',
  ]),
  step('F-008-T01', 'Export the ledger as CSV', 'The owner downloads the ledger', [
    'A CSV file with one row per entry',
  ]),
];
const BACKUP = step('F-003-T01', 'Rotate the backup keys', 'Old keys stop working after a week', [
  'A key older than seven days is refused',
]);

function project(t, steps, harness = {}) {
  const root = mkdtempSync(join(tmpdir(), 'harness overlap '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'tools'), { recursive: true });
  mkdirSync(join(root, 'docs/work/tasks'), { recursive: true });
  copyFileSync(tool, join(root, 'tools/overlap.mjs'));
  writeFileSync(join(root, '.harness.json'), JSON.stringify({ workItems: { tasks: 'docs/work/tasks' }, ...harness }));
  for (const s of steps) writeFileSync(join(root, `docs/work/tasks/${s.id}.json`), JSON.stringify(s));
  return root;
}
const run = (root, ...args) =>
  spawnSync(process.execPath, ['tools/overlap.mjs', ...args], { cwd: root, encoding: 'utf8' });

test('F-129-T01: a duplicate is caught with both IDs; an unrelated step is not', (t) => {
  const r = run(project(t, [CARD, CARD_AGAIN, BACKUP, ...FILLER]), '--all');
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /F-001-T01 and F-002-T01 look alike/);
  assert.doesNotMatch(r.stdout, /F-003-T01/);
});

test('F-129-T01: a relates note on either step settles the pair', (t) => {
  for (const [a, b] of [
    [{ ...CARD, relates: [{ step: 'F-002-T01', kind: 'distinct', why: 'One draws, the other plans' }] }, CARD_AGAIN],
    [CARD, { ...CARD_AGAIN, relates: [{ step: 'F-001-T01', kind: 'overlaps', why: 'Merged into one later' }] }],
  ]) {
    const r = run(project(t, [a, b, BACKUP, ...FILLER]), '--all');
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.doesNotMatch(r.stdout, /look alike/);
  }
});

test('F-129-T01: supersedes asks that the other step be closed or rewritten', (t) => {
  const newer = {
    ...CARD_AGAIN,
    relates: [{ step: 'F-001-T01', kind: 'supersedes', why: 'The shared card replaces it' }],
  };
  const open = run(project(t, [CARD, newer, ...FILLER]), '--all');
  assert.equal(open.status, 1);
  assert.match(open.stdout, /F-002-T01 supersedes F-001-T01, still open: close it or rewrite it/);
  const closed = run(project(t, [{ ...CARD, status: 'closed' }, newer, ...FILLER]), '--all');
  assert.equal(closed.status, 0, closed.stdout);
});

test('F-129-T01: verified and closed steps are history and never compared', (t) => {
  const r = run(project(t, [{ ...CARD, status: 'verified' }, CARD_AGAIN, ...FILLER]), '--all');
  assert.equal(r.status, 0, r.stdout);
});

test('F-129-T01: by default only steps added or changed since the base are compared, with every open step', (t) => {
  const old = { ...BACKUP, id: 'F-004-T01', parent: 'F-004' };
  const root = project(t, [CARD, BACKUP, old, ...FILLER]);
  const git = (...a) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...a], { cwd: root });
  git('init', '-q', '-b', 'main');
  git('add', '-A');
  git('commit', '-qm', 'base');
  // F-003-T01 and F-004-T01 already look alike on the base: not this branch's business.
  assert.equal(run(root, '--base', 'main').status, 0);
  git('switch', '-q', '-c', 'feature');
  writeFileSync(join(root, 'docs/work/tasks/F-002-T01.json'), JSON.stringify(CARD_AGAIN));
  git('add', '-A');
  git('commit', '-qm', 'add');
  const r = run(root, '--base', 'main');
  assert.equal(r.status, 1);
  assert.match(r.stdout, /F-001-T01 and F-002-T01 look alike/);
  assert.doesNotMatch(r.stdout, /F-004-T01/);
});

test('F-129-T01: a duplicate in other words is shown among the nearest steps to read, and does not fail', (t) => {
  const root = project(t, [CARD, BACKUP, ...FILLER]);
  const git = (...a) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...a], { cwd: root });
  git('init', '-q', '-b', 'main');
  git('add', '-A');
  git('commit', '-qm', 'base');
  git('switch', '-q', '-c', 'feature');
  writeFileSync(join(root, 'docs/work/tasks/F-005-T01.json'), JSON.stringify(REWORDED));
  git('add', '-A');
  git('commit', '-qm', 'add');
  const r = run(root, '--base', 'main');
  assert.equal(r.status, 0, r.stdout);
  const shown = r.stdout.split('\n');
  const at = shown.findIndex((l) => l.includes('F-005-T01 "Every view draws'));
  assert.ok(at >= 0, r.stdout);
  assert.match(
    shown[at + 1],
    /^ {2}F-001-T01 {2}0\.\d\d {2}One step card drawn in five sizes$/,
    'the card step is nearest',
  );
  // The threshold comes from .harness.json: set low, the reworded duplicate fails too.
  writeFileSync(
    join(root, '.harness.json'),
    JSON.stringify({ workItems: { tasks: 'docs/work/tasks' }, overlap: { threshold: 0.05 } }),
  );
  assert.equal(run(root, '--base', 'main').status, 1);
  writeFileSync(join(root, '.harness.json'), JSON.stringify({ workItems: { tasks: 'docs/work/tasks' } }));
  // A status edit is not a rewording: nothing to read.
  git('switch', '-q', '-c', 'status');
  writeFileSync(join(root, 'docs/work/tasks/F-005-T01.json'), JSON.stringify({ ...REWORDED, status: 'implemented' }));
  git('add', '-A');
  git('commit', '-qm', 'status');
  assert.doesNotMatch(run(root, '--base', 'feature').stdout, /nearest/);
});

// F-173-T19: the coordinator's live index (a backlog-index sqlite file) holds the other repositories' steps.
function indexWith(root, rows) {
  const d = new DatabaseSync(join(root, 'index.db'));
  d.exec('CREATE TABLE steps (repo, id, parent, title, status)');
  for (const r of rows)
    d.prepare('INSERT INTO steps (repo, id, parent, title, status) VALUES (?, ?, ?, ?, ?)').run(
      r.repo,
      r.id,
      r.id.slice(0, 5),
      r.title,
      r.status ?? 'planned',
    );
  d.close();
}
const CLIENT = { solution: { role: 'component', id: 'client' }, overlap: { index: 'index.db' } };

test('F-173-T19: a near-copy of an open step in another repository is found through the coordinator index', (t) => {
  const root = project(t, [CARD, BACKUP, ...FILLER], CLIENT);
  indexWith(root, [
    { repo: 'api', id: 'F-009-T01', title: CARD.title },
    { repo: 'api', id: 'F-010-T01', title: CARD.title, status: 'closed' },
    { repo: 'client', id: 'F-011-T01', title: CARD.title },
  ]);
  const r = run(root, '--all');
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /F-001-T01 and api:F-009-T01 look alike/);
  assert.doesNotMatch(r.stdout, /F-010-T01/, 'a closed step is history');
  assert.doesNotMatch(r.stdout, /F-011-T01/, 'this repository is read from its own files');
});

test('F-173-T19: a project that does not name itself is known by its origin; an unknown one is said, not compared', (t) => {
  const root = project(t, [CARD, BACKUP, ...FILLER], { overlap: CLIENT.overlap });
  indexWith(root, [
    { repo: 'api', id: 'F-009-T01', title: CARD.title },
    { repo: 'client', id: 'F-011-T01', title: CARD.title },
  ]);
  execFileSync('git', ['init', '-q'], { cwd: root });
  assert.match(run(root, '--all').stdout, /not read: the index does not name this repository/);
  execFileSync('git', ['remote', 'add', 'origin', 'https://example.test/someone/Client.git'], { cwd: root });
  const r = run(root, '--all');
  assert.match(r.stdout, /F-001-T01 and api:F-009-T01 look alike/);
  assert.doesNotMatch(r.stdout, /F-011-T01/);
});

test('F-173-T19: without the index the check says the other repositories were not read, and passes', (t) => {
  const missing = run(project(t, [CARD, ...FILLER], CLIENT), '--all');
  assert.equal(missing.status, 0, missing.stdout);
  assert.match(
    missing.stdout,
    /other repositories' backlogs are not read: the coordinator's index is not at index\.db/,
  );
  const unset = run(project(t, [CARD, ...FILLER], { solution: CLIENT.solution }), '--all');
  assert.equal(unset.status, 0, unset.stdout);
  assert.match(unset.stdout, /other repositories' backlogs are not read: overlap\.index in \.harness\.json is not set/);
  assert.doesNotMatch(run(project(t, [CARD, ...FILLER]), '--all').stdout, /other repositories/, 'no solution, no line');
});

test('F-129-T01 review: an unreadable base warns and passes; a malformed step file is skipped', (t) => {
  // No git at all: the branch's own steps cannot be told apart, so nothing fails.
  const r = run(project(t, [CARD, CARD_AGAIN, ...FILLER]));
  assert.equal(r.status, 0, r.stdout);
  assert.match(
    r.stdout,
    /origin\/main is not readable here: fetch it \(CI: fetch-depth 0\) to check this branch's steps/,
  );
  const root = project(t, [CARD, CARD_AGAIN, ...FILLER]);
  writeFileSync(join(root, 'docs/work/tasks/F-009-T01.json'), '{');
  const all = run(root, '--all');
  assert.equal(all.status, 1, all.stderr);
  assert.match(all.stdout, /F-001-T01 and F-002-T01 look alike/);
  assert.match(all.stdout, /F-009-T01\.json is not valid JSON; skipped \(check:work reports it\)/);
});

// F-173-T21: a new step or record shows the scripts and skills that may already do it, before another is written.
test('new.mjs names the existing scripts, skills and agents a new step may repeat (F-173-T21)', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'existing-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'tools'));
  mkdirSync(join(root, '.claude/skills/tidy'), { recursive: true });
  writeFileSync(join(root, 'package.json'), JSON.stringify({ scripts: { 'check:names': 'node tools/names.mjs' } }));
  writeFileSync(join(root, 'tools/names.mjs'), '// Rename every invented widget to its sorted name.\n');
  writeFileSync(join(root, 'tools/test-names.mjs'), '// Rename widget tests.\n');
  writeFileSync(
    join(root, '.claude/skills/tidy/SKILL.md'),
    '---\nname: tidy\ndescription: Rename invented widget files by hand.\n---\n',
  );
  mkdirSync(join(root, '.claude/agents'), { recursive: true });
  writeFileSync(
    join(root, '.claude/agents/reader.md'),
    '---\nname: reader\ndescription: Reads a printed letter.\n---\n',
  );
  const names = (text) => existingTools(root, text).map((x) => x.name);
  assert.deepEqual(names('Rename the invented widget names').sort(), [
    '.claude/skills/tidy/SKILL.md',
    'tools/names.mjs',
  ]);
  assert.deepEqual(names('A letter that is printed'), ['.claude/agents/reader.md']);
  assert.deepEqual(names('Publish the release notes'), [], 'nothing here does that');
  assert.deepEqual(names('Rename the release notes on the public page of the shop'), [], 'one shared word is no match');
});
