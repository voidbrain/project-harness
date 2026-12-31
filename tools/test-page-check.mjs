// F-173-T48: one check of every page of an app (angular/tools/page-check.mjs), on invented pages, and the rule that no
// route is left out in silence. Run with: npm run test:tools.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkPages } from '../angular/tools/page-check.mjs';
import { ANGULAR } from '../angular/tools/instruction-angular.mjs';
import { SETTINGS, driver } from './page-fixture.mjs';

/** What the check says about one page. */
async function said(t, page, settings = {}, options) {
  const folder = mkdtempSync(join(tmpdir(), 'pages '));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const app = driver({ '/': page }, options);
  const report = await checkPages({ ...SETTINGS, ...settings }, { ...app, folder });
  return { ...report, app, folder };
}
// each page waits far more than it works
describe('the page check', { concurrency: 8 }, () => {
  const CLEAN = '<main><h1 data-box="0 0 300 30">Your orders</h1><button data-box="0 40 80 20">Save</button></main>';
  const works = (window) =>
    window.document.querySelector('button').addEventListener('click', (e) => e.target.classList.toggle('on'));

  test('a clean page passes, and every view of it has a picture for the reviewer of the look', async (t) => {
    const { faults, text, app, folder } = await said(t, { html: CLEAN, run: works }, { languages: ['en', 'it'] });
    assert.deepEqual(faults, [], text);
    const list = JSON.parse(readFileSync(join(folder, 'index.json'), 'utf8'));
    assert.equal(list.length, 12, 'two languages, three widths, light and dark');
    assert.deepEqual(
      list.map((p) => join(folder, p.file)),
      app.pictures,
    );
    assert.deepEqual(
      [...new Set(list.map((p) => `${p.route} ${p.width} ${p.theme}`))],
      ['/ 390 light', '/ 390 dark', '/ 768 light', '/ 768 dark', '/ 1440 light', '/ 1440 dark'],
    );
    assert.equal(new Set(app.pictures).size, 12);
  });

  // [what it is, the page, what the check says]
  const FAULTS = [
    [
      'wider than the page',
      '<div data-wide data-box="0 0 500 20">Orders</div>',
      /^\/: wider: div "Orders".*\(en 390 light, en 390 dark/m,
    ],
    [
      'cut by its box',
      '<div style="overflow: hidden" data-box="0 0 50 20"><p data-text="0 0 90 20">Your orders</p></div>',
      /^\/: cut: p "Your orders"/m,
    ],
    [
      'cut only with long words',
      '<p style="overflow: hidden" data-box="0 0 50 20" data-fits="8">Orders</p>',
      /^\/: cut: p "Orders.* with long words/m,
    ],
    [
      'a button under something',
      '<button data-box="0 0 80 20">Save</button><footer data-box="0 0 390 40">Shop</footer>',
      /^\/: covered: button "Save" is under footer/m,
    ],
    [
      'a text under something painted',
      '<p data-box="0 0 80 20">Orders</p><footer style="background-color: red" data-box="0 0 390 40"></footer>',
      /^\/: covered: p "Orders" is under footer/m,
    ],
    [
      'a token that nobody declares',
      { html: '<p>Orders</p>', css: 'p { background: var(--papr); }' },
      /^\/: colours: --papr is used .* and not declared/m,
    ],
    ['the number of a record', '<p>Orders come with F-012-T03</p>', /^\/: words: p .*F-012-T03/m],
    ['a name of the code', '<p>The orderList is empty</p>', /^\/: words: p .*orderList/m],
    ['a name of the code that only a reader hears', '<img alt="order_list">', /^\/: words: img .*order_list/m],
    ['a value that is none', '<p>undefined</p>', /^\/: words: p .*undefined/m],
    [
      'only the mouse',
      '<div style="cursor: pointer">Open</div>',
      /^\/: keyboard: div "Open" works only with the mouse/m,
    ],
    ['not reached with Tab', '<button tabindex="-1">Save</button>', /^\/: keyboard: button "Save" is not reached/m],
    [
      'Enter does nothing',
      '<div role="button" tabindex="0">Save</div>',
      /^\/: keyboard: div "Save": Enter does nothing/m,
    ],
    [
      'the focus is lost when the button goes',
      {
        html: '<main><button>Delete</button></main>',
        run: ({ document }) => {
          const button = document.querySelector('button');
          button.addEventListener('click', () => button.remove());
        },
      },
      /^\/: keyboard: button "Delete": the focus is lost/m,
    ],
  ];
  for (const [name, page, says] of FAULTS)
    test(`it finds: ${name}`, async (t) => {
      const { text, faults } = await said(t, page);
      assert.match(text, says);
      assert.ok(faults.length > 0);
    });

  test('what is close to a fault passes', async (t) => {
    const { text } = await said(t, {
      html: `<div style="overflow: auto" data-box="0 0 50 20"><p data-text="0 0 90 20">Your orders</p></div>
      <span style="overflow: hidden" data-box="0 90 1 1"><b data-text="0 90 90 20">For a reader</b></span>
      <article data-box="0 200 300 80"><p data-box="0 200 90 20">Blue lamp</p><a href="https://other.example" data-box="0 200 300 80" data-text="0 240 60 20">More</a></article>
      <i style="font-family: 'Shop Icons'">arrow_back</i>
      <p data-box="0 300 90 20">Write to order_desk@shop.example, on your iPhone or macOS, in UTF-8</p>
      <div role="tablist"><button role="tab" data-box="0 400 50 20">New</button><button role="tab" tabindex="-1" data-box="60 400 50 20">Old</button></div>`,
      css: 'p { color: var(--maybe, var(--ink)); }',
      run: ({ document }) => {
        for (const tab of document.querySelectorAll('[role=tab]')) tab.addEventListener('click', () => {});
      },
    });
    assert.equal(text, '');
  });

  const dialog = ({ focus = true, escape = true, back = true } = {}) => ({
    html: '<button id="open" data-box="0 0 80 20">Add</button><div role="dialog" aria-modal="true" hidden data-box="0 100 200 90"><button id="close" data-box="0 110 80 20">Close</button></div>',
    run: ({ document }) => {
      const [opener, box, close] = ['#open', '[role=dialog]', '#close'].map((s) => document.querySelector(s));
      opener.addEventListener('click', () => {
        box.hidden = false;
        if (focus) close.focus();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || !escape) return;
        box.hidden = true;
        if (back) opener.focus();
        else close.blur();
      });
    },
  });
  test('a dialog takes the focus, closes with Escape and gives the focus back', async (t) => {
    assert.equal((await said(t, dialog())).text, '');
    assert.match((await said(t, dialog({ focus: false }))).text, /"Add": .*the focus is behind the dialog/);
    assert.match((await said(t, dialog({ escape: false }))).text, /"Add": Escape does not close/);
    assert.match((await said(t, dialog({ back: false }))).text, /"Add": after Escape the focus is not back/);
  });

  test("the pairs of the app's own theme have their contrast, in the theme that breaks it", async (t) => {
    const html = '<p>Orders</p>';
    const css = '[data-theme=dark] { --faint: rgb(60, 60, 60); } [data-theme=light] { --faint: rgb(90, 90, 90); }';
    const pairs = (pair) => ({ pairs: [{ text: '--faint', on: '--paper', ...pair }] });
    const { text } = await said(t, { html, css }, pairs());
    assert.match(text, /^\/: colours: --faint on --paper: contrast 1\.\d+, needs 4\.5 \(en 390 dark/m);
    assert.doesNotMatch(text, /light/);
    assert.equal((await said(t, { html, css }, pairs({ least: 1.5 }))).text, '');
    assert.match((await said(t, html, pairs())).text, /--faint .*not declared/);
  });

  test('a view that the app does not follow is a fault, never a pass', async (t) => {
    const { html, run } = { html: CLEAN, run: works };
    for (const [ignores, says] of [
      ['width', /view: the page is 1000 px wide, asked 390/],
      ['language', /view: the page says language "xx", asked "en"/],
      ['theme', /view: light and dark look the same/],
    ])
      assert.match((await said(t, { html, run }, {}, { ignores: [ignores] })).text, says);
    const except = [{ fault: 'view', reason: 'The shop has one theme.' }];
    assert.equal((await said(t, { html, run }, { except }, { ignores: ['theme'] })).text, '');
  });

  test('an exception has its reason, holds for its fault alone, and goes when nothing needs it', async (t) => {
    const page = '<div class="old" data-wide data-box="0 0 500 20">Orders of F-012</div>';
    const except = [{ fault: 'wider', selector: '.old', reason: 'A drawing.' }];
    const { text } = await said(t, page, { except });
    assert.doesNotMatch(text, /wider/);
    assert.match(text, /words: .*F-012/);
    assert.match(
      (await said(t, '<p>Orders</p>', { except })).text,
      /the exception for wider at \.old .*nothing needs it/,
    );
  });

  test('settings that would check less than they say are refused', async () => {
    for (const [settings, says] of [
      [{ routes: [] }, /pageCheck\.routes/],
      [{ languages: undefined }, /pageCheck\.languages/],
      [{ pairs: undefined }, /pageCheck\.pairs/],
      [{ pairs: [{ text: 'ink', on: '--paper' }] }, /pageCheck\.pairs/],
      [{ leftOut: [{ route: '/old' }] }, /\/old.*reason/],
      [{ leftOut: [{ route: '/', reason: 'Old.' }] }, /\/ is in routes and in leftOut/],
      [{ except: [{ fault: 'cut', selector: 'p' }] }, /pageCheck\.except.*reason/],
      [{ except: [{ fault: 'cut', reason: 'Old.' }] }, /pageCheck\.except.*selector/],
      [{ except: [{ fault: 'ugly', selector: 'p', reason: 'Old.' }] }, /pageCheck\.except.*fault/],
      [{ wdiths: [390] }, /wdiths/],
    ])
      await assert.rejects(checkPages({ ...SETTINGS, ...settings }, driver({ '/': CLEAN })), says);
  });
});

// ------------------------------------------------------------------------------------------------- no route in silence
const ROUTES = `import { Shop } from './shop';
export const routes = [
  { path: '', component: Shop },
  { path: 'old', redirectTo: 'orders' },
  {
    path: 'orders',
    children: [{ path: '', component: Shop }, { path: ':id', component: Shop }],
  },
  { path: 'desk', loadChildren: () => import('./desk/desk.routes').then((m) => m.DESK) },
];
`;
// the impact map's own list, which had the name `pages` first (tools/impact-map.mjs)
const MAPS = [{ title: 'Every control', path: 'docs/controls.md' }];
const DESK = "export const DESK = [{ path: 'day', component: Day }];\n";
test('the rule names each route that the page check leaves out without a reason', () => {
  const rule = ANGULAR.find((r) => r.name === 'pages-checked');
  const about = (pageCheck, more = {}) => {
    const files = {
      'src/app/app.routes.ts': ROUTES,
      'src/app/desk/desk.routes.ts': DESK,
      'e2e/pages.spec.ts': "import { checkPages } from '../tools/page-check.mjs';\n",
      ...more,
    };
    const root = fileURLToPath(new URL('..', import.meta.url)); // whose TypeScript reads the routes
    const here = { root, stamp: { pages: MAPS, pageCheck }, files: Object.keys(files), read: (f) => files[f] };
    return rule
      .find(here)
      .map(([file, wrong]) => `${file}: ${wrong}`)
      .join('\n');
  };
  const all = { ...SETTINGS, routes: ['/', '/orders', '/orders/7'], leftOut: [{ route: '/desk/day', reason: 'Old.' }] };
  assert.equal(about(all), '');
  const less = about({ ...SETTINGS });
  for (const route of ['/orders', '/orders/:id', '/desk/day']) assert.ok(less.includes(`leaves out ${route} `), less);
  assert.doesNotMatch(less, /\/old/);
  assert.match(about(undefined), /no "pageCheck" in \.harness\.json/);
  assert.match(about({ ...all, leftOut: [{ route: '/desk/day' }] }), /reason/);
  assert.match(about(all, { 'e2e/pages.spec.ts': 'x\n' }), /no browser test runs tools\/page-check\.mjs/);
});

test('the settings stand beside the list of links of the impact map, and both checks pass', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'both '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'tools'));
  mkdirSync(join(root, 'docs/agents'), { recursive: true });
  const stamp = { impact: [], pages: MAPS, pageCheck: { ...SETTINGS, routes: ['/'] } };
  writeFileSync(join(root, '.harness.json'), JSON.stringify(stamp));
  cpSync(new URL('../core/tools/impact-map.mjs', import.meta.url), join(root, 'tools/impact-map.mjs'));
  execFileSync(process.execPath, [join(root, 'tools/impact-map.mjs')], { cwd: root });
  assert.match(
    readFileSync(join(root, 'docs/agents/impact-map.md'), 'utf8'),
    /\[Every control\]\(\.\.\/controls\.md\)/,
  );
  const files = {
    'src/app/app.routes.ts': "export const routes = [{ path: '', component: Shop }];\n",
    'e2e/pages.spec.ts': "import { checkPages } from '../tools/page-check.mjs';\n",
  };
  const here = {
    root: fileURLToPath(new URL('..', import.meta.url)),
    stamp,
    files: Object.keys(files),
    read: (f) => files[f],
  };
  assert.deepEqual(ANGULAR.find((r) => r.name === 'pages-checked').find(here), []);
});

