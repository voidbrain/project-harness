// B-186-T01: a tool started through a symlinked path (macOS /var, a symlinked checkout or home) runs as it does
// directly; a main-module check without realpath made it print nothing and exit 0, so a check passed silently.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const guarded = (dir) =>
  readdirSync(join(root, dir))
    .filter((f) => f.endsWith('.mjs') && !f.startsWith('test-'))
    .filter((f) =>
      readFileSync(join(root, dir, f), 'utf8')
        .split('\n')
        .some((l) => l.includes('process.argv[1]') && l.includes('import.meta.url')),
    )
    .map((f) => `${dir}/${f}`);
const tools = [...guarded('core/tools'), ...guarded('tools')];

const run = (file, cwd) =>
  spawnSync(process.execPath, [file, '--help'], { cwd, encoding: 'utf8', input: '', timeout: 30000 });

test('the main-guard list is found', () => {
  assert.ok(tools.includes('core/tools/check-audits.mjs'));
  assert.ok(tools.includes('tools/skills.mjs'));
});

test('every tool with a main guard runs the same through a symlinked path', (t) => {
  const tmp = mkdtempSync(join(tmpdir(), 'main module '));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));
  const link = join(tmp, 'link');
  symlinkSync(root, link, 'dir');
  // impact-map.mjs ignores --help and writes its page next to its own folder: remove a page this run created.
  const pages = ['core/docs/agents/impact-map.md', 'docs/agents/impact-map.md'].map((p) => join(root, p));
  const created = pages.filter((p) => !existsSync(p));
  t.after(() => created.forEach((p) => rmSync(p, { force: true })));
  const silent = [];
  for (const tool of tools) {
    const direct = run(join(root, tool), tmp);
    const linked = run(join(link, tool), tmp);
    assert.ok(`${direct.stdout}${direct.stderr}`.trim(), `${tool} prints something when run directly`);
    if (linked.status !== direct.status || !`${linked.stdout}${linked.stderr}`.trim()) silent.push(tool);
  }
  assert.deepEqual(silent, [], 'started through a symlink these did nothing (or exited differently)');
});

test('a check started through a symlinked path cannot pass silently', (t) => {
  const tmp = mkdtempSync(join(tmpdir(), 'main module '));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));
  symlinkSync(root, join(tmp, 'link'), 'dir');
  const r = run(join(tmp, 'link', 'core/tools/check-audits.mjs'), tmp);
  assert.notEqual(r.status, 0, 'check-audits --help exits non-zero, as it does directly');
  assert.match(r.stderr + r.stdout, /\S/);
});
