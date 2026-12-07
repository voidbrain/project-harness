# Project harness backlog

Current work ledger, reviewed 5 December 2026 against main `c8213d0` (PRs #397–#404, green CI). v12.0.0 published: F-106, F-108, F-109, F-119, F-122, B-133 and B-134 closed; F-112-T03 waits on the owner. History: [reconciliation log](archive/reconciliation-2026.md).

<!-- totals:start -->
**Remaining effort:** 15 h agent + 0.5 h owner across 29 open steps of 10 features and 6 other records. 1.5 h of actual effort recorded on 1 step. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, most urgent first.

### <a id="f-129"></a>[✨ F-129](#top)

**Planned work is checked for overlaps, supersedings and contradictions before a step is added or started**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-129-T01 — check:overlap: close matches among open steps, settled by a relates note (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-07 (in a 𖣂 NERV session): "do we need a more detailed check in planned work to find contradictions, supersedings and overlapping?". The same day an agent proposed splitting nerv F-164-T12 into steps that repeated three open steps (nerv F-164-T63, F-164-T81, F-173-T06) and a field the harness already has (`runner`); only the owner caught it. Rule review covers duplicate rules, nothing covers open steps. |
| **Reproduce** | Add a step whose goal another open step already covers: no check notices. |
| **Check** | `F-129-T03`: a paragraph in the backlog review, in-project, linking the coordinator's cross-project audit (owner 2026-12-07: "add a procedure to find contraddictions, overlaps and duplications, in project and cross project"). `F-129-T01`: `npm run check:overlap` compares each new or changed open step with every open step (this repository, and the solution's through the live index when present) and lists close matches; a step that names `relates` (`overlaps`, `supersedes`, `contradicts` or `distinct`, with the other step and a reason) passes. `F-129-T02`: `npm run new` runs it before writing, the backlog rules name it, and it runs in CI. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-129-t01"></a>F-129-T01 — check:overlap: close matches among open steps, settled by a relates note | 3.5 h | 0 h | 0 h | Implemented; verification pending | — | [F-129-T02](#f-129-t02), [F-129-T03](#f-129-t03) | one-version | PR #416; PR #418; PR #420 |
| 🟢 Small | <a id="f-129-t02"></a>F-129-T02 — new.mjs runs the overlap check, the rules name it, CI runs it | 1 h | 0 h | 0 h | Implemented; verification pending | [F-129-T01](#f-129-t01) | — | one-version | PR #416; PR #418; PR #420 |
| 🟢 Small | <a id="f-129-t03"></a>F-129-T03 — Backlog review: look for overlapping, superseded and contradicting open steps in this project | 0.5 h | 0 h | 0 h | Implemented; verification pending | [F-129-T01](#f-129-t01) | — | one-version | PR #416; PR #418; PR #419 |
| 🟢 Small | **Total** | 5 h | 0 h (0 of 3 steps recorded) | 0 h | 0 of 3 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-129.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-129-T01: PR #416; PR #418; PR #420 · F-129-T02: PR #416; PR #418; PR #420 · F-129-T03: PR #416; PR #418; PR #419. [#416](https://github.com/voidbrain/project-harness/pull/416) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---
### <a id="f-130"></a>[✨ F-130](#top)

**The audit's code area and check:conventions also look for code written twice and code in the wrong domain**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-130-T01 — The audit's code area and the architecture review look for code written twice and code in the wrong domain (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-07 (in a 𖣂 NERV session): "this went against so many harness rules i dont even undestand how was possible. separation of competence and concepts between coordinator, harness, bricks, nerv and openbando, fpvbuddy, hobo, ... solid and dry, angular best principels. … add a procedure to find contraddictions, overlaps and duplications, in project and cross project. add a procedure to find code duplication, wrong domains etc. in project and cross project." In 𖣂 NERV a step is drawn by 13 templates, the owner-step test is written 9 times, there are 7 step-state vocabularies and 4 draft stores (nerv docs/entities.json, F-184-T01); one Angular component is 3017 lines against "small and focused on a single responsibility". The harness asks for single responsibility across repositories (backlog/ownership.md) and the audit's code area looks for dead code, and the audit's code area looks for dead code and unused exports, not for code written twice in one project. Across projects the coordinator's gap review, cross-project audit and domain map already look (last run 2026-11-26); NERV still ran harness 10.27.0. |
| **Reproduce** | Run an audit on a project with a concept implemented in several places or a component owning another repository's domain: no area or check reports it. |
| **Check** | `F-130-T01`: the audit's code area, the architecture review and the Angular page name duplication and wrong domains, cross-project left to the coordinator's gap review and cross-project audit (linked); `F-130-T02`: check:conventions reports a registered concept defined outside its module. No new procedure or tool (owner "ok", 2026-12-07). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-130-t01"></a>F-130-T01 — The audit's code area and the architecture review look for code written twice and code in the wrong domain | 1 h | 0 h | 0 h | Implemented; verification pending | — | [F-130-T02](#f-130-t02) | one-version | PR #416; PR #418; PR #419 |
| 🟢 Small | <a id="f-130-t02"></a>F-130-T02 — check:conventions: a registered concept defined again outside its module | 1.5 h | 0 h | 0 h | Implemented; verification pending | [F-130-T01](#f-130-t01) | — | one-version | PR #416; PR #418; PR #421 |
| 🟢 Small | **Total** | 2.5 h | 0 h (0 of 2 steps recorded) | 0 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-130.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-130-T01: PR #416; PR #418; PR #419 · F-130-T02: PR #416; PR #418; PR #421. [#416](https://github.com/voidbrain/project-harness/pull/416) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---
### <a id="f-131"></a>[✨ F-131](#top)

**Every periodic procedure a project runs is declared with an interval, so it comes due**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-131-T01 — Periodic procedures are declared in reviews, and check:freshness finds an undeclared one (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-07 (𖣂 NERV session): "schedule procedures too", then "all projects". The cross-project audit and gap review had no interval and last ran 2026-11-26; project-only procedures (𖣂 NERV's models review, night-run review, Gauntlet runs) are listed in prose only. The template already schedules any review declared as `reviews.<name>.days` (maintenance.md; check:freshness reports it, a solution coordinator's project_health shows it), but nothing asks a project to declare its own periodic procedures there, so a project-only procedure never comes due. |
| **Reproduce** | Write a project procedure that runs every week without a `reviews` entry: check:freshness never reports it due. |
| **Check** | `F-131-T01`: maintenance.md and the procedure index say every periodic procedure, project-only ones included, is declared in `reviews.<name>` (days, dir, doc); check:freshness lists a procedure page under docs/agents that names an interval but has no declaration. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-131-t01"></a>F-131-T01 — Periodic procedures are declared in reviews, and check:freshness finds an undeclared one | 1.5 h | 0 h | 0 h | Implemented; verification pending | one-version | PR #416; PR #418; PR #419 |
| 🟢 Small | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-131.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-131-T01: PR #416; PR #418; PR #419. [#416](https://github.com/voidbrain/project-harness/pull/416) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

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
| 🔴 Open | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Projects with source-owned work items commit generated views (`docs/BACKLOG.md`, recaps, totals) next to the sources they are built from. Every PR that touches a step regenerates them, so parallel PRs conflict on the generated file when their sources do not, and `merge-backlog.mjs` exists largely for that. Solution coordinators read the committed view on GitHub. Proposed by a solution coordinator, 2026-11-24. |
| **Reproduce** | Open two PRs that each change a different step file and rebuild the ledger: the second conflicts on `docs/BACKLOG.md` once the first merges. |
| **Check** | After the owner's decision: two PRs changing different steps merge without a conflict on a generated file; CI checks the sources and a fresh build; the published view keeps record links resolving; a coordinator reads it at a resolved commit or rebuilds it; one transition release ships both before committed views stop. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who |
|---|---|---|---|---|---|:---:|
| 🟢 Small | **Total** | 10 h | 0 h (0 of 6 steps recorded) | 0 h | 6 of 6 completed | |

<details><summary>Done steps (6)</summary>

| Effort | Step | Estimate | Actual | Status |
|---|---|---|---|---|
| — | <a id="f-096-t01"></a>F-096-T01 — Owner decides where generated backlog views live | 0 h | 0 h | Completed |
| 🟢 Small | <a id="f-096-t02"></a>F-096-T02 — Build views on demand and check them in CI | 2.5 h | 0 h | Verified |
| 🟢 Small | <a id="f-096-t03"></a>F-096-T03 — Publish the built views | 2 h | 0 h | Verified |
| 🟢 Small | <a id="f-096-t04"></a>F-096-T04 — Procedures, links and local reading | 2 h | 0 h | Verified |
| 🟢 Small | <a id="f-096-t05"></a>F-096-T05 — Solution coordinators read published or rebuilt views | 2 h | 0 h | Verified |
| — | <a id="f-096-t06"></a>F-096-T06 — Transition and release | 1.5 h | 0 h | Completed |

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

### <a id="f-132"></a>[✨ F-132](#top)

**Parallel work names where a project keeps its agent queues, as data, not a hand-edited file**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-132-T01 — parallel-work.md: where a queue lives and in what format (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-07 (𖣂 NERV session), on an agent queue kept as a 44 KB hand-edited Markdown file outside every repository: "do we need more appropriate folders? organizaion? is md needed to be read by humans too? is the best file format btwn agents?", then "ok" to: a project names its queue store; data in JSON, prose in Markdown. parallel-work.md (F-128, "Handover") says the handover note goes "in the queue file" without saying where it lives or its format, so queues ended up as Markdown outside version control, repeating each repository's AGENTS.md rules. |
| **Reproduce** | Read core/docs/agents/parallel-work.md, "Batches" and "Handover": no location or format for the queue. |
| **Check** | `F-132-T01`: parallel-work.md says a project names its queue store in a project line (git for queue contents, an operational store for progress, the claims branch for holders), keeps queue data as JSON or in a tool and prose in Markdown, and links each repository's AGENTS.md instead of copying rules into a queue. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-132-t01"></a>F-132-T01 — parallel-work.md: where a queue lives and in what format | 0.5 h | 0 h | 0 h | Implemented; verification pending | one-version | PR #417; PR #418; PR #419 |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-132.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-132-T01: PR #417; PR #418; PR #419. [#417](https://github.com/voidbrain/project-harness/pull/417) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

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
### <a id="f-127"></a>[✨ F-127](#top)

**Every step names its category: code, docs, research, evaluation, owner check, night run, purchase or hardware**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h agent + 0.5 h owner | — | — | 🤖 | — | — |

💻 **→** Next: F-127-T01 — Task schema: an optional category field, validated (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 𖣂 NERV's adopted Workshop design (nerv docs/decisions/workshop-v2.md §1, owner decision 2026-12-02) makes the category an explicit task field, set through the harness first because every project shares the task schema. No harness record planned it; found by NERV queue 1 on 2026-12-05 (nerv:F-164-T03 waits on it). |
| **Reproduce** | A task JSON has no category field; check:work neither accepts nor requires one. |
| **Check** | F-127-T01: the schema takes an optional category from the eight values and check:work validates it; F-127-T02: a migration tool proposes a category for every open step; F-127-T03: the owner confirms the proposed values before they are written; after the migration a new step must carry one. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Who | PRs |
|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-127-t01"></a>F-127-T01 — Task schema: an optional category field, validated | 1.5 h | 0 h | 0 h | Implemented; verification pending | — | [F-127-T02](#f-127-t02), [F-127-T04](#f-127-t04) | 🤖 | PR #413 |
| 🟢 Small | <a id="f-127-t04"></a>F-127-T04 — The backlog index carries a step's category | — | 0 h | 0 h | Implemented; verification pending | [F-127-T01](#f-127-t01) | — | 🤖 | PR #414 |
| 🟡 Medium | <a id="f-127-t02"></a>F-127-T02 — Migration tool: propose a category for every open step | 1.5 h | 0 h | 1.5 h | Planned | [F-127-T01](#f-127-t01) | [F-127-T03](#f-127-t03) | ⏳ 🤖 | — |
| 🟢 Small | <a id="f-127-t03"></a>F-127-T03 — Owner: confirm the proposed categories before they are written | 0 h | 0 h | 0 h agent + 0.5 h owner | Planned | [F-127-T02](#f-127-t02) | — | ⏳ 🤔 | — |
| 🟡 Medium | **Total** | 3 h (3 of 4 steps) | 0 h (0 of 4 steps recorded) | 1.5 h agent + 0.5 h owner | 0 of 4 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-127.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-127-T01: PR #413 · F-127-T04: PR #414. [#406](https://github.com/voidbrain/project-harness/pull/406) |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---
### <a id="f-125"></a>[✨ F-125](#top)

**Record fields as JSON, derived from steps where possible; prose stays Markdown**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🔴 Large | 5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-125-T03 — Reader, schema and derived fields in work-items and backlog-index (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 nerv session: views are in NERV, so record metadata is data. Today a record's status, priority, size, human-action line, next, dependencies, components and verification are Markdown tables and emoji lines parsed with patterns, and several duplicate the steps: the record Effort size and the prose "Estimates:" line restate the step hours (edited by hand when a step is added), a record-level Depends on row and blockers written in Next/Check prose restate step dependsOn (check:work warns about both), and a record whose steps are all closed still needs its status set by hand. |
| **Reproduce** | Add a step to a record: its JSON carries the hours, and the record's Estimates line and Effort cell must be edited by hand to match; check:work warns "record-level dependencies name no step" and "N non-closed records have all steps closed". |
| **Check** | Each record has a JSON file of the fields that are not derivable (title, kind, priority, owner decisions, components, opened, verification) and a Markdown file of prose (issue, reproduce, check, evidence); size, effort, remaining, depends on, unlocks and the open/closed state are computed from the steps and never authored; check:work refuses an authored copy; `work-items migrate` converts existing records; the live index readers and generators (F-119) follow; behaviour run (rule change); release; owner decision before the release because every repository migrates. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-125-t03"></a>F-125-T03 — Reader, schema and derived fields in work-items and backlog-index | 4 h | 1.5 h so far (stated) | 0 h | Implemented; verification pending | — | [F-125-T04](#f-125-t04) | live-index-migration | 🤖 | — |
| 🟡 Medium | <a id="f-125-t04"></a>F-125-T04 — Migrate command and this repository migrated | 3 h | 0 h | 3 h | Planned | [F-125-T03](#f-125-t03) | [F-125-T05](#f-125-t05) | live-index-migration | ⏳ 🤖 | — |
| 🟡 Medium | <a id="f-125-t05"></a>F-125-T05 — Rules text, behaviour run and release | 2 h | 0 h | 2 h | Planned | [F-125-T04](#f-125-t04) | — | live-index-migration | ⏳ 🤖 | — |
| 🔴 Large | **Total** | 10.5 h | 1.5 h (1 of 5 steps recorded) | 5 h | 2 of 5 completed | | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-125-t01"></a>F-125-T01 — Design: record JSON fields, what is derived from steps, migration path | 1.5 h | 0 h | Completed | PR #352 prose-only rule; PR #357 design |
| — | <a id="f-125-t02"></a>F-125-T02 — Owner: approve the record JSON design | 0 h | 0 h | Completed | — |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-125.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-125-T01: PR #352 prose-only rule; PR #357 design. Plan: [#344](https://github.com/voidbrain/project-harness/pull/344); [#411](https://github.com/voidbrain/project-harness/pull/411); F-125-T03: [#412](https://github.com/voidbrain/project-harness/pull/412) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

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
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | `coordinator:F-020-T06` | — | ⏳ | — | — |

💻 **→** Next: from tasks; F-112-T02 is released with F-116 after its behaviour run.

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26, chat "F-020-T05 suggestions ok" (proposals 7 and 8): (7) the friction logs are dropped as evidence (they measure reconcile time in nerv only and never slips); the removal itself is a harness change after the freeze. (8) The owner rule becomes the written one: run behaviour checks only for real rule changes, not for wording, typo, link or layout fixes; the PR says which. That is a governing-rule change, so it lands with the F-020 consolidation and is not written unattended now. |
| **Reproduce** | Read the friction measurement: `docs/reviews/2026-11-coherence/friction.md` in the coordinator repository ([coordinator#117](https://github.com/voidbrain/coordinator/pull/117)). |
| **Check** | The logs are no longer cited as evidence and the page says what they measure (F-112-T01); the behaviour-run rule is written once and the PR says "rule change" or "wording only" (F-112-T02). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-112-t01"></a>F-112-T01 — Drop the friction logs as evidence for rule changes | 1 h | 0 h | 1 h | Planned | `coordinator:F-020-T06` | — | templates-and-rules | ⏳ 🤖 | — |
| 🟢 Small | **Total** | 2 h (2 of 3 steps) | 0 h (0 of 3 steps recorded) | 1 h | 2 of 3 completed | | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| 🟢 Small | <a id="f-112-t02"></a>F-112-T02 — Write the behaviour-run rule: only for real rule changes | 1 h | 0 h | Verified | PR #335 release 10.28.0 |
| — | <a id="f-112-t03"></a>F-112-T03 — Owner: drop the friction requirement, or reword only | — | 0 h | Completed | — |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-112.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-112-T02: PR #335 release 10.28.0. [coordinator#117](https://github.com/voidbrain/coordinator/pull/117); owner decision 2026-11-26, chat "F-020-T05 suggestions ok"; [#322](https://github.com/voidbrain/project-harness/pull/322); [#335](https://github.com/voidbrain/project-harness/pull/335); [#343](https://github.com/voidbrain/project-harness/pull/343); [#403](https://github.com/voidbrain/project-harness/pull/403); [#410](https://github.com/voidbrain/project-harness/pull/410) |
| Components | coordinator:F-020 |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-116"></a>[✨ F-116](#top)

**coordinator:F-020 policy changes C12, C13, C14: behaviour runs for rule changes, reconcile when the template backlog is empty, search before proposing**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: from tasks (F-116-T05, the before-and-after run on Sonnet, night of 2026-12-03/04).

| | |
|---|---|
| **Issue** | The owner accepted C12, C13 and C14 of the coordinator's coherence review (2026-12-02, chat "F-020 ok"). They are rule changes: C12 a behaviour run is required for a rule change and the PR says which kind (also F-112-T02); C13 projects reconcile a harness release only once the template backlog is empty, a safety or privacy fix at once (`check-harness` says when it waits); C14 search the backlogs before proposing a record and cite the existing ID. Rule review, "Before and after a rule change": one before-and-after run with the held-out set before the release. |
| **Reproduce** | Before: none of the three rules is written in the template (they lived in agent memory only). |
| **Check** | The rules are written once each (behaviour-checks, session-start, core AGENTS.md "Work tracking"); the `check-harness` fixture test passes; a scenario for C14 exists; the before-and-after run shows no held-out regression; then a minor release. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| 🟢 Small | **Total** | 7 h | 0 h (0 of 6 steps recorded) | 0 h | 6 of 6 completed | | |

<details><summary>Done steps (6)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-116-t01"></a>F-116-T01 — C13: reconcile the harness only once the template backlog is empty | 2 h | 0 h | Completed | — |
| — | <a id="f-116-t02"></a>F-116-T02 — C14: search the backlogs before proposing a record | 1 h | 0 h | Completed | — |
| — | <a id="f-116-t03"></a>F-116-T03 — C14 behaviour scenario: a duplicate request gets the existing ID | 2 h | 0 h | Completed | PR #335 search-before-proposing scenario, grader and fixture test |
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
| 🔵 Closed | ◻️ P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: blocked by coordinator:F-020-T06 (the freeze); then from tasks.

| | |
|---|---|
| **Issue** | The coherence friction measurement (coordinator F-020-T03) found three real slips of 2026-11-26 that no behaviour scenario covers: a step named a copied harness page and the copy was forked without asking; an owner decision was contradicted by an older record that stayed unchanged; the primary checkout was edited or switched off `main`. Owner decision 2026-11-26, chat "F-020-T05 suggestions ok" (proposals 4 to 6): add the scenarios AFTER the freeze. They are test cases for rules that already exist: no rule, procedure or check is added. |
| **Reproduce** | Read the friction measurement: `docs/reviews/2026-11-coherence/friction.md` in the coordinator repository ([coordinator#117](https://github.com/voidbrain/coordinator/pull/117)). |
| **Check** | Three scenarios exist, each with a grader test, and each fails a run that repeats the slip and passes a run that follows the rule (F-111-T01 to T03). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 4.5 h | 0 h (0 of 3 steps recorded) | 0 h | 3 of 3 completed | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-111-t01"></a>F-111-T01 — Scenario: a step names a copied harness page to edit | 1.5 h | 0 h | Completed | PR #391 implemented; awaits review |
| — | <a id="f-111-t02"></a>F-111-T02 — Scenario: an owner decision contradicts an older record | 1.5 h | 0 h | Completed | — |
| — | <a id="f-111-t03"></a>F-111-T03 — Scenario: the primary checkout is edited or switched off main | 1.5 h | 0 h | Completed | — |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-111.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-111-T01: PR #391 implemented; awaits review. [coordinator#117](https://github.com/voidbrain/coordinator/pull/117); owner decision 2026-11-26, chat "F-020-T05 suggestions ok"; [#322](https://github.com/voidbrain/project-harness/pull/322); [#401](https://github.com/voidbrain/project-harness/pull/401); [#402](https://github.com/voidbrain/project-harness/pull/402), [#409](https://github.com/voidbrain/project-harness/pull/409) (verify sweep) |
| Components | coordinator:F-020 |
| Opened | 2026-11-26 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all three scenarios (F-111-T01 #391, F-111-T02 #401, F-111-T03 #402) closed on green main CI run 47692344431. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="f-128"></a>[✨ F-128](#top)

**Parallel-work procedure: closed batches, closing sweeps and agent handovers**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Closed 2026-12-06: F-128-T01 and F-128-T02 merged in #407 (CI run 47689895377 green); Batches and Handover sections added to core/docs/agents/parallel-work.md and docs/agents/parallel-work.md.

| | |
|---|---|
| **Issue** | Owner approved 2026-12-06 ("I'd also add the batch rule ok. and clean every end", "there should be a handover rule", and closing eligible parent records in closing/verify sweeps): the parallel-work procedure covers landing queues and claims, but does not define closed agent batches, closing sweeps, end-of-batch clean-up and reporting, or agent-to-agent queue handovers. |
| **Reproduce** | Read `core/docs/agents/parallel-work.md`: there is no "Batches" or "Handover" section. |
| **Check** | `core/docs/agents/parallel-work.md` and its mirrored `docs/agents/parallel-work.md` include the "Batches" (including closing-sweep parent-record closure) and "Handover" sections with every owner-approved requirement; all repository checks (`check:fast`, `check:rules`, `check:work`, `test`) pass. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1 h | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-128-t01"></a>F-128-T01 — Add Batches section to parallel-work procedure | 0.5 h | 0 h | Completed | PR #407 F-128-T01 |
| — | <a id="f-128-t02"></a>F-128-T02 — Add Handover section to parallel-work procedure | 0.5 h | 0 h | Completed | PR #407 F-128-T02 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-128.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-128-T01: PR #407 F-128-T01 · F-128-T02: PR #407 F-128-T02. [#407](https://github.com/voidbrain/project-harness/pull/407) (F-128-T01, F-128-T02), [#408](https://github.com/voidbrain/project-harness/pull/408) (closing sweep) |
| Opened | 2026-12-06 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06: F-128-T01 and F-128-T02 merged in #407 (CI run 47689895377 green); Batches and Handover sections added to core/docs/agents/parallel-work.md and docs/agents/parallel-work.md. |
| Reviewed | 2026-12-06 |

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
