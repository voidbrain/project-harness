// F-173-T56: a bug record names its kind from one shared list of causes (tools/fault-kinds.json).
// Invented projects only; no git repository is needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { faultKinds, proposeKinds, earlierOfKind } from './new.mjs';

const harness = join(dirname(fileURLToPath(import.meta.url)), '..');

const bug = (id, issue, repair) =>
  `# ${id}\n\n## Issue\n\n${issue}\n\n## Reproduce\n\nRun it.\n\n## Check\n\nIt passes.\n\n## Notes\n\n2026-01-01: opened.\n2026-01-02: ${repair}\n`;

function project() {
  const root = mkdtempSync(join(tmpdir(), 'fault-kinds-'));
  mkdirSync(join(root, 'docs/work/records'), { recursive: true });
  const put = (id, issue, repair) => writeFileSync(join(root, `docs/work/records/${id}.md`), bug(id, issue, repair));
  put('B-001', 'The shop shows a stale copy of the price list after an edit.', 'Regenerated the list on save.');
  put('B-002', 'The invoice job is out of sync with the ledger.', 'Both read one table now.');
  put('B-003', 'The export ran before the import had finished.', 'The export waits for the import.');
  put('B-004', 'A stale copy of the menu stays on the kiosk.', 'The kiosk refreshes at start.');
  return root;
}

test('the list is data in one file: unique ids, a title and at least two signs each', () => {
  const kinds = faultKinds(harness);
  assert.ok(kinds.length >= 6);
  assert.equal(new Set(kinds.map((k) => k.id)).size, kinds.length);
  for (const k of kinds) {
    assert.match(k.id, /^[a-z]+(-[a-z]+)*$/);
    assert.ok(k.title.trim());
    assert.ok(k.signs.length >= 2, `${k.id} has too few signs`);
  }
});

test('a sign is a phrase of two words or more, so plain words never match a record', () => {
  for (const k of faultKinds(harness)) for (const s of k.signs) assert.match(s, /\S+\s+\S+/, `${k.id}: "${s}"`);
  const plain = 'The order of the rows is wrong and the list is empty when it opens.';
  assert.deepEqual(proposeKinds(faultKinds(harness), 'the order is empty'), []);
  assert.ok(proposeKinds(faultKinds(harness), plain).length <= 1);
});

test('proposeKinds names the kind whose signs the text holds, the strongest first', () => {
  const kinds = faultKinds(harness);
  const got = proposeKinds(kinds, 'A stale copy of the page; the copy is out of date.');
  assert.equal(got[0].id, 'stale-copy');
  assert.ok(got[0].signs.length >= 1);
  assert.deepEqual(proposeKinds(kinds, 'Nothing here points anywhere.'), []);
});

test('earlierOfKind lists the earlier records of that kind with their repairs, not itself', () => {
  const root = project();
  const kinds = faultKinds(harness);
  const earlier = earlierOfKind(root, kinds, 'stale-copy', 'B-004');
  assert.deepEqual(
    earlier.map((r) => r.id),
    ['B-001'],
  );
  assert.equal(earlier[0].repair, 'Regenerated the list on save.');
});

test('the shipped list is the same in the template and in this repository', () => {
  assert.equal(
    readFileSync(join(harness, 'tools/fault-kinds.json'), 'utf8'),
    readFileSync(join(harness, 'core/tools/fault-kinds.json'), 'utf8'),
  );
});
