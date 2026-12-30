// F-119: documents made by tools/new.mjs pass the existing checks, and a hand-made wrong one still fails.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mkdtempSync,
  rmSync,
  readFileSync,
  writeFileSync,
  copyFileSync,
  mkdirSync,
  existsSync,
  readdirSync,
} from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { LIVE, writeRecords } from './fixture-records.mjs';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';

const repo = process.cwd();
// B-169: git's automatic gc and maintenance stay off in every git command this file runs, its tools' included (a
// background maintenance still writing in a copy's .git made its removal fail with ENOTEMPTY).
Object.assign(process.env, {
  GIT_CONFIG_COUNT: '2',
  GIT_CONFIG_KEY_0: 'gc.auto',
  GIT_CONFIG_VALUE_0: '0',
  GIT_CONFIG_KEY_1: 'maintenance.auto',
  GIT_CONFIG_VALUE_1: 'false',
});
// A copy of this repository's tracked files with the template's new.mjs, so the real checks run on it; its records are
// invented ones (F-164-T01).
// B-150: { areas: false } drops docs/areas.json, for tests of what new.mjs writes in a project that plans without areas.
function copy(t, { areas = true, git: useGit = true } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'harness new '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const f of execFileSync('git', ['ls-files'], { cwd: repo, encoding: 'utf8' }).split('\n').filter(Boolean)) {
    if (LIVE.test(f)) continue;
    mkdirSync(dirname(join(root, f)), { recursive: true });
    copyFileSync(join(repo, f), join(root, f));
  }
  writeRecords(root);
  copyFileSync(join(repo, 'core/tools/new.mjs'), join(root, 'tools/new.mjs'));
  if (!areas) rmSync(join(root, 'docs/areas.json'));
  // F-127-T03: this repository has migrated (categoryRequired); the fixture is a project that has not, and the
  // F-127-T01 test turns the setting on itself.
  const harness = JSON.parse(readFileSync(join(root, '.harness.json'), 'utf8'));
  delete harness.workItems.categoryRequired;
  writeFileSync(join(root, '.harness.json'), JSON.stringify(harness, null, 2) + '\n');
  const git = (...a) =>
    // No automatic gc or maintenance: a detached background gc still writing in .git fails the cleanup (ENOTEMPTY).
    execFileSync(
      'git',
      [
        '-c',
        'user.name=t',
        '-c',
        'user.email=t@example.invalid',
        '-c',
        'gc.auto=0',
        '-c',
        'maintenance.auto=false',
        ...a,
      ],
      { cwd: root },
    );
  if (useGit) {
    git('init', '-q');
    git('add', '-A');
    git('commit', '-qm', 'fixture');
  }
  // F-140-T01 (deliberate change): the ledger is no longer tracked; build it, as CI does before check:template.
  execFileSync(process.execPath, ['tools/work-items.mjs', 'build'], { cwd: root, stdio: 'pipe' });
  return root;
}
const node = (root, ...args) => spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8' });
function checks(root) {
  const build = node(root, 'tools/work-items.mjs', 'build');
  assert.equal(build.status, 0, build.stderr);
  return [node(root, 'tools/work-items.mjs', 'check'), node(root, 'tools/check-backlog.mjs')];
}
// A repository still on Markdown records: this one's records and steps removed, so no record is kept as JSON.
function markdownOnly(root) {
  for (const dir of ['docs/work/records', 'docs/work/tasks'])
    for (const f of readdirSync(join(root, dir))) if (/^[BF]-\d{3}/.test(f)) rmSync(join(root, dir, f));
  rmSync(join(root, 'docs/work/notes'), { recursive: true, force: true }); // B-189-T03: their note fragments too
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-qam', 'markdown only'], {
    cwd: root,
  });
}

test('new.mjs record and step write sources that pass check:work and check:backlog', (t) => {
  const root = copy(t, { areas: false });
  markdownOnly(root);
  const made = node(
    root,
    'tools/new.mjs',
    'record',
    'F',
    '--title',
    'An invented feature',
    '--issue',
    'Asked | twice',
    '--reproduce',
    'Run it.',
    '--check',
    'It works.',
    '--hours',
    '0.5',
  );
  assert.equal(made.status, 0, made.stderr);
  const id = /Wrote (F-\d{3}) and (F-\d{3}-T01)/.exec(made.stdout)?.[1];
  assert.ok(id, made.stdout);
  const second = node(
    root,
    'tools/new.mjs',
    'step',
    id,
    '--title',
    'Second step',
    '--acceptance',
    'Done',
    '--depends',
    `${id}-T01`,
  );
  assert.match(second.stdout, new RegExp(`Wrote ${id}-T02`));
  for (const r of checks(root)) assert.equal(r.status, 0, r.stdout + r.stderr);
  // Hand-made wrong: the escaped pipe written raw breaks the table, and the checks still catch it.
  const file = join(root, 'docs/work/records', id + '.md');
  writeFileSync(file, readFileSync(file, 'utf8').replace('Asked \\| twice', 'Asked | twice'));
  assert.notEqual(checks(root)[1].status, 0);
});

test('new.mjs keeps a backslash before a pipe inside its table cell (CodeQL js/incomplete-sanitization)', (t) => {
  const root = copy(t, { areas: false });
  markdownOnly(root);
  const made = node(
    root,
    'tools/new.mjs',
    'record',
    'F',
    '--title',
    'Backslash',
    '--issue',
    'Path a\\|b',
    '--reproduce',
    'r',
    '--check',
    'c',
    '--hours',
    '0.5',
  );
  assert.equal(made.status, 0, made.stderr);
  const id = /Wrote (F-\d{3})/.exec(made.stdout)?.[1];
  const row = readFileSync(join(root, 'docs/work/records', id + '.md'), 'utf8')
    .split('\n')
    .find((l) => l.startsWith('| **Issue** |'));
  // An escaped backslash, then an escaped pipe: the row keeps its two cells.
  assert.equal(row, '| **Issue** | Path a\\\\\\|b |');
  for (const r of checks(root)) assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('F-125-T05: once a repository keeps records as JSON, new.mjs record writes <ID>.json and its prose', (t) => {
  const root = copy(t, { areas: false });
  const made = node(
    root,
    'tools/new.mjs',
    'record',
    'B',
    '--title',
    'An invented bug',
    '--issue',
    'Asked | twice',
    '--reproduce',
    'Run it.',
    '--check',
    'It works.',
    '--priority',
    'P2',
    '--next',
    'look first',
    '--hours',
    '0.5',
  );
  assert.equal(made.status, 0, made.stderr);
  const id = /Wrote (B-\d{3})/.exec(made.stdout)?.[1];
  assert.ok(id, made.stdout);
  const dir = join(root, 'docs/work/records');
  const data = JSON.parse(readFileSync(join(dir, id + '.json'), 'utf8'));
  const today = new Date().toISOString().slice(0, 10);
  assert.deepEqual(data, {
    version: 1,
    id,
    kind: 'bug',
    title: 'An invented bug',
    priority: 'P2',
    opened: today,
    reviewed: today,
  });
  assert.equal(
    readFileSync(join(dir, id + '.md'), 'utf8'),
    `# ${id}\n\n## Issue\n\nAsked | twice\n\n## Reproduce\n\nRun it.\n\n## Check\n\nIt works.\n\n## Notes\n\n${today}: look first\n`,
  );
  for (const r of checks(root)) assert.equal(r.status, 0, r.stdout + r.stderr);
  // The owner's part of a JSON record comes from its steps, so a human cue is refused before anything is written.
  const before = readdirSync(dir).length;
  const human = node(
    root,
    'tools/new.mjs',
    'record',
    'F',
    '--title',
    't',
    '--issue',
    'i',
    '--reproduce',
    'r',
    '--check',
    'c',
    '--human',
    'Decision',
  );
  assert.equal(human.status, 1);
  assert.match(human.stderr, /ownerKind/);
  // Values that would break the prose are refused before anything is written; headings and line breaks are flattened.
  for (const [key, value] of [
    ['--issue', '| a | b |'],
    ['--check', 'Human action required: Decision'],
    ['--reproduce', 'see <details>'],
  ]) {
    const args = { '--issue': 'i', '--reproduce': 'r', '--check': 'c', [key]: value };
    const r = node(root, 'tools/new.mjs', 'record', 'F', '--title', 't', ...Object.entries(args).flat());
    assert.equal(r.status, 1, key);
  }
  assert.equal(readdirSync(dir).length, before);
  const flat = node(
    root,
    'tools/new.mjs',
    'record',
    'F',
    '--title',
    'Flat',
    '--issue',
    'one\n## Notes\ntwo',
    '--reproduce',
    'r',
    '--check',
    'c',
  );
  assert.equal(flat.status, 0, flat.stderr);
  const flatId = /Wrote (F-\d{3})/.exec(flat.stdout)?.[1];
  assert.match(readFileSync(join(dir, flatId + '.md'), 'utf8'), /## Issue\n\none ## Notes two\n/);
  // Hand-made wrong: a table in the prose is refused by check:work.
  writeFileSync(join(dir, id + '.md'), readFileSync(join(dir, id + '.md'), 'utf8') + '\n| a | b |\n');
  const refused = node(root, 'tools/work-items.mjs', 'check');
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr + refused.stdout, /prose holds a table/);
});

test('new.mjs refuses what the checks would refuse, before writing anything', (t) => {
  const root = copy(t);
  for (const args of [
    ['record', 'F', '--title', 'A | title', '--issue', 'i', '--reproduce', 'r', '--check', 'c'],
    ['record', 'F', '--title', 't', '--issue', 'i', '--reproduce', 'r', '--check', 'c', '--priority', 'P4'],
    ['record', 'F', '--title', 't', '--issue', 'i', '--reproduce', 'r', '--check', 'c', '--hours', '0.3'],
    ['record', 'F', '--title', 't', '--issue', 'i', '--reproduce', 'r'],
    ['step', 'F-999', '--title', 't', '--acceptance', 'a'],
  ])
    assert.equal(node(root, 'tools/new.mjs', ...args).status, 1, args.join(' '));
  assert.equal(execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }), '');
});

test('F-127-T01: new.mjs takes --category, checks it, and requires it once the project records categoryRequired', (t) => {
  const root = copy(t, { areas: false });
  const rec = (...more) =>
    node(
      root,
      'tools/new.mjs',
      'record',
      'F',
      '--title',
      'Invented',
      '--issue',
      'i',
      '--reproduce',
      'r',
      '--check',
      'c',
      ...more,
    );
  const made = rec('--category', 'docs');
  assert.equal(made.status, 0, made.stderr);
  const [, id, first] = /Wrote (F-\d{3}) and (F-\d{3}-T01)/.exec(made.stdout) ?? [];
  const read = (step) => JSON.parse(readFileSync(join(root, 'docs/work/tasks', step + '.json'), 'utf8'));
  assert.equal(read(first).category, 'docs');
  const next = node(
    root,
    'tools/new.mjs',
    'step',
    id,
    '--title',
    'Two',
    '--acceptance',
    'a',
    '--category',
    'owner-check',
  );
  assert.equal(next.status, 0, next.stderr);
  assert.equal(read(`${id}-T02`).category, 'owner-check');
  // Without --category the field stays absent; an unknown one is refused before anything is written.
  const plain = node(root, 'tools/new.mjs', 'step', id, '--title', 'Three', '--acceptance', 'a');
  assert.equal(plain.status, 0, plain.stderr);
  assert.equal(read(`${id}-T03`).category, undefined);
  const bad = node(root, 'tools/new.mjs', 'step', id, '--title', 'Four', '--acceptance', 'a', '--category', 'design');
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /--category is one of code, docs, research/);
  assert.equal(existsSync(join(root, 'docs/work/tasks', `${id}-T04.json`)), false);
  // Once the project records it has migrated, --category is required.
  const harness = join(root, '.harness.json');
  const h = JSON.parse(readFileSync(harness, 'utf8'));
  writeFileSync(harness, JSON.stringify({ ...h, workItems: { ...h.workItems, categoryRequired: true } }, null, 2));
  const missing = node(root, 'tools/new.mjs', 'step', id, '--title', 'Five', '--acceptance', 'a');
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /--category is required/);
  // The record path refuses too, before writing the record (review of harness#413).
  const before = readdirSync(join(root, 'docs/work/records')).length;
  for (const more of [[], ['--category', 'design']]) {
    const r = rec(...more);
    assert.equal(r.status, 1, more.join(' '));
    assert.match(r.stderr, /--category is (required|one of)/);
  }
  assert.equal(readdirSync(join(root, 'docs/work/records')).length, before);
});

