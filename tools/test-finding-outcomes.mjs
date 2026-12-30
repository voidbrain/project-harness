// F-173-T24: each audit finding says what became of it and when; an audit cannot end with a finding nobody answered.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findingOutcomes } from '../core/tools/check-audits.mjs';

const finding = (id, outcome) => ({ id, text: 'An invented defect', evidence: null, ...(outcome && { outcome }) });
function look(manifests, { later, step = true } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'outcomes '));
  try {
    mkdirSync(join(root, 'docs/audits'), { recursive: true });
    mkdirSync(join(root, 'docs/work/tasks'), { recursive: true });
    if (step) writeFileSync(join(root, 'docs/work/tasks/B-001-T01.json'), '{}');
    for (const [name, findings] of Object.entries(manifests))
      writeFileSync(
        join(root, `docs/audits/${name}.audit.json`),
        JSON.stringify({ reviewed: `${name.slice(0, 10)}T10:00:00.000Z`, findings }),
      );
    if (later) writeFileSync(join(root, 'docs/audits/outcomes.json'), JSON.stringify(later));
    return findingOutcomes(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
const ok = [
  finding('a', { by: 'fixed', ref: '#12', date: '2026-12-30' }),
  finding('b', { by: 'step', ref: 'B-001-T01', date: '2026-12-30' }),
  finding('c', { by: 'declined', why: 'costs more than it gives', confirmed: 'a second reader', date: '2026-12-31' }),
  finding('d', { by: 'nothing', why: 'a note for the reader only', confirmed: 'a second reader', date: '2026-12-30' }),
];

test('fixed, a step, declined and nothing to do are outcomes, each with its date', () => {
  const r = look({ '2026-12-30-x': ok });
  assert.deepEqual(r.problems, []);
  assert.deepEqual(r.count, { fixed: 1, step: 1, declined: 1, nothing: 1 });
});
test('a finding without an outcome is refused in every audit from 2026-12-30 and in the newest one before', () => {
  assert.match(look({ '2026-12-30-x': [finding('a')] }).problems[0], /2026-12-30-x\.audit\.json: a: no outcome/);
  const old = { '2026-12-01-x': [finding('older')], '2026-12-20-x': [finding('newer')] };
  assert.equal(look(old).problems.length, 1);
  assert.match(look(old).problems[0], /newer: no outcome/);
});
test('a published audit is not rewritten: outcomes.json answers it later', () => {
  const later = { '2026-12-20-x.audit.json': { a: { by: 'fixed', ref: '#9', date: '2026-12-22' } } };
  assert.deepEqual(look({ '2026-12-20-x': [finding('a')] }, { later }).problems, []);
  assert.match(look({ '2026-12-20-x': [finding('b', ok[0].outcome)] }, { later }).problems.join(), /names no finding/);
});
test('an outcome needs what it names', () => {
  const one = (outcome, o) => look({ '2026-12-30-x': [finding('a', outcome)] }, o).problems.join();
  assert.match(one({ by: 'step', ref: 'B-001-T01', date: '2026-12-30' }, { step: false }), /B-001-T01 does not exist/);
  assert.equal(one({ by: 'step', ref: 'other:B-001-T01', date: '2026-12-30' }, { step: false }), '');
  assert.match(one({ by: 'fixed', ref: 'yes', date: '2026-12-30' }), /ref/);
  assert.match(one({ by: 'declined', why: 'no', date: '2026-12-30' }), /why/);
  assert.match(one({ by: 'nothing', why: 'only a remark there', date: '2026-12-30' }), /second reader/);
  assert.match(one({ by: 'fixed', ref: '#1' }), /date/);
  assert.match(one({ by: 'fixed', ref: '#1', date: '2026-12-29' }), /before the audit/);
  assert.match(one({ by: 'later', date: '2026-12-30' }), /by must be/);
});
