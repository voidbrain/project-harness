// F-108-T02: deps:install refuses a symlinked node_modules (it would share, and break, another checkout's install) and
// otherwise runs `npm ci`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync, existsSync, readFileSync } from 'node:fs';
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
const run = (dir) => {
  mkdirSync(join(dir, 'tools'), { recursive: true });
  writeFileSync(join(dir, 'tools', 'install-deps.mjs'), readFileSync(tool));
  return spawnSync(process.execPath, [join(dir, 'tools', 'install-deps.mjs')], { cwd: dir, encoding: 'utf8' });
};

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

test('run from a subdirectory, it still guards the project root (review of #362)', (t) => {
  const dir = project(t);
  mkdirSync(join(dir, 'tools'), { recursive: true });
  writeFileSync(join(dir, 'tools', 'install-deps.mjs'), readFileSync(tool));
  const elsewhere = mkdtempSync(join(tmpdir(), 'shared modules '));
  t.after(() => rmSync(elsewhere, { recursive: true, force: true }));
  symlinkSync(elsewhere, join(dir, 'node_modules'));
  mkdirSync(join(dir, 'sub'));
  const r = spawnSync(process.execPath, [join(dir, 'tools', 'install-deps.mjs')], {
    cwd: join(dir, 'sub'),
    encoding: 'utf8',
  });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /node_modules is a link/);
});

test('with no package-lock.json it says so instead of running npm ci', (t) => {
  const dir = project(t);
  rmSync(join(dir, 'package-lock.json'));
  const r = run(dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /No package-lock\.json/);
});

test(
  'it installs from the npm cache first: npm ci --prefer-offline (F-117-T01)',
  { skip: process.platform === 'win32' },
  (t) => {
    const dir = project(t);
    const bin = mkdtempSync(join(tmpdir(), 'fake npm '));
    t.after(() => rmSync(bin, { recursive: true, force: true }));
    writeFileSync(join(bin, 'npm'), `#!/bin/sh\necho "$@" > "${join(dir, 'npm-args.txt')}"\n`, { mode: 0o755 });
    mkdirSync(join(dir, 'tools'), { recursive: true });
    writeFileSync(join(dir, 'tools', 'install-deps.mjs'), readFileSync(tool));
    const r = spawnSync(process.execPath, [join(dir, 'tools', 'install-deps.mjs')], {
      cwd: dir,
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}` },
    });
    assert.equal(r.status, 0, r.stderr);
    assert.match(readFileSync(join(dir, 'npm-args.txt'), 'utf8'), /^ci .*--prefer-offline/);
  },
);

// F-147-T03: below a free-disk threshold (disk.minFreeGB in .harness.json, default 10) the install refuses to start
// and names the worktree sweep; an invalid setting is named.
const sweep = fileURLToPath(new URL('../core/tools/worktree-sweep.mjs', import.meta.url));
const guarded = (t, disk) => {
  const dir = project(t);
  writeFileSync(join(dir, '.harness.json'), JSON.stringify({ disk }));
  mkdirSync(join(dir, 'tools'), { recursive: true });
  writeFileSync(join(dir, 'tools', 'worktree-sweep.mjs'), readFileSync(sweep));
  writeFileSync(join(dir, 'tools', 'job-folder.mjs'), readFileSync(join(sweep, '../job-folder.mjs')));
  return dir;
};

test('F-147-T03: below disk.minFreeGB it refuses to install and names the worktree sweep', (t) => {
  const dir = guarded(t, { minFreeGB: 1e9 });
  const r = run(dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /free/);
  assert.match(r.stderr, /worktree:sweep|worktree-sweep/);
  assert.ok(!existsSync(join(dir, 'node_modules', '.package-lock.json')));
});

test('F-147-T03: an invalid disk.minFreeGB is named and nothing is installed', (t) => {
  for (const minFreeGB of ['ten', -1, null]) {
    const dir = guarded(t, { minFreeGB });
    const r = run(dir);
    assert.equal(r.status, 1, String(minFreeGB));
    assert.match(r.stderr, /disk\.minFreeGB/);
    assert.ok(!existsSync(join(dir, 'node_modules', '.package-lock.json')));
  }
});

test('F-147-T03: disk.minFreeGB 0 turns the guard off', (t) => {
  const dir = guarded(t, { minFreeGB: 0 });
  const r = run(dir);
  assert.equal(r.status, 0, r.stderr);
});
