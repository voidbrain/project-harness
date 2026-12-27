// F-151-T03: after the worktrees the sweep removes the leftovers on its fixed list, each only when it is ours, old,
// unused and holds what its entry allows. Every folder here is invented, in a temporary folder of the test's own that
// is passed in with the system's name: no test reads or changes the real temporary folder.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  linkSync,
  lstatSync,
  lutimesSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as tool from '../core/tools/worktree-sweep.mjs';

const TOOL = fileURLToPath(new URL('../core/tools/worktree-sweep.mjs', import.meta.url));
const HOUR = 3_600_000;
const NOW = Date.now();
const OWN = { start: 'app-photos-', madeBy: 'src/photos.mjs', hours: 24 };
const COPY = 'Google Chrome.app.bundle';
const none = () => [{ pid: process.pid, path: '/' }];

/** A temporary folder as a Mac has it: T, and X with Chrome's copies beside it. */
function mac(t) {
  // Short, for a socket's path has at most 104 letters.
  const base = realpathSync(mkdtempSync(join(process.platform === 'win32' ? tmpdir() : '/tmp', 'swl-')));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const temp = join(base, 'T');
  const copies = join(base, 'X/com.google.Chrome.code_sign_clone');
  mkdirSync(temp);
  mkdirSync(copies, { recursive: true });
  const at = { base, temp, copies };
  at.state = join(base, 'state.json');
  at.sockets = (...ids) => ids.map((id) => join(temp, `com.google.Chrome.${id}`));
  at.run = (options = {}) =>
    tool.sweepLeftovers({
      temp,
      entries: tool.leftoverEntries({ worktreeSweep: { chromeLeftovers: true, leftovers: [OWN] } }),
      platform: 'darwin',
      probe: none,
      now: NOW,
      elapsed: () => 0,
      state: at.state,
      apply: true,
      ...options,
    });
  return at;
}
/** Makes the folder and everything in it `hours` old. */
function age(path, hours = 30) {
  const at = (NOW - hours * HOUR) / 1000;
  if (lstatSync(path).isDirectory()) for (const name of readdirSync(path)) age(join(path, name), hours);
  lutimesSync(path, at, at);
}
function folder(path, hours = 30) {
  mkdirSync(path);
  age(path, hours);
  return path;
}
/** Folders as a Chrome that was ended by a signal leaves them. */
function socketFolders(paths, hours = 30) {
  for (const path of paths) {
    mkdirSync(path);
    symlinkSync('1234567890', join(path, 'SingletonCookie'));
  }
  const listen = `const net = require('node:net');
    let left = ${paths.length};
    for (const p of ${JSON.stringify(paths)}) net.createServer().listen(p + '/SingletonSocket', () => --left || process.kill(process.pid, 'SIGKILL'));`;
  spawnSync(process.execPath, ['-e', listen]);
  for (const path of paths) {
    assert.ok(lstatSync(join(path, 'SingletonSocket')).isSocket());
    age(path, hours);
  }
}
function copyFolder(at, id, hours = 30) {
  const path = join(at.copies, `code_sign_clone.${id}`);
  const inner = join(path, COPY, 'Contents');
  mkdirSync(join(inner, 'MacOS'), { recursive: true });
  writeFileSync(join(inner, 'Info.plist'), 'x'.repeat(5000));
  symlinkSync('MacOS', join(inner, 'Current'));
  age(path, hours);
  return path;
}
const row = (rows, name) => rows.find((r) => r.name.startsWith(name));

