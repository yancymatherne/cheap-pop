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
5. **A vacant belt**, and the very first one, goes to the **day's best**: the player with the most puzzles won minus lost against everyone else that day (pairs sharing at least 3 puzzles), then the most points margin. Only a player with at least one such pair can be the day's best, so someone who played one game never outranks a regular who lost a match. A day with no clear best leaves it vacant until a day has one. A day with one player gives it to them.
6. **New games count immediately.** Points are the score out of the best possible ([ADR-004](004-points-out-of-the-best-possible.md)), so a game needs no history to be fair.
7. **A late result still counts on its day.** The belt is worked out from every result in the data, each on its puzzle date, whenever it was posted. Posting yesterday's results after someone else has posted today's costs nothing: if they change yesterday's title match, the history changes with them. The latest day counts like any other; the belt page shows its matches as tonight's title defense, since more results may come.

8. **The number one contender is a label, not a gate.** Each puzzle two or more players did is ranked by points, the champion included, and each player gets a **place share**: (players − place + 1) ÷ players, so with four players 1, 0.75, 0.5 and 0.25, and with two 1 and 0.5. Tied players share the average of the places they cover. Playing a shared puzzle always scores; only not playing scores 0. A puzzle nobody else did is left out, so an unusual game list wins nothing by itself. Each day's number one contender is the player, other than the champion at the end of that day, with the highest sum of place shares that day; a tie names nobody. Only the order on each puzzle counts, so no game's scoring can skew it, and winning a puzzle is worth 1 whether two or four played. It has no say over the belt: anyone can still win a title match. The site marks the contender of the last full day, the day before the newest date in the data, since the newest day's results may still be coming in. Each player's days as number one contender are counted; there are no reigns or defenses.

On the published data these rules give 9 title changes in 88 days, a longest reign of 51 days, and 4 of the 5 players holding the belt at some point. No champ has gone 7 days without posting yet.

## Alternatives considered

- **Total points on shared puzzles.** The obvious reading of "outscore". Simulated on the same data it gives 27 title changes, about one every 3 days, and only 2 players ever hold the belt: two strong players trade it on small margins, and one high-scoring game can decide a day. Puzzles won matches head-to-head and keeps the title meaningful.
- **A minimum of 1 or 5 shared puzzles.** With 1, a single puzzle can take the belt (16 changes, everyone holds it once). With 5, only big days count (7 changes, 3 players ever hold it). 3 was the research proposal and sits between.
- **The champ keeps the belt however long they are away.** Simplest, but a champ who stops playing would hold it forever.
- **A forfeited belt goes straight to that day's best.** Vacating it says plainly that nobody beat the champ, as in wrestling, and the day's best rule then fills it.
- **New games count after a week.** Needed only under the calibrated points of ADR-003, which ADR-004 replaced.
- **Settle a day once the data has a later one.** Keeps title history from ever changing, but whoever posts late loses: once anyone posts today's results, yesterday is closed to a late poster. The belt is for fun, so late posting is never penalized, and the history is allowed to change instead.

- **A number one contender gate.** The champ defends only in a main event against the number one contender, and everyone else competes for the contender spot. Simulated on the same 88 days, with "enough activity" meaning at least 3 puzzles in a day:
  - As first put (the contender keeps the spot until someone beats them head-to-head): the spot froze on a player who plays about one day in four, giving 7 main events and 1 title change in 88 days.
  - With the contender losing the spot after one full day without enough activity while the champ had enough, the champ keeping the belt (and the contender the spot) when the champ is short of activity, and a contender who loses the main event giving the spot to the best of the rest: 50–57 main events, 7 title changes and 36–43 contender changes, with or without a rematch for a dethroned champ. Taking the spot only by beating the contender head-to-head: 53 main events, 7 title changes, 28 contender changes.
  - A frequently changing contender is fine; what sinks it is activity. Two players play almost daily and three now and then, so on most days the "race" for the contender spot is one player who happened to be there, and it costs about ten rules instead of seven. Rule 8 keeps the billing without the gate. Revisit with more daily players; the simulation is easy to rerun.
- **Other ways to pick the number one contender**, on the same 88 days (days as contender for the most frequent, days with none, changes):
  - *Total points:* Nifty Llama 61, none 10, 23 changes. Simple, but a day of high-scoring games counts for more.
  - *Puzzles won minus lost against everyone* (the day's best): Nifty Llama 51, none 14, 35 changes. The belt's language, but it needs pairs with 3 shared puzzles, and before the fix in rule 5 a player with one game could top a regular who lost to the champ.
  - *Players beaten on each puzzle, summed:* Nifty Llama 49, none 18, 28 changes. Like rule 8, but a puzzle four played is worth three times one two played.
  - *Place share averaged over the day* (3 ranked puzzles or more): Nifty Llama 48, none 20, 30 changes. Quality over volume: a two-puzzle day stands level with a ten-puzzle one.
  - *Place share from 1 for first to 0 for last:* Nifty Llama 56, none 15, 24 changes. Last place scored nothing, the same as not playing.
  - *Shares adding up to 1 on each puzzle* (two players 0.67 and 0.33, four 0.4 down to 0.1): the same contenders as rule 8 on this data, but winning against three is worth less than winning against one, so contested games would count least as the group grows.
  - *Counting a puzzle nobody else did as a win:* Nifty Llama 58, none 11, 24 changes. Rewards an unusual game list.
  - *Rule 8:* Nifty Llama 58, none 13, 23 changes.

## Consequences

- The belt is decided the same way as head-to-head, so the two never disagree about who beat whom on a puzzle.
- Ties favor the champ, so reigns run long: the longest so far is 51 days. If that makes the belt dull, the minimum or the tie rule is the dial to turn.
- The belt is vacant for a while when a champ forfeits, and the belt page needs a vacant state.
- Title history can change after the fact: a late result can flip an earlier day's title match and every reign after it. Belt records and belt badges follow the history, so a late result can move or take back a belt award. ADR-007's promise that new data never revokes an award holds for new days, not for late results on old ones; the belt makes that case common enough to say so.
- Posting time never affects any of this (research/03): who posted first decides nothing.

## Revisit when

Title changes become so rare or so frequent that the belt stops being fun, the group grows enough that most days have several challengers (then the number one contender could become a real gate, see Alternatives), or late results rewrite the history often enough to confuse people.
