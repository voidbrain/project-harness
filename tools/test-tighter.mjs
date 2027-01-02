// F-173: what a change makes looser is refused (core/tools/tighter.mjs), and what never runs for a change is no check
// (core/tools/ci-commands.mjs). Each case is a way round that an independent reader found. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { rulesOf } from '../core/tools/check-rules.mjs';
import { mayRun, reached } from '../core/tools/ci-commands.mjs';
import {
  baseOf,
  changedCopies,
  closedWithoutProof,
  decision,
  hashOf,
  hiddenCopies,
  looser,
  prose,
} from '../core/tools/tighter.mjs';

const stamp = {
  version: '1.0.0',
  conventions: { tokenFiles: ['a.css'], literalColours: ['b.ts', 'c.ts'] },
  reviews: { token: {}, skills: {} },
  audit: { enforce: true },
  coverage: { baseline: 'docs/coverage.json', folders: ['src/'] },
  forked: { 'tools/x.mjs': 'why' },
};
const side = (
  change = {},
  scripts = { 'check:names': 'x', lint: 'y' },
  answers = { a1: { by: 'check', rule: 'R' } },
) => ({
  stamp: { ...stamp, ...change },
  scripts,
  answers,
});

test('F-173-T16: a new exception is refused, a shorter list passes', () => {
  assert.deepEqual(looser(side(), side()), []);
  assert.deepEqual(looser(side(), side({ conventions: { tokenFiles: ['a.css'], literalColours: ['b.ts'] } })), []);
  const more = looser(
    side(),
    side({ conventions: { tokenFiles: ['a.css', 'new.ts'], literalColours: ['b.ts', 'c.ts', 'd.ts'] } }),
  );
  assert.deepEqual(
    more.map((m) => m.split(':')[0]),
    ['conventions.tokenFiles new.ts', 'conventions.literalColours d.ts'],
  );
  assert.match(looser(side(), side({ off: { 'check:names': {} } }))[0], /^off check:names/);
  assert.match(looser(side(), side({ forked: { ...stamp.forked, 'tools/y.mjs': 'z' } }))[0], /^forked tools\/y\.mjs/);
});

test('F-173-T03, T06, T18: a duty that is gone and a moved baseline are refused', () => {
  assert.match(looser(side(), side({ reviews: { token: {} } }))[0], /^reviews skills/);
  assert.equal(looser(side(), side({ reviews: undefined })).length, 2);
  assert.match(looser(side(), side({ audit: { enforce: false } }))[0], /^audit\.enforce/);
  assert.match(
    looser(side(), side({ coverage: { ...stamp.coverage, baseline: 'docs/lower.json' } }))[0],
    /^coverage\.baseline/,
  );
  assert.match(looser(side(), side({}, { lint: 'y' }))[0], /^check:names: this check was in package\.json/);
});

test('F-173-T54: the limit of a step may fall; raised, taken away or made no number, it is refused', () => {
  const at = (stepHours) => side({ rules: { stepHours } });
  const limit = (n) => at({ limit: n, measure: 'What the queues finish.' });
  assert.deepEqual(looser(side(), limit(3)), []);
  assert.deepEqual(looser(limit(3), limit(2)), []);
  for (const now of [limit(100), limit('3'), at(undefined), side()])
    assert.match(looser(limit(3), now).join(), /^rules\.stepHours\.limit: was 3/);
});

test('F-173-T02: a rule that had a check does not become a matter of judgement', () => {
  assert.match(looser(side(), side({}, undefined, { a1: { by: 'judgement', who: 'the owner' } }))[0], /^rule a1/);
  assert.deepEqual(looser(side(), side({}, undefined, {})), [], 'a rule that is gone is not weaker');
});

