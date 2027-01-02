// F-173-T29, F-174-T04: what the guard reads beside the line (scripts, programs, packages) never switches a rule off,
// and refuses no right work. The garden and its scripts are invented. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { hidden } from '../core/tools/out-of-sight.mjs';
import { guard, project, write } from './guard-fixture.mjs';

/** The guard of an invented project that holds these files, asked about a command line. */
const asks = (t, files = {}) => {
  const dir = project(t);
  write(dir, files);
  const call = (command) =>
    guard(dir, ['claude'], JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd: dir }));
  return { dir, call };
};
const passes = (call, commands) => {
  for (const command of commands) assert.equal(call(command).code, 0, `${command}: ${call(command).out}`);
};

test('a name too long for a file, and a file nobody may read, switch no other rule off', (t) => {
  const { dir, call } = asks(t, { 'locked.sh': 'git status\n' });
  const long = 'the beds of the garden '.repeat(20);
  for (const command of [
    `python3 - "${long}" <<EOF\nprint(1)\nEOF\ngh pr merge 12`,
    `node "${long}"; gh pr merge 12`,
    `bash "${long}"; gh pr merge 12`,
  ]) {
    const r = call(command);
    assert.equal(r.code, 2, r.out);
    assert.match(r.out, /HARNESS_GUARD_ALLOW=manual-merge/);
  }
  passes(call, [`python3 - "${long}" <<EOF\nprint(1)\nEOF`]);
  chmodSync(join(dir, 'locked.sh'), 0o000);
  const r = call('bash locked.sh; gh pr merge 12');
  chmodSync(join(dir, 'locked.sh'), 0o644);
  assert.match(r.out, /HARNESS_GUARD_ALLOW=manual-merge/);
  assert.equal(r.code, 2, r.out);
});

test('a reading that fails is said, and the other rules and commands of the line stand', (t) => {
  const { call } = asks(t, { 'package.json': '{ "scripts": { "odd": null } }', 'run.sh': 'npm test\n' });
  const merge = call('npm run odd; gh pr merge 12');
  assert.equal(merge.code, 2, merge.out);
  assert.match(merge.out, /HARNESS_GUARD_ALLOW=manual-merge/);
  assert.match(merge.out, /could not read what `npm run odd` starts/);
  assert.match(call('npm run odd; bash run.sh').out, /HARNESS_GUARD_ALLOW=heavy-run/);
  passes(call, ['npm run odd']);
});

test('a program links an install only when the link itself names one', (t) => {
  const { call } = asks(t, {
    'notes.mjs': "symlinkSync(join(shed, 'notes'), 'notes');\nreaddirSync('node_modules');\n",
    'names.mjs': "const skip = ['dist', 'node_modules'];\nsymlinkSync(real(shed), join(here, 'shed'));\n",
    'trial.mjs':
      "const dir = mkdtempSync(join(tmpdir(), 'bed '));\nsymlinkSync(resolve('node_modules'), join(dir, 'node_modules'));\n",
    'link.mjs': "symlinkSync(join(shed, 'node_modules'), 'node_modules');\n",
    'named.mjs': "const from = join(shed, 'node_modules');\nawait symlink(from, to, 'dir');\n",
  });
  passes(call, ['node notes.mjs', 'node names.mjs', 'node trial.mjs']);
  for (const command of ['node link.mjs', 'node named.mjs'])
    assert.match(call(command).out, /HARNESS_GUARD_ALLOW=linked-install/, command);
});

test('a name that is set again in a way the guard cannot read is unknown', (t) => {
  const { call } = asks(t);
  passes(call, [
    'B=main; B=$(pick); git push origin $B',
    'B=main; B="$(pick)"; git push origin $B',
    'B=main; B=`pick`; git push origin $B',
    'B=main; A=1 B=$(pick); git push origin $B',
    'B=main; export B=$(pick); git push origin $B',
    'B=main; B+=-shed; git push origin $B',
    'B=main; read -r B < bed.txt; git push origin $B',
    'B=main; git log $B; for B in shed bed; do git push origin $B; done',
    'B=main; unset B; B=shed; git push origin $B',
  ]);
  for (const line of ['B=main; A=$(pick); git push origin $B', 'B=main; B=shed dig; git push origin $B'])
    assert.match(call(line).out, /HARNESS_GUARD_ALLOW=default-branch/, line);
});

test('a loop or a test that reads another name makes that name unknown (F-174-T27)', (t) => {
  const { call } = asks(t);
  passes(call, [
    'B=main; while read B; do git push origin $B; done',
    'B=main; while read -r B; do git push origin $B; done < beds.txt',
    'B=main; until read B; do git push origin $B; done',
    'B=main; if read B; then git push origin $B; fi',
  ]);
  assert.match(call('B=main; while true; do git push origin $B; done').out, /HARNESS_GUARD_ALLOW=default-branch/);
});

test('a word that only looks like a loop, and a loop in a pipe, hide no push to main (F-174-T27)', (t) => {
  const { call } = asks(t);
  for (const line of [
    // the words of echo set nothing
    'B=main; echo if B=shed; git push origin $B',
    'B=main; echo then B=shed; git push origin $B',
    // a pipe runs its loop in a shell of its own: what read sets there is gone after it
    'B=main; git branch | while read B; do echo $B; done; git push origin $B',
    'B=main; git branch | while read B; do if dig; then echo $B; fi; done; git push origin $B',
    'B=main; git branch |\n  while read B; do echo $B; done\ngit push origin $B',
    'B=main; if dig; then git branch | while read B; do echo $B; done; git push origin $B; fi',
  ])
    assert.match(call(line).out, /HARNESS_GUARD_ALLOW=default-branch/, line);
  passes(call, [
    'B=main; git branch | while read B; do if dig; then echo $B; fi; git push origin $B; done',
    'B=main; while ! read B; do echo wait; done; git push origin $B',
    'B=main; dig || while read B; do git push origin $B; done',
  ]);
});