test('new.mjs pr prints a signed description naming records and evidence; a hand-made one without them fails', async () => {
  const { pr, checkPrBody } = await import('../core/tools/new.mjs');
  const body = pr([
    '--ids',
    'F-001,F-001-T02',
    '--summary',
    'Adds one invented thing.',
    '--test',
    'tools/test-x.mjs',
    '--owner',
    '"yes" (2026-01-01)',
    '--agent',
    'Claude Code',
  ]);
  assert.deepEqual(checkPrBody(body), []);
  assert.match(body, /^Records: F-001, F-001-T02$/m);
  assert.match(body, /^🤖 Generated with Claude Code$/m);
  assert.equal(checkPrBody('Fixes the thing in this PR.\n').length, 4);
  assert.throws(() => pr(['--ids', 'F-1', '--summary', 's', '--test', 't', '--agent', 'a']), /--ids/);
  assert.throws(
    () => pr(['--ids', 'F-001', '--summary', 'Done in this PR', '--test', 't', '--agent', 'a']),
    /placeholder/,
  );
  assert.throws(() => pr(['--ids', 'F-001', '--summary', 's', '--agent', 'a']), /--test/);
});

test('new.mjs brief prints every standard sub-agent rule; a hand-made brief missing one fails', async () => {
  const { brief, checkBrief, BRIEF_RULES } = await import('../core/tools/new.mjs');
  const text = brief(['--repo', 'example/app', '--task', 'F-001-T01', '--land', 'yes']);
  assert.deepEqual(checkBrief(text), []);
  assert.match(text, /merge-when-green/);
  assert.match(brief(['--repo', 'example/app', '--task', 't']), /Stop at ready/);
  assert.equal(checkBrief(text.replace(BRIEF_RULES[1], '')).length, 1);
  assert.throws(() => brief(['--repo', 'r', '--task', 't', '--land', 'maybe']), /--land/);
  // B-163: whether it lands or stops at ready, the last rule says how its worktree is removed
  for (const land of ['yes', 'no']) {
    const rules = brief(['--repo', 'r', '--task', 't', '--land', land])
      .split('\n')
      .filter((l) => l.startsWith('- '));
    assert.match(rules.at(-1), /worktree/, land);
  }
});

test('new.mjs brief: an agent that stops at ready does not update its PR from main or rerun its checks (B-178)', async () => {
  const { brief, checkBrief } = await import('../core/tools/new.mjs');
  const text = brief(['--repo', 'example/app', '--task', 't']);
  const ready = text.split('\n').find((l) => l.startsWith('- Stop at ready'));
  assert.match(ready, /update it from `main`/);
  assert.match(ready, /rerun its checks/);
  // a hand-made brief with the old stop-at-ready line, which left the waiting rule out, fails
  const old =
    'Stop at ready: push, open the PR with its evidence and do not merge it; the lander merges it and removes your worktree when it is clean, so leave nothing uncommitted there and stop your processes in it.';
  assert.deepEqual(checkBrief(text.replace(ready, '- ' + old)), ['missing rule: land or stop at ready']);
});

