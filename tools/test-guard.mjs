// The push guard (core/tools/guard.mjs) against throwaway repositories: a project with a bare remote standing in for
// GitHub, the guard installed as its pre-push hook, and real pushes. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const core = fileURLToPath(new URL('../core/tools/', import.meta.url));
const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
};
env.TMPDIR = '/nowhere'; // these repositories stand for real ones: the guard leaves trials in the temp folder alone
for (const k of ['CI', 'HARNESS_HOME', 'GITHUB_ACTIONS', 'HARNESS_GUARD_ALLOW']) delete env[k];

const git = (cwd, ...args) =>
  execFileSync('git', args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const tryGit = (cwd, args, extra = {}) => {
  const r = spawnSync('git', args, { cwd, env: { ...env, ...extra }, encoding: 'utf8' });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
const write = (dir, files) => {
  for (const [p, c] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), c);
  }
};
const commit = (dir, message) => {
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', message);
};
const guard = (dir, args, input = '', extra = {}) => {
  const r = spawnSync(process.execPath, [join(dir, 'tools', 'guard.mjs'), ...args], {
    cwd: dir,
    env: { ...env, ...extra },
    input,
    encoding: 'utf8',
  });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
const archive = (...records) =>
  `# Closed backlog — 2026\n\n## Closed 2026-11-01\n\n${records.map((r) => `### ${r}\n\n**${r} title**\n\nClosed 2026-11-01.\n\n---\n`).join('\n')}`;

// a project on main with one archived record, published to a bare remote, the guard installed
function project(t) {
  const dir = mkdtempSync(join(tmpdir(), 'harness guard '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const work = join(dir, 'work'),
    remote = join(dir, 'remote.git');
  mkdirSync(join(work, 'tools'), { recursive: true });
  git(work, 'init', '-q', '-b', 'main');
  cpSync(join(core, 'guard.mjs'), join(work, 'tools', 'guard.mjs'));
  write(work, { 'docs/archive/backlog-2026.md': archive('F-001'), 'docs/BACKLOG.md': '# Backlog\n' });
  commit(work, 'start');
  git(dir, 'clone', '-q', '--bare', work, remote);
  git(work, 'remote', 'add', 'origin', remote);
  git(work, 'fetch', '-q', 'origin');
  git(work, 'remote', 'set-head', 'origin', '-a');
  return work;
}

test('guard: install is opt-in, idempotent and never replaces another hook', (t) => {
  const dir = project(t);
  assert.match(guard(dir, ['status']).out, /not installed/);
  assert.match(guard(dir, ['install']).out, /pre-push installed/);
  assert.match(guard(dir, ['install']).out, /already runs the guard/);
  assert.match(guard(dir, ['status']).out, /Guard installed/);
  const other = project(t);
  write(other, { '.git/hooks/pre-push': '#!/bin/sh\necho mine\n' });
  const r = guard(other, ['install']);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /exists and is not the guard/);
  assert.equal(readFileSync(join(other, '.git/hooks/pre-push'), 'utf8'), '#!/bin/sh\necho mine\n');
  // the line it asks for, added by hand, counts as installed everywhere
  write(other, { '.git/hooks/pre-push': '#!/bin/sh\necho mine\nnode tools/guard.mjs pre-push "$@"\n' });
  assert.match(guard(other, ['status']).out, /Guard installed/);
  assert.match(guard(other, ['install']).out, /already runs the guard/);
});

test('guard: the pre-push hook refuses a push to the default branch and a force-push, allows a branch', (t) => {
  const dir = project(t);
  guard(dir, ['install']);
  write(dir, { 'a.txt': 'a\n' });
  commit(dir, 'a change');
  let r = tryGit(dir, ['push', 'origin', 'HEAD:main']);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /Refused: pushing to main\. Rule: never push to the default branch.*AGENTS/);
  assert.match(r.out, /HARNESS_GUARD_ALLOW=default-branch/);
  assert.equal(
    git(dir, 'ls-remote', 'origin', 'main').split('\t')[0],
    git(dir, 'rev-parse', 'HEAD~1'),
    'main on the remote did not move',
  );
  git(dir, 'switch', '-q', '-c', 'feature');
  assert.equal(tryGit(dir, ['push', '-q', 'origin', 'feature']).code, 0, 'a branch push goes through');
  // rewrite the pushed branch and force it
  git(dir, 'commit', '-q', '--amend', '-m', 'rewritten');
  r = tryGit(dir, ['push', '--force', 'origin', 'feature']);
  assert.notEqual(r.code, 0);
  assert.match(
    r.out,
    /Refused: rewriting feature on the remote\. Rule: rewriting published history, force-pushing or moving a published tag is asked first/,
  );
  // the owner said yes to this one operation
  assert.equal(
    tryGit(dir, ['push', '-q', '--force', 'origin', 'feature'], { HARNESS_GUARD_ALLOW: 'force-push' }).code,
    0,
  );
  // a fast-forward is fine, and deleting a branch other than the default one is not a rewrite
  write(dir, { 'b.txt': 'b\n' });
  commit(dir, 'b');
  assert.equal(tryGit(dir, ['push', '-q', 'origin', 'feature']).code, 0);
  assert.equal(tryGit(dir, ['push', '-q', 'origin', '--delete', 'feature']).code, 0);
  r = tryGit(dir, ['push', 'origin', '--delete', 'main']);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /Refused: deleting main/);
  // a published tag stays where it is: moving or deleting it is asked first
  git(dir, 'tag', 'v1.0.0', 'main');
  assert.equal(tryGit(dir, ['push', '-q', 'origin', 'v1.0.0']).code, 0, 'publishing a tag');
  git(dir, 'tag', '-f', 'v1.0.0', 'HEAD');
  r = tryGit(dir, ['push', '-f', 'origin', 'v1.0.0']);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /Refused: moving the published tag v1\.0\.0\. Rule: .*moving a published tag is asked first/);
  assert.match(
    tryGit(dir, ['push', 'origin', ':refs/tags/v1.0.0']).out,
    /Refused: deleting the published tag v1\.0\.0/,
  );
});

