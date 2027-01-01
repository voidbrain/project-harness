// F-173-T62: such a PR has no round of its own while it is in a train, and the lander says where each PR stands: at the
// end of this file. Code waits for its own checks, also when it is approved: check:pr-record is asked there, not of a train.
// F-174-T09: a step that is closed, and a B- step that is finished, waits for its own checks.
// F-173-T45: a PR that changes only records joins the next train before its own checks have passed; the train's run is its
// check (core/tools/landing-service.mjs chooses, merge-when-green.mjs lands). The fixture is that of the train tests; the
// approval a project's own service gives is in test-merge-check.mjs. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plainRecords } from '../core/tools/landing-service.mjs';
import { edited, listed, note, pending, setup, step } from './merge-train-fixture.mjs';

const doc = note;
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

test('merge-when-green: a changed step joins unchecked when only what is allowed changed in it', (t) => {
  const path = 'docs/work/tasks/F-001-T01.json';
  const was = { ...step(1), status: 'planned', acceptance: ['It is built'], prs: [{ pr: 1, note: 'recorded' }] };
  const prs = [...was.prs, { pr: 8, note: 'recorded' }];
  for (const [now, joins] of [
    [{ ...was, status: 'implemented', prs }, true],
    [{ ...was, status: 'implemented', prs, acceptance: ['It is half built'] }, false],
    [{ ...was, status: 'closed', prs }, false],
  ]) {
    const branches = { 7: note(7), 8: { [path]: now } };
    const f = setup(t, branches, { files: { [path]: was } });
    f.state({ 7: f.pr(7, waiting), 8: f.pr(8, waiting) }, [], [], {
      files: { ...listed({ 7: note(7) }), 8: [edited(path, was, now)] },
    });
    f.run(['7', '8'], f.dir, joins ? 20000 : 4000);
    assert.deepEqual(f.log(), joins ? ['create 101 train/7-8 Merge train: #7, #8', 'merge 101'] : []);
  }
});

// -------------------------------------------------------------------------------- what is a record, and nothing else is
const added = (lines) => `@@ -0,0 +1,${lines.length} @@\n${lines.map((l) => `+${l}`).join('\n')}`;
const file = (filename, lines = ['Built in #7.'], more = {}) => ({
  filename,
  status: 'added',
  additions: lines.length,
  deletions: 0,
  patch: added(lines),
  ...more,
});
const built = file('docs/work/notes/F-001/2026-12-30-1200-built.md');
const texts = new Map();
/** A changed JSON file, whose new text GitHub gives for the head. */
const changed = (path, before, after, more = {}) => {
  const f = { ...edited(path, before, after), ...more };
  texts.set(f, typeof after === 'string' ? after : `${JSON.stringify(after, null, 2)}\n`);
  return f;
};
const HEAD = 'a'.repeat(40);
const plain = (...files) =>
  plainRecords(
    (pr, page) => (page === 1 ? files : []),
    (at) => {
      const f = files.find((x) => at === `${x.filename}?ref=${HEAD}`);
      return JSON.stringify({ encoding: 'base64', content: Buffer.from(texts.get(f)).toString('base64') });
    },
  )('7', HEAD);
const TASK = 'docs/work/tasks/F-001-T01.json';
const base = {
  version: 1,
  id: 'F-001-T01',
  title: 'A step',
  status: 'planned',
  acceptance: [
    'The door closes. Test: tools/test-a.mjs',
    'It is built in way B',
    '2026-12-29: "blue, not green", said in the chat',
  ],
  dependsOn: ['F-001-T02'],
  resources: ['src/a.mjs'],
  privacy: 'local only',
  effort: { size: 'small', estimate: '1.5 h agent', reviewed: '2026-12-29', agentHours: 1.5, ownerHours: 1 },
  category: 'code',
  prs: [{ pr: 3, note: 'recorded' }],
};
const prs = [...base.prs, { pr: 7, note: 'recorded' }];
/** Whether a pull request with this change of a step, which also names the pull request, is a record. */
const step7 = (change, more) => plain(changed(TASK, base, { ...base, prs, ...change }, more));