test('F-147-T01: a lane frees its installs once pushed and its worktree once merged (brief and parallel-work.md)', async () => {
  const { brief, checkBrief, BRIEF_RULES } = await import('../core/tools/new.mjs');
  const text = brief(['--repo', 'example/app', '--task', 't']);
  const rule = BRIEF_RULES.find((r) => /node_modules/.test(r) && /pushed/.test(r));
  assert.ok(rule, 'the brief names freeing installs once pushed');
  for (const part of [/node_modules/, /\bdist\b/, /\.angular\/cache/, /merged/]) assert.match(rule, part);
  assert.ok(text.includes(rule));
  assert.deepEqual(checkBrief(text.replace(rule, '')), ['missing rule: ' + rule]);
  for (const doc of ['core/docs/agents/parallel-work.md', 'docs/agents/parallel-work.md']) {
    const body = readFileSync(join(repo, doc), 'utf8');
    assert.match(body, /## Free the lane's disk/, doc);
    const section = body.split("## Free the lane's disk")[1].split('\n## ')[0];
    for (const part of [/node_modules/, /\bdist\b/, /\.angular\/cache/, /committed and pushed/, /merged/])
      assert.match(section, part, doc);
  }
});

test('new.mjs decision writes a page with every section and indexes it; a hand-made page missing one fails', async (t) => {
  const { decision, checkDecision } = await import('../core/tools/new.mjs');
  const root = copy(t);
  const args = [
    '--subject',
    'invented-format',
    '--title',
    'Invented format',
    '--context',
    'F-001 needed one | format.',
    '--decision',
    'JSON.',
    '--by',
    'the owner',
    '--rejected',
    'YAML: one more parser.',
    '--rejected',
    'Markdown tables: pattern matching.',
  ];
  const { file } = decision(root, args, '2026-01-02');
  const text = readFileSync(file, 'utf8');
  assert.equal(file, join(root, 'docs/decisions/invented-format.md'));
  assert.deepEqual(checkDecision(text), []);
  assert.match(text, /^JSON\. Decided by the owner, 2026-01-02\.$/m);
  assert.match(text, /^- Markdown tables: pattern matching\.$/m);
  assert.match(
    readFileSync(join(root, 'docs/decisions/README.md'), 'utf8'),
    /^\| \[Invented format\]\(invented-format\.md\) \| 2026-01-02 \| Current \|$/m,
  );
  assert.throws(() => decision(root, args, '2026-01-02'), /exists/);
  assert.throws(() => decision(root, [...args.slice(0, 10)], '2026-01-02'), /--rejected/);
  assert.throws(() => decision(root, ['--subject', 'Not Kebab', ...args.slice(2)], '2026-01-02'), /--subject/);
  assert.deepEqual(checkDecision(text.replace(/## Rejected options[\s\S]*?(?=## Supersedes)/, '')), [
    'no Rejected options section',
  ]);
  assert.deepEqual(checkDecision(text.replace(' Decided by the owner, 2026-01-02.', '')), [
    'the Decision section does not say who decided and when (Decided by …, YYYY-MM-DD.)',
  ]);
});

test('new.mjs evaluation writes a dated report with setup, table, reading and sources; a hand-made wrong one fails', async (t) => {
  const { evaluation, checkEvaluation } = await import('../core/tools/new.mjs');
  const root = copy(t);
  const args = [
    '--subject',
    'invented-trial',
    '--title',
    'Invented trial (F-001-T01)',
    '--question',
    'Is the invented tool faster?',
    '--setup',
    'Three runs each on an invented machine.',
    '--columns',
    'Tool;Time',
    '--row',
    'old;4 s',
    '--row',
    'new | fast;2 s',
    '--reading',
    'New is twice as fast.',
    '--source',
    'https://example.invalid/tool',
  ];
  const { file } = evaluation(root, args, '2026-01-02');
  assert.equal(file, join(root, 'docs/evaluations/2026-01-02-invented-trial.md'));
  const text = readFileSync(file, 'utf8');
  assert.deepEqual(checkEvaluation(text), []);
  assert.match(text, /^# Invented trial \(F-001-T01\), 2026-01-02$/m);
  assert.match(text, /^\| new \\\| fast \| 2 s \|$/m);
  assert.throws(() => evaluation(root, args, '2026-01-02'), /exists/);
  assert.throws(() => evaluation(root, [...args.slice(0, 10), '--row', 'one;two;three', ...args.slice(12)]), /cells/);
  assert.deepEqual(checkEvaluation(text.replace(/## Sources[\s\S]*$/, '')), ['no Sources section']);
  assert.deepEqual(checkEvaluation(text.replace('| new \\| fast | 2 s |', '| new | fast | 2 s |')), [
    'a Results row has 3 cells, the header 2',
  ]);
});

test('new.mjs owner-check prints copy-paste steps, each naming its machine and its expected result', async () => {
  const { ownerCheck, checkOwnerCheck } = await import('../core/tools/new.mjs');
  const text = ownerCheck([
    '--title',
    'Check the invented service (F-001-T02)',
    '--on',
    'the Mac',
    '--run',
    'invented status',
    '--expect',
    'It prints "running".',
    '--on',
    'the phone',
    '--run',
    'Open the invented app.',
    '--expect',
    'The list shows one item.',
  ]);
  assert.deepEqual(checkOwnerCheck(text), []);
  assert.match(
    text,
    /^## 2\. On the phone\n\n```\nOpen the invented app\.\n```\n\nExpected: The list shows one item\.$/m,
  );
  const look = ownerCheck(['--title', 'Look', '--look', 'The invented page header.', '--expect', 'It is blue.']);
  assert.deepEqual(checkOwnerCheck(look), []);
  assert.throws(() => ownerCheck(['--title', 't', '--on', 'm', '--run', 'r']), /--expect/);
  assert.throws(() => ownerCheck(['--title', 't', '--on', 'm', '--run', 'a ``` b', '--expect', 'e']), /```/);
  assert.throws(() => ownerCheck(['--title', 't']), /--run|--look/);
  assert.deepEqual(checkOwnerCheck(text.replace('Expected: The list shows one item.', '')), [
    'step 2 has no Expected: line after its block',
  ]);
  assert.deepEqual(checkOwnerCheck('# Title\n\nRun it and see.\n'), ['no steps (## 1. On <machine>, or ## 1. Look)']);
});

test('new.mjs audit writes a dated report and manifest that fail check:audits until every area is filled', async (t) => {
  const { audit, checkAuditReport } = await import('../core/tools/new.mjs');
  const { auditStatus } = await import('../core/tools/check-audits.mjs');
  const root = copy(t);
  // review of #378 (deliberate change): `reviewed` is the actual review time (audit.md), given by the reviewer, never
  // the generation time
  const reviewed = '2026-01-02T10:30:00.000Z';
  const { report, manifest } = audit(root, [
    '--topic',
    'invented-review',
    '--baseline',
    'a'.repeat(40),
    '--areas',
    'code,tests',
    '--reviewed',
    reviewed,
  ]);
  const date = '2026-01-02';
  assert.equal(JSON.parse(readFileSync(manifest, 'utf8')).reviewed, reviewed);
  const base = ['--topic', 'later', '--baseline', 'a'.repeat(40)];
  assert.throws(() => audit(root, base), /--reviewed/);
  assert.throws(() => audit(root, [...base, '--reviewed', '2026-01-02']), /--reviewed/);
  assert.throws(() => audit(root, [...base, '--reviewed', '2999-01-01T00:00:00.000Z']), /--reviewed/);
  assert.equal(report, join(root, `docs/audits/${date}-invented-review.md`));
  assert.equal(manifest, join(root, `docs/audits/${date}-invented-review.audit.json`));
  // a skeleton claims no review: the existing check refuses it, and the report check lists what is left to write
  assert.throws(() => auditStatus(root), /Missing audit result\/evidence\/limits/);
  assert.match(checkAuditReport(readFileSync(report, 'utf8')).join('; '), /Findings is not written yet/);
  const row = JSON.parse(readFileSync(manifest, 'utf8'));
  assert.deepEqual(Object.keys(row.areas), ['code', 'tests']);
  assert.equal(row.kind, 'scoped');
  assert.deepEqual(row.findings, []); // F-134-T01: a list to fill in
  for (const a of Object.values(row.areas))
    Object.assign(a, { result: 'checked', evidence: 'Read it.', limits: 'None.' });
  writeFileSync(manifest, JSON.stringify(row, null, 2) + '\n');
  writeFileSync(report, readFileSync(report, 'utf8').replaceAll('_To write._', 'Written.'));
  assert.equal(auditStatus(root).areas.code.status !== 'missing', true);
  assert.deepEqual(checkAuditReport(readFileSync(report, 'utf8')), []);
  delete row.areas.tests.limits;
  writeFileSync(manifest, JSON.stringify(row));
  assert.throws(() => auditStatus(root), /tests/);
  assert.throws(() => audit(root, ['--topic', 'x', '--baseline', 'abc', '--reviewed', reviewed]), /--baseline/);
  assert.throws(
    () => audit(root, ['--topic', 'x', '--baseline', 'a'.repeat(40), '--areas', 'code,ui', '--reviewed', reviewed]),
    /--areas/,
  );
  assert.deepEqual(checkAuditReport('# Invented\n\n## Findings\n\nNone.\n').length, 8);
  // F-167-T01: the documentation area has its README result to fill in
  const docs = audit(root, ['--topic', 'docs', ...base.slice(2), '--areas', 'documentation', '--reviewed', reviewed]);
  assert.equal(JSON.parse(readFileSync(docs.manifest, 'utf8')).areas.documentation.readme, '');
});

test('new.mjs release bumps every version stamp and adds the dated CHANGELOG entry; check:template passes', async (t) => {
  const { release, checkRelease } = await import('../core/tools/new.mjs');
  const root = copy(t);
  const old = readFileSync(join(root, 'VERSION'), 'utf8').trim();
  const [major, minor] = old.split('.').map(Number);
  const next = `${major}.${minor + 1}.0`;
  // any active record of the copy: the repository's own records close over time
  const rec = readdirSync(join(root, 'docs/work/records'))
    .find((f) => /^F-\d+\.md$/.test(f))
    .slice(0, -3);
  // B-189-T03 (deliberate change, owner decision 2026-12-15): a record kept as JSON takes the line as a note fragment,
  // so its prose file is not edited.
  const proseFile = join(root, `docs/work/records/${rec}.md`);
  const prose = readFileSync(proseFile, 'utf8');
  release(
    root,
    ['--version', next, '--headline', 'An invented change', '--summary', 'Minor: an invented tool.', '--record', rec],
    '2099-01-02',
    '1200',
  );
  assert.equal(readFileSync(proseFile, 'utf8'), prose);
  assert.deepEqual(checkRelease(root), []);
  assert.match(
    readFileSync(join(root, 'CHANGELOG.md'), 'utf8'),
    new RegExp(
      `^## ${next}, 2099-01-02\\n\\n- \\*\\*An invented change\\*\\* \\(${rec}\\)\\. Minor: an invented tool\\.$`,
      'm',
    ),
  );
  assert.equal(JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8')).packages[''].version, next);
  assert.equal(
    readFileSync(
      join(root, `docs/work/notes/${rec}/2099-01-02-1200-release-${next.replaceAll('.', '-')}-prepared.md`),
      'utf8',
    ),
    `release ${next} prepared (VERSION, CHANGELOG).\n`,
  );
  const r = node(root, 'tools/check-template.mjs');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.throws(() => release(root, ['--version', old, '--headline', 'h', '--summary', 's']), /newer/);
  // hand-made wrong: VERSION moved without its CHANGELOG entry
  writeFileSync(join(root, 'VERSION'), `${major + 1}.0.0\n`);
  assert.match(checkRelease(root).join('; '), /newest CHANGELOG entry/);
});

test('new.mjs night prints a run script: wait, keep awake, clean up, fresh worktree, stages within the deadline, log', async (t) => {
  const { night, checkNight } = await import('../core/tools/new.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'harness night '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...a) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...a], { cwd: dir });
  mkdirSync(join(dir, 'origin'));
  writeFileSync(join(dir, 'origin/README.md'), 'invented\n');
  git('-C', 'origin', 'init', '-q', '-b', 'main');
  git('-C', 'origin', 'add', '.');
  git('-C', 'origin', 'commit', '-qm', 'fixture');
  git('clone', '-q', 'origin', 'app');
  const soon = new Date(Date.now() + 2 * 3600e3);
  const deadline = `${String(soon.getHours()).padStart(2, '0')}:${String(soon.getMinutes()).padStart(2, '0')}`;
  const script = night([
    '--name',
    'invented',
    '--repo',
    join(dir, 'app'),
    '--deadline',
    deadline,
    '--cleanup',
    `echo cleaned > '${join(dir, 'cleanup.txt')}'`,
    '--log',
    join(dir, 'night.log'),
    '--stage',
    'first',
    '--minutes',
    '1',
    '--run',
    `ls README.md > '${join(dir, 'first.txt')}'`,
    '--stage',
    'too long',
    '--minutes',
    '100000',
    '--run',
    `echo never > '${join(dir, 'never.txt')}'`,
  ]);
  assert.deepEqual(checkNight(script), []);
  writeFileSync(join(dir, 'run.sh'), script);
  const run = spawnSync('bash', [join(dir, 'run.sh')], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  const log = readFileSync(join(dir, 'night.log'), 'utf8');
  assert.equal(readFileSync(join(dir, 'cleanup.txt'), 'utf8'), 'cleaned\n');
  assert.equal(readFileSync(join(dir, 'first.txt'), 'utf8'), 'README.md\n');
  assert.match(log, /end first: exit 0/);
  assert.match(log, /skip too long: it cannot end before the deadline/);
  assert.equal(existsSync(join(dir, 'never.txt')), false);
  assert.throws(
    () =>
      night([
        '--name',
        'x',
        '--repo',
        'r',
        '--deadline',
        '25:00',
        '--cleanup',
        'c',
        '--stage',
        's',
        '--minutes',
        '1',
        '--run',
        'r',
      ]),
    /--deadline/,
  );
  assert.throws(
    () => night(['--name', 'x', '--repo', 'r', '--deadline', '07:00', '--cleanup', 'c', '--stage', 's', '--run', 'r']),
    /--minutes/,
  );
  // hand-made wrong: a stage run without the deadline guard
  assert.deepEqual(checkNight(script.replace(/^stage 'first' 1 /m, '')), [
    'a stage runs outside the stage function (no deadline check or log)',
  ]);
  assert.deepEqual(checkNight(script.replace(/^.*caffeinate.*$/gm, '')), [
    'no caffeinate (keeps the machine awake until the deadline)',
  ]);
});

test('new.mjs handoff prints what a stopping agent leaves, every list stated, none included', async () => {
  const { handoff, checkHandoff } = await import('../core/tools/new.mjs');
  const args = [
    '--repo',
    'example/app',
    '--task',
    'F-001-T02',
    '--base',
    'a'.repeat(40),
    '--worktree',
    '../app.worktrees/f001 (feat/f001)',
    '--pr',
    '#12 open, CI green, needs review',
    '--running',
    'none',
    '--checks',
    'npm test: 40 pass',
    '--next',
    'F-001-T03',
    '--blocker',
    'none',
    // review of #378 (deliberate change): every item task-context.md's handoff lists is required too
    '--branch',
    'feat/f001, clean (everything committed and pushed)',
    '--goal',
    'F-001-T02: the invented export (docs/work/tasks/F-001-T02.json); decision: JSON (docs/decisions/invented-format.md)',
    '--remaining',
    'CI on #12',
    '--claims',
    'none',
    '--limits',
    'invented data only; no paid model runs',
  ];
  const text = handoff(args, '2026-01-02');
  assert.match(text, /^Branch and uncommitted changes:\n- feat\/f001, clean/m);
  assert.match(text, /^Goal, acceptance and accepted decisions \(with source links\):\n- F-001-T02/m);
  assert.match(text, /^Remaining checks:\n- CI on #12$/m);
  assert.match(text, /^Claims, leases, pending approvals and uncertain external effects:\n- none$/m);
  assert.match(text, /^Privacy and cost limits:\n- invented data only/m);
  for (const k of ['--branch', '--goal', '--remaining', '--claims', '--limits']) {
    const i = args.indexOf(k);
    assert.throws(() => handoff([...args.slice(0, i), ...args.slice(i + 2)]), new RegExp(k));
  }
  assert.deepEqual(checkHandoff(text), []);
  assert.match(text, /^Open PRs:\n- #12 open, CI green, needs review$/m);
  assert.match(text, /^Running \(landers, servers, watchers\):\n- none$/m);
  assert.throws(() => handoff(args.filter((_, i) => i < 16 || i > 17)), /--blocker/);
  assert.deepEqual(checkHandoff(text.replace(/^Open PRs:\n- .*\n/m, '')), ['no Open PRs list']);
});

test('new.mjs release validates every input before it writes: a record without its evidence line changes nothing', async (t) => {
  const { release } = await import('../core/tools/new.mjs');
  const root = copy(t);
  writeFileSync(join(root, 'docs/work/records/F-998.md'), '### F-998\n\n**Invented**\n\nNo evidence line.\n');
  const files = ['VERSION', 'CHANGELOG.md', 'package.json', 'package-lock.json', '.harness.json'];
  const before = files.map((f) => readFileSync(join(root, f), 'utf8'));
  const [major] = before[0].trim().split('.').map(Number);
  assert.throws(
    () => release(root, ['--version', `${major + 1}.0.0`, '--headline', 'h', '--summary', 's', '--record', 'F-998']),
    /Next action \/ closure evidence/,
  );
  assert.throws(
    () => release(root, ['--version', `${major + 1}.0.0`, '--headline', ' ', '--summary', 's']),
    /--headline/,
  );
  assert.deepEqual(
    files.map((f) => readFileSync(join(root, f), 'utf8')),
    before,
  );
});

test('checkOwnerCheck: every numbered step needs its Expected line, whatever its heading; tagged fences count', async () => {
  const { checkOwnerCheck } = await import('../core/tools/new.mjs');
  const page = (steps) => `# Invented check\n\n${steps.join('\n\n')}\n`;
  const ok = '## 1. On the Mac\n\n```bash\ninvented status\n```\n\nExpected: It prints "running".';
  assert.deepEqual(checkOwnerCheck(page([ok])), []);
  assert.deepEqual(checkOwnerCheck(page([ok, '## 2. Restart the invented service\n\nRun it again.'])), [
    'step 2 has no Expected: line after its block',
  ]);
});

// F-129-T02: writing a step shows its nearest open steps to read, and how to settle one that repeats it.
test('new.mjs step shows the nearest open steps it may repeat', (t) => {
  const root = copy(t, { areas: false });
  copyFileSync(join(repo, 'core/tools/overlap.mjs'), join(root, 'tools/overlap.mjs'));
  const first = node(
    root,
    'tools/new.mjs',
    'record',
    'F',
    '--title',
    'Invented tile for every view',
    '--issue',
    'Each view draws its own box',
    '--reproduce',
    'Open two views.',
    '--check',
    'One tile everywhere.',
    '--hours',
    '1',
  );
  assert.equal(first.status, 0, first.stderr);
  const parent = /Wrote (F-\d{3})/.exec(first.stdout)[1];
  const made = node(
    root,
    'tools/new.mjs',
    'step',
    parent,
    '--title',
    'Invented tile drawn in every view',
    '--acceptance',
    'Every view draws the invented tile',
    '--hours',
    '1',
  );
  assert.equal(made.status, 0, made.stderr);
  assert.match(
    made.stdout,
    new RegExp(
      `Nearest open steps to read \\(a relates note settles one this repeats\\):\\n {2}${parent}-T01 {2}\\d\\.\\d\\d {2}`,
    ),
  );
});

// F-173-T21: a new step or record shows the scripts and skills that may already do it, before another is written.
test('new.mjs names the existing scripts and skills a new step may repeat', async (t) => {
  const { existingTools } = await import('./new.mjs');
  const root = mkdtempSync(join(tmpdir(), 'existing-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'tools'));
  mkdirSync(join(root, '.claude/skills/tidy'), { recursive: true });
  writeFileSync(join(root, 'package.json'), JSON.stringify({ scripts: { 'check:names': 'node tools/names.mjs' } }));
  writeFileSync(join(root, 'tools/names.mjs'), '// Rename every invented widget to its sorted name.\n');
  writeFileSync(join(root, 'tools/test-names.mjs'), '// Rename widget tests.\n');
  writeFileSync(
    join(root, '.claude/skills/tidy/SKILL.md'),
    '---\nname: tidy\ndescription: Rename invented widget files by hand.\n---\n',
  );
  const names = (text) => existingTools(root, text).map((x) => x.name);
  assert.deepEqual(names('Rename the invented widget names').sort(), [
    '.claude/skills/tidy/SKILL.md',
    'tools/names.mjs',
  ]);
  assert.deepEqual(names('Publish the release notes'), [], 'one shared word is no match');
});

// B-153-T01: the reviewed backlog-views publisher allows a pinned action's commit to change (a Dependabot bump), and
// still refuses any other change to its text; the immutable-action check still wants a full commit.
test('B-153: check-template accepts a pinned action bump in the publisher, not another change', (t) => {
  const root = copy(t);
  const file = join(root, 'core/.github/workflows/backlog-views.yml');
  const reviewed = readFileSync(file, 'utf8');
  const pin = /actions\/setup-node@([0-9a-f]{40}) # v[\d.]+/;
  assert.match(reviewed, pin);
  const bumped = reviewed.replaceAll(new RegExp(pin, 'g'), `actions/setup-node@${'a'.repeat(40)} # v9.9.9`);
  writeFileSync(file, bumped);
  // F-140-T01 (deliberate change): this repository copies the publisher too, so a bump reaches its copy as well.
  writeFileSync(join(root, '.github/workflows/backlog-views.yml'), bumped);
  let r = node(root, 'tools/check-template.mjs');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  writeFileSync(file, reviewed.replace('work-items.mjs publish', 'work-items.mjs publish --force'));
  r = node(root, 'tools/check-template.mjs');
  assert.match(r.stdout + r.stderr, /must be exactly the reviewed backlog-views publisher/);
  writeFileSync(file, reviewed.replace(pin, 'actions/setup-node@v7'));
  r = node(root, 'tools/check-template.mjs');
  assert.notEqual(r.status, 0, 'a tag instead of a commit still fails');
  writeFileSync(file, reviewed.replace(pin, `evil/setup-node@${'a'.repeat(40)} # v7.2.0`));
  r = node(root, 'tools/check-template.mjs');
  assert.match(
    r.stdout + r.stderr,
    /must be exactly the reviewed backlog-views publisher/,
    'another action still fails',
  );
});

// F-140-T01 (review): with built views a fresh clone has no ledger and an old checkout a stale one; check-template
// builds it first, as check-backlog does, so the links it checks are those of a fresh build.
test('F-140-T01: check-template builds the ledger first: a fresh clone passes and a stale ledger is replaced', (t) => {
  const root = copy(t);
  rmSync(join(root, 'docs/BACKLOG.md')); // a fresh clone has no ledger
  let r = node(root, 'tools/check-template.mjs');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  writeFileSync(join(root, 'docs/BACKLOG.md'), 'Stale [ledger](no-such-page.md)\n');
  r = node(root, 'tools/check-template.mjs');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.doesNotMatch(readFileSync(join(root, 'docs/BACKLOG.md'), 'utf8'), /Stale/);
});

// B-166: a copy with a record of its own (and its T01), written by new.mjs and committed, so no test reads this
// repository's open records, which a closing sweep archives.
function seeded(t) {
  const root = copy(t);
  const r = withEnv(
    root,
    ghBin(root, []),
    'tools/new.mjs',
    'record',
    'B',
    '--title',
    'fixture record',
    '--issue',
    'i',
    '--reproduce',
    'r',
    '--check',
    'c',
    '--area',
    'templates-and-rules',
  );
  assert.equal(r.status, 0, r.stdout + r.stderr);
  execFileSync('git', ['add', '-A'], { cwd: root });
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-qm', 'seed'], {
    cwd: root,
  });
  return { root, id: r.stdout.match(/\b(B-\d{3})-T01\b/)[1] };
}

test('B-147: new.mjs refuses a 100th step, names the way on and writes nothing', (t) => {
  const { root, id } = seeded(t);
  const last = JSON.parse(readFileSync(join(root, `docs/work/tasks/${id}-T01.json`), 'utf8'));
  writeFileSync(
    join(root, `docs/work/tasks/${id}-T99.json`),
    JSON.stringify({ ...last, id: `${id}-T99` }, null, 2) + '\n',
  );
  execFileSync('git', ['add', '-A'], { cwd: root });
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-qm', 'T99'], {
    cwd: root,
  });
  const r = node(root, 'tools/new.mjs', 'step', id, '--title', 'one more', '--acceptance', 'a');
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, new RegExp(`${id} has used its 99 step numbers.*new record.*node tools/new\\.mjs record`));
  assert.equal(execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }), '');
});

// B-150: a step's area lives in its task file; new.mjs takes --area, inherits the record's, refuses a wrong or missing one.
test('B-150: new.mjs takes --area, a step inherits its record area, a wrong or missing one is refused', (t) => {
  const { root, id } = seeded(t);
  const task = (id) => JSON.parse(readFileSync(join(root, `docs/work/tasks/${id}.json`), 'utf8'));
  const clean = () => assert.equal(execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }), '');
  const add = (...args) => node(root, 'tools/new.mjs', ...args);
  let r = add('step', id, '--title', 'x', '--acceptance', 'a', '--area', 'nowhere');
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /--area is one of docs\/areas\.json's areas: .*one-version, .*templates-and-rules/);
  clean();
  r = add('record', 'B', '--title', 'x', '--issue', 'i', '--reproduce', 'r', '--check', 'c');
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /--area is required.*one-version, /);
  clean();
  r = add('step', id, '--title', 'inherits', '--acceptance', 'a');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.deepEqual(task(`${id}-T02`).areas, ['templates-and-rules']);
  r = add('step', id, '--title', 'given', '--acceptance', 'a', '--area', 'agent-speed');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.deepEqual(task(`${id}-T03`).areas, ['agent-speed']);
  r = add('record', 'B', '--title', 'y', '--issue', 'i', '--reproduce', 'r', '--check', 'c', '--area', 'one-version');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const made = r.stdout.match(/([BF]-\d{3}-T01)/)[1];
  assert.deepEqual(task(made).areas, ['one-version']);
  const bare = task(`${id}-T01`);
  delete bare.areas;
  bare.status = 'planned'; // an open step
  writeFileSync(join(root, `docs/work/tasks/${id}-T01.json`), JSON.stringify(bare, null, 2) + '\n');
  for (const step of [`${id}-T02`, `${id}-T03`]) rmSync(join(root, `docs/work/tasks/${step}.json`));
  r = add('step', id, '--title', 'none', '--acceptance', 'a');
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /--area is required.*templates-and-rules/);
  r = node(root, 'tools/check-backlog.mjs');
  assert.match(r.stdout, new RegExp(`${id}-T01: an open step with no area`));
});

// B-162: a fake gh whose `pr list` prints the given open PRs (number and changed files); null: gh does not answer.
function ghBin(root, prs) {
  const bin = join(root, '.fake-bin');
  mkdirSync(bin, { recursive: true });
  writeFileSync(
    join(bin, 'gh'),
    `#!${process.execPath}\nconst a = process.argv.slice(2);\nif (${prs === null} || a[0] !== 'pr' || a[1] !== 'list') process.exit(1);\nprocess.stdout.write(${JSON.stringify(JSON.stringify(prs ?? []))});\n`,
    { mode: 0o755 },
  );
  return { ...process.env, PATH: `${bin}:${process.env.PATH}` };
}
const withEnv = (root, env, ...args) => spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', env });
// B-183: what nextId counts locally: record and step files, and archive and BACKLOG.md headings.
const highest = (root, kind) => {
  const names = ['docs/work/records', 'docs/work/tasks'].flatMap((d) => readdirSync(join(root, d)));
  const texts = [join(root, 'docs/BACKLOG.md')];
  for (const f of readdirSync(join(root, 'docs/archive')))
    if (f.endsWith('.md')) texts.push(join(root, 'docs/archive', f));
  for (const p of texts)
    if (existsSync(p)) for (const m of readFileSync(p, 'utf8').matchAll(/^#{2,4} ([BF]-\d{3})\b/gm)) names.push(m[1]);
  return Math.max(...names.filter((f) => f.startsWith(kind + '-')).map((f) => Number(f.slice(2, 5))));
};

// B-183: once the newest records are archived, the helper must still name the number new.mjs counts from.
test('B-183: highest() counts archived records and their steps as new.mjs does', (t) => {
  const root = copy(t);
  const top = highest(root, 'B');
  const id = `B-${String(top).padStart(3, '0')}`;
  for (const f of readdirSync(join(root, 'docs/work/records')))
    if (f.startsWith('B-') && Number(f.slice(2, 5)) === top) rmSync(join(root, 'docs/work/records', f));
  writeFileSync(join(root, 'docs/work/tasks', `${id}-T01.json`), '{}\n');
  assert.equal(highest(root, 'B'), top);
});

test('B-162: new.mjs skips the record and step IDs that open PRs already add', (t) => {
  const { root, id: rec } = seeded(t);
  const n = highest(root, 'B');
  const id = (k) => `B-${String(k).padStart(3, '0')}`;
  const steps = readdirSync(join(root, 'docs/work/tasks')).filter((f) => f.startsWith(rec + '-T')).length;
  const step = (k) => `${rec}-T${String(k).padStart(2, '0')}`;
  const env = ghBin(root, [
    {
      number: 7,
      files: [{ path: `docs/work/records/${id(n + 1)}.md` }, { path: `docs/work/tasks/${id(n + 1)}-T01.json` }],
    },
    {
      number: 8,
      files: [{ path: `docs/work/tasks/${id(n + 2)}-T01.json` }, { path: `docs/work/tasks/${step(steps + 1)}.json` }],
    },
    { number: 9, files: [{ path: 'README.md' }] },
  ]);
  let r = withEnv(
    root,
    env,
    'tools/new.mjs',
    'record',
    'B',
    '--title',
    'x',
    '--issue',
    'i',
    '--reproduce',
    'r',
    '--check',
    'c',
    '--area',
    'one-version',
  );
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(existsSync(join(root, `docs/work/tasks/${id(n + 3)}-T01.json`)), r.stdout);
  r = withEnv(root, env, 'tools/new.mjs', 'step', rec, '--title', 'next', '--acceptance', 'a');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(existsSync(join(root, `docs/work/tasks/${step(steps + 2)}.json`)), r.stdout);
  assert.ok(!existsSync(join(root, `docs/work/tasks/${step(steps + 1)}.json`)));
  assert.doesNotMatch(r.stderr, /could not check open PRs/);
});

// B-193: a name whose three characters after the prefix are not a number (F-12a.md) is skipped, as the coordinator's
// reserve_id does; it never turns the next ID into F-NaN.
test('B-193: new.mjs skips record names that are not numbered and writes the next number', (t) => {
  const root = copy(t);
  const n = highest(root, 'F');
  writeFileSync(join(root, 'docs/work/records/F-12a.md'), '# F-12a\n');
  const r = withEnv(
    root,
    ghBin(root, []),
    'tools/new.mjs',
    'record',
    'F',
    '--title',
    'x',
    '--issue',
    'i',
    '--reproduce',
    'r',
    '--check',
    'c',
    '--area',
    'one-version',
  );
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const next = `F-${String(n + 1).padStart(3, '0')}`;
  assert.match(r.stdout, new RegExp(`Wrote ${next} and ${next}-T01`));
  assert.ok(!existsSync(join(root, 'docs/work/records/F-NaN.md')));
});

test('B-162: without an answer from gh, new.mjs writes the next ID on the branch and says it could not check open PRs', (t) => {
  const root = copy(t);
  const n = highest(root, 'B');
  const r = withEnv(
    root,
    ghBin(root, null),
    'tools/new.mjs',
    'record',
    'B',
    '--title',
    'x',
    '--issue',
    'i',
    '--reproduce',
    'r',
    '--check',
    'c',
    '--area',
    'one-version',
  );
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(existsSync(join(root, `docs/work/tasks/B-${String(n + 1).padStart(3, '0')}-T01.json`)), r.stdout);
  assert.match(r.stderr, /could not check open PRs/);
});

test('B-162: check:work fails a branch whose new ID was added on main since it started', (t) => {
  const root = copy(t);
  const env = ghBin(root, []);
  const git = (...a) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'gc.auto=0', ...a], {
      cwd: root,
      encoding: 'utf8',
    });
  const add = (title) =>
    withEnv(
      root,
      env,
      'tools/new.mjs',
      'record',
      'B',
      '--title',
      title,
      '--issue',
      'i',
      '--reproduce',
      'r',
      '--check',
      'c',
      '--area',
      'one-version',
    );
  const start = git('rev-parse', 'HEAD').trim();
  // main gets the next record from another branch, then this branch, started before it, writes the same ID.
  // B-167 (deliberate change): new.mjs reads origin's records, so the branch writes its ID before origin has main's.
  assert.equal(add('on main').status, 0);
  git('add', '-A');
  git('commit', '-qm', 'main adds a record');
  const mainHead = git('rev-parse', 'HEAD').trim();
  git('checkout', '-q', '-b', 'work', start);
  const r = add('on the branch');
  assert.equal(r.status, 0, r.stderr);
  const id = r.stdout.match(/\b(B-\d{3})-T01\b/)[1];
  git('add', '-A');
  git('commit', '-qm', 'branch adds a record');
  git('update-ref', 'refs/remotes/origin/main', mainHead);
  const check = node(root, 'tools/work-items.mjs', 'check');
  assert.notEqual(check.status, 0, check.stdout);
  assert.match(check.stderr, new RegExp(`${id}.*already on origin/main`));
  // A branch started at the same point whose new record takes a unique ID passes that check: gh names main's
  // record as an open PR's, so new.mjs skips its number.
  git('checkout', '-q', '-b', 'unique', start);
  const other = withEnv(
    root,
    ghBin(root, [
      {
        number: 5,
        files: [`${id}.md`, `${id}.json`, `${id}-T01.json`].map((f) => ({
          path: `docs/work/${f.includes('-T') ? 'tasks' : 'records'}/${f}`,
        })),
      },
    ]),
    'tools/new.mjs',
    'record',
    'B',
    '--title',
    'unique',
    '--issue',
    'i',
    '--reproduce',
    'r',
    '--check',
    'c',
    '--area',
    'one-version',
  );
  assert.equal(other.status, 0, other.stderr);
  assert.doesNotMatch(other.stdout, new RegExp(`\\b${id}-T01\\b`));
  git('add', '-A');
  git('commit', '-qm', 'branch adds a record with a unique ID');
  const ok = node(root, 'tools/work-items.mjs', 'check');
  assert.doesNotMatch(ok.stderr, /already on origin\/main/);
  assert.equal(ok.status, 0, ok.stderr);
});

// B-167: new.mjs also numbers after origin's records, and check:work names another open PR that adds the same ID.
const fixtureGit =
  (root) =>
  (...a) =>
    execFileSync(
      'git',
      [
        '-c',
        'user.name=t',
        '-c',
        'user.email=t@example.invalid',
        '-c',
        'gc.auto=0',
        '-c',
        'maintenance.auto=false',
        ...a,
      ],
      {
        cwd: root,
        encoding: 'utf8',
      },
    );
const addRecord = (root, env, title) =>
  withEnv(
    root,
    env,
    'tools/new.mjs',
    'record',
    'B',
    '--title',
    title,
    '--issue',
    'i',
    '--reproduce',
    'r',
    '--check',
    'c',
    '--area',
    'one-version',
  );
const madeId = (r) => r.stdout.match(/\b(B-\d{3})-T01\b/)[1];

test('B-167: new.mjs takes the next number after the records on origin, not only on the branch', (t) => {
  const root = copy(t);
  const git = fixtureGit(root);
  const env = ghBin(root, []);
  const start = git('rev-parse', 'HEAD').trim();
  const onMain = addRecord(root, env, 'on main');
  assert.equal(onMain.status, 0, onMain.stderr);
  git('add', '-A');
  git('commit', '-qm', 'main adds a record');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  git('checkout', '-q', '-b', 'behind', start);
  const r = addRecord(root, env, 'on a branch behind main');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(Number(madeId(r).slice(2)), Number(madeId(onMain).slice(2)) + 1, r.stdout);
});

test('B-167: check:work fails when another open PR adds a record or step this branch adds, naming it', (t) => {
  const root = copy(t);
  const git = fixtureGit(root);
  // a CI run of this repository has its own event: the fixture's runs are not that PR
  const outsideCi = (prs) => ({ ...ghBin(root, prs), GITHUB_EVENT_PATH: '' });
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  git('checkout', '-q', '-b', 'work');
  const r = addRecord(root, ghBin(root, []), 'on the branch');
  assert.equal(r.status, 0, r.stderr);
  const id = madeId(r);
  git('add', '-A');
  git('commit', '-qm', 'branch adds a record');
  const files = [{ path: `docs/work/records/${id}.md` }, { path: `docs/work/tasks/${id}-T01.json` }];
  // another PR adds the same ID: refused, naming it
  let check = withEnv(root, outsideCi([{ number: 5, headRefName: 'other', files }]), 'tools/work-items.mjs', 'check');
  assert.notEqual(check.status, 0, check.stdout);
  assert.match(check.stderr, new RegExp(`${id}.*also added by open PR #5`));
  // this branch's own PR is no clash
  check = withEnv(root, outsideCi([{ number: 6, headRefName: 'work', files }]), 'tools/work-items.mjs', 'check');
  assert.equal(check.status, 0, check.stderr);
  // review of B-167: a merge train holds its members' records, so a train never clashes with its members
  check = withEnv(root, outsideCi([{ number: 9, headRefName: 'train/5-6', files }]), 'tools/work-items.mjs', 'check');
  assert.equal(check.status, 0, check.stderr);
  git('checkout', '-q', '-b', 'train/5-6');
  check = withEnv(root, outsideCi([{ number: 5, headRefName: 'other', files }]), 'tools/work-items.mjs', 'check');
  assert.equal(check.status, 0, check.stderr);
  git('checkout', '-q', 'work');
  // in CI, the PR of the event is this branch's own, whatever the checked-out ref
  const event = join(root, '.event.json');
  writeFileSync(event, JSON.stringify({ pull_request: { number: 6 } }));
  git('checkout', '-q', '--detach');
  check = withEnv(
    root,
    { ...ghBin(root, [{ number: 6, headRefName: 'work', files }]), GITHUB_EVENT_PATH: event },
    'tools/work-items.mjs',
    'check',
  );
  assert.equal(check.status, 0, check.stderr);
});

// B-196: a PR stacked on another PR's branch carries that branch's records; the PRs it stacks on (its base, that
// base's base) are no clash, an unrelated PR adding the same ID still is.
test('B-196: check:work exempts the records a stacked PR inherits from the PRs it stacks on, not an unrelated PR', (t) => {
  const root = copy(t);
  const git = fixtureGit(root);
  const outsideCi = (prs) => ({ ...ghBin(root, prs), GITHUB_EVENT_PATH: '' });
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  git('checkout', '-q', '-b', 'base');
  const r = addRecord(root, ghBin(root, []), 'on the base branch');
  assert.equal(r.status, 0, r.stderr);
  const id = madeId(r);
  git('add', '-A');
  git('commit', '-qm', 'base adds a record');
  git('checkout', '-q', '-b', 'stacked');
  const files = [{ path: `docs/work/records/${id}.md` }, { path: `docs/work/tasks/${id}-T01.json` }];
  const mine = { number: 6, headRefName: 'stacked', baseRefName: 'base', files: [] };
  const basePr = { number: 5, headRefName: 'base', baseRefName: 'main', files };
  let check = withEnv(root, outsideCi([mine, basePr]), 'tools/work-items.mjs', 'check');
  assert.equal(check.status, 0, check.stderr);
  // two levels: stacked on mid, mid on base
  const two = [
    { ...mine, baseRefName: 'mid' },
    { number: 7, headRefName: 'mid', baseRefName: 'base', files: [] },
    basePr,
  ];
  check = withEnv(root, outsideCi(two), 'tools/work-items.mjs', 'check');
  assert.equal(check.status, 0, check.stderr);
  // in CI the event names the base branch
  const event = join(root, '.event.json');
  writeFileSync(event, JSON.stringify({ pull_request: { number: 6, base: { ref: 'base' } } }));
  check = withEnv(root, { ...ghBin(root, [basePr]), GITHUB_EVENT_PATH: event }, 'tools/work-items.mjs', 'check');
  assert.equal(check.status, 0, check.stderr);
  // an unrelated PR that adds the same ID still clashes
  check = withEnv(
    root,
    outsideCi([mine, basePr, { number: 8, headRefName: 'other', baseRefName: 'main', files }]),
    'tools/work-items.mjs',
    'check',
  );
  assert.notEqual(check.status, 0, check.stdout);
  assert.match(check.stderr, new RegExp(`${id}.*also added by open PR #8`));
  assert.doesNotMatch(check.stderr, /open PR #5/);
  // review of B-196: a PR based on main stacks on nothing; a fork PR whose head is the fork's main is still compared
  check = withEnv(
    root,
    outsideCi([
      { ...mine, baseRefName: 'main' },
      { number: 9, headRefName: 'main', baseRefName: 'main', isCrossRepository: true, files },
    ]),
    'tools/work-items.mjs',
    'check',
  );
  assert.notEqual(check.status, 0, check.stdout);
  assert.match(check.stderr, new RegExp(`${id}.*also added by open PR #9`));
});

// B-217: a PR whose commits contain another PR's head carries that PR's records: no clash, whatever its base.
test("B-217: check:work exempts a PR whose head is in this branch's history, not an unrelated one", (t) => {
  const root = copy(t);
  const git = fixtureGit(root);
  const outsideCi = (prs) => ({ ...ghBin(root, prs), GITHUB_EVENT_PATH: '' });
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  git('checkout', '-q', '-b', 'a');
  const r = addRecord(root, ghBin(root, []), 'on the first branch');
  assert.equal(r.status, 0, r.stderr);
  const id = madeId(r);
  git('add', '-A');
  git('commit', '-qm', 'a adds a record');
  const headA = git('rev-parse', 'HEAD').trim();
  git('checkout', '-q', '-b', 'b');
  git('commit', '-q', '--allow-empty', '-m', 'b goes on');
  git('checkout', '-q', '-b', 'side', 'refs/remotes/origin/main');
  git('commit', '-q', '--allow-empty', '-m', 'an unrelated commit');
  const headSide = git('rev-parse', 'HEAD').trim();
  git('checkout', '-q', 'b');
  const files = [{ path: `docs/work/records/${id}.md` }, { path: `docs/work/tasks/${id}-T01.json` }];
  const mine = { number: 6, headRefName: 'b', baseRefName: 'main', files: [] };
  const prA = { number: 5, headRefName: 'a', baseRefName: 'main', files };
  // A's head is in B's commits: no clash, though B is not based on A's branch
  let check = withEnv(root, outsideCi([mine, { ...prA, headRefOid: headA }]), 'tools/work-items.mjs', 'check');
  assert.equal(check.status, 0, check.stderr);
  // a head that is not in B's commits: two PRs that add the same ID on their own still clash
  check = withEnv(root, outsideCi([mine, { ...prA, headRefOid: headSide }]), 'tools/work-items.mjs', 'check');
  assert.notEqual(check.status, 0, check.stdout);
  assert.match(check.stderr, new RegExp(`${id}.*also added by open PR #5`));
  // a head git does not have here keeps the clash and says how to stack the later PR instead of renumbering
  check = withEnv(root, outsideCi([mine, { ...prA, headRefOid: '1'.repeat(40) }]), 'tools/work-items.mjs', 'check');
  assert.notEqual(check.status, 0, check.stdout);
  assert.match(check.stderr, new RegExp(`${id}.*also added by open PR #5`));
  assert.match(check.stderr, /set the later PR's base to the earlier PR's branch/);
});

// Review of #691, the case that was reported: the older PR A was refused because the newer PR B, based on main, was
// built on A's branch. In CI HEAD is a merge commit, so A's own head comes from the event.
test('B-217: check:work passes the older PR whose record a newer PR took along, also in CI and after another commit', (t) => {
  const root = copy(t);
  const git = fixtureGit(root);
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  git('checkout', '-q', '-b', 'a');
  const r = addRecord(root, ghBin(root, []), 'on the older branch');
  assert.equal(r.status, 0, r.stderr);
  const id = madeId(r);
  git('add', 'docs/work');
  git('commit', '-qm', 'a adds a record');
  const headA = git('rev-parse', 'HEAD').trim();
  git('checkout', '-q', '-b', 'b');
  git('commit', '-q', '--allow-empty', '-m', 'b goes on');
  const files = [{ path: `docs/work/records/${id}.md` }, { path: `docs/work/tasks/${id}-T01.json` }];
  const headB = git('rev-parse', 'HEAD').trim();
  const prs = (oid) => [
    { number: 5, headRefName: 'a', headRefOid: headA, baseRefName: 'main', files },
    { number: 6, headRefName: 'b', headRefOid: oid, baseRefName: 'main', files },
  ];
  const check = (event = '', oid = headB) =>
    withEnv(root, { ...ghBin(root, prs(oid)), GITHUB_EVENT_PATH: event }, 'tools/work-items.mjs', 'check');
  // on A's branch
  git('checkout', '-q', 'a');
  assert.equal(check().status, 0, check().stderr);
  // in CI, on the merge of main and A
  const event = join(root, '.event.json');
  writeFileSync(
    event,
    JSON.stringify({ pull_request: { number: 5, head: { ref: 'a', sha: headA }, base: { ref: 'main' } } }),
  );
  git('checkout', '-q', '--detach', 'refs/remotes/origin/main');
  git('merge', '-q', '--no-ff', '-m', 'merge of main and a', 'a');
  assert.equal(check(event).status, 0, check(event).stderr);
  // A goes on after B was built on it (a review fix): the record is still the same one
  git('checkout', '-q', 'a');
  git('commit', '-q', '--allow-empty', '-m', 'a review fix');
  assert.equal(check().status, 0, check().stderr);
  // both then merge the same newer main: git has two merge bases, and only one of them holds the record
  git('checkout', '-q', '-b', 'newer-main', 'refs/remotes/origin/main');
  git('commit', '-q', '--allow-empty', '-m', 'main moves on');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  for (const branch of ['b', 'a']) {
    git('checkout', '-q', branch);
    git('merge', '-q', '--no-ff', '-m', `merge main into ${branch}`, 'newer-main');
  }
  const mergedB = git('rev-parse', 'b').trim();
  assert.equal(git('merge-base', '--all', 'a', 'b').trim().split('\n').length, 2);
  assert.equal(check('', mergedB).status, 0, check('', mergedB).stderr);
  // a third PR that added the ID on its own still clashes
  git('checkout', '-q', '-b', 'own', 'refs/remotes/origin/main');
  git('checkout', 'a', '--', 'docs/work');
  git('commit', '-qm', 'the same ID, added separately');
  const headOwn = git('rev-parse', 'HEAD').trim();
  git('checkout', '-q', 'a');
  assert.match(check('', headOwn).stderr, new RegExp(`${id}.*also added by open PR #6`));
});

// B-197: a fork PR whose head branch has the checked-out branch's name is another PR, not this branch's own.
test('B-197: check:work compares a cross-repository PR on a same-name branch, not the in-repo PR of the branch', (t) => {
  const root = copy(t);
  const git = fixtureGit(root);
  const outsideCi = (prs) => ({ ...ghBin(root, prs), GITHUB_EVENT_PATH: '' });
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  git('checkout', '-q', '-b', 'work');
  const r = addRecord(root, ghBin(root, []), 'on the branch');
  assert.equal(r.status, 0, r.stderr);
  const id = madeId(r);
  git('add', '-A');
  git('commit', '-qm', 'branch adds a record');
  const files = [{ path: `docs/work/records/${id}.md` }, { path: `docs/work/tasks/${id}-T01.json` }];
  const own = { number: 6, headRefName: 'work', baseRefName: 'main', files };
  let check = withEnv(root, outsideCi([own]), 'tools/work-items.mjs', 'check');
  assert.equal(check.status, 0, check.stderr);
  check = withEnv(
    root,
    outsideCi([own, { number: 9, headRefName: 'work', baseRefName: 'main', isCrossRepository: true, files }]),
    'tools/work-items.mjs',
    'check',
  );
  assert.notEqual(check.status, 0, check.stdout);
  assert.match(check.stderr, new RegExp(`${id}.*also added by open PR #9`));
  assert.doesNotMatch(check.stderr, /open PR #6/);
});

// B-181: a branch pushed without a PR holds its new IDs too; new.mjs reads the remote branches of the last 30 days.
function pushBranch(root, name, files, committed) {
  const git = fixtureGit(root);
  git('checkout', '-q', '-b', name, 'refs/remotes/origin/main');
  for (const f of files) writeFileSync(join(root, f), '{}\n');
  git('add', '-A');
  execFileSync(
    'git',
    ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'gc.auto=0', 'commit', '-qm', name],
    { cwd: root, env: { ...process.env, ...(committed ? { GIT_COMMITTER_DATE: committed } : {}) } },
  );
  git('update-ref', `refs/remotes/origin/${name}`, 'HEAD');
  git('checkout', '-q', '-');
}

test('B-181: new.mjs skips the record and step IDs a branch pushed in the last 30 days adds, not an older one', (t) => {
  const { root, id: rec } = seeded(t);
  const git = fixtureGit(root);
  const env = ghBin(root, []);
  const n = highest(root, 'B');
  const id = (k) => `B-${String(k).padStart(3, '0')}`;
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  const old = new Date(Date.now() - 40 * 86_400_000).toISOString();
  pushBranch(root, 'old-work', [`docs/work/records/${id(n + 5)}.md`], old);
  pushBranch(root, 'pushed-work', [`docs/work/records/${id(n + 1)}.md`, `docs/work/tasks/${rec}-T02.json`]);
  let r = addRecord(root, env, 'after a pushed branch');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(madeId(r), id(n + 2), r.stdout);
  assert.doesNotMatch(r.stderr, /could not read/);
  r = withEnv(root, env, 'tools/new.mjs', 'step', rec, '--title', 'next', '--acceptance', 'a');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(existsSync(join(root, `docs/work/tasks/${rec}-T03.json`)), r.stdout);
});

test('B-181: when the pushed branches cannot be read, new.mjs writes the next ID and says so', (t) => {
  const root = copy(t);
  const git = fixtureGit(root);
  const n = highest(root, 'B');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  pushBranch(root, 'pushed-work', [`docs/work/records/B-${String(n + 1).padStart(3, '0')}.md`]);
  git('update-ref', '-d', 'refs/remotes/origin/main');
  const r = addRecord(root, ghBin(root, []), 'origin/main is gone');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(madeId(r), `B-${String(n + 1).padStart(3, '0')}`, r.stdout);
  assert.match(r.stderr, /could not read the pushed branches/);
});

// Review of #550: a branch with no history in common with main (an orphan, such as backlog-views) is skipped silently.
test('B-181: new.mjs skips an orphan remote branch without a warning and still reads the others', (t) => {
  const root = copy(t);
  const git = fixtureGit(root);
  const n = highest(root, 'B');
  const id = (k) => `B-${String(k).padStart(3, '0')}`;
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  pushBranch(root, 'pushed-work', [`docs/work/records/${id(n + 1)}.md`]);
  git('checkout', '-q', '--orphan', 'views');
  git('rm', '-rq', '--cached', '.');
  writeFileSync(join(root, 'views.txt'), 'views\n');
  git('add', 'views.txt');
  git('commit', '-qm', 'views');
  git('update-ref', 'refs/remotes/origin/views', 'HEAD');
  git('checkout', '-qf', '-');
  const r = addRecord(root, ghBin(root, []), 'beside an orphan branch');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(madeId(r), id(n + 2), r.stdout);
  assert.doesNotMatch(r.stderr, /could not read|read no further/);
});

// Review of #550: reading the pushed branches has one overall deadline; the branches it did not reach are named.
test('B-181: new.mjs stops reading pushed branches at its deadline and names the ones it skipped', (t) => {
  const root = copy(t);
  const git = fixtureGit(root);
  const n = highest(root, 'B');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  for (const k of [1, 2, 3])
    pushBranch(root, `slow-${k}`, [`docs/work/records/B-${String(n + k).padStart(3, '0')}.md`]);
  const real = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim();
  const bin = join(root, '.slow-git');
  mkdirSync(bin);
  // every diff takes 4 s: the deadline (5 s) is reached before the third branch
  writeFileSync(join(bin, 'git'), `#!/bin/sh\nif [ "$3" = diff ]; then sleep 4; fi\nexec "${real}" "$@"\n`, {
    mode: 0o755,
  });
  const env = ghBin(root, []);
  const r = addRecord(root, { ...env, PATH: `${bin}:${env.PATH}` }, 'after slow branches');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stderr, /read no further pushed branches after 5 s: .*slow-3/);
  assert.doesNotMatch(r.stderr, /slow-1/);
});

// F-138-T01: new.mjs record and step take --marks "<kind>: <label>" and refuse a wrong one before writing.
test('F-138-T01: new.mjs takes --marks "<kind>: <label>" on a record and a step', (t) => {
  const root = copy(t, { areas: false });
  const rec = (...more) =>
    node(
      root,
      'tools/new.mjs',
      'record',
      'F',
      '--title',
      'Invented',
      '--issue',
      'i',
      '--reproduce',
      'r',
      '--check',
      'c',
      ...more,
    );
  const made = rec('--marks', 'rule: Merge trains are the default');
  assert.equal(made.status, 0, made.stderr);
  const [, id, first] = /Wrote (F-\d{3}) and (F-\d{3}-T01)/.exec(made.stdout) ?? [];
  const read = (step) => JSON.parse(readFileSync(join(root, 'docs/work/tasks', step + '.json'), 'utf8'));
  assert.deepEqual(read(first).marks, { kind: 'rule', label: 'Merge trains are the default' });
  const next = node(
    root,
    'tools/new.mjs',
    'step',
    id,
    '--title',
    'Two',
    '--acceptance',
    'a',
    '--marks',
    'tool:New lander',
  );
  assert.equal(next.status, 0, next.stderr);
  assert.deepEqual(read(`${id}-T02`).marks, { kind: 'tool', label: 'New lander' });
  const plain = node(root, 'tools/new.mjs', 'step', id, '--title', 'Three', '--acceptance', 'a');
  assert.equal(read(`${id}-T03`).marks, undefined, plain.stderr);
  for (const bad of ['design: x', 'rule', 'rule: ', 'rule: a | b']) {
    const r = node(root, 'tools/new.mjs', 'step', id, '--title', 'Four', '--acceptance', 'a', '--marks', bad);
    assert.notEqual(r.status, 0, bad);
    assert.match(r.stderr, /--marks is "<kind>: <label>"/, bad);
    assert.equal(existsSync(join(root, 'docs/work/tasks', `${id}-T04.json`)), false, bad);
    const r2 = rec('--marks', bad);
    assert.notEqual(r2.status, 0, bad);
  }
});

// B-169: git's automatic gc and maintenance stay off in every git command these tests run (directly or through the
// tools they start), so nothing is still writing in a copy's .git when its folder is removed.
test('B-169: every git command the tests run has automatic gc and maintenance off', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'b169-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  execFileSync('git', ['init', '-q'], { cwd: dir });
  const get = (key) => spawnSync('git', ['config', '--get', key], { cwd: dir, encoding: 'utf8' }).stdout.trim();
  assert.equal(get('gc.auto'), '0');
  assert.equal(get('maintenance.auto'), 'false');
});

