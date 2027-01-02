#!/usr/bin/env node
// Runs the unit tests of a project with another date, hour, time zone and home folder, so that a test that depends on
// the clock or the machine fails here and is found, not on the day it breaks a merge. CI runs it once a week
// (.github/workflows/other-day.yml); what fails is a finding, never a merge gate.
//
//   node tools/other-day.mjs [--days=N] [--hours=N] [--tz=Zone] [--log=file] [-- command…]
//
// The command is `otherDay.command` in .harness.json, or `npm test`. `otherDay.setup` runs first, on the ordinary
// clock and in the real home folder (the install of packages the tests need beyond Node's); when it fails the output
// says "Setup failed". `otherDay.system` (linux, darwin, win32) names the system the setup is for: on another one the
// setup does not run. The plan of the week is the default. On a GitHub runner (GITHUB_ACTIONS) the clock of the
// machine is moved after the setup, so that every process has it; elsewhere a preload moves the clock of the
// processes that get NODE_OPTIONS, and the machine is never touched. `--log` keeps the whole output of a failed run.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ZONES = ['Pacific/Kiritimati', 'Pacific/Pago_Pago', 'Asia/Kolkata', 'Australia/Lord_Howe', 'America/St_Johns'];
const WEEK_MS = 7 * 86_400_000;

/** The plan of the week of `now`: the same all week, another next week. */
export function plan(now = new Date()) {
  const week = Math.floor(now.getTime() / WEEK_MS);
  const pick = (salt, n) => (Math.imul(week + salt, 2654435761) >>> 0) % n;
  return { days: 1 + pick(1, 180), hours: pick(2, 24), tz: ZONES[pick(3, ZONES.length)] };
}

// Loaded before the tests: the clock of the process runs `days` and `hours` ahead, and all else of Date stays as it is.
const SHIFT = (ms) => `const real = Date;
const now = () => real.now() + ${ms};
function Shifted(...a) {
  if (!new.target) return new Shifted().toString();
  return Reflect.construct(real, a.length ? a : [now()], new.target);
}
Object.defineProperties(Shifted, { ...Object.getOwnPropertyDescriptors(real), name: { value: 'Date' } });
Shifted.now = now;
real.prototype.constructor = Shifted;
globalThis.Date = Shifted;
`;

const wholeOf = (done) => `${done.stdout ?? ''}${done.stderr ?? ''}${done.error ?? ''}`;
const tailOf = (done) => wholeOf(done).split('\n').slice(-60).join('\n');

/** Every failed test, by name: the last lines of a long run hold none. */
const failedOf = (done) => {
  const names = wholeOf(done)
    .split('\n')
    .filter((line) => /^\s*(✖|not ok)\s/.test(line) && !/^\s*✖ failing tests:/.test(line))
    .map((line) => line.trim());
  return names.length ? `Failed:\n${[...new Set(names)].join('\n')}\n` : '';
};

/** Moves the clock of the machine to `target` (ms); only a runner that is thrown away after the job may do it. */
const moveClock = (target) => {
  const done = spawnSync('sudo', ['date', '-u', '-s', `@${Math.floor(target / 1000)}`], { encoding: 'utf8' });
  if (done.error || done.status !== 0) throw new Error(`the clock did not move: ${done.stderr || done.error}`);
};

/**
 * Runs `setup` (when there is one) on the ordinary clock, then `command` in `cwd` under `plan`; the output holds the
 * finding, or the failed setup. `system` (`process.platform` name) is the system the setup is for; with
 * `plan.machineClock` the clock of the machine moves after the setup, so that every process has it, and no preload
 * is used; `plan.setClock` replaces the move, for tests.
 */
export function otherDay({ cwd, command, setup, system, plan: p }) {
  if (setup?.length && system && system !== process.platform) {
    return {
      ok: false,
      output: `Setup failed: \`${setup.join(' ')}\` is for ${system}, this is ${process.platform}; the tests did not run.`,
    };
  }
  if (setup?.length) {
    const first = spawnSync(setup[0], setup.slice(1), { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    if (first.error || first.status !== 0) {
      return {
        ok: false,
        output: `Setup failed: \`${setup.join(' ')}\` is no finding of the tests, they did not run.\n${tailOf(first)}`,
      };
    }
  }
  const work = mkdtempSync(join(tmpdir(), 'other-day-'));
  const home = p.home ?? mkdtempSync(join(work, 'home-'));
  const ms = p.days * 86_400_000 + p.hours * 3_600_000;
  const env = {
    ...process.env,
    CI: process.env.CI ?? 'true', // a runner that watches in a terminal ends here
    TZ: p.tz,
    HOME: home,
    USERPROFILE: home,
  };
  if (p.machineClock) {
    try {
      (p.setClock ?? moveClock)(Date.now() + ms);
    } catch (error) {
      return { ok: false, output: `Setup failed: ${error.message}; the tests did not run.` };
    }
  } else {
    const preload = join(work, 'shift.mjs');
    writeFileSync(preload, SHIFT(ms));
    env.NODE_OPTIONS = `${process.env.NODE_OPTIONS ?? ''} --import=${pathToFileURL(preload).href}`.trim();
  }
  delete env.NODE_TEST_CONTEXT; // a test run inside a test run reports to the outer one, not by its exit code
  const done = spawnSync(command[0], command.slice(1), { cwd, env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (!done.error && done.status === 0) return { ok: true, output: '' };
  const how = `${p.days} days and ${p.hours} hours ahead, time zone ${p.tz}, home folder ${home}`;
  const note = p.machineClock
    ? ''
    : "Processes started without NODE_OPTIONS keep today's date here (the clock of the machine is not moved).\n";
  return {
    ok: false,
    output: `Finding: \`${command.join(' ')}\` fails ${how}.\n${note}${failedOf(done)}${tailOf(done)}`,
    whole: wholeOf(done),
  };
}

function main(argv) {
  const cut = argv.indexOf('--');
  const options = cut < 0 ? argv : argv.slice(0, cut);
  const get = (name) => options.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
  const week = plan();
  let command = cut < 0 ? [] : argv.slice(cut + 1);
  const settings = existsSync('.harness.json')
    ? (JSON.parse(readFileSync('.harness.json', 'utf8')).otherDay ?? {})
    : {};
  if (!command.length && settings.command) command = settings.command.split(' ');
  if (!command.length) command = ['npm', 'test'];
  const { setup } = settings;
  if (setup !== undefined && (typeof setup !== 'string' || !setup.trim())) {
    console.log(`Setup failed: "otherDay.setup" in .harness.json is one command, not ${JSON.stringify(setup)}.`);
    return 1;
  }
  const result = otherDay({
    cwd: process.cwd(),
    command,
    setup: setup?.trim().split(/\s+/),
    system: settings.system,
    plan: {
      days: Number(get('days') ?? week.days),
      hours: Number(get('hours') ?? week.hours),
      tz: get('tz') ?? week.tz,
      machineClock: process.env.GITHUB_ACTIONS === 'true', // a runner is thrown away; a person's machine is never touched
    },
  });
  if (result.whole && get('log')) writeFileSync(get('log'), result.whole);
  if (!result.ok) console.log(result.output);
  else console.log('other-day: the tests pass on another day.');
  return result.ok ? 0 : 1;
}

const isMain = () => {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false; // loaded without a program of its own
  }
};
if (isMain()) process.exit(main(process.argv.slice(2)));
