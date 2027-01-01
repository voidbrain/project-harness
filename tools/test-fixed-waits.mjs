// F-173-T47: a test that waits a fixed time fails on a busy machine. A new one is refused, and those that stand are
// counted per file and only become fewer. Every project here is invented.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { COUNTS, RULES, instructionProblems } from '../core/tools/check-instructions.mjs';
import { broken, names, problems, put } from './instructions-fixture.mjs';

// in parts, so that this file holds no fixed wait of its own
const P = 'new Promise';
const PAGE = ['page.waitFor', 'Timeout'].join('');
const CY = ['cy', 'wait'].join('.');
const SLEEP = ['await', 'sleep'].join(' ');
const inTest = (body) => `test('a shop opens', async () => {\n  ${body}\n});\n`;
const count = (here, file) => {
  const rule = RULES.find((r) => r.name === 'fixed-wait');
  assert.ok(rule, 'there is no rule fixed-wait');
  return rule.find({ files: [file], read: () => here, stamp: {} }).length;
};

test('each form of a fixed wait is seen in a test', () => {
  for (const wait of [
    `await ${PAGE}(500);`,
    `${CY}(1_000);`,
    `await ${P}((r) => setTimeout(r, 50));`,
    `await ${P}<void>((resolve) => {\n    setTimeout(resolve, 50);\n  });`,
    `await ${P}((resolve) =>\n    setTimeout(resolve, 50),\n  );`,
    `await ${P}((r) => setTimeout(() => r(), PAUSE));`,
    `await ${P}((r) => window.setTimeout(r, ms));`,
    `await page.evaluate(() => ${P}((r) => setTimeout(r, 300)));`,
    `${SLEEP}(100);`,
    `await setTimeout(100);`,
    `await timers.setTimeout(100, null);`,
    `${SLEEP}(PAUSE_MS);`,
    `Atomics${'.wait'}(cell, 0, 0, 2000);`,
    `execSync(${"'sleep"} 2');`,
  ])
    assert.equal(count(inTest(wait), 'src/shop.spec.ts'), 1, wait);
  assert.equal(count(inTest(`${SLEEP}(1); ${SLEEP}(2);`), 'src/shop.spec.ts'), 2);
});

test('a wait for what the test needs is none, nor is a limit, a turn of the event loop or a comment', () => {
  for (const good of [
    "await expect(page.getByText('Open')).toBeVisible();",
    `${CY}('@shop');`,
    `await ${P}((r) => setTimeout(r));`,
    `await ${P}((r) => setTimeout(r, 0));`,
    `await ${P}((r) => server.once('listening', r));`,
    `await Promise.race([closed, ${P}((r) => setTimeout(r, 5000))]);`,
    'const late = setTimeout(() => child.kill(), 20_000);',
    'await wait(() => shop.open);',
    `// ${SLEEP}(100) was here`,
    `/* ${SLEEP}(100)\n   was here */`,
  ])
    assert.equal(count(inTest(good), 'src/shop.spec.ts'), 0, good);
});

test('the pause between two looks is none; a loop that only counts or watches the clock is a fixed wait', () => {
  const pause = `await ${P}((r) => setTimeout(r, 20))`;
  for (const look of [
    `while (!shop.open) ${pause};`,
    `while (!shop.doors.some((d) => d.open)) ${pause};`,
    `for (let i = 0; i < 50 && !shop.open; i++) ${pause};`,
    `for (let i = 0; i < 50; i++) {\n    if (shop.open) break;\n    ${pause};\n  }`,
    `while (Date.now() < end) {\n    if (shop.open) return;\n    ${pause};\n  }`,
    `for (const end = Date.now() + 500; Date.now() < end; ${pause}) if (shop.open) return;`,
    `do {\n    ${pause};\n  } while (!shop.open);`,
    `for (\n    let i = 0;\n    i < 50 && !shop.open;\n    i++\n  ) {\n    ${pause};\n  }`,
  ])
    assert.equal(count(inTest(look), 'src/shop.spec.ts'), 0, look);
  for (const blind of [
    `for (let i = 0; i < 5; i++) ${pause};`,
    `while (Date.now() < end) ${pause};`,
    `for (const door of doors) {\n    door.push();\n    ${pause};\n  }`,
    `while (!shop.open) look();\n  ${pause};`,
  ])
    assert.equal(count(inTest(blind), 'src/shop.spec.ts'), 1, blind);
  // a loop that makes the tests is no look
  assert.equal(
    count(`for (const n of [1, 2]) {\n  test(n, async () => {\n    ${pause};\n  });\n}\n`, 'src/shop.spec.ts'),
    1,
  );
});

