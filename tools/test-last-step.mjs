// F-173-T40: whoever closes the last open step of a record decides on the record in the same change: closes it, adds a
// step, or writes a note of that day that says why it stays open and who decides. Everything here is invented.
// Run with: npm run test:tools.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  lastStepMistakes,
  checkWorkItems,
  closeRecord,
  migrateLedger,
  renderLedger,
} from '../core/tools/work-items.mjs';

const DAY = '2026-12-30';
const steps = (...status) => status.map((s, i) => ({ id: `F-001-T0${i + 1}`, parent: 'F-001', status: s }));
/** The branch closed T02, the last open step; main had it ready. */
const ask = (over = {}) =>
  lastStepMistakes({
    tasks: steps('closed', 'closed'),
    before: new Map([
      ['F-001-T01', 'closed'],
      ['F-001-T02', 'ready'],
    ]),
    active: new Set(['F-001']),
    notes: [],
    today: DAY,
    ...over,
  });

test('a branch that closes the last open step and leaves the record open without a word is refused', () => {
  assert.match(ask().join('\n'), /F-001.*last open step.*work:close/);
});

test('the record may get a new open step instead', () => {
  assert.deepEqual(ask({ tasks: steps('closed', 'closed', 'planned') }), []);
});

test('a record closed in the same change is no question', () => {
  assert.deepEqual(ask({ active: new Set() }), []);
});

test('a note of that day that says why it stays open and who decides lets it stay', () => {
  const note = { date: DAY, text: 'F-001 stays open: the owner decides whether the second form is wanted.' };
  assert.deepEqual(ask({ notes: [note] }), []);
  assert.match(ask({ notes: [{ ...note, date: '2026-12-29' }] }).join('\n'), /F-001/);
  assert.match(ask({ notes: [{ date: DAY, text: 'Built the form.' }] }).join('\n'), /F-001/);
});

test('an owner, a device or a live check that the note names keeps the record open', () => {
  for (const who of ['the owner', 'a device', 'a live check'])
    assert.deepEqual(ask({ notes: [{ date: DAY, text: `Stays open until ${who} has looked.` }] }), [], who);
});

test('a record that was already all closed on main is named as today and refuses nothing', () => {
  const before = new Map([
    ['F-001-T01', 'closed'],
    ['F-001-T02', 'closed'],
  ]);
  assert.deepEqual(ask({ before }), []);
});

test('a record whose steps are not all closed, or a branch without a base, refuses nothing', () => {
  assert.deepEqual(ask({ tasks: steps('closed', 'implemented') }), []);
  assert.deepEqual(ask({ before: undefined }), []);
});

/** An invented project whose main holds F-001 with one ready step, and whose branch closes it. The record is JSON and
 * prose, the only form that takes notes, or with `json: false` still Markdown. */
function project(t, { withGit = true, json = true } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'last step '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (p, v) => {
    mkdirSync(join(root, p, '..'), { recursive: true });
    writeFileSync(join(root, p), typeof v === 'string' ? v : JSON.stringify(v));
  };
  const config = {
    enabled: true,
    layout: 'docs/work/layout.json',
    records: 'docs/work/records',
    tasks: 'docs/work/tasks',
    profiles: 'docs/agents/model-profiles.json',
    views: 'committed',
    viewsReason: 'Fixture',
    ...(json && { featurePlans: true }),
  };
  write('.harness.json', { workItems: config });
  write('docs/agents/model-profiles.json', { version: 1, profiles: [] });
  write(
    'docs/BACKLOG.md',
    '# Work\n\n<!-- recap:start -->\nDerived\n<!-- recap:end -->\n\n## Bugs\n\n### B-001\n\nBug\n\n---\n\n## Features\n\n### F-001\n\nFeature\n\n---\n\n',
  );
  migrateLedger(root, config);
  if (json) {
    rmSync(join(root, 'docs/work/records/B-001.md')); // a record without steps, which a project with step plans refuses
    write('docs/work/records/F-001.json', {
      version: 1,
      id: 'F-001',
      kind: 'feature',
      title: 'Feature',
      priority: 'P2',
      opened: DAY,
      reviewed: DAY,
    });
    write(
      'docs/work/records/F-001.md',
      '# F-001\n\n## Issue\n\nAn invented form.\n\n## Reproduce\n\nx\n\n## Check\n\nx\n\n## Notes\n\nx\n',
    );
  }
  const put = (status) => {
    write('docs/work/tasks/F-001-T01.json', {
      version: 1,
      id: 'F-001-T01',
      parent: 'F-001',
      title: 'T',
      goal: 'G',
      status,
      acceptance: ['Observable', '2026-12-30, built. Test: tools/test-x.mjs'],
      dependsOn: [],
      resources: ['src/a.ts'],
      capabilities: ['x'],
      privacy: 'local-only',
      validation: ['v'],
      escalation: ['e'],
      effort: { size: 'small', estimate: '0 h left', basis: 'Fixture', reviewed: DAY, agentHours: 0 },
    });
    write('docs/BACKLOG.md', renderLedger(root, config));
  };
  put('ready');
  const git = (...args) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], {
      cwd: root,
      stdio: 'ignore',
    });
  if (withGit) {
    git('init', '-q', '-b', 'main');
    git('add', '-A');
    git('commit', '-q', '-m', 'main');
    git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  }
  return { root, config, write, put };
}

