# ADR-001: Foundational decisions

- **Status:** Accepted
- **Date:** 2026-12-08
- **Issue:** [#7](https://github.com/yancymatherne/cheap-pop/issues/7)

## Context

Cheap Pop turns the daily puzzle results a small group of friends post in a WhatsApp chat into leaderboards and stats. Before any code was written, the brainstorming in [`docs/research`](../research/README.md) settled a set of decisions that everything else is built on. This ADR records them in one place. The research docs hold the detail and the reasoning at length.

The constraints behind them ([01](../research/01-overview-and-requirements.md)):

- It is a hobby project with one owner, and it must cost nothing to run.
- The source data is a private group chat. Phone numbers, WhatsApp IDs, real names and non-score messages must never be stored in GitHub or shown on the site.
- The audience is the friends themselves, mostly opening links from WhatsApp on their phones. One of them is red-green colorblind.
- Games come and go, and their share formats change, so adding a game has to be cheap.

## Decision

### 1. Free hosting, no servers

The site is a static export served by GitHub Pages from a public repo, built and deployed by GitHub Actions on standard runners. Ingestion runs on the owner's laptop. There are no servers, accounts, databases in the cloud or paid services. ([04](../research/04-architecture-and-stack.md))

### 2. Privacy rules

- Raw messages, phone numbers, WhatsApp IDs and real names never leave the laptop. The raw store (SQLite) and `aliases.yaml` live in `~/.cheap-pop`, outside the repo, and `.gitignore` covers them anyway.
- Only derived, nickname-keyed data is published. Unknown senders get a stable random name.
- Publishing is guarded by a strict schema whitelist (any unlisted field fails) and a leak check that scans published data and test fixtures for phone-number-like strings and known real names, locally before every commit and in CI.
- Location is published at city precision at most.

([02](../research/02-data-pipeline-and-privacy.md))

### 3. Data is separate from the app

Code and data live in the same branch in separate folders. The app never imports data at build time: it fetches `data/*.json` at runtime through a small data client and validates it against the shared schema. Derived stats are computed in the browser from published facts. A day's scores depend only on data up to that day plus versioned rules, so new data never rewrites history. ([04](../research/04-architecture-and-stack.md), [03](../research/03-scoring-stats-achievements.md))

### 4. Stack

- TypeScript everywhere, in a pnpm workspace: `apps/web`, `apps/ingest`, `packages/{core,schema,games,stats}`, with dependencies flowing one way, `core ← schema ← games ← stats ← apps`.
- Workspace packages ship TypeScript source with no compile step; Next, tsx and vitest compile it on the fly.
- Web: Next.js static export, Tailwind and shadcn/ui, Recharts as the only chart library, d3-geo for the map, next-themes for light and dark.
- zod for every contract, vitest for tests, with snapshot tests per parser against anonymized real samples.
- One folder per game holds its parser, points table, metadata and play link, registered in an explicit list.

([04](../research/04-architecture-and-stack.md))

### 5. Mobile first

Screens are designed for a phone-width viewport first and must also look good on desktop. Light or dark follows the OS by default. ([05](../research/05-features-and-ux.md), [design](../design/README.md))

### 6. Colorblind-friendly design

Color is never the only signal in Cheap Pop's own UI. Player colors come from a colorblind-safe set (Okabe–Ito based) and always appear with a name or initial; ups and downs use ▲/▼ with blue and orange, never red and green. Game colors are left exactly as the games show them, with the result always given as text. ([05](../research/05-features-and-ux.md))

## Alternatives considered

- **A hosted backend or database.** Would allow live updates and server-side stats, but costs money or ties the project to a free tier, and puts private data on someone else's machine.
- **Live WhatsApp integration or a bot.** Removes the manual export, but unofficial APIs carry ban risk. Deferred, not rejected.
- **Importing data at build time.** Simpler pages, but every data update would need a rebuild and data commits would be tangled with app commits.
- **Data on a separate branch.** Keeps history tidy but makes local development and deploys harder than separate folders do.
- **Other web stacks.** Observable Framework, Vite, a second chart library (Observable Plot, nivo) and tile-based maps were set aside; the reasons are in [04](../research/04-architecture-and-stack.md).

## Consequences

- Running costs are zero and there is nothing to operate, but the repo and the site must be public, so everything in `data/` is world-readable. The privacy guardrails are load-bearing, and git history is hard to scrub, so they have to run before commits rather than after.
- Updates are manual: nothing appears on the site until the owner exports the chat and runs the ingest command.
- With no server, there are no accounts, no per-user settings beyond the browser, and all stats are computed client-side from the published files.
- The one-way dependency rule and the game-per-folder layout make adding a game or a stat a local change, at the cost of some ceremony (registries, completeness tests, lint boundaries).
- Avoiding red and green and leaving game colors alone limits the palette and requires checking every screen with a colorblindness simulator.

## Revisit when

A decision here is replaced by a later ADR that names the section it supersedes. Known candidates are scheduled or live ingestion, and moving heavy stats from the browser to the ingest step.
