# Cheap Pop — issue plan

Generated from `tools/issues_src.py`; edit that file, not this one. IDs (`CH-xxx`) are temporary and get mapped to real issue numbers when the issues are created. See [README](README.md) for conventions and [dependencies](dependencies.md) for diagrams.

| Milestone | Issues |
|---|---|
| M0 · Foundations | 7 |
| M1 · Thin end-to-end (GeoSports) | 15 |
| M2 · Every game, visible | 16 |
| M3 · Scoring and stats engine | 10 |
| M4 · Core screens | 27 |
| M5 · Ingest done properly | 6 |
| M6 · Fun features | 27 |
| M7 · UX review | 22 |
| M8 · Year in review and later | 28 |

## M0 · Foundations

Workspace, tooling, CI, app scaffold, deploy pipeline, repo hygiene.

### CH-001 — Epic: Foundations

**Labels:** `type:epic`
**Sub-issues:** CH-002, CH-003, CH-006, CH-007, CH-008, CH-009

Workspace, tooling, CI, app scaffold, deploy pipeline, repo hygiene. Parent of this milestone's issues (sub-issues).

**Done when:**
- [ ] All sub-issues closed

### CH-002 — Set up pnpm workspace and repo layout

**Labels:** `area:infra`, `type:chore`
**Epic:** CH-001
**Blocks:** CH-003, CH-006, CH-008, CH-011, CH-016

Create the monorepo skeleton: `apps/web`, `apps/ingest`, `packages/{core,schema,games,stats}`, `data/`, `scripts/`. Shared `tsconfig` base, Node version pin, and `.gitignore` entries for private files (exports, `*.sqlite`, `aliases.yaml`, `.env*`).

**Done when:**
- [ ] `pnpm install` and `pnpm -r build` succeed on a clean clone
- [ ] Folder layout matches docs/research/04
- [ ] Private-file patterns in `.gitignore`

**Refs:** [04-architecture-and-stack.md](../research/04-architecture-and-stack.md), [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-003 — Tooling and CI: lint, format, boundaries, tests

**Labels:** `area:infra`, `type:chore`
**Epic:** CH-001
**Blocked by:** CH-002 (Set up pnpm workspace and repo layout)
**Blocks:** CH-007, CH-013, CH-016, CH-021, CH-049

Oxlint + Prettier with import rules enforcing `core ← schema ← games ← stats ← apps`; workspace-wide vitest with snapshot support; GitHub Actions workflow (standard runners) running typecheck, lint and tests on every push and PR.

**Done when:**
- [ ] `pnpm lint` and `pnpm test` run across the workspace
- [ ] An import that breaks the direction fails lint
- [ ] Example snapshot test committed
- [ ] CI fails on lint, type or test errors

**Refs:** [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

### CH-006 — Scaffold Next.js static-export app with shadcn

**Labels:** `area:web`, `type:chore`
**Epic:** CH-001
**Blocked by:** CH-002 (Set up pnpm workspace and repo layout)
**Blocks:** CH-007, CH-023, CH-048

`apps/web` with `output: 'export'`, `basePath: '/cheap-pop'`, `images.unoptimized`, Tailwind, shadcn/ui init, Recharts installed, `next-themes` stub. No data imported at build time.

**Done when:**
- [ ] `next build` writes static files to `out/`
- [ ] Placeholder page renders locally under the base path

**Refs:** [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

### CH-007 — Deploy workflow to GitHub Pages

**Labels:** `area:infra`, `type:feature`
**Epic:** CH-001
**Blocked by:** CH-003 (Tooling and CI: lint, format, boundaries, tests), CH-006 (Scaffold Next.js static-export app with shadcn)
**Blocks:** CH-009, CH-025

Workflow on push to `main`: build web, copy `data/` into `out/data/`, `upload-pages-artifact`, `deploy-pages`. Pages source set to GitHub Actions.

**Done when:**
- [ ] Placeholder page live at the project URL
- [ ] Data-only pushes republish without code changes
- [ ] Deploy only runs after CI passes

**Refs:** [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

### CH-008 — Repo hygiene, ADRs and ADR-001

**Labels:** `area:docs`, `type:chore`
**Epic:** CH-001
**Blocked by:** CH-002 (Set up pnpm workspace and repo layout)
**Blocks:** CH-009, CH-040, CH-070, CH-068, CH-072

Issue templates (feature, bug, decision, new game, discover), PR template, label set (area/type), `CONTRIBUTING.md`, `docs/adr/` with a template, and ADR-001 recording the foundational decisions already made (free hosting, privacy rules, data/app separation, stack, mobile first, colorblind-friendly design).

**Done when:**
- [ ] Templates appear when opening a new issue
- [ ] Labels created
- [ ] ADR template in `docs/adr/000-template.md`
- [ ] ADR-001 merged, linking to docs/research

**Refs:** [01-overview-and-requirements.md](../research/01-overview-and-requirements.md), [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

### CH-009 — README: quick start and development

**Labels:** `area:docs`, `type:chore`
**Epic:** CH-001
**Blocked by:** CH-007 (Deploy workflow to GitHub Pages), CH-008 (Repo hygiene, ADRs and ADR-001)
**Blocks:** CH-092

Replace the planning-stage root `README.md` with one that matches the scaffolded repo: prerequisites (Node and pnpm versions), install, the everyday commands (dev server, build, lint, test), the workspace layout, a CI status badge, the live site link, and pointers to `CONTRIBUTING.md` and `docs/`. Drop the "no code yet" status note.

**Done when:**
- [ ] A clean clone can be running locally by following the README alone
- [ ] Every command shown has been run and works
- [ ] CI badge and live site link resolve
- [ ] Layout section matches the real folders

**Refs:** [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

## M1 · Thin end-to-end (GeoSports)

One game all the way from export to a live page, with privacy guardrails in place before any real data is published.

### CH-010 — Epic: Thin end-to-end (GeoSports)

**Labels:** `type:epic`
**Sub-issues:** CH-011, CH-013, CH-014, CH-015, CH-016, CH-018, CH-019, CH-020, CH-021, CH-022, CH-023, CH-093, CH-025, CH-094

One game all the way from export to a live page, with privacy guardrails in place before any real data is published. Parent of this milestone's issues (sub-issues).

**Done when:**
- [ ] All sub-issues closed

### CH-011 — Core types and published data contract

**Labels:** `area:core`, `type:feature`
**Epic:** CH-010
**Blocked by:** CH-002 (Set up pnpm workspace and repo layout)
**Blocks:** CH-013, CH-018, CH-020, CH-023

`packages/core`: types for `Result` (incl. `rounds: {value?, max?, tier?}[]`, `meta`), `ChatDay`, `Context`, and `define*` helper signatures. `packages/schema`: strict zod schemas for `manifest.json`, `results/<year>.json`, `chat-stats.json` with `schemaVersion`; unknown fields rejected (the publish whitelist).

**Done when:**
- [ ] Types and schemas exported with TSDoc
- [ ] An extra field fails validation in a test
- [ ] Schema version constant
- [ ] Unit tests for helpers

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md), [07-game-catalog.md](../research/07-game-catalog.md)

### CH-013 — games: defineGame, registry and puzzle identity

**Labels:** `area:games`, `type:feature`
**Epic:** CH-010
**Blocked by:** CH-011 (Core types and published data contract), CH-003 (Tooling and CI: lint, format, boundaries, tests)
**Blocks:** CH-014, CH-015, CH-070

`defineGame` and `GameDef`; explicit registry with a test that every game folder is registered; puzzle identity as `numbered` (epoch) or `dated` (year inferred from message time, New Year edge cases); family helper mechanism (`_families/`).

**Done when:**
- [ ] Registry completeness test
- [ ] Dated-puzzle year inference tested across Dec 31 / Jan 1
- [ ] Family helper pattern documented

**Refs:** [04-architecture-and-stack.md](../research/04-architecture-and-stack.md), [07-game-catalog.md](../research/07-game-catalog.md)

### CH-014 — Parsing utilities: normalization, dates, keycaps

**Labels:** `area:games`, `type:feature`
**Epic:** CH-010
**Blocked by:** CH-013 (games: defineGame, registry and puzzle identity)
**Blocks:** CH-015, CH-063, CH-062, CH-061, CH-066, CH-067

Shared helpers: whitespace and emoji normalization (strip U+FE0F, base code points), the five date shapes seen in samples, keycap digit decoding, high-contrast emoji equivalence.

**Done when:**
- [ ] Unit tests cover every date shape and emoji variant in docs/research/07
- [ ] Keycap multi-digit decoding tested

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md)

### CH-015 — GeoGames family helper and GeoSports

**Labels:** `area:games`, `type:feature`
**Epic:** CH-010
**Blocked by:** CH-013 (games: defineGame, registry and puzzle identity), CH-014 (Parsing utilities: normalization, dates, keycaps)
**Blocks:** CH-019, CH-059

First game. Family parser for `<Name> · <date>` / `<score> / 1,000` / 5 round emojis / domain; GeoSports config (🏆 theme tier). Points provisional (score ÷ 10) until CH-040.

**Done when:**
- [ ] Real samples added as fixtures (anonymized), including edge cases
- [ ] `defineGame` with puzzle identity, direction, points mapping, perfect and botch rules
- [ ] Parser fills shared fields (`solved`, `perfect`, `rounds`, `attempts`/`timeSec` where relevant) and typed `meta`
- [ ] Snapshot tests pass; catalog entry in docs/research/07 updated

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md)

### CH-016 — ingest: export reader and local SQLite store

**Labels:** `area:ingest`, `type:feature`
**Epic:** CH-010
**Blocked by:** CH-002 (Set up pnpm workspace and repo layout), CH-003 (Tooling and CI: lint, format, boundaries, tests)
**Blocks:** CH-018, CH-027

Read an export `.txt` (date format detected per file, multiline messages, `<Media omitted>`, system lines; candidate `whatsapp-chat-parser`, check maintenance first) and store it at `~/.cheap-pop/raw.sqlite` (outside the repo): `messages` and `imports` tables, append-only, initial dedupe key.

**Done when:**
- [ ] Parses anonymized fixture exports in two locales
- [ ] Multiline and media lines handled
- [ ] Re-importing the same export adds nothing
- [ ] Store path configurable and never inside the repo

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-018 — ingest: aliases, player IDs and anonymous names

**Labels:** `area:ingest`, `type:feature`
**Epic:** CH-010
**Blocked by:** CH-011 (Core types and published data contract), CH-016 (ingest: export reader and local SQLite store)
**Blocks:** CH-019, CH-021, CH-027, CH-030

Load and validate `aliases.yaml`: permanent random player IDs, sender lists, manual merges only, random unique cute names for unknown senders (persisted), hard error when a sender appears under two players.

**Done when:**
- [ ] Unknown sender gets a stable cute name across runs
- [ ] Duplicate sender mapping fails with a clear error
- [ ] IDs never derived from numbers or names

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-019 — ingest: parse pipeline

**Labels:** `area:ingest`, `type:feature`
**Epic:** CH-010
**Blocked by:** CH-015 (GeoGames family helper and GeoSports), CH-018 (ingest: aliases, player IDs and anonymous names)
**Blocks:** CH-020, CH-039, CH-029, CH-031, CH-033

Re-parse every stored message with every registered game parser; each parser claims spans so one message can yield several results; overlapping claims flagged.

**Done when:**
- [ ] Multi-game message fixture yields multiple results
- [ ] Commentary before, after, between and directly under shares is never claimed as part of a share
- [ ] Score-like commentary ("3/6 is embarrassing", "🟩🟩 lol") produces no results; detection uses each game's strong anchors only
- [ ] Full rebuild from the store is deterministic

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md), [07-game-catalog.md](../research/07-game-catalog.md)

### CH-020 — ingest: write data/ files

**Labels:** `area:ingest`, `type:feature`
**Epic:** CH-010
**Blocked by:** CH-011 (Core types and published data contract), CH-019 (ingest: parse pipeline)
**Blocks:** CH-022, CH-030, CH-031

Produce `data/manifest.json`, `data/results/<year>.json`, `data/chat-stats.json` validated against the schema; keyed by player ID.

**Done when:**
- [ ] Output validates against `packages/schema`
- [ ] Re-running with no new messages produces identical files

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-021 — Leak check (local and CI)

**Labels:** `area:ingest`, `area:infra`, `type:feature`
**Epic:** CH-010
**Blocked by:** CH-018 (ingest: aliases, player IDs and anonymous names), CH-003 (Tooling and CI: lint, format, boundaries, tests)
**Blocks:** CH-022

Scan everything to be published, plus test fixtures, for phone-number patterns and every real name/sender in `aliases.yaml` (locally); CI runs the pattern scan over `data/` and fixtures.

**Done when:**
- [ ] Seeded leak in a test fixture fails CI
- [ ] Local run aborts publishing on a match
- [ ] No hashed identifiers allowed

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-022 — ingest: CLI command and publish flow

**Labels:** `area:ingest`, `type:feature`
**Epic:** CH-010
**Blocked by:** CH-020 (ingest: write data/ files), CH-021 (Leak check (local and CI))
**Blocks:** CH-025, CH-093, CH-088

`pnpm ingest <export> [--dry-run] [--yes]`: import, rebuild, validate, leak check, summary (new messages, results per game, new players), then commit and push `data/` only after confirmation.

**Done when:**
- [ ] `--dry-run` stops before committing
- [ ] Only `data/` is ever staged
- [ ] Summary printed

**Refs:** [01-overview-and-requirements.md](../research/01-overview-and-requirements.md), [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-023 — web: data client and first GeoSports page

**Labels:** `area:web`, `type:feature`
**Epic:** CH-010
**Blocked by:** CH-011 (Core types and published data contract), CH-006 (Scaffold Next.js static-export app with shadcn)
**Blocks:** CH-025, CH-051, CH-099

Data client: fetch `data/*.json` at runtime, validate with the shared schema, readable error on `schemaVersion` mismatch, cache per session; the only place the app touches data. Plus a bare-bones page listing recent GeoSports results and a simple raw-score leaderboard (replaced by the real Home in M4).

**Done when:**
- [ ] Client unit-tested with fixture data
- [ ] Mismatch renders a readable error
- [ ] No data imported at build time
- [ ] Page renders from `data/` locally and on Pages, and works on a phone

**Refs:** [04-architecture-and-stack.md](../research/04-architecture-and-stack.md), [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-025 — First real data publish

**Labels:** `area:ingest`, `type:chore`
**Epic:** CH-010
**Blocked by:** CH-022 (ingest: CLI command and publish flow), CH-023 (web: data client and first GeoSports page), CH-007 (Deploy workflow to GitHub Pages), CH-093 (Data files named by kind and year)
**Blocks:** CH-094, CH-092, CH-099, CH-097, CH-095, CH-069

Milestone gate: run ingest on the real export, review the summary and leak check, push `data/`, confirm the live page. Friends' consent for nicknames confirmed first.

**Done when:**
- [ ] Live site shows real GeoSports data
- [ ] Leak check clean
- [ ] No raw text, numbers or real names in the repo

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md), [06-open-questions.md](../research/06-open-questions.md)

### CH-093 — Data files named by kind and year

**Labels:** `area:core`, `area:ingest`, `area:web`, `type:feature`
**Epic:** CH-010
**Blocked by:** CH-022 (ingest: CLI command and publish flow)
**Blocks:** CH-025

Before the first publish, flatten `data/` and name every file for what it holds: `manifest.json`, `game-results-<year>.json`, `chat-stats-<year>.json` (chat stats split by year like results). Each file carries `kind` (`manifest`, `game-results`, `chat-stats`) and, for yearly files, `year`; validation rejects a file whose `kind` or `year` does not match its name. The manifest lists `gameResultYears` and `chatStatsYears`. `schemaVersion` stays 1 (never published). Update core types, schemas, the web data client, sample data, the ingest builder and the docs.

**Done when:**
- [ ] `data/` holds only `manifest.json`, `game-results-<year>.json` and `chat-stats-<year>.json`
- [ ] Every file's `kind` and `year` match its name, checked by validation
- [ ] Chat stats split by year and fetched by date range like results
- [ ] A date range across New Year reads both years' files

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md), [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

### CH-094 — Pre-release fixes from the M1 review

**Labels:** `area:ingest`, `area:web`, `area:docs`, `type:chore`
**Epic:** CH-010
**Blocked by:** CH-025 (First real data publish)

Fixes from the review of everything built in M1, before tagging v0.1.0. (1) `pnpm ingest` refuses to start when `main` is ahead of origin, so it never pushes unrelated local commits, and a failed push is reported with what to do instead of a stack trace. (2) `pnpm check` runs the leak check, as CI does. (3) README status and stale research docs and ADR-001 updated to what M1 built. (4) Recent results on phones keeps player names readable at 320-414px. (5) Android system lines that contain a colon ("changed the subject from ... to ...: ...") are not read as messages from a made-up sender. (6) A leaderboard day is a calendar day in `America/Los_Angeles`, one fixed zone set in `@cheap-pop/core`: results go on their puzzle's date, chat on the Pacific date it was sent, so re-runs no longer depend on the laptop's zone. `--tz` only reads export timestamps. Record known game reset times in the game catalog. (7) Merges are resolved once, at ingest: remove the web's second resolve; delete the core example test. Review findings that can wait are added to the M2 plan.

**Done when:**
- [ ] `pnpm ingest` refuses when `main` is ahead of origin, and reports a failed push clearly
- [ ] `pnpm check` includes the leak check
- [ ] README and docs describe M1 as built
- [ ] Recent results shows player names at 320px
- [ ] A subject-change line with a colon creates no sender
- [ ] Chat days follow `America/Los_Angeles`, and a re-run with the laptop in another zone writes identical files
- [ ] The web no longer resolves merges itself
- [ ] Deferred review findings are in the M2 plan

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md), [04-architecture-and-stack.md](../research/04-architecture-and-stack.md), [07-game-catalog.md](../research/07-game-catalog.md)

## M2 · Every game, visible

A basic page for any game first, then the game checks, leak hardening and the unknown-score report, then one parser per known game, most-played first. Every pull request is checked on the page.

### CH-058 — Epic: Every game, visible

**Labels:** `type:epic`
**Sub-issues:** CH-099, CH-097, CH-095, CH-029, CH-070, CH-059, CH-063, CH-064, CH-062, CH-061, CH-066, CH-065, CH-067, CH-068, CH-069

A basic page for any game first, then the game checks, leak hardening and the unknown-score report, then one parser per known game, most-played first. Every pull request is checked on the page. Parent of this milestone's issues (sub-issues).

**Done when:**
- [ ] All sub-issues closed

### CH-099 — Basic page for any game

**Labels:** `area:web`, `type:feature`
**Epic:** CH-058
**Blocked by:** CH-023 (web: data client and first GeoSports page), CH-025 (First real data publish)
**Blocks:** CH-039, CH-055, CH-100, CH-059, CH-063, CH-062, CH-061, CH-066, CH-067, CH-102, CH-142, CH-101, CH-103

The page every game pull request is checked on. `/game?id=<id>` for any game in the manifest, through the data client: the game's leaderboard (players by average points, games played, best result as shared) and its latest results with each share's raw text. The home page lists the games with their result counts and links to each; the GeoSports board moves to its game page. Plain styling: CH-055 grows this into the full game screen instead of replacing it.

**Done when:**
- [ ] Check: `pnpm dev`, open the home page, see every game in the manifest listed with its result count, and open each one's page
- [ ] A game with no results shows an empty state; an unknown `?id=` shows a not-found message
- [ ] Works at 320 px and on desktop

**Refs:** [04-architecture-and-stack.md](../research/04-architecture-and-stack.md), [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-097 — Game definition checks before more games

**Labels:** `area:games`, `type:chore`
**Epic:** CH-058
**Blocked by:** CH-025 (First real data publish)
**Blocks:** CH-070

From the M1 review, before adding games. `resolvePuzzle` returns null instead of throwing for a puzzle number far in the future. The registry test runs each game through the published `gameSchema`, and `defineGame` stops duplicating those checks; points stay within 0-100. A date-shaped `puzzle` must equal the result's `date`. One GeoGames perfect rule, documented (today it depends on whether the rounds line was posted). The GeoGames score pattern accepts only what the game writes (`1,000` or up to three digits), and the domain line matches with or without `www.`. Accept the `UTC` zone. Reject a `mergedInto` target that is itself merged. Remove or deliberately keep the unused exports and `GameDef` fields (`better`, `achievements`, `points.v`).

**Done when:**
- [ ] Check: `pnpm test` fails when a game is given an invalid tag or a points mapping above 100, and passes again when it is fixed
- [ ] Each case above has a test

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md), [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md)

### CH-095 — Leak check hardening

**Labels:** `area:ingest`, `type:chore`
**Epic:** CH-058
**Blocked by:** CH-025 (First real data publish)
**Blocks:** CH-070

From the M1 review. Phone rule: normalize (NFKC) and accept non-ASCII separators (no-break spaces, U+2011, slashes). Name rules: join words with `[\s._-]+` and NFC-normalize names and text, so `mel-jones` and a decomposed `José` match. Read mentions from the export being ingested, not only `~/.cheap-pop/exports`. Scan every tracked text file (tests and docs too), not only data and fixtures, except files that are numbers by nature: the design mockups in `docs/design`, CSS and the lockfile. Accept the short `+1 555 0101` test form as fictional. Skip only a file named exactly `.gitkeep`. The repo scan skips `data/` files the build is about to replace, so a rename that makes an old name private can still publish. Either use `assertNoLeaks` in ingest or delete it.

**Done when:**
- [ ] Check: `pnpm leak-check` reports how many files it scanned (now including tests and docs) and passes; a seeded fake number with a no-break space in a test file makes it fail
- [ ] Each case above has a test

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-029 — Unknown-score report (Falls Count Anywhere)

**Labels:** `area:ingest`, `type:feature`
**Epic:** CH-058
**Blocked by:** CH-019 (ingest: parse pipeline)
**Blocks:** CH-070, CH-069

Leftover text that looks like a score (emoji grids, `#123`, `x/6`, `/ 1,000`, times) printed locally, grouped by first line with digits stripped, with counts and first/last seen. Its order sets the order of the parser issues: most-posted games first.

**Done when:**
- [ ] Check: run the report on the real export and see the unparsed games, most-posted first, with counts and first/last seen, and no names or chat text
- [ ] Report shows unparsed games from a fixture export
- [ ] Minimum-evidence threshold keeps score-like commentary out of the report
- [ ] Never published

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-070 — Scaffold command for new games

**Labels:** `area:games`, `type:chore`
**Epic:** CH-058
**Blocked by:** CH-013 (games: defineGame, registry and puzzle identity), CH-008 (Repo hygiene, ADRs and ADR-001), CH-097 (Game definition checks before more games), CH-095 (Leak check hardening), CH-029 (Unknown-score report (Falls Count Anywhere))
**Blocks:** CH-059, CH-063, CH-062, CH-061, CH-066, CH-067, CH-069, CH-102, CH-142, CH-101, CH-103

`pnpm new:game <id>` creates the folder, `defineGame` stub, test file and fixtures folder, and adds the registry line.

**Done when:**
- [ ] Check: `pnpm new:game example` creates a game that passes `pnpm check`, then delete it
- [ ] Documented in CONTRIBUTING

**Refs:** [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

### CH-059 — GeoHistory and GeoScreen

**Labels:** `area:games`, `type:feature`
**Epic:** CH-058
**Blocked by:** CH-015 (GeoGames family helper and GeoSports), CH-070 (Scaffold command for new games), CH-099 (Basic page for any game)

Two GeoGames family configs: GeoHistory (📜 theme tier, geohistory.gg) and GeoScreen (🎬 theme tier, geoscreen.gg).

**Done when:**
- [ ] Real samples added as fixtures (anonymized), including edge cases
- [ ] `defineGame` with puzzle identity, direction, points mapping, perfect and botch rules
- [ ] Parser fills shared fields (`solved`, `perfect`, `rounds`, `attempts`/`timeSec` where relevant) and typed `meta`
- [ ] Snapshot tests pass; catalog entry in docs/research/07 updated
- [ ] Check: `pbpaste | pnpm parse-share` reads a pasted share; `pnpm ingest <export> --dry-run` lists the game with its results across the whole history; `pnpm dev` shows the game's page with that history

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md)

### CH-063 — Britannica family helper and Tightrope

**Labels:** `area:games`, `type:feature`
**Epic:** CH-058
**Blocked by:** CH-014 (Parsing utilities: normalization, dates, keycaps), CH-070 (Scaffold command for new games), CH-099 (Basic page for any game)
**Blocks:** CH-064, CH-065, CH-083

Title/date/letter header handling; nine ✅/💔 rounds; total score with time decay.

**Done when:**
- [ ] Real samples added as fixtures (anonymized), including edge cases
- [ ] `defineGame` with puzzle identity, direction, points mapping, perfect and botch rules
- [ ] Parser fills shared fields (`solved`, `perfect`, `rounds`, `attempts`/`timeSec` where relevant) and typed `meta`
- [ ] Snapshot tests pass; catalog entry in docs/research/07 updated
- [ ] Check: `pbpaste | pnpm parse-share` reads a pasted share; `pnpm ingest <export> --dry-run` lists the game with its results across the whole history; `pnpm dev` shows the game's page with that history

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md)

### CH-064 — Revealed

**Labels:** `area:games`, `type:feature`
**Epic:** CH-058
**Blocked by:** CH-063 (Britannica family helper and Tightrope)
**Blocks:** CH-083

Result from the tagline with keycap digits (reveals, hints); lower is better; fail tagline.

**Done when:**
- [ ] Real samples added as fixtures (anonymized), including edge cases
- [ ] `defineGame` with puzzle identity, direction, points mapping, perfect and botch rules
- [ ] Parser fills shared fields (`solved`, `perfect`, `rounds`, `attempts`/`timeSec` where relevant) and typed `meta`
- [ ] Snapshot tests pass; catalog entry in docs/research/07 updated
- [ ] Check: `pbpaste | pnpm parse-share` reads a pasted share; `pnpm ingest <export> --dry-run` lists the game with its results across the whole history; `pnpm dev` shows the game's page with that history

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md)

