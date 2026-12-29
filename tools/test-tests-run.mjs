// F-173-T03: a test file nobody runs shows nothing, and a tool no test names is not tested. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

test('every test file of the harness is run by a script', () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const scripts = Object.values(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts).join(' ');
  const left = readdirSync(join(root, 'tools')).filter((f) => /^test-.*\.mjs$/.test(f) && !/test-timing/.test(f));
  assert.deepEqual(
    left.filter((f) => !scripts.includes(`tools/${f}`)),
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