test('check:work refuses the branch that closes the last step, and takes a note of the day', (t) => {
  const { root, config, write, put } = project(t);
  assert.doesNotThrow(() => checkWorkItems(root));
  put('closed');
  assert.throws(() => checkWorkItems(root), /F-001.*last open step/);
  const today = new Date();
  const day = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  write(`docs/work/notes/F-001/${day}-0900-stays-open.md`, 'F-001 stays open: the owner decides on the second form.\n');
  write('docs/BACKLOG.md', renderLedger(root, config)); // the view shows the note
  assert.doesNotThrow(() => checkWorkItems(root));
});

test('a default branch of another name, as .harness.json says it, is asked the same', (t) => {
  const { root, write, put } = project(t);
  const git = (...args) => execFileSync('git', args, { cwd: root, stdio: 'ignore' });
  git('update-ref', 'refs/remotes/origin/garden', 'HEAD');
  git('update-ref', '-d', 'refs/remotes/origin/main');
  write('.harness.json', { ...JSON.parse(readFileSync(join(root, '.harness.json'), 'utf8')), defaultBranch: 'garden' });
  put('closed');
  assert.throws(() => checkWorkItems(root), /F-001.*last open step/);
});

test('a bot that closes a step on its green merge may change nothing else: its branch is not refused, the record is named', (t) => {
  const { root, config, write, put, commit } = branch(t);
  put('closed');
  const file = 'docs/work/tasks/F-001-T01.json';
  const step = JSON.parse(readFileSync(join(root, file), 'utf8'));
  write(file, { ...step, acceptance: [...step.acceptance, '2026-12-30: closed by NERV (closing sweep).'] });
  write('docs/BACKLOG.md', renderLedger(root, config));
  commit();
  assert.deepEqual(checkWorkItems(root).allStepsClosed, ['F-001']);
});

test('the refusal says what check:rules asks too: a note alone does not satisfy it', () => {
  assert.match(ask().join(), /check:rules takes no note/);
});

/** The project with F-001 as a record that work:close may close (its human action is "No"). */
function closable(t) {
  const made = project(t, { withGit: false, json: false });
  made.write(
    'docs/work/records/F-001.md',
    [
      '### F-001',
      '',
      '**Feature**',
      '',
      '| Signal | Priority | Status | Effort |',
      '|:---:|---|---|---|',
      '| 🟡 | 🔶 P2 | Implemented | 🟢 Small |',
      '',
      '💻 **→ Human action required: No**<br />Next: ship it.',
      '',
      '<details>',
      '<summary>Next action, estimates and evidence</summary>',
      '',
      '**Next action / closure evidence:** Implemented.',
      '',
      '**Estimates:** Small. Not a measurement.',
      '',
      '</details>',
      '',
    ].join('\n'),
  );
  return made;
}

test('work:close with --step closes the last step and its record in one command', async (t) => {
  const { root, config } = closable(t);
  const done = await closeRecord(root, config, 'F-001', {
    step: 'F-001-T01',
    evidence: 'Merged in #9 with green CI',
    date: DAY,
  });
  assert.deepEqual(done.steps, ['F-001-T01']);
  assert.ok(!existsSync(join(root, 'docs/work/records/F-001.json')));
  assert.match(readFileSync(join(root, 'docs/work/tasks/F-001-T01.json'), 'utf8'), /"status": "closed"/);
});

