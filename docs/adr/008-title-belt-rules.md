# ADR-008: Title belt rules: puzzles won against the champ, 3 shared, vacated after 7 days away

- **Status:** Accepted
- **Date:** 2026-12-19
- **Issue:** [#214](https://github.com/yancymatherne/cheap-pop/issues/214)

## Context

The belt is one championship passed around like real wrestling (research/03): the champion defends it every day, and a challenger takes it by beating them. Research/06 left the rules open: what beating the champ means, a minimum of shared games, ties, a champ who doesn't post, and whether a new game counts straight away. The belt page, the champion's avatar, belt records and belt badges all depend on these rules, so changing them later rewrites the title history.

The group is small and plays unevenly: in the published data (88 days to Dec 8, 2026), players posted on 86, 73, 35, 21 and 7 of the days. On about a quarter of the days a pair shared only one puzzle. Head-to-head already counts puzzles won rather than points, so one game's points cannot skew it (#220).

## Decision

A day is a puzzle date, as everywhere else. Each day:

1. **A title match** is the champ against each challenger who shared at least **3 puzzles** with them that day.
2. **A challenger wins the match** by winning more of those puzzles than the champ does, on points per puzzle. Winning the same number is a **tie, and ties go to the champ**.
3. **When more than one challenger wins**, the belt goes to the one with the most puzzles won minus lost against the champ, then the bigger points margin on their shared puzzles. If that still ties, no challenger is clearly best, and the champ keeps the belt.
4. **A champ who doesn't post** keeps the belt, with no defense that day. After **7 days in a row** without a result, the champ forfeits and **the belt is vacated**.
5. **A vacant belt**, and the very first one, goes to the **day's best**: the player with the most puzzles won minus lost against everyone else that day (pairs sharing at least 3 puzzles), then the most points margin. A day with no clear best leaves it vacant until a day has one. A day with one player gives it to them.
6. **New games count immediately.** Points are the score out of the best possible ([ADR-004](004-points-out-of-the-best-possible.md)), so a game needs no history to be fair.
7. **A late result still counts on its day.** The belt is worked out from every result in the data, each on its puzzle date, whenever it was posted. Posting yesterday's results after someone else has posted today's costs nothing: if they change yesterday's title match, the history changes with them. The latest day counts like any other; the belt page shows its matches as tonight's title defense, since more results may come.

On the published data these rules give 9 title changes in 88 days, a longest reign of 51 days, and 4 of the 5 players holding the belt at some point. No champ has gone 7 days without posting yet.

## Alternatives considered

- **Total points on shared puzzles.** The obvious reading of "outscore". Simulated on the same data it gives 27 title changes, about one every 3 days, and only 2 players ever hold the belt: two strong players trade it on small margins, and one high-scoring game can decide a day. Puzzles won matches head-to-head and keeps the title meaningful.
- **A minimum of 1 or 5 shared puzzles.** With 1, a single puzzle can take the belt (16 changes, everyone holds it once). With 5, only big days count (7 changes, 3 players ever hold it). 3 was the research proposal and sits between.
- **The champ keeps the belt however long they are away.** Simplest, but a champ who stops playing would hold it forever.
- **A forfeited belt goes straight to that day's best.** Vacating it says plainly that nobody beat the champ, as in wrestling, and the day's best rule then fills it.
- **New games count after a week.** Needed only under the calibrated points of ADR-003, which ADR-004 replaced.
- **Settle a day once the data has a later one.** Keeps title history from ever changing, but whoever posts late loses: once anyone posts today's results, yesterday is closed to a late poster. The belt is for fun, so late posting is never penalized, and the history is allowed to change instead.

## Consequences

- The belt is decided the same way as head-to-head, so the two never disagree about who beat whom on a puzzle.
- Ties favor the champ, so reigns run long: the longest so far is 51 days. If that makes the belt dull, the minimum or the tie rule is the dial to turn.
- The belt is vacant for a while when a champ forfeits, and the belt page needs a vacant state.
- Title history can change after the fact: a late result can flip an earlier day's title match and every reign after it. Belt records and belt badges follow the history, so a late result can move or take back a belt award. ADR-007's promise that new data never revokes an award holds for new days, not for late results on old ones; the belt makes that case common enough to say so.
- Posting time never affects any of this (research/03): who posted first decides nothing.

## Revisit when

Title changes become so rare or so frequent that the belt stops being fun, the group grows enough that most days have several challengers, or late results rewrite the history often enough to confuse people.
