// F-173-T26: a project that draws with Bricks' parts loads their styles and sets a theme; without them the parts have
// no colour and no space, and every other check is green. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const PART = "import { BxButton } from '@voidbrain/bricks/components';\nexport const parts = [BxButton];\n";
/** What check:conventions says about styles and theme in an invented project. */
const look = (t, files, conventions = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'library styles '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const all = { '.harness.json': JSON.stringify({ conventions }), 'package.json': '{ "name": "garden" }', ...files };
  for (const [path, text] of Object.entries(all)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  cpSync(resolve('angular/tools'), join(dir, 'tools'), { recursive: true });
  symlinkSync(resolve('node_modules'), join(dir, 'node_modules'));
  const r = spawnSync(process.execPath, ['tools/check-conventions.mjs'], { cwd: dir, encoding: 'utf8' });
  const said = (r.stdout + r.stderr).split('\n').filter((l) => /tokens\.css|data-bx-theme/.test(l));
  assert.ok(!said.length || r.status === 1, 'it fails');
  assert.doesNotMatch(r.stderr, /at file:/, 'it ran');
  return said.join('\n');
};
const page = { 'src/app/bed.ts': PART };
const themed = { 'src/index.html': '<body data-bx-theme="plain"></body>\n' };
const styled = { 'src/styles.css': "@import '@voidbrain/bricks/styles/tokens.css';\n" };

test('parts without styles and without a theme: both are named, with the file that imports', (t) => {
  const said = look(t, page);
  assert.match(said, /^.*src\/app\/bed\.ts:1: .*tokens\.css.*bricks\.css/m);
  assert.match(said, /^.*src\/app\/bed\.ts:1: .*data-bx-theme.*applyThemeChoice/m);
  assert.equal(said.split('\n').length, 2, 'once each, not per file');
});
test('each way to load the styles counts', (t) => {
  for (const files of [
    styled,
    { 'src/styles.scss': "@use '@voidbrain/bricks/styles/tokens';\n" },
    { 'angular.json': '{ "styles": ["node_modules/@voidbrain/bricks/styles/bricks.css"] }' },
    { 'src/main.ts': "import '@voidbrain/bricks/styles/bricks.css';\n" },
    { 'scripts/build.mjs': "const from = 'node_modules/@voidbrain/bricks/styles/tokens.css';\n" },
  ])
    assert.equal(look(t, { ...page, ...themed, ...files }), '', JSON.stringify(files));
  const nested = { 'apps/web/src/bed.ts': PART, 'apps/web/src/index.html': themed['src/index.html'] };
  const project = { 'apps/web/project.json': '{ "styles": ["node_modules/@voidbrain/bricks/styles/bricks.css"] }' };
  assert.equal(look(t, { ...nested, ...project }, { sourceDirs: ['apps/web/src'] }), '');
});
test('each way to set a theme counts', (t) => {
  for (const text of [
    "import { applyThemeChoice } from '@voidbrain/bricks/themes';\napplyThemeChoice(document.body, {});\n",
    "export const host = { '[attr.data-bx-theme]': \"'plain'\" };\n",
    "document.body.setAttribute('data-bx-theme', 'plain');\n",
    "document.body.dataset.bxTheme = 'plain';\n",
  ])
    assert.equal(look(t, { ...page, ...styled, 'src/main.ts': text }), '', text);
});
test('what only mentions them does not count', (t) => {
  const mentions = {
    'src/styles.css': "/* @import '@voidbrain/bricks/styles/tokens.css'; */\n[data-bx-theme='plain'] { margin: 0 }\n",
    'src/index.html': '<!-- <body data-bx-theme="plain"> --><body></body>\n',
    'src/main.ts':
      "import { applyThemeChoice } from '@voidbrain/bricks/themes';\n// applyThemeChoice(document.body)\ndocument.querySelector('[data-bx-theme]');\n",
    'src/app/bed.spec.ts': "document.body.setAttribute('data-bx-theme', 'plain'); // bricks/styles/bricks.css\n",
  };
  assert.equal(look(t, { ...page, ...mentions }).split('\n').length, 2);
});
test('Bricks itself, a project without its parts and a test alone are left out', (t) => {
  assert.equal(look(t, { 'src/app/bed.ts': 'export const a = 1;\n' }), '');
  assert.equal(look(t, { 'src/app/bed.spec.ts': PART }), '');
  assert.equal(look(t, { 'src/app/bed.ts': "// from '@voidbrain/bricks/components'\nexport const a = 1;\n" }), '');
  assert.equal(look(t, { ...page, 'package.json': '{ "name": "@voidbrain/bricks" }' }), '');
  assert.equal(look(t, { ...page, 'projects/bricks/package.json': '{ "name": "@voidbrain/bricks" }' }), '');
});
