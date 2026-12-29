// F-173-T23: `work-items.mjs check` refuses an open step with two actors, and an owner's step that does not say what it
// asks; both were only warnings before. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { migrateLedger, renderLedger } from '../core/tools/work-items.mjs';

const config = {
  enabled: true,
  layout: 'docs/work/layout.json',
  records: 'docs/work/records',
  tasks: 'docs/work/tasks',
  profiles: 'docs/agents/model-profiles.json',
  views: 'committed',
  viewsReason: 'Fixture: the ledger is compared with the sources',
};
const check = (t, effort) => {
  const root = mkdtempSync(join(tmpdir(), 'harness one actor '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const put = (path, text) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  put(
    'docs/BACKLOG.md',
    '# Work\n\n<!-- recap:start -->\nDerived\n<!-- recap:end -->\n\n## Features\n\n### F-001\n\nFeature\n\n---\n\n',
  );
  put('.harness.json', JSON.stringify({ workItems: config }));
  put(
    config.profiles,
    JSON.stringify({
      version: 1,
      profiles: [{ id: 'one', model: 'invented', status: 'candidate', capabilities: ['bounded-edit'], evidence: [] }],
    }),
  );
  migrateLedger(root, config);
  put(
    'docs/work/tasks/F-001-T01.json',
    JSON.stringify({
      version: 1,
      id: 'F-001-T01',
      parent: 'F-001',
      title: 'One bounded change',
      goal: 'An invented goal',
      status: 'ready',
      acceptance: ['It is seen'],
      dependsOn: [],
      resources: ['docs/a.md'],
      capabilities: ['bounded-edit'],
      privacy: 'none',
      validation: ['npm test'],
      escalation: ['Escalate'],
      ...(effort.ownerKind && { ownerLink: 'docs/BACKLOG.md' }),
      effort: { size: 'small', estimate: 'est', basis: 'Fixture', reviewed: '2026-12-29', ...effort },
    }),
  );
  put('docs/BACKLOG.md', renderLedger(root, config));
  const r = spawnSync(process.execPath, [resolve('core/tools/work-items.mjs'), 'check'], {
    cwd: root,
    encoding: 'utf8',
  });
  return { code: r.status, out: r.stdout + r.stderr };
};

test('a step has one actor, and an owner step says what it asks', (t) => {
  const good = check(t, { agentHours: 0, ownerHours: 0.5, ownerKind: 'decision' });
  assert.equal(good.code, 0, good.out);
  const two = check(t, { agentHours: 0.25, ownerHours: 0.5, ownerKind: 'procedure' });
  assert.equal(two.code, 1);
  assert.match(two.out, /✗ 1 open step\(s\) have more than one actor.*F-001-T01/);
  const unsaid = check(t, { agentHours: 0, ownerHours: 0.5 });
  assert.equal(unsaid.code, 1);
  assert.match(unsaid.out, /✗ 1 open step\(s\) whose turn it is owe ownerHours without effort\.ownerKind.*F-001-T01/);
});