### CH-062 — MapTap

**Labels:** `area:games`, `type:feature`
**Epic:** CH-058
**Blocked by:** CH-014 (Parsing utilities: normalization, dates, keycaps), CH-070 (Scaffold command for new games), CH-099 (Basic page for any game)

Final score plus five round scores; tolerate per-round emoji (old and new formats); `maptap-challenge` as a separate game if it appears.

**Done when:**
- [ ] Real samples added as fixtures (anonymized), including edge cases
- [ ] `defineGame` with puzzle identity, direction, points mapping, perfect and botch rules
- [ ] Parser fills shared fields (`solved`, `perfect`, `rounds`, `attempts`/`timeSec` where relevant) and typed `meta`
- [ ] Snapshot tests pass; catalog entry in docs/research/07 updated
- [ ] Check: `pbpaste | pnpm parse-share` reads a pasted share; `pnpm ingest <export> --dry-run` lists the game with its results across the whole history; `pnpm dev` shows the game's page with that history

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md)

### CH-061 — NYT family helper and Connections

**Labels:** `area:games`, `type:feature`
**Epic:** CH-058
**Blocked by:** CH-014 (Parsing utilities: normalization, dates, keycaps), CH-070 (Scaffold command for new games), CH-099 (Basic page for any game)
**Blocks:** CH-083

Derive mistakes, solved, attempts and group order from the grid; `meta.groupOrder` for purple-first.

**Done when:**
- [ ] Real samples added as fixtures (anonymized), including edge cases
- [ ] `defineGame` with puzzle identity, direction, points mapping, perfect and botch rules
- [ ] Parser fills shared fields (`solved`, `perfect`, `rounds`, `attempts`/`timeSec` where relevant) and typed `meta`
- [ ] Snapshot tests pass; catalog entry in docs/research/07 updated
- [ ] Check: `pbpaste | pnpm parse-share` reads a pasted share; `pnpm ingest <export> --dry-run` lists the game with its results across the whole history; `pnpm dev` shows the game's page with that history

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md)

### CH-066 — digit.party

**Labels:** `area:games`, `type:feature`
**Epic:** CH-058
**Blocked by:** CH-014 (Parsing utilities: normalization, dates, keycaps), CH-070 (Scaffold command for new games), CH-099 (Basic page for any game)

Numbered by day; raw points and percent of the daily max; points from percent.

**Done when:**
- [ ] Real samples added as fixtures (anonymized), including edge cases
- [ ] `defineGame` with puzzle identity, direction, points mapping, perfect and botch rules
- [ ] Parser fills shared fields (`solved`, `perfect`, `rounds`, `attempts`/`timeSec` where relevant) and typed `meta`
- [ ] Snapshot tests pass; catalog entry in docs/research/07 updated
- [ ] Check: `pbpaste | pnpm parse-share` reads a pasted share; `pnpm ingest <export> --dry-run` lists the game with its results across the whole history; `pnpm dev` shows the game's page with that history

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md)

### CH-065 — The Loop

**Labels:** `area:games`, `type:feature`
**Epic:** CH-058
**Blocked by:** CH-063 (Britannica family helper and Tightrope), CH-068 (Decision: game-specific constants)

Subject and date line, ✅ result, five circles (meaning from CH-068).

**Done when:**
- [ ] Real samples added as fixtures (anonymized), including edge cases
- [ ] `defineGame` with puzzle identity, direction, points mapping, perfect and botch rules
- [ ] Parser fills shared fields (`solved`, `perfect`, `rounds`, `attempts`/`timeSec` where relevant) and typed `meta`
- [ ] Snapshot tests pass; catalog entry in docs/research/07 updated
- [ ] Check: `pbpaste | pnpm parse-share` reads a pasted share; `pnpm ingest <export> --dry-run` lists the game with its results across the whole history; `pnpm dev` shows the game's page with that history

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md)

### CH-067 — Krillion

**Labels:** `area:games`, `type:feature`
**Epic:** CH-058
**Blocked by:** CH-014 (Parsing utilities: normalization, dates, keycaps), CH-070 (Scaffold command for new games), CH-099 (Basic page for any game)

Numbered; total out of 700; seven tier emojis stored raw until the mapping is confirmed.

**Done when:**
- [ ] Real samples added as fixtures (anonymized), including edge cases
- [ ] `defineGame` with puzzle identity, direction, points mapping, perfect and botch rules
- [ ] Parser fills shared fields (`solved`, `perfect`, `rounds`, `attempts`/`timeSec` where relevant) and typed `meta`
- [ ] Snapshot tests pass; catalog entry in docs/research/07 updated
- [ ] Check: `pbpaste | pnpm parse-share` reads a pasted share; `pnpm ingest <export> --dry-run` lists the game with its results across the whole history; `pnpm dev` shows the game's page with that history

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md)

### CH-068 — Decision: game-specific constants

**Labels:** `area:docs`, `type:decision`
**Epic:** CH-058
**Blocked by:** CH-008 (Repo hygiene, ADRs and ADR-001)
**Blocks:** CH-065

Confirm with the group: GeoGames tier bands, MapTap round emoji, Tightrope per-question max, The Loop circles, Krillion tier emoji and title emoji.

**Done when:**
- [ ] Answers recorded in docs/research/07
- [ ] Affected game issues updated

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md), [06-open-questions.md](../research/06-open-questions.md)

### CH-069 — Discover games from the full export

**Labels:** `area:games`, `type:discover`
**Epic:** CH-058
**Blocked by:** CH-025 (First real data publish), CH-029 (Unknown-score report (Falls Count Anywhere)), CH-070 (Scaffold command for new games)

Run ingest on the full real export, review the Falls Count Anywhere report, and plan a parser for each unparsed game: a new-game issue (template) with anonymized samples for a game the group plays often, or an item at the end of the plan for one it rarely plays. Repeat with the discover template after future exports.

