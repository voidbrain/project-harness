// F-108-T03: the timing reporter prints each test file's wall time and lists files that started and never finished.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const reporter = fileURLToPath(new URL('../core/tools/test-timing-reporter.mjs', import.meta.url));
const FILES = {
  'pass.test.mjs': "import { test } from 'node:test';\ntest('ok', () => {});\n",
  'slow.test.mjs': "import { test } from 'node:test';\ntest('slow', () => new Promise((r) => setTimeout(r, 400)));\n",
  'killed.test.mjs':
    "import { test } from 'node:test';\ntest('first', () => {});\ntest('dies', async () => {\n  await new Promise((r) => setTimeout(r, 50));\n  process.kill(process.pid, 'SIGKILL');\n});\n",
};
// The outer runner sets NODE_TEST_CONTEXT; a child that inherits it reports to that runner, not to the reporter.
const childEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT'));
function run(t) {
  const dir = mkdtempSync(join(tmpdir(), 'test timing '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [name, body] of Object.entries(FILES)) writeFileSync(join(dir, name), body);
  const r = spawnSync(process.execPath, ['--test', `--test-reporter=${reporter}`, ...Object.keys(FILES)], {
    cwd: dir,
    encoding: 'utf8',
    env: childEnv,
  });
  return r.stdout;
}

test('each file gets one timing line; the slow file is slower than the passing one', (t) => {
  const out = run(t);
  const ms = (file) => Number(new RegExp(`^timing\\t(\\d+)\\t${file.replace('.', '\\.')}$`, 'm').exec(out)?.[1]);
  for (const file of Object.keys(FILES)) assert.ok(Number.isFinite(ms(file)), `no timing line for ${file}:\n${out}`);
  assert.ok(ms('slow.test.mjs') >= 300, out);
  assert.ok(ms('slow.test.mjs') > ms('pass.test.mjs'), out);
});

test('a file killed mid-run is listed as unfinished, with the test that never finished', (t) => {
  const out = run(t);
  assert.match(out, /^unfinished\tkilled\.test\.mjs\tdies$/m);
  assert.doesNotMatch(out, /^unfinished\t(pass|slow)/m);
});

test('lines stream as files start and finish, so a runner that dies still leaves them (review of #364)', (t) => {
  const out = run(t);
  for (const file of Object.keys(FILES)) {
    const started = out.indexOf(`started\t${file}\n`);
    assert.ok(started >= 0, `no started line for ${file}:\n${out}`);
    assert.ok(started < out.indexOf(`\t${file}\n`, started + 1), out);
  }
});
