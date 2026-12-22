import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, cpSync, readFileSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { archiveRecap, closureRecords, stripArchiveRecap, run } from '../core/tools/archive-recap.mjs';
// B-160 (deliberate change): an archived record block carries its summary table with one row, as every closed record
// has; run() refuses a block without one.
const summary = '| Signal | Priority | Status | Effort |\n|:---:|---|---|---|\n| 🔵 | ◻️ P2 | Closed | 🟢 Small |\n\n';
const record = (id, date) =>
  `### ${id}\n\n**Preserved historical text**\n\n${summary}**Resolution:** Closed ${date}.\n\n---\n`;
test('Monday–Sunday closure counts, cross-year weeks, stable section anchors and idempotence', () => {
  const text =
    '# Archive\n\nHistory.\n\n## Closed 2026-11-01\n\n' +
    record('F-001', '2026-11-01') +
    '\n## Closed 2026-11-02\n\n' +
    record('B-001', '2026-11-02') +
    '\n## Closed 2027-01-01\n\n' +
    record('F-002', '2027-01-01');
  const out = archiveRecap(text);
  assert.equal(archiveRecap(out), out);
  assert.ok(out.includes('[2026-10-26 – 2026-11-01](#archive-week-2026-10-26) | 1 | 0'));
  assert.ok(out.includes('[2026-11-02 – 2026-11-08](#archive-week-2026-11-02) | 0 | 1'));
  assert.ok(out.includes('2026-12-28 – 2027-01-03'));
  assert.ok(out.includes('<a id="archive-week-2026-11-02"></a>\n## Closed 2026-11-02'));
  assert.equal(closureRecords(out).length, 3);
  for (const line of text.split('\n')) if (line.trim()) assert.ok(out.includes(line));
  assert.throws(() => stripArchiveRecap(out.replace('| 1 | 0', '| 9 | 0')), /stale/);
  assert.throws(() => stripArchiveRecap(out.replace('## Weekly closure recaps', '### F-999\nsecret history')), /stale/);
  assert.throws(() => archiveRecap(record('F-001', '2026-02-30')), /Invalid/);
});
test('preflight rejects unsafe outputs and malformed flags without partial writes', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'archive recap '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'docs/archive'), { recursive: true });
  const path = join(dir, 'docs/archive/backlog-2026.md');
  const text = '# Archive\n\n' + record('F-001', '2026-11-02');
  writeFileSync(path, text);
  assert.throws(() => run(dir, ['--unknown']), /Use/);
  assert.throws(() => run(dir, ['--check', '--check']), /Use/);
  const external = join(dir, 'other.md');
  writeFileSync(external, text);
  symlinkSync(external, join(dir, 'docs/archive/backlog-2027.md'));
  assert.throws(() => run(dir, []), /symlink/);
  assert.equal(readFileSync(path, 'utf8'), text);
});
test('check-backlog permits recomputed indices but rejects stale summaries and changed historical records', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'archive history '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'docs/archive'), { recursive: true });
  mkdirSync(join(dir, 'tools'));
  for (const tool of ['check-backlog.mjs', 'archive-recap.mjs'])
    cpSync(new URL('../core/tools/' + tool, import.meta.url), join(dir, 'tools', tool));
  const env = {
    ...process.env,
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'test',
    GIT_AUTHOR_EMAIL: 'test@example.com',
    GIT_COMMITTER_NAME: 'test',
    GIT_COMMITTER_EMAIL: 'test@example.com',
  };
  delete env.GITHUB_REF;
  delete env.PR_NUMBER;
  const git = (...args) => execFileSync('git', args, { cwd: dir, env, stdio: 'pipe' });
  git('init', '-b', 'main');
  writeFileSync(join(dir, 'docs/BACKLOG.md'), '# Backlog\n');
  const path = join(dir, 'docs/archive/backlog-2026.md');
  writeFileSync(path, archiveRecap('# Archive\n\n' + record('F-001', '2026-11-02')));
  git('add', '.');
  git('commit', '-m', 'baseline');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  git('symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/main');
  const check = () => spawnSync(process.execPath, ['tools/check-backlog.mjs'], { cwd: dir, env, encoding: 'utf8' });
  writeFileSync(path, readFileSync(path, 'utf8') + '\n' + record('B-001', '2026-11-03'));
  assert.notEqual(check().status, 0, 'stale summary fails');
  run(dir, []);
  assert.equal(check().status, 0);
  writeFileSync(path, readFileSync(path, 'utf8').replaceAll('Preserved historical text', 'Altered history'));
  run(dir, []);
  assert.notEqual(check().status, 0, 'regenerating a correct summary never approves history edits');
});

