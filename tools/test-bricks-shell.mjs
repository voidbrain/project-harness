// F-142-T04, F-142-T06: the Angular add-on wires the 🧱 Bricks app shell (Bricks' docs/adoption/app-shell.md) into a
// project with UI, and leaves one without UI as it was; the join checklist then marks the shell done. npm is a stub on
// PATH: no network, no install.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';

const tool = join(process.cwd(), 'tools/bricks-shell.mjs');
const checklist = join(process.cwd(), 'tools/join-checklist.mjs');

// A fresh `ng new` project, cut down to what the add-on reads.
const angularJson = (projectType) => ({
  version: 1,
  projects: {
    'sample-app': {
      projectType,
      root: '',
      sourceRoot: 'src',
      architect: {
        build: {
          builder: '@angular/build:application',
          options: { browser: 'src/main.ts', index: 'src/index.html', styles: ['src/styles.css'] },
        },
      },
    },
  },
});

// What `ng new` writes, cut down.
const INDEX_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>SampleApp</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </head>
  <body>
    <app-root></app-root>
  </body>
</html>
`;
const APP_TS = `import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('sample-app');
}
`;

function fixture(t, projectType) {
  const root = join(realpathSync(mkdtempSync(join(tmpdir(), 'harness shell '))), 'sample-app');
  t.after(() => rmSync(join(root, '..'), { recursive: true, force: true }));
  const files = {
    'angular.json': JSON.stringify(angularJson(projectType), null, 2) + '\n',
    'package.json':
      JSON.stringify({ name: 'sample-app', dependencies: { '@angular/core': '^22.3.0' } }, null, 2) + '\n',
    'src/index.html': INDEX_HTML,
    'src/styles.css': '',
    'src/app/app.ts': APP_TS,
  };
  for (const [f, text] of Object.entries(files)) {
    mkdirSync(join(root, f, '..'), { recursive: true });
    writeFileSync(join(root, f), text);
  }
  const git = (...a) => execFileSync('git', ['-C', root, ...a], { stdio: 'ignore' });
  git('init', '-q', '-b', 'main');
  git('remote', 'add', 'origin', 'https://github.com/example-owner/sample-app.git');
  git('add', '-A');
  git('-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-qm', 'init');
  // The npm stub: every call is logged.
  const bin = join(root, '..', 'bin');
  mkdirSync(bin);
  writeFileSync(join(bin, 'npm'), `#!/bin/sh\necho "$@" >> "${join(root, '..', 'npm.log')}"\nexit 0\n`);
  chmodSync(join(bin, 'npm'), 0o755);
  writeFileSync(join(root, '..', 'npm.log'), '');
  const env = { ...process.env, PATH: `${bin}:${process.env.PATH}` };
  const run = (script) => spawnSync(process.execPath, [script, root], { encoding: 'utf8', env });
  const read = (f) => readFileSync(join(root, f), 'utf8');
  return { root, run, read, npm: () => read('../npm.log') };
}

test('bricks-shell: a project with UI gets the app shell page: its Bricks range, styles, viewport and theme root; checklist marks it done', (t) => {
  const { root, run, read, npm } = fixture(t, 'application');
  const before = run(checklist);
  assert.equal(before.status, 0, before.stderr);
  assert.match(before.stdout, /- \[ \] .*Bricks app shell.*bricks-shell\.mjs/);

  const r = run(tool);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(read('package.json')).dependencies['@voidbrain/bricks'], '^0.34.0');
  assert.deepEqual(JSON.parse(read('angular.json')).projects['sample-app'].architect.build.options.styles, [
    '@voidbrain/bricks/styles/bricks.css',
    'src/styles.css',
  ]);
  assert.match(npm(), /^install\n$/);
  assert.match(
    read('src/index.html'),
    /<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" \/>/,
  );
  const app = read('src/app/app.ts');
  assert.match(app, /^import \{ Component, signal, ElementRef, inject \} from '@angular\/core';\n/);
  assert.match(app, /\nimport \{ applyThemeChoice \} from '@voidbrain\/bricks\/themes';\n/);
  assert.ok(
    app.includes(
      "export class App {\n  constructor() {\n    applyThemeChoice(inject(ElementRef).nativeElement, { theme: 'simple', mode: 'auto', accent: 'blue' });\n  }\n\n  protected readonly title",
    ),
    app,
  );

  const again = run(tool);
  assert.equal(again.status, 0, again.stderr);
  assert.equal(
    execFileSync('git', ['-C', root, 'diff', '--name-only', 'HEAD'], { encoding: 'utf8' }),
    'angular.json\npackage.json\nsrc/app/app.ts\nsrc/index.html\n',
  );
  assert.equal(JSON.parse(read('angular.json')).projects['sample-app'].architect.build.options.styles.length, 2);
  assert.equal(read('src/app/app.ts'), app, 'the theme root is written once');
  assert.equal(read('src/index.html').match(/viewport-fit=cover/g).length, 1);
  assert.match(npm(), /^install\n$/, 'a Bricks dependency is kept, npm not run again');

  const after = run(checklist);
  assert.match(after.stdout, /- \[x\] .*Bricks app shell.*@voidbrain\/bricks \^0\.34\.0/);
  assert.doesNotMatch(after.stdout, /does not use 🧱 Bricks/);
});