test('the allowed changes of a step, a review date of a record and a new note are records', () => {
  const line = "2026-12-30, built and tested; the lander's run is the check.";
  for (const change of [
    {},
    { status: 'implemented' },
    { prs: base.prs, history: [{ date: '2026-12-30', text: 'landed', train: 7 }] },
    { effort: { ...base.effort, agentHours: 0, estimate: '0 h left' } },
    { acceptance: [...base.acceptance, line] },
    { status: 'implemented', acceptance: [...base.acceptance, line, line], effort: { ...base.effort, agentHours: 0 } },
  ])
    assert.equal(step7(change), true, JSON.stringify(change));
  assert.equal(plain(built), true);
  const record = { version: 1, id: 'F-001', title: 'A record', priority: 'P1', reviewed: '2026-12-29' };
  const at = (change) => plain(built, changed('docs/work/records/F-001.json', record, { ...record, ...change }));
  assert.equal(at({ reviewed: '2026-12-30' }), true);
  for (const change of [{ title: 'Another' }, { priority: 'P3' }, { reviewed: 'never' }, { status: 'closed' }])
    assert.equal(at(change), false, JSON.stringify(change));
});

test('a step that is closed waits for its own checks, and so does a B- step that is finished (F-174-T09)', () => {
  assert.equal(step7({ status: 'closed' }), false);
  // what a closed step gains later is a record as before
  const shut = { ...base, status: 'closed' };
  assert.equal(plain(changed(TASK, shut, { ...shut, prs })), true);
  // check:pr-record asks the pull request of a repair for its eight lines, and it does not ask a train (F-173-T55)
  const bug = { ...base, id: 'B-001-T01' };
  const repair = (status) => plain(changed('docs/work/tasks/B-001-T01.json', bug, { ...bug, prs, status }));
  for (const status of ['implemented', 'verified', 'closed']) assert.equal(repair(status), false, status);
  assert.equal(repair('ready'), true);
});

test('an acceptance line deleted waits for its own checks', () => {
  assert.equal(step7({ acceptance: base.acceptance.slice(1) }), false);
  assert.equal(step7({ acceptance: base.acceptance.slice(0, -1) }), false);
});
test('dependsOn emptied waits for its own checks', () => assert.equal(step7({ dependsOn: [] }), false));
test('resources widened wait for their own checks', () => assert.equal(step7({ resources: ['src/**'] }), false));
test('a changed category waits for its own checks', () => assert.equal(step7({ category: 'docs' }), false));
test('"way B" turned into "way A" waits for its own checks', () => {
  assert.equal(step7({ acceptance: base.acceptance.map((l) => l.replace('way B', 'way A')) }), false);
});
test('a dated quotation in other words waits for its own checks', () => {
  assert.equal(step7({ acceptance: base.acceptance.map((l) => l.replace('blue, not green', 'green')) }), false);
});

test('every other change of a step waits for its own checks', () => {
  const add = (l) => ({ acceptance: [...base.acceptance, l] });
  const effort = (change) => ({ effort: { ...base.effort, ...change } });
  for (const change of [
    { title: 'Another' },
    { privacy: 'any' },
    { runner: 'local' },
    { category: undefined },
    { status: undefined },
    { status: 5 },
    // a line that has no date, comes before the others, quotes, or speaks of the owner
    add('It may also be green'),
    { acceptance: ['2026-12-30, first', ...base.acceptance] },
    add('2026-12-30: "green"'),
    add('2026-12-30: “green”'),
    add('2026-12-30: «green»'),
    add("2026-12-30: 'green' it is"),
    add('2026-12-30: ‘green’'),
    add('2026-12-30: the owner said green'),
    add(['2026-12-30']),
    // hours that go to another number, and the other fields beside them
    effort({ agentHours: 1 }),
    effort({ agentHours: 9 }),
    effort({ ownerHours: 0 }),
    effort({ estimate: '9 h agent' }),
    effort({ size: 'large' }),
    { effort: {} },
    // a landing entry changed, taken away, with another field, or with a quotation
    { prs: [{ pr: 7, note: 'recorded' }] },
    { prs: [{ pr: 3, note: 'other' }, prs[1]] },
    { prs: [...base.prs, { pr: 7, note: 'recorded', acceptance: 'none' }] },
    { prs: [...base.prs, { pr: 7, note: 'as he said: "green"' }] },
    { prs: [...prs, 'F-001'] },
    { prs: {} },
    { history: [{ date: 'today', text: 'landed' }] },
  ])
    assert.equal(step7(change), false, JSON.stringify(change));
});

test('a rule, a setting, an answer to a rule, a decision, a count, the archive and a new step are none', () => {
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
    'docs/work/tasks/F-001-T01.json',
    'docs/work/records/F-001.json',
    'docs/work/records/F-001.md',
    'docs/work/tasks/run.mjs',
    'docs/work/tasks/../../../AGENTS.md',
    'src/docs/work/notes/F-001/a.md',
    'tools/a.mjs',
  ]) {
    assert.equal(plain(built, file(path)), false, path);
    assert.equal(plain(file(path)), false, path);
  }
  assert.equal(plain(), false, 'no file');
  for (const said of ['the owner wants blue.', '"blue" it is.'])
    assert.equal(plain(file('docs/work/notes/F-001/a.md', [`#7: ${said}`])), false, said);
});

