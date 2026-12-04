// F-107-T01: tracked merge conflict markers fail the check; a clean tree, a binary file and a marked documentation
// example pass.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const tool = fileURLToPath(new URL('./check-conflict-markers.mjs', import.meta.url));
const conflict = ['<<<<<<< HEAD', 'ours', '=======', 'theirs', '>>>>>>> branch'].join('\n');

function repo(t, files) {
  const dir = mkdtempSync(join(tmpdir(), 'conflict markers '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  execFileSync('git', ['init', '-q'], { cwd: dir });
  for (const [name, body] of Object.entries(files)) writeFileSync(join(dir, name), body);
  execFileSync('git', ['add', '-A'], { cwd: dir });
  return (args = [], path = tool) => spawnSync(process.execPath, [path, ...args], { cwd: dir, encoding: 'utf8' });
}

test('a clean tree passes', (t) => {
  assert.equal(repo(t, { 'a.md': '# Title\n\nText with ======= inside a line.\n' })().status, 0);
});

test('a tracked conflict block fails and names the file and line', (t) => {
  const run = repo(t, { 'a.md': 'ok\n', 'b.json': `{\n${conflict}\n}\n` });
  const r = run();
  assert.equal(r.status, 1);
  assert.match(r.stderr, /b\.json:2/);
});

test('a block inside a Markdown fence marked conflict-example is documentation and passes', (t) => {
  const doc = ['How a conflict looks:', '', '```text conflict-example', conflict, '```', ''].join('\n');
  assert.equal(repo(t, { 'guide.md': doc })().status, 0);
});

test('the same block in an unmarked fence still fails', (t) => {
  const doc = ['```text', conflict, '```', ''].join('\n');
  assert.equal(repo(t, { 'guide.md': doc })().status, 1);
});

test('binary files are skipped', (t) => {
  assert.equal(repo(t, { 'blob.bin': Buffer.concat([Buffer.from(conflict), Buffer.from([0, 1, 2])]) })().status, 0);
});

test('an unclosed conflict-example fence hides nothing below it', (t) => {
  const doc = ['```text conflict-example', 'example', '', conflict, ''].join('\n');
  assert.equal(repo(t, { 'guide.md': doc })().status, 1);
});

test('run through a symlinked path, the tool still checks', (t) => {
  const run = repo(t, { 'b.json': `${conflict}\n` });
  const link = join(mkdtempSync(join(tmpdir(), 'conflict link ')), 'tools');
  t.after(() => rmSync(dirname(link), { recursive: true, force: true }));
  symlinkSync(dirname(tool), link);
  const r = run([], join(link, 'check-conflict-markers.mjs'));
  assert.equal(r.status, 1);
});
