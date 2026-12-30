// F-173-T45: a PR that changes only records joins the next train before its own checks have passed; the train's run is its
// check (core/tools/landing-service.mjs chooses, merge-when-green.mjs lands). The fixture is that of the train tests; the
// approval a project's own service gives is in test-merge-check.mjs. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plainRecords } from '../core/tools/landing-service.mjs';
import { listed, pending, setup, step } from './merge-train-fixture.mjs';

const doc = (n) => ({ [`docs/work/tasks/F-001-T0${n}.json`]: step(n) });
const records = { 7: doc(7), 8: doc(8) };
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
    [{ 7: doc(7), 8: { 'AGENTS.md': 'A rule. #8\n' } }, waiting],
    [records, { ...waiting, reviewDecision: undefined }],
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

// -------------------------------------------------------------------------------- what is a record, and nothing else is
const added = (lines) => `@@ -0,0 +1,${lines.length} @@\n${lines.map((l) => `+${l}`).join('\n')}`;
const file = (filename, lines = ['"pr": 7'], more = {}) => ({
  filename,
  status: 'added',
  additions: lines.length,
  deletions: 0,
  patch: added(lines),
  ...more,
});
/** A changed step: the lines that go and the lines that come. */
const changed = (minus, plus, more = {}) => ({
  filename: 'docs/work/tasks/F-001-T01.json',
  status: 'modified',
  additions: plus.length,
  deletions: minus.length,
  patch: `@@ -4,3 +4,3 @@\n   "parent": "F-001",\n${[...minus.map((l) => `-${l}`), ...plus.map((l) => `+${l}`)].join('\n')}`,
  ...more,
});
const plain = (...files) => plainRecords((pr, page) => (page === 1 ? files : []))('7');

test('steps, records and new notes that name their pull request are records', () => {
  for (const files of [
    [file('docs/work/tasks/F-001-T01.json')],
    [file('docs/work/records/F-001.json'), file('docs/work/tasks/F-001-T01.json')],
    [file('docs/work/notes/F-001/2026-12-30-1200-built.md', ['Built in #7.'])],
    [changed(['  "status": "planned",'], ['  "status": "closed",', '  "prs": [{ "pr": 7 }]'])],
    // what the generator writes in every step
    [
      file('docs/work/tasks/F-001-T01.json', [
        '"pr": 7',
        '    "Material scope growth or effort increase goes to the owner before adoption"',
        '  "privacy": "Neutral content only",',
      ]),
    ],
  ])
    assert.equal(plain(...files), true, JSON.stringify(files));
});

test('a rule, a setting, an answer to a rule, a decision, a count and the archive are none', () => {
  const step = file('docs/work/tasks/F-001-T01.json');
  for (const path of [
    'AGENTS.md',
    'CLAUDE.md',
    'README.md',
    'LICENSE',
    '.harness.json',
    'docs/BACKLOG-RULES.md',
    'docs/BACKLOG.md',
    'docs/agents/pull-requests.md',
    'docs/backlog/review.md',
    'docs/rules-enforced.json',
    'docs/instruction-counts.json',
    'docs/areas.json',
    'docs/decisions/prices.md',
    'docs/archive/backlog-2026.md',
    'docs/work/layout.json',
    'docs/work/records/F-001.md',
    'docs/work/tasks/run.mjs',
    'docs/work/tasks/../../../AGENTS.md',
    'src/docs/work/tasks/F-001-T01.json',
    'tools/a.mjs',
  ]) {
    assert.equal(plain(step, file(path)), false, path);
    assert.equal(plain(file(path)), false, path);
  }
  assert.equal(plain(), false, 'no file');
});

test("a change of the owner's words, order or limits is none", () => {
  const names = '  "prs": [{ "pr": 7 }]';
  for (const [minus, plus] of [
    [['    "Owner 2026-12-30: \\"blue\\"",'], [names]],
    [['    "Owner 2026-12-30: \\"blue\\"",'], ['    "Owner 2026-12-30: \\"red\\"",', names]],
    [[], ['    "The owner said yes",', names]],
    [['    "ownerKind": "decision",'], [names]],
    [['    "ownerHours": 1,'], ['    "ownerHours": 0,', names]],
    [['  "ownerLink": "docs/a.md",'], [names]],
    [['  "humanAction": "Decision",'], ['  "humanAction": "No",', names]],
    [['  "priority": "P1",'], ['  "priority": "P3",', names]],
    [['  "privacy": "local only",'], ['  "privacy": "any",', names]],
    [['  "runner": "local",'], [names]],
    [['  "notBefore": "2027-01-02",'], [names]],
    // the generator's own sentence may come with a new step, never go from one
    [['    "Material scope growth or effort increase goes to the owner before adoption"'], [names]],
  ])
    assert.equal(plain(changed(minus, plus)), false, JSON.stringify([minus, plus]));
  assert.equal(plain(file('docs/work/tasks/F-001-T01.json', ['"pr": 7', '"Owner: \\"blue\\""'])), false);
  assert.equal(plain(file('docs/work/notes/F-001/a.md', ['#7: the owner wants blue.'])), false);
});

test('what GitHub does not show whole, moves, deletes or leaves without its number is none', () => {
  const path = 'docs/work/tasks/F-001-T01.json';
  for (const one of [
    file(path, undefined, { patch: undefined }),
    file(path, undefined, { additions: 9 }),
    file(path, undefined, { deletions: 1 }),
    file(path, undefined, { status: 'renamed', previous_filename: 'docs/work/tasks/F-001-T02.json' }),
    file(path, undefined, { status: 'renamed', previous_filename: 'AGENTS.md' }),
    file(path, undefined, { previous_filename: 'AGENTS.md' }),
    file(path, undefined, { status: 'removed' }),
    file(path, undefined, { status: undefined }),
    file(path, ['"pr": 70']),
    file(path, ['"see other/shop#7"']),
    // where check:pr-record would not find it: a sentence in a step, a number in a note, a record's own file
    file(path, ['"Built in #7"']),
    file('docs/work/notes/F-001/a.md', ['"pr": 7']),
    file('docs/work/records/F-001.json', ['"pr": 7']),
    changed(['  "prs": [{ "pr": 7 }]'], ['  "status": "closed"']),
    { ...file('docs/work/notes/F-001/a.md', ['#7']), status: 'modified' },
  ])
    assert.equal(plain(one), false, JSON.stringify(one));
  assert.throws(() =>
    plainRecords(() => {
      throw Error('HTTP 502');
    })('7'),
  );
});

test('merge-when-green: a check of its own that fails, or a review that asks for changes, stops the train of an unchecked record', (t) => {
  for (const [late, says] of [
    [red, /#8: a check of its own failed during train #101/],
    [{ ...waiting, reviewDecision: 'CHANGES_REQUESTED' }, /#8: its review is missing or asks for changes/],
  ]) {
    const f = setup(t, records);
    // #8 turns at its second view: after the train was built, before it merges
    f.state({ 7: f.pr(7, waiting), 8: f.pr(8, waiting) }, [], [], { files: listed(records), turn: { 8: [2, late] } });
    const r = f.run(['7', '8'], f.dir, 20000);
    assert.match(r.out, says);
    assert.equal(f.saved().prs[8].state, 'OPEN');
    assert.ok(!f.log().includes('merge 101'), f.log().join());
  }
});
