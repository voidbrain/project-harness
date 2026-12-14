# modern-web-guidance on a Bricks task (F-143-T01), 2026-12-14

**Question.** Does the modern-web-guidance skill (github.com/GoogleChrome/modern-web-guidance: a skill plus a CLI with `search`, `retrieve` and `legacy-scan`, guides from the Chrome, Edge, Firefox and MDN teams) make a coding agent write better 🧱 Bricks code, and what does it collect? (Owner, 2026-12-12: "yes" to evaluating it.)

**Setup.** npm package `modern-web-guidance` 1.0.4 (Apache-2.0 code, CC-BY-4.0 guides, Node 22+), fetched with `npm pack` and unpacked into a scratch folder: never installed globally, never run through `npx`, no install script run (the package has none and no dependencies; 17 MB, guides and a local search index bundled). Every run had `HOME` pointed into the scratch folder, `DISABLE_TELEMETRY=1` and `--telemetry=false`; nothing was written under the real home (no `~/.mwgrc`). Bricks snapshot: `origin/main` `c307c0d`, as two `git archive` copies.

- **Batch.** One task, the same prompt to two fresh Sonnet agents in separate copies: add `bx-tooltip` (hover and focus, Escape, above or flipped below, never clipped, screen-reader accessible, tokens only), code and spec, nothing run. Agent A had no skill; agent B was told to read the skill's `SKILL.md` and follow it, with the CLI on a local path. A one-task batch, not the queue batch the record names: a real queue batch would spend owner-ordered Bricks work on an experiment.
- **Measured.** Tokens and time from the agent runs; the tooltip spec run with Bricks' own `ng test` (Vitest, jsdom); `legacy-scan` on both results; a blind review by a fresh Opus agent that saw the two diffs as X and Y (X was B, with the skill) and tagged each finding a11y, legacy pattern, correctness or conventions.

| | A: no skill | B: with skill |
|---|---|---|
| Tokens, time, tool calls | 51,488, 34 s, 5 | 75,171, 58 s, 10 |
| Guides retrieved | none | `tooltip`, `viewport-aware-dropdowns` |
| Showing | Popover API, `popover="manual"` | Popover API, `popover="manual"` (chose not to use `interestfor` and `popover="hint"`: support) |
| Positioning | JS `getBoundingClientRect`, frozen at show | CSS anchor positioning (`position-area`, `position-try-fallbacks: flip-block`), JS fallback under `@supports` |
| Spec run (`ng test --include tooltip.spec.ts`) | 2 of 5 fail: `showPopover` is not a function in jsdom | does not compile: a type error in its jsdom shim for `matches` |
| `legacy-scan` on the result | 0 findings | 0 findings |
| Blind review, blocker / should-fix / nit | 5 / 3 / 3 | 0 / 5 / 5 |
| Of which a11y | 2 blockers: not hoverable and Escape only with focus (WCAG 1.4.13) | 0 blockers; 2 should-fix (an existing `aria-describedby` is not extended; a hover gap) |
| Repository rules | new tokens missing from the style guide and `COMPONENT_TOKENS` | tokens, `COMPONENT_TOKENS` and the style guide updated |

**legacy-scan on Bricks as it is** (`projects/`, 1 s): 10 findings, all one rule: `[...x].sort()` could be `toSorted()`. All ten are real arrays, so none is a false positive, but none matters for users, and Bricks compiles with TypeScript's ES2022 library, where `toSorted` does not exist: applying them needs a `lib` change first. Only 38 of its guides have scan rules (about 20 % of the corpus).

**What it collects and sends.** Search and retrieve run locally (bundled guides, offline embeddings and BM25); the CLI and search code (`modern-web.mjs`, `search.mjs`) hold no HTTP call (read, not measured on the network). Telemetry is **on by default**: anonymous usage (install counts, the calling agent's name, guide IDs retrieved and the search queries) sent to Google's Clearcut by a detached watchdog process the CLI spawns. Off with any of `DISABLE_TELEMETRY=1`, `"telemetry": false` in `~/.mwgrc` or the project's `.mwgrc`, or `--telemetry=false`. The skill as shipped runs `npx -y modern-web-guidance@latest` on every call, which fetches the newest version from npm each time.

## Reading

With the skill the agent chose current platform features with a fallback (anchor positioning over a JS position that detaches when an ancestor scrolls), met WCAG 1.4.13 where the other did not, and followed more of the repository's rules, for 46 % more tokens and 24 s more. Both specs failed, for the same reason (Bricks unit tests run in jsdom, which has no Popover API; Bricks checks popovers in its browser suite), so neither agent's tooltip was tested: the skill does not replace running the checks. One task per side is a small sample: the difference is large and in the direction the skill claims, but it is one task.

**Recommendation: adopt it as a shared skill for UI work, pinned and with telemetry off.** Through [skills](../agents/skills.md): a pinned local install instead of `npx …@latest` (a reviewed version, no fetch per call), `DISABLE_TELEMETRY=1` in the agents' environment and `"telemetry": false` in `~/.mwgrc`, used by Bricks and NERV's web agents on HTML, CSS and client-side work; `legacy-scan` only on request. Measure again on the first real Bricks batch that uses it (review findings against the previous batch). Bricks tests popovers in its Playwright browser suite (`test:browser`), which neither agent used; the trial asked for code only.

The decision is the owner's: F-143-T02.