// B-160: a union merge of two appends at the same end interleaved record blocks: one lost its summary row, another got
// two. The check names each such block and how to repair it, and writes nothing.
test('B-160: run refuses an archive block without exactly one summary table of one row, naming it and the repair', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'archive blocks '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'docs/archive'), { recursive: true });
  const path = join(dir, 'docs/archive/backlog-2026.md');
  const good = archiveRecap('# Archive\n\n## Closed 2026-11-02\n\n' + record('F-001', '2026-11-02'));
  writeFileSync(path, good);
  assert.equal(run(dir, ['--check']), 1);
  const merged =
    good +
    '\n### F-002\n\n**Interleaved**\n\n**Resolution:** Closed 2026-11-02.\n\n---\n' +
    record('B-003', '2026-11-02').replace(
      '| 🔵 | ◻️ P2 | Closed | 🟢 Small |',
      '| 🔵 | ◻️ P2 | Closed | 🟢 Small |\n| 🔵 | ◻️ P1 | Closed | 🟢 Small |',
    );
  writeFileSync(path, merged);
  for (const args of [['--check'], []]) {
    assert.throws(
      () => run(dir, args),
      (e) =>
        /F-002: 0 summary table\(s\) with 0 row\(s\)/.test(e.message) &&
        /B-003: 1 summary table\(s\) with 2 row\(s\)/.test(e.message) &&
        !/F-001/.test(e.message) &&
        /each side's own additions/.test(e.message),
    );
    assert.equal(readFileSync(path, 'utf8'), merged, 'nothing written');
  }
});

// B-219: two entries added at the same place merge without a conflict, and the lines they share are kept once: the
// first keeps its tables and loses its details, the second holds the closing lines of both.
const issue = (id) =>
  `| | |\n|---|---|\n| **Issue** | ${id} is broken |\n| **Reproduce** | run it |\n| **Check** | ${id}-T01 |\n`;
const next = (id) => `**Next action / closure evidence:** Closed 2026-11-03: ${id} merged.\n`;
const dates = (opened) => `| Opened | ${opened} |\n| Verification | Pending |\n| Reviewed | ${opened} |\n`;
const details = (evidence, rows) =>
  `\n<details>\n<summary>Next action, estimates and evidence</summary>\n\n${evidence}\n**Estimates:** No remaining effort.\n\n| Field | Value |\n|---|---|\n| PR / evidence | — |\n${rows}\n</details>\n\n---\n\n`;
const head = (id) =>
  `### ${id}\n\n**${id} title**\n\n${summary}💻 **→ Human action required: No**<br />Closed 2026-11-03: ${id} merged.\n\n${issue(id)}`;
const whole = (id, opened) => head(id) + details(next(id), dates(opened));
const split = (first, second) =>
  head(first) + head(second) + details(next(first) + next(second), dates('2026-11-01') + dates('2026-11-02'));

