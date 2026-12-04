// F-107-T02: a PR must be named by number in a record, a task's prs, the ledger or the archive; bots and runs with no
// pull request are skipped.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const tool = fileURLToPath(new URL('./check-pr-record.mjs', import.meta.url));

function project(t, files) {
  const dir = mkdtempSync(join(tmpdir(), 'pr record '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [name, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), body);
  }
  return (event) => {
    const env = { ...process.env, GITHUB_EVENT_PATH: '' };
    if (event) {
      writeFileSync(join(dir, 'event.json'), JSON.stringify(event));
      env.GITHUB_EVENT_PATH = join(dir, 'event.json');
    }
    return spawnSync(process.execPath, [tool], { cwd: dir, env, encoding: 'utf8' });
  };
}
const pr = (number, type = 'User') => ({ pull_request: { number, user: { type, login: 'someone' } } });

test('a PR named in a record passes', (t) => {
  const run = project(t, { 'docs/work/records/F-001.md': 'Evidence: [#42](https://github.com/o/r/pull/42)\n' });
  assert.equal(run(pr(42)).status, 0);
});

test("a PR in a task's prs passes", (t) => {
  const run = project(t, { 'docs/work/tasks/F-001-T01.json': JSON.stringify({ prs: [{ pr: 42, note: 'x' }] }) });
  assert.equal(run(pr(42)).status, 0);
});

test('a PR named in the archive or in an authored ledger passes', (t) => {
  assert.equal(project(t, { 'docs/archive/backlog-2026.md': 'Closed in #42.\n' })(pr(42)).status, 0);
  assert.equal(project(t, { 'docs/BACKLOG.md': '| PR / evidence | #42 |\n' })(pr(42)).status, 0);
});

test('a PR named nowhere fails and says where to name it; #420 does not count as #42', (t) => {
  const r = project(t, { 'docs/work/records/F-001.md': 'See #420.\n' })(pr(42));
  assert.equal(r.status, 1);
  assert.match(r.stderr, /PR #42 is named in no record/);
});

test('a bot PR and a run with no pull request are skipped', (t) => {
  const run = project(t, { 'docs/work/records/F-001.md': 'nothing\n' });
  assert.equal(run(pr(42, 'Bot')).status, 0);
  assert.equal(run(null).status, 0);
  assert.equal(run({ push: {} }).status, 0);
});