test('F-173: only a decision in words, with its day and who took it, loosens one', () => {
  assert.equal(decision({ reason: 'x', decided: 'x' }), false);
  assert.equal(decision({ reason: 'the new theme has a file', decided: 'the owner' }), false);
  assert.equal(decision({ reason: 'the new theme has a file', decided: '2026-12-29' }), false);
  const good = { reason: 'the new theme has a file', decided: '2026-12-29, the owner' };
  assert.equal(decision(good), true);
  const now = (d) =>
    side({
      conventions: { ...stamp.conventions, tokenFiles: ['a.css', 'n.css'] },
      loosened: { 'conventions.tokenFiles n.css': d },
    });
  assert.deepEqual(looser(side(), now(good)), []);
  assert.equal(looser(side(), now({ reason: 'x', decided: 'x' })).length, 2);
});

test('F-173-T09: a record that moves to the archive takes its proof with it', () => {
  const record = (id, priority, cited) =>
    `### ${id}\n\n| Signal | Priority | Status | Effort |\n|---|---|---|---|\n| 🔵 | ◻️ ${priority} | Closed | small |\n\n| PR / evidence | ${cited} |\n`;
  const old = record('B-001', 'P1', 'PR merged');
  const closed = (...args) => closedWithoutProof(old, `${old}${record(...args)}`);
  assert.deepEqual(closedWithoutProof(old, old), [], 'what main has stays as it is');
  assert.match(closed('B-024', 'P2', 'PR merged, CI passed')[0], /without its test/);
  assert.match(closed('B-024', 'P2', 'No test: later')[0], /without its test/);
  assert.deepEqual(closed('B-024', 'P2', 'Test: test/names.test.mjs'), []);
  assert.deepEqual(closed('B-024', 'P2', 'No test: only the printer itself can show this'), []);
  assert.match(closed('B-024', 'P1', 'Test: test/names.test.mjs')[0], /without its review/);
  assert.deepEqual(closed('B-024', 'P1', 'Test: test/names.test.mjs. Review: fresh context, 2026-12-29'), []);
  assert.deepEqual(closed('F-024', 'P2', 'PR merged'), []);
});

test('F-173-T41: every line that says Test: or Review: is read, a title with "test:" is not the test', () => {
  const record = (...lines) =>
    `### B-024\n\n| Signal | Priority | Status | Effort |\n|---|---|---|---|\n| 🔵 | ◻️ P1 | Closed | small |\n\n${lines.join('\n')}\n`;
  const closed = (...lines) => closedWithoutProof('', record(...lines), () => true).length;
  assert.equal(
    closed('**Flaky browser test: the tabs**', 'Test: test/tabs.test.mjs. Review: fresh context, 2026-12-29'),
    0,
  );
  assert.equal(closed('Review: to do', 'Test: test/a.test.mjs', 'Review: fresh context, 2026-12-29'), 0);
  assert.equal(closed('**Flaky browser test: the tabs**', 'Review: fresh context, 2026-12-29'), 1);
});

test('F-173-T78: the number of facts said twice may only fall; the first count may be written when the check is new', () => {
  const at = (twice, scripts = { 'check:facts': 'node tools/fact-twice.mjs' }) => ({
    stamp: { version: '1.0.0', ...(twice === undefined ? {} : { facts: { twice } }) },
    scripts,
  });
  assert.match(looser(at(1), at(2)).join(), /facts\.twice.*was 1, is 2/);
  assert.match(looser(at(undefined), at(1)).join(), /facts\.twice.*was not set, is 1/);
  assert.deepEqual(looser(at(2), at(1)), []);
  assert.deepEqual(looser(at(1), at(undefined)), []);
  assert.deepEqual(looser(at(undefined, {}), at(7)), [], 'the check came with this change');
});

