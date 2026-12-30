// F-173-T50: before a release, try each changed tool on every project of the live index, read only (docs/agents/releasing.md).
//   node tools/try-release.mjs --index <backlog-index file> --projects <folder of the checkouts> [--since vX.Y.Z]
// Of each project it copies origin/main, as last fetched, into a temporary folder. There it runs the template's
// `check:*` scripts that a change since the last release reaches (the tool itself, or a file of the template it names):
// once with the project's own tools, once after copying in what the project would copy. It prints what changes, for the
// release notes. The copy has no secrets of the session and no home folder, Git can reach nothing from it, fetch
// is refused, and npm and curl are sent to a proxy that does not exist. That is no wall: a tool that opens a socket by
// itself is not stopped.
// Exit 1: a project or a check could not be read or tried, or a project's folder is not the same afterwards.
import { execFile, execFileSync, spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const MINUTES = 5; // a check that takes longer was not tried
const BESIDE = 4; // projects tried at the same time
const { values: args } = parseArgs({
  options: {
    index: { type: 'string' },
    projects: { type: 'string' },
    since: { type: 'string' },
    template: { type: 'string', default: fileURLToPath(new URL('..', import.meta.url)) },
  },
});
const stop = (why) => {
  console.error(`try-release: ${why}`);
  process.exit(1);
};
if (!args.index || !args.projects)
  stop('name the live index and the folder of the checkouts: --index <file> --projects <folder>');
const template = resolve(args.template);
const json = (file) => JSON.parse(readFileSync(file, 'utf8'));

const temp = mkdtempSync(join(tmpdir(), 'try-release-'));
process.on('exit', () => rmSync(temp, { recursive: true, force: true }));
// Everything a tool or Git gets from this session: nothing of the owner's (home, tokens, Git settings) is in it.
const env = {
  PATH: process.env.PATH,
  HOME: temp,
  TMPDIR: temp,
  HARNESS_HOME: join(temp, 'no-template'), // the release is not tagged yet: nothing to compare with
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_OPTIONAL_LOCKS: '0',
};
const ALONE = {
  GIT_ALLOW_PROTOCOL: 'none',
  HTTPS_PROXY: 'http://127.0.0.1:9',
  HTTP_PROXY: 'http://127.0.0.1:9',
  // Node's own fetch reads the two above only from 22.21 on, and says so: here it is refused in every version
  NODE_OPTIONS: `--import=data:text/javascript,${encodeURIComponent(
    "globalThis.fetch = () => Promise.reject(new Error('no network in a try-out'));",
  ).replaceAll("'", '%27')}`,
};
const git = (cwd, ...a) =>
  execFileSync('git', a, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 256 * 1024 ** 2 });

/** The names of the projects in the live index, also of those it could not read. */
async function projectsOf(index) {
  if (!existsSync(index)) stop(`there is no live index at ${index}`);
  const { DatabaseSync } = await import('node:sqlite');
  try {
    const d = new DatabaseSync(index, { readOnly: true });
    const rows = d.prepare('SELECT repo FROM sources UNION SELECT repo FROM problems ORDER BY repo').all();
    d.close();
    return rows.map((r) => r.repo);
  } catch (e) {
    return stop(`the live index at ${index} cannot be read (${e.message})`);
  }
}

