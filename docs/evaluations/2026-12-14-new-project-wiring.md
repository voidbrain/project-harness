# What a new project still wires by hand after apply-harness (F-142-T01), 2026-12-14

**Question.** apply-harness gives a new repository its rules, backlog, checks and CI. What does a new ecosystem project still wire by hand before it works like the others, which repository owns each piece, and which steps would close the gaps? (Owner, 2026-12-12, after Agno AgentOS templates.) Evaluation only: nothing is built before the owner's OK.

**How.** Read on 2026-12-14 from the local clones under `~/Projects/NERV`, at their checked-out `main`: the Harness procedure (`APPLY.md`, `docs/apply/`, `core/`, `angular/`, `solution/`), 🚦 Coordinator's `.solution.json` and `docs/SOLUTION.md`, 🧱 Bricks' README, 🤖 Gauntlet's packs (`examples/`), 𖣂 NERV's `src/config.ts` (`codingRepos`) and records B-228 and F-090, and which projects use the shared packages (`package.json` files). Backlogs of the five repositories searched for an existing record (new project, onboarding, starter, scaffold, app shell): none but F-142.

## What is wired today, and by whom

| Piece | Done by apply-harness? | How it is wired today | Owner |
|---|---|---|---|
| Rules, backlog, checks, CI, stamps | Yes | apply-harness (core + stack add-on) | 🦺 Harness |
| Solution membership (live index, Workshop, solution order) | No | An entry in 🚦 Coordinator's `.solution.json` `repositories` (id, repository, path, ref, emoji, label), written by hand; then the order and areas | 🚦 Coordinator |
| Shared-asset declaration (Bricks, Gauntlet, their skips) | No | `.solution.json` `sharedAssets` skips, by hand; `gap_review` reports a project that does not use them | 🚦 Coordinator |
| App shell and UI components | No | Only 𖣂 NERV (`^0.19.0`) and Grover (`0.5.0`, behind) depend on `@voidbrain/bricks`; the Angular add-on installs nothing from it; core AGENTS.md (F-139) asks to search the shared library before UI work | 🧱 Bricks (the shell), 🦺 Harness (the add-on step) |
| Evaluation pack for model-facing parts | No | Packs live in 🤖 Gauntlet's `examples/`; a project writes its own by hand (Italian cases included), and 𖣂 NERV runs them through a vendored tarball | 🤖 Gauntlet |
| Coding-agent queue (EVA runner, job view) | No | `codingRepos` (id, localPath, defaultBranch) in the machine's 𖣂 NERV config, by hand; a project left out makes Launch fail (B-228) | 𖣂 NERV |
| Local clone, `gh` access, branch protection, required checks, push guard | Partly (APPLY names them) | Owner and agent by hand; repository settings are ask-first | Owner, 🦺 Harness (the checklist) |

## Proposed steps (for the owner's OK)

Each would be a step in the owning repository's backlog; none is opened before the owner chooses.

1. 🦺 Harness: apply-harness ends with a "join the ecosystem" checklist that prints, filled in for the new repository, the `.solution.json` entry, the `codingRepos` entry and the owner's repository settings, each with its owner (no write outside the repository). About 2 h agent.
2. 🚦 Coordinator: a `solution.mjs add <owner/name>` command that writes and checks the `repositories` entry (and a `sharedAssets` skip with its reason when asked), so step 1's output is one command. About 3 h agent.
3. 𖣂 NERV: read the coding repositories from the solution manifest (or offer "add this repository" where B-228's Launch now fails), instead of a hand-kept `codingRepos`. About 4 h agent; needs a NERV design choice.
4. 🧱 Bricks: a documented app shell a new Angular project starts from (version, layout, theme tokens), and 🦺 Harness's Angular add-on step that installs it when the project has UI. About 4 h agent across both; Bricks' F-006 (what Bricks ships for NERV) is related.
5. 🤖 Gauntlet: a pack template and a `new pack` command (cases in Italian and English), so a project's first model-facing step has an evaluation to fill. About 3 h agent.

## Reading

The rules and checks are templated; what joins a project to the ecosystem is not: five hand edits in four other repositories (manifest, shared assets, Bricks, Gauntlet, NERV config) plus repository settings. Step 1 is the cheapest and makes the rest visible; steps 2 and 3 remove the edits that break things when forgotten (live index, Launch); steps 4 and 5 matter only for a project with UI or model-facing parts. This is how a project is set up, which the Harness owns; it is not a 🧊 Blocks package.

The decision is the owner's: F-142-T02.
