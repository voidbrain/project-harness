// check-rules (core/tools/check-rules.mjs) against throwaway projects: the safety block in AGENTS, ask-first rules
// that only a procedure holds, AGENTS links that lead nowhere, and the length warning. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ruleId, rulesOf } from '../core/tools/check-rules.mjs';
import { answered, ON } from './rules-fixture.mjs';

const core = fileURLToPath(new URL('../core/', import.meta.url));
const agents = (extra = '') => `## Checks before you finish

<!-- safety:start -->
**What the agent does on its own, and what it asks first.**
- On its own: branch, commit, open PRs.
- Asks first: repository settings; deleting what it did not create.
- Never: merge with a failing check.
${extra}<!-- safety:end -->

### Procedures: read before the task

| Before you | Read |
|---|---|
| update a record | [backlog rules](docs/BACKLOG-RULES.md) |
`;
function project(t, files) {
  const dir = mkdtempSync(join(tmpdir(), 'harness rules '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'tools'));
  for (const f of [
    'check-rules.mjs',
    'ci-commands.mjs',
    'tighter.mjs',
    'finished-steps.mjs',
    'landing-service.mjs',
    'procedures.mjs',
    'check-instructions.mjs',
    'instruction-pages.mjs',
    'instruction-records.mjs',
    'instruction-code.mjs',
    'instruction-tests.mjs',
    'repair-lines.mjs',
    'page-follows.mjs',
    'design-folders.mjs',
  ])
    cpSync(join(core, 'tools', f), join(dir, 'tools', f));
  const all = {
    'AGENTS.md': agents(),
    'docs/BACKLOG-RULES.md': '# Rules\n\nClose a record once its checks pass.\n',
    ...files,
  };
  for (const [p, c] of Object.entries(all)) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), c);
  }
  // F-173-T02: every rule needs an answer; these tests are about where a rule stands.
  const rules = rulesOf(readFileSync(join(dir, 'AGENTS.md'), 'utf8'));
  const answers = Object.fromEntries(rules.map((rule) => [ruleId(rule), { rule, by: 'judgement', who: 'the owner' }]));
  // F-173-T23: and so does every instruction of the pages this project reads as procedures
  const read = (JSON.parse(all['.harness.json'] ?? '{}').rules?.procedures ?? ['docs/']).map((p) => p.split('*')[0]);
  const pages = Object.entries(all).filter(
    ([p]) => p.endsWith('.md') && p !== 'AGENTS.md' && read.some((start) => p.startsWith(start)),
  );
  writeFileSync(
    join(dir, 'docs/rules-enforced.json'),
    JSON.stringify({ version: 1, open: 0, rules: answers, procedures: answered(Object.fromEntries(pages)) }),
  );
  // F-173-T03: and every setting is on; these tests are about "rules".
  const stamp = join(dir, '.harness.json');
  if (existsSync(stamp)) {
    writeFileSync(stamp, JSON.stringify({ ...ON, ...JSON.parse(readFileSync(stamp, 'utf8')) }));
  }
  const r = spawnSync(process.execPath, [join(dir, 'tools', 'check-rules.mjs')], { cwd: dir, encoding: 'utf8' });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
}

test('check-rules: the safety block with its ask-first and never rules, and procedures with none of their own, pass', (t) => {
  const r = project(t, {
    'docs/agents/coverage-guide.md':
      '# Coverage\n\nNever rewrite the page as a side effect.\n\n```bash\n# Asks first: inside a code block is an example\n```\n',
  });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /2 procedure document\(s\) add none of their own/);
});

test('check-rules: AGENTS without its safety block, or a block without Asks first / Never, fails', (t) => {
  let r = project(t, { 'AGENTS.md': agents().replace('<!-- safety:start -->\n', '') });
  assert.notEqual(r.code, 0);
  assert.match(r.out, /needs one <!-- safety:start --> … <!-- safety:end --> block/);
  r = project(t, { 'AGENTS.md': agents().replace('- Never: merge with a failing check.\n', '') });
  assert.notEqual(r.code, 0);
  assert.match(r.out, /the safety block has no "Never:" rules/);
});