test('guard: the remote git names is the one compared, not always origin', (t) => {
  const dir = project(t);
  git(dir, 'remote', 'rename', 'origin', 'upstream');
  guard(dir, ['install']);
  git(dir, 'switch', '-q', '-c', 'archive-edit');
  write(dir, { 'docs/archive/backlog-2026.md': archive('F-001').replace('Closed 2026-11-01.', 'Closed 2026-11-02.') });
  commit(dir, 'tidy');
  assert.match(tryGit(dir, ['push', 'upstream', 'archive-edit']).out, /drops or changes 1 archive line/);
  assert.match(tryGit(dir, ['push', 'upstream', 'HEAD:main']).out, /Refused: pushing to main/);
});

test('guard: a pushed branch may add archive lines anywhere but not drop or change one already on the default branch', (t) => {
  const dir = project(t);
  guard(dir, ['install']);
  git(dir, 'switch', '-q', '-c', 'archive-grows');
  write(dir, { 'docs/archive/backlog-2026.md': archive('F-001', 'F-002') });
  commit(dir, 'archive F-002');
  assert.equal(tryGit(dir, ['push', '-q', 'origin', 'archive-grows']).code, 0);
  git(dir, 'switch', '-q', '-c', 'archive-edit', 'main');
  write(dir, { 'docs/archive/backlog-2026.md': archive('F-001').replace('**F-001 title**', '**F-001 better title**') });
  commit(dir, 'tidy the archive');
  const r = tryGit(dir, ['push', 'origin', 'archive-edit']);
  assert.notEqual(r.code, 0);
  assert.match(
    r.out,
    /archive-edit drops or changes 1 archive line\(s\) already on main, first "\*\*F-001 title\*\*".*Rule: archives only grow.*BACKLOG-RULES/s,
  );
  // moving a record to another archive file is not a loss
  git(dir, 'switch', '-q', '-c', 'archive-move', 'main');
  rmSync(join(dir, 'docs/archive/backlog-2026.md'));
  write(dir, { 'docs/archive/old.md': archive('F-001').replace('# Closed backlog — 2026', '# Older records') });
  commit(dir, 'move');
  assert.equal(tryGit(dir, ['push', '-q', 'origin', 'archive-move']).code, 0);
});

test('B-157: an archive over 1 MiB is read whole: an append pushes, a change is still refused', (t) => {
  const dir = project(t);
  const big = archive(...Array.from({ length: 20000 }, (_, i) => `F-${String(i + 1).padStart(5, '0')}`));
  assert.ok(Buffer.byteLength(big) > 1024 * 1024);
  write(dir, { 'docs/archive/backlog-2026.md': big });
  commit(dir, 'a large archive');
  git(dir, 'push', '-q', 'origin', 'main');
  guard(dir, ['install']);
  git(dir, 'switch', '-q', '-c', 'big-grows');
  write(dir, { 'docs/archive/backlog-2026.md': `${big}\n### F-99999\n\n**F-99999 title**\n\nClosed 2026-12-10.\n` });
  commit(dir, 'archive one more');
  assert.equal(tryGit(dir, ['push', '-q', 'origin', 'big-grows']).code, 0);
  git(dir, 'switch', '-q', '-c', 'big-edit', 'main');
  write(dir, { 'docs/archive/backlog-2026.md': big.replace('**F-00001 title**', '**F-00001 better title**') });
  commit(dir, 'tidy the large archive');
  assert.match(tryGit(dir, ['push', 'origin', 'big-edit']).out, /drops or changes 1 archive line/);
});

