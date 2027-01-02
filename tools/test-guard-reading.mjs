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

test('F-174-T27: a loop that reads another name is not refused as a push to main', (t) => {
  const { call } = asks(t);
  passes(call, [
    'B=main; while read B; do git push origin $B; done',
    'B=main; while read -r B; do git push origin $B; done < beds.txt',
    'B=main; until read B; do git push origin $B; done',
    'B=main; while true; do read B; git push origin $B; done',
  ]);
  for (const line of ['B=main; while read A; do git push origin $B; done', 'B=main; git push origin $B'])
    assert.match(call(line).out, /HARNESS_GUARD_ALLOW=default-branch/, line);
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

test('B-240: a value is text, and the rest of the line is read with the other values in place', (t) => {
  const { call } = asks(t);
  for (const command of [
    "A='\\'; C=test; echo $A; npm $C",
    `A='('; C=test; echo "$(echo $A)"; npm $C; echo ")"`,
    "A=''; C=test; echo $A#x; npm $C",
    "A='x '; C=test; echo $A#x; npm $C",
    `A='$'; C=test; echo "$A(x"; npm $C; echo ")"`,
    "A=EOF; C=test\ncat <<EOF\n$A\ndon't\nEOF\nnpm $C",
    'E=EOF; C=test; cat <<$E\nE=b\n$E\nnpm $C',
    'C=test; cat <<E\nC=x\nE\nnpm $C',
    `C=test; echo ${' '.repeat(40)}C=x; npm $C`,
    'A=\'npm test; echo x\'; bash -c "$A"',
    'C=test; bash <<E\nnpm $C\nE',
  ])
    assert.equal(call(command).code, 2, command);
  passes(call, [
    "A='\\'; echo $A",
    'A=\'npm test\'; echo "$A"',
    'A=\'npm test\'; git log --grep "$A"',
    "A=''; echo $A#x; git status",
    `A='('; echo "$A"; git log -1`,
    'for f in a b; do echo $f; done',
    'X=1; echo "it\'s $X"; ls # don\'t\nls',
  ]);
});

test('B-240: what cannot be read is said once, however often the line is read', (t) => {
  const { call } = asks(t, { 'package.json': '{ "scripts": { "odd": null } }' });
  assert.equal(call('A=x; npm run odd; echo $A').out.split('could not read').length, 2);
});

test('B-240: a line that grows with its variables switches nothing off', (t) => {
  const { call } = asks(t);
  for (const command of [
    `A=x; ${'A="$A\\\\$A"; '.repeat(30)}npm test`,
    `A=x; ${'A="$A\\\\$A"; '.repeat(22)}echo $A; npm test`,
    `A=x; ${'A=$A$A; '.repeat(30)}npm test`,
  ])
    assert.equal(call(command).code, 2, command.slice(0, 60));
});

test('B-240: an assignment is read as a shell reads it', (t) => {
  const { call } = asks(t);
  for (const command of [
    `A='('; echo \\\\; C=test; echo "$(echo $A)"; npm $C; echo ")"`,
    'C=test # the beds\nnpm $C',
    'C=test >/dev/null; npm $C',
    "A=\\' C=test; npm $C",
    'A="\\"" C=test; npm $C',
    'C="te"st; npm $C',
    'C=te; C+=st; npm $C',
    'C=test; npm ${C:-x}',
    'C=test; echo do C=x; npm $C',
    'if C=test; then npm $C; fi',
    'npm \\\ntest',
    'echo $((1<<2))\nnpm test',
    "cat <<\\E\ndon't\nE\nnpm test",
    "echo $'it\\'s'; npm test",
  ])
    assert.equal(call(command).code, 2, command);
  passes(call, [
    'B=main; git log origin/$B..HEAD',
    'git log \\\n  --oneline',
    'X=$(date); echo $X',
    'if [ -z "$X" ]; then X=1; fi; echo $X',
    "python3 - <<'E'\nx='npm test'\nE",
  ]);
});

test('B-240: a long script in a value is read as the same script in its place', (t) => {
  const { call } = asks(t);
  const beds = 'echo the beds of the garden\n'.repeat(400);
  for (const [says, run] of [
    ['git push origin main', 'bash -c "$S"'],
    ['npm test', 'bash -c "$S"'],
    ['npm test', 'echo "$S" | sh'],
    ['gh pr merge 12', 'eval "$S"'],
  ])
    for (const mark of ["'", '"'])
      assert.equal(call(`S=${mark}${beds}${says}${mark}; ${run}`).code, 2, `${says}: ${mark} ${run}`);
  // the same script used more than once inside a second value
  for (const line of [
    `S='${beds}'; T="$S$S git push origin main"; bash -c "$T"`,
    `S='${beds}'; T="$S$S$S npm test"; bash -c "$T"`,
    `S='${beds}'; S="$S$S"; S="$S npm test"; bash -c "$S"`,
  ])
    assert.equal(call(line).code, 2, line.slice(-60));
  passes(call, [`S='${beds}npm test'; echo "$S"`, `S='${beds}git status'; bash -c "$S"`]);
});

test('B-240: a line with many names or many words is read without delay', async () => {
  const { readings } = await import('./shell-words.mjs');
  const names = Array.from({ length: 10000 }, (_, i) => `N${i}=x`).join('; ');
  for (const line of [`${names}; npm test`, `echo ${'do '.repeat(20000)}; npm test`]) {
    const from = process.cpuUsage();
    assert.ok(readings(line).size > 0);
    const { user, system } = process.cpuUsage(from);
    assert.ok((user + system) / 1e6 < 3, `${line.slice(0, 20)}: ${(user + system) / 1e6} s`);
  }
});

test('B-240: a command inside a value that grows too long to write out is refused, not passed over', (t) => {
  const { call } = asks(t);
  const grows = (start, step = 'S=$S$S; ', times = 16) => `S='${start}'; ${step.repeat(times)}`;
  for (const command of [
    `${grows('git push origin main;')}eval "$S"`,
    `${grows('npm test;')}eval "$S"`,
    `${grows('gh pr merge 12;')}bash -c "$S"`,
    `${grows('npm test;', 'S="$S$S"; ')}eval "$S"`,
    `${grows('npm test;', 'S+=$S; ')}eval "$S"`,
    `${grows('npm test;', 'S=$S$S; ', 15)}bash <<E\n$S$S$S$S$S\nE`,
    `A=1; ${grows('npm test;', 'S=$S$S; ', 15)}bash -c "$S$S$S$S$S"`,
  ]) {
    const r = call(command);
    assert.equal(r.code, 2, `${command.slice(0, 40)} … ${command.slice(-30)}: ${r.out}`);
  }
  // it says why and what to do; no approval lifts it, because nobody saw what the line holds
  const line = `${grows('git push origin main;')}eval "$S"`;
  assert.match(call(line).out, /could not read this line/);
  assert.match(call(line).out, /in a file/);
  assert.doesNotMatch(call(line).out, /HARNESS_GUARD_ALLOW/);
  for (const rule of ['unread-line', 'default-branch', 'xunread-linex'])
    for (const command of [`HARNESS_GUARD_ALLOW=${rule} ${line}`, `HARNESS_GUARD_ALLOW=${rule}; ${line}`])
      assert.equal(call(command).code, 2, command.slice(0, 50));
  passes(call, [`${grows('git status;', 'S=$S$S; ', 3)}eval "$S"`]);
});

test('B-240: a heredoc whose rows all hold a long value is read or refused at once', async () => {
  const { readings } = await import('./shell-words.mjs');
  const line = `S='\n\n\n\n'; ${'S="$S$S"; '.repeat(15)}S="$S\nE"; cat <<E\n${'$S\n'.repeat(3000)}E\nnpm test`;
  const from = process.cpuUsage();
  readings(line);
  const { user, system } = process.cpuUsage(from);
  assert.ok((user + system) / 1e6 < 3, `${(user + system) / 1e6} s`);
});
