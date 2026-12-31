// F-173-T76: a route no page or program calls, a tool no list offers and a part no page shows are named. Run with: npm run test:tools.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { neverReached } from '../core/tools/check-unused.mjs';

const PKG = ['package.json', '{ "scripts": { "serve": "node src/server.mjs" } }'];
const SERVER = ['src/server.mjs', "app.get('/health', ok);\napp.post('/users/:id', save);\n"];

test('a route nothing calls is named; one a page or a program calls passes', () => {
  assert.deepEqual(neverReached([PKG, SERVER]), [
    'src/server.mjs:1: route /health is never called',
    'src/server.mjs:2: route /users/:id is never called',
  ]);
  const caller = ['src/client.mjs', "await fetch('/users/7', { method: 'POST' });\n"];
  assert.deepEqual(neverReached([PKG, SERVER, caller]), ['src/server.mjs:1: route /health is never called']);
  const page = ['public/index.html', '<a href="/health">status</a>\n'];
  assert.deepEqual(neverReached([PKG, SERVER, caller, page]), []);
  // a test that calls it is no caller
  assert.equal(neverReached([PKG, SERVER, caller, ['test/health.test.mjs', "get('/health');\n"]]).length, 1);
});

test('a tool no list offers is named; one a script, a workflow or another tool names passes', () => {
  const old = ['tools/old-report.mjs', 'console.log(1);\n'];
  assert.deepEqual(neverReached([PKG, old]), ['tools/old-report.mjs: no list offers it']);
  const listed = ['package.json', '{ "scripts": { "report": "node tools/old-report.mjs" } }'];
  assert.deepEqual(neverReached([listed, old]), []);
  assert.deepEqual(neverReached([PKG, old, ['.github/workflows/ci.yml', 'run: node tools/old-report.mjs\n']]), []);
  assert.deepEqual(neverReached([PKG, old, ['tools/all.mjs', "import './old-report.mjs';\n"]]), [
    'tools/all.mjs: no list offers it',
  ]);
  // a settings file of the project's own is a list too; a work record is none
  assert.deepEqual(neverReached([PKG, old, ['evals/runners.json', '{ "args": ["tools/old-report.mjs"] }']]), []);
  assert.equal(neverReached([PKG, old, ['docs/work/tasks/B-1-T01.json', '["tools/old-report.mjs"]']]).length, 1);
  assert.deepEqual(neverReached([PKG, old], { copied: [old[0]] }), []);
  assert.deepEqual(neverReached([PKG, ['tools/test-old.mjs', '']]), []);
});

test('a part no page shows is named; one a template or a route uses passes', () => {
  const card = ['src/app/card.ts', "@Component({ selector: 'app-card', template: '' })\nexport class Card {}\n"];
  assert.deepEqual(neverReached([PKG, card]), ['src/app/card.ts:1: part app-card is shown by no page']);
  assert.deepEqual(neverReached([PKG, card, ['src/app/home.html', '<app-card></app-card>\n']]), []);
  const routed = ['src/app/routes.ts', "export const routes = [{ path: 'card', component: Card }];\n"];
  assert.deepEqual(neverReached([PKG, card, routed]), []);
});
