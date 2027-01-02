// The push guard (core/tools/guard.mjs) against throwaway repositories, installed as their pre-push hook, with real
// pushes; the shared main folder is in test-guard-primary.mjs. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spelled, startOf, words } from '../core/tools/shell-words.mjs';
import { spawnSync } from 'node:child_process';
import { chmodSync, cpSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { archive, commit, core, env, git, guard, project, tryGit, write } from './guard-fixture.mjs';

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
    'git status && node tools/heavy.mjs -- npm test',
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

test('shell-words.mjs: the commands of a line, with what stands in front of them and inside a shell', () => {
  assert.deepEqual(words('cd a && nice -n 5 git push; echo "x; y"'), [
    ['cd', 'a'],
    ['nice', '-n', '5', 'git', 'push'],
    ['echo', 'x; y'],
  ]);
  assert.equal(startOf(['nice', '-n', '5', 'git', 'push']), 3);
  assert.ok(words('bash -c "git push origin main"').some((w) => w.join(' ') === 'git push origin main'));
});

// F-173-T29, F-174-T04: an invented garden project whose helper scripts start its tests.
const helpers = {
  'run.sh': '#!/bin/sh\ncd web\nnpm test\n',
  'outer.sh': '#!/usr/bin/env bash\n./run.sh\n',
  'late.sh': 'export GITHUB_ACTIONS=1\nnode tools/heavy.mjs -- npm test\n',
  'line.sh': '#!/bin/sh\nnode tools/heavy.mjs -- npm test\n',
  'dig.sh': '#!/bin/sh\n# npm test comes later\necho "npm test"\ngit status\n',
  'go.mjs':
    "import { spawnSync } from 'node:child_process';\nspawnSync('npm', ['run', 'build'], { stdio: 'inherit' });\n",
  'win.mjs':
    "const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';\nspawnSync(npm, ['run', 'build']);\nlog('done');\n",
  'self.mjs': "spawnSync(process.execPath, ['--test'], {});\n",
  'say.mjs': "// spawnSync('npm', ['test'])\nconsole.log('run npm test');\nspawnSync('git', ['status']);\n",
  'queue.mjs': "spawnSync('node', ['tools/heavy.mjs', '--', 'npm', 'test']);\n",
  'go.py': 'import subprocess\nsubprocess.run(["npm", "test"], check=True)\n',
  'link.sh': 'ln -s ../shed/node_modules .\n',
  'link.mjs': "fs.symlinkSync('../shed/node_modules', 'node_modules');\n",
  'package.json': JSON.stringify({
    scripts: { all: 'bash run.sh', smoke: 'playwright test', tidy: 'prettier --check .', 'pre-dig': 'bash dig.sh' },
  }),
};
const asks = (t) => {
  const dir = project(t);
  write(dir, helpers);
  for (const f of Object.keys(helpers)) chmodSync(join(dir, f), 0o755);
  return (command, more = {}) =>
    guard(dir, ['claude'], JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd: dir, ...more }));
};
const QUEUED = 'node tools/heavy.mjs -- npm test';

test('F-174-T04: a script that starts a heavy run is refused with the command to use', (t) => {
  const call = asks(t);
  for (const command of [
    'bash run.sh',
    './run.sh',
    'sh -x outer.sh',
    'bash -o pipefail run.sh',
    '. ./run.sh',
    'source run.sh',
    'cd .. && cd work && ./run.sh',
    'bash late.sh',
    'node go.mjs',
    'node win.mjs',
    'node self.mjs',
    'python3 go.py',
    'npm run all',
    'npm run smoke',
    'cat > new.sh <<EOF\nnpm test\nEOF\nbash new.sh',
    "printf 'npm test' > new.sh && sh new.sh",
  ]) {
    const r = call(command);
    assert.equal(r.code, 2, command);
    assert.match(r.out, /HARNESS_GUARD_ALLOW=heavy-run/, command);
  }
  assert.match(call('bash run.sh').out, /`bash run\.sh` starts `npm test`.*: node tools\/heavy\.mjs -- bash run\.sh/);
  assert.match(call('source run.sh').out, /node tools\/heavy\.mjs -- bash run\.sh/);
  for (const command of [
    'node tools/heavy.mjs -- bash run.sh',
    'HARNESS_GUARD_ALLOW=heavy-run bash run.sh',
    'bash line.sh',
    'bash dig.sh',
    'node say.mjs',
    'node queue.mjs',
    'npm run tidy',
    'npm run pre-dig',
    'cat run.sh',
    'git add run.sh',
    'bash gone.sh',
    'cat > new.sh <<EOF\nnpm test\nEOF',
    'git status',
    'npm run format:check',
    'node --test test/a.test.mjs',
  ])
    assert.equal(call(command).code, 0, `${command}: ${call(command).out}`);
});

