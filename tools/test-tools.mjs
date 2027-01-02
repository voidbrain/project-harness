// Behavioural tests for the copied tools (AGENTS, Checks before you finish): each test builds throwaway git
// repositories (a published template with release tags, a project with an origin) and runs the real tool from
// core/tools against them. Run with: npm run test:tools. Live ci-status is not covered here; Angular fixtures
// cover version-specific text rules with a neutral TS stub, not the real compiler/unused-export analysis.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import {
  chmodSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  existsSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { copyLander } from './merge-train-fixture.mjs';

const core = fileURLToPath(new URL('../core/tools/', import.meta.url));
// B-204: a check-conventions fixture whose result depends on the parsed code uses this repository's TypeScript.
const REAL_TYPESCRIPT = `module.exports=require(${JSON.stringify(createRequire(import.meta.url).resolve('typescript'))});`;
// git without the user's config (signing, hooks, default branch) and a fixed identity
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
delete env.HARNESS_HOME;
delete env.GITHUB_ACTIONS;
delete env.GITHUB_REF; // a PR's CI run sets it: check-backlog would treat every fixture as that PR
delete env.PR_NUMBER;
// merge-when-green's machine-wide lander locks stay in this run's own folder, never the user's cache
env.XDG_CACHE_HOME = mkdtempSync(join(tmpdir(), 'harness cache '));
process.on('exit', () => rmSync(env.XDG_CACHE_HOME, { recursive: true, force: true }));

const git = (cwd, ...args) =>
  execFileSync('git', args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const tmp = (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness test ')); // a space in the path, on purpose
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const write = (dir, files) => {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`);
  }
};
const run = (dir, tool, args = [], extra = {}) => {
  const r = spawnSync(process.execPath, [join(dir, 'tools', tool), ...args], {
    cwd: dir,
    env: { ...env, ...extra },
    encoding: 'utf8',
  });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
const conventionsTool = (dir) => {
  const all = ['check-conventions', 'convention-imports', 'hand-built', 'library-styles', 'literal-colours'];
  for (const f of all.map((name) => `${name}.mjs`))
    cpSync(fileURLToPath(new URL(`../angular/tools/${f}`, import.meta.url)), join(dir, 'tools', f));
};
const commitAll = (dir, message) => {
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', message);
  return git(dir, 'rev-parse', 'HEAD');
};
// a bare repository standing in for GitHub, with `dir` pushed to it and tracking it
const publish = (t, dir, branch = 'main') => {
  const remote = join(tmp(t), 'remote.git');
  git(dir, 'clone', '-q', '--bare', dir, remote);
  git(dir, 'remote', 'add', 'origin', remote);
  git(dir, 'fetch', '-q', '--tags', 'origin');
  git(dir, 'branch', '-q', `--set-upstream-to=origin/${branch}`);
  git(dir, 'remote', 'set-head', 'origin', '-a');
  return remote;
};
const lines = (changes = {}) => Array.from({ length: 10 }, (_, i) => changes[i] ?? `line ${i}`).join('\n') + '\n';

// ---------------------------------------------------------------------------------------------------- check-harness

// A template with two releases: v1.1.0 changes the first line of every file.
function template(t, latest = {}) {
  const dir = tmp(t);
  git(dir, 'init', '-q', '-b', 'main');
  for (const [version, files] of [
    ['1.0.0', { 'core/tools/demo.mjs': lines(), 'core/tools/fork.mjs': lines(), 'core/AGENTS.md': 'rule A\n' }],
    [
      '1.1.0',
      {
        'core/tools/demo.mjs': lines({ 0: 'template 0' }),
        'core/tools/fork.mjs': lines({ 0: 'template 0' }),
        'core/AGENTS.md': 'rule B\n',
        ...latest,
      },
    ],
  ]) {
    write(dir, { ...files, VERSION: `${version}\n` });
    commitAll(dir, version);
    git(dir, 'tag', '-a', `v${version}`, '-m', version);
  }
  publish(t, dir);
  return dir;
}

function project(t, home, { version = '1.1.0', files = {}, forked } = {}) {
  const dir = tmp(t);
  cpSync(join(core, 'check-harness.mjs'), join(dir, 'tools', 'check-harness.mjs'));
  write(dir, {
    '.harness.json': {
      template: { path: home },
      version,
      copied: { 'tools/demo.mjs': 'core/tools/demo.mjs' },
      ...(forked && { forked: { 'tools/fork.mjs': { from: 'core/tools/fork.mjs', ...forked } } }),
      adapted: { 'AGENTS.md': 'core/AGENTS.md' },
    },
    'tools/demo.mjs': lines({ 0: 'template 0' }),
    'AGENTS.md': 'project rules\n',
    ...files,
  });
  return dir;
}
const harness = (dir, home, args = [], extra = {}) =>
  run(dir, 'check-harness.mjs', args, { HARNESS_HOME: home, ...extra });

test('check-harness: a project on the latest release with untouched copies is quiet', (t) => {
  const home = template(t);
  const r = harness(project(t, home), home);
  assert.equal(r.code, 0);
  assert.match(r.out, /^Harness: on template v1\.1\.0; copied files match it\.\n$/);
});

// B-020: inside the template itself, an edited copy that matches its own source is unreleased work, not project drift.
test('check-harness: in the template repository, unreleased copies are named once, with no project advice', (t) => {
  const home = template(t);
  cpSync(join(core, 'check-harness.mjs'), join(home, 'tools', 'check-harness.mjs'));
  write(home, {
    '.harness.json': { version: '1.1.0', copied: { 'tools/demo.mjs': 'core/tools/demo.mjs' } },
    'core/tools/demo.mjs': lines({ 0: 'unreleased 0' }),
    'tools/demo.mjs': lines({ 0: 'unreleased 0' }),
  });
  const r = harness(home, home);
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /differs from template|goes back into the template|fork/);
  assert.match(r.out, /^Unreleased since v1\.1\.0 \(ships with the next release\): tools\/demo\.mjs\.$/m);
  write(home, { 'tools/demo.mjs': lines({ 0: 'stale copy 0' }) });
  assert.match(
    harness(home, home).out,
    /tools\/demo\.mjs differs from its source core\/tools\/demo\.mjs: copy it \(cp core\/tools\/demo\.mjs tools\/demo\.mjs\)\./,
  );
});

test('check-harness: a relative template path resolves from the main checkout, also in a worktree at another depth', (t) => {
  const home = template(t);
  const dir = project(t, home);
  const stamp = JSON.parse(readFileSync(join(dir, '.harness.json'), 'utf8'));
  stamp.template.path = relative(dir, home);
  write(dir, { '.harness.json': stamp });
  git(dir, 'init', '-q', '-b', 'main');
  commitAll(dir, 'project');
  const nested = join(dir, '.claude', 'worktrees', 'task');
  git(dir, 'worktree', 'add', '-q', nested);
  for (const cwd of [dir, nested]) {
    const r = run(cwd, 'check-harness.mjs');
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /on template v1\.1\.0/, cwd);
  }
});

test('check-harness: a newer release asks to copy an untouched file and reconcile an adapted one', (t) => {
  const home = template(t);
  const r = harness(
    project(t, home, {
      version: '1.0.0',
      files: {
        'tools/demo.mjs': lines(),
        'AGENTS.md': 'rules\n> Project override (harness rule: A): not A, because B.\n',
      },
    }),
    home,
  );
  assert.equal(r.code, 0);
  assert.match(r.out, /tools\/demo\.mjs: template v1\.1\.0 updated it; copy core\/tools\/demo\.mjs/);
  assert.match(r.out, /AGENTS\.md: .* reconcile by hand, keeping its 1 project override\(s\)/);
  assert.match(r.out, /Harness template v1\.1\.0 is out \(this project is on v1\.0\.0\)/);
});

// C13 (coordinator:F-020, F-116-T01): the reconcile waits while the template backlog has open records, unless a
// release since the project's version marks a safety or privacy fix.
test('check-harness: a newer release waits while the template backlog is open, not for a safety fix', (t) => {
  const waiting = template(t, { 'docs/work/records/F-001.md': '### F-001\n' });
  const r = harness(project(t, waiting, { version: '1.0.0' }), waiting);
  assert.equal(r.code, 0);
  assert.match(r.out, /The template backlog has 1 open record\(s\): reconcile the harness waits until it is empty/);
  const urgent = template(t, {
    'docs/work/records/F-001.md': '### F-001\n',
    'CHANGELOG.md':
      '# Changelog\n\n## 1.1.0, 2026-12-02\n\n- **Safety or privacy fix**: invented.\n\n## 1.0.0, 2026-12-01\n',
  });
  const s = harness(project(t, urgent, { version: '1.0.0' }), urgent);
  assert.match(s.out, /marks a safety or privacy fix: reconcile the harness now/);
  assert.doesNotMatch(s.out, /reconcile the harness waits/);
});

// B-129: a file the latest release copies only for a stack the project does not have (the solution coordinator's
// pages) is named for deletion, and --strict fails until it is gone; a project with that stack keeps it quietly.
test('check-harness: a copy that only another stack receives is named for deletion and fails --strict', (t) => {
  const home = template(t, {
    'core/.harness.json': { copied: { 'tools/demo.mjs': 'core/tools/demo.mjs' } },
    'solution/.harness.fragment.json': { stacks: ['solution'], copied: { 'docs/coord.md': 'core/docs/coord.md' } },
    'core/docs/coord.md': 'coordinator page\n',
  });
  const dir = project(t, home, { files: { 'docs/coord.md': 'coordinator page\n' } });
  const stamp = JSON.parse(readFileSync(join(dir, '.harness.json'), 'utf8'));
  stamp.stacks = ['core'];
  stamp.copied['docs/coord.md'] = 'core/docs/coord.md';
  write(dir, { '.harness.json': stamp });
  const r = harness(dir, home, ['--strict']);
  assert.equal(r.code, 1, r.out);
  assert.match(
    r.out,
    /docs\/coord\.md: template v1\.1\.0 copies it only for the solution stack, which this project does not have: delete it and drop it from "copied" in \.harness\.json\./,
  );
  stamp.stacks = ['core', 'solution'];
  write(dir, { '.harness.json': stamp });
  const coordinator = harness(dir, home, ['--strict']);
  assert.equal(coordinator.code, 0, coordinator.out);
  assert.match(coordinator.out, /^Harness: on template v1\.1\.0; copied files match it\.\n$/);
});

// B-138: a copied file whose source the latest release removed is named for deletion, never as an update to copy.
test('check-harness: a copy the latest release removed is named as removed and fails --strict until it is gone', (t) => {
  const home = template(t);
  git(home, 'rm', '-q', 'core/tools/demo.mjs');
  write(home, { VERSION: '1.2.0\n' });
  commitAll(home, '1.2.0');
  git(home, 'tag', '-a', 'v1.2.0', '-m', '1.2.0');
  git(home, 'push', '-q', '--follow-tags', 'origin', 'main');
  const dir = project(t, home);
  let r = harness(dir, home, ['--strict']);
  assert.equal(r.code, 1, r.out);
  assert.match(
    r.out,
    /tools\/demo\.mjs: template v1\.2\.0 removed core\/tools\/demo\.mjs: delete it and drop it from "copied" in \.harness\.json/,
  );
  assert.doesNotMatch(r.out, /updated it; copy/);
  rmSync(join(dir, 'tools/demo.mjs'));
  const stamp = JSON.parse(readFileSync(join(dir, '.harness.json'), 'utf8'));
  write(dir, { '.harness.json': { ...stamp, version: '1.2.0', copied: {} } });
  r = harness(dir, home, ['--strict']);
  assert.equal(r.code, 0, r.out);
});

test('check-harness: --strict fails only when a copied file differs or the template is missing', (t) => {
  const home = template(t);
  const dir = project(t, home);
  assert.equal(harness(dir, home, ['--strict']).code, 0, 'untouched copies on the latest release pass');
  const copied = Object.keys(JSON.parse(readFileSync(join(dir, '.harness.json'), 'utf8')).copied)[0];
  write(dir, { [copied]: `${readFileSync(join(dir, copied), 'utf8')}changed here\n` });
  const r = harness(dir, home, ['--strict']);
  assert.equal(r.code, 1);
  assert.match(r.out, /Strict: copied files do not all match/);
  assert.equal(harness(dir, home).code, 0, 'without --strict it still only warns');
  const missing = join(tmp(t), 'nowhere');
  assert.equal(
    harness(project(t, missing), missing, ['--strict'], { CI: 'true' }).code,
    1,
    'no template: nothing was checked',
  );
  assert.equal(
    harness(project(t, home, { version: '9.9.9' }), home, ['--strict']).code,
    1,
    'a version with no tag was not compared',
  );
  const broken = project(t, home);
  write(broken, { '.harness.json': '{ not json' });
  assert.equal(harness(broken, home, ['--strict']).code, 1, 'an unreadable stamp was not compared');
  const none = project(t, home);
  rmSync(join(none, '.harness.json'));
  assert.equal(harness(none, home, ['--strict']).code, 1, 'no stamp: nothing was compared');
});

test('check-harness: a copy changed only here differs; changed on both sides conflicts', (t) => {
  const home = template(t);
  assert.match(
    harness(project(t, home, { files: { 'tools/demo.mjs': lines({ 0: 'template 0', 5: 'local' }) } }), home).out,
    /tools\/demo\.mjs differs from template v1\.1\.0/,
  );
  assert.match(
    harness(project(t, home, { version: '1.0.0', files: { 'tools/demo.mjs': lines({ 5: 'local' }) } }), home).out,
    /tools\/demo\.mjs: CONFLICT/,
  );
});

test('check-harness: a fork that does not overlap the release merges cleanly, and --merge moves its base', (t) => {
  const home = template(t);
  const dir = project(t, home, {
    files: { 'tools/fork.mjs': lines({ 9: 'project 9' }) },
    forked: { base: '1.0.0', why: 'test' },
  });
  assert.match(
    harness(dir, home).out,
    /tools\/fork\.mjs: forked, and template v1\.1\.0 changed it; the merge is clean/,
  );
  const merged = harness(dir, home, ['--merge']);
  assert.match(merged.out, /merged template v1\.1\.0 cleanly; its fork base is now 1\.1\.0/);
  assert.equal(readFileSync(join(dir, 'tools/fork.mjs'), 'utf8'), lines({ 0: 'template 0', 9: 'project 9' }));
  assert.equal(JSON.parse(readFileSync(join(dir, '.harness.json'), 'utf8')).forked['tools/fork.mjs'].base, '1.1.0');
  assert.match(
    harness(dir, home).out,
    /^Harness: on template v1\.1\.0; copied files match it, 1 fork\(s\) merged up to date\.\n$/,
  );
});

test('check-harness: an overlapping fork conflicts; --merge writes markers and keeps the base', (t) => {
  const home = template(t);
  const dir = project(t, home, {
    files: { 'tools/fork.mjs': lines({ 0: 'project 0' }) },
    forked: { base: '1.0.0', why: 'test' },
  });
  assert.match(
    harness(dir, home).out,
    /tools\/fork\.mjs: forked, and template v1\.1\.0 changed it: CONFLICT in 1 place\(s\)/,
  );
  assert.match(harness(dir, home, ['--merge']).out, /merged template v1\.1\.0 with 1 conflict\(s\)/);
  assert.match(
    readFileSync(join(dir, 'tools/fork.mjs'), 'utf8'),
    /^<<<<<<< project\nproject 0\n=======\ntemplate 0\n>>>>>>> template\n/,
  );
  assert.equal(JSON.parse(readFileSync(join(dir, '.harness.json'), 'utf8')).forked['tools/fork.mjs'].base, '1.0.0');
});

test('check-harness: a fork without a reason or with an unknown base is reported', (t) => {
  const home = template(t);
  const r = harness(project(t, home, { files: { 'tools/fork.mjs': lines() }, forked: { base: '0.9.0' } }), home);
  assert.match(r.out, /forked without a reason/);
  assert.match(r.out, /at v0\.9\.0, but the template has no such tag/);
});

test('check-harness: a release tag the template lacks, a malformed stamp and a missing clone never fail', (t) => {
  const home = template(t);
  assert.match(
    harness(project(t, home, { version: '9.9.9' }), home).out,
    /names version 9\.9\.9, which the template .* has no tag for/,
  );
  const broken = project(t, home);
  write(broken, { '.harness.json': '{ not json' });
  const r = harness(broken, home);
  assert.equal(r.code, 0);
  assert.match(r.out, /\.harness\.json is not valid JSON/);
  const missing = join(tmp(t), 'nowhere');
  assert.match(harness(project(t, missing), missing).out, /^! Harness template not found at .*nowhere/m);
  assert.match(harness(project(t, missing), missing, [], { CI: 'true' }).out, /^Harness template not found/m); // CI: a note, not a warning
});

test('check-harness: an unreachable, stale or dirty template clone is reported (online first)', (t) => {
  const home = template(t);
  const dir = project(t, home);
  // behind: the published template gets a commit the clone has not pulled
  const other = tmp(t);
  git(other, 'clone', '-q', git(home, 'remote', 'get-url', 'origin'), '.');
  write(other, { 'README.md': 'new\n' });
  commitAll(other, 'later');
  git(other, 'push', '-q', 'origin', 'main');
  assert.match(harness(dir, home).out, /is 1 commit\(s\) behind its remote/);
  // dirty, then unreachable
  write(home, { 'scratch.txt': 'x\n' });
  assert.match(harness(dir, home).out, /has uncommitted changes/);
  git(home, 'remote', 'set-url', 'origin', join(tmp(t), 'gone.git'));
  assert.match(harness(dir, home).out, /Could not reach the template's remote/);
});

// -------------------------------------------------------------------------------------------------- check-freshness

// A project whose backlog was reconciled at its first commit, published to a bare origin.
const FRESH = ['check-freshness.mjs', 'due.mjs', 'impact-map.mjs'];
function freshProject(t, { branch = 'main', stamp = {}, audit = '2026-10-29' } = {}) {
  const dir = tmp(t);
  git(dir, 'init', '-q', '-b', branch);
  for (const f of FRESH) cpSync(join(core, f), join(dir, 'tools', f));
  write(dir, {
    'src/app.txt': 'v1\n',
    [`docs/audits/${audit}.md`]: '# audit\n',
    // F-164-T01 (deliberate change): the planner is off with its reason, so a fresh fixture has nothing to report
    '.harness.json': { verification: { enabled: false, reason: 'Fixture: no CI.' }, ...stamp },
    'docs/BACKLOG.md': 'x\n',
    'docs/areas.json': JSON.stringify({ areas: [{ id: 'core', title: 'Core' }] }),
  });
  const sha = commitAll(dir, 'start');
  write(dir, {
    'docs/BACKLOG.md': `# Backlog\n\nCurrent work ledger, reviewed against ${branch} \`${sha.slice(0, 7)}\`.\n`,
  });
  commitAll(dir, 'Backlog: reconcile');
  publish(t, dir, branch);
  return dir;
}
const land = (dir, { branch = 'main', pr, files, squash = false }) => {
  if (squash) {
    write(dir, files);
    commitAll(dir, `Feature ${pr} (#${pr})`);
  } else {
    git(dir, 'switch', '-q', '-c', `feature-${pr}`);
    write(dir, files);
    commitAll(dir, `work for ${pr}`);
    git(dir, 'switch', '-q', branch);
    git(dir, 'merge', '-q', '--no-ff', '-m', `Merge pull request #${pr} from someone/feature-${pr}`, `feature-${pr}`);
  }
  git(dir, 'push', '-q', 'origin', branch);
};
const freshness = (dir, extra = {}) =>
  run(dir, 'check-freshness.mjs', [], {
    FRESHNESS_TODAY: '2026-10-30',
    ...{ GITHUB_ACTIONS: 'true', HARNESS_HOME: join(dir, 'no-template') }, // what is due only warns there
    ...extra,
  });

// F-147-T03: check:freshness lists the other worktrees that hold installs or build output.
// Review of #551: freshness counts them without du (sizes stay in the sweep), so a session start stays quick.
test('F-147-T03: check-freshness reports worktrees holding installs, without their size', (t) => {
  const dir = freshProject(t);
  for (const f of ['worktree-sweep.mjs', 'job-folder.mjs']) cpSync(join(core, f), join(dir, 'tools', f));
  write(dir, { '.git/info/exclude': 'node_modules/\n', 'node_modules/p/index.js': 'x\n' });
  assert.doesNotMatch(freshness(dir).out, /hold installs/, 'the checkout it runs in is not listed');
  const lane = join(tmp(t), 'lane');
  git(dir, 'worktree', 'add', '-q', '-b', 'lane', lane);
  write(lane, { 'node_modules/p/index.js': 'x'.repeat(8192) });
  const out = freshness(dir).out;
  assert.match(out, /1 other worktree\(s\) hold installs or build output: /);
  assert.doesNotMatch(out, /\d [KMG]B/);
  assert.ok(out.includes(realpathSync(lane)), out);
  assert.match(out, /worktree:sweep/);
});

test('check-freshness: a reconciled project is fresh', (t) => {
  assert.match(
    freshness(freshProject(t)).out,
    /^Fresh: backlog reconciled against current main; last audit 2026-10-29 \(1 day\(s\) ago\)\.\n$/,
  );
});

// F-167-T02: a README that went out of date is named, never failed: an old version of the project or of the harness, a
// link to nothing or to a file that is not on main, and no change for over 14 days while 10 feature steps closed.
const readmeProject = (t, readme, { files = {}, stamp = {} } = {}) => {
  const dir = freshProject(t, {
    stamp: { version: '2.2.0', workItems: { tasks: 'docs/work/tasks' }, ...stamp },
  });
  write(dir, {
    'README.md': readme,
    'package.json': { name: '@invented/garden', version: '2.3.0' },
    '.gitignore': 'built/\n',
    ...files,
  });
  commitAll(dir, 'Add the README (#1)');
  git(dir, 'push', '-q', 'origin', 'main');
  return dir;
};
const readmeLines = (dir, extra) =>
  freshness(dir, extra)
    .out.split('\n')
    .filter((l) => /README/.test(l));
const closeSteps = (dir, count, { kind = 'F', from = 1 } = {}) => {
  for (let n = from; n < from + count; n++)
    write(dir, {
      [`docs/work/tasks/${kind}-001-T${String(n).padStart(2, '0')}.json`]: {
        id: `${kind}-001-T${n}`,
        status: 'closed',
      },
    });
  commitAll(dir, `Close steps from ${from} (#2)`);
  git(dir, 'push', '-q', 'origin', 'main');
};
const inDays = (n) => ({ FRESHNESS_TODAY: new Date(Date.now() + n * 86_400_000).toISOString() });

test('F-167-T02: check-freshness names an outdated version of the project or the harness in the README', (t) => {
  const dir = readmeProject(
    t,
    [
      '# Garden',
      'Version 2.1.0 waters the beds.',
      'It follows [project-harness](https://github.com/voidbrain/project-harness) v1.9.0.',
      'Install `@invented/garden@2.0.0`.',
    ].join('\n\n'),
  );
  const lines = readmeLines(dir);
  assert.equal(lines.length, 2, lines.join('\n'));
  assert.match(lines[0], /^! README\.md names version 2\.1\.0, 2\.0\.0 of this project; package\.json says 2\.3\.0/);
  assert.match(lines[1], /^! README\.md names project-harness 1\.9\.0; \.harness\.json says 2\.2\.0/);
  assert.match(lines[1], /link to \.harness\.json instead/, 'a number is old again after the next release');
});

test('F-167-T02: current versions and version numbers of other things in the README are quiet', (t) => {
  const dir = readmeProject(
    t,
    [
      '# Garden',
      '**Version 2.3.0** follows [project-harness v2.2.0](https://github.com/voidbrain/project-harness/tree/v2.2.0).',
      'Since project-harness 10.5.0 the rules are split; project-harness 9.0.0 or newer is needed.',
      'Built with Angular CLI version 22.3.0, Node 24.1.0 and `@invented/garden-tools@1.0.0`; open http://127.0.0.1:4310.',
      'Version 2.3.0 adds drip lines; version 2.2.0 added beds.',
      '- Version 2.2.0: beds\n- Version 1.0.0 of the protocol',
      'The page needs the Angular CLI,\nversion 22.3.0, in a wrapped line.',
      '```bash\nnpm i @invented/garden@1.0.0 # Version 1.0.0\n```',
    ].join('\n\n'),
  );
  assert.deepEqual(readmeLines(dir), []);
  // no package.json, or one that is never versioned (0.0.0): there is nothing to compare with
  write(dir, { 'package.json': { name: 'garden', version: '0.0.0' }, 'README.md': 'Version 1.4.0 waters.\n' });
  assert.deepEqual(readmeLines(dir), []);
  rmSync(join(dir, 'package.json'));
  assert.deepEqual(readmeLines(dir), []);
  rmSync(join(dir, 'README.md'));
  assert.deepEqual(readmeLines(dir), []);
});

test('F-167-T02: check-freshness names README links to nothing and to files that are not on main', (t) => {
  const dir = readmeProject(
    t,
    [
      '[guide](docs/guide.md#start) [folder](docs/) [same page](#garden) [web](https://example.invalid/a.md)',
      '[issues](../../issues) [spaced](<docs/the plan.md>) [encoded](docs/the%20plan.md) ![shot](docs/shot.png "Shot")',
      '[gone](docs/gone.md) [page](built/page.md)\n\n[ref]: docs/old.md',
      '`[code](docs/no.md)`\n\n```\n[code](docs/no.md)\n```\n\n<!-- [note](docs/no.md) -->',
    ].join('\n\n'),
    { files: { 'docs/guide.md': 'x\n', 'docs/the plan.md': 'x\n', 'docs/shot.png': 'x', 'built/page.md': 'x\n' } },
  );
  const lines = readmeLines(dir);
  assert.equal(lines.length, 2, lines.join('\n'));
  assert.match(lines[0], /^! README\.md links to files that do not exist \(docs\/gone\.md, docs\/old\.md\)/);
  assert.match(lines[1], /^! README\.md links to files that are not on main \(built\/page\.md\)/);
  assert.equal(freshness(dir).code, 0, 'a warning never fails the check');
});

test('F-167-T02: a README comment is not read: one in another, and one that never closes', (t) => {
  const dir = readmeProject(
    t,
    '# Garden\n\n<!-- old <!-- [a](docs/a.md) -->[gone](docs/gone.md)\n\n<!-- Version 1.0.0 -->\n\n<!-- [b](docs/b.md)\n\nVersion 1.1.0\n',
  );
  const lines = readmeLines(dir);
  assert.equal(lines.length, 1, lines.join('\n'));
  assert.match(lines[0], /do not exist \(docs\/gone\.md\)/);
});

test('F-167-T02: an unchanged README is named after 14 days and 10 closed feature steps, until a dated check', (t) => {
  const dir = readmeProject(t, '# Garden\n\n[gone](docs/gone.md)\n', {
    files: { 'docs/work/tasks/F-001-T90.json': { id: 'F-001-T90', status: 'closed' } }, // closed before the README
  });
  const aged = (days) => readmeLines(dir, inDays(days)).filter((l) => /unchanged/.test(l));
  closeSteps(dir, 9);
  closeSteps(dir, 5, { kind: 'B' });
  assert.deepEqual(aged(20), [], 'nine feature steps; bug steps do not count');
  closeSteps(dir, 1, { from: 10 });
  assert.deepEqual(aged(13), [], 'not old enough');
  assert.equal(aged(20).length, 1);
  assert.match(aged(20)[0], /^! README\.md is unchanged for 20 days while 10 feature steps closed/);
  write(dir, {
    'README.md': '# Garden\n\n[gone](docs/gone.md)\n\n<!-- README checked 2026-10-30: nothing to change -->\n',
  });
  commitAll(dir, 'Check the README (#3)');
  git(dir, 'push', '-q', 'origin', 'main');
  assert.deepEqual(aged(20), []);
  assert.match(readmeLines(dir, inDays(20)).join('\n'), /docs\/gone\.md/, 'the link warning stays');
  closeSteps(dir, 10, { from: 11 });
  assert.equal(aged(20).length, 1, 'the same limits pass again');
});

test('F-167-T02: a checkout behind main reads the published README and its links', (t) => {
  const dir = readmeProject(t, '[gone](docs/gone.md)\n');
  const old = git(dir, 'rev-parse', 'HEAD');
  write(dir, { 'README.md': '[shot](docs/shot.png)\n', 'docs/shot.png': 'x' });
  commitAll(dir, 'Repair the README (#2)');
  git(dir, 'push', '-q', 'origin', 'main');
  git(dir, 'reset', '-q', '--hard', old);
  assert.deepEqual(readmeLines(dir), []);
});

