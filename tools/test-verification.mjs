import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { plan, history, policy, matches, summary } from '../core/tools/verification.mjs';
import { glob } from '../core/tools/impact-map.mjs';
const now = Date.parse('2026-11-08T12:00:00Z');
const settings = {
  enabled: true,
  workflow: 'ci.yml',
  fullJob: 'full-suite',
  risk: ['auth/**'],
  sources: ['src/**'],
  documentation: ['docs/**', 'README.md'],
  groups: [
    { id: 'core', paths: ['src/reminders.ts', 'test/reminders.test.ts'] },
    { id: 'browser', paths: ['web/**'] },
  ],
};
const fresh = { now, baseline: { run: 1, commit: 'a'.repeat(40), completed: '2026-11-07T12:00:00Z' }, merges: 1 };
test('current evidence selects only affected checks; documentation does not request app checks', () => {
  assert.deepEqual(plan(settings, { ...fresh, files: ['docs/note.md'] }).groups, []);
  assert.equal(plan(settings, { ...fresh, files: ['docs/note.md'] }).full, false);
  assert.deepEqual(plan(settings, { ...fresh, files: ['src/reminders.ts'] }).groups, ['core']);
  assert.equal(plan(settings, { ...fresh, files: ['src/reminders.ts'] }).full, false);
  assert.equal(matches('web/a/b.ts', 'web/**'), true);
  assert.equal(matches('web/a/b.ts', 'web/*'), false);
});
test('explicit, stale, PR-count, risk, unmapped and missing evidence request full checks', () => {
  for (const data of [
    { requested: true },
    { baseline: null },
    { merges: null },
    { merges: 10 },
    { baseline: { ...fresh.baseline, completed: '2026-11-01T12:00:00Z' } },
    { baseline: { ...fresh.baseline, completed: '2027-01-01' } },
    { files: ['auth/key.ts'] },
    { files: ['src/unknown.ts'] },
    { files: ['unknown.bin'] },
    { files: ['.harness.json'] },
    { files: ['.github/workflows/ci.yml'] },
  ]) {
    const p = plan(settings, { ...fresh, ...data });
    assert.equal(p.full, true, JSON.stringify(data));
    assert.deepEqual(p.groups, ['core', 'browser']);
  }
  assert.equal(plan(undefined, fresh).full, true);
  assert.throws(() => policy({ ...settings, prs: 0 }));
  assert.throws(() => policy({ ...settings, groups: [...settings.groups, settings.groups[0]] }));
});
function metadata({
  event = 'pull_request',
  marker = 'success',
  merged = true,
  head = 'a'.repeat(40),
  tested = 'a'.repeat(40),
  base = 'main',
  ancestor = true,
} = {}) {
  const calls = [];
  return {
    calls,
    base: 'main',
    now,
    ancestor: () => ancestor,
    countMerges: () => 3,
    api: async (path) => {
      calls.push(path);
      if (path.startsWith('actions/workflows/'))
        return {
          workflow_runs: [
            {
              id: 12,
              status: 'completed',
              conclusion: 'success',
              event,
              head_sha: tested,
              head_branch: 'main',
              pull_requests: [{ number: 5 }],
            },
          ],
        };
      if (path.includes('/jobs?'))
        return {
          jobs: [{ name: 'full-suite', status: 'completed', conclusion: marker, completed_at: '2026-11-07T12:00:00Z' }],
        };
      return {
        merged_at: merged ? '2026-11-07' : null,
        base: { ref: base },
        head: { sha: head },
        merge_commit_sha: 'b'.repeat(40),
      };
    },
  };
}
test('only successful full markers from exact tested heads that reached main reset freshness', async () => {
  const ok = await history(policy(settings), metadata());
  assert.equal(ok.baseline.run, 12);
  assert.equal(ok.merges, 3);
  for (const data of [
    { marker: 'skipped' },
    { marker: 'failure' },
    { merged: false },
    { head: 'c'.repeat(40) },
    { base: 'release' },
    { ancestor: false },
    { event: 'pull_request_target' },
  ])
    assert.equal((await history(policy(settings), metadata(data))).baseline, null, JSON.stringify(data));
  const scheduled = await history(policy(settings), metadata({ event: 'schedule' }));
  assert.equal(scheduled.baseline.commit, 'a'.repeat(40));
});
test('history failure remains explicit; invalid or partial history cannot become a baseline', async () => {
  await assert.rejects(
    history(policy(settings), {
      ...metadata(),
      api: async () => {
        throw Error('offline');
      },
    }),
    /offline/,
  );
  await assert.rejects(history(policy(settings), { ...metadata(), api: async () => ({}) }), /Invalid workflow history/);
});

