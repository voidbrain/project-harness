// F-173-T92: a design page stands in the folder of its subject, never loose in docs/design; `designSubjects` in
// .harness.json, when set, names the subjects. A folder that no record names is mock-named's (instruction-records.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DESIGN } from '../core/tools/design-folders.mjs';

const [rule] = DESIGN;
const here = (added, stamp = {}) => ({
  stamp,
  is: (how, re) => (how === 'A' ? added.filter((f) => re.test(f)) : []),
});

test('a page put loose in docs/design is refused', () => {
  const found = rule.find(here(['docs/design/orchard-plan.md']));
  assert.equal(found.length, 1);
  assert.equal(found[0][0], 'docs/design/orchard-plan.md');
  assert.match(found[0][1], /folder of its subject/);
});

test('the page that lists the folder, and a loose page that only gets another name, are accepted', () => {
  assert.deepEqual(rule.find(here(['docs/design/README.md', 'docs/design/index.html'])), []);
  const renamed = (from) => ({ ...here(['docs/design/new.md']), moved: new Map([['docs/design/new.md', from]]) });
  assert.deepEqual(rule.find(renamed('docs/design/old.md')), []);
  assert.equal(rule.find(renamed('docs/design/orchard/old.md')).length, 1, 'a page that leaves its folder');
});

test('a page in the folder of its subject is accepted', () => {
  assert.deepEqual(rule.find(here(['docs/design/orchard/plan.md', 'docs/design/orchard/deep/mock.png'])), []);
});

test('pages elsewhere are not its business', () => {
  assert.deepEqual(rule.find(here(['docs/orchard.md', 'src/design/loose.md'])), []);
});

test('with designSubjects set, a folder it does not name is refused', () => {
  const stamp = { designSubjects: ['orchard'] };
  assert.deepEqual(rule.find(here(['docs/design/orchard/plan.md'], stamp)), []);
  const found = rule.find(here(['docs/design/harbour/plan.md', 'docs/design/harbour/mock.png'], stamp));
  assert.equal(found.length, 1);
  assert.equal(found[0][0], 'docs/design/harbour');
  assert.match(found[0][1], /designSubjects/);
});

test('a designSubjects that is not a list of names is refused', () => {
  const found = rule.find(here(['docs/design/orchard/plan.md'], { designSubjects: 'orchard' }));
  assert.equal(found.length, 1);
  assert.match(found[0][1], /designSubjects/);
});
