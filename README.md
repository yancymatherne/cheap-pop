# Cheap Pop

> Daily puzzle scores, for the cheap pop.

Cheap Pop turns the daily puzzle results a group of friends paste into a WhatsApp chat (Wordle, Connections, Strands, the Mini and about 20 others) into leaderboards, player and game stats, a title belt, badges and a year in review. It is a hobby project, published as a free static site on GitHub Pages.

## Status

**Planning stage: there is no application code yet.** The repo currently holds the research, design mockups and project plan that the build will follow. This README is a first draft and will be filled out as the code lands (see `CH-009` and `CH-092` in the [plan](docs/plan/issues.md)).

## How it will work

1. The owner exports the WhatsApp chat and runs one local command.
2. The export is merged into a local SQLite store that never leaves the laptop, and every stored message is re-parsed by one parser per game.
3. Derived, nickname-keyed results are written to `data/*.json`, behind a schema whitelist and a leak check.
4. A static Next.js site fetches that data at runtime and renders the boards, profiles and stats.

Raw messages, phone numbers, WhatsApp IDs and real names are never committed or published.

## Planned stack

TypeScript throughout, pnpm workspaces, Next.js static export, shadcn/ui, Recharts, d3-geo, zod and vitest. Hosting is GitHub Pages with GitHub Actions, so it costs nothing to run.

## Documentation

| Folder                                     | What is in it                                                                                                                                      |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`docs/research`](docs/research/README.md) | Requirements, data pipeline and privacy, scoring, architecture, features, open questions and the game catalog                                      |
| [`docs/design`](docs/design/README.md)     | Mobile-first mockups of every screen, with sample data. Clone the repo and open `docs/design/static/index.html` in a browser to click through them |
| [`docs/plan`](docs/plan/README.md)         | The work broken into milestones and issues, with dependency diagrams                                                                               |

## License

[MIT](LICENSE)
