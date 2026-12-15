# ADR-005: Puzzler Rating constants

- **Status:** Accepted
- **Date:** 2026-12-14
- **Issue:** [#94](https://github.com/yancymatherne/cheap-pop/issues/94)

## Context

The Puzzler Rating is passer rating for puzzles ([research/03](../research/03-scoring-stats-achievements.md)): it says you are a good puzzler, not that you have the most points. Solves, points per result and perfects push it up; botches pull it down, as interceptions do. It is computed from totals over any span, so a few great results can rate highly.

Points are out of the best possible ([ADR-004](004-points-out-of-the-best-possible.md)). On the history to Dec 8, 2026 (1,456 results), the group's typical result is solved 97.7% of the time, worth 79.8 points, perfect 13.7% of the time and a botch 4.8% of the time.

## Decision

Each component is scaled, then clamped to 0–2.375, as in the NFL formula. **Rating = (sum of the four ÷ 6) × 100**, so the best possible is 158.3, as in the NFL: every component can reach 2.375.

| Component | Scaled | 1.0 at | 2.375 at | 0 at |
|---|---|---|---|---|
| Solve % | (solve % − 86%) × 17 | 91.9% | 100% | 86% |
| Points per result | (points per result − 65) × 0.068 | 79.7 | 100 | 65 |
| Perfect % | perfect % × 7.5 | 13.3% | 31.7% | 0% |
| Botch % | 2.375 − botch % × 28.5 | 4.8% | 0% | 8.3% |

Points, perfect and botch set 1.0 near the group's typical result, as the NFL formula was built to. Solve % sets it lower, at 91.9%: the group solves 97.7%, so its solve component is about 2.0, as the NFL's average completion rate today (about 65%) scores about 1.75. A gentler scale lets a missed puzzle or two move it without wiping it out. The group's typical player rates about 84. The constants are **rating version 1**; changing any of them raises it.

- **Perfect stays each game's own rule.** It is the touchdown: a separate achievement from points.
- **No schedule adjustment.** Points per result is the plain average. ADR-004 chose no curve, and a hard day or a hard game counts as it is.
- **Botch** is a fail or under 40 points (ADR-004). Its scale is as steep as the NFL's interceptions: 0 at 1.7 times the typical rate.

### Worked examples

All time:

| Player | Results | Solve | Points | Perfect | Botch | Rating |
|---|---|---|---|---|---|---|
| Salty Jackal | 714 | 2.07 | 1.17 | 1.13 | 1.14 | 91.8 |
| Nifty Llama | 505 | 2.08 | 0.92 | 0.98 | 1.08 | 84.3 |
| Fancy Pants | 69 | 1.64 | 0.93 | 1.09 | 0.72 | 73.0 |
| Breezy Moose | 8 | 2.375 | 0.73 | 0.94 | 0 | 67.4 |
| Ultimate Scone | 160 | 1.53 | 0.62 | 0.70 | 0.42 | 54.4 |

Salty Jackal: solved 98.2% → (0.982 − 0.86) × 17 = 2.07; 82.2 points per result → (82.2 − 65) × 0.068 = 1.17; perfect 15.1% → 0.151 × 7.5 = 1.13; botch 4.3% → 2.375 − 0.043 × 28.5 = 1.14. (2.07 + 1.17 + 1.13 + 1.14) ÷ 6 × 100 = 91.8.

The week of Dec 2–8:

| Player | Results | Solve | Points | Perfect | Botch | Rating |
|---|---|---|---|---|---|---|
| Ultimate Scone | 6 | 2.375 | 0.65 | 1.25 | 2.375 | 110.8 |
| Salty Jackal | 69 | 1.89 | 0.97 | 0.98 | 0.72 | 75.9 |
| Nifty Llama | 55 | 1.45 | 0.57 | 0.68 | 0 | 45.1 |

Six clean results rate 110.8, as a passer who goes 6 for 6 does. **There is no minimum to qualify:** with five players, every player is ranked, and their number of results is shown beside the rating. A minimum can be added if small samples become a problem.

## Alternatives considered

- **A "great result" mark (90 points or more) instead of perfect.** Every game has one, but it mostly repeats points per result, and it is 0 in Krillion and Tightrope just as perfect is 0 in the GeoGames. Both depend on which games you play; perfect is the game's own goal.
- **Schedule-adjusted points per result** (a least-squares fit of player skill plus puzzle difficulty, as in Massey ratings). It moves weekly averages by up to 4.5 points, but it is a curve by another name, which ADR-004 rejected, and harder to explain.
- **Solve % with 1.0 at the group's 97.7%.** Then 96% scores 0: solves are 95–100% for everyone, so two fails in a week would wipe out the component, and Revealed fails are patchy, since players who miss often do not post.
- **Scales that never reach 2.375** (solve % 1.0 at 98% but only 1.25 at 100%; points 2.0 at 100). The best possible would be 133.3, not passer rating's 158.3.
- **Dropping solve %**, since fails also count as botches. Kept: it is the completion percentage, and it is the only component that rewards finishing hard puzzles.

## Consequences

- The rating rewards quality per result and ignores volume, which total points covers.
- Playing a game you are bad at lowers the rating: Krillion's typical result is a botch.
- Small spans swing hard: one botch in six results is 16.7%, past the 8.3% that zeroes the botch component. A player with a few clean results can top a week's board.

## Revisit when

The group's typical result drifts far from 1.0 per component, or a new game makes perfects or botches much more or less common.
