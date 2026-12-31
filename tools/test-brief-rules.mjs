// F-173-T55: the rules a sub-agent is told stand in core/tools/brief-rules.mjs, and new.mjs gives the same ones; that a
// brief holds them is in tools/test-new.mjs. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as rules from '../core/tools/brief-rules.mjs';
import * as made from '../core/tools/new.mjs';

test('new.mjs tells the rules of brief-rules.mjs, and a brief without one of them is named', () => {
  assert.deepEqual(made.BRIEF_RULES, rules.BRIEF_RULES);
  const brief = made.brief(['--repo', 'example/app', '--task', 'F-001-T01']);
  assert.deepEqual(rules.checkBrief(brief), []);
  for (const rule of rules.BRIEF_RULES) assert.equal(rules.checkBrief(brief.replace(rule, '')).length, 1, rule);
});
