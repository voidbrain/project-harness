# {{PROJECT_NAME}} style guide

How the product looks and talks, and how this repository's documents are written. Read it before changing UI (templates, component styles, global styles, user-facing text). The values live in code: <!-- harness: where the tokens are defined, e.g. CSS custom properties in `src/styles.scss` (`:root`) -->. When this guide and the code disagree, the code is what ships: fix whichever is wrong and record the discrepancy in the backlog if it is not fixed in the same change.

<!-- harness: one paragraph on the product's character: who uses it, the mood, what carries the colour. Link existing art-direction or design-system docs instead of copying them. -->

## Documentation ownership

This guide governs the application UI and repository writing; [Backlog rules](BACKLOG-RULES.md) govern tracking. Backlog status/priority emoji are documentation cues, not app icons. README describes capabilities; AGENTS directs implementation. User instructions take precedence.

## Content and voice

<!-- harness: replace with the product's real voice, with two or three real examples from the UI. -->
- **Voice:** short, direct, addressed to the user. No "we", no exclamation marks, no emoji in the UI.
- **Sentence case** for buttons, labels and hints. Capitals come from a text style, never typed.
- **Say what happened, then what to do.** "Could not load the stage. Check your connection and reload."
- Units and numbers: <!-- harness: units, formats, separators -->.

## Visual foundations

### Colour

<!-- harness: one row per token actually defined in code. Name, value, role. Then the rules: what may be filled with what, state pairs, the one accent. -->

| Token | Value | Use |
|---|---|---|
| `--{{token}}` | `{{#hex}}` | {{role}} |

- Use tokens (`var(--…)`), never a new literal colour. A new colour is a new token, added here in the same change.
- Change fill and foreground as a pair, and check contrast (WCAG AA: 4.5:1 for text, 3:1 for large text and UI parts).

### Type

<!-- harness: faces actually loaded (and from where), base size/line height, the named text styles. -->

### Spacing and layout

<!-- harness: the spacing scale as it is in code, layout rules, breakpoints. -->

### Borders, radii, shadows

### States and motion

- Hover, active, selected, disabled and focus each have one treatment. Focus is always visible.
- Respect `prefers-reduced-motion`: decorative motion stops, essential motion shortens.

## Components

<!-- harness: one short entry per shared component: what it is for, its source file, its variants, what not to do. Each entry is a file of its own, docs/style-guide/entries/<slug>.md holding one list item (`npm run new -- style-entry --name N --text T`), so parallel PRs that add or change entries do not edit the same file; they show at the line below in name order, and `npm run new -- style-guide` prints the guide with them. Split a long one into docs/style-guide/<Component>.md. -->

Component entries live one per file in `docs/style-guide/entries/`; `npm run new -- style-guide` prints this guide with them in place of the line below.

<!-- style-entries -->

## UI families

<!-- harness: a project with UI. One row per family of drawn things: a step or item, a group of them, a panel, a side panel or dialog, a table, a chart, a status mark. Name the one shared part that draws it (the shared library's part first, else this project's), its sizes or variants, and any project-local exception with its reason (also in the work's record). The audit's code area reads this list; a shared library keeps its own list, which consuming projects point at. A project without UI deletes this section. -->

| Family | Shared part | Sizes or variants | Local exceptions (reason) |
|---|---|---|---|

## Accessibility

- Every interactive element is reachable and operable by keyboard, with a visible focus and an accessible name.
- Colour never carries meaning alone. Text meets WCAG AA contrast on its real background.
- Images that carry meaning have alt text; decorative ones have `alt=""`.

## Assets

<!-- harness: where images, fonts and media live; formats and size limits; provenance and licensing rules; metadata (GPS) stripping. -->

## Writing in this repository

- Plain English, short sentences, active voice. Say what is, not what might be.
- Name things as the code names them: files, functions, commands in backticks, linked when they are paths.
- Dates are absolute (`2026-10-29`), never "yesterday" or "last week".
- One owner per fact: link to it rather than restating it. AGENTS for how to work, the backlog for status, this guide for look and voice, README for what the product does.

## Errors in code

- A program says what it could not do. Never catch an error and drop it: answer it (show it, return it, throw it on) or leave a comment beside it that says why nothing is done. `check:rules` refuses a new one in JavaScript and TypeScript and counts those that stand; the list only gets shorter.
- A list that was cut says so, with the number that is left ("… and 5 more"): a part is never shown as the whole. Cut with `cut` and `cutLine` from `tools/cut-lists.mjs`, and point `cutListProblems` at each of the project's own lists in a test.

## Keeping it in step

A change that adds or alters a token, a text style, a shared component or the voice updates this guide in the same PR (a component: its entry file under `docs/style-guide/entries/`). A design doc that disagrees with the code becomes a backlog record.
