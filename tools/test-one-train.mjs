// F-173-T45: a PR that changes only records joins the next train before its own checks have passed; the train's run is its
// check (core/tools/landing-service.mjs chooses, merge-when-green.mjs lands). The fixture is that of the train tests; the
// approval a project's own service gives is in test-merge-check.mjs. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pending, setup } from './merge-train-fixture.mjs';

const doc = (n) => ({ [`docs/${n}.md`]: `${n}\n` });
const records = { 7: doc(7), 8: doc(8) };
/** The changed files as GitHub lists them. */
const listed = (branches) =>
  Object.fromEntries(Object.entries(branches).map(([n, f]) => [n, Object.keys(f).map((filename) => ({ filename }))]));
const waiting = { statusCheckRollup: pending };
const green = { statusCheckRollup: [{ name: 'check', status: 'COMPLETED', conclusion: 'SUCCESS' }] };
const red = { statusCheckRollup: [{ name: 'check', status: 'COMPLETED', conclusion: 'FAILURE' }] };

test('merge-when-green: PRs of records alone land in one train while their own checks still run', (t) => {
  const f = setup(t, records);
  f.state({ 7: f.pr(7, waiting), 8: f.pr(8, { statusCheckRollup: [] }) }, [], [], { files: listed(records) });
  const r = f.run(['7', '8'], f.dir, 20000);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#7: changes only records; .*the train's run is its check/);
  assert.deepEqual(f.log(), ['create 101 train/7-8 Merge train: #7, #8', 'merge 101']);
});

test('merge-when-green: a train of unchecked records merges only once its own run is green', (t) => {
  const f = setup(t, records);
  f.state({ 7: f.pr(7, waiting), 8: f.pr(8, waiting) }, [], [], {
    files: listed(records),
    turn: { 101: [1, waiting] },
    ripen: { 101: 4 },
  });
  const r = f.run(['7', '8'], f.dir, 20000);
  assert.equal(r.code, 0, r.out);
  assert.ok(f.viewed().filter((v) => v.startsWith('101 ')).length >= 4, 'the train was watched until it was green');
  assert.deepEqual(f.log(), ['create 101 train/7-8 Merge train: #7, #8', 'merge 101']);
});

test('merge-when-green: when a train of unchecked records fails, each waits for its own checks', (t) => {
  const f = setup(t, records);
  f.state({ 7: f.pr(7, waiting), 8: f.pr(8, waiting) }, [8], [], {
    files: listed(records),
    turn: { 7: [6, green], 8: [6, red] },
  });
  const r = f.run(['7', '8'], f.dir, 20000);
  assert.equal(r.code, 3, r.out);
  assert.match(r.out, /#8: broke the train; back to its owner/);
  assert.deepEqual(f.log(), [
    'create 101 train/7-8 Merge train: #7, #8',
    'close 101 --delete-branch --repo octocat/hello-world',
    'merge 7',
  ]);
  assert.ok(f.viewed().filter((v) => v.startsWith('7 ')).length >= 6, '#7 merged only once its own checks passed');
});

test('merge-when-green: code, a failed check, a fork, a missing review and a record alone still wait for their own checks', (t) => {
  const code = { 7: doc(7), 8: { 'b.mjs': 'eight\n' } };
  const cases = [
    // what #8 changes, and what differs about it
    [code, waiting],
    [records, { ...waiting, reviewDecision: 'REVIEW_REQUIRED' }],
    [records, { ...waiting, reviewDecision: 'CHANGES_REQUESTED' }],
    [records, { ...waiting, isCrossRepository: true }],
    [records, { statusCheckRollup: [...red.statusCheckRollup, ...pending] }],
  ];
  for (const [branches, eight] of cases) {
    const f = setup(t, branches);
    // the checks of #7 pass at its fourth view, those of #8 never do
    f.state({ 7: f.pr(7, waiting), 8: f.pr(8, eight) }, [], [], { files: listed(branches), turn: { 7: [4, green] } });
    f.run(['7', '8'], f.dir, 4000);
    assert.equal(f.saved().prs[8].state, 'OPEN');
    assert.deepEqual(
      f.log().filter((l) => l !== 'merge 7'),
      [],
      JSON.stringify(eight),
    );
    if (f.log().length) assert.ok(f.viewed().filter((v) => v.startsWith('7 ')).length >= 4);
  }
});

test('merge-when-green: an approved record joins a green one, and code keeps its own train', (t) => {
  const branches = { ...records, 9: { 'c.mjs': 'nine\n' } };
  const f = setup(t, branches);
  f.state({ 7: f.pr(7), 8: f.pr(8, { ...waiting, reviewDecision: 'APPROVED' }), 9: f.pr(9) }, [], [], {
    files: listed(branches),
  });
  const r = f.run(['7', '8', '9'], f.dir, 20000);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(f.log().slice(0, 2), ['create 101 train/7-8 Merge train: #7, #8', 'merge 101']);
  assert.equal(f.log().at(-1), 'merge 9');
});

test('merge-when-green: a lone unchecked record takes no place in a train from a PR that is ready', (t) => {
  const branches = { 7: doc(7), 8: { 'b.mjs': 'eight\n' } };
  const f = setup(t, branches);
  f.state({ 7: f.pr(7, waiting), 8: f.pr(8) }, [], [], { files: listed(branches), turn: { 7: [30, green] } });
  const r = f.run(['--train', '1', '7', '8'], f.dir, 20000);
  assert.equal(r.code, 0, r.out);
  assert.equal(f.log()[0], 'merge 8');
  assert.equal(f.log().at(-1), 'merge 7');
});
