#!/usr/bin/env node
// F-142-T03: the join-the-ecosystem checklist that ends apply-harness. Run from the template clone:
//   node tools/join-checklist.mjs <target repository folder>
// It reads the target (origin remote, default branch, CI workflows, package.json) and prints, filled in, what joins it
// to the ecosystem, each item with its owner. It writes nothing, in the target or anywhere else.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

const target = resolve(process.argv[2] ?? '.');
const git = (...a) => {
  try {
    return execFileSync('git', ['-C', target, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
};

if (!git('rev-parse', '--is-inside-work-tree')) {
  console.error(`Not a git repository: ${target}`);
  process.exit(2);
}
const remote = git('remote', 'get-url', 'origin');
const slug = remote.match(/github\.com[:/]([^/]+\/[^/]+?)(?:\.git)?$/)?.[1];
if (!slug) {
  console.error(`No GitHub origin remote in ${target}: add one, then run this again.`);
  process.exit(2);
}
// Started from a worktree, the entries name the primary checkout (the folder holding the common .git), not the worktree.
const commonDir = git('rev-parse', '--path-format=absolute', '--git-common-dir');
const primary = commonDir && basename(commonDir) === '.git' ? dirname(commonDir) : target;
const name = slug.split('/')[1];
const id = name
  .toLowerCase()
  .replace(/[^a-z0-9-]+/g, '-')
  .replace(/^-+/, '')
  .slice(0, 40)
  .replace(/-+$/, '');
// A new clone without origin/HEAD (git init, then remote add) names its default branch by its current one.
const branch =
  git('symbolic-ref', '--short', 'refs/remotes/origin/HEAD').replace(/^origin\//, '') ||
  git('symbolic-ref', '--short', 'HEAD') ||
  'main';

// Required checks: the job names (or ids) of the workflows that run on pull requests. A workflow that runs on pull
// requests but whose jobs this simple reader cannot list is named, so the owner checks it by hand.
const checks = [];
const unread = [];
const workflows = join(target, '.github/workflows');
for (const f of existsSync(workflows)
  ? readdirSync(workflows)
      .filter((f) => /\.ya?ml$/.test(f))
      .sort()
  : []) {
  const text = readFileSync(join(workflows, f), 'utf8').replace(/(^|\s)#.*$/gm, '$1');
  const [head, jobs = ''] = text.split(/^jobs:\s*$/m);
  if (!/\bpull_request\b/.test(head)) continue;
  const indent = jobs.match(/^( +)[\w-]+:/m)?.[1] ?? '';
  const found = [...jobs.matchAll(new RegExp(`^${indent}([\\w-]+):\\s*\\n((?:(?:${indent} +.*)?\\n)*)`, 'gm'))];
  if (!indent || !found.length) unread.push(f);
  for (const [, job, body] of found) {
    // GitHub names a job by its own `name:` (a key one level below the id), never by one deeper in its steps.
    const keyIndent = body.match(/^( +)[^\s#]/m)?.[1] ?? '';
    checks.push(body.match(new RegExp(`^${keyIndent}name:\\s*['"]?(.+?)['"]?\\s*$`, 'm'))?.[1] ?? job);
  }
}
const required = [...checks.map((c) => `\`${c}\``), ...unread.map((f) => `the jobs of ${f} (not read: check by hand)`)];

// Bricks in the root package.json or one folder down (NERV declares it in web/package.json).
const usesBricks = [
  '.',
  ...readdirSync(target, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name),
]
  .map((d) => join(target, d, 'package.json'))
  .some((p) => existsSync(p) && readFileSync(p, 'utf8').includes('"@voidbrain/bricks"'));

// F-142-T04: an Angular workspace with an application project has UI, so it gets the 🧱 Bricks app shell. The
// workspace is at the root, one folder down or two (Grover: apps/client). The shell is wired when a build stylesheet is
// Bricks' or loads it (Grover @uses it from its styles.scss).
const subdirs = (d) =>
  readdirSync(d, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules')
    .map((e) => join(d, e.name));
const ngDir = [target, ...subdirs(target), ...subdirs(target).flatMap(subdirs)].find((d) =>
  existsSync(join(d, 'angular.json')),
);
const apps = ngDir
  ? Object.values(JSON.parse(readFileSync(join(ngDir, 'angular.json'), 'utf8')).projects ?? {}).filter(
      (p) => p.projectType === 'application',
    )
  : [];
const shellWired = apps.some((p) =>
  (p.architect?.build?.options?.styles ?? []).some((s) => {
    const f = join(ngDir, s.input ?? s);
    return (
      f.includes('@voidbrain/bricks/styles/') ||
      (existsSync(f) && readFileSync(f, 'utf8').includes('@voidbrain/bricks/styles/'))
    );
  }),
);
const bricksVersion = existsSync(join(ngDir ?? target, 'package.json'))
  ? JSON.parse(readFileSync(join(ngDir ?? target, 'package.json'), 'utf8')).dependencies?.['@voidbrain/bricks']
  : undefined;

const entry = {
  id,
  repository: slug,
  path: `../${basename(primary)}`,
  ref: branch,
  backlog: 'docs/BACKLOG.md',
  archives: [],
  emoji: '<one emoji, the owner picks>',
  label: name,
};
// F-142-T05: coordinator:F-046-T01's tools/solution-add.mjs writes the entry with the ID the lowercased name, path
// ../<name> and ref main; a field (an ID too, for a name ending in a hyphen) this target needs otherwise is named to correct. A name it refuses (an ID that is not
// a letter then letters, digits and hyphens, or over 40 characters) keeps the hand-written entry.
const written = { id: name.toLowerCase(), path: `../${name}`, ref: 'main' };
const differ = Object.keys(written).filter((k) => entry[k] !== written[k]);
const lines = [
  `## Join the ecosystem: ${slug}`,
  '',
  'apply-harness wrote nothing outside this repository. Each item below is done by its owner, by hand:',
  '',
  ...(/^[a-z][a-z0-9-]*$/.test(name.toLowerCase()) && name.length <= 40
    ? [
        `- [ ] 🚦 Coordinator (agent, in a Coordinator worktree): \`node tools/solution-add.mjs ${slug} --emoji=E\` (E: one emoji, the owner picks), then \`npm run check:solution\`, then its place in the order and areas.${
          differ.length
            ? ` Before the check, set ${differ.map((k) => `\`"${k}": "${entry[k]}"\``).join(', ')} in its entry (the command writes ${differ.map((k) => `\`${written[k]}\``).join(', ')}).`
            : ''
        }`,
      ]
    : [
        `- [ ] 🚦 Coordinator (agent, in a Coordinator worktree): add this entry to \`.solution.json\` \`repositories\` (the solution-add command refuses this name), then its place in the order and areas:`,
        '',
        '```json',
        JSON.stringify(entry, null, 2),
        '```',
      ]),
  '',
];
if (apps.length)
  lines.push(
    shellWired
      ? `- [x] 🦺 Harness (Angular add-on): the 🧱 Bricks app shell is wired (@voidbrain/bricks ${bricksVersion ?? 'not in its package.json'}).`
      : `- [ ] 🦺 Harness (agent, in this clone): wire the 🧱 Bricks app shell: \`node ~/Projects/project-harness/tools/bricks-shell.mjs ${ngDir}\`.`,
  );
else if (!usesBricks)
  lines.push(
    '- [ ] 🚦 Coordinator: this repository does not use 🧱 Bricks: a `sharedAssets` skip with its reason, or add Bricks before its first UI work.',
  );
lines.push(
  `- [ ] 𖣂 NERV (owner, on the machine that runs the coding agents): add to \`codingRepos\` in \`~/.nerv/config.json\`:`,
  '',
  '```json',
  JSON.stringify({ id, localPath: primary, defaultBranch: branch }),
  '```',
  '',
  `- [ ] Owner (repository settings, ask-first): protect \`${branch}\` on ${slug}: pull requests only, no force-push, required checks: ${
    required.length ? required.join(', ') : 'none found (no workflow runs on pull requests)'
  }. A matrix job reports one check per entry (\`Name (20)\`) and a reusable workflow \`caller / job\`: pick those names in GitHub's settings.`,
);
if (existsSync(join(target, 'tools/guard.mjs')))
  lines.push('- [ ] Agent (in this clone): `node tools/guard.mjs install`.');
console.log(lines.join('\n'));