test('B-219: check-backlog fails on an archive entry a merge split, and names one already on the default branch', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'archive split '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'docs/archive'), { recursive: true });
  mkdirSync(join(dir, 'tools'));
  for (const tool of ['check-backlog.mjs', 'archive-recap.mjs'])
    cpSync(new URL('../core/tools/' + tool, import.meta.url), join(dir, 'tools', tool));
  const env = {
    ...process.env,
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'test',
    GIT_AUTHOR_EMAIL: 'test@example.com',
    GIT_COMMITTER_NAME: 'test',
    GIT_COMMITTER_EMAIL: 'test@example.com',
  };
  for (const k of ['GITHUB_REF', 'PR_NUMBER', 'GITHUB_ACTIONS']) delete env[k];
  const git = (...args) => execFileSync('git', args, { cwd: dir, env, stdio: 'pipe' });
  const path = join(dir, 'docs/archive/backlog-2026.md');
  const check = (...entries) => {
    writeFileSync(path, archiveRecap('# Archive\n\n## Closed 2026-11-03\n\n' + entries.join('')));
    assert.equal(run(dir, ['--check']), 1, 'the recap check sees nothing wrong');
    return backlog();
  };
  const backlog = () => {
    const r = spawnSync(process.execPath, ['tools/check-backlog.mjs'], { cwd: dir, env, encoding: 'utf8' });
    return { code: r.status, out: r.stdout + r.stderr };
  };
  const publish = () => {
    git('add', '.');
    git('commit', '-qm', 'published');
    git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  };
  git('init', '-q', '-b', 'main');
  writeFileSync(join(dir, 'docs/BACKLOG.md'), '# Backlog\n');
  // an older format: no details block and no Issue table
  const old = record('F-001', '2026-11-03');
  assert.equal(check(old).code, 0);
  publish();
  git('symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/main');

  const good = [old, whole('B-001', '2026-11-01'), whole('B-002', '2026-11-02')];
  let r = check(...good);
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /split/);
  r = check(old, split('B-001', 'B-002'));
  assert.notEqual(r.code, 0, 'a split entry');
  assert.match(r.out, /B-001: 0 details blocks/);
  assert.match(r.out, /B-002: 2 "Next action" lines, 2 Opened rows/);
  assert.doesNotMatch(r.out, /F-001/);
  assert.match(r.out, /each side's own additions/);
  // each sign alone is enough: equal dates are kept once too
  assert.notEqual(check(old, head('B-001') + '\n---\n\n').code, 0);
  assert.notEqual(check(old, head('B-001') + details(next('B-001') + next('B-002'), dates('2026-11-01'))).code, 0);
  assert.notEqual(
    check(old, head('B-001') + details(next('B-001'), dates('2026-11-01') + dates('2026-11-02'))).code,
    0,
  );

  // review: lines of a code block are text, not the entry's own
  const quoted = '\n```md\n</details>\n| Opened | 2026-11-01 |\n**Next action / closure evidence:** x\n```\n';
  r = check(old, head('B-001') + details(next('B-001') + quoted, dates('2026-11-01')));
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /B-219/);
  assert.notEqual(check(old, head('B-001') + quoted + '\n---\n\n').code, 0, 'a code block is not a details block');
  // three backticks around words in a line open no block
  const inline = '\n```x``` is inline\n';
  r = check(old, head('B-001') + inline + details(next('B-001'), dates('2026-11-01') + '\n```\ncode\n```\n'));
  assert.equal(r.code, 0, r.out);
  // a quoted heading too, here (archive-recap's own check still reads it as an entry)
  const heading = head('B-001') + details(next('B-001') + '\n~~~\n### B-009\n~~~\n', dates('2026-11-01'));
  writeFileSync(path, archiveRecap('# Archive\n\n## Closed 2026-11-03\n\n' + old + heading));
  r = backlog();
  assert.equal(r.code, 0, r.out);

  // already on the default branch: named, not failed; a new one beside it still fails, and a repair is accepted
  check(old, split('B-001', 'B-002'));
  publish();
  r = check(old, split('B-001', 'B-002'), whole('B-003', '2026-11-02'));
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /already on main.*B-001: 0 details blocks.*B-002: 2 "Next action" lines/);
  r = check(old, split('B-001', 'B-002'), split('B-003', 'B-004'));
  assert.notEqual(r.code, 0);
  assert.match(r.out, /B-003: 0 details blocks/);
  r = check(...good);
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /already on main/);
});
