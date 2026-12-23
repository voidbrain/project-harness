// F-136-T02: merge-when-green --train N builds a merge train from the ready PRs, lands it on one CI run, and splits a
// failing train in halves to find the PR that broke it. A bare repository stands in for GitHub's git side; a fake gh
// (in node) keeps the PRs in state.json, marks a train's members merged when the train merges (as GitHub does once
// their heads are on the base branch) and fails a train's checks when it holds a PR listed in `broken`. `mid` changes
// members when a train opens (closed, or a new head pushed while the train runs); `race` gives the train a number one
// past the predicted one, as when someone opens an issue meanwhile; `plant` ([branch, sha]) makes another lander push
// that branch while this run predicts its number, just before it pushes. `ripen` (PR → views) turns a PR's pending
// checks green after that many views of it (B-152); `turn` (PR → [views, change]) changes a PR after that many views;
// `settings` is the base branch's .harness.json ('error': GitHub does not answer; unset: no such file) and `files`
// (PR → changed files, as GitHub lists them) what a PR changes (B-206).
// `churn` (PR → views) gives a PR a new head with running checks at each view, then green ones after that many (B-184).
// Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const core = fileURLToPath(new URL('../core/tools/', import.meta.url));
const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
  MERGE_WHEN_GREEN_STATUS_URL: 'data:application/json,{"incidents":[]}', // B-170: never the network
};
delete env.CI;
delete env.GITHUB_ACTIONS;

