// B-215-T03, F-157-T03: shared types that check-conventions follows to their declaration, and the saved list of those no
// registry names. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WAS_CI = process.env.CI;
const tmp = (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness shared types '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const write = (dir, files) => {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`);
  }
};
const conventionsTool = (dir) =>
  cpSync(fileURLToPath(new URL('../angular/tools/', import.meta.url)), join(dir, 'tools'), { recursive: true });
const run = (dir, tool, args = []) => {
  const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
  const r = spawnSync(process.execPath, [join(dir, 'tools', tool), ...args], { cwd: dir, env, encoding: 'utf8' });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};

// B-215-T03, late review of #638: the other barrel forms follow to the declaration too, or the barrel is named.
test('B-215-T03: check-conventions follows export type { X } without from, an import re-exported, and export { default as X }', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  const page = 'import { Alpha, Beta, Gamma, Delta, Epsilon, Zeta, Lost, run } from "../core/barrel";\n';
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    'src/core/barrel.ts': [
      "import type { Beta } from './beta';",
      "import { Gamma as G } from './gamma';",
      "import { run } from './run';",
      "import { Lost } from './missing';",
      'interface Alpha { id: string }',
      'export type { Alpha, Lost };',
      'export { Beta, G as Gamma, run };',
      "export { default as Delta } from './delta';",
      "export { default as Epsilon } from './epsilon';",
      "export { default as Zeta } from './zeta';",
      '',
    ].join('\n'),
    'src/core/beta.ts': 'export interface Beta { id: string }\n',
    'src/core/gamma.ts': 'export class Gamma {}\n',
    'src/core/run.ts': 'export function run() { return 1; }\n',
    'src/core/delta.ts': 'export default interface Delta { id: string }\n',
    'src/core/epsilon.ts': 'export default class Epsilon {}\n',
    'src/core/zeta.ts': 'interface Zeta { id: string }\nexport default Zeta;\n',
    'src/app/a.ts': page,
    'src/app/b.ts': page,
    'docs/entities.json': { version: 1, entities: [{ id: 'draft' }] },
  });
  const r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  const two = '2 pages \\(src/app/a\\.ts, src/app/b\\.ts\\)';
  // the barrel imports Beta and Gamma itself, so it is a third page for them
  const three = '3 pages \\(src/app/a\\.ts, src/app/b\\.ts, src/core/barrel\\.ts\\)';
  for (const [file, line, name, pages] of [
    ['barrel', 5, 'Alpha', two],
    ['beta', 1, 'Beta', three],
    ['gamma', 1, 'Gamma', three],
    ['delta', 1, 'Delta', two],
    ['epsilon', 1, 'Epsilon', two],
    ['zeta', 1, 'Zeta', two],
    ['barrel', 6, 'Lost', two],
  ])
    assert.match(r.out, new RegExp(`src/core/${file}\\.ts:${line}: ${name} is imported by ${pages}`), r.out);
  assert.doesNotMatch(r.out, /\brun is imported/);
});

