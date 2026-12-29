// F-173-T26: the findings of check:freshness that somebody must act on now (docs/agents/session-start.md). Copied from
// the project harness `core/tools/`. They fail the check at the start of a session. On GitHub they stay a warning, for a
// pull request did not leave the branch or miss the release; `always` marks what only a change to the files can cause.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** `says`: words of the finding, as check-freshness.mjs writes it. */
export const DUE = [
  { says: 'commit(s) behind' },
  { says: 'The backlog is behind' },
  { says: 'names open step' },
  { says: 'is named by no step or record' },
  { says: 'failed CI: read it' },
  { says: 'commit(s) with no PR found' },
  { says: 'Merged branches are still on the remote' },
  { says: 'Worktrees of merged or deleted branches' },
  { says: 'README.md names version' },
  { says: 'README.md names project-harness' },
  { says: 'README.md links to files that' },
  { says: 'README.md is unchanged for' },
  { says: 'No open record or step names' },
  { says: 'has come (notBefore' },
  { says: 'names a run interval but', always: true },
  { says: 'The verification planner is', always: true },
];
/** Which of these findings fail here. */
export const due = (notes, env = process.env) =>
  notes.filter((n) => DUE.some(({ says, always }) => n.includes(says) && (always || !env.GITHUB_ACTIONS)));

/** The pending cases of an evaluation that no open record or step names. */
export function unnamed(root, cases) {
  const files = ['records', 'tasks', 'notes'].flatMap((kind) => {
    const dir = join(root, 'docs/work', kind);
    return existsSync(dir)
      ? readdirSync(dir, { recursive: true })
          .filter((f) => /\.(?:md|json)$/.test(f))
          .map((f) => readFileSync(join(dir, f), 'utf8'))
          .filter((text) => !/"status": *"(?:closed|verified)"/i.test(text))
      : [];
  });
  const said = new Set(files.flatMap((text) => text.split(/[^\w./:@#-]+/)).map((w) => w.replace(/[.:]+$/, '')));
  return cases.filter((c) => !said.has(c) && (!/\s/.test(c) || !files.some((text) => text.includes(c))));
}
