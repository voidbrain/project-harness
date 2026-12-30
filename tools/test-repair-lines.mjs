// The eight lines of a repair (F-173-T46): one reader names each line that is missing, empty or without what it asks.
// Everything here is invented. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LABELS, readRepairLines } from './repair-lines.mjs';

const good = {
  Trouble: 'The shop total showed the price twice for a basket of two.',
  'Who handles it': 'the cart owner role; the release lead role takes over when it does not move in two days.',
  Cause: 'Measured: the basket sums its rows and then the discount rows again (cart.total, line 40).',
  Repair: 'The total sums rows once; the test covers a basket of one, two and none.',
  'If it fails': 'Revert the commit; stop after 2 tries; the release lead role is told.',
  Proof:
    'In the pull request: the cart owner role runs the real basket by Friday; the record closes with what was seen.',
  'Looked for elsewhere': 'Searched the orders and invoices code for the same sum: 3 places found, all repaired here.',
  'Kept away by': 'a check: check-totals refuses a sum that counts a row twice.',
};
const page = (over = {}) =>
  Object.entries({ ...good, ...over })
    .filter(([, v]) => v !== null)
    .map(([k, v]) => `- ${k}: ${v}`)
    .join('\n');

test('the eight labels are the ones the rule names, in order', () => {
  assert.deepEqual(LABELS, Object.keys(good));
});

test('a page with all eight lines has no problem', () => {
  const r = readRepairLines(`# Fix the total\n\n${page()}\n\nOther text.`);
  assert.deepEqual(r.problems, []);
  assert.equal(r.lines.Cause.startsWith('Measured'), true);
});

test('a missing line is named', () => {
  const r = readRepairLines(page({ 'Looked for elsewhere': null }));
  assert.equal(r.problems.length, 1);
  assert.match(r.problems[0], /Looked for elsewhere.*missing/);
});

test('an empty line is named', () => {
  const r = readRepairLines(page({ Repair: '  ' }));
  assert.match(r.problems.join('\n'), /Repair.*empty/);
});

test('who handles it needs who takes over', () => {
  const r = readRepairLines(page({ 'Who handles it': 'the cart owner role.' }));
  assert.match(r.problems.join('\n'), /Who handles it.*takes over/);
});

test('a cause "not known" names who looks further', () => {
  assert.match(readRepairLines(page({ Cause: 'not known.' })).problems.join('\n'), /Cause.*looks further/);
  assert.deepEqual(readRepairLines(page({ Cause: 'not known; the cart owner role looks further.' })).problems, []);
});

test('if it fails needs the tries and who is told', () => {
  const r = readRepairLines(page({ 'If it fails': 'Revert it.' }));
  assert.match(r.problems.join('\n'), /If it fails.*tries/);
  assert.match(r.problems.join('\n'), /If it fails.*told/);
});

test('proof needs by whom', () => {
  const r = readRepairLines(page({ Proof: 'It will be proved.' }));
  assert.match(r.problems.join('\n'), /Proof.*by/);
});

test('looked for elsewhere needs the number found', () => {
  const r = readRepairLines(page({ 'Looked for elsewhere': 'Searched the orders code.' }));
  assert.match(r.problems.join('\n'), /Looked for elsewhere.*number/);
  assert.deepEqual(readRepairLines(page({ 'Looked for elsewhere': 'Searched orders: none found.' })).problems, []);
});

test('kept away by names a check, script, skill, role, rule or procedure, or "nothing" with why', () => {
  assert.match(readRepairLines(page({ 'Kept away by': 'care.' })).problems.join('\n'), /Kept away by.*names/);
  assert.match(readRepairLines(page({ 'Kept away by': 'nothing.' })).problems.join('\n'), /Kept away by.*why/);
  assert.deepEqual(
    readRepairLines(page({ 'Kept away by': 'nothing: no machine can see a wrong price; the cart owner role judges.' }))
      .problems,
    [],
  );
});

test('"nothing" needs who judges beside the reason', () => {
  const r = readRepairLines(page({ 'Kept away by': 'nothing, because no machine can see a wrong price.' }));
  assert.match(r.problems.join('\n'), /Kept away by.*who judges/);
});

test('a line that goes on below its label is read whole', () => {
  const text = page({
    'Who handles it': 'the cart owner role;\n  the release lead role takes over when it does not move in two days.',
    Cause: '\n  Measured: the basket sums its rows twice.',
  });
  const r = readRepairLines(text);
  assert.deepEqual(r.problems, []);
  assert.match(r.lines.Cause, /^Measured/);
  // the next paragraph is none of it
  assert.match(
    readRepairLines(`${page({ 'Kept away by': '' })}\n\nOther text.`).problems.join(),
    /Kept away by: line empty/,
  );
});

test('a form that nobody filled in is empty: a comment, dots, a dash, a word that puts it off', () => {
  for (const none of ['<!-- what went wrong -->', '…', '...', '-', 'TODO', 'TBD.', 'tbd', '?', 'n/a'])
    assert.match(readRepairLines(page({ Trouble: none })).problems.join('\n'), /Trouble: line empty/, none);
  assert.equal(readRepairLines(`<!--\n${page()}\n-->`).problems.length, 8);
});
