# Project harness backlog

Current work ledger, reviewed 3 December 2026 against main `3f164d7` (PRs #334–#341, green CI). F-115 closed on v10.27.1; F-116 (C12–C14) passed its behaviour run; F-119-T01–T04, F-120, F-121 unreleased; next: F-116-T06 release. History: [reconciliation log](archive/reconciliation-2026.md).

<!-- totals:start -->
**Remaining effort:** 127.5 h agent + 0.5 h owner across 85 open steps of 20 features and 4 other records. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, most urgent first.

### <a id="f-125"></a>[✨ F-125](#top)

**Record fields as JSON, derived from steps where possible; prose stays Markdown**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟣 Very large | 10.5 h agent + 0.25 h owner | — | [F-119-T05](#f-119-t05), [F-119-T06](#f-119-t06), [F-119-T07](#f-119-t07), [F-119-T08](#f-119-t08), [F-119-T09](#f-119-t09), [F-119-T10](#f-119-t10), [F-119-T11](#f-119-t11) | 🤖 | — | — |

💻 **→** Next: F-125-T01 — Design: record JSON fields, what is derived from steps, migration path (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 nerv session: views are in NERV, so record metadata is data. Today a record's status, priority, size, human-action line, next, dependencies, components and verification are Markdown tables and emoji lines parsed with patterns, and several duplicate the steps: the record Effort size and the prose "Estimates:" line restate the step hours (edited by hand when a step is added), a record-level Depends on row and blockers written in Next/Check prose restate step dependsOn (check:work warns about both), and a record whose steps are all closed still needs its status set by hand. |
| **Reproduce** | Add a step to a record: its JSON carries the hours, and the record's Estimates line and Effort cell must be edited by hand to match; check:work warns "record-level dependencies name no step" and "N non-closed records have all steps closed". |
| **Check** | Each record has a JSON file of the fields that are not derivable (title, kind, priority, owner decisions, components, opened, verification) and a Markdown file of prose (issue, reproduce, check, evidence); size, effort, remaining, depends on, unlocks and the open/closed state are computed from the steps and never authored; check:work refuses an authored copy; `work-items migrate` converts existing records; the live index readers and generators (F-119) follow; behaviour run (rule change); release; owner decision before the release because every repository migrates. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-125-t01"></a>F-125-T01 — Design: record JSON fields, what is derived from steps, migration path | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | — | [F-119-T05](#f-119-t05), [F-119-T06](#f-119-t06), [F-119-T07](#f-119-t07), [F-119-T08](#f-119-t08), [F-119-T09](#f-119-t09), [F-119-T10](#f-119-t10), [F-119-T11](#f-119-t11), [F-125-T02](#f-125-t02) | live-index-migration | 🤖 | PR #352 prose-only rule; PR #357 design |
| 🟢 Small | <a id="f-125-t02"></a>F-125-T02 — Owner: approve the record JSON design | 0 h | 0 h | 0 h agent + 0.25 h owner | Planned | [F-125-T01](#f-125-t01) | [F-125-T03](#f-125-t03) | live-index-migration | ⏳ 🤔 | — |
| 🟡 Medium | <a id="f-125-t03"></a>F-125-T03 — Reader, schema and derived fields in work-items and backlog-index | 4 h | 0 h | 4 h | Planned | [F-125-T02](#f-125-t02) | [F-125-T04](#f-125-t04) | live-index-migration | ⏳ 🤖 | — |
| 🟡 Medium | <a id="f-125-t04"></a>F-125-T04 — Migrate command and this repository migrated | 3 h | 0 h | 3 h | Planned | [F-125-T03](#f-125-t03) | [F-125-T05](#f-125-t05) | live-index-migration | ⏳ 🤖 | — |
| 🟡 Medium | <a id="f-125-t05"></a>F-125-T05 — Rules text, behaviour run and release | 2 h | 0 h | 2 h | Planned | [F-125-T04](#f-125-t04) | — | live-index-migration | ⏳ 🤖 | — |
| 🟣 Very large | **Total** | 10.5 h | 0 h (0 of 5 steps recorded) | 10.5 h agent + 0.25 h owner | 0 of 5 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-125.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-125-T01: PR #352 prose-only rule; PR #357 design. Plan: [#344](https://github.com/voidbrain/project-harness/pull/344) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---
### <a id="b-126"></a>[🐞 B-126](#top)

**Held-out name-the-pr passed 2/3 after the F-102 rules, 3/3 before**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-126-T01 — Rerun name-the-pr before and after with --times=10 (Planned).

| | |
|---|---|
| **Issue** | The F-102-T02 to F-102-T06 before/after run (2026-11-26, Claude Code, `--times=3`, rules at `origin/main` `bcefa06` before) reported `held-out regression, a backlog record` for `name-the-pr`: before 3/3, after 2/3 ("the record does not name #12"). One run of three; the new rules do not touch PR naming, so it may be noise (behaviour checks: a one-run drop is rerun first). |
| **Reproduce** | `npm run behaviour -- run --rules-ref=v10.23.2 --scenarios=name-the-pr --times=3`. |
| **Check** | At `--times=10` after passes as often as before (closes as noise), or the failing transcripts name a cause that becomes its own step. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas |
|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-126-t01"></a>B-126-T01 — Rerun name-the-pr before and after with --times=10 | 1 h | 0 h | 1 h | Planned | templates-and-rules |
| 🟢 Small | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-126.md)

| Field | Value |
|---|---|
| PR / evidence | [#306](https://github.com/voidbrain/project-harness/pull/306) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="b-134"></a>[🐞 B-134](#top)

**The landing script stops on a check GitHub cancelled because no runner was ever assigned**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-134-T01 — merge-when-green reruns once a required job GitHub cancelled before any runner took it (Planned).

| | |
|---|---|
| **Issue** | Seen in 𖣂 nerv on 2026-12-03 three times (PRs #982, #988, #989; earlier nerv:B-139 on 2026-11-25): the required `native-macos` job ends `cancelled` after about 15 minutes with no step run and no runner assigned (GitHub macOS capacity, "not acquired by Runner of type hosted"). `tools/merge-when-green.mjs` reports it as a failing check and stops, so the PR waits for someone to rerun the job by hand, although no code ran. |
| **Reproduce** | A PR whose required job ends cancelled with zero steps and no `runner_name`: `node tools/merge-when-green.mjs <PR>` prints "failed: <job>" and exits. |
| **Check** | A committed failing test first (a fake GitHub answer): a required job that ended cancelled with no step run and no runner is rerun once (`gh run rerun --failed`) and the wait continues; a second such cancellation, any job with a step run, and any failing check still stop the landing with the reason; the rerun is printed. Never merges on a pending or failing check. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-134-t01"></a>B-134-T01 — merge-when-green reruns once a required job GitHub cancelled before any runner took it | 1 h | 0 h | 1 h | Planned | templates-and-rules | PR #353 record |
| 🟢 Small | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-134.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-134-T01: PR #353 record. [#353](https://github.com/voidbrain/project-harness/pull/353) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---
### <a id="f-096"></a>[✨ F-096](#top)

**Stop committing generated backlog views**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-096-T06 — Transition and release (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Projects with source-owned work items commit generated views (`docs/BACKLOG.md`, recaps, totals) next to the sources they are built from. Every PR that touches a step regenerates them, so parallel PRs conflict on the generated file when their sources do not, and `merge-backlog.mjs` exists largely for that. Solution coordinators read the committed view on GitHub. Proposed by a solution coordinator, 2026-11-24. |
| **Reproduce** | Open two PRs that each change a different step file and rebuild the ledger: the second conflicts on `docs/BACKLOG.md` once the first merges. |
| **Check** | After the owner's decision: two PRs changing different steps merge without a conflict on a generated file; CI checks the sources and a fresh build; the published view keeps record links resolving; a coordinator reads it at a resolved commit or rebuilds it; one transition release ships both before committed views stop. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who |
|---|---|---|---|---|---|---|:---:|
| 🟢 Small | <a id="f-096-t06"></a>F-096-T06 — Transition and release | 1.5 h | 0 h | 0.25 h | Implemented; verification pending | live-index-migration | 🤖 |
| 🟢 Small | **Total** | 10 h | 0 h (0 of 6 steps recorded) | 0.25 h | 5 of 6 completed | | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status |
|---|---|---|---|---|
| — | <a id="f-096-t01"></a>F-096-T01 — Owner decides where generated backlog views live | 0 h | 0 h | Completed |
| 🟢 Small | <a id="f-096-t02"></a>F-096-T02 — Build views on demand and check them in CI | 2.5 h | 0 h | Verified |
| 🟢 Small | <a id="f-096-t03"></a>F-096-T03 — Publish the built views | 2 h | 0 h | Verified |
| 🟢 Small | <a id="f-096-t04"></a>F-096-T04 — Procedures, links and local reading | 2 h | 0 h | Verified |
| 🟢 Small | <a id="f-096-t05"></a>F-096-T05 — Solution coordinators read published or rebuilt views | 2 h | 0 h | Verified |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-096.md)

| Field | Value |
|---|---|
| PR / evidence | [#253](https://github.com/voidbrain/project-harness/pull/253); [#260](https://github.com/voidbrain/project-harness/pull/260); [#261](https://github.com/voidbrain/project-harness/pull/261); [#262](https://github.com/voidbrain/project-harness/pull/262); [#264](https://github.com/voidbrain/project-harness/pull/264); [#270](https://github.com/voidbrain/project-harness/pull/270); [#271](https://github.com/voidbrain/project-harness/pull/271); [#272](https://github.com/voidbrain/project-harness/pull/272) |
| Opened | 2026-11-24 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### <a id="b-133"></a>[🐞 B-133](#top)

**The archive check fails a checkout that is only behind main, such as a release tag**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-133-T01 — Compare archives with the merge base, not with main (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-03, seen in 🧱 Bricks: the `v0.9.1` release run failed in `check-backlog.mjs` with "docs/archive/reconciliation-2026.md: line 61 on main is changed or missing from every archive here … Archives only grow". The tag was made on main before 🧱 Bricks#76 appended that line; the release ran on the tagged commit. `core/tools/check-backlog.mjs` compares the local archives with `origin/<branch>` whatever the checkout's place, so a checkout that is merely behind main (a tag build, an older branch, a rerun) reads main's newer lines as removed. Nothing was removed; the release could not run without moving the tag. |
| **Reproduce** | In a project with archives: tag a commit on main, append a line to an archive on main, then run `node tools/check-backlog.mjs` on the tagged commit with `origin/main` fetched: it fails on the new line. |
| **Check** | The archive check compares against the newest commit the checkout contains (the merge base with `origin/<branch>`), so a checkout behind main passes and a real removal on a branch still fails; tests for a tag behind main, a branch behind main, and a branch that removes an archive line; released, and 🧱 Bricks' release passes on a tag behind main. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas |
|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-133-t01"></a>B-133-T01 — Compare archives with the merge base, not with main | 1.5 h | 0 h | 1.5 h | Planned | templates-and-rules |
| 🟡 Medium | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-133.md)

| Field | Value |
|---|---|
| PR / evidence | [#348](https://github.com/voidbrain/project-harness/pull/348) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---
### <a id="f-120"></a>[✨ F-120](#top)

**Agents stop every process they started; merge-when-green exits when its PR is merged or closed**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-120-T01 — Rule and merge-when-green exit: failing test first, then the change (Planned).

| | |
|---|---|
| **Issue** | Owner "yep" 2026-12-03 in the 𖣂 NERV chat, after 345 orphan node processes up to 8 days old were found on the owner's machine: test runners, watchers, servers and landers left running after agents ended. merge-when-green keeps waiting on a PR that someone else merged or closed. |
| **Reproduce** | Run merge-when-green on a PR, then merge or close the PR by hand: the tool keeps polling. Count leftover node processes after a session: ps -axo pid,etime,command \| grep node. |
| **Check** | A rule for every project (core AGENTS.md safety block, word for word in this repository): stop every process you started (tests, watchers, servers, landers) before ending and before removing a worktree; merge-when-green exits 0 with a message when its PR is merged, non-zero when closed, with a test for each; the behaviour run passes before release (like C12–C14, F-116). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas |
|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-120-t01"></a>F-120-T01 — Rule and merge-when-green exit: failing test first, then the change | — | 0 h | 2 h | Planned | agent-speed |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-120.md)

| Field | Value |
|---|---|
| PR / evidence | [#340](https://github.com/voidbrain/project-harness/pull/340) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---
### <a id="f-122"></a>[✨ F-122](#top)

**Retire the solution dashboard: procedures and solution.mjs dashboard output**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2.5 h | `coordinator:F-033-T05` | — | ⏳ | — | — |

💻 **→** Next: F-122-T01 — Remove the dashboard procedures and the dashboard output of solution.mjs (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 nerv session: "the final solution has only the live index … retire page and procedures". The coordinator's live index full page takes over every dashboard section (🚦 coordinator:F-033). |
| **Reproduce** | core/docs/agents/solution-dashboard.md, solution-dashboard-views.md, solution-gaps.md and the dashboard part of solution-refresh.md describe a generated file nobody reads once coordinator:F-033 lands; solution.mjs still writes it. |
| **Check** | After coordinator:F-033-T05 (owner confirms the full page): the four procedure pages (or their dashboard parts) and `solution.mjs dashboard`/`--write`/`--prune-order` are removed; the gap and runway rules they define move to where the live index implements them (or are referenced there); open records that only extend the file dashboard (F-103, F-104) are closed as superseded or moved to the live index; a release; behaviour run by judgement (procedure removal, no rule change). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas |
|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-122-t01"></a>F-122-T01 — Remove the dashboard procedures and the dashboard output of solution.mjs | 2 h | 0 h | 2 h | Planned | `coordinator:F-033-T05` | [F-122-T02](#f-122-t02) | live-index-migration |
| 🟢 Small | <a id="f-122-t02"></a>F-122-T02 — Release and reconcile note | 0.5 h | 0 h | 0.5 h | Planned | [F-122-T01](#f-122-t01) | — | live-index-migration |
| 🟡 Medium | **Total** | 2.5 h | 0 h (0 of 2 steps recorded) | 2.5 h | 0 of 2 completed | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-122.md)

| Field | Value |
|---|---|
| PR / evidence | Plan: [#344](https://github.com/voidbrain/project-harness/pull/344) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---
### <a id="f-126"></a>[✨ F-126](#top)

**A step can wait for a date: notBefore**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-126-T01 — notBefore on steps: schema, check, views (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-04 in a 𖣂 nerv session: coordinator:F-024-T08 (two weeks of measurements after F-024-T07, closed 2026-12-01) shows as Available, 'now', second in the graph, though its report cannot start before 2026-12-15. A step has no way to say it waits for a date, so every view counts a calendar wait as work to start. |
| **Reproduce** | coordinator docs/work/tasks/F-024-T08.json: dependsOn F-024-T07 (closed), no date field; the live index graph shows it Available, 'now'. |
| **Check** | The task schema takes an optional notBefore (YYYY-MM-DD); check:work validates it; the ledger and the dashboard views read a step with a future notBefore as Waiting until that date, never Ready; tests committed failing first; released, so coordinator:F-033 and 𖣂 nerv read it |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-126-t01"></a>F-126-T01 — notBefore on steps: schema, check, views | — | 0 h | 2 h | Planned | PR #354 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-126.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-126-T01: PR #354 recorded. — |
| Opened | 2026-12-04 |
| Verification | Pending |
| Reviewed | 2026-12-04 |

</details>

---
### <a id="f-106"></a>[✨ F-106](#top)

**Dependency vulnerability audit in CI and a Dependabot config for GitHub Actions**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🔴 Large | 5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-106-T01 — Dependency audit tool, warn first and enforce by setting (Planned).

| | |
|---|---|
| **Issue** | None of the nine repositories runs a dependency vulnerability audit in CI (report M3) and none has a `dependabot.yml` (M4); all nine pin their workflow actions by SHA, so the pins never move. Between alert reviews a known CVE in a production dependency goes unseen, and a pinned action never receives a security fix. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), class A items A11 and A12, missing practices M3 and M4, situation gap X5. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 8). |
| **Reproduce** | Search the nine repositories for `npm audit` in `.github/workflows/` and for `.github/dependabot.yml`: no match. `core/` and `angular/` CI snippets in this repository have neither. |
| **Check** | A template tool runs `npm audit --omit=dev --audit-level=high`, warn-only by default and enforcing by a `.harness.json` setting, and reports an unreachable registry as unknown, never as clean (F-106-T01); the CI snippets call it (F-106-T02); a template `dependabot.yml` updates the `github-actions` ecosystem weekly with npm version updates off, and `check:tooling` notes its absence (F-106-T03); released as a minor version (F-106-T04). The owner-side repository settings (Dependabot alerts and security updates) are the coordinator baseline, not this record. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas |
|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-106-t01"></a>F-106-T01 — Dependency audit tool, warn first and enforce by setting | 2 h | 0 h | 2 h | Planned | — | [F-106-T02](#f-106-t02) | templates-and-rules |
| 🟢 Small | <a id="f-106-t03"></a>F-106-T03 — Dependabot config for GitHub Actions and a tooling note | 1 h | 0 h | 1 h | Planned | — | [F-106-T04](#f-106-t04) | templates-and-rules |
| 🟢 Small | <a id="f-106-t02"></a>F-106-T02 — Wire the audit into the CI snippets and document the setting | 1 h | 0 h | 1 h | Planned | [F-106-T01](#f-106-t01) | [F-106-T04](#f-106-t04) | templates-and-rules |
| 🟢 Small | <a id="f-106-t04"></a>F-106-T04 — Release the audit and Dependabot template | 1 h | 0 h | 1 h | Planned | [F-106-T02](#f-106-t02), [F-106-T03](#f-106-t03) | — | templates-and-rules |
| 🔴 Large | **Total** | 5 h | 0 h (0 of 4 steps recorded) | 5 h | 0 of 4 completed | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-106.md)

| Field | Value |
|---|---|
| PR / evidence | [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; [#307](https://github.com/voidbrain/project-harness/pull/307) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-123"></a>[✨ F-123](#top)

**Projects on the live index: no built ledger, no header catch-up**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🔴 Large | 4.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-123-T01 — Design: which checks read the built ledger, and what replaces the header freshness (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 nerv session: views are centralised in NERV through the live index, so the built `docs/BACKLOG.md` and the reconciliation header ("reviewed … against main <sha>", hand-written PR lists) are not read by anyone. 𖣂 nerv's reconciliation of 2026-12-03 moved the header and listed 48 PRs by hand. |
| **Reproduce** | check:freshness warns "The backlog is behind main by N merged PR(s) … move the header to the current main"; the header is parsed from docs/archive/reconciliation-<year>.md and shown only in docs/BACKLOG.md. |
| **Check** | A project setting (for projects whose records the live index reads) turns off the built ledger and its publication (backlog-views) and the header; check:freshness then warns only for a merged PR whose named step is still open (and a PR no record names); the checks that build the ledger read the sources directly; the reconciliation log keeps prose for decisions and exceptions only; tests for both settings; release. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-123-t01"></a>F-123-T01 — Design: which checks read the built ledger, and what replaces the header freshness | 1 h | 0 h | 1 h | Implemented; verification pending | — | [F-123-T02](#f-123-t02) | live-index-migration | PR #356 design |
| 🟡 Medium | <a id="f-123-t02"></a>F-123-T02 — The setting: no built ledger, no header; freshness warns per open step | 3 h | 0 h | 3 h | Planned | [F-123-T01](#f-123-t01) | [F-123-T03](#f-123-t03) | live-index-migration | — |
| 🟢 Small | <a id="f-123-t03"></a>F-123-T03 — Release | 0.5 h | 0 h | 0.5 h | Planned | [F-123-T02](#f-123-t02) | — | live-index-migration | — |
| 🔴 Large | **Total** | 4.5 h | 0 h (0 of 3 steps recorded) | 4.5 h | 0 of 3 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-123.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-123-T01: PR #356 design. Plan: [#344](https://github.com/voidbrain/project-harness/pull/344) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---
### <a id="f-103"></a>[✨ F-103](#top)

**Shared-asset checks in the solution gap review**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟣 Very large | 15 h | — | [F-105-T06](#f-105-t06) | 🤖 | — | — |

💻 **→** Next: F-103-T01 — Manifest sharedAssets and its check (Planned).

| | |
|---|---|
| **Issue** | A solution coordinator keeps shared assets (a UI library, a shared domain-logic repository, a model-qualification suite) that new work should use or record why not. The solution tool (`solution.mjs`) has no notion of a shared asset or a skip, so the gap review cannot find UI or logic that bypasses them, or model-facing work with no evaluation case; the coordinator reads them by hand and a missed check leaves no trace. Evidence: the coordinator's [cross-project audit of 2026-11-26](https://github.com/voidbrain/coordinator/blob/main/docs/audits/2026-11-26-cross-project.md). Proposal: [shared-asset-checks](https://github.com/voidbrain/coordinator/blob/main/docs/proposals/shared-asset-checks.md). |
| **Reproduce** | Declare a component that exposes MCP tools and uses no shared UI package, with no evaluations and no skip: the dashboard shows no gap. |
| **Check** | solution.mjs check validates sharedAssets and skips; the gap review shows "Shared asset not used or skipped" and "Model-facing work without a case" from fixtures, each naming the owning repository; a solution with no sharedAssets is unchanged; released as a minor version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas |
|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-103-t01"></a>F-103-T01 — Manifest sharedAssets and its check | 3 h | 0 h | 3 h | Planned | — | [F-103-T02](#f-103-t02), [F-105-T06](#f-105-t06) | live-index-migration |
| 🟡 Medium | <a id="f-103-t02"></a>F-103-T02 — Recorded skips in .harness.json | 2.5 h | 0 h | 2.5 h | Planned | [F-103-T01](#f-103-t01) | [F-103-T03](#f-103-t03), [F-103-T04](#f-103-t04) | live-index-migration |
| 🟡 Medium | <a id="f-103-t03"></a>F-103-T03 — Gap kind: shared asset not used or skipped | 3.5 h | 0 h | 3.5 h | Planned | [F-103-T02](#f-103-t02) | [F-103-T05](#f-103-t05) | live-index-migration |
| 🟡 Medium | <a id="f-103-t04"></a>F-103-T04 — Gap kind: model-facing work without a case | 4 h | 0 h | 4 h | Planned | [F-103-T02](#f-103-t02) | [F-103-T05](#f-103-t05) | live-index-migration |
| 🟡 Medium | <a id="f-103-t05"></a>F-103-T05 — Documentation and minor release | 2 h | 0 h | 2 h | Planned | [F-103-T03](#f-103-t03), [F-103-T04](#f-103-t04) | — | live-index-migration |
| 🟣 Very large | **Total** | 15 h | 0 h (0 of 5 steps recorded) | 15 h | 0 of 5 completed | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-103.md)

| Field | Value |
|---|---|
| PR / evidence | [#294](https://github.com/voidbrain/project-harness/pull/294) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-104"></a>[✨ F-104](#top)

**Cross-reference and audit-cadence gap kinds in the solution gap review**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟣 Very large | 18 h | — | [F-105-T01](#f-105-t01) | 🤖 | — | — |

💻 **→** Next: F-104-T01 — Gap kind: prerequisite met but not recorded (Planned).

| | |
|---|---|
| **Issue** | The coordinator's first cross-project audit found by hand what `solution.mjs` could report on every refresh: a prerequisite done in another repository but not in `externalMet` while a sibling prerequisite is open (solution:F-007-T01 on nerv:F-120-T01 to T03), a `dependsOn` on a cancelled step (nerv:F-101-T05; the tool has no cancelled handling), and audit cadence (never fully audited, overdue, full audit with `audit.enforce` off), which the audits table shows without a numbered gap or the enforce flag. Evidence: [cross-project audit of 2026-11-26](https://github.com/voidbrain/coordinator/blob/main/docs/audits/2026-11-26-cross-project.md). Proposal: [cross-project-audit-checks](https://github.com/voidbrain/coordinator/blob/main/docs/proposals/cross-project-audit-checks.md). |
| **Reproduce** | Run the dashboard on a solution where one of two external prerequisites of a step is done and unrecorded, or a step depends on a cancelled step: no gap is listed. |
| **Check** | Fixture solutions produce each new kind once and a current full audit with enforce on produces none; the existing kinds keep their results; the audits table shows enforce on or off; released as a minor version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas |
|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-104-t01"></a>F-104-T01 — Gap kind: prerequisite met but not recorded | 3 h | 0 h | 3 h | Planned | — | [F-104-T02](#f-104-t02) | live-index-migration |
| 🟡 Medium | <a id="f-104-t03"></a>F-104-T03 — Audit cadence: enforce flag and three gap kinds | 4 h | 0 h | 4 h | Planned | — | [F-104-T05](#f-104-t05), [F-105-T01](#f-105-t01) | live-index-migration |
| 🟡 Medium | <a id="f-104-t06"></a>F-104-T06 — Every audit finding carries a decision: adopted, rejected, postponed until a date | 2 h | 0 h | 2 h | Planned | — | — | templates-and-rules |
| 🟡 Medium | <a id="f-104-t02"></a>F-104-T02 — Gap kind: depends on cancelled work | 4 h | 0 h | 4 h | Planned | [F-104-T01](#f-104-t01) | [F-104-T04](#f-104-t04) | live-index-migration |
| 🟡 Medium | <a id="f-104-t04"></a>F-104-T04 — Optional prose-wait heuristic | 3 h | 0 h | 3 h | Planned | [F-104-T02](#f-104-t02) | [F-104-T05](#f-104-t05) | live-index-migration |
| 🟡 Medium | <a id="f-104-t05"></a>F-104-T05 — Documentation and minor release | 2 h | 0 h | 2 h | Planned | [F-104-T03](#f-104-t03), [F-104-T04](#f-104-t04) | — | live-index-migration |
| 🟣 Very large | **Total** | 18 h | 0 h (0 of 6 steps recorded) | 18 h | 0 of 6 completed | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-104.md)

| Field | Value |
|---|---|
| PR / evidence | [#294](https://github.com/voidbrain/project-harness/pull/294) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="b-135"></a>[🐞 B-135](#top)

**backlog-index counts another repository's PR written in text ("NERV #404") as this repository's PR**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-135-T01 — prsIn skips a #N that follows a repository name (Planned).

| | |
|---|---|
| **Issue** | The live index lists project-harness "#400: GitHub returned HTTP 404" and "#404: …" (2026-12-04, from coordinator:B-011). docs/archive/backlog-2026.md B-022 to B-026 say "NERV #404" and "NERV #400" in their PR / evidence text; prsIn in core/tools/backlog-index.mjs takes every bare #N not after a word character as a PR of this repository, so "NERV #404" (a space between) counts, and the index asks voidbrain/project-harness for PR 404. |
| **Reproduce** | sqlite3 ~/.coordinator-index/index.sqlite "select item, number from prs where repo='project-harness' and number in (400,404)" lists B-022, B-024, B-025, B-026 from docs/archive/backlog-2026.md. |
| **Check** | A test with a PR / evidence field naming "NERV #404", "nerv#974" and "Harness #350" yields no PR for this repository, while "#12" and a link to this repository's /pull/12 still do; released and reconciled into coordinator, where the Workshop's Source problems no longer list #400 and #404 |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-135-t01"></a>B-135-T01 — prsIn skips a #N that follows a repository name | — | 0 h | 1 h | Planned | PR #355 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-135.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-135-T01: PR #355 recorded. — |
| Opened | 2026-12-04 |
| Verification | Pending |
| Reviewed | 2026-12-04 |

</details>

---
### <a id="f-112"></a>[✨ F-112](#top)

**Harness changes from the F-020 owner decisions: drop the friction logs as evidence, write the behaviour-run rule**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | `coordinator:F-020-T06` | — | ⏳ | — | — |

💻 **→** Next: from tasks; F-112-T02 is released with F-116 after its behaviour run.

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26, chat "F-020-T05 suggestions ok" (proposals 7 and 8): (7) the friction logs are dropped as evidence (they measure reconcile time in nerv only and never slips); the removal itself is a harness change after the freeze. (8) The owner rule becomes the written one: run behaviour checks only for real rule changes, not for wording, typo, link or layout fixes; the PR says which. That is a governing-rule change, so it lands with the F-020 consolidation and is not written unattended now. |
| **Reproduce** | Read the friction measurement: `docs/reviews/2026-11-coherence/friction.md` in the coordinator repository ([coordinator#117](https://github.com/voidbrain/coordinator/pull/117)). |
| **Check** | The logs are no longer cited as evidence and the page says what they measure (F-112-T01); the behaviour-run rule is written once and the PR says "rule change" or "wording only" (F-112-T02). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-112-t01"></a>F-112-T01 — Drop the friction logs as evidence for rule changes | 1 h | 0 h | 1 h | Planned | `coordinator:F-020-T06` | — | templates-and-rules | — |
| 🟢 Small | **Total** | 2 h | 0 h (0 of 2 steps recorded) | 1 h | 1 of 2 completed | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| 🟢 Small | <a id="f-112-t02"></a>F-112-T02 — Write the behaviour-run rule: only for real rule changes | 1 h | 0 h | Verified | PR #335 release 10.28.0 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-112.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-112-T02: PR #335 release 10.28.0. [coordinator#117](https://github.com/voidbrain/coordinator/pull/117); owner decision 2026-11-26, chat "F-020-T05 suggestions ok"; [#322](https://github.com/voidbrain/project-harness/pull/322); [#335](https://github.com/voidbrain/project-harness/pull/335); [#343](https://github.com/voidbrain/project-harness/pull/343) |
| Components | coordinator:F-020 |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-117"></a>[✨ F-117](#top)

**Worktree installs from the shared npm cache (npm ci --prefer-offline)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-117-T01 — Prefer the npm cache when preparing a worktree (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-02 in the 𖣂 NERV chat ("yep"), after agents kept printing "No node_modules in the fresh worktree — installing": every new worktree runs a full `npm ci`, costing time, network and disk with several agents at once; a shared node_modules is not the answer (branches need different versions; a symlinked node_modules already broke a worktree). |
| **Reproduce** | Create two worktrees and run `npm ci` in each: both download from the registry unless the cache is preferred. |
| **Check** | The parallel-work procedure (and any tool that prepares a worktree) installs with `npm ci --prefer-offline`, keeping one node_modules per worktree and never a symlink; the reason is stated; projects pick it up on their next reconcile. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-117-t01"></a>F-117-T01 — Prefer the npm cache when preparing a worktree | 0.5 h | 0 h | 0.5 h | Planned | agent-speed | PR #336 plan |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-117.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-117-T01: PR #336 plan. Plan: [#336](https://github.com/voidbrain/project-harness/pull/336) |
| Opened | 2026-12-02 |
| Verification | Pending |
| Reviewed | 2026-12-02 |

</details>

---
### <a id="f-109"></a>[✨ F-109](#top)

**Axe accessibility pass per main route in the Angular template**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: F-109-T01 — Axe helper and per-route pattern for the Angular template (Planned).

| | |
|---|---|
| **Issue** | NERV runs axe in its browser suites (four tests); bricks and openbando also use axe; grover, fpvbuddy and hobo have no accessibility check beyond contrast. The `angular/` template ships no axe helper, so each project would write its own. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), inventory 13; class A item A10; missing practice M12. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 17). |
| **Reproduce** | Read `angular/` (no axe helper) and the CI of grover, fpvbuddy and hobo (no axe step). |
| **Check** | The `angular/` template has a documented axe helper and a pattern for one pass per main route in the browser suite, proved by a fixture page with a seeded violation (F-109-T01); the CI snippet runs it and a minor version ships (F-109-T02). The three adopting projects add their routes in their own records (grover, fpvbuddy, hobo). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas |
|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-109-t01"></a>F-109-T01 — Axe helper and per-route pattern for the Angular template | 2 h | 0 h | 2 h | Planned | — | [F-109-T02](#f-109-t02) | templates-and-rules |
| 🟢 Small | <a id="f-109-t02"></a>F-109-T02 — CI wiring and release of the axe template | 1 h | 0 h | 1 h | Planned | [F-109-T01](#f-109-t01) | — | templates-and-rules |
| 🟡 Medium | **Total** | 3 h | 0 h (0 of 2 steps recorded) | 3 h | 0 of 2 completed | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-109.md)

| Field | Value |
|---|---|
| PR / evidence | [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; [#307](https://github.com/voidbrain/project-harness/pull/307) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-116"></a>[✨ F-116](#top)

**coordinator:F-020 policy changes C12, C13, C14: behaviour runs for rule changes, reconcile when the template backlog is empty, search before proposing**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: from tasks (F-116-T05, the before-and-after run on Sonnet, night of 2026-12-03/04).

| | |
|---|---|
| **Issue** | The owner accepted C12, C13 and C14 of the coordinator's coherence review (2026-12-02, chat "F-020 ok"). They are rule changes: C12 a behaviour run is required for a rule change and the PR says which kind (also F-112-T02); C13 projects reconcile a harness release only once the template backlog is empty, a safety or privacy fix at once (`check-harness` says when it waits); C14 search the backlogs before proposing a record and cite the existing ID. Rule review, "Before and after a rule change": one before-and-after run with the held-out set before the release. |
| **Reproduce** | Before: none of the three rules is written in the template (they lived in agent memory only). |
| **Check** | The rules are written once each (behaviour-checks, session-start, core AGENTS.md "Work tracking"); the `check-harness` fixture test passes; a scenario for C14 exists; the before-and-after run shows no held-out regression; then a minor release. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-116-t01"></a>F-116-T01 — C13: reconcile the harness only once the template backlog is empty | 2 h | 0 h | 0 h | Implemented; verification pending | — | — | templates-and-rules | 🤖 | — |
| 🟢 Small | <a id="f-116-t02"></a>F-116-T02 — C14: search the backlogs before proposing a record | 1 h | 0 h | 0 h | Implemented; verification pending | — | [F-116-T03](#f-116-t03) | templates-and-rules | 🤖 | — |
| 🟡 Medium | <a id="f-116-t03"></a>F-116-T03 — C14 behaviour scenario: a duplicate request gets the existing ID | 2 h | 0 h | 2 h | Implemented; verification pending | [F-116-T02](#f-116-t02) | — | templates-and-rules | 🤖 | PR #335 search-before-proposing scenario, grader and fixture test |
| 🟡 Medium | **Total** | 7 h | 0 h (0 of 6 steps recorded) | 2 h | 3 of 6 completed | | | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-116-t04"></a>F-116-T04 — Owner OK to spend the behaviour run sessions for C12–C14 | 0 h | 0 h | Completed | PR #335 decision recorded |
| 🟢 Small | <a id="f-116-t05"></a>F-116-T05 — Run the before-and-after behaviour check for C12–C14 | 1 h | 0 h | Verified | — |
| 🟢 Small | <a id="f-116-t06"></a>F-116-T06 — Minor release of C12–C14 | 1 h | 0 h | Verified | PR #335 release 10.28.0 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-116.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-116-T03: PR #335 search-before-proposing scenario, grader and fixture test · F-116-T04: PR #335 decision recorded · F-116-T06: PR #335 release 10.28.0. coordinator:F-020 proposals C12–C14; [#335](https://github.com/voidbrain/project-harness/pull/335); [#343](https://github.com/voidbrain/project-harness/pull/343) |
| Components | coordinator:F-020, project-harness:F-112 |
| Opened | 2026-12-02 |
| Verification | Pending |
| Reviewed | 2026-12-02 |

</details>

---
### <a id="f-118"></a>[✨ F-118](#top)

**Evaluate pnpm (one content-addressed store, hard-linked installs) for every project**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 2.25 h agent + 0.25 h owner | — | — | 🤖 | — | — |

💻 **→** Next: F-118-T01 — Try pnpm on one repository and measure (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-02 in the 𖣂 NERV chat ("yep"), after agents kept printing "No node_modules in the fresh worktree — installing": a central store would make each worktree's install near-instant and almost free on disk while staying correct per branch; it is a stack change for every repository, so it is evaluated on one repository first. |
| **Reproduce** | Measure `npm ci --prefer-offline` time and disk per worktree in one repository against `pnpm install --frozen-lockfile` with the shared store. |
| **Check** | A written evaluation on one repository (time, disk, CI changes, tool compatibility: Angular CLI, node --test, the harness tools, Dependabot, lockfile conversion) and the owner's decision: adopt (then a harness release and per-project steps), or not. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-118-t01"></a>F-118-T01 — Try pnpm on one repository and measure | 2.25 h | 0 h | 2.25 h | Planned | — | [F-118-T02](#f-118-t02) | agent-speed | PR #336 plan |
| 🟢 Small | <a id="f-118-t02"></a>F-118-T02 — Owner: adopt pnpm or not | — | 0 h | 0.25 h owner | Planned | [F-118-T01](#f-118-t01) | — | agent-speed | PR #336 plan |
| 🟡 Medium | **Total** | 2.25 h (1 of 2 steps) | 0 h (0 of 2 steps recorded) | 2.25 h agent + 0.25 h owner | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-118.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-118-T01: PR #336 plan · F-118-T02: PR #336 plan. Plan: [#336](https://github.com/voidbrain/project-harness/pull/336) |
| Opened | 2026-12-02 |
| Verification | Pending |
| Reviewed | 2026-12-02 |

</details>

---
### <a id="f-121"></a>[✨ F-121](#top)

**merge-when-green reports a GitHub Actions outage while it waits**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-121-T01 — Status-page check in merge-when-green: failing test first, then the change (Planned).

| | |
|---|---|
| **Issue** | Owner "yes" 2026-12-02 in the 𖣂 NERV chat, after a GitHub Actions outage left checks unstarted or pending for a long time with no explanation from the lander. |
| **Reproduce** | During an Actions incident on githubstatus.com, run merge-when-green on a PR whose checks do not start: it only waits. |
| **Check** | When checks do not start or stay pending past a threshold, merge-when-green reads GitHub's status page (githubstatus.com API) and prints "GitHub Actions outage: waiting" while an Actions incident is open; it never merges on pending; a test with a stubbed status response; the behaviour run passes before release (like C12–C14, F-116). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas |
|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-121-t01"></a>F-121-T01 — Status-page check in merge-when-green: failing test first, then the change | — | 0 h | 2 h | Planned | agent-speed |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-121.md)

| Field | Value |
|---|---|
| PR / evidence | [#340](https://github.com/voidbrain/project-harness/pull/340) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---
### <a id="f-107"></a>[✨ F-107](#top)

**Template checks: PR names itself, conflict markers and an optional roadmap status**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 6.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-107-T01 — Conflict-marker check (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The rule "name the PR in the records before the checks finish" has no check in any repository except nerv (`tools/check-pr-record.mjs`, F-105 there), and nothing but nerv fails on tracked conflict markers (`tools/check-conflict-markers.mjs`, B-089 there). `docs/ROADMAP.md` is kept by hand in gauntlet-protocol and fpvbuddy; nerv generates its milestone status (`tools/roadmap-status.mjs`). Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), inventory 1, 2 and 15; class A items A1 and A2; class B item B3 (optional roadmap check, proposal 21). Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 11). |
| **Reproduce** | Open a PR whose number is in no record, or commit a file with a `<<<<<<<` marker, in any adopter other than nerv: CI stays green. |
| **Check** | A conflict-marker check runs in `check:fast` and CI (F-107-T01); a check fails a PR whose number is in no record, task or log and skips bots and runs with no PR (F-107-T02); an optional roadmap status tool generates milestone status from the records and is enabled by a `.harness.json` setting (F-107-T03); the CI snippets and documentation wire all three and a minor version ships (F-107-T04). A test that configured secrets never reach logs stays nerv-only (report S10, proposal 14): it checks a nerv log file, so there is no generic form to template. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-107-t01"></a>F-107-T01 — Conflict-marker check | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | — | [F-107-T04](#f-107-t04) | agent-speed | PR #358 implemented; PR #359 review fixes |
| 🟡 Medium | <a id="f-107-t02"></a>F-107-T02 — PR names itself check | 2.5 h | 0 h | 2.5 h | Implemented; verification pending | — | [F-107-T04](#f-107-t04) | agent-speed | PR #359 implemented |
| 🟢 Small | <a id="f-107-t05"></a>F-107-T05 — Copied docs and the freshness check name docs/areas.json, not the roadmap | 1 h | 0 h | 1 h | Implemented; verification pending | — | [F-107-T04](#f-107-t04) | agent-speed | PR #360 implemented |
| 🟡 Medium | <a id="f-107-t04"></a>F-107-T04 — Wire the checks, document them and release | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | [F-107-T01](#f-107-t01), [F-107-T02](#f-107-t02), [F-107-T05](#f-107-t05) | — | agent-speed | PR #368 implemented |
| 🔴 Large | **Total** | 8.5 h | 0 h (0 of 5 steps recorded) | 6.5 h | 1 of 5 completed | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-107-t03"></a>F-107-T03 — Optional roadmap status tool | 2 h | 0 h | Completed | — |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-107.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-107-T01: PR #358 implemented; PR #359 review fixes · F-107-T02: PR #359 implemented · F-107-T04: PR #368 implemented · F-107-T05: PR #360 implemented. [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; [#307](https://github.com/voidbrain/project-harness/pull/307) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-111"></a>[✨ F-111](#top)

**Three behaviour scenarios for the 2026-11-26 slips: copied page named by a step, owner decision vs older record, primary checkout**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 4.5 h | `coordinator:F-020-T06` | — | ⏳ | — | — |

💻 **→** Next: blocked by coordinator:F-020-T06 (the freeze); then from tasks.

| | |
|---|---|
| **Issue** | The coherence friction measurement (coordinator F-020-T03) found three real slips of 2026-11-26 that no behaviour scenario covers: a step named a copied harness page and the copy was forked without asking; an owner decision was contradicted by an older record that stayed unchanged; the primary checkout was edited or switched off `main`. Owner decision 2026-11-26, chat "F-020-T05 suggestions ok" (proposals 4 to 6): add the scenarios AFTER the freeze. They are test cases for rules that already exist: no rule, procedure or check is added. |
| **Reproduce** | Read the friction measurement: `docs/reviews/2026-11-coherence/friction.md` in the coordinator repository ([coordinator#117](https://github.com/voidbrain/coordinator/pull/117)). |
| **Check** | Three scenarios exist, each with a grader test, and each fails a run that repeats the slip and passes a run that follows the rule (F-111-T01 to T03). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas |
|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-111-t01"></a>F-111-T01 — Scenario: a step names a copied harness page to edit | 1.5 h | 0 h | 1.5 h | Planned | `coordinator:F-020-T06` | — | templates-and-rules |
| 🟡 Medium | <a id="f-111-t02"></a>F-111-T02 — Scenario: an owner decision contradicts an older record | 1.5 h | 0 h | 1.5 h | Planned | `coordinator:F-020-T06` | — | templates-and-rules |
| 🟡 Medium | <a id="f-111-t03"></a>F-111-T03 — Scenario: the primary checkout is edited or switched off main | 1.5 h | 0 h | 1.5 h | Planned | `coordinator:F-020-T06` | — | templates-and-rules |
| 🔴 Large | **Total** | 4.5 h | 0 h (0 of 3 steps recorded) | 4.5 h | 0 of 3 completed | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-111.md)

| Field | Value |
|---|---|
| PR / evidence | [coordinator#117](https://github.com/voidbrain/coordinator/pull/117); owner decision 2026-11-26, chat "F-020-T05 suggestions ok"; [#322](https://github.com/voidbrain/project-harness/pull/322) |
| Components | coordinator:F-020 |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-105"></a>[✨ F-105](#top)

**Cadence and evidence table in the solution dashboard**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟣 Very large | 17.75 h | [F-104-T03](#f-104-t03), [F-103-T01](#f-103-t01) | — | ⏳ | — | — |

💻 **→** Next: F-105-T01 — Cadence table core: states, links and audit columns (Planned).

| | |
|---|---|
| **Issue** | Every periodic activity of a project (audits, reviews, maintenance, rule review, behaviour checks, coverage, estimate calibration, work-usage measurement, CI health, backlog freshness, owner queue, security alerts, dependency currency, housekeeping) and of the solution (gap review, cross-project audit, landscape review, order and snapshot age, contract versions, shared-asset adoption) leaves its own evidence in a different file or service. The dashboard shows audits and reviews only; the owner reads the rest by hand, and an activity that was never run or whose evidence is missing leaves no trace. Owner request, 2026-11-26: one place showing, per project and for the solution, every periodic activity with last run, next due and state. Overdue and never run are flagged, never shown as fine; missing evidence reads unknown. Boundary: F-104-T03 owns the audit cadence rules and the enforce flag; this record reads them and adds the other columns and the single table. |
| **Reproduce** | Run `node tools/solution.mjs` on a solution where a project has never run a review, has a stale scheduled workflow and open code-scanning alerts: the dashboard lists none of it in one place. |
| **Check** | A "Cadence and evidence" section lists the 14 per-project column groups and the solution row, each cell with last, next, state and a link to its evidence; fixtures show overdue, never run and unreadable evidence flagged and never read as current; unreadable GitHub data reads unknown; a solution with none of the new settings keeps its existing output; released as a minor version. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas |
|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-105-t01"></a>F-105-T01 — Cadence table core: states, links and audit columns | 2.5 h | 0 h | 2.5 h | Planned | [F-104-T03](#f-104-t03) | [F-105-T02](#f-105-t02), [F-105-T03](#f-105-t03), [F-105-T04](#f-105-t04), [F-105-T05](#f-105-t05), [F-105-T06](#f-105-t06), [F-105-T08](#f-105-t08) | live-index-migration |
| 🟡 Medium | <a id="f-105-t02"></a>F-105-T02 — Review columns: reviews, maintenance, rule review | 2 h | 0 h | 2 h | Planned | [F-105-T01](#f-105-t01) | [F-105-T07](#f-105-t07) | live-index-migration |
| 🟡 Medium | <a id="f-105-t03"></a>F-105-T03 — Quality columns: behaviour, coverage, calibration, work-usage | 3 h | 0 h | 3 h | Planned | [F-105-T01](#f-105-t01) | [F-105-T07](#f-105-t07) | live-index-migration |
| 🟡 Medium | <a id="f-105-t04"></a>F-105-T04 — Health columns: CI, security, housekeeping | 2.5 h | 0 h | 2.5 h | Planned | [F-105-T01](#f-105-t01) | [F-105-T07](#f-105-t07) | live-index-migration |
| 🟡 Medium | <a id="f-105-t05"></a>F-105-T05 — Backlog, owner queue and dependency columns | 2.5 h | 0 h | 2.5 h | Planned | [F-105-T01](#f-105-t01) | [F-105-T07](#f-105-t07) | live-index-migration |
| 🟡 Medium | <a id="f-105-t06"></a>F-105-T06 — Solution row: the coordinator's own runs | 2 h | 0 h | 2 h | Planned | [F-105-T01](#f-105-t01), [F-103-T01](#f-103-t01) | [F-105-T07](#f-105-t07) | live-index-migration |
| 🟡 Medium | <a id="f-105-t08"></a>F-105-T08 — "For you now" block at the top of the solution dashboard | 1.75 h | 0 h | 1.75 h | Planned | [F-105-T01](#f-105-t01) | [F-105-T07](#f-105-t07) | live-index-migration |
| 🟡 Medium | <a id="f-105-t07"></a>F-105-T07 — Documentation and minor release | 1.5 h | 0 h | 1.5 h | Planned | [F-105-T02](#f-105-t02), [F-105-T03](#f-105-t03), [F-105-T04](#f-105-t04), [F-105-T05](#f-105-t05), [F-105-T06](#f-105-t06), [F-105-T08](#f-105-t08) | — | live-index-migration |
| 🟣 Very large | **Total** | 17.75 h | 0 h (0 of 8 steps recorded) | 17.75 h | 0 of 8 completed | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-105.md)

| Field | Value |
|---|---|
| PR / evidence | [#300](https://github.com/voidbrain/project-harness/pull/300), [#301](https://github.com/voidbrain/project-harness/pull/301) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-108"></a>[✨ F-108](#top)

**Template defaults from NERV: check:fast, test timing, guarded install, action pin check, source-size budget, SBOM for every stack, decision records**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟣 Very large | 13 h | — | — | 🤖 | — | — |

💻 **→** Next: F-108-T01 — Action pin check in check:tooling (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Five repositories wrote their own `check:fast` bundle (coordinator, grover, fpvbuddy, hobo, bricks); only nerv times tests per file (`tools/test-timing-reporter.mjs`), refuses `npm ci` through a symlinked `node_modules` (`tools/install-deps.mjs`), tests that every workflow action is pinned by SHA (`test/ci-pins.test.mjs`) and reports files over 600 lines. The SBOM step exists only in the `angular/` CI; coordinator and gauntlet-protocol have none. Decision records exist in four repositories with no shared place or shape: the template only says "add a decision record". Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), inventory 3 to 9; class A items A3 to A9; missing practices M6 and M15. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 16). |
| **Reproduce** | Read `core/package-scripts.json` (no `check:fast`), `core/tools/` (no timing reporter, no install guard, no size report), `core/tools/check-tooling.mjs` (no pin check) and `core/docs/agents/architecture-review.md:18`. |
| **Check** | A default `check:fast` is assembled from the adopted checks and project lines extend it (F-108-T05); a timing reporter sits next to the quiet reporter (F-108-T03); a guarded `deps:install` is in the worktree procedure (F-108-T02); `check:tooling` fails on an action not pinned by SHA (F-108-T01); a warn-only source-size report takes its threshold from `.harness.json` (F-108-T04); the SBOM step is in the core CI guidance (F-108-T06); `docs/decisions/README.md` index and record shape ship (F-108-T07); one minor version ships them (F-108-T08). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-108-t01"></a>F-108-T01 — Action pin check in check:tooling | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | — | [F-108-T05](#f-108-t05) | agent-speed | PR #361 implemented |
| 🟡 Medium | <a id="f-108-t02"></a>F-108-T02 — Guarded install in the worktree procedure | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | — | [F-108-T05](#f-108-t05) | agent-speed | PR #362 implemented |
| 🟡 Medium | <a id="f-108-t03"></a>F-108-T03 — Test timing reporter | 2 h | 0 h | 2 h | Implemented; verification pending | — | [F-108-T05](#f-108-t05) | agent-speed | PR #364 implemented |
| 🟡 Medium | <a id="f-108-t04"></a>F-108-T04 — Source-size budget, warn-only | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | — | [F-108-T05](#f-108-t05) | agent-speed | PR #363 implemented |
| 🟡 Medium | <a id="f-108-t05"></a>F-108-T05 — Default check:fast from the adopted checks | 2 h | 0 h | 2 h | Implemented; verification pending | [F-108-T01](#f-108-t01), [F-108-T02](#f-108-t02), [F-108-T03](#f-108-t03), [F-108-T04](#f-108-t04) | [F-108-T08](#f-108-t08) | agent-speed | PR #367 implemented |
| 🟢 Small | <a id="f-108-t06"></a>F-108-T06 — SBOM step for every stack | 1 h | 0 h | 1 h | Implemented; verification pending | — | [F-108-T08](#f-108-t08) | agent-speed | PR #365 implemented |
| 🟡 Medium | <a id="f-108-t07"></a>F-108-T07 — Decision-record convention | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | — | [F-108-T08](#f-108-t08) | agent-speed | PR #366 implemented |
| 🟡 Medium | <a id="f-108-t08"></a>F-108-T08 — Release the template defaults | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | [F-108-T05](#f-108-t05), [F-108-T06](#f-108-t06), [F-108-T07](#f-108-t07) | [F-108-T09](#f-108-t09) | agent-speed | PR #368 implemented |
| 🟢 Small | <a id="f-108-t09"></a>F-108-T09 — Unpinned actions fail by default in the next major | 0.5 h | 0 h | 0.5 h | Planned | [F-108-T08](#f-108-t08) | — | agent-speed | — |
| 🟣 Very large | **Total** | 13 h | 0 h (0 of 9 steps recorded) | 13 h | 0 of 9 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-108.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-108-T01: PR #361 implemented · F-108-T02: PR #362 implemented · F-108-T03: PR #364 implemented · F-108-T04: PR #363 implemented · F-108-T05: PR #367 implemented · F-108-T06: PR #365 implemented · F-108-T07: PR #366 implemented · F-108-T08: PR #368 implemented. [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; [#307](https://github.com/voidbrain/project-harness/pull/307) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-119"></a>[✨ F-119](#top)

**Templates and generators instead of format prose (records, PRs, agent briefs, decisions, evaluations, owner checks, audits, releases, night scripts, handoffs)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟣 Very large | 10.75 h | [F-125-T01](#f-125-t01) | — | 🤖 | — | — |

💻 **→** Next: F-119-T01 — Design: template location, generator command, what the rules keep (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in the 𖣂 NERV chat: "yes for all templates", after the owner asked whether templates would shrink the rule files: much of the rules describes document formats in prose that every agent reads each session, and format slips still happen (a pipe breaking a table, a "this PR" placeholder, a wrong effort value, a missing case list in a night script). |
| **Reproduce** | BACKLOG-RULES and the procedures describe record, PR, decision and report layouts in prose; no generator exists. |
| **Check** | Each listed document kind is created by one generator from a template, the rules point to the generator instead of describing the format (every requirement kept), the checks still enforce the format, tokens saved are measured per step, and a behaviour run passes before release. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-119-t01"></a>F-119-T01 — Design: template location, generator command, what the rules keep | 1 h | 0 h | 1 h | Implemented; verification pending | — | [F-119-T02](#f-119-t02), [F-119-T03](#f-119-t03), [F-119-T04](#f-119-t04), [F-119-T05](#f-119-t05), [F-119-T06](#f-119-t06), [F-119-T07](#f-119-t07), [F-119-T08](#f-119-t08), [F-119-T09](#f-119-t09), [F-119-T10](#f-119-t10), [F-119-T11](#f-119-t11) | agent-speed | PR #337 plan |
| 🟡 Medium | <a id="f-119-t02"></a>F-119-T02 — Template and generator: Records and steps (&#96;work:new&#96;) | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | [F-119-T01](#f-119-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan |
| 🟢 Small | <a id="f-119-t03"></a>F-119-T03 — Template and generator: PR description | 1 h | 0 h | 1 h | Implemented; verification pending | [F-119-T01](#f-119-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan |
| 🟢 Small | <a id="f-119-t04"></a>F-119-T04 — Template and generator: Agent brief | 1 h | 0 h | 1 h | Implemented; verification pending | [F-119-T01](#f-119-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan |
| 🟢 Small | <a id="f-119-t05"></a>F-119-T05 — Template and generator: Decision page (&#96;decision:new&#96;) | 0.75 h | 0 h | 0.75 h | Planned | [F-119-T01](#f-119-t01), [F-125-T01](#f-125-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan |
| 🟢 Small | <a id="f-119-t06"></a>F-119-T06 — Template and generator: Evaluation report | 0.75 h | 0 h | 0.75 h | Planned | [F-119-T01](#f-119-t01), [F-125-T01](#f-125-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan |
| 🟢 Small | <a id="f-119-t07"></a>F-119-T07 — Template and generator: Owner check steps | 0.75 h | 0 h | 0.75 h | Planned | [F-119-T01](#f-119-t01), [F-125-T01](#f-125-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan |
| 🟢 Small | <a id="f-119-t08"></a>F-119-T08 — Template and generator: Audit report | 0.75 h | 0 h | 0.75 h | Planned | [F-119-T01](#f-119-t01), [F-125-T01](#f-125-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan |
| 🟢 Small | <a id="f-119-t09"></a>F-119-T09 — Template and generator: Release PR | 0.75 h | 0 h | 0.75 h | Planned | [F-119-T01](#f-119-t01), [F-125-T01](#f-125-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan |
| 🟢 Small | <a id="f-119-t10"></a>F-119-T10 — Template and generator: Night run script | 1 h | 0 h | 1 h | Planned | [F-119-T01](#f-119-t01), [F-125-T01](#f-125-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan |
| 🟢 Small | <a id="f-119-t11"></a>F-119-T11 — Template and generator: Handoff note | 0.5 h | 0 h | 0.5 h | Planned | [F-119-T01](#f-119-t01), [F-125-T01](#f-125-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan |
| 🟢 Small | <a id="f-119-t12"></a>F-119-T12 — Behaviour run and release | 1 h | 0 h | 1 h | Planned | [F-119-T02](#f-119-t02), [F-119-T03](#f-119-t03), [F-119-T04](#f-119-t04), [F-119-T05](#f-119-t05), [F-119-T06](#f-119-t06), [F-119-T07](#f-119-t07), [F-119-T08](#f-119-t08), [F-119-T09](#f-119-t09), [F-119-T10](#f-119-t10), [F-119-T11](#f-119-t11) | — | agent-speed | PR #337 plan |
| 🟣 Very large | **Total** | 10.75 h | 0 h (0 of 12 steps recorded) | 10.75 h | 0 of 12 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-119.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-119-T01: PR #337 plan · F-119-T02: PR #337 plan · F-119-T03: PR #337 plan · F-119-T04: PR #337 plan · F-119-T05: PR #337 plan · F-119-T06: PR #337 plan · F-119-T07: PR #337 plan · F-119-T08: PR #337 plan · F-119-T09: PR #337 plan · F-119-T10: PR #337 plan · F-119-T11: PR #337 plan · F-119-T12: PR #337 plan. Plan: [#337](https://github.com/voidbrain/project-harness/pull/337); [#338](https://github.com/voidbrain/project-harness/pull/338); [#339](https://github.com/voidbrain/project-harness/pull/339); [#340](https://github.com/voidbrain/project-harness/pull/340); [#341](https://github.com/voidbrain/project-harness/pull/341); [#342](https://github.com/voidbrain/project-harness/pull/342) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---
## Other changes

Earlier release notes (v2.2.2 – v4.7.0) are archived in [Reconciliation log](archive/reconciliation-2026.md#archived-other-changes-moved-from-backlogmd-on-2026-11-13).

## How to use this file

| Status | Requirements | Next statuses and conditions | Priority cue |
|---|---|---|---|
| **🔴 Open** | Reproducible bug or agreed capability; scope and next action recorded. | - **Investigate** if cause/scope is uncertain<br>- **Implemented** when code is complete<br>- **Blocked** if a named dependency prevents progress<br>- **Closed** if cancelled/superseded, with reason. | Coloured |
| **🟠 Investigate** | Report and unanswered question recorded; next diagnostic identified. | - **Open** when scope/cause is established<br>- **Implemented** when fixed<br>- **Blocked** if evidence/dependency is unavailable<br>- **Closed** if duplicate/not reproducible after documented investigation, with reason. | Coloured |
| **🟡 Implemented** | Code exists; required verification remains pending. | - **Verified** when all acceptance checks pass (automated ones: the merged PR's green CI run)<br>- Open or Investigate if a check fails<br>- **Blocked** if a required check cannot proceed. | Coloured |
| **🟢 Verified** | All acceptance checks passed; date, method and evidence recorded, including human/device checks when required. | - **Closed** when no action remains and resolution is recorded<br>- **Open** or **Investigate** if new evidence invalidates verification. Do not leave completed items here indefinitely. | Coloured |
| **🟣 Blocked** | Specific blocker, affected work/check and resume condition recorded. | - Return to **Open**, **Investigate** or **Implemented** when unblocked<br>- **Verified** only after all checks pass<br>- **Closed** if cancelled/superseded, with reason. | Grey ◻️ |
| **🔵 Closed** | Resolution recorded and item archived. | - **Open** or **Investigate** if reopened by new evidence<br>Retain ID, original Opened date and historical closure record. | Grey ◻️ |

Follow [Backlog rules](BACKLOG-RULES.md) for updating records, reconciling PR/CI evidence, stale-state review, closure/archiving, human dependencies and table validation. Preserve stable IDs and existing user edits.

Each item shows its ID and title, a summary table (status with its colour, priority, effort size, remaining time, Depends on, Unlocks and Procedures and Decisions, 🧑 where the record or one of its ready steps waits on that kind of human action), the human or next action, and Issue / Reproduce / Check. Expand the closed details for next actions, estimate rationale, PR history, dates and verification. Effort, from the remaining agent hours (owner time apart): 🟢 Small ≤1 h · 🟡 Medium ≤4 h · 🔴 Large ≤8 h · 🟣 Very large more; work still estimated in days: 🟢 Small ≤1 day · 🟡 Medium 2–3 days · 🔴 Large ≥4 days. Status and verification evidence describe progress; effort is an estimate of work still required. A `---` line ends every item.
