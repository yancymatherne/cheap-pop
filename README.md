# Cheap Pop

> Daily puzzle scores, for the cheap pop.

[![Deploy](https://github.com/yancymatherne/cheap-pop/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/yancymatherne/cheap-pop/actions/workflows/deploy.yml)

**Live site: <https://yancymatherne.github.io/cheap-pop/>**

Cheap Pop turns the daily puzzle results a group of friends paste into a WhatsApp chat (Wordle, Connections, Strands, the Mini and about 20 others) into leaderboards, player and game stats, a title belt, badges and a year in review. It is a hobby project, published as a free static site on GitHub Pages.

## Status

Every game the group plays has a parser: GeoSports, GeoHistory, GeoScreen, MapTap, Connections, Tightrope, Revealed, digit.party, The Loop and Krillion. `pnpm ingest` reads a WhatsApp export into a local store, parses every game's results across the whole history, and publishes `data/` behind a schema whitelist and a leak check. Each result's points are its score out of the best possible. The live site has a basic page for each game, its leaderboard and latest results, and an Overall page comparing everyone by week, month or all time: total points, the passer-style Puzzler Rating, solve rate, streaks and same-puzzle head-to-head. The real screens, the title belt and badges come milestone by milestone; see the [open milestones](https://github.com/yancymatherne/cheap-pop/milestones).

## Quick start

You need [mise](https://mise.jdx.dev), which installs the pinned versions of Node (26) and pnpm (12) from `mise.toml`.

```
git clone https://github.com/yancymatherne/cheap-pop.git
cd cheap-pop
mise install
pnpm install
pnpm dev
```

Then open <http://localhost:3000/cheap-pop>.

Without mise, install Node 26 and any recent pnpm yourself; pnpm switches to the version pinned in `package.json`.

## Commands

Run these from the repo root.

| Command                            | What it does                                                                                                                              |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                         | Starts the web app with live reload                                                                                                       |
| `pnpm build`                       | Builds the static site into `apps/web/out`                                                                                                |
| `pnpm lint`                        | Lints, including the package boundary rules                                                                                               |
| `pnpm test`                        | Runs the tests once                                                                                                                       |
| `pnpm typecheck`                   | Type-checks every package                                                                                                                 |
| `pnpm format`                      | Formats the code with Prettier                                                                                                            |
| `pnpm check`                       | Everything CI runs: typecheck, lint, format check, tests, leak check, build                                                               |
| `pnpm ingest <file> [--dry-run]`   | Imports a WhatsApp export, rebuilds `data/`, checks it, and commits and pushes `data/` after asking (`--dry-run` stops before committing) |
| `pnpm inspect-export <file>`       | Summarizes a WhatsApp export without showing names or message text, including what each game reads                                        |
| `pbpaste \| pnpm parse-share`      | Shows what the game parsers read from a pasted message                                                                                    |
| `pnpm unknown-scores <export.txt>` | Prints the games in an export that no parser reads yet, most posted first, with counts and first/last seen. Local only                    |
| `pnpm leak-check`                  | Scans the repo's text files for phone numbers, mentions, hashes and the real names in `~/.cheap-pop`; also runs before every commit       |

## How it works

1. The owner exports the WhatsApp chat and runs one local command.
2. The export is merged into a local SQLite store that never leaves the laptop, and every stored message is re-parsed by one parser per game.
3. Derived, nickname-keyed results are written to `data/*.json`, behind a schema whitelist and a leak check.
4. The static site fetches that data at runtime and renders the boards, profiles and stats.

Raw messages, phone numbers, WhatsApp IDs and real names are never committed or published.

## Layout

```
apps/web         Next.js static export; the site
apps/ingest      Local CLI: export → SQLite → data/
packages/core    Shared types and helpers
packages/schema  zod contracts for facts and published files
packages/games   One folder per game: parser, points, metadata
packages/stats   Metrics, leaderboards, achievements, records
data/            Published JSON only, written by ingest
docs/            Research, design mockups, plan and decisions
```

Dependencies flow one way, `core ← schema ← games ← stats ← apps`, and lint enforces it. Everything is TypeScript, in a pnpm workspace. Every push to `main` is checked and then deployed to GitHub Pages.

## Documentation

| Where                                      | What is in it                                                                                              |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| [`CONTRIBUTING.md`](CONTRIBUTING.md)       | Setup, workflow, the privacy rule, tests, adding a game                                                    |
| [`docs/research`](docs/research/README.md) | Requirements, data pipeline and privacy, scoring, architecture, features, open questions, the game catalog |
| [`docs/design`](docs/design/README.md)     | Mobile-first mockups of every screen, with sample data. Open `docs/design/static/index.html` in a browser  |
| [`docs/plan`](docs/plan/README.md)         | The work broken into milestones and issues, with dependency diagrams                                       |
| [`docs/adr`](docs/adr/README.md)           | Decision records, and when to write one                                                                    |

## License

[MIT](LICENSE)
