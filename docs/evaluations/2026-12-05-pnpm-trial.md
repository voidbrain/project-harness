# pnpm trial (F-118-T01), 2026-12-05

**Question.** Agents print "No node_modules in the fresh worktree — installing" on every new worktree. Would pnpm make that cheaper enough to adopt?

**How.** Throwaway detached worktrees of 🚦 Coordinator and 𖣂 NERV at `origin/main` on the owner's Mac: three installs with `npm ci --prefer-offline`, then the lockfile converted with `pnpm import` and three installs with `pnpm install --frozen-lockfile --prefer-offline` (pnpm 10.6.2, npm 11.20.0, Node 26.13.1). NERV's `check:fast`, `build` and `npm test` were run under pnpm. Real disk use is the free-space change on the volume for one more worktree, because `du` counts APFS clones and hard links once per worktree. Nothing was pushed; every worktree was removed.

## Numbers

| | 🚦 Coordinator (65 packages) | 𖣂 NERV |
|---|---|---|
| npm, per worktree | 0.5 s, 26 MB | 3.6–4.1 s; 138 MB of real disk (334 MB by `du`) |
| pnpm, first install (store filled) | not measured: too small to matter | 7.8 s; the shared store grew 301 MB |
| pnpm, each further worktree | | 1.8–2.2 s; 1 MB of real disk |
| APFS clone of another worktree's `node_modules` (`cp -c -R`), npm kept | | 4.1 s; 9 MB of real disk |

## What breaks under pnpm (𖣂 NERV)

- `check:fast` and `build` pass.
- `npm test`: 2011 of 2014 pass. One fails: B-090, "a candidate whose lockfile differs is rehearsed with its own dependencies" (`test/upgrade-lifecycle.test.ts`). NERV's update lifecycle reads `package-lock.json` to decide whether a candidate needs its own install, so the switch needs a lifecycle change, not only a new lockfile.
- Not tried, but they name npm or `package-lock.json` and would change with it: every repository's CI workflow (`npm ci`), Dependabot settings, the template's worktree and install procedures and tools (this repository), and NERV's install folder.

## Recommendation

**Keep npm.** With the npm cache, a new 𖣂 NERV worktree takes about 4 s and 138 MB. pnpm saves about 2 s and 137 MB per worktree. That saving would mean changing every repository's CI, lockfile, Dependabot settings and template procedures, plus NERV's update lifecycle. The cost is too high for the gain. The "installing" message is the visible part; the install itself is short.

**If disk space matters later:** cloning `node_modules` from an existing worktree with the same lockfile (`cp -c -R`) uses 9 MB instead of 138 MB, with no change of package manager. It would be a small, template-level change to the worktree procedure.

The decision is the owner's: F-118-T02.
