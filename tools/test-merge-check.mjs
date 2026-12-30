// F-173-T31 (NERV:F-191-T26): landing.mergeCheck, the service a lander asks just before it merges, and the train a stopped
// lander closes (core/tools/landing-service.mjs asks, merge-when-green.mjs closes). The fixture is that of the train tests. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setup, until, write } from './merge-train-fixture.mjs';

// F-173-T31 (NERV:F-191-T26): with .harness.json landing.mergeCheck set, the lander asks that local service of every PR just
// before it merges it. A no, or no answer, keeps the PR out (exit 6) and the others land. `no` maps a PR to its reason,
// `after` the PRs that are refused only from the second question on (their approval ended while the train ran).
const mergeCheck = async (t, f, { no = {}, after = {}, status = 200, raw = null } = {}) => {
  const asked = join(f.root, 'asked');
  writeFileSync(asked, '');
  const service = spawn(
    process.execPath,
    [
      '-e',
      `const fs = require('fs'), [asked, set] = process.argv.slice(1), { no, after, status, raw } = JSON.parse(set), seen = {};
require('http').createServer((q, s) => {
  let b = '';
  q.on('data', (d) => (b += d)).on('end', () => {
    fs.appendFileSync(asked, b + '\\n');
    const prs = JSON.parse(b).prs.map(({ pr }) => {
      seen[pr] = (seen[pr] ?? 0) + 1;
      const why = no[pr] ?? (seen[pr] > 1 ? after[pr] : undefined) ?? null;
      return { pr, ok: why === null, why };
    });
    s.statusCode = status;
    s.end(raw ?? JSON.stringify({ prs }));
  });
}).listen(0, '127.0.0.1', function () { console.log(this.address().port); });`,
      asked,
      JSON.stringify({ no, after, status, raw }),
    ],
    { stdio: ['ignore', 'pipe', 'inherit'] },
  );
  t.after(() => service.kill());
  const port = await new Promise((resolve) => service.stdout.once('data', (d) => resolve(String(d).trim())));
  write(f.dir, { '.harness.json': { landing: { mergeCheck: `http://127.0.0.1:${port}/may-merge` } } });
  return () =>
    readFileSync(asked, 'utf8')
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((l) => JSON.parse(l));
};
const three = { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' }, 9: { 'c.txt': 'nine\n' } };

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
  ];
  for (const answer of [...answers, null]) {
    const f = setup(t, { 7: { 'a.txt': 'seven\n' } });
    f.state({ 7: f.pr(7) });
    if (answer) await mergeCheck(t, f, answer);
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