// F-139-T04: a project with docs/ui-baseline.json records each reconcile's hand-built UI total in
// conventions.uiReconciled { version, total, previous, reason? }; check:freshness fails until the reconcile of the
// stamped version is recorded, the total matches the baseline, and it is below the previous one (or zero, or the
// owner accepted a reason).
test('F-139-T04: check-freshness refuses a reconcile that does not lower hand-built UI', (t) => {
  const verification = { enabled: false, reason: 'Fixture: no CI.' };
  const reconciled = (uiReconciled) => ({ version: '2.0.0', verification, conventions: { uiReconciled } });
  const dir = freshProject(t, { stamp: reconciled(undefined) });
  write(dir, { 'docs/ui-baseline.json': { version: 1, total: 3, files: { 'src/a.html': { button: 3 } } } });
  let r = freshness(dir);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /record this reconcile's hand-built UI in conventions\.uiReconciled/);
  for (const [ui, ok] of [
    [{ version: '2.0.0', total: 3, previous: 3 }, false],
    [{ version: '2.0.0', total: 3, previous: 3, reason: 'owner 2026-12-14: the river view moves first' }, true],
    [{ version: '2.0.0', total: 3, previous: 5 }, true],
    [{ version: '2.0.0', total: 2, previous: 5 }, false],
    [{ version: '1.0.0', total: 3, previous: 5 }, false],
  ]) {
    write(dir, { '.harness.json': reconciled(ui) });
    r = freshness(dir);
    assert.equal(r.code === 0, ok, `${JSON.stringify(ui)}: ${r.out}`);
  }
  assert.match(r.out, /record this reconcile's hand-built UI/);
  write(dir, { '.harness.json': reconciled({ version: '2.0.0', total: 3, previous: 3 }) });
  assert.match(freshness(dir).out, /hand-built UI did not go down at the 2\.0\.0 reconcile \(3, previous 3\)/);
  // Review of F-139-T04: the first reconcile with a baseline has no previous total; a PR that lowers the baseline
  // between reconciles keeps the recorded reconcile valid.
  write(dir, { '.harness.json': reconciled({ version: '2.0.0', total: 3 }) });
  assert.equal(freshness(dir).code, 0);
  write(dir, {
    '.harness.json': reconciled({ version: '2.0.0', total: 4, previous: 5 }),
    'docs/ui-baseline.json': { version: 1, total: 3, files: { 'src/a.html': { button: 3 } } },
  });
  assert.equal(freshness(dir).code, 0);
});

test('check-freshness: merge-commit and squash merges are both found; a records-only PR is not', (t) => {
  const dir = freshProject(t);
  land(dir, { pr: 2, files: { 'src/app.txt': 'v2\n' } });
  land(dir, { pr: 3, files: { 'src/app.txt': 'v3\n' }, squash: true });
  land(dir, { pr: 4, files: { 'docs/BACKLOG.md': `${readFileSync(join(dir, 'docs/BACKLOG.md'), 'utf8')}more\n` } });
  assert.match(
    freshness(dir).out,
    /The backlog is behind main by 2 merged PR\(s\) \(#3, #2\): read their CI \(npm run ci:status -- 3 2\)/,
  );
});

// F-123-T02: with workItems.views "live" there is no ledger header: freshness warns for a merged PR whose named step is
// still open, and for a merged PR no step or record names.
// F-125-T03 review: under live views a record kept as JSON plus prose counts as an open record.
test('check-freshness: with live views, an open record kept as JSON is open (F-125-T03)', (t) => {
  const live = { enabled: true, views: 'live', records: 'docs/work/records', tasks: 'docs/work/tasks' };
  const dir = freshProject(t, { stamp: { workItems: live } });
  write(dir, {
    'docs/areas.json': JSON.stringify({ areas: [] }),
    'docs/work/records/F-001.json': JSON.stringify({ version: 1, id: 'F-001', kind: 'feature' }),
    'docs/work/records/F-001.md': '# F-001\n\n## Issue\n\nx\n',
  });
  assert.doesNotMatch(freshness(dir).out, /no backlog record is open/);
});
test('check-freshness: with live views, merged PRs are matched to their steps, not to a header', (t) => {
  const live = { enabled: true, views: 'live', records: 'docs/work/records', tasks: 'docs/work/tasks' };
  const dir = freshProject(t, { stamp: { freshness: { auditDays: 7 }, workItems: live } });
  const step = (id, status, prs) => JSON.stringify({ id, parent: 'F-001', status, prs: prs.map((pr) => ({ pr })) });
  write(dir, {
    'docs/work/records/F-001.md': '### F-001\n\n**Invented**\n\n| 🔴 | 🔹 P3 | Open | 🟢 Small |\n\nEvidence: #6.\n',
    'docs/work/tasks/F-001-T01.json': step('F-001-T01', 'planned', [2]),
    'docs/work/tasks/F-001-T02.json': step('F-001-T02', 'implemented', [4]),
    // B-189-T03: a note fragment names a PR as the record's prose does
    'docs/work/notes/F-001/2026-12-01-evidence.md': 'Evidence: #10.\n',
  });
  const records = commitAll(dir, 'records').slice(0, 7);
  git(dir, 'push', '-q', 'origin', 'main');
  land(dir, { pr: 2, files: { 'src/app.txt': 'v2\n' } });
  land(dir, { pr: 3, files: { 'src/app.txt': 'v3\n' } });
  land(dir, { pr: 4, files: { 'src/app.txt': 'v4\n' } });
  land(dir, {
    pr: 5,
    files: { 'docs/work/records/F-002.md': 'records only\n### F-001\n\n| 🔴 | 🔹 P3 | Open | x |\n' },
  });
  land(dir, { pr: 6, files: { 'src/app.txt': 'v6\n' } });
  // #380 review (deliberate): the fixture's 'records' commit is a direct push of steps, so it is due as well.
  // #7 is named only in an archive; #8 failed CI; #9 failed CI and the reconciliation log records it; a direct push
  // has no PR, and another direct push is recorded in the log
  land(dir, { pr: 7, files: { 'src/app.txt': 'v7\n' } });
  land(dir, { pr: 8, files: { 'src/app.txt': 'v8\n' } });
  land(dir, { pr: 9, files: { 'src/app.txt': 'v9\n' } });
  land(dir, { pr: 10, files: { 'src/app.txt': 'v10\n' } });
  write(dir, { 'src/app.txt': 'direct\n' });
  const direct = commitAll(dir, 'direct push').slice(0, 7);
  write(dir, { 'src/app.txt': 'reviewed\n' });
  const reviewed = commitAll(dir, 'reviewed push').slice(0, 7);
  write(dir, {
    'docs/archive/backlog-2026.md': '# Archive\n\n### B-001\n\nFixed in #7, #8 and #9.\n',
    'docs/archive/reconciliation-2026.md': `## 2026-12-05 — main \`${reviewed}\`\n\n#9 failed a flaky check; ${reviewed} reviewed.\n`,
  });
  commitAll(dir, 'Backlog: record the review');
  git(dir, 'push', '-q', 'origin', 'main');
  write(dir, {
    'bin/gh': `#!${process.execPath}
const a = process.argv.slice(2);
if (a[0] === 'pr' && a[1] === 'list') {
  const ok = [{ conclusion: 'SUCCESS' }], bad = [{ conclusion: 'SUCCESS' }, { conclusion: 'FAILURE' }];
  process.stdout.write(JSON.stringify([2, 3, 4, 6, 7, 8, 9, 10].map((number) => ({ number, statusCheckRollup: [8, 9].includes(number) ? bad : ok }))));
} else process.exit(1);
`,
  });
  chmodSync(join(dir, 'bin', 'gh'), 0o755);
  const out = freshness(dir, {
    FRESHNESS_TODAY: new Date().toISOString().slice(0, 10),
    PATH: `${join(dir, 'bin')}:${process.env.PATH}`,
  }).out;
  assert.match(out, /^! Merged #2 names open step F-001-T01: mark it implemented, or say why it stays open in its/m);
  assert.match(out, /^! Merged #3 is named by no step or record: name it in the step it implements\.$/m);
  assert.match(
    out,
    /^! Merged #8 failed CI: read it \(npm run ci:status -- 8\), then record the outcome in docs\/archive\/reconciliation-<year>\.md\.$/m,
  );
  assert.match(
    out,
    new RegExp(
      `^! 2 commit\\(s\\) with no PR found \\(${direct}, ${records}\\): review them \\(git show <hash>\\), then record the review in docs/archive/reconciliation-<year>\\.md\\.$`,
      'm',
    ),
  );
  assert.doesNotMatch(
    out,
    /#4|#5|#6|#7|#9|#10/,
    'an implemented step, a records-only PR, named PRs (in a note fragment too) and a recorded failure are fine',
  );
  assert.doesNotMatch(out, new RegExp(reviewed), 'a reviewed direct push is fine');
  assert.doesNotMatch(out, /header|behind main/, 'no header under live views');
  // a shallow clone cannot read the merged PRs: it warns, never reports fresh
  const shallow = join(tmp(t), 'shallow');
  execFileSync('git', ['clone', '-q', '--depth', '1', `file://${git(dir, 'remote', 'get-url', 'origin')}`, shallow]);
  mkdirSync(join(shallow, 'tools'), { recursive: true });
  for (const f of FRESH) cpSync(join(core, f), join(shallow, 'tools', f));
  const thin = freshness(shallow, { FRESHNESS_TODAY: new Date().toISOString().slice(0, 10) }).out;
  assert.match(
    thin,
    /^! Shallow clone: the PRs merged in the last 14 day\(s\) cannot be read; fetch the full history \(git fetch --unshallow\)\.$/m,
  );
  assert.doesNotMatch(thin, /^Fresh:/m);
});

// F-155-T03: a step's history records what the log did: a train, a failed check once read, a push once reviewed. A
// landing entry says that a PR landed, not that its failed check was read.
test("check-freshness: with live views, a step's history names a train, a read failure and a reviewed push", (t) => {
  const live = { enabled: true, views: 'live', records: 'docs/work/records', tasks: 'docs/work/tasks' };
  const dir = freshProject(t, { stamp: { freshness: { auditDays: 7 }, workItems: live } });
  for (const pr of [2, 3, 4]) land(dir, { pr, files: { 'src/app.txt': `v${pr}\n` } });
  write(dir, { 'src/app.txt': 'direct\n' });
  const direct = commitAll(dir, 'direct push');
  const date = '2026-12-02';
  write(dir, {
    'docs/work/records/F-001.md': '### F-001\n\n**Invented**\n\n| 🔴 | 🔹 P3 | Open | 🟢 Small |\n',
    'docs/work/tasks/F-001-T01.json': JSON.stringify({
      id: 'F-001-T01',
      parent: 'F-001',
      status: 'implemented',
      prs: [{ pr: 2 }, { pr: 3 }],
      history: [
        { date, text: 'Landed in a merge train', pr: 2, train: 4 },
        { date, text: 'Landed in a merge train', pr: 3, train: 4 },
        { date, text: 'Its failed check was a lost runner', pr: 3 },
        { date, text: 'Reviewed: a direct push', commit: direct.slice(0, 7) },
      ],
    }),
  });
  const records = commitAll(dir, 'records').slice(0, 7);
  git(dir, 'push', '-q', 'origin', 'main');
  write(dir, {
    'bin/gh': `#!${process.execPath}
const a = process.argv.slice(2);
if (a[0] === 'pr' && a[1] === 'list')
  process.stdout.write(JSON.stringify([2, 3, 4].map((number) => ({ number, statusCheckRollup: [{ conclusion: number === 4 ? 'SUCCESS' : 'FAILURE' }] }))));
else process.exit(1);
`,
  });
  chmodSync(join(dir, 'bin', 'gh'), 0o755);
  const out = freshness(dir, {
    FRESHNESS_TODAY: new Date().toISOString().slice(0, 10),
    PATH: `${join(dir, 'bin')}:${process.env.PATH}`,
  }).out;
  assert.match(out, /^! Merged #2 failed CI/m, 'landing in a train is no reading of its failed check');
  assert.doesNotMatch(out, /#3 |#4 /, 'the failure read and the train are recorded');
  assert.match(out, new RegExp(`1 commit\\(s\\) with no PR found \\(${records}\\)`), 'the reviewed push is recorded');
});

// #380 review: under live views a direct push that changes only records or steps has no PR, so it is due as under
// built views (the records-only exemption applies to a merged PR); and the window freshness.days is named in the
// output, so a finding older than it is not silently gone.
test('check-freshness: with live views, a direct push of a step file is due and the window is named', (t) => {
  const live = { enabled: true, views: 'live', records: 'docs/work/records', tasks: 'docs/work/tasks' };
  const dir = freshProject(t, { stamp: { freshness: { auditDays: 7, days: 10 }, workItems: live } });
  write(dir, {
    'docs/work/tasks/F-001-T01.json': JSON.stringify({ id: 'F-001-T01', parent: 'F-001', status: 'planned', prs: [] }),
  });
  const setup = commitAll(dir, 'records').slice(0, 7);
  git(dir, 'push', '-q', 'origin', 'main');
  land(dir, { pr: 2, files: { 'docs/work/records/F-001.md': '### F-001\n\nInvented, records only.\n' } });
  write(dir, {
    'docs/work/tasks/F-001-T01.json': JSON.stringify({ id: 'F-001-T01', parent: 'F-001', status: 'closed', prs: [] }),
  });
  const direct = commitAll(dir, 'close a step without a PR').slice(0, 7);
  git(dir, 'push', '-q', 'origin', 'main');
  write(dir, { 'bin/gh': `#!${process.execPath}\nprocess.exit(1);\n` });
  chmodSync(join(dir, 'bin', 'gh'), 0o755);
  const out = freshness(dir, {
    FRESHNESS_TODAY: new Date().toISOString().slice(0, 10),
    PATH: `${join(dir, 'bin')}:${process.env.PATH}`,
  }).out;
  // the fixture's own first records commit is a direct push of a step file too
  assert.match(out, new RegExp(`^! 2 commit\\(s\\) with no PR found \\(${direct}, ${setup}\\)`, 'm'));
  assert.doesNotMatch(out, /#2/, 'a merged PR that only changes records is exempt');
  assert.match(
    out,
    /Live views read the last 10 day\(s\) of history \(freshness\.days\): a finding older than that is not reported\./,
  );
});

// F-123-T02 review: reconcile-draft has nothing to draft under live views and says so, instead of failing on a header
test('reconcile-draft: with live views it names the check that replaces it', (t) => {
  const live = { enabled: true, views: 'live', records: 'docs/work/records', tasks: 'docs/work/tasks' };
  const dir = freshProject(t, { stamp: { workItems: live } });
  cpSync(join(core, 'reconcile-draft.mjs'), join(dir, 'tools', 'reconcile-draft.mjs'));
  const r = run(dir, 'reconcile-draft.mjs');
  assert.equal(r.code, 0, r.out);
  assert.match(
    r.out,
    /^workItems\.views is "live": there is no header to reconcile\. npm run check:freshness matches/m,
  );
});

test('check-freshness: reconciliation is folded into working PRs until a count or age limit makes it due', (t) => {
  const dir = freshProject(t);
  land(dir, { pr: 2, files: { 'src/app.txt': 'v2\n' } });
  const early = freshness(dir).out;
  assert.match(
    early,
    /^The backlog is behind main by 1 merged PR\(s\) \(#2\).* Not due yet: do it in your next working PR/m,
  );
  assert.match(early, /due at 10 merged PR\(s\) or 1 day\(s\) behind/);
  assert.doesNotMatch(early, /^! The backlog is behind/m, 'below both limits it is a note, not a warning');
  assert.doesNotMatch(early, /^Fresh:/m, 'and the backlog is not reported as reconciled');
  // age: the same single PR, seen a day later
  const tomorrow = new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10);
  assert.match(freshness(dir, { FRESHNESS_TODAY: tomorrow }).out, /^! The backlog is behind main by 1 merged PR/m);
  // count: the project's own limit
  const strict = freshProject(t, { stamp: { freshness: { auditDays: 7, backlogPRs: 2 } } });
  land(strict, { pr: 3, files: { 'src/app.txt': 'v3\n' } });
  assert.doesNotMatch(freshness(strict).out, /^! The backlog is behind/m);
  land(strict, { pr: 4, files: { 'src/app.txt': 'v4\n' } });
  assert.match(freshness(strict).out, /^! The backlog is behind main by 2 merged PR\(s\) \(#4, #3\)/m);
  // a commit pushed without a PR is due at once, and a setting that is not a number falls back to the default
  const direct = freshProject(t, { stamp: { freshness: { auditDays: 7, backlogPRs: 'many', backlogDays: null } } });
  land(direct, { pr: 5, files: { 'src/app.txt': 'v5\n' } });
  assert.match(freshness(direct).out, /Not due yet.*due at 10 merged PR\(s\) or 1 day\(s\) behind/);
  write(direct, { 'src/app.txt': 'pushed\n' });
  commitAll(direct, 'direct push');
  git(direct, 'push', '-q', 'origin', 'main');
  assert.match(
    freshness(direct).out,
    /^! The backlog is behind main by 1 merged PR\(s\) \(#5\) and 1 commit\(s\) with no PR found/m,
  );
});

test('check-freshness: PRs merged on GitHub are found even when the local branch is behind', (t) => {
  const dir = freshProject(t);
  const before = git(dir, 'rev-parse', 'HEAD');
  land(dir, { pr: 5, files: { 'src/app.txt': 'v5\n' } });
  git(dir, 'reset', '-q', '--hard', before); // local main back where it was; origin/main has #5
  assert.match(freshness(dir).out, /behind main by 1 merged PR\(s\) \(#5\)/);
});

test('check-freshness: the default branch comes from the remote, and a merged branch left on it is reported', (t) => {
  const dir = freshProject(t, { branch: 'trunk' });
  git(dir, 'push', '-q', 'origin', 'trunk:leftover');
  land(dir, { branch: 'trunk', pr: 6, files: { 'src/app.txt': 'v6\n' } });
  const r = freshness(dir).out;
  assert.match(r, /behind trunk by 1 merged PR\(s\) \(#6\)/);
  assert.match(r, /Merged branches are still on the remote \(origin\/leftover\)/);
});

test('check-freshness: clean worktrees of merged or deleted branches are named with the command that removes them (B-163)', (t) => {
  const dir = freshProject(t);
  const trees = tmp(t);
  const tree = (name, from = 'origin/main') => {
    const path = join(trees, name);
    git(dir, 'worktree', 'add', '-q', '-b', name, path, from);
    return path;
  };
  // merged: pushed, then merged into main with a merge commit
  const merged = tree('merged');
  write(merged, { 'src/merged.txt': 'merged\n' });
  commitAll(merged, 'merged work');
  git(merged, 'push', '-q', '-u', 'origin', 'merged');
  git(dir, 'merge', '-q', '--no-ff', '-m', 'Merge pull request #8 from someone/merged', 'merged');
  git(dir, 'push', '-q', 'origin', 'main');
  // gone: pushed, then its branch deleted on origin, every commit still on a remote branch
  const gone = tree('gone');
  write(gone, { 'src/gone.txt': 'gone\n' });
  commitAll(gone, 'gone work');
  git(gone, 'push', '-q', '-u', 'origin', 'gone');
  git(gone, 'push', '-q', 'origin', 'gone:elsewhere');
  git(dir, 'push', '-q', 'origin', '--delete', 'gone');
  // squashed: pushed, then deleted on origin, its commit on no remote branch (a squash merge, a closed PR): kept
  const squashed = tree('squashed');
  write(squashed, { 'src/squashed.txt': 'squashed\n' });
  commitAll(squashed, 'squashed work');
  git(squashed, 'push', '-q', '-u', 'origin', 'squashed');
  git(dir, 'push', '-q', 'origin', '--delete', 'squashed');
  // kept: merged but with uncommitted work, a fresh worktree from main, and a pushed branch not merged
  const dirty = tree('dirty', 'merged');
  write(dirty, { 'src/wip.txt': 'wip\n' });
  tree('fresh');
  const open = tree('open');
  write(open, { 'src/open.txt': 'open\n' });
  commitAll(open, 'open work');
  git(open, 'push', '-q', '-u', 'origin', 'open');
  const r = freshness(dir).out;
  const line = r.split('\n').find((l) => l.includes('Worktrees of merged or deleted branches')) ?? '';
  assert.ok(line, r);
  assert.ok(line.includes(`${merged} (merged)`) && line.includes(`${gone} (gone)`), line);
  for (const kept of ['dirty', 'fresh', 'open', 'squashed']) assert.ok(!line.includes(`(${kept})`), line);
  assert.match(line, /git worktree remove <path>/);
});

test('check-freshness: a commit with no PR number (rebase merge, direct push) is listed by its hash', (t) => {
  const dir = freshProject(t);
  land(dir, { pr: 7, files: { 'src/app.txt': 'v7\n' } });
  write(dir, { 'src/app.txt': 'v8\n' });
  const direct = commitAll(dir, 'Pushed straight to main').slice(0, 7);
  git(dir, 'push', '-q', 'origin', 'main');
  const r = freshness(dir).out;
  assert.match(
    r,
    new RegExp(`behind main by 1 merged PR\\(s\\) \\(#7\\) and 1 commit\\(s\\) with no PR found \\(${direct}\\)`),
  );
  assert.match(r, /review the commits without a PR \(git show <hash>\)/);
});

test('check-freshness: an unreachable origin is reported instead of "Fresh", and never fails', (t) => {
  const dir = freshProject(t);
  git(dir, 'remote', 'set-url', 'origin', join(tmp(t), 'gone.git'));
  const r = freshness(dir);
  assert.equal(r.code, 0);
  assert.match(r.out, /Could not fetch origin \(offline or no access\)/);
  assert.doesNotMatch(r.out, /^Fresh:/m);
});

test('check-freshness: a branch that changes a harness file asks project or template; project content does not', (t) => {
  const stamp = {
    copied: { 'tools/check-freshness.mjs': 'core/tools/check-freshness.mjs' },
    adapted: {
      'AGENTS.md': 'core/AGENTS.md',
      'README.md': 'core/README.md',
      'docs/BACKLOG.md': 'core/docs/BACKLOG.md',
    },
  };
  const dir = freshProject(t, { stamp });
  git(dir, 'switch', '-q', '-c', 'feature');
  write(dir, {
    'README.md': 'a feature\n',
    'src/app.txt': 'v2\n',
    'docs/BACKLOG.md': `${readFileSync(join(dir, 'docs/BACKLOG.md'), 'utf8')}\n### F-001\n`,
  });
  commitAll(dir, 'feature');
  assert.match(freshness(dir).out, /^Fresh/); // README is project content by design
  write(dir, { 'AGENTS.md': 'a new rule\n' }); // committed or not, the edit counts
  const out = freshness(dir).out;
  assert.match(out, /This branch changes harness files: AGENTS\.md \(adapted\)\. .*If unsure, ask/);
  assert.doesNotMatch(out, /README|BACKLOG/);
  assert.equal(freshness(dir).code, 0);
});

test('check-freshness: no open record and no area in docs/areas.json give one 🤔 finding; an area or an open record gives none (F-107-T05)', (t) => {
  // Owner 2026-12-03 (coordinator:F-035-T05): roadmaps became areas; the default reads docs/areas.json, not a roadmap.
  const dir = freshProject(t);
  assert.doesNotMatch(freshness(dir).out, /🤔/);
  write(dir, { 'docs/areas.json': JSON.stringify({ areas: [] }) });
  const emptyOut = freshness(dir).out;
  assert.equal((emptyOut.match(/🤔/g) ?? []).length, 1);
  assert.match(emptyOut, /🤔 Owner decision: no backlog record is open and docs\/areas\.json lists no area/);
  write(dir, { 'docs/areas.json': '{ not json' });
  assert.equal((freshness(dir).out.match(/🤔/g) ?? []).length, 1);
  write(dir, { 'docs/areas.json': JSON.stringify({ areas: { id: 'core' } }) });
  assert.equal((freshness(dir).out.match(/🤔/g) ?? []).length, 1);
  rmSync(join(dir, 'docs/areas.json'));
  assert.equal((freshness(dir).out.match(/🤔/g) ?? []).length, 1);
  const baseBacklog = readFileSync(join(dir, 'docs/BACKLOG.md'), 'utf8');
  write(dir, {
    'docs/BACKLOG.md': `${baseBacklog}\n### F-002\n\n| Status | Priority | Effort | Remaining |\n|---|---|---|---|\n| 🔴 Open | ◻️ P2 | 🟢 Small | 1 h |\n`,
  });
  assert.doesNotMatch(freshness(dir).out, /🤔/);
});

test('check-freshness: with the legacy workQueue.roadmap setting, empty backlog and roadmap give one 🤔 finding; an open record or milestone gives none', (t) => {
  const dir = freshProject(t, { stamp: { workQueue: { roadmap: 'docs/ROADMAP.md' } } });
  write(dir, {
    'docs/ROADMAP.md':
      '# Roadmap\n\n| Milestone | Scope | Records | Acceptance |\n|---|---|---|---|\n| 1 — Next | Next milestone | F-001 | Done |\n',
  });
  assert.doesNotMatch(freshness(dir).out, /🤔/);
  write(dir, {
    'docs/ROADMAP.md': '# Roadmap\n\n| Milestone | Scope | Records | Acceptance |\n|---|---|---|---|\n',
  });
  const emptyOut = freshness(dir).out;
  assert.equal((emptyOut.match(/🤔/g) ?? []).length, 1);
  assert.match(emptyOut, /🤔 Owner decision: no backlog record and no roadmap milestone is open/);

  rmSync(join(dir, 'docs/ROADMAP.md'));
  const missingOut = freshness(dir).out;
  assert.equal((missingOut.match(/🤔/g) ?? []).length, 1);

  // Closed records (modern and legacy) and Done roadmap milestones still count as empty.
  const baseBacklog = readFileSync(join(dir, 'docs/BACKLOG.md'), 'utf8');
  write(dir, {
    'docs/ROADMAP.md':
      '# Roadmap\n\n| Milestone | Scope | Records | Status |\n|---|---|---|---|\n| 1 — Past | Done | F-000 | **Done** |\n',
    'docs/BACKLOG.md': `${baseBacklog}\n### F-000\n\n| Status | Priority | Effort | Remaining |\n|---|---|---|---|\n| 🔵 Closed | ◻️ P2 | 🟢 Small | 0 h |\n\n### F-001\n\n| Signal | Priority | Status | Effort |\n|---|---|---|---|\n| 🔵 | P2 | Closed | Small |\n`,
  });
  assert.equal((freshness(dir).out.match(/🤔/g) ?? []).length, 1);

  write(dir, {
    'docs/BACKLOG.md': `${baseBacklog}\n### F-002\n\n| Status | Priority | Effort | Remaining |\n|---|---|---|---|\n| 🔴 Open | ◻️ P2 | 🟢 Small | 1 h |\n`,
  });
  assert.doesNotMatch(freshness(dir).out, /🤔/);
});

test('check-freshness: the impact map lists what must follow, then what must run again after it, in order', (t) => {
  const stamp = {
    impact: [
      {
        id: 'examples',
        when: ['tools/examples/**'],
        then: 'rebuild the examples',
        run: 'npm run examples',
        checked: 'CI',
        after: ['catalogue'],
      },
      {
        id: 'catalogue',
        when: ['library/blocks/**'],
        then: 'republish the catalogue',
        run: 'node tools/build-catalog.mjs',
        checked: 'CI',
      },
      { id: 'guide', when: ['src/tour/**'], then: 'regenerate the guide pages' },
      { id: 'never', when: ['assets/**'], then: 'never shown' },
    ],
  };
  const dir = freshProject(t, { stamp });
  git(dir, 'switch', '-q', '-c', 'feature');
  write(dir, { 'library/blocks/gate.json': '{}\n', 'src/tour/one.ts': 'x\n' });
  const out = freshness(dir).out;
  const lines = out.split('\n').filter((l) => l.includes('Impact '));
  // the catalogue first, then the examples that use it (set off through `after`), then the guide; the asset row stays quiet
  assert.match(
    lines[0],
    /Impact 1\/3 \(catalogue\): republish the catalogue \(node tools\/build-catalog\.mjs\) — library\/blocks\/gate\.json changed; checked by CI/,
  );
  assert.match(
    lines[1],
    /Impact 2\/3 \(examples\): rebuild the examples \(npm run examples\) — after catalogue; checked by CI/,
  );
  assert.match(
    lines[2],
    /Impact 3\/3 \(guide\): regenerate the guide pages — src\/tour\/one\.ts changed; nothing checks it/,
  );
  assert.doesNotMatch(out, /never shown/);
  assert.equal(freshness(dir).code, 0);
});

test('impact-map: writes the rows as a page, chains included', (t) => {
  const dir = tmp(t);
  mkdirSync(join(dir, 'tools'), { recursive: true });
  cpSync(join(core, 'impact-map.mjs'), join(dir, 'tools', 'impact-map.mjs'));
  write(dir, {
    '.harness.json': {
      impact: [
        { id: 'a', when: ['x/**'], then: 'do A', run: 'make a' },
        { id: 'b', when: [], then: 'do B', after: ['a'], checked: 'CI' },
      ],
    },
  });
  const r = run(dir, 'impact-map.mjs');
  assert.equal(r.code, 0);
  const page = readFileSync(join(dir, 'docs/agents/impact-map.md'), 'utf8');
  assert.match(page, /\| a \| `x\/\*\*` \| {2}\| do A \| `make a` \| {2}\| nothing \|/);
  assert.match(page, /\| b \| {2}\| {2}\| do B \| {2}\| a \| CI \|/);
});

test('check-freshness: inputs set a row off like code; a changed side of a coupling names the others', (t) => {
  const stamp = {
    impact: [
      {
        id: 'film',
        when: ['src/ui/**'],
        inputs: ['library/examples/farm.json'],
        then: 're-record the film',
        run: 'npm run films',
      },
    ],
    couplings: [
      {
        value: 'film length',
        places: [
          { file: 'src/mascot.ts', what: 'LOOP' },
          { file: 'src/films.ts', what: 'FILM_S' },
        ],
        kept: 'a test',
      },
    ],
  };
  const dir = freshProject(t, { stamp });
  git(dir, 'switch', '-q', '-c', 'feature');
  write(dir, { 'library/examples/farm.json': '{}\n', 'src/mascot.ts': 'x\n' });
  const out = freshness(dir).out;
  assert.match(
    out,
    /Impact 1\/1 \(film\): re-record the film \(npm run films\) — library\/examples\/farm\.json changed/,
  );
  assert.match(
    out,
    /Coupled value "film length": src\/mascot\.ts changed; it also lives in src\/mascot\.ts \(LOOP\), src\/films\.ts \(FILM_S\): keep them equal \(kept by a test\)/,
  );
});

// F-156-T01: a project declares the boundary files of each architecture section; a branch that changes one is told
// the exact section (file and heading); a change outside every boundary names none.
const architectureStamp = {
  impact: [{ id: 'core', when: ['src/**'], then: 'add a regression test', checked: 'CI' }],
  architecture: [
    {
      file: 'docs/architecture.md',
      heading: 'Sandbox',
      boundary: ['src/sandbox/**', 'src/runner-env.ts'],
    },
    {
      file: 'docs/architecture.md',
      heading: 'Commands',
      boundary: ['src/cli/**'],
      generated: { command: 'npm run docs:commands', checked: 'npm run check:docs' },
    },
  ],
};

test('F-156-T01: check-freshness names the architecture section a changed boundary file feeds', (t) => {
  const dir = freshProject(t, { stamp: architectureStamp });
  git(dir, 'switch', '-q', '-c', 'feature');
  write(dir, { 'src/sandbox/policy.ts': 'x\n' });
  const out = freshness(dir).out;
  assert.match(out, /Architecture section "Sandbox" \(docs\/architecture\.md\): src\/sandbox\/policy\.ts changed/);
  assert.doesNotMatch(out, /Architecture section "Commands"/);
  assert.match(out, /Impact 1\/1 \(core\): add a regression test/, 'the broad row keeps its regression-test duty');
});

test('F-156-T01: a change outside every declared boundary names no architecture section', (t) => {
  const dir = freshProject(t, { stamp: architectureStamp });
  git(dir, 'switch', '-q', '-c', 'feature');
  write(dir, { 'src/ui/button.ts': 'x\n' });
  const out = freshness(dir).out;
  assert.doesNotMatch(out, /Architecture section/);
  assert.match(out, /Impact 1\/1 \(core\)/);
});

test('F-156-T01: a generated architecture section is a derived output: the generator runs, the prose is not reviewed', (t) => {
  const dir = freshProject(t, { stamp: architectureStamp });
  git(dir, 'switch', '-q', '-c', 'feature');
  write(dir, { 'src/cli/run.ts': 'x\n' });
  const out = freshness(dir).out;
  assert.match(
    out,
    /Architecture section "Commands" \(docs\/architecture\.md\): src\/cli\/run\.ts changed; generated: run npm run docs:commands \(checked by npm run check:docs\)/,
  );
});

test('F-156-T01: impact-map lists the architecture sections, their boundaries and generators', (t) => {
  const dir = tmp(t);
  mkdirSync(join(dir, 'tools'), { recursive: true });
  cpSync(join(core, 'impact-map.mjs'), join(dir, 'tools', 'impact-map.mjs'));
  write(dir, { '.harness.json': architectureStamp });
  assert.equal(run(dir, 'impact-map.mjs').code, 0);
  const page = readFileSync(join(dir, 'docs/agents/impact-map.md'), 'utf8');
  assert.match(
    page,
    /## Architecture sections[\s\S]*\| `docs\/architecture\.md` \| Sandbox \| `src\/sandbox\/\*\*`, `src\/runner-env\.ts` \| {2}\| {2}\|/,
  );
  assert.match(
    page,
    /\| `docs\/architecture\.md` \| Commands \| `src\/cli\/\*\*` \| `npm run docs:commands` \| npm run check:docs \|/,
  );
});

// F-156-T02 (review of #626): a malformed architecture entry is warned about, never dropped silently.
const malformedArchitecture = {
  architecture: [
    { heading: 'Tokens', boundary: ['src/tokens/**'] },
    { file: 'docs/architecture.md', boundary: ['src/split/**'] },
    { file: 'docs/architecture.md', heading: 'Runner' },
  ],
};
const malformedLines = [
  /architecture entry 1 \("Tokens"\) has no file/,
  /architecture entry 2 \(docs\/architecture\.md\) has no heading/,
  /architecture entry 3 \("Runner"\) has no boundary/,
];

test('F-156-T02: check-freshness warns about an architecture entry without file, heading or boundary', (t) => {
  const dir = freshProject(t, { stamp: malformedArchitecture });
  git(dir, 'switch', '-q', '-c', 'feature');
  write(dir, { 'src/tokens/key.ts': 'x\n' });
  const out = freshness(dir).out;
  for (const line of malformedLines) assert.match(out, line);
});

test('F-156-T02: impact-map warns about an architecture entry without file, heading or boundary', (t) => {
  const dir = tmp(t);
  mkdirSync(join(dir, 'tools'), { recursive: true });
  cpSync(join(core, 'impact-map.mjs'), join(dir, 'tools', 'impact-map.mjs'));
  write(dir, { '.harness.json': malformedArchitecture });
  const { code, out } = run(dir, 'impact-map.mjs');
  assert.equal(code, 0);
  for (const line of malformedLines) assert.match(out, line);
});

test('impact-map: the page lists content dependencies, value couplings and what lies outside', (t) => {
  const dir = tmp(t);
  mkdirSync(join(dir, 'tools'), { recursive: true });
  cpSync(join(core, 'impact-map.mjs'), join(dir, 'tools', 'impact-map.mjs'));
  write(dir, {
    '.harness.json': {
      impact: [
        {
          id: 'film',
          when: ['src/**'],
          inputs: ['library/farm.json'],
          then: 're-record the film',
          run: 'npm run films',
        },
      ],
      couplings: [
        { value: 'film length', places: [{ file: 'src/a.ts', what: 'A' }, { file: 'src/b.ts' }], kept: 'a test' },
      ],
      outside: [{ what: 'renderer upgrades', affects: 'every recording', noticed: 'the audit' }],
    },
  });
  assert.equal(run(dir, 'impact-map.mjs').code, 0);
  const page = readFileSync(join(dir, 'docs/agents/impact-map.md'), 'utf8');
  assert.match(
    page,
    /## Content dependencies[\s\S]*\| re-record the film \| `library\/farm\.json` \| `npm run films` \|/,
  );
  assert.match(page, /## Value couplings[\s\S]*\| film length \| `src\/a\.ts` \(A\)<br>`src\/b\.ts` \| a test \|/);
  assert.match(page, /## Outside the repository[\s\S]*\| renderer upgrades \| every recording \| the audit \|/);
});

test("impact-map: the project's own pages are linked at the top, relative to the map", (t) => {
  const dir = tmp(t);
  mkdirSync(join(dir, 'tools'), { recursive: true });
  cpSync(join(core, 'impact-map.mjs'), join(dir, 'tools', 'impact-map.mjs'));
  write(dir, {
    '.harness.json': {
      impact: [],
      pages: [
        { title: 'Element map', path: 'docs/agents/element-map.md', about: 'every control' },
        { title: 'Guide', path: 'docs/guide/README.md' },
      ],
    },
  });
  assert.equal(run(dir, 'impact-map.mjs').code, 0);
  const page = readFileSync(join(dir, 'docs/agents/impact-map.md'), 'utf8');
  assert.match(
    page,
    /\*\*More detail:\*\* \[Element map\]\(element-map\.md\) \(every control\) · \[Guide\]\(\.\.\/guide\/README\.md\)/,
  );
});

test('B-059: impact-map escapes a page title in its link label and percent-encodes its path', (t) => {
  const dir = tmp(t);
  mkdirSync(join(dir, 'tools'), { recursive: true });
  cpSync(join(core, 'impact-map.mjs'), join(dir, 'tools', 'impact-map.mjs'));
  write(dir, {
    '.harness.json': { impact: [], pages: [{ title: 'A\\[b] c\\', path: 'docs/agents/x (y)<z>.md' }] },
  });
  assert.equal(run(dir, 'impact-map.mjs').code, 0);
  const page = readFileSync(join(dir, 'docs/agents/impact-map.md'), 'utf8');
  assert.ok(page.includes('**More detail:** [A\\\\\\[b\\] c\\\\](x%20%28y%29%3Cz%3E.md)\n'), page);
});

test('lcov-summary: Node test runner LCOV becomes the coverage summary; files outside the folders are left out, untested sources added at zero', (t) => {
  const dir = tmp(t);
  mkdirSync(join(dir, 'tools'), { recursive: true });
  mkdirSync(join(dir, 'src', 'core'), { recursive: true });
  cpSync(join(core, 'lcov-summary.mjs'), join(dir, 'tools', 'lcov-summary.mjs'));
  writeFileSync(join(dir, 'src', 'core', 'a.ts'), 'x\n');
  writeFileSync(join(dir, 'src', 'core', 'b.ts'), '// note\nconst b = 1;\nexport { b };\n');
  writeFileSync(join(dir, 'src', 'core', 'b.test.ts'), 'test\n');
  const real = realpathSync(dir);
  write(dir, { '.harness.json': { coverage: { summary: 'coverage/coverage-summary.json', folders: ['src/core/'] } } });
  mkdirSync(join(dir, 'coverage'), { recursive: true });
  writeFileSync(
    join(dir, 'coverage', 'lcov.info'),
    `SF:${join(real, 'src/core/a.ts')}\nFNF:2\nFNH:1\nBRF:4\nBRH:3\nLF:10\nLH:8\nend_of_record\nSF:${join(real, 'test/t.ts')}\nLF:5\nLH:5\nend_of_record\n`,
  );
  assert.equal(run(dir, 'lcov-summary.mjs').code, 0);
  const s = JSON.parse(readFileSync(join(dir, 'coverage', 'coverage-summary.json'), 'utf8'));
  const a = s[join(real, 'src/core/a.ts')];
  assert.deepEqual(
    [a.lines.covered, a.lines.total, a.lines.pct, a.branches.pct, a.functions.pct, a.statements.pct],
    [8, 10, 80, 75, 50, 80],
  );
  assert.equal(s[join(real, 'test/t.ts')], undefined, 'only the coverage folders');
  const b = s[join(real, 'src/core/b.ts')];
  assert.deepEqual(
    [b.lines.covered, b.lines.total],
    [0, 2],
    'a source no test loaded counts as untested, comments not counted',
  );
  assert.ok(!Object.keys(s).some((k) => k.endsWith('b.test.ts')), 'test files are not sources');
});

test('coverage-table: a page per folder with untested files; a drop against the baseline warns, never fails', (t) => {
  const dir = tmp(t);
  mkdirSync(join(dir, 'tools'), { recursive: true });
  cpSync(join(core, 'coverage-table.mjs'), join(dir, 'tools', 'coverage-table.mjs'));
  const m = (covered, total) => ({ total, covered, skipped: 0, pct: total ? (100 * covered) / total : 100 });
  const file = (lines, branches) => ({
    lines: m(lines, 10),
    statements: m(lines, 10),
    functions: m(lines ? 1 : 0, 1),
    branches: m(branches, 4),
  });
  const real = realpathSync(dir); // test runners write resolved paths
  const summary = (coreLines) => ({
    total: file(0, 0),
    [join(real, 'src/core/a.ts')]: file(coreLines, 4),
    [join(real, 'src/core/b.ts')]: file(10, 2),
    [join(real, 'src/ui/c.ts')]: file(0, 0),
  });
  write(dir, {
    '.harness.json': {
      coverage: { summary: 'coverage/coverage-summary.json', folders: ['src/core/', 'src/ui/'], drop: 2 },
    },
    'coverage/coverage-summary.json': summary(8),
  });
  assert.equal(run(dir, 'coverage-table.mjs', ['--write']).code, 0);
  const page = readFileSync(join(dir, 'docs/agents/coverage.md'), 'utf8');
  assert.match(page, /\| `src\/core\/` \| 2 \| 90\.0 % \| 90\.0 % \| 75\.0 % \| 100\.0 % \|/);
  assert.match(page, /\| `src\/ui\/` \| 1 \| 0\.0 % \|/);
  assert.match(page, /- `src\/ui\/`: `c\.ts`/); // a file no test runs
  write(dir, { 'coverage/coverage-summary.json': summary(4) }); // core drops from 90 % to 70 % of lines
  const r = run(dir, 'coverage-table.mjs', ['--check']);
  assert.equal(r.code, 0);
  assert.match(r.out, /! src\/core\/: lines 90\.0 % → 70\.0 % \(more than 2 points down\)/);
  assert.doesNotMatch(r.out, /src\/ui\/: lines/);
});

test('check-freshness: audit age follows freshness.auditDays', (t) => {
  assert.match(freshness(freshProject(t, { audit: '2026-10-01' })).out, /is 29 days old \(limit 7/);
  assert.match(
    freshness(freshProject(t, { audit: '2026-10-01', stamp: { freshness: { auditDays: 30 } } })).out,
    /^Fresh:/,
  );
});

test('check-freshness: periodic reviews follow reviews.<name>.days from dated report paths (F-083)', (t) => {
  const dir = freshProject(t, {
    stamp: {
      reviews: {
        token: { days: 30 },
        architecture: { days: 30 },
        skills: { days: 30 },
      },
    },
  });
  // Missing reports warn for all three reviews
  const missing = freshness(dir);
  assert.equal(missing.code, 0);
  assert.match(missing.out, /Review "token" \(none\) is missing \(limit 30/);
  assert.match(missing.out, /Review "architecture" \(none\) is missing \(limit 30/);
  assert.match(missing.out, /Review "skills" \(none\) is missing \(limit 30.*docs\/agents\/skills\.md/);

  // Stale report (>30 days before 2026-10-30) warns; recent report (<=30 days) does not
  mkdirSync(join(dir, 'docs', 'reviews', 'token'), { recursive: true });
  mkdirSync(join(dir, 'docs', 'reviews', 'skills'), { recursive: true });
  writeFileSync(join(dir, 'docs', 'reviews', 'token', '2026-09-20.md'), '# Token review\n');
  writeFileSync(join(dir, 'docs', 'reviews', '2026-10-15-architecture.md'), '# Architecture review\n');
  writeFileSync(join(dir, 'docs', 'reviews', 'skills', '2026-10-15.md'), '# Skills review\n');
  const mixed = freshness(dir);
  assert.equal(mixed.code, 0);
  assert.match(mixed.out, /Review "token" \(docs\/reviews\/token\/2026-09-20\.md\) is 40 days old \(limit 30/);
  assert.doesNotMatch(mixed.out, /Review "architecture"/);

  // Adding a newer token report clears the warning
  writeFileSync(join(dir, 'docs', 'reviews', 'token', '2026-10-20.md'), '# Token review\n');
  const fresh = freshness(dir);
  assert.equal(fresh.code, 0);
  assert.match(fresh.out, /^Fresh:/);
});

// F-131-T01: a project's own procedure page that names a run interval comes due only once it is declared in reviews.
test('check-freshness: a project procedure that names a run interval must be declared in reviews (F-131-T01)', (t) => {
  const page = (body) => `# Invented review\n\n${body}\n`;
  const dir = freshProject(t, {
    stamp: { copied: { 'docs/agents/template-page.md': 'core/docs/agents/template-page.md' } },
  });
  write(dir, {
    'docs/agents/weekly-check.md': page('Run it every 7 days and write docs/reviews/weekly-check/<date>.md.'),
    'docs/agents/models.md': page('A 30-day review of the models.'),
    'docs/agents/how-to.md': page('Steps to follow once; tokens expire after a 7-day window.'),
    'docs/agents/template-page.md': page('Run it every 30 days, as the template says.'),
    'docs/agents/note.md': page('<!-- harness: not a periodic procedure -->\nTokens last every 7 days.'),
  });
  const out = freshness(dir).out;
  assert.match(
    out,
    /docs\/agents\/weekly-check\.md names a run interval but no reviews\.<name> in \.harness\.json has "doc": "docs\/agents\/weekly-check\.md"/,
  );
  assert.match(out, /docs\/agents\/models\.md names a run interval/);
  assert.doesNotMatch(out, /(how-to|template-page|note)\.md names a run interval/);

  // Declared with its doc, the page is no longer reported; its review is then due like any other.
  write(dir, {
    '.harness.json': {
      copied: { 'docs/agents/template-page.md': 'core/docs/agents/template-page.md' },
      reviews: {
        'weekly-check': { days: 7, doc: 'docs/agents/weekly-check.md' },
        models: { days: 30, doc: 'docs/agents/models.md' },
      },
    },
  });
  const declared = freshness(dir).out;
  assert.doesNotMatch(declared, /names a run interval/);
  assert.match(declared, /Review "weekly-check" \(none\) is missing \(limit 7/);
});

test('check-freshness: periodic reviews reject future, invalid, non-report files, and bad configs (F-083-T03)', (t) => {
  // Future date and unparsable date beside a valid stale/missing report never hide a due review
  const dir = freshProject(t, {
    stamp: {
      reviews: {
        token: { days: 30 },
        architecture: { days: 30 },
      },
    },
  });
  mkdirSync(join(dir, 'docs', 'reviews', 'token'), { recursive: true });
  writeFileSync(join(dir, 'docs', 'reviews', 'token', '2026-11-10.md'), '# Future\n');
  writeFileSync(join(dir, 'docs', 'reviews', 'token', '2026-13-01.md'), '# Invalid\n');
  writeFileSync(join(dir, 'docs', 'reviews', 'token', '2026-10-20.txt'), 'Not md\n');
  writeFileSync(join(dir, 'docs', 'reviews', 'token', '2026-10-20-notes.md'), '# Extra suffix\n');
  writeFileSync(join(dir, 'docs', 'reviews', '2026-10-20-architecture-notes.md'), '# Extra suffix\n');
  const flagged = freshness(dir);
  assert.equal(flagged.code, 0);
  assert.match(flagged.out, /Review "token"[^\n]*(future|invalid)/i);
  assert.match(flagged.out, /Review "token" \(none\) is missing \(limit 30/);
  assert.match(flagged.out, /Review "architecture" \(none\) is missing \(limit 30/);

  // Bad configs warn cleanly
  for (const bad of [{ reviews: null }, { reviews: [] }, { reviews: { a: { days: 0 }, b: { days: '30' } } }]) {
    const bdir = freshProject(t, { stamp: bad });
    const res = freshness(bdir);
    assert.equal(res.code, 0);
    assert.match(res.out, /^! /m);
  }
});

test('check-freshness: estimate drift in closed steps asks for a re-estimation (F-054)', (t) => {
  const workItems = {
    enabled: true,
    layout: 'docs/work/layout.json',
    records: 'docs/work/records',
    tasks: 'docs/work/tasks',
    profiles: 'docs/agents/model-profiles.json',
    featurePlans: true,
  };
  const step = (n, status, effort) => ({
    version: 1,
    id: `F-001-T0${n}`,
    parent: 'F-001',
    title: 'Step',
    goal: 'Goal',
    status,
    acceptance: ['Done'],
    dependsOn: [],
    resources: ['src/app.txt'],
    capabilities: ['edit'],
    privacy: 'none',
    validation: ['test'],
    escalation: ['owner'],
    effort: { size: 'small', estimate: 'a day', basis: 'Fixture', reviewed: '2026-10-29', ...effort },
  });
  const project = (estimation, actual) => {
    const dir = freshProject(t, {
      stamp: { workItems: { ...workItems, ...(estimation === undefined ? {} : { estimation }) } },
    });
    for (const f of ['finished-steps.mjs', 'work-items.mjs']) cpSync(join(core, f), join(dir, 'tools', f));
    const files = {
      'docs/work/layout.json': { version: 1, segments: [{ text: '# Work\n\n' }, { records: 'B' }, { records: 'F' }] },
      'docs/work/records/F-001.md': '### F-001\n\nFeature\n',
      'docs/agents/model-profiles.json': { version: 1, profiles: [] },
      'docs/work/tasks/F-001-T09.json': step(9, 'planned', { days: 1 }),
    };
    for (let n = 1; n <= 5; n++)
      files[`docs/work/tasks/F-001-T0${n}.json`] = step(n, 'closed', {
        days: 0,
        baselineDays: 1,
        actualDays: actual,
        actualSource: 'measured',
      });
    write(dir, files);
    return dir;
  };
  assert.match(
    freshness(project(undefined, 2)).out,
    /^! Estimates drift from actual effort: median actual\/baseline 2 over 5 closed steps is outside 0\.67–1\.5\. Re-estimate the open steps .* Open steps: F-001-T09\.$/m,
  );
  assert.doesNotMatch(freshness(project(undefined, 1.25)).out, /Estimates drift/);
  assert.doesNotMatch(freshness(project(false, 2)).out, /Estimates drift/);
  assert.doesNotMatch(freshness(project({ since: '2026-10-30' }, 2)).out, /Estimates drift/);
  assert.match(
    freshness(project({ ratio: 'x' }, 2)).out,
    /Estimate calibration could not run: Invalid workItems\.estimation/,
  );
});

// F-126-T01: the ledger never reads the clock, so freshness says when a step's date has come.
test('check-freshness: an open step whose notBefore has come is named; a later date and a closed step are not', (t) => {
  const dir = freshProject(t, { stamp: { workItems: { enabled: true, tasks: 'docs/work/tasks' } } });
  const step = (id, status, notBefore) => JSON.stringify({ id, status, notBefore });
  write(dir, {
    'docs/work/tasks/F-001-T01.json': step('F-001-T01', 'planned', '2026-10-30'),
    'docs/work/tasks/F-001-T02.json': step('F-001-T02', 'ready', '2026-11-15'),
    'docs/work/tasks/F-001-T03.json': step('F-001-T03', 'closed', '2026-10-01'),
  });
  const { out } = freshness(dir);
  assert.match(
    out,
    /The date of F-001-T01 has come \(notBefore 2026-10-30\): remove notBefore so the ledger offers it/,
  );
  assert.doesNotMatch(out, /F-001-T02|F-001-T03/);
  // A step file holding null, and an empty or unreadable FRESHNESS_TODAY, never stop the session (review of #430).
  write(dir, { 'docs/work/tasks/F-001-T04.json': 'null' });
  for (const today of ['', 'not a date']) {
    const r = freshness(dir, { FRESHNESS_TODAY: today });
    assert.doesNotMatch(r.out, /TypeError|RangeError/);
  }
  assert.match(freshness(dir).out, /The date of F-001-T01 has come/);
});

test('check-freshness: declared evaluation dependencies report pending cases and never fail the session', (t) => {
  const node = process.execPath;
  // A pending command: exits with the code in its first argument and prints the rest, one per line.
  const script = 'tools/pending.mjs';
  const pending = (code, ...cases) => [node, script, String(code), ...cases];
  const project = (evaluations) => {
    const dir = freshProject(t, { stamp: { evaluations } });
    write(dir, {
      [script]:
        'const [code, ...lines] = process.argv.slice(2); for (const l of lines) console.log(l); process.exit(Number(code));\n',
    });
    return dir;
  };
  assert.match(freshness(project([{ name: 'packs', pending: pending(0) }])).out, /^Fresh:/);
  // Pending cases are listed, with the rule.
  const two = freshness(project([{ name: 'packs', pending: pending(1, 'smoke/a', 'expanded/b') }]));
  assert.equal(two.code, 0);
  assert.match(
    two.out,
    /^! Evaluation packs: 2 pending case\(s\) with no covering run: smoke\/a, expanded\/b\. Keep an open backlog record/m,
  );
  // Long lists are cut after ten.
  const many = Array.from({ length: 12 }, (_, i) => `c${i}`);
  assert.match(freshness(project([{ name: 'packs', pending: pending(1, ...many) }])).out, /c9, and 2 more\./);
  // A failing, missing or slow command is reported, not fatal.
  const broken = freshness(
    project([
      { name: 'crash', pending: pending(2) },
      { name: 'missing', pending: ['no-such-command-here'] },
      { name: 'slow', pending: [node, '-e', 'setTimeout(() => {}, 5000)'], timeoutMs: 200 },
      { name: 'bad', pending: 'npm run x' },
      { name: 'empty', pending: [] },
      { name: 'silent', pending: [node, '-e', 'console.error("ledger missing"); process.exit(1)'] },
      {
        name: 'stubborn',
        pending: [node, '-e', 'process.on("SIGTERM", () => {}); setTimeout(() => {}, 5000)'],
        timeoutMs: 200,
      },
      { name: 'negative', pending: pending(0), timeoutMs: -1 },
      { name: 'fraction', pending: pending(0), timeoutMs: 1.5 },
      { name: 'zero', pending: pending(0), timeoutMs: 0 },
    ]),
  );
  assert.match(broken.out, /^! Evaluation empty: "pending" must be a command/m);
  assert.match(
    broken.out,
    /^! Evaluation silent: its pending command .* exited 1 but listed no cases \(ledger missing\); pending cases unknown\./m,
  );
  assert.match(broken.out, /^! Evaluation stubborn: its pending command .* (could not run: ETIMEDOUT|exited SIGKILL)/m);
  for (const n of ['negative', 'fraction', 'zero'])
    assert.match(broken.out, new RegExp(`^! Evaluation ${n}: "timeoutMs" must be a whole number`, 'm'));
  // The later sections still run: the audit line is evaluated after the evaluations.
  assert.doesNotMatch(broken.out, /RangeError|ERR_OUT_OF_RANGE/);
  assert.match(freshness(project({ name: 'object' })).out, /^! "evaluations" in \.harness\.json must be an array/m);
  assert.equal(broken.code, 0);
  assert.match(broken.out, /^! Evaluation crash: its pending command .* exited 2; pending cases unknown\./m);
  assert.match(broken.out, /^! Evaluation missing: its pending command .* could not run: ENOENT/m);
  assert.match(broken.out, /^! Evaluation slow: its pending command .* (could not run: ETIMEDOUT|exited SIGTERM)/m);
  assert.match(broken.out, /^! Evaluation bad: "pending" must be a command as an array of strings/m);
});

// ---------------------------------------------------------------------------------------------------- check-backlog

test('check-backlog: the archives may grow anywhere but never lose or change a line published on the default branch', (t) => {
  const dir = tmp(t);
  git(dir, 'init', '-q', '-b', 'main');
  cpSync(join(core, 'check-backlog.mjs'), join(dir, 'tools', 'check-backlog.mjs'));
  const record = (id) => `### ${id}\n\nrecord ${id}\n\n---\n`;
  const archive = (...parts) => `# Archive\n\n${parts.join('\n')}`;
  write(dir, {
    'docs/BACKLOG.md': '# Backlog\n',
    'docs/archive/old.md': archive(record('F-001'), record('B-002'), '| 🔵 | a change | #1 |\n'),
  });
  commitAll(dir, 'archive');
  publish(t, dir);
  assert.match(run(dir, 'check-backlog.mjs').out, /the archives keep every line their 1 file\(s\) have on main/);
  write(dir, {
    'docs/archive/old.md': archive(
      record('F-001'),
      record('F-003'),
      record('B-002'),
      '| 🔵 | a change | #1 |\n',
      '| 🔵 | another | #2 |\n',
    ),
  });
  assert.equal(run(dir, 'check-backlog.mjs').code, 0);
  write(dir, { 'docs/archive/old.md': archive(record('F-003'), '| 🔵 | a change | #1 |\n') }); // rewritten, history lost
  let r = run(dir, 'check-backlog.mjs');
  assert.notEqual(r.code, 0);
  assert.match(
    r.out,
    /old\.md: line 3 on main \(in F-001\) is changed or missing from every archive here: "### F-001"/,
  );
  // the ID and the row count stay, the evidence does not: a record's body emptied, a closed row replaced
  write(dir, { 'docs/archive/old.md': archive('### F-001\n\n---\n', record('B-002'), '| 🔵 | a change | #1 |\n') });
  r = run(dir, 'check-backlog.mjs');
  assert.notEqual(r.code, 0);
  assert.match(r.out, /line 5 on main \(in F-001\) is changed or missing from every archive here: "record F-001"/);
  write(dir, { 'docs/archive/old.md': archive(record('F-001'), record('B-002'), '| 🔵 | something else | #9 |\n') });
  r = run(dir, 'check-backlog.mjs');
  assert.notEqual(r.code, 0);
  assert.match(r.out, /is changed or missing from every archive here: "\| 🔵 \| a change \| #1 \|"/);
  rmSync(join(dir, 'docs/archive/old.md'));
  assert.match(
    run(dir, 'check-backlog.mjs').out,
    /old\.md: line 3 on main \(in F-001\) is changed or missing from every archive here/,
  );
  // moved to a year's archive under a new title and section headings: nothing lost, so it passes
  write(dir, {
    'docs/archive/backlog-2026.md': `# Closed backlog — 2026\n\n## Closed 2026-10-29\n\n${record('F-001')}\n${record('B-002')}\n| 🔵 | a change | #1 |\n`,
  });
  assert.equal(run(dir, 'check-backlog.mjs').code, 0);
});

// F-137-T01 (nerv docs/decisions/workshop-v2.md §7): a fenced proposals block in a record or a document is a JSON list of
// proposals, each with an id unique in its file, a title and a status; a decided one names its date and the owner's
// words, a postponed one its date; a task's proposals field names the document and its block.
test('check-backlog: proposals blocks and the task proposals field are validated', (t) => {
  const dir = tmp(t);
  git(dir, 'init', '-q', '-b', 'main');
  cpSync(join(core, 'check-backlog.mjs'), join(dir, 'tools', 'check-backlog.mjs'));
  const block = (list) => '# Review\n\n## Proposals\n\n```proposals\n' + JSON.stringify(list, null, 2) + '\n```\n';
  const good = [
    {
      id: 'C1',
      title: 'Merge two rules',
      detail: 'Short *Markdown*.',
      doc: 'docs/reviews/coherence.md',
      status: 'open',
    },
    { id: 'C2', title: 'Drop a check', status: 'accepted', decided: '2026-12-03', evidence: 'yes' },
    { id: 'C3', title: 'Later', status: 'postponed', until: '2027-01-15' },
  ];
  const step = (proposals) => JSON.stringify({ id: 'F-001-T01', parent: 'F-001', proposals });
  write(dir, {
    'docs/BACKLOG.md': '# Backlog\n',
    'docs/reviews/coherence.md': block(good),
    'docs/work/records/F-001.md':
      '# F-001\n\n## Notes\n\n```proposals\n' +
      JSON.stringify([{ id: 'P1', title: 'A record proposal', status: 'declined', decided: '2026-12-04' }]) +
      '\n```\n',
    'docs/work/tasks/F-001-T01.json': step('docs/reviews/coherence.md#proposals'),
  });
  assert.equal(run(dir, 'check-backlog.mjs').code, 0, run(dir, 'check-backlog.mjs').out);
  const bad = [
    [[{ title: 'No id', status: 'open' }], /C?proposals.*missing id/],
    [[{ id: 'C1', status: 'open' }], /C1: missing title/],
    [[good[0], { ...good[0], title: 'Again' }], /C1: repeated id/],
    [[{ id: 'C1', title: 'T', status: 'maybe' }], /C1: unknown status maybe/],
    [[{ id: 'C1', title: 'T', status: 'accepted', evidence: 'yes' }], /C1: accepted needs decided/],
    [[{ id: 'C1', title: 'T', status: 'accepted', decided: '2026-02-31' }], /C1: accepted needs decided/],
    [[{ id: 'C1', title: 'T', status: 'declined', decided: '2026-12-03', evidence: ' ' }], /C1: evidence is text/],
    [[{ id: 'C1', title: 'T', status: 'postponed' }], /C1: postponed needs until/],
  ];
  for (const [list, message] of bad) {
    write(dir, { 'docs/reviews/coherence.md': block(list) });
    const r = run(dir, 'check-backlog.mjs');
    assert.notEqual(r.code, 0, JSON.stringify(list));
    assert.match(r.out, message);
  }
  write(dir, { 'docs/reviews/coherence.md': block(good) + block([]) });
  assert.match(run(dir, 'check-backlog.mjs').out, /coherence\.md: more than one proposals block/);
  write(dir, { 'docs/reviews/coherence.md': block(good), 'docs/work/tasks/F-001-T01.json': step('/tmp/x.md#a') });
  assert.match(
    run(dir, 'check-backlog.mjs').out,
    /F-001-T01: proposals is <path>\.md#<anchor>, a document of this repository/,
  );
  write(dir, { 'docs/work/tasks/F-001-T01.json': step('docs/reviews/coherence.md#proposals') });
  write(dir, { 'docs/reviews/coherence.md': '# Review\n\n```proposals\nnot json\n```\n' });
  assert.match(run(dir, 'check-backlog.mjs').out, /coherence\.md: a proposals block is not a JSON list/);
  write(dir, {
    'docs/reviews/coherence.md': block(good),
    'docs/work/tasks/F-001-T01.json': step('docs/reviews/missing.md#proposals'),
  });
  assert.match(
    run(dir, 'check-backlog.mjs').out,
    /F-001-T01: proposals names docs\/reviews\/missing\.md, which has no proposals block/,
  );
});

// F-155-T02: a step carries evidence (date, text, link) and owner or live check results (date, by, kind, result,
// link) as JSON; check:backlog refuses a malformed entry and a branch that changes or removes one already published.
test('check-backlog: step evidence and results are validated and only grow', (t) => {
  const dir = tmp(t);
  git(dir, 'init', '-q', '-b', 'main');
  cpSync(join(core, 'check-backlog.mjs'), join(dir, 'tools', 'check-backlog.mjs'));
  const evidence = [{ date: '2026-12-01', text: 'Ran the suite', link: 'docs/acceptance/F-001.md' }];
  const results = [
    { date: '2026-12-02', by: 'owner', kind: 'owner', result: 'passed', link: 'https://example.com/r/1' },
  ];
  const step = (more = {}) => JSON.stringify({ id: 'F-001-T01', parent: 'F-001', status: 'planned', ...more });
  write(dir, {
    'docs/BACKLOG.md': '# Backlog\n',
    'docs/work/tasks/F-001-T01.json': step({ evidence, results }),
  });
  commitAll(dir, 'step');
  publish(t, dir);
  const ok = run(dir, 'check-backlog.mjs');
  assert.equal(ok.code, 0, ok.out);
  const bad = [
    [{ evidence: 'text' }, /F-001-T01: evidence is a list/],
    [{ evidence: [{ date: '2026-02-31', text: 'x' }] }, /F-001-T01: evidence\[0\] needs date/],
    [{ evidence: [{ date: '2026-12-01', text: ' ' }] }, /F-001-T01: evidence\[0\] needs text/],
    [{ evidence: [{ date: '2026-12-01', text: 'x', extra: 1 }] }, /F-001-T01: evidence\[0\] has unknown field extra/],
    [
      { evidence: [{ date: '2026-12-01', text: 'x', link: 'a b' }] },
      /F-001-T01: evidence\[0\] link is one path or URL/,
    ],
    [{ results: [{ ...results[0], kind: 'agent' }] }, /F-001-T01: results\[0\] kind is owner or live/],
    [{ results: [{ ...results[0], by: '' }] }, /F-001-T01: results\[0\] needs by/],
    [{ results: [{ ...results[0], result: undefined }] }, /F-001-T01: results\[0\] needs result/],
  ];
  for (const [more, message] of bad) {
    write(dir, { 'docs/work/tasks/F-001-T01.json': step(more) });
    const r = run(dir, 'check-backlog.mjs');
    assert.notEqual(r.code, 0, JSON.stringify(more));
    assert.match(r.out, message);
  }
  // only grows: an entry published on the default branch is neither changed nor removed; adding passes
  const added = { date: '2026-12-03', text: 'More proof' };
  write(dir, { 'docs/work/tasks/F-001-T01.json': step({ evidence: [...evidence, added], results }) });
  assert.equal(run(dir, 'check-backlog.mjs').code, 0, run(dir, 'check-backlog.mjs').out);
  write(dir, { 'docs/work/tasks/F-001-T01.json': step({ evidence: [{ ...evidence[0], text: 'Edited' }], results }) });
  assert.match(
    run(dir, 'check-backlog.mjs').out,
    /F-001-T01: evidence entry 2026-12-01 "Ran the suite" is changed or removed/,
  );
  write(dir, { 'docs/work/tasks/F-001-T01.json': step({ evidence }) });
  const removed = run(dir, 'check-backlog.mjs');
  assert.notEqual(removed.code, 0);
  assert.match(removed.out, /F-001-T01: results entry 2026-12-02 "passed" is changed or removed/);
});

// F-155-T06: a step's PR and landing history is the third such field: { date, text, pr?, train?, commit? }.
test('check-backlog: step history is validated and only grows', (t) => {
  const dir = tmp(t);
  git(dir, 'init', '-q', '-b', 'main');
  cpSync(join(core, 'check-backlog.mjs'), join(dir, 'tools', 'check-backlog.mjs'));
  const landed = { date: '2026-12-02', text: 'Landed', pr: 7, train: 9, commit: '8e522b55' };
  const step = (history) => JSON.stringify({ id: 'F-001-T01', parent: 'F-001', status: 'planned', history });
  const check = (history) => {
    write(dir, { 'docs/work/tasks/F-001-T01.json': step(history) });
    return run(dir, 'check-backlog.mjs');
  };
  write(dir, { 'docs/BACKLOG.md': '# Backlog\n', 'docs/work/tasks/F-001-T01.json': step([landed]) });
  commitAll(dir, 'step');
  publish(t, dir);
  assert.equal(check([landed]).code, 0, check([landed]).out);
  assert.equal(check([landed, { date: '2026-12-03', text: 'Failed check read: runner lost' }]).code, 0);
  for (const [entry, message] of [
    [{ ...landed, text: '' }, /F-001-T01: history\[0\] needs text/],
    [{ ...landed, pr: '7' }, /F-001-T01: history\[0\] pr is a PR number/],
    [{ ...landed, train: 0 }, /F-001-T01: history\[0\] train is a PR number/],
    [{ ...landed, commit: 'main' }, /F-001-T01: history\[0\] commit is a commit id/],
    [{ ...landed, commit: 1234567 }, /F-001-T01: history\[0\] commit is a commit id/],
    [{ ...landed, commit: ['abcdef1'] }, /F-001-T01: history\[0\] commit is a commit id/],
    [{ ...landed, link: 'docs/run.md' }, /F-001-T01: history\[0\] has unknown field link/],
  ])
    assert.match(check([entry]).out, message);
  assert.match(check([]).out, /F-001-T01: history entry 2026-12-02 "Landed" is changed or removed/);
});

// Review of #660: a published step file that is deleted or renamed takes its entries with it unless another step file
// gains them; the check compares every step file of the default branch, not only those still here.
test('check-backlog: evidence of a deleted or renamed step file must be in another step file', (t) => {
  const dir = tmp(t);
  git(dir, 'init', '-q', '-b', 'main');
  cpSync(join(core, 'check-backlog.mjs'), join(dir, 'tools', 'check-backlog.mjs'));
  const evidence = [{ date: '2026-12-01', text: 'Ran the suite' }];
  const results = [{ date: '2026-12-02', by: 'owner', kind: 'owner', result: 'passed' }];
  const file = (id) => `docs/work/tasks/${id}.json`;
  const step = (id, more = {}) => JSON.stringify({ id, parent: 'F-001', status: 'planned', ...more });
  write(dir, {
    'docs/BACKLOG.md': '# Backlog\n',
    [file('F-001-T01')]: step('F-001-T01', { evidence, results }),
    [file('F-001-T02')]: step('F-001-T02', { evidence }), // the same words already published on another step
  });
  commitAll(dir, 'steps');
  publish(t, dir);
  assert.equal(run(dir, 'check-backlog.mjs').code, 0, run(dir, 'check-backlog.mjs').out);
  rmSync(join(dir, file('F-001-T01')));
  const lost = /F-001-T01: evidence entry 2026-12-01 "Ran the suite" is changed or removed/;
  const deleted = run(dir, 'check-backlog.mjs');
  assert.notEqual(deleted.code, 0);
  assert.match(deleted.out, lost, 'an equal entry another step already had is not this one');
  assert.match(deleted.out, /F-001-T01: results entry 2026-12-02 "passed" is changed or removed/);
  write(dir, { [file('F-001-T03')]: step('F-001-T03') });
  assert.match(run(dir, 'check-backlog.mjs').out, lost, 'renamed without its entries');
  write(dir, { [file('F-001-T03')]: step('F-001-T03', { evidence, results }) });
  const moved = run(dir, 'check-backlog.mjs');
  assert.equal(moved.code, 0, moved.out);
  commitAll(dir, 'renamed');
  assert.equal(run(dir, 'check-backlog.mjs').code, 0, 'committed too');
});

// Review of #660: check:backlog and the task catalog refuse the same entries, limits included.
test('check-backlog: step evidence has the limits the task catalog has', (t) => {
  const dir = tmp(t);
  cpSync(join(core, 'check-backlog.mjs'), join(dir, 'tools', 'check-backlog.mjs'));
  const entry = { date: '2026-12-01', text: 'x' };
  for (const [evidence, message] of [
    [Array(201).fill(entry), /F-001-T01: evidence has more than 200 entries/],
    [[{ ...entry, text: 'x'.repeat(2001) }], /F-001-T01: evidence\[0\] text is over 2000 characters/],
    [[{ ...entry, link: 'x'.repeat(501) }], /F-001-T01: evidence\[0\] link is over 500 characters/],
  ]) {
    write(dir, {
      'docs/BACKLOG.md': '# Backlog\n',
      'docs/work/tasks/F-001-T01.json': JSON.stringify({ id: 'F-001-T01', status: 'planned', evidence }),
    });
    const r = run(dir, 'check-backlog.mjs');
    assert.notEqual(r.code, 0);
    assert.match(r.out, message);
  }
});

// F-145-T02: a UI step (capability ui) of a feature with a mock, once implemented, verified or closed, names a
// side-by-side screenshot beside the mock in one evidence entry; a record without a mock is unchanged. Review of #478:
// only a step whose dated status (Implemented, Verified or Closed with a day) is on or after mock.approved; an
// undated step counts as before. The cases below carry a dated status since that change.
test('check-backlog: a UI step of a feature with a mock needs side-by-side evidence', (t) => {
  const dir = tmp(t);
  git(dir, 'init', '-q', '-b', 'main');
  cpSync(join(core, 'check-backlog.mjs'), join(dir, 'tools', 'check-backlog.mjs'));
  const mock = {
    picture: 'docs/design/river/mock-1440.png',
    source: 'docs/design/river/mock.html',
    approved: '2026-12-11',
    by: 'owner',
  };
  const record = (extra = {}) =>
    JSON.stringify({ version: 1, id: 'F-001', kind: 'feature', title: 'River', priority: 'P2', ...extra });
  const step = (status, fields = {}) =>
    JSON.stringify({
      id: 'F-001-T02',
      parent: 'F-001',
      status,
      capabilities: ['ui'],
      acceptance: ['Built', 'Implemented 2026-12-12'],
      ...fields,
    });
  const sideBySide = 'Side-by-side docs/design/river/side-by-side-1440.png beside docs/design/river/mock-1440.png';
  write(dir, {
    'docs/BACKLOG.md': '# Backlog\n',
    'docs/design/river/mock-1440.png': 'png',
    'docs/design/river/mock.html': '<html></html>',
    'docs/design/river/side-by-side-1440.png': 'png',
    'docs/work/records/F-001.json': record({ mock }),
    'docs/work/tasks/F-001-T02.json': step('planned'),
  });
  assert.equal(run(dir, 'check-backlog.mjs').code, 0, run(dir, 'check-backlog.mjs').out);
  for (const status of ['implemented', 'verified', 'closed']) {
    write(dir, { 'docs/work/tasks/F-001-T02.json': step(status) });
    const r = run(dir, 'check-backlog.mjs');
    assert.notEqual(r.code, 0, status);
    assert.match(
      r.out,
      /F-001-T02: a UI step of F-001 with a mock, \w+, names no side-by-side screenshot beside docs\/design\/river\/mock-1440\.png/,
    );
  }
  for (const fields of [
    { acceptance: ['Built', `Implemented 2026-12-12; ${sideBySide} (1440 px, dark)`] },
    { prs: [{ pr: 7, note: sideBySide }] },
    { review: sideBySide },
  ]) {
    write(dir, { 'docs/work/tasks/F-001-T02.json': step('implemented', fields) });
    assert.equal(run(dir, 'check-backlog.mjs').code, 0, JSON.stringify(fields));
  }
  for (const entry of [
    'docs/design/river/side-by-side-1440.png beside docs/design/river/mock-1440.png',
    'Side-by-side docs/design/river/side-by-side-1440.png',
    'Side-by-side docs/design/river/missing.png beside docs/design/river/mock-1440.png',
    'Side-by-side docs/design/other/side-by-side-1440.png beside docs/design/river/mock-1440.png',
    'Side-by-side docs/design/river/mock-1440.png',
  ]) {
    write(dir, {
      'docs/work/tasks/F-001-T02.json': step('implemented', { acceptance: ['Implemented 2026-12-12', entry] }),
    });
    assert.notEqual(run(dir, 'check-backlog.mjs').code, 0, entry);
  }
  // a mock with one picture per width: the entry names one of them
  write(dir, {
    'docs/design/river/mock-390.png': 'png',
    'docs/work/records/F-001.json': record({
      mock: { ...mock, picture: [mock.picture, 'docs/design/river/mock-390.png'] },
    }),
    'docs/work/tasks/F-001-T02.json': step('implemented', {
      acceptance: [
        'Implemented 2026-12-12',
        'Side-by-side docs/design/river/side-by-side-1440.png beside docs/design/river/mock-390.png',
      ],
    }),
  });
  assert.equal(run(dir, 'check-backlog.mjs').code, 0, run(dir, 'check-backlog.mjs').out);
  write(dir, { 'docs/work/tasks/F-001-T02.json': step('implemented') });
  assert.match(
    run(dir, 'check-backlog.mjs').out,
    /F-001-T02: .* beside docs\/design\/river\/mock-1440\.png or docs\/design\/river\/mock-390\.png/,
  );
  write(dir, { 'docs/work/records/F-001.json': record({ mock }) });
  // the cut-off: a step closed before the approval, or with no dated status, needs nothing; on or after it, it does
  for (const [acceptance, code] of [
    [['Built', 'Closed 2026-12-10: done'], 0],
    [['Built'], 0],
    [['Built', 'Closed 2026-12-11: done'], 1],
    [['Built', '2026-12-09 planned; Verified 2026-12-14'], 1],
  ]) {
    write(dir, { 'docs/work/tasks/F-001-T02.json': step('closed', { acceptance }) });
    assert.equal(run(dir, 'check-backlog.mjs').code === 0 ? 0 : 1, code, JSON.stringify(acceptance));
  }
  write(dir, { 'docs/work/tasks/F-001-T02.json': step('closed', { capabilities: ['bounded-edit'] }) });
  assert.equal(run(dir, 'check-backlog.mjs').code, 0);
  write(dir, { 'docs/work/records/F-001.json': record(), 'docs/work/tasks/F-001-T02.json': step('closed') });
  assert.equal(run(dir, 'check-backlog.mjs').code, 0);
});

// F-155-T05: since F-155-T02 evidence belongs in the step's evidence field ({ date, text, link? }).
test("check-backlog: the side-by-side and the status day are read in a step's evidence field too", (t) => {
  const dir = tmp(t);
  git(dir, 'init', '-q', '-b', 'main');
  cpSync(join(core, 'check-backlog.mjs'), join(dir, 'tools', 'check-backlog.mjs'));
  const mock = { picture: 'docs/design/river/mock.png', approved: '2026-12-11', by: 'owner' };
  write(dir, {
    'docs/BACKLOG.md': '# Backlog\n',
    'docs/design/river/mock.png': 'png',
    'docs/design/river/side-by-side.png': 'png',
    'docs/work/records/F-001.json': JSON.stringify({
      version: 1,
      id: 'F-001',
      kind: 'feature',
      title: 'River',
      priority: 'P2',
      mock,
    }),
  });
  const check = (fields) => {
    const step = {
      id: 'F-001-T02',
      parent: 'F-001',
      status: 'implemented',
      capabilities: ['ui'],
      acceptance: ['Built'],
    };
    write(dir, { 'docs/work/tasks/F-001-T02.json': JSON.stringify({ ...step, ...fields }) });
    return run(dir, 'check-backlog.mjs');
  };
  const done = { acceptance: ['Built', 'Implemented 2026-12-12'] };
  const entry = (text, link) => ({ date: '2026-12-12', text, ...(link && { link }) });
  const shot = 'docs/design/river/side-by-side.png';
  for (const evidence of [
    [entry(`Side-by-side ${shot} beside docs/design/river/mock.png`)],
    [entry('Side-by-side with docs/design/river/mock.png', shot)],
  ])
    assert.equal(check({ ...done, evidence }).code, 0, check({ ...done, evidence }).out);
  // one entry holds all three: spread over two, or without the mock, the step still fails
  const missing = /F-001-T02: a UI step of F-001 with a mock, implemented, names no side-by-side screenshot/;
  for (const evidence of [
    [entry('Tests pass')],
    [entry('Side-by-side', shot)],
    [entry('Side-by-side with docs/design/river/mock.png'), entry('Screenshot', shot)],
  ])
    assert.match(check({ ...done, evidence }).out, missing, JSON.stringify(evidence));
  // the day the step reached its status: the entry's date, unless its text names the day
  assert.match(check({ evidence: [entry('Implemented in #7')] }).out, missing);
  assert.equal(check({ evidence: [{ date: '2026-12-10', text: 'Implemented in #7' }] }).code, 0);
  assert.equal(check({ evidence: [entry('Implemented 2026-12-10, moved here later')] }).code, 0);
});

test("check-backlog: a record in a year's archive closed that year", (t) => {
  const dir = tmp(t);
  git(dir, 'init', '-q', '-b', 'main');
  cpSync(join(core, 'check-backlog.mjs'), join(dir, 'tools', 'check-backlog.mjs'));
  const record = (id, note) => `### ${id}\n\n${note}\n\n---\n`;
  write(dir, {
    'docs/BACKLOG.md': '# Backlog\n',
    'docs/archive/backlog-2026.md': `# 2026\n\n${record('F-001', 'Closed 2026-03-01: done.')}\n${record('B-002', 'Archived before dates were kept.')}`,
  });
  assert.equal(run(dir, 'check-backlog.mjs').code, 0);
  write(dir, {
    'docs/archive/backlog-2026.md': `# 2026\n\n${record('F-001', 'Closed 2025-12-30, reopened. Verified and closed 2027-01-02.')}`,
  });
  const r = run(dir, 'check-backlog.mjs');
  assert.notEqual(r.code, 0);
  assert.match(r.out, /backlog-2026\.md: F-001 closed in 2027; it belongs in backlog-2027\.md/);
});

test('check-backlog: a line already on the default branch may not still say "this PR"', (t) => {
  const dir = tmp(t);
  git(dir, 'init', '-q', '-b', 'main');
  cpSync(join(core, 'check-backlog.mjs'), join(dir, 'tools', 'check-backlog.mjs'));
  write(dir, { 'docs/BACKLOG.md': '# Backlog\n\nDone in #12.\n' });
  commitAll(dir, 'backlog');
  publish(t, dir);
  // a branch adds a line about its own PR: fine until it merges
  write(dir, { 'docs/BACKLOG.md': '# Backlog\n\nDone in #12.\n\nNew check (this PR).\n' });
  assert.equal(run(dir, 'check-backlog.mjs').code, 0);
  // merged with the placeholder: the next branch that keeps the line fails until it names the PR
  commitAll(dir, 'merged');
  git(dir, 'push', '-q', 'origin', 'main');
  git(dir, 'fetch', '-q', 'origin');
  const r = run(dir, 'check-backlog.mjs');
  assert.notEqual(r.code, 0);
  assert.match(r.out, /1 line\(s\) already on main still say "this PR"/);
  write(dir, { 'docs/BACKLOG.md': '# Backlog\n\nDone in #12.\n\nNew check (#13).\n' });
  assert.equal(run(dir, 'check-backlog.mjs').code, 0);
  // a line that only mentions the phrase, quoted, is not a placeholder (openbando's 1.17.0 note failed every PR)
  write(dir, { 'docs/BACKLOG.md': '# Backlog\n\nThe check finds "this PR" and `this PR` left behind.\n' });
  commitAll(dir, 'a quoted mention');
  git(dir, 'push', '-q', 'origin', 'main');
  git(dir, 'fetch', '-q', 'origin');
  assert.equal(run(dir, 'check-backlog.mjs').code, 0);
  // on a PR's CI run (its number known) a placeholder the branch adds fails at once and says which number to write
  write(dir, {
    'docs/BACKLOG.md': '# Backlog\n\nThe check finds "this PR" and `this PR` left behind.\n\nFixed in this PR.\n',
  });
  assert.equal(run(dir, 'check-backlog.mjs').code, 0); // locally, before the PR exists: fine
  const ci = run(dir, 'check-backlog.mjs', [], { GITHUB_REF: 'refs/pull/42/merge' });
  assert.notEqual(ci.code, 0);
  assert.match(ci.out, /1 line\(s\) this branch adds say "this PR": write #42 instead/);
  write(dir, {
    'docs/BACKLOG.md': '# Backlog\n\nThe check finds "this PR" and `this PR` left behind.\n\nFixed in #42.\n',
  });
  assert.equal(run(dir, 'check-backlog.mjs', [], { PR_NUMBER: '42' }).code, 0);
});

// ------------------------------------------------------------------------------------------------- merge-when-green

test('merge-when-green: merges only when every check passed and it can merge; stops on a failure or a conflict', (t) => {
  const dir = tmp(t);
  copyLander(dir);
  // a fake gh: `pr view` prints pr.json, `pr merge` is logged
  write(dir, {
    'bin/gh': `#!/bin/sh\ncase "$2" in */contents/.harness.json*) echo "gh: Not Found (HTTP 404)" >&2; exit 1;; esac\nif [ "$1" = api ] && [ "$2" != graphql ]; then echo '{"behind_by":0}'; exit 0; fi\nif [ "$1" = api ]; then echo '{"data":{"repository":{"pullRequest":{"isMergeQueueEnabled":false,"isInMergeQueue":false}}}}'; exit 0; fi\nif [ "$2" = merge ]; then echo "merge $3" >> "${join(dir, 'log')}"; exit 0; fi\ncat "${join(dir, 'pr.json')}"\n`,
  });
  execFileSync('chmod', ['+x', join(dir, 'bin/gh')]);
  const PATH = `${join(dir, 'bin')}:${process.env.PATH}`;
  const pr = (mergeable, checks, extra = {}) =>
    write(dir, {
      'pr.json': { state: 'OPEN', mergeable, isDraft: false, headRefOid: 'abc', statusCheckRollup: checks, ...extra },
    });
  const ok = { name: 'check', status: 'COMPLETED', conclusion: 'SUCCESS' };
  const merged = () => {
    try {
      return readFileSync(join(dir, 'log'), 'utf8');
    } catch {
      return '';
    }
  };

  pr('MERGEABLE', [ok, { name: 'CodeQL', status: 'COMPLETED', conclusion: 'FAILURE' }]); // an optional check failing stops it
  let r = run(dir, 'merge-when-green.mjs', ['--one', '7', '--every', '0'], { PATH }); // seen twice on the same commit
  assert.equal(r.code, 3);
  assert.match(r.out, /#7: failed: CodeQL/);
  pr('CONFLICTING', [ok]);
  // B-180: a conflict is read three times before it counts; --every 0 keeps the re-reads instant
  r = run(dir, 'merge-when-green.mjs', ['--one', '7', '--every', '0'], { PATH });
  assert.equal(r.code, 2);
  assert.equal(merged(), '');
  pr('MERGEABLE', [
    ok,
    { context: 'legacy', state: 'SUCCESS' },
    { name: 'skipped', status: 'COMPLETED', conclusion: 'SKIPPED' },
  ]);
  r = run(dir, 'merge-when-green.mjs', ['--one', '7'], { PATH });
  assert.equal(r.code, 0, r.out);
  assert.equal(merged(), 'merge 7\n');
  // F-120-T01: a PR merged before or during the run exits 0 with a message; one closed without merging stops it (6)
  pr('MERGED', [ok], { state: 'MERGED' });
  r = run(dir, 'merge-when-green.mjs', ['--one', '7'], { PATH });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#7: merged\n/);
  pr('CLOSED', [ok], { state: 'CLOSED' });
  r = run(dir, 'merge-when-green.mjs', ['--one', '7'], { PATH });
  assert.equal(r.code, 6, r.out);
  assert.match(r.out, /#7: closed without merging/);
  assert.doesNotMatch(r.out, /all done/);
  // the PRs after it are named, not silently dropped (review of #372)
  r = run(dir, 'merge-when-green.mjs', ['--one', '7', '12', '13'], { PATH });
  assert.equal(r.code, 6, r.out);
  assert.match(r.out, /#7: closed without merging; not looked at: #12, #13/);
  // GitHub times out twice, then answers: the watcher waits and merges; ten failures in a row give up with exit 1
  write(dir, {
    'bin/gh': `#!/bin/sh\ncase "$2" in */contents/.harness.json*) echo "gh: Not Found (HTTP 404)" >&2; exit 1;; esac\nif [ "$1" = api ] && [ "$2" != graphql ]; then echo '{"behind_by":0}'; exit 0; fi\nif [ "$1" = api ]; then echo '{"data":{"repository":{"pullRequest":{"isMergeQueueEnabled":false,"isInMergeQueue":false}}}}'; exit 0; fi\nif [ "$2" = merge ]; then echo "merge $3" >> "${join(dir, 'log')}"; exit 0; fi\nn=$(cat "${join(dir, 'n')}" 2>/dev/null || echo 0); echo $((n+1)) > "${join(dir, 'n')}"\nif [ "$n" -lt "$(cat "${join(dir, 'fail')}")" ]; then echo "TLS handshake timeout" >&2; exit 1; fi\ncat "${join(dir, 'pr.json')}"\n`,
    fail: '2',
    log: '',
  });
  pr('MERGEABLE', [ok]);
  r = run(dir, 'merge-when-green.mjs', ['--one', '8', '--every', '0'], { PATH });
  assert.equal(r.code, 0, r.out);
  assert.equal(merged(), 'merge 8\n');
  write(dir, { n: '0', fail: '99' });
  r = run(dir, 'merge-when-green.mjs', ['--one', '8', '--every', '0'], { PATH });
  assert.equal(r.code, 1);
  assert.match(r.out, /gh failed 10 times in a row: TLS handshake timeout/);
});

// F-160-T01: with .harness.json landing.waitService set, the lander waits on the service's PR events between rounds
// (a POST answered when a PR changes or at the timeout); it polls when the service is down, or unset; only a local URL.
test('merge-when-green: landing.waitService wakes the lander on PR events, falls back to polling when it is down', async (t) => {
  const dir = tmp(t);
  copyLander(dir);
  // a fake gh: `pr view` shows the check running until the file "event" exists (the service writes it when asked, as
  // a check finishing would), or until the view count reaches the file "limit"
  const at = (f) => join(dir, f);
  write(dir, {
    'bin/gh': `#!/bin/sh\ncase "$2" in */contents/.harness.json*) echo "gh: Not Found (HTTP 404)" >&2; exit 1;; esac\nif [ "$1" = api ] && [ "$2" != graphql ]; then echo '{"behind_by":0}'; exit 0; fi\nif [ "$1" = api ]; then echo '{"data":{"repository":{"pullRequest":{"isMergeQueueEnabled":false,"isInMergeQueue":false}}}}'; exit 0; fi\nif [ "$2" = merge ]; then echo "merge $3" >> "${at('log')}"; exit 0; fi\nif [ "$2" != view ]; then exit 1; fi\nn=$(cat "${at('n')}" 2>/dev/null || echo 0); echo $((n+1)) > "${at('n')}"\nif [ -e "${at('event')}" ] || [ "$n" -ge "$(cat "${at('limit')}")" ]; then cat "${at('done.json')}"; else cat "${at('running.json')}"; fi\n`,
    limit: '1000',
  });
  execFileSync('chmod', ['+x', join(dir, 'bin/gh')]);
  const PATH = `${join(dir, 'bin')}:${process.env.PATH}`;
  const pr = (status, conclusion) => ({
    state: 'OPEN',
    mergeable: 'MERGEABLE',
    isDraft: false,
    headRefOid: 'abc',
    statusCheckRollup: [{ name: 'check', status, conclusion }],
  });
  write(dir, { 'running.json': pr('IN_PROGRESS', null), 'done.json': pr('COMPLETED', 'SUCCESS') });
  const fresh = () => {
    rmSync(at('event'), { force: true });
    write(dir, { n: '0', limit: '3' });
  };
  // the service: a separate process (the lander runs synchronously here); it logs each request, writes "event" and answers
  const service = spawn(
    process.execPath,
    [
      '-e',
      `const fs=require('fs');require('http').createServer((q,s)=>{let b='';q.on('data',d=>b+=d).on('end',()=>{fs.appendFileSync(process.argv[1],q.method+' '+q.url+' '+b+'\\n');fs.writeFileSync(process.argv[2],'');s.end('{}')})}).listen(0,'127.0.0.1',function(){console.log(this.address().port)})`,
      at('service.log'),
      at('event'),
    ],
    { stdio: ['ignore', 'pipe', 'inherit'] },
  );
  t.after(() => service.kill());
  const port = await new Promise((resolve) => service.stdout.once('data', (d) => resolve(String(d).trim())));
  const lander = (args) => {
    const r = spawnSync(process.execPath, [join(dir, 'tools/merge-when-green.mjs'), ...args], {
      cwd: dir,
      env: { ...env, PATH },
      encoding: 'utf8',
      timeout: 20000,
    });
    return { code: r.status, out: `${r.stdout}${r.stderr}` };
  };

  // set: the round that waits asks the service, whose answer wakes it at once: the 300 s poll interval is never slept
  write(dir, { '.harness.json': { landing: { waitService: `http://127.0.0.1:${port}/pr-events` } } });
  let r = lander(['--one', '9', '--every', '300']);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#9: merged/);
  const asked = readFileSync(join(dir, 'service.log'), 'utf8').trim().split('\n');
  assert.equal(asked.length, 1, asked.join('\n'));
  assert.match(asked[0], /^POST \/pr-events /);
  assert.deepEqual(JSON.parse(asked[0].replace(/^POST \/pr-events /, '')), {
    repo: null,
    prs: [9],
    timeoutSeconds: 300,
  });

  // down: the lander says so and polls GitHub instead
  fresh();
  service.kill();
  await new Promise((resolve) => service.once('exit', resolve));
  r = lander(['--one', '9', '--every', '0']);
  assert.equal(r.code, 0, r.out);
  assert.match(
    r.out,
    new RegExp(`landing.waitService http://127.0.0.1:${port}/pr-events did not answer .*: polling GitHub`),
  );

  // unset: unchanged, no mention of a service
  fresh();
  write(dir, { '.harness.json': {} });
  r = lander(['--one', '9', '--every', '0']);
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /waitService/);

  // only a local http URL is accepted
  for (const bad of ['https://example.invalid/pr-events', 'pr-events', 42]) {
    fresh();
    write(dir, { '.harness.json': { landing: { waitService: bad } } });
    r = lander(['--one', '9', '--every', '0']);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /landing.waitService must be a local http URL/);
  }
});

// B-134: a job GitHub cancelled before any runner took it (no step, no runner) is rerun once; anything else stops.
test('merge-when-green: a job cancelled before any runner took it is rerun once; a second time, or a job that ran, stops', (t) => {
  const dir = tmp(t);
  copyLander(dir);
  // a fake gh: each `pr view` prints the next of views/<n>.json (the last one repeats); a job is jobs/<id>.json;
  // `run rerun` and `pr merge` are logged
  write(dir, {
    'bin/gh': `#!/bin/sh
d="${dir}"
case "$1 $2" in
  "api graphql") echo '{"data":{"repository":{"pullRequest":{"isMergeQueueEnabled":false,"isInMergeQueue":false}}}}'; exit 0;;
  "run rerun") if [ -f "$d/refuse" ]; then echo "HTTP 403: run is still in progress" >&2; exit 1; fi; echo "rerun $3 $4" >> "$d/log"; exit 0;;
  "pr merge") echo "merge $3" >> "$d/log"; exit 0;;
  "pr list") echo '[]'; exit 0;;
  "pr view") n=$(cat "$d/n" 2>/dev/null || echo 1); f="$d/views/$n.json"; [ -f "$f" ] && echo $((n+1)) > "$d/n" || f="$d/views/last.json"; cat "$f"; exit 0;;
esac
case "$2" in
  */contents/.harness.json*) echo 'gh: Not Found (HTTP 404)' >&2; exit 1;; # no planner (B-206)
  */actions/jobs/*) cat "$d/jobs/\${2##*/}.json"; exit 0;;
  */actions/runs/*/jobs*) r="\${2#*/runs/}"; p=1; case "$2" in *"&page="*) p="\${2##*&page=}"; p="\${p%%&*}";; esac; cat "$d/runs/\${r%%/*}-$p.json"; exit 0;;
  */actions/runs/*) [ -f "$d/workflow.json" ] && echo '{"path":".github/workflows/ci.yml","head_sha":"abc"}' || echo '{}'; exit 0;;
  */contents/*) [ -f "$d/workflow.json" ] && cat "$d/workflow.json" || echo '{}'; exit 0;;
  *) echo '{"behind_by":0}'; exit 0;;
esac
`,
  });
  execFileSync('chmod', ['+x', join(dir, 'bin/gh')]);
  const PATH = `${join(dir, 'bin')}:${process.env.PATH}`;
  const ok = { name: 'check', status: 'COMPLETED', conclusion: 'SUCCESS' };
  const cancelled = (run, job) => ({
    name: 'native-macos',
    status: 'COMPLETED',
    conclusion: 'CANCELLED',
    detailsUrl: `https://github.com/o/r/actions/runs/${run}/job/${job}`,
  });
  const view = (checks) => ({
    state: 'OPEN',
    mergeable: 'MERGEABLE',
    isDraft: false,
    headRefOid: 'abc',
    statusCheckRollup: checks,
  });
  const scenario = (views, last, jobs, args = ['--one', '7'], extra = {}) => {
    rmSync(join(dir, 'views'), { recursive: true, force: true });
    rmSync(join(dir, 'jobs'), { recursive: true, force: true });
    rmSync(join(dir, 'runs'), { recursive: true, force: true });
    const files = { n: '1', log: '', 'views/last.json': view(last) };
    views.forEach((checks, i) => (files[`views/${i + 1}.json`] = view(checks)));
    const runs = {};
    for (const [id, job] of Object.entries(jobs)) {
      files[`jobs/${id}.json`] = job;
      if (job.run_id) (runs[job.run_id] ??= []).push(job);
    }
    // the run's jobs in pages of 100, as GitHub's API gives them
    for (const [id, list] of Object.entries(runs))
      for (let page = 0; page * 100 < list.length; page++)
        files[`runs/${id}-${page + 1}.json`] = {
          total_count: list.length,
          jobs: list.slice(page * 100, page * 100 + 100),
        };
    write(dir, files);
    return run(dir, 'merge-when-green.mjs', [...args, '--every', '0'], { PATH, ...extra });
  };
  const log = () => readFileSync(join(dir, 'log'), 'utf8');
  const unstarted = { steps: [], runner_name: null };
  // cancelled before a runner took it: rerun once, then the rerun passes and the PR merges
  let r = scenario(
    [
      [ok, cancelled(11, 21)],
      [ok, cancelled(11, 21)],
      [ok, { name: 'native-macos', status: 'IN_PROGRESS' }],
    ],
    [ok, { name: 'native-macos', status: 'COMPLETED', conclusion: 'SUCCESS' }],
    { 21: unstarted },
  );
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#7: native-macos was cancelled before any runner took it; rerunning it once/);
  assert.equal(log(), 'rerun 11 --failed\nmerge 7\n');
  // cancelled again before a runner took it: stops, and says it was rerun once already
  r = scenario(
    [
      [ok, cancelled(11, 21)],
      [ok, cancelled(11, 21)],
    ],
    [ok, cancelled(12, 22)],
    { 21: unstarted, 22: unstarted },
  );
  assert.equal(r.code, 3, r.out);
  assert.match(r.out, /#7: failed: native-macos \(cancelled again after one rerun\)/);
  assert.equal(log(), 'rerun 11 --failed\n');
  // a job cancelled after a step ran, or on a runner, stops at once
  for (const job of [
    { steps: [{ name: 'Set up job', status: 'completed' }], runner_name: null },
    { steps: [], runner_name: 'GitHub Actions 3' },
  ]) {
    r = scenario([], [ok, cancelled(13, 23)], { 23: job });
    assert.equal(r.code, 3, r.out);
    assert.match(r.out, /#7: failed: native-macos$/m);
    assert.equal(log(), '');
  }
  // any other failing check beside it stops too, without a rerun
  r = scenario([], [{ name: 'test', status: 'COMPLETED', conclusion: 'FAILURE' }, cancelled(14, 24)], {
    24: unstarted,
  });
  assert.equal(r.code, 3, r.out);
  assert.match(r.out, /#7: failed: test, native-macos/);
  assert.equal(log(), '');
  // review of #386: right after the rerun GitHub can still show the old cancelled job: that waits, it is not "again"
  r = scenario(
    [
      [ok, cancelled(15, 25)],
      [ok, cancelled(15, 25)],
      [ok, cancelled(15, 25)],
      [ok, cancelled(15, 25)],
    ],
    [ok, { name: 'native-macos', status: 'COMPLETED', conclusion: 'SUCCESS' }],
    { 25: unstarted },
  );
  assert.equal(r.code, 0, r.out);
  assert.equal(log(), 'rerun 15 --failed\nmerge 7\n');
  // review of #386: GitHub refusing the rerun is a clean stop with its own message, not a crash
  write(dir, { refuse: '' });
  r = scenario([], [ok, cancelled(16, 26)], { 26: unstarted });
  rmSync(join(dir, 'refuse'));
  assert.equal(r.code, 3, r.out);
  assert.match(r.out, /#7: failed: native-macos \(GitHub refused the rerun: HTTP 403: run is still in progress\)/);
  assert.doesNotMatch(r.out, /\n\s+at /);
  // F-149-T02: a run the workflow's concurrency group cancelled for a newer push ran on an older head: superseded, so
  // it waits for the new head's run and is never rerun; a cancelled job on the PR's own head still stops
  const ran = { steps: [{ name: 'Set up job', status: 'completed' }], runner_name: 'GitHub Actions 3' };
  for (const args of [['--one', '7'], ['7']]) {
    r = scenario(
      [
        [ok, cancelled(17, 27)],
        [ok, cancelled(17, 27)],
        [ok, cancelled(17, 27)],
      ],
      [ok, { name: 'native-macos', status: 'COMPLETED', conclusion: 'SUCCESS' }],
      { 27: { ...ran, head_sha: 'old' } },
      args,
    );
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /#7: native-macos was cancelled by a newer push; waiting for the new run/);
    assert.equal(log(), 'merge 7\n');
    r = scenario([], [ok, cancelled(18, 28)], { 28: { ...ran, head_sha: 'abc' } }, args);
    assert.equal(r.code, 3, r.out);
    assert.equal(log(), '');
    // review of #583: a superseded check that stays counts its rounds like any pending check (overdue after ten)
    r = scenario(
      Array.from({ length: 11 }, () => [ok, cancelled(19, 29)]),
      [ok, { name: 'native-macos', status: 'COMPLETED', conclusion: 'SUCCESS' }],
      { 29: { ...ran, head_sha: 'old' } },
      args,
      { MERGE_WHEN_GREEN_STATUS_URL: 'data:application/json,{"incidents":[]}' },
    );
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /#7: checks pending for 10 rounds/);
    assert.equal(log(), 'merge 7\n');
  }
  // B-191: the gate jobs a project names in .harness.json (lander.gateJobs); none named, none is rerun
  write(dir, { '.harness.json': { lander: { gateJobs: ['validate'] } } });
  // B-191: a gate job (needs: [tests, checks], if: always()) fails only because a job it needs never started: the
  // run is rerun once, as B-134 reruns the unstarted job alone. A job counts as a gate only when it started after every
  // other job of its run ended and one step of it failed; a job that ran and failed otherwise is never rerun.
  const check = (run, id, name, conclusion) => ({
    name,
    status: 'COMPLETED',
    conclusion,
    detailsUrl: `https://github.com/o/r/actions/runs/${run}/job/${id}`,
  });
  const at = (minute) => (minute === null ? null : `2026-12-15T10:${String(minute).padStart(2, '0')}:00Z`);
  const cutJob = (run, id, minute, extra = {}) => ({
    id,
    run_id: run,
    steps: [],
    runner_name: null,
    started_at: null,
    completed_at: at(minute),
    ...extra,
  });
  const step = (conclusion) => ({ name: conclusion, status: 'completed', conclusion });
  const ranJob = (run, id, from, to, steps = [step('success'), step('failure')]) => ({
    id,
    run_id: run,
    steps,
    runner_name: 'GitHub Actions 1',
    started_at: at(from),
    completed_at: at(to),
  });
  const gateChecks = (run, base, last = 'validate') => [
    ok,
    check(run, base, 'tests', 'SUCCESS'),
    check(run, base + 1, 'checks', 'CANCELLED'),
    check(run, base + 2, last, 'FAILURE'),
  ];
  // the run of gateChecks(run, base): tests ran 1-4, checks cancelled unstarted at 5, the gate ran 6-7
  const gateJobs = (run, base, { tests = [1, 4], cut = {}, gate = [6, 7], steps } = {}) => ({
    [base]: ranJob(run, base, tests[0], tests[1], [step('success')]),
    [base + 1]: cutJob(run, base + 1, 5, cut),
    [base + 2]: ranJob(run, base + 2, gate[0], gate[1], steps),
  });
  const green = [
    ok,
    check(18, 40, 'tests', 'SUCCESS'),
    check(18, 41, 'checks', 'SUCCESS'),
    check(18, 42, 'validate', 'SUCCESS'),
  ];
  // the checks fail, then would read green: a wrong rerun ends merged at once instead of waiting on the stale view
  const noRerun = (label, checks, jobs, args) => {
    r = scenario([checks, checks, checks], green, jobs, args);
    assert.notEqual(r.code, 0, `${label}: ${r.out}`);
    assert.doesNotMatch(r.out, /rerunning/, label);
    assert.equal(log(), '', label);
  };
  for (const args of [['--one', '7'], ['7']]) {
    // the unstarted dependency and the gate that failed on it: one rerun of the run, then green and merged
    r = scenario(
      [gateChecks(17, 30), gateChecks(17, 30), [ok, { name: 'checks', status: 'IN_PROGRESS' }]],
      green,
      gateJobs(17, 30),
      args,
    );
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /#7: checks was cancelled before any runner took it; rerunning it once/);
    assert.match(r.out, /#7: validate failed only because a job it needs never started; rerunning it once/);
    assert.equal(log(), 'rerun 17 --failed\nmerge 7\n');
    // B-192: NERV's graph: tests never started, validate (the gate, needs tests, always()) failed on it, full-suite
    // (needs validate, always()) failed too, windows ran beside tests. The workflow file at the run's head says
    // full-suite needs the gate: it neither keeps the gate from counting nor stops the rerun. One rerun, then merged.
    const workflow = (suiteNeeds, extra = []) => ({
      content: Buffer.from(
        [
          'on: pull_request',
          'jobs:',
          '  tests:',
          '    runs-on: ubuntu-latest',
          '  windows:',
          '    runs-on: windows-latest',
          '  validate:',
          '    needs: [tests]',
          '    if: always()',
          '  report:',
          '    needs: validate',
          '  full-suite:',
          '    name: full-suite',
          '    needs:',
          ...suiteNeeds.map((n) => `      - ${n}`),
          '    if: always()',
          ...extra,
          '',
        ].join('\n'),
      ).toString('base64'),
    });
    const nervChecks = (run, base, suite = 'FAILURE') => [
      ok,
      check(run, base, 'tests', 'CANCELLED'),
      check(run, base + 1, 'windows', 'SUCCESS'),
      check(run, base + 2, 'validate', 'FAILURE'),
      check(run, base + 3, 'full-suite', suite),
    ];
    const nervJobs = (run, base) => ({
      [base]: cutJob(run, base, 2),
      [base + 1]: ranJob(run, base + 1, 1, 4, [step('success')]),
      [base + 2]: ranJob(run, base + 2, 5, 7),
      [base + 3]: { ...ranJob(run, base + 3, 8, 9), name: 'full-suite' },
    });
    // full-suite needs the gate, directly or through report
    for (const needs of [['validate'], ['report']]) {
      write(dir, { 'workflow.json': workflow(needs) });
      r = scenario([nervChecks(30, 160), nervChecks(30, 160)], green, nervJobs(30, 160), args);
      assert.equal(r.code, 0, r.out);
      assert.match(r.out, /#7: validate failed only because a job it needs never started; rerunning it once/);
      assert.equal(log(), 'rerun 30 --failed\nmerge 7\n');
      // a passing dependant that ended after the gate started does not keep the gate from counting either
      r = scenario([nervChecks(31, 170, 'SUCCESS'), nervChecks(31, 170, 'SUCCESS')], green, nervJobs(31, 170), args);
      assert.equal(r.code, 0, r.out);
      assert.equal(log(), 'rerun 31 --failed\nmerge 7\n');
    }
    // review of #587: a job that started after the gate ended but does not need it (it sat in the runner queue) and
    // failed is a failure of its own: no rerun
    write(dir, { 'workflow.json': workflow(['tests']) });
    noRerun('late job that does not need the gate', nervChecks(32, 180), nervJobs(32, 180), args);
    // review of #587: two jobs share a display name (an unrelated job also named full-suite, or a second job named
    // like the gate): names cannot tell a dependant apart, so none counts (the B-191 rule alone)
    for (const [label, extra] of [
      ['two jobs named full-suite', ['  smoke:', '    name: full-suite', '    needs: tests']],
      ['two jobs named validate', ['  lint:', '    name: validate']],
    ]) {
      write(dir, { 'workflow.json': workflow(['validate'], extra) });
      noRerun(label, nervChecks(34, 200), nervJobs(34, 200), args);
    }
    // review of #587: the workflow file unreadable: no job counts as a dependant (the B-191 rule alone)
    rmSync(join(dir, 'workflow.json'));
    noRerun('workflow unreadable', nervChecks(33, 190), nervJobs(33, 190), args);
    // the gate started the minute the last other job of its run ended: still a gate
    r = scenario(
      [gateChecks(17, 30), gateChecks(17, 30)],
      green,
      gateJobs(17, 30, { tests: [1, 5], gate: [5, 7] }),
      args,
    );
    assert.equal(r.code, 0, r.out);
    assert.equal(log(), 'rerun 17 --failed\nmerge 7\n');
    // the same again after the one rerun: stops, no second rerun
    r = scenario([gateChecks(17, 30), gateChecks(17, 30)], gateChecks(19, 50), gateJobs(17, 30), args);
    assert.notEqual(r.code, 0, r.out);
    assert.equal(log(), 'rerun 17 --failed\n');
    // a real failure in tests (it ran and failed) beside an unstarted job and the failed gate
    noRerun(
      'tests failed',
      [
        ok,
        check(20, 60, 'tests', 'FAILURE'),
        check(20, 61, 'checks', 'CANCELLED'),
        check(20, 62, 'validate', 'FAILURE'),
      ],
      gateJobs(20, 60),
      args,
    );
    // a real failure in tests with every job started, the gate failed on it
    noRerun(
      'every job started',
      [ok, check(21, 70, 'tests', 'FAILURE'), check(21, 71, 'checks', 'SUCCESS'), check(21, 72, 'validate', 'FAILURE')],
      { 70: ranJob(21, 70, 1, 4), 71: ranJob(21, 71, 1, 4, [step('success')]), 72: ranJob(21, 72, 6, 7) },
      args,
    );
    // review of #578: an unrelated job that started after the cancelled one ended, while tests still ran, and failed
    noRerun('e2e failed', gateChecks(22, 80, 'e2e'), gateJobs(22, 80, { tests: [1, 8], gate: [6, 9] }), args);
    // re-review of #578: a real e2e failure that started after every other job ended is no gate: not in gateJobs
    noRerun('late e2e failed', gateChecks(27, 130, 'e2e'), gateJobs(27, 130, { gate: [6, 9] }), args);
    noRerun('unlisted gate', gateChecks(28, 140, 'gate'), gateJobs(28, 140), args);
    // a job of the run past the first page of 100 ended after the gate started: it read them all, so no rerun
    const many = gateJobs(29, 150);
    for (let i = 0; i < 100; i++) many[1000 + i] = ranJob(29, 1000 + i, 1, 4, [step('success')]);
    many[1100] = ranJob(29, 1100, 1, 8, [step('success')]);
    noRerun('job on page 2', gateChecks(29, 150), many, args);
    // re-review of #578: no gateJobs (the default) is B-134 alone: the listed-gate case is not rerun either
    write(dir, { '.harness.json': {} });
    noRerun('no gateJobs', gateChecks(17, 30), gateJobs(17, 30), args);
    write(dir, { '.harness.json': { lander: { gateJobs: ['validate'] } } });
    // final re-check of #578: gateJobs not a list of names stops with a plain message, never a substring match or crash
    for (const bad of ['validate-all', 5, [''], ['validate', 3]]) {
      write(dir, { '.harness.json': { lander: { gateJobs: bad } } });
      r = scenario([gateChecks(17, 30), gateChecks(17, 30)], green, gateJobs(17, 30), args);
      assert.equal(r.code, 1, r.out);
      assert.match(r.out, /\.harness\.json lander\.gateJobs must be a list of job names/);
      assert.doesNotMatch(r.out, /\n\s+at /);
      assert.equal(log(), '');
    }
    write(dir, { '.harness.json': { lander: { gateJobs: ['validate'] } } });
    // a gate with two failed steps failed on more than the unstarted job
    noRerun(
      'two failed steps',
      gateChecks(23, 90),
      gateJobs(23, 90, { steps: [step('failure'), step('failure')] }),
      args,
    );
    // review of #578: the run was rerun already (a restarted lander): never a second rerun
    noRerun('run attempt 2', gateChecks(24, 100), gateJobs(24, 100, { cut: { run_attempt: 2 } }), args);
    // no end time for the cancelled job, or no start time for the gate: no rerun
    noRerun('no completed_at', gateChecks(25, 110), gateJobs(25, 110, { cut: { completed_at: null } }), args);
    noRerun('no started_at', gateChecks(26, 120), gateJobs(26, 120, { gate: [null, 7] }), args);
  }
});

test('merge-when-green: checks pending for ten rounds read GitHub status and name an Actions outage (F-121-T01)', (t) => {
  const dir = tmp(t);
  copyLander(dir);
  // a fake gh: checks stay pending for 14 views, then the PR reads merged by someone else; never `pr merge`
  write(dir, {
    'bin/gh': `#!/bin/sh\nif [ "$1" = api ] && [ "$2" != graphql ]; then echo '{"behind_by":0}'; exit 0; fi\nif [ "$1" = api ]; then echo '{"data":{"repository":{"pullRequest":{"isMergeQueueEnabled":false,"isInMergeQueue":false}}}}'; exit 0; fi\nif [ "$1" = pr ] && [ "$2" = merge ]; then echo "merge $3" >> "${join(dir, 'log')}"; exit 0; fi\nn=$(cat "${join(dir, 'n')}" 2>/dev/null || echo 0); n=$((n+1)); echo $n > "${join(dir, 'n')}"\nif [ $n -gt 14 ]; then echo '{"state":"MERGED"}'; else cat "${join(dir, 'pr.json')}"; fi\n`,
    'pr.json': {
      state: 'OPEN',
      mergeable: 'MERGEABLE',
      isDraft: false,
      headRefOid: 'abc',
      baseRefName: 'main',
      statusCheckRollup: [{ name: 'check', status: 'QUEUED', conclusion: '' }],
    },
  });
  execFileSync('chmod', ['+x', join(dir, 'bin/gh')]);
  const PATH = `${join(dir, 'bin')}:${process.env.PATH}`;
  const status = (incidents) => `data:application/json,${encodeURIComponent(JSON.stringify({ incidents }))}`;
  const outage = [{ name: 'Delays in GitHub Actions', components: [{ name: 'Actions' }] }];
  let r = run(dir, 'merge-when-green.mjs', ['--one', '7', '--every', '0'], {
    PATH,
    MERGE_WHEN_GREEN_STATUS_URL: status(outage),
  });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#7: GitHub Actions outage: waiting \(Delays in GitHub Actions\)/);
  assert.equal((r.out.match(/outage/g) ?? []).length, 1, 'named once per incident');
  assert.equal(existsSync(join(dir, 'log')), false, 'never merges on pending');
  write(dir, { n: '0' });
  const other = [{ name: 'Pages degraded', components: [{ name: 'Pages' }] }];
  r = run(dir, 'merge-when-green.mjs', ['--one', '7', '--every', '0'], {
    PATH,
    MERGE_WHEN_GREEN_STATUS_URL: status(other),
  });
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /outage/);
  assert.match(r.out, /#7: checks pending for 10 rounds/);
});

test('merge-when-green: runs gh outside any checkout with --repo so no local branch moves', (t) => {
  const dir = tmp(t);
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'remote', 'add', 'origin', 'https://github.com/octocat/hello-world.git');
  copyLander(dir);
  write(dir, {
    'bin/gh': `#!/bin/sh\ncase "$2" in repos/octocat/hello-world/contents/.harness.json*) echo "gh: Not Found (HTTP 404)" >&2; exit 1;; esac\necho "$PWD|$*" >> "${join(dir, 'calls')}"\nif [ "$1" = api ] && [ "$2" != graphql ]; then echo '{"behind_by":0}'; exit 0; fi\nif [ "$1" = api ]; then echo '{"data":{"repository":{"pullRequest":{"isMergeQueueEnabled":false,"isInMergeQueue":false}}}}'; exit 0; fi\nif [ "$2" = merge ]; then exit 0; fi\ncat "${join(dir, 'pr.json')}"\n`,
    'pr.json': {
      state: 'OPEN',
      mergeable: 'MERGEABLE',
      isDraft: false,
      headRefOid: 'abc',
      statusCheckRollup: [{ name: 'check', status: 'COMPLETED', conclusion: 'SUCCESS' }],
    },
  });
  execFileSync('chmod', ['+x', join(dir, 'bin/gh')]);
  const PATH = `${join(dir, 'bin')}:${process.env.PATH}`;
  const r = run(dir, 'merge-when-green.mjs', ['--one', '9', '--every', '0'], { PATH });
  assert.equal(r.code, 0, r.out);
  const calls = readFileSync(join(dir, 'calls'), 'utf8').trim().split('\n');
  assert.ok(calls.length >= 3, calls.join('\n'));
  const checkoutReal = realpathSync(dir);
  for (const line of calls) {
    const [cwd, args] = line.split('|');
    assert.notEqual(realpathSync(cwd), checkoutReal, `gh ran inside checkout: ${line}`);
    if (args.startsWith('api repos/')) {
      assert.match(args, /^api repos\/octocat\/hello-world\/compare\//);
    } else if (args.startsWith('api ')) {
      assert.match(args, /\bowner=octocat\b/);
      assert.match(args, /\brepo=hello-world\b/);
    } else {
      assert.match(args, /--repo octocat\/hello-world\b/);
    }
  }
});

// ---------------------------------------------------------------------------------------------------- merge-backlog

test('merge-backlog: each record takes the side that changed it; both sides changed means by hand', (t) => {
  const dir = tmp(t);
  git(dir, 'init', '-q', '-b', 'main');
  cpSync(join(core, 'merge-backlog.mjs'), join(dir, 'tools', 'merge-backlog.mjs'));
  const rec = (id, body) => `### ${id}\n\n${body}\n\n---\n`;
  const doc = (head, bugs, feats, other = '') =>
    `# Backlog\n\n${head}\n\n## Bugs\n\n${bugs.join('\n')}\n## Features\n\n${feats.join('\n')}\n## Other changes\n\n${other}Older change.\n`;
  write(dir, {
    'docs/BACKLOG.md': doc(
      'Reviewed against a1.',
      [rec('B-001', 'open')],
      [rec('F-002', 'open'), rec('F-004', 'done')],
    ),
  });
  commitAll(dir, 'base');
  git(dir, 'checkout', '-q', '-b', 'work');
  // the branch: implements B-001, adds F-003 and a paragraph, moves the header, archives F-004
  write(dir, {
    'docs/BACKLOG.md': doc(
      'Reviewed against b2.',
      [rec('B-001', 'implemented')],
      [rec('F-002', 'open'), rec('F-003', 'new')],
      'Branch change.\n\n',
    ),
  });
  commitAll(dir, 'work');
  git(dir, 'checkout', '-q', 'main');
  // main: closes F-002 (still listed, edited), moves the header
  write(dir, {
    'docs/BACKLOG.md': doc(
      'Reviewed against c3.',
      [rec('B-001', 'open')],
      [rec('F-002', 'closed'), rec('F-004', 'done')],
    ),
  });
  commitAll(dir, 'main');
  git(dir, 'checkout', '-q', 'work');
  assert.throws(() => git(dir, 'merge', '-q', 'main')); // the header conflicts
  let r = run(dir, 'merge-backlog.mjs');
  assert.equal(r.code, 0, r.out);
  let out = readFileSync(join(dir, 'docs/BACKLOG.md'), 'utf8');
  assert.match(out, /Reviewed against c3\./); // the default branch's header
  assert.match(out, /### B-001\n\nimplemented/); // only the branch changed it: kept (the old helper lost this)
  assert.match(out, /### F-002\n\nclosed/); // only main changed it
  assert.match(out, /## Features\n\n### F-002[\s\S]*### F-003\n\nnew[\s\S]*## Other changes/); // in its section
  assert.match(out, /Branch change\.\n\nOlder change\./);
  assert.doesNotMatch(out, /### F-004/); // the branch archived it and main left it alone: it stays gone
  git(dir, 'merge', '--abort');
  // both sides change B-001: the default branch's stays, the record is named, exit 1
  write(dir, { 'docs/BACKLOG.md': doc('Reviewed against b2.', [rec('B-001', 'implemented')], [rec('F-002', 'open')]) });
  commitAll(dir, 'work again');
  git(dir, 'checkout', '-q', 'main');
  write(dir, {
    'docs/BACKLOG.md': doc('Reviewed against d4.', [rec('B-001', 'investigating')], [rec('F-002', 'closed')]),
  });
  commitAll(dir, 'main again');
  git(dir, 'checkout', '-q', 'work');
  assert.throws(() => git(dir, 'merge', '-q', 'main'));
  r = run(dir, 'merge-backlog.mjs');
  assert.equal(r.code, 1);
  assert.match(r.out, /Both sides changed B-001/);
  out = readFileSync(join(dir, 'docs/BACKLOG.md'), 'utf8');
  assert.match(out, /### B-001\n\ninvestigating/);
});

test('check-backlog: every record has visible recap and estimates, with long actions collapsed', (t) => {
  const dir = tmp(t);
  git(dir, 'init', '-q', '-b', 'main');
  cpSync(join(core, 'check-backlog.mjs'), join(dir, 'tools', 'check-backlog.mjs'));
  const valid = `### B-001\n\n**A thing**\n\n| Signal | Priority | Status | Effort |\n|:---:|---|---|---|\n| 🟡 | 🔶 P2 | Implemented | 🟢 Small |\n\n💻 **→ Human action required: No**<br />Check the result.\n\n| | |\n|---|---|\n| **Issue** | The label is too wide. |\n| **Reproduce** | Editor, measure two points. |\n| **Check** | The label hugs its text. |\n\n<details>\n<summary>Next action and history</summary>\n\n**Next action / closure evidence:** Check it.\n\n**Estimates:** Small; implemented with browser acceptance pending.\n\n| Field | Value |\n|---|---|\n| PR / evidence | #1 |\n| Opened | 2026-10-30 |\n| Verification | Pending |\n| Reviewed | 2026-10-30 |\n\n</details>\n\n---\n`;
  const check = (content) => {
    write(dir, { 'docs/BACKLOG.md': '# Backlog\n\n' + content });
    return run(dir, 'check-backlog.mjs');
  };
  assert.equal(check(valid).code, 0);
  commitAll(dir, 'published valid record');
  publish(t, dir);
  for (const actor of [valid, valid.replace('💻', '🧑').replace('required: No', 'required: Decision')]) {
    assert.equal(check(actor).code, 0);
    for (const field of ['Issue', 'Reproduce', 'Check']) {
      const missing = actor
        .split('\n')
        .filter((l) => !l.startsWith(`| **${field}** |`))
        .join('\n');
      assert.notEqual(check(missing).code, 0, `missing ${field} must fail for either actor`);
    }
  }
  const noRecap = valid.replace(/\| \*\*Issue\*\* \|[^\n]+\n/, '');
  check(noRecap);
  commitAll(dir, 'legacy missing recap');
  git(dir, 'push', '-q', 'origin', 'main');
  assert.notEqual(check(noRecap).code, 0, 'untouched default-branch records also fail');
  for (const bad of [
    valid.replace('🟢 Small', 'Small'),
    valid.replace('| 🟢 Small |', '| 🟢 Small | ~80% |'),
    valid.replace('**Estimates:**', '**Notes:**'),
    valid.replace('**A thing**', 'A thing'),
    valid.replace('<details>', '<details open>'),
  ])
    assert.notEqual(check(bad).code, 0);
  const action = '**Next action / closure evidence:** Check it.';
  assert.notEqual(check(valid.replace(action, '').replace('<details>', action + '\n\n<details>')).code, 0);
  // F-059: the generated summary table carries Remaining, Depends on / Unlocks and the human cue; the line keeps
  // only icon and sentence. F-063: Signal merges into Status, and a record may be Very large. 8.0.0: the cue names its
  // kind (Procedure, Decision, Both or No), shown as the Procedures and Decisions cells.
  for (const kind of ['Procedure', 'Decision', 'Both'])
    assert.equal(
      check(valid.replace('💻 **→ Human action required: No**', `🧑 **→ Human action required: ${kind}**`)).code,
      0,
      kind,
    );
  const yes = check(valid.replace('💻 **→ Human action required: No**', '🧑 **→ Human action required: Yes**'));
  assert.notEqual(yes.code, 0);
  assert.match(yes.err + yes.out, /Procedure, Decision or Both \(8\.0\.0\)/);
  const generated = (cue, line, effort = '🟢 Small') =>
    valid
      .replace(
        '| Signal | Priority | Status | Effort |\n|:---:|---|---|---|',
        '| Status | Priority | Effort | Remaining | Depends on | Unlocks | Procedures | Decisions |\n|---|---|---|---|---|---|:---:|:---:|',
      )
      .replace(
        '| 🟡 | 🔶 P2 | Implemented | 🟢 Small |\n',
        `| 🟡 Implemented | 🔶 P2 | ${effort} | 2 h | — | — | ${cue} |\n`,
      )
      .replace('💻 **→ Human action required: No**<br />Check the result.', line);
  assert.equal(check(generated('— | —', '💻 **→** Check the result.')).code, 0);
  assert.equal(check(generated('— | 🧑', '🧑 **→** Decide.')).code, 0);
  assert.equal(check(generated('🧑 | —', '🧑 **→** Run the procedure.')).code, 0);
  assert.equal(check(generated('🧑 | 🧑', '🧑 **→** Run it, then decide.')).code, 0);
  assert.equal(check(generated('— | —', '💻 **→** Check.', '🟣 Very large')).code, 0);
  assert.equal(
    check(
      generated('— | —', '💻 **→** Check.')
        .replace(' Depends on | Unlocks |', '')
        .replace('---|---|---|:---:', '---|:---:')
        .replace(' — | — |', ''),
    ).code,
    0,
    'without the dependency helper the table has seven columns',
  );
  // F-068: a 💻 line may stand under 🧑 cells (a ready owner step beside agent work); the 8.0.0–8.2.0 header, Decision,
  // is still read.
  assert.equal(check(generated('🧑 | 🧑', '💻 **→** Check.')).code, 0);
  // B-156: a waiting owner step marks its cell with ⏳ before the face; it reads like the face.
  assert.equal(check(generated('⏳ 🧑‍🔧 | ⏳ 🤔', '💻 **→** Check.')).code, 0);
  assert.equal(check(generated('⏳ 🧑‍🔧 | —', '🧑 **→** Check.')).code, 0);
  assert.notEqual(check(generated('⏳ | —', '💻 **→** Check.')).code, 0);
  assert.equal(check(generated('— | 🧑', '💻 **→** Check.').replace('| Decisions |', '| Decision |')).code, 0);
  assert.notEqual(check(generated('— | —', '💻 **→** Check.').replace('| Decisions |', '| Decided |')).code, 0);
  assert.equal(
    check(
      generated('— | 🧑', '💻 **→** Check.')
        .replace(' Depends on | Unlocks |', '')
        .replace('---|---|---|:---:', '---|:---:')
        .replace(' — | — | — | 🧑 |', ' — | 🧑 |')
        .replace('| Decisions |', '| Decision |'),
    ).code,
    0,
    'the six-column 8.0.0 header',
  );
  for (const bad of [
    generated('— | —', '🧑 **→** Check.'),
    generated('Yes | —', '🧑 **→** Check.'),
    generated('— | —', 'Check.'),
    generated('— | —', '💻 **→** Check.').replace('| Unlocks |', '| Later |'),
    generated('— | —', '💻 **→** Check.').replace('🟡 Implemented', '🟢 Implemented'),
    generated('— | —', '💻 **→** Check.').replace('| Status |', '| Signal |'),
  ])
    assert.notEqual(check(bad).code, 0);
});

test('check-backlog: a bug or P1 record made done here names its failing-first test or review, or it fails (F-173-T09)', (t) => {
  const dir = tmp(t);
  cpSync(join(core, 'check-backlog.mjs'), join(dir, 'tools', 'check-backlog.mjs'));
  const record = (id, priority, evidence) =>
    `### ${id}\n\n**A thing**\n\n| Signal | Priority | Status | Effort |\n|:---:|---|---|---|\n| 🟢 | ${priority} | Verified | 🟢 Small |\n\n💻 **→ Human action required: No**<br />Close it.\n\n| | |\n|---|---|\n| **Issue** | It broke. |\n| **Reproduce** | Run it. |\n| **Check** | It works. |\n\n<details>\n<summary>Next action and history</summary>\n\n**Next action / closure evidence:** Close it; Test: later, Review: later.\n\n**Estimates:** Small; verified.\n\n| Field | Value |\n|---|---|\n| PR / evidence | #1${evidence} |\n| Opened | 2026-11-01 |\n| Verification | Unit/integration · 2026-11-02 · passed |\n| Reviewed | 2026-11-02 |\n\n</details>\n\n---\n`;
  const check = (...records) => {
    write(dir, { 'docs/BACKLOG.md': '# Backlog\n\n' + records.join('\n') });
    return run(dir, 'check-backlog.mjs');
  };
  let r = check(record('B-001', '🔶 P2', ''), record('F-002', '🔺 P1', ''), record('F-003', '🔶 P2', ''));
  assert.notEqual(r.code, 0);
  assert.match(r.out, /B-001: a done bug names its failing-first test/);
  r = check(record('F-002', '🔺 P1', ''));
  assert.notEqual(r.code, 0);
  assert.match(r.out, /F-002: a done P1 record cites its independent review/);
  assert.equal(check(record('F-003', '🔶 P2', '')).code, 0);
  r = check(
    record('B-001', '🔺 P1', '; Test: tools/test-x.mjs; Review: code-review skill, two findings fixed'),
    record('B-004', '🔶 P2', '; No test: device-only, checked by hand'),
    record('F-002', '🔺 P1', '; No review: one-line wording fix'),
  );
  assert.equal(r.code, 0);
  assert.doesNotMatch(r.out, /^! /m);
  // the bold label form counts; a placeholder does not, nor a mention outside the evidence cells (the Next action above)
  assert.doesNotMatch(check(record('B-001', '🔶 P2', '; **Test:** tools/test-x.mjs')).out, /^! /m);
  assert.match(check(record('B-001', '🔶 P2', '; Test: …')).out, /B-001: a done bug/);
  assert.match(check(record('F-002', '🔺 P1', '; Review: <how>')).out, /F-002: a done P1/);
  write(dir, { 'docs/BACKLOG.md': '# Backlog\n\n' + record('B-001', '🔶 P2', '') });
  // a record already done on the default branch was finished under older rules: not flagged
  git(dir, 'init', '-q', '-b', 'main');
  commitAll(dir, 'done before the rule');
  publish(t, dir);
  assert.equal(run(dir, 'check-backlog.mjs').code, 0);
});

test('check-backlog: an empty ledger passes; a table row of the wrong width fails', (t) => {
  const dir = tmp(t);
  cpSync(join(core, 'check-backlog.mjs'), join(dir, 'tools', 'check-backlog.mjs'));
  write(dir, { 'docs/BACKLOG.md': '# Backlog\n\n| A | B |\n|---|---|\n| 1 | 2 |\n' });
  assert.equal(run(dir, 'check-backlog.mjs').code, 0);
  write(dir, { 'docs/BACKLOG.md': '# Backlog\n\n| A | B |\n|---|---|\n| 1 | 2 | 3 |\n' });
  const r = run(dir, 'check-backlog.mjs');
  assert.notEqual(r.code, 0);
  assert.match(r.out, /Table width/);
});

test('check-backlog: ## Other changes stays concise (at most 2 paragraphs and 1000 chars)', (t) => {
  const dir = tmp(t);
  cpSync(join(core, 'check-backlog.mjs'), join(dir, 'tools', 'check-backlog.mjs'));
  write(dir, {
    'docs/BACKLOG.md':
      '# Backlog\n\n## Other changes\n\nEarlier entries are in [Reconciliation log](archive/reconciliation-2026.md).\n\nLatest entry.\n\n## How to use this file\n',
  });
  assert.equal(run(dir, 'check-backlog.mjs').code, 0);
  write(dir, {
    'docs/BACKLOG.md': '# Backlog\n\n## Other changes\n\nOne.\n\nTwo.\n\nThree.\n\n## How to use this file\n',
  });
  const tooMany = run(dir, 'check-backlog.mjs');
  assert.notEqual(tooMany.code, 0);
  assert.match(tooMany.out, /## Other changes has 3 paragraph/);
  write(dir, {
    'docs/BACKLOG.md': `# Backlog\n\n## Other changes\n\n${'x'.repeat(1001)}\n\n## How to use this file\n`,
  });
  const tooLong = run(dir, 'check-backlog.mjs');
  assert.notEqual(tooLong.code, 0);
  assert.match(tooLong.out, /1001 chars/);
});

test('merge-when-green: with a merge queue it queues without a strategy, waits for the merge, and stops if the PR leaves the queue', (t) => {
  const dir = tmp(t);
  copyLander(dir);
  // a fake gh: `api graphql` prints queue.json, `pr merge` logs its arguments and flips the PR into the queue,
  // `pr view` prints pr.json; after.json (if present) replaces pr.json once the PR is queued
  write(dir, {
    'bin/gh': `#!/bin/sh
d="${dir}"
case "$2" in */contents/.harness.json*) echo "gh: Not Found (HTTP 404)" >&2; exit 1;; esac; if [ "$1" = api ]; then cat "$d/queue.json"; exit 0; fi
if [ "$2" = merge ]; then printf '%s\\n' "$@" > "$d/merge-args"; cp "$d/queued.json" "$d/queue.json"; [ -f "$d/after.json" ] && cp "$d/after.json" "$d/pr.json"; exit 0; fi
cat "$d/pr.json"
`,
  });
  execFileSync('chmod', ['+x', join(dir, 'bin/gh')]);
  const PATH = `${join(dir, 'bin')}:${process.env.PATH}`;
  const open = {
    state: 'OPEN',
    mergeable: 'MERGEABLE',
    isDraft: false,
    headRefOid: 'h1',
    headRefName: 'b',
    statusCheckRollup: [{ status: 'COMPLETED', conclusion: 'SUCCESS' }],
  };
  const q = (inQueue) => ({
    data: { repository: { pullRequest: { isMergeQueueEnabled: true, isInMergeQueue: inQueue } } },
  });
  // queued, then merged by the queue
  write(dir, {
    'pr.json': open,
    'queue.json': q(false),
    'queued.json': q(true),
    'after.json': { ...open, state: 'MERGED' },
  });
  let r = run(dir, 'merge-when-green.mjs', ['--one', '7', '--every', '0'], { PATH });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#7: queued/);
  assert.match(r.out, /#7: merged/);
  const args = readFileSync(join(dir, 'merge-args'), 'utf8');
  assert.doesNotMatch(args, /--merge\n|--delete-branch/);
  assert.match(args, /--match-head-commit\nh1/);
  // queued, then removed from the queue (its merge-group checks failed): exit 4, never re-queued
  rmSync(join(dir, 'after.json'));
  write(dir, { 'pr.json': open, 'queue.json': q(false), 'queued.json': q(true) });
  writeFileSync(join(dir, 'queued.json'), JSON.stringify(q(false)));
  r = run(dir, 'merge-when-green.mjs', ['--one', '7', '--every', '0'], { PATH });
  assert.equal(r.code, 4, r.out);
  assert.match(r.out, /#7: left the merge queue/);
  // already in the queue when the run starts: watched, never queued again, and reported once GitHub merges it
  rmSync(join(dir, 'merge-args'));
  write(dir, {
    'pr.json': open,
    'queue.json': q(true),
    'bin/gh': `#!/bin/sh
d="${dir}"
case "$2" in */contents/.harness.json*) echo "gh: Not Found (HTTP 404)" >&2; exit 1;; esac; if [ "$1" = api ]; then cat "$d/queue.json"; exit 0; fi
if [ "$2" = merge ]; then printf '%s\\n' "$@" > "$d/merge-args"; exit 0; fi
if [ -f "$d/seen" ]; then printf '%s' '{"state":"MERGED"}'; else touch "$d/seen"; cat "$d/pr.json"; fi
`,
  });
  r = run(dir, 'merge-when-green.mjs', ['--one', '7', '--every', '0'], { PATH });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#7: merged/);
  assert.equal(existsSync(join(dir, 'merge-args')), false);
});

test('merge-when-green: a green PR behind its base is updated from it and merged only once the new checks pass', (t) => {
  // B-125: green checks that ran against an older main merged and broke main (nerv#767). Never merge on them.
  const dir = tmp(t);
  copyLander(dir);
  // a fake gh in node: `api graphql` answers no merge queue; `api repos/…/compare/<base>...<head>` answers behind_by
  // from behind.json (per head commit; 'fail' answers an error); `api -X PUT …/update-branch` logs its arguments and
  // moves the PR to a new head with a pending check, which passes on the next view; `pr merge` is logged
  write(dir, {
    'bin/gh': `#!${process.execPath}
const fs = require('node:fs'), d = ${JSON.stringify(dir)}, a = process.argv.slice(2);
const read = (f) => JSON.parse(fs.readFileSync(d + '/' + f, 'utf8'));
const log = (line) => fs.appendFileSync(d + '/log', line + '\\n');
const check = (status, conclusion) => [{ name: 'check', status, conclusion }];
if (a[0] === 'api' && a[1] === 'graphql') {
  console.log(JSON.stringify({ data: { repository: { pullRequest: { isMergeQueueEnabled: false, isInMergeQueue: false } } } }));
} else if (a[0] === 'api' && a[1].includes('/contents/.harness.json')) {
  console.error('gh: Not Found (HTTP 404)'); // no planner (B-206)
  process.exit(1);
} else if (a[0] === 'api' && a.includes('PUT')) {
  log('update ' + a.slice(1).join(' '));
  const p = read('pr.json');
  fs.writeFileSync(d + '/pr.json', JSON.stringify({ ...p, headRefOid: 'h2', statusCheckRollup: check('IN_PROGRESS', '') }));
  fs.writeFileSync(d + '/next.json', JSON.stringify({ ...p, headRefOid: 'h2', statusCheckRollup: check('COMPLETED', 'SUCCESS') }));
} else if (a[0] === 'api') {
  log('compare ' + a[1]);
  const n = read('behind.json')[a[1].split('...').pop()];
  if (n === 'fail') { console.error('HTTP 502'); process.exit(1); }
  const files = read('behind.json').large ? [{ filename: 'big', patch: 'x'.repeat(2 * 1024 * 1024) }] : [];
  console.log(JSON.stringify({ status: n ? 'diverged' : 'ahead', behind_by: n, files }));
} else if (a[1] === 'merge') {
  log('merge ' + a.slice(2).join(' '));
} else {
  console.log(fs.readFileSync(d + '/pr.json', 'utf8'));
  if (fs.existsSync(d + '/next.json')) fs.renameSync(d + '/next.json', d + '/pr.json');
}
`,
  });
  execFileSync('chmod', ['+x', join(dir, 'bin/gh')]);
  const env = { GH_REPO: 'octocat/hello-world', PATH: `${join(dir, 'bin')}:${process.env.PATH}` };
  const green = {
    state: 'OPEN',
    mergeable: 'MERGEABLE',
    isDraft: false,
    headRefOid: 'h1',
    baseRefName: 'main',
    statusCheckRollup: [{ name: 'check', status: 'COMPLETED', conclusion: 'SUCCESS' }],
  };
  const lines = () => readFileSync(join(dir, 'log'), 'utf8').trim().split('\n').filter(Boolean);

  // green against an older main: updated from main (bound to the inspected head, no force), merged on the new head
  write(dir, { 'pr.json': green, 'behind.json': { h1: 3, h2: 0 }, log: '' });
  let r = run(dir, 'merge-when-green.mjs', ['--one', '7', '--every', '0'], env);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#7: 3 commits behind main; updated the branch, waiting for its checks/);
  let log = lines();
  assert.equal(log[0], 'compare repos/octocat/hello-world/compare/main...h1');
  assert.match(log[1], /^update -X PUT repos\/octocat\/hello-world\/pulls\/7\/update-branch .*expected_head_sha=h1/);
  assert.deepEqual(log.slice(2), ['compare repos/octocat/hello-world/compare/main...h2', log.at(-1)]);
  assert.match(log.at(-1), /^merge 7 .*--match-head-commit h2/);

  // up to date: merged without an update
  write(dir, { 'pr.json': green, 'behind.json': { h1: 0 }, log: '' });
  r = run(dir, 'merge-when-green.mjs', ['--one', '7', '--every', '0'], env);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(
    lines().map((l) => l.split(' ')[0]),
    ['compare', 'merge'],
  );

  // B-158: a compare answer over 1 MiB (every file's patch) is read, and the PR merges
  write(dir, { 'pr.json': green, 'behind.json': { h1: 0, large: true }, log: '' });
  r = run(dir, 'merge-when-green.mjs', ['--one', '7', '--every', '0'], env);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(
    lines().map((l) => l.split(' ')[0]),
    ['compare', 'merge'],
  );

  // GitHub never says whether it is behind: never merged, gives up like any other unanswered call (exit 1)
  write(dir, { 'pr.json': green, 'behind.json': { h1: 'fail' }, log: '' });
  r = run(dir, 'merge-when-green.mjs', ['--one', '7', '--every', '0'], env);
  assert.equal(r.code, 1, r.out);
  log = lines();
  assert.ok(log.length >= 10 && log.every((l) => l.startsWith('compare ')), log.join('\n'));
});

test('merge-when-green: at most two PRs are in CI; a third behind PR is updated only once one ahead has merged', (t) => {
  // B-148: given 27 behind PRs, it updated all 27 at once, so 27 CI runs queued together (parallel-work.md, Landing
  // queue: at most two PRs in CI)
  const dir = tmp(t);
  copyLander(dir);
  // a fake gh: pr-<n>.json per PR; an update moves that PR to head b<n> with a pending check that passes on its next
  // view; compare answers behind 1 for a<n> and 0 for b<n>; a merge marks the PR merged
  write(dir, {
    'bin/gh': `#!${process.execPath}
const fs = require('node:fs'), d = ${JSON.stringify(dir)}, a = process.argv.slice(2);
const file = (n) => d + '/pr-' + n + '.json';
const read = (n) => JSON.parse(fs.readFileSync(file(n), 'utf8'));
const save = (n, p) => fs.writeFileSync(file(n), JSON.stringify(p));
const log = (line) => fs.appendFileSync(d + '/log', line + '\\n');
const check = (status, conclusion) => [{ name: 'check', status, conclusion }];
if (a[0] === 'api' && a[1] === 'graphql') {
  console.log(JSON.stringify({ data: { repository: { pullRequest: { isMergeQueueEnabled: false, isInMergeQueue: false } } } }));
} else if (a[0] === 'api' && a[1].includes('/contents/.harness.json')) {
  console.error('gh: Not Found (HTTP 404)'); // no planner (B-206)
  process.exit(1);
} else if (a[0] === 'api' && a.includes('PUT')) {
  const n = a.find((x) => /pulls\\/\\d+\\/update-branch/.test(x)).match(/pulls\\/(\\d+)/)[1];
  log('update ' + n);
  save(n, { ...read(n), headRefOid: 'b' + n, statusCheckRollup: check('IN_PROGRESS', ''), passNext: true });
} else if (a[0] === 'api') {
  console.log(JSON.stringify({ behind_by: a[1].split('...').pop().startsWith('a') ? 1 : 0 }));
} else if (a[1] === 'merge') {
  log('merge ' + a[2]);
  save(a[2], { state: 'MERGED' });
} else {
  const p = read(a[2]);
  console.log(JSON.stringify(p));
  if (p.passNext) save(a[2], { ...p, passNext: false, statusCheckRollup: check('COMPLETED', 'SUCCESS') });
}
`,
    log: '',
  });
  execFileSync('chmod', ['+x', join(dir, 'bin/gh')]);
  const green = (n) => ({
    state: 'OPEN',
    mergeable: 'MERGEABLE',
    isDraft: false,
    headRefOid: 'a' + n,
    baseRefName: 'main',
    statusCheckRollup: [{ name: 'check', status: 'COMPLETED', conclusion: 'SUCCESS' }],
  });
  write(dir, { 'pr-7.json': green(7), 'pr-8.json': green(8), 'pr-9.json': green(9) });
  const env = { GH_REPO: 'octocat/hello-world', PATH: `${join(dir, 'bin')}:${process.env.PATH}` };
  const r = run(dir, 'merge-when-green.mjs', ['--one', '7', '8', '9', '--every', '0'], env);
  assert.equal(r.code, 0, r.out);
  const log = readFileSync(join(dir, 'log'), 'utf8').trim().split('\n');
  assert.deepEqual(
    log.filter((l) => l.startsWith('update')),
    ['update 7', 'update 8', 'update 9'],
  );
  assert.deepEqual(
    log.filter((l) => l.startsWith('merge')),
    ['merge 7', 'merge 8', 'merge 9'],
  );
  assert.ok(
    log.indexOf('update 9') > log.indexOf('merge 7'),
    `9 was updated with two PRs ahead of it in CI:\n${log.join('\n')}`,
  );
  assert.equal(r.out.match(/#9: #7 and #8 are in CI; waiting before updating it/g)?.length, 1, r.out);
});

test('merge-when-green: only PRs in CI hold a behind PR back; drafts ahead do not, and a held PR names what it waits for', (t) => {
  // review of #441: counting every open PR ahead held #9 behind two drafts forever, saying they were in CI
  const dir = tmp(t);
  copyLander(dir);
  // a fake gh: #7 and #8 are green drafts that someone merges by hand after 20 views; #9 is green and behind until
  // updated (head b9, pending once, then green)
  write(dir, {
    'bin/gh': `#!${process.execPath}
const fs = require('node:fs'), d = ${JSON.stringify(dir)}, a = process.argv.slice(2);
const file = (n) => d + '/pr-' + n + '.json';
const read = (n) => JSON.parse(fs.readFileSync(file(n), 'utf8'));
const save = (n, p) => fs.writeFileSync(file(n), JSON.stringify(p));
const log = (line) => fs.appendFileSync(d + '/log', line + '\\n');
const check = (status, conclusion) => [{ name: 'check', status, conclusion }];
if (a[0] === 'api' && a[1] === 'graphql') {
  console.log(JSON.stringify({ data: { repository: { pullRequest: { isMergeQueueEnabled: false, isInMergeQueue: false } } } }));
} else if (a[0] === 'api' && a[1].includes('/contents/.harness.json')) {
  console.error('gh: Not Found (HTTP 404)'); // no planner (B-206)
  process.exit(1);
} else if (a[0] === 'api' && a.includes('PUT')) {
  const n = a.find((x) => /pulls\\/\\d+\\/update-branch/.test(x)).match(/pulls\\/(\\d+)/)[1];
  log('update ' + n);
  save(n, { ...read(n), headRefOid: 'b' + n, statusCheckRollup: check('IN_PROGRESS', ''), passNext: true });
} else if (a[0] === 'api') {
  console.log(JSON.stringify({ behind_by: a[1].split('...').pop().startsWith('a') ? 1 : 0 }));
} else if (a[1] === 'merge') {
  log('merge ' + a[2]);
  save(a[2], { state: 'MERGED' });
} else {
  const p = read(a[2]);
  p.views = (p.views ?? 0) + 1;
  if (p.isDraft && p.views > 20) { save(a[2], { state: 'MERGED' }); console.log(JSON.stringify({ state: 'MERGED' })); process.exit(0); }
  console.log(JSON.stringify(p));
  save(a[2], p.passNext ? { ...p, passNext: false, statusCheckRollup: check('COMPLETED', 'SUCCESS') } : p);
}
`,
    log: '',
  });
  execFileSync('chmod', ['+x', join(dir, 'bin/gh')]);
  const green = (n, isDraft) => ({
    state: 'OPEN',
    mergeable: 'MERGEABLE',
    isDraft,
    headRefOid: 'a' + n,
    baseRefName: 'main',
    statusCheckRollup: [{ name: 'check', status: 'COMPLETED', conclusion: 'SUCCESS' }],
  });
  write(dir, { 'pr-7.json': green(7, true), 'pr-8.json': green(8, true), 'pr-9.json': green(9, false) });
  const env = { GH_REPO: 'octocat/hello-world', PATH: `${join(dir, 'bin')}:${process.env.PATH}` };
  const r = run(dir, 'merge-when-green.mjs', ['--one', '7', '8', '9', '--every', '0'], env);
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /waiting before updating/, 'drafts are not in CI');
  assert.deepEqual(readFileSync(join(dir, 'log'), 'utf8').trim().split('\n'), ['update 9', 'merge 9']);
});

test('merge-when-green: an update GitHub refuses stops with exit 5; one that never moves the head is asked again', (t) => {
  const dir = tmp(t);
  copyLander(dir);
  // a fake gh: always behind; update-branch answers from update.txt ('refuse' is HTTP 422) and never moves the head
  write(dir, {
    'bin/gh': `#!${process.execPath}
const fs = require('node:fs'), d = ${JSON.stringify(dir)}, a = process.argv.slice(2);
const log = (line) => fs.appendFileSync(d + '/log', line + '\\n');
if (a[0] === 'api' && a[1] === 'graphql') {
  console.log(JSON.stringify({ data: { repository: { pullRequest: { isMergeQueueEnabled: false, isInMergeQueue: false } } } }));
} else if (a[0] === 'api' && a[1].includes('/contents/.harness.json')) {
  console.error('gh: Not Found (HTTP 404)'); // no planner (B-206)
  process.exit(1);
} else if (a[0] === 'api' && a.includes('PUT')) {
  log('update');
  if (fs.readFileSync(d + '/update.txt', 'utf8').trim() === 'refuse') { console.error('gh: Resource not accessible by integration (HTTP 422)'); process.exit(1); }
  console.log('{}');
} else if (a[0] === 'api') {
  console.log(JSON.stringify({ behind_by: 1 }));
} else if (a[1] === 'merge') {
  log('merge');
} else {
  const n = fs.existsSync(d + '/views') ? Number(fs.readFileSync(d + '/views', 'utf8')) : 0;
  fs.writeFileSync(d + '/views', String(n + 1));
  console.log(JSON.stringify(n >= 25 ? { state: 'MERGED' } : { state: 'OPEN', mergeable: 'MERGEABLE', isDraft: false, headRefOid: 'h1', baseRefName: 'main', statusCheckRollup: [{ name: 'check', status: 'COMPLETED', conclusion: 'SUCCESS' }] }));
}
`,
    'update.txt': 'refuse',
    log: '',
  });
  execFileSync('chmod', ['+x', join(dir, 'bin/gh')]);
  const env = { GH_REPO: 'octocat/hello-world', PATH: `${join(dir, 'bin')}:${process.env.PATH}` };
  const lines = () => readFileSync(join(dir, 'log'), 'utf8').trim().split('\n').filter(Boolean);
  let r = run(dir, 'merge-when-green.mjs', ['--one', '7', '--every', '0'], env);
  assert.equal(r.code, 5, r.out);
  assert.match(r.out, /#7: behind main and GitHub refused to update it: .*HTTP 422/);
  assert.deepEqual(lines(), ['update']);
  // accepted, but the head never moves: asked again after ten rounds, never merged (the PR closes in the fake)
  write(dir, { 'update.txt': 'ok', log: '', views: '0' });
  r = run(dir, 'merge-when-green.mjs', ['--one', '7', '--every', '0'], env);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#7: the head has not moved after the update; updating again/);
  assert.ok(lines().filter((l) => l === 'update').length >= 2, lines().join('\n'));
  assert.ok(!lines().includes('merge'), lines().join('\n'));
});

test('merge-when-green binds the merge to the inspected head commit', (t) => {
  const dir = tmp(t);
  copyLander(dir);
  write(dir, {
    'bin/gh': `#!/bin/sh
case "$2" in */contents/.harness.json*) echo "gh: Not Found (HTTP 404)" >&2; exit 1;; esac; if [ "$1" = api ] && [ "$2" != graphql ]; then echo '{"behind_by":0}'; exit 0; fi
if [ "$1" = api ]; then echo '{"data":{"repository":{"pullRequest":{"isMergeQueueEnabled":false,"isInMergeQueue":false}}}}'; exit 0; fi
if [ "$2" = merge ]; then printf '%s\\n' "$@" > "${join(dir, 'merge-args')}"; exit 0; fi
printf '%s' '{"state":"OPEN","mergeable":"MERGEABLE","isDraft":false,"headRefOid":"inspected-head","statusCheckRollup":[{"status":"COMPLETED","conclusion":"SUCCESS"}]}'
`,
  });
  execFileSync('chmod', ['+x', join(dir, 'bin/gh')]);
  const r = run(dir, 'merge-when-green.mjs', ['--one', '7'], { PATH: `${join(dir, 'bin')}:${process.env.PATH}` });
  assert.equal(r.code, 0, r.out);
  assert.match(readFileSync(join(dir, 'merge-args'), 'utf8'), /--match-head-commit\ninspected-head/);
});

test('Angular default checks follow the installed workspace version, not a cross-major range', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  // Isolate the text-rule boundary; a neutral TS stub exposes no AST nodes. This is not Angular compiler acceptance.
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    'src/app/sample.ts': 'const config = {standalone: true, changeDetection: ChangeDetectionStrategy.OnPush};',
  });
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /default checks skipped/);
  for (const major of [18, 20, 21, 22]) {
    write(dir, { 'node_modules/@angular/core/package.json': { version: `${major}.0.0` } });
    r = run(dir, 'check-conventions.mjs');
    assert.equal(r.code, major >= 20 ? 1 : 0, r.out);
    assert.equal(/standalone: true is the default/.test(r.out), major >= 20, r.out);
    assert.equal(/OnPush is the default/.test(r.out), major >= 22, r.out);
  }
});

// B-176: a local build writes git-ignored output under a source folder (FPVBuddy's core:build); that output is not the
// project's code, so check-conventions skips what git ignores and still checks the tracked files beside it.
test('B-176: check-conventions skips files git ignores under a source folder', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  write(dir, {
    '.gitignore': 'node_modules/\nsrc/core/dist/\n',
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': REAL_TYPESCRIPT,
    'src/app/sample.ts': 'const ok = 1;\n',
    'src/core/dist/built.mjs': 'export const value = input as any;\n',
  });
  git(dir, 'init', '-q');
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /built\.mjs/);
  write(dir, { 'src/app/sample.ts': 'export const bad = input as any;\n' });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /src\/app\/sample\.ts:1: avoid any/);
  assert.doesNotMatch(r.out, /built\.mjs/);
});

// B-182: a library's API, reached through export * (or a named re-export) from an entry package.json declares, is used
// outside the repository: not reported. A TypeScript stand-in
// gives each `export function` line as an exported declaration; the tool follows the re-exports itself.
test('B-182: check-conventions does not report exports a package entry point re-exports, and still reports unused ones', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  write(dir, {
    '.harness.json': { conventions: { sourceDirs: ['src'] } },
    'package.json': { type: 'module', exports: { '.': './src/index.ts', './extra': './src/extra/api.js' } },
    'node_modules/typescript/index.js': `const SyntaxKind={ExportKeyword:95};module.exports={ScriptTarget:{Latest:99},SyntaxKind,createSourceFile:(f,text)=>({statements:[...text.matchAll(/^export function (\\w+)/gm)].map((m)=>({name:{text:m[1],getStart:()=>m.index+16}}))}),getModifiers:()=>[{kind:95}],isVariableStatement:()=>false,isIdentifier:()=>true,isInterfaceDeclaration:()=>false,isTypeAliasDeclaration:()=>false};`,
    'src/index.ts':
      "export * from './files.ts';\nexport { sizeOf } from './lib.ts';\nexport function revisionOf() {}\n",
    'src/files.ts': 'export function readPart() {}\nexport function writePart() {}\n',
    'src/lib.ts': "export * from './sizes.ts';\n",
    'src/sizes.ts': 'export function sizeOf() {}\nexport function unusedSize() {}\n',
    'src/extra/api.ts': "export * from './extra.ts';\n",
    'src/extra/extra.ts': 'export function extraPart() {}\n',
    'src/app/unused.ts': 'export function reallyUnused() {}\n',
  });
  const r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  for (const name of ['readPart', 'writePart', 'sizeOf', 'revisionOf', 'extraPart'])
    assert.doesNotMatch(r.out, new RegExp(`\\b${name} is exported but never used`), r.out);
  assert.match(r.out, /src\/app\/unused\.ts:1: reallyUnused is exported but never used/);
  assert.match(r.out, /src\/sizes\.ts:2: unusedSize is exported but never used/);
});

// Review of #550: only a declared public entry is API: package.json's exports and types in a package that is not
// private, and conventions.publicEntries. A source folder's index.ts and a private app's entries are checked as before.
test('B-182: check-conventions still reports unused exports of a private app and of an undeclared index.ts', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  write(dir, {
    '.harness.json': { conventions: { sourceDirs: ['src'] } },
    'package.json': { private: true, type: 'module', main: './src/index.ts', exports: { '.': './src/index.ts' } },
    'node_modules/typescript/index.js': `const SyntaxKind={ExportKeyword:95};module.exports={ScriptTarget:{Latest:99},SyntaxKind,createSourceFile:(f,text)=>({statements:[...text.matchAll(/^export function (\\w+)/gm)].map((m)=>({name:{text:m[1],getStart:()=>m.index+16}}))}),getModifiers:()=>[{kind:95}],isVariableStatement:()=>false,isIdentifier:()=>true,isInterfaceDeclaration:()=>false,isTypeAliasDeclaration:()=>false};`,
    'src/index.ts': "export * from './files.ts';\nexport function unusedApi() {}\n",
    'src/files.ts': 'export function readPart() {}\n',
  });
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /src\/index\.ts:2: unusedApi is exported but never used/);
  assert.match(r.out, /src\/files\.ts:1: readPart is exported but never used/);
  // not private, but nothing declared: a source folder's index.ts is not public by itself
  write(dir, { 'package.json': { type: 'module' } });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /unusedApi is exported but never used/);
  assert.match(r.out, /readPart is exported but never used/);
  // conventions.publicEntries declares it, in a private package too
  write(dir, {
    'package.json': { private: true, type: 'module' },
    '.harness.json': { conventions: { sourceDirs: ['src'], publicEntries: ['src/index.ts'] } },
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  for (const bad of ['src/index.ts', [3], ['../outside.ts']]) {
    write(dir, { '.harness.json': { conventions: { sourceDirs: ['src'], publicEntries: bad } } });
    r = run(dir, 'check-conventions.mjs');
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /conventions\.publicEntries in \.harness\.json must list files inside the repository/);
  }
});

// F-139-T02: the shared UI library ships its role map (owner 2026-12-14: "Bricks itself"); conventions.uiRoles names it
// (in a consumer, under node_modules), and a component that hand-builds a role the library provides is reported, unless
// it is the library's own part for that role or conventions.uiExceptions lists the file and role with a reason.
test('F-139-T02: check-conventions reports a hand-built role the shared UI library provides', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  const roles = {
    version: 1,
    roles: [
      { role: 'tablist', part: 'bx-tabs', match: ['[role=tablist]'] },
      { role: 'dialog', part: 'bx-dialog', match: ['dialog', '[role=dialog]'] },
    ],
  };
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': REAL_TYPESCRIPT,
    'node_modules/@lib/ui/ui-roles.json': roles,
    'src/app/plan.html': '<div class="tabs" role="tablist">\n  <a href="/one">One</a>\n</div>\n',
    'src/app/plan.ts': "@Component({ selector: 'app-plan', templateUrl: './plan.html' })\nclass Plan {}\n",
    'src/app/ask.ts': "@Component({ selector: 'app-ask', template: `<dialog open>Sure?</dialog>` })\nclass Ask {}\n",
    'src/app/uses.html': '<bx-tabs [tabs]="tabs" />\n<bx-dialog />\n',
    // the library's own part may build its role
    'src/lib/tabs.ts': "@Component({ selector: 'bx-tabs', template: `<div role='tablist'></div>` })\nclass Tabs {}\n",
  });
  // F-173-T01 (deliberate, owner 2026-12-29): without the setting and without a library that is a dependency it fails.
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /no shared UI library/);
  write(dir, { '.harness.json': { conventions: { uiRoles: 'node_modules/@lib/ui/ui-roles.json' } } });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /src\/app\/plan\.html:1: hand-built tablist: use bx-tabs \(conventions\.uiRoles\)/);
  assert.match(r.out, /src\/app\/ask\.ts:1: hand-built dialog: use bx-dialog/);
  assert.doesNotMatch(r.out, /uses\.html|lib\/tabs\.ts/);
  // A listed exception with a reason passes; one without a reason is refused.
  const exception = { file: 'src/app/ask.ts', role: 'dialog', reason: 'a native confirm the library has no part for' };
  write(dir, {
    '.harness.json': {
      conventions: {
        uiRoles: 'node_modules/@lib/ui/ui-roles.json',
        uiExceptions: [
          exception,
          { file: 'src/app/plan.html', role: 'tablist', reason: 'kept until the river view moves' },
        ],
      },
    },
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  write(dir, {
    '.harness.json': {
      conventions: { uiRoles: 'node_modules/@lib/ui/ui-roles.json', uiExceptions: [{ ...exception, reason: ' ' }] },
    },
  });
  assert.match(run(dir, 'check-conventions.mjs').out, /uiExceptions: each entry needs file, role and a reason/);
  // A named map that is missing or malformed is a failure, never a silent pass.
  write(dir, { '.harness.json': { conventions: { uiRoles: 'node_modules/@lib/ui/missing.json' } } });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /conventions\.uiRoles: node_modules\/@lib\/ui\/missing\.json is missing/);
  write(dir, {
    '.harness.json': { conventions: { uiRoles: 'node_modules/@lib/ui/ui-roles.json' } },
    'node_modules/@lib/ui/ui-roles.json': {
      version: 1,
      roles: [{ role: 'tablist', part: 'bx-tabs', match: ['div.tabs'] }],
    },
  });
  assert.match(run(dir, 'check-conventions.mjs').out, /ui-roles\.json: each role needs role, part and match/);
  // Review of F-139-T02: a role set in a host object or bound with [attr.role] is hand-built too; data-role, an HTML
  // comment and a part that is not a tag are not; a path outside the repository, a stale exception and exceptions
  // without a map are refused.
  write(dir, {
    'node_modules/@lib/ui/ui-roles.json': roles,
    'src/app/host.ts': "@Component({ selector: 'app-host', host: { role: 'tablist' }, template: '' })\nclass Host {}\n",
    'src/app/bound.html': '<div [attr.role]="\'tablist\'"></div>\n',
    'src/app/plan.html': '<div data-role="tablist"></div>\n<!-- <dialog open></dialog> -->\n',
    'src/app/ask.ts': "@Component({ selector: 'app-ask', template: '' })\nclass Ask {}\n",
  });
  r = run(dir, 'check-conventions.mjs');
  assert.match(r.out, /src\/app\/host\.ts:1: hand-built tablist/);
  assert.match(r.out, /src\/app\/bound\.html:1: hand-built tablist/);
  assert.doesNotMatch(r.out, /plan\.html|ask\.ts/);
  write(dir, {
    '.harness.json': {
      conventions: { uiRoles: 'node_modules/@lib/ui/ui-roles.json', uiExceptions: [exception] },
    },
    'src/app/host.ts': "@Component({ selector: 'app-host', template: '' })\nclass Host {}\n",
    'src/app/bound.html': '<bx-tabs />\n',
  });
  assert.match(
    run(dir, 'check-conventions.mjs').out,
    /uiExceptions: src\/app\/ask\.ts builds no dialog the role map lists: remove the exception/,
  );
  for (const uiRoles of ['../ui-roles.json', 3]) {
    write(dir, { '.harness.json': { conventions: { uiRoles } } });
    assert.match(
      run(dir, 'check-conventions.mjs').out,
      /conventions\.uiRoles: .* is missing or not a path inside the repository/,
    );
  }
  write(dir, { '.harness.json': { conventions: { uiExceptions: [exception] } } });
  assert.match(run(dir, 'check-conventions.mjs').out, /uiExceptions needs conventions\.uiRoles/);
  write(dir, {
    '.harness.json': { conventions: { uiRoles: 'node_modules/@lib/ui/ui-roles.json' } },
    'node_modules/@lib/ui/ui-roles.json': {
      version: 1,
      roles: [{ role: 'tablist', part: 'bx-(tabs', match: ['[role=tablist]'] }],
    },
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /each role needs role, part and match/);
});

// F-173-T01 (owner 2026-12-29: "nothing enforced", "so you will fail on footer, or another panel! NO!"): the check knew
// eight roles, and only in a project that had set conventions.uiRoles. Now every hand-built part, look and copy counts,
// in every project that uses a shared UI library, without a setting.
const uiProject = (dir, files = {}) => {
  conventionsTool(dir);
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18', '@lib/ui': '1.0.0' } },
    'node_modules/typescript/index.js': REAL_TYPESCRIPT,
    'node_modules/@lib/ui/ui-roles.json': {
      version: 1,
      roles: [{ role: 'dialog', part: 'bx-dialog', match: ['dialog', '[role=dialog]'] }],
    },
    'src/app/home.ts': "@Component({ selector: 'app-home', template: `<bx-header /><p>Hello</p>` })\nclass Home {}\n",
    ...files,
  });
};
const uiPage = (name, template, styles = '') =>
  `@Component({ selector: 'app-${name}', template: \`${template}\`, styles: \`${styles}\` })\nclass C {}\n`;

test('F-173-T01: without any setting, the first hand-built part, look, global rule or role is refused', (t) => {
  const dir = tmp(t);
  uiProject(dir);
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  for (const [what, files, expected] of [
    [
      'a footer',
      { 'src/app/foot.ts': uiPage('foot', '<footer>v1</footer>') },
      /src\/app\/foot\.ts: 1 hand-built footer/,
    ],
    ['a button', { 'src/app/foot.ts': uiPage('foot', '<button>Go</button>') }, /1 hand-built button/],
    ['a role', { 'src/app/foot.ts': uiPage('foot', '<div role="tablist"></div>') }, /1 hand-built \[role=tablist\]/],
    [
      'a role of the map',
      { 'src/app/foot.ts': uiPage('foot', '<dialog></dialog>') },
      /hand-built dialog: use bx-dialog/,
    ],
    [
      'a look',
      { 'src/app/foot.ts': uiPage('foot', '<p></p>', 'p { border: 1px solid red; margin: 0 }') },
      /1 hand-built look/,
    ],
    [
      'a template and a style file of its own',
      {
        'src/app/foot.ts': '',
        'src/app/foot.html': '<section><table></table></section>',
        'src/app/foot.scss': '.a { box-shadow: 0 0 1px red }',
      },
      /foot\.html: 1 hand-built table[\s\S]*foot\.scss: 1 hand-built look/,
    ],
    [
      'a rule for every nav',
      { 'src/app/foot.ts': '', 'src/styles.css': 'nav { margin-top: 65px }' },
      /styles\.css: 1 hand-built rule for a plain element/,
    ],
  ]) {
    write(dir, files);
    r = run(dir, 'check-conventions.mjs');
    assert.equal(r.code, 1, `${what}: ${r.out}`);
    assert.match(r.out, expected, what);
    for (const f of Object.keys(files)) rmSync(join(dir, f));
  }
  // Text, arrangement, the library's parts, comments and code that is no template are no parts.
  write(dir, {
    'src/app/foot.ts':
      uiPage(
        'foot',
        '<!-- <button> --><ul><li><a href="/">x</a></li></ul><bx-button />',
        'a { color: inherit; background: none }',
      ) + "const s = '<button>';\n",
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
});

test('F-173-T01: a piece that stands in two components counts in both', (t) => {
  const dir = tmp(t);
  const css = '.x { display: flex; gap: 8px; align-items: center }';
  uiProject(dir, { 'src/app/a.ts': uiPage('a', '<p></p>', css) });
  assert.equal(run(dir, 'check-conventions.mjs').code, 0);
  write(dir, { 'src/app/b.ts': uiPage('b', '<p></p>', '.y { gap: 8px; display: flex; align-items: center }') });
  const r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /src\/app\/b\.ts: 1 hand-built copy/);
});

test('F-173-T01: the first --baseline takes what is there, and from then it only goes down', (t) => {
  const dir = tmp(t);
  uiProject(dir, { 'src/app/a.ts': uiPage('a', '<button></button><button></button>') });
  assert.equal(run(dir, 'check-conventions.mjs').code, 1);
  let r = run(dir, 'check-conventions.mjs', ['--baseline']);
  assert.equal(r.code, 0, r.out);
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  write(dir, { 'src/app/a.ts': uiPage('a', '<button></button><button></button><button></button>') });
  assert.match(run(dir, 'check-conventions.mjs').out, /3 hand-built button, baseline 2/);
  assert.equal(run(dir, 'check-conventions.mjs', ['--baseline']).code, 1);
  write(dir, { 'src/app/a.ts': uiPage('a', '<button></button>') });
  assert.match(run(dir, 'check-conventions.mjs').out, /went down to 1 \(baseline 2\)/);
});

test('F-173 review: a list emptied in a change does not take new parts in: main has its own', (t) => {
  const dir = tmp(t);
  uiProject(dir, { 'src/app/a.ts': uiPage('a', '<button></button>') });
  assert.equal(run(dir, 'check-conventions.mjs', ['--baseline']).code, 0);
  const git = (...a) =>
    execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...a], {
      stdio: 'ignore',
    });
  git('init', '-q', '-b', 'main');
  git('add', 'docs', 'src');
  git('commit', '-qm', 'before');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  assert.equal(run(dir, 'check-conventions.mjs').code, 0);
  write(dir, {
    'src/app/a.ts': uiPage('a', '<button></button><button></button>'),
    'docs/ui-baseline.json': { version: 1, total: 0, files: {} },
  });
  run(dir, 'check-conventions.mjs', ['--baseline']);
  assert.match(run(dir, 'check-conventions.mjs').out, /hand-built button: 2, and main has 1/);
});

test('F-173-T01: a list from before counts the new kinds once, and the old ones still only go down', (t) => {
  const dir = tmp(t);
  uiProject(dir, { 'src/app/a.ts': uiPage('a', '<button></button><button></button>') });
  write(dir, { 'docs/ui-baseline.json': { version: 1, total: 0, files: {} } });
  assert.equal(run(dir, 'check-conventions.mjs').code, 1);
  assert.equal(run(dir, 'check-conventions.mjs', ['--baseline']).code, 0);
  assert.equal(run(dir, 'check-conventions.mjs').code, 0);
  write(dir, { 'src/app/a.ts': uiPage('a', '<button></button><button></button><button></button>') });
  assert.match(run(dir, 'check-conventions.mjs', ['--baseline']).out, /button rose from 2 to 3/);
});

test('F-173-T01: a project with components and no shared UI library says so with a reason, never silently', (t) => {
  const dir = tmp(t);
  uiProject(dir, { 'package.json': { dependencies: { '@angular/core': '>=18' } } });
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /no shared UI library/);
  write(dir, { '.harness.json': { conventions: { noUiLibrary: 'a teaching sample without a design' } } });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  // The library itself builds its parts: its role map is a file of its own.
  write(dir, {
    '.harness.json': { conventions: { uiRoles: 'src/ui-roles.json' } },
    'src/ui-roles.json': { version: 1, roles: [{ role: 'dialog', part: 'bx-dialog', match: ['dialog'] }] },
    'src/app/button.ts': uiPage('button', '<button></button>', 'button { border: 1px solid red }'),
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
});

// F-139-T04: with docs/ui-baseline.json, hand-built roles are counted per file and role (plus --bx- token assignments
// outside conventions.uiTokenMap) and held to the baseline: a count above it fails, one below it fails until
// --baseline lowers the file in the same PR, and --baseline refuses to raise a count.
test('F-139-T04: check-conventions holds hand-built UI to docs/ui-baseline.json, which only goes down', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  const baseline = (files, total) => ({ version: 2, kinds: ['button', 'tablist'], total, files });
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': REAL_TYPESCRIPT,
    'node_modules/@lib/ui/ui-roles.json': {
      version: 1,
      roles: [
        { role: 'tablist', part: 'bx-tabs', match: ['[role=tablist]'] },
        { role: 'button', part: 'bx-button', match: ['button'] },
      ],
    },
    '.harness.json': {
      conventions: { uiRoles: 'node_modules/@lib/ui/ui-roles.json', uiTokenMap: 'src/styles/tokens.css' },
    },
    'src/app/plan.html': '<div role="tablist">\n  <button>One</button>\n  <button>Two</button>\n</div>\n',
    'src/app/plan.ts': "@Component({ selector: 'app-plan', templateUrl: './plan.html' })\nclass Plan {}\n",
    'src/app/plan.css': ':host {\n  --bx-accent: red;\n}\n',
    'src/styles/tokens.css': ':root {\n  --bx-accent: orange;\n}\n',
    'docs/ui-baseline.json': baseline(
      { 'src/app/plan.css': { tokens: 1 }, 'src/app/plan.html': { button: 2, tablist: 1 } },
      4,
    ),
  });
  // At the baseline: passes, and the hand-built roles are counted, not reported one by one.
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  // One more: fails, naming the file, the role, both counts and the part.
  write(dir, {
    'src/app/plan.html':
      '<div role="tablist">\n  <button>One</button>\n  <button>Two</button>\n  <button>3</button>\n</div>\n',
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(
    r.out,
    /src\/app\/plan\.html: 3 hand-built button, baseline 2: use bx-button \(docs\/ui-baseline\.json\)/,
  );
  // --baseline never raises a count.
  r = run(dir, 'check-conventions.mjs', ['--baseline']);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /--baseline only lowers: hand-built button rose from 2 to 3/);
  // Fewer: fails until the baseline is lowered in the same PR, then passes.
  write(dir, {
    'src/app/plan.html': '<bx-tabs>\n  <button>One</button>\n</bx-tabs>\n',
    'src/app/plan.css': ':host {}\n',
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /hand-built UI went down to 1 \(baseline 4\): run node tools\/check-conventions\.mjs --baseline/);
  r = run(dir, 'check-conventions.mjs', ['--baseline']);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(
    JSON.parse(readFileSync(join(dir, 'docs/ui-baseline.json'), 'utf8')),
    baseline({ 'src/app/plan.html': { button: 1 } }, 1),
  );
  assert.equal(run(dir, 'check-conventions.mjs').code, 0);
  // Review of F-139-T04: code moved to another file passes once --baseline records the move (the role's total did not
  // rise); the first --baseline writes the file; a hand-edited total that is not the sum is refused.
  write(dir, {
    'src/app/plan.html': '<bx-tabs />\n',
    'src/app/ask.html': '<button>One</button>\n',
    'src/app/ask.ts': "@Component({ selector: 'app-ask', templateUrl: './ask.html' })\nclass Ask {}\n",
  });
  assert.match(run(dir, 'check-conventions.mjs').out, /src\/app\/ask\.html: 1 hand-built button, baseline 0/);
  assert.equal(run(dir, 'check-conventions.mjs', ['--baseline']).code, 0);
  assert.equal(run(dir, 'check-conventions.mjs').code, 0);
  rmSync(join(dir, 'docs/ui-baseline.json'));
  assert.equal(run(dir, 'check-conventions.mjs', ['--baseline']).code, 0);
  assert.deepEqual(
    JSON.parse(readFileSync(join(dir, 'docs/ui-baseline.json'), 'utf8')),
    baseline({ 'src/app/ask.html': { button: 1 } }, 1),
  );
  write(dir, { 'docs/ui-baseline.json': baseline({ 'src/app/ask.html': { button: 1 } }, 0) });
  assert.match(run(dir, 'check-conventions.mjs').out, /total the sum of the counts/);
});

// B-198-T01: conventions.uiTokenMap takes a string or a list; an entry ending in / covers every file under that folder,
// so a library that is the token source (Bricks: styles/) counts no token it defines; each entry must be inside the
// repository, and a string keeps the single-file behaviour.
test('B-198-T01: check-conventions takes a list of token sources, folders included', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  const conventions = (uiTokenMap) => ({
    conventions: { uiRoles: 'node_modules/@lib/ui/ui-roles.json', uiTokenMap },
  });
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': REAL_TYPESCRIPT,
    'node_modules/@lib/ui/ui-roles.json': {
      version: 1,
      roles: [{ role: 'button', part: 'bx-button', match: ['button'] }],
    },
    '.harness.json': conventions('src/styles/tokens.css'),
    'src/styles/tokens.css': ':root {\n  --bx-accent: orange;\n}\n',
    'src/styles/themes/base.css': ':root {\n  --bx-x: 1px;\n}\n',
    'src/app/plan.css': ':host {\n  --bx-accent: red;\n}\n',
    'docs/ui-baseline.json': { version: 1, total: 1, files: { 'src/app/plan.css': { tokens: 1 } } },
  });
  // A string names one file: a token in another file under styles/ is hand-built.
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /src\/styles\/themes\/base\.css: 1 hand-built tokens, baseline 0/);
  // A folder entry covers every file under it; plan.css is still counted.
  write(dir, { '.harness.json': conventions(['src/styles/']) });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  // A list of files works too.
  write(dir, { '.harness.json': conventions(['src/styles/tokens.css', 'src/styles/themes/base.css']) });
  assert.equal(run(dir, 'check-conventions.mjs').code, 0);
  // A folder entry does not cover a sibling whose name only starts the same.
  write(dir, {
    '.harness.json': conventions(['src/styles/themes/']),
    'src/styles/themes-old.css': ':root {\n  --bx-y: 1px;\n}\n',
  });
  r = run(dir, 'check-conventions.mjs');
  assert.match(r.out, /src\/styles\/themes-old\.css: 1 hand-built tokens/);
  // Each entry must name a file or folder inside the repository.
  for (const bad of [['src/styles/', 'src/missing.css'], ['../outside/'], [], [7], ['src/styles/tokens.css/']]) {
    write(dir, { '.harness.json': conventions(bad) });
    r = run(dir, 'check-conventions.mjs');
    assert.equal(r.code, 1, `${JSON.stringify(bad)}: ${r.out}`);
    assert.match(r.out, /conventions\.uiTokenMap must name a file or folder inside the repository/);
  }
});

// Review of B-198-T01: a string that names a folder covered nothing before and is now refused (a folder entry ends in
// /); a bad string, an absolute path, a backslash or a nested list are refused too.
test('B-198-T01: check-conventions refuses a uiTokenMap folder without / and other bad entries', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': REAL_TYPESCRIPT,
    'node_modules/@lib/ui/ui-roles.json': {
      version: 1,
      roles: [{ role: 'button', part: 'bx-button', match: ['button'] }],
    },
    'src/styles/tokens.css': ':root {\n  --bx-accent: orange;\n}\n',
    'docs/ui-baseline.json': { version: 1, total: 0, files: {} },
  });
  for (const bad of ['src/styles', join(dir, 'src/styles/tokens.css'), 'src\\styles\\tokens.css', [['src/styles/']]]) {
    write(dir, {
      '.harness.json': { conventions: { uiRoles: 'node_modules/@lib/ui/ui-roles.json', uiTokenMap: bad } },
    });
    const r = run(dir, 'check-conventions.mjs');
    assert.equal(r.code, 1, `${JSON.stringify(bad)}: ${r.out}`);
    assert.match(r.out, /conventions\.uiTokenMap must name a file or folder inside the repository/);
  }
});

// F-130-T02: with a concept registry (docs/entities.json: each entity's `file` and the `names` that define it), a listed
// name defined in any other source file is reported; an entity without them, or no registry, checks nothing new.
test('F-130-T02: check-conventions reports a registered name defined outside its module', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    'src/core/steps.ts':
      'export function isOwnersStep(s) { return s.lane === "owner"; }\nexport interface Step { id: string }\n',
    'src/app/plan.ts': 'import { isOwnersStep } from "../core/steps";\nconst mine = isOwnersStep;\n',
    // B-143: a type-only import or re-export names the type; it does not define it again.
    'src/app/types.ts':
      'import { type Step, isOwnersStep } from "../core/steps";\nimport {\n  type Step as Card,\n} from "../core/steps";\nexport { type Step } from "../core/steps";\nexport type { Step as Row } from "../core/steps";\nimport Steps, { type Step as Item } from "../core/steps";\nconst one: Step | Card = { id: "a" };\n',
  });
  // No registry: nothing new is checked.
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  write(dir, {
    'docs/entities.json': {
      version: 1,
      entities: [
        { id: 'owner-step', module: 'prose', file: 'src/core/steps.ts', names: ['isOwnersStep', 'isOwner', 'Step'] },
        { id: 'draft', module: 'none yet' },
      ],
    },
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  // A second definition elsewhere, under the listed name or a listed alias, is reported with the module to import.
  write(dir, {
    'src/app/forecast.ts':
      'const isOwner = (s) => s.owner;\nexport type Step = { id: string };\n// function isOwnersStep in a comment\n',
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(
    r.out,
    /src\/app\/forecast\.ts:1: isOwner defines owner-step again: import it from src\/core\/steps\.ts \(docs\/entities\.json\)/,
  );
  assert.match(r.out, /src\/app\/forecast\.ts:2: Step defines owner-step again/);
  assert.doesNotMatch(r.out, /forecast\.ts:3/);
  assert.doesNotMatch(r.out, /src\/core\/steps\.ts:\d/, 'the owning file may define them');
  // A malformed registry entry is named, not ignored.
  write(dir, {
    'docs/entities.json': { version: 1, entities: [{ id: 'x', file: 'src/core/steps.ts', names: 'isOwner' }] },
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(
    r.out,
    /docs\/entities\.json: entity x needs file \(a source file\) and names \(a list of identifiers\)/,
  ); // Review: a folder or a file outside the source folders is not a module.
  write(dir, { 'docs/entities.json': { version: 1, entities: [{ id: 'y', file: 'src', names: ['isOwner'] }] } });
  assert.match(run(dir, 'check-conventions.mjs').out, /entity y needs file \(a source file\)/);
  // Review: a malformed registry is named, never a crash or a silent pass.
  for (const bad of ['{bad', '{"entities":{"a":1}}', '{"entities":[null]}', '{"entities":"xy"}']) {
    writeFileSync(join(dir, 'docs/entities.json'), bad);
    r = run(dir, 'check-conventions.mjs');
    assert.equal(r.code, 1, bad);
    assert.match(r.out, /docs\/entities\.json must hold an entities list of objects/, bad);
  }
  // Review: a name is bounded on both sides, $ included.
  write(dir, {
    'docs/entities.json': {
      version: 1,
      entities: [{ id: 's', file: 'src/core/steps.ts', names: ['isOwner', 'state$'] }],
    },
    // B-161 (deliberate change): only a function value defines a helper again, so both hold functions here.
    'src/app/forecast.ts': 'const isOwner$ = () => 1;\nconst state$ = () => 2;\n',
  });
  r = run(dir, 'check-conventions.mjs');
  assert.doesNotMatch(r.out, /forecast\.ts:1/);
  assert.match(r.out, /forecast\.ts:2: state\$ defines s again/);
});

// B-161: a local value named like an entity helper (an array, a number, a call result) is no second definition; a
// function, arrow function or function-typed const with that name still is.
test('B-161: check-conventions reports a helper defined again, not a local value with its name', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    'src/core/steps.ts': 'export function toVerify(s) { return s; }\n',
    'docs/entities.json': {
      version: 1,
      entities: [{ id: 'step-state', file: 'src/core/steps.ts', names: ['toVerify'] }],
    },
    'src/app/a.ts': 'const toVerify = nodes.filter((n) => n.open).map((n) => n.id);\n',
    'src/app/b.ts': 'let toVerify = [];\nconst x = 1;\n',
    'src/app/c.ts': 'const toVerify: string[] = [];\n',
    // review: a value in brackets and a type that holds an arrow are values too
    'src/app/c2.ts': 'const toVerify = (a ?? b).map((x) => x);\n',
    'src/app/c3.ts': 'const toVerify: Map<string, () => void> = new Map();\n',
  });
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  write(dir, {
    'src/app/d.ts': 'const toVerify = (s) => s;\n',
    'src/app/e.ts': 'const toVerify = async function (s) { return s; };\n',
    'src/app/f.ts': 'function toVerify(s) { return s; }\n',
    'src/app/g.ts': 'const toVerify = s => s;\n',
    'src/app/h.ts': 'const toVerify: (s: string) => string = id;\n',
    'src/app/i.ts': 'const toVerify = <T,>(s: T): T => s;\n',
    'src/app/j.ts': 'const toVerify: (\n  s: string,\n) => string = id;\n',
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  for (const f of 'defghij')
    assert.match(r.out, new RegExp(`src/app/${f}\\.ts:1: toVerify defines step-state again`), f);
  for (const f of ['a', 'b', 'c', 'c2', 'c3']) assert.doesNotMatch(r.out, new RegExp(`src/app/${f}\\.ts`), f);
});

// F-157-T01: a registry cannot silently miss a shared thing. A type, interface or class (or a module) that two
// or more pages import is listed in docs/entities.json (names, or its file) or allow-listed there with a reason.
test('F-157-T01: check-conventions names a shared import the registry neither lists nor allow-lists', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    'src/core/steps.ts': 'export interface Step { id: string }\nexport function once() { return 1; }\n',
    'src/app/a.ts':
      'import type { Step } from "../core/steps";\nimport { once } from "../core/steps";\nconst a: Step = { id: String(once()) };\n',
    'src/app/b.ts': 'import {\n  type Step as Row,\n} from "../core/steps";\nconst b: Row = { id: "b" };\n',
  });
  // No registry: nothing is checked.
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  // A registry that lists neither the type nor its module: Step (two pages) is named, once (one page) is not.
  write(dir, { 'docs/entities.json': { version: 1, entities: [{ id: 'draft', module: 'none yet' }] } });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /src\/core\/steps\.ts:1: Step is imported by 2 pages \(src\/app\/a\.ts, src\/app\/b\.ts\)/);
  assert.doesNotMatch(r.out, /once/);
  // Listing it by name passes.
  write(dir, {
    'docs/entities.json': { version: 1, entities: [{ id: 's', file: 'src/core/steps.ts', names: ['Step'] }] },
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  // Listing its module (the entity's file) passes, whatever names the entity lists.
  write(dir, {
    'docs/entities.json': { version: 1, entities: [{ id: 's', file: 'src/core/steps.ts', names: ['once'] }] },
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  // Allow-listing it with a reason passes; the module form covers every name of the file.
  for (const entry of [
    { name: 'Step', file: 'src/core/steps.ts', reason: 'a plain data shape, no rule to keep in one place' },
    { module: 'steps', file: 'src/core/steps.ts', reason: 'a plain data shape, no rule to keep in one place' },
  ]) {
    write(dir, { 'docs/entities.json': { version: 1, entities: [{ id: 'draft' }], allow: [entry] } });
    r = run(dir, 'check-conventions.mjs');
    assert.equal(r.code, 0, r.out);
  }
  // An allow-list entry without a reason (or name/module, or a source file) fails.
  for (const entry of [
    { name: 'Step', file: 'src/core/steps.ts' },
    { name: 'Step', file: 'src/core/steps.ts', reason: '  ' },
    { file: 'src/core/steps.ts', reason: 'why' },
    { name: 'Step', file: 'src/core/missing.ts', reason: 'why' },
  ]) {
    write(dir, { 'docs/entities.json': { version: 1, entities: [{ id: 'draft' }], allow: [entry] } });
    r = run(dir, 'check-conventions.mjs');
    assert.equal(r.code, 1, JSON.stringify(entry));
    assert.match(
      r.out,
      /docs\/entities\.json allow: each entry needs a name or module, a file \(a source file\) and a reason/,
    );
  }
});

// F-157-T01 review: an import written with its .ts extension (Node native TypeScript) is resolved as written, and text
// in the braces that is not a name (a comment) is skipped, never put into a regular expression.
test('F-157-T01: check-conventions resolves .ts import specifiers and skips non-names in the braces', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    'src/core/steps.ts': 'export interface Step { id: string }\n',
    'src/app/a.ts': 'import type { Step } from "../core/steps.ts";\nconst a: Step = { id: "a" };\n',
    'src/app/b.ts': 'import { Step } from "../core/steps.ts";\nconst b: Step = { id: "b" };\n',
    'src/core/rows.ts': 'export interface Row { id: string }\n',
    'src/app/c.ts': 'import {\n  Row, // the row (see a.ts\n} from "../core/rows";\nconst c: Row = { id: "c" };\n',
    'src/app/d.ts': 'import {\n  Row, // the row (see a.ts\n} from "../core/rows";\nconst d: Row = { id: "d" };\n',
    'docs/entities.json': { version: 1, entities: [{ id: 'draft' }] },
  });
  const r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /src\/core\/steps\.ts:1: Step is imported by 2 pages \(src\/app\/a\.ts, src\/app\/b\.ts\)/);
  assert.match(r.out, /src\/core\/rows\.ts:1: Row is imported by 2 pages \(src\/app\/c\.ts, src\/app\/d\.ts\)/);
  assert.doesNotMatch(r.out, /SyntaxError|Invalid regular expression/);
});

// F-157-T01, owner 2026-12-19 ("types, interfaces and classes ok"): only exported types, interfaces and classes count as
// shared things; an exported function or constant that two pages import is never named.
test('F-157-T01: check-conventions counts shared types, interfaces and classes, never functions', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    'src/core/steps.ts':
      'export interface Step { id: string }\nexport type Id = string;\nexport abstract class Store {}\nexport async function load() { return 1; }\nexport function* walk() {}\nexport const LIMIT = 3;\n',
    'src/app/a.ts': 'import { Step, Id, Store, load, walk, LIMIT } from "../core/steps";\n',
    'src/app/b.ts': 'import { Step, Id, Store, load, walk, LIMIT } from "../core/steps";\n',
    'docs/entities.json': { version: 1, entities: [{ id: 'draft' }] },
  });
  const r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  for (const name of ['Step', 'Id', 'Store']) assert.match(r.out, new RegExp(`: ${name} is imported by 2 pages`), name);
  for (const name of ['load', 'walk', 'LIMIT']) assert.doesNotMatch(r.out, new RegExp(`: ${name} is imported`), name);
});

// F-157-T02 (review of #617, owner 2026-12-19: never a function): a module that exports only functions or constants is not
// a shared thing for a default or namespace import; a type re-exported through a barrel is followed to its declaration;
// an apostrophe in a comment inside the import braces does not skip the import.
test('F-157-T02: check-conventions skips function-only modules, follows barrels, reads imports past an apostrophe', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    'src/core/util.ts':
      'export function once() { return 1; }\nexport const LIMIT = 3;\nexport default function main() {}\n',
    'src/core/model.ts': 'export interface Step { id: string }\n',
    'src/core/index.ts': 'export type { Step } from "./model";\n',
    'src/core/rows.ts': 'export interface Row { id: string }\n',
    'src/app/a.ts':
      'import * as util from "../core/util";\nimport main from "../core/util";\nimport type { Step } from "../core/index";\nimport {\n  Row, // don\'t rename\n} from "../core/rows";\n',
    'src/app/b.ts':
      'import * as util from "../core/util";\nimport main from "../core/util";\nimport { Step } from "../core/index";\nimport {\n  Row, // don\'t rename\n} from "../core/rows";\n',
    'docs/entities.json': { version: 1, entities: [{ id: 'draft' }] },
  });
  const r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.doesNotMatch(r.out, /util\.ts/);
  assert.match(r.out, /src\/core\/model\.ts:1: Step is imported by 2 pages \(src\/app\/a\.ts, src\/app\/b\.ts\)/);
  assert.match(r.out, /src\/core\/rows\.ts:1: Row is imported by 2 pages \(src\/app\/a\.ts, src\/app\/b\.ts\)/);
});

// B-215-T02 (late review of #638): two things F-157-T02 stopped seeing: a type, interface or class that is a module's
// default export, and whatever follows a string that holds a comment opener.
test('B-215-T02: check-conventions names a shared default class or interface, and reads past a /* in a string', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  const page =
    'const files = "src/*";\nconst site = "https://example.com"; import Store from "../core/store";\n/* a comment */\nimport Shape from "../core/shape";\nimport Named from "../core/named";\nimport main from "../core/util";\nimport { Late } from "../core/late";\nimport { gone } from "../core/gone";\n';
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    'src/core/store.ts': 'export default class Store {}\n',
    'src/core/shape.ts': 'export default interface Shape { id: string }\n',
    'src/core/named.ts': 'abstract class Named {}\nexport default Named;\n',
    'src/core/util.ts': 'class Hidden {}\nfunction main() {}\nexport default main;\n',
    'src/core/late.ts': "const GLOB = 'src/*';\nexport interface Late { id: string }\n/** done */\n",
    'src/core/gone.ts': '/*\nexport interface gone { id: string }\n*/\n',
    'src/app/a.ts': page,
    'src/app/b.ts': page,
    'docs/entities.json': { version: 1, entities: [{ id: 'draft' }] },
  });
  const r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  for (const file of ['store', 'shape', 'named'])
    assert.match(r.out, new RegExp(`src/core/${file}\\.ts:1: this module is imported by 2 pages`));
  assert.match(r.out, /src\/core\/late\.ts:2: Late is imported by 2 pages/);
  assert.doesNotMatch(r.out, /util\.ts|gone\.ts/);
});

// B-220-T01: HTML built in a template literal binds a source with ${…}; only a source fixed in the code is static.
test('B-220-T01: check-conventions reports a fixed img src, not one a template literal fills in', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': REAL_TYPESCRIPT,
    'src/app/page.ts': [
      'const a = `<img src="/s/${token}/img/${encodeURIComponent(name)}" alt="">`;',
      'const b = `<img alt="${name}" src="/fixed.png">`;',
      'const c = \'<img src="/also-fixed.png">\';',
      '',
    ].join('\n'),
    'src/app/page.html': '<img src="/page.png" alt="">\n',
  });
  const r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  const at = [...r.out.matchAll(/(src\/app\/\S+?:\d+): static images/g)].map((m) => m[1]).sort();
  assert.deepEqual(at, ['src/app/page.html:1', 'src/app/page.ts:2', 'src/app/page.ts:3'], r.out);
});

// B-204-T01: the avoid-any rule reads code, not prose: the word in a string, a template literal's text or a comment is
// not a type; a real any (annotation, as any, <any>, inside a template literal's expression) is.
test('B-204-T01: check-conventions reports a real any type, not the word in a string, template text or comment', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': REAL_TYPESCRIPT,
    'src/app/prose.ts': [
      "const a = 'gone: any commits';",
      'const b = "it is a as any thing";',
      'const c = `gone: any commits ${1} are <any> lost`;',
      'const d = 1; /* x: any */ const e = 2;',
      'const f = 3; // y as any',
      "const g = 'it\\'s: any';",
      '',
    ].join('\n'),
  });
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /avoid any/);
  write(dir, {
    'src/app/real.ts': [
      'let a: any;',
      'const b = x as any;',
      'const c = <any>x;',
      'const d = `text: any ${(v as any).w} more`;',
      "const e = 'it\\'s' as any;",
      '',
    ].join('\n'),
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  for (const line of [1, 2, 3, 4, 5])
    assert.match(r.out, new RegExp(`src/app/real\\.ts:${line}: avoid any; use unknown`), r.out);
  assert.doesNotMatch(r.out, /prose\.ts/);
});

// Review of #685: a reader that finds strings and comments itself loses its place after an emoji (two string positions)
// or a regular expression that holds a quote; and any is a type wherever it stands, not only after a colon.
test('B-204-T01: an emoji, a regular expression or the place of the type does not mislead the avoid-any rule', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': REAL_TYPESCRIPT,
    'src/app/prose.ts': [
      `const a = '${'\u{1F600}'.repeat(6)}'; const b = "x: any";`,
      'const c = (s: string) => /[`"]/.test(s); const d = "x: any";',
      "function f(s: string) { return /'/.test(s) ? 'x: any' : 'y as any'; }",
      'const e = { any: 1 }; const g = e.any;',
      '',
    ].join('\n'),
    'src/app/prose.html': '<p>Pick one: any will do</p>\n',
  });
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  const real = [
    `/* ${'\u{1F600}'.repeat(12)} */ let a = 1;`,
    `const s = '${'\u{1F600}'.repeat(12)}'; let b: any;const c = "aaaaaaaaaaaaaaaaaaaaaaa";`,
    'const d = (s: string) => /`/.test(s); let e: any;',
    'function f(s: string) { return /[\'"]/.test(s) as any; }',
    "const glob = 'src/*'; let g: any; const h = '*/';",
    'type Row = Record<string, any>;',
    '',
  ];
  write(dir, { 'src/app/real.ts': real.join('\n') });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  const lines = [...r.out.matchAll(/^(\S+): avoid any; use unknown$/gm)].map((m) => m[1]);
  assert.deepEqual(
    lines,
    [2, 3, 4, 5, 6].map((n) => `src/app/real.ts:${n}`),
    r.out,
  );
});