test('what GitHub does not show whole, moves, deletes or leaves without its number is none', () => {
  const path = built.filename;
  for (const one of [
    file(path, undefined, { patch: undefined }),
    file(path, undefined, { additions: 9 }),
    file(path, undefined, { deletions: 1 }),
    file(path, undefined, { status: 'renamed', previous_filename: 'docs/work/notes/F-001/b.md' }),
    file(path, undefined, { previous_filename: 'AGENTS.md' }),
    file(path, undefined, { status: 'removed' }),
    file(path, undefined, { status: 'modified' }),
    file(path, undefined, { status: undefined }),
    file(path, ['Built in #70.']),
    file(path, ['see other/shop#7']),
    file(path, ['the "pr": 7']),
  ])
    assert.equal(plain(one), false, JSON.stringify(one));
  for (const more of [{ patch: undefined }, { deletions: 9 }, { previous_filename: 'docs/work/tasks/F-001-T02.json' }])
    assert.equal(step7({ status: 'implemented' }, more), false, JSON.stringify(more));
  // where check:pr-record would not find it: no entry added, or only a sentence with the number
  assert.equal(step7({ prs: base.prs, status: 'implemented' }), false);
  assert.equal(step7({ prs: base.prs, ...{ acceptance: [...base.acceptance, '2026-12-30, built in #7'] } }), false);
  assert.throws(() =>
    plainRecords(() => {
      throw Error('HTTP 502');
    })('7', HEAD),
  );
});

