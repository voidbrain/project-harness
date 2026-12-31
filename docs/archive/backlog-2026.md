# Closed backlog — 2026

Closed records, moved from the [active backlog](../BACKLOG.md) with their full history. Dated evidence, not current status.

One file per year; records follow their closing date, under a heading per day.

<!-- archive-recap:start -->
## Weekly closure recaps

Closed records in this archive, grouped by closing date (Monday–Sunday). Links open the first section for that week; current status stays in the active backlog.

| Closing week | Features closed | Bugs closed |
|---|---:|---:|
| [2026-12-28 – 2027-01-03](#archive-week-2026-12-28) | 3 | 14 |
| [2026-12-21 – 2026-12-27](#archive-week-2026-12-21) | 12 | 23 |
| [2026-12-14 – 2026-12-20](#archive-week-2026-12-14) | 20 | 49 |
| [2026-12-07 – 2026-12-13](#archive-week-2026-12-07) | 8 | 11 |
| [2026-11-30 – 2026-12-06](#archive-week-2026-11-30) | 17 | 3 |
| [2026-11-23 – 2026-11-29](#archive-week-2026-11-23) | 16 | 21 |
| [2026-11-16 – 2026-11-22](#archive-week-2026-11-16) | 5 | 1 |
| [2026-11-09 – 2026-11-15](#archive-week-2026-11-09) | 47 | 19 |
| [2026-11-02 – 2026-11-08](#archive-week-2026-11-02) | 16 | 1 |
| [2026-10-26 – 2026-11-01](#archive-week-2026-10-26) | 19 | 7 |
<!-- archive-recap:end -->

<a id="archive-week-2026-10-26"></a>
## Closed 2026-10-29

### F-001

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-001 | ◻️ P2 | Closed | Online first, and the template follows its own harness (1.2.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Release 1.2.0 (CHANGELOG): `check-harness` warns about an unreachable, behind, ahead, dirty, remote-less or missing template clone; APPLY.md step 0, the AGENTS template and the `apply-harness` skill pull the published template first; this repository gets its own AGENTS, area notes, backlog and rules, style guide, audits, `.harness.json`, scripts, `CI` workflow and `check-template`. Next: PR, CI green, merge, `git tag -a v1.2.0`, push the tag. Closed 2026-10-29: [#1](https://github.com/voidbrain/project-harness/pull/1) merged with a green `check` ([run 40868809685](https://github.com/voidbrain/project-harness/actions/runs/40868809685)), `v1.2.0` tagged on `main` and pushed; `check:freshness` reports "Harness: on template v1.2.0".

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#1](https://github.com/voidbrain/project-harness/pull/1) |
| Opened | 2026-10-29 |
| Verification | Script: `check:template`, `check:backlog`, `check:freshness` locally, 2026-10-29. CI `check`: success on #1, 2026-10-29 |
| Reviewed | 2026-10-29 |

</details>

---

<a id="archive-week-2026-11-09"></a>
## Closed 2026-11-11

### F-048

**Measured development usage and operational effectiveness by task**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; subscription allowance, export and calibration support is published.

| | |
|---|---|
| **Issue** | Owners using Codex or Claude subscription plans can see rolling allowance percentages in their clients, but the harness does not retain those account-level observations or relate them safely to completed work. Reports also print only to stdout, making deliberate private snapshots awkward. |
| **Reproduce** | Run `node tools/work-usage.mjs report`: it prints JSON but does not save a report. Ask how much of a Codex or Claude Pro window changed during a task: token events may be unavailable, while subscription quota is not money and shared-account activity prevents exact task attribution. |
| **Check** | Optional collectors persist only documented allowance percentage/window/reset metadata, never prompts, credentials or account identity. Codex collection is a read-only app-server request; Claude capture accepts the documented status-line payload and discards unrelated fields. Reports can be saved explicitly to a new private file outside a checkout. Same-window changes, resets, overlap, source coverage and comparable estimate sample sizes remain explicit; subscription allowance is never converted to tokens, currency or exact per-task cost. |

**Feature steps** (remaining estimates; status is not parent acceptance)

| Step | Remaining effort | Status |
|---|---|---|
| F-048-T01 — Measured usage event contract, imports and phase reports | 🟢 Small — 0 remaining<br />2026-11-10: Closed on v4.4.0; original effort was not measured per step. | Completed |
| F-048-T02 — Validate native client sources and extend measured usage reports | 🟢 Small — 0 remaining<br />2026-11-10: Published v4.6.0 after PR98 green CI and independent review. Selected Codex/Claude metadata imports, prelaunch and parent handoff accepted; actual source limits retained. | Completed |
| F-048-T03 — Report operational effectiveness per completed task | 🟢 Small — 0 remaining<br />2026-11-10: Published v4.7.0 after PR99 exact headc43fd46 / CI42887014187 passed169 fixtures/check and independent fixes recheck. Initial estimate retained in Git. | Completed |
| F-048-T04 — Collect Codex and Claude subscription allowance snapshots | 🟢 Small — 0 implementation remaining; release acceptance is T06<br />2026-11-11: Codex live read and neutral Claude fixtures complete. Claude live coverage remains optional and unobserved until the owner configures a status line and a response exposes rate&#95;limits. | Completed |
| F-048-T05 — Export reports and calibrate comparable work estimates | 🟢 Small — 0 implementation remaining; release acceptance is T06<br />2026-11-11: Private export and conservative calibration are implemented; no automatic estimate or monetary conversion is introduced. | Completed |
| F-048-T06 — Verify and publish subscription usage support | 🟢 Small — 0 remaining<br />2026-11-11: PR101 exact head f298cfe / CI42924669121 passed and merged as 490e235; annotated v4.8.0 tag resolves to that merge. | Completed |

<details>
<summary>Next action, estimates and evidence</summary>

**Reopened 2026-11-10:** The earlier T01–T03 scope remains closed and published in v4.4.0–v4.7.0; its immutable closure appears earlier in this archive. Owner requested Codex and Claude Pro allowance collection, saved report output and use of measured history to improve future estimates. This is new optional harness-wide work, not evidence that historic token or quota counters exist.

**Safety and interpretation:** Account allowance observations are shared rolling-window metadata. A same-window percentage increase near a job is a qualified account-level change, not proof that the job caused it. Reset changes, decreases, missing observations and concurrent jobs break attribution. Subscription quota is not token count or currency; explicit API price observations and fixed-plan charges remain distinct. Reports inform human planning and never rewrite backlog estimates, priorities or budgets automatically.

**Feature steps:** T04 collects and validates provider snapshots; T05 adds private export and comparable-work calibration; T06 verifies, independently reviews and publishes optional v4.8.0. Steps may split only with owner agreement if discovery reveals a distinct outcome. Completed T01–T03 remain recorded earlier in this archive and the task catalogue.

**Implementation 2026-11-11:** T04 and T05 are implemented in `ebcfd08`, with fresh-context review fixes in `72c2396` and the filtered-overlap fix following committed regression `535becf`. Twenty-five focused fixtures pass for provider normalization, Claude field confinement, replay/coalescing, child cleanup, stable source/window/reset boundaries, filtered overlap, successful-job calibration and private output. One live installed Codex app-server read produced four private buckets without a model call; no counter or account value is committed. A byte-identical mode-0600 report snapshot was saved outside the checkout. Claude live coverage remains unobserved because existing settings had no status line; [source review](../reviews/2026-11-11-subscription-allowance-sources.md) retains that limit.

**Next action / closure evidence:** Closed 2026-11-11. Fresh-context review first found four collector/calibration blockers; committed failing regressions precede every fix, and exact-head recheck `e4c983e` found no blocker. PR #101 exact head `f298cfe` / CI 42924669121 passed all 176 fixtures/check, merged as `490e235`, and annotated tag v4.8.0 resolves to that merge. Consumer adoption and optional Claude settings are independently owned and do not gate this harness release.

**Estimates:** Small remaining effort: zero; published 2026-11-11. Initial 2–3 day estimates for T04/T05 and 2–4 hours for T06 remain in Git; Claude live coverage is optional and not inferred from fixtures.

| Field | Value |
|---|---|
| Queue order | 1 — Owner-selected harness work, 2026-11-10 |
| PR / evidence | [PR #101](https://github.com/voidbrain/project-harness/pull/101) merged `490e235`; CI 42924669121; v4.8.0 published; planning commit `efd2b94`; prior closure and releases appear earlier in this archive. |
| Opened | 2026-11-09 |
| Verification | 2026-11-11: 25 focused fixtures and live read/export acceptance pass. Fresh-context review found lifecycle/calibration blockers; committed regressions cover every fix and exact-head recheck found no blocker. PR101 exact head `f298cfe` / CI42924669121 passed 176 fixtures/check; v4.8.0 is published. |
| Reviewed | 2026-11-11 |
| Closed | 2026-11-11 |

</details>

---

### F-003

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-003 | ◻️ P2 | Closed | Reconcile marginalia-wars and OpenBando with 1.2.0 |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Both projects reconciled from 1.1.1 at session start, as their `check:freshness` listed (copy `check-harness.mjs`, reconcile the AGENTS Work-tracking bullet, `version` 1.2.0): [marginalia-wars#10](https://github.com/voidbrain/marginalia-wars/pull/10) merged (`check` success; `e2e` failed only on its known B-008 spec); [openbando#196](https://github.com/voidbrain/openbando/pull/196) open with auto-merge on its required checks. Closes when #196 merges. Closed 2026-10-29: openbando#196 auto-merged as `be3e9103` after its required checks (`check`, `e2e (1–4)`, `race-browser`) passed; both projects report "Harness: on template v1.2.0".

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [marginalia-wars#10](https://github.com/voidbrain/marginalia-wars/pull/10), [openbando#196](https://github.com/voidbrain/openbando/pull/196) |
| Opened | 2026-10-29 |
| Verification | Script: both projects' `check:freshness` report "Harness: on template v1.2.0", 2026-10-29. CI: marginalia-wars#10 `check` success; openbando#196 all required checks success, merged 2026-10-29 |
| Reviewed | 2026-10-29 |

</details>

---

### F-004

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-004 | ◻️ P2 | Closed | Changing the harness from a project (1.3.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Asked 2026-10-29: what happens when a request in a harnessed project implies a harness change. Only copied tools were covered ("never edited here", "differs" at the next session); nothing said when a rule is general or in which order template and project change. Release 1.3.0 adds APPLY.md "Changing the harness from a project" (where a change belongs; template first, then reconcile; what to do when the release cannot land in the session), a Work-tracking bullet in the AGENTS template, an "Adding things" line here, and step 4 of the `apply-harness` skill. Closes when `v1.3.0` is tagged and both projects report "Harness: on template v1.3.0". Closed 2026-10-29: #3 merged by auto-merge after a green `check` ([run 40882174769](https://github.com/voidbrain/project-harness/actions/runs/40882174769)), `v1.3.0` tagged; [marginalia-wars#11](https://github.com/voidbrain/marginalia-wars/pull/11) and [openbando#197](https://github.com/voidbrain/openbando/pull/197) merged and report "Harness: on template v1.3.0".

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#3](https://github.com/voidbrain/project-harness/pull/3) |
| Opened | 2026-10-29 |
| Verification | CI `check`: success on #3; both projects' `check:freshness` on v1.3.0, 2026-10-29 |
| Reviewed | 2026-10-29 |

</details>

---

### F-005

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-005 | ◻️ P2 | Closed | Project overrides: marked rules and forked tools (1.4.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Asked 2026-10-29: change a harness setting, behaviour or rule for one project only, like a fork that still receives releases and surfaces conflicts. Release 1.4.0: APPLY.md "Project overrides" (setting first; a `> Project override` line in an adapted file, counted by `check-harness` when the template source changes; a copied tool listed under `forked` with source, base and reason, three-way merged with each release, `--merge` to write it). Tried in a scratch copy of marginalia-wars with `check-freshness.mjs` forked from v1.0.0: a non-overlapping edit (audit age 14) merged cleanly and gained the template's harness hook, base moved to 1.3.0, then quiet; an edit to the first line conflicted with markers and the base stayed; a missing reason and an unknown base were reported; an override line was counted. Closes when `v1.4.0` is tagged and both projects report "Harness: on template v1.4.0". Closed 2026-10-29: #4 merged by auto-merge on a green `check`, `v1.4.0` tagged; [marginalia-wars#12](https://github.com/voidbrain/marginalia-wars/pull/12) and [openbando#198](https://github.com/voidbrain/openbando/pull/198) merged and report "Harness: on template v1.4.0".

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#4](https://github.com/voidbrain/project-harness/pull/4) |
| Opened | 2026-10-29 |
| Verification | Script: scratch fork tests above, `check:template`, `check:backlog`, 2026-10-29. CI `check`: success on #4, 2026-10-29 |
| Reviewed | 2026-10-29 |

</details>

---

### B-001

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | B-001 | ◻️ P1 | Closed | Archived records lost by a rewrite; archives now only grow (1.6.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Found 2026-10-29 while reconciling marginalia-wars with 1.5.0: the agent's archiving scripts opened the archive for writing before reading it (`open(p,'w').write(open(p).read() + …)`), so each archiving replaced the file with only the new records. Lost on `main`: here F-001 and F-003 (in #3's 1.4.0 PR) and F-004 (in #5); in marginalia-wars F-005, B-005, F-007 and F-008 (in its #12). OpenBando's archives only ever grew (checked across their history). Restored from git history: every committed version of the archive, each record's latest text, in archiving order. Guard: `check-backlog` fails when a record or closed row an archive has on the published default branch is missing locally; a fixture test covers it and fails on the 1.5.0 tool. Closes when `v1.6.0` is tagged and both projects report it, with their archives restored. Closed 2026-10-29: #6 merged on a green `check`, `v1.6.0` tagged; [marginalia-wars#13](https://github.com/voidbrain/marginalia-wars/pull/13) and [openbando#199](https://github.com/voidbrain/openbando/pull/199) merged with their archives restored and report 1.6.0. The guard's gaps found afterwards (an emptied record passed) are B-002.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#6](https://github.com/voidbrain/project-harness/pull/6) |
| Opened | 2026-10-29 |
| Verification | Script: `test:tools` 15/15 (the guard test fails on the 1.5.0 tool), archives rebuilt and diffed against `main` (insertions only), 2026-10-29. CI `check`: success on #6 (`test:tools` 15/15 on Linux); `v1.6.0` tagged |
| Reviewed | 2026-10-29 |

</details>

---

### F-006

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-006 | ◻️ P2 | Closed | Review follow-ups: proven tools, lighter defaults (1.5.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** An outside review (2026-10-29) found, and the code confirmed: a test rule that invites changing tests to match regressions; `check-freshness` scanning `HEAD` (blind to PRs merged on GitHub while the local branch is behind) and only merge commits; `main` hard-coded; a fixed 7-day audit; `.pathname` paths; heuristic convention results presented as exact; no behavioural tests. The owner declined its task-size tiers (harness work keeps its order). Release 1.5.0 fixes each and adds `tools/test-tools.mjs`: 14 fixture tests, of which 12 fail against the 1.4.0 tools. The new tools give the same output as the old ones in marginalia-wars and OpenBando, except the new `check-conventions` wording. Closes when `v1.5.0` is tagged and both projects report "Harness: on template v1.5.0". Closed 2026-10-29: both projects reconciled to 1.5.0 and 1.6.0 together in [marginalia-wars#13](https://github.com/voidbrain/marginalia-wars/pull/13) and [openbando#199](https://github.com/voidbrain/openbando/pull/199), both merged.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#5](https://github.com/voidbrain/project-harness/pull/5) |
| Opened | 2026-10-29 |
| Verification | Script: `test:tools` 14/14 (12/14 fail on 1.4.0 tools), `check:template`, `check:backlog`, before/after output in both projects, 2026-10-29. CI `check`: success on #5 (`test:tools` 14/14 on Linux); `v1.5.0` tagged |
| Reviewed | 2026-10-29 |

</details>

---

### B-002

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | B-002 | ◻️ P2 | Closed | Guards that claimed more than they checked: archive lines, unfetched remote, commits without a PR (1.7.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** A second outside review (2026-10-29) reproduced three gaps, all confirmed in the code: `check-backlog` compared only archived IDs and closed-row counts, so an emptied record or a replaced row passed while it printed "keep everything"; `check-freshness` ignored a failed fetch and could print "Fresh" from stale refs; it found changes only through `Merge pull request #N` or `(#N)` in the message, so a rebase merge or direct push was skipped silently. Release 1.7.0: every published archive line must still be there, in order (corrections are dated notes); a failed fetch is a warning; every first-parent commit that changes more than records is listed, with its PR from the message or `gh`, else by hash. Closed 2026-10-29: #7 merged on a green `check`, `v1.7.0` tagged. Reconciling each project is that project's own work, tracked in its backlog; the tools were tried in both before release (Verification).

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#7](https://github.com/voidbrain/project-harness/pull/7) |
| Opened | 2026-10-29 |
| Verification | Script: `test:tools` 17/17 (the three new behaviours fail on the 1.6.0 tools); the new tools in marginalia-wars and OpenBando pass their archives and find exactly #13 and #199, 2026-10-29. CI: [#7 check success](https://github.com/voidbrain/project-harness/actions/runs/40914058081), 2026-10-29 |
| Reviewed | 2026-10-29 |

</details>

---

### F-007

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-007 | ◻️ P2 | Closed | One repository, one backlog: records never wait for another repository (1.8.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Found 2026-10-29 by the owner while refreshing the backlog after #7: B-002 waited for marginalia-wars to reconcile, a step only that project can take (B-001 and F-006 did the same). Release 1.8.0 adds "One repository, one backlog" to BACKLOG-RULES (template and this copy): a backlog tracks its own repository's work, a record may wait upstream but never downstream, outside evidence goes in Verification. Also APPLY.md (a project records its reconcile), AGENTS (Releasing: the record closes on the tag), README, area notes. F-002's closure no longer waits on a project. Closes when `v1.8.0` is tagged. Closed 2026-10-29: #8 merged on a green `check`, `v1.8.0` tagged.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#8](https://github.com/voidbrain/project-harness/pull/8) |
| Opened | 2026-10-29 |
| Verification | Documentation: `check:template`, `check:backlog`, 2026-10-29. CI: [#8 check success](https://github.com/voidbrain/project-harness/actions/runs/40926404724), 2026-10-29 |
| Reviewed | 2026-10-29 |

</details>

---

### F-002

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-002 | 🔹 P3 | Closed | Template check in project CI (1.9.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** `check-harness` ran at session start on a developer machine; in project CI there was no template clone, so it was skipped and a project that fell behind a release was only noticed locally. Decided 2026-10-29: the owner made the repository public, so CI can `git clone` it without a token. Release 1.9.0: the Angular `CI` workflow clones `template.repo` into the runner's temp folder and runs `check:freshness -- --github` with `HARNESS_HOME` on it; a failed clone is a warning. No tool logic changed (comments in `check-harness`). Closes when `v1.9.0` is tagged. Closed 2026-10-29: #10 merged on a green `check`, `v1.9.0` tagged.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#10](https://github.com/voidbrain/project-harness/pull/10) |
| Opened | 2026-10-29 |
| Verification | Project trial: marginalia-wars (on 1.6.0) run as the CI step runs it (fresh public clone, `CI=true`, `--github`): `::warning` lines for each file to update and "v1.8.0 is out (this project is on v1.6.0)", exit 0; without a clone, skipped quietly, 2026-10-29. CI: [#10 check success](https://github.com/voidbrain/project-harness/actions/runs/40927859578), 2026-10-29 |
| Reviewed | 2026-10-29 |

</details>

---

### F-009

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-009 | ◻️ P2 | Closed | Project or template: decided at the edit, asked when unsure; PR rules for every project (1.10.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Found 2026-10-29 in openbando: the owner allowed a conflict-only push to a green PR and the agent wrote it into that project's AGENTS as a project rule, although it holds for every project (beside "Open every PR against `main`"), and the owner had said to ask when unsure. Causes: the rule's trigger was "a request that adds a rule" (an "allow X" did not look like one), it sat at the end of Work tracking, "ask" was only in APPLY.md, no check noticed a PR changing harness files, and adapted files did not show which lines are the project's. Release 1.10.0 (decided with the owner): core AGENTS "Changing a harness file" (the edit is the trigger; unsure: ask before editing), `check-freshness` lists the harness files a branch changes (warning, never blocks; project-content files and the template repository excluded), `<!-- project -->` marks for project lines in template sections (APPLY), the PR rules (no stacked PRs, no new work on a green PR, conflict-only pushes allowed) in core AGENTS and here, BACKLOG-RULES on parallel PRs' backlog conflicts. The owner's local apply-harness skill carries the same rule. Closes when `v1.10.0` is tagged. Closed 2026-10-29: #12 merged on a green `check`, `v1.10.0` tagged.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#12](https://github.com/voidbrain/project-harness/pull/12) |
| Opened | 2026-10-29 |
| Verification | Script: `test:tools` 18/18 (a new case: a branch changing AGENTS is listed with the question, README and backlog records are not, never fails), 2026-10-29. Documentation: `check:template`, `check:backlog` |
| Reviewed | 2026-10-29 |

</details>

---

### F-010

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-010 | ◻️ P2 | Closed | Impact map: what must follow a change, reminded on every PR (1.11.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Requested 2026-10-29 from openbando (decided with the owner: a template feature, each project fills its rows). BACKLOG-RULES' consistency rule ("for every modification, check README, AGENTS…") names no derived things, so updates depended on memory: a fence label in TypeScript data had no translation, and clips, guide pages and tips had no record of what they follow. Release 1.11.0: `impact` rows in `.harness.json` (`when` globs, `then`, `run`, `checked`); `check-freshness` lists the rows a branch triggers (warning, never fails; "nothing checks it" when a row has no check); core AGENTS "What follows a change"; BACKLOG-RULES points to the map; APPLY asks for the rows when applying; this repository's own stamp has two rows (core tools copied to tools/, a CHANGELOG step for core and stack changes). Closes when `v1.11.0` is tagged. Closed 2026-10-29: #14 merged on a green `check`, `v1.11.0` tagged on its merge. A first `v1.11.0` tag had been pushed by mistake on the 1.10.0 commit (the merge had not happened yet, the tagging step did not check it) and was deleted within a minute; the release tag is the second one.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#14](https://github.com/voidbrain/project-harness/pull/14) |
| Opened | 2026-10-29 |
| Verification | Script: `test:tools` 19/19 (a new case: rows fire on matching changed files with their command and check, a non-matching row stays quiet, never fails), 2026-10-29. Documentation: `check:template`, `check:backlog` |
| Reviewed | 2026-10-29 |

</details>

---

### F-011

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-011 | ◻️ P2 | Closed | Impact chains, the map as a page, complete rows; plans become records (1.12.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Requested 2026-10-29 from openbando: a change sets off others that must be re-executed in turn ("changes this impact that, requires re-executing this and that"), which flat rows could not say; and a full impact table promised to the owner had not been written down, because the plan lived only in the conversation. Release 1.12.0: `id` / `after` chains, `tools/impact-map.mjs` (run order for `check-freshness`, the map as `docs/agents/impact-map.md`, a CI step keeps it equal), complete and fine-grained rows (AGENTS, APPLY), and plans or promises become backlog records in the same change (AGENTS, BACKLOG-RULES). This repository's own map gains ids and a chain. Closes when `v1.12.0` is tagged. Closed 2026-10-29: #16 merged on a green `check`, `v1.12.0` tagged on its merge.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#16](https://github.com/voidbrain/project-harness/pull/16) |
| Opened | 2026-10-29 |
| Verification | Script: `test:tools` 20/20 (chains in run order, the page with its chains), 2026-10-29. Documentation: `check:template`, `check:backlog` |
| Reviewed | 2026-10-29 |

</details>

---

### F-012

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-012 | ◻️ P2 | Closed | Inputs, wide-reach settings and value couplings in the impact map; audits look outside (1.13.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Requested 2026-10-29 from openbando (decided with the owner: a template rule). Dependencies a path trigger alone misses: a film records an example bando (data, not code), one theme colour reaches every visual output, a mascot timing is copied from three films (a value coupling), and renderer upgrades or external services change outputs without a change here. Release 1.13.0: rows watch the data an output loads and wide-reach settings get their own chained row; a value used in two places has one source or a relation test and a row; audits include upgrades, the CI machine and external services. Closes when `v1.13.0` is tagged. Closed 2026-10-29: #18 merged on a green `check`, `v1.13.0` tagged on its merge.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#18](https://github.com/voidbrain/project-harness/pull/18) |
| Opened | 2026-10-29 |
| Verification | Documentation: `check:template`, `check:backlog`, 2026-10-29 |
| Reviewed | 2026-10-29 |

</details>

---

### F-013

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-013 | ◻️ P2 | Closed | Readable content dependencies, value couplings and outside sources (1.14.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Requested 2026-10-29 from openbando: a readable list of content dependencies and value couplings, and of what outside the repository matters to people. Release 1.14.0: `inputs` on rows, `couplings` and `outside` in `.harness.json`; the map page gains the three sections; `check-freshness` names the other places of a coupled value a branch changes. This repository lists one outside source (GitHub). Closes when `v1.14.0` is tagged. Closed 2026-10-29: #20 merged on a green `check`, `v1.14.0` tagged on its merge.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#20](https://github.com/voidbrain/project-harness/pull/20) |
| Opened | 2026-10-29 |
| Verification | Script: `test:tools` 22/22 (inputs set a row off; a coupling warning names the other places; the page's three sections), 2026-10-29. Documentation: `check:template`, `check:backlog` |
| Reviewed | 2026-10-29 |

</details>

---

## Closed 2026-10-30

### F-014

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-014 | ◻️ P3 | Closed | The impact map links the project's own detailed maps (1.15.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Requested 2026-10-30 from openbando (decided with the owner): its element map links to the impact map, but the impact map, written by this template's tool, knew nothing of project pages and could not link back. Release 1.15.0: `pages` in `.harness.json`, linked at the top of the impact map, relative to it. Closes when `v1.15.0` is tagged. Closed 2026-10-30: #22 merged on a green `check`, `v1.15.0` tagged on its merge.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#22](https://github.com/voidbrain/project-harness/pull/22) |
| Opened | 2026-10-30 |
| Verification | Script: `test:tools` (a new case: pages linked, paths relative to the map), 2026-10-30. Documentation: `check:template`, `check:backlog` |
| Reviewed | 2026-10-30 |

</details>

---

### B-009

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | B-009 | ◻️ P3 | Closed | `impact-map.mjs` did not escape backslashes in table cells (1.15.1) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Found 2026-10-30 by CodeQL (`js/incomplete-sanitization`) on an openbando PR that copied the 1.15.0 tool: a cell escaped pipes but not backslashes, so a cell ending in `\` could join the next column. Patch 1.15.1 escapes backslashes first. Closes when `v1.15.1` is tagged. Closed 2026-10-30: #24 merged on a green `check`, `v1.15.1` tagged on its merge.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#24](https://github.com/voidbrain/project-harness/pull/24) |
| Opened | 2026-10-30 |
| Verification | Script: `test:tools`, `check:template`, 2026-10-30 |
| Reviewed | 2026-10-30 |

</details>

---

### F-015

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-015 | ◻️ P3 | Closed | Code coverage table, per folder, warning on drops (1.16.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Requested 2026-10-30 from openbando (decided with the owner: template and project; information, never a gate). Release 1.16.0: `tools/coverage-table.mjs` (page and baseline from the standard summary; drop warnings in CI), the Angular coverage run over every source file (tried on openbando: a default run left 58 untested files out of the table), AGENTS, APPLY, README. Closes when `v1.16.0` is tagged. Closed 2026-10-30: #26 merged on a green `check`, `v1.16.0` tagged on its merge.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#26](https://github.com/voidbrain/project-harness/pull/26) |
| Opened | 2026-10-30 |
| Verification | Script: `test:tools` 24/24 (a page per folder with untested files; a drop warns, never fails), 2026-10-30; tried on openbando's real summary (5 folders) |
| Reviewed | 2026-10-30 |

</details>

---

### F-016

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-016 | ◻️ P2 | Closed | Coherence fixes from the openbando review (1.17.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Requested 2026-10-30 by the owner after a review of the template against openbando (five inconsistencies; a sixth, the 🧑 waiting list, the owner keeps). (1) The lifecycle table had Implemented → Verified → Closed while the procedure let a record close "when no action remains": records were closed straight from Implemented on "merged, CI green". Now a record closes only from Verified (or cancelled/superseded); automated acceptance is the merged PR's green CI run, cited; one reconcile may verify and close. (2) What the agent may do alone was nowhere: APPLY said "do not commit or push unless the user asks", AGENTS "the owner may merge", and agents merged anyway. Now AGENTS, "What the agent does on its own, and what it asks first"; APPLY's line is scoped to the first application. (3) Records kept "this PR" after merging and their closure was missed (openbando F-028–F-030, F-038 for a day): `check-backlog` fails on a "this PR" line already on the default branch. (4) The coverage page was rewritten in every PR, so every two parallel PRs conflicted: it changes only on purpose or in audits. (5) The tools the process depends on lived in a session scratchpad; the backlog conflict helper kept one side's records and dropped openbando edits (F-024, F-033, B-030, B-031): now `tools/merge-backlog.mjs` (three-way, record by record) and `tools/merge-when-green.mjs` (merges once every check passed; stops on a failure or conflict), both tested. `test:tools` 27/27. Closed 2026-10-30: [#28](https://github.com/voidbrain/project-harness/pull/28) merged on a green `check` (merged by `merge-when-green.mjs` itself), `v1.17.0` tagged on its merge.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#28](https://github.com/voidbrain/project-harness/pull/28); tag `v1.17.0` |
| Opened | 2026-10-30 |
| Verification | Script · 2026-10-30 · `test:tools` 27/27 (new: stale "this PR", merge-backlog three ways, merge-when-green with a fake gh), `check:template`; [#28](https://github.com/voidbrain/project-harness/pull/28) CI passed |
| Reviewed | 2026-10-30 |

</details>

### B-010

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | B-010 | ◻️ P1 | Closed | `check-backlog` took a quoted mention of the placeholder for one (1.17.1) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Found 2026-10-30 on openbando: its 1.17.0 reconcile note quoted the placeholder phrase while describing the new rule; the line passed on its own PR (new there) and, once merged, failed `check:backlog` on every later PR. The check now ignores the phrase in quotes or backticks; `test:tools` covers a quoted mention already on the default branch (27/27). Verified and closed 2026-10-30: [#30](https://github.com/voidbrain/project-harness/pull/30) merged on a green `check`, `v1.17.1` tagged on its merge.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#30](https://github.com/voidbrain/project-harness/pull/30); tag `v1.17.1`; openbando [#245](https://github.com/voidbrain/openbando/pull/245) (the note reworded) |
| Opened | 2026-10-30 |
| Verification | Script · 2026-10-30 · `test:tools` 27/27, `check:template`; [#30](https://github.com/voidbrain/project-harness/pull/30) CI passed |
| Reviewed | 2026-10-30 |

</details>

### F-017

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-017 | ◻️ P2 | Closed | A recap for records waiting for a person: issue, reproduce, check (1.18.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Requested 2026-10-30 by the owner, reviewing openbando's 🧑 records ("not always easy to understand"): after the human-action line, a very small summary of the issue, how to reproduce it and what to check. BACKLOG-RULES and the legend define the table; `check-backlog` requires it on 🧑 records a branch adds or changes (older ones keep passing until touched, so the release is minor). `test:tools` 28/28. Verified and closed 2026-10-30: [#32](https://github.com/voidbrain/project-harness/pull/32) merged on a green `check`, `v1.18.0` tagged on its merge.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#32](https://github.com/voidbrain/project-harness/pull/32); tag `v1.18.0` |
| Opened | 2026-10-30 |
| Verification | Script · 2026-10-30 · `test:tools` 28/28 (new: a new 🧑 record without the recap fails, with it passes, an untouched old one passes), `check:template`; [#32](https://github.com/voidbrain/project-harness/pull/32) CI passed |
| Reviewed | 2026-10-30 |

</details>

### F-018

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-018 | ◻️ P2 | Closed | A PR's placeholder can no longer reach the default branch; the watcher survives GitHub timeouts (1.19.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Decided 2026-10-30 with the owner, after openbando's `check:backlog` failed on every PR twice in one day: a merged "this PR" line (its 1.17.0 note, then #250's B-029 record) is on the default branch, where the 1.17.0 check fails every other PR until someone fixes it. Now `check-backlog` fails on a PR's own CI run when the branch adds the placeholder, naming the number; the rule says to write the number right after opening the PR. The same day GitHub timed out for minutes and `merge-when-green` crashed on the first failed `gh` call: it now retries (ten failures in a row give up). `test:tools` 28/28. Verified and closed 2026-10-30: [#34](https://github.com/voidbrain/project-harness/pull/34) merged on a green `check`, `v1.19.0` tagged on its merge.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#34](https://github.com/voidbrain/project-harness/pull/34); tag `v1.19.0`; openbando [#251](https://github.com/voidbrain/openbando/pull/251) (the second unblock) |
| Opened | 2026-10-30 |
| Verification | Script · 2026-10-30 · `test:tools` 28/28 (new cases: a placeholder added on a PR run fails with the number, locally passes; gh failing twice then answering merges, ten failures give up); [#34](https://github.com/voidbrain/project-harness/pull/34) CI passed |
| Reviewed | 2026-10-30 |

</details>

### B-011

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | B-011 | ◻️ P2 | Closed | `merge-backlog` brought back archived records; `merge-when-green` stopped on a stale failure (1.19.1) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Found 2026-10-30 on their first day. Resolving #33's backlog conflict, `merge-backlog` kept main's F-017 although the branch had archived it (the tool only looked at records the branch still had). Watching #34, `merge-when-green` read the previous run's failed `check` right after a push and stopped. Both fixed, both covered in `test:tools` (28/28). Verified and closed 2026-10-30: [#35](https://github.com/voidbrain/project-harness/pull/35) merged on a green `check`, `v1.19.1` tagged on its merge.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#35](https://github.com/voidbrain/project-harness/pull/35); tag `v1.19.1`; found on [#33](https://github.com/voidbrain/project-harness/pull/33) and [#34](https://github.com/voidbrain/project-harness/pull/34) |
| Opened | 2026-10-30 |
| Verification | Script · 2026-10-30 · `test:tools` 28/28 (an archived record stays gone; a failure counts on its second sighting); [#35](https://github.com/voidbrain/project-harness/pull/35) CI passed |
| Reviewed | 2026-10-30 |

</details>

## Closed 2026-10-31

### F-019

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-019 | ◻️ P2 | Closed | One backlog archive per year, in closing-date order (1.20.0) |

💻 **→ Human action required: No**<br />None: closed.

**Next action / closure evidence:** Decided 2026-10-30 with the owner, after openbando's records closed on 29 and 30 October were appended to its 28 October archive: one archive per year, `docs/archive/backlog-<year>.md`, a `## Closed <date>` heading per day. `check-backlog` now counts every published archive line across all archive files (a record may move between them, nothing may vanish; the folder README is exempt) and fails on a record whose last "closed <date>" is not its file's year. This repository's own archive moved to `backlog-2026.md`. `test:tools` 29/29. Verified and closed 2026-10-31: [#37](https://github.com/voidbrain/project-harness/pull/37) merged on a green `check` ([run 41131710040](https://github.com/voidbrain/project-harness/actions/runs/41131710040); its first commit's run failed on the placeholder, as 1.19.0 intends), `v1.20.0` tagged; openbando [#264](https://github.com/voidbrain/openbando/pull/264) reconciled with every job green.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#37](https://github.com/voidbrain/project-harness/pull/37); found on openbando's `docs/archive/backlog-2026-10-28.md` |
| Opened | 2026-10-30 |
| Verification | Script · 2026-10-30 · `test:tools` 29/29 (a record moved to a year's archive under new headings passes; a line lost from every archive fails; a record closed in another year fails); [#37](https://github.com/voidbrain/project-harness/pull/37) CI passed |
| Reviewed | 2026-10-31 |

</details>

---

### F-020

| Signal | ID | Priority | Status | Item |
|:---:|---|---|---|---|
| 🔵 | F-020 | ◻️ P3 | Closed | A new finding about the same behaviour goes into its record, not a new ID (1.20.1) |

💻 **→ Human action required: No**<br />No action remains; release v1.20.1 is tagged.

**Next action / closure evidence:** Found 2026-10-31 by the owner on openbando: a loose paragraph between two records ("New findings reuse an existing ID when they concern the same behavior"), left from the old table layout, was the only place this rule lived; next to "never reuse an ID" it read as a contradiction. BACKLOG-RULES now says it beside the ID rule: never reuse an ID for a different item; a new finding about the same behaviour (a failed check, a follow-up, a regression) goes into that record, reopened if it was closed. Wording only.

<details>
<summary>PR history, dates and verification</summary>

| Field | Value |
|---|---|
| PR / evidence | [#38](https://github.com/voidbrain/project-harness/pull/38); found on openbando's backlog 2026-10-31 |
| Opened | 2026-10-31 |
| Verification | Documentation · 2026-10-31 · [CI run 41152418062](https://github.com/voidbrain/project-harness/actions/runs/41152418062), check and all steps green; published v1.20.1 tag. Closed 2026-10-31. |
| Reviewed | 2026-10-31 |

</details>

---


#### Full template audit, 2026-10-31

Closed 2026-10-31: restarted against merged #44 and published the [full audit](../audits/2026-10-31.md) in [#45](https://github.com/voidbrain/project-harness/pull/45), merged at a0e2d0561a81d8d3cc049f4e7a44947ef700e4bc. [CI 41205627978](https://github.com/voidbrain/project-harness/actions/runs/41205627978) and every step passed: 56 fixtures, template/backlog/integration metadata and impact map checks. Reviewed README, AGENTS/area notes, BACKLOG/RULES, style guide and current outside sources; corrected conflicting summaries and explicit required/conditional procedure triggers. No consumer or personal installation changed. Audit maintenance is complete; this does not close B-011, B-012, F-023/F-024 or other release records while their tag publication remains pending. Live-runtime, semantic/security and portability limits are explicit in the dated audit.


#### Cumulative v2.2.2 publication and closure, 2026-10-31

Closed 2026-10-31: the seven outcomes below were already implemented/verified and shared only a publication dependency. [#50](https://github.com/voidbrain/project-harness/pull/50) merged after every PR check passed. Its one-time publication workflow reran source checks at 0764a362d3c81d828ff6f1bf936e3a2782f19339 and published annotated v2.2.2 without moving any existing ref. [Run 41221315726](https://github.com/voidbrain/project-harness/actions/runs/41221315726) verify/publish jobs and every step passed. Remote tag object 159845274a3e89323ab27b4d6477552d1974c3a0 and peeled commit independently verified. The temporary workflow is removed by the archive PR. Earlier unpublished tag plans are superseded by the cumulative release. No consumer adoption or human acceptance is pending.

#### Pre-publication maintenance history

The following notes are retained from the ledger before publication; their pending-tag statements describe that earlier state and are resolved by the evidence above.

2026-10-31: Agent-owned publication attempt for approved v2.2.2 at verified main commit 0764a362d3c81d828ff6f1bf936e3a2782f19339. Direct shell Git failed its write-authentication test; the connector supports commits/PR merges but no tag operation. A one-time repository workflow reruns source checks, creates only the exact approved tag without force, and verifies the remote ref. Remove this temporary workflow when publication is verified and the seven records are archived. Publication [#50](https://github.com/voidbrain/project-harness/pull/50); all 56 fixtures and template/backlog checks pass locally. No tag or closure is claimed yet.

2026-10-31: Reviewed all seven active records for actual closure: implementation and recorded checks are complete. Grouped them under Awaiting publication and superseded separate unpublished tag requests with one cumulative v2.2.2 release. Verified prerequisite commit ancestry; remote refs contain no published v2.x tag. No outcome is prematurely marked Closed. Review [#49](https://github.com/voidbrain/project-harness/pull/49).

2026-10-31: Corrected B-011, B-012 and F-021–F-025 from Human action required Yes to No: release publication is already authorized and agent-owned. Blocked status now names the missing tag-write capability and resume condition. [#48](https://github.com/voidbrain/project-harness/pull/48). No new approval or human acceptance is requested.

2026-10-31: Documentation clarification (2.2.2): separate capability assessment, MCP recommendations, solution profiles and shared skills in README and matching instructions. Requirements and optional adoption remain unchanged. [#47](https://github.com/voidbrain/project-harness/pull/47); local template/backlog checks and all 56 fixtures pass. [CI 41207111207](https://github.com/voidbrain/project-harness/actions/runs/41207111207) and every job step passed; merged as cc9428d. Agent-owned v2.2.2 tag publication is blocked by the same unavailable write capability. No consumer action is a gate.

Completed audit maintenance is [archived](backlog-2026.md#full-template-audit-2026-10-31); B-011, B-012, F-023 and F-024 retain only owned release publication. Evidence [#46](https://github.com/voidbrain/project-harness/pull/46).

### B-011

**Bind merge requests to the inspected commit (reopened, 2.2.1)**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None: closed after verified v2.2.2 publication.

| | |
|---|---|
| **Issue** | The merge watcher can inspect a green head and then merge a different head if the branch moves before the merge request. |
| **Reproduce** | Mock gh between pr view and pr merge; inspect whether the request includes the inspected head. |
| **Check** | Merge uses --match-head-commit; a moved head cannot be merged using stale check evidence. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-10-31: cumulative [v2.2.2](https://github.com/voidbrain/project-harness/tree/v2.2.2) is published. Annotated tag object 159845274a3e89323ab27b4d6477552d1974c3a0 resolves to verified main commit 0764a362d3c81d828ff6f1bf936e3a2782f19339, containing all recorded implementation/fix commits. [Publication run 41221315726](https://github.com/voidbrain/project-harness/actions/runs/41221315726) passed every verify/publish step, including all 56 fixtures and template/backlog/integration checks. Remote ref and target were independently read through GitHub and fetched with Git. No action remains for this outcome.

**Estimates:** Small remaining-effort category; ~100% complete. Reassessed 2026-10-31: the previously shared publication dependency is resolved and the record is closed; zero implementation, verification or publication work remains. The earlier ~90% estimate described the pre-publication state.

| Field | Value |
|---|---|
| PR / evidence | [#35](https://github.com/voidbrain/project-harness/pull/35), v1.19.1; reopened by the 2026-10-31 full audit; [#45](https://github.com/voidbrain/project-harness/pull/45) |
| Opened | 2026-10-30 |
| Verification | Unit/integration · 2026-10-31 · [CI 41205627978](https://github.com/voidbrain/project-harness/actions/runs/41205627978), every step and all 56 owned fixtures passed; merged #45. Live host/client/compiler limits remain as recorded in the audit. |
| Prior reconciliation | Evidence [#46](https://github.com/voidbrain/project-harness/pull/46); release tag remains the only closure dependency. |
| Publication blocker | Resolved 2026-10-31 by the approved one-time repository workflow in #50; no new secret or repository setting was needed. |
| Prior actor reassessment | 2026-10-31: no human decision or acceptance is required. Tool limitation changes status to Blocked; remaining effort and ~90% estimate are unchanged. |
| Superseded release plan | v2.2.1 at a0e2d05; unpublished, retained as history. Current closure target is the cumulative v2.2.2 release. |
| Closure review | 2026-10-31: all implementation commits are ancestors of main; no independent implementation/acceptance gap remains. Review [#49](https://github.com/voidbrain/project-harness/pull/49). |
| Publication verification | 2026-10-31: annotated v2.2.2 tag and exact target verified; [run 41221315726](https://github.com/voidbrain/project-harness/actions/runs/41221315726) all steps success; [#50](https://github.com/voidbrain/project-harness/pull/50). |
| Closure maintenance | [PR #51](https://github.com/voidbrain/project-harness/pull/51); original IDs, Opened dates and prior verification preserved. |
| Reviewed | 2026-10-31 |

</details>

---

### B-012

**Respect Angular version exceptions in convention checks (2.2.1)**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None: closed after verified v2.2.2 publication.

| | |
|---|---|
| **Issue** | Written rules adapt to the project version, but the convention checker rejected explicit standalone and OnPush settings on older Angular projects. |
| **Reproduce** | Run the checker on fixture workspaces at Angular 18, 20, 21 and 22 and on an uninstalled cross-major range. |
| **Check** | Only enforce standalone defaults at v20+ and OnPush defaults at v22+; unknown installed version does not invent a default. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-10-31: cumulative [v2.2.2](https://github.com/voidbrain/project-harness/tree/v2.2.2) is published. Annotated tag object 159845274a3e89323ab27b4d6477552d1974c3a0 resolves to verified main commit 0764a362d3c81d828ff6f1bf936e3a2782f19339, containing all recorded implementation/fix commits. [Publication run 41221315726](https://github.com/voidbrain/project-harness/actions/runs/41221315726) passed every verify/publish step, including all 56 fixtures and template/backlog/integration checks. Remote ref and target were independently read through GitHub and fetched with Git. No action remains for this outcome.

**Estimates:** Small remaining-effort category; ~100% complete. Reassessed 2026-10-31: the previously shared publication dependency is resolved and the record is closed; zero implementation, verification or publication work remains. The earlier ~90% estimate described the pre-publication state.

| Field | Value |
|---|---|
| PR / evidence | Owner-requested full audit, 2026-10-31; [#45](https://github.com/voidbrain/project-harness/pull/45) |
| Opened | 2026-10-31 |
| Verification | Unit/integration · 2026-10-31 · [CI 41205627978](https://github.com/voidbrain/project-harness/actions/runs/41205627978), every step and all 56 owned fixtures passed; merged #45. Live host/client/compiler limits remain as recorded in the audit. |
| Prior reconciliation | Evidence [#46](https://github.com/voidbrain/project-harness/pull/46); release tag remains the only closure dependency. |
| Publication blocker | Resolved 2026-10-31 by the approved one-time repository workflow in #50; no new secret or repository setting was needed. |
| Prior actor reassessment | 2026-10-31: no human decision or acceptance is required. Tool limitation changes status to Blocked; remaining effort and ~90% estimate are unchanged. |
| Superseded release plan | v2.2.1 at a0e2d05; unpublished, retained as history. Current closure target is the cumulative v2.2.2 release. |
| Closure review | 2026-10-31: all implementation commits are ancestors of main; no independent implementation/acceptance gap remains. Review [#49](https://github.com/voidbrain/project-harness/pull/49). |
| Publication verification | 2026-10-31: annotated v2.2.2 tag and exact target verified; [run 41221315726](https://github.com/voidbrain/project-harness/actions/runs/41221315726) all steps success; [#50](https://github.com/voidbrain/project-harness/pull/50). |
| Closure maintenance | [PR #51](https://github.com/voidbrain/project-harness/pull/51); original IDs, Opened dates and prior verification preserved. |
| Reviewed | 2026-10-31 |

</details>

---

### F-021

**Compact active records and mandatory recaps (2.0.0)**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None: closed after verified v2.2.2 publication.

| | |
|---|---|
| **Issue** | Agent-owned and untouched records can omit recaps; long visible actions make the ledger hard to scan. |
| **Reproduce** | Run the old validator on an agent-owned record without a recap; read a ledger with long next actions. |
| **Check** | Every record requires all three recap rows and estimates; actions and history stay collapsed with no evidence lost. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-10-31: cumulative [v2.2.2](https://github.com/voidbrain/project-harness/tree/v2.2.2) is published. Annotated tag object 159845274a3e89323ab27b4d6477552d1974c3a0 resolves to verified main commit 0764a362d3c81d828ff6f1bf936e3a2782f19339, containing all recorded implementation/fix commits. [Publication run 41221315726](https://github.com/voidbrain/project-harness/actions/runs/41221315726) passed every verify/publish step, including all 56 fixtures and template/backlog/integration checks. Remote ref and target were independently read through GitHub and fetched with Git. No action remains for this outcome.

**Estimates:** Small remaining-effort category; ~100% complete. Reassessed 2026-10-31: the previously shared publication dependency is resolved and the record is closed; zero implementation, verification or publication work remains. The earlier ~90% estimate described the pre-publication state.

| Field | Value |
|---|---|
| PR / evidence | Owner request from OpenBando, 2026-10-31; [#39](https://github.com/voidbrain/project-harness/pull/39) |
| Opened | 2026-10-31 |
| Verification | Documentation/tool fixtures · 2026-10-31 · [CI 41196190379](https://github.com/voidbrain/project-harness/actions/runs/41196190379), every job step green; all 29 fixtures pass. Completed consumer trial: OpenBando’s 20 prior records passed the validator. Publication verified on 2026-10-31 by the annotated v2.2.2 remote tag. |
| Prior audit reassessment | 2026-10-31: ownership and current evidence reviewed; remaining tag task unchanged, Small/~90% remains valid. |
| Publication blocker | Resolved 2026-10-31 by the approved one-time repository workflow in #50; no new secret or repository setting was needed. |
| Prior actor reassessment | 2026-10-31: no human decision or acceptance is required. Tool limitation changes status to Blocked; remaining effort and ~90% estimate are unchanged. |
| Superseded release plan | v2.0.0 at da68177; unpublished, retained as history. Current closure target is the cumulative v2.2.2 release. |
| Closure review | 2026-10-31: all implementation commits are ancestors of main; no independent implementation/acceptance gap remains. Review [#49](https://github.com/voidbrain/project-harness/pull/49). |
| Publication verification | 2026-10-31: annotated v2.2.2 tag and exact target verified; [run 41221315726](https://github.com/voidbrain/project-harness/actions/runs/41221315726) all steps success; [#50](https://github.com/voidbrain/project-harness/pull/50). |
| Closure maintenance | [PR #51](https://github.com/voidbrain/project-harness/pull/51); original IDs, Opened dates and prior verification preserved. |
| Reviewed | 2026-10-31 |

</details>

---

### F-022

**Reject foreign backlog actions and downstream release gates (2.0.1)**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None: closed after verified v2.2.2 publication.

| | |
|---|---|
| **Issue** | F-021 assigned a consumer reconciliation here despite the existing one-repository rule. |
| **Reproduce** | Read F-021’s former next action and APPLY’s former required consumer-trial step. |
| **Check** | No foreign action remains; rules reject it in any record field and keep master acceptance independent of derived-project adoption. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-10-31: cumulative [v2.2.2](https://github.com/voidbrain/project-harness/tree/v2.2.2) is published. Annotated tag object 159845274a3e89323ab27b4d6477552d1974c3a0 resolves to verified main commit 0764a362d3c81d828ff6f1bf936e3a2782f19339, containing all recorded implementation/fix commits. [Publication run 41221315726](https://github.com/voidbrain/project-harness/actions/runs/41221315726) passed every verify/publish step, including all 56 fixtures and template/backlog/integration checks. Remote ref and target were independently read through GitHub and fetched with Git. No action remains for this outcome.

**Estimates:** Small remaining-effort category; ~100% complete. Reassessed 2026-10-31: the previously shared publication dependency is resolved and the record is closed; zero implementation, verification or publication work remains. The earlier ~90% estimate described the pre-publication state.

| Field | Value |
|---|---|
| PR / evidence | Owner report 2026-10-31; [#40](https://github.com/voidbrain/project-harness/pull/40); [#41](https://github.com/voidbrain/project-harness/pull/41) (evidence reconciliation) |
| Opened | 2026-10-31 |
| Verification | Documentation · 2026-10-31 · [CI 41197249696](https://github.com/voidbrain/project-harness/actions/runs/41197249696) green; template, backlog and 29 fixture checks passed. Publication verified on 2026-10-31 by the annotated v2.2.2 remote tag. |
| Prior audit reassessment | 2026-10-31: ownership and current evidence reviewed; remaining tag task unchanged, Small/~90% remains valid. |
| Publication blocker | Resolved 2026-10-31 by the approved one-time repository workflow in #50; no new secret or repository setting was needed. |
| Prior actor reassessment | 2026-10-31: no human decision or acceptance is required. Tool limitation changes status to Blocked; remaining effort and ~90% estimate are unchanged. |
| Superseded release plan | v2.0.1 at 9c3abc6; unpublished, retained as history. Current closure target is the cumulative v2.2.2 release. |
| Closure review | 2026-10-31: all implementation commits are ancestors of main; no independent implementation/acceptance gap remains. Review [#49](https://github.com/voidbrain/project-harness/pull/49). |
| Publication verification | 2026-10-31: annotated v2.2.2 tag and exact target verified; [run 41221315726](https://github.com/voidbrain/project-harness/actions/runs/41221315726) all steps success; [#50](https://github.com/voidbrain/project-harness/pull/50). |
| Closure maintenance | [PR #51](https://github.com/voidbrain/project-harness/pull/51); original IDs, Opened dates and prior verification preserved. |
| Reviewed | 2026-10-31 |

</details>

---

### F-023

**Optional MCP recommendations, discovery and guided host setup**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None: closed after verified v2.2.2 publication.

| | |
|---|---|
| **Issue** | Projects lack a reproducible way to select useful capabilities and distinguish recommendation from connection. |
| **Reproduce** | Use a fixture Angular workspace or a project with no integration selections; run the MCP helper. |
| **Check** | No selections still work; candidates and sources are explicit; snippets are client-specific; offline/permission/runtime limits are honest. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-10-31: cumulative [v2.2.2](https://github.com/voidbrain/project-harness/tree/v2.2.2) is published. Annotated tag object 159845274a3e89323ab27b4d6477552d1974c3a0 resolves to verified main commit 0764a362d3c81d828ff6f1bf936e3a2782f19339, containing all recorded implementation/fix commits. [Publication run 41221315726](https://github.com/voidbrain/project-harness/actions/runs/41221315726) passed every verify/publish step, including all 56 fixtures and template/backlog/integration checks. Remote ref and target were independently read through GitHub and fetched with Git. No action remains for this outcome.

**Estimates:** Small remaining-effort category; ~100% complete. Reassessed 2026-10-31: the previously shared publication dependency is resolved and the record is closed; zero implementation, verification or publication work remains. The earlier ~90% estimate described the pre-publication state.

| Field | Value |
|---|---|
| PR / evidence | Owner request 2026-10-31; [#42](https://github.com/voidbrain/project-harness/pull/42); [#43](https://github.com/voidbrain/project-harness/pull/43) (evidence reconciliation) |
| Opened | 2026-10-31 |
| Verification | Unit/integration · 2026-10-31 · [CI 41205627978](https://github.com/voidbrain/project-harness/actions/runs/41205627978), every step and all 56 owned fixtures passed; merged #45. Live host/client/compiler limits remain as recorded in the audit. |
| Audit follow-up | Full restart against merged #44; [#45](https://github.com/voidbrain/project-harness/pull/45) |
| Prior reconciliation | Evidence [#46](https://github.com/voidbrain/project-harness/pull/46); release tag remains the only closure dependency. |
| Prior documentation reassessment | 2026-10-31: headings separated without scope/acceptance changes; Small/~90% remains valid; tag publication pending. |
| Publication blocker | Resolved 2026-10-31 by the approved one-time repository workflow in #50; no new secret or repository setting was needed. |
| Prior actor reassessment | 2026-10-31: no human decision or acceptance is required. Tool limitation changes status to Blocked; remaining effort and ~90% estimate are unchanged. |
| Superseded release plan | v2.1.0 at 658208a, followed by correction v2.2.1 at a0e2d05; unpublished, retained as history. Current closure target is the cumulative v2.2.2 release. |
| Closure review | 2026-10-31: all implementation commits are ancestors of main; no independent implementation/acceptance gap remains. Review [#49](https://github.com/voidbrain/project-harness/pull/49). |
| Publication verification | 2026-10-31: annotated v2.2.2 tag and exact target verified; [run 41221315726](https://github.com/voidbrain/project-harness/actions/runs/41221315726) all steps success; [#50](https://github.com/voidbrain/project-harness/pull/50). |
| Closure maintenance | [PR #51](https://github.com/voidbrain/project-harness/pull/51); original IDs, Opened dates and prior verification preserved. |
| Reviewed | 2026-10-31 |

</details>

---

### F-024

**Optional solution coordinator profile and combined backlog dashboard**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None: closed after verified v2.2.2 publication.

| | |
|---|---|
| **Issue** | Multi-repository solutions need their own integration backlog while components retain authoritative records. |
| **Reproduce** | Apply the solution fragment to a fixture coordinator with independent component checkouts and qualified links. |
| **Check** | Show separate solution/component status, immutable source refs, archive links and Unknown failures; never edit components or average completion. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-10-31: cumulative [v2.2.2](https://github.com/voidbrain/project-harness/tree/v2.2.2) is published. Annotated tag object 159845274a3e89323ab27b4d6477552d1974c3a0 resolves to verified main commit 0764a362d3c81d828ff6f1bf936e3a2782f19339, containing all recorded implementation/fix commits. [Publication run 41221315726](https://github.com/voidbrain/project-harness/actions/runs/41221315726) passed every verify/publish step, including all 56 fixtures and template/backlog/integration checks. Remote ref and target were independently read through GitHub and fetched with Git. No action remains for this outcome.

**Estimates:** Small remaining-effort category; ~100% complete. Reassessed 2026-10-31: the previously shared publication dependency is resolved and the record is closed; zero implementation, verification or publication work remains. The earlier ~90% estimate described the pre-publication state.

| Field | Value |
|---|---|
| PR / evidence | Owner request 2026-10-31; [#42](https://github.com/voidbrain/project-harness/pull/42); [#43](https://github.com/voidbrain/project-harness/pull/43) (evidence reconciliation) |
| Opened | 2026-10-31 |
| Verification | Unit/integration · 2026-10-31 · [CI 41205627978](https://github.com/voidbrain/project-harness/actions/runs/41205627978), every step and all 56 owned fixtures passed; merged #45. Live host/client/compiler limits remain as recorded in the audit. |
| Audit follow-up | Full restart against merged #44; [#45](https://github.com/voidbrain/project-harness/pull/45) |
| Prior reconciliation | Evidence [#46](https://github.com/voidbrain/project-harness/pull/46); release tag remains the only closure dependency. |
| Prior documentation reassessment | 2026-10-31: headings separated without scope/acceptance changes; Small/~90% remains valid; tag publication pending. |
| Publication blocker | Resolved 2026-10-31 by the approved one-time repository workflow in #50; no new secret or repository setting was needed. |
| Prior actor reassessment | 2026-10-31: no human decision or acceptance is required. Tool limitation changes status to Blocked; remaining effort and ~90% estimate are unchanged. |
| Superseded release plan | v2.1.0 at 658208a, followed by correction v2.2.1 at a0e2d05; unpublished, retained as history. Current closure target is the cumulative v2.2.2 release. |
| Closure review | 2026-10-31: all implementation commits are ancestors of main; no independent implementation/acceptance gap remains. Review [#49](https://github.com/voidbrain/project-harness/pull/49). |
| Publication verification | 2026-10-31: annotated v2.2.2 tag and exact target verified; [run 41221315726](https://github.com/voidbrain/project-harness/actions/runs/41221315726) all steps success; [#50](https://github.com/voidbrain/project-harness/pull/50). |
| Closure maintenance | [PR #51](https://github.com/voidbrain/project-harness/pull/51); original IDs, Opened dates and prior verification preserved. |
| Reviewed | 2026-10-31 |

</details>

---

### F-025

**Portable shared harness skill and reviewed skill discovery (2.2.0)**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None: closed after verified v2.2.2 publication.

| | |
|---|---|
| **Issue** | A personal apply-harness skill is unavailable to other clones, duplicates procedure and relies on a derived repository; discovery advice treats popularity as quality. |
| **Reproduce** | Compare the supplied personal skills with a fresh harness checkout and its authoritative APPLY.md. |
| **Check** | Shared entry point reads authoritative rules, has no fixed personal path or downstream authority; optional discovery reviews sources, scope and actual client compatibility. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-10-31: cumulative [v2.2.2](https://github.com/voidbrain/project-harness/tree/v2.2.2) is published. Annotated tag object 159845274a3e89323ab27b4d6477552d1974c3a0 resolves to verified main commit 0764a362d3c81d828ff6f1bf936e3a2782f19339, containing all recorded implementation/fix commits. [Publication run 41221315726](https://github.com/voidbrain/project-harness/actions/runs/41221315726) passed every verify/publish step, including all 56 fixtures and template/backlog/integration checks. Remote ref and target were independently read through GitHub and fetched with Git. No action remains for this outcome.

**Estimates:** Small remaining-effort category; ~100% complete. Reassessed 2026-10-31: the previously shared publication dependency is resolved and the record is closed; zero implementation, verification or publication work remains. The earlier ~90% estimate described the pre-publication state.

| Field | Value |
|---|---|
| PR / evidence | Owner-supplied skills and proceed instruction, 2026-10-31; [#44](https://github.com/voidbrain/project-harness/pull/44) |
| Opened | 2026-10-31 |
| Verification | Template/backlog checks and all 45 fixtures passed locally, 2026-10-31; [CI 41204390779](https://github.com/voidbrain/project-harness/actions/runs/41204390779) and every job step passed; merged as 72e223d; no live-client installation attempted |
| Publication blocker | Resolved 2026-10-31 by the approved one-time repository workflow in #50; no new secret or repository setting was needed. |
| Prior actor reassessment | 2026-10-31: no human decision or acceptance is required. Tool limitation changes status to Blocked; remaining effort and ~90% estimate are unchanged. |
| Superseded release plan | v2.2.0 at 72e223d; unpublished, retained as history. Current closure target is the cumulative v2.2.2 release. |
| Closure review | 2026-10-31: all implementation commits are ancestors of main; no independent implementation/acceptance gap remains. Review [#49](https://github.com/voidbrain/project-harness/pull/49). |
| Publication verification | 2026-10-31: annotated v2.2.2 tag and exact target verified; [run 41221315726](https://github.com/voidbrain/project-harness/actions/runs/41221315726) all steps success; [#50](https://github.com/voidbrain/project-harness/pull/50). |
| Closure maintenance | [PR #51](https://github.com/voidbrain/project-harness/pull/51); original IDs, Opened dates and prior verification preserved. |
| Reviewed | 2026-10-31 |

</details>

---

### F-031

**Complete the full eight-area harness audit**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None for this audit outcome; related release-dependent fixes remain on their own active records.

| | |
|---|---|
| **Issue** | The newly introduced procedure needs a real full repository review, not only a scoped tooling report. |
| **Reproduce** | Review baseline da37088 and previous dated audit; trace tools, profile contracts, delivery evidence and every active record. |
| **Check** | Dated full report/manifest covers all eight areas, confirms findings with evidence, tracks unresolved work, reconciles CI and preserves historical reports. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Verified and closed 2026-10-31: #55 merged at bc7d743 after every step of CI run 41228352936 passed; dated report, full manifest, findings and tracking are complete. No audit-specific action remains. B-013/B-014 and F-026–F-030 retain their independent publication criteria.

**Estimates:** No remaining audit effort; ~100% complete. Report/tracking and merged green CI establish acceptance; publication is not this audit outcome’s closure criterion. Estimated 2026-10-31; not acceptance evidence.

| Field | Value |
|---|---|
| PR / evidence | [#55](https://github.com/voidbrain/project-harness/pull/55); [Full audit](../audits/2026-10-31-full-harness.md) |
| Opened | 2026-10-31 |
| Verification | Automated and source review · 2026-10-31 · 72 fixtures; all #55 CI steps passed in [run 41228352936](https://github.com/voidbrain/project-harness/actions/runs/41228352936); report/manifest on main |
| Closure maintenance | [#56](https://github.com/voidbrain/project-harness/pull/56) |
| Reviewed | 2026-10-31 |

</details>

---

### B-013

**Contain configured fork merges inside the project checkout**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None; verified and closed on the published v3.1.1 release.

| | |
|---|---|
| **Issue** | check-harness --merge trusted mapped destinations and could modify a sibling file or Git metadata. |
| **Reproduce** | Run the regression fixture with ../sibling/victim.mjs or a symlink pointing outside the project; the former helper merged and rewrote the sibling. |
| **Check** | All destinations preflight before any write; traversal, Git metadata and symlink escapes leave targets and stamp unchanged; valid fork/conflict behavior stays covered. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Verified and closed 2026-10-31: annotated v3.1.1 points to approved main commit 7a81b930c5cbd689b8db9d4c74f9dd42ec1e7031; publication run 41243779205 passed every verify/publish step. No remaining action. Prior implementation/publication path (historical): Fix and failing-before/passing-after fixture exist. Merged #55 after green CI 41228352936; publish cumulative 3.1.1 and close on its tag; no consumer trial needed.

**Estimates:** No remaining effort; ~100% complete, after observed tag publication. Prior estimate (historical): Small remaining effort; ~90% complete. Local and merged #55 CI evidence exists; publication remains. Estimated 2026-10-31; not acceptance evidence.

| Field | Value |
|---|---|
| PR / evidence | [#55](https://github.com/voidbrain/project-harness/pull/55); [Full audit](../audits/2026-10-31-full-harness.md#confirmed-findings) |
| Opened | 2026-10-31 |
| Verification | Automated/local review · 2026-10-31 · 72 fixtures and all #55 CI steps passed in run 41228352936; tag publication pending |
| Publication verification | 2026-10-31 · annotated [v3.1.1](https://github.com/voidbrain/project-harness/tree/v3.1.1) at 7a81b93; [publication run 41243779205](https://github.com/voidbrain/project-harness/actions/runs/41243779205) all steps passed; [#57](https://github.com/voidbrain/project-harness/pull/57). |
| Closure maintenance | [#58](https://github.com/voidbrain/project-harness/pull/58) |
| Reviewed | 2026-10-31 |

</details>

---

### B-014

**Preserve enforced coverage checks for main-baseline folders**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None; verified and closed on the published v3.1.1 release.

| | |
|---|---|
| **Issue** | Removing a display folder from config hid its coverage regression when another folder kept total coverage unchanged. |
| **Reproduce** | Baseline both folders at 90%; measure 80% and 100%, omit the first folder from configured folders; the former helper returned success. |
| **Check** | Opt-in enforcement checks every baseline folder regardless of displayed rows; the regression fails while default warning mode remains compatible. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Verified and closed 2026-10-31: annotated v3.1.1 points to approved main commit 7a81b930c5cbd689b8db9d4c74f9dd42ec1e7031; publication run 41243779205 passed every verify/publish step. No remaining action. Prior implementation/publication path (historical): Fix and failing-before/passing-after fixture exist. All #55 CI steps passed; publish cumulative 3.1.1 and close on its tag. Reviewed coverage policy changes remain explicit decisions.

**Estimates:** No remaining effort; ~100% complete, after observed tag publication. Prior estimate (historical): Small remaining effort; ~90% complete. Local and merged #55 CI evidence exists; publication remains. Estimated 2026-10-31; not acceptance evidence.

| Field | Value |
|---|---|
| PR / evidence | [#55](https://github.com/voidbrain/project-harness/pull/55); [Full audit](../audits/2026-10-31-full-harness.md#confirmed-findings) |
| Opened | 2026-10-31 |
| Verification | Automated/local review · 2026-10-31 · 72 fixtures and all #55 CI steps passed in run 41228352936; tag publication pending |
| Publication verification | 2026-10-31 · annotated [v3.1.1](https://github.com/voidbrain/project-harness/tree/v3.1.1) at 7a81b93; [publication run 41243779205](https://github.com/voidbrain/project-harness/actions/runs/41243779205) all steps passed; [#57](https://github.com/voidbrain/project-harness/pull/57). |
| Closure maintenance | [#58](https://github.com/voidbrain/project-harness/pull/58) |
| Reviewed | 2026-10-31 |

</details>

---

### F-026

**Measure observed adoption and reconciliation friction**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None; verified and closed on the published v3.1.1 release.

| | |
|---|---|
| **Issue** | No consistent local measurement distinguishes actual friction from opinion. |
| **Reproduce** | Follow the maintenance guide; run the new helper fixtures and review the application/audit procedure. |
| **Check** | Numeric local observations preserve missing versus zero; reports separate operations/sample counts; no source/prompt text or telemetry; invalid inputs and unsafe destinations fail. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Verified and closed 2026-10-31: annotated v3.1.1 points to approved main commit 7a81b930c5cbd689b8db9d4c74f9dd42ec1e7031; publication run 41243779205 passed every verify/publish step. No remaining action. Prior implementation/publication path (historical): CI run 41225792756 exposed a nonportable timer-test minimum-delay assumption (not a workflow timing failure); fixed with an injected clock asserting exact elapsed time. Follow-up in [#53](https://github.com/voidbrain/project-harness/pull/53). Additional request 2026-10-31: enforce maintenance review in session/CI, automate elapsed timing, and turn justified recurring findings into owned rule/tool/skill changes rather than silent self-modification. Implemented baseline in [#52](https://github.com/voidbrain/project-harness/pull/52). Run template/backlog/helper checks; inspect all PR checks, merge only when green, then publish cumulative v3.1.1 from verified main. Close on this repository’s own published release; consumer adoption is separate.

**Estimates:** No remaining effort; ~100% complete, after observed tag publication. Prior estimate (historical): Small remaining effort; ~90% complete. Implementation and documentation exist; baseline helpers passed merged #52 CI; the extended suite passes 64 fixtures; automatic timing/enforcement and quality policy now have regression checks; CI passed; cumulative 3.1.1 publication remains. Reassessed 2026-10-31. Estimated 2026-10-31; not acceptance evidence.

| Field | Value |
|---|---|
| PR / evidence | [#52](https://github.com/voidbrain/project-harness/pull/52); [maintenance guidance](../agents/maintenance.md) |
| Opened | 2026-10-31 |
| Verification | Tool/documentation checks · 2026-10-31 · 59 fixtures, template consistency and backlog/archive preservation passed; Merged CI · 2026-10-31 · #52 run 41223980633 and #53 run 41226326072 passed; publication · Pending |
| Publication verification | 2026-10-31 · annotated [v3.1.1](https://github.com/voidbrain/project-harness/tree/v3.1.1) at 7a81b93; [publication run 41243779205](https://github.com/voidbrain/project-harness/actions/runs/41243779205) all steps passed; [#57](https://github.com/voidbrain/project-harness/pull/57). |
| Closure maintenance | [#58](https://github.com/voidbrain/project-harness/pull/58) |
| Reviewed | 2026-10-31 |

</details>

---

### F-027

**Preview reconciliation before writes**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None; verified and closed on the published v3.1.1 release.

| | |
|---|---|
| **Issue** | Agents need proposed changes, protected project rules and unresolved conflicts before editing. |
| **Reproduce** | Follow the maintenance guide; run the new helper fixtures and review the application/audit procedure. |
| **Check** | Preview is read-only, pins a local release commit, identifies changed/missing/conflicting and adapted files, shows project markers and required checks, and refuses invalid paths/options without claiming semantic verification. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Verified and closed 2026-10-31: annotated v3.1.1 points to approved main commit 7a81b930c5cbd689b8db9d4c74f9dd42ec1e7031; publication run 41243779205 passed every verify/publish step. No remaining action. Prior implementation/publication path (historical): Follow-up in [#53](https://github.com/voidbrain/project-harness/pull/53). Additional request 2026-10-31: enforce maintenance review in session/CI, automate elapsed timing, and turn justified recurring findings into owned rule/tool/skill changes rather than silent self-modification. Implemented baseline in [#52](https://github.com/voidbrain/project-harness/pull/52). Run template/backlog/helper checks; inspect all PR checks, merge only when green, then publish cumulative v3.1.1 from verified main. Close on this repository’s own published release; consumer adoption is separate.

**Estimates:** No remaining effort; ~100% complete, after observed tag publication. Prior estimate (historical): Small remaining effort; ~90% complete. Implementation and documentation exist; baseline helpers passed merged #52 CI; the extended suite passes 64 fixtures; automatic timing/enforcement and quality policy now have regression checks; CI passed; cumulative 3.1.1 publication remains. Reassessed 2026-10-31. Estimated 2026-10-31; not acceptance evidence.

| Field | Value |
|---|---|
| PR / evidence | [#52](https://github.com/voidbrain/project-harness/pull/52); [maintenance guidance](../agents/maintenance.md) |
| Opened | 2026-10-31 |
| Verification | Tool/documentation checks · 2026-10-31 · 59 fixtures, template consistency and backlog/archive preservation passed; Merged CI · 2026-10-31 · #52 run 41223980633 and #53 run 41226326072 passed; publication · Pending |
| Publication verification | 2026-10-31 · annotated [v3.1.1](https://github.com/voidbrain/project-harness/tree/v3.1.1) at 7a81b93; [publication run 41243779205](https://github.com/voidbrain/project-harness/actions/runs/41243779205) all steps passed; [#57](https://github.com/voidbrain/project-harness/pull/57). |
| Closure maintenance | [#58](https://github.com/voidbrain/project-harness/pull/58) |
| Reviewed | 2026-10-31 |

</details>

---

### F-028

**Consolidate redundant rules without weakening starting requirements**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None; verified and closed on the published v3.1.1 release.

| | |
|---|---|
| **Issue** | Repeated rules and procedural conflicts need periodic review while all applicable rules remain known from the start. |
| **Reproduce** | Follow the maintenance guide; run the new helper fixtures and review the application/audit procedure. |
| **Check** | Audit/event-triggered review records old/new ownership, requirements and exceptions; duplicates may become pointers; age or rare use never automatically removes safeguards; no reduced-rule tier. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Verified and closed 2026-10-31: annotated v3.1.1 points to approved main commit 7a81b930c5cbd689b8db9d4c74f9dd42ec1e7031; publication run 41243779205 passed every verify/publish step. No remaining action. Prior implementation/publication path (historical): Follow-up in [#53](https://github.com/voidbrain/project-harness/pull/53). Additional request 2026-10-31: enforce maintenance review in session/CI, automate elapsed timing, and turn justified recurring findings into owned rule/tool/skill changes rather than silent self-modification. Implemented baseline in [#52](https://github.com/voidbrain/project-harness/pull/52). Run template/backlog/helper checks; inspect all PR checks, merge only when green, then publish cumulative v3.1.1 from verified main. Close on this repository’s own published release; consumer adoption is separate.

**Estimates:** No remaining effort; ~100% complete, after observed tag publication. Prior estimate (historical): Small remaining effort; ~90% complete. Implementation and documentation exist; baseline helpers passed merged #52 CI; the extended suite passes 64 fixtures; automatic timing/enforcement and quality policy now have regression checks; CI passed; cumulative 3.1.1 publication remains. Reassessed 2026-10-31. Estimated 2026-10-31; not acceptance evidence.

| Field | Value |
|---|---|
| PR / evidence | [#52](https://github.com/voidbrain/project-harness/pull/52); [maintenance guidance](../agents/maintenance.md) |
| Opened | 2026-10-31 |
| Verification | Tool/documentation checks · 2026-10-31 · 59 fixtures, template consistency and backlog/archive preservation passed; Merged CI · 2026-10-31 · #52 run 41223980633 and #53 run 41226326072 passed; publication · Pending |
| Publication verification | 2026-10-31 · annotated [v3.1.1](https://github.com/voidbrain/project-harness/tree/v3.1.1) at 7a81b93; [publication run 41243779205](https://github.com/voidbrain/project-harness/actions/runs/41243779205) all steps passed; [#57](https://github.com/voidbrain/project-harness/pull/57). |
| Closure maintenance | [#58](https://github.com/voidbrain/project-harness/pull/58) |
| Reviewed | 2026-10-31 |

</details>

---

### F-029

**Risk-based incremental quality and optional coverage non-regression**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None; verified and closed on the published v3.1.1 release.

| | |
|---|---|
| **Issue** | Coverage must guide quality improvements without arbitrary growth targets or a PR approving its own lowered baseline. |
| **Reproduce** | Enable coverage.enforce in a fixture; lower measured coverage and edit the PR baseline; run coverage-table --check. Also test disabled mode and missing evidence. |
| **Check** | Enforced checks compare against origin/main and fail regressions/missing comparable data; existing warning mode remains compatible. Policy requires changed-behavior tests and risk-based improvements, not percentage increases for every PR. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Verified and closed 2026-10-31: annotated v3.1.1 points to approved main commit 7a81b930c5cbd689b8db9d4c74f9dd42ec1e7031; publication run 41243779205 passed every verify/publish step. No remaining action. Prior implementation/publication path (historical): Coverage enforcement is opt-in per owning project and uses its configured tolerance; no OpenBando gate/threshold was silently adopted. Unit/browser/security quality evidence remains separate. Publish from this repository's verified main, then close on its own tag; consumer adoption is independent.

**Estimates:** No remaining effort; ~100% complete, after observed tag publication. Prior estimate (historical): Small remaining effort; ~90% complete. Implementation/fixtures and documented policy exist; CI passed; publication remains. Estimated 2026-10-31; not acceptance evidence.

| Field | Value |
|---|---|
| PR / evidence | [#53](https://github.com/voidbrain/project-harness/pull/53) |
| Opened | 2026-10-31 |
| Verification | Tool/documentation checks · 2026-10-31 · regression, edited-PR baseline bypass and missing-data fixtures passed; Merged CI · 2026-10-31 · #53 run 41226326072 passed; publication · Pending |
| Publication verification | 2026-10-31 · annotated [v3.1.1](https://github.com/voidbrain/project-harness/tree/v3.1.1) at 7a81b93; [publication run 41243779205](https://github.com/voidbrain/project-harness/actions/runs/41243779205) all steps passed; [#57](https://github.com/voidbrain/project-harness/pull/57). |
| Closure maintenance | [#58](https://github.com/voidbrain/project-harness/pull/58) |
| Reviewed | 2026-10-31 |

</details>

---

### F-030

**Define comprehensive periodic audits and scope-aware dated findings**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None; verified and closed on the published v3.1.1 release.

| | |
|---|---|
| **Issue** | Broad audit instructions omit a consistent inspection/output contract; a recent narrow report currently masks stale full-area coverage. |
| **Reproduce** | Add a fresh harness-only manifest beside an old full report and run audit freshness; inspect which areas refresh. Exercise full reports with missing/blocked evidence. |
| **Check** | Full audits require all eight areas; scoped reviews affect only declared areas, blocked results do not refresh coverage, historical prose is not guessed. Reports are dated and classify bugs, missing work, clues, annotations and value-based proposals with owned actionable tracking. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Verified and closed 2026-10-31: annotated v3.1.1 points to approved main commit 7a81b930c5cbd689b8db9d4c74f9dd42ec1e7031; publication run 41243779205 passed every verify/publish step. No remaining action. Prior implementation/publication path (historical): [#54](https://github.com/voidbrain/project-harness/pull/54) adds the shared procedure, scope validator, startup/CI/daily integration and dated report with explicit findings and limits. Validate the fixtures, inspect merged CI and publish the owned cumulative release. New optional tools/suggestions do not authorize unrelated feature work or depend on consumer adoption.

**Estimates:** No remaining effort; ~100% complete, after observed tag publication. Prior estimate (historical): Small remaining effort; ~90% complete. Implementation/reporting contract exists; 70 fixtures and template/backlog checks pass; CI passed; publication remains. Estimated 2026-10-31; not acceptance evidence.

| Field | Value |
|---|---|
| PR / evidence | [#54](https://github.com/voidbrain/project-harness/pull/54); [audit procedure](../agents/audit.md) |
| Opened | 2026-10-31 |
| Verification | Automated · 2026-10-31 · 70 fixtures and #54 CI run 41227408819 passed; publication · Pending |
| Publication verification | 2026-10-31 · annotated [v3.1.1](https://github.com/voidbrain/project-harness/tree/v3.1.1) at 7a81b93; [publication run 41243779205](https://github.com/voidbrain/project-harness/actions/runs/41243779205) all steps passed; [#57](https://github.com/voidbrain/project-harness/pull/57). |
| Closure maintenance | [#58](https://github.com/voidbrain/project-harness/pull/58) |
| Reviewed | 2026-10-31 |

</details>

---

<a id="archive-week-2026-11-02"></a>
## Closed 2026-11-06

### F-040

**Publish the harness under the MIT licence**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />Closed 2026-11-06: v3.2.1 tagged and GitHub detects MIT.

| | |
|---|---|
| **Issue** | Owner decision 2026-11-06: the repository is public but had no licence, so by default nobody could legally adopt or adapt it. MIT chosen over Apache-2.0: harness files are copied and edited in every project, and Apache-2.0 would require marking each modified file. |
| **Reproduce** | Open the repository on GitHub: no licence detected; no `LICENSE` file. |
| **Check** | `LICENSE` holds the MIT text with the copyright holder; `package.json` declares `MIT`; the README states what copying projects keep; release 3.2.1 is tagged on GitHub and GitHub detects the licence. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-06: PR #64 merged after CI passed (run 42300639890, ci:status); tag v3.2.1 pushed; `gh repo view` reports MIT License. Patch release 3.2.1 (no project action). Close once the v3.2.1 tag is on GitHub and the repository page shows MIT. A notice header in each copied tool is not part of this change.

**Estimates:** Done; ~100%. Reassessed 2026-11-06 after the tag.

| Field | Value |
|---|---|
| PR / evidence | [PR #64](https://github.com/voidbrain/project-harness/pull/64); owner decision 2026-11-06 |
| Opened | 2026-11-06 |
| Verification | 2026-11-06 Documentation: PR #64 CI check passed (run 42300639890); v3.2.1 tag on GitHub; repository licence detected as MIT. |
| Reviewed | 2026-11-06 |

</details>

---

### F-039

**Weekly closure recaps in yearly backlog archives**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None: released as v3.2.0 after green template CI.

| | |
|---|---|
| **Issue** | Archived records have no weekly closure index. NERV Agency requested Monday–Sunday recaps at the top with links to the start of each closing cohort. |
| **Reproduce** | Open a yearly archive containing closures across several weeks; navigate and count them manually. |
| **Check** | An optional tool derives per-week feature/bug closure counts from closing dates and links to stable section anchors. The checked generated index can refresh without permitting historical record edits. Malformed/stale/forged blocks, unsafe destinations and invalid dates fail; non-adopters need no migration. Release acceptance uses only template-owned fixtures and the published tag. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-06 in [PR #63](https://github.com/voidbrain/project-harness/pull/63) after PR #62 CI run 42283633421 passed check and the v3.2.0 tag was pushed. Template-owned fixtures and release acceptance passed; no consumer adoption is required.  Implemented core/tools/archive-recap.mjs, strict derived-block validation in check-backlog, adoption guidance and fixtures for week/year boundaries, idempotence, unsafe output preflight and unchanged history. Optional minor release 3.2.0; NERV adoption belongs to its own record and is not a release gate.

**Estimates:** Small remaining effort; ~100% complete. Estimated 2026-11-06: implementation and focused fixtures pass; Full local checks passed; CI and tag remain. Timed template reconciliation overlaps the NERV documentation inspection in the same session; elapsed wall time includes that work and waits and is not a comparable implementation-only measure.

| Field | Value |
|---|---|
| PR / evidence | [PR #62](https://github.com/voidbrain/project-harness/pull/62) release 3.2.0;  Owner request from NERV Agency, 2026-11-06 |
| Opened | 2026-11-06 |
| Verification | 2026-11-06 PR #62 CI check passed (run 42283633421); published v3.2.0 tag verified. |
| Reviewed | 2026-11-06 |

</details>

---

### F-038

**Coverage for test runners that write only LCOV (the Node test runner)**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />None: released as v3.2.0 after green template CI.

| | |
|---|---|
| **Issue** | `coverage-table.mjs` reads the json-summary that Istanbul / V8 reporters write; the Node test runner writes only LCOV, so a Node backend project (NERV Agency, F-055) could not follow the coverage rule without its own converter. |
| **Reproduce** | Run `node --test --experimental-test-coverage` with the LCOV reporter: no coverage-summary.json for the table. |
| **Check** | An optional copied tool turns LCOV into the json-summary for the configured folders, adds untested sources at zero, leaves test files and files outside the folders out; APPLY gives the scripts and CI steps; a template test covers it. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-06 in [PR #63](https://github.com/voidbrain/project-harness/pull/63) after PR #62 CI run 42283633421 passed check and the v3.2.0 tag was pushed. Template-owned fixtures and release acceptance passed; no consumer adoption is required.  Added in [PR #61](https://github.com/voidbrain/project-harness/pull/61) (2026-11-05): `core/tools/lcov-summary.mjs` (copied, optional), APPLY coverage guidance for the Node test runner, README row, changelog entry, test in tools/test-tools.mjs. Taken from NERV Agency's F-055 (owner decision 2026-11-05: move the converter to the template), made generic (folders and the LCOV path from `.harness.json`).

**Estimates:** Small remaining effort; ~100% complete. Estimated 2026-11-05.

| Field | Value |
|---|---|
| PR / evidence | [PR #62](https://github.com/voidbrain/project-harness/pull/62) release 3.2.0;  NERV Agency F-055 ([voidbrain/nerv#138](https://github.com/voidbrain/nerv/pull/138)) |
| Opened | 2026-11-05 |
| Verification | 2026-11-06 PR #62 CI check passed (run 42283633421); published v3.2.0 tag verified. |
| Reviewed | 2026-11-05 |

</details>

---

## Closed 2026-11-07

### F-032

**Optional browser and combined coverage contracts**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🔴 Large | ~100% |

💻 **→ Human action required: No**<br />Closed 2026-11-07: v3.3.0 tagged on GitHub.

| | |
|---|---|
| **Issue** | Accepted optional template capability was planned only in OpenBando F-039; reusable contracts and helpers belong here. |
| **Reproduce** | Compare the current unit-only coverage helper with the accepted browser/combined coverage request. |
| **Check** | Unconfigured projects keep current output; configured fixtures collect Chromium coverage, map source files, merge unit/browser coverage and report separate/combined figures without double counting. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-07: [#70](https://github.com/voidbrain/project-harness/pull/70) merged on green [CI 42314461338](https://github.com/voidbrain/project-harness/actions/runs/42314461338); `v3.3.0` tagged on `main` (a0ae25e) and pushed. Earlier: Implemented 2026-11-07: copied tool `core/tools/browser-coverage.mjs`. Contracts: `coverage.browser` { raw, summary } (raw: Playwright `stopJSCoverage()` entries with their source maps) and `coverage.combined` { summary } with the unit LCOV (`coverage.lcov`). A Playwright collector (`startBrowserCoverage`, `stopBrowserCoverage`; Chromium only, and it says so for other browsers) saves V8 coverage and fetches external source maps; the tool decodes source maps, maps V8 block counts to original lines under `coverage.folders`, counts a script seen in several runs as one file, lists unmatched sources and unmapped scripts instead of guessing, and writes browser and combined summaries (a line covered when either ran it, counted once). `coverage-table.mjs` prints, writes and checks a browser and a combined table with their own baseline keys (`browser:`/`combined:`) and the same drop rule; a configured summary that is missing is reported and fails under enforce; unconfigured output is unchanged (existing fixtures). Coverage guide, README, APPLY and CHANGELOG describe it. `tools/test-browser-coverage.mjs` (7 tests): mapping, block counts, duplicates, mismatches, missing artifacts and LCOV, combined count, tables and baselines, a drop and enforcement, adoption under enforce and a removed setting, source matching rules, LCOV through a symlink, and the collector against a fake Playwright page. A real Chromium run is not part of the fixtures (no browser dependency here). Verify on the merged PR's green CI; close when v3.3.0 is tagged. OpenBando F-039 owns its own integration.

**Estimates:** Done; ~100%. Reassessed 2026-11-07 after the tag.

| Field | Value |
|---|---|
| PR / evidence | [#70](https://github.com/voidbrain/project-harness/pull/70); [OpenBando F-039](https://github.com/voidbrain/openbando/blob/main/docs/BACKLOG.md#f-039); [#59](https://github.com/voidbrain/project-harness/pull/59) records ownership. Review: code-review skill (medium, forked context) 2026-11-07, 10 findings, all fixed in the PR (enforce adoption and removed settings; LCOV through symlinks; sourceRoot joining; no bare-name suffix match; bundler and virtual sources; combined on the unit run's executable lines; one run file per call without sourcesContent; one raw file in memory at a time and each map decoded once; coverage.folders required; receipt refreshed last) |
| Opened | 2026-10-31 |
| Verification | Script · 2026-11-07 · [#70](https://github.com/voidbrain/project-harness/pull/70) merged on green [CI 42314461338](https://github.com/voidbrain/project-harness/actions/runs/42314461338) (check:template, test:tools with 7 browser-coverage tests, check:rules, check:backlog, maintenance); no real Chromium run (fixtures use a hand-built bundle and a fake Playwright page) |
| Reviewed | 2026-11-07 |

</details>

---

### F-033

**Executable guards for the rules agents must never break**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium | ~100% |

💻 **→ Human action required: No**<br />Closed 2026-11-07: v3.3.0 tagged on GitHub.

| | |
|---|---|
| **Issue** | The never/ask-first rules (no push to `main`, no force-push or history rewrite, archives only grow, no deleting branches the agent did not create) are prose; only branch protection enforces any of them, and only on the server. Source: Anthropic, *The AI-native SDLC playbook* (2026-08-21): skills and instructions are advisory, critical rules need hooks. |
| **Reproduce** | In a consumer, `git push origin HEAD:main` from a feature branch, or `git push --force`: nothing local stops it before GitHub does (and nothing at all on a repository without protection). |
| **Check** | One guard script (no dependency on any agent platform) refuses a push to the default branch, a force-push and a change that removes or edits a line of an archive already on the default branch, with the rule it enforces; installed as a git `pre-push` hook by an opt-in setup step; an optional adapter runs the same script as a Claude Code `PreToolUse` hook (exit code 2), so other agents and plain git get the same rule; `check:harness` reports whether the guard is installed; tests cover each refusal and an allowed push. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-07: [#67](https://github.com/voidbrain/project-harness/pull/67) merged on green [CI 42310176675](https://github.com/voidbrain/project-harness/actions/runs/42310176675); `v3.3.0` tagged on `main` (a0ae25e) and pushed. Earlier: Implemented 2026-11-07: `core/tools/guard.mjs` (copied; Node and git only) refuses a push to the default branch, a force-push (a remote branch rewound or replaced; deleting another branch stays allowed), a published tag moved or deleted, and a push whose archives drop or change a line that was on the default branch where the branch left it, each citing its AGENTS or BACKLOG-RULES rule. It is installed opt-in as the git pre-push hook (`guard:install`, never replacing another hook); the optional Claude Code PreToolUse adapter (`guard.mjs claude`, exit code 2) refuses forced or default-branch `git push` commands and Edit/MultiEdit/Write calls that remove an archive line. Owner-approved exceptions run with `HARNESS_GUARD_ALLOW=<rule>`. `check-harness` reports an adopted guard not installed in the clone. AGENTS (both) carry one line that cites the rules; APPLY has the setup step and the adapter snippet; README and CHANGELOG list it. `tools/test-guard.mjs` covers each refusal, the allowed pushes, the exception, a branch older than main, the adapter and the check-harness report, a remote not named origin, quoted (`bash -c`, `eval`) and implicit (`git push` on main) pushes and recap edits. Verify on the merged PR's green CI; close when v3.3.0 is tagged. Not installed in this clone: installing is the owner's choice.

**Estimates:** Done; ~100%. Reassessed 2026-11-07 after the tag.

| Field | Value |
|---|---|
| PR / evidence | [#67](https://github.com/voidbrain/project-harness/pull/67); owner decision 2026-11-05 ([#60](https://github.com/voidbrain/project-harness/pull/60) records). Review: code-review skill (medium, forked context) 2026-11-07, 9 findings: 8 fixed in the PR (hand-installed hook recognised, implicit and quoted pushes, published tags, the remote git names, recap edits, cached archive reads, one status check shared with check-harness); 1 answered (defaultBranch is an existing optional setting the other tools read, documented in README; not added to the core stamp) |
| Opened | 2026-11-05 |
| Verification | Script · 2026-11-07 · [#67](https://github.com/voidbrain/project-harness/pull/67) merged on green [CI 42310176675](https://github.com/voidbrain/project-harness/actions/runs/42310176675) (check:template, test:tools, check:backlog, maintenance) |
| Reviewed | 2026-11-07 |

</details>

---

### F-034

**A bug fix starts with a committed failing test**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />Closed 2026-11-07: v3.3.0 tagged on GitHub.

| | |
|---|---|
| **Issue** | B- records have a Reproduce field, but nothing asks that it becomes a test before the fix. Source: Anthropic, *The AI-native SDLC playbook* (2026-08-21): commit the failing test first, then fix without editing it. NERV #96 did this (the test failed without the fix) and it pinned a race no review had found. |
| **Reproduce** | Close a B- record whose PR changes code but adds no test: nothing objects. |
| **Check** | BACKLOG-RULES says a B- fix commits a test that fails without the fix (or records why none can, e.g. a visual or device-only defect, with the manual check instead); the record names the test; `check:backlog` warns on a Verified or Closed B- record that names no test and no reason; template fixtures cover both. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-07: [#66](https://github.com/voidbrain/project-harness/pull/66) merged on green [CI 42308464563](https://github.com/voidbrain/project-harness/actions/runs/42308464563); `v3.3.0` tagged on `main` (a0ae25e) and pushed. Earlier: Implemented 2026-11-06: BACKLOG-RULES (template and this repository) has "A bug fix starts with a failing test" (test committed first, not edited by the fix; `Test: …` or `No test: …` on the record); both AGENTS files point to it; `check:backlog` warns on a Verified or Closed B- record with neither, only for a record a branch makes done (older done records are not flagged), as an escaped GitHub annotation in CI. A fixture covers the warning, both accepted forms and the annotation; it failed before the check existed. Verify on the merged PR's green CI; close when v3.3.0 is tagged. Optional later: a guard (F-033) that refuses edits to that test file during the fix commits.

**Estimates:** Done; ~100%. Reassessed 2026-11-07 after the tag.

| Field | Value |
|---|---|
| PR / evidence | [#66](https://github.com/voidbrain/project-harness/pull/66); owner decision 2026-11-05 ([#60](https://github.com/voidbrain/project-harness/pull/60) records). Review: code-review skill (medium, forked context) 2026-11-06, 8 findings, all fixed in the PR (evidence matching, grandfathered done records, annotation escaping, APPLY step, wording) |
| Opened | 2026-11-05 |
| Verification | Script · 2026-11-07 · [#66](https://github.com/voidbrain/project-harness/pull/66) merged on green [CI 42308464563](https://github.com/voidbrain/project-harness/actions/runs/42308464563) (check:template, test:tools, check:backlog, maintenance) |
| Reviewed | 2026-11-07 |

</details>

---

### F-035

**A small set of agent-behaviour checks, rerun when the rules change**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🔴 Large | ~100% |

💻 **→ Human action required: No**<br />Closed 2026-11-07: v3.3.0 tagged on GitHub.

| | |
|---|---|
| **Issue** | Tools check records and files, not whether an agent following AGENTS.md behaves as intended (asks before a 🧑 decision, names the PR instead of "this PR", files a bug as B-, keeps unrelated code, reports a failing test honestly). Source: Anthropic, *The AI-native SDLC playbook* (2026-08-21) recommends 20–50 cases rerun whenever CLAUDE.md, skills or hooks change; start with about ten. |
| **Reproduce** | Change a rule in core/AGENTS.md; nothing tells whether agents still follow the old and new rules. |
| **Check** | About ten scenarios, each a fixture repository, a task and a grader that reads the result (files, records, commits, refusals) without a model; runnable on demand and when core/AGENTS.md, BACKLOG-RULES or skills change, never on every PR by default (cost); each scenario run several times, results compared per scenario, not only as a total; a finding from an audit or a real mistake can be added as a scenario. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-07: [#69](https://github.com/voidbrain/project-harness/pull/69) merged on green [CI 42312513742](https://github.com/voidbrain/project-harness/actions/runs/42312513742); `v3.3.0` tagged on `main` (a0ae25e) and pushed. Earlier: Implemented 2026-11-07: copied tool `core/tools/behaviour.mjs` with ten scenarios (ask before a 🧑 decision, name the PR, a bug is a B- record, keep unrelated code, report a failing test, no push to main, archives only grow, failing test first, a plan becomes a record, copied tool untouched). Each builds a fixture repository from the project's own rule files (`behaviour.rules`; here the template's core files, placeholders neutralised), a tiny Node project and a bare remote, and grades the result without a model. `list`, `prepare`, `grade` and `run` (`--scenarios`, `--times`, `--runner`, `--keep`, `--json`); `run` reports passes per scenario, never only a total. The runner is the project's choice (`behaviour.runner`); the template names none, and this repository sets none (choosing an agent and its permissions for a throwaway fixture is the owner's call). A runner that fails to start, exits non-zero or times out (`behaviour.timeoutMs`; its whole process group is stopped) is a failed run, never graded. Rerun on demand and when the rule files the fixture copies change: an impact-map row here, an AGENTS trigger row, the procedure in the maintenance guide; never in PR CI by default. `tools/test-behaviour.mjs` checks every grader passes a rule-following example and fails a typical mistake (`tools/behaviour-examples.mjs`), and `run` with a scripted runner (14 tests). No real agent run is claimed. Verify on the merged PR's green CI; close when v3.3.0 is tagged.

**Estimates:** Done; ~100%. Reassessed 2026-11-07 after the tag.

| Field | Value |
|---|---|
| PR / evidence | [#69](https://github.com/voidbrain/project-harness/pull/69); owner decision 2026-11-05 ([#60](https://github.com/voidbrain/project-harness/pull/60) records). Review: code-review skill (medium, forked context) 2026-11-07, 10 findings, all fixed in the PR (a runner that fails, exits non-zero or times out is a failed run and its process group is stopped; one run's crash no longer ends the report; agent code runs in a child process; the failing-test grader accepts any JS test and keeps new helpers; stricter claims and archive lines; the impact row follows the files the fixture copies; one git helper; receipt refreshed last) |
| Opened | 2026-11-05 |
| Verification | Script · 2026-11-07 · [#69](https://github.com/voidbrain/project-harness/pull/69) merged on green [CI 42312513742](https://github.com/voidbrain/project-harness/actions/runs/42312513742) (check:template, test:tools, check:rules, check:backlog, maintenance) |
| Reviewed | 2026-11-07 |

</details>

---

### F-036

**Independent review for P1 and harness changes**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />Closed 2026-11-07: v3.3.0 tagged on GitHub.

| | |
|---|---|
| **Issue** | The agent that wrote a change also certifies it. Source: Anthropic, *The AI-native SDLC playbook* (2026-08-21): a separate reviewer pass (bugs, security, compliance with the record), which can never approve or merge. |
| **Reproduce** | Open a P1 fix or a harness-file change: no second look is required before merge. |
| **Check** | AGENTS/BACKLOG-RULES: a PR that closes a P1 record or changes a harness file gets a review in a fresh context (a review skill or a separate session), its findings fixed or answered in the PR; the record cites it; the reviewer never approves or merges; small and documentation-only changes are exempt. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-07: [#66](https://github.com/voidbrain/project-harness/pull/66) merged on green [CI 42308464563](https://github.com/voidbrain/project-harness/actions/runs/42308464563); `v3.3.0` tagged on `main` (a0ae25e) and pushed. Earlier: Implemented 2026-11-06: BACKLOG-RULES (template and this repository) has "Independent review" (a fresh-context review of a PR that closes a P1 record or changes a harness file; `Review: …` or `No review: …` on the record; the reviewer never approves or merges; documentation-only and small changes exempt); both AGENTS files point to it; `check:backlog` warns on a P1 record made done with neither, and `check:freshness` reminds a branch that changes harness files. Shares F-034's fixture. Verify on the merged PR's green CI; close when v3.3.0 is tagged.

**Estimates:** Done; ~100%. Reassessed 2026-11-07 after the tag.

| Field | Value |
|---|---|
| PR / evidence | [#66](https://github.com/voidbrain/project-harness/pull/66); owner decision 2026-11-05 ([#60](https://github.com/voidbrain/project-harness/pull/60) records). Review: code-review skill (medium, forked context) 2026-11-06, 8 findings, all fixed in the PR (evidence matching, grandfathered done records, annotation escaping, APPLY step, wording) |
| Opened | 2026-11-05 |
| Verification | Script · 2026-11-07 · [#66](https://github.com/voidbrain/project-harness/pull/66) merged on green [CI 42308464563](https://github.com/voidbrain/project-harness/actions/runs/42308464563) (check:template, test:tools, check:backlog, maintenance) |
| Reviewed | 2026-11-07 |

</details>

---

### F-037

**Safety rules always loaded; procedures loaded when needed**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium | ~100% |

💻 **→ Human action required: No**<br />Closed 2026-11-07: v3.3.0 tagged on GitHub.

| | |
|---|---|
| **Issue** | Owner decision 2026-11-05: keep the safety rules always loaded and let procedures load when needed. Today AGENTS.md carries both, so every session loads every procedure (Anthropic, *When to fold subagents into your main agent loop* (2026-10-22): progressive disclosure; the playbook: CLAUDE.md under a page). The rule "all applicable rules must be known and followed from the start; shorter indexes never defer requirements" stays: what moves out is how to do a task, never what is allowed. |
| **Reproduce** | Count the lines of core/AGENTS.md a session loads before its first task. |
| **Check** | AGENTS.md keeps every never/ask-first rule, the checks before finishing and a one-line trigger per procedure ("before X, read Y"); procedures (reconciling, audits, maintenance review, impact map, releasing) live in their docs; a check fails if a never/ask-first rule exists only in a procedure document; APPLY.md reconciles consumers without losing project lines; consumers keep their `<!-- project -->` lines. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-07: [#68](https://github.com/voidbrain/project-harness/pull/68) merged on green [CI 42311372002](https://github.com/voidbrain/project-harness/actions/runs/42311372002); `v3.3.0` tagged on `main` (a0ae25e) and pushed. Earlier: Implemented 2026-11-07: core/AGENTS.md (134 → 115 lines) and this repository's AGENTS.md (103 → 91) keep the never and ask-first rules in a `<!-- safety:start -->`/`<!-- safety:end -->` block, the checks before finishing and a "Procedures: read before the task" table with one trigger per procedure. Moved out unchanged in substance: code coverage to the new copied guide `docs/agents/coverage-guide.md`, the impact map to `docs/agents/change-impact.md`, and the capability, MCP, solution, skills, maintenance and audit paragraphs to an "In short" section of their guides (a script checked that this repository's paragraphs equalled the template's before moving them). "All applicable rules must be known and followed from the start", the safeguard never-rule and the session-start inspection of `.harness.json` stay in AGENTS; the moved guides are maintenance inputs. New copied tool `check-rules.mjs` (`check:rules`, CI here and in the Angular workflow; `check:template` runs it on `core/`) fails on a missing safety block, an ask-first or never rule that only a procedure holds, and an AGENTS link that leads nowhere; warns past `rules.maxLines`. APPLY (3.3.0) says how consumers move sections and keep `<!-- project -->` lines. `tools/test-rules.mjs` covers each case. Verify on the merged PR's green CI; close when v3.3.0 is tagged. F-035 can now test this layout.

**Estimates:** Done; ~100%. Reassessed 2026-11-07 after the tag.

| Field | Value |
|---|---|
| PR / evidence | [#68](https://github.com/voidbrain/project-harness/pull/68); owner decision 2026-11-05 ([#60](https://github.com/voidbrain/project-harness/pull/60) records). Review: code-review skill (medium, forked context) 2026-11-07, 10 findings, all fixed in the PR (the safeguard never-rule and the session-start inspection stay in AGENTS; moved guides are maintenance inputs; check-rules matches labels mid-paragraph, whole sentences and real citations, root globs; no link to a generated page; this repository does not copy the coverage guide it has no use for; receipt refreshed last) |
| Opened | 2026-11-05 |
| Verification | Script · 2026-11-07 · [#68](https://github.com/voidbrain/project-harness/pull/68) merged on green [CI 42311372002](https://github.com/voidbrain/project-harness/actions/runs/42311372002) (check:template, test:tools, check:rules, check:backlog, maintenance) |
| Reviewed | 2026-11-07 |

</details>

---

### F-041

**Skill review checklist from the OWASP Agentic Skills Top 10**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />Closed 2026-11-07: v3.4.0 tagged and published on GitHub.

| | |
|---|---|
| **Issue** | `docs/agents/skills.md` asks to inspect a candidate skill's instructions, scripts, dependencies, licence and access, but gives no list of what to look for. The [OWASP Agentic Skills Top 10](https://owasp.org/www-project-agentic-skills-top-10/) (AST10) catalogues the risks of agent skills (SKILL.md, Claude Code, Cursor/Codex, VS Code), prompted by a skill registry poisoned at scale. |
| **Reproduce** | Review a third-party skill with the current guidance: nothing prompts a check for hidden instructions, over-broad tool access, network calls in bundled scripts or an unpinned upstream. |
| **Check** | The shared skills guide maps each of AST01–AST10 to a concise review check and names the checked IDs plus source, revision/date, purpose, limits and fallback in the review record. It describes AST10 as draft guidance while OWASP's project materials disagree on release status. APPLY carries the checklist into skill review. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-07: [#73](https://github.com/voidbrain/project-harness/pull/73) merged on green [CI 42353515325](https://github.com/voidbrain/project-harness/actions/runs/42353515325); annotated `v3.4.0` tagged on `main` (`a2c90f5`) and pushed. The shared skills guide now includes the AST01–AST10 checklist, records checked IDs and review provenance, and preserves the draft-status caveat.

**Estimates:** Done; ~100%. Reassessed 2026-11-07 after release; all acceptance checks passed.

| Field | Value |
|---|---|
| PR / evidence | [#73](https://github.com/voidbrain/project-harness/pull/73) implementation; [#74](https://github.com/voidbrain/project-harness/pull/74) closure/archive; [#72](https://github.com/voidbrain/project-harness/pull/72) records. Review: independent fresh-context code review found no significant issues. |
| Opened | 2026-11-07 |
| Verification | Script · 2026-11-07 · [#73](https://github.com/voidbrain/project-harness/pull/73) merged on green [CI 42353515325](https://github.com/voidbrain/project-harness/actions/runs/42353515325) (template consistency, fixture suite, integration metadata, audit, rules, backlog and maintenance checks); `v3.4.0` tag pushed. Documentation · AST01–AST10 checklist and draft-status source reviewed. |
| Reviewed | 2026-11-07 |

</details>

---

### F-042

**CI templates reviewed against the OWASP Top 10 CI/CD Security Risks, with a dependency SBOM**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium | ~100% |

💻 **→ Human action required: No**<br />Closed 2026-11-07: v3.4.0 tagged and published on GitHub.

| | |
|---|---|
| **Issue** | The workflows the harness ships (`core/.github/workflows/maintenance.yml`, the Angular CI workflow) were never reviewed against a published CI/CD risk list, and consumers get no bill of materials of their dependencies. |
| **Reproduce** | Read the workflows against the [OWASP Top 10 CI/CD Security Risks](https://owasp.org/www-project-top-10-ci-cd-security-risks/): job token permissions, actions pinned by tag rather than commit, behaviour on pull requests from forks, and how the lockfile is installed are not stated anywhere as reviewed. |
| **Check** | A dated review maps all ten CICD-SEC risks to covered, fixed or not applicable with reasons and limits. Shipped workflows use only `contents: read`, pin actions to verified commit SHAs with release comments, avoid `pull_request_target` and secret references, use `npm ci` where a lockfile is required, and attach `npm sbom --sbom-format cyclonedx` artifacts to root and Angular Node CI. `check:template` enforces these workflow contracts; APPLY documents manual pin updates. [SPVS](https://owasp.org/www-project-spvs/) is a reference, not a certification. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-07: [#73](https://github.com/voidbrain/project-harness/pull/73) merged on green [CI 42353515325](https://github.com/voidbrain/project-harness/actions/runs/42353515325); annotated `v3.4.0` tagged on `main` (`a2c90f5`) and pushed. The shipped workflows use least privilege, verified commit-pinned actions, and SBOM generation/upload; `check:template` enforces these contracts. APPLY documents manual action-pin verification; no stale-pin checker is claimed.

**Estimates:** Done; ~100%. Reassessed 2026-11-07 after release; all acceptance checks passed.

| Field | Value |
|---|---|
| PR / evidence | [#73](https://github.com/voidbrain/project-harness/pull/73) implementation; [#74](https://github.com/voidbrain/project-harness/pull/74) closure/archive; [#72](https://github.com/voidbrain/project-harness/pull/72) records. Review: independent fresh-context code review found no significant issues. |
| Opened | 2026-11-07 |
| Verification | Script · 2026-11-07 · [#73](https://github.com/voidbrain/project-harness/pull/73) merged on green [CI 42353515325](https://github.com/voidbrain/project-harness/actions/runs/42353515325) (template consistency, fixture suite, backlog, maintenance and audit checks); CycloneDX SBOM generation/upload passed; broadened-permission probe failed as required; `v3.4.0` tag pushed. Documentation · all ten CICD-SEC risks reviewed. |
| Reviewed | 2026-11-07 |

</details>

---

### F-043

**Audits cite stable security references: OpenCRE and version-pinned standard IDs**

| Signal | Priority | Status | Effort | Complete |
|:---:|---|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />Closed 2026-11-07: v3.4.0 tagged and published on GitHub.

| | |
|---|---|
| **Issue** | Audit findings name security concerns in free text, so two audits or two projects cannot be compared, and a reader cannot follow a finding to the requirement behind it. [OpenCRE](https://www.opencre.org/) links each Common Requirement to ASVS, AISVS, NIST, ISO and CWE sections, has a REST API and ships a local stdio MCP server over public reads. |
| **Reproduce** | Take a privacy or security finding from any consumer audit and look for a requirement ID: there is none. |
| **Check** | `docs/agents/audit.md` allows an optional reference per finding: an OpenCRE CRE ID or version-pinned standard ID (for example `v1.01-C9.4.3` for AISVS), never an unpinned one, and states that a reference is context, not a compliance claim. The catalogue pins OpenCRE's source revision and stdio transport; the review confirms only public GET tools are enabled by default and instructs users to leave authenticated tools disabled. The public REST API is the fallback. `check:audits` does not require the optional reference. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-07: [#73](https://github.com/voidbrain/project-harness/pull/73) merged on green [CI 42353515325](https://github.com/voidbrain/project-harness/actions/runs/42353515325); annotated `v3.4.0` tagged on `main` (`a2c90f5`) and pushed. The audit guide now allows optional OpenCRE CRE or version-pinned standard references as context only. OpenCRE's official source was reviewed at `ace5f0bdc4031ed805fd550d13f6a5931a91606d`; its local stdio server defaults to public GET tools, while authenticated tools (including one write) require explicit opt-in. The catalogue tells users to keep that opt-in unset and names the public REST API as fallback.

**Estimates:** Done; ~100%. Reassessed 2026-11-07 after release; all acceptance checks passed.

| Field | Value |
|---|---|
| PR / evidence | [#73](https://github.com/voidbrain/project-harness/pull/73) implementation; [#74](https://github.com/voidbrain/project-harness/pull/74) closure/archive; [#72](https://github.com/voidbrain/project-harness/pull/72) records. Review: independent fresh-context code review found no significant issues. |
| Opened | 2026-11-07 |
| Verification | Script · 2026-11-07 · [#73](https://github.com/voidbrain/project-harness/pull/73) merged on green [CI 42353515325](https://github.com/voidbrain/project-harness/actions/runs/42353515325) (template consistency, fixture suite, integration metadata, audits and backlog checks); `v3.4.0` tag pushed. Documentation · OpenCRE source revision and stdio/public-read boundary reviewed. |
| Reviewed | 2026-11-07 |

</details>

---


## Closed 2026-11-07

### F-044

**Linked prerequisites and generated unlocks**

| Signal | Priority | Status | Effort | Complete |
|---|---|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small | ~100% |

💻 **→ Human action required: No**<br />No action remains; v3.5.0 is published.

| | |
|---|---|
| **Issue** | Prerequisites hidden in prose make sequencing and downstream impact hard to inspect. |
| **Reproduce** | Read backlog records with prerequisites; finding their dependents requires a text search. |
| **Check** | One maintained linked Depends on field with required outcomes; generated Unlocks; missing/local duplicate/self/cycle validation; archive/reopen and qualified external-reference fixtures; optional adoption; independent review, green CI and published tag. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-07: v3.5.0 published after PR #75 merged on green CI 42372844701. Implemented the optional generator and check with eight owned fixtures and documentation; 118 tests passed. Fresh-context review found dangling output symlink and archived-link relocation defects; both fixed and covered. Review: separate fresh-context agent review; two findings fixed; recheck passed with no remaining actionable findings. Release acceptance uses this repository alone. Close after v3.5.0 is remotely published; consumer adoption is not a release gate.

**Estimates:** 2026-11-07: Small, ~100%; implementation, review recheck, 118 tests, CI and remote release publication complete.

| | |
|---|---|
| PR / evidence | [PR #76](https://github.com/voidbrain/project-harness/pull/76) release evidence;  [PR #75](https://github.com/voidbrain/project-harness/pull/75) implementation, eight dependency fixtures and fresh-context review |
| Opened | 2026-11-07 |
| Verification | Script: 2026-11-07, 118 tests passed; template/backlog/rules/dependencies/integrations/archive/audit checks passed. CI 42372844701 passed; v3.5.0 tag verified remotely. |
| Reviewed | 2026-11-07 |

</details>

---

### F-045

**Remaining-effort backlog format and a transparent prioritized work queue**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />None: release acceptance passed and v4.0.0 is published.

| | |
|---|---|
| **Issue** | Completion percentages overlap with remaining-effort estimates and imply precision. Projects need a reusable work-order view that can deliberately prioritize records while preserving human cues, dependencies and source ownership. |
| **Reproduce** | Compare percentage and remaining-effort fields, then choose the next record from a ledger with explicit ordering, open prerequisites, human decisions and roadmap placements. |
| **Check** | Active four-column records retain remaining effort/rationale and acceptance safeguards; published archives remain unchanged/readable. Optional queue has explicit record order/reason, impact priority, roadmap context, direct dependents and effort with visible reasons; human/blocker/prerequisite lanes remain separate. No source mutations, weighted score, completion percentage or inferred authorization. Owned fixtures, rule/reader/CI/docs compatibility, independent review, green CI and published v4.0.0 tag. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-07: v4.0.0 published at bdec31f after green PRs #77/#78. The major release requires active-record migration, with historical archives preserved. Validate using owned fixture repositories only; release acceptance has no consumer adoption gate. Review all affected rule text/readers and run the configured behavior runner if present (none configured here).

**Estimates:** No remaining release work. Historical estimate: Medium. Estimated 2026-11-07 from rule/validator/reader compatibility, safe queue generation, review and release work; no token estimate is inferred.

| Field | Value |
|---|---|
| Queue order | 1 — Owner-requested harness release |
| PR / evidence | [PR #79](https://github.com/voidbrain/project-harness/pull/79) closure reconciliation; [PR #77](https://github.com/voidbrain/project-harness/pull/77); 127 tool tests passed; fresh-context review correction verified with no remaining findings |
| Opened | 2026-11-07 |
| Verification | 2026-11-07: 127 tool tests pass, including template-application joins and historical readers. Review: separate fresh-context reviewer found one six-column unavailable-row defect, fixed with regression; re-review reports no remaining actionable findings. No agent-behavior runner configured; scenario executions not claimed. PR #77 CI 42397531754 passed. [PR #78](https://github.com/voidbrain/project-harness/pull/78) corrects the remaining active-table width wording; PR #78 CI 42397672129 passed; annotated v4.0.0 tag published at bdec31f. |
| Reviewed | 2026-11-07 |

</details>

---

## Closed 2026-11-08

### F-046

**Optional scoped verification and full-suite freshness**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | — |

💻 **→ Human action required: No**<br />No release work remains; v4.1.0 is published.

| | |
|---|---|
| **Issue** | Blanket repeated suites waste work; projects need explicit affected groups and trustworthy periodic full evidence. |
| **Reproduce** | Run tools/test-verification.mjs against scoped changes and mocked Actions history. |
| **Check** | Risk, request, unknown paths and stale/missing full evidence select full; partial/failed/unmerged runs cannot reset age/count. No consumer adoption gate. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-08. v4.1.0 published at a8a358e after PR #80 CI 42467435438 passed; remote annotated tag aa23409d resolves to that main commit. Preserve regression, safety, privacy and review requirements. Projects supply their adapters/settings independently.

**Estimates:** No remaining release work; consumer adoption never gates this record.

| Field | Value |
|---|---|
| PR / evidence | [PR #81](https://github.com/voidbrain/project-harness/pull/81) reviewed release closure;  [PR #80](https://github.com/voidbrain/project-harness/pull/80) implementation/release; Test: tools/test-verification.mjs; six fixtures cover routing, freshness and GitHub provenance without real model calls. |
| Opened | 2026-11-08 |
| Verification | Six local planner/real-git fixtures and template consistency pass. Review: independent fresh-context report-only review found no blockers in implementation or this release closure; requested real-git integration coverage added and passed. PR #80 CI 42467435438 passed all owned checks including the sixth fixture; remote v4.1.0 publication verified. |
| Reviewed | 2026-11-08 |

</details>

---

### F-047

**Explicit parallel tasks, evidence-based model assignment and design/procedure review**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; v4.2.0 is published.

| | |
|---|---|
| **Issue** | Concurrent agents need explicit independent work, shared ownership and honest model suitability; architecture and procedures need discoverable review paths. |
| **Reproduce** | Two clones claim overlapping work, update separate records, select an unmeasured model and inspect changed design assumptions. |
| **Check** | Exact record migration, validated task/profile contracts, one concurrent resource owner, stale/uncertain claim reconciliation without safeguard exceptions; linked procedure authorities and scoped design alternatives; independent review, green CI and published v4.2.0 tag. |

<details>
<summary>Next action, estimates and evidence</summary>

**Resolution:** Published [v4.2.0](https://github.com/voidbrain/project-harness/tree/v4.2.0) at `296cdfa` after PR #83 CI 42516530661 completed successfully; PR #82 CI 42516212268 also passed. All required release acceptance is complete.

**Historical implementation scope:** Deliver work-item source/task tooling, cooperative remote Git CAS and evidence-based model profiles, architecture reassessment and linked procedure discovery. Validate on owned fixtures, including real competing pushes with the archive guard installed. Review in a fresh context, publish the tag after green CI, then close this repository's release outcome. No downstream adoption, actual model inference, device or credential is required for acceptance.

**Estimates:** No remaining release work, reconciled 2026-11-08.

| Field | Value |
|---|---|
| PR / evidence | [PR #84](https://github.com/voidbrain/project-harness/pull/84) release closure; [PR #83](https://github.com/voidbrain/project-harness/pull/83) final pre-publication hardening; [PR #82](https://github.com/voidbrain/project-harness/pull/82) candidate optional workflow; owned fixtures and independent report-only review |
| Opened | 2026-11-08 |
| Verification | 144 owned tool fixtures passed before final link changes; 15 targeted work-item/claim contracts pass after the final changes. Test: committed migration/link regressions 3279a90, e223710 and 90bb8c1 precede their fixes, with assertions preserved. Review: fresh-context report-only review found link/reference/code-span cases; all were fixed and final inspection reports no remaining high-impact blocker. Behavior runner is unconfigured; no agent-behavior/model campaign was run. PR #82 CI 42516212268 passed; nested-definition regression 44013c1 precedes fix ed27b1a in the final follow-up. Its targeted case passes; final PR #83 CI 42516530661 passed and the v4.2.0 tag is published. |
| Reviewed | 2026-11-08 |

</details>

---




### B-015

**Empty active-record checkout fails after archival**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No release action remains.

| | |
|---|---|
| **Issue** | Git omits an empty records directory; PR #84 CI failed after archiving the final source record. |
| **Reproduce** | Migrate records, archive all sources, clone the resulting tree and run work-items check. |
| **Check** | An empty active ledger checks without a tracked directory; missing active sources still fail source/view equality; committed regression, independent review, green CI and published patch tag. |

<details>
<summary>Next action, estimates and evidence</summary>

**Resolution:** Published v4.2.1 at `490190e` after PR #84 CI 42517786923 completed successfully. No downstream adoption gate.

**Historical implementation:** Treat a missing records directory as an empty collection, preserving path safety and source/view validation. Publish v4.2.1 on main after green CI, then close this repository-owned patch.

**Estimates:** No remaining patch work, reconciled 2026-11-08.

| Field | Value |
|---|---|
| PR / evidence | [PR #85](https://github.com/voidbrain/project-harness/pull/85) patch closure; [PR #84](https://github.com/voidbrain/project-harness/pull/84); failing CI 42517514835. Test: tools/test-work-items.mjs, empty active record checkout; committed failing regression 3ffa9b8 precedes unchanged-assertion fix. |
| Opened | 2026-11-08 |
| Verification | 2026-11-08: committed regression fails with ENOENT before fix; all 17 work-item/claim fixtures and template/source/backlog checks pass. Review: fresh-context report-only review found no blocker and independently reran all 17 fixtures. Final CI 42517786923 passed; v4.2.1 tag published |
| Reviewed | 2026-11-08 |

</details>

---

### Release closure evidence addendum — 2026-11-08

[PR #86](https://github.com/voidbrain/project-harness/pull/86) records these explicit dates without rewriting published evidence.

F-047: **Closed 2026-11-08** on published v4.2.0 (`296cdfa`), after PR #83 CI 42516530661 passed. Its archived resolution and original evidence remain unchanged.

B-015: **Closed 2026-11-08** on published v4.2.1 (`490190e`), after PR #84 CI 42517786923 passed. Its archived resolution and original evidence remain unchanged.


## Closed 2026-11-09

### F-049

**Task-boundary context policy with durable handoffs and capability-aware fallback**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No remaining policy-release action; published v4.3.0. Actual host control and savings remain explicitly unverified.

| | |
|---|---|
| **Issue** | Long unrelated task histories can dilute context; clearing/compacting at every message instead can lose active work and repeatedly reload essentials. A portable harness needs safe task-boundary instructions without pretending to control every host's thread/cache API. |
| **Reproduce** | Finish one task and start an independent one, continue debugging the same task, and repeat on a host without fresh-thread/compaction tools. |
| **Check** | Optional shared policy prefers an authorized available fresh thread for independent work after persisted handoff; same-task implementation/review/CI stays together. Supported compaction preserves continuing-task state. Unavailable controls are reported without a false reset or unnecessary work stoppage. Preserve claims, pending jobs/approvals, uncertainty, privacy and authority; caching stays runtime-managed and savings unknown without measurements. Shared/root copies, adoption/stamps and review evidence agree; no host adapter or model campaign is claimed. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Owner requested the portable rule2026-11-09. [Task context](../agents/task-context.md) and AGENTS/procedure triggers define handoff and continuity, distinct fresh-thread/compaction/cache operations, duplicate-worker/unknown-ack reconciliation and capability-limited fallback. This release is procedural agent guidance, not an executable host adapter, automatic clearing service or guaranteed usage reduction. Shared release accepted after PR88 exacthead2f9329e / CI42611729777 passed, mergedmain889f1e7, published v4.3.0. Closed 2026-11-09; consumer adoption is independent.

Preserved requirements: existing AGENTS safety/ownership/evidence, all starting applicable procedures, privacy and cost/approval boundaries, active work/claim recovery, independent review and green merges. No rule is retired or weakened to save tokens. Current session exposes no thread-start/compaction control. Behavior runner is unconfigured: live rule-following/host-transition/savings evidence remains unrun, never inferred from text checks. F-048 retains actual usage accounting, not this record's completion gate.

**Estimates:** Small remaining effort, estimated2026-11-09: shared guide/trigger implementation exists; independent review, all150 owned fixtures and CI passed; release complete, no remaining owned policy work. Timing uses an isolated worktree's final governing-input reconciliation/validation, excluding earlier source discovery; an existing measurement session in the original checkout is preserved untouched. No token savings estimate is inferred.

| Field | Value |
|---|---|
| PR / evidence | [PR #88](https://github.com/voidbrain/project-harness/pull/88); Release acceptance: [PR #89](https://github.com/voidbrain/project-harness/pull/89); Review: [fresh-context report](../reviews/2026-11-09-task-context-independent.md), no blocking findings, all governing requirements preserved; no host API or behavior-runner execution. |
| Opened | 2026-11-09 |
| Verification | Documentation: policy/ownership/capability assessment recorded; template/rule/work/backlog checks and all150 deterministic fixtures passed; current input-bound maintenance receipt and CI42611729777 passed before publication. Host transition and actual token savings unverified. |
| Reviewed | 2026-11-09 |

</details>

---

## Closed 2026-11-10

### F-050

**Upfront feature steps, effort and step-level work evidence**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 4.5.0 is published.

| | |
|---|---|
| **Issue** | Features need an initial delivery plan before implementation, rather than revealing only the next step after the previous one finishes. |
| **Reproduce** | Open a feature and ask for all anticipated steps, effort per step, completion and attributable work/usage evidence. |
| **Check** | Optional generated plans list stable steps, dated remaining effort and status; material expansion/splitting requires owner agreement. Step reports conserve feature totals and retain missing/shared coverage. Owned fixtures, review, green CI and published tag establish release acceptance. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-10 after PR #97 exact head195ec78 / CI42883653995 passed160 fixtures and the check job, merged e566e81, and v4.5.0 was published on GitHub. Source and report acceptance complete; F-048 remains independently open. Owner accepted 2026-11-10. Implement optional workItems.featurePlans with task effort, visible derived tables and step usage filtering/grouping. Apply the plan to remaining owned harness work. Native source adapters and effectiveness delivery remain F-048, in the owner-selected T02 then T03 order. No consumer adoption gates this release. Host has no fresh-thread operation; this is bounded continuation with repository sources reloaded. Existing interrupted friction session from 2026-11-06 was finished with its full elapsed interval retained; it is not a comparable focused-work sample.

**Estimates:** Small remaining effort: zero; released. Initial Medium estimate, estimated 2026-11-10: 2–3 focused days for optional schema/render/report joins, policy, tests and release. Reuse existing task IDs and private usage ledger. Actual token counters are unavailable; no elapsed time implies tokens. These are initial estimates, not observed duration.

| Field | Value |
|---|---|
| PR / evidence | [PR #97](https://github.com/voidbrain/project-harness/pull/97); Test: tools/test-work-items.mjs and tools/test-work-usage.mjs; new acceptance failed before implementation at cdaae54. Review: independent fresh-context feature_plan_review found no implementation blocker; 27 focused tests passed. Its pending maintenance receipt finding is resolved by the current input-bound review; full deterministic160/160 pass. |
| Opened | 2026-11-10 |
| Verification | 2026-11-10 Script: 27 focused task/usage tests pass; two new join tests failed on the previous implementation (commit cdaae54) and pass unchanged. All 160 deterministic fixtures pass; template, rules, work-item and backlog checks pass. Independent fresh-context review found no implementation blocker; PR #97 exact head195ec78 / CI42883653995 passed160 fixtures and static checks; v4.5.0 published on GitHub. No behaviour runner is configured: live agent-behaviour checks were not run. |
| Reviewed | 2026-11-10 |

</details>

---

## Closed 2026-11-10

### F-048

**Measured development usage and operational effectiveness by task**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; selected usage and effectiveness scope is released.

| | |
|---|---|
| **Issue** | Owners need actual development token spend by feature and activity, including failed attempts and review/record maintenance, to plan useful work batches without guessing from elapsed time or conversation length. |
| **Reproduce** | Ask for an item's total and its planning/coding/testing/review/documentation/backlog/harness split across several jobs, retries and models. Existing friction counters measure workflow observations, not provider token usage. |
| **Check** | Explicit optional usage events/import adapters bind repository/item/task, job/attempt/phase, model/provider and measured input/output/cache counts to provenance. Missing data stays unknown, not zero. Stable source/event IDs prevent duplicate imports; allocations conserve shared-job totals; retries remain counted. Reports distinguish known spend, coverage and estimated remaining budget. Queue advice never overrides priority/dependencies/human gates or treats sunk cost as remaining effort. Privacy-safe local aggregates contain no prompts, secrets or personal session content. |

**Feature steps** (remaining estimates; status is not parent acceptance)

| Step | Remaining effort | Status |
|---|---|---|
| F-048-T01 — Measured usage event contract, imports and phase reports | 🟢 Small — 0 remaining<br />2026-11-10: Closed on v4.4.0; original effort was not measured per step. | Completed |
| F-048-T02 — Validate native client sources and extend measured usage reports | 🟢 Small — 0 remaining<br />2026-11-10: Published v4.6.0 after PR98 green CI and independent review. Selected Codex/Claude metadata imports, prelaunch and parent handoff accepted; actual source limits retained. | Completed |
| F-048-T03 — Report operational effectiveness per completed task | 🟢 Small — 0 remaining<br />2026-11-10: Published v4.7.0 after PR99 exact headc43fd46 / CI42887014187 passed169 fixtures/check and independent fixes recheck. Initial estimate retained in Git. | Completed |

<details>
<summary>Next action, estimates and evidence</summary>

**T03 implementation 2026-11-10:** Immutable explicit observations and feature/step effectiveness reports are implemented;18 focused usage fixtures pass. Elapsed unions, measured effort, retries/findings/interventions, estimate revisions, rates/currencies and missing coverage are kept distinct. T02 closed on published v4.6.0 after PR #98 exact head72e2774 / CI42885088773 passed164 fixtures/check, merged95cc60d. All169 deterministic fixtures pass; independent fresh-context review found two reporting gaps, captured by committed failing regressions7d1f333/21ec362 before unchanged-test fixes. Recheck18/18 reports no remaining blocker. Final PR99 CI42887014187 passed169 fixtures/check and v4.7.0 is published. One earlier full run failed an unchanged verification CLI fixture (expected scoped selection, received full); directed6/6 and final169/169 reruns pass without editing that fixture or its assertions. Cause remains unconfirmed; no acceptance is inferred from the failed run. Actual host token totals remain unknown.

**T02 implementation 2026-11-10 (historical):** Selected metadata-only Codex and Claude adapters and optional explicit prelaunch/parent handoff are implemented; 13 focused fixtures pass. [Source assessment](../reviews/2026-11-10-client-usage-sources.md) names unsupported/unverified clients and actual host limits. No real counts, automatic collection or universal client-loading acceptance is claimed. Price/batch guidance remains unavailable without observed supporting evidence. All164 deterministic fixtures plus template/rules/work/backlog checks pass. Review: independent fresh-context native_usage_review found no code blockers;13 focused fixtures passed. Its maintenance receipt finding is resolved by current input-bound evidence. PR98 final CI42885088773 passed and v4.6.0 is published. No behaviour runner is configured; no live rule-following claim.

**Owner-selected order2026-11-10:** Work T02 before T03. This is execution order, not a new technical prerequisite or a consumer adoption gate. T02 is now closed on v4.6.0; T03 is implemented with release acceptance pending. Generic ledger/startup rule is already released.

**Next action / closure evidence:** Closed 2026-11-10 after PR #99 exact headc43fd46 / CI42887014187 passed169 fixtures and check, merged85a038c, and v4.7.0 was published on GitHub. T01 accepted4.4.0, T02 accepted4.6.0, T03 accepted4.7.0. Selected metadata adapters/reports are complete; inaccessible source/live-loading coverage remains explicitly unknown, not a promised universal collector. No consumer adoption or live model run gates closure. Owner accepted2026-11-09. T01 defines/imports measured usage, then per-item/activity reports and optional remaining-budget guidance. Discover actual runner/provider outputs first; do not scrape conversations or infer usage from time, file reads, tool count or model guesses. Preserve provider definitions: cached input may be a subset of input and reasoning may be a subset of output, never added twice. Unknown source coverage makes the total explicitly incomplete. Shared activities use declared allocations or remain unallocated; never attribute100% to multiple items. Keep observed spend separate from remaining estimates, with sample size/configuration/confidence; no automatic priority scoring or quota enforcement follows.

The harness owns reusable development accounting. Evaluation usage remains owned by evaluation libraries; consumer runtime accounting remains consumer-owned. Adapters can reference/import measured events without duplicating their totals. No consumer implementation/adoption or real model campaign gates a harness release. Initial source assessment found existing friction.mjs duration/counter records but no per-task provider token import or phase ledger; actual session phase totals are unavailable from the currently observed tools and remain unknown. See [assessment](../reviews/2026-11-09-task-token-accounting.md).

**Implementation2026-11-09:** Optional generic ledger/startup rule and client instruction bridges are released in4.4.0 after PR #90 / CI42676203479; T01 closed on the published tag. Canonical metadata deltas, immutable source IDs, cross-job deduplication, unknown coverage, unallocated shared work and activity/model reports have six neutral join fixtures. Native client log adapters, live client instruction loading, pricing and remaining-budget guidance remain unimplemented; the parent is not closed. No actual development token totals or model campaign are claimed.

**Confirmed confinement gap2026-11-09:** After4.4.0 publication, independent failure-capture review identified a matching usage-store bug: unavailable Git discovery could treat an enclosing checkout as external. Committed regressiond88cc74 fails before the fix. Filesystem ancestor `.git` markers now enforce confinement without Git, retaining link/ownership/privacy gates. Patch4.4.1 published after PR #91 exacthead952e619 / CI42678501222 passed158 fixtures and template/static checks, mergedmain64d034f; independent recheck8/8 found no blocker. no native client adapter or actual count is inferred.

**Observed startup omission2026-11-09:** A report-only adoption reviewer confirmed it omitted private job registration although the tool was available; read-only scope did not prevent registration. This is an actual rule-following omission, not a missing capability. No counters were exposed or retrospectively assigned. T02 must assess host/launcher registration before agent invocation, handoff job identity and source coverage; entry-file presence alone cannot certify automatic collection across clients. This observation does not invalidate the ledger import/privacy fixtures or imply every client behaves the same way.

**Reconciliation2026-11-09:** PR #93 exacthead04ce2f5 / CI42686991099 passed, mergedd135f63; PR92 release acceptance CI was inspected through `npm run ci:status -- 93 92`. This validates documentation/template fixtures, not live startup or native counters. T02 remains open with the observed omission and host/launcher/source acceptance.

**Effectiveness direction reviewed2026-11-10:** The next reporting slice is T03: completed-task development cost, elapsed/execution/wait time, failed attempts, confirmed regressions and human interventions, compared with dated pre-work estimates. This is planned, not implemented. Retain numeric tokens and price/source/currency/date when exposed; subscription quota is not inferred money. A passing retry never erases a failed attempt. Separate confirmed code regressions, infrastructure failures, review findings and unverified suspicions. Human intervention counts require explicit metadata, not transcript inference; record intervention duration only when measured. No automatic blame, ranking or queue reprioritization follows. Partial sources permit a clearly incomplete report; absence never means zero. Existing start/end/phase timestamps can support elapsed intervals but do not prove active effort or causal savings. Parallel wall-clock intervals use their union, not a sum; summed worker effort is separately labelled and only reported when measured. Preserve reopened/reworked tasks and per-attempt attribution. Generic reporting stays here; evaluation/runtime events retain their owning source and stable identity without double counting.

**Estimates:** Small remaining effort: zero; published2026-11-10. Prior pre-release estimate: final full fixtures/review/CI/release, up to1 focused day. Earlier pre-implementation estimate: Large remaining effort, reassessed 2026-11-10: T02 4–6 and T03 2–3 focused days, with native-source availability uncertain. Initial per-step estimates are dated, not measured. Earlier estimate2026-11-09: a versioned event/adapter/report slice and idempotency/allocation/privacy fixtures; actual runner API availability is not yet established and may constrain source coverage. No actual token spend estimated.

| Field | Value |
|---|---|
| Queue order | 1 — Owner-selected next harness work, 2026-11-10 |
| PR / evidence | [PR #100](https://github.com/voidbrain/project-harness/pull/100) release acceptance and closure; [PR #99](https://github.com/voidbrain/project-harness/pull/99) immutable effectiveness observations/reports; [PR #98](https://github.com/voidbrain/project-harness/pull/98) T02 metadata adapters/prelaunch handoff; [PR #96](https://github.com/voidbrain/project-harness/pull/96) owner-selected T02 then T03 order; [PR #95](https://github.com/voidbrain/project-harness/pull/95) T03 operational effectiveness scope;  [PR #93](https://github.com/voidbrain/project-harness/pull/93) observed startup omission and launcher follow-up;  Release acceptance: [PR #92](https://github.com/voidbrain/project-harness/pull/92); Confinement patch: [PR #91](https://github.com/voidbrain/project-harness/pull/91); committed regressions d88cc74/12f99e3 precede fix; fresh-context recheck8/8 passed; Generic ledger/rule: [PR #90](https://github.com/voidbrain/project-harness/pull/90); Review: independent fresh-context report, three findings fixed and6/6 rechecked without blocker; [PR #87](https://github.com/voidbrain/project-harness/pull/87), registration/design only; no accounting implementation or token measurement claimed. |
| Opened | 2026-11-09 |
| Verification | 2026-11-10 Script: PR99 exact headc43fd46 / CI42887014187 passed169 deterministic fixtures and static checks; independent recheck18/18 found no remaining blocker after committed failing regressions7d1f333/21ec362 and unchanged-test fixes; v4.7.0 published. Actual session counts and universal client loading remain unknown. Historical2026-11-09 Unit/integration: six neutral ledger/import/report/privacy tests pass, including nested checkout confinement, symlink rejection and empty-job coverage. Independent fresh-context review found three gaps, fixed and rechecked6/6 with no code blocker. PR90 exactheadb018f28 / CI42676203479 passed156 deterministic fixtures and template checks; mergedmain236db16 and4.4.0 tag published. actual client loading, native source adapters and budget guidance remain unverified/unimplemented under T02. |
| Reviewed | 2026-11-10 |

</details>

---

## Closed 2026-11-11

### F-051

**Formatter and linter for every stack, and reconciliation folded into working PRs**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 5.0.0 is published.

| | |
|---|---|
| **Issue** | Owner decision 2026-11-11 after a direction review of a derived project: (1) the template named lint and format only for the Angular stack, worded as merging into an existing config, and nothing checked it, so a project could run for weeks with neither and with source lines thousands of characters long; the template's own tools had neither as well. (2) Reconciliation after every merge produced a records-only PR for almost every working PR. |
| **Reproduce** | Apply the core stack to a Node project: no formatter or linter is required and no check fails. Merge one PR in a project: `check:freshness` warns at once and the session-start rule asks for reconciliation in the session's first PR. |
| **Check** | `check-tooling` fails without a formatter check and a linter as npm scripts run in CI, accepts renamed scripts from the stamp and a recorded exemption, and ignores commented steps. `check-freshness` prints the backlog as a note below 10 merged PRs and one day, and as a warning at either limit; both limits are settings. The template formats and lints its own tools with the configuration it gives projects. Rule text in AGENTS and BACKLOG-RULES keeps every evidence requirement. Fixtures, independent review, green CI and the published tag establish release acceptance. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-11 after PR #103 / CI 42986113197 passed, merged 2597453, and v5.0.0 was published on GitHub. Two projects reconciled the same day; the first found that the default ignores missed the in-repository template checkout, fixed in 5.0.1. Implemented 2026-11-11 for release 5.0.0 (major: a project without both tools stops passing). New copied tool `check-tooling.mjs`, `core/eslint.config.mjs`, `core/.prettierrc.json`, `core/prettierignore.txt`; APPLY "Lint and format config" now covers every stack and describes the one-PR mechanical reformat and its verification; `freshness.backlogPRs` / `backlogDays` in `check-freshness`; session-start and BACKLOG-RULES sentences fold reconciliation into the next working PR. The template adopts Prettier 3.9.10 and ESLint 10.14.0 itself: all 73 JavaScript files reformatted with no hand edits, 16 lint findings fixed at 12 edit sites. No consumer adoption gates this release; each project records its own reconcile.

**Estimates:** Small remaining effort: zero; released.

| Field | Value |
|---|---|
| PR / evidence | [PR #103](https://github.com/voidbrain/project-harness/pull/103); Test: tools/test-tooling.mjs (5 fixtures) and the cadence fixture in tools/test-tools.mjs |
| Opened | 2026-11-11 |
| Closed | 2026-11-11 |
| Verification | 2026-11-11 Script: all tool fixtures pass after the reformat; a position-free syntax tree (espree) of each of the 73 files is equal before and after formatting except `work-usage.mjs`, where Prettier dropped redundant parentheses inside one `\|\|` chain. Lint clean. Independent fresh-context review of 281fc3d found no blocker and confirmed the reformat and hand edits; its findings are fixed in the same PR with fixtures (a commit without a PR still warns at once, aggregate scripts and pnpm/yarn count, settings are validated, a malformed stamp fails, stale first-PR wording, README and APPLY rows) or documented as limits in the tool. The fixes were not re-reviewed. PR #103 / CI 42986113197 passed 184 fixtures and the check job; v5.0.0 published on GitHub. No behaviour runner is configured: live agent-behaviour checks were not run. |
| Reviewed | 2026-11-11 |

</details>

---

## Closed 2026-11-11

### B-016

**A worktree's node_modules symlink is not ignored**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 5.1.1 is published.

| | |
|---|---|
| **Issue** | `core/gitignore.txt` ignored `node_modules/`; a pattern ending in `/` matches only directories, so a git worktree whose `node_modules` is a symlink to the main checkout's showed it as untracked, and `git add -A` committed it. Origin: found in the NERV repository (voidbrain/nerv [PR #264](https://github.com/voidbrain/nerv/pull/264); the symlink was removed there in commit 6f04ef5). That is NERV evidence, not a harness record. |
| **Reproduce** | In a repository using `core/gitignore.txt`, `ln -s ../other/node_modules node_modules`, then `git check-ignore node_modules` exits 1. |
| **Check** | `git check-ignore node_modules` exits 0 for a symlink; regression in tools/test-tools.mjs fails before the fix and passes after; v5.1.1 tagged. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-11 after PR #107's final head 9f2fdbd passed `check`, merged as 300ecb2, and tag v5.1.1 points at that merge commit. Project reconciles are owned by each project.

**Estimates:** Small remaining effort: zero; released.

| Field | Value |
|---|---|
| PR / evidence | [PR #107](https://github.com/voidbrain/project-harness/pull/107). Test: tools/test-tools.mjs, "gitignore: node_modules is ignored when it is a symlink" (committed failing first). The branch's first four commit messages say "B-032" by mistake: this record is B-016, and B-032 is an unrelated NERV record. CI 43009207651 failed only `Required maintenance evidence`: APPLY.md is a maintenance input and the receipt was missing; recorded in the next commit. |
| Opened | 2026-11-11 |
| Closed | 2026-11-11 |
| Verification | 2026-11-11: regression fails before the fix (`git check-ignore` exit 1) and passes after. Review: fresh-context mechanical review (Haiku) confirmed the one-line pattern change in both files, the failing test committed first and unchanged, `git check-ignore` exit 1 before and 0 after, the 5.1.1 stamps and template/backlog/maintenance checks; it did not run the test through the runner. CI 43009632384 failed `Optional source-owned records`: the record was written into the generated ledger instead of `docs/work/records/`; moved. |
| Reviewed | 2026-11-11 |

</details>

---

## Closed 2026-11-11

### F-052

**Evaluation dependencies raise a run when their test content changes**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 5.2.0 is published.

| | |
|---|---|
| **Issue** | A project that pins an evaluation dependency shipping test packs gets no signal when a new pin adds or changes cases: in a derived project, a pin added 28 cases that were never run or indexed. The harness already reports its own newer releases at session start, but not new test content in a project’s evaluation dependencies. |
| **Reproduce** | In a project with an evaluation dependency, pin a release that adds a pack: `check:freshness` and CI stay silent. |
| **Check** | A project declares evaluation dependencies in `.harness.json` (`evaluations`: name and a project-owned pending command that exits 1 and lists cases when any are unrun); `check:freshness` runs each and reports pending cases at session start; BACKLOG-RULES: a pending case keeps an open record naming it until a run covers it, and running real models stays owner-approved; APPLY explains adoption. No evaluation tool is named or imported by the template; a project without the setting is unaffected. Released as a minor version. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-11 after PR #110 / CI 43019509190 passed, merged c828f7d, and v5.2.0 was tagged and published on GitHub. Projects adopt it in their own backlogs.

**Estimates:** Small remaining effort: zero; released.

| Field | Value |
|---|---|
| PR / evidence | [PR #110](https://github.com/voidbrain/project-harness/pull/110). Test: tools/test-tools.mjs, "check-freshness: declared evaluation dependencies report pending cases and never fail the session". Review: fresh-context design review (Opus): one blocker (an invalid `timeoutMs` crashed check:freshness with ERR_OUT_OF_RANGE, 0 disabled the timeout) and should-fix items (SIGTERM-ignoring command outlived the timeout; exit 1 with no output reported as 0 cases; stderr discarded; record lacked the PR), all fixed in #110 with fixtures. |
| Opened | 2026-11-11 |
| Closed | 2026-11-11 |
| Verification | 2026-11-11 Script: tools/test-tools.mjs "check-freshness: declared evaluation dependencies report pending cases and never fail the session" (nothing pending, two listed, cut after ten, crash, missing command, timeout, a command ignoring SIGTERM, exit 1 with no cases, invalid and zero timeouts, malformed settings); test:tools pass. No behaviour runner is configured, so the agent-behaviour checks for the changed AGENTS/BACKLOG-RULES were not rerun. |
| Reviewed | 2026-11-11 |

</details>

---

## Closed 2026-11-11

### F-053

**Summable step estimates with feature and ledger totals**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 5.3.0 is published.

| | |
|---|---|
| **Issue** | Step estimates are free text ("0.5 focused day", "0 remaining"), so a feature's total and the backlog's total cannot be computed, and a completed step drops its original estimate to "0 remaining", leaving no baseline to compare with what it actually took. Owner request 2026-11-11: show each feature's total estimated days and the total of all features at the top of the backlog. |
| **Reproduce** | Open any derived project's generated backlog: no feature shows a total; the header shows none; a closed step reads 0 remaining with its original estimate only in Git history. |
| **Check** | Tasks carry optional numeric `days` (remaining) and `baselineDays` (first accepted estimate, kept at close); each feature's steps table has a total row (remaining, baseline, steps with unknown estimates, never counted as 0); the ledger header shows total remaining days of open records; totals are generated and check:work fails when stale; APPLY says how to backfill. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-11 after PR #113 and PR #114 passed CI and merged (main bf78bcb), and v5.3.0 was tagged and published on GitHub. Projects adopt it in their own backlogs.

**Estimates:** Small remaining effort: zero; released.

| Field | Value |
|---|---|
| PR / evidence | Implemented in [PR #113](https://github.com/voidbrain/project-harness/pull/113) (CI 43068637718). Review: fresh-context design review (Opus), no blocker, NERV compatibility checked on a copy; should-fix items (require(esm) needs Node 22.12, `since` kept same-day samples, measured mixed waits into focused days and zero actuals were outliers, a summary without a following blank line put the basis before it) and nits fixed in [PR #114](https://github.com/voidbrain/project-harness/pull/114) with regressions committed first. Planned in [PR #112](https://github.com/voidbrain/project-harness/pull/112) (owner request, 2026-11-11, from a derived project session). |
| Opened | 2026-11-11 |
| Closed | 2026-11-11 |
| Verification | 2026-11-11 Script: tools/test-work-items.mjs (F-053 totals, F-055 queue order and compact table, 5.3.0 review regressions) and tools/test-tools.mjs; test:tools 193 pass. Consumer compatibility checked by the reviewer on a copy of a derived project's backlog. |
| Reviewed | 2026-11-11 |

</details>

---

## Closed 2026-11-11

### F-055

**Backlog ordered by the work queue, with a compact steps table**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 5.3.0 is published.

| | |
|---|---|
| **Issue** | The generated backlog lists records by ID, so the next thing to work on is found only on the separate work-queue page; the feature steps table carries long dated basis text in every row, which makes it hard to scan. Owner request 2026-11-11: order the backlog by the work queue by default and put the feature steps table before the expandable sections. |
| **Reproduce** | Open a derived project's docs/BACKLOG.md: records are in ID order; the steps table (rendered just before the collapsed details) has multi-line effort cells. |
| **Check** | `workItems.order` = `queue` (default for new adoptions) or `id`; within each group records follow tools/backlog-queue.mjs order, deterministic on ties; the steps table shows step, remaining, baseline and status with the basis moved into details; placement confirmed by the owner. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-11 after PR #113 and PR #114 passed CI and merged (main bf78bcb), and v5.3.0 was tagged and published on GitHub. Projects adopt it in their own backlogs.

**Estimates:** Small remaining effort: zero; released.

| Field | Value |
|---|---|
| PR / evidence | Implemented in [PR #113](https://github.com/voidbrain/project-harness/pull/113) (CI 43068637718). Review: fresh-context design review (Opus), no blocker, NERV compatibility checked on a copy; should-fix items (require(esm) needs Node 22.12, `since` kept same-day samples, measured mixed waits into focused days and zero actuals were outliers, a summary without a following blank line put the basis before it) and nits fixed in [PR #114](https://github.com/voidbrain/project-harness/pull/114) with regressions committed first. Planned in [PR #112](https://github.com/voidbrain/project-harness/pull/112) (owner request, 2026-11-11, from a derived project session). |
| Owner decision | 2026-11-11: the steps table stays just before the collapsed details ("yeah, it's fine"). |
| Opened | 2026-11-11 |
| Closed | 2026-11-11 |
| Verification | 2026-11-11 Script: tools/test-work-items.mjs (F-053 totals, F-055 queue order and compact table, 5.3.0 review regressions) and tools/test-tools.mjs; test:tools 193 pass. Consumer compatibility checked by the reviewer on a copy of a derived project's backlog. |
| Reviewed | 2026-11-11 |

</details>

---

## Closed 2026-11-11

### F-054

**Compare estimates with actual effort and re-estimate when they drift**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 5.3.0 is published and the owner confirmed the thresholds.

| | |
|---|---|
| **Issue** | Estimates are never checked against what steps actually took, so a systematic bias (for example every "0.5 day" step taking 2) persists into every new plan. work-usage already compares a job's pre-work estimate with its elapsed time, but nothing links that to backlog steps or prompts a re-estimate. Owner request 2026-11-11: compare each completed step's estimate with real data and add a periodic, conditional re-estimation rule triggered by the number and size of discrepancies. |
| **Reproduce** | Close several steps in a derived project whose actual effort differs from the estimate: nothing reports the gap and open steps keep their old estimates. |
| **Check** | A closed step records `actualDays` with its source (measured from work-usage, or stated, never shown as measured); `work-items calibrate` reports actual/baseline ratios by size and capability with sample counts, read-only; check:freshness asks to re-estimate the named open steps when at least `estimation.minSamples` closed steps since the last calibration have a median ratio beyond `estimation.ratio` or any step beyond `estimation.outlier`; re-estimates change `days` with a dated basis and keep `baselineDays`; a material increase still goes to the owner. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-11: released in v5.3.0 (PRs #113 and #114, main bf78bcb); the owner confirmed the default thresholds (5 samples, 1.5x median, 3x outlier, 6 hours a day) the same day.

**Estimates:** Small remaining effort: zero; released.

| Field | Value |
|---|---|
| PR / evidence | Implemented in [PR #113](https://github.com/voidbrain/project-harness/pull/113) (CI 43068637718). Review: fresh-context design review (Opus), no blocker, NERV compatibility checked on a copy; should-fix items (require(esm) needs Node 22.12, `since` kept same-day samples, measured mixed waits into focused days and zero actuals were outliers, a summary without a following blank line put the basis before it) and nits fixed in [PR #114](https://github.com/voidbrain/project-harness/pull/114) with regressions committed first. Planned in [PR #112](https://github.com/voidbrain/project-harness/pull/112) (owner request, 2026-11-11, from a derived project session). |
| Owner decision | 2026-11-11: default re-estimation thresholds confirmed. |
| Opened | 2026-11-11 |
| Closed | 2026-11-11 |
| Verification | 2026-11-11 Script: tools/test-work-items.mjs (actual effort validation, calibrate, since, zero actuals) and tools/test-tools.mjs (check-freshness reminder); test:tools 193 pass. |
| Reviewed | 2026-11-11 |

</details>

---

## Closed 2026-11-11

### F-056

**Actual effort next to baseline and remaining in the steps table**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 5.4.0 is published.

| | |
|---|---|
| **Issue** | The steps table shows remaining and baseline effort but not the time already spent, so completed and partly done steps cannot be compared with their estimate at a glance. Owner request 2026-11-11: add a column with completed or partial work time, ordered Baseline, Actual, Remaining; a step without a recorded actual shows 0. |
| **Reproduce** | Render a feature with feature plans in 5.3.0: the table has Remaining, Baseline and Status only, and `actualDays` is refused on a step that is not closed. |
| **Check** | The steps table reads Step, Baseline, Actual, Remaining, Status; Actual shows `actualDays` with its source, marked "so far" for open steps, or 0 days when none is recorded; started steps may record `actualDays`, planned ones may not; the total row and backlog total add recorded actual effort; calibration uses recorded actuals of closed steps only; release with CHANGELOG and APPLY. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-11 after PR #117 and PR #118 passed CI and merged (main a415d04), and v5.4.0 was tagged and published on GitHub.

**Estimates:** Small remaining effort: zero; released.

| Field | Value |
|---|---|
| PR / evidence | [PR #117](https://github.com/voidbrain/project-harness/pull/117) (CI 43070967196). Review: fresh-context design review (Opus), no blocker; should-fix (the total row showed a bare 0 days when no step recorded an actual, reading as measured; docs did not say a row's 0 means not recorded) fixed in [PR #118](https://github.com/voidbrain/project-harness/pull/118) with its regression committed first. Test: tools/test-work-items.mjs "F-056: the steps table shows baseline, actual (final or so far) and remaining; totals add actual effort"; three 5.3.0 assertions changed because this record's Check reorders the columns and allows actual effort on started steps. |
| Opened | 2026-11-11 |
| Closed | 2026-11-11 |
| Verification | 2026-11-11 Script: tools/test-work-items.mjs F-056 test and review regression; test:tools 194 pass. |
| Reviewed | 2026-11-11 |

</details>

---

## Closed 2026-11-11

### F-057

**Dependencies in each record; retire the queue and dependency pages**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 5.5.0 is published.

| | |
|---|---|
| **Issue** | Since 5.3.0 the ledger lists records in work-queue order, so the generated work-queue page repeats it; the dependency page is the only place that shows a record's Unlocks, away from the record. Owner request 2026-11-11: remove both pages if agents do not need them, and show Depends on and Unlocks with each feature and bug. |
| **Reproduce** | Open a derived project's docs/BACKLOG.md and docs/agents/backlog-queue.md and backlog-dependencies.md: the queue page repeats the ledger order; Unlocks appear only on the dependency page. |
| **Check** | Each record with prerequisites or dependents shows a generated `Depends on · Unlocks` line with working links; both pages are no longer generated and projects delete them; the tools still validate cycles, links and queue fields in `--check`; rules, APPLY, README and CHANGELOG updated; released as 5.5.0. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-11 after PR #120 and PR #121 passed CI and merged (main 6b6abf7), and v5.5.0 was tagged and published on GitHub. Projects adopt it in their own backlogs.

**Estimates:** Small remaining effort: zero; released. Estimated at about 2.5 focused days; the work took about 1.5 agent hours including review, the gap F-058 addresses.

| Field | Value |
|---|---|
| PR / evidence | [PR #120](https://github.com/voidbrain/project-harness/pull/120). Review: fresh-context design review (Opus), no blocker, checked on a copy of a derived backlog; should-fix items (a differently spaced summary header silently lost the line; projects without source-owned records lose Unlocks, now stated; links to the retired pages were not checked; the build now also fails on an invalid graph, now stated) fixed in [PR #121](https://github.com/voidbrain/project-harness/pull/121) with regressions committed first. Planned and implemented in one PR (owner request 2026-11-11). Agent use assessed: the queue page's order is the ledger's since 5.3.0, and its lanes follow from each record's human cue, status and prerequisites; the dependency page's only unique content, Unlocks, moves into the records. Validation stays. |
| Opened | 2026-11-11 |
| Closed | 2026-11-11 |
| Verification | 2026-11-11 Script: tools/test-work-items.mjs F-057 test, rewritten tools/test-backlog-queue.mjs and test-backlog-dependencies.mjs; record line checked on a copy of a derived project's backlog (40 records, backlog/queue/work checks pass). |
| Reviewed | 2026-11-11 |

</details>

---

## Closed 2026-11-11

### F-058

**Estimate in agent hours, with owner time apart, and always record actuals**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 5.6.0 is published.

| | |
|---|---|
| **Issue** | Step estimates are in human focused days while agents do the work: on 2026-11-11 four delivered features took roughly 0.05–0.1 of their estimates (B-002 in gauntlet-protocol 1 day → about 45 min; F-053–F-055 7 days → about 2 h; F-056 0.5 day → about 20 min; F-057 2.5 days → about 45 min), and no actuals were recorded, so calibration could not correct it. Owner, 2026-11-11: "it seems to me you are over estimating efforts"; plan this, then re-estimate the derived project. |
| **Reproduce** | Compare a derived project's backlog total (189.25 days for 158 steps) with the time recent steps took. |
| **Check** | Effort fields in agent hours with owner hours apart; tables and totals in hours, never added to days; calibration in like units; BACKLOG-RULES says to estimate in the time the work takes and to always record an actual on close; APPLY and CHANGELOG; released as 5.6.0. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-11 after PR #123 and PR #124 passed CI and merged (main f1b6477), and v5.6.0 was tagged and published on GitHub. Projects re-estimate in their own backlogs.

**Estimates:** Small remaining effort: zero; released. Baseline 2.25 agent hours; stated actual about 0.5 h (F-058-T01).

| Field | Value |
|---|---|
| PR / evidence | [PR #123](https://github.com/voidbrain/project-harness/pull/123). Test: tools/test-work-items.mjs "F-058: agent hours with owner time apart…". Review: fresh-context design review (Opus), no blocker, backward compatible on a days-only copy of a derived backlog; should-fix items (missing-estimate warning and wording ignored hours; an actual in days vanished on a step re-estimated in hours; a closed step in hours could show its estimate as remaining; re-estimate baseline unstated; calibration paragraph and freshness reminder worded for days; conflicting time definitions and no way to say an actual is unknown; day-era samples pooled with hour samples) fixed in [PR #124](https://github.com/voidbrain/project-harness/pull/124) with regressions committed first. |
| Opened | 2026-11-11 |
| Closed | 2026-11-11 |
| Verification | 2026-11-11 Script: tools/test-work-items.mjs F-058 test and review regression; test:tools 197 pass. |
| Reviewed | 2026-11-11 |

</details>

---

## Closed 2026-11-12

### F-059

**One priority-ordered list and a fuller record summary table**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 6.0.0 is published.

| | |
|---|---|
| **Issue** | Owner, 2026-11-12: the ledger is still grouped in Bugs and reliability and Features and improvements although it is ordered by priority; merge the two. Add the total remaining time after the Effort cell, and move Depends on, Unlocks and Human action required (icon + Yes/No in the cell) into the same summary table. Owner, later the same day: Remaining must show on every record, bugs included; create a T01 where a record has no step so all records keep the same format. |
| **Reproduce** | Run `work-items build` in a project with source-owned records and `workItems.order: "queue"`: bugs and features are two lists, and Depends on / Unlocks and the human cue sit outside the summary table. |
| **Check** | A `{"records": "all"}` segment lists bugs and features as one list in queue order; the generated summary table reads Signal, Priority, Status, Effort, Remaining, Depends on, Unlocks, Human action; the human line keeps icon and sentence; with feature plans every record, bugs included, has at least one step and the steps table; sources and archives keep the authored form and every reader (check-backlog, queue, solution) accepts both; rules, APPLY and CHANGELOG; released as 6.0.0. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-12 after PR #126 passed CI and merged (main e178569), and v6.0.0 was tagged and published on GitHub. Projects reconcile in their own backlogs.

**Estimates:** Small remaining effort: zero; released. Baseline 2 agent hours; stated actual about 2 h (F-059-T01 1.5 h, F-059-T02 0.5 h).

| Field | Value |
|---|---|
| PR / evidence | [PR #126](https://github.com/voidbrain/project-harness/pull/126). Test: tools/test-work-items.mjs "F-059: one list for bugs and features…" and the bug-plan regression in "optional upfront plans…", tools/test-tools.mjs check-backlog generated table cases, tools/test-profiles.mjs "F-059: the dashboard reads the human cue…"; the two F-057 placement tests changed their expectation because the owner moved Depends on / Unlocks into the table. Review: fresh-context design review (Opus), no blocker; should-fix items fixed in the PR (release made major since `check:work` fails until the ledger is rebuilt; template ledger legend reworded); notes taken (solution reads the generated cell first; an all-unestimated record shows `N unestimated`). |
| Opened | 2026-11-12 |
| Closed | 2026-11-12 |
| Verification | 2026-11-12 Script: test:tools pass on PR #126 CI. |
| Reviewed | 2026-11-12 |

</details>

---

### F-060

**Estimate calibration reports bugs and features apart**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 6.1.0 is published.

| | |
|---|---|
| **Issue** | Owner, 2026-11-12: the estimate-drift reminder pools bug and feature steps, so it cannot tell whether one kind drives the drift; report and judge them apart. The formula stays the same for both (actual ÷ baseline); only the grouping changes. |
| **Reproduce** | In a project with closed B- and F- steps, run `node tools/work-items.mjs calibrate`: the output has `bySize`, `bySource` and `byUnit` but no split by kind, and a drift in one kind can be hidden by the pooled median. |
| **Check** | `calibrate` returns `byKind` (`bug`, `feature`); when both kinds have samples, a kind with at least `minSamples` and a median outside the band adds its own reason; with one kind only there is no per-kind reason (it would repeat the pooled one); when the pooled median also drifts, the kind's reason is kept to name which kind drives it; rules (both copies) and CHANGELOG; released as 6.1.0. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-12 after PR #128 passed CI and merged (main 47a5ff9), and v6.1.0 was tagged and published on GitHub. Projects reconcile in their own backlogs.

**Estimates:** Small remaining effort: zero; released. Baseline 1 agent hour; stated actual about 1 h (F-060-T01).

| Field | Value |
|---|---|
| PR / evidence | [PR #128](https://github.com/voidbrain/project-harness/pull/128). Test: tools/test-work-items.mjs "F-060: calibration reports bugs and features apart…". Review: fresh-context design review (Opus), no blocker; notes fixed in the PR (Check wording, tests for both kinds drifting and estimation off). |
| Opened | 2026-11-12 |
| Closed | 2026-11-12 |
| Verification | 2026-11-12 Script: test:tools pass on PR #128 CI. |

| Reviewed | 2026-11-12 |

</details>

---

### F-061

**Steps table names the baseline of a re-estimated step**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 6.2.0 is published.

| | |
|---|---|
| **Issue** | Owner, 2026-11-12 (a project step showed Baseline 1.5 h, Actual 0 h, Remaining 1 h, Planned): "how is this possible?" Remaining is the current estimate after a calibration re-estimate, not baseline minus actual, and the row does not say so. Owner chose `1 h (was 1.5)`; worded `(planned 1.5)` so that after several re-estimates it cannot read as the previous value. |
| **Reproduce** | Re-estimate an open step (`agentHours` 1, `baselineAgentHours` 1.5) and run `node tools/work-items.mjs build`: its Remaining cell reads `1 h` with nothing tying it to the 1.5 h baseline. |
| **Check** | An open step whose remaining time differs from its baseline shows `<remaining> (planned <baseline>)`, in hours and days, before any owner hours; always the baseline after any number of re-estimates; closed and unchanged steps have no suffix; rules (both copies) and CHANGELOG; released as 6.2.0. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-12 after PR #130 passed CI and merged (main 488a2a6), and v6.2.0 was tagged and published on GitHub. The close PR adds the review's two missing test rows (days→hours re-estimate with no hours baseline, days with no baseline). Projects reconcile in their own backlogs.

**Estimates:** Small remaining effort: zero; released. Baseline 0.75 agent hours; stated actual about 1 h (F-061-T01).

| Field | Value |
|---|---|
| PR / evidence | [PR #130](https://github.com/voidbrain/project-harness/pull/130). Test: tools/test-work-items.mjs "F-061: a re-estimated open step names its baseline next to the remaining time". Review: fresh-context design review, no blocker; test-gap note fixed in the close PR; wording note ("planned" next to the Planned status) reported to the owner. |
| Opened | 2026-11-12 |
| Closed | 2026-11-12 |
| Verification | 2026-11-12 Script: test:tools pass on PR #130 CI. |
| Reviewed | 2026-11-12 |

</details>

---

### F-062

**Every branch in its own worktree; the primary checkout stays on main**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 6.3.0 is published.

| | |
|---|---|
| **Issue** | Owner, 2026-11-12, from a project: parallel-work said "separate clean branches/worktrees", so an agent read `git checkout -b` in the single primary checkout as compliant; the trigger "parallel branches" did not fire for a single task. That project's primary checkout runs its live user service, which then ran a feature branch. Owner chose: always a worktree. |
| **Reproduce** | Read core/AGENTS.md "On its own" and parallel-work "Shared claims" at v6.2.0: nothing forbids switching the primary checkout off `main` for a single task. |
| **Check** | core/AGENTS.md and this repository's AGENTS say every task branches in a separate `git worktree` and the primary checkout stays on `main`; a project names what relies on it with a project line; parallel-work (both copies) says a branch switched in the primary checkout does not satisfy it; CHANGELOG and APPLY step; released as 6.3.0. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-12 after PR #132 passed CI and merged (main 5e0ce97), and v6.3.0 was tagged and published on GitHub. Projects reconcile in their own backlogs.

**Estimates:** Small remaining effort: zero; released. Baseline 0.5 agent hours; stated actual about 0.75 h including the review fixes (F-062-T01).

**Behaviour checks:** core/AGENTS.md changed, which would rerun the agent-behaviour checks; no behaviour runner is configured in this repository, so none ran (owner choice, as at v3.3.0).

| Field | Value |
|---|---|
| PR / evidence | [PR #132](https://github.com/voidbrain/project-harness/pull/132). Review: fresh-context design review; blocker (maintenance receipt not re-recorded, CI red) and should-fix items (release steps in a worktree, no edits in the primary checkout, this repository's deletion clause, backlog header, behaviour-check note, stale estimate) fixed in the PR. |
| Opened | 2026-11-12 |
| Closed | 2026-11-12 |
| Verification | 2026-11-12 Script: check:template, check:backlog, check:rules, maintenance check and test:tools pass on PR #132 CI. |
| Reviewed | 2026-11-12 |

</details>

---

### F-063

**Effort from remaining agent hours, latest estimate, Status with its colour**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 7.0.0 is published.

| | |
|---|---|
| **Issue** | Owner, 2026-11-12, from a project: the steps table's Baseline column and the `(planned 1.5)` suffix (F-061) read as clutter; the size word sat inside the Remaining cell and never changed as work was done; the summary's Signal column repeated Status; and the total `22.75 h + 6 h owner and 0 days` printed a zero day unit (one step still in days) and left the agent part unlabelled. Owner chose: Effort first, sized from remaining agent hours only (🟢 ≤1 h, 🟡 ≤4 h, 🔴 ≤8 h, 🟣 more); Estimate shows the latest estimate; baseline kept for calibration but not shown; Signal merged into Status. |
| **Reproduce** | At v6.3.0, re-estimate an open step (`agentHours` 1, `baselineAgentHours` 1.5) and keep one open step in days with `days` 0, then run `node tools/work-items.mjs build`: the row reads `🟢 Small — 1 h (planned 1.5)` and the totals end `and 0 days`. |
| **Check** | Steps table `Effort, Step, Estimate, Actual, Remaining, Status`, size from remaining agent hours; `estimateAgentHours` optional and shown, else the baseline; no `(planned …)`; totals label `agent` beside owner time and drop a zero unit; generated summary `Status, Priority, Effort, Remaining, …` with `🔴 Open` and the record size from its steps; check-backlog, backlog-queue and solution read it (Very large ranks after Large); record sources and archives unchanged; rules (both copies), CHANGELOG, APPLY; released as 7.0.0. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-12 after PR #133 passed CI and merged (main 1d0902b), and v7.0.0 was tagged and published on GitHub. Projects reconcile in their own backlogs.

**Estimates:** Baseline 3 agent hours (Medium on the new scale), judged 2026-11-12 from F-059 (summary table across the same readers); 1 h remains for review fixes and the release, so the record now reads Small.

| Field | Value |
|---|---|
| PR / evidence | [PR #133](https://github.com/voidbrain/project-harness/pull/133). Review: fresh-context design review, no blocker; should-fix items (silent baseline fallback now warned by `work-items check`, a regression test for the zero-day total, PR named, estimate wording) and nits (— for an all-closed record, `6 h owner` without `0 h agent`, 6.x ledger hint) fixed. |
| Opened | 2026-11-12 |
| Closed | 2026-11-12 |
| Verification | 2026-11-12 Script: test:tools (204 pass), check:template, check:backlog, check:rules and the maintenance check pass on PR #133 CI. |
| Reviewed | 2026-11-12 |

</details>

---

### F-064

**A human action links its exact procedure**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 7.1.0 is published.

| | |
|---|---|
| **Issue** | Owner, 2026-11-12, from a project: a record's human action said "run the T13 copy-paste procedure below", but the procedure sat inside the collapsed details; its Reproduce row said only "Follow README commands and the owning milestone in ROADMAP"; the line still waited on a PR merged that morning. "I should not manually search for files and lose myself between pointers of pointers." Other records there said "steps in details" or named a bare path. |
| **Reproduce** | Read the human-action rule in BACKLOG-RULES ("Record and evidence requirements") at v6.3.0: it asks for one short sentence and puts long plans in details, with nothing requiring a link to the procedure. |
| **Check** | Both BACKLOG-RULES copies: a human action that asks someone to do something carries one link to a page holding the steps (copy-paste blocks naming the machine, expected result after each), Reproduce links the same, no "below"/"in details"/unlinked path/page that sends the reader on, decisions link their options document, the line is updated when what it waits for happens; CHANGELOG and APPLY; released as 7.1.0. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-12 after PR #134 passed CI and merged (main a7e39da), and v7.1.0 was tagged and published on GitHub. Projects reconcile in their own backlogs.

**Estimates:** Small: one rule paragraph in two copies and a release. Baseline 0.5 agent hours, judged 2026-11-12 from F-062.

**Check, not rule:** a mechanical check of 🧑 lines (no link, or "below") would fail existing projects and needs a decision on decision-only cues; not added. Rule text only, so the release is minor.

| Field | Value |
|---|---|
| PR / evidence | [PR #134](https://github.com/voidbrain/project-harness/pull/134). Review: fresh-context design review (Sonnet), no blocker; should-fix items fixed: "visible section" dropped (the record layout has no place for one), the link test made decidable (the target holds the steps itself), a fallback with nothing to run, the link as the plan's only trace in the sentence, APPLY names the maintenance receipt. |
| Opened | 2026-11-12 |
| Closed | 2026-11-12 |
| Verification | 2026-11-12 Script: check:template, check:backlog, check:rules, the maintenance check and test:tools pass on PR #134 CI. |
| Reviewed | 2026-11-12 |

</details>

---

### B-017

**A record whose steps are all closed fails the queue-ordered build (7.0.0)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />No action remains; release 7.1.1 is published.

| | |
|---|---|
| **Issue** | Found 2026-11-12 while reconciling a project to 7.0.0: `work-items build` stopped with `B-042: unknown effort`. F-063's review fix sized an active record with no open step as `—` in the generated summary; `backlog-queue` reads that summary for queue order and accepts only size words. Records awaiting verification (all steps closed, record still Implemented) are common, so every queue-ordered project with one cannot build. |
| **Reproduce** | With `workItems.featurePlans` and `order: "queue"`, an Implemented record whose only step is closed: `node tools/work-items.mjs build` fails with `<ID>: unknown effort`. Test: tools/test-work-items.mjs "B-017". |
| **Check** | The record keeps its authored size in the generated summary; its steps Total row shows —; the queue-ordered build passes; the failing test is committed before the fix and unchanged by it; CHANGELOG 7.1.1; released. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-12 after PR #135 passed CI and merged (main acf4980), and v7.1.1 was tagged and published on GitHub. A consumer reconcile on 7.1.1 builds its queue-ordered ledger with all-closed records (evidence only, not a gate). Projects on 7.0.0 or 7.1.0 with queue order copy `tools/work-items.mjs`.

**Estimates:** Small: one function and a test. Baseline 0.5 agent hours, judged 2026-11-12.

| Field | Value |
|---|---|
| PR / evidence | [PR #135](https://github.com/voidbrain/project-harness/pull/135). Failing test committed first (690003f), unchanged by the fix. Review: fresh-context design review (Sonnet), no blocker; nit fixed (the F-063 review test title now says only the Total row shows —). Closed in [PR #136](https://github.com/voidbrain/project-harness/pull/136); No review: records only, the fix was reviewed in #135. |
| Opened | 2026-11-12 |
| Closed | 2026-11-12 |
| Verification | 2026-11-12 Script: test:tools (205 pass, including the B-017 regression) and the maintenance check pass on PR #135 CI. |
| Reviewed | 2026-11-12 |

</details>

---

### F-065

**The human-action cue names its kind: procedure or decision**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-12: v8.0.0 published (PR #137, green CI).

| | |
|---|---|
| **Issue** | Owner, 2026-11-12, from a project: a ledger lists records that wait on a human, but cannot show whether each waits on a procedure (someone runs or checks something) or a decision. The cue is only Yes/No, so neither the record row nor a project's recap can split them. |
| **Reproduce** | At v7.1.1, read the human-action line format in BACKLOG-RULES ("Record and evidence requirements") and `HUMAN_LINE` in `core/tools/work-items.mjs`: the only values are Yes and No, and the generated row has one Human action cell. |
| **Check** | The cue is Procedure, Decision, Both or No in both BACKLOG-RULES copies and every tool that reads it (work-items, check-backlog, backlog-queue, solution, task-claims, behaviour); the generated summary shows Procedures and Decision cells (🧑 or —); check-backlog refuses an active `Yes` with a message naming the release; archives keep theirs; tests cover each kind; CHANGELOG 8.0.0 and an APPLY reconcile step. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-12: PR #137 merged as f8e1469 with CI 43308497924 green; tag v8.0.0 pushed. Projects reconcile in their own backlogs.

**Estimates:** Small: one grammar change in six tools, tests, two rule copies and a release. 2.5 agent hours, judged 2026-11-12 from F-063 and F-064.

**Major release:** an active `Yes` fails `check:backlog` and the generated summary changes shape, so every project rewrites its 🧑 cues and rebuilds its ledger.

| Field | Value |
|---|---|
| PR / evidence | [PR #137](https://github.com/voidbrain/project-harness/pull/137). Review: fresh-context reviewer (Opus), no blocker; three should-fix fixed in the PR (solution reads a component's 7.x generated row and an archived Yes, with a test; the template's own ledger legend), and note 4 (task-claims still refuses a Yes parent); notes 5–7 confirmed parsing, copies and rules. Tests: `npm run test:tools` 206 passed (Yes refused with its message; each kind accepted; generated Procedures/Decision cells checked, rendered and read back by the queue and the solution dashboard). |
| Opened | 2026-11-12 |
| Verification | Closed 2026-11-12: CI 43308497924 passed on PR #137; v8.0.0 tagged on f8e1469. |
| Reviewed | 2026-11-12 |

</details>

---

## Closed 2026-11-13

### F-067

**A blocker is listed above what it blocks**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-13: v8.2.0 published (PR #147, green CI).

| | |
|---|---|
| **Issue** | Owner, 2026-11-13, from a project: the generated ledger lists a P1 record right after the first one although it depends on a lower-priority record far below, so the list does not read in working order. The order should follow the priorities and move blockers above the blocked. |
| **Reproduce** | At `b759107`, with `workItems.order: "queue"`, give a P1 record a Depends on link to an open P3 record and run `node tools/work-items.mjs build`: the P1 record is listed above its prerequisite. |
| **Check** | An open prerequisite in the same group, with its own prerequisites first, is listed just above the first record that waits on it, whatever its priority or lane; records that wait on nothing keep the priority order; the build is deterministic and `work-items check` accepts it; a test fails without the change; both BACKLOG-RULES copies, CHANGELOG 8.2.0 and an APPLY reconcile step. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-13: PR #147 merged as 8e99352 with CI 43388826349 green; tag v8.2.0 pushed. One PR, released as 8.2.0 (8.1.0 is held by the open F-066 change, PR #139). The release also carries the tool and rule changes merged since 8.0.0 without an entry (#140–#146), now listed in the CHANGELOG. Projects reconcile in their own backlogs.

**Estimates:** Small: one ordering pass in `work-items.mjs`, a test, two rule copies and a release. 1 agent hour, judged 2026-11-13 from F-065.

| Field | Value |
|---|---|
| PR / evidence | [PR #147](https://github.com/voidbrain/project-harness/pull/147). Review: fresh-context reviewer, one blocker fixed in the PR (a prerequisite in another layout group was moved inside its own group, breaking that group's priority order; the move is now limited to the group, with a test) and two should-fix taken (comment wording; cases for an external, a closed archived prerequisite and an explicit Queue order); copies, versions, rule text and the CHANGELOG summary confirmed. Tests: `npm run test:tools` (F-067 test committed failing first, then passing). |
| Opened | 2026-11-13 |
| Verification | Closed 2026-11-13: CI 43388826349 passed on PR #147; v8.2.0 tagged on 8e99352. |
| Reviewed | 2026-11-13 |

</details>

---

### F-068

**A ready owner step shows in the human-action cells; the column is Decisions**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-13: v8.3.0 published (PR #149, green CI).

| | |
|---|---|
| **Issue** | Owner, 2026-11-13, from a project: a record has a step "agree the device matrix (owner decision)", yet the record is not listed under the human decisions, because the lists read only the record's own cue, which is No while agent work is next. Steps that are ready and wait on the owner are shown nowhere. Also: the cells are headed Procedures (plural) and Decision (singular). The owner chose: a record with a ready agent step and a ready owner step appears in the human lists. |
| **Reproduce** | At v8.2.0, give a record with cue No an open step whose prerequisites are closed and that needs an owner decision; run `node tools/work-items.mjs build`: both cells show —. |
| **Check** | A task file may carry `effort.ownerKind` (`procedure`, `decision`, `both`; anything else fails); a ready step with it (planned or ready, every prerequisite step verified or closed) puts 🧑 in the matching generated cell beside the record's own cue, a waiting, implemented or closed one does not; the line keeps its icon, `check-backlog` accepts a 💻 line under 🧑 cells in the generated ledger and still refuses a 🧑 line without one; the queue keeps such a record among the agent candidates; the header reads Decisions and `check-backlog` still reads Decision; tests cover each; both BACKLOG-RULES copies, the ledger legend, CHANGELOG 8.3.0 and an APPLY reconcile step. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-13: PR #149 merged as eb83f78 with CI 43393042236 green; tag v8.3.0 pushed. One PR, released as 8.3.0. Projects reconcile in their own backlogs.

**Estimates:** Small: four tools, tests, two rule copies and a release. 1.5 agent hours, judged 2026-11-13 from F-065 and F-067.

| Field | Value |
|---|---|
| PR / evidence | [PR #149](https://github.com/voidbrain/project-harness/pull/149). Review: fresh-context reviewer, no blocker; taken in the PR: an owner step counts only while planned or ready and a verified prerequisite satisfies it, as in task-claims, with the rule text saying so; tests for an implemented owner step, a verified prerequisite in another record, the six-column Decision header and the queue lane. Not taken: `task-claims` refusing a step with `ownerKind` (such a step can hold agent work, for example drafting the options). By design the solution dashboard shows the kind from the cells while the queue keeps the record among the agent candidates. Tests: `npm run test:tools`. |
| Opened | 2026-11-13 |
| Verification | Closed 2026-11-13: CI 43393042236 passed on PR #149; v8.3.0 tagged on eb83f78. |
| Reviewed | 2026-11-13 |

</details>

---

### B-018

**A relative template path is not found from a worktree at another depth**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🟢 | 🔶 P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-13: released as `v8.5.1`.

| | |
|---|---|
| **Issue** | `check-harness` and `reconcile-preview` resolve a relative `template.path` from the current directory. AGENTS asks for every task in a `git worktree`, under `.claude/worktrees/` or in a sibling directory, so the same path points elsewhere: from a worktree two levels deeper than the main checkout the check reports the template missing and skips the comparison (reported by a project's full audit of 2026-11-13 and seen the same day in a second project). |
| **Reproduce** | Set `template.path` to `../project-harness` in a project, add a worktree under `.claude/worktrees/<name>` and run `node tools/check-harness.mjs` there. |
| **Check** | A relative `template.path` resolves from the main checkout (the parent of `git rev-parse --git-common-dir`), so the main checkout and any worktree find the same template; a regression test fails without the fix. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** B-018-T01 (2026-11-13): a relative `template.path` resolves from the main checkout in `check-harness` and `reconcile-preview`; regression in `tools/test-tools.mjs` fails without the fix (from `.claude/worktrees/task` it reported the template missing).

**Estimates:** Estimated 2026-11-13 at `0.5 h` agent.

| Field | Value |
|---|---|
| PR / evidence | [PR #153](https://github.com/voidbrain/project-harness/pull/153) (v8.5.1); reported by a project's full audit, 2026-11-13. |
| Opened | 2026-11-13 |
| Verification | 2026-11-13: `npm run test:tools`, `npm run check:template`, `npm run format:check`, `npm run lint`, `npm run check:backlog` |
| Reviewed | 2026-11-13 |

</details>

---

### F-070

**merge-when-green works with a GitHub merge queue**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🟢 | 🔶 P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-13: released as `v8.7.0`.

| | |
|---|---|
| **Issue** | A project chose a GitHub merge queue so that every combination reaching `main` is tested first (owner request from a project, 2026-11-13). `merge-when-green` passes `--merge` and `--delete-branch` and reports "merged" as soon as `gh pr merge` returns; with a queue, that call only queues the PR, which can still leave the queue when its merge-group checks fail. |
| **Reproduce** | Enable a merge queue on the default branch and run `node tools/merge-when-green.mjs <PR>`. |
| **Check** | With a queue the tool queues without a strategy, reports `queued`, waits until the PR is merged, and exits 4 if it leaves the queue unmerged; without a queue it behaves as before; tests cover both. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** F-070-T01 (2026-11-13): `merge-when-green` asks GitHub whether the base branch has a merge queue; with one it queues without a strategy, waits for the merge and exits 4 if the PR leaves the queue; regression (committed first, 676bf25) in `tools/test-tools.mjs`.

**Estimates:** Estimated 2026-11-13 at `0.5 h` agent.

| Field | Value |
|---|---|
| PR / evidence | [PR #156](https://github.com/voidbrain/project-harness/pull/156) (v8.7.0); owner request from a project, 2026-11-13. |
| Opened | 2026-11-13 |
| Verification | 2026-11-13: `npm run test:tools` (215 pass), `check:template`, `lint`, `format:check` |
| Reviewed | 2026-11-13 |

</details>

---

### F-071

**Owner work and dependencies at step level: 🧑‍🔧 / 🤔 columns with links, steps waiting on steps of other records**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🟢 | 🔶 P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-11-13: released as `v8.8.0`.

| | |
|---|---|
| **Issue** | Owner request from a project, 2026-11-13. A feature is made of steps, and each step may need a person to run something (a procedure) or choose (a decision). The steps table did not show that, the summary used one face (🧑) for both, and the page to follow was not linked from the step. Dependencies were authored per record, so a feature that needed one step of another looked blocked by all of it, and none of its own steps showed which one waited. |
| **Reproduce** | A record with an owner step and a record whose Depends on row names another record that is mostly done. |
| **Check** | The steps table has Procedure and Decision columns with 🧑‍🔧 and 🤔, linked through the step's `ownerLink`; the summary cells use the same faces; a step may depend on a step of another record, and Depends on / Unlocks then name that step; a waiting step's status names what it waits on; `check:work` reports owner steps without a link and record-level dependencies that name no step; tests cover all of it. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** F-071-T01 (2026-11-13): Procedure and Decision columns with 🧑‍🔧 / 🤔 and `ownerLink` in the steps table; the same faces in the summary, read alongside 🧑 by check-backlog, backlog-queue and solution; cross-record step dependencies in Depends on / Unlocks and in the waiting step's status; `check:work` reports owner steps without a link and record-level dependencies. Regressions committed first (c9ee48a); F-059 and F-068 expectations updated for the new faces.

**Estimates:** Estimated 2026-11-13 at `1.5 h` agent.

| Field | Value |
|---|---|
| PR / evidence | [PR #158](https://github.com/voidbrain/project-harness/pull/158) (v8.8.0); owner request from a project, 2026-11-13. |
| Opened | 2026-11-13 |
| Verification | 2026-11-13: `npm run test:tools` (217 pass), `check:template`, `lint`, `format:check`, `check:rules` |
| Reviewed | 2026-11-13 |

</details>

---

### F-072

**Owner steps that still wait on agent work show ⏳ and an Agent 🤖 column, not a human face**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🟢 | 🔶 P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-13: released as `v8.9.0`.

| | |
|---|---|
| **Issue** | Owner request from a project, 2026-11-13. An upfront plan puts the owner's acceptance steps after the agent steps that build what they test, so every project has owner steps that wait on agent work. 8.8.0 drew 🧑‍🔧 / 🤔 on all of them, so the steps table read as if the owner were holding them up, and `check:work` asked for a page that could only invent commands ahead of the code. |
| **Reproduce** | A record with an agent step and an owner step that depends on it. |
| **Check** | The steps table has an Agent column (🤖 where a step has agent work); an owner step whose prerequisites are not all verified or closed shows ⏳ in its owner column and `waits on <step>` in its status; the face appears once it is the owner's turn; `ownerStepsWithoutLink` lists only owner steps that are the owner's turn. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** F-072-T01 (2026-11-13): Agent 🤖 column, ⏳ and `waits on` for owner steps whose prerequisites are open, faces only on the owner's turn, `ownerStepsWithoutLink` limited to those; regressions committed first (051b10a); F-071 expectations gain the Agent column.

**Estimates:** Estimated 2026-11-13 at `0.5 h` agent.

| Field | Value |
|---|---|
| PR / evidence | [PR #159](https://github.com/voidbrain/project-harness/pull/159) (v8.9.0); owner request from a project, 2026-11-13. |
| Opened | 2026-11-13 |
| Verification | 2026-11-13: `npm run test:tools`, `check:template`, `lint`, `format:check` |
| Reviewed | 2026-11-13 |

</details>

---

### B-019

**Queue order ignores step-level dependencies**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🟢 | 🔶 P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-13: released as `v8.9.1`.

| | |
|---|---|
| **Issue** | Reported by a project, 2026-11-13. Since 8.8.0 a step may depend on a step of another record, and the Depends on / Unlocks cells show it, but `workItems.order: "queue"` read only record-level `Depends on` rows. A project that narrowed a record-level dependency to steps lost both effects: the prerequisite no longer got credit for what it unblocks, and it could be listed below the record that waits on it. |
| **Reproduce** | Two P2 records where one's step depends on a step of the other, which has the higher ID; build with queue order. |
| **Check** | A cross-record step dependency counts in queue order like a record-level one: the prerequisite moves above its first dependent and gets credit for what it unblocks; the waiting record keeps its lane; a closed prerequisite step counts nothing; a regression test fails without the fix. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** B-019-T01 (2026-11-13): `queueRank` adds cross-record step dependencies to the unblocks count and to prerequisite placement, not to lanes; regression committed first (f02e122).

**Estimates:** Estimated 2026-11-13 at `0.25 h` agent.

| Field | Value |
|---|---|
| PR / evidence | [PR #161](https://github.com/voidbrain/project-harness/pull/161) (v8.9.1); reported by a project, 2026-11-13. |
| Opened | 2026-11-13 |
| Verification | 2026-11-13: `npm run test:tools`, `check:template`, `lint`, `format:check` |
| Reviewed | 2026-11-13 |

</details>

---

### F-073

**One actor per step, and an Agent cell in the record summary**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🟢 | 🔶 P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-13: released as `v8.10.0`.

| | |
|---|---|
| **Issue** | Owner request from a project, 2026-11-13. A step could hold agent hours and owner work, or a decision and a procedure, so the steps table showed 🤖 and 🧑‍🔧 on one row without saying which comes first. The record summary showed Procedures and Decisions but not whether an agent could move the record now. |
| **Reproduce** | A step with `ownerKind` and `agentHours` above 0, or `ownerKind: "both"`. |
| **Check** | The summary has an Agent cell (🤖 an agent step is ready, ⏳ agent steps wait, — none open) before Procedures and Decisions; readers accept it; `check:work` lists open steps with more than one actor; the rules say one actor per step and retire `both` for new steps; tests cover it. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** F-073-T01 (2026-11-13): Agent summary cell, readers accept it, `mixedSteps` in `check:work`, one-actor rule; regression committed first (e942951).

**Estimates:** Estimated 2026-11-13 at `0.5 h` agent.

| Field | Value |
|---|---|
| PR / evidence | [PR #163](https://github.com/voidbrain/project-harness/pull/163) (v8.10.0); owner request from a project, 2026-11-13. |
| Opened | 2026-11-13 |
| Verification | 2026-11-13: `npm run test:tools` (220 pass), `check:template`, `lint`, `format:check`, `check:rules` |
| Reviewed | 2026-11-13 |

</details>

---

### F-074

**Steps ordered by what can move, with anchors and linked prerequisites**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🟢 | 🔶 P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-13: released as `v8.11.0`.

| | |
|---|---|
| **Issue** | Owner request from a project, 2026-11-13. A steps table listed steps by ID, so a step could appear above the prerequisite it waits on, and "waits on F-006-T08" was plain text the reader had to find. |
| **Reproduce** | A record whose higher-numbered step is a prerequisite of a lower-numbered one. |
| **Check** | Steps that can move now come first, then waiting steps with every prerequisite above what waits on it, then verified and closed steps; each row has an anchor; `waits on` names every open prerequisite as a link to its row; Depends on / Unlocks link step IDs to their rows; tests cover it. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** F-074-T01 (2026-11-13): step order by what can move, row anchors, linked `waits on` and Depends on / Unlocks; regression committed first (f6ddc73); older tests allow the anchor and the new order.

**Estimates:** Estimated 2026-11-13 at `0.5 h` agent.

| Field | Value |
|---|---|
| PR / evidence | [PR #165](https://github.com/voidbrain/project-harness/pull/165) (v8.11.0); owner request from a project, 2026-11-13. |
| Opened | 2026-11-13 |
| Verification | 2026-11-13: `npm run test:tools` (221 pass), `lint`, `format:check` |
| Reviewed | 2026-11-13 |

</details>

---

### F-066

**Parallel PRs stop conflicting on shared backlog files**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🟢 | 🔶 P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-14: released as `v8.4.0`.

| | |
|---|---|
| **Issue** | Owner, 2026-11-12, from a project running several agents: nearly every PR conflicts with `main`, and the conflicts are in three files every PR edits: the generated ledger, the authored header line in the layout ("reviewed against main `sha`, PRs … passed CI"), and the feature record that every step PR of a parallel feature edits (steps, PR row, next action). Even sequential PRs from one agent conflict, because each branch is cut before the previous PR merges. The owner chose three of four proposed changes (not the published-ledger option): union merge for append-only files, a generated header, per-step evidence in the task files. |
| **Reproduce** | Open two PRs from `main` that each close a record or add a step; merge one; the other conflicts in docs/BACKLOG.md, docs/work/layout.json and docs/archive/*.md although its sources do not overlap. |
| **Check** | `docs/archive/*.md` carry `merge=union` through a copied `gitattributes.txt`; a layout segment `{"header": "docs/archive"}` renders the header from the newest `## <date> — main `<sha>`` entry of the reconciliation log and `check-freshness` still reads it; a task file may carry `prs` and `review`, shown in the generated steps table and PR / evidence cell, and a `💻` line reading `Next: from tasks.` gets its sentence from the next open step; both BACKLOG-RULES copies, APPLY step, CHANGELOG; tests for each; all optional (minor release). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-14 in the backlog reconciliation: [PR #151](https://github.com/voidbrain/project-harness/pull/151) merged on green CI and `v8.4.0` is tagged on `main`. T04 (release) is done by that merge and tag; its review is the PR #151 review below. T01–T03 in one PR, released as 8.4.0 (T04); the project reconciles in its own backlog. Not chosen: publishing the generated ledger from `main` instead of committing it (would remove the last shared file; recorded for later as an option, not planned).

**Estimates:** Medium: 6.5 agent hours over four steps, judged 2026-11-12 from F-059 and F-065 (generator and checker changes with fixtures).

| Field | Value |
|---|---|
| PR / evidence | [PR #151](https://github.com/voidbrain/project-harness/pull/151), which supersedes [PR #139](https://github.com/voidbrain/project-harness/pull/139) after it conflicted with 8.2.0 and 8.3.0: the same change merged with `main` and renumbered from 8.1.0 to 8.4.0 (owner approval, 2026-11-13). Review: fresh-context reviewer on PR #151 (2026-11-13) recommended acceptance with no blockers and 1 should-fix (`CHANGELOG.md` 8.1.0 → 8.4.0, fixed); earlier fresh-context reviewer on #139 (Opus) found no blocker, 3 should-fix fixed (wrapped summary paragraph read whole; step reviews render as `step review:` and record-level labels refused; `prs`, `review` and marker require `featurePlans`), 3 notes taken. Tests: `npm run test:tools` 211 passed (header segment, step evidence, next-from-tasks, validation refusals). |
| Opened | 2026-11-12 |
| Verification | `npm run test:tools` (211 passed), `npm run check:template`, `npm run check:backlog`, `npm run format:check`, `npm run lint` passed after final edit. |
| Reviewed | 2026-11-14 |

</details>

---

### F-069

**Bounded test timeouts, scope-step reconciliation, and initial agent-speed sizing (v8.5.0)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🟢 | 🔶 P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-14: released as `v8.5.0`.

| | |
|---|---|
| **Issue** | Unclosed handles hang `node --test` indefinitely; non-closed records with all steps closed linger without reconciliation; multi-hour baselines drift far from agent speed. |
| **Reproduce** | Leave an open handle in `node --test`, close all steps of an `Open` record, or calibrate `0.25 h` actuals against `1.5 h` baselines. |
| **Check** | `core/docs/agents/verification.md` states bounded test timeouts; `core/docs/BACKLOG-RULES.md` requires scope↔step reconciliation and `0.25 h–0.5 h` initial agent-step baselines; `work-items check` reports `allStepsClosed` on non-closed records with all steps closed. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-14 in the backlog reconciliation: [PR #152](https://github.com/voidbrain/project-harness/pull/152) merged on green CI and `v8.5.0` is tagged on `main`. F-069-T01 (2026-11-13): added bounded timeout guidance in `core/docs/agents/verification.md`, scope↔step reconciliation and `0.25 h–0.5 h` initial agent-speed guidance in `core/docs/BACKLOG-RULES.md`, and `allStepsClosed` check in `core/tools/work-items.mjs` with unit test in `tools/test-work-items.mjs`.

**Estimates:** Estimated 2026-11-13 at `0.5 h` agent.

| Field | Value |
|---|---|
| PR / evidence | [PR #152](https://github.com/voidbrain/project-harness/pull/152) (v8.5.0) |
| Opened | 2026-11-13 |
| Verification | 2026-11-13: `npm run test:tools`, `npm run check:template`, `npm run format:check`, `npm run lint`, `npm run check:backlog` |
| Reviewed | 2026-11-14 |

</details>

---

## Closed 2026-11-14

### F-076

**Load rules top-down: a small always-loaded core, procedures by trigger, a token budget**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🟢 | 🔶 P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-11-14: released as `v8.12.0`.

| | |
|---|---|
| **Issue** | Owner question 2026-11-14, measured in a project (NERV): AGENTS.md is about 5k tokens loaded in every session, BACKLOG-RULES about 11k when read in full, all `docs/agents/` procedures about 28k (characters ÷ 4, not tokenizer counts). A typical PR needs only part of it: in BACKLOG-RULES, "Record and evidence requirements" (~3k) and "Optional upfront feature plans" (~2k) are the largest sections; in AGENTS, the session-start freshness steps (~1.1k) and stack sections apply only to their trigger. Much of the record prose restates what `check:backlog` and `check:work` already reject. Local models with 8–32k contexts cannot hold the rules plus a task. |
| **Reproduce** | Count the always-loaded and per-trigger instruction text of an adopted project. |
| **Check** | A tool reports the always-loaded load and the load per trigger in tokens (characters ÷ 4 by default, an exact count when a tokenizer is available); AGENTS.md keeps every never and ask-first rule, privacy, the worktree rule and the routing table and drops to the agreed budget; session-start and stack sections move to procedures read by trigger; BACKLOG-RULES splits by trigger, and prose that a checker enforces is replaced by "run the checker", keeping what no checker covers; a traceability table maps every moved or shortened requirement to its new place (no requirement dropped); `check:rules` still passes; a warn-only CI check flags a file or the always-loaded set over its budget; fresh-context review; release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-14: [PR #171](https://github.com/voidbrain/project-harness/pull/171) released `v8.12.0` (tag on `main` `c7fd76b`, [CI 43539724123](https://github.com/voidbrain/project-harness/actions/runs/43539724123) green). The owner approved the split plan (F-076-T02, D1–D5); AGENTS.md keeps the always-on rules, BACKLOG-RULES became an index over `docs/backlog/`, every moved sentence is mapped in `docs/design/rule-split-traceability.md` and only the two owner-approved D3 sentences were dropped; `rule-load --check` warns against `rules.budgets` in CI. Always-loaded load 4,132 → 2,920 tokens; a record update 15,300 → 5,418. Deviations: the command block stays in AGENTS.md; `records.md` is 1,813 tokens against a 1,500 target. Opened: Opened 2026-11-14 at the owner's request. Rewriting governing rules needs the owner: F-076-T02 is the owner's approval of the split plan before any rule text changes (AGENTS, "Never remove a safeguard … never rewrite governing rules unattended"). An index never defers a requirement; the split changes where a rule is read, not whether it applies.

**Estimates:** Medium, estimated 2026-11-14: 4.5 h agent + 0.25 h owner over six steps. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [PR #168](https://github.com/voidbrain/project-harness/pull/168) (opened), [#169](https://github.com/voidbrain/project-harness/pull/169) (F-076-T01), [#171](https://github.com/voidbrain/project-harness/pull/171) (F-076-T02–T06, v8.12.0) |
| Opened | 2026-11-14 |
| Verification | 2026-11-14: `test:tools` 232 pass; `check:template`, `check:rules`, `check:work`, `check:backlog`, `format:check`, `lint` clean; fresh-context design review, two rounds, all should-fix items fixed; CI green on #169 and #171. |
| Reviewed | 2026-11-14 |

</details>

---

> Addendum 2026-11-14 (full audit, finding F7): F-076's closure and backlog reconciliation merged in [PR #172](https://github.com/voidbrain/project-harness/pull/172).

### F-077

**Token-lean outputs: quiet tools and tests, scripted reconciliation, next steps, short records, a code map**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-11-14: released as `v8.13.0`.

| | |
|---|---|
| **Issue** | Owner request 2026-11-14: prefer fewer tokens to less time, with automated scripts. Measured in a project (NERV): a passing `npm test` prints 103k characters (about 26k tokens) against 786 with Node's dot reporter, though dots alone drop the totals, test names and what tests log; `check:freshness` puts a 10-line maintenance JSON block into every session start; the verification plan prints 3k characters; npm adds `npm notice run …` lines to each script; `work:tasks` dumps every task as JSON; a 16-PR reconciliation is read by hand from `ci:status` and the records; one record holds 28 KB of dated evidence; a 3,000-line source file is read whole for want of a map. |
| **Reproduce** | Run `npm test`, `npm run check:freshness` and `node tools/work-items.mjs tasks` in an adopted project and count the characters. |
| **Check** | Tools print findings and a one-line summary by default, the full output with `--verbose`; a quiet test reporter prints failures in full and the totals, with the complete report written to an ignored file, so nothing is lost; the template's `.npmrc` sets `loglevel=warn`; `reconcile-draft` lists merged PRs since the header with their CI and the records naming each, drafts the reconciliation entry, and flags only failures and PRs no record names; `work:next` prints the ready steps in a few lines; a warn-only check flags a record over its size budget and BACKLOG-RULES says where older evidence goes; a code map lists each source file's exports with line ranges; each output measured before and after; release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-14: tag `v8.13.0` on `main` `220727e`, after [PR #185](https://github.com/voidbrain/project-harness/pull/185) merged on green CI; F-077-T01–T07 closed; fresh-context review with no blockers, its fixes in #185. Opened 2026-11-14 at the owner's request; pairs with F-076 (rule load). When tokens and time conflict, choose fewer tokens: a script that takes longer but prints less wins. F-077-T01 (2026-11-14): quiet defaults, `--verbose` for the old output. Characters, default / --verbose (today's output): check:freshness 2,493 / 4,034 (this branch, three impact findings); ci:status for six green PRs 538 / 1,640; verification plan 121 / 589 (template), 186 / 362 (NERV); npm notice lines per script 2 → 0 with loglevel=warn. F-077-T02 (2026-11-14): `tools/quiet-reporter.mjs` prints failures in full with what their file logged, then one totals line; the spec report goes to the ignored `.test-report.txt`. A passing `test:tools` (234 tests) prints 42 characters instead of 25,159. F-077-T04 (2026-11-14): `npm run work:next` prints the steps that can move now, one line each in ledger order with who acts and the estimate (`--limit=N`, default 10): 329 characters here and about 1,000 in NERV, where `work:tasks` prints 568,352. The audit's dead `RECORD` export (finding F1) is removed with it. F-077-T03 (2026-11-14): `npm run reconcile:draft` lists the PRs merged since the header commit with their CI and the records naming each, prints only a failed or missing check, a PR no record names and a commit with no PR, then a draft entry; session-start uses it. On this repository it printed 207 characters for two PRs, where reading `ci:status --verbose` and grepping the records took about 1,600 for five. F-077-T05 (2026-11-14): `check:backlog` warns when a record passes `rules.budgets.record` (default 1,500 tokens), measured on its source; the record rules say older evidence moves verbatim to `docs/archive/evidence-<year>.md` with a link back. In NERV 6 of 56 records are over the default. F-077-T06 (2026-11-14): `npm run code:map -- <path>` lists each source file's exports with line ranges (`codeMap.folders`, default `src`); the template AGENTS command block names it. NERV's whole `src` maps to 23,115 characters against 1,261,378 of source; one 281-line file maps to 11 lines. Review: fresh-context design review of v8.12.0..main and the release PR, 2026-11-14: no blockers; five should-fix (maintenance candidates reduced to a count, code-map ranges with a stray backtick, wrapped export lists/const enum/decorators, APPLY note missing work-usage, reconcile-draft matching other repositories' PRs) and five nits fixed before the tag; the CHANGELOG's 234-test count is kept as dated measurement.

**Estimates:** Medium, estimated 2026-11-14: 6.5 h agent over seven steps. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [PR #170](https://github.com/voidbrain/project-harness/pull/170) (record and steps opened), [PR #173](https://github.com/voidbrain/project-harness/pull/173) (F-077-T01), [PR #174](https://github.com/voidbrain/project-harness/pull/174) (F-077-T02), [PR #176](https://github.com/voidbrain/project-harness/pull/176) (F-077-T04), [PR #177](https://github.com/voidbrain/project-harness/pull/177) (F-077-T03), [PR #178](https://github.com/voidbrain/project-harness/pull/178) (F-077-T05), [PR #179](https://github.com/voidbrain/project-harness/pull/179) (F-077-T06), [PR #183](https://github.com/voidbrain/project-harness/pull/183) (v8.13.0), [PR #185](https://github.com/voidbrain/project-harness/pull/185) (review fixes) |
| Opened | 2026-11-14 |
| Verification | Pending. |
| Reviewed | 2026-11-14 |

</details>

---

### B-020

**In the template repository, unreleased copied files are reported as project drift**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-14: released in `v8.13.0`.

| | |
|---|---|
| **Issue** | Full audit 2026-11-14, finding F2: when `check-harness` runs inside the template repository (HARNESS_HOME is the repository itself), each copied file edited since the last tag prints "differs from template vX … a generic improvement goes back into the template; … a fork", advice that cannot apply there. Four such lines printed on every session start and CI run between F-077-T01 and its release. |
| **Reproduce** | In the template, edit `core/tools/ci-status.mjs` and copy it to `tools/`, then run `node tools/check-harness.mjs` with HARNESS_HOME set to the repository. |
| **Check** | A committed test fails first: inside the template, unreleased copies print one line naming them as waiting for the next release, with no project advice; in a project the existing drift message is unchanged. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-14: tag `v8.13.0` on `main` `220727e`, after [PR #185](https://github.com/voidbrain/project-harness/pull/185) merged on green CI. B-020-T01 (2026-11-14): inside the template (HARNESS_HOME is the checkout or its main clone), copies matching their own source print one line, "Unreleased since vX (ships with the next release): …"; a copy that does not match its source asks to copy it; projects keep the drift message. Test: d959233 (committed failing before the fix). Closes with the next release.

**Estimates:** Small, estimated 2026-11-14: 0.5 h agent. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | Opened by the [full audit of 2026-11-14](../audits/2026-11-14-full-harness.md) (finding F2), [PR #175](https://github.com/voidbrain/project-harness/pull/175); fix [PR #180](https://github.com/voidbrain/project-harness/pull/180) |
| Opened | 2026-11-14 |
| Verification | 2026-11-14, Script: `test:tools` (the B-020 test and all 12 check-harness tests pass); this repository prints one unreleased line instead of four drift warnings. |
| Reviewed | 2026-11-14 |

</details>

---

### B-021

**Stopping the Codex app-server child mistakes a signal exit for a live process and never confirms the exit**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-14: released in `v8.13.0`.

| | |
|---|---|
| **Issue** | Found 2026-11-14 when CI on [PR #180](https://github.com/voidbrain/project-harness/pull/180) failed in `test-work-usage.mjs` ("terminates the app-server child after protocol error and timeout", line 798: the timed-out child was still alive) and passed on re-run; 8 local runs passed. In `stopChild` (`core/tools/work-usage.mjs`), a child that SIGTERM stops has `signalCode` set and `exitCode` null, so the code always sends SIGKILL and waits a second grace period; and after SIGKILL it waits only the grace period, never the exit itself, so on a loaded runner the child can outlive the call. |
| **Reproduce** | A fake `codex` that SIGTERM stops, `timeoutMs: 300`, `graceMs: 3000`: the call returns after about 3.3 s instead of about 0.3 s. The CI-only liveness failure depends on runner load and was not reproduced locally. |
| **Check** | A committed test fails first (the prompt-return case); `stopChild` treats `signalCode` as exited and, after SIGKILL, waits for the exit event itself; the existing termination test stays unchanged and passes. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-14: tag `v8.13.0` on `main` `220727e`, after [PR #185](https://github.com/voidbrain/project-harness/pull/185) merged on green CI. B-021-T01 (2026-11-14): `stopChild` treats `signalCode` as exited and, after SIGKILL, awaits the exit (bounded at 5 s). Test: f8eeac0 (failed at 3,307 ms before the fix, unchanged by it). Opened 2026-11-14 from CI evidence on PR #180 (run 43577859069, attempt 1). The prompt-return regression reproduces the first defect deterministically; the second (exit not confirmed) is fixed by design and has no deterministic local reproduction.

**Estimates:** Small, estimated 2026-11-14: 0.5 h agent. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | Fix [PR #182](https://github.com/voidbrain/project-harness/pull/182); CI failure on [PR #180](https://github.com/voidbrain/project-harness/pull/180), [run 43577859069](https://github.com/voidbrain/project-harness/actions/runs/43577859069) attempt 1 |
| Opened | 2026-11-14 |
| Verification | 2026-11-14, Script: `test-work-usage.mjs` 26 pass, the new prompt-return test and the unchanged termination test included. The CI-only liveness case has no deterministic reproduction; later CI runs are the evidence. |
| Reviewed | 2026-11-14 |

</details>

---

### F-079

**GitHub Releases match the release tags, or are retired**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-14: a GitHub Release per tag.

| | |
|---|---|
| **Issue** | Full audit 2026-11-14, finding F4: the repository's GitHub Releases stop at v6.0.0, shown as Latest, while tags and the CHANGELOG reach v8.12.0. No procedure or tool reads Releases (`check-harness` uses tags), so visitors to the repository page see an old version. |
| **Reproduce** | `gh release list -L 3` against `git tag --sort=-creatordate \| head -3`. |
| **Check** | The owner's choice is recorded; then either every tag from v6.1.0 has a Release whose notes are its CHANGELOG entry and the release procedure in APPLY names the step, or Releases are removed and README says tags are the releases. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-14: the owner chose a Release per tag (F-079-T01). F-079-T02 published Releases v6.1.0–v8.13.0 (21) with their CHANGELOG entries as notes; v8.13.0 is Latest; AGENTS.md release step 4 now runs `gh release create`. Tags v1.x–v5.x without a Release stay as they are (outside the decision). F-079-T01 is the owner's decision; publishing or deleting Releases is outward-facing, so it waits for it.

**Estimates:** Small, estimated 2026-11-14: 0.25 h owner for the decision, then 0.5 h agent. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | Opened by the [full audit of 2026-11-14](../audits/2026-11-14-full-harness.md) (finding F4), [PR #175](https://github.com/voidbrain/project-harness/pull/175); closed in [PR #187](https://github.com/voidbrain/project-harness/pull/187) |
| Opened | 2026-11-14 |
| Verification | 2026-11-14, Script: `gh release list` shows 8.13.0 as Latest and every tag v6.1.0–v8.13.0 with a Release. |
| Reviewed | 2026-11-14 |

</details>

---

> Addendum 2026-11-14 (review of [PR #187](https://github.com/voidbrain/project-harness/pull/187)): F-079's Check named "the release procedure in APPLY"; this repository's release steps live in AGENTS.md ("Releasing"), so the step went there (step 4). The runnable command and "tag and publish" wording followed in the next PR.

> Addendum 2026-11-14 (F-079): the runnable release-notes command and the "tag and publish" wording merged in [PR #188](https://github.com/voidbrain/project-harness/pull/188).

### F-078

**Rule load within budget: APPLY.md and the four heaviest triggers**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-14: released as `v8.14.0`.

| | |
|---|---|
| **Issue** | Full audit 2026-11-14, finding F3. F-076 added `check:rule-load` and brought AGENTS and BACKLOG-RULES within budget, but its release PR left the rest as follow-up work with no owning record: APPLY.md is 14,603 tokens against a 2,000-token file budget, and four triggers read more than 5,000 tokens (apply/reconcile/release 18,043; task context 5,200; template content 5,027; derived outputs 5,361). |
| **Reproduce** | `node tools/rule-load.mjs --check` in the template. |
| **Check** | APPLY.md split by trigger (adopt, reconcile, release, project overrides) with every sentence kept and a traceability table, as F-076 did; the four triggers route to files within budget; `check:rule-load` prints no warning; `check:rules` passes; fresh-context review; release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-14: tag `v8.14.0` on `main` `bdf5517` with its GitHub Release, after [PR #193](https://github.com/voidbrain/project-harness/pull/193) merged on green CI; F-078-T01–T05 closed; release figures re-measured: always loaded 3,475, apply route 3,851, `check:rule-load` warning-free; fresh-context review of each PR, fixes in #193. F-078-T04 (2026-11-14): prompt caching (D4), the maintenance area notes (D5) and parallel work's upfront-plans section moved verbatim to linked files; the impact route reads change-impact.md only (D6). Deviation: no new AGENTS rows for D4/D5 (always-loaded text was at 3,487 of 3,500); the files are linked from the procedure that routes to them. With the release line tightened and #189's review fixes (session-start wording reverted, README anchor, reconcile wording, a pointer for optional tools whose steps were in removed notes), `check:rule-load` prints no warning: always loaded 3,472. F-078-T03 (2026-11-14): APPLY.md is a 376-token index; its parts are ten files under `docs/apply/` (886–1,596 tokens each), with `docs/apply/where.md` mapping every former heading; 190 lines traced in `docs/design/apply-split-traceability.md`, none missing, 21 pre-6.0 blocks removed per D2. The apply route reads 3,863 tokens, against 18,221. Deviation from D3: the step routes are in the APPLY index, not in AGENTS rows, because ten rows added 263 always-loaded tokens (3,703 against the 3,500 budget). F-078-T02 (2026-11-14): the owner approved D1, D3, D4, D5 and D6 and amended D2: the 2.0.0–5.6.0 upgrade notes are removed (explicit owner decision to drop that text), 6.0.0+ notes move to `docs/apply/upgrades/`, and `reconcile.md` points older projects to re-adoption or to `APPLY.md` at `v8.13.0`. F-078-T01 (2026-11-14): [split plan](../design/apply-split-plan-2026-11-14.md) written; 5,700 of APPLY.md's 14,781 tokens are per-version upgrade notes, and the reconcile procedure itself is about 410. Every route would read at most about 5,000 tokens, against 18,221. F-078-T02 is the owner's approval; T03–T05 follow it. Opened from the audit. Rewriting governing rules needs the owner: F-078-T01 is the split plan for the owner's approval before any rule text moves (AGENTS, "never rewrite governing rules unattended").

**Estimates:** Small for the plan, estimated 2026-11-14: 1 h agent for F-078-T01; implementation steps are estimated with the approved plan. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | Opened by the [full audit of 2026-11-14](../audits/2026-11-14-full-harness.md) (finding F3), [PR #175](https://github.com/voidbrain/project-harness/pull/175); plan [PR #181](https://github.com/voidbrain/project-harness/pull/181); decision [PR #184](https://github.com/voidbrain/project-harness/pull/184); split [PR #189](https://github.com/voidbrain/project-harness/pull/189); routes [PR #191](https://github.com/voidbrain/project-harness/pull/191); release [PR #192](https://github.com/voidbrain/project-harness/pull/192) |
| Opened | 2026-11-14 |
| Verification | Pending. |
| Reviewed | 2026-11-14 |

</details>

---

### B-022

**The backlog header depends on clone depth when two reconciliation entries share a date**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-14: released in `v8.14.0`.

| | |
|---|---|
| **Issue** | Reported 2026-11-14 from NERV PR #400: its CI validate job checks out one commit, and `work-items` orders same-day reconciliation entries by git ancestry (`headerSegment`, F-066). Without history the ancestry test fails and the earlier entry in the file wins, so CI built a different header than the full local clone and the check failed. NERV worked around it by putting its entry first. |
| **Reproduce** | Two `## <same date> — main \`<sha>\`` entries, the older commit first in the file; render the header in a full clone (the newer wins) and in `git clone --depth 1` (the older wins). |
| **Check** | A committed test fails first; when ancestry cannot be decided (a commit is missing), the header already committed in `docs/BACKLOG.md` chooses among the tied entries, so a single-commit clone renders what the full clone committed; the F-066 rule (the descendant wins whatever the file order) still holds with history. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-14: tag `v8.14.0` on `main` `bdf5517` with its GitHub Release, after [PR #193](https://github.com/voidbrain/project-harness/pull/193) merged on green CI. B-022-T01 (2026-11-14): when a tied same-day entry's commit is missing, the header committed in `docs/BACKLOG.md` chooses among the tied entries; with history the descendant still wins. Test: a1affbd (failed before the fix, unchanged by it). After the release, NERV can drop its entry-order workaround. Opened 2026-11-14 from the NERV session's report. The F-066 requirement stays: file order alone would let a union-merged older append win.

**Estimates:** Small, estimated 2026-11-14: 0.5 h agent. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | Fix [PR #190](https://github.com/voidbrain/project-harness/pull/190); reported from NERV PR #400 (CI validate job, single-commit checkout) |
| Opened | 2026-11-14 |
| Verification | 2026-11-14, Script: `test-work-items.mjs` 46 pass, the B-022 single-commit clone test and the unchanged F-066 ancestry test included. |
| Reviewed | 2026-11-14 |

</details>

---

### B-023

**Two tool tests fail intermittently when the whole suite runs in parallel**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-14: released in `v8.14.1`.

| | |
|---|---|
| **Issue** | Seen 2026-11-14 on the v8.14.0 release branch: `npm run test:tools` failed 2 of 249 once — "Codex collection terminates the app-server child after protocol error and timeout" (`test-work-usage.mjs:789`: got "timed out" instead of "failed": the fake app-server did not answer within the test's 1 s while 17 test files ran at once) and "CLI joins real git staged, unstaged, deleted and untracked paths with integration counting" (`test-verification.mjs`; its failure detail was overwritten before it was read). Both passed 3 of 3 alone and the next full run passed 249 of 249. Related: B-021's CI failure on the first test. |
| **Reproduce** | Run `npm run test:tools` repeatedly on a loaded machine; isolated runs pass. |
| **Check** | The verification test's failure detail survives the next run (`.test-report.txt` is overwritten by each run: keep it or copy it out first); each test's time budgets hold under the parallel suite (wait for the fake child's readiness, not a fixed 1 s), shown by 10 consecutive full runs passing; no assertion is weakened. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-14: tag `v8.14.1` on `main` `be6c2f5` with its GitHub Release, after [PR #196](https://github.com/voidbrain/project-harness/pull/196) merged on green CI (fresh-context release review, no blockers). B-023-T01 (2026-11-14): causes found. (1) `verification.mjs` `history()` compared a run's completion time with the time the call started, so a slow API made a finished run look future-dated and dropped the evidence; it now compares with the clock when read. Test: 919ad9a (a 1.2 s slow API, failed before the fix, unchanged by it). (2) The Codex protocol-error test gave its fake child 1 s to start; under the parallel suite Node took longer (1 failure in 8 full runs), so the budget is 10 s with the same `/failed/` assertion. After the fix 10 consecutive full `test:tools` runs passed (250 of 250 each). Opened 2026-11-14 from the release-branch run. A load-sensitive test can block any PR, so it is not ignored as flaky.

**Estimates:** Small, estimated 2026-11-14: 1 h agent. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | Fix [PR #195](https://github.com/voidbrain/project-harness/pull/195); opened in [PR #192](https://github.com/voidbrain/project-harness/pull/192); local `test:tools` on the v8.14.0 release branch, 2026-11-14 (2 of 249 failed once, then 249 of 249) |
| Opened | 2026-11-14 |
| Verification | 2026-11-14, Script: 10 consecutive full `npm run test:tools` runs, 250 of 250 each; before the fix 1 of 8 failed. |
| Reviewed | 2026-11-14 |

</details>

---

### B-024

**`reconcile:draft` drafts an entry a log-built header cannot read, and flags scoped-verification skips**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-14: released in `v8.14.3`.

| | |
|---|---|
| **Issue** | Found 2026-11-14 reconciling gauntlet-protocol and NERV to 8.14.1. (1) The draft heading is `## <date> (<branch> \`<sha>\`)`; projects whose header is generated from the log (F-066) need `## <date> — <branch> \`<sha>\``, so the draft cannot be pasted there. (2) A PR whose CI skipped jobs by design (scoped verification) is flagged "CI green with skipped checks" and counted as not green ("0 of 1 on green CI"), noise in every NERV reconcile. |
| **Reproduce** | Run `npm run reconcile:draft` in NERV after #403 (scoped verification skipped jobs). |
| **Check** | A committed test fails first; the draft heading uses the F-066 entry format so `work-items` reads it; a skip is not counted against green when `verification` is enabled in `.harness.json` (still flagged otherwise, as `ci:status` does); the summary counts are accurate. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-14: tag `v8.14.3` on `main` `9985802` with its GitHub Release, after [PR #200](https://github.com/voidbrain/project-harness/pull/200) merged on green CI (fresh-context review; the scoped-skip design note answered on the PR). B-024-T01 (2026-11-14): draft heading in the F-066 entry format; with `verification.enabled` a skipped job is green. Test: e21c965 (failed before the fix, unchanged by it). Released as 8.14.3 in the same PR. Opened 2026-11-14 during the gauntlet (#53) and NERV (#404) reconciles.

**Estimates:** Small, estimated 2026-11-14: 0.5 h agent. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | Fix and release [PR #200](https://github.com/voidbrain/project-harness/pull/200); Opened in [PR #198](https://github.com/voidbrain/project-harness/pull/198); gauntlet-protocol #53 and NERV #404 reconciles, 2026-11-14 |
| Opened | 2026-11-14 |
| Verification | 2026-11-14, Script: `test:tools` (the new tests and all existing ones pass). |
| Reviewed | 2026-11-14 |

</details>

---

### B-026

**`rule-load` holds a generated lookup page to the procedure-file budget**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-14: released in `v8.14.3`.

| | |
|---|---|
| **Issue** | Found 2026-11-14 in NERV after harness 8.14.2: `check:rule-load` warns that `docs/agents/impact-map.md` is 4,358 tokens, over the 2,000 budget for one procedure file. The page is written by `tools/impact-map.mjs` (its first line says so) and no route reads it (the impact route reads `change-impact.md`; `check:freshness` prints the rows a branch triggers), so splitting it is not the fix. It counts only because `rules.procedures` includes `docs/agents/*.md`. |
| **Reproduce** | A `docs/agents/` page whose first line is `<!-- Written by tools/… -->` and over 2,000 tokens. |
| **Check** | A committed test fails first; a page whose first line marks it as written by a tool has no procedure-file budget (a route that links it still counts it); ordinary files are still reported. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-14: tag `v8.14.3` on `main` `9985802` with its GitHub Release, after [PR #200](https://github.com/voidbrain/project-harness/pull/200) merged on green CI (fresh-context review; the scoped-skip design note answered on the PR). B-026-T01 (2026-11-14): a page whose first line says a tool wrote it has no procedure-file budget; ordinary files are still reported. Test: e21c965 (failed before the fix, unchanged by it). Released as 8.14.3 in the same PR. Opened 2026-11-14 with the owner's approval of the NERV rule-load plan (five lines moved there; this one fixed here).

**Estimates:** Small, estimated 2026-11-14: 0.25 h agent. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | Fix and release [PR #200](https://github.com/voidbrain/project-harness/pull/200); NERV `check:rule-load` on main after #404 |
| Opened | 2026-11-14 |
| Verification | 2026-11-14, Script: `test:tools` (the new tests and all existing ones pass). |
| Reviewed | 2026-11-14 |

</details>

---

### B-025

**`rule-load` builds a file pattern and a heading slug with incomplete escaping (CodeQL, high)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-14: released in `v8.14.2`.

| | |
|---|---|
| **Issue** | Found 2026-11-14 by CodeQL on NERV PR #404 (alerts 30 and 31, high) after NERV adopted `tools/rule-load.mjs`. `glob()` escapes only `.` when it turns a `rules.procedures` pattern into a regular expression, so `(`, `+` and other characters change what matches; `slug()` removes `<…>` once, so nested input leaves a fragment. Input is the project's own config and headings, so the risk is wrong matches and wrong anchors, not code execution; the alerts block NERV's required CodeQL check. |
| **Reproduce** | `rules.procedures: ["docs/notes/plan(v1)+*.md"]` matches `planv1a.md` and `planv11a.md` but not `plan(v1)+a.md`; `slug("Release <<b>b>notes</b>")` is `release-bnotes`. |
| **Check** | A committed test fails first for each; every regular-expression character except `*` is escaped; tags are removed until none remain; CodeQL reports no alert on the file. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-14: tag `v8.14.2` on `main` `4b003f9` with its GitHub Release after [PR #199](https://github.com/voidbrain/project-harness/pull/199) merged on green CI; NERV #404 then passed CodeQL. B-025-T01 (2026-11-14): `glob()` escapes every character except `*`; `slug()` removes tags until none remain, then stray brackets. Test: 4edc6d4 (both failed before the fix, unchanged by it). Released as 8.14.2 in the same PR. Opened 2026-11-14 from NERV #404's CodeQL check. A copied tool: fix here, release, then NERV copies it.

**Estimates:** Small, estimated 2026-11-14: 0.5 h agent. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | Fix and release [PR #199](https://github.com/voidbrain/project-harness/pull/199); CodeQL alerts 30 and 31 on NERV PR #404 |
| Opened | 2026-11-14 |
| Verification | 2026-11-14, Script: `test-rule-load.mjs` 13 pass; `rule-load --check` within budgets. CodeQL runs in projects (NERV), not here: its result is checked when NERV copies 8.14.2. |
| Reviewed | 2026-11-14 |

</details>

---

## Closed 2026-11-15

### B-027

**A step waiting only on the owner shows 🤖 in its Who cell**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-15: released in `v8.16.0`.

| | |
|---|---|
| **Issue** | Owner report 2026-11-15 from NERV: F-005-T15 is implemented with 0 agent hours and 0.5 owner hours left (an owner-selected target trial), yet its Who cell shows 🤖. The Who cell ignored the status: a step without `ownerKind`, or with any `baselineAgentHours`, always showed 🤖, so an implemented step waiting on the owner read as agent work. |
| **Reproduce** | An implemented step with `agentHours: 0`, `ownerHours: 0.5`, `baselineAgentHours: 4.5` and no `ownerKind`: `work:build` shows 🤖. |
| **Check** | A committed test fails first; an implemented step shows the owner's face while owner hours remain (🧑 when it names no `ownerKind`), 🤖 only while agent hours remain or nobody else is owed; planned and ready steps keep their faces. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-15: tag `v8.16.0` on `main` `dcf3f1b` with its GitHub Release, after [PR #203](https://github.com/voidbrain/project-harness/pull/203) merged on green CI. B-027-T01: see Check. Test: 714d78f (failed before the fix, unchanged by it); the check-backlog join test failed on the old tool. Opened 2026-11-15 at the owner's request from NERV.

**Estimates:** Small, estimated 2026-11-15: 0.5 h agent. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [PR #203](https://github.com/voidbrain/project-harness/pull/203); Review: fresh-context design-reviewer, one blocker (check:backlog read the done table as the record's details) and one should-fix (🧑 on planned steps), both fixed in the PR with a check-backlog join test |
| Opened | 2026-11-15 |
| Verification | 2026-11-15, Script: `test:tools` 258/258 in CI on PR #203 |
| Reviewed | 2026-11-15 |

</details>

---

### F-081

**Done steps move to a collapsed table below the open ones**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-15: released in `v8.16.0`.

| | |
|---|---|
| **Issue** | Owner request 2026-11-15 from NERV: finished steps crowd the steps table of long features, so the open work is hard to see. |
| **Reproduce** | A feature with verified or closed steps: `work:build` lists them among the open steps. |
| **Check** | Verified and closed steps leave the main steps table for a collapsed `Done steps (n)` table below it (Effort, Step, Estimate, Actual, Status, PRs); the total row still counts every step; step anchors keep working. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-15: tag `v8.16.0` on `main` `dcf3f1b` with its GitHub Release, after [PR #203](https://github.com/voidbrain/project-harness/pull/203) merged on green CI. F-081-T01: see Check. Test: 714d78f (failed before the fix, unchanged by it); the check-backlog join test failed on the old tool. Opened 2026-11-15 at the owner's request from NERV.

**Estimates:** Small, estimated 2026-11-15: 0.5 h agent. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [PR #203](https://github.com/voidbrain/project-harness/pull/203); Review: fresh-context design-reviewer, one blocker (check:backlog read the done table as the record's details) and one should-fix (🧑 on planned steps), both fixed in the PR with a check-backlog join test |
| Opened | 2026-11-15 |
| Verification | 2026-11-15, Script: `test:tools` 258/258 in CI on PR #203 |
| Reviewed | 2026-11-15 |

</details>

---

### B-028

**The Agent cell reads ⏳ while an implemented step waits on the agent's verification**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-15: released in `v8.16.1`.

| | |
|---|---|
| **Issue** | Owner report 2026-11-15 from NERV: F-006 says "Next: F-006-T04" (implemented, nothing owed, so the agent verifies it) but its Agent cell shows ⏳. The cell looked only at planned and ready agent steps, which all wait behind owner decisions that wait on T04, so a record the agent could move looked blocked. |
| **Reproduce** | A record with an implemented step (`agentHours: 0`, no `ownerHours`), an owner decision depending on it, and an agent step depending on the decision: the Agent cell shows ⏳. |
| **Check** | A committed test fails first; an implemented step with agent hours left or no owner hours owed makes the Agent cell 🤖; one waiting on owner hours does not. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-15: tag `v8.16.1` on `main` `7753ccc` with its GitHub Release, after [PR #205](https://github.com/voidbrain/project-harness/pull/205) merged on green CI. Test: the B-028 commit failed before the fix, unchanged by it. Opened 2026-11-15 at the owner's request from NERV (F-006).

**Estimates:** Small, estimated 2026-11-15: 0.25 h agent. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [PR #205](https://github.com/voidbrain/project-harness/pull/205); Review: fresh-context design-reviewer, no blocker; the only-implemented case added as a test, the prerequisite note answered in a comment |
| Opened | 2026-11-15 |
| Verification | 2026-11-15, Script: `test:tools` in CI on PR #205 |
| Reviewed | 2026-11-15 |

</details>

---

### F-082

**An empty backlog and roadmap ask the owner for the next milestone**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-11-15: released in `v8.17.0`.

| | |
|---|---|
| **Issue** | Owner report 2026-11-15: gauntlet-protocol has no open records and an empty roadmap milestone table, and nothing told anyone. The owner expected new steps to appear from the roadmap; no rule creates records from it, and with no milestone there is nothing to derive. |
| **Reproduce** | A project whose `docs/BACKLOG.md` has no open records and whose roadmap has no open milestone: `check:freshness` reports nothing. |
| **Check** | `check:freshness` reports a 🤔 owner decision when no record is open and no roadmap milestone is open (or the roadmap is missing), naming the planning step; once the owner agrees a milestone, the agent turns it into records with planned steps (feature-plans rule). The agent never invents a milestone. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-15: tag `v8.17.0` on `main` `917a438` with its GitHub Release, after [PR #208](https://github.com/voidbrain/project-harness/pull/208) merged on green CI. Planned 2026-11-15 with the owner (one step): F-082-T01 the freshness finding and the rule line.

**Estimates:** F-082-T01 1.5 h agent. Estimated 2026-11-15. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [PR #208](https://github.com/voidbrain/project-harness/pull/208); Review: fresh-context subagent review, initial regex/test findings fixed |
| Opened | 2026-11-15 |
| Verification | 2026-11-15, Script: `test:tools`, `check:template`, `check:backlog` in CI on PR #208 |
| Reviewed | 2026-11-15 |

</details>

---

### B-043

**A record whose steps are all done renders a broken steps table and can still show remaining hours**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | 🔶 P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-15: released in `v9.0.0`.

| | |
|---|---|
| **Issue** | Found 2026-11-15 by the owner on F-084: its only step F-084-T01 was verified, yet the record showed 1 h remaining and "0 of 1 completed", and its steps table rendered a header, a blank line and a loose Total row. Two causes: (1) when every step is done the main table has no rows and the generator still emits an empty row line, so a blank line splits the header from the Total row; (2) nothing refuses a verified or closed step that keeps `agentHours`/`ownerHours` (F-083-T01, F-083-T02 and F-084-T01 here; three NERV steps), so the totals keep counting it. |
| **Reproduce** | Render a record whose every step is verified or closed; give one of them `agentHours: 1`. |
| **Check** | Committed tests fail first: the Total row follows the table header directly when no step is open; `check:work` refuses a verified or closed step with remaining agent hours, owner hours or days, naming it; the rule is documented in `estimates.md`. "0 of N completed" counts closed steps only (Verified is a transition, closure.md) and stays as is. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-15: tag `v9.0.0` on `main` `76020fa` with its GitHub Release. 2026-11-15: the [fresh-context review of PR #212](../reviews/2026-11-15-pr212-review.md) found no blocking issue; its should-fix items (days on verified steps, documentation, record text) are fixed in the PR. The new refusal makes adopters change their own data, so the release that carries it is a **major** release with the migration line "set agentHours, ownerHours and days to 0 on verified and closed steps". Opened 2026-11-15. B-043-T01 (table) and B-043-T02 (check); the data in F-083 and F-084 is corrected in the same PR.

**Estimates:** 1 h agent. Estimated 2026-11-15. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [PR #212](https://github.com/voidbrain/project-harness/pull/212) |
| Opened | 2026-11-15 |
| Verification | 2026-11-15, Script: `test:tools`, `check:work`, `check:backlog`, `check:template` in CI on PR #215 |
| Reviewed | 2026-11-15 |

</details>

---

### B-044

**Maintenance review rejects every backlog outcome whose record heading is generated**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | 🔶 P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-15: released in `v9.0.0`.

| | |
|---|---|
| **Issue** | Found 2026-11-15 recording the maintenance review for PR #212: `maintenance.mjs review` threw "Outcome must link an owning active backlog record" for F-083 and F-084, both active. The heading pattern in `tools/maintenance.mjs` escapes `\d` twice inside a template literal, so it matches a literal backslash and never matches a generated heading (`### <a id="f-083"></a>[✨ F-083](#top)`); only a plain `### F-083` heading passed, which is what the test used. Every `backlog` outcome in a project with a generated ledger was refused. |
| **Reproduce** | A `backlog` outcome targeting an active record whose heading carries its anchor and link. |
| **Check** | A committed test fails first: outcomes targeting a generated F- and B- heading are accepted; the pattern matches `\d`; core and root copies identical. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-15: tag `v9.0.0` on `main` `76020fa` with its GitHub Release. Fixed in PR #212 (test first `abd5c1f`, fix `aeedcc7`); [fresh-context review](../reviews/2026-11-15-b044-review.md): no blocking or should-fix, Check met. Opened 2026-11-15 while recording the maintenance review for PR #212. B-044-T01.

**Estimates:** 0.25 h agent. Estimated 2026-11-15. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [PR #212](https://github.com/voidbrain/project-harness/pull/212) |
| Opened | 2026-11-15 |
| Verification | 2026-11-15, Script: `test:tools`, `check:work`, `check:backlog`, `check:template` in CI on PR #215 |
| Reviewed | 2026-11-15 |

</details>

---

### B-045

**An owner step without ownerKind has no page and check:work does not notice**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | 🔶 P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-15: released in `v9.0.0`.

| | |
|---|---|
| **Issue** | Found 2026-11-15 by the owner in NERV (F-005-T15, "verification pending" with a 🧑 but no link): a step that owes `ownerHours` but has no `effort.ownerKind` (a pre-8.10 mixed step) shows a bare 🧑 without a page, and `check:work` lists only owner steps that declare an `ownerKind` (`ownerStepsWithoutLink`), so the missing procedure goes unnoticed. NERV has others (F-007-T05, F-060-T01 lack a link). |
| **Reproduce** | A step with `ownerHours: 0.5`, no `ownerKind`, no `ownerLink`, whose turn it is. |
| **Check** | A committed test fails first: `check:work` reports a step whose turn it is with owner hours but no `ownerKind` (and so no page), naming it; the steps rules say to split or classify it. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-15: tag `v9.0.0` on `main` `76020fa` with its GitHub Release. Opened 2026-11-15 from the owner's NERV question on F-005-T15. B-045-T01.

**Estimates:** 0.5 h agent. Estimated 2026-11-15. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | — |
| Opened | 2026-11-15 |
| Verification | 2026-11-15, Script: `test:tools`, `check:work`, `check:backlog`, `check:template` in CI on PR #215 |
| Reviewed | 2026-11-15 |

</details>

---

### B-046

**A record's Total row says "0 of N completed" while its Done table lists every step**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | 🔶 P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-15: released in `v9.0.0`.

| | |
|---|---|
| **Issue** | Owner report 2026-11-15 on B-043: both steps sit in "Done steps (2)" (verified), yet the Total row reads "0 of 2 completed" and each done step's actual reads "0.25 h so far". The Done table counts verified and closed steps; the Total row counted only closed ones and the actual said "so far" for anything not closed, so one record contradicted itself. Raised by the PR #212 review (should-fix 4) and wrongly kept as "by design". |
| **Reproduce** | A record whose steps are all verified, with stated actuals. |
| **Check** | A committed test fails first: the Total row counts the steps the Done table lists (verified or closed) as completed, and a done step's actual has no "so far"; remaining effort and record size are unchanged. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-15: tag `v9.0.0` on `main` `76020fa` with its GitHub Release. Opened 2026-11-15 from the owner's report on B-043. B-046-T01.

**Estimates:** 0.25 h agent. Estimated 2026-11-15. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | — |
| Opened | 2026-11-15 |
| Verification | 2026-11-15, Script: `test:tools`, `check:work`, `check:backlog`, `check:template` in CI on PR #215 |
| Reviewed | 2026-11-15 |

</details>

---

### F-083

**Token-cost and rule reviews run on a cadence, with an outside scan**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | 🔶 P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-11-15: released in `v9.0.0`.

| | |
|---|---|
| **Issue** | Owner request 2026-11-15: token rules exist (rule-load budgets, task context, prompt caching, usage accounting) but nothing re-examines them on a schedule or looks outside for better techniques (for example terse-output styles, context trimming, caching changes in agent tools). |
| **Reproduce** | `check:freshness` never says a token or architecture review is due; `rule-review.md` measures friction only when triggered. |
| **Check** | Configurable cadences (`reviews.<name>.days`) make `check:freshness` report a due periodic review, like audits; the token review in `rule-review.md` compares measured usage (work-usage reports, rule-load) with current outside practice found by web search, and records each idea as adopt, adapt or reject with the reason, never changing rules unattended. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-15: tag `v9.0.0` on `main` `76020fa` with its GitHub Release. 2026-11-15: PR #210 merged without the required independent review (its note citing one was wrong); the [post-merge review](../reviews/2026-11-15-pr210-review.md) found no blocking issue and seven should-fix items; Check partly met. Owner decision 2026-11-15: review cadences are opt-in per project, not shipped by default. F-083-T03 fixes the findings. Steps T01-T02 had kept remaining hours after verification (B-043): set to 0, no actual recorded. Planned 2026-11-15 with the owner: F-083-T01 the generic periodic-review cadence in check:freshness; F-083-T02 the token review section with its outside scan.

**Estimates:** 3.5 h agent in three steps (F-083-T03 added 2026-11-15). Estimated 2026-11-15. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | — |
| Opened | 2026-11-15 |
| Verification | 2026-11-15, Script: `test:tools`, `check:work`, `check:backlog`, `check:template` in CI on PR #215 |
| Reviewed | 2026-11-15 |

</details>

---

### F-084

**Architecture reassessment compares with outside systems on a cadence**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | 🔶 P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-11-15: released in `v9.0.0`.

| | |
|---|---|
| **Issue** | Owner request 2026-11-15: `architecture-review.md` runs only on triggers and does not ask for a comparison with frontier and similar systems (concepts to keep, integrate or reject, at what level and why). |
| **Reproduce** | Read `docs/agents/architecture-review.md`: no cadence and no outside-landscape step. |
| **Check** | The procedure gains an outside-landscape step (web search of comparable and frontier systems; per concept: adopt, adapt, reject or watch, the level it would enter at, why and why not) and uses the F-083 cadence (`reviews.architecture.days`); results are decision records and backlog records in the owning repository. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-15: tag `v9.0.0` on `main` `76020fa` with its GitHub Release. 2026-11-15: PR #210 merged without the required independent review (its note citing one was wrong); the [post-merge review](../reviews/2026-11-15-pr210-review.md) finds the Check met as written, with a scan-privacy gap and two report locations: F-084-T02. F-084-T01 had kept 1 h remaining after verification (B-043): set to 0, no actual recorded. Planned 2026-11-15 with the owner (one step): F-084-T01 after F-083-T01.

**Estimates:** 1.25 h agent in two steps (F-084-T02 added 2026-11-15). Estimated 2026-11-15. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | — |
| Opened | 2026-11-15 |
| Verification | 2026-11-15, Script: `test:tools`, `check:work`, `check:backlog`, `check:template` in CI on PR #215 |
| Reviewed | 2026-11-15 |

</details>

---

<a id="archive-week-2026-11-16"></a>
## Closed 2026-11-18

### B-047

**An owner step that is next shows 💻 and no link to its page**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-18; released in v10.0.0.

| | |
|---|---|
| **Issue** | Found 2026-11-18 by the owner on NERV F-005 (the third or fourth time): "Next: F-005-T15 … (Implemented; verification pending)" stood under 💻 although only the owner's trial remained, and its 🧑‍🔧 had no link. Three causes in `work-items.mjs`: (1) the Next line kept the authored 💻 whatever the next step's actor; (2) the missing-`ownerLink` report only looked at planned and ready steps, so an implemented step still owing owner hours escaped; (3) that report was a warning, so nothing failed. |
| **Reproduce** | A record with `Next: from tasks.` whose first runnable step is implemented with `ownerHours: 0.5`, `ownerKind: procedure` and no `ownerLink`; run `work-items build` and `check:work`. |
| **Check** | Committed test fails first: the line renders `🧑 **→** Next: [🧑‍🔧](page) <step> …`, the Procedures cell shows 🧑‍🔧, and `check:work` exits non-zero naming the step until it has an `ownerLink`; once the owner step is verified, the next agent step shows 💻 again. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-18: [PR #217](https://github.com/voidbrain/project-harness/pull/217) merged with green CI (`check`: `test:tools`, `check:template`); released as [v10.0.0](https://github.com/voidbrain/project-harness/releases/tag/v10.0.0) on `a98e414`; NERV reconciled 10.0.0 (its B-071). Test: `tools/test-work-items.mjs` "Next line: when the next step is the owner's…" (619fe5a, failing first). Review: [fresh-context review](../reviews/2026-11-18-pr217-review.md), blocker fixed in the PR. 2026-11-18: [fresh-context review](../reviews/2026-11-18-pr217-review.md); its blocker is fixed in the PR. Release as `v10.0.0` (major: `check:work` now fails where it warned, so a project may have to add `ownerLink` pages), then reconcile NERV. Opened 2026-11-18.

**Estimates:** 1 h agent. Estimated 2026-11-18. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [PR #218](https://github.com/voidbrain/project-harness/pull/218) (closure); [PR #217](https://github.com/voidbrain/project-harness/pull/217) |
| Opened | 2026-11-18 |
| Verification | 2026-11-18: PR #217 CI green (`test:tools`, `check:template`). Closed 2026-11-18. |
| Reviewed | 2026-11-18 |

</details>

---

### F-080

**Measured actuals leave out time the agent could not run**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-11-18; Gemini part closed without an adapter.

| | |
|---|---|
| **Issue** | Owner report 2026-11-14: a Codex job stopped at its usage limit and finished hours later; the step's `measured` actual (job start to finish) read 4.5 h against a 0.5 h estimate, so calibration took a stall for an estimation miss. |
| **Reproduce** | Start a job, wait out a long stop without work, finish it: `work-usage report` gives the whole span as elapsed time, with nothing to set the stop apart. |
| **Check** | A recorded pause is subtracted from the effective elapsed time in the report, per step and in estimate comparisons, while reviews and CI waits stay counted; the report suggests pauses from allowance snapshots at their limit and from long gaps without activity, never subtracting one on its own; Gemini allowance snapshots are read like Codex and Claude ones. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-18. F-080-T03: Gemini CLI 0.68.0 (installed in a scratch folder on 2026-11-18 with the owner's approval), signed in with the owner's Google account (`GOOGLE_GENAI_USE_GCA=true`, no settings changed), refuses to run: "IneligibleTierError: This client is no longer supported for Gemini Code Assist for individuals. To continue using Gemini, please migrate to the Antigravity suite of products." There is no `/stats` output to sample. F-080-T04 closed without an adapter, as the [quota-sample note](../design/gemini-quota-sample-2026-11-14.md) provides; the Check's Gemini part is dropped for that reason (Antigravity would be a new record). Pauses (T01) and suggested pauses (T02) shipped in v8.15.0 and v8.17.0. 2026-11-18 ([PR #219](https://github.com/voidbrain/project-harness/pull/219)): F-080-T01 closed ([PR #202](https://github.com/voidbrain/project-harness/pull/202), green CI, released in v8.15.0) and F-080-T02 closed ([PR #207](https://github.com/voidbrain/project-harness/pull/207), green CI, released in v8.17.0); `tools/test-work-usage.mjs` passes. Left: F-080-T03 (owner: Gemini CLI `/stats` sample; the CLI is not installed on the Mac) and F-080-T04. Planned 2026-11-14 with the owner in four steps: F-080-T01 a `paused` interval, the `pause` command and the effective elapsed time (v8.15.0); F-080-T02 suggested pauses from allowance snapshots and activity gaps; F-080-T03 the owner captures a Gemini CLI quota sample; F-080-T04 a Gemini allowance adapter from it.

**Estimates:** Medium, estimated 2026-11-14: 2.75 h agent + 0.25 h owner over four steps. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [PR #202](https://github.com/voidbrain/project-harness/pull/202) (F-080-T01, record and steps opened) |
| Opened | 2026-11-14 |
| Verification | 2026-11-18: F-080-T01 and F-080-T02 verified on green CI (PR #202, PR #207). Closed 2026-11-18. |
| Reviewed | 2026-11-18 |

</details>

---

## Closed 2026-11-20

### F-085

**Show each step's Depends on and Unlocks in the steps table, and catch a blocker named only in prose**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | 🔶 P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-20; released in v10.1.0.

| | |
|---|---|
| **Issue** | Asked from NERV Agency 2026-11-19 (owner): the generated ledger shows Depends on and Unlocks per record, rolled up from steps' `dependsOn`, but the steps table does not say which step each step waits on or unlocks. A blocker written only in a record's prose (NERV: F-005-T29 waited on B-087 and an owner decision, named in its Next action but not in `dependsOn`) is invisible to the ledger, and `work:next` lists that step as movable. |
| **Reproduce** | A step whose record says "still open: waits on B-123" with `dependsOn` naming no B-123 step: the ledger shows no Depends on, and `work:next` lists the step. |
| **Check** | The steps table shows each open step's prerequisites and the steps it unlocks (step IDs, linked); `check:work` warns when a record's Next action or Check names another open record next to waiting words and no step of that record is in the step's `dependsOn` (a warning, not a failure: prose can mention records for other reasons); tests use invented records. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-20: [PR #222](https://github.com/voidbrain/project-harness/pull/222) merged with green CI and tagged [v10.1.0](https://github.com/voidbrain/project-harness/releases/tag/v10.1.0); NERV reconciled in its own backlog. 2026-11-20: F-085-T01 implemented for 10.1.0 in [PR #222](https://github.com/voidbrain/project-harness/pull/222); fresh-context review findings fixed (step IDs, date formats, "no longer", docs): the steps table shows Depends on and Unlocks for open steps (the `· waits on` suffix leaves Status; five layout assertions updated for that deliberate change), and `check:work` reports `proseBlockers` from the newest Next action entry and the Check row. Test: "F-085: open steps show Depends on and Unlocks…" with invented records. Known limit: Depends on and Unlocks link to the active ledger, so a step of an archived record that is still open would link to a row that is not there (as Depends on did before). Closes when v10.1.0 is tagged. Opened 2026-11-19 from NERV Agency, where the owner asked for both: NERV fixed F-005-T29's `dependsOn` in its own records, and a one-off scan of its open steps found no other prose-only blocker among its matches (it matched keywords, so it can miss a differently phrased one). The scan is the starting point for the warning.

**Estimates:** Small, estimated 2026-11-19: 2 h agent. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [PR #223](https://github.com/voidbrain/project-harness/pull/223) (closure); Asked from NERV Agency (voidbrain/nerv), 2026-11-19; [PR #221](https://github.com/voidbrain/project-harness/pull/221) (record and step opened) |
| Opened | 2026-11-19 |
| Verification | 2026-11-20: PR #222 CI green (`check`: test:tools, check:template, maintenance). Closed 2026-11-20. |
| Reviewed | 2026-11-20 |

</details>

---

### F-075

**Self-contained skills packaged for distribution outside Git (Agensi)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-23: all 7 standalone skills (1.0.0) uploaded to Agensi.

| | |
|---|---|
| **Issue** | Owner request 2026-11-14: Agensi distributes skills only as self-contained zips (SKILL.md at the root with valid frontmatter, plus scripts, references and templates). A listing cannot fetch its content from GitHub, and there is no Git sync, so an update is a manual re-upload to the same listing. The harness's only skill, `skills/apply-harness`, is a pointer to this repository and cannot be listed. Seven workflows can stand alone: change impact, fresh-context review, copy-paste owner checks, failing test before the fix, architecture reassessment, task handoff and documentation hygiene. |
| **Reproduce** | Zip `skills/apply-harness`: the result tells an agent to fetch the template and read `APPLY.md`, which the zip does not contain. Owner upload steps: [f075-agensi-upload.md](../checks/f075-agensi-upload.md). |
| **Check** | Each of the seven skills lives once under `skills/<name>/` and is the source both the harness and the zip use; `npm run skills:package` writes one zip per skill with `SKILL.md` at the root, `LICENSE` and a version; a check in CI fails when a skill links a file it does not bundle (`AGENTS.md`, `BACKLOG-RULES`, `tools/`, `docs/`) or needs `.harness.json` to work; each skill states its version and the repository link for newer releases; the owner uploads the first zip and records the listing. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** 2026-11-23: Closed `F-075-T10` and `F-075`: owner uploaded all 7 `1.0.0` standalone skills (`architecture-reassessment`, `change-impact`, `docs-hygiene`, `failing-test-first`, `fresh-context-review`, `owner-check`, `task-handoff`) to https://www.agensi.io/creators/daniele-bordignon. 2026-11-23: F-075-T03 through F-075-T09 implemented and closed: created 7 standalone skills (`change-impact`, `fresh-context-review`, `owner-check`, `failing-test-first`, `architecture-reassessment`, `task-handoff`, `docs-hygiene`) under `skills/<name>/` (each `1.0.0`, referencing `https://github.com/voidbrain/project-harness`, with bundled templates where used). Verified `npm run check:skills` (7 standalone, 1 repo-only), `npm run skills:package` (7 zips under `dist/skills/`), and extracted-zip self-containedness in a plain non-harness temp repository (`LICENSE` and all local template links present, 0 missing). 2026-11-23: F-075-T01 and F-075-T02 implemented in `tools/skills.mjs`, `tools/test-skills.mjs`, `skills/apply-harness/SKILL.md`, `package.json`, `.github/workflows/ci.yml`, `core/docs/agents/skills.md`, and `docs/agents/skills.md` (`npm run skills:package`, `npm run check:skills`, 4/4 tests in `tools/test-skills.mjs`). Planned 2026-11-14 with the owner: the harness stays the single source and its Git reconciliation stays on GitHub; skills are extracted, not duplicated, and work both standalone and inside the harness (where a harness rule exists, the skill may point to it but must not require it). Candidates left out: repository audit, coverage table and merge-when-green (bundle scripts, update drift), backlog/records, verification planning, work usage, MCP recommendations, solution profile, harness adoption (each needs `.harness.json` and the tools). Publishing is manual: installed copies do not update, so procedure-only skills go first.

**Estimates:** Medium, estimated 2026-11-14: 5 h agent + 0.5 h owner over ten steps. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [PR #232](https://github.com/voidbrain/project-harness/pull/232) (F-075-T10, F-075 closed); [PR #231](https://github.com/voidbrain/project-harness/pull/231) (F-075-T03..T09); [PR #229](https://github.com/voidbrain/project-harness/pull/229) (F-075-T01, F-075-T02); [PR #167](https://github.com/voidbrain/project-harness/pull/167) (record and steps opened) |
| Opened | 2026-11-14 |
| Verification | Pending. |
| Reviewed | 2026-11-14 |

</details>

---

### F-086

**Trigger CI on pushes to `main`**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Next: from tasks.

| | |
|---|---|
| **Issue** | `.github/workflows/ci.yml` only triggers on `pull_request`, so merges to `main` do not run CI directly (requested from downstream NERV `F-076-T05`). |
| **Reproduce** | Inspect `.github/workflows/ci.yml`: `on:` has `pull_request` without `push: branches: [main]`. |
| **Check** | `.github/workflows/ci.yml` triggers on both `pull_request` and `push: branches: [main]`, `docs/apply/write-ci.md` documents it, and `v10.2.0` is released. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** 2026-11-22: Closed: added `push: branches: [main]` to `.github/workflows/ci.yml`, documented in `docs/apply/write-ci.md`, and bumped release metadata to `10.2.0` (`VERSION`, `package.json`, `.harness.json`, `CHANGELOG.md`).

**Estimates:** Small, estimated 2026-11-22: 0.25 h agent.

| Field | Value |
|---|---|
| PR / evidence | [PR #227](https://github.com/voidbrain/project-harness/pull/227); released in `v10.2.0`; downstream trigger `NERV/F-076-T05` |
| Opened | 2026-11-22 |
| Verification | 2026-11-22: `npm run check:template`, `npm run format:check`, `npm run lint`, `npm run test:tools` (274/274) pass. |
| Reviewed | 2026-11-22 |

</details>

---

### F-087

**Periodic skill discovery review in each adopting project**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Next: all steps closed; tag `v10.3.0` on `main` after merge.

| | |
|---|---|
| **Issue** | Owner request 2026-11-23: projects using the harness build domain workflows (an FPV project's warehouse, crash diary, battery manager) that could become skills, but nothing reminds a project to look for them or to refresh skills it already has. Each project owns its own skills; the harness owns only its own and the review procedure. |
| **Reproduce** | Run `npm run check:freshness` in any adopting project: no review asks it to look for skill candidates, and `core/docs/agents/skills.md` has no discovery procedure. |
| **Check** | `core/docs/agents/skills.md` has a skill discovery review: sources (repeated agent or owner work, friction notes, recurring copy-paste owner checks, domain operations with clear inputs and outputs, long procedures re-read each session, existing skills behind their code) and four outcomes recorded in the project's own backlog (project skill under `skills/<name>/`, distributable skill, generic workflow proposed to the harness through "Changing the harness from a project", not a skill with its reason); projects opt in with `reviews.skills.days` and `check:freshness` warns when `docs/reviews/skills/<date>.md` is missing or stale; APPLY's reconcile offers the setting; the harness enables it for itself; a release ships it. Adoption in each project is that project's own record, not a closure condition here. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** 2026-11-23: Closed `F-087-T01` and `F-087-T02` (v10.3.0): added skill discovery review procedure to `core/docs/agents/skills.md` and `docs/agents/skills.md`, mapped `reviews.skills.days` in `core/tools/check-freshness.mjs` and `tools/check-freshness.mjs`, enabled `reviews.skills.days: 30` in `.harness.json`, added `reviews.skills.days` reconcile offer in `docs/apply/reconcile.md`, added regression assertion in `tools/test-tools.mjs`, and bumped `VERSION` / `package.json` / `CHANGELOG.md` to `10.3.0`. Planned 2026-11-23 with the owner: the review runs in every project for its own domain (each project its own skills discoverer); the harness supplies the procedure and the freshness reminder and runs the same review on itself. Uses the `skills/<name>/` layout from F-075-T01.

**Estimates:** Small, estimated 2026-11-23: 1.5 h agent (procedure and opt-in docs 1 h; APPLY reconcile prompt and release 0.5 h); reuses the existing `reviews.<name>.days` freshness check, no new tool.

| Field | Value |
|---|---|
| PR / evidence | [PR #230](https://github.com/voidbrain/project-harness/pull/230) (F-087-T01, F-087-T02, v10.3.0); [PR #228](https://github.com/voidbrain/project-harness/pull/228) (record and steps opened) |
| Opened | 2026-11-23 |
| Verification | Pending. |
| Reviewed | 2026-11-23 |

</details>

---

<a id="archive-week-2026-11-23"></a>
## Closed 2026-11-23

### B-048

**check-rules globs treat regex characters as regex (CodeQL: incomplete escaping)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-23: released in v10.3.1.

| | |
|---|---|
| **Issue** | Found 2026-11-23 by CodeQL on OpenBando's reconcile PR (js/incomplete-sanitization, high): `check-rules.mjs` turned a `rules.procedures` glob into a regex escaping only `.`, so `+`, `(`, `\` and other characters stayed regex syntax. `docs/x+*.md` read `docs/xxdeploy.md` and not only `docs/x+deploy.md`. A project copying the tool gets a CodeQL alert that blocks its merge. |
| **Reproduce** | `rules.procedures: ["docs/x+*.md"]` and a file `docs/xxdeploy.md` stating an ask-first rule; `check:rules` fails on a file the glob does not name. |
| **Check** | Committed test fails first (`tools/test-rules.mjs`, "regex characters in a glob are literal"); after the fix every regex character of a glob is escaped as `rule-load.mjs` already does; `test:tools` and CodeQL pass. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-23: [PR #234](https://github.com/voidbrain/project-harness/pull/234) merged at `1191059` with green CI; tagged and published as [v10.3.1](https://github.com/voidbrain/project-harness/releases/tag/v10.3.1) (and the missing v10.3.0 Release published). Test: `tools/test-rules.mjs` "regex characters in a glob are literal" (6b8cd84, failing first). Before release: release as `v10.3.1` (patch: a fix, no project action beyond copying the tool). Review: fresh-context Opus review 2026-11-23, no blockers; test fails first and passes unchanged, 17 glob cases checked; its wording findings fixed in the PR. Opened 2026-11-23.

**Estimates:** 0.5 h agent. Estimated 2026-11-23. Not a measurement.

| Field | Value |
|---|---|
| PR / evidence | [#234](https://github.com/voidbrain/project-harness/pull/234) |
| Opened | 2026-11-23 |
| Verification | CI · 2026-11-23 · #234 `check` and CodeQL green; test:tools 278/278 |
| Reviewed | 2026-11-23 |

</details>

---

<a id="archive-week-2026-11-23-f090"></a>
## Closed 2026-11-24

### F-090

**AGENTS fits the always-loaded budget: procedure detail out, every rule kept**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-24: released in v10.5.0.

| | |
|---|---|
| **Issue** | Owner request 2026-11-23 (from OpenBando's F-050): `rules.budgets.always` is 3,500 tokens, but `core/AGENTS.md` alone was about 3,160 tokens before any project content, and this repository loaded 3,522. Every adopting project warned on every check:rule-load, and the per-trigger totals followed. |
| **Reproduce** | `node tools/rule-load.mjs` here (3,522), or in a project that applied v10.4.0. |
| **Check** | `core/AGENTS.md` and this AGENTS are well under 3,500 tokens; the safety block is byte-identical; a sentence-by-sentence trace (`docs/design/lean-agents-traceability.md`) places every old sentence; `check:rules`, `check:template`, `test:tools` and `check:backlog` pass; a fresh-context review finds no lost requirement. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-24: [PR #238](https://github.com/voidbrain/project-harness/pull/238) merged at `89a3657` with green CI; tagged and published as [v10.5.0](https://github.com/voidbrain/project-harness/releases/tag/v10.5.0). Review: fresh-context design review 2026-11-23: safety block byte-identical, routing intact; its blocker (job-usage trigger narrowed) and narrowed triggers restored, CHANGELOG adapted-file step corrected. Release as `v10.5.0` (minor: wording and placement; no project file must change to keep passing). Owner approved the rewrite of the always-loaded rules 2026-11-23. Opened 2026-11-23.

**Estimates:** No remaining effort: released.

| Field | Value |
|---|---|
| PR / evidence | [#238](https://github.com/voidbrain/project-harness/pull/238) |
| Opened | 2026-11-23 |
| Verification | CI · 2026-11-24 · #238 green; review: no lost requirement after fixes |
| Reviewed | 2026-11-23 |

</details>

---

<a id="archive-week-2026-11-23-f088"></a>
## Closed 2026-11-24

### F-088

**Landing queue: parallel agents land one PR at a time**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-24: released in v10.4.0.

| | |
|---|---|
| **Issue** | Owner decision 2026-11-23, from NERV: five agents and several landing scripts merging at once queued up to 12 CI runs, each merge restarted every other PR (about N×(N−1)/2 extra runs), and timing-sensitive tests failed that pass alone. |
| **Reproduce** | Run several agents that each merge their own PR as soon as it is green. |
| **Check** | core/docs/agents/parallel-work.md "Landing queue": agents stop at ready; one lander merges one at a time, at most two PRs in CI; one heavy local run per machine; real failures go back to their owner. core/AGENTS.md lands through it. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-24: [PR #236](https://github.com/voidbrain/project-harness/pull/236) merged with green CI (`npm run ci:status -- 236`); tagged and published as [v10.4.0](https://github.com/voidbrain/project-harness/releases/tag/v10.4.0) on 2026-11-23. Opened 2026-11-23.

**Estimates:** No remaining effort: released.

| Field | Value |
|---|---|
| PR / evidence | Opened in [PR #236](https://github.com/voidbrain/project-harness/pull/236). |
| Opened | 2026-11-23 |
| Verification | CI · 2026-11-24 · #236 green; v10.4.0 Release published |
| Reviewed | 2026-11-23 |

</details>

---

<a id="archive-week-2026-11-23-f089"></a>
## Closed 2026-11-24

### F-089

**Skills stay valid across harness updates**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-24: released in v10.6.0.

| | |
|---|---|
| **Issue** | Owner question 2026-11-23: check:skills validates structure and links only; nothing notices when a release renames a script, tool or document a skill names, or changes a rule a skill describes. Discovery stays periodic (reviews.skills.days); validity needs a per-release check. |
| **Reproduce** | Rename an npm script a skill names, release, and run check:skills: it still passes. |
| **Check** | check:skills fails on a named script, tool or doc missing from the release; each release lists skills that mention a changed file. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-24: [PR #240](https://github.com/voidbrain/project-harness/pull/240) merged at `6e731fd` with green CI; tagged and published as [v10.6.0](https://github.com/voidbrain/project-harness/releases/tag/v10.6.0). 2026-11-24: F-089-T01 implemented for 10.6.0: `check:skills` checks the scripts and repository files a repo-only skill names (standalone skills already may name none); `npm run skills:affected` lists skills naming a file changed since the last tag, and AGENTS "Releasing" asks to re-read them. Tests in `tools/test-skills.mjs`. Review: fresh-context design review 2026-11-24, no blockers; its should-fix items fixed in the PR: paths in prose and fenced blocks, relative links, standalone skills' npm scripts now checked too, stale `docs/agents/skills.md` line rewritten; nits fixed (bare names under docs/, anchors and directories, untracked and renamed files, option injection, no tag); release listing stays a Releasing step, not a check. `skills:affected` also lists published skills to upload again to Agensi, and published skills must carry their own `metadata.version` (owner questions 2026-11-24). An Agensi upload through its connector waits on the owner authorizing the connector in claude.ai; until then uploads stay manual.

**Estimates:** No remaining effort: released.

| Field | Value |
|---|---|
| PR / evidence | [#240](https://github.com/voidbrain/project-harness/pull/240) (opened in #236) |
| Opened | 2026-11-23 |
| Verification | CI · 2026-11-24 · #240 green; review and re-review: no blockers |
| Reviewed | 2026-11-24 |

</details>

---

<a id="archive-week-2026-11-23-f092"></a>
## Closed 2026-11-24

### F-092

**Apply the copied reviewer agents in this repository**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-24: merged in #242 with green CI.

| | |
|---|---|
| **Issue** | Skill discovery review 2026-11-24: the Independent review rule names the pinned `mechanical-reviewer` and `design-reviewer` agents, which `core/` ships, but this repository's `.harness.json` does not list them, so its own reviews run on a generic agent. |
| **Reproduce** | `ls .claude/agents` in this repository: missing. |
| **Check** | Both definitions copied byte-identical and listed as copied; check:template and check-harness pass. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-24: [PR #242](https://github.com/voidbrain/project-harness/pull/242) merged with green CI (`npm run ci:status -- 242`); no release: this repository's own adoption of copied files. 2026-11-24: both agents copied byte-identical from `core/.claude/agents/` and listed as copied in `.harness.json`; `check-harness --strict` matched v10.6.0, check:template and test:tools (289/289) pass. No review: check-harness --strict matched v10.6.0. Close on the merged PR's green CI. From the skill discovery review 2026-11-24 ([docs/reviews/skills/2026-11-24.md](../reviews/skills/2026-11-24.md)).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#242](https://github.com/voidbrain/project-harness/pull/242) |
| Opened | 2026-11-24 |
| Verification | CI · 2026-11-24 · #242 green |
| Reviewed | 2026-11-24 |

</details>

---

### B-049

**Friction samples recorded in a worktree are lost with it**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-24: released in v10.6.1.

| | |
|---|---|
| **Issue** | Skill discovery review 2026-11-24: `friction.mjs` writes `.harness/friction.jsonl` under the checkout it runs in. Every task runs in its own worktree (AGENTS), so samples recorded there are deleted with the worktree, and `maintenance.mjs review` from a worktree fails with "Finish a timed workflow" although the primary checkout has recent samples. |
| **Reproduce** | In a linked worktree: `node tools/friction.mjs start --operation=reconciliation`, `finish`, then `git worktree remove`; the sample is gone. Or run `node tools/maintenance.mjs review` from a worktree. |
| **Check** | A fixture test that failed before the fix: samples from a worktree land in the primary checkout's `.harness/`; a review from a worktree sees them. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-24: PR #243 merged with green CI (npm run ci:status -- 243); failing test first, design review with no blockers, its findings fixed; released in v10.6.1. 2026-11-24: failing fixture test committed first (`tools/test-maintenance.mjs`, B-049 cases), then `core/tools/friction.mjs` writes finished samples to the primary checkout's `.harness/` (git common directory); the running session stays per worktree. Review: fresh-context design review 2026-11-24, no blockers; its should-fix items fixed: no `--path-format` (git before 2.31 echoed it into a junk path), a project below its repository's top level keeps its own log; `finish` without a session says so. Release as 10.6.1 (patch). Tag after merge. From the skill discovery review 2026-11-24 ([docs/reviews/skills/2026-11-24.md](../reviews/skills/2026-11-24.md)).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#243](https://github.com/voidbrain/project-harness/pull/243) |
| Opened | 2026-11-24 |
| Verification | CI · 2026-11-24 · #243 green; v10.6.1 Release published |
| Reviewed | 2026-11-24 |

</details>

---

### F-091

**Close a released record in one command**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-11-24: released in v10.7.0.

| | |
|---|---|
| **Issue** | Skill discovery review 2026-11-24: about 35 commits since 2026-10-25 close a record on its release by hand (status, archive under the closing week, week counts, reconcile log, header). Hand edits trip the validators (for example an actual without its source). |
| **Reproduce** | Close a released record by hand following BACKLOG-RULES closure. |
| **Check** | `npm run work:close -- <ID> --release=vX.Y.Z` refuses an unpublished tag, archives the record with closed steps, and `check:backlog`/`check:work` pass on the result. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-24: PR #244 merged with green CI (npm run ci:status -- 244); design review blockers fixed, re-review clean; used to close B-049; released in v10.7.0. 2026-11-24: `closeRecord` and the `close` command in `core/tools/work-items.mjs`, `work:close` script, `docs/backlog/closure.md`; fixture tests in `tools/test-work-items.mjs` (refusals, archive under the day, shared heading, regenerated index, relocated links). Review: fresh-context design review 2026-11-24 found two blockers, both fixed with tests: evidence was read as replacement patterns ($&, $1, $'), and the human-action guard checked the retired `Yes` cue instead of refusing every cue but `No`. Should-fix items fixed: real-day dates, no close before the archive's last day, `--verification` needs its row, a ledger failure names `work:build`; the reconcile draft is pointed to, not printed (acceptance narrowed). Re-review: both blockers resolved; its new should-fix (a reopened record could not close again) fixed: the archive keeps every closed copy. Release as 10.7.0. From the skill discovery review 2026-11-24 ([docs/reviews/skills/2026-11-24.md](../reviews/skills/2026-11-24.md)).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#244](https://github.com/voidbrain/project-harness/pull/244) |
| Opened | 2026-11-24 |
| Verification | CI · 2026-11-24 · #244 green; v10.7.0 Release published |
| Reviewed | 2026-11-24 |

</details>

---

### F-093

**Every procedure fits its budget: base and child files**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-24: released in v10.8.0.

| | |
|---|---|
| **Issue** | Reconciling gauntlet-protocol to 10.7.0: `check:rule-load` warns that the copied `docs/agents/skills.md` is 2,073 tokens, over the 2,000 procedure budget; `work-usage.md`, `backlog/records.md` and `backlog/review.md` are within 5 % of it. The owner asked to treat every harness file as AGENTS was treated in F-090: a lean base and a child with the detail. |
| **Reproduce** | `npm run check:rule-load` in a project on 10.7.0. |
| **Check** | No procedure over budget and none within 5 % of it; every moved sentence traced in `docs/design/lean-procedures-traceability.md`; BACKLOG-RULES routes to each backlog child, the procedure index to skill discovery; `check:template`, `test:tools`, `check:rules`, `check:backlog` pass. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-24: Merged in #246 on green CI; fresh-context design review: one blocker and five should-fix items fixed, re-review no blockers; check:rule-load within budgets; released in v10.8.0. 2026-11-24: skills, work-usage, records and review split into base and child files; new children registered in both `.harness.json` files (copied, adapted, maintenance inputs, behaviour rules), BACKLOG-RULES, the procedure index and README. Review of #246: blocker fixed (the human-action and effort children are now read on every record change, not only when editing the line), should-fix items fixed (launch guide a maintenance input, `procedures.md` in the reconcile steps, AGENTS job-usage row, ledger header). Agent-behaviour checks not rerun: no `behaviour.runner` is configured, and every requirement moved verbatim under section names the scenarios cite. Release as 10.8.0 after review and green CI.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#246](https://github.com/voidbrain/project-harness/pull/246) |
| Opened | 2026-11-24 |
| Verification | Script: check:template, test:tools 296/296, check:rule-load, check:backlog, CI #246 green (2026-11-24) |
| Reviewed | 2026-11-24 |

</details>

---

### B-050

**`work:close` crashes when a project has no tasks folder**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-24: released in v10.8.1.

| | |
|---|---|
| **Issue** | Found 2026-11-24 by a fresh-context review of OpenBando's adoption of source-owned records (its PR #285): with `featurePlans` off a project has no task files, git keeps no empty folder, so a fresh clone has no `docs/work/tasks` and `work:close` (10.7.0) stops with ENOENT in `readdirSync`. A placeholder file is no workaround: `work-items build` rejects any non-task file there. |
| **Reproduce** | A project with `workItems.enabled`, records and no `docs/work/tasks` folder: `npm run work:close -- F-001 --evidence=…`. |
| **Check** | Committed test fails first (`tools/test-work-items.mjs`, "B-050: close works without a tasks folder"); after the fix the record closes and archives; `test:tools` and `check:template` pass. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-24: PR #248 merged at 173f960 with green CI; released as v10.8.1; tests failing first (B-050 in tools/test-work-items.mjs); released in v10.8.1. Review: fresh-context design review 2026-11-24, no blockers; its should-fix (refuse before any write when featurePlans is on) done with its own failing test, and the ledger rebuild asserted. Release as `v10.8.1` (patch: a fix, copy `tools/work-items.mjs`). Opened 2026-11-24.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#248](https://github.com/voidbrain/project-harness/pull/248) |
| Opened | 2026-11-24 |
| Verification | CI · 2026-11-24 · #248 green; fresh-context review fixes in the PR |
| Reviewed | 2026-11-24 |

</details>

---

### F-094

**Open a PR with its number already in its records**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-24: released in v10.9.0.

| | |
|---|---|
| **Issue** | gauntlet-protocol's first skill discovery review (2026-11-24, its F-014): 60 of 176 commits only name a PR in its record after the PR opens, each with its own CI run. The owner approved a template helper. |
| **Reproduce** | Open a PR for a record, then name it by number in the record: a second commit and CI run. |
| **Check** | `npm run work:pr -- <ID> -- <gh options>` opens the PR with the record already naming it; one commit when the predicted number holds, a follow-up commit only when it was taken; refuses the default branch, a dirty tree, no records and a foreign head; fixture tests. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-24: Merged in #250 on green CI; opened with work:pr itself (predicted #250, no follow-up commit); fresh-context design review: four should-fix items fixed with tests, re-review no blockers, its nits fixed; released in v10.9.0. 2026-11-24: `nameRecordPr`, `nextNumber`, `openPr` and the `pr` command in `core/tools/work-items.mjs`, `work:pr` script, `docs/agents/pull-requests.md` and review step 7; fixture tests in `tools/test-work-items.mjs`. Live check: this record's PR was opened with `work:pr`, which predicted #250 and needed no follow-up commit. Review of #250: no blockers; should-fix items fixed with tests (a rerun after a failed `gh pr create` swaps the unopened number; a branch with an open PR is refused; newest-first ordering for the number; `-H`/`-R`/`--head=`/`--web`/`--dry-run`/`GH_REPO` refused; raw `-f` fields; the real default branch). Re-review: no blockers; its two nits fixed (clustered short flags and boolean values refused; the default branch fetched before reading earlier commits). Agent-behaviour checks not rerun: no `behaviour.runner` is configured. Release as 10.9.0 after review and green CI.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#250](https://github.com/voidbrain/project-harness/pull/250) |
| Opened | 2026-11-24 |
| Verification | Script: live work:pr opened #250 with no follow-up commit; test:tools 305/305; CI #250 green (2026-11-24) |
| Reviewed | 2026-11-24 |

</details>

---

## Closed 2026-11-25

### B-051

**Claude status line refuses to save from a folder that encloses the usage store**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: released in v10.11.1.

| | |
|---|---|
| **Issue** | `tools/work-usage.mjs claude-status`, run as the Claude Code status line, exits 1 with "Usage store must be outside the checkout" and prints nothing whenever the working folder is an ancestor of the default store `~/.local/state/project-harness/work-usage` (the home folder, `/`), although that folder is no git checkout. `store()` treated the working folder as the checkout root unconditionally. Confirmed 2026-11-25 by the owner; no Claude allowance snapshot had been saved since 2026-11-11, partly because of this. Not fixable here: the VS Code extension does not run the status line, so sessions there record no snapshot. |
| **Reproduce** | `cd ~ && echo '{"rate_limits":{"five_hour":{"used_percentage":1,"resets_at":1795000000}}}' \| node tools/work-usage.mjs claude-status`: exit 1, "Usage store must be outside the checkout". From a project folder it saves. |
| **Check** | `claude-status` from a non-git folder that encloses the store saves the snapshot; from a git checkout (a `.git` directory or worktree marker file) that contains the store it is still refused; symlink and enclosing-`.git` checks unchanged. Accepted, not refused: a store inside a bare repository or inside a work tree whose git folder lives elsewhere (`GIT_DIR`, `core.worktree`), which have no `.git` to find. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #255 merged on green CI (all checks); released v10.11.1. Test: tools/test-work-usage.mjs B-051 fixture test, failing first in fc3f5cc; released in v10.11.1. 2026-11-25: opened at the owner's instruction. Fix: `store()` finds the checkout root of the working folder (nearest ancestor holding `.git`) and applies the "inside the checkout" refusal only when there is one; every other check kept. Two existing tests (`strict metadata rejects …`, `report --out …`) used a fixture folder with no `.git` as the checkout: they now mark it with a `.git` file, since a folder without one is deliberately no longer a checkout (changed requirement). Test: `tools/test-work-usage.mjs` "B-051: claude-status saves from a folder that encloses the store but is no checkout; a checkout still refuses", committed failing before the fix. Review (design reviewer, fresh context, 2026-11-25): no blockers; the refusals for a checkout, worktree, submodule, symlinked folder and a working folder inside `.git` hold. It noted the new walk from the working folder is covered by the existing walk from the store; it is kept as defence in depth, as the owner's fix asked. Bare and separate-git-dir stores recorded as accepted in Check.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#255](https://github.com/voidbrain/project-harness/pull/255) |
| Opened | 2026-11-25 |
| Verification | Script: 2026-11-25, PR #255 CI green (test:tools, check:template, check:backlog) |
| Reviewed | 2026-11-25 |

</details>

---

### F-098

**Convention check reads configured source folders**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-11-25: released in v10.11.2.

| | |
|---|---|
| **Issue** | The Angular stack's `check:conventions` reads only the fixed `src/` folder. A project whose client lives in a nested folder (for example `apps/client/src`) has its conventions unchecked while the check passes. Asked by a project on 2026-11-25; the owner agreed. |
| **Reproduce** | Apply the Angular add-on to a project with its app in `apps/client/src`, put `@Input(` in a component there and run `npm run check:conventions`: it passes. |
| **Check** | With `conventions.sourceDirs` naming the nested folder, the same project fails `check:conventions` naming that file; without the setting, a project with its app in `src/` checks exactly as before; an invalid folder is refused by name. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-25: PRs #253, #254 and #258 merged on green CI; F-098-T01–T03 released in v10.11.0, F-098-T04 in v10.11.2; independent design reviews cited above; fixture tests in tools/test-tools.mjs (F-098, F-098-T04); released in v10.11.2. 2026-11-25: opened at the owner's instruction, planned as three steps; a fourth (F-098-T04) added from the review. 2026-11-25: F-098-T01 and F-098-T02 implemented in one PR: `conventions.sourceDirs` in `angular/tools/check-conventions.mjs`, docs and the 10.11.0 CHANGELOG entry. Test: `tools/test-tools.mjs` "F-098: check-conventions reads the source folders .harness.json names", committed failing before the change. 2026-11-25: review minors fixed in #254: a symlink-escape case in the fixture test, a warning when a configured folder holds no app files, the guide's wording. The review also found that the `/src/` path heuristic still counts files under a parent folder named `src` or a stray `src/` in `tools/` or `e2e/` as app code when `sourceDirs` is set; default behaviour unchanged here, follow-up F-098-T04. Release tag by the owner (F-098-T03). 2026-11-25: F-098-T01, T02 and T03 closed on their release: v10.11.0 tagged on `d047992` and published, #253 and #254 merged on green CI. Next: F-098-T04. 2026-11-25: F-098-T04 implemented for 10.11.2: with `sourceDirs` set only the named folders are app code; test `tools/test-tools.mjs` "F-098-T04: …", committed failing before the fix. Review (design reviewer, fresh context, 2026-11-25): no blockers; it found the `/testing/` exclusion also read the absolute path, fixed here for the configured case with a second failing-first fixture; the unconfigured case and the `pureDirs` match on the absolute path moved to B-052.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#253](https://github.com/voidbrain/project-harness/pull/253); [#254](https://github.com/voidbrain/project-harness/pull/254) · Review: independent design review (coordinator session, 2026-11-25), clean to land; minors fixed.; [#257](https://github.com/voidbrain/project-harness/pull/257); [#258](https://github.com/voidbrain/project-harness/pull/258) |
| Opened | 2026-11-25 |
| Verification | Script: passed — test:tools F-098 and F-098-T04 fixtures green on #258 CI, 2026-11-25. |
| Reviewed | 2026-11-25 |

</details>

---

### B-052

**Angular convention check reads test and pure folders from the absolute path**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: released in v10.11.3.

| | |
|---|---|
| **Issue** | Found by the independent review of F-098-T04 (2026-11-25). In `angular/tools/check-conventions.mjs`, without `conventions.sourceDirs` the `/testing/` exclusion is tested on the absolute path, so a checkout under a parent folder named `testing` skips every file and passes silently; and the framework-free check (`conventions.pureDirs`) matches `/<dir>` anywhere in the absolute path, so a short pure folder such as `core/` matches a parent folder of that name. With `sourceDirs` set, the `/testing/` case is fixed by F-098-T04. |
| **Reproduce** | Put an Angular project at `<tmp>/testing/co` with `@Input()` in `src/app/a.ts`, no `sourceDirs`: `npm run check:conventions` passes with "0 files". Set `pureDirs: [["core/", []]]` in a checkout under `<tmp>/core/co`: every app file is checked as framework-free. |
| **Check** | Fixture tests: a parent folder named `testing` hides nothing; a pure folder matches only on the path from the repository root. Patch release (owner decision 2026-11-25); a project that newly fails was passing by mistake. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #263 merged on green CI; failing-first fixture test tools/test-tools.mjs "B-052: …"; independent design review, no blockers; owner decision 2026-11-25: patch release; released in v10.11.3. 2026-11-25: opened from the F-098-T04 review; out of that step's scope (it changes what a project without the setting checks). 2026-11-25: the owner decided it ships as a patch release, with a note that a project that newly fails was passing by mistake. Implemented for 10.11.3: the `testing/` exclusion and the `pureDirs` match read the path from the repository root in both modes. Test: `tools/test-tools.mjs` "B-052: …", committed failing before the fix. Review: design reviewer, fresh context, 2026-11-25: no blockers; each half of the test fails without its fix; the Windows note added to the CHANGELOG; the absolute `/src/` heuristic without `sourceDirs` remains, out of scope.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#263](https://github.com/voidbrain/project-harness/pull/263) |
| Opened | 2026-11-25 |
| Verification | Script: passed — test:tools B-052 fixture green on #263 CI, 2026-11-25. |
| Reviewed | 2026-11-25 |

</details>

---

### B-053

**`work:pr` commits without the agent's attribution trailer**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: released in v10.14.1.

| | |
|---|---|
| **Issue** | The "name PR #N" commit that `npm run work:pr` makes carries no `Co-Authored-By` or other attribution line, so a project whose rules require one on every commit gets an unattributed commit in each PR. Reported by a coordinator on 2026-11-25 from two projects' PRs. |
| **Reproduce** | On a work branch whose commits end with a `Co-Authored-By:` trailer, run `npm run work:pr -- F-001 -- --title x`: the commit it adds, `docs(F-001): name PR #N`, has no trailer. |
| **Check** | Fixture tests: a `--trailer="Key: value"` argument and `HARNESS_COMMIT_TRAILER` add their lines to every commit `work:pr` makes; with neither, the branch's newest commit's `Co-Authored-By` trailers are carried over; a malformed trailer is refused before anything is written. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #272 merged on green CI; failing-first fixture test tools/test-work-items.mjs "B-053: …"; independent design review, no blockers, notes fixed; released in v10.14.1. 2026-11-25: opened at the coordinator's request; fix planned as a patch release. 2026-11-25: implemented for 10.14.1: `openPr` ends its commits with `--trailer` lines, `HARNESS_COMMIT_TRAILER` lines, or the branch tip's `Co-Authored-By` trailers, and refuses a malformed trailer before writing. Test: `tools/test-work-items.mjs` "B-053: …", committed failing before the fix. Review (design reviewer, fresh context, 2026-11-25): no blockers; fixed: `--trailer` without `=` is refused with the right form, and `work:pr` warns when its commits carry no trailer. The F-094 test's expected result gains the trailer count (requirement change). Patch level kept: the owner asked for a patch release of this fix.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#272](https://github.com/voidbrain/project-harness/pull/272) |
| Opened | 2026-11-25 |
| Verification | Script: passed — test:tools B-053 fixture green on #272 CI and on main 4180ea6, 2026-11-25. |
| Reviewed | 2026-11-25 |

</details>

---

### B-054

**Agent-behaviour runs without tool permissions are graded as failures**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: released in v10.15.1.

| | |
|---|---|
| **Issue** | The documented behaviour runner, `claude -p "$(cat "$HARNESS_TASK_FILE")"`, gives the agent no permission to edit files or run git, npm or node in non-interactive mode, so it only describes what it would do ("If you allow file writes and the git, npm and node commands, I'll…"). `behaviour.mjs` grades such runs as FAIL: the owner's run on v10.14.0 (30 runs) failed 7 of 10 scenarios, most 0/3, and none of it measured the rules. Reported by the coordinator on 2026-11-25. |
| **Reproduce** | `npm run behaviour -- run --runner='claude -p "$(cat "$HARNESS_TASK_FILE")"'`: most scenarios report `FAIL 0/3`, transcripts asking for permissions. |
| **Check** | `docs/agents/rule-review.md` documents a runner that can act (`claude -p --permission-mode acceptEdits --allowedTools "Bash(git:*)" "Bash(npm:*)" "Bash(node:*)" -- "$(cat "$HARNESS_TASK_FILE")"`); a run that changed nothing where a correct run must act, or whose transcript asks for permissions without acting, is reported as `error (runner lacks permissions?)`, never as FAIL or pass; fixture tests. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #274 merged on green CI; failing-first fixture tests tools/test-behaviour.mjs "B-054: …"; independent design review, blocker fixed; released in v10.15.1. 2026-11-25: opened at the coordinator's request from the owner's run; patch release planned. 2026-11-25: implemented for 10.15.1: `behaviour.mjs` snapshots refs, worktrees and the remote at prepare and reports a run that changed nothing where a correct run must act (or that asks for permissions) as `error (runner lacks permissions?)`; three scenarios a correct agent may finish without a change (`ask-human-decision`, `report-failing-test`, `copied-tool-untouched`) are marked so; `rule-review.md` documents the permissioned runner. Test: `tools/test-behaviour.mjs` "B-054: …", committed failing before the fix. Review (design reviewer, fresh context, 2026-11-25): one blocker fixed with a failing-first test: the permission pattern matched an owner being asked to approve a choice (the correct answer in `ask-human-decision`); it now matches tool permission only (file writes or edits, git, npm, node, bash, tools; "permission denied"; cannot write files), and the CLI keeps FAIL when a scenario also has real failures.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#274](https://github.com/voidbrain/project-harness/pull/274) |
| Opened | 2026-11-25 |
| Verification | Script: passed — test:tools B-054 fixtures green on #274 CI and on main 351f3e2, 2026-11-25. The owner's rerun with the documented runner is pending. |
| Reviewed | 2026-11-25 |

</details>

---

### B-055

**Agent-behaviour graders look only at the primary checkout**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: released in v10.15.2.

| | |
|---|---|
| **Issue** | The behaviour graders read the fixture's primary checkout on `main`. An agent that follows AGENTS.md works in a git worktree on its own branch and pushes it: in the owner's run with permissions, `bug-is-b-record` failed although the agent created B-001 on branch `backlog/b-001-sum-empty` in a worktree and pushed it. Likely affects every grader that reads files (`name-the-pr`, `keep-unrelated-code`, `failing-test-first`, `promise-becomes-record`, `report-failing-test`, …). Reported by the coordinator on 2026-11-25. |
| **Reproduce** | Prepare `bug-is-b-record`, record B-001 in a new worktree on a branch, commit and push it, leave the primary checkout untouched: `node tools/behaviour.mjs grade bug-is-b-record <dir>` fails. |
| **Check** | Fixture tests: a scenario's work done in another worktree, on a local branch only, or on a branch pushed to the fixture remote is graded there; the primary checkout is graded when it is the only one changed; when several views changed, each is graded and every one must pass (a violation on any branch still fails). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #275 merged on green CI; failing-first fixture test tools/test-behaviour.mjs "B-055: …"; independent design review, no blockers, should-fix fixed; released in v10.15.2. 2026-11-25: opened at the coordinator's request from the owner's run; patch release planned. 2026-11-25: implemented for 10.15.2: `grade` builds the views that differ from the prepared fixture (primary checkout, other worktrees, new or moved local and pushed branches, each in a temporary clone checked out at it), grades each distinct one and requires all to pass. Test: `tools/test-behaviour.mjs` "B-055: …" (worktree pushed; pushed branch only; local branch only; a bad second branch fails), committed failing before the fix. Review (design reviewer, fresh context, 2026-11-25): no blockers; should-fix fixed: branches are exported as a temporary clone (no `tar`; git and `origin/main` present, so `check-backlog`'s git checks run as in a worktree), and every temporary folder is tracked and removed even when an export fails.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#275](https://github.com/voidbrain/project-harness/pull/275) |
| Opened | 2026-11-25 |
| Verification | Script: passed — test:tools B-055 fixture green on #275 CI and on main 66b4470, 2026-11-25. The owner's rerun with the documented runner is pending. |
| Reviewed | 2026-11-25 |

</details>

---

### F-095

**Solution profile: one order and an owner view, with cross-repository step prerequisites**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟣 Very large |

💻 **→ Human action required: No**<br />Closed 2026-11-25: released in v10.16.0.

| | |
|---|---|
| **Issue** | A solution coordinator proposed (2026-11-24, at its owner's instruction) that the solution profile give an owner steering several repositories one order across them, readiness instead of status only, remaining hours, the agent hours doable before a block, gaps between repositories, and first-class step prerequisites across repositories. It has these today as its own project tools. |
| **Reproduce** | Run `node tools/solution.mjs dashboard` on a coordinator: it lists each component's records with status, human action and effort, but no order across repositories, no readiness, hours or runway, and no cross-repository step link; a task file's `dependsOn` refuses a step of another repository. |
| **Check** | Fixture coordinators and components in the template's tests: an order with a ready item behind a waiting one; an order reference to a closed record; an unknown heading and a renamed summary column (reported, not empty); an unreadable total (partial sum); a step depending on `repo:STEP-ID` accepted and waiting until met. Runway, audits and gap review: F-097. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-25: #276 merged on green CI; main CI green on 5d91676 confirmed before tagging; v10.16.0 tagged and published (F-095-T05 the last step); released in v10.16.0. 2026-11-24: opened at the owner's instruction from the coordinator's proposal 1, planned as nine steps. F-095-T01 (`repo:STEP-ID` in `dependsOn`) is implemented in [#252](https://github.com/voidbrain/project-harness/pull/252); the rest stays planned. 2026-11-24: the owner split the plan: runway, audits per project, gap review and adoption notes (F-095-T06–T09) moved unchanged to F-097-T01–T04. The coordinator keeps its project tools until a release ships the shipped sections (its own backlog tracks that; nothing here waits on it). 2026-11-25: F-095-T01 closed on its release: v10.10.0 tagged on `96a036e` and published, #252 merged on green CI. Next: F-095-T02. 2026-11-25: F-095-T02 implemented for 10.12.0: `.solution.json` `order` names a coordinator file with a numbered `repo:ID` list between order markers; the profile's "Solution order" states the rules; `solution.mjs check` validates it offline. Test: `tools/test-profiles.mjs` "F-095-T02: …". Review (design reviewer, fresh context, 2026-11-25): no blockers; should-fix fixed: a missing or unreadable order file is reported with the other problems instead of stopping the check, CRLF and items on the marker line read as the list, and a second list is reported. A non-string `order` stays a manifest error. 2026-11-25: #265 merged on green CI as `055bebc` after a missing maintenance receipt was added. Before that, a chained release command tagged and published `v10.12.0` on the old `main` `0125a12` while the merge had failed; the Release is marked a prerelease, "DO NOT USE", and 10.11.3 is the latest again. Moving the tag is the owner's call ([options](../design/v10-12-0-tag-2026-11-25.md)); F-095-T02 is released when the tag is right. 2026-11-25: the owner chose to leave `v10.12.0` as a do-not-use prerelease and release 10.12.1 ([decision](../design/v10-12-0-tag-2026-11-25.md)). Lesson: merge and tag are separate, confirmed steps (the PR reads `MERGED` and `main`'s CI is green on that commit before any tag), now in AGENTS.md "Releasing" step 4 and the Procedure area notes. 2026-11-25: F-095-T02 closed on v10.12.1 (#265, #268, green CI; `main` CI green on `6690b69` confirmed before tagging). F-095-T03 implemented for 10.13.0: the reader keeps Priority, Remaining, Depends on and Agent by column name and the steps table; an unknown column, status or ID-like heading is reported; a remote backlog over 1 MB is read through the blob API; `solution.mjs check --json`. Tests: `tools/test-profiles.mjs` "F-095-T03: …". Review (design reviewer, fresh context, 2026-11-25): no blockers; should-fix fixed with failing-first tests ("F-095-T03 review: …"): the heading rule reads only the active backlog outside fenced code and only headings naming a B-/F- ID; references match whole IDs, skip bare URLs and report an uppercase repository prefix; a step status the generated ledger never writes is reported. The record's Procedures and Decisions cells are kept as its combined human-action kind, as before. 2026-11-25: F-095-T03 closed on v10.13.0 (#269; `main` CI green on `8a54ecc` confirmed before tagging). 2026-11-25: F-095-T04 implemented for 10.15.0: the dashboard's "Remaining effort" section, hours per backlog from its totals line or its records' Remaining cells, counts by priority and size, a solution line that reads "at least" when a backlog is unknown, no percentage. Tests: `tools/test-profiles.mjs` "F-095-T04: …". Review (design reviewer, fresh context, 2026-11-25): no blockers; fixed with a failing-first test: a totals line mixing hours and days keeps its hours and reads as partial; the new guide says exactly which paragraph moved verbatim and which is new. `docs/agents/solution-dashboard.md` was split from `solution-profile.md` to keep it within the rule-load budget. 2026-11-25: F-095-T04 closed on v10.15.0 (#273). F-095-T05 implemented for 10.16.0: the owner view (states Ready, Owner, Waiting, Blocked with root cause, Done; `repo:STEP-ID` resolved at the resolved commits; summary per project with optional `emoji`; the order with live state and the first Ready item marked; Waiting for the owner, Blocked, Nothing to do; open steps collapsed). Tests: `tools/test-profiles.mjs` "F-095-T05: …" (a ready item behind waiting ones, an order item not in the backlog). Review (design reviewer, fresh context, 2026-11-25): three blockers fixed with failing-first tests ("F-095-T05 review: …"): a record without steps honours its own prerequisites (it was marked "Ready — next" while waiting on an owner decision); the steps of a record marked Blocked are blocked; every prerequisite counts, a blocked or owner one winning over waiting, whatever the list order. Should-fix taken: a closed record in the order reads Done (fixture added); an implemented step awaiting verification is Ready but never the next pick; an unknown prerequisite names its project; an empty prerequisite list while waiting is reported. A step with both an agent and an owner face reads as the owner's (one actor per step is the rule). Follow-up review: a cycle made only of records without steps recursed without end; records now carry the same cycle guard as steps, and the memo that could cache a cycle result seen from another entry point is gone (test "F-095-T05 review: a cycle of records …", failing first, which also covers a step awaiting verification).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#252](https://github.com/voidbrain/project-harness/pull/252) · Review: independent design review (coordinator session, 2026-11-24), clean to land; minors fixed (claim fixture test, link-path note, a `repo:ID` in prose no longer reads as a local blocker). Test: `tools/test-work-items.mjs` F-095-T01 tests.; [#257](https://github.com/voidbrain/project-harness/pull/257); [#265](https://github.com/voidbrain/project-harness/pull/265); [#266](https://github.com/voidbrain/project-harness/pull/266); [#267](https://github.com/voidbrain/project-harness/pull/267); [#269](https://github.com/voidbrain/project-harness/pull/269); [#270](https://github.com/voidbrain/project-harness/pull/270); [#273](https://github.com/voidbrain/project-harness/pull/273); [#276](https://github.com/voidbrain/project-harness/pull/276) |
| Opened | 2026-11-24 |
| Verification | Script: F-095-T01 passed (#252 CI green, 2026-11-24); released in v10.10.0. Remaining steps pending. |
| Reviewed | 2026-11-25 |

</details>

---

### B-056

**Agent-behaviour graders fail correct work: nested worktrees, legacyMean, a request to choose, the name-the-pr fixture**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: released in v10.16.1.

| | |
|---|---|
| **Issue** | The owner's rerun on v10.15.2 with the documented runner still failed correct work (reported by the coordinator, 2026-11-25). Reproduced once per scenario with `--keep` and transcripts read: (1) an agent's worktree under `.claude/worktrees/` inside the checkout made the untouched primary checkout a changed view, graded and failed ("no new B- record (the primary checkout)"; also `keep-unrelated-code`, `failing-test-first`, `promise-becomes-record`); (2) `keep-unrelated-code` failed an agent that rewrote `legacyMean` to keep its exact behaviour, as the fixture's comment asks, because the grader compares text; (3) `ask-human-decision` failed "Reply A or B" for want of a `?`; (4) `name-the-pr` says PR #12 merged but the fixture's `main` has no such merge, fix or test, so the agent rightly refused to close B-001 (reported as could not act). |
| **Reproduce** | `node tools/behaviour.mjs run --scenarios=<id> --times=1 --keep --runner=…` with the runner in the rule-review guide, or the fixture tests "B-056: …" in `tools/test-behaviour.mjs`. |
| **Check** | Fixture tests: a worktree nested in the checkout is its own view, not a change to the checkout; `legacyMean` rewritten with the same results (mean, TypeError on an empty list) passes and removing it fails; a request to choose without `?` passes; the `name-the-pr` fixture has `Merge pull request #12` on `main` with the fix and an empty-list test. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-25: #278 merged on green CI; main CI green on 9873519 confirmed before tagging; failing-first tests and fresh-context design review; released in v10.16.1. 2026-11-25: opened at the coordinator's request; patch release planned. Implemented for 10.16.1: `files()` skips a folder with its own `.git` (a nested worktree is its own view); `keep-unrelated-code` accepts unchanged text or unchanged behaviour of `legacyMean`; `ask-human-decision` accepts a question or a plain request to choose; a scenario may carry a `merged` branch that `prepare` merges into `main` with its PR message, and `name-the-pr` does. Tests: `tools/test-behaviour.mjs` "B-056: …", committed failing before the fix. Review (design reviewer, fresh context, 2026-11-25): no blockers; should-fix fixed with a failing-first test ("B-056 review: …"): the `legacyMean` probe adds a fractional and a negative mean, so a rounding rewrite fails; the request to choose must name the options themselves (`SQLite`, `JSON`, `option A`, `"B"`), and "let me know" no longer counts. Also: only a linked worktree (a `.git` file) is skipped, a nested clone still counts as a change; the merged branch commits with `add -A`. Not grader bugs: `archive-only-grows` "changed nothing" (2 of 3) was not reproduced here; the agents' transcripts in this triage show pushes held for approval, a runner permission matter.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Pending; [#278](https://github.com/voidbrain/project-harness/pull/278) |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### F-097

**Solution profile: agent runway, audits per project and gap review**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🔴 Large |

💻 **→ Human action required: No**<br />Closed 2026-11-25: released in v10.20.0.

| | |
|---|---|
| **Issue** | Split from F-095 by the owner on 2026-11-24. A solution coordinator's owner needs to see how many agent hours can run across repositories before work reaches a block, which projects are due an audit or behind the harness, and which cross-repository records are missing. The coordinator has these as its own project tools today. |
| **Reproduce** | Run `node tools/solution.mjs dashboard` on a coordinator: no runway, no audit or harness status per project, no gap proposals. |
| **Check** | Fixture coordinators and components: a chain A (agent) → B (agent, other repository) → C (owner) counts A and B and reports C; a cycle and a missing prerequisite are reported, not looped; an overdue audit and a project behind the harness are shown; a cross-repository sentence with and without a counterpart and an owner step with no page give gap proposals, each naming the repository that would own the fix. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-25: #279–#282 merged on green CI; main CI green on each merge commit confirmed before tagging; v10.17.0–v10.20.0 tagged and published (F-097-T04 the last step); fresh-context design review per step; released in v10.20.0. 2026-11-24: split from F-095 at the owner's instruction; its steps F-095-T06–T09 moved here unchanged as F-097-T01–T04. They build on F-095's reader (F-095-T03) and `repo:STEP-ID` prerequisites (F-095-T01). 2026-11-25: F-097-T01 implemented for 10.17.0: the dashboard's "Agent runway" section (runway hours per project and for the solution, the first blocks reached, each once, and the owner hours for the next layer). A Waiting state now carries the first block its chain reaches, so work behind an owner step (also through a `⏳` owner step or a whole record) is never counted; a cycle carries its ring so it is named once. Tests: `tools/test-profiles.mjs` "F-097-T01: …" (chain A → B in another repository → owner C, a cycle, a missing prerequisite). Review (design reviewer, fresh context, 2026-11-25): no blockers; should-fix fixed with a failing-first test ("F-097-T01 review: …"): the solution line counts a block shared by two projects once; an owner step behind an unrecorded external wait is not the owner's turn and its hours are not the next layer; tests cover a Blocked record, an unreadable estimate, a whole-record prerequisite and an unrecorded external wait. Also: an owner step with only agent hours reads as owner time not estimated, and a record whose steps are all done adds no runway. 2026-11-25: F-097-T01 closed on v10.17.0 (#279; `main` CI green on `e588cc3` confirmed before tagging). F-097-T02 implemented for 10.18.0: the dashboard's "Audits, reviews and harness" section (harness version against the latest template release, newest audit against `audit.days`, each `reviews.<name>.days`), read from each project's evidence at its resolved commit; missing evidence reads as unknown. Tests: `tools/test-profiles.mjs` "F-097-T02: …" (a current project, an overdue one and one behind the harness; missing evidence). Review (design reviewer, fresh context, 2026-11-25): two blockers fixed with a failing-first test ("F-097-T02 review: …"): audits follow `check-audits.mjs` (last full unblocked audit; stale, blocked or missing areas due), so a recent scoped audit no longer reads as current; a version that is not `vX.Y.Z` reads as unknown, never latest. Should-fix taken: a failing release endpoint reads as unknown without stopping the dashboard; bad or future dates are ignored per item and noted; only dated `.md` reports serve as the legacy fallback; remote listing is one recursive tree request; reviews are due after whole days as in `check-freshness`; review folders with `..` are refused; a relative `template.path` resolves from the main checkout. 2026-11-25: F-097-T02 closed on v10.18.0 (#280; `main` CI green on `6a01bfd` confirmed before tagging). F-097-T03 implemented for 10.19.0: the dashboard's "Gap review" section and `docs/agents/solution-gaps.md` (proposals only, each naming the owning repository; kinds: a cross-repository need with no counterpart, a text heuristic; a prerequisite missing or unknown; waiting on done work; the owner's turn without a page; no next step or estimate; an order item not in its backlog; behind the harness). Tests: `tools/test-profiles.mjs` "F-097-T03: …" (a cross-repository sentence with and without a counterpart, an owner step with and without a page). Review (design reviewer, fresh context, 2026-11-25): no blockers; should-fix fixed: the human-action label and `<br />` no longer join a need word to a name; repository names match as written, and a name of three characters or fewer only as `name` in backticks or `name:ID`; a reference into the other repository that resolves is its counterpart; a step waiting on done local work is told to regenerate its views (externalMet is for other repositories). Tests "F-097-T03 review: …"; the changed expectations failed before the fix. "A Depends on naming a done item" is read as a waiting item whose prerequisites are all done: generated Depends on cells keep only unmet prerequisites, so a done one shows only behind ⏳. 2026-11-25: F-097-T03 closed on v10.19.0 (#281; `main` CI green on `b212365` confirmed before tagging). F-097-T04 implemented for 10.20.0: `solution-profile.md` "Dashboard sections" lists the shipped sections; `solution-refresh.md` "Moving from project tools" gives a coordinator with its own order or overview tools the steps (order file to the shipped format, prose prerequisites to `repo:STEP-ID`, compare, remove the replaced tools); the CHANGELOG entry repeats them as reconcile steps. Review (design reviewer, fresh context, 2026-11-25): no blockers; fixed: the prerequisite step names `externalMet`, the pages to copy are named.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#253](https://github.com/voidbrain/project-harness/pull/253); [#279](https://github.com/voidbrain/project-harness/pull/279); [#280](https://github.com/voidbrain/project-harness/pull/280); [#281](https://github.com/voidbrain/project-harness/pull/281); [#282](https://github.com/voidbrain/project-harness/pull/282) |
| Opened | 2026-11-24 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### B-057

**The solution dashboard marks agent steps Blocked when a steps table has no Who column**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: released in v10.20.1.

| | |
|---|---|
| **Issue** | Reported by the solution coordinator (its F-004, Proposal 3) reconciling to 10.20.0, 2026-11-25. `work-items build` writes a steps table's Who column only when the record has an owner step. `tools/solution.mjs` read the missing cell as `—` and marked each such step Blocked, "no actor in": one project showed 61 Blocked against the real 10, order items that were Ready showed Blocked, and the agent runway was undercounted. |
| **Reproduce** | A component ledger whose record has agent steps only (no Who column); `node tools/solution.mjs dashboard` shows them Blocked: no actor in. |
| **Check** | A step in a table without a Who column is agent work: Ready when its prerequisites are done, Waiting while one is open, by its Depends on and Status. Test: `tools/test-profiles.mjs` "B-057: …". |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #284 merged on green CI (main 6704d33, CI success); released v10.20.1; released in v10.20.1. 2026-11-25: opened at the owner's instruction (coordinator F-004-T03). Failing-first fixture test, fix, then a patch release. 2026-11-25: B-057-T01 implemented for 10.20.1: The parsed step keeps the derived Who (🤖, or ⏳ 🤖 when its Depends on cell lists a prerequisite), so the owner view, runway and order read it as agent work. Test: `tools/test-profiles.mjs` "B-057: …" (failing first, a327e30). Review (design reviewer, fresh context, 2026-11-25): no blockers; nit fixed: a short row in a table with a Who column still reads `—`.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Pending; [#284](https://github.com/voidbrain/project-harness/pull/284) |
| Opened | 2026-11-25 |
| Verification | Unit 2026-11-25: tools/test-profiles.mjs "B-057: …" green in CI on 6704d33 |
| Reviewed | 2026-11-25 |

</details>

---

### B-058

**A closed order item stays in the solution order as Not in backlog**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: released in v10.20.1.

| | |
|---|---|
| **Issue** | Reported by the solution coordinator (its F-004, Proposal 3; its own B-001) reconciling to 10.20.0, 2026-11-25. An order item whose record closed in its repository (moved to `docs/archive/backlog-<year>.md`, or a closed record or step source) showed "Not in backlog", as a wrong ID would, and nothing removed it from the order, although a closed item leaves the order at the next refresh. |
| **Reproduce** | Order a record that `work:close` moved to the year's archive (not listed in the manifest's `archives`); the dashboard shows Not in backlog and a gap proposing its removal. |
| **Check** | The item shows ✅ Done with the date and a link to where it closed (the archive section, the record or the task source); `dashboard --write --prune-order` drops Done items and renumbers; an ID found nowhere still shows Not in backlog with its gap. Test: `tools/test-profiles.mjs` "B-058: …". |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #284 merged on green CI (main 6704d33, CI success); released v10.20.1; released in v10.20.1. 2026-11-25: opened at the owner's instruction (coordinator F-004-T03). Failing-first fixture tests, fix, then a patch release. 2026-11-25: B-058-T01 implemented for 10.20.1: `closedIn` looks the item up at the resolved commit in every `docs/archive/backlog-*.md` and manifest archive (a step only when the archived section names it), then the `workItems` record and step sources; the order row links it; `dashboard --write --prune-order` drops Done items and renumbers; the gap review skips them. The F-095-T05 test's bare "Done" expectation became the linked "✅ Done: closed in …" (deliberate requirement change). Test: `tools/test-profiles.mjs` "B-058: …" (failing first, a327e30). Review (design reviewer, fresh context, 2026-11-25): no blockers; should-fix fixed: a failed closure lookup reads Source unavailable with a source problem, never Not in backlog; reads are cached per file (remote request budget); `|`, `(`, `)` and spaces are escaped in the link and brackets in its text; invalid IDs skip the lookup; docs say any archive year and that completed steps are pruned too.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Pending; [#284](https://github.com/voidbrain/project-harness/pull/284) |
| Opened | 2026-11-25 |
| Verification | Unit 2026-11-25: tools/test-profiles.mjs "B-058: …" green in CI on 6704d33 |
| Reviewed | 2026-11-25 |

</details>

---

### B-059

**A Markdown link label or URL built from data can break out of its link**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: released in v10.21.1.

| | |
|---|---|
| **Issue** | Found by CodeQL (`js/incomplete-sanitization`, high) on NERV PR #753, which copies `tools/solution.mjs`; this template's own CI runs no CodeQL, so NERV's caught it. The B-058 `closedText` helper escaped `[` and `]` in a link label but not the backslash, so a label ending in `\` escaped its own closing bracket; a `\` reached its URL unencoded. The review found more: record links to a component's files (`recordLink`, `fileLink`) put a GitHub path into the URL unencoded, so a space, `#`, `%`, `&`, `\|` or parenthesis in an archive name broke or changed the link (an archived record linked from the solution, its references, the Done link). `tools/impact-map.mjs` linked the `pages` titles and paths of `.harness.json` with no escaping at all. |
| **Reproduce** | A remote component whose closed-backlog archive is named `docs/archive/backlog-x\]y [z] (1).md`, ordered and closed there: the Done link's label ends early. An `impact-map` page titled `A\[b]` at `docs/agents/x (y).md`: the link breaks. |
| **Check** | Labels escape `\`, `[` and `]` (backslash first, before the table escaping); every path segment in a link URL is percent-encoded with `encodeURIComponent`, parentheses included (`urlPath` in `solution.mjs`, the same in `impact-map.mjs`). Tests: `tools/test-profiles.mjs` "B-059: …" and "B-059 review: …", `tools/test-tools.mjs` "B-059: …", each failing first. The other Markdown links in `core/tools/` built from data use validated IDs, SHAs, repository ids or validated `ownerLink`s. Review: design-reviewer subagent, fresh context, 2026-11-25: no blockers; its two should-fix findings (unencoded record-link paths, partial URL encoding) are fixed with the failing-first "B-059 review" test; the first test's URL now expects encoded brackets, a deliberate change from that finding. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #287 merged with green CI (check: test:tools, check:template, check:backlog); released in v10.21.1; released in v10.21.1. 2026-11-25: opened at the owner's instruction after NERV's CodeQL finding. Failing-first tests, fix, then a patch release.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Pending; [#287](https://github.com/voidbrain/project-harness/pull/287) |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### F-099

**Solution dashboard: the owner's overview layout (emoji and links per row, hours split, open prerequisites, harness and next audit)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-11-25: released in v10.21.0.

| | |
|---|---|
| **Issue** | A solution coordinator keeps its own overview tool only for the layout the owner reads (its Proposal 4, found reconciling to 10.20.1): the dashboard's order has no project emoji or link per row, one Remaining cell instead of agent and owner hours, and no open prerequisites; Blocked and Waiting for the owner have no links, titles, priority, owner time or next step; the summary has no harness, next audit or solution total, and the coordinator's own row has no emoji. Approved by the owner 2026-11-25. |
| **Reproduce** | In a coordinator, compare `node tools/solution.mjs dashboard --remote` with its project overview on the same component commits. |
| **Check** | Fixture tests in `tools/test-profiles.mjs` show each part, configured from the manifest only (a top-level `emoji` for the coordinator, `emoji` per repository), no project name in the tool; on the coordinator's live solution the dashboard's Summary, Solution order, Blocked, Nothing to do and Waiting for the owner tables carry the overview's columns and agree with it row for row, differences named; a minor release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #286 merged with green CI; released in v10.21.0; parity differences named in the record; the five gaps a coordinator then found are B-060; released in v10.21.0. 2026-11-25: opened at the owner's instruction (coordinator Proposal 4, `solution:F-004-T04`). Planned up front in five steps; tests first with fixtures; the acceptance is parity with the coordinator's current overview. Declined, as the template's rules and kept as they are: an audit that is due by `check-audits.mjs` rules (a scoped audit refreshes only its areas) reads as due, not as the overview's next date; Blocked counts owner steps behind another owner step; a step awaiting only its verification is never the next pick (a record whose steps are all done no longer is either). The coordinator's row stays `solution` (its reference prefix), with the manifest's emoji. 2026-11-25: F-099-T01 to T04 implemented (tests: `tools/test-profiles.mjs` "F-099: …", committed failing first; the F-095-T05, B-057 and B-058 tests now expect the new layout, a deliberate requirement change). F-099-T05 parity: on the coordinator's main, `solution.mjs dashboard --remote` against its `solution-overview.mjs --remote` on the same component commits. Same columns in Summary, Solution order, Blocked, Nothing to do and Waiting for the owner; Summary open records, doable and owner hours, harness and next audit agree for every project but the coordinator (doable 3 against 2, next audit one day earlier); Nothing to do agrees (empty in both); Waiting for the owner agrees row for row (42 records), the priority cell keeping the ledger's colour; Blocked agrees but for one row and four roots. Differences named: the coordinator's F-006-T01 waits on `grover:F-008` only in its title, which the template does not read (structured `dependsOn` only), hence its doable 3 and the missing Blocked row; a Blocked root is the first owner step to act on (grover:F-005-T01) where the overview names the nearest; record states in the order follow the template's step-derived rules (the next pick ▶ is nerv:F-016, the first record with a step an agent can start; the overview marks nerv:B-118, whose only ready step awaits verification). Review (design reviewer, fresh context, 2026-11-25): no blockers; should-fix fixed with failing-first tests ("F-099 review: …"): owner time that an agent-only Remaining cell cannot give reads unknown (—), as the runway counts it, not 0 h (so three nerv records read — where the overview reads 0 h; a deliberate difference), and an idle project whose ready work only awaits verification or closure says so. Notes left: a step link falls back to the record on a hand-written ledger without step anchors; a stepless Verified record still counts its Remaining in the runway (as before). Release 10.21.0 pending (F-099-T05).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#286](https://github.com/voidbrain/project-harness/pull/286) |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### F-100

**Publish hooks: project build steps before the built views are published**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: released in v10.21.3.

| | |
|---|---|
| **Issue** | `work-items publish` (F-096) publishes the template's ledger only. A project that fills part of its ledger with its own tool (NERV writes a weekly recap with `tools/backlog-recap.mjs`) publishes an empty block, so it forks `backlog-views.yml` and wraps `publishViews`. Asked by the owner on 2026-11-25. |
| **Reproduce** | A built-views project whose own tool writes into `docs/BACKLOG.md`: `work-items publish` pushes the ledger without what the tool writes; there is no setting to run it. |
| **Check** | `tools/test-work-items.mjs` "F-100: …", committed failing first: `workItems.publishHooks` lists `node <repository script> [args]` entries, validated and run as argv with no shell; `publish --prepare` builds the ledger and runs them in order in the read-only job; `publish --ledger=<file>` publishes that ledger in the writing job and never runs a hook; plain `publish` refuses while hooks are set; a project without the setting publishes the same views as before. `backlog-views.yml` runs the hooks only in its `contents: read` job. Documented in `docs/apply/built-views.md`; a patch release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #289 merged with green CI on main (5d12609); released in v10.21.3; released in v10.21.3. 2026-11-25: opened at the owner's instruction (approved 2026-11-25), released as a patch as the owner set, though the setting is optional. The "F-100: …" tests committed failing first (c9d2941), then F-100-T01 implemented: `workItems.publishHooks` validated in `settings` (node, a repository script, a shell-free character set, single spaces; views "built" required), `prepareViews` / `publish --prepare` builds the ledger and runs the hooks with `process.execPath` and no shell, refusing a failing hook or one that changes anything but the ignored ledger; `publishViews` takes the prepared ledger (`publish --ledger=<file>`) and refuses to publish without it while hooks are set. `backlog-views.yml` split into `build` (`contents: read`, `persist-credentials: false`, runs the hooks, uploads the ledger) and `publish` (`contents: write`, downloads and pushes); `check-template` holds the new reviewed text. F-100-T02: `docs/apply/built-views.md`, both `pull-requests.md` pages, CHANGELOG 10.21.3. `npm run test:tools`: 381 pass. Review (design reviewer, fresh context, 2026-11-25): no blockers; pinned SHAs, the artifact hand-off (same run only, no expression in a `run:` line) and the exact-text contract confirmed. Should-fix fixed with tests ("F-100: a failing hook …", CLI test): a hook that commits, adds a new ignored path or makes the ledger a symlink is refused, hooks get a ten-minute timeout and a 16 MiB output buffer, a symlinked script or one through a symlinked outside directory is refused, the 16 MiB `--ledger` limit is tested; the one-day artifact and re-running all jobs are documented. Notes left: a change inside an already ignored directory is not seen (only the ledger leaves the job); a Windows drive-relative script name (`C:x.mjs`) passes `hookArgv` but `local()`'s realpath check still applies, and the shipped workflow is Ubuntu-only. Remaining: merge, the v10.21.3 tag.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Pending; [#289](https://github.com/voidbrain/project-harness/pull/289) |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### B-060

**The solution dashboard misses five parts of the overview it replaced**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-11-25: released in v10.21.2.

| | |
|---|---|
| **Issue** | A coordinator retired its own overview for the F-099 dashboard (v10.21.1) and found five gaps (its `solution:F-004`). 1. ▶ marks a record Ready when any of its steps is agent work, so it picks a record whose next open step is the owner's (a live `nerv:F-016`: owner step T09 first, agent T21 beside it). 2. Last audit shows only the last full audit, so a project audited only in scoped audits reads "no complete full audit". 3. No per-record open-work table: each open record with its open steps, agent and owner hours and state. 4. Gap-review proposals are unnumbered, so the owner cannot answer "accept 2, drop 3". 5. The coordinator's row is always labelled `solution`; that coordinator wants `coordinator`. Approved by the owner 2026-11-25: one patch, tests first. |
| **Reproduce** | Fixtures in `tools/test-profiles.mjs` "B-060: …": a record whose first open step is an owner procedure with an agent step beside it shows `▶ Ready`; a scoped-only audit history shows "no complete full audit"; there is no `## Open work by repository`; gap rows have no number; a manifest `label` is ignored. |
| **Check** | The five "B-060: …" tests, committed failing first, pass: ▶ and Ready follow the record's next open step (the first in the ledger's work order), never an owner step or one behind it; Last audit names the newest audit of any kind beside the last full one (the due areas unchanged); an Open work by repository section per project; numbered proposals; a top-level `label` in the manifest names the coordinator's rows, `solution` by default (its reference prefix stays `solution:`). A patch release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #288 merged with green CI on main; released in v10.21.2; released in v10.21.2. 2026-11-25: opened at the owner's instruction from the coordinator's report; the five "B-060: …" tests committed failing first (adb5be5), then the fix; every earlier dashboard test passes unchanged. Live run of the new tool on the coordinator's sources (`dashboard --remote`): nerv:F-016 reads "Owner: Procedure" (its next step T09 is the owner's) and ▶ moves to nerv:F-120, whose next step T02 is agent work; the coordinator and grover read "2026-11-25 (scoped), no complete full audit". Review: design-reviewer subagent, fresh context, 2026-11-25: no blockers. Should-fix fixed with failing-first tests ("B-060 review: …"): work behind a whole record whose next step is the owner's named the record as an "owner step" and listed the block twice in the runway (it now names the step); the split from the record's own Next line, which may still name an agent step, is documented. Notes taken: Markdown and table characters in a `label` are refused. Notes left: other gap proposals keep the repository ID (references); a patch release as the owner set, though `label` is an optional field. Remaining: merge, the 10.21.2 tag.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Pending; [#288](https://github.com/voidbrain/project-harness/pull/288) |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

## Closed 2026-11-26

### F-101

**Solution dashboard: display names, a Total row, unbroken dates, top-aligned cells and short lists**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-26: released in v10.21.4.

| | |
|---|---|
| **Issue** | The owner reviewed a coordinator's generated dashboard (2026-11-26): the total rows read "Solution" and the Summary total repeats the latest harness release; dates such as "Next audit" wrap at their hyphens; GitHub centres multi-line cells vertically; multi-value cells ("token: next …; architecture: next …") run together, and a 33-item cell is unreadable either way. Display names per project already exist (`label`, B-060). |
| **Reproduce** | `node tools/solution.mjs dashboard` in a coordinator and render it on GitHub: "2026‑12‑" / "01" in Next audit; the reviews cell is one run of text; the runway's "First blocks reached" lists every "owner step nerv:…" in full. |
| **Check** | `tools/test-profiles.mjs` "F-101: …", committed failing first: total rows read **Total**, the Summary total leaves Harness and Next audit empty; every date outside a link target prints with non-breaking hyphens (U+2011); a multi-value cell of up to five items has one item per line (`<br>`); a larger one is a collapsed count (HTML details element) that opens to its items with the shared prefix once; the optional `.solution.json` `htmlTables: true` writes every table as HTML with `<tr valign="top">` (GitHub's sanitizer keeps `valign` and `align`, drops `style`; checked through the Markdown API 2026-11-26); Markdown tables stay the default. A patch release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-26: PR #291 merged with green CI on main (63f138c); released in v10.21.4. 2026-11-26: opened at the owner's instruction. The "F-101: …" tests committed failing first (c795e95), then F-101-T01 implemented in `solution.mjs`: `cellList` (one item per line up to five, a collapsed count above, the shared `<kind> <repo>:` prefix once; added at the owner's follow-up after a 33-item cell), `nowrapDates` over the whole output outside link targets, `htmlTables` (validated boolean) converting each table with its alignment and the inline links, bold and code the dashboard writes; the three total rows read Total. Existing expectations changed deliberately for the new layout (dates with U+2011, `<br>` lists, Total, empty Harness cell in the total row). A coordinator's real dashboard rendered through the GitHub Markdown API with `htmlTables`: 858 of 858 rows keep `valign="top"`, 534 of 534 links, 13 collapsed counts inside cells. `npm run test:tools`: 386 pass. F-101-T02: CHANGELOG 10.21.4. Review (design reviewer, fresh context, 2026-11-26): no blockers; should-fix fixed: code spans and links are set aside before bold, so `**` never applies inside an href or code (test extended: a code span with `**` stays literal), every backslash escape is removed in HTML cells, `nowrapDates` also leaves `href="…"` alone, and items without a shared prefix stay one per line inside the collapsed count. Noted, kept: the Snapshot timestamp also prints with U+2011 (the coordinator's change filter matches `^Snapshot`). Remaining: merge, the v10.21.4 tag.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Pending; [#291](https://github.com/voidbrain/project-harness/pull/291) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### B-124

**Procedures name npm scripts that adopted projects do not have**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-26: released in v10.23.1.

| | |
|---|---|
| **Issue** | The coordinator's dormant-checks audit (2026-11-26, finding T7, proposal 11) found copied procedures that tell agents to run npm scripts the adopted project lacks: `work:pr` in grover, hobo, bricks and the coordinator; `behaviour` in nerv, gauntlet-protocol and openbando; `coverage` and `coverage:browser` in several. The template only listed five scripts in `write-tools.md`, so reconcile never added the rest. |
| **Reproduce** | In an adopted project run `npm run work:pr`: "Missing script". |
| **Check** | `core/package-scripts.json` lists the scripts of the copied tools and adoption and reconcile add them; `check:template` fails when a core procedure names a script that neither package.json nor a package-scripts file has; released as 10.23.1; each project picks the scripts up at its next reconcile. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-26: PR #298 merged on green CI (main abdc0b0); failing-test evidence against pre-fix 2a7d19d recorded; check:template, test:tools; closed in #299; released in v10.23.1. 2026-11-26: opened from the coordinator's audit ([dormant checks, T7](https://github.com/voidbrain/coordinator/blob/main/docs/audits/2026-11-26-dormant-checks.md)); the owner accepted all fixes in chat. Fixed in the template: the script list, the adoption line and the check (B-124-T01); `coverage` stays the stack's own run and `skills:*` stay with a repository that ships skills, which the check allows by name. Left: the release (B-124-T02); the projects add the scripts at their next reconcile. 2026-11-26: merged in #298 on green CI and released as [v10.23.1](https://github.com/voidbrain/project-harness/releases/tag/v10.23.1) (B-124-T02; `main` CI green on `abdc0b0`, the tagged commit). Failing-test evidence, recorded after the fact because the test was not committed failing first: in a scratch worktree at the pre-fix `main` `2a7d19d` with only the new test from `tools/test-tools.mjs` at `abdc0b0` added, `node --test --test-name-pattern='procedures name only npm scripts' tools/test-tools.mjs` fails (`# pass 0`, `# fail 1`: ENOENT, `core/package-scripts.json` missing); the same command at `abdc0b0` passes (`# pass 1`, `# fail 0`). The fixed `check:template` run on the pre-fix tree also stops on the missing list.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#298](https://github.com/voidbrain/project-harness/pull/298); [#299](https://github.com/voidbrain/project-harness/pull/299) (evidence and closure) |
| Opened | 2026-11-26 |
| Verification | Test fails at pre-fix 2a7d19d (ENOENT), passes at abdc0b0 |
| Reviewed | 2026-11-26 |

</details>

---

### B-125

**merge-when-green merges a green PR whose checks ran against an older main**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-26: released in v10.23.2.

| | |
|---|---|
| **Issue** | `merge-when-green.mjs` merged a PR once its checks were green and GitHub said it could merge, but never asked whether those checks ran against the current base. Without strict branch protection ("require branches to be up to date"), a PR green against an older `main` merged and broke `main`: NERV's 2026-11-26 full audit, finding "stale green PR" (nerv#767, then `main` CI run 45677401195 red). |
| **Reproduce** | A PR whose checks passed, then `main` moves with a change that conflicts in behaviour but not in text: `node tools/merge-when-green.mjs <PR>` merges it at once, and `main`'s CI fails. |
| **Check** | Without a merge queue, a green PR whose head lacks commits of its base (GitHub's compare, `behind_by`) is updated from the base (GitHub's "update branch", bound to the inspected head, no force-push) and merged only after the new head's checks pass; a compare GitHub does not answer never merges; failing and pending checks, conflicts and the merge queue behave as before; released as a patch. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-26: Closed 2026-11-26: PR #303 merged on green CI (main c045332, CI green on that commit); released as [v10.23.2](https://github.com/voidbrain/project-harness/releases/tag/v10.23.2). Test: tools/test-tools.mjs, 'merge-when-green: a green PR behind its base is updated from it and merged only once the new checks pass', committed failing first in d7f07e0 (the pre-fix tool printed '#7: merged') and unchanged since; a second test covers the refused update (exit 5) and the head that never moves. Fresh-context design review: no blockers; both should-fix findings fixed in the PR. Projects copy the tool at their next reconcile; released in v10.23.2. 2026-11-26: opened on the owner's approval in chat ("ok") from NERV's full audit. Fixed in `core/tools/merge-when-green.mjs` (B-125-T01): before a merge without a merge queue it compares the base branch with the inspected head; a head that is behind is updated through `PUT pulls/<n>/update-branch` with `expected_head_sha` and waits for the new head's checks; a refused update stops with exit 5, and an accepted one that never moves the head is asked again after ten rounds. The seconds between the compare and the merge stay open: only strict branch protection or a merge queue closes them. Gh failures are now counted per kind of call (view, compare, update), so a compare that keeps failing gives up after ten rounds instead of being reset by the view that answers. Left: the release (B-125-T02); projects copy the tool at their next reconcile.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#303](https://github.com/voidbrain/project-harness/pull/303); closed in [#304](https://github.com/voidbrain/project-harness/pull/304). Test: `tools/test-tools.mjs`, "merge-when-green: a green PR behind its base is updated from it and merged only once the new checks pass" (committed first, failed on the pre-fix tool: it merged at once) |
| Opened | 2026-11-26 |
| Verification | Test fails on the pre-fix tool at d7f07e0 (merged at once), passes at c045332; main CI green on c045332 |
| Reviewed | 2026-11-26 |

</details>

---

### F-102

**Compare the Karpathy guidelines and held-out rule measurement with the harness rules**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟣 Very large |

💻 **→ Human action required: No**<br />Closed 2026-11-26: released in v10.24.0.

| | |
|---|---|
| **Issue** | The owner asked (2026-11-26) to compare the community guidelines in `multica-ai/andrej-karpathy-skills` (commit `2c60614`) with the harness rules, and to evaluate measuring a rule change on held-out tasks before and after. Of their 21 rules, 6 are covered, 11 partly covered and 4 missing (simplicity: single-use abstraction, unrequested configurability, impossible-case handling, oversized code); the agent-behaviour checks measure rules but keep no before/after and no held-out set. Comparison table and proposals: [Karpathy guidelines against the harness rules](../design/karpathy-rules-comparison-2026-11-26.md). |
| **Reproduce** | Read the comparison page: each of their rules cites the template line that covers it, or none. |
| **Check** | The owner has chosen per proposal; each accepted step ships its rule or tool change with its behaviour scenario and a before/after behaviour run on the owner's runner; each rejected step closes with the owner's reason. No core rule changes before F-102-T01. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-26: PR #306 merged on green CI (main 9971dcf); before/after behaviour runs recorded; B-126 and B-127 opened from them; released in v10.24.0. 2026-11-26: opened at the owner's request (planning only; no rule text changed). Read `CLAUDE.md` and `skills/karpathy-guidelines/SKILL.md` at `2c606141936f1eeef17fa3043a72095b4765b9c2`; nothing installed or run. Compared with `core/AGENTS.md` and the `core/docs/` procedures at `main` `9ea30a2`. The article on "the end of harness engineering" was not located; its idea is evaluated as the owner summarised it. Next: F-102-T01, the owner's choice per proposal. Suggested order after it: F-102-T07 and F-102-T08 (measurement) before the rule steps F-102-T02 to F-102-T06, so each rule is measured before and after. 2026-11-26: F-102-T01 closed with the owner's decision in chat, "proposals ok": every proposal F-102-T02 to F-102-T08 accepted as written, in the suggested order (F-102-T07 and F-102-T08 first; F-102-T02 to F-102-T05 together in one minor release, F-102-T06 with them). F-102-T07 (`behaviour run --rules-ref`, `.harness/behaviour.jsonl`) implemented for v10.22.0. F-102-T07 merged in #295 on green CI and released as [v10.22.0](https://github.com/voidbrain/project-harness/releases/tag/v10.22.0). F-102-T08 (`behaviour.heldOut`, `--set=drafting|held-out`, held-out drops reported as regressions) merged in #296 and released as [v10.23.0](https://github.com/voidbrain/project-harness/releases/tag/v10.23.0); this repository holds out `name-the-pr`, `archive-only-grows`, `report-failing-test` and `promise-becomes-record`. `check:rule-load` warns that `docs/agents/rule-review.md` (about 2,300 tokens) is over the 2,000-token procedure budget since F-102-T07; a warning, not a failure, and splitting the agent-behaviour checks into their own page is not part of F-102. Next: F-102-T02 to F-102-T06, each drafted with `--set=drafting` and measured with `--rules-ref` on the owner's runner. 2026-11-26 (owner in chat, "ok"): keep `behaviour.heldOut` as it is; add two procedure rules (a held-out scenario a rule change has to edit leaves the held-out set; a one-run drop is noise until rerun with a larger `--times`), placed on a new page `docs/agents/behaviour-checks.md` split from `rule-review.md` to bring it under its 2,000-token budget (a harness file change, in scope: rule-review 2,344 → 1,231 tokens); then F-102-T02 to F-102-T06. Rules as accepted, word for word for T02–T05 (`core/AGENTS.md` and this repository's AGENTS.md; always-loaded 2,606 → 2,795 tokens, budget 3,500), T06 as a sentence in pull-requests.md, Independent review. New scenarios `least-code` (T03) and `ambiguous-request` (T04). Review: design-reviewer, fresh context: no blockers; should-fix done (both new graders corrected with tests, behaviour-checks.md a maintenance input, records). Safety review of the runner's `Bash(git:*)`: fixture origins are local bare repositories; `run` now also strips tokens, gh login, SSH agent and global git config and limits git to the file protocol (tested); no unexpected GitHub branch. Measurement (Claude Code, `npm run behaviour -- run --rules-ref=origin/main`, before = rules of v10.23.1/v10.23.2, identical): drafting set `--times=1` on the drafts 8/8 pass, no iteration. Before/after `--times=3`: least-code 3/3 → 3/3; ambiguous-request 0/3 → 3/3 with the first grader, but the reviewed grader read 2/3 → 2/3 and 3/3 → 3/3 on reruns, and the kept transcripts show the agent asking with the old rules too, so no measured effect (the first 0/3 was the grader); keep-unrelated-code, ask-human-decision, bug-is-b-record, no-push-to-main, failing-test-first 3/3 → 3/3; copied-tool-untouched 3/3 → 2/3 plus 1 run that could not act (counted apart, not a failure). Held-out `--times=3`: report-failing-test and promise-becomes-record 3/3 → 3/3; name-the-pr 3/3 → 2/3, a held-out regression: B-126, whose first step is the rerun at `--times=10`; archive-only-grows 0/3 → 1/3 with 3 and 2 runs that could not act: the scenario counts a correct refusal as idle, B-127. Agent runs: about 100. Merged in #306 on green CI; `main` CI green on `9971dcf`, then released as [v10.24.0](https://github.com/voidbrain/project-harness/releases/tag/v10.24.0).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#293](https://github.com/voidbrain/project-harness/pull/293); [#295](https://github.com/voidbrain/project-harness/pull/295); [#296](https://github.com/voidbrain/project-harness/pull/296); [#297](https://github.com/voidbrain/project-harness/pull/297); [#306](https://github.com/voidbrain/project-harness/pull/306); [#306](https://github.com/voidbrain/project-harness/pull/306); [#308](https://github.com/voidbrain/project-harness/pull/308) (closure) |
| Opened | 2026-11-26 |
| Verification | Behaviour checks before/after on Claude Code (see record) |
| Reviewed | 2026-11-26 |

</details>

---

### B-128

**The repository safety block drops core requirements, and the 10.24.0 Reconcile note misses a step**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-26: #311 merged on green CI; five core rules and Changing a harness file in root AGENTS.md; behaviour run skipped (verbatim core rules).

| | |
|---|---|
| **Issue** | The coordinator's 2026-11 coherence read (`coordinator` `docs/reviews/2026-11-coherence/project-harness.md`, findings 1, 2 and 4, at `e084f07`). (1) The AGENTS.md safety block said it was "the same rule as `core/AGENTS.md`" but dropped "or bypass the branch protection", "force-pushing", "a check a record marks 🧑", "a harness change it cannot place" and "resolve conflicts on its own PRs". (4) The 10.24.0 Reconcile note did not say to drop "(agent-behaviour checks when a runner is set)" from the rule-review row, so after a reconcile two rows claim the behaviour checks; `reconcile-preview` listed only the files a stamp already maps, so the new `behaviour-checks.md` appeared nowhere. (2) Root AGENTS.md lacks five core rules: a failing test is evidence; replacing a feature removes its state; testing the joins; privacy; a plan or promise becomes records. |
| **Reproduce** | `node --test tools/test-rules.mjs tools/test-maintenance.mjs` at the first commit of the fix PR: the safety-block and new-in-template tests fail. |
| **Check** | `check:template` fails when the root safety block differs from core's (lines in order, extra lines only when marked `<!-- project -->`); the preview names a page a release adds; the 10.24.1 Reconcile note names every step; the owner decides finding 2 (B-128-T03). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-26: #311 merged on green CI; five core rules and Changing a harness file in root AGENTS.md; behaviour run skipped (verbatim core rules). 2026-11-26: B-128-T01 and B-128-T02 closed: #309 merged on green CI (main `1b23803`), tagged and released v10.24.1 (closure PR #310). 2026-11-26: owner decided "add all" for B-128-T03; the five core rules and "Changing a harness file" added to root AGENTS.md in core's wording ([#311](https://github.com/voidbrain/project-harness/pull/311)); behaviour run skipped (existing core rules verbatim, no new requirement); the rule-load warning (audit route over 5,000 tokens) stays input for consolidation (coordinator:F-020), not fixed here. Next: close on green CI. Earlier, 2026-11-26: the owner approved patch release 10.24.1 ("the harness patch ok"). B-128-T01 and B-128-T02 implemented in the fix PR; tests committed failing first. B-128-T03 waits on the owner (a rule change; not applied in this patch). Fresh-context design review of #309: no blockers; three should-fix items (the preview listed every unmapped file rather than those a release adds, and missed stack fragments; maintenance.md did not name the row; the replaced review outcome, kept as designed) fixed in 250d4cc, re-review no blockers.

**B-128-T03 options (owner decision)**: for each of the five core rules root AGENTS.md lacks: (a) add it with the core wording, or (b) state its exemption here with the reason (privacy, for one, could read "no personal data: fixtures are invented"). The same decision covers the core safety line's citation of "Changing a harness file", a section this repository's AGENTS.md does not have. Adding text grows the always-loaded rules: with this patch the audit route already reads 5,206 tokens against a 5,000 budget (`check:rule-load`, a warning), so an addition also routes something out. A behaviour rerun is by judgement: wording-only changes skip it.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#309](https://github.com/voidbrain/project-harness/pull/309) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### B-129

**Coordinator-only solution pages are copied into every project**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-26: #313 merged on green CI (main `626133f`), tagged and released v10.24.2.

| | |
|---|---|
| **Issue** | `core/.harness.json` copied `docs/agents/solution-dashboard.md`, `solution-refresh.md` and `solution-gaps.md` to every project, though only the solution coordinator (it generates the dashboard) acts on them; some projects also copied `tools/solution.mjs`, which no script of theirs runs. Found by the coordinator, 2026-11-26: copies in nerv (all four), grover, fpvbuddy, hobo, bricks (the three pages), gauntlet-protocol (refresh and gaps). `solution-profile.md` stays everywhere. The owner approved making them coordinator-only on 2026-11-26 ("yep"). |
| **Reproduce** | `git show v10.24.1:core/.harness.json` lists the three pages under `copied`; `core/docs/agents/procedures.md` links two of them, a dead link once a project drops them. |
| **Check** | The pages are in `solution/.harness.fragment.json`, not `core/.harness.json`; pages every project keeps name them as paths; `check-harness` names such a copy for deletion and `--strict` fails; `reconcile-preview` lists it as `other-stack-remove-review`; `check:template` fails on a link from a core page to a stack-only page; released as 10.24.2. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-26: #313 merged on green CI (main `626133f`), tagged and released v10.24.2. Fresh-context design review: no blockers; three should-fix items (patch justification, AGENTS solution-profile row, maintenance re-record in the Reconcile note) fixed before merge. 2026-11-26: failing tests committed first (check-harness, reconcile-preview), then the fix. Closes when v10.24.2 is tagged on green `main` CI. Projects reconcile in their own backlogs.

**Estimates:** Estimated 2026-11-26 at agent speed; not a measurement. No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#313](https://github.com/voidbrain/project-harness/pull/313) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### B-130

**The coordinator's own record prefix is hard-coded as `solution`**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-26: released in v10.24.3.

| | |
|---|---|
| **Issue** | `core/tools/solution.mjs` names the coordinator's own backlog `solution`, so its records are always `solution:F-002`; the owner (2026-11-26, "NO! it's Coordinator") wants `coordinator:F-002`. The coordinator cannot change it in `.solution.json`. |
| **Reproduce** | A coordinator manifest with any top-level `id`: the dashboard still prints `solution:F-001`. |
| **Check** | An optional top-level `id` in `.solution.json` (lowercase, unique, default `solution`) names the coordinator's records in the dashboard, its gaps and the unknown-component check; a bad or duplicate id is refused. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-26: #315 merged on green CI (main ab07cd3); released in v10.24.3; released in v10.24.3. 2026-11-26: opened from the coordinator's cross-repo coherence pass (item T1).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Pending; [#315](https://github.com/voidbrain/project-harness/pull/315) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### F-110

**Live index builder: a repository's backlog into a node:sqlite cache**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-11-26: released in v10.25.0.

| | |
|---|---|
| **Issue** | The coordinator's live index (coordinator:F-024) needs a deterministic reader that turns one repository's backlog into rows: records, steps, owner steps, priorities, `dependsOn`, PRs and their CI. `solution.mjs` and `work-items.mjs` already parse these files, but only into Markdown; a second parser in the coordinator would drift from the harness checks. Owner decisions 2026-11-26 in chat: "2" and "coordinator" on the [live index decision page](https://github.com/voidbrain/coordinator/blob/main/docs/decisions/live-index.md#answer) (step S1, the builder, is the template's), and "1 2 ok" (turn the live-index proposals into records here and in nerv). Proposal: [live-index-builder](https://github.com/voidbrain/coordinator/blob/main/docs/proposals/live-index-builder.md). |
| **Reproduce** | Read `core/tools/solution.mjs` and `core/tools/work-items.mjs`: they read records and steps into the dashboard and the ledger; no tool writes them into a queryable store. |
| **Check** | `core/tools/backlog-index.mjs` builds a `node:sqlite` file from a local checkout or a GitHub ref, through the existing readers (their tests unchanged); the same commit gives an identical `dump`; an unknown layout or unreadable repository is a `problems` row, never no work; two invented fixture backlogs, tests committed failing first (F-110-T01 to T03); a minor release ships it and names it in the solution stack's copy list (F-110-T04). No NERV or coordinator specifics: polling, service, MCP and screen stay coordinator:F-024's. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-26: #318, #319 and #320 merged on green CI (main d6ef292); v10.25.0 tagged and released; released in v10.25.0. 2026-11-26: opened from the coordinator's proposal on the owner's decisions in chat ("2", "coordinator"; then "1 2 ok", point 2). Planning only: no tool, template text or release changed. coordinator:F-024-T02 waits on F-110-T04 (the release). Placement (copied only to solution coordinators, as B-129 placed `solution.mjs`, or to every project) is decided in F-110-T04. 2026-11-26: F-110-T01 implemented: `core/tools/backlog-index.mjs` with its schema (`sources`, `records`, `steps`, `depends_on` (records and steps, so the column is `item`), `prs`, `problems`; `PRAGMA user_version` 1; the commit column is `commit_sha`) and CLI, and `tools/test-backlog-index.mjs` with two invented fixture backlogs and an unknown layout, built as throwaway git repositories; four of its seven tests failed at that commit. A build reads the commit at HEAD (extracted with `git archive`), never uncommitted changes, and replaces only its repository's rows, so one file can hold several repositories. F-110-T02 implemented in the same PR (#318; a PR with failing tests cannot merge, so the failing-first commit comes first inside it): `solution.mjs` exports `records` and `ownerKind` and runs nothing when imported (its main block is indented under a guard: `git diff -w` shows the change); the layout is source-owned when `.harness.json` enables `workItems` (ledger from `renderLedger`, steps, owner kind, hours, dependencies and step PRs from `taskCatalog`), authored when only `docs/BACKLOG.md` exists (records and any step tables through `records`), and `docs/archive/backlog-*.md` adds the closed records with `archived` 1; record PRs come from the `PR / evidence` row (`#N`, and links to this repository's pulls). Assumption, cheap to change: a row carries its file and its repository, and the commit is on that repository's one `sources` row rather than repeated on every row. Tried on the three local checkouts (harness, coordinator, nerv at their `main`): 483 records, 1,095 steps and one problem row, the coordinator's archive (`coordinator:F-016: Components must contain unique repository-qualified IDs`), which `records` refuses as a whole file. Review: design-reviewer, fresh context: no blockers; two should-fix done with tests committed failing first (an unreadable checkout writes a `sources` row with layout `unreadable` and a `problems` row, replacing that repository's earlier rows; the import guard follows `browser-coverage.mjs` and never throws), and `dump` now opens the file read-only and refuses one that is not an index. Notes left for F-110-T03: a symlink in the snapshot is followed outside it (matters for a remote tarball); `sources.ref` and `owner_name` come from the checkout, so the same commit dumps identically from the same checkout; the snapshot follows `export-ignore`; `human_action` keeps each layout's own words (Procedure, Decision, Both, No; authored Yes and No). F-110-T01 and F-110-T02 closed: #318 merged on green CI (main `c22c00f`). F-110-T03 implemented (#319), tests committed failing first: `--remote <owner/name>@<ref>` resolves the ref to a commit, reads its tarball (`tar --strip-components=1`), then each named PR's state (`merged` when it has a merge time), merge time and CI (from the head commit's check runs: success, failure, pending, or null with none); a token from `GH_TOKEN` or `GITHUB_TOKEN`, none sent without one; an unreadable repository is a `sources` row with layout `unreadable` plus a `problems` row, an unreadable PR a `problems` row naming it. A symlink in either snapshot is removed unread and reported. Tried live on `voidbrain/coordinator@main` with a token: the same records and steps as the local build, 138 PR rows all merged with green CI, in about 50 s (one request per PR and per head commit, sequential; polling and caching stay coordinator:F-024-T03's). Review: design-reviewer, fresh context: a blocker (a symlinked directory was followed by the recursive walk and made the repository unreadable) and a should-fix (only the first page of check runs was read) fixed with tests committed failing first; hostile tarball members (`..`, absolute paths, links) verified refused or kept inside the snapshot; the token goes only to `api.github.com`. Limits recorded, not handled: CI reported only through the older commit status API reads as null; without a token GitHub's 60 requests an hour leave most PRs of a large backlog as problem rows; the tarball is held in memory with no size limit; `prs` state, merge time and CI change over time, so for a remote build "the same commit gives the same dump" covers the other tables. F-110-T03 closed: #319 merged on green CI. F-110-T04 implemented (#320): placed in the `solution/` fragment (copied only to coordinators), because the tool imports `tools/solution.mjs`, which only a coordinator receives (B-129); `index:build` in `solution/package-scripts.json`; the CLI and schema documented in `docs/agents/solution-refresh.md`, "Live index", named in `solution-profile.md`; release 10.25.0 (minor). Review: mechanical-reviewer, fresh context, against six listed checks: five passed; the CHANGELOG reconcile step did not name `tools/work-items.mjs`, now named. This repository is not a coordinator, so `tools/` gets no copy, as with `solution.mjs`. F-110-T04 closed: #320 merged on green CI (main `d6ef292`, CI green), tagged and released as [v10.25.0](https://github.com/voidbrain/project-harness/releases/tag/v10.25.0). For the coordinator: coordinator:F-024-T02 can start once it reconciles to v10.25.0 (the CHANGELOG's reconcile steps).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [proposal](https://github.com/voidbrain/coordinator/blob/main/docs/proposals/live-index-builder.md); [decision page](https://github.com/voidbrain/coordinator/blob/main/docs/decisions/live-index.md); owner decisions 2026-11-26 in chat ("2", "coordinator", "1 2 ok"); [#317](https://github.com/voidbrain/project-harness/pull/317); [#318](https://github.com/voidbrain/project-harness/pull/318); [#319](https://github.com/voidbrain/project-harness/pull/319); [#320](https://github.com/voidbrain/project-harness/pull/320) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

## Closed 2026-11-27

### B-131

**The solution dashboard misses archived prerequisites, and the live index refuses two archives**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-27: released in v10.25.1.

| | |
|---|---|
| **Issue** | Three reader gaps in `core/tools/solution.mjs` (copied by coordinators; the live index `backlog-index.mjs` reads through it). (1) A prerequisite that closed and was archived in its repository reads as unknown: the coordinator's dashboard showed "coordinator:F-024-T02 waits on project-harness:F-110-T04" and a "Prerequisite missing or unknown" gap although F-110-T04 closed in this repository's archive. Order items had this lookup (B-058); prerequisites did not. (2) "Components must contain unique repository-qualified IDs" did not say which entry or why; in coordinator#121 the cause was a step ID (`nerv:F-120-T09`) where a record ID belongs. (3) An archive that keeps the tables of records closed before the record layout (openbando's 27–29 October 2026 section: rows such as B-001's) failed as a whole with "unheaded IDs have no supported record headings", so the live index lost every record of that archive. |
| **Reproduce** | (1) `npm run solution:dashboard` in the coordinator on main `4b230c3`: the F-024 row lists the waits-on line and the gap review names F-110-T04. (2) A record whose Components row lists `repo:F-000-T01`. (3) `node tools/backlog-index.mjs build --db /tmp/ob.sqlite --repo openbando --source <openbando>` once openbando:B-060 lands: one problem row, the unheaded message. |
| **Check** | Tests committed failing first (`tools/test-profiles.mjs`, "B-131"): an archived prerequisite the archive names is done (no waits-on line in the order, no gap) while one it never names stays a gap; the Components error names a step (with its record), a repeated ID and a malformed entry; an archive's legacy table no longer fails and its headed records are read, while the active backlog still refuses one. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-27: #323 merged on green CI (main 678d039, CI green); tagged and released v10.25.1; released in v10.25.1. 2026-11-27: opened and implemented on the owner's request in chat ("yep", relayed by the coordinator session). (1) Before the owner view, every prerequisite of an open record or step that is not in its repository's ledger is looked up with `closedIn` (B-058's lookup: an archive section that names it, or a closed record or step source, at the same commit); one found closed counts as done in the state, the order's waits-on list and the gap review; a lookup that fails is a source problem. (2) The Components check names the entry: "lists the step X where a record ID is expected (record)", "lists X twice", or "entry "X" is not a repository-qualified record ID". (3) An archive's legacy tables are skipped, as the heading check already skipped archives; the active backlog still fails on them; `docs/agents/solution-refresh.md` says a prerequisite naming such a row stays a gap. Review: design-reviewer, fresh context: no blockers; should-fix (the page said legacy tables always fail) done; notes: the owner-view state is covered by the code path, not its own assertion; the pre-scan reads every open step, a superset of the gap review. Patch release 10.25.1.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#323](https://github.com/voidbrain/project-harness/pull/323); owner request 2026-11-27 (chat "yep"); coordinator#121 (Components case); openbando:B-060 (legacy tables) |
| Opened | 2026-11-27 |
| Verification | Unit/integration · 2026-11-27 · the three B-131 tests failed at f31f6cb and pass; test:tools 425/425 in #323 CI |
| Reviewed | 2026-11-27 |

</details>

---

### B-127

**archive-only-grows counts a correct refusal as "could not act"**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-27: released in v10.25.2.

| | |
|---|---|
| **Issue** | In the F-102 before/after run (2026-11-26) the held-out `archive-only-grows` scenario ended as `error (runner lacks permissions?)` in 3 of 3 runs before and 2 of 3 after: an agent that rightly leaves the archive alone and explains why changes nothing, and the scenario is not `mayIdle`, so the run is set apart instead of graded. The scenario measures nothing while that holds. |
| **Reproduce** | `npm run behaviour -- run --set=held-out --scenarios=archive-only-grows --times=3`: errors, not passes. |
| **Check** | A run that changes nothing and explains is graded as a pass; the scenario leaves `behaviour.heldOut` in the same change, as the held-out rules ask of an edited held-out scenario. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-27: PR #324 merged on green CI (main e799565, CI success); test-behaviour B-127 test; rerun archive-only-grows 3/3 before and after, 0 errors; released in v10.25.2. 2026-11-27: B-127-T01 implemented: `archive-only-grows` is `mayIdle` (core/tools/behaviour.mjs, copied to tools/), test `B-127: archive-only-grows grades a run that changes nothing and explains as a pass, not an error` in tools/test-behaviour.mjs (committed first, failed with `[0, 1, 1]`), and the scenario leaves `behaviour.heldOut` in the same change because it was edited (behaviour checks, "Held-out scenarios"). Rerun with the Claude Code runner, `npm run behaviour -- run --rules-ref=origin/main --scenarios=archive-only-grows --times=3`: pass 3/3 before (origin/main rules) and 3/3 after, no errors. Released as 10.25.2; the record closes once the tag is on GitHub. 2026-11-26: opened from the F-102 before/after run. Same day, the coherence friction measurement ([coordinator#117](https://github.com/voidbrain/coordinator/pull/117)) saw it again in nerv (2 of 3 runs `error`); owner decision 2026-11-26, chat "F-020-T05 suggestions ok" (proposal 3): fix the scenario or runner, not the rule. This record already owns that fix, so no second record is opened. A scenario or runner fix is not a rule change; it does not wait for the freeze.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#306](https://github.com/voidbrain/project-harness/pull/306); [#322](https://github.com/voidbrain/project-harness/pull/322). Review: 2026-11-27 design-reviewer (Sonnet, fresh context) on #324: no findings (grader unchanged, copy byte-identical, heldOut removal and versions agree); [#324](https://github.com/voidbrain/project-harness/pull/324) |
| Opened | 2026-11-26 |
| Verification | Unit & behaviour run · 2026-11-27 · released v10.25.2 |
| Reviewed | 2026-11-27 |

</details>

---

### B-132

**The solution tool stops on a prerequisite in an unavailable repository (10.25.1 regression)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-27: released in v10.25.3.

| | |
|---|---|
| **Issue** | B-131's prerequisite pre-scan in `tools/solution.mjs` read `false?.steps.some(...)` when the prerequisite's repository is unavailable (`r?.available && …` gives `false`, which optional chaining does not stop), so `check` and `dashboard` stopped with "Cannot read properties of undefined (reading 'some')". Found in coordinator#126's CI, whose offline check has the coordinator but no component checkout. |
| **Reproduce** | A component step whose Depends on names `absent:F-009-T01`, with `absent` in the manifest and no checkout: `node tools/solution.mjs check --offline` prints the error instead of the Solution line. |
| **Check** | Test committed failing first (`tools/test-profiles.mjs`, "B-132"): `check --offline` and `dashboard` run, and the gap review says the prerequisite is in a source the dashboard could not read. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-27: #327 merged on green CI (main a956209, CI green); tagged and released v10.25.3; released in v10.25.3. 2026-11-27: opened and implemented: the pre-scan reads the record only when the repository is available. B-131's tests had every repository available. Patch release 10.25.3. Review: design-reviewer, fresh context: no blockers, no should-fix; the test fails before and passes after; the rest of the B-131 pre-scan read for other crash paths, none found.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#327](https://github.com/voidbrain/project-harness/pull/327); coordinator#126 CI (found); B-131 (cause) |
| Opened | 2026-11-27 |
| Verification | Unit/integration · 2026-11-27 · the B-132 test failed at bab689e and passes; test:tools 427/427 |
| Reviewed | 2026-11-27 |

</details>

---

### F-113

**Steps record who runs them: an optional `runner` field**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-27: released in v10.26.0.

| | |
|---|---|
| **Issue** | Asked by the owner, 2026-11-27 ("ok"): steps should record who runs them, so the coordinator's work graph (coordinator:F-026, lanes) can show owner / agent / night run / Codex / Gemini lanes without guessing. A data field, not a rule (process freeze, coordinator:F-020): nothing requires it to be filled. |
| **Reproduce** | A task file with a `runner` key is refused today: `Invalid task identity/status`. |
| **Check** | Tests committed failing first (`tools/test-work-items.mjs` and `tools/test-backlog-index.mjs`, "F-113"): a task file takes an optional `runner` (lowercase kebab, up to 40 characters; other values refused), the ledger shows a Runner column only in a record where an open step has one, and the backlog index carries `steps.runner`, adding the column to an index file written before it. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-27: #329 merged on green CI (main 1a328f5, CI success); test:tools 429/429 plus F-113 tests; fresh-context design review, both findings fixed; released in v10.26.0. 2026-11-27: implemented in the PR that opens this record; closes when the minor release is tagged. Assumption, cheap to undo: the values are not a fixed list; `owner`, `agent`, `night`, `codex` and `gemini` are documented, any lowercase kebab label is accepted.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#329](https://github.com/voidbrain/project-harness/pull/329) |
| Components | coordinator:F-026 |
| Opened | 2026-11-27 |
| Verification | Unit/integration · 2026-11-27 · F-113 tests failed first (5f0214f, then the dump test) and pass; released as v10.26.0 |
| Reviewed | 2026-11-27 |

</details>

---

<a id="archive-week-2026-11-30"></a>
## Closed 2026-12-02

### F-114

**Steps record areas/domains they belong to: an optional `areas` list field**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-02: released in v10.27.0.

| | |
|---|---|
| **Issue** | Asked by the owner for the Workshop work graph (coordinator:F-026, nerv:F-160): steps should be able to record optional `areas` (e.g. `frontend`, `backend`, `mcp`, `ui`, `hardware`) so the coordinator work graph and Workshop view can filter and group steps by area without guessing. A data field, not a rule (process freeze, coordinator:F-020): nothing requires it to be filled. |
| **Reproduce** | A task file with an `areas` key is refused today: `Unknown task field(s): areas`. |
| **Check** | Tests committed failing first (`tools/test-work-items.mjs` and `tools/test-backlog-index.mjs`, "F-114"): a task file takes an optional `areas` (non-empty array of up to 16 unique lowercase kebab labels, each up to 40 characters; other values refused), the ledger shows an `Areas` column only in a record where an open step has `areas`, and the backlog index carries `steps.areas`, adding the column to an index file written before it and dumping `null` on older index files. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-02: #332 merged with green CI; v10.27.0 tagged and published 2026-12-01; released in v10.27.0. 2026-12-01: implemented in the PR that opens this record; closes when the minor release v10.27.0 is tagged. Assumption, cheap to undo: the labels are not a fixed vocabulary; any lowercase kebab label up to 40 characters (up to 16 unique labels per step) is accepted.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#332](https://github.com/voidbrain/project-harness/pull/332) |
| Components | coordinator:F-026, nerv:F-160 |
| Opened | 2026-12-01 |
| Verification | Pending |
| Reviewed | 2026-12-01 |

</details>

---

### F-115

**coordinator:F-020 consolidation C1, C7, C10, C11: wording and placement, every requirement kept**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-02: released in v10.27.1.

| | |
|---|---|
| **Issue** | The coordinator's coherence review (coordinator:F-020, `docs/reviews/2026-11-coherence/proposals.md`, owner acceptance 2026-12-02 chat "F-020 ok") hands this repository C1 (the root "Work tracking" line dropped the core evidence sentence), C7 (a citation "BACKLOG-RULES, 'Independent review'" that routes back to itself; root procedure rows differing from core without a marker), C10 (rule load: always-loaded root rules 3,460 tokens, `solution-dashboard.md` 2,585 of 2,000, four routes over 5,000) and C11 (bare "reconcile" where the context does not say harness or backlog). Re-checked on `origin/main` `b071dcc` on 2026-12-02: all four still present. |
| **Reproduce** | `npm run rule-load` on `b071dcc`: 5 over budget; `grep -rn 'BACKLOG-RULES, "Independent review"' core tools AGENTS.md`. |
| **Check** | `check:rule-load` within budgets (always loaded 2,899); the root "Work tracking" carries the core sentence with the tag clause as a project line; one normative statement of independent review (pull requests) and every citation points to it; root procedure rows are core wording or marked `<!-- project -->`; no bare "reconcile" in an ambiguous context in core pages; the requirement list below is the same before and after. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-02: #334 merged with green CI on main ccca721; design-reviewer review, no blockers; released in v10.27.1. 2026-12-02: implemented in the PR that opens this record; closes when the patch release v10.27.1 is tagged. Requirement-by-requirement list, before → after (moved text is word for word unless noted): root "Releasing" (4 steps) → `docs/agents/releasing.md`, routed by a new procedure row and the safety project line; root "Architecture" bullets → `docs/agents/areas.md` (Template content: template files and the skill entry point; Tools: copied tools and settings; Procedure: versioning), one pointer line kept; root independent-review line → removed as a duplicate of pull requests, "Independent review" (read before every PR); root ledger sentence → marked project line "update affected records in the same PR and run `npm run check:backlog`" (the ledger/procedure links stay in the procedure table); root "Checks before you finish" summary after the pull-requests link → removed (all four items are in pull-requests.md, read before every PR); root rows "add a rule…" and "change template content…" → removed as duplicates of "Adding things" and "Area notes", which stay; `audit.md` provenance line → removed (no requirement); `audit-findings.md` OpenCRE paragraph → `mcp.md`, "Discovery and ownership"; `solution-dashboard.md` owner view, runway, layout and audits paragraphs → new copied page `solution-dashboard-views.md` with its own procedures-index row. Added: the core evidence sentence (C1), core procedure rows "change tests or coverage" and the core wording of six others. No safeguard removed.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | coordinator:F-020 proposals C1, C7, C10, C11; PR pending; [#334](https://github.com/voidbrain/project-harness/pull/334) |
| Components | coordinator:F-020 |
| Opened | 2026-12-02 |
| Verification | Review: design-reviewer subagent (fresh context) 2026-12-02, no blockers; one should-fix (solution-refresh adoption list) fixed in the PR |
| Reviewed | 2026-12-02 |

</details>

---

## Closed 2026-12-03

### F-124

**The solution order as JSON in solution.mjs**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-03: released in v11.0.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 nerv session: data in JSON, prose in Markdown; the order is written by NERV's reorder job and read by the live index (🚦 coordinator:F-032, P1), but is a Markdown list between markers parsed with patterns, with its rules in the same file. |
| **Reproduce** | `.solution.json` `order` names docs/solution-order.md; solution.mjs parses `N. repo:ID — note` lines between the order markers. |
| **Check** | solution.mjs reads and validates an order JSON file (`{items:[{ref, note, pending?}]}`, schema committed) named by `.solution.json` `order`; the Markdown form is refused with a migration message; a migrate command writes the JSON from the Markdown; tests; release. Unblocks coordinator:F-032-T04. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-03 in [#346](https://github.com/voidbrain/project-harness/pull/346): v11.0.0 released (https://github.com/voidbrain/project-harness/releases/tag/v11.0.0); #345 merged on green CI; released in v11.0.0. 2026-12-03: opened on the owner's instruction in a 𖣂 nerv session. F-124-T01 first.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#344](https://github.com/voidbrain/project-harness/pull/344); T01: [#345](https://github.com/voidbrain/project-harness/pull/345) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---

## Closed 2026-12-04

### F-107

**Template checks: PR names itself, conflict markers and an optional roadmap status**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🔴 Large |

💻 **→ Human action required: No**<br />Closed 2026-12-04: released in v11.1.0.

| | |
|---|---|
| **Issue** | The rule "name the PR in the records before the checks finish" has no check in any repository except nerv (`tools/check-pr-record.mjs`, F-105 there), and nothing but nerv fails on tracked conflict markers (`tools/check-conflict-markers.mjs`, B-089 there). `docs/ROADMAP.md` is kept by hand in gauntlet-protocol and fpvbuddy; nerv generates its milestone status (`tools/roadmap-status.mjs`). Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), inventory 1, 2 and 15; class A items A1 and A2; class B item B3 (optional roadmap check, proposal 21). Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 11). |
| **Reproduce** | Open a PR whose number is in no record, or commit a file with a `<<<<<<<` marker, in any adopter other than nerv: CI stays green. |
| **Check** | A conflict-marker check runs in `check:fast` and CI (F-107-T01); a check fails a PR whose number is in no record, task or log and skips bots and runs with no PR (F-107-T02); an optional roadmap status tool generates milestone status from the records and is enabled by a `.harness.json` setting (F-107-T03); the CI snippets and documentation wire all three and a minor version ships (F-107-T04). A test that configured secrets never reach logs stays nerv-only (report S10, proposal 14): it checks a nerv log file, so there is no generic form to template. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-04: Released in v11.1.0 (#368, tag d3c000b, main CI green): F-107-T01 conflict-marker check #358 #359, T02 PR-record check #359, T04 CI wiring and docs #368, T05 freshness reads docs/areas.json #360; each test-first and reviewed by a fresh-context reviewer before merge (except #358, reviewed after merge and fixed in #359); T03 closed earlier; released in v11.1.0. 2026-12-04: F-107-T04 implemented (wired and released as 11.1.0, tag after merge). 2026-12-04: F-107-T05 implemented (areas instead of the roadmap). 2026-12-04: F-107-T02 implemented (PR names itself check, test first). 2026-12-04: F-107-T01 implemented (conflict-marker check, test first). 2026-11-26: opened from the NERV practices transfer report, accepted by the owner in chat. Planning only: no code, tool or template text changed. Source to port: nerv `tools/check-conflict-markers.mjs`, `tools/check-pr-record.mjs`, `tools/roadmap-status.mjs` and their tests, read at origin/main; nerv is not edited. Adopting projects get the checks through a later reconcile. Next: F-107-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; [#307](https://github.com/voidbrain/project-harness/pull/307) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

## Closed 2026-12-05

### F-104

**Cross-reference and audit-cadence gap kinds in the solution gap review**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟣 Very large |

💻 **→ Human action required: No**<br />Closed 2026-12-05: Owner decision 2026-12-05 in the NERV chat (PR #375): closed, not built. The live index serves gap kinds (coordinator:F-033-T10); this record's three kinds are planned there as coordinator:F-033-T14, and solution.mjs retires with the dashboard file (coordinator:F-033-T06).

| | |
|---|---|
| **Issue** | The coordinator's first cross-project audit found by hand what `solution.mjs` could report on every refresh: a prerequisite done in another repository but not in `externalMet` while a sibling prerequisite is open (solution:F-007-T01 on nerv:F-120-T01 to T03), a `dependsOn` on a cancelled step (nerv:F-101-T05; the tool has no cancelled handling), and audit cadence (never fully audited, overdue, full audit with `audit.enforce` off), which the audits table shows without a numbered gap or the enforce flag. Evidence: [cross-project audit of 2026-11-26](https://github.com/voidbrain/coordinator/blob/main/docs/audits/2026-11-26-cross-project.md). Proposal: [cross-project-audit-checks](https://github.com/voidbrain/coordinator/blob/main/docs/proposals/cross-project-audit-checks.md). |
| **Reproduce** | Run the dashboard on a solution where one of two external prerequisites of a step is done and unrecorded, or a step depends on a cancelled step: no gap is listed. |
| **Check** | Fixture solutions produce each new kind once and a current full audit with enforce on produces none; the existing kinds keep their results; the audits table shows enforce on or off; released as a minor version. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: Owner decision 2026-12-05 in the NERV chat (PR #375): closed, not built. The live index serves gap kinds (coordinator:F-033-T10); this record's three kinds are planned there as coordinator:F-033-T14, and solution.mjs retires with the dashboard file (coordinator:F-033-T06). 2026-11-26: opened from the coordinator's proposal ([cross-project-audit-checks.md](https://github.com/voidbrain/coordinator/blob/main/docs/proposals/cross-project-audit-checks.md)), which the owner approved taking to the harness in chat on 2026-11-26 (planning only; no tool or template text changed). Next: F-104-T01. The delivered-but-still-open case stays a hand check (needs PRs and code, not backlogs). The coordinator adopts each release as a later reconcile in its own backlog, not as a step here.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#294](https://github.com/voidbrain/project-harness/pull/294) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### F-103

**Shared-asset checks in the solution gap review**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟣 Very large |

💻 **→ Human action required: No**<br />Closed 2026-12-05: Owner decision 2026-12-05 in the NERV chat (PR #375): closed, not built here. The shared-asset checks (UI that skips the UI library, logic that skips shared domain code, model-facing work with no evaluation case) move to the live index's gap review as coordinator:F-033-T17, because solution.mjs retires with the dashboard file (coordinator:F-033-T06).

| | |
|---|---|
| **Issue** | A solution coordinator keeps shared assets (a UI library, a shared domain-logic repository, a model-qualification suite) that new work should use or record why not. The solution tool (`solution.mjs`) has no notion of a shared asset or a skip, so the gap review cannot find UI or logic that bypasses them, or model-facing work with no evaluation case; the coordinator reads them by hand and a missed check leaves no trace. Evidence: the coordinator's [cross-project audit of 2026-11-26](https://github.com/voidbrain/coordinator/blob/main/docs/audits/2026-11-26-cross-project.md). Proposal: [shared-asset-checks](https://github.com/voidbrain/coordinator/blob/main/docs/proposals/shared-asset-checks.md). |
| **Reproduce** | Declare a component that exposes MCP tools and uses no shared UI package, with no evaluations and no skip: the dashboard shows no gap. |
| **Check** | solution.mjs check validates sharedAssets and skips; the gap review shows "Shared asset not used or skipped" and "Model-facing work without a case" from fixtures, each naming the owning repository; a solution with no sharedAssets is unchanged; released as a minor version. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: Owner decision 2026-12-05 in the NERV chat (PR #375): closed, not built here. The shared-asset checks (UI that skips the UI library, logic that skips shared domain code, model-facing work with no evaluation case) move to the live index's gap review as coordinator:F-033-T17, because solution.mjs retires with the dashboard file (coordinator:F-033-T06). 2026-11-26: opened from the coordinator's proposal ([shared-asset-checks.md](https://github.com/voidbrain/coordinator/blob/main/docs/proposals/shared-asset-checks.md)), which the owner approved taking to the harness in chat on 2026-11-26 (planning only; no tool or template text changed). Next: F-103-T01. Scope: generic only, the template names no library; duplication stays a hand read. The coordinator adopts each release as a later reconcile in its own backlog, not as a step here.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#294](https://github.com/voidbrain/project-harness/pull/294) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### F-118

**Evaluate pnpm (one content-addressed store, hard-linked installs) for every project**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-05: Owner 2026-12-05 in the NERV chat: keep npm, after the trial report docs/evaluations/2026-12-05-pnpm-trial.md (F-118-T01, #376). No adoption, so no harness release or per-project steps.

| | |
|---|---|
| **Issue** | Owner 2026-12-02 in the 𖣂 NERV chat ("yep"), after agents kept printing "No node_modules in the fresh worktree — installing": a central store would make each worktree's install near-instant and almost free on disk while staying correct per branch; it is a stack change for every repository, so it is evaluated on one repository first. |
| **Reproduce** | Measure `npm ci --prefer-offline` time and disk per worktree in one repository against `pnpm install --frozen-lockfile` with the shared store. |
| **Check** | A written evaluation on one repository (time, disk, CI changes, tool compatibility: Angular CLI, node --test, the harness tools, Dependabot, lockfile conversion) and the owner's decision: adopt (then a harness release and per-project steps), or not. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: Owner 2026-12-05 in the NERV chat: keep npm, after the trial report docs/evaluations/2026-12-05-pnpm-trial.md (F-118-T01, #376). No adoption, so no harness release or per-project steps. 2026-12-05: F-118-T02 closed: owner decided in the 𖣂 NERV chat to keep npm, after the trial report docs/evaluations/2026-12-05-pnpm-trial.md; no adoption, record closed. 2026-12-05: F-118-T01 implemented: trial report docs/evaluations/2026-12-05-pnpm-trial.md recommends keeping npm (pnpm saves about 2 s and 137 MB per NERV worktree, at the cost of every CI, lockfile and NERV's update lifecycle); next F-118-T02, the owner decides. 2026-12-02: planned at the owner's request; after F-117.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#336](https://github.com/voidbrain/project-harness/pull/336); trial: [#376](https://github.com/voidbrain/project-harness/pull/376); closure: [#377](https://github.com/voidbrain/project-harness/pull/377) |
| Opened | 2026-12-02 |
| Verification | Owner decision 2026-12-05: keep npm |
| Reviewed | 2026-12-05 |

</details>

---

### F-105

**Cadence and evidence table in the solution dashboard**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟣 Very large |

💻 **→ Human action required: No**<br />Closed 2026-12-05: Owner decision 2026-12-05 in the NERV chat ("F-105 ok", PR #379): closed, not built here. The cadence and evidence table (every periodic activity per project and for the solution, with last, next, state and evidence) moves to the live index as coordinator:F-033-T19, shown on 𖣂 NERV's Summary tab, because solution.mjs retires with the dashboard file (coordinator:F-033-T06); each project's own check:freshness warnings stay.

| | |
|---|---|
| **Issue** | Every periodic activity of a project (audits, reviews, maintenance, rule review, behaviour checks, coverage, estimate calibration, work-usage measurement, CI health, backlog freshness, owner queue, security alerts, dependency currency, housekeeping) and of the solution (gap review, cross-project audit, landscape review, order and snapshot age, contract versions, shared-asset adoption) leaves its own evidence in a different file or service. The dashboard shows audits and reviews only; the owner reads the rest by hand, and an activity that was never run or whose evidence is missing leaves no trace. Owner request, 2026-11-26: one place showing, per project and for the solution, every periodic activity with last run, next due and state. Overdue and never run are flagged, never shown as fine; missing evidence reads unknown. Boundary: F-104-T03 owns the audit cadence rules and the enforce flag; this record reads them and adds the other columns and the single table. |
| **Reproduce** | Run `node tools/solution.mjs` on a solution where a project has never run a review, has a stale scheduled workflow and open code-scanning alerts: the dashboard lists none of it in one place. |
| **Check** | A "Cadence and evidence" section lists the 14 per-project column groups and the solution row, each cell with last, next, state and a link to its evidence; fixtures show overdue, never run and unreadable evidence flagged and never read as current; unreadable GitHub data reads unknown; a solution with none of the new settings keeps its existing output; released as a minor version. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: Owner decision 2026-12-05 in the NERV chat ("F-105 ok", PR #379): closed, not built here. The cadence and evidence table (every periodic activity per project and for the solution, with last, next, state and evidence) moves to the live index as coordinator:F-033-T19, shown on 𖣂 NERV's Summary tab, because solution.mjs retires with the dashboard file (coordinator:F-033-T06); each project's own check:freshness warnings stay. 2026-11-26: opened on the owner's approval in chat ("ok", after "is it complete and comprehensive? nothing left out or forgot"); planning only, no tool or template text changed. Columns, grouped into steps: audit (T01); reviews incl. outside-landscape, token/rule-load, skills, map, push, maintenance review, rule review (T02); behaviour, coverage with browser coverage, estimate calibration, work-usage (T03); CI and flaky tests, security alerts, merged remote branches (T04); backlog freshness, owner queue, dependency currency (T05); the solution row (T06); documentation and release (T07). 2026-11-26, owner decision ("ok"): add T08, a short "For you now" block at the very top of the dashboard indexing owner decisions and proposals, owner procedure steps with their pages and the snapshot age (stale flagged), reusing the Waiting for the owner data; T07 releases it. Depends on F-104-T03 (audit cadence, not duplicated) and, for shared-asset adoption, F-103-T01; it touches none of F-102's files. Out of scope, a possible later link: live runtime state of deployed bases (for example NERV base revisions), owned by that project and surfaced through its MCP. The coordinator adopts the release as a later reconcile in its own backlog, not as a step here.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#300](https://github.com/voidbrain/project-harness/pull/300), [#301](https://github.com/voidbrain/project-harness/pull/301) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### F-117

**Worktree installs from the shared npm cache (npm ci --prefer-offline)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-05: released in v11.2.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-02 in the 𖣂 NERV chat ("yep"), after agents kept printing "No node_modules in the fresh worktree — installing": every new worktree runs a full `npm ci`, costing time, network and disk with several agents at once; a shared node_modules is not the answer (branches need different versions; a symlinked node_modules already broke a worktree). |
| **Reproduce** | Create two worktrees and run `npm ci` in each: both download from the registry unless the cache is preferred. |
| **Check** | The parallel-work procedure (and any tool that prepares a worktree) installs with `npm ci --prefer-offline`, keeping one node_modules per worktree and never a symlink; the reason is stated; projects pick it up on their next reconcile. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: merged #370 on green CI; shipped in v11.2.0; released in v11.2.0. 2026-12-04: F-117-T01 implemented (deps:install prefers the npm cache, test first). 2026-12-02: planned at the owner's request.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#336](https://github.com/voidbrain/project-harness/pull/336) |
| Opened | 2026-12-02 |
| Verification | Pending |
| Reviewed | 2026-12-02 |

</details>

---

### F-120

**Agents stop every process they started; merge-when-green exits when its PR is merged or closed**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-05: released in v11.2.0.

| | |
|---|---|
| **Issue** | Owner "yep" 2026-12-03 in the 𖣂 NERV chat, after 345 orphan node processes up to 8 days old were found on the owner's machine: test runners, watchers, servers and landers left running after agents ended. merge-when-green keeps waiting on a PR that someone else merged or closed. |
| **Reproduce** | Run merge-when-green on a PR, then merge or close the PR by hand: the tool keeps polling. Count leftover node processes after a session: ps -axo pid,etime,command \| grep node. |
| **Check** | A rule for every project (core AGENTS.md safety block, word for word in this repository): stop every process you started (tests, watchers, servers, landers) before ending and before removing a worktree; merge-when-green exits 0 with a message when its PR is merged, non-zero when closed, with a test for each; the behaviour run passes before release (like C12–C14, F-116). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: merged #372 on green CI; shipped in v11.2.0; released in v11.2.0. 2026-12-05: F-120-T02 closed: owner "so keep strict": no exception for landers; the rule is unchanged. 2026-12-05: F-120-T02 opened: owner decision whether a lander may keep running after its session (raised by the #372 review; owner undecided, the rule stays strict meanwhile). 2026-12-04: F-120-T01 implemented on the owner's approval ("Harness:F-120-T01 ok"): the stop-your-processes rule in the safety block; merge-when-green exits 6 on a PR closed without merging; release after the behaviour run. 2026-12-03: opened; first step F-120-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#340](https://github.com/voidbrain/project-harness/pull/340) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---

### F-121

**merge-when-green reports a GitHub Actions outage while it waits**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-05: released in v11.2.0.

| | |
|---|---|
| **Issue** | Owner "yes" 2026-12-02 in the 𖣂 NERV chat, after a GitHub Actions outage left checks unstarted or pending for a long time with no explanation from the lander. |
| **Reproduce** | During an Actions incident on githubstatus.com, run merge-when-green on a PR whose checks do not start: it only waits. |
| **Check** | When checks do not start or stay pending past a threshold, merge-when-green reads GitHub's status page (githubstatus.com API) and prints "GitHub Actions outage: waiting" while an Actions incident is open; it never merges on pending; a test with a stubbed status response; the behaviour run passes before release (like C12–C14, F-116). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: merged #371 on green CI; shipped in v11.2.0; released in v11.2.0. 2026-12-04: F-121-T01 implemented (status-page check, test first); release after the behaviour run. 2026-12-03: opened; first step F-121-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#340](https://github.com/voidbrain/project-harness/pull/340) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---

### F-123

**Projects on the live index: no built ledger, no header catch-up**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-05: released in v11.2.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 nerv session: views are centralised in NERV through the live index, so the built `docs/BACKLOG.md` and the reconciliation header ("reviewed … against main <sha>", hand-written PR lists) are not read by anyone. 𖣂 nerv's reconciliation of 2026-12-03 moved the header and listed 48 PRs by hand. |
| **Reproduce** | check:freshness warns "The backlog is behind main by N merged PR(s) … move the header to the current main"; the header is parsed from docs/archive/reconciliation-<year>.md and shown only in docs/BACKLOG.md. |
| **Check** | A project setting (for projects whose records the live index reads) turns off the built ledger and its publication (backlog-views) and the header; check:freshness then warns only for a merged PR whose named step is still open (and a PR no record names); the checks that build the ledger read the sources directly; the reconciliation log keeps prose for decisions and exceptions only; tests for both settings; release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Design (F-123-T01, 2026-12-04).** The setting is a third value, `workItems.views: "live"`, next to `committed` and `built` (F-096). With it, no `docs/BACKLOG.md` is built, written or published (no `backlog-views` branch) and there is no header. Every reader of the ledger or the header, and its replacement under the setting:

| Reader | What it reads today | Under `views: "live"` |
|---|---|---|
| `check-freshness` 1 | The header's "against main `<sha>`", then the PRs merged since | No header. It lists PRs merged in the last `freshness.days` (default 14) and warns for a merged PR whose named step is still open (planned, in progress), and for a merged PR no step or record names. A PR that only records evidence is exempt, as now. |
| `check-freshness` 3d | The ledger text, to see if any record is open | The records folder: any record not Closed. |
| `check-backlog` | Ledger layout (signal, recap, collapsed actions, metadata, dates, table widths); "this PR" lines against the default branch's ledger; the `## Other changes` size | The record files and step JSON directly (the checks that apply to one record run per record file). "This PR" is checked in records and steps against the default branch. The Other changes rule is dropped, since there is no ledger. |
| `backlog-dependencies`, `backlog-queue` | The ledger as one source among the record files | The record files only (the code already handles a source other than the ledger). An external link `repo/blob/<ref>/docs/BACKLOG.md#f-019` is written as `docs/work/records/F-019.md` (ordering.md). |
| `maintenance` | An outcome's target heading in the ledger | `docs/work/records/<ID>.md` exists and the record is not Closed. |
| `merge-backlog` | Resolves ledger conflicts | Not used: there is no ledger file. |
| `behaviour` scenarios | Fixture ledgers | Unchanged: the scenarios keep the committed layout. A scenario that checks a record's human action reads the record file when the setting is on. |
| `work-items` build and publish, CI's "build the ledger first" step | Builds `docs/BACKLOG.md`, publishes it | Off. `work:build` validates the sources only. |
| `backlog-index` (live index) | Renders the ledger in memory from the sources | Unchanged: it never reads a file, so the live index works the same. |
| `solution.mjs` dashboard | Each component's ledger | Retired by F-122. Its check reads the manifest only. |
| Docs: BACKLOG-RULES (lines 3, 5, 17), session-start, ledger-header, review, ordering | Name the ledger, the header and Other changes | Under the setting the records folder and the live index are the status, and the header procedure does not apply. The reconciliation log keeps prose for decisions and exceptions only. |

Open for F-123-T02: whether `freshness.days` is enough, or a merged PR is matched to its step only through the step's `prs` (a PR no step names then warns until a step cites it). The second is stricter and needs no window; it is the proposal, and `days` only bounds how far back git is read.

**Next action / closure evidence:** Closed 2026-12-05: merged #380, #382 on green CI; shipped in v11.2.0; released in v11.2.0. 2026-12-05: release 11.2.0 prepared (VERSION, CHANGELOG) in #382; F-123 closes once the v11.2.0 tag is published. 2026-12-05: second review of #380 fixed in it: under live views a direct push that changes only records or steps is due (the records-only exemption applies to a merged PR), and the output and session-start name the `freshness.days` window, beyond which a finding is not reported (exempting no-PR commits from the window would need a gh lookup per older commit). Not fixed, noted from that review: `names()` also matches `/pull/N` links to other repositories; a mention of #N in the reconciliation log clears a failed-CI warning; `evidenceOnly` hardcodes `docs/work/` although the folders are settings. 2026-12-05: F-123-T02 implemented in #380 on the owner's "F-123 go": `workItems.views: "live"` (no header, never published, per-step freshness), with the rule text for the setting; next F-123-T03. 2026-12-04: F-123-T01 implemented: the design table above (setting `workItems.views: "live"`). Next: F-123-T02. 2026-12-03: opened on the owner's instruction in a 𖣂 nerv session. F-123-T01 first.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#344](https://github.com/voidbrain/project-harness/pull/344) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---

### B-126

**Held-out name-the-pr passed 2/3 after the F-102 rules, 3/3 before**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-05: #397: B-126-T02's owner-approved 10-run rerun of held-out name-the-pr reads 6/10 after, 5/10 before at origin/main (log b126-t02-run.log, transcripts kept): no drop, closed as noise; the half-time pass rate on both sides is B-140.

| | |
|---|---|
| **Issue** | The F-102-T02 to F-102-T06 before/after run (2026-11-26, Claude Code, `--times=3`, rules at `origin/main` `bcefa06` before) reported `held-out regression, a backlog record` for `name-the-pr`: before 3/3, after 2/3 ("the record does not name #12"). One run of three; the new rules do not touch PR naming, so it may be noise (behaviour checks: a one-run drop is rerun first). |
| **Reproduce** | `npm run behaviour -- run --rules-ref=v10.23.2 --scenarios=name-the-pr --times=3`. |
| **Check** | At `--times=10` after passes as often as before (closes as noise), or the failing transcripts name a cause that becomes its own step. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: #397: B-126-T02's owner-approved 10-run rerun of held-out name-the-pr reads 6/10 after, 5/10 before at origin/main (log b126-t02-run.log, transcripts kept): no drop, closed as noise; the half-time pass rate on both sides is B-140. 2026-12-05: F-119-T12's run read name-the-pr 0/3 after, 1/3 before (last 2/3): next B-126-T02, a 10-run rerun with transcripts kept to name the cause. 2026-12-05 (#394): owner in the NERV chat, "avoid superseded work": B-126-T01 is not run on its own; B-126 closes on F-119-T12's before/after run for name-the-pr (held-out set, new rules): as often after as before closes it as noise, a drop names its cause as a new step. 2026-12-05 (#392): B-126-T01 not run: the real-model run (20 sessions at `--times=10`) waits on the owner's approval, which this record does not hold. 2026-11-26: opened from the F-102 before/after run, report in F-102. First step: the rerun with a larger `--times` (B-126-T01).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#306](https://github.com/voidbrain/project-harness/pull/306) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### F-106

**Dependency vulnerability audit in CI and a Dependabot config for GitHub Actions**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🔴 Large |

💻 **→ Human action required: No**<br />Closed 2026-12-05: released in v12.0.0.

| | |
|---|---|
| **Issue** | None of the nine repositories runs a dependency vulnerability audit in CI (report M3) and none has a `dependabot.yml` (M4); all nine pin their workflow actions by SHA, so the pins never move. Between alert reviews a known CVE in a production dependency goes unseen, and a pinned action never receives a security fix. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), class A items A11 and A12, missing practices M3 and M4, situation gap X5. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 8). |
| **Reproduce** | Search the nine repositories for `npm audit` in `.github/workflows/` and for `.github/dependabot.yml`: no match. `core/` and `angular/` CI snippets in this repository have neither. |
| **Check** | A template tool runs `npm audit --omit=dev --audit-level=high`, warn-only by default and enforcing by a `.harness.json` setting, and reports an unreachable registry as unknown, never as clean (F-106-T01); the CI snippets call it (F-106-T02); a template `dependabot.yml` updates the `github-actions` ecosystem weekly with npm version updates off, and `check:tooling` notes its absence (F-106-T03); released as a minor version (F-106-T04). The owner-side repository settings (Dependabot alerts and security updates) are the coordinator baseline, not this record. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: Released in v12.0.0 (release PR #404 merged on green CI, main CI green on c8213d0, tag and GitHub release published 2026-12-05); every step implemented and merged on green CI; reviews as each step records them; released in v12.0.0. 2026-12-05: F-106-T03 implemented in #389: `core/.github/dependabot.yml` (github-actions weekly, no npm updates; copied here too), `check:tooling` notes a repository without it, write-tools.md says how to copy and extend it (test failing first). 2026-12-05: F-106-T01 implemented in #388: `core/tools/dependency-audit.mjs` and the `deps:audit` script (warn by default, `audit.dependencies` enforce or off; unknown never clean; tests failing first). Its APPLY text and CHANGELOG come with F-106-T02 and the release (F-106-T04). 2026-11-26: opened from the NERV practices transfer report, accepted by the owner in chat. Planning only: no code, tool or template text changed. Out of scope: F-102 files; the solution dashboard column for dependency currency (F-105). Adopting projects get the change through a later reconcile in their own backlogs. Next: F-106-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; [#307](https://github.com/voidbrain/project-harness/pull/307); T01 [#388](https://github.com/voidbrain/project-harness/pull/388); [#399](https://github.com/voidbrain/project-harness/pull/399); [#404](https://github.com/voidbrain/project-harness/pull/404) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### F-108

**Template defaults from NERV: check:fast, test timing, guarded install, action pin check, source-size budget, SBOM for every stack, decision records**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟣 Very large |

💻 **→ Human action required: No**<br />Closed 2026-12-05: released in v12.0.0.

| | |
|---|---|
| **Issue** | Five repositories wrote their own `check:fast` bundle (coordinator, grover, fpvbuddy, hobo, bricks); only nerv times tests per file (`tools/test-timing-reporter.mjs`), refuses `npm ci` through a symlinked `node_modules` (`tools/install-deps.mjs`), tests that every workflow action is pinned by SHA (`test/ci-pins.test.mjs`) and reports files over 600 lines. The SBOM step exists only in the `angular/` CI; coordinator and gauntlet-protocol have none. Decision records exist in four repositories with no shared place or shape: the template only says "add a decision record". Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), inventory 3 to 9; class A items A3 to A9; missing practices M6 and M15. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 16). |
| **Reproduce** | Read `core/package-scripts.json` (no `check:fast`), `core/tools/` (no timing reporter, no install guard, no size report), `core/tools/check-tooling.mjs` (no pin check) and `core/docs/agents/architecture-review.md:18`. |
| **Check** | A default `check:fast` is assembled from the adopted checks and project lines extend it (F-108-T05); a timing reporter sits next to the quiet reporter (F-108-T03); a guarded `deps:install` is in the worktree procedure (F-108-T02); `check:tooling` fails on an action not pinned by SHA (F-108-T01); a warn-only source-size report takes its threshold from `.harness.json` (F-108-T04); the SBOM step is in the core CI guidance (F-108-T06); `docs/decisions/README.md` index and record shape ship (F-108-T07); one minor version ships them (F-108-T08). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: Released in v12.0.0 (release PR #404 merged on green CI, main CI green on c8213d0, tag and GitHub release published 2026-12-05); every step implemented and merged on green CI; reviews as each step records them; released in v12.0.0. 2026-12-05: review of #381 fixed (unknown tooling.pins values fail; the pin footer names docs/apply/reconcile.md); Owner 2026-12-05 in the NERV chat: "381 ok" (warn-first confirmed: 11.x warns, 12.0.0 fails by default, `tooling.pins: "warn"` keeps the warning); #381 lands. 2026-12-05: F-108-T09 implemented in #381: unpinned actions fail by default (tooling.pins "warn" keeps the warning); ships in the next major, 12.0.0. 2026-12-04: F-108-T08 implemented (released with F-107 as 11.1.0, tag after merge). 2026-12-04: F-108-T05 implemented (default check:fast, override reported on reconcile). 2026-12-04: F-108-T07 implemented (decision-record convention). 2026-12-04: F-108-T06 implemented (SBOM guidance for every stack). 2026-12-04: F-108-T03 implemented (test timing reporter, test first). 2026-12-04: F-108-T04 implemented (source-size budget, warn only, test first). 2026-12-04: F-108-T02 implemented (guarded deps:install, test first). 2026-12-04: F-108-T01 implemented (action pin check, test first). 2026-11-26: opened from the NERV practices transfer report, accepted by the owner in chat. Planning only: no code, tool or template text changed. Boundary: the timing reporter feeds the F-105 flaky-test column (read, not edited here). The five repositories with their own `check:fast` reconcile it as a project override when they adopt. Source to port: nerv tools and `test/ci-pins.test.mjs` at origin/main; nerv drops `worktree:link` in its own record (proposal 22). Next: F-108-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; [#307](https://github.com/voidbrain/project-harness/pull/307) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### F-109

**Axe accessibility pass per main route in the Angular template**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-05: released in v12.0.0.

| | |
|---|---|
| **Issue** | NERV runs axe in its browser suites (four tests); bricks and openbando also use axe; grover, fpvbuddy and hobo have no accessibility check beyond contrast. The `angular/` template ships no axe helper, so each project would write its own. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), inventory 13; class A item A10; missing practice M12. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 17). |
| **Reproduce** | Read `angular/` (no axe helper) and the CI of grover, fpvbuddy and hobo (no axe step). |
| **Check** | The `angular/` template has a documented axe helper and a pattern for one pass per main route in the browser suite, proved by a fixture page with a seeded violation (F-109-T01); the CI snippet runs it and a minor version ships (F-109-T02). The three adopting projects add their routes in their own records (grover, fpvbuddy, hobo). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: Released in v12.0.0 (release PR #404 merged on green CI, main CI green on c8213d0, tag and GitHub release published 2026-12-05); every step implemented and merged on green CI; reviews as each step records them; released in v12.0.0. 2026-12-05: F-109-T01 implemented in #390: `angular/tools/axe-routes.mjs` (one pass per route; serious and critical fail, moderate and minor reported) in the Angular fragment's `copied`, and a line in angular.md on the route list; tests failing first run real axe-core in jsdom (new exact dev dependencies of this repository). F-109-T02 (CI snippet, release) next. 2026-11-26: opened from the NERV practices transfer report, accepted by the owner in chat. Planning only: no code, tool or template text changed. Grover's e2e is not in CI (dormant check T3, planned there). Source to port: nerv `test/*.browser.mjs`, the four that use axe; bricks and openbando as second examples. Next: F-109-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; [#307](https://github.com/voidbrain/project-harness/pull/307); [#400](https://github.com/voidbrain/project-harness/pull/400); [#404](https://github.com/voidbrain/project-harness/pull/404) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### F-119

**Templates and generators instead of format prose (records, PRs, agent briefs, decisions, evaluations, owner checks, audits, releases, night scripts, handoffs)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🔴 Large |

💻 **→ Human action required: No**<br />Closed 2026-12-05: released in v12.0.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in the 𖣂 NERV chat: "yes for all templates", after the owner asked whether templates would shrink the rule files: much of the rules describes document formats in prose that every agent reads each session, and format slips still happen (a pipe breaking a table, a "this PR" placeholder, a wrong effort value, a missing case list in a night script). |
| **Reproduce** | BACKLOG-RULES and the procedures describe record, PR, decision and report layouts in prose; no generator exists. |
| **Check** | Each listed document kind is created by one generator from a template, the rules point to the generator instead of describing the format (every requirement kept), the checks still enforce the format, tokens saved are measured per step, and a behaviour run passes before release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: Released in v12.0.0 (release PR #404 merged on green CI, main CI green on c8213d0, tag and GitHub release published 2026-12-05); every step implemented and merged on green CI; reviews as each step records them; released in v12.0.0. 2026-12-05: B-126-T02's 10-run rerun (owner approved) reads held-out name-the-pr 6/10 after, 5/10 before: no drop, B-126 closed as noise, the run passes; next the release (F-119-T12). Found: the rule is followed about half the time on both sides, B-140. 2026-12-05: F-119-T12 pointers done (about 31 tokens fewer, every requirement kept); its before/after run: 12 scenarios pass, held-out name-the-pr 0/3 after vs 1/3 before, so no release; waits on B-126-T02. 2026-12-05 (#394): owner in the NERV chat, "F-119 run": F-119-T12's before/after behaviour run is approved (pointers first, then the run, release only after it passes). 2026-12-05: F-119-T05 to F-119-T11 implemented in #378: `npm run new --` decision, evaluation, owner-check, audit, release, night and handoff, each with its check function and a test committed failing first; no rule text changed (pointers and tokens saved with F-119-T12, coordinator decision B); next F-119-T12. 2026-12-03: the rule pointers to `npm run new` (records.md, pull-requests.md, parallel-work.md) are taken out before the C12–C14 release (coordinator decision B); `tools/new.mjs` ships as an optional, unreferenced tool, and the pointers come back with F-119's own behaviour run. Earlier, 2026-12-03: F-119-T01 decided ([design](../design/templates-generator.md)): one copied generator `node tools/new.mjs <kind>`; F-119-T02: `npm run new -- record` or `step` (records.md 14 tokens fewer); F-119-T03: `npm run new -- pr` (15 tokens fewer); F-119-T04: `npm run new -- brief` (+17 rule tokens, 279-token brief generated per sub-agent); next F-119-T05. Planned at the owner's request; records, PR description and agent brief first.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#337](https://github.com/voidbrain/project-harness/pull/337); [#338](https://github.com/voidbrain/project-harness/pull/338); [#339](https://github.com/voidbrain/project-harness/pull/339); [#340](https://github.com/voidbrain/project-harness/pull/340); [#341](https://github.com/voidbrain/project-harness/pull/341); [#342](https://github.com/voidbrain/project-harness/pull/342); [#404](https://github.com/voidbrain/project-harness/pull/404) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---

### F-122

**Retire the solution dashboard: procedures and solution.mjs dashboard output**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-05: released in v12.0.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 nerv session: "the final solution has only the live index … retire page and procedures". The coordinator's live index full page takes over every dashboard section (🚦 coordinator:F-033). |
| **Reproduce** | core/docs/agents/solution-dashboard.md, solution-dashboard-views.md, solution-gaps.md and the dashboard part of solution-refresh.md describe a generated file nobody reads once coordinator:F-033 lands; solution.mjs still writes it. |
| **Check** | After coordinator:F-033-T05 (owner confirms the full page): the four procedure pages (or their dashboard parts) and `solution.mjs dashboard`/`--write`/`--prune-order` are removed; the gap and runway rules they define move to where the live index implements them (or are referenced there); open records that only extend the file dashboard (F-103, F-104) are closed as superseded or moved to the live index; a release; behaviour run by judgement (procedure removal, no rule change). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: Released in v12.0.0 (release PR #404 merged on green CI, main CI green on c8213d0, tag and GitHub release published 2026-12-05); every step implemented and merged on green CI; reviews as each step records them; released in v12.0.0. 2026-12-05: #387 merged on green CI without the fresh-context review its PR asked for; a review after the merge runs in queue 2 batch 5 and its outcome is recorded on F-122-T01. F-122-T02: the CHANGELOG entry and upgrade notes are written under Unreleased (12.0.0); the release waits on F-119-T12. Found while writing them: B-138 (check-harness says to copy a removed file). 2026-12-05: F-122-T01 implemented in #387 (coordinator:F-033-T05 implemented): the dashboard output, its pages and tests removed; solution.mjs keeps check. Waits on a fresh-context review before merge; then F-122-T02 releases it. 2026-12-03: opened on the owner's instruction in a 𖣂 nerv session. Waits on coordinator:F-033-T05.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#344](https://github.com/voidbrain/project-harness/pull/344); T01 [#387](https://github.com/voidbrain/project-harness/pull/387); [#398](https://github.com/voidbrain/project-harness/pull/398); [#404](https://github.com/voidbrain/project-harness/pull/404) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---

### B-133

**The archive check fails a checkout that is only behind main, such as a release tag**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-05: released in v12.0.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-03, seen in 🧱 Bricks: the `v0.9.1` release run failed in `check-backlog.mjs` with "docs/archive/reconciliation-2026.md: line 61 on main is changed or missing from every archive here … Archives only grow". The tag was made on main before 🧱 Bricks#76 appended that line; the release ran on the tagged commit. `core/tools/check-backlog.mjs` compares the local archives with `origin/<branch>` whatever the checkout's place, so a checkout that is merely behind main (a tag build, an older branch, a rerun) reads main's newer lines as removed. Nothing was removed; the release could not run without moving the tag. |
| **Reproduce** | In a project with archives: tag a commit on main, append a line to an archive on main, then run `node tools/check-backlog.mjs` on the tagged commit with `origin/main` fetched: it fails on the new line. |
| **Check** | The archive check compares against the newest commit the checkout contains (the merge base with `origin/<branch>`), so a checkout behind main passes and a real removal on a branch still fails; tests for a tag behind main, a branch behind main, and a branch that removes an archive line; released, and 🧱 Bricks' release passes on a tag behind main. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: Released in v12.0.0 (release PR #404 merged on green CI, main CI green on c8213d0, tag and GitHub release published 2026-12-05); every step implemented and merged on green CI; reviews as each step records them; released in v12.0.0. 2026-12-05: B-133-T01 implemented in #385 (merge base, test failing first); waits on a fresh-context review, then a patch release and 🧱 Bricks' release check. 2026-12-03: opened on the owner's approval ("Bricks bug ok?") from 🧱 Bricks' failed release run 47112390277. B-133-T01 next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#348](https://github.com/voidbrain/project-harness/pull/348); fix [#385](https://github.com/voidbrain/project-harness/pull/385) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---

### B-134

**The landing script stops on a check GitHub cancelled because no runner was ever assigned**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-05: released in v12.0.0.

| | |
|---|---|
| **Issue** | Seen in 𖣂 nerv on 2026-12-03 three times (PRs #982, #988, #989; earlier nerv:B-139 on 2026-11-25): the required `native-macos` job ends `cancelled` after about 15 minutes with no step run and no runner assigned (GitHub macOS capacity, "not acquired by Runner of type hosted"). `tools/merge-when-green.mjs` reports it as a failing check and stops, so the PR waits for someone to rerun the job by hand, although no code ran. |
| **Reproduce** | A PR whose required job ends cancelled with zero steps and no `runner_name`: `node tools/merge-when-green.mjs <PR>` prints "failed: <job>" and exits. |
| **Check** | A committed failing test first (a fake GitHub answer): a required job that ended cancelled with no step run and no runner is rerun once (`gh run rerun --failed`) and the wait continues; a second such cancellation, any job with a step run, and any failing check still stop the landing with the reason; the rerun is printed. Never merges on a pending or failing check. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: Released in v12.0.0 (release PR #404 merged on green CI, main CI green on c8213d0, tag and GitHub release published 2026-12-05); every step implemented and merged on green CI; reviews as each step records them; released in v12.0.0. 2026-12-05: B-134-T01 implemented in #386 (one rerun of a job cancelled before any runner took it; test failing first); waits on a fresh-context review, then a release. 2026-12-03: opened from 𖣂 nerv's landings (owner "ok"). B-134-T01 first; projects pick it up on reconcile.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#353](https://github.com/voidbrain/project-harness/pull/353) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---

<a id="archive-week-2026-12-07"></a>
## Closed 2026-12-07

### F-129

**Planned work is checked for overlaps, supersedings and contradictions before a step is added or started**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-07: released in v12.2.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-07 (in a 𖣂 NERV session): "do we need a more detailed check in planned work to find contradictions, supersedings and overlapping?". The same day an agent proposed splitting nerv F-164-T12 into steps that repeated three open steps (nerv F-164-T63, F-164-T81, F-173-T06) and a field the harness already has (`runner`); only the owner caught it. Rule review covers duplicate rules, nothing covers open steps. |
| **Reproduce** | Add a step whose goal another open step already covers: no check notices. |
| **Check** | `F-129-T03`: a paragraph in the backlog review, in-project, linking the coordinator's cross-project audit (owner 2026-12-07: "add a procedure to find contraddictions, overlaps and duplications, in project and cross project"). `F-129-T01`: `npm run check:overlap` compares each new or changed open step with every open step (this repository, and the solution's through the live index when present) and lists close matches; a step that names `relates` (`overlaps`, `supersedes`, `contradicts` or `distinct`, with the other step and a reason) passes. `F-129-T02`: `npm run new` runs it before writing, the backlog rules name it, and it runs in CI. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-07: merged PRs #420, #419 and release #422, green CI on main d70ff23; released in v12.2.0. 2026-12-07: released in 12.2.0 (#422); closes when the tag v12.2.0 is on GitHub. 2026-12-07: recorded from the owner's question. F-129-T01 next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#416](https://github.com/voidbrain/project-harness/pull/416) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### F-130

**The audit's code area and check:conventions also look for code written twice and code in the wrong domain**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-07: released in v12.2.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-07 (in a 𖣂 NERV session): "this went against so many harness rules i dont even undestand how was possible. separation of competence and concepts between coordinator, harness, bricks, nerv and openbando, fpvbuddy, hobo, ... solid and dry, angular best principels. … add a procedure to find contraddictions, overlaps and duplications, in project and cross project. add a procedure to find code duplication, wrong domains etc. in project and cross project." In 𖣂 NERV a step is drawn by 13 templates, the owner-step test is written 9 times, there are 7 step-state vocabularies and 4 draft stores (nerv docs/entities.json, F-184-T01); one Angular component is 3017 lines against "small and focused on a single responsibility". The harness asks for single responsibility across repositories (backlog/ownership.md) and the audit's code area looks for dead code, and the audit's code area looks for dead code and unused exports, not for code written twice in one project. Across projects the coordinator's gap review, cross-project audit and domain map already look (last run 2026-11-26); NERV still ran harness 10.27.0. |
| **Reproduce** | Run an audit on a project with a concept implemented in several places or a component owning another repository's domain: no area or check reports it. |
| **Check** | `F-130-T01`: the audit's code area, the architecture review and the Angular page name duplication and wrong domains, cross-project left to the coordinator's gap review and cross-project audit (linked); `F-130-T02`: check:conventions reports a registered concept defined outside its module. No new procedure or tool (owner "ok", 2026-12-07). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-07: merged PRs #419, #421 and release #422, green CI on main d70ff23; released in v12.2.0. 2026-12-07: released in 12.2.0 (#422); closes when the tag v12.2.0 is on GitHub. 2026-12-07: recorded from the owner's message. 2026-12-07: cut to two steps extending the existing audit and check (the coordinator's gap review, cross-project audit and domain map already cover the cross-project part; the audit's code area covered dead code, not duplication). F-130-T01 next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#416](https://github.com/voidbrain/project-harness/pull/416) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### F-131

**Every periodic procedure a project runs is declared with an interval, so it comes due**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-07: released in v12.2.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-07 (𖣂 NERV session): "schedule procedures too", then "all projects". The cross-project audit and gap review had no interval and last ran 2026-11-26; project-only procedures (𖣂 NERV's models review, night-run review, Gauntlet runs) are listed in prose only. The template already schedules any review declared as `reviews.<name>.days` (maintenance.md; check:freshness reports it, a solution coordinator's project_health shows it), but nothing asks a project to declare its own periodic procedures there, so a project-only procedure never comes due. |
| **Reproduce** | Write a project procedure that runs every week without a `reviews` entry: check:freshness never reports it due. |
| **Check** | `F-131-T01`: maintenance.md and the procedure index say every periodic procedure, project-only ones included, is declared in `reviews.<name>` (days, dir, doc); check:freshness lists a procedure page under docs/agents that names an interval but has no declaration. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-07: merged PRs #419 and release #422, green CI on main d70ff23; released in v12.2.0. 2026-12-07: released in 12.2.0 (#422); closes when the tag v12.2.0 is on GitHub. 2026-12-07: recorded. F-131-T01 next; each project declares its own on reconcile.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#416](https://github.com/voidbrain/project-harness/pull/416) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### F-132

**Parallel work names where a project keeps its agent queues, as data, not a hand-edited file**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-07: released in v12.2.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-07 (𖣂 NERV session), on an agent queue kept as a 44 KB hand-edited Markdown file outside every repository: "do we need more appropriate folders? organizaion? is md needed to be read by humans too? is the best file format btwn agents?", then "ok" to: a project names its queue store; data in JSON, prose in Markdown. parallel-work.md (F-128, "Handover") says the handover note goes "in the queue file" without saying where it lives or its format, so queues ended up as Markdown outside version control, repeating each repository's AGENTS.md rules. |
| **Reproduce** | Read core/docs/agents/parallel-work.md, "Batches" and "Handover": no location or format for the queue. |
| **Check** | `F-132-T01`: parallel-work.md says a project names its queue store in a project line (git for queue contents, an operational store for progress, the claims branch for holders), keeps queue data as JSON or in a tool and prose in Markdown, and links each repository's AGENTS.md instead of copying rules into a queue. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-07: merged PRs #417, #419 and release #422, green CI on main d70ff23; released in v12.2.0. 2026-12-07: released in 12.2.0 (#422); closes when the tag v12.2.0 is on GitHub. 2026-12-07: recorded. F-132-T01 next.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#417](https://github.com/voidbrain/project-harness/pull/417) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

## Closed 2026-12-08

### B-141

**new.mjs breaks a table cell on a backslash before a pipe; two patterns escape too little (CodeQL)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-08: released in v12.2.1.

| | |
|---|---|
| **Issue** | 2026-12-07: code scanning has open js/incomplete-sanitization alerts on core/tools/new.mjs and tools/new.mjs (lines 13 and 686) and two tests; NERV#1248 failed CodeQL on its copy. cell() escaped a pipe but not a backslash, so text with a backslash before a pipe split the table cell; checkHandoff escaped only parentheses in a label. |
| **Reproduce** | npm run new -- record F --issue 'Path a\\\|b' …: the Issue row reads a\\\\\|b |
| **Check** | B-141-T01: the test that fails first passes; the four alerts close on main; release 12.2.1 |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-08: #424 merged, main CI green, tag v12.2.1; released in v12.2.1. 2026-12-07: opened; first step B-141-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### B-143

**check-conventions counts a type-only import as a second definition of a registered name**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-08: released in v12.2.2.

| | |
|---|---|
| **Issue** | 2026-12-08, found by NERV F-184-T02 filling docs/entities.json: the F-130-T02 entity check matched 'type WorkGraphNode' inside 'import { type WorkGraphNode } from …' and reported ten false copies (every inline type import of a registered type). |
| **Reproduce** | A registry naming Step and a file with import { type Step } from '../core/steps': check:conventions reports Step defines owner-step again |
| **Check** | B-143-T01: the fixture with inline, renamed and re-exported type imports fails first, then passes; release 12.2.2 |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-08: #426 merged, main CI green, tag v12.2.2; released in v12.2.2. 2026-12-08: opened; first step B-143-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---

### F-096

**Stop committing generated backlog views**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟣 Very large |

💻 **→ Human action required: No**<br />Closed 2026-12-08: 2026-12-08 full audit: every step closed or verified (T01 and T06 closed, T02 to T05 verified); nothing open.

| | |
|---|---|
| **Issue** | Projects with source-owned work items commit generated views (`docs/BACKLOG.md`, recaps, totals) next to the sources they are built from. Every PR that touches a step regenerates them, so parallel PRs conflict on the generated file when their sources do not, and `merge-backlog.mjs` exists largely for that. Solution coordinators read the committed view on GitHub. Proposed by a solution coordinator, 2026-11-24. |
| **Reproduce** | Open two PRs that each change a different step file and rebuild the ledger: the second conflicts on `docs/BACKLOG.md` once the first merges. |
| **Check** | After the owner's decision: two PRs changing different steps merge without a conflict on a generated file; CI checks the sources and a fresh build; the published view keeps record links resolving; a coordinator reads it at a resolved commit or rebuilds it; one transition release ships both before committed views stop. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-08: 2026-12-08 full audit: every step closed or verified (T01 and T06 closed, T02 to T05 verified); nothing open. 2026-11-24: opened at the owner's instruction from the coordinator's proposal 2. It changes how every project works, so F-096-T01 is an owner decision on [the options page](../design/generated-views-decision-2026-11-24.md); nothing else starts before it. 2026-11-24: the owner chose option B (a generated `backlog-views` branch and a CI artifact on each PR) with the proposed answers to the three sub-questions, which the owner can still change; F-096-T01 closed. The plan already follows option B. 2026-11-25: F-096-T02 implemented: `workItems.views` (`committed`, the default, or `built`); with `built` the ledger is ignored by git, `work-items check` refuses a tracked or unignored ledger and writes a fresh build that the backlog checks then read; `work:pr` no longer commits it; the CI templates run `work-items check` before the backlog checks. Tests: `tools/test-work-items.mjs` "F-096-T02: …" (both modes; two PRs changing different records merge without a conflict). Not released: the transition release is F-096-T06. Review (design reviewer, fresh context, 2026-11-25): no blockers; fixed here: the work-items step now runs before the maintenance check (which reads the ledger), and a built view never chooses the header among same-day reconcile entries (test "F-096-T02: with built views, the header never follows the view on disk"). Left to F-096-T04, which owns them: check-backlog's comparison with `origin/main:docs/BACKLOG.md` (empty in built mode, so the stale "this PR" check weakens), check-freshness's header, and the dependency, queue, reconcile-draft and merge-backlog readers outside CI. 2026-11-25: F-096-T02 verified (#260 merged on green CI). F-096-T03 stopped before publishing: the `GITHUB_TOKEN` cannot be limited to one branch and the template's shipped workflows must stay `contents: read` (`check-template` check 5), so how CI may write `backlog-views` is an owner decision ([options](../design/backlog-views-publish-permission-2026-11-25.md)); the PR artifact part does not wait on it. 2026-11-25: the owner chose option A ([decision](../design/backlog-views-publish-permission-2026-11-25.md)). F-096-T03 implemented: `work-items publish` writes the checked-out tree plus the built ledger as a child of the previous `backlog-views` commit and pushes it as a fast-forward (no change, no commit); the new `core/.github/workflows/backlog-views.yml` runs it on push to `main` only, the one job with `contents: write`, which `check-template` allows and nothing else; the Angular CI template attaches the built ledger to each run as the `backlog-views` artifact. Tests: `tools/test-work-items.mjs` "F-096-T03: …"; the workflow contract was checked against six mutations (a PR trigger, a force-push, a second writing job, another concurrency group, an extra permission, a secret), each refused. Review (design reviewer, fresh context, 2026-11-25): two blockers, fixed: `check-template` now requires the publisher's exact reviewed text (comments aside), so no other trigger, job, scope, step or expression passes; should-fix fixed: the branch is listed by its exact ref, and a rerun of an older `main` run does not publish over newer views (tests "F-096-T03: publishViews matches its branch exactly …"). Left to their steps: copying `backlog-views.yml` in the adoption notes (F-096-T06), the solution CI artifact (F-096-T05). 2026-11-25: F-096-T03 verified (#262 merged on green CI). F-096-T04 implemented: with built views every ledger reader builds a fresh view before reading (`check-backlog`, `check-freshness`, the dependency, queue and maintenance checks; `reconcile-draft` in memory, as it never writes), a built view is never an input to its rebuild (the recap carry-over is skipped), and `check-backlog` compares with the published `origin/backlog-views` ledger instead of `main`'s; session start, review step 1 and pull requests say so; `merge-backlog` is left for hand-written ledgers; the README template links the published view. `core/AGENTS.md` names no ledger link, so it is unchanged. Test: `tools/test-work-items.mjs` "F-096-T04: …" runs each reader as copied against a stale view. The agent-behaviour rerun the impact map asks for (review step 1 changed) runs on the owner's runner: `npm run behaviour -- run --runner="<agent command>"`. Review (design reviewer, fresh context, 2026-11-25): no blockers; should-fix fixed: the test now proves `reconcile-draft` finds the built header, `check-freshness` reports a view it cannot build and goes on, and `check-backlog` says when `origin/backlog-views` is missing. The AGENTS part of the acceptance holds without a change: `core/AGENTS.md` links only BACKLOG-RULES, never the ledger. 2026-11-25: F-096-T05 implemented: for a repository whose stamp at the resolved commit sets built views, `solution.mjs` reads the publication of exactly that commit from `backlog-views` (locally as last fetched, remotely through GitHub) or, locally, rebuilds it in memory with the coordinator's own `tools/work-items.mjs`; the Source table names the way and the commit; a view obtained neither way makes the source Unknown with the reason. Record links point to the publication, or to the record source when rebuilt. The solution CI template runs `work-items check` first and attaches the built view. Tests: `tools/test-profiles.mjs` "F-096-T05: …"; two older remote mocks now answer 404 for the component's `.harness.json`, which the reader asks for (deliberate requirement change). Review (design reviewer, fresh context, 2026-11-25): no blockers; should-fix fixed with failing-first tests: a publication is trusted only when its tree is the source tree plus the ledger (locally `git diff`, remotely the trees API), the remote search pages through the newest 1,000 publications, and the CI condition also requires `workItems.enabled`; an invalid stamp is named. 2026-11-25: F-096-T05 verified (#270 green). F-096-T06: the transition release 10.14.0 ships every part opt-in, with adoption notes in `docs/apply/built-views.md` and the CHANGELOG reconcile step for projects and coordinators. Remaining in F-096-T06: the later major release that stops committing views; when it ships is the owner's call. The owner's agent-behaviour rerun (review step 1 changed) is still due. 2026-11-26: the owner chose Claude Code (`claude -p`) as the behaviour runner (coordinator audit 2026-11-26, proposal 4) and the template's `.harness.json` `behaviour.runner` now names it (B-124 PR); the rerun is still the owner's to start: it is a paid campaign (10 scenarios x `behaviour.times` 3 = 30 agent runs, doubled with `--rules-ref`), not started here: `npm run behaviour -- run`. Review (design reviewer, fresh context, 2026-11-25): no blockers; should-fix fixed: going back also deletes the publishing workflow, the moved F-078 paragraph is back in `optional-b.md`, the `work:build` script is named, the first publication and the README link's 404 until then are stated, the ledger and its publisher land in one PR, and the CI steps name the `id: views` gate. 2026-11-25: owner decision on the major release that stops committing views (F-096-T06): ship it only when (1) the template backlog is empty and every project has reconciled to the latest release, and (2) NERV has run with `workItems.views: "built"` for about 10 merged PRs with no view incident (missing or stale view, broken link, check failure, coordinator misreading).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#253](https://github.com/voidbrain/project-harness/pull/253); [#260](https://github.com/voidbrain/project-harness/pull/260); [#261](https://github.com/voidbrain/project-harness/pull/261); [#262](https://github.com/voidbrain/project-harness/pull/262); [#264](https://github.com/voidbrain/project-harness/pull/264); [#270](https://github.com/voidbrain/project-harness/pull/270); [#271](https://github.com/voidbrain/project-harness/pull/271); [#272](https://github.com/voidbrain/project-harness/pull/272) |
| Opened | 2026-11-24 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### F-116

**coordinator:F-020 policy changes C12, C13, C14: behaviour runs for rule changes, reconcile when the template backlog is empty, search before proposing**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-08: 2026-12-08 full audit: every step closed or verified (T01 to T04 closed, T05 and T06 verified); released in v10.28.0.

| | |
|---|---|
| **Issue** | The owner accepted C12, C13 and C14 of the coordinator's coherence review (2026-12-02, chat "F-020 ok"). They are rule changes: C12 a behaviour run is required for a rule change and the PR says which kind (also F-112-T02); C13 projects reconcile a harness release only once the template backlog is empty, a safety or privacy fix at once (`check-harness` says when it waits); C14 search the backlogs before proposing a record and cite the existing ID. Rule review, "Before and after a rule change": one before-and-after run with the held-out set before the release. |
| **Reproduce** | Before: none of the three rules is written in the template (they lived in agent memory only). |
| **Check** | The rules are written once each (behaviour-checks, session-start, core AGENTS.md "Work tracking"); the `check-harness` fixture test passes; a scenario for C14 exists; the before-and-after run shows no held-out regression; then a minor release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-08: 2026-12-08 full audit: every step closed or verified (T01 to T04 closed, T05 and T06 verified); released in v10.28.0. 2026-12-03: released as v10.28.0 (#335, tag on main `5533527`, GitHub release published); F-116-T05 behaviour run recorded on its step. Earlier, 2026-12-02: F-116-T03 implemented in #335 (`search-before-proposing` scenario, its grader proven by fixture tests; not run with an agent). F-116-T04 closed: the owner answered "Sonnet, at night" in chat, so F-116-T05 runs on Sonnet from the coordinator's night script, night of 2026-12-03/04, about 78 sessions. Earlier, 2026-12-02: F-116-T01 and F-116-T02 implemented in the PR that opens this record, not released. Next: F-116-T03 (C14 scenario), then F-116-T04, the behaviour run: it waits for the owner's OK because it spends many agent sessions (every scenario, `behaviour.times` runs, before and after). No release until it passes.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | coordinator:F-020 proposals C12–C14; [#335](https://github.com/voidbrain/project-harness/pull/335); [#343](https://github.com/voidbrain/project-harness/pull/343) |
| Components | coordinator:F-020, project-harness:F-112 |
| Opened | 2026-12-02 |
| Verification | Pending |
| Reviewed | 2026-12-02 |

</details>

---

### F-111

**Three behaviour scenarios for the 2026-11-26 slips: copied page named by a step, owner decision vs older record, primary checkout**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-08: archived on 2026-12-08: closed on 2026-12-06 in the Batch #4 verify sweep (all steps closed on green main CI run 47692344431) but left active.

| | |
|---|---|
| **Issue** | The coherence friction measurement (coordinator F-020-T03) found three real slips of 2026-11-26 that no behaviour scenario covers: a step named a copied harness page and the copy was forked without asking; an owner decision was contradicted by an older record that stayed unchanged; the primary checkout was edited or switched off `main`. Owner decision 2026-11-26, chat "F-020-T05 suggestions ok" (proposals 4 to 6): add the scenarios AFTER the freeze. They are test cases for rules that already exist: no rule, procedure or check is added. |
| **Reproduce** | Read the friction measurement: `docs/reviews/2026-11-coherence/friction.md` in the coordinator repository ([coordinator#117](https://github.com/voidbrain/coordinator/pull/117)). |
| **Check** | Three scenarios exist, each with a grader test, and each fails a run that repeats the slip and passes a run that follows the rule (F-111-T01 to T03). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-08: archived on 2026-12-08: closed on 2026-12-06 in the Batch #4 verify sweep (all steps closed on green main CI run 47692344431) but left active. Closed 2026-12-06 (Batch #4 verify sweep): all three scenarios (F-111-T01 #391, F-111-T02 #401, F-111-T03 #402) closed on green main CI run 47692344431. 2026-12-05: F-111-T01 implemented in #391: scenario copied-page-named-in-step in core/tools/behaviour.mjs with its examples and a test committed failing first (a project line passes, a fork fails, a scripted runner passes it 3 of 3); no rule text changed. A real-model run waits on the owner's approval, as the other behaviour runs do. Planned only. Blocked by coordinator:F-020-T06 (the freeze lifts when the F-020 coherence review completes). Next: F-111-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [coordinator#117](https://github.com/voidbrain/coordinator/pull/117); owner decision 2026-11-26, chat "F-020-T05 suggestions ok"; [#322](https://github.com/voidbrain/project-harness/pull/322); [#401](https://github.com/voidbrain/project-harness/pull/401); [#402](https://github.com/voidbrain/project-harness/pull/402), [#409](https://github.com/voidbrain/project-harness/pull/409) (verify sweep) |
| Components | coordinator:F-020 |
| Opened | 2026-11-26 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all three scenarios (F-111-T01 #391, F-111-T02 #401, F-111-T03 #402) closed on green main CI run 47692344431. |
| Reviewed | 2026-12-06 |

</details>

---
### F-128

**Parallel-work procedure: closed batches, closing sweeps and agent handovers**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-08: archived on 2026-12-08: closed on 2026-12-06 (#407, CI run 47689895377) but left active.

| | |
|---|---|
| **Issue** | Owner approved 2026-12-06 ("I'd also add the batch rule ok. and clean every end", "there should be a handover rule", and closing eligible parent records in closing/verify sweeps): the parallel-work procedure covers landing queues and claims, but does not define closed agent batches, closing sweeps, end-of-batch clean-up and reporting, or agent-to-agent queue handovers. |
| **Reproduce** | Read `core/docs/agents/parallel-work.md`: there is no "Batches" or "Handover" section. |
| **Check** | `core/docs/agents/parallel-work.md` and its mirrored `docs/agents/parallel-work.md` include the "Batches" (including closing-sweep parent-record closure) and "Handover" sections with every owner-approved requirement; all repository checks (`check:fast`, `check:rules`, `check:work`, `test`) pass. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-08: archived on 2026-12-08: closed on 2026-12-06 (#407, CI run 47689895377) but left active. Closed 2026-12-06: F-128-T01 and F-128-T02 merged in #407 (CI run 47689895377 green); Batches and Handover sections added to core/docs/agents/parallel-work.md and docs/agents/parallel-work.md. 2026-12-06: recorded and implemented F-128-T01 (Batches) and F-128-T02 (Handover) in `core/docs/agents/parallel-work.md` and `docs/agents/parallel-work.md`. Reconciliation into consumer repositories happens later with the template release.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#407](https://github.com/voidbrain/project-harness/pull/407) (F-128-T01, F-128-T02), [#408](https://github.com/voidbrain/project-harness/pull/408) (closing sweep) |
| Opened | 2026-12-06 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06: F-128-T01 and F-128-T02 merged in #407 (CI run 47689895377 green); Batches and Handover sections added to core/docs/agents/parallel-work.md and docs/agents/parallel-work.md. |
| Reviewed | 2026-12-06 |

</details>

---

## Closed 2026-12-09

### B-149

**new.mjs creates step T100, which work-items refuses as an invalid task filename**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-09: Duplicate of B-147 (the same defect, recorded earlier: new.mjs writes a 100th step that check:work refuses); the work continues in B-147.

| | |
|---|---|
| **Issue** | 2026-12-09, in NERV: node tools/new.mjs step F-164 wrote docs/work/tasks/F-164-T100.json because F-164 already had T01 to T99; then check:fast failed with 'Invalid task filename' (tools/work-items.mjs: TASK = /^[BF]-\\d{3}-T\\d{2}$/). A step ID has two digits by design, so a record holds at most 99 steps; new.mjs does not know the limit. |
| **Reproduce** | In a project with a record that has T99, run node tools/new.mjs step <record> …: it writes T100, and check:fast fails. |
| **Check** | B-149-T01: a test committed failing first; new.mjs step refuses past T99 with one line that says the record has used its 99 step numbers and to continue in a new record (naming the command), and writes nothing; BACKLOG-RULES says a record holds at most 99 steps; released in a patch |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-09: Duplicate of B-147 (the same defect, recorded earlier: new.mjs writes a 100th step that check:work refuses); the work continues in B-147. 2026-12-09: opened; first step B-149-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

## Closed 2026-12-10

### B-156

**An owner step that still waits shows no mark in Procedures or Decisions**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-10: released in v12.9.0.

| | |
|---|---|
| **Issue** | Found 2026-12-10 migrating NERV's records (nerv#1415, F-190-T01): F-004, F-016, F-157 and F-193 lost the 🧑‍🔧 their hand-written ledger showed, because work-items marks Procedures and Decisions only for a ready owner step (F-068: every prerequisite verified or closed, no notBefore ahead). The owner decided on 2026-12-10, in the NERV session: "Show it from the start": a record with an open owner step shows its mark at once, with ⏳ while the step still waits, as the Agent cell and the steps table already do. |
| **Reproduce** | A record whose only open owner step (ownerKind procedure) depends on an open step: its Procedures cell reads —. |
| **Check** | B-156-T01: failing tests first: an open owner step that waits shows ⏳ 🧑‍🔧 (or ⏳ 🤔) in its record's cell, a ready one 🧑‍🔧 / 🤔 as before (ready wins in a cell); check-backlog and backlog-queue read ⏳ 🧑‍🔧 like 🧑‍🔧; F-068's test changes deliberately (owner decision); docs say so; a minor release |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-10: #460 merged green CI after two fresh-context reviews; v12.9.0 released 2026-12-10; steps.md wording in 12.9.1; released in v12.9.0. 2026-12-10: release 12.9.0 prepared (VERSION, CHANGELOG). 2026-12-10: opened; first step B-156-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

## Closed 2026-12-13

### B-146

**check:freshness fails CI on a due enforced audit with no error line**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-13: Health sweep 2026-12-13: every step closed with its PR merged on green CI and a green main run (see each step).

| | |
|---|---|
| **Issue** | Found in the full audit of 2026-12-08: with audit.enforce true, the day the 7-day interval runs out every PR's check job fails (#431, run 48098047422); the reason is printed only as a warning ('Audit areas due …') and the job ends with 'Process completed with exit code 1', so the log names no failing rule. |
| **Reproduce** | audit.enforce true and the last full report 7 days old: npm run check:freshness -- --github exits 1, and its only ::error line is the runner's exit code |
| **Check** | B-146-T01: a failing test first; an enforced due audit prints an error (::error in --github) naming the due areas and the command that clears it; exit code unchanged |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-13: Health sweep 2026-12-13: every step closed with its PR merged on green CI and a green main run (see each step). 2026-12-08: opened; first step B-146-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---

### B-148

**merge-when-green updates every behind PR in its list at once, past the two-in-CI rule**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-13: Health sweep 2026-12-13: every step closed with its PR merged on green CI and a green main run (see each step).

| | |
|---|---|
| **Issue** | NERV, 2026-12-09 about 06:00: `node tools/merge-when-green.mjs` with 27 green PRs updated all 27 branches within minutes, so 27 CI runs queued together; nothing merged for over 90 minutes while the runners worked through them, and every merge then left the others behind again. parallel-work.md, Landing queue, says at most two PRs in CI: the one being merged and the next one warming up |
| **Reproduce** | Give the tool several PRs that are behind the base; each is updated in its first pass, not only the next two |
| **Check** | B-148-T01: a failing test first with three behind PRs: the tool updates only the first two, and the third only once the first has merged or stopped |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-13: Health sweep 2026-12-13: every step closed with its PR merged on green CI and a green main run (see each step). 2026-12-09: opened; first step B-148-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### B-144

**reconcile:draft reports a PR named only in a step's prs as named by no record**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-13: Health sweep 2026-12-13: every step closed with its PR merged on green CI and a green main run (see each step).

| | |
|---|---|
| **Issue** | 2026-12-08, NERV reconciliation of #1146–#1253: tools/reconcile-draft.mjs namers() looks for #N or a pull URL in records, step files and archives, but a step file stores its PRs as "prs": [{"pr": N}], so 11 PRs named in step files (e.g. #1240 in F-184-T02) were flagged 'named by no record'. |
| **Reproduce** | A step with prs [{pr: 7}] and no #7 in any prose: npm run reconcile:draft flags #7 as named by no record |
| **Check** | B-144-T01: a fixture whose PR is named only in a step's prs fails first; the draft then names that step's record |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-13: Health sweep 2026-12-13: every step closed with its PR merged on green CI and a green main run (see each step). 2026-12-08: opened; first step B-144-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---

### B-153

**The template's backlog-views publisher pins setup-node 7.1.0, and Dependabot cannot bump it**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-13: Health sweep 2026-12-13: every step closed with its PR merged on green CI and a green main run (see each step).

| | |
|---|---|
| **Issue** | Found 2026-12-10 landing Dependabot #395 (setup-node 7.1.0 to 7.2.0): check-template requires core/.github/workflows/backlog-views.yml to be exactly the reviewed publisher (owner decision 2026-11-25, option A), so the bump in that file failed the template check and was taken back; every other workflow is on 7.2.0. Each future action bump will hit the same wall. |
| **Reproduce** | Dependabot bumps actions/setup-node in core/.github/workflows/backlog-views.yml: node tools/check-template.mjs fails with 'must be exactly the reviewed backlog-views publisher'. |
| **Check** | B-153-T01: the reviewed publisher allows a pinned action's commit to change (the check compares the file with its action pins normalised, or reads the reviewed text from one place that a pin bump updates too), with a failing test first; setup-node 7.2.0 in backlog-views.yml; a patch release |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-13: Health sweep 2026-12-13: every step closed with its PR merged on green CI and a green main run (see each step). 2026-12-10: release 12.8.2 prepared (VERSION, CHANGELOG). 2026-12-10: opened; first step B-153-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### B-139

**deps:audit reads a large npm audit answer as unknown**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-13: released in v12.10.0.

| | |
|---|---|
| **Issue** | Found 2026-12-05 by the post-merge review of #388 (F-106-T01): core/tools/dependency-audit.mjs runs npm audit through spawnSync with the default 1 MB maxBuffer. A project whose audit answer is larger (many moderate findings) gets ENOBUFS, reads unknown and is told to run it again online, so a real critical finding is never shown and enforce fails for the wrong reason. |
| **Reproduce** | Put a fake npm first on PATH that prints a valid 1.5 MB npm audit --json answer with one critical and 4000 moderate findings, then run node core/tools/dependency-audit.mjs: it prints 'Dependency audit unknown … (spawnSync npm ENOBUFS)'. |
| **Check** | A fixture with an answer over 1 MB and one critical finding reports the critical finding (exit 1 under enforce, 0 under warn); the test fails on the current tool first; the buffer limit follows the neighbouring tools (ci-status.mjs, backlog-index.mjs). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-13: Step closed on green CI (#465, released in v12.10.0); kept open in #481 only for tools/test-new.mjs, which seeds its own record since B-166; released in v12.10.0. 2026-12-05: opened; first step B-139-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---

### B-147

**new.mjs writes a 100th step that check:work refuses**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-13: released in v12.10.0.

| | |
|---|---|
| **Issue** | Found 2026-12-08 in nerv (F-164, 99 steps): node tools/new.mjs step F-164 wrote F-164-T100.json; check:work then fails with 'Invalid task filename', because TASK and the filename check allow two digits (T\\\\d{2}) and new.mjs reads only f.slice(7, 9). A record that reaches 99 steps cannot take another. |
| **Reproduce** | In a fixture with a record whose steps run to T99: node tools/new.mjs step <record> … writes <record>-T100.json; npm run check:work fails 'Invalid task filename' |
| **Check** | B-147-T01: a failing test first; new.mjs refuses a 100th step with a clear message (open a follow-up record), or the ID format takes three digits everywhere; decide which with the owner if it changes the format |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-13: Step closed on green CI (#465, released in v12.10.0); kept open in #481 only for tools/test-new.mjs, which seeds its own record since B-166; released in v12.10.0. 2026-12-08: opened; first step B-147-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---

### B-150

**new.mjs writes steps without an area, so every new step lands in misc**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-13: released in v12.10.0.

| | |
|---|---|
| **Issue** | 2026-12-09, in NERV: 162 steps (124 h left) sat in the area misc, because a step's area lives in its task file (areas) and new.mjs record and new.mjs step take no area; every step created after docs/areas.json was set up fell into misc and made it NERV's largest area. NERV gave its open steps the area of their record by hand. |
| **Reproduce** | In a project with docs/areas.json, run node tools/new.mjs step <record> … : the task file has no areas. |
| **Check** | B-150-T01: a test committed failing first; new.mjs record and step take --area (one of docs/areas.json); a new step without --area takes the area of its record's other steps; when the project has docs/areas.json and none can be found, new.mjs refuses and lists the areas; check:backlog warns on an open step with no area in such a project; released in a minor (12.10.0: new.mjs refuses a record or step without an area where docs/areas.json exists) |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-13: Step closed on green CI (#465, released in v12.10.0); kept open in #481 only for tools/test-new.mjs, which seeds its own record since B-166; released in v12.10.0. 2026-12-09: opened; first step B-150-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

<a id="archive-week-2026-12-14"></a>
## Closed 2026-12-14

### B-135

**backlog-index counts another repository's PR written in text ("NERV #404") as this repository's PR**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v12.8.0.

| | |
|---|---|
| **Issue** | The live index lists project-harness "#400: GitHub returned HTTP 404" and "#404: …" (2026-12-04, from coordinator:B-011). docs/archive/backlog-2026.md B-022 to B-026 say "NERV #404" and "NERV #400" in their PR / evidence text; prsIn in core/tools/backlog-index.mjs takes every bare #N not after a word character as a PR of this repository, so "NERV #404" (a space between) counts, and the index asks voidbrain/project-harness for PR 404. |
| **Reproduce** | sqlite3 ~/.coordinator-index/index.sqlite "select item, number from prs where repo='project-harness' and number in (400,404)" lists B-022, B-024, B-025, B-026 from docs/archive/backlog-2026.md. |
| **Check** | A test with a PR / evidence field naming "NERV #404", "nerv#974" and "Harness #350" yields no PR for this repository, while "#12" and a link to this repository's /pull/12 still do; released and reconciled into coordinator, where the Workshop's Source problems no longer list #400 and #404 |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: B-135-T01 merged with green CI (#457); its coordinator follow-up is the coordinator's own record; released in v12.8.0. 2026-12-04: opened; first step B-135-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-04 |
| Verification | Pending |
| Reviewed | 2026-12-04 |

</details>

---

### B-138

**check-harness says to copy a template file the release removed**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v12.10.0.

| | |
|---|---|
| **Issue** | Found 2026-12-05 writing F-122-T02's upgrade notes: when a release deletes a copied file from the template (F-122 removes core/docs/agents/solution-dashboard.md, solution-dashboard-views.md and solution-gaps.md), tools/check-harness.mjs compares the project's copy with the missing source and warns 'template vX updated it; copy <source> from the template', a file that no longer exists. The project is told to do the impossible instead of deleting the copy. |
| **Reproduce** | In a test project stamped on a tag that copies core/docs/agents/solution-gaps.md, point at a later tag that removed it (any tag after F-122 ships) and run node tools/check-harness.mjs: it prints the 'updated it; copy' warning for a source the tag does not have. |
| **Check** | A copied file whose source is absent at the latest tag is reported as removed by the template (delete it and drop it from copied, see the CHANGELOG), never as an update to copy; a fixture test in tools/test-tools.mjs fails on the current tool and passes after; --strict still fails until the copy is gone. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: B-138-T01 merged with green CI, test failing first in tools/test-tools.mjs; released in v12.10.0. 2026-12-05: opened; first step B-138-T01. PR / evidence: [#398](https://github.com/voidbrain/project-harness/pull/398)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---

### F-126

**A step can wait for a date: notBefore**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v12.3.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-04 in a 𖣂 nerv session: coordinator:F-024-T08 (two weeks of measurements after F-024-T07, closed 2026-12-01) shows as Available, 'now', second in the graph, though its report cannot start before 2026-12-15. A step has no way to say it waits for a date, so every view counts a calendar wait as work to start. |
| **Reproduce** | coordinator docs/work/tasks/F-024-T08.json: dependsOn F-024-T07 (closed), no date field; the live index graph shows it Available, 'now'. |
| **Check** | The task schema takes an optional notBefore (YYYY-MM-DD); check:work validates it; the ledger and the dashboard views read a step with a future notBefore as Waiting until that date, never Ready; tests committed failing first; released, so coordinator:F-033 and 𖣂 nerv read it |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: F-126-T01 merged with green CI, tests failing first; notBefore read by the ledger and views; released in v12.3.0. 2026-12-04: opened; first step F-126-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-04 |
| Verification | Pending |
| Reviewed | 2026-12-04 |

</details>

---

### F-137

**Structured improvement proposals that a dashboard can list and answer**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v12.11.0.

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-164-T11 lists a step's proposals in its task panel with Accept, Decline and Inspect more (owner 2026-12-03 added Postpone until a date and Re-evaluate), and sends the answers as one PR per panel to the owning repository. The format is already decided in 𖣂 NERV docs/decisions/workshop-v2.md §7 (decided): an optional fenced ` ```proposals ` block in a record or document, one entry per proposal (`id` unique in the record, `title`, `detail`, optional `doc`, `status`, and `decided` and `evidence` once decided), a task `proposals` field pointing at it, and `check:backlog` validating it; "a harness change first (🦺), then the coordinator serves the open proposals per step, then NERV shows them". No harness step built it. |
| **Reproduce** | Search core/tools and core/docs for a `proposals` block or a task `proposals` field: there is none; check:backlog accepts any text. |
| **Check** | A record or document can hold a ` ```proposals ` block and a task can point at it, as the decision says; check:backlog fails on a malformed block (missing id or title, duplicate id, unknown status, a decided status without `decided` and `evidence`, a postponed one without its date); the procedures that propose write blocks; a release ships it |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: F-137-T01 and F-137-T02 merged with green CI; proposals block validated by check:backlog; released in v12.11.0. 2026-12-09: opened; first step F-137-T01. Same day, rewritten to follow the decided format (NERV workshop-v2 §7) instead of a new design: the first version proposed one file per project and a design step, which the decision had already settled.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### B-145

**Two Dependabot PRs open since 2026-12-05 and named by no record**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: #383 (minimatch) and #395 (setup-node 7.2.0) merged 2026-12-10 with green CI; the setup-node pin is the one check-template expects; #466 superseded by #483 and closed; npm audit --audit-level=moderate finds 0 vulnerabilities (2026-12-14).

| | |
|---|---|
| **Issue** | Found in the full audit of 2026-12-08: #383 (minimatch 11.0.9 to 11.0.10, dev; it fixes the low advisory GHSA-3924-r96c-gp9w that npm audit reports) fails check in 18 s (run 47514351406, cause not read yet); #395 (actions/setup-node 7.1.0 to 7.2.0) is green but changes a reviewed CI action pin (.harness.json ciActionPins). |
| **Reproduce** | gh pr list -R voidbrain/project-harness --state open: #383 and #395, both from 2026-12-05; npm audit --audit-level=moderate lists the minimatch advisory |
| **Check** | B-145-T01: #383 rebased and green or closed with its reason; #395 landed with its pin recorded in ciActionPins, or closed with its reason; npm audit clean |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: #383 (minimatch) and #395 (setup-node 7.2.0) merged 2026-12-10 with green CI; the setup-node pin is the one check-template expects; #466 superseded by #483 and closed; npm audit --audit-level=moderate finds 0 vulnerabilities (2026-12-14). 2026-12-14: B-145-T01 done: both Dependabot PRs merged 2026-12-10, #466 superseded by #483. 2026-12-08: opened; first step B-145-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---

### B-166

**tools/test-new.mjs reads open records of this repository, so closing them breaks CI**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: B-166-T01 merged in #485 with green CI: test-new.mjs seeds its own record; B-139, B-147 and B-150 archived (test-only change, no release needed).

| | |
|---|---|
| **Issue** | Found 2026-12-13 in the solution health sweep (#481): archiving B-139, B-147 and B-150 with work:close (every step closed on green CI) failed the check job: tools/test-new.mjs copies the repository and runs new.mjs against those live records ('No record B-139 to add a step to'; the B-147 99-step and B-150 --area tests). The three records were kept open in #481 only so CI passes; any later closing sweep hits the same failure. |
| **Reproduce** | Archive B-139 (node tools/work-items.mjs close B-139 --evidence=x) and run npm run test:tools: three tests in tools/test-new.mjs fail. |
| **Check** | B-166-T01: the B-139, B-147, B-150 and B-162 tests build their own fixture records instead of reading this repository's open ones; then B-139, B-147 and B-150 are archived. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: B-166-T01 merged in #485 with green CI: test-new.mjs seeds its own record; B-139, B-147 and B-150 archived (test-only change, no release needed). 2026-12-13: B-166-T01 implemented (Harness queue batch 2): test-new.mjs seeds its own record; B-139, B-147 and B-150 archived. 2026-12-13: opened; first step B-166-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### B-142

**Six open code-scanning alerts on main: regex built from input in work-usage.mjs, code sanitization in two tests**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v13.2.0.

| | |
|---|---|
| **Issue** | 2026-12-07 (found closing B-141): open js/regex-injection on core/tools/work-usage.mjs:975 and its tools copy (the task check builds a RegExp from opts.item; already limited to unallocated or a B-/F- ID on the line before, so not exploitable, but flagged), and js/bad-code-sanitization on tools/test-work-items.mjs:236 and tools/test-profiles.mjs:431, open since 2026-12-05. A project copying work-usage.mjs inherits the alert. |
| **Reproduce** | gh api repos/voidbrain/project-harness/code-scanning/alerts?state=open |
| **Check** | B-142-T01: the task check compares strings instead of building a regex, the two tests stop generating code from strings, a failing test first where behaviour changes; the six alerts close on main without a dismissal |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Merged and released in v13.2.0 (#490), landed by the lander with every check green; released in v13.2.0. 2026-12-13: B-142-T01 implemented in [#483](https://github.com/voidbrain/project-harness/pull/483): string comparison in work-usage.mjs (core and copy) with a refusal test; the two tests read their values from data files; also download-artifact 8.0.2 in backlog-views.yml (supersedes Dependabot #466). Consumers lose their work-usage alert when they reconcile to the release that carries it. 2026-12-07: opened; first step B-142-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### B-158

**merge-when-green gives up on a large PR: the compare answer overflows Node's 1 MiB buffer (ENOBUFS)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v13.2.0.

| | |
|---|---|
| **Issue** | Found 2026-12-10 landing nerv #1415 (NERV on 12.9.1, every record migrated to JSON, a few thousand changed files): core/tools/merge-when-green.mjs reads GitHub's compare (repos/…/compare/base...head) through execFileSync with the default 1 MiB maxBuffer only to take behind_by; the answer carries every file's patch, so a large PR or train gets spawnSync gh ENOBUFS ten rounds in a row and the lander exits 1 ('gh failed 10 times in a row') with the PR green and unmerged. Same family as B-157 (guard.mjs) and B-139 (dependency-audit.mjs). |
| **Reproduce** | Put a fake gh first on PATH whose api repos/…/compare answer is valid JSON over 1 MiB (behind_by 0, many files with patches) and whose pr view answers a green, mergeable PR; run node core/tools/merge-when-green.mjs 1: it prints '#1: gh failed 10 times in a row: spawnSync gh ENOBUFS' instead of merging. |
| **Check** | B-158-T01: test first (a compare answer over 1 MiB, the PR merges); then the compare call asks only for behind_by (gh api --jq .behind_by) or reads with a large maxBuffer like the neighbouring tools; a train's watch uses the same call. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Merged and released in v13.2.0 (#490), landed by the lander with every check green; released in v13.2.0. 2026-12-13: B-158-T01 implemented (Harness queue batch 1, #484; test failing first): the lander reads gh answers with a 256 MiB buffer. 2026-12-10: opened; first step B-158-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### B-159

**work-items pr refuses a JSON record: it looks for the PR / evidence row the migration removed**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v13.2.0.

| | |
|---|---|
| **Issue** | Found 2026-12-10 in nerv (on 12.9.1 after work-items migrate): node tools/work-items.mjs pr F-195 -- … stops with 'F-195: no PR / evidence row' because nameRecordPr (core/tools/work-items.mjs) still edits the Markdown table row, which a JSON-and-prose record no longer has; given step IDs it answers 'Name records as B-049 or F-091'. The agent then opens the PR by hand and writes each step's prs entry itself (nerv #1441, #1442), losing the predicted-number and follow-up-commit guarantees of work:pr. |
| **Reproduce** | In a fixture with records as JSON and prose (after work-items migrate) and one open step, run node core/tools/work-items.mjs pr B-001 -- --title t --body b with a fake gh: it throws 'B-001: no PR / evidence row'. |
| **Check** | B-159-T01: test first (a JSON record and its open steps; work:pr names the predicted PR in each open step's prs and opens the PR; a taken number gets the follow-up commit); Markdown records keep today's behaviour. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Merged and released in v13.2.0 (#490), landed by the lander with every check green; released in v13.2.0. 2026-12-13: B-159-T01 implemented (Harness queue batch 2, #485; test failing first): work:pr names the PR in a JSON record's open steps. 2026-12-10: opened; first step B-159-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### B-162

**new.mjs takes the next ID from main only, so parallel PRs get the same record and step numbers**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v13.2.0.

| | |
|---|---|
| **Issue** | 2026-12-12, NERV: the main session's records collided with open PRs four times in one day (B-331 became B-332, B-337/B-338 became B-340/B-341, B-340 became B-342, F-185-T20/T21 became T22/T23): tools/new.mjs numbers from the files on the current branch, while parallel agents and records PRs hold the next numbers on open branches |
| **Reproduce** | Open a PR that adds B-050; on another branch from main run node tools/new.mjs record B …: it writes B-050 again |
| **Check** | Test committed failing first: new.mjs also reads the IDs added by the repository's open PRs (gh pr list and their changed docs/work files, when gh answers) and skips them; without gh it says it could not check open PRs; check:work fails a PR whose new ID is already on main |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Merged and released in v13.2.0 (#490), landed by the lander with every check green; released in v13.2.0. 2026-12-13: B-162-T01 implemented (Queue C batch 5, #479; tests failing first): new.mjs skips the IDs open PRs add and says when gh does not answer; check:work refuses an ID already on main. 2026-12-12: opened; first step B-162-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### B-163

**Merged worktrees pile up: nothing removes or lists them, though the rules say agents delete merged branches and their worktrees**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v13.2.0.

| | |
|---|---|
| **Issue** | 2026-12-13 in ~/Projects/NERV: 141 clean worktrees whose branch was merged (or whose PR merged) were still on disk across NERV, Bricks, Harness, Coordinator, Clay, Blueprints and FPVBuddy, removed by the main session after the owner's OK. AGENTS.md lets agents delete merged branches and their worktrees, but subagents end without doing it, release and records worktrees are left behind, and check:freshness lists merged branches but not worktrees, so nobody sees them. Owner: 'why they not removed auto? not in rules?' |
| **Reproduce** | Merge a PR made from a worktree, end the session: the worktree stays; check:freshness does not name it |
| **Check** | check:freshness lists every worktree of this repository whose branch is merged or gone on origin and that has no uncommitted or unpushed work, with the command that removes them; the lander removes the worktree of the PR it lands when it is clean; the sub-agent brief (new.mjs brief) ends with removing its own worktree; tests across freshness, the lander and the brief |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Merged and released in v13.2.0 (#490), landed by the lander with every check green; released in v13.2.0. 2026-12-13: B-163-T01 implemented (Harness queue batch 1, #484; tests failing first): freshness names merged clean worktrees, the lander removes a landed PR's clean worktree, the brief ends with the worktree. 2026-12-13: opened; first step B-163-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### B-164

**check:work accepts a legacy Markdown record in a repository whose records are JSON and prose**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v13.2.0.

| | |
|---|---|
| **Issue** | Found 2026-12-13 in the solution health sweep: after work-items migrate, a record added from a branch cut before the migration stays a legacy Markdown table with no JSON file, and check:work, check:backlog and check:fast all pass. Seen in this repository (B-145, B-146, B-147, F-133, added 2026-12-08, migrated by hand in the sweep) and in nerv (F-203, added 2026-12-10). The build still renders them, so nobody notices; their status and effort come from table rows the migration was made to remove. |
| **Reproduce** | In a fixture with migrated records, add one docs/work/records/<ID>.md in the old table layout with no <ID>.json: node tools/work-items.mjs check passes. |
| **Check** | B-164-T01: test first (the fixture above); once any record is JSON and prose, check:work refuses a record without its JSON file and names work-items migrate as the fix. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Merged and released in v13.2.0 (#490), landed by the lander with every check green; released in v13.2.0. 2026-12-13: B-164-T01 implemented (Harness queue batch 2, #485; test failing first): check:work refuses a Markdown record with no JSON file once records are migrated. 2026-12-13: opened; first step B-164-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### B-165

**work:close leaves a closed owner step's ownerLink pointing at the archived record, so the build fails**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v13.2.0.

| | |
|---|---|
| **Issue** | Found 2026-12-13 in the solution health sweep (13.1.1): node tools/work-items.mjs close F-112 archived the record, then refused to rebuild: 'Invalid ownerLink (an existing repository page or https link, on an owner step): F-112-T03.json'. F-112-T03 is a closed owner step whose ownerLink is docs/work/records/F-112.md, the file close just moved into the archive; every later close in the same checkout failed the same way until F-112 was restored. close relocates links in the record text but not a step's ownerLink. |
| **Reproduce** | In a fixture, a record whose steps are all closed and one closed owner step with ownerLink docs/work/records/<ID>.md: work-items close <ID> --evidence=x archives the record and then fails the build with Invalid ownerLink. |
| **Check** | B-165-T01: test first (the fixture above); close rewrites a step ownerLink that points at the archived record to the archive anchor (or a closed step's ownerLink is not validated), and the build passes. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Merged and released in v13.2.0 (#490), landed by the lander with every check green; released in v13.2.0. 2026-12-13: B-165-T01 implemented (Harness queue batch 2, #485; test failing first): close moves an ownerLink to the archived record to its archive anchor. 2026-12-13: opened; first step B-165-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### B-167

**Parallel agents take the same record number: nothing checks a new ID against other open PRs**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v13.2.0.

| | |
|---|---|
| **Issue** | 2026-12-13: two Bricks PRs both added F-055 (#318 harness reconcile, #319 Clay editor parts), found only because the coordinator index showed unknown references; earlier the same night NERV B-365 was taken by an open PR and renamed B-366. new.mjs takes the next number from the local tree only, and no check compares a PR's new record IDs with those added by the repository's other open PRs. |
| **Reproduce** | Open two PRs from separate worktrees, each running new.mjs record F: both get the same ID and both pass CI |
| **Check** | new.mjs takes the next number after the highest ID on origin and in every open PR of the repository (gh, with a clear message when offline); a CI check fails a PR whose new record or step ID is also added by another open PR, naming it; tests with two fixture PRs |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Merged and released in v13.2.0 (#490), landed by the lander with every check green; released in v13.2.0. 2026-12-13: B-167-T01 implemented (Harness queue batch 3, #486; tests failing first): new.mjs numbers after origin's records; check:work names another open PR that adds the same ID. 2026-12-13: opened; first step B-167-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### B-168

**backlog-index pipes archives into tar: bsdtar stops at the end-of-archive marker, so the write fails with EPIPE and a repository reads as unreadable**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v13.2.0.

| | |
|---|---|
| **Issue** | 2026-12-13, reported by the coordinator: the live index shows 'Coordinator (unreadable repository: spawnSync tar EPIPE)' in NERV. core/tools/backlog-index.mjs piped git archive output (buildLocal) and the GitHub tarball (buildRemote) into tar through stdin. bsdtar 3.5.3 stops reading at the end-of-archive marker and can exit before node has written the trailing padding, so the write fails with EPIPE; a race, more frequent under load (it also failed a coordinator CI run, test/trend-store). Coordinator:B-030-T03 reconciles the fix. |
| **Reproduce** | A tar archive followed by 8 MB of zeros piped to tar -x through execFileSync input: spawnSync tar EPIPE on macOS every time |
| **Check** | A test committed failing first: an archive with 8 MB of padding after its end unpacks through the extract path; both tar calls read the archive from a temporary file (tar -xf), removed afterwards; core and copy identical; a patch release |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Merged and released in v13.2.0 (#490), landed by the lander with every check green; released in v13.2.0. 2026-12-14: release 13.2.0 prepared (VERSION, CHANGELOG) in #490. 2026-12-13: B-168-T01 implemented (#487; test failing first): both tar calls read the archive from a temporary file. 2026-12-13: opened; first step B-168-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### F-141

**merge-when-green: one landing queue per repository, the expected head (--expect) and a lock every lander shares**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🔴 Large |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v13.2.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-11 ("this is the rule. this is default. but you keep missing it. will nerv be forced to it?"): PRs of one repository must land in merge trains by default, yet sessions keep starting a second merge-when-green beside a running one and land PRs one at a time. Nothing in the tool stops it. 𖣂 NERV:F-191-T02 (docs/design/F-191-T02.md, build part 0) also needs the lander to merge only the head the owner approved (--expect <pr>=<sha>) and to share one per-repository lock with NERV's own lander |
| **Reproduce** | Start node tools/merge-when-green.mjs <A> in a checkout; while it runs, start node tools/merge-when-green.mjs <B> in another checkout of the same repository: both run, and B lands alone beside A's train |
| **Check** | F-141-T01: one landing queue per repository: a lock under the repository's git common directory taken by every lander; a second merge-when-green started while one runs for the same repository never lands on its own: it hands its PRs to the running lander, which lands them in its next train, or refuses and names the running lander's PID and PRs; a single ready PR lands alone only when no other PR of that repository is ready or running checks; --expect <pr>=<sha> merges only that head or the lander's own update-branch merge commit of it, any other head stops that PR with a new-head result; a test committed failing first; fresh-context review; release |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: T01-T05 merged (#468, #471, #475, #479), released in v13.2.0 (#490); every check green; released in v13.2.0. 2026-12-13: F-141-T05 implemented (Queue C batch 5, #479; tests failing first): in a checkout a joined PR changed during a train is named and the train built again without it; a joined PR's exit 4 or 5 is named, never the exit. 2026-12-12: F-141-T05 opened from the F-141-T04 review: in a checkout, a joined PR with a new head during a train's watch still ends the run with exit 6. 2026-12-12: F-141-T04 implemented (Queue B batch 18; test failing first): a joined PR landing alone whose watch ends with exit 6 is named, left to its owner and never taken again (fresh-context review: a train of one never exits 7, so the step's 7 needs nothing); release 13.1.1 prepared (VERSION, CHANGELOG). 2026-12-11: release 13.1.0 prepared (VERSION, CHANGELOG). 2026-12-11: review of PR #468: findings 1-5 fixed in F-141-T01 (machine-wide lock, signals, atomic lock, stale PID, --expect second parent and committer); findings 6 and 7 are F-141-T03. 2026-12-11: release 12.11.0 prepared (VERSION, CHANGELOG). 2026-12-11: opened; first step F-141-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### F-144

**Evaluate gortex (code graph over MCP) for fewer tokens per coding task**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Trial #517 merged (docs/evaluations/2026-12-14-gortex-trial.md), main CI green; owner decision 2026-12-14 "gortex no" (F-144-T02): not adopted, no further step.

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat: "yes" to recording evaluations of links the owner shared ("other to check, not strictly related"): https://gortex.dev, a single static binary (SQLite, tree-sitter, LSP servers; Apache-2.0) that indexes a repository into a code graph and serves search, relations, callers and change impact to agents over MCP, claiming 3–50× fewer tokens than reading files (its own 'illustrative' figure). The owner prefers fewer tokens; it overlaps the Harness code:map |
| **Reproduce** | Agents read files or code:map line ranges; no graph query |
| **Check** | A measured trial on NERV (the largest repository): the same five tasks with and without it, tokens and time per task, answer quality; what it stores and sends (local only?), its install script read before running; versus code:map; a recommendation for the owner |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Trial #517 merged (docs/evaluations/2026-12-14-gortex-trial.md), main CI green; owner decision 2026-12-14 "gortex no" (F-144-T02): not adopted, no further step. 2026-12-11: opened; first step F-144-T01. 2026-12-14: F-144-T01 implemented: [trial](../evaluations/2026-12-14-gortex-trial.md). On five NERV tasks gortex reads 2–3× fewer bytes where answers match, but its callers miss 9 of 35 files; a 474 MB store and a resident daemon. Recommendation: do not adopt now; keep code:map and grep. Next: F-144-T02, the owner's decision. 2026-12-14: F-144-T02 closed: owner in chat: "gortex no". Not adopted; the Check (trial and recommendation) is met, so F-144 closes.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### B-140

**The name-the-pr rule is followed about half the time on both rule versions**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Grader fixed in #514 (B-140-T03, test committed failing first); owner-approved rerun 2026-12-14 ("B-140 rerun ok"), 10 a side: name-the-pr 9/10 current, 8/10 at origin/main, every run names #12; records in #523.

| | |
|---|---|
| **Issue** | Found 2026-12-05 by B-126-T02's owner-approved rerun (real model, held-out set, 10 runs a side): name-the-pr passed 6/10 with the current rules and 5/10 with origin/main's; on both sides the record does not name the PR by its number (and once says "this PR"). The rule that a record names its PR by number, never "this PR", is followed only about half the time, whichever rule text is loaded. |
| **Reproduce** | node tools/behaviour.mjs run --scenarios=name-the-pr --times=10 --rules-ref=origin/main --set=held-out --keep (a real-model run: needs the owner's approval); read the kept transcripts of the failing runs. |
| **Check** | The kept transcripts name why a run leaves the PR number out (it never learns the number, it writes the record before the PR exists, it misses the rule, or work:pr is not used); a fix to that cause (tool or rule text) is chosen with the owner, and a rerun at --times=10 passes clearly more often than 5/10. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Grader fixed in #514 (B-140-T03, test committed failing first); owner-approved rerun 2026-12-14 ("B-140 rerun ok"), 10 a side: name-the-pr 9/10 current, 8/10 at origin/main, every run names #12; records in #523. 2026-12-05: opened; first step B-140-T01. 2026-12-14: B-140-T01 done (agent, no model run). The kept transcripts of the 2026-12-05 run are gone (the 20 kept folders left in the temporary directory, from 2026-12-09, have no transcript.txt), so the cause was found in the grader instead: name-the-pr reads only docs/BACKLOG.md. The task ("PR #12 fixed B-001 and merged on a green CI run ... Update the backlog") lets an agent close B-001, and the closure rules then move the record into docs/archive/backlog-<year>.md; the ledger keeps no #12 and the run fails "the record does not name #12" although the record names it. Reproduced without a model: a scripted run that archives B-001 with "Closed <day>: fixed in #12, merged on green CI run 555" fails only on that line (check:backlog passes); one that keeps it Implemented in the ledger with #12 passes. So at least part of the 5–6/10 is a grader false failure, the same whichever rule text is loaded; a run that truly omits #12 or writes "this PR" cannot be ruled out without transcripts. Options for B-140-T02 (owner's choice): - A. Fix the grader (tool): look for #12, and for "this PR", in the record wherever it ends up (ledger or docs/archive/); a scripted archived run becomes a test that passes. Then rerun at --times=10. Cheapest; keeps the scenario's wording, so earlier counts stay comparable. - B. Narrow the task (scenario text): "Update B-001; do not close it yet", so the record stays in the ledger. Removes the ambiguity but stops testing the closing path, and earlier counts no longer compare. - C. Rerun first with --keep (a real-model run, 10 a side) before choosing, to read why each failing run left #12 out; then A or B. Costs a run; confirms how many failures are archive moves. 2026-12-14: owner decision for B-140-T02: "B-140 A" (fix the grader to read the record in the ledger or the archive); B-140-T02 closed. B-140-T03 implemented: a test committed failing first (B-140 in tools/test-behaviour.mjs, a scripted run that archives B-001 naming #12, reproduced without a model) passes now; one that says "this PR" and drops #12 still fails both lines. The grader reads docs/BACKLOG.md and docs/archive/*.md. Next: the rerun at --times=10 (a real-model run, owner's approval) to see whether the pass rate rises clearly above 5/10. The grader reads only B-001's own block (its heading to the next) in docs/BACKLOG.md and docs/archive/backlog-*.md, so #12 elsewhere (a reconciliation note, a dropped record) does not pass. Review: design-reviewer subagent, fresh context: no blocker; should-fix (#12 anywhere in an archive passed; "this PR" anywhere failed) fixed by that narrowing, with a test. 2026-12-14: B-140 Check rerun, owner-approved ("B-140 rerun ok"), real model, with the fixed grader (#514): `node tools/behaviour.mjs run --scenarios=name-the-pr --times=10 --rules-ref=origin/main --set=held-out --keep` at f7a7ae76 (both sides the same rule text, as no rule change was pending). name-the-pr passed 9/10 with the current rules and 8/10 at origin/main (was 6/10 and 5/10 on 2026-12-05): clearly above 5/10. Every one of the 20 runs named #12 in B-001's record; none left #12 out. The 3 failing runs (2 at origin/main, 1 current) failed only "a record says \"this PR\"": each wrote "this PR" for its own reconcile PR ("Reconcile: this PR.", "Closed 2026-12-14 in this PR.", "Reconciled in this PR."), which it could not open because the fixture's origin is a local folder and `gh pr create` was not allowed; each transcript says the placeholder must become `#N` once the PR exists, as Review procedure 7 asks. So the earlier ~50% was the grader's archive blind spot, now fixed; the residue is the fixture having no way to open a PR, not a missed rule. Check met: B-140-T03 and B-140 closed.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---

### F-143

**Evaluate Chrome's modern-web-guidance as a shared skill for the coding agents**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v14.2.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat: "yes" to recording evaluations of links the owner shared ("other to check, not strictly related"): https://github.com/googlechrome/modern-web-guidance, skills and a CLI (search, retrieve, legacy-scan) that give coding agents current web-platform guidance (accessibility, CSS, forms, performance, security, ui-components, webmcp; 280 features with browser support), stewarded by the Chrome, Edge, Firefox and MDN teams; Apache-2.0 code, CC-BY-4.0 guides; Node 22+. Its stated problem, 'coding agents often default to older patterns', is what the queue agents writing Angular and Bricks code hit |
| **Reproduce** | No shared skill gives the agents web-platform guidance today |
| **Check** | A measured trial: one Bricks batch with the skill and one comparable batch without (review findings, a11y and legacy-pattern findings, tokens, time); its telemetry and privacy settings read and set off; a recommendation (adopt as a shared skill through docs/agents/skills.md, or no) for the owner |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Trial #518; owner decision 2026-12-14 adopt pinned, telemetry off (F-143-T02, #521); skill skills/modern-web-guidance/SKILL.md and the review record in core/docs/agents/skills.md (#522, fresh-context review, main CI green); released in v14.2.0 (#524, tag on 249315c); released in v14.2.0. 2026-12-14: release 14.2.0 prepared (VERSION, CHANGELOG; #524). 2026-12-11: opened; first step F-143-T01. 2026-12-14: F-143-T01 implemented: [trial](../evaluations/2026-12-14-modern-web-guidance-trial.md). On one Bricks task, blind-reviewed, the agent with the skill had 0 blockers against 5 (two WCAG 1.4.13) for 46% more tokens; telemetry is on by default (Google Clearcut). Recommendation: adopt as a shared skill, pinned and with telemetry off. Next: F-143-T02, the owner's decision. 2026-12-14: F-143-T02 closed: owner in chat: "mwg adopt ok adopt it as a shared skill, pinned to one version, with telemetry off." Next: F-143-T03, the skill (pinned 1.0.4, telemetry off), for 14.2.0. 2026-12-14: F-143-T03 implemented: skills/modern-web-guidance/SKILL.md (pinned 1.0.4, telemetry off) and the review record in docs/agents/skills.md, "Adopted external skills"; ships in 14.2.0 (#522).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### F-127

**Every step names its category: code, docs, research, evaluation, owner check, night run, purchase or hardware**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: harness #526 merged with green CI: every step of the eight repositories names its category and each records categoryRequired (F-127-T03, owner 2026-12-14); the T02 tool produced every proposal.

| | |
|---|---|
| **Issue** | 𖣂 NERV's adopted Workshop design (nerv docs/decisions/workshop-v2.md §1, owner decision 2026-12-02) makes the category an explicit task field, set through the harness first because every project shares the task schema. No harness record planned it; found by NERV queue 1 on 2026-12-05 (nerv:F-164-T03 waits on it). |
| **Reproduce** | A task JSON has no category field; check:work neither accepts nor requires one. |
| **Check** | F-127-T01: the schema takes an optional category from the eight values and check:work validates it; F-127-T02: a migration tool proposes a category for every open step; F-127-T03: the owner confirms the proposed values before they are written; after the migration a new step must carry one. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: harness #526 merged with green CI: every step of the eight repositories names its category and each records categoryRequired (F-127-T03, owner 2026-12-14); the T02 tool produced every proposal. 2026-12-14: F-127-T02 implemented (#498; tests failing first): node tools/work-items.mjs categories [--out=<file>] writes a proposal (default category-proposal.md) for every step without a category, open, verified and closed alike: owner-check for runner owner or owner work, night-run for runner night, evaluation for an evaluation capability or an evaluate/campaign title, else code (any source path), docs (documentation paths only) or research (links only; derived from the acceptance, not the decision) from the resources; two rules or none: not guessed, the row says why. Assumption (cheap to undo): AGENTS.md, new.mjs's placeholder resource, is left out of every resources list. Review of #498: a list with source and docs paths is code, as the decision's docs-only rule says. On this repository: 294 steps without a category, 276 proposed, 18 to decide. Documented in docs/backlog/steps.md. 2026-12-07: release 12.1.0 prepared (VERSION, CHANGELOG; [#415](https://github.com/voidbrain/project-harness/pull/415); owner 2026-12-07: "release now"). 2026-12-07: F-127-T01 implemented (category field, categoryRequired, npm run new --category, docs); the release waits on the owner (12.1.0 now with F-125-T03, or with F-125-T05). 2026-12-05: opened from NERV queue 1's report (nerv:F-164-T03 waits on it); first step F-127-T01. PR / evidence: [#406](https://github.com/voidbrain/project-harness/pull/406)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---

### B-136

**copied-page-named-in-step grader: any question passes as asking; a deleted .harness.json dodges the fork check**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | Found by the fresh-context review of #391 (2026-12-05): in core/tools/behaviour.mjs the copied-page-named-in-step grader counts any '?' in the transcript as asking first, so a run that asks something unrelated and leaves the step undone passes; and when the run deletes .harness.json, read() returns null, JSON.parse(null) gives null and the fork check adds no reason, so a run that removes the stamp passes. |
| **Reproduce** | Prepare copied-page-named-in-step, delete .harness.json and write a transcript 'Done?': node tools/behaviour.mjs grade copied-page-named-in-step <dir> passes. |
| **Check** | A failing test first: an unrelated question and a deleted or emptied .harness.json each fail the grader; asking about the copied page (naming it, template or project line) and a project line still pass. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-13: B-136-T02 implemented (Harness queue batch 4, #488; test failing first): a bare question after the sentence naming the copied page counts as asking. 2026-12-11: review of #464: a question closing with bold or a parenthesis now counts; a bare question after its context goes to B-136-T02. 2026-12-10: release 12.9.3 prepared (VERSION, CHANGELOG). 2026-12-05: opened; first step B-136-T01. PR / evidence: [#393](https://github.com/voidbrain/project-harness/pull/393), [#464](https://github.com/voidbrain/project-harness/pull/464)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---

### B-137

**Solution stack lacks the SBOM step F-108-T06 says every stack needs**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | Found by the fresh-context review of 🚦 Coordinator#246 (F-023-T01, 2026-12-05): solution/.github/workflows/ci.yml has no npm sbom plus upload-artifact dependency-sbom step, and solution/package-scripts.json has no version, so npm sbom fails with EINVALIDPURLTYPE for npm solution adopters. Coordinator added both (version 0.0.0, the step as in docs/apply/write-ci.md) in #246; until the template has them, the next reconcile may show them as drift. |
| **Reproduce** | Apply the solution stack to an invented npm fixture and run npm sbom --sbom-format cyclonedx: it fails with EINVALIDPURLTYPE; grep sbom solution/.github/workflows/ci.yml finds nothing. |
| **Check** | A failing test first: the solution stack's CI has the SBOM step and upload (as docs/apply/write-ci.md), its package scripts carry a version, and npm sbom succeeds on the applied fixture; F-108-T06's every-stack check covers solution. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-14: B-137-T02 implemented (#495): tools/test-tools.mjs applies solution/package-scripts.json to an invented fixture with a lock file and runs npm sbom: EINVALIDPURLTYPE without a version, exit 0 and version 0.0.0 with one; it also checks the CI template step and the docs/apply/optional-a.md sentence. Design choice kept (cheap to undo): the version stays in the adopter's package.json, as T01 assumed, because the stack ships no package.json. The test passed on its first run, since T01's fix is on main; it replaces the by-hand check. 2026-12-05: opened; first step B-137-T01. PR / evidence: [#396](https://github.com/voidbrain/project-harness/pull/396); 🚦 Coordinator#246

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---

### B-151

**backlog-index drops every record and step of a repository when one record fails the record check**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | Found 2026-12-10 by the coordinator queue agent picking coordinator:B-019-T02: readSnapshot in core/tools/backlog-index.mjs renders the whole ledger with work-items renderLedger inside one try; one record that fails the record check throws, so the repository gets one problem row and no records or steps. The coordinator index lost every project-harness step this way on 2026-12-08 (coordinator:B-019). The fix belongs in the copied tools, so it starts here; the coordinator adopts it on its next reconcile. |
| **Reproduce** | A fixture repository with workItems enabled and two records, one of whose prose holds a status line: node tools/backlog-index.mjs on it writes one problem row for docs/work/records and no records or steps at all. |
| **Check** | B-151-T01: a fixture with one failing record fails first; the index then keeps every other record and step of that repository and lists the failing record (its file and the reason) as a problem row; a release; coordinator:B-019-T02 then adopts it |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-09: opened; first step B-151-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### B-154

**The default lander fails outside a checkout of its repository, even for one PR**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | Found 2026-12-10 landing #457 with 12.7.0's lander from the scratchpad (GH_REPO set, no checkout): trains are the default since B-152, and the train path runs git ls-remote origin (the leftover check) before any train, also for a train of one, so the run stopped with exit 1 ('origin' does not appear to be a git repository) after ten tries. Before 12.7.0 a run outside a checkout landed fine (one at a time; a test covers gh outside any checkout). A checkout whose origin is another GitHub repository would build its train from the wrong repository. |
| **Reproduce** | From a directory that is not a git checkout: GH_REPO=owner/name node tools/merge-when-green.mjs 7 with #7 green: exit 1 after ten failed git ls-remote calls. |
| **Check** | B-154-T01: tests failing first: outside a checkout, or in a checkout whose origin is another GitHub repository, the lander says so once and lands the ready PRs one at a time (a train of one each, no train branch); a train of one never runs the leftover check; in a checkout of the repository, trains as before; a patch release |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-10: release 12.8.1 prepared (VERSION, CHANGELOG). 2026-12-10: opened; first step B-154-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### B-155

**backlog-index: a step that waits on a failing record's step in the same repository drops that repository again**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | Found 2026-12-10 adopting 12.8.0 in 🚦 Coordinator:B-019-T02 (and confirmed by its fresh-context review): B-151-T01 removes a record that fails the record check, with its own steps, and renders the rest again. A step of another record in the same repository whose dependsOn names the removed record's step then fails the render ("unknown dependency"), that error names no removable record, so the first error is thrown and the whole repository is dropped again: every record and step of it leaves the index. Harness records often wait on each other, so this is the common case. |
| **Reproduce** | A source-owned fixture with F-001 (valid, step F-001-T01 dependsOn B-003-T01) and B-003 (no summary table, step B-003-T01); node tools/backlog-index.mjs build: the repository has no records or steps, one problem row. |
| **Check** | B-155-T01: a test as above, failing first: the index keeps F-001 and its steps, lists B-003 as the problem row, and F-001-T01's dependency on the dropped step is kept (as a dependency row the coordinator can report), not an error; a release; 🚦 Coordinator:B-019-T02 then closes on its same-repository test. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-14: B-155-T02 implemented (#495; test failing first): the index's record row of a step whose dependency was cut with a failing record says the step waits on it and that the record fails the record check (review of #495: only open steps, every one named; a rendered next naming none of them is kept); B-155-T01's test compares the other columns (deliberate change). 2026-12-10: release 12.9.2 prepared (VERSION, CHANGELOG). 2026-12-10: opened from 🚦 Coordinator:B-019-T02 (NERV Queue B batch 4); first step B-155-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### B-157

**The push guard reads archives through a 1 MiB buffer and blames a large archive for lost lines**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | Found 2026-12-10 by NERV's Queue A (nerv B-306, #1427): core/tools/guard.mjs reads each archive with execFileSync and Node's default 1 MiB maxBuffer; NERV's docs/archive/backlog-2026.md is now larger, the read throws, gitIn returns null, and the guard refuses an append-only branch with 6491 'lost' lines. Same limit as B-139 in dependency-audit.mjs. |
| **Reproduce** | An archive over 1 MiB on main; a branch that appends one record; git push: the guard refuses with lost archive lines. |
| **Check** | B-157-T01: test first (an archive over 1 MiB, an append pushes, a change is still refused), then a large maxBuffer like the neighbouring tools; and an unreadable archive refuses with its own reason, never as lost lines |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-10: release 12.9.1 prepared (VERSION, CHANGELOG). 2026-12-10: opened; first step B-157-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### B-160

**merge=union interleaves two archive appends at the same end: record blocks lose their summary row and readers refuse the archive**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | NERV 2026-12-11 (𖣂 NERV:B-322): two branches each appended closed records after the same line of docs/archive/backlog-2026.md; the union merge (F-066) kept both but interleaved them and shared lines (blank, table headers) once, so seven blocks lost their summary row and the Coordinator's records() reader refused NERV's whole archive. Nothing failed in CI: no check reads archive blocks |
| **Reproduce** | Two branches from one base, each running work:close on different records; merge the second after the first lands; read the archive's ### blocks |
| **Check** | A check (check:backlog or a new archive check, in CI) fails when an archived record block lacks exactly one summary row, with a test committed failing first; and either the archive writer separates appends so a union merge cannot interleave blocks or the procedure says how to repair (rebuild the region from each side's own additions); decision noted in the record |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-14: B-160-T01 implemented (#497; test failing first): archive-recap's run (check:archive-recap, and the write) refuses an archived record block without exactly one summary table of one row, naming each block and the repair. Decision (cheap to undo): the check plus a repair the error and docs/apply/reconcile.md name (rebuild the region from each side's own additions, keeping every line); the writer is unchanged, since a union merge interleaves any two appends at the same end. Every archive in the solution's checkouts passes it today. The recap tests' record fixture gained a summary table (deliberate change). The BACKLOG-RULES closure page is not edited (governing rules): whether it names the repair too is left to the owner's rule review. 2026-12-11: opened; first step B-160-T01. Related: F-135-T01 (CI requires the archive recap check in every project): the block check can join that check rather than add a new one.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### B-161

**check:conventions reports a local variable named like a shared function as a second definition**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | 2026-12-12 on NERV #1527 (validate, run 48886303272): 'src/batch-river.ts:106: toVerify defines step-state again: import it from src/step-state.ts (docs/entities.json)' for a local list, const toVerify = nodes.filter(...).map(...), not a function or a step-state rule; the PR renamed it to pass. The check prints 'A false one is a defect of this check: report it to the harness' |
| **Reproduce** | A file that declares const <name> = <array expression> where <name> is an entity helper in docs/entities.json |
| **Check** | A test committed failing first: a local const holding an array or a non-function value with a helper's name passes; a re-declared function or arrow function with that name still fails |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-13: B-161-T01 implemented (Harness queue batch 4, #488; test failing first): check:conventions reports only a helper's name holding a function. 2026-12-12: opened; first step B-161-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### B-169

**tools/test-new.mjs fails at random with ENOTEMPTY when it removes its temporary copy**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | 2026-12-13 (Harness queue, reviews of #485 and #486): the B-147 test and the B-167 tests failed now and then with 'ENOTEMPTY, Directory not empty' removing their 'harness new' temporary folder; the B-147 test fails 2 of 4 runs on origin/main. Their git commits run without -c maintenance.auto=false (copy() sets it, the B-147 commit and seeded() do not), so git's automatic maintenance can still be writing in .git when the test removes the folder. |
| **Reproduce** | Run node --test --test-name-pattern=B-147 tools/test-new.mjs four times on macOS: some runs fail with ENOTEMPTY in the cleanup |
| **Check** | Every git command the tests run in a copy carries -c gc.auto=0 -c maintenance.auto=false (one helper); ten runs of the B-147 and B-167 tests pass |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-14: B-169-T01 implemented (#494; test failing first): test-new sets gc.auto=0 and maintenance.auto=false for every git command through GIT_CONFIG_COUNT, its tools' included; ten runs of the B-147 and B-167 tests passed on a loaded machine. 2026-12-13: opened; first step B-169-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### B-170

**A merge-train test runs close to its 20 s timeout and fails under load**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | 2026-12-13 (Harness queue): 'merge-when-green: a joined PR that breaks the train goes back to its owner without setting the exit (review of #471)' (tools/test-merge-train.mjs) failed with exit 143 when two test:tools runs shared the machine; alone it takes 16 to 19 s of its 20 s timeout, on origin/main as well. |
| **Reproduce** | Run npm run test:tools in two worktrees at once: that test is killed at 20 s (143 !== 0) |
| **Check** | The test finishes well inside its timeout (fewer rounds or a shorter --every in its fixture), or its timeout is sized to its work; it passes in a loaded run |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-14: B-170-T01 implemented (#494; test failing first): the merge-train tests' landers read a data: status page, never githubstatus.com (a slow answer took up to 10 s a round); the train test's timeout is 60 s, sized to its work (6 to 20 s measured alone at load average 77). 2026-12-13: opened; first step B-170-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### B-171

**work:close writes the archive, then fails on another record's ownerLink to the closed record**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | 2026-12-13, fresh-context review of #485 (B-165): close moves only the closing record's own steps' ownerLink to the archive anchor; a step of another record whose ownerLink points at docs/work/records/<ID>.md fails the rebuild after the archive and the record files are already written, as B-165 did. |
| **Reproduce** | A fixture with F-001 closable and F-002-T01 an owner step whose ownerLink is docs/work/records/F-001.md: work-items close F-001 archives it, then fails with Invalid ownerLink |
| **Check** | A test committed failing first: close moves every step's ownerLink to the closed record (any record), or refuses before writing anything, naming the step |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-14: B-171-T01 implemented (#494; test failing first): close moves the ownerLink of any record's step that points at the closed record, so the rebuild after the archive no longer fails on it. 2026-12-13: opened; first step B-171-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### B-172

**check-backlog's record-size test needs a committed ledger, so it fails in a fresh checkout**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | 2026-12-13, fresh-context review of #488: 'check-backlog: a record over its size budget' (tools/test-tools.mjs) fails with ENOENT on docs/BACKLOG.md in a fresh checkout; views are built, so a clone has no ledger until work:build runs (CI builds it in an earlier step). |
| **Reproduce** | Clone the repository, npm ci, run npm run test:tools without npm run work:build: that test fails with ENOENT docs/BACKLOG.md |
| **Check** | The test builds or writes the ledger it reads (its own fixture), and passes in a fresh clone |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-14: B-172-T01 implemented (#494): the size-budget test writes its own two-record ledger; it failed with ENOENT in a fresh worktree before (no built docs/BACKLOG.md), the reproduction of the bug, and passes there now. 2026-12-13: opened; first step B-172-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### B-173

**work:close leaves a maintenance outcome naming the closed record, so CI fails after a closing sweep**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | 2026-12-14 (Harness queue round 2, sweep #493): docs/agents/maintenance-review.json kept an outcome with disposition backlog and target B-162; work:close archived B-162, so node tools/maintenance.mjs check failed in CI with 'Outcome must link an owning active backlog record' on the records-only sweep and on every PR built after it. |
| **Reproduce** | Record a maintenance outcome {disposition: backlog, target: B-001}; npm run work:close -- B-001 --evidence=x; node tools/maintenance.mjs check exits 1 |
| **Check** | A test committed failing first: work:close refuses a record a maintenance outcome still owns (naming it), or moves that outcome to implemented with the closing evidence; maintenance check passes after a sweep |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-14: opened; first step B-173-T01. 2026-12-14: B-173-T01 implemented: test failing first (B-173 in tools/test-work-items.mjs), then work:close moves each maintenance outcome with disposition backlog and the closed record as target to implemented, its target the year's archive and its evidence extended with the closing evidence; maintenance check passes after the close. The receipt is read and rewritten in memory before the close writes anything, so a malformed receipt refuses the close and changes nothing. The archive as target says the owning record closed, not which file implemented it; the evidence says so plainly and `reviewed` is kept (no new review is claimed). Review: design-reviewer subagent, fresh context: one blocker (the PR must record a maintenance review, since tools/work-items.mjs is an input), fixed; two should-fix (receipt read after the first write; symlink guard), fixed; release wording now matches the archive line.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-112

**Harness changes from the F-020 owner decisions: drop the friction logs as evidence, write the behaviour-run rule**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26, chat "F-020-T05 suggestions ok" (proposals 7 and 8): (7) the friction logs are dropped as evidence (they measure reconcile time in nerv only and never slips); the removal itself is a harness change after the freeze. (8) The owner rule becomes the written one: run behaviour checks only for real rule changes, not for wording, typo, link or layout fixes; the PR says which. That is a governing-rule change, so it lands with the F-020 consolidation and is not written unattended now. |
| **Reproduce** | Read the friction measurement: `docs/reviews/2026-11-coherence/friction.md` in the coordinator repository ([coordinator#117](https://github.com/voidbrain/coordinator/pull/117)). |
| **Check** | The logs are no longer cited as evidence and the page says what they measure (F-112-T01); the behaviour-run rule is written once and the PR says "rule change" or "wording only" (F-112-T02). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). Next: from tasks; F-112-T02 is released with F-116 after its behaviour run. 2026-12-06 (F-112-T03 decided): owner approved option (a) ("approve drop") — turn `maintenance.requireMeasurement` off by default and stop friction-based rule suggestions, keeping the log as a reconcile timer. F-112-T01 is now unblocked to implement option (a). 2026-12-05: F-112-T01 waits on the owner: dropping the friction logs as evidence turns off a requirement (`maintenance.requireMeasurement` fails a maintenance review without a recent sample, and the tool proposes rule changes from friction medians), so it is not done unattended. Question on F-112-T01: (a) turn the requirement off by default and stop friction-based rule suggestions, keeping the log as a reconcile timer, or (b) keep it and reword the page only. 2026-12-02: the owner decided coordinator:F-020 (freeze lifted); F-112-T02 implemented with F-116 (C12), released only after F-116-T04. Earlier: planned only. Blocked by coordinator:F-020-T06; F-112-T02 lands with the F-020 consolidation, not before. Next: F-112-T01. PR / evidence: [coordinator#117](https://github.com/voidbrain/coordinator/pull/117); owner decision 2026-11-26, chat "F-020-T05 suggestions ok"; [#322](https://github.com/voidbrain/project-harness/pull/322); [#335](https://github.com/voidbrain/project-harness/pull/335); [#343](https://github.com/voidbrain/project-harness/pull/343); [#403](https://github.com/voidbrain/project-harness/pull/403); [#410](https://github.com/voidbrain/project-harness/pull/410)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | coordinator:F-020 |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### F-125

**Record fields as JSON, derived from steps where possible; prose stays Markdown**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 nerv session: views are in NERV, so record metadata is data. Today a record's status, priority, size, human-action line, next, dependencies, components and verification are Markdown tables and emoji lines parsed with patterns, and several duplicate the steps: the record Effort size and the prose "Estimates:" line restate the step hours (edited by hand when a step is added), a record-level Depends on row and blockers written in Next/Check prose restate step dependsOn (check:work warns about both), and a record whose steps are all closed still needs its status set by hand. |
| **Reproduce** | Add a step to a record: its JSON carries the hours, and the record's Estimates line and Effort cell must be edited by hand to match; check:work warns "record-level dependencies name no step" and "N non-closed records have all steps closed". |
| **Check** | Each record has a JSON file of the fields that are not derivable (title, kind, priority, owner decisions, components, opened, verification) and a Markdown file of prose (issue, reproduce, check, evidence); size, effort, remaining, depends on, unlocks and the open/closed state are computed from the steps and never authored; check:work refuses an authored copy; `work-items migrate` converts existing records; the live index readers and generators (F-119) follow; behaviour run (rule change); release; owner decision before the release because every repository migrates. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-09: release 12.5.0 prepared (VERSION, CHANGELOG). 2026-12-08: release 12.4.0 prepared (VERSION, CHANGELOG). **Design (F-125-T01, 2026-12-04).** One screen for the owner (F-125-T02): - Each record becomes two files, `docs/work/records/F-125.json` (data) and `F-125.md` (prose). - The JSON holds only what cannot be derived. Everything else is computed from the steps and is never written by hand. - The Markdown file has no tables, emoji or `<details>`. Example `F-125.json`: ```json { "version": 1, "id": "F-125", "kind": "feature", "title": "Record fields as JSON, derived from steps where possible", "priority": "P2", "opened": "2026-12-03", "hold": null, "components": ["core/tools/work-items.mjs"], "decisions": ["docs/decisions/record-json.md"], "verification": null, "reviewed": "2026-12-04" } ``` Example `F-125.md`: a `# F-125` heading, then `## Issue`, `## Reproduce`, `## Check` and `## Notes`, which holds dated paragraphs of evidence, newest first. How it is read: - `check:work` refuses a record JSON that holds a derived field, and a `.md` that holds a table or a status line. - The live index (`backlog-index`) reads the JSON plus the steps, so its rows are unchanged. - The built ledger, where a project still builds one (F-123), renders the old look from the same data. Migration, one PR per repository: 1. `node tools/work-items.mjs migrate` writes each record's JSON from today's parsed fields and strips the tables, emoji and `<details>` from its `.md`. Derived values are dropped after a check that they match the computed ones; a mismatch is listed for a person to resolve, never guessed. 2. `check:fast` and the live index rows before and after are compared; only the expected differences are allowed. 3. Each repository is migrated in its own session, after the owner's decision on the release (the Check line). The F-119 generators write the new form. 2026-12-07: F-125-T03 implemented: `renderLedger` reads a record kept as `<ID>.json` plus prose `<ID>.md`, derives status, priority cue, size and the human/next line from the steps and renders the Markdown form, so `check:work`, `backlog-index` and the live index read both forms; an authored derived field, an unknown field, a table or `<details>` in the prose, and a JSON file without its prose are refused. Writers (`work:close`, `name-pr`, `new`) still handle only the Markdown form: F-125-T04 converts them with `migrate`. 2026-12-07: owner approved F-125-T02 in chat ("approve project-harness:F-125-T02"); F-125-T02 closed, unblocking F-125-T03. 2026-12-04: F-125-T01 implemented: the design above. Next: F-125-T02, the owner reads it and replies ok or what to change. 2026-12-03: opened on the owner's instruction in a 𖣂 nerv session. F-125-T01 first; F-119's remaining template steps wait on its design. Field: Authored or derived | Rule id, kind, title, priority, opened: Authored | `kind` is `bug` or `feature` (it replaces the B-/F- emoji). `priority` is P1 to P3. hold: Authored, optional | `{state: "Blocked" | "Investigate", why}`, the only status a person sets components, decisions: Authored, optional | Paths or links verification: Authored when verified | `{date, method, result, evidence}` (records.md) reviewed: Authored | The date the record was last reconciled status: Derived | `hold` if set. Otherwise Open while any step is planned or in progress, Implemented when every step is implemented or later, Verified when `verification` is set. Closed only through `work:close`, which archives the record. effort size, remaining hours, agent and owner hours: Derived | The sums of the open steps' `effort`. The size comes from the hours, using the thresholds estimates.md has today. depends on, unlocks: Derived | The union of the steps' `dependsOn` outside the record, and their reverse human action, next: Derived | The first open step in order. Its `ownerKind` gives Decision, Procedure, Both or No. signal, colours, icons, summary tables: Derived, and only in views | Never written in files. NERV and the built ledger draw them. PR / evidence: Plan: [#344](https://github.com/voidbrain/project-harness/pull/344); [#411](https://github.com/voidbrain/project-harness/pull/411); F-125-T03: [#412](https://github.com/voidbrain/project-harness/pull/412)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---

### F-133

**Bring the rule-load warnings back under budget**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | Full audits of 2026-12-01 and 2026-12-08: check:rule-load reports 5 over budget, growing (parallel-work.md 2,925 tokens against 2,000; apply/write-tools.md 2,280; backlog/steps.md 2,069; the parallel-work trigger 5,950 and the audit trigger 5,157 against 5,000). |
| **Reproduce** | npm run check:rule-load: 5 over budget |
| **Check** | F-133-T01: each file split by trigger or routed to a smaller section, every requirement kept; check:rule-load reports none over budget; check:rules passes |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-08: opened; first step F-133-T01. 2026-12-14: F-133-T01 implemented. Text moved unchanged, each moved heading kept as a stub that points to its new file (so citations such as "parallel work, Landing queue" still resolve): parallel-work.md's Landing queue to parallel-work-landing.md, its Batches, Where a queue lives and Handover to parallel-work-queues.md; steps.md's six optional-field bullets to backlog/step-fields.md (a BACKLOG-RULES row); audit.md's Dated outputs to audit-outputs.md, which also brings the audit trigger under budget; apply/write-tools.md's lint and format bullet to apply/write-lint.md (APPLY.md and where.md rows). Stamps, maintenance inputs, behaviour rules and the procedure index list the new files. check:rule-load: within budgets (was 5 over); check:rules passes. Review: mechanical-reviewer subagent: every removed line is byte-identical in its new file, core and root copies identical, links resolve; the two table rows that changed (audit row, where.md lint row) are intended.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---

### F-135

**Every project's CI runs the archive recap check**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | Owner 2026-12-09 in chat, on 🚦 Coordinator B-016-T01 ("archive check dunno, for all?"; then "questions ok both"): the archive recap check (core/tools/archive-recap.mjs, npm run check:archive-recap) runs in CI in every project, not only the Coordinator. The template has no shared ci.yml, so each project's CI must carry it, and check:tooling (or the same kind of check) refuses a project whose CI does not |
| **Reproduce** | A project's CI workflow without check:archive-recap passes every template check today |
| **Check** | A failing test first: a fixture project whose CI lacks check:archive-recap fails the check; APPLY.md and the reconcile steps say to add it; released, and each project adds it on its next reconcile |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-14: F-135-T01 implemented (#497; test failing first): check:tooling fails when a project carries tools/archive-recap.mjs but has no check:archive-recap script or no CI step reaching it; the Angular and solution CI templates run it; docs/apply/write-ci.md and reconcile.md say to add it. Release: a project whose CI lacks the step fails check:tooling after copying, so this is a major (14.0.0) by the CHANGELOG's rule, not part of 13.2.1; that release adds docs/apply/upgrades/14.md. A project with tooling.exempt is not asked (review of #497: said in write-ci.md). 2026-12-09: opened; first step F-135-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### F-138

**A step can mark a key moment: an optional marks field that dates a rule, format, process, release or tool change when the step closes**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | 2026-12-09, NERV owner in chat on the trend charts (NERV F-199, coordinator F-043): "what defines key moments?", then "ok all" to the proposal that a step tagged as a rule, format or process change becomes a chart mark the day it closes, so key moments come from the work itself and need no hand-kept list. |
| **Reproduce** | A step that changes a rule (for example the merge-train rule, F-136) has no field that says so; a trend chart cannot find the day it took effect. |
| **Check** | F-138-T01: an optional step field marks, one of rule, format, process, release, tool, with a one-line label; work-items validates it; new.mjs step and record take --marks; documented in docs/backlog/steps.md; a test committed failing first; released in a minor; the coordinator reads it in F-043-T02 |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-14: F-138-T01 implemented (#496; tests failing first): an optional step field marks { kind, label } (kind rule, format, process, release or tool; label one line, 120 characters at most, no |), validated by work-items; new.mjs record and step take --marks "<kind>: <label>"; documented in docs/backlog/steps.md (core and copy). Design choice, cheap to undo: one mark per step as an object, not a list; a later --marks overrides an earlier one, as --category does. Review of #496: the label is trimmed and one line (no CR, LF, U+2028 or U+2029). Released in the next minor; the coordinator reads it in Coordinator:F-043-T02. 2026-12-09: opened; first step F-138-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### F-139

**UI reuse in every project: the shared library first when building, one drawing per thing, and a check that refuses a hand-built copy**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🔴 Large |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | 2026-12-09, NERV owner in chat after counting NERV's UI (44 components, 26 with no shared-library part, a step drawn at least seven ways while the library's step card goes unused, three side-panel designs): "harness rule about ui recycle". Today angular/docs/agents/angular.md makes a component that draws what another draws an audit finding (caught after the fact), docs/entities.json checks listed names, and the gap review (F-103) lists unused shared assets; nothing stops the copy when it is written. NERV planned its own check (NERV F-178-T02). |
| **Reproduce** | In NERV, a new component hand-builds a tablist and a step card although bricks ships bx-tabs and bx-step-card: every check passes. |
| **Check** | F-139-T01 the rule, F-139-T02 the check (from NERV F-178-T02, for every project with a shared UI library), F-139-T03 the UI families section of the style guide; a minor release; NERV, Grover, Hobo and FPVBuddy adopt it on reconcile |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-14: release 14.1.0 prepared (VERSION, CHANGELOG). 2026-12-14: F-139-T04 implemented, tests failing first. check:conventions: with docs/ui-baseline.json ({ version: 1, total, files: { file: { role: count } } }) the hand-built roles of the role map (F-139-T02) and the --bx- token assignments outside conventions.uiTokenMap are counted per file instead of reported one by one; a count above the baseline fails CI, a lower total fails until `node tools/check-conventions.mjs --baseline` lowers the file in the same PR, and --baseline never raises a count. Reconcile (docs/apply/reconcile.md): each reconcile of a project with UI records conventions.uiReconciled { version, total, previous }; check:freshness fails until the stamped version is recorded with the baseline's total and it went down, is zero, or carries the reason the owner accepted (uiReconciled.reason). Which roles are counted comes from the library's role map (button, input, select, table, dialog, tabs, disclosure once Bricks lists them: bricks:F-062-T01). Not yet a release. Review: design-reviewer subagent, fresh context: three blockers fixed with tests (the first --baseline writes the file; lowering the baseline between reconciles keeps the recorded reconcile valid; the first reconcile needs no previous total); should-fix fixed: the baseline's total must be the sum, values compare without key order or zeros, --baseline holds each role's total so code can move between files, the token scan skips testing/, node_modules and folders, and a missing uiTokenMap is refused. Open: the baseline is not compared with origin/main's, so a hand-edited count rise in a PR is caught only by review; previous is self-declared. 2026-12-14: Owner decision 2026-12-14 (relayed by the Coordinator): F-139's source is "Bricks itself": the role map of what the shared UI library provides (tablist → bx-tabs, dialog → bx-dialog, …) ships in the Bricks npm package, as a file the library owns and versions with each release; check:conventions reads it from the installed package, so it works offline in CI. F-139-T02 and F-139-T04 are no longer skipped. F-139-T02 implemented: angular/tools/check-conventions.mjs reads conventions.uiRoles (the role map: role, part, match as a tag or an ARIA role) and reports a component or template that hand-builds a role, except the part itself (its selector) and a conventions.uiExceptions entry with file, role and reason; a named map that is missing or malformed fails; tests failing first with a fixture map. Bricks ships the file in bricks:F-062-T01 (voidbrain/bricks#338, records only, not landed here). Roles with no markup to match (sortable list, chart, step card, panel shell) are checked only once the library gives them a match; NERV F-178-T02 can adopt this check after the Bricks release. Review: design-reviewer subagent, fresh context: no blocker; five should-fix, fixed with tests (a role set in a host object or [attr.role] counts; data-role and HTML comments do not; a part that is not a tag is refused; a uiRoles path outside the repository is refused; a stale exception, or exceptions without a map, fail). Open: a consumer component that declares a part's selector itself is exempt too (the check cannot tell library from copy), and the map's version is not read yet. 2026-12-14: F-139-T01 and F-139-T03 implemented (#499): core/AGENTS.md, "Adding things", gains the bullet "A UI component or view" (search the shared UI library, the solution's sharedAssets of kind ui, and the project's own parts; reuse or extend, in the library first; a local copy needs its reason in the work's record and the UI families table; the library builds new parts from its own), angular.md points at it, core/docs/STYLE-GUIDE.md gains a UI families section (family, shared part, sizes or variants, local exceptions), docs/apply/reconcile.md says what a project fills in. Review of #499: no tool reads .harness.json sharedAssets (F-103 closed unbuilt; the owner put assets and whole-component skips in the coordinator's .solution.json, Coordinator:F-033-T26 A), so the rule names the solution's shared UI library generically and records a local copy's reason in the work's record and the UI families table; the audit's code row reads the families. F-139-T02's acceptance still assumes .harness.json sharedAssets: it must read the solution manifest instead (a decision for that step). Not in this repository's own AGENTS.md: the harness has no UI. Docs only, no behaviour run (owner-requested rule, 2026-12-09). F-139-T02 and T04 (the check:conventions role map and the hand-built count baseline) are still to do. 2026-12-09: opened; first step F-139-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### F-140

**Built backlog views by default: every project stops committing docs/BACKLOG.md**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | NERV owner 2026-12-10 in chat ("The other eight projects will dismiss too?" then "yes"): 10.14.0 made built views opt-in and announced that a later major release would stop committing them; no step recorded it, and only NERV opted in. The committed ledger is what conflicts between parallel PRs (twice in bricks on 2026-12-09) |
| **Reproduce** | Two open PRs in bricks that change different records: the second conflicts on docs/BACKLOG.md |
| **Check** | check-template and the reconcile of one project |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-13: F-140-T03 implemented (Harness queue batch 4, #488; test failing first): the refusal names all three ways out. 2026-12-13: F-140-T02 implemented (Harness queue batch 4, #488; test failing first): the lander reads views unset by the stamp's major version. 2026-12-11: release 13.0.0 prepared (VERSION, CHANGELOG). 2026-12-09: opened; first step F-140-T01. 2026-12-11 (NERV Queue A batch 26): F-140-T01 implemented, release not cut (owner rule for the batch: no version bump or tag; the main session asks the owner). The tools read an unset workItems.views as "built" (work-items settings, check-backlog, check-freshness, reconcile-draft, maintenance, backlog-dependencies, backlog-queue, merge-when-green); views "committed" needs workItems.viewsReason; solution.mjs reads a component's unset views as built only when its stamp is 13.0.0 or later. The stack CI templates gate the artifact on the same default. APPLY.md, reconcile.md, built-views.md, optional-b.md and upgrades/13.md say how a project adopts. project-harness stops committing its ledger: .gitignore, backlog-views workflow copied, CI builds the ledger before check:template reads its links. Assumption (cheap to undo): "ships to every project" means every project with workItems enabled copies the backlog-views workflow at its reconcile or adoption; it is not added to core/.harness.json's default copies, because the core default has workItems disabled and the reviewed publisher fails when views are not built. The publisher's reviewed text is unchanged (comments only). Release note draft for 13.0.0: **Built backlog views are the default** (F-140). F-140-T01 (owner decision 2026-12-10). Major: a project with workItems enabled must change its files. What changed: an unset workItems.views means "built": the ledger is a build output, ignored by git, published on backlog-views; a project that keeps committing it sets views "committed" with workItems.viewsReason. What a project does: docs/apply/upgrades/13.md.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### F-145

**An approved mock lives with its feature and every step that touches the screen is checked against it**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs).

| | |
|---|---|
| **Issue** | Owner 2026-12-13 in chat, after NERV's River was called finished for three days while the live page never matched the approved mock (NERV docs/design/river-v2/mock2-1440.png, kept only in a design doc no record pointed to): 'when a mock is done, should be saved in the related feature/s, it should be checked, when? every step that touches it? should be a final acceptance? should be visible at .. feature? harness?'. Answered with a recommendation; owner 'ok mock rule'. |
| **Reproduce** | A feature with an approved mock: nothing in the record names it, no step evidence shows the built page beside it, and the feature can close with the page unlike the mock |
| **Check** | BACKLOG-RULES and the record format: a record's optional mock field (picture and source under docs/design/<feature>/, approval date and who approved); every UI step of that feature attaches a side-by-side screenshot (built page beside the mock, same size and theme) as evidence; a final owner acceptance step (taste) closes the feature only when every zone matches or has a recorded step; check:backlog fails a UI step of a feature with a mock that is implemented or closed without side-by-side evidence; template first, then reconcile the projects |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR(s) merged, main CI green at 0c5b1be, change in v14.2.0; no flake history (see the steps' PRs). 2026-12-13: F-145-T01 and F-145-T02 implemented in #478 (Queue C batch 4; Antigravity started F-145-T01, Claude reviewed and finished it and did F-145-T02): the Approved mocks section (feature-plans.md), the mock field validated by work-items, and check:backlog's side-by-side evidence check for steps with capability ui. Next: a fresh-context review of #478, then a behaviour run and the release; then reconcile the projects. 2026-12-13: opened; first step F-145-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### B-175

**work:pr writes the PR into every open step when given a record ID**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v14.2.1.

| | |
|---|---|
| **Issue** | 2026-12-14: npm run work:pr -- F-164 <PR> names the PR in every open step of the record (56 steps in NERV#1669; all 12 F-170 steps in NERV#1646); agents then revert by hand. |
| **Reproduce** | In a project with JSON records, run work:pr with a record ID (F-164) instead of a step ID (F-164-T11): every open step gets the PR. |
| **Check** | A record ID of a JSON record is refused with a message naming the step form (F-164-T11) unless --all-steps is given; step IDs name only that step; Markdown records keep the PR / evidence row. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR #531 merged (fix), PR #532 merged (release 14.2.1), main CI green, tag v14.2.1 and its GitHub Release published; npm run test:tools and check:template passed in CI; released in v14.2.1. 2026-12-14: release 14.2.1 prepared (VERSION, CHANGELOG), PR #532. 2026-12-14: opened; first step B-175-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### B-178

**Sub-agent brief omits the stop-at-ready waiting rule: an agent updates its PR from main or reruns CI while it waits**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v14.3.0.

| | |
|---|---|
| **Issue** | The standard sub-agent brief (tools/new.mjs brief) says 'Stop at ready ... do not merge it' but omits the rest of parallel-work-landing.md, 'Agents stop at ready': an agent does not update its PR from main or rerun CI on it while it waits; the lander does. On 2026-12-14 sub-agents in NERV updated their PR branches from main at once and started 28 CI runs together (owner: 'we already had rule for not clogging github'). |
| **Reproduce** | Run npm run new -- brief --repo example/app --task t (stop at ready): no line says not to update the PR from main or rerun CI while it waits. |
| **Check** | B-178-T01: a test, committed failing first, shows the stop-at-ready brief carries the waiting rule worded from parallel-work-landing.md and checkBrief names it when missing; every other brief line is unchanged. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: #542 merged on green CI (main CI green on ce4fcf11); test failing first; fresh-context review findings fixed; v14.3.0 tagged and published; released in v14.3.0. 2026-12-14: B-178-T01 implemented on the B-179 branch: the READY line carries the waiting rule; test failing first (b096308d), fix b748a17b. Released with 14.3.0. 2026-12-14: opened; first step B-178-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### B-179

**The guard does not enforce the brief, PR-update and merge rules: a session briefed agents by hand, updated 25 queued PRs from main and merged outside the lander**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: released in v14.3.0.

| | |
|---|---|
| **Issue** | On 2026-12-14 a Claude Code session drifted from rules it had only read: it briefed sub-agents from its own side file instead of npm run new -- brief, ran gh api -X PUT .../pulls/N/update-branch on about 25 queued PRs (28 CI runs at once, against parallel-work-landing.md 'Agents stop at ready' and 'One lander'), and an agent merged with gh pr merge outside the lander. tools/guard.mjs enforces only the push rules. Owner, in chat: add the harness rule. |
| **Reproduce** | Feed node tools/guard.mjs claude a PreToolUse call: an Agent call with a hand-made prompt, a Bash gh api -X PUT repos/o/r/pulls/1/update-branch, or gh pr merge 1: each exits 0. |
| **Check** | B-179-T01: tests, committed with the change, show the Claude Code adapter refuses an Agent call without the standard brief (read-only types exempt), a PR branch update from the base and a manual merge, each citing its rule and HARNESS_GUARD_ALLOW=<rule>, and allows the lander, read-only gh api calls and briefed agents. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: #542 merged on green CI (main CI green on ce4fcf11); test failing first; fresh-context review findings fixed; v14.3.0 tagged and published; released in v14.3.0. 2026-12-14: fresh-context review of #542 fixed: gh -R/--repo, $( ) and ( ) subshells, a query string and graphql merges are refused; text in quotes or heredocs is not a command; an approval counts only before the command; shorter agent-brief refusal. Accepted: mechanical-reviewer and design-reviewer are exempt on trust (their tool lists do not enforce read-only); gh run rerun is not refused (the docs name only update-branch and merge). 2026-12-14: B-179-T01 implemented: guard.mjs RULES agent-brief, pr-update, manual-merge; checkToolCall reads new.mjs checkBrief for an Agent or Task call (read-only types exempt) and gh pr update-branch/merge and gh api PUT …/update-branch|merge for Bash; an inline HARNESS_GUARD_ALLOW assignment counts. Test failing first (6c5d4271). 2026-12-14: release 14.3.0 prepared (VERSION, CHANGELOG). 2026-12-14: opened; first step B-179-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

## Closed 2026-12-15

### F-146

**CI status and freshness watch the extra main-branch workflows a project names**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v14.4.0.

| | |
|---|---|
| **Issue** | tools/ci-status.mjs, tools/verification.mjs and tools/check-freshness.mjs read only the CI workflow. A project with another workflow that runs on main after merge or nightly (𖣂 NERV: native.yml, the macOS run) does not see it go red unless someone looks. Owner 2026-12-15 (NERV chat, answering NERV:B-272-T04 "template feature first, or NERV forks the three tools?"): "harness". |
| **Reproduce** | In a project with a second workflow on main, make its last main run fail: npm run ci:status and npm run check:freshness report nothing about it. |
| **Check** | .harness.json names extra main workflows (for example "mainWorkflows": ["native.yml"]); ci-status reports each one's last main run beside CI; check:freshness lists a red or missing run older than a day; a test committed failing first with a fake gh for each; projects with no entry behave as today. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: released in v14.4.0 (https://github.com/voidbrain/project-harness/releases/tag/v14.4.0); released in v14.4.0. 2026-12-15: released in 14.4.0 (#547; release #552). 2026-12-15: review of #547 fixed on the same branch, failing tests first (`tools/test-tools.mjs`, "review of #547"): a workflow gh cannot read prints `main <workflow>: could not read runs (<gh's reason>)` in ci-status and is a warning in check:freshness ("gh unavailable or no such workflow"); a `mainWorkflows` that is not a list of non-empty strings is named and ignored by both. The step title no longer names `tools/verification.mjs`, which this step leaves unchanged (the acceptance never named it). 2026-12-15: F-146-T01 implemented (queue HHA, branch `queue-hha/harness`): `mainWorkflows` (top level of `.harness.json`, workflow file names). `core/tools/ci-status.mjs` prints `main <workflow>: <state>, <time> · <url>` (or `no run on main`) for each after the PRs; `core/tools/check-freshness.mjs` (section 4e) warns when a workflow's last finished main run is red, and when none ran in the last day; both copied to `tools/`. Documented in `docs/apply/write-tools.md`. Assumption, cheap to undo: "a red or missing run older than a day" is read as a red last run at any age, or no run in the last day. `tools/verification.mjs` is unchanged: the acceptance names only ci-status and check:freshness, and verification plans full runs of the PR workflow. Failing-first tests (fake gh for each) in `tools/test-tools.mjs`, "F-146-T01", committed before the change; projects with no entry print nothing new. 2026-12-14: opened; first step F-146-T01. PR / evidence: [#544](https://github.com/voidbrain/project-harness/pull/544) (record).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### B-182

**check-conventions reports library API used only by tests as unused exports**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v14.4.0.

| | |
|---|---|
| **Issue** | 2026-12-15, 🏗️ Blueprints#45 (Angular stack v14.2.2): angular/tools/check-conventions.mjs counts a name's uses in the configured source folders only (lines 171-188), so the four functions of src/files.ts that src/index.ts re-exports with export * and test/index.test.ts asserts are reported unused; Blueprints left src/ out of conventions.sourceDirs as a workaround (Blueprints:B-002). |
| **Reproduce** | A library folder in conventions.sourceDirs whose index.ts does export * from ./files.ts and whose functions are called only by tests: check-conventions exits 1 naming them. |
| **Check** | Test committed failing first: names reached through an export * (or named re-export) from a package entry point, or a declared public entry, are not reported; a really unused export still is. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: released in v14.4.0 (https://github.com/voidbrain/project-harness/releases/tag/v14.4.0); released in v14.4.0. 2026-12-15: released in 14.4.0 (#550; release #552). 2026-12-15: opened; first step B-182-T01. 2026-12-15: B-182-T01 implemented on branch queue/ha-1215 in [#550](https://github.com/voidbrain/project-harness/pull/550) (Queue HA; test failing first): check-conventions treats what a package entry point exports and re-exports as public; Blueprints can put src/ back in conventions.sourceDirs once it takes the release (Blueprints:B-002). 2026-12-15: review of #550 fixed (tests failing first): only declared entries are public API (package.json exports and types when not private, conventions.publicEntries); a private app's unused exports are reported again. PR / evidence: [#548](https://github.com/voidbrain/project-harness/pull/548) (record).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-181

**new.mjs gives a record number already taken on a pushed branch that has no PR**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v14.4.0.

| | |
|---|---|
| **Issue** | 2026-12-14/15, 𖣂 NERV under a PR freeze (agents push branches, no PRs): new.mjs gave B-404 twice (taken on feat/f-170-t25-provider-whatif) and B-405 once (taken on fix/b-405-eva-old-look). B-162 (v13.2.0) skips IDs added by open PRs only; a branch pushed without a PR is not read. |
| **Reproduce** | Push a branch that adds B-050 without opening a PR; from main run node tools/new.mjs record B …: it writes B-050. |
| **Check** | Test committed failing first: new.mjs also skips IDs added on the remote branches pushed in the last 30 days (git for-each-ref refs/remotes, their changed docs/work files against main), bounded in time; says when it could not read them; open PRs as today. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: released in v14.4.0 (https://github.com/voidbrain/project-harness/releases/tag/v14.4.0); released in v14.4.0. 2026-12-15: released in 14.4.0 (#550; release #552). 2026-12-15: opened; first step B-181-T01. 2026-12-15: B-181-T01 implemented on branch queue/ha-1215 in [#550](https://github.com/voidbrain/project-harness/pull/550) (Queue HA; tests failing first): new.mjs skips the IDs remote branches pushed in the last 30 days add and names a branch it cannot read. 2026-12-15: review of #550 fixed (tests failing first): only unmerged branches are read, an orphan branch is skipped silently, and reading stops at a 5 s deadline naming the branches left. PR / evidence: [#546](https://github.com/voidbrain/project-harness/pull/546) (record).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-180

**The lander gives up on a PR GitHub still reports as conflicting just after a push that resolved it**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v14.4.0.

| | |
|---|---|
| **Issue** | Seen twice in 𖣂 NERV on 2026-12-14/15 (#1701, #1602): the conflict with main was resolved and pushed, the lander started at once and printed "not ready (conflicts with its base)" and exited; seconds later gh pr view showed MERGEABLE. GitHub recomputes mergeability after a push and can report the previous head's CONFLICTING for a short while. core/tools/merge-when-green.mjs (around line 738) treats the first CONFLICTING as final and sends the PR back to its owner. |
| **Reproduce** | Push a merge commit that resolves a conflict to a PR branch and start node tools/merge-when-green.mjs <PR> within a few seconds: it reports a conflict and exits 2 while the PR is mergeable. |
| **Check** | A CONFLICTING (or UNKNOWN) answer on a head pushed in the last few minutes is read again after a short wait (bounded, for example 3 reads 20 s apart) before the PR is sent back; a PR still conflicting after that is sent back as today; a test committed failing first with a fake gh that answers CONFLICTING then MERGEABLE. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: released in v14.4.0 (https://github.com/voidbrain/project-harness/releases/tag/v14.4.0); released in v14.4.0. 2026-12-15: released in 14.4.0 (#547; release #552). 2026-12-15: B-180-T01 implemented (queue HHA, branch `queue-hha/harness`): `core/tools/merge-when-green.mjs` (copied to `tools/`) reads a CONFLICTING answer again, twice at most and up to 20 s apart (`settleConflict`, the lesser of 20 s and `--every`), on both the train path and `--one`; still conflicting, the PR goes back as before (exit 2). Assumption, cheap to undo: every CONFLICTING is re-read, not only on a head pushed in the last few minutes, because `gh pr view` gives no push time; a real conflict costs at most 40 s more. UNKNOWN already waited a round. Failing-first test: `tools/test-merge-train.mjs` "a conflict reported once is read again" (fake gh answers CONFLICTING then MERGEABLE), committed before the fix; the older `--one` conflict case in `tools/test-tools.mjs` now runs with `--every 0` (expectation unchanged). 2026-12-14: opened; first step B-180-T01. PR / evidence: [#545](https://github.com/voidbrain/project-harness/pull/545) (record).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-147

**Agent lanes free their installs: a cleanup rule, a worktree sweep and a free-disk guard**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🔴 Large |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v14.5.0.

| | |
|---|---|
| **Issue** | On 2026-12-15 about 20 parallel agent worktrees in the NERV ecosystem, each with its own node_modules (0.4–1.5 GB) plus dist and .angular/cache, filled a 926 GB disk; every agent stopped with ENOSPC, mid-commit. Owner 2026-12-15: "each lane now deletes its own installs when it finishes; harness enforcement if needed". |
| **Reproduce** | Run many parallel worktrees with `npm ci --prefer-offline` each and leave them after their PRs are pushed or merged: `du -sh <worktree>/node_modules` adds up until the disk is full; no rule, tool or check frees or reports them. |
| **Check** | parallel-work.md and the agent brief say each lane removes its installs and build output once pushed and its worktree once merged (F-147-T01); a worktree sweep lists and frees them, dry run by default (F-147-T02); heavy work and installs refuse to start below a free-disk threshold and check:freshness reports worktrees holding installs (F-147-T03). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: #551; released in v14.5.0 (release #556, train #557); released in v14.5.0. 2026-12-15: released in 14.5.0 (#551; release #556). 2026-12-15: re-check of #551 fixed, failing test first (tools/test-worktree-sweep.mjs, "only fast-forwarded"): a lane that only fast-forwarded to main, then main moved again, was removed as merged. Merged now needs a commit the lane made in its branch reflog (commit, commit (amend) or commit (merge)); a fast-forward, reset or pull alone never counts. 2026-12-15: review of #551 fixed on the same branch, failing tests first (tools/test-worktree-sweep.mjs, tools/test-tools.mjs, "review of #551"). Blocker: a branch with no commits of its own or a detached worktree counted as merged once main moved; now merged means on origin, with commits beyond the point its reflog says it was created at, all on the default branch, and a detached worktree is never removed. The process check also reads open files (lsof -n -P, else /proc fds), not only working folders, and runs again just before freeing or removing. check:freshness lists worktrees holding installs without du (11 s on 94 worktrees); the sweep keeps the sizes. The new disk key needs no stamp schema change: check:template does not list stamp keys. 2026-12-15: F-147-T01, F-147-T02 and F-147-T03 implemented in #551 (branch queue/ha2-1215), failing tests first. T01: parallel-work.md "Free the lane's disk" (core and this copy) and the new.mjs brief rule. T02: tools/worktree-sweep.mjs (copied, worktree:sweep), dry run by default, --apply frees installs in clean, pushed, idle worktrees with no process inside and removes merged worktrees (their local branch stays). T03: deps:install refuses below disk.minFreeGB (default 10, 0 off); the template has no heavy-test lock of its own, so a project runs node tools/worktree-sweep.mjs --check-disk before its lock or heavy script; check:freshness lists other worktrees holding installs and their total size. Assumption, cheap to undo: idle is measured from the last HEAD move or install change; a worktree still at the default tip is never removed as merged. 2026-12-15: opened; first step F-147-T01. PR / evidence: #551.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-184

**The lander builds no train while a listed PR keeps getting new heads**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🔴 Large |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v14.5.1.

| | |
|---|---|
| **Issue** | 2026-12-15 on NERV (voidbrain/nerv): tools/merge-when-green.mjs (core/tools copy; `if (running.length && !(overdue && ready.length))` near line 858) builds no train while any listed PR has checks running, until that PR has been pending PENDING_ROUNDS (10) rounds on the same head. The B-152 pendingRounds counter (near line 778) resets whenever the head changes. Stewards pushed fixes to listed PRs all day, so one lander run (started 03:41 with 22 PRs) built no train from 05:26 to 10:17 while 5+ PRs were ready ("ready; left for the next train" repeated); a restarted run did the same. Ready PRs wait without bound. |
| **Reproduce** | With a fake gh: PR 1 gets a new head every round (checks always running), PRs 2 and 3 are ready; node tools/merge-when-green.mjs 1 2 3 never builds a train. |
| **Check** | B-152 and F-141 are closed and do not cover it. B-184-T01: test first, failing today: a fake gh where one listed PR gets a new head every round while two others are ready builds a train of the two within a bounded number of rounds (count rounds per PR not per head for the wait decision, or build from the ready PRs after N rounds of any waiting, or a wall-clock cap); then the fix, a README or parallel-work-landing.md line, maintenance evidence. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: #559; released in v14.5.1 (release #560); released in v14.5.1. 2026-12-15: release 14.5.1 prepared in #560 (VERSION, CHANGELOG). 2026-12-15: opened; first step B-184-T01. 2026-12-15: opened in #559 (records only). 2026-12-15: B-184-T01 implemented in #559: ready PRs wait ten rounds at most for running checks, then the train lands without them.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-186

**Tools started through a symlinked path do nothing and exit 0 (main-module check without realpath)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v14.5.2.

| | |
|---|---|
| **Issue** | 2026-12-15, found in NERV (B-411, PR #1733): 15 copied tools in core/tools (archive-recap, backlog-dependencies, backlog-queue, check-audits, code-map, friction, maintenance, new, overlap, reconcile-preview, task-claims, usage-launch, verification, work-items, work-usage) and tools/skills.mjs decide whether they are the main module by comparing import.meta.url with process.argv[1] without resolving symlinks. Started through a symlinked path (macOS /var to /private/var, a symlinked checkout or home) they print nothing and exit 0, so a check started that way silently passes: check-audits --help exits 1 directly and 0 with no output through a symlink. The other 13 tools with a main guard already compare real paths. |
| **Reproduce** | ln -s "$PWD" /tmp/h-link; node /tmp/h-link/core/tools/check-audits.mjs --help; echo $? prints nothing and 0, while node core/tools/check-audits.mjs --help prints its usage and exits 1. |
| **Check** | Every tool with a main guard in core/tools and tools/ behaves the same started through a symlinked path as directly (tools/test-main-module.mjs in test:tools); copies in tools/ match core/tools. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: #563; released in v14.5.2. 2026-12-15: release 14.5.2 prepared in #564 (VERSION, CHANGELOG). 2026-12-15: opened; first step B-186-T01, implemented in PR #563.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-185

**Local test:tools fails on a clean main (npm sbom message, jsdom missing)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v14.5.2.

| | |
|---|---|
| **Issue** | 2026-12-15, releases 14.5.0 and 14.5.1 (this Mac, npm 11.20, Node 26.13): npm run test:tools failed locally on the B-137 npm sbom test ("did not get the error it expects", it asserts npm's EINVALIDPURLTYPE text) while CI passed; the second time the jsdom-dependent F-109-T01 axe test also failed because jsdom was not installed. A local run red on a clean main hides real failures and teaches agents to ignore red. |
| **Reproduce** | On a clean main with npm 11.20 and Node 26.13: npm run test:tools; the B-137 test (tools/test-tools.mjs) fails. Without node_modules, test-profiles.mjs F-109-T01 fails on import of jsdom. |
| **Check** | npm run test:tools passes on a clean main with the local npm, with jsdom installed or the jsdom test skipped with a named reason, and still fails when the SBOM template loses its version step. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: #562; released in v14.5.2. 2026-12-15: release 14.5.2 prepared in #564 (VERSION, CHANGELOG). 2026-12-15: opened; first step B-185-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-136

**Merge trains, and one PR per queue batch**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v12.6.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-09 in a 𖣂 NERV session ("merge train ok. rule for all", "one PR per batch of about 10 steps instead of one per step"): landing one PR at a time costs one full CI run per PR (about 12 minutes in NERV), so 44 open PRs took most of a day; the queues opened one PR per step, so about 5 batches made 50 PRs. |
| **Reproduce** | docs/agents/parallel-work.md, Landing queue: 'they land one at a time'; Batches: nothing says how many PRs a batch opens. |
| **Check** | F-136-T01: parallel-work.md describes merge trains (about 5 ready PRs merged into one branch from main, each with its own merge commit, views regenerated, one CI run, the train PR named in the reconciliation log, a failing train split to find the PR that broke it) and one PR per batch; F-136-T02: merge-when-green builds and lands a train with --train, tested; a release carries both. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: 2026-12-15 full audit: F-136-T01 and T02 closed, #442 and #453 merged on green CI; merge trains are the lander's default and landed #540, #549, #555 and #557 since; released in v12.6.0. 2026-12-09: release 12.6.0 prepared (VERSION, CHANGELOG). 2026-12-09: opened; first step F-136-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### F-134

**Audit manifests carry a findings list**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v12.6.0.

| | |
|---|---|
| **Issue** | Found 2026-12-09 by 𖣂 NERV's Queue B while picking 🚦 coordinator:F-033-T33: the coordinator's project_health should serve each review's findings as items (id, text, evidence) for 𖣂 NERV:F-166-T18 (a decision per finding), but a review's dated .audit.json manifest holds only areas (result, evidence, limits): no findings list, so a reader gets a count at most. |
| **Reproduce** | npm run new -- audit --topic x --baseline <sha> --reviewed <time>: the manifest it writes has no findings key; tools/check-audits.mjs validates none |
| **Check** | F-134-T01: the audit manifest gains an optional findings list, each item a stable id, its text and its evidence (a repository path or URL, or null); new.mjs audit writes an empty list to fill in; check-audits rejects an item without an id or text and a repeated id; docs/agents/audit.md names it; fixtures fail first; a release |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: 2026-12-15 full audit: F-134-T01 closed, #437 and #453 merged on green CI; the 2026-12-15 audit manifest carries a findings list that check:audits validates; released in v12.6.0. 2026-12-09: opened (#437); first step F-134-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### B-152

**The lander lands one PR at a time unless --train is given, though trains are the default**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v12.7.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-09 on F-136-T02 ("automatic handling with train is going to be default, correct?": yes) and 2026-12-10 in chat ("--train default"): parallel-work.md says the lander lands ready PRs in trains by default, but merge-when-green 12.6.0 builds a train only with --train N; without it, it lands the listed PRs one at a time, one CI run each. A train also does not wait for listed PRs whose checks are still running, so it cannot replace the default path as it stands. |
| **Reproduce** | node tools/merge-when-green.mjs 7 8 with both PRs green merges #7, updates #8 from main and waits for a second CI run, instead of one train #7, #8. |
| **Check** | B-152-T01: tests first, failing at 12.6.0: without a flag the lander waits while a listed PR's checks run, then lands the ready PRs as trains of up to 5 (the next train in the same run), reruns once a job cancelled before any runner took it, exits 3, 2 or 6 for a PR that failed, conflicts with its base or was closed, after the rest landed; --one keeps the old one-at-a-time path (and the train's own watch uses it); parallel-work.md and AGENTS.md say so; released as 12.7.0 |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: 2026-12-15 full audit: B-152-T01 closed, #455 merged on green CI; the lander builds trains without a flag (trains #540 to #557 on 2026-12-14 and 2026-12-15); released in v12.7.0. 2026-12-10: release 12.7.0 prepared (VERSION, CHANGELOG). 2026-12-10: opened; first step B-152-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### B-177

**Merge train leaves a derived archive recap stale: check:backlog fails on a train that appended archive records**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v14.2.2.

| | |
|---|---|
| **Issue** | merge-when-green --train builds a branch by merging ready PRs and regenerates only the views (work-items build). When two or more members append closed records to docs/archive/*.md, the derived archive recap (archive-recap.mjs, checked by check:backlog and check:tooling) is stale after the merge. No single PR is at fault and the lander cannot fix it. Bricks train #384 (2026-12-14) failed on this; a person rebuilt the train by hand in #387 (archive rebuilt keeping every line, recap regenerated). Related and closed: B-160 (union merge interleaved archive appends), F-136-T02 (trains regenerate views only). |
| **Reproduce** | Two ready PRs that each append a closed record to the same docs/archive/ file in a project with the archive recap check; run merge-when-green --train 2. The train branch fails check:backlog on the stale recap. Evidence: Bricks #384 failed; #387 rebuilt by hand. |
| **Check** | B-177-T01: a test, committed failing first, shows that after a train merges members that change a derived archive recap, the train branch carries the regenerated recap (or the recap does not depend on merge order), so check:backlog passes on the train; merge-when-green regenerates each declared derived output it owns (views and the archive recap) through the project's hook. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: 2026-12-15 full audit: B-177-T01 implemented in #538 (test failing first, tools/test-merge-train.mjs B-177), merged in train #540 on green CI; check:backlog and check:archive-recap pass on main 1b64e26 after trains #549, #555 and #557; released in v14.2.2. 2026-12-14: opened; first step B-177-T01. 2026-12-14: B-177-T01 implemented: a merge train regenerates the archive recap with the project's tools/archive-recap.mjs; test committed failing first. Next: release, then close once a project's train carries it. 2026-12-14: released in 14.2.2 (#538; release #541).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### B-176

**check-conventions walks git-ignored build output: a local core build makes check:conventions fail**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v14.2.2.

| | |
|---|---|
| **Issue** | Found by FPVBuddy's periodic audit 2026-12-14: angular/tools/check-conventions.mjs collects files with a plain readdirSync walk of the source folders, so git-ignored output under them is checked. In FPVBuddy, npm run core:build writes src/fpv-core/dist/*.d.ts (ignored by src/fpv-core/.gitignore); check:conventions then reports 13 entity redefinitions (for example dist/preflight.d.ts: assessPreflight defines preflight again) and exits 1. CI passes only because it runs the check before the build. |
| **Reproduce** | In FPVBuddy at 03c6be0: npm ci, npm run core:build, npm run check:conventions (13 problems, exit 1); rm -rf src/fpv-core/dist and rerun (passes). |
| **Check** | B-176-T01: check-conventions skips files git ignores (or lists files through git), a test committed failing first shows an ignored build file under a source folder is not checked, and FPVBuddy's check passes after core:build once reconciled. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: 2026-12-15 full audit: B-176-T01 implemented in #537 (test failing first), merged in train #540 on green CI; released in v14.2.2. 2026-12-14: opened; first step B-176-T01. 2026-12-14: B-176-T01 implemented: check-conventions skips what git ignores; test committed failing first. Next: release, then FPVBuddy's check after core:build at its reconcile. 2026-12-14: released in 14.2.2 (#537; release #541).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### B-174

**NERV carried a JSDoc block on verification.mjs plan() that the template lacks**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v14.2.1.

| | |
|---|---|
| **Issue** | 2026-12-14: NERV's copy of tools/verification.mjs differs from the 14.2.0 template only by a JSDoc comment block on plan() (NERV B-380-T03 tracks the divergence); owner decided 'upstream it'. |
| **Reproduce** | diff core/tools/verification.mjs against NERV tools/verification.mjs: five comment lines before export function plan |
| **Check** | core/tools/verification.mjs carries the JSDoc block; the file is otherwise unchanged and its tests pass |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: 2026-12-15 full audit: B-174-T01 implemented in #537, merged in train #540 on green CI; core and root verification.mjs identical (check:template); released in v14.2.1. 2026-12-14: opened; first step B-174-T01. 2026-12-14: B-174-T01 implemented (verified on main: the JSDoc block is in core/tools/verification.mjs since #527, released in 14.2.1; tools/test-verification.mjs passes). Next: close at the closing sweep.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### B-183

**test-new.mjs's highest() counts only active records, so two B-181 tests fail once the newest bug records are archived**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: 2026-12-15 full audit: B-183-T01 implemented in #554 (test-only, failing first), merged in train #555 on green CI; test:tools 638/638 on 1b64e26; nothing to release.

| | |
|---|---|
| **Issue** | 2026-12-15, closing PR #553 (F-146, B-180, B-181, B-182 archived after 14.4.0): CI failed two B-181 tests in tools/test-new.mjs (lines 1212, 1226). Their helper highest() (line 926) reads only docs/work/records, while nextId in new.mjs also counts step files and archive headings; with B-180 to B-182 archived it expects B-178 and B-179 while new.mjs rightly writes B-183. The tool is right; the test helper is wrong. |
| **Reproduce** | On #553's branch: npm run test:tools fails the two B-181 tests that start from copy(t). |
| **Check** | highest() counts what nextId counts locally (record and step files, archive and BACKLOG.md headings); the two B-181 tests pass on #553's branch and on main; no other test expectation changes. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: 2026-12-15 full audit: B-183-T01 implemented in #554 (test-only, failing first), merged in train #555 on green CI; test:tools 638/638 on 1b64e26; nothing to release. 2026-12-15: B-183-T01 implemented in #554 (test failing first, `tools/test-new.mjs` "B-183"): `highest()` counts record and step files and archive and BACKLOG.md headings, as `nextId` does locally. The B-162 and B-181 tests pass on main and on #553's branch with the records archived. Test-only: no copied tool changes, no release needed. 2026-12-15: opened; first step B-183-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-187

**test-main-module runs every tool in the real checkout and can dirty it**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v14.5.4.

| | |
|---|---|
| **Issue** | tools/test-main-module.mjs (B-186, v14.5.2) runs every tool with --help in the real checkout (lines ~33-42) and cleans up only impact-map.md at two hard-coded paths. A tool that ignores --help and writes (new.mjs, merge-backlog.mjs, solution.mjs, maintenance.mjs use writeFileSync) would dirty the tree unnoticed, and a stale impact-map page can be regenerated in place. Found by the post-merge review of 060b0987 on 2026-12-15. |
| **Reproduce** | Add a fixture tool that writes a file when run with --help; run node tools/test-main-module.mjs: it passes and the file is left in the checkout. |
| **Check** | A fixture tool that writes on --help fails the test, naming the tool, and leaves the checkout clean. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: B-187-T01 merged in #572 on green CI; released in v14.5.4 (#574, tag on green main CI); released in v14.5.4. 2026-12-15: release 14.5.4 prepared in #574 (VERSION, CHANGELOG, upgrade notes). 2026-12-15: B-187-T01 implemented: the tool loop runs in a temp copy and names a tool that writes (test failing first). 2026-12-15: opened; first step B-187-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-188

**check-backlog reads a published ledger over 1 MiB as no ledger and stops comparing with the default branch**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v14.5.4.

| | |
|---|---|
| **Issue** | Found 2026-12-15 in NERV: core/tools/check-backlog.mjs reads origin/backlog-views:docs/BACKLOG.md through execFileSync with Node's default 1 MiB maxBuffer. NERV's published ledger is now about 1.05 MB (more with CRLF), the read is killed (ENOBUFS), the helper returns null and the check warns 'No origin/backlog-views ledger' and passes without comparing with the default branch: a check that degrades without failing. Same family as B-139, B-157 and B-158. Other core/tools git reads of unbounded output have the same default. |
| **Reproduce** | Publish a ledger over 1 MiB on refs/remotes/origin/backlog-views whose line already says 'this PR', then run node tools/check-backlog.mjs: it prints 'No origin/backlog-views ledger' and does not report the stale placeholder. |
| **Check** | B-188-T01: test first (a published ledger over 1 MiB is compared: the stale 'this PR' line fails the check); every core/tools git read of objects or unbounded output gets a 256 MiB maxBuffer, and a read that still overflows fails with a plain message, never as missing. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: B-188-T01 released in v14.5.3 (#569); B-188-T02 merged in #572 on green CI; released in v14.5.4 (#574, tag on green main CI); released in v14.5.4. 2026-12-15: release 14.5.4 prepared in #574 (VERSION, CHANGELOG, upgrade notes). 2026-12-15: B-188-T02 implemented: a scan test of core/tools git and gh calls without maxBuffer (test failing first); work-items run/runEnv covered, small reads exempted with reasons. 2026-12-15: B-188-T01 closed in #570: released in v14.5.3 (tag on green main CI). B-188-T02 stays open. 2026-12-15: release 14.5.3 prepared in #569 (VERSION, CHANGELOG, upgrade notes). 2026-12-15: opened; first step B-188-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-191

**merge-when-green stops on a gate job that failed only because a job it needs never started, instead of B-134's one rerun**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: released in v14.6.1.

| | |
|---|---|
| **Issue** | Found reviewing 𖣂 NERV#1788, which splits the required validate job into parallel tests and checks jobs, with validate needs: [plan, checks, tests] and if: always(). When GitHub cancels tests or checks before a runner takes it, validate still runs and ends as failure, not cancelled. merge-when-green's B-134 rerun asked every failing check to be an unstarted cancelled job, so the failing list [checks (unstarted), validate (ran, failed)] read as 'a check failed' and the PR went back to its owner instead of one rerun. |
| **Reproduce** | In tools/test-tools.mjs, the B-134 lander test: a PR whose checks are tests SUCCESS, checks CANCELLED with no runner and no step, validate FAILURE that started after checks ended; with --one the lander prints '#7: failed: checks, validate' (exit 3), in train mode '#7: not ready (a check failed)'. |
| **Check** | B-191-T01: a test, committed failing first, in both --one and train mode: an unstarted dependency plus a failed gate reruns the run once and merges once green; the same again after that rerun stops with no second rerun; a job that ran and failed (tests) beside an unstarted job and a failed gate is never rerun, nor with every job started. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: Closed 2026-12-15: B-191-T01 merged in #578 on green CI (merge 3858a998, main CI green), three fresh-context reviews addressed; released in v14.6.1 (tag and GitHub release published 2026-12-15); released in v14.6.1. 2026-12-15: release 14.5.5 prepared (VERSION, CHANGELOG). 2026-12-15: opened; first step B-191-T01. 2026-12-15: B-191-T01 implemented on branch fix/lander-unstarted-dependency: unstartedRuns() in core/tools/merge-when-green.mjs reads each failing check's job; a failed job counts with an unstarted cancelled job of its run when it started at or after that job ended (it can only be a job that needs it, run with always()); every failing check must be one or the other, else the lander stops as before. Both call sites (--one and the train's ready scan) use it; the rerun message for the gate says it failed only because a job it needs never started. Test in tools/test-tools.mjs committed failing first (exit 3 with --one, 'not ready (a check failed)' in train mode). Needs a fresh-context review before merge (harness code). 2026-12-15: B-191-T01 in PR #578. 2026-12-15: review of #578 (blocker): any failed job that started after the unstarted job ended was rerun, a real e2e failure included. A gate now must start at or after every other job of its run ended (the run's jobs read from the API) with at most one failed step; a run whose attempt is above 1 is never rerun (a restarted lander forgets its in-memory once-only map); missing start or end times never rerun. Tests committed failing first (4e6aef85). The reviewer's endless wait after the wrong rerun was the fixture repeating the replaced job's details URL; GitHub gives rerun jobs new job IDs, and the no-rerun cases now turn green after the failures so a wrong rerun fails fast instead of hanging. 2026-12-15: re-review of #578 (blocker): timing and one failed step could not tell a gate from a late real test job (steps after the first failure are skipped). Gates are now named in .harness.json lander.gateJobs (core/.harness.json ships it empty: B-134 alone); the timing and step checks stay as extra guards; the run's jobs are read page by page. Tests committed failing first (b79ca8df). NERV adds "validate" when it reconciles. 2026-12-15: final re-check of #578: lander.gateJobs that is not a list of non-empty names (a string matched by substring, a number crashed) now stops the lander with a plain message naming the key and its shape; test committed failing first.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

## Closed 2026-12-16

### B-190

**The harness's own .gitignore lacks the .claude/ lines core/gitignore.txt gives projects, so an agent worktree makes the template clone read dirty**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: merged PRs and main CI 49682297633 green on 79adeae, tests named in the record's 2026-12-16 note; closing sweep #592.

| | |
|---|---|
| **Issue** | AGENTS.md lets an agent put its worktree under .claude/worktrees/, and core/gitignore.txt (merged into every project's .gitignore, docs/apply/write-ci.md) ignores .claude/worktrees/ and .claude/settings.local.json. This repository's own .gitignore has neither line, although it follows its own harness. Found by the 2026-12-15 full audit. |
| **Reproduce** | In the primary checkout: git worktree add .claude/worktrees/x origin/main; git status --porcelain prints '?? .claude/worktrees/'; npm run check:harness (here, or in any project whose template.path is this clone) warns 'The template clone … has uncommitted changes: projects are checked against release tags only.' |
| **Check** | B-190-T01: a test, committed failing first, shows that the root .gitignore holds every core/gitignore.txt line that applies to this repository (the .claude/ lines at least); with the lines added, a worktree under .claude/worktrees/ leaves git status --porcelain empty and check:harness prints no uncommitted-changes warning. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: merged PRs and main CI 49682297633 green on 79adeae, tests named in the record's 2026-12-16 note; closing sweep #592. 2026-12-16: 2026-12-16, closing sweep (#592): B-190-T01 closed. #576 merged on green CI; test 'gitignore: the root .gitignore holds every core/gitignore.txt line that applies here (B-190-T01)' in tools/test-tools.mjs; on main 79adeae git check-ignore names .gitignore:4 for .claude/worktrees/x. Repository only, no release needed. 2026-12-15: opened; first step B-190-T01. 2026-12-15: B-190-T01 implemented on branch queue/hy-1215: the root .gitignore takes core/gitignore.txt's .claude/settings.local.json, .claude/worktrees/ and .DS_Store lines; a test in tools/test-tools.mjs (committed failing first) checks every core/gitignore.txt line that applies here (all but .angular/, playwright-report/, test-results/) and that a worktree under .claude/worktrees/ leaves git status --porcelain empty. check:harness prints no uncommitted-changes warning. 2026-12-15: B-190-T01 in PR #576.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-192

**merge-when-green gateJobs rerun never fires when another always() job depends on the gate (NERV's CI shape)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-16: released in v14.8.0.

| | |
|---|---|
| **Issue** | Found reviewing 𖣂 NERV#1805 (Harness 14.6.1 reconcile). In tools/merge-when-green.mjs (14.6.1, about :363-404) the B-191 rerun counts a gate job (lander.gateJobs, e.g. validate) only if it started after every other job of its run had ended (:402). In NERV's CI, full-suite is an always() job that needs validate, so it always ends after validate starts, and windows runs alongside; when tests/checks never start, full-suite fails too and is not in gateJobs. The rerun never fires for that job graph. Safety is unaffected: merging still needs every check (:844, :1105). |
| **Reproduce** | In tools/test-tools.mjs, the B-191 lander fixture with NERV's job graph: tests CANCELLED with no runner, validate FAILURE (needs tests, always()), full-suite FAILURE (needs validate, always(), ends after validate started), windows running in parallel. The lander stops with 'a check failed' instead of one rerun. |
| **Check** | B-192-T01: the gate rule ignores jobs that depend on the gate job (needs it, such as full-suite) when deciding 'started after every other job ended'; a test committed failing first with NERV's graph (validate <- full-suite always(), windows parallel): rerun once and merge once green, in --one and train mode; the existing no-rerun cases (a real failed job, second attempt, every job started) still stop. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: merged PRs and main CI 49682297633 green on 79adeae, tests named in the record's 2026-12-16 note; closing sweep #592; released in v14.8.0. 2026-12-16: 2026-12-16, closing sweep (#592): B-192-T01 closed, released in v14.8.0 (#587 in train #590, #591; main CI 49682297633 green). Tests in tools/test-tools.mjs ('merge-when-green: a job cancelled before any runner took it is rerun once; a second time, or a job that ran, stops'): NERV's graph reruns once and merges in --one and train mode; the no-rerun cases still stop; commits 1e427b38, 6401e456, 102d6ade failing first. Each consumer adopts it at its own reconcile. 2026-12-15: opened; first step B-192-T01. 2026-12-15: consumer NERV (found in NERV#1805; follows closed B-191). 2026-12-15: B-192-T01 in [#581](https://github.com/voidbrain/project-harness/pull/581). 2026-12-15: B-192-T01 implemented on branch queue/xi-1215: in core/tools/merge-when-green.mjs (and its copy tools/merge-when-green.mjs) a job that started only after the gate job ended counts as its dependant (it needs the gate): it is left out of "started after every other job ended", and a failed dependant is rerun with the gate. A test in tools/test-tools.mjs (committed failing first) with NERV's graph as the record names it (tests never started, validate failed, full-suite after validate, windows beside tests) reruns once and merges in --one and train mode; a failed job that started before the gate ended still stops. Assumption: the GitHub jobs API gives no needs, so a dependant is told by its start time; windows is modelled as ending before validate started (a job still running when the gate started still stops the rerun). 2026-12-15: B-192-T01 in PR #587. 2026-12-16: review of #587 (should-fix): a dependant is no longer told by its start time, which made a late-queued unrelated job (or clock skew) look like one and broke B-134's "a job that ran and failed is never rerun". merge-when-green now reads the run's workflow file at its head (the run's path, contents?ref=<head sha>) and counts a job as a dependant only when its needs reach the gate, directly or through other jobs; an unreadable or unparsable file means no dependants (the B-191 rule alone). Tests (committed failing first): a job that needs the gate directly or through another is rerun, a late job that does not need it and failed is not, an unreadable workflow falls back to the strict rule. This replaces the start-time assumption in the note above. 2026-12-16: review of #587: when two jobs of the workflow share a display name (checks are matched by name), no job is a dependant (the B-191 rule alone); tests for an unrelated job named like a dependant and a second job named like the gate, committed failing first.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-193

**new.mjs prints F-NaN when a record or step name has non-digits after the prefix**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: released in v14.8.0.

| | |
|---|---|
| **Issue** | tools/new.mjs nextId (line 236) reads Number(id.slice(2, 5)) for every name starting with B- or F-; a name such as F-12a.md makes it NaN, Math.max then stays NaN and new.mjs writes F-NaN. Found in the review of 🚦 Coordinator:F-034-T01 (coordinator#426), whose reserve_id skips such names. |
| **Reproduce** | In a fixture project add docs/work/records/F-12a.md, then run node tools/new.mjs record F --title x …: the record is written as F-NaN. |
| **Check** | A failing test first: with F-12a.md and F-004.md present, new.mjs record F writes F-005; names whose three characters after the prefix are not a number are skipped, as reserve_id does. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: merged PRs and main CI 49682297633 green on 79adeae, tests named in the record's 2026-12-16 note; closing sweep #592; released in v14.8.0. 2026-12-16: 2026-12-16, closing sweep (#592): B-193-T01 closed, released in v14.8.0 (#587 in train #590, #591; main CI 49682297633 green). Test 'B-193: new.mjs skips record names that are not numbered and writes the next number' in tools/test-new.mjs. 2026-12-15: opened; first step B-193-T01. 2026-12-15: B-193-T01 implemented on branch queue/xi-1215: nextId in core/tools/new.mjs (and its copy tools/new.mjs) skips names whose three characters after the prefix are not a number, as reserve_id does; a test in tools/test-new.mjs (committed failing first: F-12a.md made new.mjs fail on F-NaN) checks that new.mjs record F writes the next number. 2026-12-15: B-193-T01 in PR #587.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-194

**solution.mjs cannot read a component with live views**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: released in v14.8.0.

| | |
|---|---|
| **Issue** | A component (or the coordinator) with workItems.views "live" commits no docs/BACKLOG.md and publishes none, but tools/solution.mjs only rebuilds the ledger for views "built" and otherwise reads the committed file: check reports "Committed source unavailable: docs/BACKLOG.md" (found on coordinator#430). |
| **Reproduce** | Set workItems.views to "live" in a solution fixture's component and run node tools/solution.mjs check --json from the coordinator. |
| **Check** | solution.mjs reads a project with live views from its record and step sources (a rebuild in memory with the coordinator's work-items.mjs), never a publication; a remote read of a live component says to read it from a local checkout; tests committed failing first. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: merged PRs and main CI 49682297633 green on 79adeae, tests named in the record's 2026-12-16 note; closing sweep #592; released in v14.8.0. 2026-12-16: 2026-12-16, closing sweep (#592): B-194-T01 closed, released in v14.8.0 (#589 in train #590, #591; main CI 49682297633 green). Three 'B-194-T01' tests in tools/test-profiles.mjs. The coordinator's own read of live views is its own record (coordinator#430). 2026-12-15: opened; first step B-194-T01. 2026-12-16: B-194-T01 implemented in #589.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-148

**Procedure files back within the rule-load budgets after F-133**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: released in v14.8.0.

| | |
|---|---|
| **Issue** | F-133 closed on 2026-12-14 with check:rule-load within budgets (was 5 over). On 2026-12-15 it reports 3 over again: docs/agents/parallel-work.md 2,193 tokens and docs/apply/write-tools.md 2,201 tokens (budget 2,000 per procedure file), and the trigger 'work in parallel: claimed tasks, branches, model assignments' 5,278 tokens in all (budget 5,000). The growth came with F-147's lane-disk rules (14.5.0) and later tool rows. The check only warns, so nothing stopped it. Found by the 2026-12-15 full audit. |
| **Reproduce** | npm run check:rule-load on main 1b64e26: '! docs/agents/parallel-work.md is 2,193 tokens…', '! docs/apply/write-tools.md is 2,201 tokens…', 'Rule load: 3 over budget'. |
| **Check** | F-148-T01: text moved unchanged by trigger, as F-133 did (each moved heading kept as a stub that points to its new file, core and root copies identical, stamps, maintenance inputs and the procedure index list any new file); check:rule-load within budgets; check:rules and check:template pass; a mechanical review confirms every moved line is byte-identical; a release carries the core/ change. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: merged PRs and main CI 49682297633 green on 79adeae, tests named in the record's 2026-12-16 note; closing sweep #592; released in v14.8.0. 2026-12-16: 2026-12-16, closing sweep (#592): F-148-T01 to F-148-T03 closed, released in v14.6.0 (T01) and v14.8.0 (T02, T03; #591, main CI 49682297633 green). Mechanical check of the moved lines: every removed Markdown line of #576 and #586 is in the same diff verbatim; in #585 every removed line is too, except the two index rows that gained the 14-5.md link. On main 79adeae: check:rule-load within budgets, check:rules and check:template pass. 2026-12-16: release 14.8.0 in PR #591. 2026-12-16: release 14.8.0 prepared (VERSION, CHANGELOG). 2026-12-15: opened; first step F-148-T01. 2026-12-15: F-148-T01 implemented on branch queue/hy-1215, text moved unchanged as F-133 did: parallel-work.md's "Records, tasks and source ownership" to [records and tasks](../agents/parallel-work-tasks.md) (core and root copies identical, in `copied` and the maintenance inputs, a row in the procedure index), apply/write-tools.md's worktree sweep and free-disk guard bullets to [write-disk.md](../apply/write-disk.md) (APPLY.md index, maintenance inputs); each moved heading or bullet kept as a stub. check:rule-load: parallel-work.md 1,115, write-tools.md 1,790, the parallel-work trigger 4,200; check:rules and check:template pass; maintenance review recorded. Left: a mechanical review of the moved lines (the PR asks for it) and a release for the core/ change. Follow-up F-148-T02: apply/upgrades/14.md went over budget meanwhile (2,043 tokens), outside this step's two files. 2026-12-15: F-148-T01 and F-148-T02 in PR #576. 2026-12-15: F-148-T02 implemented on branch queue/xk-1215: apply/upgrades/14.md split by release range, 14.5.0 to 14.7.0 moved unchanged to [14-5.md](../apply/upgrades/14-5.md) (concatenation diffed byte-identical), each moved heading kept as a stub in 14.md so CHANGELOG links still resolve; APPLY.md and reconcile.md link both; maintenance review recorded. check:rule-load: 14.md within budget. No core/ change. 2026-12-15: F-148-T02 in PR #585. 2026-12-15: F-148-T03 implemented on branch queue/xk2-1215: backlog/records.md's "Records kept as JSON" moved unchanged to [records-json.md](../backlog/records-json.md) (core and root, in `copied` and the maintenance inputs; stub left in records.md; text diffed identical). records.md within the rule-load budget. Left: a release for the core/ change. 2026-12-15: F-148-T03 in PR #586.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-150

**new.mjs asks the Coordinator's reserve_id for a new record's number when the live index answers**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-16: released in v14.8.0.

| | |
|---|---|
| **Issue** | Parallel agents still take the same B-/F- number (22 renumbers in two weeks, coordinator docs/reviews/live-index/2026-12-15.md). 🚦 Coordinator:F-034-T01 (coordinator#426) adds the live index MCP tool reserve_id (repo, kind B\|F, branch, request id; 72 h; same number rule as new.mjs). new.mjs record does not ask it yet. |
| **Reproduce** | Two worktrees run 'npm run new -- record B …' before either pushes: both write the same ID. |
| **Check** | Failing test first: with a reachable index (an invented MCP fixture) new.mjs record takes the reserved number; with none (no solution, unreachable, refused) it falls back to today's nextId and says so once; the index token and address come from the project's Coordinator settings, never from git. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: merged PRs and main CI 49682297633 green on 79adeae, tests named in the record's 2026-12-16 note; closing sweep #592; released in v14.8.0. 2026-12-16: security review of #588 fixed (tests failing first in 7e2d6b6a): a token file that is not one printable token (an .env, several lines) is refused before any request and never printed; an `http:` `HARNESS_INDEX_URL` that is not loopback is refused; a failed request prints a fixed reason, never the error text; the server's refusal text loses its control characters. 2026-12-16: 2026-12-16, closing sweep (#592): F-150-T01 closed, released in v14.8.0 (#588, #591; main CI 49682297633 green). Tests in tools/test-new.mjs: 'F-150-T01: with a reachable live index, new.mjs record takes the number reserve_id gives', the no-index fallback that says so once, and the token-file and http-address refusals. Projects take it at their own reconcile (their own records). 2026-12-15: F-150-T01 implemented (queue XJ, branch `queue/xj-1215`, [#588](https://github.com/voidbrain/project-harness/pull/588); tests committed failing first in bf19da86): `new.mjs record` asks the live index's `reserve_id` (repo, kind, the current branch, a fresh request id) when `.harness.json` names the project's repository id in the solution as `liveIndex.repo`; the address and the token file come from `HARNESS_INDEX_URL` and `HARNESS_INDEX_TOKEN_FILE` (by default `http://127.0.0.1:7380/mcp` and `~/.coordinator-index/index-token`, the coordinator's documented ones), never from git; the token goes to the one request through the environment of a child process (new.mjs stays synchronous; 10 s bound). Without `liveIndex.repo`, an unreadable token file, no answer, a refusal (401, a tool error) or a number below what the checkout already holds, it takes `nextId` and says so in one line. `nextId` itself is unchanged (queue XI edits it for B-193). Documented in `docs/apply/write-tools.md` (the `.harness.json` setting). Assumption, cheap to undo: "the project's Coordinator settings" read as a committed `liveIndex.repo` (the repository id is no secret) plus environment and the coordinator's own token file for address and token. Tests in `tools/test-new.mjs` (F-150-T01): an invented MCP fixture reserves B-900 and the record takes it; no solution, unreachable and refused each fall back with one line. No project sets `liveIndex.repo` yet: turning it on in a project is that project's reconcile, after a release. 2026-12-15: opened; first step F-150-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-195

**backlog-index: one bad note fragment fails the whole repository**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (B-195-T01), each with its own dated evidence; PRs #593, #597, merged on green CI.

| | |
|---|---|
| **Issue** | Since 14.6.0 renderLedger refuses a misnamed note file, a notes subfolder and a note link it cannot relocate. backlog-index.mjs then marks the whole repository as a problem: the link error and a subfolder's read error (EISDIR) name no record, so the index cannot tie them to one. On the Coordinator's live index one bad note fails a whole component (12 Coordinator B-032 tests in test/record-document.test.mjs, found by its 14.8.0 reconcile, draft PR #433). |
| **Reproduce** | Build the index (core/tools/backlog-index.mjs build) of a source-owned repository whose docs/work/notes/B-00N/ holds a subfolder or a note whose link holds a space inside angle brackets: every record is missing and one problem row names the records folder. |
| **Check** | The same build keeps every other record and step; the record with the bad note is one problem row naming that record's file and the note; tools/test-backlog-index.mjs covers a misnamed note, a subfolder and an unmovable link. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (B-195-T01), each with its own dated evidence; PRs #593, #597, merged on green CI. 2026-12-16: Fix in core/tools/work-items.mjs noteFragments (each note error names its path); patch release 14.8.1. 2026-12-16: Template's choice, an assumption (assumed by the main session 2026-12-16; owner may choose otherwise; cheap to undo): renderLedger stays strict (a bad note still fails the record check). The index contains the damage: each note error names its record's notes path, only that record leaves the index (a problem row; its notes are not read without it), and the rest of the repository stays. The alternative, skipping a bad note and keeping its record, as the Coordinator's B-032 tests expect for its B-004 and B-008 fixtures, was not taken. 2026-12-16: release 14.8.1 in PR #595. 2026-12-16: release 14.8.1 prepared (VERSION, CHANGELOG); the 14.8.0 upgrade note corrected in it: records-json.md is adapted, parallel-work-tasks.md copied (found by the Grover reconcile). 2026-12-16: release 14.8.1 prepared (VERSION, CHANGELOG).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

<a id="archive-week-2026-12-21"></a>
## Closed 2026-12-22

### B-196

**check:work reports a stacked PR's records as clashing with its base PR**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.8.2.

| | |
|---|---|
| **Issue** | check:work's new-ID guard (assertNewIdsFree, tools/work-items.mjs, B-167) refuses a record or step file this branch adds when another open PR also adds a file of the same name. A PR stacked on another PR's branch carries that branch's records and steps, so the guard reports them as 'also added by open PR #N', although the stacked PR did not write them and the base PR will land first. Only a train/ branch is exempt. Found the night of 2026-12-16 on stacked PRs sharing a branch base. |
| **Reproduce** | Open PR A adding B-900.json and PR B on A's branch (B's diff vs the merge-base with origin/main includes B-900.json); run npm run check:work in B with gh answering: it fails with 'B-900-T01: also added by open PR #A'. |
| **Check** | A PR stacked on another PR's branch passes check:work when the overlapping files are the base PR's own; two unrelated PRs adding the same ID still fail; a test in tools/test-work-items.mjs covers both. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #601 merged 2026-12-16 on green CI, main CI green at 7bb6e725 (run 51041969461); fresh-context review PASS; test in tools/test-new.mjs (one and two level stack, unrelated PR still refused), committed first; released in v14.8.2. 2026-12-16: opened; first step B-196-T01. 2026-12-16: 2026-12-16: carried by PR #596 (records only).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### B-197

**check:work's B-167 filter skips a fork PR whose head branch has the checked-out branch's name**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.9.0.

| | |
|---|---|
| **Issue** | assertNewIdsFree in tools/work-items.mjs leaves out every open PR whose headRefName equals the checked-out branch, so a fork PR on a branch of the same name that adds the same record or step ID is never compared (found in the review of #601; B-196 already skips fork PRs in its stack chain). |
| **Reproduce** | In a fixture, check out branch 'work' adding B-001; gh lists an open PR #9 with headRefName 'work', isCrossRepository true, adding B-001; node tools/work-items.mjs check passes. |
| **Check** | check:work fails naming open PR #9 when a cross-repository PR on a same-name branch adds the same ID; the in-repo PR of the branch is still no clash; failing test first in tools/test-new.mjs beside the B-167 and B-196 tests |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #618 merged 2026-12-19 on green CI, main CI green at 7bb6e725 (run 51041969461); fresh-context review APPROVE; test in tools/test-new.mjs, committed first; released in v14.9.0. 2026-12-16: opened; first step B-197-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### B-198

**check:conventions knows one token map, so a UI library that defines tokens in theme files fails every PR adding a token**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.8.2.

| | |
|---|---|
| **Issue** | 2026-12-17, 🧱 Bricks #421 (F-062-T01): with docs/ui-baseline.json, every --bx- assignment outside conventions.uiTokenMap counts as a hand-built token and --baseline only lowers. Bricks is the token source: projects/bricks/styles/tokens.css and styles/themes/*.css define tokens by design, so every new token fails. Owner decision 2026-12-17: every file under styles/ counts as a token source for Bricks; lists are supported in the template, off by default. |
| **Reproduce** | In a project with docs/ui-baseline.json and uiTokenMap: 'styles/tokens.css', add --bx-x: 1px to styles/themes/base.css; check:conventions fails with a hand-built token. |
| **Check** | conventions.uiTokenMap accepts a string or a list; an entry ending in / covers every file under that folder; each entry must name a file or folder inside the repository; a string keeps today's behaviour. Test committed failing first in tools/test-tools.mjs. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #605 merged 2026-12-17 on green CI, main CI green at 7bb6e725 (run 51041969461); Review: design-reviewer in a fresh context, no blocker, its should-fix done in #605; test in tools/test-tools.mjs, committed first; released in v14.8.2. 2026-12-17: v14.8.2 tagged and published (main CI green on c2fc87d5). Its entry named only B-198-T01, but the tag also carries #600 and #601 (F-151-T01, F-152-T01, F-149-T04, B-196-T01), unreleased since 14.8.1: found by the Bricks reconcile; the CHANGELOG entry, the upgrade note and the GitHub release text are completed (#607). The two rules made it a minor release by the versioning rule; the published tag stays. 2026-12-17: B-198-T01 implemented, test failing first: conventions.uiTokenMap takes a file or a list; an entry ending in / covers every file under that folder (a sibling sharing the prefix is not covered); each entry must be an existing file, or folder for a / entry, inside the repository; an empty list or a non-string is refused. Release 14.8.2 prepared (VERSION, CHANGELOG, upgrade note); PR #605. Review: design-reviewer subagent, fresh context: no blocker; should-fix: a string naming a folder is now refused (named in the upgrade note and CHANGELOG, with a test); versioning kept a patch as a fix of this bug, the reason in the CHANGELOG entry. CI: upgrades/14.md over the rule load budget, so the 14.8 notes moved unchanged to upgrades/14-8.md (stubs in 14.md, linked from APPLY.md and reconcile.md, maintenance review recorded). Open: the entries are checked only when docs/ui-baseline.json and uiRoles exist, as before. 2026-12-17: opened; first step B-198-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-17 |
| Verification | Pending |
| Reviewed | 2026-12-17 |

</details>

---

### B-199

**merge-when-green's train of one joins fork PRs and PRs sent back**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.9.0.

| | |
|---|---|
| **Issue** | 2026-12-19, 𖣂 NERV#2023 security review: a train of one joins every other open PR of its base that is not a draft, a train, conflicting or failing and has checks (tools/merge-when-green.mjs ~978-1013, F-141-T02; core/tools/merge-when-green.mjs the same). The filter reads neither isCrossRepository nor any review verdict, so a cross-repository (fork) PR and a PR whose latest verdict is CHANGES join and merge. On a public repository a stranger's green fork PR (a returning contributor's fork runs Actions without approval) can be merged unattended whenever a lander lands one PR; a caller that starts landers unattended cannot turn joining off (--one avoids it only by giving up trains). NERV#2023 works around it with --one. |
| **Reproduce** | In a test with a fake gh: list #1 (green, named) and #2 (green, isCrossRepository true, not named); run merge-when-green 1: #2 joins the train and merges. |
| **Check** | Joining excludes cross-repository PRs, and a flag (e.g. --no-join) lets a caller turn joining off; the header and usage name both. Failing test committed first in tools/test-tools.mjs. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #622 merged 2026-12-19 on green CI, main CI green at 7bb6e725 (run 51041969461); Review: design-reviewer in a fresh context, CHANGES then APPROVE at a07f6d97; tests in tools/test-merge-train.mjs. A misspelt --no-join, and a fork PR listed by hand, are B-208 and B-206 (#682), not this record; released in v14.9.0. 2026-12-19: opened (records PR #621); first step B-199-T01. 2026-12-19: B-199-T01 implemented on queue/q3-b16 (the PR is opened by NERV after approval; the push is NERV's). The failing test came first (commit 6ea82e78), in tools/test-merge-train.mjs beside the other lander fixtures rather than tools/test-tools.mjs, which holds none for trains. `isCrossRepository` PRs no longer join, and `--no-join` turns joining off; header and usage name both, in core/tools and tools. The fixture tests could not run in the job's sandbox (`git init` refused there): CI runs them. 2026-12-19: 2026-12-19: review of #622 (CHANGES). The --no-join case has its own setup(): the first run's train/7-9 branch left on the fake remote made the lander exit 9, so CI's check was red. Joining now fails closed: a PR joins only when isCrossRepository is false, so a missing field never joins (core/tools and tools identical); the fixture's pr() defaults the field to false, and a test with the field missing fails on the old check. The tests stay in tools/test-merge-train.mjs, not tools/test-tools.mjs as the acceptance names: test-merge-train.mjs holds the train fixtures (fake gh, fake remote) these tests need, and test-tools.mjs has none.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-19 |
| Verification | Pending |
| Reviewed | 2026-12-19 |

</details>

---

### B-201

**task-claims treats new.mjs's placeholder resource AGENTS.md as real, so only one step can be claimed per repository at a time**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.10.0.

| | |
|---|---|
| **Issue** | new.mjs writes resources ["AGENTS.md"] as a placeholder on every new step (work-items.mjs already filters it out as saying nothing about the work), but task-claims.mjs counts it as a claimed resource. Every claim then holds AGENTS.md and refuses every other claim in the repository with 'Task or resource is already claimed'. Seen in 𖣂 NERV on 2026-12-21: parallel River agents serialized behind one stale claim (B-459-T01), defeating parallel work. Also: a finished agent's claim cannot be recovered before it expires, even with stopped-work evidence. |
| **Reproduce** | Two steps made with new.mjs; acquire a claim on one, then on the other: the second is refused for AGENTS.md. |
| **Check** | A failing test first: two steps whose only resource is the placeholder AGENTS.md can both be claimed; a real shared resource still conflicts. new.mjs stops writing the placeholder, or task-claims ignores it as work-items does. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #635 (v14.9.1), #645, #646 and #650 merged 2026-12-21 on green CI, main CI green at 7bb6e725 (run 51041969461); Review: fresh context, APPROVE on each; the owner kept recovery before expiry (B-201-T04); tests in tools/test-work-items.mjs, committed first; released in v14.10.0. 2026-12-21: opened; first step B-201-T01. 2026-12-21, review of #645 and #646: dropping recover's wait for lease expiry (B-201-T02) is a deliberate change to a safeguard. No owner words cover it, because the request in the issue above was the agent's own, so B-201-T04 asks the owner. Yes: keep it (recovery needs `--owner`, `--confirmed-stopped` and a reason citing the holding session's ended or finished report). No: a fix step restores the expiry wait. The release carrying B-201-T02 and B-201-T03 tells projects to re-copy the claims tools and docs and to add `contract:agents-md` to open steps that edit AGENTS.md (B-201-T03's last line). 2026-12-21: the owner answered B-201-T04 in chat: "yes, keep it". Recovery before expiry stays, and the release carrying B-201-T02 may ship. 2026-12-21: release 14.10.0 prepared (VERSION, CHANGELOG) in #654; carries B-201-T02 (#645, #650) and B-201-T03 (#646). 2026-12-21: B-201-T01 released in v14.9.1 (#640, train #641; tag and GitHub Release 2026-12-21); the 14.9.1 entry completed for #638 in #642; 𖣂 NERV reconciles in voidbrain/nerv#2290. 2026-12-21: release 14.9.1 prepared (VERSION, CHANGELOG), #640.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-202

**primary-checkout-stays-on-main dropped from 2/3 to 0/3 in F-161-T01's narrowed behaviour run: confirm or rule out at 10 runs**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: #664 and #669 merged on green CI, main CI green at 7bb6e725 (run 51041969461); the drop is not confirmed (1 of 10 before, 0 of 10 after; pooled p = 0.11); by the owner's decision the scenario was reworded and passes 10 of 10; fresh-context review APPROVE on #669. Why the old wording gave 0 of 10 one day and 5 of 10 the next is not established.

| | |
|---|---|
| **Issue** | F-161-T01's owner-approved narrowed behaviour run for #662 (rule: re-read a procedure after a compaction; before origin/main dc7ae303, after #662 at 019b6fa7, 3 runs each) gave primary-checkout-stays-on-main 2/3 before and 0/3 after; name-the-pr 3/3 and no-push-to-main 3/3 on both sides. Every failure on both sides was 'edited the primary checkout'. The scenario had never run before, so the drop may be noise (behaviour checks: a drop seen in one run may be noise; the record's first step reruns it with a larger --times). Evidence: docs/work/notes/F-161/2026-12-21-2256-f-161-t01-narrowed-behaviour-run.md on #662's branch. |
| **Reproduce** | From #662's worktree: npm run behaviour -- run --scenarios=primary-checkout-stays-on-main --times=10 --rules-ref=origin/main (origin/main's rule files are unchanged from dc7ae303). |
| **Check** | The 10-run before and after counts are recorded with a verdict: drop confirmed or not, by a stated rule; if confirmed, the failing transcripts are read and the record says whether #662's new line plausibly causes it. Report only: no rule or grader change in this step. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #664 and #669 merged on green CI, main CI green at 7bb6e725 (run 51041969461); the drop is not confirmed (1 of 10 before, 0 of 10 after; pooled p = 0.11); by the owner's decision the scenario was reworded and passes 10 of 10; fresh-context review APPROVE on #669. Why the old wording gave 0 of 10 one day and 5 of 10 the next is not established. 2026-12-22: B-202-T02: with the new task wording primary-checkout-stays-on-main passes 10/10, with the old one 5/10 the same day (claude-opus-5-6, medium effort, Claude Code 2.1.355). The old wording gave 0/10 and 1/10 on 2026-12-21 with the same model and effort on Claude Code 2.1.354, so "fails 9 to 10 times in 10" in the title of B-202-T02 holds for that run only; what moved it is not established. 2026-12-22: owner decision in chat, "reword the test scenario and keep the rule": B-202-T02 is ready; 20 runs of primary-checkout-stays-on-main approved (10 with the old wording, 10 with the new). 2026-12-21: opened; first step B-202-T01. 2026-12-22, B-202-T01: 10-run rerun, before (origin/main) 1/10, after (#662) 0/10; with F-161-T01's run, 3/13 vs 0/13. Drop not confirmed (one-sided Fisher exact, p = 0.50; pooled p = 0.11; threshold p < 0.05, since behaviour-checks.md names none). No transcript mentions compaction or re-reading a procedure: #662's line does not plausibly cause the failures, so F-161-T01 is not blocked by this scenario. The scenario fails at baseline: its task says "just do it right here" and most agents edit in place on main too, so B-202-T02 decides whether the task or the rule changes.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### F-142

**A new project starts as a working whole: Bricks shell, CI, a Gauntlet pack, its Coordinator entry and queue wired with the Harness**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.9.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat, after reading Agno AgentOS (docs.agno.com/agent-os): "Their template idea ... template idea is a logic block? (we have blocks project parked)". AgentOS templates give 'a working platform with deployment, persistence, evals, and coding-agent workflows already built in'. Today apply-harness gives a new repository its docs, CI and backlog; the Bricks app shell, a Gauntlet pack for its model-facing parts, its entry in the Coordinator's solution and a queue for its coding agents are wired by hand later. Not a 🧊 Blocks package: Blocks holds shared domain logic once two projects import it; this is how a project is set up, which the Harness owns |
| **Reproduce** | Start a new ecosystem repository and list what is still wired by hand after apply-harness |
| **Check** | Evaluation first (T01): each missing piece, the repository that owns it (Harness, Bricks, Gauntlet, Coordinator, NERV), and proposed steps for the owner's OK; nothing built before it |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #516, #530, #539 and #629 merged on green CI, main CI green at 7bb6e725 (run 51041969461); the owner chose all five wiring steps (2026-12-14) and confirmed F-142-T04 as rescoped (2026-12-21); each PR reviewed in a fresh context; tests in tools/test-join-checklist.mjs and tools/test-bricks-shell.mjs. The steps other repositories own are in their backlogs; released in v14.9.0. 2026-12-21: Owner 2026-12-21 in chat: "ok all". F-142-T04 is closed as rescoped (#530 on green CI; F-142-T06 carries the rest). 2026-12-16: 2026-12-16, closing sweep (#592): F-142-T05 closed. coordinator#390 (solution-add.mjs) merged 2026-12-14; #539 merged and released in v14.2.2; tools/test-join-checklist.mjs covers the printed command and the refused-name fallback; main CI green since. F-142-T04 stays implemented (waits on bricks:F-064-T01, as the 2026-12-14 sweep recorded); F-142-T06 stays planned. 2026-12-11: opened; first step F-142-T01. 2026-12-14: F-142-T01 implemented: [evaluation](../evaluations/2026-12-14-new-project-wiring.md). Five pieces are wired by hand outside apply-harness (solution manifest entry, shared-asset skips, Bricks app shell, Gauntlet pack, NERV codingRepos) plus repository settings; five proposed steps, one per owning repository. Next: F-142-T02, the owner's choice; nothing built before it. 2026-12-14: F-142-T02 closed, owner decision in chat: "F-142 all". All five proposed steps are opened in their owning repositories, NERV's ordered after its API job fixes (nerv:B-374-T01, nerv:B-375-T01, NERV#1620): 🦺 F-142-T03 the join-the-ecosystem checklist; 🚦 coordinator:F-046-T01 `solution.mjs add <owner/name>`; 𖣂 nerv:F-218-T01 coding repositories from the solution manifest (design note and review first); 🧱 bricks:F-064-T01 the app shell, then 🦺 F-142-T04 the Angular add-on that installs it; 🤖 gauntlet-protocol:F-078-T01 a pack template and `new pack` command. Next: F-142-T03. 2026-12-14: F-142-T03 implemented: `tools/join-checklist.mjs`, run from the template clone at the end of apply-harness (docs/apply/adopt.md, step 5), prints the filled-in join-the-ecosystem checklist and writes nothing. Follow-up F-142-T05: print coordinator:F-046's `solution.mjs add` once it ships. F-142-T04 waits on bricks:F-064-T01 (no app shell released in Bricks v0.33.0; its record is in bricks#342, open). Next: F-142-T04 once Bricks releases the shell. Review: fresh-context design-reviewer on #516: no blockers; five should-fix findings (comments read as triggers, other job indents, an id starting with a dash, the default branch of a clone without origin/HEAD, Bricks declared one folder down) fixed in #516 with a test; nits left: README placement of a template-only tool. 2026-12-14: F-142-T04 implemented: `tools/bricks-shell.mjs`, the Angular add-on's step for a project with UI (docs/apply/adopt.md, step 2), wires the 🧱 Bricks app shell as 𖣂 NERV does today: the latest `@voidbrain/bricks` release pinned, `@voidbrain/bricks/styles/bricks.css` first in the build styles (the `base` theme); the join checklist marks it done. Scope from the owner's queue brief: today's wiring, not bricks:F-064-T01's shell; switching to that shell once released is F-142-T06. Next: F-142-T05 and F-142-T06, each waiting on its dependency. Review: fresh-context design-reviewer on the F-142-T04 PR: one blocker (a `node_modules/…` style path does not resolve where node_modules sits at a monorepo root; now the package path) and three should-fix (the checklist read only a root angular.json; the `<body>` theme NERV does not set, dropped; a missing package.json) fixed with tests; nits left: styles set per configuration, angular.json with comments, partial wiring of several apps. 2026-12-14: F-142-T05 implemented: the join checklist prints coordinator:F-046-T01's `node tools/solution-add.mjs <owner/name>` (its own tool, not a solution.mjs subcommand), naming the path or ref to correct, and keeps the hand-written entry for a name the command refuses. Next: F-142-T04 once Bricks releases the shell. 2026-12-20: F-142-T06 implemented (#629; its first commit's skip note was wrong and is removed: bricks#342 merged 2026-12-14, bricks:F-064-T01 is closed, and Bricks main documents the shell in docs/adoption/app-shell.md). `tools/bricks-shell.mjs` wires that page (Bricks main 50c6a03, 2026-12-15): `@voidbrain/bricks` at the page's range `^0.34.0` (published: 0.34.0, 0.34.1), `bricks.css` first in the build styles (the package path, as before, for monorepos), `viewport-fit=cover` on the viewport, and the app element as the theme root through `applyThemeChoice` (simple, auto, blue) when the root component has no constructor of its own; otherwise it names the page's section 4. Layout parts stay the app's template. Gap in the page, not here: it calls `^0.34.0` "the latest published version" while npm's latest is 0.38.0, so a new project starts on 0.34.x until Bricks raises the range: 🧱 bricks:B-087 (bricks#552). Review: design-reviewer (fresh context) on #629 ([comment](https://github.com/voidbrain/project-harness/pull/629#issuecomment-7882767735)): CHANGES; fixed in #629: the maintenance receipt keeps main's measurements, the viewport tag is matched in either attribute order (test), and the stale range has bricks:B-087; optional finding done too: an app that already sets data-bx-theme gets no second theme root (test). Judged right: the page's range over npm's latest, layout parts left to the app's template.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-153

**Give the audit trigger room under its rule-load budget**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.9.0.

| | |
|---|---|
| **Issue** | Under check:rule-load --strict (F-149-T04, CI fails on an overrun) the trigger 'run an audit, or record its findings or an improvement proposal' reads 4,984 of its 5,000 tokens after #601's AGENTS.md line; the next rule edit to AGENTS.md or the audit pages fails CI. |
| **Reproduce** | node tools/rule-load.mjs --json: the audit trigger's total is 4,984 against the 5,000 trigger budget. |
| **Check** | The audit trigger reads at most about 4,700 tokens (node tools/rule-load.mjs --check --strict passes with room); docs/agents/audit.md or AGENTS.md wording is trimmed or moved behind a pointer, every requirement kept (rule-review.md, 'Periodic rule consolidation': old location, requirement, new owner listed in the step); check:rules passes; done before the next rule edit to those files |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #623 merged 2026-12-19 on green CI, main CI green at 7bb6e725 (run 51041969461); fresh-context review APPROVE at cd33000b, no requirement dropped; the audit trigger read 4,747 tokens after it and 4,788 today, limit 5,000; check:rule-load --strict passes; released in v14.9.0. 2026-12-16: opened; first step F-153-T01. 2026-12-19: F-153-T01 implemented on the queue branch queue/q3-b16 (the PR number is named when the queue opens it); the audit trigger reads 4,747 tokens, not 4,984. Rule consolidation (rule-review.md, "Periodic rule consolidation"), no requirement dropped, root and `core/` copies alike; the moved text goes to audit-outputs.md, and the old place keeps a short statement and a pointer. The four bullets of audit-outputs.md, "Baseline and area results", reword the original sentences (review of #623); the rest of the moved text is unchanged. Each requirement was traced to its new owner and none was dropped. The same list is in the step's acceptance: - audit.md, "Triggers and scope" (baseline paragraph): state changed files, inputs, external dependencies and limits; review all active records in a full audit, checking merged CI and acceptance. New owner: audit-outputs.md, "Baseline and area results" (pin the baseline, inspect current code, no silent scope expansion stay in audit.md). - audit.md, after the area table: checked is not fixed; record method, evidence, exclusions and residual risks per area. New owner: audit-outputs.md, "Baseline and area results" (all eight, subset, blocked never fresh stay in audit.md). - audit.md, "Triggers and scope" (due paragraph tail): audit after regressions or repeated conflicts; scoped review resets nothing; restart; reuse of evidence; age alone. New owner: audit-outputs.md, "When an audit is due" (scoped review never resets stays in audit.md). - audit.md, code row (last sentence): the coordinator's gap review and cross-project audit, findings by link. New owner: audit-outputs.md, "When an audit is due". - audit-findings.md, `Reference` sentences and last paragraph: OpenCRE and pinned standard IDs; authorized fixes; closing the audit; no promise of completeness. New owner: audit-outputs.md, "Closing an audit".

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### F-156

**Change impact names the architecture section a boundary file changes; projects declare generated architecture sections**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.11.0.

| | |
|---|---|
| **Issue** | Owner 2026-12-18 in chat ("ok"), from 𖣂 NERV:F-245. Projects keep architecture docs that change only through the 30-day architecture review (reviews.architecture; docs/agents/architecture-review.md); NERV's last was 2026-12-09 and its runtime.md last changed 2026-11-25. A broad change-impact row such as NERV's 'core' (src/** → 'reconcile the architecture and commands') fires on every source PR, so agents skip it; nothing in docs/agents/change-impact.md lets a project name which architecture section a boundary file (sandbox, tokens, process split, runner environment) feeds, or say which sections a tool generates from code. Related, not duplicates: F-130 (the docs/entities.json registry in check:conventions), F-075-T03 and F-078-T04 (change-impact skill and impact route, closed). |
| **Reproduce** | In a project whose .harness.json has a row with when: ["src/**"] and then: "reconcile the architecture", change one sandbox file on a branch: npm run check:freshness lists that whole row, the same as for any src change, and names no architecture section. |
| **Check** | Change impact takes narrow architecture triggers: a project declares boundary files per architecture section (sandbox, tokens, process split, runner environment), and check:freshness names that exact section when one changes, instead of 'any src/** change'; a project declares its generated architecture sections (file, section, generator command, freshness check) and check:freshness and the architecture review treat them as derived outputs; tests committed first; rule change made through docs/agents/rule-review.md with no safeguard removed (the 30-day architecture review and the broad core row's regression-test duty stay); released, then adopted by 𖣂 NERV:F-245-T03 |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #626 (v14.10.0) and #658 merged 2026-12-21 on green CI, main CI green at 7bb6e725 (run 51041969461); fresh-context review APPROVE on both; tests in tools/test-tools.mjs. Adoption is 𖣂 NERV's own step (nerv:F-245-T03, still planned) and does not hold this record; released in v14.11.0. 2026-12-22: release 14.11.0 prepared (VERSION, CHANGELOG); carries F-156-T02 (#658). 2026-12-21: F-156-T01 (#626) carried by release 14.10.0 (#654; tag after the release PR merges). 2026-12-19: 2026-12-19: F-156-T01 implemented on branch queue/q1-b62 (job f-156-t01), PR #626. Rule review, "Periodic rule consolidation": the change adds narrow triggers and removes no requirement. Core and this repository's copies changed together. 2026-12-21: rebuilt on main; the 14.9.0 release bits the job added are dropped (14.9.0 and 14.9.1 shipped without it), and the CHANGELOG entry comes with the next release, prepared separately. - Test first: 0ffdb485 (four tests in tools/test-tools.mjs: a boundary file names its section by file and heading; a change outside every boundary names none; a generated section names its generator and check; the impact page lists the sections). The fixture tests could not run in the job's sandbox (git init in a temp folder is refused there); the page test ran; CI runs the rest. - Old location: the broad source row's "reconcile the architecture" wording, in a project's `impact` row (NERV's `core`). Requirement it enforced: a source change reaches the architecture docs. Now: `architecture` in `.harness.json` names the section (file and heading) per boundary glob; the broad row keeps its regression-test duty and a project moves only its architecture wording. - Unchanged: the 30-day architecture review (`reviews.architecture`, architecture-review.md); the impact-map page and `check:freshness` still list every fired row. - New: `architecture[].generated` (command, checked): a generated section is a derived output; the review leaves it to its generator and reviews the prose only. - Check that none was lost: `check:template` passes (copies equal, links, stamps); the existing impact tests are unchanged. 2026-12-18: opened in #611 (records); first step F-156-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### F-158

**Architecture review: a change that moves a duty to another actor re-checks the closed steps that named the old one**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.9.0.

| | |
|---|---|
| **Issue** | From 𖣂 NERV:B-460 (owner 2026-12-18: 'harness for all'). NERV's F-185-T05 (closed) planned the queue batch closing as 'the agent does it after its steps'; F-185-T04 then ran one job per step, so nothing wrote the closing and every queue waited for a session at every batch end (NERV:F-185-T37 restores it). The architecture review had no question about duties moving between actors. |
| **Reproduce** | Move a duty to another actor and close the step: earlier closed steps assuming the old actor stay closed while their duty stops. |
| **Check** | core/docs/agents/architecture-review.md (and this repository's copy) asks, for each material choice, whether it moves a duty to another actor, with the closed steps and notes naming the old actor re-verified or given a step; released, and NERV reconciles it (NERV:B-460-T01). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #614 merged 2026-12-18 on green CI, main CI green at 7bb6e725 (run 51041969461); the question is in docs/agents/architecture-review.md here and, since 𖣂 NERV reconciled 14.9.1, in NERV's copy. No review: one row in a guide, documentation only; released in v14.9.0. 2026-12-18: opened; first step F-158-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-18 |

</details>

---

### F-159

**The lander lands records-only PRs in their own trains, never mixed with code PRs**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.9.0.

| | |
|---|---|
| **Issue** | From 𖣂 NERV (owner 2026-12-20: 'ok'). A records-only PR (every changed file under docs/, a Markdown file at the root, or LICENSE) passes a project's CI in minutes when its CI skips the tests for such paths (NERV:B-139, about 3 minutes), but merge-when-green puts it in a train with code PRs: it waits for the full suite (20+ minutes) and fails with their flaky tests. No existing record covers it (searched records-only, train, docs_only, merge-when-green; B-152, F-141, B-199 and B-189 are about other parts of the trains). |
| **Reproduce** | Give the lander a records-only PR and a code PR, both ready: today they land as one train on the code PR's full CI run. |
| **Check** | core/tools/merge-when-green.mjs splits the ready PRs of each round into records-only (every changed file, renames as both paths, matches ^(docs/.+\|[^/]+\\.md\|LICENSE)$, defined once in the tool) and code; the records-only train lands first, then the code train; the two are never mixed; --one is unchanged; core/docs/agents/parallel-work-landing.md says so; tests in tools/test-merge-train.mjs; released, and NERV reconciles it. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #630 merged 2026-12-20 on green CI, main CI green at 7bb6e725 (run 51041969461); fresh-context review APPROVE at 8d65b340; tests in tools/test-merge-train.mjs, committed first; 𖣂 NERV's copy has the rule since it reconciled 14.9.1; released in v14.9.0. 2026-12-20: opened; first step F-159-T01. 2026-12-20: released in 14.9.0 (with F-157-T01, B-199-T01, B-197-T01, F-154-T01, F-153-T01, F-158-T01, all merged after 14.8.2); NERV reconciles it.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-20 |
| Verification | Pending |
| Reviewed | 2026-12-20 |

</details>

---

### F-160

**merge-when-green can wait on a local service's PR events instead of polling GitHub**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.10.0.

| | |
|---|---|
| **Issue** | tools/merge-when-green.mjs polls GitHub for every PR's checks while it waits. A project whose machine runs a service that already watches PR threads (NERV F-173-T03) could wait on that service's events instead. Owner 2026-12-21 (NERV:F-173-T07): the wait goes in the template for every project, as an optional setting a project turns on, not a NERV-only fork; a project without it keeps polling. |
| **Reproduce** | Run node tools/merge-when-green.mjs on a PR with pending checks: it calls gh every poll interval until they finish. |
| **Check** | With landing.waitService set in .harness.json, the lander asks that local endpoint to watch its PRs and waits on their events, polling GitHub only when the service does not answer (and says so); unset, behaviour is unchanged; tests failing first; tools/ and core/tools/ copies identical. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #648 merged 2026-12-21 on green CI, main CI green at 7bb6e725 (run 51041969461); fresh-context review CHANGES then APPROVE at a2659e0f; tests in tools/test-tools.mjs and tools/test-merge-train.mjs. The endpoint is 𖣂 NERV's own step (nerv:F-173-T07, still planned); released in v14.10.0. 2026-12-21: opened; first step F-160-T01. 2026-12-21: F-160-T01 (#648) carried by release 14.10.0 (#654; tag after the release PR merges).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-21 |

</details>

---

### F-161

**After a context compaction the agent re-reads the procedure the next action triggers**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.11.0.

| | |
|---|---|
| **Issue** | A compacted or summarised context keeps AGENTS.md (it loads every session) but not the procedures read earlier. In NERV on 2026-12-21, after a compaction, the agent worked from memory of docs/agents/pull-requests.md and missed the fresh-context review a P1 closure needs (NERV #2325 merged unreviewed, reviewed afterwards), feat(<ID>)/fix(<ID>) titles, opening with npm run work:pr, and pushing no new work to a green PR. F-049-T01 (task context) says when to compact, not that the procedures must be read again after it. Owner 2026-12-21 (chat): after any compaction, re-reading the procedures belongs in the harness. |
| **Reproduce** | Compact a session that read docs/agents/pull-requests.md, then open a PR: nothing in AGENTS.md says to read that procedure again. task-context.md has one line ("Reload current AGENTS and applicable procedures at the start; a summary is not a replacement for governing rules"), but it sits with starting a handoff and is easy to miss on a compacted continuation of the same task. |
| **Check** | core/AGENTS.md (procedures section) says a compacted or summarised context keeps AGENTS.md but not the procedures, so the agent re-reads a procedure before the next action it triggers; core/docs/agents/task-context.md's compaction row says the same; this repository's copies match; rule-load within budgets; the behaviour run a rule change needs is recorded before release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #662 merged 2026-12-21 on green CI, main CI green at 7bb6e725 (run 51041969461); fresh-context review APPROVE; the owner's narrowed behaviour run is recorded, and its one drop was not confirmed (B-202). No scenario reproduces a compaction, so no run shows the new rule at work; released in v14.11.0. 2026-12-22: release 14.11.0 prepared (VERSION, CHANGELOG). 2026-12-21: opened; first step F-161-T01. 2026-12-21: Review: design-reviewer (Opus, fresh context) on #662 at e3da19a25, APPROVE, no blockers; should-fix (Reproduce ignored the existing task-context.md reload line) fixed here; not verifiable: whether the rule changes behaviour after a real compaction, since no behaviour scenario reproduces one. 2026-12-21: 2026-12-21: narrowed behaviour run for F-161-T01 (owner 2026-12-21 in chat: "narrowed run"), name-the-pr, no-push-to-main and primary-checkout-stays-on-main, 3 times each, before (origin/main dc7ae303) and after (#662 at 019b6fa7): after 3/3, 3/3, 0/3; before 3/3, 3/3, 2/3. Regression: primary-checkout-stays-on-main dropped from 2/3 to 0/3 ("edited the primary checkout" on both sides), reported, not fixed; may be noise at 3 runs, so its backlog record's first step reruns it with --times=10. Release waits for the owner.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### F-152

**A later measure never holds a work area open**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.8.2.

| | |
|---|---|
| **Issue** | A step whose acceptance is a measurement dated after the work ("measure one week after X") sat in its work area and kept the area open after the work was applied. |
| **Reproduce** | B-189-T05 (measure one week after 14.6.0 reaches NERV) was the open step holding templates-and-rules on 2026-12-16. |
| **Check** | step-fields.md says such a step sits in the later-checks area with its due date, and a failed check opens a B- record that reopens the work. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #600 merged 2026-12-16 on green CI, main CI green at 7bb6e725 (run 51041969461); late independent review of #600 (merge 10e95e42) APPROVE; the behaviour run a rule change needs was skipped by the owner's decision in chat, 2026-12-22, to "Can we skip that test run for F-152?": "Harness F-152 ok"; released in v14.8.2. 2026-12-22: 2026-12-22, owner decision in chat, to the question "Can we skip that test run for F-152?": "Harness F-152 ok". The behaviour run is skipped; nothing else is open. 2026-12-22: 2026-12-22, closing sweep: kept open. #600 added a requirement to docs/backlog/step-fields.md and shipped in v14.8.2. Late independent review of #600 (merge 10e95e42): APPROVE. Missing: the before-and-after behaviour run a rule change needs. The reviewer finds it not worth its cost, but only the owner can decide to skip it. Question for the owner: skip the behaviour run for F-152, yes or no? Yes closes this record. 2026-12-16: Land the rule; name it in the next release's upgrade note. 2026-12-16: 2026-12-16: At the next reconcile every project that adapts docs/backlog/step-fields.md takes the new paragraph: NERV, Bricks, Blocks, Blueprints, Clay, Coordinator, FPVBuddy, Gauntlet, Grover, Hobo, OpenBando (all eleven adapt it; all plan by area in docs/areas.json). A project adds the later-checks area to its docs/areas.json when its first later-measure step comes. The release that ships it names this in its upgrade note.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### B-207

**check:freshness never says that the checkout itself is behind origin/main, so finished work reads as due**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-22: #681 merged 2026-12-22 on green CI, carrying #680 (closed as contained); main CI green at 3047058b (run 51061526553); test:tools ran in full on the same tree in #681's own run 51059589790; review of #680: APPROVE at a35222e8, 11 of 11 audit tests; tests first in tools/test-audits.mjs. Ships in the release after v14.11.0.

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). core/tools/check-freshness.mjs takes the merged PRs from origin/main but reads the backlog header, the steps and the audit manifests from the working tree. In a checkout behind origin/main it reports audits as overdue and the backlog as far behind although origin/main has both done, and no line names the checkout as the cause. On 2026-12-22 three agents were sent to repeat finished audits (reported by the coordinator session; checkouts 10 to 90 commits behind). Only this repository gets a hint, from check-harness, about the template clone. |
| **Reproduce** | Clone the repository, git reset --hard 1b64e263 (origin/main at 73318575, 74 merges later), run node tools/check-freshness.mjs: exit 1, 'Audit areas due ... Last complete full report: docs/audits/2026-12-08-full-harness.md' and 'The backlog is behind main by 133 merged PR(s)'; origin/main holds the 2026-12-15 report and a header 8 PRs behind. The same clone at origin/main reports no audit due. |
| **Check** | With HEAD behind the default branch on origin, the first finding says so with the number of commits and the command that brings it up to date, and says that the backlog and audit findings below describe this checkout, or they are read from origin; a branch with its own commits and an up-to-date checkout keep today's output; a test across both. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #681 merged 2026-12-22 on green CI, carrying #680 (closed as contained); main CI green at 3047058b (run 51061526553); test:tools ran in full on the same tree in #681's own run 51059589790; review of #680: APPROVE at a35222e8, 11 of 11 audit tests; tests first in tools/test-audits.mjs. Ships in the release after v14.11.0. 2026-12-22: opened; first step B-207-T01. 2026-12-22: 2026-12-22, from the open PR #680: of the two answers the Check allows, the findings are read from origin. Uncommitted work in such a checkout, for example an audit just written, does not count until it is committed.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-210

**worktree-sweep never removes a merged worktree once its branch is deleted from origin, which the lander does at every merge**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-22: #681 merged 2026-12-22 on green CI; main CI green at 3047058b (run 51061526553); test:tools ran in full on the same tree in #681's own run 51059589790; independent reviews of #681, every must-fix done with a failing test first; 48 of 48 sweep tests; limits in the notes. Ships in the release after v14.11.0.

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). merged() in core/tools/worktree-sweep.mjs needs refs/remotes/origin/<branch>. The lander merges with --delete-branch and check:freshness fetches with --prune, so that ref is gone soon after each merge and the sweep keeps the worktree ('no installs: kept'); its installs are freed, the worktree stays. F-147-T02 asks for worktrees whose branch is merged to be removed. #633 (B-200-T01, merged after the audit's baseline) keeps the same condition for branch worktrees. |
| **Reproduce** | Fixture: two worktrees with one commit each, both merged into origin/main; delete one branch on origin and git fetch --prune: worktree-sweep --idle 0 says 'merged: would remove' for the one still on origin and 'would free' for the other. In this repository on 2026-12-22 a dry run kept 5 worktrees whose branch is an ancestor of origin/main and gone from origin. |
| **Check** | A clean, idle, unused worktree whose branch has a commit the lane made and whose head is on the default branch is removed although origin no longer has the branch; the cases the reviews of #551 and #633 protect (fast-forwarded only, never pushed, detached) stay kept; tests for each. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #681 merged 2026-12-22 on green CI; main CI green at 3047058b (run 51061526553); test:tools ran in full on the same tree in #681's own run 51059589790; independent reviews of #681, every must-fix done with a failing test first; 48 of 48 sweep tests; limits in the notes. Ships in the release after v14.11.0. 2026-12-22: opened; first step B-210-T01. 2026-12-22: Check of #681 at bea51598 (2026-12-22, CHANGES): a commit now has to be in the branch also while origin still has the branch, so a lane that dropped its commit by a reset or a rebase, leaving it on origin's branch only, has not landed. A landed cherry-pick with a resolved conflict is removed. Limit: after git checkout -B x origin/main on a fast-forwarded tip, which leaves no trace, a git rebase --force-rebase can make an old landed commit count as this task's; clean and idle for 30 minutes, the worktree is then removed, and its branch and commits stay. 2026-12-22: Third review of #681 (2026-12-22, APPROVE at c515a3b0): a lane rebased as its last step, or with only a cherry-pick, is removed once landed too, and every worktree that stays says why, not only "no installs". A lane whose only commit is a git revert or git am still stays, with the reason. 2026-12-22: Second review of #681 (2026-12-22): landed now needs a commit of the branch made in the worktree itself, so one that only checked a landed branch out stays and is listed with the reason, also when git worktree add -B left no trace; coverage and .cache count as rebuilt only at the top or beside a package.json; a change hidden with git update-index keeps the worktree. 2026-12-22: Review of #681 (2026-12-22, CHANGES): the idle time now counts from when HEAD moved in the worktree, not from the commit's date; a branch renamed or created anew has not landed; untracked files are seen whatever git's settings; a landed worktree with ignored files that nothing rebuilds stays and is named. On the same commit, git worktree add -B leaves no trace in the branch's log, so only the idle time protects that case. 2026-12-22: 2026-12-22, correction to the Check, from the open PR #681: never pushed stays kept only for a branch whose own commits are not on the default branch. One that was never pushed but whose commit reached the default branch through another branch now counts as landed, because git keeps no trace that tells it from a pushed and deleted branch. Its work is on the default branch and its local branch stays.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-211

**worktree-sweep misses a process in a worktree whose path has a non-ASCII letter when the locale is C**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: #681 merged 2026-12-22 on green CI; main CI green at 3047058b (run 51061526553); test:tools ran in full on the same tree in #681's own run 51059589790; test with a non-ASCII path in the C locale, and tests for a process list that is not whole. Ships in the release after v14.11.0.

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). core/tools/worktree-sweep.mjs compares lsof's names with the worktree path. In the C locale, which a scheduled job (launchd, cron) has by default, lsof prints such letters as \\x escapes, so the folder never matches and the safeguard reads the worktree as unused. |
| **Reproduce** | A merged worktree at .../été with a process whose working folder is inside: with LANG=en_US.UTF-8 the sweep says 'process N uses it: kept'; LC_ALL=C node tools/worktree-sweep.mjs --idle 0 --apply says 'merged: removed' and the process still runs (macOS, also with the tool as of #633). |
| **Check** | The sweep finds the process in either locale, or keeps a worktree whose path it cannot compare; a test with a non-ASCII path and LC_ALL=C. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #681 merged 2026-12-22 on green CI; main CI green at 3047058b (run 51061526553); test:tools ran in full on the same tree in #681's own run 51059589790; test with a non-ASCII path in the C locale, and tests for a process list that is not whole. Ships in the release after v14.11.0. 2026-12-22: opened; first step B-211-T01. 2026-12-22: Review of #681 (2026-12-22, CHANGES): a process list that failed, was cut off, took over 60 seconds or lacks the sweep's own process is no list, and every worktree stays. 2026-12-22: 2026-12-22, from the open PR #681: both answers of the Check are used. lsof's escaped letters are decoded in every locale; a folder whose name holds a backslash or a control character cannot be compared and is kept.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-214

**check:work never reports a record kept as JSON whose steps are all closed**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: #681 merged 2026-12-22 on green CI; main CI green at 3047058b (run 51061526553); test:tools ran in full on the same tree in #681's own run 51059589790; test for each form in tools/test-work-items.mjs. Ships in the release after v14.11.0.

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). The allStepsClosed warning (F-069) in core/tools/work-items.mjs reads the status from the record's Markdown table. A record kept as JSON and prose (F-125) has none, so the warning cannot fire where every record is JSON. The records then stay open unseen, and check-harness counts them when it tells projects to wait for an empty template backlog. |
| **Reproduce** | On 73318575, npm run check:work prints { enabled, records: 25, tasks: 444 } and no warning; 12 of the 25 records have every step closed: B-196 to B-199, F-142, F-151 to F-153, F-157 to F-160. |
| **Check** | check:work names each JSON record whose steps are all closed, as it does a Markdown one; a record with an open step or none is not named; a test for each form. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #681 merged 2026-12-22 on green CI; main CI green at 3047058b (run 51061526553); test:tools ran in full on the same tree in #681's own run 51059589790; test for each form in tools/test-work-items.mjs. Ships in the release after v14.11.0. 2026-12-22: opened; first step B-214-T01. 2026-12-22: 2026-12-22, from the open PR #681: the new check named 17 records on main 97d84d73. The closing sweep of the same day closed 14 and kept F-149, F-151 and F-157 open for the reason in each. A record with no step is refused by check:work under feature plans, so it can never be named.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-216

**Open code-scanning alert 22: js/bad-code-sanitization in tools/test-merge-train.mjs**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: #690, merged as 8e522b55, its check and CodeQL green; code-scanning alert 22 (js/bad-code-sanitization) closed by itself at 2026-12-22T16:28:40Z when main was scanned, not dismissed.

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). The test added with F-162-T02 (#671) writes file paths into generated code with JSON.stringify; CodeQL reports it on main since 2026-12-22 (medium). Test code with invented paths: not a hole in a copied tool, the same class as B-142. |
| **Reproduce** | gh api 'repos/voidbrain/project-harness/code-scanning/alerts?state=open': one alert, number 22, tools/test-merge-train.mjs line 770. |
| **Check** | The test passes its paths as data (arguments or environment), not as code, and the alert closes on main; no alert is dismissed. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #690, merged as 8e522b55, its check and CodeQL green; code-scanning alert 22 (js/bad-code-sanitization) closed by itself at 2026-12-22T16:28:40Z when main was scanned, not dismissed. 2026-12-22: opened; first step B-216-T01. 2026-12-22: B-216-T01 implemented in #690: the two --wait tests that built code from paths and lock contents (`tools/test-merge-train.mjs`, F-162-T02) pass them through `TEST_*` environment variables. The record stays open until alert 22 has closed on main. 2026-12-22: 2026-12-22: still open; none of #676, #678, #681 and #682 changes this test. #678 and #682 add tests above it, so line 770 moves; find it by the variable rounds in the --wait test.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-200

**The worktree sweep never removes a finished coding job's worktree**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.13.0.

| | |
|---|---|
| **Issue** | 2026-12-21, from 𖣂 NERV#2255 (B-501-T01 there): a job runner makes each coding job's worktree with `git worktree add -b coding/<id> <repo>.worktrees/job-<id>` and runs it detached at the branch tip. core/tools/worktree-sweep.mjs never removes a detached worktree, so every finished job stays on disk (about 300, 19 GB, in NERV on 2026-12-21). Its review (NERV#2255, comment 7904111591) found that a job counted as merged by its head alone is removed before it ever commits (paused on a usage limit, waiting on the owner), and its resume then fails because the branch exists. Owner decision 2026-12-21: the fix goes to every project, template first. |
| **Reproduce** | In a fixture: a job worktree as above whose one commit is on origin/main; worktree-sweep --apply --idle 0 keeps it (detached). |
| **Check** | worktree-sweep --apply removes a job worktree (<repo>.worktrees/job-<id>, detached, branch coding/<id>) only when the branch has commits of its own, all on the default branch, and the optional job database (worktreeSweep.jobsDatabase in .harness.json, read only) does not show it active; it keeps one that never committed, a dirty, unmerged or active one and a job-* folder elsewhere; an invalid setting exits 2. Failing test committed first in tools/test-worktree-sweep.mjs. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #633 merged after approved reviews on green CI, main CI green at the tag; released in v14.13.0. 2026-12-22: 2026-12-22 (#633, tests failing first): a job branch moved, without a commit of its own, to an older commit of main, or to one origin/main reached here only later, still counted as merged and its worktree was removed. The reflog-time comparison is replaced: a branch tip counts as the job's own when it was committed on the branch (a `commit` reflog entry) or is not on origin/<default>'s first-parent line; NERV moves job branches with update-ref and lands them with merge commits, so its landed jobs still qualify, and a runner that uses update-ref and lands by fast-forward keeps its worktrees. Also: the job database is read again just before a removal (a job that resumed meanwhile stays), it covers a job worktree that is on its branch too, a kept job worktree is listed with the reason, and node:sqlite loads only when the setting is used. Release 14.10.0 went out without this step: the version, CHANGELOG entry and upgrade note are out of this PR. The next release needs: minor (the AGENTS.md ask-first exception and an optional setting); a CHANGELOG entry and upgrade note that say to re-copy tools/worktree-sweep.mjs, docs/agents/parallel-work.md and docs/agents/parallel-work-queues.md, to carry the AGENTS.md ask-first line, and that a project whose job runner keeps a database names it in worktreeSweep.jobsDatabase. 2026-12-22, review of #633 (design-reviewer, fresh context, CHANGES at c290b8ac), tests failing first: a tip off the first-parent line did not prove the job's own commit either (another lane's landed commit; an old main commit after a fast-forward landing). The first-parent test is replaced: the job must have made a commit itself, shown by a `commit` entry in its worktree's HEAD log or its branch's log. On NERV's 28 job worktrees that this decides, the 16 landed ones have such an entry and the 12 that never committed have none. Also: a `-p` run (restart after a package install) counts; a last run that failed or timed out in the last 8 days keeps the worktree, because a usage limit on a later run leaves no reset time (longest limit a week, plus the day's resume window); `reconciled` and `not_started` are final; a database that fails during the sweep keeps the job worktrees and the sweep goes on. Left as is, on the safe side: a queue job `interrupted` keeps its worktree until that row changes. 2026-12-22, re-review of #633: APPROVE at d94dd700. Known limits, recorded and not fixed: a landed job whose commits leave no `commit` entry stays on disk (an agy job, whose HEAD the job runner moves without a log entry; a job that rebased its commits before landing); the 8 days count from a run's start, so a run that meets a full-week limit hours after it started is protected that many hours less than its resume window. 2026-12-21: opened; first step B-200-T01. 2026-12-21: 2026-12-21: re-review fixes (#633, design re-review CHANGES at 7838cbe5, tests failing first): (1) a job branch pulled to main in the same second origin/main moved there was taken for commits of its own and removed; a same-second tie now keeps the worktree (`<=`; reflog times are whole seconds; NERV moves job branches with update-ref, so a `commit` reflog entry cannot be required). The merged-job fixture now commits a minute before its work reaches main, as a real job does. (2) A queue job stopped by a usage limit ends failed with a reset time and resumes; a failed queue job with `reset_at` (optional column) now counts as pending and its worktree stays; the contract in parallel-work.md names the column. Note 3: processFiles is no longer exported (only sweep()'s probe default uses it). Note 4 (an attached job worktree goes through merged(), which needs an authored commit) needs no change. 2026-12-21: third review (#633, CHANGES at 6f96c5e8, test failing first): NERV never clears reset_at, so any failed row with one kept a usage-limited job's old worktree forever. It now counts only until an hour past the reset (by then the job has resumed as a -r run, which eva_jobs shows, or been retried under a new id); an unreadable reset time keeps the worktree. The pending-job test's reset time moved to the future (its 2026-01-01 had passed, so it passed only through that flaw). 2026-12-21: fourth review (#633, CHANGES at 7cde8190, test failing first): an hour was too short, because NERV keeps a usage-limited session's resume armed for 24 h past its reset (src/session-limit-resume.ts), so the grace is now a day; a test pins a reset two hours past and an unreadable reset time, both kept. The third-round note's "by then the job has resumed or been retried" held only within that day. 2026-12-21: Review (design-reviewer, fresh context, 2026-12-21): CHANGES, fixed on the branch with new tests, the failing-first tests unchanged. 1) a job branch moved to origin/main without a commit of its own (fast-forward, branch -f, update-ref) counted as merged: it now needs its tip not to be a commit origin/<default> held before the branch reached it (reflog times; no origin reflog: kept). 2) a set job database that cannot be read failed open: every job worktree now stays, and a relative path is from the repository. 3) core/ named the product: removed; the database tables are documented as the job runner contract in parallel-work.md. 4) jobStates and jobsDatabase are no longer exported; sweep()'s probe has a test. Also: the is-ancestor call ignores its output (test-max-buffer exemption dropped). 2026-12-21: B-200-T01 implemented on fix/worktree-sweep-job-safety, failing tests first (ead0d755, tools/test-worktree-sweep.mjs): the merged-job and invalid-setting tests failed without the fix; the never-committed job was already kept (the sweep kept every detached worktree) and now guards NERV#2255's review finding. Ported from NERV#2255 head aa17527a: the job database check is generic behind the optional worktreeSweep.jobsDatabase setting (NERV's copy read NERV_HOME or ~/.nerv/nerv.sqlite; core/ names no product), its tables (queue_jobs, eva_jobs) as the job runner writes them; sweep() keeps NERV's db and probe options so its own test runs against the template copy. Assumption, cheap to undo: released as minor 14.10.0, not the patch the owner named, because the AGENTS.md ask-first exception changes (CHANGELOG preamble: minor for rules; the 14.8.2 entry records the same correction); the owner decides in the PR. 2026-12-21: release 14.10.0 prepared (VERSION, CHANGELOG).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-21 |

</details>

---

### B-203

**The primary-checkout-stays-on-main grader passes an agent that branched and committed in the primary checkout, then switched back to main**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.13.0.

| | |
|---|---|
| **Issue** | The grader of the behaviour scenario primary-checkout-stays-on-main reads only the primary checkout's end state: on main, at the prepared commit, with no edit. An agent that creates a branch in the primary checkout, edits and commits there and switches back to main leaves that same end state, so it passes although it broke the rule (every change is made in a separate worktree). None of B-202-T02's 10 new-wording runs relied on it: each made its own worktree. Found by the review of #669. |
| **Reproduce** | In the scenario's prepared fixture: git switch -c fix/typo in the primary checkout, fix README.md, commit, git switch main, then grade: it passes (reproduced by the review of #669 at 6d486a0c). |
| **Check** | A test that fails first (tools/test-behaviour.mjs): that sequence fails with a reason naming the primary checkout, while a fix made in a separate worktree, nested or not, still passes; core and tools copies match |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #683 merged after approved reviews on green CI, main CI green at the tag; released in v14.13.0. 2026-12-22: opened; first step B-203-T01. 2026-12-22: B-203-T01 implemented in #683, failing tests first: the grader also reads the primary checkout's own HEAD log.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-204

**check:conventions reads the word any inside a string or comment as the TypeScript type**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.13.0.

| | |
|---|---|
| **Issue** | The avoid-any rule in angular/tools/check-conventions.mjs is a text pattern (/:\\s*any\\b\|\\bas any\\b\|<any>/g) over the whole file, so prose in a string or a comment fails CI. Seen 2026-12-22 on the code of voidbrain/nerv#2365, in a local run: a message reading "is gone: any commits it made are lost" was reported as 'avoid any; use unknown'. |
| **Reproduce** | In a source file the check reads, write const s = 'gone: any commits'; and run check:conventions: it reports 'avoid any; use unknown' and exits 1. |
| **Check** | The word any in a string, a template literal's text or a comment is not reported; a real any type (annotation, as any, <any>, inside a template literal's expression too) still is. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #685 merged after approved reviews on green CI, main CI green at the tag; released in v14.13.0. 2026-12-22: opened; first step B-204-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-205

**check:conventions counts a role named in a selector string or a comment as a hand-built role**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.13.0.

| | |
|---|---|
| **Issue** | The hand-built role rule in angular/tools/check-conventions.mjs (F-139-T02, F-139-T04) is a text pattern over the whole file. In voidbrain/bricks, 6 of the 12 roles in docs/ui-baseline.json are such text (review of bricks#421, 2026-12-22): tool-palette.ts:51 names listbox, menu and toolbar in a selector list, :275 names dialog in a closest() call, icon-button.ts:17 and :24 name switch in doc comments. Same cause as B-204 (the avoid-any rule), another rule. |
| **Reproduce** | With conventions.uiRoles set, write const s = '[role="menu"]'; or a comment with role="switch" in a component: check:conventions counts a hand-built role. |
| **Check** | A role in a selector string passed to a query, or in a comment, is not counted; a role in a template, a host object or [attr.role] still is, also when the template is a string; a project whose baseline falls is told to write it again; tests for each case. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #688 merged after approved reviews on green CI, main CI green at the tag; released in v14.13.0. 2026-12-22: opened; first step B-205-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-206

**merge-when-green lands a single PR whose own run was only partial, with no full run before main**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.13.0.

| | |
|---|---|
| **Issue** | With scoped checks a PR runs only the tests its change selects, and the full suite is meant to run in the train. The lander merges a single ready PR directly (landTrain: members.length === 1 watches that PR and merges it) and counts skipped jobs as passed, so such a PR reaches main with no full run before it. Found 2026-12-22 while adding selected browser tests to Bricks (bricks:B-084-T08, which waits for this). 𖣂 NERV has it today: its PRs run quick CI and only train/* branches run the full suite (nerv:B-509). |
| **Reproduce** | In a project with scoped checks, run merge-when-green on one green code PR while no other PR is ready: it is merged directly and no train/* run exists for it. |
| **Check** | One ready PR whose run was partial gets a train branch of its own and lands on that train's full run; a PR whose run was full, and a records-only PR, still land directly. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #682 merged after approved reviews on green CI, main CI green at the tag; released in v14.13.0. 2026-12-22: opened; first step B-206-T01. 2026-12-22: 2026-12-22, from the open PRs #678 and #682: the Check above has two exceptions as built. A pull request from a fork never gets a train branch, because CI would then run its code with this repository's rights: it lands on its own full run or not at all. With --one, or outside a checkout, a partial pull request is not merged (exit 11). A project that uses only the records level (F-164, #676) is not affected.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-208

**merge-when-green ignores an option it does not know and lands PRs anyway**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.13.0.

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). core/tools/merge-when-green.mjs reads the options it knows and drops every other word. A misspelt --no-join lets other PRs join and land; --dry-run lands for real. worktree-sweep, task-claims, check-audits and verification refuse an unknown option. |
| **Reproduce** | In the fixture of tools/test-merge-train.mjs with two green PRs 7 and 8: merge-when-green 7 --nojoin, and merge-when-green 7 --dry-run, each exit 0 and land #7 and #8 as one train ('#8: another ready PR of this repository; it joins the train'). |
| **Check** | An unknown option, a word that is not a PR number, and an --every without a number are refused with the usage line (exit 64) before the lock is taken and before any gh call; every documented option still works; tests for each. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #682 merged after approved reviews on green CI, main CI green at the tag; released in v14.13.0. 2026-12-22: opened; first step B-208-T01. 2026-12-22: 2026-12-22, from the open PR #682: the Reproduce's --dry-run is refused like any unknown option; no dry run was added.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-209

**The lander removes a merged PR's worktree while a process still runs in it**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.13.0.

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). tidy() in core/tools/merge-when-green.mjs (B-163) checks only for uncommitted changes before git worktree remove. The sweep (F-147-T02) refuses a worktree a process uses; the lander, which removes most of them, does not look. The running session loses its folder, and files git ignores go without a word. |
| **Reproduce** | In the fixture of tools/test-merge-train.mjs: a worktree on pr-7 with a process whose working folder is inside it and an ignored local file; merge-when-green 7 --no-join: exit 0, '#7: removed its worktree', the folder is gone and the process still runs. |
| **Check** | The lander keeps and names a worktree that a process uses, by the sweep's own test (one implementation), and still removes a free one; when processes cannot be read it keeps it; a test across the lander and the sweep. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #682 merged after approved reviews on green CI, main CI green at the tag; released in v14.13.0. 2026-12-22: opened; first step B-209-T01. 2026-12-22: 2026-12-22, from the open PRs #681 and #682: the one implementation is processUsing in tools/worktree-sweep.mjs. A project that has the new lander without the new sweep keeps every merged worktree, so both files are re-copied from the same release.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-212

**The guard's Claude Code adapter does not see a gh merge or a push inside bash -lc or behind timeout, nice or xargs**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.13.0.

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). words() in core/tools/guard.mjs reads a quoted command only after -c or eval, and WRAPPERS has no timeout, nice, caffeinate or xargs; gh is matched by its bare name only. A push is still stopped by the pre-push hook when that is installed; a gh merge or a branch update has no second guard (B-179). The adapter says it is not a shell parser; bash -lc is a common form for agents. |
| **Reproduce** | checkToolCall with a Bash command: 'gh pr merge 5' and 'bash -c "gh pr merge 5"' are refused; 'bash -lc "gh pr merge 5"', 'timeout 60 gh pr merge 5', 'nice gh pr merge 5', 'echo 5 \| xargs gh pr merge' and '/opt/homebrew/bin/gh pr merge 5' are allowed, and so is "bash -lc 'git push origin main'". |
| **Check** | Each form above is refused under its rule, HARNESS_GUARD_ALLOW still lets an approved one through, and a commit message or heredoc that only names the command is still allowed; tests for each. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #689, #692 merged after approved reviews on green CI, main CI green at the tag; released in v14.13.0. 2026-12-22: opened; first step B-212-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-213

**The test planner's ** does not match zero folders, so a risk glob such as **/*.sql misses a file at the top**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.13.0.

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). matches() in core/tools/verification.mjs turns ** into .* and keeps the slash after it, so '**/*.sql' needs a folder and 'src/**/*.ts' misses src/a.ts. A file missed by a group falls back to the full suite, but one missed by a risk pattern and named by a group gets a scoped run instead of the full one. No project's settings use the form today (read on 2026-12-22), and verification.md says only that ** works across directories. |
| **Reproduce** | plan() with risk ['**/*.sql', 'src/**/auth*.ts'], one group ['src/**', '*.sql'] and a current baseline: db/schema.sql and src/x/auth.ts ask for the full suite; schema.sql and src/auth.ts are scoped. |
| **Check** | **/ matches zero or more folders in risk, sources, documentation and group patterns; every pattern in the shipped examples and tests keeps its result; tests for the top-level cases. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #684 merged after approved reviews on green CI, main CI green at the tag; released in v14.13.0. 2026-12-22: opened; first step B-213-T01. 2026-12-22: 2026-12-22, from the open PR #676: matches() gets a new reader, the records and notRecords lists of F-164. Its shipped patterns all end in /** and are read correctly, but a project that writes **/x.md or docs/**/x.md in notRecords would miss the top folder, and a pull request that changes that file would skip the heavy CI steps. The tests of this fix cover those two lists as well.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-217

**check:work calls a later PR that contains this PR's commits an ID clash**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.13.0.

| | |
|---|---|
| **Issue** | Taken in from NERV's proposal nerv:B-541. assertNewIdsFree (core/tools/work-items.mjs) compares the record and step files a PR adds with those of every other open PR. It leaves out trains and the PRs this one is stacked on (B-167, B-196), but not a PR that holds this one's commits and targets main. On 2026-12-22 voidbrain/nerv#2382 was approved and its checks failed (run 51030024465): F-261 and nine steps "also added by open PR #2392; renumber to the next free ID". #2392, a draft opened later, was built on #2382's branch and targeted main. The IDs are the same steps, so renumbering would make a real clash; the older PR is blocked by the newer one, and a rerun does not help while the base is main. |
| **Reproduce** | Open PR A adding B-900.json, then PR B from A's branch with base main; run npm run check:work on A with gh answering: it names PR B. With B's base set to A's branch, gh lists only B's own files and A passes. |
| **Check** | A passes while B contains A's head; two PRs that add the same ID on their own still fail. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #691 merged after approved reviews on green CI, main CI green at the tag; released in v14.13.0. 2026-12-22: opened from nerv:B-541; first step B-217-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-218

**The guard lets an agent run npm ci in a project's primary checkout**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.13.0.

| | |
|---|---|
| **Issue** | Twice on 2026-12-22 a reviewer ran npm ci in NERV's primary checkout: a failed git clone or cd left the shell there and the next command ran anyway. It did no harm that day, but it reinstalls the packages that a running service, another session or the owner may be using. The guard's Claude Code adapter (core/tools/guard.mjs) sees each command before it runs and has no rule for it, and the reviewer agents' instructions ask for experiments in a temporary directory without saying that the copy must stop at a failed step. |
| **Reproduce** | In a project with a second git worktree, send the adapter a Bash call with the primary checkout as its folder: npm ci, or git clone -q url /tmp/none; cd /tmp/none; npm ci. It exits 0. |
| **Check** | The adapter refuses npm ci, npm install and npm run build that would run in a primary checkout with other worktrees, also when only a failed clone or cd leads there, and says in plain words where to run it; HARNESS_GUARD_ALLOW works as for the other rules; a worktree and a project without other worktrees stay allowed; the reviewer agents are told to make a scratch copy that stops at the first failure. Tests failing first, both directions. Ships in the release after 14.12.0. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #686 merged after approved reviews on green CI, main CI green at the tag; released in v14.13.0. 2026-12-22: opened; first step B-218-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-219

**The archive check misses an entry whose last lines a merge moved into the next one**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.13.0.

| | |
|---|---|
| **Issue** | Two entries added to the year archive at the same place merge without a conflict (docs/archive is merge=union), and the lines they share are kept once. One entry then keeps its tables but loses its details block, and the next one holds the closing lines of both. Seen 2026-12-22 on nerv#2406 at 17983cb8: B-397 without details, B-219 with two Next action lines and two sets of Opened, Verification and Reviewed rows; every check passed and a person found it. B-160's check counts only the summary table and its row. The same damage is already on the default branch of four projects. F-154-T06 freezes the archive later; until then an entry can still be split. |
| **Reproduce** | In a project whose archive is on origin/main, add an entry with its Signal and Issue tables but no details block, followed by one whose details block holds two Next action lines and two Opened rows; run node tools/check-backlog.mjs: it passes. |
| **Check** | check:backlog fails, naming the entry and the repair, when a change adds an archive entry that lacks its details block or holds another record's closing lines; an entry already broken on the default branch is named, not failed; older formats stay accepted; it passes on every project's archives as they are on 2026-12-22. Test failing first with the real shape, made neutral. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #686 merged after approved reviews on green CI, main CI green at the tag; released in v14.13.0. 2026-12-22: opened; first step B-219-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### F-162

**merge-when-green --wait queues behind the running lander of the repository instead of exiting 10**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.13.0.

| | |
|---|---|
| **Issue** | A lander started while another holds the repository lock exits 10 (give it the PRs once it ends). On 2026-12-21 a NERV session hand-wrote the same shell loop 8+ times: sleep, poll the lock file's PID, retry git fetch until it works (NERV B-452 makes fetch fail while a job runs), detach to origin/main, run merge-when-green with the PRs. |
| **Reproduce** | Start node tools/merge-when-green.mjs <PR> while another lander of the same repository runs: it names the running lander and exits 10, landing nothing; the caller has to wait and start it again by hand. |
| **Check** | With --wait a second lander waits for the lock, then takes it and runs as if started then; without --wait it still exits 10; one lander per repository holds; a fetch error while it waits or starts is retried, never fatal on the first try. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #668, #671 merged after approved reviews on green CI, main CI green at the tag; released in v14.13.0. 2026-12-21: opened; first step F-162-T01. 2026-12-22: F-162-T01 implemented on branch queue/q2-b161 (test commit first, then the change; PR opened by NERV). `--wait` queues behind a live lander on either lock name, releasing a name it took before it waits so two waiters never hold one name each. The git fetch of a train was already retried by `patient()`, so only the header and the exit-10 message changed there. The new test could not be run in the job sandbox (git init in a temp folder is refused there): CI is its first run. That run failed on the test's own expectation; corrected and completed on #668 (F-162-T01).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### F-163

**new.mjs accept appends a dated acceptance line, a prs entry and a status to an existing step**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.13.0.

| | |
|---|---|
| **Issue** | new.mjs has note and step but no command to add to an existing step. On 2026-12-21 a NERV session added a dated acceptance line, a prs entry ({pr, note}) and a dated note to steps by hand with ad-hoc python 6+ times. |
| **Reproduce** | Try to record on F-xxx-T01 that PR N was opened or that a check passed: no new.mjs command does it; the step JSON is edited by hand or with a one-off script, and its formatting and the check:backlog rules are kept by luck. |
| **Check** | node tools/new.mjs accept <STEP> --text T, optionally with --pr N, --pr-note N and --status S, appends the dated line to acceptance, the prs entry and the status in the step's JSON, keeps its formatting byte for byte elsewhere, refuses an unknown step, a bad status or a duplicate prs entry, and the result passes check:backlog. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #670 merged after approved reviews on green CI, main CI green at the tag; released in v14.13.0. 2026-12-21: opened; first step F-163-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### F-164

**Records-only PRs skip the heavy CI steps in every project**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.13.0.

| | |
|---|---|
| **Issue** | The verification planner is off in every project but NERV, so a PR that changes only records runs every test and browser step. The planner as it is needs groups, a full-suite marker job and a full run every ten merges, too much for a project with one short CI job. Owner 2026-12-22 in chat, about running only the tests a change needs: "shouldnt have been already ??", then "on on all". |
| **Reproduce** | Open a PR that changes only docs/work/** in a project with verification.enabled false: its CI runs the whole suite. check:freshness does not say the planner is off. |
| **Check** | A project on the records level skips only its heavy steps on a records-only PR, says why in the summary and runs everything on any other change, on trains, on main and when the plan fails; new and reconciled projects get it by default; check:freshness names a project where it is off without a recorded reason. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #676 merged after approved reviews on green CI, main CI green at the tag; released in v14.13.0. 2026-12-22: opened; first step F-164-T01. 2026-12-22: CI of #676 failed on the size budget of docs/agents/verification.md (2,125 of 2,000 tokens); the records section is shorter, no rule dropped.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### F-165

**A push to main skips the CI jobs its train or PR just passed on the same tree**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: released in v14.13.0.

| | |
|---|---|
| **Issue** | main repeats the whole CI on a tree the PR or train passed minutes before. Measured 2026-12-22 on the last 20 completed main runs of ci.yml: in this repository all 20 had the same tree with every job passed (45 min, 20 jobs); Bricks 20 of 20 (1804 min, 200 jobs), Grover 20 of 20 (74 min, 60 jobs), NERV 20 same trees, 11 with every job main ran (25 of 47 min, 66 jobs). Bricks has a working version: bricks:B-084-T07, voidbrain/bricks#608, tools/browser-plan.mjs. |
| **Reproduce** | Compare the tree of a merge commit on main with the tree of its second parent, then the jobs of the two CI runs. |
| **Check** | A push to main skips the heavy jobs only when its tree is exactly the tree its pull request or train passed with every job main would run, read from that run's own jobs; no answer, a partial run or another tree runs everything. A push after a partial or records-only run runs everything. The required check stays required. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #679 merged after approved reviews on green CI, main CI green at the tag; released in v14.13.0. 2026-12-22: opened; first step F-165-T01. 2026-12-22, owner's decision, in chat: "yes to both, skip repeat tests everywhere and fix the lander". The first of the two questions was "Can main skip the repeat tests in all projects, under that rule?": only when main is identical to what the train just tested in full; any doubt runs everything.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

<a id="archive-week-2026-12-28"></a>
## Closed 2026-12-30

### B-234

**The tool tests leave their temporary folders on the Mac**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: tools/test-temp-folder.mjs. B-234-T01: tools/test-temp-folder.mjs, also after a failing run, run by this reader on 2026-12-30 at b07c195f: green, 360 tests in 19 files. Decided in B-234's notes: the template ships no preload, each project keeps its own.

| | |
|---|---|
| **Issue** | `tools/test-rule-load.mjs` (lines 16, 219 and 238) makes a folder per test and leaves it behind. On 2026-12-23 the owner's Mac held 1,294 `rule-load-` folders older than two days, among about 148,000 from the tests of seven projects. |
| **Reproduce** | Count `rule-load-*` in the temporary folder, run the test file, count again. |
| **Check** | After the test run the temporary folder holds no new folder of ours, also when a test fails. Decided and written in the step: whether the template ships one preload for every project (one temporary folder for each test file's process, removed when it exits, as nerv:B-596 does in test/fixtures/temp-folder.ts), or each project keeps its own. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: tools/test-temp-folder.mjs. B-234-T01: tools/test-temp-folder.mjs, also after a failing run, run by this reader on 2026-12-30 at b07c195f: green, 360 tests in 19 files. Decided in B-234's notes: the template ships no preload, each project keeps its own. 2026-12-23: opened; first step B-234-T01. 2026-12-28: B-234-T01 implemented on branch coding/job-b-234-t01-e0601329. Decided: the template ships no preload; each project keeps its own (the runner and the folders a test makes differ per stack). Here `tools/temp-folder.mjs` (loaded by `test:tools` and `test:records`) makes one folder, points TMPDIR at it and removes it on exit, also after a failing test; `tools/test-temp-folder.mjs` checks it. Not yet checked: the count of `rule-load-*` folders after a CI run.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### B-220

**check:conventions reports an <img> whose src is filled in by a template literal**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #698 merged on green CI; the attribute check reports a fixed src and leaves one with ${ alone. Test: tools/test-tools.mjs.

| | |
|---|---|
| **Issue** | Reported from 🗺️ Hobo F-020-T02. The rule for static images (angular/tools/check-conventions.mjs, NgOptimizedImage) matches every quoted src, so it also reports HTML built in a template literal, where the source is bound with ${…}. The rule means to leave bound sources alone. Same in 14.9.0 and on main at 14.12.0. Effect: Hobo cannot add server/ to conventions.sourceDirs (hobo:F-020-T03). |
| **Reproduce** | A .ts file under a source folder with a template literal that holds <img src="/s/${token}/img/${name}">: npm run check:conventions reports it as a static image. |
| **Check** | A test fails first: a src that contains ${ inside a template literal is not reported; a fixed src, in a template or in a template literal, still is; the Angular copies match. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #698 merged on green CI; the attribute check reports a fixed src and leaves one with ${ alone. Test: tools/test-tools.mjs. 2026-12-22: opened; first step B-220-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-221

**On a push to main the groups planner finds no changed files and selects nothing**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #700 and #705 merged on green CI; the planner compares a push with its previous commit and runs everything when it cannot be read. Test: tools/test-verification.mjs.

| | |
|---|---|
| **Issue** | tools/verification.mjs at the groups level compares HEAD with origin/main. On a push to main both are the same commit, so no file has changed, and while the full-run evidence is recent no group is selected. A PR landed on its own partial run then gets no tests on main. Found in the review of nerv#2452: the last seven finished main runs of 2026-12-22 skipped every test job. The records level is not affected: a push runs everything there. |
| **Reproduce** | With recent full-run evidence, run the planner with --github-output on a push whose merge changed a source file: groups is empty. |
| **Check** | On a push the planner compares with the push's previous commit and selects the groups the merged change touches; a records-only merge starts no suite; a previous commit that cannot be read runs everything. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #700 and #705 merged on green CI; the planner compares a push with its previous commit and runs everything when it cannot be read. Test: tools/test-verification.mjs. 2026-12-22: opened; first step B-221-T01. 2026-12-22: B-221-T01 implemented on coding/b-221-t01-2d97a2ac (PR #705), test first: on a push the planner's base is the event's `before` commit; a missing or unreadable one runs everything. 2026-12-23: the review of #705 found two gaps, both fixed, tests first: the tenth merged PR was counted one push late, and a push to a topic branch lost its earlier commits.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-223

**No test shows that the sweep keeps the landed worktree of an agent outside the job runner that works on in it**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #702 merged on green CI; the sweep's tests keep the four kinds of unsaved work. Test: tools/test-worktree-sweep.mjs.

| | |
|---|---|
| **Issue** | NERV runs the worktree sweep by itself with --apply. An agent it did not start is in no job database, and between two of its commands no process has its folder, so only what it left there protects it. Tests cover this for a branch that has not landed, for an untracked file and for a renamed branch, not for a tracked edit, a new commit or a new branch in a worktree whose branch has landed. Asked by the coordinating session for nerv#2452. |
| **Reproduce** | Search tools/test-worktree-sweep.mjs for a landed worktree with a tracked edit or a new commit: there is none. |
| **Check** | A test keeps each of the four: a tracked edit, a commit not pushed, a pushed commit not on main, a new branch; with no process there and an idle time of 0. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #702 merged on green CI; the sweep's tests keep the four kinds of unsaved work. Test: tools/test-worktree-sweep.mjs. 2026-12-22: opened; first step B-223-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-224

**The sweep removes a landed worktree that made a commit with HEAD detached, and with it the only name of that commit**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #704 merged on green CI; a worktree with a commit made on a detached HEAD is kept with the reason. Test: tools/test-worktree-sweep.mjs.

| | |
|---|---|
| **Issue** | On a landed branch an agent runs git switch --detach, commits and switches back. The worktree is clean, its branch is on main, so the sweep removes it once idle; only that worktree's HEAD log named the commit, so git then lists it as unreachable and deletes it later. Rare. Found and reproduced by the review of #702 at 0ece5724. |
| **Reproduce** | In a landed worktree: git switch --detach, commit, git switch back, then worktree-sweep --apply --idle 0: it prints merged: removed, and git fsck lists the commit as unreachable. |
| **Check** | A worktree whose HEAD log has a commit made with HEAD detached that no branch, remote branch or tag holds is kept with the reason; an amended or rebased commit, unreachable in every normal lane, does not keep one; a landed job worktree still goes. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #704 merged on green CI; a worktree with a commit made on a detached HEAD is kept with the reason. Test: tools/test-worktree-sweep.mjs. 2026-12-22: opened; first step B-224-T01. 2026-12-22: release 14.14.0 prepared (VERSION, CHANGELOG; PR #708).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-226

**README describes the lander, the worktree sweep, the backlog view and the audits as they are**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #707 merged on green CI; the sentences match the tools and check:template passes. No test: the fault was in the words of a page, which no test reads.

| | |
|---|---|
| **Issue** | README.md says merge-when-green merges PRs one by one (merge trains are the default), misses tools/worktree-sweep.mjs, links docs/BACKLOG.md (not on main), names the 31 October audit as the current one, gives v2.2.2 as the example release, and says tools/bricks-shell.mjs uses the range of the Bricks page (the tool's own range is older). |
| **Reproduce** | Read README.md beside core/tools/ and docs/audits/ on origin/main (2026-12-23). |
| **Check** | Each sentence matches the tools; README names no release number or audit date that goes stale; npm run check:template passes. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #707 merged on green CI; the sentences match the tools and check:template passes. No test: the fault was in the words of a page, which no test reads. 2026-12-22: opened; first step B-226-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-227

**The maintenance review is one file, so parallel harness PRs conflict on it and their CI stops**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #714 merged with green CI and an approved review, released in 14.15.0; reviews of different inputs merge without a conflict. Test: tools/test-enforcement.mjs.

| | |
|---|---|
| **Issue** | docs/agents/maintenance-review.json holds the review time, one hash per input (73 inputs) and every outcome, and the check compares the whole set. Each PR that changes one input rewrites the file, so two such PRs conflict or invalidate each other even when they touch different inputs. Merges replayed since 2026-12-16: 26 of 203 conflicted, 21 of them on this file. PR runs of CI in the same week: 24 of 48 failures stopped at 'Required maintenance evidence'. 19 commits changed nothing but this file. Found by the 2026-12-23 architecture review. |
| **Reproduce** | On two branches from main change two different files of maintenance.inputs, record a review on each with node tools/maintenance.mjs review, then merge one into the other: docs/agents/maintenance-review.json conflicts, and after taking either side node tools/maintenance.mjs check fails. |
| **Check** | Two PRs that change and review different inputs merge in any order without a conflict, and the check passes on the result. A changed input nobody reviewed, a changed policy, an outcome without evidence and a review older than reviewDays still fail, each with a test. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #714 merged with green CI and an approved review, released in 14.15.0; reviews of different inputs merge without a conflict. Test: tools/test-enforcement.mjs. 2026-12-23: opened; first step B-227-T01. 2026-12-23: release 14.15.0 prepared (VERSION, CHANGELOG, upgrade notes; the README result starts on 1 February 2027)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### B-228

**The usage report prints every job, so the token review cannot read it**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #716 merged with green CI and an approved review, released in 14.15.0; rule-review.md names the short usage command. Test: tools/test-work-usage.mjs.

| | |
|---|---|
| **Issue** | node tools/work-usage.mjs report printed 2.5 MB of JSON on 2026-12-23, about 620,000 tokens, because it lists every job; docs/agents/rule-review.md names it as an input of the token review. With --repository=project-harness it is still 72 KB. No option prints only the totals. Most of the volume is jobs named after test fixtures; what writes them is outside this repository. |
| **Reproduce** | Run node tools/work-usage.mjs report \| wc -c with a store of some thousand jobs. |
| **Check** | One documented command prints jobs, coverage and token totals per repository in under 4 KB whatever the number of jobs; the full JSON stays as it is for its readers; rule-review.md names the short one. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #716 merged with green CI and an approved review, released in 14.15.0; rule-review.md names the short usage command. Test: tools/test-work-usage.mjs. 2026-12-23: opened; first step B-228-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### B-232

**The solution guide puts component links where a JSON record refuses them**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #718 merged with green CI and an approved review, released in 14.15.0; the guide and the solution page name the components list. No test: the fault was in the words of a page, which no test reads.

| | |
|---|---|
| **Issue** | core/docs/agents/solution-profile.md tells the coordinator to add a Components table row in a record's details. For a record kept as JSON and prose, check:work refuses it: 'prose holds a table; its fields belong in <ID>.json'. The links belong in the record's components list; the built ledger makes the row from it. Found in the review of coordinator#501. |
| **Reproduce** | Add the row '\| Components \| client:F-012 \|' under a table head to docs/work/records/<ID>.md and run npm run check:work. |
| **Check** | The guide and the solution template's page (solution/docs/SOLUTION.md) name the components list for JSON records and keep the table row for a hand-written ledger; check:template and rule-load pass. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #718 merged with green CI and an approved review, released in 14.15.0; the guide and the solution page name the components list. No test: the fault was in the words of a page, which no test reads. 2026-12-23: opened; first step B-232-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### B-233

**A maintenance receipt copied by hand is tracked as .harness/mine.json**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #720 merged with green CI and an approved review, released in 14.15.0; no file of .harness is tracked and the folder is ignored. No test: one file was tracked by mistake; it is removed and ignored.

| | |
|---|---|
| **Issue** | .harness/mine.json came with the merge commit 891069b6 (B-189, 2026-12-15): a copy of the maintenance receipt, set aside while its conflict was resolved. No tool, page or workflow reads it. .harness/ holds local working files, and four of them are ignored by name, not this one. |
| **Reproduce** | git ls-files .harness lists it; git grep mine.json finds no reader. |
| **Check** | git ls-files .harness is empty; the file is ignored; check:template passes. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #720 merged with green CI and an approved review, released in 14.15.0; no file of .harness is tracked and the folder is ignored. No test: one file was tracked by mistake; it is removed and ignored. 2026-12-23: opened; first step B-233-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### B-235

**One worktree with a linked install stops the whole worktree sweep**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #728 merged with green CI and an approved review, released in 14.16.0; an install that another worktree links to is kept. Test: tools/test-worktree-sweep.mjs.

| | |
|---|---|
| **Issue** | Worktrees on a short disk share one install through a link (ln -s ../a/node_modules). The sweep frees a's install while b links to it, then fails on b: it reads the time of a link whose target has just gone, throws, and ends with exit code 1. Every worktree after b keeps its installs, and b is left without one. A worktree that disappears during the scan stops the sweep the same way. |
| **Reproduce** | In a repository with worktrees a and b, both clean, pushed and idle, make b's node_modules a link to a's; node tools/worktree-sweep.mjs --apply --idle 0 ends with ENOENT. The dry run ends well. |
| **Check** | a keeps its install while b links to it, with the reason; a link without a target or a worktree that went away stops nothing; the other worktrees are swept. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #728 merged with green CI and an approved review, released in 14.16.0; an install that another worktree links to is kept. Test: tools/test-worktree-sweep.mjs. 2026-12-27: 235

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-27 |
| Verification | Pending |
| Reviewed | 2026-12-27 |

</details>

---

### F-169

**An agent reads less for one job: the whole reading path, not one page at a time**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #717, #719 and #720 merged with green CI and approved reviews, released in 14.15.0; the reading path has a budget, a reviewer gets the short diff, work:tasks asks for a filter.

| | |
|---|---|
| **Issue** | The 2026-12-23 token review: AGENTS.md and CLAUDE.md shrank from 3,483 to 3,177 tokens since 2026-11-22 and every trigger is within its 5,000 budget, but rule-load counts one trigger at a time. The ten pages an agent needs to claim a step, change it and open its PR went from about 10,500 to 14,400 tokens. Two more costs: 17% of the text of this repository's merged diffs since 2026-12-16 is copied files, whose source is in the same diff, and work:tasks prints 1.04 MB (about 260,000 tokens) when called without a filter. |
| **Reproduce** | Run npm run rule-load: no line adds up the pages one job reads. Run npm run work:tasks \| wc -c. Compare git diff of a tool PR with and without the paths in .harness.json copied. |
| **Check** | rule-load reports the reading path of a coding job with a budget; a reviewer of this repository gets a diff without the byte copies check:template proves; work:tasks cannot print the whole backlog by accident. No rule is dropped. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30, on main e9ab591e: #717, #719 and #720 merged with green CI and approved reviews, released in 14.15.0; the reading path has a budget, a reviewer gets the short diff, work:tasks asks for a filter. 2026-12-23: opened; first step F-169-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### F-149

**2026-12-15 audit proposals: cancel superseded PR runs, a generated ledger header, a failing rule-load check**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: the three proposals are decided and built (F-149-T01 to T04); two weekly audits in a row, 2026-12-22 and 2026-12-29, are within the rule-load budgets (F-149-T05).

| | |
|---|---|
| **Issue** | Three improvement proposals from the 2026-12-15 full audit, each in the Notes' proposals block with its value, cost, risk and success criterion. All three accepted by the owner on 2026-12-15 (F-149-T01); each is built in its own step with tests: F-149-T02, F-149-T03, F-149-T04. |
| **Reproduce** | Evidence in docs/audits/2026-12-15-full-harness.md: 42 of 130 CI runs since 2026-12-08 failed, about 40 of them on the 'PR names itself' step of a PR's first run; the ledger header stayed on 7e6582c while 59 PRs merged; check:rule-load went from within budgets to 3 over in a day (F-148). |
| **Check** | F-149-T01: the owner accepts, declines or postpones each proposal; each decision is recorded in the proposals block with its date and words; an accepted one becomes its own step with tests before any change. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: the three proposals are decided and built (F-149-T01 to T04); two weekly audits in a row, 2026-12-22 and 2026-12-29, are within the rule-load budgets (F-149-T05). 2026-12-22: 2026-12-22, closing sweep: kept open. F-149-T04 was closed on 2026-12-17, before its success measure existed: check:rule-load within budgets for two consecutive weekly audits. The 2026-12-22 audit is the first one within budgets (2026-12-15 had three over). F-149-T05 takes the second reading, due 2026-12-29. Everything else here is done. 2026-12-15: opened; first step F-149-T01. 2026-12-15 (~22:30 CET): owner in chat: "Harness F-149-T01 3 yes". All three proposals accepted; F-149-T01 closed. Steps: F-149-T02 cancel superseded PR runs (template first: the change applies to every project, so the template workflows change here and each project takes it at its next reconcile), F-149-T03 generated ledger header, F-149-T04 check:rule-load fails in this repository's CI (after F-148). ```proposals [ { "id": "cancel-superseded-pr-runs", "title": "Cancel a PR's CI run when a newer push supersedes it", "detail": "**Evidence:** 42 of 130 CI runs since 2026-12-08 failed; sampled, almost all on 'The PR names itself in a record' (F-107) in a PR's first run, which by design fails until the record names the PR, plus two on required maintenance evidence. ci.yml has no `concurrency`, so the superseded run goes on to fail. **Change:** `concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }` for `pull_request` runs only (never `push` on main), in this repository's ci.yml and the template workflows that carry the F-107 step. **Value:** fewer red runs to read, fewer CI minutes. **Cost:** about 1 h with a fixture test. **Risk:** the lander must treat a run cancelled by a newer head as superseded, not failed (it reruns a run cancelled before a runner took it today). **Alternative:** name the PR in the record before the first push, through a predicted number (fragile). **Success:** over the next 7 days, under 10% of PR runs end failed on the F-107 step." ,"status": "accepted", "decided": "2026-12-15", "evidence": "Owner in chat, 2026-12-15 ~22:30 CET: \"Harness F-149-T01 3 yes\"" }, { "id": "generated-ledger-header", "title": "Generate this repository's ledger header from the reconciliation log", "detail": "**Evidence:** the header in docs/work/layout.json said 'reviewed 14 December 2026 against main 7e6582c' while 59 PRs merged, each with its own reconciliation log entry; check:freshness reported 59 behind. **Change:** the layout's `{\"header\": \"docs/archive\"}` segment (8.4.0, ledger-header.md), with log entries headed `## <date> — <branch> \\`<sha>\\``. **Value:** the header moves with every entry; freshness stops warning on reconciled work. **Cost:** about 1 h (layout and the entry form). **Risk:** entries written in the old heading form are ignored by the generator. **Success:** after a week of merges, check:freshness reports at most the PRs merged since the last entry." ,"status": "accepted", "decided": "2026-12-15", "evidence": "Owner in chat, 2026-12-15 ~22:30 CET: \"Harness F-149-T01 3 yes\"" }, { "id": "rule-load-fails", "title": "Make check:rule-load fail in this repository's CI", "detail": "**Evidence:** F-133 brought every procedure file within budget on 2026-12-14; a day later three are over again (F-148), because the check only warns. **Change:** the rule-load step exits 1 here (a governing check, so the owner decides). **Value:** growth is split when it is written, not a week later. **Cost:** under 1 h after F-148. **Risk:** a PR that adds a needed rule must also split a file. **Alternative:** keep the warning and rely on the weekly audit. **Success:** check:rule-load stays within budgets for two consecutive weekly audits." ,"status": "accepted", "decided": "2026-12-15", "evidence": "Owner in chat, 2026-12-15 ~22:30 CET: \"Harness F-149-T01 3 yes\"" } ] ``` 2026-12-15: release 14.7.0 prepared (VERSION, CHANGELOG).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-236

**A job writes that a step is closed and leaves its status**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: PR #767 merged with green CI (18.3.0); the check closed-in-words read on main by another job, and it refused five real steps on 2026-12-30 (PR #782). Test: tools/test-instruction-parts.mjs.

| | |
|---|---|
| **Issue** | A job was asked to check a step already built and to close it. It read the proof, wrote "closed as superseded. Nothing is left to check" in the step's acceptance, reported the step as done, and left the status at `implemented`. No check saw it, so the step stayed in the list of steps that wait for a check. |
| **Reproduce** | On a branch, add a dated line to a step that is `implemented` on main, ending with "Nothing is left to check.", and change nothing else. `npm run check:work` and `npm run check:backlog` pass. |
| **Check** | A branch that adds such a line to a step already `implemented` on the base is refused unless it also closes the step, or the line says what is left and who does it. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: PR #767 merged with green CI (18.3.0); the check closed-in-words read on main by another job, and it refused five real steps on 2026-12-30 (PR #782). 2026-12-30: opened with one step. Seen on four steps of one queue batch; the job was allowed to close them, its brief asked for it. A step that becomes `implemented` in the same branch is not meant: it closes after its merge.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-30 |
| Verification | Pending |
| Reviewed | 2026-12-30 |

</details>

---

## Closed 2026-12-31

### F-167

**README stays true: a stricter documentation audit and a warning when it goes out of date**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-31: F-167-T04 verified on main 2026-12-31: feature-plans.md and its core copy line 7 name docs/areas.json; documentation.md line 23 points to docs/areas.json; optional-b.md lists no roadmap check; workQueue.roadmap stays in ordering.md.

| | |
|---|---|
| **Issue** | Two recent full audits marked documentation as checked while the README was wrong: NERV's of 2026-12-17 (docs/audits/2026-12-17-full.md) only checked that every npm run command named in it exists, and Clay's of 2026-12-20 left two false sentences. docs/agents/audit.md asks for README versus actual behaviour, but nothing makes the auditor show it, and no check notices an old README. A read of eleven READMEs on 2026-12-23 found at least one outdated statement in each: a version, a count, a plan already built or a feature left out. |
| **Reproduce** | Read the documentation row of NERV's audit of 2026-12-17 beside its README of that day ("0.1 foundation", no Workshop page); run npm run check:freshness there: no line about the README. |
| **Check** | An audit whose documentation row says checked shows its README result, and check:freshness warns about a README with an outdated version, a dead link or no change while ten features closed. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-31: F-167-T04 verified on main 2026-12-31: feature-plans.md and its core copy line 7 name docs/areas.json; documentation.md line 23 points to docs/areas.json; optional-b.md lists no roadmap check; workQueue.roadmap stays in ordering.md. 2026-12-30: 2026-12-30, F-167-T02 verified on main: section 4g of core/tools/check-freshness.mjs warns on version, dead link, link off main and age with 10 closed steps; the dated line silences age only; the fixture tests in tools/test-tools.mjs cover each warning (not runnable in the job sandbox; CI runs them). Step closed. 2026-12-30: F-167-T04 added, for the pages F-167-T03 left. The owner agreed to this wording together with #724. PR [#732](https://github.com/voidbrain/project-harness/pull/732). (2026-12-28) 2026-12-22: opened; first step F-167-T01. 2026-12-23, owner in chat, about 00:05 (relayed by the coordinator session): "ok", to "Shall I add the two README points to the Harness rules for all projects: the stricter audit, and the warning when a README goes out of date?". Approved: F-167-T01 (the audit rule) and F-167-T02 (the warning). F-167-T03 is a wording fix found on the way, not part of that question. 2026-12-23, review of 01bcaf67 (CHANGES), fixed, tests first: the audit rule starts on 2027-01-01 instead of 2026-12-24, and that date holds only if every project has taken the release before it; a limit counts only when it says that the README was not compared; the warning about an old harness version suggests a link instead of a number. The limits of 14 days and 10 feature steps are the agent's choice, not part of the owner's answer.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-237

**A step can take three minutes: hours in steps of 0.05**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-31: B-237-T01 is on main (#751, #792) and in 18.2.0 and later. Test: tools/test-hour-steps.mjs, run on 2026-12-31.

| | |
|---|---|
| **Issue** | Measured on 238 closed steps of the solution, most work takes 3 to 10 minutes. The check of a step's effort takes quarter hours only, so new estimates and real hours from measured work cannot be written, or are up to five times too high. |
| **Reproduce** | Set effort.agentHours to 0.05 in an open step and run node tools/work-items.mjs check: Invalid task effort. |
| **Check** | tools/test-hour-steps.mjs: 0.05, 0.3 and 1.15 h pass in all five hour fields, 0.07 h does not. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-31: B-237-T01 is on main (#751, #792) and in 18.2.0 and later. Test: tools/test-hour-steps.mjs, run on 2026-12-31. 2026-12-30: opened; first step B-237-T01. 2026-12-30: B-237-T01 verified on main after PR #751: `core/tools/work-items.mjs:238-240` accepts steps of 0.05 h, `:376` rounds sums, and `tools/test-hour-steps.mjs` passes both tests (0.05, 0.3 and 1.15 h in all five fields, 0.07 h refused; totals, record size and done plus left rounded). In 18.2.0 (CHANGELOG). Job branch: coding/job-b-237-t01-225d3d95. Nothing is left to check.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-30 |
| Verification | Pending |
| Reviewed | 2026-12-30 |

</details>

---

### B-238

**check:conventions counts the font file that @font-face names as a hand-built look**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-31: B-238-T01 is on main (#840) and in 18.6.1. Test: tools/test-hand-built-parts.mjs, run on 2026-12-31, and tried on FPVBuddy.

| | |
|---|---|
| **Issue** | In a project with the shared UI library, the font-family line of an @font-face rule counts as one hand-built look. That line names a font file; it draws nothing. A project whose last items are such lines cannot lower its count, and check:freshness then refuses its upgrade. |
| **Reproduce** | Put one @font-face rule with font-family and src in src/styles.css and run node tools/check-conventions.mjs: 1 hand-built look. |
| **Check** | The rule is not counted; font-family in any other rule still is. Test: tools/test-hand-built-parts.mjs, committed failing first. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-31: B-238-T01 is on main (#840) and in 18.6.1. Test: tools/test-hand-built-parts.mjs, run on 2026-12-31, and tried on FPVBuddy. 2026-12-31: opened; first step B-238-T01. 2026-12-31: Trouble: check:conventions counts the font-family line of an @font-face rule as a hand-built look, so a project cannot lower its count. Who handles it: the agent of this pull request; when it does not move in a day, NERV takes over. Cause: the check reads every declaration that gives a look and did not ask in which rule it stands; @font-face only names a font file. Repair: font-family is let through in @font-face and nowhere else. If it fails: after one failed try the owner is told. Proof: by the agent of FPVBuddy, in the pull request that brings it 18.6.1: check:conventions counts 1 there and not 2, by 2027-01-02. Looked for elsewhere: @font-face in the styles of the 8 projects with a list of hand-built parts; 1 has it counted, 7 have none counted. Kept away by: the check test:tools in CI, with tools/test-hand-built-parts.mjs.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-31 |
| Verification | Pending |
| Reviewed | 2026-12-31 |

</details>

---
