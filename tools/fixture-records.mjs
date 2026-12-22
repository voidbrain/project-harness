// F-164-T01: a records-only PR skips the tool tests in CI, so no tool test may read this repository's own records: a
// record that broke one would turn the next code PR red, not its own. A test that copies this repository takes these
// invented records instead; tools/no-live-records.mjs, loaded by test:tools, fails a test that reads a live one.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

// what .harness.json's verification level counts as records here (docs/work/layout.json is a setting: notRecords)
export const LIVE = /^docs\/(?:work\/(?:records|tasks|notes)|archive|audits|BACKLOG\.md)(?:\/|$)/;

const step = (id, title, status) => ({
  version: 1,
  id,
  parent: id.slice(0, 5),
  title,
  goal: title,
  status,
  acceptance: ['An invented outcome', '2026-01-02, ready: an invented decision.'],
  dependsOn: [],
  resources: ['AGENTS.md'],
  capabilities: ['bounded-edit'],
  privacy: 'Invented.',
  validation: ['CI'],
  escalation: ['A larger scope goes to the owner'],
  effort: {
    size: 'small',
    estimate: '1 h agent',
    basis: 'Invented.',
    reviewed: '2026-01-02',
    agentHours: 1,
  },
  category: 'code',
  prs: [{ pr: 12, note: 'recorded' }],
  areas: ['one-version'],
});
const record = (id, kind, title) => ({
  [`docs/work/records/${id}.json`]: {
    version: 1,
    id,
    kind,
    title,
    priority: 'P2',
    opened: '2026-01-02',
    reviewed: '2026-01-02',
  },
  [`docs/work/records/${id}.md`]: `# ${id}\n\n## Issue\n\nInvented.\n\n## Reproduce\n\nInvented.\n\n## Check\n\nInvented.\n\n## Notes\n\n2026-01-02: opened; first step ${id}-T01.\n`,
});
const FILES = {
  ...record('B-007', 'bug', 'An invented bug'),
  ...record('F-008', 'feature', 'An invented feature'),
  'docs/work/tasks/B-007-T01.json': step('B-007-T01', 'Repair the invented lamp', 'ready'),
  'docs/work/tasks/F-008-T01.json': step('F-008-T01', 'Paint an invented fence', 'ready'),
  'docs/work/tasks/F-008-T02.json': step('F-008-T02', 'Order invented garden seeds', 'planned'),
  'docs/audits/2026-10-31.md': '# Invented audit\n\nThe README links this page.\n',
  'docs/archive/backlog-2026.md': '# Closed records 2026\n',
  'docs/archive/reconciliation-2026.md':
    '# Reconciliation log 2026\n\n## 2026-01-02 — invented-branch `0123abc`\n\nInvented.\n',
};
/** Writes the invented records into `root`, a copy made without the live ones. */
export function writeRecords(root) {
  for (const [path, content] of Object.entries(FILES)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), typeof content === 'string' ? content : JSON.stringify(content, null, 2) + '\n');
  }
}
