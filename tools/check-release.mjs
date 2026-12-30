#!/usr/bin/env node
// F-173-T17, this repository only: a version on main without its tag fails after a day, and a branch from a stale clone
// is refused. The first: projects read releases by tag, so an untagged one reaches nobody. The second: a branch that
// lacks the newest release rewrites files that release changed; merge origin/main first. Without a connection it says
// so and passes; CI has one. The daily maintenance workflow runs it too, for the day after.
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DAY = 24 * 60 * 60;
const newer = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  const at = x.findIndex((n, i) => n !== y[i]);
  return at >= 0 && x[at] > y[at];
};

/** main: [{ version, since (seconds) }], each version the default branch had; tags: { version: commit }; holds: whether HEAD has a commit. */
export function releaseProblems({ main, tags, now, holds }) {
  const problems = [];
  for (const { version, since } of main)
    if (!(version in tags) && now - since > DAY)
      problems.push(
        `main has had version ${version} for ${Math.floor((now - since) / DAY)} day(s) without its tag v${version}: tag and publish it.`,
      );
  const latest = Object.keys(tags).reduce((a, b) => (a && newer(a, b) ? a : b), null);
  if (latest && !holds(tags[latest]))
    problems.push(
      `This branch lacks the release v${latest}, so its clone was stale: git fetch, then merge origin/main.`,
    );
  return problems;
}

/** Whether these problems fail here: a late tag turns no pull request and no push of somebody else red. */
export const fails = (problems, env = process.env) =>
  problems.some(
    (p) => !/without its tag/.test(p) || !/^(?:pull_request|push|merge_group)/.test(env.GITHUB_EVENT_NAME ?? ''),
  );

/** `git ls-remote --tags` output as { version: commit }; an annotated tag's commit is on its ^{} line. */
export function readTags(text) {
  const tags = {};
  for (const m of text.matchAll(/^([0-9a-f]{40})\trefs\/tags\/v(\d+\.\d+\.\d+)(\^\{\})?$/gm))
    if (m[3] || !(m[2] in tags)) tags[m[2]] = m[1];
  return tags;
}

function run(root) {
  const git = (...args) => {
    try {
      return execFileSync('git', args, {
        cwd: root,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'ignore'],
        timeout: 30_000,
      });
    } catch {
      return null;
    }
  };
  const remote = git('ls-remote', '--tags', 'origin');
  if (remote === null) return { note: 'origin cannot be read: releases not checked' };
  // the releases from here on; older history has versions that were never published
  const log = git(
    'log',
    '--first-parent',
    '--format=%H %ct',
    '--since=2026-12-29T00:00:00Z',
    'origin/main',
    '--',
    'VERSION',
  );
  const main = (log ?? '')
    .split('\n')
    .filter(Boolean)
    .map((l) => l.split(' '))
    .map(([commit, at]) => ({ version: git('show', `${commit}:VERSION`)?.trim(), since: Number(at) }))
    .filter((v) => v.version && v.since);
  const shallow = git('rev-parse', '--is-shallow-repository')?.trim() !== 'false';
  return {
    problems: releaseProblems({
      main,
      tags: readTags(remote),
      now: Date.now() / 1000,
      // a shallow checkout (CI) lacks history, not releases
      holds: (commit) => shallow || git('merge-base', '--is-ancestor', commit, 'HEAD') !== null,
    }),
  };
}

const isMain = () => {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};
if (isMain()) {
  const { problems = [], note } = run(dirname(dirname(fileURLToPath(import.meta.url))));
  if (note) console.log(note);
  for (const p of problems) console.error(p);
  if (fails(problems)) process.exitCode = 1;
  else if (!note && !problems.length)
    console.log('The version on main is tagged or new today, and this branch holds the newest release.');
}