test('check-rules: an ask-first rule only a procedure holds fails; in the safety block or citing AGENTS it passes', (t) => {
  const rule = '- Asks first: dropping a database table.\n';
  let r = project(t, { 'docs/agents/data.md': `# Data\n\n${rule}` });
  assert.notEqual(r.code, 0);
  assert.match(
    r.out,
    /docs\/agents\/data\.md:3: an ask-first or never rule only a procedure holds: "- Asks first: dropping a database table\."/,
  );
  r = project(t, { 'docs/agents/data.md': '# Data\n\nThe agent asks the owner first before it drops a table.\n' });
  assert.notEqual(r.code, 0, 'a sentence form counts too');
  r = project(t, { 'docs/BACKLOG-RULES.md': '# Rules\n\nNever: close a bug without its test.\n' });
  assert.notEqual(r.code, 0, 'a never rule in the backlog rules');
  assert.equal(
    project(t, {
      'AGENTS.md': agents('- Asks first: dropping a database table.\n'),
      'docs/agents/data.md': `# Data\n\n${rule}`,
    }).code,
    0,
    'also in the safety block',
  );
  assert.equal(
    project(t, {
      'docs/agents/data.md': '# Data\n\nDropping a table asks first (AGENTS, "What the agent does on its own").\n',
    }).code,
    0,
    'citing AGENTS',
  );
  // a never rule in the middle of a paragraph, one that only mentions AGENTS, and a fragment of a block rule all fail
  assert.notEqual(
    project(t, {
      'docs/agents/deploy.md': '# Deploy\n\nDeploys run from main. Never: force-push the release branch.\n',
    }).code,
    0,
    'mid-paragraph',
  );
  assert.notEqual(
    project(t, { 'docs/agents/deploy.md': '# Deploy\n\nNever: edit AGENTS.md without the owner.\n' }).code,
    0,
    'a mention is not a citation',
  );
  assert.notEqual(
    project(t, { 'docs/agents/deploy.md': '# Deploy\n\nNever: merge.\n' }).code,
    0,
    'a fragment of the block rule',
  );
  assert.equal(
    project(t, { 'docs/agents/deploy.md': '# Deploy\n\nNever: merge with a failing check.\n' }).code,
    0,
    'the whole block rule',
  );
  assert.equal(
    project(t, { 'docs/agents/deploy.md': '# Deploy\n\nWrap the "what it asks first" list in markers.\n' }).code,
    0,
    'a quoted title names a rule, it does not state one',
  );
  // a root glob reaches root documents
  assert.notEqual(
    project(t, {
      '.harness.json': JSON.stringify({ rules: { procedures: ['*.md'] } }),
      'DEPLOY.md': '- Asks first: deploying.\n',
    }).code,
    0,
    'root glob',
  );
  // a glob's other characters are literal: `x+*.md` reads `x+deploy.md`, never `xxdeploy.md` (B-048)
  assert.equal(
    project(t, {
      '.harness.json': JSON.stringify({ rules: { procedures: ['docs/x+*.md'] } }),
      'docs/xxdeploy.md': '- Asks first: deploying.\n',
    }).code,
    0,
    'regex characters in a glob are literal',
  );
  assert.notEqual(
    project(t, {
      '.harness.json': JSON.stringify({ rules: { procedures: ['docs/x+*.md'] } }),
      'docs/x+deploy.md': '- Asks first: deploying.\n',
    }).code,
    0,
    'a literal match is still read',
  );
});

test('check-rules: an AGENTS link that leads nowhere fails; a long AGENTS warns; settings name the files', (t) => {
  let r = project(t, { 'AGENTS.md': agents().replace('docs/BACKLOG-RULES.md', 'docs/MISSING.md') });
  assert.notEqual(r.code, 0);
  assert.match(r.out, /AGENTS\.md: the link docs\/MISSING\.md leads nowhere/);
  r = project(t, { 'AGENTS.md': agents() + 'line\n'.repeat(200) });
  assert.equal(r.code, 0);
  assert.match(r.out, /! AGENTS\.md has 21\d lines \(rules\.maxLines 200\)/);
  r = project(t, {
    '.harness.json': JSON.stringify({ rules: { procedures: ['docs/agents/*.md'], maxLines: 500 } }),
    'docs/BACKLOG-RULES.md': '- Asks first: anything.\n',
    'AGENTS.md': agents() + 'line\n'.repeat(200),
  });
  assert.equal(r.code, 0, 'BACKLOG-RULES not configured as a procedure here; the limit raised');
  assert.doesNotMatch(r.out, /^! /m);
});

