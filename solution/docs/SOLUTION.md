# {{SOLUTION_NAME}}

<!-- harness: Fill from the actual solution. The coordinator is a separate repository even for a small multi-repository solution. Do not create or repair component repositories while applying this profile unless the user authorized that work. -->

This repository owns solution outcomes, architecture, shared contracts and integration acceptance. Components own implementation and their own backlogs. The [manifest](../.solution.json) names sources; the [solution backlog](BACKLOG.md) owns integration status; [solution-profile guidance](agents/solution-profile.md) defines how they link. The views across repositories are the live index's, derived from the owning backlogs; nobody edits a view to change a status.

## Components and contracts

<!-- harness: List real repository IDs, responsibilities, interface/schema ownership, units, authentication, compatibility and release references. Link an authoritative contract rather than copying it. Explain environment boundaries such as local devices and hosted services. -->

## Integration acceptance

<!-- harness: Record observable end-to-end checks and which environment can run them. Component CI is evidence for its own scope; the solution may legitimately wait for component releases before verifying integration. It must not hold an independently complete component record open. -->

## Work tracking

Use ordinary B-/F- IDs in this repository's backlog. A solution record's Issue, next action and closure describe coordination, contracts or integration owned here. To link implementation work, name it in the JSON record's `components` list, `["component:F-001", "other:B-002"]`; in a hand-written ledger, in the row `| Components | component:F-001, other:B-002 |`. Use exact manifest IDs. A component may link back using a `Solution` metadata field; do not copy statuses or histories between ledgers.

The owner's order across repositories, if any, is [solution-order.json](solution-order.json) (solution profile, "Solution order", holds the rules). Replace the example with real references, or remove `order` from .solution.json if the owner sets none. Run `node tools/solution.mjs check` for local snapshots. Add `--remote` to resolve component refs through GitHub; configure an appropriately scoped `GH_TOKEN` locally for private repositories. Never commit credentials. Failed sources produce a failing exit status. The coordinator-only procedure: [solution refresh](agents/solution-refresh.md) (verification, how backlogs are read, the live index, adoption in CI).

## MCP and execution environments

Use [MCP guidance](agents/mcp.md). A shared recommendation does not grant every agent access to every component or device. Record useful solution-level capabilities with their reasons and fallbacks. Credentials, client approval and actual connectivity belong to the executing environment.
