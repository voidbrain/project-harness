// F-173-T49: a page that names a path, a command or a script that is gone is found, with the page and the line. The rule
// is run on an invented project held in memory. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

test('a page that is built and never committed is not called gone', () => {
  const files = { ...BASE, 'README.md': '`docs/built.md`, `docs/out/a.md`, `docs/BACKLOG.md`, `docs/gone.md`\n' };
  const all = { 'package.json': '{ "scripts": {} }', ...files };
  const asked = [];
  // git's own answer: what .gitignore names, of the names it is asked for
  const git = (args, input) => {
    asked.push(args[0]);
    return {
      stdout: input
        .split('\0')
        .filter((p) => /^docs\/(?:built\.md|out\/)/.test(p))
        .join('\0'),
    };
  };
  const run = (stamp, more = {}) =>
    rule.find({ stamp, git, files: Object.keys(all), read: (f) => all[f] ?? '', ...more }).map(([, what]) => what);
  assert.deepEqual(run({ workItems: { enabled: true, views: 'built' } }), ['line 1 names docs/gone.md, which is gone']);
  assert.equal(new Set(asked).size, 1);
  assert.equal(asked.length, 1, 'git is asked once');
  // one that is committed, by the settings, and is not there is gone
  assert.equal(run({ workItems: { enabled: true, views: 'committed' } }).length, 2);
  assert.equal(run({}).length, 2);
});

test('the upgrade page shows the folder of the repositories from the home folder', () => {
  const page = readFileSync('docs/apply/upgrades/18-3.md', 'utf8');
  assert.doesNotMatch(page, /"repositories": \["\.\."\]/);
  assert.match(page, /"repositories": \["~\//);
});

// F-173-T80: the settings of .harness.json and the options of a tool that a page names are read from the tools' code
const CODE = {
  'tools/run.mjs':
    "const q = cfg.lander?.queueLimit;\nconst { minFreeGB } = cfg.disk;\nif (args.includes('--train')) go();\nconst { values } = parseArgs({ options: { 'dry-run': { type: 'boolean' } } });\nconst m = arg.match(/^--(template|to|json)$/);\n",
};

test('a setting and an option that the tools read are not found', () => {
  const page = [
    'With `lander.queueLimit` in `.harness.json`, and `disk.minFreeGB` (`.harness.json`, default 10).',
    'Run `node tools/run.mjs --train --dry-run`, `node tools/run.mjs --train=3 --to=v1 --json`,`git log --oneline`,',
    '`docs/a.md` in `.harness.json`, `npm run test -- --watch` and `node tools/run.mjs <path>`.',
  ].join('\n');
  assert.deepEqual(find({ ...BASE, ...CODE, 'README.md': page }), []);
});

test('a setting and an option that are gone are named with the page and the line', () => {
  const page = [
    '# Invented',
    'With `lander.queueLimt` in `.harness.json`, and `lender.queueLimit` there.',
    '```sh',
    'node tools/run.mjs --train --gone',
    '```',
    'Or `node tools/run.mjs --also-gone | head`.',
  ].join('\n');
  assert.deepEqual(find({ ...BASE, ...CODE, 'README.md': page }), [
    ['README.md', 'line 2 names lander.queueLimt, which no tool reads from .harness.json'],
    ['README.md', 'line 2 names lender.queueLimit, which no tool reads from .harness.json'],
    ['README.md', 'line 4 names --gone, which tools/run.mjs does not take'],
    ['README.md', 'line 6 names --also-gone, which tools/run.mjs does not take'],
  ]);
});

test('a setting is read only on a line about .harness.json, and a file name is not a setting', () => {
  const page = 'A `a.b` of `x.y` and `lander.gone`.\nThe `package.json` and `docs/a.md` in `.harness.json`.\n';
  assert.deepEqual(find({ ...BASE, ...CODE, 'README.md': page }), []);
});

test('a line that says it is an example, history or optional, a pattern and a made folder are no names that are gone', () => {
  const at = (line, more = {}, stamp = {}) =>
    find({ ...BASE, ...more, 'README.md': `${line}\n` }, undefined, stamp).map(([, what]) => what);
  assert.deepEqual(
    at('Such as `docs/gone.md`. Until 5.4 it wrote `docs/old.md`, e.g. `docs/x.md`. Optional: `docs/y.md`'),
    [],
  );
  assert.deepEqual(at('`docs/audits/YYYY-MM-DD-topic.md` and `docs/work/records/ID.md`'), []);
  assert.deepEqual(
    at('put `.claude/worktrees/` aside; "docs/BACKLOG.md"], `docs/SOLUTION.md` is the coordinator\'s'),
    [],
  );
  assert.deepEqual(at('Read `docs/gone.md`, it is not there'), ['line 1 names docs/gone.md, which is gone']);
});

test('a page copied from a stack is judged with that stack, and a link to a page of the stack is not gone', () => {
  const files = { ...BASE, 'docs/agents/p.md': '`docs/agents/refresh.md`, `docs/agents/gone.md`\n' };
  const stack = { 'solution/docs/agents/p.md': 'x\n', 'solution/docs/agents/refresh.md': 'x\n' };
  const stamp = { copied: { 'docs/agents/p.md': 'solution/docs/agents/p.md' }, template: { path: '.' } };
  assert.deepEqual(find({ ...files, ...stack }, undefined, stamp), [
    ['docs/agents/p.md', 'line 1 names docs/agents/gone.md, which is gone'],
  ]);
});

test('an option of npm, a method of a protocol and a path below an inner folder are no names that are gone', () => {
  const at = (line, more = {}) => find({ ...BASE, ...more, 'README.md': `${line}\n` }).map(([, what]) => what);
  assert.deepEqual(at('`npm run -s test`, `npm run --silent test`, `tools/list`, `tools/call`'), []);
  assert.deepEqual(at('`npm run -s gone`'), ['line 1 names npm run gone, which package.json lacks']);
  // the project has no folder core/ at its top: the page speaks from src/app
  const inner = { 'src/app/core/a.ts': 'x\n', 'web/e2e/b.ts': 'x\n' };
  assert.deepEqual(at('`core/a.ts`, `core/`, `e2e/b.ts`', inner), []);
  assert.deepEqual(at('`core/gone.ts`', inner), ['line 1 names core/gone.ts, which is gone']);
  // a folder that is at the top is read from there
  assert.equal(at('`tools/b.mjs`', { 'web/tools/b.mjs': 'x\n' }).length, 1);
});