// B-189-T03: a note is one file of its own, so two PRs adding a note to the same record never edit the same file.
test('B-189-T03: new.mjs note writes one fragment per note and leaves the record files alone', async (t) => {
  const { note } = await import('../core/tools/new.mjs');
  const root = copy(t);
  copyFileSync(join(repo, 'core/tools/work-items.mjs'), join(root, 'tools/work-items.mjs'));
  const rec = readdirSync(join(root, 'docs/work/records'))
    .find((f) => /^[BF]-\d+\.json$/.test(f))
    .slice(0, -5);
  const prose = readFileSync(join(root, `docs/work/records/${rec}.md`), 'utf8');
  const made = note(root, rec, ['--text', 'An invented note | with a bar, see #12.'], '2099-01-02', '0930');
  // B-189 review (deliberate change): the name carries the UTC time, so one day's notes sort newest first
  assert.equal(made.file, `docs/work/notes/${rec}/2099-01-02-0930-an-invented-note-with-a-bar-see-12.md`);
  assert.equal(readFileSync(join(root, made.file), 'utf8'), 'An invented note | with a bar, see #12.\n');
  assert.equal(readFileSync(join(root, `docs/work/records/${rec}.md`), 'utf8'), prose);
  // a second note the same day with other words is another file
  const other = note(root, rec, ['--text', 'Another invented note.'], '2099-01-02', '0930');
  assert.notEqual(other.file, made.file);
  assert.throws(() => note(root, rec, ['--text', 'Another invented note.'], '2099-01-02', '0930'), /already/);
  assert.match(note(root, rec, ['--text', 'Timed now.']).file, /\/\d{4}-\d{2}-\d{2}-\d{4}-timed-now\.md$/);
  assert.throws(() => note(root, 'F-999', ['--text', 'x'], '2099-01-02'), /No active record F-999/);
  assert.throws(() => note(root, rec, ['--text', '| a | b |'], '2099-01-02'), /table/);
  assert.throws(() => note(root, rec, ['--text', ' '], '2099-01-02'), /--text/);
  const [work] = checks(root);
  assert.equal(work.status, 0, work.stderr);
  assert.match(readFileSync(join(root, 'docs/BACKLOG.md'), 'utf8'), new RegExp(`\\[Notes\\]\\(work/notes/${rec}/\\)`));
});
test('B-189-T03: new.mjs note refuses a record still kept as Markdown', async (t) => {
  const { note } = await import('../core/tools/new.mjs');
  const root = copy(t);
  markdownOnly(root);
  writeFileSync(join(root, 'docs/work/records/F-900.md'), '### F-900\n\n**Invented**\n');
  assert.throws(() => note(root, 'F-900', ['--text', 'x'], '2099-01-02'), /work-items migrate/);
});