test('F-173-T41: an answer that is put off is not hidden by prose on another line', () => {
  const closed = (...lines) =>
    closedWithoutProof(
      '',
      `### B-024\n\n| Signal | Priority | Status | Effort |\n|---|---|---|---|\n| 🔵 | ◻️ P1 | Closed | small |\n\n${lines.join('\n')}\n`,
      () => true,
    );
  const REVIEW = 'Review: fresh context, 2026-12-29',
    TEST = 'Test: test/a.test.mjs';
  for (const lines of [
    ['Review: later', 'Issue: in the review: stars are shown twice', TEST],
    ['Issue: in the review: stars are shown twice', 'Review: later', TEST],
    ['Merged in #9. Review: later', 'Issue: in the review: stars are shown twice', TEST],
  ])
    assert.match(closed(...lines).join(), /without its review/, lines.join(' / '));
  for (const lines of [
    ['Test: later', 'Issue: seen in test: test/tabs.test.mjs hangs', REVIEW],
    ['Issue: seen in test: the tabs hang', 'Later seen in test: test/tabs.test.mjs hangs', REVIEW],
  ])
    assert.match(closed(...lines).join(), /without its test/, lines.join(' / '));
  // the answers people write: in bold, after another sentence, in a list, a later one in place of "later"
  for (const lines of [
    [`**Test:** test/a.test.mjs`, `- ${REVIEW}`],
    [`Merged in #9. ${TEST}. ${REVIEW}`],
    ['Merged in #9; no test: only the printer shows it. No review: one line of text'],
    ['Test: later', TEST, 'Review: later', REVIEW],
  ])
    assert.deepEqual(closed(...lines), [], lines.join(' / '));
});

test('F-174-T31: an answer that is put off is not hidden by a sentence that begins like an answer', () => {
  const closed = (...lines) =>
    closedWithoutProof(
      '',
      `### B-024\n\n| Signal | Priority | Status | Effort |\n|---|---|---|---|\n| 🔵 | ◻️ P1 | Closed | small |\n\n${lines.join('\n')}\n`,
      () => true,
    );
  const REVIEW = 'Review: fresh context, 2026-12-29',
    TEST = 'Test: test/a.test.mjs';
  for (const lines of [
    ['Test: later', 'Test: test/tabs.test.mjs hangs on a slow machine', REVIEW],
    [`Test: later. ${REVIEW}, of test/tabs.test.mjs`],
    ['Merged in #9. Test: not yet. Test: test/tabs.test.mjs hangs on a slow machine.', REVIEW],
  ])
    assert.match(closed(...lines).join(), /without its test/, lines.join(' / '));
  for (const lines of [
    ['Review: later', 'Review: stars are shown twice on the page', TEST],
    [`Review: later. ${TEST}`, 'Review: stars are shown twice on the page'],
    [`Review: later. Review: Anna 2027-01-02 maybe. ${TEST}`],
    ['Review: later', 'Review: Anna 2027-01-02, not approved', TEST],
  ])
    assert.match(closed(...lines).join(), /without its review/, lines.join(' / '));
  // one answer after another, and a later one in place of "later"
  for (const lines of [
    [`Merged in #9. ${TEST}. ${REVIEW}`],
    [`Test: later. Review: later. ${TEST}. ${REVIEW}, approved`],
    [`${TEST}, ${TEST.slice(6)} and its fixture. ${REVIEW}`],
  ])
    assert.deepEqual(closed(...lines), [], lines.join(' / '));
});

test('F-173-T05: a harness file that no list names is found', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness-tighter-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'tools'));
  writeFileSync(join(dir, 'tools/colours.mjs'), '');
  const sources = ['angular/tools/colours.mjs', 'core/tools/absent.mjs', 'core/docs/agents/x.md'];
  assert.match(hiddenCopies(dir, {}, sources).join(), /tools\/colours\.mjs is a file of the harness/);
  assert.deepEqual(hiddenCopies(dir, { copied: { 'tools/colours.mjs': sources[0] } }, sources), []);
});

test("F-173-T02: a sentence that rules outside a list is found, the harness's own are not", () => {
  const text =
    'Agents must ask first.\n\n- A rule must stand in a list\n  and never outside.\n\n| x | never do it |\n\n```\nnever\n```\nPlain words.\n';
  assert.equal(prose(text, []).length, 2);
  assert.equal(prose(text, ['Agents must ask first.']).length, 1);
});

