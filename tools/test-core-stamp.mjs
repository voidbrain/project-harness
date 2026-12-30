// F-173-T34: core/.harness.json lists every file of core/ a project receives, and a project made of the template alone
// passes check:rules with it. Fixtures are the template itself; nothing outside the temporary folder is touched.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const core = join(root, 'core');
const stamp = JSON.parse(readFileSync(join(core, '.harness.json'), 'utf8'));
const solution = JSON.parse(readFileSync(join(root, 'solution/.harness.fragment.json'), 'utf8'));
const listed = new Set(
  [...Object.values(stamp.copied), ...Object.values(stamp.adapted), ...Object.values(solution.copied)].map((s) =>
    s.replace(/^core\//, ''),
  ),
);
// not a file of its own in a project: the stamp, the scripts it merges, and what APPLY merges or offers by hand
// (docs/apply: write-ci, write-docs, write-lint); the solution fragment's files are listed above
const NOT_COPIED = new Set([
  '.harness.json',
  'package-scripts.json',
  'package-fragment.json',
  '.prettierrc.json',
  'eslint.config.mjs',
  'gitattributes.txt',
  'prettierignore.txt',
  'docs/DESIGN.md',
]);

const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(relative(core, path));
  }
  return out;
};

test('every file of core/ a project receives is listed under copied or adapted', () => {
  const unlisted = walk(core).filter((f) => !listed.has(f) && !NOT_COPIED.has(f));
  assert.deepEqual(unlisted, [], 'core/.harness.json lists none of these: add each to "copied" (or "adapted")');
});

test('a project made of the template alone passes check:rules', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'core stamp '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const put = (to, source) => {
    mkdirSync(dirname(join(dir, to)), { recursive: true });
    cpSync(join(root, source), join(dir, to));
  };
  for (const [to, source] of [...Object.entries(stamp.copied), ...Object.entries(stamp.adapted)]) put(to, source);
  const version = readFileSync(join(root, 'VERSION'), 'utf8').trim();
  writeFileSync(
    join(dir, '.harness.json'),
    readFileSync(join(core, '.harness.json'), 'utf8').replaceAll('{{TEMPLATE_VERSION}}', version),
  );
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  execFileSync('git', ['-C', dir, 'init', '-qb', 'main'], { env });
  const r = spawnSync(process.execPath, [join(dir, 'tools/check-rules.mjs')], { cwd: dir, env, encoding: 'utf8' });
  // The template alone has placeholders ({{…}}) and no package.json or CI of its own: those are the project's to fill in.
  // What its stamp sets by default is the harness's: no problem with a setting, or with a copied file.
  const mine = (r.stderr ?? '')
    .split('\n')
    .filter(
      (l) =>
        /^(?:\.harness\.json|tools\/|\.github\/)/.test(l) && !/^\.harness\.json: (?:check:|deps:|coverage )/.test(l),
    );
  assert.deepEqual(mine, []);
});