test('B-157: an archive the guard cannot read refuses the push with its own reason', (t) => {
  const dir = project(t);
  guard(dir, ['install']);
  git(dir, 'switch', '-q', '-c', 'unreadable');
  write(dir, { 'x.txt': 'x\n' });
  commit(dir, 'work');
  // the archive's blob is gone from the local repository: ls-tree lists it, git show cannot read it
  const blob = git(dir, 'rev-parse', 'main:docs/archive/backlog-2026.md').trim();
  rmSync(join(dir, '.git', 'objects', blob.slice(0, 2), blob.slice(2)));
  const r = tryGit(dir, ['push', 'origin', 'unreadable']);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /could not read docs\/archive\/backlog-2026\.md, so it cannot tell what changed/);
});

test('guard: a branch older than main is not blamed for archive lines main gained since', (t) => {
  const dir = project(t);
  git(dir, 'switch', '-q', '-c', 'old-branch');
  write(dir, { 'x.txt': 'x\n' });
  commit(dir, 'work');
  // main moves on: another PR archived F-002 (pushed before the guard was installed here)
  git(dir, 'switch', '-q', 'main');
  write(dir, { 'docs/archive/backlog-2026.md': archive('F-001', 'F-002') });
  commit(dir, 'archive F-002');
  git(dir, 'push', '-q', 'origin', 'main');
  git(dir, 'fetch', '-q', 'origin');
  guard(dir, ['install']);
  git(dir, 'switch', '-q', 'old-branch');
  assert.equal(tryGit(dir, ['push', '-q', 'origin', 'old-branch']).code, 0);
});

test('guard: the Claude Code adapter exits 2 with the reason for a forced or default-branch push and an archive rewrite', (t) => {
  const dir = project(t);
  const call = (tool_name, tool_input, extra) =>
    guard(dir, ['claude'], JSON.stringify({ tool_name, tool_input, cwd: dir }), extra);
  for (const command of [
    'git push --force origin feature',
    'git push -fu origin feature',
    'git push origin +feature',
    'cd x && git push --force-with-lease',
    'git -C . push origin HEAD:main',
    'git push origin main',
    'git push origin refs/heads/main',
  ])
    assert.equal(call('Bash', { command }).code, 2, command);
  let r = call('Bash', { command: 'git push --force origin feature' });
  assert.match(
    r.out,
    /Refused: `git push --force origin feature`\. Rule: rewriting published history, force-pushing or moving a published tag is asked first/,
  );
  for (const command of [
    'git push -u origin feature',
    'git push origin --delete feature',
    'git status && npm test',
    'echo "git push --force"',
  ])
    assert.equal(call('Bash', { command }).code, 0, command);
  // a push hidden in a quoted command, and an implicit push while on main
  for (const command of [
    'bash -c "git push --force origin feature"',
    "eval 'git push origin main'",
    'git push',
    'git push origin HEAD',
    'git push -u origin HEAD',
    'git push --repo=origin main',
  ])
    assert.equal(call('Bash', { command }).code, 2, command);
  git(dir, 'switch', '-q', '-c', 'feature');
  for (const command of ['git push', 'git push -u origin HEAD', 'git push origin HEAD:feature'])
    assert.equal(call('Bash', { command }).code, 0, `on feature: ${command}`);
  git(dir, 'switch', '-q', 'main');
  assert.equal(
    call('Bash', { command: 'git push --force origin feature' }, { HARNESS_GUARD_ALLOW: 'force-push' }).code,
    0,
  );
  const path = 'docs/archive/backlog-2026.md',
    text = readFileSync(join(dir, path), 'utf8');
  r = call('Edit', { file_path: join(dir, path), old_string: '**F-001 title**', new_string: '**F-001 new title**' });
  assert.equal(r.code, 2);
  assert.match(r.out, /removes or changes 1 line\(s\), first "\*\*F-001 title\*\*".*archives only grow/s);
  assert.equal(
    call('Edit', {
      file_path: path,
      old_string: 'Closed 2026-11-01.\n',
      new_string: 'Closed 2026-11-01.\n\nCorrection 2026-11-06: the date above is the merge date.\n',
    }).code,
    0,
    'a dated correction added',
  );
  assert.equal(call('Write', { file_path: path, content: `${text}\n### F-002\n\nnew\n` }).code, 0, 'appending');
  assert.equal(call('Write', { file_path: path, content: '# Closed backlog — 2026\n' }).code, 2, 'truncating');
  assert.equal(
    call('MultiEdit', {
      file_path: path,
      edits: [{ old_string: 'Closed 2026-11-01.', new_string: 'Closed 2026-11-02.' }],
    }).code,
    2,
  );
  assert.equal(
    call('Edit', { file_path: 'docs/BACKLOG.md', old_string: '# Backlog', new_string: '# Work' }).code,
    0,
    'other files are not archives',
  );
  assert.equal(
    call('Edit', { file_path: 'docs/archive/README.md', old_string: 'a', new_string: 'b' }).code,
    0,
    'the archive README is not evidence',
  );
  assert.equal(guard(dir, ['claude'], 'not json').code, 0);
  // the generated recap block is archive-recap.mjs's to rewrite
  write(dir, {
    [path]: text.replace(
      '## Closed 2026-11-01',
      '<!-- archive-recap:start -->\n| Week | Features |\n| a | 1 |\n<!-- archive-recap:end -->\n\n## Closed 2026-11-01',
    ),
  });
  assert.equal(call('Edit', { file_path: path, old_string: '| a | 1 |', new_string: '| a | 2 |' }).code, 0);
  assert.ok(!existsSync(join(dir, '.git/hooks/pre-push')), 'the adapter installs nothing');
});

