// B-234-T01: the test run's temporary folder is removed when the process exits, also when a test fails.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const preload = fileURLToPath(new URL('./temp-folder.mjs', import.meta.url));
const run = (code) => {
  const env = { ...process.env };
  delete env.HARNESS_TEST_TMP;
  return spawnSync(process.execPath, ['--import', preload, '-e', code], { encoding: 'utf8', env });
};
// the folder a run made is the one its os.tmpdir() names
const make =
  'const os = require("node:os"), fs = require("node:fs"); fs.mkdtempSync(os.tmpdir() + "/x-"); console.log(os.tmpdir());';

test('a run keeps its temporary folders in one folder that is gone after it exits', () => {
  const result = run(make);
  const folder = result.stdout.trim();
  assert.equal(result.status, 0, result.stderr);
  assert.match(folder, /harness-test-/);
  assert.equal(existsSync(folder), false);
});

test('the folder is gone also when the run fails', () => {
  const result = run(`${make} process.exitCode = 1; throw Error("a failing test")`);
  const folder = result.stdout.trim();
  assert.notEqual(result.status, 0);
  assert.match(folder, /harness-test-/);
  assert.equal(existsSync(folder), false);
});
