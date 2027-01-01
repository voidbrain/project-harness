// A small project with rules, for the tests of check-rules (test-rules-enforced.mjs, test-rules-review.mjs).
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ruleId } from '../core/tools/check-rules.mjs';
import { instructionId, instructionsOf } from '../core/tools/procedures.mjs';

export const tool = fileURLToPath(new URL('../core/tools/check-rules.mjs', import.meta.url));
export const SAFETY = [
  'On its own: branch, commit.',
  'Asks first: repository settings.',
  'Never: merge with a failing check.',
];
export const agents = (...rules) =>
  `## Rules\n\n<!-- safety:start -->\n${SAFETY.map((r) => `- ${r}\n`).join('')}<!-- safety:end -->\n\n${rules.map((r) => `- ${r}\n`).join('')}`;
export const CI =
  'on: pull_request\njobs:\n  checks:\n    steps:\n      - run: npm run check:fast\n      - run: npm test\n      - if: always()\n        run: node tools/nothing-left.mjs .\n';
export const PACKAGE = {
  scripts: {
    'check:fast': 'npm run lint && npm run check:names',
    lint: 'eslint .',
    'check:names': 'node tools/check-names.mjs',
    'check:lost': 'node tools/check-lost.mjs',
    test: 'node --test --test-timeout=60000 test/*.test.mjs',
  },
};
export const judged = Object.fromEntries(
  SAFETY.map((r) => [ruleId(r), { rule: r.slice(0, 20), by: 'judgement', who: 'the owner' }]),
);
/** An answer for every instruction of these pages (path: text), for a test about something else. */
export const answered = (files) =>
  Object.fromEntries(
    Object.values(files)
      .flatMap(instructionsOf)
      .map(({ text }) => [instructionId(text), { by: 'judgement', who: 'the owner' }]),
  );
export const step = (status) => JSON.stringify({ id: 'F-001-T01', status });

export const gitIn = (dir, ...args) =>
  spawnSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], {
    maxBuffer: 256 * 1024 * 1024,
  });
// no main branch to compare with: a run on GitHub looks like one here
export const tooled = (dir, args = [], env = {}) =>
  spawnSync(process.execPath, [join(dir, 'tools/check-rules.mjs'), ...args], {
    cwd: dir,
    encoding: 'utf8',
    env: { ...process.env, GITHUB_ACTIONS: '', ...env },
  });

/** Runs check-rules in a project with one more rule, `rule`, and its entry. */
export function check(t, { rule = 'Names are plain words.', entry, open = 0, files = {}, args = [] } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'harness enforced '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const all = {
    'AGENTS.md': agents(rule),
    'package.json': JSON.stringify(PACKAGE),
    '.github/workflows/ci.yml': CI,
    'tools/check-names.mjs': '',
    'tools/check-lost.mjs': '',
    'test/names.test.mjs': '',
    'docs/work/tasks/F-001-T01.json': step('ready'),
    'docs/rules-enforced.json': JSON.stringify({
      version: 1,
      open,
      rules: { ...judged, ...(entry && { [ruleId(rule)]: { rule: 'Names', ...entry } }) },
    }),
    ...files,
  };
  for (const [path, text] of Object.entries(all)) {
    if (text === null) continue;
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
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
    cpSync(join(dirname(tool), f), join(dir, 'tools', f));
  const r = tooled(dir, args);
  return { code: r.status, out: `${r.stdout}${r.stderr}`, dir };
}
export const names = { by: 'check', check: 'check:names', proof: 'test/names.test.mjs' };

// every setting on, one check off for its reason
export const ON = {
  audit: { dependencies: 'enforce', enforce: true },
  reviews: { token: {}, architecture: {}, skills: {} },
  sourceSize: { maxLines: 600 },
  mainWorkflows: [],
  workItems: { enabled: true, categoryRequired: true, derivedRepositories: [] },
  coverage: { summary: 'coverage/x.json', enforce: true },
  conventions: { pureDirs: [['src/core/', []]] },
};
export const WAITS = { reason: 'an invented reason in words', decided: '2026-01-02, the owner' };
export const stamp = (change = {}) => ({
  '.harness.json': JSON.stringify({
    stacks: ['core', 'angular'],
    ...ON,
    off: { 'check:lost': WAITS },
    ...change,
  }),
  'docs/entities.json': '{"entities":[]}',
});