const git = (cwd, ...args) =>
  execFileSync('git', args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const write = (dir, files) => {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`);
  }
};

// the fake gh: PR numbers from 101 for the trains it is asked to open
const fakeGh = (dir, remote) => `#!${process.execPath}
const fs = require('node:fs'), { execFileSync } = require('node:child_process');
const d = ${JSON.stringify(dir)}, remote = ${JSON.stringify(remote)}, a = process.argv.slice(2);
const st = JSON.parse(fs.readFileSync(d + '/state.json', 'utf8'));
const save = () => fs.writeFileSync(d + '/state.json', JSON.stringify(st));
const log = (line) => fs.appendFileSync(d + '/log', line + '\\n');
const rgit = (...g) => execFileSync('git', ['--git-dir', remote, ...g], { encoding: 'utf8' }).trim();
const opt = (name) => a[a.indexOf(name) + 1];
const check = (ok) => [{ name: 'check', status: 'COMPLETED', conclusion: ok ? 'SUCCESS' : 'FAILURE' }];
const head = (p) => {
  if (!p.train) return p.headRefOid;
  try { return rgit('rev-parse', 'refs/heads/' + p.headRefName); } catch { return ''; }
};
const trains = () => Object.values(st.prs).filter((p) => p.train).length;
if (a[0] === 'api' && a[1] === 'graphql' && a.some((x) => x.includes('pullRequests('))) {
  // the next number: one past the newest issue, PR or discussion
  if (st.plant) rgit('update-ref', 'refs/heads/' + st.plant[0], st.plant[1]);
  const none = { nodes: [] };
  console.log(JSON.stringify({ data: { repository: { issues: none, discussions: none, pullRequests: { nodes: [{ number: 100 + trains() }] } } } }));
} else if (a[0] === 'api' && a[1] === 'graphql') {
  console.log(JSON.stringify({ data: { repository: { pullRequest: { isMergeQueueEnabled: false, isInMergeQueue: false } } } }));
} else if (a[0] === 'api' && a[1].includes('/contents/.harness.json?ref=main')) {
  if (st.settings === 'error') { process.stderr.write('HTTP 502: Bad Gateway'); process.exit(1); }
  if (!st.settings) { process.stderr.write('gh: Not Found (HTTP 404)'); process.exit(1); }
  const text = typeof st.settings === 'string' ? st.settings : JSON.stringify(st.settings);
  console.log(JSON.stringify({ encoding: 'base64', content: Buffer.from(text).toString('base64') }));
} else if (a[0] === 'api' && /\\/actions\\/runs\\/\\d+$/.test(a[1])) {
  // run 5 is CI's; any other is another workflow's; run 9 cannot be read
  const id = a[1].split('/').pop();
  if (id === '9') { process.stderr.write('HTTP 502: Bad Gateway'); process.exit(1); }
  console.log(JSON.stringify({ path: id === '5' ? '.github/workflows/ci.yml' : '.github/workflows/other.yml' }));
} else if (a[0] === 'api' && /\\/pulls\\/\\d+\\/files/.test(a[1])) {
  const all = st.files?.[/pulls\\/(\\d+)/.exec(a[1])[1]];
  if (!all) { process.stderr.write('HTTP 502: Bad Gateway'); process.exit(1); }
  const page = Number(/[?&]page=(\\d+)/.exec(a[1])[1]);
  console.log(JSON.stringify(all.slice((page - 1) * 100, page * 100)));
} else if (a[0] === 'api' && a.includes('PUT')) {
  const n = a.find((x) => /pulls\\/\\d+\\/update-branch/.test(x)).split('/').at(-2);
  // \`refuse\`: GitHub refuses to update these PRs' branches (an HTTP 422)
  if ((st.refuse ?? []).includes(Number(n))) { process.stderr.write('HTTP 422: Unprocessable Entity'); process.exit(1); }
  log('update ' + n);
  Object.assign(st.prs[n], { headRefOid: 'u' + n, updatedFrom: st.prs[n].headRefOid, updatedBase: rgit('rev-parse', 'refs/heads/main'), statusCheckRollup: check(!st.broken.includes(Number(n))) });
  save();
} else if (a[0] === 'api' && /\\/commits\\/\\w+$/.test(a[1])) {
  // a commit's parents: an update-branch merge commit has the PR's old head first, then the base it merged from, and
  // GitHub (web-flow) as committer; \`forge\` makes it a hand-made one (another second parent, or another committer)
  const sha = a[1].split('/').pop(), p = Object.values(st.prs).find((x) => x.headRefOid === sha);
  const parents = p && p.updatedFrom ? [p.updatedFrom, st.forge?.second ?? p.updatedBase] : [st.other ?? 'f'.repeat(40)];
  console.log(JSON.stringify({ sha, parents: parents.map((x) => ({ sha: x })), committer: { login: st.forge?.login ?? 'web-flow' } }));
} else if (a[0] === 'api') {
  const sha = a[1].split('...').pop();
  let behind = 0;
  if (!sha.startsWith('u')) try { rgit('merge-base', '--is-ancestor', 'refs/heads/main', sha); } catch { behind = 1; }
  console.log(JSON.stringify({ behind_by: behind, base_commit: { sha: rgit('rev-parse', 'refs/heads/main') } }));
} else if (a[1] === 'create') {
  const n = String(101 + trains() + (st.race ? 1 : 0));
  const members = opt('--head').split('/')[1].split('-').map(Number);
  log('create ' + n + ' ' + opt('--head') + ' ' + opt('--title'));
  fs.writeFileSync(d + '/body-' + n, opt('--body'));
  st.prs[n] = { train: members, state: 'OPEN', mergeable: 'MERGEABLE', isDraft: false, headRefName: opt('--head'),
    baseRefName: 'main', title: opt('--title'), statusCheckRollup: check(!members.some((m) => st.broken.includes(m))),
    createdHead: rgit('rev-parse', 'refs/heads/' + opt('--head')) };
  for (const [m, change] of Object.entries(st.mid ?? {})) Object.assign(st.prs[m], change);
  save();
  console.log('https://github.com/octocat/hello-world/pull/' + n);
} else if (a[1] === 'close') {
  log('close ' + a[2] + ' ' + a.slice(3).join(' '));
  st.prs[a[2]].state = 'CLOSED';
  if (a.includes('--delete-branch')) rgit('update-ref', '-d', 'refs/heads/' + st.prs[a[2]].headRefName);
  save();
} else if (a[1] === 'merge') {
  const p = st.prs[a[2]];
  log('merge ' + a[2]);
  p.state = 'MERGED';
  if (p.train) {
    rgit('update-ref', 'refs/heads/main', head(p));
    for (const m of p.train) if (!st.unmarked.includes(m)) st.prs[m].state = 'MERGED';
  } else
    try {
      rgit('merge-base', '--is-ancestor', 'refs/heads/main', p.headRefOid);
      rgit('update-ref', 'refs/heads/main', p.headRefOid);
    } catch {
      /* an updated head in this fake is no commit: main stays */
    }
  save();
} else if (a[1] === 'list') {
  // F-141-T02: the repository's open PRs, trains included, as \`gh pr list --json\` lists them
  console.log(JSON.stringify(Object.entries(st.prs).filter(([, p]) => p.state === 'OPEN').map(([n, p]) => ({ number: Number(n), ...p, headRefOid: head(p) }))));
} else {
  const p = st.prs[a[2]];
  // every PR view, with the lander that asked (its own watches carry MERGE_WHEN_GREEN_PARENT)
  fs.appendFileSync(d + '/views', a[2] + ' ' + process.ppid + ' ' + (process.env.MERGE_WHEN_GREEN_PARENT ? 'child' : 'top') + '\\n');
  if (st.childPending && process.env.MERGE_WHEN_GREEN_PARENT) {
    console.log(JSON.stringify({ ...p, statusCheckRollup: [{ name: 'check', status: 'IN_PROGRESS', conclusion: '' }] }));
    process.exit(0);
  }
  // \`churn\` (PR → views): a new head with running checks at each view, as when its owner keeps pushing fixes
  if (st.churn && st.churn[a[2]] !== undefined) {
    const left = --st.churn[a[2]];
    // the pushes stand in for fixes: the last head is the PR's own commit again, so it can merge
    st.churned ??= {};
    st.churned[a[2]] ??= p.headRefOid;
    p.headRefOid = left > 0 ? 'c' + a[2] + '-' + left : st.churned[a[2]];
    p.statusCheckRollup = left > 0 ? [{ name: 'check', status: 'IN_PROGRESS', conclusion: '' }] : check(true);
    if (left <= 0) delete st.churn[a[2]];
    save();
  }
  if (st.ripen && st.ripen[a[2]] !== undefined) {
    if (--st.ripen[a[2]] <= 0) {
      p.statusCheckRollup = check(true);
      delete st.ripen[a[2]];
    }
    save();
  }
  // \`turn\` (PR → [views, change]): the PR changes after that many views of it (a new head, a failure, a conflict)
  if (st.turn && st.turn[a[2]]) {
    if (--st.turn[a[2]][0] <= 0) {
      Object.assign(p, st.turn[a[2]][1]);
      delete st.turn[a[2]];
    }
    save();
  }
  console.log(JSON.stringify({ ...p, headRefOid: head(p) }));
}
`;

/**
 * A project with a bare origin, a stub views builder (when `views`) and one branch per PR: `branches` maps a PR number
 * to the files its commit writes on top of main. Each PR's head is pushed to refs/pull/<n>/head, as GitHub keeps it.
 */
const setup = (t, branches, { views = false, files = {} } = {}) => {
  const root = mkdtempSync(join(tmpdir(), 'merge train ')); // a space in the path, on purpose
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, 'project'),
    remote = join(root, 'remote.git');
  mkdirSync(dir);
  cpSync(join(core, 'merge-when-green.mjs'), join(dir, 'tools/merge-when-green.mjs'));
  cpSync(join(core, 'worktree-sweep.mjs'), join(dir, 'tools/worktree-sweep.mjs')); // its in-use test (B-209)
  write(dir, { 'README.md': 'neutral fixture\n', 'docs/BACKLOG.md': 'built from: \n', ...files });
  if (views)
    write(dir, {
      // F-140-T01 (deliberate change): an unset views is built; the train rebuilds committed views only.
      '.harness.json': { workItems: { enabled: true, views: 'committed', viewsReason: 'Fixture: a committed ledger' } },
      // stands in for the real builder: the ledger lists the record files
      'tools/work-items.mjs': `import { readdirSync, writeFileSync } from 'node:fs';\nif (process.argv[2] === 'build') writeFileSync('docs/BACKLOG.md', 'built from: ' + readdirSync('docs/work/records').sort().join(', ') + '\\n');\n`,
      'docs/work/records/.keep': '',
    });
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'main');
  git(dir, 'clone', '-q', '--bare', dir, remote);
  git(dir, 'remote', 'add', 'origin', remote);
  git(dir, 'fetch', '-q', 'origin');
  const heads = {};
  for (const [n, files] of Object.entries(branches)) {
    git(dir, 'checkout', '-q', '-b', `pr-${n}`, 'main');
    write(dir, files);
    git(dir, 'add', '-A');
    git(dir, 'commit', '-q', '-m', `change ${n}`);
    heads[n] = git(dir, 'rev-parse', 'HEAD');
    git(dir, 'push', '-q', 'origin', `HEAD:refs/pull/${n}/head`);
  }
  git(dir, 'checkout', '-q', 'main');
  write(root, { 'bin/gh': fakeGh(root, remote) });
  execFileSync('chmod', ['+x', join(root, 'bin/gh')]);
  const green = [{ name: 'check', status: 'COMPLETED', conclusion: 'SUCCESS' }];
  const pr = (n, extra = {}) => ({
    state: 'OPEN',
    mergeable: 'MERGEABLE',
    isDraft: false,
    isCrossRepository: false,
    headRefOid: heads[n],
    headRefName: `pr-${n}`,
    baseRefName: 'main',
    title: `change ${n}`,
    statusCheckRollup: green,
    ...extra,
  });
  const state = (prs, broken = [], unmarked = [], more = {}) =>
    write(root, { 'state.json': { prs, broken, unmarked, ...more }, log: '' });
  const saved = () => JSON.parse(readFileSync(join(root, 'state.json'), 'utf8'));
  // the landers' machine-wide locks live under this test's own cache folder
  const runEnv = {
    ...env,
    GH_REPO: 'octocat/hello-world',
    PATH: `${join(root, 'bin')}:${process.env.PATH}`,
    XDG_CACHE_HOME: join(root, 'cache'),
  };
  const lock = join(root, 'cache', 'merge-when-green', 'octocat@hello-world.lock');
  const run = (args, cwd = dir, timeout, more = {}) => {
    const r = spawnSync(process.execPath, [join(dir, 'tools/merge-when-green.mjs'), ...args, '--every', '0'], {
      cwd,
      env: { ...runEnv, ...more },
      encoding: 'utf8',
      timeout,
    });
    return { code: r.status, out: `${r.stdout}${r.stderr}` };
  };
  /** A lander left running (killed when the test ends); `out()` is what it printed so far. */
  const start = (args, cwd = dir) => {
    const c = spawn(process.execPath, [join(dir, 'tools/merge-when-green.mjs'), ...args], { cwd, env: runEnv });
    let out = '';
    c.stdout.on('data', (b) => (out += b));
    c.stderr.on('data', (b) => (out += b));
    const ended = new Promise((r) => c.on('exit', (code, signal) => r({ code, signal })));
    t.after(() => c.kill('SIGKILL'));
    return { c, ended, out: () => out };
  };
  const viewed = () =>
    existsSync(join(root, 'views')) ? readFileSync(join(root, 'views'), 'utf8').trim().split('\n').filter(Boolean) : [];
  const log = () => readFileSync(join(root, 'log'), 'utf8').trim().split('\n').filter(Boolean);
  const main = (...g) => git(dir, '--git-dir', remote, ...g);
  return { dir, root, remote, lock, pr, state, saved, run, start, viewed, log, main, heads };
};
/** Waits until `ok()` holds, ten seconds at most. */
const until = async (ok) => {
  for (let n = 0; n < 200 && !ok(); n++) await new Promise((r) => setTimeout(r, 50));
  assert.ok(ok(), 'timed out');
};
const pending = [{ name: 'check', status: 'IN_PROGRESS', conclusion: '' }];

test('merge-when-green --train: merges the ready PRs into one train, lands it on one CI run, confirms each member merged', (t) => {
  const f = setup(
    t,
    {
      7: { 'a.txt': 'seven\n', 'docs/work/records/F-007.md': 'seven\n', 'docs/BACKLOG.md': 'built from: F-007.md\n' },
      8: { 'b.txt': 'eight\n', 'docs/work/records/F-008.md': 'eight\n', 'docs/BACKLOG.md': 'built from: F-008.md\n' },
      9: { 'a.txt': 'nine\n' },
      10: { 'c.txt': 'ten\n' },
      11: { 'd.txt': 'eleven\n' },
      12: { 'e.txt': 'twelve\n' },
      13: { 'f.txt': 'thirteen\n' },
    },
    { views: true },
  );
  const failing = [{ name: 'check', status: 'COMPLETED', conclusion: 'FAILURE' }];
  f.state({
    7: f.pr(7),
    10: f.pr(10, { isDraft: true }),
    8: f.pr(8),
    11: f.pr(11, { statusCheckRollup: failing }),
    9: f.pr(9),
    13: f.pr(13),
  });
  const r = f.run(['--train', '3', '7', '10', '8', '11', '9', '13']);
  // exit 3: #9 was left out for a conflict (8) and #11 failed (3); a 3 beats an 8 (review of #455)
  assert.equal(r.code, 3, r.out);
  // not ready ones are named and skipped; a ready one past N waits for the next train; none waits to fill the train
  assert.match(r.out, /#10: not ready \(draft\)/);
  assert.match(r.out, /#11: not ready \(a check failed\)/);
  assert.match(r.out, /#13: ready; left for the next train/);
  // #9 conflicts with #7 on a.txt: left out; the ledger conflict of #7 and #8 is regenerated, not taken from one side
  assert.match(r.out, /#9: conflicts with the train \(a\.txt\); left out/);
  // B-152: the next train lands in the same run (#13 alone: a plain merge, updated from main first)
  assert.deepEqual(
    f.log().map((l) => l.split(' ').slice(0, 2).join(' ')),
    ['create 101', 'merge 101', 'update 13', 'merge 13'],
  );
  assert.match(f.log()[0], /^create 101 train\/7-8 Merge train: #7, #8$/);
  const body = readFileSync(join(f.root, 'body-101'), 'utf8');
  assert.match(body, /#7 change 7/);
  assert.match(body, /#8 change 8/);
  assert.match(body, /reconciliation-\d{4}\.md/);
  // each member keeps its own merge commit, in order; the views are rebuilt once; the log names the train
  assert.deepEqual(f.main('log', '--format=%s', '-4', f.saved().prs[101].createdHead).split('\n'), [
    'Name merge train #101 in the reconciliation log',
    'Regenerate the views (merge train)',
    'Merge PR #8 (merge train)',
    'Merge PR #7 (merge train)',
  ]);
  assert.equal(f.main('show', 'main:docs/BACKLOG.md'), 'built from: .keep, F-007.md, F-008.md');
  assert.match(r.out, /#13: merged/);
  const year = new Date().toISOString().slice(0, 4);
  assert.match(
    f.main('show', `main:docs/archive/reconciliation-${year}.md`),
    /## \d{4}-\d\d-\d\d — merge train #101\n\nMerge train #101: #7, #8, merged together from main/,
  );
  assert.match(r.out, /#7: merged \(train #101\)/);
  assert.match(r.out, /#8: merged \(train #101\)/);
  // one push: the train's head when its PR opened is what landed, log entry included (one CI run)
  assert.equal(f.main('rev-parse', 'main'), f.saved().prs[101].createdHead);
  // the checkout the lander runs in is not moved, and the train's worktree is gone
  assert.equal(git(f.dir, 'rev-parse', '--abbrev-ref', 'HEAD'), 'main');
  assert.equal(git(f.dir, 'worktree', 'list').split('\n').length, 1);
});

// B-177: two members that each close a record append to the archive (merge=union) and each rewrite its derived recap;
// merged together the recap is stale (Bricks train #384 failed check:backlog on it). The train rebuilds it with the
// project's own tools/archive-recap.mjs, as it rebuilds the views.
test('merge-when-green --train: a train whose members change the archive carries the regenerated archive recap (B-177)', async (t) => {
  const { archiveRecap } = await import(join(core, 'archive-recap.mjs'));
  const block = (id, date) =>
    `### ${id}\n\nNeutral fixture.\n\n| Signal | Priority | Status | Effort |\n|:---:|---|---|---|\n| 🔵 | ◻️ P2 | Closed | 🟢 Small |\n\n**Resolution:** Closed ${date}.\n\n---\n`;
  const early = '## Closed 2026-11-02\n\n' + block('F-001', '2026-11-02'),
    late =
      '\n## Closed 2026-11-20\n\nA later section, so the two appends meet in separate hunks.\n\n' +
      block('F-003', '2026-11-20');
  const archive = (between = '', end = '') => archiveRecap(`# Archive\n\n${early}${between}${late}${end}`);
  const file = 'docs/archive/backlog-2026.md';
  const f = setup(
    t,
    {
      7: { [file]: archive('\n' + block('F-002', '2026-11-03')) },
      8: { [file]: archive('', '\n## Closed 2026-11-21\n\n' + block('B-002', '2026-11-21')) },
    },
    {
      files: {
        '.gitattributes': 'docs/archive/*.md merge=union\n',
        'tools/archive-recap.mjs': readFileSync(join(core, 'archive-recap.mjs'), 'utf8'),
        [file]: archive(),
      },
    },
  );
  f.state({ 7: f.pr(7), 8: f.pr(8) });
  const r = f.run(['7', '8']);
  assert.equal(r.code, 0, r.out);
  const landed = f.main('show', `main:${file}`) + '\n';
  assert.equal(landed, archiveRecap(landed), 'the archive recap on main is stale');
  assert.match(landed, /archive-week-2026-11-02\) \| 2 \| 0 \|/);
  assert.match(landed, /archive-week-2026-11-16\) \| 1 \| 1 \|/);
  assert.ok(f.main('log', '--format=%s', 'main').includes('Regenerate the archive recap (merge train)'), r.out);
});

// F-140-T02: views unset read as solution.mjs reads them: committed below a 13 stamp, built from 13.
test('merge-when-green: views unset are rebuilt in a train below a 13 stamp, not from 13 (F-140-T02)', (t) => {
  for (const [version, rebuilt] of [
    ['12.10.0', true],
    ['13.0.0', false],
  ]) {
    const f = setup(
      t,
      {
        7: { 'docs/work/records/F-007.md': 'seven\n', 'docs/BACKLOG.md': 'built from: F-007.md\n' },
        8: { 'docs/work/records/F-008.md': 'eight\n', 'docs/BACKLOG.md': 'built from: F-008.md\n' },
      },
      { views: true },
    );
    write(f.dir, { '.harness.json': { version, workItems: { enabled: true } } });
    f.state({ 7: f.pr(7), 8: f.pr(8) });
    const r = f.run(['7', '8']);
    assert.equal(r.code, rebuilt ? 0 : 8, r.out);
    assert.equal(f.main('log', '--format=%s', 'main').includes('Regenerate the views (merge train)'), rebuilt, version);
  }
});

