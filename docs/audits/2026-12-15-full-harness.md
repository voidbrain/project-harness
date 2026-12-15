# Audit: full-harness, 2026-12-15

## Baseline

Commit `1b64e263117e885cc2d66330b603da12e055d108`; full audit (code, logic, tests, documentation, harness, security, delivery, backlog).

## Scope and method

The template repository at the baseline: `tools/`, `core/`, `docs/`, CI workflows, the backlog (`docs/work/`) and the 59 PRs merged since the previous full audit's baseline `7e6582c` ([2026-12-08 report](2026-12-08-full-harness.md)), #493 to #571, releases 13.2.1 to 14.5.3. Method: the repository's own checks run at the baseline, CI history read with `gh run list`, every active record and its steps read against merged PRs and CI, and the changed tools read for stubs, TODOs and missing cleanup. No other repository is in scope; adopted projects are reviewed by their own audits.

## Results

| Area | Result | Evidence | Limits |
|---|---|---|---|
| code | checked | No TODO/FIXME/XXX in `tools/` or `core/`; check:source-sizes, check:conflict-markers, lint and check:tooling pass; one gap found: the root `.gitignore` lacks the `.claude/` lines `core/gitignore.txt` gives projects (B-190). | Read the changed tools, not every tool line by line; unused-export check not applicable (no stack convention for tools). |
| logic | checked | test:tools exercises the end-to-end tool paths (new, close, merge trains, worktree sweep, main-module) on invented fixtures; no behaviour regression found against the records' acceptance. | Behaviour in adopted projects is seen only through their reports. |
| tests | checked | `npm run test:tools` at the baseline: 638 tests, 638 pass, 0 skipped; every bug record closed since 2026-12-08 names a failing-first test. | Assertion quality sampled on the tests added since 7e6582c, not all 638. |
| documentation | checked | check:template, check:rules and check:skills pass; procedure pages match the tools they describe. Finding: check:rule-load reports 3 over budget again (parallel-work.md 2,193 and apply/write-tools.md 2,201 tokens, the parallel-work trigger 5,278) a day after F-133 (F-148). | Token counts are the tool's estimate. |
| harness | checked | check:template (core and root copies identical), check:rules (no ask-first or never rule only in a procedure), check:overlap and check:dependencies pass. Proposal: make check:rule-load fail here (F-149). | Rule wording reviewed for conflicts on the changed files only. |
| security | checked | `npm audit`: 0 vulnerabilities (with and without dev dependencies); no secrets or personal data in the diff since 7e6582c; tools call `gh`/`git` with argument arrays. | No live penetration test; GitHub secret scanning results not read. |
| delivery | checked | The last 40 CI runs on main (since 2026-12-08) succeeded; tags v14.5.1 to v14.5.3 published. Of the latest 200 runs since 2026-12-08: 172 success, 27 failure, 1 cancelled; the failures sampled are a PR's first run on the F-107 "PR names itself" step, superseded by a later push. Proposal: cancel superseded PR runs (F-149). | A merge train is tested by one run; skipped jobs not counted separately. |
| backlog | checked | check:backlog, check:work, check:queue and check:archive-recap pass; closable records closed: F-136 and F-134 (v12.6.0), B-152 (v12.7.0), B-174 (v14.2.1), B-176 and B-177 (v14.2.2), B-183 (test only). The ledger header had stayed on 7e6582c while 59 PRs merged; proposal: a generated header (F-149). | Open records' estimates are not re-measured. |

## Findings

1. **B-190** (bug, P3): the repository's own `.gitignore` lacks `.claude/worktrees/` and `.claude/settings.local.json`, so an agent worktree under `.claude/worktrees/` makes the template clone read dirty and check:harness warns in every project pointing at it.
2. **F-148** (feature, P3): two procedure files and one trigger are over the rule-load budgets again after F-133.
3. **F-149** (proposals, owner decision): cancel superseded PR runs; generate this repository's ledger header from the reconciliation log; make check:rule-load fail in this repository's CI.

## Recommendations

Do B-190-T01 and F-148-T01 in the next queue batch; the owner decides F-149-T01's three proposals.

## Backlog references

Opened B-190, F-148, F-149. Closed F-136, F-134, B-152, B-174, B-176, B-177, B-183. Prior findings from the [2026-12-08 audit](2026-12-08-full-harness.md) were reconciled against the ledger; none remains open without an owning ID.

## Checks performed

test:tools (638 pass), lint, format:check, check:template, check:rules, check:rule-load (warning, 3 over), check:backlog, check:work, check:conflict-markers, check:tooling, check:source-sizes, check:skills, check:dependencies, check:queue, check:overlap, check:archive-recap, check:audits, `npm audit`, `gh run list` on main and on all branches since 2026-12-08.

## Deferred work

B-190-T01, F-148-T01, F-149-T01 (owner).

## Limits

An audit records evidence, not the absence of defects. Adopted projects, the coordinator and live services are out of scope; no device, visual or live security checks apply to this repository.
