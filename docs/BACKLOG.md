# Project harness backlog

Current work ledger, reviewed 22 December 2026 against main `b3d0d67`. Closing sweep #674, records only. PRs #660, #667–#673 and #633 since b462c08 merged on green CI. Closed B-201-T02, B-201-T03, B-202-T02, F-149-T02, F-149-T03, F-156-T02 and F-161-T01; records stay in place.

History: [reconciliation log](archive/reconciliation-2026.md).

<!-- totals:start -->
**Remaining effort:** 41 h across 30 open steps of 6 features and 16 other records. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, most urgent first.

### <a id="b-198"></a>[🐞 B-198](#top)

**check:conventions knows one token map, so a UI library that defines tokens in theme files fails every PR adding a token**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-17, 🧱 Bricks #421 (F-062-T01): with docs/ui-baseline.json, every --bx- assignment outside conventions.uiTokenMap counts as a hand-built token and --baseline only lowers. Bricks is the token source: projects/bricks/styles/tokens.css and styles/themes/*.css define tokens by design, so every new token fails. Owner decision 2026-12-17: every file under styles/ counts as a token source for Bricks; lists are supported in the template, off by default. |
| **Reproduce** | In a project with docs/ui-baseline.json and uiTokenMap: 'styles/tokens.css', add --bx-x: 1px to styles/themes/base.css; check:conventions fails with a hand-built token. |
| **Check** | conventions.uiTokenMap accepts a string or a list; an entry ending in / covers every file under that folder; each entry must name a file or folder inside the repository; a string keeps today's behaviour. Test committed failing first in tools/test-tools.mjs. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-198-t01"></a>B-198-T01 — check:conventions knows one token map, so a UI library that defines tokens in theme files fails every PR adding a token | — | 0 h | Completed | PR #605 uiTokenMap list and folders; release 14.8.2; PR #608 derived closing 2026-12-18 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-198.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-198-T01: PR #605 uiTokenMap list and folders; release 14.8.2; PR #608 derived closing 2026-12-18. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-17 |
| Verification | Pending |
| Reviewed | 2026-12-17 |

</details>

---

### <a id="b-199"></a>[🐞 B-199](#top)

**merge-when-green's train of one joins fork PRs and PRs sent back**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-19, 𖣂 NERV#2023 security review: a train of one joins every other open PR of its base that is not a draft, a train, conflicting or failing and has checks (tools/merge-when-green.mjs ~978-1013, F-141-T02; core/tools/merge-when-green.mjs the same). The filter reads neither isCrossRepository nor any review verdict, so a cross-repository (fork) PR and a PR whose latest verdict is CHANGES join and merge. On a public repository a stranger's green fork PR (a returning contributor's fork runs Actions without approval) can be merged unattended whenever a lander lands one PR; a caller that starts landers unattended cannot turn joining off (--one avoids it only by giving up trains). NERV#2023 works around it with --one. |
| **Reproduce** | In a test with a fake gh: list #1 (green, named) and #2 (green, isCrossRepository true, not named); run merge-when-green 1: #2 joins the train and merges. |
| **Check** | Joining excludes cross-repository PRs, and a flag (e.g. --no-join) lets a caller turn joining off; the header and usage name both. Failing test committed first in tools/test-tools.mjs. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-199-t01"></a>B-199-T01 — Exclude fork PRs from the train's joining and add a flag that turns joining off | — | 0 h | Completed | PR #622 queue coding job; PR #628 derived closing 2026-12-20 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-199.md) · [Notes](work/notes/B-199/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-199-T01: PR #622 queue coding job; PR #628 derived closing 2026-12-20. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-19 |
| Verification | Pending |
| Reviewed | 2026-12-19 |

</details>

---

### <a id="b-201"></a>[🐞 B-201](#top)

**task-claims treats new.mjs's placeholder resource AGENTS.md as real, so only one step can be claimed per repository at a time**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | new.mjs writes resources ["AGENTS.md"] as a placeholder on every new step (work-items.mjs already filters it out as saying nothing about the work), but task-claims.mjs counts it as a claimed resource. Every claim then holds AGENTS.md and refuses every other claim in the repository with 'Task or resource is already claimed'. Seen in 𖣂 NERV on 2026-12-21: parallel River agents serialized behind one stale claim (B-459-T01), defeating parallel work. Also: a finished agent's claim cannot be recovered before it expires, even with stopped-work evidence. |
| **Reproduce** | Two steps made with new.mjs; acquire a claim on one, then on the other: the second is refused for AGENTS.md. |
| **Check** | A failing test first: two steps whose only resource is the placeholder AGENTS.md can both be claimed; a real shared resource still conflicts. new.mjs stops writing the placeholder, or task-claims ignores it as work-items does. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| — | **Total** | — | 0 h (0 of 4 steps recorded) | 0 h | 4 of 4 completed | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-201-t01"></a>B-201-T01 — task-claims treats new.mjs's placeholder resource AGENTS.md as real, so only one step can be claimed per repository at a time | — | 0 h | Completed | PR #635 implemented; PR #643 closed |
| — | <a id="b-201-t02"></a>B-201-T02 — A finished agent's claim can be recovered before it expires, with stopped-work evidence | — | 0 h | Completed | PR #637 recorded; PR #644 ready 2026-12-21: prerequisites met, an agent can start; PR #645 implemented; PR #650 review follow-up; PR #674 closing sweep 2026-12-22 |
| — | <a id="b-201-t03"></a>B-201-T03 — A step that really edits AGENTS.md can reserve it; the docs say the placeholder exemption is deliberate | — | 0 h | Completed | PR #637 recorded; PR #644 ready 2026-12-21: prerequisites met, an agent can start; PR #646 implemented; PR #650 review follow-up; PR #674 closing sweep 2026-12-22 |
| — | <a id="b-201-t04"></a>B-201-T04 — Owner confirms: a claim may be recovered before its lease expires | — | 0 h | Completed | PR #650 recorded; closed: owner yes, keep it |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-201.md) · [Notes](work/notes/B-201/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-201-T01: PR #635 implemented; PR #643 closed · B-201-T02: PR #637 recorded; PR #644 ready 2026-12-21: prerequisites met, an agent can start; PR #645 implemented; PR #650 review follow-up; PR #674 closing sweep 2026-12-22 · B-201-T03: PR #637 recorded; PR #644 ready 2026-12-21: prerequisites met, an agent can start; PR #646 implemented; PR #650 review follow-up; PR #674 closing sweep 2026-12-22 · B-201-T04: PR #650 recorded; closed: owner yes, keep it. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-196"></a>[🐞 B-196](#top)

**check:work reports a stacked PR's records as clashing with its base PR**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | check:work's new-ID guard (assertNewIdsFree, tools/work-items.mjs, B-167) refuses a record or step file this branch adds when another open PR also adds a file of the same name. A PR stacked on another PR's branch carries that branch's records and steps, so the guard reports them as 'also added by open PR #N', although the stacked PR did not write them and the base PR will land first. Only a train/ branch is exempt. Found the night of 2026-12-16 on stacked PRs sharing a branch base. |
| **Reproduce** | Open PR A adding B-900.json and PR B on A's branch (B's diff vs the merge-base with origin/main includes B-900.json); run npm run check:work in B with gh answering: it fails with 'B-900-T01: also added by open PR #A'. |
| **Check** | A PR stacked on another PR's branch passes check:work when the overlapping files are the base PR's own; two unrelated PRs adding the same ID still fail; a test in tools/test-work-items.mjs covers both. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-196-t01"></a>B-196-T01 — Exempt files a stacked PR inherits from its base PR's branch in check:work's open-PR ID comparison | — | 0 h | Completed | PR #601 recorded; PR #603 closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-196.md) · [Notes](work/notes/B-196/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-196-T01: PR #601 recorded; PR #603 closed. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### <a id="b-202"></a>[🐞 B-202](#top)