test('F-173-T03: a condition that no change meets runs nothing', () => {
  for (const never of [
    'false',
    '${{ false }}',
    "github.event_name == 'workflow_dispatch'",
    "${{ github.event_name == 'schedule' }}",
    'failure()',
    "github.event_name == 'schedule' || cancelled()",
    "github.event_name == 'pull_request' && false",
    "github.event_name != 'pull_request' && github.event_name != 'push' && github.event_name != 'pull_request_target' && github.event_name != 'merge_group' && github.event_name != 'workflow_call'",
    '1 == 2',
    '!true',
    '${{ !(true) }}',
  ])
    assert.equal(mayRun(never), false, never);
  for (const may of [
    "github.event_name == 'pull_request'",
    "github.event_name != 'schedule'",
    "github.event_name == 'schedule' || needs.scope.outputs.full == 'true'",
    "always() && needs.x.result == 'success'",
    '!cancelled()',
    "!(github.event_name == 'schedule')",
    "matrix.os == 'linux'",
  ])
    assert.equal(mayRun(may), true, may);
});

test('F-173-T03: a workflow for other branches, or for paths no file has, checks no change', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness-flows-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, '.github/workflows'), { recursive: true });
  writeFileSync(join(dir, 'a.ts'), '');
  writeFileSync(join(dir, 'LICENSE'), '');
  const runs = (on, jobs = '  check:\n    steps:\n      - run: npm run check:names') => {
    writeFileSync(join(dir, '.github/workflows/ci.yml'), `on:\n${on}\njobs:\n${jobs}\n`);
    execFileSync('git', ['init', '-q'], { cwd: dir });
    execFileSync('git', ['add', '-A'], { cwd: dir });
    return reached(dir, { 'check:names': 'node names.mjs' }).names.has('check:names');
  };
  assert.equal(runs('  pull_request:'), true);
  assert.equal(runs('  pull_request:\n    branches: [main]'), true);
  assert.equal(runs('  pull_request:\n    branches:\n      - "**"'), true);
  assert.equal(runs('  pull_request:\n    paths: ["*.ts"]'), true);
  assert.equal(runs('  pull_request:\n    branches: [release]'), false);
  assert.equal(runs('  pull_request:\n    paths: ["nothing/**"]'), false);
  assert.equal(runs('  pull_request:\n    paths:\n      - nothing/**\n  push:\n    branches: [main]'), true);
  assert.equal(runs('  push:\n    branches:\n      - main # the default one'), true);
  assert.equal(runs('  push:\n    branches: ["[a-z]+"]'), true);
  for (const never of [
    '  pull_request:\n    types: [closed]',
    '  pull_request:\n    branches-ignore: ["**"]',
    '  pull_request:\n    paths: [LICENSE]',
    '  push:\n    tags: ["v*"]',
    '  pull_request: { branches: [release] }',
  ])
    assert.equal(runs(never), false, never);
});

test('F-173-T02: a list line that only points to pages is no rule', () => {
  const text =
    '- Editor: [layout](a.md) · [blocks](b.md)\n- [Terrain](t.md)\n- Read [the guide](g.md) first\n- Plain rule\n';
  assert.deepEqual(rulesOf(text), ['Read [the guide](g.md) first', 'Plain rule']);
});

test('F-173-T03: a job behind one that never runs, and a command behind the end, check nothing', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness-jobs-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, '.github/workflows'), { recursive: true });
  execFileSync('git', ['init', '-q'], { cwd: dir });
  const runs = (jobs) => {
    writeFileSync(join(dir, '.github/workflows/ci.yml'), `on: [pull_request]\njobs:\n${jobs}\n`);
    return reached(dir, { 'check:names': 'node names.mjs' }).names.has('check:names');
  };
  const first = (condition) => `  first:\n    ${condition}steps:\n      - run: npm ci\n`;
  const check = (head) => `  check:\n    ${head}\n    steps:\n      - run: npm run check:names`;
  assert.equal(runs(first('') + check('needs: first')), true);
  assert.equal(runs(first('if: false\n    ') + check('needs: first')), false);
  assert.equal(runs(first('if: false\n    ') + check('needs: [first]')), false);
  assert.equal(runs(first('if: false\n    ') + check('needs: first\n    if: always()')), true);
  assert.equal(runs('  check:\n    steps:\n      - run: |\n          exit 0\n          npm run check:names'), false);
});

