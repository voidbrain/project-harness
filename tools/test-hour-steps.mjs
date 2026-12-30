// B-237: the hours of a step are written in steps of three minutes, in all five hour fields, and nothing finer. Run with:
// npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { checkWorkItems, effortTotals, migrateLedger, renderLedger, taskCatalog } from '../core/tools/work-items.mjs';

const config = {
  enabled: true,
  layout: 'docs/work/layout.json',
  records: 'docs/work/records',
  tasks: 'docs/work/tasks',
  profiles: 'docs/agents/model-profiles.json',
  views: 'committed',
  viewsReason: 'Fixture',
};

/** A project with one record, F-001, and `step(n, effort)` that writes its n-th step. */
const project = (t, settings = config) => {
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
  put('.harness.json', { workItems: settings });
  const profile = { id: 'one', model: 'invented', status: 'candidate', capabilities: ['bounded-edit'], evidence: [] };
  put(config.profiles, { version: 1, profiles: [profile] });
  migrateLedger(root, config);
  const step = (n, effort) => {
    const id = `F-001-T${String(n).padStart(2, '0')}`;
    put(`docs/work/tasks/${id}.json`, {
      version: 1,
      id,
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
      effort: { size: 'small', estimate: 'est', basis: 'Fixture', reviewed: '2026-12-29', agentHours: 1, ...effort },
    });
    return id;
  };
  return { root, put, step };
};

test('a step can take three minutes: every hour field takes steps of 0.05 h, and nothing finer', (t) => {
  const { root, step } = project(t);
  const refused = (extra) => {
    step(1, extra);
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

test('hours that add up to a whole number are that number: totals, the size of a record, and done plus left', (t) => {
  const keys = ['agentHours', 'ownerHours', 'baselineAgentHours', 'actualAgentHours'];
  const totals = ['remainingAgentHours', 'remainingOwnerHours', 'baselineAgentHours', 'actualAgentHours'];
  for (const [n, h] of [
    [20, 0.05],
    [10, 0.1],
    [40, 0.1],
    [160, 0.05],
    [3, 0.05],
  ]) {
    const effort = Object.fromEntries(keys.map((k) => [k, h]));
    const sum = effortTotals(Array.from({ length: n }, () => ({ status: 'planned', effort })));
    for (const k of totals) assert.equal(sum[k], Math.round(n * h * 20) / 20, `${n} times ${h}: ${k}`);
  }
  const planned = { ...config, featurePlans: true };
  const { root, put, step } = project(t, planned);
  put(
    'docs/work/records/F-001.md',
    '### F-001\n\nFeature\n\n| Signal | Priority | Status | Effort |\n|---|---|---|---|\n| 🔴 | 🔶 P2 | Open | 🟢 Small |\n\n<details>\n<summary>Evidence</summary>\n\nx\n\n</details>\n\n---\n\n',
  );
  // sixty steps of 0.1 h and forty of 0.05 h are 8 h: Large, not more
  for (let n = 1; n <= 99; n += 1) step(n, { agentHours: n <= 60 ? 0.1 : n === 99 ? 0.1 : 0.05 });
  assert.match(renderLedger(root, planned), /\| 🔴 Large \| \*\*Total\*\* \|/);
  // what is done and what is left make the estimate, never more than it
  let at = 0;
  for (let a = 1; a <= 60 && at < 98; a += 1)
    for (let b = 1; b <= 60 && at < 98; b += 1)
      if (a / 20 + b / 20 > (a + b) / 20)
        step((at += 1), {
          agentHours: a / 20,
          actualAgentHours: b / 20,
          actualSource: 'measured',
          estimateAgentHours: (a + b) / 20,
        });
  assert.equal(at, 98);
  const over = step(99, { agentHours: 1, actualAgentHours: 0.05, actualSource: 'measured', estimateAgentHours: 1 });
  put('docs/BACKLOG.md', renderLedger(root, planned));
  assert.deepEqual(checkWorkItems(root).staleEstimates, [over]);
});
