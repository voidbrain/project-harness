# Audit: full-harness, 2026-12-08

## Baseline

Commit `230f2ed1d600f7c63ed3fb7e92613b33a36a0aa1`; full audit (code, logic, tests, documentation, harness, security, delivery, backlog).

## Scope and method

The weekly full audit (7 days, enforced) of `main` `230f2ed` (v12.3.0). It is due today, so every PR's `check` job fails until it is recorded, #431 included. Method: run every repository check in a fresh worktree from `origin/main`, read the CI of the PRs merged since the last reconciliation, review every open record and step, list open code-scanning alerts and Dependabot PRs, and trace one change end to end into 🚦 Coordinator's live index. The previous full report is `docs/audits/2026-12-01-full-harness.md`; its two advisories are reviewed below.

## Results

| Area | Result | Evidence | Limits |
|---|---|---|---|
| code | checked | `npm run format:check` and `npm run lint` pass with no findings; no TODO, FIXME or XXX left in `core/tools` or `tools`; `check:template` confirms `tools/*.mjs` match `core/tools`. Six open code-scanning alerts remain (B-142: `js/regex-injection` in `work-usage.mjs`, core and copy; `js/bad-code-sanitization` in `test-work-items.mjs` and `test-profiles.mjs`). | Static scans and targeted reads; no line-by-line review of the 480 commits since `1463cd8`. No unused-export check exists in this repository, and source sizes are off (`sourceSize` not set). |
| logic | checked | `check:template`, `check:work`, `check:dependencies`, `check:queue` and `check:skills` pass. One end-to-end path traced across repositories: F-126-T01's `notBefore` (v12.3.0) from the task schema to 🚦 Coordinator's live index, which, restarted today on `fd05026`, stores `not_before 2026-12-15` for coordinator:F-024-T08. | No adoption run in a fresh project. The Workshop's Waiting display was not checked visually. |
| tests | checked | `npm run test:tools`: 493/493 pass in about 128 s. CI green on every merged PR since the last reconciliation (#427 to #430). | Remote `gh` paths are covered by fakes. No flake history kept across runs. |
| documentation | checked | `check:template`: 136 root docs and their links are consistent. `check:rules`: 58 procedure docs add no never or ask-first rule of their own, and every AGENTS link resolves. | External URLs not fetched. |
| harness | checked | `check:rules` passes. `check:maintenance` passes (current, reviewed 2026-12-08). `check:rule-load` warns that 5 are over budget, more than on 2026-12-01 (F-133). An enforced audit that is due fails CI with no error line naming the rule (B-146). | Rule semantics sampled through the automated checks. |
| security | checked | `npm audit --audit-level=moderate` exits 0 and reports one low advisory, `minimatch` GHSA-3924-r96c-gp9w (dev only). Dependabot #383 fixes it but fails `check` (B-145). The six code-scanning alerts of B-142 are still open. The project has no runtime dependencies. | Advisories as of 2026-12-08. Not a penetration test. Code-scanning alerts listed, not re-triaged. |
| delivery | checked | `npm run ci:status -- 430 429 428 427`: 4 green. v12.3.0 tagged and released (#430). `check:tooling`: format and lint run in CI. Open PRs: #431 (blocked only by this due audit), #383 and #395 (Dependabot, B-145). | No artefact signing in scope. |
| backlog | checked | Every open record and step reviewed. F-096 and F-116 had every step closed or verified and are now closed. F-126-T01 stays implemented until 𖣂 NERV reads `notBefore`. Header moved to `230f2ed`, with the #427 to #430 entry in the reconciliation log. `reconcile:draft` called all four PRs "no record", which is B-144 again. `check:backlog`, `check:archive-recap` and `check:work` pass. New: B-145, B-146, F-133. | Own repository only; other repositories' backlogs not reviewed. |

## Findings

1. **Confirmed bug, B-146:** an enforced audit that is due fails CI with only the runner's exit code. The reason is printed as a warning.
2. **Unrecorded work, B-145:** Dependabot #383 (`minimatch` 11.0.10, which fixes the low advisory) fails `check`. #395 (`actions/setup-node` 7.2.0) is green but changes a reviewed action pin. Both have been open since 2026-12-05.
3. **Advisory that has grown, F-133:** `check:rule-load` reports 5 over budget (on 2026-12-01, the same 5 were already advisory). `parallel-work.md` is now 2,925 tokens against 2,000.
4. **Still open, B-142:** six code-scanning alerts.
5. **Seen again, B-144:** `reconcile:draft` misses PRs named only in a step's `prs`.
6. **Closable work, closed here:** F-096 and F-116.

The 2026-12-01 `cross-spawn` advisory no longer appears in `npm audit`.

## Recommendations

B-146 first: it is half an hour of work, and it explains the next due-day failure. Then B-145, so `npm audit` is clean, and F-133 before the procedure files grow further.

## Backlog references

B-142, B-144, B-145, B-146, F-096 (closed), F-116 (closed), F-126-T01, F-133.

## Checks performed

`format:check`, `lint`, `check:template`, `check:work`, `check:dependencies`, `check:queue`, `check:skills`, `check:rules`, `check:rule-load`, `check:maintenance`, `check:backlog`, `check:archive-recap`, `check:tooling`, `check:source-sizes`, `test:tools`, `npm audit --audit-level=moderate`, `ci:status` for #427 to #430, the code-scanning alerts API, and a read-only copy of the Coordinator index.

## Deferred work

B-145, B-146, F-133 and B-142 stay open with their own steps. #431 (F-125-T04) lands once this audit is on `main`.

## Limits

An audit records evidence; it does not prove there are no defects. No line-by-line read of the 480 commits since the last full baseline. No adoption run in a fresh project. Other repositories are out of scope.
