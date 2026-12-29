// F-173-T17: an untagged version and a branch from a stale clone are refused. Run with: npm run test:tools.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readTags, releaseProblems } from './check-release.mjs';

const HOUR = 3600;
const now = 1_000_000;
const base = { main: { version: '2.0.0', since: now - 30 * HOUR }, tags: { '1.9.0': 'a', '2.0.0': 'b' }, now };

test('a version on main without its tag fails after a day, not before', () => {
  assert.deepEqual(releaseProblems({ ...base, holds: () => true }), []);
  const untagged = { ...base, tags: { '1.9.0': 'a' }, holds: () => true };
  assert.match(releaseProblems(untagged).join(), /version 2\.0\.0 for 1 day\(s\) without its tag/);
  assert.deepEqual(releaseProblems({ ...untagged, main: { version: '2.0.0', since: now - 20 * HOUR } }), []);
});

test('a branch without the newest release is refused, whatever the order of the tags', () => {
  const tags = { '1.10.0': 'new', '1.9.0': 'old' };
  const main = { version: '1.10.0', since: now };
  assert.match(releaseProblems({ main, tags, now, holds: (c) => c === 'old' }).join(), /lacks the release v1\.10\.0/);
  assert.deepEqual(releaseProblems({ main, tags, now, holds: () => true }), []);
});

test('an annotated tag names its commit, not the tag object', () => {
  const [tag, commit] = ['1'.repeat(40), '2'.repeat(40)];
  assert.deepEqual(readTags(`${tag}\trefs/tags/v1.2.3\n${commit}\trefs/tags/v1.2.3^{}\n${tag}\trefs/tags/other\n`), {
    '1.2.3': commit,
  });
});
