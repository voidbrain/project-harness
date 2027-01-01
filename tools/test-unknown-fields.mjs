// F-173-T74: a tool or route refuses a field it does not know. The shared check (core/tools/unknown-fields.mjs) is what a
// project points at its own list of fields; here it is run against invented tools, one that refuses and one that takes
// a misspelt field in silence.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { note } from '../core/tools/new.mjs';
import { assertRefusesUnknownFields, refuseUnknownFields, unknownFields } from './unknown-fields.mjs';

const KNOWN = ['title', 'colour', 'size'];

test('F-173-T74: unknownFields names each field outside the list, in order', () => {
  assert.deepEqual(unknownFields({ title: 'a', colour: 'b' }, KNOWN), []);
  assert.deepEqual(unknownFields({ titel: 'a', size: 1, colr: 2 }, KNOWN), ['titel', 'colr']);
});

test('F-173-T74: refuseUnknownFields throws with the place and every unknown name, and keeps a known input', () => {
  const input = { title: 'a' };
  assert.equal(refuseUnknownFields(input, KNOWN, 'POST /things'), input);
  assert.throws(
    () => refuseUnknownFields({ titel: 'a', colr: 'b' }, KNOWN, 'POST /things'),
    /POST \/things: unknown field titel, colr/,
  );
});

test('F-173-T74: an input that is not an object is refused, not read as having no fields', () => {
  for (const bad of [null, 'title', 7, ['title']]) {
    assert.throws(() => unknownFields(bad, KNOWN), /input must be an object/);
  }
});

test('F-173-T74: the shared test passes a tool that refuses a misspelt field', async () => {
  const tool = (input) => refuseUnknownFields(input, KNOWN, 'make');
  await assertRefusesUnknownFields(tool, { known: KNOWN, valid: { title: 'a' } });
});

test('F-173-T74: the shared test fails a tool that takes a misspelt field in silence', async () => {
  const lax = (input) => ({ ...input });
  await assert.rejects(
    assertRefusesUnknownFields(lax, { known: KNOWN, valid: { title: 'a' } }),
    /took the unknown field/,
  );
});

test('F-173-T74: the shared test fails a tool that refuses its own valid input, and an async one is awaited', async () => {
  const strict = () => {
    throw new Error('always');
  };
  await assert.rejects(
    assertRefusesUnknownFields(strict, { known: KNOWN, valid: { title: 'a' } }),
    /refused its valid input/,
  );
  const route = async (input) => refuseUnknownFields(input, KNOWN, 'route');
  await assertRefusesUnknownFields(route, { known: KNOWN, valid: { title: 'a' } });
});

test('F-173-T74: the shared test tries a misspelling of each known field, so one field cannot be left open', async () => {
  const seen = [];
  const tool = (input) => {
    seen.push(...Object.keys(input));
    return refuseUnknownFields(input, KNOWN, 'make');
  };
  await assertRefusesUnknownFields(tool, { known: KNOWN, valid: { title: 'a' } });
  for (const name of KNOWN)
    assert.ok(
      seen.some((key) => key !== name && key.startsWith(name)),
      `${name} has a misspelling tried`,
    );
});

// ------------------------------------------------------------------- answers the shared test gave wrongly, both ways
const check = (run, known = KNOWN, valid = { title: 'a' }) => assertRefusesUnknownFields(run, { known, valid });

test('F-173-T74: an error that does not name the field is no refusal of it', async () => {
  // never looks at the names: the number that a misspelt field carried made it fall over
  const trims = (input) => Object.fromEntries(Object.entries(input).map(([key, value]) => [key, value.trim()]));
  await assert.rejects(check(trims), /titlex/);
  const wantsText = (input) => {
    for (const [key, value] of Object.entries(input))
      if (typeof value !== 'string') throw new Error(`${key} must be text`);
  };
  await assert.rejects(check(wantsText), /took the unknown field titlex in silence/);
  const vague = (input) => {
    if (unknownFields(input, KNOWN).length) throw new Error('bad input');
  };
  await assert.rejects(check(vague), /refused the unknown field titlex without naming it: bad input/);
});

test('F-173-T74: a route that answers with a refusal refuses, and one that answers 200 does not', async () => {
  const answers = (make) => (input) => {
    const unknown = unknownFields(input, KNOWN);
    return make(unknown.length ? 400 : 200, unknown.length ? `unknown field ${unknown.join(', ')}` : 'made');
  };
  await check(answers((status, text) => ({ status, body: { error: text } })));
  await check(answers((status, text) => new globalThis.Response(text, { status })));
  await check(answers((status, text) => ({ status: status === 200 ? 0 : 1, stdout: '', stderr: Buffer.from(text) })));
  await assert.rejects(
    check(() => ({ status: 200 })),
    /in silence/,
  );
  await assert.rejects(
    check(() => ({ status: 400, body: 'no' })),
    /refused its valid input/,
  );
  await assert.rejects(
    check(answers((status) => ({ status, body: 'no' }))),
    /refused the unknown field titlex without naming it/,
  );
});

test('F-173-T74: the misspelling of a field is never another field of the list', async () => {
  const known = ['ma', 'max'];
  await check((input) => refuseUnknownFields(input, known, 'sum'), known, { ma: 1 });
  // the name of a known field inside the error is not the misspelt one
  const other = (input) => {
    if (unknownFields(input, known).length) throw new Error('give ma or max');
  };
  await assert.rejects(check(other, known, { ma: 1 }), /without naming it/);
});

test('F-173-T74: an empty list of fields is refused, because nothing would be tried', async () => {
  await assert.rejects(
    check((input) => refuseUnknownFields(input, [], 'make'), [], {}),
    /no known field/,
  );
});

test('F-173-T74: new.mjs note, a tool of this repository, refuses an option it does not know', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'unknown fields '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'docs/work/records'), { recursive: true });
  const workItems = {
    enabled: true,
    layout: 'docs/work/layout.json',
    records: 'docs/work/records',
    tasks: 'docs/work/tasks',
    profiles: 'docs/agents/model-profiles.json',
  };
  writeFileSync(join(root, '.harness.json'), JSON.stringify({ workItems }));
  writeFileSync(join(root, 'docs/work/records/F-001.json'), '{}');
  const run = (input) =>
    note(
      root,
      'F-001',
      Object.entries(input).flatMap(([option, value]) => [`--${option}`, String(value)]),
    );
  await assertRefusesUnknownFields(run, { known: ['text', 'kind'], valid: { text: 'An invented note.' } });
});
