# {{PROJECT_NAME}}

<!-- harness: keep the project's existing README and its voice; add the sections below that it lacks and correct claims the baseline proved wrong. -->

{{One paragraph: what it is and who it is for.}}

## Run it

```bash
{{INSTALL}}
{{START}}
{{TEST}}
{{BUILD}}
```

## Where things are

```
{{tree of the main folders, one line each on what lives there}}
```

## Working on it

- [AGENTS.md](AGENTS.md): how to work in this repository (for people and coding agents), with per-area rules in [docs/agents/areas.md](docs/agents/areas.md).
- [docs/BACKLOG.md](docs/BACKLOG.md): current bugs and features, with their status and next action ([rules](docs/BACKLOG-RULES.md)). <!-- harness: with built views (`workItems.views` unset, the default from 13.0.0, or `"built"`) the ledger is not committed: link the published view instead, `https://github.com/<owner>/<repo>/blob/backlog-views/docs/BACKLOG.md`, and say `npm run work:build` writes it locally. -->
- [docs/STYLE-GUIDE.md](docs/STYLE-GUIDE.md): how the product looks and talks.