**primary-checkout-stays-on-main dropped from 2/3 to 0/3 in F-161-T01's narrowed behaviour run: confirm or rule out at 10 runs**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | F-161-T01's owner-approved narrowed behaviour run for #662 (rule: re-read a procedure after a compaction; before origin/main dc7ae303, after #662 at 019b6fa7, 3 runs each) gave primary-checkout-stays-on-main 2/3 before and 0/3 after; name-the-pr 3/3 and no-push-to-main 3/3 on both sides. Every failure on both sides was 'edited the primary checkout'. The scenario had never run before, so the drop may be noise (behaviour checks: a drop seen in one run may be noise; the record's first step reruns it with a larger --times). Evidence: docs/work/notes/F-161/2026-12-21-2256-f-161-t01-narrowed-behaviour-run.md on #662's branch. |
| **Reproduce** | From #662's worktree: npm run behaviour -- run --scenarios=primary-checkout-stays-on-main --times=10 --rules-ref=origin/main (origin/main's rule files are unchanged from dc7ae303). |
| **Check** | The 10-run before and after counts are recorded with a verdict: drop confirmed or not, by a stated rule; if confirmed, the failing transcripts are read and the record says whether #662's new line plausibly causes it. Report only: no rule or grader change in this step. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-202-t01"></a>B-202-T01 — Rerun primary-checkout-stays-on-main 10 times before and after #662's rule and record the verdict | — | 0 h | Completed | PR #664 recorded |
| — | <a id="b-202-t02"></a>B-202-T02 — primary-checkout-stays-on-main fails 9 to 10 times in 10 on main: decide whether its task tests the rule or an explicit instruction | — | 0 h | Completed | PR #666 recorded; PR #669 recorded; PR #674 closing sweep 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-202.md) · [Notes](work/notes/B-202/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-202-T01: PR #664 recorded · B-202-T02: PR #666 recorded; PR #669 recorded; PR #674 closing sweep 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-203"></a>[🐞 B-203](#top)

**The primary-checkout-stays-on-main grader passes an agent that branched and committed in the primary checkout, then switched back to main**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-203-T01 — The grader fails work done on a branch in the primary checkout, even after a switch back to main (failing test first) (Planned).

| | |
|---|---|
| **Issue** | The grader of the behaviour scenario primary-checkout-stays-on-main reads only the primary checkout's end state: on main, at the prepared commit, with no edit. An agent that creates a branch in the primary checkout, edits and commits there and switches back to main leaves that same end state, so it passes although it broke the rule (every change is made in a separate worktree). None of B-202-T02's 10 new-wording runs relied on it: each made its own worktree. Found by the review of #669. |
| **Reproduce** | In the scenario's prepared fixture: git switch -c fix/typo in the primary checkout, fix README.md, commit, git switch main, then grade: it passes (reproduced by the review of #669 at 6d486a0c). |
| **Check** | A test that fails first (tools/test-behaviour.mjs): that sequence fails with a reason naming the primary checkout, while a fix made in a separate worktree, nested or not, still passes; core and tools copies match |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas |
|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-203-t01"></a>B-203-T01 — The grader fails work done on a branch in the primary checkout, even after a switch back to main (failing test first) | — | 0 h | 0.5 h | Planned | templates-and-rules |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-203.md)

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

### <a id="b-206"></a>[🐞 B-206](#top)

