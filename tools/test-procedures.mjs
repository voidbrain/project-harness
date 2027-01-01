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
  {
    shared = {},
    own = good(),
    open = 0,
    page = PAGE,
    tool = true,
    runs,
    sharedOpen,
    version,
    files = {},
    ...more
  } = {},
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
    for (const [path, body] of Object.entries(files)) put(path, body);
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

// F-173-T97, from the reading of a project's upgrade: it had to call "checked" what nothing runs there yet.
const STEP = 'docs/work/tasks/F-001-T02.json';
const waits = { by: 'open', step: 'F-001-T02', why: 'the page check has no browser test here yet' };
const later = (more = {}) => ({
  shared: good(),
  own: { [ids[1]]: waits },
  open: 1,
  runs: () => false,
  before: { openProcedures: 0, procedures: {} },
  files: { [STEP]: { id: 'F-001-T02', status: 'planned' } },
  ...more,
});
test('a project may call a shared check open while it does not run there, with the step that brings it', () => {
  project((r) => {
    assert.deepEqual(r.problems, []);
    assert.equal(r.count.open, 1);
    assert.equal(r.count.check, 0);
  }, later());
  // the tool runs, and the rule in it says that it does not look here
  const idle = new Map([[ids[1], 'no routes file is found']]);
  project((r) => assert.deepEqual(r.problems, []), later({ runs: () => true, idle }));
  // the tool is not here
  project((r) => assert.deepEqual(r.problems, []), later({ runs: () => true, tool: false }));
});
test('it may not where the check runs, without an open step, or for more than that', () => {
  const refused = (more, says) => project((r) => assert.match(r.problems.join('\n'), says), later(more));
  refused({ runs: () => true }, /its check runs here: take this answer out/);
  refused({ runs: () => true, idle: new Map([[ids[1], '']]) }, /its check runs here/);
  refused({ files: {} }, /its step F-001-T02 does not exist/);
  for (const status of ['implemented', 'verified', 'closed'])
    refused({ files: { [STEP]: { status } } }, new RegExp(`F-001-T02 is ${status}, and this is still open`));
  refused({ own: { [ids[1]]: { by: 'open', why: waits.why } } }, /its step .*does not exist/);
  refused({ own: { [ids[1]]: { ...waits, why: '-' } } }, /without a word about the check/);
  refused(
    { own: { [ids[1]]: { by: 'judgement', who: 'somebody who looks at it' } }, open: 0 },
    /only a check may replace/,
  );
  // the shared judgement and the shared text stay what they are
  refused({ own: { [ids[2]]: waits } }, /the harness answers "judgement"/);
});
test('the number of open ones rises by exactly those, and falls when one goes', () => {
  const said = (more, fn) => project((r) => fn(r.problems.join('\n')), later(more));
  said({ open: 2 }, (p) => assert.match(p, /lower "openProcedures" to 1/));
  said({ open: 0 }, (p) => assert.match(p, /1 open instruction\(s\), 0 allowed/));
  // one that stood on main already pays for no second one
  const stood = { openProcedures: 1, procedures: { [ids[1]]: waits } };
  said({ before: stood }, (p) => assert.equal(p, ''));
  const mine = { by: 'open', why: 'a script could read the title' };
  const page = `${PAGE}\n- One more thing to do.\n`;
  const id = instructionId('- One more thing to do.');
  said({ before: stood, page, open: 2, own: { [ids[1]]: waits, [id]: mine } }, (p) =>
    assert.match(p, /"openProcedures" rose to 2/),
  );
  said({ page, open: 2, own: { [ids[1]]: waits, [id]: mine } }, (p) => assert.match(p, /"openProcedures" rose to 2/));
  said({ own: {}, open: 0, runs: () => true, before: stood }, (p) => assert.equal(p, ''));
});
// F-173-T98: the count called an answer checked whose tool the project does not have.
test('a shared answer whose tool is not in the project is counted as not here, never as checked', () => {
  const missing = { shared: good(), own: {}, tool: false };
  project((r) => {
    assert.deepEqual(r.problems, []);
    assert.deepEqual(r.count, { instructions: 5, check: 0, part: 0, judgement: 2, open: 0, text: 2, away: 1 });
  }, missing);
  const part = { by: 'check', check: 'tools/gone.mjs', rest: 'whether the name is good', who: 'the reviewer' };
  project((r) => assert.deepEqual([r.count.part, r.count.away], [0, 1]), {
    shared: { ...good(), [ids[1]]: part },
    own: {},
  });
});

test('the list marks the answers whose tool is not here; a reader elsewhere says which tools there are', () => {
  const marked = (r) => r.list.filter((l) => l.away).map((l) => l.id);
  project((r) => assert.deepEqual(marked(r), [ids[1]]), { shared: good(), own: {}, tool: false });
  project((r) => assert.deepEqual(marked(r), []), { shared: good(), own: {} });
  // the rules map of another folder has the answers of the project, not its tools
  const asked = [];
  const has = (tool) => asked.push(tool) > 0;
  project(
    (r) => {
      assert.deepEqual([r.problems, marked(r), r.count.check, r.count.away], [[], [], 1, undefined]);
      assert.deepEqual([...new Set(asked)], ['tools/check-invented.mjs']);
    },
    { shared: good(), own: {}, tool: false, has },
  );
  project((r) => assert.deepEqual(r.problems, []), { tool: false, has });
  project((r) => assert.match(r.problems.join(), /tools\/check-invented\.mjs does not exist/), { has: () => false });
  project((r) => assert.deepEqual([marked(r), r.count.away], [[ids[1]], 1]), {
    shared: good(),
    own: {},
    has: () => false,
  });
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

// F-174-T06: the tool is there and its rule looks at nothing here, so nobody may say that the check holds.
test('a check that looks at nothing in this project is open, with the step that switches it on', () => {
  const idle = new Map([[ids[1], 'no settings of the page check']]);
  const asks =
    /invented\.md:7: its check looks at nothing here \(no settings of the page check\).*"by": "open", "step"/;
  const own = { [ids[1]]: { by: 'check', check: 'tools/check-invented.mjs' } };
  for (const more of [{ own: {} }, { own }, { own: {}, runs: () => true }])
    project(
      (r) => {
        assert.match(r.problems.join('\n'), asks);
        assert.equal(r.count.check, 0);
        assert.equal(r.count.open, 1);
      },
      { shared: good(), idle, ...more },
    );
  // a part of a check is no more of one
  const part = { ...good()[ids[1]], rest: 'whether the name is good', who: 'the reviewer' };
  project((r) => assert.match(r.problems.join('\n'), asks), { shared: { ...good(), [ids[1]]: part }, own: {}, idle });
  // said so, with its step, it passes; so does one that looks, a check of the project's own, and a tool that is not here
  project((r) => assert.deepEqual(r.problems, []), later({ runs: () => true, idle }));
  project((r) => assert.deepEqual(r.problems, []), { shared: good(), own: {}, idle: new Map([[ids[1], '']]) });
  project((r) => assert.deepEqual([r.problems, r.count.away], [[], 1]), {
    shared: good(),
    own: {},
    idle,
    tool: false,
  });
  project((r) => assert.deepEqual([r.problems, r.count.check], [[], 1]), {
    shared: good(),
    own: { [ids[1]]: { by: 'check', check: 'tools/check-own.mjs' } },
    idle,
    files: { 'tools/check-own.mjs': '' },
  });
});
