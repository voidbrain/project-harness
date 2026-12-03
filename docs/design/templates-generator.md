# Templates and one generator (F-119-T01)

**Status: decided 2026-12-03** under the owner's "yes for all templates" (𖣂 NERV chat, 2026-12-03). Design only; F-119-T02 to F-119-T04 build it.

## Decision

- **Where templates live.** In one copied tool, `core/tools/new.mjs` (projects receive `tools/new.mjs` through `copied`). Each document kind is one function in it, so a project gets every template with one file and `check-harness` keeps it identical to the release. No separate templates folder: it would add a copied entry per file and nothing reads it but the generator.
- **One command.** `node tools/new.mjs <kind> [options]` (npm alias `npm run new -- <kind> …`). Kinds, in build order: `record` and `step` (F-119-T02; write the source file and refuse to overwrite one), `pr` (F-119-T03; prints the PR description, for `--body-file -`), `brief` (F-119-T04; prints the standard sub-agent rules). Later kinds (decisions, evaluations, owner checks, audits, releases, night scripts, handoffs: F-119-T05 onward) are added to the same command. `node tools/new.mjs` with no kind lists the kinds and their options.
- **The checks keep enforcing the format.** The generator is a convenience, never the only guard: `check:work`, `check:backlog` and the PR checks still refuse a hand-made wrong document. Each kind's test proves both: the generated document passes the existing checks, and a hand-made wrong one still fails.
- **What the rules keep.** Every requirement (rule-review.md: never remove a safeguard). What shrinks is prose that only describes a layout the generator now writes (column order, field names, cue emoji): the rule says "create X with `node tools/new.mjs X`" and keeps each requirement that is about content or judgement (what a Reproduce must contain, when to reopen instead of opening, what evidence a PR names). A requirement the generator enforces stays stated once, with the pointer.
- **Tokens saved are measured per step** with `npm run rule-load` (characters ÷ 4) and recorded in the step's PR and task.

## Rule load before (`npm run rule-load`, main `f1ffcef`)

| Route | Tokens |
|---|---:|
| Always loaded (AGENTS.md, CLAUDE.md) | 2,902 |
| BACKLOG-RULES.md | 630 |
| docs/backlog/records.md | 1,292 |
| docs/backlog/steps.md | 1,415 |
| docs/agents/pull-requests.md | 1,274 |
| docs/agents/parallel-work.md | 1,914 |
