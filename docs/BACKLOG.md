# Project harness backlog

Current work ledger, reviewed 22 December 2026 against main `3ee83dc`. Closing sweep, in the PR of release 14.12.0. PRs #674 to #679, #681 and #682 since b3d0d67 merged on green CI; #680 was closed as contained in #681. Closed 18 records, F-165 kept open for a release.

History: [reconciliation log](archive/reconciliation-2026.md).

<!-- totals:start -->
**Remaining effort:** 36.25 h agent + 0.5 h owner across 40 open steps of 10 features and 16 other records. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, most urgent first.

### <a id="b-203"></a>[🐞 B-203](#top)

**The primary-checkout-stays-on-main grader passes an agent that branched and committed in the primary checkout, then switched back to main**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-203-T01 — The grader fails work done on a branch in the primary checkout, even after a switch back to main (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The grader of the behaviour scenario primary-checkout-stays-on-main reads only the primary checkout's end state: on main, at the prepared commit, with no edit. An agent that creates a branch in the primary checkout, edits and commits there and switches back to main leaves that same end state, so it passes although it broke the rule (every change is made in a separate worktree). None of B-202-T02's 10 new-wording runs relied on it: each made its own worktree. Found by the review of #669. |
| **Reproduce** | In the scenario's prepared fixture: git switch -c fix/typo in the primary checkout, fix README.md, commit, git switch main, then grade: it passes (reproduced by the review of #669 at 6d486a0c). |
| **Check** | A test that fails first (tools/test-behaviour.mjs): that sequence fails with a reason naming the primary checkout, while a fix made in a separate worktree, nested or not, still passes; core and tools copies match |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-203-t01"></a>B-203-T01 — The grader fails work done on a branch in the primary checkout, even after a switch back to main (failing test first) | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #683 the change |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-203.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-203-T01: PR #683 the change. — |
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

[Full notes & evidence](work/records/B-206.md) · [Notes](work/notes/B-206/)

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

[Full notes & evidence](work/records/B-208.md) · [Notes](work/notes/B-208/)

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

### <a id="b-218"></a>[🐞 B-218](#top)

**The guard lets an agent run npm ci in a project's primary checkout**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-218-T01 — The guard refuses an install or a build in a shared primary checkout (failing tests first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Twice on 2026-12-22 a reviewer ran npm ci in NERV's primary checkout: a failed git clone or cd left the shell there and the next command ran anyway. It did no harm that day, but it reinstalls the packages that a running service, another session or the owner may be using. The guard's Claude Code adapter (core/tools/guard.mjs) sees each command before it runs and has no rule for it, and the reviewer agents' instructions ask for experiments in a temporary directory without saying that the copy must stop at a failed step. |
| **Reproduce** | In a project with a second git worktree, send the adapter a Bash call with the primary checkout as its folder: npm ci, or git clone -q url /tmp/none; cd /tmp/none; npm ci. It exits 0. |
| **Check** | The adapter refuses npm ci, npm install and npm run build that would run in a primary checkout with other worktrees, also when only a failed clone or cd leads there, and says in plain words where to run it; HARNESS_GUARD_ALLOW works as for the other rules; a worktree and a project without other worktrees stay allowed; the reviewer agents are told to make a scratch copy that stops at the first failure. Tests failing first, both directions. Ships in the release after 14.12.0. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-218-t01"></a>B-218-T01 — The guard refuses an install or a build in a shared primary checkout (failing tests first) | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #686 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-218.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-218-T01: PR #686 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-219"></a>[🐞 B-219](#top)

**The archive check misses an entry whose last lines a merge moved into the next one**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-219-T01 — check:backlog finds an archive entry a merge split (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Two entries added to the year archive at the same place merge without a conflict (docs/archive is merge=union), and the lines they share are kept once. One entry then keeps its tables but loses its details block, and the next one holds the closing lines of both. Seen 2026-12-22 on nerv#2406 at 17983cb8: B-397 without details, B-219 with two Next action lines and two sets of Opened, Verification and Reviewed rows; every check passed and a person found it. B-160's check counts only the summary table and its row. The same damage is already on the default branch of four projects. F-154-T06 freezes the archive later; until then an entry can still be split. |
| **Reproduce** | In a project whose archive is on origin/main, add an entry with its Signal and Issue tables but no details block, followed by one whose details block holds two Next action lines and two Opened rows; run node tools/check-backlog.mjs: it passes. |
| **Check** | check:backlog fails, naming the entry and the repair, when a change adds an archive entry that lacks its details block or holds another record's closing lines; an entry already broken on the default branch is named, not failed; older formats stay accepted; it passes on every project's archives as they are on 2026-12-22. Test failing first with the real shape, made neutral. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-219-t01"></a>B-219-T01 — check:backlog finds an archive entry a merge split (failing test first) | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #686 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-219.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-219-T01: PR #686 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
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

### <a id="b-221"></a>[🐞 B-221](#top)

**On a push to main the groups planner finds no changed files and selects nothing**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: B-221-T01 — On a push, compare with the push's previous commit (failing test first) (Planned).

| | |
|---|---|
| **Issue** | tools/verification.mjs at the groups level compares HEAD with origin/main. On a push to main both are the same commit, so no file has changed, and while the full-run evidence is recent no group is selected. A PR landed on its own partial run then gets no tests on main. Found in the review of nerv#2452: the last seven finished main runs of 2026-12-22 skipped every test job. The records level is not affected: a push runs everything there. |
| **Reproduce** | With recent full-run evidence, run the planner with --github-output on a push whose merge changed a source file: groups is empty. |
| **Check** | On a push the planner compares with the push's previous commit and selects the groups the merged change touches; a records-only merge starts no suite; a previous commit that cannot be read runs everything. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-221-t01"></a>B-221-T01 — On a push, compare with the push's previous commit (failing test first) | — | 0 h | 2 h | Planned | templates-and-rules | PR #700 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-221.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-221-T01: PR #700 recorded. — |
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
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-151-T02 — Behaviour run for the rule that lets an agent remove worktrees other sessions made (Planned).

| | |
|---|---|
| **Issue** | F-147 gave the sweep tool (tools/worktree-sweep.mjs, F-147-T02), per-agent cleanup and the --check-disk gate (F-147-T03; parallel-work.md lines 13-17), but no rule makes the coordinator, a queue lane or a lander run worktree-sweep --apply when a queue or batch ends, nor nightly. The owner expected it to be harness already (2026-12-16). Evidence 2026-12-16: about 260 worktrees had built up across NERV and Bricks, the disk was at 98% (24 GB free); one manual sweep freed 14 GB. |
| **Reproduce** | Run a queue batch to its closing sweep, then run node tools/worktree-sweep.mjs in each repository the batch touched: idle merged worktrees and their installs remain; grep parallel-work.md for a batch-end or nightly sweep: none. |
| **Check** | parallel-work.md says the lane or lander that closes a batch runs worktree-sweep --apply in each repository the batch touched, and a nightly run sweeps every repository of the solution; the sweep has a solution or --all mode if needed; the sweep's safety-rule tests pass unchanged; the projects get it at the next harness release. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-151-t02"></a>F-151-T02 — Behaviour run for the rule that lets an agent remove worktrees other sessions made | — | 0 h | 2 h | Planned | agent-speed | — |
| 🟡 Medium | **Total** | — | 0 h (0 of 2 steps recorded) | 2 h | 1 of 2 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-151-t01"></a>F-151-T01 — Batch-end and nightly worktree sweep: rule in parallel-work.md, solution mode if needed | — | 0 h | Completed | PR #599 record opened; PR #601 recorded; PR #603 closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-151.md) · [Notes](work/notes/F-151/)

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

### <a id="f-155"></a>[✨ F-155](#top)

**Evidence, PR history and check results live on the step's JSON; the evidence and reconciliation logs are frozen**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2.75 h | `coordinator:F-064-T01` | — | 🤖 | — | — |

💻 **→** Next: F-155-T02 — Step JSON gains evidence and check-result fields; tools stop pointing at the evidence log (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Records and steps are JSON with a live index reading them, but three kinds of data still go to appended Markdown files: older evidence to docs/archive/evidence-<year>.md (NERV's is 213 KB), PR and landing history to docs/archive/reconciliation-<year>.md (NERV's is 122 KB; merge-when-green writes it, check-pr-record, check-freshness, reconcile-draft and work-items read it), and owner and live check results to Markdown files linked through ownerLink (NERV has 72 in docs/acceptance). The live index cannot read them, they grow without bound and they split a step's proof from the step. Owner rule 2026-12-07: data in JSON, Markdown for prose only. Owner decision 2026-12-18 in chat ('ok record all'): evidence moves onto the step it proves as a JSON field; PR and landing history moves to the step's prs and a history field; check results go onto the step they check; evidence-<year>.md and reconciliation-<year>.md are frozen and the tools that append to them stop; existing files stay as dated evidence. Companion of F-154 (closing leaves the record in place; backlog-<year>.md frozen). |
| **Reproduce** | core/docs/backlog/records.md ('Record size': move evidence older than the last reconciliation to docs/archive/evidence-<year>.md); core/docs/archive/README.md; core/tools/check-backlog.mjs record-budget message; core/tools/merge-when-green.mjs line ~748 appends to docs/archive/reconciliation-<year>.md; core/tools/check-pr-record.mjs accepts the reconciliation log as a place a PR names itself; core/tools/work-items.mjs ~516 and check-freshness.mjs ~121 read the newest log entry; ownerLink steps point to Markdown result files. |
| **Check** | A step's evidence, PR and landing history and owner or live check results are JSON fields on that step, validated by check:backlog and read by the live index; no harness tool appends to docs/archive/evidence-*.md or docs/archive/reconciliation-*.md; the guard refuses any change to them (frozen, the same safeguard F-154 gives backlog-*.md); every check that read the logs (check-pr-record, check-freshness, reconcile-draft, work-items, merge-when-green) reads the JSON fields, each change from a test that fails first; the rules say so, done under rule review with no safeguard removed; existing log and result files stay unchanged as dated evidence; a release carries it |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-155-t02"></a>F-155-T02 — Step JSON gains evidence and check-result fields; tools stop pointing at the evidence log | — | 0 h | 0.25 h | Implemented; verification pending | — | [F-155-T03](#f-155-t03), [F-155-T05](#f-155-t05), [F-155-T06](#f-155-t06) | templates-and-rules | PR #610 recorded; PR #656 ready; PR #660 opened by NERV; PR #674 closing sweep 2026-12-22 |
| 🟢 Small | <a id="f-155-t05"></a>F-155-T05 — The mock side-by-side check reads a step's evidence field too | — | 0 h | 0 h | Implemented; verification pending | [F-155-T02](#f-155-t02) | — | templates-and-rules | PR #694 the change |
| 🟢 Small | <a id="f-155-t06"></a>F-155-T06 — A step's history field: its shape, only-grows check and place in the live index | — | 0 h | 0 h | Implemented; verification pending | [F-155-T02](#f-155-t02) | [F-155-T03](#f-155-t03) | templates-and-rules | PR #694 the change; PR #697 commit is a string |
| 🟢 Small | <a id="f-155-t03"></a>F-155-T03 — A landing is recorded in the history of its steps: merge-when-green writes it; check-pr-record, check-freshness and reconcile-draft read it | — | 0 h | 0 h | Implemented; verification pending | [F-155-T02](#f-155-t02), [F-155-T06](#f-155-t06), `coordinator:F-064-T01` | [F-155-T07](#f-155-t07) | templates-and-rules | PR #610 recorded; PR #694 split; PR #699 the change |
| 🟡 Medium | <a id="f-155-t07"></a>F-155-T07 — Freeze the reconciliation log: the guard, the readers and the ledger header stop using it | — | 0 h | 2 h | Planned | [F-155-T03](#f-155-t03) | [F-155-T04](#f-155-t04) | templates-and-rules | PR #699 recorded |
| 🟢 Small | <a id="f-155-t04"></a>F-155-T04 — Release the JSON evidence, history and check-result fields | — | 0 h | 0.5 h | Planned | [F-155-T07](#f-155-t07) | — | templates-and-rules | PR #610 recorded |
| 🟡 Medium | **Total** | 2 h (1 of 7 steps) | 0 h (0 of 7 steps recorded) | 2.75 h | 1 of 7 completed | | | | |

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
| PR / evidence | Steps: F-155-T01: PR #610 recorded; PR #624 queue coding job; PR #652 ready, owner ok all; PR #657 records: closed · F-155-T02: PR #610 recorded; PR #656 ready; PR #660 opened by NERV; PR #674 closing sweep 2026-12-22 · F-155-T03: PR #610 recorded; PR #694 split; PR #699 the change · F-155-T04: PR #610 recorded · F-155-T05: PR #694 the change · F-155-T06: PR #694 the change; PR #697 commit is a string · F-155-T07: PR #699 recorded. — |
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

### <a id="f-166"></a>[✨ F-166](#top)

**Switch on the guard's Claude Code adapter: the owner's decision**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.25 h owner | — | — | — | — | 🤔 |

🧑 **→** Next: [🤔](work/records/F-166.md#notes) F-166-T01 — Owner decides: switch on the guard's Claude Code adapter, starting with NERV only (Planned).

| | |
|---|---|
| **Issue** | The guard (tools/guard.mjs) has two halves. The git pre-push hook is installed in 11 of the 13 project clones on the owner's Mac (2026-12-22; not in OpenBando and Clay). The Claude Code adapter, which sees a command before an agent runs it, is switched on nowhere: no project folder there has a Claude settings file and the user's own settings do not name it. So its rules (a merge outside the lander, a PR updated from main, an agent without the standard brief, an install in a shared primary checkout, an archive edit) stop nobody, although B-179, B-212 and B-218 were built for slips that really happened. Switching it on changes the owner's Claude settings, so it is the owner's decision. |
| **Reproduce** | find ~/Projects/NERV -maxdepth 3 -path '*/.claude/settings*.json' prints nothing, and grep -c guard.mjs ~/.claude/settings.json prints 0. |
| **Check** | The owner's answer is recorded with its date and words. After a yes, the test in the Notes refuses the merge in a new Claude Code session, and the undo has been tried once. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-166-t01"></a>F-166-T01 — Owner decides: switch on the guard's Claude Code adapter, starting with NERV only | — | 0 h | 0 h agent + 0.25 h owner | Planned | templates-and-rules | [🤔](work/records/F-166.md#notes) | PR #692 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h owner | 0 of 1 completed | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-166.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-166-T01: PR #692 recorded. — |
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
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3 h | — | [F-157-T03](#f-157-t03) | 🤖 | — | — |

💻 **→** Next: B-215-T01 — Follow export &#42; to the declaration (failing test first) (Planned).

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). F-157-T01 asks that a type re-exported through a barrel is followed to its declaration or named in a message, never skipped silently. declared() in angular/tools/check-conventions.mjs follows 'export { X } from' only (F-157-T02); a name that comes through 'export * from' finds no declaration and is dropped. |
| **Reproduce** | A fixture with src/core/steps.ts (export interface Step), src/core/index.ts and two pages importing Step from ../core/index, and a registry that lists nothing: with 'export type { Step } from' the check names Step (exit 1); with 'export * from' it says 4 files follow the conventions (exit 0). |
| **Check** | A shared type reached through export * (nested barrels and cycles included) is named at its declaration, or the barrel is named when it cannot be followed; tests for both. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-215-t01"></a>B-215-T01 — Follow export &#42; to the declaration (failing test first) | — | 0 h | 1 h | Planned | — | [B-215-T03](#b-215-t03), [F-157-T03](#f-157-t03) | templates-and-rules | PR #677 recorded |
| 🟢 Small | <a id="b-215-t02"></a>B-215-T02 — Name a shared default export again, and read past a comment opener in a string (regressions of #638, failing test first) | — | 0 h | 1 h | Implemented; verification pending | — | — | templates-and-rules | PR #684 recorded |
| 🟢 Small | <a id="b-215-t03"></a>B-215-T03 — Follow the other barrel forms to the declaration (failing test first) | — | 0 h | 1 h | Planned | [B-215-T01](#b-215-t01) | — | templates-and-rules | — |
| 🟡 Medium | **Total** | — | 0 h (0 of 3 steps recorded) | 3 h | 0 of 3 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-215.md) · [Notes](work/notes/B-215/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-215-T01: PR #677 recorded · B-215-T02: PR #684 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-157"></a>[✨ F-157](#top)

**check:conventions' entity registry gains a completeness check: a type or module two or more pages import is listed or allow-listed with a reason**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2 h agent + 0.25 h owner | [B-215-T01](#b-215-t01) | — | ⏳ | — | 🤔 |

🧑 **→** Next: [🤔](work/records/F-157.md#notes) F-157-T04 — Owner decides: may the registry check start from today's gaps instead of listing every one (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-18 in chat ("ok both"), from 𖣂 NERV:F-245-T01. The optional registry docs/entities.json (F-130-T02, closed; angular/tools/check-conventions.mjs ~261-320) refuses code that redefines a listed entity, but nothing says the list is complete: a shared type or module nobody listed is not protected. NERV's own registry calls itself 'a first pass, not exhaustive'. The owner chose every project over a NERV-only override because tools/check-conventions.mjs is a copied Harness file. Related, not duplicates: F-130 (the registry, closed), F-156 (#611, change impact names architecture sections; same NERV record F-245, a different step). |
| **Reproduce** | In a project with docs/entities.json, export a type from one source file and import it from two pages, list it nowhere: npm run check:conventions passes. |
| **Check** | With docs/entities.json present, check:conventions fails on a type, interface, class or module (never a function, constant or enum: owner 2026-12-19) imported by two or more pages (app source files it already reads, tests excluded) that the registry neither lists nor allow-lists; an allow-list entry (name or module, file, reason) without a reason fails; no registry still checks nothing; a failing test first; released, then adopted by 𖣂 NERV:F-245-T01. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-157-t04"></a>F-157-T04 — Owner decides: may the registry check start from today's gaps instead of listing every one | — | 0 h | 0 h agent + 0.25 h owner | Planned | — | [F-157-T03](#f-157-t03) | templates-and-rules | [🤔](work/records/F-157.md#notes) | PR #687 recorded |
| 🟡 Medium | <a id="f-157-t03"></a>F-157-T03 — The registry's completeness check starts from a baseline that only shrinks (failing test first) | — | 0 h | 2 h | Planned | [B-215-T01](#b-215-t01), [F-157-T04](#f-157-t04) | — | templates-and-rules | ⏳ 🤖 | PR #687 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 4 steps recorded) | 2 h agent + 0.25 h owner | 2 of 4 completed | | | | | |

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
| PR / evidence | Steps: F-157-T01: PR #612 recorded; PR #617 implemented; PR #636 closed · F-157-T02: PR #627 follow-ups recorded; PR #638 opened by NERV; PR #643 closed · F-157-T03: PR #687 recorded · F-157-T04: PR #687 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-18 |

</details>

---

### <a id="b-204"></a>[🐞 B-204](#top)

**check:conventions reads the word any inside a string or comment as the TypeScript type**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-204-T01 — The avoid-any rule reads types, not text (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The avoid-any rule in angular/tools/check-conventions.mjs is a text pattern (/:\\s*any\\b\|\\bas any\\b\|<any>/g) over the whole file, so prose in a string or a comment fails CI. Seen 2026-12-22 on the code of voidbrain/nerv#2365, in a local run: a message reading "is gone: any commits it made are lost" was reported as 'avoid any; use unknown'. |
| **Reproduce** | In a source file the check reads, write const s = 'gone: any commits'; and run check:conventions: it reports 'avoid any; use unknown' and exits 1. |
| **Check** | The word any in a string, a template literal's text or a comment is not reported; a real any type (annotation, as any, <any>, inside a template literal's expression too) still is. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-204-t01"></a>B-204-T01 — The avoid-any rule reads types, not text (failing test first) | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #672 recorded; PR #685 the change |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-204.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-204-T01: PR #672 recorded; PR #685 the change. — |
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
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-205-T01 — The hand-built role rule reads markup, not text (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The hand-built role rule in angular/tools/check-conventions.mjs (F-139-T02, F-139-T04) is a text pattern over the whole file. In voidbrain/bricks, 6 of the 12 roles in docs/ui-baseline.json are such text (review of bricks#421, 2026-12-22): tool-palette.ts:51 names listbox, menu and toolbar in a selector list, :275 names dialog in a closest() call, icon-button.ts:17 and :24 name switch in doc comments. Same cause as B-204 (the avoid-any rule), another rule. |
| **Reproduce** | With conventions.uiRoles set, write const s = '[role="menu"]'; or a comment with role="switch" in a component: check:conventions counts a hand-built role. |
| **Check** | A role in a selector string passed to a query, or in a comment, is not counted; a role in a template, a host object or [attr.role] still is, also when the template is a string; a project whose baseline falls is told to write it again; tests for each case. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-205-t01"></a>B-205-T01 — The hand-built role rule reads markup, not text (failing test first) | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #673 recorded; PR #688 the change; PR #696 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-205.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-205-T01: PR #673 recorded; PR #688 the change; PR #696 recorded. — |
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

[Full notes & evidence](work/records/B-209.md) · [Notes](work/notes/B-209/)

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

### <a id="b-212"></a>[🐞 B-212](#top)

**The guard's Claude Code adapter does not see a gh merge or a push inside bash -lc or behind timeout, nice or xargs**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-212-T01 — Read the common wrappers and -lc (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). words() in core/tools/guard.mjs reads a quoted command only after -c or eval, and WRAPPERS has no timeout, nice, caffeinate or xargs; gh is matched by its bare name only. A push is still stopped by the pre-push hook when that is installed; a gh merge or a branch update has no second guard (B-179). The adapter says it is not a shell parser; bash -lc is a common form for agents. |
| **Reproduce** | checkToolCall with a Bash command: 'gh pr merge 5' and 'bash -c "gh pr merge 5"' are refused; 'bash -lc "gh pr merge 5"', 'timeout 60 gh pr merge 5', 'nice gh pr merge 5', 'echo 5 \| xargs gh pr merge' and '/opt/homebrew/bin/gh pr merge 5' are allowed, and so is "bash -lc 'git push origin main'". |
| **Check** | Each form above is refused under its rule, HARNESS_GUARD_ALLOW still lets an approved one through, and a commit message or heredoc that only names the command is still allowed; tests for each. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-212-t01"></a>B-212-T01 — Read the common wrappers and -lc (failing test first) | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #677 recorded; PR #689 opened by NERV |
| 🟢 Small | <a id="b-212-t02"></a>B-212-T02 — -c belongs to a shell, a wrapper's option may take a value, an approval reaches the handed command (failing test first) | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #692 the change |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 0 of 2 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-212.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-212-T01: PR #677 recorded; PR #689 opened by NERV · B-212-T02: PR #692 the change. — |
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
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-213-T01 — &#42;&#42;/ matches the top folder too (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). matches() in core/tools/verification.mjs turns ** into .* and keeps the slash after it, so '**/*.sql' needs a folder and 'src/**/*.ts' misses src/a.ts. A file missed by a group falls back to the full suite, but one missed by a risk pattern and named by a group gets a scoped run instead of the full one. No project's settings use the form today (read on 2026-12-22), and verification.md says only that ** works across directories. |
| **Reproduce** | plan() with risk ['**/*.sql', 'src/**/auth*.ts'], one group ['src/**', '*.sql'] and a current baseline: db/schema.sql and src/x/auth.ts ask for the full suite; schema.sql and src/auth.ts are scoped. |
| **Check** | **/ matches zero or more folders in risk, sources, documentation and group patterns; every pattern in the shipped examples and tests keeps its result; tests for the top-level cases. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-213-t01"></a>B-213-T01 — &#42;&#42;/ matches the top folder too (failing test first) | — | 0 h | 1 h | Implemented; verification pending | templates-and-rules | PR #677 recorded; PR #684 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-213.md) · [Notes](work/notes/B-213/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-213-T01: PR #677 recorded; PR #684 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-217"></a>[🐞 B-217](#top)

**check:work calls a later PR that contains this PR's commits an ID clash**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-217-T01 — A PR whose commits contain this PR's head is no ID clash (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Taken in from NERV's proposal nerv:B-541. assertNewIdsFree (core/tools/work-items.mjs) compares the record and step files a PR adds with those of every other open PR. It leaves out trains and the PRs this one is stacked on (B-167, B-196), but not a PR that holds this one's commits and targets main. On 2026-12-22 voidbrain/nerv#2382 was approved and its checks failed (run 51030024465): F-261 and nine steps "also added by open PR #2392; renumber to the next free ID". #2392, a draft opened later, was built on #2382's branch and targeted main. The IDs are the same steps, so renumbering would make a real clash; the older PR is blocked by the newer one, and a rerun does not help while the base is main. |
| **Reproduce** | Open PR A adding B-900.json, then PR B from A's branch with base main; run npm run check:work on A with gh answering: it names PR B. With B's base set to A's branch, gh lists only B's own files and A passes. |
| **Check** | A passes while B contains A's head; two PRs that add the same ID on their own still fail. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-217-t01"></a>B-217-T01 — A PR whose commits contain this PR's head is no ID clash (failing test first) | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #684 recorded; PR #691 the change |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-217.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-217-T01: PR #684 recorded; PR #691 the change. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-220"></a>[🐞 B-220](#top)

**check:conventions reports an <img> whose src is filled in by a template literal**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-220-T01 — check:conventions reports an &lt;img&gt; whose src is filled in by a template literal (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Reported from 🗺️ Hobo F-020-T02. The rule for static images (angular/tools/check-conventions.mjs, NgOptimizedImage) matches every quoted src, so it also reports HTML built in a template literal, where the source is bound with ${…}. The rule means to leave bound sources alone. Same in 14.9.0 and on main at 14.12.0. Effect: Hobo cannot add server/ to conventions.sourceDirs (hobo:F-020-T03). |
| **Reproduce** | A .ts file under a source folder with a template literal that holds <img src="/s/${token}/img/${name}">: npm run check:conventions reports it as a static image. |
| **Check** | A test fails first: a src that contains ${ inside a template literal is not reported; a fixed src, in a template or in a template literal, still is; the Angular copies match. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-220-t01"></a>B-220-T01 — check:conventions reports an &lt;img&gt; whose src is filled in by a template literal | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #698 the change |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-220.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-220-T01: PR #698 the change. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-149"></a>[✨ F-149](#top)

**2026-12-15 audit proposals: cancel superseded PR runs, a generated ledger header, a failing rule-load check**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h | — | — | ⏳ | — | — |

💻 **→** Next: F-149-T05 — Second weekly audit within the rule-load budgets (Planned).

| | |
|---|---|
| **Issue** | Three improvement proposals from the 2026-12-15 full audit, each in the Notes' proposals block with its value, cost, risk and success criterion. All three accepted by the owner on 2026-12-15 (F-149-T01); each is built in its own step with tests: F-149-T02, F-149-T03, F-149-T04. |
| **Reproduce** | Evidence in docs/audits/2026-12-15-full-harness.md: 42 of 130 CI runs since 2026-12-08 failed, about 40 of them on the 'PR names itself' step of a PR's first run; the ledger header stayed on 7e6582c while 59 PRs merged; check:rule-load went from within budgets to 3 over in a day (F-148). |
| **Check** | F-149-T01: the owner accepts, declines or postpones each proposal; each decision is recorded in the proposals block with its date and words; an accepted one becomes its own step with tests before any change. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-149-t05"></a>F-149-T05 — Second weekly audit within the rule-load budgets | — | 0 h | 0.25 h | Planned | not before 2026-12-29 | — | later-checks | ⏳ 🤖 | — |
| 🟢 Small | **Total** | — | 0 h (0 of 5 steps recorded) | 0.25 h | 4 of 5 completed | | | | | |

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