test('merge-when-green --train: a failing train is split in halves; the PR that broke it goes back, the rest land', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' }, 9: { 'c.txt': 'nine\n' } });
  f.state({ 7: f.pr(7), 8: f.pr(8), 9: f.pr(9) }, [8]);
  const r = f.run(['--train', '5', '7', '8', '9']);
  assert.equal(r.code, 3, r.out);
  // 7-8-9 fails, then 7-8 fails; #7 alone merges, #8 alone fails after its update from main, #9 alone merges
  assert.deepEqual(f.log(), [
    'create 101 train/7-8-9 Merge train: #7, #8, #9',
    'close 101 --delete-branch --repo octocat/hello-world',
    'create 102 train/7-8 Merge train: #7, #8',
    'close 102 --delete-branch --repo octocat/hello-world',
    'merge 7',
    'update 8',
    'update 9',
    'merge 9',
  ]);
  assert.match(r.out, /train #101 failed; splitting it: #7, #8 \| #9/);
  assert.match(r.out, /#8: broke the train; back to its owner/);
});

test('merge-when-green --train: a train of one is a plain merge; a member GitHub does not mark merged stops it', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  f.state({ 7: f.pr(7) });
  let r = f.run(['--train', '5', '7']);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(f.log(), ['merge 7']);
  f.state({ 7: f.pr(7), 8: f.pr(8) }, [], [8]);
  r = f.run(['--train', '5', '7', '8']);
  assert.equal(r.code, 7, r.out);
  assert.match(r.out, /#8: in main through train #101, but GitHub does not mark it merged/);
  // an invalid size, or a size with --one, is refused before anything happens
  r = f.run(['--train', '0', '7']);
  assert.equal(r.code, 64, r.out);
  r = f.run(['--one', '--train', '5', '7']);
  assert.equal(r.code, 64, r.out);
});

test('merge-when-green --train: a member closed, made a draft or given a new head while the train runs stops it unmerged (exit 6)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  const before = f.main('rev-parse', 'main');
  for (const [mid, said] of [
    [{ 7: { state: 'CLOSED' } }, /#7: closed during train #101; not merging it/],
    [{ 8: { headRefOid: 'f'.repeat(40) } }, /#8: a new head was pushed during train #101; not merging it/],
    [{ 8: { isDraft: true } }, /#8: made a draft during train #101; not merging it/],
  ]) {
    f.state({ 7: f.pr(7), 8: f.pr(8) }, [], [], { mid });
    const r = f.run(['--train', '5', '7', '8']);
    assert.equal(r.code, 6, r.out);
    assert.match(r.out, said);
    // the train is closed and its branch deleted; nothing reached main
    assert.deepEqual(f.log(), [
      'create 101 train/7-8 Merge train: #7, #8',
      'close 101 --delete-branch --repo octocat/hello-world',
    ]);
    assert.equal(f.main('rev-parse', 'main'), before);
    assert.equal(f.main('branch', '--list', 'train/*'), '');
  }
});

test('merge-when-green --train: a train branch left by an earlier run stops the next one before it pushes (exit 9)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' }, 9: { 'c.txt': 'nine\n' } });
  // a killed run left train/7-8 behind, on a commit the new train does not contain
  f.main('update-ref', 'refs/heads/train/7-8', f.heads[9]);
  f.state({ 7: f.pr(7), 8: f.pr(8) });
  const r = f.run(['--train', '5', '7', '8']);
  assert.equal(r.code, 9, r.out);
  assert.match(r.out, /train\/7-8 is left from an earlier run/);
  assert.doesNotMatch(r.out, /at .*merge-when-green\.mjs/); // a message, not a stack
  // nothing pushed, opened or deleted: the leftover may belong to a lander still running
  assert.deepEqual(f.log(), []);
  assert.equal(f.main('rev-parse', 'refs/heads/train/7-8'), f.heads[9]);
});

test('merge-when-green --train: a train branch pushed by another lander just before this push is kept (exit 9)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' }, 9: { 'c.txt': 'nine\n' } });
  // after the leftover check, before the push: the push is rejected, never retried, and the branch is not deleted
  f.state({ 7: f.pr(7), 8: f.pr(8) }, [], [], { plant: ['train/7-8', f.heads[9]] });
  const r = f.run(['--train', '5', '7', '8']);
  assert.equal(r.code, 9, r.out);
  assert.match(r.out, /train\/7-8 is left from an earlier run/);
  assert.deepEqual(f.log(), []);
  assert.equal(f.main('rev-parse', 'refs/heads/train/7-8'), f.heads[9]);
});

