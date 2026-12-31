2026-12-31: F-174-T01 built on coding/f-174-t01-1b786f16, 18.7.0 prepared; not finished.

- Trouble: a dropped error passed `check:rules` when the comment beside it was only a note for another tool or a plan.
- Who handles it: the role that maintains the harness; the owner takes over when the step has not moved within a week.
- Cause: `lostErrors` in `core/tools/instruction-code.mjs` counted the words of any comment and never asked what they were about.
- Repair: notes for other tools and plans are taken out before the words are counted; a reason that stands beside them still counts.
- If it fails: revert the commit of the repair; after one failed try the step goes back to the owner, who is told in its record.
- Proof: the 10 new cases of `tools/test-lost-errors.mjs` failed before the repair and pass after it, on 2026-12-31 in the job. The 20 older cases of that file that need git could not run there (the sandbox refuses `git init`), so CI proves them before the pull request merges.
- Looked for elsewhere: `check:rules` read the JavaScript and TypeScript of this repository, 1 project, and found no new dropped error; the other projects were not searched, the job cannot reach them.
- Kept away by: `tools/test-lost-errors.mjs`, which `npm run test:tools` runs in CI.

Left: the forms in the owner's private notes were not given to the job, so the cases come from the step's public text alone and are still to be compared with those notes; the try-out on a copy of every project; the independent reader.
