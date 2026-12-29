// F-173-T10: which files count as framework-free, for check-conventions. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { frameworkImports } from '../angular/tools/convention-imports.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

test('a folder at the root is meant from the root, and a shared package outside sourceDirs is held too', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness imports '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const angular = "import { Component } from '@angular/core';";
  const files = {
    '.harness.json': JSON.stringify({
      conventions: {
        sourceDirs: ['src', 'web/src'],
        pureDirs: [
          ['src/', []],
          ['shared/', []],
        ],
      },
    }),
    'package.json': '{ "dependencies": { "@angular/core": "^22.3.0" } }',
    'src/model.ts': angular,
    'shared/shape.ts': angular,
    'web/src/app.ts': angular,
  };
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  cpSync(join(root, 'angular/tools'), join(dir, 'tools'), { recursive: true });
  symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'));
  const r = spawnSync(process.execPath, [join(dir, 'tools/check-conventions.mjs')], { cwd: dir, encoding: 'utf8' });
  const out = r.stdout + r.stderr;
  assert.equal(r.status, 1, out);
  assert.match(out, /src\/model\.ts:1: src\/ stays plain TypeScript/);
  assert.match(out, /shared\/shape\.ts:1: shared\/ stays plain TypeScript/);
  assert.doesNotMatch(out, /app\.ts:1: src\/ stays/);
});

test('only the allowed names of the core may be imported', () => {
  const at = (text) => frameworkImports(text, ['signal']).length;
  assert.equal(at("import { signal } from '@angular/core';"), 0);
  assert.equal(at("import { signal, inject } from '@angular/core';"), 1);
  assert.equal(at("import * as core from '@angular/core';"), 1);
  assert.equal(at("import { signal } from '@angular/router';"), 1);
});