test('F-173-T29: a heavy run is seen in each way a shell or a program takes a command as text', (t) => {
  const call = asks(t);
  for (const command of [
    'env -S "npm test"',
    'env -S"npm test"',
    "env -i --split-string='npm test'",
    'bash <<< "npm test"',
    'echo "npm test" | bash',
    "printf 'cd web\\nnpm test\\n' | sh -s",
    'bash <<EOF\nnpm test\nEOF',
    'cat <<EOF | sh\nnpm test\nEOF',
    'cat run.sh | bash',
    'bash < run.sh',
    `node -e "require('child_process').execSync('npm test')"`,
    `node -e 'require("node:child_process").spawnSync("npm", ["test"])'`,
    `node --input-type=module -e "import { execSync } from 'node:child_process'; execSync(\\"npm run build\\")"`,
    `python3 -c "import os; os.system('npm test')"`,
    `python3 -c 'import subprocess as s; s.run(["npm", "test"])'`,
    'T="npm test"; $T',
    'T="npm test"; bash -c "$T"',
    'NOTE="a b" npm test',
    'lockf /tmp/l npm test',
    'lockf -t 5 /tmp/l npm test',
    'flock -w 5 /tmp/l npm test',
  ]) {
    const r = call(command);
    assert.equal(r.code, 2, command);
    assert.match(r.out, /HARNESS_GUARD_ALLOW=heavy-run/, command);
  }
  for (const command of [
    'echo "npm test" | cat',
    'echo "npm test" | bash tools/read.sh',
    'cat <<EOF > notes.txt\nnpm test\nEOF',
    `node -e "console.log('npm test')"`,
    `node -e "console.log(/npm/.exec('npm test'))"`,
    `python3 -c "print('npm test')"`,
    'T="npm test"; echo "$T"',
    'T="npm test"; git commit -m \'say $T\'',
    'lockf /tmp/l git fetch',
    'env -S "git status"',
    'echo "git status" | bash',
  ])
    assert.equal(call(command).code, 0, `${command}: ${call(command).out}`);
});

test('F-173-T29: the other rules read those ways too, and a folder or a target that the line names itself', (t) => {
  const call = asks(t);
  for (const [command, rule] of [
    ['env -S "gh pr merge 12"', 'manual-merge'],
    ['echo "gh pr merge 12" | bash', 'manual-merge'],
    ['N=12; gh pr merge $N', 'manual-merge'],
    ['B=main; git push origin $B', 'default-branch'],
    ['B="HEAD:main"; git push origin "${B}"', 'default-branch'],
    ['lockf /tmp/l gh pr merge 12', 'manual-merge'],
  ])
    assert.match(call(command).out, new RegExp(`HARNESS_GUARD_ALLOW=${rule}`), command);
  assert.equal(call('B=shed; git push origin $B').code, 0);
  assert.equal(call('B=main; git log $B').code, 0);
});

test('F-173-T29: a variable that skips the line is seen however it is set', (t) => {
  const call = asks(t);
  for (const command of [
    `set -a; GITHUB_ACTIONS=1; ${QUEUED}`,
    `set -o allexport; HARNESS_HEAVY=1-2; ${QUEUED}`,
    `GITHUB_ACTIONS+=1 ${QUEUED}`,
    `export GITHUB_ACTIONS+=1; ${QUEUED}`,
    `env -S "GITHUB_ACTIONS=1 ${QUEUED}"`,
  ])
    assert.match(call(command).out, /would skip the line of heavy runs/, command);
  for (const command of [`set -e; ${QUEUED}`, `set -a; SHED=1; ${QUEUED}`, `SHED+=1 ${QUEUED}`])
    assert.equal(call(command).code, 0, command);
});

