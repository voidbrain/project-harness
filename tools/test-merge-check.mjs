// F-173-T31 (NERV:F-191-T26): landing.mergeCheck, the service a lander asks just before it merges, and the train a stopped
// lander closes (core/tools/landing-service.mjs asks, merge-when-green.mjs closes). The fixture is that of the train tests. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setup, until, write } from './merge-train-fixture.mjs';

// F-173-T31 (NERV:F-191-T26): with .harness.json landing.mergeCheck set, the lander asks that local service of every PR just
// before it merges it. A no, or no answer, keeps the PR out (exit 6) and the others land. `no` maps a PR to its reason,
// `after` the PRs that are refused only from the second question on (their approval ended while the train ran). The setting
// is on the base branch, as GitHub has it; `here` puts it in the checkout instead.
const mergeCheck = async (
  t,
  f,
  { no = {}, after = {}, from = 2, status = 200, raw = null, silent = false, here = false } = {},
) => {
  const asked = join(f.root, 'asked');
  writeFileSync(asked, '');
  const service = spawn(
    process.execPath,
    [
      '-e',
      `const fs = require('fs'), [asked, set] = process.argv.slice(1), { no, after, from, status, raw, silent } = JSON.parse(set), seen = {};
require('http').createServer((q, s) => {
  let b = '';
  q.on('data', (d) => (b += d)).on('end', () => {
    fs.appendFileSync(asked, b + '\\n');
    if (silent) return;
    const prs = JSON.parse(b).prs.map(({ pr, head }) => {
      seen[pr] = (seen[pr] ?? 0) + 1;
      const why = no[pr] ?? (seen[pr] >= from ? after[pr] : undefined) ?? null;
      return { pr, head, ok: why === null, why };
    });
    s.statusCode = status;
    s.end(raw ?? JSON.stringify({ prs }));
  });
}).listen(0, '127.0.0.1', function () { console.log(this.address().port); });`,
      asked,
      JSON.stringify({ no, after, from, status, raw, silent }),
    ],
    { stdio: ['ignore', 'pipe', 'inherit'] },
  );
  t.after(() => service.kill());
  const port = await new Promise((resolve) => service.stdout.once('data', (d) => resolve(String(d).trim())));
  const settings = { landing: { mergeCheck: `http://127.0.0.1:${port}/may-merge` } };
  if (here) write(f.dir, { '.harness.json': settings });
  else onMain(f, settings);
  return () =>
    readFileSync(asked, 'utf8')
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((l) => JSON.parse(l));
};
/** The base branch's .harness.json, as GitHub has it. */
const onMain = (f, settings) => write(f.root, { 'state.json': { ...f.saved(), settings } });
const seven = { 7: { 'a.txt': 'seven\n' } };
const three = { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' }, 9: { 'c.txt': 'nine\n' } };

test('merge-when-green: with a merge queue, a PR whose approval ends while it waits there is taken out of the queue', async (t) => {
  const f = setup(t, seven);
  f.state({ 7: f.pr(7) }, [], [], { queue: true });
  // asked by the lander, by its watch, then while the PR waits in the queue: the third answer is a no
  const asked = await mergeCheck(t, f, { after: { 7: 'changes requested' }, from: 3 });
  const r = f.run(['7'], f.dir, 20000);
  assert.equal(r.code, 6, r.out);
  assert.match(r.out, /#7: queued/);
  assert.match(r.out, /#7: taken out of the merge queue: changes requested/);
  assert.deepEqual(f.log(), ['queue 7', 'dequeue 7']);
  assert.equal(f.saved().prs[7].inQueue, false);
  assert.deepEqual(asked().at(-1).prs, [{ pr: 7, head: f.heads[7] }]);
});

test('merge-when-green: with a merge queue, a PR that stays approved is asked again and stays queued until it merges', async (t) => {
  const f = setup(t, seven);
  f.state({ 7: f.pr(7) }, [], [], { queue: true, turn: { 7: [4, { state: 'MERGED' }] } });
  const asked = await mergeCheck(t, f);
  const r = f.run(['7'], f.dir, 20000);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(f.log(), ['queue 7']);
  assert.ok(asked().length >= 2, 'asked once when queuing and again while it waits');
});

test('merge-when-green: landing.mergeCheck is asked of each PR with its head; a no keeps that PR out and the others land', async (t) => {
  const f = setup(t, three);
  f.state({ 7: f.pr(7), 8: f.pr(8), 9: f.pr(9) });
  const asked = await mergeCheck(t, f, { no: { 8: 'its review is running' } });
  const r = f.run(['7', '8', '9']);
  assert.equal(r.code, 6, r.out);
  assert.match(r.out, /#8: not merged: its review is running/);
  assert.deepEqual(f.log(), ['create 101 train/7-9 Merge train: #7, #9', 'merge 101']);
  assert.equal(f.saved().prs[8].state, 'OPEN');
  // never the train's own number: its members, each on the head merged into it
  assert.deepEqual(asked().at(-1), {
    repo: 'octocat/hello-world',
    prs: [
      { pr: 7, head: f.heads[7] },
      { pr: 9, head: f.heads[9] },
    ],
  });
});

test('merge-when-green: an approval that ends while the train runs keeps that PR out; the others land in a new train', async (t) => {
  const f = setup(t, three);
  f.state({ 7: f.pr(7), 8: f.pr(8), 9: f.pr(9) });
  await mergeCheck(t, f, { after: { 8: 'changes requested' } });
  const r = f.run(['7', '8', '9']);
  assert.equal(r.code, 6, r.out);
  assert.match(r.out, /#8: not merged: changes requested/);
  assert.deepEqual(f.log(), [
    'create 101 train/7-8-9 Merge train: #7, #8, #9',
    'close 101 --delete-branch --repo octocat/hello-world',
    'create 102 train/7-9 Merge train: #7, #9',
    'merge 102',
  ]);
});

test('merge-when-green: records whose approval is missing wait for their own checks; approved ones do not (F-173-T45)', async (t) => {
  const f = setup(t, { 7: { 'docs/a.md': 'a\n' }, 8: { 'docs/b.md': 'b\n' }, 9: { 'docs/c.md': 'c\n' } });
  const waiting = { statusCheckRollup: [{ name: 'check', status: 'IN_PROGRESS', conclusion: '' }] };
  const files = { 7: [{ filename: 'docs/a.md' }], 8: [{ filename: 'docs/b.md' }], 9: [{ filename: 'docs/c.md' }] };
  f.state({ 7: f.pr(7, waiting), 8: f.pr(8, waiting), 9: f.pr(9, waiting) }, [], [], { files });
  await mergeCheck(t, f, { no: { 8: 'no review yet' } });
  f.run(['7', '8', '9'], f.dir, 15000); // stopped: it goes on waiting for #8
  assert.deepEqual(f.log(), ['create 101 train/7-9 Merge train: #7, #9', 'merge 101']);
  assert.equal(f.saved().prs[8].state, 'OPEN');
});

test('merge-when-green: landing.mergeCheck holds for --one and a PR that lands alone too', async (t) => {
  for (const args of [['--one', '7'], ['7']]) {
    const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
    f.state({ 7: f.pr(7) });
    await mergeCheck(t, f, { no: { 7: 'its newest commit has no review yet' } });
    const r = f.run(args);
    assert.equal(r.code, 6, r.out);
    assert.match(r.out, /#7: not merged: its newest commit has no review yet/);
    assert.deepEqual(f.log(), []);
  }
});

test('merge-when-green: a merge check that is silent, fails or answers something else merges nothing', async (t) => {
  const answers = [
    { status: 503 },
    { raw: 'not json' },
    { raw: '{"prs":[]}' },
    { raw: '{"prs":[{"pr":7,"ok":"yes"}]}' },
    { raw: '{"prs":[{"pr":8,"ok":true}]}' },
    // for another commit, for none, for the number as text
    { raw: `{"prs":[{"pr":7,"ok":true,"head":"${'0'.repeat(40)}"}]}` },
    { raw: '{"prs":[{"pr":7,"ok":true}]}' },
    { raw: '{"prs":[{"pr":"7","ok":true,"head":"HEAD"}]}' },
  ];
  for (const answer of [...answers, null]) {
    const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
    f.state({ 7: f.pr(7) });
    if (answer) await mergeCheck(t, f, { ...answer, raw: answer.raw?.replace('HEAD', f.heads[7]) });
    // nobody listens there
    else write(f.dir, { '.harness.json': { landing: { mergeCheck: 'http://127.0.0.1:9/may-merge' } } });
    const r = f.run(['7']);
    assert.equal(r.code, 6, `${JSON.stringify(answer)}\n${r.out}`);
    assert.match(r.out, /#7: not merged: landing\.mergeCheck .* did not say that it may/);
    assert.deepEqual(f.log(), []);
  }
});

test('merge-when-green: landing.mergeCheck must be a local http URL, and unset nothing is asked', (t) => {
  const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
  f.state({ 7: f.pr(7) });
  for (const bad of ['https://example.com/may', 'http://192.0.2.7/may', 7, '']) {
    write(f.dir, { '.harness.json': { landing: { mergeCheck: bad } } });
    const r = f.run(['7']);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /landing\.mergeCheck must be a local http URL/);
  }
  assert.deepEqual(f.log(), []);
  write(f.dir, { '.harness.json': {} });
  assert.equal(f.run(['7']).code, 0);
});

test('merge-when-green: stopped while its train runs, it closes that train and no other (NERV:F-191-T26)', async (t) => {
  const f = setup(t, three);
  f.state({ 7: f.pr(7), 8: f.pr(8) }, [], [], { childPending: true });
  f.main('update-ref', 'refs/heads/train/9-10', f.heads[9]); // another lander's
  const lander = f.start(['7', '8', '--every', '1']);
  await until(() => f.viewed().some((v) => v.startsWith('101 ')));
  lander.c.kill('SIGTERM');
  const { code } = await lander.ended;
  assert.equal(code, 143, lander.out());
  assert.match(lander.out(), /train #101: closed unmerged, its branch deleted: the lander was stopped/);
  assert.deepEqual(f.log().slice(1), ['close 101 --delete-branch --repo octocat/hello-world']);
  assert.deepEqual(f.main('for-each-ref', '--format=%(refname)', 'refs/heads/train').split('\n'), [
    'refs/heads/train/9-10',
  ]);
  // so the next run of the same PRs is not stopped by what the first one left
  const again = f.saved();
  again.childPending = false;
  write(f.root, { 'state.json': again });
  const r = f.run(['7', '8']);
  assert.equal(r.code, 0, r.out);
});

test('merge-when-green: an answer that says yes and no of one PR is a no, in either order', async (t) => {
  const yes = '{"pr":7,"ok":true,"head":"HEAD"}',
    no = '{"pr":7,"ok":false,"head":"HEAD","why":"changes requested"}';
  for (const both of [
    [yes, no],
    [no, yes],
    [yes, no.replace(':7', ':"7"')],
  ]) {
    const f = setup(t, seven);
    f.state({ 7: f.pr(7) });
    await mergeCheck(t, f, { raw: `{"prs":[${both.join(',')}]}`.replaceAll('HEAD', f.heads[7]) });
    const r = f.run(['7']);
    assert.equal(r.code, 6, r.out);
    assert.match(r.out, /#7: not merged: changes requested/);
    assert.deepEqual(f.log(), []);
  }
});

test('merge-when-green: landing.mergeCheck holds wherever the lander starts, and to the end of its run', async (t) => {
  const no = { 7: 'its review is running' };
  for (const start of ['project', 'project/docs', 'elsewhere']) {
    const f = setup(t, seven);
    f.state({ 7: f.pr(7) });
    await mergeCheck(t, f, { no });
    write(f.root, { 'elsewhere/x': '', 'project/docs/x': '' });
    // the checkout's own file is older than the setting
    write(f.dir, { '.harness.json': { version: '1.0.0' } });
    const r = f.run(['7'], join(f.root, start));
    assert.equal(r.code, 6, `${start}\n${r.out}`);
    assert.deepEqual(f.log(), []);
  }
  // set in the checkout only: asked too, also once the file is gone while the train runs
  const f = setup(t, three);
  f.state({ 7: f.pr(7), 8: f.pr(8) }, [], [], { gone: join(f.dir, '.harness.json') });
  await mergeCheck(t, f, { after: { 7: 'changes requested', 8: 'changes requested' }, here: true });
  const r = f.run(['7', '8']);
  assert.equal(r.code, 6, r.out);
  assert.ok(!f.log().some((l) => l.startsWith('merge')), r.out);
});

test('merge-when-green: settings that cannot be read, or a landing section it does not know, stop the lander', (t) => {
  const url = 'http://127.0.0.1:9/may-merge';
  const bad = [
    `{ "landing": { "mergeCheck": "${url}" }, }`,
    '[]',
    { landing: url },
    { landing: [url] },
    { landing: null },
    { landing: { mergecheck: url } },
    { landing: { mergeCheck: null } },
  ];
  for (const settings of bad)
    for (const put of [onMain, (f, s) => write(f.dir, { '.harness.json': s })])
      for (const args of [['7'], ['--one', '7']]) {
        const f = setup(t, seven);
        f.state({ 7: f.pr(7) });
        put(f, settings);
        const r = f.run(args);
        assert.equal(r.code, 1, `${JSON.stringify(settings)}\n${r.out}`);
        assert.match(r.out, /\.harness\.json/);
        // no lander can merge the pull request that repairs them, so it says who can
        (put === onMain ? assert.match : assert.doesNotMatch)(r.out, /the owner merges the repair by hand on GitHub/);
        assert.deepEqual(f.log(), []);
      }
  // GitHub does not say what the base branch sets
  const f = setup(t, seven);
  f.state({ 7: f.pr(7) });
  onMain(f, 'error');
  assert.equal(f.run(['7']).code, 1);
  assert.deepEqual(f.log(), []);
});

test('merge-when-green: a run that asks nobody says so once', (t) => {
  const f = setup(t, three);
  f.state({ 7: f.pr(7), 8: f.pr(8), 9: f.pr(9) }, [8]); // the train splits, so it has several watches
  const r = f.run(['7', '8', '9']);
  assert.equal(r.code, 3, r.out);
  assert.equal(r.out.match(/landing\.mergeCheck is not set/g)?.length, 1, r.out);
});

test('merge-when-green: the merge check is asked of the PR that merges, whatever the environment says', async (t) => {
  for (const args of [
    ['--one', '7'],
    ['--no-join', '7'],
  ]) {
    const f = setup(t, three);
    f.state({ 7: f.pr(7), 9: f.pr(9) });
    const asked = await mergeCheck(t, f, {
      after: { 7: 'its review is running' },
      no: args[0] === '--one' ? { 7: 'no' } : {},
    });
    const r = f.run(args, f.dir, undefined, { MERGE_WHEN_GREEN_TRAIN: JSON.stringify({ 9: f.heads[9] }) });
    assert.equal(r.code, 6, r.out);
    assert.deepEqual([...new Set(asked().flatMap((q) => q.prs.map((p) => p.pr)))], [7]);
    assert.deepEqual(f.log(), []);
  }
});

test('merge-when-green: --one names the PRs it did not land after a no', async (t) => {
  const f = setup(t, three);
  f.state({ 7: f.pr(7), 8: f.pr(8), 9: f.pr(9) });
  await mergeCheck(t, f, { no: { 7: 'no review' } });
  const r = f.run(['--one', '7', '8', '9']);
  assert.equal(r.code, 6, r.out);
  assert.match(r.out, /#7: not merged: no review; not landed: #8, #9/);
});

test('merge-when-green: stopped again while it closes its train, it closes it all the same, and soon', async (t) => {
  const f = setup(t, three);
  f.state({ 7: f.pr(7), 8: f.pr(8) }, [], [], { childPending: true, slowClose: true });
  // Ctrl-C reaches every process of the terminal, the gh that is closing the train too
  const lander = f.start(['7', '8', '--every', '60'], f.dir, { detached: true });
  await until(() => f.viewed().some((v) => v.startsWith('101 ')));
  process.kill(-lander.c.pid, 'SIGINT');
  await until(() => existsSync(join(f.root, 'closing')));
  process.kill(-lander.c.pid, 'SIGINT');
  const late = setTimeout(() => lander.c.kill('SIGKILL'), 20_000);
  const { code } = await lander.ended;
  clearTimeout(late);
  assert.equal(code, 130, lander.out());
  assert.equal(f.saved().prs[101].state, 'CLOSED');
  assert.equal(f.main('for-each-ref', 'refs/heads/train'), '');
  assert.match(lander.out(), /closing train #101 first/);
});

test('merge-when-green: a merge check that keeps silent is waited for once, not three times', async (t) => {
  const f = setup(t, seven);
  f.state({ 7: f.pr(7) });
  const asked = await mergeCheck(t, f, { silent: true });
  // the three minutes a question may take are half a second here
  const short =
    'const of = AbortSignal.timeout; AbortSignal.timeout = (ms) => of.call(AbortSignal, ms > 60000 ? 500 : ms);';
  const r = f.run(['7'], f.dir, 60_000, {
    NODE_OPTIONS: `--import=data:text/javascript,${encodeURIComponent(short)}`,
  });
  assert.equal(r.code, 6, r.out);
  assert.equal(asked().length, 1);
  assert.deepEqual(f.log(), []);
});
