# 07 — Game catalog

Share formats for the games the group plays, with real samples (December 2026) that become parser fixtures. Samples are copied verbatim, including odd spacing. Web-sourced formats are marked as unconfirmed until a real sample replaces them.

## Cross-cutting parsing rules (learned from samples)

- **Formats change over time.** MapTap added an emoji after each round score sometime after mid-2026 web examples were posted. Parsers must be tolerant: take what they need and ignore extras, so one parser reads old and new formats alike (MapTap's rounds with and without emoji, The Loop's old and new layouts).
- **Dates come in many shapes:** `Dec 7th`, `September 3rd`, `December 7`, `Dec. 7, 2026`, `Dec 7, 2026`. Some include the year, some don't. Accept full and abbreviated months, with or without a period, with or without ordinal suffixes. When the year is missing, infer it from the message timestamp (careful around New Year).
- **Whitespace is unreliable:** trailing spaces, runs of spaces (`T   I   G   H …`), blank lines, and WhatsApp may re-wrap lines. Normalize before matching.
- **Emoji normalization:** strip variation selectors (U+FE0F) and compare base code points (`⬜️` vs `⬜`, `✅` vs `✔️`).
- **Accept high-contrast emoji sets** where a game offers them.
- **Extra lines are common:** page titles (`Tightrope, a daily trivia game | Britannica`), URLs, taglines (`I couldn't solve it. Can you?`). Detect on a few strong anchors, not the whole layout.
- **One message can contain several shares and commentary** (see [02](02-data-pipeline-and-privacy.md)). Each parser stops where its share format ends, so a line typed directly under a grid is not part of the share. Fixtures should include shares wrapped in commentary.
- **One result per player per puzzle: the first post wins.** A repost of the same share and a correction (a second share of the puzzle with a different score) are both ignored. A forwarded result ("Mel got 3/6") has no share header, so no parser reads it, and it is never credited to the sender or to the player it names. An Android export does not mark forwarded messages, so a whole share copied from someone else would count as the sender's; the chat has never done this. As of December 2026 the export holds three reposts, all identical and within a minute, and no corrections or forwards. Revisit if that changes.

## Families

| Family | Games | Shared traits |
|--------|-------|---------------|
| GeoGames (one engine) | GeoSports, GeoHistory, GeoScreen (also GeoFooty) | `<Name> · <Mon> <day><ordinal>`, `<score> / 1,000`, 5 round emojis, domain line |
| Britannica | Tightrope, Revealed, likely The Loop (also Tagline, Reunion, Quordle) | Dated shares; header/title lines |
| NYT | Connections (also Wordle, Strands, Mini, Spelling Bee) | `Puzzle #<n>` numbering; colored square grids |

## Points, perfect and botch

Decided in [ADR-004](../adr/004-points-out-of-the-best-possible.md), which replaced ADR-003's curve. Every game's points are the result's **score out of the best possible**, 0–100, with no curve: if the group is bad at a game, its points are low. Each game's scale is below. **Botch** is the same rule everywhere: a fail, or under 40 points. **Perfect** is each game's own rule, below.

## Games

### GeoSports / GeoHistory / GeoScreen (GeoGames family)

```
GeoSports · Dec 7th
693 / 1,000
🟢🟡🟢🔴🟡
www.geosports.app
```
```
GeoHistory · Dec 7th
967 / 1,000
📜🟢🟢🟢🟢
www.geohistory.gg
```
```
GeoScreen · Dec 7th
844 / 1,000
🟢🎬🟡🟢🟡
www.geoscreen.gg
```
```
GeoSports · Dec 7th
898 / 1,000
🏆🏆🏆🟡🟢
www.geosports.app
```
```
GeoHistory · Dec 7th
987 / 1,000
📜🟢📜🟢📜
www.geohistory.gg
```
```
GeoScreen · Dec 7th
960 / 1,000
🎬🎬🟡🟢🟢
www.geoscreen.gg
```

