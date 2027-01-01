// F-173-T74: a tool or route refuses a field it does not know, so a misspelt input is never taken in silence. Copied from
// the project harness `core/tools/`. A tool calls `refuseUnknownFields(input, known, where)` on what it reads; its test
// calls `assertRefusesUnknownFields(run, { known, valid })` with the tool's own list of fields (docs/agents/coverage-guide.md).
import assert from 'node:assert/strict';

/** The fields of `input` that `known` does not list, in the order they were given. */
export function unknownFields(input, known) {
  if (input === null || typeof input !== 'object' || Array.isArray(input))
    throw new TypeError('input must be an object');
  return Object.keys(input).filter((key) => !known.includes(key));
}

/** `input` itself when every field is known; otherwise an error that names the place and each unknown field. */
export function refuseUnknownFields(input, known, where) {
  const unknown = unknownFields(input, known);
  if (unknown.length) throw new Error(`${where}: unknown field ${unknown.join(', ')}`);
  return input;
}

/**
 * The shared test: `run(input)` (a tool or a route, sync or async) takes `valid`, and refuses a misspelling of each
 * field in `known` added to it. A project points it at its own list; a field it forgot to list is not tried, so the list
 * is the one the tool reads too.
 */
export async function assertRefusesUnknownFields(run, { known, valid }) {
  try {
    await run({ ...valid });
  } catch (error) {
    throw new assert.AssertionError({ message: `refused its valid input: ${error.message}` });
  }
  for (const name of known) {
    const misspelt = `${name}x`;
    let taken = true;
    try {
      await run({ ...valid, [misspelt]: 1 });
    } catch {
      taken = false; // refused: the error itself is the run's own
    }
    if (taken) throw new assert.AssertionError({ message: `took the unknown field ${misspelt} in silence` });
  }
}