test('F-173-T29: a linked install is seen through a variable and in a program', (t) => {
  const call = asks(t);
  for (const command of [
    'M=../shed/node_modules; ln -s $M .',
    'M=../shed/node_modules && ln -s "${M}" .',
    'N=node_modules; ln -s ../shed/$N web',
    `node -e "require('fs').symlinkSync('../shed/node_modules', 'node_modules')"`,
    `node -e "const a = '../shed/node_modules'; fs.promises.symlink(a, b)"`,
    `python3 -c "import os; os.symlink('../shed/node_modules', 'node_modules')"`,
    'bash link.sh',
    'node link.mjs',
  ])
    assert.match(call(command).out, /HARNESS_GUARD_ALLOW=linked-install/, command);
  for (const command of [
    'M=../shed/notes.txt; ln -s $M .',
    `node -e "fs.symlinkSync('../shed/notes', 'notes')"`,
    `node -e "fs.symlinkSync(real('node_modules/typescript'), at('node_modules/typescript'))"`,
    `node -e "fs.readdirSync('node_modules')"`,
    'node --test test/link.test.mjs',
  ])
    assert.equal(call(command).code, 0, `${command}: ${call(command).out}`);
});

test('F-174-T04: a program that runs the files it is given, and a list of tests, are no heavy run', (t) => {
  const dir = project(t);
  write(dir, {
    'touched.mjs': "spawnSync(process.execPath, ['--test', file], { cwd });\n",
    'some.mjs': "spawnSync('node', ['--test', '--test-timeout=60000', ...files]);\n",
    'list.mjs': "spawnSync('npx', ['playwright', 'test', '--list']);\n",
    'whole.mjs': "spawnSync('node', [\n  '--test',\n]);\n",
  });
  const call = (command) =>
    guard(dir, ['claude'], JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd: dir })).code;
  for (const command of ['node touched.mjs', 'node some.mjs', 'node list.mjs', 'npx playwright test --list'])
    assert.equal(call(command), 0, command);
  assert.equal(call('node whole.mjs'), 2);
});

test('shell-words.mjs: a long row of assignments is read at once', () => {
  const at = performance.now();
  spelled(`${'0='.repeat(26)}"`);
  assert.ok(performance.now() - at < 1000, `${Math.round(performance.now() - at)} ms`);
  assert.equal(spelled('A=1 B="two beds"; dig $A "$B"'), 'A=1 B="two beds"; dig 1 "two beds"');
});

test('B-240: no value that a line sets hides what comes after it', (t) => {
  const dir = project(t);
  const call = (command) =>
    guard(dir, ['claude'], JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd: dir })).code;
  for (const line of [
    "A='\\'; echo $A; npm test",
    `A='\\'; echo "$A"; npm test`,
    `A='\\('; echo "$(echo $A)"; npm test; echo ")"`,
    `A='('; echo "$(echo $A)"; npm test; echo ")"`,
    "A=''; echo $A#x; npm test",
    'A=; echo $A#x; npm test',
    "A='x '; echo $A#x; npm test",
    `A='$'; echo "$A(x"; npm test; echo ")"`,
    'E=EOF; cat <<$E\nE=b\n$E\nnpm test',
    `A='#'\n# 5" wide\necho $A; npm test`,
    `A='<<E'\n# 5" wide\necho $A\nnpm test`,
    `A='#'; cat <<EOF\n5"\nEOF\necho $A; npm test`,
    `B='#'; A="x\\"; y"; echo $B; npm test`,
    "A=EOF\ncat <<EOF\n$A\ndon't\nEOF\nnpm test",
    `A=x; echo "$A"; npm test`,
    // what a value itself says is still read
    'A=test; npm $A',
    `A='npm test; echo x'; bash -c "$A"`,
  ])
    assert.equal(call(line), 2, line);
  for (const line of ["A='\\'; echo $A", "A=''; echo $A#x; git status", `A='('; echo "$A"; git log -1`])
    assert.equal(call(line), 0, line);
});
