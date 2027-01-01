// F-173-T44 (owner, 2026-12-30: "still using out of nerv folders", then "alert and stop if outside?"): a document, a
// drawing or a picture that the owner is given stands in NERV or in its project. The guard refuses to save one outside
// the repositories of the solution and the private folder, and stops an answer that points to one. Everything here is
// invented, the home folder too. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { commit, core, env, git, guard, write } from './guard-fixture.mjs';

/** An invented home: the project Shop, its solution sibling Other, a private folder, a folder outside, a temp folder. */
function home(t, settings = { guard: { repositories: ['../Other'], privateFolder: '../../private' } }) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'harness inside ')));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const shop = join(dir, 'Projects/Shop'),
    temp = join(dir, 'temp');
  write(dir, {
    'Projects/Shop/.harness.json': typeof settings === 'string' ? settings : JSON.stringify(settings),
    'Projects/Other/.harness.json': '{}',
    'private/.keep': '',
    'Elsewhere/.keep': '',
    'temp/.keep': '',
  });
  for (const f of ['guard.mjs', 'shell-words.mjs', 'heavy.mjs', 'out-of-sight.mjs', 'own-notes.mjs', 'inside-only.mjs'])
    if (existsSync(join(core, f))) cpSync(join(core, f), join(shop, 'tools', f));
  const extra = { ...env, HOME: dir, TMPDIR: temp };
  const say = (tool_name, tool_input) =>
    guard(shop, ['claude'], JSON.stringify({ tool_name, tool_input, cwd: shop }), extra);
  const save = (file, content = 'x') => say('Write', { file_path: file, content });
  // the end of an answer: the transcript holds what the owner said, what was answered, and the stops so far
  let n = 0;
  const transcript = (...lines) => {
    const file = join(dir, `session-${n++}.jsonl`);
    writeFileSync(file, `${lines.map((l) => JSON.stringify(l)).join('\n')}\n`);
    return file;
  };
  const owner = (text) => ({ type: 'user', message: { role: 'user', content: text } });
  const answer = (text) => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text }] } });
  const stop = (file, active = false) =>
    guard(shop, ['claude-stop'], JSON.stringify({ transcript_path: file, stop_hook_active: active }), extra);
  const make = (file) => {
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, 'x');
    return file;
  };
  return { dir, shop, temp, save, say, transcript, owner, answer, stop, make };
}