test('B-179: the Claude Code adapter refuses an unbriefed agent, a PR branch update and a manual merge', async (t) => {
  const dir = project(t);
  // the brief check reads the project's own new.mjs and what it imports
  cpSync(core, join(dir, 'tools'), { recursive: true });
  const call = (tool_name, tool_input, extra) =>
    guard(dir, ['claude'], JSON.stringify({ tool_name, tool_input, cwd: dir }), extra);
  const { brief } = await import(join(core, 'new.mjs'));
  const briefed = brief(['--repo', 'example/app', '--task', 'fix the thing']);
  for (const tool of ['Agent', 'Task']) {
    const r = call(tool, {
      description: 'fix',
      prompt: 'Fix the thing and open a PR.',
      subagent_type: 'general-purpose',
    });
    assert.equal(r.code, 2, tool);
    assert.match(r.out, /Rule: brief every agent that works with `npm run new -- brief`/);
    assert.match(r.out, /lacks \d+ standard rule\(s\), first "Work in your own git worktree/);
    assert.match(r.out, /HARNESS_GUARD_ALLOW=agent-brief/);
    assert.equal(call(tool, { description: 'fix', prompt: briefed, subagent_type: 'general-purpose' }).code, 0);
  }
  assert.equal(call('Agent', { description: 'fix', prompt: 'Fix it.' }).code, 2, 'no type: a general-purpose agent');
  for (const subagent_type of [
    'Explore',
    'Plan',
    'claude-code-guide',
    'web-fetch',
    'mechanical-reviewer',
    'design-reviewer',
  ])
    assert.equal(call('Agent', { description: 'read', prompt: 'Find X.', subagent_type }).code, 0, subagent_type);
  assert.equal(call('Agent', { prompt: 'Fix it.' }, { HARNESS_GUARD_ALLOW: 'agent-brief' }).code, 0);
  for (const command of [
    'gh api -X PUT repos/o/r/pulls/1/update-branch',
    'gh api --method PUT /repos/o/r/pulls/12/update-branch -f expected_head_sha=abc',
    'for n in 1 2; do gh api -X PUT repos/o/r/pulls/$n/update-branch; done',
    'gh pr update-branch 12',
  ]) {
    const r = call('Bash', { command });
    assert.equal(r.code, 2, command);
    assert.match(r.out, /HARNESS_GUARD_ALLOW=pr-update/, command);
  }
  for (const command of [
    'gh pr merge 12 --squash',
    'gh pr merge --auto --merge 12',
    'cd x && gh pr merge 12',
    'gh api -X PUT repos/o/r/pulls/1/merge',
  ]) {
    const r = call('Bash', { command });
    assert.equal(r.code, 2, command);
    assert.match(r.out, /Rule: only the lander merges/, command);
    assert.match(r.out, /HARNESS_GUARD_ALLOW=manual-merge/, command);
  }
  for (const command of [
    'node tools/merge-when-green.mjs 12 13 --every 300',
    'gh api repos/o/r/pulls/1',
    'gh api repos/o/r/pulls/1/merge',
    'gh pr view 12 --json state',
    'gh pr checks 12',
    'echo "gh pr merge 12"',
    'git merge origin/main',
  ])
    assert.equal(call('Bash', { command }).code, 0, command);
  assert.equal(call('Bash', { command: 'HARNESS_GUARD_ALLOW=manual-merge gh pr merge 12' }).code, 0, 'inline approval');
  assert.equal(call('Bash', { command: 'gh pr merge 12' }, { HARNESS_GUARD_ALLOW: 'manual-merge' }).code, 0);
  assert.equal(call('Bash', { command: 'HARNESS_GUARD_ALLOW=pr-update gh pr merge 12' }).code, 2, 'another rule');
});

test('B-179 review: the gh rules read the command, not text in quotes or heredocs; approval only before the command', (t) => {
  const dir = project(t);
  const call = (tool_name, tool_input, extra) =>
    guard(dir, ['claude'], JSON.stringify({ tool_name, tool_input, cwd: dir }), extra);
  for (const command of [
    'gh -R o/r pr merge 1',
    'gh --repo o/r pr merge 1',
    '(gh pr merge 1)',
    'x=$(gh pr merge 1)',
    'gh api -X PUT repos/o/r/pulls/1/merge?merge_method=squash',
    `gh api graphql -f query='mutation { mergePullRequest(input: {pullRequestId: "x"}) { clientMutationId } }'`,
    'gh pr merge 1 --body HARNESS_GUARD_ALLOW=manual-merge',
    'HARNESS_GUARD_ALLOW=manual-merge echo ok && gh pr merge 1',
  ])
    assert.equal(call('Bash', { command }).code, 2, command);
  for (const command of [
    'git commit -F - <<EOF\nfeat: x\n\ngh pr merge is now refused\nEOF',
    "git commit -q -F - <<'EOF'\nx; gh pr merge 1\nEOF\ngit status",
    'gh pr create --body "notes\n- gh pr merge\n- gh api -X PUT repos/o/r/pulls/1/merge"',
    'git commit -m "docs; gh pr merge now refused"',
    'echo gh pr merge',
    'git push -u origin feature 2>&1 | tail -2',
  ])
    assert.equal(call('Bash', { command }).code, 0, command);
  // on main, a redirection never hides the implicit target
  assert.equal(call('Bash', { command: 'git push 2>&1 | tail -2' }).code, 2);
  // nor does a substitution inside double quotes (B-218)
  for (const command of ['echo "$(echo "x"; gh pr merge 1)"', 'echo "$(gh pr merge 1)"'])
    assert.equal(call('Bash', { command }).code, 2, command);
  // a heredoc never hides the command after it
  assert.equal(call('Bash', { command: "cat <<'EOF'\ntext\nEOF\ngh pr merge 1" }).code, 2);
  // a project whose new.mjs cannot be read refuses an unbriefed agent instead of letting it through
  const r = call('Agent', { description: 'fix', prompt: 'Fix it.', subagent_type: 'general-purpose' });
  assert.equal(r.code, 2);
  assert.match(r.out, /tools\/new\.mjs could not be read/);
});

test('B-212-T01: the rules read gh and git push behind common wrappers, a path and bash -lc', (t) => {
  const dir = project(t);
  const call = (command, extra) =>
    guard(dir, ['claude'], JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd: dir }), extra);
  for (const command of [
    'bash -lc "gh pr merge 5"',
    "zsh -ic 'gh pr merge 5'",
    'timeout 60 gh pr merge 5',
    'nice gh pr merge 5',
    'nice -n 10 gh pr merge 5',
    'caffeinate gh pr merge 5',
    'echo 5 | xargs gh pr merge',
    '/opt/homebrew/bin/gh pr merge 5',
    'timeout 60 /usr/bin/gh pr merge 5',
  ]) {
    const r = call(command);
    assert.equal(r.code, 2, command);
    assert.match(r.out, /HARNESS_GUARD_ALLOW=manual-merge/, command);
  }
  for (const command of ['bash -lc "gh pr update-branch 5"', 'timeout 60 gh pr update-branch 5'])
    assert.match(call(command).out, /HARNESS_GUARD_ALLOW=pr-update/, command);
  for (const command of [
    "bash -lc 'git push origin main'",
    'timeout 60 git push origin main',
    '/usr/bin/git push origin main',
  ])
    assert.match(call(command).out, /HARNESS_GUARD_ALLOW=default-branch/, command);
  // the owner's approval, before the command or in the environment
  assert.equal(call('HARNESS_GUARD_ALLOW=manual-merge timeout 60 gh pr merge 5').code, 0);
  assert.equal(call('timeout 60 gh pr merge 5', { HARNESS_GUARD_ALLOW: 'manual-merge' }).code, 0);
  assert.equal(call('bash -lc "HARNESS_GUARD_ALLOW=manual-merge gh pr merge 5"').code, 0);
  // text that only names the command
  for (const command of [
    'git commit -m "timeout 60 gh pr merge 5"',
    'git commit -F - <<EOF\nbash -lc "gh pr merge 5"\nEOF',
    'echo timeout 60 gh pr merge',
    'timeout 60 gh pr view 5',
    "bash -lc 'git status'",
  ])
    assert.equal(call(command).code, 0, command);
});

