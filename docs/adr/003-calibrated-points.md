# ADR-003: Points calibrated per game against the group's history

- **Status:** Superseded by [ADR-004](004-points-out-of-the-best-possible.md)
- **Date:** 2026-12-12
- **Issue:** [#92](https://github.com/yancymatherne/cheap-pop/issues/92)

## Context

Points turn every result into 0–100 so results from different games can be added up: overall averages, the Puzzler Rating, leaderboards. M2 gave each game a provisional rule, mostly score ÷ max. On the history to Dec 8, 2026 (1,456 results, 10 games, 5 players) they do not compare. Average points run from 88 (digit.party) to 42 (Krillion), because some games are easy to score well in and others are not (Krillion's 700 is out of reach). A player's overall average mostly showed which games they play.

[03](../research/03-scoring-stats-achievements.md) planned hand-tuned tables per game, or "calibrated then frozen", and rejected scores against a game's whole history, because every new day would shift every old score.

## Decision

**Points = 75 + 15 × z, clamped to 0–100**, where z is how far the result's score is from the group's average for that game, in standard deviations, and is positive when better (for a lower-is-better game, fewer is better). So in every game the group's typical result is worth 75, and one standard deviation is worth 15.

- **Two numbers per game, frozen:** the average and the standard deviation of the game's score (its `score` rule) over the history to Dec 8, 2026. They change only when a game's points version is raised, never on their own.
- **Fails** score as the game's worst outcome where it has one: Connections 4 mistakes (40 points), The Loop 6 attempts (26 points). Revealed has none, so a fail is 0 points.
- **Perfect** keeps each game's own rule (all groups with no mistake, 1,000, 100%, and so on), counted separately as the rating's perfect %. A perfect is not always 100 points: half the group's Connections games are perfect, so a perfect there is 86, while nobody has scored 1,000 in GeoSports, where it would be 100.
- **Botch** is one rule for every game: a fail, or under 40 points (about 2⅓ standard deviations below average).
- **A new game** keeps a provisional rule until it has 30 results, then gets its two numbers and a points version.

| Game | Results | Average | Std dev | Better | Points before | Points after | Botches before | Botches after |
|---|---|---|---|---|---|---|---|---|
| GeoHistory | 189 | 835 | 96 | higher | 83.5 | 75.0 | 3 | 3 |
| GeoSports | 183 | 814 | 109 | higher | 81.4 | 75.0 | 8 | 4 |
| MapTap | 182 | 853 | 79 | higher | 85.3 | 74.9 | 4 | 6 |
| Tightrope | 179 | 1,942 | 404 | higher | 71.9 | 75.0 | 15 | 15 |
| Revealed | 172 | 3.41 | 3.67 | lower | 76.3 | 72.0 | 7 | 17 |
| Connections | 159 | 0.98 | 1.29 | lower | 79.0 | 75.0 | 11 | 11 |
| GeoScreen | 131 | 873 | 88 | higher | 87.3 | 75.0 | 0 | 3 |
| digit.party | 130 | 88.21 | 7.96 | higher | 88.2 | 75.0 | 3 | 3 |
| The Loop | 95 | 2.56 | 1.06 | lower | 68.8 | 75.0 | 0 | 0 |
| Krillion | 36 | 290 | 72 | higher | 41.5 | 75.0 | 1 | 1 |

Revealed averages 72 rather than 75 because its 7 fails are 0 points and are left out of its average score.

### Strength of schedule

On a given day the puzzle explains 45–70% of the spread in scores, and the player 5–27%: a hard day pulls everyone down. Points per result do not adjust for that, since a result's points should not change after the fact. The rating and leaderboards will (see [#94](https://github.com/yancymatherne/cheap-pop/issues/94)), with a fit of player skill plus puzzle difficulty, as the BCS computer rankings (Massey) and golf's adjusted strokes gained do. Measured on this history, the difficulty of the puzzles a player happened to play moves their weekly average by up to 4.5 points, and changes the order in 2 of 14 weeks.

## Alternatives considered

- **Keep score ÷ max.** Simple, but the games do not compare (above).
- **Anchor the best possible at 100 and the average at 75.** Krillion's unreachable 700 squeezes every result into 65–83, so the game barely counts, and Connections, where the typical result is perfect, turns harsh: one mistake is 67, three is 1.
- **A perfect is always 100.** Intuitive, but perfects are common in Connections (55%) and Tightrope (36%), which lifts their averages to 82 and 80 and brings the gap back.
- **Percentiles from a frozen table.** Comparable too, but a lookup table per game rather than a formula, and harder to explain than "75 is typical".
- **Hand-tuned tables per game.** Each one a judgement call; the data now exists to calibrate instead.

## Consequences

- Every game's typical result is 75 points, so an overall average compares players however they split their games. On this history two regular players swap places, the one who mostly played the high-scoring games dropping, and a player with only 8 results moves to the top until the leaderboards' minimum to qualify (#98) sets them aside.
- Points are no longer a fraction of a game's maximum, so "86 for a perfect" needs explaining on the game page.
- The numbers come from one group's first three months. If the group gets much better or worse at a game, its average drifts from 75 until a new points version recalibrates it, by choice.
- Revealed's botches rise from 7 to 17, from expensive solves.

## Revisit when

A game's average points drift more than about 5 from 75 over a few months, or a new player changes the group's level.
