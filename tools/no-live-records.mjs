// F-164-T01: loaded by `npm run test:tools` (--import): a tool test that reads this repository's own records fails, and
// says to use tools/fixture-records.mjs. A Node program the test starts gets it too, through NODE_OPTIONS.
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LIVE } from './fixture-records.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const refuse = (path) => {
  const file = relative(root, resolve(path instanceof URL ? fileURLToPath(path) : String(path))).replaceAll('\\', '/');
  if (LIVE.test(file)) throw Error(`A tool test reads the live record ${file}: use tools/fixture-records.mjs`);
};
for (const name of ['readFileSync', 'readdirSync', 'copyFileSync', 'openSync']) {
  const real = fs[name];
  fs[name] = (path, ...rest) => {
    if (typeof path !== 'number') refuse(path);
    return real(path, ...rest);
  };
}
const { cpSync } = fs;
fs.cpSync = (from, to, options = {}) =>
  cpSync(from, to, {
    ...options,
    filter: (path, target) => {
      const kept = options.filter?.(path, target) ?? true;
      if (kept) refuse(path);
      return kept;
    },
  });
syncBuiltinESMExports();
if (!process.env.NODE_OPTIONS?.includes('no-live-records.mjs'))
  process.env.NODE_OPTIONS = `${process.env.NODE_OPTIONS ?? ''} --import=${import.meta.url}`.trim();
