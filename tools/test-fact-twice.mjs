// F-173-T78: the same fact in two pages is named (core/tools/fact-twice.mjs). A fact is a sentence of twelve words or more
// that stands word for word, apart from capitals, spaces and marks, in two of AGENTS.md and docs/agents/*.md.
// Run with: npm run test:tools. The projects are invented.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { check, factsTwice } from '../core/tools/fact-twice.mjs';

const FACT = 'The orchard gate stays shut after dusk, and the keeper logs who walked through it last.';
function project(pages, settings) {
  const root = mkdtempSync(join(tmpdir(), 'fact-twice-'));
  mkdirSync(join(root, 'docs/agents'), { recursive: true });
  for (const [path, text] of Object.entries(pages)) {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  if (settings) writeFileSync(join(root, '.harness.json'), JSON.stringify(settings));
  return root;
}
const gone = (root) => rmSync(root, { recursive: true, force: true });

test('a sentence of twelve words in two pages is a fact said twice, named with both places', () => {
  const root = project({
    'AGENTS.md': `# Orchard\n\n${FACT} Other words here.\n`,
    'docs/agents/gate.md': `Intro.\n\n- ${FACT.toUpperCase().replace(',', '')}\n`,
  });
  const found = factsTwice(root);
  assert.equal(found.length, 1);
  assert.deepEqual(found[0].places, ['AGENTS.md', 'docs/agents/gate.md']);
  assert.match(check(root).lines.join('\n'), /AGENTS\.md.*docs\/agents\/gate\.md/s);
  gone(root);
});

test('eleven words, one page said twice, and a sentence outside the pages are no double', () => {
  const short = 'The orchard gate stays shut after dusk, and the keeper logs.';
  const root = project({
    'AGENTS.md': `${short}\n\n${FACT}\n\n${FACT}\n`,
    'docs/agents/gate.md': `${short}\n`,
    'docs/other.md': `${FACT}\n`,
    'docs/agents/deep/more.md': `${FACT}\n`,
  });
  assert.deepEqual(factsTwice(root), []);
  gone(root);
});

test("a template's own copy under core/ is not a double", () => {
  const root = project({
    'AGENTS.md': `${FACT}\n`,
    'core/AGENTS.md': `${FACT}\n`,
    'core/docs/agents/gate.md': `${FACT}\n`,
  });
  assert.deepEqual(factsTwice(root), []);
  gone(root);
});

test('doubles are counted: more than the count in .harness.json fails, fewer or equal passes', () => {
  const pages = { 'AGENTS.md': `${FACT}\n`, 'docs/agents/gate.md': `${FACT}\n` };
  const none = project(pages);
  assert.equal(check(none).ok, false, 'no count set: none allowed');
  gone(none);
  const same = project(pages, { facts: { twice: 1 } });
  assert.equal(check(same).ok, true);
  gone(same);
  const more = project(pages, { facts: { twice: 0 } });
  assert.equal(check(more).ok, false);
  gone(more);
});

test('a project whose pages cannot be read is refused, not counted as one without doubles', () => {
  const root = project({ 'docs/other.md': `${FACT}\n` });
  const r = check(root);
  assert.equal(r.ok, false);
  assert.match(r.lines.join('\n'), /no page was read/);
  gone(root);
});

test('the pages a new project gets hold no fact twice, and this repository allows itself none', () => {
  assert.deepEqual(factsTwice('core'), []);
  assert.deepEqual(factsTwice('.'), []);
  assert.equal(JSON.parse(readFileSync('.harness.json', 'utf8')).facts, undefined);
});

test('settings that cannot be read are refused in words, not with a stack trace', () => {
  const root = project({ 'AGENTS.md': `${FACT}\n`, '.harness.json': '{ broken' });
  const { ok, lines } = check(root);
  assert.equal(ok, false);
  assert.deepEqual(lines, ['check:facts: .harness.json cannot be read: it is no valid JSON.']);
  gone(root);
});