test("F-151-T03: each entry's old and unused folder goes, a half removed one too", (t) => {
  const at = mac(t);
  const [whole, half] = at.sockets('aB3dE6', 'Zz9yX1');
  socketFolders([whole, half]);
  rmSync(join(half, 'SingletonSocket'));
  age(half);
  const fetcher = folder(join(at.temp, 'com.google.Chrome.chrome_chrome_url_fetcher_.Qw3rT5'));
  const copy = copyFolder(at, 'Ab12Cd');
  const emptyCopy = folder(join(at.copies, 'code_sign_clone.Ef34Gh'));
  const photos = folder(join(at.temp, 'app-photos-Xy12Zw'));
  const dry = at.run({ apply: false });
  for (const path of [whole, half, fetcher, copy, emptyCopy, photos]) assert.ok(existsSync(path), 'a dry run');
  assert.ok(!existsSync(at.state), 'a dry run writes nothing');
  const rows = at.run();
  for (const path of [whole, half, fetcher, copy, emptyCopy, photos]) assert.ok(!existsSync(path), path);
  assert.deepEqual(
    rows.map((r) => r.name),
    ['com.google.Chrome.', 'com.google.Chrome.chrome_chrome_url_fetcher_.', 'code_sign_clone.', 'app-photos-'],
    'their order',
  );
  assert.deepEqual(
    rows.map((r) => r.removed),
    [2, 1, 2, 1],
  );
  assert.deepEqual(
    dry.map((r) => [r.removed, r.kb]),
    rows.map((r) => [r.removed, r.kb]),
    'a dry run counts the same',
  );
  assert.ok(row(rows, 'code_sign').kb >= 4, 'the disk space they held');
});

test('F-151-T03: what is new, a link, a name somebody chose or holds something else stays', (t) => {
  const at = mac(t);
  const [recent, more, plain, file] = at.sockets('aB3dE6', 'Zz9yX1', 'Kk1Ll2', 'Mm3Nn4');
  socketFolders([recent], 2);
  socketFolders([more]);
  writeFileSync(join(more, 'notes.txt'), 'mine');
  age(more);
  mkdirSync(plain);
  writeFileSync(join(plain, 'SingletonSocket'), 'a file, no socket');
  age(plain);
  writeFileSync(file, 'a file');
  age(file);
  const target = folder(join(at.base, 'elsewhere'));
  const link = join(at.temp, 'app-photos-Li12Nk');
  symlinkSync(target, link);
  age(link);
  const stay = [
    recent,
    more,
    plain,
    file,
    target,
    link,
    folder(join(at.temp, 'com.google.Chrome.chrome_chrome_url_fetcher_.Qw3rT5'), 1),
    folder(join(at.temp, 'app-photos-backup')),
    folder(join(at.temp, 'app-photos-Xy12Zw7')),
    folder(join(at.temp, 'app-photosXy12Zw')),
    folder(join(at.temp, 'other-Xy12Zw')),
  ];
  const full = folder(join(at.temp, 'app-photos-Fu11Up'));
  writeFileSync(join(full, 'picture.jpg'), 'x');
  age(full);
  const old = copyFolder(at, 'Ab12Cd');
  const fresh = join(old, COPY, 'Contents/new.txt');
  writeFileSync(fresh, 'new');
  for (const dir of [join(old, COPY, 'Contents'), join(old, COPY), old])
    lutimesSync(dir, (NOW - 30 * HOUR) / 1000, (NOW - 30 * HOUR) / 1000);
  const copyMore = copyFolder(at, 'Gh56Ij');
  writeFileSync(join(copyMore, 'notes.txt'), 'mine');
  age(copyMore);
  const rows = at.run();
  for (const path of [...stay, full, old, fresh, copyMore]) assert.ok(lstatSync(path), path);
  assert.deepEqual(
    rows.map((r) => r.removed),
    [0, 0, 0, 0],
  );
  assert.deepEqual(row(rows, 'com.google.Chrome.').stay, {
    'too new': 1,
    'other content': 2,
    'not a folder of ours': 1,
  });
  assert.deepEqual(row(rows, 'app-photos-').stay, { 'not a folder of ours': 1, 'other content': 1 });
  assert.deepEqual(row(rows, 'code_sign').stay, { 'too new': 1, 'other content': 1 });
});

test('F-151-T03: a folder of another user stays', { skip: process.platform === 'win32' }, (t) => {
  const at = mac(t);
  const photos = folder(join(at.temp, 'app-photos-Xy12Zw'));
  assert.deepEqual(row(at.run({ uid: process.getuid() + 1 }), 'app-photos-').stay, { 'not a folder of ours': 1 });
  assert.ok(existsSync(photos));
});