// B-212-T02 (review of #689): -c hands a command over only after a shell's name, a wrapper's option may take a value,
// and an approval counts wherever the shell would pass it on. The commands are text for the guard; none is run.
test('B-212-T02: -c belongs to a shell, wrapper options take values, an approval reaches the command it precedes', (t) => {
  const dir = project(t);
  const call = (command) =>
    guard(dir, ['claude'], JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd: dir }));
  for (const command of [
    'grep -rc "gh pr merge 5" docs',
    'grep -c "git push origin main" notes.txt',
    'rg -c "gh pr merge" docs | bash -c "wc -l"',
  ])
    assert.equal(call(command).code, 0, command);
  for (const command of [
    'gh pr list | xargs -I {} gh pr merge {}',
    'gh pr list | xargs -n 1 -P 2 -I % gh pr merge %',
    'timeout -s KILL 60 gh pr merge 5',
    'timeout --signal KILL -k 5 60 gh pr merge 5',
    'caffeinate -u gh pr merge 5',
    'env -u FOO gh pr merge 5',
    'sudo -u me gh pr merge 5',
    // still a shell, by whatever name
    '/bin/bash -lc "gh pr merge 5"',
    '$SHELL -lc "gh pr merge 5"',
    'bash --norc -e -c "gh pr merge 5"',
    'su me -c "gh pr merge 5"',
    'npx -c "gh pr merge 5"',
    'script -qc "gh pr merge 5" /dev/null',
    'flock /tmp/l -c "gh pr merge 5"',
    'env --unset FOO gh pr merge 5',
    'sudo --user me gh pr merge 5',
    // an approval for another rule, or for another command
    'HARNESS_GUARD_ALLOW=archive bash -lc "gh pr merge 5"',
    'HARNESS_GUARD_ALLOW=manual-merge bash -lc "true"; gh pr merge 5',
    'HARNESS_GUARD_ALLOW=manual-merge echo "$(gh pr merge 5)"',
    'echo HARNESS_GUARD_ALLOW=manual-merge; bash -lc "gh pr merge 5"',
  ])
    assert.match(call(command).out, /HARNESS_GUARD_ALLOW=manual-merge\./, command);
  for (const command of [
    'HARNESS_GUARD_ALLOW=manual-merge bash -lc "gh pr merge 5"',
    'HARNESS_GUARD_ALLOW=manual-merge bash -c "cd x && bash -c \'gh pr merge 5\'"',
    'nice -n 5 env HARNESS_GUARD_ALLOW=manual-merge gh pr merge 5',
    'env -i HARNESS_GUARD_ALLOW=manual-merge gh pr merge 5',
    'env -u FOO HARNESS_GUARD_ALLOW=default-branch git push origin main',
    "HARNESS_GUARD_ALLOW=default-branch bash -lc 'git push origin main'",
  ])
    assert.equal(call(command).code, 0, command);
});

