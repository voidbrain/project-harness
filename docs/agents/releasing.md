# Releasing

Read before you tag or publish a release of this repository. Moved word for word from AGENTS.md, "Releasing", in 10.27.1 (F-115, coordinator:F-020 C10); the steps stay binding for every release.

1. **Online first**: `git pull --ff-only --tags` in the primary checkout on `main`, clean tree, then `git worktree add ../project-harness-<task> -b <branch> main` and work there.
2. Change, then `npm run new -- release …` (VERSION, `.harness.json` `version`, package files and the dated CHANGELOG entry), copy `core/tools/` to `tools/`, record the change in the backlog. `npm run skills:affected` lists skills to re-read and published skills to upload again: name both in the entry.
3. `npm run check:template`, `npm run test:tools` and `npm run check:backlog`; PR; CI green.
4. After merge, as its own step, never chained onto the merge command: confirm `gh pr view <N> --json state` reads `MERGED` and `main`'s CI is green on that merge commit; then, in the primary checkout (still on `main`): `git pull --ff-only`, `git tag -a vX.Y.Z -m "…"`, `git push origin vX.Y.Z`, then publish its Release (F-079): `awk '/^## X\.Y\.Z,/{f=1;next} /^## /{f=0} f' CHANGELOG.md | gh release create vX.Y.Z --verify-tag -t "X.Y.Z — <first bold headline>" -F -`. A release exists only once its tag is on GitHub, and its backlog record closes then. Projects pick it up at their next session start and record their reconcile in their own backlogs ([BACKLOG-RULES](../BACKLOG-RULES.md), "One repository, one backlog").
