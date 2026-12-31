// F-173-T84: a question to the owner in prose, and "uses X once X ships" without a step that waits on X, are refused.
// One example refused and one accepted for each; invented projects.
import test from 'node:test';
import assert from 'node:assert/strict';
import { finishedStepMistakes } from '../core/tools/work-items.mjs';

const ASK = '2026-12-30, built. Does the owner want the second form?';
const step = (over = {}, line = ASK) => ({
  id: 'F-001-T02',
  parent: 'F-001',
  title: 'The form',
  status: 'implemented',
  acceptance: ['Observable result', line],
  dependsOn: [],
  effort: { agentHours: 0 },
  ...over,
});
const mistakes = (t, ctx = {}) => finishedStepMistakes(t, { exists: () => true, ...ctx });

test('a question to the owner is refused when the step has only one of ownerKind and ownerLink', () => {
  assert.match(mistakes(step()).join('\n'), /owner/);
  assert.match(mistakes(step({ effort: { agentHours: 0, ownerKind: 'decision' } })).join('\n'), /owner/);
  assert.match(mistakes(step({ ownerLink: 'docs/x.md' })).join('\n'), /owner/);
  assert.deepEqual(
    mistakes(step({ effort: { agentHours: 0, ownerKind: 'decision' }, ownerLink: 'docs/x.md' })),
    [],
  );
});

test('a question to the owner on an open step is refused too', () => {
  const open = step({ status: 'planned' }, '2026-12-30: Planned. Does the owner want the second form?');
  assert.match(mistakes(open).join('\n'), /owner/);
  assert.deepEqual(mistakes(step({ status: 'planned' }, '2026-12-30: Planned.')), []);
});

test('a question is accepted when a step of its own asks it', () => {
  const asking = {
    id: 'F-001-T03',
    parent: 'F-001',
    status: 'planned',
    effort: { agentHours: 0, ownerKind: 'decision' },
    ownerLink: 'docs/x.md',
  };
  assert.deepEqual(mistakes(step(), { tasks: [asking] }), []);
  assert.match(mistakes(step(), { tasks: [{ ...asking, parent: 'F-009' }] }).join('\n'), /owner/);
});

test('"uses X once X ships" is refused unless a step that waits on X is in dependsOn', () => {
  const line = '2026-12-30, built. The lander uses the check once the page builder ships.';
  const builder = { id: 'F-001-T01', parent: 'F-001', title: 'The page builder', status: 'planned' };
  const other = { id: 'F-001-T00', parent: 'F-001', title: 'The release notes', status: 'planned' };
  const tasks = [builder, other];
  assert.match(mistakes(step({}, line), { tasks }).join('\n'), /once/);
  assert.match(mistakes(step({ dependsOn: ['F-001-T00'] }, line), { tasks }).join('\n'), /once/);
  assert.deepEqual(mistakes(step({ dependsOn: ['F-001-T01'] }, line), { tasks }), []);
  const byId = '2026-12-30, built. Uses the check once F-001-T00 ships.';
  assert.deepEqual(mistakes(step({ dependsOn: ['F-001-T00'] }, byId), { tasks }), []);
});
