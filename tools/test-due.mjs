// F-173-T26: what is due fails check:freshness at the start of a session. A run on GitHub only names it: a pull request
// did not cause a branch somebody else left. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { DUE, due, lastAsked, unnamed, unreadSchedule } from '../core/tools/due.mjs';

const put = (dir, files) => {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), typeof text === 'string' ? text : JSON.stringify(text));
  }
};
const git = (dir, ...args) =>
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], {
    cwd: dir,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
const save = (dir, files, message) => {
  put(dir, files);
  git(dir, 'add', '-A');
  git(dir, 'commit', '-qm', message);
};
const STAMP = {
  version: '1.0.0',
  verification: { enabled: false, reason: 'No CI here.' },
  workItems: { enabled: true, views: 'live' },
};
/** A project with nothing due, published; `run` gives what check:freshness says there. */
function project(t, stamp = {}, files = {}) {
  const top = mkdtempSync(join(tmpdir(), 'due '));
  t.after(() => rmSync(top, { recursive: true, force: true }));
  const dir = join(top, 'project');
  mkdirSync(dir);
  git(dir, 'init', '-qb', 'main');
  for (const f of ['check-freshness.mjs', 'impact-map.mjs', 'due.mjs'])
    cpSync(resolve('core/tools', f), join(dir, 'tools', f), { recursive: true });
  save(
    dir,
    {
      '.harness.json': { ...STAMP, ...stamp },
      'docs/audits/2026-10-29.md': '# audit\n',
      'docs/areas.json': { areas: [{ id: 'core', title: 'Core' }] },
      'docs/work/records/F-001.json': { id: 'F-001', status: 'Ready' },
      ...files,
    },
    'Start (#1)',
  );
  save(
    dir,
    { 'docs/work/tasks/F-001-T01.json': { id: 'F-001-T01', status: 'implemented', prs: [{ pr: 1 }] } },
    'x (#1)',
  );
  git(dir, 'clone', '-q', '--bare', dir, join(top, 'remote.git'));
  git(dir, 'remote', 'add', 'origin', join(top, 'remote.git'));
  git(dir, 'fetch', '-q', 'origin');
  git(dir, 'branch', '-q', '--set-upstream-to=origin/main');
  const run = (env = {}, cwd = dir) => {
    const r = spawnSync(process.execPath, ['tools/check-freshness.mjs'], {
      cwd,
      encoding: 'utf8',
      env: {
        ...process.env,
        GITHUB_ACTIONS: '',
        FRESHNESS_TODAY: '2026-10-30',
        HARNESS_HOME: join(top, 'none'),
        PATH: `${dirname(process.execPath)}:/usr/bin:/bin`,
        ...env,
      },
    });
    return { code: r.status, out: r.stdout + r.stderr };
  };
  return { dir, run };
}
const fails = (run, said) => {
  const r = run();
  assert.match(r.out, said);
  assert.equal(r.code, 1, r.out);
  assert.equal(run({ GITHUB_ACTIONS: 'true' }).code, 0, 'on GitHub it only says so');
};

const flow = (...crons) =>
  `on:\n  schedule:\n${crons.map((c) => `    - cron: '${c}'\n`).join('')}  workflow_dispatch:\n`;

test('the last time a schedule asked for a run, some hours late at most', () => {
  const at = (now, ...crons) =>
    lastAsked(flow(...crons), new Date(now))
      ?.toISOString()
      .slice(0, 16);
  assert.equal(at('2026-10-30T00:00Z', '0 4 * * 1'), '2026-10-26T04:00', 'Mondays');
  assert.equal(at('2026-10-26T13:00Z', '0 4 * * 1'), '2026-10-19T04:00', 'GitHub starts some eight hours late');
  assert.equal(at('2026-10-30T16:00Z', '30 2 * * *'), '2026-10-30T02:30', 'every day');
  assert.equal(at('2026-10-30T16:00Z', '0 6 1 * *'), '2026-10-01T06:00', 'every month');
  assert.equal(at('2026-10-30T16:00Z', '0 6 1 JAN,JUL *'), '2026-07-01T06:00', 'twice a year');
  assert.equal(at('2026-10-30T16:00Z', '*/15 8-17/2 * * MON-FRI'), '2026-10-29T16:45', 'steps and ranges');
  assert.equal(at('2026-11-01T12:00Z', '0 0 13 * 7'), '2026-11-01T00:00', 'a day of the month or of the week');
  assert.equal(at('2026-10-30T16:00Z', '0 4 * * 1', '0 4 * * 3'), '2026-10-28T04:00', 'the latest of two');
  // one that every push starts too keeps its day, whatever its schedule
  for (const on of ['on:\n  push:\n    branches: [main]\n  schedule:\n', 'on:\n  push:\n  schedule:\n'])
    assert.equal(lastAsked(`${on}    - cron: '0 4 * * 1'\n`, new Date('2026-10-30T16:00Z')), null, on);
  for (const none of [
    'on: push\n',
    "on:\n  schedule:\n    # - cron: '0 4 * * 1'\n",
    flow('nonsense'),
    flow('0 0 31 2 *'),
  ])
    assert.equal(lastAsked(none, new Date('2026-10-30T12:00Z')), null, none);
});

// F-174-T13 (from the reading of 18.6.0)
test('one schedule that cannot be read makes the whole file not read', () => {
  const now = new Date('2026-10-30T16:00Z');
  assert.equal(lastAsked(flow('0 4 * * 1', 'nonsense'), now), null, 'a readable one beside it does not count');
  assert.equal(unreadSchedule(flow('0 4 * * 1', 'nonsense')), true);
  assert.equal(unreadSchedule(flow('0 4 * * 1')), false);
  assert.equal(unreadSchedule('on: push\n'), false, 'no schedule is no unread one');
});

test('a quoted key and a time zone beside the schedule are read', () => {
  const now = new Date('2026-10-30T00:00Z');
  const at = (text) => lastAsked(text, now)?.toISOString().slice(0, 16);
  assert.equal(at(`on:\n  schedule:\n    - "cron": '0 4 * * 1'\n`), '2026-10-26T04:00', 'quoted key');
  assert.equal(at(`on:\n  schedule:\n    - 'cron': "0 4 * * 1"\n`), '2026-10-26T04:00', 'quoted key, quoted value');
  const zone = `on:\n  schedule:\n    - cron: '0 4 * * 1'\n      timezone: 'Asia/Tokyo'\n`;
  assert.equal(at(zone), '2026-10-25T19:00', 'Monday 04:00 in Tokyo is Sunday 19:00 UTC');
  assert.equal(unreadSchedule(zone), false);
});

test('a schedule in a form that is not read is said, never passed over (F-174-T13)', () => {
  const now = new Date('2026-10-30T00:00Z');
  const on = (entry) => `on:\n  schedule:\n${entry}\njobs:\n  a:\n    steps:\n      - run: |\n          cron: no\n`;
  for (const entry of [
    "    - cron: '0 4 * * 1'\n      timezone: 'Garden/Shed'",
    "    - { cron: '0 4 * * 1' }",
    "    - cron: '0 4 * * 1'\n    - { cron: '0 5 * * 1' }",
  ]) {
    assert.equal(unreadSchedule(on(entry)), true, entry);
    assert.equal(lastAsked(on(entry), now), null, entry);
  }
  const zoneFirst = on("    - timezone: 'Asia/Tokyo'\n      cron: '0 4 * * 1'");
  assert.equal(unreadSchedule(zoneFirst), false);
  assert.equal(lastAsked(zoneFirst, now)?.toISOString().slice(0, 16), '2026-10-25T19:00');
});

test('a main workflow is late by its own schedule', (t) => {
  const { dir, run } = project(
    t,
    { mainWorkflows: ['weekly.yml'] },
    { '.github/workflows/weekly.yml': flow('0 4 * * 1') },
  );
  const bin = join(dir, '..', 'bin');
  const says = (createdAt) => {
    const runs = JSON.stringify([{ status: 'completed', conclusion: 'success', createdAt, url: 'u' }]);
    put(bin, { gh: `#!/bin/sh\n[ "$1 $2" = "run list" ] && echo '${runs}' && exit 0\nexit 1\n` });
    chmodSync(join(bin, 'gh'), 0o755);
    return run({ PATH: `${bin}:${dirname(process.execPath)}:/usr/bin:/bin` }).out;
  };
  assert.doesNotMatch(says('2026-10-26T04:20:00Z'), /weekly\.yml/, 'four days ago, as it should');
  assert.match(says('2026-10-19T04:20:00Z'), /weekly\.yml has no run on main since 2026-10-26T04:00Z.*2026-10-19/);
});

test('nothing due passes', (t) => {
  const r = project(t).run();
  assert.equal(r.code, 0, r.out);
});
test('a branch that was merged and left, on GitHub or in a worktree', (t) => {
  const { dir, run } = project(t);
  git(dir, 'push', '-q', 'origin', 'HEAD~1:refs/heads/done');
  fails(run, /Merged branches are still on the remote/);
});
test('a checkout behind main', (t) => {
  const { dir, run } = project(t);
  git(dir, 'reset', '-q', '--hard', 'HEAD~1');
  fails(run, /This checkout is 1 commit\(s\) behind/);
});
test('a merged pull request that no step names, and a backlog that is behind', (t) => {
  const { dir, run } = project(t);
  save(dir, { 'src/a.ts': 'x\n' }, 'More (#7)');
  git(dir, 'push', '-q', 'origin', 'main');
  fails(run, /Merged #7 is named by no step/);
  const sha = git(dir, 'rev-parse', 'HEAD~2').slice(0, 7);
  save(
    dir,
    {
      '.harness.json': { ...STAMP, workItems: undefined },
      'docs/BACKLOG.md': `# B\n\nCurrent work ledger, reviewed against main \`${sha}\`.\n`,
    },
    'Ledger (#8)',
  );
  git(dir, 'push', '-q', 'origin', 'main');
  fails((env) => run({ FRESHNESS_TODAY: '2027-10-30', ...env }), /The backlog is behind main/);
});
test('a README that links to nothing', (t) => {
  fails(project(t, {}, { 'README.md': '# A\n\n[b](docs/b.md)\n' }).run, /README\.md links to files that do not exist/);
});
test('a date that has come', (t) => {
  const step = { id: 'F-001-T02', status: 'planned', notBefore: '2026-10-01' };
  fails(project(t, {}, { 'docs/work/tasks/F-001-T02.json': step }).run, /The date of F-001-T02 has come/);
});
test('a pending case that no open record names; one that is named only waits', (t) => {
  const evaluations = [{ name: 'pack', pending: [process.execPath, '-e', "console.log('case-a');process.exit(1)"] }];
  const { dir, run } = project(t, { evaluations });
  fails(run, /Evaluation pack: .*No open record or step names case-a/);
  save(dir, { 'docs/work/records/F-002.md': 'Waits: case-a.\n' }, 'name it (#1)');
  git(dir, 'push', '-q', 'origin', 'main');
  assert.equal(run().code, 0, run().out);
  assert.deepEqual(unnamed(dir, ['case-a', 'case']), ['case'], 'part of another name is no name');
});
test('a periodic page or a planner without its setting is refused everywhere: the change itself did it', (t) => {
  for (const [stamp, files, said] of [
    [{}, { 'docs/agents/walk.md': 'Do it every 7 days.\n' }, /names a run interval/],
    [{ verification: { enabled: false } }, {}, /planner is off without a recorded reason/],
  ]) {
    const { run } = project(t, stamp, files);
    for (const GITHUB_ACTIONS of ['', 'true']) {
      const r = run({ GITHUB_ACTIONS });
      assert.match(r.out, said);
      assert.equal(r.code, 1, r.out);
    }
  }
});
test('a safety release that is not taken fails check:harness and with it check:freshness', (t) => {
  const { dir, run } = project(t);
  const home = join(dir, '../harness');
  mkdirSync(home);
  git(home, 'init', '-qb', 'main');
  const release = (version, log) => {
    save(home, { VERSION: `${version}\n`, 'CHANGELOG.md': log }, version);
    git(home, 'tag', `v${version}`);
  };
  release('1.0.0', '# C\n\n## 1.0.0, x\n');
  release('1.1.0', '# C\n\n## 1.1.0, x\n\nMore.\n\n## 1.0.0, x\n');
  cpSync(resolve('core/tools/check-harness.mjs'), join(dir, 'tools/check-harness.mjs'));
  save(dir, {}, 'tool (#1)');
  git(dir, 'push', '-q', 'origin', 'main');
  assert.equal(run({ HARNESS_HOME: home }).code, 0, run({ HARNESS_HOME: home }).out);
  release('1.2.0', '# C\n\n## 1.2.0, x\n\nSafety or privacy fix: a.\n\n## 1.1.0, x\n\n## 1.0.0, x\n');
  const r = run({ HARNESS_HOME: home });
  assert.match(r.out, /reconcile the harness now/);
  assert.equal(r.code, 1);
  assert.equal(run({ HARNESS_HOME: home, GITHUB_ACTIONS: 'true' }).code, 0);
});
// The words check:freshness says, one finding of each kind. `left`: what became true with no change in this branch, by
// what others left or merged, or by the clock.
const SAID = [
  ['This checkout is 2 commit(s) behind origin/main: x.', 'left'],
  ['The backlog is behind main by 3 merged PR(s) (#1): x.', 'left'],
  ['Merged branches are still on the remote (origin/a): x.', 'left'],
  ['Worktrees of merged or deleted branches, with nothing uncommitted: /a (b): x.', 'left'],
  ['Merged #7 names open step F-001-T01: mark it implemented.', 'left'],
  ['Merged #7 is named by no step or record: name it.', 'left'],
  ['Merged #7 failed CI: read it (npm run ci:status -- 7).', 'left'],
  ['1 commit(s) with no PR found (abc): review them.', 'left'],
  ['README.md names version 1.0.0 of the project: x.'],
  ['README.md names project-harness 1.0.0: x.'],
  ['README.md links to files that do not exist: x.'],
  ['README.md is unchanged for 20 days while 12 feature steps closed: x.', 'left'],
  ['Evaluation a: 1 pending case(s). No open record or step names case-a.', 'left'],
  ['The date of F-001-T01 has come (notBefore 2026-01-01): x.', 'left'],
  ['docs/agents/walk.md names a run interval but no review: x.', 'always'],
  ['The verification planner is off without a recorded reason: x.', 'always'],
];
test('each finding fails where somebody can act on it, and only warns elsewhere', () => {
  for (const [said, kind] of SAID) {
    assert.deepEqual(due([said], {}), [said], `the primary checkout: ${said}`);
    assert.equal(due([said], {}, { linked: true }).length, kind === 'left' ? 0 : 1, `a linked worktree: ${said}`);
    assert.equal(due([said], { GITHUB_ACTIONS: 'true' }).length, kind === 'always' ? 1 : 0, `GitHub: ${said}`);
  }
  assert.equal(SAID.length, DUE.length);
});
test('in a linked worktree what others left behind only warns', (t) => {
  const { dir, run } = project(t);
  git(dir, 'push', '-q', 'origin', 'HEAD~1:refs/heads/done');
  assert.equal(run().code, 1);
  const lane = join(dir, '../lane');
  git(dir, 'worktree', 'add', '-q', '-b', 'lane', lane, 'HEAD~1');
  const r = run({}, lane);
  assert.match(r.out, /This checkout is 1 commit\(s\) behind/);
  assert.match(r.out, /Merged branches are still on the remote/);
  assert.equal(r.code, 0, r.out);
  // the primary checkout on a branch of its own is somebody's work too
  git(dir, 'switch', '-q', '-c', 'mine');
  assert.equal(run().code, 0, run().out);
});
test('a date that has come and a merged pull request turn no branch red', (t) => {
  const { dir, run } = project(t);
  const task = { id: 'F-001-T02', status: 'planned', prs: [{ pr: 9 }], notBefore: '2026-10-29' };
  save(dir, { 'docs/work/tasks/F-001-T02.json': task, 'src/c.ts': 'x\n' }, 'Plan it (#9)');
  git(dir, 'push', '-q', 'origin', 'main');
  assert.equal(run().code, 1);
  git(dir, 'switch', '-q', '-c', 'mine');
  const r = run();
  assert.match(r.out, /names open step F-001-T02/);
  assert.match(r.out, /The date of F-001-T02 has come/);
  assert.equal(r.code, 0, r.out);
});
test('no finding tells a session to delete what somebody else made without asking', (t) => {
  const { dir, run } = project(t);
  git(dir, 'push', '-q', 'origin', 'HEAD~1:refs/heads/done');
  save(dir, { 'src/b.ts': 'x\n' }, 'More (#1)');
  git(dir, 'push', '-q', 'origin', 'main');
  git(dir, 'worktree', 'add', '-q', '-b', 'old', join(dir, '../old'), 'HEAD~2');
  git(dir, 'push', '-q', 'origin', 'HEAD~2:refs/heads/old');
  const lines = run()
    .out.split('\n')
    .filter((l) => /Merged branches|Worktrees of merged/.test(l));
  assert.ok(lines.length);
  for (const l of lines) {
    assert.match(l, /only those you made/);
    assert.match(l, /ask/);
  }
});
test('a merged pull request that only planned a step is settled by an entry in the step', (t) => {
  const plan = (more) => ({
    'docs/work/tasks/F-001-T02.json': { id: 'F-001-T02', status: 'planned', prs: [{ pr: 9 }], ...more },
    'src/c.ts': 'x\n',
  });
  const { dir, run } = project(t);
  save(dir, plan({}), 'Plan it (#9)');
  git(dir, 'push', '-q', 'origin', 'main');
  fails(run, /Merged #9 names open step F-001-T02/);
  const landed = { date: '2026-10-30', text: 'Landed in a merge train', pr: 9, train: 11 };
  save(dir, plan({ history: [landed] }), 'Landed (#1)');
  git(dir, 'push', '-q', 'origin', 'main');
  assert.match(run().out, /names open step/, 'a landing says nothing about the step');
  save(dir, plan({ history: [landed, { date: '2026-10-30', text: '#9 only plans it', pr: 9 }] }), 'Say why (#1)');
  git(dir, 'push', '-q', 'origin', 'main');
  assert.doesNotMatch(run().out, /names open step/);
});
test('each kind of finding is one that check:freshness still says', () => {
  const said = readFileSync(resolve('core/tools/check-freshness.mjs'), 'utf8');
  for (const { says } of DUE) assert.ok(said.includes(says), says);
  assert.deepEqual(due(['Something else.'], {}), []);
});

// F-173-T36: a review dated with the local day is ahead of UTC for the hours after midnight; two days ahead is a mistake.
test('a review dated one day ahead of UTC counts, two days ahead is ignored (F-173-T36)', (t) => {
  const reviews = { token: { days: 30 } };
  const said = (day) =>
    project(t, { reviews }, { [`docs/reviews/token/${day}.md`]: '# Review\n' }).run({
      FRESHNESS_TODAY: '2026-10-30T23:30:00Z',
    }).out;
  assert.doesNotMatch(said('2026-10-31'), /Review "token"/);
  assert.match(said('2026-11-01'), /Review "token"[^\n]*future date \(2026-11-01\)/);
});

test('a workflow with the line endings of Windows is read like any other (F-174-T13)', () => {
  const text = "on:\n  schedule:\n    - cron: '0 4 * * 1'\n      timezone: 'Europe/Rome'\njobs:\n  a:\n    steps: []\n";
  for (const flow of [text, text.replace(/ *timezone.*\n/, ''), text.replaceAll("'", '')]) {
    const windows = flow.replaceAll('\n', '\r\n');
    assert.equal(unreadSchedule(windows), false, flow);
    const now = new Date('2026-12-31T12:00:00Z');
    assert.ok(lastAsked(flow, now));
    assert.deepEqual(lastAsked(windows, now), lastAsked(flow, now), flow);
  }
});

test('a word of a job is no schedule, whatever the line endings (F-174-T13)', () => {
  const head = "on:\n  schedule:\n    - cron: '0 4 * * 1'\n";
  const jobs = "jobs:\n  a:\n    steps:\n      - run: echo 'cron: x'\n\n# a note\n      - run: echo 'cron: y'\n";
  const now = new Date('2026-12-31T12:00:00Z');
  for (const flow of [`${head}${jobs}`, `${jobs}${head}`, `${head}${jobs}env:\n  A: b\n`])
    for (const text of [flow, flow.replaceAll('\n', '\r\n')]) {
      assert.equal(unreadSchedule(text), false, JSON.stringify(text));
      assert.deepEqual(lastAsked(text, now), lastAsked(head, now), JSON.stringify(text));
    }
  // what follows the jobs is read again
  assert.equal(unreadSchedule(`${jobs}${head.replace('0 4 * * 1', 'x')}`.replaceAll('\n', '\r\n')), true);
});
