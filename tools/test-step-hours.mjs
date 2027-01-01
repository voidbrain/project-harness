// F-173-T54: a step that a queue job cannot finish is refused (rules step-hours and step-hours-list of
// core/tools/instruction-records.mjs), with invented projects and steps. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COUNTS } from '../core/tools/check-instructions.mjs';
import { STAMP, T, effort, json, names, problems, step } from './instructions-fixture.mjs';

const MEASURE = 'A queue job has a budget of about 3 dollars and skips a step it cannot finish.';
const stamp = (stepHours) => ({
  '.harness.json': json({ ...STAMP, verification: { fullJob: 'full' }, rules: { stepHours } }),
});
const LIMIT = stamp({ limit: 3, measure: MEASURE });
const file = (id, more) => ({ [`${T}/${id}.json`]: step(id, { status: 'planned', ...more }) });
const hours = (agentHours, more = {}) => ({ category: 'code', ...effort({ agentHours }), ...more });
const said = (t, files, base) => problems(t, { ...LIMIT, ...files }, base).filter((p) => /\[step-hours/.test(p));

test('a planned or ready step of a job over the limit is refused, and says how to split it', (t) => {
  for (const [id, more] of [
    ['F-001-T02', hours(4)],
    ['F-001-T03', hours(3.5, { status: 'ready', category: 'docs' })],
    ['F-001-T04', hours(6, { category: 'research' })],
  ]) {
    const [message, ...rest] = said(t, file(id, more));
    assert.equal(rest.length, 0, id);
    assert.match(message, new RegExp(`${id}.*has ${more.effort.agentHours} h.*3 h`), id);
    assert.match(message, /npm run new -- step <record>/);
    assert.match(message, /first part under (?:its|this) ID with fewer hours/);
  }
});

test('a step of exactly the limit, of the owner, done or without a category as small passes; without a category it is a job', (t) => {
  assert.deepEqual(said(t, file('F-001-T02', hours(3))), []);
  assert.deepEqual(said(t, file('F-001-T02', hours(8, { category: 'owner-check' }))), []);
  assert.deepEqual(said(t, file('F-001-T02', hours(8, { status: 'implemented' }))), []);
  assert.deepEqual(said(t, file('F-001-T02', hours(8, { status: 'closed' }))), []);
  assert.equal(said(t, file('F-001-T02', hours(4, { category: undefined }))).length, 1);
});

test('a step that is over today stands in the list, which only goes down', (t) => {
  const listed = (n) => ({ [COUNTS]: json({ 'step-hours': { [`${T}/F-001-T02.json`]: n } }) });
  const main = (n, h) => ({ ...LIMIT, ...file('F-001-T02', hours(h)), ...listed(n) });
  assert.deepEqual(said(t, { 'docs/a.md': 'More.\n' }, main(4, 4)), []);
  assert.deepEqual(said(t, file('F-001-T02', hours(4, { title: 'Renamed' })), main(4, 4)), []);
  assert.match(said(t, file('F-001-T02', hours(5)), main(4, 4)).join(), /F-001-T02.*\(5, 4 allowed\)/);
  assert.match(said(t, file('F-001-T03', hours(4)), main(4, 4)).join(), /F-001-T03/);
  assert.match(said(t, file('F-001-T02', hours(3.75)), main(3.25, 3.25)).join(), /\(3\.75, 3\.25 allowed\)/);
});

test('an entry of the list that excuses nothing is refused', (t) => {
  const listed = { [COUNTS]: json({ 'step-hours': { [`${T}/F-001-T02.json`]: 4 } }) };
  const base = { ...LIMIT, ...file('F-001-T02', hours(4)), ...listed };
  assert.match(said(t, file('F-001-T02', hours(2)), base).join(), /F-001-T02.*excuses nothing/);
  assert.match(said(t, file('F-001-T02', hours(4, { status: 'closed' })), base).join(), /excuses nothing/);
});

test('the limit is a setting with its measure beside it, and a limit without its measure is refused', (t) => {
  const over = file('F-001-T02', hours(4));
  assert.deepEqual(names(said(t, { ...stamp({ limit: 3 }), ...over })), ['step-hours', 'step-hours-list']);
  assert.match(said(t, { ...stamp({ limit: 3 }) }).join(), /\.harness\.json.*measure/);
  assert.deepEqual(said(t, { ...stamp(undefined), ...over }), []);
  assert.match(said(t, { ...stamp({ limit: '3', measure: MEASURE }), ...over }).join(), /\.harness\.json.*no number/);
});
