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

test('an option the tool gives to another program, one in a comment and a colour of a page are not its options', () => {
  const more = (line) =>
    find({ 'tools/a.mjs': TOOL(), 'README.md': PAGE }, { 'tools/a.mjs': `${TOOL()}${line}\n`, 'README.md': PAGE });
  for (const line of [
    "git('log', '--format=%H');",
    "spawnSync('git', ['worktree', 'list', '--porcelain'], { cwd });",
    "run(['status', '--short']);",
    "const list = 'git diff --name-only';",
    '// git log --follow shows where it came from',
    "box.style.setProperty('--edge', 'red');",
  ])
    assert.deepEqual(more(line), [], line);
  for (const line of ["if (process.argv.includes('--all')) all();", "console.log('usage: a.mjs [--all]');"])
    assert.equal(more(line).length, 1, line);
});

test('a file that is no program has no options, and the test runner of an npm script is not the script', () => {
  const page = '# Invented\n\nThe colours are in `src/a.css`; test with `npm run test:x`.\n';
  const is = (css, x) => ({ 'src/a.css': css, 'package.json': scripts({ 'test:x': x }), 'README.md': page });
  const [was, now] = ['node --test a.mjs', 'node --test --test-timeout=9 a.mjs'];
  assert.deepEqual(find(is(':root { --a: 1px; }\n', was), is(':root { --b: 1px; }\n', now)), []);
});

test('a test has no options of its own, whatever it hands to the tool', () => {
  const page = '# Invented\n\nIts cases are in `tools/test-a.mjs`.\n';
  const is = (text) => ({ 'tools/test-a.mjs': text, 'README.md': page });
  assert.deepEqual(find(is(TOOL()), is(TOOL(", '--all'"))), []);
});

test("a copied tool's options are the harness's: the upgrade that brings it is not refused", () => {
  const files = [
    { 'tools/a.mjs': TOOL(), 'README.md': PAGE },
    { 'tools/a.mjs': TOOL(", '--all'"), 'README.md': PAGE },
  ];
  const copied = { 'tools/a.mjs': 'core/tools/a.mjs' };
  assert.deepEqual(find(...files, { copied, template: { path: '~/Projects/project-harness' } }), []);
  assert.equal(find(...files, { copied, template: { path: '.' } }).length, 1);
});

test('a glob, a web address and a pattern open no comment that hides the options after them', () => {
  const end = "const end = 'docs/*/x';\n";
  const head = (first) => [
    { 'tools/a.mjs': `${first}\n${TOOL()}${end}`, 'README.md': PAGE },
    { 'tools/a.mjs': `${first}\n${TOOL(", '--all'")}${end}`, 'README.md': PAGE },
  ];
  for (const first of [
    "const glob = 'docs/**';",
    '// reads docs/** and no more',
    'const glob = `docs/** of ${name}`;',
    'const line = /^\\/*#/;',
    'const list = `in ${deep ? `docs/** ${name}` : ""} or //`;',
    'const quote = /["\'`]/;',
  ])
    assert.equal(find(...head(first)).length, 1, first);
  // what is behind them in one line, and a comment of more lines, stay a comment
  for (const line of ["const u = 'http://x.invalid'; // --all", '/* docs/**\n --all\n */'])
    assert.deepEqual(
      find({ 'tools/a.mjs': TOOL(), 'README.md': PAGE }, { 'tools/a.mjs': `${TOOL()}${line}\n`, 'README.md': PAGE }),
      [],
      line,
    );
});

