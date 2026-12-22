# Cheap Pop — design mockups

Mobile-first mockups (390 px wide phone screens) made during planning in December 2026. **All names and numbers are sample data**: Dave, Mel, Sam and Priya stand in for the real players, and Turbo Muffin shows how an unknown sender looks.

**Live canvas (owner access):** <https://claude.ai/artifact/89jh1LS7nujMj12gjTJBx6>

- **[`static/`](static/index.html): open these in a browser.** Standalone HTML snapshots of every screen in its default state (start at `static/index.html`). Links between screens work; interactive bits (tabs, pickers) are frozen.
- **[`canvas/`](canvas/): canvas sources** (`*.dc.html` artboards plus `canvas.json` for layout). They only render inside the design canvas; opened directly in a browser they show raw `{{…}}` placeholders.
- **[`tools/render_static.py`](tools/render_static.py):** regenerates `static/` from `canvas/` (`python3 docs/design/tools/render_static.py docs/design/canvas docs/design/static`; needs Python 3 and Node).

## Dropped from the site

When anyone posted is never published (doc 03), so the mockups' post-time panels will not be built: the posting-hour strips, score vs time of day and fastest after reset on Map, and the First to post badge on Main. Those stats are a local script at the end of the plan (CH-091).

## Screens

### Core (light)

| File | Screen |
|------|--------|
| `Main.dc.html` | Home: today card, leaderboard with Day/Week/Month/All tabs and categories, badges, latest results, bottom nav |
| `Player.dc.html` | Player profile: stat tiles, Puzzler Rating breakdown, rating trend, calendar heatmap, head-to-head, best games |
| `Game.dc.html` | Game detail: Play link, today's results, guess distributions, points table, game stats |
| `Map.dc.html` | Map and local time: reset wave and rivalry arcs (schematic; real map uses d3-geo), local clocks. Its posting-hour strips, score vs time of day and fastest after reset are dropped from the site (see below) |
| `Card.dc.html` | The Card: play links for every game, who has played today, an "I'm…" picker that highlights your remaining games, and games no longer played at the bottom (interactive; the mockup still folds them away, which the site no longer does) |

### Dark mode

`MainDark`, `PlayerDark`, `GameDark`, `MapDark`, `CardDark` — the same screens with dark theme colors and lighter player colors.

### More ideas

| File | Screen |
|------|--------|
| `Wrapped.dc.html` | Player year in review (five swipeable cards) |
| `GroupWrapped.dc.html` | Group year in review (six cards, includes chat stats) |
| `Recap.dc.html` | Sunday recap image (540×675, 4:5) for WhatsApp |
| `Rivalry.dc.html` | Head-to-head between any two players |
| `Trends.dc.html` | Game rise and fall: stacked area, rising/fading, lifespans |
| `Records.dc.html` | Hall of fame |
| `Fails.dc.html` | Group fails |
| `StreakRisk.dc.html` | Streak-at-risk banner |
| `Belt.dc.html` | Title belt: champion, tonight's defense, title history, belt records |

## Visual system (as mocked)

- **Type:** Space Grotesk (headings, numbers), Inter (body).
- **Light:** background `#F6F5F1`, cards `#FFFFFF`, ink `#16181D`, muted `#5E6168`, borders `#E4E2DC`.
- **Dark:** background `#0F1115`, cards `#1A1D23`, ink `#F2F1EC`, muted `#9A9DA5`, borders `#2C3038`.
- **Player colors (light / dark), based on the colorblind-safe Okabe–Ito set:**

  | Player | Light | Avatar text | Dark | Avatar text |
  |--------|-------|-------------|------|-------------|
  | Dave | `#0072B2` | white | `#4291DE` | `#0F1115` |
  | Mel | `#E69F00` | `#16181D` | `#EDBD47` | `#0F1115` |
  | Priya | `#D57FAC` | `#16181D` | `#E39AC4` | `#0F1115` |
  | Sam | `#0B9D6C` | `#16181D` | `#1DB77D` | `#0F1115` |
  | Turbo Muffin | `#52B5EF` | `#16181D` | `#A6DBFF` | `#0F1115` |
  | (sixth player) | `#D55E00` | `#16181D` | `#F27F37` | `#0F1115` |

  These are six of the eight colors in Okabe and Ito's "Color Universal Design" palette (black is the ink, yellow is too faint on the light background), three of them nudged slightly so that every two colors stay apart with protanopia and deuteranopia, which CI checks (`palette.test.ts`); the dark shades and avatar text are ours. The mockups still show the original values. The palette lives in `packages/core/src/palette.ts`. Ingest publishes each player's light color; the site looks up the dark shade and avatar text there.

  **Colors follow the order of players in `aliases.yaml`:** the first gets blue, the second orange, and so on. Reordering, inserting or removing a player changes the colors of everyone after them, so add new players at the end. Pinning a color per player is CH-113 (M8).

- **Ups and downs:** ▲/▼ plus blue (`#0B5CAD` light, `#7DB8FF` dark) for up and orange (`#B4570B` / `#FFB86B`) for down. No red/green.
- **Game colors are untouched:** Wordle-style tiles keep the game's own colors, with the result always shown as text.
- **Avatars:** initials (TM for Turbo Muffin). The champion (Priya in the sample) wears a gold belt overlay on every avatar.
- **Bottom nav:** Boards, Card, Players, Map. The Card replaces the old Games tab; game detail pages open from it.
- Every chart is drawable with Recharts, plus a CSS grid for heatmaps and d3-geo for the map.
- The palette is a starting point to be tested by our red-green colorblind friend. See the accessibility section in [`../research/05-features-and-ux.md`](../research/05-features-and-ux.md).

## Assumptions baked into the mockups

- Puzzler Rating parts use the passer-rating model (solve %, points per result, perfect %, botch %), with made-up values.
- Strands counts as a fail above 3 hints.
- Streak warnings appear for streaks of 7+ days.
- Belt changes hands on ≥3 shared games, ties to the champ.
- Recap image is 4:5 portrait.

See [`../research/06-open-questions.md`](../research/06-open-questions.md).
