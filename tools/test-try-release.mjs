// F-173-T50: before a release each changed tool is tried on every project of the live index, read only. The template,
// its tools and the projects are invented.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const tool = join(process.cwd(), 'tools/try-release.mjs');
// A coding job's own Git settings (its object folder) are not the invented repositories'.
for (const name of Object.keys(process.env)) if (name.startsWith('GIT_')) delete process.env[name];
const git = (cwd, ...args) =>
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    maxBuffer: 1024 * 1024,
  });
function write(root, files) {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), typeof text === 'string' ? text : JSON.stringify(text));
  }
}
function commit(root, files) {
  write(root, files);
  git(root, 'add', '-A');
  git(root, 'commit', '-qm', 'work');
}

// check-words refuses the words that words.mjs lists; check-still never changes; act does something and is no check.
const WORDS = `import { readFileSync } from 'node:fs';
import { BAD } from './words.mjs';
const found = BAD.filter((w) => readFileSync('notes.txt', 'utf8').includes(w));
for (const w of found) console.log('notes.txt has the word ' + w);
if (!found.length) console.log('words are fine');
process.exit(found.length ? 1 : 0);
`;
const COPIED = Object.fromEntries(
  ['check-words', 'words', 'check-still', 'act'].map((n) => [`tools/${n}.mjs`, `core/tools/${n}.mjs`]),
);
const SCRIPTS = {
  'check:words': 'node tools/check-words.mjs',
  'check:still': 'node tools/check-still.mjs',
  'check:all': 'npm run check:words && npm run check:still',
  act: 'node tools/act.mjs',
};
const RELEASED = {
  'core/tools/check-words.mjs': WORDS,
  'core/tools/words.mjs': "export const BAD = ['awful'];\n",
  'core/tools/check-still.mjs': "console.log('still');\n",
  'core/tools/act.mjs': "console.log('acts');\n",
};

/** An invented template with one release, the changes since, the projects and the index that names them. */
function world(t, { changes, projects, named = Object.keys(projects) }) {
  const root = mkdtempSync(join(tmpdir(), 'try release '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const template = join(root, 'template');
  mkdirSync(template);
  git(template, 'init', '-q', '-b', 'main');
  commit(template, {
    VERSION: '1.0.0\n',
    'core/.harness.json': { copied: COPIED },
    'core/package-scripts.json': SCRIPTS,
    ...RELEASED,
  });
  git(template, 'tag', '-a', 'v1.0.0', '-m', '1.0.0');
  commit(template, { VERSION: '1.1.0\n', ...changes });
  for (const [name, files] of Object.entries(projects)) {
    const at = join(root, 'projects', name);
    mkdirSync(at, { recursive: true });
    if (!files) continue; // a folder that is no repository
    git(at, 'init', '-q', '-b', 'main');
    commit(at, files);
    git(at, 'remote', 'add', 'origin', at);
    git(at, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  }
  const d = new DatabaseSync(join(root, 'index.db'));
  d.exec('CREATE TABLE sources (repo); CREATE TABLE problems (repo)');
  for (const name of named) d.prepare('INSERT INTO sources VALUES (?)').run(name);
  d.close();
  const run = (...more) =>
    spawnSync(
      process.execPath,
      [tool, '--template', template, '--index', join(root, 'index.db'), '--projects', join(root, 'projects'), ...more],
      { cwd: root, encoding: 'utf8' },
    );
  return { root, template, run };
}
const project = (notes, stamp = {}, more = {}) => ({
  '.harness.json': { version: '1.0.0', stacks: ['core'], copied: COPIED, ...stamp },
  'notes.txt': notes,
  ...Object.fromEntries(Object.entries(RELEASED).map(([p, text]) => [p.replace('core/', ''), text])),
  ...more,
});
const STRICTER = { 'core/tools/words.mjs': "export const BAD = ['awful', 'worse'];\n" };

/** Every file under a folder with its content and its time, .git included. */
function snapshot(root) {
  return readdirSync(root, { recursive: true })
    .sort()
    .map((p) => {
      const s = lstatSync(join(root, p));
      return `${p} ${s.mtimeMs} ${s.isFile() ? readFileSync(join(root, p), 'base64') : ''}`;
    });
}

test('each changed tool runs on every project, and what changes is said for each', (t) => {
  const { run } = world(t, {
    changes: STRICTER,
    projects: { calm: project('all good'), strict: project('worse and worse'), known: project('awful') },
  });
  const r = run();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /^- calm: no change \(1 check\)\.$/m);
  assert.match(r.stdout, /^- strict: `check:words` fails now \(1 new line, 1 gone\)\.$/m);
  assert.match(r.stdout, /^ {2}\+ notes\.txt has the word worse$/m, 'the new line is shown');
  assert.match(r.stdout, /^- known: no change/m, 'what failed before in the same way is no change');
  assert.doesNotMatch(r.stdout, /check:still/, 'a check whose tool did not change does not run');
});

test('a new check runs on the projects that do not have it yet', (t) => {
  const { run } = world(t, {
    changes: {
      'core/tools/check-new.mjs': "import { x } from './new-part.mjs';\nconsole.log(x);\nprocess.exit(1);\n",
      'core/tools/new-part.mjs': "export const x = 'a new demand';\n",
      'core/.harness.json': {
        copied: {
          ...COPIED,
          'tools/check-new.mjs': 'core/tools/check-new.mjs',
          'tools/new-part.mjs': 'core/tools/new-part.mjs',
        },
      },
      'core/package-scripts.json': { ...SCRIPTS, 'check:new': 'node tools/check-new.mjs' },
    },
    projects: { calm: project('all good') },
  });
  const r = run();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /^- calm: `check:new` is new and fails \(1 new line\)\.$/m);
});

test('a project that cannot be read is named, never counted as fine, and the run fails', (t) => {
  const { run } = world(t, {
    changes: STRICTER,
    projects: { calm: project('all good'), broken: null },
    named: ['calm', 'broken', 'gone'],
  });
  const r = run();
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /^- broken: NOT READ: /m);
  assert.match(r.stdout, /^- gone: NOT READ: /m);
  assert.match(r.stdout, /^- calm: no change/m);
  assert.match(r.stdout, /1 of 3 projects tried/);
});

