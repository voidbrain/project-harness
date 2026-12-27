## Project conventions (Project harness)

This repository is the **project harness**: a versioned template of agent instructions, backlog procedure, style guide and checks that other projects apply and then follow. The repository is `voidbrain/project-harness`; its releases are tags `vX.Y.Z` with the same number in `VERSION` and an entry in [CHANGELOG.md](CHANGELOG.md). It follows its own harness: everything it prescribes to a project applies here too.

### Architecture

- **Template files** (`core/`, `angular/`, `solution/`) versus this repository's own harness, the copied tools and versioning: [area notes](docs/agents/areas.md).

### Style guide

- Read [docs/STYLE-GUIDE.md](docs/STYLE-GUIDE.md) before writing template text or docs.

### Adding things

A rule for every project, a check, a stack add-on and a change asked from a project each touch several files in order: [adding things](docs/agents/adding-things.md).

### Checks before you finish

Before you open, update or merge a PR, read [pull requests](docs/agents/pull-requests.md).

<!-- safety:start -->
**What the agent does on its own, and what it asks first.** These rules load with this file in every session; the procedures below are read when they apply, never in place of these rules.
- This block is `core/AGENTS.md`'s, word for word, plus the lines marked as this repository's; `check:template` fails when they differ. <!-- project -->
- On its own: branch from `main` in a separate `git worktree` (every task, single or parallel: the primary checkout stays on `main` with no edits of its own, because a running service, another session or the owner may rely on it; put worktrees in a sibling directory or under `.claude/worktrees/`; a project names what relies on its primary checkout with a project line), commit, push its branches, open PRs against `main` (then name the PR by its number in the records it touches, and push that before the checks finish), resolve conflicts on its own PRs, land its own PR through the landing queue once every check on it has passed and GitHub can merge it: one lander lands ready PRs in merge trains, one CI run per train ([parallel work](docs/agents/parallel-work.md), "Landing queue"; `node tools/merge-when-green.mjs <PR>…` waits while their checks run, lands the ready ones as trains and names any PR that failed or conflicts, which goes back to its owner; `--one` lands them one at a time, for exceptions), delete merged branches and their worktrees, reconcile and close backlog records.
- On its own, in this repository: tag and publish the release on `main` after its PR merges, as [releasing](docs/agents/releasing.md) says. <!-- project -->
- Asks first: material changes to an adopted upfront feature plan (BACKLOG-RULES, "Optional upfront feature plans"); a decision or check a record marks 🧑; repository settings (branch protection, required checks, secrets) and dismissing a code-scanning alert; rewriting published history or force-pushing; deleting what it did not create (except a clean, pushed, idle, unused, merged worktree the sweep removes, never the primary or a detached one other than a finished coding job's: [parallel work](docs/agents/parallel-work.md), "Free the lane's disk"; and a leftover on the sweep's fixed list, only by the sweep, old, unused and holding only what its entry allows: the same section); a harness change it cannot place as project or template ("Changing a harness file").
- Asks first, in this repository: moving a published tag. <!-- project -->
- Before it ends a session or removes a worktree, it stops every process it started there (tests, watchers, servers, landers such as `merge-when-green`): a process left running holds the folder, the ports and the machine for the next session.
- Never: merge with a failing or pending check, or bypass the branch protection. A project narrows this list with a project line.
- Optional push guard: `node tools/guard.mjs install` makes git refuse a push to `main`, a force-push and an archive rewrite, citing these rules (APPLY.md, "Push guard"; a Claude Code adapter does so before a command runs and also refuses an agent briefed without `npm run new -- brief`, a PR updated from `main`, a merge outside the lander and a primary-checkout install). A refused operation the owner approves runs once with `HARNESS_GUARD_ALLOW=<rule>`; never set it without that approval.
- Never remove a safeguard (an ownership, evidence, privacy or safety rule) because it is old or rarely triggered, and never rewrite governing rules unattended: consolidating rules keeps every requirement ([rule review](docs/agents/rule-review.md), "Periodic rule consolidation").
<!-- safety:end -->

```bash
npm run check:freshness   # first, at session start: online latest, backlog behind main, merged branches, audit age
npm run check:template    # VERSION, CHANGELOG, stamps, copied tools, syntax, links
npm run test:tools        # the copied tools against throwaway git repositories (fixtures)
npm run check:backlog     # active record layout and lifecycle cues
npm run format:check      # Prettier; `npm run format` fixes it
npm run lint              # ESLint with the config projects receive (core/eslint.config.mjs)
npm run check:tooling     # both of the above exist and run in CI
```

- Scoped verification, when enabled: [verification selection](docs/agents/verification.md); otherwise the checks above are required.
- A copied tool is verified with this repository's own fixtures and contract checks; a release never waits for a consumer.
- A removed rule goes from every file that mentions it: no dead template text.
- A failing test is evidence until shown otherwise: change its expectation only when the requirement deliberately changed, and say which; otherwise fix the code.
- A bug fix starts with a committed test that fails without the fix; the fix never edits that test to pass (BACKLOG-RULES, "A bug fix starts with a failing test").
- Replacing a feature removes its state, helpers and tests too: no dead code.
- Change what the task needs: no reformatting, refactoring or "improvements" of code the task does not touch; record an unrelated problem instead of fixing it.
- Write the least code the agreed outcome needs: no unrequested features, options or configuration, no abstraction with one use, no handling for cases that cannot occur.
- A refactor keeps behaviour: the same tests, unchanged, pass before and after. New input validation comes with tests for the invalid input.

### Changing a harness file

Before editing a file listed in `.harness.json` (`copied`, `forked`, `adapted`, or `.harness.json` itself), decide: this project only, or every project. The edit is the trigger, whatever the request's words: an "allow X" that changes how work is done is a rule.
- **This project only**: content or a setting stays here; a project line in a template section ends with `<!-- project -->`; a changed harness rule is an override (APPLY.md, "Project overrides").
- **Every project**: the template first, then reconcile the harness here (APPLY.md, "Changing the harness from a project").
- **Unsure**: ask the user before editing. Never decide silently. (`check:freshness` lists the harness files a branch changes.)
- In this repository, "every project" means `core/`, `angular/` and `solution/` (a release); a root file that `.harness.json` maps to a template source (this file, `CLAUDE.md`, the copied tools) changes in the template first, and the root files it does not list are this repository only. <!-- project -->

### Procedures: read before the task

Each procedure is binding when its trigger applies: read it before the task; a short index never defers a requirement. A compacted or summarised context keeps this file but not the procedures: re-read a procedure before the next action it triggers. All of them: [procedure index](docs/agents/procedures.md). `npm run check:rules` fails when a never or ask-first rule lives only in a procedure.

| Before you | Read |
|---|---|
| start a session | [session start](docs/agents/session-start.md) |
| open, update or merge a PR | [pull requests](docs/agents/pull-requests.md) |
| update or close a backlog record | [backlog rules](docs/BACKLOG-RULES.md) (it names the one file a change needs) |
| write or change documentation | [documentation](docs/backlog/documentation.md) |
| change something an output is derived from (generated pages and data, recordings, translations, guides, a value used in two places) | [change impact](docs/agents/change-impact.md); do each row `check:freshness` lists, or record why not |
| change tests or coverage | [coverage guide](docs/agents/coverage-guide.md) |
| switch tasks or hand off context | [task context](docs/agents/task-context.md) |
| work in parallel: claimed tasks, branches, model assignments | [parallel work](docs/agents/parallel-work.md) (claims inside) |
| start, change the phase of or finish a job, when `workUsage.enabled` | [job usage](docs/agents/work-usage.md) (sources, launch, effectiveness inside) |
| reassess architecture or decisions | [architecture review](docs/agents/architecture-review.md) |
| set up the project or change its stack or workflow (capability assessment) | [MCP guidance](docs/agents/mcp.md), "In short" |
| add, configure or rely on an MCP connection, or edit MCP selections | [MCP guidance](docs/agents/mcp.md) (commands inside) |
| work across repositories of a solution | [solution profile](docs/agents/solution-profile.md) (the refresh is the coordinator's: its `docs/SOLUTION.md`) |
| add or use a shared skill | [skills](docs/agents/skills.md) |
| adopt or reconcile the harness, or review maintenance evidence | [maintenance](docs/agents/maintenance.md) |
| change AGENTS.md, CLAUDE.md, BACKLOG-RULES or `docs/backlog/`; measure friction; consolidate rules | [rule review](docs/agents/rule-review.md) |
| run the agent-behaviour checks or measure a rule change, when a runner is set | [behaviour checks](docs/agents/behaviour-checks.md) |
| run an audit, or record its findings or an improvement proposal | [audit](docs/agents/audit.md) ([findings](docs/agents/audit-findings.md)) |
| apply, reconcile or release the harness, or take a change asked from a project | [APPLY.md](APPLY.md) | <!-- project -->
| tag or publish a release of this repository | [releasing](docs/agents/releasing.md) | <!-- project -->

### Testing the joins

- A change that touches how two parts meet gets a test across both, not one per side. Unit tests on each part did not catch the bugs that reached users.

## Area notes

Before changing an area, read its section in [docs/agents/areas.md](docs/agents/areas.md).

| Area | Covers |
|---|---|
| Template content | `core/`, `angular/`, `solution/`: for projects |
| Tools | the copied checks and their settings in `.harness.json` |
| Procedure | `APPLY.md`, the skill, versioning and reconciling |

## Privacy

- Never commit secrets, tokens or personal data. Test data is neutral and invented.

## Work tracking

**At the start of every session, before other work, run `npm run check:freshness`** and do what it lists, as [session start](docs/agents/session-start.md) says, with two additions here:
- the template clone is behind, ahead of or unreachable from GitHub: pull or push first; never change a stale clone;
- an audit covers template text, tools, procedure, the projects that apply it, and what the outputs rely on outside the repository.

- This backlog owns only this repository's work: reject foreign next actions and closure conditions; a master never waits on what derives from it (BACKLOG-RULES, "One repository, one backlog").
- Update affected records in the same PR and run `npm run check:backlog`. <!-- project -->
- Keep a confirmed bug, a candidate fix, an unimplemented feature and a completed check distinct: a merge is not verification, a unit test is not a visual, pointer or device check, a green CI run proves only the checks it ran. Archives and audits are dated evidence, not current status.
- A merge is not a release: the tag is. <!-- project -->
- Before proposing a new record or step, search the backlogs of the repositories concerned (record and task sources, or the coordinator's live index) and cite the existing ID instead of opening a duplicate; updating a named record needs no search.
- A plan or promise given to the user (steps, a table to build, a later fix) becomes backlog records in the same change, and the reply names them. Nothing promised lives only in the conversation.
- When a request reads two ways that change the result, name both and ask before working; when the choice is cheap to undo, state the assumption in the record and the PR and go on. Never pick silently.