// F-157-T03: the completeness check starts from a baseline (docs/entities-baseline.json) that only shrinks.
test('F-157-T03: check-conventions holds unlisted shared things to a baseline that only shrinks, with moves one for one', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  const page = (names, from) => `import type { ${names.join(', ')} } from "${from}";\n`;
  const both = (names, from) => ({ 'src/app/a.ts': page(names, from), 'src/app/b.ts': page(names, from) });
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    'src/core/step.ts': 'export interface Step { id: string }\n',
    'src/core/steps.ts': 'export interface Row { id: string }\n',
    'src/other/row.ts': 'export interface Row { id: number }\n',
    'src/app/a.ts': `${page(['Step'], '../core/step')}${page(['Row'], '../core/steps')}`,
    'src/app/b.ts': `${page(['Step'], '../core/step')}${page(['Row'], '../core/steps')}`,
    'docs/entities.json': { version: 1, entities: [{ id: 'draft' }] },
  });
  const file = join(dir, 'docs/entities-baseline.json');
  const listed = () => JSON.parse(readFileSync(file, 'utf8')).entries.map((e) => `${e.file}:${e.name}`);
  // Without a baseline file the check works as today.
  let r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /Step is imported by 2 pages/);
  // --baseline writes the file the first time, and names a name another source file declares too.
  r = run(dir, 'check-conventions.mjs', ['--baseline']);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(listed(), ['src/core/step.ts:Step', 'src/core/steps.ts:Row']);
  assert.match(r.out, /Row.*src\/other\/row\.ts/);
  assert.doesNotMatch(r.out, /Step.*also declared/);
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  // A shared thing in neither the registry, its allow list nor the baseline still fails.
  write(dir, {
    'src/core/more.ts': 'export class Fresh {}\n',
    'src/app/c.ts': 'import { Fresh } from "../core/more";\n',
    'src/app/d.ts': 'import { Fresh } from "../core/more";\n',
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /src\/core\/more\.ts:1: Fresh is imported by 2 pages/);
  // --baseline refuses to add it.
  r = run(dir, 'check-conventions.mjs', ['--baseline']);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /--baseline only removes: Fresh \(src\/core\/more\.ts\)/);
  assert.deepEqual(listed(), ['src/core/step.ts:Step', 'src/core/steps.ts:Row']);
  // A second declaration of a name whose old one is still there is new, not a move.
  write(dir, {
    'src/core/more.ts': 'export interface Step { id: string }\n',
    'src/app/c.ts': 'import { Step } from "../core/more";\n',
    'src/app/d.ts': 'import { Step } from "../core/more";\n',
  });
  r = run(dir, 'check-conventions.mjs', ['--baseline']);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /--baseline only removes: Step \(src\/core\/more\.ts\)/);
  // An entry that is since listed fails until the baseline is rewritten without it, which --baseline does.
  write(dir, {
    'src/core/more.ts': 'export class Fresh {}\n',
    'src/app/c.ts': 'import { Fresh } from "../core/more";\n',
    'src/app/d.ts': 'import { Fresh } from "../core/more";\n',
    'docs/entities.json': {
      version: 1,
      entities: [
        { id: 'fresh', file: 'src/core/more.ts', names: ['Fresh'] },
        { id: 'step', file: 'src/core/step.ts', names: ['Step'] },
      ],
    },
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /src\/core\/step\.ts: Step is in docs\/entities-baseline\.json .*--baseline/);
  r = run(dir, 'check-conventions.mjs', ['--baseline']);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(listed(), ['src/core/steps.ts:Row']);
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 0, r.out);
  // A move: the entry is gone, and one new entry of the same name in another file takes its place, one for one.
  write(dir, {
    'src/core/steps.ts': 'export const none = 1;\n',
    'src/core/rows.ts': 'export interface Row { id: string }\n',
    ...both(['Row'], '../core/rows'),
  });
  r = run(dir, 'check-conventions.mjs');
  assert.equal(r.code, 1, r.out);
  r = run(dir, 'check-conventions.mjs', ['--baseline']);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(listed(), ['src/core/rows.ts:Row']);
  // Two new entries of the name for one gone one: the second is new.
  write(dir, {
    'src/core/rows.ts': 'export interface Row { id: string }\n',
    'src/core/rows2.ts': 'export interface Row { id: boolean }\n',
    'src/app/a.ts': page(['Row'], '../core/rows2'),
    'src/app/b.ts': page(['Row'], '../core/rows2'),
    'src/app/c.ts': page(['Row'], '../core/rows'),
    'src/app/d.ts': page(['Row'], '../core/rows'),
  });
  r = run(dir, 'check-conventions.mjs', ['--baseline']);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /--baseline only removes: Row \(src\/core\/rows2\.ts\)/);
});