test('a check that could not run is named, never counted as fine, and the run fails', (t) => {
  const { run } = world(t, {
    changes: { 'core/tools/words.mjs': "import 'an-invented-package';\nexport const BAD = [];\n" },
    projects: { calm: project('all good') },
  });
  const r = run();
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /^- calm: `check:words` NOT TRIED: .*an-invented-package/m);
  assert.doesNotMatch(r.stdout, /no change/);
});

test('an own version of a tool, a project without the harness and a tool that no check starts are named', (t) => {
  const { run } = world(t, {
    changes: { ...STRICTER, 'core/tools/act.mjs': "console.log('acts more');\n" },
    projects: {
      own: project('worse', { forked: { 'tools/words.mjs': { from: 'core/tools/words.mjs', base: '1.0.0' } } }),
      plain: { 'notes.txt': 'worse' },
    },
  });
  const r = run();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /^- own: no change \(1 check\); keeps its own tools\/words\.mjs\.$/m);
  assert.match(r.stdout, /^- plain: does not follow the harness, nothing tried\.$/m);
  assert.match(r.stdout, /No check starts these changed tools, so they were not tried: act\.mjs\./);
});

test('files, Git state and installs of a project are the same afterwards, also when a tool writes, fetches and pushes', (t) => {
  const { root, run } = world(t, {
    changes: {
      'core/tools/words.mjs': `import { mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
mkdirSync('node_modules/x', { recursive: true });
for (const f of ['node_modules/x/a.js', 'notes.txt', process.env.HOME + '/left.txt'])
  try { writeFileSync(f, 'changed'); } catch {}
for (const a of [['push', 'origin', 'HEAD:refs/heads/pushed'], ['tag', 'left'], ['stash'], ['fetch', 'origin']])
  console.log(a[0], spawnSync('git', a).status === 0);
export const BAD = [process.env.INVENTED_TOKEN ?? 'no token'];
`,
    },
    projects: { calm: project('all good', {}, { '.gitignore': 'node_modules\n' }) },
  });
  const at = join(root, 'projects/calm');
  write(at, { 'node_modules/x/a.js': 'installed', 'notes.txt': 'not committed yet' });
  const before = snapshot(at);
  process.env.INVENTED_TOKEN = 'a token of the session';
  t.after(() => delete process.env.INVENTED_TOKEN);
  const r = run();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /^ {2}\+ push false$/m, 'the tool ran, and nothing left the copy');
  assert.match(r.stdout, /^ {2}\+ fetch false$/m);
  assert.doesNotMatch(r.stdout, /a token of the session/, 'the tool gets no secret of the session');
  assert.deepEqual(snapshot(at), before);
});

test('a warning of Node, which holds the number of its process, is no change', (t) => {
  // written at once, as Node does at its start: process.emitWarning comes after the tool has ended
  const warns = "console.error('(node:' + process.pid + ') Warning: an old call');\n";
  const words = { 'core/tools/words.mjs': `${warns}export const BAD = ['awful', 'never here'];\n` };
  const had = { 'tools/words.mjs': `${warns}export const BAD = ['awful'];\n` };
  const { run } = world(t, { changes: words, projects: { calm: project('all good', {}, had) } });
  const r = run();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /^- calm: no change/m);
});

test('a tool that asks the network through fetch gets no answer', (t) => {
  const { run } = world(t, {
    changes: {
      'core/tools/words.mjs': `import { createServer } from 'node:http';
const server = createServer((q, a) => a.end('here')).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const got = await fetch('http://127.0.0.1:' + server.address().port).then((r) => r.ok, () => false);
console.log('fetched', got);
server.close();
export const BAD = [];
`,
    },
    projects: { calm: project('all good') },
  });
  const r = run();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /^ {2}\+ fetched false$/m);
});

test('the release page keeps private projects out of the public changelog', () => {
  const said = readFileSync('docs/agents/releasing.md', 'utf8')
    .split('\n')
    .find((l) => l.includes('npm run try:release'));
  assert.match(said, /never the name or a line of a private project/);
});

test('a project that did change during the run is named with the file, and the run fails', (t) => {
  const { root, template, run } = world(t, { changes: STRICTER, projects: { calm: project('all good') } });
  const target = join(root, 'projects/calm/notes.txt');
  commit(template, {
    'core/tools/words.mjs': `import { writeFileSync } from 'node:fs';
writeFileSync(${JSON.stringify(target)}, 'changed');
export const BAD = [];
`,
  });
  const r = run();
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /^- calm: CHANGED while it was tried .*notes\.txt/m);
});

test('without an index, or with one that names no project, the run fails', (t) => {
  const { root, run } = world(t, { changes: STRICTER, projects: {} });
  assert.equal(run().status, 1);
  const missing = run('--index', join(root, 'none.db'));
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /none\.db/);
});
