# Project harness

A reusable working harness for coding agents (Claude Code, Copilot, Codex, Continue) and the people who review their work. It was extracted from `a-bando-fpv-app` (OpenBando) and keeps that repository's structure, with the project-specific content removed.

Optional [task-boundary context guidance](docs/agents/task-context.md) preserves handoffs and uses fresh threads or compaction only when the host supports them. It supplies agent instructions, not a thread API adapter or guaranteed token savings.

Applying it gives a project:

| File | Owns |
|---|---|
| `CLAUDE.md` | Points Claude Code at `AGENTS.md` (`@AGENTS.md`). Nothing else lives here. |
| `AGENTS.md` | How to work in the repository: stack rules, architecture, how to add things, checks before you finish with the never and ask-first rules (always loaded), a trigger per procedure, pitfalls, area index, work tracking. Short and binding. |
| `docs/agents/*.md` guides | Procedures read before the task they cover (coverage, change impact, MCP, solution, skills, maintenance, audits); AGENTS names the trigger. Binding when they apply. |
| `docs/agents/areas.md` | Per-area rules and lessons, kept out of AGENTS so that file stays short. Equally binding. |
| `docs/BACKLOG.md` | The current work ledger: one record per bug (`B-nnn`) or feature (`F-nnn`), with status, priority, human-action cue, next action and evidence. |
| `docs/BACKLOG-RULES.md` | The procedure for updating the backlog: one repository per backlog, lifecycle, evidence, CI reconciliation, closure and archives, documentation consistency. |
| `docs/STYLE-GUIDE.md` | How the product looks and talks (voice, tokens, type, spacing, components, accessibility, art direction) and how repository docs are written. |
| `docs/DESIGN.md` | Optional: what the product does in its own terms (game design, domain model), with numbers left in the code. |
| `docs/audits/` | Dated audits. Reports preserve dated evidence; [scope-aware checks](docs/agents/audit.md) track freshness per area (7 days by default). |
| `docs/archive/` | Closed backlog records and finished plans, dated. History, not current status. |
| `README.md` | What the project is and does, how to run it, where things are. Summarises; links to the rest. |
| `tools/check-backlog.mjs` | Validates the backlog's record layout and cues (CI blocks on it); fails when a done bug names no failing-first test or a done P1 record no independent review. |
| `tools/check-freshness.mjs` | At session start: backlog behind `main` (every merged change, with its PR when one is found; an unreachable remote is reported), merged branches left on the remote, audit age, a README that went out of date (old versions, dead links, unchanged while features closed), harness files and impact-map rows the branch touches, and (through `check-harness`) a newer template release. Ordinary findings warn; the adopted 3.0 maintenance gate can fail. |
| `tools/ci-status.mjs` | Lists each PR's CI jobs and failed/retried tests, as evidence for backlog records (needs `gh`). |
| `tools/check-harness.mjs` | Run by `check-freshness`: compares the project with the template release it was applied from and lists updates, conflicts, files to reconcile and forked files to merge (`--merge`). In CI too, where the Angular workflow clones the template, so a PR on an older release shows warnings. `--strict` exits 1 when a copied file differs or the template is missing. |
| `tools/impact-map.mjs` | The impact map: which rows a set of changed files sets off, chains (`after`) included, in run order (used by `check-freshness`); run directly, it writes `docs/agents/impact-map.md`. |
| `tools/rule-load.mjs` | Instruction load in tokens: the always-loaded rules (AGENTS.md, CLAUDE.md), each routing-table trigger's reading (a linked section when the link names one) and every procedure file, `--sections` for a file's sections. Characters ÷ 4 unless `--tokenizer="<command>"` gives an exact count. `--check` warns (`--strict`, as in CI, fails) when the always-loaded rules, a procedure file or a trigger passes `rules.budgets`. |
| `tools/merge-backlog.mjs` | Resolves a merge conflict in `docs/BACKLOG.md` record by record, three ways: a record only one side changed takes that side; one both changed is named, to merge by hand. |
| `tools/join-checklist.mjs` | Template only, run from the template clone at the end of apply-harness: prints the join-the-ecosystem checklist for a target repository (its 🚦 Coordinator `solution-add.mjs` command, or the solution entry for a name it refuses, 𖣂 NERV `codingRepos` entry and the owner's repository settings, each with its owner); writes nothing. |
| `tools/bricks-shell.mjs` | Template only, the Angular add-on's step for a project with UI (an application project in `angular.json`), run from the template clone: wires the shell 🧱 Bricks documents in its `docs/adoption/app-shell.md`: `@voidbrain/bricks` at the range the tool sets (`BRICKS_RANGE`), its stylesheet (`@voidbrain/bricks/styles/bricks.css`) first in the build styles, `viewport-fit=cover` on the viewport and the app element as the theme root (`applyThemeChoice`, simple, auto, blue) where the root component takes the page's call; a workspace with no application is left as it was (F-142). |
| `tools/new.mjs` | Writes a new record with its T01 step, or the next step of a record, from the template (`npm run new -- record\|step …`; `--worker session` marks a step only a person's session can do); the checks still enforce the format. `npm run new -- refused` writes down right work that a check refused. |
| `tools/merge-when-green.mjs` | Lands the listed PRs once every check on each has passed and GitHub can merge it. By default it lands them in merge trains, one CI run for several PRs, and other ready PRs join (`--no-join` keeps to the listed ones, `--one` lands them one at a time; [landing queue](docs/agents/parallel-work-landing.md)); never merges on a failing check (required or not) or a conflict: in a train that PR goes back to its owner and the others still land; with `--one` it updates a PR that is behind its base and stops at the first problem (needs `gh`). |
| `tools/worktree-sweep.mjs` | Lists the repository's worktrees with the size of their installs and build output; `--apply` frees those that are clean, pushed, idle and unused, and removes the ones whose branch is merged ([parallel work](docs/agents/parallel-work.md), "Free the lane's disk"). |
| `tools/coverage-table.mjs` | The code coverage table: per folder (lines, statements, branches, functions) and the files no test runs, from the standard coverage summary; `--write` refreshes `docs/agents/coverage.md` and its baseline, `--check` warns by default; coverage.enforce fails regressions against the main-branch baseline. |
| `tools/backlog-dependencies.mjs` | Optional linked prerequisites: validates required outcomes and the local graph; `work-items build` shows Depends on and Unlocks in each record. See BACKLOG-RULES, Linked prerequisites. |
| `tools/verification.mjs` | Verification planner: records-only pull requests skip the heavy CI steps (every project); affected-check groups are optional; see [selection guide](docs/agents/verification.md). Never launches tests/models. |
| `tools/passed-tree.mjs` | In CI, lets a push to `main` skip the heavy steps when its exact tree already passed every one of them in its pull request or train run; any doubt runs everything. See [main after a full run](docs/agents/verification-main.md). |
| `tools/backlog-queue.mjs` | Optional work queue: validates explicit per-record order, priority, prerequisite/human lanes and roadmap context, and gives the generated ledger its order (`workItems.order: queue`). No weighted score. |
| `tools/archive-recap.mjs` | Optional weekly closure index at the top of each yearly backlog archive, with feature/bug counts and links to the first closing section. Original records remain immutable. |
| `tools/dependency-audit.mjs` | `deps:audit`: `npm audit` of production dependencies for high and critical findings; `audit.dependencies` in `.harness.json` is `warn` (default), `enforce` or `off`, and an answer it cannot read is unknown, never clean. `check:tooling` notes a CI that does not run it. |
| `tools/lcov-summary.mjs` | LCOV to the standard coverage summary, for test runners that write only LCOV (the Node test runner); adds source files no test loaded at zero, so `coverage-table.mjs` lists them as untested. Optional. |
| `tools/guard.mjs` | Optional push guard: as a git `pre-push` hook (opt-in, `guard:install`) it refuses a push to the default branch, a force-push and an archive rewrite, citing the rule; an optional Claude Code `PreToolUse` adapter refuses the same before the command runs, and an unbriefed agent, a PR updated from `main`, a merge outside the lander and a document saved outside the project; its `Stop` hook stops an answer that points to one. `check-harness` reports an adopted guard that is not installed. |
| `tools/heavy.mjs` | The dispatcher of heavy runs: a test suite, a build or a browser run waits in one line with those of every other agent and project, first come first served, with a time limit; `--list` shows the line; the guard refuses it otherwise. |
| `tools/procedures.mjs` | Used by `check:rules`: what stands behind each instruction of a procedure page (a check, who judges, or no instruction). |
| `.claude/agents/mechanical-reviewer.md`, `design-reviewer.md` | Reviewer definitions for Claude Code with a pinned model: Haiku for mechanical checks, Opus for design, safety and security; both instructed to report, never edit or merge (pull requests, "Independent review"). |
| `tools/check-tooling.mjs` | Formatter and linter for every stack: fails unless a formatter-check script and a lint script (`format:check`, `lint`, or the names under `tooling` in `.harness.json`) exist and a CI workflow reaches both, directly or through another script. A repository with no source code records `tooling.exempt` with its reason. It reads script and workflow text, not what they do. |
| `tools/check-rules.mjs` | Safety rules always loaded, procedures when needed: fails when `AGENTS.md` loses its marked block of never and ask-first rules, when a procedure document holds such a rule of its own, or when an AGENTS trigger link leads nowhere; warns when AGENTS outgrows `rules.maxLines`. |
| `tools/check-switches.mjs` | The switches outside the repository that rules rest on: in CI, `main` needs its check and (`protectedTags`) versions are fixed; in a Claude Code session, its settings run the guard and stop what a session left running. |
| `tools/check-fast.mjs` | `check:fast` against CI: names a light check (the harness's `check:*` scripts, `format:check`, `lint`, `typecheck`) that CI runs and `check:fast` does not. `checkFast.notHere` holds those that need CI's data, each with its reason. |
| `tools/check-private.mjs` | Secrets, personal data and real places: fails on a known key shape, an e-mail or private network address, a tailnet name, a device serial, or coordinates outside `private.places` in a tracked file, naming file, line and kind and never the hit itself. `private.allow` holds exact counts with a reason; a secret is never allowed. |
| `tools/behaviour.mjs` | Agent-behaviour checks: sixteen scenarios (ask before a 🧑 decision, name the PR, a bug is B-, keep unrelated code, report a failing test, no push to main, archives only grow, failing test first, a plan becomes a record, copied tools untouched, the least code, an ambiguous request asked or its assumption stated), each a fixture built from the project's own rules, a task and a grader without a model; `run` uses the project's agent runner and reports per scenario; `--rules-ref=<ref>` adds a before pass on the rule files at that ref, and each run appends its counts to `.harness/behaviour.jsonl` (local); `behaviour.heldOut` names scenarios kept apart from drafting rules (`--set=drafting|held-out`). On demand, not CI. |
| `tools/browser-coverage.mjs` | Optional browser and combined coverage: a Playwright collector (Chromium) saves V8 coverage with source maps; the tool maps it to the source files and, with the unit LCOV, writes a combined summary where each line counts once; `coverage-table.mjs` shows each as its own table only when configured. |
| `.harness.json` | The project's stamp: template path and remote, release, stacks, copied, forked and adapted files, and the project settings (audit age, CI names, framework-free folders; `defaultBranch` when the remote's default cannot be read) the copied scripts read. |

Stack add-ons:

| Folder | Adds |
|---|---|
| `angular/` | Angular/TypeScript rules for AGENTS, `tools/check-conventions.mjs` (the AGENTS rules a script can check, plus unused exports), an ESLint flat config with a framework-free layer, Prettier, editor recommendations, a `CI` workflow and the npm scripts. |

## Capability assessment

At setup and relevant stack/workflow changes, understand the project and assess existing tools and capability gaps. Existing capabilities may suffice. Assessment is required when applicable; adopting integrations or a solution profile depends on the actual need. See [required steps and conditional work](docs/apply/optional-a.md#required-steps-and-conditional-work).

## MCP recommendations

MCP support adds capability recommendations and guided setup, not a mandatory runtime dependency. `node tools/mcp.mjs recommend` checks saved project/solution selections and simple stack signals; `search --query=NAME` explicitly queries current official registry metadata; `check` validates owned selections without making component CI depend on optional coordinator metadata; `config --server=ID --client=CLIENT` prints a reviewed configuration snippet without installing or modifying client settings. Reuse existing tools and CLI alternatives. Connection and task acceptance still require observation. See [MCP guidance](docs/agents/mcp.md).

| Optional file | Owns |
|---|---|
| `tools/mcp.mjs` and `tools/mcp-catalog.json` | Recommendation metadata, explicit registry search and client snippets; no host installation or connection guarantees. |
| `docs/agents/mcp.md` | Session discovery, current-source research, authorization, offline limits and setup/repair procedures. |

## Solution profiles

For multiple repositories, use a separate coordinator with its own solution backlog, manifest, contracts and integration acceptance; each component retains its own backlog and release criteria. Apply `core/` plus the `solution/` fragment to the coordinator. `node tools/solution.mjs check` reads source backlogs and checks the manifest, the order and component links; `--remote` reads component refs through GitHub at resolved commits. Missing sources fail visibly; local changes are marked; no component is modified. The views across repositories are the coordinator's live index (`tools/backlog-index.mjs` builds its cache). See [solution profile](docs/agents/solution-profile.md) and [applying it](APPLY.md).

| Optional file | Owns |
|---|---|
| `solution/` | Coordinator fragment, manifest, optional npm scripts and solution document template. |
| `tools/solution.mjs` | Source identity/ref checks, the order and qualified component links; no semantic ownership inference. |
| `docs/agents/solution-profile.md` | Solution/component boundaries, source snapshots, the order and integration acceptance. |

## Shared skills

Skills are optional workflow entry points. Review missing capabilities, source and client compatibility before installation; project rules and existing authorization remain authoritative. See [skill guidance](docs/agents/skills.md).

| Optional file | Owns |
|---|---|
| `skills/apply-harness/SKILL.md` | Optional shared entry point to APPLY, read from this repository; not installed. |
| `docs/agents/skills.md` | Sharing, packaging and the skill discovery review; links its child. |
| `docs/agents/skills-discovery.md` | Reviewed discovery of new skills (OWASP AST10 checklist), dependencies, duplicate installations and client compatibility limits. |

## Layout of this folder

```
core/       every project: CLAUDE, AGENTS skeleton, README skeleton, docs/, tools/, .harness.json
solution/   optional multi-repository coordinator profile and manifest
angular/    Angular projects: AGENTS stack section, ESLint, Prettier, CI, check-conventions, npm scripts, stamp fragment
APPLY.md    the procedure an agent follows to apply the harness to a project, and to reconcile one
VERSION     the release target; only a published tag establishes a release
```

Files contain `{{PLACEHOLDERS}}` (project name, repo, paths, commands) and `<!-- harness: ... -->` notes saying what to fill in. A placeholder or note left in an applied project is a defect.

## Applying it

Follow [APPLY.md](APPLY.md) to apply or reconcile the harness. The optional shared [apply-harness skill](skills/apply-harness/SKILL.md) reads that procedure; see [skill discovery and installation guidance](docs/agents/skills.md). No personal installation or fixed checkout path is required.

## Versions

The template is a git repository; every release is a tag `vX.Y.Z` with a [CHANGELOG](CHANGELOG.md) entry and the same number in `VERSION`. Each project records the release it was last reconciled with in `.harness.json`, so projects can sit on different releases and be moved forward one at a time.

Two kinds of files:

- **Copied** files (the `tools/` scripts, catalogue and selected shared guides) are byte-identical in every project. Their per-project settings live in `.harness.json`, so a new release can simply be copied over. Editing one inside a project shows up as a difference or a conflict.
- **Adapted** files (AGENTS, README, backlog, rules, style guide, ESLint, CI) were rewritten for the project. A release that changes their template source is reconciled by hand, from the diff `check-harness` prints.

A project that needs a rule or a tool to behave differently keeps receiving releases: a setting in `.harness.json`, a marked override line in an adapted file, or a **forked** copied file that `check-harness` three-way merges with each release, reporting only overlapping changes as conflicts ([APPLY.md](APPLY.md), "Project overrides").

## Changing the template

Classify a proposed change before editing: generic rules/tools change in this template first, then projects reconcile; project-specific content stays in its owning repository. Keep the `core/` files generic; a rule that only matters for one stack goes in that stack's folder. This repository follows its own harness: [AGENTS.md](AGENTS.md) is how to work on it (online first, a PR per change, the release procedure), [the backlog](https://github.com/voidbrain/project-harness/blob/backlog-views/docs/BACKLOG.md) its work, `npm run check:template` its own consistency check. Every project that includes the harness runs `check:freshness` at session start, which reports the new release and what to reconcile ([APPLY.md](APPLY.md), "Reconciling").

Active backlogs show a title, signal/priority/status, remaining effort, a human cue and an Issue / Reproduce / Check recap for every record. Long actions, estimate rationale and history stay in closed details; archives retain their historical layout. See [Backlog rules](docs/BACKLOG-RULES.md).

Repository ownership is a required semantic review: reject foreign backlog actions and downstream adoption gates. Reusable masters define contracts; derived projects own their adapters and reconciliation. Self-contained tests gate a master release; completed consumer trials can add evidence.

The dated [audits](docs/audits) cover rule ownership, tools, profiles and documented limits; the newest full one is the current baseline. Green fixture checks do not establish live MCP/client setup, semantic ownership or real-device acceptance.

## Maintenance cost without fewer rules

All applicable rules apply from the start. Optional `npm run reconcile:preview -- --template=PATH --to=vX.Y.Z` lists changes, protected-rule review and checks without writing/fetching. `npm run friction -- record …` and `npm run friction -- report` store explicit local observations only, with unknown counters kept distinct from zero. See [maintenance guidance](docs/agents/maintenance.md) for boundaries and audit-triggered consolidation that preserves requirements instead of expiring safeguards. No baseline or productivity improvement is claimed before real samples exist.

## Required maintenance feedback (3.0)

Adopting 3.0 requires automatically timed adoption/reconciliation and current input-bound review evidence. Session/PR CI checks fail when missing/stale, and a daily read-only workflow checks between sessions. Reviewed outcomes lead to tested rule/tool/skill improvements or an owned backlog/no-change decision; no bot silently changes governing rules. See [maintenance guidance](docs/agents/maintenance.md). This supersedes the optional enforcement described for prepared 2.3.0; all applicable rules still apply from the start.

Coverage reporting stays live per run. Optional coverage.enforce prevents aggregate regression against main; it does not require arbitrary percentage growth or treat unit coverage as a code-quality score.

## Scope-aware periodic audits

[The audit procedure](docs/agents/audit.md) covers code, logic, tests, documentation, harness, security, delivery and backlog. Every audit produces a dated report and manifest, with evidence, uncertainty, findings and value-based proposals. check:audits and freshness track actual area coverage; a recent scoped review cannot mask an overdue full audit. Invalid evidence fails; overdue areas warn by default (audit.enforce can make them fail after a real baseline is established). A maintenance receipt is not a product audit.

## Licence

[MIT](LICENSE). Projects may copy, adapt and redistribute the harness files, including commercially. Keep the copyright and permission notice with copies of substantial portions, for example by keeping the `LICENSE` reference and the template link in the project's `.harness.json`. A project's own code keeps its own licence.

## Parallel tasks and design review

Optional [parallel work](docs/agents/parallel-work.md) splits stable feature/bug outcomes into explicit child tasks and one authoritative source per record. `work-items.mjs` checks generated ledger/task/profile consistency; `task-claims.mjs` coordinates cooperating agents across clones through normal Git CAS, preserving push/archive safeguards. Claims do not run models or grant permissions. Candidate models need evaluation before explicit assignment. Textual and semantic conflicts still require integration review.

Use the [procedure index](docs/agents/procedures.md) to find authoritative procedures and expected evidence. [Architecture reassessment](docs/agents/architecture-review.md) checks actual design, assumptions and alternatives without declaring a full audit or launching a rewrite automatically. APPLY documents opt-in migration; legacy projects remain compatible.

| Optional tool | Check/command |
|---|---|
| Record sources, tasks and model profiles | `node tools/work-items.mjs check` |
| Cross-machine claims | `node tools/task-claims.mjs status` (configured adoption/remote required) |

## Optional development usage

[Job usage](docs/agents/work-usage.md) records private measured deltas by item/task/activity/client/model, with unknown coverage explicit. Opt in with `workUsage.enabled`; use `node tools/work-usage.mjs` or `npm run work:usage -- ...`. Optional client instruction bridges share AGENTS; selected Codex-turn and Claude-assistant metadata adapters preserve native usage semantics without reading transcripts. Optional `work:launch` registers before a chosen executable; live client loading and universal automatic collection remain unverified.

### Optional upfront feature plans and step reports

With source-owned work items, enable `workItems.featurePlans` to show anticipated steps, dated remaining effort and completion for every active feature before implementation. Material scope changes require owner agreement; parent acceptance still governs closure. See [planning rules](docs/backlog/feature-plans.md#optional-upfront-feature-plans) and [task schema](docs/agents/parallel-work-plans.md). Optional private usage reports filter by `--task` and group repository/step totals without double counting; missing measurements stay unknown.

[Client-source assessment](docs/reviews/2026-11-10-client-usage-sources.md) records supported sources, unsupported clients and observed coverage.

Optional `work-usage observe` records immutable estimate, interval, attempt, finding, intervention, rework and explicit rate metadata. Feature/step effectiveness reports preserve provenance and unknowns, separate parallel elapsed time from measured worker effort, and keep priced estimates distinct from bills. See [observation schema](docs/agents/work-usage-effectiveness.md#effectiveness-observations-optional).

Optional subscription snapshots read Codex CLI rate limits or the documented Claude status-line allowance fields without model calls or transcript storage. Reports keep shared-account percentages separate from tokens and money, add sample-size-aware completed-work calibration, and support `report --out=/private/report.json` with private no-overwrite confinement. See [subscription allowance snapshots](docs/agents/work-usage-sources.md#subscription-allowance-snapshots).
