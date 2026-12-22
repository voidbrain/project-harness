# B-189-T05: conflicts and note fragments one week after 14.6.x reached NERV (provisional), 2026-12-22

## Question

Did one file per note and one file per style entry cut merge conflicts in NERV, and do agents use them?

## Setup

Provisional: the week after ends 2026-12-23 03:51 (CET), and these counts were read on 2026-12-22 at about 19:25, from NERV origin/main 6308f2702. Before: 2026-12-09 03:51 to 2026-12-16 03:51; after: from then on. The boundary is the merge of train #1820, which held the reconcile (voidbrain/nerv#1805). The lander logs that B-189-T01 counted no longer exist, so the method differs: every two-parent merge commit on main in each window was replayed with git merge-tree, without .gitattributes merge drivers (GitHub ignores them), and the conflicted files were listed. This counts a merge someone had to settle, not each time GitHub reported a conflict, and it misses PRs that never landed. Landed PRs are train members plus PRs merged alone. The counting scripts are in the folder of the same name (run.sh). Notes were counted from non-merge commits: a new file in docs/work/notes, or a dated line purely added under ## Notes of a record that already existed.

## Results

| Measure | Week before | Week after (provisional) |
|---|---|---|
| Landed PRs | 399 | 389 |
| Merges with a conflict | 206 (0.52 per PR) | 87 (0.22 per PR) |
| Conflicts in code or other files outside docs, per 100 PRs | 30.1 (120) | 11.6 (45) |
| Conflicts in step JSON, per 100 PRs | 10.0 (40) | 4.4 (17) |
| Conflicts in record Markdown, per 100 PRs | 12.5 (50) | 8.7 (34) |
| Conflicts under ## Notes, per 100 PRs | 8.8 (35) | 8.5 (33) |
| Conflicts in docs/STYLE-GUIDE.md, per 100 PRs | 7.3 (29) | 0 (0) |
| Conflicts in a note fragment or style entry | none exist | 0 |
| Notes added as fragments | 0 of 316 | 47 of 320 (15%), the first on 2026-12-18 |
| Commits changing docs/STYLE-GUIDE.md / adding a style entry | 119 / 0 | 15 / 1 |

## Reading

Conflicts per landed PR more than halved, but the note rule did not cause it: conflicts under ## Notes stayed level, and the largest drop is in code files, which this change does not touch. What else changed that week was not measured. Fragments themselves never conflicted, but agents wrote 85% of notes into ## Notes, and 20 merges after the reconcile conflicted there and nowhere else. The STYLE-GUIDE.md conflicts are gone, but the file was also changed far less often, so the entry files are not shown to be the cause. Likely reasons for the low use, not tested: the note rule stands only in records-json.md, whose line above it still describes ## Notes as the place for dated evidence, and no check reports a dated line added there. The step's condition for a follow-up is met: B-222. Not measured: the share of sessions that use new -- note and the share of UI sessions that read the style entries. Both need session transcripts, which stay unread (coordinator, 2026-12-22); the note share above is per note, from Git, and is accepted in their place.

## Sources

- voidbrain/nerv origin/main at 6308f2702, its merge commits and docs/work
- docs/evaluations/2026-12-15-shared-record-conflicts.md
- docs/work/tasks/B-189-T05.json