**Done when:**
- [ ] Check: the unknown-score report on the real export shows nothing unexplained
- [ ] Each discovered game has a new-game issue or a plan item, with samples in the catalog
- [ ] Catalog updated with each new format

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md), [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

## M3 · Scoring and stats engine

Points that compare across games, head-to-head, core metrics, the Puzzler Rating and leaderboards, each shown on a growing Overall page.

### CH-036 — Epic: Scoring and stats engine

**Labels:** `type:epic`
**Sub-issues:** CH-040, CH-038, CH-039, CH-044, CH-107, CH-108, CH-042, CH-041, CH-043

Points that compare across games, head-to-head, core metrics, the Puzzler Rating and leaderboards, each shown on a growing Overall page. Parent of this milestone's issues (sub-issues).

**Done when:**
- [ ] All sub-issues closed

### CH-040 — Decision: points rules per game

**Labels:** `area:docs`, `type:decision`
**Epic:** CH-036
**Blocked by:** CH-008 (Repo hygiene, ADRs and ADR-001)
**Blocks:** CH-038

Every game has a provisional points rule from M2, mostly score ÷ max, and they do not compare: average points run from 88 (digit.party) to 42 (Krillion), so a player's overall points mostly reflect which games they play. Decide how to make a typical result worth about the same in every game (03's calibrated-then-frozen option: tune each rule against the history, then freeze and version it), how fails count, and confirm each game's perfect and botch rules. Hard mode and hints: Revealed's cost is the only case so far.

**Done when:**
- [ ] ADR merged, with each game's rule and its average points on the real history before and after
- [ ] Perfect and botch rules confirmed per game in the catalog

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [06-open-questions.md](../research/06-open-questions.md), [07-game-catalog.md](../research/07-game-catalog.md)

### CH-038 — Apply the points rules

**Labels:** `area:games`, `area:stats`, `type:feature`
**Epic:** CH-036
**Blocked by:** CH-040 (Decision: points rules per game)
**Blocks:** CH-107, CH-055

Each game's `points` rule as CH-040 decided, with its version raised, so ingest recomputes the history; each game's points version published in the manifest.

**Done when:**
- [ ] Check: after `pnpm ingest <export> --dry-run`, the games' average points on `pnpm dev` match the ADR's table
- [ ] Each game's points version is in `data/manifest.json`

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [07-game-catalog.md](../research/07-game-catalog.md)

### CH-039 — Same-day head-to-head

**Labels:** `area:stats`, `area:web`, `type:feature`
**Epic:** CH-036
**Blocked by:** CH-019 (ingest: parse pipeline), CH-099 (Basic page for any game)
**Blocks:** CH-044, CH-053, CH-073, CH-075, CH-078, CH-090

The first code in `packages/stats`: plain functions over results, no plugin registries until something needs them (badges, M6). Matchups between players who played the same game and puzzle: a point for every friend you beat, ties shared. 72–85% of game-days have two or more players (The Loop: 19%). Starts the Overall page (`/overall`, linked from the home page): a head-to-head table, all time.

**Done when:**
- [ ] Check: `pnpm dev`, open the Overall page, and see each pair's wins, losses and ties, which add up for a hand-checked puzzle
- [ ] Single-player game-days produce no matchups

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-044 — Core metrics

**Labels:** `area:stats`, `area:web`, `type:feature`
**Epic:** CH-036
**Blocked by:** CH-039 (Same-day head-to-head)
**Blocks:** CH-108, CH-041, CH-043, CH-045, CH-046, CH-080, CH-081, CH-082, CH-085, CH-091

Per player, overall and per game: games played, active days, solve %, average points, head-to-head wins, current and longest streak. (When anyone posted is never published, so first to post and time after reset are left to the local script, CH-091.)

**Done when:**
- [ ] Check: the Overall page shows each player's metrics, and a streak matches a hand count on the data
- [ ] Each metric has tests

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md)

### CH-107 — Points out of the best possible

**Labels:** `area:games`, `type:feature`
**Epic:** CH-036
**Blocked by:** CH-038 (Apply the points rules)
**Blocks:** CH-108, CH-042, CH-041

Each game's points as ADR-004 decided: the score ÷ the best possible (Connections' correct guesses ÷ guesses, The Loop's circles left of 5, Revealed's (16 − cost) ÷ 16), points version 3, and a botch is a fail or under 40 points in every game. The catalog (07) records each game's rule.

**Done when:**
- [ ] Check: after `pnpm ingest <export> --dry-run`, each game's average points and botches match ADR-004's table
- [ ] Every game is on points version 3 in `data/manifest.json`

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [07-game-catalog.md](../research/07-game-catalog.md)

### CH-108 — Total points on the Overall page

**Labels:** `area:stats`, `area:web`, `type:feature`
**Epic:** CH-036
**Blocked by:** CH-107 (Points out of the best possible), CH-044 (Core metrics)
**Blocks:** CH-109

A day is the game and each puzzle a scoring play (ADR-004): the Players table shows each player's total points instead of their average.

**Done when:**
- [ ] Check: `pnpm dev`, open the Overall page, and see each player's total points, matching ADR-004's totals after CH-107

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-042 — Decision: Puzzler Rating constants

**Labels:** `area:docs`, `type:decision`
**Epic:** CH-036
**Blocked by:** CH-107 (Points out of the best possible)
**Blocks:** CH-041

