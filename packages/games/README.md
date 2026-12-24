# @cheap-pop/games

One folder per game. A game's folder is the single place that knows how to read that game's shares and how to score them.

```
src/
  define.ts        defineGame() and the GameDef type
  puzzle.ts        Puzzle identity: numbered or dated, and year inference
  registry.ts      The explicit list of all games
  _check.ts        The checks every registered game must pass
  _families/       Shared parsers for games built on one engine
  _text/           Shared text helpers: normalization, dates, emoji, keycap digits
  <game-id>/
    index.ts       export default defineGame({ ... })
    parse.ts       Finds the game's shares in a message
    parse.test.ts  Snapshot tests against the fixtures
    fixtures/      Real share texts, with every name removed
```

This package runs in the browser as well as in the ingest CLI, so game code must not use Node APIs. Tests may.

## Adding a game

`pnpm new:game <game-id>` does steps 1 and 3 and writes a stub for step 2, a parser stub, a test file and a fixtures folder (`scripts/new-game.ts`). By hand:

1. Create `src/<game-id>/`. The folder name is the game's permanent ID: lowercase, hyphen-separated, and never changed afterwards.
2. In `index.ts`, default-export a definition:

   ```ts
   import { defineGame } from "../define";
   import { parse } from "./parse";

   export default defineGame({
     id: "example-game", // same as the folder name
     name: "Example Game",
     icon: "🎲", // for its Perfect badge: an emoji no badge uses yet
     url: "https://example.com/play",
     tags: ["guesses"],
     puzzle: { kind: "numbered", epoch: "2026-01-01", epochNumber: 1 },
     better: "lower",
     parse,
     points: {
       version: 1,
       of: (share) => (share.solved ? 100 - ((share.attempts ?? 1) - 1) * 15 : 0),
     },
     score: {
       label: "guesses",
       max: 6,
       of: (result) => (result.solved ? result.attempts : undefined),
     },
   });
   ```

3. Add it to the list in `registry.ts`.

`registry.test.ts` fails if a folder is not in the list, if the list names a game with no folder, or if a definition's `id` differs from its folder name. It also runs every game through `_check.ts`: the published fields (`id`, `name`, `url`, `tags`) must pass the published `gameSchema`, and every share in the game's fixtures must get points from 0 to 100 and a score that is a number or `undefined`. `defineGame` itself checks only what the schema cannot: the puzzle epoch and the points version. Folders whose names start with `_` are not games and are skipped.

To remove a game, delete its folder and its registry line.

## What a definition holds

| Field                       | What it is                                                                                                                                                                                                      |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`, `name`, `url`, `tags` | What gets published about the game                                                                                                                                                                              |
| `puzzle`                    | How the game identifies its puzzles (below)                                                                                                                                                                     |
| `better`                    | Whether a higher or a lower raw score is better                                                                                                                                                                 |
| `parse(text)`               | Returns every share of this game found in a message, each with its `start` and `end` in the text                                                                                                                |
| `points`                    | `{ version, of(share) }`: the share's 0 to 100 points, the score out of the best possible (ADR-004), and a version to raise when the mapping changes                                                            |
| `score`                     | `{ label, max?, of(result) }`: the game's own number (GeoSports' 0 to 1,000, a Wordle's guesses). The game's page ranks and averages on it, in the direction of `better`; points are for comparing across games |
| `badges`                    | Optional badges that only make sense for this game, each with an unused `icon` and a one-sentence `rule` for the Badges page                                                                                    |

Points are the score out of the best possible (ADR-004), with `outOf(value, best)` from `src/points.ts`: GeoSports' score out of 1,000, a Wordle's guesses left out of 6. No curve: if the group is bad at a game, its points are low. A botch is the same for every game, a fail or under 40 points (`isBotch`), worked out from a result's points where it is needed, so a game does not declare one. Changing a game's rule means raising `version`, which is published as the game's `pointsVersion`.

`parse` scans the whole message, because one message can hold several shares mixed with chat. It should match only on the game's strong anchors, such as a header line or a domain, and end each share where the share format ends. A share says what the text says; the player, the resolved date and the points are added by ingest.

A share's `raw` and `meta` are published, so they hold only numbers, the game's emoji and words the parser chose, never text copied from the message. Anyone in the chat can type a share's header, so a day's category or subject copied from it could carry any text. Match such a line, then drop it, or keep it only when it is one of a known list (as Revealed keeps its categories).

## Puzzle identity

A result belongs to its puzzle's day, not to the day it was posted.

- **Numbered** games (`{ kind: "numbered", epoch, epochNumber? }`) carry a puzzle number. `epoch` is the date of puzzle `epochNumber`, which defaults to 0. Any known pairing of a number and its date works.
- **Dated** games (`{ kind: "dated" }`) carry a date, often with no year. `resolvePuzzle` picks the year that puts the date nearest to when the message was posted, so a December 31 puzzle posted on January 1 lands in the old year and a January 1 puzzle posted while it is still December 31 elsewhere lands in the new one. A date that cannot be placed within about six months of the post is rejected, not guessed.

A parser returns the puzzle as written, `{ number }` or `{ month, day, year? }`, and `resolvePuzzle(identity, ref, postedAt)` turns it into the puzzle key and date.

## Families

Some games run on one engine and share a format. The GeoGames (GeoSports, GeoHistory, GeoScreen) all post a header, a score out of 1,000, five round emojis and a domain, and differ only in name, link and themed emoji.

A family is one function in `src/_families/<family>.ts` that holds what the games share and takes what differs as its config:

```ts
// src/_families/score-out-of.ts
import { defineGame, type GameFamily } from "../define";

interface Config {
  id: string;
  name: string;
  icon: string;
  url: string;
  max: number;
}

export const scoreOutOf: GameFamily<Config> = (config) =>
  defineGame({
    id: config.id,
    name: config.name,
    icon: config.icon,
    url: config.url,
    tags: ["score"],
    puzzle: { kind: "dated" },
    better: "higher",
    parse: (text) => parseScoreOutOf(text, config), // the shared parser
    points: { version: 1, of: (share) => (Number(share.meta?.score) / config.max) * 100 },
    score: { label: "score", max: config.max, of: (result) => Number(result.meta?.score) },
  });
```

Each game in the family still has its own folder, registry line, fixtures and tests. Its `index.ts` is just the call:

```ts
// src/example-geo/index.ts
import { scoreOutOf } from "../_families/score-out-of";

export default scoreOutOf({
  id: "example-geo",
  name: "Example Geo",
  icon: "🧭",
  url: "https://example.com",
  max: 1000,
});
```

Keep a family to what the games truly share. When one game needs a different rule, pass it in through the config, or give that game a definition of its own.