// B-218: a reviewer's `npm ci` ran in the primary checkout, because a failed clone or cd left the shell there.
const shared = (t) => {
  const dir = project(t);
  const lane = join(dirname(dir), 'lane');
  git(dir, 'worktree', 'add', '-q', '-b', 'lane', lane);
  mkdirSync(join(dir, 'web'));
  const call = (command, cwd = dir, extra = {}) =>
    guard(dir, ['claude'], JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd }), extra);
  return { dir, lane, call };
};

test('B-212-T02: an install reads -c and an approval the same way', (t) => {
  const { call } = shared(t);
  assert.equal(call('HARNESS_GUARD_ALLOW=primary-install bash -lc "npm ci"').code, 0);
  assert.equal(call('nice -n 5 env HARNESS_GUARD_ALLOW=primary-install npm ci').code, 0);
  assert.equal(call('grep -c "npm ci" notes/sh').code, 0);
  assert.equal(call('timeout -s KILL 60 npm ci').code, 2);
});

test('B-218: the adapter refuses an install or a build in a primary checkout that has other worktrees', (t) => {
  const { dir, lane, call } = shared(t);
  for (const command of [
    'npm ci',
    'npm ci --prefer-offline --ignore-scripts 2>&1 | tail -3',
    'npm install',
    'npm i left-pad',
    'npm run build',
    'npm run deps:install',
    'nice -n 15 npm ci',
    'CI=true timeout 600 npm ci',
    'git status && npm ci',
    'bash -c "npm ci"',
    "bash -lc 'npm ci'",
    'cd web && npm ci',
    'npm --prefix web ci',
    'npm -w app run build',
    '(cd /tmp && ls); npm ci',
    'bash -c "cd /tmp && ls"; npm ci',
    `cd "${lane}" && npm ci && cd "${dir}" && npm run build`,
  ]) {
    const r = call(command);
    assert.equal(r.code, 2, command);
    assert.match(r.out, /primary checkout/, command);
  }
  const r = call('npm ci');
  assert.ok(r.out.includes(dir), r.out);
  assert.match(r.out, /in your own worktree/);
  assert.match(r.out, /HARNESS_GUARD_ALLOW=primary-install/);
  // from elsewhere, by its path
  assert.equal(call(`cd "${dir}" && npm ci`, lane).code, 2);
  assert.equal(call(`npm --prefix "${dir}" ci`, lane).code, 2);
  // the owner's approval, as for the other rules
  assert.equal(call('npm ci', dir, { HARNESS_GUARD_ALLOW: 'primary-install' }).code, 0);
  assert.equal(call('HARNESS_GUARD_ALLOW=primary-install npm ci').code, 0);
  assert.equal(call('HARNESS_GUARD_ALLOW=force-push npm ci').code, 2);
});

