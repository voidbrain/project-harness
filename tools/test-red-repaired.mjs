// F-174-T08: a red PR whose repair is already on main is brought up to date once by the lander. A check that failed counts as
// repaired when it is green on main now and was red or absent where the branch left main (repairedOnMain in
// core/tools/landing-service.mjs). The repository and its GitHub are invented (merge-train-fixture.mjs), whose
// test-merge-train.mjs is at its size limit. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { git, setup, write } from './merge-train-fixture.mjs';

const red = { statusCheckRollup: [{ name: 'check', status: 'COMPLETED', conclusion: 'FAILURE' }] };
/** #7 is red, and main moved on after its branch was made; `then` and `now` are main's checks at the two commits. */
const project = (t, { then, now, pr = {}, broken = [], more = {} }) => {
  const f = setup(t, { 7: { 'a.mjs': 'seven\n' } });
  const old = git(f.dir, 'rev-parse', 'main');
  write(f.dir, { 'repair.mjs': 'repaired\n' });
  git(f.dir, 'add', '-A');
  git(f.dir, 'commit', '-q', '-m', 'the repair');
  git(f.dir, 'push', '-q', 'origin', 'main');
  const mainChecks = { [old]: then, [git(f.dir, 'rev-parse', 'main')]: now };
  f.state({ 7: f.pr(7, { ...red, ...pr }) }, broken, [], { mainChecks, ...more });
  return f;
};

test('a red PR whose failed check main has repaired gets main once, and lands when it is green', (t) => {
  // main was red there, or did not have the check yet
  for (const then of [{ check: 'failure', lint: 'success' }, { lint: 'success' }]) {
    const f = project(t, { then, now: { check: 'success' } });
    const r = f.run(['7'], f.dir, 20000);
    assert.equal(r.code, 0, r.out);
    assert.deepEqual(f.log(), ['update 7', 'merge 7']);
    assert.match(r.out, /#7: check failed here and is repaired on main: main is joined in once/);
  }
});

test('a PR that fails again with main joined in stays red, and the lander says so', (t) => {
  const f = project(t, { then: { check: 'failure' }, now: { check: 'success' }, broken: [7] });
  const r = f.run(['7'], f.dir, 20000);
  assert.equal(r.code, 3, r.out);
  assert.deepEqual(f.log(), ['update 7']);
  assert.match(r.out, /#7: not ready \(a check failed again with main joined in\)/);
});

test('a PR whose fault is its own, or of which main says nothing, is left alone', (t) => {
  for (const [why, one] of [
    ['main was green where the branch left it', { then: { check: 'success' }, now: { check: 'success' } }],
    ['main is still red', { then: { check: 'failure' }, now: { check: 'failure' } }],
    ['main is being checked', { then: { check: 'failure' }, now: { check: null } }],
    ['main does not have the check', { then: {}, now: { other: 'success' } }],
    [
      'one of two failures is its own',
      {
        then: { check: 'failure', lint: 'success' },
        now: { check: 'success', lint: 'success' },
        pr: { statusCheckRollup: [...red.statusCheckRollup, { ...red.statusCheckRollup[0], name: 'lint' }] },
      },
    ],
    ["a fork's branch", { then: {}, now: { check: 'success' }, pr: { isCrossRepository: true } }],
    ['a draft', { then: {}, now: { check: 'success' }, pr: { isDraft: true } }],
    ['GitHub does not say', { then: {}, now: { check: 'success' }, more: { mainChecks: null } }],
  ]) {
    const f = project(t, one);
    const r = f.run(['7'], f.dir, 20000);
    assert.deepEqual(f.log(), [], why);
    if (why !== 'a draft') assert.equal(r.code, 3, `${why}: ${r.out}`);
  }
});

test('when GitHub refuses to join main in, the PR stays red with the reason', (t) => {
  const f = project(t, { then: {}, now: { check: 'success' }, more: { refuse: [7] } });
  const r = f.run(['7'], f.dir, 20000);
  assert.equal(r.code, 3, r.out);
  assert.match(r.out, /#7: main could not be joined in: .*HTTP 422/);
});
