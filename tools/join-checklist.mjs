#!/usr/bin/env node
// F-142-T03: the join-the-ecosystem checklist that ends apply-harness. Run from the template clone:
//   node tools/join-checklist.mjs <target repository folder>
// It reads the target (origin remote, default branch, CI workflows, package.json) and prints, filled in, what joins it
// to the ecosystem, each item with its owner. It writes nothing, in the target or anywhere else.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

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
const name = slug.split('/')[1];
const id = name
  .toLowerCase()
  .replace(/[^a-z0-9-]+/g, '-')
  .slice(0, 40);
const branch = git('symbolic-ref', '--short', 'refs/remotes/origin/HEAD').replace(/^origin\//, '') || 'main';

// Required checks: the job names (or ids) of the workflows that run on pull requests.
const checks = [];
const workflows = join(target, '.github/workflows');
for (const f of existsSync(workflows)
  ? readdirSync(workflows)
      .filter((f) => /\.ya?ml$/.test(f))
      .sort()
  : []) {
  const text = readFileSync(join(workflows, f), 'utf8');
  const [head, jobs = ''] = text.split(/^jobs:\s*$/m);
  if (!/\bpull_request\b/.test(head)) continue;
  for (const [, job, body] of jobs.matchAll(/^ {2}([\w-]+):\s*\n((?:(?: {4,}.*)?\n)*)/gm))
    checks.push(body.match(/^ {4}name:\s*['"]?(.+?)['"]?\s*$/m)?.[1] ?? job);
}

const pkgPath = join(target, 'package.json');
const pkg = existsSync(pkgPath) ? JSON.parse(readFileSync(pkgPath, 'utf8')) : {};
const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });

const entry = {
  id,
  repository: slug,
  path: `../${basename(target)}`,
  ref: branch,
  backlog: 'docs/BACKLOG.md',
  archives: [],
  emoji: '<one emoji, the owner picks>',
  label: name,
};
const lines = [
  `## Join the ecosystem: ${slug}`,
  '',
  'apply-harness wrote nothing outside this repository. Each item below is done by its owner, by hand:',
  '',
  `- [ ] 🚦 Coordinator (agent, in a Coordinator worktree): add this entry to \`.solution.json\` \`repositories\`, then its place in the order and areas:`,
  '',
  '```json',
  JSON.stringify(entry, null, 2),
  '```',
  '',
];
if (!deps.includes('@voidbrain/bricks'))
  lines.push(
    '- [ ] 🚦 Coordinator: this repository does not use 🧱 Bricks: a `sharedAssets` skip with its reason, or add Bricks before its first UI work.',
  );
lines.push(
  `- [ ] 𖣂 NERV (owner, on the machine that runs the coding agents): add to \`codingRepos\` in \`~/.nerv/config.json\`:`,
  '',
  '```json',
  JSON.stringify({ id, localPath: target, defaultBranch: branch }),
  '```',
  '',
  `- [ ] Owner (repository settings, ask-first): protect \`${branch}\` on ${slug}: pull requests only, no force-push, required checks: ${
    checks.length ? checks.map((c) => `\`${c}\``).join(', ') : 'none found (no workflow runs on pull requests)'
  }.`,
);
if (existsSync(join(target, 'tools/guard.mjs')))
  lines.push('- [ ] Agent (in this clone): `node tools/guard.mjs install`.');
console.log(lines.join('\n'));
