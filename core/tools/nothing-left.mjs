#!/usr/bin/env node
// F-173-T68: the look after a whole test run. `node tools/nothing-left.mjs <project> [folder…]` names what the run left: each
// folder it made that is still there, each process whose folder is the project or inside it (a server), and each headless
// browser, wherever its folder is. It exits 1 when there is any, 0 with "Nothing left.". A test run that makes its folders in
// one that goes away (a temp-folder preload, as this repository's tools/temp-folder.mjs) lists it as the folder. Needs lsof.
import { execFileSync } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { leftProcesses, parseLsof } from './left-processes.mjs';

// a browser a test drives; the one a person looks at is not headless and stays
const headlessBrowser = /headless|playwright|puppeteer/i;

/** One line for each folder, server and browser the run left; empty when nothing is left. */
export function whatIsLeft({ tree, folders = [], processes = [], exists = existsSync, self = process.pid }) {
  const servers = leftProcesses(tree, processes, self);
  const browsers = processes.filter((p) => p.pid !== self && headlessBrowser.test(p.command));
  return [
    ...folders.filter((f) => exists(f)).map((f) => `folder ${f}`),
    ...servers.filter((p) => !browsers.includes(p)).map((p) => `process ${p.pid} ${p.command} (${p.cwd})`),
    ...browsers.map((p) => `browser ${p.pid} ${p.command}`),
  ];
}

function lsof() {
  try {
    return execFileSync('lsof', ['-d', 'cwd', '-FpRcn'], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch (e) {
    if (e.stdout) return e.stdout; // it exits 1 when it could not read every process
    throw e;
  }
}

const isMain = () => {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};
if (isMain()) {
  const [project, ...folders] = process.argv.slice(2);
  const tree = realpathSync(resolve(project ?? process.cwd()));
  const left = whatIsLeft({ tree, folders: folders.map((f) => resolve(f)), processes: parseLsof(lsof()) });
  for (const line of left) console.log(line);
  console.log(
    left.length
      ? `${left.length} thing(s) left by the run: stop each process by PID, remove each folder.`
      : 'Nothing left.',
  );
  process.exitCode = left.length ? 1 : 0;
}