// F-174-T19: a CI with tests looks after them, also when they fail; a project without tests is not asked.
test('check-rules: a ci.yml with a test step and no look after it, also on failure, fails; with it, or without tests, passes', (t) => {
  const ci = (...steps) =>
    `name: CI\non:\n  pull_request:\n    branches: [main]\njobs:\n  check:\n    runs-on: ubuntu-latest\n    steps:\n${steps.join('')}`;
  const checkout = '      - uses: actions/checkout@v1\n';
  const tests = '      - name: Test\n        run: npm test\n';
  const look = (on = '        if: always()\n') =>
    `      - name: Nothing of the tests is left\n${on}        run: node tools/nothing-left.mjs .\n`;
  const files = (workflow) => ({
    '.harness.json': '{}',
    'package.json': JSON.stringify({ scripts: { test: 'node --test --test-timeout=60000' } }),
    '.github/workflows/ci.yml': workflow,
  });
  const without = project(t, files(ci(checkout, tests)));
  assert.notEqual(without.code, 0, without.out);
  assert.match(without.out, /ci\.yml runs tests and no look after them/);
  assert.match(without.out, /run: node tools\/nothing-left\.mjs \./);
  const plain = project(t, files(ci(checkout, tests, look(''))));
  assert.notEqual(plain.code, 0, 'a look that a failed test skips is no look');
  const onlyRed = project(t, files(ci(checkout, tests, look('        if: failure()\n'))));
  assert.notEqual(onlyRed.code, 0, 'a look that only a failed test starts leaves the others out');
  for (const on of ['${{ !cancelled() }}', 'success() || failure()']) {
    const r = project(t, files(ci(checkout, tests, look(`        if: ${on}\n`))));
    assert.equal(r.code, 0, `${on}: ${r.out}`);
  }
  const before = project(t, files(ci(checkout, look(), tests)));
  assert.notEqual(before.code, 0, 'a look before the tests sees nothing of them');
  const with_ = project(t, files(ci(checkout, tests, look())));
  assert.equal(with_.code, 0, with_.out);
  const none = project(t, files(ci(checkout, '      - run: npm run lint\n')));
  assert.equal(none.code, 0, none.out);
});

// B-128: this repository's AGENTS.md safety block is core/AGENTS.md's, line for line, plus marked project lines.
test('safety-block: a dropped core requirement or an unmarked extra line fails; marked project lines pass', async () => {
  const { safetyBlockDrift } = await import('./safety-block.mjs');
  const core = agents();
  assert.deepEqual(safetyBlockDrift(core, core), []);
  const own = core.replace('- Never:', '- Asks first (here): moving a published tag. <!-- project -->\n- Never:');
  assert.deepEqual(safetyBlockDrift(own, core), []);
  const dropped = safetyBlockDrift(core.replace('- Never: merge with a failing check.', '- Never: merge.'), core);
  assert.equal(dropped.length, 2);
  assert.match(dropped[0], /lacks core\/AGENTS\.md's line "- Never: merge with a failing check\./);
  assert.match(dropped[1], /not marked <!-- project -->: "- Never: merge\."/);
  assert.match(safetyBlockDrift('no block', core)[0], /has no safety block/);
});

test('safety-block: the repository AGENTS.md keeps every line of the core safety block', async () => {
  const { safetyBlockDrift } = await import('./safety-block.mjs');
  const read = (p) => readFileSync(fileURLToPath(new URL(`../${p}`, import.meta.url)), 'utf8');
  assert.deepEqual(safetyBlockDrift(read('AGENTS.md'), read('core/AGENTS.md')), []);
});