// F-163-T01: accept adds to an existing step's acceptance, prs and status, and touches nothing else in its file.
test('F-163-T01: new.mjs accept appends the dated line, the prs entry and the status, and refuses before it writes', async (t) => {
  const { accept } = await import('../core/tools/new.mjs');
  const root = copy(t, { git: false }); // accept reads and writes one step file: no repository needed
  const step = 'F-008-T01';
  const file = join(root, `docs/work/tasks/${step}.json`);
  const before = readFileSync(file, 'utf8');
  const unchanged = () => assert.equal(readFileSync(file, 'utf8'), before);
  // refused before anything is written
  assert.throws(() => accept(root, 'F-999-T01', ['--text', 'x'], '2099-01-02'), /No step F-999-T01/);
  assert.throws(() => accept(root, 'F-008', ['--text', 'x'], '2099-01-02'), /No step F-008/);
  assert.throws(() => accept(root, step, ['--text', 'x', '--status', 'done'], '2099-01-02'), /--status is one of/);
  assert.throws(() => accept(root, step, ['--text', 'x', '--pr', '12'], '2099-01-02'), /12 is already listed/);
  assert.throws(() => accept(root, step, ['--text', 'x', '--pr', 'seven'], '2099-01-02'), /--pr is a number/);
  assert.throws(() => accept(root, step, ['--pr-note', 'n'], '2099-01-02'), /--pr-note needs --pr/);
  assert.throws(() => accept(root, step, [], '2099-01-02'), /--text, --pr or --status/);
  assert.throws(() => accept(root, step, ['--text', ' '], '2099-01-02'), /--text/);
  unchanged();
  accept(
    root,
    step,
    ['--text', 'Checked, see #12.', '--pr', '700', '--pr-note', 'opened', '--status', 'implemented'],
    '2099-01-02',
  );
  const expected = JSON.parse(before);
  expected.acceptance.push('2099-01-02, Checked, see #12.');
  expected.prs.push({ pr: 700, note: 'opened' });
  expected.status = 'implemented';
  // two-space formatting and key order: the file is what JSON.stringify gives the same object
  assert.equal(readFileSync(file, 'utf8'), JSON.stringify(expected, null, 2) + '\n');
  accept(root, step, ['--pr', '701'], '2099-01-02');
  assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')).prs.at(-1), { pr: 701 });
  const [work] = checks(root);
  assert.equal(work.status, 0, work.stderr + work.stdout);
  const backlog = node(root, 'tools/check-backlog.mjs');
  assert.equal(backlog.status, 0, backlog.stdout + backlog.stderr);
  // the command line and its help name both accept and note
  const help = node(root, 'tools/new.mjs');
  assert.match(help.stdout, /accept <STEP>/);
  assert.match(help.stdout, /note <ID>/);
  const cli = node(root, 'tools/new.mjs', 'accept', step, '--text', 'From the command line.');
  assert.equal(cli.status, 0, cli.stderr);
  assert.ok(JSON.parse(readFileSync(file, 'utf8')).acceptance.at(-1).endsWith(', From the command line.'));
});

