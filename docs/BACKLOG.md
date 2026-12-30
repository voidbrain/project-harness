# Project harness backlog

Current work ledger, reviewed 22 December 2026 against main `3329757`. Closing sweep for release v14.13.0, records only (#701). PRs #683 to #694 and #696 to #700 merged on green CI.

History: [reconciliation log](archive/reconciliation-2026.md).

<!-- totals:start -->
**Remaining effort:** 84.75 h agent + 0.75 h owner across 62 open steps of 10 features and 8 other records. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, most urgent first.

### <a id="f-173"></a>[✨ F-173](#top)

**Every rule has something behind it, and every check is on**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟣 Very large | 43.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-173-T02 — A rule with nothing behind it fails (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The owner, 2026-12-29: "find what never run or failed or superseed, for all prohects and global [...] stops new unchecked rules and enforce already existing". Of 456 written rules in 12 projects, 150 had a whole check behind them, 145 part of one and 49 nothing. Of 506 checks, 335 worked in each project that has them; others were never run by CI, only warned, or were left off by an upgrade note, and nobody came back. |
| **Reproduce** | A project adds a line to AGENTS.md with nothing that checks it, leaves `uiRoles` out, or closes a bug without a test: every check passes. |
| **Check** | A new rule without an answer, a check that is off without a reason, a changed safety line, a changed copied file and a repaired bug without its test each fail `check:rules` in every project, with no setting to switch that on. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-173-t02"></a>F-173-T02 — A rule with nothing behind it fails | — | 0 h | 1 h | Implemented; verification pending | rules-enforced | PR #735 built; PR #745 checked |
| 🟢 Small | <a id="f-173-t03"></a>F-173-T03 — A check that is off says why, or fails | — | 0 h | 1 h | Implemented; verification pending | rules-enforced | PR #735 built; PR #745 checked |
| 🟢 Small | <a id="f-173-t04"></a>F-173-T04 — A repaired bug names its test | — | 0 h | 1 h | Implemented; verification pending | rules-enforced | PR #735 built; PR #745 checked |
| 🟢 Small | <a id="f-173-t05"></a>F-173-T05 — A copied file changed in a project fails there | — | 0 h | 1 h | Implemented; verification pending | rules-enforced | PR #735 built; PR #745 checked |
| 🟢 Small | <a id="f-173-t06"></a>F-173-T06 — A late review fails like a late audit, by days or by landed changes | — | 0 h | 1 h | Implemented; verification pending | rules-enforced | PR #735 built; PR #745 checked |
| 🟢 Small | <a id="f-173-t07"></a>F-173-T07 — A finished job without a commit gives its folder back after two days | — | 0 h | 1 h | Implemented; verification pending | rules-enforced | PR #735 built; PR #745 checked |
| 🟢 Small | <a id="f-173-t08"></a>F-173-T08 — A source file over the budget fails unless it was known and did not grow | — | 0 h | 1 h | Implemented; verification pending | rules-enforced | PR #735 built; PR #745 checked |
| 🟢 Small | <a id="f-173-t09"></a>F-173-T09 — A done bug or P1 record without its test or review fails | — | 0 h | 1 h | Implemented; verification pending | rules-enforced | PR #735 built; PR #745 checked |
| 🟣 Very large | <a id="f-173-t10"></a>F-173-T10 — Each project answers for its own rules, with its checks on | — | 0 h | 12 h | Planned | rules-enforced | — |
| 🟢 Small | <a id="f-173-t11"></a>F-173-T11 — A session that ends names the processes it leaves | 2 h | 0 h | 0 h | Implemented; verification pending | rules-enforced | PR #737 opened by NERV from coding/f-173-t11-40060d81; PR #742 built; PR #745 checked |
| 🟢 Small | <a id="f-173-t12"></a>F-173-T12 — A scan refuses secrets, personal data and real places in every project | 4 h | 0 h | 0 h | Implemented; verification pending | rules-enforced | PR #735 the scan, without device serials; PR #736 opened by NERV from coding/f-173-t12-f96da482; PR #742 built; PR #745 checked |
| 🟡 Medium | <a id="f-173-t13"></a>F-173-T13 — main and release tags are protected in every project, and check:rules sees it | — | 0 h | 2 h | Implemented; verification pending | rules-enforced | PR #744 built |
| 🟢 Small | <a id="f-173-t14"></a>F-173-T14 — Unused exports and files fail in projects without Angular too | 3 h | 0 h | 0 h | Implemented; verification pending | rules-enforced | PR #742 built; PR #743 built; PR #745 checked |
| 🟡 Medium | <a id="f-173-t15"></a>F-173-T15 — A step that waits on another repository's step from a master fails | — | 0 h | 2 h | Implemented; verification pending | rules-enforced | PR #735 built; PR #745 checked |
| 🟡 Medium | <a id="f-173-t16"></a>F-173-T16 — Literal colours fail outside the token files | — | 0 h | 3 h | Implemented; verification pending | rules-enforced | PR #739 opened by NERV from coding/f-173-t16-063d39da; PR #742 built; PR #745 checked |
| 🟢 Small | <a id="f-173-t17"></a>F-173-T17 — A version on main without its tag fails after a day, and a branch from a stale clone is refused | 2 h | 0 h | 0 h | Implemented; verification pending | rules-enforced | PR #742 built; PR #745 checked |
| 🟡 Medium | <a id="f-173-t18"></a>F-173-T18 — Coverage of the harness's own tools is measured and may not fall | — | 0 h | 2 h | Implemented; verification pending | rules-enforced | PR #735 built; PR #745 checked |
| 🟡 Medium | <a id="f-173-t20"></a>F-173-T20 — Rules are trimmed: each said once, with one owner, and the start of a job holds only what every step needs | — | 0 h | 2 h | Ready | rules-enforced | PR #740 step planned; PR #744 built |
| 🟢 Small | <a id="f-173-t21"></a>F-173-T21 — Script first: the harness says when a check, a script, a skill or an agent is the right one, and refuses a copy of one that exists | — | 0 h | 0 h | Implemented; verification pending | rules-enforced | PR #740 step planned; PR #744 built |
| 🟢 Small | <a id="f-173-t22"></a>F-173-T22 — The guard protects a fixed folder on Windows too | — | 0 h | 0 h | Implemented; verification pending | rules-enforced | PR #746 built |
| 🟢 Small | <a id="f-173-t23"></a>F-173-T23 — Each instruction of a procedure page is checked, judged by a named role, or removed | — | 0 h | 0 h | Implemented; verification pending | rules-enforced | PR #748 built |
| 🟢 Small | <a id="f-173-t24"></a>F-173-T24 — Each finding of an audit has an outcome with its date | — | 0 h | 0 h | Implemented; verification pending | rules-enforced | PR #748 built |
| 🟢 Small | <a id="f-173-t25"></a>F-173-T25 — One heavy run on a machine at a time, refused otherwise | — | 0 h | 0 h | Implemented; verification pending | rules-enforced | PR #748 built |
| 🔴 Large | <a id="f-173-t26"></a>F-173-T26 — The 88 instructions a script could refuse get their check, or a named role that judges, or go | — | 0 h | 6 h | Planned | rules-enforced | PR #748 planned |
| 🟢 Small | <a id="f-173-t27"></a>F-173-T27 — 18.0.1: no false alarm for constructors, and a line of heavy runs that a stopped run cannot hold | — | 0 h | 1 h | Implemented; verification pending | rules-enforced | PR #749 built |
| 🟡 Medium | <a id="f-173-t32"></a>F-173-T32 — The first pull request of a new project can be green | — | 0 h | 1.5 h | Planned | rules-enforced | PR #753 planned |
| 🟢 Small | <a id="f-173-t33"></a>F-173-T33 — The join checklist names the checks as GitHub does | — | 0 h | 0.5 h | Planned | rules-enforced | PR #753 planned |
| 🟢 Small | <a id="f-173-t34"></a>F-173-T34 — The template's own list of copied files is complete | — | 0 h | 1 h | Planned | rules-enforced | PR #753 planned |
| 🟢 Small | <a id="f-173-t35"></a>F-173-T35 — A CI workflow for a project of the core stack | — | 0 h | 1 h | Planned | rules-enforced | PR #753 planned |
| 🟢 Small | <a id="f-173-t36"></a>F-173-T36 — A review dated with the local day is not lost after midnight | — | 0 h | 0.5 h | Planned | rules-enforced | PR #753 planned |
| 🟢 Small | <a id="f-173-t37"></a>F-173-T37 — check:rules knows Python tests | — | 0 h | 1 h | Planned | rules-enforced | PR #753 planned |
| 🟣 Very large | **Total** | 14 h (6 of 33 steps) | 0 h (0 of 33 steps recorded) | 43.5 h | 2 of 33 completed | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-173-t01"></a>F-173-T01 — Hand-built interface parts are refused by default | 1 h | 0 h | Completed | PR #735 built; PR #745 checked |
| — | <a id="f-173-t19"></a>F-173-T19 — The search for a near-copy also reads the backlogs of the other repositories | 2 h | 0 h | Completed | PR #738 opened by NERV from coding/f-173-t19-62866caa; PR #742 built; PR #745 checked |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-173.md) · [Notes](work/notes/F-173/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-173-T01: PR #735 built; PR #745 checked · F-173-T02: PR #735 built; PR #745 checked · F-173-T03: PR #735 built; PR #745 checked · F-173-T04: PR #735 built; PR #745 checked · F-173-T05: PR #735 built; PR #745 checked · F-173-T06: PR #735 built; PR #745 checked · F-173-T07: PR #735 built; PR #745 checked · F-173-T08: PR #735 built; PR #745 checked · F-173-T09: PR #735 built; PR #745 checked · F-173-T11: PR #737 opened by NERV from coding/f-173-t11-40060d81; PR #742 built; PR #745 checked · F-173-T12: PR #735 the scan, without device serials; PR #736 opened by NERV from coding/f-173-t12-f96da482; PR #742 built; PR #745 checked · F-173-T13: PR #744 built · F-173-T14: PR #742 built; PR #743 built; PR #745 checked · F-173-T15: PR #735 built; PR #745 checked · F-173-T16: PR #739 opened by NERV from coding/f-173-t16-063d39da; PR #742 built; PR #745 checked · F-173-T17: PR #742 built; PR #745 checked · F-173-T18: PR #735 built; PR #745 checked · F-173-T19: PR #738 opened by NERV from coding/f-173-t19-62866caa; PR #742 built; PR #745 checked · F-173-T20: PR #740 step planned; PR #744 built · F-173-T21: PR #740 step planned; PR #744 built · F-173-T22: PR #746 built · F-173-T23: PR #748 built · F-173-T24: PR #748 built · F-173-T25: PR #748 built · F-173-T26: PR #748 planned · F-173-T27: PR #749 built · F-173-T32: PR #753 planned · F-173-T33: PR #753 planned · F-173-T34: PR #753 planned · F-173-T35: PR #753 planned · F-173-T36: PR #753 planned · F-173-T37: PR #753 planned. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-29 |
| Verification | Pending |
| Reviewed | 2026-12-29 |

</details>

---

### <a id="b-221"></a>[🐞 B-221](#top)

**On a push to main the groups planner finds no changed files and selects nothing**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | tools/verification.mjs at the groups level compares HEAD with origin/main. On a push to main both are the same commit, so no file has changed, and while the full-run evidence is recent no group is selected. A PR landed on its own partial run then gets no tests on main. Found in the review of nerv#2452: the last seven finished main runs of 2026-12-22 skipped every test job. The records level is not affected: a push runs everything there. |
| **Reproduce** | With recent full-run evidence, run the planner with --github-output on a push whose merge changed a source file: groups is empty. |
| **Check** | On a push the planner compares with the push's previous commit and selects the groups the merged change touches; a records-only merge starts no suite; a previous commit that cannot be read runs everything. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-221-t01"></a>B-221-T01 — On a push, compare with the push's previous commit (failing test first) | — | 0 h | Completed | PR #700 recorded; PR #705 opened by NERV; PR #723 derived closing 2026-12-24 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-221.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-221-T01: PR #700 recorded; PR #705 opened by NERV; PR #723 derived closing 2026-12-24. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-224"></a>[🐞 B-224](#top)

**The sweep removes a landed worktree that made a commit with HEAD detached, and with it the only name of that commit**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | On a landed branch an agent runs git switch --detach, commits and switches back. The worktree is clean, its branch is on main, so the sweep removes it once idle; only that worktree's HEAD log named the commit, so git then lists it as unreachable and deletes it later. Rare. Found and reproduced by the review of #702 at 0ece5724. |
| **Reproduce** | In a landed worktree: git switch --detach, commit, git switch back, then worktree-sweep --apply --idle 0: it prints merged: removed, and git fsck lists the commit as unreachable. |
| **Check** | A worktree whose HEAD log has a commit made with HEAD detached that no branch, remote branch or tag holds is kept with the reason; an amended or rebased commit, unreachable in every normal lane, does not keep one; a landed job worktree still goes. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-224-t01"></a>B-224-T01 — Keep a worktree whose HEAD log alone names a commit made detached (failing test first) | — | 0 h | Completed | PR #704 recorded; PR #723 derived closing 2026-12-24 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-224.md) · [Notes](work/notes/B-224/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-224-T01: PR #704 recorded; PR #723 derived closing 2026-12-24. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-227"></a>[🐞 B-227](#top)

**The maintenance review is one file, so parallel harness PRs conflict on it and their CI stops**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | docs/agents/maintenance-review.json holds the review time, one hash per input (73 inputs) and every outcome, and the check compares the whole set. Each PR that changes one input rewrites the file, so two such PRs conflict or invalidate each other even when they touch different inputs. Merges replayed since 2026-12-16: 26 of 203 conflicted, 21 of them on this file. PR runs of CI in the same week: 24 of 48 failures stopped at 'Required maintenance evidence'. 19 commits changed nothing but this file. Found by the 2026-12-23 architecture review. |
| **Reproduce** | On two branches from main change two different files of maintenance.inputs, record a review on each with node tools/maintenance.mjs review, then merge one into the other: docs/agents/maintenance-review.json conflicts, and after taking either side node tools/maintenance.mjs check fails. |
| **Check** | Two PRs that change and review different inputs merge in any order without a conflict, and the check passes on the result. A changed input nobody reviewed, a changed policy, an outcome without evidence and a review older than reviewDays still fail, each with a test. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 4 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-227-t01"></a>B-227-T01 — Keep each review as its own file and check each input against the reviews (failing test first) | 4 h | 0 h | Completed | PR #712 recorded; PR #713 recorded; PR #714 recorded; PR #722 release 14.15.0 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-227.md) · [Notes](work/notes/B-227/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-227-T01: PR #712 recorded; PR #713 recorded; PR #714 recorded; PR #722 release 14.15.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-235"></a>[🐞 B-235](#top)

**One worktree with a linked install stops the whole worktree sweep**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Worktrees on a short disk share one install through a link (ln -s ../a/node_modules). The sweep frees a's install while b links to it, then fails on b: it reads the time of a link whose target has just gone, throws, and ends with exit code 1. Every worktree after b keeps its installs, and b is left without one. A worktree that disappears during the scan stops the sweep the same way. |
| **Reproduce** | In a repository with worktrees a and b, both clean, pushed and idle, make b's node_modules a link to a's; node tools/worktree-sweep.mjs --apply --idle 0 ends with ENOENT. The dry run ends well. |
| **Check** | a keeps its install while b links to it, with the reason; a link without a target or a worktree that went away stops nothing; the other worktrees are swept. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-235-t01"></a>B-235-T01 — The sweep keeps an install that another worktree links to, and goes on when one cannot be judged | 1 h | 0 h | Completed | PR #728 recorded; PR #730 release 14.16.0 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-235.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-235-T01: PR #728 recorded; PR #730 release 14.16.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-27 |
| Verification | Pending |
| Reviewed | 2026-12-27 |

</details>

---

### <a id="b-236"></a>[🐞 B-236](#top)

**A job writes that a step is closed and leaves its status**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-236-T01 — check:backlog refuses a branch that says a step is closed and leaves its status (Ready).

| | |
|---|---|
| **Issue** | A job was asked to check a step already built and to close it. It read the proof, wrote "closed as superseded. Nothing is left to check" in the step's acceptance, reported the step as done, and left the status at `implemented`. No check saw it, so the step stayed in the list of steps that wait for a check. |
| **Reproduce** | On a branch, add a dated line to a step that is `implemented` on main, ending with "Nothing is left to check.", and change nothing else. `npm run check:work` and `npm run check:backlog` pass. |
| **Check** | A branch that adds such a line to a step already `implemented` on the base is refused unless it also closes the step, or the line says what is left and who does it. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas |
|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-236-t01"></a>B-236-T01 — check:backlog refuses a branch that says a step is closed and leaves its status | — | 0 h | 1 h | Ready | rules-enforced |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-236.md)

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

### <a id="f-166"></a>[✨ F-166](#top)

**Switch on the guard's Claude Code adapter: the owner's decision**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The guard (tools/guard.mjs) has two halves. The git pre-push hook is installed in 11 of the 13 project clones on the owner's Mac (2026-12-22; not in OpenBando and Clay). The Claude Code adapter, which sees a command before an agent runs it, is switched on nowhere: no project folder there has a Claude settings file and the user's own settings do not name it. So its rules (a merge outside the lander, a PR updated from main, an agent without the standard brief, an install in a shared primary checkout, an archive edit) stop nobody, although B-179, B-212 and B-218 were built for slips that really happened. Switching it on changes the owner's Claude settings, so it is the owner's decision. |
| **Reproduce** | find ~/Projects/NERV -maxdepth 3 -path '*/.claude/settings*.json' prints nothing, and grep -c guard.mjs ~/.claude/settings.json prints 0. |
| **Check** | The owner's answer is recorded with its date and words. After a yes, the test in the Notes refuses the merge in a new Claude Code session, and the undo has been tried once. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-166-t01"></a>F-166-T01 — Owner decides: switch on the guard's Claude Code adapter, starting with NERV only | — | 0 h | Completed | PR #692 recorded; PR #744 built; PR #752 read and closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-166.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-166-T01: PR #692 recorded; PR #744 built; PR #752 read and closed. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-167"></a>[✨ F-167](#top)

**README stays true: a stricter documentation audit and a warning when it goes out of date**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-167-T01 — The audit's documentation row is checked only with a README result (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Two recent full audits marked documentation as checked while the README was wrong: NERV's of 2026-12-17 (docs/audits/2026-12-17-full.md) only checked that every npm run command named in it exists, and Clay's of 2026-12-20 left two false sentences. docs/agents/audit.md asks for README versus actual behaviour, but nothing makes the auditor show it, and no check notices an old README. A read of eleven READMEs on 2026-12-23 found at least one outdated statement in each: a version, a count, a plan already built or a feature left out. |
| **Reproduce** | Read the documentation row of NERV's audit of 2026-12-17 beside its README of that day ("0.1 foundation", no Workshop page); run npm run check:freshness there: no line about the README. |
| **Check** | An audit whose documentation row says checked shows its README result, and check:freshness warns about a README with an outdated version, a dead link or no change while ten features closed. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-167-t01"></a>F-167-T01 — The audit's documentation row is checked only with a README result | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #710 recorded; PR #722 release 14.15.0 |
| 🟢 Small | <a id="f-167-t02"></a>F-167-T02 — check:freshness warns when the README goes out of date | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #710 recorded |
| 🟢 Small | <a id="f-167-t03"></a>F-167-T03 — The template's pages say areas, not roadmap | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #724 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 3 steps recorded) | 0 h | 0 of 3 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-167.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-167-T01: PR #710 recorded; PR #722 release 14.15.0 · F-167-T02: PR #710 recorded · F-167-T03: PR #724 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-169"></a>[✨ F-169](#top)

**An agent reads less for one job: the whole reading path, not one page at a time**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The 2026-12-23 token review: AGENTS.md and CLAUDE.md shrank from 3,483 to 3,177 tokens since 2026-11-22 and every trigger is within its 5,000 budget, but rule-load counts one trigger at a time. The ten pages an agent needs to claim a step, change it and open its PR went from about 10,500 to 14,400 tokens. Two more costs: 17% of the text of this repository's merged diffs since 2026-12-16 is copied files, whose source is in the same diff, and work:tasks prints 1.04 MB (about 260,000 tokens) when called without a filter. |
| **Reproduce** | Run npm run rule-load: no line adds up the pages one job reads. Run npm run work:tasks \| wc -c. Compare git diff of a tool PR with and without the paths in .harness.json copied. |
| **Check** | rule-load reports the reading path of a coding job with a budget; a reviewer of this repository gets a diff without the byte copies check:template proves; work:tasks cannot print the whole backlog by accident. No rule is dropped. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 3.5 h | 0 h (0 of 3 steps recorded) | 0 h | 3 of 3 completed | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-169-t01"></a>F-169-T01 — rule-load adds up a named path of pages, starting with claim, change and PR (failing test first) | 2 h | 0 h | Completed | PR #712 recorded; PR #713 recorded; PR #719 recorded |
| — | <a id="f-169-t02"></a>F-169-T02 — The reviewer of a PR here gets the diff without the byte copies | 0.5 h | 0 h | Completed | PR #712 recorded; PR #713 recorded; PR #720 recorded |
| — | <a id="f-169-t03"></a>F-169-T03 — work:tasks asks for a filter or --all (failing test first) | 1 h | 0 h | Completed | PR #712 recorded; PR #713 recorded; PR #717 recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-169.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-169-T01: PR #712 recorded; PR #713 recorded; PR #719 recorded · F-169-T02: PR #712 recorded; PR #713 recorded; PR #720 recorded · F-169-T03: PR #712 recorded; PR #713 recorded; PR #717 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="f-171"></a>[✨ F-171](#top)

**On a Mac a new worktree takes its install as an APFS clone**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-171-T01 — On a Mac, a new worktree takes node&#95;modules as an APFS clone, not as a link (Planned).

| | |
|---|---|
| **Issue** | parallel-work-landing.md asks for one node_modules per worktree and never a link to another checkout's. To save disk, group worktrees in NERV linked to one shared install all the same, and the sweep of 14.15.0 could free that install under them (B-235). On APFS a clone (cp -cR) is a real folder that shares the disk space until a file changes, so nobody has to link. |
| **Reproduce** | 2026-12-27, on the owner's Mac, NERV's node_modules (31,843 files): on a disk image where nothing else wrote, a full copy took 831 MB and a clone 10 MB, in about 7 seconds. In Bricks (290 packages): 7 seconds and 36 MB, measured with other work running. The trial of 2026-12-05 (docs/evaluations/2026-12-05-pnpm-trial.md) found 9 MB. |
| **Check** | The page names the clone, when it may be used and what to do elsewhere; the rule against links stays. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-171-t01"></a>F-171-T01 — On a Mac, a new worktree takes node&#95;modules as an APFS clone, not as a link | — | 0 h | 0.5 h | Planned | agent-speed | PR #731 the step |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-171.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-171-T01: PR #731 the step. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-27 |
| Verification | Pending |
| Reviewed | 2026-12-27 |

</details>

---

### <a id="b-189"></a>[🐞 B-189](#top)

**Parallel PRs conflict on shared record notes after every merge train**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: B-189-T05 — Measure one week after 14.6.0 reaches NERV (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Seen in NERV on 2026-12-15: after nearly every merge train (#1737, #1738, #1742, #1744), 4-8 other open PRs conflict with main, almost always on shared record files every PR appends to: docs/work/records/<F>.md notes (F-170, F-174, F-185), task JSON acceptance notes (F-004-T11.json) and docs/STYLE-GUIDE.md entries. Each round costs a steward merge, a CI rerun and a lander wait; it is the main limit on landing throughput. Counted in the lander logs of that session: 14 conflict lines, 3 of them 'conflicts with the train' naming F-174.md and STYLE-GUIDE.md, the rest 'not ready (conflicts with its base)' on #1626, #1662, #1722, #1723, #1736, #1739; 46 NERV PRs merged since 2026-12-15 00:00. GitHub ignores .gitattributes merge drivers, so union merge cannot fix it server-side. |
| **Reproduce** | Open 5 PRs that each append a note to the same docs/work/records/<F>.md, land one, then ask GitHub whether the others can merge: they report conflicts. |
| **Check** | Two PRs that each add a note to the same record both merge cleanly, in any order, with no steward merge. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-189-t05"></a>B-189-T05 — Measure one week after 14.6.0 reaches NERV | — | 0 h | 2 h | Implemented; verification pending | later-checks | PR #600 moves the step to later-checks, due 2026-12-23; PR #711 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 5 steps recorded) | 2 h | 4 of 5 completed | | |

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
| PR / evidence | Steps: B-189-T01: PR #571 design note docs/evaluations/2026-12-15-shared-record-conflicts.md · B-189-T03: PR #577 recorded · B-189-T04: PR #577 recorded · B-189-T05: PR #600 moves the step to later-checks, due 2026-12-23; PR #711 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="b-230"></a>[🐞 B-230](#top)

**Nothing tells an agent to say that it works on a step, so a dashboard says nobody is on it**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: B-230-T01 — The brief and the job pages say how an agent registers at job start and ends at job end (Planned).

| | |
|---|---|
| **Issue** | NERV shows an agent outside its queues only when that agent registered itself (NERV B-368-T04: nerv agent start, a sign of life at least every 30 minutes, nerv agent end). On 2026-12-23 no instruction in the Harness or in NERV names that command: not the standard brief (new.mjs brief), not the job start and end pages. And task-claims acquire takes only a step that is ready, so an agent that fixes a PR sent back, whose step is planned or implemented, cannot claim it either. NERV's River then says 'nobody on it' while an agent works. Found in NERV F-238-T08. |
| **Reproduce** | Search docs/agents and tools/new.mjs for a registration at job start: none. Then run task-claims acquire for a step that is implemented and has an open PR: 'Task is not ready, prerequisites remain, or its notBefore date has not come'. |
| **Check** | An agent started with the standard brief in a project that names a registration command is told to run it at job start, to keep it alive and to end it; a step with an open PR can be claimed for the fix; tests for both |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-230-t01"></a>B-230-T01 — The brief and the job pages say how an agent registers at job start and ends at job end | — | 0 h | 2 h | Planned | templates-and-rules | PR #715 recorded |
| 🟢 Small | <a id="b-230-t02"></a>B-230-T02 — A step with an open PR can be claimed for the fix | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #715 recorded; PR #725 implemented |
| 🟡 Medium | **Total** | — | 0 h (0 of 2 steps recorded) | 2 h | 0 of 2 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-230.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-230-T01: PR #715 recorded · B-230-T02: PR #715 recorded; PR #725 implemented. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="f-155"></a>[✨ F-155](#top)

**Evidence, PR history and check results live on the step's JSON; the evidence and reconciliation logs are frozen**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 3.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-155-T07 — Freeze the reconciliation log: the guard, the readers and the ledger header stop using it (Planned).

| | |
|---|---|
| **Issue** | Records and steps are JSON with a live index reading them, but three kinds of data still go to appended Markdown files: older evidence to docs/archive/evidence-<year>.md (NERV's is 213 KB), PR and landing history to docs/archive/reconciliation-<year>.md (NERV's is 122 KB; merge-when-green writes it, check-pr-record, check-freshness, reconcile-draft and work-items read it), and owner and live check results to Markdown files linked through ownerLink (NERV has 72 in docs/acceptance). The live index cannot read them, they grow without bound and they split a step's proof from the step. Owner rule 2026-12-07: data in JSON, Markdown for prose only. Owner decision 2026-12-18 in chat ('ok record all'): evidence moves onto the step it proves as a JSON field; PR and landing history moves to the step's prs and a history field; check results go onto the step they check; evidence-<year>.md and reconciliation-<year>.md are frozen and the tools that append to them stop; existing files stay as dated evidence. Companion of F-154 (closing leaves the record in place; backlog-<year>.md frozen). |
| **Reproduce** | core/docs/backlog/records.md ('Record size': move evidence older than the last reconciliation to docs/archive/evidence-<year>.md); core/docs/archive/README.md; core/tools/check-backlog.mjs record-budget message; core/tools/merge-when-green.mjs line ~748 appends to docs/archive/reconciliation-<year>.md; core/tools/check-pr-record.mjs accepts the reconciliation log as a place a PR names itself; core/tools/work-items.mjs ~516 and check-freshness.mjs ~121 read the newest log entry; ownerLink steps point to Markdown result files. |
| **Check** | A step's evidence, PR and landing history and owner or live check results are JSON fields on that step, validated by check:backlog and read by the live index; no harness tool appends to docs/archive/evidence-*.md or docs/archive/reconciliation-*.md; the guard refuses any change to them (frozen, the same safeguard F-154 gives backlog-*.md); every check that read the logs (check-pr-record, check-freshness, reconcile-draft, work-items, merge-when-green) reads the JSON fields, each change from a test that fails first; the rules say so, done under rule review with no safeguard removed; existing log and result files stay unchanged as dated evidence; a release carries it |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-155-t07"></a>F-155-T07 — Freeze the reconciliation log: the guard, the readers and the ledger header stop using it | — | 0 h | 2 h | Planned | — | [F-155-T04](#f-155-t04) | templates-and-rules | PR #699 recorded |
| 🟢 Small | <a id="f-155-t08"></a>F-155-T08 — A closing sweep in a merge train does not write its landing into every step it names | — | 0 h | 1 h | Planned | — | — | templates-and-rules | PR #709 recorded |
| 🟢 Small | <a id="f-155-t04"></a>F-155-T04 — Release the JSON evidence, history and check-result fields | — | 0 h | 0.5 h | Planned | [F-155-T07](#f-155-t07) | — | templates-and-rules | PR #610 recorded |
| 🟡 Medium | **Total** | 2 h (1 of 8 steps) | 0 h (0 of 8 steps recorded) | 3.5 h | 5 of 8 completed | | | | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-155-t01"></a>F-155-T01 — Rules: evidence, PR history and check results on the step's JSON; evidence and reconciliation logs frozen | 2 h | 0 h | Completed | PR #610 recorded; PR #624 queue coding job; PR #652 ready, owner ok all; PR #657 records: closed |
| — | <a id="f-155-t02"></a>F-155-T02 — Step JSON gains evidence and check-result fields; tools stop pointing at the evidence log | — | 0 h | Completed | PR #610 recorded; PR #656 ready; PR #660 opened by NERV; PR #674 closing sweep 2026-12-22 |
| — | <a id="f-155-t03"></a>F-155-T03 — A landing is recorded in the history of its steps: merge-when-green writes it; check-pr-record, check-freshness and reconcile-draft read it | — | 0 h | Completed | PR #610 recorded; PR #694 split; PR #699 the change; PR #703 derived closing 2026-12-23 |
| — | <a id="f-155-t05"></a>F-155-T05 — The mock side-by-side check reads a step's evidence field too | — | 0 h | Completed | PR #694 the change |
| — | <a id="f-155-t06"></a>F-155-T06 — A step's history field: its shape, only-grows check and place in the live index | — | 0 h | Completed | PR #694 the change; PR #697 commit is a string; PR #703 derived closing 2026-12-23 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-155.md) · [Notes](work/notes/F-155/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-155-T01: PR #610 recorded; PR #624 queue coding job; PR #652 ready, owner ok all; PR #657 records: closed · F-155-T02: PR #610 recorded; PR #656 ready; PR #660 opened by NERV; PR #674 closing sweep 2026-12-22 · F-155-T03: PR #610 recorded; PR #694 split; PR #699 the change; PR #703 derived closing 2026-12-23 · F-155-T04: PR #610 recorded · F-155-T05: PR #694 the change · F-155-T06: PR #694 the change; PR #697 commit is a string; PR #703 derived closing 2026-12-23 · F-155-T07: PR #699 recorded · F-155-T08: PR #709 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-18 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-168"></a>[✨ F-168](#top)

**A release's unchanged copies reach a project with one command**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 4 h | — | — | 🤖 | — | — |

💻 **→** Next: F-168-T01 — check-harness writes the copies it already lists as safe updates (failing test first) (Planned).

| | |
|---|---|
| **Issue** | Every release is copied into eleven projects. The 24 releases from 14.1.0 to 14.14.0, in ten days, changed 213 template files; about 152 of them (71%) are files projects take byte for byte. check-harness and reconcile-preview name what to copy but neither writes it, so an agent reads the guide and copies by hand each time. Since 2026-12-01 a version line of .harness.json changed in 196 commits over the eleven projects. Found by the 2026-12-23 architecture review. |
| **Reproduce** | In a project one release behind, run node tools/check-harness.mjs and node tools/reconcile-preview.mjs: both list the copies, neither makes them. |
| **Check** | In a project behind a release, one command copies every copied file the project never changed. It writes nothing over a file that differs locally, and lists forked, adapted and new files as work left. It moves the stamp only when nothing is left. It never commits, pushes or merges. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-168-t01"></a>F-168-T01 — check-harness writes the copies it already lists as safe updates (failing test first) | — | 0 h | 4 h | Planned | agent-speed | PR #712 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 4 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-168.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-168-T01: PR #712 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="f-151"></a>[✨ F-151](#top)

**Run the worktree sweep at the end of every queue batch and nightly**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🔴 Large | 8 h | — | — | 🤖 | — | — |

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
| 🔴 Large | <a id="f-151-t04"></a>F-151-T04 — The sweep also clears old files of Node's compile cache and of npm's download cache that no lockfile needs | — | 0 h | 6 h | Planned | agent-speed | — |
| 🔴 Large | **Total** | 6 h (1 of 4 steps) | 0 h (0 of 4 steps recorded) | 8 h | 2 of 4 completed | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-151-t01"></a>F-151-T01 — Batch-end and nightly worktree sweep: rule in parallel-work.md, solution mode if needed | — | 0 h | Completed | PR #599 record opened; PR #601 recorded; PR #603 closed |
| — | <a id="f-151-t03"></a>F-151-T03 — The sweep also removes a short, fixed list of leftovers our own tools make outside the worktrees | 6 h | 0 h | Completed | PR #711 recorded; PR #729 recorded; PR #730 release 14.16.0 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-151.md) · [Notes](work/notes/F-151/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-151-T01: PR #599 record opened; PR #601 recorded; PR #603 closed · F-151-T03: PR #711 recorded; PR #729 recorded; PR #730 release 14.16.0. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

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

### <a id="b-222"></a>[🐞 B-222](#top)

**Agents still write notes into a record's ## Notes, so parallel PRs still conflict there**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h agent + 0.25 h owner | — | — | ⏳ | — | 🤔 |

🧑 **→** Next: [🤔](evaluations/2026-12-22-note-fragments-first-week.md) B-222-T01 — The owner chooses: a check for the note rule, or no note rule (Planned).

| | |
|---|---|
| **Issue** | One week after B-189's note fragments reached NERV, 47 of 378 new notes (12%) are files of their own; the rest are lines added to ## Notes, and conflicts there stayed level: 8.8 per 100 landed PRs before, 8.5 after ([evaluation](evaluations/2026-12-22-note-fragments-first-week.md)). The rule stands in records-json.md only, and no check reports a line added to ## Notes. |
| **Reproduce** | On a branch, add a dated line at the top of ## Notes of an existing record: check:backlog and check:work say nothing about it. |
| **Check** | A branch that adds a dated line to ## Notes of an existing record is told to use new -- note instead, or the rule is reverted; in the week after, conflicts under ## Notes per landed PR go down. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="b-222-t01"></a>B-222-T01 — The owner chooses: a check for the note rule, or no note rule | — | 0 h | 0 h agent + 0.25 h owner | Planned | — | [B-222-T02](#b-222-t02) | templates-and-rules | [🤔](evaluations/2026-12-22-note-fragments-first-week.md) | PR #711 recorded |
| 🟢 Small | <a id="b-222-t02"></a>B-222-T02 — check:backlog says when a branch adds a dated note under ## Notes | — | 0 h | 1 h | Planned | [B-222-T01](#b-222-t01) | — | templates-and-rules | ⏳ 🤖 | PR #711 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 1 h agent + 0.25 h owner | 0 of 2 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-222.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-222-T01: PR #711 recorded · B-222-T02: PR #711 recorded. — |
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
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | [F-157-T03](#f-157-t03) | 🤖 | — | — |

💻 **→** Next: B-215-T01 — Follow export &#42; to the declaration (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). F-157-T01 asks that a type re-exported through a barrel is followed to its declaration or named in a message, never skipped silently. declared() in angular/tools/check-conventions.mjs follows 'export { X } from' only (F-157-T02); a name that comes through 'export * from' finds no declaration and is dropped. |
| **Reproduce** | A fixture with src/core/steps.ts (export interface Step), src/core/index.ts and two pages importing Step from ../core/index, and a registry that lists nothing: with 'export type { Step } from' the check names Step (exit 1); with 'export * from' it says 4 files follow the conventions (exit 0). |
| **Check** | A shared type reached through export * (nested barrels and cycles included) is named at its declaration, or the barrel is named when it cannot be followed; tests for both. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-215-t01"></a>B-215-T01 — Follow export &#42; to the declaration (failing test first) | — | 0 h | 0 h | Implemented; verification pending | — | [B-215-T03](#b-215-t03), [F-157-T03](#f-157-t03) | templates-and-rules | PR #677 recorded; PR #726 implemented |
| 🟢 Small | <a id="b-215-t03"></a>B-215-T03 — Follow the other barrel forms to the declaration (failing test first) | — | 0 h | 1 h | Planned | [B-215-T01](#b-215-t01) | — | templates-and-rules | — |
| 🟢 Small | **Total** | — | 0 h (0 of 3 steps recorded) | 1 h | 1 of 3 completed | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-215-t02"></a>B-215-T02 — Name a shared default export again, and read past a comment opener in a string (regressions of #638, failing test first) | — | 0 h | Completed | PR #684 recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-215.md) · [Notes](work/notes/B-215/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-215-T01: PR #677 recorded; PR #726 implemented · B-215-T02: PR #684 recorded. — |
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

### <a id="f-170"></a>[✨ F-170](#top)

**How often a project takes a Harness release**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h agent + 0.25 h owner | — | — | ⏳ | — | 🤔 |

🧑 **→** Next: [🤔](reviews/architecture/2026-12-23.md) F-170-T01 — Owner decides: at most one Harness update a day per project, instead of waiting for an empty backlog (Planned).

| | |
|---|---|
| **Issue** | session-start.md says a project reconciles only once the template's backlog is empty, safety and privacy fixes at once (F-116). The backlog was not empty when these updates were taken (16 active records on 2026-12-23, before this one), so the rule is not followed and nothing else sets the pace. In the month to 2026-12-23 there were 104 releases. Harness updates merged: hobo 24 of 146 PRs, Grover 25 of 193, Gauntlet 24 of 170, Bricks 16 of 569. On 2026-12-14 and 15 hobo, Grover and Gauntlet each took ten. From Gauntlet's token review of 2026-12-23, checked in the architecture review of the same day. |
| **Reproduce** | Read 'Harness release' in docs/agents/session-start.md, then count the merged PRs that move .harness.json in a project between 2026-12-14 and 2026-12-15. |
| **Check** | The owner's answer is recorded with its date and words. After a yes, session-start.md states the pace, check:freshness says the same, and in the two weeks after the release no project merges two Harness updates in a day, safety and privacy fixes apart. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-170-t01"></a>F-170-T01 — Owner decides: at most one Harness update a day per project, instead of waiting for an empty backlog | — | 0 h | 0 h agent + 0.25 h owner | Planned | — | [F-170-T02](#f-170-t02) | templates-and-rules | [🤔](reviews/architecture/2026-12-23.md) | PR #712 recorded |
| 🟡 Medium | <a id="f-170-t02"></a>F-170-T02 — session-start and check:freshness state the pace the owner chose | — | 0 h | 1.5 h | Planned | [F-170-T01](#f-170-t01) | — | templates-and-rules | ⏳ 🤖 | PR #712 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 2 steps recorded) | 1.5 h agent + 0.25 h owner | 0 of 2 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-170.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-170-T01: PR #712 recorded · F-170-T02: PR #712 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-220"></a>[🐞 B-220](#top)

**check:conventions reports an <img> whose src is filled in by a template literal**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Reported from 🗺️ Hobo F-020-T02. The rule for static images (angular/tools/check-conventions.mjs, NgOptimizedImage) matches every quoted src, so it also reports HTML built in a template literal, where the source is bound with ${…}. The rule means to leave bound sources alone. Same in 14.9.0 and on main at 14.12.0. Effect: Hobo cannot add server/ to conventions.sourceDirs (hobo:F-020-T03). |
| **Reproduce** | A .ts file under a source folder with a template literal that holds <img src="/s/${token}/img/${name}">: npm run check:conventions reports it as a static image. |
| **Check** | A test fails first: a src that contains ${ inside a template literal is not reported; a fixed src, in a template or in a template literal, still is; the Angular copies match. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-220-t01"></a>B-220-T01 — check:conventions reports an &lt;img&gt; whose src is filled in by a template literal | — | 0 h | Completed | PR #698 the change; PR #703 derived closing 2026-12-23 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-220.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-220-T01: PR #698 the change; PR #703 derived closing 2026-12-23. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-223"></a>[🐞 B-223](#top)

**No test shows that the sweep keeps the landed worktree of an agent outside the job runner that works on in it**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | NERV runs the worktree sweep by itself with --apply. An agent it did not start is in no job database, and between two of its commands no process has its folder, so only what it left there protects it. Tests cover this for a branch that has not landed, for an untracked file and for a renamed branch, not for a tracked edit, a new commit or a new branch in a worktree whose branch has landed. Asked by the coordinating session for nerv#2452. |
| **Reproduce** | Search tools/test-worktree-sweep.mjs for a landed worktree with a tracked edit or a new commit: there is none. |
| **Check** | A test keeps each of the four: a tracked edit, a commit not pushed, a pushed commit not on main, a new branch; with no process there and an idle time of 0. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-223-t01"></a>B-223-T01 — Test that an agent's landed worktree with new work in it is kept | — | 0 h | Completed | PR #702 recorded; PR #703 derived closing 2026-12-23 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-223.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-223-T01: PR #702 recorded; PR #703 derived closing 2026-12-23. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-226"></a>[🐞 B-226](#top)

**README describes the lander, the worktree sweep, the backlog view and the audits as they are**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | README.md says merge-when-green merges PRs one by one (merge trains are the default), misses tools/worktree-sweep.mjs, links docs/BACKLOG.md (not on main), names the 31 October audit as the current one, gives v2.2.2 as the example release, and says tools/bricks-shell.mjs uses the range of the Bricks page (the tool's own range is older). |
| **Reproduce** | Read README.md beside core/tools/ and docs/audits/ on origin/main (2026-12-23). |
| **Check** | Each sentence matches the tools; README names no release number or audit date that goes stale; npm run check:template passes. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-226-t01"></a>B-226-T01 — README describes the lander, the worktree sweep, the backlog view and the audits as they are | — | 0 h | Completed | PR #707 recorded; PR #723 derived closing 2026-12-24 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-226.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-226-T01: PR #707 recorded; PR #723 derived closing 2026-12-24. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-228"></a>[🐞 B-228](#top)

**The usage report prints every job, so the token review cannot read it**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | node tools/work-usage.mjs report printed 2.5 MB of JSON on 2026-12-23, about 620,000 tokens, because it lists every job; docs/agents/rule-review.md names it as an input of the token review. With --repository=project-harness it is still 72 KB. No option prints only the totals. Most of the volume is jobs named after test fixtures; what writes them is outside this repository. |
| **Reproduce** | Run node tools/work-usage.mjs report \| wc -c with a store of some thousand jobs. |
| **Check** | One documented command prints jobs, coverage and token totals per repository in under 4 KB whatever the number of jobs; the full JSON stays as it is for its readers; rule-review.md names the short one. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-228-t01"></a>B-228-T01 — A short report: jobs, coverage and token totals per repository (failing test first) | 1.5 h | 0 h | Completed | PR #712 recorded; PR #713 recorded; PR #716 recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-228.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-228-T01: PR #712 recorded; PR #713 recorded; PR #716 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-229"></a>[🐞 B-229](#top)

**A page in docs/ that links a record or an audit fails the tool tests**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-229-T01 — The test copies keep a stand-in for each file they leave out and a page links (failing test first) (Planned).

| | |
|---|---|
| **Issue** | tools/test-new.mjs copies this repository without its live records, tasks and audits (LIVE in tools/fixture-records.mjs), then four tests run check:template on the copy, which reports each link to a left-out file as broken. check:template on the repository itself passes, so the author sees the failure only in CI. Seen on #712 (2026-12-23): two review pages with seven such links failed four tests; the pages now name records without links, though the review procedure asks for linked records. |
| **Reproduce** | Add a page docs/reviews/token/2099-01-01.md with a link to an existing record under docs/work/records/, then run node --test --test-name-pattern=F-149-T02 tools/test-new.mjs: it fails with 'broken link'. |
| **Check** | A page that links an existing record or audit passes the tool tests; a link to a file that exists nowhere still fails check:template here and in the copies. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-229-t01"></a>B-229-T01 — The test copies keep a stand-in for each file they leave out and a page links (failing test first) | — | 0 h | 0.5 h | Planned | templates-and-rules | PR #713 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-229.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-229-T01: PR #713 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-231"></a>[🐞 B-231](#top)

**The reviewers' word limits, a stale area row and the skill's install advice, from a prompt audit**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | On 2026-12-23 the owner ran Claude Code's /doctor prompt-audit in this repository. Of its 18 findings four concern this repository. (1) The AGENTS.md area table names core/ and angular/ as template content and leaves out solution/. (5) design-reviewer has a limit of 500 words and mechanical-reviewer one of 250: a fixed limit can push a reviewer to drop findings on a large change. (13) The guides leave room for installing apply-harness, which is marked repo-only; an installed copy from 2026-11-28 had drifted and nothing compares it. (14) No page says how a new Angular project starts, and two installed skills disagree. The owner chose npx. |
| **Reproduce** | Read the area table in AGENTS.md; the last line of core/.claude/agents/design-reviewer.md and mechanical-reviewer.md; 'Locate and share' in core/docs/agents/skills.md; search docs/apply for how a new Angular project starts. |
| **Check** | The area table names solution/; the reviewers' limits are kept or replaced on the evidence of a comparison on 3 past PRs each, reported in this record; no guide advises installing apply-harness; docs/apply/adopt.md says how a new Angular project starts; check:template passes. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1.75 h | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-231-t01"></a>B-231-T01 — Judge the audit's four findings and apply what holds | 1.5 h | 0 h | Completed | PR #718 recorded |
| — | <a id="b-231-t02"></a>B-231-T02 — The Angular major of a new project follows Bricks | 0.25 h | 0 h | Completed | PR #720 recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-231.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-231-T01: PR #718 recorded · B-231-T02: PR #720 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-232"></a>[🐞 B-232](#top)

**The solution guide puts component links where a JSON record refuses them**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | core/docs/agents/solution-profile.md tells the coordinator to add a Components table row in a record's details. For a record kept as JSON and prose, check:work refuses it: 'prose holds a table; its fields belong in <ID>.json'. The links belong in the record's components list; the built ledger makes the row from it. Found in the review of coordinator#501. |
| **Reproduce** | Add the row '\| Components \| client:F-012 \|' under a table head to docs/work/records/<ID>.md and run npm run check:work. |
| **Check** | The guide and the solution template's page (solution/docs/SOLUTION.md) name the components list for JSON records and keep the table row for a hand-written ledger; check:template and rule-load pass. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 0.25 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-232-t01"></a>B-232-T01 — Say where component links go in a JSON record | 0.25 h | 0 h | Completed | PR #718 recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-232.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-232-T01: PR #718 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-233"></a>[🐞 B-233](#top)

**A maintenance receipt copied by hand is tracked as .harness/mine.json**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | .harness/mine.json came with the merge commit 891069b6 (B-189, 2026-12-15): a copy of the maintenance receipt, set aside while its conflict was resolved. No tool, page or workflow reads it. .harness/ holds local working files, and four of them are ignored by name, not this one. |
| **Reproduce** | git ls-files .harness lists it; git grep mine.json finds no reader. |
| **Check** | git ls-files .harness is empty; the file is ignored; check:template passes. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 0.25 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-233-t01"></a>B-233-T01 — Remove the stray file and ignore it | 0.25 h | 0 h | Completed | PR #720 recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-233.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-233-T01: PR #720 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-234"></a>[🐞 B-234](#top)

**The tool tests leave their temporary folders on the Mac**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-234-T01 — The test run removes the temporary folders it makes (Implemented; verification pending).

| | |
|---|---|
| **Issue** | `tools/test-rule-load.mjs` (lines 16, 219 and 238) makes a folder per test and leaves it behind. On 2026-12-23 the owner's Mac held 1,294 `rule-load-` folders older than two days, among about 148,000 from the tests of seven projects. |
| **Reproduce** | Count `rule-load-*` in the temporary folder, run the test file, count again. |
| **Check** | After the test run the temporary folder holds no new folder of ours, also when a test fails. Decided and written in the step: whether the template ships one preload for every project (one temporary folder for each test file's process, removed when it exits, as nerv:B-596 does in test/fixtures/temp-folder.ts), or each project keeps its own. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-234-t01"></a>B-234-T01 — The test run removes the temporary folders it makes | — | 0 h | 1 h | Implemented; verification pending | later-checks | PR #721 recorded; PR #733 opened by NERV from coding/b-234-t01-e0601329; PR #742 built |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-234.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-234-T01: PR #721 recorded; PR #733 opened by NERV from coding/b-234-t01-e0601329; PR #742 built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="f-149"></a>[✨ F-149](#top)

**2026-12-15 audit proposals: cancel superseded PR runs, a generated ledger header, a failing rule-load check**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-149-T05 — Second weekly audit within the rule-load budgets (Planned).

| | |
|---|---|
| **Issue** | Three improvement proposals from the 2026-12-15 full audit, each in the Notes' proposals block with its value, cost, risk and success criterion. All three accepted by the owner on 2026-12-15 (F-149-T01); each is built in its own step with tests: F-149-T02, F-149-T03, F-149-T04. |
| **Reproduce** | Evidence in docs/audits/2026-12-15-full-harness.md: 42 of 130 CI runs since 2026-12-08 failed, about 40 of them on the 'PR names itself' step of a PR's first run; the ledger header stayed on 7e6582c while 59 PRs merged; check:rule-load went from within budgets to 3 over in a day (F-148). |
| **Check** | F-149-T01: the owner accepts, declines or postpones each proposal; each decision is recorded in the proposals block with its date and words; an accepted one becomes its own step with tests before any change. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-149-t05"></a>F-149-T05 — Second weekly audit within the rule-load budgets | — | 0 h | 0.25 h | Planned | later-checks | 🤖 | PR #734 opened by NERV from coding/f-149-t05-2d4e3ebe; PR #742 built |
| 🟢 Small | **Total** | — | 0 h (0 of 5 steps recorded) | 0.25 h | 4 of 5 completed | | | |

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
| PR / evidence | Steps: F-149-T01: PR #579 recorded · F-149-T02: PR #579 recorded; PR #583 recorded; PR #636 closing sweep 2026-12-21; PR #674 closing sweep 2026-12-22 · F-149-T03: PR #579 recorded; PR #583 recorded; PR #636 closing sweep 2026-12-21; PR #674 closing sweep 2026-12-22 · F-149-T04: PR #579 recorded; PR #601 recorded; PR #604 derived closing 2026-12-17 · F-149-T05: PR #734 opened by NERV from coding/f-149-t05-2d4e3ebe; PR #742 built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-225"></a>[🐞 B-225](#top)

**tools/bricks-shell.mjs installs an older Bricks range than the Bricks app-shell page**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-225-T01 — The shell tool installs the range the Bricks page names (failing test first) (Planned).

| | |
|---|---|
| **Issue** | BRICKS_RANGE in tools/bricks-shell.mjs is ^0.34.0, which for a 0.x version stays below 0.35.0, while Bricks' docs/adoption/app-shell.md says ^0.40.0 (seen on 2026-12-23): a new project gets an old Bricks. |
| **Reproduce** | Compare BRICKS_RANGE in tools/bricks-shell.mjs with "1. Version" in Bricks' docs/adoption/app-shell.md. |
| **Check** | The tool installs the range the page names, without a second copy of the number that can go stale, or a check reports when the two differ. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas |
|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-225-t01"></a>B-225-T01 — The shell tool installs the range the Bricks page names (failing test first) | — | 0 h | 1.5 h | Planned | templates-and-rules |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-225.md)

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
