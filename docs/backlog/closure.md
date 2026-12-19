# Closure and archives

Read before you close a record or read the archive. Part of the [backlog rules](../BACKLOG-RULES.md).


## Closure and archives

Close fixes after their recorded criteria pass and no action remains; Verified is a transition, not a permanent holding pen. Closing sets the record's status to closed and its closing date; the record stays in `docs/work/records` and its steps in `docs/work/tasks`, so every ID and link to it keeps resolving. With source-owned records, `npm run work:close -- <ID> --evidence="<merged PR, green CI, checks>" [--release=vX.Y.Z] [--verification="…"]` does the mechanical part: it refuses a record with a step not yet implemented, a pending human action or a release tag not on GitHub; it closes the steps with nothing remaining and sets the closed status and date. The tag is looked up on the `origin` remote. The reconcile log entry and the ledger header stay with you. Human/device acceptance is required only where specified. Cancelled, duplicate or superseded items can close without a verified implementation when the reason and replacement link, if any, are explicit. Do not close a reported bug because one attempt could not reproduce it without recording the investigation and the remaining uncertainty.

The live index shows active records by default and closed ones through a filter; the closing sweep only closes, it moves nothing. A project without a live index reads a generated closed view. Closing records, including completed maintenance-only changes, writes nothing to `docs/archive/backlog-<year>.md`. A closed record keeps its complete content (visible actions plus metadata), with original ID/priority, PR history, evidence, resolution and closure date (`Closed YYYY-MM-DD` in its evidence).

The year archives `docs/archive/backlog-<year>.md` are frozen historical evidence: read-only, no appends, no corrections, never a change or removal of a line already on the default branch; the frozen archive never changes. A correction to a record that lives there goes in a dated note on a new active record that links it. `check:backlog` compares every line with the default branch and fails on a change to a frozen archive. Historical Closed records keep their closure cues if an item is later reopened; the active record describes the new work and links its prior history.

Closing a documentation audit or recording change does not close a product feature whose checks remain pending. Put that pending work on its own active item rather than keeping the completed maintenance entry yellow indefinitely.

The weekly closure recap is a query on the live index (closed records grouped by recorded closing date, Monday–Sunday), not a file; a project without a live index reads it from the generated closed view. Adding or regenerating a view never verifies or closes product work. A frozen archive that still carries a generated `archive-recap` block keeps it as it is.
