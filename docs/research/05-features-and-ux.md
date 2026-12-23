# 05 — Features and UX

All screens are mocked up in [`../design`](../design/README.md). Sample data only.

## Principles

- **Mobile first.** Friends open links from WhatsApp on phones. Desktop must still render well.
- **Light and dark mode.** Default follows the OS (`prefers-color-scheme`); a System / Light / Dark toggle overrides it. Custom colors (player colors, heatmap ramps, chart lines, map) are theme tokens with light and dark values; player colors are slightly brighter in dark mode, and heatmaps invert so darker means less.
- **Player colors are stable** per player everywhere (fixed assignment, never by rank).
- **Touch targets ≥ 44 px**, real buttons and links, sufficient contrast.

## Avatars

One shared `Avatar` component used everywhere a player appears (lists, cards, profile headers, chart labels), in several sizes.

- **v1: initials.** One word → one letter (Dave → D); two or more words → two letters (Turbo Muffin → TM). Optional `initials` override in `aliases.yaml` for clashes. Background is the player color; text color is chosen for contrast in both themes.
- **Later: images.** Optional `avatar` in the manifest pointing to `data/avatars/<player-id>.webp`, falling back to initials. The site is public, so prefer illustrated avatars or icons over photos of real faces.
- **Champion belt.** A `champion` flag wraps the avatar in a belt: a gold strap across the lower part of the circle with a center plate, drawn as a scalable SVG overlay. At small sizes it simplifies to a gold ring plus a tiny plate. The plate shape marks the champ without relying on color, and the accessible name says "current champion". Driven by the belt calculation, so it follows the title everywhere.
- **One decoration at a time.** The overlay can later show other states (streak flame, new player), but never more than one.

## Accessibility: color vision

At least one player has red-green color vision deficiency. Rule: **color is never the only signal** in Cheap Pop's own UI.

