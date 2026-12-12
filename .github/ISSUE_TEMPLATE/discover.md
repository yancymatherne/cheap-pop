---
name: Discover
about: Review an export for results no parser recognised
title: "Discover games from the <date> export"
labels: "area:games, type:discover"
---

<!-- This repo is public. Never paste real names, phone numbers or chat text that is not a puzzle result. -->

Run the unknown-score report ("Falls Count Anywhere", `pnpm unknown-scores <export>`) on the export and review it.

- **Export covers:** <!-- date range -->

## Done when

- [ ] Check: `pnpm unknown-scores <export>` shows only groups that are explained: a game with an issue or a plan item, or a known non-game
- [ ] Each unparsed game the group plays often has a "New game" issue; a rarely played one has an item at the end of the plan. Both with anonymized samples in the catalog
- [ ] Catalog in docs/research/07 updated with each new format
- [ ] Report shows nothing unexplained