- **Status:** all three implemented as configs of the family parser in `_families/geogames.ts` (`packages/games/src/geosports`, `geohistory`, `geoscreen`).
- **Puzzle identity:** dated, no year. Month abbreviated (`Dec 7th`) or in full (`September 22nd`).
- **Score:** 0–1,000, higher is better, always written with a comma (`1,000`). Points: the score out of 1,000; averages GeoHistory 84, GeoSports 81, GeoScreen 87.
- **Rounds:** 5, one emoji each, for one tap. Each question is worth up to 100, weighted 1, 1, 2, 3, 3 to make 1,000 (GeoSports' "How it works" page). Tiers by that question's points: **themed emoji** = 100 (the page's "Perfect — glows on results"; the share writes it as the game's emoji: 🏆 GeoSports, 📜 GeoHistory, 🎬 GeoScreen), 🟢 90–99, 🟡 50–89, 🔴 1–49, ⚫ 0 (antipodal). The themed emoji meaning 100 is inferred: the page names only the glowing green, and the themed emoji is the best tier in every share. A perfect result is a score of 1,000, whether or not the rounds line was posted.
- **Perfect:** a score of 1,000 (see Rounds). None seen yet; the best so far had four themed rounds (994).
- **Botch:** under 40 points, a score under 400: none in the history (the lowest is 505).
- **Domains differ** (`.app` vs `.gg`), so detection keys on the `Geo<Name> ·` header followed by the `/ 1,000` line, not the URL.
- **Seen in the chat** (505 GeoGames shares to Dec 2026): the header always starts a line. The domain line is missing from about 13%, often with a comment where it would be, so it is optional and a comment after the rounds is not part of the share. Once the rounds line was replaced by text (GeoHistory), and once a GeoScreen share carried 📜; in both cases the share keeps its score and has no rounds. GeoHistory (191 results, Sep–Dec) writes the month both abbreviated and in full; GeoScreen (131, from October) only abbreviated so far. Best scores: GeoHistory 993, GeoScreen 994. Most messages post two or three GeoGames together, often with other games.

### MapTap

```
www.maptap.gg December 7
87🎓 87🎓 75😂 91👑 85💫
Final score: 852
```

Older format seen on the web (no per-round emoji):
```
www.maptap.gg October 27
97 93 100 96 95
Final score: 963
```

Challenge mode (separate game ID `maptap-challenge`, unconfirmed in our chat):
```
MapTap Challenge Round - Oct 27
www.maptap.gg/challenge
99 99 100 98 100
Score: 992 in 22.5s (2.5s to spare!)
```

- **Puzzle identity:** dated, no year. Every share in the group's history writes `www.maptap.gg <full month> <day>`.
- **Score:** `Final score` (0–1,000, higher is better). Five round scores 0–100 each, weighted 1, 1, 2, 3, 3 (87+87+2·75+3·91+3·85 = 852; true of all 179 shares with a final line). Stored as `meta.score`, rounds as `rounds[].value`. Two shares leave the final line out; the score is then worked out from the rounds. A comment on the final line is not part of the share.
- **Round emoji** (🎓 😂 👑 💫 …): the game's reaction to the round's score, in overlapping bands (🎯 98–100, 🔥 96–99, … 😱 11). Stored in `rounds[].tier`; not scored on. MapTap documents no key; posts elsewhere show the same pattern (December 2026).
- **Points:** the score out of 1,000: average 85. **Perfect:** 100 in every round (none yet; the best is 991). **Botch:** under 40 points, a score under 400: none (the lowest is 559).
- **Challenge mode:** not seen in the chat (0 shares), so not parsed.

### Connections (NYT)

```
Connections
Puzzle #1275
🟨🟩🟦🟩
🟪🟪🟪🟪
🟨🟨🟨🟨
🟦🟦🟦🟦
🟩🟩🟩🟩
```

Failed run (4 mistakes, 2 groups found):
```
Connections
Puzzle #1275
🟨🟨🟨🟨
🟦🟦🟦🟦
🟩🟩🟪🟩
🟪🟩🟩🟪
🟩🟪🟩🟩
🟩🟪🟩🟩
```

- **Puzzle identity:** numbered (`Puzzle #1275`); puzzle #1 was 2023-06-12, which the chat's post dates confirm. No share in the chat has a thousands comma yet, but the NYT helper reads one.
- **No score in the share.** Derived from the grid: each row is a guess; a single-colour row is a group found, a mixed row is a mistake, and the fourth mistake ends the game, so a share has 4 to 7 rows. The grid ends at the first line that is not a row (often another game's grid after a blank line).
  - `solved` = four groups found. `attempts` = rows. `meta.mistakes` = mixed rows, 4 for a fail. `rounds[].tier` = each row as shared.
  - `perfect` = solved with 0 mistakes.
  - `meta.groupOrder` = colours of the groups found, in order, as words (`purple`, `yellow`, `blue`, `green` in the example: **purple first**, a classic flex and a badge candidate).
- **Score:** mistakes, lower is better. A fail counts as its 4 mistakes, so it stays in the average.
- **Points:** correct guesses out of guesses: 0 mistakes → 100, 1 → 80, 2 → 67, 3 → 57; a fail scores the groups it found, 2 of 6 guesses → 33. Average 83. **Perfect:** four groups with no mistake. **Botch:** a fail (11 of 159). No purple-first bonus yet: that belongs with badges.
- **In the chat (Sep–Dec 2026):** 159 shares, all in the standard colours (no high-contrast). 87 perfect, 24 with 1 mistake, 23 with 2, 14 with 3, 11 failed; 13 found purple first.

### Tightrope (Britannica)

```
Tightrope, a daily trivia game | Britannica

Dec. 7, 2026 

 T   I   G   H   T   R   O   P   E 
✅ ✅ ✅ ✅ 💔 ✅ ✅ ✅ ✅ 🎉

My Score: 1940
```
Same day, same 8/9 pattern, faster answers:
```
Tightrope, a daily trivia game | Britannica

Dec. 7, 2026 

 T   I   G   H   T   R   O   P   E 
✅ ✅ ✅ ✅ 💔 ✅ ✅ ✅ ✅ 🎉

My Score: 2090
```

Lost (three 💔 end the game; questions not reached show ⎵, and 🤕 replaces 🎉):
```
Tightrope, a daily trivia game | Britannica

Sep. 17, 2026

 T   I   G   H   T   R   O   P   E
✅ ✅ ✅ ✅ 💔 💔 ✅ 💔 ⎵ 🤕

My Score: 990
https://www.britannica.com/quiz/tightrope
```

- **Status:** implemented (`packages/games/src/tightrope`, line helpers shared with the other Britannica games in `_families/britannica.ts`).
- **Puzzle identity:** dated, with year (`Sep. 17, 2026`).
- **Score:** total, higher is better, always a multiple of 10. Nine questions, 15 seconds each; each question's points fall the longer the answer takes. Two 8/9 runs on the same day scored 1940 and 2090.
- **Maximum:** assumed 2,700 (300 a question), not confirmed: Britannica publishes no scoring rules, and its page could not be read. Third-party sites claim 2,050 or about 2,400, both below a 2,440 seen in the chat. The best seen is 2,440 (9/9) and the best per correct answer about 281 (2,250 at 8/9). Points: the score out of 2,700, at most 100: average 72. If the real maximum differs, points change with a new points version.
- **Rounds:** the questions answered, ✅ or 💔; ⎵ (not reached) is not a round. 🎉 = finished, 🤕 = lost, which can happen on the last question.
- **Perfect:** all nine ✅. **Botch:** a lost game, or under 40 points (a score under 1,080): 15 of 179.
- **Seen in the chat** (180 shares, Sep–Dec 2026): 158 have every part. Some have no title or no blank lines; 13 end with the link. 9 posts, all from one player, have only the letters, rounds and score, with no date: they count for the day they were posted (in the leaderboard's zone). One player posted the same result twice.
- **Speed estimate:** shortfall between total and (correct × per-question max) hints at answer speed. Badge idea: "Fastest on the Wire".

### Revealed (Britannica)

```
REVEALED: Dec 7, 2026 

History & Society:
⬜️⬜️⬜️⬜️⬜️⬜️⬜️⬜️⬜️
⬜️⬜️⬜️

I couldn’t solve it.  Can you?
```
Solved:
```
REVEALED: Dec 7, 2026 

History & Society:
⬜️⬜️⬜️⬜️⬜️⬜️⬜️⬜️⬜️
⬜️⬜️⬜️

I solved it in 1️⃣ Reveals & 0️⃣ Hints!
```

- **Status:** implemented (`packages/games/src/revealed`, using the Britannica line helpers).
- **Puzzle identity:** dated, with year. The link sometimes carries the site's puzzle number (`britannica.com/games/revealed/609`); the date stays the identity.
- **Format:** header, a category line (`Person:`, `Place:`, `Animals & Nature:`, `Science & Tech:`, `Arts & Culture:`, `History & Society:`), then one row of ⬜ per word of the answer. The grid is **identical for solved and failed runs**, so it carries no result. The result is the last line.
- **Result:** `I solved it in <n> Reveals & <m> Hints!` with **keycap digit emoji** (`1️⃣` = `1` + U+FE0F + U+20E3; multi-digit counts are consecutive keycaps). `I couldn’t solve it.  Can you?` = fail. A britannica.com link may follow on the same line or the next.
- **Score:** lower is better: reveals + 2 × hints, as the game page's number (hints come only after several reveals, so they weigh more). A fail has none (it counts as played, not in the average): with no time limit, players who miss tend not to post, so fails are patchy. Reveals in `meta.reveals`, hints in the shared `hints` field, the category in `meta.category`.
- **Points:** the game allows 7 reveals and a hint for every two, a fourth after the seventh, so the cost is at most 15. Points are what is left out of 16, the 16th being the solve itself: 0 → 100, 2 → 88, 4 → 75, 8 → 50, 15 → 6; a fail is 0. Average 76. **Perfect:** solved with 0 reveals and 0 hints (32 of 172). **Botch:** a fail, or under 40 points, a cost of 10 or more (19 of 172).
- **Seen in the chat** (172 shares, Sep–Dec 2026): every one parses. Up to 7 reveals and 4 hints; hints only after reveals. 22 carry the link. Some have no blank lines; one result line ended `Hint`, with no `s!`.

### digit.party

```
🟦🟦🟫🟫🟧
🟦🟦🟫🟨🟧
⬜🟦🟨🟩🟩
🟥🟥🟥🟪🟪
🟥🟥⬜🟪🟪
day 1344: 164 points 100%
https://digit.party/
```

- **Puzzle identity:** numbered (`day 1344`); day 1 was 2023-04-04, which the chat's post dates confirm.
- **Score:** raw points (164) and **percent of the day's maximum** (100%), both stored (`meta.points`, `meta.percent`). The score and the points are the percent, since raw points are not comparable across days (the max changes daily). Shown as `100%`.
- **Anchor:** the `day` line. The grid above and the `https://digit.party/` link below are taken when present, and one of them must be.
- **Grid:** 5×5 squares coloured by digit (⬛ is one of the colours; ⬜ likely isolated cells). It is drawn from the player's board and carries no result, so it is not stored. One share has a comment typed on the grid's first row: that row is left out of the share.
- **Points:** the percent: average 88. **Perfect:** 100% (7 of 130). **Botch:** under 40%: none (the lowest is 61%).

### The Loop (likely Britannica)

```
THE LOOP
Salvador Dalí: Dec 7 ✅
🟢🟢🟢🟢⚪️
```

Fail (the only sample, December 2026):
```
THE LOOP
Harpoon: Dec 12 ❌
⚪️⚪️⚪️⚪️⚪️
```

- **Puzzle identity:** dated, no year. The day's subject (`Salvador Dalí`) goes in `meta.subject`. The link sometimes carries a puzzle number (`games/loop/265`); the date is used.
- **Result:** ✅ solved, ❌ not solved. **The circles are attempts left** (confirmed by the owner, #49): 🟢🟢🟢🟢🟢 is right first time, 🟢⚪⚪⚪⚪ on the fifth attempt, ⚪⚪⚪⚪⚪ a fail. So `attempts` = 6 − greens for a solve, 5 for a fail.
- **Layout:** older shares (September 2026) put the link on the circles line after a space; later ones put it on its own line or leave it out. A comment on the circles line is not part of the share.
- **Score:** attempts, lower is better; a fail counts as 6, so it stays in the average.
- **Points:** green circles left out of 5: 1 attempt → 100, 2 → 80, 3 → 60, 4 → 40, 5 → 20, fail → 0. Average 69. **Perfect:** right first time (8 of 95). **Botch:** a fail, or the fifth attempt (8 of 95).
- **In the chat (Sep–Dec 2026):** 95 shares, all solved: 8 on the first attempt, 42 on the second, 20 on the third, 7 on the fourth, 7 on the fifth (11 older ones counted among these).

### Krillion

```
Krillion #145 🦐
335

🫧🐟🏮🦑🦑🦑🐟
```

- **Puzzle identity:** numbered (`#145`); #1 was 2026-07-16, which the chat's post dates confirm. Play link: https://krillion.io.
- **Score:** total points (`meta.score`), higher is better. Seven prompts, each scored by answer rarity, so the max is 700. Points: the total out of 700: average 41.
- **Rounds:** one tier emoji per prompt, stored as shared in `rounds[].tier`. The game doesn't show a tier's points, so none are stored. Tiers, worked out from the group's 36 shares (every total exact) and matching the tier names and points in Krillion guides (December 2026): ⬛ 0 (no answer, or one the game rejects), 🫧 Plankton 10, 🤡 Too Clever 15, 🐟 Schooler 30, 🦑 Rare 60, 🏮 Deep Cut 85, and 🌟 One in a Krillion 100, also called the gem: no one in the chat has had one yet.
- **Title emoji** (🦐) is the same on every share: the game's logo, not a rank. The game does rank a day's total (0–150 plankton up to 450+ one in a krillion), but shares from 120 to 415 all show 🦐. Not stored.
- **Perfect:** 700. **Botch:** under 40 points, a total under 280: 17 of 36, the group's typical result (the lowest is 120, the highest 415).

### Time Machine

```
Time Machine (2026-09-22)
4/6 ✨

🟥⬇
🟥⬆
🟥⬆
🟩

https://boxscore.email/games/time-machine
```

- **Puzzle identity:** dated, with the year, in ISO form (`2026-09-22`). Shares are sometimes posted the next day, so the header's date, not the post's, is the puzzle's.
- **Score:** guesses out of 6, lower is better. Each row is a guess, from the game's share code: 🟥⬆ wrong, "answer is higher" (a later year); 🟥⬇ wrong, earlier; 🟩 right. Not stored. The blank line after the score is sometimes left out. Points are the guesses left out of 6: first guess 100, then 83, 67, 50, 33, 17.
- **Fail:** not seen. The share code writes `X/6`, scored 0 points and one past the last guess (7) on the game's page. ✨ marks a solve: the share code adds it only then. Not stored.
- **Play link:** https://boxscore.email/games/time-machine (Box Score, the daily sports-games email; the link ends some shares).
- **Perfect:** right first time.
- **In the chat:** 10 shares, 2 players, Sep 22 – Oct 23, 2026. Parsed since M8 (CH-101).

### Stat Sharks

```
Stat Sharks (2026-09-22)
Statistic: Home Runs

4/10
🟢🟢🟢🟢🔴

https://boxscore.email/games/statsharks
```

- **Puzzle identity:** dated, ISO form. The day's statistic (`Home Runs`, `Strikeouts`) is kept in `meta.statistic`.
- **Rules (boxscore.email):** "Pick the player. Build the longest streak you can": each round, pick the player with more of the day's statistic.
- **Score:** right picks in a row out of 10, higher is better (`meta.score`). From the game's share code, the circles are 🟢 a right pick and 🔴 a wrong one, and the run ends at the first 🔴, so `0/10` is a lone 🔴. Points: the score out of 10.
- **Can't be failed:** every share is a finished game; a low score is a botch. **Perfect:** 10/10, which the share code marks `10/10 ✨` (not seen yet).
- **Badge:** Shark Bait, a 0/10.
- **Endless mode:** `Stat Sharks endless (date)` with `Streak: N`. Not read.
- **Play link:** https://boxscore.email/games/statsharks (Box Score; the link ends some shares).
- **In the chat:** 3 shares, 2 players, Sep 22–23, 2026. Parsed since M8 (CH-103).

### catfishing.net

```
catfishing.net
#889 - 3/10
🐟🐈🐟🐟🐟
🐈🐟🐟🐟🐈
```

- **Puzzle identity:** numbered (`#889`); #1 was 2024-06-24, which the chat's post dates confirm.
- **Score:** out of 10, higher is better (`meta.score`). Two rows of five, one per question: 🐈 right, 🐟 wrong. Points: the score out of 10, so 3/10 is 30: average 38.
- **Half right:** 🥚 is worth half a question: `#902 - 3.5/10` has three 🐈 and one 🥚. The score equals 🐈 plus half the 🥚 in all 18 shares. The site's distribution counts a 3.5 in the 3 bar.
- **Rounds:** the ten answers, in order, as tiers (🐈 100, 🥚 50, 🐟 0), charted by question. Kept only when they add up to the score.
- **Seasonal emoji:** the site swaps the answers for a while: `#915 - 5/10` at Christmas 2026 had 🎅🏻 right and ❄️ wrong. They are read as 🐈 and 🐟; a half-right emoji for the season hasn't been seen, so a share with one keeps its score but not its rows.
- **Perfect:** 10/10. **Botch:** under 40 points, a score under 4: 8 of 18, as the group's average is just under the line (the lowest is 0, the highest 7).
- **Ends:** at the second row of answers; a comment on the score line ends the share there, without the rows.
- **Play link:** https://catfishing.net.
- **In the chat:** 18 shares, 4 players, Nov 29 – Dec 18, 2026. Brought into M6 (CH-102).

### Kabloom

```
Kabloom #57 · Movies 🌋 8/8 · Golden Summit
⭐⭐⭐⭐⭐🧗🧗🧗👑
⏱️ Top in 0:45 · faster than 91%
Not one answer wasted. Only 17% reached the top.
https://kabloom.io/b/57-8
```

```
Kabloom #54 · Video games 🌋 6/8
🧗🧗🧗🧗🧗🧗🌋☁️
https://kabloom.io/b/54-6
```

- **Puzzle identity:** numbered (`#53`); #1 was Mon, Oct 26, 2026 (the site's archive), which the chat's post dates confirm.
- **Rules (kabloom.io):** 8 questions on the day's category, 25 seconds each. A wrong answer is turned down and you try another; only the clock ends the climb.
- **Score:** questions answered before time ran out, out of 8, higher is better (`meta.score`). Points: the score out of 8, so 6/8 is 75. **Solved** and **perfect:** 8/8, the top: the game's goal, which "Only 17% reached the top" counts. A climb short of it is a **fail**, so a **botch**, even a 7/8; the owner chose the game's own condition over a gentler one (Dec 2026).
- **The climb:** one emoji per question. ⭐, 🔥 and 🧗 are all answers right: they add up to the score (5 ⭐ and 3 🧗 in an 8/8; 🧗🔥🧗 in a 3/8). ⭐ is a rare answer, one few players gave: the owner saw it in the game (Dec 2026); the site doesn't say. What 🔥 means is still unknown. All are kept per question, so rare answers can be counted, for a later badge. 🌋 is where time ran out, ☁️ each question not reached, 👑 the top. Kept as rounds; the question chart leaves ☁️ out rather than counting it wrong.
- **Header:** the category between the number and the 🌋 (`TV shows`, `Video games`, `Countries`, `General knowledge`, `Movies`) and, for 8/8, the title reached (`Golden Summit`), both in `meta`. No title is known for less than 8.
- **Time:** since #57, `⏱️ Top in 0:45 · faster than 91%` after the climb: `timeSec`. Only seen on a full climb. The percent goes in `meta.fasterThan`. Badges: Quick Count is the top in 30 seconds or less, Generational Talent faster than 99%.
- **Then** a line of the game's own, about the climb (`Not one answer wasted. Only 17% reached the top.`, or `My Q2 answer was the one I needed at Q4 🤦` after a 3/8), and the link, whose path is the puzzle and the score (`/b/57-8`). The sentence is taken only when the link follows it.
- **Early format:** #48 had no category, a 🟩 per answer right and a bare `kabloom.io`.
- **Play link:** https://kabloom.io.
- **In the chat:** 8 shares, #48 to #55, Dec 2026 (CH-142).

### Two-Minute Drill

```
Two-Minute Drill #6
Better than 65% of NFL play-callers
Coached like Jonathan Gannon
Beat Nick Saban
ALA W 🟩🟧🟨🟥🟨🟨🟨🟩
Can you beat me? nfl2mindrill.com/?ch=6-65
```

- **Puzzle identity:** numbered (`#6`); #1 was 2026-10-12, the NFL daily's launch in the game's code, and the site's No. 73 on Dec 23 agrees. The College edition (`Two-Minute Drill College #N`, from 2026-11-16) is a separate daily, not read.
- **Rules (nfl2mindrill.com):** each day is a real game's last drive, and you call the plays. #6 was Alabama at Tennessee, 2022, as Nick Saban.
- **Score:** `Better than N% of NFL play-callers` (`meta.betterThan`), against simulated play-callers, so it doesn't move as more people play. Higher is better; points are the percentage. **Solved:** no drive lost (`W`, or `OT` and `HT`); a loss is a **fail**. **Perfect:** every call 🟩 in a drive not lost.
- **Rows:** one per drive: the team, the result (`W`, `L`, `OT`, `HT`) and a square per call, from the game's share code: 🟩 "the best call, or within half a point of win chance", 🟨 close, 🟧 costly, 🟥 a big miss. Past 12 calls, the squares are averaged into 12 and `(N snaps)` follows. Not stored.
- **Badge:** Outcoached, a `Beat <coach>` line, kept as `meta.beatCoach`.
- **Other lines,** all optional, and not stored but for `Beat`: `Outcalled N% of today's players`; `Coached like <coach>`, the nearest head coach by tendencies; against the real coach, `Beat`, `Matched`, `<coach> did better`, `Won, as <coach> did` or `Lost, as <coach> did`, or `Vs the real coaches: W-L` over several drives; `🔥 N-day streak`.
- **Play link:** https://nfl2mindrill.com. The share's link carries the number and the percentage (`?ch=6-65`).
- **In the chat:** 2 shares, 2 players, Oct 17, 2026.
### Minute Cryptic

```
Minute Cryptic - 16 September, 2026
"Vanilla? Ugh! Terrible ingredient for one's gag reflex?" (8)
⚪️⚪️⚪️🟡🟡🟡🟣🟣🟣🟣🟣
🏋 6 hints – 4 over the community par (147,623 solvers so far).
https://www.minutecryptic.com/?utm_source=share
```

- **Puzzle identity:** dated, day first, with the year (`16 September, 2026`).
- **Clue:** the day's cryptic clue and its answer's length. The game's text, not stored.
- **Circles:** one per piece of help the clue has: its written hints plus the answer's letters, so the count varies by clue (11 on Sep 16). From the game's share code: ⚪ a hint taken, 🟡 a letter revealed, 🟣 not taken. The count is kept in `meta.slots`.
- **Score:** hints taken, letters included, lower is better (`hints`): the share counts both, and the count always matches the circles, so a share where they differ is not read. Points: the help left out of the circles, so of 11, one hint is 91 and six 45. **Perfect:** no hints.
- **Par:** the line compares the hints with the community par, from the share code: 🏆 `k under`, 🤝 `matched the community par`, 🏋 `k over`; while few have solved, `🏁 Early solver! Just N people so far – I solved it with n hints.` Par moves as more people solve, so it is not stored.
- **Badge:** Spelled Out, every hint and every letter taken.
- **Archive:** a past clue shares `I scored: even par` (or `k under par`) instead. Not read.
- **Fail:** the game has no give-up, only revealing letters; every share counts as solved.
- **Play link:** https://www.minutecryptic.com.
- **In the chat:** 2 shares, 2 players, Sep 16, 2026.
### QB Dimes

```
Dimes No. 6
🪙🟢⚪🟢🟢
119.8 passer rating, 1 dime. Pro Bowl.
https://qbdimes.io/
```

- **Puzzle identity:** numbered (`No. 6`); No. 1 was 2026-12-08 (the site's No. 16 on Dec 23, and the chat's post dates agree).
- **Rules (qbdimes.io):** five plays a day, the same for everyone: read the coverage, snap, and throw to the open man on time. Each play is graded out of 200 (read 80, timing 40, ball 20, eyes 20, first down 40), less 40 for a pick, 20 for a sack, 50 for the hint. "Five plays make your day, shown as an NFL passer rating where 158.3 is perfect."
- **Score:** the passer rating (`meta.rating`), higher is better. Points: the rating out of 158.3, so 119.8 is 76 and 53.0 is 33. **Perfect:** 158.3. It can't be failed. **Botch:** under 40 points, a rating under 63.3.
- **Circles:** one per play, from the game's share code: 🪙 Dime, 🟡 Laser, 🟢 Good snap, ⚪ Miss, 🔴 Pick, ⚫ Sacked. "A perfect 200 thrown 12 or more yards downfield is a dime; a shorter one is a laser." The dimes are counted in `meta.dimes` and the picks in `meta.picks`; the circles are not stored.
- **Title:** the day's, by its points out of 1,000 (the rating is 158.3 × points ÷ 1,000): Hall of Fame 950+ (150.4+), MVP 820+ (129.8+), Pro Bowl 680+ (107.6+), Starter 520+ (82.3+), Backup QB 360+ (57.0+), Scout team below, kept in `meta.title`. `Played like <quarterback>.` and `Throwback: <quarterback>.` may follow.
- **Then** the link, on the same line or the next.
- **Badges:** Gold Jacket, a Hall of Fame day; Picked Apart, two or more picks in a day.
- **Not parsed:** Primetime, five more plays after Dimes (`Dimes No. N Primetime 🌙`, with 💰 when the last play is a laser, dime or good snap), and Keys, a second game on the site: no shares seen.
- **Play link:** https://qbdimes.io.
- **In the chat:** 3 shares, 2 players, No. 3 to No. 6, Dec 2026.
### No-Huddle

```
No-Huddle · Dec 20, 2026
Lost · 27 net yards · ahead of 9%
🟩🟫🟥🟩⬜❌
https://playnohuddle.com/r/Ab3dEf7h
```

```
No-Huddle · Dec 20, 2026
Won in 3 snaps · ahead of 97%
🟩🟦🟪
https://playnohuddle.com/r/Kq8mWz2p
```

- **Puzzle identity:** dated, with the year (`Dec 20, 2026`).
- **Rules (playnohuddle.com):** one drive a day, six snaps from your own 35. Each snap names an NFL player who fits a prompt, and the less obvious the answer, the more yards it gains. A throwaway gains nothing; running out the 30-second clock is a 5-yard penalty and uses the snap. A touchdown (65 yards) wins. After five snaps in field-goal range you may kick instead, and a field goal ties.
- **Result:** `Won in N snaps`, `Tied · N net yards` or `Lost · N net yards`, from the game's share code.
- **Score:** net yards, higher is better (`meta.yards`). A win shows its snaps, not its yards, so it counts as the touchdown's 65 and its snaps go in `attempts`. Points: the yards out of 65, so a win is 100 and the 27-yard loss 42. **Perfect:** a win. **Solved:** a win or a tie. A loss is a **fail**, so a **botch**.
- **Squares:** one per snap. From the game's share code (`src/core.js`): the answer's rarity tier, 🟫 Household Name, 🟩 Starter, 🟦 Sleeper, 🟪 Ball Knower, 🟨 Deep Cut; 🏈 a House Call, a touchdown from wherever the ball is; ⬜ a miss or a throwaway; 🟥 out of time; 🥅 a field goal made, ❌ one missed. The tiers are "provisional editorial estimates". Only House Calls are counted.
- **Badges:** House Call, a 🏈 snap (`meta.houseCalls` counts them); Goose Egg, a drive for 0 net yards or fewer.
- **Not seen yet:** a tie, and a loss of yards, read as a negative number.
- **Old format:** early rounds shared `No-Huddle No. N · date` / `N net yds · N TD`. None in the chat; not read.
- **Then** "ahead of N%", today's percentile, which moves as more people play: not stored. The link is the player's own result.
- **Play link:** https://playnohuddle.com.
- **In the chat:** 3 shares, 3 players, Dec 20, 2026.
### Moolbak

```
Moolbak Fri 18 Dec · Geography
🪨 Rock · 70 m · 4 answers
🟫🟫
🟫🟫
🟫
🟫🪨
The diamonds are always a little deeper down.
moolbak.com
```

- **Puzzle identity:** dated, day and month with no year (`Fri 18 Dec`), then the day's category (`Geography`, in `meta.category`).
- **Rules (moolbak.com):** "One question, five hints. You see them all before you type." An answer digs through the question and every hint it also fits; where it stops, that hint is the next question. "One answer, the diamonds at 100 m; two, gold at 90 m; three, silver at 80 m; more, just rock. A wrong answer is free, and there's no clock."
- **Score:** the depth in metres (`meta.depth`), higher is better; the answers go in `attempts`. From the game's code, the depth is 110 − 10 × answers: 💎 Diamonds 100, 🥇 Gold 90, 🥈 Silver 80, 🪨 Rock 70, 60 or 50 (six answers, the most, as each digs at least one of the six layers). Points: the depth out of 100. **Perfect:** the diamonds, one answer. It can't be failed.
- **Rows:** one per answer, from the game's share code: a 🟫 for each layer it dug through, or ⏰ when its time ran out (digging one layer), and the tier's emoji at the end of the last. Not stored.
- **Then,** short of the diamonds, `The diamonds are always a little deeper down.`, and the link.
- **Badge:** Rock Bottom, a mine that ends at 50 m.
- **Moolbak Unlimited:** the paid archive, `Moolbak Unlimited · Geography` with no date: not a daily puzzle, not read.
- **Play link:** https://moolbak.com.
- **In the chat:** 3 daily shares and 1 Unlimited, 3 players, Dec 18–19, 2026.
### Closest To The Pin

```
⛳ Closest To The Pin · Dec 23
🏈 NFL: 98
🏀 NBA: 68
⚾ MLB: 0
Total: 166 / 300
https://closest2thepin.app
```

- **Puzzle identity:** dated, without the year (`Dec 23`).
- **Rules (closest2thepin.app):** three holes a day, one NFL, one NBA and one MLB all-time list (rushing touchdowns, points per game, RBIs), each with a pin from 1 to 100. "Name a player you think is ranked at that number. You get one pick per hole." "Land on the pin for 100 points. Every spot away costs 1 point." From the game's code, a hole is `max(0, 100 − |rank − pin|)`, and 0 for a player not on the list ("Outside the top N").
- **Holes:** always NFL, NBA, MLB, in that order, each out of 100, kept as `rounds` and charted under the leagues' names. The total must be their sum.
- **Score:** the total out of 300 (`meta.score`), higher is better. Points: the total out of 300, so 166 is 55 and 113 is 38. **Perfect:** 300. It can't be failed. **Botch:** under 40 points, a total under 120.
- **Then** the link on its own line, added by the share sheet: the share code writes only the header, the holes and the total.
- **Badges:** Hole In One, a hole of 100, as the game names it; a day with two counts once.
- **Play link:** https://closest2thepin.app.
- **In the chat:** 3 shares, 3 players, Dec 13 to 23, 2026, two of them with the link.

### Wordle (NYT)

```
Wordle 1,933 2/6*

⬜⬜🟧🟧⬜
🟧🟧🟧🟧🟧
```

- **Puzzle identity:** numbered, with a thousands comma (`1,933`); #0 was 2021-06-19, so #1,933 is 2026-10-04, which the chat's post date confirms.
- **Score:** guesses out of 6, lower is better; `X/6` a fail, counted as 7. `*` is hard mode (`meta.hardMode`). Points: guesses left out of 6, as for Time Machine: 1/6 100, 2/6 83, down to 6/6 17; a fail 0. **Perfect:** 1/6.
- **Rows:** one per guess: 🟩 right letter and place, 🟨 in the word elsewhere, ⬛ (dark) or ⬜ (light) not in it; high-contrast mode shows 🟧 for 🟩 and 🟦 for 🟨. Not stored.
- **Another app:** `Wordle in 1` / `Bonus August 26, 2026` / `🟩🟩🟩🟩🟩 3:03` is not the NYT's share, and is not read.
- **Play link:** https://www.nytimes.com/games/wordle/.
- **In the chat:** 1 NYT share and 1 Bonus, Oct 2026.

## Reset times

When each game's new puzzle appears. Results never depend on it, since every share names its puzzle; it matters later for countdowns ("streak at risk", the map's reset wave, and time after reset in the local post-time script), which is when it becomes a game setting. Checked December 2026.

| Reset | Games | Source |
| --- | --- | --- |
| Midnight, the player's local time | Wordle, Connections, Strands, Quordle | NYT guides; Quordle from secondary sources |
| Midnight Eastern | GeoSports (and very likely GeoHistory, GeoScreen, GeoFooty on the same engine), Krillion, No-Huddle, Closest To The Pin, QB Dimes (or the player's own midnight, if earlier) | [GeoSports](https://geosports.app/how-it-works), [No-Huddle](https://playnohuddle.com), [Closest To The Pin](https://closest2thepin.app) and [QB Dimes](https://qbdimes.io) state it; Krillion from a guide |
| 3am Eastern | Spelling Bee (and Letter Boxed) | NYT guides |
| 10pm Eastern the evening before; 6pm on weekends | The Mini | NYT guides, which disagree on the exact days |
| Not published | Tightrope, Revealed, The Loop, MapTap, digit.party | One unofficial source says midnight for Tightrope |

In the group's export (Dec 2026), none of about 1,100 shares from the seven dated games was posted before Central midnight of its printed date, so none of them opens early (for example at midnight UTC).

## Data model implications

- `rounds: { value?: number; max?: number; tier?: string }[]`, so it covers numeric round scores (MapTap), tier emojis (GeoGames, Krillion, The Loop), correct/wrong (Tightrope) and grid rows (Connections).
- Some games score **lower is better** (Revealed: reveals and hints) and some report a **percent of a daily max** (digit.party).
- Keycap digit emoji (`1️⃣`) must be decoded as numbers.
- Puzzle identity: `numbered` (epoch) or `dated` (year inferred when missing).
- Per-game rules: points mapping, perfect rule, botch cutoff, direction (higher/lower is better).
- Game modes are separate game IDs (`maptap`, `maptap-challenge`).