test('B-218: the adapter refuses an install that lands in the primary checkout when a clone or cd fails', (t) => {
  const { lane, call } = shared(t);
  for (const command of [
    'git clone -q url /tmp/none-1; cd /tmp/none-1; npm ci',
    'git clone -q url /tmp/none-1 && cd /tmp/none-1; npm ci',
    'cd /tmp/none-1\nnpm ci',
    'cd "$SCRATCH"; npm ci',
    `git fetch && cd "${lane}"; npm ci`,
    'set -e; git clone -q url /tmp/none-1 && cd /tmp/none-1; npm ci', // set -e ignores a failure inside a && chain
    'cd /tmp/none-1 || echo failed; npm ci',
  ]) {
    const r = call(command);
    assert.equal(r.code, 2, command);
    assert.match(r.out, /&&/, command);
  }
  for (const command of [
    'git clone -q url /tmp/none-1 && cd /tmp/none-1 && npm ci',
    'set -e; git clone -q url /tmp/none-1; cd /tmp/none-1; npm ci',
    'set -euo pipefail\ncd /tmp/none-1\nnpm ci',
    'cd /tmp/none-1 || exit 1; npm ci',
    'cd /tmp/none-1 || { echo "no copy"; exit 1; }; npm ci',
    'cd "$SCRATCH" && npm ci',
    `cd "${lane}"; npm ci`,
    `(cd "${lane}" && npm ci)`,
  ])
    assert.equal(call(command).code, 0, command);
});

test('B-218: a worktree, a project without worktrees, another folder and other npm commands stay allowed', (t) => {
  const { dir, lane, call } = shared(t);
  for (const command of ['npm ci', 'npm install', 'npm run build']) assert.equal(call(command, lane).code, 0, command);
  assert.equal(call(`npm --prefix "${lane}" ci`).code, 0);
  assert.equal(call('npm ci', dirname(dir)).code, 0); // no repository
  for (const command of [
    'npm test',
    'npm run lint',
    'npm run build:docs',
    'npm install -g left-pad',
    'npm view left-pad',
    'echo npm ci',
    'grep -c "npm ci" AGENTS.md',
    'git commit -m "docs; npm ci is refused"',
    "cat <<'EOF'\nnpm ci\nEOF",
  ])
    assert.equal(call(command).code, 0, command);
  // a worktree whose folder is gone is not one in use
  rmSync(lane, { recursive: true });
  assert.equal(call('npm ci').code, 0);
  assert.equal(shared(t).call('npm ci').code, 2);
  const alone = project(t);
  const r = guard(
    alone,
    ['claude'],
    JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'npm ci' }, cwd: alone }),
  );
  assert.equal(r.code, 0, r.out);
});

test('B-218 review: other package managers, verbs and spellings of an install are seen; what installs nothing is not', (t) => {
  const { lane, call } = shared(t);
  for (const command of [
    'pnpm install',
    'pnpm --filter app add left-pad',
    'pnpm -w add left-pad',
    'pnpm build',
    'yarn',
    'yarn --immutable',
    'yarn add left-pad',
    'yarn build',
    'bun install',
    'bun run build',
    'ng build',
    'npx ng build',
    'npx --yes ng build --configuration production',
    'npm cit',
    'npm it',
    'npm update',
    'npm uninstall left-pad',
    'npm prune',
    'npm rebuild',
    'npm ci>/dev/null',
    'npm ci>/dev/null 2>&1',
    'env -i npm ci',
    'env -u CI npm ci',
    'echo "$(npm ci)"',
    'echo "log: `npm ci`"',
    'if cd /tmp/none-1; then ls; fi; npm ci',
  ])
    assert.equal(call(command).code, 2, command);
  for (const command of [
    'npm ci --help',
    'npm install --dry-run',
    'npm install --package-lock-only',
    'yarn --version',
    'pnpm test',
    'bun test',
    'ng version',
    'npx ng test',
    'npm outdated',
    `if cd "${lane}"; then npm ci; fi`,
    'if cd /tmp/none-1; then npm ci; fi',
    'if cd /tmp/none-1\nthen npm ci\nfi',
    `pnpm -C "${lane}" install`,
    `yarn --cwd "${lane}" install`,
    `echo "$(cd "${lane}" && npm ci)"`,
    'git commit -m "$(date): npm ci is refused"',
    'git commit -m "runs \\`npm ci\\` in a worktree"',
    // the usual way to pass a long text: its lines are text, quotes in it included
    'gh pr create --title x --body "$(cat <<\'EOF\'\nSays "hello" (twice)\n\nnpm ci\nEOF\n)"',
    "git commit -m \"$(cat <<'EOF'\nfix: x\n\nIt's `npm ci`; npm run build\nEOF\n)\"",
  ])
    assert.equal(call(command).code, 0, command);
});