// ---------------------------------------------------------------------- F-173-T93: routes that cannot be read are named
const E2E = { 'e2e/pages.spec.ts': "import { checkPages } from '../tools/page-check.mjs';\ntest('@axe', go);\n" };
/** What one rule finds in an invented project, and why it does not look, if it does not. */
const looked = (name, files, stamp = {}) => {
  const rule = ANGULAR.find((r) => r.name === name);
  const root = fileURLToPath(new URL('..', import.meta.url));
  const here = { root, stamp, files: Object.keys(files), read: (f) => files[f] ?? '', parse: JSON.parse };
  return { said: (rule.find(here) ?? []).map(([f, wrong]) => `${f}: ${wrong}`).join('\n'), idle: rule.idle?.(here) };
};
const only = (...routes) => ({ pageCheck: { ...SETTINGS, routes } });

test('what a list of routes holds and is no route written out is named with its file and line', () => {
  for (const [what, list, line] of [
    ['a spread of another list', "[\n  { path: 'shop', component: Shop },\n  ...ADMIN,\n]", 3],
    ['a path kept in a constant', "[\n  { path: 'shop', component: Shop },\n  { path: BANK, component: Bank },\n]", 3],
    [
      'a path that is put together',
      "[\n  { path: 'shop', component: Shop },\n  { path: `x/${ID}`, component: Bank },\n]",
      3,
    ],
    ['a call', "[\n  { path: 'shop', component: Shop },\n  bankRoute(),\n]", 3],
    ['a name', "[\n  { path: 'shop', component: Shop },\n  bank,\n]", 3],
    ['a matcher', "[\n  { path: 'shop', component: Shop },\n  { matcher: byName, component: Bank },\n]", 3],
    ['children kept elsewhere', "[\n  { path: 'shop', component: Shop },\n  { path: 'bank', children: BANK },\n]", 3],
    ['only a spread', '[...ADMIN]', 1],
    ['a call that makes the whole list', 'makeRoutes()', 1],
  ]) {
    const files = { ...E2E, 'src/app/app.routes.ts': `export const routes: Routes = ${list};\n` };
    const { said } = looked('routes-read', files, only('/shop', '/bank'));
    assert.match(said, new RegExp(`^src/app/app\\.routes\\.ts: line ${line}: `), what);
  }
});