In the spirit of passer rating (ADR-004): the rating says you are a good puzzler, not that you have the most points. Solve %, points per result and perfect % push it up and botch % pulls it down, from totals over any span, so it can be high on few results. Work out each component's offset and multiplier on the real data, with points out of the best possible (CH-107), so a typical player scores about 1.0 per component. Decide whether the points component is schedule-adjusted: on a given day the puzzle explains 45–70% of the spread in scores, and a least-squares fit of player skill plus puzzle difficulty (Massey, as in the BCS computer rankings; golf's adjusted strokes gained) moves weekly averages by up to 4.5 points ([ADR-003](https://github.com/yancymatherne/cheap-pop/blob/main/docs/adr/003-calibrated-points.md) has the measurements).

**Done when:**
- [ ] ADR merged with worked examples from the real data: each player's rating and its components over all time and one week

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [06-open-questions.md](../research/06-open-questions.md)

### CH-041 — Puzzler Rating

**Labels:** `area:stats`, `area:web`, `type:feature`
**Epic:** CH-036
**Blocked by:** CH-107 (Points out of the best possible), CH-042 (Decision: Puzzler Rating constants), CH-044 (Core metrics)
**Blocks:** CH-043, CH-053

Passer-rating style from totals over any span, as CH-042 decided: each component clamped 0–2.375; (sum ÷ 6) × 100. Shown on the Overall page.

**Done when:**
- [ ] Check: the Overall page shows each player's rating, matching the ADR's worked example
- [ ] Same function works for day, week, month, year, all time
- [ ] Perfect inputs yield 158.3
- [ ] Constants versioned

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md)

### CH-043 — Leaderboards

**Labels:** `area:stats`, `area:web`, `type:feature`
**Epic:** CH-036
**Blocked by:** CH-041 (Puzzler Rating), CH-044 (Core metrics)
**Blocks:** CH-052, CH-088

Any metric by calendar period (day, week, month, all time), bucketed by puzzle date, with each player's number of results and the change from the previous period. A week runs Monday to Sunday, keyed by its Monday and labelled by date range ("Dec 28 – Jan 3"), never by ISO week number. No minimum to qualify (ADR-005): with five players, everyone is ranked, and a minimum can come later if small samples become a problem.

**Done when:**
- [ ] Check: on the Overall page, switch between week, month and all time and see the boards change, each player with their number of results
- [ ] The basic game page (CH-099) ranks with it
- [ ] Tied players share a rank
- [ ] A week spanning New Year (Dec 28 – Jan 3) is one week with one winner

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [06-open-questions.md](../research/06-open-questions.md)

## M4 · Core screens

Theme, accessibility, avatars, app shell, Home, Player, Game, The Card.

### CH-047 — Epic: Core screens

**Labels:** `type:epic`
**Sub-issues:** CH-110, CH-112, CH-048, CH-100, CH-050, CH-051, CH-052, CH-054, CH-111, CH-053, CH-055, CH-118, CH-056, CH-119, CH-120, CH-121, CH-122, CH-123, CH-124, CH-125, CH-126, CH-049, CH-057, CH-114, CH-092, CH-127

Theme, accessibility, avatars, app shell, Home, Player, Game, The Card. Parent of this milestone's issues (sub-issues).

**Done when:**
- [ ] All sub-issues closed

### CH-110 — One way to handle dates

**Labels:** `area:core`, `type:chore`
**Epic:** CH-047
**Blocks:** CH-112

Seven files do date arithmetic or formatting their own way, each careful to treat a puzzle date as UTC midnight: puzzle numbers (games), streaks and periods (stats), day labels (web), and message times, the store and the parse pipeline (ingest). Before M4's screens add more, pick one approach and move them all to it. Temporal is first to check: `Temporal.PlainDate` is a date with no time zone, exactly what a puzzle date is, and Node 26 has it; check whether the browsers the group uses (Safari on iPhone included) ship it, else weigh a polyfill against date-fns. An ADR if the choice needs explaining.

**Done when:**
- [ ] The chosen approach is used in every file that handles dates, and none does its own UTC arithmetic
- [ ] Check: `pnpm check` passes and a dry-run ingest's data is unchanged
- [ ] Check: the Overall page's periods and the game pages' dates read as before on Safari

**Refs:** [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

### CH-112 — Read one export format

**Labels:** `area:ingest`, `type:chore`
**Epic:** CH-047
**Blocked by:** CH-110 (One way to handle dates)

One person exports the chat, from an Android phone in US format: every message line starts `12/7/26, 6:05 PM - ` with a narrow no-break space before AM/PM. The reader handles any phone instead: Android and iOS layouts, day-first or month-first dates detected from the whole file, and 12- or 24-hour clocks, which is most of `read.ts`. Read the one format with one plain regex with named groups, straight into Temporal; a line that doesn't match continues the previous message. No date-order detection and no `--order` flag: another phone's format means changing the pattern. Drop iOS support and its fixture. Standard JavaScript has no format-string parser, and a parsing library would be a second date library beside Temporal (ADR-006) for one call.

**Done when:**
- [ ] Check: `pnpm ingest <export> --dry-run` on the real export reports `data/ changes  none`
- [ ] An export in another format stops ingest with a clear error instead of misreading dates
- [ ] `detectDateOrder` and the iOS layout are gone

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-048 — Theme tokens, player colors and dark mode

**Labels:** `area:web`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-006 (Scaffold Next.js static-export app with shadcn)
**Blocks:** CH-049, CH-050, CH-051, CH-054, CH-113

Okabe–Ito-based player palette (light/dark) with avatar ink; the Overall page's ▲/▼ blue and orange become tokens; System/Light/Dark via next-themes without flash. The player's color from the manifest is the only color for anything drawn per player (avatars, dots, chart series); default chart palettes (Recharts, shadcn `--chart-*`) are never used. Decide how dark mode gets each player's brighter shade: a mapping in the site, or publishing a color slot instead of a hex.

**Done when:**
- [ ] Check: `pnpm dev`, switch the OS between light and dark and see the Overall page follow with no flash on reload, each player in their manifest color
- [ ] Tokens match docs/design/README
- [ ] No red/green semantics anywhere
- [ ] Theme follows the OS by default
- [ ] Player colors come from the manifest everywhere; no default chart palette is used

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-049 — Colorblind-friendly toggle and palette check

**Labels:** `area:web`, `area:infra`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-048 (Theme tokens, player colors and dark mode), CH-003 (Tooling and CI: lint, format, boundaries, tests)

Toggle (saved per device) swapping Cheap Pop's own colors to the safest palette and adding patterns; never changes game colors. Automated distinguishability check (protan/deutan first) in CI.

**Done when:**
- [ ] Check: `pnpm dev`, turn the toggle on, reload, and see it still on with patterns added
- [ ] Toggle persists
- [ ] CI fails on a palette that breaks distinguishability

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-050 — Avatar component with champion belt

**Labels:** `area:web`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-048 (Theme tokens, player colors and dark mode)
**Blocks:** CH-052, CH-053, CH-056, CH-074, CH-078

Initials from nickname (override supported), player color, sizes 20–64 px, champion belt overlay that simplifies at small sizes, accessible name.

**Done when:**
- [ ] Check: `pnpm dev`, see each player's avatar at 20 and 64 px with the champion's belt, beside the Avatar mockup
- [ ] Matches the mockups at every size
- [ ] Screen readers announce the champion

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-051 — App shell, navigation and routing

**Labels:** `area:web`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-023 (web: data client and first GeoSports page), CH-048 (Theme tokens, player colors and dark mode)
**Blocks:** CH-052, CH-114, CH-053, CH-055, CH-056, CH-074, CH-078, CH-079, CH-080, CH-081, CH-090

Bottom nav (Boards, Card, Players; Map joins with the map in M7), query-slug routes (`/player?p=`, `/game?id=`), slug redirects, `404.html` fallback, desktop layout.

**Done when:**
- [ ] Check: `pnpm dev`, move between Boards, Card and Players with the bottom nav at 360 px and open an old slug
- [ ] Old slugs land on the right page
- [ ] Usable at 360 px and 1440 px

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

### CH-052 — Home / Boards screen

**Labels:** `area:web`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-043 (Leaderboards), CH-050 (Avatar component with champion belt), CH-051 (App shell, navigation and routing)
**Blocks:** CH-118, CH-111, CH-057, CH-116, CH-077, CH-082, CH-086

Today card, period tabs (Day, Week, Month, All: M3 built all but Day), category chips, leaderboard with each player's number of results and moves since the period before (no minimum to qualify, ADR-005), latest results feed, and when the data was last updated, in the visitor's own date. Home takes over the Overall page's tables, and `/overall` redirects to it. The mockup's badges wait for M6.

**Done when:**
- [ ] Check: `pnpm dev`, open Home beside the Home mockup, switch period and category, and open `/overall`
- [ ] Matches the Home mockup
- [ ] Every category × period works, Day included
- [ ] `/overall` redirects to Home
- [ ] Leaderboard columns sort on click, ascending or descending, with the sorted column marked and the order kept per visit

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-118 — Shared sortable tables

**Labels:** `area:web`, `type:chore`
**Epic:** CH-047
**Blocked by:** CH-052 (Home / Boards screen), CH-055 (Game detail screen)

Home's leaderboard and the game page's each sort their own way: each reads and writes its choice to `sessionStorage` with its own fallback for bad JSON, each spells out "a new column starts best first, the same one again turns it around", and each draws a sortable heading with `aria-sort` and ▼/▲. One `useSessionState(key, initial)` hook, one `nextSort`, and one `SortHeader` serve both, and any later table. Nothing changes on screen, and the saved keys stay as they are, so a visit's choices survive.

**Done when:**
- [ ] Check: `pnpm dev`, sort Home's leaderboard and a game's, reload, and see both orders kept and marked as before
- [ ] `sessionStorage` appears only in the hook
- [ ] The hook and `nextSort` have tests

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-114 — Simpler player merges

**Labels:** `area:core`, `area:ingest`, `area:web`, `type:chore`
**Epic:** CH-047
**Blocked by:** CH-051 (App shell, navigation and routing)

Merging two players keeps the absorbed one as an entry with `mergedInto`, in `aliases.yaml` and the published manifest, so its senders and slugs still resolve to the survivor. Neither needs it: ingest assigns every message from its sender on each run, and a slug works from any player's `slugs` list, as renames already do. Make a merge moving the absorbed player's senders and slugs (after the survivor's current slug) onto the survivor and deleting the entry. Drop `mergedInto` from `aliases.yaml`, the manifest schema and its checks, the core `Player` type, the site's slug lookup and the Players list. Correct research/02, which says both. No player has been merged yet, so no published data changes. Until CH-113 pins colors, deleting an entry shifts the colors of players listed after it.

**Done when:**
- [ ] Check: `pnpm ingest <export> --dry-run` on the real export reports `data/ changes  none`
- [ ] `mergedInto` appears nowhere in code, schema or docs
- [ ] Merging two players in a test `aliases.yaml` puts both senders' results under the survivor, and the absorbed player's old slug opens the survivor's page
- [ ] A sender or slug listed under two players still stops ingest with a clear error

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-111 — Group activity: calendar and day of week

**Labels:** `area:stats`, `area:web`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-052 (Home / Boards screen), CH-054 (Calendar heatmap component)
**Blocks:** CH-127, CH-117

Which days are hot for puzzles, on Home beside the boards: the group's results per puzzle date as a calendar heatmap (CH-054) for the selected period, and a Monday-to-Sunday strip of average results per day under it. By puzzle date, never by when anyone posted. On the data to Dec 8, 2026, a day ranged from 4 to 27 results; by weekday the averages run from 15.1 (Sunday) to 17.8 (Wednesday).

**Done when:**
- [ ] Check: on Home, switch between week, month and all time and see the calendar and the weekday strip change
- [ ] Each day's count is readable as text, not only as color
- [ ] Works at 320 px and in light and dark

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-053 — Player profile screen

**Labels:** `area:web`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-041 (Puzzler Rating), CH-039 (Same-day head-to-head), CH-050 (Avatar component with champion belt), CH-051 (App shell, navigation and routing), CH-054 (Calendar heatmap component)
**Blocks:** CH-057, CH-077, CH-141, CH-086

Stat tiles, rating parts, rating trend (Recharts, direct labels), calendar heatmap, head-to-head, best games.

**Done when:**
- [ ] Check: `pnpm dev`, open a player from the board and see their tiles, rating parts, trend, calendar and head-to-head beside the Player mockup
- [ ] Matches the Player mockup
- [ ] Charts labeled without relying on color
- [ ] Per-player series use the player's color from the manifest

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-054 — Calendar heatmap component

**Labels:** `area:web`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-048 (Theme tokens, player colors and dark mode)
**Blocks:** CH-111, CH-053

CSS grid with shadcn Tooltip, single-hue ramp. (No hour × weekday view: when anyone posted is never published.)

**Done when:**
- [ ] Check: `pnpm dev`, tab through a heatmap of real results and read each day's count from its tooltip, in light and dark
- [ ] Keyboard and screen-reader accessible
- [ ] Works in light and dark

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-055 — Game detail screen

**Labels:** `area:web`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-038 (Apply the points rules), CH-051 (App shell, navigation and routing), CH-099 (Basic page for any game)
**Blocks:** CH-118, CH-119, CH-057, CH-143, CH-086

Grows the basic game page (CH-099): play link, today's results (tiles in the game's own colors with the result as text), distributions, points table, game stats.

**Done when:**
- [ ] Check: `pnpm dev`, open each game beside the Game mockup and see its play link, today's tiles, distribution and points table
- [ ] Matches the Game mockup
- [ ] Result always readable as text
- [ ] Leaderboard columns sort on click, ascending or descending, with the sorted column marked and the order kept per visit

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-119 — Game detail: distribution, points table and game stats

**Labels:** `area:web`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-055 (Game detail screen)
**Blocks:** CH-120, CH-121

The rest of the game screen (CH-055 built the header, latest puzzle and sortable leaderboard). A distribution of each player's results on the game's own score: a bar per value for small whole-number scores (a Wordle's guesses, Connections' mistakes), bins for wide ones (GeoSports out of 1,000). A points table, score to points, where the score is a small whole number. Game stats tiles, such as the hardest day and the group's solve rate. Links to the other games. Decide whether Recent results stays once the distribution is there.

**Done when:**
- [ ] Check: `pnpm dev`, open Connections, GeoSports and Krillion beside the Game mockup and see each one's distribution, points table where it applies, stats and other games
- [ ] Every bar's value is readable as text, not only as length
- [ ] Per-player bars use the player's color from the manifest
- [ ] Works at 320 px and in light and dark

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-120 — Puzzle dialog from the hardest day

**Labels:** `area:web`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-119 (Game detail: distribution, points table and game stats)
**Blocks:** CH-122

The game page's Hardest day tile names a puzzle but shows nothing of it. Tapping it opens a dialog (shadcn Dialog) with that puzzle's results, the same view as the latest-puzzle card: each player's tiles, result as text and points, and who didn't post. The card takes any puzzle, not only the latest, so later places that name a puzzle (a player's best result) can open the same dialog.

**Done when:**
- [ ] Check: `pnpm dev`, open a game, tap Hardest day and see that puzzle's results; close it with Escape and with the close button
- [ ] Focus moves into the dialog and back to the tile on close
- [ ] Works at 320 px and in light and dark

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-121 — One way to count things in words

**Labels:** `area:web`, `area:games`, `type:chore`
**Epic:** CH-047
**Blocked by:** CH-119 (Game detail: distribution, points table and game stats)
**Blocks:** CH-122

"1 result" against "2 results" is written a dozen ways: `count` on The Card, `fails` in the game stats, `games` on the today card, `plural` on the players list, and inline in the game, home, player and round-chart pages and the activity measures. One `count(n, word)` in `apps/web/src/lib/format.ts` replaces them: the number with `toLocaleString`, and the word made plural by `Intl.PluralRules` (so "1.0 results" reads right where counts have decimals). Every word is a regular plural, so no library (`pluralize` is unmaintained and its value is irregular nouns). The games package cannot import from the site, and its Connections and Revealed parsers have identical helpers of their own: they share one in `games/src/_text`. Nothing changes on screen, and no raw result text changes.

**Done when:**
- [ ] Check: `pnpm dev`, open Home, The Card, a game and a player, and see every count read as before
- [ ] Check: `pnpm ingest <export> --dry-run` on the real export reports `data/ changes  none`
- [ ] No `=== 1 ?` singular/plural choice is left in the site or the games package
- [ ] `count` has tests, decimals included

### CH-122 — Shared stat tile, section card and page shell

**Labels:** `area:web`, `type:chore`
**Epic:** CH-047
**Blocked by:** CH-120 (Puzzle dialog from the hardest day), CH-121 (One way to count things in words)
**Blocks:** CH-123

Three pieces are drawn separately on each screen. Stat tiles: the player page's `Tile` (`rounded-2xl p-4`, a label and free-form children, a `strong` ink variant) and the game page's `TileText` (`rounded-xl p-3`, name, value and detail) have drifted apart, and each value is styled by hand. One `StatTile({ label, value, detail, strong })`, built from spans so it can sit inside a button (the Hardest day dialog trigger), serves both. Section cards: the player page's `Card` (heading and an about line in a bordered box) becomes a shared `SectionCard`, used wherever a screen draws the same by hand. Page shell: every screen defines its own `Shell`, differing only in max width; one `Shell` takes the width. Tile sizes become one, the only change on screen.

**Done when:**
- [ ] Check: `pnpm dev`, open Home, The Card, a game and a player at 320 px and 1024 px, in light and dark, and see the tiles match each other and the rest read as before
- [ ] One stat tile, one section card and one shell, each defined once
- [ ] The Hardest day tile still opens its dialog from Enter and a click

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-123 — Components in screen folders

**Labels:** `area:web`, `type:chore`
**Epic:** CH-047
**Blocked by:** CH-122 (Shared stat tile, section card and page shell)

`apps/web/src/components` holds 23 files: whole screens, their parts and shared pieces side by side. Each screen's own parts move into a folder for it (`home/`, `game/`, `player/`, `card/`, `players/`); anything two screens use stays at the top, beside `ui/` (shadcn, untouched). Not `app/<route>/_components`: Home is the `app/` root, which makes that awkward. `lib/` stays flat, its logic with a test beside each file. Only moves and their imports; nothing changes on screen.

**Done when:**
- [ ] Check: `pnpm dev`, open Home, The Card, Players, a game and a player, and see each as before
- [ ] Every file at the top of `components/` is used by at least two screens
- [ ] `pnpm check` passes with no other change

**Refs:** [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

### CH-124 — Theme switch placement

**Labels:** `area:web`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-115 (UX review of the core screens)

The System/Light/Dark switch sits at the bottom of every page, under the content, where few will find it; the mockups have no theme switch at all. Move it into the top bar on desktop, beside the nav, and keep it reachable on phones, at the bottom or behind an icon in the header. Found in the UX review (CH-115).

**Done when:**
- [ ] Check: `pnpm dev`, switch theme from the top bar at 1440 px and on a phone at 360 px, and see the choice kept on reload
- [ ] The switch shows on every screen at both widths
- [ ] The bottom of each page ends with its content

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-125 — Desktop layout

**Labels:** `area:web`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-115 (UX review of the core screens)

At 1440 px every screen is one narrow column (`max-w-xl`, Home `max-w-2xl`), and the top bar's left edge starts about 48 px left of it. Decide one width for every screen with the top bar lined up to it, or two columns on wide screens (Home: boards beside activity and latest results; a game: leaderboard beside distribution), and build it. Found in the UX review (CH-115).

**Done when:**
- [ ] Check: `pnpm dev`, open Home, The Card, Players, a game and a player at 1024 and 1440 px and see the top bar line up with the content
- [ ] No screen changes at 360 px
- [ ] No horizontal overflow at any width

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-126 — Home leaderboard as cards on phones

**Labels:** `area:web`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-115 (UX review of the core screens)

On phones the Home mockup draws the leaderboard as card rows: place and move, a larger avatar, the name with a line under it, and the value with its change under it ("▲ 4.1" against the previous period). Use that on phones and keep the table on desktop. Leave out the mockup's progress bar: it is the rating out of 158.3, repeats the number beside it, and means nothing for categories with no maximum (wins, streaks). Found in the UX review (CH-115).

**Done when:**
- [ ] Check: `pnpm dev`, open Home at 360 px and at 1440 px, switch period and category, and see cards on the phone and the table on desktop
- [ ] The value's change against the previous period reads as text, ▲/▼ never alone
- [ ] Sorting and the saved choice work at both widths

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-100 — Round breakdown on the game page

**Labels:** `area:web`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-099 (Basic page for any game)

For games whose results have `rounds`, a section on the game page showing each round position across all results: the mix of tiers (GeoGames, Krillion, The Loop), the average value (MapTap), the hit rate (Tightrope) or which group is solved in which row (Connections). Group by default, with a player picker to compare one player against the group. One component driven by the shared `rounds` shape, not one per game; tiers show in the game's own order and colors, with the counts as text. Needs only the published results, so it can be built any time after CH-099.

**Done when:**
- [ ] Check: `pnpm dev`, open GeoSports, see each of the five rounds' tier mix for the group, pick a player and see theirs beside it
- [ ] A game without rounds shows no section
- [ ] Every bar's counts are readable as text, and it works at 320 px

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-056 — The Card screen

**Labels:** `area:web`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-050 (Avatar component with champion belt), CH-051 (App shell, navigation and routing)
**Blocks:** CH-057

Play links for active games sorted by recent popularity, who played today, “I'm…” picker saved per device, retired section.

**Done when:**
- [ ] Check: `pnpm dev`, open The Card, pick yourself, and see the games you have left today highlighted
- [ ] Matches The Card mockup
- [ ] Picker highlights remaining games

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-057 — Accessibility and responsive pass

**Labels:** `area:web`, `type:chore`
**Epic:** CH-047
**Blocked by:** CH-052 (Home / Boards screen), CH-053 (Player profile screen), CH-055 (Game detail screen), CH-056 (The Card screen)
**Blocks:** CH-092

Audit core screens: contrast, keyboard, labels, touch targets, desktop layouts, simulator review in light/dark.

**Done when:**
- [ ] Check: the checklist in the pull request, with each screen's result at 320 px and 1440 px in light and dark
- [ ] Issues found are fixed or filed
- [ ] Checklist recorded in the PR

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-092 — README: screenshots, how it works and ingest guide

**Labels:** `area:docs`, `type:chore`
**Epic:** CH-047
**Blocked by:** CH-009 (README: quick start and development), CH-025 (First real data publish), CH-057 (Accessibility and responsive pass)

Make the root `README.md` portfolio-ready once the core screens exist: light and dark screenshots of Home, Player and Game, a short "how it works" section with a pipeline diagram (export → local store → parsers → `data/` → static site), the ingest walkthrough (`pnpm ingest`, `--dry-run`, `--yes`), the privacy model in a few lines, and how to add a game. Screenshots show sample data or published nicknames only.

**Done when:**
- [ ] Check: open the README on GitHub and see the screenshots, the rendered diagram and working links
- [ ] Screenshots are current and contain no real names, numbers or chat text
- [ ] Pipeline diagram renders on GitHub
- [ ] Ingest steps verified against the real CLI
- [ ] Links to research, design and plan docs resolve

**Refs:** [01-overview-and-requirements.md](../research/01-overview-and-requirements.md), [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md), [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-127 — Heatmap values on a tap

**Labels:** `area:web`, `type:feature`
**Epic:** CH-047
**Blocked by:** CH-111 (Group activity: calendar and day of week)

Each heatmap day shows its value in a tooltip on hover and keyboard focus, but Base UI's Tooltip ignores touch, so on a phone the daily values cannot be reached (the group calendar on Home, a player's calendar). Show the same box on a tap: above the square and on screen at the edges, a tap on another square moves it in one tap, a tap elsewhere closes it without swallowing that tap or a scroll, and hover and keyboard focus keep working as now (likely a Popover opened on hover and on press in place of the Tooltip). Found on a Pixel after the UX review (CH-115).

**Done when:**
- [ ] Check: `pnpm dev` at 360 px, tap a day on Home's calendar and a player's, then another day, then a chip, and see the value move in one tap and the chip respond to the closing tap
- [ ] At 1440 px hover and arrow keys still show each day's value
- [ ] Screen readers still read each day's label

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md)

## M5 · Ingest done properly

The review leftovers in one issue, then the data that records and the belt will rely on: overlapping exports, the duplicate-result rule, import robustness and chat stats.

### CH-026 — Epic: Ingest done properly

**Labels:** `type:epic`
**Sub-issues:** CH-129, CH-027, CH-033, CH-096, CH-031

The review leftovers in one issue, then the data that records and the belt will rely on: overlapping exports, the duplicate-result rule, import robustness and chat stats. Parent of this milestone's issues (sub-issues).

**Done when:**
- [ ] All sub-issues closed

### CH-129 — Leftovers from the M1, M2 and M4 reviews

**Labels:** `area:web`, `area:games`, `area:ingest`, `area:infra`, `type:chore`
**Epic:** CH-026

The non-blocking leftovers of three pre-release reviews, in one place so they stop piling up; first in M5. Decline in the pull request any item that no longer applies. Web: fetch the manifest with `cache: "no-cache"`, so a visitor never pairs an old manifest with new results during Pages' 10-minute cache; a `<noscript>` line; each page's `<title>`; `/game` with no id; whether a game page says when fails are not averaged (Revealed). M4: a player's "Best games" place ranks by average points while the game page ranks by the game's own score, so they can disagree (Connections); Home and the Card throw for a manifest with players and no results (`latestDate([])` is empty); say points one way ("pts avg", "avg … points", "pts", "avg 41.3" today), call a count of posts results everywhere, "no result" in one form, one rule for percentage decimals; one helper each for game links (built three ways, one unencoded), averages (the Today card re-writes `averagePoints`; the scale average is written three times) and the number formatters, and the rating's 2.375 and 158.3 from the stats package. Games: a comment typed on a required line (GeoGames score, MapTap rounds, digit.party `day`) loses the share; The Loop accepts six greens; Tightrope can mark a lost game perfect; MapTap and Krillion tier checks; Revealed's keycap pattern duplicates `_text`; unused exports in `_text`. Ingest: a failed commit leaves `data/` staged; sort without `localeCompare`. Repo: pin third-party actions to a commit SHA; decide the ruleset's "require up to date"; one Node/pnpm version pin; delete GitHub's default labels. After each later milestone, its review's leftovers become one issue like this, first in the next milestone.

**Done when:**
- [ ] Check: on `pnpm dev`, a player's Connections place in Best games matches the Connections page, the tab shows each page's title, and `printf 'GeoSports · Dec 7th\n693 / 1,000 ugh' | pnpm parse-share` reads the share
- [ ] Home and the Card show a notice, not an error, for a manifest with players and no results (test)
- [ ] Each item done or consciously declined in the pull request

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [07-game-catalog.md](../research/07-game-catalog.md), [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

### CH-027 — Partial and overlapping exports

**Labels:** `area:ingest`, `type:feature`
**Epic:** CH-026
**Blocked by:** CH-016 (ingest: export reader and local SQLite store), CH-018 (ingest: aliases, player IDs and anonymous names)
**Blocks:** CH-096

Dedupe key = minute timestamp + resolved player + normalized text; per-minute occurrence counts with `max(stored, seen)`; strip edited markers. (The exporter's time zone is already recorded per import.) The M1 review confirmed the gaps: the store keys on the raw sender, so two spellings of one player keep two rows, and `<This message was edited>` stays in the text, so an edit adds a second row; both double-count chat. Since aliases change after import, deduping on the resolved player at build time may be simpler than in the store.

**Done when:**
- [ ] Check: `pnpm ingest <export> --dry-run` twice with an overlapping second export (or the same export again) shows no new messages and unchanged chat counts
- [ ] Fixture: full export then partial post-phone-reset export merges correctly
- [ ] Contact renamed on a new phone still dedupes
- [ ] Repeated identical messages counted correctly

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-031 — Chat stats

**Labels:** `area:ingest`, `type:feature`
**Epic:** CH-026
**Blocked by:** CH-019 (ingest: parse pipeline), CH-020 (ingest: write data/ files)
**Blocks:** CH-075, CH-087

Count non-score messages and media per player per day into `chat-stats-<year>.json`. Content never stored in `data/`. Counting, yearly files and Pacific days exist from M1. Left: check the counts against a fixture, and leave share-like text that no parser placed (unplaced spans) out of chat counts.

**Done when:**
- [ ] Check: `pnpm ingest <export> --dry-run` shows chat days and message totals that match a hand count on a fixture export
- [ ] Unplaced share text is not counted as chat
- [ ] A message with scores plus commentary counts as score posts and as one chat message
- [ ] Commentary text never written to data/

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-033 — Duplicate, corrected and forwarded results

**Labels:** `area:ingest`, `area:docs`, `type:chore`
**Epic:** CH-026
**Blocked by:** CH-019 (ingest: parse pipeline)

One result per player per puzzle, first post wins, is already built. The real export (to Dec 2026) has 3 results posted twice, all identical and within a minute, no corrections (a second post with a different score) and no forwarded results ("Mel got 3/6"). So write the rule down rather than build more: first post wins, a correction does not replace it, and a forwarded result is not parsed as the sender's. Revisit only if the chat shows otherwise.

**Done when:**
- [ ] Check: `pnpm ingest <export> --dry-run` on a fixture with a repost, a correction and a forwarded result keeps the first post and gives the forwarding sender no result
- [ ] Fixtures for each case
- [ ] Rule documented in the catalog and ticked in research/06

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md), [06-open-questions.md](../research/06-open-questions.md)

### CH-096 — Import robustness

**Labels:** `area:ingest`, `type:chore`
**Epic:** CH-026
**Blocked by:** CH-027 (Partial and overlapping exports)

From the M1 and M2 reviews. `--dry-run` wrote to the store and `aliases.yaml`, so a dry run with the wrong `--tz` changed the next real run: a dry run should change neither, and its output should say how to restore `data/`. Have ingest refuse lines that look like an unknown timestamp layout instead of joining them to the previous message (reuse inspect's check). Count as media only known placeholders, not any short text in angle brackets. Drop the unused `player` column and test-only exports. Dropped as unnecessary with one person importing in one time zone: a way to remove one import and a warning for copies at a whole-hour offset (both for a wrong `--tz`), the time-never-runs-backwards check when only one date order is possible, masking the sender in the duplicate-sender error, and resolving symlinks before the outside-any-repo check.

**Done when:**
- [ ] Check: the store and `aliases.yaml` are byte-identical before and after `pnpm ingest <export> --dry-run`
- [ ] Check: `pnpm ingest` on a fixture export with a line in an unknown timestamp layout stops and names the line
- [ ] Only known media placeholders count as media
- [ ] Each case above has a test

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

## M6 · Fun features

The badges and records engines, then title belt, badge set, rivalry, hall of fame, group fails, trends, streak at risk.

### CH-071 — Epic: Fun features

**Labels:** `type:epic`
**Sub-issues:** CH-045, CH-131, CH-046, CH-109, CH-133, CH-072, CH-073, CH-135, CH-134, CH-074, CH-117, CH-075, CH-136, CH-138, CH-137, CH-132, CH-077, CH-078, CH-141, CH-079, CH-080, CH-082, CH-083, CH-102, CH-142, CH-143

The badges and records engines, then title belt, badge set, rivalry, hall of fame, group fails, trends, streak at risk. Parent of this milestone's issues (sub-issues).

**Done when:**
- [ ] All sub-issues closed

### CH-045 — Badges engine

**Labels:** `area:stats`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-044 (Core metrics)
**Blocks:** CH-131, CH-073, CH-075, CH-083, CH-085

Awards with a deterministic `earnedOn` that new data never revokes; once, per-period and tiered kinds; a registry of generic and per-game badges (games contribute definitions without importing stats).

**Done when:**
- [ ] Check: `pnpm dev` lists a player's awards with the day each was earned, and a re-run gives the same days
- [ ] New data never revokes an old award (test)
- [ ] Tiered thresholds supported

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

### CH-131 — Years in short dates

**Labels:** `area:web`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-045 (Badges engine)

Every short date reads like `Oct 9`, with no year (`formatDay` in `lib/games.ts` and about 20 places in nine components: badges, "since", hardest days, the Card, chart axes, the heatmap). The data crosses into 2027 on Jan 1, and then `Sep 16` is ambiguous. Rule, agreed with the owner: a date shows its year once it is a year or more before the newest date in the data (the reference "this week" already uses), so recent dates stay short and a month and day within the last year can only mean one date. A chart axis that crosses Jan 1 marks the year at the boundary, whatever the rule. One formatter for the rule, used everywhere a short date is shown.

**Done when:**
- [ ] Check: `pnpm dev` with the data's newest date moved past a year after the first result (a test fixture or a local data copy) shows the year on old dates and none on recent ones, and a chart crossing Jan 1 marks the year
- [ ] Every short date on the site goes through one formatter (test)

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-046 — Records engine

**Labels:** `area:stats`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-044 (Core metrics)
**Blocks:** CH-079, CH-085

Hall of fame entries (best ever per metric plus custom records) with holder, value, date, and previous holder.

**Done when:**
- [ ] Check: `pnpm dev` shows each record's holder, value and date, and a record broken in the data shows its previous holder
- [ ] Records derived from metrics automatically where possible
- [ ] Recently broken records available

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md)

### CH-109 — Head-to-head higher on Home

**Labels:** `area:web`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-108 (Total points on the Overall page)

Head-to-head is bragging rights, like a fantasy football matchup without the seasons: how two players compare. It stays a count of puzzles won, so one game's points cannot skew it; the toggle to everyone's total points that ADR-004 once planned is dropped for that reason. Move it up on Home, between the leaderboard and group activity. Any two players side by side is the Rivalry page (CH-078).

**Done when:**
- [ ] Check: `pnpm dev`, and on Home head-to-head sits between the leaderboard and group activity

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-133 — Latest results on game and player pages

**Labels:** `area:web`, `type:feature`
**Epic:** CH-071

Latest results is an audit trail: the newest results as shared, so anyone can check what the numbers above were built from. Home has it; add it, filtered, at the bottom of a player's page (their newest results across games) and of a game's page (that game's newest results across players). One component for all three, given the results to show.

**Done when:**
- [ ] Check: `pnpm dev`, and at the bottom of a player's page latest results lists only their results, and of a game's page only that game's
- [ ] Home, player and game pages share one latest-results component

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-072 — Decision: title belt rules

**Labels:** `area:docs`, `type:decision`
**Epic:** CH-071
**Blocked by:** CH-008 (Repo hygiene, ADRs and ADR-001)
**Blocks:** CH-073

Shared-games minimum, ties, champ not posting, whether new games count immediately.

**Done when:**
- [ ] ADR merged

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [06-open-questions.md](../research/06-open-questions.md)

### CH-073 — Title belt engine and belt badges

**Labels:** `area:stats`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-039 (Same-day head-to-head), CH-072 (Decision: title belt rules), CH-045 (Badges engine)
**Blocks:** CH-135, CH-134, CH-117, CH-074

The rules of ADR-008: daily title matches and title changes, vacated belts; every reign; each player's number of reigns and total days as champion; the current champion exposed to the UI. Belt records go through the records engine, so they change hands in the Hall of fame with their previous holder: most reigns, longest reign, most days as champion. Belt badges are awards that stay: Main Eventer, tiered by reigns (1, 3 and 5), and Undisputed (4 straight weeks). A late result can rewrite the history, and the records and badges follow it (ADR-008).

**Done when:**
- [ ] Check: `pnpm dev` names the current champion and their reign on a player's page with their number of reigns and days as champion, and the belt records appear in the Hall of fame
- [ ] Deterministic history from results
- [ ] Champion available to the avatar component
- [ ] Belt badges tested against fixture belt histories

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md)

### CH-135 — Site data in a React context

**Labels:** `area:web`, `type:chore`
**Epic:** CH-071
**Blocked by:** CH-073 (Title belt engine and belt badges)

Every page loads the same data and builds the same lookups, then passes `players`, `games` and `latest` down through its components, and badges, records and the belt history are each cached by hand (`oncePerLoad`). A `SiteDataProvider` loads the data once for the whole app and works out the shared lookups once: players and games by ID, the newest date, awards, record holders, reigns and the current champion. Components read them with `useSiteData()`. Components that compute or show stats from a list still take that list as a prop, so a filtered list works. Not Redux: the data is read-only, with nothing to dispatch. Makes the champion's belt on every avatar (CH-074) a change to `Avatar` alone.

**Done when:**
- [ ] Check: `pnpm dev`, and Home, the Card, Players, a player, a game and the Hall of fame look as before, loading the data once between pages
- [ ] No `players`, `games` or `latest` props passed only to be looked up
- [ ] `oncePerLoad` removed

**Refs:** [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

### CH-134 — Number one contender

**Labels:** `area:stats`, `area:web`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-073 (Title belt engine and belt badges)

ADR-008 rule 8: each puzzle two or more played is ranked by points and each player gets a place share, (players − place + 1) ÷ players, ties averaged, puzzles nobody else did left out; each day's number one contender is the player, other than that day's champion, with the highest sum of place shares that day; a tie names nobody. A label with no say over the belt, and no reigns or defenses: count each player's days as number one contender. The contender of the last full day (the day before the newest date in the data) gets a mark on their avatar everywhere, distinct from the champion's belt and not color alone, and the player page shows their days as number one contender. Mid-Carder, a tiered badge for days as number one contender (7, 30 and 100), one step below the main event.

**Done when:**
- [ ] Check: `pnpm dev` shows the contender's mark on their avatar on Home and their page, and a player's days as number one contender on their page, matching a hand count of the day before the newest date
- [ ] The contender mark reads without color and is announced to screen readers
- [ ] Place shares and the contender per day tested, including ties

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-117 — Champion calendar

**Labels:** `area:web`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-073 (Title belt engine and belt badges), CH-111 (Group activity: calendar and day of week), CH-074 (Belt screen and champion overlay everywhere)

Who held the belt each day: the calendar heatmap (CH-111) with each day in that day's champion's color, a legend of the champions, and the champion's name in each day's tooltip, on the Belt page. The heatmap takes one hue today, so it learns a color per day.

**Done when:**
- [ ] Check: `pnpm dev`, see each day in its champion's color and read the champion's name from a day's tooltip, matching the belt engine's reigns
- [ ] A day's champion is readable as text, not only as color
- [ ] Works at 320 px and in light and dark

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-074 — Belt screen and champion overlay everywhere

**Labels:** `area:web`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-073 (Title belt engine and belt badges), CH-050 (Avatar component with champion belt), CH-051 (App shell, navigation and routing)
**Blocks:** CH-117, CH-086

Belt page (champion, tonight's defense, the title history with every reign, each player's reigns and total days as champion, belt records) and the champion flag wired into every avatar.

**Done when:**
- [ ] Check: `pnpm dev`, open the Belt page and see the champion, tonight's defense, every reign in the title history and each player's reigns and days as champion, and the champion's flag on their avatar on Home, the Card, players and games
- [ ] Matches the Belt mockup
- [ ] Champion shown on all screens

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-075 — Badge set v1

**Labels:** `area:stats`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-045 (Badges engine), CH-039 (Same-day head-to-head), CH-031 (Chat stats)
**Blocks:** CH-136, CH-132, CH-077

Generic and wrestling badges, one `defineBadge` each: rules in the badge table of the scoring research. Day badges: Last One Standing, Squash Match, Enhancement Talent (last on every puzzle you shared with others in a day, at least 3), Jobber, Ladder Match, Surprise Return, Comeback Tour. Puzzle badges: Kick Out, Botch, Iron Man, Run-In, Falls Count Anywhere. Then Catering (7 days in a row without a result after you started playing, earned once) and Heel Turn; then Cutting a Promo, which needs the chat counts loaded, and the Finisher profile label. Streak tiers are On Fire, already done. One pull request per group.

**Done when:**
- [ ] Check: `pnpm dev`, open a player's page and see each badge they earned in the data, with the day it was earned
- [ ] One file and test per badge
- [ ] Thresholds documented

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md)

### CH-136 — Badge set v2

**Labels:** `area:stats`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-075 (Badge set v1)
**Blocks:** CH-138, CH-137

More wrestling badges, one `defineBadge` each, rules in the badge table of the scoring research: Cream of the Crop, Oh Yeah!, Ten Count, Street Fight, Triple Threat, Tag Team, Handicap Match, Off the Top Rope, Shooting Star Press, Tap Out, One Fall, Cage Match, Champion Advantage, Grudge Match, Monster Heel, Fan Favorite. Names are generic wrestling terms, never a real wrestler's catchphrase or a promotion's event name. Split into more than one pull request if it grows.

**Done when:**
- [ ] Check: `pnpm dev`, open a player's page and see each new badge they earned in the data, with the day it was earned
- [ ] One file and test per badge
- [ ] Thresholds documented

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md)

### CH-138 — Each game's first poster, and Ring the Bell

**Labels:** `area:ingest`, `area:stats`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-136 (Badge set v2)

Ring the Bell goes to the first result ever posted for a game, after the warm-up. The published results are sorted by date, game, puzzle and player, so who posted first is lost. Post times stay private, but posting order is fine to publish; publish only what the badge needs: ingest works out each game's first share in posting order and publishes its player and puzzle date with the game (for example `firstPost` on the manifest's game), the same for every run of the same export. Record in the privacy research that a game's first poster is published and times never are. Then Ring the Bell, one `defineBadge`, reads it.

**Done when:**
- [ ] Check: `pnpm ingest <export> --dry-run` shows each game's first poster, and `pnpm dev` shows Ring the Bell on that player's page for a game that arrived after the warm-up
- [ ] No post times published
- [ ] Privacy research updated

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md), [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md)

### CH-137 — Badge balance review

**Labels:** `area:stats`, `type:chore`
**Epic:** CH-071
**Blocked by:** CH-136 (Badge set v2)

With both badge sets in, review every badge against the data together: how many players hold each, how often it is earned, which overlap, and which are still unclaimed. The aim is a spread: some badges most players have, some only one, and some nobody yet, so there is always something left to earn. Adjust thresholds, kinds (once, tiered, per period) and wording in the badge table of the scoring research and in code, and drop or merge badges that duplicate each other.

**Done when:**
- [ ] Check: `pnpm dev`, open each player's page and see a spread of badges, with some still unclaimed by anyone
- [ ] A table of every badge with its holders and earnings in the data, in the pull request
- [ ] The badge table matches the code

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md)