test('F-163-T01: new.mjs accept leaves the step unchanged when the result would fail check:work or reformat other lines', async (t) => {
  const { accept } = await import('../core/tools/new.mjs');
  const root = copy(t, { git: false });
  const step = 'F-008-T01';
  const file = join(root, `docs/work/tasks/${step}.json`);
  const task = JSON.parse(readFileSync(file, 'utf8'));
  task.status = 'ready';
  task.effort.agentHours = 2;
  const before = JSON.stringify(task, null, 2) + '\n';
  writeFileSync(file, before);
  const refused = (args, why) => {
    assert.throws(() => accept(root, step, args, '2099-01-02'), why);
    assert.equal(readFileSync(file, 'utf8'), before);
  };
  // review of #670 (deliberate change): the refusal of the caller's own line says why
  refused(['--text', 'x'.repeat(2000)], /--text is too long: 2,000 characters at most, the date included/);
  refused(['--text', 'one\ntwo'], /--text is one line/);
  refused(['--pr', '1e3'], /--pr is a number/);
  refused(['--pr', '700', '--pr-note', 'x'.repeat(201)], /left unchanged: Invalid prs/);
  refused(['--pr', '700', '--pr-note', 'Review: fine'], /left unchanged: Step evidence must not carry/);
  refused(['--status', 'closed'], /left unchanged: Invalid task effort/); // hours remain
  // a file written another way (a compact list, an escaped character) would change on lines nobody asked for
  const compact = before.replace(/"dependsOn": \[\s*\]/, '"dependsOn": [ ]');
  assert.notEqual(compact, before);
  writeFileSync(file, compact);
  assert.throws(() => accept(root, step, ['--text', 'x'], '2099-01-02'), /not in the two-space format/);
  assert.equal(readFileSync(file, 'utf8'), compact);
});

