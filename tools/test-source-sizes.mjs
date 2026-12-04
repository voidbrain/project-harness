// F-108-T04: tracked source files over sourceSize.maxLines are listed, never failing the build; no setting, no check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const tool = fileURLToPath(new URL('../core/tools/check-source-sizes.mjs', import.meta.url));
const lines = (n) => 'x\n'.repeat(n);
function project(t, stamp, files) {
  const dir = mkdtempSync(join(tmpdir(), 'source sizes '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  execFileSync('git', ['init', '-q'], { cwd: dir });
  if (stamp) writeFileSync(join(dir, '.harness.json'), JSON.stringify(stamp));
  for (const [name, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), body);
  }
  execFileSync('git', ['add', '-A'], { cwd: dir });
  return spawnSync(process.execPath, [tool], { cwd: dir, encoding: 'utf8' });
}

test('a file over the budget is named, and the check still passes', (t) => {
  const r = project(t, { sourceSize: { maxLines: 10 } }, { 'src/big.ts': lines(11), 'src/small.ts': lines(10) });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /src\/big\.ts: 11 lines/);
  assert.doesNotMatch(r.stdout, /small\.ts/);
});

test('the default budget is 600 lines once the setting exists', (t) => {
  const r = project(t, { sourceSize: {} }, { 'src/a.mjs': lines(601), 'src/b.mjs': lines(600) });
  assert.match(r.stdout, /src\/a\.mjs: 601 lines/);
  assert.doesNotMatch(r.stdout, /b\.mjs/);
});

test('an excluded path and a non-source file are not listed', (t) => {
  const r = project(
    t,
    { sourceSize: { maxLines: 10, exclude: ['src/generated/'] } },
    { 'src/generated/api.ts': lines(50), 'docs/long.md': lines(50) },
  );
  assert.equal(r.status, 0);
  assert.doesNotMatch(r.stdout, /api\.ts|long\.md/);
});

test('with no sourceSize setting the check is off', (t) => {
  const r = project(t, {}, { 'src/big.ts': lines(5000) });
  assert.equal(r.status, 0);
  assert.doesNotMatch(r.stdout, /big\.ts/);
});
