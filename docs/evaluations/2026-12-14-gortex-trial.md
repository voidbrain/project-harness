# gortex on NERV versus code:map and grep (F-144-T01), 2026-12-14

**Question.** Does gortex (https://gortex.dev, a code graph served to agents over MCP and a CLI) give agents the same answers on 𖣂 NERV for fewer tokens than `code:map` line ranges and grep, and what does it store and send? (Owner, 2026-12-12: "yes" to evaluating it; the owner prefers fewer tokens.)

**Setup.** gortex v0.64.13 (`d98824b`, Apache-2.0), the release tarball `gortex_darwin_arm64.tar.gz` from github.com/zzet/gortex, its SHA-256 checked against the release's `checksums.txt`. Installed sandboxed: unpacked into a scratch folder, run with `HOME`, `XDG_CONFIG_HOME`, `XDG_CACHE_HOME` and `XDG_DATA_HOME` pointed into that folder and `GORTEX_TELEMETRY=0 DO_NOT_TRACK=1`. The install script (`get.gortex.dev`) was read and not run: it would install through Homebrew when present, write `~/.local/bin/gortex` and append a PATH block to `~/.zshrc`; `gortex install`/`init` would write agent configs (`.mcp.json`, CLAUDE.md, hooks). Indexed a `git archive` snapshot of NERV `origin/main` `0ae43c414` (3,628 files) with `gortex daemon start --detach --backend-path <scratch>/store.sqlite` and `gortex track`; queried with `gortex query …` and `gortex node`, the CLI forms of its MCP tools. Afterwards: daemon stopped, nothing under the real `~/.gortex`, `~/.cache/gortex`, `~/.local/bin` or `~/.zshrc`. Tokens are estimated as output bytes / 4 (what the agent would read); time is wall clock on the owner's Mac, warm.

| Task (NERV `src/config.ts`) | Baseline: what the agent runs | Baseline bytes | gortex command | gortex bytes | Answer quality |
|---|---|---|---|---|---|
| 1. Who calls `readConfig` | `grep -rn "readConfig(" src web/src` (no tests) | 15,088 (176 lines, 35 files) | `query callers …::readConfig --depth 1` | 7,883 (89 functions, 26 files) | gortex misses 9 of 35 files, plain top-level callers included (`service.ts` `stopRunning`, `tools-regrant.ts` `regrantChangedTools`); `query usages` also misses 8. Grep complete |
| 2. What a change to `validateTimeZone` touches | `grep -rln validateTimeZone src web/src test` | 29 (2 files) | `query dependents …::validateTimeZone` | 8,876 (transitive, depth 3) | Both right; gortex gives the transitive blast radius (every `readConfig` caller), grep the direct users. Different questions; the transitive list is the one grep cannot give, but it inherits task 1's misses |
| 3. Read `rotateCredential` | `code:map src/config.ts`, then `sed -n 373,388p` | 2,355 (1,658 + 697) | `node …::rotateCredential` | 1,220 (JSON, with neighbouring lines) | Same source |
| 4. Uses of `DEFAULT_CHANNEL_FRESH_SECONDS` | `grep -rn` | 407 (5 lines) | `query usages …` | 239 (3 entries) | gortex names `runtime.ts` only as a file, no line; grep gives the lines |
| 5. What `ownerLanguage` calls | `sed -n 142,147p` | 361 | `query calls … --depth 1` | 154 | Same |

Time per query: baseline 0.07–0.22 s, gortex 0.12–0.46 s. One-off costs: a 329 MB binary, 104 s to index NERV, a 474 MB store (408 MB SQLite plus WAL) and a 110 MB resident daemon that must run for every query.

**What it stores and sends.** The graph is a local SQLite store (`~/.gortex/store/store.sqlite` by default); config under `~/.gortex`, logs under `~/.cache/gortex`. Telemetry is off by default and has no built-in endpoint (`gortex telemetry status`: "nothing is transmitted"); the daemon opened no network socket during the trial (`lsof`) and its log names no download. Network use is opt-in: embeddings (`--embeddings`, an 87 MB model download or an embedding API), LLM features (`review --use-llm`, `wiki --enhance`), Gortex Cloud (uploads source) and `prs`/`review --post` (GitHub).

## Reading

On these five tasks gortex reads 2 to 3 times fewer bytes where it answers the same question (tasks 3 to 5, a few hundred bytes each, so a few hundred tokens a session), not the 3–50× the site claims. Where the saving is largest (task 1, half the bytes) the answer is incomplete: a quarter of the calling files are missing, and an agent trusting it would miss callers when changing a signature. Its one new capability, the transitive blast radius (task 2), rests on the same incomplete call graph. Against that: a resident 110 MB daemon, a 474 MB store per repository, a 104 s index per clone and worktree, and an installer and `init` that edit the shell profile and agent configs. `code:map` plus grep stay complete, need nothing running and already give line ranges.

**Recommendation: do not adopt now.** Keep `code:map` and grep. Look again if a later gortex release resolves the call graph completely on TypeScript (re-run task 1: 35 of 35 files); the owner may decide otherwise. Not adopted, so nothing is installed and no follow-up step is opened.

The decision is the owner's: F-144-T02.
