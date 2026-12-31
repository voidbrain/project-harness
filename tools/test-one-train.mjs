// F-173-T62: such a PR has no round of its own while it is in a train, approved code joins too, and the lander says where
// each PR stands: at the end of this file.
// F-173-T45: a PR that changes only records joins the next train before its own checks have passed; the train's run is its
// check (core/tools/landing-service.mjs chooses, merge-when-green.mjs lands). The fixture is that of the train tests; the
// approval a project's own service gives is in test-merge-check.mjs. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { changeKind, nextTrain } from '../core/tools/landing-service.mjs';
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
    [{ ...was, status: 'closed', prs }, true],
    [{ ...was, status: 'closed', prs, acceptance: ['It is half built'] }, false],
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
const kind = (...files) =>
  changeKind(
    (pr, page) => (page === 1 ? files : []),
    (at) => {
      const f = files.find((x) => at === `${x.filename}?ref=${HEAD}`);
      return JSON.stringify({ encoding: 'base64', content: Buffer.from(texts.get(f)).toString('base64') });
    },
  )('7', HEAD);
const plain = (...files) => kind(...files) === 'records';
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
    { status: 'closed' },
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
    assert.equal(step7({ status: 'closed' }, more), false, JSON.stringify(more));
  // where check:pr-record would not find it: no entry added, or only a sentence with the number
  assert.equal(step7({ prs: base.prs, status: 'closed' }), false);
  assert.equal(step7({ prs: base.prs, ...{ acceptance: [...base.acceptance, '2026-12-30, built in #7'] } }), false);
  assert.throws(() =>
    changeKind(() => {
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
const code = { 7: { ...note(7), 'a.mjs': 'seven\n' }, 8: { ...note(8), 'b.mjs': 'eight\n' } };
const approved = { ...waiting, reviewDecision: 'APPROVED' };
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

test('merge-when-green: code joins a train before its own checks have passed once its reader approved it, not before', (t) => {
  for (const [eight, joins] of [
    [approved, true],
    [waiting, false],
  ]) {
    const f = setup(t, code);
    f.state({ 7: f.pr(7), 8: f.pr(8, eight) }, [], [], { files: listed(code), runs: { 81: run(8) } });
    const r = f.run(['7', '8'], f.dir, joins ? 20000 : 4000);
    const train = ['create 101 train/7-8 Merge train: #7, #8', 'cancel 81', 'merge 101'];
    if (joins) assert.deepEqual(f.log(), train, r.out);
    else {
      assert.ok(!f.log().some((l) => /cancel|train/.test(l)), r.out);
      assert.equal(f.saved().prs[8].state, 'OPEN');
      assert.equal(stood(r.out, 8)[0], 'waits: for its own checks');
    }
  }
});

test('merge-when-green: an approval taken back while the train runs stops the train', (t) => {
  const f = setup(t, code);
  const turn = { 8: [2, { reviewDecision: '' }] };
  f.state({ 7: f.pr(7), 8: f.pr(8, approved) }, [], [], { files: listed(code), turn });
  const r = f.run(['7', '8'], f.dir, 20000);
  assert.match(r.out, /#8: its approval was taken back during train #101/);
  assert.ok(!f.log().includes('merge 101'), f.log().join());
});

test('only code that names itself, with no page, rule, setting or other record beside it, is code that may join', () => {
  const src = file('src/a.mjs', ['x']);
  assert.equal(kind(built, src), 'code');
  assert.equal(kind(built, src, changed(TASK, base, { ...base, prs, status: 'closed' })), 'code');
  assert.equal(kind(src), '', 'it names itself nowhere');
  for (const path of [
    'AGENTS.md',
    'core/AGENTS.md',
    '.harness.json',
    'core/.harness.json',
    'docs/areas.json',
    'LICENSE',
  ])
    assert.equal(kind(built, src, file(path)), '', path);
  assert.equal(kind(built, file('src/b.mjs', ['x'], { status: 'renamed', previous_filename: 'docs/b.md' })), '');
  assert.equal(kind(built, src, changed(TASK, base, { ...base, prs, title: 'Another' })), '');
});

test('without approval on GitHub, code joins only when a merge check is set and says yes, and never beside a fork alone', async () => {
  const pr = (n, more) => ({ n, baseRefName: 'main', isCrossRepository: false, reviewDecision: '', ...more });
  const next = (able, { no = [], url = null } = {}) =>
    nextTrain(able, 5, {
      records: () => false,
      refusals: async (asked) => new Map(asked.filter((a) => no.includes(a.pr)).map((a) => [a.pr, 'no'])),
      checkOf: async () => url,
    });
  const waits = async (...args) => (await next(...args)).wait.map((p) => p.n);
  const able = [pr('7'), pr('8', { unchecked: 'code' })];
  const url = 'http://127.0.0.1:1/';
  assert.deepEqual(await waits(able), ['8']);
  assert.deepEqual(await waits(able, { url }), []);
  assert.deepEqual(await waits(able, { url, no: ['8'] }), ['8']);
  assert.deepEqual(await waits([pr('7', { isCrossRepository: true }), able[1]], { url }), ['8']);
});
