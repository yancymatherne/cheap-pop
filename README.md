# Cheap Pop

> Daily puzzle scores, for the cheap pop.

[![Deploy](https://github.com/yancymatherne/cheap-pop/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/yancymatherne/cheap-pop/actions/workflows/deploy.yml)

**Live site: <https://yancymatherne.github.io/cheap-pop/>**

Cheap Pop turns the daily puzzle results a group of friends paste into a WhatsApp chat into leaderboards, player and game stats, a title belt and badges. It is a hobby project, published as a free static site on GitHub Pages.

|           | Home                                                                                                                                  | Player                                                                                                                                | Game                                                                                                                                                 | Title belt                                                                                                                                               |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Light** | <img src="docs/screenshots/home-light.png" alt="Home in light mode: the latest day's results and the weekly leaderboard" width="180"> | <img src="docs/screenshots/player-light.png" alt="A player's page in light mode: badges, rating, streak and belt status" width="180"> | <img src="docs/screenshots/game-light.png" alt="The Connections page in light mode: hardest day, the latest puzzle and the leaderboard" width="180"> | <img src="docs/screenshots/belt-light.png" alt="The title belt page in light mode: the champion, the number one contender and belt records" width="180"> |
| **Dark**  | <img src="docs/screenshots/home-dark.png" alt="Home in dark mode" width="180">                                                        | <img src="docs/screenshots/player-dark.png" alt="A player's page in dark mode" width="180">                                           | <img src="docs/screenshots/game-dark.png" alt="The Connections page in dark mode" width="180">                                                       | <img src="docs/screenshots/belt-dark.png" alt="The title belt page in dark mode" width="180">                                                            |

The names in the screenshots are the random nicknames the site publishes, not real names.

## Status

Every game the group plays has a parser: GeoSports, GeoHistory, GeoScreen, MapTap, Connections, Tightrope, Revealed, digit.party, The Loop, Krillion, catfishing.net and Kabloom. Each result's points are its score out of the best possible.

The site has:

- **Boards**: the latest day's leader and title matches, and a leaderboard and head-to-heads by day, week, month or all time, stepping back through earlier ones.
- **The Card**: today's games, and who has played each today.
- **Roster** and player pages: each player's rating, streaks, badges, head-to-heads and a calendar of when they played.
- **Games**: each game's latest puzzle, hardest days, leaderboard, every result by day with each player's form, and its own badges and records.
- **Title belt**: a champion decided by head-to-head on shared puzzles, with its history and records.
- **Badges**: wrestling-named badges for feats, streaks, upsets and botches, and game badges for each game, with the latest earned at the top.
- **Feud**: any two players head to head, game by game, over any day, week, month or all time.
- **Hall of fame** and **Botchamania**: all-time records, and the puzzles that beat everyone.

Next is a year in review, with the story engine behind it, and the rest of M8. See the [open milestones](https://github.com/yancymatherne/cheap-pop/milestones).

## How it works

```mermaid
flowchart LR
  A["WhatsApp export<br>(.txt)"] --> B[("Local store<br>~/.cheap-pop")]
  B --> C["Parsers<br>one per game"]
  N["aliases.yaml<br>sender → nickname"] --> D
  C --> D["data/*.json<br>schema + leak check"]
  D --> E["Static site<br>GitHub Pages"]
```

1. The owner exports the chat from WhatsApp and runs `pnpm ingest` on their laptop.
2. The export is merged into a local SQLite store, and every stored message is parsed again by one parser per game. Rebuilding from everything means a parser fix reaches old results.
3. Results are keyed by player ID and nickname, then written to `data/*.json`. Every file must pass a schema whitelist and a leak check first.
4. The site is a static export that fetches `data/` when it loads. A push to `main` deploys it.

### Privacy

The repo and the site are public, so only scores and nicknames leave the laptop. The export, the message store and `aliases.yaml`, which maps senders to nicknames, all live in `~/.cheap-pop`, outside the repo. Phone numbers, WhatsApp IDs, real names and chat text are never committed or published. The leak check also runs before every commit. A new sender gets a random nickname, never one derived from their number. More in [research/02](docs/research/02-data-pipeline-and-privacy.md).

## Ingesting a chat

1. In WhatsApp, open the group, choose **Export chat**, then **Without media**, and save the `.txt` in `~/.cheap-pop/exports`.
2. Try it without publishing:

   ```
   pnpm ingest ~/.cheap-pop/exports/<chat>.txt --dry-run
   ```

   This rebuilds `data/` as if the export were imported, runs the leak check, and prints a summary: messages imported, players (each new sender gets a random nickname), results per game, and which `data/` files changed. Run `pnpm dev` to see the result. It changes only `data/`: the store and `~/.cheap-pop/aliases.yaml` stay as they were, and the summary says how to undo `data/`.

3. Publish:

   ```
   pnpm ingest ~/.cheap-pop/exports/<chat>.txt
   ```

   This needs `main`, up to date with `origin`, and nothing else staged. It imports new messages into the store, adds new senders to `aliases.yaml`, and asks before committing and pushing `data/`; `--yes` answers for you. The push deploys the site.

4. To rename a new player first, answer no, edit `aliases.yaml` and run it again. You can rename a player, or merge two by moving one's senders and slugs onto the other and deleting its entry.

Export times are in the exporting phone's time zone, which ingest takes to be this computer's. Pass `--tz <IANA zone>` (for example `--tz America/Chicago`) if they differ. Ingesting the same export twice changes nothing. A newer export that overlaps an older one, even a partial one from a new phone, adds only what is new; ingest exports oldest first. If the new phone saves a contact under another name, ingest lists that name as a new player: add it to the existing player's `senders` in `aliases.yaml` and run again.

## Adding a game

```
pnpm new:game <id>
```

This creates `packages/games/src/<id>` with a `defineGame` stub, a parser stub, a test file and a fixtures folder, and adds the game to the registry. Add anonymized sample shares as fixtures, write the parser, and check the game's page with `pnpm dev`. The steps are in [`CONTRIBUTING.md`](CONTRIBUTING.md#adding-a-game) and [`packages/games/README.md`](packages/games/README.md).

## Quick start

You need [mise](https://mise.jdx.dev), which installs the pinned versions of Node (26, from `mise.toml`) and pnpm (12, from `packageManager` in `package.json`).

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

| Command                            | What it does                                                                                                                                                                          |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                         | Starts the web app with live reload                                                                                                                                                   |
| `pnpm build`                       | Builds the static site into `apps/web/out`                                                                                                                                            |
| `pnpm lint`                        | Lints, including the package boundary rules                                                                                                                                           |
| `pnpm test`                        | Runs the tests once                                                                                                                                                                   |
| `pnpm typecheck`                   | Type-checks every package                                                                                                                                                             |
| `pnpm format`                      | Formats the code with Prettier                                                                                                                                                        |
| `pnpm check`                       | Everything CI runs: typecheck, lint, format check, tests, leak check, build                                                                                                           |
| `pnpm ingest <file> [--dry-run]`   | Imports a WhatsApp export, rebuilds `data/`, checks it, and commits and pushes `data/` after asking (`--dry-run` changes only `data/`, not the store or aliases)                      |
| `pnpm inspect-export <file>`       | Summarizes a WhatsApp export without showing names or message text, including what each game reads                                                                                    |
| `pbpaste \| pnpm parse-share`      | Shows what the game parsers read from a pasted message                                                                                                                                |
| `pnpm unknown-scores <export.txt>` | Prints the games in an export that no parser reads yet, most posted first, with counts and first/last seen (`--min-posts`, `--min-days` to change how often: 3 on 2 days). Local only |
| `pnpm new:game <id>`               | Scaffolds a new game's folder and adds it to the registry                                                                                                                             |
| `pnpm leak-check`                  | Scans the repo's text files for phone numbers, mentions, hashes and the real names in `~/.cheap-pop`; also runs before every commit                                                   |

## Layout

```
apps/web         Next.js static export; the site
apps/ingest      Local CLI: export → SQLite → data/
packages/core    Shared types and helpers
packages/schema  zod contracts for facts and published files
packages/games   One folder per game: parser, points, metadata
packages/stats   Metrics, leaderboards, badges, records
data/            Published JSON only, written by ingest
docs/            Research, design mockups, plan and decisions
```

Dependencies flow one way, `core ← schema ← games ← stats ← apps`, and lint enforces it. Everything is TypeScript, in a pnpm workspace. Every push to `main` is checked and then deployed to GitHub Pages.

## Documentation

| Where                                      | What is in it                                                                                                                        |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| [`CONTRIBUTING.md`](CONTRIBUTING.md)       | Setup, workflow, the privacy rule, tests, adding a game                                                                              |
| [`docs/research`](docs/research/README.md) | Requirements, data pipeline and privacy, scoring and badges, architecture, features, open questions, the game catalog, the UX review |
| [`docs/design`](docs/design/README.md)     | Mobile-first mockups of every screen, with sample data. Open `docs/design/static/index.html` in a browser                            |
| [`docs/plan`](docs/plan/README.md)         | The work broken into milestones and issues, with dependency diagrams                                                                 |
| [`docs/adr`](docs/adr/README.md)           | Decision records, and when to write one                                                                                              |
| [`docs/vocabulary.md`](docs/vocabulary.md) | One word per idea: the terms used in code, docs, issues and on the site                                                              |

## License

[MIT](LICENSE)
