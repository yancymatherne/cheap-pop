# Cheap Pop — research and decisions

> Daily puzzle scores, for the cheap pop.

Cheap Pop is a hobby project for a small group of friends who post daily puzzle results (Wordle, Connections, Strands, the Mini and ~20 others) in a WhatsApp group chat. It turns those pasted results into leaderboards, player and game stats, a title belt, badges and a year-in-review, published as a free static site on GitHub Pages.

These notes capture the brainstorming and decisions made before any code was written (December 2026). They are the source material for the project plan and GitHub issues.

## Documents

| # | Doc | What it covers |
|---|-----|----------------|
| 01 | [Overview and requirements](01-overview-and-requirements.md) | Goals, users, constraints, non-goals, v1 scope |
| 02 | [Data pipeline and privacy](02-data-pipeline-and-privacy.md) | WhatsApp export ingestion, raw store, parsing, aliases, anonymous names, publish guardrails |
| 03 | [Scoring, stats and badges](03-scoring-stats-badges.md) | Points tables, head-to-head, Puzzler Rating, leaderboards, title belt, badges, extensibility model |
| 04 | [Architecture and stack](04-architecture-and-stack.md) | Monorepo layout, game folders, plugin registries, Next.js static export, data loading, GitHub Pages + Actions |
| 05 | [Features and UX](05-features-and-ux.md) | Screens, maps and time zones, year in review, recap image, rivalry, trends, hall of fame, dark mode, wrestling theme |
| 06 | [Open questions](06-open-questions.md) | Decisions still to make |
| 07 | [Game catalog](07-game-catalog.md) | Real share samples per game, parsing rules, families, data-model implications |
| 08 | [UX and product review](08-ux-product-review.md) | The whole site reviewed at the end of M6: strengths, weaknesses, wrestling names, bigger ideas; each finding an M7 issue |
| 09 | [Architecture review](09-architecture-review.md) | The whole system reviewed in M8: boundaries, data model, performance, privacy and security, errors, tests, build and maintainability; each finding fixed, an M8 issue, or declined |

Mockups live in [`../design`](../design/README.md).

## Decisions at a glance

- **Free to run.** GitHub Pages (public repo), GitHub Actions on standard runners, and the owner's laptop for ingestion. No servers, no paid services.
- **v1 ingestion is manual.** Export the WhatsApp chat (without media) and run a local CLI. No cron and no live WhatsApp reading in v1.
- **Privacy first.** Raw messages, phone numbers, WhatsApp IDs and real names never leave the laptop. Only derived, nickname-keyed data is published, behind a schema whitelist and a leak check.
- **Raw text is kept locally** in SQLite so every result can be re-parsed when parsers improve or new games are added.
- **Unknown senders get stable, random cute names** ("Sleepy Otter"). Multiple numbers can be merged into one player by hand; nothing merges automatically.
- **Data is separate from the app.** Same branch, separate folders. The app never imports data at build time; it fetches `data/*.json` at runtime through a small data client, so data commits and app commits never mix.
- **Days never change after the fact.** A day's scores depend only on data up to that day plus fixed rules. Changing an algorithm (versioned) may recompute history; new data never does.
- **Scoring:** per-game fixed points tables, same-day head-to-head wins, and a passer-rating-style **Puzzler Rating** (max 158.3): solve %, points per result, perfect %, botch % from totals over any span (day, week, season, career). Activity is tracked separately from skill.
- **One folder per game** holds its parser, points table, metadata, play URL and any game-specific badges.
- **Stack:** TypeScript everywhere, pnpm workspaces, Next.js static export, shadcn/ui, Recharts as the only chart library, d3-geo for the map, zod for contracts, vitest for tests.
- **Mobile first**, desktop must also look good. Light/dark mode follows the OS by default.
- **Colorblind-friendly** (one player is red-green colorblind): color is never the only signal, Okabe–Ito-based player colors, ▲/▼ with blue/orange, and game colors left exactly as the games show them.
- **Stable identity:** permanent random player IDs internally; links use readable slugs that survive renames and merges. Game IDs are permanent slugs.
- **Exports can be partial** (e.g. after a phone replacement). The local store is an append-only union of every export.
- **Avatars** start as initials; the current champion's avatar wears the belt.
- **The Card** is a page of play links for every game, replacing the Games tab.
- **Name:** Cheap Pop (`cheap-pop`), with a light pro-wrestling theme (title belt, badges like Squash Match and Kick Out).