test('routes written out are read in silence: redirects, a page for the rest, lazy lists and a constant of another kind', () => {
  const files = {
    ...E2E,
    'src/app/app.routes.ts': `${ROUTES.replace('];', "  { path: '**', component: Shop },\n  { path: OLD, redirectTo: 'orders' },\n];")}const sizes = [...SMALL];\n`,
    'src/app/desk/desk.routes.ts': DESK,
  };
  assert.equal(looked('routes-read', files, only('/')).said, '');
});

test('a list that is loaded is read the same way', () => {
  const files = {
    ...E2E,
    'src/app/app.routes.ts': ROUTES,
    'src/app/desk/desk.routes.ts': "export const DESK = [\n  { path: 'day', component: Day },\n  ...MORE,\n];\n",
  };
  assert.match(looked('routes-read', files, only('/')).said, /^src\/app\/desk\/desk\.routes\.ts: line 3: /);
});

test('an app whose routes are not found is told so, never counted as 0; the file can be named', () => {
  const app =
    "import { provideRouter } from '@angular/router';\nexport const routes = [\n  { path: 'shop', component: Shop },\n];\n";
  const files = { ...E2E, 'web/src/app.ts': app, 'web/src/main.ts': 'bootstrapApplication(App);\n' };
  const none = looked('routes-read', files, only('/shop'));
  assert.match(none.said, /no routes file is found.*pageCheck\.routesIn.*, together with the page check/);
  for (const rule of ['pages-checked', 'axe-per-route'])
    assert.match(looked(rule, files, only('/shop')).idle, /no routes file is found/, rule);
  const named = { pageCheck: { ...SETTINGS, routes: ['/shop'], routesIn: 'web/src/app.ts' } };
  assert.equal(looked('routes-read', files, named).said, '');
  assert.equal(looked('pages-checked', files, named).said, '');
  assert.equal(looked('pages-checked', files, named).idle, '');
  const less = { pageCheck: { ...named.pageCheck, routes: ['/'] } };
  assert.match(looked('pages-checked', files, less).said, /web\/src\/app\.ts: .*leaves out \/shop/);
  assert.match(looked('axe-per-route', files, named).said, /web\/src\/app\.ts: the axe pass leaves out \/shop/);
});

