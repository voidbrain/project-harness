// F-173-T23: each instruction of a procedure page has an answer, as each rule has: a check, somebody who judges, or no
// instruction at all; an open one is counted and the count only goes down.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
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
function project(
  fn,
  { shared = {}, own = good(), open = 0, page = PAGE, tool = true, runs, sharedOpen, version, ...more } = {},
) {
  const root = mkdtempSync(join(tmpdir(), 'procedures '));
  const put = (path, body) => {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), typeof body === 'string' ? body : JSON.stringify(body));
  };
  try {
    put('docs/agents/invented.md', page);
    put('tools/rules-enforced.json', { version, procedures: shared, openProcedures: sharedOpen });
    put('docs/rules-enforced.json', { procedures: own, openProcedures: open });
    if (tool) put('tools/check-invented.mjs', '');
    return fn(procedureAnswers(root, ['docs/agents/invented.md'], { runs, ...more }));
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
    assert.deepEqual(r.count, { instructions: 5, check: 1, part: 0, judgement: 2, open: 0, text: 2 });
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
  project((r) => assert.match(r.problems.join(), /the harness answers "check" for this instruction/), {
    shared: good(),
    own: { [ids[1]]: { by: 'judgement', who: 'somebody who looks at it' } },
  });
});
test('a check that refuses only a part names the rest and who judges it, and is counted by itself', () => {
  const part = {
    by: 'check',
    check: 'tools/check-invented.mjs',
    rest: 'whether the name is a good one',
    who: 'the reviewer',
  };
  const own = (entry) => ({ own: { ...good(), [ids[1]]: entry } });
  project((r) => {
    assert.deepEqual(r.problems, []);
    assert.deepEqual(r.count, { instructions: 5, check: 0, part: 1, judgement: 2, open: 0, text: 2 });
  }, own(part));
  project(
    (r) => assert.match(r.problems.join(), /names no rest, or nobody who judges it/),
    own({ ...part, who: undefined }),
  );
  project(
    (r) => assert.match(r.problems.join(), /names no rest, or nobody who judges it/),
    own({ ...part, rest: 'x' }),
  );
  // `rest` is the question a person answers, never how the check is passed by: these files are public
  for (const rest of [
    'a file that has another name is not seen',
    'whether the name is good; a page without one is not asked',
    'whether it was read; elsewhere it only warns',
    'whether it was read, rows without a heading are skipped',
  ])
    project(
      (r) => assert.match(r.problems.join(), /says what somebody judges, as "whether …"/, rest),
      own({ ...part, rest }),
    );
  // a project may not turn the harness's whole check into a part of one
  project((r) => assert.match(r.problems.join(), /the harness checks this instruction in full/), {
    shared: good(),
    ...own(part),
  });
});
test("the harness's own open instructions are counted, and there are never more than on 2026-12-29", () => {
  const at = JSON.parse(readFileSync(new URL('../core/tools/rules-enforced.json', import.meta.url), 'utf8'));
  assert.equal(Object.values(at.procedures).filter((e) => e.by === 'open').length, at.openProcedures);
  assert.ok(at.openProcedures === 0, 'each has its check or who judges it; a new one comes with either');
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

// Found by the reader of 18.0.0: places where an instruction could stand unseen, and answers that say less than they seem.
test('an instruction in a comment or a heading counts, and a code block that never ends is named', () => {
  const more = (text) => instructionsOf(text).map((i) => i.text);
  assert.deepEqual(more('<!-- Always ask the owner before\n you delete a file. -->\n'), [
    '<!-- Always ask the owner before you delete a file. -->',
  ]);
  assert.deepEqual(more('<!-- totals:start -->\n<!-- harness: name the docs this project has, and why -->\n'), []);
  assert.deepEqual(more('## Never delete a file of another person before you have asked for it twice\n').length, 1);
  assert.deepEqual(more('## Before you delete\n'), []);
  assert.deepEqual(more('```sh\nnpm test\n\nNever do this.\n'), ['a code block that never ends']);
});
test("only a check replaces the harness's judgement, and a check must run in CI", () => {
  const shared = { [ids[2]]: { by: 'judgement', who: 'the closing reviewer' } };
  project((r) => assert.match(r.problems.join(), /only a check may replace that/), {
    shared,
    own: { ...good(), [ids[2]]: { by: 'text', why: 'not for this project' } },
  });
  project((r) => assert.match(r.problems.join(), /never runs in CI/), { runs: () => false });
});

// The second reader of 18.0.0: a new version let the shared count rise unseen.
test('the shared open count is compared with main in a new version too; only a new shared page may bring some', () => {
  const shared = { ...good(), [ids[2]]: { by: 'open', why: 'a script could read the pull request' } };
  const beforeShared = { version: '1.0.0', openProcedures: 0 };
  const rose = /tools\/rules-enforced\.json: "openProcedures" rose to 1/;
  const at = { shared, sharedOpen: 1, version: '2.0.0', own: {} };
  project((r) => assert.match(r.problems.join(), rose), { ...at, beforeShared });
  project((r) => assert.deepEqual(r.problems, []), { ...at, beforeShared, isNew: () => true });
  project((r) => assert.deepEqual(r.problems, []), { ...at, beforeShared: { ...beforeShared, openProcedures: 1 } });
});

test('every instruction on a page that projects copy has its answer in the file they copy with it', () => {
  const given = JSON.parse(readFileSync(new URL('../core/tools/rules-enforced.json', import.meta.url), 'utf8'));
  const root = fileURLToPath(new URL('..', import.meta.url));
  const missing = ['core', 'angular', 'solution'].flatMap((stack) => {
    const { copied = {} } = JSON.parse(
      readFileSync(join(root, stack, stack === 'core' ? '.harness.json' : '.harness.fragment.json'), 'utf8'),
    );
    return Object.values(copied)
      .filter((f) => /\/docs\/(?:agents|backlog)\/[^/]+\.md$|\/BACKLOG-RULES\.md$/.test(f))
      .flatMap((f) =>
        instructionsOf(readFileSync(join(root, f), 'utf8'))
          .filter(({ text }) => !(instructionId(text) in given.procedures))
          .map(({ text }) => `${f}: ${text.slice(0, 60)}`),
      );
  });
  assert.deepEqual(missing, []);
});
