// F-173-T55: the pull request of a repair is refused without its eight lines (docs/agents/repairs.md).
// Everything here is invented. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pullProblems } from '../core/tools/check-pr-record.mjs';
import { pr } from '../core/tools/new.mjs';
import { env, write } from './merge-train-fixture.mjs';

const lines = `- Trouble: The shop total showed the price twice for a basket of two.
- Who handles it: the cart owner role; the release lead role takes over when it does not move in two days.
- Cause: Measured: the basket sums its rows and then the discount rows again (cart.total, line 40).
- Repair: The total sums rows once; the test covers a basket of one, two and none.
- If it fails: Revert the commit; stop after 2 tries; the release lead role is told.
- Proof: In the pull request: the cart owner role runs the real basket by Friday.
- Looked for elsewhere: Searched the orders code for the same sum: 3 places found, all repaired here.
- Kept away by: a check: check-totals refuses a sum that counts a row twice.`;

const code = [{ path: 'src/cart.js', lines: 20 }];
const ask = (more = {}) =>
  pullProblems({
    pull: { base: { ref: 'main' }, head: { ref: 'fix/total' }, body: '', ...more.pull },
    stamp: { defaultBranch: 'main', version: '1.0.0', ...more.stamp },
    changed: more.changed ?? code,
    said: more.said ?? '',
    reconciles: more.reconciles ?? false,
    finishesB: 'finishesB' in more ? more.finishesB : false,
    known: 'known' in more ? more.known : '',
  }).join('\n');

test('a change with all eight lines in its description passes', () => {
  assert.equal(ask({ pull: { body: lines } }), '');
});

test('the lines may stand in a record the branch adds', () => {
  assert.equal(ask({ said: lines }), '');
});

test('a change with no lines is refused, naming each missing line', () => {
  const r = ask();
  assert.match(r, /eight lines/);
  assert.match(r, /Trouble: line missing/);
  assert.match(r, /Kept away by: line missing/);
});

test('a line without what it asks is named', () => {
  assert.match(ask({ pull: { body: lines.replace('3 places found', 'some places') } }), /Looked for elsewhere: needs/);
});

test('"No repair: <what it is>" passes a change that repairs nothing', () => {
  assert.equal(ask({ pull: { body: 'No repair: a new option, nothing was broken.' } }), '');
});

test('"No repair" with nothing after it is no answer', () => {
  assert.match(ask({ pull: { body: 'No repair:' } }), /eight lines/);
});

test('"No repair" is refused when the branch finishes a B- step', () => {
  assert.match(ask({ pull: { body: 'No repair: a new option.' }, finishesB: true }), /B- step/);
  assert.equal(ask({ pull: { body: lines }, finishesB: true }), '');
});

test('a merge train, a move to another release, and a records-only change need none', () => {
  assert.equal(ask({ pull: { head: { ref: 'train/1-2' } } }), '');
  assert.equal(ask({ reconciles: true }), '');
  assert.equal(ask({ changed: [{ path: 'docs/work/tasks/F-1-T01.json', lines: 4 }] }), '');
});

test('a records-only change that finishes a B- step is asked', () => {
  const changed = [{ path: 'docs/work/tasks/B-5-T01.json', lines: 4 }];
  assert.match(ask({ changed, finishesB: true }), /eight lines/);
});

test('"No repair" in a comment, or as the form that nobody filled in, is no answer', () => {
  for (const body of ['<!-- No repair: a new option. -->', 'No repair: <what it is>'])
    assert.match(ask({ pull: { body } }), /eight lines/, body);
});

