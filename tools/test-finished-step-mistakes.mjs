// F-173-T39: the mistakes a reader found in finished steps are refused; one example refused, one accepted for each.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { delimiter, join } from 'node:path';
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

test('"left:" in small letters is read as "Left:" is', () => {
  assert.match(mistakes(step({}, '2026-12-30, built; left: the docs page.')).join('\n'), /work left/);
  assert.deepEqual(mistakes(step({}, '2026-12-30, built; left: CI')), []);
  assert.deepEqual(mistakes(step({}, '2026-12-30, built; left: nothing.')), []);
  // a word that ends in it, or a place, is none
  assert.deepEqual(mistakes(step({}, '2026-12-30, built; the menu opens on the left.')), []);
});

test('the refusal says what to do: hours 0 for the check of somebody else, planned for work of a builder', () => {
  const said = [
    mistakes(step({ effort: { agentHours: 2 } })).join('\n'),
    mistakes(step({}, '2026-12-30: Left: the docs page.')).join('\n'),
    mistakes(step({ effort: { agentHours: 1 } }, '2026-12-30: Left: the docs page.')).join('\n'),
  ];
  for (const text of said) {
    assert.match(text, /only somebody else's check is left: .*agentHours to 0/);
    assert.match(text, /a builder has work: .*"planned"/);
  }
  for (const page of ['docs/backlog/review.md', 'core/docs/backlog/review.md'])
    assert.match(
      readFileSync(page, 'utf8'),
      /only somebody else's check is left[^.]*hours 0[^.]*builder has work[^.]*planned/,
      page,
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
  // F-173-T84: any dependsOn no longer suffices; it must be the step that builds the thing (tools/test-owner-question.mjs)
  const service = { id: 'F-001-T00', parent: 'F-001', title: 'The service' };
  assert.deepEqual(mistakes(step({ dependsOn: ['F-001-T00'] }, line), { tasks: [service] }), []);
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

/** An invented project with the record F-001: `put` writes one of its steps with this newest line. */
function project(t) {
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
  const put = (line, id = 'F-001-T01') => {
    write(`docs/work/tasks/${id}.json`, {
      ...base,
      id,
      status: 'implemented',
      acceptance: ['Observable', line],
      effort: { size: 'small', estimate: '0 h left', basis: 'Fixture', reviewed: '2026-12-30', agentHours: 0 },
    });
    write('docs/BACKLOG.md', renderLedger(root, config));
  };
  return { root, write, put };
}

test('check:work refuses a step with such a mistake and passes one without', (t) => {
  const { root, put } = project(t);
  put('2026-12-30: Left: the docs page.');
  assert.throws(() => checkWorkItems(root), /F-001-T01/);
  put('2026-12-30, built. Left: CI');
  assert.doesNotThrow(() => checkWorkItems(root));
});

/** The step ids check:work refuses, and how many git processes it started. */
function judged(t, root) {
  const bin = mkdtempSync(join(tmpdir(), 'counted git '));
  t.after(() => rmSync(bin, { recursive: true, force: true }));
  const log = join(bin, 'calls'),
    was = process.env.PATH;
  writeFileSync(log, '');
  writeFileSync(join(bin, 'git'), `#!/bin/sh\necho "$1" >> '${log}'\nPATH='${was}' exec git "$@"\n`, { mode: 0o755 });
  process.env.PATH = `${bin}${delimiter}${was}`;
  let said = '';
  try {
    checkWorkItems(root);
  } catch (e) {
    said = e.message;
  } finally {
    process.env.PATH = was;
  }
  const ids = [...new Set(said.match(/F-001-T\d+/g))].sort();
  return { ids, calls: readFileSync(log, 'utf8').split('\n').filter(Boolean).length };
}
const WRONG = '2026-12-30: Left: the docs page.';
/** A project whose `main` holds these steps, each with a mistake. */
function published(t, count) {
  const made = project(t);
  const ids = Array.from({ length: count }, (_, i) => `F-001-T${String(i + 1).padStart(2, '0')}`);
  for (const id of ids) made.put(WRONG, id);
  const git = (...args) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], {
      cwd: made.root,
      stdio: 'ignore',
      maxBuffer: 64 * 1024 * 1024,
    });
  git('init', '-q', '-b', 'main');
  git('add', '-A');
  git('commit', '-q', '-m', 'main');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  return { ...made, git };
}

test('only the steps a branch adds or changes are judged: committed, staged, not committed and new', (t) => {
  const { root, put, git } = published(t, 5);
  assert.deepEqual(judged(t, root).ids, []);
  put(`${WRONG} Also a picture.`, 'F-001-T01');
  git('add', '-A');
  git('commit', '-q', '-m', 'one');
  put(`${WRONG} Also a picture.`, 'F-001-T02');
  git('add', '-A');
  put(`${WRONG} Also a picture.`, 'F-001-T03');
  put(WRONG, 'F-001-T06');
  assert.deepEqual(judged(t, root).ids, ['F-001-T01', 'F-001-T02', 'F-001-T03', 'F-001-T06']);
});

test('check:work starts no git process for each step', (t) => {
  const few = judged(t, published(t, 2).root).calls,
    many = judged(t, published(t, 40).root).calls;
  assert.equal(many, few);
});
