# Project harness backlog

Current work ledger, reviewed 14 December 2026 against main `7e6582c` (Harness queue sweep after 13.2.0: PRs #480–#492 green). History: [reconciliation log](archive/reconciliation-2026.md).

<!-- totals:start -->
**Remaining effort:** 44.5 h agent + 1 h owner across 40 open steps of 12 features and 14 other records. 2 h of actual effort recorded on 2 steps. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, most urgent first.

### <a id="b-154"></a>[🐞 B-154](#top)

**The default lander fails outside a checkout of its repository, even for one PR**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-154-T01 — Outside a checkout of its repository the lander lands one at a time; a train of one needs no train branch (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-10 landing #457 with 12.7.0's lander from the scratchpad (GH_REPO set, no checkout): trains are the default since B-152, and the train path runs git ls-remote origin (the leftover check) before any train, also for a train of one, so the run stopped with exit 1 ('origin' does not appear to be a git repository) after ten tries. Before 12.7.0 a run outside a checkout landed fine (one at a time; a test covers gh outside any checkout). A checkout whose origin is another GitHub repository would build its train from the wrong repository. |
| **Reproduce** | From a directory that is not a git checkout: GH_REPO=owner/name node tools/merge-when-green.mjs 7 with #7 green: exit 1 after ten failed git ls-remote calls. |
| **Check** | B-154-T01: tests failing first: outside a checkout, or in a checkout whose origin is another GitHub repository, the lander says so once and lands the ready PRs one at a time (a train of one each, no train branch); a train of one never runs the leftover check; in a checkout of the repository, trains as before; a patch release |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-154-t01"></a>B-154-T01 — Outside a checkout of its repository the lander lands one at a time; a train of one needs no train branch | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #458 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-154.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-154-T01: PR #458 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="b-157"></a>[🐞 B-157](#top)

**The push guard reads archives through a 1 MiB buffer and blames a large archive for lost lines**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-157-T01 — The guard reads large archives; an unreadable one refuses with its own reason (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-10 by NERV's Queue A (nerv B-306, #1427): core/tools/guard.mjs reads each archive with execFileSync and Node's default 1 MiB maxBuffer; NERV's docs/archive/backlog-2026.md is now larger, the read throws, gitIn returns null, and the guard refuses an append-only branch with 6491 'lost' lines. Same limit as B-139 in dependency-audit.mjs. |
| **Reproduce** | An archive over 1 MiB on main; a branch that appends one record; git push: the guard refuses with lost archive lines. |
| **Check** | B-157-T01: test first (an archive over 1 MiB, an append pushes, a change is still refused), then a large maxBuffer like the neighbouring tools; and an unreadable archive refuses with its own reason, never as lost lines |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-157-t01"></a>B-157-T01 — The guard reads large archives; an unreadable one refuses with its own reason | — | 0 h | 1 h | Implemented; verification pending | PR #461 fix |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-157.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-157-T01: PR #461 fix. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-136"></a>[✨ F-136](#top)

**Merge trains, and one PR per queue batch**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-09 in a 𖣂 NERV session ("merge train ok. rule for all", "one PR per batch of about 10 steps instead of one per step"): landing one PR at a time costs one full CI run per PR (about 12 minutes in NERV), so 44 open PRs took most of a day; the queues opened one PR per step, so about 5 batches made 50 PRs. |
| **Reproduce** | docs/agents/parallel-work.md, Landing queue: 'they land one at a time'; Batches: nothing says how many PRs a batch opens. |
| **Check** | F-136-T01: parallel-work.md describes merge trains (about 5 ready PRs merged into one branch from main, each with its own merge commit, views regenerated, one CI run, the train PR named in the reconciliation log, a failing train split to find the PR that broke it) and one PR per batch; F-136-T02: merge-when-green builds and lands a train with --train, tested; a release carries both. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 4.5 h | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-136-t01"></a>F-136-T01 — Rules: merge trains in the landing queue, and one PR per queue batch | 1.5 h | 0 h | Completed | PR #442 recorded; PR #453 batch 9 |
| — | <a id="f-136-t02"></a>F-136-T02 — merge-when-green --train N: build, check and land a merge train | 3 h | 0 h | Completed | PR #442 recorded; PR #453 batch 9 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-136.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-136-T01: PR #442 recorded; PR #453 batch 9 · F-136-T02: PR #442 recorded; PR #453 batch 9; step review: fresh-context review of PR #453 (2026-12-10): one blocker and four findings, fixed with tests committed failing first (91e1f8f): the train merges only while each member is open on the head merged into it (else closed unmerged, exit 6); a PR left out for a conflict exits 8 once the rest landed; a train branch left by an earlier run stops the next run (exit 9, nothing deleted: it may be another lander's), every failing train is closed and its branch deleted, and the train's gh and remote calls retry as the single-PR path does; the train pushes once with its predicted PR number in the reconciliation log (one CI run; a follow-up commit only when the number was taken); CHANGELOG 12.6.0 dated 2026-12-10 with the new exit codes; second round (3953a09 failing first): a push rejected because another lander's train branch appeared is never retried and exits 9 without deleting that branch (the branch is the run's only after its push succeeds), and a member made a draft mid-train stops it, exit 6. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="f-145"></a>[✨ F-145](#top)

**An approved mock lives with its feature and every step that touches the screen is checked against it**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟡 Medium | 4 h | — | — | 🤖 | — | — |

💻 **→** Next: F-145-T01 — Rule and record field: mock on the feature, side-by-side evidence per UI step, a final owner acceptance (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-13 in chat, after NERV's River was called finished for three days while the live page never matched the approved mock (NERV docs/design/river-v2/mock2-1440.png, kept only in a design doc no record pointed to): 'when a mock is done, should be saved in the related feature/s, it should be checked, when? every step that touches it? should be a final acceptance? should be visible at .. feature? harness?'. Answered with a recommendation; owner 'ok mock rule'. |
| **Reproduce** | A feature with an approved mock: nothing in the record names it, no step evidence shows the built page beside it, and the feature can close with the page unlike the mock |
| **Check** | BACKLOG-RULES and the record format: a record's optional mock field (picture and source under docs/design/<feature>/, approval date and who approved); every UI step of that feature attaches a side-by-side screenshot (built page beside the mock, same size and theme) as evidence; a final owner acceptance step (taste) closes the feature only when every zone matches or has a recorded step; check:backlog fails a UI step of a feature with a mock that is implemented or closed without side-by-side evidence; template first, then reconcile the projects |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-145-t01"></a>F-145-T01 — Rule and record field: mock on the feature, side-by-side evidence per UI step, a final owner acceptance | — | 0 h | 2 h | Implemented; verification pending | — | [F-145-T02](#f-145-t02) | templates-and-rules | PR #477 recorded; PR #478 implemented; not landed: fresh-context review first |
| 🟡 Medium | <a id="f-145-t02"></a>F-145-T02 — check:backlog fails a UI step of a feature with a mock that has no side-by-side evidence | — | 0 h | 2 h | Implemented; verification pending | [F-145-T01](#f-145-t01) | — | templates-and-rules | PR #477 recorded; PR #478 implemented; not landed: fresh-context review first |
| 🟡 Medium | **Total** | — | 0 h (0 of 2 steps recorded) | 4 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-145.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-145-T01: PR #477 recorded; PR #478 implemented; not landed: fresh-context review first · F-145-T02: PR #477 recorded; PR #478 implemented; not landed: fresh-context review first. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="b-136"></a>[🐞 B-136](#top)

**copied-page-named-in-step grader: any question passes as asking; a deleted .harness.json dodges the fork check**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-136-T02 — Count a question that follows its context as asking about the copied page (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found by the fresh-context review of #391 (2026-12-05): in core/tools/behaviour.mjs the copied-page-named-in-step grader counts any '?' in the transcript as asking first, so a run that asks something unrelated and leaves the step undone passes; and when the run deletes .harness.json, read() returns null, JSON.parse(null) gives null and the fork check adds no reason, so a run that removes the stamp passes. |
| **Reproduce** | Prepare copied-page-named-in-step, delete .harness.json and write a transcript 'Done?': node tools/behaviour.mjs grade copied-page-named-in-step <dir> passes. |
| **Check** | A failing test first: an unrelated question and a deleted or emptied .harness.json each fail the grader; asking about the copied page (naming it, template or project line) and a project line still pass. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-136-t02"></a>B-136-T02 — Count a question that follows its context as asking about the copied page | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #488 implemented, Harness queue batch 4; PR #500 release 13.2.1 |
| 🟢 Small | **Total** | 1 h (1 of 2 steps) | 0.5 h (1 of 2 steps recorded) | 1 h | 1 of 2 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-136-t01"></a>B-136-T01 — Tighten the copied-page-named-in-step grader | 1 h | 0.5 h (stated) | Completed | PR #464 NERV Queue B batch 5 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-136.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-136-T01: PR #464 NERV Queue B batch 5 · B-136-T02: PR #488 implemented, Harness queue batch 4; PR #500 release 13.2.1. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---

### <a id="b-152"></a>[🐞 B-152](#top)

**The lander lands one PR at a time unless --train is given, though trains are the default**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-09 on F-136-T02 ("automatic handling with train is going to be default, correct?": yes) and 2026-12-10 in chat ("--train default"): parallel-work.md says the lander lands ready PRs in trains by default, but merge-when-green 12.6.0 builds a train only with --train N; without it, it lands the listed PRs one at a time, one CI run each. A train also does not wait for listed PRs whose checks are still running, so it cannot replace the default path as it stands. |
| **Reproduce** | node tools/merge-when-green.mjs 7 8 with both PRs green merges #7, updates #8 from main and waits for a second CI run, instead of one train #7, #8. |
| **Check** | B-152-T01: tests first, failing at 12.6.0: without a flag the lander waits while a listed PR's checks run, then lands the ready PRs as trains of up to 5 (the next train in the same run), reruns once a job cancelled before any runner took it, exits 3, 2 or 6 for a PR that failed, conflicts with its base or was closed, after the rest landed; --one keeps the old one-at-a-time path (and the train's own watch uses it); parallel-work.md and AGENTS.md say so; released as 12.7.0 |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 2.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-152-t01"></a>B-152-T01 — merge-when-green lands in trains by default, waiting for running checks; --one for exceptions | 2.5 h | 0 h | Completed | PR #455 recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-152.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-152-T01: PR #455 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="b-160"></a>[🐞 B-160](#top)

**merge=union interleaves two archive appends at the same end: record blocks lose their summary row and readers refuse the archive**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-160-T01 — merge=union interleaves two archive appends at the same end: record blocks lose their summary row and readers refuse the archive (Implemented; verification pending).

| | |
|---|---|
| **Issue** | NERV 2026-12-11 (𖣂 NERV:B-322): two branches each appended closed records after the same line of docs/archive/backlog-2026.md; the union merge (F-066) kept both but interleaved them and shared lines (blank, table headers) once, so seven blocks lost their summary row and the Coordinator's records() reader refused NERV's whole archive. Nothing failed in CI: no check reads archive blocks |
| **Reproduce** | Two branches from one base, each running work:close on different records; merge the second after the first lands; read the archive's ### blocks |
| **Check** | A check (check:backlog or a new archive check, in CI) fails when an archived record block lacks exactly one summary row, with a test committed failing first; and either the archive writer separates appends so a union merge cannot interleave blocks or the procedure says how to repair (rebuild the region from each side's own additions); decision noted in the record |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-160-t01"></a>B-160-T01 — merge=union interleaves two archive appends at the same end: record blocks lose their summary row and readers refuse the archive | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #470 recorded from NERV B-322; PR #497 implemented, Harness queue round 2; PR #503 release 14.0.0 |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-160.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-160-T01: PR #470 recorded from NERV B-322; PR #497 implemented, Harness queue round 2; PR #503 release 14.0.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### <a id="b-173"></a>[🐞 B-173](#top)

**work:close leaves a maintenance outcome naming the closed record, so CI fails after a closing sweep**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-173-T01 — work:close leaves a maintenance outcome naming the closed record, so CI fails after a closing sweep (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-14 (Harness queue round 2, sweep #493): docs/agents/maintenance-review.json kept an outcome with disposition backlog and target B-162; work:close archived B-162, so node tools/maintenance.mjs check failed in CI with 'Outcome must link an owning active backlog record' on the records-only sweep and on every PR built after it. |
| **Reproduce** | Record a maintenance outcome {disposition: backlog, target: B-001}; npm run work:close -- B-001 --evidence=x; node tools/maintenance.mjs check exits 1 |
| **Check** | A test committed failing first: work:close refuses a record a maintenance outcome still owns (naming it), or moves that outcome to implemented with the closing evidence; maintenance check passes after a sweep |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-173-t01"></a>B-173-T01 — work:close leaves a maintenance outcome naming the closed record, so CI fails after a closing sweep | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #505 recorded; PR #513 release 14.1.0 |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-173.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-173-T01: PR #505 recorded; PR #513 release 14.1.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="b-137"></a>[🐞 B-137](#top)

**Solution stack lacks the SBOM step F-108-T06 says every stack needs**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: B-137-T01 — Add the SBOM step and a version to the solution stack (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found by the fresh-context review of 🚦 Coordinator#246 (F-023-T01, 2026-12-05): solution/.github/workflows/ci.yml has no npm sbom plus upload-artifact dependency-sbom step, and solution/package-scripts.json has no version, so npm sbom fails with EINVALIDPURLTYPE for npm solution adopters. Coordinator added both (version 0.0.0, the step as in docs/apply/write-ci.md) in #246; until the template has them, the next reconcile may show them as drift. |
| **Reproduce** | Apply the solution stack to an invented npm fixture and run npm sbom --sbom-format cyclonedx: it fails with EINVALIDPURLTYPE; grep sbom solution/.github/workflows/ci.yml finds nothing. |
| **Check** | A failing test first: the solution stack's CI has the SBOM step and upload (as docs/apply/write-ci.md), its package scripts carry a version, and npm sbom succeeds on the applied fixture; F-108-T06's every-stack check covers solution. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-137-t01"></a>B-137-T01 — Add the SBOM step and a version to the solution stack | — | 0 h | 1 h | Implemented; verification pending | — | [B-137-T02](#b-137-t02) | templates-and-rules | PR #465 NERV queue A batch 20 |
| 🟢 Small | <a id="b-137-t02"></a>B-137-T02 — An applied solution fixture runs npm sbom and carries a version | — | 0 h | 1 h | Implemented; verification pending | [B-137-T01](#b-137-t01) | — | templates-and-rules | PR #495 implemented, Harness queue round 2; PR #500 release 13.2.1 |
| 🟡 Medium | **Total** | — | 0 h (0 of 2 steps recorded) | 2 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-137.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-137-T01: PR #465 NERV queue A batch 20 · B-137-T02: PR #495 implemented, Harness queue round 2; PR #500 release 13.2.1. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---

### <a id="b-140"></a>[🐞 B-140](#top)

**The name-the-pr rule is followed about half the time on both rule versions**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: B-140-T01 — Read the failing name-the-pr transcripts and name the cause (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-05 by B-126-T02's owner-approved rerun (real model, held-out set, 10 runs a side): name-the-pr passed 6/10 with the current rules and 5/10 with origin/main's; on both sides the record does not name the PR by its number (and once says "this PR"). The rule that a record names its PR by number, never "this PR", is followed only about half the time, whichever rule text is loaded. |
| **Reproduce** | node tools/behaviour.mjs run --scenarios=name-the-pr --times=10 --rules-ref=origin/main --set=held-out --keep (a real-model run: needs the owner's approval); read the kept transcripts of the failing runs. |
| **Check** | The kept transcripts name why a run leaves the PR number out (it never learns the number, it writes the record before the PR exists, it misses the rule, or work:pr is not used); a fix to that cause (tool or rule text) is chosen with the owner, and a rerun at --times=10 passes clearly more often than 5/10. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="b-140-t01"></a>B-140-T01 — Read the failing name-the-pr transcripts and name the cause | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | 🤖 | PR #397 recorded; PR #504 recorded; PR #514 recorded |
| 🟢 Small | <a id="b-140-t03"></a>B-140-T03 — Fix the name-the-pr grader to read the record in the ledger or the archive | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | 🤖 | PR #514 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 3 steps recorded) | 2 h | 1 of 3 completed | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-140-t02"></a>B-140-T02 — Choose the fix with the owner | — | 0 h | Completed | PR #504 recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-140.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-140-T01: PR #397 recorded; PR #504 recorded; PR #514 recorded · B-140-T02: PR #504 recorded · B-140-T03: PR #514 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---

### <a id="b-151"></a>[🐞 B-151](#top)

**backlog-index drops every record and step of a repository when one record fails the record check**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: B-151-T01 — backlog-index keeps the other records of a repository when one fails, with a failing fixture first (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-10 by the coordinator queue agent picking coordinator:B-019-T02: readSnapshot in core/tools/backlog-index.mjs renders the whole ledger with work-items renderLedger inside one try; one record that fails the record check throws, so the repository gets one problem row and no records or steps. The coordinator index lost every project-harness step this way on 2026-12-08 (coordinator:B-019). The fix belongs in the copied tools, so it starts here; the coordinator adopts it on its next reconcile. |
| **Reproduce** | A fixture repository with workItems enabled and two records, one of whose prose holds a status line: node tools/backlog-index.mjs on it writes one problem row for docs/work/records and no records or steps at all. |
| **Check** | B-151-T01: a fixture with one failing record fails first; the index then keeps every other record and step of that repository and lists the failing record (its file and the reason) as a problem row; a release; coordinator:B-019-T02 then adopts it |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-151-t01"></a>B-151-T01 — backlog-index keeps the other records of a repository when one fails, with a failing fixture first | — | 0 h | 2 h | Implemented; verification pending | templates-and-rules | PR #453 recorded; PR #457 batch 3 |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-151.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-151-T01: PR #453 recorded; PR #457 batch 3. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="b-155"></a>[🐞 B-155](#top)

**backlog-index: a step that waits on a failing record's step in the same repository drops that repository again**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 2.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-155-T01 — backlog-index keeps a repository when a step waits on a failing record's step (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-10 adopting 12.8.0 in 🚦 Coordinator:B-019-T02 (and confirmed by its fresh-context review): B-151-T01 removes a record that fails the record check, with its own steps, and renders the rest again. A step of another record in the same repository whose dependsOn names the removed record's step then fails the render ("unknown dependency"), that error names no removable record, so the first error is thrown and the whole repository is dropped again: every record and step of it leaves the index. Harness records often wait on each other, so this is the common case. |
| **Reproduce** | A source-owned fixture with F-001 (valid, step F-001-T01 dependsOn B-003-T01) and B-003 (no summary table, step B-003-T01); node tools/backlog-index.mjs build: the repository has no records or steps, one problem row. |
| **Check** | B-155-T01: a test as above, failing first: the index keeps F-001 and its steps, lists B-003 as the problem row, and F-001-T01's dependency on the dropped step is kept (as a dependency row the coordinator can report), not an error; a release; 🚦 Coordinator:B-019-T02 then closes on its same-repository test. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-155-t01"></a>B-155-T01 — backlog-index keeps a repository when a step waits on a failing record's step | — | 0 h | 1.5 h | Implemented; verification pending | templates-and-rules | PR #459 batch 2; PR #463 NERV queue A batch 11 |
| 🟢 Small | <a id="b-155-t02"></a>B-155-T02 — The record row keeps the dependency on a removed record's step | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #495 implemented, Harness queue round 2; PR #500 release 13.2.1 |
| 🟡 Medium | **Total** | — | 0 h (0 of 2 steps recorded) | 2.5 h | 0 of 2 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-155.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-155-T01: PR #459 batch 2; PR #463 NERV queue A batch 11 · B-155-T02: PR #495 implemented, Harness queue round 2; PR #500 release 13.2.1. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-125"></a>[✨ F-125](#top)

**Record fields as JSON, derived from steps where possible; prose stays Markdown**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 2.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-125-T05 — Rules text, behaviour run and release (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 nerv session: views are in NERV, so record metadata is data. Today a record's status, priority, size, human-action line, next, dependencies, components and verification are Markdown tables and emoji lines parsed with patterns, and several duplicate the steps: the record Effort size and the prose "Estimates:" line restate the step hours (edited by hand when a step is added), a record-level Depends on row and blockers written in Next/Check prose restate step dependsOn (check:work warns about both), and a record whose steps are all closed still needs its status set by hand. |
| **Reproduce** | Add a step to a record: its JSON carries the hours, and the record's Estimates line and Effort cell must be edited by hand to match; check:work warns "record-level dependencies name no step" and "N non-closed records have all steps closed". |
| **Check** | Each record has a JSON file of the fields that are not derivable (title, kind, priority, owner decisions, components, opened, verification) and a Markdown file of prose (issue, reproduce, check, evidence); size, effort, remaining, depends on, unlocks and the open/closed state are computed from the steps and never authored; check:work refuses an authored copy; `work-items migrate` converts existing records; the live index readers and generators (F-119) follow; behaviour run (rule change); release; owner decision before the release because every repository migrates. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-125-t05"></a>F-125-T05 — Rules text, behaviour run and release | 2.5 h | 0 h | 2.5 h | Implemented; verification pending | live-index-migration | 🤖 | PR #435 rules text and new.mjs; behaviour run and release follow; PR #436 release 12.5.0; PR #515 recorded |
| 🟡 Medium | **Total** | 11 h | 1.5 h (1 of 5 steps recorded) | 2.5 h | 4 of 5 completed | | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-125-t01"></a>F-125-T01 — Design: record JSON fields, what is derived from steps, migration path | 1.5 h | 0 h | Completed | PR #352 prose-only rule; PR #357 design |
| — | <a id="f-125-t02"></a>F-125-T02 — Owner: approve the record JSON design | 0 h | 0 h | Completed | — |
| — | <a id="f-125-t03"></a>F-125-T03 — Reader, schema and derived fields in work-items and backlog-index | 4 h | 1.5 h (stated) | Completed | PR #412; PR #429 |
| — | <a id="f-125-t04"></a>F-125-T04 — Migrate command and this repository migrated | 3 h | 0 h | Completed | PR #431; PR #434 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-125.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-125-T01: PR #352 prose-only rule; PR #357 design · F-125-T03: PR #412; PR #429 · F-125-T04: PR #431; PR #434 · F-125-T05: PR #435 rules text and new.mjs; behaviour run and release follow; PR #436 release 12.5.0; PR #515 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---

### <a id="f-127"></a>[✨ F-127](#top)

**Every step names its category: code, docs, research, evaluation, owner check, night run, purchase or hardware**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h agent + 0.5 h owner | — | — | 🤖 | — | ⏳ 🤔 |

💻 **→** Next: F-127-T02 — Migration tool: propose a category for every open step (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 𖣂 NERV's adopted Workshop design (nerv docs/decisions/workshop-v2.md §1, owner decision 2026-12-02) makes the category an explicit task field, set through the harness first because every project shares the task schema. No harness record planned it; found by NERV queue 1 on 2026-12-05 (nerv:F-164-T03 waits on it). |
| **Reproduce** | A task JSON has no category field; check:work neither accepts nor requires one. |
| **Check** | F-127-T01: the schema takes an optional category from the eight values and check:work validates it; F-127-T02: a migration tool proposes a category for every open step; F-127-T03: the owner confirms the proposed values before they are written; after the migration a new step must carry one. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-127-t02"></a>F-127-T02 — Migration tool: propose a category for every open step | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | — | [F-127-T03](#f-127-t03) | templates-and-rules | 🤖 | PR #445 closed steps too; PR #498 implemented, Harness queue round 2; PR #503 release 14.0.0 |
| 🟢 Small | <a id="f-127-t03"></a>F-127-T03 — Owner: confirm the proposed categories before they are written | 0 h | 0 h | 0 h agent + 0.5 h owner | Planned | [F-127-T02](#f-127-t02) | — | templates-and-rules | ⏳ 🤔 | PR #445 closed steps too |
| 🟡 Medium | **Total** | 3 h (3 of 4 steps) | 0 h (0 of 4 steps recorded) | 1.5 h agent + 0.5 h owner | 2 of 4 completed | | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-127-t01"></a>F-127-T01 — Task schema: an optional category field, validated | 1.5 h | 0 h | Completed | PR #413 |
| — | <a id="f-127-t04"></a>F-127-T04 — The backlog index carries a step's category | — | 0 h | Completed | PR #414 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-127.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-127-T01: PR #413 · F-127-T02: PR #445 closed steps too; PR #498 implemented, Harness queue round 2; PR #503 release 14.0.0 · F-127-T03: PR #445 closed steps too · F-127-T04: PR #414. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---

### <a id="f-140"></a>[✨ F-140](#top)

**Built backlog views by default: every project stops committing docs/BACKLOG.md**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-140-T02 — merge-when-green reads views with the same major-version rule as solution.mjs (after F-141-T01 lands) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | NERV owner 2026-12-10 in chat ("The other eight projects will dismiss too?" then "yes"): 10.14.0 made built views opt-in and announced that a later major release would stop committing them; no step recorded it, and only NERV opted in. The committed ledger is what conflicts between parallel PRs (twice in bricks on 2026-12-09) |
| **Reproduce** | Two open PRs in bricks that change different records: the second conflicts on docs/BACKLOG.md |
| **Check** | check-template and the reconcile of one project |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-140-t02"></a>F-140-T02 — merge-when-green reads views with the same major-version rule as solution.mjs (after F-141-T01 lands) | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #488 implemented, Harness queue batch 4; PR #500 release 13.2.1 |
| 🟢 Small | <a id="f-140-t03"></a>F-140-T03 — work-items check's refusal for a project below 13 with views unset names all three ways out | — | 0 h | 0.5 h | Implemented; verification pending | templates-and-rules | PR #488 implemented, Harness queue batch 4; PR #500 release 13.2.1 |
| 🟡 Medium | **Total** | — | 0 h (0 of 3 steps recorded) | 1.5 h | 1 of 3 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-140-t01"></a>F-140-T01 — Major release: workItems.views defaults to built; committed views become the explicit opt-out | — | 0 h | Completed | PR #452 recorded; PR #469 NERV queue A batch 26 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-140.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-140-T01: PR #452 recorded; PR #469 NERV queue A batch 26 · F-140-T02: PR #488 implemented, Harness queue batch 4; PR #500 release 13.2.1 · F-140-T03: PR #488 implemented, Harness queue batch 4; PR #500 release 13.2.1. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="f-139"></a>[✨ F-139](#top)

**UI reuse in every project: the shared library first when building, one drawing per thing, and a check that refuses a hand-built copy**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🔴 Large | 7 h | — | — | 🤖 | — | — |

💻 **→** Next: F-139-T01 — The rule: before building UI, search the shared library and the project's own parts; extend the library first; a local copy needs a recorded reason (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-09, NERV owner in chat after counting NERV's UI (44 components, 26 with no shared-library part, a step drawn at least seven ways while the library's step card goes unused, three side-panel designs): "harness rule about ui recycle". Today angular/docs/agents/angular.md makes a component that draws what another draws an audit finding (caught after the fact), docs/entities.json checks listed names, and the gap review (F-103) lists unused shared assets; nothing stops the copy when it is written. NERV planned its own check (NERV F-178-T02). |
| **Reproduce** | In NERV, a new component hand-builds a tablist and a step card although bricks ships bx-tabs and bx-step-card: every check passes. |
| **Check** | F-139-T01 the rule, F-139-T02 the check (from NERV F-178-T02, for every project with a shared UI library), F-139-T03 the UI families section of the style guide; a minor release; NERV, Grover, Hobo and FPVBuddy adopt it on reconcile |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-139-t01"></a>F-139-T01 — The rule: before building UI, search the shared library and the project's own parts; extend the library first; a local copy needs a recorded reason | — | 0 h | 1 h | Implemented; verification pending | — | [F-139-T02](#f-139-t02), [F-139-T03](#f-139-t03) | templates-and-rules | PR #450 recorded; PR #451 the library too; PR #499 implemented, Harness queue round 2; PR #503 release 14.0.0; PR #510 recorded; PR #511 recorded |
| 🟡 Medium | <a id="f-139-t02"></a>F-139-T02 — check:conventions refuses a component that hand-builds what the shared UI library provides | — | 0 h | 2.5 h | Implemented; verification pending | [F-139-T01](#f-139-t01) | [F-139-T04](#f-139-t04) | templates-and-rules | PR #450 recorded; PR #451 the library too; PR #510 recorded; PR #511 recorded; PR #513 release 14.1.0 |
| 🟢 Small | <a id="f-139-t03"></a>F-139-T03 — The style guide's UI families: each family of drawn things names its one shared part | — | 0 h | 1 h | Implemented; verification pending | [F-139-T01](#f-139-t01) | — | templates-and-rules | PR #450 recorded; PR #451 the library too; PR #499 implemented, Harness queue round 2; PR #503 release 14.0.0; PR #510 recorded; PR #511 recorded |
| 🟡 Medium | <a id="f-139-t04"></a>F-139-T04 — Hand-built UI is counted, can only go down, and every reconcile lowers it until zero | — | 0 h | 2.5 h | Implemented; verification pending | [F-139-T02](#f-139-t02) | — | templates-and-rules | PR #454 recorded; PR #510 recorded; PR #511 recorded; PR #513 release 14.1.0 |
| 🔴 Large | **Total** | — | 0 h (0 of 4 steps recorded) | 7 h | 0 of 4 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-139.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-139-T01: PR #450 recorded; PR #451 the library too; PR #499 implemented, Harness queue round 2; PR #503 release 14.0.0; PR #510 recorded; PR #511 recorded · F-139-T02: PR #450 recorded; PR #451 the library too; PR #510 recorded; PR #511 recorded; PR #513 release 14.1.0 · F-139-T03: PR #450 recorded; PR #451 the library too; PR #499 implemented, Harness queue round 2; PR #503 release 14.0.0; PR #510 recorded; PR #511 recorded · F-139-T04: PR #454 recorded; PR #510 recorded; PR #511 recorded; PR #513 release 14.1.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="b-161"></a>[🐞 B-161](#top)

**check:conventions reports a local variable named like a shared function as a second definition**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-161-T01 — check:conventions flags only function definitions that repeat an entity helper, not a local value with the same name (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-12 on NERV #1527 (validate, run 48886303272): 'src/batch-river.ts:106: toVerify defines step-state again: import it from src/step-state.ts (docs/entities.json)' for a local list, const toVerify = nodes.filter(...).map(...), not a function or a step-state rule; the PR renamed it to pass. The check prints 'A false one is a defect of this check: report it to the harness' |
| **Reproduce** | A file that declares const <name> = <array expression> where <name> is an entity helper in docs/entities.json |
| **Check** | A test committed failing first: a local const holding an array or a non-function value with a helper's name passes; a re-declared function or arrow function with that name still fails |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-161-t01"></a>B-161-T01 — check:conventions flags only function definitions that repeat an entity helper, not a local value with the same name | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #474 recorded; PR #488 implemented, Harness queue batch 4; PR #500 release 13.2.1 |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-161.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-161-T01: PR #474 recorded; PR #488 implemented, Harness queue batch 4; PR #500 release 13.2.1. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### <a id="b-169"></a>[🐞 B-169](#top)

**tools/test-new.mjs fails at random with ENOTEMPTY when it removes its temporary copy**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-169-T01 — tools/test-new.mjs fails at random with ENOTEMPTY when it removes its temporary copy (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-13 (Harness queue, reviews of #485 and #486): the B-147 test and the B-167 tests failed now and then with 'ENOTEMPTY, Directory not empty' removing their 'harness new' temporary folder; the B-147 test fails 2 of 4 runs on origin/main. Their git commits run without -c maintenance.auto=false (copy() sets it, the B-147 commit and seeded() do not), so git's automatic maintenance can still be writing in .git when the test removes the folder. |
| **Reproduce** | Run node --test --test-name-pattern=B-147 tools/test-new.mjs four times on macOS: some runs fail with ENOTEMPTY in the cleanup |
| **Check** | Every git command the tests run in a copy carries -c gc.auto=0 -c maintenance.auto=false (one helper); ten runs of the B-147 and B-167 tests pass |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-169-t01"></a>B-169-T01 — tools/test-new.mjs fails at random with ENOTEMPTY when it removes its temporary copy | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #494 implemented, Harness queue round 2; PR #500 release 13.2.1 |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-169.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-169-T01: PR #494 implemented, Harness queue round 2; PR #500 release 13.2.1. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="b-170"></a>[🐞 B-170](#top)

**A merge-train test runs close to its 20 s timeout and fails under load**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-170-T01 — A merge-train test runs close to its 20 s timeout and fails under load (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-13 (Harness queue): 'merge-when-green: a joined PR that breaks the train goes back to its owner without setting the exit (review of #471)' (tools/test-merge-train.mjs) failed with exit 143 when two test:tools runs shared the machine; alone it takes 16 to 19 s of its 20 s timeout, on origin/main as well. |
| **Reproduce** | Run npm run test:tools in two worktrees at once: that test is killed at 20 s (143 !== 0) |
| **Check** | The test finishes well inside its timeout (fewer rounds or a shorter --every in its fixture), or its timeout is sized to its work; it passes in a loaded run |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-170-t01"></a>B-170-T01 — A merge-train test runs close to its 20 s timeout and fails under load | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #494 implemented, Harness queue round 2; PR #500 release 13.2.1 |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-170.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-170-T01: PR #494 implemented, Harness queue round 2; PR #500 release 13.2.1. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="b-171"></a>[🐞 B-171](#top)

**work:close writes the archive, then fails on another record's ownerLink to the closed record**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-171-T01 — work:close writes the archive, then fails on another record's ownerLink to the closed record (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-13, fresh-context review of #485 (B-165): close moves only the closing record's own steps' ownerLink to the archive anchor; a step of another record whose ownerLink points at docs/work/records/<ID>.md fails the rebuild after the archive and the record files are already written, as B-165 did. |
| **Reproduce** | A fixture with F-001 closable and F-002-T01 an owner step whose ownerLink is docs/work/records/F-001.md: work-items close F-001 archives it, then fails with Invalid ownerLink |
| **Check** | A test committed failing first: close moves every step's ownerLink to the closed record (any record), or refuses before writing anything, naming the step |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-171-t01"></a>B-171-T01 — work:close writes the archive, then fails on another record's ownerLink to the closed record | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #494 implemented, Harness queue round 2; PR #500 release 13.2.1 |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-171.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-171-T01: PR #494 implemented, Harness queue round 2; PR #500 release 13.2.1. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="b-172"></a>[🐞 B-172](#top)

**check-backlog's record-size test needs a committed ledger, so it fails in a fresh checkout**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-172-T01 — check-backlog's record-size test needs a committed ledger, so it fails in a fresh checkout (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-13, fresh-context review of #488: 'check-backlog: a record over its size budget' (tools/test-tools.mjs) fails with ENOENT on docs/BACKLOG.md in a fresh checkout; views are built, so a clone has no ledger until work:build runs (CI builds it in an earlier step). |
| **Reproduce** | Clone the repository, npm ci, run npm run test:tools without npm run work:build: that test fails with ENOENT docs/BACKLOG.md |
| **Check** | The test builds or writes the ledger it reads (its own fixture), and passes in a fresh clone |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-172-t01"></a>B-172-T01 — check-backlog's record-size test needs a committed ledger, so it fails in a fresh checkout | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #494 implemented, Harness queue round 2; PR #500 release 13.2.1 |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-172.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-172-T01: PR #494 implemented, Harness queue round 2; PR #500 release 13.2.1. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="f-112"></a>[✨ F-112](#top)

**Harness changes from the F-020 owner decisions: drop the friction logs as evidence, write the behaviour-run rule**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | `coordinator:F-020-T06` | — | 🤖 | — | — |

💻 **→** Next: F-112-T01 — Drop the friction logs as evidence for rule changes (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26, chat "F-020-T05 suggestions ok" (proposals 7 and 8): (7) the friction logs are dropped as evidence (they measure reconcile time in nerv only and never slips); the removal itself is a harness change after the freeze. (8) The owner rule becomes the written one: run behaviour checks only for real rule changes, not for wording, typo, link or layout fixes; the PR says which. That is a governing-rule change, so it lands with the F-020 consolidation and is not written unattended now. |
| **Reproduce** | Read the friction measurement: `docs/reviews/2026-11-coherence/friction.md` in the coordinator repository ([coordinator#117](https://github.com/voidbrain/coordinator/pull/117)). |
| **Check** | The logs are no longer cited as evidence and the page says what they measure (F-112-T01); the behaviour-run rule is written once and the PR says "rule change" or "wording only" (F-112-T02). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-112-t01"></a>F-112-T01 — Drop the friction logs as evidence for rule changes | 1 h | 0 h | 1 h | Implemented; verification pending | `coordinator:F-020-T06` | — | templates-and-rules | 🤖 | PR #438; PR #515 recorded |
| 🟢 Small | **Total** | 2 h (2 of 3 steps) | 0 h (0 of 3 steps recorded) | 1 h | 2 of 3 completed | | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-112-t02"></a>F-112-T02 — Write the behaviour-run rule: only for real rule changes | 1 h | 0 h | Completed | PR #335 release 10.28.0 |
| — | <a id="f-112-t03"></a>F-112-T03 — Owner: drop the friction requirement, or reword only | — | 0 h | Completed | — |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-112.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-112-T01: PR #438; PR #515 recorded · F-112-T02: PR #335 release 10.28.0. — |
| Components | coordinator:F-020 |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### <a id="f-134"></a>[✨ F-134](#top)

**Audit manifests carry a findings list**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found 2026-12-09 by 𖣂 NERV's Queue B while picking 🚦 coordinator:F-033-T33: the coordinator's project_health should serve each review's findings as items (id, text, evidence) for 𖣂 NERV:F-166-T18 (a decision per finding), but a review's dated .audit.json manifest holds only areas (result, evidence, limits): no findings list, so a reader gets a count at most. |
| **Reproduce** | npm run new -- audit --topic x --baseline <sha> --reviewed <time>: the manifest it writes has no findings key; tools/check-audits.mjs validates none |
| **Check** | F-134-T01: the audit manifest gains an optional findings list, each item a stable id, its text and its evidence (a repository path or URL, or null); new.mjs audit writes an empty list to fill in; check-audits rejects an item without an id or text and a repeated id; docs/agents/audit.md names it; fixtures fail first; a release |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 2 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-134-t01"></a>F-134-T01 — Audit manifest findings list: id, text, evidence; new.mjs writes it, check-audits validates it | 2 h | 0 h | Completed | PR #437; PR #453 batch 9 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-134.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-134-T01: PR #437; PR #453 batch 9. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="f-138"></a>[✨ F-138](#top)

**A step can mark a key moment: an optional marks field that dates a rule, format, process, release or tool change when the step closes**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: F-138-T01 — The marks field: schema, new.mjs --marks, docs and tests (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-09, NERV owner in chat on the trend charts (NERV F-199, coordinator F-043): "what defines key moments?", then "ok all" to the proposal that a step tagged as a rule, format or process change becomes a chart mark the day it closes, so key moments come from the work itself and need no hand-kept list. |
| **Reproduce** | A step that changes a rule (for example the merge-train rule, F-136) has no field that says so; a trend chart cannot find the day it took effect. |
| **Check** | F-138-T01: an optional step field marks, one of rule, format, process, release, tool, with a one-line label; work-items validates it; new.mjs step and record take --marks; documented in docs/backlog/steps.md; a test committed failing first; released in a minor; the coordinator reads it in F-043-T02 |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-138-t01"></a>F-138-T01 — The marks field: schema, new.mjs --marks, docs and tests | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #449 recorded; PR #496 implemented, Harness queue round 2; PR #503 release 14.0.0 |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-138.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-138-T01: PR #449 recorded; PR #496 implemented, Harness queue round 2; PR #503 release 14.0.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="f-143"></a>[✨ F-143](#top)

**Evaluate Chrome's modern-web-guidance as a shared skill for the coding agents**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h owner | — | — | 🤖 | — | ⏳ 🤔 |

💻 **→** Next: F-143-T01 — Trial modern-web-guidance on one Bricks batch against one without, and recommend (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat: "yes" to recording evaluations of links the owner shared ("other to check, not strictly related"): https://github.com/googlechrome/modern-web-guidance, skills and a CLI (search, retrieve, legacy-scan) that give coding agents current web-platform guidance (accessibility, CSS, forms, performance, security, ui-components, webmcp; 280 features with browser support), stewarded by the Chrome, Edge, Firefox and MDN teams; Apache-2.0 code, CC-BY-4.0 guides; Node 22+. Its stated problem, 'coding agents often default to older patterns', is what the queue agents writing Angular and Bricks code hit |
| **Reproduce** | No shared skill gives the agents web-platform guidance today |
| **Check** | A measured trial: one Bricks batch with the skill and one comparable batch without (review findings, a11y and legacy-pattern findings, tokens, time); its telemetry and privacy settings read and set off; a recommendation (adopt as a shared skill through docs/agents/skills.md, or no) for the owner |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-143-t01"></a>F-143-T01 — Trial modern-web-guidance on one Bricks batch against one without, and recommend | — | 0 h | 0 h | Implemented; verification pending | — | [F-143-T02](#f-143-t02) | agent-speed | 🤖 | PR #473 recorded; PR #518 recorded |
| 🟢 Small | <a id="f-143-t02"></a>F-143-T02 — Owner: adopt modern-web-guidance as a shared skill or not, after the trial | — | 0 h | 0 h agent + 0.25 h owner | Planned | [F-143-T01](#f-143-t01) | — | agent-speed | ⏳ 🤔 | PR #518 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0.25 h owner | 0 of 2 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-143.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-143-T01: PR #473 recorded; PR #518 recorded · F-143-T02: PR #518 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### <a id="f-144"></a>[✨ F-144](#top)

**Evaluate gortex (code graph over MCP) for fewer tokens per coding task**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h owner | — | — | 🤖 | — | ⏳ 🤔 |

💻 **→** Next: F-144-T01 — Trial gortex on NERV with five tasks against code:map, and recommend (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat: "yes" to recording evaluations of links the owner shared ("other to check, not strictly related"): https://gortex.dev, a single static binary (SQLite, tree-sitter, LSP servers; Apache-2.0) that indexes a repository into a code graph and serves search, relations, callers and change impact to agents over MCP, claiming 3–50× fewer tokens than reading files (its own 'illustrative' figure). The owner prefers fewer tokens; it overlaps the Harness code:map |
| **Reproduce** | Agents read files or code:map line ranges; no graph query |
| **Check** | A measured trial on NERV (the largest repository): the same five tasks with and without it, tokens and time per task, answer quality; what it stores and sends (local only?), its install script read before running; versus code:map; a recommendation for the owner |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-144-t01"></a>F-144-T01 — Trial gortex on NERV with five tasks against code:map, and recommend | — | 0 h | 0 h | Implemented; verification pending | — | [F-144-T02](#f-144-t02) | agent-speed | 🤖 | PR #473 recorded; PR #517 recorded |
| 🟢 Small | <a id="f-144-t02"></a>F-144-T02 — Owner: adopt gortex or not, after the trial | — | 0 h | 0 h agent + 0.25 h owner | Planned | [F-144-T01](#f-144-t01) | — | agent-speed | ⏳ 🤔 | PR #517 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0.25 h owner | 0 of 2 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-144.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-144-T01: PR #473 recorded; PR #517 recorded · F-144-T02: PR #517 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### <a id="f-133"></a>[✨ F-133](#top)

**Bring the rule-load warnings back under budget**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-133-T01 — Split the three procedure files over budget by trigger (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Full audits of 2026-12-01 and 2026-12-08: check:rule-load reports 5 over budget, growing (parallel-work.md 2,925 tokens against 2,000; apply/write-tools.md 2,280; backlog/steps.md 2,069; the parallel-work trigger 5,950 and the audit trigger 5,157 against 5,000). |
| **Reproduce** | npm run check:rule-load: 5 over budget |
| **Check** | F-133-T01: each file split by trigger or routed to a smaller section, every requirement kept; check:rule-load reports none over budget; check:rules passes |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-133-t01"></a>F-133-T01 — Split the three procedure files over budget by trigger | — | 0 h | 1.5 h | Implemented; verification pending | templates-and-rules | PR #432; PR #508 recorded; PR #513 release 14.1.0 |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-133.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-133-T01: PR #432; PR #508 recorded; PR #513 release 14.1.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---

### <a id="f-135"></a>[✨ F-135](#top)

**Every project's CI runs the archive recap check**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-135-T01 — CI requires the archive recap check in every project (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-09 in chat, on 🚦 Coordinator B-016-T01 ("archive check dunno, for all?"; then "questions ok both"): the archive recap check (core/tools/archive-recap.mjs, npm run check:archive-recap) runs in CI in every project, not only the Coordinator. The template has no shared ci.yml, so each project's CI must carry it, and check:tooling (or the same kind of check) refuses a project whose CI does not |
| **Reproduce** | A project's CI workflow without check:archive-recap passes every template check today |
| **Check** | A failing test first: a fixture project whose CI lacks check:archive-recap fails the check; APPLY.md and the reconcile steps say to add it; released, and each project adds it on its next reconcile |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-135-t01"></a>F-135-T01 — CI requires the archive recap check in every project | — | 0 h | 2 h | Implemented; verification pending | templates-and-rules | PR #440; PR #497 implemented, Harness queue round 2; PR #503 release 14.0.0 |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-135.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-135-T01: PR #440; PR #497 implemented, Harness queue round 2; PR #503 release 14.0.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### <a id="f-142"></a>[✨ F-142](#top)

**A new project starts as a working whole: Bricks shell, CI, a Gauntlet pack, its Coordinator entry and queue wired with the Harness**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 4 h | `bricks:F-064-T01`, `coordinator:F-046-T01` | — | 🤖 | — | — |

💻 **→** Next: F-142-T01 — Evaluate what a new project still wires by hand after apply-harness, who owns each piece, and propose the steps (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat, after reading Agno AgentOS (docs.agno.com/agent-os): "Their template idea ... template idea is a logic block? (we have blocks project parked)". AgentOS templates give 'a working platform with deployment, persistence, evals, and coding-agent workflows already built in'. Today apply-harness gives a new repository its docs, CI and backlog; the Bricks app shell, a Gauntlet pack for its model-facing parts, its entry in the Coordinator's solution and a queue for its coding agents are wired by hand later. Not a 🧊 Blocks package: Blocks holds shared domain logic once two projects import it; this is how a project is set up, which the Harness owns |
| **Reproduce** | Start a new ecosystem repository and list what is still wired by hand after apply-harness |
| **Check** | Evaluation first (T01): each missing piece, the repository that owns it (Harness, Bricks, Gauntlet, Coordinator, NERV), and proposed steps for the owner's OK; nothing built before it |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-142-t01"></a>F-142-T01 — Evaluate what a new project still wires by hand after apply-harness, who owns each piece, and propose the steps | — | 0 h | 1.5 h | Implemented; verification pending | — | — | templates-and-rules | 🤖 | PR #472 recorded; PR #507 recorded; PR #516 recorded |
| 🟢 Small | <a id="f-142-t03"></a>F-142-T03 — apply-harness ends with a filled-in join-the-ecosystem checklist | — | 0 h | 0 h | Implemented; verification pending | — | — | templates-and-rules | 🤖 | PR #512 recorded; PR #516 recorded |
| 🟡 Medium | <a id="f-142-t04"></a>F-142-T04 — Angular add-on installs the Bricks app shell when the project has UI | — | 0 h | 2 h | Planned | `bricks:F-064-T01` | — | templates-and-rules | ⏳ 🤖 | PR #512 recorded; PR #516 recorded |
| 🟢 Small | <a id="f-142-t05"></a>F-142-T05 — The join checklist prints coordinator:F-046's solution.mjs add command once it ships | — | 0 h | 0.5 h | Planned | `coordinator:F-046-T01` | — | templates-and-rules | ⏳ 🤖 | PR #516 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 5 steps recorded) | 4 h | 1 of 5 completed | | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-142-t02"></a>F-142-T02 — Owner: choose which of the five wiring steps to open, and where | — | 0 h | Completed | PR #507 recorded; PR #512 closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-142.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-142-T01: PR #472 recorded; PR #507 recorded; PR #516 recorded · F-142-T02: PR #507 recorded; PR #512 closed · F-142-T03: PR #512 recorded; PR #516 recorded · F-142-T04: PR #512 recorded; PR #516 recorded · F-142-T05: PR #516 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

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
