# 08 — UX and product review, December 2026

A review of the whole site at the end of M6: consistency, how easy it is to understand and get around, usefulness, fun, and the wrestling voice. Every finding is an issue, to accept or decline as it comes up: in M7, apart from the two that depend on fresh data, which are in M8. The plan ID is given with each.

**How it was done (Dec 22, 2026):** every page at 420 px and the home page at 1,280 px, on `pnpm dev` with the data through Dec 19 plus catfishing.net and Kabloom from a dry run, so all 12 games showed. Player names below are the site's own stand-ins.

## In short

The core is strong. The title belt, the Hall of fame's "which stood N days", and the Rivalry page are fun and specific to this group rather than a generic stats dashboard. The weaknesses are at the edges: navigation buries the best features, nothing explains the badges, the home and player pages are very long, and the site doesn't know who you are, so it can't answer the daily question: what haven't I played, and am I winning?

## Strengths

- **Title belt:** the belt graphic, "Your champion", the number one contender, belt records, the champion calendar and title history. The best-designed page.
- **Hall of fame:** each record tells a story ("Beat Salty Jackal's 11 on Dec 18, which stood 71 days").
- **Rivalry:** a big head-to-head score, the last 14 days as tiles, who owns which game, best runs and closest races ("by 0.1 points"). Rich and personal.
- **Game pages** follow a clear order: play, latest puzzle, leaderboard, score by day, question by question, latest results.
- **The voice, where it's used:** "Main event · Title match", "awaits a challenger", "Undercard", "Worst offender: A tie", "Finisher · best game by win rate".
- **Consistent building blocks:** one section header, player names with avatars everywhere, one date style ("Dec 19"), back links that follow the hierarchy, charts that work without color (marker shapes).

## Weaknesses

### Navigation and organization

1. **The best features are buried.** Title belt, Hall of fame and Group fails are reachable only from link cards at the very bottom of the home page, about 2,800 px down on a phone; Rivalry only from the bottom of Players and from head-to-head rows. (CH-146)
2. **No badge page.** `/badges` is a 404. With about 60 badges whose names are puns ("Small Package", "Enhancement Talent", "Catering"), nobody can find out what a badge means or how to earn it. The biggest gap. (CH-145)
3. **Avatar marks are never explained:** the "#1" bubble is the number one contender, the gold strap the champion. (CH-147)
4. **Players is thin:** names and result counts. (CH-148)

### Home

5. **The day summary can be one person:** on Dec 19, "Salty Jackal leads" with the four others at "no results". (CH-149)
6. **Eight metric chips** on the leaderboard overflow on a phone ("Days act…" is cut off, with no sign that it scrolls). (CH-150)
7. **#1 on very few results:** Ultimate Scone leads the week on 16 results over 3 days against Salty Jackal's 63. That follows ADR-005's no minimum, but reads as unfair without a mark such as "provisional". (CH-151)
8. **Fractional wins** ("37.5", ties counted as halves) look like a bug. (CH-152)
9. **Latest results** on Home was six rows from one player on one day. (CH-153)
10. **The page is very long:** day, leaderboard, badges, head-to-head, heatmap, weekdays, results, then the links. (CH-154)

### Player page

11. **The badge wall** is about 50 emoji with no labels, tiered badges repeated (🌀🌀, 🏮🏮), which looks like a bug; the badge list below runs to about 50 rows, and the page to about 5,900 px. (CH-155)
12. **The rating breakdown** shows "100% · 2.38" with nothing saying what 2.38 is, and a tile wraps as "63 · 12 / games". (CH-156)

### Game page and The Card

13. **The Card barely shows today.** It is the natural "what's left to play" page, but leads with results in 30 days; who posted on the latest day is a row of small avatars with no label, which reads as the game's leader (Connections had none on Dec 19). (CH-157)
14. **Retired games** (added by the owner after the review): The Card hides games nobody has played in 30 days behind "Show retired games". There is no need to hide them; sorted by most recently played and most results, they sink to the bottom on their own. (CH-165)
15. **"Group solve rate 100% · 0 fails"** says nothing for games that can't be failed: catfishing.net, Kabloom, digit.party. (CH-158)
16. **A game's own badges and records** aren't on its page. (CH-159)

### Smaller

17. **Badge tiers:** roman numerals wrap on their own line ("Perfect in Kabloom / I"), and Latest badges shows two identical "Perfect in Kabloom I" cards side by side. (CH-160)
18. **Rivalry** lists games the pair never shared ("Kabloom 0 – 0"), and shows the period twice (the selector, then "All time"). (CH-161)

## The wrestling voice

**Great:** Cutting a Promo (most messages), Enhancement Talent (you made everyone look good), Catering, Small Package (the roll-up upset), Ladder Match (last to first), Heel Turn (taking the belt from your tag partner), Count-Out (a streak ends), Ring the Bell, Run-In, Falls Count Anywhere, Champion Advantage, Squash Match, Monster Heel, Jobber, Kick Out, Tap Out, Off the Top Rope, Handicap Match, Main Eventer, Undisputed.

**Fine:** Iron Man, Workhorse, Grand Slam, Five-Star Match, Shooting Star Press, Open Challenge, Gauntlet, Botch, Ten Count, Surprise Return, Comeback Tour.

**Stretched:** Mid-Carder rewards days as number one contender, which is closer to the main event than the mid-card.

**Off-voice:** the game badges are game-themed, not wrestling. (CH-162)

| Now | Suggestion | Why |
|---|---|---|
| Bullseye (MapTap) | Sharpshooter | Bret Hart's finisher; it's about accuracy |
| Pinpoint (GeoGames) | Pinfall | three perfect rounds is a pin |
| Card in Reverse (Connections) | Reversal | a counter |
| Speed Climber (Kabloom) | Quick Count | a fast referee's count |
| One Percenter (Kabloom) | Generational Talent | |
| Purple First, Two Lanterns, One in a Krillion, Fastest on the Wire | keep | the game's own references |

**Page names** (CH-163): Players → Roster, Rivalry → Feud, Group fails → Botchamania (the wrestling blooper series, an exact fit). The Card and Hall of fame already work.

## Bigger ideas

- **The "I'm…" picker** (CH-164): pick yourself once, kept on the device. The site highlights you everywhere, and The Card shows what you have left to play today. The most useful single addition.
- **A badge page** (CH-145) like the Hall of fame: each badge's icon, a one-line rule, who holds it, and the ones nobody has. Tapping a badge anywhere goes there; it is also where the puns get explained.
- **A fourth tab** (CH-146), "Belt" or "Title", with Hall of fame and Group fails under it, or a "More" tab.
- **Shorter long pages** (CH-154, CH-155): three badges and "All 52 badges →", the wall as counts with tiers, Home trimmed to the day, the leaderboard and the belt.
- **Today on The Card** (CH-157): who has posted each game today, said in words, or "nobody yet"; and no retired section (CH-165).

## Suggested order

1. Badge page (CH-145)
2. Belt, Hall of fame and Group fails in the navigation (CH-146)
3. A shorter player page (CH-155)
4. Wrestling names (CH-162, CH-163): the owner's call, since names are taste

The "I'm…" picker and today on The Card (CH-164, CH-157) went to M8 instead: results reach the site only when the owner runs an ingest, so its "today" is usually a day or more behind, and what you have left to play today is something the site can't yet know.
