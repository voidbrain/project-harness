// F-155-T08: who reads where a merge train is named: reconcile-draft, check-pr-record and check-freshness. Everything here
// is invented. Run with: npm run test:tools.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { core, env, git, write } from './merge-train-fixture.mjs';
import { findPrReferences } from '../core/tools/check-pr-record.mjs';

/** A project with its three readers, on main, whose backlog names the commit it starts from. */
function project(t, stamp = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'harness train readers '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  git(dir, 'init', '-q', '-b', 'main');
  for (const f of ['check-freshness.mjs', 'due.mjs', 'impact-map.mjs', 'reconcile-draft.mjs'])
    cpSync(join(core, f), join(dir, 'tools', f));
  write(dir, {
    '.harness.json': { verification: { enabled: false, reason: 'Fixture: no CI.' }, ...stamp },
    'docs/areas.json': { areas: [{ id: 'core', title: 'Core' }] },
  });
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'start');
  const sha = git(dir, 'rev-parse', '--short=7', 'HEAD').trim();
  write(dir, { 'docs/BACKLOG.md': `# Backlog\n\nCurrent work ledger, reviewed against main \`${sha}\`.\n` });
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'Backlog: reconcile');
  return dir;
}
/** A pull request that is merged into main, as GitHub names the merge. */
function land(dir, { pr, files }) {
  git(dir, 'switch', '-q', '-c', `feature-${pr}`);
  write(dir, files);
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', `work for ${pr}`);
  git(dir, 'switch', '-q', 'main');
  git(dir, 'merge', '-q', '--no-ff', '-m', `Merge pull request #${pr} from someone/feature-${pr}`, `feature-${pr}`);
  git(dir, 'update-ref', 'refs/remotes/origin/main', 'main');
}
/** A reader's output, without a gh to ask. */
const run = (dir, tool) => {
  const r = spawnSync(process.execPath, [join(dir, 'tools', tool)], {
    cwd: dir,
    encoding: 'utf8',
    env: { ...env, PATH: '/usr/bin:/bin', HARNESS_HOME: join(dir, 'no-template') },
  });
  return { out: `${r.stdout}${r.stderr}` };
};

// F-155-T08: a train of wide sweeps alone is named in the reconciliation log and in no step: each reader accepts that.
test('a train that only the reconciliation log names is accepted by the three readers, a PR it says nothing of is not', (t) => {
  const live = { enabled: true, views: 'live', records: 'docs/work/records', tasks: 'docs/work/tasks' };
  const LOG =
    'Merge train #102: #7, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.';
  const made = (stamp) => {
    const dir = project(t, stamp);
    land(dir, { pr: 102, files: { 'src/a.txt': 'a\n' } });
    land(dir, { pr: 103, files: { 'src/b.txt': 'b\n' } });
    write(dir, {
      'docs/work/records/F-001.md': '### F-001\n\nNo PR in the prose.\n',
      'docs/archive/reconciliation-2026.md': `# Log\n\n## 2026-12-02 — merge train #102\n\n${LOG}\n\n## 2026-12-03 — main\n\nPRs merged. #103: no record.\n`,
    });
    git(dir, 'remote', 'add', 'origin', 'https://github.com/fixture-owner/fixture-repo.git');
    return dir;
  };
  const dir = made();
  const draft = run(dir, 'reconcile-draft.mjs').out;
  assert.doesNotMatch(draft, /#102 is named by no record/);
  assert.match(draft, /#102: merge train/);
  assert.match(draft, /#103 is named by no record/, 'a line of an earlier draft names no record');
  assert.deepEqual(findPrReferences(dir, 102), ['docs/archive/reconciliation-2026.md']);
  const { out } = run(made({ workItems: live }), 'check-freshness.mjs');
  assert.doesNotMatch(out, /Merged #102 is named by no step or record/);
});
