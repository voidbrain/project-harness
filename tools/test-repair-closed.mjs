// F-173-T58: a bug record closes only with the search elsewhere, what keeps the fault away and the proof that was seen.
// A merge alone closes no repair. Everything here is invented. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { instructionProblems } from '../core/tools/check-instructions.mjs';
import { closeRecord } from '../core/tools/work-items.mjs';
import { R, T, broken, git, json, put, record, step } from './instructions-fixture.mjs';

const ARCHIVE = 'docs/archive/backlog-2026.md';
const GOOD = {
  'Proof seen': '2026-01-05, in the shop itself: the basket of two that failed shows its price once.',
  'Looked for elsewhere': 'searched for the same sum in 4 projects: 3 places found, all repaired.',
  'Kept away by': 'a check: check-totals refuses a sum that counts a row twice.',
};
const say = (over = {}, between = '\n') =>
  Object.entries({ ...GOOD, ...over })
    .filter(([, v]) => v !== null)
    .map(([k, v]) => `${k}: ${v}`)
    .join(between);
const block = (id, text) => `### ${id}\n\n**A price is shown twice**\n\n${text}\n\n---\n`;
const archive = (...blocks) => `# Closed\n\n## Closed 2026-01-05\n\n${blocks.join('\n')}`;
const gone = (id) => ({ [`${R}/${id}.json`]: null, [`${R}/${id}.md`]: null });
const closed = (text, more = {}) => ({ ...gone('B-001'), [ARCHIVE]: archive(block('B-001', text)), ...more });
const about = (dir) => instructionProblems(dir).filter((p) => p.endsWith('[repair-closed]'));
const said = (t, files, base) => about(broken(t, [['close', files]], base)).join('\n');

test('a bug record that closes with the three lines passes', (t) => {
  assert.equal(said(t, closed(say())), '');
  // as work:close writes them: one paragraph, after other words and before the older notes
  assert.equal(said(t, closed(`**Next:** Closed 2026-01-05: ${say({}, ' ')} 2026-01-02: opened.`)), '');
});

test('a merge alone closes no repair', (t) => {
  const none = said(t, closed('Closed 2026-01-05: #12 merged on green CI.'));
  for (const label of Object.keys(GOOD)) assert.match(none, new RegExp(`B-001.*${label}: line missing`));
  for (const proof of [
    '2026-01-05: #12 merged, CI green.',
    '2026-01-05, the pull request was merged as abcdef1 and released in v1.2.3; all checks and tests passed.',
  ])
    assert.match(said(t, closed(say({ 'Proof seen': proof }))), /Proof seen: needs what was seen/, proof);
});

test('a proof that is still to come is none', (t) => {
  for (const words of [
    'not seen yet in the shop with the basket of two',
    'the basket of two in the shop is not yet shown',
    'still to be seen in the shop with the basket of two',
  ])
    assert.match(said(t, closed(say({ 'Proof seen': `2026-01-05, ${words}.` }))), /Proof seen: needs .*yet/, words);
  const gone = '2026-01-05, in the shop: the second price of the basket is not seen any more.';
  assert.equal(said(t, closed(say({ 'Proof seen': gone }))), '');
});

test('"not yet due" is no proof: nothing tells a word of the product from a proof that is not there', (t) => {
  for (const words of [
    'in the shop: the proof is not yet due',
    'live check in the shop not yet due until Monday',
    'the sensor in the shop is not yet ordered so nothing was seen',
  ])
    assert.match(said(t, closed(say({ 'Proof seen': `2026-01-05, ${words}.` }))), /Proof seen: needs .*yet/, words);
});

test('what is not there yet is no proof, in any words (F-174-T13)', (t) => {
  for (const words of [
    'not yet on the live page',
    'not yet live in the shop',
    'not yet deployed to the shop',
    'not yet visible',
  ])
    assert.match(
      said(t, closed(say({ 'Proof seen': `2026-01-05, the basket of two is ${words}.` }))),
      /Proof seen: needs .*yet/,
      words,
    );
});

test('each line needs what it asks', (t) => {
  for (const [over, wrong] of [
    [{ 'Proof seen': null }, /Proof seen: line missing/],
    [{ 'Proof seen': 'the basket that failed shows its price once.' }, /Proof seen: needs the day/],
    [{ 'Looked for elsewhere': null }, /Looked for elsewhere: line missing/],
    [{ 'Looked for elsewhere': '' }, /Looked for elsewhere: line empty/],
    [{ 'Looked for elsewhere': 'searched the orders code: 3 places found.' }, /Looked for elsewhere: needs .*projects/],
    [{ 'Looked for elsewhere': 'searched 4 projects for the same sum.' }, /Looked for elsewhere: needs what was found/],
    [{ 'Kept away by': null }, /Kept away by: line missing/],
    [{ 'Kept away by': 'care.' }, /Kept away by: needs/],
  ]) {
    const problem = said(t, closed(say(over)));
    assert.match(problem, wrong);
    assert.equal(problem.split('\n').length, 1, 'the other lines are fine');
    // the same in one paragraph: the note after an empty line does not fill it
    assert.match(said(t, closed(`${say(over, ' ')} 2026-01-02: opened, 4 projects, none found.`)), wrong);
  }
  assert.equal(said(t, closed(say({ 'Looked for elsewhere': 'searched 4 projects for the sum: none.' }))), '');
});

