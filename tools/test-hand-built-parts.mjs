// What check:conventions counts as a hand-built part or look, and what it does not. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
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

// F-174-T05: the count falls when a part is gone from the page, and not when its markup is written once and drawn as often.
const ROLES =
  '{ "version": 1, "roles": [{ "role": "button", "part": "bx-button", "match": ["button"] }, { "role": "tabs", "part": "bx-tabs", "match": ["[role=tablist]"] }] }';
const LEDGER = 'docs/ui-baseline.json';
/** An invented project in git whose main branch holds these files and their count; `run` checks, `land` makes main. */
const garden = (t, files) => {
  const dir = mkdtempSync(join(tmpdir(), 'joined parts '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const put = (more) => {
    for (const [path, text] of Object.entries(more)) {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      if (text === null) rmSync(join(dir, path));
      else writeFileSync(join(dir, path), text);
    }
  };
  const git = (...args) => {
    const who = ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid'];
    const r = spawnSync('git', [...who, ...args], { cwd: dir, encoding: 'utf8', maxBuffer: 1024 * 1024 });
    assert.equal(r.status, 0, r.stderr);
  };
  const run = (...args) => {
    const r = spawnSync(process.execPath, ['tools/check-conventions.mjs', ...args], { cwd: dir, encoding: 'utf8' });
    return { code: r.status, out: r.stdout + r.stderr };
  };
  const land = () => {
    git('add', '-A');
    git('commit', '-q', '--allow-empty', '-m', 'main');
    git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  };
  const list = () => JSON.parse(readFileSync(join(dir, LEDGER), 'utf8'));
  put({
    '.gitignore': 'node_modules\ntools\n',
    '.harness.json': '{}',
    'package.json': '{ "name": "garden", "dependencies": { "@angular/core": ">=18", "@lib/ui": "1.0.0" } }',
    'node_modules/@lib/ui/ui-roles.json': ROLES,
    ...files,
  });
  cpSync(resolve('angular/tools'), join(dir, 'tools'), { recursive: true });
  symlinkSync(resolve('node_modules/typescript'), join(dir, 'node_modules/typescript'));
  git('init', '-q', '-b', 'main');
  assert.equal(run('--baseline').code, 0, run('--baseline').out);
  land();
  return { put, run, land, list };
};
const part = (selector, template, more = '') =>
  `@Component({ selector: 'app-${selector}', template: \`${template}\` })\nclass ${selector[0].toUpperCase()}${selector.slice(1)} {${more}}\n`;
const THREE = '<button>Dig</button><p>or</p><button>Sow</button><button>Rest</button>';
const JOINED = {
  'a template drawn three times': {
    'src/app/bed.ts': part(
      'bed',
      '<ng-template #act let-name><button>{{ name }}</button></ng-template>' +
        ['Dig', 'Sow', 'Rest']
          .map((n) => `<ng-container *ngTemplateOutlet="act; context: { $implicit: '${n}' }" />`)
          .join(''),
    ),
  },
  'a component used three times': {
    'src/app/bed.ts': part('bed', '<app-act name="Dig" /><app-act name="Sow" /><app-act name="Rest"></app-act>'),
    'src/app/act.ts': part('act', '<button><ng-content /></button>'),
  },
  'a loop over a list that is written out': {
    'src/app/bed.ts': part('bed', "@for (n of ['Dig', 'Sow', 'Rest']; track n) { <button>{{ n }}</button> }"),
  },
  'a loop over a list of the component': {
    'src/app/bed.ts': part(
      'bed',
      '@for (n of acts(); track n) { @if (n) { <button>{{ n }}</button> } }',
      " readonly acts = signal([{ n: 'Dig, deep' }, { n: 'Sow' }, { n: 'Rest' }]); ",
    ),
  },
};

for (const [name, files] of Object.entries(JOINED))
  test(`F-174-T05: markup joined in ${name} leaves the count where it was`, (t) => {
    const { put, run, land, list } = garden(t, { 'src/app/bed.ts': part('bed', THREE) });
    assert.equal(list().total, 3);
    put(files);
    const r = run();
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /joined[\s\S]*still drawn[\s\S]*the count stays 3[\s\S]*shared part[\s\S]*--baseline/);
    assert.equal(run('--baseline').code, 0);
    assert.equal(list().total, 3);
    assert.equal(run().code, 0, run().out);
    // and it stays there once it is on main, whoever writes the list
    land();
    assert.equal(run('--baseline').code, 0);
    assert.equal(list().total, 3);
    const { joined, ...without } = list();
    assert.deepEqual(joined, { button: 2 });
    put({ [LEDGER]: JSON.stringify({ ...without, total: 1 }) });
    assert.match(run().out, /the count stays 3/);
    // a shared part in its place takes all three away
    put(
      Object.fromEntries(
        Object.entries(files).map(([path, text]) => [path, text.replaceAll(/<(\/?)button/g, '<$1bx-button')]),
      ),
    );
    assert.match(run().out, /went down to 0 \(baseline \d\)/);
    assert.equal(run('--baseline').code, 0);
    assert.equal(list().total, 0);
  });

test('F-174-T05: one that leaves the page lowers the count, joined or not', (t) => {
  const { put, run, land, list } = garden(t, { 'src/app/bed.ts': part('bed', THREE) });
  put({ 'src/app/bed.ts': part('bed', THREE.replace('<button>Rest</button>', '')) });
  assert.match(run().out, /went down to 2 \(baseline 3\)/);
  put(JOINED['a component used three times']);
  assert.equal(run('--baseline').code, 0);
  land();
  put({ 'src/app/bed.ts': part('bed', '<app-act name="Dig" /><app-act name="Sow" />') });
  assert.match(run().out, /went down to 2 \(baseline 3\)/);
  assert.equal(run('--baseline').code, 0);
  assert.deepEqual([list().total, list().joined], [2, { button: 1 }]);
});

test('F-174-T05: right work on a project with joined parts is not asked anything', (t) => {
  const { put, run, list } = garden(t, {
    'src/app/act.ts': part('act', '<button role="tablist"><ng-content /></button>'),
    'src/app/bed.ts': part('bed', '<app-act name="Dig" /><app-act name="Sow" />'),
  });
  assert.deepEqual([list().total, list().joined], [2, undefined]);
  // a part of the project on one more page, other words, and a loop over what only the running app knows
  put({
    'src/app/path.ts': part('path', '<app-act name="Walk" />@for (b of beds(); track b) { <p>{{ b }}</p> }'),
    'src/app/bed.ts': part('bed', '<app-act name="Dig" /><app-act name="Plant" />'),
  });
  assert.equal(run().code, 0, run().out);
});

test('F-174-T05: two equal rules joined in one are no new hand-built rule', (t) => {
  const body = '{ margin: 0; color: var(--ink) }';
  for (const [apart, joined] of [
    [`.bed h2 ${body}\n.tree h2 ${body}\n`, `.bed, .tree { h2 ${body} }\n`],
    [`app-bed h2 ${body}\napp-tree h2 ${body}\n`, `app-bed, app-tree { & > p { top: 0 } h2 ${body} }\n`],
    [`.bed h2 ${body}\n.bed h3 ${body}\n.bed h4 ${body}\n`, `.bed :is(h2, h3, h4) ${body}\n`],
  ]) {
    const { put, run, list } = garden(t, { 'src/styles.scss': apart });
    assert.equal(list().total, 0);
    put({ 'src/styles.scss': joined });
    assert.equal(run().code, 0, `${joined}${run().out}`);
  }
});

test('F-174-T05: a rule for a plain element counts in whatever it stands', (t) => {
  for (const [styles, n] of [
    ['h2 { margin: 0 }', 1],
    ['@media print { h2, h3 { margin: 0 } }', 2],
    ['body { h2 { margin: 0 } }', 1],
    [':is(h2, .bed) { margin: 0 }', 1],
    ['.bed, main { h2 { margin: 0 } }', 1],
    ['@layer base { .bed { h2 { margin: 0 } } }', 0],
  ]) {
    const { out } = check(t, { 'src/styles.scss': styles });
    assert.equal(Number(/: (\d+) hand-built rule for a plain element/.exec(out)?.[1] ?? 0), n, `${styles}: ${out}`);
  }
});

test('F-174-T05: what stands in a text of the styles opens no rule, ends none and is no comment', (t) => {
  for (const styles of [
    ".bed { content: '} @font-face {'; font-family: Hand }",
    '.bed { content: "a;b}@font-face{"; font-family: Hand }',
    ".a { content: '/*' } .bed { border: 1px solid red } .b { content: '*/' }",
    ".bed { content: 'x { border: 1px solid red }'; font-family: Hand }",
  ])
    for (const files of [{ 'src/app/bed.css': styles, 'src/app/bed.ts': page('')['src/app/bed.ts'] }, page(styles)]) {
      const { out } = check(t, files);
      assert.match(out, /src\/app\/bed\.(?:ts|css): 1 hand-built look/, styles);
    }
});

test('F-174-T05: an upgrade of the harness alone is asked for a lower count, and is told why', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'upgrade alone '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  cpSync(resolve('core/tools'), join(dir, 'tools'), { recursive: true });
  mkdirSync(join(dir, 'docs'));
  writeFileSync(
    join(dir, LEDGER),
    '{ "version": 2, "kinds": [], "total": 3, "files": { "src/a.html": { "button": 3 } } }',
  );
  const conventions = { uiReconciled: { version: '2.0.0', total: 3, previous: 3 } };
  writeFileSync(join(dir, '.harness.json'), JSON.stringify({ version: '2.0.0', conventions }));
  const r = spawnSync(process.execPath, ['tools/check-freshness.mjs'], { cwd: dir, encoding: 'utf8' });
  assert.match(r.stdout + r.stderr, /did not go down at the 2\.0\.0 reconcile \(3, previous 3\)/);
  assert.match(r.stdout + r.stderr, /every upgrade[^\n]*also when the shared library has no new version[^\n]*because/);
  assert.match(readFileSync('docs/apply/reconcile.md', 'utf8'), /also when the shared library has no new version/);
});

test('F-174-T05: a block on the root of the page holds nothing back', (t) => {
  const root = { 'src/index.html': '<html class="garden"><body class="day wide"><app-root></app-root></body></html>' };
  for (const [styles, n] of [
    ['body.day { h2 { margin: 0 } }', 1],
    [':root[data-season] { h2 { margin: 0 } }', 1],
    ['.garden { h2, h3 { margin: 0 } }', 2],
    ['.day.wide { h2 { margin: 0 } }', 1],
    ['.garden .bed { h2 { margin: 0 } }', 0],
    ['.bed { h2 { margin: 0 } }', 0],
  ]) {
    const { out } = check(t, { ...root, 'src/styles.scss': styles });
    assert.equal(Number(/: (\d+) hand-built rule for a plain element/.exec(out)?.[1] ?? 0), n, `${styles}: ${out}`);
  }
});

test('F-174-T05: the upgrade notes say that a total can rise', () => {
  assert.match(readFileSync('docs/apply/upgrades/18-10.md', 'utf8'), /can rise[^\n]*:is\(/);
});