test('F-163-T01: new.mjs accept says a line is a duplicate, and names another step that is already invalid (review of #670)', async (t) => {
  const { accept } = await import('../core/tools/new.mjs');
  const root = copy(t, { git: false });
  const tasks = join(root, 'docs/work/tasks');
  const file = join(tasks, 'F-008-T01.json');
  accept(root, 'F-008-T01', ['--text', 'once'], '2099-01-02');
  const before = readFileSync(file, 'utf8');
  assert.throws(() => accept(root, 'F-008-T01', ['--text', 'once'], '2099-01-02'), /already in the acceptance/);
  const other = join(tasks, 'B-007-T01.json');
  const valid = readFileSync(other, 'utf8');
  const breaks = [(x) => (x.title = ''), (x) => (x.effort.size = 'huge'), (x) => (x.dependsOn = ['F-999-T01'])];
  for (const broken of [...breaks.map((f) => (x) => (f(x), JSON.stringify(x))), () => '{']) {
    writeFileSync(other, broken(JSON.parse(valid)));
    assert.throws(
      () => accept(root, 'F-008-T01', ['--text', 'x'], '2099-01-02'),
      (e) => /already invalid.*B-007-T01\.json/s.test(e.message) && !e.message.includes('F-008-T01'),
    );
    assert.equal(readFileSync(file, 'utf8'), before);
  }
  // a stray file is named itself, not the healthy step before it; an invalid profiles file is not called a step
  writeFileSync(other, valid);
  const refusedWith = (why) => assert.throws(() => accept(root, 'F-008-T01', ['--text', 'x'], '2099-01-02'), why);
  writeFileSync(join(tasks, 'zz.txt'), 'x');
  refusedWith(/already invalid: Invalid task filename: zz\.txt$/);
  rmSync(join(tasks, 'zz.txt'));
  const { profiles } = JSON.parse(readFileSync(join(root, '.harness.json'), 'utf8')).workItems;
  writeFileSync(join(root, profiles), '{}');
  refusedWith(/^Error: Nothing is changed, the task catalog is already invalid: Invalid model profiles$/);
  assert.equal(readFileSync(file, 'utf8'), before);
});

