# ADR-004: Points out of the best possible; a day is the game

- **Status:** Accepted
- **Date:** 2026-12-14
- **Supersedes:** [ADR-003](003-calibrated-points.md)

## Context

ADR-003 put points on a curve: the group's typical result was 75 in every game, so averages could be compared however a player split their games. The owner rejected the curve. If the whole group is bad at a game, everyone's points in it should be low; Krillion's typical 290 of 700 is not a 75.

The owner's model is football:

- **A day is the game, and each puzzle is a scoring play.** Your points for a day add up from your puzzles, and the most points wins the day. Puzzles score different amounts, as a touchdown and a field goal do.
- **Points say how well you did at that game**, on the game's own terms.
- **The Overall page shows total points and the Puzzler Rating, not average points.** Total points is the volume stat. The rating says you are a good puzzler, as passer rating says a good quarterback: solves, points per result and perfects push it up, botches pull it down, and it can be high on few results (#94).

## Decision

**Points = the result's score ÷ the best possible, × 100.** Where the share has its own "out of", that is the scale:

| Game | Points | Average |
|---|---|---|
| GeoHistory, GeoSports, GeoScreen | score ÷ 1,000 | 84, 81, 87 |
| MapTap | score ÷ 1,000 | 85 |
| digit.party | the share's percent of the day's best | 88 |
| Tightrope | score ÷ 2,700, the assumed maximum, at most 100 | 72 |
| Krillion | score ÷ 700 | 41 |
| Connections | correct guesses ÷ guesses: 0 mistakes 100, 1 → 80, 2 → 67, 3 → 57; a fail with 2 groups found 33 | 83 |
| The Loop | green circles left of 5: first try 100, then 80, 60, 40, 20; a fail 0 | 69 |
| Revealed | (16 − cost) ÷ 16, cost = reveals + 2 × hints: no help 100, 1 reveal 94, every reveal (7) and hint (4) used and still solved 6; a fail 0 | 76 |

Revealed allows 7 reveals (the game shows them as seven dots) and earns a hint for every two, with a fourth after the seventh, so its cost is at most 15. The 16th unit is the solve itself, so solving with everything used still beats a fail, as The Loop's last try does.

- **Botch:** a fail, or under 40 points, in every game. No curve: our typical Krillion is on the line, and 17 of its 36 results are botches. Botches rise from 63 to 70 in all.
- **Perfect:** each game's own rule, as before.
- **Points version 3** for every game. History is recomputed on the next ingest.
- **The Overall page** shows each player's total points. Average points stays a rating component, not a leaderboard of its own.
- **Head-to-head** stays a count of puzzles won on the same puzzle, so one game's points cannot skew it. A toggle to everyone's total points was planned here and dropped for that reason (#220).

On the history to Dec 8, 2026, total points are 58,661, 39,687, 11,852, 5,431 and 606 for the five players, in the order of results played.

## Alternatives considered

- **Keep the curve (ADR-003).** Comparable across games, but it grades a game everyone is bad at as if we were fine at it.
- **A good-result bar per game** (450 at Krillion worth 100). Gentler on hard games, but each bar is a judgement call, and the best possible is a fixed fact.
- **Botch below a floor per game, in its own terms** (GeoGames under 600, Krillion under 150). Gentler on hard games, but it brings back a judgement per game.
- **Revealed at 100 − 6 per cost unit** (the M2 rule). Works without knowing the cap; the cap is known, so the out-of-16 scale matches the other games.

## Consequences

- Playing a game you are bad at lowers your average and your rating, and raises your total. That is intended: totals reward volume, the rating rewards quality.
- Easy-to-score games add more to a total than hard ones, as a touchdown is worth more than a field goal.
- Tightrope's 2,700 is still an assumption. If the real maximum differs, its points change with a new points version.
- Strength of schedule (ADR-003's measurements) stays relevant to the rating's points component and moves to #94.

## Revisit when

A game's best possible turns out to differ from what is recorded here, or the group wants hard games to count for more.
