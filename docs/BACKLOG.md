# Project harness backlog

Current work ledger, reviewed 14 December 2026 against main `7e6582c` (Harness queue sweep after 13.2.0: PRs #480–#492 green). History: [reconciliation log](archive/reconciliation-2026.md).

<!-- totals:start -->
**Remaining effort:** 18.25 h across 14 open steps of 3 features and 7 other records. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, most urgent first.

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

### <a id="f-147"></a>[✨ F-147](#top)

**Agent lanes free their installs: a cleanup rule, a worktree sweep and a free-disk guard**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🔴 Large | 6 h | — | — | 🤖 | — | — |

💻 **→** Next: F-147-T01 — Rule: a lane removes its installs and build output once pushed and its worktree once merged; the agent brief says the same (Implemented; verification pending).

| | |
|---|---|
| **Issue** | On 2026-12-15 about 20 parallel agent worktrees in the NERV ecosystem, each with its own node_modules (0.4–1.5 GB) plus dist and .angular/cache, filled a 926 GB disk; every agent stopped with ENOSPC, mid-commit. Owner 2026-12-15: "each lane now deletes its own installs when it finishes; harness enforcement if needed". |
| **Reproduce** | Run many parallel worktrees with `npm ci --prefer-offline` each and leave them after their PRs are pushed or merged: `du -sh <worktree>/node_modules` adds up until the disk is full; no rule, tool or check frees or reports them. |
| **Check** | parallel-work.md and the agent brief say each lane removes its installs and build output once pushed and its worktree once merged (F-147-T01); a worktree sweep lists and frees them, dry run by default (F-147-T02); heavy work and installs refuse to start below a free-disk threshold and check:freshness reports worktrees holding installs (F-147-T03). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-147-t01"></a>F-147-T01 — Rule: a lane removes its installs and build output once pushed and its worktree once merged; the agent brief says the same | — | 0 h | 1 h | Implemented; verification pending | — | [F-147-T02](#f-147-t02) | agent-speed | PR #551 implemented |
| 🟡 Medium | <a id="f-147-t02"></a>F-147-T02 — Worktree sweep tool: list installs by size, free idle pushed ones, remove merged worktrees; dry run by default | — | 0 h | 3 h | Implemented; verification pending | [F-147-T01](#f-147-t01) | [F-147-T03](#f-147-t03) | agent-speed | PR #551 implemented |
| 🟡 Medium | <a id="f-147-t03"></a>F-147-T03 — Free-disk guard before heavy work and installs; check:freshness reports worktrees holding installs | — | 0 h | 2 h | Implemented; verification pending | [F-147-T02](#f-147-t02) | — | agent-speed | PR #551 implemented |
| 🔴 Large | **Total** | — | 0 h (0 of 3 steps recorded) | 6 h | 0 of 3 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-147.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-147-T01: PR #551 implemented · F-147-T02: PR #551 implemented · F-147-T03: PR #551 implemented. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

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

### <a id="b-177"></a>[🐞 B-177](#top)

**Merge train leaves a derived archive recap stale: check:backlog fails on a train that appended archive records**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-177-T01 — Regenerate derived archive recap on the merge train (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | merge-when-green --train builds a branch by merging ready PRs and regenerates only the views (work-items build). When two or more members append closed records to docs/archive/*.md, the derived archive recap (archive-recap.mjs, checked by check:backlog and check:tooling) is stale after the merge. No single PR is at fault and the lander cannot fix it. Bricks train #384 (2026-12-14) failed on this; a person rebuilt the train by hand in #387 (archive rebuilt keeping every line, recap regenerated). Related and closed: B-160 (union merge interleaved archive appends), F-136-T02 (trains regenerate views only). |
| **Reproduce** | Two ready PRs that each append a closed record to the same docs/archive/ file in a project with the archive recap check; run merge-when-green --train 2. The train branch fails check:backlog on the stale recap. Evidence: Bricks #384 failed; #387 rebuilt by hand. |
| **Check** | B-177-T01: a test, committed failing first, shows that after a train merges members that change a derived archive recap, the train branch carries the regenerated recap (or the recap does not depend on merge order), so check:backlog passes on the train; merge-when-green regenerates each declared derived output it owns (views and the archive recap) through the project's hook. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-177-t01"></a>B-177-T01 — Regenerate derived archive recap on the merge train (failing test first) | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #536 recorded; PR #538 implementation |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-177.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-177-T01: PR #536 recorded; PR #538 implementation. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="b-183"></a>[🐞 B-183](#top)

**test-new.mjs's highest() counts only active records, so two B-181 tests fail once the newest bug records are archived**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-183-T01 — highest() in test-new.mjs counts step files and archive headings like nextId (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-15, closing PR #553 (F-146, B-180, B-181, B-182 archived after 14.4.0): CI failed two B-181 tests in tools/test-new.mjs (lines 1212, 1226). Their helper highest() (line 926) reads only docs/work/records, while nextId in new.mjs also counts step files and archive headings; with B-180 to B-182 archived it expects B-178 and B-179 while new.mjs rightly writes B-183. The tool is right; the test helper is wrong. |
| **Reproduce** | On #553's branch: npm run test:tools fails the two B-181 tests that start from copy(t). |
| **Check** | highest() counts what nextId counts locally (record and step files, archive and BACKLOG.md headings); the two B-181 tests pass on #553's branch and on main; no other test expectation changes. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-183-t01"></a>B-183-T01 — highest() in test-new.mjs counts step files and archive headings like nextId | — | 0 h | 0.5 h | Implemented; verification pending | agent-speed | PR #554 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-183.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-183-T01: PR #554 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="b-180"></a>[🐞 B-180](#top)

**The lander gives up on a PR GitHub still reports as conflicting just after a push that resolved it**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: B-180-T01 — Re-read a just-pushed PR's mergeability before calling it conflicting, with a failing-first test (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Seen twice in 𖣂 NERV on 2026-12-14/15 (#1701, #1602): the conflict with main was resolved and pushed, the lander started at once and printed "not ready (conflicts with its base)" and exited; seconds later gh pr view showed MERGEABLE. GitHub recomputes mergeability after a push and can report the previous head's CONFLICTING for a short while. core/tools/merge-when-green.mjs (around line 738) treats the first CONFLICTING as final and sends the PR back to its owner. |
| **Reproduce** | Push a merge commit that resolves a conflict to a PR branch and start node tools/merge-when-green.mjs <PR> within a few seconds: it reports a conflict and exits 2 while the PR is mergeable. |
| **Check** | A CONFLICTING (or UNKNOWN) answer on a head pushed in the last few minutes is read again after a short wait (bounded, for example 3 reads 20 s apart) before the PR is sent back; a PR still conflicting after that is sent back as today; a test committed failing first with a fake gh that answers CONFLICTING then MERGEABLE. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-180-t01"></a>B-180-T01 — Re-read a just-pushed PR's mergeability before calling it conflicting, with a failing-first test | — | 0 h | 2 h | Implemented; verification pending | agent-speed | PR #547 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-180.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-180-T01: PR #547 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="b-181"></a>[🐞 B-181](#top)

**new.mjs gives a record number already taken on a pushed branch that has no PR**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-181-T01 — Skip IDs on recent pushed branches without a PR, with a failing-first test (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-14/15, 𖣂 NERV under a PR freeze (agents push branches, no PRs): new.mjs gave B-404 twice (taken on feat/f-170-t25-provider-whatif) and B-405 once (taken on fix/b-405-eva-old-look). B-162 (v13.2.0) skips IDs added by open PRs only; a branch pushed without a PR is not read. |
| **Reproduce** | Push a branch that adds B-050 without opening a PR; from main run node tools/new.mjs record B …: it writes B-050. |
| **Check** | Test committed failing first: new.mjs also skips IDs added on the remote branches pushed in the last 30 days (git for-each-ref refs/remotes, their changed docs/work files against main), bounded in time; says when it could not read them; open PRs as today. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-181-t01"></a>B-181-T01 — Skip IDs on recent pushed branches without a PR, with a failing-first test | — | 0 h | 1.5 h | Implemented; verification pending | agent-speed | PR #550 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-181.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-181-T01: PR #550 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-146"></a>[✨ F-146](#top)

**CI status and freshness watch the extra main-branch workflows a project names**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: F-146-T01 — Extra main workflows in .harness.json, read by ci-status and check-freshness, with failing-first tests (Implemented; verification pending).

| | |
|---|---|
| **Issue** | tools/ci-status.mjs, tools/verification.mjs and tools/check-freshness.mjs read only the CI workflow. A project with another workflow that runs on main after merge or nightly (𖣂 NERV: native.yml, the macOS run) does not see it go red unless someone looks. Owner 2026-12-15 (NERV chat, answering NERV:B-272-T04 "template feature first, or NERV forks the three tools?"): "harness". |
| **Reproduce** | In a project with a second workflow on main, make its last main run fail: npm run ci:status and npm run check:freshness report nothing about it. |
| **Check** | .harness.json names extra main workflows (for example "mainWorkflows": ["native.yml"]); ci-status reports each one's last main run beside CI; check:freshness lists a red or missing run older than a day; a test committed failing first with a fake gh for each; projects with no entry behave as today. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-146-t01"></a>F-146-T01 — Extra main workflows in .harness.json, read by ci-status and check-freshness, with failing-first tests | — | 0 h | 3 h | Implemented; verification pending | templates-and-rules | PR #547 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 3 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-146.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-146-T01: PR #547 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="b-174"></a>[🐞 B-174](#top)

**NERV carried a JSDoc block on verification.mjs plan() that the template lacks**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: B-174-T01 — Add the JSDoc block on plan() to the template's verification.mjs (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-14: NERV's copy of tools/verification.mjs differs from the 14.2.0 template only by a JSDoc comment block on plan() (NERV B-380-T03 tracks the divergence); owner decided 'upstream it'. |
| **Reproduce** | diff core/tools/verification.mjs against NERV tools/verification.mjs: five comment lines before export function plan |
| **Check** | core/tools/verification.mjs carries the JSDoc block; the file is otherwise unchanged and its tests pass |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-174-t01"></a>B-174-T01 — Add the JSDoc block on plan() to the template's verification.mjs | — | 0 h | 0.25 h | Implemented; verification pending | templates-and-rules | PR #527 recorded; PR #537 implementation |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-174.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-174-T01: PR #527 recorded; PR #537 implementation. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="b-176"></a>[🐞 B-176](#top)

**check-conventions walks git-ignored build output: a local core build makes check:conventions fail**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-176-T01 — Skip git-ignored files in the conventions walk (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found by FPVBuddy's periodic audit 2026-12-14: angular/tools/check-conventions.mjs collects files with a plain readdirSync walk of the source folders, so git-ignored output under them is checked. In FPVBuddy, npm run core:build writes src/fpv-core/dist/*.d.ts (ignored by src/fpv-core/.gitignore); check:conventions then reports 13 entity redefinitions (for example dist/preflight.d.ts: assessPreflight defines preflight again) and exits 1. CI passes only because it runs the check before the build. |
| **Reproduce** | In FPVBuddy at 03c6be0: npm ci, npm run core:build, npm run check:conventions (13 problems, exit 1); rm -rf src/fpv-core/dist and rerun (passes). |
| **Check** | B-176-T01: check-conventions skips files git ignores (or lists files through git), a test committed failing first shows an ignored build file under a source folder is not checked, and FPVBuddy's check passes after core:build once reconciled. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-176-t01"></a>B-176-T01 — Skip git-ignored files in the conventions walk (failing test first) | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #534 recorded; PR #537 implementation |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-176.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-176-T01: PR #534 recorded; PR #537 implementation. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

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

### <a id="b-182"></a>[🐞 B-182](#top)

**check-conventions reports library API used only by tests as unused exports**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-182-T01 — Follow re-exports from the package entry point in the unused-export check, failing-first test (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-15, 🏗️ Blueprints#45 (Angular stack v14.2.2): angular/tools/check-conventions.mjs counts a name's uses in the configured source folders only (lines 171-188), so the four functions of src/files.ts that src/index.ts re-exports with export * and test/index.test.ts asserts are reported unused; Blueprints left src/ out of conventions.sourceDirs as a workaround (Blueprints:B-002). |
| **Reproduce** | A library folder in conventions.sourceDirs whose index.ts does export * from ./files.ts and whose functions are called only by tests: check-conventions exits 1 naming them. |
| **Check** | Test committed failing first: names reached through an export * (or named re-export) from a package entry point, or a declared public entry, are not reported; a really unused export still is. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-182-t01"></a>B-182-T01 — Follow re-exports from the package entry point in the unused-export check, failing-first test | — | 0 h | 1.5 h | Implemented; verification pending | templates-and-rules | PR #550 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-182.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-182-T01: PR #550 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-142"></a>[✨ F-142](#top)

**A new project starts as a working whole: Bricks shell, CI, a Gauntlet pack, its Coordinator entry and queue wired with the Harness**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 1.5 h | `coordinator:F-046-T01`, `bricks:F-064-T01` | — | 🤖 | — | — |

💻 **→** Next: F-142-T04 — Angular add-on installs the Bricks app shell when the project has UI (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat, after reading Agno AgentOS (docs.agno.com/agent-os): "Their template idea ... template idea is a logic block? (we have blocks project parked)". AgentOS templates give 'a working platform with deployment, persistence, evals, and coding-agent workflows already built in'. Today apply-harness gives a new repository its docs, CI and backlog; the Bricks app shell, a Gauntlet pack for its model-facing parts, its entry in the Coordinator's solution and a queue for its coding agents are wired by hand later. Not a 🧊 Blocks package: Blocks holds shared domain logic once two projects import it; this is how a project is set up, which the Harness owns |
| **Reproduce** | Start a new ecosystem repository and list what is still wired by hand after apply-harness |
| **Check** | Evaluation first (T01): each missing piece, the repository that owns it (Harness, Bricks, Gauntlet, Coordinator, NERV), and proposed steps for the owner's OK; nothing built before it |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-142-t04"></a>F-142-T04 — Angular add-on installs the Bricks app shell when the project has UI | — | 0 h | 0 h | Implemented; verification pending | — | — | templates-and-rules | 🤖 | PR #512 recorded; PR #516 recorded; PR #530 implemented; PR #535 closing sweep 2026-12-14 |
| 🟢 Small | <a id="f-142-t05"></a>F-142-T05 — The join checklist prints coordinator:F-046's solution.mjs add command once it ships | — | 0 h | 0.5 h | Implemented; verification pending | `coordinator:F-046-T01` | — | templates-and-rules | 🤖 | PR #516 recorded; PR #539 implementation |
| 🟢 Small | <a id="f-142-t06"></a>F-142-T06 — bricks-shell.mjs wires Bricks' documented app shell once bricks:F-064-T01 releases it | — | 0 h | 1 h | Planned | `bricks:F-064-T01` | — | templates-and-rules | ⏳ 🤖 | PR #530 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 6 steps recorded) | 1.5 h | 3 of 6 completed | | | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-142-t01"></a>F-142-T01 — Evaluate what a new project still wires by hand after apply-harness, who owns each piece, and propose the steps | — | 0 h | Completed | PR #472 recorded; PR #507 recorded; PR #516 recorded; PR #529 closed in the 2026-12-14 closing sweep |
| — | <a id="f-142-t02"></a>F-142-T02 — Owner: choose which of the five wiring steps to open, and where | — | 0 h | Completed | PR #507 recorded; PR #512 closed |
| — | <a id="f-142-t03"></a>F-142-T03 — apply-harness ends with a filled-in join-the-ecosystem checklist | — | 0 h | Completed | PR #512 recorded; PR #516 recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-142.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-142-T01: PR #472 recorded; PR #507 recorded; PR #516 recorded; PR #529 closed in the 2026-12-14 closing sweep · F-142-T02: PR #507 recorded; PR #512 closed · F-142-T03: PR #512 recorded; PR #516 recorded · F-142-T04: PR #512 recorded; PR #516 recorded; PR #530 implemented; PR #535 closing sweep 2026-12-14 · F-142-T05: PR #516 recorded; PR #539 implementation · F-142-T06: PR #530 recorded. — |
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
