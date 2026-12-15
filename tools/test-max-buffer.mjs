// B-188-T02: every git or gh call in core/tools and in this repository's own tools/ that reads its output sets
// maxBuffer, so Node's 1 MiB default can never come back (B-139, B-157, B-158, B-188: each time a larger answer read
// as missing and a check passed).
//
// What it scans: execFileSync, execSync, spawnSync, execFile and exec, under any name a file imports them by
// (import { x as y }, import * as ns, a destructured require or await import of child_process). spawn is matched
// but never flagged: Node does not buffer its output, so it has no maxBuffer. Comments do not count, and maxBuffer
// counts only as an option key outside strings. A call is guarded when it sets maxBuffer or pipes neither stdout nor
// stderr (both ignored or inherited): a pipe on either buffers under the same limit.
// What it cannot see: options held in a variable defined elsewhere (a guarded call is then reported: exempt it with
// its reason, or pass maxBuffer at the call); a command held in an imported constant reads as a variable command,
// so it is in scope; calls through child_process reached in other ways (a re-export, a function passed in).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

// A / starts a regular expression after an operator, an opening bracket or a keyword such as return; else it divides.
const regexStart = (prev, before) =>
  prev === '' ||
  '(,=:[!&|?{};+-*%<>~^'.includes(prev) ||
  /\b(?:return|typeof|case|in|of|void|delete|yield|await)\s*$/.test(before);

// The source with comments blanked (strings: false) or comments and string contents blanked (strings: true);
// quotes, template ${} expressions, newlines and the length stay, so offsets and lines still match the source.
const mask = (src, strings) => {
  const out = src.split('');
  const blank = (from, to) => {
    for (let k = from; k < to; k++) if (out[k] !== '\n') out[k] = ' ';
  };
  const braces = []; // brace depth at each open template ${
  let depth = 0;
  let prev = ''; // last code character, to tell a regex literal from a division
  let i = 0;
  const string = (quote) => {
    const start = i + 1;
    for (i++; i < src.length && src[i] !== quote; i++) {
      if (src[i] === '\\') i++;
      if (quote === '`' && src[i] === '$' && src[i + 1] === '{') {
        if (strings) blank(start, i);
        braces.push(depth);
        i += 2;
        return true; // back to code inside ${ }
      }
    }
    if (strings) blank(start, i);
    i++;
    return false;
  };
  while (i < src.length) {
    const ch = src[i];
    if (ch === '/' && src[i + 1] === '/') {
      const end = src.indexOf('\n', i);
      blank(i, end < 0 ? src.length : end);
      i = end < 0 ? src.length : end;
    } else if (ch === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2) + 2;
      blank(i, end < 2 ? src.length : end);
      i = end < 2 ? src.length : end;
    } else if (ch === '/' && regexStart(prev, src.slice(0, i))) {
      let inClass = false;
      for (i++; i < src.length && (src[i] !== '/' || inClass); i++) {
        if (src[i] === '\\') i++;
        else if (src[i] === '[') inClass = true;
        else if (src[i] === ']') inClass = false;
      }
      i++;
      prev = '/';
    } else if (ch === "'" || ch === '"' || ch === '`') {
      string(ch);
      prev = ch;
    } else if (ch === '}' && braces.length && depth === braces.at(-1)) {
      braces.pop();
      i--; // continue the template after the ${ }
      string('`');
      prev = '`';
    } else {
      if (ch === '{') depth++;
      if (ch === '}') depth--;
      if (!/\s/.test(ch)) prev = ch;
      i++;
    }
  }
  return out.join('');
};

const FUNCTIONS = ['execFileSync', 'execSync', 'spawnSync', 'execFile', 'exec', 'spawn'];
const MODULE = String.raw`['"](?:node:)?child_process['"]`;
// The names a file calls child_process functions by: local name to function, and namespace names.
const imported = (code) => {
  const names = new Map();
  const spaces = [];
  const list = (text, rename) =>
    text.split(',').forEach((part) => {
      const [name, local = name] = part.split(rename).map((x) => x.trim());
      if (FUNCTIONS.includes(name)) names.set(local, name);
    });
  for (const m of code.matchAll(new RegExp(String.raw`import\s*\{([^}]*)\}\s*from\s*${MODULE}`, 'g')))
    list(m[1], /\s+as\s+/);
  const loaded = String.raw`(?:await\s+import|require)\(\s*${MODULE}\s*\)`;
  for (const m of code.matchAll(new RegExp(String.raw`(?:const|let|var)\s*\{([^}]*)\}\s*=\s*${loaded}`, 'g')))
    list(m[1], ':');
  for (const m of code.matchAll(new RegExp(String.raw`import\s+(?:\*\s+as\s+)?(\w+)\s+from\s*${MODULE}`, 'g')))
    spaces.push(m[1]);
  for (const m of code.matchAll(new RegExp(String.raw`(?:const|let|var)\s+(\w+)\s*=\s*${loaded}`, 'g')))
    spaces.push(m[1]);
  return { names, spaces };
};