test('only tests and what they share are read', () => {
  const text = inTest(`${SLEEP}(100);`);
  for (const file of [
    'src/shop.spec.ts',
    'src/shop.test.mjs',
    'e2e/shop.ts',
    'app/tests/shop.js',
    'tools/test-shop.mjs',
    'tools/shop-fixture.mjs',
    'cypress/e2e/shop.cy.ts',
  ])
    assert.equal(count(text, file), 1, file);
  for (const file of ['src/shop.ts', 'tools/latest.mjs', 'docs/tests/shop.md', 'src/contest/shop.ts'])
    assert.equal(count(text, file), 0, file);
});

test('one more in a file is refused, wherever it is; those that stand pass', (t) => {
  const one = inTest(`${SLEEP}(100);`);
  const base = { 'e2e/old.spec.ts': one, [COUNTS]: '{ "fixed-wait": { "e2e/old.spec.ts": 1 } }\n' };
  assert.deepEqual(problems(t, { 'docs/a.md': 'More.\n' }, base), []);
  assert.deepEqual(names(problems(t, { 'e2e/old.spec.ts': one + one }, base)), ['fixed-wait']);
  // one repaired in another file does not pay for it
  assert.deepEqual(names(problems(t, { 'e2e/old.spec.ts': 'none\n', 'e2e/new.spec.ts': one }, base)), ['fixed-wait']);
  // nor does a list written higher by hand
  const raised = { 'e2e/old.spec.ts': one + one, [COUNTS]: '{ "fixed-wait": { "e2e/old.spec.ts": 2 } }\n' };
  assert.match(problems(t, raised, base).join(), /old\.spec\.ts rose from 1 to 2: a count only goes down/);
});

test('one less lowers the number, and it does not go up again', (t) => {
  const one = inTest(`${SLEEP}(100);`);
  const dir = broken(t, [], { 'e2e/old.spec.ts': one + one, [COUNTS]: '{}\n' });
  const listed = () => JSON.parse(readFileSync(join(dir, COUNTS), 'utf8'))['fixed-wait'];
  assert.match(instructionProblems(dir).join(), /old\.spec\.ts: .*\[fixed-wait\]/);
  put(dir, { [COUNTS]: '{ "fixed-wait": { "e2e/old.spec.ts": 2 } }\n', 'e2e/old.spec.ts': one });
  const warnings = [];
  instructionProblems(dir, undefined, { warn: (w) => warnings.push(w) });
  assert.match(warnings.join(), /fixed-wait: e2e\/old\.spec\.ts has 1 now, 2 listed/);
  assert.deepEqual(instructionProblems(dir, undefined, { write: true }), []);
  assert.deepEqual(listed(), { 'e2e/old.spec.ts': 1 });
  put(dir, { 'e2e/old.spec.ts': one + one });
  assert.match(instructionProblems(dir, undefined, { write: true }).join(), /\(2, 1 allowed\) \[fixed-wait\]/);
  assert.deepEqual(listed(), { 'e2e/old.spec.ts': 1 });
});

test('the page that a job reads before it changes a test says it', () => {
  for (const page of ['core/docs/agents/coverage-guide.md', 'docs/agents/coverage-guide.md'])
    assert.match(readFileSync(page, 'utf8'), /fixed time[\s\S]*docs\/instruction-counts\.json/, page);
});

test('a test helper copied from the harness is judged in the harness, not in the project that has it', () => {
  const here = { files: ['tools/a-fixture.mjs'], read: () => inTest(`${SLEEP}(100);`) };
  const copied = { 'tools/a-fixture.mjs': 'core/tools/a-fixture.mjs' };
  const rule = RULES.find((r) => r.name === 'fixed-wait');
  assert.equal(rule.find({ ...here, stamp: { copied } }).length, 0);
  assert.equal(rule.find({ ...here, stamp: { copied, template: { path: '.' } } }).length, 1);
});

