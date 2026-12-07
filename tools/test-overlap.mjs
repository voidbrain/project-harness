// F-129-T01: check:overlap lists open steps that look alike (title, goal and acceptance, after stop words) until a
// `relates` note on either settles the pair; `supersedes` asks that the other step be closed or rewritten. Invented steps.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';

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
const CARD_AGAIN = step(
  'F-002-T01',
  'Step card in five sizes for graph, Gantt and calendar',
  'Draw each step with one shared card component in the graph, the Gantt and the calendar',
  ['A step card renders in five sizes', 'Graph, Gantt and calendar draw through the card'],
);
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
  const r = run(project(t, [CARD, CARD_AGAIN, BACKUP]), '--all');
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /F-001-T01 and F-002-T01 look alike/);
  assert.doesNotMatch(r.stdout, /F-003-T01/);
});

test('F-129-T01: a relates note on either step settles the pair', (t) => {
  for (const [a, b] of [
    [{ ...CARD, relates: [{ step: 'F-002-T01', kind: 'distinct', why: 'One draws, the other plans' }] }, CARD_AGAIN],
    [CARD, { ...CARD_AGAIN, relates: [{ step: 'F-001-T01', kind: 'overlaps', why: 'Merged into one later' }] }],
  ]) {
    const r = run(project(t, [a, b, BACKUP]), '--all');
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.doesNotMatch(r.stdout, /look alike/);
  }
});

test('F-129-T01: supersedes asks that the other step be closed or rewritten', (t) => {
  const newer = {
    ...CARD_AGAIN,
    relates: [{ step: 'F-001-T01', kind: 'supersedes', why: 'The shared card replaces it' }],
  };
  const open = run(project(t, [CARD, newer]), '--all');
  assert.equal(open.status, 1);
  assert.match(open.stdout, /F-002-T01 supersedes F-001-T01, still open: close it or rewrite it/);
  const closed = run(project(t, [{ ...CARD, status: 'closed' }, newer]), '--all');
  assert.equal(closed.status, 0, closed.stdout);
});

test('F-129-T01: verified and closed steps are history and never compared', (t) => {
  const r = run(project(t, [{ ...CARD, status: 'verified' }, CARD_AGAIN]), '--all');
  assert.equal(r.status, 0, r.stdout);
});

test('F-129-T01: by default only steps added or changed since the base are compared, with every open step', (t) => {
  const old = { ...BACKUP, id: 'F-004-T01', parent: 'F-004' };
  const root = project(t, [CARD, BACKUP, old]);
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
  // The threshold comes from .harness.json.
  writeFileSync(
    join(root, '.harness.json'),
    JSON.stringify({ workItems: { tasks: 'docs/work/tasks' }, overlap: { threshold: 0.99 } }),
  );
  assert.equal(run(root, '--base', 'main').status, 0);
});