test('F-157-T03: the list of shared gaps of main holds: no entry by hand, no fresh list, no move while the old one stands', (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  const git = (...a) =>
    execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...a], {
      stdio: 'ignore',
    });
  const page = (name, from) => `import type { ${name} } from "../core/${from}";\n`;
  const check = (...args) => run(dir, 'check-conventions.mjs', args);
  const file = join(dir, 'docs/entities-baseline.json');
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    '.gitignore': 'node_modules/\ntools/\n',
    'src/app/a.ts': 'export const none = 1;\n',
    'docs/entities.json': { version: 1, entities: [{ id: 'draft' }] },
  });
  // nothing to save: no file is written, so a project that lists everything changes nothing
  assert.equal(check('--baseline').code, 0);
  assert.ok(!existsSync(file));
  write(dir, {
    'src/core/step.ts': 'export interface Step { id: string }\n',
    'src/app/a.ts': page('Step', 'step'),
    'src/app/b.ts': page('Step', 'step'),
  });
  git('init', '-q', '-b', 'main');
  git('add', '-A');
  git('commit', '-qm', 'before');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  // the first list takes what main has, not what the same change brings
  const fresh = {
    'src/core/more.ts': 'export class Fresh {}\n',
    'src/app/c.ts': page('Fresh', 'more'),
    'src/app/d.ts': page('Fresh', 'more'),
  };
  write(dir, fresh);
  let r = check('--baseline');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /Fresh \(src\/core\/more\.ts\)/);
  assert.ok(!existsSync(file));
  for (const f of Object.keys(fresh)) rmSync(join(dir, f));
  r = check('--baseline');
  assert.equal(r.code, 0, r.out);
  git('add', '-A');
  git('commit', '-qm', 'the list');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  // an entry written by hand
  write(dir, fresh);
  const entries = [
    { name: 'Fresh', file: 'src/core/more.ts' },
    { name: 'Step', file: 'src/core/step.ts' },
  ];
  write(dir, { 'docs/entities-baseline.json': { version: 1, entries } });
  for (const args of [[], ['--baseline']]) {
    r = check(...args);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /Fresh.*main/);
  }
  // a list that is taken away and written anew
  rmSync(file);
  r = check('--baseline');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /main has docs\/entities-baseline\.json/);
  assert.ok(!existsSync(file));
  git('checkout', '-q', '--', 'docs/entities-baseline.json');
  for (const f of Object.keys(fresh)) rmSync(join(dir, f));
  // the old one is used once now and still stands: one of the same name elsewhere is a second one, not a move
  write(dir, {
    'src/core/other.ts': 'export interface Step { id: number }\n',
    'src/app/a.ts': page('Step', 'other'),
    'src/app/c.ts': page('Step', 'other'),
  });
  r = check('--baseline');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /only removes: Step \(src\/core\/other\.ts\)/);
  // without the old one it is a move
  rmSync(join(dir, 'src/core/step.ts'));
  write(dir, { 'src/app/b.ts': 'export const none = 1;\n' });
  r = check('--baseline');
  assert.equal(r.code, 0, r.out);
  r = check();
  assert.equal(r.code, 0, r.out);
});

const started = (t) => {
  const dir = tmp(t);
  conventionsTool(dir);
  const git = (...a) =>
    execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...a], {
      stdio: 'ignore',
    });
  const page = (name, from) => `import type { ${name} } from "../core/${from}";\n`;
  write(dir, {
    'package.json': { dependencies: { '@angular/core': '>=18' } },
    'node_modules/typescript/index.js': `module.exports={ScriptTarget:{Latest:99},createSourceFile:()=>({statements:[]}),getModifiers:()=>[]};`,
    '.gitignore': 'node_modules/\ntools/\n',
    'docs/entities.json': { version: 1, entities: [{ id: 'draft' }] },
    'src/core/step.ts': 'export interface Step { id: string }\n',
    'src/core/bed.ts': '// Seed comes later\nexport interface Bed { id: string }\n',
    'src/app/a.ts': page('Step', 'step'),
    'src/app/b.ts': page('Step', 'step'),
    'src/app/c.ts': page('Bed', 'bed'),
    'src/app/d.ts': 'export const none = 1;\n',
  });
  git('init', '-q', '-b', 'main');
  const onMain = () => (
    git('add', '-A'),
    git('commit', '-qm', 'x'),
    git('update-ref', 'refs/remotes/origin/main', 'HEAD')
  );
  onMain();
  const list = join(dir, 'docs/entities-baseline.json');
  const check = (...args) => run(dir, 'check-conventions.mjs', args);
  const names = () => JSON.parse(readFileSync(list, 'utf8')).entries.map((e) => e.name);
  const entry = (name, file) => ({ name, file: `src/core/${file}.ts` });
  const byHand = (...entries) => write(dir, { 'docs/entities-baseline.json': { version: 1, entries } });
  return { dir, git, page, onMain, list, check, names, entry, byHand };
};

test('F-157-T03: the first list takes only the gaps that main itself has', (t) => {
  const { dir, page, list, check, names, entry, byHand } = started(t);
  // declared on main and used once there: the second use, which makes it a gap, is of this branch
  write(dir, { 'src/app/d.ts': page('Bed', 'bed') });
  let r = check('--baseline');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /Bed \(src\/core\/bed\.ts\)/);
  assert.ok(!existsSync(list));
  // a name that stands on main in a comment only
  write(dir, {
    'src/core/bed.ts': 'export interface Bed { id: string }\nexport interface Seed { id: string }\n',
    'src/app/d.ts': page('Seed', 'bed'),
    'src/app/e.ts': page('Seed', 'bed'),
  });
  r = check('--baseline');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /Seed \(src\/core\/bed\.ts\)/);
  // written by hand, where main has no list yet
  byHand(entry('Step', 'step'), entry('Seed', 'bed'));
  r = check();
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /Seed .*main/);
  assert.doesNotMatch(r.out, /Step .*main/);
  rmSync(list);
  write(dir, { 'src/app/e.ts': 'export const none = 1;\n' });
  r = check('--baseline');
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(names(), ['Step']);
  assert.equal(check().code, 0);
});

