// B-242-T01: the sweep, the lander and check:freshness look at worktrees that others made: nothing that lies in one, a
// repository with settings of its own inside it or another `.git` in its place, is asked anything.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { env, git, setup } from './merge-train-fixture.mjs';

const tool = (name) => fileURLToPath(new URL(`../core/tools/${name}.mjs`, import.meta.url));

/** A repository with a program in it that says that it ran: its monitor, or a filter that its own folder applies. */
function plant(dir, how, script) {
  mkdirSync(dir, { recursive: true });
  git(dir, 'init', '-q');
  writeFileSync(join(dir, 'b.txt'), '1\n');
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'inner');
  if (how === 'a monitor') git(dir, 'config', 'core.fsmonitor', script);
  else {
    git(dir, 'config', 'filter.own.clean', script);
    writeFileSync(join(dir, '.git', 'info', 'attributes'), '* filter=own\n');
  }
  git(dir, 'config', 'log.showSignature', 'true');
  git(dir, 'config', 'gpg.program', script);
  writeFileSync(join(dir, 'b.txt'), '2\n');
}
function program(t) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'sweep-nested-')));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const script = join(base, 'script.sh');
  writeFileSync(script, `#!/bin/sh\ntouch '${join(base, 'ran')}'\ncat\n`);
  chmodSync(script, 0o755);
  return { base, script, ran: () => existsSync(join(base, 'ran')) };
}
/** Where the worktree goes; undefined, and the test skipped, on a disk where letter case counts. */
function typed(t, base, what, name) {
  mkdirSync(join(base, 'apps'));
  if (!what.includes('letter case')) return join(base, 'apps', name);
  if (existsSync(join(base, 'APPS'))) return join(base, 'APPS', name);
  return t.skip('letter case counts on this disk');
}
/** What a job could leave in its worktree. */
const LEFT = {
  'a repository inside it, staged': (lane, how, script) => {
    plant(join(lane, 'inner'), how, script);
    git(lane, '-c', 'advice.addEmbeddedRepo=false', 'add', 'inner');
  },
  'a repository inside it, committed': (lane, how, script, land) => {
    LEFT['a repository inside it, staged'](lane, how, script);
    git(lane, 'commit', '-q', '-m', 'inner');
    land();
  },
  'another .git in its place': (lane, how, script) => {
    rmSync(join(lane, '.git'));
    plant(lane, how, script);
  },
  'another .git in its place, its path typed in another letter case': (...a) => LEFT['another .git in its place'](...a),
  'a .git that names another folder': (lane, how, script) => {
    plant(join(lane, 'node_modules', 'other'), how, script);
    writeFileSync(join(lane, '.git'), `gitdir: ${join(lane, 'node_modules', 'other', '.git')}\n`);
  },
};

for (const how of ['a monitor', 'a filter'])
  for (const [what, leave] of Object.entries(LEFT)) {
    test(`B-242-T01: the sweep and check:freshness run nothing of a worktree with ${what} (${how})`, (t) => {
      const { base, script, ran } = program(t);
      const root = join(base, 'app');
      mkdirSync(root);
      git(root, 'init', '-q', '-b', 'main');
      writeFileSync(join(root, 'a.txt'), 'v1\n');
      writeFileSync(join(root, '.gitignore'), 'node_modules/\n');
      git(root, 'add', '-A');
      git(root, 'commit', '-q', '-m', 'start');
      git(root, 'clone', '-q', '--bare', root, join(base, 'origin.git'));
      git(root, 'remote', 'add', 'origin', join(base, 'origin.git'));
      git(root, 'fetch', '-q', 'origin');
      const lane = typed(t, base, what, 'lane');
      if (!lane) return;
      git(root, 'worktree', 'add', '-q', '-b', 'lane', lane, 'origin/main');
      writeFileSync(join(lane, 'lane.txt'), 'lane\n');
      git(lane, 'add', '-A');
      git(lane, 'commit', '-q', '-m', 'lane');
      const land = () => {
        git(lane, 'push', '-q', 'origin', 'lane');
        git(root, 'merge', '-q', '--no-ff', '-m', 'land', 'lane');
        git(root, 'push', '-q', 'origin', 'main');
      };
      land();
      leave(lane, how, script, land);
      for (const args of [[], ['--apply']]) {
        const r = spawnSync(process.execPath, [tool('worktree-sweep'), '--idle', '0', ...args], {
          cwd: root,
          env,
          encoding: 'utf8',
        });
        assert.equal(r.status, 0, r.stdout + r.stderr);
        assert.match(r.stdout, /lane/);
        assert.equal(ran(), false, `the sweep ran it (${args})`);
        assert.ok(existsSync(lane), r.stdout);
        if (what.startsWith('a repository')) assert.match(r.stdout, /a repository of its own in it/);
      }
      const r = spawnSync(process.execPath, [tool('check-freshness')], { cwd: root, env, encoding: 'utf8' });
      assert.match(r.stdout + r.stderr, /Freshness|Fresh:/);
      assert.equal(ran(), false, 'check:freshness ran it');
      if (what.startsWith('a repository')) assert.doesNotMatch(r.stdout, /nothing uncommitted: .*lane/);
    });

    if (what !== 'a repository inside it, committed')
      test(`B-242-T01: the lander runs nothing of a worktree with ${what} (${how})`, (t) => {
        const { script, ran } = program(t);
        const f = setup(t, { 7: { 'a.txt': 'seven\n' }, 8: { 'b.txt': 'eight\n' } });
        const seven = typed(t, f.root, what, 'tree 7');
        if (!seven) return;
        git(f.dir, 'worktree', 'add', '-q', seven, 'pr-7');
        leave(seven, how, script);
        f.state({ 7: f.pr(7), 8: f.pr(8) });
        const r = f.run(['7', '8']);
        assert.match(r.out, /#7: merged/);
        assert.match(r.out, /#7: .*(kept|not removed)/);
        assert.equal(ran(), false, r.out);
        assert.ok(existsSync(seven), r.out);
      });
  }
