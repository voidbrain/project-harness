Release 14.13.0, minor. It releases what landed on main after 14.12.0: #683, #685, #686 and #688 to #694.

**In this PR**
- Version, changelog entry and the upgrade note `docs/apply/upgrades/14-13.md`, linked from APPLY.md. The B-205-T01 text comes from #695, which this PR replaces.
- A missing comma in `docs/apply/write-ci.md`. No tool and no rule changes here.

**Please look at**
- **Is it minor?** Two fixes can make `check:conventions` fail in an Angular project until that project changes a file: B-204 finds more uses of `any`, and B-205 asks 🧱 Bricks to lower its baseline (12 to 6). On copies of NERV and Bricks B-204 reported nothing new (#685). I read both as fixes of an existing check, not as a new requirement.
- **The order for the new step fields.** No project writes `evidence`, `results` or `history` before 🚦 Coordinator accepts them, because it reads every project's steps with its own copy of the tools.
- **Known and left out:** `history` accepts a `commit` that is a number or a list. No tool writes the field yet; the fix follows separately.

**Checked locally:** template, backlog, work, skills, rules, maintenance, format and lint. The tools' tests are left to CI, since no tool changes here.

After the merge and a green main I tag v14.13.0 and publish it as docs/agents/releasing.md says.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