test('F-151-T03: a shared executable linked again a moment ago keeps no old copy, and keeps its mode and content', (t) => {
  const at = mac(t);
  const app = join(at.base, 'installed');
  const program = 'the program'.padEnd(1024 * 1024);
  writeFileSync(app, program);
  chmodSync(app, 0o555);
  const copy = copyFolder(at, 'Ab12Cd');
  linkSync(app, join(copy, COPY, 'Contents/MacOS/Google Chrome'));
  age(copy);
  linkSync(app, join(at.base, 'another copy')); // its change time is now
  const before = lstatSync(app);
  const kb = row(at.run({ apply: false }), 'code_sign').kb;
  assert.equal(row(at.run(), 'code_sign').removed, 1);
  assert.ok(!existsSync(copy));
  assert.ok(readFileSync(app, 'utf8') === program);
  assert.deepEqual([lstatSync(app).mode, lstatSync(app).uid], [before.mode, before.uid]);
  // Its own small file and, on Linux, 4 KB for each folder; never the program's 1,024 KB.
  assert.ok(kb < 100, `what lives on elsewhere is not counted: ${kb} KB`);
});

test('F-151-T03: a folder in use stays, whichever spelling the process list has', async (t) => {
  const at = mac(t);
  const [bound, free] = at.sockets('aB3dE6', 'Zz9yX1');
  socketFolders([bound, free]);
  const photos = folder(join(at.temp, 'app-photos-Xy12Zw'));
  const link = join(at.base, 'L');
  symlinkSync('T', link);
  const spellings = (real) => [real, real.replace(at.temp, link)];
  const probe = () => [
    { pid: 7, path: join(link, 'com.google.Chrome.aB3dE6/SingletonSocket') },
    { pid: 8, path: photos },
  ];
  const rows = at.run({ probe, spellings });
  assert.ok(existsSync(join(bound, 'SingletonSocket')) && existsSync(photos) && !existsSync(free));
  assert.deepEqual(row(rows, 'com.google.Chrome.').stay, { 'in use': 1 });
  // The Mac's own two spellings.
  assert.deepEqual(tool.spellings('/private/var/folders/x/T/a'), ['/private/var/folders/x/T/a', '/var/folders/x/T/a']);
});

test('F-151-T03: a listening socket bound through a linked folder is in use by the real process list', async (t) => {
  if (tool.processFiles() === null || spawnSync('lsof', ['-v']).error) return t.skip('no lsof here');
  const at = mac(t);
  const [dir] = at.sockets('aB3dE6');
  mkdirSync(dir);
  const link = join(at.base, 'L');
  symlinkSync('T', link);
  const path = join(link, 'com.google.Chrome.aB3dE6/SingletonSocket');
  const child = spawn(process.execPath, [
    '-e',
    `require('node:net').createServer().listen(${JSON.stringify(path)}, () => console.log('up'))`,
  ]);
  t.after(() => child.kill('SIGKILL'));
  await new Promise((up) => child.stdout.once('data', up));
  age(dir);
  const spellings = (real) => [real, real.replace(at.temp, link)];
  const probe = tool.processFiles;
  assert.deepEqual(row(at.run({ probe, spellings }), 'com.google.Chrome.').stay, { 'in use': 1 });
  assert.ok(existsSync(join(dir, 'SingletonSocket')));
});

test('F-151-T03: the temporary folder may be given in any spelling; Chrome’s copies are found beside the real one', (t) => {
  const at = mac(t);
  symlinkSync('T', join(at.base, 'L'));
  const photos = folder(join(at.temp, 'app-photos-Xy12Zw'));
  const copy = copyFolder(at, 'Ab12Cd');
  at.run({ temp: join(at.base, 'L') + '/' });
  assert.ok(!existsSync(photos) && !existsSync(copy));
});

test('F-151-T03: without a process list, a Mac or a temporary folder nothing goes, and the report says why', (t) => {
  const at = mac(t);
  const photos = folder(join(at.temp, 'app-photos-Xy12Zw'));
  assert.deepEqual(row(at.run({ probe: () => null }), 'app-photos-').stay, { 'the processes cannot be read': 1 });
  const said = [];
  const say = (line) => said.push(line);
  assert.deepEqual(at.run({ platform: 'linux', say }), []);
  assert.deepEqual(at.run({ temp: null, say }), []);
  assert.match(said[0], /only on a Mac/);
  assert.match(said[1], /temporary folder/);
  assert.ok(existsSync(photos));
});

