// The invented projects that the tests of work-items.mjs share (test-work-items.mjs).
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { archiveRecap } from '../core/tools/archive-recap.mjs';
import { migrateLedger, renderLedger } from '../core/tools/work-items.mjs';

export const sha = 'a'.repeat(40),
  config = {
    enabled: true,
    layout: 'docs/work/layout.json',
    records: 'docs/work/records',
    tasks: 'docs/work/tasks',
    profiles: 'docs/agents/model-profiles.json',
    // F-140-T01 (deliberate change): built views became the default; most fixtures compare a committed ledger.
    views: 'committed',
    viewsReason: 'Fixture: these tests compare the committed ledger with the sources',
  };
export function dir(t) {
  const p = mkdtempSync(join(tmpdir(), 'harness work items '));
  t.after(() => rmSync(p, { recursive: true, force: true }));
  return p;
}
export function json(path, value) {
  mkdirSync(resolve(path, '..'), { recursive: true });
  writeFileSync(path, JSON.stringify(value));
}
export function fixture(t) {
  const root = dir(t);
  mkdirSync(join(root, 'docs'));
  writeFileSync(
    join(root, 'docs/BACKLOG.md'),
    '# Work\n\n<!-- recap:start -->\nDerived\n<!-- recap:end -->\n\n## Bugs\n\n### B-001\n\nBug\n\n---\n\n## Features\n\n### F-001\n\nFeature\n\n---\n\n',
  );
  json(join(root, '.harness.json'), { workItems: config });
  return root;
}
export function task(id = 'F-001-T01') {
  return {
    version: 1,
    id,
    parent: 'F-001',
    title: 'One bounded change',
    goal: 'Implement an explicit outcome',
    status: 'ready',
    acceptance: ['Observable result'],
    dependsOn: [],
    resources: ['src/a.ts'],
    capabilities: ['typescript'],
    privacy: 'local-only',
    validation: ['node --test named-fixture'],
    escalation: ['Stop on contract ambiguity'],
  };
}
// F-059: with feature plans every record has a step; the fixture bug gets a closed one.
export function bugStep(root) {
  json(join(root, config.tasks, 'B-001-T01.json'), {
    ...task('B-001-T01'),
    parent: 'B-001',
    status: 'closed',
    effort: { size: 'small', estimate: 'done', basis: 'Fixture', reviewed: '2026-11-12', agentHours: 0 },
  });
  const record = join(root, config.records, 'B-001.md');
  writeFileSync(
    record,
    readFileSync(record, 'utf8').replace('Bug', 'Bug\n\n<details>\n<summary>Evidence</summary>\n\nx\n\n</details>'),
  );
}
export function profiles(root) {
  json(join(root, config.profiles), {
    version: 1,
    profiles: [
      {
        id: 'local-candidate',
        model: 'unmeasured-local',
        status: 'candidate',
        capabilities: ['typescript'],
        evidence: [],
      },
    ],
  });
}

export function closable(t, { status = 'implemented', recap = false } = {}) {
  const root = fixture(t);
  migrateLedger(root, config);
  bugStep(root);
  profiles(root);
  writeFileSync(
    join(root, config.records, 'F-001.md'),
    [
      '### F-001',
      '',
      '**Feature**',
      '',
      '| Signal | Priority | Status | Effort |',
      '|:---:|---|---|---|',
      '| 🟡 | 🔶 P2 | Implemented | 🟢 Small |',
      '',
      '💻 **→ Human action required: No**<br />Next: ship it.',
      '',
      '| | |',
      '|---|---|',
      '| **Issue** | Something. See [notes](../../reviews/x.md). |',
      '| **Reproduce** | Steps. |',
      '| **Check** | A check. |',
      '',
      '<details>',
      '<summary>Next action, estimates and evidence</summary>',
      '',
      '**Next action / closure evidence:** Implemented.',
      '',
      '**Estimates:** Small. Not a measurement.',
      '',
      '| Field | Value |',
      '|---|---|',
      '| PR / evidence | #9 |',
      '| Opened | 2026-11-20 |',
      '| Verification | Pending: CI |',
      '| Reviewed | 2026-11-20 |',
      '',
      '</details>',
      '',
      '---',
      '',
    ].join('\n'),
  );
  json(join(root, config.tasks, 'F-001-T01.json'), {
    ...task(),
    status,
    effort: { size: 'small', estimate: '0.25 h', basis: 'Fixture.', reviewed: '2026-11-20', agentHours: 0.25 },
  });
  let archive =
    '# Closed backlog — 2026\n\nClosed records.\n\n## Closed 2026-11-23\n\n### B-000\n\n**Old**\n\n💻 **→ Human action required: No**<br />Closed 2026-11-23: done.\n\n<details>\n<summary>E</summary>\n\n**Next action / closure evidence:** Closed 2026-11-23: done.\n\n</details>\n\n---\n';
  if (recap) archive = archiveRecap(archive);
  mkdirSync(join(root, 'docs/archive'), { recursive: true });
  writeFileSync(join(root, 'docs/archive/backlog-2026.md'), archive);
  writeFileSync(join(root, 'docs/BACKLOG.md'), renderLedger(root, config));
  return root;
}
export function markdownRecord(t, { status = 'Open', next = 'from tasks.', rows = [], extra = '', cue = 'No' } = {}) {
  const root = closable(t, { status: 'ready' });
  const planned = { ...config, featurePlans: true };
  json(join(root, '.harness.json'), { workItems: planned });
  // The bug in the shared fixture, written out in full: its only step is closed, so it reads Implemented.
  writeFileSync(
    join(root, config.records, 'B-001.md'),
    readFileSync(join(root, config.records, 'F-001.md'), 'utf8')
      .replace('### F-001', '### B-001')
      .replace('**Feature**', '**An invented bug**')
      .replace('| 🔶 P2 |', '| 🔹 P3 |'),
  );
  writeFileSync(
    join(root, config.records, 'F-001.md'),
    [
      '### F-001',
      '',
      '**An invented feature | with a bar**',
      '',
      '| Signal | Priority | Status | Effort |',
      '|:---:|---|---|---|',
      `| 🔴 | 🔺 P1 | ${status} | 🟢 Small |`,
      '',
      `${cue === 'No' ? '💻' : '🧑'} **→ Human action required: ${cue}**<br />Next: ${next}`,
      '',
      '| | |',
      '|---|---|',
      '| **Issue** | Something \\| broken. See [notes](../../reviews/x.md). |',
      '| **Reproduce** | Invented steps. |',
      '| **Check** | An invented check. |',
      '',
      '<details>',
      '<summary>Next action, estimates and evidence</summary>',
      '',
      '**Next action / closure evidence:** 2026-11-21: waiting on the invented vendor quote.',
      '',
      '**Estimates:** Small. Not a measurement.',
      '',
      '| Field | Value |',
      '|---|---|',
      '| PR / evidence | #9 |',
      ...rows,
      '| Opened | 2026-11-20 |',
      '| Verification | Pending |',
      '| Reviewed | 2026-11-22 |',
      '',
      '</details>',
      extra,
      '',
      '---',
      '',
    ].join('\n'),
  );
  return { root, planned };
}
