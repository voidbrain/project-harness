// F-108-T02: deps:install refuses a symlinked node_modules (it would share, and break, another checkout's install) and
// otherwise runs `npm ci`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const tool = fileURLToPath(new URL('../core/tools/install-deps.mjs', import.meta.url));
function project(t) {
  const dir = mkdtempSync(join(tmpdir(), 'install deps '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'fixture', version: '1.0.0', private: true }));
  writeFileSync(
    join(dir, 'package-lock.json'),
    JSON.stringify({
      name: 'fixture',
      version: '1.0.0',
      lockfileVersion: 3,
      requires: true,
      packages: { '': { name: 'fixture', version: '1.0.0' } },
    }),
  );
  return dir;
}
const run = (dir) => spawnSync(process.execPath, [tool], { cwd: dir, encoding: 'utf8' });

test('a symlinked node_modules is refused and the message names the fix', (t) => {
  const dir = project(t);
  const elsewhere = mkdtempSync(join(tmpdir(), 'shared modules '));
  t.after(() => rmSync(elsewhere, { recursive: true, force: true }));
  symlinkSync(elsewhere, join(dir, 'node_modules'));
  const r = run(dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /node_modules is a link/);
  assert.match(r.stderr, /rm node_modules/);
});

test('otherwise it runs npm ci', (t) => {
  const dir = project(t);
  mkdirSync(join(dir, 'node_modules'));
  const r = run(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(existsSync(join(dir, 'node_modules', '.package-lock.json')));
});