// B-205-T01: the hand-built role rule reads markup: a role in a selector string passed to a query or in a comment is
// not hand-built UI; one in a template (also a string template), a host object or [attr.role] is.
test('B-205-T01: check-conventions counts a role in markup, not one in a query string or a comment', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': REAL_TYPESCRIPT,
    '.harness.json': { conventions: { uiRoles: 'ui-roles.json' } },
    'ui-roles.json': {
      roles: [
        { role: 'menu', part: 'bx-menu', match: ['[role=menu]'] },
        { role: 'switch', part: 'bx-switch', match: ['[role=switch]'] },
        { role: 'listbox', part: 'bx-listbox', match: ['[role=listbox]'] },
        { role: 'dialog', part: 'bx-dialog', match: ['dialog'] },
      ],
    },
    'src/app/prose.ts': [
      '// a menu: role="menu"',
      '/** a switch: role="switch" or <dialog> */',
      `const a = document.querySelector('[role="menu"]');`,
      `const b = el.closest('[role=dialog]');`,
      `const c = ['[role="listbox"]', 'li[role=switch]:not([role=menu])'];`,
      '',
    ].join('\n'),
  });
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  write(dir, {
    'src/app/real.ts': [
      "import { Component } from '@angular/core';",
      '@Component({',
      "  selector: 'app-x',",
      '  template: `<div role="menu"></div>`,',
      `  host: { role: 'switch', '[attr.role]': "'listbox'" },`,
      '})',
      'export class X {}',
      '',
    ].join('\n'),
    'src/app/real.html': `<div [attr.role]="'menu'"></div>\n`,
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.doesNotMatch(r.out, /prose\.ts/);
  assert.deepEqual(
    [...r.out.matchAll(/^(\S+): hand-built (\w+):/gm)].map((m) => `${m[1]} ${m[2]}`).sort(),
    ['src/app/real.html:1 menu', 'src/app/real.ts:4 menu', 'src/app/real.ts:5 listbox', 'src/app/real.ts:5 switch'],
    r.out,
  );
  // a baseline written for the old counts falls: the project is told to write it again
  write(dir, {
    'docs/ui-baseline.json': {
      version: 1,
      total: 5,
      files: {
        'src/app/prose.ts': { menu: 1 },
        'src/app/real.html': { menu: 1 },
        'src/app/real.ts': { listbox: 1, menu: 1, switch: 1 },
      },
    },
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /hand-built UI went down to 4 \(baseline 5\).*--baseline/);
});

// Review of #688: what hides a role is a comment, a regular expression or a selector's brackets, never the kind of string.
test('B-205-T01: a role in a comment after code or in a template is none; one in any other string or property is', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': REAL_TYPESCRIPT,
    '.harness.json': { conventions: { uiRoles: 'ui-roles.json' } },
    'ui-roles.json': {
      roles: [
        { role: 'menu', part: 'bx-menu', match: ['[role=menu]'] },
        { role: 'dialog', part: 'bx-dialog', match: ['dialog'] },
      ],
    },
    'src/app/prose.ts': [
      'const a = 1; // was role="menu"',
      'const b = [1, /* <dialog> */ 2]; /* role="menu" */',
      'const c = /role="menu"|<dialog>/;',
      '@Component({ selector: \'app-y\', template: `<p>hi</p><!-- <div role="menu"> -->` })',
      'class Y {}',
      'const d = `${a /* role="menu" */} text`;',
      '// the end: <dialog>',
    ].join('\n'),
  });
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  const real = [
    'const MARKUP = `<div role="menu"></div>`; // held in a constant',
    'const text = "<dialog open></dialog>";',
    "class Z { @HostBinding('attr.role') role = 'menu'; }",
    "el.role = 'menu';",
    `box.innerHTML = '<ul role="menu"></ul>';`,
    'const bound = `<div [attr.role]="\'menu\'"></div>`;',
    "const list = '[role=menu]'; el.innerHTML = '<ul role=menu></ul>';",
    '',
  ];
  write(dir, { 'src/app/real.ts': real.join('\n') });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.deepEqual(
    [...r.out.matchAll(/^(\S+): hand-built (\w+):/gm)].map((m) => `${m[1]} ${m[2]}`).sort(),
    ['1 menu', '2 dialog', '3 menu', '4 menu', '5 menu', '6 menu', '7 menu'].map((l) => `src/app/real.ts:${l}`),
    r.out,
  );
});