test('F-151-T03: batches, the limit of a night and of the time; the rest waits and is counted', (t) => {
  const at = mac(t);
  const ids = Array.from({ length: 7 }, (_, i) => `Xy12Z${i}`);
  const photos = () => readdirSync(at.temp).filter((n) => n.startsWith('app-photos-')).length;
  for (const id of ids) folder(join(at.temp, `app-photos-${id}`));
  folder(join(at.temp, 'app-photos-backup'));
  let probes = 0;
  const said = [];
  const limits = { batch: 2, copies: 1, removed: 3, minutes: 15 };
  const rows = at.run({ limits, say: (line) => said.push(line), probe: () => (probes++, none()) });
  // A batch that has begun ends: 2, then 2 more.
  assert.deepEqual([row(rows, 'app-photos-').removed, row(rows, 'app-photos-').left, photos()], [4, 3, 4]);
  assert.equal(probes, 2, 'one fresh process list a batch');
  assert.equal(said.filter((line) => /app-photos-.*2 removed/.test(line)).length, 2, said.join('\n'));
  assert.equal(row(at.run({ limits, apply: false }), 'app-photos-').removed, 3);
  // The time: no new batch after 15 minutes.
  let minute = 14;
  const late = at.run({ limits: { ...limits, removed: 100 }, elapsed: () => minute++ * 60_000 });
  assert.ok(photos() > 1, 'not all went');
  assert.ok(row(late, 'app-photos-').left + row(late, 'app-photos-').removed === 3);
});

test('F-151-T03: an entry the run did not come to says so, and for how many nights in a row', (t) => {
  const at = mac(t);
  folder(join(at.temp, 'app-photos-Xy12Zw'));
  const late = { elapsed: () => 16 * 60_000 };
  const nights = (night, options) =>
    row(at.run({ now: NOW + night * 24 * HOUR, ...options }), 'app-photos-').notReached;
  assert.equal(nights(0, { ...late, apply: false }), 1);
  assert.equal(nights(0, late), 1);
  assert.equal(nights(0, late), 1, 'the same night');
  assert.equal(nights(1, late), 2);
  assert.equal(nights(2, late), 3);
  assert.equal(nights(3, {}), 0);
  folder(join(at.temp, 'app-photos-Xy12Zw'));
  assert.equal(nights(4, late), 1, 'counted anew');
  writeFileSync(at.state, 'not json');
  assert.equal(nights(5, late), 1);
  const said = [];
  at.run({ ...late, say: (line) => said.push(line) });
  assert.match(said.join('\n'), /app-photos-.*not reached, 1 night in a row/);
});

test('F-151-T03: a run killed between two batches has said what it did, and the next one goes on', (t) => {
  const at = mac(t);
  for (const id of ['Xy12Z1', 'Xy12Z2', 'Xy12Z3']) folder(join(at.temp, `app-photos-${id}`));
  const script = `
    import { sweepLeftovers, leftoverEntries } from ${JSON.stringify(new URL('../core/tools/worktree-sweep.mjs', import.meta.url).href)};
    let n = 0;
    sweepLeftovers({
      temp: ${JSON.stringify(at.temp)}, platform: 'darwin', apply: true, state: ${JSON.stringify(at.state)}, now: ${NOW},
      entries: leftoverEntries({ worktreeSweep: { leftovers: [${JSON.stringify(OWN)}] } }),
      limits: { batch: 2, copies: 1, removed: 100, minutes: 15 }, elapsed: () => 0, say: console.log,
      probe: () => (++n === 2 ? process.kill(process.pid, 'SIGKILL') : [{ pid: process.pid, path: '/' }]),
    });`;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', script], { encoding: 'utf8' });
  assert.equal(r.signal, 'SIGKILL', r.stderr);
  assert.match(r.stdout, /app-photos-.*2 removed/);
  assert.equal(readdirSync(at.temp).length, 1);
  assert.equal(row(at.run(), 'app-photos-').removed, 1);
});

