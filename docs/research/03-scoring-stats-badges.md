# 03 — Scoring, stats and badges

## The stability rule

> A day's scores may depend only on data from that day or earlier, plus fixed rules.

- New data never changes old days.
- Changing an algorithm is allowed to recompute history. Every algorithm carries a version (`scoringVersion`, per-game `points.version`, per-definition versions) so it is clear what produced what.
- There is no "closing" of days or periods and no late-post rule. Every ingest rebuilds `data/` from scratch, and a result always counts for its puzzle's day, whenever it was posted.
- **When anyone posted is never published**, on the site or in GitHub: no posting hours, no first to post, no time after reset. Post-time stats are a local script at the end of the plan (CH-091), printed in the terminal. Posting time never changes points, the Puzzler Rating, head-to-head or the belt. (A game's own timer, like Tightrope's, is part of that game's score and is unaffected.)

Rejected: z-scores or percentiles against a game's **full** history, because every new day shifts every old score.

## Three complementary scores (not one blended number)

### 1. Daily points (per game, fixed tables)

**Decided in [ADR-004](../adr/004-points-out-of-the-best-possible.md):** each game's points are the result's score ÷ the best possible, × 100, with no curve: if the group is bad at a game, its points are low. A day is the game and each puzzle a scoring play; Home's leaderboard shows total points and the Puzzler Rating. It replaced [ADR-003](../adr/003-calibrated-points.md)'s calibrated 75 + 15 × z. The original idea of hand-tuned tables follows.

Each game defines a fixed table from raw result to 0–100 points. Example, Wordle v1:

| Guesses | 1 | 2 | 3 | 4 | 5 | 6 | X |
|---------|---|---|---|---|---|---|---|
| Points | 100 | 90 | 75 | 55 | 35 | 20 | 0 |

- Timed games use target times.
- Option: calibrate a table automatically from a game's first few weeks of data, then **freeze** it.
- Works on days when only one person plays.

### 2. Same-day head-to-head

For each game-day, compare only the people who played: a point for every friend you beat. Naturally adjusts for hard puzzles. Feeds win rate, rivalries, badges and the title belt.

### 3. Puzzler Rating (passer-rating style)

Modeled directly on the NFL passer rating. A **day is a game** and **each result is an attempt**. Like the passer rating, it is computed from **totals over any span**: one day, a partial day, a week, a month, a year ("season") or all time ("career"). A span's rating is the formula applied to that span's summed counts, never an average of daily ratings.

| NFL component | Cheap Pop component | Calculation |
|---------------|---------------------|-------------|
| Completion % | Solve % | solved ÷ results |
| Yards per attempt | Points per result | total points ÷ results |
| TD % | Perfect % | perfect results ÷ results |
| INT % (inverted) | Botch % (inverted) | (fails + bottom-tier results) ÷ results |

- Each component is scaled with a fixed offset and multiplier and **clamped to 0–2.375**. Rating = (sum of the four ÷ 6) × 100, so a perfect rating is **158.3**.
- Offsets and multipliers are chosen so a typical player scores about 1.0 per component, as the NFL formula was designed. They are versioned constants, decided in [ADR-005](../adr/005-puzzler-rating-constants.md): solve (s − 86%) × 17, points (p − 65) × 0.068, perfect × 7.5, botch 2.375 − b × 28.5, so 158.3 is reachable.
- **Botch** = a fail or a bottom-tier result (e.g. 6/6, very slow time). "Fail %" was rejected because it is just 100 − solve %.
- Skill only. **Breadth and activity are not in the rating**; games played, active days and breadth get their own leaderboards. Win rate stays in head-to-head and the belt.
- **Qualifying:** no minimum for now ([ADR-005](../adr/005-puzzler-rating-constants.md)): with five players, everyone is ranked, with their number of results shown. A minimum, like the NFL's minimum attempts, can come later if small samples become a problem.

Elo was considered and dropped: a black box to the friends and slow to settle.

## Leaderboards

A grid of **category × period**.

- **Periods:** day, week, month, all-time. Bucketed by **puzzle date**, not posting time; chat by the Pacific date it was sent (see "Days" in [02](02-data-pipeline-and-privacy.md)).
- **Calendar periods, not rolling windows:** a week runs **Monday to Sunday**, a month is the calendar month, a year the calendar year. Rolling windows were rejected because they never close, so nobody can win one, and week-based badges ("Undisputed", "Cutting a Promo") need fixed weeks. Puzzle dates are plain dates, so no time zone is involved.
- **Weeks are keyed by their Monday's date and labeled by date range** ("Dec 28 – Jan 3"), never by ISO week number, which mislabels weeks around New Year (Dec 28, 2026 – Jan 3, 2027 is ISO week 53 of 2026). A week that spans New Year is one week, read from both years' files.
- **Categories:** Puzzler Rating, total points, games played, days active, wins, solve rate, longest streak, plus one board per game.
- **No minimum results** for now: everyone is ranked, with their number of results shown. Ratios, not sums, so sporadic players can compete.

## The title belt

One championship passed around like real wrestling.

- The champ defends every day. A challenger takes the belt by **winning more of the puzzles they both played that day** than the champ, with a minimum of 3 shared puzzles. Ties go to the champ. Seven days away vacates it. Full rules in [ADR-008](../adr/008-title-belt-rules.md).
- Tracks reigns, defenses, title changes, longest reign, most reigns, and who never held it.
- A belt icon next to the champ's name everywhere.

## Badges

Kinds: **once** (Wordle in 1), **per-period** (most wins this week), **tiered** (7/30/100-day streak).

### Wrestling-themed candidates

| Badge | Rule | Good or bad |
|-------|------|-------------|
| Workhorse | Works every night: a result on days in a row, tiers at 7, 30, 100 and 200 days | good |
| Main Eventer | Hold the belt: tiers at 1, 5, 20 and 50 reigns | good |
| Undisputed | Hold the belt 3 straight months (90 days) | good |
| Top Contender | Days as number one contender: tiers at 3, 30, 100 and 200 | good |
| Cream of the Crop | First on a week's leaderboard (the Puzzler Rating, no minimum): tiers at 1, 5, 20 and 50 weeks | good |
| Cutting a Promo | Most chat messages in a week, Monday to Sunday: tiers at 1, 5, 20 and 50 weeks | good |
| Squash Match | The day's best without losing a single shared puzzle, against at least 2 opponents | good |
| Last One Standing | The day's best on a day every player so far posted a result, at least 5 | good |
| Monster Heel | The day's best 30 days in a row | good |
| Gauntlet | On days in a row, win a match against someone not yet beaten in the run each day, without losing a match to anyone already beaten, until 4 different players are beaten | good |
| Small Package | The roll-up upset: win a match against the day's best | good |
| Handicap Match | The day's best while playing fewer puzzles than everyone you beat | good |
| Ladder Match | Last in a day's puzzles won minus lost, then the day's best the next day | good |
| Tag Team | Two players finish first and second on the same day 5 times; both earn it | good |
| Heel Turn | Take the belt from your tag team partner: someone you finished first and second with at least 5 times before | good |
| Grudge Match | Win a match against the player who beat you in the most matches last month, at least 3 | good |
| Open Challenge | All comers: win matches against 3 different players in a month | good |
| One Fall | Take the belt by a single puzzle | good |
| Cage Match | A title match won by one puzzle, on a day only the champion and the challenger played | good |
| Champion Advantage | Keep the belt in a title match tied on puzzles won, at any score: a tie goes to the champion | good |
| Five-Star Match | 5 perfect results in one day | good |
| Shooting Star Press | The only perfect on a puzzle at least 3 players did | good |
| Off the Top Rope | Perfect on the week's hardest puzzle (lowest average points) | good |
| Kick Out | Solve on the last possible try (Connections with 3 mistakes, The Loop on the 5th) | good |
| Iron Man | A result in every game anyone posted in the last 30 days, all on one day, at least 5 games | good |
| Ten Count | 10 results in one day | good |
| Run-In | The best score on a puzzle with your first result in a game others have already played, after the warm-up (the data's first 7 days) | good |
| Falls Count Anywhere | The best score on a puzzle the day a new game first appears in the chat, after the warm-up | good |
| Ring the Bell | The first result ever posted for a game, after the warm-up (each game's first post, ADR-009) | good |
| Surprise Return | Your first result after 30 or more days without one | good |
| Comeback Tour | After a Surprise Return, at least 3 results a day on 5 of your first 7 days back | good |
| Botch | Botch a puzzle others didn't, at least 2 of them | bad |
| Tap Out | Your first failed puzzle | bad |
| Jobber | Lose more puzzles than you win, 7 days in a row that you played (affectionate) | bad |
| Enhancement Talent | Finish last on every puzzle you shared with others in a day (at least 3): you made everyone look good | bad |
| Count-Out | A streak of 10 days or more ends: you didn't make it back to the ring | bad |
| Catering | 7 days in a row without a result, after you started playing: around for the food | bad |
| Finisher | Profile label: your best game by win rate, the largest share of head-to-heads won, at least 10 | label |

### Game-specific

Each lives in its game's folder (in the family's, for GeoGames), except Perfect, which every game gets from the stats package so a new game has one from its first day. Every tiered one counts results, with tiers at the 1st, 10th and 50th (`TALLY_TIERS`).

The owner gave them wrestling names in December 2026 (CH-162): Bullseye became Sharpshooter, Pinpoint Pinfall, Card in Reverse Reversal, Speed Climber Quick Count and One Percenter Generational Talent; Mid-Carder, above, became Top Contender. Their IDs changed with them: awards are worked out from the results each time, so none is stored under an old ID. Purple First, Two Lanterns, One in a Krillion and Fastest on the Wire keep the games' own references.

| Badge | Game | Rule | Kind |
|-------|------|------|------|
| Perfect in *game* | every game | Perfect by the game's own rule, under the game's own emoji | tiered |
| Purple First | Connections | Solve after finding purple, the hardest group, first | tiered |
| Reversal | Connections | Find the groups hardest to easiest: purple, blue, green, yellow | once |
| Pinfall | each GeoGame | 3 or more rounds of 100 (the game's own emoji) in one result. All five is that game's Perfect | tiered |
| Fastest on the Wire | Tightrope | All nine right, averaging 250 or more points a question out of 300: a question's points fall as its timer runs | tiered |
| Grand Slam | Revealed | Solve one in every category | once |
| Sharpshooter | MapTap | A 100 on a round that counts triple | once |
| Two Lanterns | Krillion | Two 🏮, the best tier seen, in one puzzle | once |
| One in a Krillion | Krillion | A 🌟, the gem: a prompt scoring 100, the most it can. Nobody has one yet | tiered |
| Quick Count | Kabloom | The top, 8/8, in 30 seconds or less (`⏱️ Top in 0:30`), out of the 25 seconds a question allows. Set hard on purpose: the first timed climb was 0:45, faster than 91%. Shares before #57 have no time | tiered |
| Outcoached | Two-Minute Drill | A result better than the real coach's on that drive (`Beat <coach>`) | tiered |
| Spelled Out | Minute Cryptic | Solved with every hint and every letter taken (bad) | once |
| Gold Jacket | QB Dimes | A day the game titles Hall of Fame, a 150.4 rating or better, named for the jacket Hall of Famers get | tiered |
| Picked Apart | QB Dimes | Two or more picks (🔴) in one day (bad) | once |
| House Call | No-Huddle | A snap the game itself calls a House Call (🏈): a touchdown from wherever the ball is | tiered |
| Goose Egg | No-Huddle | A drive for 0 net yards or fewer (bad) | once |
| Hole In One | Closest To The Pin | A hole of 100, the player ranked at the pin itself, named as the game names it. All three is the game's Perfect | tiered |
| Shark Bait | Stat Sharks | 0/10, wrong on the very first pick (bad) | once |
| Rock Bottom | Moolbak | A mine that ends at 50 m, six answers, the shallowest a mine can end (bad) | once |
| Generational Talent | Kabloom | The top faster than 99% of everyone who reached it that day, by the share's own `faster than` figure, so against all of Kabloom's players | tiered |

Revealed's zero-reveal solve is its Perfect. Left out: a last-life Tightrope finish (a quarter of all games), and badges for a perfect score alone, which Perfect covers.

### Other candidates from the mockups

Workhorse (streak), Streak at risk notices. (First to post, 3am solver and Always last use post times, which are never published: local script only, CH-091.)

Avoid WWE-trademarked event names and wrestler catchphrases; generic wrestling terms are fine.

## Extensibility model

Everything is computed from a small set of **normalized facts** by small plugin modules.

### Facts

- **Result:** player, game, puzzle key, puzzle date, posted time (UTC + player-local hour), raw score, points, `solved`, `perfect`, optional `attempts` / `timeSec` / `hints`, optional `rounds: { value?, max?, tier? }[]` for games with per-question results (numeric round scores, tier emojis, correct/wrong, grid rows; see [07](07-game-catalog.md)), and a typed game-specific `meta` object (e.g. Connections group order, Spelling Bee `queenBee`).
- `perfect` is defined per game (e.g. 0 mistakes for Connections; a score of 1,000 for geo games, the same as five themed round emoji). The botch cutoff is also per game (e.g. below 400 / 1,000).
- **ChatDay:** player, date, messages, media.
- **Context:** players (with time zones) and games (with tags like `timed`, `guesses`, `hints`).

Parsers map every game onto the shared fields, so generic definitions ("10 perfect solves") work across games automatically, including future ones.

### Plugin kinds

```ts
interface Metric {      // leaderboards, profile stats, records
  id: string; label: string; better: "higher" | "lower"; minGames?: number;
  compute(facts: Facts, scope: Scope): number | null; // scope = player/game/date range
}
interface Badge {       // badges, earned as awards
  id: string; name: string; icon: string; kind: "once" | "perPeriod" | "tiered";
  evaluate(facts: Facts): Award[];                     // { player, earnedOn, detail }
}
interface RecordDef {   // hall of fame
  id: string; label: string; better: "higher" | "lower";
  candidates(facts: Facts): Entry[];
}
interface Story {       // year-in-review cards
  id: string; audience: "player" | "group";
  build(facts: Facts, year: number, player?: string): { interest: number; card: CardData } | null;
}
```

- **Leaderboards** = every metric × every period, no extra code.
- **Records** often fall out of metrics ("best value ever").
- **Badges** use shared helpers (`streaks()`, `firstPostOfDay()`, `countWhere()`); most definitions are a few lines.
- **Stories** return an interest score (how rare is this compared to the group). Each player sees their top 5–6 cards, so new story ideas compete for a slot.
- **Awards replay chronologically**, so `earnedOn` is deterministic and new data never revokes an old badge.

### Where definitions live

- **Generic** metrics/badges/records/stories: `packages/stats/src/<kind>/<id>.ts`.
- **Game-specific** ones (Wordle in 1, Queen Bee, purple-first in Connections): inside the game's folder.
- Types, `define*` helpers and shared helpers live in `packages/core` so `games` and `stats` don't depend on each other.

## Starter list of things to track

- **Skill:** points, solve rate, perfect rate, attempts/time per game, rating.
- **Activity:** games played, active days, breadth, streaks.
- **Social:** same-day wins, head-to-head.
- **Timing:** weekday, by puzzle date. (Post times are local only, CH-091.)
- **Group:** games over time, group fails, busiest days.
- **Chat:** message and media counts per person per day.
