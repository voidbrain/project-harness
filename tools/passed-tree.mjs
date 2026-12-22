#!/usr/bin/env node
// F-165-T01: may this push to main skip the heavy CI steps, because its exact tree already passed them? Writes
// `tree_passed` (true or false) to GITHUB_OUTPUT and the reason to the run's summary. Only a push to main whose merge is
// the tree its pull request or train run passed in full gives true; an error, a missing answer or any doubt gives false,
// and everything runs. The rule is bricks:B-084-T07's (voidbrain/bricks#608).
// The heavy steps are those whose `if` reads tree_passed in the workflow file. A skipped step leaves its job green, so
// the run's own steps are read, never only its result.
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The names of the steps whose `if` reads tree_passed. Throws on a use it cannot tie to a named step. */
export function heavySteps(workflow) {
  const lines = workflow.split('\n').filter((line) => !/^\s*#/.test(line));
  const uses = lines.filter((line) => /tree_passed/.test(line) && !/^\s+tree_passed: /.test(line)).length;
  const names = [];
  let step = null;
  for (const line of lines) {
    const start = line.match(/^(\s*)- /);
    if (start) step = { indent: `${start[1]}  `, name: null, heavy: false };
    if (!step) continue;
    const text = start ? `${start[1]}  ${line.slice(start[0].length)}` : line;
    const [, indent, key, value] = text.match(/^(\s*)([\w-]+):\s*(.*)$/) ?? [];
    if (indent !== step.indent) continue;
    if (key === 'name') step.name = value.replace(/\s+#.*$/, '').replace(/^(['"])(.*)\1$/, '$2');
    if (key === 'if' && /tree_passed/.test(value)) names.push(step);
  }
  if (names.length !== uses || names.some(({ name }) => !name || name.includes('${{')))
    throw Error('tree_passed is read only in the one-line `if` of a step with a plain name');
  return names.map(({ name }) => name);
}

/** The merged head when the checked-out merge has exactly its tree and landed on a main it already held, else null.
 * Without the second, the run may have tested the head with a change main has taken back since. */
export function testedHead(cwd = process.cwd()) {
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  const [, main, head, ...more] = git('rev-list', '--parents', '-1', 'HEAD').split(' ');
  if (!head || more.length) return null;
  if (git('rev-parse', 'HEAD^{tree}') !== git('rev-parse', `${head}^{tree}`)) return null;
  return git('merge-base', main, head) === main ? head : null;
}

/** Whether this pull request run passed on `head` with every job and every heavy step run, none skipped. */
export function passedInFull(run, { total_count: total, jobs }, { head, repo, path, heavy }) {
  const steps = jobs.flatMap((job) => job.steps ?? []);
  return (
    run.event === 'pull_request' &&
    run.status === 'completed' &&
    run.conclusion === 'success' &&
    run.head_sha === head &&
    run.path === path &&
    run.head_repository?.full_name === repo &&
    jobs.length > 0 &&
    jobs.length === total &&
    jobs.every((job) => job.conclusion === 'success') &&
    heavy.length > 0 &&
    heavy.every((name) => {
      const found = steps.filter((step) => step.name === name);
      return (
        found.length >= heavy.filter((other) => other === name).length &&
        found.every((step) => step.conclusion === 'success')
      );
    })
  );
}

/** The full run that passed this push's tree, or the reason there is none. */
export function passedRun(env = process.env, cwd = process.cwd()) {
  if (env.GITHUB_EVENT_NAME !== 'push' || env.GITHUB_REF !== 'refs/heads/main') return { reason: 'not a push to main' };
  const repo = env.GITHUB_REPOSITORY;
  const path = env.GITHUB_WORKFLOW_REF?.match(/\/(\.github\/workflows\/[\w.-]+)@/)?.[1];
  if (!repo || !path) return { reason: 'the repository or the workflow is not known' };
  const heavy = heavySteps(readFileSync(join(cwd, path), 'utf8'));
  const head = testedHead(cwd);
  if (!head) return { reason: 'the tree is not the one a pull request tested' };
  const api = (query) =>
    JSON.parse(
      execFileSync('gh', ['api', `repos/${repo}/actions/${query}`], {
        cwd,
        env,
        encoding: 'utf8',
        timeout: 30_000,
        maxBuffer: 64 * 1024 * 1024,
      }),
    );
  const file = path.split('/').at(-1);
  const { workflow_runs: runs } = api(`workflows/${file}/runs?event=pull_request&status=success&head_sha=${head}`);
  const run = runs.find((r) => passedInFull(r, api(`runs/${r.id}/jobs?per_page=100`), { head, repo, path, heavy }));
  return run ? { run: run.id } : { reason: `no run passed ${head.slice(0, 8)} in full` };
}

const isMain = () => {
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1] ?? '');
  } catch {
    return false;
  }
};
if (isMain()) {
  let result;
  try {
    result = passedRun();
  } catch (error) {
    result = { reason: `the check failed: ${String(error.stderr || error.message).trim()}` };
  }
  const line = result.run
    ? `This tree already passed: the heavy steps are skipped. Run ${result.run} passed every one of them on it.`
    : `Tree not known to have passed: ${result.reason}.`;
  console.log(line);
  const { GITHUB_OUTPUT: output, GITHUB_STEP_SUMMARY: page } = process.env;
  if (output) appendFileSync(output, `tree_passed=${Boolean(result.run)}\n`);
  if (page && process.env.GITHUB_EVENT_NAME === 'push') appendFileSync(page, `\n${line}\n`);
}