### CH-132 — Compute awards at ingest

**Labels:** `area:ingest`, `area:stats`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-075 (Badge set v1)

ADR-007 keeps badges in the browser, one pass per badge, until they outgrow it: then compute them at ingest and publish them, its option B. Do this when computing awards on the real data takes more than about 100 ms on a laptop (0.75 ms for one badge in December 2026); with the badge set in, measure first, and decline in the pull request if it is still well under. Ingest runs `earnAwards` and writes an awards file in `data/` with a zod schema, the whitelist and the leak check; the site reads it instead of computing; the summary lists new badges (optionally warning when a run would remove one, option D). Write an ADR that amends ADR-001's "derived stats are computed in the browser" for awards.

**Done when:**
- [ ] Check: `pnpm ingest <export> --dry-run` writes the awards file and lists new badges, and `pnpm dev` shows the same badges on a player page as before
- [ ] The site no longer runs the badges engine
- [ ] ADR written

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

### CH-077 — Badges UI

**Labels:** `area:web`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-075 (Badge set v1), CH-052 (Home / Boards screen), CH-053 (Player profile screen)
**Blocks:** CH-086

Badge strip on Home, badges on profiles, badge detail with how it was earned. On the player page, a row of badge icons under the player's name: a tiered badge shows one icon per tier reached, grouped together (three trophies for Main Eventer III), and each icon has a tooltip on hover, focus or a tap with the badge's name, tier, detail and the day it was earned.