/** The template's check scripts that a change since the release reaches, and the changed tools no check starts. */
function changedChecks(since) {
  const folders = readdirSync(template).filter((d) => existsSync(join(template, d, 'package-scripts.json')));
  const files = new Map();
  for (const d of folders)
    if (existsSync(join(template, d, 'tools')))
      for (const f of readdirSync(join(template, d, 'tools'))) files.set(f, `${d}/tools/${f}`);
  const changed = new Set(git(template, 'diff', '--name-only', since).split('\n'));
  // what a tool reads of the template's tools: each of their names that stands in quotes in its text
  const reached = (file, seen = new Set()) => {
    if (seen.has(file)) return seen;
    seen.add(file);
    if (file.endsWith('.mjs'))
      for (const [name] of readFileSync(join(template, files.get(file)), 'utf8').matchAll(
        /[\w.-]+\.(?:mjs|json)(?=['"`])/g,
      ))
        if (files.has(name)) reached(name, seen);
    return seen;
  };
  const checks = new Map();
  const tried = new Set();
  for (const d of folders)
    for (const [name, command] of Object.entries(json(join(template, d, 'package-scripts.json')))) {
      const [, file, rest] = /^node tools\/([\w.-]+)((?: [\w=-]+)*)$/.exec(command) ?? [];
      if (!name.startsWith('check:') || !files.has(file)) continue;
      const hit = [...reached(file)].filter((f) => changed.has(files.get(f)));
      const stacks = [...(checks.get(name)?.stacks ?? []), d];
      if (hit.length) checks.set(name, { file, args: rest.split(' ').filter(Boolean), stacks });
      for (const f of hit) tried.add(f);
    }
  const untried = [...files].filter(([f, path]) => changed.has(path) && !tried.has(f)).map(([f]) => f);
  return { checks, untried };
}

/** Every file of a folder with its size and time; the worktrees of other sessions are not the project's own state. */
function state(root) {
  const seen = new Map();
  const walk = (dir) => {
    for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
      const path = join(dir, e.name);
      if (['.claude/worktrees', '.git/worktrees'].includes(path)) continue;
      const s = lstatSync(join(root, path), { throwIfNoEntry: false });
      if (!s) continue; // gone since the folder was listed
      seen.set(path, `${s.mtimeMs} ${s.size} ${s.mode}`);
      if (e.isDirectory()) walk(path);
    }
  };
  walk('.');
  return seen;
}

/** The checkout of a project: the folder with its name, whatever the capitals. */
function checkoutOf(folder, name) {
  const found = readdirSync(folder).find((f) => f.toLowerCase() === name.toLowerCase());
  if (!found) throw Error(`no folder of that name in ${folder}`);
  if (!existsSync(join(folder, found, '.git'))) throw Error('its folder is no Git repository');
  return join(folder, found);
}

/** The project's origin/main in a repository of its own; links are plain files, so nothing is written through one. */
function copyOf(checkout, name) {
  const copy = join(mkdtempSync(join(temp, 'project-')), name);
  mkdirSync(copy);
  git(copy, 'init', '-q', '-b', 'main');
  git(copy, 'config', 'core.symlinks', 'false');
  const refs = ['+refs/remotes/origin/main:refs/remotes/origin/main', '+refs/tags/*:refs/tags/*'];
  git(copy, 'fetch', '-q', '--no-tags', checkout, ...refs);
  git(copy, 'checkout', '-q', '-B', 'main', 'refs/remotes/origin/main');
  const url = spawnSync('git', ['remote', 'get-url', 'origin'], {
    cwd: checkout,
    env,
    encoding: 'utf8',
    maxBuffer: 1024 ** 2,
  }).stdout.trim();
  if (url) git(copy, 'config', 'remote.origin.url', url); // some tools know their project by it
  return copy;
}

/** What the project does when it takes the release: its copied files, and each tool its stacks receive. */
function takeRelease(copy, stamp) {
  const received = {};
  for (const stack of new Set(['core', ...(stamp.stacks ?? [])]))
    for (const file of ['.harness.json', '.harness.fragment.json'])
      if (existsSync(join(template, stack, file))) Object.assign(received, json(join(template, stack, file)).copied);
  const copied = { ...stamp.copied };
  for (const [path, source] of Object.entries(received)) if (path.startsWith('tools/')) copied[path] = source;
  for (const path of Object.keys(stamp.forked ?? {})) delete copied[path];
  for (const [path, source] of Object.entries(copied)) {
    if (path.split('/').includes('..')) throw Error(`.harness.json copies to ${path}, outside the project`);
    if (existsSync(join(template, source))) {
      mkdirSync(dirname(join(copy, path)), { recursive: true });
      cpSync(join(template, source), join(copy, path));
    } else {
      rmSync(join(copy, path), { force: true });
      delete copied[path];
    }
  }
  const version = readFileSync(join(template, 'VERSION'), 'utf8').trim();
  writeFileSync(join(copy, '.harness.json'), `${JSON.stringify({ ...stamp, version, copied }, null, 2)}\n`);
  git(copy, 'checkout', '-q', '-b', 'take-release');
  git(copy, 'add', '-A');
  const who = ['-c', 'user.name=try-release', '-c', 'user.email=try-release@example.invalid'];
  git(copy, ...who, 'commit', '-q', '--allow-empty', '-m', 'Take the release');
}

/** Runs one check in the copy, with a home of its own that goes afterwards. */
function runOne(copy, command) {
  const home = mkdtempSync(join(dirname(copy), 'home-'));
  const options = {
    cwd: copy,
    env: { ...env, ...ALONE, HOME: home, TMPDIR: home },
    timeout: MINUTES * 60_000,
    maxBuffer: 256 * 1024 ** 2,
  };
  return new Promise((done) => {
    execFile(process.execPath, command, options, (error, stdout, stderr) => {
      rmSync(home, { recursive: true, force: true });
      const text = `${stdout}\n${stderr}`.replaceAll(home, '<home>').replace(/\(node:\d+\)/g, '(node)');
      let why = /Cannot find (?:package|module) '[^']+'/.exec(text)?.[0];
      if (error?.killed) why = `stopped after ${MINUTES} minutes or too much output`;
      else if (error && typeof error.code !== 'number')
        why = `it did not end by itself (${error.signal ?? error.code})`;
      done({ ok: !error, why, text });
    });
  });
}