test('a shell that is handed one word reads the script it names', (t) => {
  const { call } = asks(t, { 'run.sh': 'npm test\n', 'dig.sh': 'git status\n' });
  for (const command of ['bash -c ./run.sh', "sh -c './run.sh'", 'eval ./run.sh', 'eval npm test'])
    assert.match(call(command).out, /HARNESS_GUARD_ALLOW=heavy-run/, command);
  passes(call, ['bash -c ./dig.sh', 'eval ./dig.sh', 'bash -c ls']);
});

test('the page of the guard names what it does not see', () => {
  const page = readFileSync('docs/apply/guard.md', 'utf8');
  for (const limit of [/handed to (?:node|its interpreter)[^.]* as input/, /files that only the running program knows/])
    assert.match(page, limit);
});

test('a watcher, and a build with a server behind it, are not sent into the line', (t) => {
  const scripts = {
    watch: 'ng build --watch --configuration development',
    show: 'npm run build && node tools/server.mjs',
    pack: 'npm run build && npm pack',
  };
  const { call } = asks(t, { 'package.json': JSON.stringify({ scripts }) });
  for (const command of ['npm run watch', 'npm run show', 'ng build --watch', 'npx vitest --watch']) {
    const r = call(command);
    assert.equal(r.code, 2, command);
    assert.match(r.out, /build once, or let the person start the watcher in their own terminal/, command);
    assert.doesNotMatch(r.out, /turn: node tools\/heavy\.mjs/, command);
  }
  for (const command of ['npm run pack', 'npm -w web run build', 'ng test --watch=false'])
    assert.match(call(command).out, /node tools\/heavy\.mjs -- /, command);
});

test('a program that is long, or that starts itself, is read at once', (t) => {
  const again = Array.from({ length: 14 }, () => 'bash again.sh\n').join('');
  const { dir } = asks(t, {
    'blank.mjs': `${'\n'.repeat(50_000)}spawnSync('npm', ['test']);\n`,
    'links.mjs': "symlinkSync(bed, shed);\nspawnSync(tool, ['dig']);\n".repeat(6000),
    'again.sh': again,
    'notes.sh': `${'cat <<BED\nx\nBED\n'.repeat(12_000)}npm test\n`,
    'out.sh': `dig ${'> bed '.repeat(40_000)}\nnpm test\n`,
    'last.sh': `${again.replaceAll('again', 'last')}npm test\n`,
  });
  for (const [command, heavy] of [
    ['node blank.mjs', 'npm test'],
    ['node links.mjs', undefined],
    ['bash again.sh', undefined],
    ['bash notes.sh', 'npm test'],
    ['bash out.sh', 'npm test'],
    ['bash last.sh', 'npm test'],
  ]) {
    const failed = [],
      at = performance.now();
    const found = hidden(command, dir, () => false, failed);
    assert.ok(performance.now() - at < 2000, `${command}: ${Math.round(performance.now() - at)} ms`);
    assert.deepEqual([failed, found[0]?.heavy?.join(' ')], [[], heavy], command);
  }
});

test('a reading that takes too long ends with a note, and what was found stands', (t) => {
  const { dir } = asks(t, { 'run.sh': 'npm test\n', 'dig.sh': 'git status\n' });
  const failed = [];
  assert.deepEqual(
    hidden('bash dig.sh; bash run.sh', dir, () => false, failed, 0),
    [],
  );
  assert.equal(failed.length, 1);
  assert.match(failed[0][1], /too long/);
  assert.equal(hidden('bash dig.sh; bash run.sh', dir, () => false).length, 1);
});

test('the last name of a link counts, a comment does not, and a build is no server', (t) => {
  const { call } = asks(t, {
    'said.mjs':
      "// mkdtemp would do as well\nsymlinkSync('../shed/node_modules', 'node_modules'); // not mkdtempSync()\n",
    'first.mjs': "symlinkSync('../shed/node_modules', target);\n",
    'one.mjs': "symlinkSync(join(root, 'node_modules', 'typescript'), join(bed, 'node_modules', 'typescript'));\n",
    'inside.mjs': "const all = join(root, 'node_modules');\nsymlinkSync(join(all, 'typescript'), 'typescript');\n",
    'trial.py':
      "import os, tempfile\nwith tempfile.TemporaryDirectory() as bed:\n    os.symlink('node_modules', bed + '/node_modules')\n",
    'package.json': '{ "scripts": { "all": "npm test && vite build", "show": "npm run build && vite preview" } }',
  });
  for (const command of ['node said.mjs', 'node first.mjs'])
    assert.match(call(command).out, /HARNESS_GUARD_ALLOW=linked-install/, command);
  passes(call, ['node one.mjs', 'node inside.mjs', 'python3 trial.py']);
  assert.match(call('npm run all').out, /node tools\/heavy\.mjs -- npm run all/);
  assert.match(call('npm run show').out, /their own terminal/);
});
