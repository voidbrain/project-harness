// F-173-T34, F-173-T32: core/.harness.json lists every file of core/ that a project receives; and the first pull request
// of an empty repository that takes the template can pass each command of the job `check`. What a person fills in while
// applying (names, dates, the first record) is filled in here with invented words. The switches on GitHub, which no
// first pull request can have, are in a job of their own (tools/test-check-switches.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { steps } from './stack-workflows.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');
const stamp = JSON.parse(read('core/.harness.json'));
const solution = JSON.parse(read('solution/.harness.fragment.json')); // the coordinator's own files of core/
const PARTS = [
  'package-scripts.json', // merged into the project's package.json, below
  'gitattributes.txt', // merged into its dotfiles (docs/apply/write-ci.md)
  'gitignore.txt',
  'npmrc.txt',
  'prettierignore.txt',
  'docs/DESIGN.md', // optional (docs/apply/write-docs.md)
  '.harness.json', // the list itself
];

test('F-173-T34: every file of core/ that a project receives is listed', () => {
  const listed = new Set(
    [...Object.values(stamp.copied), ...Object.values(stamp.adapted), ...Object.values(solution.copied)].flat(),
  );
  const missing = readdirSync(join(root, 'core'), { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => join(e.parentPath, e.name).slice(root.length).replaceAll(sep, '/'))
    .filter((f) => !listed.has(f) && !PARTS.includes(f.slice('core/'.length)));
  assert.deepEqual(missing, [], 'name each in "copied" or "adapted" of core/.harness.json');
});

/** The template in an empty repository, on the branch of its first pull request. */
function firstPull(t) {
  const dir = mkdtempSync(join(tmpdir(), 'first pull '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], {
      cwd: dir,
      stdio: ['ignore', 'pipe', 'pipe'],
      maxBuffer: 64 * 1024 * 1024,
    });
  const put = (path, text) => {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  };
  git('init', '-qb', 'main');
  put('README.md', '# Invented\n');
  git('add', '-A');
  git('commit', '-qm', 'first');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  git('switch', '-qc', 'harness/agent-harness');
  for (const [to, from] of [...Object.entries(stamp.adapted), ...Object.entries(stamp.copied)]) {
    if (from === 'core/package-scripts.json') continue;
    mkdirSync(dirname(join(dir, to)), { recursive: true });
    cpSync(join(root, from), join(dir, to));
  }
  put(
    'package.json',
    JSON.stringify({ name: 'invented', version: '0.0.0', scripts: JSON.parse(read('core/package-scripts.json')) }),
  );
  // what a person writes while applying
  const fill = (path, text = read(`core/${path}`)) =>
    put(
      path,
      text
        .split('\n')
        .filter((l) => !/^- (?:…|.*\{\{(?:PURE_DIR|A THING|path)\}\}|Before any UI change|\*\*A UI component)/.test(l))
        .join('\n')
        .replaceAll('{{MAIN_SHA}}', 'abcdef1')
        .replaceAll('{{YYYY-MM-DD}}', '2026-01-02')
        .replace(/\{\{[^{}]*\}\}/g, 'Invented'),
    );
  for (const path of ['AGENTS.md', 'docs/agents/areas.md', 'docs/BACKLOG.md']) fill(path);
  put(
    '.harness.json',
    JSON.stringify({
      ...stamp,
      version: read('VERSION').trim(),
      off: { coverage: { reason: 'There is no code to cover yet.', decided: '2026-01-02, the owner' } },
    }),
  );
  const noPage = 'This project has no user interface.';
  put('docs/rules-enforced.json', JSON.stringify({ rules: {}, without: { c63a033c: noPage, '31e3ebe1': noPage } }));
  put('outcomes.json', JSON.stringify([{ kind: 'none', disposition: 'no-change', evidence: 'The first review.' }]));
  execFileSync(process.execPath, ['tools/maintenance.mjs', 'review', '--outcomes=outcomes.json'], { cwd: dir });
  rmSync(join(dir, 'outcomes.json'));
  git('add', '-A');
  git('commit', '-qm', 'harness');
  return dir;
}

// they need the packages or the network, and nothing of the harness's own decides them
const OUTSIDE = [
  'npm ci',
  'npm run deps:audit',
  'Generate CycloneDX SBOM',
  'Harness template, for the release check below',
  'Lint',
  'Formatter check, and that formatter and linter are enforced',
];
test('F-173-T32: no check of the first pull request of a new project is red', (t) => {
  const dir = firstPull(t);
  const workflow = read('core/.github/workflows/ci.yml');
  const all = steps(workflow.slice(0, workflow.indexOf('\n  switches:\n')));
  for (const name of OUTSIDE) assert.ok(all.delete(name), `${name} is no step any more`);
  assert.ok(all.size > 15, 'the steps are read');
  const files = Object.fromEntries(
    ['GITHUB_OUTPUT', 'GITHUB_STEP_SUMMARY', 'RUNNER_TEMP'].map((k) => [k, join(dir, '.git', k)]),
  );
  mkdirSync(files.RUNNER_TEMP);
  const env = {
    ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(?:GIT_|GITHUB_|GH_|npm_|NODE_TEST)/.test(k))),
    ...files,
    CI: 'true',
    GITHUB_ACTIONS: 'true',
    GITHUB_EVENT_NAME: 'pull_request',
    HOME: join(dir, '.git'),
  };
  const red = [];
  for (const [name, text] of all) {
    if (/^ +continue-on-error: true$/m.test(text) || /if: github\.event_name == 'push'/.test(text)) continue;
    const [, one] = /^\s+(?:- )?run: (?!\|)(.+)$/m.exec(text) ?? [];
    const command = one ?? text.split(/run: \|\n/)[1];
    const r = spawnSync('bash', ['-e', '-c', command], { cwd: dir, env, encoding: 'utf8', maxBuffer: 1 << 26 });
    if (r.status !== 0) red.push(`${name}: ${(r.stderr || r.stdout).slice(0, 1500)}`);
  }
  assert.deepEqual(red, []);
});