**Done when:**
- [ ] Check: `pnpm dev` shows the badge strip on Home, the row of badge icons under a player's name with a tier's icons together, and a badge's tooltip saying how it was earned
- [ ] Matches mockups
- [ ] Icons never rely on color alone

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-078 — Rivalry page

**Labels:** `area:web`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-039 (Same-day head-to-head), CH-050 (Avatar component with champion belt), CH-051 (App shell, navigation and routing)

Any two players: record, last 14 days, who owns which game, best runs, closest races.

**Done when:**
- [ ] Check: `pnpm dev`, open the Rivalry page for two players and see their record, the last 14 days and who owns which game
- [ ] Matches the Rivalry mockup
- [ ] Each player is drawn in their color from the manifest

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-141 — Game spider chart on the player page

**Labels:** `area:web`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-053 (Player profile screen)

A spider (radar) chart of a player's games: one spoke per game, out to their average points on it (0 to 100, so every game shares a scale), drawn in their color over the group's average on each game in grey. The shape shows at a glance which games are their strengths. Only games they have enough results in (about 10, so one lucky day does not make a spike), and no chart under three games, since two spokes make no shape. Spokes keep one order, such as the Card's, so two players' charts compare. Each spoke is labelled with the game's name, never by color alone, and the numbers are also given as text (a list or table screen readers can read). Later, the Rivalry page could draw both players on one chart.

**Done when:**
- [ ] Check: `pnpm dev`, open a player's page and see a spider chart of their average points per game over the group's
- [ ] Games with too few results are left out, and a player with under three such games sees no chart
- [ ] Each spoke is labelled and the values can be read as text
- [ ] Reads in light and dark

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-079 — Hall of fame page

**Labels:** `area:web`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-046 (Records engine), CH-051 (App shell, navigation and routing)

Rarest feat, all-time records, recently broken.

**Done when:**
- [ ] Check: `pnpm dev`, open the Hall of fame and see the rarest feat, all-time records with holder and date, and recently broken records
- [ ] Matches the Records mockup

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-080 — Group fails page

**Labels:** `area:web`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-044 (Core metrics), CH-051 (App shell, navigation and routing)

Puzzles that beat everyone who tried, with each person's result.

**Done when:**
- [ ] Check: `pnpm dev`, open the Fails page and see each puzzle that beat everyone who tried, with each person's result
- [ ] Matches the Fails mockup

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-082 — Streak at risk banner

**Labels:** `area:web`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-044 (Core metrics), CH-052 (Home / Boards screen)
**Blocks:** CH-091

Countdown to when each streak's game resets for streaks of 7+ days. Resets differ by game (local midnight for Wordle, midnight Eastern for GeoSports, 3am Eastern for Spelling Bee; see the reset table in docs/research/07), so this adds a `reset` setting to `defineGame` and fills it in for every game.

**Done when:**
- [ ] Check: `pnpm dev` with a player on a streak of 7+ days shows the banner counting down to that game's reset
- [ ] Matches the mockup
- [ ] Uses each game's reset, in the player's time zone for local-midnight games
- [ ] Every registered game has a `reset`

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-083 — Game-specific badges

**Labels:** `area:games`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-045 (Badges engine), CH-061 (NYT family helper and Connections), CH-063 (Britannica family helper and Tightrope), CH-064 (Revealed)

Purple-first (Connections), perfect geo rounds, Fastest on the Wire (Tightrope), zero-reveal Revealed, and similar, living in each game's folder.

**Done when:**
- [ ] Check: `pnpm dev` shows a game-specific badge, such as Purple-first on Connections, on a player who earned it in the data
- [ ] Each defined in its game folder with tests

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [07-game-catalog.md](../research/07-game-catalog.md)

### CH-102 — catfishing.net

**Labels:** `area:games`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-070 (Scaffold command for new games), CH-099 (Basic page for any game)

Numbered (`#889 - 3/10`); out of 10, higher is better; two rows of five, one per question: 🐈 right, 🐟 wrong and 🥚 half right (`3.5/10` has three 🐈 and one 🥚). 18 shares from 4 players, Nov 29 – Dec 18, 2026. Samples in the catalog.

**Done when:**
- [ ] Real samples added as fixtures (anonymized), including edge cases
- [ ] `defineGame` with puzzle identity, direction, points mapping, perfect and botch rules
- [ ] Parser fills shared fields (`solved`, `perfect`, `rounds`, `attempts`/`timeSec` where relevant) and typed `meta`
- [ ] Snapshot tests pass; catalog entry in docs/research/07 updated
- [ ] Check: `pbpaste | pnpm parse-share` reads a pasted share; `pnpm ingest <export> --dry-run` lists the game with its results across the whole history; `pnpm dev` shows the game's page with that history

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md)

### CH-142 — Kabloom

**Labels:** `area:games`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-070 (Scaffold command for new games), CH-099 (Basic page for any game)

Numbered (`Kabloom #53`); a climb of 8 trivia questions in the day's category, out of 8, higher is better. The header gives the category, the score and, for a full climb, the title reached (`Kabloom #53 · TV shows 🌋 8/8 · Golden Summit`); the next line is the climb, one 🧗 per answer right, then 🌋 where it ended and ☁️ for the rest, or 👑 at the top. The category goes in `meta`. An early share (#48) has no category and a row of 🟩 instead of climbers. 8 shares, #48 to #55, Dec 2026. Play link https://kabloom.io. Samples in the catalog.

**Done when:**
- [ ] Real samples added as fixtures (anonymized), including edge cases
- [ ] `defineGame` with puzzle identity, direction, points mapping, perfect and botch rules
- [ ] Parser fills shared fields (`solved`, `perfect`, `rounds`, `attempts`/`timeSec` where relevant) and typed `meta`
- [ ] Snapshot tests pass; catalog entry in docs/research/07 updated
- [ ] Check: `pbpaste | pnpm parse-share` reads a pasted share; `pnpm ingest <export> --dry-run` lists the game with its results across the whole history; `pnpm dev` shows the game's page with that history

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md)

### CH-143 — Score by day on the game page

**Labels:** `area:web`, `type:feature`
**Epic:** CH-071
**Blocked by:** CH-055 (Game detail screen)

Replace the game page's Distribution and Points table with one chart: every result as a dot at its score on its day, in the player's color, and a line for each player's average over their last 10 results, drawn once they have 10. It shows each player's form, which nothing else on the site does, and spread still shows as the dots' height; the two sections it replaces took most of the page (four players by eight rows of bars on catfishing.net). The score's axis is on the left, with the best at the top, so Connections' 0 mistakes and The Loop's first try are up there too. It runs to the game's best possible (`score.max`) or the best seen, and starts at the round tick below the lowest result rather than at 0: on the 1,000-point games every result is above 500, so an axis from 0 leaves the bottom half empty and squeezes the lines together. Where the game has a best possible, ticks fall every 20 points (540 on Tightrope's 2,700, 140 on Krillion's 700) so both axes read in round numbers. Points are on the right at the same ticks, which replaces the points table and runs to the best score rather than stopping at the best anyone has posted. A result with no score (a fail) sits on a row of its own below the axis. The switch from dots to a line is per player, at those same 10 results: a player with fewer keeps full-strength dots and no line, and a player with a line has their dots faded behind it (GeoSports' 208 results are a cloud otherwise). A switch for the whole game would fade the few results of a new player, who has no line to stand in for them. The text alternative is a 'Last 10' column on the game's leaderboard: each player's average over their last 10 results, which also says the same as the lines. Mocked in December 2026 with real results for every game: from 0, the GeoGames and MapTap charts were more than half empty, and Tightrope's and Krillion's ticks read 37 and 74, or 29, 57 and 86, points.

**Done when:**
- [ ] Check: `pnpm dev`, open GeoSports, Connections and catfishing.net and see the chart in place of Distribution and Points table, with trend lines only for players with 10 results, whose dots are faded, and full-strength dots for the rest
- [ ] Points on the right match the game's points at each tick, Connections' uneven ones included, and a game with a best possible has ticks every 20 points
- [ ] The axis starts at the round tick below the lowest result
- [ ] The leaderboard has a Last 10 column, and the lines can be read as text
- [ ] Reads in light and dark, at 320 px and on desktop

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md)

## M7 · UX review

The findings of the December 2026 UX and product review (research/08), each to accept or decline as it comes up: a badge page and the belt in the navigation first, then one list on The Card, shorter pages, clearer numbers and wrestling names; last, someone from the group on their phone.

### CH-115 — UX review of the core screens

**Labels:** `area:web`, `type:chore`
**Epic:** CH-144
**Blocks:** CH-124, CH-125, CH-126

The walk through every screen was done in December 2026 and written up in research/08; its findings are this milestone's other issues. What is left is the step no walk can do: once those are taken or declined, show the site to one or two of the group on their phones, watch where they go and what they miss, and file what they find. Keyboard, screen readers and sizes were the accessibility pass (CH-057).

