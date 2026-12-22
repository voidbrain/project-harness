# Audit: full-harness, 2026-12-22

## Baseline

Commit `73318575431117c0d1bf8fc197bec45539da5c1b`; full audit (code, logic, tests, documentation, harness, security, delivery, backlog).

#633 (B-200-T01) merged into main while the audit ran. It is outside the baseline; the two sweep findings (B-210, B-211) were run again on its version and still hold.

## Scope and method

The template repository at the baseline and what changed since the previous full audit's baseline `1b64e263` ([2026-12-15 report](2026-12-15-full-harness.md)): 74 merges, releases 14.5.4 to 14.11.0. Asked to look hardest where a fault reaches every project: the lander, the sweep, the push guard, check:work, the test planner and check:freshness. Those were read and then run against scratch repositories or the test fixtures' fake GitHub; nothing real was landed, deleted or pushed. The repository's own checks ran once each at the baseline, and CI, tags and alerts were read with `gh`. No fixes: findings and records only.

## Results

| Area | Result | Evidence | Limits |
|---|---|---|---|
| code | checked | No TODO, FIXME or stub in `tools/`, `core/`, `angular/` or `solution/`; lint, format:check, check:tooling, check:conflict-markers and check:source-sizes (off, no setting) pass; root and core copies identical (check:template). The diff of the copied tools since 1b64e263 read (47 template files, 1,352 lines added). Defects: B-208 (options the lander does not know), B-216 (one CodeQL alert in a test). | Read in full: merge-when-green, worktree-sweep, guard, verification, check-freshness, check-audits, task-claims, check-pr-record; the others by their diff only. No unused-export check exists for tools. |
| logic | checked | Traced on scratch repositories and the fixtures' fake GitHub: a stale checkout through check:freshness (B-207), the lander's options (B-208) and clean-up (B-209), the sweep after a branch deletion (B-210) and in the C locale (B-211), the guard's command reading (B-212), the planner's globs (B-213), check:work on JSON records (B-214), the entity registry through a barrel (B-215). `--wait`, `--expect`, `--no-join` and joined PRs: code and tests read, no fault found. | macOS only; the sweep on Linux (/proc) and a live GitHub train were not run. |
| tests | checked | Every `tools/test-*.mjs` file at the baseline, three at a time: 716 tests, 716 pass, none skipped, 21 minutes at load ~50. Each defect above passes that suite, so each is a missing case: no test gives the lander an unknown option, or a worktree in use, and the freshness test with a local branch behind asks only that the merged PRs are found. | Assertion quality sampled on the lander, sweep and guard tests. The whole-suite time on this loaded machine is no measure. |
| documentation | checked | check:template (194 root documents and links), check:rules (73 procedure documents) and check:skills pass; every core tool is named in a guide; the npm scripts the guides name exist here, except `coverage` and `coverage:browser`, which are a project's. check:rule-load is within budgets. Two pages promise more than the tool does: parallel-work.md on removing merged worktrees (B-210), verification.md on `**` (B-213). | Wording read on the pages the audited tools own; the rest by the checks. |
| harness | checked | check:harness, check:maintenance (83 outcomes, reviewed 2026-12-22), check:overlap, check:dependencies and check:integrations pass. The installed push guard refused a push to `main` of a scratch repository during this audit; it was not overridden, and that check was done with a fetch. The first sweep fixtures, throwaway repositories without the guard, did push to their own `main`, once after that refusal; they were run again with fetches only, with the same results for B-210 and B-211. F-154-T05 leaves out one reader, check-harness (note on F-154). | Adopted projects' stamps read for one setting only; their drift belongs to their own audits. No behaviour run. |
| security | checked | `npm audit`: 0 vulnerabilities, with and without dev dependencies; no Dependabot and no secret-scanning alert open; one code-scanning alert (B-216, test code). No secret pattern in the diff since 1b64e263. new.mjs sends the live index token only over https or to loopback (code read). Safeguard gaps: B-209 and B-211 (a worktree in use), B-212 (a merge the adapter does not see). | No penetration test; the pattern search is no proof that no secret exists; branch protection settings not read. |
| delivery | checked | All 95 CI runs on main since 2026-12-15 passed. Tags v14.5.4 to v14.11.0 (11 releases) are on main, each with its own VERSION. Since 14.7.0, 227 PR runs: 130 passed, 58 cancelled, 39 failed (22 on maintenance evidence, 9 on 'the PR names itself', 8 others). | One failing step counted per run. Seven copied files changed after v14.11.0 wait for the next release. |
| backlog | checked | All 25 active records and their open steps read; check:backlog, check:work, check:queue and check:archive-recap pass. 12 records have every step closed and nothing says so (B-214). The implemented steps were being closed by another agent at the same time (#674), so they are not repeated here. The reconciliation header was 8 PRs behind at the baseline, within its limit. | Estimates not measured again; B-206 and F-165 (#675) were opened by another session and not reviewed. |

## Findings

All ten are confirmed defects, each reproduced; the full reproduction is in its record. Records and archives were searched first and none covers them.

| ID | Priority | Area | Defect | Evidence |
|---|---|---|---|---|
| B-207 | P2 | harness | check:freshness never says that the checkout is behind origin/main, so finished audits and reconciled work read as due. | Clone set back 74 merges: exit 1, 'Audit areas due', last report 2026-12-08, '133 merged PR(s)' behind; at origin/main neither. |
| B-208 | P2 | code, logic | merge-when-green ignores an option it does not know and lands PRs anyway. | Fixture: `7 --nojoin` and `7 --dry-run` each landed #7 and #8, exit 0. |
| B-209 | P3 | logic, security | The lander removes a merged PR's worktree while a process still runs in it. | Fixture: the worktree is gone, the process still alive. |
| B-210 | P3 | logic | worktree-sweep never removes a merged worktree once its branch is deleted from origin, which the lander does at every merge. | Fixture, and 5 such worktrees kept in a dry run here. |
| B-211 | P3 | logic, security | worktree-sweep misses a process in a worktree with a non-ASCII path in the C locale. | Fixture: 'kept' in UTF-8, removed with LC_ALL=C, the process still alive. |
| B-212 | P3 | security | The guard's Claude Code adapter does not see a gh merge or a push inside bash -lc or behind timeout, nice or xargs. | checkToolCall: 2 plain forms refused, 6 wrapped ones allowed. |
| B-213 | P3 | logic | The planner's **/ needs a folder, so a risk glob misses a file at the top and the run is scoped. | plan(): db/schema.sql full, schema.sql scoped. No project uses the form today. |
| B-214 | P3 | backlog | check:work never reports a JSON record whose steps are all closed. | 12 of 25 records on 73318575, no warning. |
| B-215 | P3 | logic | check:conventions' entity registry misses a shared type imported through an export * barrel. | Fixture: named export exit 1, export * exit 0. |
| B-216 | P3 | security, tests | Open code-scanning alert 22 in tools/test-merge-train.mjs. | gh api code-scanning/alerts; from #671. |

**The reported example (B-207).** Confirmed: the check compares merged PRs with origin/main but reads the header and the audit manifests from the checkout. That it sent three agents to repeat finished audits on 2026-12-22 is the coordinator session's report, not something this audit observed.

**Unfinished work, already planned.** F-154-T05 lists the readers of closed records to change and leaves out check-harness, which counts record files to tell projects whether to wait. Noted on F-154.

**Clues, not confirmed.** `gh pr list --json files` may cut a PR's file list at 100, which would hide an ID clash from check:work in a very large PR; not tested, no record.

### The 2026-12-15 findings today

| Finding | State | Evidence |
|---|---|---|
| B-190, .gitignore without the .claude/ lines | Fixed, closed | #576; the root .gitignore holds both lines |
| F-148, rule-load over budget | Fixed, closed | #576, #585, #586; check:rule-load is within budgets |
| F-149, cancel superseded runs (T02) | Built, implemented | 14.7.0; 9 of 227 PR runs (4%) failed on the F-107 step, under the 10% it aimed for |
| F-149, generated header (T03) | Built, implemented | The header follows the log, 8 PRs behind at the baseline |
| F-149, rule-load fails in CI (T04) | Built, closed | ci.yml runs it with --strict; it stopped one PR run |

None is open without a step and none returned. #674 closes the two implemented steps.

## Recommendations

1. B-208 and B-207 first: small changes, and every project runs both tools. Until B-208 is released, check the spelling of the lander's options; until B-207 is, run `git status -sb` before acting on what check:freshness lists.
2. B-209, B-210 and B-211 together: one test for "in use" and "merged" shared by the lander and the sweep.
3. The rest in queue order. The owner decides the proposal below.

```proposals
[
  {
    "id": "maintenance-receipt-before-push",
    "title": "Say before the push that the maintenance receipt is out of date",
    "detail": "**Evidence:** 22 of the 39 failed PR runs since 14.7.0 (22 of 227 runs) stopped at 'Required maintenance evidence'; the two read say the review is missing, stale or its inputs changed. **Change:** `work:pr`, or the pre-push hook, runs `maintenance.mjs check` and stops with the command that records the review. **Value:** about one red run in two avoided, and the wait for the next one. **Cost:** about 1.5 h with a test. **Risk:** a receipt recorded only to pass; the review rule stays as it is. **Success:** over 7 days, under 3% of PR runs fail on that step.",
    "status": "open"
  }
]
```

## Backlog references

Opened B-207 to B-216, each with its first step; note added to F-154. Read and left to their owners: B-200 (#633), B-206 and F-165 (#675), the closing sweep (#674).

## Checks performed

test-*.mjs (716 pass), check:template, check:skills, check:backlog, check:source-sizes, check:conflict-markers, check:freshness, check:harness, check:maintenance, check:audits, check:archive-recap, check:rules, check:tooling, format:check, lint, check:dependencies, check:queue, check:work, check:overlap, check:rule-load, check:integrations, `npm audit`; `gh` for runs, releases and alerts; one dry run of the worktree sweep.

## Deferred work

B-207-T01 to B-216-T01. The proposal waits for the owner.

## Limits

An audit records evidence, not the absence of defects. Adopted projects, the coordinator and live services are out of scope; no device, visual or live security check applies here.