test('a step whose text says a field twice, or does not fit its patch, waits for its own checks', () => {
  const now = `${JSON.stringify({ ...base, prs }, null, 2)}\n`;
  const twice = now.replace('  "status"', '  "acceptance": [],\n  "status"');
  assert.equal(plain(changed(TASK, base, twice)), false);
  const f = changed(TASK, base, now);
  texts.set(f, now.replace('way B', 'way A'));
  let joined = false;
  try {
    joined = plain(f);
  } catch {
    // doubt is a no: the lander reads an error as one
  }
  assert.equal(joined, false);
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

// ------------------------------------------------------------------------------------------------ F-173-T62
const run = (pr, more = {}) => ({ pr, status: 'queued', jobs: ['queued'], ...more });
/** Where the lander said that a PR stands, in order. */
const stood = (out, n) => [...out.matchAll(new RegExp(`^#${n} stands: (.*)$`, 'gm'))].map((m) => m[1]);

test('merge-when-green: a run of its own that had not begun is withdrawn when its PR is in a train; one that began goes on', (t) => {
  for (const eight of [
    { status: 'in_progress', jobs: ['in_progress'] },
    { status: 'queued', jobs: ['completed', 'queued'] },
  ]) {
    const f = setup(t, records);
    f.state({ 7: f.pr(7, waiting), 8: f.pr(8, waiting) }, [], [], {
      files: listed(records),
      runs: { 71: run(7), 81: run(8, eight) },
    });
    const r = f.run(['7', '8'], f.dir, 20000);
    assert.equal(r.code, 0, r.out);
    assert.deepEqual(f.log(), ['create 101 train/7-8 Merge train: #7, #8', 'cancel 71', 'merge 101']);
    for (const n of [7, 8]) assert.deepEqual(stood(r.out, n), ['in train #101', 'merged in train #101']);
  }
});

test('merge-when-green: a run that another PR on the same commit shares goes on', (t) => {
  const f = setup(t, records);
  f.state({ 7: f.pr(7, waiting), 8: f.pr(8, waiting) }, [], [], {
    files: listed(records),
    runs: { 71: run(7, { also: [9] }), 81: run(8) },
  });
  const r = f.run(['7', '8'], f.dir, 20000);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(
    f.log().filter((l) => l.startsWith('cancel')),
    ['cancel 81'],
  );
});

test('merge-when-green: after a failed train a withdrawn run starts again, and only its own green check merges the PR', (t) => {
  const f = setup(t, records);
  f.state({ 7: f.pr(7, waiting), 8: f.pr(8, waiting) }, [8], [], {
    files: listed(records),
    runs: { 71: run(7), 81: run(8, { again: 'FAILURE' }) },
  });
  const r = f.run(['7', '8'], f.dir, 30000);
  assert.equal(r.code, 3, r.out);
  assert.deepEqual(f.log(), [
    'create 101 train/7-8 Merge train: #7, #8',
    'cancel 71',
    'cancel 81',
    'close 101 --delete-branch --repo octocat/hello-world',
    'rerun 71',
    'merge 7',
    'rerun 81',
  ]);
  assert.equal(stood(r.out, 7).at(-1), 'merged');
  assert.equal(stood(r.out, 8).at(-1), 'back to its owner: a check failed');
});

test('merge-when-green: a lander that ends without merging a PR starts its withdrawn run again, but none of an old head', (t) => {
  const f = setup(t, records);
  f.state({ 7: f.pr(7, waiting), 8: f.pr(8, waiting) }, [], [], {
    files: listed(records),
    runs: { 71: run(7), 81: run(8) },
    turn: { 8: [2, { headRefOid: 'b'.repeat(40) }] },
  });
  const r = f.run(['7', '8'], f.dir, 20000);
  assert.equal(r.code, 6, r.out);
  assert.deepEqual(
    f.log().filter((l) => /^(rerun|merge)/.test(l)),
    ['rerun 71'],
  );
  assert.match(stood(r.out, 7).at(-1), /^back to its owner: the lander ended before it landed \(exit 6\)/);
  assert.equal(stood(r.out, 8).at(-1), 'back to its owner: it changed during the train');
});

// F-173-T63: when GitHub's queue of workflow runs is over lander.queueLimit, one train takes every PR that is ready
const busy = { '.harness.json': { lander: { queueLimit: 3 } } };
const threeCode = { 7: { 'a.mjs': 'seven\n' }, 8: { 'b.mjs': 'eight\n' }, 9: { 'c.mjs': 'nine\n' } };
const landed = (t, queuedRuns) => {
  const f = setup(t, threeCode, { files: busy });
  f.state({ 7: f.pr(7), 8: f.pr(8), 9: f.pr(9) }, [], [], { files: listed(threeCode), queuedRuns });
  return { f, r: f.run(['--train', '2', '7', '8', '9'], f.dir, 20000) };
};
test('merge-when-green: a queue over its limit gets one train of every ready PR, past the train size', (t) => {
  const { f, r } = landed(t, 4);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(f.log(), ['create 101 train/7-8-9 Merge train: #7, #8, #9', 'merge 101']);
});

test('merge-when-green: a queue at or under its limit keeps the train size', (t) => {
  const { f, r } = landed(t, 3);
  assert.equal(r.code, 0, r.out);
  assert.equal(f.log()[0], 'create 101 train/7-8 Merge train: #7, #8');
  assert.equal(f.log().at(-1), 'merge 9');
});

test('merge-when-green: a queue GitHub does not tell keeps the train size', (t) => {
  const { f, r } = landed(t, 'error');
  assert.equal(r.code, 0, r.out);
  assert.equal(f.log()[0], 'create 101 train/7-8 Merge train: #7, #8');
});

test('merge-when-green: a limit that is no whole number above 0 is refused, and nothing lands', (t) => {
  for (const queueLimit of [0, 2.5, '3']) {
    const f = setup(t, threeCode, { files: { '.harness.json': { lander: { queueLimit } } } });
    f.state({ 7: f.pr(7) }, [], [], { files: listed(threeCode) });
    const r = f.run(['7'], f.dir, 20000);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /lander\.queueLimit must be a whole number above 0/);
    assert.deepEqual(f.log(), []);
  }
});

test('merge-when-green: records and code keep their own trains unless the queue is over its limit', (t) => {
  const mixed = { 7: note(7), 8: { 'b.mjs': 'eight\n' } };
  for (const [queuedRuns, trains] of [
    [1, ['merge 7', 'update 8']], // a train of one is a plain merge, then #8 is updated for its own train
    [9, ['create 101 train/7-8 Merge train: #7, #8', 'merge 101']],
  ]) {
    const f = setup(t, mixed, { files: busy });
    f.state({ 7: f.pr(7), 8: f.pr(8) }, [], [], { files: listed(mixed), queuedRuns });
    const r = f.run(['7', '8'], f.dir, 20000);
    assert.equal(r.code, 0, r.out);
    assert.deepEqual(f.log().slice(0, 2), trains);
  }
});

// F-173-T64: a job that failed only on its time runs again alone, once; a failed test never does
const TIMEOUT = [{ message: 'The job has exceeded the maximum execution time of 30m0s', annotation_level: 'failure' }];
const passed = { name: 'Run tests', conclusion: 'success' };
/** A job GitHub cancelled on a runner, as `timeout-minutes` does: its steps, annotations and log. */
const job = ({
  name = 'job-9',
  steps = [passed, { name: 'Run more tests', conclusion: 'cancelled' }],
  annotations = TIMEOUT,
  log = 'ok 1\n',
} = {}) => ({
  name,
  job: { run_attempt: 1, runner_name: 'runner-1', steps },
  annotations,
  log,
});
const timedOutTrain = (t, jobs, slow = {}) => {
  const f = setup(t, threeCode);
  f.state({ 7: f.pr(7), 8: f.pr(8) }, [], [], {
    files: listed(threeCode),
    jobs,
    slow: { members: [7], jobs: [9], ...slow },
  });
  return { f, r: f.run(['7', '8'], f.dir, 30000) };
};
const reran = (f) => f.log().filter((l) => l.startsWith('rerun'));

test('merge-when-green: a train whose job timed out runs that job again alone, and merges when it passes', (t) => {
  const { f, r } = timedOutTrain(t, { 9: job() });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#101: job-9 timed out; rerunning it once/);
  assert.deepEqual(f.log(), ['create 101 train/7-8 Merge train: #7, #8', 'rerun 301 --failed', 'merge 101']);
});

test('merge-when-green: a train whose job timed out again is split, and the finding names the second job', (t) => {
  const { f, r } = timedOutTrain(t, { 9: job(), 10: job() }, { again: [10] });
  assert.deepEqual(reran(f), ['rerun 301 --failed']);
  assert.match(r.out, /#101: failed: job-9 \(timed out again after one rerun\)/);
  assert.ok(f.log().includes('close 101 --delete-branch --repo octocat/hello-world'), f.log().join());
});

test('merge-when-green: the second failure is named from the second job, not from the first', (t) => {
  // the first job timed out; the second was cancelled by somebody (no annotation)
  const { f, r } = timedOutTrain(t, { 9: job(), 10: job({ annotations: [] }) }, { again: [10] });
  assert.deepEqual(reran(f), ['rerun 301 --failed']);
  assert.match(r.out, /#101: failed: job-9 \(cancelled again after one rerun\)/);
});

test('merge-when-green: a job with a failed test is never run again, whatever else it did', (t) => {
  const cases = {
    'a failed step and a cancelled step': job({
      steps: [
        { name: 'Run tests', conclusion: 'failure' },
        { name: 'Run more', conclusion: 'cancelled' },
      ],
    }),
    'a failed test, then a hang': job({ log: 'ok 1\nnot ok 2 - the test\n' }),
    'a job somebody stopped': job({ annotations: [{ message: 'The run was canceled by @someone' }] }),
    'no step cancelled': job({ steps: [passed] }),
  };
  for (const [label, spec] of Object.entries(cases)) {
    const { f, r } = timedOutTrain(t, { 9: spec });
    assert.deepEqual(reran(f), [], `${label}: ${r.out}`);
    assert.ok(f.log().includes('close 101 --delete-branch --repo octocat/hello-world'), `${label}: ${f.log().join()}`);
  }
});

test('merge-when-green: a job whose annotations or log cannot be read is never run again', (t) => {
  const { f } = timedOutTrain(t, {});
  assert.deepEqual(reran(f), []);
});

test('merge-when-green: the siblings a matrix cancelled beside a timed-out job run again with it; one with a failed step stops it', (t) => {
  const sibling = job({ name: 'job-8', annotations: [], steps: [{ name: 'Run tests', conclusion: 'cancelled' }] });
  const ok = timedOutTrain(t, { 9: job(), 8: sibling }, { jobs: [9, 8] });
  assert.deepEqual(reran(ok.f), ['rerun 301 --failed']);
  assert.match(ok.r.out, /job-8 was cancelled with a job of its run that timed out; rerunning it once/);
  const failed = job({ name: 'job-8', annotations: [], steps: [{ name: 'Run tests', conclusion: 'failure' }] });
  const no = timedOutTrain(t, { 9: job(), 8: failed }, { jobs: [9, 8] });
  assert.deepEqual(reran(no.f), []);
});

test('merge-when-green: approved code still waits for its own checks: a train is not asked what check:pr-record asks', (t) => {
  const code = { 7: { ...note(7), 'a.mjs': 'seven\n' }, 8: { ...note(8), 'b.mjs': 'eight\n' } };
  const f = setup(t, code);
  const eight = f.pr(8, { ...waiting, reviewDecision: 'APPROVED' });
  f.state({ 7: f.pr(7), 8: eight }, [], [], { files: listed(code), runs: { 81: run(8) } });
  const r = f.run(['7', '8'], f.dir, 4000);
  assert.ok(!f.log().some((l) => /cancel|train/.test(l)), r.out);
  assert.equal(f.saved().prs[8].state, 'OPEN');
  assert.equal(stood(r.out, 8)[0], 'waits: for its own checks');
});