test('an option that the tool declares without its dashes is one of its options', () => {
  const more = (was, now) =>
    find({ 'tools/a.mjs': was, 'README.md': PAGE }, { 'tools/a.mjs': now, 'README.md': PAGE }).map(([, why]) => why);
  for (const [was, now] of [
    ["const o = options(args, ['name']);\n", "const o = options(args, ['name', 'all']);\n"],
    ["const o = options(args, [\n  'name',\n]);\n", "const o = options(args, [\n  'name',\n  'all',\n]);\n"],
    ["options([a, ...rest], ['name']);\n", "options([a, ...rest], ['name', 'all']);\n"],
    [
      "parseArgs({ args, options: { name: { type: 'string' } } });\n",
      "parseArgs({ args, options: { name: { type: 'string' }, all: { type: 'boolean', short: 'a' } } });\n",
    ],
    ["const n = flag('name');\n", "const n = flag('name') ?? flag('all');\n"],
  ]) {
    assert.equal(more(was, now).length, 1, now);
    assert.match(more(was, now)[0], /options \(--all\)/, now);
  }
  assert.deepEqual(more("const o = options(args, ['name']);\n", "const o = options(list, ['name']);\n"), []);
});

test('a feature switch of the program itself is no option of a tool', () => {
  const more = (line) =>
    find({ 'tools/a.mjs': TOOL(), 'README.md': PAGE }, { 'tools/a.mjs': `${TOOL()}${line}\n`, 'README.md': PAGE });
  for (const line of [
    "import { flag } from './flags.js';\nif (flag('new-nav')) show();",
    "const flag = (name) => settings[name];\nif (flag('new-nav')) show();",
    "function flag(name) { return settings[name]; }\nif (flag('new-nav')) show();",
  ])
    assert.deepEqual(more(line), [], line);
  // a reader of the command line is still the tool's own
  assert.equal(more("const flag = (n) => args.find((a) => a.startsWith(`--${n}=`));\nflag('all');").length, 1);
});

test('a reader that the tool takes from a file beside it is still its own (F-174-T25)', () => {
  const args = {
    'tools/args.mjs': 'export const option = (n) => process.argv.find((a) => a.startsWith(`--${n}=`));\n',
  };
  const from = "import { option } from './args.mjs';\n";
  const was = { ...args, 'tools/a.mjs': `${TOOL()}${from}`, 'README.md': PAGE };
  const found = find(was, { ...was, 'tools/a.mjs': `${TOOL()}${from}option('all');\n` });
  assert.equal(found.length, 1);
  assert.match(found[0][1], /--all/);
  // and so is one that says more before it looks at the line
  const long = `function flag(name) {\n  // ${'a word '.repeat(60)}\n  return args.includes(\`--\${name}\`);\n}\n`;
  const own = { 'tools/a.mjs': `${TOOL()}${long}`, 'README.md': PAGE };
  assert.equal(find(own, { ...own, 'tools/a.mjs': `${TOOL()}${long}flag('all');\n` }).length, 1);
});

test('the time to find the declared options grows with the length of the file, not with its square', () => {
  for (const long of [
    'options(a\n'.repeat(20000),
    'parseArgs(options\n'.repeat(20000),
    `x = 1;${' '.repeat(100000)}y = 2;\n`,
    `x = 1;${'\n'.repeat(100000)}y = 2;\n`,
  ]) {
    const from = performance.now();
    find(
      { 'tools/a.mjs': TOOL(), 'README.md': PAGE },
      { 'tools/a.mjs': `${TOOL(", '--all'")}${long}`, 'README.md': PAGE },
    );
    assert.ok(performance.now() - from < 1000, `${long.slice(0, 12).trim()}: it took a second or more`);
  }
});

test('a long row of brackets is read at once', () => {
  const from = performance.now();
  const text = `options(${'[]'.repeat(27)}\n`;
  find({ 'tools/a.mjs': TOOL(), 'README.md': PAGE }, { 'tools/a.mjs': `${TOOL()}${text}`, 'README.md': PAGE });
  assert.ok(performance.now() - from < 1000, 'it took a second or more');
});

test('a reader that is made from the command line in other words is the tool’s own (F-174-T25)', () => {
  const own = { 'tools/a.mjs': TOOL(), 'README.md': PAGE };
  for (const reader of [
    'const flag = reader(args);\n',
    'const flag = (n) => has(process.argv, n);\n',
    'const flag = (n) => args.includes(DASHES + n);\n',
  ])
    assert.equal(find(own, { ...own, 'tools/a.mjs': `${TOOL()}${reader}flag('all');\n` }).length, 1, reader);
});