test('deleted PR branches resolve through exact tested-commit associations', async () => {
  const source = metadata(),
    original = source.api;
  source.api = async (path) => {
    if (path.startsWith('commits/'))
      return [{ number: 5, merged_at: '2026-11-07', base: { ref: 'main' }, head: { sha: 'a'.repeat(40) } }];
    const value = await original(path);
    if (value.workflow_runs) value.workflow_runs[0].pull_requests = [];
    return value;
  };
  assert.equal((await history(policy(settings), source)).baseline.run, 12);
});

test('CLI joins real git staged, unstaged, deleted and untracked paths with integration counting', async (t) => {
  if (process.platform === 'win32') {
    t.skip('POSIX executable fixture; pure contracts remain portable');
    return;
  }
  const { mkdtempSync, mkdirSync, writeFileSync, chmodSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { execFileSync } = await import('node:child_process');
  const { run } = await import('../core/tools/verification.mjs');
  const root = mkdtempSync(join(tmpdir(), 'verification fixture '));
  try {
    const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
    git('init', '-q', '-b', 'main');
    git('config', 'user.name', 'Fixture');
    git('config', 'user.email', 'fixture@example.invalid');
    for (const folder of ['src', 'docs', 'web', 'bin']) mkdirSync(join(root, folder));
    writeFileSync(join(root, '.harness.json'), JSON.stringify({ verification: settings }));
    writeFileSync(join(root, 'src/reminders.ts'), 'original');
    writeFileSync(join(root, 'docs/old.md'), 'old');
    git('add', '.');
    git('commit', '-qm', 'baseline');
    const baseline = git('rev-parse', 'HEAD');
    writeFileSync(join(root, 'docs/new.md'), 'integration');
    git('add', '.');
    git('commit', '-qm', 'one squash or direct integration');
    git('update-ref', 'refs/remotes/origin/main', 'HEAD');
    writeFileSync(join(root, '.git/info/exclude'), 'bin/\n');
    writeFileSync(join(root, 'src/reminders.ts'), 'staged');
    git('add', 'src/reminders.ts');
    writeFileSync(join(root, 'src/reminders.ts'), 'unstaged');
    rmSync(join(root, 'docs/old.md'));
    writeFileSync(join(root, 'web/new.ts'), 'untracked');
    const gh = join(root, 'bin/gh');
    writeFileSync(
      gh,
      `#!${process.execPath}\nconst path=process.argv[3];const value=path.includes('/jobs?')?{jobs:[{name:'full-suite',status:'completed',conclusion:'success',completed_at:new Date(Date.now()-1000).toISOString()}]}:{workflow_runs:[{id:1,event:'workflow_dispatch',status:'completed',conclusion:'success',head_sha:${JSON.stringify(baseline)},head_branch:'main'}]};process.stdout.write(JSON.stringify(value));`,
    );
    chmodSync(gh, 0o755);
    const result = await run([], root, {
      ...process.env,
      // not the event of the CI run that runs this test
      GITHUB_EVENT_NAME: 'pull_request',
      GITHUB_EVENT_PATH: '',
      GITHUB_REPOSITORY: 'fixture/project',
      PATH: join(root, 'bin') + ':' + process.env.PATH,
    });
    assert.equal(result.full, false);
    assert.equal(result.baseline.mergedPRs, 1);
    assert.deepEqual(result.groups, ['core', 'browser']);
    assert.ok(result.files.includes('src/reminders.ts'));
    assert.ok(result.files.includes('docs/old.md'));
    assert.ok(result.files.includes('web/new.ts'));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// B-221-T01: on a push to main HEAD is origin/main, so the diff against it is empty. The push's own previous commit is the base.
// A repository after a push: `earlier` docs commits after the full run, then one commit per entry of `commits`; the push's
// previous commit is `before`, or else HEAD's parent. origin/main is HEAD, or `main` commits back from it (a topic
// branch); with `ahead`, main has already moved on past HEAD.
async function pushed(t, commits, { before, earlier = 0, main = 0, ahead = false } = {}) {
  const { mkdtempSync, mkdirSync, writeFileSync, chmodSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { execFileSync } = await import('node:child_process');
  const { run } = await import('../core/tools/verification.mjs');
  const root = mkdtempSync(join(tmpdir(), 'verification push '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (...args) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], {
      cwd: root,
      encoding: 'utf8',
    }).trim();
  const commit = (changes) => {
    for (const [path, text] of Object.entries(changes)) writeFileSync(join(root, path), text);
    git('add', '.');
    git('commit', '-qm', 'a merge');
  };
  git('init', '-q', '-b', 'main');
  for (const folder of ['src', 'docs', 'bin']) mkdirSync(join(root, folder));
  commit({
    '.harness.json': JSON.stringify({ verification: settings }),
    'src/reminders.ts': 'original',
    'docs/old.md': 'old',
  });
  const tested = git('rev-parse', 'HEAD');
  for (let i = 0; i < earlier; i++) commit({ 'docs/old.md': `earlier ${i}` });
  for (const changes of commits) commit(changes);
  git('update-ref', 'refs/remotes/origin/main', `HEAD~${main}`);
  if (ahead) {
    const head = git('rev-parse', 'HEAD');
    commit({ 'docs/old.md': 'the next merge' });
    git('update-ref', 'refs/remotes/origin/main', 'HEAD');
    git('checkout', '-q', '--detach', head);
  }
  writeFileSync(join(root, '.git/info/exclude'), 'bin/\nevent.json\n');
  writeFileSync(join(root, 'event.json'), JSON.stringify({ before: before ?? git('rev-parse', 'HEAD~1') }));
  const gh = join(root, 'bin/gh');
  writeFileSync(
    gh,
    `#!${process.execPath}\nconst path=process.argv[3];const value=path.includes('/jobs?')?{jobs:[{name:'full-suite',status:'completed',conclusion:'success',completed_at:new Date(Date.now()-1000).toISOString()}]}:{workflow_runs:[{id:1,event:'workflow_dispatch',status:'completed',conclusion:'success',head_sha:${JSON.stringify(tested)},head_branch:'main'}]};process.stdout.write(JSON.stringify(value));`,
  );
  chmodSync(gh, 0o755);
  return run([], root, {
    ...process.env,
    GITHUB_REPOSITORY: 'fixture/project',
    GITHUB_ACTIONS: 'true',
    GITHUB_EVENT_NAME: 'push',
    GITHUB_EVENT_PATH: join(root, 'event.json'),
    PATH: join(root, 'bin') + ':' + process.env.PATH,
  });
}
test('groups level, on a push: the change since the push’s previous commit selects the groups it touches (B-221-T01)', async (t) => {
  const merged = (changes, before) => pushed(t, [changes], { before });
  const source = await merged({ 'src/reminders.ts': 'merged' });
  assert.equal(source.full, false, String(source.reasons));
  assert.deepEqual(source.groups, ['core']);
  assert.deepEqual(source.files, ['src/reminders.ts']);
  const records = await merged({ 'docs/old.md': 'merged' });
  assert.deepEqual([records.full, records.groups], [false, []], 'a records-only merge starts no suite');
  for (const before of ['0'.repeat(40), 'f'.repeat(40)]) {
    const lost = await merged({ 'docs/old.md': 'merged' }, before);
    assert.equal(lost.full, true, `a previous commit ${before.slice(0, 4)} that cannot be read runs everything`);
    assert.deepEqual(lost.groups, ['core', 'browser']);
  }
});

test('groups level, on a push: the tenth merged PR since the full run asks for everything, the ninth does not (B-221-T01)', async (t) => {
  const docs = { 'docs/old.md': 'merged' };
  const ninth = await pushed(t, [docs], { earlier: 8 });
  assert.deepEqual([ninth.full, ninth.baseline.mergedPRs], [false, 9]);
  const tenth = await pushed(t, [docs], { earlier: 9 });
  assert.deepEqual([tenth.full, tenth.baseline.mergedPRs], [true, 10], 'the merge just pushed counts');
});

test('groups level, on a push to another branch: everything the branch changes counts, not only the last push (B-221-T01)', async (t) => {
  const topic = await pushed(t, [{ 'src/reminders.ts': 'topic' }, { 'docs/old.md': 'topic' }], { main: 2 });
  assert.deepEqual([topic.full, topic.groups], [false, ['core']]);
  assert.deepEqual(topic.files, ['docs/old.md', 'src/reminders.ts']);
});

test('groups level, on a push: main that has already moved on changes nothing (B-221-T01)', async (t) => {
  const late = await pushed(t, [{ 'src/reminders.ts': 'merged' }], { ahead: true });
  assert.deepEqual([late.full, late.groups], [false, ['core']]);
});

test('summary: one line names the mode, the groups, the file count and the evidence', () => {
  assert.equal(
    summary({
      full: false,
      reasons: ['Current full-run evidence; affected checks selected'],
      groups: ['backend', 'web'],
      files: ['a', 'b'],
      baseline: { run: 7, commit: '0123456789abcdef', completed: 'x' },
    }),
    'Verification: scoped, groups backend, web, 2 changed file(s); full-run evidence: run 7 at 0123456. Current full-run evidence; affected checks selected. (--verbose for the plan)',
  );
  assert.match(
    summary({ full: true, reasons: ['Scoped verification is not enabled'], groups: [], files: [] }),
    /^Verification: full, no affected groups, 0 changed file\(s\)\. Scoped/,
  );
});

// B-023: GitHub answering slowly must not make a run that finished before the check look as if it finished in the
// future. The completion time is compared with the time of the check, not with when history() started.
test('history keeps full-run evidence when the API answers slowly', async () => {
  const fixture = metadata();
  delete fixture.now;
  const api = fixture.api;
  let first = true;
  fixture.api = async (path) => {
    if (first) {
      first = false;
      await new Promise((resolve) => setTimeout(resolve, 1200));
    }
    const value = await api(path);
    if (Array.isArray(value.jobs))
      for (const job of value.jobs) job.completed_at = new Date(Date.now() - 1000).toISOString();
    return value;
  };
  const slow = await history(policy(settings), fixture);
  assert.equal(slow.baseline?.run, 12, 'a run completed one second before it was read is evidence');
});

// F-164-T01: the "records" level: a PR that changes only records skips the heavy CI steps; anything else runs everything.
const records = { enabled: true, level: 'records' };
/** A repository whose branch changes what `change` does; the real planner runs on it as CI runs it. */
async function recordsRun(t, change, { verification = records, env = {}, args = [], commit = true } = {}) {
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, existsSync, symlinkSync, chmodSync } =
    await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { dirname, join } = await import('node:path');
  const { execFileSync } = await import('node:child_process');
  const { run } = await import('../core/tools/verification.mjs');
  const root = mkdtempSync(join(tmpdir(), 'verification records '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (...a) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'gc.auto=0', ...a], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  const write = (path, text) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  git('init', '-q', '-b', 'main');
  write('.harness.json', JSON.stringify({ verification }));
  write('src/app.ts', 'a long enough line of code to be found as a rename\n');
  write('docs/work/records/F-001.md', 'a long enough line of a record to be found as a rename\n');
  git('add', '-A');
  git('commit', '-qm', 'main');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  git('checkout', '-q', '-b', 'work');
  change({
    git,
    write,
    remove: (path) => rmSync(join(root, path)),
    link: (target, path) => {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      symlinkSync(target, join(root, path));
    },
    executable: (path) => chmodSync(join(root, path), 0o755),
  });
  if (commit) {
    git('add', '-A');
    git('commit', '-q', '--allow-empty', '-m', 'work');
  }
  const out = join(root, '.git/output'),
    page = join(root, '.git/summary');
  const result = await run(['--github-output', ...args], root, {
    PATH: process.env.PATH,
    GITHUB_ACTIONS: 'true',
    GITHUB_EVENT_NAME: 'pull_request',
    GITHUB_HEAD_REF: 'work',
    GITHUB_OUTPUT: out,
    GITHUB_STEP_SUMMARY: page,
    ...env,
  });
  const read = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : '');
  return { result, output: read(out), page: read(page) };
}
const record = ({ write }) => write('docs/work/tasks/F-001-T01.json', '{}');

test('records level: a PR that changes only records skips the heavy steps and says so (F-164-T01)', async (t) => {
  for (const change of [
    record,
    ({ write }) => write('docs/archive/backlog-2026.md', 'x'),
    ({ write }) => write('docs/work/notes/F-001/2026-01-01-é.md', 'x'), // git quotes such a path unless asked not to
    ({ remove }) => remove('docs/work/records/F-001.md'),
  ]) {
    const { result, output, page } = await recordsRun(t, change);
    assert.equal(result.full, false, String(result.reasons));
    assert.equal(output, 'full=false\nrecords_only=true\n');
    assert.match(page, /records only.*heavy steps are skipped/i);
  }
});

test('records level: anything else runs everything (F-164-T01)', async (t) => {
  const beside = (path) => (f) => (record(f), f.write(path, 'changed\n'));
  for (const [what, change] of Object.entries({
    code: beside('src/app.ts'),
    'a rename out of the code': ({ git }) => git('mv', 'src/app.ts', 'docs/work/app.md'),
    'a rename into the code': ({ git }) => git('mv', 'docs/work/records/F-001.md', 'src/record.md'),
    'deleted code': (f) => (record(f), f.remove('src/app.ts')),
    'the style guide': beside('docs/STYLE-GUIDE.md'),
    'a style guide entry': beside('docs/style-guide/entries/x.md'),
    'the backlog rules': beside('docs/BACKLOG-RULES.md'),
    'a backlog procedure': beside('docs/backlog/records.md'),
    'an agent procedure': beside('docs/agents/verification.md'),
    'another page': beside('docs/guide.md'),
    'the README': beside('README.md'),
    'AGENTS.md': beside('AGENTS.md'),
    'a workflow': beside('.github/workflows/ci.yml'),
    'a tool': beside('tools/x.mjs'),
    'a package file': beside('package-lock.json'),
    'the settings': (f) => (record(f), f.write('.harness.json', JSON.stringify({ verification: records, x: 1 }))),
    'a look-alike folder': beside('sub/docs/work/x.md'),
    nothing: () => {},
  })) {
    const { result, output, page } = await recordsRun(t, change);
    assert.equal(result.full, true, what);
    assert.equal(output, 'full=true\nrecords_only=false\n', what);
    assert.match(page, /everything runs/i, what);
  }
  const dirty = await recordsRun(t, beside('src/new.ts'), { commit: false });
  assert.equal(dirty.result.full, true, 'untracked code');
});

test('records level: trains, main, manual, scheduled and merge-queue runs are full; so is --full (F-164-T01)', async (t) => {
  for (const env of [
    { GITHUB_HEAD_REF: 'train/7-8' },
    { GITHUB_EVENT_NAME: 'push' },
    { GITHUB_EVENT_NAME: 'workflow_dispatch' },
    { GITHUB_EVENT_NAME: 'schedule' },
    { GITHUB_EVENT_NAME: 'merge_group' },
    { GITHUB_EVENT_NAME: undefined },
    { GITHUB_HEAD_REF: undefined },
  ])
    assert.equal((await recordsRun(t, record, { env })).result.full, true, JSON.stringify(env));
  assert.equal((await recordsRun(t, record, { args: ['--full'] })).result.full, true);
  const local = { GITHUB_ACTIONS: undefined, GITHUB_EVENT_NAME: undefined, GITHUB_HEAD_REF: undefined };
  assert.equal((await recordsRun(t, record, { env: local })).result.full, false, 'a local run reads the diff alone');
});

test('records level: a diff that cannot be read, or a wrong setting, never skips (F-164-T01)', async (t) => {
  const lost = (f) => (record(f), f.git('update-ref', '-d', 'refs/remotes/origin/main'));
  const unread = await recordsRun(t, lost);
  assert.equal(unread.output, 'full=true\nrecords_only=false\n');
  assert.match(unread.page, /could not be read/);
  const unrelated = (f) => {
    f.git('checkout', '-q', '--orphan', 'other');
    record(f);
  };
  assert.equal((await recordsRun(t, unrelated)).result.full, true, 'no merge base');
  for (const wrong of [
    { level: 'record' },
    { records: 'docs/work/**' },
    { records: [] },
    { records: ['**'] },
    { records: ['tools/**'] },
    { notRecords: [''] },
  ])
    await assert.rejects(
      recordsRun(t, record, { verification: { ...records, ...wrong } }),
      /verification/i,
      JSON.stringify(wrong),
    );
});

test('records level: a project widens the list under docs/ and takes out what its tests read (F-164-T01)', async (t) => {
  const guide = ({ write }) => write('docs/guide/x.md', 'x');
  const wider = { ...records, records: ['docs/work/**', 'docs/guide/**', 'docs/agents/**'] };
  assert.equal((await recordsRun(t, guide, { verification: wider })).result.full, false);
  const rules = ({ write }) => write('docs/agents/x.md', 'x');
  assert.equal((await recordsRun(t, rules, { verification: wider })).result.full, true, 'rule files are never records');
  const read = { ...records, notRecords: ['docs/work/tasks/**'] };
  assert.equal((await recordsRun(t, record, { verification: read })).result.full, true);
});

test('records level: a moved submodule is a change, also when .gitmodules hides it (review of #676)', async (t) => {
  const moved = (f) => {
    const point = (commit) => f.git('update-index', '--add', '--cacheinfo', `160000,${commit},vendor/lib`);
    f.write('.gitmodules', '[submodule "lib"]\n\tpath = vendor/lib\n\turl = ../lib\n\tignore = all\n');
    f.git('add', '.gitmodules');
    point('1'.repeat(40));
    f.git('commit', '-qm', 'main has a submodule');
    f.git('update-ref', 'refs/remotes/origin/main', 'HEAD');
    record(f);
    f.git('add', 'docs');
    point('2'.repeat(40));
    f.git('commit', '-qm', 'work');
  };
  const { result } = await recordsRun(t, moved, { commit: false });
  assert.equal(result.full, true, String(result.reasons));
  assert.ok(result.files.includes('vendor/lib'));
});

test('records level: only plain .md and .json files are records, and none that a link reaches (review of #676)', async (t) => {
  for (const [what, change] of Object.entries({
    'a script': (f) => (record(f), f.write('docs/work/run.mjs', 'x')),
    'a test': (f) => (record(f), f.write('docs/work/tasks/a.test.mjs', 'x')),
    'an image': (f) => (record(f), f.write('docs/audits/x.png', 'x')),
    'a file without a type': (f) => (record(f), f.write('docs/work/run', 'x')),
    'an executable record': (f) => (record(f), f.executable('docs/work/tasks/F-001-T01.json')),
    'a link named as a record': (f) => (record(f), f.link('../../../src/app.ts', 'docs/work/records/F-002.md')),
    'a record the code links to': (f) => (record(f), f.link('../docs/work/tasks/F-001-T01.json', 'src/data.json')),
  }))
    assert.equal((await recordsRun(t, change)).result.full, true, what);
  // the link is already on main, so only the record it reaches changes
  for (const [what, target, path] of [
    ['a link to the record', '../docs/work/tasks/F-001-T01.json', 'src/data.json'],
    ['a link to its folder', '../docs/work', 'src/work'],
    ['a link to a folder above it', '../docs', 'src/docs'],
  ])
    for (const last of [record, (f) => f.remove('docs/work/tasks/F-001-T01.json')]) {
      const linked = (f) => {
        f.write('docs/work/tasks/F-001-T01.json', '{"old": true}');
        f.link(target, path);
        f.git('add', '-A');
        f.git('commit', '-qm', 'main has the link');
        f.git('update-ref', 'refs/remotes/origin/main', 'HEAD');
        last(f);
      };
      assert.equal((await recordsRun(t, linked)).result.full, true, what);
    }
  const elsewhere = (f) => {
    f.link('app.ts', 'src/other.ts');
    f.git('add', '-A');
    f.git('commit', '-qm', 'main has a link');
    f.git('update-ref', 'refs/remotes/origin/main', 'HEAD');
    record(f);
  };
  assert.equal((await recordsRun(t, elsewhere)).result.full, false, 'a link that reaches no record changes nothing');
});

// Review of #676: the change under test never decides whether its own tests run. The step's own script is run here, as
// the runner does, on a branch whose planner always answers "records only".
test('CI: a planner that lies cannot skip its own tests; trains and main never ask it (review of #676)', async (t) => {
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const liar =
    "import { appendFileSync } from 'node:fs';\nappendFileSync(process.env.GITHUB_OUTPUT, 'full=false\\nrecords_only=true\\n');\n";
  const real = readFileSync(new URL('../core/tools/verification.mjs', import.meta.url), 'utf8');
  for (const file of [
    '.github/workflows/ci.yml',
    'angular/.github/workflows/ci.yml',
    'solution/.github/workflows/ci.yml',
  ]) {
    const step = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
      .split(/\n(?= {6}- )/)
      .find((s) => /id: plan$/m.test(s));
    assert.match(
      step,
      /if: github\.event_name == 'pull_request' && !startsWith\(github\.head_ref, 'train\/'\)\n/,
      `${file}: the workflow itself keeps main and trains full`,
    );
    const block = /run: \|\n((?: {10}.*\n?)+)/.exec(step);
    const script = block ? block[1].replace(/^ {10}/gm, '') : /run: (.*)/.exec(step)[1];
    const plan = (onMain, changes) => {
      const root = mkdtempSync(join(tmpdir(), 'verification liar '));
      t.after(() => rmSync(root, { recursive: true, force: true }));
      const git = (...a) =>
        spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'gc.auto=0', ...a], {
          cwd: root,
          encoding: 'utf8',
        });
      const commit = (files) => {
        for (const [path, text] of Object.entries(files)) {
          mkdirSync(join(root, path, '..'), { recursive: true });
          writeFileSync(join(root, path), text);
        }
        git('add', '-A');
        assert.equal(git('commit', '-qm', 'x').status, 0);
      };
      git('init', '-q', '-b', 'main');
      commit({ '.harness.json': JSON.stringify({ verification: records }), 'src/a.ts': 'fine\n', ...onMain });
      git('update-ref', 'refs/remotes/origin/main', 'HEAD');
      git('checkout', '-q', '-b', 'work');
      commit(changes);
      const temp = join(root, '.git/runner temp');
      mkdirSync(temp);
      const out = join(temp, 'output');
      writeFileSync(out, '');
      const r = spawnSync('bash', ['-e', '-c', script], {
        cwd: root,
        encoding: 'utf8',
        env: {
          PATH: process.env.PATH,
          RUNNER_TEMP: temp,
          GITHUB_OUTPUT: out,
          GITHUB_ACTIONS: 'true',
          GITHUB_EVENT_NAME: 'pull_request',
          GITHUB_HEAD_REF: 'work',
        },
      });
      return { status: r.status, output: readFileSync(out, 'utf8') };
    };
    const onMain = { 'tools/verification.mjs': real };
    const lied = plan(onMain, { 'tools/verification.mjs': liar, 'src/a.ts': 'broken\n' });
    assert.equal(lied.output, 'full=true\nrecords_only=false\n', file);
    const alone = plan(onMain, { 'tools/verification.mjs': liar });
    assert.equal(alone.output, 'full=true\nrecords_only=false\n', `${file}: only the planner changes`);
    const first = plan({}, { 'tools/verification.mjs': liar });
    assert.notEqual(first.status, 0, `${file}: main has no planner yet`);
    assert.equal(first.output, '', `${file}: so nothing is skipped`);
    const honest = plan(onMain, { 'docs/work/records/F-001.md': 'x\n' });
    assert.equal(honest.output, 'full=false\nrecords_only=true\n', `${file}: records only`);
  }
});

test('CI: jobs keep running, only the heavy steps wait on the plan, and record checks never do (F-164-T01)', async () => {
  const { readFileSync } = await import('node:fs');
  const steps = (file) =>
    readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
      .split(/\n(?= {6}- )/)
      .slice(1);
  const ONLY = /if: .*records_only != 'true'/;
  for (const [file, heavy] of Object.entries({
    '.github/workflows/ci.yml': [/npm run test:tools/, /coverage-v8\.mjs/],
    'angular/.github/workflows/ci.yml': [
      /npx ng test/,
      /coverage-table\.mjs/,
      /npx tsc/,
      /npm run build/,
      /playwright install/,
      /--grep @axe/,
      /--grep-invert @axe/,
    ],
    'solution/.github/workflows/ci.yml': [],
  })) {
    const all = steps(file);
    const planned = all.filter((s) => /verification\.mjs"? --github-output/.test(s));
    assert.equal(planned.length, 1, file);
    assert.match(planned[0], /id: plan/);
    assert.match(planned[0], /continue-on-error: true/, `${file}: a failed plan runs everything`);
    for (const command of heavy) {
      const found = all.filter((s) => command.test(s));
      assert.ok(found.length, `${file}: ${command}`);
      for (const s of found) assert.match(s, ONLY, `${file}: ${command}`);
    }
    for (const s of all.filter((x) => !heavy.some((command) => command.test(x))))
      assert.doesNotMatch(s, ONLY, `${file}: only heavy steps are skipped`);
    assert.doesNotMatch(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), /^ {4}if: .*records_only/m, file);
  }
});

test('a tool test that reads a live record fails, also through a program it starts (F-164-T01)', () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const guard = new URL('./no-live-records.mjs', import.meta.url).href;
  const run = (code, env = {}) =>
    spawnSync(process.execPath, ['--import', guard, '--input-type=module', '-e', code], {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, NODE_OPTIONS: '', ...env },
    });
  const read = "import { readdirSync } from 'node:fs'; readdirSync('docs/work/records');";
  assert.match(run(read).stderr, /reads the live record docs\/work\/records: use tools\/fixture-records\.mjs/);
  const child = run(
    `import { spawnSync } from 'node:child_process';
     const r = spawnSync(process.execPath, ['--input-type=module', '-e', ${JSON.stringify(read)}], { encoding: 'utf8' });
     console.log(r.status, r.stderr);`,
  );
  assert.match(child.stdout, /^1 [\s\S]*reads the live record docs\/work\/records/);
  assert.equal(run("import { readFileSync } from 'node:fs'; readFileSync('README.md');").status, 0);
});

