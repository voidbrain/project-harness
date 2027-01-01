// The guard in a main folder that other worktrees share: no install, build, edit or commit there (B-218, F-166).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { words } from '../core/tools/shell-words.mjs';
import { git, guard, project, shared, write } from './guard-fixture.mjs';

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
  // F-173-T25: a build waits its turn, and is still refused in the primary checkout
  assert.match(call('node tools/heavy.mjs -- npm run build').out, /the primary checkout/);
  for (const command of ['npm ci', 'npm install', 'node tools/heavy.mjs -- npm run build'])
    assert.equal(call(command, lane).code, 0, command);
  assert.equal(call(`npm --prefix "${lane}" ci`).code, 0);
  assert.equal(call('npm ci', dirname(dir)).code, 0); // no repository
  for (const command of [
    'node tools/heavy.mjs -- npm test',
    'npm run lint',
    'node tools/heavy.mjs -- npm run build:docs',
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
    'node tools/heavy.mjs -- pnpm test',
    'node tools/heavy.mjs -- bun test',
    'ng version',
    'node tools/heavy.mjs -- npx ng test',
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
    'git commit -am x # --dry-run',
    'git merge old # --abort',
    'git switch 2>/dev/null old',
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

test('F-173: a folder the project holds fixed is not edited, switched or pulled by an agent', (t) => {
  const { dir, lane, call } = shared(t);
  const live = join(dirname(dir), 'live');
  git(dir, 'clone', '-q', dir, live);
  // the folders beside the project belong to its solution (F-173-T44), so the fixed folder alone decides here
  write(dir, { '.harness.json': JSON.stringify({ guard: { fixedFolders: [live], repositories: [dirname(dir)] } }) });
  const edit = (path, extra = {}) =>
    guard(dir, ['claude'], JSON.stringify({ tool_name: 'Edit', cwd: lane, tool_input: { file_path: path } }), extra);
  const refused = edit(join(live, 'src/new.ts'));
  assert.equal(refused.code, 2);
  assert.match(refused.out, /fixedFolders/);
  assert.equal(edit(join(live, 'a.txt'), { HARNESS_GUARD_ALLOW: 'fixed-folder' }).code, 0);
  assert.equal(edit(join(`${live}-next`, 'a.txt')).code, 0, 'a folder whose name only starts the same');
  for (const command of ['git pull', 'git pull --ff-only', 'git switch main', 'git reset --hard', 'git stash'])
    assert.equal(call(`cd "${live}" && ${command}`, lane).code, 2, command);
  assert.equal(call(`git -C "${live}" checkout main`, lane).code, 2);
  assert.equal(call('git pull', live).code, 2);
  for (const command of ['git status', 'git log -1', 'node src/cli.ts update', 'git fetch'])
    assert.equal(call(`cd "${live}" && ${command}`, lane).code, 0, command);
  assert.equal(call(`cd "${live}" && HARNESS_GUARD_ALLOW=fixed-folder git pull`, lane).code, 0);
});

test('F-173-T22: no copied tool compares folders by a hand-written "/", which protects nothing on Windows', () => {
  const at = fileURLToPath(new URL('..', import.meta.url));
  const tools = execFileSync('git', ['ls-files', 'core/tools', 'angular/tools'], { cwd: at, encoding: 'utf8' });
  const found = tools
    .split('\n')
    .filter(
      (f) =>
        f.endsWith('.mjs') && /(\breal\(|\.cwd\b)[^\n]*startsWith\(`[^`]*\}\/`/.test(readFileSync(join(at, f), 'utf8')),
    );
  assert.deepEqual(found, []);
});

test('F-173-T43: a stash without a name is refused where the repository has other worktrees', (t) => {
  const { dir, lane, call } = shared(t);
  for (const command of [
    'git stash',
    'git stash -u',
    'git stash push',
    'git stash push -q --include-untracked -- notes',
    'git stash save',
    'git stash pop',
    'git stash pop --index',
    'git stash pop "stash@{0}"', // the top one is whoever's came last
    'git stash apply',
    'git stash drop',
    'git stash clear',
    'git stash pop refs/stash',
    'git stash apply "refs/stash@{0}"',
    'git stash drop "stash@{00}"',
    'git stash apply stash^0',
    'git stash push -m ""',
    'git stash push -u -m',
    'git stash push --message=',
    'git stash save ""',
    // where the output goes, and a comment, are no name
    'git stash 2>&1',
    'git stash 2>&1 | tail -1',
    'git stash >/dev/null',
    'git stash>/dev/null',
    'git stash > /dev/null',
    'git stash > "a file"',
    '2>/dev/null git stash',
    'git stash pop 2>&1',
    'git stash pop 2>&1 | tail -3',
    'git stash pop --quiet 2>/dev/null',
    'git stash pop 2>$(mktemp)',
    'git stash drop 2>/dev/null || true',
    'git stash apply &>/dev/null',
    'git stash apply &>> log',
    'git stash # keep my work',
    "git stash # don't lose it",
    'git stash pop # take it back',
    "git status # it's fine\ngit stash pop",
    'git stash branch mine',
    `git -C "${dir}" stash`,
    `cd "${dir}" && git stash pop`,
    'git stash && git checkout -q lane && git stash pop',
    'git status; git stash -u',
    'bash -c "git stash"',
    'x=`git stash pop`',
    'x=$(git stash pop)',
    'git stash $(echo)',
    'cd "$SCRATCH" && git stash', // nobody knows where, so it counts as here
  ])
    for (const from of [dir, lane]) {
      const r = call(command, from);
      assert.equal(r.code, 2, command);
      assert.match(r.out, /all worktrees of the repository share one stash.*commit on your own branch/, command);
    }
  assert.match(call('git stash; git stash pop').out, /git stash pop/, 'both in one line are named');
  for (const command of [
    'git stash list',
    'git stash show -p',
    'git stash apply 1234abc',
    'git stash apply "stash@{2}"',
    'git stash drop "stash@{2}"',
    'git stash push -u -m "clean-up: half a repair"',
    'git stash push --message="half a repair"',
    'git stash save "half a repair"',
    // what the refusal advises, as people type it
    'git stash push -m clean-up',
    'git stash push -um clean-up',
    'git stash list --format="%H %gs"',
    'git stash list --format=%H',
    'git stash apply $(git stash list --format=%H --grep-reflog=clean-up)',
    'git stash apply "$(git stash list --format=%H --grep-reflog=clean-up)"',
    'git stash apply `git stash list --format=%H --grep-reflog=clean-up`',
    'git stash push -m "`date`"',
    'git commit -m "wip"',
    'git stash list 2>&1',
    'git stash pop stash@{2} 2>&1',
    'git stash pop 2>/dev/null "stash@{2}"',
    'git stash push -m mine 2>&1 | tail -1',
    'git stash push -m "a > b # c" > log',
    'git stash push -m "#155" # its reason',
    'git status # git stash pop',
    'git stash --help',
    'git log --grep stash',
    'echo "git stash"',
    'HARNESS_GUARD_ALLOW=shared-stash git stash',
  ])
    assert.equal(call(command, lane).code, 0, `${command}\n${call(command, lane).out}`);
  const alone = join(dirname(dir), 'alone');
  git(dirname(dir), 'clone', '-q', join(dirname(dir), 'remote.git'), alone);
  for (const command of ['git stash', 'git stash pop']) {
    assert.equal(call(command, alone).code, 0, 'another repository, with one checkout');
    assert.equal(call(`git -C "${alone}" ${command.slice(4)}`).code, 0, command);
    assert.equal(call(`cd "${alone}" && ${command}`).code, 0, command);
  }
  git(dir, 'worktree', 'remove', '--force', lane);
  assert.equal(call('git stash').code, 0, 'one checkout has its stash for itself');
});

test('F-173-T43: no rule reads where the output goes, or a comment, as an argument', (t) => {
  const { dir, lane, call } = shared(t);
  for (const [command, rule] of [
    ['git push origin 2>&1', 'default-branch'],
    ['git push origin > log', 'default-branch'],
    ['git push origin # my branch', 'default-branch'],
    ['>/dev/null git push origin main', 'default-branch'],
    ['npm ci # --dry-run', 'primary-install'],
    ['2>/dev/null npm ci', 'primary-install'],
    ['npm test # --help', 'heavy-run'],
    ['2>/dev/null gh pr merge 7', 'manual-merge'],
    ["ls # it's here\nnpm ci", 'primary-install'],
  ]) {
    const r = call(command, dir);
    assert.equal(r.code, 2, command);
    assert.match(r.out, new RegExp(`HARNESS_GUARD_ALLOW=${rule}`), command);
  }
  for (const command of [
    'git push origin lane # not main',
    'git push origin lane > main',
    'ls # npm ci',
    'ls # && npm test',
  ])
    assert.equal(call(command, lane).code, 0, `${command}\n${call(command, lane).out}`);
});

test('F-173-T43: words of a command, without its redirections and its comment', () => {
  const read = (line) => words(line).map((w) => w.join(' '));
  for (const [line, ...is] of [
    ['a b 2>&1 c', 'a b c'],
    ['a >out b', 'a b'],
    ['a >> "an out" b', 'a b'],
    ['a <in 2>/dev/null', 'a'],
    ['a <<< "text" b', 'a b'],
    ['a &>/dev/null; b', 'a', 'b'],
    ['a ">" b', 'a > b'],
    ["a '2>x' b", 'a 2>x b'],
    ['a --f="x > y" c', 'a --f="x > y c'], // a quote inside a word is not taken off whole; the > stays
    ['a "#1" b#2 $# # c; d', 'a #1 b#2 $#'],
    ['a # b\nc', 'a', 'c'],
    ['a \\# b', 'a \\# b'],
  ])
    assert.deepEqual(read(line), is, line);
});

test('F-173-T29: an edit and a commit in the shared main folder are seen in a notebook, a variable and behind a lock', (t) => {
  const { dir, lane, call } = shared(t);
  write(dir, { '.harness.json': '{}' });
  for (const command of [
    `P="${dir}"; git -C "$P" commit -m x`,
    `P='${dir}'; cd "$P" && git commit -m x`,
    `cd "${lane}" && lockf /tmp/l git -C "${dir}" commit -m x`,
  ])
    assert.match(call(command, lane).out, /HARNESS_GUARD_ALLOW=primary-edit/, command);
  for (const command of [`P="${lane}"; git -C "$P" commit -m x`, `P="${dir}"; git -C "$P" status`])
    assert.equal(call(command, lane).code, 0, command);
  const note = (notebook_path) =>
    guard(dir, ['claude'], JSON.stringify({ tool_name: 'NotebookEdit', cwd: lane, tool_input: { notebook_path } }));
  assert.match(note(join(dir, 'web/beds.ipynb')).out, /HARNESS_GUARD_ALLOW=primary-edit/);
  assert.equal(note(join(lane, 'beds.ipynb')).code, 0);
});
