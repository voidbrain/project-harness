# Project harness area notes

Rules and lessons per area of this repository. Read the section of the area you change; AGENTS.md applies to every task.

## Template content

- `core/`, `angular/` and `solution/` are **template files**: what projects receive. They hold `{{PLACEHOLDERS}}` and `<!-- harness: … -->` notes on purpose, and their links are relative to an applied project, not to this repository.
- The shared `skills/` entry point delegates to APPLY and does not own procedure. Other files at the root (this file, `README.md`, `APPLY.md`, `CHANGELOG.md`, `docs/`, `tools/`, `.harness.json`) is **this repository's own harness**. It holds no placeholders.
- `core/` must stay true for any project: no stack, product or person in it. A stack rule goes in its stack folder.
- Every file a project receives is listed in `core/.harness.json` or a stack fragment, as `copied` (byte-identical) or `adapted` (rewritten for the project). A new template file is listed in the same change, or projects never hear of it.
- Placeholders are `{{NAME}}`; instructions to the applying agent are `<!-- harness: … -->`. Both must be gone from an applied project (APPLY.md, "Validate").
- Lesson: the first marginalia-wars application found that subagent files and an ESLint rule contradicted the Angular rules. APPLY.md now says to look for contradictions in existing agent and lint files, not only to add new ones.

## Tools

- `tools/check-backlog.mjs`, `check-freshness.mjs`, `check-harness.mjs` and `ci-status.mjs` are copies of `core/tools/`, as in any project; `check-template.mjs` and `test-tools.mjs` are this repository's own checks. Change a copied tool in `core/tools/` and copy it to `tools/`; `check:template` fails if they differ.
- A copied tool never carries a project setting: settings live in `.harness.json` and the tool reads them. A change that makes a project edit a copied file is a design defect here.
- A tool's main-module check compares real paths: `realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1] ?? '')` in a try. Compared without realpath, a tool started through a symlinked path (macOS `/var`, a symlinked checkout or home) did nothing and exited 0, so a check passed silently (B-186); `tools/test-main-module.mjs` runs every guarded tool through a symlink.
- Optional dependency graphs read active and archived records; active reopened records own current prerequisites. Keep reverse links derived and local validation separate from external evidence or acceptance.

- Copied tools read their settings from the project's `.harness.json`, and work when a setting or a folder is missing (empty backlog, no `docs/audits/`, no framework-free layer).
- `check-harness` reports warnings; `check-freshness` fails required maintenance evidence and invalid/enforced overdue audit evidence. Backlog, conventions and template checks fail their contract violations.
- `check-harness` compares against release **tags** only, after fetching them from GitHub; untagged commits on `main` are not a release. `check:template` also enforces workflow-level `contents: read`, SHA-pinned actions with release comments, no secret references/`pull_request_target`, and CycloneDX artifacts in Node CI.
- Forked files (`forked` in `.harness.json`) are merged three-way with `git merge-file`, the template's file at the fork's `base` as the ancestor. `check-harness` writes only with `--merge`; without it, it only reports.
- `tools/test-tools.mjs` proves the copied tools on throwaway git repositories (a published template with tags, projects with a bare origin, a space in every path). A change to a copied tool adds or updates its fixture test, and the test must fail on the previous release's tool.
- Lesson (B-001): an archiving script that opened the archive for writing before reading it replaced whole archives with their newest records, unnoticed for three PRs. Edit a file by reading it fully first; `check-backlog` now fails when any published archive line is changed or missing (1.7.0; 1.6.0 checked only IDs and row counts, which an emptied record passed).
- Lesson: OpenBando's own tools were swapped for the template copies and gave identical output (2026-10-29, openbando#195). This is historical additional evidence; current release acceptance uses owned regression fixtures and never requires another consumer trial.

## Procedure

- Releases are versioned as the CHANGELOG says: major when projects must change their own files to keep passing, minor for new optional files, checks or rules, patch for wording and fixes.
- APPLY.md is followed literally by agents: every step names its command or file, and it starts online (step 0).
- The canonical shared `apply-harness` skill is `skills/apply-harness/SKILL.md` and reads the authoritative APPLY.md. It is read from this repository and not installed; a copy found in a client's skill folder belongs to that folder's owner, who removes it; absence or adoption of a consumer skill cannot gate a template release. Do not claim an external skill was updated without access to it.
- Versioning follows the CHANGELOG preamble: compatible fixes are patch releases, optional additions are minor, and required consumer migrations are major, regardless of file type.
- Lesson (B-001, F-006, B-002): release records waited for "both projects report it", so a harness record stayed open on work only marginalia-wars or OpenBando could do. A release record closes on its tag; each project records its own reconcile (BACKLOG-RULES, "One repository, one backlog", 1.8.0).
- Lesson (F-095, 2026-11-25): a release chained onto `merge-when-green.mjs` with `&&` and a pipe tagged and published `v10.12.0` on the old `main` after the merge had failed (the pipe hid its exit status). Merge and tag are separate, confirmed steps: the PR reads `MERGED` and `main`'s CI is green on that commit before any tag (AGENTS.md, "Releasing" step 4). The mistaken tag stays, a prerelease marked do-not-use; the change shipped as 10.12.1 (owner decision).

The ownership review checks the Issue, next action and closure, including details: consumer reconciliation is never a master task. Template release checks use owned fixtures/contracts; observed consumer trials can be evidence without becoming a delivery dependency.

## MCP recommendations

- Catalogue entries are cached, dated guidance. Stack detection produces candidates, never an installation grant. Live registry search is explicit and its metadata is untrusted data; verify vendor sources and actual host tools.
- Project selections explicitly override matching solution selections; credentials and live connection state stay local. MCP metadata checks do not prove connectivity or compliance.
## Solution profiles

- A coordinator owns integration acceptance; components own implementation. Use repository-qualified links, read immutable remote snapshots and preserve unknown sources/dirty state. Never alter component repositories or average their percentages.
- Fixture tests own their fake sources and mock registry/GitHub responses. No real solution, consumer adoption, cloud account, device or desktop application is a template test/release dependency.

## Maintenance tools and rule review

In [areas-maintenance.md](areas-maintenance.md) (F-078).
