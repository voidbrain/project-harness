# B-189-T01: stopping shared-record conflicts between parallel PRs, 2026-12-15

## Question

Four PRs in a train each append to the same record file, so after every merge 4 to 8 open PRs conflict. Which fix costs least for every project and removes most of it?

## Setup

Evidence: NERV lander logs of 2026-12-15 (14 conflict lines; files named: docs/work/records/F-174.md, docs/STYLE-GUIDE.md, a src/ set; PRs #1626 #1662 #1722 #1723 #1736 #1739 'conflicts with its base') plus the session report (F-170.md, F-185.md, F-004-T11.json). Precedent: Bricks B-064, PR voidbrain/bricks#399, which replaced appends to CHANGELOG.md with one changelog/unreleased/<ID>-<slug>.md file per PR, checked by check:changelog and folded at release by tools/changelog-fragments.mjs. Cause in all cases: two PRs add lines at the same spot of one shared file, and GitHub ignores .gitattributes merge drivers. A. Note fragments: each note is its own file docs/work/notes/<ID>/<date>-<slug>.md; a new.mjs note command writes it; the record view renders them under Notes. B. Notes inside the task JSON only. C. No PR numbers in records: the PR names its records, nothing names the PR. D. The lander merges main into a conflicting PR when only records files conflict, keeping both sides.

## Results

| Option | Changes for every project | Migration | Fixes of today's evidence | Cost | Risks |
|---|---|---|---|---|---|
| A fragments | New dir docs/work/notes/, a new.mjs note command, a check:work rule for fragment names, a render step in work-items.mjs, AGENTS.md and BACKLOG-RULES wording, a template release. The lander needs no change. | None forced: old Notes sections stay, new notes go to fragments. An optional script moves old ones. | F-170.md, F-174.md, F-185.md notes (note PRs no longer edit the record md). Not F-004-T11.json, not STYLE-GUIDE.md. | About 6 h agent (tool and render 3, checks 1, rules and tests 2) plus one template release. | The record md is partly generated, so a hand edit of fragments is lost. Many small files. STYLE-GUIDE entries still conflict unless given the same treatment. |
| B notes in task JSON only | Notes move from the record md to a notes array in each step JSON. Render step and check:work change. | One-off script copies each record's Notes into its steps. | Only if each PR appends under its own key; two appends to one array still conflict, so F-004-T11.json keeps conflicting. | About 5 h agent. | Moves the conflict instead of removing it. Busy steps conflict as before. |
| C no PR numbers in records | BACKLOG-RULES and the PR tools change: the PR body lists the records and records never name the PR. check:backlog and check:pr-record stop requiring PR links. | Existing PR numbers stay as history. | Only lines that exist to name the PR (reconciliation lines, PR evidence). The appended notes keep conflicting. | About 3 h agent. | Loses the link from a record to its PR. The task JSON prs field already holds it, one file per step, so keep that. |
| D lander re-merge | merge-when-green.mjs merges main into a conflicting PR and keeps both sides in docs/work and docs/*.md hunks, then reruns the checks. Needs a record-file allowlist. | None. | All pure appends (F-174.md, F-170.md, F-185.md, STYLE-GUIDE.md, F-004-T11.json notes) when hunks do not touch the same line. Code conflicts (src/) still go back to the owner. | About 5 h agent plus tests on real conflict shapes. | The lander rewrites a PR it did not write, so a wrong merge can reach main. A second CI run per fixed PR stays. Helps only projects using this lander. |

## Reading

Recommendation: A, with the same one-file-per-entry rule applied to STYLE-GUIDE.md entries later if they keep conflicting. It removes the cause for the most frequent files (record notes), it needs no trust in automatic merging, and it is the pattern Bricks already runs since B-064 without trouble. Do not pick B (it moves the conflict) or C alone (it removes only the PR-number lines). Keep D as a later backstop only if A leaves conflicts that are pure appends. Order: A first (about 6 h), then measure how many conflicts remain in one week of NERV trains before paying for D. Open question for the owner: whether STYLE-GUIDE entries join option A now (about 2 h more) or later. The same migration works for every project because old notes stay where they are.

## Sources

- https://github.com/voidbrain/bricks/pull/399 (Bricks B-064 changelog fragments)
- NERV lander logs, 2026-12-15 (nerv-lander*.log in the session scratch folder)
- docs/work/records/B-189.md in this repository