// B-215-T01: F-157-T02 followed `export { X } from` only; a type reached through `export * from` was dropped silently.
test('B-215-T01: check-conventions follows export * (nested, cyclic) to the declaration, or names the barrel it cannot follow', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  const page =
    'import { Step } from "../core/index";\nimport { Deep } from "../core/top";\nimport { Loop } from "../core/cyc-a";\nimport { Lost } from "../core/lost";\n';
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    'src/core/steps.ts': 'export interface Step { id: string }\n',
    'src/core/index.ts': "export * from './steps';\n",
    'src/core/deep.ts': 'export interface Deep { id: string }\n',
    'src/core/mid.ts': "export * from './deep';\n",
    'src/core/top.ts': "export * from './mid';\n",
    'src/core/cyc-a.ts': "export * from './cyc-b';\n",
    'src/core/cyc-b.ts': "export * from './cyc-a';\nexport * from './cyc-c';\n",
    'src/core/cyc-c.ts': 'export interface Loop { id: string }\n',
    'src/core/lost.ts': "export * from './missing';\n",
    'src/app/a.ts': page,
    'src/app/b.ts': page,
    'docs/entities.json': { version: 1, entities: [{ id: 'draft' }] },
  });
  const r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  for (const [file, name] of [
    ['steps', 'Step'],
    ['deep', 'Deep'],
    ['cyc-c', 'Loop'],
    ['lost', 'Lost'],
  ])
    assert.match(
      r.out,
      new RegExp(`src/core/${file}\\.ts:1: ${name} is imported by 2 pages \\(src/app/a\\.ts, src/app/b\\.ts\\)`),
    );
});

