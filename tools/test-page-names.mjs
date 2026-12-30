// F-173-T49: a page that names a path, a command or a script that is gone is found, with the page and the line. The rule
// is run on an invented project held in memory. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAGES } from '../core/tools/instruction-pages.mjs';

const rule = PAGES.find((r) => r.name === 'page-names-exist');
/** What the rule finds in an invented project: its files (a name and its text) and the scripts of its package.json. */
const find = (files, scripts = { test: 'x' }, stamp = {}) => {
  const all = { 'package.json': JSON.stringify({ scripts }), ...files };
  return rule.find({ stamp, files: Object.keys(all), read: (f) => all[f] ?? '' });
};
const BASE = { 'tools/a.mjs': 'x\n', 'docs/a.md': 'More.\n', 'docs/agents/b.md': 'x\n' };

test('the rule exists and counts what stood before', () => {
  assert.ok(rule?.counted);
  assert.deepEqual(rule.asks, ['568c622d']);
});

test('a page that names what exists, or what is not a name, is not found', () => {
  const page = [
    '# Invented',
    '`tools/a.mjs`, `node tools/a.mjs`, `npm test`, `npm run test`, [a](docs/a.md), [b](docs/a.md#top), `src/**`,',
    '`tools/<name>.mjs`, `docs/x/${id}.md`, https://example.com/a/b.md, `git ls-files docs/*.md`, `docs/`,',
    '`tools/a.mjs:12`, `npm run <script>`, `a/b` and the file `x.json`.',
  ].join('\n');
  assert.deepEqual(find({ ...BASE, 'README.md': page, 'docs/agents/c.md': '[a](../a.md)\n' }), []);
});

test('a path, a script and a link that are gone are named with the page and the line', () => {
  const found = find({
    ...BASE,
    'README.md': '# Invented\n\nRun\n`node tools/gone.mjs` first, `npm run gone`, then [it](docs/gone.md).\n',
  });
  assert.deepEqual(
    found.map(([file, what]) => [file, what]),
    [
      ['README.md', 'line 4 names tools/gone.mjs, which is gone'],
      ['README.md', 'line 4 names npm run gone, which package.json lacks'],
      ['README.md', 'line 4 names docs/gone.md, which is gone'],
    ],
  );
});

test('the pages read are the ones that tell a project of its code', () => {
  const gone = '`tools/gone.mjs`\n';
  for (const page of ['AGENTS.md', 'README.md', 'docs/STYLE-GUIDE.md', 'docs/agents/areas.md', 'docs/guides/x.md'])
    assert.equal(find({ ...BASE, [page]: gone }).length, 1, page);
  for (const page of ['docs/archive/a.md', 'docs/audits/2026-01-02.md', 'docs/work/records/F-001.md', 'src/a.ts'])
    assert.deepEqual(find({ ...BASE, [page]: gone }), [], page);
});

test('a page copied from the harness is judged in the harness, where it can be repaired', () => {
  const files = { ...BASE, 'docs/agents/c.md': '`tools/gone.mjs`\n' };
  const copied = { 'docs/agents/c.md': 'core/docs/agents/c.md' };
  assert.deepEqual(find(files, undefined, { copied, template: { path: '~/Projects/project-harness' } }), []);
  assert.equal(find(files, undefined, { copied, template: { path: '.' } }).length, 1);
});

test('a link is read from the page that holds it', () => {
  assert.deepEqual(find({ ...BASE, 'docs/agents/c.md': '[a](../a.md) [b](b.md) [c](../gone.md)\n' }), [
    ['docs/agents/c.md', 'line 1 names ../gone.md, which is gone'],
  ]);
});

test('a page of the template that the harness has no copy of is judged where it stands', () => {
  const page =
    '`tools/a.mjs`, `tools/s.mjs`, `docs/agents/b.md`, [b](b.md), [s](solution-profile.md), `tools/gone.mjs`\n';
  const files = {
    ...BASE,
    'core/docs/agents/refresh.md': page,
    'core/docs/agents/b.md': '`tools/gone.mjs`\n', // its copy is judged, once
    'solution/docs/agents/solution-profile.md': 'x\n',
    'solution/tools/s.mjs': 'x\n',
  };
  assert.deepEqual(find(files, undefined, { template: { path: '.' } }), [
    ['core/docs/agents/refresh.md', 'line 1 names tools/gone.mjs, which is gone'],
  ]);
  // a project has no template of its own: a folder core/ is its code
  assert.deepEqual(find(files, undefined, { template: { path: '~/Projects/project-harness' } }), []);
});
