// Tests that read this repository's own records. CI runs them on every PR (npm run test:records), also on one that
// changes only records and so skips test:tools (F-164-T01): the PR that breaks one is the one that turns red.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { headerSegment } from '../core/tools/work-items.mjs';

// F-149-T03: this repository's ledger header is generated from its reconciliation log, never written by hand: the layout
// carries the header segment, and the header names the newest `## <date> — <branch> `<sha>`` entry.
test("F-149-T03: this repository's ledger header names the newest reconciliation entry's sha", () => {
  const repo = resolve(import.meta.dirname, '..');
  const layout = JSON.parse(readFileSync(join(repo, 'docs/work/layout.json'), 'utf8'));
  assert.ok(
    layout.segments.some((s) => s.header === 'docs/archive'),
    'docs/work/layout.json uses the {"header": "docs/archive"} segment',
  );
  const log = readFileSync(
    join(
      repo,
      'docs/archive',
      readdirSync(join(repo, 'docs/archive'))
        .filter((f) => /^reconciliation-\d{4}\.md$/.test(f))
        .sort()
        .at(-1),
    ),
    'utf8',
  );
  const shas = [...log.matchAll(/^## \d{4}-\d{2}-\d{2} — [A-Za-z0-9._/-]+ `([0-9a-f]{7,40})`$/gm)].map((m) => m[1]);
  assert.ok(shas.length, 'the log has entries in the generated form');
  assert.match(
    headerSegment(repo, 'docs/archive'),
    new RegExp(`^Current work ledger, reviewed .* \`${shas.at(-1)}\`\\. `),
  );
});

// F-173-T02: an open answer of the harness names a step of this repository that is still open.
test('F-173-T02: each open rule of the harness has its open step here', () => {
  const repo = resolve(import.meta.dirname, '..');
  const { rules } = JSON.parse(readFileSync(join(repo, 'core/tools/rules-enforced.json'), 'utf8'));
  for (const [id, { by, step }] of Object.entries(rules)) {
    if (by !== 'open') continue;
    const { status } = JSON.parse(readFileSync(join(repo, `docs/work/tasks/${step}.json`), 'utf8'));
    assert.ok(!['implemented', 'verified', 'closed'].includes(status), `${id}: ${step} is ${status}`);
  }
});
