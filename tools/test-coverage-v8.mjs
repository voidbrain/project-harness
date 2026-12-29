// F-173-T18: the coverage reader counts a tool that a test copied and started elsewhere. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { summarize } from './coverage-v8.mjs';

const TOOL = `const used = (n) => {
  if (n > 1)
    console.log('many');
  return n;
};
const never = () => {
  console.log('never');
};
used(Number(process.argv[2]));
if (process.argv[3]) never();
`;

test('what two runs of a copy ran adds up; an edited copy and a tool nobody ran count nothing', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness coverage '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const out = join(dir, 'v8');
  const run = (text, ...args) => {
    writeFileSync(join(dir, 'tool.mjs'), text);
    const r = spawnSync(process.execPath, [join(dir, 'tool.mjs'), ...args], {
      env: { ...process.env, NODE_V8_COVERAGE: out },
    });
    assert.equal(r.status, 0);
  };
  const read = () => {
    const reports = readdirSync(out).map((f) => JSON.parse(readFileSync(join(out, f), 'utf8')));
    const sources = { 'tool.mjs': { path: 'a/tool.mjs', text: TOOL }, 'idle.mjs': { path: 'a/idle.mjs', text: TOOL } };
    return summarize(reports, sources);
  };
  run(`${TOOL}// edited\n`, '2', 'x');
  assert.equal(read()['a/tool.mjs'].lines.covered, 0, 'another text is another tool');
  run(TOOL, '1');
  const one = read()['a/tool.mjs'];
  assert.deepEqual([one.lines.total, one.lines.covered], [8, 6]);
  assert.deepEqual([one.functions.total, one.functions.covered], [2, 1]);
  run(TOOL, '2');
  assert.equal(read()['a/tool.mjs'].lines.covered, 7);
  assert.equal(read()['a/idle.mjs'].lines.covered, 0);
});
