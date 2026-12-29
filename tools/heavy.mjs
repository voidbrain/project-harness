#!/usr/bin/env node
// F-173-T25: one heavy run on a machine at a time: a test suite, a build, a browser run, also those of other projects
// and of other agents. Copied from the project harness `core/tools/`.
//   node tools/heavy.mjs -- npm run test:tools
// It waits its turn, says who holds the place, and runs the command behind everything the person at the machine does.
// The guard refuses such a command without it. In CI, and inside a run that has the place, it runs the command at once.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { constants, tmpdir, userInfo } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { QUEUE, startOf } from './shell-words.mjs';

const SCRIPT = /^(?:test|build|e2e|coverage|evals?)(?::|$)|^check:(?:fast|all)$/;

/** Is this simple command (its words) a heavy run? One test file is not. */
export function isHeavy(w) {
  const at = startOf(w);
  if (w.slice(0, at).some((x) => QUEUE.test(x))) return false; // it waits its turn
  const tool = w[at]?.split('/').pop(),
    rest = w.slice(at + 1).map((x) => x.replace(/^\d*[<>].*$/, ''));
  if (rest.some((x) => /^(--help|-h|--version)$/.test(x))) return false;
  const plain = rest.filter((x) => x && !x.startsWith('-'));
  if (/^(npm|pnpm|yarn|bun)$/.test(tool)) {
    const [verb, script] = plain;
    return (
      /^(t|test|tst)$/.test(verb) ||
      SCRIPT.test(/^run(-script)?$/.test(verb) ? (script ?? '') : tool === 'npm' ? '' : (verb ?? ''))
    );
  }
  if (tool === 'ng') return /^(build|test|e2e)$/.test(plain[0]);
  if (/^(playwright|vitest|jest)$/.test(tool)) return tool !== 'playwright' || plain[0] === 'test';
  if (tool !== 'node' || !rest.includes('--test')) return false;
  const files = plain.filter((x) => /[*{]|\.(test|spec)\.|(^|\/)test-[^/]*\.m?[jt]s$/.test(x));
  return files.length !== 1 || /[*{]/.test(files[0]);
}

// one place for every project and session of this person; the shared folder, since a sandbox changes TMPDIR
const place = () =>
  process.env.HARNESS_HEAVY_LOCK ||
  (process.platform === 'win32' ? join(tmpdir(), 'harness-heavy') : `/tmp/harness-heavy-${userInfo().uid}`);
const holder = (lock) => {
  try {
    return JSON.parse(readFileSync(join(lock, 'holder.json'), 'utf8'));
  } catch {
    return null;
  }
};
const runs = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === 'EPERM';
  }
};
/** Takes the place: true; false while another holds it; null where this session may not write there. */
function take(lock, command) {
  try {
    mkdirSync(lock);
    writeFileSync(
      join(lock, 'holder.json'),
      JSON.stringify({ pid: process.pid, command, since: new Date().toISOString() }),
    );
    return true;
  } catch (e) {
    if (e.code !== 'EEXIST') return null;
  }
  const now = holder(lock);
  // left by a run that ended; without a name only once its folder is old, as it may just have been made
  const left = now
    ? !runs(now.pid)
    : Date.now() - (statSync(lock, { throwIfNoEntry: false })?.mtimeMs ?? Date.now()) > 10_000;
  if (left) rmSync(lock, { recursive: true, force: true });
  return false;
}

async function main(argv) {
  const command = argv[0] === '--' ? argv.slice(1) : argv;
  if (!command.length) throw Error('node tools/heavy.mjs -- <command>');
  const free = process.env.CI || process.env.HARNESS_HEAVY,
    lock = place();
  let mine = free ? null : take(lock, command.join(' ').slice(0, 200)),
    said = '';
  while (mine === false) {
    const now = holder(lock);
    if (now && said !== String(now.pid)) {
      said = String(now.pid);
      console.error(`Waiting: another heavy run has this machine (process ${now.pid}: ${now.command}).`);
    }
    await new Promise((done) => setTimeout(done, 250));
    mine = take(lock, command.join(' ').slice(0, 200));
  }
  const release = () => mine && holder(lock)?.pid === process.pid && rmSync(lock, { recursive: true, force: true });
  // behind what the person does: the lowest place in the queue for the processor, and on a Mac also for the disk
  const low =
    free || process.platform === 'win32'
      ? []
      : [...(process.platform === 'darwin' ? ['/usr/sbin/taskpolicy', '-c', 'utility'] : []), 'nice', '-n', '15'];
  const [program, ...args] = [...low, ...command];
  const child = spawn(program, args, {
    stdio: 'inherit',
    env: { ...process.env, HARNESS_HEAVY: '1' },
    detached: process.platform !== 'win32',
    shell: process.platform === 'win32',
  });
  const stop = (signal) => {
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f']);
    else
      try {
        process.kill(-child.pid, signal);
      } catch {
        /* it has ended */
      }
  };
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => stop(signal));
  child.on('error', (e) => {
    release();
    console.error(e.message);
    process.exit(127);
  });
  child.on('exit', (code, signal) => {
    release();
    process.exit(code ?? 128 + (constants.signals[signal] ?? 0));
  });
}
if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)))
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
