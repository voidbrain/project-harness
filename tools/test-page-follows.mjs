// F-173-T79: a branch that changes the options of a tool, or of an npm script, which a page names, and leaves that page as
// it was, is refused with the page and the line. The rule is run on invented projects held in memory.
// Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAGE_FOLLOWS } from '../core/tools/page-follows.mjs';

const [rule] = PAGE_FOLLOWS;
const lines = (a, b) => {
  const left = new Map();
  for (const l of (b ?? '').split('\n')) left.set(l, (left.get(l) ?? 0) + 1);
  return (a ?? '').split('\n').filter((l) => {
    const n = left.get(l) ?? 0;
    if (n) left.set(l, n - 1);
    return !n && l.trim();
  });
};
/** What the rule finds on an invented branch: the files before, and the files after (a missing one is removed). */
const find = (before, after, stamp = {}) => {
  const names = [...new Set([...Object.keys(before), ...Object.keys(after)])];
  const changed = new Map(
    names.filter((f) => before[f] !== after[f]).map((f) => [f, !(f in before) ? 'A' : !(f in after) ? 'D' : 'M']),
  );
  const read = (f) => after[f] ?? '';
  const was = (f) => (changed.has(f) ? (before[f] ?? null) : read(f));
  return rule.find({
    stamp,
    base: 'abc',
    changed,
    files: Object.keys(after),
    read,
    was,
    parse: (t) => JSON.parse(t),
    added: (f) => lines(read(f), was(f)),
  });
};
const TOOL = (extra = '') => `// a tool\nconst flags = ['--json'${extra}];\n`;
const PAGE = '# Invented\n\nSome words.\nRun `node tools/a.mjs --json` to list.\n';
const scripts = (s) => JSON.stringify({ scripts: s });

test('the rule is one that refuses what this branch does, and answers the rule of the page', () => {
  assert.equal(rule.name, 'page-follows');
  assert.ok(!rule.counted);
  assert.deepEqual(rule.asks, ['568c622d']);
});

test('a tool that a page names changes its options and the page stays: refused with the page and the line', () => {
  const found = find(
    { 'tools/a.mjs': TOOL(), 'README.md': PAGE },
    { 'tools/a.mjs': TOOL(", '--all'"), 'README.md': PAGE },
  );
  assert.equal(found.length, 1);
  assert.equal(found[0][0], 'README.md');
  assert.match(found[0][1], /line 4 names tools\/a\.mjs/);
  assert.match(found[0][1], /--all/);
});

test('an option that is taken out is refused as well', () => {
  const found = find(
    { 'tools/a.mjs': TOOL(", '--all'"), 'README.md': PAGE },
    { 'tools/a.mjs': TOOL(), 'README.md': PAGE },
  );
  assert.deepEqual(
    found.map(([file]) => file),
    ['README.md'],
  );
});

test('a page that changed with the tool follows it', () => {
  assert.deepEqual(
    find(
      { 'tools/a.mjs': TOOL(), 'README.md': PAGE },
      { 'tools/a.mjs': TOOL(", '--all'"), 'README.md': `${PAGE}Add --all for the rest.\n` },
    ),
    [],
  );
});

test('a repair that no page speaks of passes: no option changed, or no page names the tool', () => {
  assert.deepEqual(
    find({ 'tools/a.mjs': TOOL(), 'README.md': PAGE }, { 'tools/a.mjs': `${TOOL()}// repaired\n`, 'README.md': PAGE }),
    [],
  );
  assert.deepEqual(
    find({ 'tools/b.mjs': TOOL(), 'README.md': PAGE }, { 'tools/b.mjs': TOOL(", '--all'"), 'README.md': PAGE }),
    [],
  );
});

test('a line that says why the page stays true lets it stay', () => {
  const said = `${TOOL(", '--all'")}// page stays true: tools/a.mjs lists the same, --all is for the lander only\n`;
  assert.deepEqual(find({ 'tools/a.mjs': TOOL(), 'README.md': PAGE }, { 'tools/a.mjs': said, 'README.md': PAGE }), []);
  // a line about another name does not
  const other = `${TOOL(", '--all'")}// page stays true: tools/z.mjs\n`;
  assert.equal(
    find({ 'tools/a.mjs': TOOL(), 'README.md': PAGE }, { 'tools/a.mjs': other, 'README.md': PAGE }).length,
    1,
  );
});

test('the options of an npm script that a page names are the same kind of name', () => {
  const page = '# Invented\n\nCheck with `npm run check:x`.\n';
  const found = find(
    { 'package.json': scripts({ 'check:x': 'node tools/x.mjs --quick' }), 'docs/agents/b.md': page },
    { 'package.json': scripts({ 'check:x': 'node tools/x.mjs --full' }), 'docs/agents/b.md': page },
  );
  assert.equal(found.length, 1);
  assert.equal(found[0][0], 'docs/agents/b.md');
  assert.match(found[0][1], /line 3 names npm run check:x/);
  // a script no page names, and one whose options stay
  assert.deepEqual(
    find(
      { 'package.json': scripts({ y: 'node y.mjs --a' }), 'docs/agents/b.md': page },
      { 'package.json': scripts({ y: 'node y.mjs --b' }), 'docs/agents/b.md': page },
    ),
    [],
  );
  assert.deepEqual(
    find(
      { 'package.json': scripts({ 'check:x': 'node tools/x.mjs --quick' }), 'docs/agents/b.md': page },
      { 'package.json': scripts({ 'check:x': 'node tools/x.mjs --quick --ci' }), 'docs/agents/b.md': page },
    ).length,
    1,
  );
});

test('a page that is not one that tells of the code, or is a copy of the harness, is not asked to follow', () => {
  const change = [{ 'tools/a.mjs': TOOL() }, { 'tools/a.mjs': TOOL(", '--all'") }];
  assert.deepEqual(find({ ...change[0], 'docs/archive/a.md': PAGE }, { ...change[1], 'docs/archive/a.md': PAGE }), []);
  const copied = { 'docs/agents/c.md': 'core/docs/agents/c.md' };
  const files = [
    { ...change[0], 'docs/agents/c.md': PAGE },
    { ...change[1], 'docs/agents/c.md': PAGE },
  ];
  assert.deepEqual(find(...files, { copied, template: { path: '~/Projects/project-harness' } }), []);
});