test('merge-when-green --train: a train whose predicted number was taken names the real one in a follow-up commit', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  f.state({ 7: f.pr(7), 8: f.pr(8) }, [], [], { race: true });
  const r = f.run(['--train', '5', '7', '8']);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(f.log(), ['create 102 train/7-8 Merge train: #7, #8', 'merge 102']);
  assert.equal(f.main('log', '-1', '--format=%s', 'main'), 'The merge train is #102, not #101');
  const year = new Date().toISOString().slice(0, 4);
  const entry = f.main('show', `main:docs/archive/reconciliation-${year}.md`);
  assert.match(entry, /merge train #102\n\nMerge train #102: #7, #8/);
  assert.doesNotMatch(entry, /#101/);
});

// F-155-T03: the landing is recorded in the history of each step that names a member; a train whose members name no step
// still names itself in the log. How the members are chosen is unchanged.
test('merge-when-green --train: records the landing in the history of the steps that name its members', (t) => {
  const step = (id, pr, more = {}) => ({
    version: 1,
    id,
    parent: id.slice(0, 5),
    prs: [{ pr, note: 'the change' }],
    ...more,
  });
  const old = { date: '2026-12-01', text: 'Read a failed check', pr: 7 };
  const f = setup(
    t,
    {
      7: { 'a.txt': 'seven\n', 'docs/work/tasks/F-001-T01.json': step('F-001-T01', 7, { history: [old] }) },
      8: {
        'b.txt': 'eight\n',
        'docs/work/tasks/F-001-T02.json': step('F-001-T02', 8),
        'docs/work/tasks/F-001-T03.json': step('F-001-T03', 8),
      },
      9: { 'c.txt': 'nine\n' },
    },
    {
      files: {
        '.harness.json': { version: '14.13.0' },
        'docs/work/tasks/F-002-T01.json': step('F-002-T01', 70),
      },
    },
  );
  f.state({ 7: f.pr(7), 8: f.pr(8), 9: f.pr(9) }, [], [], { race: true });
  const r = f.run(['--train', '5', '7', '8', '9']);
  assert.equal(r.code, 0, r.out);
  const landed = (id) => JSON.parse(f.main('show', `main:docs/work/tasks/${id}.json`));
  const commit = (n) => f.main('log', 'main', '--format=%H', '--grep', `^Merge PR #${n} `);
  const date = new Date().toISOString().slice(0, 10);
  // the number was taken meanwhile (race): the entries name the real train once
  const entry = (n) => ({ date, text: 'Landed in a merge train', pr: n, train: 102, commit: commit(n) });
  assert.deepEqual(landed('F-001-T01').history, [old, entry(7)]);
  assert.deepEqual(landed('F-001-T02').history, [entry(8)]);
  assert.deepEqual(landed('F-001-T03').history, [entry(8)]);
  assert.equal(landed('F-002-T01').history, undefined, 'a step that names no member is left alone');
  // review of #699: a member that no step names is named in the log, the others are not
  const log = f.main('show', `main:docs/archive/reconciliation-${date.slice(0, 4)}.md`);
  assert.match(log, /merge train #102\n\nMerge train #102: #9, merged together/);
  assert.doesNotMatch(log, /#7|#8|#101/);
  const body = readFileSync(join(f.root, 'body-102'), 'utf8');
  assert.match(body, /history of F-001-T01, F-001-T02, F-001-T03 names it/);
  assert.match(body, /reconciliation-\d{4}\.md names it for #9/);
});

// Review of #699: one lander lands trains in every repository, and a project on a Harness before 14.13.0 refuses a step
// with a history (Invalid task identity/status), so its train would fail and its good PRs go back.
for (const [version, accepts] of [
  ['14.13.0', true],
  ['15.0.0', true],
  ['14.12.9', false],
  ['14.9.1', false],
  ['9.20.0', false],
  [undefined, false],
])
  test(`merge-when-green --train: a project on Harness ${version} gets ${accepts ? 'the history' : 'the log, no history'}`, (t) => {
    const step = { version: 1, id: 'F-001-T01', parent: 'F-001', prs: [{ pr: 7, note: 'the change' }] };
    const f = setup(
      t,
      { 7: { 'a.txt': 'seven\n', 'docs/work/tasks/F-001-T01.json': step }, 8: { 'b.txt': 'eight\n' } },
      { files: { '.harness.json': { ...(version && { version }), workItems: { enabled: false } } } },
    );
    f.state({ 7: f.pr(7), 8: f.pr(8) });
    const r = f.run(['--train', '5', '7', '8']);
    assert.equal(r.code, 0, r.out);
    const landed = JSON.parse(f.main('show', 'main:docs/work/tasks/F-001-T01.json'));
    assert.equal(landed.history?.length, accepts ? 1 : undefined);
    const log = f.main('show', `main:docs/archive/reconciliation-${new Date().getFullYear()}.md`);
    assert.match(log, accepts ? /Merge train #\d+: #8, merged/ : /Merge train #\d+: #7, #8, merged/);
  });

// Review of #699: a history written as the last field collided with every open PR that adds a last field to the step.
test('merge-when-green --train: the history it writes does not collide with a PR that adds a last field or an acceptance line', (t) => {
  const path = 'docs/work/tasks/F-001-T01.json';
  const step = {
    version: 1,
    id: 'F-001-T01',
    acceptance: ['One.'],
    privacy: 'Neutral content only.',
    validation: ['CI'],
    prs: [{ pr: 7, note: 'the change' }],
    areas: ['tools'],
  };
  const text = (o) => `${JSON.stringify(o, null, 2)}\n`;
  const f = setup(
    t,
    {
      7: { 'a.txt': 'seven\n' },
      8: { [path]: text({ ...step, acceptance: ['One.', 'Two.'], notBefore: '2026-12-31' }) },
      9: { 'c.txt': 'nine\n' },
    },
    { files: { '.harness.json': { version: '14.13.0' }, [path]: text(step) } },
  );
  f.state({ 7: f.pr(7), 8: f.pr(8, { isDraft: true }), 9: f.pr(9) });
  const r = f.run(['--train', '5', '7', '8', '9']);
  assert.match(r.out, /#8: not ready \(draft\)/);
  const landed = JSON.parse(f.main('show', `main:${path}`));
  assert.equal(landed.history.length, 1);
  assert.deepEqual(Object.keys(landed).slice(4, 6), ['history', 'validation']);
  // the open PR still merges cleanly into the main that has the history
  const merged = f.main('merge-tree', '--write-tree', 'main', f.pr(8).headRefOid);
  assert.match(merged, /^[0-9a-f]{40}$/);
});

test('merge-when-green: without a flag it waits for running checks, then lands the ready PRs as one train (B-152)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' }, 9: { 'c.txt': 'nine\n' } });
  const pending = [{ name: 'check', status: 'IN_PROGRESS', conclusion: '' }];
  const failing = [{ name: 'check', status: 'COMPLETED', conclusion: 'FAILURE' }];
  f.state(
    { 7: f.pr(7), 8: f.pr(8, { statusCheckRollup: pending }), 9: f.pr(9, { statusCheckRollup: failing }) },
    [],
    [],
    {
      ripen: { 8: 3 },
    },
  );
  const r = f.run(['7', '8', '9']);
  // #9 failed: named and back to its owner (exit 3) once the rest landed; #8 is waited for, said once
  assert.equal(r.code, 3, r.out);
  assert.equal(r.out.match(/#8: checks running; waiting/g)?.length, 1, r.out);
  assert.match(r.out, /#9: not ready \(a check failed\)/);
  assert.deepEqual(f.log(), ['create 101 train/7-8 Merge train: #7, #8', 'merge 101']);
  assert.match(r.out, /#8: merged \(train #101\)/);
});

test('merge-when-green: in a checkout, the clean worktree of a PR it lands is removed with its branch (B-163)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' }, 9: { 'c.txt': 'nine\n' } });
  const tree = (n) => {
    const path = join(f.root, `tree ${n}`);
    git(f.dir, 'worktree', 'add', '-q', path, `pr-${n}`);
    return path;
  };
  const [seven, eight, nine] = [tree(7), tree(8), tree(9)];
  write(eight, { 'wip.txt': 'uncommitted\n' });
  const failing = [{ name: 'check', status: 'COMPLETED', conclusion: 'FAILURE' }];
  f.state({ 7: f.pr(7), 8: f.pr(8), 9: f.pr(9, { statusCheckRollup: failing }) });
  const r = f.run(['7', '8', '9']);
  assert.equal(r.code, 3, r.out);
  assert.deepEqual(f.log(), ['create 101 train/7-8 Merge train: #7, #8', 'merge 101']);
  // #7 landed clean: worktree and local branch gone; #8 landed with uncommitted work: kept and named; #9 not merged
  assert.equal(existsSync(seven), false, r.out);
  assert.equal(git(f.dir, 'branch', '--list', 'pr-7'), '');
  assert.match(r.out, /#7: removed its worktree /);
  assert.ok(existsSync(join(eight, 'wip.txt')), r.out);
  assert.match(r.out, /#8: its worktree .* has uncommitted changes: kept/);
  assert.ok(existsSync(nine), r.out);
  assert.doesNotMatch(r.out, /#9: (removed|its worktree)/);
});

test('merge-when-green --one: lands the listed PRs one at a time, as before trains (B-152)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  f.state({ 7: f.pr(7), 8: f.pr(8) });
  const r = f.run(['--one', '7', '8']);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(f.log(), ['merge 7', 'update 8', 'merge 8']);
});

test('merge-when-green: a PR conflicting with its base or closed is named, the rest land, and the exit says so (B-152)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' }, 9: { 'c.txt': 'nine\n' } });
  f.state({ 7: f.pr(7), 8: f.pr(8, { mergeable: 'CONFLICTING' }), 9: f.pr(9, { state: 'CLOSED' }) });
  const r = f.run(['7', '8', '9']);
  assert.equal(r.code, 2, r.out);
  assert.match(r.out, /#8: not ready \(conflicts with its base\)/);
  assert.match(r.out, /#9: not ready \(closed\)/);
  assert.deepEqual(f.log(), ['merge 7']);
});

// B-180: just after a push GitHub can still report the previous head's conflict; the PR is mergeable seconds later.
test('merge-when-green: a conflict reported once is read again before the PR goes back to its owner (B-180)', (t) => {
  for (const args of [['7'], ['--one', '7']]) {
    const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
    // the first view says CONFLICTING, the next MERGEABLE
    f.state({ 7: f.pr(7, { mergeable: 'CONFLICTING' }) }, [], [], { turn: { 7: [2, { mergeable: 'MERGEABLE' }] } });
    const r = f.run(args);
    assert.equal(r.code, 0, `${args}: ${r.out}`);
    assert.doesNotMatch(r.out, /conflicts with/, String(args));
    assert.deepEqual(f.log(), ['merge 7'], String(args));
  }
});

test('merge-when-green: a PR pending for ten rounds no longer holds the ready ones back (review of #455)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  f.state({ 7: f.pr(7), 8: f.pr(8, { statusCheckRollup: [] }) }, [], [], { ripen: { 8: 14 } });
  const r = f.run(['7', '8']);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#8: checks pending for 10 rounds; the ready PRs land without it/);
  // #7 lands alone; #8 lands once its checks pass, updated from main first
  assert.deepEqual(f.log(), ['merge 7', 'update 8', 'merge 8']);
});

// F-160-T01, review of #648: with landing.waitService, events wake rounds sooner than --every; the ten pending rounds
// stay about ten --every intervals, so a PR whose many checks keep sending events is not overdue within seconds
test('merge-when-green: rounds woken by landing.waitService do not make a running PR overdue early (F-160-T01)', async (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  f.state({ 7: f.pr(7), 8: f.pr(8, { statusCheckRollup: pending }) });
  const asked = join(f.root, 'asked');
  const service = spawn(
    process.execPath,
    [
      '-e',
      `const fs=require('fs');require('http').createServer((q,s)=>{q.resume().on('end',()=>{fs.appendFileSync(process.argv[1],'x');s.end('{}')})}).listen(0,'127.0.0.1',function(){console.log(this.address().port)})`,
      asked,
    ],
    { stdio: ['ignore', 'pipe', 'inherit'] },
  );
  t.after(() => service.kill());
  const port = await new Promise((resolve) => service.stdout.once('data', (d) => resolve(String(d).trim())));
  write(f.dir, { '.harness.json': { landing: { waitService: `http://127.0.0.1:${port}/pr-events` } } });
  const lander = f.start(['7', '8', '--every', '30']);
  await new Promise((r) => setTimeout(r, 12000));
  const out = lander.out();
  assert.ok(readFileSync(asked, 'utf8').length >= 2, out); // rounds came sooner than every 30 s
  assert.doesNotMatch(out, /pending for 10 rounds|land without/, out);
  assert.deepEqual(f.log(), []);
});

test('merge-when-green: a PR that keeps getting new heads holds the ready ones back ten rounds at most (B-184)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' }, 9: { 'c.txt': 'nine\n' } });
  f.state({ 7: f.pr(7, { statusCheckRollup: pending }), 8: f.pr(8), 9: f.pr(9) }, [], [], { churn: { 7: 30 } });
  const r = f.run(['7', '8', '9']);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#8: ready for 10 rounds; the train lands without the PRs still running/);
  // #8 and #9 land as one train while #7 still runs; #7 lands alone once its checks pass, updated from main first
  assert.deepEqual(f.log(), ['create 101 train/8-9 Merge train: #8, #9', 'merge 101', 'update 7', 'merge 7']);
  // the train formed within ten rounds of waiting, not when #7's checks passed (thirty views)
  const views = f.viewed();
  assert.ok(
    views
      .slice(
        0,
        views.findIndex((v) => v.startsWith('101 ')),
      )
      .filter((v) => v.startsWith('7 ')).length <= 12,
  );
});

test('merge-when-green: a PR that joins the run gets the full wait, not what the ready ones already waited (review of #559)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' }, 9: { 'c.txt': 'nine\n' } });
  // #7 waits for #8, which closes after 8 views; #9 (not listed) then joins with running checks that pass after 5 views
  f.state(
    { 7: f.pr(7), 8: f.pr(8, { statusCheckRollup: pending }), 9: f.pr(9, { statusCheckRollup: pending }) },
    [],
    [],
    { turn: { 8: [8, { state: 'CLOSED' }] }, ripen: { 9: 5 } },
  );
  const r = f.run(['7', '8']);
  assert.match(r.out, /#9: another PR of this repository runs its checks; waiting for it/);
  assert.doesNotMatch(r.out, /ready for 10 rounds/);
  assert.equal(f.log()[0], 'create 101 train/7-9 Merge train: #7, #9', r.out);
});

// B-154: a run outside a checkout of its repository (no checkout, or one whose origin is another GitHub repository)
// cannot build a train there: it says so once and lands the ready PRs one at a time, as before trains were the default.
test('merge-when-green: outside a checkout of its repository it lands the ready PRs one at a time (B-154)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  // another GitHub repository however origin spells it: https, a trailing slash, an ssh host alias, an Enterprise host
  const origins = [
    'https://github.com/someone/other.git',
    'https://github.com/someone/other/',
    'git@github.com-work:someone/other.git',
    'https://github.example.com/someone/other.git',
  ];
  const dirs = [f.root];
  for (const [k, url] of origins.entries()) {
    const d = join(f.root, `elsewhere-${k}`);
    mkdirSync(d);
    git(d, 'init', '-q', '-b', 'main');
    git(d, 'remote', 'add', 'origin', url);
    dirs.push(d);
  }
  for (const cwd of dirs) {
    f.state({ 7: f.pr(7), 8: f.pr(8) });
    writeFileSync(join(f.root, 'log'), '');
    const r = f.run(['7', '8'], cwd);
    assert.equal(r.code, 0, r.out);
    assert.equal(
      r.out.match(/not in a checkout of octocat\/hello-world: landing the ready PRs one at a time/g)?.length,
      1,
      r.out,
    );
    assert.deepEqual(f.log(), ['merge 7', 'update 8', 'merge 8']);
  }
});

test('merge-when-green: in a checkout, one PR that shares a leftover train branch still stops (exit 9; review of #458)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  f.main('update-ref', 'refs/heads/train/7-8', f.heads[8]);
  f.state({ 7: f.pr(7) });
  const r = f.run(['7']);
  assert.equal(r.code, 9, r.out);
  assert.match(r.out, /train\/7-8 is left from an earlier run/);
  assert.deepEqual(f.log(), []);
});

test('merge-when-green: a second lander on the same repository lands nothing and names the running one (exit 10; F-141-T01)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  f.state({ 7: f.pr(7) });
  const lock = f.lock;
  mkdirSync(dirname(lock), { recursive: true });
  // a running lander (a process whose command names merge-when-green stands in for it) holds the landing queue
  const standIn = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)', 'merge-when-green-stand-in']);
  t.after(() => standIn.kill('SIGKILL'));
  writeFileSync(lock, JSON.stringify({ pid: standIn.pid, prs: ['5', '6'] }));
  const r = f.run(['7']);
  assert.equal(r.code, 10, r.out);
  assert.match(r.out, new RegExp(`another lander \\(PID ${standIn.pid}\\) is landing #5, #6`));
  assert.ok(r.out.includes(lock), 'the refusal names the lock file');
  assert.deepEqual(f.log(), []);
  // a lock left by a lander that ended is taken over, and so is one whose PID now belongs to an unrelated process
  // (this test's own); the run removes its own lock when it ends
  for (const pid of [2 ** 22 + 7, process.pid]) {
    f.state({ 7: f.pr(7) });
    writeFileSync(lock, JSON.stringify({ pid, prs: ['5'] }));
    const again = f.run(['--one', '7']);
    assert.equal(again.code, 0, again.out);
    assert.deepEqual(f.log(), ['merge 7']);
    assert.throws(() => readFileSync(lock), /ENOENT/);
  }
});

