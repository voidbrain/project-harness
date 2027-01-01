// The repository, the GitHub and the lander that the landing tests share (test-merge-train, test-merge-check).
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
// `queuedRuns`: how many workflow runs GitHub holds in its queue, or 'error' when it does not answer (F-173-T63).
// `gone`: a file that goes when a train opens.
// `slowClose`: closing a PR takes two seconds, and is logged when it begins.
// `runs` (run → { pr, status, jobs: [status], again }): the PRs' own CI runs; a cancelled one leaves a cancelled check on
// its PR, and one started again leaves the check `again` (green when unset).
// `mainChecks` (commit → { check: conclusion, null while it runs }): the checks GitHub has for a commit of main (F-174-T08).
// `churn` (PR → views) gives a PR a new head with running checks at each view, then green ones after that many (B-184).
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

export const core = fileURLToPath(new URL('../core/tools/', import.meta.url));
export const env = {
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
// where the caller's own git keeps its files (a job sets these): never where a fixture's repository writes
for (const name of ['DIR', 'WORK_TREE', 'INDEX_FILE', 'COMMON_DIR', 'OBJECT_DIRECTORY', 'ALTERNATE_OBJECT_DIRECTORIES'])
  delete env[`GIT_${name}`];

export const git = (cwd, ...args) =>
  execFileSync('git', args, {
    cwd,
    env,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 256 * 1024 * 1024,
  }).trim();
export const write = (dir, files) => {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`);
  }
};

/** A step as a branch writes it, naming its pull request. */
export const step = (n) => ({ version: 1, id: `F-001-T0${n}`, status: 'implemented', prs: [{ pr: n }] });
/** A new note that names its pull request: a record that joins a train unchecked. */
export const note = (n) => ({ [`docs/work/notes/F-001/2026-12-30-120${n}-built.md`]: `Built in #${n}.\n` });
const asText = (v) => (typeof v === 'string' ? v : `${JSON.stringify(v, null, 2)}\n`);
/** A file that changed from `before` to `after`, as GitHub lists it: the patch is git's own. */
export const edited = (filename, before, after) => {
  const at = mkdtempSync(join(tmpdir(), 'edited-'));
  try {
    write(at, { before: asText(before), after: asText(after) });
    const r = spawnSync('git', ['diff', '--no-index', '--no-color', 'before', 'after'], {
      cwd: at,
      env,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    });
    const patch = r.stdout.slice(r.stdout.indexOf('@@ ')).replace(/\n$/, '');
    const count = (c) => patch.split('\n').filter((l) => l[0] === c).length;
    const sha = git(at, 'hash-object', '--no-filters', 'after');
    return { filename, sha, status: 'modified', additions: count('+'), deletions: count('-'), patch };
  } finally {
    rmSync(at, { recursive: true, force: true });
  }
};
/** The changed files of each branch as GitHub lists them: every one is new. */
export const listed = (branches) =>
  Object.fromEntries(
    Object.entries(branches).map(([n, files]) => [
      n,
      Object.entries(files).map(([filename, content]) => {
        const lines = asText(content).replace(/\n$/, '').split('\n');
        const patch = `@@ -0,0 +1,${lines.length} @@\n${lines.map((l) => `+${l}`).join('\n')}`;
        return { filename, status: 'added', additions: lines.length, deletions: 0, patch };
      }),
    ]),
  );

/** The lander with the file it imports, into a project's tools/. */
export const copyLander = (dir) => {
  for (const file of ['merge-when-green.mjs', 'landing-service.mjs'])
    cpSync(join(core, file), join(dir, 'tools', file));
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
const slowCheck = (id) => ({ name: st.jobs?.[id]?.name ?? 'job-' + id, status: 'COMPLETED', conclusion: 'CANCELLED', detailsUrl: 'https://github.com/octocat/hello-world/actions/runs/301/job/' + id });
const trains = () => Object.values(st.prs).filter((p) => p.train).length;
if (a[0] === 'api' && a[1] === 'graphql' && a.some((x) => x.includes('pullRequests('))) {
  // the next number: one past the newest issue, PR or discussion
  if (st.plant) rgit('update-ref', 'refs/heads/' + st.plant[0], st.plant[1]);
  const none = { nodes: [] };
  console.log(JSON.stringify({ data: { repository: { issues: none, discussions: none, pullRequests: { nodes: [{ number: 100 + trains() }] } } } }));
} else if (a[0] === 'api' && a[1] === 'graphql' && a.some((x) => x.includes('dequeuePullRequest'))) {
  // \`queue\`: the base branch has a merge queue; a PR's id is its number as text
  const id = a.find((x) => x.startsWith('id=')).slice(3);
  log('dequeue ' + id);
  st.prs[id].inQueue = false;
  save();
  console.log(JSON.stringify({ data: { dequeuePullRequest: { mergeQueueEntry: null } } }));
} else if (a[0] === 'api' && a[1] === 'graphql') {
  const n = (a.find((x) => x.startsWith('n=')) ?? '').slice(2);
  console.log(JSON.stringify({ data: { repository: { pullRequest: { id: n, isMergeQueueEnabled: !!st.queue, isInMergeQueue: !!st.prs[n]?.inQueue } } } }));
} else if (a[0] === 'api' && a[1].includes('/contents/.harness.json?ref=main')) {
  if (st.settings === 'error') { process.stderr.write('HTTP 502: Bad Gateway'); process.exit(1); }
  if (!st.settings) { process.stderr.write('gh: Not Found (HTTP 404)'); process.exit(1); }
  const text = typeof st.settings === 'string' ? st.settings : JSON.stringify(st.settings);
  console.log(JSON.stringify({ encoding: 'base64', content: Buffer.from(text).toString('base64') }));
} else if (a[0] === 'api' && a[1].includes('/contents/docs/')) {
  const [, path, sha] = /contents\\/(.*)\\?ref=(\\w+)$/.exec(a[1]);
  console.log(JSON.stringify({ encoding: 'base64', content: execFileSync('git', ['--git-dir', remote, 'show', sha + ':' + path]).toString('base64') }));
} else if (a[0] === 'api' && /\\/actions\\/runs\\?status=queued/.test(a[1])) {
  // \`queuedRuns\`: the workflow runs that wait in GitHub's queue (F-173-T63)
  if (st.queuedRuns === 'error') process.exit(1);
  console.log(JSON.stringify({ total_count: st.queuedRuns ?? 0, workflow_runs: [] }));
} else if (a[0] === 'api' && /\\/actions\\/runs\\?head_sha=/.test(a[1])) {
  const sha = /head_sha=(\\w+)/.exec(a[1])[1];
  const own = Object.entries(st.runs ?? {}).filter(([, r]) => st.prs[r.pr].headRefOid === sha);
  console.log(JSON.stringify({ workflow_runs: own.map(([id, r]) => ({ id: Number(id), event: 'pull_request', status: r.status, pull_requests: [r.pr, ...(r.also ?? [])].map((number) => ({ number })) })) }));
} else if (a[0] === 'api' && /\\/actions\\/runs\\/\\d+\\/jobs/.test(a[1])) {
  const jobs = st.runs[/runs\\/(\\d+)/.exec(a[1])[1]].jobs.map((status, id) => ({ id, status }));
  console.log(JSON.stringify({ jobs, total_count: jobs.length }));
} else if (a[0] === 'api' && /\\/actions\\/runs\\/\\d+\\/(cancel|rerun)$/.test(a[1])) {
  const [, id, what] = /(\\d+)\\/(\\w+)$/.exec(a[1]), r = st.runs[id];
  log(what + ' ' + id);
  const conclusion = what === 'cancel' ? 'CANCELLED' : (r.again ?? 'SUCCESS');
  r.status = 'completed';
  st.prs[r.pr].statusCheckRollup = [{ name: 'check', status: 'COMPLETED', conclusion, detailsUrl: 'https://github.com/octocat/hello-world/actions/runs/' + id + '/job/1' }];
  save();
} else if (a[0] === 'run' && a[1] === 'rerun') {
  // F-173-T64: the train's job that timed out runs again: \`slow.again\` (job ids) is what it is then, or it passes
  log('rerun ' + a[2] + ' ' + a[3]);
  const p = Object.values(st.prs).find((x) => x.train && st.slow && x.train.some((m) => st.slow.members.includes(m)));
  p.statusCheckRollup = st.slow.again ? st.slow.again.map(slowCheck) : check(true);
  save();
} else if (a[0] === 'api' && /\\/check-runs\\/\\d+\\/annotations$/.test(a[1])) {
  const job = st.jobs[/check-runs\\/(\\d+)/.exec(a[1])[1]];
  console.log(JSON.stringify(job.annotations ?? []));
} else if (a[0] === 'api' && /\\/actions\\/jobs\\/\\d+\\/logs$/.test(a[1])) {
  console.log(st.jobs[/jobs\\/(\\d+)/.exec(a[1])[1]].log ?? '');
} else if (a[0] === 'api' && /\\/actions\\/jobs\\/\\d+$/.test(a[1])) {
  const id = /jobs\\/(\\d+)/.exec(a[1])[1];
  console.log(JSON.stringify({ id: Number(id), ...st.jobs[id].job }));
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
} else if (a[0] === 'api' && /\\/commits\\/\\w+\\/check-runs/.test(a[1])) {
  if (!st.mainChecks) { process.stderr.write('HTTP 502: Bad Gateway'); process.exit(1); }
  const own = Object.entries(st.mainChecks[/commits\\/(\\w+)/.exec(a[1])[1]] ?? {});
  console.log(JSON.stringify({ total_count: own.length, check_runs: own.map(([name, conclusion]) => ({ name, conclusion, status: conclusion ? 'completed' : 'in_progress' })) }));
} else if (a[0] === 'api') {
  const sha = a[1].split('...').pop();
  let behind = 0, base;
  try { base = rgit('merge-base', 'refs/heads/main', sha); } catch { /* an updated head in this fake is no commit */ }
  if (!sha.startsWith('u')) try { rgit('merge-base', '--is-ancestor', 'refs/heads/main', sha); } catch { behind = 1; }
  console.log(JSON.stringify({ behind_by: behind, base_commit: { sha: rgit('rev-parse', 'refs/heads/main') }, merge_base_commit: { sha: base } }));
} else if (a[1] === 'create') {
  const n = String(101 + trains() + (st.race ? 1 : 0));
  const members = opt('--head').split('/')[1].split('-').map(Number);
  log('create ' + n + ' ' + opt('--head') + ' ' + opt('--title'));
  fs.writeFileSync(d + '/body-' + n, opt('--body'));
  st.prs[n] = { train: members, state: 'OPEN', mergeable: 'MERGEABLE', isDraft: false, headRefName: opt('--head'),
    baseRefName: 'main', title: opt('--title'), statusCheckRollup: st.slow && members.some((m) => st.slow.members.includes(m)) ? st.slow.jobs.map(slowCheck) : check(!members.some((m) => st.broken.includes(m))),
    createdHead: rgit('rev-parse', 'refs/heads/' + opt('--head')) };
  if (st.gone) fs.rmSync(st.gone, { force: true });
  for (const [m, change] of Object.entries(st.mid ?? {})) Object.assign(st.prs[m], change);
  save();
  console.log('https://github.com/octocat/hello-world/pull/' + n);
} else if (a[1] === 'close') {
  if (st.slowClose) {
    fs.appendFileSync(d + '/closing', a[2] + '\\n');
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2000);
  }
  log('close ' + a[2] + ' ' + a.slice(3).join(' '));
  st.prs[a[2]].state = 'CLOSED';
  if (a.includes('--delete-branch')) rgit('update-ref', '-d', 'refs/heads/' + st.prs[a[2]].headRefName);
  save();
} else if (a[1] === 'merge') {
  const p = st.prs[a[2]];
  if (st.queue) {
    // with a merge queue a merge only queues the PR
    log('queue ' + a[2]);
    p.inQueue = true;
    save();
    process.exit(0);
  }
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
export const setup = (t, branches, { views = false, files = {} } = {}) => {
  const root = mkdtempSync(join(tmpdir(), 'merge train ')); // a space in the path, on purpose
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, 'project'),
    remote = join(root, 'remote.git');
  mkdirSync(dir);
  copyLander(dir);
  for (const f of ['worktree-sweep.mjs', 'job-folder.mjs']) cpSync(join(core, f), join(dir, 'tools', f)); // its in-use test (B-209)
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
    reviewDecision: '',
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
  const start = (args, cwd = dir, options = {}) => {
    const lander = [join(dir, 'tools/merge-when-green.mjs'), ...args];
    const c = spawn(process.execPath, lander, { cwd, env: runEnv, ...options });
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
export const until = async (ok) => {
  for (let n = 0; n < 200 && !ok(); n++) await new Promise((r) => setTimeout(r, 50));
  assert.ok(ok(), 'timed out');
};
export const pending = [{ name: 'check', status: 'IN_PROGRESS', conclusion: '' }];
