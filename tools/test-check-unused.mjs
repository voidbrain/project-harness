// F-173-T14: an export or a file nothing uses fails, in projects without Angular too. Run with: npm run test:tools.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { unused } from '../core/tools/check-unused.mjs';

const MAIN = ['src/main.mjs', "import { used } from './part.mjs';\nused();\n"];
const PKG = ['package.json', '{ "scripts": { "start": "node src/main.mjs" } }'];
const PART = 'export function used() {}\n';

test('an exported name nothing else holds is refused; a used one passes', () => {
  const files = [PKG, MAIN, ['src/part.mjs', `${PART}export const gone = 1;\nexport async function left() {}\n`]];
  assert.deepEqual(unused(files), [
    'src/part.mjs:2: gone is exported but never used',
    'src/part.mjs:3: left is exported but never used',
  ]);
  assert.deepEqual(unused([PKG, MAIN, ['src/part.mjs', PART]]), []);
});

test('a file no other file names is refused; a test, a copy and an ignored folder are not', () => {
  const files = [PKG, MAIN, ['src/part.mjs', PART]];
  const old = ['tools/old-report.mjs', 'console.log(1);\n'];
  assert.deepEqual(unused([...files, old]), ['tools/old-report.mjs: no other file names it']);
  assert.deepEqual(unused([...files, ['tools/old-report-list.mjs', "// see 'old-report'\n"], old]), [
    'tools/old-report-list.mjs: no other file names it',
  ]);
  assert.deepEqual(unused([...files, old], { copied: [old[0]] }), []);
  assert.deepEqual(unused([...files, old], { skip: ['tools/'] }), []);
  assert.deepEqual(unused([...files, ['test/part.test.mjs', 'export const helper = 1;\n']]), []);
});

test('what a public package exports is used outside; a private one says nothing', () => {
  const files = [
    ['src/index.ts', "export * from './api.ts';\nexport const version = 1;\n"],
    ['src/api.ts', 'export function call() {}\n'],
  ];
  const pkg = { exports: { '.': { types: './dist/index.d.ts', default: './dist/index.js' } } };
  assert.deepEqual(unused(files, { pkg }), []);
  assert.equal(unused(files, { pkg: { ...pkg, private: true } }).length, 2);
});

test('an allowance needs its reason, and goes when it excuses nothing', () => {
  const files = [PKG, MAIN, ['src/part.mjs', `${PART}export const kept = 1;\n`]];
  const entry = { file: 'src/part.mjs', name: 'kept', reason: 'read by the installer from outside' };
  assert.deepEqual(unused(files, { allow: [entry] }), []);
  assert.match(unused(files, { allow: [{ ...entry, reason: '' }] }).join(), /needs a file and a reason/);
  assert.match(unused([PKG, MAIN, ['src/part.mjs', PART]], { allow: [entry] }).join(), /excuses nothing now/);
});

test('a file that is there for several tests is their helper; one that only its own test reads is not', () => {
  const only = (file) =>
    unused(
      [
        MAIN,
        PKG,
        ['src/part.mjs', PART],
        ['tools/open.mjs', 'export const open = 1;\n'],
        [file, "import { open } from './open.mjs';\nopen;\n"],
      ],
      { pkg: {}, allow: [] },
    );
  assert.deepEqual(only('test/page.test.mjs'), []);
  assert.match(only('test/open.test.mjs').join(), /open is used by its test only/);
});