// B-215-T01, review of #726: a barrel that cannot be followed is named only for a name it may hide, and
// `export type * from` is followed too.
test('B-215-T01: an unfollowed export * hides no function or const of the barrel itself; export type * is followed', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  const page = 'import type { Typed } from "../core/types";\nimport { helper, LIMIT, other } from "../core/mixed";\n';
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    'src/core/typed.ts': 'export interface Typed { id: string }\n',
    'src/core/types.ts': "export type * from './typed';\n",
    'src/core/more.ts': 'export function other() { return 2; }\n',
    'src/core/mixed.ts':
      "export * from './missing';\nexport * from './more';\nexport async function helper() { return 1; }\nexport const LIMIT = 3;\n",
    'src/app/a.ts': page,
    'src/app/b.ts': page,
    'docs/entities.json': { version: 1, entities: [{ id: 'draft' }] },
  });
  const r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /src\/core\/typed\.ts:1: Typed is imported by 2 pages/);
  assert.doesNotMatch(r.out, /helper|LIMIT|other/);
});

// B-215-T03, late review of #638: the other barrel forms follow to the declaration too, or the barrel is named.
test('B-215-T03: check-conventions follows export type { X } without from, an import re-exported, and export { default as X }', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  const page = 'import { Alpha, Beta, Gamma, Delta, Epsilon, Zeta, Lost, run } from "../core/barrel";\n';
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    'src/core/barrel.ts': [
      "import type { Beta } from './beta';",
      "import { Gamma as G } from './gamma';",
      "import { run } from './run';",
      "import { Lost } from './missing';",
      'interface Alpha { id: string }',
      'export type { Alpha, Lost };',
      'export { Beta, G as Gamma, run };',
      "export { default as Delta } from './delta';",
      "export { default as Epsilon } from './epsilon';",
      "export { default as Zeta } from './zeta';",
      '',
    ].join('\n'),
    'src/core/beta.ts': 'export interface Beta { id: string }\n',
    'src/core/gamma.ts': 'export class Gamma {}\n',
    'src/core/run.ts': 'export function run() { return 1; }\n',
    'src/core/delta.ts': 'export default interface Delta { id: string }\n',
    'src/core/epsilon.ts': 'export default class Epsilon {}\n',
    'src/core/zeta.ts': 'interface Zeta { id: string }\nexport default Zeta;\n',
    'src/app/a.ts': page,
    'src/app/b.ts': page,
    'docs/entities.json': { version: 1, entities: [{ id: 'draft' }] },
  });
  const r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  const two = '2 pages \\(src/app/a\\.ts, src/app/b\\.ts\\)';
  // the barrel imports Beta and Gamma itself, so it is a third page for them
  const three = '3 pages \\(src/app/a\\.ts, src/app/b\\.ts, src/core/barrel\\.ts\\)';
  for (const [file, line, name, pages] of [
    ['barrel', 5, 'Alpha', two],
    ['beta', 1, 'Beta', three],
    ['gamma', 1, 'Gamma', three],
    ['delta', 1, 'Delta', two],
    ['epsilon', 1, 'Epsilon', two],
    ['zeta', 1, 'Zeta', two],
    ['barrel', 6, 'Lost', two],
  ])
    assert.match(r.out, new RegExp(`src/core/${file}\\.ts:${line}: ${name} is imported by ${pages}`), r.out);
  assert.doesNotMatch(r.out, /\brun is imported/);
});

