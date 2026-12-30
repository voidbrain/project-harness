import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { AUDIT_AREAS, auditStatus } from './check-audits.mjs';
const now = Date.UTC(2026, 9, 31, 12),
  value = (result = 'checked') => ({
    result,
    evidence: 'Reviewed actual source and tests',
    limits: 'Not proof of no defects',
  });
function fixture(fn) {
  const root = mkdtempSync(join(tmpdir(), 'audit scope '));
  try {
    mkdirSync(join(root, 'docs/audits'), { recursive: true });
    writeFileSync(join(root, '.harness.json'), '{}');
    return fn(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
function report(root, name, kind, date, areas) {
  const markdown = `docs/audits/${date.slice(0, 10)}-${name}.md`;
  writeFileSync(join(root, markdown), '# Dated report\n');
  const row = { schemaVersion: 1, kind, reviewed: date, baseline: 'a'.repeat(40), report: markdown, areas };
  writeFileSync(join(root, `docs/audits/${date.slice(0, 10)}-${name}.audit.json`), JSON.stringify(row));
  return row;
}
test('fresh scoped audit never refreshes stale full coverage or changes full-report identity', () =>
  fixture((root) => {
    const old = report(
      root,
      'full',
      'full',
      '2026-10-01T00:00:00.000Z',
      Object.fromEntries(AUDIT_AREAS.map((a) => [a, value()])),
    );
    report(root, 'harness', 'scoped', '2026-10-31T00:00:00.000Z', { harness: value() });
    const result = auditStatus(root, now);
    assert.equal(result.areas.harness.status, 'fresh');
    assert.equal(result.areas.code.status, 'stale');
    assert.equal(result.lastFull.report, old.report);
    assert.equal(result.due.length, 7);
  }));
test('full audit requires every area, evidence and explicit exclusions', () =>
  fixture((root) => {
    report(root, 'incomplete', 'full', '2026-10-31T00:00:00.000Z', { code: value() });
    assert.throws(() => auditStatus(root, now), /Incomplete/);
  }));
test('blocked latest area overrides earlier freshness; not-applicable needs reason and full blocked is not complete', () =>
  fixture((root) => {
    report(root, 'full', 'full', '2026-10-30T00:00:00.000Z', Object.fromEntries(AUDIT_AREAS.map((a) => [a, value()])));
    report(root, 'blocked', 'scoped', '2026-10-31T00:00:00.000Z', {
      tests: { ...value('blocked'), blocker: 'Device unavailable' },
    });
    assert.equal(auditStatus(root, now).areas.tests.status, 'blocked');
    report(root, 'na', 'scoped', '2026-10-31T01:00:00.000Z', {
      tests: {
        ...value('not-applicable'),
        evidence: 'No UI/browser in this repository; helper fixtures cover its domain',
      },
    });
    assert.equal(auditStatus(root, now).areas.tests.status, 'fresh');
  }));
test('new narrative-only audit is unclassified and cannot reset any area', () =>
  fixture((root) => {
    writeFileSync(join(root, 'docs/audits/2026-10-31-scoped.md'), '# New narrow review');
    const result = auditStatus(root, now);
    assert.equal(result.lastFull, null);
    assert.equal(result.reports, 0);
    assert.equal(result.due.length, 8);
  }));
test('invalid timestamps, future dates, unknown areas and report traversal fail', () =>
  fixture((root) => {
    const row = report(root, 'bad', 'scoped', '2026-10-31T00:00:00.000Z', { code: value() });
    const path = join(root, 'docs/audits/2026-10-31-bad.audit.json');
    for (const change of [
      { reviewed: '2027-01-01T00:00:00.000Z' },
      { areas: { unknown: value() } },
      { report: '../outside.md' },
      { areas: { code: { result: 'checked', evidence: '', limits: 'unknown' } } },
    ]) {
      writeFileSync(path, JSON.stringify({ ...row, ...change }));
      assert.throws(() => auditStatus(root, now));
    }
  }));
test('audit reports cannot escape through symlinks', () =>
  fixture((root) => {
    report(root, 'link', 'scoped', '2026-10-31T00:00:00.000Z', { code: value() });
    const file = join(root, 'docs/audits/2026-10-31-link.md');
    rmSync(file);
    symlinkSync('/etc/hosts', file);
    assert.throws(() => auditStatus(root, now), /escapes/);
  }));
test('F-134-T01: an optional findings list, each with an id, its text and its evidence (a path, a URL or null)', () =>
  fixture((root) => {
    const row = report(root, 'findings', 'scoped', '2026-10-31T00:00:00.000Z', { code: value() });
    const path = join(root, 'docs/audits/2026-10-31-findings.audit.json');
    const finding = (extra = {}) => ({ id: 'A-1', text: 'An invented finding', evidence: 'src/a.ts', ...extra });
    for (const findings of [
      [],
      [finding(), finding({ id: 'A-2', evidence: null }), finding({ id: 'A-3', evidence: 'https://example.com/x' })],
    ]) {
      writeFileSync(path, JSON.stringify({ ...row, findings }));
      assert.equal(auditStatus(root, now).areas.code.status, 'fresh');
    }
    for (const findings of [
      {},
      [finding({ id: '' })],
      [finding({ id: undefined })],
      [finding({ text: ' ' })],
      [finding({ text: undefined })],
      [finding({ evidence: '' })],
      [finding({ evidence: undefined })],
      [finding(), finding({ text: 'Another' })],
      ['A-1'],
    ]) {
      writeFileSync(path, JSON.stringify({ ...row, findings }));
      assert.throws(() => auditStatus(root, now), /finding/i, JSON.stringify(findings));
    }
  }));

// B-207: a checkout behind origin's default branch, with nothing of its own, is named with its distance, and what
// check:freshness calls due (audits, reviews, backlog) is read from origin; a branch with commits of its own is judged
// as it stands.
const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
};
delete env.CI;
delete env.GITHUB_ACTIONS;
const git = (cwd, ...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8', stdio: 'pipe' }).trim();
const DAY = 86_400_000;
const full = (root, name, age) =>
  report(root, name, 'full', new Date(Date.now() - age * DAY).toISOString(), {
    ...Object.fromEntries(AUDIT_AREAS.map((a) => [a, value()])),
  });
const header = (sha) => `# Backlog\n\nCurrent work ledger, reviewed against main \`${sha.slice(0, 7)}\`.\n`;
/** A project whose audit is 20 days old and whose header is one PR behind; origin/main then gets both up to date. */
function stale(t, stamp = {}) {
  const base = mkdtempSync(join(tmpdir(), 'stale checkout '));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const root = join(base, 'app'),
    origin = join(base, 'origin.git');
  const put = (path, text) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  const commit = (message) => {
    git(root, 'add', '-A');
    git(root, 'commit', '-q', '-m', message);
    return git(root, 'rev-parse', 'HEAD');
  };
  mkdirSync(join(root, 'docs/audits'), { recursive: true });
  git(root, 'init', '-q', '-b', 'main');
  for (const f of ['check-freshness.mjs', 'due.mjs', 'check-audits.mjs', 'impact-map.mjs'])
    cpSync(new URL(`../core/tools/${f}`, import.meta.url), join(root, 'tools', f));
  put('.harness.json', JSON.stringify({ verification: { enabled: false, reason: 'Fixture: no CI.' }, ...stamp }));
  put('docs/areas.json', JSON.stringify({ areas: [{ id: 'core', title: 'Core' }] }));
  put('docs/reviews/2026-01-01-token.md', '# Review\n');
  full(root, 'old', 20);
  const first = commit('start');
  put('docs/BACKLOG.md', header(first));
  commit('Merge pull request #1 from someone/reconcile');
  put('src/app.txt', 'v2\n');
  const old = commit('Merge pull request #2 from someone/feature');
  full(root, 'new', 1);
  put(`docs/reviews/${new Date(Date.now() - DAY).toISOString().slice(0, 10)}-token.md`, '# Review\n');
  const audited = commit('Merge pull request #3 from someone/audit');
  put('docs/BACKLOG.md', header(audited));
  commit('Merge pull request #4 from someone/reconcile');
  git(root, 'clone', '-q', '--bare', root, origin);
  git(root, 'remote', 'add', 'origin', origin);
  git(root, 'fetch', '-q', 'origin');
  const run = (more = {}) => {
    const r = spawnSync(process.execPath, [join(root, 'tools/check-freshness.mjs')], {
      cwd: root,
      env: { ...env, HARNESS_HOME: join(base, 'no-template'), GITHUB_ACTIONS: 'true', ...more },
      encoding: 'utf8',
    });
    return { code: r.status, out: r.stdout + r.stderr };
  };
  return { root, put, commit, run, old };
}

test('B-207-T01: a checkout behind origin says how far first, and calls nothing due that origin has done', (t) => {
  const f = stale(t, { audit: { enforce: true }, reviews: { token: { days: 7 } } });
  assert.match(f.run().out, /^Fresh:/, 'up to date: as before');
  git(f.root, 'reset', '-q', '--hard', f.old);
  const r = f.run();
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /^! This checkout is 2 commit\(s\) behind origin\/main/, r.out);
  assert.match(r.out, /git merge --ff-only origin\/main/);
  assert.doesNotMatch(r.out, /Audit areas due|backlog is behind|Review "token"/);
  assert.equal(git(f.root, 'status', '--porcelain'), '', 'the checkout is left as it was');
});

test('B-207-T01: what is due on origin too is still named from a checkout behind it', (t) => {
  const f = stale(t, { audit: { enforce: true, days: 1 } });
  git(f.root, 'reset', '-q', '--hard', f.old);
  const r = f.run();
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /Audit areas due .*-new\.md/);
  assert.equal(f.run({ GITHUB_EVENT_NAME: 'pull_request' }).code, 0, 'the clock turns no pull request red');
  const audits = (GITHUB_EVENT_NAME) =>
    spawnSync(process.execPath, ['tools/check-audits.mjs', '--github'], {
      cwd: f.root,
      env: { ...env, GITHUB_EVENT_NAME },
      encoding: 'utf8',
    });
  assert.equal(audits('schedule').status, 1);
  assert.equal(audits('pull_request').status, 0);
  assert.match(audits('push').stdout, /Audit review due/);
});

test('B-207-T01: a branch with commits of its own is judged as it stands', (t) => {
  const f = stale(t);
  git(f.root, 'reset', '-q', '--hard', f.old);
  f.put('src/mine.txt', 'mine\n');
  f.commit('my work');
  const r = f.run();
  assert.doesNotMatch(r.out, /This checkout is/);
  assert.match(r.out, /Audit areas due .*-old\.md/);
});

test('B-207-T01: with live views the steps are read from origin, with built views the ledger is', (t) => {
  const step = (status) => JSON.stringify({ id: 'F-001-T01', status, prs: [{ pr: 2 }, { pr: 3 }] });
  const f = stale(t, { workItems: { enabled: true, views: 'live' } });
  f.put('docs/work/tasks/F-001-T01.json', step('implemented'));
  const done = f.commit('Merge pull request #5 from someone/steps');
  git(join(f.root, '../origin.git'), 'fetch', '-q', f.root, 'main:main');
  git(f.root, 'reset', '-q', '--hard', f.old);
  assert.doesNotMatch(f.run().out, /Merged #[23]/);
  git(f.root, 'reset', '-q', '--hard', done);
  assert.doesNotMatch(f.run().out, /Merged #[23]|This checkout is/);

  // built: a stand-in builder, called on the folder it must read
  const b = stale(t, { workItems: { enabled: true } });
  b.put(
    'tools/work-items.mjs',
    `import { readFileSync, writeFileSync } from 'node:fs';
     import { join } from 'node:path';
     export const builtLedger = (root) => readFileSync(join(root, 'docs/source.md'), 'utf8');
     export const buildView = (root) => writeFileSync(join(root, 'docs/BACKLOG.md'), builtLedger(root));`,
  );
  b.put('docs/source.md', header(b.old));
  b.put('.gitignore', 'docs/BACKLOG.md\n');
  git(b.root, 'rm', '-q', '--cached', 'docs/BACKLOG.md');
  const before = b.commit('Merge pull request #6 from someone/built');
  b.put('docs/source.md', header(before));
  b.commit('Merge pull request #7 from someone/reconcile');
  git(join(b.root, '../origin.git'), 'fetch', '-q', b.root, 'main:main');
  git(b.root, 'reset', '-q', '--hard', before);
  const r = b.run();
  assert.match(r.out, /This checkout is 1 commit/);
  assert.doesNotMatch(r.out, /#6/, 'origin reconciled it');
});

// F-167-T01: from the release on, a checked documentation area shows its README result (or names the README as a limit)
test('F-167-T01: a checked documentation area without a README result is blocked, in later reports only', () =>
  fixture((root) => {
    const later = Date.UTC(2027, 1, 5);
    const all = () => Object.fromEntries(AUDIT_AREAS.map((a) => [a, value()]));
    report(root, 'full', 'full', '2026-12-20T00:00:00.000Z', all());
    assert.equal(auditStatus(root, Date.UTC(2026, 11, 21)).areas.documentation.status, 'fresh', 'an earlier report');
    // a project on the release before this rule still audits the old way in January
    report(root, 'full', 'full', '2027-01-31T00:00:00.000Z', all());
    assert.equal(auditStatus(root, Date.UTC(2027, 1, 1)).areas.documentation.status, 'fresh', 'before 1 February');
    report(root, 'full', 'full', '2027-02-02T00:00:00.000Z', all());
    const missing = auditStatus(root, later);
    assert.equal(missing.areas.documentation.status, 'blocked');
    assert.match(missing.areas.documentation.blocker, /README/);
    assert.deepEqual(missing.due, ['documentation']);
    assert.match(missing.lastFull.report, /2027-01-31/, 'not a complete full audit');
    report(root, 'docs', 'scoped', '2027-02-03T00:00:00.000Z', {
      documentation: { ...value(), limits: 'The README was not compared.' },
    });
    assert.equal(auditStatus(root, later).areas.documentation.status, 'fresh', 'the README stands under limits');
    for (const [limits, status] of [
      ['README commands exist; nothing else missing', 'blocked'],
      ['No README problems. The guides were not compared.', 'blocked'],
      ['Not compared: README.md and the clips', 'fresh'],
      ['README.md not compared, no access to npm', 'fresh'],
      ['README.md and docs/guide.md not compared', 'fresh'],
      ['Not compared: docs/ARCHITECTURE.md, README.md', 'fresh'],
    ]) {
      report(root, 'docs', 'scoped', '2027-02-03T12:00:00.000Z', { documentation: { ...value(), limits } });
      assert.equal(auditStatus(root, later).areas.documentation.status, status, limits);
    }
    report(root, 'docs', 'scoped', '2027-02-04T00:00:00.000Z', { documentation: { ...value(), readme: ' ' } });
    assert.equal(auditStatus(root, later).areas.documentation.status, 'blocked', 'an empty result is none');
    report(root, 'docs', 'scoped', '2027-02-04T01:00:00.000Z', {
      documentation: { ...value(), readme: '4 statements compared; the import page was missing and is added.' },
    });
    assert.equal(auditStatus(root, later).areas.documentation.status, 'fresh');
  }));

// F-173-T06 (owner 2026-12-29: "we have audits and refreshes enforced by time", "do we need to enforce every n steps?"):
// a periodic review comes due by days or by landed changes, and where the audits are enforced it fails like them.
test('F-173-T06: an overdue review fails where the audits are enforced, by days or by landed changes', (t) => {
  const reviews = (token) => ({ audit: { enforce: true }, reviews: { token } });
  const late = stale(t, reviews({ days: 7 }));
  rmSync(join(late.root, 'docs/reviews', `${new Date(Date.now() - DAY).toISOString().slice(0, 10)}-token.md`));
  late.commit('the newer review goes');
  let r = late.run();
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /✗ Review "token" .* days old \(limit 7/);
  // the clock turns no pull request and no push to main red; the session and the daily run ask for the review
  for (const GITHUB_EVENT_NAME of ['pull_request', 'push']) {
    r = late.run({ GITHUB_EVENT_NAME });
    assert.match(r.out, /Review "token" .* days old/);
    assert.equal(r.code, 0, r.out);
  }
  assert.equal(late.run({ GITHUB_EVENT_NAME: 'schedule' }).code, 1);
  const f = stale(t, reviews({ days: 30, changes: 6 }));
  assert.equal(f.run().code, 0, f.run().out);
  for (let i = 0; i < 4; i++) {
    f.put('docs/note.md', `change ${i}\n`);
    f.commit(`change ${i}`);
  }
  git(f.root, 'push', '-q', 'origin', 'main');
  r = f.run();
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /Review "token" .* changes old \(limit 6, reviews\.token\.changes/);
  const calm = stale(t, { reviews: { token: { days: 7, changes: 1 } } });
  assert.equal(calm.run().code, 0, 'not enforced: a warning, as before');
});
