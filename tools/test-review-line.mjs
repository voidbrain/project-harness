// F-173-T86: a pull request names a review only when it was made, and a branch is a train only when the lander built it.
// The project and every line are invented. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pullProblems } from '../core/tools/check-pr-record.mjs';

const ask = (body, { path = 'core/tools/shed.mjs', ref = 'fix/shed', ...more } = {}) =>
  pullProblems({
    pull: { base: { ref: 'main' }, head: { ref }, body: `No repair: the shed gets a door.\n${body}` },
    stamp: { template: { path: '.' } },
    changed: [{ path, lines: 40 }],
    said: '',
    reconciles: false,
    finishesB: false,
    known: '',
    ...more,
  }).join('\n');

test('a review line that says that nobody has read it yet is refused', () => {
  for (const line of [
    'Review: awaiting the gardener',
    'Review: awaits a second pair of eyes',
    'Review: no one has had the time',
    'Review: no one so far',
    'Review: requested from the gardener',
    'Review: a reader is needed',
    'Review: will follow tomorrow',
    'Review: comes after the merge',
    'Review: in progress with the gardener',
    'Review: still to be read by somebody',
    'Review: has not been read',
    '**Review:** outstanding, the gardener is away',
    'Review: TBD by the gardener',
    'Review: planned for Monday',
  ])
    assert.match(ask(line), /name the review/, line);
});

test('a review line with nothing behind it does not take the next line for its answer', () => {
  for (const body of [
    'Review:\n\nThe shed has a new door.',
    'Review:\nThe shed has a new door.',
    '**Review:**\n\n- The shed has a new door.',
    'No review:\n\nThe shed has a new door.',
  ])
    assert.match(ask(body), /name the review/, body);
  const rule = { path: 'core/AGENTS.md' };
  const run = (said) => ask(`Kind of change: rule change\nBehaviour run:${said}`, rule);
  assert.match(run('\n\nThe shed has a new door.'), /Behaviour run:/);
  assert.doesNotMatch(run(' before the release'), /Behaviour run:/);
});

test('a review that was made is named in its own words', () => {
  for (const line of [
    'Review: read at 1a2b3c4 by an agent that did not write it, approved',
    'Review: no findings',
    'Review: an independent reader read it twice; nothing still open',
    'Review: approved by the gardener, who asked for a wider door, which is in',
    'Review: the gardener read it and found what was needed',
    'Review: second reading of 1a2b3c4: approved, two small things may follow',
    'Review: #12 read in full, all that had to be repaired is repaired',
    '**Review:** two findings repaired',
    'No review: only the copies change',
  ])
    assert.equal(ask(line), '', line);
});

