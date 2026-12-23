# Vocabulary

One word per idea, the same in code, docs, issues and on the site. Add a word here before using a new one, and rename when two words have crept in for one idea.

## From the chat

- **Sender:** a name or number exactly as an export shows it. Private; never published.
- **Player:** a person, with a permanent random ID. One player can have several senders.
- **Name** (nickname): what the site shows for a player, a random stand-in such as "Salty Jackal" until renamed in `aliases.yaml`.
- **Share:** a game's result as pasted in the chat, read by the game's parser.
- **Chat day:** a player's messages and media on one day, with shares left out.

## Scoring

- **Result:** one player's play of one puzzle, as published. One per player per puzzle; the first share wins.
- **Puzzle** and **puzzle date:** a game's daily puzzle and the day it belongs to. A result counts on its puzzle date, whenever it was posted.
- **Score:** a result in the game's own terms (`693 / 1,000`, `3/6`, a time). A game's page ranks by score.
- **Points:** a result as 0–100, its score out of the best possible. Everything across games uses points.
- **Form:** a player's average score in one game over their last 10 results, once they have 10. The game page's Last 10 column, and each player's line on its score chart.
- **Solved**, **perfect**, **botch:** whether a result solved the puzzle, was the best possible, or was a fail or under 40 points.
- **Group fail:** a puzzle two or more played that none of them solved, listed on the **Botchamania** page, named for the wrestling blooper series.
- **Hardest day** and **easiest day:** the puzzle of a game two or more played with the group's worst or best average, on its page. A game that **can't be failed** (every share counts as solved) shows no group solve rate, which would always be 100%.
- **Puzzler Rating** (the rating): one number per player for a period, from four parts.
- **Place:** a position on a leaderboard ("#1 of 4"), from `placesOf()` in stats. Not "rank".
- **Place share:** a player's place on one puzzle as a share, (players − place + 1) ÷ players: 1 for first, 0.5 for last of two (ADR-008). Only for puzzles two or more played.
- **Head-to-head:** won, lost and tied against one other player on the same puzzles; one pair's tally is a **matchup**.
- **First post:** the first result ever posted for a game, in posting order. Published with the game as its player and puzzle date, never a time (ADR-009).
- **Feud:** two players' head-to-head in full, on the feud page, over any day, week, month or all time: their record, each day's winner, who owns which game (and how often each played it), each one's **best run** (days in a row won outright, counting the days they shared a puzzle) and their **closest races** (the narrowest wins in points, and the week with the closest Puzzler Ratings).
- **Finisher:** a player's best game by win rate: the largest share of their head-to-heads won in one game, with at least 10 there.
- **Streak:** consecutive puzzle dates with a result.

## Badges

- **Badge:** something a player can earn, defined once (Workhorse, Last One Standing). Not "achievement".
- **Game badge:** a badge for one game only, defined in the game's folder (`badges` on its definition). Every game also has a **Perfect** badge, under the game's own emoji (`icon`). The rest are **wrestling badges**, earned in any game; the Badges page lists the two apart.
- **Rule:** how a badge is earned, in one sentence (`rule`), shown on the Badges page: "A result on days in a row, tiers at 7, 30, 100 and 200 days." Not "description".
- **Award:** one player earning one badge, on the day it was earned (`earnedOn`).
- **Kind:** how often a badge can be earned: `once`, `perPeriod` (once per period) or `tiered`.
- **Tier:** a tiered badge's level, shown as a roman numeral ("Workhorse II"). Not "rank" or "level".

## Records

- **Record:** the best value ever for one thing (Longest daily streak), defined once. A won–lost–tied tally is a head-to-head, not a record.
- **Entry:** a value a player reached on a date that could set a record.
- **Holder:** the player whose entry is the record now. Beating your own record raises it.
- **Broken:** a record beaten by another player; the one it was taken from is the **previous holder**.
- **Hall of fame:** the page of records.

## Screens and theme

- **Link preview:** the card a chat app shows for a link to the site: the page's title, the site's description and a picture: the main pages each have their own, the rest share the site's (`docs/design/link-preview`).
- **Roster:** the page and tab listing every player. Feud is under the same tab, in a row of links with the Roster at the top of both.
- **Honors:** the belt, Hall of fame, Badges and Botchamania, the pages under the **Title** tab. "Title" is the tab's label only; in code it would read as a page's title.
- **The card:** today's games and who has played each.
- **Rise and fall:** the page of how much each game is played, as **results a day** in each week, for all games or one, and each game's **lifespan**, its first to last result. Under The Card tab, in a row of links with The Card at the top of both, as the honors have under the Title.
- **The belt:** the championship, won and defended head-to-head; its holder is the **champion** (the champ), a run holding it a **reign** (ADR-008).
- **Match:** two players on a day they shared at least 3 puzzles; whoever won more of those puzzles wins it.
- **Title match:** the champ against one **challenger** on a day they shared at least 3 puzzles. The latest day's matches, shown live, are **tonight's title defense**. Defenses are not counted.
- **Title history:** every reign in order, on the Belt page.
- **Main event** and **undercard:** the latest day on Home as a show's lineup: the title matches, or a **battle royal** for a vacant belt (everyone against everyone; the day's best takes it), then everyone else with how many results they have posted.
- **Vacated:** the belt with no champion, after a champ goes 7 days without a result. Not "forfeited" or "stripped" on the site.
- **Number one contender** (the contender): each day, the player other than the champion with the highest sum of place shares; a label with no say over the belt. Counted in days as number one contender (ADR-008).
- **Day's best:** the player with the most puzzles won minus lost against everyone that day; takes a vacant belt.
- **Latest results:** the newest results, on a game's page and a player's. Earlier notes called it "promos"; the site does not.
- **Falls Count Anywhere:** the unknown-score report (`pnpm unknown-scores`), and the badge for the best score on a game's first day.
- **Warm-up:** the first 7 days of the data, when no game or player counts as new: the chat export begins in the middle of things.
