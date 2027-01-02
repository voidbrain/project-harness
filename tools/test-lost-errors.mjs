// F-173-T51: an error that is dropped without a word is refused in new code; those that stand are counted and only
// become fewer. Every case is an invented project that follows the rule and one change. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COUNTS, instructionProblems, RULES } from '../core/tools/check-instructions.mjs';
import { broken, json, names, problems } from './instructions-fixture.mjs';

const RULE = 'lost-error';
const A = 'src/app/a.ts';
const lost = (t, files, base) => problems(t, files, base).filter((p) => p.endsWith(`[${RULE}]`));

test('the rule is counted, so nothing that stood before is judged', () => {
  assert.equal(RULES.find((r) => r.name === RULE)?.counted, true);
});

for (const [what, code] of [
  ['an empty catch', 'try {\n  save();\n} catch {\n}\n'],
  ['an empty catch that names the error', 'try {\n  save();\n} catch (e) {}\n'],
  ['an empty promise catch', 'save().catch(() => {});\n'],
  ['a promise catch that names the error and does nothing', 'save().catch((err) => {\n});\n'],
  ['a promise catch that gives nothing back', 'save().catch(() => undefined);\n'],
  ['a promise catch that gives nothing back in other words', 'save().catch(() => void 0);\n'],
  ['a promise catch with a function', 'save().catch(function () {});\n'],
  ['a catch with a comment that says nothing', 'try {\n  save();\n} catch {\n  // ignore\n}\n'],
])
  test(`${what} is refused in new code`, (t) => {
    assert.deepEqual(names(problems(t, { [A]: code })), [RULE]);
  });

for (const [what, code] of [
  ['a catch that answers', 'try {\n  save();\n} catch (e) {\n  report(e);\n}\n'],
  ['a catch that throws on', 'try {\n  save();\n} catch (e) {\n  throw new Error("save failed", { cause: e });\n}\n'],
  ['a promise catch that answers', 'save().catch((e) => report(e));\n'],
  [
    'an error left out on purpose, with its reason',
    'try {\n  save();\n} catch {\n  // the file may be gone already: that is what we want\n}\n',
  ],
  [
    'a promise catch left out on purpose',
    'save().catch(() => {\n  /* the page is closing, nobody reads the answer */\n});\n',
  ],
  ['a reason beside it, on the same line', 'try { drop(); } catch {} // the file may be gone already\n'],
  ['a reason beside a promise catch', 'drop().catch(() => undefined); // the file may be gone already\n'],
  ['a comment that shows one', '// save().catch(() => {});\n/**\n * try { a(); } catch {}\n */\n'],
])
  test(`${what} is not counted`, (t) => {
    assert.deepEqual(lost(t, { [A]: code }), []);
  });

// F-174-T01: a comment that is there for another tool, or that is a plan, says nothing of the failure
const dropped = (code) =>
  RULES.find((r) => r.name === RULE).find({ files: [A], read: () => code, stamp: {} })[0]?.[2] ?? 0;
const DROP = 'drop().catch(() => undefined);';
for (const [what, code] of [
  ['a note for the linter', 'try {\n  save();\n} catch {\n  // eslint-disable-next-line no-empty, no-unused-vars\n}\n'],
  ['a note for the linter beside it', 'try { save(); } catch {} // eslint-disable-line no-empty\n'],
  ['a note for the linter above it', `// eslint-disable-next-line promise/no-swallowed-error\n${DROP}\n`],
  ['a note for the compiler', `// @ts-expect-error the types of this library are old\n${DROP}\n`],
  ['a note for the coverage', 'try {\n  save();\n} catch {\n  /* istanbul ignore next */\n}\n'],
  ['a plan', 'try {\n  save();\n} catch {\n  // TODO: show the error to the user\n}\n'],
  [
    'a plan that goes on',
    'try {\n  save();\n} catch {\n  // FIXME show the error\n  // once the page has a place for it\n}\n',
  ],
  ['a plan in small letters', 'save().catch(() => {\n  /* todo: show the error to the user */\n});\n'],
  ['a plan in plain words', 'try {\n  save();\n} catch {\n  // we should handle this one later\n}\n'],
  ['a plan for the next version', 'try {\n  save();\n} catch {\n  // will be handled in the next version\n}\n'],
  [
    'a plan for a later release',
    'try {\n  save();\n} catch {\n  // this is going to be reported in a later release\n}\n',
  ],
  ['a plan for some day', 'try {\n  save();\n} catch {\n  // to be shown to the user in the future\n}\n'],
  // F-174-T22: what will be handled, shown or repaired later is a plan, whatever letter it begins with
  ['a plan that begins with a capital', 'try {\n  save();\n} catch {\n  // Will be handled in the next version\n}\n'],
  ['a plan to handle it later', `// errors here will be handled later\n${DROP}\n`],
  ...['dealt with', 'cleaned up', 'caught', 'covered', 'rebuilt'].map((what) => [
    `a plan that says ${what} later`,
    `// the failure of the upload will be ${what} later\n${DROP}\n`,
  ]),
  ['a plan beside what is retried', `// the upload will be retried later, its errors will be handled later\n${DROP}\n`],
  ['a plan to show it later', `// the failure is going to be shown to the user later\n${DROP}\n`],
  ['a plan behind a note', `// eslint-disable-next-line no-empty -- TODO show the error to the user\n${DROP}\n`],
  ['a sentence above it that says what is done', `// load the newest prices from the server\n${DROP}\n`],
  ['a sentence beside it that says what is done', `${DROP} // load the newest prices from the server\n`],
])
  test(`${what} is no reason`, () => {
    assert.equal(dropped(code), 1);
  });