// Each child-process call in a source: its function, line, text (comments blanked) and text with strings blanked.
const calls = (src) => {
  const code = mask(src, false);
  const bare = mask(src, true);
  const { names, spaces } = imported(code);
  const found = [];
  const add = (index, length, fn) => {
    let depth = 0;
    let i = index + length - 1;
    for (; i < bare.length; i++) {
      if (bare[i] === '(') depth++;
      else if (bare[i] === ')' && --depth === 0) break;
    }
    found.push({
      fn,
      index,
      line: src.slice(0, index).split('\n').length,
      text: code.slice(index, i + 1),
      bare: bare.slice(index, i + 1),
    });
  };
  for (const [local, fn] of names)
    for (const m of bare.matchAll(new RegExp(String.raw`(?<![\w$.])${local}\s*\(`, 'g'))) add(m.index, m[0].length, fn);
  for (const space of spaces)
    for (const m of bare.matchAll(new RegExp(String.raw`(?<![\w$.])${space}\.(\w+)\s*\(`, 'g')))
      if (FUNCTIONS.includes(m[1])) add(m.index, m[0].length, m[1]);
  return found.sort((x, y) => x.index - y.index);
};

// A call is in scope when it runs git or gh, or a command named by a variable (a run(cmd, args) helper).
const inScope = (call) => {
  if (call.fn === 'spawn') return false; // streams: Node buffers nothing, so there is no maxBuffer to set
  const first = call.text.slice(call.text.indexOf('(') + 1).trimStart();
  if (/^['"`](?:git|gh)\b/.test(first)) return true;
  return !/^(?:['"`]|process\.execPath\b|npm\b)/.test(first);
};
// Guarded: maxBuffer is an option key outside strings and comments, or neither stdout nor stderr is piped.
const quiet = String.raw`'(?:ignore|inherit)'`;
const guarded = (call) =>
  /[{,]\s*maxBuffer\s*[:,}]/.test(call.bare) ||
  new RegExp(String.raw`\bstdio:\s*(?:${quiet}|\[\s*'\w+'\s*,\s*${quiet}\s*,\s*${quiet}\s*\])`).test(call.text);
const flagged = (call) => inScope(call) && !guarded(call);

// Calls whose output stays small by nature, each with its reason. Keyed by file and a piece of the call text; it
// matches exactly count calls (else one), each one the scan would otherwise flag.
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
  { file: 'merge-when-green.mjs', call: "['remote', 'get-url', 'origin']", why: small, count: 2 },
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
    file: 'join-checklist.mjs',
    call: "execFileSync('git', ['-C', target, ...a]",
    why: `rev-parse, remote get-url, symbolic-ref: ${small}`,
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

const covers = (e, file, call) => e.file === file && call.text.includes(e.call);
const unguarded = (files, exemptions) =>
  files.flatMap(([file, src]) =>
    calls(src)
      .filter((c) => flagged(c) && !exemptions.some((e) => covers(e, file, c)))
      .map((c) => `${file}:${c.line}`),
  );
// An exemption that matches more or fewer calls than it names (count, else one), or a call the scan would pass.
const exemptionProblems = (files, exemptions) =>
  exemptions.filter((e) => {
    const matched = files.flatMap(([file, src]) => calls(src).filter((c) => covers(e, file, c)));
    return matched.length !== (e.count ?? 1) || !matched.every(flagged);
  });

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
    "const j = (t) => /'/.test(t) && execFileSync('git', ['log'], { encoding: 'utf8' });",
  ].join('\n');
  assert.deepEqual(unguarded([['x.mjs', src]], []), [
    'x.mjs:2',
    'x.mjs:3',
    'x.mjs:4',
    'x.mjs:5',
    'x.mjs:6',
    'x.mjs:7',
    'x.mjs:10',
    'x.mjs:11',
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
