// What check:conventions counts as a hand-built part or look, and what it does not. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

/** What check:conventions says of an invented project that uses a shared UI library. */
const check = (t, files) => {
  const dir = mkdtempSync(join(tmpdir(), 'hand built '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const all = {
    '.harness.json': '{}',
    'package.json': '{ "name": "garden", "dependencies": { "@angular/core": ">=18", "@lib/ui": "1.0.0" } }',
    'node_modules/@lib/ui/ui-roles.json':
      '{ "version": 1, "roles": [{ "role": "dialog", "part": "bx-dialog", "match": ["dialog"] }] }',
    ...files,
  };
  for (const [path, text] of Object.entries(all)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  cpSync(resolve('angular/tools'), join(dir, 'tools'), { recursive: true });
  symlinkSync(resolve('node_modules/typescript'), join(dir, 'node_modules/typescript'));
  const r = spawnSync(process.execPath, ['tools/check-conventions.mjs'], { cwd: dir, encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
};
const page = (styles) => ({
  'src/app/bed.ts': `@Component({ selector: 'app-bed', template: '<p></p>', styles: \`${styles}\` })\nclass Bed {}\n`,
});

// @font-face says which file a font is; it draws nothing. The same line in any other rule gives a look.
test('B-238: the font-family that names a font file in @font-face is no hand-built look', (t) => {
  const file = "@font-face { font-family: 'Icons'; font-display: swap; src: url('./icons.woff2') format('woff2') }\n";
  for (const files of [{ 'src/styles.css': file }, page(file), page(`${file} p { margin: 0 }`)]) {
    const { code, out } = check(t, files);
    assert.equal(code, 0, out);
  }
});

test('B-238: only in @font-face, and only the name of the font', (t) => {
  for (const styles of [
    "@font-face { font-family: 'Icons' } .icon { font-family: 'Icons' }",
    ".icon { font-family: 'Icons' }",
    "@font-face { font-family: 'Icons'; border: 1px solid red }",
  ]) {
    const { code, out } = check(t, page(styles));
    assert.equal(code, 1, `${styles}: ${out}`);
    assert.match(out, /src\/app\/bed\.ts: 1 hand-built look/);
  }
});
