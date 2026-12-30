// The invented project of the tests of check-instructions (test-instructions.mjs, test-instruction-parts.mjs): it follows
// every rule, and a test changes what breaks one.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { COUNTS, instructionProblems } from '../core/tools/check-instructions.mjs';

// in two parts, so that this file names nobody's folder
export const HOME = ['/Users', 'maria.rossi', ''].join('/');
export const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
export const step = (id, more = {}) =>
  json({ version: 1, id, parent: id.slice(0, 5), title: id, goal: 'g', status: 'ready', acceptance: [], ...more });
export const record = (id, more = {}) =>
  json({ version: 1, id, title: id, opened: '2026-01-02', status: 'Ready', ...more });
export const R = 'docs/work/records';
export const T = 'docs/work/tasks';
export const STAMP = {
  version: '1.0.0',
  defaultBranch: 'main',
  behaviour: { heldOut: ['one'] },
  pageCheck: { routes: ['/shop'], languages: ['en'], pairs: [] },
};
export const SCENES =
  "export const S = [\n  {\n    id: 'one',\n    ask: 'a',\n  },\n  {\n    id: 'two',\n    ask: 'b',\n  },\n];\n";
export const FLOW = `on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: true
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
        with:
          fetch-depth: 0
      - id: plan
        continue-on-error: true
        run: git show origin/main:tools/verification.mjs > /tmp/v.mjs && node /tmp/v.mjs --github-output
      - id: tree
        if: github.event_name == 'push'
        continue-on-error: true
        env:
          GH_TOKEN: \${{ github.token }}
        run: git show HEAD^1:tools/passed-tree.mjs > /tmp/p.mjs && node /tmp/p.mjs
      - run: npm test
  full:
    needs: [test]
    if: always()
    steps:
      - run: test "\${{ needs.test.result }}" = success
`;
export const BASE = {
  '.harness.json': json({ ...STAMP, verification: { fullJob: 'full' } }),
  'package.json': json({
    scripts: { test: 'node --test --test-timeout=60000' },
    dependencies: { '@angular/core': '^22.3.0' },
  }),
  'README.md': '# Invented\n',
  'tools/behaviour.mjs': SCENES,
  '.github/workflows/ci.yml': FLOW,
  '.github/workflows/week.yml':
    "on:\n  workflow_dispatch:\n  schedule:\n    - cron: '0 3 * * 1'\njobs:\n  all:\n    uses: ./.github/workflows/ci.yml\n",
  'docs/areas.json': json({ areas: [{ id: 'shop' }] }),
  'docs/decisions/one.md':
    '# One\n\nDecided by the owner, 2026-01-02.\n\n## Decision\n\nA shop.\n\n## Rejected options\n\nA market.\n',
  'docs/audits/2026-01-02-full.md': '# Audit\n\nFindings: none.\n',
  'docs/audits/2026-01-02-full.audit.json': json({ report: 'docs/audits/2026-01-02-full.md' }),
  'docs/archive/evidence-2026.md': '# Evidence\n\nOld.\n',
  'docs/archive/plans/old.md': '# Old\n\nA line.\n',
  [`${R}/F-001.json`]: record('F-001'),
  [`${R}/F-001.md`]: '# F-001\n\n## Notes\n\n2026-01-02: opened.\n',
  [`${T}/F-001-T01.json`]: step('F-001-T01', {
    areas: ['shop'],
    effort: { basis: 'A guess.', baselineAgentHours: 2, agentHours: 2 },
  }),
  [`${T}/B-001-T09.json`]: step('B-001-T09', { areas: ['shop'], status: 'implemented' }),
  [`${R}/B-001.json`]: record('B-001'),
  [`${R}/B-001.md`]: '# B-001\n',
  [`${T}/B-001-T01.json`]: step('B-001-T01', { areas: ['shop'], effort: { basis: 'x', agentHours: 1 } }),
  'AGENTS.md': '# Rules\n',
  'src/app/app.routes.ts': "export const routes = [\n  { path: 'shop' },\n];\n",
  'e2e/a.spec.ts': "// tools/axe-routes.mjs, tools/page-check.mjs\ntest('@axe', () => go('/shop'));\n",
  [COUNTS]: '{}\n',
};
export const git = (dir, ...args) =>
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], {
    cwd: dir,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
export const put = (dir, files) => {
  for (const [path, text] of Object.entries(files)) {
    if (text === null) rmSync(join(dir, path));
    else {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), text);
    }
  }
};
/** A project on a branch, with main as it was, and each set of files a commit on it: [message, files]. */
export function broken(t, commits, base = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'instructions '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  git(dir, 'init', '-q', '-b', 'main');
  put(dir, { ...BASE, ...base });
  git(dir, 'add', '-A');
  git(dir, 'commit', '-qm', 'main');
  git(dir, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  for (const [message, files] of commits) {
    put(dir, files);
    git(dir, 'add', '-A');
    git(dir, 'commit', '-qm', message);
  }
  return dir;
}
export const names = (problems) => [...new Set(problems.map((p) => / \[([\w-]+)\]$/.exec(p)?.[1] ?? p))].sort();
export const problems = (t, files, base) => instructionProblems(broken(t, [['change', files]], base), undefined);
export const effort = (e) => ({
  areas: ['shop'],
  effort: { basis: 'A guess.', baselineAgentHours: 2, agentHours: 2, ...e },
});
export const REVIEW =
  '# Review\n\nBaseline abcdef1. Scope: all. Limits: no run. Findings: one. Usage: 5 tokens. Next steps: none. Source: https://example.com\n\n| Concept | Disposition |\n|---|---|\n| A | **Adopt** |\n';