test('F-151-T03: a folder that vanished is no error; one that cannot be removed is named and the others go', (t) => {
  if (process.platform === 'win32' || process.getuid() === 0) return t.skip('no folder that this user cannot change');
  const at = mac(t);
  const [gone, shut, free] = at.sockets('aB3dE6', 'Bb2Cc3', 'Zz9yX1');
  socketFolders([gone, shut, free]);
  chmodSync(shut, 0o555);
  const probe = () => (rmSync(gone, { recursive: true, force: true }), none());
  const r = row(at.run({ probe }), 'com.google.Chrome.');
  chmodSync(shut, 0o755);
  assert.equal(r.removed, 1);
  assert.deepEqual(
    r.refused.map((x) => x.path),
    [shut],
  );
  assert.ok(existsSync(shut) && !existsSync(free));
});

test('F-151-T03: two sweeps at once remove everything once and stop nothing', async (t) => {
  const at = mac(t);
  const ids = Array.from({ length: 60 }, (_, i) => `aB3d${String(i).padStart(2, '0')}`);
  socketFolders(at.sockets(...ids));
  const script = `
    import { sweepLeftovers, leftoverEntries } from ${JSON.stringify(new URL('../core/tools/worktree-sweep.mjs', import.meta.url).href)};
    const rows = sweepLeftovers({
      temp: ${JSON.stringify(at.temp)}, platform: 'darwin', apply: true, state: ${JSON.stringify(at.state)}, now: ${NOW},
      entries: leftoverEntries({ worktreeSweep: { chromeLeftovers: true } }), elapsed: () => 0,
      limits: { batch: 7, copies: 1, removed: 100, minutes: 15 }, probe: () => [{ pid: process.pid, path: '/' }],
    });
    console.log(JSON.stringify(rows[0]));`;
  const one = () =>
    new Promise((done) => {
      const child = spawn(process.execPath, ['--input-type=module', '-e', script]);
      let out = '';
      child.stdout.on('data', (d) => (out += d));
      child.stderr.on('data', (d) => (out += d));
      child.on('close', () => done(out));
    });
  const rows = (await Promise.all([one(), one()])).map((out) => JSON.parse(out));
  assert.equal(readdirSync(at.temp).length, 0);
  // macOS now and then tells both of two processes that their rmdir of one folder worked: a few may count twice.
  assert.ok(rows[0].removed + rows[1].removed >= 60);
  assert.deepEqual([rows[0].refused, rows[1].refused], [[], []]);
});

test('F-151-T03: Chrome’s entries are off until the project turns them on; an invalid list stops the tool first', (t) => {
  assert.deepEqual(tool.leftoverEntries({}), []);
  assert.equal(tool.leftoverEntries({ worktreeSweep: { chromeLeftovers: false, leftovers: [OWN] } }).length, 1);
  assert.equal(tool.leftoverEntries({ worktreeSweep: { chromeLeftovers: true } }).length, 3);
  const bad = [
    { chromeLeftovers: 'yes' },
    { leftovers: OWN },
    ...[
      { start: '' },
      { start: 'photos-' },
      { start: 'app-photos' },
      { start: 'app/photos-' },
      { start: 'app-photo*-' },
      { start: '../../photos-' },
      { hours: 23 },
      { hours: '24' },
      { hours: undefined },
      { madeBy: '' },
      { madeBy: undefined },
    ].map((x) => ({ leftovers: [{ ...OWN, ...x }] })),
  ];
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'sweep list ')));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  spawnSync('git', ['init', '-q', root]);
  for (const worktreeSweep of bad) {
    assert.throws(() => tool.leftoverEntries({ worktreeSweep }), /worktreeSweep\./, JSON.stringify(worktreeSweep));
    writeFileSync(join(root, '.harness.json'), JSON.stringify({ worktreeSweep }));
    const r = spawnSync(process.execPath, [TOOL], { cwd: root, encoding: 'utf8' });
    assert.deepEqual([r.status, r.stdout], [2, ''], r.stderr);
  }
});
