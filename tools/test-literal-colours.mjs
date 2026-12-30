// F-173-T16: a literal colour outside the token files fails check-conventions; today's cases are a list that only gets
// shorter. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

const run = (t, conventions, files) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness colours '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const all = {
    '.harness.json': JSON.stringify({ conventions }),
    'package.json': '{ "dependencies": { "@angular/core": "^22.3.0" } }',
    ...files,
  };
  for (const [path, text] of Object.entries(all)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  cpSync(join(root, 'angular/tools'), join(dir, 'tools'), { recursive: true });
  symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'));
  const r = spawnSync(process.execPath, [join(dir, 'tools/check-conventions.mjs')], {
    cwd: dir,
    encoding: 'utf8',
  });
  return { status: r.status, out: r.stdout + r.stderr };
};

test('a literal colour fails outside the token files; a listed case passes; a listed case that is gone fails', (t) => {
  const { status, out } = run(
    t,
    {
      tokenFiles: ['src/styles.scss'],
      literalColours: ['src/app/old.scss', 'src/app/fixed.scss'],
    },
    {
      'src/styles.scss': ':root {\n  --accent: #336699;\n}\n',
      'src/app/new.scss': '.a {\n  color: #ff0000;\n}\n',
      'src/app/page.html': '<p style="background: rgb(1, 2, 3)">x</p>\n<a href="#top">up</a>\n',
      'src/app/old.scss': '.b {\n  color: hsl(10, 20%, 30%);\n}\n',
      'src/app/fixed.scss': '.c {\n  color: var(--accent);\n}\n',
      'src/app/token.scss': '.d {\n  color: var(--accent);\n}\n',
    },
  );
  assert.equal(status, 1, out);
  assert.match(out, /src\/app\/new\.scss:2: literal colour/);
  assert.match(out, /src\/app\/page\.html:1: literal colour/);
  assert.doesNotMatch(out, /page\.html:2/);
  assert.doesNotMatch(out, /styles\.scss/);
  assert.doesNotMatch(out, /old\.scss/);
  assert.match(out, /src\/app\/fixed\.scss: listed in conventions\.literalColours but holds no literal colour/);
});

test('styles that use tokens only pass', (t) => {
  const { status, out } = run(
    t,
    { tokenFiles: ['src/styles.scss'] },
    {
      'src/styles.scss': ':root {\n  --accent: #336699;\n}\n',
      'src/app/ok.scss': '.a {\n  color: var(--accent);\n}\n',
    },
  );
  assert.equal(status, 0, out);
});

// F-173-T23: three instructions of docs/agents/angular.md that a script can prove
test('an NgModule, a template named from the root and types that are not strict are refused', (t) => {
  const page = (body) => ({ 'src/app/a.ts': body, 'src/styles.scss': '' });
  const strict = { 'tsconfig.json': '{ /* invented */ "compilerOptions": { "strict": true } }' };
  const look = (files) =>
    run(t, { tokenFiles: ['src/styles.scss'], noUiLibrary: 'an invented project without a library' }, files);
  assert.equal(look({ ...strict, ...page("@Component({ templateUrl: './a.html' }) class A {}") }).status, 0);
  assert.match(look({ ...strict, ...page('@NgModule({}) class A {}') }).out, /a\.ts:1: use standalone components/);
  assert.match(
    look({ ...strict, ...page("@Component({ templateUrl: '/src/app/a.html' }) class A {}") }).out,
    /a\.ts:1: name the template and the styles from the component's own folder/,
  );
  for (const parameter of ['private x: X', '@Inject(X) private x: X', '\n    readonly x: X', '@Inject(X) x: X'])
    assert.match(
      look({ ...strict, ...page(`@Injectable() class A { constructor(${parameter}) {} }`) }).out,
      /a\.ts:1: use inject\(\) instead of constructor injection/,
      parameter,
    );
  // F-173-T27: only the class the framework builds; an error class or a helper beside it takes what it likes
  for (const beside of [
    'class Failed extends Error { constructor(readonly say: string) { super(say); } }',
    'class Reader { constructor(private x: X) {} }',
  ])
    assert.equal(look({ ...strict, ...page(`${beside}\n@Injectable() class A {}`) }).status, 0, beside);
  assert.match(
    look({ ...strict, ...page('@Injectable() class A { constructor(x: X) { x.y(); } }') }).out,
    /a\.ts:1: use inject\(\) instead of constructor injection/,
  );
  // JavaScript has no place to write a type: a config of JavaScript files alone may leave the implicit ones
  const tests = (include) => ({
    'tsconfig.tests.json': `{ "compilerOptions": { "noImplicitAny": false }, "include": ${include} }`,
  });
  assert.equal(look({ ...strict, ...tests('["test/*.mjs", "e2e/**/*.js"]'), ...page('') }).status, 0);
  assert.match(look({ ...strict, ...tests('["test/*.mjs", "src/**/*.ts"]'), ...page('') }).out, /noImplicitAny is off/);
  assert.match(look({ ...strict, ...tests('["test"]'), ...page('') }).out, /noImplicitAny is off/);
  // the second reader of 18.0.1: another config takes it over, `files` names TypeScript, or the include is a comment
  const js = '"compilerOptions": { "noImplicitAny": false }, "include": ["test/*.mjs"]';
  for (const [name, files] of Object.entries({
    extended: { 'tsconfig.tests.json': `{ ${js} }`, 'tsconfig.lib.json': '{ "extends": "./tsconfig.tests.json" }' },
    'extended without its ending': {
      'tsconfig.tests.json': `{ ${js} }`,
      'web/tsconfig.json': '{ "extends": ["../tsconfig.tests"], "compilerOptions": { "strict": true } }',
    },
    files: { 'tsconfig.tests.json': `{ ${js}, "files": ["src/a.ts"] }` },
    comment: {
      'tsconfig.tests.json': '{ "compilerOptions": { "noImplicitAny": false }\n // "include": ["test/*.mjs"]\n }',
    },
  }))
    assert.match(look({ ...strict, ...files, ...page('') }).out, /noImplicitAny is off/, name);
  assert.match(
    look({
      ...strict,
      ...page("import * as ng from '@angular/core';\n @ng.Component({}) class A { constructor(x: X) {} }"),
    }).out,
    /a\.ts:2: use inject\(\)/,
  );
  assert.match(
    look({ ...strict, 'tsconfig.app.json': '{ "compilerOptions": { "strict": false } }', ...page('') }).out,
    /tsconfig\.app\.json: strict is off/,
  );
  // TypeScript 6 is strict by itself: only switching it off is a breach there
  assert.equal(look({ 'tsconfig.json': '{ "compilerOptions": {} }', ...page('') }).status, 0);
  assert.match(
    look({ 'tsconfig.json': '{ "compilerOptions": { "strict": false } }', ...page('') }).out,
    /tsconfig\.json: strict is off/,
  );
  assert.match(
    look({ 'tsconfig.json': '{ "compilerOptions": { "strict": true, "strictNullChecks": false } }', ...page('') }).out,
    /tsconfig\.json: strictNullChecks is off/,
  );
});