// B-213: `**/` is any number of folders, none included, for the planner and for the impact map's own copy of the matcher.
test('B-213-T01: a **/ pattern matches the top folder too, as risk, source, documentation and group', () => {
  for (const [file, pattern, hit] of [
    ['x.md', '**/x.md', true],
    ['a/b/x.md', '**/x.md', true],
    ['ax.md', '**/x.md', false],
    ['src/a.ts', 'src/**/*.ts', true],
    ['src/b/c/a.ts', 'src/**/*.ts', true],
    ['srca.ts', 'src/**/*.ts', false],
    ['x.md', '**/**/x.md', true],
    ['web/a/b.ts', 'web/**', true],
    ['web', 'web/**', false],
  ]) {
    assert.equal(matches(file, pattern), hit, `planner: ${pattern} on ${file}`);
    assert.equal(glob(pattern).test(file), hit, `impact map: ${pattern} on ${file}`);
  }
  const p = {
    ...settings,
    risk: ['**/*.sql', 'src/**/auth*.ts'],
    sources: ['lib/**/*.md'],
    documentation: ['**/*.md'],
    groups: [
      { id: 'core', paths: ['src/**', '*.sql'] },
      { id: 'browser', paths: ['web/**/*.css'] },
    ],
  };
  const planned = (file) => plan(p, { ...fresh, files: [file] });
  for (const file of ['schema.sql', 'src/auth.ts', 'lib/x.md']) assert.equal(planned(file).full, true, file);
  assert.deepEqual([planned('note.md').full, planned('note.md').groups], [false, []]);
  assert.deepEqual([planned('web/a.css').full, planned('web/a.css').groups], [false, ['browser']]);
});

test('B-213-T01: records level: a **/ pattern in notRecords takes out a file in the top folder it names', async (t) => {
  const read = { ...records, notRecords: ['docs/work/**/F-001-T01.json', '**/BACKLOG.md'] };
  assert.equal((await recordsRun(t, record, { verification: read })).result.full, true);
  const top = { ...records, notRecords: ['docs/work/tasks/**/F-001-T01.json'] };
  assert.equal((await recordsRun(t, record, { verification: top })).result.full, true);
});
