#!/usr/bin/env node
// F-142-T04, F-142-T06: the Angular add-on's 🧱 Bricks app shell. Run from the template clone:
//   node tools/bricks-shell.mjs <folder with angular.json>
// For each application project (a project with UI) it wires the shell Bricks documents in docs/adoption/app-shell.md
// (Bricks main 50c6a03, 2026-12-15): @voidbrain/bricks at the page's range (kept when already a dependency), its
// stylesheet first in the build styles, `viewport-fit=cover` on the viewport (for bx-safe-area), and the app element as
// the theme root through applyThemeChoice (simple, auto, blue). The app's own component is changed only where the
// page's call fits in; otherwise the tool says what to add. A workspace with no application project is left as it was.
// A package path, not node_modules/…, so it resolves in a monorepo with node_modules at its root (review of the PR).
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BRICKS_CSS = '@voidbrain/bricks/styles/bricks.css';
// The range docs/adoption/app-shell.md installs ("1. Version"); published on npm as 0.34.0 and 0.34.1.
const BRICKS_RANGE = '^0.34.0';
const VIEWPORT = '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />';
const THEME_CALL =
  "applyThemeChoice(inject(ElementRef).nativeElement, { theme: 'simple', mode: 'auto', accent: 'blue' });";
const SHELL_PAGE = "@voidbrain/bricks' docs/adoption/app-shell.md, section 4";

const target = resolve(process.argv[2] ?? '.');
const file = (f) => join(target, f);
if (!existsSync(file('angular.json'))) {
  console.error(`No angular.json in ${target}: run this on the folder of the Angular workspace.`);
  process.exit(2);
}
const workspace = JSON.parse(readFileSync(file('angular.json'), 'utf8'));
const apps = Object.entries(workspace.projects ?? {}).filter(([, p]) => p.projectType === 'application');
if (!apps.length) {
  console.log('No application project in angular.json: no UI, nothing wired.');
  process.exit(0);
}

if (!existsSync(file('package.json'))) {
  console.error(`No package.json in ${target}: run this on the folder of the Angular workspace.`);
  process.exit(2);
}
const pkgText = readFileSync(file('package.json'), 'utf8');
const pkg = JSON.parse(pkgText);
const version = pkg.dependencies?.['@voidbrain/bricks'];
if (version) console.log(`@voidbrain/bricks ${version} is already a dependency: kept.`);
else {
  pkg.dependencies = { ...pkg.dependencies, '@voidbrain/bricks': BRICKS_RANGE };
  writeFileSync(file('package.json'), JSON.stringify(pkg, null, 2) + '\n');
  try {
    execFileSync('npm', ['install'], { cwd: target, stdio: 'inherit' });
  } catch {
    writeFileSync(file('package.json'), pkgText);
    console.error(`npm install failed: package.json left as it was; nothing wired.`);
    process.exit(1);
  }
  console.log(`@voidbrain/bricks ${BRICKS_RANGE} installed, the range the Bricks app shell page names.`);
}

/** Puts `viewport-fit=cover` on the page's viewport, or the shell's viewport line in its head. */
function wireViewport(name, path) {
  if (!existsSync(path)) return console.log(`${name}: no ${path}, viewport not wired.`);
  const html = readFileSync(path, 'utf8');
  // Either attribute order (review of #629): a viewport tag is never added twice.
  const meta = /<meta\b[^>]*\bname=["']viewport["'][^>]*>/i.exec(html);
  let next;
  if (meta) {
    const content = /\bcontent=(["'])([^"']*)\1/i.exec(meta[0]);
    if (!content)
      return console.log(`${name}: the viewport in ${path} has no content: add viewport-fit=cover by hand.`);
    if (content[2].includes('viewport-fit=cover')) return;
    const tag = meta[0].replace(content[0], `content=${content[1]}${content[2]}, viewport-fit=cover${content[1]}`);
    next = html.replace(meta[0], tag);
  } else if (/<\/head>/i.test(html)) next = html.replace(/(\s*)<\/head>/i, `$1  ${VIEWPORT}$1</head>`);
  else return console.log(`${name}: ${path} has no <head>: add ${VIEWPORT} by hand.`);
  writeFileSync(path, next);
  console.log(`${name}: viewport-fit=cover on the viewport (bx-safe-area).`);
}

/** Makes the app element the theme root: the page's applyThemeChoice call in the root component's constructor. */
function wireTheme(name, dir, index) {
  const path = ['app.ts', 'app.component.ts'].map((f) => join(dir, f)).find((p) => existsSync(p));
  if (!path) return console.log(`${name}: no root component in ${dir}: add the theme root as ${SHELL_PAGE} shows.`);
  const ts = readFileSync(path, 'utf8');
  if (ts.includes('applyThemeChoice')) return;
  // The app already sets a theme root (in its page or its root component's files): never a second one.
  const own = [index, ...readdirSync(dir).map((f) => join(dir, f))].find(
    (f) => /\.(html|ts)$/.test(f) && existsSync(f) && readFileSync(f, 'utf8').includes('data-bx-theme'),
  );
  if (own)
    return console.log(`${name}: ${own} already sets data-bx-theme: keep one theme root, as ${SHELL_PAGE} shows.`);
  const core = /import\s*\{([^}]*)\}\s*from\s*'@angular\/core';/.exec(ts);
  const cls = /export class \w+ \{\n/.exec(ts);
  if (!core || !cls || ts.includes('constructor(')) {
    return console.log(`${name}: ${path} is the project's own: add the theme root as ${SHELL_PAGE} shows.`);
  }
  const names = core[1]
    .split(',')
    .map((n) => n.trim())
    .filter(Boolean);
  for (const n of ['ElementRef', 'inject']) if (!names.includes(n)) names.push(n);
  const next = ts
    .replace(cls[0], `${cls[0]}  constructor() {\n    ${THEME_CALL}\n  }\n\n`)
    .replace(
      core[0],
      `import { ${names.join(', ')} } from '@angular/core';\nimport { applyThemeChoice } from '@voidbrain/bricks/themes';`,
    );
  writeFileSync(path, next);
  console.log(`${name}: the app element is the theme root (simple, auto, blue).`);
}

let changed = false;
for (const [name, project] of apps) {
  if (!project.architect?.build) {
    console.log(`${name}: no build target, skipped.`);
    continue;
  }
  const options = project.architect.build.options ?? {};
  const styles = options.styles ?? [];
  if (!styles.some((s) => (s.input ?? s).includes('@voidbrain/bricks/styles/'))) {
    project.architect.build.options = { ...options, styles: [BRICKS_CSS, ...styles] };
    changed = true;
    console.log(`${name}: ${BRICKS_CSS} first in the build styles.`);
  }
  const src = join(target, project.sourceRoot ?? join(project.root ?? '', 'src'));
  const index = options.index?.input ?? options.index ?? join(src, 'index.html');
  wireViewport(name, resolve(target, index));
  wireTheme(name, join(src, 'app'), resolve(target, index));
}
if (changed) writeFileSync(file('angular.json'), JSON.stringify(workspace, null, 2) + '\n');