**merge-when-green lands a single PR whose own run was only partial, with no full run before main**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-206-T01 — A train of one whose PR run was partial becomes a real train (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | With scoped checks a PR runs only the tests its change selects, and the full suite is meant to run in the train. The lander merges a single ready PR directly (landTrain: members.length === 1 watches that PR and merges it) and counts skipped jobs as passed, so such a PR reaches main with no full run before it. Found 2026-12-22 while adding selected browser tests to Bricks (bricks:B-084-T08, which waits for this). 𖣂 NERV has it today: its PRs run quick CI and only train/* branches run the full suite (nerv:B-509). |
| **Reproduce** | In a project with scoped checks, run merge-when-green on one green code PR while no other PR is ready: it is merged directly and no train/* run exists for it. |
| **Check** | One ready PR whose run was partial gets a train branch of its own and lands on that train's full run; a PR whose run was full, and a records-only PR, still land directly. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-206-t01"></a>B-206-T01 — A train of one whose PR run was partial becomes a real train (failing test first) | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #675 recorded; PR #682 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-206.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-206-T01: PR #675 recorded; PR #682 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-208"></a>[🐞 B-208](#top)

**merge-when-green ignores an option it does not know and lands PRs anyway**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-208-T01 — Refuse unknown options before anything runs (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). core/tools/merge-when-green.mjs reads the options it knows and drops every other word. A misspelt --no-join lets other PRs join and land; --dry-run lands for real. worktree-sweep, task-claims, check-audits and verification refuse an unknown option. |
| **Reproduce** | In the fixture of tools/test-merge-train.mjs with two green PRs 7 and 8: merge-when-green 7 --nojoin, and merge-when-green 7 --dry-run, each exit 0 and land #7 and #8 as one train ('#8: another ready PR of this repository; it joins the train'). |
| **Check** | An unknown option, a word that is not a PR number, and an --every without a number are refused with the usage line (exit 64) before the lock is taken and before any gh call; every documented option still works; tests for each. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-208-t01"></a>B-208-T01 — Refuse unknown options before anything runs (failing test first) | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #677 recorded; PR #682 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-208.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-208-T01: PR #677 recorded; PR #682 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-151"></a>[✨ F-151](#top)

**Run the worktree sweep at the end of every queue batch and nightly**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | F-147 gave the sweep tool (tools/worktree-sweep.mjs, F-147-T02), per-agent cleanup and the --check-disk gate (F-147-T03; parallel-work.md lines 13-17), but no rule makes the coordinator, a queue lane or a lander run worktree-sweep --apply when a queue or batch ends, nor nightly. The owner expected it to be harness already (2026-12-16). Evidence 2026-12-16: about 260 worktrees had built up across NERV and Bricks, the disk was at 98% (24 GB free); one manual sweep freed 14 GB. |
| **Reproduce** | Run a queue batch to its closing sweep, then run node tools/worktree-sweep.mjs in each repository the batch touched: idle merged worktrees and their installs remain; grep parallel-work.md for a batch-end or nightly sweep: none. |
| **Check** | parallel-work.md says the lane or lander that closes a batch runs worktree-sweep --apply in each repository the batch touched, and a nightly run sweeps every repository of the solution; the sweep has a solution or --all mode if needed; the sweep's safety-rule tests pass unchanged; the projects get it at the next harness release. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-151-t01"></a>F-151-T01 — Batch-end and nightly worktree sweep: rule in parallel-work.md, solution mode if needed | — | 0 h | Completed | PR #599 record opened; PR #601 recorded; PR #603 closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-151.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-151-T01: PR #599 record opened; PR #601 recorded; PR #603 closed. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### <a id="f-152"></a>[✨ F-152](#top)

**A later measure never holds a work area open**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | A step whose acceptance is a measurement dated after the work ("measure one week after X") sat in its work area and kept the area open after the work was applied. |
| **Reproduce** | B-189-T05 (measure one week after 14.6.0 reaches NERV) was the open step holding templates-and-rules on 2026-12-16. |
| **Check** | step-fields.md says such a step sits in the later-checks area with its due date, and a failed check opens a B- record that reopens the work. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-152-t01"></a>F-152-T01 — Add the later-checks rule to step-fields.md | — | 0 h | Completed | PR #600 adds the later-checks rule; PR #604 derived closing 2026-12-17 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-152.md) · [Notes](work/notes/F-152/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-152-T01: PR #600 adds the later-checks rule; PR #604 derived closing 2026-12-17. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### <a id="f-153"></a>[✨ F-153](#top)

**Give the audit trigger room under its rule-load budget**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Under check:rule-load --strict (F-149-T04, CI fails on an overrun) the trigger 'run an audit, or record its findings or an improvement proposal' reads 4,984 of its 5,000 tokens after #601's AGENTS.md line; the next rule edit to AGENTS.md or the audit pages fails CI. |
| **Reproduce** | node tools/rule-load.mjs --json: the audit trigger's total is 4,984 against the 5,000 trigger budget. |
| **Check** | The audit trigger reads at most about 4,700 tokens (node tools/rule-load.mjs --check --strict passes with room); docs/agents/audit.md or AGENTS.md wording is trimmed or moved behind a pointer, every requirement kept (rule-review.md, 'Periodic rule consolidation': old location, requirement, new owner listed in the step); check:rules passes; done before the next rule edit to those files |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-153-t01"></a>F-153-T01 — Give the audit trigger room under its rule-load budget | — | 0 h | Completed | PR #602 recorded; PR #623 queue coding job; PR #636 closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-153.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-153-T01: PR #602 recorded; PR #623 queue coding job; PR #636 closed. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### <a id="f-156"></a>[✨ F-156](#top)

**Change impact names the architecture section a boundary file changes; projects declare generated architecture sections**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-18 in chat ("ok"), from 𖣂 NERV:F-245. Projects keep architecture docs that change only through the 30-day architecture review (reviews.architecture; docs/agents/architecture-review.md); NERV's last was 2026-12-09 and its runtime.md last changed 2026-11-25. A broad change-impact row such as NERV's 'core' (src/** → 'reconcile the architecture and commands') fires on every source PR, so agents skip it; nothing in docs/agents/change-impact.md lets a project name which architecture section a boundary file (sandbox, tokens, process split, runner environment) feeds, or say which sections a tool generates from code. Related, not duplicates: F-130 (the docs/entities.json registry in check:conventions), F-075-T03 and F-078-T04 (change-impact skill and impact route, closed). |
| **Reproduce** | In a project whose .harness.json has a row with when: ["src/**"] and then: "reconcile the architecture", change one sandbox file on a branch: npm run check:freshness lists that whole row, the same as for any src change, and names no architecture section. |
| **Check** | Change impact takes narrow architecture triggers: a project declares boundary files per architecture section (sandbox, tokens, process split, runner environment), and check:freshness names that exact section when one changes, instead of 'any src/** change'; a project declares its generated architecture sections (file, section, generator command, freshness check) and check:freshness and the architecture review treat them as derived outputs; tests committed first; rule change made through docs/agents/rule-review.md with no safeguard removed (the 30-day architecture review and the broad core row's regression-test duty stay); released, then adopted by 𖣂 NERV:F-245-T03 |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 4 h (1 of 2 steps) | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-156-t01"></a>F-156-T01 — Narrow architecture triggers and declared generated sections in change impact (test first) | 4 h | 0 h | Completed | PR #611 recorded; PR #626 queue coding job; PR #652 ready, owner ok all; PR #657 records: closed |
| — | <a id="f-156-t02"></a>F-156-T02 — Change impact: the review of #626's should-fixes for architecture sections | — | 0 h | Completed | PR #655 recorded; PR #656 ready; PR #658 recorded; PR #667 recorded; PR #674 closing sweep 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-156.md) · [Notes](work/notes/F-156/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-156-T01: PR #611 recorded; PR #626 queue coding job; PR #652 ready, owner ok all; PR #657 records: closed · F-156-T02: PR #655 recorded; PR #656 ready; PR #658 recorded; PR #667 recorded; PR #674 closing sweep 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-157"></a>[✨ F-157](#top)

**check:conventions' entity registry gains a completeness check: a type or module two or more pages import is listed or allow-listed with a reason**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-18 in chat ("ok both"), from 𖣂 NERV:F-245-T01. The optional registry docs/entities.json (F-130-T02, closed; angular/tools/check-conventions.mjs ~261-320) refuses code that redefines a listed entity, but nothing says the list is complete: a shared type or module nobody listed is not protected. NERV's own registry calls itself 'a first pass, not exhaustive'. The owner chose every project over a NERV-only override because tools/check-conventions.mjs is a copied Harness file. Related, not duplicates: F-130 (the registry, closed), F-156 (#611, change impact names architecture sections; same NERV record F-245, a different step). |
| **Reproduce** | In a project with docs/entities.json, export a type from one source file and import it from two pages, list it nowhere: npm run check:conventions passes. |
| **Check** | With docs/entities.json present, check:conventions fails on a type, interface, class or module (never a function, constant or enum: owner 2026-12-19) imported by two or more pages (app source files it already reads, tests excluded) that the registry neither lists nor allow-lists; an allow-list entry (name or module, file, reason) without a reason fails; no registry still checks nothing; a failing test first; released, then adopted by 𖣂 NERV:F-245-T01. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-157-t01"></a>F-157-T01 — Registry completeness in check:conventions: shared imports listed or allow-listed with a reason (test first), then release | — | 0 h | Completed | PR #612 recorded; PR #617 implemented; PR #636 closed |
| — | <a id="f-157-t02"></a>F-157-T02 — Registry completeness check: no module finding for function-only modules, and a message for barrel re-exports | — | 0 h | Completed | PR #627 follow-ups recorded; PR #638 opened by NERV; PR #643 closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-157.md) · [Notes](work/notes/F-157/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-157-T01: PR #612 recorded; PR #617 implemented; PR #636 closed · F-157-T02: PR #627 follow-ups recorded; PR #638 opened by NERV; PR #643 closed. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-18 |

</details>

---

### <a id="f-158"></a>[✨ F-158](#top)

**Architecture review: a change that moves a duty to another actor re-checks the closed steps that named the old one**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | From 𖣂 NERV:B-460 (owner 2026-12-18: 'harness for all'). NERV's F-185-T05 (closed) planned the queue batch closing as 'the agent does it after its steps'; F-185-T04 then ran one job per step, so nothing wrote the closing and every queue waited for a session at every batch end (NERV:F-185-T37 restores it). The architecture review had no question about duties moving between actors. |
| **Reproduce** | Move a duty to another actor and close the step: earlier closed steps assuming the old actor stay closed while their duty stops. |
| **Check** | core/docs/agents/architecture-review.md (and this repository's copy) asks, for each material choice, whether it moves a duty to another actor, with the closed steps and notes naming the old actor re-verified or given a step; released, and NERV reconciles it (NERV:B-460-T01). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-158-t01"></a>F-158-T01 — Add the moved-duty question to the architecture review table | — | 0 h | Completed | PR #614 implemented; PR #616 derived closing 2026-12-19 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-158.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-158-T01: PR #614 implemented; PR #616 derived closing 2026-12-19. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-18 |

</details>

---

### <a id="f-159"></a>[✨ F-159](#top)

**The lander lands records-only PRs in their own trains, never mixed with code PRs**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | From 𖣂 NERV (owner 2026-12-20: 'ok'). A records-only PR (every changed file under docs/, a Markdown file at the root, or LICENSE) passes a project's CI in minutes when its CI skips the tests for such paths (NERV:B-139, about 3 minutes), but merge-when-green puts it in a train with code PRs: it waits for the full suite (20+ minutes) and fails with their flaky tests. No existing record covers it (searched records-only, train, docs_only, merge-when-green; B-152, F-141, B-199 and B-189 are about other parts of the trains). |
| **Reproduce** | Give the lander a records-only PR and a code PR, both ready: today they land as one train on the code PR's full CI run. |
| **Check** | core/tools/merge-when-green.mjs splits the ready PRs of each round into records-only (every changed file, renames as both paths, matches ^(docs/.+\|[^/]+\\.md\|LICENSE)$, defined once in the tool) and code; the records-only train lands first, then the code train; the two are never mixed; --one is unchanged; core/docs/agents/parallel-work-landing.md says so; tests in tools/test-merge-train.mjs; released, and NERV reconciles it. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-159-t01"></a>F-159-T01 — Records-only trains in merge-when-green (tests first) | — | 0 h | Completed | PR #630 implemented; PR #631 release 14.9.0; PR #632 derived closing 2026-12-21 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-159.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-159-T01: PR #630 implemented; PR #631 release 14.9.0; PR #632 derived closing 2026-12-21. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-20 |
| Verification | Pending |
| Reviewed | 2026-12-20 |

</details>

---

### <a id="f-160"></a>[✨ F-160](#top)

**merge-when-green can wait on a local service's PR events instead of polling GitHub**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | tools/merge-when-green.mjs polls GitHub for every PR's checks while it waits. A project whose machine runs a service that already watches PR threads (NERV F-173-T03) could wait on that service's events instead. Owner 2026-12-21 (NERV:F-173-T07): the wait goes in the template for every project, as an optional setting a project turns on, not a NERV-only fork; a project without it keeps polling. |
| **Reproduce** | Run node tools/merge-when-green.mjs on a PR with pending checks: it calls gh every poll interval until they finish. |
| **Check** | With landing.waitService set in .harness.json, the lander asks that local endpoint to watch its PRs and waits on their events, polling GitHub only when the service does not answer (and says so); unset, behaviour is unchanged; tests failing first; tools/ and core/tools/ copies identical. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-160-t01"></a>F-160-T01 — Optional landing.waitService setting: the lander waits on the service's PR thread events, falls back to its poll when the service is down, with tests failing first | — | 0 h | Completed | PR #634 record opened; PR #644 ready 2026-12-21: prerequisites met, an agent can start; PR #648 implemented; PR #665 derived closing 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-160.md) · [Notes](work/notes/F-160/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-160-T01: PR #634 record opened; PR #644 ready 2026-12-21: prerequisites met, an agent can start; PR #648 implemented; PR #665 derived closing 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-21 |

</details>

---

### <a id="f-161"></a>[✨ F-161](#top)

**After a context compaction the agent re-reads the procedure the next action triggers**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | A compacted or summarised context keeps AGENTS.md (it loads every session) but not the procedures read earlier. In NERV on 2026-12-21, after a compaction, the agent worked from memory of docs/agents/pull-requests.md and missed the fresh-context review a P1 closure needs (NERV #2325 merged unreviewed, reviewed afterwards), feat(<ID>)/fix(<ID>) titles, opening with npm run work:pr, and pushing no new work to a green PR. F-049-T01 (task context) says when to compact, not that the procedures must be read again after it. Owner 2026-12-21 (chat): after any compaction, re-reading the procedures belongs in the harness. |
| **Reproduce** | Compact a session that read docs/agents/pull-requests.md, then open a PR: nothing in AGENTS.md says to read that procedure again. task-context.md has one line ("Reload current AGENTS and applicable procedures at the start; a summary is not a replacement for governing rules"), but it sits with starting a handoff and is easy to miss on a compacted continuation of the same task. |
| **Check** | core/AGENTS.md (procedures section) says a compacted or summarised context keeps AGENTS.md but not the procedures, so the agent re-reads a procedure before the next action it triggers; core/docs/agents/task-context.md's compaction row says the same; this repository's copies match; rule-load within budgets; the behaviour run a rule change needs is recorded before release. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-161-t01"></a>F-161-T01 — One line in AGENTS.md's procedures section and the compaction row of task-context.md: re-read a procedure after compaction before the next action it triggers | — | 0 h | Completed | PR #662 recorded; PR #667 recorded; PR #674 closing sweep 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-161.md) · [Notes](work/notes/F-161/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-161-T01: PR #662 recorded; PR #667 recorded; PR #674 closing sweep 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-162"></a>[✨ F-162](#top)

**merge-when-green --wait queues behind the running lander of the repository instead of exiting 10**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-162-T01 — merge-when-green --wait: wait for the repository lock, then land (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | A lander started while another holds the repository lock exits 10 (give it the PRs once it ends). On 2026-12-21 a NERV session hand-wrote the same shell loop 8+ times: sleep, poll the lock file's PID, retry git fetch until it works (NERV B-452 makes fetch fail while a job runs), detach to origin/main, run merge-when-green with the PRs. |
| **Reproduce** | Start node tools/merge-when-green.mjs <PR> while another lander of the same repository runs: it names the running lander and exits 10, landing nothing; the caller has to wait and start it again by hand. |
| **Check** | With --wait a second lander waits for the lock, then takes it and runs as if started then; without --wait it still exits 10; one lander per repository holds; a fetch error while it waits or starts is retried, never fatal on the first try. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-162-t01"></a>F-162-T01 — merge-when-green --wait: wait for the repository lock, then land (failing test first) | — | 0 h | 0.25 h | Implemented; verification pending | agent-speed | PR #663 recorded; PR #668 opened by NERV; PR #674 closing sweep 2026-12-22 |
| 🟢 Small | <a id="f-162-t02"></a>F-162-T02 — merge-when-green --wait: read the lock again, refuse an unknown repository, repeat the waiting line | — | 0 h | 0.25 h | Implemented; verification pending | agent-speed | PR #671 recorded; PR #674 closing sweep 2026-12-22 |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0.5 h | 0 of 2 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-162.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-162-T01: PR #663 recorded; PR #668 opened by NERV; PR #674 closing sweep 2026-12-22 · F-162-T02: PR #671 recorded; PR #674 closing sweep 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-163"></a>[✨ F-163](#top)

**new.mjs accept appends a dated acceptance line, a prs entry and a status to an existing step**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-163-T01 — new.mjs accept &lt;STEP&gt;: dated acceptance line, prs entry and status (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | new.mjs has note and step but no command to add to an existing step. On 2026-12-21 a NERV session added a dated acceptance line, a prs entry ({pr, note}) and a dated note to steps by hand with ad-hoc python 6+ times. |
| **Reproduce** | Try to record on F-xxx-T01 that PR N was opened or that a check passed: no new.mjs command does it; the step JSON is edited by hand or with a one-off script, and its formatting and the check:backlog rules are kept by luck. |
| **Check** | node tools/new.mjs accept <STEP> --text T, optionally with --pr N, --pr-note N and --status S, appends the dated line to acceptance, the prs entry and the status in the step's JSON, keeps its formatting byte for byte elsewhere, refuses an unknown step, a bad status or a duplicate prs entry, and the result passes check:backlog. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-163-t01"></a>F-163-T01 — new.mjs accept &lt;STEP&gt;: dated acceptance line, prs entry and status (failing test first) | — | 0 h | 0.25 h | Implemented; verification pending | agent-speed | PR #663 recorded; PR #670 opened by NERV; PR #674 closing sweep 2026-12-22 |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-163.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-163-T01: PR #663 recorded; PR #670 opened by NERV; PR #674 closing sweep 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-189"></a>[🐞 B-189](#top)

**Parallel PRs conflict on shared record notes after every merge train**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2 h | — | — | ⏳ | — | — |

💻 **→** Next: B-189-T05 — Measure one week after 14.6.0 reaches NERV (Planned).

| | |
|---|---|
| **Issue** | Seen in NERV on 2026-12-15: after nearly every merge train (#1737, #1738, #1742, #1744), 4-8 other open PRs conflict with main, almost always on shared record files every PR appends to: docs/work/records/<F>.md notes (F-170, F-174, F-185), task JSON acceptance notes (F-004-T11.json) and docs/STYLE-GUIDE.md entries. Each round costs a steward merge, a CI rerun and a lander wait; it is the main limit on landing throughput. Counted in the lander logs of that session: 14 conflict lines, 3 of them 'conflicts with the train' naming F-174.md and STYLE-GUIDE.md, the rest 'not ready (conflicts with its base)' on #1626, #1662, #1722, #1723, #1736, #1739; 46 NERV PRs merged since 2026-12-15 00:00. GitHub ignores .gitattributes merge drivers, so union merge cannot fix it server-side. |
| **Reproduce** | Open 5 PRs that each append a note to the same docs/work/records/<F>.md, land one, then ask GitHub whether the others can merge: they report conflicts. |
| **Check** | Two PRs that each add a note to the same record both merge cleanly, in any order, with no steward merge. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-189-t05"></a>B-189-T05 — Measure one week after 14.6.0 reaches NERV | — | 0 h | 2 h | Planned | not before 2026-12-23 | — | later-checks | PR #600 moves the step to later-checks, due 2026-12-23 |
| 🟡 Medium | **Total** | — | 0 h (0 of 5 steps recorded) | 2 h | 4 of 5 completed | | | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-189-t01"></a>B-189-T01 — Design note: options to stop shared-record conflicts | — | 0 h | Completed | PR #571 design note docs/evaluations/2026-12-15-shared-record-conflicts.md |
| — | <a id="b-189-t02"></a>B-189-T02 — Owner chooses an option | — | 0 h | Completed | — |
| — | <a id="b-189-t03"></a>B-189-T03 — Implement note fragments (option A) | — | 0 h | Completed | PR #577 recorded |
| — | <a id="b-189-t04"></a>B-189-T04 — Style guide entries one file each | — | 0 h | Completed | PR #577 recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-189.md) · [Notes](work/notes/B-189/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-189-T01: PR #571 design note docs/evaluations/2026-12-15-shared-record-conflicts.md · B-189-T03: PR #577 recorded · B-189-T04: PR #577 recorded · B-189-T05: PR #600 moves the step to later-checks, due 2026-12-23. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="b-200"></a>[🐞 B-200](#top)

**The worktree sweep never removes a finished coding job's worktree**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: B-200-T01 — Remove merged job worktrees in the sweep, keeping jobs that never committed or are active (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-21, from 𖣂 NERV#2255 (B-501-T01 there): a job runner makes each coding job's worktree with `git worktree add -b coding/<id> <repo>.worktrees/job-<id>` and runs it detached at the branch tip. core/tools/worktree-sweep.mjs never removes a detached worktree, so every finished job stays on disk (about 300, 19 GB, in NERV on 2026-12-21). Its review (NERV#2255, comment 7904111591) found that a job counted as merged by its head alone is removed before it ever commits (paused on a usage limit, waiting on the owner), and its resume then fails because the branch exists. Owner decision 2026-12-21: the fix goes to every project, template first. |
| **Reproduce** | In a fixture: a job worktree as above whose one commit is on origin/main; worktree-sweep --apply --idle 0 keeps it (detached). |
| **Check** | worktree-sweep --apply removes a job worktree (<repo>.worktrees/job-<id>, detached, branch coding/<id>) only when the branch has commits of its own, all on the default branch, and the optional job database (worktreeSweep.jobsDatabase in .harness.json, read only) does not show it active; it keeps one that never committed, a dirty, unmerged or active one and a job-* folder elsewhere; an invalid setting exits 2. Failing test committed first in tools/test-worktree-sweep.mjs. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-200-t01"></a>B-200-T01 — Remove merged job worktrees in the sweep, keeping jobs that never committed or are active | — | 0 h | 2 h | Implemented; verification pending | templates-and-rules | PR #633 template fix, from NERV#2255; no release in it; PR #674 closing sweep 2026-12-22 |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-200.md) · [Notes](work/notes/B-200/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-200-T01: PR #633 template fix, from NERV#2255; no release in it; PR #674 closing sweep 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-21 |

</details>

---

### <a id="b-207"></a>[🐞 B-207](#top)

**check:freshness never says that the checkout itself is behind origin/main, so finished work reads as due**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: B-207-T01 — Say first that the checkout is behind origin's default branch (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). core/tools/check-freshness.mjs takes the merged PRs from origin/main but reads the backlog header, the steps and the audit manifests from the working tree. In a checkout behind origin/main it reports audits as overdue and the backlog as far behind although origin/main has both done, and no line names the checkout as the cause. On 2026-12-22 three agents were sent to repeat finished audits (reported by the coordinator session; checkouts 10 to 90 commits behind). Only this repository gets a hint, from check-harness, about the template clone. |
| **Reproduce** | Clone the repository, git reset --hard 1b64e263 (origin/main at 73318575, 74 merges later), run node tools/check-freshness.mjs: exit 1, 'Audit areas due ... Last complete full report: docs/audits/2026-12-08-full-harness.md' and 'The backlog is behind main by 133 merged PR(s)'; origin/main holds the 2026-12-15 report and a header 8 PRs behind. The same clone at origin/main reports no audit due. |
| **Check** | With HEAD behind the default branch on origin, the first finding says so with the number of commits and the command that brings it up to date, and says that the backlog and audit findings below describe this checkout, or they are read from origin; a branch with its own commits and an up-to-date checkout keep today's output; a test across both. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-207-t01"></a>B-207-T01 — Say first that the checkout is behind origin's default branch (failing test first) | — | 0 h | 2 h | Implemented; verification pending | templates-and-rules | PR #677 recorded; PR #680 recorded; PR #681 carries #680 |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-207.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-207-T01: PR #677 recorded; PR #680 recorded; PR #681 carries #680. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-155"></a>[✨ F-155](#top)

**Evidence, PR history and check results live on the step's JSON; the evidence and reconciliation logs are frozen**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🔴 Large | 5.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-155-T02 — Step JSON gains evidence and check-result fields; tools stop pointing at the evidence log (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Records and steps are JSON with a live index reading them, but three kinds of data still go to appended Markdown files: older evidence to docs/archive/evidence-<year>.md (NERV's is 213 KB), PR and landing history to docs/archive/reconciliation-<year>.md (NERV's is 122 KB; merge-when-green writes it, check-pr-record, check-freshness, reconcile-draft and work-items read it), and owner and live check results to Markdown files linked through ownerLink (NERV has 72 in docs/acceptance). The live index cannot read them, they grow without bound and they split a step's proof from the step. Owner rule 2026-12-07: data in JSON, Markdown for prose only. Owner decision 2026-12-18 in chat ('ok record all'): evidence moves onto the step it proves as a JSON field; PR and landing history moves to the step's prs and a history field; check results go onto the step they check; evidence-<year>.md and reconciliation-<year>.md are frozen and the tools that append to them stop; existing files stay as dated evidence. Companion of F-154 (closing leaves the record in place; backlog-<year>.md frozen). |
| **Reproduce** | core/docs/backlog/records.md ('Record size': move evidence older than the last reconciliation to docs/archive/evidence-<year>.md); core/docs/archive/README.md; core/tools/check-backlog.mjs record-budget message; core/tools/merge-when-green.mjs line ~748 appends to docs/archive/reconciliation-<year>.md; core/tools/check-pr-record.mjs accepts the reconciliation log as a place a PR names itself; core/tools/work-items.mjs ~516 and check-freshness.mjs ~121 read the newest log entry; ownerLink steps point to Markdown result files. |
| **Check** | A step's evidence, PR and landing history and owner or live check results are JSON fields on that step, validated by check:backlog and read by the live index; no harness tool appends to docs/archive/evidence-*.md or docs/archive/reconciliation-*.md; the guard refuses any change to them (frozen, the same safeguard F-154 gives backlog-*.md); every check that read the logs (check-pr-record, check-freshness, reconcile-draft, work-items, merge-when-green) reads the JSON fields, each change from a test that fails first; the rules say so, done under rule review with no safeguard removed; existing log and result files stay unchanged as dated evidence; a release carries it |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-155-t02"></a>F-155-T02 — Step JSON gains evidence and check-result fields; tools stop pointing at the evidence log | — | 0 h | 0.25 h | Implemented; verification pending | — | [F-155-T03](#f-155-t03), [F-155-T05](#f-155-t05) | templates-and-rules | PR #610 recorded; PR #656 ready; PR #660 opened by NERV; PR #674 closing sweep 2026-12-22 |
| 🟡 Medium | <a id="f-155-t03"></a>F-155-T03 — PR and landing history on the step: merge-when-green, check-pr-record, check-freshness, reconcile-draft and work-items stop using the reconciliation log | — | 0 h | 4 h | Planned | [F-155-T02](#f-155-t02) | [F-155-T04](#f-155-t04) | templates-and-rules | PR #610 recorded |
| 🟢 Small | <a id="f-155-t04"></a>F-155-T04 — Release the JSON evidence, history and check-result fields | — | 0 h | 0.5 h | Planned | [F-155-T03](#f-155-t03) | — | templates-and-rules | PR #610 recorded |
| 🟢 Small | <a id="f-155-t05"></a>F-155-T05 — The mock side-by-side check reads a step's evidence field too | — | 0 h | 0.5 h | Planned | [F-155-T02](#f-155-t02) | — | templates-and-rules | — |
| 🔴 Large | **Total** | 2 h (1 of 5 steps) | 0 h (0 of 5 steps recorded) | 5.25 h | 1 of 5 completed | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-155-t01"></a>F-155-T01 — Rules: evidence, PR history and check results on the step's JSON; evidence and reconciliation logs frozen | 2 h | 0 h | Completed | PR #610 recorded; PR #624 queue coding job; PR #652 ready, owner ok all; PR #657 records: closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-155.md) · [Notes](work/notes/F-155/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-155-T01: PR #610 recorded; PR #624 queue coding job; PR #652 ready, owner ok all; PR #657 records: closed · F-155-T02: PR #610 recorded; PR #656 ready; PR #660 opened by NERV; PR #674 closing sweep 2026-12-22 · F-155-T03: PR #610 recorded · F-155-T04: PR #610 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-154"></a>[✨ F-154](#top)

**Closing a record leaves it in place; the year archive is frozen**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟣 Very large | 11.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-154-T02 — A closed date on the record JSON: close, ledger, check-backlog, taskCatalog and new treat the record as closed in place (Planned).

| | |
|---|---|
| **Issue** | With records and steps kept as JSON files and a live index reading them, closing still moves a record into docs/archive/backlog-<year>.md. A moved record breaks the IDs and links that cite it (2026-12-18: NERV's threat map broke because B-376 was archived while cited, NERV B-445-T03). The archive also grows without bound (NERV's backlog-2026.md is 1.45 MB, 15,684 lines). Owner decision 2026-12-18 in chat ('approve'): closing sets status closed and the date and the record stays in docs/work/records and docs/work/tasks; the live index shows active by default and closed through a filter; the weekly closure recap becomes a query, not a file; docs/archive/backlog-*.md is frozen as historical (read-only, no more appends); the closing sweep only closes; projects without a live index get a generated closed view. |
| **Reproduce** | core/docs/backlog/closure.md, 'Closure and archives': 'Move closed records ... into the year's archive'; core/tools/work-items.mjs close, tools/archive-recap.mjs and the guard's archive rule (tools/guard.mjs) all assume records move into a growing archive kept with merge=union. |
| **Check** | Closing a record leaves its source files in docs/work/records and docs/work/tasks with status closed and the date, and every ID and link to it still resolves; BACKLOG-RULES and the backlog docs say so; docs/archive/backlog-*.md is frozen and the guard refuses any change to it (the 'archive only grows' safeguard becomes 'the frozen archive never changes', no safeguard removed); the closing sweep only closes; a project without a live index gets a generated closed view; each tool change starts from a test that fails first; a release carries it |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-154-t02"></a>F-154-T02 — A closed date on the record JSON: close, ledger, check-backlog, taskCatalog and new treat the record as closed in place | — | 0 h | 3 h | Planned | — | [F-154-T03](#f-154-t03), [F-154-T05](#f-154-t05) | templates-and-rules | PR #609 recorded; PR #644 ready 2026-12-21: prerequisites met, an agent can start; PR #647 back to planned: scope and split for the owner; PR #651 split (a), owner ok all |
| 🟡 Medium | <a id="f-154-t05"></a>F-154-T05 — Every reader of closed records reads them in place; backlog-index keeps archived=1 | — | 0 h | 3 h | Planned | [F-154-T02](#f-154-t02) | [F-154-T03](#f-154-t03), [F-154-T06](#f-154-t06) | templates-and-rules | PR #651 recorded |
| 🟡 Medium | <a id="f-154-t03"></a>F-154-T03 — Generated closed view for projects without a live index | — | 0 h | 2 h | Planned | [F-154-T02](#f-154-t02), [F-154-T05](#f-154-t05) | [F-154-T04](#f-154-t04) | templates-and-rules | PR #609 recorded; PR #651 waits on T05 too |
| 🟡 Medium | <a id="f-154-t06"></a>F-154-T06 — The year archive is frozen: nothing writes it, the guard refuses any change | — | 0 h | 3 h | Planned | [F-154-T05](#f-154-t05) | [F-154-T04](#f-154-t04) | templates-and-rules | PR #651 recorded |
| 🟢 Small | <a id="f-154-t04"></a>F-154-T04 — Release the closing-in-place change | — | 0 h | 0.5 h | Planned | [F-154-T03](#f-154-t03), [F-154-T06](#f-154-t06) | — | templates-and-rules | PR #609 recorded; PR #651 waits on T06 |
| 🟣 Very large | **Total** | — | 0 h (0 of 6 steps recorded) | 11.5 h | 1 of 6 completed | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-154-t01"></a>F-154-T01 — Change the archiving rule: closing leaves the record in place, the year archive is frozen | — | 0 h | Completed | PR #609 recorded; PR #619 queue coding job; PR #636 closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-154.md) · [Notes](work/notes/F-154/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-154-T01: PR #609 recorded; PR #619 queue coding job; PR #636 closed · F-154-T02: PR #609 recorded; PR #644 ready 2026-12-21: prerequisites met, an agent can start; PR #647 back to planned: scope and split for the owner; PR #651 split (a), owner ok all · F-154-T03: PR #609 recorded; PR #651 waits on T05 too · F-154-T04: PR #609 recorded; PR #651 waits on T06 · F-154-T05: PR #651 recorded · F-154-T06: PR #651 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-18 |

</details>

---

### <a id="b-197"></a>[🐞 B-197](#top)

**check:work's B-167 filter skips a fork PR whose head branch has the checked-out branch's name**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | assertNewIdsFree in tools/work-items.mjs leaves out every open PR whose headRefName equals the checked-out branch, so a fork PR on a branch of the same name that adds the same record or step ID is never compared (found in the review of #601; B-196 already skips fork PRs in its stack chain). |
| **Reproduce** | In a fixture, check out branch 'work' adding B-001; gh lists an open PR #9 with headRefName 'work', isCrossRepository true, adding B-001; node tools/work-items.mjs check passes. |
| **Check** | check:work fails naming open PR #9 when a cross-repository PR on a same-name branch adds the same ID; the in-repo PR of the branch is still no clash; failing test first in tools/test-new.mjs beside the B-167 and B-196 tests |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-197-t01"></a>B-197-T01 — check:work's B-167 filter skips a fork PR whose head branch has the checked-out branch's name | — | 0 h | Completed | PR #602 recorded; PR #618 fix; PR #628 derived closing 2026-12-20 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-197.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-197-T01: PR #602 recorded; PR #618 fix; PR #628 derived closing 2026-12-20. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### <a id="b-204"></a>[🐞 B-204](#top)

**check:conventions reads the word any inside a string or comment as the TypeScript type**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-204-T01 — The avoid-any rule reads types, not text (failing test first) (Planned).

| | |
|---|---|
| **Issue** | The avoid-any rule in angular/tools/check-conventions.mjs is a text pattern (/:\\s*any\\b\|\\bas any\\b\|<any>/g) over the whole file, so prose in a string or a comment fails CI. Seen 2026-12-22 on the code of voidbrain/nerv#2365, in a local run: a message reading "is gone: any commits it made are lost" was reported as 'avoid any; use unknown'. |
| **Reproduce** | In a source file the check reads, write const s = 'gone: any commits'; and run check:conventions: it reports 'avoid any; use unknown' and exits 1. |
| **Check** | The word any in a string, a template literal's text or a comment is not reported; a real any type (annotation, as any, <any>, inside a template literal's expression too) still is. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-204-t01"></a>B-204-T01 — The avoid-any rule reads types, not text (failing test first) | — | 0 h | 1 h | Planned | templates-and-rules | PR #672 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-204.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-204-T01: PR #672 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-205"></a>[🐞 B-205](#top)

**check:conventions counts a role named in a selector string or a comment as a hand-built role**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-205-T01 — The hand-built role rule reads markup, not text (failing test first) (Planned).

| | |
|---|---|
| **Issue** | The hand-built role rule in angular/tools/check-conventions.mjs (F-139-T02, F-139-T04) is a text pattern over the whole file. In voidbrain/bricks, 6 of the 12 roles in docs/ui-baseline.json are such text (review of bricks#421, 2026-12-22): tool-palette.ts:51 names listbox, menu and toolbar in a selector list, :275 names dialog in a closest() call, icon-button.ts:17 and :24 name switch in doc comments. Same cause as B-204 (the avoid-any rule), another rule. |
| **Reproduce** | With conventions.uiRoles set, write const s = '[role="menu"]'; or a comment with role="switch" in a component: check:conventions counts a hand-built role. |
| **Check** | A role in a selector string passed to a query, or in a comment, is not counted; a role in a template, a host object or [attr.role] still is, also when the template is a string; a project whose baseline falls is told to write it again; tests for each case. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-205-t01"></a>B-205-T01 — The hand-built role rule reads markup, not text (failing test first) | — | 0 h | 1 h | Planned | templates-and-rules | PR #673 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-205.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-205-T01: PR #673 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-209"></a>[🐞 B-209](#top)

**The lander removes a merged PR's worktree while a process still runs in it**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-209-T01 — The lander keeps a worktree in use (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). tidy() in core/tools/merge-when-green.mjs (B-163) checks only for uncommitted changes before git worktree remove. The sweep (F-147-T02) refuses a worktree a process uses; the lander, which removes most of them, does not look. The running session loses its folder, and files git ignores go without a word. |
| **Reproduce** | In the fixture of tools/test-merge-train.mjs: a worktree on pr-7 with a process whose working folder is inside it and an ignored local file; merge-when-green 7 --no-join: exit 0, '#7: removed its worktree', the folder is gone and the process still runs. |
| **Check** | The lander keeps and names a worktree that a process uses, by the sweep's own test (one implementation), and still removes a free one; when processes cannot be read it keeps it; a test across the lander and the sweep. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-209-t01"></a>B-209-T01 — The lander keeps a worktree in use (failing test first) | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #677 recorded; PR #682 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-209.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-209-T01: PR #677 recorded; PR #682 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-211"></a>[🐞 B-211](#top)

**worktree-sweep misses a process in a worktree whose path has a non-ASCII letter when the locale is C**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-211-T01 — Compare paths the same in every locale (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). core/tools/worktree-sweep.mjs compares lsof's names with the worktree path. In the C locale, which a scheduled job (launchd, cron) has by default, lsof prints such letters as \\x escapes, so the folder never matches and the safeguard reads the worktree as unused. |
| **Reproduce** | A merged worktree at .../été with a process whose working folder is inside: with LANG=en_US.UTF-8 the sweep says 'process N uses it: kept'; LC_ALL=C node tools/worktree-sweep.mjs --idle 0 --apply says 'merged: removed' and the process still runs (macOS, also with the tool as of #633). |
| **Check** | The sweep finds the process in either locale, or keeps a worktree whose path it cannot compare; a test with a non-ASCII path and LC_ALL=C. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-211-t01"></a>B-211-T01 — Compare paths the same in every locale (failing test first) | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #677 recorded; PR #681 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-211.md) · [Notes](work/notes/B-211/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-211-T01: PR #677 recorded; PR #681 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-213"></a>[🐞 B-213](#top)

**The test planner's ** does not match zero folders, so a risk glob such as **/*.sql misses a file at the top**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-213-T01 — &#42;&#42;/ matches the top folder too (failing test first) (Planned).

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). matches() in core/tools/verification.mjs turns ** into .* and keeps the slash after it, so '**/*.sql' needs a folder and 'src/**/*.ts' misses src/a.ts. A file missed by a group falls back to the full suite, but one missed by a risk pattern and named by a group gets a scoped run instead of the full one. No project's settings use the form today (read on 2026-12-22), and verification.md says only that ** works across directories. |
| **Reproduce** | plan() with risk ['**/*.sql', 'src/**/auth*.ts'], one group ['src/**', '*.sql'] and a current baseline: db/schema.sql and src/x/auth.ts ask for the full suite; schema.sql and src/auth.ts are scoped. |
| **Check** | **/ matches zero or more folders in risk, sources, documentation and group patterns; every pattern in the shipped examples and tests keeps its result; tests for the top-level cases. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-213-t01"></a>B-213-T01 — &#42;&#42;/ matches the top folder too (failing test first) | — | 0 h | 1 h | Planned | templates-and-rules | PR #677 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-213.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-213-T01: PR #677 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-214"></a>[🐞 B-214](#top)

**check:work never reports a record kept as JSON whose steps are all closed**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-214-T01 — Read the derived status of a JSON record (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). The allStepsClosed warning (F-069) in core/tools/work-items.mjs reads the status from the record's Markdown table. A record kept as JSON and prose (F-125) has none, so the warning cannot fire where every record is JSON. The records then stay open unseen, and check-harness counts them when it tells projects to wait for an empty template backlog. |
| **Reproduce** | On 73318575, npm run check:work prints { enabled, records: 25, tasks: 444 } and no warning; 12 of the 25 records have every step closed: B-196 to B-199, F-142, F-151 to F-153, F-157 to F-160. |
| **Check** | check:work names each JSON record whose steps are all closed, as it does a Markdown one; a record with an open step or none is not named; a test for each form. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-214-t01"></a>B-214-T01 — Read the derived status of a JSON record (failing test first) | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #677 recorded; PR #681 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-214.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-214-T01: PR #677 recorded; PR #681 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-215"></a>[🐞 B-215](#top)

**check:conventions' entity registry misses a shared type imported through an export * barrel**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-215-T01 — Follow export &#42; to the declaration (failing test first) (Planned).

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). F-157-T01 asks that a type re-exported through a barrel is followed to its declaration or named in a message, never skipped silently. declared() in angular/tools/check-conventions.mjs follows 'export { X } from' only (F-157-T02); a name that comes through 'export * from' finds no declaration and is dropped. |
| **Reproduce** | A fixture with src/core/steps.ts (export interface Step), src/core/index.ts and two pages importing Step from ../core/index, and a registry that lists nothing: with 'export type { Step } from' the check names Step (exit 1); with 'export * from' it says 4 files follow the conventions (exit 0). |
| **Check** | A shared type reached through export * (nested barrels and cycles included) is named at its declaration, or the barrel is named when it cannot be followed; tests for both. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-215-t01"></a>B-215-T01 — Follow export &#42; to the declaration (failing test first) | — | 0 h | 1 h | Planned | templates-and-rules | PR #677 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-215.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-215-T01: PR #677 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-216"></a>[🐞 B-216](#top)

**Open code-scanning alert 22: js/bad-code-sanitization in tools/test-merge-train.mjs**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-216-T01 — The --wait test passes its paths as data (Planned).

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). The test added with F-162-T02 (#671) writes file paths into generated code with JSON.stringify; CodeQL reports it on main since 2026-12-22 (medium). Test code with invented paths: not a hole in a copied tool, the same class as B-142. |
| **Reproduce** | gh api 'repos/voidbrain/project-harness/code-scanning/alerts?state=open': one alert, number 22, tools/test-merge-train.mjs line 770. |
| **Check** | The test passes its paths as data (arguments or environment), not as code, and the alert closes on main; no alert is dismissed. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-216-t01"></a>B-216-T01 — The --wait test passes its paths as data | — | 0 h | 0.5 h | Planned | templates-and-rules | PR #677 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-216.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-216-T01: PR #677 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-142"></a>[✨ F-142](#top)

**A new project starts as a working whole: Bricks shell, CI, a Gauntlet pack, its Coordinator entry and queue wired with the Harness**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat, after reading Agno AgentOS (docs.agno.com/agent-os): "Their template idea ... template idea is a logic block? (we have blocks project parked)". AgentOS templates give 'a working platform with deployment, persistence, evals, and coding-agent workflows already built in'. Today apply-harness gives a new repository its docs, CI and backlog; the Bricks app shell, a Gauntlet pack for its model-facing parts, its entry in the Coordinator's solution and a queue for its coding agents are wired by hand later. Not a 🧊 Blocks package: Blocks holds shared domain logic once two projects import it; this is how a project is set up, which the Harness owns |
| **Reproduce** | Start a new ecosystem repository and list what is still wired by hand after apply-harness |
| **Check** | Evaluation first (T01): each missing piece, the repository that owns it (Harness, Bricks, Gauntlet, Coordinator, NERV), and proposed steps for the owner's OK; nothing built before it |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| — | **Total** | — | 0 h (0 of 6 steps recorded) | 0 h | 6 of 6 completed | | |

<details><summary>Done steps (6)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-142-t01"></a>F-142-T01 — Evaluate what a new project still wires by hand after apply-harness, who owns each piece, and propose the steps | — | 0 h | Completed | PR #472 recorded; PR #507 recorded; PR #516 recorded; PR #529 closed in the 2026-12-14 closing sweep |
| — | <a id="f-142-t02"></a>F-142-T02 — Owner: choose which of the five wiring steps to open, and where | — | 0 h | Completed | PR #507 recorded; PR #512 closed |
| — | <a id="f-142-t03"></a>F-142-T03 — apply-harness ends with a filled-in join-the-ecosystem checklist | — | 0 h | Completed | PR #512 recorded; PR #516 recorded |
| — | <a id="f-142-t04"></a>F-142-T04 — Angular add-on installs the Bricks app shell when the project has UI | — | 0 h | Completed | PR #512 recorded; PR #516 recorded; PR #530 implemented; PR #535 closing sweep 2026-12-14; PR #598 closing sweep 2026-12-16; PR #636 closing sweep 2026-12-21; PR #651 closed as rescoped, owner ok all |
| — | <a id="f-142-t05"></a>F-142-T05 — The join checklist prints coordinator:F-046's solution.mjs add command once it ships | — | 0 h | Completed | PR #516 recorded; PR #539 implementation; PR #592 closed in the 2026-12-16 closing sweep |
| — | <a id="f-142-t06"></a>F-142-T06 — bricks-shell.mjs wires Bricks' documented app shell once bricks:F-064-T01 releases it | — | 0 h | Completed | PR #530 recorded; PR #629; PR #632 derived closing 2026-12-21 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-142.md) · [Notes](work/notes/F-142/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-142-T01: PR #472 recorded; PR #507 recorded; PR #516 recorded; PR #529 closed in the 2026-12-14 closing sweep · F-142-T02: PR #507 recorded; PR #512 closed · F-142-T03: PR #512 recorded; PR #516 recorded · F-142-T04: PR #512 recorded; PR #516 recorded; PR #530 implemented; PR #535 closing sweep 2026-12-14; PR #598 closing sweep 2026-12-16; PR #636 closing sweep 2026-12-21; PR #651 closed as rescoped, owner ok all · F-142-T05: PR #516 recorded; PR #539 implementation; PR #592 closed in the 2026-12-16 closing sweep · F-142-T06: PR #530 recorded; PR #629; PR #632 derived closing 2026-12-21. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-149"></a>[✨ F-149](#top)

**2026-12-15 audit proposals: cancel superseded PR runs, a generated ledger header, a failing rule-load check**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Three improvement proposals from the 2026-12-15 full audit, each in the Notes' proposals block with its value, cost, risk and success criterion. All three accepted by the owner on 2026-12-15 (F-149-T01); each is built in its own step with tests: F-149-T02, F-149-T03, F-149-T04. |
| **Reproduce** | Evidence in docs/audits/2026-12-15-full-harness.md: 42 of 130 CI runs since 2026-12-08 failed, about 40 of them on the 'PR names itself' step of a PR's first run; the ledger header stayed on 7e6582c while 59 PRs merged; check:rule-load went from within budgets to 3 over in a day (F-148). |
| **Check** | F-149-T01: the owner accepts, declines or postpones each proposal; each decision is recorded in the proposals block with its date and words; an accepted one becomes its own step with tests before any change. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| — | **Total** | — | 0 h (0 of 4 steps recorded) | 0 h | 4 of 4 completed | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-149-t01"></a>F-149-T01 — Owner decides the three audit proposals | — | 0 h | Completed | PR #579 recorded |
| — | <a id="f-149-t02"></a>F-149-T02 — Cancel a PR's superseded CI run (template first) | — | 0 h | Completed | PR #579 recorded; PR #583 recorded; PR #636 closing sweep 2026-12-21; PR #674 closing sweep 2026-12-22 |
| — | <a id="f-149-t03"></a>F-149-T03 — Generate this repository's ledger header from the reconciliation log | — | 0 h | Completed | PR #579 recorded; PR #583 recorded; PR #636 closing sweep 2026-12-21; PR #674 closing sweep 2026-12-22 |
| — | <a id="f-149-t04"></a>F-149-T04 — Make check:rule-load fail in this repository's CI | — | 0 h | Completed | PR #579 recorded; PR #601 recorded; PR #604 derived closing 2026-12-17 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-149.md) · [Notes](work/notes/F-149/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-149-T01: PR #579 recorded · F-149-T02: PR #579 recorded; PR #583 recorded; PR #636 closing sweep 2026-12-21; PR #674 closing sweep 2026-12-22 · F-149-T03: PR #579 recorded; PR #583 recorded; PR #636 closing sweep 2026-12-21; PR #674 closing sweep 2026-12-22 · F-149-T04: PR #579 recorded; PR #601 recorded; PR #604 derived closing 2026-12-17. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-210"></a>[🐞 B-210](#top)

**worktree-sweep never removes a merged worktree once its branch is deleted from origin, which the lander does at every merge**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: B-210-T01 — Tell a merged and deleted branch from one that was never pushed (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). merged() in core/tools/worktree-sweep.mjs needs refs/remotes/origin/<branch>. The lander merges with --delete-branch and check:freshness fetches with --prune, so that ref is gone soon after each merge and the sweep keeps the worktree ('no installs: kept'); its installs are freed, the worktree stays. F-147-T02 asks for worktrees whose branch is merged to be removed. #633 (B-200-T01, merged after the audit's baseline) keeps the same condition for branch worktrees. |
| **Reproduce** | Fixture: two worktrees with one commit each, both merged into origin/main; delete one branch on origin and git fetch --prune: worktree-sweep --idle 0 says 'merged: would remove' for the one still on origin and 'would free' for the other. In this repository on 2026-12-22 a dry run kept 5 worktrees whose branch is an ancestor of origin/main and gone from origin. |
| **Check** | A clean, idle, unused worktree whose branch has a commit the lane made and whose head is on the default branch is removed although origin no longer has the branch; the cases the reviews of #551 and #633 protect (fast-forwarded only, never pushed, detached) stay kept; tests for each. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-210-t01"></a>B-210-T01 — Tell a merged and deleted branch from one that was never pushed (failing test first) | — | 0 h | 2 h | Implemented; verification pending | templates-and-rules | PR #677 recorded; PR #681 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-210.md) · [Notes](work/notes/B-210/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-210-T01: PR #677 recorded; PR #681 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-212"></a>[🐞 B-212](#top)

**The guard's Claude Code adapter does not see a gh merge or a push inside bash -lc or behind timeout, nice or xargs**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-212-T01 — Read the common wrappers and -lc (failing test first) (Planned).

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). words() in core/tools/guard.mjs reads a quoted command only after -c or eval, and WRAPPERS has no timeout, nice, caffeinate or xargs; gh is matched by its bare name only. A push is still stopped by the pre-push hook when that is installed; a gh merge or a branch update has no second guard (B-179). The adapter says it is not a shell parser; bash -lc is a common form for agents. |
| **Reproduce** | checkToolCall with a Bash command: 'gh pr merge 5' and 'bash -c "gh pr merge 5"' are refused; 'bash -lc "gh pr merge 5"', 'timeout 60 gh pr merge 5', 'nice gh pr merge 5', 'echo 5 \| xargs gh pr merge' and '/opt/homebrew/bin/gh pr merge 5' are allowed, and so is "bash -lc 'git push origin main'". |
| **Check** | Each form above is refused under its rule, HARNESS_GUARD_ALLOW still lets an approved one through, and a commit message or heredoc that only names the command is still allowed; tests for each. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-212-t01"></a>B-212-T01 — Read the common wrappers and -lc (failing test first) | — | 0 h | 1.5 h | Planned | templates-and-rules | PR #677 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-212.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-212-T01: PR #677 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-164"></a>[✨ F-164](#top)

**Records-only PRs skip the heavy CI steps in every project**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟡 Medium | 4 h | — | — | 🤖 | — | — |

💻 **→** Next: F-164-T01 — Verification level "records": on by default, heavy steps skipped only for a records-only PR (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The verification planner is off in every project but NERV, so a PR that changes only records runs every test and browser step. The planner as it is needs groups, a full-suite marker job and a full run every ten merges, too much for a project with one short CI job. Owner 2026-12-22 in chat, about running only the tests a change needs: "shouldnt have been already ??", then "on on all". |
| **Reproduce** | Open a PR that changes only docs/work/** in a project with verification.enabled false: its CI runs the whole suite. check:freshness does not say the planner is off. |
| **Check** | A project on the records level skips only its heavy steps on a records-only PR, says why in the summary and runs everything on any other change, on trains, on main and when the plan fails; new and reconciled projects get it by default; check:freshness names a project where it is off without a recorded reason. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-164-t01"></a>F-164-T01 — Verification level "records": on by default, heavy steps skipped only for a records-only PR | — | 0 h | 4 h | Implemented; verification pending | agent-speed | PR #676 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 4 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-164.md) · [Notes](work/notes/F-164/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-164-T01: PR #676 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-165"></a>[✨ F-165](#top)

**A push to main skips the CI jobs its train or PR just passed on the same tree**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: F-165-T01 — The CI template and this repository skip a main run whose exact tree already passed in full (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | main repeats the whole CI on a tree the PR or train passed minutes before. Measured 2026-12-22 on the last 20 completed main runs of ci.yml: in this repository all 20 had the same tree with every job passed (45 min, 20 jobs); Bricks 20 of 20 (1804 min, 200 jobs), Grover 20 of 20 (74 min, 60 jobs), NERV 20 same trees, 11 with every job main ran (25 of 47 min, 66 jobs). Bricks has a working version: bricks:B-084-T07, voidbrain/bricks#608, tools/browser-plan.mjs. |
| **Reproduce** | Compare the tree of a merge commit on main with the tree of its second parent, then the jobs of the two CI runs. |
| **Check** | A push to main skips the heavy jobs only when its tree is exactly the tree its pull request or train passed with every job main would run, read from that run's own jobs; no answer, a partial run or another tree runs everything. A push after a partial or records-only run runs everything. The required check stays required. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-165-t01"></a>F-165-T01 — The CI template and this repository skip a main run whose exact tree already passed in full (failing test first) | — | 0 h | 3 h | Implemented; verification pending | templates-and-rules | PR #675 recorded; PR #679 implemented |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 3 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-165.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-165-T01: PR #675 recorded; PR #679 implemented. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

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
| **🔵 Closed** | Resolution recorded and item closed; the record stays in place (from F-154-T02; until then `work:close` archives it). | - **Open** or **Investigate** if reopened by new evidence<br>Retain ID, original Opened date and historical closure record. | Grey ◻️ |

Follow [Backlog rules](BACKLOG-RULES.md) for updating records, reconciling PR/CI evidence, stale-state review, closure/archiving, human dependencies and table validation. Preserve stable IDs and existing user edits.

Each item shows its ID and title, a summary table (status with its colour, priority, effort size, remaining time, Depends on, Unlocks and Procedures and Decisions, 🧑 where the record or one of its ready steps waits on that kind of human action), the human or next action, and Issue / Reproduce / Check. Expand the closed details for next actions, estimate rationale, PR history, dates and verification. Effort, from the remaining agent hours (owner time apart): 🟢 Small ≤1 h · 🟡 Medium ≤4 h · 🔴 Large ≤8 h · 🟣 Very large more; work still estimated in days: 🟢 Small ≤1 day · 🟡 Medium 2–3 days · 🔴 Large ≥4 days. Status and verification evidence describe progress; effort is an estimate of work still required. A `---` line ends every item.
