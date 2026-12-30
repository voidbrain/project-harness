// B-234-T01: loaded by `npm run test:tools` and `test:records` (--import): the run makes one temporary folder, points
// TMPDIR at it, and removes it when the process exits, also after a failing test. Every folder a test makes with
// os.tmpdir() lands inside it, and so does one a program the test starts makes (the environment is inherited, so a
// child makes no folder of its own). Decided: the template ships no such preload; each project keeps its own, as this
// repository does here, because the test runner and the temporary folders a test makes differ per stack.
import { mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

if (!process.env.HARNESS_TEST_TMP) {
  const folder = mkdtempSync(join(realpathSync(tmpdir()), 'harness-test-'));
  process.env.HARNESS_TEST_TMP = folder;
  process.env.TMPDIR = folder;
  process.on('exit', () => rmSync(folder, { recursive: true, force: true }));
}
// in CI the tests run inside an event of GitHub's; what a test invents has none unless it says so
delete process.env.GITHUB_EVENT_NAME;
