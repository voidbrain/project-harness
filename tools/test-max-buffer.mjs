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
const exempt = [];

const unguarded = (files) =>
  files.flatMap(([file, src]) =>
    calls(src)
      .filter((c) => inScope(c.text) && !guarded(c.text))
      .filter((c) => !exempt.some((e) => e.file === file && c.text.includes(e.call)))
      .map((c) => `${file}:${c.line}`),
  );

test('the scan names a git or gh call without maxBuffer and passes a guarded one', () => {
  const src = [
    "const a = execFileSync('git', ['show', ref], { encoding: 'utf8' });",
    "const b = execFileSync('git', ['show', ref], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });",
    "const c = spawnSync('gh', ['pr', 'list'], { encoding: 'utf8' });",
    "const d = spawnSync('git', ['merge-base', x, y], { stdio: 'ignore' });",
    "const e = spawnSync(cmd, args, { encoding: 'utf8' });",
    "const f = spawnSync(process.execPath, [file], { encoding: 'utf8' });",
    "const g = spawnSync('du', ['-sk', p], { encoding: 'utf8' });",
  ].join('\n');
  assert.deepEqual(unguarded([['x.mjs', src]]), ['x.mjs:1', 'x.mjs:3', 'x.mjs:5']);
});

test('every git or gh call in core/tools that reads its output sets maxBuffer', () => {
  const dir = join(root, 'core/tools');
  const files = readdirSync(dir)
    .filter((f) => f.endsWith('.mjs'))
    .map((f) => [f, readFileSync(join(dir, f), 'utf8')]);
  assert.ok(files.length > 20, 'core/tools is read');
  assert.deepEqual(unguarded(files), [], 'these read git or gh output with the 1 MiB default: set maxBuffer');
});

test('every exemption still matches a call', () => {
  const stale = exempt.filter((e) => !readFileSync(join(root, 'core/tools', e.file), 'utf8').includes(e.call));
  assert.deepEqual(stale, []);
});