test('merge-when-green --wait: waits for the repository lock, then lands; without it exit 10; two waiters never both take it (F-162-T01)', async (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  f.state({ 7: f.pr(7), 8: f.pr(8) });
  const older = join(dirname(f.lock), 'octocat-hello-world.lock');
  mkdirSync(dirname(f.lock), { recursive: true });
  // the exit-10 message names --wait, and without it nothing changes
  const standIn = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)', 'merge-when-green-stand-in']);
  t.after(() => standIn.kill('SIGKILL'));
  // a lander of an older release holds only the older name
  writeFileSync(older, JSON.stringify({ pid: standIn.pid, prs: ['5'] }));
  const refused = f.run(['--one', '7']);
  assert.equal(refused.code, 10, refused.out);
  assert.match(refused.out, /--wait/);
  assert.deepEqual(f.log(), []);
  // two waiting landers: neither lands while the lock is held, neither exits 10, both land once it is free
  const a = f.start(['--wait', '--one', '7', '--every', '1']);
  const b = f.start(['--wait', '--one', '8', '--every', '1']);
  await until(() => /waiting/.test(a.out()) && /waiting/.test(b.out()));
  assert.deepEqual(f.log(), []);
  standIn.kill('SIGKILL');
  const [ra, rb] = await Promise.all([a.ended, b.ended]);
  assert.equal(ra.code, 0, a.out());
  assert.equal(rb.code, 0, b.out());
  // one after the other, in either order: the second PR is then behind main, so its lander updates it before it merges
  const [first, second] = f.log()[0] === 'merge 7' ? ['7', '8'] : ['8', '7'];
  assert.deepEqual(f.log(), [`merge ${first}`, `update ${second}`, `merge ${second}`]);
  const seen = f.viewed().map((v) => v.split(' ')[0]);
  assert.ok(seen.lastIndexOf(first) < seen.indexOf(second), `the landers overlapped: ${seen}`);
  assert.equal(existsSync(f.lock) || existsSync(older), false, 'every lock is released');
});

test('merge-when-green --wait: a lock that goes away while it is read is waited for, not refused (F-162-T01)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  f.state({ 7: f.pr(7) });
  mkdirSync(dirname(f.lock), { recursive: true });
  writeFileSync(f.lock, JSON.stringify({ pid: process.pid, prs: ['5'] }));
  // the running lander ends between this one's failed link and its read of the lock: the file is gone by then
  const ends = `import fs from 'node:fs'; import { syncBuiltinESMExports } from 'node:module';
    const link = fs.linkSync; let ended = false;
    fs.linkSync = (from, to) => { try { link(from, to); } catch (e) { if (!ended) { ended = true; fs.rmSync(to); } throw e; } };
    syncBuiltinESMExports();`;
  const NODE_OPTIONS = `--import data:text/javascript,${encodeURIComponent(ends)}`;
  const r = f.run(['--wait', '--one', '7'], f.dir, 60_000, { NODE_OPTIONS });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /waiting for the landing queue/);
  assert.deepEqual(f.log(), ['merge 7']);
});

test('merge-when-green --wait: a lock another waiter links while it is read is waited for; one that stays unreadable is refused (F-162-T02)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  f.state({ 7: f.pr(7) });
  mkdirSync(dirname(f.lock), { recursive: true });
  const other = JSON.stringify({ pid: 2 ** 22 + 7, prs: ['5'] });
  writeFileSync(f.lock, other);
  // the lock goes away before the read, and another waiter's lock is there right after it
  const swaps = `import fs from 'node:fs'; import { syncBuiltinESMExports } from 'node:module';
    const { linkSync: link, readFileSync: read } = fs; let gone, done = false;
    fs.linkSync = (from, to) => { try { link(from, to); } catch (e) { if (!done) { done = true; gone = to; fs.rmSync(to); } throw e; } };
    fs.readFileSync = (file, ...a) => { try { return read(file, ...a); } catch (e) { if (file === gone) { gone = undefined; fs.writeFileSync(file, process.env.TEST_OTHER_LOCK); } throw e; } };
    syncBuiltinESMExports();`;
  const NODE_OPTIONS = `--import data:text/javascript,${encodeURIComponent(swaps)}`;
  const r = f.run(['--wait', '--one', '7'], f.dir, 60_000, { NODE_OPTIONS, TEST_OTHER_LOCK: other });
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(f.log(), ['merge 7']);
  f.state({ 7: f.pr(7) });
  writeFileSync(f.lock, '');
  const unreadable = f.run(['--wait', '--one', '7'], f.dir, 60_000);
  assert.equal(unreadable.code, 10, unreadable.out);
  assert.match(unreadable.out, /cannot be read/);
  assert.deepEqual(f.log(), []);
});

test('merge-when-green --wait: a lock unreadable in two rounds that are not in a row is waited for (F-162-T02)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  f.state({ 7: f.pr(7) });
  const older = join(dirname(f.lock), 'octocat-hello-world.lock');
  mkdirSync(dirname(f.lock), { recursive: true });
  const standIn = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)', 'merge-when-green-stand-in']);
  t.after(() => standIn.kill('SIGKILL'));
  // round 1: the newer name cannot be read; round 2: another lander holds the older one, so the newer is not looked at;
  // round 3: the newer one cannot be read again; round 4: both are free
  writeFileSync(f.lock, '');
  const held = JSON.stringify({ pid: standIn.pid, prs: ['5'] });
  const rounds = `import fs from 'node:fs'; const wait = globalThis.setTimeout; let round = 0;
    const between = [() => fs.writeFileSync(process.env.TEST_OLDER_LOCK, process.env.TEST_HELD_LOCK),
      () => fs.rmSync(process.env.TEST_OLDER_LOCK), () => fs.rmSync(process.env.TEST_NEWER_LOCK)];
    if (!process.env.MERGE_WHEN_GREEN_PARENT) globalThis.setTimeout = (...a) => { between[round++]?.(); return wait(...a); };`;
  const NODE_OPTIONS = `--import data:text/javascript,${encodeURIComponent(rounds)}`;
  const r = f.run(['--wait', '--one', '7'], f.dir, 60_000, {
    NODE_OPTIONS,
    TEST_OLDER_LOCK: older,
    TEST_NEWER_LOCK: f.lock,
    TEST_HELD_LOCK: held,
  });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /is landing #5/);
  assert.deepEqual(f.log(), ['merge 7']);
});

test('merge-when-green --wait: refused when the repository is unknown; without it nothing changes (F-162-T02)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  f.state({ 7: f.pr(7) });
  const r = f.run(['--wait', '--one', '7'], f.dir, 60_000, { GH_REPO: '' });
  assert.equal(r.code, 64, r.out);
  assert.match(r.out, /--wait needs to know the repository.*GH_REPO/);
  assert.deepEqual(f.log(), []);
  const plain = f.run(['--one', '7'], f.dir, 60_000, { GH_REPO: '' });
  assert.equal(plain.code, 0, plain.out);
  assert.deepEqual(f.log(), ['merge 7']);
});

test('merge-when-green --wait: repeats its line every ten rounds with the holder and the time waited (F-162-T02)', async (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  f.state({ 7: f.pr(7) });
  mkdirSync(dirname(f.lock), { recursive: true });
  const standIn = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)', 'merge-when-green-stand-in']);
  t.after(() => standIn.kill('SIGKILL'));
  writeFileSync(f.lock, JSON.stringify({ pid: standIn.pid, prs: ['5'] }));
  const lander = f.start(['--wait', '--one', '7', '--every', '0.1']);
  const line = new RegExp(`still waiting after \\d+ s.*PID ${standIn.pid}\\) is landing #5`, 'g');
  await until(() => lander.out().match(line)?.length >= 2);
  assert.equal(lander.out().match(/^waiting for the landing queue/gm).length, 1);
  assert.doesNotMatch(lander.out(), /run this one with --wait/, 'a waiter is not told to wait');
  standIn.kill('SIGKILL');
  assert.equal((await lander.ended).code, 0, lander.out());
});

test('merge-when-green: a git fetch that fails is retried, then the train lands (F-162-T01)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  f.state({ 7: f.pr(7), 8: f.pr(8) });
  const real = execFileSync('which', ['git'], { encoding: 'utf8' }).trim();
  // the first two fetches fail, as while another process holds the checkout's refs
  write(f.root, {
    'bin/git': `#!/bin/sh
if [ "$1" = fetch ] && [ "$(cat '${f.root}/fetches' 2>/dev/null | wc -l)" -lt 2 ]; then
  echo x >> '${f.root}/fetches'
  echo 'fatal: cannot lock ref' >&2
  exit 1
fi
exec '${real}' "$@"
`,
  });
  execFileSync('chmod', ['+x', join(f.root, 'bin/git')]);
  const r = f.run(['7', '8']);
  assert.equal(r.code, 0, r.out);
  assert.equal(readFileSync(join(f.root, 'fetches'), 'utf8'), 'x\nx\n');
  assert.deepEqual(f.log(), ['create 101 train/7-8 Merge train: #7, #8', 'merge 101']);
});