// ---------------------------------------------------------------- the check on a branch, as CI runs it
const STEP = 'docs/work/tasks/B-005-T01.json';
const bug = (more = {}) => ({
  version: 1,
  id: 'B-005-T01',
  parent: 'B-005',
  status: 'planned',
  acceptance: [],
  ...more,
});
const eight = lines.split('\n').map((l) => l.replace(/^- /, ''));
/** What the check says of a branch that writes `files` on a main that has `base`, with this commit message. */
const checked = (t, files, { base = {}, message = 'change', drop = [] } = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'repair-pull-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: dir, env, encoding: 'utf8' }).trim();
  write(dir, { '.harness.json': { version: '1.0.0' }, 'docs/work/records/F-001.md': 'In #42.\n', ...base });
  git('init', '-qb', 'main');
  git('add', '-A');
  git('commit', '-qm', 'main');
  const sha = git('rev-parse', 'HEAD');
  write(dir, files);
  for (const path of drop) rmSync(join(dir, path));
  git('add', '-A');
  git('commit', '-qm', message);
  const pull = { number: 42, body: null, base: { ref: 'main', sha }, head: { ref: 'fix/a' }, user: {} };
  write(dir, { 'event.json': { pull_request: pull } });
  const r = spawnSync(process.execPath, [resolve('core/tools/check-pr-record.mjs')], {
    cwd: dir,
    env: { ...env, GITHUB_EVENT_PATH: join(dir, 'event.json') },
    encoding: 'utf8',
  });
  return r.status === 0 ? '' : r.stderr;
};
const fix = { 'src/cart.js': 'sum once\n' };
const why = ['No repair: a duplicate of B-004, which has the fault.'];

test('the eight lines are found in a note, in a step and in a commit of the branch', (t) => {
  assert.match(checked(t, fix), /Trouble: line missing/);
  assert.equal(checked(t, fix, { message: `fix: once\n\n${lines}` }), '');
  assert.equal(checked(t, { ...fix, 'docs/work/notes/B-005/2026-01-02-0900-a.md': `${lines}\n` }), '');
  assert.equal(checked(t, { ...fix, [STEP]: bug({ acceptance: eight }) }), '', 'one line of the acceptance each');
  assert.equal(checked(t, { ...fix, [STEP]: bug({ acceptance: [eight.join(' ')] }) }), '', 'all in one line');
});

test('a B- step that becomes implemented, verified or closed is a repair that ends', (t) => {
  for (const status of ['implemented', 'verified', 'closed']) {
    const found = checked(
      t,
      { [STEP]: bug({ status }) },
      { base: { [STEP]: bug() }, message: 'x\n\nNo repair: a record.' },
    );
    assert.match(found, /B- step/, status);
  }
  assert.equal(checked(t, { [STEP]: bug({ status: 'ready' }) }, { base: { [STEP]: bug() } }), '');
  // a line written again, or a step of a feature, ends no repair
  const done = bug({ status: 'implemented' });
  assert.equal(checked(t, { [STEP]: { status: done.status, ...done } }, { base: { [STEP]: done } }), '');
  const f = 'docs/work/tasks/F-005-T01.json';
  assert.equal(checked(t, { [f]: bug({ id: 'F-005-T01', status: 'closed' }) }, { base: { [f]: bug() } }), '');
});

test('what the record of a finished B- step says already is not asked twice', (t) => {
  const built = bug({ status: 'implemented' });
  const base = { [STEP]: built, 'docs/work/notes/B-005/2026-01-02-0900-a.md': `${lines}\n` };
  assert.equal(checked(t, { ...fix, [STEP]: bug({ status: 'closed' }) }, { base }), '');
  const other = { [STEP]: built, 'docs/work/notes/B-006/2026-01-02-0900-a.md': `${lines}\n` };
  assert.match(checked(t, { ...fix, [STEP]: bug({ status: 'closed' }) }, { base: other }), /eight lines/);
});

test('a records-only change that closes what was finished before is no repair: its own pull request was asked', (t) => {
  for (const status of ['implemented', 'verified']) {
    const base = { [STEP]: bug({ status }) };
    assert.equal(checked(t, { [STEP]: bug({ status: 'closed' }) }, { base }), '', status);
    // with code beside it, it may be the repair itself
    assert.match(checked(t, { ...fix, [STEP]: bug({ status: 'closed' }) }, { base }), /eight lines/, status);
  }
  // one that goes from planned to closed was asked nowhere
  assert.match(checked(t, { [STEP]: bug({ status: 'closed' }) }, { base: { [STEP]: bug() } }), /eight lines/);
});