test('the lines may stand in a step of the record, and those of another record do not count', (t) => {
  const task = (id, more) => ({ [`${T}/${id}-T01.json`]: step(`${id}-T01`, { areas: ['shop'], ...more }) });
  const lines = say().split('\n');
  assert.equal(said(t, closed('Closed.', task('B-001', { acceptance: lines }))), '');
  assert.equal(said(t, closed('Closed.', task('B-001', { evidence: lines.map((text) => ({ text })) }))), '');
  assert.match(said(t, closed('Closed.', task('B-002', { acceptance: lines }))), /line missing/);
  const two = archive(block('B-001', 'Closed.'), block('B-002', say()));
  assert.match(said(t, { ...gone('B-001'), [ARCHIVE]: two }), /B-001/);
});

test('a line that was a plan first is read where it is filled in', (t) => {
  assert.equal(said(t, closed(`Looked for elsewhere: TODO\n\n${say()}`)), '');
});

test('a record that ends without a repair says why', (t) => {
  assert.equal(said(t, closed('Closed 2026-01-05. No repair: a duplicate of B-002, which has the fault.')), '');
  assert.match(said(t, closed('Closed 2026-01-05. No repair: none.')), /line missing/);
});

test('what was closed before, a feature and an archive that only moves are not asked', (t) => {
  const old = { [ARCHIVE]: archive(block('B-003', 'Closed: merged.')) };
  const more = `${old[ARCHIVE]}\n## Closed 2026-01-06\n\n${block('B-001', say())}`;
  assert.equal(said(t, { ...gone('B-001'), [ARCHIVE]: more }, old), '');
  assert.equal(said(t, { ...gone('F-001'), [ARCHIVE]: archive(block('F-001', 'Closed: merged.')) }), '');
  assert.equal(said(t, { [ARCHIVE]: '# Closed\n', 'docs/archive/backlog-2025.md': old[ARCHIVE] }, old), '');
});

test('trouble that came back closes with its own lines, not with those of the first time', (t) => {
  const first = { [ARCHIVE]: archive(block('B-001', say())) };
  const again = { ...gone('B-001'), [ARCHIVE]: `${first[ARCHIVE]}\n${block('B-001', 'Closed again: merged.')}` };
  assert.match(said(t, again, first), /B-001.*line missing/);
});

test('a record that closes in its place is asked too', (t) => {
  const shut = { [`${R}/B-001.json`]: record('B-001', { status: 'closed' }) };
  assert.match(said(t, shut), /records\/B-001\.json.*line missing/);
  assert.equal(said(t, { ...shut, [`${R}/B-001.md`]: `# B-001\n\n## Notes\n\n${say()}\n` }), '');
  assert.equal(said(t, { ...shut, 'docs/work/notes/B-001/2026-01-05-0900-seen.md': `${say()}\n` }), '');
});

test('what work:close writes is what the rule reads', async (t) => {
  const prose =
    '# B-001\n\n## Issue\n\nTwice.\n\n## Reproduce\n\nBuy two.\n\n## Check\n\nOnce.\n\n## Notes\n\n2026-01-02: opened.\n';
  const bug = json({
    version: 1,
    id: 'B-001',
    kind: 'bug',
    title: 'A price is shown twice',
    priority: 'P3',
    opened: '2026-01-02',
    reviewed: '2026-01-02',
  });
  const config = { records: R, tasks: T, layout: 'docs/work/layout.json', profiles: 'docs/work/profiles.json' };
  const close = async (evidence, note) => {
    const dir = broken(t, [], { [`${R}/B-001.json`]: bug, [`${R}/B-001.md`]: prose });
    for (const f of readdirSync(join(dir, T))) put(dir, { [`${T}/${f}`]: null });
    put(dir, {
      ...gone('F-001'),
      [config.layout]: json({ version: 1, segments: [{ text: '# Backlog\n\n' }, { records: 'all' }] }),
      [config.profiles]: json({ version: 1, profiles: [] }),
      ...(note && { 'docs/work/notes/B-001/2026-01-05-0900-seen.md': `${note}\n` }),
    });
    await closeRecord(dir, config, 'B-001', {
      evidence: `${evidence} No test: only the shop itself shows it.`,
      date: '2026-01-05',
    });
    git(dir, 'add', '-A');
    git(dir, 'commit', '-qm', 'close');
    return about(dir).join('\n');
  };
  assert.match(await close('#12 merged on green CI'), /B-001.*line missing/);
  assert.equal(await close(say({}, ' ')), '');
  assert.equal(await close('#12 merged on green CI', say()), '', 'the lines are in a note');
});