- **Player identity:** an initial avatar or name label always accompanies a player color. Charts label lines directly (name at the line end) instead of relying on a legend; multi-series charts also vary marker shape or dash pattern.
- **Palette:** use a colorblind-safe categorical set such as Okabe–Ito (blue, orange, bluish green, reddish purple, sky blue, vermillion), with player colors that also differ in **lightness**. The current mockup palette has confusable pairs (blue/purple, teal/blue) and must be revised.
- **Good vs bad:** no red/green deltas. Use ▲/▼ and +/− with blue/orange.
- **Bars and splits:** win/loss bars and head-to-head splits carry numbers or initials on the bars.
- **Heatmaps:** single-hue light-to-dark ramps (already the case).
- **Game colors are never changed.** Result tiles render exactly as posted, so they match what everyone sees in the game. A player using a game's high-contrast mode (e.g. Wordle 🟧🟦 instead of 🟩🟨) sees their tiles that way. The actual result ("3/6", "0:48", "perfect") is always shown as text beside the tiles, so tiles are decorative.
- **Parsers accept both standard and high-contrast emoji sets** for every game that has them, covered by fixtures in each game's tests.
- **No setting:** a "colorblind-friendly" toggle was planned, to swap in the safest palette and add patterns. It was dropped in CH-049 (#124): the default palette already is the safest Okabe–Ito set, nudged until it passes the check below, and the one chart where color alone told players apart (a game's round chart) now gives each player a marker shape. A safe default helps everyone, including anyone who would not look for a toggle.
- **Checks:** review every screen in light and dark with a colorblindness simulator (Chrome DevTools). `packages/core/src/palette.test.ts` checks in CI that every two player colors, in both themes, stay at least 10 apart (OKLab × 100) with normal vision, protanopia and deuteranopia, and 6 with tritanopia.

## Core screens

| Screen | Contents |
|--------|----------|
| Home / Boards | Today card (who leads, who has posted), period tabs (Day/Week/Month/All) with arrows back to earlier days, weeks and months, as on the feud page, category chips, leaderboard with deltas and min-games note, latest badges, head-to-head, group activity, bottom nav. No latest results feed: each game and player page has its own (CH-154) |
| Player profile | Stat tiles, Puzzler Rating breakdown, rating over time vs group, calendar heatmap, head-to-head records, best games, a spider chart of average points per game vs the group |
| Game detail | Play button (links to the game), today's results with result shapes, every result by score and day with each player's last-10 average as a line, and points beside the score (CH-143), round breakdown (each round position for the group and one player, for games with rounds), game stats, other games |
| The Card | Quick links to play every game, sorted by recent popularity, then by when last played, so games nobody plays any more sink to the bottom rather than being hidden; a play button each (from the game's `url`), initials of who has played today, an optional "I'm…" picker saved in the browser that highlights games you haven't played today. Replaces the Games tab in the bottom nav (Boards, Card, Roster, Map; the Players tab became the Roster in CH-163); tapping a game opens its detail page. Good to save to a phone home screen |
| Map / local time | Puzzle reset wave with feud arcs, local clocks |

## Time zones and the map

- Store an **IANA zone per player**, for local clocks and streak-at-risk countdowns (published only with the player's agreement), and for the local post-time script.
- **Puzzle number stays the key for which day a result belongs to.** When anyone posted is never published.
- Location precision: city at most (Seattle, New Orleans, Washington DC, London).
- Map: `d3-geo` + `world-atlas` SVG cropped to the North Atlantic (West Coast to Western Europe) so the pins aren't a tiny cluster.
- Ideas: **puzzle reset wave** (midnight sweeping across the map, players lighting up as their puzzle unlocks), a **day/night line**, **feud arcs** weighted by head-to-head.

## Post-time stats, local only

When anyone posted is never shown on the site or in GitHub. These are a local script at the end of the plan (CH-091), printed in the terminal:

- 24-hour posting strips (early bird vs night owl), and an hour × weekday heatmap per player.
- **Time after reset**: median time from the game's reset to first post. Resets differ by game (see the reset table in [07](07-game-catalog.md)).
- **First to post** each day, and Dark Match (solves after local midnight).
- **Score vs time of day**: "are you better with coffee?" The most interesting of these.

## Fun features

| Feature | Notes |
|---------|-------|
| **Year in review (per player)** | Swipeable cards: total puzzles, rarest feat, nemesis, night-owl rating, biggest week. Cards chosen by interest score. |
| **Year in review (group)** | Total puzzles, game of the year, champion and standings, busiest day, chat stats (non-score messages and media counts only), shared losses. |
| **Sunday recap image** | Portrait (4:5) image plus paste-ready text, generated by the ingest step, to post back into WhatsApp. |
| **Feud page** (the Rivalry page until CH-163) | Any two players: all-time record, last 14 days, who owns which game, best winning runs, closest races. |
| **Game rise and fall** | Results a day in each week, for all games or one chosen, games on one fixed scale, to a result a day from every player, and all games on their own, and a lifespans timeline. A stacked area by game was tried and dropped: it read as total activity. The rising and fading cards were dropped (Dec 2026): with a few months of data, there is little to say. |
| **Hall of fame** | All-time records with holder and date, the most recently broken first. A rarest feat was dropped (#223): no measure of rarity works across games with perfects, fine-grained scores or neither. The story engine's interest scoring may find one later. |
| **Botchamania** (Group fails until CH-163) | Puzzles that beat everyone who tried them. |
| **Streak at risk** | Home banner with countdown to each player's local midnight; only for streaks of 7+ days. |
| **Title belt** | Champion card, tonight's title defense, title history, belt records. See [03](03-scoring-stats-badges.md). |
| **Link previews** | OG image for links shared in WhatsApp ("This week: Mel leads"). Must be generated by the ingest step, since the app build is data-free. |

## Theme and naming

- **Name:** Cheap Pop (`cheap-pop`). In wrestling, a cheap pop is an easy crowd reaction; posting your score is fishing for one.
- Tagline candidates: "Daily puzzle scores, for the cheap pop." / "Every 3/6 deserves a crowd." / "Post your score. Get your pop."
- In-app vocabulary: see [`docs/vocabulary.md`](../vocabulary.md).
- Names considered: Brag Board (placeholder), Bragdle, Leaderbored, Streakhouse, Gridiron, Gloat, Dailies, Kayfabe, Heel Turn, Three Count, Main Event, Sore Winners, Petty Stats.
