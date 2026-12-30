// F-173-T39: the mistakes a reader found in finished steps are refused; one example refused, one accepted for each.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { finishedStepMistakes, checkWorkItems, migrateLedger, renderLedger } from '../core/tools/work-items.mjs';

const step = (over = {}, line = '2026-12-30, built. Test: tools/test-x.mjs') => ({
  id: 'F-001-T01',
  parent: 'F-001',
  status: 'implemented',
  acceptance: ['Observable result', line],
  dependsOn: [],
  effort: { agentHours: 0 },
  ...over,
});
const mistakes = (t, ctx = {}) => finishedStepMistakes(t, { exists: () => true, ...ctx });

test('a step implemented with "Left:" work after it is refused; "Left: CI" and "Left: merge on green CI" pass', () => {
  const left = step({ effort: { agentHours: 1 } }, '2026-12-30, built. Left: the upgrade note.');
  assert.match(mistakes(left).join('\n'), /F-001-T01.*Left/);
  for (const ci of ['Left: CI', 'Left: merge on green CI', 'Open: CI.'])
    assert.deepEqual(mistakes(step({}, `2026-12-30, built. ${ci}`)), []);
  assert.deepEqual(mistakes(step({ status: 'ready' }, '2026-12-30: Left: the upgrade note.')), []);
});

test('implemented with hours and nothing left, or with none and work left, is refused', () => {
  assert.match(mistakes(step({ effort: { agentHours: 2 } })).join('\n'), /hours/);
  assert.match(mistakes(step({}, '2026-12-30: Left: the docs page.')).join('\n'), /hours/);
  assert.deepEqual(
    mistakes(step({ effort: { agentHours: 1 } }, '2026-12-30: Left: the docs page.')).filter((m) => /hours/.test(m)),
    [],
  );
});

test('a question to the owner in prose needs ownerKind and ownerLink', () => {
  const ask = '2026-12-30, built. Does the owner want the second form?';
  assert.match(mistakes(step({}, ask)).join('\n'), /owner/);
  assert.deepEqual(
    mistakes(step({ effort: { agentHours: 0, ownerKind: 'decision' }, ownerLink: 'docs/x.md' }, ask)),
    [],
  );
});

test('"uses X once X ships" is refused unless a step waits on X', () => {
  const line = '2026-12-30, built. The lander uses the check once the service ships.';
  assert.match(mistakes(step({}, line)).join('\n'), /once/);
  assert.deepEqual(mistakes(step({ dependsOn: ['F-001-T00'] }, line)), []);
});

test('a cited approved picture is a file of the repository', () => {
  const at = (p) => `2026-12-30, built. Approved mock: ${p}`;
  assert.match(mistakes(step({}, at('https://example.org/m.png'))).join('\n'), /picture|mock/);
  assert.match(mistakes(step({}, at('/Users/x/m.png'))).join('\n'), /picture|mock/);
  assert.match(mistakes(step({}, at('docs/mocks/m.png')), { exists: () => false }).join('\n'), /picture|mock/);
  assert.deepEqual(mistakes(step({}, at('docs/mocks/m.png'))), []);
});

const FORMS = {
  backticks: '`docs/mocks/m.png`',
  'round brackets': '(docs/mocks/m.png)',
  'square brackets': '[docs/mocks/m.png]',
  'angle brackets': '<docs/mocks/m.png>',
  'double quotes': '"docs/mocks/m.png"',
  'single quotes': "'docs/mocks/m.png'",
  'curly quotes': '\u201cdocs/mocks/m.png\u201d',
  'a link': '[the picture](docs/mocks/m.png)',
  'a link with a file name as its text': '[m.png](docs/mocks/m.png)',
  'a link with a title': '[the picture](docs/mocks/m.png "Orders")',
  'an image': '![m.png](docs/mocks/m.png)',
  'a link in backticks and brackets': '([`m.png`](docs/mocks/m.png)).',
};
for (const [form, written] of Object.entries(FORMS))
  test(`the path of an approved picture is read without what stands round it: ${form}`, () => {
    const asked = [];
    const line = `2026-12-30, built. Approved mock: ${written}`;
    const found = (there) => mistakes(step({}, line), { exists: (p) => (asked.push(p), there) });
    assert.deepEqual(found(true), []);
    assert.match(found(false).join('\n'), /the approved picture docs\/mocks\/m\.png is not a file/);
    assert.deepEqual([...new Set(asked)], ['docs/mocks/m.png']);
    const outside = line.replace('docs/mocks/m.png', '/Users/x/m.png');
    assert.match(mistakes(step({}, outside)).join('\n'), /the approved picture \/Users\/x\/m\.png is not/);
  });

test('"Left: none" and "Left: CI and merge" are no work left', () => {
  for (const none of [
    'Left: none',
    'Left: None.',
    'Left: CI and merge',
    'Left: green CI and the merge.',
    'Open: merge',
  ])
    assert.deepEqual(mistakes(step({}, `2026-12-30, built. ${none}`)), [], none);
  for (const some of ['Left: none of the pages is read', 'Left: CI and the docs page', 'Left: merge the two pages'])
    assert.match(mistakes(step({}, `2026-12-30, built. ${some}`)).join('\n'), /Left/, some);
});

test('an open step whose parent record is archived is refused', () => {
  assert.match(
    mistakes(step({ status: 'ready' }, '2026-12-30: planned.'), { parentArchived: true }).join('\n'),
    /archived/,
  );
  assert.deepEqual(mistakes(step({ status: 'closed' }), { parentArchived: true }), []);
  assert.deepEqual(mistakes(step({ status: 'ready' }, '2026-12-30: planned.'), { parentArchived: false }), []);
});

test('check:work refuses a step with such a mistake and passes one without', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'finished step '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (p, v) => {
    mkdirSync(join(root, p, '..'), { recursive: true });
    writeFileSync(join(root, p), typeof v === 'string' ? v : JSON.stringify(v));
  };
  write('.harness.json', {
    workItems: {
      enabled: true,
      layout: 'docs/work/layout.json',
      records: 'docs/work/records',
      tasks: 'docs/work/tasks',
      profiles: 'docs/agents/model-profiles.json',
      views: 'committed',
      viewsReason: 'Fixture',
    },
  });
  write('docs/agents/model-profiles.json', { version: 1, profiles: [] });
  write(
    'docs/BACKLOG.md',
    '# Work\n\n<!-- recap:start -->\nDerived\n<!-- recap:end -->\n\n## Bugs\n\n### B-001\n\nBug\n\n---\n\n## Features\n\n### F-001\n\nFeature\n\n---\n\n',
  );
  const config = JSON.parse(readFileSync(join(root, '.harness.json'), 'utf8')).workItems;
  migrateLedger(root, config);
  const base = {
    version: 1,
    id: 'F-001-T01',
    parent: 'F-001',
    title: 'T',
    goal: 'G',
    dependsOn: [],
    resources: ['src/a.ts'],
    capabilities: ['x'],
    privacy: 'local-only',
    validation: ['v'],
    escalation: ['e'],
  };
  const put = (line) => {
    write('docs/work/tasks/F-001-T01.json', {
      ...base,
      status: 'implemented',
      acceptance: ['Observable', line],
      effort: { size: 'small', estimate: '0 h left', basis: 'Fixture', reviewed: '2026-12-30', agentHours: 0 },
    });
    write('docs/BACKLOG.md', renderLedger(root, config));
  };
  put('2026-12-30: Left: the docs page.');
  assert.throws(() => checkWorkItems(root), /F-001-T01/);
  put('2026-12-30, built. Left: CI');
  assert.doesNotThrow(() => checkWorkItems(root));
});