test('F-163-T01: new.mjs accept refuses when another process changes the step meanwhile, and dates the line locally (review of #670)', (t) => {
  const root = copy(t, { git: false });
  const file = join(root, 'docs/work/tasks/F-008-T01.json');
  const run = (more) =>
    spawnSync(process.execPath, ['tools/new.mjs', 'accept', 'F-008-T01', '--text', 'Mine.'], {
      cwd: root,
      env: { ...process.env, ...more },
      encoding: 'utf8',
    });
  // another process rewrites the step after every read of it
  const edits = `import fs from 'node:fs'; import { syncBuiltinESMExports } from 'node:module';
    const read = fs.readFileSync; let n = 0;
    fs.readFileSync = (file, ...a) => { const s = read(file, ...a); if (String(file).endsWith('F-008-T01.json'))
      fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(s), title: 'theirs ' + ++n }, null, 2) + '\\n'); return s; };
    syncBuiltinESMExports();`;
  const r = run({ NODE_OPTIONS: `--import data:text/javascript,${encodeURIComponent(edits)}` });
  assert.notEqual(r.status, 0, r.stdout);
  assert.match(r.stderr, /changed meanwhile/);
  const left = readFileSync(file, 'utf8');
  assert.match(left, /"title": "theirs/);
  assert.doesNotMatch(left, /Mine\./);
  // 14 hours ahead and 12 behind UTC are never on the same day
  const day = (TZ) => {
    const done = run({ TZ });
    assert.equal(done.status, 0, done.stderr);
    return JSON.parse(readFileSync(file, 'utf8')).acceptance.at(-1).slice(0, 10);
  };
  assert.notEqual(day('Etc/GMT-14'), day('Etc/GMT+12'));
});

// B-189-T04: a style guide entry is one file of its own under docs/style-guide/entries/; the guide shows them where it says.
test('B-189-T04: new.mjs style-entry writes one file per entry and style-guide prints them in the guide', async (t) => {
  const { styleEntry, styleGuide } = await import('../core/tools/new.mjs');
  const root = mkdtempSync(join(tmpdir(), 'harness style '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'docs'));
  const guide = '# Guide\n\n## Components\n\n<!-- style-entries -->\n\n## Other\n\nText.\n';
  writeFileSync(join(root, 'docs/STYLE-GUIDE.md'), guide.replace('<!-- style-entries -->\n\n', ''));
  assert.equal(styleGuide(root), guide.replace('<!-- style-entries -->\n\n', ''), 'no entries, no marker: as is');
  const made = styleEntry(root, ['--name', 'Invented panel', '--text', 'A titled section; `src/panel.ts`.']);
  assert.equal(made.file, 'docs/style-guide/entries/invented-panel.md');
  assert.equal(
    readFileSync(join(root, made.file), 'utf8'),
    '- **Invented panel**: A titled section; `src/panel.ts`.\n',
  );
  assert.throws(() => styleGuide(root), /<!-- style-entries -->/, 'entries need the marker');
  writeFileSync(join(root, 'docs/STYLE-GUIDE.md'), guide);
  styleEntry(root, ['--name', 'Another card', '--text', 'A card.\nIts second line.']);
  assert.equal(
    styleGuide(root),
    '# Guide\n\n## Components\n\n- **Another card**: A card.\n  Its second line.\n- **Invented panel**: A titled section; `src/panel.ts`.\n\n## Other\n\nText.\n',
  );
  assert.throws(() => styleEntry(root, ['--name', 'Invented panel', '--text', 'x']), /already/);
  assert.throws(() => styleEntry(root, ['--name', ' ', '--text', 'x']), /--name/);
  writeFileSync(join(root, 'docs/style-guide/entries/bad.md'), 'Not a list item.\n');
  assert.throws(() => styleGuide(root), /docs\/style-guide\/entries\/bad\.md/);
  writeFileSync(join(root, 'docs/style-guide/entries/bad.md'), '- **One**: a.\n- **Two**: b.\n');
  assert.throws(() => styleGuide(root), /docs\/style-guide\/entries\/bad\.md: one entry per file/);
});

// B-189 review: CI catches a malformed style entry and entries with no marker, through check:backlog.
test('B-189-T04: check:backlog refuses a malformed style entry and entries the guide has no line for', (t) => {
  const root = copy(t);
  mkdirSync(join(root, 'docs/style-guide/entries'), { recursive: true });
  writeFileSync(join(root, 'docs/style-guide/entries/panel.md'), '- **Panel**: a titled section.\n');
  let r = node(root, 'tools/check-backlog.mjs');
  assert.equal(r.status, 1);
  assert.match(r.stdout + r.stderr, /docs\/STYLE-GUIDE\.md needs a <!-- style-entries --> line/);
  writeFileSync(
    join(root, 'docs/STYLE-GUIDE.md'),
    readFileSync(join(root, 'docs/STYLE-GUIDE.md'), 'utf8') + '\n<!-- style-entries -->\n',
  );
  r = node(root, 'tools/check-backlog.mjs');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  writeFileSync(join(root, 'docs/style-guide/entries/bad.md'), 'Not a list item.\n');
  r = node(root, 'tools/check-backlog.mjs');
  assert.equal(r.status, 1);
  assert.match(r.stdout + r.stderr, /docs\/style-guide\/entries\/bad\.md: an entry is one list item/); // B-189 re-check: entries in a project with no style guide get a plain message, not ENOENT
  rmSync(join(root, 'docs/STYLE-GUIDE.md'));
  r = node(root, 'tools/check-backlog.mjs');
  assert.equal(r.status, 1);
  assert.match(r.stdout + r.stderr, /docs\/style-guide\/entries\/ holds entries but docs\/STYLE-GUIDE\.md is missing/);
  assert.doesNotMatch(r.stdout + r.stderr, /ENOENT/);
});

// F-149-T02: every CI workflow with the F-107 step cancels a PR's run when a newer push supersedes it, and only then:
// a push to main, a tag or a release run gets its own group (its run id), so it is never cancelled or queued behind one.
test('F-149-T02: check-template wants the pull_request-only concurrency group in the CI workflows', (t) => {
  const root = copy(t);
  let r = node(root, 'tools/check-template.mjs');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const block = /^concurrency:\n(?: {2}[^\n]+\n)+/m;
  // one run, each workflow wrong in its own way: no group; always cancelling; main sharing one group (a newer push to
  // main would cancel the pending one)
  const wrong = {
    '.github/workflows/ci.yml': '',
    'angular/.github/workflows/ci.yml': 'concurrency:\n  group: ci-${{ github.ref }}\n  cancel-in-progress: true\n',
    'solution/.github/workflows/ci.yml':
      "concurrency:\n  group: ci-${{ github.ref }}\n  cancel-in-progress: ${{ github.event_name == 'pull_request' }}\n",
  };
  for (const [file, text] of Object.entries(wrong)) {
    const reviewed = readFileSync(join(root, file), 'utf8');
    assert.match(reviewed, block, file);
    writeFileSync(join(root, file), reviewed.replace(block, text));
  }
  r = node(root, 'tools/check-template.mjs');
  assert.notEqual(r.status, 0);
  for (const file of Object.keys(wrong))
    assert.match(r.stdout + r.stderr, new RegExp(`${file.replaceAll('.', '\\.')}: cancel a PR's superseded run`), file);
  // review of #583: a workflow without the F-107 step needs no group
  const solution = join(root, 'solution/.github/workflows/ci.yml');
  writeFileSync(
    solution,
    readFileSync(solution, 'utf8').replace(block, '').replace('The PR names itself in a record', 'Another step'),
  );
  r = node(root, 'tools/check-template.mjs');
  assert.doesNotMatch(r.stdout + r.stderr, /solution\/\.github\/workflows\/ci\.yml: cancel/);
});

// F-150-T01: new.mjs record asks the live index's reserve_id (🚦 Coordinator:F-034-T01) when the project names its
// repository in .harness.json liveIndex.repo; the address and the token file come from the environment, never git.
// An invented MCP fixture answers; new.mjs runs as an async child so this process can serve it.
function indexFixture(t, { token = 'a'.repeat(64), id = 'B-900', refusal } = {}) {
  const calls = [];
  const server = createServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      if (req.headers.authorization !== `Bearer ${token}`) {
        res.writeHead(401);
        return res.end();
      }
      const m = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      calls.push(m);
      const args = m.params?.arguments ?? {};
      if (refusal !== undefined) {
        res.writeHead(200, { 'content-type': 'application/json' });
        return res.end(
          JSON.stringify({
            jsonrpc: '2.0',
            id: m.id,
            result: { content: [{ type: 'text', text: refusal }], isError: true },
          }),
        );
      }
      const result = {
        repo: args.repo,
        id,
        branch: args.branch,
        request: args.request,
        expires: '2026-12-18T00:00:00Z',
      };
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          jsonrpc: '2.0',
          id: m.id,
          result: { content: [{ type: 'text', text: JSON.stringify(result) }], structuredContent: result },
        }),
      );
    });
  });
  t.after(() => server.close());
  return new Promise((done) =>
    server.listen(0, '127.0.0.1', () => done({ url: `http://127.0.0.1:${server.address().port}/mcp`, calls })),
  );
}
function liveIndexRepo(root, repo) {
  const file = join(root, '.harness.json');
  const harness = JSON.parse(readFileSync(file, 'utf8'));
  if (repo) harness.liveIndex = { repo };
  else delete harness.liveIndex;
  writeFileSync(file, JSON.stringify(harness, null, 2) + '\n');
}
function tokenFile(root, token = 'a'.repeat(64)) {
  const file = join(root, '.index-token');
  writeFileSync(file, token + '\n', { mode: 0o600 });
  return file;
}
const recordAsync = (root, env) =>
  new Promise((done) => {
    const child = spawn(
      process.execPath,
      [
        'tools/new.mjs',
        'record',
        'B',
        '--title',
        'reserved',
        '--issue',
        'i',
        '--reproduce',
        'r',
        '--check',
        'c',
        '--area',
        'one-version',
      ],
      { cwd: root, env },
    );
    let stdout = '',
      stderr = '';
    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    child.on('close', (status) => done({ status, stdout, stderr }));
  });
const FALLBACK = /live index/g;

test('F-150-T01: with a reachable live index, new.mjs record takes the number reserve_id gives', async (t) => {
  const root = copy(t);
  const index = await indexFixture(t, { id: 'B-900' });
  liveIndexRepo(root, 'invented-repo');
  const env = { ...ghBin(root, []), HARNESS_INDEX_URL: index.url, HARNESS_INDEX_TOKEN_FILE: tokenFile(root) };
  const r = await recordAsync(root, env);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(existsSync(join(root, 'docs/work/tasks/B-900-T01.json')), r.stdout);
  assert.equal(index.calls.length, 1);
  const call = index.calls[0];
  assert.equal(call.method, 'tools/call');
  assert.equal(call.params.name, 'reserve_id');
  assert.equal(call.params.arguments.repo, 'invented-repo');
  assert.equal(call.params.arguments.kind, 'B');
  assert.ok(call.params.arguments.branch);
  assert.match(call.params.arguments.request, /^[A-Za-z0-9._:-]{8,100}$/);
  assert.doesNotMatch(r.stderr, FALLBACK);
});

test('F-150-T01: with no live index (no solution, unreachable, refused) new.mjs takes the next number here and says so once', async (t) => {
  const root = copy(t);
  const n = highest(root, 'B');
  const index = await indexFixture(t, { token: 'b'.repeat(64) });
  const next = (k) => `docs/work/tasks/B-${String(n + k).padStart(3, '0')}-T01.json`;
  const cases = [
    ['no solution', null, {}],
    [
      'unreachable',
      'invented-repo',
      { HARNESS_INDEX_URL: 'http://127.0.0.1:9/mcp', HARNESS_INDEX_TOKEN_FILE: tokenFile(root) },
    ],
    ['refused', 'invented-repo', { HARNESS_INDEX_URL: index.url, HARNESS_INDEX_TOKEN_FILE: tokenFile(root) }],
  ];
  for (const [i, [label, repo, extra]] of cases.entries()) {
    liveIndexRepo(root, repo);
    const r = await recordAsync(root, { ...ghBin(root, []), ...extra });
    assert.equal(r.status, 0, `${label}: ${r.stdout}${r.stderr}`);
    assert.ok(existsSync(join(root, next(i + 1))), `${label}: ${r.stdout}`);
    assert.equal(r.stderr.match(FALLBACK)?.length, 1, `${label}: ${r.stderr}`);
  }
  assert.equal(index.calls.length, 0);
});

// Review of #588: a token or a refusal never reaches the terminal as given; a non-loopback http: address is refused.
test('F-150-T01: a token file that is no token (several lines) is refused before any request and printed nowhere', async (t) => {
  const root = copy(t);
  const index = await indexFixture(t);
  liveIndexRepo(root, 'invented-repo');
  const file = join(root, '.env-like');
  writeFileSync(file, 'INVENTED_KEY=firstsecretpart\nOTHER=secondsecretpart\n', { mode: 0o600 });
  const r = await recordAsync(root, {
    ...ghBin(root, []),
    HARNESS_INDEX_URL: index.url,
    HARNESS_INDEX_TOKEN_FILE: file,
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr.match(FALLBACK)?.length, 1, r.stderr);
  assert.doesNotMatch(r.stdout + r.stderr, /secretpart|INVENTED_KEY|OTHER=/);
  assert.equal(index.calls.length, 0);
});

test('F-150-T01: an http: index address that is not loopback is refused; the refusal text loses control characters', async (t) => {
  const root = copy(t);
  liveIndexRepo(root, 'invented-repo');
  let r = await recordAsync(root, {
    ...ghBin(root, []),
    HARNESS_INDEX_URL: 'http://index.example.invalid/mcp',
    HARNESS_INDEX_TOKEN_FILE: tokenFile(root),
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr.match(FALLBACK)?.length, 1, r.stderr);
  assert.match(r.stderr, /not loopback/);
  const index = await indexFixture(t, { refusal: 'no\u001b[31m such\nrepo\u0007' });
  r = await recordAsync(root, {
    ...ghBin(root, []),
    HARNESS_INDEX_URL: index.url,
    HARNESS_INDEX_TOKEN_FILE: tokenFile(root),
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const line = r.stderr.split('\n').find((l) => l.includes('live index')) ?? '';
  assert.match(line, /refused: no\[31m such repo/, r.stderr);
  assert.doesNotMatch(r.stderr, /[\u0000-\u0008\u000b-\u001f\u007f]/);
});
