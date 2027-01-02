# Project harness backlog

Current work ledger, reviewed 22 December 2026 against main `3329757`. Closing sweep for release v14.13.0, records only (#701). PRs #683 to #694 and #696 to #700 merged on green CI.

History: [reconciliation log](archive/reconciliation-2026.md).

<!-- totals:start -->
**Remaining effort:** 100.25 h across 103 open steps of 12 features and 10 other records. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, most urgent first.

### <a id="f-174"></a>[✨ F-174](#top)

**What the checks of 18.5.0 still let through is refused**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟣 Very large | 8.25 h | — | [F-173-T28](#f-173-t28), [F-173-T68](#f-173-t68) | 🤖 | — | — |

💻 **→** Next: F-174-T01 — A comment excuses a dropped error only when it speaks of the failure (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The second reading of 18.5.0 and the reviews of its roll-out found places where a rule reads as enforced and a breach still passes. |
| **Reproduce** | Each step names its own case; the exact forms are in the owner's private notes. |
| **Check** | Each step's test, committed failing first, and the try-out on a copy of every project. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-174-t01"></a>F-174-T01 — A comment excuses a dropped error only when it speaks of the failure | 0.25 h | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #841 opened by NERV from coding/f-174-t01-1b786f16; PR #854 18.9.0, joins the drafts |
| 🟢 Small | <a id="f-174-t02"></a>F-174-T02 — A fixed wait is counted wherever a test writes it | 1 h | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #855 built |
| 🟢 Small | <a id="f-174-t03"></a>F-174-T03 — A step's change of status in a train is judged before it lands | 1.5 h | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #846 opened by NERV from coding/f-174-t03-4edfc041; PR #854 18.9.0, joins the drafts |
| 🟢 Small | <a id="f-174-t04"></a>F-174-T04 — A heavy command in a script waits its turn too | 1 h | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #855 built |
| 🟢 Small | <a id="f-174-t05"></a>F-174-T05 — The count of hand-built parts falls only when one is gone | 1.5 h | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #855 built |
| 🟢 Small | <a id="f-174-t06"></a>F-174-T06 — A rule answered by a check counts only where the project runs that check | 1 h | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #855 built |
| 🟢 Small | <a id="f-174-t07"></a>F-174-T07 — A repository beside this one is named the same way from every working copy | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #860 opened by NERV from coding/f-174-t07-70e35b0c; PR #866 joined in 18.11.0 |
| 🟡 Medium | <a id="f-174-t11"></a>F-174-T11 — The findings of the first run on another day are judged one by one | — | 0 h | 1.5 h | Planned | — | — | rules-enforced | 🤖 | — |
| 🟢 Small | <a id="f-174-t12"></a>F-174-T12 — A step says in a field of its own that a session does it, not a queue's job | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #848 planned; taken in from #833; PR #868 opened by NERV from coding/f-174-t12-7fa82da1 |
| 🟢 Small | <a id="f-174-t13"></a>F-174-T13 — A bug's step keeps its file when its record closes, and the late-workflow check says when it cannot read a schedule | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #869 opened by NERV from coding/f-174-t13-cbb41d1f |
| 🟡 Medium | <a id="f-174-t14"></a>F-174-T14 — Everything on one machine that asks GitHub shares one reserve, as NERV's own readers do | — | 0 h | 2 h | Planned | — | — | rules-enforced | 🤖 | — |
| 🟡 Medium | <a id="f-174-t15"></a>F-174-T15 — A project with one or two hand-built parts left says honestly at an upgrade why none goes | — | 0 h | 1.5 h | Planned | — | — | rules-enforced | 🤖 | — |
| 🟢 Small | <a id="f-174-t16"></a>F-174-T16 — The weekly run on another day has a place for a setup step | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #861 opened by NERV from coding/f-174-t16-b7f55460; PR #866 joined in 18.11.0 |
| 🟢 Small | <a id="f-174-t17"></a>F-174-T17 — new note and work:pr work on a record that is still Markdown | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #862 opened by NERV from coding/f-174-t17-e28973c9; PR #866 joined in 18.11.0 |
| 🟢 Small | <a id="f-174-t18"></a>F-174-T18 — The test of the folder of work copies runs on Windows in CI | 1 h | 0 h | 0 h | Implemented; verification pending | — | [F-173-T28](#f-173-t28) | rules-enforced | 🤖 | PR #843 recorded; PR #851 opened by NERV from coding/f-174-t18-c21ced11; PR #854 18.9.0, joins the drafts |
| 🟢 Small | <a id="f-174-t19"></a>F-174-T19 — The template looks for what a test run left, and a check names a project that does not | — | 0 h | 0 h | Implemented; verification pending | — | [F-173-T68](#f-173-t68) | rules-enforced | 🤖 | PR #843 recorded; PR #847 opened by NERV from coding/f-174-t19-940fe91e; PR #854 18.9.0, joins the drafts |
| 🟢 Small | <a id="f-174-t22"></a>F-174-T22 — A reason that says what happens later to what was dropped is a reason | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #854 recorded; PR #871 opened by NERV from coding/f-174-t22-40f1659f |
| 🟢 Small | <a id="f-174-t23"></a>F-174-T23 — The look after the tests knows more runners, Windows jobs and ways to write a workflow | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #854 recorded; PR #872 opened by NERV from coding/f-174-t23-f91e206a |
| 🟢 Small | <a id="f-174-t24"></a>F-174-T24 — An answer of the owner settles a question by all its words, and not when it says still open | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #854 recorded; PR #870 opened by NERV from coding/f-174-t24-c81348da |
| 🟢 Small | <a id="f-174-t25"></a>F-174-T25 — Only a tool's own options are options, and a long program is read in a time that grows with its length | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #854 recorded; PR #873 opened by NERV from coding/f-174-t25-933e4e5f |
| 🟢 Small | <a id="f-174-t26"></a>F-174-T26 — A right review line that holds "to be" is taken | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #866 planned; PR #867 opened by NERV from coding/f-174-t26-eb8a3a6b |
| 🟢 Small | <a id="f-174-t27"></a>F-174-T27 — A loop that reads another branch name is not refused as a push to main | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #866 planned; PR #889 opened by NERV from coding/f-174-t27-3892964a |
| 🟢 Small | <a id="f-174-t28"></a>F-174-T28 — The page of the guard says that the owner adds its hook by hand | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #866 planned; PR #875 opened by NERV from coding/f-174-t28-55da79a7 |
| 🟢 Small | <a id="f-174-t29"></a>F-174-T29 — The behaviour scenario on a copied page passes again, or says why not | — | 0 h | 1 h | Planned | — | — | rules-enforced | 🤖 | PR #866 planned |
| 🟡 Medium | <a id="f-174-t30"></a>F-174-T30 — The weekly run on another day moves the clock of every process, and names what failed | — | 0 h | 2 h | Planned | — | — | rules-enforced | 🤖 | PR #878 planned |
| 🟢 Small | <a id="f-174-t31"></a>F-174-T31 — Closing a step reads the finished archive text, and takes an address before a path | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #878 planned |
| 🟢 Small | <a id="f-174-t32"></a>F-174-T32 — Only a note that says a record stays open keeps it open, not prose that holds the words | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #878 planned |
| 🟢 Small | <a id="f-174-t33"></a>F-174-T33 — The upgrade page of 18.11 says what the first two projects met | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | 🤖 | PR #878 planned |
| 🟢 Small | <a id="f-174-t20"></a>F-174-T20 — Read the first real red pull request that the lander brings up to date | — | 0 h | 0.25 h | Planned | not before 2027-01-07 | [F-174-T08](#f-174-t08) | later-checks | ⏳ 🤖 | PR #843 recorded |
| 🟢 Small | <a id="f-174-t08"></a>F-174-T08 — A red change whose repair is already on main is brought up to date | 1 h | 0 h | 0 h | Implemented; verification pending | [F-174-T20](#f-174-t20) | — | rules-enforced | 🤖 | PR #823 recorded; PR #830 joined in 18.6.0; PR #837 opened by NERV from coding/f-174-t08-67a7d59c; PR #842 read on main; PR #843 waits for F-174-T20 |
| 🟣 Very large | **Total** | 9 h (9 of 33 steps) | 0 h (0 of 33 steps recorded) | 8.25 h | 3 of 33 completed | | | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-174-t09"></a>F-174-T09 — What AGENTS says about a merge and what the lander does agree | 0.75 h | 0 h | Completed | PR #827 recorded; PR #830 joined in 18.6.0; PR #838 opened by NERV from coding/f-174-t09-bbe81a4c; PR #854 18.9.0, joins the drafts |
| — | <a id="f-174-t10"></a>F-174-T10 — A Python test run by marker proves nothing about the tests it leaves out | — | 0 h | Completed | PR #830 joined in 18.6.0; PR #839 opened by NERV from coding/f-174-t10-f3827b96; PR #854 18.9.0, joins the drafts |
| — | <a id="f-174-t21"></a>F-174-T21 — Owner: one question, 3 minutes: do you want GitHub's merge queue in any project? | — | 0 h | Completed | PR #843 recorded; PR #866 joined in 18.11.0 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-174.md) · [Notes](work/notes/F-174/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-174-T01: PR #841 opened by NERV from coding/f-174-t01-1b786f16; PR #854 18.9.0, joins the drafts · F-174-T02: PR #855 built · F-174-T03: PR #846 opened by NERV from coding/f-174-t03-4edfc041; PR #854 18.9.0, joins the drafts · F-174-T04: PR #855 built · F-174-T05: PR #855 built · F-174-T06: PR #855 built · F-174-T07: PR #860 opened by NERV from coding/f-174-t07-70e35b0c; PR #866 joined in 18.11.0 · F-174-T08: PR #823 recorded; PR #830 joined in 18.6.0; PR #837 opened by NERV from coding/f-174-t08-67a7d59c; PR #842 read on main; PR #843 waits for F-174-T20 · F-174-T09: PR #827 recorded; PR #830 joined in 18.6.0; PR #838 opened by NERV from coding/f-174-t09-bbe81a4c; PR #854 18.9.0, joins the drafts · F-174-T10: PR #830 joined in 18.6.0; PR #839 opened by NERV from coding/f-174-t10-f3827b96; PR #854 18.9.0, joins the drafts · F-174-T12: PR #848 planned; taken in from #833; PR #868 opened by NERV from coding/f-174-t12-7fa82da1 · F-174-T13: PR #869 opened by NERV from coding/f-174-t13-cbb41d1f · F-174-T16: PR #861 opened by NERV from coding/f-174-t16-b7f55460; PR #866 joined in 18.11.0 · F-174-T17: PR #862 opened by NERV from coding/f-174-t17-e28973c9; PR #866 joined in 18.11.0 · F-174-T18: PR #843 recorded; PR #851 opened by NERV from coding/f-174-t18-c21ced11; PR #854 18.9.0, joins the drafts · F-174-T19: PR #843 recorded; PR #847 opened by NERV from coding/f-174-t19-940fe91e; PR #854 18.9.0, joins the drafts · F-174-T20: PR #843 recorded · F-174-T21: PR #843 recorded; PR #866 joined in 18.11.0 · F-174-T22: PR #854 recorded; PR #871 opened by NERV from coding/f-174-t22-40f1659f · F-174-T23: PR #854 recorded; PR #872 opened by NERV from coding/f-174-t23-f91e206a · F-174-T24: PR #854 recorded; PR #870 opened by NERV from coding/f-174-t24-c81348da · F-174-T25: PR #854 recorded; PR #873 opened by NERV from coding/f-174-t25-933e4e5f · F-174-T26: PR #866 planned; PR #867 opened by NERV from coding/f-174-t26-eb8a3a6b · F-174-T27: PR #866 planned; PR #889 opened by NERV from coding/f-174-t27-3892964a · F-174-T28: PR #866 planned; PR #875 opened by NERV from coding/f-174-t28-55da79a7 · F-174-T29: PR #866 planned · F-174-T30: PR #878 planned · F-174-T31: PR #878 planned · F-174-T32: PR #878 planned · F-174-T33: PR #878 planned. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-31 |
| Verification | Pending |
| Reviewed | 2026-12-31 |

</details>

---

### <a id="b-240"></a>[🐞 B-240](#top)

**The guard reads a line with its own variables once, and a value can change how the rest is read**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: B-240-T01 — The guard reads a line with its own variables twice (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The guard writes out the variables that a line sets itself, and reads the line that comes out. Some values change how the rest of that line is read. |
| **Reproduce** | Run the test of B-240-T01 in tools/test-guard.mjs on 18.12.0: it fails. |
| **Check** | A line with its own variables is read with every value written out, and again as it stands; what either reading refuses is refused. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-240-t01"></a>B-240-T01 — The guard reads a line with its own variables twice (failing test first) | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | PR #884 |
| 🟢 Small | <a id="b-240-t02"></a>B-240-T02 — A value is text, a train is what its commits hold, and the default branch may have any name | — | 0 h | 0 h | Implemented; verification pending | — | [B-240-T03](#b-240-t03) | rules-enforced | PR #886 18.12.2 |
| 🟡 Medium | <a id="b-240-t03"></a>B-240-T03 — The guard answers a very long line in time | — | 0 h | 3 h | Planned | [B-240-T02](#b-240-t02) | — | rules-enforced | — |
| 🟡 Medium | **Total** | — | 0 h (0 of 3 steps recorded) | 3 h | 0 of 3 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-240.md) · [Notes](work/notes/B-240/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-240-T01: PR #884 · B-240-T02: PR #886 18.12.2. — |
| Components | — |
| Decisions | — |
| Opened | 2027-01-02 |
| Verification | Pending |
| Reviewed | 2027-01-02 |

</details>

---

### <a id="f-173"></a>[✨ F-173](#top)

**Every rule has something behind it, and every check is on**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟣 Very large | 46.5 h | [F-174-T18](#f-174-t18), [F-174-T19](#f-174-t19) | — | 🤖 | — | — |

💻 **→** Next: F-173-T10 — The last two of the ten outdated rules are corrected in their projects (Planned).

| | |
|---|---|
| **Issue** | The owner, 2026-12-29: "find what never run or failed or superseed, for all prohects and global [...] stops new unchecked rules and enforce already existing". Of 456 written rules in 12 projects, 150 had a whole check behind them, 145 part of one and 49 nothing. Of 506 checks, 335 worked in each project that has them; others were never run by CI, only warned, or were left off by an upgrade note, and nobody came back. |
| **Reproduce** | A project adds a line to AGENTS.md with nothing that checks it, leaves `uiRoles` out, or closes a bug without a test: every check passes. |
| **Check** | A new rule without an answer, a check that is off without a reason, a changed safety line, a changed copied file and a repaired bug without its test each fail `check:rules` in every project, with no setting to switch that on. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-173-t10"></a>F-173-T10 — The last two of the ten outdated rules are corrected in their projects | 0.5 h | 0 h | 0.5 h | Planned | — | [F-173-T90](#f-173-t90) | rules-enforced | — |
| 🟡 Medium | <a id="f-173-t20"></a>F-173-T20 — Rules are trimmed: each said once, with one owner, and the start of a job holds only what every step needs | — | 0 h | 2 h | Ready | — | — | rules-enforced | PR #740 step planned; PR #744 built |
| 🟢 Small | <a id="f-173-t28"></a>F-173-T28 — Work copies stand in jobs/&lt;project&gt;/&lt;name&gt;: one setting, read by new.mjs and the pages | 2 h | 0 h | 0 h | Implemented; verification pending | [F-174-T18](#f-174-t18) | [F-173-T91](#f-173-t91) | rules-enforced | PR #750 planned; PR #794 opened by NERV from coding/f-173-t28-deb54e7f; PR #807 joined in 18.5.0; PR #810 opened by NERV from coding/f-173-t28-9c3c8504; PR #830 joined in 18.6.0; PR #842 read on main; PR #843 waits for F-174-T18; PR #854 its run on Windows |
| 🟢 Small | <a id="f-173-t29"></a>F-173-T29 — The guard sees the remaining forms of a heavy run and a linked install | 0 h | 0 h | 0 h | Implemented; verification pending | — | [F-173-T87](#f-173-t87) | rules-enforced | PR #750 planned; PR #855 built |
| 🟢 Small | <a id="f-173-t34"></a>F-173-T34 — The template's own list of copied files is complete | 1 h | 0 h | 0.25 h | Planned | — | — | rules-enforced | PR #753 planned; PR #767 built; PR #779 opened by NERV from coding/f-173-t34-44472dcf; PR #782 read on main; PR #842 read on main |
| 🟡 Medium | <a id="f-173-t38"></a>F-173-T38 — One form of acceptance line that a script can close by, written by new.mjs and asked by check:work | — | 0 h | 3 h | Planned | — | — | rules-enforced | — |
| 🟢 Small | <a id="f-173-t40"></a>F-173-T40 — Whoever closes the last open step of a record decides on the record in the same change | — | 0 h | 1 h | Planned | — | — | rules-enforced | PR #754 recorded; PR #864 opened by NERV from coding/f-173-t40-82238303; PR #866 joined in 18.11.0 |
| 🟢 Small | <a id="f-173-t41"></a>F-173-T41 — work:close asks at once for the test and the review that check:rules asks for later, and a title with "test:" is not taken for them | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | PR #754 recorded; PR #863 opened by NERV from coding/f-173-t41-aaf9ad59; PR #866 joined in 18.11.0 |
| 🔴 Large | <a id="f-173-t52"></a>F-173-T52 — Each project names its guarded files, its real devices and the outside services it needs | — | 0 h | 6 h | Planned | — | [F-173-T65](#f-173-t65) | rules-enforced | PR #776 recorded |
| 🟡 Medium | <a id="f-173-t53"></a>F-173-T53 — What several projects built alike is listed, each with its outcome and its place | 2 h | 0 h | 2 h | Planned | — | [F-173-T81](#f-173-t81), [F-173-T82](#f-173-t82) | rules-enforced | PR #776 recorded |
| 🟢 Small | <a id="f-173-t54"></a>F-173-T54 — check:work refuses a planned step of a job that is larger than three hours, and says how to split it | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | PR #845 opened by NERV from coding/f-173-t54-c62323a1; PR #848 the trial in the release notes |
| 🟡 Medium | <a id="f-173-t56"></a>F-173-T56 — A bug record names its kind from one shared list of causes | — | 0 h | 3 h | Planned | — | [F-173-T59](#f-173-t59), [F-173-T60](#f-173-t60) | rules-enforced | PR #866 left out of 18.11.0, says what is missing |
| 🟢 Small | <a id="f-173-t61"></a>F-173-T61 — The eight lines are tried on the repairs of 2026-12-30 | — | 0 h | 1 h | Planned | — | — | rules-enforced | — |
| 🟢 Small | <a id="f-173-t62"></a>F-173-T62 — A change that waits in a train starts no round of its own, and the lander says where each one stands | — | 0 h | 1 h | Planned | — | — | rules-enforced | PR #830 joined in 18.6.0 |
| 🟢 Small | <a id="f-173-t63"></a>F-173-T63 — When GitHub's queue is over the limit, a train takes every change that is ready | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | PR #849 opened by NERV from coding/f-173-t63-43238fdd; PR #852 18.8.0, takes the place of #849 |
| 🟡 Medium | <a id="f-173-t64"></a>F-173-T64 — A job that failed only on its time runs again alone, once; a failed test never does | — | 0 h | 2 h | Planned | — | [F-173-T67](#f-173-t67) | rules-enforced | PR #850 a first build, not taken; PR #852 what was measured |
| 🟢 Small | <a id="f-173-t68"></a>F-173-T68 — After a whole test run nothing of it is left | — | 0 h | 0 h | Implemented; verification pending | [F-174-T19](#f-174-t19) | — | rules-enforced | PR #830 joined in 18.6.0; PR #842 read on main; PR #843 waits for F-174-T19 |
| 🟢 Small | <a id="f-173-t70"></a>F-173-T70 — Every check is shown failing once, and says what it did not read | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | PR #827 recorded; PR #831 opened by NERV from coding/f-173-t70-c7cd5af2; PR #854 18.9.0, joins the drafts |
| 🟢 Small | <a id="f-173-t71"></a>F-173-T71 — One command writes down right work that a check refused | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | PR #827 recorded; PR #836 opened by NERV from coding/f-173-t71-82a24c8c; PR #854 18.9.0, joins the drafts |
| 🟢 Small | <a id="f-173-t73"></a>F-173-T73 — The check of every page has run in a real browser, in one project | — | 0 h | 1 h | Planned | — | — | rules-enforced | — |
| 🟢 Small | <a id="f-173-t74"></a>F-173-T74 — A tool or route refuses a field it does not know | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | PR #857 opened by NERV from coding/f-173-t74-e2fa58fe; PR #866 joined in 18.11.0 |
| 🟢 Small | <a id="f-173-t77"></a>F-173-T77 — The reviewer's list asks for a late answer, a stop halfway, two who save at once and "done" without a look | 1 h | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | PR #828 opened by NERV from coding/f-173-t77-4fdff78e; PR #854 18.9.0, joins the drafts |
| 🟢 Small | <a id="f-173-t78"></a>F-173-T78 — The same fact in two pages is named, and the second page links to the first | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | PR #865 opened by NERV from coding/f-173-t78-ddfef797; PR #866 joined in 18.11.0 |
| 🟢 Small | <a id="f-173-t79"></a>F-173-T79 — check:rules refuses a changed tool, route or setting whose page stays as it was | — | 0 h | 0.5 h | Planned | — | [F-173-T49](#f-173-t49) | rules-enforced | PR #835 opened by NERV from coding/f-173-t79-cee6d775; PR #854 18.9.0, joins the drafts |
| 🟡 Medium | <a id="f-173-t80"></a>F-173-T80 — The settings and commands a page names exist, and the 36 names that are gone today are repaired | — | 0 h | 3 h | Planned | — | [F-173-T49](#f-173-t49) | rules-enforced | PR #866 left out of 18.11.0, says what is missing |
| 🟢 Small | <a id="f-173-t49"></a>F-173-T49 — What a page or README says of the code is checked | 5 h | 0 h | 0 h | Implemented; verification pending | [F-173-T79](#f-173-t79), [F-173-T80](#f-173-t80) | — | rules-enforced | PR #776 recorded; PR #783 opened by NERV from coding/f-173-t49-cbf44207; PR #792 recorded; PR #800 opened by NERV from coding/f-173-t49-8746f6ba |
| 🟢 Small | <a id="f-173-t84"></a>F-173-T84 — check:work refuses a question to the owner in prose, and a line that waits for something no step waits for | — | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | PR #832 opened by NERV from coding/f-173-t84-59060b69; PR #854 18.9.0, joins the drafts |
| 🟢 Small | <a id="f-173-t85"></a>F-173-T85 — The steps that the reader of 93 found are repaired in their projects | — | 0 h | 1 h | Planned | — | — | rules-enforced | — |
| 🟢 Small | <a id="f-173-t86"></a>F-173-T86 — The pull request record check refuses the known forms of a review line that names no review made | 0.5 h | 0 h | 0 h | Implemented; verification pending | — | [F-173-T87](#f-173-t87) | rules-enforced | PR #855 built |
| 🟡 Medium | <a id="f-173-t88"></a>F-173-T88 — NERV uses the harness's own tools, or says why not | — | 0 h | 2 h | Planned | — | [F-173-T90](#f-173-t90) | rules-enforced | — |
| 🟡 Medium | <a id="f-173-t89"></a>F-173-T89 — The private project checks its rules | — | 0 h | 1.5 h | Planned | — | [F-173-T90](#f-173-t90) | rules-enforced | — |
| 🟢 Small | <a id="f-173-t92"></a>F-173-T92 — A page or folder put loose in docs/design is refused | 1 h | 0 h | 0 h | Implemented; verification pending | — | — | rules-enforced | PR #834 opened by NERV from coding/f-173-t92-71d7a529; PR #854 18.9.0, joins the drafts |
| 🟡 Medium | <a id="f-173-t99"></a>F-173-T99 — The guard sees where a screenshot, a download and a converted picture are saved | — | 0 h | 1.5 h | Planned | — | — | rules-enforced | — |
| 🟢 Small | <a id="f-173-t59"></a>F-173-T59 — A second fault of a kind that has a check reopens that check | — | 0 h | 1 h | Planned | [F-173-T56](#f-173-t56) | — | rules-enforced | — |
| 🟢 Small | <a id="f-173-t60"></a>F-173-T60 — The live index counts each kind of fault and its returns | — | 0 h | 1 h | Planned | [F-173-T56](#f-173-t56) | — | rules-enforced | — |
| 🟢 Small | <a id="f-173-t65"></a>F-173-T65 — The lists of guarded files, devices and outside needs stand in every project, and the first weekly look has run | — | 0 h | 1 h | Planned | [F-173-T52](#f-173-t52) | — | rules-enforced | — |
| 🟢 Small | <a id="f-173-t66"></a>F-173-T66 — The unit tests run once a week on another day, in another time zone and home folder | 2 h | 0 h | 0.25 h | Planned | not before 2027-01-04 | — | rules-enforced | PR #830 joined in 18.6.0; PR #843 the first weekly run is read |
| 🟡 Medium | <a id="f-173-t67"></a>F-173-T67 — Every CI job has a time limit, and a test near its limit is a finding | — | 0 h | 1.5 h | Planned | [F-173-T64](#f-173-t64) | — | rules-enforced | — |
| 🟡 Medium | <a id="f-173-t81"></a>F-173-T81 — The first shared part of the list is built | — | 0 h | 2.5 h | Planned | [F-173-T53](#f-173-t53) | [F-173-T83](#f-173-t83) | rules-enforced | — |
| 🟡 Medium | <a id="f-173-t82"></a>F-173-T82 — The second shared part of the list is built | — | 0 h | 2.5 h | Planned | [F-173-T53](#f-173-t53) | [F-173-T83](#f-173-t83) | rules-enforced | — |
| 🟢 Small | <a id="f-173-t83"></a>F-173-T83 — The first two shared parts have replaced the copies in the projects | — | 0 h | 1 h | Planned | [F-173-T81](#f-173-t81), [F-173-T82](#f-173-t82) | — | rules-enforced | — |
| 🟢 Small | <a id="f-173-t87"></a>F-173-T87 — The new forms refuse no right work: tried on a normal day | — | 0 h | 1 h | Planned | [F-173-T29](#f-173-t29), [F-173-T86](#f-173-t86) | — | rules-enforced | — |
| 🟢 Small | <a id="f-173-t90"></a>F-173-T90 — The map of the rules in NERV is all green | — | 0 h | 1 h | Planned | [F-173-T10](#f-173-t10), [F-173-T88](#f-173-t88), [F-173-T89](#f-173-t89) | — | rules-enforced | — |
| 🟡 Medium | <a id="f-173-t91"></a>F-173-T91 — The sweep reads the old and the new folder of work copies, and names loose files in both | — | 0 h | 1.5 h | Planned | [F-173-T28](#f-173-t28) | — | rules-enforced | — |
| 🟣 Very large | **Total** | 73.25 h (40 of 99 steps) | 0 h (0 of 99 steps recorded) | 46.5 h | 55 of 99 completed | | | | |

<details><summary>Done steps (55)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-173-t01"></a>F-173-T01 — Hand-built interface parts are refused by default | 1 h | 0 h | Completed | PR #735 built; PR #745 checked |
| — | <a id="f-173-t02"></a>F-173-T02 — A rule with nothing behind it fails | — | 0 h | Completed | PR #735 built; PR #745 checked; PR #767 closed with its proof |
| — | <a id="f-173-t03"></a>F-173-T03 — A check that is off says why, or fails | — | 0 h | Completed | PR #735 built; PR #745 checked; PR #755 read on main |
| — | <a id="f-173-t04"></a>F-173-T04 — A repaired bug names its test | — | 0 h | Completed | PR #735 built; PR #745 checked; PR #755 read on main |
| — | <a id="f-173-t05"></a>F-173-T05 — A copied file changed in a project fails there | — | 0 h | Completed | PR #735 built; PR #745 checked; PR #755 read on main |
| — | <a id="f-173-t06"></a>F-173-T06 — A late review fails like a late audit, by days or by landed changes | — | 0 h | Completed | PR #735 built; PR #745 checked; PR #755 read on main |
| — | <a id="f-173-t07"></a>F-173-T07 — A finished job without a commit gives its folder back after two days | 0.5 h | 0 h | Completed | PR #735 built; PR #745 checked; PR #755 read on main; PR #767 built; PR #785 opened by NERV from coding/f-173-t07-5aee296f; PR #792 recorded; PR #842 read on main |
| — | <a id="f-173-t08"></a>F-173-T08 — A source file over the budget fails unless it was known and did not grow | — | 0 h | Completed | PR #735 built; PR #745 checked; PR #755 read on main |
| — | <a id="f-173-t09"></a>F-173-T09 — A done bug or P1 record without its test or review fails | — | 0 h | Completed | PR #735 built; PR #745 checked; PR #755 read on main |
| — | <a id="f-173-t11"></a>F-173-T11 — A session that ends names the processes it leaves | 2 h | 0 h | Completed | PR #737 opened by NERV from coding/f-173-t11-40060d81; PR #742 built; PR #745 checked; PR #755 read on main |
| — | <a id="f-173-t12"></a>F-173-T12 — A scan refuses secrets, personal data and real places in every project | 4 h | 0 h | Completed | PR #735 the scan, without device serials; PR #736 opened by NERV from coding/f-173-t12-f96da482; PR #742 built; PR #745 checked; PR #755 read on main |
| — | <a id="f-173-t13"></a>F-173-T13 — main and release tags are protected in every project, and check:rules sees it | — | 0 h | Completed | PR #744 built; PR #755 read on main |
| — | <a id="f-173-t14"></a>F-173-T14 — Unused exports and files fail in projects without Angular too | 3 h | 0 h | Completed | PR #742 built; PR #743 built; PR #745 checked; PR #755 read on main |
| — | <a id="f-173-t15"></a>F-173-T15 — A step that waits on another repository's step from a master fails | — | 0 h | Completed | PR #735 built; PR #745 checked; PR #755 read on main |
| — | <a id="f-173-t16"></a>F-173-T16 — Literal colours fail outside the token files | — | 0 h | Completed | PR #739 opened by NERV from coding/f-173-t16-063d39da; PR #742 built; PR #745 checked; PR #755 read on main |
| — | <a id="f-173-t17"></a>F-173-T17 — A version on main without its tag fails after a day, and a branch from a stale clone is refused | 2 h | 0 h | Completed | PR #742 built; PR #745 checked; PR #755 read on main |
| — | <a id="f-173-t18"></a>F-173-T18 — Coverage of the harness's own tools is measured and may not fall | — | 0 h | Completed | PR #735 built; PR #745 checked; PR #755 read on main |
| — | <a id="f-173-t19"></a>F-173-T19 — The search for a near-copy also reads the backlogs of the other repositories | 2 h | 0 h | Completed | PR #738 opened by NERV from coding/f-173-t19-62866caa; PR #742 built; PR #745 checked |
| — | <a id="f-173-t21"></a>F-173-T21 — Script first: the harness says when a check, a script, a skill or an agent is the right one, and refuses a copy of one that exists | 1 h | 0 h | Completed | PR #740 step planned; PR #744 built; PR #755 read on main; PR #767 built; PR #784 opened by NERV from coding/f-173-t21-30dd3efb; PR #792 joined in 18.4.0 |
| — | <a id="f-173-t22"></a>F-173-T22 — The guard protects a fixed folder on Windows too | — | 0 h | Completed | PR #746 built; PR #755 read on main |
| — | <a id="f-173-t23"></a>F-173-T23 — Each instruction of a procedure page is checked, judged by a named role, or removed | — | 0 h | Completed | PR #748 built; PR #755 read on main |
| — | <a id="f-173-t24"></a>F-173-T24 — Each finding of an audit has an outcome with its date | — | 0 h | Completed | PR #748 built; PR #755 read on main |
| — | <a id="f-173-t25"></a>F-173-T25 — One heavy run on a machine at a time, refused otherwise | — | 0 h | Completed | PR #748 built; PR #755 read on main |
| — | <a id="f-173-t26"></a>F-173-T26 — The 88 instructions a script could refuse get their check, or a named role that judges, or go | 6 h | 0 h | Completed | PR #748 planned; PR #750 built; PR #767 one judged answer has a check; PR #842 read on main |
| — | <a id="f-173-t27"></a>F-173-T27 — 18.0.1: no false alarm for constructors, and a line of heavy runs that a stopped run cannot hold | — | 0 h | Completed | PR #749 built; PR #755 read on main |
| — | <a id="f-173-t30"></a>F-173-T30 — Small runs go beside the big one while the machine has room | — | 0 h | Completed | PR #750 built; PR #842 read on main |
| — | <a id="f-173-t31"></a>F-173-T31 — 18.2.0: a lander asks its merge check just before each merge, and closes its own train when it is stopped | 2 h | 0 h | Completed | PR #751; PR #767 a bad landing section is refused; PR #775 opened by NERV from coding/f-173-t31-35579cde; PR #782 read on main |
| — | <a id="f-173-t32"></a>F-173-T32 — The first pull request of a new project can be green | 1.5 h | 0 h | Completed | PR #753 planned; PR #767 built; PR #778 opened by NERV from coding/f-173-t32-d17fa856; PR #782 read on main |
| — | <a id="f-173-t33"></a>F-173-T33 — The join checklist names the checks as GitHub does | 0.5 h | 0 h | Completed | PR #753 planned; PR #767 built; PR #842 read on main |
| — | <a id="f-173-t35"></a>F-173-T35 — A CI workflow for a project of the core stack | 1 h | 0 h | Completed | PR #753 planned; PR #767 built; PR #780 opened by NERV from coding/f-173-t35-c7d097b0; PR #782 read on main |
| — | <a id="f-173-t36"></a>F-173-T36 — A review dated with the local day is not lost after midnight | 0.5 h | 0 h | Completed | PR #753 planned; PR #767 built; PR #781 opened by NERV from coding/f-173-t36-c41d1675; PR #782 read on main |
| — | <a id="f-173-t37"></a>F-173-T37 — check:rules knows Python tests | 1 h | 0 h | Completed | PR #753; PR #770 opened by NERV from coding/f-173-t37-3869fc6d; PR #792 recorded; PR #804 opened by NERV from coding/f-173-t37-ccede052 |
| — | <a id="f-173-t39"></a>F-173-T39 — check:work refuses the mistakes a reader found in 93 finished steps | 4 h | 0 h | Completed | PR #768 opened by NERV from coding/f-173-t39-15b86b56; PR #792 recorded; PR #801 opened by NERV from coding/f-173-t39-f7098caa |
| — | <a id="f-173-t42"></a>F-173-T42 — The merge check is asked again when GitHub's merge queue merges | 1 h | 0 h | Completed | PR #773 opened by NERV from coding/f-173-t42-dc7745e7; PR #792 recorded; PR #806 opened by NERV from coding/f-173-t42-48a5f387; PR #830 joined in 18.6.0; PR #843 waits for F-174-T21; PR #866 joined in 18.11.0 |
| — | <a id="f-173-t43"></a>F-173-T43 — The guard refuses a stash without a name where worktrees share it | 0.5 h | 0 h | Completed | PR #767 built; PR #787 opened by NERV from coding/f-173-t43-a0a381d3; PR #792 joined in 18.4.0 |
| — | <a id="f-173-t44"></a>F-173-T44 — A document or drawing outside the project is refused when it is saved, and when an answer points the owner to it | 2.5 h | 0 h | Completed | PR #771 recorded; PR #774 opened by NERV from coding/f-173-t44-80de1d32; PR #792 recorded; PR #818 verified on main and closed |
| — | <a id="f-173-t45"></a>F-173-T45 — The lander takes records into a train without a round of their own | 1.75 h | 0 h | Completed | PR #772 recorded; PR #796 opened by NERV from coding/f-173-t45-9e4292e2; PR #807 joined in 18.5.0; PR #818 verified on main and closed |
| — | <a id="f-173-t46"></a>F-173-T46 — The eight lines of a repair: cause, repair, looked for everywhere, kept away by, in one page with one reader | 2 h | 0 h | Completed | PR #776 recorded; PR #786 widened; PR #797 opened by NERV from coding/f-173-t46-12cb48e4; PR #807 joined in 18.5.0; PR #808 opened by NERV from coding/f-173-t46-291d4a89; PR #818 verified on main and closed |
| — | <a id="f-173-t47"></a>F-173-T47 — A new fixed wait in a test is refused, and those that stand only become fewer | 2 h | 0 h | Completed | PR #776 recorded; PR #798 opened by NERV from coding/f-173-t47-67319ccd; PR #807 joined in 18.5.0; PR #818 verified on main and closed |
| — | <a id="f-173-t48"></a>F-173-T48 — One check of every page of every app: narrow, long words, keyboard, colours, words for people | 8 h | 0 h | Completed | PR #776 recorded; PR #788 opened by NERV from coding/f-173-t48-b4e42d0a; PR #792 recorded; PR #802 opened by NERV from coding/f-173-t48-86a0c043; PR #818 verified on main and closed |
| — | <a id="f-173-t50"></a>F-173-T50 — Before a release each changed tool is tried on every project, read only | 1.5 h | 0 h | Completed | PR #776 recorded; PR #799 opened by NERV from coding/f-173-t50-65e5608f; PR #807 joined in 18.5.0; PR #809 opened by NERV from coding/f-173-t50-20204df0; PR #818 verified on main and closed |
| — | <a id="f-173-t51"></a>F-173-T51 — An error that is dropped without a word is refused in new code | 2 h | 0 h | Completed | PR #776 recorded; PR #795 opened by NERV from coding/f-173-t51-5da10c8a; PR #807 joined in 18.5.0; PR #818 verified on main and closed |
| — | <a id="f-173-t55"></a>F-173-T55 — The pull request of a repair is refused without its eight lines | 0.2 h | 0 h | Completed | PR #826 built; PR #830 joined in 18.6.0; PR #842 read on main |
| — | <a id="f-173-t57"></a>F-173-T57 — A repair without a pull request leaves its eight lines as a note | — | 0 h | Completed | PR #824 opened by NERV from coding/f-173-t57-78f86015; PR #830 joined in 18.6.0; PR #842 read on main |
| — | <a id="f-173-t58"></a>F-173-T58 — A bug record closes only with the search elsewhere and the proof that was seen | — | 0 h | Completed | PR #830 joined in 18.6.0; PR #842 read on main |
| — | <a id="f-173-t69"></a>F-173-T69 — check:fast and the light checks of CI are compared in each project | — | 0 h | Completed | PR #827 recorded; PR #830 joined in 18.6.0; PR #842 read on main |
| — | <a id="f-173-t72"></a>F-173-T72 — The trial of F-173-T50 has run on all real projects once, before a release | 1 h | 0 h | Completed | PR #807 tried before 18.5.0; PR #817 opened by NERV from coding/f-173-t72-fb339fda |
| — | <a id="f-173-t75"></a>F-173-T75 — A list that was cut says how many are left | 0.3 h | 0 h | Completed | PR #830 joined in 18.6.0; PR #842 read on main |
| — | <a id="f-173-t76"></a>F-173-T76 — A route, a tool or a part that nothing calls is named | 1.5 h | 0 h | Completed | PR #829 opened by NERV from coding/f-173-t76-562bbc23; PR #830 joined in 18.6.0; PR #842 read on main |
| — | <a id="f-173-t93"></a>F-173-T93 — The page check says which routes of a list it could not read | — | 0 h | Completed | PR #807 built in 18.5.0; PR #813 opened by NERV from coding/f-173-t93-0aa5e247 |
| — | <a id="f-173-t94"></a>F-173-T94 — The Stop hook stays quick on a long session | 2 h | 0 h | Completed | PR #830 joined in 18.6.0; PR #842 read on main |
| — | <a id="f-173-t95"></a>F-173-T95 — A Python test counts as proof of a rule only when the command really runs it | — | 0 h | Completed | PR #807 built in 18.5.0; PR #814 opened by NERV from coding/f-173-t95-528c734d |
| — | <a id="f-173-t96"></a>F-173-T96 — Three small faults that NERV met when it took 18.4.0 | — | 0 h | Completed | PR #807 built in 18.5.0; PR #815 opened by NERV from coding/f-173-t96-40daf075 |
| — | <a id="f-173-t97"></a>F-173-T97 — A shared check that does not run here is called open, with the step that brings it | — | 0 h | Completed | PR #807 built in 18.5.0; PR #818 verified on main and closed |
| — | <a id="f-173-t98"></a>F-173-T98 — A shared answer whose tool is not in the project is counted as not here, never as checked | — | 0 h | Completed | PR #807 built in 18.5.0; PR #818 verified on main and closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-173.md) · [Notes](work/notes/F-173/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-173-T01: PR #735 built; PR #745 checked · F-173-T02: PR #735 built; PR #745 checked; PR #767 closed with its proof · F-173-T03: PR #735 built; PR #745 checked; PR #755 read on main · F-173-T04: PR #735 built; PR #745 checked; PR #755 read on main · F-173-T05: PR #735 built; PR #745 checked; PR #755 read on main · F-173-T06: PR #735 built; PR #745 checked; PR #755 read on main · F-173-T07: PR #735 built; PR #745 checked; PR #755 read on main; PR #767 built; PR #785 opened by NERV from coding/f-173-t07-5aee296f; PR #792 recorded; PR #842 read on main · F-173-T08: PR #735 built; PR #745 checked; PR #755 read on main · F-173-T09: PR #735 built; PR #745 checked; PR #755 read on main · F-173-T11: PR #737 opened by NERV from coding/f-173-t11-40060d81; PR #742 built; PR #745 checked; PR #755 read on main · F-173-T12: PR #735 the scan, without device serials; PR #736 opened by NERV from coding/f-173-t12-f96da482; PR #742 built; PR #745 checked; PR #755 read on main · F-173-T13: PR #744 built; PR #755 read on main · F-173-T14: PR #742 built; PR #743 built; PR #745 checked; PR #755 read on main · F-173-T15: PR #735 built; PR #745 checked; PR #755 read on main · F-173-T16: PR #739 opened by NERV from coding/f-173-t16-063d39da; PR #742 built; PR #745 checked; PR #755 read on main · F-173-T17: PR #742 built; PR #745 checked; PR #755 read on main · F-173-T18: PR #735 built; PR #745 checked; PR #755 read on main · F-173-T19: PR #738 opened by NERV from coding/f-173-t19-62866caa; PR #742 built; PR #745 checked · F-173-T20: PR #740 step planned; PR #744 built · F-173-T21: PR #740 step planned; PR #744 built; PR #755 read on main; PR #767 built; PR #784 opened by NERV from coding/f-173-t21-30dd3efb; PR #792 joined in 18.4.0 · F-173-T22: PR #746 built; PR #755 read on main · F-173-T23: PR #748 built; PR #755 read on main · F-173-T24: PR #748 built; PR #755 read on main · F-173-T25: PR #748 built; PR #755 read on main · F-173-T26: PR #748 planned; PR #750 built; PR #767 one judged answer has a check; PR #842 read on main · F-173-T27: PR #749 built; PR #755 read on main · F-173-T28: PR #750 planned; PR #794 opened by NERV from coding/f-173-t28-deb54e7f; PR #807 joined in 18.5.0; PR #810 opened by NERV from coding/f-173-t28-9c3c8504; PR #830 joined in 18.6.0; PR #842 read on main; PR #843 waits for F-174-T18; PR #854 its run on Windows · F-173-T29: PR #750 planned; PR #855 built · F-173-T30: PR #750 built; PR #842 read on main · F-173-T31: PR #751; PR #767 a bad landing section is refused; PR #775 opened by NERV from coding/f-173-t31-35579cde; PR #782 read on main · F-173-T32: PR #753 planned; PR #767 built; PR #778 opened by NERV from coding/f-173-t32-d17fa856; PR #782 read on main · F-173-T33: PR #753 planned; PR #767 built; PR #842 read on main · F-173-T34: PR #753 planned; PR #767 built; PR #779 opened by NERV from coding/f-173-t34-44472dcf; PR #782 read on main; PR #842 read on main · F-173-T35: PR #753 planned; PR #767 built; PR #780 opened by NERV from coding/f-173-t35-c7d097b0; PR #782 read on main · F-173-T36: PR #753 planned; PR #767 built; PR #781 opened by NERV from coding/f-173-t36-c41d1675; PR #782 read on main · F-173-T37: PR #753; PR #770 opened by NERV from coding/f-173-t37-3869fc6d; PR #792 recorded; PR #804 opened by NERV from coding/f-173-t37-ccede052 · F-173-T39: PR #768 opened by NERV from coding/f-173-t39-15b86b56; PR #792 recorded; PR #801 opened by NERV from coding/f-173-t39-f7098caa · F-173-T40: PR #754 recorded; PR #864 opened by NERV from coding/f-173-t40-82238303; PR #866 joined in 18.11.0 · F-173-T41: PR #754 recorded; PR #863 opened by NERV from coding/f-173-t41-aaf9ad59; PR #866 joined in 18.11.0 · F-173-T42: PR #773 opened by NERV from coding/f-173-t42-dc7745e7; PR #792 recorded; PR #806 opened by NERV from coding/f-173-t42-48a5f387; PR #830 joined in 18.6.0; PR #843 waits for F-174-T21; PR #866 joined in 18.11.0 · F-173-T43: PR #767 built; PR #787 opened by NERV from coding/f-173-t43-a0a381d3; PR #792 joined in 18.4.0 · F-173-T44: PR #771 recorded; PR #774 opened by NERV from coding/f-173-t44-80de1d32; PR #792 recorded; PR #818 verified on main and closed · F-173-T45: PR #772 recorded; PR #796 opened by NERV from coding/f-173-t45-9e4292e2; PR #807 joined in 18.5.0; PR #818 verified on main and closed · F-173-T46: PR #776 recorded; PR #786 widened; PR #797 opened by NERV from coding/f-173-t46-12cb48e4; PR #807 joined in 18.5.0; PR #808 opened by NERV from coding/f-173-t46-291d4a89; PR #818 verified on main and closed · F-173-T47: PR #776 recorded; PR #798 opened by NERV from coding/f-173-t47-67319ccd; PR #807 joined in 18.5.0; PR #818 verified on main and closed · F-173-T48: PR #776 recorded; PR #788 opened by NERV from coding/f-173-t48-b4e42d0a; PR #792 recorded; PR #802 opened by NERV from coding/f-173-t48-86a0c043; PR #818 verified on main and closed · F-173-T49: PR #776 recorded; PR #783 opened by NERV from coding/f-173-t49-cbf44207; PR #792 recorded; PR #800 opened by NERV from coding/f-173-t49-8746f6ba · F-173-T50: PR #776 recorded; PR #799 opened by NERV from coding/f-173-t50-65e5608f; PR #807 joined in 18.5.0; PR #809 opened by NERV from coding/f-173-t50-20204df0; PR #818 verified on main and closed · F-173-T51: PR #776 recorded; PR #795 opened by NERV from coding/f-173-t51-5da10c8a; PR #807 joined in 18.5.0; PR #818 verified on main and closed · F-173-T52: PR #776 recorded · F-173-T53: PR #776 recorded · F-173-T54: PR #845 opened by NERV from coding/f-173-t54-c62323a1; PR #848 the trial in the release notes · F-173-T55: PR #826 built; PR #830 joined in 18.6.0; PR #842 read on main · F-173-T56: PR #866 left out of 18.11.0, says what is missing · F-173-T57: PR #824 opened by NERV from coding/f-173-t57-78f86015; PR #830 joined in 18.6.0; PR #842 read on main · F-173-T58: PR #830 joined in 18.6.0; PR #842 read on main · F-173-T62: PR #830 joined in 18.6.0 · F-173-T63: PR #849 opened by NERV from coding/f-173-t63-43238fdd; PR #852 18.8.0, takes the place of #849 · F-173-T64: PR #850 a first build, not taken; PR #852 what was measured · F-173-T66: PR #830 joined in 18.6.0; PR #843 the first weekly run is read · F-173-T68: PR #830 joined in 18.6.0; PR #842 read on main; PR #843 waits for F-174-T19 · F-173-T69: PR #827 recorded; PR #830 joined in 18.6.0; PR #842 read on main · F-173-T70: PR #827 recorded; PR #831 opened by NERV from coding/f-173-t70-c7cd5af2; PR #854 18.9.0, joins the drafts · F-173-T71: PR #827 recorded; PR #836 opened by NERV from coding/f-173-t71-82a24c8c; PR #854 18.9.0, joins the drafts · F-173-T72: PR #807 tried before 18.5.0; PR #817 opened by NERV from coding/f-173-t72-fb339fda · F-173-T74: PR #857 opened by NERV from coding/f-173-t74-e2fa58fe; PR #866 joined in 18.11.0 · F-173-T75: PR #830 joined in 18.6.0; PR #842 read on main · F-173-T76: PR #829 opened by NERV from coding/f-173-t76-562bbc23; PR #830 joined in 18.6.0; PR #842 read on main · F-173-T77: PR #828 opened by NERV from coding/f-173-t77-4fdff78e; PR #854 18.9.0, joins the drafts · F-173-T78: PR #865 opened by NERV from coding/f-173-t78-ddfef797; PR #866 joined in 18.11.0 · F-173-T79: PR #835 opened by NERV from coding/f-173-t79-cee6d775; PR #854 18.9.0, joins the drafts · F-173-T80: PR #866 left out of 18.11.0, says what is missing · F-173-T84: PR #832 opened by NERV from coding/f-173-t84-59060b69; PR #854 18.9.0, joins the drafts · F-173-T86: PR #855 built · F-173-T92: PR #834 opened by NERV from coding/f-173-t92-71d7a529; PR #854 18.9.0, joins the drafts · F-173-T93: PR #807 built in 18.5.0; PR #813 opened by NERV from coding/f-173-t93-0aa5e247 · F-173-T94: PR #830 joined in 18.6.0; PR #842 read on main · F-173-T95: PR #807 built in 18.5.0; PR #814 opened by NERV from coding/f-173-t95-528c734d · F-173-T96: PR #807 built in 18.5.0; PR #815 opened by NERV from coding/f-173-t96-40daf075 · F-173-T97: PR #807 built in 18.5.0; PR #818 verified on main and closed · F-173-T98: PR #807 built in 18.5.0; PR #818 verified on main and closed. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-29 |
| Verification | Pending |
| Reviewed | 2026-12-29 |

</details>

---

### <a id="b-222"></a>[🐞 B-222](#top)

**Agents still write notes into a record's ## Notes, so parallel PRs still conflict there**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-222-T02 — check:backlog says when a branch adds a dated note under ## Notes (Planned).

| | |
|---|---|
| **Issue** | One week after B-189's note fragments reached NERV, 47 of 378 new notes (12%) are files of their own; the rest are lines added to ## Notes, and conflicts there stayed level: 8.8 per 100 landed PRs before, 8.5 after ([evaluation](evaluations/2026-12-22-note-fragments-first-week.md)). The rule stands in records-json.md only, and no check reports a line added to ## Notes. |
| **Reproduce** | On a branch, add a dated line at the top of ## Notes of an existing record: check:backlog and check:work say nothing about it. |
| **Check** | A branch that adds a dated line to ## Notes of an existing record is told to use new -- note instead, or the rule is reverted; in the week after, conflicts under ## Notes per landed PR go down. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="b-222-t02"></a>B-222-T02 — check:backlog says when a branch adds a dated note under ## Notes | — | 0 h | 1 h | Planned | templates-and-rules | 🤖 | PR #711 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 1 h | 1 of 2 completed | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-222-t01"></a>B-222-T01 — The owner chooses: a check for the note rule, or no note rule | — | 0 h | Completed | PR #711 recorded; PR #765 the owner's answers of 2026-12-30 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-222.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-222-T01: PR #711 recorded; PR #765 the owner's answers of 2026-12-30 · B-222-T02: PR #711 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-241"></a>[🐞 B-241](#top)

**The index drops that only a session can do a step, so a reader offers it to a queue job**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-241-T01 — The index has a column for who can do a step (Implemented; verification pending).

| | |
|---|---|
| **Issue** | A step may say "worker": "session" since 18.12.0 (F-174-T12): no queue job starts it. tools/backlog-index.mjs reads such a step and writes no column for the field, so whoever reads the index cannot tell it from any other step. Found by the review of the coordinator's move to 18.12.2. |
| **Reproduce** | Build an index of a backlog with one such step: its row has no worker |
| **Check** | tools/test-backlog-index.mjs: the row of a step says session where the step does, and null where it does not |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-241-t01"></a>B-241-T01 — The index has a column for who can do a step | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #888 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-241.md) · [Notes](work/notes/B-241/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-241-T01: PR #888 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2027-01-02 |
| Verification | Pending |
| Reviewed | 2027-01-02 |

</details>

---

### <a id="f-157"></a>[✨ F-157](#top)

**check:conventions' entity registry gains a completeness check: a type or module two or more pages import is listed or allow-listed with a reason**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-157-T03 — The registry's completeness check starts from a baseline that only shrinks (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-18 in chat ("ok both"), from 𖣂 NERV:F-245-T01. The optional registry docs/entities.json (F-130-T02, closed; angular/tools/check-conventions.mjs ~261-320) refuses code that redefines a listed entity, but nothing says the list is complete: a shared type or module nobody listed is not protected. NERV's own registry calls itself 'a first pass, not exhaustive'. The owner chose every project over a NERV-only override because tools/check-conventions.mjs is a copied Harness file. Related, not duplicates: F-130 (the registry, closed), F-156 (#611, change impact names architecture sections; same NERV record F-245, a different step). |
| **Reproduce** | In a project with docs/entities.json, export a type from one source file and import it from two pages, list it nowhere: npm run check:conventions passes. |
| **Check** | With docs/entities.json present, check:conventions fails on a type, interface, class or module (never a function, constant or enum: owner 2026-12-19) imported by two or more pages (app source files it already reads, tests excluded) that the registry neither lists nor allow-lists; an allow-list entry (name or module, file, reason) without a reason fails; no registry still checks nothing; a failing test first; released, then adopted by 𖣂 NERV:F-245-T01. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-157-t03"></a>F-157-T03 — The registry's completeness check starts from a baseline that only shrinks (failing test first) | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | 🤖 | PR #687 recorded; PR #877 opened by NERV from coding/f-157-t03-48182af0 |
| 🟢 Small | **Total** | — | 0 h (0 of 4 steps recorded) | 0 h | 3 of 4 completed | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-157-t01"></a>F-157-T01 — Registry completeness in check:conventions: shared imports listed or allow-listed with a reason (test first), then release | — | 0 h | Completed | PR #612 recorded; PR #617 implemented; PR #636 closed |
| — | <a id="f-157-t02"></a>F-157-T02 — Registry completeness check: no module finding for function-only modules, and a message for barrel re-exports | — | 0 h | Completed | PR #627 follow-ups recorded; PR #638 opened by NERV; PR #643 closed |
| — | <a id="f-157-t04"></a>F-157-T04 — Owner decides: may the registry check start from today's gaps instead of listing every one | — | 0 h | Completed | PR #687 recorded; PR #765 the owner's answers of 2026-12-30 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-157.md) · [Notes](work/notes/F-157/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-157-T01: PR #612 recorded; PR #617 implemented; PR #636 closed · F-157-T02: PR #627 follow-ups recorded; PR #638 opened by NERV; PR #643 closed · F-157-T03: PR #687 recorded; PR #877 opened by NERV from coding/f-157-t03-48182af0 · F-157-T04: PR #687 recorded; PR #765 the owner's answers of 2026-12-30. — |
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
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-166-T02 — Show the guard refusing a merge in a new Claude Code session (Planned).

| | |
|---|---|
| **Issue** | The guard (tools/guard.mjs) has two halves. The git pre-push hook is installed in 11 of the 13 project clones on the owner's Mac (2026-12-22; not in OpenBando and Clay). The Claude Code adapter, which sees a command before an agent runs it, is switched on nowhere: no project folder there has a Claude settings file and the user's own settings do not name it. So its rules (a merge outside the lander, a PR updated from main, an agent without the standard brief, an install in a shared primary checkout, an archive edit) stop nobody, although B-179, B-212 and B-218 were built for slips that really happened. Switching it on changes the owner's Claude settings, so it is the owner's decision. |
| **Reproduce** | find ~/Projects/NERV -maxdepth 3 -path '*/.claude/settings*.json' prints nothing, and grep -c guard.mjs ~/.claude/settings.json prints 0. |
| **Check** | The owner's answer is recorded with its date and words. After a yes, the test in the Notes refuses the merge in a new Claude Code session, and the undo has been tried once. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-166-t02"></a>F-166-T02 — Show the guard refusing a merge in a new Claude Code session | — | 0 h | 0.25 h | Planned | templates-and-rules | 🤖 | PR #754 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0.25 h | 1 of 2 completed | | | |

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
| PR / evidence | Steps: F-166-T01: PR #692 recorded; PR #744 built; PR #752 read and closed · F-166-T02: PR #754 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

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
| 🟡 Medium | **Total** | — | 0 h (0 of 2 steps recorded) | 2 h | 1 of 2 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-230-t02"></a>B-230-T02 — A step with an open PR can be claimed for the fix | — | 0 h | Completed | PR #715 recorded; PR #725 implemented; PR #755 read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-230.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-230-T01: PR #715 recorded · B-230-T02: PR #715 recorded; PR #725 implemented; PR #755 read on main. — |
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
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2.5 h | — | — | 🤖 | — | — |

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
| 🟢 Small | <a id="f-155-t08"></a>F-155-T08 — A closing sweep in a merge train does not write its landing into every step it names | — | 0 h | 0 h | Implemented; verification pending | — | — | templates-and-rules | PR #709 recorded; PR #856 opened by NERV from coding/f-155-t08-0da9326c; PR #866 joined in 18.11.0 |
| 🟢 Small | <a id="f-155-t04"></a>F-155-T04 — Release the JSON evidence, history and check-result fields | — | 0 h | 0.5 h | Planned | [F-155-T07](#f-155-t07) | — | templates-and-rules | PR #610 recorded |
| 🟡 Medium | **Total** | 2 h (1 of 8 steps) | 0 h (0 of 8 steps recorded) | 2.5 h | 5 of 8 completed | | | | |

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
| PR / evidence | Steps: F-155-T01: PR #610 recorded; PR #624 queue coding job; PR #652 ready, owner ok all; PR #657 records: closed · F-155-T02: PR #610 recorded; PR #656 ready; PR #660 opened by NERV; PR #674 closing sweep 2026-12-22 · F-155-T03: PR #610 recorded; PR #694 split; PR #699 the change; PR #703 derived closing 2026-12-23 · F-155-T04: PR #610 recorded · F-155-T05: PR #694 the change · F-155-T06: PR #694 the change; PR #697 commit is a string; PR #703 derived closing 2026-12-23 · F-155-T07: PR #699 recorded · F-155-T08: PR #709 recorded; PR #856 opened by NERV from coding/f-155-t08-0da9326c; PR #866 joined in 18.11.0. — |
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

### <a id="f-170"></a>[✨ F-170](#top)

**How often a project takes a Harness release**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-170-T02 — session-start and check:freshness state the pace the owner chose (Planned).

| | |
|---|---|
| **Issue** | session-start.md says a project reconciles only once the template's backlog is empty, safety and privacy fixes at once (F-116). The backlog was not empty when these updates were taken (16 active records on 2026-12-23, before this one), so the rule is not followed and nothing else sets the pace. In the month to 2026-12-23 there were 104 releases. Harness updates merged: hobo 24 of 146 PRs, Grover 25 of 193, Gauntlet 24 of 170, Bricks 16 of 569. On 2026-12-14 and 15 hobo, Grover and Gauntlet each took ten. From Gauntlet's token review of 2026-12-23, checked in the architecture review of the same day. |
| **Reproduce** | Read 'Harness release' in docs/agents/session-start.md, then count the merged PRs that move .harness.json in a project between 2026-12-14 and 2026-12-15. |
| **Check** | The owner's answer is recorded with its date and words. After a yes, session-start.md states the pace, check:freshness says the same, and in the two weeks after the release no project merges two Harness updates in a day, safety and privacy fixes apart. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-170-t02"></a>F-170-T02 — session-start and check:freshness state the pace the owner chose | — | 0 h | 1.5 h | Planned | templates-and-rules | 🤖 | PR #712 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 2 steps recorded) | 1.5 h | 1 of 2 completed | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-170-t01"></a>F-170-T01 — Owner decides: at most one Harness update a day per project, instead of waiting for an empty backlog | — | 0 h | Completed | PR #712 recorded; PR #765 the owner's answers of 2026-12-30 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-170.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-170-T01: PR #712 recorded; PR #765 the owner's answers of 2026-12-30 · F-170-T02: PR #712 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="f-176"></a>[✨ F-176](#top)

**check:pr-record takes what it needs to know of a pull request from GitHub**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: F-176-T01 — check:pr-record asks the GitHub API with the token of its job (Planned).

| | |
|---|---|
| **Issue** | check:pr-record goes by what Git and the text of a pull request say. What GitHub itself knows of it is not read. Continues F-173, whose step numbers are used up. |
| **Reproduce** | Read tools/check-pr-record.mjs: it makes no call to the GitHub API. |
| **Check** | The check reads it in this repository's CI, and the upgrade page says what each project adds to its ci.yml. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-176-t01"></a>F-176-T01 — check:pr-record asks the GitHub API with the token of its job | — | 0 h | 3 h | Planned | rules-enforced | PR #890 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 3 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-176.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-176-T01: PR #890 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2027-01-02 |
| Verification | Pending |
| Reviewed | 2027-01-02 |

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

### <a id="b-215"></a>[🐞 B-215](#top)

**check:conventions' entity registry misses a shared type imported through an export * barrel**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-215-T03 — Follow the other barrel forms to the declaration (failing test first) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found by the 2026-12-22 full audit (docs/audits/2026-12-22-full-harness.md). F-157-T01 asks that a type re-exported through a barrel is followed to its declaration or named in a message, never skipped silently. declared() in angular/tools/check-conventions.mjs follows 'export { X } from' only (F-157-T02); a name that comes through 'export * from' finds no declaration and is dropped. |
| **Reproduce** | A fixture with src/core/steps.ts (export interface Step), src/core/index.ts and two pages importing Step from ../core/index, and a registry that lists nothing: with 'export type { Step } from' the check names Step (exit 1); with 'export * from' it says 4 files follow the conventions (exit 0). |
| **Check** | A shared type reached through export * (nested barrels and cycles included) is named at its declaration, or the barrel is named when it cannot be followed; tests for both. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-215-t03"></a>B-215-T03 — Follow the other barrel forms to the declaration (failing test first) | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #876 opened by NERV from coding/b-215-t03-2d167aab |
| 🟢 Small | **Total** | — | 0 h (0 of 3 steps recorded) | 0 h | 2 of 3 completed | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-215-t01"></a>B-215-T01 — Follow export &#42; to the declaration (failing test first) | — | 0 h | Completed | PR #677 recorded; PR #726 implemented; PR #767 closed with its proof |
| — | <a id="b-215-t02"></a>B-215-T02 — Name a shared default export again, and read past a comment opener in a string (regressions of #638, failing test first) | — | 0 h | Completed | PR #684 recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-215.md) · [Notes](work/notes/B-215/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-215-T01: PR #677 recorded; PR #726 implemented; PR #767 closed with its proof · B-215-T02: PR #684 recorded · B-215-T03: PR #876 opened by NERV from coding/b-215-t03-2d167aab. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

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
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: B-231-T03 — Decide with the next token review whether it names the client's own prompt audit (Planned).

| | |
|---|---|
| **Issue** | On 2026-12-23 the owner ran Claude Code's /doctor prompt-audit in this repository. Of its 18 findings four concern this repository. (1) The AGENTS.md area table names core/ and angular/ as template content and leaves out solution/. (5) design-reviewer has a limit of 500 words and mechanical-reviewer one of 250: a fixed limit can push a reviewer to drop findings on a large change. (13) The guides leave room for installing apply-harness, which is marked repo-only; an installed copy from 2026-11-28 had drifted and nothing compares it. (14) No page says how a new Angular project starts, and two installed skills disagree. The owner chose npx. |
| **Reproduce** | Read the area table in AGENTS.md; the last line of core/.claude/agents/design-reviewer.md and mechanical-reviewer.md; 'Locate and share' in core/docs/agents/skills.md; search docs/apply for how a new Angular project starts. |
| **Check** | The area table names solution/; the reviewers' limits are kept or replaced on the evidence of a comparison on 3 past PRs each, reported in this record; no guide advises installing apply-harness; docs/apply/adopt.md says how a new Angular project starts; check:template passes. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-231-t03"></a>B-231-T03 — Decide with the next token review whether it names the client's own prompt audit | — | 0 h | 0.25 h | Planned | templates-and-rules | PR #754 recorded |
| 🟢 Small | **Total** | 1.75 h (2 of 3 steps) | 0 h (0 of 3 steps recorded) | 0.25 h | 2 of 3 completed | | |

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
| PR / evidence | Steps: B-231-T01: PR #718 recorded · B-231-T02: PR #720 recorded · B-231-T03: PR #754 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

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

### <a id="b-239"></a>[🐞 B-239](#top)

**On Windows the worktree sweep frees nothing, because it cannot see who uses a copy**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: B-239-T01 — The sweep asks Windows which processes stand in a copy (Planned).

| | |
|---|---|
| **Issue** | tools/worktree-sweep.mjs asks lsof or /proc which process stands in a work copy. Windows has neither, so every copy is kept with the words that processes cannot be checked. Nothing is lost, and nothing is ever freed there. |
| **Reproduce** | Run node tools/worktree-sweep.mjs --apply --idle 0 on Windows in a repository with a merged, clean and idle copy of a finished job: it stays. Seen in the first Windows run of tools/test-job-folder-setting.mjs (pull request 851). |
| **Check** | On Windows a merged, clean and idle copy of a finished job is removed, one that a process uses stays, and the three Windows branches in tools/test-job-folder-setting.mjs are gone. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-239-t01"></a>B-239-T01 — The sweep asks Windows which processes stand in a copy | — | 0 h | 2 h | Planned | rules-enforced | PR #854 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-239.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-239-T01: PR #854 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2027-01-01 |
| Verification | Pending |
| Reviewed | 2027-01-01 |

</details>

---

### <a id="f-175"></a>[✨ F-175](#top)

**Compare the harness's skills and procedures with mattpocock/skills**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-175-T01 — Read the four skills at a pinned commit and compare them with ours (Planned).

| | |
|---|---|
| **Issue** | Owner 2027-01-02: compare the harness's own skills and procedures with mattpocock/skills (https://github.com/mattpocock/skills, MIT, v1.3.2): diagnosing-bugs, grilling and grill-me (questioning a plan), handoff, writing-for-agents |
| **Reproduce** | Not a defect. No record says what those four say that the harness's skills and procedures do not |
| **Check** | For each of the four: what it says that ours does not, and adopt (as its own record) or not with the reason |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-175-t01"></a>F-175-T01 — Read the four skills at a pinned commit and compare them with ours | — | 0 h | 2 h | Planned | templates-and-rules | PR #885 recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-175.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-175-T01: PR #885 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2027-01-02 |
| Verification | Pending |
| Reviewed | 2027-01-02 |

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
