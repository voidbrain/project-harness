# Project harness backlog

Current work ledger, reviewed 15 December 2026 against main `1b64e26` (full audit 2026-12-15: PRs #493–#571 merged on green CI). History: [reconciliation log](archive/reconciliation-2026.md).

<!-- totals:start -->
**Remaining effort:** 9.75 h agent + 0.25 h owner across 11 open steps of 3 features and 4 other records. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, most urgent first.

### <a id="b-188"></a>[🐞 B-188](#top)

**check-backlog reads a published ledger over 1 MiB as no ledger and stops comparing with the default branch**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-188-T02 — Guard every git and gh call in core/tools with a buffer: one run() helper and a scan test (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-15 in NERV: core/tools/check-backlog.mjs reads origin/backlog-views:docs/BACKLOG.md through execFileSync with Node's default 1 MiB maxBuffer. NERV's published ledger is now about 1.05 MB (more with CRLF), the read is killed (ENOBUFS), the helper returns null and the check warns 'No origin/backlog-views ledger' and passes without comparing with the default branch: a check that degrades without failing. Same family as B-139, B-157 and B-158. Other core/tools git reads of unbounded output have the same default. |
| **Reproduce** | Publish a ledger over 1 MiB on refs/remotes/origin/backlog-views whose line already says 'this PR', then run node tools/check-backlog.mjs: it prints 'No origin/backlog-views ledger' and does not report the stale placeholder. |
| **Check** | B-188-T01: test first (a published ledger over 1 MiB is compared: the stale 'this PR' line fails the check); every core/tools git read of objects or unbounded output gets a 256 MiB maxBuffer, and a read that still overflows fails with a plain message, never as missing. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-188-t02"></a>B-188-T02 — Guard every git and gh call in core/tools with a buffer: one run() helper and a scan test | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #572 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0 h | 1 of 2 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-188-t01"></a>B-188-T01 — Read large git objects in core/tools with a 256 MiB buffer; an overflow fails loudly | — | 0 h | Completed | PR #567 recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-188.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-188-T01: PR #567 recorded · B-188-T02: PR #572 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="b-189"></a>[🐞 B-189](#top)

**Parallel PRs conflict on shared record notes after every merge train**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🔴 Large | 6.25 h | — | — | 🤖 | — | — |

💻 **→** Next: B-189-T01 — Design note: options to stop shared-record conflicts (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Seen in NERV on 2026-12-15: after nearly every merge train (#1737, #1738, #1742, #1744), 4-8 other open PRs conflict with main, almost always on shared record files every PR appends to: docs/work/records/<F>.md notes (F-170, F-174, F-185), task JSON acceptance notes (F-004-T11.json) and docs/STYLE-GUIDE.md entries. Each round costs a steward merge, a CI rerun and a lander wait; it is the main limit on landing throughput. Counted in the lander logs of that session: 14 conflict lines, 3 of them 'conflicts with the train' naming F-174.md and STYLE-GUIDE.md, the rest 'not ready (conflicts with its base)' on #1626, #1662, #1722, #1723, #1736, #1739; 46 NERV PRs merged since 2026-12-15 00:00. GitHub ignores .gitattributes merge drivers, so union merge cannot fix it server-side. |
| **Reproduce** | Open 5 PRs that each append a note to the same docs/work/records/<F>.md, land one, then ask GitHub whether the others can merge: they report conflicts. |
| **Check** | Two PRs that each add a note to the same record both merge cleanly, in any order, with no steward merge. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-189-t01"></a>B-189-T01 — Design note: options to stop shared-record conflicts | — | 0 h | 2 h | Implemented; verification pending | — | [B-189-T02](#b-189-t02) | templates-and-rules | PR #571 design note docs/evaluations/2026-12-15-shared-record-conflicts.md |
| 🟢 Small | <a id="b-189-t02"></a>B-189-T02 — Owner chooses an option | — | 0 h | 0.25 h | Planned | [B-189-T01](#b-189-t01) | [B-189-T03](#b-189-t03) | templates-and-rules | — |
| 🟡 Medium | <a id="b-189-t03"></a>B-189-T03 — Implement the chosen option | — | 0 h | 4 h | Planned | [B-189-T02](#b-189-t02) | — | templates-and-rules | — |
| 🔴 Large | **Total** | — | 0 h (0 of 3 steps recorded) | 6.25 h | 0 of 3 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-189.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-189-T01: PR #571 design note docs/evaluations/2026-12-15-shared-record-conflicts.md. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="b-187"></a>[🐞 B-187](#top)

**test-main-module runs every tool in the real checkout and can dirty it**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: B-187-T01 — Run test-main-module's tool loop without dirtying the checkout (Implemented; verification pending).

| | |
|---|---|
| **Issue** | tools/test-main-module.mjs (B-186, v14.5.2) runs every tool with --help in the real checkout (lines ~33-42) and cleans up only impact-map.md at two hard-coded paths. A tool that ignores --help and writes (new.mjs, merge-backlog.mjs, solution.mjs, maintenance.mjs use writeFileSync) would dirty the tree unnoticed, and a stale impact-map page can be regenerated in place. Found by the post-merge review of 060b0987 on 2026-12-15. |
| **Reproduce** | Add a fixture tool that writes a file when run with --help; run node tools/test-main-module.mjs: it passes and the file is left in the checkout. |
| **Check** | A fixture tool that writes on --help fails the test, naming the tool, and leaves the checkout clean. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-187-t01"></a>B-187-T01 — Run test-main-module's tool loop without dirtying the checkout | — | 0 h | 0 h | Implemented; verification pending | templates-and-rules | PR #566 records B-187; PR #572 recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-187.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-187-T01: PR #566 records B-187; PR #572 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="b-190"></a>[🐞 B-190](#top)

**The harness's own .gitignore lacks the .claude/ lines core/gitignore.txt gives projects, so an agent worktree makes the template clone read dirty**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-190-T01 — Root .gitignore takes the .claude/ lines of core/gitignore.txt (failing test first) (Planned).

| | |
|---|---|
| **Issue** | AGENTS.md lets an agent put its worktree under .claude/worktrees/, and core/gitignore.txt (merged into every project's .gitignore, docs/apply/write-ci.md) ignores .claude/worktrees/ and .claude/settings.local.json. This repository's own .gitignore has neither line, although it follows its own harness. Found by the 2026-12-15 full audit. |
| **Reproduce** | In the primary checkout: git worktree add .claude/worktrees/x origin/main; git status --porcelain prints '?? .claude/worktrees/'; npm run check:harness (here, or in any project whose template.path is this clone) warns 'The template clone … has uncommitted changes: projects are checked against release tags only.' |
| **Check** | B-190-T01: a test, committed failing first, shows that the root .gitignore holds every core/gitignore.txt line that applies to this repository (the .claude/ lines at least); with the lines added, a worktree under .claude/worktrees/ leaves git status --porcelain empty and check:harness prints no uncommitted-changes warning. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas |
|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-190-t01"></a>B-190-T01 — Root .gitignore takes the .claude/ lines of core/gitignore.txt (failing test first) | — | 0 h | 0.5 h | Planned | templates-and-rules |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-190.md)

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

### <a id="f-148"></a>[✨ F-148](#top)

**Procedure files back within the rule-load budgets after F-133**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-148-T01 — Split parallel-work.md and apply/write-tools.md by trigger, text unchanged (Planned).

| | |
|---|---|
| **Issue** | F-133 closed on 2026-12-14 with check:rule-load within budgets (was 5 over). On 2026-12-15 it reports 3 over again: docs/agents/parallel-work.md 2,193 tokens and docs/apply/write-tools.md 2,201 tokens (budget 2,000 per procedure file), and the trigger 'work in parallel: claimed tasks, branches, model assignments' 5,278 tokens in all (budget 5,000). The growth came with F-147's lane-disk rules (14.5.0) and later tool rows. The check only warns, so nothing stopped it. Found by the 2026-12-15 full audit. |
| **Reproduce** | npm run check:rule-load on main 1b64e26: '! docs/agents/parallel-work.md is 2,193 tokens…', '! docs/apply/write-tools.md is 2,201 tokens…', 'Rule load: 3 over budget'. |
| **Check** | F-148-T01: text moved unchanged by trigger, as F-133 did (each moved heading kept as a stub that points to its new file, core and root copies identical, stamps, maintenance inputs and the procedure index list any new file); check:rule-load within budgets; check:rules and check:template pass; a mechanical review confirms every moved line is byte-identical; a release carries the core/ change. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas |
|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-148-t01"></a>F-148-T01 — Split parallel-work.md and apply/write-tools.md by trigger, text unchanged | — | 0 h | 1.5 h | Planned | templates-and-rules |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-148.md)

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

### <a id="f-149"></a>[✨ F-149](#top)

**2026-12-15 audit proposals: cancel superseded PR runs, a generated ledger header, a failing rule-load check**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h owner | — | — | — | — | 🤔 |

🧑 **→** Next: [🤔](work/records/F-149.md#notes) F-149-T01 — Owner decides the three audit proposals (Planned).

| | |
|---|---|
| **Issue** | Three improvement proposals from the 2026-12-15 full audit, each in the Notes' proposals block with its value, cost, risk and success criterion. None is accepted; nothing is built before the owner decides. |
| **Reproduce** | Evidence in docs/audits/2026-12-15-full-harness.md: 42 of 130 CI runs since 2026-12-08 failed, about 40 of them on the 'PR names itself' step of a PR's first run; the ledger header stayed on 7e6582c while 59 PRs merged; check:rule-load went from within budgets to 3 over in a day (F-148). |
| **Check** | F-149-T01: the owner accepts, declines or postpones each proposal; each decision is recorded in the proposals block with its date and words; an accepted one becomes its own step with tests before any change. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who |
|---|---|---|---|---|---|---|:---:|
| 🟢 Small | <a id="f-149-t01"></a>F-149-T01 — Owner decides the three audit proposals | — | 0 h | 0 h agent + 0.25 h owner | Planned | templates-and-rules | [🤔](work/records/F-149.md#notes) |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h owner | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-149.md)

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