test('work:close --step names a step of that record', async (t) => {
  const { root, config } = closable(t);
  await assert.rejects(
    closeRecord(root, config, 'F-001', { step: 'F-002-T01', evidence: 'x', date: DAY }),
    /F-002-T01 is not a step of F-001/,
  );
});

// ------------------------------------------------------------------- what the first version let through, or refused wrongly
test('a note that this branch adds counts on every later day, and so does one dated after the closing', () => {
  const text = 'F-001 stays open: the owner decides whether the second form is wanted.';
  assert.deepEqual(ask({ notes: [{ date: '2026-12-01', text, added: true }] }), []);
  assert.deepEqual(ask({ notes: [{ date: '2026-12-31', text }] }), []);
  assert.match(ask({ notes: [{ date: '2026-12-29', text }] }).join(), /F-001/, 'an older word is about an older state');
});

test('words that do not say that it stays open, and who decides, say nothing', () => {
  for (const text of [
    'No step is open any more; checked on the device.',
    'F-001 need not stay open, the owner agreed.',
    'F-001 no longer stays open; the owner said so.',
    "It doesn't stay open: seen on the device.",
    'F-001 stays open.',
    'The open form was seen live by the owner.',
  ])
    assert.match(ask({ notes: [{ date: DAY, text }] }).join(), /F-001/, text);
  for (const text of [
    'F-001 remains open: the owner decides on the second form.',
    'F-001 is kept open. A live check on Monday shows whether it holds.',
    'The last step is done. The record stays open for the look on the device.',
  ])
    assert.deepEqual(ask({ notes: [{ date: DAY, text }] }), [], text);
});

test('a note that this branch adds says it in a line of its own, which prose does not meet by chance (F-174-T32)', () => {
  const added = (text) => ask({ notes: [{ date: DAY, text, added: true }] }).join();
  for (const text of [
    'check:work asks for a word of the owner when a record stays open.',
    'The garden gate stays open while the test runs; the owner saw it.',
    'Built the form. The record stays open for the look on the device.',
    'Stays open: later.',
    'F-002 stays open: the owner decides on the gate.',
  ])
    assert.match(added(text), /F-001/, text);
  for (const text of [
    'Stays open: the owner decides on the second form.',
    'F-001 stays open: a live check on Monday shows whether it holds.',
    'Built the form.\n\n- **Stays open:** waits for the new printer.',
    '2026-12-30: F-001 stays open: the look on the device is left.',
  ])
    assert.equal(added(text), '', text);
  assert.match(ask().join(), /a line "Stays open: …"/, 'the message gives the line to copy');
});

test('the last open step that is deleted, not closed, is noticed', () => {
  assert.match(ask({ tasks: steps('closed') }).join(), /F-001.*last open step/);
  assert.match(ask({ tasks: [], before: new Map([['F-001-T01', 'planned']]) }).join(), /F-001.*last open step/);
});

/** The project on a branch of its own, with what the branch did committed on `day`. */
function branch(t, settings) {
  const made = project(t, settings);
  const git = (...args) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], {
      cwd: made.root,
      stdio: 'ignore',
      env: { ...process.env, GIT_COMMITTER_DATE: '2026-01-05T12:00:00Z', GIT_AUTHOR_DATE: '2026-01-05T12:00:00Z' },
    });
  git('switch', '-q', '-c', 'work');
  return { ...made, git, commit: () => (git('add', '-A'), git('commit', '-q', '-m', 'work')) };
}

test('the same commit passes on a later day: its note is the one of the closing, not of today', (t) => {
  const { root, config, write, put, commit } = branch(t);
  put('closed');
  commit();
  assert.throws(() => checkWorkItems(root), /F-001.*last open step/);
  write('docs/work/notes/F-001/2026-01-05-0900-stays-open.md', 'F-001 stays open: the owner decides on the form.\n');
  write('docs/BACKLOG.md', renderLedger(root, config));
  commit();
  assert.doesNotThrow(() => checkWorkItems(root));
});