// F-157-T03: the completeness check starts from a baseline (docs/entities-baseline.json) that only shrinks.
test('F-157-T03: check-conventions holds unlisted shared things to a baseline that only shrinks, with moves one for one', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  const page = (names, from) => `import type { ${names.join(', ')} } from "${from}";\n`;
  const both = (names, from) => ({ 'src/app/a.ts': page(names, from), 'src/app/b.ts': page(names, from) });
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    'src/core/step.ts': 'export interface Step { id: string }\n',
    'src/core/steps.ts': 'export interface Row { id: string }\n',
    'src/other/row.ts': 'export interface Row { id: number }\n',
    'src/app/a.ts': `${page(['Step'], '../core/step')}${page(['Row'], '../core/steps')}`,
    'src/app/b.ts': `${page(['Step'], '../core/step')}${page(['Row'], '../core/steps')}`,
    'docs/entities.json': { version: 1, entities: [{ id: 'draft' }] },
  });
  const file = join(dir, 'docs/entities-baseline.json');
  const listed = () => JSON.parse(readFileSync(file, 'utf8')).entries.map((e) => `${e.file}:${e.name}`);
  // Without a baseline file the check works as today.
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /Step is imported by 2 pages/);
  // --baseline writes the file the first time, and names a name another source file declares too.
  r = run(dir, 'check-conventions.mjs', ['--baseline']);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(listed(), ['src/core/step.ts:Step', 'src/core/steps.ts:Row']);
  assert.match(r.out, /Row.*src\/other\/row\.ts/);
  assert.doesNotMatch(r.out, /Step.*also declared/);
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  // A shared thing in neither the registry, its allow list nor the baseline still fails.
  write(dir, {
    'src/core/more.ts': 'export class Fresh {}\n',
    'src/app/c.ts': 'import { Fresh } from "../core/more";\n',
    'src/app/d.ts': 'import { Fresh } from "../core/more";\n',
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /src\/core\/more\.ts:1: Fresh is imported by 2 pages/);
  // --baseline refuses to add it.
  r = run(dir, 'check-conventions.mjs', ['--baseline']);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /--baseline only removes: Fresh \(src\/core\/more\.ts\)/);
  assert.deepEqual(listed(), ['src/core/step.ts:Step', 'src/core/steps.ts:Row']);
  // A second declaration of a name whose old one is still there is new, not a move.
  write(dir, {
    'src/core/more.ts': 'export interface Step { id: string }\n',
    'src/app/c.ts': 'import { Step } from "../core/more";\n',
    'src/app/d.ts': 'import { Step } from "../core/more";\n',
  });
  r = run(dir, 'check-conventions.mjs', ['--baseline']);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /--baseline only removes: Step \(src\/core\/more\.ts\)/);
  // An entry that is since listed fails until the baseline is rewritten without it, which --baseline does.
  write(dir, {
    'src/core/more.ts': 'export class Fresh {}\n',
    'src/app/c.ts': 'import { Fresh } from "../core/more";\n',
    'src/app/d.ts': 'import { Fresh } from "../core/more";\n',
    'docs/entities.json': {
      version: 1,
      entities: [
        { id: 'fresh', file: 'src/core/more.ts', names: ['Fresh'] },
        { id: 'step', file: 'src/core/step.ts', names: ['Step'] },
      ],
    },
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /src\/core\/step\.ts: Step is in docs\/entities-baseline\.json .*--baseline/);
  r = run(dir, 'check-conventions.mjs', ['--baseline']);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(listed(), ['src/core/steps.ts:Row']);
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  // A move: the entry is gone, and one new entry of the same name in another file takes its place, one for one.
  write(dir, {
    'src/core/steps.ts': 'export const none = 1;\n',
    'src/core/rows.ts': 'export interface Row { id: string }\n',
    ...both(['Row'], '../core/rows'),
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  r = run(dir, 'check-conventions.mjs', ['--baseline']);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(listed(), ['src/core/rows.ts:Row']);
  // Two new entries of the name for one gone one: the second is new.
  write(dir, {
    'src/core/rows.ts': 'export interface Row { id: string }\n',
    'src/core/rows2.ts': 'export interface Row { id: boolean }\n',
    'src/app/a.ts': page(['Row'], '../core/rows2'),
    'src/app/b.ts': page(['Row'], '../core/rows2'),
    'src/app/c.ts': page(['Row'], '../core/rows'),
    'src/app/d.ts': page(['Row'], '../core/rows'),
  });
  r = run(dir, 'check-conventions.mjs', ['--baseline']);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /--baseline only removes: Row \(src\/core\/rows2\.ts\)/);
});