test('B-218 review: a bracket or quote inside a quoted $(…) never hides the command after it', (t) => {
  const { call } = shared(t);
  const before = [
    `echo "$(grep -c 'foo(' a.ts)"`,
    'x="$(echo \\( )"',
    'echo "$(grep -c "(" a)"',
    'echo "$(ls # one (of them)\n)"',
    `echo "$(echo "$(grep '(' a)")"`,
    "echo \"$(cat <<'EOF'\n(it's\nEOF\n)\"",
    'echo "$(cat <<<foo)"',
    'echo "$(echo ( "',
    'echo "a ` b"',
  ];
  for (const first of before)
    for (const [then, code] of [
      ['gh pr merge 5', 2],
      ['npm ci', 2],
      ['git push origin main', 2],
      ['git status', 0],
    ])
      assert.equal(call(`${first} && ${then}`).code, code, `${first} && ${then}`);
  assert.equal(call('corepack pnpm install').code, 2);
  // one that never closes: the whole line is read as before this rule, whatever came earlier in it
  const open = `x="$(git commit -m "it's (done)")" && x="$(echo "$(ls # it's)")" | echo "a \`echo ")"\` b"`;
  assert.equal(call(`${open} && gh pr merge 5`).code, 2);
  assert.equal(call('echo "$(echo ${x:-(})" && gh pr merge 5').code, 2);
});

test('check-harness: reports an adopted guard that is not installed, and an installed one', (t) => {
  const dir = project(t);
  cpSync(join(core, 'check-harness.mjs'), join(dir, 'tools', 'check-harness.mjs'));
  write(dir, {
    '.harness.json': JSON.stringify({
      template: { path: join(dir, 'no-template') },
      version: '1.0.0',
      copied: { 'tools/guard.mjs': 'core/tools/guard.mjs' },
    }),
  });
  const check = () =>
    spawnSync(process.execPath, [join(dir, 'tools', 'check-harness.mjs')], { cwd: dir, env, encoding: 'utf8' }).stdout;
  assert.match(
    check(),
    /push guard \(tools\/guard\.mjs\) is adopted but not installed in this clone: node tools\/guard\.mjs install/,
  );
  guard(dir, ['install']);
  assert.doesNotMatch(check(), /push guard/);
  write(dir, {
    '.harness.json': JSON.stringify({ template: { path: join(dir, 'no-template') }, version: '1.0.0', copied: {} }),
  });
  rmSync(join(dir, '.git/hooks/pre-push'));
  assert.doesNotMatch(check(), /push guard/, 'not adopted: nothing to report');
});

test('F-166-T01: no edit and no commit by an agent in a primary checkout that has other worktrees', (t) => {
  const { dir, lane, call } = shared(t);
  const edit = (path, cwd = dir, extra = {}) =>
    guard(dir, ['claude'], JSON.stringify({ tool_name: 'Edit', cwd, tool_input: { file_path: path } }), extra);
  write(dir, { '.harness.json': '{}', '.gitignore': 'notes/\n', 'notes/a.txt': 'x', 'a.txt': 'x' });
  const r = edit(join(dir, 'a.txt'));
  assert.equal(r.code, 2, r.out);
  assert.match(r.out, /primary checkout/);
  assert.equal(edit(join(dir, 'new/file.txt'), lane).code, 2, 'a file and a folder still to come');
  assert.equal(edit(join(dir, 'notes/a.txt')).code, 0, "what git ignores is nobody's work");
  assert.equal(edit(join(lane, 'a.txt')).code, 0, 'its own worktree');
  assert.equal(edit(join(dir, 'a.txt'), dir, { HARNESS_GUARD_ALLOW: 'primary-edit' }).code, 0);
  git(dir, 'branch', 'old');
  for (const command of [
    'git commit -am x',
    'git switch old',
    'git switch -c other',
    'git checkout old',
    'git checkout -b other',
    'git checkout -bother',
    'git checkout -t origin/x',
    'git merge old',
    'git cherry-pick old',
    'git revert HEAD',
    'git rebase old',
    'git reset --hard old',
    'gh pr checkout 12',
    `git -C "${dir}" commit -m x`,
  ])
    assert.equal(call(command).code, 2, command);
  assert.equal(call(`cd "${dir}" && git commit -am x`, lane).code, 2);
  for (const command of [
    'git status',
    'git fetch',
    'git log --grep commit',
    'git checkout -- a.txt',
    'git checkout a.txt',
    'git switch main',
    'git checkout main',
    'git merge --ff-only origin/main',
    'git merge --abort',
    `cd "${lane}" && git commit -am x`,
    `cd "${lane}" && gh pr checkout 12`,
  ])
    assert.equal(call(command).code, 0, command);
  assert.equal(call('HARNESS_GUARD_ALLOW=primary-edit git commit -am x').code, 0);
  assert.equal(edit(join(dir, 'a.txt'), dir, { TMPDIR: tmpdir() }).code, 0, 'a clone in the temp folder is a trial');
  rmSync(join(dir, '.harness.json'));
  assert.equal(edit(join(dir, 'a.txt')).code, 0, 'a project without the harness has other rules');
});
