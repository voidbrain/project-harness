// F-173-T77: both reviewers and the pull-requests page name the four questions no check can answer; one missing is
// refused. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const QUESTIONS = [
  ['a late answer', /late answer/i],
  ['a stop halfway', /stop halfway/i],
  ['two who save at once', /two who save at once/i],
  ['"done" without a look', /done.{0,3} without a look/i],
];
const FILES = [
  'core/.claude/agents/design-reviewer.md',
  '.claude/agents/design-reviewer.md',
  'core/.claude/agents/mechanical-reviewer.md',
  '.claude/agents/mechanical-reviewer.md',
  'core/docs/agents/pull-requests.md',
  'docs/agents/pull-requests.md',
];

for (const file of FILES)
  for (const [what, pattern] of QUESTIONS)
    test(`${file} asks about ${what}`, () => {
      assert.match(readFileSync(file, 'utf8'), pattern);
    });
