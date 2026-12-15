# 04 — Architecture and stack

## Repository layout

One repo, one branch. Code and data are separate **folders**, never separate branches.

```
cheap-pop/
├─ apps/
│  ├─ web/                 Next.js static export; contains no data
│  └─ ingest/              Local CLI: export → SQLite → data/
├─ packages/
│  ├─ core/                Facts types, define* helpers, shared helpers (streaks, countWhere…)
│  ├─ schema/              zod contract for facts and published data files
│  ├─ games/
│  │  └─ src/
│  │     ├─ define.ts      defineGame() + GameDef type
│  │     ├─ registry.ts    explicit list of all games
│  │     ├─ wordle/
│  │     │  ├─ index.ts    defineGame({...})
│  │     │  ├─ parse.ts
│  │     │  ├─ achievements.ts   (optional, game-specific)
│  │     │  ├─ parse.test.ts
│  │     │  └─ fixtures/   anonymized sample messages
│  │     └─ connections/ …
│  └─ stats/
│     └─ src/
│        ├─ metrics/  achievements/  records/  stories/   one file each
│        └─ registry.ts    generic definitions + each game's definitions
├─ data/                   Published JSON only, written by ingest
└─ docs/
   ├─ research/            This folder
   └─ design/              Mockups
```

Dependency direction (enforced with Oxlint restricted-import rules in `.oxlintrc.json`):

```
core  ←  schema  ←  games  ←  stats  ←  apps
```

## One folder per game

A single place to add a game: parser, points table, metadata, play link and any game-specific achievements, records or stats.

```ts
export default defineGame({
  id: "wordle",
  name: "Wordle",
  url: "https://www.nytimes.com/games/wordle/",
  tags: ["guesses"],
  puzzle: { kind: "numbered", epoch: "2021-06-19" },  // or { kind: "dated" }
  better: "lower",
  parse,                           // from ./parse: finds every share in a message
  points: { version: 1, of: (share) => table[share.attempts ?? "X"] },
  botch: (share) => !share.solved || share.attempts === 6,
  achievements,                    // optional, from ./achievements
});
```

The fields and the conventions for adding a game are documented in [`packages/games/README.md`](../../packages/games/README.md).

- **Puzzle identity** is either **numbered** (`epoch` maps puzzle number → date, e.g. Wordle) or **dated** (the share text carries a date such as "September 3rd" with no number or year; the year is inferred from the message timestamp, with care around New Year).
- **Game families:** games built on one engine share one format (e.g. GeoSports, GeoHistory and GeoScreen, which share "<Name> · <date> <score> / 1,000" plus one colored circle per question). A family parser lives in `games/src/_families/<family>.ts`; each game folder uses it with its own name, URL, max score, points mapping, perfect rule and botch cutoff.
- The **registry is an explicit import list** (type-safe, works with Next). A test asserts every game folder is registered.
- `pnpm new:game <id>` scaffolds the folder, a stub, a test and a fixtures folder.
- Removing a game = delete its folder and its registry line.
- The same pattern (one file per definition, explicit registry, completeness test) applies to stats plugins.

## Stack

| Concern | Choice | Notes |
|---------|--------|-------|
| Language | TypeScript everywhere | One language for the CLI, shared packages and the web app |
| Workspace | pnpm workspaces | Turborepo only if builds get slow |
| Runtime (CLI) | Node 26 (`mise.toml`), `tsx` | No build step for the CLI |
| Local store | `node:sqlite` | Built into Node, so no native module to build |
| Export parsing | Own reader in `apps/ingest` | `whatsapp-chat-parser` was last released in 2024 and reads timestamps in the laptop's zone, not the exporting phone's |
| Validation | `zod` | Parser outputs, published schema, client-side validation on load |
| Config | `yaml` | `aliases.yaml` |
| Dates | Temporal, via `temporal-polyfill` from core (ADR-006) | IANA zones and DST; a puzzle date is a `PlainDate`. Native where the browser has it |
| Lint and format | Oxlint (type-aware) + Prettier | ESLint's TypeScript support does not accept TypeScript 7 |
| Tests | `vitest` | Snapshot tests per parser against real anonymized fixtures |
| Web framework | Next.js, `output: 'export'` | Owner knows Next; static HTML/JS to `out/` |
| UI | shadcn/ui + Tailwind | Data Table (TanStack) for leaderboards |
| Charts | **Recharts only** | Via shadcn Chart components |
| Heatmaps / calendar | Hand-rolled CSS grid + shadcn Tooltip | ~40 lines; no extra chart library |
| Map | `d3-geo` + `world-atlas` topojson → SVG | No tiles, no keys; crop to the North Atlantic |
| Theme | `next-themes` | System / Light / Dark, no flash on load |

Alternatives considered and set aside: Observable Framework (great for reports, but a separate app model), Observable Plot alongside Recharts (two chart libraries), nivo, Vite (Next is already familiar), tile maps such as mapcn or shadcn-map (wrong tool for four city pins).

## Data loading

- The app **never imports data at build time**. Built HTML/JS is identical whatever the data is.
- A small **data client** (`api.getResults({ from, to })`, `api.getChatDays({ from, to })`, `api.getManifest()`) fetches `data/*.json` at runtime, validates against the shared zod schema, and fails loudly on a `schemaVersion` mismatch.
- Split files (`manifest.json`, `game-results-<year>.json`, `chat-stats-<year>.json`) act like endpoints and can load lazily: a query fetches only the years its date range touches.
- Swapping in a real backend later changes only the data client.
- Routes use query strings with readable slugs (`/player?p=dave`, `/game?id=wordle`), so new players and games need no rebuild. The data client resolves a player slug (current or past) to the permanent ID; old slugs and merged players land on the right page and the address bar is updated to the current slug. A custom `404.html` is the fallback.
- Derived stats (leaderboards, badges, records, stories) are computed in the browser from facts by `packages/stats`. Anything heavy can move to the ingest step without code changes, since it is the same package.

## Next.js static export notes

- `output: 'export'`, `basePath: '/cheap-pop'` (project site), `images: { unoptimized: true }`.
- No API routes, server actions, middleware or ISR.
- Charts are client components (`"use client"`).

## Hosting and CI

- **GitHub Pages** project site at `https://<user>.github.io/cheap-pop`. Free on public repos.
- **Publishing source: GitHub Actions** (Settings → Pages → Source). Not a `gh-pages` branch, so no built files are ever committed.
- Workflow on push to `main`: CI → install → `next build`, which copies `data/` into `out/data/` through the `apps/web/public/data` symlink → `actions/upload-pages-artifact` → `actions/deploy-pages`.
- Optional: cache the Next build so a data-only push just republishes with new JSON.
- **GitHub Actions** on standard runners are free and unlimited for public repos (2026 pricing change did not affect public repos). Avoid larger runners, which are always billed.
- CI also runs: typecheck, lint (including import boundaries), vitest, registry completeness tests and the leak check over `data/` and fixtures.
- Repo settings: push protection / secret scanning on; a ruleset on `main` requires the CI check. Ingest's data commits push to `main` directly.

## Local operation (v1)

```
pnpm ingest <export.txt> [--dry-run] [--yes]
```

Reads the export, updates `~/.cheap-pop/raw.sqlite`, re-parses everything, writes `data/`, validates, leak-checks, summarizes, and commits/pushes `data/` only after confirmation.
