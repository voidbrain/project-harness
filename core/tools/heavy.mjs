#!/usr/bin/env node
// F-173-T25: the dispatcher of heavy runs on a machine: test suites, builds and browser runs of every project and every
// agent wait in one line, first come first served, and one runs at a time; while the machine has room, up to two small
// ones (F-173-T30: a type check, the quick checks, a few test files) go beside it. Copied from the project harness `core/tools/`.
//   node tools/heavy.mjs -- npm run test:tools     waits its turn and runs it behind what the person at the machine does
//   node tools/heavy.mjs --list                    who runs, since when, and who waits (--json for a program)
// A run ends after 30 minutes (HARNESS_HEAVY_MINUTES), with everything it started; when its dispatcher was killed or
// stands still, the next in line ends it. The guard refuses such a command without this tool. In CI, and inside a run
// that has the place, the command runs at once.
import { spawn, spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { constants, cpus, tmpdir, userInfo } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handedOver, QUEUE, startOf } from './shell-words.mjs';

const SCRIPT = /^(?:test|build|e2e|coverage|evals?)(?::|$)|^check:(?:fast|all)$/;
const MANAGER = /^(npm|pnpm|yarn|bun)$/;
// their options that take a value of their own
const VALUED = {
  npm: /^(--prefix|-C|-w|--workspace)$/,
  pnpm: /^(--filter|-F|-C|--dir)$/,
  yarn: /^--cwd$/,
  bun: /^--(cwd|filter)$/,
  node: /^(--import|-r|--require|--loader|--experimental-loader|--test-reporter|--test-reporter-destination|--test-name-pattern|--test-skip-pattern|--env-file|-C|--conditions)$/,
};
const TEST_RUNNER = /^(ng|playwright|vitest|jest)$/;