test('merge-when-green --expect: merges only the expected head or its own update of it (F-141-T01)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  const other = 'e'.repeat(40);
  // --one: a new head stops that PR with a new-head result, before any update or merge
  f.state({ 7: f.pr(7) });
  let r = f.run(['--one', '7', '--expect', `7=${other}`]);
  assert.equal(r.code, 6, r.out);
  assert.match(r.out, /#7: its head .* is not the one --expect named/);
  assert.deepEqual(f.log(), []);
  // the lander's own update-branch merge of the expected head (first parent that head, second the base) still lands
  f.state({ 7: f.pr(7), 8: f.pr(8) });
  r = f.run(['--one', '7', '8', '--expect', `8=${f.heads[8]}`]);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(f.log(), ['merge 7', 'update 8', 'merge 8']);
  // in a train: the PR with a new head stays out and goes back (exit 6); the rest land
  f.state({ 7: f.pr(7), 8: f.pr(8) });
  writeFileSync(join(f.root, 'log'), '');
  r = f.run(['7', '8', '--expect', `7=${other}`, '--expect', `8=${f.heads[8]}`]);
  assert.equal(r.code, 6, r.out);
  assert.match(r.out, /#7: not ready \(its head is not the one --expect named\)/);
  // main moved in the runs above, so the train of one (8) is updated first: its own update merge lands
  assert.deepEqual(f.log(), ['update 8', 'merge 8']);
  // a malformed --expect, or one naming a PR not in the list, is refused before anything runs
  for (const bad of ['7=abc', `9=${other}`, '7']) assert.equal(f.run(['7', '--expect', bad]).code, 64, bad);
});

test('merge-when-green: separate clones of one repository and a lander outside a checkout share one lock (exit 10; review of #468)', async (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  f.state({ 7: f.pr(7, { statusCheckRollup: pending }) });
  // another clone of the same repository (as an install folder beside a development checkout)
  const clone = join(f.root, 'clone');
  git(f.root, 'clone', '-q', f.remote, clone);
  const first = f.start(['7', '--every', '1']);
  await until(() => f.viewed().length > 0);
  // the second lander runs in the other clone, the third outside any checkout (GH_REPO): both are refused
  for (const cwd of [clone, f.root]) {
    const r = f.run(['7'], cwd, 10_000);
    assert.equal(r.code, 10, r.out);
    assert.match(r.out, new RegExp(`another lander \\(PID ${first.c.pid}\\) is landing #7`));
  }
  assert.ok(existsSync(f.lock), 'the lock sits in the machine-wide cache folder');
  assert.deepEqual(f.log(), []);
});

test('merge-when-green: SIGTERM to a lander ends the watch it started, then releases the lock (review of #468)', async (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  // a train of one: the lander starts its watch of #7 (--one), whose checks never end
  f.state({ 7: f.pr(7) }, [], [], { childPending: true });
  const lander = f.start(['7', '--every', '1']);
  const watching = () => f.viewed().find((l) => l.endsWith(' child'));
  await until(watching);
  const child = Number(watching().split(' ')[1]);
  t.after(() => {
    try {
      process.kill(child, 'SIGKILL');
    } catch {
      /* ended */
    }
  });
  assert.ok(existsSync(f.lock));
  lander.c.kill('SIGTERM');
  const end = await lander.ended;
  assert.throws(() => process.kill(child, 0), /ESRCH/, 'the watch ended with its lander');
  assert.equal(existsSync(f.lock), false, 'the lock is released');
  assert.equal(end.code, 143, lander.out());
});

test('merge-when-green: an empty lock is never deleted as stale, and a lander removes only its own lock (review of #468)', async (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  f.state({ 7: f.pr(7) });
  // a lock read while a lander was still writing it (an empty file) belongs to that lander
  mkdirSync(dirname(f.lock), { recursive: true });
  writeFileSync(f.lock, '');
  const r = f.run(['7']);
  assert.equal(r.code, 10, r.out);
  assert.ok(r.out.includes(f.lock), r.out);
  assert.equal(readFileSync(f.lock, 'utf8'), '');
  assert.deepEqual(f.log(), []);
  // a lander whose lock another took meanwhile leaves that lock alone when it ends
  rmSync(f.lock);
  f.state({ 7: f.pr(7, { statusCheckRollup: pending }) });
  const lander = f.start(['7', '--every', '1']);
  await until(() => f.viewed().length > 0);
  const other = JSON.stringify({ pid: 2 ** 22 + 7, prs: ['9'] });
  writeFileSync(f.lock, other);
  lander.c.kill('SIGTERM');
  await lander.ended;
  assert.equal(readFileSync(f.lock, 'utf8'), other);
});

test("merge-when-green --expect: a hand-made merge of the expected head is not the lander's own update (review of #468)", (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  // after the lander updates #8, its head is a merge [expected head, another commit], or one GitHub did not commit
  for (const forge of [{ second: 'd'.repeat(40) }, { login: 'someone' }]) {
    f.state({ 7: f.pr(7), 8: f.pr(8) }, [], [], { forge });
    const r = f.run(['--one', '7', '8', '--expect', `8=${f.heads[8]}`]);
    assert.equal(r.code, 6, r.out);
    assert.match(r.out, /#8: its head .* is not the one --expect named/);
    assert.deepEqual(f.log(), ['merge 7', 'update 8'], JSON.stringify(forge));
  }
});

test("merge-when-green: a single ready PR waits for the repository's other ready or running PRs and lands with them (F-141-T02)", (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' }, 9: { 'c.txt': 'nine\n' } });
  // alone in its repository, it is still a plain merge
  f.state({ 7: f.pr(7) });
  const alone = f.run(['7']);
  assert.equal(alone.code, 0, alone.out);
  assert.deepEqual(f.log(), ['merge 7']);
  const failing = [{ name: 'check', status: 'COMPLETED', conclusion: 'FAILURE' }];
  // #8 is ready, #9 runs its checks; a draft and a failing PR are not this lander's to take
  f.state(
    {
      7: f.pr(7),
      8: f.pr(8),
      9: f.pr(9, { statusCheckRollup: pending }),
      10: f.pr(9, { isDraft: true, headRefName: 'pr-10' }),
      11: f.pr(9, { statusCheckRollup: failing, headRefName: 'pr-11' }),
    },
    [],
    [],
    { ripen: { 9: 3 } },
  );
  const r = f.run(['7']);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#8: another ready PR of this repository; it joins the train/);
  assert.match(r.out, /#9: another PR of this repository runs its checks; waiting for it/);
  assert.doesNotMatch(r.out, /#1[01]:/);
  assert.deepEqual(f.log(), ['create 101 train/7-8-9 Merge train: #7, #8, #9', 'merge 101']);
});

test('merge-when-green: a fork PR never joins a train, nor one whose fork field is missing (B-199-T01)', (t) => {
  const f = setup(t, {
    7: { 'a.txt': 'seven\n' },
    8: { 'b.txt': 'eight\n' },
    9: { 'c.txt': 'nine\n' },
    10: { 'd.txt': 'ten\n' },
  });
  // #8 is a green fork PR, #10 a green PR with no isCrossRepository field, #9 a green PR of this repository; none is named
  f.state({
    7: f.pr(7),
    8: f.pr(8, { isCrossRepository: true }),
    9: f.pr(9),
    10: f.pr(10, { isCrossRepository: undefined }),
  });
  const r = f.run(['7']);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#9: another ready PR of this repository; it joins the train/);
  assert.doesNotMatch(r.out, /#8:|#10:/);
  assert.deepEqual(f.log(), ['create 101 train/7-9 Merge train: #7, #9', 'merge 101']);
});

test('merge-when-green --no-join: nothing joins, the named PR lands alone (B-199-T01)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 9: { 'c.txt': 'nine\n' } });
  f.state({ 7: f.pr(7), 9: f.pr(9) });
  const r = f.run(['--no-join', '7']);
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /joins the train/);
  assert.deepEqual(f.log(), ['merge 7']);
});

test('merge-when-green --expect: in a train, a new head with running checks stops at once (F-141-T03, review of #468 finding 6)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  f.state({ 7: f.pr(7, { statusCheckRollup: pending }), 8: f.pr(8) });
  const r = f.run(['7', '8', '--expect', `7=${'e'.repeat(40)}`], f.dir, 10_000);
  assert.equal(r.code, 6, r.out);
  assert.match(r.out, /#7: not ready \(its head is not the one --expect named\)/);
  assert.doesNotMatch(r.out, /#7: checks running/);
  assert.deepEqual(f.log(), ['merge 8']);
});

test('merge-when-green: only a watch its running lander started skips the lock (F-141-T03, review of #468 finding 7)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  f.state({ 7: f.pr(7) });
  mkdirSync(dirname(f.lock), { recursive: true });
  const standIn = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)', 'merge-when-green-stand-in']);
  t.after(() => standIn.kill('SIGKILL'));
  writeFileSync(f.lock, JSON.stringify({ pid: standIn.pid, prs: ['5'] }));
  // a variable left in a shell, or one naming the lock's lander though this run is not its child
  for (const parent of ['1', String(standIn.pid)]) {
    const r = f.run(['--one', '7'], f.dir, 10_000, { MERGE_WHEN_GREEN_PARENT: parent });
    assert.equal(r.code, 10, r.out);
    assert.deepEqual(f.log(), []);
  }
});

test('merge-when-green: a lock is held when ps cannot tell, and a lock folder that cannot be made is said plainly (F-141-T03)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  f.state({ 7: f.pr(7) });
  mkdirSync(dirname(f.lock), { recursive: true });
  // a live process (this test's own); ps fails, as on a host without it
  writeFileSync(f.lock, JSON.stringify({ pid: process.pid, prs: ['5'] }));
  write(f.root, { 'nops/ps': '#!/bin/sh\nexit 1\n' });
  execFileSync('chmod', ['+x', join(f.root, 'nops/ps')]);
  let r = f.run(['--one', '7'], f.dir, 10_000, {
    PATH: `${join(f.root, 'nops')}:${join(f.root, 'bin')}:${process.env.PATH}`,
  });
  assert.equal(r.code, 10, r.out);
  assert.deepEqual(f.log(), []);
  // the cache folder is a file: exit 10 with a sentence, not a stack trace
  write(f.root, { 'cachefile': 'not a folder\n' });
  r = f.run(['--one', '7'], f.dir, 10_000, { XDG_CACHE_HOME: join(f.root, 'cachefile') });
  assert.equal(r.code, 10, r.out);
  assert.match(r.out, /the landing queue's lock cannot be made/);
  assert.doesNotMatch(r.out, /\n\s+at /);
  assert.deepEqual(f.log(), []);
});

test('merge-when-green: a lander also takes the older lock name, so an older release never lands the same repository at once (review of #471)', async (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  const legacy = join(dirname(f.lock), 'octocat-hello-world.lock');
  mkdirSync(dirname(f.lock), { recursive: true });
  // an older-release lander holds <owner>-<repo>.lock: a new lander lands nothing and leaves that lock alone
  const standIn = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)', 'merge-when-green-stand-in']);
  t.after(() => standIn.kill('SIGKILL'));
  const held = JSON.stringify({ pid: standIn.pid, prs: ['5'] });
  writeFileSync(legacy, held);
  f.state({ 7: f.pr(7) });
  const r = f.run(['--one', '7'], f.dir, 10_000);
  assert.equal(r.code, 10, r.out);
  assert.match(r.out, new RegExp(`another lander \\(PID ${standIn.pid}\\) is landing #5`));
  assert.equal(readFileSync(legacy, 'utf8'), held);
  assert.equal(existsSync(f.lock), false, 'the refused lander removed its own lock');
  assert.deepEqual(f.log(), []);
  // a running lander holds both names, and removes both when it ends
  rmSync(legacy);
  f.state({ 7: f.pr(7, { statusCheckRollup: pending }) });
  const lander = f.start(['7', '--every', '1']);
  await until(() => f.viewed().length > 0);
  for (const file of [legacy, f.lock]) assert.equal(JSON.parse(readFileSync(file, 'utf8')).pid, lander.c.pid, file);
  lander.c.kill('SIGTERM');
  await lander.ended;
  assert.equal(existsSync(legacy), false);
  assert.equal(existsSync(f.lock), false);
});

test('merge-when-green: a PR of the repository with no checks never joins the train (review of #471)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  f.state({ 7: f.pr(7), 8: f.pr(8, { statusCheckRollup: [] }) });
  const r = f.run(['7'], f.dir, 10_000);
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /#8:/);
  assert.deepEqual(f.log(), ['merge 7']);
});

test("merge-when-green: a joined PR is dropped once overdue or once the lander's own PRs are settled, and the lander exits (review of #471)", (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  // #8 joins with checks that never end: after ten rounds it is left to its owner, #7 lands, the lander exits
  f.state({ 7: f.pr(7), 8: f.pr(8, { statusCheckRollup: pending }) });
  let r = f.run(['7'], f.dir, 20_000);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#8: joined this run; .*left to its owner/);
  assert.deepEqual(f.log(), ['merge 7']);
  // #7 is closed while the joined #8 still runs its checks: the lander stops at once, with #7's exit
  f.state({ 7: f.pr(7), 8: f.pr(8, { statusCheckRollup: pending }) }, [], [], {
    turn: { 7: [2, { state: 'CLOSED' }] },
  });
  r = f.run(['7'], f.dir, 20_000);
  assert.equal(r.code, 6, r.out);
  assert.match(r.out, /#8: joined this run; .*left to its owner/);
  assert.deepEqual(f.log(), []);
});

test("merge-when-green: a joined PR that fails, conflicts or gets a new head is named, never the lander's exit (review of #471)", (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  const failing = [{ name: 'check', status: 'COMPLETED', conclusion: 'FAILURE' }];
  for (const [change, why] of [
    [{ statusCheckRollup: failing }, 'a check failed'],
    [{ mergeable: 'CONFLICTING' }, 'conflicts with its base'],
    [
      {
        headRefOid: 'e'.repeat(40),
        statusCheckRollup: [{ name: 'check', status: 'COMPLETED', conclusion: 'SUCCESS' }],
      },
      'its head is not the one --expect named',
    ],
  ]) {
    f.state({ 7: f.pr(7), 8: f.pr(8, { statusCheckRollup: pending }) }, [], [], { turn: { 8: [1, change] } });
    const r = f.run(['7'], f.dir, 20_000);
    assert.equal(r.code, 0, `${why}: ${r.out}`);
    assert.match(r.out, new RegExp(`#8: not ready \\(${why}`));
    assert.deepEqual(f.log(), ['merge 7'], why);
  }
});

test('merge-when-green: a joined PR that breaks the train goes back to its owner without setting the exit (review of #471)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  f.state({ 7: f.pr(7), 8: f.pr(8) }, [8]);
  // B-170: a failed train, its split and a watch of the joined PR: 6 to 20 s alone, more on a loaded machine
  const r = f.run(['7'], f.dir, 60_000);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#8: broke the train; back to its owner/);
  assert.ok(f.log().includes('merge 7'), r.out);
});

