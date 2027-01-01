// F-173-T03: a test file nobody runs shows nothing, and a tool no test names is not tested. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The test files that no script names as a word of its own: two names that run together name neither. */
const notRun = (files, scripts) => {
  const words = new Set(scripts.join(' ').split(/\s+/));
  return files.filter((f) => !words.has(`tools/${f}`));
};

test('F-173-T78: a test file is run where its path is a whole word of a script', () => {
  const files = ['test-a.mjs', 'test-b.mjs', 'test-c.mjs'];
  assert.deepEqual(notRun(files, ['node --test tools/test-a.mjs tools/test-b.mjs', 'node tools/test-c.mjs']), []);
  assert.deepEqual(notRun(files, ['node --test tools/test-a.mjstools/test-b.mjs tools/test-c.mjs']), files.slice(0, 2));
});

test('every test file of the harness is run by a script', () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const scripts = Object.values(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts);
  const left = readdirSync(join(root, 'tools')).filter((f) => /^test-.*\.mjs$/.test(f) && !/test-timing/.test(f));
  assert.deepEqual(
    notRun(left, scripts),
    [],
    'add it to test:tools (package.json)',
  );
});

test('every tool of the harness is named by a test', () => {
  const folder = fileURLToPath(new URL('.', import.meta.url));
  const tests = readdirSync(folder)
    .filter((f) => /^test-.*\.mjs$/.test(f))
    .map((f) => readFileSync(join(folder, f), 'utf8'))
    .join('\n');
  const tools = readdirSync(join(folder, '../core/tools')).filter((f) => f.endsWith('.mjs'));
  assert.deepEqual(
    tools.filter((f) => !tests.includes(f)),
    [],
  );
});
