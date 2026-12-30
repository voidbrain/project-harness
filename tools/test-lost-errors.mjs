// F-173-T51: an error that is dropped without a word is refused in new code; those that stand are counted and only
// become fewer. Every case is an invented project that follows the rule and one change. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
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
])
  test(`${what} is not counted`, (t) => {
    assert.deepEqual(lost(t, { [A]: code }), []);
  });

test('a test file is not judged', (t) => {
  assert.deepEqual(lost(t, { 'src/app/a.spec.ts': 'try {\n  x();\n} catch {}\n' }), []);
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