/** Is this simple command (its words) a heavy run? One test file is not. */
export function isHeavy(w) {
  const at = startOf(w);
  if (w.slice(0, at).some((x) => QUEUE.test(x))) return false; // it waits its turn
  const tool = w[at]?.split('/').pop(),
    rest = w.slice(at + 1).map((x) => x.replace(/^\d*[<>].*$/, ''));
  if (rest.some((x) => /^(--help|-h|--version)$/.test(x))) return false;
  const plain = rest.filter((x, i) => x && !x.startsWith('-') && !VALUED[tool]?.test(rest[i - 1]));
  if (/^(bunx|pnpx)$/.test(tool)) return isHeavy(plain);
  if (MANAGER.test(tool)) {
    if (tool === 'yarn' && plain[0] === 'workspace') plain.splice(0, 2);
    const [verb, script] = plain;
    // what it hands to another program: npm exec vitest, pnpm exec playwright test, yarn vitest
    if (/^(exec|x|dlx)$/.test(verb)) return isHeavy(plain.slice(1));
    if (tool !== 'npm' && TEST_RUNNER.test(verb)) return isHeavy(plain);
    return (
      /^(t|test|tst)$/.test(verb) ||
      SCRIPT.test(/^run(-script)?$/.test(verb) ? (script ?? '') : tool === 'npm' ? '' : (verb ?? ''))
    );
  }
  if (tool === 'ng') return /^(build|test|e2e)$/.test(plain[0]);
  if (TEST_RUNNER.test(tool)) return tool !== 'playwright' || plain[0] === 'test';
  if (tool !== 'node' || !rest.includes('--test')) return false;
  return plain.length !== 1 || /[*{]/.test(plain[0]) || !/\.[cm]?[jt]sx?$/.test(plain[0]);
}

/** May this run go beside another: a type check, the quick checks or a few named test files, never a browser or a build? */
export function isSmall(w) {
  const at = startOf(w),
    tool = w[at]?.split('/').pop(),
    rest = w.slice(at + 1);
  if (tool === 'tsc') return true;
  if (tool === 'npm') return /^run (-s |--silent )?check:fast$/.test(rest.join(' '));
  if (tool !== 'node' || !rest.includes('--test')) return false;
  const files = rest.filter((x, i) => !x.startsWith('-') && !VALUED.node.test(rest[i - 1]));
  return (
    files.length > 0 && files.length <= 12 && files.every((x) => /\.[cm]?[jt]s$/.test(x) && !/[*{]|browser/.test(x))
  );
}
const BESIDE = ['beside-1', 'beside-2']; // the places for small runs; `now` is the one for every run
/** The time of all processors so far: [idle, all]. */
const spent = () =>
  cpus().reduce(
    ([idle, all], { times }) => [idle + times.idle, all + Object.values(times).reduce((a, b) => a + b, 0)],
    [0, 0],
  );
/** Has the machine room for one more: over two seconds at most 65 % busy, and 40 % of its memory free? Only a Mac says
 * the second, so elsewhere one runs at a time. */
async function room(root) {
  if (process.platform !== 'darwin') return false;
  // a run needs its processors only after a while, so the next one waits
  const pause = Number(process.env.HARNESS_HEAVY_PAUSE_SECONDS || 20) * 1000;
  if (BESIDE.some((p) => Date.now() - Date.parse(read(join(root, p, 'run.json'))?.since ?? 0) < pause)) return false;
  const free = spawnSync('sysctl', ['-n', 'kern.memorystatus_level'], { encoding: 'utf8' }).stdout;
  if (!(Number(free) >= 40)) return false;
  const [idle, all] = spent();
  await wait(2000);
  const [idle2, all2] = spent();
  return idle2 - idle >= (all2 - all) * 0.35;
}

const SKIPS = /^(?:GITHUB_ACTIONS|HARNESS_HEAVY(?:_LOCK)?)=["']?[^"']/;
/** Of the simple commands of a line: the one that sets a variable with which a run does not wait its turn, or undefined. */
export function skipsLine(commands) {
  const waits = (w) => isHeavy(w) || w.slice(0, startOf(w)).some((x) => QUEUE.test(x));
  if (!commands.some(waits)) return undefined;
  const exported = commands.some((w) => w[0] === 'export');
  return commands.find((w) => {
    const at = startOf(w);
    if (/^(export|declare|typeset)$/.test(w[at])) return w.some((x) => SKIPS.test(x));
    // before the command itself or the shell that runs it, or alone and exported by the next one
    const runs = waits(w) || handedOver(w).length > 0 || (at === w.length && exported);
    return runs && w.slice(0, at).some((x) => SKIPS.test(x));
  });
}

// one line for every project and session of this person; the shared folder, since a sandbox changes TMPDIR
const place = () =>
  process.env.HARNESS_HEAVY_LOCK ||
  (process.platform === 'win32' ? join(tmpdir(), 'harness-heavy') : `/tmp/harness-heavy-${userInfo().uid}`);
const read = (path) => {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
};
const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === 'EPERM';
  }
};
const TURN = 250; // how often a waiter looks
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
/** Says that this process goes on: a stopped one (SIGSTOP) is alive and says nothing. */
const touch = (path) => {
  try {
    utimesSync(path, new Date(), new Date());
  } catch {
    /* it is gone */
  }
};
/** Looks that count how long a file stays untouched. Looks, not the clock: after a sleep of the machine nobody is late. */
function watcher() {
  const looks = Number(process.env.HARNESS_HEAVY_SILENT_SECONDS || 15) * (1000 / TURN);
  const seen = new Map();
  return (path) => {
    const at = statSync(path, { throwIfNoEntry: false })?.mtimeMs;
    const last = seen.get(path);
    seen.set(path, { at, n: last && last.at === at ? last.n + 1 : 0 });
    return seen.get(path).n >= looks;
  };
}
/** What `ps` says about processes in UTC, or '' when it finds none, or the session may not ask. */
const ps = (...args) =>
  spawnSync('ps', args, { encoding: 'utf8', env: { ...process.env, LC_ALL: 'C', TZ: 'UTC' } }).stdout?.trim() ?? '';
const startedAt = (pid) => (process.platform === 'win32' ? '' : ps('-o', 'lstart=', '-p', String(pid)));
/** Does this run still work: it, or what it started (its process group) after it was killed, until its time is over?
 * `silent`: its dispatcher no longer says that it goes on, so nobody else keeps its time. */
const works = (run, silent = false) =>
  (alive(run.pid) && !(silent && run.until && Date.now() >= run.until)) ||
  (!!run.group && process.platform !== 'win32' && Date.now() < run.until && alive(-run.group));
const CLOCK = 3000; // `ps` cuts a start to the second, here and in the file
/** Whose is the process group of a run over its time: 'ours', 'other' (the number was given again), or 'unknown'. */
function whose(run) {
  const own = startedAt(process.pid);
  if (!own) return 'unknown'; // this session may not run ps
  // Linux works a start out from the boot time, seconds beside the clock: how far is seen on this process itself
  const off = Date.parse(`${own} UTC`) - (Date.now() - process.uptime() * 1000);
  const at = (text) => Date.parse(`${text} UTC`) - off;
  const leader = startedAt(run.group);
  // 18.0.0 wrote no start: its group began in the seconds after the run did
  const near = run.started ? [at(run.started), CLOCK] : [Date.parse(run.since), 10_000];
  if (leader) return Math.abs(at(leader) - near[0]) <= near[1] ? 'ours' : 'other';
  // the leader has gone, and its number stays taken while a worker of the group lives: one that began in the run's time
  const workers = ps('-A', '-o', 'pgid=,lstart=')
    .split('\n')
    .map((l) => /^\s*(\d+)\s+(.+)$/.exec(l))
    .filter((m) => Number(m?.[1]) === run.group);
  const [from, to] = [Date.parse(run.since) - CLOCK, run.until + CLOCK];
  return workers.some(([, , began]) => at(began) >= from && at(began) <= to) ? 'ours' : 'other';
}
let blind = 0; // the group of a run over its time, when nobody can say whose it is
/** Ends what a run over its time left working; false when it goes on and nobody can say whose it is: then we wait. */
async function end(run) {
  if (process.platform === 'win32' || !run?.group || !alive(-run.group)) return true;
  const group = whose(run);
  blind = group === 'unknown' ? run.group : 0;
  if (group !== 'ours') return group === 'other';
  for (const signal of ['SIGTERM', 'SIGKILL']) {
    try {
      process.kill(-run.group, signal);
    } catch {
      return true; // it has ended
    }
    for (let i = 0; i < 20 && alive(-run.group); i++) await wait(100);
  }
  return true;
}

/** The runs in line, the first come first; a ticket whose session ended is taken away. */
function line(root) {
  const out = [];
  for (const name of readdirSync(join(root, 'line'))
    .filter((f) => /^\d+-\d+\.json$/.test(f))
    .sort()) {
    const path = join(root, 'line', name);
    const ticket = read(path);
    if (ticket ? alive(ticket.pid) : Date.now() - (statSync(path, { throwIfNoEntry: false })?.mtimeMs ?? 0) < 10_000)
      out.push({ name, ...ticket });
    else rmSync(path, { force: true });
  }
  return out;
}
/** Who has the machine now, or null; `at`: another place than the one for every run. */
function running(root, silent, at = 'now') {
  const now = join(root, at),
    run = read(join(now, 'run.json'));
  if (run) return works(run, silent) ? run : null;
  // a place without a name was made a moment ago
  const made = statSync(now, { throwIfNoEntry: false })?.mtimeMs;
  return made && Date.now() - made < 10_000 ? { command: 'starting' } : null;
}
/** Takes the machine for the first in line. One at a time decides, and the folder is made at once or not at all, so two
 * never have it. */
async function take(root, run, silent, at = 'now') {
  if (running(root, silent, at)) return false;
  const now = join(root, at),
    door = join(root, 'door');
  // a door left by a run that was killed in it
  if (Date.now() - (statSync(door, { throwIfNoEntry: false })?.mtimeMs ?? Infinity) > 30_000)
    rmSync(door, { recursive: true, force: true });
  try {
    mkdirSync(door);
  } catch (e) {
    if (e.code === 'EEXIST') return false;
    throw e;
  }
  try {
    if (running(root, silent, at)) return false; // somebody took it since
    if (!(await end(read(join(now, 'run.json'))))) return false;
    rmSync(now, { recursive: true, force: true });
    mkdirSync(now);
    writeFileSync(join(now, 'run.json'), JSON.stringify(run));
    return true;
  } finally {
    rmSync(door, { recursive: true, force: true });
  }
}
function open(root) {
  mkdirSync(join(root, 'line'), { recursive: true, mode: 0o700 });
  if (process.platform === 'win32') return;
  if (statSync(root).uid !== userInfo().uid) throw Error(`${root} belongs to somebody else`);
  chmodSync(root, 0o700);
}
const text = (r) => `${r.command} (${r.project ?? '?'}, process ${r.pid ?? '?'}, since ${r.since ?? '?'})`;

function list(root, json) {
  let now = null,
    beside = [],
    waiting = [];
  try {
    now = running(root);
    beside = BESIDE.map((p) => running(root, false, p)).filter(Boolean);
    waiting = line(root).filter((r) => ![now, ...beside].some((x) => x?.pid === r.pid));
  } catch {
    /* no run was ever started here */
  }
  if (json) return console.log(JSON.stringify({ running: now, ...(beside.length ? { beside } : {}), waiting }));
  console.log(now ? `Runs: ${text(now)}` : 'No heavy run.');
  for (const r of beside) console.log(`Beside it: ${text(r)}`);
  for (const [i, r] of waiting.entries()) console.log(`${i + 1}. waits: ${text(r)}`);
}

async function main(argv) {
  const root = place();
  if (argv[0] === '--list') return list(root, argv.includes('--json'));
  const command = argv[0] === '--' ? argv.slice(1) : argv;
  if (!command.length) throw Error('node tools/heavy.mjs -- <command>');
  const minutes = Number(process.env.HARNESS_HEAVY_MINUTES || 30);
  if (!(minutes > 0)) throw Error('HARNESS_HEAVY_MINUTES must be a number of minutes');
  // CI has the machine to itself. CI=1 before a command on a person's machine changes how its tests run, not its turn.
  let free =
    !!process.env.GITHUB_ACTIONS ||
    (process.env.HARNESS_HEAVY &&
      ['now', ...BESIDE].some((p) => running(root, false, p)?.key === process.env.HARNESS_HEAVY));
  const me = {
    pid: process.pid,
    key: `${process.pid}-${Date.now()}`,
    command: command.join(' ').slice(0, 200),
    project: basename(process.cwd()),
    since: new Date().toISOString(),
    ...(isSmall(command) ? { small: true } : {}),
  };
  let at = 'now'; // the place it has
  const ticket = `${Date.now()}-${process.pid}.json`;
  const leave = () => rmSync(join(root, 'line', ticket), { force: true });
  let mine = false;
  const release = () => {
    if (mine && read(join(root, at, 'run.json'))?.key === me.key)
      rmSync(join(root, at), { recursive: true, force: true });
    mine = false;
  };
  if (!free)
    try {
      open(root);
      writeFileSync(join(root, 'line', ticket), JSON.stringify(me));
    } catch (e) {
      free = true;
      console.error(`Not in line, as this session cannot write to ${root} (${e.code ?? e.message}): running at once.`);
    }
  if (!free) {
    for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'])
      process.on(signal, () => {
        if (mine) return;
        leave();
        process.exit(128 + constants.signals[signal]);
      });
    const still = watcher();
    let since = 0; // since when the only thing in the way is a group that this session cannot look at
    for (let said = ''; ; await wait(TURN)) {
      touch(join(root, 'line', ticket));
      // one that stands still is passed; it has its place again when it goes on
      const waiting = line(root).filter((r) => r.name === ticket || !still(join(root, 'line', r.name)));
      const before = waiting.findIndex((r) => r.name === ticket);
      const silent = still(join(root, 'now', 'run.json'));
      const run = { ...me, since: new Date().toISOString(), until: Date.now() + minutes * 60_000 };
      if (before <= 0 && (await take(root, run, silent))) {
        mine = true;
        break;
      }
      // the first of the small ones, beside a run that has the machine
      if (me.small && waiting.find((r) => r.small)?.name === ticket && running(root) && (await room(root))) {
        for (const p of BESIDE)
          if (!mine && (await take(root, run, still(join(root, p, 'run.json')), p))) [at, mine] = [p, true];
        if (mine) break;
      }
      if (blind && !since) {
        since = Date.now();
        console.error(
          `This session cannot read ps, so it cannot tell whose process group ${blind} is, left by a run over its time. It waits ${minutes} minutes at most: look with "ps -o pid,lstart,command -g ${blind}" in a terminal, and end it when it is a run that was left.`,
        );
      } else if (!blind) since = 0;
      if (since && Date.now() - since > minutes * 60_000) {
        leave();
        console.error(`Not run: process group ${blind} still works, and nobody could say whose it is.`);
        process.exitCode = 75;
        return;
      }
      const now = running(root),
        say = `${now?.pid} ${before}`;
      if (say !== said)
        console.error(`Waiting, ${before} before this one. Running: ${now ? text(now) : 'the next one starts'}.`);
      said = say;
    }
    leave();
  }
  // F-147-T03: nothing heavy starts on a full disk; a project without the tool has no limit
  if (mine && existsSync(new URL('./worktree-sweep.mjs', import.meta.url))) {
    const { diskCheck } = await import('./worktree-sweep.mjs');
    const disk = diskCheck(process.cwd());
    if (!disk.ok) {
      release();
      console.error(disk.message);
      process.exit(75);
    }
  }
  // behind what the person does: the lowest place in the queue for the processor, and on a Mac also for the disk
  const low =
    free || process.platform === 'win32'
      ? []
      : [...(process.platform === 'darwin' ? ['/usr/sbin/taskpolicy', '-c', 'utility'] : []), 'nice', '-n', '15'];
  const [program, ...args] = [...low, ...command];
  const child = spawn(program, args, {
    stdio: 'inherit',
    env: { ...process.env, ...(mine ? { HARNESS_HEAVY: me.key } : {}) },
    detached: process.platform !== 'win32',
    shell: process.platform === 'win32',
  });
  const now = join(root, at, 'run.json');
  if (mine && child.pid)
    writeFileSync(now, JSON.stringify({ ...read(now), group: child.pid, started: startedAt(child.pid) }));
  if (mine) setInterval(() => read(now)?.key === me.key && touch(now), 1000).unref();
  const stop = (signal) => {
    if (!child.pid) return;
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f']);
    else
      try {
        process.kill(-child.pid, signal);
      } catch {
        /* it has ended */
      }
  };
  /** What the command left running in the background would work on beside the next run. */
  const clear = async () => {
    if (process.platform === 'win32' || !child.pid || !alive(-child.pid)) return;
    stop('SIGTERM');
    for (let i = 0; i < 20 && alive(-child.pid); i++) await wait(100);
    if (alive(-child.pid)) stop('SIGKILL');
  };
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => stop(signal));
  let late = false;
  const limit = mine
    ? setTimeout(() => {
        late = true;
        console.error(
          `Stopped after ${minutes} minutes: others wait for this machine. Run a part of it, or leave the whole to CI.`,
        );
        void clear();
      }, minutes * 60_000)
    : undefined;
  child.on('error', (e) => {
    clearTimeout(limit);
    release();
    console.error(e.message);
    process.exit(127);
  });
  child.on('exit', async (code, signal) => {
    clearTimeout(limit);
    if (mine) await clear();
    release();
    process.exit(late ? 124 : (code ?? 128 + (constants.signals[signal] ?? 0)));
  });
}
if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)))
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
