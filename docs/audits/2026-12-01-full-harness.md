# Full harness audit — 2026-12-01

- **Kind:** `full`
- **Baseline:** `1463cd89d759217be6451e5eb18bae1330e7c71b` (`main`, `v10.26.0`, PRs #330–#331)
- **Manifest:** `docs/audits/2026-12-01-full-harness.audit.json`

## Summary

All eight audit areas checked against `main` `1463cd8` (with `F-114` optional step `areas` field prepared for `v10.27.0`). No blocking defects found. Advisory findings (`check:rule-load` 5 budget warnings and one dev-only `cross-spawn` advisory under `eslint`) are recorded below.

## Results by area

| Area | Result | Checks & evidence | Limits |
|---|---|---|---|
| `code` | `checked` | `npm run format:check` and `npm run lint` (`eslint -c eslint.config.mjs .`) passed with 0 errors/warnings across all root and `core/` tools. | Static scans and targeted reads, not a line-by-line review of all tools. |
| `logic` | `checked` | `npm run check:template` passed (`Template 10.27.0: version, copied tools, stamps, 129 root docs and their links are consistent`); `check:work`, `check:dependencies`, `check:queue`, `check:skills` (`7 standalone, 1 repo-only`) passed. | Paths verified via tool runs and fixtures; no external consumer adoption run in this audit. |
| `tests` | `checked` | `npm run test:tools` passed **431/431** tests across all 21 tool test suites in `tools/test-*.mjs`. | Live `gh` / remote operations covered by fakes/stubs. |
| `documentation` | `checked` | `check:template` verified all 129 root docs and links; `check:rules` verified 58 procedure docs add no undeclared never/ask-first rules and all `AGENTS.md` links resolve. | External URLs in review docs not fetched live. |
| `harness` | `checked` | `npm run check:rules` passed; `npm run check:rule-load` ran with 5 advisory warnings (listed below); `npm run check:maintenance` passed with updated input hashes and `F-114` outcome. | Rule semantics sampled via automated checks. |
| `security` | `checked` | `npm audit --audit-level=moderate` reported 1 dev-only `cross-spawn` advisory (`GHSA-ghv9-86vm-4v8m`) transitive under dev dependency `eslint`; zero runtime/production dependencies in `project-harness`. | Advisories as of 2026-12-01; not a penetration test. |
| `delivery` | `checked` | `npm run ci:status -- 331 330` confirmed both recent merged PRs passed CI; `npm run check:tooling` verified `format:check` and `lint` in CI. | No artifact signing in scope. |
| `backlog` | `checked` | `npm run check:backlog` and `npm run check:archive-recap` passed (`12` open records, `231` tasks); header reconciled to `1463cd8`. | Own repository records only. |

## Findings

1. **Advisory — `rule-load` budget warnings**: `docs/agents/solution-dashboard.md` (`2,585` vs `2,000` procedure budget) and 4 trigger totals (`parallel-work`, `solution-profile`, `maintenance`, `audit`, `5,020`–`5,642` vs `5,000`) emit non-blocking warnings from `check:rule-load`.
2. **Advisory — dev dependency `cross-spawn` (`GHSA-ghv9-86vm-4v8m`)**: 1 dev-only advisory under `eslint`; zero production/runtime dependencies in `project-harness`.
