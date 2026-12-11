# How CI may write the backlog-views branch (F-096-T03), 2026-11-25

**Status: decided by the owner on 2026-11-25: option A.**

Option B (decided 2026-11-24, [the views decision](generated-views-decision-2026-11-24.md)) publishes the built views from CI on `main` to a `backlog-views` branch, with "`contents: write` on that branch only". Two facts found while starting F-096-T03 stop the work:

1. The `GITHUB_TOKEN` cannot be limited to one branch: `contents: write` lets the job push to every branch the repository's rules do not protect.
2. The template's own reviewed contract (`tools/check-template.mjs`, check 5) requires every shipped workflow to be `contents: read` with no job-level `permissions`. A publishing job breaks it.

Nothing is published yet; F-096-T02 (built views, opt-in, unreleased) is merged and works without publishing. The PR artifact part of F-096-T03 needs only `contents: read` and can go ahead with any option.

## Options

| | Option | What the project needs | Risk |
|---|---|---|---|
| A | **One publishing job with `contents: write`** (proposed): a separate workflow, run only on push to `main` (never on a PR, so no PR code runs with write), serialised by a concurrency group, pushing only `refs/heads/backlog-views` as a fast-forward (never a force-push). `check-template` allows exactly that job and keeps every other workflow read-only. | Nothing new, unless an organisation policy forbids write tokens in workflows. Branch protection on `main` (already required) keeps `main` safe. | The job's token could push to any unprotected branch; only trusted `main` code runs it. |
| B | Option A plus a ruleset restricting `backlog-views` (and other branches) | A repository ruleset per project: an owner setting | Smallest reach; a setting each owner must add. |
| C | A deploy key with write access as a secret | A key and a secret per project: owner settings; breaks the "no secrets in shipped CI" contract too | Wider than A (a key outlives a run). |
| D | No branch: the built views as a CI artifact on PRs and on `main` only | Nothing | Links cannot point at a stable page; coordinators must rebuild (changes the decided option B). |

## To decide

Choose an option (A proposed). A, B and C relax the template's read-only workflow contract for one named job; D changes option B. Reply in the session or on F-096.

## Decision

2026-11-25, the owner (relayed by the coordinator session): **option A**. One separate publishing workflow, run on push to `main` only and never on PRs, with a concurrency group, fast-forwarding `refs/heads/backlog-views` only and never forcing; `check-template` allows exactly that job and keeps every other workflow read-only. Implemented in F-096-T03 (`core/.github/workflows/backlog-views.yml`, `work-items publish`).

## Pin bumps (B-153, 2026-12-10)

The template check accepts a new 40-character commit for an action the publisher already uses, so a pin bump needs no fresh security review; any other change still does. The check cannot tell a release commit from one that exists only in a fork of the action's repository, which GitHub would also run. So whoever lands a pin bump in this workflow confirms the new commit is the commit of the named release tag, with `gh api repos/<owner>/<action>/git/ref/tags/<tag>`, and says so in the PR. Checked for #459: `actions/setup-node` v7.2.0 is 8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce.