**Done when:**
- [ ] At least one person from the group has tried it on their phone
- [ ] Every finding is fixed or filed as an issue, listed in the PR

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md), [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-144 — Epic: UX review

**Labels:** `type:epic`
**Sub-issues:** CH-145, CH-146, CH-165, CH-155, CH-147, CH-148, CH-149, CH-150, CH-151, CH-152, CH-153, CH-154, CH-156, CH-158, CH-159, CH-160, CH-161, CH-162, CH-163, CH-166, CH-115

The findings of the December 2026 UX and product review (research/08), each to accept or decline as it comes up: a badge page and the belt in the navigation first, then one list on The Card, shorter pages, clearer numbers and wrestling names; last, someone from the group on their phone. Parent of this milestone's issues (sub-issues).

**Done when:**
- [ ] All sub-issues closed

### CH-145 — Badge page

**Labels:** `area:web`, `area:stats`, `type:feature`
**Epic:** CH-144
**Blocks:** CH-146, CH-155

A page listing every badge, the way the Hall of fame lists records: its icon, name and a one-line rule, who holds it and since when, each tier, and the badges nobody has earned yet, greyed. Tapping a badge anywhere (Latest badges, a player's wall and list) goes to it. It is where the wrestling puns get explained: about 60 badges are named things like Small Package and Catering, and today nothing says what they mean; `/badges` is a 404. The rule text comes from each badge's definition, so a new badge appears without page changes.

**Done when:**
- [ ] Check: `pnpm dev`, open Badges and see every badge with its rule and holders, unearned ones included
- [ ] A badge on Home or a player page links to it
- [ ] A new badge needs no change to the page

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-146 — The belt, Hall of fame and Group fails in the navigation

**Labels:** `area:web`, `type:feature`
**Epic:** CH-144
**Blocked by:** CH-145 (Badge page)
**Blocks:** CH-154

The title belt, Hall of fame and Group fails are reached only from link cards at the bottom of Boards, about 2,800 px down on a phone, and Rivalry only from the bottom of Players and from head-to-head rows. Give them a place in the navigation: a fourth tab ("Belt" or "Title", with Hall of fame and Group fails beneath it) or a "More" tab, decided in the PR with screenshots of both at 320 px. The badge page (CH-145) goes in the same place.

**Done when:**
- [ ] Check: at 320 px and on desktop, reach the belt, Hall of fame, Group fails, Rivalry and Badges from the navigation from any page
- [ ] The current tab is shown on each of those pages

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-165 — No retired games on The Card

**Labels:** `area:web`, `type:chore`
**Epic:** CH-144

The Card splits games into those played in the last 30 days and retired ones, played before but not since, hidden behind "Show retired games". Drop the idea: one list of every game, sorted by most recently played and most results, so games nobody plays any more sink to the bottom on their own, with nothing hidden. A game nobody has played yet still has a place on the list. Settle the exact order in the PR (last played day first, or results first and last played for ties) with screenshots of both. Remove `RetiredGame` and the retired section from `lib/card.ts` and the page, and the word from research/05 and the design README. Raised by the owner after the December 2026 review.

**Done when:**
- [ ] Check: `pnpm dev`, open The Card and see every game in one list, ones not played lately at the bottom, nothing collapsed
- [ ] No retired games left in code or docs
- [ ] The order is tested in `card.test.ts`

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md), [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-155 — A shorter player page

**Labels:** `area:web`, `type:feature`
**Epic:** CH-144
**Blocked by:** CH-145 (Badge page)

The player page runs to about 5,900 px on a phone, most of it badges: a wall of about 50 unlabelled emoji, with tiered badges repeated (🌀🌀, 🏮🏮, which looks like a bug), then a list of about 50 rows. Show each badge once with its tier, the latest few with "All badges →" to the badge page (CH-145), and decide in the PR what else can fold away.

**Done when:**
- [ ] Check: at 420 px the player page is about half its length, with every badge still reachable
- [ ] A tiered badge shows once, with its tier

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-147 — Explain the avatar marks

**Labels:** `area:web`, `type:feature`
**Epic:** CH-144

Avatars carry marks: the "#1" bubble for the number one contender and the gold strap for the champion. Nothing says so. Explain them where people meet them, with a tooltip or accessible name on the mark and a line on the belt page, and decide whether the contender's "#1" reads as first place on a leaderboard, which it is not.

**Done when:**
- [ ] Check: hover or focus a marked avatar and read what the mark means
- [ ] The belt page says what each mark is

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-148 — More on the Players page

**Labels:** `area:web`, `type:feature`
**Epic:** CH-144

Players lists names and result counts, nothing else. Add a line each, such as the player's form or rating this week, belt status and newest badge, so the page is worth opening for itself.

**Done when:**
- [ ] Check: `pnpm dev`, open Players and see more than a count for each player
- [ ] Works at 320 px

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-149 — Home's day summary when few have posted

**Labels:** `area:web`, `type:feature`
**Epic:** CH-144

On a day only one player has posted, the summary says "Salty Jackal leads" with everyone else at "no results". Say so instead ("Only Salty Jackal has posted so far"), or show the previous full day until a second player posts; decide in the PR.

**Done when:**
- [ ] Check: with a dry run's data where one player has posted on the latest day, Home's summary reads sensibly
- [ ] A normal day looks as it does now

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-150 — Leaderboard metric chips on a phone

**Labels:** `area:web`, `type:feature`
**Epic:** CH-144

The leaderboard's eight metric chips overflow at 420 px: "Days act…" is cut off with no sign the row scrolls. Fit them (fewer, a select, two rows) or show that the row scrolls.

**Done when:**
- [ ] Check: at 320 px and 420 px every metric can be chosen, and it is clear how

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-151 — Mark leaders with few results

**Labels:** `area:web`, `area:stats`, `type:feature`
**Epic:** CH-144

Ultimate Scone leads a week on 16 results over 3 days, against Salty Jackal's 63. That follows ADR-005's no minimum, but reads as unfair. Mark a place earned on few results ("provisional", a lighter row, or a footnote) without adding a minimum, and add the word to the vocabulary.

**Done when:**
- [ ] Check: a week where a player leads on few results shows the mark
- [ ] The order is unchanged

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-152 — Wins without halves

**Labels:** `area:web`, `type:feature`
**Epic:** CH-144

The leaderboard's Wins shows 37.5, ties counted as halves, which looks like a bug. Show wins and ties apart (37–1) or explain the halves in the caption; decide in the PR.

**Done when:**
- [ ] Check: a leaderboard with ties shows wins in a way that reads as intended

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-153 — Latest results on Home

**Labels:** `area:web`, `type:feature`
**Epic:** CH-144

Home's Latest results was six rows from one player on one day, which adds little. Make it a feed worth reading (one row per player, or only notable results) or drop it from Home, since each game and player page has its own.

**Done when:**
- [ ] Check: Home's latest results, if kept, shows more than one player on a typical day

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-154 — A shorter Home

**Labels:** `area:web`, `type:feature`
**Epic:** CH-144
**Blocked by:** CH-146 (The belt, Hall of fame and Group fails in the navigation)

Home is about 2,800 px on a phone: the day, leaderboard, latest badges, head-to-head, activity heatmap, weekdays, latest results, then the links. Trim it to what someone opening it from the chat wants first (the day, the leaderboard, the belt) and move or fold the rest; the bottom links go once the navigation has them (CH-146).

**Done when:**
- [ ] Check: at 420 px Home is clearly shorter, and nothing removed is lost from the site

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-156 — Explain the rating breakdown

**Labels:** `area:web`, `type:feature`
**Epic:** CH-144

The player page's Puzzler Rating breakdown shows rows like "100% · 2.38" with nothing saying what 2.38 is (the part's share of the rating, out of 2.375). Label it, and fix the tile that wraps as "63 · 12 / games".

**Done when:**
- [ ] Check: the breakdown says what each number is
- [ ] No tile wraps mid-value at 320 px

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-158 — A game's stats for games that can't be failed

**Labels:** `area:web`, `type:feature`
**Epic:** CH-144

"Group solve rate 100% · 0 fails" says nothing for catfishing.net, Kabloom and digit.party, where every result counts as solved. Show another figure for those games (perfect rate, best day), chosen from what the game can have.

**Done when:**
- [ ] Check: catfishing.net, Kabloom and digit.party show a figure that can vary
- [ ] Games that can be failed are unchanged

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-159 — A game's badges and records on its page

**Labels:** `area:web`, `type:feature`
**Epic:** CH-144

A game's own badges (Perfect in, Pinpoint, Purple First…) and records (perfects in a row) aren't on its page. Show who holds them.

**Done when:**
- [ ] Check: `pnpm dev`, open Connections and see its badges and records with their holders

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-160 — Badge tiers on one line, and no repeated cards

**Labels:** `area:web`, `type:feature`
**Epic:** CH-144

Roman numeral tiers wrap onto their own line ("Perfect in Kabloom / I"), and Latest badges shows two identical "Perfect in Kabloom I" cards side by side for two players. Keep the tier with the name, and show a badge earned by several players on one day once, with their names.

**Done when:**
- [ ] Check: at 320 px no tier sits alone on a line
- [ ] Latest badges shows a badge earned by two players on one day once

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-161 — Rivalry: only shared games, and the period once

**Labels:** `area:web`, `type:feature`
**Epic:** CH-144

Rivalry's "Who owns which game" lists games the pair never shared ("Kabloom 0 – 0"), and the period appears twice, in the selector and again as "All time" under it. Leave out games without a shared puzzle and show the period once.

**Done when:**
- [ ] Check: a pair's rivalry lists only games they shared, and the period appears once

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-162 — Wrestling names for the game badges

**Labels:** `area:games`, `area:stats`, `type:chore`
**Epic:** CH-144

The game badges are game-themed rather than wrestling. Suggestions from research/08: Bullseye → Sharpshooter, Pinpoint → Pinfall, Card in Reverse → Reversal, Speed Climber → Quick Count, One Percenter → Generational Talent; keep Purple First, Two Lanterns, One in a Krillion and Fastest on the Wire, which are the games' own references. Also Mid-Carder, which rewards days as number one contender. The owner picks the names; renames keep each badge's ID, so nothing earned is lost. Update research/03.

**Done when:**
- [ ] Owner has chosen each name, or kept it
- [ ] Check: a player page shows the new names on badges earned before the rename
- [ ] research/03 updated

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-163 — Wrestling names for pages

**Labels:** `area:web`, `type:chore`
**Epic:** CH-144

Suggestions from research/08: Players → Roster, Rivalry → Feud, Group fails → Botchamania (the wrestling blooper series). The owner picks; the old paths keep working, and the vocabulary changes with the names.

**Done when:**
- [ ] Owner has chosen each name, or kept it
- [ ] Check: the old paths still open the page
- [ ] Vocabulary updated

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-166 — Leftovers from the M6 review

**Labels:** `area:web`, `area:games`, `area:stats`, `type:chore`
**Epic:** CH-144

Small findings from the review of everything M6 built, none of which blocked its release. (1) `apps/web/src/lib/score-axis.ts`: a game whose best possible is an odd number of 10 or less gets step-2 ticks that run past 0 (a best possible of 7 gives 7, 5, 3, 1, −1), so the chart shows a −1 tick. No game has one today (Kabloom is 8, catfishing.net 10). Clamp the bottom at 0, or step from the bottom when the best possible is odd. (2) `packages/games/src/kabloom/parse.ts`: Kabloom writes a sentence of its own before its link ("Not one answer wasted.", "My Q2 answer was the one I needed at Q4 🤦"). Nothing from it is recorded or published: it sits inside the share only so a plain Kabloom post is not counted as chat (and towards Cutting a Promo). But the parser takes any one line straight before the link, so a comment a person typed there would be taken too and not counted as chat. The parser should make a best effort to leave human commentary out: tighten the rule if a sentence Kabloom writes can be told from a person's, or decline in the PR with the reason. (3) `packages/stats/src/holders.ts`: when two players set the same record value on the same day, the first player ID holds it, which is arbitrary; share the record or say it is tied. Also check after the first ingest with catfishing.net and Kabloom that their Perfect badges, Speed Climber and One Percenter show up on the site.

**Done when:**
- [ ] Check: `scoreAxis` with a best possible of 7 gives no tick below 0, in a test
- [ ] Kabloom's sentence rule tightened, with a fixture of a typed comment before the link, or declined with a reason
- [ ] A tied record is shared or marked tied, or declined in the PR with a reason
- [ ] After an ingest, catfishing.net's and Kabloom's badges seen on the site

## M8 · Year in review and later

The game rise and fall page, the "I'm…" picker and today on The Card (worth it once results arrive more often than an ingest by hand), slugs on rename and dropping /overall, then stories, year in review, recap image, link previews, the map, parsers for games the group rarely plays, and last a local script for post-time stats.

### CH-030 — Player slugs and merges in the manifest

**Labels:** `area:ingest`, `type:feature`
**Epic:** CH-084
**Blocked by:** CH-018 (ingest: aliases, player IDs and anonymous names), CH-020 (ingest: write data/ files)

Slug collisions already stop ingest, and a merged player's old links already work as the survivor's past slugs. Left: when a player's `name` changes in `aliases.yaml`, ingest puts the slug of the new name first and keeps the old one as a past slug, so old links keep working without editing slugs by hand.

**Done when:**
- [ ] Check: rename a player in a copy of `aliases.yaml`, run `pnpm ingest <export> --dry-run`, and see the new slug first and the old one kept in `data/manifest.json`
- [ ] Rename keeps the old slug resolvable
- [ ] Collision produces a clear error

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-116 — Remove the /overall redirect

**Labels:** `area:web`, `type:chore`
**Epic:** CH-084
**Blocked by:** CH-052 (Home / Boards screen)

Home took over the Overall page in M4 (CH-052), and `/overall` became a redirect so old links still land somewhere. By M5 those links have had a milestone to age out: delete `app/overall/page.tsx`, so `/overall` falls to the 404 page like any other unknown address. Nothing else links to it. Done early, in #335, with the other renamed pages' old addresses.

**Done when:**
- [ ] Check: `pnpm dev`, open `/overall` and see the 404 page
- [ ] `overall` appears nowhere in `apps/web/src`

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-081 — Game rise and fall page

**Labels:** `area:web`, `type:feature`
**Epic:** CH-084
**Blocked by:** CH-044 (Core metrics), CH-051 (App shell, navigation and routing)

A chart of results a day in each week (Recharts), for all games or one chosen, games on one fixed scale, to a result a day from every player, and all games on their own, and lifespans. The mockup's rising and fading cards are left out: the owner judged them not interesting (Dec 2026).

**Done when:**
- [ ] Check: `pnpm dev`, open Rise and fall from the row at the top of The Card and see results a day by week for all games, switch between games on one fixed scale, and see each game's lifespan
- [ ] Matches the Trends mockup, less the rising and fading cards
- [ ] The chart and lifespans use the theme's colors, not a default chart palette

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-164 — "I'm…" picker

**Labels:** `area:web`, `type:feature`
**Epic:** CH-084
**Blocks:** CH-157

Pick yourself once, kept on the device and never published. The site then marks you everywhere: your row in leaderboards, your line in charts, your rivalries first. It is the most useful single addition from the review, since today the site cannot answer "am I winning?" without reading every row. Left over from The Card (CH-056), which asked for it and closed without it. Moved to M8 after the review: while results arrive only when the owner runs an ingest, the site's "today" is usually a day or more behind, so knowing what you have left to play today is worth little. With no pick, the site is as it is now.

**Done when:**
- [ ] Check: `pnpm dev`, pick a player, reload, and see them marked on Boards, a game and The Card
- [ ] Clearing the pick returns the site to how it is now
- [ ] Nothing about the pick leaves the device

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-157 — Today on The Card

**Labels:** `area:web`, `type:feature`
**Epic:** CH-084
**Blocked by:** CH-164 ("I'm…" picker)

The Card is the natural "what's left to play" page, and each row now says who has posted today, or "Nobody yet today", before its results in 30 days (#340). Left: make today the point, with a pick from CH-164, the games you have left today first. Left over from The Card (CH-056), which asked for who played today and the picker. In M8 with the picker, for the same reason: the site's "today" is only as fresh as the last ingest.

**Done when:**
- [ ] Check: `pnpm dev`, open The Card and read who has posted each game today, or that nobody has
- [ ] With a player picked, their games left today stand out

**Refs:** [08-ux-product-review.md](../research/08-ux-product-review.md)

### CH-084 — Epic: Year in review and later

**Labels:** `type:epic`
**Sub-issues:** CH-081, CH-164, CH-157, CH-140, CH-030, CH-116, CH-085, CH-086, CH-087, CH-088, CH-090, CH-101, CH-103, CH-113, CH-091, CH-130, CH-139, CH-167, CH-168, CH-171, CH-169, CH-170, CH-172, CH-173, CH-174, CH-175, CH-176

The game rise and fall page, the "I'm…" picker and today on The Card (worth it once results arrive more often than an ingest by hand), slugs on rename and dropping /overall, then stories, year in review, recap image, link previews, the map, parsers for games the group rarely plays, and last a local script for post-time stats. Parent of this milestone's issues (sub-issues).

**Done when:**
- [ ] All sub-issues closed

### CH-085 — Story engine and interest scoring

**Labels:** `area:stats`, `type:feature`
**Epic:** CH-084
**Blocked by:** CH-045 (Badges engine), CH-044 (Core metrics), CH-046 (Records engine)
**Blocks:** CH-086, CH-087

Story plugins returning an interest score; top cards per player and for the group.

**Done when:**
- [ ] Check: `pnpm test` runs the story engine on the fixtures and picks the same top cards on every run
- [ ] Deterministic selection
- [ ] New stories compete without code changes elsewhere

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md)

### CH-086 — Player year in review

**Labels:** `area:web`, `type:feature`
**Epic:** CH-084
**Blocked by:** CH-085 (Story engine and interest scoring), CH-052 (Home / Boards screen), CH-053 (Player profile screen), CH-055 (Game detail screen), CH-074 (Belt screen and champion overlay everywhere), CH-077 (Badges UI)
**Blocks:** CH-087

Swipeable cards per player (rarest feat, nemesis, night-owl rating, biggest week…), shareable.

**Done when:**
- [ ] Check: `pnpm dev`, open a player's year in review and swipe through their cards
- [ ] Matches the Wrapped mockup

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-087 — Group year in review

**Labels:** `area:web`, `type:feature`
**Epic:** CH-084
**Blocked by:** CH-085 (Story engine and interest scoring), CH-031 (Chat stats), CH-086 (Player year in review)

Totals, game of the year, champion, busiest day, chat stats, shared losses.

**Done when:**
- [ ] Check: `pnpm dev`, open the group year in review and swipe through its cards
- [ ] Matches the Group Wrapped mockup

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-088 — Sunday recap image, paste text and link preview

**Labels:** `area:ingest`, `area:web`, `type:feature`
**Epic:** CH-084
**Blocked by:** CH-043 (Leaderboards), CH-022 (ingest: CLI command and publish flow)

Ingest generates a 4:5 recap image and paste-ready text for WhatsApp, plus an OG link-preview image (same rendering pipeline) so shared links show the current leader.

**Done when:**
- [ ] Check: `pnpm ingest <export>` writes the recap image and paste text, and a site link pasted in WhatsApp shows the preview
- [ ] Recap image matches the mockup
- [ ] Text under WhatsApp limits
- [ ] Link preview renders in WhatsApp

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md)

### CH-090 — Map: reset wave and feud arcs

**Labels:** `area:web`, `type:feature`
**Epic:** CH-084
**Blocked by:** CH-039 (Same-day head-to-head), CH-051 (App shell, navigation and routing)

d3-geo + world-atlas SVG cropped to the North Atlantic; reset wave replay, feud arcs, local clocks.

**Done when:**
- [ ] Check: `pnpm dev`, open the Map page and replay a day's reset wave
- [ ] Matches the Map mockup, without its posting-hour strips
- [ ] No tiles or API keys

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [README.md](../design/README.md)

### CH-101 — Time Machine

**Labels:** `area:games`, `type:feature`
**Epic:** CH-084
**Blocked by:** CH-070 (Scaffold command for new games), CH-099 (Basic page for any game)

Dated (ISO date in the header); guesses out of 6, lower is better; one row per guess (🟥 with ⬆ or ⬇, then 🟩). Rarely played: 10 shares from 2 players, Sep-Oct 2026. Confirm the arrows' meaning and the play link first; samples in the catalog.

**Done when:**
- [ ] Real samples added as fixtures (anonymized), including edge cases
- [ ] `defineGame` with puzzle identity, direction, points mapping, perfect and botch rules
- [ ] Parser fills shared fields (`solved`, `perfect`, `rounds`, `attempts`/`timeSec` where relevant) and typed `meta`
- [ ] Snapshot tests pass; catalog entry in docs/research/07 updated
- [ ] Check: `pbpaste | pnpm parse-share` reads a pasted share; `pnpm ingest <export> --dry-run` lists the game with its results across the whole history; `pnpm dev` shows the game's page with that history

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md)

### CH-103 — Stat Sharks

**Labels:** `area:games`, `type:feature`
**Epic:** CH-084
**Blocked by:** CH-070 (Scaffold command for new games), CH-099 (Basic page for any game)

Dated (ISO date in the header); the day's statistic on the next line; out of 10, higher is better, with a run of 🟢 ending at the first 🔴. Rarely played: 3 shares from 2 players, Sep 2026. Samples in the catalog.

**Done when:**
- [ ] Real samples added as fixtures (anonymized), including edge cases
- [ ] `defineGame` with puzzle identity, direction, points mapping, perfect and botch rules
- [ ] Parser fills shared fields (`solved`, `perfect`, `rounds`, `attempts`/`timeSec` where relevant) and typed `meta`
- [ ] Snapshot tests pass; catalog entry in docs/research/07 updated
- [ ] Check: `pbpaste | pnpm parse-share` reads a pasted share; `pnpm ingest <export> --dry-run` lists the game with its results across the whole history; `pnpm dev` shows the game's page with that history

**Refs:** [07-game-catalog.md](../research/07-game-catalog.md)

### CH-113 — Player colors by name, pinned per player

**Labels:** `area:core`, `area:ingest`, `area:web`, `type:chore`
**Epic:** CH-084
**Blocked by:** CH-048 (Theme tokens, player colors and dark mode)