test('F-157-T03: the list of shared gaps of main holds: no entry by hand, no fresh list, no move while the old one stands', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  const git = (...a) =>
    execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...a], {
      stdio: 'ignore',
    });
  const page = (name, from) => `import type { ${name} } from "../core/${from}";\n`;
  const check = (...args) => run(dir, 'check-conventions.mjs', args);
  const file = join(dir, 'docs/entities-baseline.json');
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    '.gitignore': 'node_modules/\ntools/\n',
    'src/app/a.ts': 'export const none = 1;\n',
    'docs/entities.json': { version: 1, entities: [{ id: 'draft' }] },
  });
  // nothing to save: no file is written, so a project that lists everything changes nothing
  assert.equal(check('--baseline').code, 0);
  assert.ok(!existsSync(file));
  write(dir, {
    'src/core/step.ts': 'export interface Step { id: string }\n',
    'src/app/a.ts': page('Step', 'step'),
    'src/app/b.ts': page('Step', 'step'),
  });
  git('init', '-q', '-b', 'main');
  git('add', '-A');
  git('commit', '-qm', 'before');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  // the first list takes what main has, not what the same change brings
  const fresh = {
    'src/core/more.ts': 'export class Fresh {}\n',
    'src/app/c.ts': page('Fresh', 'more'),
    'src/app/d.ts': page('Fresh', 'more'),
  };
  write(dir, fresh);
  let r = check('--baseline');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /Fresh \(src\/core\/more\.ts\)/);
  assert.ok(!existsSync(file));
  for (const f of Object.keys(fresh)) rmSync(join(dir, f));
  r = check('--baseline');
  assert.equal(r.code, 0, r.out);
  git('add', '-A');
  git('commit', '-qm', 'the list');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  // an entry written by hand
  write(dir, fresh);
  const entries = [
    { name: 'Fresh', file: 'src/core/more.ts' },
    { name: 'Step', file: 'src/core/step.ts' },
  ];
  write(dir, { 'docs/entities-baseline.json': { version: 1, entries } });
  for (const args of [[], ['--baseline']]) {
    r = check(...args);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /Fresh.*main/);
  }
  // a list that is taken away and written anew
  rmSync(file);
  r = check('--baseline');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /main has docs\/entities-baseline\.json/);
  assert.ok(!existsSync(file));
  git('checkout', '-q', '--', 'docs/entities-baseline.json');
  for (const f of Object.keys(fresh)) rmSync(join(dir, f));
  // the old one is used once now and still stands: one of the same name elsewhere is a second one, not a move
  write(dir, {
    'src/core/other.ts': 'export interface Step { id: number }\n',
    'src/app/a.ts': page('Step', 'other'),
    'src/app/c.ts': page('Step', 'other'),
  });
  r = check('--baseline');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /only removes: Step \(src\/core\/other\.ts\)/);
  // without the old one it is a move
  rmSync(join(dir, 'src/core/step.ts'));
  write(dir, { 'src/app/b.ts': 'export const none = 1;\n' });
  r = check('--baseline');
  assert.equal(r.code, 0, r.out);
  r = check();
  assert.equal(r.code, 0, r.out);
});

test('F-098: check-conventions reads the source folders .harness.json names; without them, src/ as before', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  // A neutral TS stub (no AST nodes) isolates the text rules, as in the version test above.
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    'apps/client/src/app/nested.ts': 'class A { @Input() name; }',
  });
  // No setting: only src/ is read, so the nested app is not checked (the gap this fixes).
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  write(dir, { 'src/app/root.ts': 'class B { @Output() done; }' });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /src\/app\/root\.ts:1: use input\(\) \/ output\(\)/);
  assert.doesNotMatch(r.out, /nested\.ts/);
  // Named folders are read instead of src/.
  write(dir, { '.harness.json': { conventions: { sourceDirs: ['apps/client/src'] } } });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /apps\/client\/src\/app\/nested\.ts:1: use input\(\) \/ output\(\)/);
  assert.doesNotMatch(r.out, /root\.ts/);
  write(dir, { '.harness.json': { conventions: { sourceDirs: ['src', 'apps/client/src', 'apps/client/src/app'] } } });
  r = run(dir, 'check-conventions.mjs');
  assert.equal((r.out.match(/nested\.ts:1/g) ?? []).length, 1, r.out);
  assert.match(r.out, /root\.ts:1/);
  // A folder that is absolute, escapes the repository, is missing or is not a list of strings is refused by name.
  for (const sourceDirs of [
    ['/abs'],
    ['../outside'],
    ['apps/missing'],
    ['apps/client/src/app/nested.ts'],
    'src',
    [],
    [''],
  ]) {
    write(dir, { '.harness.json': { conventions: { sourceDirs } } });
    r = run(dir, 'check-conventions.mjs');
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /conventions\.sourceDirs/, JSON.stringify(sourceDirs));
  }
  // A configured folder with no app files is a warning, not a failure: a typo would otherwise check nothing silently.
  mkdirSync(join(dir, 'apps/empty'), { recursive: true });
  write(dir, { '.harness.json': { conventions: { sourceDirs: ['apps/empty'] } } });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /conventions\.sourceDirs: apps\/empty holds no app files/);
  // A folder that leaves the repository through a symlink is refused (review of #254).
  if (process.platform !== 'win32') {
    const outside = tmp(t);
    write(outside, { 'app/escaped.ts': 'class C { @Input() x; }' });
    symlinkSync(outside, join(dir, 'apps/linked'));
    write(dir, { '.harness.json': { conventions: { sourceDirs: ['apps/linked'] } } });
    r = run(dir, 'check-conventions.mjs');
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /conventions\.sourceDirs/);
    assert.doesNotMatch(r.out, /escaped\.ts/);
  }
});

test('F-098-T04: with sourceDirs, only the named folders are app code; without it, the /src/ heuristic as before', (t) => {
  // The checkout itself sits under a folder named src: an absolute-path test would count every file as app code.
  const dir = join(tmp(t), 'src', 'checkout');
  conventionsTool(dir);
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': REAL_TYPESCRIPT,
    'apps/client/src/app/nested.ts': 'class A { @Input() name; }',
    'tools/helper.ts': 'class T { @Input() tool; }',
    'tools/src/stray.ts': 'class S { @Input() stray; }',
    'e2e/src/page.ts': 'class E { @Input() page; }',
  });
  // Without the setting nothing changes: a path containing /src/ is app code (here every file, through the parent).
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  for (const file of ['tools/helper.ts', 'tools/src/stray.ts', 'e2e/src/page.ts'])
    assert.match(r.out, new RegExp(`${file.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}:1: use input`), r.out);
  // With the setting, only files inside a named folder, by their path from the repository root.
  write(dir, { '.harness.json': { conventions: { sourceDirs: ['apps/client/src'] } } });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /apps\/client\/src\/app\/nested\.ts:1: use input/);
  assert.doesNotMatch(r.out, /helper\.ts|stray\.ts|page\.ts/);
  // The test-file exclusions read the same path from the root: a checkout under a parent folder named testing is
  // still checked (review of F-098-T04).
  const under = join(tmp(t), 'testing', 'checkout');
  cpSync(dir, under, { recursive: true });
  r = run(under, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /apps\/client\/src\/app\/nested\.ts:1: use input/);
});

