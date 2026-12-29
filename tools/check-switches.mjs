#!/usr/bin/env node
// F-173-T13, F-166-T01: rules that rest on a switch outside the repository, and whether each switch is on.
// `node tools/check-switches.mjs`
// - in CI (GITHUB_REPOSITORY with GH_TOKEN): the default branch takes nothing without its required check, by branch
//   protection or a ruleset; with "protectedTags": "v*" in .harness.json, published versions cannot be moved or deleted.
// - in a Claude Code session on a person's computer: its settings run the guard before a command, an edit and an agent,
//   and stop what the session left running when it ends. Settings that cannot be read here are said, not failed.
// The switches are the owner's: this tool turns none on. docs/apply/upgrades/17.md has the settings to paste.
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Whether a branch needs a check to pass: GitHub's branch answer and its active ruleset rules. */
export const branchProtected = (branch, rules) =>
  Boolean(branch.protection?.required_status_checks?.contexts?.length) ||
  rules.some((r) => r.type === 'required_status_checks' && r.parameters?.required_status_checks?.length);

/** Whether tags of this pattern can be neither moved nor deleted, from the repository's rulesets in full. */
export const tagsProtected = (rulesets, pattern) =>
  rulesets.some(
    (s) =>
      s.target === 'tag' &&
      s.enforcement === 'active' &&
      (s.conditions?.ref_name?.include ?? []).some((x) => x === '~ALL' || x === `refs/tags/${pattern}`) &&
      ['deletion', 'update'].every((type) => s.rules?.some((r) => r.type === type)),
  );

/** What the settings files of a Claude Code session do not switch on. */
export function hooksOff(files) {
  const on = files.some((f) => f.disableAllHooks) ? [] : files.map((f) => f.hooks ?? {});
  const has = (event, command, tool) =>
    on.some((h) =>
      (h[event] ?? []).some(
        (e) =>
          (!tool || !e.matcher || e.matcher === '*' || e.matcher.split('|').includes(tool)) &&
          (e.hooks ?? []).some((x) => command.test(x.command ?? '')),
      ),
    );
  const off = [];
  const missing = ['Bash', 'Edit', 'Write', 'Agent'].filter(
    (t) => !has('PreToolUse', /guard\.mjs|\bguard\b.*claude/, t),
  );
  if (missing.length)
    off.push(`the guard does not run before: ${missing.join(', ')} (PreToolUse, tools/guard.mjs claude)`);
  if (!has('SessionEnd', /left-processes\.mjs.*--session-end/))
    off.push('nothing stops what a session left running (SessionEnd, tools/left-processes.mjs --session-end)');
  return off;
}

async function github(path) {
  let last = '';
  for (let i = 0; i < 4; i++) {
    if (i) await new Promise((done) => setTimeout(done, 2000 * i));
    try {
      const r = await fetch(
        `${process.env.GITHUB_API_URL ?? 'https://api.github.com'}/repos/${process.env.GITHUB_REPOSITORY}/${path}`,
        {
          headers: { authorization: `Bearer ${process.env.GH_TOKEN}`, accept: 'application/vnd.github+json' },
          signal: AbortSignal.timeout(15_000),
        },
      );
      if (r.ok) return await r.json();
      last = `HTTP ${r.status}`;
    } catch (e) {
      last = e.message;
    }
  }
  throw Error(`GitHub did not answer ${path}: ${last}`);
}

async function main(root) {
  const stamp = JSON.parse(readFileSync(join(root, '.harness.json'), 'utf8'));
  const problems = [],
    seen = [];
  if (process.env.GITHUB_ACTIONS) {
    if (!process.env.GH_TOKEN) return { problems: ['CI must give this step GH_TOKEN: ${{ github.token }}'], seen };
    const name = encodeURIComponent(stamp.defaultBranch ?? 'main');
    const [branch, rules] = await Promise.all([github(`branches/${name}`), github(`rules/branches/${name}`)]);
    if (branchProtected(branch, rules)) seen.push(`${stamp.defaultBranch ?? 'main'} needs its checks`);
    else problems.push(`${stamp.defaultBranch ?? 'main'} takes a push or a merge without a passing check: protect it`);
    if (stamp.protectedTags) {
      const list = await github('rulesets?per_page=100');
      const full = await Promise.all(list.filter((s) => s.target === 'tag').map((s) => github(`rulesets/${s.id}`)));
      if (tagsProtected(full, stamp.protectedTags)) seen.push(`tags ${stamp.protectedTags} are fixed`);
      else problems.push(`tags ${stamp.protectedTags} can be moved or deleted: protect them`);
    }
  } else if (process.env.CLAUDECODE && process.env.CLAUDE_CODE_REMOTE !== 'true') {
    const home = process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), '.claude');
    const files = [];
    try {
      for (const f of [
        join(home, 'settings.json'),
        join(root, '.claude/settings.json'),
        join(root, '.claude/settings.local.json'),
      ])
        if (existsSync(f)) files.push(JSON.parse(readFileSync(f, 'utf8')));
      problems.push(...hooksOff(files).map((x) => `Claude Code: ${x}`));
      if (!problems.length) seen.push('Claude Code runs the guard');
    } catch (e) {
      seen.push(`Claude Code's settings cannot be read here (${e.code ?? e.message})`);
    }
  } else seen.push('nothing to ask here: CI asks GitHub, a Claude Code session its settings');
  return { problems, seen };
}

const direct = (() => {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
})();
if (direct)
  try {
    const { problems, seen } = await main(resolve(fileURLToPath(new URL('..', import.meta.url))));
    for (const p of problems) console.error(process.env.GITHUB_ACTIONS ? `::error title=Switches::${p}` : `- ${p}`);
    if (problems.length) console.error("These switches are the owner's: ask, never switch them yourself.");
    else console.log(`Switches: ${seen.join('; ')}.`);
    process.exitCode = problems.length ? 1 : 0;
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
