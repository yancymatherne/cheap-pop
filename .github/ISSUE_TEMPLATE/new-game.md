---
name: New game
about: Add a parser and scoring for one game
title: "<Game name>"
labels: "area:games, type:feature"
---

<!-- This repo is public. Never paste real names, phone numbers or chat text that is not a puzzle result. -->

- **Game:**
- **Play link:**
- **Family:** <!-- e.g. GeoGames, NYT, Britannica, or none -->

## Samples

<!-- Real share texts exactly as posted, including emoji. Remove names. Include a win, a loss, a perfect result and anything unusual. -->

```

```

## Format notes

<!-- Numbered or dated puzzle? What counts as solved, perfect and botched? Higher or lower is better? -->

## Done when

- [ ] Check: `pbpaste | pnpm parse-share` reads a pasted share; `pnpm ingest <export> --dry-run` lists the game with its results across the whole history; `pnpm dev` shows the game's page with that history
- [ ] Real samples added as fixtures (anonymized), including edge cases
- [ ] `defineGame` with puzzle identity, direction, points mapping, perfect and botch rules
- [ ] Parser fills shared fields (`solved`, `perfect`, `rounds`, `attempts`/`timeSec` where relevant) and typed `meta`
- [ ] Snapshot tests pass; catalog entry in docs/research/07 updated