test('B-052: without sourceDirs, a parent folder named testing or like a pure folder changes nothing', (t) => {
  const setup = (parent) => {
    const dir = join(tmp(t), parent, 'checkout');
    conventionsTool(dir);
    write(dir, {
      'package.json': { dependencies: { '@angular/core': '>=18' } },
      'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    });
    return dir;
  };
  // A checkout under a folder named testing is still checked.
  let dir = setup('testing');
  write(dir, { 'src/app/a.ts': 'class A { @Input() name; }' });
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /src\/app\/a\.ts:1: use input/);
  // A pure folder matches on the path from the repository root, not a parent folder of the same name.
  dir = setup('core');
  write(dir, {
    '.harness.json': { conventions: { pureDirs: [['core/', []]] } },
    'src/app/feature.ts': "import { Component } from '@angular/core';",
    'src/app/core/model.ts': "import { Component } from '@angular/core';",
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /src\/app\/core\/model\.ts:1: core\/ stays plain TypeScript/);
  assert.doesNotMatch(r.out, /feature\.ts/);
});

test('check-harness: merge refuses traversal, git metadata and symlink destinations before any write', (t) => {
  const home = template(t),
    dir = project(t, home),
    outside = tmp(t);
  const victim = join(outside, 'victim.mjs');
  write(outside, { 'victim.mjs': lines({ 9: 'project 9' }) });
  symlinkSync(victim, join(dir, 'linked.mjs'));
  write(dir, { '.git/config': lines({ 9: 'project 9' }) });
  symlinkSync(join(dir, '.git/config'), join(dir, 'git-alias.mjs'));
  for (const path of [
    '../' + outside.split('/').at(-1) + '/victim.mjs',
    '.git/config',
    'linked.mjs',
    'git-alias.mjs',
  ]) {
    const config = JSON.parse(readFileSync(join(dir, '.harness.json'), 'utf8'));
    config.forked = { [path]: { from: 'core/tools/fork.mjs', base: '1.0.0', why: 'fixture' } };
    write(dir, { '.harness.json': config });
    const before = readFileSync(join(dir, '.harness.json'), 'utf8');
    const result = harness(dir, home, ['--merge']);
    assert.match(result.out, /Unsafe project path/);
    assert.equal(readFileSync(victim, 'utf8'), lines({ 9: 'project 9' }));
    assert.equal(readFileSync(join(dir, '.git/config'), 'utf8'), lines({ 9: 'project 9' }));
    assert.equal(readFileSync(join(dir, '.harness.json'), 'utf8'), before);
  }
});

test('gitignore: node_modules is ignored when it is a symlink, as in a git worktree', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness-gitignore-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  git(dir, 'init', '-q');
  cpSync(fileURLToPath(new URL('../core/gitignore.txt', import.meta.url)), join(dir, '.gitignore'));
  mkdirSync(join(dir, 'shared-modules'));
  symlinkSync('shared-modules', join(dir, 'node_modules'));
  const r = spawnSync('git', ['check-ignore', '-q', 'node_modules'], { cwd: dir, env });
  assert.equal(r.status, 0, 'a node_modules symlink must be ignored, or `git add -A` commits it');
});

test('gitignore: the root .gitignore holds every core/gitignore.txt line that applies here (B-190-T01)', (t) => {
  // This repository has no Angular app and no browser tests: only those lines do not apply.
  const notHere = new Set(['.angular/', 'playwright-report/', 'test-results/']);
  const entries = (url) =>
    readFileSync(fileURLToPath(new URL(url, import.meta.url)), 'utf8')
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'));
  const root = new Set(entries('../.gitignore'));
  const missing = entries('../core/gitignore.txt').filter((line) => !notHere.has(line) && !root.has(line));
  assert.deepEqual(missing, [], 'the root .gitignore lacks lines core/gitignore.txt gives every project');

  const dir = mkdtempSync(join(tmpdir(), 'harness-gitignore-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  git(dir, 'init', '-q');
  cpSync(fileURLToPath(new URL('../.gitignore', import.meta.url)), join(dir, '.gitignore'));
  git(dir, 'add', '.gitignore');
  git(dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-qm', 'init');
  mkdirSync(join(dir, '.claude/worktrees/x'), { recursive: true });
  writeFileSync(join(dir, '.claude/worktrees/x/a.txt'), 'x\n');
  writeFileSync(join(dir, '.claude/settings.local.json'), '{}\n');
  assert.equal(
    git(dir, 'status', '--porcelain').trim(),
    '',
    'an agent worktree under .claude/worktrees/ must leave the clone clean',
  );
});

// -------------------------------------------------------------------------------------------------- quiet outputs (F-077-T01)

// A stand-in for gh: PR 1 is green, PR 2 has a failed job. No network.
function fakeGh(dir) {
  const bin = join(dir, 'bin', 'gh');
  write(dir, {
    'bin/gh': `#!${process.execPath}
const a = process.argv.slice(2);
const out = (v) => process.stdout.write(JSON.stringify(v));
if (a[0] === 'pr' && a[1] === 'view') {
  const n = Number(a[2]);
  out({ number: n, title: 'Change ' + n, state: 'MERGED', baseRefName: 'main', headRefOid: 'sha' + n, mergedAt: '2026-10-30T00:00:00Z', url: 'https://example.invalid/pr/' + n });
} else if (a[0] === 'run' && a[1] === 'list') {
  const n = a[a.indexOf('--commit') + 1].slice(3);
  out([{ databaseId: Number(n), status: 'completed', conclusion: n === '1' ? 'success' : 'failure', url: 'https://example.invalid/run/' + n }]);
} else if (a[0] === 'run' && a[1] === 'view') {
  out({ jobs: [{ name: 'check', status: 'completed', conclusion: a[2] === '1' ? 'success' : 'failure', databaseId: 9 }] });
} else process.exit(1);
`,
  });
  chmodSync(bin, 0o755);
  return { PATH: `${join(dir, 'bin')}:${env.PATH}` };
}

test('ci-status: a green PR is one line, a failing one is printed in full, then one summary line', (t) => {
  const dir = tmp(t);
  cpSync(join(core, 'ci-status.mjs'), join(dir, 'tools', 'ci-status.mjs'));
  write(dir, { '.harness.json': JSON.stringify({ defaultBranch: 'main' }) });
  const path = fakeGh(dir);
  const quiet = run(dir, 'ci-status.mjs', ['1', '2'], path);
  assert.equal(quiet.code, 0, quiet.out);
  assert.match(quiet.out, /^#1 merged, CI success: Change 1\n/);
  assert.doesNotMatch(quiet.out, /example\.invalid\/run\/1/, 'the green PR shows no job detail');
  assert.match(
    quiet.out,
    /#2 Change 2\n {2}merged into main.*\n {2}CI failure · https:\/\/example\.invalid\/run\/2\n {4}failure +check/,
  );
  assert.match(quiet.out, /2 PR\(s\): 1 green, 1 to look at \(--verbose for every job\)\.\n$/);
  const verbose = run(dir, 'ci-status.mjs', ['1', '2', '--verbose'], path);
  assert.match(verbose.out, /#1 Change 1\n.*\n {2}CI success · https:\/\/example\.invalid\/run\/1\n {4}success +check/);
  assert.match(verbose.out, /2 PR\(s\): 1 green, 1 to look at\.\n$/);
});

// F-146-T01: extra workflows on main named in .harness.json (mainWorkflows). A stand-in for gh: native.yml's last
// main run failed, nightly.yml has none, weekly.yml's last green run is two days old, fresh.yml is green and recent.
function fakeMainRunsGh(dir) {
  write(dir, {
    'bin/gh': `#!${process.execPath}
const a = process.argv.slice(2);
const out = (v) => process.stdout.write(JSON.stringify(v));
const run = (conclusion, createdAt, w) => ({ status: 'completed', conclusion, createdAt, url: 'https://example.invalid/' + w });
if (a[0] === 'pr' && a[1] === 'view') {
  out({ number: 1, title: 'Change 1', state: 'MERGED', baseRefName: 'main', headRefOid: 'sha1', mergedAt: '2026-10-29T00:00:00Z', url: 'https://example.invalid/pr/1' });
} else if (a[0] === 'run' && a[1] === 'list' && a.includes('--commit')) {
  out([{ databaseId: 1, status: 'completed', conclusion: 'success', url: 'https://example.invalid/run/1' }]);
} else if (a[0] === 'run' && a[1] === 'view') {
  out({ jobs: [{ name: 'check', status: 'completed', conclusion: 'success', databaseId: 9 }] });
} else if (a[0] === 'run' && a[1] === 'list' && a[a.indexOf('--branch') + 1] === 'main') {
  const w = a[a.indexOf('--workflow') + 1];
  if (w === 'missing.yml') {
    process.stderr.write('could not find any workflows named missing.yml\\n');
    process.exit(1);
  }
  out({
    'native.yml': [run('failure', '2026-10-29T22:00:00Z', w)],
    'nightly.yml': [],
    'weekly.yml': [run('success', '2026-10-28T03:00:00Z', w)],
    'fresh.yml': [run('success', '2026-10-29T23:00:00Z', w)],
  }[w] ?? []);
} else process.exit(1);
`,
  });
  chmodSync(join(dir, 'bin', 'gh'), 0o755);
  return { PATH: `${join(dir, 'bin')}:${env.PATH}` };
}

test('ci-status: each main workflow in .harness.json is reported with its last main run (F-146-T01)', (t) => {
  const dir = tmp(t);
  cpSync(join(core, 'ci-status.mjs'), join(dir, 'tools', 'ci-status.mjs'));
  write(dir, {
    '.harness.json': JSON.stringify({ defaultBranch: 'main', mainWorkflows: ['native.yml', 'nightly.yml'] }),
  });
  const r = run(dir, 'ci-status.mjs', ['1'], fakeMainRunsGh(dir));
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /^#1 merged, CI success: Change 1\n/);
  assert.match(r.out, /\nmain native\.yml: failure, 2026-10-29T22:00:00Z · https:\/\/example\.invalid\/native\.yml\n/);
  assert.match(r.out, /\nmain nightly\.yml: no run on main\n/);
  // no entry: as before, no main line
  write(dir, { '.harness.json': JSON.stringify({ defaultBranch: 'main' }) });
  assert.doesNotMatch(run(dir, 'ci-status.mjs', ['1'], fakeMainRunsGh(dir)).out, /^main /m);
});

test('ci-status: a main workflow gh cannot read is named, and a mainWorkflows that is not a list is refused (review of #547)', (t) => {
  const dir = tmp(t);
  cpSync(join(core, 'ci-status.mjs'), join(dir, 'tools', 'ci-status.mjs'));
  write(dir, {
    '.harness.json': JSON.stringify({ defaultBranch: 'main', mainWorkflows: ['missing.yml', 'native.yml'] }),
  });
  let r = run(dir, 'ci-status.mjs', ['1'], fakeMainRunsGh(dir));
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /\nmain missing\.yml: could not read runs \(could not find any workflows named missing\.yml\)\n/);
  assert.match(r.out, /\nmain native\.yml: failure/);
  assert.match(r.out, /1 PR\(s\): 1 green/);
  // invalid input: a string, not a list
  write(dir, { '.harness.json': JSON.stringify({ defaultBranch: 'main', mainWorkflows: 'native.yml' }) });
  r = run(dir, 'ci-status.mjs', ['1'], fakeMainRunsGh(dir));
  assert.match(r.out, /mainWorkflows in \.harness\.json must be a list of workflow file names; ignored/);
  assert.doesNotMatch(r.out, /^main /m);
});

test('check-freshness: names a project whose verification planner is off without a reason, or on with no workflow that runs it (F-164-T01)', (t) => {
  const off = /verification planner is off without a recorded reason/;
  for (const verification of [undefined, {}, { enabled: false }, { enabled: false, reason: ' ' }])
    assert.match(freshness(freshProject(t, { stamp: { verification } })).out, off, JSON.stringify(verification));
  assert.doesNotMatch(freshness(freshProject(t)).out, /verification planner/);
  const dir = freshProject(t, { stamp: { verification: { enabled: true, level: 'records' } } });
  const idle = /verification planner is on, but no workflow runs it/;
  assert.match(freshness(dir).out, idle);
  write(dir, { '.github/workflows/ci.yml': 'steps:\n  # - run: node tools/verification.mjs\n' });
  assert.match(freshness(dir).out, idle, 'a comment runs nothing');
  write(dir, { '.github/workflows/ci.yml': 'steps:\n  - run: node tools/verification.mjs --github-output\n' });
  assert.doesNotMatch(freshness(dir).out, /verification planner/);
});

test('check-freshness: a main workflow gh cannot read is a warning, and a mainWorkflows that is not a list is refused (review of #547)', (t) => {
  let dir = freshProject(t, { stamp: { mainWorkflows: ['missing.yml', 'fresh.yml'] } });
  let r = freshness(dir, fakeMainRunsGh(dir));
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /! missing\.yml's runs on main could not be read \(gh unavailable or no such workflow\)/);
  // invalid input: a string, and a list with a non-string
  for (const mainWorkflows of ['native.yml', ['fresh.yml', 7]]) {
    dir = freshProject(t, { stamp: { mainWorkflows } });
    r = freshness(dir, fakeMainRunsGh(dir));
    assert.match(
      r.out,
      /! mainWorkflows in \.harness\.json must be a list of workflow file names; ignored/,
      String(mainWorkflows),
    );
    assert.doesNotMatch(r.out, /native\.yml's last run/);
  }
});

test('check-freshness: a main workflow whose last run is red, or with no run in a day, is listed (F-146-T01)', (t) => {
  const dir = freshProject(t, {
    stamp: { mainWorkflows: ['native.yml', 'nightly.yml', 'weekly.yml', 'fresh.yml'] },
  });
  const r = freshness(dir, fakeMainRunsGh(dir));
  assert.equal(r.code, 0, r.out);
  assert.match(
    r.out,
    /! native\.yml's last run on main failed \(2026-10-29T22:00:00Z\): read https:\/\/example\.invalid\/native\.yml/,
  );
  assert.match(r.out, /! nightly\.yml has no run on main in the last day \(last: none\)/);
  assert.match(r.out, /! weekly\.yml has no run on main in the last day \(last: 2026-10-28T03:00:00Z\)/);
  assert.doesNotMatch(r.out, /fresh\.yml/);
  // no entry: as before
  assert.match(freshness(freshProject(t), fakeMainRunsGh(dir)).out, /^Fresh: /);
});

// B-188 (review of #567): a gh answer over Node's 1 MiB default is read, never taken for "gh unavailable".
test('B-188-T01: check-freshness reads a gh answer larger than 1 MiB', (t) => {
  const dir = freshProject(t, { stamp: { mainWorkflows: ['big.yml'] } });
  write(dir, {
    'bin/gh': `#!${process.execPath}
const a = process.argv.slice(2);
if (a[0] === 'run' && a[1] === 'list')
  process.stdout.write(JSON.stringify([{ status: 'completed', conclusion: 'failure', createdAt: '2026-10-29T23:00:00Z', url: 'https://example.invalid/big', pad: 'x'.repeat(1_500_000) }]));
else process.exit(1);
`,
  });
  chmodSync(join(dir, 'bin', 'gh'), 0o755);
  const r = freshness(dir, { PATH: `${join(dir, 'bin')}:${env.PATH}` });
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /could not be read/);
  assert.match(r.out, /! big\.yml's last run on main failed \(2026-10-29T23:00:00Z\)/);
});

test('check-freshness: maintenance evidence is one line unless --verbose; a failure prints in full', (t) => {
  const dir = freshProject(t, { stamp: { maintenance: { enabled: true } } });
  const stub = (body) => write(dir, { 'tools/maintenance.mjs': body });
  stub(
    `console.log(JSON.stringify({ enabled: true, reviewed: '2026-10-29T10:00:00Z', outcomes: [{}, {}], note: 'n' }, null, 2));`,
  );
  const quiet = freshness(dir);
  assert.equal(quiet.code, 0, quiet.out);
  assert.match(quiet.out, /^Fresh: .*\nMaintenance evidence: current, reviewed 2026-10-29; 2 outcome\(s\)\.\n$/);
  const verbose = run(dir, 'check-freshness.mjs', ['--verbose'], {
    FRESHNESS_TODAY: '2026-10-30',
    HARNESS_HOME: join(dir, 'no-template'),
  });
  assert.match(verbose.out, /"outcomes": \[/);
  stub(`console.log('evidence detail'); console.error('stale review'); process.exit(3);`);
  const failed = freshness(dir);
  assert.equal(failed.code, 3);
  assert.match(failed.out, /evidence detail/);
  assert.match(failed.out, /stale review/);
  assert.match(failed.out, /Required maintenance review failed/);
});

test('check-backlog: a record over its size budget is a warning, measured on its source when there is one', (t) => {
  const dir = tmp(t);
  git(dir, 'init', '-q', '-b', 'main');
  cpSync(join(core, 'check-backlog.mjs'), join(dir, 'tools', 'check-backlog.mjs'));
  const sampleLedger = [
    '# Backlog',
    '',
    '### F-901',
    '',
    '**Sample record one**',
    '',
    '| Signal | Priority | Status | Effort |',
    '|:---:|---|---|---|',
    '| 🔴 | 🔶 P2 | Open | 🟢 Small |',
    '',
    '💻 **→ Human action required: No**<br />Next: F-901-T01.',
    '',
    '| | |',
    '|---|---|',
    '| **Issue** | Sample issue one. |',
    '| **Reproduce** | Sample repro one. |',
    '| **Check** | Sample check one. |',
    '',
    '<details>',
    '<summary>Next action, estimates and evidence</summary>',
    '',
    '**Next action / closure evidence:** Pending.',
    '',
    '**Estimates:** Small, estimated 2026-11-01: 1 h agent.',
    '',
    '| Field | Value |',
    '|---|---|',
    '| PR / evidence | — |',
    '| Opened | 2026-11-01 |',
    '| Verification | Pending |',
    '| Reviewed | 2026-11-01 |',
    '',
    '</details>',
    '',
    '---',
    '',
    '### F-902',
    '',
    '**Sample record two**',
    '',
    '| Signal | Priority | Status | Effort |',
    '|:---:|---|---|---|',
    '| 🔴 | 🔶 P2 | Open | 🟢 Small |',
    '',
    '💻 **→ Human action required: No**<br />Next: F-902-T01.',
    '',
    '| | |',
    '|---|---|',
    '| **Issue** | Sample issue two. |',
    '| **Reproduce** | Sample repro two. |',
    '| **Check** | Sample check two. |',
    '',
    '<details>',
    '<summary>Next action, estimates and evidence</summary>',
    '',
    '**Next action / closure evidence:** Pending.',
    '',
    '**Estimates:** Small, estimated 2026-11-01: 1 h agent.',
    '',
    '| Field | Value |',
    '|---|---|',
    '| PR / evidence | — |',
    '| Opened | 2026-11-01 |',
    '| Verification | Pending |',
    '| Reviewed | 2026-11-01 |',
    '',
    '</details>',
    '',
    '---',
    '',
  ].join('\n');
  // B-172: the test's own ledger; a fresh clone has no built docs/BACKLOG.md
  const ledger = sampleLedger;
  const ids = ['F-901', 'F-902'];
  write(dir, {
    'docs/BACKLOG.md': ledger,
    '.harness.json': JSON.stringify({ rules: { budgets: { record: 100000 } } }),
  });
  commitAll(dir, 'ledger');
  publish(t, dir);
  const warned = () =>
    run(dir, 'check-backlog.mjs').out.match(/^! [BF]-\d+: about [\d,]+ tokens, over the [\d,]+-token/gm) ?? [];
  assert.equal(warned().length, 0, 'a large budget holds this ledger');
  write(dir, { '.harness.json': JSON.stringify({ rules: { budgets: { record: 10 } } }) });
  assert.equal(warned().length, ids.length, 'every ledger block passes a 10-token budget');
  write(dir, {
    '.harness.json': '{}',
    ...Object.fromEntries(ids.map((id) => [`docs/work/records/${id}.md`, `### ${id}\n\nShort source.\n`])),
    [`docs/work/records/${ids[0]}.md`]: `### ${ids[0]}\n\n${'Dated evidence line. '.repeat(400)}\n`,
  });
  const r = run(dir, 'check-backlog.mjs');
  assert.equal(r.code, 0, r.out);
  assert.match(
    r.out,
    new RegExp(
      `^! ${ids[0]}: about 2,1\\d\\d tokens, over the 1,500-token record budget \\(rules\\.budgets\\.record\\): move evidence older than the last reconciliation to the step's evidence field`,
      'm',
    ),
  ); // F-155-T02 (deliberate change): evidence lives on the step, no tool points at docs/archive/evidence-<year>.md
  assert.doesNotMatch(r.out, /archive\/evidence-/);
  assert.equal(warned().length, 1, 'only the oversized source'); // B-189 review: a record's note fragments count toward its size
  write(dir, { [`docs/work/notes/${ids[1]}/2026-12-15-1200-long.md`]: `${'Dated evidence line. '.repeat(400)}\n` });
  assert.equal(warned().length, 2, 'the record with long note fragments too'); // B-189 re-check: the sources and their notes sit where workItems.records says
  write(dir, {
    '.harness.json': JSON.stringify({ workItems: { records: 'docs/items/records' } }),
    [`docs/items/records/${ids[0]}.md`]: `### ${ids[0]}\n\nShort source.\n`,
    [`docs/items/records/${ids[1]}.md`]: `### ${ids[1]}\n\nShort source.\n`,
    [`docs/items/notes/${ids[1]}/2026-12-15-1200-long.md`]: `${'Dated evidence line. '.repeat(400)}\n`,
  });
  assert.deepEqual(
    warned().map((w) => w.slice(2, 7)),
    [ids[1]],
    'only the record whose configured notes are long',
  );
});

// -------------------------------------------------------------------------------------------------- reconcile-draft (F-077-T03)

test('reconcile-draft: flags only failed CI, unnamed PRs and commits without a PR, then drafts the entry', (t) => {
  const dir = freshProject(t);
  cpSync(join(core, 'reconcile-draft.mjs'), join(dir, 'tools', 'reconcile-draft.mjs'));
  land(dir, { pr: 2, files: { 'src/a.txt': 'a\n' } });
  land(dir, { pr: 3, files: { 'src/b.txt': 'b\n' }, squash: true });
  land(dir, { pr: 4, files: { 'src/c.txt': 'c\n' } });
  land(dir, { pr: 5, files: { 'docs/archive/reconciliation-2026.md': 'only records\n' } });
  write(dir, { 'src/d.txt': 'direct\n' });
  commitAll(dir, 'direct push');
  git(dir, 'push', '-q', 'origin', 'main');
  write(dir, {
    'docs/work/records/F-001.md': '### F-001\n\n[PR #2](https://github.com/fixture-owner/fixture-repo/pull/2)\n',
    'docs/work/records/F-002.md':
      '### F-002\n\nSee #20 and #200, not the PR above; https://github.com/someone/other/pull/4 and other/repo#4 are another repository.\n',
    'docs/archive/backlog-2026.md': '# Archive\n\n### B-001\n\nFixed in #3.\n',
  });
  write(dir, {
    'bin/gh': `#!${process.execPath}
const a = process.argv.slice(2);
if (a[0] === '--version') { console.log('gh version fixture'); process.exit(0); }
if (a[0] !== 'pr') process.exit(1);
const n = a[2];
const rollup = n === '3' ? [{ conclusion: 'SUCCESS' }, { conclusion: 'FAILURE' }] : [{ conclusion: 'SUCCESS' }, { state: 'SUCCESS' }];
process.stdout.write(JSON.stringify({ title: 'Change ' + n, statusCheckRollup: rollup }));
`,
  });
  chmodSync(join(dir, 'bin', 'gh'), 0o755);
  git(dir, 'remote', 'set-url', 'origin', 'https://github.com/fixture-owner/fixture-repo.git');
  const r = run(dir, 'reconcile-draft.mjs', [], { PATH: `${join(dir, 'bin')}:${env.PATH}` });
  assert.equal(r.code, 0, r.out);
  const lines = r.out.split('\n');
  assert.deepEqual(
    lines.filter((l) => l.startsWith('!')),
    [
      '! #3 CI failed: Change 3 (npm run ci:status -- 3).',
      '! #4 is named by no record: add it to the record it changed, or say why none.',
      `! ${git(dir, 'rev-parse', '--short=7', 'HEAD')} reached main with no PR: review it (git show ${git(dir, 'rev-parse', '--short=7', 'HEAD')}).`,
    ],
  );
  assert.doesNotMatch(r.out, /#5/, 'a records-only PR needs no reconciling');
  assert.match(r.out, /PRs #2, #3, #4 merged; 2 of 3 on green CI\. #2: F-001; #3: B-001; #4: no record\./);
  assert.match(r.out, /Then move the backlog header to main `[0-9a-f]{7}`\./);
});

// B-144: a step file names its PRs as "prs": [{ "pr": N }], not as #N; that names the step's record too.
test('reconcile-draft: a PR named only in a step file prs field names that record', (t) => {
  const dir = freshProject(t);
  cpSync(join(core, 'reconcile-draft.mjs'), join(dir, 'tools', 'reconcile-draft.mjs'));
  land(dir, { pr: 7, files: { 'src/a.txt': 'a\n' } });
  write(dir, {
    'docs/work/records/F-001.md': '### F-001\n\nNo PR in the prose.\n',
    'docs/work/tasks/F-001-T01.json': { id: 'F-001-T01', parent: 'F-001', prs: [{ pr: 7, note: 'batch 1' }] },
    'docs/work/tasks/F-002-T01.json': {
      id: 'F-002-T01',
      parent: 'F-002',
      prs: [{ pr: 70 }],
      effort: { agentHours: 7 },
    },
  });
  write(dir, {
    'bin/gh': `#!${process.execPath}
const a = process.argv.slice(2);
if (a[0] === '--version') { console.log('gh version fixture'); process.exit(0); }
if (a[0] !== 'pr') process.exit(1);
process.stdout.write(JSON.stringify({ title: 'Change 7', statusCheckRollup: [{ conclusion: 'SUCCESS' }] }));
`,
  });
  chmodSync(join(dir, 'bin', 'gh'), 0o755);
  git(dir, 'remote', 'set-url', 'origin', 'https://github.com/fixture-owner/fixture-repo.git');
  const r = run(dir, 'reconcile-draft.mjs', [], { PATH: `${join(dir, 'bin')}:${env.PATH}` });
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /named by no record/);
  assert.match(r.out, /#7: F-001\./);
});

// F-155-T03: a merge train is named in the history of the steps it landed.
test("reconcile-draft: a train named only in a step's history names that record", (t) => {
  const dir = freshProject(t);
  cpSync(join(core, 'reconcile-draft.mjs'), join(dir, 'tools', 'reconcile-draft.mjs'));
  land(dir, { pr: 9, files: { 'src/a.txt': 'a\n' } });
  write(dir, {
    'docs/work/records/F-001.md': '### F-001\n\nNo PR in the prose.\n',
    'docs/work/tasks/F-001-T01.json': {
      id: 'F-001-T01',
      parent: 'F-001',
      prs: [{ pr: 7 }],
      history: [{ date: '2026-12-02', text: 'Landed in a merge train', pr: 7, train: 9 }],
    },
  });
  git(dir, 'remote', 'set-url', 'origin', 'https://github.com/fixture-owner/fixture-repo.git');
  assert.match(run(dir, 'reconcile-draft.mjs', [], { PATH: '/usr/bin:/bin' }).out, /#9: F-001\./);
});

// B-189-T03: a note fragment is part of its record: a PR it names names that record.
test('reconcile-draft: a PR named only in a note fragment names that record', (t) => {
  const dir = freshProject(t);
  cpSync(join(core, 'reconcile-draft.mjs'), join(dir, 'tools', 'reconcile-draft.mjs'));
  land(dir, { pr: 7, files: { 'src/a.txt': 'a\n' } });
  write(dir, {
    'docs/work/records/F-001.md': '### F-001\n\nNo PR in the prose.\n',
    'docs/work/notes/F-001/2026-12-15-landed.md': 'Landed in #7.\n',
  });
  write(dir, {
    'bin/gh': `#!${process.execPath}
const a = process.argv.slice(2);
if (a[0] === '--version') { console.log('gh version fixture'); process.exit(0); }
if (a[0] !== 'pr') process.exit(1);
process.stdout.write(JSON.stringify({ title: 'Change 7', statusCheckRollup: [{ conclusion: 'SUCCESS' }] }));
`,
  });
  chmodSync(join(dir, 'bin', 'gh'), 0o755);
  git(dir, 'remote', 'set-url', 'origin', 'https://github.com/fixture-owner/fixture-repo.git');
  const r = run(dir, 'reconcile-draft.mjs', [], { PATH: `${join(dir, 'bin')}:${env.PATH}` });
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /named by no record/);
  assert.match(r.out, /#7: F-001\./);
});
// B-189 review: the notes folder sits beside workItems.records; a four-digit ID counts.
test('reconcile-draft: a note fragment beside a configured records folder names a four-digit record', (t) => {
  const dir = freshProject(t, { stamp: { workItems: { records: 'docs/items/records' } } });
  cpSync(join(core, 'reconcile-draft.mjs'), join(dir, 'tools', 'reconcile-draft.mjs'));
  land(dir, { pr: 7, files: { 'src/a.txt': 'a\n' } });
  write(dir, { 'docs/items/notes/F-1001/2026-12-15-1200-landed.md': 'Landed in #7.\n' });
  write(dir, {
    'bin/gh': `#!${process.execPath}
const a = process.argv.slice(2);
if (a[0] === '--version') { console.log('gh version fixture'); process.exit(0); }
if (a[0] !== 'pr') process.exit(1);
process.stdout.write(JSON.stringify({ title: 'Change 7', statusCheckRollup: [{ conclusion: 'SUCCESS' }] }));
`,
  });
  chmodSync(join(dir, 'bin', 'gh'), 0o755);
  git(dir, 'remote', 'set-url', 'origin', 'https://github.com/fixture-owner/fixture-repo.git');
  const r = run(dir, 'reconcile-draft.mjs', [], { PATH: `${join(dir, 'bin')}:${env.PATH}` });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /#7: F-1001\./);
});

test('reconcile-draft: a reconciled backlog has nothing to draft', (t) => {
  const dir = freshProject(t);
  cpSync(join(core, 'reconcile-draft.mjs'), join(dir, 'tools', 'reconcile-draft.mjs'));
  const r = run(dir, 'reconcile-draft.mjs');
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /^Nothing merged since `[0-9a-f]{7}` needs reconciling\.\n$/);
});

// B-024: the draft is an entry a log-built header reads (F-066 format), and with scoped verification a skipped job
// is the design, not a flag.
test('reconcile-draft: F-066 entry heading; skips are not flagged when scoped verification is enabled', (t) => {
  const dir = freshProject(t, { stamp: { verification: { enabled: true } } });
  cpSync(join(core, 'reconcile-draft.mjs'), join(dir, 'tools', 'reconcile-draft.mjs'));
  land(dir, { pr: 2, files: { 'src/a.txt': 'a\n' } });
  write(dir, {
    'docs/work/records/F-001.md': '### F-001\n\n[PR #2](https://github.com/fixture-owner/fixture-repo/pull/2)\n',
  });
  write(dir, {
    'bin/gh': `#!${process.execPath}
const a = process.argv.slice(2);
if (a[0] === '--version') { console.log('gh version fixture'); process.exit(0); }
if (a[0] !== 'pr') process.exit(1);
process.stdout.write(JSON.stringify({ title: 'Change 2', statusCheckRollup: [{ conclusion: 'SUCCESS' }, { conclusion: 'SKIPPED' }] }));
`,
  });
  chmodSync(join(dir, 'bin', 'gh'), 0o755);
  git(dir, 'remote', 'set-url', 'origin', 'https://github.com/fixture-owner/fixture-repo.git');
  const r = run(dir, 'reconcile-draft.mjs', [], { PATH: `${join(dir, 'bin')}:${env.PATH}` });
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /^!/m, 'nothing to flag');
  assert.match(r.out, /^## \d{4}-\d{2}-\d{2} — main `[0-9a-f]{7}`$/m, 'the F-066 entry heading');
  assert.match(r.out, /PRs #2 merged on green CI\. #2: F-001\./);
});

test('procedures name only npm scripts that adoption provides (core/package-scripts.json)', () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const scripts = JSON.parse(readFileSync(join(root, 'core/package-scripts.json'), 'utf8'));
  for (const name of ['work:pr', 'behaviour', 'coverage:browser'])
    assert.ok(scripts[name], `${name} is in core/package-scripts.json`);
  for (const [name, command] of Object.entries(scripts)) {
    // F-108-T05: a bundle (check:fast) runs only core scripts and the formatter and linter every stack must have
    const bundled = [...command.matchAll(/npm run ([\w:.-]+)/g)].map((m) => m[1]);
    if (bundled.length) {
      for (const script of bundled)
        assert.ok(script in scripts || ['format:check', 'lint'].includes(script), `${name} runs ${script}`);
      continue;
    }
    const tool = command.match(/node (tools\/[\w.-]+\.mjs)/)?.[1];
    assert.ok(tool && existsSync(join(root, 'core', tool)), `${name} runs a core tool: ${command}`);
  }
});

// B-133: the archive check compares with the newest commit the checkout contains, so a checkout behind main (a tag
// build, an older branch) passes, and a branch that removes or edits a line it has still fails.
test('check-backlog: a checkout behind main passes the archive check; a branch that removes an archive line fails', (t) => {
  const dir = tmp(t);
  git(dir, 'init', '-q', '-b', 'main');
  cpSync(join(core, 'check-backlog.mjs'), join(dir, 'tools', 'check-backlog.mjs'));
  const archive = (...rows) => `# Archive\n\n${rows.join('\n')}\n`;
  write(dir, { 'docs/BACKLOG.md': '# Backlog\n', 'docs/archive/log.md': archive('First entry.') });
  commitAll(dir, 'archive');
  publish(t, dir);
  git(dir, 'tag', 'v1.0.0');
  git(dir, 'branch', '-q', 'older');
  write(dir, { 'docs/archive/log.md': archive('First entry.', 'Second entry, added on main later.') });
  commitAll(dir, 'later');
  git(dir, 'push', '-q', 'origin', 'main');
  git(dir, 'checkout', '-q', 'v1.0.0');
  let r = run(dir, 'check-backlog.mjs');
  assert.equal(r.code, 0, r.out);
  git(dir, 'checkout', '-q', 'older');
  r = run(dir, 'check-backlog.mjs');
  assert.equal(r.code, 0, r.out);
  write(dir, { 'docs/archive/log.md': archive('First entry, rewritten.') });
  commitAll(dir, 'rewrite');
  r = run(dir, 'check-backlog.mjs');
  assert.notEqual(r.code, 0);
  assert.match(r.out, /log\.md: line 3 on main is changed or missing from every archive here: "First entry\."/);
});

// B-137-T02: the solution stack applied to a Node coordinator with a lock file runs its CI template's npm sbom once
// package.json carries the version docs/apply/optional-a.md asks for; without one npm refuses (EINVALIDPURLTYPE).
test('B-137: an applied solution stack with a lock file runs npm sbom once package.json has a version', (t) => {
  const template = fileURLToPath(new URL('../', import.meta.url));
  const workflow = readFileSync(join(template, 'solution/.github/workflows/ci.yml'), 'utf8');
  assert.ok(workflow.includes('npm sbom --sbom-format cyclonedx > sbom.cdx.json'), 'the CI template runs npm sbom');
  assert.match(
    readFileSync(join(template, 'docs/apply/optional-a.md'), 'utf8'),
    /gives `package\.json` a `version` \(`0\.0\.0` will do\)/,
  );
  const dir = tmp(t);
  const scripts = JSON.parse(readFileSync(join(template, 'solution/package-scripts.json'), 'utf8'));
  const sbom = (version) => {
    const own = { name: 'invented-coordinator', ...(version ? { version } : {}) };
    write(dir, {
      'package.json': { ...own, private: true, scripts },
      'package-lock.json': { ...own, lockfileVersion: 3, requires: true, packages: { '': own } },
    });
    return spawnSync('npm', ['sbom', '--sbom-format', 'cyclonedx'], { cwd: dir, encoding: 'utf8' });
  };
  const without = sbom();
  // The behaviour B-137 needs: no version, no SBOM (a non-zero exit and no CycloneDX document). The error text varies by npm version.
  assert.notEqual(without.status, 0, 'npm sbom must refuse a package.json without a version');
  assert.ok(!without.stdout.includes('CycloneDX'), 'no SBOM is written without a version');
  const applied = sbom('0.0.0');
  assert.equal(applied.status, 0, applied.stderr);
  assert.equal(JSON.parse(applied.stdout).metadata.component.version, '0.0.0');
});