test("merge-when-green: outside a checkout, a joined PR closed or given a new head in its own watch is named, never the lander's exit (F-141-T04)", (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  const elsewhere = join(f.root, 'elsewhere');
  mkdirSync(elsewhere);
  for (const [change, why] of [
    [{ headRefOid: 'e'.repeat(40) }, 'is not the one --expect named'],
    [{ state: 'CLOSED' }, 'closed without merging'],
  ]) {
    // #8 joins; the lander's own round views it once, then its watch sees the change and returns 6
    f.state({ 7: f.pr(7), 8: f.pr(8) }, [], [], { turn: { 8: [2, change] } });
    const r = f.run(['7'], elsewhere, 20_000);
    assert.equal(r.code, 0, `${why}: ${r.out}`);
    assert.match(r.out, new RegExp(why), r.out);
    assert.match(r.out, /#8: joined this run; its watch ended with exit 6, so it is left to its owner/, r.out);
    assert.deepEqual(f.log(), ['merge 7'], why);
  }
});

test('merge-when-green: in a checkout, a joined PR closed or given a new head during a train is named and the train is built again without it (F-141-T05)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  for (const [mid, why] of [
    [{ 8: { headRefOid: 'f'.repeat(40) } }, 'new head'],
    [{ 8: { state: 'CLOSED' } }, 'closed'],
  ]) {
    // #8 joins the run of #7; while their train runs it changes, so the train's watch ends with exit 6
    f.state({ 7: f.pr(7), 8: f.pr(8) }, [], [], { mid });
    const r = f.run(['7'], f.dir, 20_000);
    assert.equal(r.code, 0, `${why}: ${r.out}`);
    assert.match(r.out, /#8: joined this run; it changed during the train, so it is left to its owner/, r.out);
    assert.deepEqual(
      f.log(),
      ['create 101 train/7-8 Merge train: #7, #8', 'close 101 --delete-branch --repo octocat/hello-world', 'merge 7'],
      why,
    );
  }
});

test("merge-when-green: a joined PR whose own watch ends with exit 5 (its update refused) is named, never the lander's exit (F-141-T05)", (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  const elsewhere = join(f.root, 'elsewhere');
  mkdirSync(elsewhere);
  // outside a checkout each lands alone: #7 first, then #8 is behind main and GitHub refuses to update it
  f.state({ 7: f.pr(7), 8: f.pr(8) }, [], [], { refuse: [8] });
  const r = f.run(['7'], elsewhere, 20_000);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#8: behind main and GitHub refused to update it/, r.out);
  assert.match(r.out, /#8: joined this run; its watch ended with exit 5, so it is left to its owner/, r.out);
  assert.deepEqual(f.log(), ['merge 7']);
});

test('merge-when-green: a train rebuilt down to one joined PR whose own watch ends with exit 6 names it, never the exit (review of #479)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' }, 9: { 'c.txt': 'nine\n' } });
  // #8 and #9 join the run of #7; while their train runs #7 merges and #9 is closed, so the train is built again as
  // the joined #8 alone, whose own watch then sees a new head (exit 6)
  f.state({ 7: f.pr(7), 8: f.pr(8), 9: f.pr(9) }, [], [], {
    mid: { 7: { state: 'MERGED' }, 9: { state: 'CLOSED' } },
    turn: { 8: [4, { headRefOid: 'e'.repeat(40) }] },
  });
  const r = f.run(['7'], f.dir, 20_000);
  assert.match(r.out, /#9: joined this run; it changed during the train, so it is left to its owner/, r.out);
  assert.match(r.out, /#8: joined this run; its watch ended with exit 6, so it is left to its owner/, r.out);
  assert.equal(r.code, 0, r.out);
});

// F-159-T01: a records-only PR (every changed file under docs/, a Markdown file at the root, or LICENSE) passes CI in
// minutes where the project skips its tests for such paths; in a train with code PRs it waited for their full suite.
test('merge-when-green: records-only PRs land in their own train first, then the code PRs; never mixed (F-159-T01)', (t) => {
  const f = setup(t, {
    7: { 'docs/work/records/F-007.md': 'seven\n' },
    8: { 'a.txt': 'eight\n' },
    9: { 'NOTES.md': 'nine\n', LICENSE: 'neutral\n' },
    10: { 'b.txt': 'ten\n', 'docs/guide.md': 'ten\n' },
  });
  f.state({ 8: f.pr(8), 7: f.pr(7), 10: f.pr(10), 9: f.pr(9) });
  const r = f.run(['8', '7', '10', '9']);
  assert.equal(r.code, 0, r.out);
  // the records-only train goes first, though a code PR was listed first; each kind keeps the queue order
  assert.deepEqual(f.log(), [
    'create 101 train/7-9 Merge train: #7, #9',
    'merge 101',
    'create 102 train/8-10 Merge train: #8, #10',
    'merge 102',
  ]);
  assert.match(r.out, /#7: merged \(train #101\)/);
  assert.match(r.out, /#10: merged \(train #102\)/);
});

test('merge-when-green: a PR is records-only only when every changed path is; a rename counts both paths (F-159-T01)', (t) => {
  const f = setup(
    t,
    {
      7: { 'docs/work/tasks/F-007-T01.json': '{}\n' },
      // a Markdown file below the root is code, as is a file moved from code into docs/
      8: { 'web/notes.md': 'eight\n' },
      10: { 'LICENSE.txt': 'ten\n' },
    },
    { files: { 'src/moved.txt': 'moved\n' } },
  );
  git(f.dir, 'checkout', '-q', '-b', 'pr-9', 'main');
  git(f.dir, 'mv', 'src/moved.txt', 'docs/moved.txt');
  git(f.dir, 'commit', '-q', '-m', 'change 9');
  const nine = git(f.dir, 'rev-parse', 'HEAD');
  git(f.dir, 'push', '-q', 'origin', 'HEAD:refs/pull/9/head');
  git(f.dir, 'checkout', '-q', 'main');
  f.state({ 7: f.pr(7), 8: f.pr(8), 9: f.pr(9, { headRefOid: nine, headRefName: 'pr-9' }), 10: f.pr(10) });
  const r = f.run(['7', '8', '9', '10']);
  assert.equal(r.code, 0, r.out);
  // #7 alone is records-only: a train of one, a plain merge, before the code train
  assert.deepEqual(f.log(), ['merge 7', 'create 101 train/8-9-10 Merge train: #8, #9, #10', 'merge 101']);
});

test('merge-when-green --one: a records-only PR keeps its place in the list (F-159-T01)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'docs/work/records/F-008.md': 'eight\n' } });
  f.state({ 7: f.pr(7), 8: f.pr(8) });
  const r = f.run(['--one', '7', '8']);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(f.log(), ['merge 7', 'update 8', 'merge 8']);
});

// B-206: with scoped checks (the planner's groups level) a PR's green run can be a selection of the tests; the full
// suite is the train's. A single PR landed directly, so it reached main with no full run at all.
const groups = { verification: { enabled: true, workflow: 'ci.yml', fullJob: 'full-suite' } };
const checks = (full, run = 5) => [
  { name: 'check', status: 'COMPLETED', conclusion: 'SUCCESS' },
  ...(full
    ? [
        {
          name: 'full-suite',
          status: 'COMPLETED',
          conclusion: full,
          detailsUrl: `https://github.com/octocat/hello-world/actions/runs/${run}/job/1`,
        },
      ]
    : []),
];
const code = [{ filename: 'a.txt' }];

test('merge-when-green: a single PR whose run was only a selection lands through a train of its own (B-206)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  const lands = (full, more) => {
    f.state({ 7: f.pr(7, { statusCheckRollup: checks(full) }) }, [], [], {
      settings: groups,
      files: { 7: code },
      ...more,
    });
    f.main('update-ref', 'refs/heads/main', f.main('rev-list', '--max-parents=0', 'main'));
    f.main('for-each-ref', '--format=%(refname)', 'refs/heads/train/')
      .split('\n')
      .filter(Boolean)
      .forEach((ref) => f.main('update-ref', '-d', ref));
    const r = f.run(['7']);
    assert.equal(r.code, 0, r.out);
    return f.log().map((l) => l.split(' ').slice(0, 3).join(' '));
  };
  const train = ['create 101 train/7', 'merge 101'];
  // no full job in its run, or one that was skipped
  assert.deepEqual(lands(null), train);
  assert.deepEqual(lands('SKIPPED'), train);
  assert.equal(f.saved().prs[7].state, 'MERGED');
  // doubt is a full run: settings or files GitHub does not give, settings that cannot be read, no full job named
  assert.deepEqual(lands(null, { settings: 'error' }), train);
  assert.deepEqual(lands(null, { settings: '{' }), train);
  assert.deepEqual(lands('SUCCESS', { settings: { verification: { enabled: true } } }), train);
  assert.deepEqual(lands(null, { files: {} }), train);
  // a renamed file counts with its old path
  assert.deepEqual(lands(null, { files: { 7: [{ filename: 'docs/a.md', previous_filename: 'src/a.mjs' }] } }), train);
  assert.deepEqual(
    lands(null, { files: { 7: [...Array(100).fill({ filename: 'docs/a.md' }), { filename: 'src/a.mjs' }] } }),
    train,
  );
});

test('merge-when-green: a single PR lands directly after a full run, with records only, or with no selection (B-206)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  for (const [name, full, more] of [
    ['a full run', 'SUCCESS', { settings: groups }],
    ['records only', null, { settings: groups, files: { 7: [{ filename: 'docs/a.md' }] } }],
    ['the records level', null, { settings: { verification: { enabled: true, level: 'records' } } }],
    ['the planner off', null, { settings: { verification: { enabled: false } } }],
    ['no planner', null, { settings: { version: '14.9.1' } }],
    ['no .harness.json', null, {}],
  ]) {
    f.state({ 7: f.pr(7, { statusCheckRollup: checks(full) }) }, [], [], { files: { 7: code }, ...more });
    f.main('update-ref', 'refs/heads/main', f.main('rev-list', '--max-parents=0', 'main'));
    const r = f.run(['7']);
    assert.equal(r.code, 0, r.out);
    assert.deepEqual(f.log(), ['merge 7'], name);
  }
});