test('a record that is still Markdown is asked too, and a word in the record itself counts when this branch adds it', (t) => {
  const { root, write, put, commit, config } = branch(t, { json: false });
  put('closed');
  commit();
  assert.throws(() => checkWorkItems(root), /F-001.*last open step/);
  const file = 'docs/work/records/F-001.md';
  write(file, `${readFileSync(join(root, file), 'utf8').trimEnd()}\n\nF-001 stays open: the owner decides.\n`);
  write('docs/BACKLOG.md', renderLedger(root, config));
  commit();
  assert.doesNotThrow(() => checkWorkItems(root));
});

test('the last open step that the branch deletes is noticed by check:work', (t) => {
  const { root, config, write, commit } = branch(t, { json: false });
  rmSync(join(root, 'docs/work/tasks/F-001-T01.json'));
  write('docs/BACKLOG.md', renderLedger(root, config));
  commit();
  assert.throws(() => checkWorkItems(root), /F-001.*last open step/);
});

test("work:close --step closes no step that is planned, waits, has work left or is the owner's", async (t) => {
  const { root, config, write } = closable(t);
  const file = 'docs/work/tasks/F-001-T01.json';
  const ready = JSON.parse(readFileSync(join(root, file), 'utf8'));
  const close = () => closeRecord(root, config, 'F-001', { step: 'F-001-T01', evidence: 'Merged in #9', date: DAY });
  write('docs/work/tasks/F-002-T01.json', { ...ready, id: 'F-002-T01', parent: 'F-002', status: 'planned' });
  for (const [change, why] of [
    [{ status: 'planned' }, /planned/],
    [{ dependsOn: ['F-002-T01'] }, /waits on F-002-T01/],
    [{ effort: { ...ready.effort, agentHours: 5 } }, /5 h/],
    [{ runner: 'owner' }, /owner/],
    [{ effort: { ...ready.effort, ownerHours: 0.5, ownerKind: 'decision' } }, /owner/],
  ]) {
    write(file, { ...ready, ...change });
    await assert.rejects(close(), why, JSON.stringify(change));
    assert.ok(existsSync(join(root, 'docs/work/records/F-001.md')), 'nothing changed');
  }
});

test('the command line takes --step <ID> and --step=<ID>, and its usage names it', (t) => {
  const tool = join(process.cwd(), 'core/tools/work-items.mjs');
  const run = (root, ...args) => spawnSync(process.execPath, [tool, ...args], { cwd: root, encoding: 'utf8' });
  for (const step of [['--step', 'F-001-T01'], ['--step=F-001-T01']]) {
    const { root } = closable(t);
    const r = run(root, 'close', 'F-001', ...step, '--evidence=Merged in #9', `--date=${DAY}`);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(readFileSync(join(root, 'docs/work/tasks/F-001-T01.json'), 'utf8'), /"status": "closed"/);
  }
  const { root } = closable(t);
  assert.match(run(root, 'close', 'F-001', '--step').stderr, /--step/);
  assert.match(run(root, 'nothing').stderr, /close <ID>.*--step <ID>/);
});

test('a note that waits for nothing keeps nothing open (F-174-T32)', () => {
  const added = (text) => ask({ notes: [{ date: DAY, text, added: true }] }).join();
  for (const text of [
    'Stays open: waits for nothing.',
    'Stays open: waits for nothing, the owner knows.',
    'Stays open: waits on nobody',
    'Stays open: nothing is left for the owner.',
    'Stays open: no live check is needed.',
  ])
    assert.match(added(text), /F-001/, text);
  assert.equal(added('Stays open: the owner has not decided yet.'), '');
});

test('a note that waits for no more than a later time keeps nothing open (F-174-T32)', () => {
  const added = (text) => ask({ notes: [{ date: DAY, text, added: true }] }).join();
  for (const what of [
    'later',
    'a good moment',
    'the right time',
    'a quiet moment to do it',
    'some other day',
    'another week',
    'better times',
    'a while',
    'now',
    'tomorrow',
    'an occasion',
    'somebody',
    'something',
  ])
    assert.match(added(`Stays open: waits for ${what}.`), /F-001/, what);
  for (const text of [
    'waits for the new printer',
    'waits for the next release',
    'waits for the timetable of the school',
    'waits for a good moment, which the owner names',
    'waits for the day sensor',
  ])
    assert.equal(added(`Stays open: ${text}.`), '', text);
});
