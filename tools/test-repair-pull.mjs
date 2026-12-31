// F-173-T55: the pull request of a repair is refused without its eight lines (docs/agents/repairs.md).
// Everything here is invented. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pullProblems } from '../core/tools/check-pr-record.mjs';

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
    finishesB: more.finishesB ?? false,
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