test('F-157-T03: without main here, a list by hand and a fresh one are said', (t) => {
  const { git, list, check, entry, byHand } = started(t);
  git('update-ref', '-d', 'refs/remotes/origin/main');
  const said = /origin\/main is not here.*entities-baseline\.json/;
  assert.match(check('--baseline').out, said, 'a fresh list');
  assert.ok(existsSync(list));
  byHand(entry('Step', 'step'));
  assert.match(check().out, said, 'a list by hand');
  // on a computer of CI, with a remote, it is refused
  git('remote', 'add', 'origin', 'https://example.invalid/a.git');
  process.env.CI = 'true';
  t.after(() => (WAS_CI === undefined ? delete process.env.CI : (process.env.CI = WAS_CI)));
  const r = check();
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, said);
});

test('F-157-T03: a broken list on main is said, and the change that repairs it passes', (t) => {
  for (const broken of ['{ "version": 1, "entries": [', '{ "version": 1, "entries": "Step" }', 'null', '{}']) {
    const { dir, onMain, list, check, names, entry, byHand } = started(t);
    write(dir, { 'docs/entities-baseline.json': broken });
    onMain();
    let r = check();
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /docs\/entities-baseline\.json must hold/, broken);
    assert.doesNotMatch(r.out, /SyntaxError|TypeError/, broken);
    byHand(entry('Step', 'step'));
    r = check();
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /on main is broken/, broken);
    byHand(entry('Step', 'step'), entry('Bed', 'bed'));
    assert.match(check().out, /Bed .*main/, 'the repair takes nothing new in');
    rmSync(list);
    r = check('--baseline');
    assert.equal(r.code, 0, r.out);
    assert.deepEqual(names(), ['Step']);
  }
});

test('F-157-T03: what main lists or allows is no gap of main, also when this branch takes the entry out', (t) => {
  const file = 'src/core/step.ts';
  for (const registry of [
    { entities: [{ id: 'step', file, names: ['Step'] }] },
    { entities: [{ id: 'step', file: 'src/core/bed.ts', names: ['Step'] }] },
    { entities: [{ id: 'step', file, names: ['Other'] }] },
    { entities: [{ id: 'draft' }], allow: [{ name: 'Step', file, reason: 'two forms' }] },
    { entities: [{ id: 'draft' }], allow: [{ module: 'steps', file, reason: 'two forms' }] },
  ]) {
    const { dir, onMain, list, check, entry, byHand } = started(t);
    const said = JSON.stringify(registry);
    write(dir, { 'docs/entities.json': { version: 1, ...registry } });
    onMain();
    write(dir, { 'docs/entities.json': { version: 1, entities: [{ id: 'draft' }] } });
    let r = check('--baseline');
    assert.equal(r.code, 1, said + r.out);
    assert.match(r.out, /Step \(src\/core\/step\.ts\)/, said);
    assert.ok(!existsSync(list), said);
    byHand(entry('Step', 'step'));
    r = check();
    assert.equal(r.code, 1, said + r.out);
    assert.match(r.out, /Step .*main/, said);
  }
  // one that main allows in another file is a gap of main
  const { dir, onMain, check, names } = started(t);
  const allow = [{ name: 'Step', file: 'src/core/bed.ts', reason: 'another one' }];
  write(dir, { 'docs/entities.json': { version: 1, entities: [{ id: 'draft' }], allow } });
  onMain();
  const r = check('--baseline');
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(names(), ['Step']);
});

test('F-157-T03: a registry on main that cannot be read gives no gaps, and it is said', (t) => {
  const { dir, onMain, list, check } = started(t);
  write(dir, { 'docs/entities.json': '{ "version": 1, "entities": [' });
  onMain();
  write(dir, { 'docs/entities.json': { version: 1, entities: [{ id: 'draft' }] } });
  const r = check('--baseline');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /docs\/entities\.json on main cannot be read/);
  assert.ok(!existsSync(list));
});
