// F-173-T74: a tool or route refuses a field it does not know. The shared check (core/tools/unknown-fields.mjs) is what a
// project points at its own list of fields; here it is run against invented tools, one that refuses and one that takes
// a misspelt field in silence.
import assert from 'node:assert/strict';
import test from 'node:test';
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