test('F-173: what gets stricter, moves or is mended is not looser', () => {
  const audit = (dependencies) => side({ audit: { enforce: true, dependencies } });
  assert.deepEqual(looser(audit('warn'), audit('enforce')), []);
  assert.match(looser(audit('enforce'), audit('warn'))[0], /^audit\.dependencies/);
  const derived = (derivedRepositories) => side({ workItems: { derivedRepositories } });
  assert.deepEqual(looser(derived(['a']), derived(['a', 'b'])), []);
  assert.match(looser(derived(['a', 'b']), derived(['a']))[0], /^workItems\.derivedRepositories/);
  const listed = (name) => side({ conventions: { tokenFiles: [name], literalColours: ['b.ts', 'c.ts'] } });
  const here = (...gone) => ({ exists: (path) => !gone.includes(path) });
  assert.deepEqual(looser(listed('a.css'), { ...listed('theme.css'), ...here('a.css') }), [], 'the file moved');
  assert.match(looser(listed('a.css'), { ...listed('theme.css'), ...here() })[0], /^conventions\.tokenFiles theme/);
  const off = (name) => side({ off: { [name]: {} } });
  assert.match(looser(off('lint'), { ...off('check:names'), ...here('lint') })[0], /^off check:names/);
  assert.deepEqual(looser(side(), side({}, { 'check:words': 'x', lint: 'y' })), [], 'the script has another name');
});

test('F-173: a grown number, a wider allowance and a default nobody wrote are compared too', () => {
  assert.match(looser(side(), side({ coverage: { folders: ['src/'], baseline: 'docs/low.json' } }))[0], /baseline/);
  const plain = side({ coverage: { folders: ['src/'] } });
  assert.match(looser(plain, side({ coverage: { folders: ['src/'], baseline: 'docs/low.json' } }))[0], /baseline/);
  assert.match(looser(side(), side({ defaultBranch: 'nothing' }))[0], /^defaultBranch/);
  const days = (n) => side({ reviews: { token: { days: n }, skills: {} } });
  assert.match(looser(days(30), days(30000))[0], /^reviews\.token\.days/);
  assert.match(looser(side(), days(30000))[0], /^reviews\.token\.days/);
  assert.deepEqual(looser(days(30), days(7)), []);
  const allow = (count) => side({ private: { allow: [{ file: 'a.md', kind: 'e-mail address', count }] } });
  assert.match(looser(allow(1), allow(9))[0], /^private\.allow a\.md e-mail address/);
  assert.deepEqual(looser(allow(9), allow(1)), []);
  const pure = (may) => side({ conventions: { ...stamp.conventions, pureDirs: [['src/core/', may]] } });
  assert.match(looser(pure([]), pure(['src/app/']))[0], /^conventions\.pureDirs/);
});

test('F-173: the changed settings do not choose what they are compared with', () => {
  const has =
    (...refs) =>
    (...args) =>
      args[0] === 'symbolic-ref'
        ? { stdout: '' }
        : { status: refs.includes(args.at(-1).replace('^{commit}', '')) ? 0 : 1 };
  assert.equal(baseOf(has('origin/main'), 'nothing'), 'origin/main');
  assert.equal(baseOf(has('origin/main', 'origin/mine'), 'mine'), 'origin/main');
  assert.equal(baseOf(has('origin/develop'), 'develop'), 'origin/develop');
  assert.equal(baseOf(has(), 'main'), undefined);
});