test('saving a document, a drawing or a picture outside the solution is refused, naming the right place', (t) => {
  const { dir, save } = home(t);
  for (const file of ['Elsewhere/plan.md', 'Elsewhere/shot.png', 'Elsewhere/flow.svg', 'Elsewhere/spec.pdf']) {
    const r = save(join(dir, file));
    assert.equal(r.code, 2, `${file}: ${r.out}`);
    assert.match(r.out, /docs\/design\/<record>\//);
    assert.match(r.out, /docs\/decisions\//);
    assert.match(r.out, /private folder/);
    assert.match(r.out, /HARNESS_GUARD_ALLOW=inside-only/);
  }
});

test('the project, the repositories of the solution and the private folder are inside', (t) => {
  const { dir, shop, save } = home(t);
  for (const file of [
    join(shop, 'docs/design/F-1/mock.png'),
    join(shop, 'docs/decisions/prices.md'),
    join(dir, 'Projects/Other/docs/plan.md'),
    join(dir, 'private/notes.md'),
    join(dir, 'Elsewhere/script.mjs'), // not a document
  ])
    assert.equal(save(file).code, 0, file);
});

test('without the settings the rule covers the project alone', (t) => {
  const { dir, shop, save } = home(t, {});
  assert.equal(save(join(shop, 'docs/a.md')).code, 0);
  assert.equal(save(join(dir, 'Projects/Other/docs/a.md')).code, 2);
  assert.equal(save(join(dir, 'private/a.md')).code, 2);
});

test('a throwaway file stays allowed in the temporary folder', (t) => {
  const { temp, save, say } = home(t);
  assert.equal(save(join(temp, 'trial.png')).code, 0);
  assert.equal(say('Bash', { command: `printf x > "${join(temp, 'trial.md')}"` }).code, 0);
});

test('a command that saves a document outside is refused too', (t) => {
  const { dir, say } = home(t);
  const r = say('Bash', { command: `cp trial.png "${join(dir, 'Elsewhere/shot.png')}"` });
  assert.equal(r.code, 2, r.out);
  assert.match(r.out, /inside-only|docs\/design/);
});

test('the guard says it cannot tell, and lets the work go on, when the settings cannot be read', (t) => {
  const { dir, save } = home(t, '{ not json');
  const r = save(join(dir, 'Elsewhere/plan.md'));
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /cannot tell/);
});

test('an answer that names a file outside by its path is stopped once, and goes out when the file is moved', (t) => {
  const { dir, shop, make, transcript, owner, answer, stop } = home(t);
  const file = make(join(dir, 'Elsewhere/shot.png'));
  const said = [owner('show me'), answer(`The picture is at ${file}.`)];
  const r = stop(transcript(...said));
  assert.equal(r.code, 2, r.out);
  assert.match(r.out, new RegExp(file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(r.out, /docs\/design\/<record>\//);
  // the file moves into the project, and the answer names it there
  const inside = make(join(shop, 'docs/design/F-1/shot.png'));
  assert.equal(stop(transcript(owner('show me'), answer(`It is at ${inside}.`))).code, 0);
});

test('an answer is never stopped twice for the same file', (t) => {
  const { dir, make, transcript, owner, answer, stop } = home(t);
  const file = make(join(dir, 'Elsewhere/shot.png'));
  const first = stop(transcript(owner('show me'), answer(`See ${file}.`)));
  assert.equal(first.code, 2, first.out);
  // the next answer comes after the stop it caused: the transcript holds its message
  const again = transcript(
    owner('show me'),
    answer(`See ${file}.`),
    owner(`Stop hook feedback: ${first.out}`),
    answer(`Still ${file}.`),
  );
  assert.equal(stop(again).code, 0);
  assert.equal(stop(transcript(owner('x'), answer(`See ${file}.`)), true).code, 0);
});

test('a file in the temporary folder is a finding once an answer points to it, never when the owner named it', (t) => {
  const { temp, make, transcript, owner, answer, stop } = home(t);
  const mine = make(join(temp, 'trial.png')),
    theirs = make(join(temp, 'from-owner.md'));
  assert.equal(stop(transcript(owner('hi'), answer(`Here: ${mine}`))).code, 2);
  assert.equal(stop(transcript(owner(`please read ${theirs}`), answer(`I read ${theirs}.`))).code, 0);
});

test('a path that is not a document, does not exist or is inside is no finding', (t) => {
  const { dir, shop, make, transcript, owner, answer, stop } = home(t);
  const script = make(join(dir, 'Elsewhere/run.mjs')),
    inside = make(join(shop, 'docs/a.md'));
  const gone = join(dir, 'Elsewhere/gone.png');
  for (const text of [`See ${script}`, `See ${inside}`, `See ${gone}`])
    assert.equal(stop(transcript(owner('?'), answer(text))).code, 0, text);
});

test('the guard says it cannot tell, and lets the answer go, when it cannot read the transcript', (t) => {
  const { dir, stop } = home(t);
  const r = stop(join(dir, 'missing.jsonl'));
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /cannot tell/);
});

// ------------------------------------------------------------------------------------- a wrong value in the settings
const WRONG = [5, true, { a: '../Other' }, [null], [5], [['../Other']], [' ']];

test('a wrong value in the settings is told, and every refusal of the call stands', (t) => {
  for (const [key, values] of [
    ['repositories', WRONG],
    ['privateFolder', [5, true, { a: 1 }, ['../../private'], ' ']],
  ])
    for (const value of values) {
      const { dir, say } = home(t, { guard: { [key]: value } });
      const file = join(dir, 'Elsewhere/shot.png'),
        about = `${key}: ${JSON.stringify(value)}`;
      const r = say('Bash', { command: `cp trial.png "${file}" && git push --force origin work` });
      assert.equal(r.code, 2, `${about}: ${r.out}`);
      assert.ok(r.out.includes(`the document ${file} is outside`), `${about}: ${r.out}`);
      assert.match(r.out, /HARNESS_GUARD_ALLOW=force-push/, about);
      assert.match(r.out, new RegExp(`"guard\\.${key}" in \\.harness\\.json`), about);
    }
});

test('a wrong value takes nothing from the right ones beside it', (t) => {
  const { dir, shop, save } = home(t, { guard: { repositories: [null, '../Other'], privateFolder: 5 } });
  for (const file of [join(shop, 'docs/a.md'), join(dir, 'Projects/Other/docs/a.md')]) {
    const r = save(file);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /"guard\.repositories".*"guard\.privateFolder"/s);
  }
  assert.equal(save(join(dir, 'private/a.md')).code, 2);
});

test('a single text in guard.repositories is one folder', (t) => {
  const { dir, save } = home(t, { guard: { repositories: '../Other' } });
  const r = save(join(dir, 'Projects/Other/docs/a.md'));
  assert.equal(r.code, 0, r.out);
  assert.equal(r.out, '');
  assert.equal(save(join(dir, 'Elsewhere/a.md')).code, 2);
});

test('with a wrong value the Stop hook tells it and still stops an answer that points outside', (t) => {
  for (const guard of [{ repositories: 5 }, { repositories: [null] }, { privateFolder: {} }]) {
    const { dir, shop, make, transcript, owner, answer, stop } = home(t, { guard });
    const file = make(join(dir, 'Elsewhere/shot.png')),
      mine = make(join(shop, 'docs/a.md'));
    const r = stop(transcript(owner('show me'), answer(`See ${file}.`)));
    assert.equal(r.code, 2, r.out);
    assert.ok(r.out.includes(file), r.out);
    assert.match(r.out, /"guard\.(?:repositories|privateFolder)" in \.harness\.json/);
    assert.equal(stop(transcript(owner('show me'), answer(`See ${mine}.`))).code, 0);
  }
});

test('a wrong value in guard.fixedFolders is told, and the folders beside it stay fixed', (t) => {
  for (const fixedFolders of [5, {}, [null, '../Live'], [5, '../Live']]) {
    const { dir, shop, say } = home(t, { guard: { fixedFolders } });
    const live = join(dir, 'Projects/Live/run.mjs');
    const r = say('Write', { file_path: live, content: 'x' });
    assert.equal(r.code, Array.isArray(fixedFolders) ? 2 : 0, r.out);
    assert.match(r.out, /"guard\.fixedFolders" in \.harness\.json/);
    const push = say('Bash', { command: 'git commit -m x && git push --force origin work' });
    assert.equal(push.code, 2, push.out);
    assert.match(push.out, /HARNESS_GUARD_ALLOW=force-push/);
    assert.equal(say('Write', { file_path: join(shop, 'src/a.mjs'), content: 'x' }).code, 0);
  }
});

// ----------------------------------------------------------------------------------- the other temporary folder of a Mac
const mac = { skip: process.platform !== 'darwin' && 'only a Mac has /tmp beside its own TMPDIR' };

test('on a Mac /tmp and /private/tmp are temporary too: a trial may be saved there', mac, (t) => {
  const { save, say } = home(t);
  for (const folder of ['/tmp', '/private/tmp']) {
    const file = join(folder, 'harness-invented/trial.png'); // never written: the guard only judges the call
    assert.equal(save(file).code, 0, file);
    assert.equal(say('Bash', { command: `cp trial.png ${file}` }).code, 0, file);
  }
});

// ------------------------------------------------------------------- a repository beside the project (F-174-T07)
/** The project Shop as a Git repository with a worktree Shop.worktrees/lane: the guard asked from either. */
function withWorktree(t, settings) {
  const h = home(t, settings);
  git(h.shop, 'init', '-q', '-b', 'main');
  commit(h.shop, 'start');
  const lane = join(h.dir, 'Projects/Shop.worktrees/lane');
  git(h.shop, 'worktree', 'add', '-q', '-b', 'lane', lane);
  const extra = { ...env, HOME: h.dir, TMPDIR: h.temp, CLAUDE_CONFIG_DIR: join(h.dir, '.claude') };
  const saveFrom = (root, file) =>
    guard(
      root,
      ['claude'],
      JSON.stringify({ tool_name: 'Write', tool_input: { file_path: file, content: 'x' }, cwd: root }),
      extra,
    );
  return { ...h, lane, saveFrom };
}

test('F-174-T07: a path of guard.repositories means the same folder from the main checkout and from a worktree', (t) => {
  const { dir, shop, lane, saveFrom } = withWorktree(t, { guard: { repositories: ['../Other'] } });
  for (const root of [shop, lane]) {
    const ok = saveFrom(root, join(dir, 'Projects/Other/docs/a.md'));
    assert.equal(ok.code, 0, `${root}: ${ok.out}`);
    assert.equal(saveFrom(root, join(dir, 'Elsewhere/a.md')).code, 2, root);
    assert.equal(saveFrom(root, join(dir, 'Projects/Shop.worktrees/Other/a.md')).code, 2, root);
  }
});

test('F-174-T07: a path that opens the folder above all projects is refused and told', (t) => {
  const { dir, shop, lane, saveFrom } = withWorktree(t, { guard: { repositories: ['..', '../Other'] } });
  for (const root of [shop, lane]) {
    const r = saveFrom(root, join(dir, 'Projects/Stray/a.md'));
    assert.equal(r.code, 2, `${root}: ${r.out}`);
    assert.match(r.out, /"guard\.repositories" in \.harness\.json/);
    assert.equal(saveFrom(root, join(dir, 'Projects/Other/a.md')).code, 0, root);
  }
});

test('F-174-T07: the help for a wrong value never advises the folder that is refused', (t) => {
  const { dir, save } = home(t, { guard: { repositories: 5 } });
  const r = save(join(dir, 'Elsewhere/a.md'));
  assert.equal(r.code, 2, r.out);
  assert.match(r.out, /such as \["\.\.\/Other"\]/);
  assert.doesNotMatch(r.out, /\["\.\."\]/);
});

test('F-174-T07: a path from the home folder is the word of this computer, the same from every working copy', (t) => {
  const { dir, shop, lane, saveFrom } = withWorktree(t, { guard: { repositories: ['~/Projects'] } });
  for (const root of [shop, lane]) {
    assert.equal(saveFrom(root, join(dir, 'Projects/Other/a.md')).code, 0, root);
    assert.equal(saveFrom(root, join(dir, 'Elsewhere/a.md')).code, 2, root);
  }
});

test('on a Mac an answer that points to a file in /tmp is stopped, also when a repository stands there', mac, (t) => {
  const there = realpathSync(mkdtempSync('/tmp/harness-invented-'));
  t.after(() => rmSync(there, { recursive: true, force: true }));
  const { make, transcript, owner, answer, stop } = home(t, { guard: { repositories: [there] } });
  const file = make(join(there, 'docs/shot.png'));
  for (const path of [file, file.replace(/^\/private/, '')]) {
    const r = stop(transcript(owner('show me'), answer(`See ${path}.`)));
    assert.equal(r.code, 2, `${path}: ${r.out}`);
    assert.equal(stop(transcript(owner(`read ${path}`), answer(`I read ${path}.`))).code, 0, path);
  }
});

test('a notebook edited outside the solution is a document too', (t) => {
  const { dir, shop, say } = home(t);
  const edit = (notebook_path) => say('NotebookEdit', { notebook_path, new_source: 'x' });
  const r = edit(join(dir, 'Elsewhere/beds.ipynb'));
  assert.equal(r.code, 2, r.out);
  assert.match(r.out, /HARNESS_GUARD_ALLOW=inside-only/);
  assert.equal(edit(join(shop, 'docs/beds.ipynb')).code, 0);
});
