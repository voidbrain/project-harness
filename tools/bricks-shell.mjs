#!/usr/bin/env node
// F-142-T04: the Angular add-on's 🧱 Bricks app shell. Run from the template clone:
//   node tools/bricks-shell.mjs <folder with angular.json>
// For each application project (a project with UI) it wires the shell as 𖣂 NERV does: @voidbrain/bricks pinned at
// its latest release (kept when already a dependency), its stylesheet first in the build styles, and the base theme on
// <body>. A workspace with no application project has no UI and is left as it was.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BRICKS_CSS = 'node_modules/@voidbrain/bricks/styles/bricks.css';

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

const pkgText = readFileSync(file('package.json'), 'utf8');
const pkg = JSON.parse(pkgText);
let version = pkg.dependencies?.['@voidbrain/bricks'];
if (version) console.log(`@voidbrain/bricks ${version} is already a dependency: kept.`);
else {
  version = execFileSync('npm', ['view', '@voidbrain/bricks', 'version'], { cwd: target, encoding: 'utf8' }).trim();
  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    console.error(`npm view @voidbrain/bricks version gave "${version}", not a release.`);
    process.exit(1);
  }
  pkg.dependencies = { ...pkg.dependencies, '@voidbrain/bricks': version };
  writeFileSync(file('package.json'), JSON.stringify(pkg, null, 2) + '\n');
  try {
    execFileSync('npm', ['install'], { cwd: target, stdio: 'inherit' });
  } catch {
    writeFileSync(file('package.json'), pkgText);
    console.error(`npm install failed: package.json left as it was; nothing wired.`);
    process.exit(1);
  }
  console.log(`@voidbrain/bricks ${version} installed, pinned.`);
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
  const index = options.index?.input ?? options.index ?? join(project.sourceRoot ?? 'src', 'index.html');
  const html = existsSync(file(index)) ? readFileSync(file(index), 'utf8') : '';
  if (/<body\b/.test(html) && !/<body\b[^>]*\bdata-bx-theme=/.test(html)) {
    writeFileSync(file(index), html.replace(/<body\b/, '<body data-bx-theme="base"'));
    console.log(`${name}: <body data-bx-theme="base"> in ${index}.`);
  }
}
if (changed) writeFileSync(file('angular.json'), JSON.stringify(workspace, null, 2) + '\n');