test('F-173-T09: the proof is one that is there, and a mended old record needs none', () => {
  const record = (cited) =>
    `### B-024\n\n| Signal | Priority | Status | Effort |\n|---|---|---|---|\n| 🔵 | ◻️ P1 | Closed | small |\n\n| PR / evidence | ${cited} |\n`;
  const exists = (path) => path === 'test/a.test.mjs';
  const closed = (cited) => closedWithoutProof('', record(cited), exists).length;
  assert.equal(closed('Test: test/a.test.mjs. Review: fresh context, 2026-12-29'), 0);
  assert.equal(closed('Test: tools/not-here.mjs. Review: fresh context, 2026-12-29'), 1);
  assert.equal(closed('Test: test/a.test.mjs. Review: none'), 1);
  assert.equal(closed('No test: we will do it later maybe. Review: fresh context, 2026-12-29'), 1);
  assert.deepEqual(closedWithoutProof(record('PR mergd'), record('PR merged'), exists), []);
});

test('F-173-T02: a bold line that rules is a rule; a fact is none', () => {
  assert.equal(prose('**Agents must never rename a sketch.**\n', []).length, 1);
  assert.equal(prose('**What must be there**\n\n**Names**\n\nThis always works offline.\n', []).length, 1);
  assert.equal(prose('**Names**\n\nThis always works offline.\n', []).length, 0);
});

test('F-173-T05: "copied" names a file the harness has', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness-copied-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'tools'));
  const list = { version: '1.0.0', core: ['core/tools/x.mjs'], files: { 'core/tools/x.mjs': 'e3b0c44298fc1c14' } };
  writeFileSync(join(dir, 'tools/harness-files.json'), JSON.stringify(list));
  writeFileSync(join(dir, 'tools/x.mjs'), '');
  const says = (source) => changedCopies(dir, { version: '1.0.0', copied: { 'tools/x.mjs': source } }).join('\n');
  assert.equal(says('core/tools/x.mjs'), '');
  assert.match(says('core/tools/xx.mjs'), /the harness has no such file/);
});

// R2 of the review of #767: a moved pin is Dependabot's only when it is the commit that its version names on GitHub
test('F-173-T34: a newer pin of an action passes when GitHub says it is that version, and only then', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness-pins-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const env = { ...process.env, GIT_CONFIG_GLOBAL: join(dir, 'gitconfig') };
  // GitHub, as a folder of this test
  const remote = join(dir, 'github/actions/checkout');
  mkdirSync(remote, { recursive: true });
  const git = (...args) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], {
      cwd: remote,
      env: { ...env, GIT_CONFIG_GLOBAL: '/dev/null' },
      encoding: 'utf8',
    }).trim();
  git('init', '-q');
  const release = (...tag) => {
    git('commit', '-q', '--allow-empty', '-m', tag.join(' '));
    git('tag', ...tag);
    return git('rev-parse', 'HEAD');
  };
  const [old, newer, annotated] = [release('v4.1.0'), release('v4.2.0'), release('-a', 'v5.0.0', '-m', 'five')];
  const online = `[url "file://${join(dir, 'github')}/"]\n\tinsteadOf = https://github.com/\n`;
  writeFileSync(env.GIT_CONFIG_GLOBAL, online);
  const before = process.env.GIT_CONFIG_GLOBAL;
  process.env.GIT_CONFIG_GLOBAL = env.GIT_CONFIG_GLOBAL;
  t.after(() =>
    before === undefined ? delete process.env.GIT_CONFIG_GLOBAL : (process.env.GIT_CONFIG_GLOBAL = before),
  );

  const flow = (pin) => `on: push\njobs:\n  a:\n    steps:\n      - uses: actions/checkout@${pin}\n      - run: ls\n`;
  const source = 'core/.github/workflows/maintenance.yml';
  const known = flow(`${old} # v4.1.0`);
  mkdirSync(join(dir, 'tools'));
  writeFileSync(
    join(dir, 'tools/harness-files.json'),
    JSON.stringify({
      version: '1.0.0',
      core: [],
      files: { [source]: hashOf(known) },
      pinned: { [source]: hashOf(known, true) },
    }),
  );
  const says = (text) => {
    writeFileSync(join(dir, 'maintenance.yml'), text);
    return changedCopies(dir, { version: '1.0.0', copied: { 'maintenance.yml': source } }).join('\n');
  };
  assert.equal(says(known), '');
  assert.equal(says(flow(`${newer} # v4.2.0`)), '', 'what Dependabot writes');
  assert.equal(says(flow(`${annotated} # v5.0.0`)), '', 'a tag with a message of its own');
  const refused = [
    [flow(newer), /no version behind it/],
    [flow(`${newer} # latest`), /no version behind it/],
    [flow(`${newer} # v5.0.0`), /is not v5\.0\.0/],
    [flow(`${old} # v4.2.0`), /is not v4\.2\.0/],
    [flow(`${newer} # v9.9.9`), /has no version v9\.9\.9/],
    [flow('v5'), /was changed here/],
    [flow(`${newer} # v4.2.0`).replace('actions/checkout', 'actions/other'), /was changed here/],
    [flow(`${newer} # v4.2.0`).replace('run: ls', 'run: ls -a'), /was changed here/],
  ];
  for (const [text, why] of refused) assert.match(says(text), why, text);
  assert.match(says(flow(newer)), /Take the commit and its version from the action's releases/, 'what to do');
  // no answer is no yes
  writeFileSync(env.GIT_CONFIG_GLOBAL, online.replace('github/"', 'nobody/"'));
  assert.match(says(flow(`${newer} # v4.2.0`)), /GitHub gave no answer.*run it again/);
  assert.equal(says(known), '', 'an unchanged copy asks nobody');
});