/** A repository with a main branch and an invented branch; what the check says of it as a pull request. */
function branch(t, ref, build) {
  const dir = mkdtempSync(join(tmpdir(), 'review line '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => {
    const who = ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid'];
    const r = spawnSync('git', [...who, ...args], { cwd: dir, encoding: 'utf8', maxBuffer: 1024 * 1024 });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trim();
  };
  const put = (path, text, said = `put ${path}`) => {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
    git('add', '-A');
    git('commit', '-q', '-m', said);
  };
  git('init', '-q', '-b', 'main');
  put('.harness.json', '{ "version": "1.0.0", "template": { "path": "." } }\n');
  git('remote', 'add', 'origin', '.');
  git('switch', '-q', '-c', 'work');
  build({ git, put });
  const event = {
    pull_request: {
      number: 7,
      user: { type: 'User', login: 'someone' },
      base: { ref: 'main', sha: git('rev-parse', 'main') },
      head: { ref, sha: git('rev-parse', 'HEAD') },
      body: '',
    },
  };
  writeFileSync(join(dir, '.git/event.json'), JSON.stringify(event));
  const r = spawnSync(process.execPath, [resolve('core/tools/check-pr-record.mjs')], {
    cwd: dir,
    encoding: 'utf8',
    env: { ...process.env, GITHUB_EVENT_PATH: join(dir, '.git/event.json'), GITHUB_REPOSITORY: '' },
  });
  return { code: r.status, out: r.stdout + r.stderr };
}
const TOOL = Array.from({ length: 20 }, (_, i) => `export const a${i} = ${i};\n`).join('');
const NAMED = '{ "prs": [{ "pr": 7, "note": "the shed" }] }\n';

test('a branch that only has the name of a train is asked like any other', (t) => {
  const r = branch(t, 'train/3-4', ({ put }) => {
    put('core/tools/shed.mjs', TOOL);
    put('docs/work/tasks/F-001-T01.json', NAMED);
  });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /name the review/);
  assert.match(r.out, /train/);
});

test('a train of the lander passes: merges of its members, what main gained, and records', (t) => {
  const r = branch(t, 'train/3-4', ({ git, put }) => {
    for (const n of [3, 4]) {
      git('switch', '-q', '-c', `member-${n}`, 'main');
      put(`core/tools/shed-${n}.mjs`, TOOL);
      git('switch', '-q', 'work');
      git('update-ref', `refs/pull/${n}/head`, `member-${n}`);
      git('merge', '-q', '--no-ff', '-m', `Merge PR #${n} (merge train)`, `member-${n}`);
    }
    git('switch', '-q', 'main');
    put('core/tools/fence.mjs', TOOL);
    git('switch', '-q', 'work');
    git('merge', '-q', '--no-ff', '-m', 'Take what main gained', 'main');
    put('docs/work/tasks/F-001-T01.json', NAMED);
  });
  assert.equal(r.code, 0, r.out);
});

test('a merge of a train holds its member as GitHub has it, and nothing beside it (B-240)', (t) => {
  const member = ({ git, put }) => {
    git('switch', '-q', '-c', 'member-3', 'main');
    put('core/tools/shed-3.mjs', TOOL);
    git('switch', '-q', 'work');
  };
  const record = ({ put }) => put('docs/work/tasks/F-001-T01.json', NAMED);
  const unknown = branch(t, 'train/3', (at) => {
    member(at);
    at.git('merge', '-q', '--no-ff', '-m', 'Merge PR #3 (merge train)', 'member-3');
    record(at);
  });
  assert.equal(unknown.code, 1, unknown.out);
  assert.match(unknown.out, /name the review/);
  const named = branch(t, 'train/3', (at) => {
    member(at);
    at.git('update-ref', 'refs/heads/refs/pull/3/head', 'member-3');
    at.git('merge', '-q', '--no-ff', '-m', 'Merge PR #3 (merge train)', 'member-3');
    record(at);
  });
  assert.equal(named.code, 1, named.out);
  const silent = branch(t, 'train/3', (at) => {
    member(at);
    at.git('remote', 'set-url', 'origin', './nowhere');
    at.git('merge', '-q', '--no-ff', '-m', 'Merge PR #3 (merge train)', 'member-3');
    record(at);
  });
  assert.match(silent.out, /origin did not answer/);
  const more = branch(t, 'train/3', (at) => {
    member(at);
    at.git('update-ref', 'refs/pull/3/head', 'member-3');
    at.git('merge', '-q', '--no-ff', '--no-commit', 'member-3');
    at.put('core/tools/gate.mjs', TOOL, 'Merge PR #3 (merge train)');
    record(at);
  });
  assert.equal(more.code, 1, more.out);
  assert.match(more.out, /name the review/);
});

test('a real review passes whatever it says of the reader, and one that is open or asks for changes does not', () => {
  for (const line of [
    'Review: an independent session that was not the gardener: approved',
    'Review: by a session which has not written it, approved',
    'Review: two readers of whom nobody knew the shed: approved',
    'Review: changes asked, all repaired and read again, approved',
    'Review: changes asked by the gardener; three findings repaired',
    'Review: approved; the paint of the door is still to come',
    'Review: read in full, no findings, nothing pending',
  ])
    assert.equal(ask(line), '', line);
  for (const line of [
    'Review: by a second gardener, pending',
    'Review: by a second gardener (still to come)',
    'Review: independent session, approval pending',
    'Review: by the gardener, not yet approved',
    'Review: by the gardener, to be approved on Monday',
    'Review: read by the gardener, changes asked',
    'Review: changes asked',
    'Review: the gardener read it: changes requested, to be repaired',
    'Review: <how, outcome>',
    'No review: <the reason>',
  ])
    assert.match(ask(line), /name the review/, line);
});

test('a verdict in other words is one, whatever else is still to come', () => {
  for (const line of [
    'Review: a gardener with fresh eyes, APPROVE, two notes left as they are. The paint is still to come',
    'Review: second gardener: no blockers; the pending count of beds starts again',
    'Review: a fresh reader found no planting blocker; its pending note is answered',
  ])
    assert.equal(ask(line), '', line);
  assert.match(ask('Review: pending, the gardener has to approve'), /name the review/);
});

test('a line that begins as open is none, whatever is fixed, and a verdict that was not given is none', () => {
  for (const line of [
    'Review: pending. The two broken hinges are fixed.',
    'Review: not yet done; the broken hinge is fixed',
    'Review: still open, the door is repaired',
    'Review: waiting for a gardener; paint mended',
    'Review: to do (the first finding is fixed)',
    'Review: pending, no findings so far',
    'Review: nobody yet has come; the door is repaired',
    'Review: by a second gardener, still to come; the door is repaired',
    'Review: not ready, the door is approved',
    'Review: changes asked; none repaired yet',
    'Review: changes asked, nothing is mended',
    'Review: was never approved',
    'Review: cannot be approved yet',
    "Review: by the gardener, who couldn't approve it",
    'Review: by the gardener: approval withheld',
  ])
    assert.match(ask(line), /name the review/, line);
});

test('a review that was made is not refused for "to be" in a word around it', () => {
  for (const line of [
    'Review: read the diff, one nit to be done in F-1',
    'Review: to be exact, two readers; approved',
    'Review: to be fair, read in full; no findings',
  ])
    assert.equal(ask(line), '', line);
  for (const line of ['Review: to be done on Monday', 'Review: to be exact, not read yet'])
    assert.match(ask(line), /name the review/, line);
});

test('"to be exact" and a record hide no reading that is still to come (F-174-T26)', () => {
  for (const line of [
    'Review: to be clear, nobody read it',
    'Review: one reader so far; the reading of the tools is to be done in F-12',
    'Review: to be fair, to be done',
    'Review: to be sure',
  ])
    assert.match(ask(line), /name the review/, line);
});

test('a review that found something, which is repaired, is one while something else is awaited', () => {
  assert.equal(ask('Review: a fresh reader found a loose hinge; all fixed and tried. Awaiting the paint'), '');
  for (const line of [
    'Review: read by the gardener, approval pending; the hinge is fixed',
    'Review: a reader found a loose hinge; none fixed, pending',
  ])
    assert.match(ask(line), /name the review/, line);
});

test('only a nit or a typo is carried to a record; a finding that is left is no review (F-174-T26)', () => {
  for (const line of [
    'Review: three blocking findings to be done in F-2-T01',
    'Review: read in full, three blocking findings to be done in F-2-T01',
    'Review: the must-fix findings are to be done in F-2',
    'Review: read in full, the remarks are to be done in F-2',
    'Review: read in full, one must-fix nit to be done in F-2',
  ])
    assert.match(ask(line), /name the review/, line);
  for (const line of [
    'Review: read the diff, two nits to be done in F-1',
    'Review: read the diff; a typo will be done in F-1',
  ])
    assert.equal(ask(line), '', line);
});
