// F-173-T23: each instruction of a procedure page has an answer, as each rule has: a check, somebody who judges, or no
// instruction at all; an open one is counted and the count only goes down.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { instructionsOf, instructionId, procedureAnswers } from '../core/tools/procedures.mjs';

const PAGE = `# Invented page

Read this first. It says how.

- Name the step.
  Its number too.
- Close it after a review.

| Case | Treatment |
|---|---|
| A defect | Update its bug |

\`\`\`sh
npm run invented
\`\`\`
`;
const ids = instructionsOf(PAGE).map((i) => instructionId(i.text));
const good = () => ({
  [ids[0]]: { by: 'text', why: 'says how to read it' },
  [ids[1]]: { by: 'check', check: 'tools/check-invented.mjs' },
  [ids[2]]: { by: 'judgement', who: 'the reviewer, not the builder' },
  [ids[3]]: { by: 'text', why: 'the head of a table' },
  [ids[4]]: { by: 'judgement', who: 'the reviewer, not the builder' },
});
function project(fn, { shared = {}, own = good(), open = 0, page = PAGE, tool = true } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'procedures '));
  const put = (path, body) => {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), typeof body === 'string' ? body : JSON.stringify(body));
  };
  try {
    put('docs/agents/invented.md', page);
    put('tools/rules-enforced.json', { procedures: shared });
    put('docs/rules-enforced.json', { procedures: own, openProcedures: open });
    if (tool) put('tools/check-invented.mjs', '');
    return fn(procedureAnswers(root, ['docs/agents/invented.md']));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test('paragraphs, list items and table rows are instructions; code, titles and table rules are not', () => {
  assert.deepEqual(
    instructionsOf(PAGE).map((i) => i.text),
    [
      'Read this first. It says how.',
      '- Name the step. Its number too.',
      '- Close it after a review.',
      '| Case | Treatment |',
      '| A defect | Update its bug |',
    ],
  );
  assert.equal(instructionsOf(PAGE)[1].line, 5);
});
test('a page with an answer for each instruction passes and is counted', () =>
  project((r) => {
    assert.deepEqual(r.problems, []);
    assert.deepEqual(r.count, { instructions: 5, check: 1, judgement: 2, open: 0, text: 2 });
  }));
test('a new or reworded instruction without an answer is refused, and the old answer is named', () =>
  project(
    (r) => {
      assert.equal(r.problems.length, 2);
      assert.match(r.problems[0], /invented\.md:7: nothing stands behind this instruction/);
      assert.match(r.problems[1], /its instruction is gone or reworded/);
    },
    { page: PAGE.replace('Close it after a review', 'Close it at once') },
  ));
test('the harness answers its own pages; a project cannot make a check weaker', () => {
  project((r) => assert.deepEqual(r.problems, []), { shared: good(), own: {} });
  project((r) => assert.match(r.problems.join(), /the harness has a check for this instruction/), {
    shared: good(),
    own: { [ids[1]]: { by: 'judgement', who: 'somebody who looks at it' } },
  });
});
test("the harness's own open instructions are counted, and there are never more than on 2026-12-29", () => {
  const at = JSON.parse(readFileSync(new URL('../core/tools/rules-enforced.json', import.meta.url), 'utf8'));
  assert.equal(Object.values(at.procedures).filter((e) => e.by === 'open').length, at.openProcedures);
  assert.ok(at.openProcedures <= 88, 'each gets its check or who judges it; a new one comes with either');
});
test('an answer needs what it names: a tool that exists, a person, a reason, a count that holds', () => {
  project((r) => assert.match(r.problems.join(), /its check tools\/check-invented\.mjs does not exist/), {
    tool: false,
  });
  const wrong = (answer) => ({ ...good(), [ids[2]]: answer });
  project((r) => assert.match(r.problems.join(), /names nobody who decides/), {
    own: wrong({ by: 'judgement', who: 'x' }),
  });
  project((r) => assert.match(r.problems.join(), /without a reason/), { own: wrong({ by: 'text', why: '-' }) });
  project((r) => assert.match(r.problems.join(), /by must be check, judgement, open or text/), {
    own: wrong({ by: 'later' }),
  });
  project((r) => assert.match(r.problems.join(), /1 open instruction\(s\), 0 allowed/), {
    own: wrong({ by: 'open', why: 'a script could read the pull request' }),
  });
  project((r) => assert.match(r.problems.join(), /lower "openProcedures" to 0/), { open: 2 });
});