/** Runs each check in the copy, every one on the same files: null when the project has no such tool. */
async function runAll(copy, checks) {
  const at = git(copy, 'rev-parse', 'HEAD').trim();
  const results = new Map();
  for (const [name, { file, args: more }] of checks) {
    if (!existsSync(join(copy, 'tools', file))) {
      results.set(name, null);
      continue;
    }
    const { ok, why, text } = await runOne(copy, [`tools/${file}`, ...more]);
    const lines = text
      .split('\n')
      .map((l) => l.trim().replace(/\b\d+(?:\.\d+)? ?(?:ms|s)\b/g, 'N s'))
      .filter(Boolean);
    results.set(name, { ok, why, lines: [...new Set(lines)] });
    git(copy, 'checkout', '-q', '-f', at);
    git(copy, 'clean', '-fdxq');
  }
  return results;
}

/** What one check says of the release in one project, or null when nothing changes. */
function difference(name, before, after) {
  const check = `\`${name}\``;
  const why = after?.why ?? (after ? before?.why : 'its tool is not among the files the project receives');
  if (why) return { text: `${check} NOT TRIED: ${why}`, failed: true, lines: [] };
  const more = after.lines.filter((l) => !before?.lines.includes(l));
  const gone = before?.lines.filter((l) => !after.lines.includes(l)) ?? [];
  if (before && before.ok === after.ok && !more.length && !gone.length) return null;
  const count = [`${more.length} new line${more.length === 1 ? '' : 's'}`];
  if (gone.length) count.push(`${gone.length} gone`);
  const now = after.ok ? 'passes' : 'fails';
  let what = `${now} as before, with other lines`;
  if (!before) what = `is new and ${now}`;
  else if (before.ok !== after.ok) what = `${now} now`;
  return {
    text: `${check} ${what} (${count.join(', ')})`,
    lines: [...more.map((l) => `  + ${l}`), ...gone.map((l) => `  - ${l}`)],
  };
}

async function tryProject(name, checks) {
  let checkout, was, copy;
  try {
    checkout = checkoutOf(resolve(args.projects), name);
    was = state(checkout);
    copy = copyOf(checkout, basename(checkout));
  } catch (e) {
    return { note: `NOT READ: ${(e.stderr || e.message).trim().split('\n').at(-1)}`, failed: true };
  }
  if (existsSync(join(copy, 'core/.harness.json'))) return { note: 'is the template, its own checks try it.' };
  if (!existsSync(join(copy, '.harness.json'))) return { note: 'does not follow the harness, nothing tried.' };
  let result;
  try {
    const stamp = json(join(copy, '.harness.json'));
    const stacks = new Set(['core', ...(stamp.stacks ?? [])]);
    const own = [...checks].filter(([, c]) => c.stacks.some((s) => stacks.has(s)));
    const before = await runAll(copy, own);
    takeRelease(copy, stamp);
    const after = await runAll(copy, own);
    const found = own.map(([check]) => difference(check, before.get(check), after.get(check))).filter(Boolean);
    const forks = Object.keys(stamp.forked ?? {}).filter((p) => p.startsWith('tools/'));
    const said = found.map((f) => f.text).join('; ') || `no change (${own.length} check${own.length === 1 ? '' : 's'})`;
    result = {
      note: `${said}${forks.length ? `; keeps its own ${forks.join(', ')}` : ''}.`,
      failed: found.some((f) => f.failed),
      tried: !found.some((f) => f.failed),
      lines: found.flatMap((f) => (f.lines.length ? [f.text, ...f.lines] : [])),
    };
  } catch (e) {
    result = { note: `NOT TRIED: ${(e.stderr || e.message).trim().split('\n').at(-1)}`, failed: true };
  }
  rmSync(dirname(copy), { recursive: true, force: true });
  const is = state(checkout);
  const other = [...new Set([...was.keys(), ...is.keys()])].filter((p) => was.get(p) !== is.get(p));
  if (!other.length) return result;
  return {
    note: `CHANGED while it was tried (by this run or by another session): ${other.slice(0, 5).join(', ')}. Look, then run again.`,
    failed: true,
  };
}

const names = await projectsOf(resolve(args.index));
if (!names.length) stop(`the live index at ${args.index} names no project`);
if (!existsSync(args.projects)) stop(`there is no folder ${args.projects}`);
const since = args.since ?? git(template, 'describe', '--tags', '--abbrev=0', '--match', 'v*').trim();
const { checks, untried } = changedChecks(since);
const results = [];
const waiting = names.entries(); // one list for all, so each project is taken once
const next = async () => {
  for (const [i, name] of waiting) results[i] = { name, ...(await tryProject(name, checks)) };
};
await Promise.all(Array.from({ length: BESIDE }, next));

for (const { name, lines } of results.filter((r) => r.lines?.length)) console.log(`${name}\n${lines.join('\n')}\n`);
console.log(`For the release notes: the tools changed since ${since}, tried on every project (read only):\n`);
for (const { name, note } of results) console.log(`- ${name}: ${note}`);
console.log(`\n${results.filter((r) => r.tried).length} of ${names.length} projects tried.`);
if (untried.length)
  console.log(`No check starts these changed tools, so they were not tried: ${untried.sort().join(', ')}.`);
process.exit(results.some((r) => r.failed) ? 1 : 0);