// F-174-T13 (from the reading of 18.6.0)
test('a B- step that leaves docs/work/tasks is read like one that closes; a renumbered step passes', (t) => {
  const away = (base, { files = {} } = {}) => checked(t, files, { base, drop: [STEP] });
  assert.match(away({ [STEP]: bug() }), /eight lines/, 'planned, then gone');
  assert.equal(away({ [STEP]: bug({ status: 'implemented' }) }), '', 'finished before: asked then');
  const note = { 'docs/work/notes/B-005/2026-01-02-0900-a.md': `${why[0]}\n` };
  assert.equal(away({ [STEP]: bug() }, { files: note }), '', 'it says why it never was built');
  const titled = bug({ title: 'The total shows the price twice' });
  const renumbered = { files: { 'docs/work/tasks/B-005-T02.json': { ...titled, id: 'B-005-T02' } } };
  assert.equal(away({ [STEP]: titled }, renumbered), '', 'renumbered');
});

test('"No repair" elsewhere in a pull request that has the eight lines is named, with the way out', () => {
  const found = ask({ pull: { body: `${lines}\nNo repair: a new option.` }, finishesB: true });
  assert.match(found, /eight lines.*also says "No repair/);
  assert.match(found, /take (?:it|that) out/);
  assert.doesNotMatch(found, /answer the eight lines, not/);
});

test('a B- step that was never built closes with the reason in its record', (t) => {
  assert.equal(checked(t, { [STEP]: bug({ status: 'closed', acceptance: why }) }, { base: { [STEP]: bug() } }), '');
  // one that was built is a repair
  const base = { [STEP]: bug({ status: 'implemented' }) };
  assert.match(checked(t, { ...fix, [STEP]: bug({ status: 'closed', acceptance: why }) }, { base }), /B- step/);
});

const old = { 'docs/work/notes/B-005/2026-01-02-0900-a.md': `${why[0]}\n` };

test('a B- step that closes together with code is a repair, whatever its record says', (t) => {
  const closed = { ...fix, [STEP]: bug({ status: 'closed', acceptance: why }) };
  assert.match(checked(t, closed, { base: { [STEP]: bug() } }), /B- step/, 'planned before');
  assert.match(checked(t, closed), /B- step/, 'new in this change');
  const silent = { ...fix, [STEP]: bug({ status: 'closed' }) };
  assert.match(checked(t, silent, { base: { [STEP]: bug(), ...old } }), /eight lines/, 'a note from before');
});

test('the reason of a step that was never built is read from this change and from its own record', (t) => {
  const closed = { [STEP]: bug({ status: 'closed' }) };
  assert.match(checked(t, closed, { base: { [STEP]: bug(), ...old } }), /eight lines/, 'a note from before');
  const kept = { [STEP]: bug({ status: 'closed', acceptance: [...why, 'Closed.'] }) };
  const before = { [STEP]: bug({ acceptance: why }) };
  assert.match(checked(t, kept, { base: before }), /eight lines/, 'a line that only moved');
  const other = { ...closed, 'docs/work/notes/B-006/2026-01-02-0900-a.md': `${why[0]}\n` };
  assert.match(checked(t, other, { base: { [STEP]: bug() } }), /B- step/, 'a note of another record');
  assert.equal(checked(t, { ...closed, ...old }, { base: { [STEP]: bug() } }), '', 'a note of this change');
  assert.equal(checked(t, { [STEP]: bug({ status: 'closed', acceptance: why }) }), '', 'a new step, records only');
});

test('an old reason in the record does not refuse the eight lines of a repair', (t) => {
  const files = { ...fix, [STEP]: bug({ status: 'implemented', acceptance: eight }) };
  assert.equal(checked(t, files, { base: { [STEP]: bug(), ...old } }), '');
});

test('a copy that does not work out what the check needs is refused, never passed', () => {
  for (const missing of ['finishesB', 'known'])
    for (const more of [{ pull: { body: 'No repair: a new option.' } }, { reconciles: true }])
      assert.match(ask({ ...more, [missing]: undefined }), new RegExp(`not worked out.*${missing}`), missing);
});

test('new.mjs pr writes what the check asks', () => {
  const body = (...args) => pr(['--ids', 'F-001', '--summary', 's', '--test', 't', '--agent', 'a', ...args]);
  assert.equal(ask({ pull: { body: body('--no-repair', 'a new option') } }), '');
  assert.equal(ask({ pull: { body: body(...eight.flatMap((l) => ['--repair', l])) } }), '');
});
