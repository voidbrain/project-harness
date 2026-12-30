// F-173-T56: a bug record names its kind from one shared list of causes; `new.mjs record B` proposes the kind and shows
// the earlier records of that kind with their repairs. The projects and faults here are invented.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { LIVE, writeRecords } from './fixture-records.mjs';

const repo = process.cwd();
const node = (root, ...args) => spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8' });

// A copy of this repository with the template's new.mjs and fault kinds, on Markdown records only.
function copy(t) {
  const root = mkdtempSync(join(tmpdir(), 'harness kinds '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const f of execFileSync('git', ['ls-files'], { cwd: repo, encoding: 'utf8' }).split('\n').filter(Boolean)) {
    if (LIVE.test(f)) continue;
    mkdirSync(dirname(join(root, f)), { recursive: true });
    copyFileSync(join(repo, f), join(root, f));
  }
  writeRecords(root);
  copyFileSync(join(repo, 'core/tools/new.mjs'), join(root, 'tools/new.mjs'));
  copyFileSync(join(repo, 'core/tools/fault-kinds.json'), join(root, 'tools/fault-kinds.json'));
  const harness = JSON.parse(readFileSync(join(root, '.harness.json'), 'utf8'));
  delete harness.workItems.categoryRequired;
  writeFileSync(join(root, '.harness.json'), JSON.stringify(harness, null, 2) + '\n');
  for (const dir of ['docs/work/records', 'docs/work/tasks'])
    for (const f of readdirSync(join(root, dir))) if (/^[BF]-\d{3}/.test(f)) rmSync(join(root, dir, f));
  rmSync(join(root, 'docs/work/notes'), { recursive: true, force: true });
  return root; // no git: new.mjs takes its next ID from the files alone
}
const bug = (root, issue, ...more) =>
  node(
    root,
    'tools/new.mjs',
    'record',
    'B',
    '--title',
    'Invented fault',
    '--issue',
    issue,
    '--reproduce',
    'Run it.',
    '--check',
    'It no longer happens.',
    '--area',
    'rules-enforced',
    ...more,
  );

test('the kinds are data in one file: unique ids, each with a label and signs', () => {
  const { kinds } = JSON.parse(readFileSync(join(repo, 'core/tools/fault-kinds.json'), 'utf8'));
  assert.ok(kinds.length >= 5);
  assert.equal(new Set(kinds.map((k) => k.id)).size, kinds.length);
  for (const k of kinds) {
    assert.match(k.id, /^[a-z]+(-[a-z]+)*$/);
    assert.ok(k.label && Array.isArray(k.signs) && k.signs.length, k.id);
  }
});

test('a bug record with a listed kind carries it; an unlisted kind is refused with the list', (t) => {
  const root = copy(t);
  const { kinds } = JSON.parse(readFileSync(join(root, 'tools/fault-kinds.json'), 'utf8'));
  const made = bug(root, 'The orchard planner drops a row.', '--kind', kinds[0].id);
  assert.equal(made.status, 0, made.stderr);
  const id = /Wrote (B-\d{3})/.exec(made.stdout)[1];
  assert.match(readFileSync(join(root, 'docs/work/records', id + '.md'), 'utf8'), new RegExp(`Kind: ${kinds[0].id}`));
  const refused = bug(root, 'The orchard planner drops a row.', '--kind', 'no-such-kind');
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /fault-kinds\.json/);
  assert.match(refused.stderr, new RegExp(kinds[0].id));
});

test('without --kind the record proposes a kind from the issue and still writes', (t) => {
  const root = copy(t);
  const { kinds } = JSON.parse(readFileSync(join(root, 'tools/fault-kinds.json'), 'utf8'));
  const k = kinds[1];
  const made = bug(root, `The harbour tally shows a ${k.signs[0]} again.`);
  assert.equal(made.status, 0, made.stderr);
  assert.match(made.stdout, new RegExp(`Proposed kind: ${k.id}`));
});

test('the earlier records of the kind are shown with their repairs', (t) => {
  const root = copy(t);
  const { kinds } = JSON.parse(readFileSync(join(root, 'tools/fault-kinds.json'), 'utf8'));
  const kind = kinds[0].id;
  const first = bug(
    root,
    'The lighthouse log repeats a day.',
    '--kind',
    kind,
    '--next',
    'repaired by pinning the clock.',
  );
  assert.equal(first.status, 0, first.stderr);
  const firstId = /Wrote (B-\d{3})/.exec(first.stdout)[1];
  const second = bug(root, 'The kiln schedule repeats an hour.', '--kind', kind);
  assert.equal(second.status, 0, second.stderr);
  assert.match(second.stdout, new RegExp(`Earlier ${kind} records`));
  assert.match(second.stdout, new RegExp(`${firstId}.*pinning the clock`));
});
