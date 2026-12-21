# ADR-009: Publish each game's first post, never when

- **Status:** Accepted
- **Date:** 2026-12-20
- **Issue:** [#262](https://github.com/yancymatherne/cheap-pop/issues/262)

## Context

The privacy research said when anyone posted is never published, "as an hour, an order or a time after a reset", and ingest sorts the results by date, game, puzzle and player, so posting order is lost. The Ring the Bell badge is "the first result ever posted for a game": it needs to know who posted first.

What makes post times sensitive is the clock: a time can show someone playing when they should be doing something else. An order alone does not place anyone in time, but a full posting order still shows more than needed: who posts a day's puzzle late, who is first every morning.

## Decision

Ingest publishes, for each game, its first post: the player and the puzzle date of the first share of that game in posting order (`firstPost` on the manifest's game). Nothing else about posting order, and no time, is published; results stay sorted. The same export always gives the same first posts. Ring the Bell reads it, after the warm-up.

## Alternatives considered

- **Everyone who played a new game on its first day.** Needs nothing new published, but is not "first", and overlaps Falls Count Anywhere.
- **Publish the full posting order**, results in the order posted or with a sequence number. Would allow other "first to post" badges, but shows late posting and daily habits, more than this badge needs.
- **Keep it in the local script only (CH-091).** Then the badge cannot appear on the site.

## Consequences

- A game's first poster is public, for every game, including the ones from the first days of the export (the badge ignores those, as the warm-up says).
- A future "first to post" badge or stat needs a new decision; this one does not publish the order it would need.
- A game added later gets its first post from the history in the export, so a new parser can award Ring the Bell for a day in the past.