test('a wait in a text, and a program that stands in for a slow one, are no fixed waits of a test', () => {
  const file = 'test/shop.test.ts';
  for (const text of [
    `check('rule', '${SLEEP}(100);');`,
    `check("rule", "${SLEEP}(100);");`,
    `const program = \`${SLEEP}(100);\`;`,
  ])
    assert.equal(count(inTest(text), file), 0, text);
  // code after a text, and in one that is put together, is code
  assert.equal(count(inTest(`say('one', 'two'); ${SLEEP}(100);`), file), 1);
  assert.equal(count(inTest(`say("it's"); ${SLEEP}(100);`), file), 1);
  const slow = `if (slow) ${SLEEP}(2000);\n`;
  for (const stand of ['test/fixtures/fake-docker.mjs', 'e2e/stub-service.ts', 'tests/mock-printer.js'])
    assert.equal(count(slow, stand), 0, stand);
  for (const other of ['test/fixtures/shop.mjs', 'test/fake-shop.test.mjs']) assert.equal(count(slow, other), 1, other);
});

test('F-174-T02: a wait that a browser is handed as a text is a wait of the test', () => {
  const file = 'e2e/shop.spec.ts';
  const pause = `${P}((r) => setTimeout(r, 300))`;
  for (const wait of [
    `await page.evaluate('${pause}');`,
    `await page.evaluate("${pause}");`,
    `await page.evaluate(\`${pause}\`);`,
    `await page.evaluate('(async () => { await ${pause}; })()');`,
    `await page.evaluate('open(); await ${pause}');`,
    `await frame.evaluateHandle('${pause}');`,
  ])
    assert.equal(count(inTest(wait), file), 1, wait);
  // a limit there is none, nor is a text that only speaks of a call
  for (const good of [
    `await page.evaluate('Promise.race([shop.opens, ${P}((r, no) => setTimeout(no, 5000))])');`,
    `await page.evaluate('shop.open()');`,
    `say("page.evaluate('${pause}')");`,
  ])
    assert.equal(count(inTest(good), file), 0, good);
});

test('F-174-T02: a wait in the code that a text is put together with is a wait', () => {
  const file = 'test/shop.test.ts';
  const line = (code) => `say(\`the shop \${${code}} opens\`);`;
  assert.equal(count(inTest(line(`${SLEEP}(100)`)), file), 1);
  assert.equal(count(inTest(line(`{ a: 1 }.a, ${SLEEP}(100)`)), file), 1);
  assert.equal(count(inTest(line(`\`\${${SLEEP}(100)}\``)), file), 1);
  // beside it, the text is a text again
  assert.equal(count(inTest(`say(\`\${shop.name} ${SLEEP}(100)\`);`), file), 0);
});

test('F-174-T02: a quotation mark in a pattern or a comment opens no text', () => {
  const file = 'test/shop.test.ts';
  for (const before of [
    "assert.match(shop.sign, /it's open/);",
    'if (/"/.test(shop.sign)) shop.close();',
    "const sign = /[/'`]/g;",
    "shop.open(); /* it's late */",
  ])
    assert.equal(count(inTest(`${before} ${SLEEP}(100);`), file), 1, before);
  // a division is no pattern, and a comment at the end of a line is no code
  assert.equal(count(inTest(`const half = all / 2; say('a / b'); ${SLEEP}(100);`), file), 1);
  assert.equal(count(inTest(`const part = all / 2 + ' ${SLEEP}(100) ' + rest / 2;`), file), 0);
  assert.equal(count(inTest(`shop.open(); // not ${SLEEP}(100)`), file), 0);
});

test('F-174-T02: a helper named after a stand-in that gives its waits to the tests is no stand-in', () => {
  const helper = `export const settle = async () => {\n  ${SLEEP}(500);\n};\n`;
  for (const file of ['test/fake-shop.ts', 'e2e/stub-settle.mjs', 'tests/mock-time.js'])
    assert.equal(count(helper, file), 1, file);
  for (const gives of [
    `export async function settle() {\n  ${SLEEP}(500);\n}\n`,
    `const settle = async () => {\n  ${SLEEP}(500);\n};\nexport { settle };\n`,
    `const settle = async () => {\n  ${SLEEP}(500);\n};\nmodule.exports = { settle };\n`,
    `exports.settle = async () => {\n  ${SLEEP}(500);\n};\n`,
  ])
    assert.equal(count(gives, 'test/fake-shop.js'), 1, gives);
  // a program that tests start is slow on purpose, and gives them nothing
  assert.equal(count(`#!/usr/bin/env node\n${SLEEP}(500);\nserve();\n`, 'test/fake-shop.mjs'), 0);
});
