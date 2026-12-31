// F-173-T57: a repair made without a pull request is a note in its own file, and `new.mjs note --kind repair` asks for
// the eight lines (core/tools/repair-lines.mjs). Everything here is invented. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { note } from '../core/tools/new.mjs';

const lines = {
  Trouble: 'The shop total showed the price twice for a basket of two.',
  'Who handles it': 'the cart owner role; the release lead role takes over when it does not move in two days.',
  Cause: 'Measured: the basket sums its rows and then the discount rows again (cart.total, line 40).',
  Repair: 'The total sums rows once; the test covers a basket of one, two and none.',
  'If it fails': 'Revert the commit; stop after 2 tries; the release lead role is told.',
  Proof: 'In the note: the cart owner role runs the real basket by Friday.',
  'Looked for elsewhere': 'Searched the orders and invoices code for the same sum: 3 places found, all repaired here.',
  'Kept away by': 'a check: check-totals refuses a sum that counts a row twice.',
};
const text = (omit) =>
  Object.entries(lines)
    .filter(([k]) => k !== omit)
    .map(([k, v]) => `- ${k}: ${v}`)
    .join('\n');

function project(t) {
  const root = mkdtempSync(join(tmpdir(), 'repair-note-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'docs/work/records'), { recursive: true });
  writeFileSync(
    join(root, '.harness.json'),
    JSON.stringify({
      workItems: {
        enabled: true,
        layout: 'docs/work',
        records: 'docs/work/records',
        tasks: 'docs/work/tasks',
        profiles: 'docs/work/profiles',
      },
    }),
  );
  writeFileSync(join(root, 'docs/work/records/F-1.json'), '{}\n');
  return root;
}

test('a note of a repair with all eight lines is written in its own file', (t) => {
  const root = project(t);
  const made = note(root, 'F-1', ['--kind', 'repair', '--text', text()], '2099-01-02', '0930');
  assert.match(made.file, /^docs\/work\/notes\/F-1\/2099-01-02-0930-/);
  assert.match(readFileSync(join(root, made.file), 'utf8'), /Kept away by: a check/);
});

test('a note of a repair without a line is refused, naming the line, and writes nothing', (t) => {
  const root = project(t);
  assert.throws(
    () => note(root, 'F-1', ['--kind', 'repair', '--text', text('Looked for elsewhere')], '2099-01-02', '0930'),
    /Looked for elsewhere: line missing/,
  );
  assert.equal(existsSync(join(root, 'docs/work/notes')), false);
});

test('a plain note asks for no lines, and an unknown kind is refused', (t) => {
  const root = project(t);
  assert.ok(note(root, 'F-1', ['--text', 'Just a dated line.'], '2099-01-02', '0930').file);
  assert.throws(() => note(root, 'F-1', ['--kind', 'other', '--text', 'x'], '2099-01-02'), /--kind/);
});
