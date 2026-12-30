// B-237: the hours of a step are written in steps of three minutes, in all five hour fields, and nothing finer. Run with:
// npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { migrateLedger, taskCatalog } from '../core/tools/work-items.mjs';

const config = {
  enabled: true,
  layout: 'docs/work/layout.json',
  records: 'docs/work/records',
  tasks: 'docs/work/tasks',
  profiles: 'docs/agents/model-profiles.json',
  views: 'committed',
  viewsReason: 'Fixture',
};

test('a step can take three minutes: every hour field takes steps of 0.05 h, and nothing finer', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'harness hour steps '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const put = (path, value) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), typeof value === 'string' ? value : JSON.stringify(value));
  };
  put(
    'docs/BACKLOG.md',
    '# Work\n\n<!-- recap:start -->\n<!-- recap:end -->\n\n## Features\n\n### F-001\n\nFeature\n\n---\n\n',
  );
  put('.harness.json', { workItems: config });
  const profile = { id: 'one', model: 'invented', status: 'candidate', capabilities: ['bounded-edit'], evidence: [] };
  put(config.profiles, { version: 1, profiles: [profile] });
  migrateLedger(root, config);
  const refused = (extra) => {
    put('docs/work/tasks/F-001-T01.json', {
      version: 1,
      id: 'F-001-T01',
      parent: 'F-001',
      title: 'One bounded change',
      goal: 'An invented goal',
      status: 'implemented',
      acceptance: ['It is seen'],
      dependsOn: [],
      resources: ['docs/a.md'],
      capabilities: ['bounded-edit'],
      privacy: 'none',
      validation: ['npm test'],
      escalation: ['Escalate'],
      effort: { size: 'small', estimate: 'est', basis: 'Fixture', reviewed: '2026-12-29', agentHours: 1, ...extra },
    });
    try {
      taskCatalog(root, config);
      return null;
    } catch (error) {
      return error.message;
    }
  };
  for (const key of ['agentHours', 'ownerHours', 'baselineAgentHours', 'estimateAgentHours', 'actualAgentHours']) {
    const source = key === 'actualAgentHours' ? { actualSource: 'measured' } : {};
    // Up to a day's work, and as a sum of twentieths gives it too: 3 * 0.05 is 0.15000000000000002.
    for (let i = 0; i <= 160; i += 1)
      for (const v of [i / 20, i * 0.05]) assert.equal(refused({ [key]: v, ...source }), null, `${key} ${v}`);
    for (const v of [0.01, 0.07, 0.051, 1.33, -0.05, 200.05, '0.05', null])
      assert.match(refused({ [key]: v, ...source }) ?? 'taken', /Invalid task effort/, `${key} ${v}`);
  }
  // Days stay quarters.
  assert.match(refused({ agentHours: undefined, days: 0.05 }) ?? 'taken', /Invalid task effort/);
});
