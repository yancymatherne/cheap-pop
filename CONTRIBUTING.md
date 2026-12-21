# Contributing to Cheap Pop

Cheap Pop is a hobby project with one owner, but it is built to be easy to pick up. This page covers setup, the everyday commands, and the few rules that matter.

## Setup

You need [mise](https://mise.jdx.dev), which installs the pinned Node version from `mise.toml` and pnpm's from `packageManager` in `package.json`.

```
mise install
pnpm install
```

Without mise, install Node 26 and any recent pnpm; pnpm switches itself to the version pinned in `package.json`.

## Commands

Run these from the repo root.

| Command          | What it does                                                                |
| ---------------- | --------------------------------------------------------------------------- |
| `pnpm dev`       | Starts the web app at http://localhost:3000/cheap-pop                       |
| `pnpm check`     | Everything CI runs: typecheck, lint, format check, tests, leak check, build |
| `pnpm typecheck` | Type-checks every package                                                   |
| `pnpm lint`      | Oxlint, including the package boundary rules                                |
| `pnpm format`    | Formats with Prettier (`pnpm format:check` only checks)                     |
| `pnpm test`      | Runs the tests once (`pnpm test:watch` to watch)                            |
| `pnpm build`     | Builds the static site into `apps/web/out`                                  |

## Privacy: the one rule that cannot bend

This repo and the site are public, and git history is hard to scrub.

- **Never commit** real names, phone numbers, WhatsApp IDs, chat exports, the SQLite store or `aliases.yaml`. They belong in `~/.cheap-pop`, outside the repo.
- **Never paste** chat text that is not a puzzle result into code, fixtures, issues, pull requests or screenshots.
- **Fixtures** are real share texts with every name removed.

The full rules are in [`docs/research/02-data-pipeline-and-privacy.md`](docs/research/02-data-pipeline-and-privacy.md).

## How work flows

1. **Pick an issue.** Work is planned as issues, grouped into milestones, each with a "Done when" checklist. An issue can start once the issues blocking it are closed. The next issue is the first open sub-issue of the current milestone's epic whose blockers are closed: the epic lists them in the plan's order, which `create_issues.py` applies (re-run it for the milestone after changing the order in `issues_src.py`).
   - **Every issue can be checked.** Its checklist has a "Check:" line saying what to run and what you will see, so a pull request is never only "the tests pass". An issue that cannot name one is reshaped until it can. Epics and decisions are exempt; `create_issues.py` refuses any other issue without one.
2. **Branch** from `main` as `<issue number>-<short-name>`, for example `7-repo-hygiene`.
3. **One issue is about one pull request.** The pull request template asks for a summary, the issue's checklist and what you tested. Start the description with `Closes #<issue>`.
4. **Review your own change** with the checklist below before asking for a review.
5. **CI must pass.** `main` only accepts changes whose CI check is green. Run `pnpm check` before pushing to see the same result locally.
6. **Squash and merge.** Each pull request lands on `main` as one commit, and merging deploys the site.

The repo owner can push to `main` directly. That exists for one case: the ingest command committing `data/`, which is guarded by the leak check rather than by review.

When something has to differ from what the issue says, say so in the pull request, and comment on the issue if the reason will matter later.

### Opening issues

Use a template: **Feature**, **Bug**, **Decision**, **New game** or **Discover**. Every issue gets one `type:` label (the templates set it) and one or more `area:` labels.

| Label                                                                                         | Use                  |
| --------------------------------------------------------------------------------------------- | -------------------- |
| `area:infra`, `area:core`, `area:ingest`, `area:games`, `area:stats`, `area:web`, `area:docs` | Where the work lives |
| `type:epic`, `type:feature`, `type:chore`, `type:decision`, `type:discover`, `type:bug`       | What kind of work    |

### Finishing a milestone

When the last issue in a milestone closes:

1. Review everything the milestone built (`git diff` from the previous release), the README and docs included. Fix what blocks the release in a pull request first; put the rest in an issue for a later milestone.
2. Close the milestone's epic issue; GitHub does not close it when its sub-issues close.
3. Close the milestone.
4. Create a release from `main`. The version's minor number is the milestone number (`v0.0.0` for M0, `v0.1.0` for M1), the title is the milestone name, and the notes are GitHub's generated list plus a sentence on what the milestone delivered:

   ```
   gh release create v0.1.0 --target main --title "M1 Thin end-to-end (GeoSports)" --generate-notes --notes "<what it delivered>"
   ```

A release is a marker, not a deployment: the site is published on every push to `main`.

## Reviewing your own change

Before asking for a review, read the whole diff as a reviewer would and go through this list. `pnpm check` and screenshots show that the change works. They are not a review. Say in the pull request's Self-review section what the list turned up.

- **Reuse before writing.** Search for an existing component or helper before writing new markup or logic: `PlayerName` for a player's name, `Section` for a titled part of a page, `mean` for an average, the site data's `gameName` for a game's name. The third time an expression appears, make it shared.
- **A repeated look is a component.** When two places should look the same, share a component, not an exported class string. A string shares the colors and lets everything else drift.
- **Variants over free options.** A shared component offers a few named variants, not separate size, type and layout props that combine into looks nobody designed. Let its type rule out the combinations that make no sense.
- **Names say what they hold.** `playerAverage`, not `player`. A count ends in `Count`, so it can't be read as a list.
- **Data types carry their key, not their display.** A record includes what identifies it, such as its `game`, so callers don't rebuild it from a Map. Values only a display needs, like a name or a 0 standing in for "none" so a chart can draw, stay in the component. Keep "none" (`undefined`) apart from 0.
- **No glue.** No `!` to paper over a lookup, no unpacking an object only to rebuild it, no working out every case only to throw most away.
- **No throwaway collections.** Avoid chains that build arrays and Maps only to read them once. A plain loop is fine when it reads more clearly.
- **One destination per tappable row.** When a row is a link, nothing inside it is another link. Name any UX choice in the pull request rather than making it silently.
- **Mind the other open pull requests.** Before opening one, check what is already open, and don't open one that edits the same files as another. Whether a change joins an open pull request or gets its own is a judgment: weigh how related it is against how many are already waiting.

## Code layout

```
apps/web        Next.js static export; contains no data
apps/ingest     Local CLI: export → SQLite → data/
packages/core   Shared types and helpers
packages/schema zod contracts for facts and published files
packages/games  One folder per game: parser, points, metadata
packages/stats  Metrics, leaderboards, badges, records
data/           Published JSON only, written by ingest
```

Dependencies flow one way: `core ← schema ← games ← stats ← apps`. A package imports only from packages to its left, always by name (`@cheap-pop/core`), never by relative path. Lint enforces this.

Every push to `main` deploys the site and `data/` together, so a change to the published schema must still read the data already on `main`. Add a field as optional; once ingest has run from `main` and every file carries it, a later change can make it required. To remove a field, first make it optional and stop writing it; remove it from the schema once ingest has run and no file carries it, since the schemas reject unknown fields.

Packages ship TypeScript source and have no build step. The architecture is described in [`docs/research/04-architecture-and-stack.md`](docs/research/04-architecture-and-stack.md).

## Tests

Tests sit next to the code as `*.test.ts` and run with Vitest. Parsers are tested with snapshots: feed in a sample, snapshot the parsed result. To accept an intended change, run `pnpm test -u` and review the snapshot diff before committing. CI never writes snapshots; a missing or changed one fails.

## Adding a game

Open a **New game** issue with anonymized samples. Each game lives in its own folder under `packages/games/src` with its parser, points table, metadata and tests, and is added to the registry. Formats seen so far are in [`docs/research/07-game-catalog.md`](docs/research/07-game-catalog.md).

Start with `pnpm new:game <id>`. It creates the folder with a `defineGame` stub, a parser stub, a test file and a fixtures folder, and adds the game to the registry. The result passes `pnpm check` as it is; every field in the stub is a placeholder to replace. Then add fixtures, write the parser and check the game's page with `pnpm dev` (see [`packages/games/README.md`](packages/games/README.md)). To undo, delete the folder and its two lines in `registry.ts`.

## Vocabulary

One word per idea, the same in code, docs, issues and on the site: a badge, not an achievement; a place, not a rank. The words are in [`docs/vocabulary.md`](docs/vocabulary.md). Add a word there before using a new one.

## Decisions

Decisions that are cross-cutting, had a real alternative and cannot be explained by the code are recorded as ADRs. See [`docs/adr`](docs/adr/README.md) for the threshold, the template and the list so far.
