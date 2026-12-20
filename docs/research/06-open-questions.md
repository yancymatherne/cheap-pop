# 06 — Open questions

Decisions still to make before or during implementation.

## Scoring

- [x] Points tables: hand-tuned per game, or calibrated from the first N weeks and then frozen? **Neither: the score ÷ the best possible, with no curve** ([ADR-004](../adr/004-points-out-of-the-best-possible.md), which replaced ADR-003's calibration).
- [x] Fail handling per game type: X/6, timed games abandoned, pass/fail-only games. **A fail scores what its share shows, out of the best possible: a Connections fail with 2 groups is 33; a fail with nothing to count is 0** (ADR-004).
- [ ] What counts as a fail where it isn't explicit (e.g. Strands with more than 3 hints)?
- [ ] Hard mode and hints: bonus, penalty, or tracked only?
- [ ] Does a game played by only one person on a day count toward head-to-head (no) and toward the rating (probably yes)?
- [x] Puzzler Rating offsets/multipliers per component (#94). **Decided in [ADR-005](../adr/005-puzzler-rating-constants.md)**: every component can reach 2.375, so the best is 158.3; perfect stays each game's own rule, no schedule adjustment. Botch is decided: **a fail or under 40 points, in every game** (ADR-004). The rating follows passer rating's spirit: it says you are a good puzzler, and botches pull it down.
- [ ] Fourth component: Botch % (current choice) vs head-to-head win rate.
- [ ] Minimum games for skill boards per period.
- [x] Which group time zone defines "week" boundaries, or purely puzzle dates? **Puzzle dates; calendar weeks, Monday to Sunday** (see [03](03-scoring-stats-achievements.md#leaderboards)).

## Title belt

- [x] Shared-games minimum (proposed 3) and tie rule (proposed: champ retains). **3 shared puzzles; the challenger must win more of them than the champ; ties go to the champ** ([ADR-008](../adr/008-title-belt-rules.md)).
- [x] Do brand-new games count toward title defenses immediately, or after a week? **Immediately.**
- [x] What happens when the champ doesn't post: auto-retain, or forfeit after N days? **Keeps it; after 7 days in a row without a result the belt is vacated, and the next day's best takes it.**

## Parsing

- [x] Rules for duplicate posts, corrections, forwarded results ("Mel got 3/6"), and puzzles from the wrong day. **First post wins; a correction does not replace it; a forwarded result is nobody's** (see [07](07-game-catalog.md)). **A puzzle more than a day ahead of its post, or more than 180 days behind, is dropped as a mistyped number.**
- [x] How to handle format changes in a game over time (versioned parsers?). **Tolerant parsers that read old and new formats alike; no versions** (see [07](07-game-catalog.md)).
- [x] GeoGames: point bands for each round tier. **Themed emoji 100, 🟢 90–99, 🟡 50–89, 🔴 1–49, ⚫ 0** (see [07](07-game-catalog.md)).
- [x] MapTap: meaning of the per-round emoji and how the final score relates to round scores. **A reaction to the round's score; final = rounds weighted 1, 1, 2, 3, 3** (see [07](07-game-catalog.md)).
- [ ] Tightrope: per-question maximum score. Britannica publishes no rules; 300 (2,700 total) is assumed.
- [ ] Revealed: points mapping for reveals and hints.
- [x] The Loop: meaning of 🟢 vs ⚪ circles, and a failed sample. **Greens are attempts left; a fail is ❌ with five ⚪.**
- [x] Krillion: emoji → rarity tier → points mapping, and the meaning of the title emoji (🦐). **⬛ 0, 🫧 10, 🤡 15, 🐟 30, 🦑 60, 🏮 85, One in a Krillion 100 (emoji not yet seen); 🦐 is the logo.**
- [ ] Points mapping for 0–1,000 score games: linear (÷10) or a table, plus perfect and botch rules per game.
- [x] How far back the chat goes and whether old formats differ. **The export starts Sep 2026; MapTap and The Loop have older layouts, both parsed** (see [07](07-game-catalog.md)).
- [x] Reading the exporting phone's locale: our own reader replaced `whatsapp-chat-parser` (see [02](02-data-pipeline-and-privacy.md)).

## Privacy and people

- [ ] Friends' consent for publishing nicknames, cities and chat counts.
- [ ] Nickname choices for the real players.
- [ ] Whether any player wants to be fully anonymous.

## Product

- [ ] Recap image format and how it gets to WhatsApp (manual share from the laptop?).
- [ ] Link preview image generation approach.
- [ ] Desktop layouts (mockups are phone-only so far).
- [ ] Avatar belt overlay: review the mocked design at small sizes (22–28 px).
- [ ] Image avatars: who makes them, and whether any player wants one.
- [ ] Have our red-green colorblind friend test the palette and toggle.
- [ ] Confirm the Okabe–Ito-based player palette (light and dark) with our colorblind friend.
