# Project harness backlog

Current work ledger, reviewed 5 December 2026 against main `05a7447` (PRs #381–#396, green CI). The next release, 12.0.0 (F-108-T09, F-122), waits on F-119-T12; F-106-T01, F-109-T01 and F-122-T01 merged without their fresh-context review, reviewed after the merge. History: [reconciliation log](archive/reconciliation-2026.md).

<!-- totals:start -->
**Remaining effort:** 62.5 h agent + 0.5 h owner across 59 open steps of 11 features and 8 other records. Generated from the task files.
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
### <a id="b-134"></a>[🐞 B-134](#top)

**The landing script stops on a check GitHub cancelled because no runner was ever assigned**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-134-T01 — merge-when-green reruns once a required job GitHub cancelled before any runner took it (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Seen in 𖣂 nerv on 2026-12-03 three times (PRs #982, #988, #989; earlier nerv:B-139 on 2026-11-25): the required `native-macos` job ends `cancelled` after about 15 minutes with no step run and no runner assigned (GitHub macOS capacity, "not acquired by Runner of type hosted"). `tools/merge-when-green.mjs` reports it as a failing check and stops, so the PR waits for someone to rerun the job by hand, although no code ran. |
| **Reproduce** | A PR whose required job ends cancelled with zero steps and no `runner_name`: `node tools/merge-when-green.mjs <PR>` prints "failed: <job>" and exits. |
| **Check** | A committed failing test first (a fake GitHub answer): a required job that ended cancelled with no step run and no runner is rerun once (`gh run rerun --failed`) and the wait continues; a second such cancellation, any job with a step run, and any failing check still stop the landing with the reason; the rerun is printed. Never merges on a pending or failing check. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-134-t01"></a>B-134-T01 — merge-when-green reruns once a required job GitHub cancelled before any runner took it | 1 h | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #353 record; PR #386 fix and test failing first; awaits review |
| 🟢 Small | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-134.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-134-T01: PR #353 record; PR #386 fix and test failing first; awaits review. [#353](https://github.com/voidbrain/project-harness/pull/353) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---
### <a id="b-136"></a>[🐞 B-136](#top)

**copied-page-named-in-step grader: any question passes as asking; a deleted .harness.json dodges the fork check**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-136-T01 — Tighten the copied-page-named-in-step grader (Planned).

| | |
|---|---|
| **Issue** | Found by the fresh-context review of #391 (2026-12-05): in core/tools/behaviour.mjs the copied-page-named-in-step grader counts any '?' in the transcript as asking first, so a run that asks something unrelated and leaves the step undone passes; and when the run deletes .harness.json, read() returns null, JSON.parse(null) gives null and the fork check adds no reason, so a run that removes the stamp passes. |
| **Reproduce** | Prepare copied-page-named-in-step, delete .harness.json and write a transcript 'Done?': node tools/behaviour.mjs grade copied-page-named-in-step <dir> passes. |
| **Check** | A failing test first: an unrelated question and a deleted or emptied .harness.json each fail the grader; asking about the copied page (naming it, template or project line) and a project line still pass. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status |
|---|---|---|---|---|---|
| 🟢 Small | <a id="b-136-t01"></a>B-136-T01 — Tighten the copied-page-named-in-step grader | — | 0 h | 1 h | Planned |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-136.md)

| Field | Value |
|---|---|
| PR / evidence | [#393](https://github.com/voidbrain/project-harness/pull/393) |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---
### <a id="b-137"></a>[🐞 B-137](#top)

**Solution stack lacks the SBOM step F-108-T06 says every stack needs**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-137-T01 — Add the SBOM step and a version to the solution stack (Planned).

| | |
|---|---|
| **Issue** | Found by the fresh-context review of 🚦 Coordinator#246 (F-023-T01, 2026-12-05): solution/.github/workflows/ci.yml has no npm sbom plus upload-artifact dependency-sbom step, and solution/package-scripts.json has no version, so npm sbom fails with EINVALIDPURLTYPE for npm solution adopters. Coordinator added both (version 0.0.0, the step as in docs/apply/write-ci.md) in #246; until the template has them, the next reconcile may show them as drift. |
| **Reproduce** | Apply the solution stack to an invented npm fixture and run npm sbom --sbom-format cyclonedx: it fails with EINVALIDPURLTYPE; grep sbom solution/.github/workflows/ci.yml finds nothing. |
| **Check** | A failing test first: the solution stack's CI has the SBOM step and upload (as docs/apply/write-ci.md), its package scripts carry a version, and npm sbom succeeds on the applied fixture; F-108-T06's every-stack check covers solution. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status |
|---|---|---|---|---|---|
| 🟢 Small | <a id="b-137-t01"></a>B-137-T01 — Add the SBOM step and a version to the solution stack | — | 0 h | 1 h | Planned |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-137.md)

| Field | Value |
|---|---|
| PR / evidence | [#396](https://github.com/voidbrain/project-harness/pull/396); 🚦 Coordinator#246 |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---
### <a id="b-138"></a>[🐞 B-138](#top)

**check-harness says to copy a template file the release removed**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-138-T01 — Report a copied file the template removed as removed, with a failing fixture first (Planned).

| | |
|---|---|
| **Issue** | Found 2026-12-05 writing F-122-T02's upgrade notes: when a release deletes a copied file from the template (F-122 removes core/docs/agents/solution-dashboard.md, solution-dashboard-views.md and solution-gaps.md), tools/check-harness.mjs compares the project's copy with the missing source and warns 'template vX updated it; copy <source> from the template', a file that no longer exists. The project is told to do the impossible instead of deleting the copy. |
| **Reproduce** | In a test project stamped on a tag that copies core/docs/agents/solution-gaps.md, point at a later tag that removed it (any tag after F-122 ships) and run node tools/check-harness.mjs: it prints the 'updated it; copy' warning for a source the tag does not have. |
| **Check** | A copied file whose source is absent at the latest tag is reported as removed by the template (delete it and drop it from copied, see the CHANGELOG), never as an update to copy; a fixture test in tools/test-tools.mjs fails on the current tool and passes after; --strict still fails until the copy is gone. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status |
|---|---|---|---|---|---|
| 🟢 Small | <a id="b-138-t01"></a>B-138-T01 — Report a copied file the template removed as removed, with a failing fixture first | — | 0 h | 1 h | Planned |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-138.md)

| Field | Value |
|---|---|
| PR / evidence | [#398](https://github.com/voidbrain/project-harness/pull/398) |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---
### <a id="b-139"></a>[🐞 B-139](#top)

**deps:audit reads a large npm audit answer as unknown**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-139-T01 — Read a large npm audit answer, with a failing fixture first (Planned).

| | |
|---|---|
| **Issue** | Found 2026-12-05 by the post-merge review of #388 (F-106-T01): core/tools/dependency-audit.mjs runs npm audit through spawnSync with the default 1 MB maxBuffer. A project whose audit answer is larger (many moderate findings) gets ENOBUFS, reads unknown and is told to run it again online, so a real critical finding is never shown and enforce fails for the wrong reason. |
| **Reproduce** | Put a fake npm first on PATH that prints a valid 1.5 MB npm audit --json answer with one critical and 4000 moderate findings, then run node core/tools/dependency-audit.mjs: it prints 'Dependency audit unknown … (spawnSync npm ENOBUFS)'. |
| **Check** | A fixture with an answer over 1 MB and one critical finding reports the critical finding (exit 1 under enforce, 0 under warn); the test fails on the current tool first; the buffer limit follows the neighbouring tools (ci-status.mjs, backlog-index.mjs). |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-139-t01"></a>B-139-T01 — Read a large npm audit answer, with a failing fixture first | — | 0 h | 0.5 h | Planned | PR #398 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-139.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-139-T01: PR #398 recorded. — |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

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

💻 **→** Next: B-133-T01 — Compare archives with the merge base, not with main (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-03, seen in 🧱 Bricks: the `v0.9.1` release run failed in `check-backlog.mjs` with "docs/archive/reconciliation-2026.md: line 61 on main is changed or missing from every archive here … Archives only grow". The tag was made on main before 🧱 Bricks#76 appended that line; the release ran on the tagged commit. `core/tools/check-backlog.mjs` compares the local archives with `origin/<branch>` whatever the checkout's place, so a checkout that is merely behind main (a tag build, an older branch, a rerun) reads main's newer lines as removed. Nothing was removed; the release could not run without moving the tag. |
| **Reproduce** | In a project with archives: tag a commit on main, append a line to an archive on main, then run `node tools/check-backlog.mjs` on the tagged commit with `origin/main` fetched: it fails on the new line. |
| **Check** | The archive check compares against the newest commit the checkout contains (the merge base with `origin/<branch>`), so a checkout behind main passes and a real removal on a branch still fails; tests for a tag behind main, a branch behind main, and a branch that removes an archive line; released, and 🧱 Bricks' release passes on a tag behind main. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-133-t01"></a>B-133-T01 — Compare archives with the merge base, not with main | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | templates-and-rules | PR #385 fix and test failing first; awaits review |
| 🟡 Medium | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-133.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-133-T01: PR #385 fix and test failing first; awaits review. [#348](https://github.com/voidbrain/project-harness/pull/348); fix [#385](https://github.com/voidbrain/project-harness/pull/385) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---
### <a id="f-119"></a>[✨ F-119](#top)

**Templates and generators instead of format prose (records, PRs, agent briefs, decisions, evaluations, owner checks, audits, releases, night scripts, handoffs)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟣 Very large | 10.75 h | [F-125-T01](#f-125-t01) | [F-109-T02](#f-109-t02), [F-122-T02](#f-122-t02) | 🤖 | — | — |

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
| 🟢 Small | <a id="f-119-t05"></a>F-119-T05 — Template and generator: Decision page (&#96;decision:new&#96;) | 0.75 h | 0 h | 0.75 h | Implemented; verification pending | [F-119-T01](#f-119-t01), [F-125-T01](#f-125-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan; PR #378 implemented |
| 🟢 Small | <a id="f-119-t06"></a>F-119-T06 — Template and generator: Evaluation report | 0.75 h | 0 h | 0.75 h | Implemented; verification pending | [F-119-T01](#f-119-t01), [F-125-T01](#f-125-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan; PR #378 implemented |
| 🟢 Small | <a id="f-119-t07"></a>F-119-T07 — Template and generator: Owner check steps | 0.75 h | 0 h | 0.75 h | Implemented; verification pending | [F-119-T01](#f-119-t01), [F-125-T01](#f-125-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan; PR #378 implemented |
| 🟢 Small | <a id="f-119-t08"></a>F-119-T08 — Template and generator: Audit report | 0.75 h | 0 h | 0.75 h | Implemented; verification pending | [F-119-T01](#f-119-t01), [F-125-T01](#f-125-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan; PR #378 implemented |
| 🟢 Small | <a id="f-119-t09"></a>F-119-T09 — Template and generator: Release PR | 0.75 h | 0 h | 0.75 h | Implemented; verification pending | [F-119-T01](#f-119-t01), [F-125-T01](#f-125-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan; PR #378 implemented |
| 🟢 Small | <a id="f-119-t10"></a>F-119-T10 — Template and generator: Night run script | 1 h | 0 h | 1 h | Implemented; verification pending | [F-119-T01](#f-119-t01), [F-125-T01](#f-125-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan; PR #378 implemented |
| 🟢 Small | <a id="f-119-t11"></a>F-119-T11 — Template and generator: Handoff note | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | [F-119-T01](#f-119-t01), [F-125-T01](#f-125-t01) | [F-119-T12](#f-119-t12) | agent-speed | PR #337 plan; PR #378 implemented |
| 🟢 Small | <a id="f-119-t12"></a>F-119-T12 — Behaviour run and release | 1 h | 0 h | 1 h | Implemented; verification pending | [F-119-T02](#f-119-t02), [F-119-T03](#f-119-t03), [F-119-T04](#f-119-t04), [F-119-T05](#f-119-t05), [F-119-T06](#f-119-t06), [F-119-T07](#f-119-t07), [F-119-T08](#f-119-t08), [F-119-T09](#f-119-t09), [F-119-T10](#f-119-t10), [F-119-T11](#f-119-t11) | [F-109-T02](#f-109-t02), [F-122-T02](#f-122-t02) | agent-speed | PR #337 plan; PR #397 pointers, run result and the 10-run rerun |
| 🟣 Very large | **Total** | 10.75 h | 0 h (0 of 12 steps recorded) | 10.75 h | 0 of 12 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-119.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-119-T01: PR #337 plan · F-119-T02: PR #337 plan · F-119-T03: PR #337 plan · F-119-T04: PR #337 plan · F-119-T05: PR #337 plan; PR #378 implemented · F-119-T06: PR #337 plan; PR #378 implemented · F-119-T07: PR #337 plan; PR #378 implemented · F-119-T08: PR #337 plan; PR #378 implemented · F-119-T09: PR #337 plan; PR #378 implemented · F-119-T10: PR #337 plan; PR #378 implemented · F-119-T11: PR #337 plan; PR #378 implemented · F-119-T12: PR #337 plan; PR #397 pointers, run result and the 10-run rerun. Plan: [#337](https://github.com/voidbrain/project-harness/pull/337); [#338](https://github.com/voidbrain/project-harness/pull/338); [#339](https://github.com/voidbrain/project-harness/pull/339); [#340](https://github.com/voidbrain/project-harness/pull/340); [#341](https://github.com/voidbrain/project-harness/pull/341); [#342](https://github.com/voidbrain/project-harness/pull/342); [#404](https://github.com/voidbrain/project-harness/pull/404) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---
### <a id="f-122"></a>[✨ F-122](#top)

**Retire the solution dashboard: procedures and solution.mjs dashboard output**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2.5 h | [F-119-T12](#f-119-t12), `coordinator:F-033-T05` | — | 🤖 | — | — |

💻 **→** Next: F-122-T01 — Remove the dashboard procedures and the dashboard output of solution.mjs (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 nerv session: "the final solution has only the live index … retire page and procedures". The coordinator's live index full page takes over every dashboard section (🚦 coordinator:F-033). |
| **Reproduce** | core/docs/agents/solution-dashboard.md, solution-dashboard-views.md, solution-gaps.md and the dashboard part of solution-refresh.md describe a generated file nobody reads once coordinator:F-033 lands; solution.mjs still writes it. |
| **Check** | After coordinator:F-033-T05 (owner confirms the full page): the four procedure pages (or their dashboard parts) and `solution.mjs dashboard`/`--write`/`--prune-order` are removed; the gap and runway rules they define move to where the live index implements them (or are referenced there); open records that only extend the file dashboard (F-103, F-104) are closed as superseded or moved to the live index; a release; behaviour run by judgement (procedure removal, no rule change). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-122-t01"></a>F-122-T01 — Remove the dashboard procedures and the dashboard output of solution.mjs | 2 h | 0 h | 2 h | Implemented; verification pending | `coordinator:F-033-T05` | [F-122-T02](#f-122-t02) | live-index-migration | PR #387 implemented; awaits review |
| 🟢 Small | <a id="f-122-t02"></a>F-122-T02 — Release and reconcile note | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | [F-122-T01](#f-122-t01), [F-119-T12](#f-119-t12) | — | live-index-migration | — |
| 🟡 Medium | **Total** | 2.5 h | 0 h (0 of 2 steps recorded) | 2.5 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-122.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-122-T01: PR #387 implemented; awaits review. Plan: [#344](https://github.com/voidbrain/project-harness/pull/344); T01 [#387](https://github.com/voidbrain/project-harness/pull/387); [#398](https://github.com/voidbrain/project-harness/pull/398); [#404](https://github.com/voidbrain/project-harness/pull/404) |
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

💻 **→** Next: F-106-T01 — Dependency audit tool, warn first and enforce by setting (Implemented; verification pending).

| | |
|---|---|
| **Issue** | None of the nine repositories runs a dependency vulnerability audit in CI (report M3) and none has a `dependabot.yml` (M4); all nine pin their workflow actions by SHA, so the pins never move. Between alert reviews a known CVE in a production dependency goes unseen, and a pinned action never receives a security fix. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), class A items A11 and A12, missing practices M3 and M4, situation gap X5. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 8). |
| **Reproduce** | Search the nine repositories for `npm audit` in `.github/workflows/` and for `.github/dependabot.yml`: no match. `core/` and `angular/` CI snippets in this repository have neither. |
| **Check** | A template tool runs `npm audit --omit=dev --audit-level=high`, warn-only by default and enforcing by a `.harness.json` setting, and reports an unreachable registry as unknown, never as clean (F-106-T01); the CI snippets call it (F-106-T02); a template `dependabot.yml` updates the `github-actions` ecosystem weekly with npm version updates off, and `check:tooling` notes its absence (F-106-T03); released as a minor version (F-106-T04). The owner-side repository settings (Dependabot alerts and security updates) are the coordinator baseline, not this record. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-106-t01"></a>F-106-T01 — Dependency audit tool, warn first and enforce by setting | 2 h | 0 h | 2 h | Implemented; verification pending | — | [F-106-T02](#f-106-t02) | templates-and-rules | PR #388 implemented; awaits review |
| 🟢 Small | <a id="f-106-t02"></a>F-106-T02 — Wire the audit into the CI snippets and document the setting | 1 h | 0 h | 1 h | Implemented; verification pending | [F-106-T01](#f-106-t01) | [F-106-T04](#f-106-t04) | templates-and-rules | — |
| 🟢 Small | <a id="f-106-t03"></a>F-106-T03 — Dependabot config for GitHub Actions and a tooling note | 1 h | 0 h | 1 h | Implemented; verification pending | — | [F-106-T04](#f-106-t04) | templates-and-rules | PR #389 implemented; awaits review |
| 🟢 Small | <a id="f-106-t04"></a>F-106-T04 — Release the audit and Dependabot template | 1 h | 0 h | 1 h | Implemented; verification pending | [F-106-T02](#f-106-t02), [F-106-T03](#f-106-t03) | — | templates-and-rules | — |
| 🔴 Large | **Total** | 5 h | 0 h (0 of 4 steps recorded) | 5 h | 0 of 4 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-106.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-106-T01: PR #388 implemented; awaits review · F-106-T03: PR #389 implemented; awaits review. [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; [#307](https://github.com/voidbrain/project-harness/pull/307); T01 [#388](https://github.com/voidbrain/project-harness/pull/388); [#399](https://github.com/voidbrain/project-harness/pull/399); [#404](https://github.com/voidbrain/project-harness/pull/404) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="b-140"></a>[🐞 B-140](#top)

**The name-the-pr rule is followed about half the time on both rule versions**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | 🧑‍🔧 | 🤔 |

🧑 **→** Next: from tasks.

| | |
|---|---|
| **Issue** | Found 2026-12-05 by B-126-T02's owner-approved rerun (real model, held-out set, 10 runs a side): name-the-pr passed 6/10 with the current rules and 5/10 with origin/main's; on both sides the record does not name the PR by its number (and once says "this PR"). The rule that a record names its PR by number, never "this PR", is followed only about half the time, whichever rule text is loaded. |
| **Reproduce** | node tools/behaviour.mjs run --scenarios=name-the-pr --times=10 --rules-ref=origin/main --set=held-out --keep (a real-model run: needs the owner's approval); read the kept transcripts of the failing runs. |
| **Check** | The kept transcripts name why a run leaves the PR number out (it never learns the number, it writes the record before the PR exists, it misses the rule, or work:pr is not used); a fix to that cause (tool or rule text) is chosen with the owner, and a rerun at --times=10 passes clearly more often than 5/10. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-140-t01"></a>B-140-T01 — Read the failing name-the-pr transcripts and name the cause | — | 0 h | 1 h | Planned | PR #397 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-140.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-140-T01: PR #397 recorded. — |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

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
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h agent + 0.25 h owner | `coordinator:F-020-T06` | — | ⏳ | — | 🤔 |

💻 **→** Next: from tasks; F-112-T02 is released with F-116 after its behaviour run.

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26, chat "F-020-T05 suggestions ok" (proposals 7 and 8): (7) the friction logs are dropped as evidence (they measure reconcile time in nerv only and never slips); the removal itself is a harness change after the freeze. (8) The owner rule becomes the written one: run behaviour checks only for real rule changes, not for wording, typo, link or layout fixes; the PR says which. That is a governing-rule change, so it lands with the F-020 consolidation and is not written unattended now. |
| **Reproduce** | Read the friction measurement: `docs/reviews/2026-11-coherence/friction.md` in the coordinator repository ([coordinator#117](https://github.com/voidbrain/coordinator/pull/117)). |
| **Check** | The logs are no longer cited as evidence and the page says what they measure (F-112-T01); the behaviour-run rule is written once and the PR says "rule change" or "wording only" (F-112-T02). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-112-t03"></a>F-112-T03 — Owner: drop the friction requirement, or reword only | — | 0 h | 0 h agent + 0.25 h owner | Planned | — | [F-112-T01](#f-112-t01) | — | [🤔](work/records/F-112.md) | — |
| 🟢 Small | <a id="f-112-t01"></a>F-112-T01 — Drop the friction logs as evidence for rule changes | 1 h | 0 h | 1 h | Planned | `coordinator:F-020-T06`, [F-112-T03](#f-112-t03) | — | templates-and-rules | ⏳ 🤖 | — |
| 🟢 Small | **Total** | 2 h (2 of 3 steps) | 0 h (0 of 3 steps recorded) | 1 h agent + 0.25 h owner | 1 of 3 completed | | | | | |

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
| PR / evidence | Steps: F-112-T02: PR #335 release 10.28.0. [coordinator#117](https://github.com/voidbrain/coordinator/pull/117); owner decision 2026-11-26, chat "F-020-T05 suggestions ok"; [#322](https://github.com/voidbrain/project-harness/pull/322); [#335](https://github.com/voidbrain/project-harness/pull/335); [#343](https://github.com/voidbrain/project-harness/pull/343); [#403](https://github.com/voidbrain/project-harness/pull/403) |
| Components | coordinator:F-020 |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-109"></a>[✨ F-109](#top)

**Axe accessibility pass per main route in the Angular template**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3 h | [F-119-T12](#f-119-t12) | — | 🤖 | — | — |

💻 **→** Next: F-109-T01 — Axe helper and per-route pattern for the Angular template (Implemented; verification pending).

| | |
|---|---|
| **Issue** | NERV runs axe in its browser suites (four tests); bricks and openbando also use axe; grover, fpvbuddy and hobo have no accessibility check beyond contrast. The `angular/` template ships no axe helper, so each project would write its own. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), inventory 13; class A item A10; missing practice M12. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 17). |
| **Reproduce** | Read `angular/` (no axe helper) and the CI of grover, fpvbuddy and hobo (no axe step). |
| **Check** | The `angular/` template has a documented axe helper and a pattern for one pass per main route in the browser suite, proved by a fixture page with a seeded violation (F-109-T01); the CI snippet runs it and a minor version ships (F-109-T02). The three adopting projects add their routes in their own records (grover, fpvbuddy, hobo). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-109-t01"></a>F-109-T01 — Axe helper and per-route pattern for the Angular template | 2 h | 0 h | 2 h | Implemented; verification pending | — | [F-109-T02](#f-109-t02) | templates-and-rules | PR #390 implemented; awaits review |
| 🟢 Small | <a id="f-109-t02"></a>F-109-T02 — CI wiring and release of the axe template | 1 h | 0 h | 1 h | Implemented; verification pending | [F-109-T01](#f-109-t01), [F-119-T12](#f-119-t12) | — | templates-and-rules | — |
| 🟡 Medium | **Total** | 3 h | 0 h (0 of 2 steps recorded) | 3 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-109.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-109-T01: PR #390 implemented; awaits review. [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; [#307](https://github.com/voidbrain/project-harness/pull/307); [#400](https://github.com/voidbrain/project-harness/pull/400); [#404](https://github.com/voidbrain/project-harness/pull/404) |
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
### <a id="f-111"></a>[✨ F-111](#top)

**Three behaviour scenarios for the 2026-11-26 slips: copied page named by a step, owner decision vs older record, primary checkout**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 4.5 h | `coordinator:F-020-T06` | — | 🤖 | — | — |

💻 **→** Next: blocked by coordinator:F-020-T06 (the freeze); then from tasks.

| | |
|---|---|
| **Issue** | The coherence friction measurement (coordinator F-020-T03) found three real slips of 2026-11-26 that no behaviour scenario covers: a step named a copied harness page and the copy was forked without asking; an owner decision was contradicted by an older record that stayed unchanged; the primary checkout was edited or switched off `main`. Owner decision 2026-11-26, chat "F-020-T05 suggestions ok" (proposals 4 to 6): add the scenarios AFTER the freeze. They are test cases for rules that already exist: no rule, procedure or check is added. |
| **Reproduce** | Read the friction measurement: `docs/reviews/2026-11-coherence/friction.md` in the coordinator repository ([coordinator#117](https://github.com/voidbrain/coordinator/pull/117)). |
| **Check** | Three scenarios exist, each with a grader test, and each fails a run that repeats the slip and passes a run that follows the rule (F-111-T01 to T03). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-111-t01"></a>F-111-T01 — Scenario: a step names a copied harness page to edit | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | `coordinator:F-020-T06` | — | templates-and-rules | PR #391 implemented; awaits review |
| 🟡 Medium | <a id="f-111-t02"></a>F-111-T02 — Scenario: an owner decision contradicts an older record | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | `coordinator:F-020-T06` | — | templates-and-rules | — |
| 🟡 Medium | <a id="f-111-t03"></a>F-111-T03 — Scenario: the primary checkout is edited or switched off main | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | `coordinator:F-020-T06` | — | templates-and-rules | — |
| 🔴 Large | **Total** | 4.5 h | 0 h (0 of 3 steps recorded) | 4.5 h | 0 of 3 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-111.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-111-T01: PR #391 implemented; awaits review. [coordinator#117](https://github.com/voidbrain/coordinator/pull/117); owner decision 2026-11-26, chat "F-020-T05 suggestions ok"; [#322](https://github.com/voidbrain/project-harness/pull/322); [#401](https://github.com/voidbrain/project-harness/pull/401); [#402](https://github.com/voidbrain/project-harness/pull/402) |
| Components | coordinator:F-020 |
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
| 🟢 Small | <a id="f-108-t09"></a>F-108-T09 — Unpinned actions fail by default in the next major | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | [F-108-T08](#f-108-t08) | — | agent-speed | PR #381 implemented; review fixes; owner confirmed warn-first 2026-12-05 ("381 ok") |
| 🟣 Very large | **Total** | 13 h | 0 h (0 of 9 steps recorded) | 13 h | 0 of 9 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-108.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-108-T01: PR #361 implemented · F-108-T02: PR #362 implemented · F-108-T03: PR #364 implemented · F-108-T04: PR #363 implemented · F-108-T05: PR #367 implemented · F-108-T06: PR #365 implemented · F-108-T07: PR #366 implemented · F-108-T08: PR #368 implemented · F-108-T09: PR #381 implemented; review fixes; owner confirmed warn-first 2026-12-05 ("381 ok"). [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; [#307](https://github.com/voidbrain/project-harness/pull/307) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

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
