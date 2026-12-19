# ADR-007: Badges computed in the browser, one pass per badge

- **Status:** Accepted
- **Date:** 2026-12-19
- **Issue:** [#216](https://github.com/yancymatherne/cheap-pop/issues/216)

## Context

Badges (achievements) are derived from the published facts, like every other stat ([ADR-001](001-foundational-decisions.md)). Research/03 asks that new data never revoke a badge or move the day it was earned, and that the same data always give the same days.

The first engine guaranteed that by replaying: on every day with data, each badge was evaluated on the facts up to that day, and an award was kept the first time it appeared. On the real data (1,456 results over 88 days) that took 26 ms for one badge and about 380 ms for fifteen, on a laptop, on every render of the player page. Its cost grows with days × results × badges, and the badge list is meant to keep growing.

A system with a large event log would keep awarded badges as stored state: test each new result and append what passes. Here the store is already an append-only log, small enough to read in full, and every ingest rebuilds `data/` from it so that a parser fix reaches old results.

## Decision

Badges are computed in the browser, once per data load, with **one pass per badge**:

- Each badge's `evaluate` runs once over all the facts. It walks the results in date order and dates each award by the data up to that date only. The engine keeps one award per player, per tier or per period, the earliest.
- "New data never revokes" is a rule each badge keeps, not something the engine enforces. A shared test runs every registered badge on a made-up season, cut off at each earlier day, and fails if any award would disappear or change.
- The site computes every player's awards once per data load and reuses them.

On the same data this takes 0.75 ms for one badge and about 9 ms for fifteen.

**Next step:** compute awards at ingest and publish them in `data/` (option B below) once the badges outgrow the browser. The trigger is computing awards on the real data taking more than about 100 ms on a laptop. That work is planned as its own issue.

## Alternatives considered

- **A. Replay day by day in the browser** (the first engine). The engine guarantees the rule for any badge, however it is written, but the cost grows with history and badges, on every visitor's phone.
- **B. Compute at ingest and publish an awards file.** The site does no badge work, and it is the same code in the same package, as research/04 anticipated. But it amends ADR-001, adds a published file with its own schema and leak check, and shows rule changes only after an ingest. Not needed yet; it is the planned next step.
- **C. Incremental ledger:** keep awarded badges as state, test only new results, never delete. Badges would survive rule changes and parser fixes by construction, and the cost would track only new data. But the ledger becomes a second source of truth: a badge from a misparsed score stays unless removed by hand, a late result for an old day needs testing against the past, two import orders can give two ledgers, and it contradicts research/03's rule that a changed algorithm may recompute history.
- **D. Recompute at ingest and compare with the last published awards,** reporting new badges and warning when a run would remove one. Everything B costs, plus the comparison. A possible addition to B.

## Consequences

- A badge must be written chronologically: award on the day a rule is first met, never judge by the latest day or by totals over everything. The `Achievement` doc in core says so, and the shared test catches a badge that does not.
- The guarantee rests on the test's made-up season reaching each badge's rule, so the test also fails for a badge the season never earns: adding a badge can mean extending the season.
- Rule changes and parser fixes recompute badges, as research/03 intends: a badge can disappear when its rule or a result changes.
- Moving to ingest later changes where `earnAwards` runs, not how badges are written.

## Revisit when

Awards on the real data take more than about 100 ms, or the owner wants badges to survive rule changes (option C).
