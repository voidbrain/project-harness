// B-188-T02: every git or gh call in core/tools that reads its output sets maxBuffer, so Node's 1 MiB default can
// never come back (B-139, B-157, B-158, B-188: each time a larger answer read as missing and a check passed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

// Each child-process call in a source: its line and full text up to the matching parenthesis.
const calls = (src) =>
  [...src.matchAll(/\b(?:execFileSync|spawnSync|execSync)\(/g)].map((m) => {
    let depth = 0;
    let i = m.index + m[0].length - 1;
    for (; i < src.length; i++) {
      if (src[i] === '(') depth++;
      else if (src[i] === ')' && --depth === 0) break;
    }
    return { line: src.slice(0, m.index).split('\n').length, text: src.slice(m.index, i + 1) };
  });

// A call is in scope when it runs git or gh, or a command named by a variable (a run(cmd, args) helper).
const inScope = (text) => {
  const first = text.slice(text.indexOf('(') + 1).trimStart();
  if (/^['"`](?:git|gh)\b/.test(first)) return true;
  return !/^(?:['"`]|process\.execPath\b|npm\b)/.test(first);
};
// It is guarded when it sets maxBuffer or does not read stdout at all.
const guarded = (text) =>
  /\bmaxBuffer\b/.test(text) || /\bstdio:\s*(?:'(?:ignore|inherit)'|\[\s*'\w+',\s*'(?:ignore|inherit)')/.test(text);

// Calls whose output stays small by nature, each with its reason. Keyed by file and a piece of the call text.
const small = 'prints one line or nothing (a path, a ref, a remote URL, a status)';
const exempt = [
  {
    file: 'backlog-index.mjs',
    call: "execFileSync('git', ['-C', cwd, ...args]",
    why: `rev-parse and remote get-url: ${small}`,
  },
  { file: 'check-harness.mjs', call: "'rev-parse', '--path-format=absolute'", why: small },
  { file: 'reconcile-preview.mjs', call: "'rev-parse', '--path-format=absolute'", why: small },
  { file: 'friction.mjs', call: "'rev-parse', '--show-toplevel'", why: small },
  { file: 'merge-when-green.mjs', call: "['remote', 'get-url', 'origin']", why: small },
  { file: 'merge-when-green.mjs', call: "['repo', 'view', '--json', 'nameWithOwner'", why: small },
  { file: 'new.mjs', call: "'symbolic-ref', '--short'", why: small },
  {
    file: 'work-items.mjs',
    call: "spawnSync('git', ['-C', root, ...args], { encoding: 'utf8' })",
    why: `rev-parse, ls-files --error-unmatch and check-ignore of one path, read by status: ${small}`,
  },
  {
    file: 'work-items.mjs',
    call: "['ls-remote', '--tags', 'origin', `refs/tags/${tag}`]",
    why: `one exact tag: ${small}`,
  },
  { file: 'work-items.mjs', call: "'merge-base', '--is-ancestor', source, last]", why: `read by status: ${small}` },
  { file: 'worktree-sweep.mjs', call: "'merge-base', '--is-ancestor', w.head, tip]", why: `read by status: ${small}` },
  { file: 'worktree-sweep.mjs', call: "'worktree', 'remove', w.path]", why: `stderr only: ${small}` },
  {
    file: 'worktree-sweep.mjs',
    call: "'check-ignore', ...found]",
    why: 'one line per install folder found under one level of the worktree',
  },
  {
    file: 'check-freshness.mjs',
    call: 'spawnSync(e.pending[0]',
    why: "the project's own evaluation command, not git or gh; its output is a short verdict",
  },
  {
    file: 'rule-load.mjs',
    call: 'spawnSync(command, { shell: true',
    why: 'the tokenizer command, not git or gh; it prints one count',
  },
];

const unguarded = (files) =>
  files.flatMap(([file, src]) =>
    calls(src)
      .filter((c) => inScope(c.text) && !guarded(c.text))
      .filter((c) => !exempt.some((e) => e.file === file && c.text.includes(e.call)))
      .map((c) => `${file}:${c.line}`),
  );

const cp = "import { execFileSync, execSync, execFile, exec, spawn, spawnSync } from 'node:child_process';";
test('the scan names a git or gh call without maxBuffer and passes a guarded one', () => {
  const src = [
    cp,
    "const a = execFileSync('git', ['show', ref], { encoding: 'utf8' });",
    "const b = execFileSync('git', ['show', ref], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });",
    "const c = spawnSync('gh', ['pr', 'list'], { encoding: 'utf8' });",
    "const d = spawnSync('git', ['merge-base', x, y], { stdio: 'ignore' });",
    "const e = spawnSync(cmd, args, { encoding: 'utf8' });",
    "const f = spawnSync(process.execPath, [file], { encoding: 'utf8' });",
    "const g = spawnSync('du', ['-sk', p], { encoding: 'utf8' });",
  ].join('\n');
  assert.deepEqual(unguarded([['x.mjs', src]], []), ['x.mjs:2', 'x.mjs:4', 'x.mjs:6']);
});

// Review of #572: what the first scan missed.
test('maxBuffer in a comment or a string does not count, and piped stdout or stderr is unguarded', () => {
  const src = [
    cp,
    "const a = execFileSync('git', ['log'], { encoding: 'utf8' /* maxBuffer: 1 */ });",
    "const b = execFileSync('git', ['log'], { encoding: 'utf8' }); // maxBuffer: 256 MiB",
    "const c = execFileSync('git', ['log', 'maxBuffer'], { encoding: 'utf8' });",
    "const d = execFileSync('git', ['log', `${'maxBuffer'}`], { encoding: 'utf8' });",
    "const e = execFileSync('git', ['log'], { stdio: ['ignore', 'pipe', 'ignore'] });",
    "const f = execFileSync('git', ['log'], { stdio: ['ignore', 'ignore', 'pipe'] });",
    "const g = execFileSync('git', ['log'], { stdio: ['ignore', 'ignore', 'inherit'] });",
    "const h = execFileSync('git', ['log'], { stdio: 'inherit' });",
    "const i = execFileSync('git', ['log'], { encoding: 'utf8' }); /* ) maxBuffer: 1 */",
  ].join('\n');
  assert.deepEqual(unguarded([['x.mjs', src]], []), [
    'x.mjs:2',
    'x.mjs:3',
    'x.mjs:4',
    'x.mjs:5',
    'x.mjs:6',
    'x.mjs:7',
    'x.mjs:10',
  ]);
});

test('async exec and execFile, aliased and namespace imports are scanned; spawn streams and is not', () => {
  const files = [
    [
      'a.mjs',
      `${cp}\nexecFile('git', ['log'], done);\nexec('git log', done);\nspawn('git', ['log']);\nexec('ls', done);`,
    ],
    ['b.mjs', "import { execFileSync as run } from 'node:child_process';\nrun('git', ['log'], { encoding: 'utf8' });"],
    ['c.mjs', "import * as child from 'child_process';\nchild.spawnSync('gh', ['pr', 'list'], { encoding: 'utf8' });"],
    [
      'd.mjs',
      "const { spawnSync: sh } = await import('node:child_process');\nsh('git', ['log'], { encoding: 'utf8', maxBuffer: 1e9 });\nsh('gh', ['api', u]);",
    ],
  ];
  assert.deepEqual(unguarded(files, []), ['a.mjs:2', 'a.mjs:3', 'b.mjs:2', 'c.mjs:2', 'd.mjs:3']);
});

test('an exemption must match exactly its calls, each one the scan would flag', () => {
  const src = [
    cp,
    "execFileSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8' });",
    "execFileSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8' });",
    "execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', maxBuffer: 1e9 });",
  ].join('\n');
  const files = [['x.mjs', src]];
  const list = [
    { file: 'x.mjs', call: "'remote', 'get-url'", why: 'w' },
    { file: 'x.mjs', call: "'remote', 'get-url'", why: 'w', count: 2 },
    { file: 'x.mjs', call: "'rev-parse', 'HEAD'", why: 'w' },
    { file: 'x.mjs', call: "'no such call'", why: 'w' },
  ];
  assert.deepEqual(
    exemptionProblems(files, list).map((p) => p.call + (p.count ? ` x${p.count}` : '')),
    ["'remote', 'get-url'", "'rev-parse', 'HEAD'", "'no such call'"],
  );
  assert.deepEqual(unguarded(files, list.slice(1, 2)), []);
});

// The copied tools (core/tools) and this repository's own tools (tools/ files with no core/tools source); test files
// are fixtures, not tools.
const scanned = () => {
  const core = readdirSync(join(root, 'core/tools')).filter((f) => f.endsWith('.mjs'));
  const own = readdirSync(join(root, 'tools')).filter(
    (f) => f.endsWith('.mjs') && !f.startsWith('test-') && !core.includes(f),
  );
  return [
    ...core.map((f) => [f, readFileSync(join(root, 'core/tools', f), 'utf8')]),
    ...own.map((f) => [f, readFileSync(join(root, 'tools', f), 'utf8')]),
  ];
};

test('every git or gh call in core/tools and tools/ that reads its output sets maxBuffer', () => {
  const files = scanned();
  assert.ok(files.length > 40 && files.some(([f]) => f === 'check-template.mjs'), 'core/tools and tools/ are read');
  assert.deepEqual(unguarded(files, exempt), [], 'these read git or gh output with the 1 MiB default: set maxBuffer');
});

test('every exemption matches exactly its calls, each one the scan would otherwise flag', () => {
  assert.deepEqual(exemptionProblems(scanned(), exempt), []);
});