for (const [what, code] of [
  ['a reason inside a note', `// eslint-disable-next-line no-empty -- the file may be gone already\n${DROP}\n`],
  ['a reason in the note itself', `${DROP} // biome-ignore lint/noEmpty: the file may be gone already\n`],
  ['a reason above a note', `// The file may be gone already.\n// eslint-disable-next-line no-empty\n${DROP}\n`],
  [
    'a reason below a note',
    'try {\n  drop();\n} catch {\n  // eslint-disable-next-line no-empty\n  // the file may be gone\n}\n',
  ],
  ['a reason before a plan', 'try {\n  drop();\n} catch {\n  // the file may be gone already. TODO: count them\n}\n'],
  ['a reason that names a list of things to do', `// the todo list may be empty\n${DROP}\n`],
  ['a reason that says who tries again', `// the next round tries it again later\n${DROP}\n`],
  [
    'a reason that says what the next version of the file does',
    'try { drop(); } catch {} // the file is gone once the next version is there\n',
  ],
  ['a reason that says what is retried later', `// the upload will be retried later\n${DROP}\n`],
  ['a reason that says what the page keeps', `// the last list stays\n${DROP}\n`],
  ['a reason that says who is not served', `// an aborted call has nobody waiting for its answer\n${DROP}\n`],
])
  test(`${what} counts`, () => {
    assert.equal(dropped(code), 0);
  });

test('a long comment is read in time that grows with its length, not with its square', () => {
  const code = `// ${'will be done, '.repeat(20000)}\n${DROP}\n`;
  const start = performance.now();
  dropped(code);
  assert.ok(performance.now() - start < 1000);
});

test('a test file is not judged', (t) => {
  for (const file of ['src/app/a.spec.ts', 'tests/a.ts', 'src/test/a.js', 'src/__tests__/a.ts'])
    assert.deepEqual(lost(t, { [file]: 'try {\n  x();\n} catch {}\n' }), [], file);
});

test('a file copied from the harness is judged in the harness, not in the project that has it', () => {
  const read = () => 'try { a(); } catch {}\n';
  const copied = { 'tools/a.mjs': 'core/tools/a.mjs' };
  const seen = (stamp) => RULES.find((r) => r.name === RULE).find({ files: ['tools/a.mjs', 'src/b.ts'], read, stamp });
  assert.deepEqual(
    seen({ copied }).map(([f]) => f),
    ['src/b.ts'],
  );
  assert.equal(seen({ copied, template: { path: '.' } }).length, 2);
});

test('the style guides name the script that refuses it', () => {
  for (const page of ['core/docs/STYLE-GUIDE.md', 'docs/STYLE-GUIDE.md']) {
    const said = readFileSync(page, 'utf8')
      .split('\n')
      .find((l) => l.includes('Never catch an error and drop it'));
    assert.match(said, /`check:rules`/, page);
    assert.match(said, /JavaScript and TypeScript/, page);
  }
});

test('one that stands is allowed as many times as it is listed, and no more', (t) => {
  const two = 'try { a(); } catch {}\ntry { b(); } catch {}\n';
  const base = { [A]: two, [COUNTS]: json({ [RULE]: { [A]: 2 } }) };
  assert.deepEqual(lost(t, { 'src/app/b.ts': '// no change\n' }, base), []);
  assert.equal(lost(t, { [A]: `${two}try { c(); } catch {}\n` }, base).length, 1);
});

test('one that is mended only makes the list shorter: a warning, not a refusal', (t) => {
  const base = { [A]: 'try { a(); } catch {}\n', [COUNTS]: json({ [RULE]: { [A]: 1 } }) };
  const dir = broken(t, [['mend', { [A]: 'try { a(); } catch (e) { report(e); }\n' }]], base);
  const warnings = [];
  assert.deepEqual(instructionProblems(dir, undefined, { warn: (w) => warnings.push(w) }), []);
  assert.equal(warnings.filter((w) => w.includes(COUNTS)).length, 1);
});

test('a reason in the comment line above a promise that is let go counts; one word, or a line further up, does not', (t) => {
  const go = 'void play().catch(() => undefined);\n';
  assert.deepEqual(lost(t, { [A]: `// A browser may refuse to play: the picture stays.\n${go}` }), []);
  assert.deepEqual(
    lost(t, { [A]: `load()\n  // No server here: the page stays empty.\n  .catch(() => undefined);\n` }),
    [],
  );
  for (const text of [
    `// play\n${go}`,
    `// A browser may refuse to play.\nstart();\n${go}`,
    `try {\n  // the shop opens at nine\n} catch {}\n`,
  ])
    assert.equal(lost(t, { [A]: text }).length, 1, text);
});