test('bricks-shell: a project without UI is left as it was', (t) => {
  const { root, run, npm } = fixture(t, 'library');
  const r = run(tool);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /no UI/);
  assert.equal(execFileSync('git', ['-C', root, 'status', '--porcelain'], { encoding: 'utf8' }), '');
  assert.equal(npm(), '');
  assert.doesNotMatch(run(checklist).stdout, /Bricks app shell/);
});

test('bricks-shell: refuses a folder with no angular.json or package.json, and leaves package.json as it was when npm install fails', (t) => {
  const { root, run, read } = fixture(t, 'application');
  rmSync(join(root, 'angular.json'));
  const none = run(tool);
  assert.equal(none.status, 2);
  assert.match(none.stderr, /No angular\.json/);

  execFileSync('git', ['-C', root, 'checkout', '-q', 'angular.json']);
  rmSync(join(root, 'package.json'));
  const noPackage = run(tool);
  assert.equal(noPackage.status, 2);
  assert.match(noPackage.stderr, /No package\.json/);
  execFileSync('git', ['-C', root, 'checkout', '-q', 'package.json']);
  writeFileSync(join(root, '..', 'bin', 'npm'), `#!/bin/sh\nexit 1\n`);
  const failed = run(tool);
  assert.equal(failed.status, 1);
  assert.match(failed.stderr, /npm install failed/);
  assert.equal(execFileSync('git', ['-C', root, 'status', '--porcelain'], { encoding: 'utf8' }), '');
  assert.ok(!read('package.json').includes('bricks'));
});

test("bricks-shell: a root component of the project's own and a page with no viewport: the shell's lines go in, the component is not touched", (t) => {
  const { root, run, read } = fixture(t, 'application');
  const own = APP_TS.replace('export class App {\n', 'export class App {\n  constructor() {}\n');
  writeFileSync(join(root, 'src/app/app.ts'), own);
  writeFileSync(join(root, 'src/index.html'), INDEX_HTML.replace(/ *<meta name="viewport"[^\n]*\n/, ''));
  const r = run(tool);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(read('src/app/app.ts'), own);
  assert.match(r.stdout, /app\.ts is the project's own: add the theme root as .*app-shell\.md, section 4 shows/);
  assert.ok(
    read('src/index.html').includes(
      '    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />\n  </head>',
    ),
  );
});

test('bricks-shell: a viewport tag with content before name gets viewport-fit=cover once, never a second tag', (t) => {
  const { root, run, read } = fixture(t, 'application');
  writeFileSync(
    join(root, 'src/index.html'),
    INDEX_HTML.replace(
      '<meta name="viewport" content="width=device-width, initial-scale=1" />',
      '<meta content="width=device-width, initial-scale=1" name="viewport">',
    ),
  );
  const r = run(tool);
  assert.equal(r.status, 0, r.stderr);
  const html = read('src/index.html');
  assert.equal(html.match(/name="viewport"/g).length, 1, html);
  assert.ok(html.includes('<meta content="width=device-width, initial-scale=1, viewport-fit=cover" name="viewport">'));
});

test('bricks-shell: an app that already sets data-bx-theme gets no second theme root, only a by-hand line', (t) => {
  const { root, run, read } = fixture(t, 'application');
  writeFileSync(join(root, 'src/app/app.html'), '<div data-bx-theme="eva"><router-outlet /></div>\n');
  const r = run(tool);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(read('src/app/app.ts'), APP_TS);
  assert.match(r.stdout, /app\.html already sets data-bx-theme: keep one theme root/);
});

test('join-checklist: finds the shell in a workspace two folders down that loads Bricks from its stylesheet', (t) => {
  const { root, run } = fixture(t, 'application');
  mkdirSync(join(root, 'apps/client'), { recursive: true });
  for (const f of ['angular.json', 'package.json', 'src'])
    execFileSync('git', ['-C', root, 'mv', f, `apps/client/${f}`]);
  writeFileSync(join(root, 'apps/client/src/styles.css'), "@import '@voidbrain/bricks/styles/bricks.css';\n");
  const r = run(checklist);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /- \[x\] .*Bricks app shell.*not in its package\.json/);
});