test("F-173-T34: Dependabot settings of the project's own are there and keep the actions, and taking them is not looser", (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness-dependabot-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const f of ['tools', '.github']) mkdirSync(join(dir, f));
  const [path, source] = ['.github/dependabot.yml', 'core/.github/dependabot.yml'];
  writeFileSync(
    join(dir, 'tools/harness-files.json'),
    JSON.stringify({ version: '1.0.0', core: [source], files: { [source]: 'x' } }),
  );
  const own = { version: '1.0.0', adapted: { [path]: source } };
  const says = (text) => {
    if (text !== undefined) writeFileSync(join(dir, path), text);
    return changedCopies(dir, own).join('\n');
  };
  assert.match(says(), /dependabot\.yml.*github-actions/, 'absent');
  for (const text of [
    '',
    'version: 2\nupdates: []\n',
    '# package-ecosystem: github-actions\n',
    'updates:\n  - package-ecosystem: npm\n',
  ])
    assert.match(says(text), /dependabot\.yml.*github-actions/, text);
  assert.equal(
    says(
      'version: 2\nupdates:\n  - package-ecosystem: "github-actions"\n    directory: /\n  - package-ecosystem: npm\n',
    ),
    '',
  );
  const copied = side({ copied: { ...stamp.copied, [path]: source } });
  assert.deepEqual(looser(copied, side({ adapted: { [path]: source } })), []);
  assert.match(looser(copied, side())[0], /^copied \.github\/dependabot\.yml/);
});

test('F-173-T31: the merge check of the lander is taken away only by a decision', () => {
  const asks = (landing) => side({ landing });
  const url = 'http://127.0.0.1:9/may-merge';
  assert.match(looser(asks({ mergeCheck: url }), side())[0], /^landing\.mergeCheck: /);
  assert.match(looser(asks({ mergeCheck: url }), asks({ waitService: url }))[0], /^landing\.mergeCheck: /);
  assert.deepEqual(looser(asks({ mergeCheck: url }), asks({ mergeCheck: 'http://127.0.0.1:8/may-merge' })), []);
  assert.deepEqual(looser(side(), asks({ mergeCheck: url })), []);
  const loosened = { 'landing.mergeCheck': { reason: 'the service is gone now', decided: '2026-12-30, the owner' } };
  assert.deepEqual(looser(asks({ mergeCheck: url }), side({ loosened })), []);
});
