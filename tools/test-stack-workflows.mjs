// F-173-T35: a check that is added to the CI of one stack only is refused (tools/stack-workflows.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { steps, unlikeSteps } from './stack-workflows.mjs';

const [core, angular] = ['core', 'angular'].map((stack) =>
  readFileSync(new URL(`../${stack}/.github/workflows/ci.yml`, import.meta.url), 'utf8'),
);

test('the two workflows hold the same checks', () => {
  assert.deepEqual(unlikeSteps(core, angular), []);
  for (const name of ['npm ci', 'Did this tree already pass?', 'Harness template, for the release check below'])
    assert.ok(steps(core).has(name), name);
});

test('a step that is missing, new or changed in one of them is named', () => {
  const [name, text] = [...steps(core)].find(([n]) => /merge conflict/.test(n));
  assert.match(unlikeSteps(core.replace(text, ''), angular).join(), /^core\/.*merge conflict/);
  assert.match(unlikeSteps(core, angular.replace(text, '')).join(), /^angular\/.*merge conflict/);
  const more = `${text}\n\n      - name: A new check\n        run: npm run check:new\n`;
  assert.deepEqual(unlikeSteps(core.replace(text, more), angular).length, 1);
  assert.match(unlikeSteps(core, angular.replace(text, more)).join(), /^core\/.*A new check/);
  // a condition, and a line of a longer command
  assert.match(unlikeSteps(core.replace(text, `${text}\n        if: false`), angular).join(), new RegExp(name));
  assert.match(unlikeSteps(core.replace('git clone --quiet', 'git clone'), angular).join(), /Harness template/);
});

test('a workflow it cannot read is no equal one', () => {
  assert.match(unlikeSteps('', '').join(), /cannot be read/);
  assert.match(unlikeSteps(core.replace(/^ {6}- /gm, '    - '), angular).join(), /cannot be read/);
});