test('merge-when-green: a train of one that fails goes back to its owner once, its train closed (B-206)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  f.state({ 7: f.pr(7, { statusCheckRollup: checks(null) }) }, [7], [], { settings: groups, files: { 7: code } });
  const r = f.run(['7'], undefined, 60_000);
  assert.equal(r.code, 3, r.out);
  assert.match(r.out, /#7: broke the train; back to its owner/);
  assert.deepEqual(
    f.log().map((l) => l.split(' ').slice(0, 2).join(' ')),
    ['create 101', 'close 101'],
  );
  assert.equal(f.main('for-each-ref', 'refs/heads/train/'), '');
});

test('merge-when-green: a single PR behind its base is not updated first when its new run could be a selection (B-206)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  f.state({ 7: f.pr(7, { statusCheckRollup: checks('SUCCESS') }) }, [], [], { settings: groups, files: { 7: code } });
  f.main('update-ref', 'refs/heads/main', f.heads[8]);
  const r = f.run(['7']);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(
    f.log().map((l) => l.split(' ').slice(0, 2).join(' ')),
    ['create 101', 'merge 101'],
  );
});

test('merge-when-green: where no train can be built, a PR whose run was only a selection is not merged (exit 11; B-206)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  const state = () =>
    f.state({ 7: f.pr(7, { statusCheckRollup: checks(null) }) }, [], [], { settings: groups, files: { 7: code } });
  for (const [args, cwd] of [
    [['--one', '7'], undefined],
    [['7'], f.root],
  ]) {
    state();
    const r = f.run(args, cwd);
    assert.equal(r.code, 11, r.out);
    assert.match(r.out, /#7: .*full run/);
    assert.deepEqual(f.log(), []);
  }
});

// Review of #678: a job of the same name in another workflow says nothing about CI.
test("merge-when-green: the full job counts only in the planner's workflow (review of #678)", (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  for (const [name, statusCheckRollup, settings] of [
    ['another workflow', checks('SUCCESS', 6), groups],
    ['a run that cannot be read', checks('SUCCESS', 9), groups],
    ['no run named', [{ name: 'full-suite', status: 'COMPLETED', conclusion: 'SUCCESS' }], groups],
    ['no workflow set', checks('SUCCESS'), { verification: { enabled: true, fullJob: 'full-suite' } }],
    ['skipped in CI, passed elsewhere', [...checks('SKIPPED'), ...checks('SUCCESS', 6)], groups],
  ]) {
    f.state({ 7: f.pr(7, { statusCheckRollup }) }, [], [], { settings, files: { 7: code } });
    const r = f.run(['--one', '7']);
    assert.equal(r.code, 11, `${name}: ${r.out}`);
    assert.deepEqual(f.log(), [], name);
  }
  f.state({ 7: f.pr(7, { statusCheckRollup: [...checks('SUCCESS'), ...checks('SKIPPED', 6)] }) }, [], [], {
    settings: groups,
    files: { 7: code },
  });
  assert.equal(f.run(['--one', '7']).code, 0);
});

test('merge-when-green --one: the first PR that needs a full run stops it, and the others are named (review of #678)', (t) => {
  const f = setup(t, { 7: { 'a.txt': '7\n' }, 8: { 'b.txt': '8\n' }, 9: { 'c.txt': '9\n' } });
  f.state(
    { 7: f.pr(7, { statusCheckRollup: pending }), 8: f.pr(8, { statusCheckRollup: checks(null) }), 9: f.pr(9) },
    [],
    [],
    { settings: groups, files: { 8: code } },
  );
  const r = f.run(['--one', '7', '8', '9']);
  assert.equal(r.code, 11, r.out);
  assert.match(r.out, /#8: .*full run.*; not landed: #7, #9$/m);
});

// Review of #678: a train is a branch of this repository, so its CI runs with this repository's rights. B-199 kept a
// fork's PR from joining a train by itself; one listed by hand was still put on a train branch.
test("merge-when-green: a fork's PR listed by hand is never put on a train branch (review of #678)", (t) => {
  const f = setup(t, { 7: { 'a.txt': '7\n' }, 8: { 'b.txt': '8\n' }, 9: { 'c.txt': '9\n' } });
  const state = (fork, more) =>
    f.state({ 7: f.pr(7), 8: f.pr(8), 9: f.pr(9, { isCrossRepository: fork, ...more }) }, [], [], {
      settings: more ? groups : undefined,
      files: { 7: [{ filename: 'docs/a.md' }], 8: [{ filename: 'docs/b.md' }], 9: code },
    });
  // with others it stays out of their train and lands on its own checks, on its own branch
  state(true);
  let r = f.run(['7', '9', '8']);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(
    f.log().map((l) => l.split(' ').slice(0, 3).join(' ')),
    ['create 101 train/7-8', 'merge 101', 'update 9', 'merge 9'],
  );
  assert.match(r.out, /#9: from a fork.*never put on a train branch/);
  // one that needs a full run, or whose fork field is missing, is refused
  for (const fork of [true, undefined]) {
    state(fork, { statusCheckRollup: checks(null) });
    r = f.run(['--no-join', '9']);
    assert.equal(r.code, 11, r.out);
    assert.match(r.out, /#9: .*full run.*from a fork/);
    assert.deepEqual(f.log(), []);
  }
});

// B-208: the lander dropped every word it did not know, so a misspelt --no-join let other PRs join and land, and
// --dry-run landed for real.
test('merge-when-green: an unknown option, a wrong value or a stray word is refused before anything is read (B-208)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
  f.state({ 7: f.pr(7), 8: f.pr(8) });
  const refused = (args, said) => {
    const r = spawnSync(process.execPath, [join(f.dir, 'tools/merge-when-green.mjs'), ...args], {
      cwd: f.dir,
      env: {
        ...env,
        GH_REPO: 'octocat/hello-world',
        PATH: `${join(f.root, 'bin')}:${process.env.PATH}`,
        XDG_CACHE_HOME: join(f.root, 'cache'),
      },
      encoding: 'utf8',
      timeout: 60_000,
    });
    assert.equal(r.status, 64, `${args.join(' ')}: ${r.stdout}${r.stderr}`);
    assert.match(r.stderr, said, args.join(' '));
    assert.match(r.stderr, /^usage: /m);
    assert.deepEqual(f.viewed(), [], args.join(' '));
    assert.deepEqual(f.log(), [], args.join(' '));
    assert.equal(existsSync(join(f.root, 'cache')), false, 'no lock is taken');
  };
  refused(['7', '--nojoin'], /unknown option --nojoin; the nearest is --no-join/);
  refused(['7', '--no-joins'], /unknown option --no-joins; the nearest is --no-join/);
  refused(['7', '--evry', '60'], /unknown option --evry; the nearest is --every/);
  refused(['7', '--dry-run'], /unknown option --dry-run/);
  refused(['7', '-w'], /unknown option -w/);
  refused(['7', '--train=5'], /unknown option --train=5; the nearest is --train/);
  refused(['7', '--every'], /--every needs .*nothing follows it/);
  refused(['7', '--every', 'soon'], /--every needs .*not soon/);
  refused(['7', '--every', '-5'], /--every needs .*not -5/);
  refused(['--train', '7'], /./); // 7 is the size: no PR is named
  refused(['7', '--train', 'all'], /--train needs .*not all/);
  refused(['7', '--train', '--no-join'], /--train needs .*not --no-join/);
  refused(['7', '--expect', '7=abc'], /--expect needs .*not 7=abc/);
  refused(['7', '#8'], /#8 is not a PR number/);
  refused(['7', 'constructor'], /constructor is not a PR number/);
});

// B-209: the lander removed the worktree of a merged PR while a session or a server still ran in it. The test for
// "in use" is the sweep's own (tools/worktree-sweep.mjs, processUsing), so the two tools never disagree.
test('merge-when-green: the worktree of a merged PR stays while a process uses it, as the sweep says too (B-209)', async (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n', 'src/s.txt': 's\n' }, 8: { 'b.txt': 'eight\n' } });
  const tree = (n) => {
    const path = join(f.root, `tree \u00e9 ${n}`);
    git(f.dir, 'worktree', 'add', '-q', path, `pr-${n}`);
    return path;
  };
  const [seven, eight] = [tree(7), tree(8)];
  const busy = spawn(process.execPath, ['-e', 'console.log(1); setInterval(() => {}, 1000)'], {
    cwd: join(seven, 'src'),
  });
  t.after(() => busy.kill('SIGKILL'));
  await new Promise((r) => busy.stdout.once('data', r));
  f.state({ 7: f.pr(7), 8: f.pr(8) });
  const r = f.run(['7', '8']);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, new RegExp(`#7: its worktree .* is in use by process ${busy.pid}: kept`));
  assert.ok(existsSync(join(seven, 'src/s.txt')));
  assert.notEqual(git(f.dir, 'branch', '--list', 'pr-7'), '');
  assert.equal(existsSync(eight), false, r.out); // a free one still goes
  const swept = spawnSync(process.execPath, [join(f.dir, 'tools/worktree-sweep.mjs'), '--idle', '0'], {
    cwd: f.dir,
    env,
    encoding: 'utf8',
  });
  assert.match(swept.stdout, new RegExp(`tree .*7 .*process ${busy.pid} uses it: kept`));
});

test('merge-when-green: a worktree stays when it cannot be told whether a process uses it (B-209)', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  const seven = join(f.root, 'tree 7');
  git(f.dir, 'worktree', 'add', '-q', seven, 'pr-7');
  const sweep = join(f.dir, 'tools/worktree-sweep.mjs');
  for (const [name, module] of [
    ['no process list', 'export const processFiles = () => null;\nexport const processUsing = () => null;\n'],
    [
      'an error',
      "export const processFiles = () => { throw Error('no'); };\nexport const processUsing = () => undefined;\n",
    ],
    ['an older sweep', 'export const sweep = () => [];\n'],
    ['no sweep', null],
  ]) {
    if (module === null) rmSync(sweep);
    else writeFileSync(sweep, module);
    f.main('update-ref', 'refs/heads/main', f.main('rev-list', '--max-parents=0', 'main'));
    f.state({ 7: f.pr(7) });
    const r = f.run(['7']);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /#7: cannot tell whether a process uses its worktree .*: kept/, name);
    assert.ok(existsSync(seven), name);
  }
});

test("merge-when-green: a merged PR's worktree stays while only its own log names a commit (B-224)", (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  const seven = join(f.root, 'tree 7');
  git(f.dir, 'worktree', 'add', '-q', seven, 'pr-7');
  git(seven, 'switch', '-q', '--detach');
  git(seven, 'commit', '-q', '--allow-empty', '-m', 'aside');
  const aside = git(seven, 'rev-parse', 'HEAD');
  git(seven, 'switch', '-q', 'pr-7');
  f.state({ 7: f.pr(7) });
  const r = f.run(['7']);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, new RegExp(`#7: only the log of its worktree .* names the commit ${aside.slice(0, 9)}.*: kept`));
  assert.ok(existsSync(seven), r.out);
  assert.notEqual(git(f.dir, 'branch', '--list', 'pr-7'), '');
});

// B-170: the landers these tests start read a status page of their own, never githubstatus.com: a slow network
// answer (up to 10 s a round) pushed a train test past its timeout.
test('merge-when-green tests: the landers read a local status page, never the network (B-170)', () => {
  assert.match(env.MERGE_WHEN_GREEN_STATUS_URL ?? '', /^data:application\/json,/);
});