Ingest hands out player colors by position in `aliases.yaml` and publishes the hex; the site matches the hex to the palette for the dark shade (CH-048). Colors only stay stable because the list's order does: reordering, inserting or removing a player shifts everyone after them. Let each player pin a color with an optional `color:` in `aliases.yaml`, by Okabe–Ito name (`blue`, `orange`, `reddish-purple`, `bluish-green`, `sky-blue`, `vermillion`), with order only for players without one, and publish the name instead of the hex so the schema accepts only palette colors. Roll out in two steps so the live site never breaks: first the schema and site accept a hex or a name (schema version unchanged) and ingest publishes names; after the next ingest, drop the hex. Deferred from M4: nothing breaks while the list keeps its order (#141, #142).

**Done when:**
- [ ] Check: reorder two players in `aliases.yaml` that pin their colors, run `pnpm ingest --dry-run`, and see each keep their color
- [ ] An unknown color name in `aliases.yaml` stops ingest with a clear error
- [ ] The manifest publishes names; hex is gone from the schema, the site and the palette after the second step
- [ ] Schema version unchanged; no outage between the steps

**Refs:** [05-features-and-ux.md](../research/05-features-and-ux.md), [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-091 — Post-time stats, local only

**Labels:** `area:ingest`, `area:stats`, `type:feature`
**Epic:** CH-084
**Blocked by:** CH-044 (Core metrics), CH-082 (Streak at risk banner)

A local script that reads the SQLite store in `~/.cheap-pop` and prints post-time stats in the terminal: posting-hour strips per player, score vs time of day, first to post, time after each game's reset (CH-082), Dark Match (solves after local midnight). When anyone posted is never published: the script writes nothing to `data/` or the repo.

**Done when:**
- [ ] Check: the script prints the stats for the real store in the terminal
- [ ] `git status` is clean after running it

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-130 — Leftovers from the M5 review

**Labels:** `area:ingest`, `type:chore`
**Epic:** CH-084

The M5 review found nothing blocking; these edge cases of the build-time dedupe (`store/distinct.ts`) were left for the end of the project. All need unusual timing, and none has happened in the real export. An edit can change which of two same-minute shares of one puzzle wins "first post wins": the edited row gets a newer id, so the correction posted after it can sort first; keep the dropped original's position (the lowest id in the edit group). A message sent twice in a minute and then edited once counts three times, not twice. Importing an older export after a newer one keeps both an edited message and its original (the README says to ingest oldest first); decide whether to handle it or leave the note. Decline in the pull request any item that no longer applies.

**Done when:**
- [ ] Check: `pnpm ingest <export> --dry-run` on the real export still shows 0 new messages and the same chat totals
- [ ] Each item fixed with a test, or declined in the pull request

**Refs:** [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-139 — Compute awards at ingest

**Labels:** `area:ingest`, `area:stats`, `type:feature`
**Epic:** CH-084

ADR-007 keeps badges in the browser, one pass per badge, until they outgrow it: then compute them at ingest and publish them, its option B. Measured in December 2026 with 37 badges on 1,663 results: 109 ms on the first run and 51 ms after that, on a laptop in Node, with the day's standings and the title history rebuilt by each badge that uses them (#231, closed then). Measure again first, and decline in the pull request if it is well under 100 ms. Moving awards to ingest means a badge rule change reaches the site only at the next ingest, since the build has no data. Ingest runs `earnAwards` and writes an awards file in `data/` with a zod schema, the whitelist and the leak check; the site reads it instead of computing; the summary lists new badges (optionally warning when a run would remove one, option D). Write an ADR that amends ADR-001's "derived stats are computed in the browser" for awards.

**Done when:**
- [ ] Check: `pnpm ingest <export> --dry-run` writes the awards file and lists new badges, and `pnpm dev` shows the same badges on a player page as before
- [ ] The site no longer runs the badges engine
- [ ] ADR written

**Refs:** [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md), [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

### CH-140 — Architecture review

**Labels:** `area:ingest`, `area:web`, `area:stats`, `type:chore`
**Epic:** CH-084

A review of the whole system, not one change at a time, across the usual concerns: package boundaries and where code lives, the data model and how its schema evolves, performance, privacy and security, error handling, testing, accessibility, build, deploy and dependencies, and maintainability. Known items to start from: `apps/web/src/lib/site-data.tsx` sits outside `lib/data`, and the shared data (`SiteData`, the views memoized per results array) is read-only one level deep only, since `core` and `schema` types are mutable. The calendar heatmap's tooltip data is an inline type in a `tip` variable, while the badge row's is `TooltipPayload`: one name for both. The player and game pages each read `state.data` twice, where Home destructures it once. The award shapes in `apps/web/src/lib/awards.ts`: `badge` is the badge's ID on `EarnedAward` but `definition` is the badge itself on `ShownAward` and `BadgeHolder`, and `badgeHolders` keys its map by the ID while every holder also carries the whole badge. Write the findings, ranked by severity, as a review document in `docs/`; then fix the small ones in the pull request and add plan issues for the rest.

**Done when:**
- [ ] Check: the review document lists every finding with its severity and what became of it
- [ ] Review document in `docs/`, every finding ranked by severity
- [ ] Each finding fixed, planned as an issue, or declined with a reason

**Refs:** [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

### CH-167 — Publish the day of the last update, not the minute

**Labels:** `area:ingest`, `area:web`, `type:chore`
**Epic:** CH-084

The manifest's `lastUpdated` is the exact minute of the newest message, chat included, and every ingest commits it with a diff of whose counts or results grew, so the history can pin when someone posted. research/02 says when anyone posted is never published. Publish the Pacific date of the newest message (`dayOf`) instead, and show "Updated Dec 23" on Home. The field's type changes, so roll it out in two steps that never break the live site: first the schema and site accept either and ingest publishes the date; after the next ingest, drop the instant.

**Done when:**
- [ ] Check: `pnpm ingest <export> --dry-run` writes a manifest whose last update is a date
- [ ] Home reads "Updated" with the day only
- [ ] No outage between the steps

**Refs:** [09-architecture-review.md](../research/09-architecture-review.md), [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-168 — Load cost: shared facts, cached views, and ADR-007's trigger

**Labels:** `area:stats`, `area:web`, `type:chore`
**Epic:** CH-084

Every page load works out badges, records and the belt on the visitor's device. Measured on the real data and on a year of it (research/09): badges 58–80 ms now and about 150 ms at a year, near ADR-007's 100 ms trigger. Before deciding on awards at ingest (CH-139): make core's `Facts` arrays readonly and drop the copies in `siteFacts`, so the views cached per results array (`puzzleDays`, `standingsByDay`, `walkBelt`, `contenderHistory`) are built once per load, not twice; cache `byPuzzle`, `streakDays` and `debuts` the same way; scope `bestWeek` once by week and player instead of filtering every result twice per week and player (15 ms now, 110 ms at a year); then make `Result`, `Player` and `Reign` readonly on `SiteData`. Re-measure and record the numbers in the pull request.

**Done when:**
- [ ] Check: the benchmark in the pull request shows load-time stats before and after, now and at a year
- [ ] Each view cached per results array is built once per load
- [ ] `Facts` arrays and `SiteData`'s records are readonly
- [ ] ADR-007 updated with the new numbers, or CH-139 started if the trigger is still met

**Refs:** [09-architecture-review.md](../research/09-architecture-review.md), [03-scoring-stats-badges.md](../research/03-scoring-stats-badges.md)

### CH-171 — Shared helpers for days, keys, period addresses and names

**Labels:** `area:core`, `area:stats`, `area:web`, `type:chore`
**Epic:** CH-084
**Blocks:** CH-169, CH-170

The same small helpers are written by hand (research/09): days between two dates and the day after or before (about 15 places in stats and web), day-range loops (3), the result key `game|puzzle|player` and puzzle key `game|puzzle` (about 10, across ingest, schema, stats and web), "the latest period goes without `at`" (5, with `player-scores` building its URL by hand while `feudHref` exists), a player's name with "Unknown" (7), and a game's name with its puzzle number (5). Add `daysBetween`, `addDays` and a day range to `core/dates.ts`, `resultKey` and `puzzleKey` to core, a `periodView` helper beside `periodFromAddress` with `playerHref` taking a view, `playerName` on `SiteData` beside `gameName`, and `puzzleTitle` beside `puzzleNumber`, and use them everywhere. Give the head-to-head tally one vocabulary: `Matchup`'s `wins/losses/ties` and the feud's `won/lost/tied` become one, with one shared-puzzle count and one way to say a tally aloud.

**Done when:**
- [ ] Check: `git grep` finds none of the hand-written forms listed in research/09
- [ ] Each helper has a test
- [ ] One tally shape across stats and web

**Refs:** [09-architecture-review.md](../research/09-architecture-review.md)

### CH-169 — List, table and stat tile components

**Labels:** `area:web`, `type:chore`
**Epic:** CH-084
**Blocked by:** CH-171 (Shared helpers for days, keys, period addresses and names)

A repeated look is a component, but the list card (`divide-y rounded-2xl border bg-card` and its row padding) is written by hand about twelve times, three "card per row" lists have drifted apart, and the home and game leaderboards each build the same table (research/09). Add a `List` with a divided and a cards variant and a `ListRow` with an optional link, a `StandingsTable` that takes its columns, a wide and a button variant of `StatTile` in place of the exported `statTile()` class string, one segmented control for the period picker and the activity chart, a `TooltipBox` for the hand-drawn tooltips, and shared axis and grid props for the charts, whose tick sizes have drifted between 11 and 12.

**Done when:**
- [ ] Check: `pnpm dev`, every list, leaderboard, stat tile and chart looks as before or better, at 420 px and 1,280 px
- [ ] `git grep "divide-y rounded-2xl border bg-card"` finds only the component
- [ ] No exported class strings

**Refs:** [09-architecture-review.md](../research/09-architecture-review.md), [README.md](../design/README.md)

### CH-170 — Stats out of the pages

**Labels:** `area:web`, `area:stats`, `type:chore`
**Epic:** CH-084
**Blocked by:** CH-171 (Shared helpers for days, keys, period addresses and names)
**Blocks:** CH-174

Pages compute their own stats (research/09). `feud-page.tsx` is 653 lines: move the pair selection and the first shared result into `lib/feud.ts` with tests, split the record card, day games and closest races into their own files, and give `RecordCard` one `days` variant instead of three props derived from the period. Move `today-card.tsx`'s lineup into `lib/` with tests, and the belt and rise-and-fall pages' date logic likewise. Move the pure stats in web `lib` to `packages/stats`: `finisher`, `rivals`, `bestGames`, `gameAverages`, `ratingTrend`, the feud's runs and closest races (reusing `headToHead`'s counting), `groupFails`, `groupDays`, and the contender of the last full day now inline in `loadSiteData`. Split `belt.ts` into day standings, title history and main event, and drop its glue (the standings built twice in `mainEvent`, `puzzleDays` rebuilt for one day, every ordered pair matched twice).

**Done when:**
- [ ] Check: `pnpm dev`, the feud, Home, belt, rise and fall and player pages show the same as before
- [ ] No page component over 300 lines
- [ ] Each moved function has a test in its new package

**Refs:** [09-architecture-review.md](../research/09-architecture-review.md), [04-architecture-and-stack.md](../research/04-architecture-and-stack.md)

### CH-172 — Parser helpers

**Labels:** `area:games`, `type:chore`
**Epic:** CH-084

Parser boilerplate a helper should absorb (research/09): the sticky read straight after a header is written out 13 times while Kabloom has the helper (`after`); 11 parsers hand-write their link pattern; and line helpers exist in four copies (`britannica.ts`, `geogames.ts`, Krillion, The Loop). Move `after` and the line helpers to `_text`, add a link-line pattern builder, and use them in every parser. Snapshots prove nothing changed.

**Done when:**
- [ ] Check: `pnpm test` passes with no snapshot changed
- [ ] No parser sets `lastIndex` itself
- [ ] No parser writes its own `(?:https?:\/\/)?(?:www\.)?` pattern

**Refs:** [09-architecture-review.md](../research/09-architecture-review.md), [07-game-catalog.md](../research/07-game-catalog.md)

### CH-173 — Ingest hardening

**Labels:** `area:ingest`, `type:chore`
**Epic:** CH-084

From research/09: split `ingestWith` (about 210 lines: pre-flight checks, import and build, the summary, publishing) and stop building `summary` twice; validate `--tz` up front with `timeZoneSchema` in all three CLIs, share their path and zone setup, and stop catching every `RangeError`; write each data file to a temporary name and rename it, the manifest last; read the published files' result keys loosely, so a malformed or older file neither crashes nor silences the "removed" report; wrap store errors in a `StoreError` the CLI prints and use `PRAGMA user_version` for migrations; reuse the published field schemas in `aliases.ts` instead of repeating their limits; share the text-outside-shares cut between the chat count and the unknown-score report; and move `mask` out of `export/inspect` so the leak check doesn't load every parser.

**Done when:**
- [ ] Check: `pnpm ingest <export> --dry-run` on the real export gives the same summary as before
- [ ] `pnpm ingest --tz Mars/Base` names `--tz` in its error
- [ ] Each change has a test

**Refs:** [09-architecture-review.md](../research/09-architecture-review.md), [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-174 — Names that say what they hold

**Labels:** `area:web`, `area:stats`, `area:ingest`, `type:chore`
**Epic:** CH-084
**Blocked by:** CH-170 (Stats out of the pages)

A count ends in `Count`, and one word means one idea (research/09). Rename the counts that read as lists (`ChampionTime.reigns`/`days`, `worstOffenders().fails`, `ProfileWeek.games`/`played`, `CardGame.recent`, the belt standing's `opponents`/`puzzles`, `GroupDay.fails`, `UnknownGroup.count`/`senders`, the export summary's counts); give the two `Standing` types and the two `RECENT_DAYS` their own names; call badge holders earners, as the vocabulary does; rename the export reader's `Entry`; and add the words the code uses but the vocabulary lacks (standing, unplaced, overlap, claim). Published fields keep their names.

**Done when:**
- [ ] Check: `git grep` finds none of the old names
- [ ] docs/vocabulary.md lists every word used

**Refs:** [09-architecture-review.md](../research/09-architecture-review.md)

### CH-175 — CI, dependencies and the leak check

**Labels:** `area:infra`, `area:ingest`, `type:chore`
**Epic:** CH-084

From research/09: pin `actions/checkout`, `actions/cache`, `upload-pages-artifact` and `deploy-pages` to SHAs with a version comment, as `mise-action` is; add Dependabot for GitHub Actions and npm; bump what is behind (Next, TypeScript, Oxlint, lucide, Base UI, pnpm); close the phone rule's gaps (nine-digit national numbers, seven-digit local numbers, digits glued to a letter) and re-run it on the repo; decide whether knip joins `pnpm check` and, with it, whether exports used only in their own file go; and make an additive schema change say "reload" to a tab opened before the deploy, or note in `version.ts` that strict schemas make it break.

**Done when:**
- [ ] Check: CI passes with every action pinned to a SHA
- [ ] `pnpm leak-check` flags the new phone shapes in a test and passes on the repo
- [ ] Dependabot configured

**Refs:** [09-architecture-review.md](../research/09-architecture-review.md), [04-architecture-and-stack.md](../research/04-architecture-and-stack.md), [02-data-pipeline-and-privacy.md](../research/02-data-pipeline-and-privacy.md)

### CH-176 — Web leftovers from the architecture review

**Labels:** `area:web`, `type:chore`
**Epic:** CH-084

Small web findings from research/09: a lifespan run's dates can't be reached by keyboard and its screen-reader summary gives only the first and last day; The Card's stretched link shows focus only on the name; The Card's row holds a second link (Play) without the exception written down, while `FeudLink` still advises it; `today-card.tsx` builds avatar and name by hand six times instead of `PlayerName`; the badges page mirrors the hash with an effect and scrolls a second time after `WhenReady` has; the data client has no fetch timeout; `period-address.ts` and `loadSiteData` have no tests; existing helpers (`whole`, `atMostOneDecimal`, `orDash`, `cn`) are not used where they fit; and the "Title" tab label is written twice.

**Done when:**
- [ ] Check: `pnpm dev`, a lifespan run's dates by keyboard and a screen reader, and The Card's focus ring at 420 px
- [ ] Each item fixed, or declined in the pull request

**Refs:** [09-architecture-review.md](../research/09-architecture-review.md)