test('a named file that is gone or holds no routes is told, and the setting is a path or a list of paths', () => {
  const files = { ...E2E, 'web/src/app.ts': 'bootstrapApplication(App);\n' };
  const at = (routesIn) => ({ pageCheck: { ...SETTINGS, routesIn } });
  assert.match(looked('routes-read', files, at('web/src/gone.ts')).said, /web\/src\/gone\.ts.*is not in this project/);
  assert.match(
    looked('routes-read', files, at(['web/src/app.ts'])).said,
    /web\/src\/app\.ts: it holds no list of routes/,
  );
  assert.match(
    looked('pages-checked', { ...files, 'src/app/app.routes.ts': ROUTES }, at(5)).said,
    /pageCheck\.routesIn/,
  );
});

test('an app of one page without routes is one page, and it is looked at', () => {
  const files = {
    ...E2E,
    'src/main.ts': "import { bootstrapApplication } from '@angular/platform-browser';\nbootstrapApplication(App);\n",
  };
  assert.equal(looked('routes-read', files, only('/')).said, '');
  assert.match(looked('routes-read', files).said, /src\/main\.ts: .*one page/);
  assert.match(looked('routes-read', { 'src/main.ts': files['src/main.ts'] }, only('/')).said, /one page/);
});

test('a project without an app, and the harness itself, have nothing to look for', () => {
  assert.equal(looked('routes-read', { 'src/lib/a.ts': 'export class A {}\n' }).said, '');
  assert.equal(looked('routes-read', { 'src/main.spec.ts': 'bootstrapApplication(App);\n' }).said, '');
});

test('pages-checked and axe-per-route say when nothing runs them', () => {
  const files = { 'src/app/app.routes.ts': ROUTES };
  assert.match(looked('pages-checked', files).idle, /no "pageCheck"/);
  assert.match(looked('pages-checked', files, only('/')).idle, /no browser test runs/);
  assert.match(looked('axe-per-route', files).idle, /no browser test tagged @axe/);
  assert.equal(looked('axe-per-route', { ...files, ...E2E }).idle, '');
});
