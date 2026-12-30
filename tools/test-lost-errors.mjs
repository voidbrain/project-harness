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
