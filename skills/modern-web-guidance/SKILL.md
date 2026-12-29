---
name: modern-web-guidance
description: Current web-platform guidance (HTML, CSS, client-side JS, accessibility, performance) from the modern-web-guidance CLI, pinned to version 1.0.4 with telemetry off. Use at the start of HTML, CSS or client-side JavaScript UI work; not for backend, tooling, tests or infrastructure.
metadata:
  judgement: "which platform feature suits the page and the browsers it must run in"
  distribution: repo-only
---

# Modern web guidance (pinned, telemetry off)

The harness's adoption of Chrome's [modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) (owner, 2026-12-14: "adopt it as a shared skill, pinned to one version, with telemetry off"; the trial and the review record are in [shared skills](../../docs/agents/skills.md), "Adopted external skills"). It replaces the upstream skill's `npx -y modern-web-guidance@latest` calls: use only the commands below, never `@latest`, never another version, and never the CLI's `install`, `update` or `remove` commands. Project rules (AGENTS.md, the style guide, the shared UI library) win over a guide.

## When

At the start of HTML, CSS or client-side JavaScript UI work: a component, a layout, a dialog or popover, a form, an accessibility or performance fix. Not for backend, tooling, tests, CI or copy changes. `legacy-scan` only when the owner or the task asks for a modernization scan.

## Install once (per machine)

Node 22 or newer. One folder per version, outside every repository; no global install, no install scripts:

```sh
MWG="${XDG_CACHE_HOME:-$HOME/.cache}/modern-web-guidance-1.0.4"
[ -f "$MWG/node_modules/modern-web-guidance/package.json" ] || npm install --prefix "$MWG" --ignore-scripts --no-audit --no-fund modern-web-guidance@1.0.4
node -p 'require(process.argv[1]).packages["node_modules/modern-web-guidance"].integrity' "$MWG/package-lock.json"
```

The last line, run again at the start of each session that uses the skill, must print `sha512-OudeK9K1TMmHc9v7eEwX7oULGeEzwQXry2JKNeLdqcLuWrqHCx5zyt+vTFX35PPBXsN4ym/45JQ+HWgdFiWSPA==`. Anything else: delete the folder, stop and report it.

## Use

Every call sets `DISABLE_TELEMETRY=1` and passes `--telemetry=false` (telemetry is on by default and reports queries to Google). Nothing else turns it on: never write `"telemetry": true` to a `.mwgrc`.

```sh
MWG="${XDG_CACHE_HOME:-$HOME/.cache}/modern-web-guidance-1.0.4"
mwg() { DISABLE_TELEMETRY=1 node "$MWG/node_modules/modern-web-guidance/skills/modern-web-guidance/modern-web.mjs" "$@" --telemetry=false --skill-version 2026_12_03-43a3eefc; }
mwg search "light dismiss dialog"
mwg retrieve "dialog,accessibility"
```

1. **Search** with a 2–5 word English query for one capability (`"accessible tooltip"`, `"responsive data table"`): no framework, product or file names; split compound tasks into several searches. Weak results: rephrase once with the HTML or CSS noun, then `mwg list --categories`.
2. **Retrieve** the matching guide IDs and the broad discipline guide that applies (`html`, `css`, `accessibility`, `forms`, `performance`, `security`). Read a long result in full.
3. **Apply and check**: use the guide's modern pattern and the fallbacks it requires for features not Baseline widely available, adapted to the framework, then run the project's own checks; a guide does not replace a test.
4. **Say so**: one line in the PR or summary naming the guides that shaped the code.

## Update

Another version only through a harness step: read its release, repeat the review in [skill discovery](../../docs/agents/skills-discovery.md), then change the version, folder, integrity and skill version here and in the review record together.
