# Audit: full-harness, 2026-12-29

## Baseline

Commit `ef00d795ecad539f49fc5db822228ee1a5909739`, the head of `feat/rules-enforced` (release 15.0.0, not merged); full audit (code, logic, tests, documentation, harness, security, delivery, backlog). `main` was at `903d7b71`.

The branch moved twice while the audit ran (`175fa1f5`, `2baa38d8`, `ef00d795`). Every check that decides a finding was run again at the baseline.

## Scope and method

What changed since the previous full audit's baseline `73318575` ([2026-12-22 report](2026-12-22-full-harness.md)): 54 merges, releases 14.12.0 to 14.16.0, and F-173 on this branch. Single checks and test files ran in a scratch clone at the baseline, with `origin/main` at `903d7b71`; CI runs, tags and alerts were read with `gh`. Nothing was repaired.

The review of every written rule and check of 12 projects on the same day is record [F-173](../work/records/F-173.md); it was not repeated. The independent review of the F-173 code is in that record's notes.

## Results

| Area | Result | Evidence | Limits |
|---|---|---|---|
| code | checked | lint, format:check, check:tooling, check:conflict-markers and check:template (copies identical) pass; no TODO or FIXME outside tests. The F-173 diff and the added lines of guard, maintenance, verification and passed-tree read. check:source-sizes fails (A3). | The lander's diff read in part. worktree-sweep, work-items and check-freshness: only their F-173 lines. No unused-export check exists for tools (F-173-T14). |
| logic | checked | Scratch repositories against check:rules: a check in a job that never starts or may fail, in a workflow started by hand, or behind `\|\| exit 0`; a changed copy, a missing hash list, a dropped `copied` entry; a bug step without a test. All refused at the baseline; at `175fa1f5` several passed. The planner in a push's environment: A1. | macOS only. check:conventions' new default was read, not tried on an Angular project. |
| tests | checked | Run one by one at the baseline: rules-enforced (27 of 28, A2), source-sizes, guard, rules, enforcement and coverage-v8 pass, verification fails one test in a push's environment only (A1). At earlier heads: new, work-items, maintenance, pr-record, sweep-leftovers, passed-tree, rule-load, audits, code-map, tooling and own-records. | The whole suite was not run by this audit. Its coverage has no first measurement yet (A4). One test of test-new (release) failed at `175fa1f5` and passed at `2baa38d8`; the cause was not looked for. |
| documentation | checked | README result below. check:template (207 documents and links), check:rules (81 procedure documents) and check:skills pass; check:rule-load is within budgets. | Upgrade note 15 read, not followed in a project. |
| harness | checked | check:rules: 35 rules, 8 checked, 13 for judgement, 11 open. check:maintenance fails (A5), the skills review is late (A6); check:overlap, check:dependencies, check:queue and check:integrations pass. | No behaviour run, though the impact map asks for one. Other projects' stamps not read. |
| security | checked | `npm audit`: 0 vulnerabilities; no code-scanning, Dependabot or secret-scanning alert open (B-216's is closed). No secret pattern in the diff since `73318575`. Open rules on secrets and on protected refs have their steps (F-173-T12, F-173-T13). | No penetration test; a pattern search is no proof. |
| delivery | checked | Tags v14.12.0 to v14.16.0 are on main, each with its own VERSION. Main CI is red at its head (A1). PR runs since the last audit: 101 passed, 37 cancelled, 20 failed (6 tool tests, 6 rule-load, 4 maintenance evidence, 3 'the PR names itself', 1 records check). | This branch has had no CI run. 15.0.0 has no tag yet, as expected before its merge. |
| backlog | checked | All 30 active records and 53 open steps read; check:backlog and check:work pass. 9 records have every step closed (A8). | Long records and steps read in part (issue, check, latest notes). Estimates not measured. Whether an implemented step works in other projects was not checked. |

### README result

Compared: the tools table, the stack table, the version rules, the audit and maintenance sections, every tool, page and npm script it names, and "about a dozen scenarios". It has no version number of its own that can go stale. Three statements are wrong and the main features of 15.0.0 are missing (A9).

## Findings

All are confirmed defects or unfinished work, reproduced as stated. The assignment allowed this report only, so no record was opened: "Step" is a proposal, to be recorded before this audit is closed.

| ID | Priority | Area | Finding | Evidence | Step |
|---|---|---|---|---|---|
| A1 | P1 | tests, delivery | Every merge that runs the tool tests on main turns main red, and this branch still has the fault. | `tools/test-verification.mjs:178`; see below. | New bug: the fixture sets its own event variables; a test runs the file as a push. |
| A2 | P1 | tests | The branch fails `npm run test:tools`: "the hashes and the rule lists that projects copy are fresh" reads `docs/archive`, which the test run refuses. | `tools/harness-files.mjs:17` walks every folder; `tools/no-live-records.mjs:12` refuses. Fails with that import, passes without it. | F-173-T05, reopened: look for stamps only in the template's folders. |
| A3 | P1 | code | The branch fails its own size check: five known files grew and `core/tools/check-rules.mjs` has 601 lines. | `docs/source-sizes.json`; `node tools/check-source-sizes.mjs` exits 1. | F-173-T08: split or shorten them; the list is not raised. |
| A4 | P2 | tests | F-173-T18 is marked implemented, but its floor `docs/agents/coverage.json` does not exist, so `check:coverage` fails. | `core/tools/coverage-table.mjs:165`; exit 1 with a summary and no baseline. | F-173-T18: write the first measurement, then mark it. |
| A5 | P2 | harness | Required maintenance evidence is out of date for eight changed inputs. | `node tools/maintenance.mjs check` exits 1. | F-173: record the review before the pull request. |
| A6 | P2 | harness | The skills review is 35 days old, limit 30. Since F-173-T06 that fails. | `docs/reviews/skills/2026-11-24.md`; check:freshness. | New step under F-173: do the review in the same pull request. |
| A7 | P2 | delivery | Nothing reports a red main CI: main failed four times from 2026-12-23 and no record names it. | `.harness.json:95` lists only `maintenance.yml`; `core/tools/check-rules.mjs` asks only for workflows that run by the clock. | New step: `mainWorkflows` must also name the workflow that runs on a push to main. |
| A8 | P3 | backlog | Nine records have every step closed and stay open: B-220, B-223, B-227, B-228, B-231, B-232, B-233, B-235, F-169. | check:work. | The next closing sweep; F-154-T02 changes how. |
| A9 | P3 | documentation | README: check-backlog "warns" on a done bug without a test (it fails now); rule-load `--check` "never fails" (`--strict` does, in CI); "about a dozen" scenarios are 16. Missing: an answer for each rule, checks that are off, changed copies, source sizes, hand-built parts refused by default. | `README.md:22`, `README.md:45`, `README.md:54` and the rows of rule-load and behaviour. | New step under F-173: correct it in the 15.0.0 pull request. |

**The red main (A1).** `CLI joins real git staged, unstaged, deleted and untracked paths` hands the planner the whole environment of the run. Since B-221-T01 (2026-12-23) the planner, on a push, compares with the push's previous commit. In a push run the fixture inherits `GITHUB_EVENT_NAME=push` and the real event file; that commit is not in the fixture, so the planner rightly plans a full run and the test expects a partial one. Reproduced here: with those two variables the test fails, with `pull_request` it passes. Pull requests therefore never show it. Main runs the tool tests only when the pull request skipped them, which is when it changed only records: #713, #715, #721 and #731. Since #705 landed, 4 of the 4 main runs that ran these tests failed; the other 17 skipped them.

**Clue, not confirmed.** A documentation audit without a README result counts as blocked from 2027-02-01, and that is safe only if every project has taken that release by then (F-167-T01). Whether they have was not checked; if not, the date moves in `tools/check-audits.mjs` and `docs/agents/audit-outputs.md`.

**Context.** #733 (B-234-T01) is red for a missing space in its `test:tools` script (`--test--test-reporter`); its owner repairs it there.

### The 2026-12-22 findings today

B-207 to B-214 and B-216 are closed. B-215 has its first step implemented (#726) and one more planned (B-215-T03). The proposal to check the maintenance receipt before the push is still open; 4 of 20 failed PR runs stopped there, 22 of 39 before.

### Rule load (F-149-T05)

`check:rule-load` is within budgets on `main` (`903d7b71`) and at the baseline. It was over in two places at `175fa1f5`. This is the second weekly audit within budgets, which F-149-T05 waits for.

## Recommendations

1. Before the pull request of this branch: A2, A3, A4, A5 and A6. Each stops its CI.
2. A1 in the same pull request or before it: a records-only merge after it turns main red again.
3. A7 next, so that a red main is seen on the first day.

No new proposal for the owner.

## Backlog references

Read: every active record. Owners named above: F-173, F-154, F-149, F-167, B-234. No record was opened or changed.

## Checks performed

check:template, check:rules, check:skills, check:backlog, check:work, check:queue, check:dependencies, check:archive-recap, check:harness, check:maintenance, check:overlap, check:integrations, check:rule-load (strict), check:source-sizes, check:conflict-markers, check:tooling, check:coverage, check:freshness, check:audits, lint, format:check, `npm audit`; the test files named above; `gh` for runs, tags, alerts and pull requests.

## Deferred work

A1, A6, A7 and A9 need a record or a step. The dated scope manifest `2026-12-29-full-harness.audit.json` is not written, because the assignment allowed one file: until it is, `check:audits` still counts the 2026-12-22 audit as the last one.

## Limits

An audit records evidence, not the absence of defects. Not checked: the whole test suite, Linux, other projects, the coordinator, live services, agent behaviour runs. Another session worked in the same branch during the audit; commits after the baseline are outside it.
