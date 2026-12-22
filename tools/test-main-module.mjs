// B-186-T01: a tool started through a symlinked path (macOS /var, a symlinked checkout or home) runs as it does
// directly; a main-module check without realpath made it print nothing and exit 0, so a check passed silently.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { basename, join, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { LIVE, writeRecords } from './fixture-records.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const guarded = (src, dir) =>
  existsSync(join(src, dir))
    ? readdirSync(join(src, dir))
        .filter((f) => f.endsWith('.mjs') && !f.startsWith('test-'))
        .filter((f) =>
          readFileSync(join(src, dir, f), 'utf8')
            .split('\n')
            .some((l) => l.includes('process.argv[1]') && l.includes('import.meta.url')),
        )
        .map((f) => `${dir}/${f}`)
    : [];
const toolsIn = (src) => [...guarded(src, 'core/tools'), ...guarded(src, 'tools')];
const tools = toolsIn(root);

const run = (file, cwd) =>
  spawnSync(process.execPath, [file, '--help'], { cwd, encoding: 'utf8', input: '', timeout: 30000 });

// Files with size and mtime, to see what a run wrote.
const snapshot = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => join(e.parentPath, e.name))
    .map((f) => `${relative(dir, f)} ${statSync(f).size} ${statSync(f).mtimeMs}`)
    .sort()
    .join('\n');

// B-187-T01: runs every main-guarded tool under src with --help, directly and through a symlinked path, in a temp
// copy of src (no .git, node_modules or .claude worktrees), so a tool that writes never dirties the checkout; a tool
// that changes the copy is named in wrote.
const checkTools = (src) => {
  const tmp = mkdtempSync(join(tmpdir(), 'main module '));
  const copy = join(tmp, 'copy');
  cpSync(src, copy, {
    recursive: true,
    filter: (p) =>
      !['.git', 'node_modules', '.claude'].includes(basename(p)) && !LIVE.test(relative(src, p).replaceAll('\\', '/')),
  });
  writeRecords(copy);
  const link = join(tmp, 'link');
  symlinkSync(copy, link, 'dir');
  const silent = [];
  const mute = [];
  const wrote = [];
  try {
    for (const tool of toolsIn(copy)) {
      const before = snapshot(copy);
      const direct = run(join(copy, tool), tmp);
      const linked = run(join(link, tool), tmp);
      if (!`${direct.stdout}${direct.stderr}`.trim()) mute.push(tool);
      if (linked.status !== direct.status || !`${linked.stdout}${linked.stderr}`.trim()) silent.push(tool);
      if (snapshot(copy) !== before) wrote.push(tool);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  return { silent, mute, wrote };
};

test('the main-guard list is found', () => {
  assert.ok(tools.includes('core/tools/check-audits.mjs'));
  assert.ok(tools.includes('tools/skills.mjs'));
});

test('every tool with a main guard runs the same through a symlinked path', () => {
  const { silent, mute, wrote } = checkTools(root);
  assert.deepEqual(mute, [], 'these print nothing when run directly');
  assert.deepEqual(silent, [], 'started through a symlinked path these did nothing (or exited differently)');
  // known writers, harmless in the copy: impact-map.mjs has no --help and writes its page next to its own folder;
  // maintenance.mjs builds the git-ignored ledger docs/BACKLOG.md (built views) before it reads it
  const writes = ['core/tools/impact-map.mjs', 'tools/impact-map.mjs', 'tools/maintenance.mjs'];
  assert.deepEqual(
    wrote.filter((tool) => !writes.includes(tool)),
    [],
    'run with --help these wrote files',
  );
});

// B-187-T01: the loop ran each tool in the real checkout, so a tool that ignores --help and writes dirtied it unnoticed.
const tree = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => relative(dir, join(e.parentPath, e.name)))
    .sort();

test('a tool that writes when run with --help fails the loop by name and leaves the checkout clean', (t) => {
  const src = mkdtempSync(join(tmpdir(), 'main module fixture '));
  t.after(() => rmSync(src, { recursive: true, force: true }));
  const guard =
    "import { realpathSync, writeFileSync } from 'node:fs';\nimport { fileURLToPath } from 'node:url';\n" +
    'if (process.argv[1] && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1])) {\n';
  mkdirSync(join(src, 'core/tools'), { recursive: true });
  mkdirSync(join(src, 'tools'));
  writeFileSync(join(src, 'tools/quiet.mjs'), `${guard}  console.log('usage: quiet');\n}\n`);
  writeFileSync(
    join(src, 'core/tools/writes.mjs'),
    `${guard}  writeFileSync(new URL('../made.md', import.meta.url), 'x');\n  console.log('wrote');\n}\n`,
  );
  const before = tree(src);
  const { silent, mute, wrote } = checkTools(src);
  assert.deepEqual(wrote, ['core/tools/writes.mjs'], 'the writing tool is named');
  assert.deepEqual([silent, mute], [[], []]);
  assert.deepEqual(tree(src), before, 'the checkout is left as it was');
});

test('a check started through a symlinked path cannot pass silently', (t) => {
  const tmp = mkdtempSync(join(tmpdir(), 'main module '));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));
  symlinkSync(root, join(tmp, 'link'), 'dir');
  const r = run(join(tmp, 'link', 'core/tools/check-audits.mjs'), tmp);
  assert.notEqual(r.status, 0, 'check-audits --help exits non-zero, as it does directly');
  assert.match(r.stderr + r.stdout, /\S/);
});
