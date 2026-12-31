// F-173-T75: a list that was cut says so, with the number that is left. The shared check takes a project's own lists;
// every case here is an invented project. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cut, cutLine, cutListProblems } from '../core/tools/cut-lists.mjs';

const items = (n) => Array.from({ length: n }, (_, i) => `item-${i + 1}`);

test('a list within its limit is whole: nothing is left, nothing is said', () => {
  assert.deepEqual(cut(items(3), 3), { shown: items(3), left: 0 });
  assert.equal(cutLine(0), '');
});

test('a list over its limit shows the limit and counts what is left', () => {
  assert.deepEqual(cut(items(9), 4), { shown: items(4), left: 5 });
  assert.equal(cutLine(5), '… and 5 more');
  assert.equal(cutLine(1, 'file'), '… and 1 more file');
});

// an invented project: a shop that lists its late orders, five at most
const SHOP = 5;
const honest = (n) => {
  const { shown, left } = cut(items(n), SHOP);
  return [...shown, cutLine(left, 'order')].filter(Boolean).join('\n');
};
const silent = (n) => items(n).slice(0, SHOP).join('\n');
const wrongCount = (n) => `${items(n).slice(0, SHOP).join('\n')}\n… and more`;

test('a project whose list says what is left has no problem', () => {
  assert.deepEqual(cutListProblems([{ name: 'late orders', limit: SHOP, render: honest }]), []);
});

test('a list that is cut in silence is named', () => {
  const found = cutListProblems([{ name: 'late orders', limit: SHOP, render: silent }]);
  assert.equal(found.length, 1);
  assert.match(found[0], /late orders/);
});

test('a list that says "more" without the number is named', () => {
  assert.equal(cutListProblems([{ name: 'late orders', limit: SHOP, render: wrongCount }]).length, 1);
});

test('each list of a project is judged on its own', () => {
  const found = cutListProblems([
    { name: 'late orders', limit: SHOP, render: honest },
    { name: 'open carts', limit: SHOP, render: silent },
  ]);
  assert.equal(found.length, 1);
  assert.match(found[0], /open carts/);
});

test('a list that shows nothing is named, not passed', () => {
  assert.equal(cutListProblems([{ name: 'empty', limit: 2, render: () => '' }]).length, 1);
});

test('the style guides say that a cut list gives the number that is left', () => {
  for (const page of ['core/docs/STYLE-GUIDE.md', 'docs/STYLE-GUIDE.md']) {
    const said = readFileSync(page, 'utf8')
      .split('\n')
      .find((l) => l.includes('A list that was cut says so'));
    assert.match(said ?? '', /number that is left/, page);
    assert.match(said ?? '', /cut-lists/, page);
  }
});
