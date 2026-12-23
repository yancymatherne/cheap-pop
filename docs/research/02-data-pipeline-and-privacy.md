# 02 — Data pipeline and privacy

## Ingestion options considered

| Option | Friction | Risk | Decision |
|--------|----------|------|----------|
| WhatsApp **Export chat** (without media) → `.txt` | ~10 seconds, manual | None | **v1** |
| Linked-device reader (whatsapp-web.js, Baileys) on a laptop cron | None once running | Unofficial; can break; number could be flagged | Later, spare number |
| Paste box on the site | Manual per message | Needs a backend to store anything | Dropped |
| CLI paste/import | Manual per message | None | Dropped: re-exporting is just as fast and already deduplicates |

## Export format notes

- Each line looks like `12/5/26, 9:14 AM - Sender: text`, with a narrow no-break space before AM/PM. The **date format depends on the exporting phone's language/region settings**; one person exports, from an Android phone in US English, so the reader takes only that layout.
- Messages can span **multiple lines**.
- Timestamps are in the **exporting phone's time zone**, not the sender's, with **minute precision** only.
- An export contains only what is on the phone. After a phone replacement without a restored backup, exports start from zero, so **exports are not always full history**.
- Edited messages carry an "edited" marker in their text.
- Attachments appear as `<Media omitted>` (GIFs and photos are probably indistinguishable).
- The reader is our own (`apps/ingest/src/export`). `whatsapp-chat-parser` was the candidate, but it was last released in 2024, reads timestamps in the laptop's time zone instead of the exporting phone's, and does not report the date order it detected. Ours reads one layout with one pattern, straight into Temporal, and stops on anything else rather than guessing (#138). JavaScript has no format-string date parser, and a parsing library would be a second date library beside Temporal (ADR-006).

## Local store (laptop only)

```
~/.cheap-pop/            # outside the repo is safest
  raw.sqlite             # every message ever seen
  aliases.yaml           # sender → player mapping, locations, time zones
  exports/               # optional: original export files
```

- **messages**: `ts_utc`, `sender_raw`, resolved `player`, `text` (normalized), `occurrences`, first/last `export_file`.
- **imports**: file, detected date format, exporter time zone (`--tz`, default the laptop's), message count, imported at.

### The store is an append-only union of every export

- Messages are **only ever added**. A message missing from a newer export is never deleted.
- Full, partial and overlapping exports all merge the same way, so the broken-phone case needs no special handling.
- **Dedupe key:** `ts_utc` (minute) + resolved player + kind + text (as the reader cleaned it, with the edited marker removed). Using the resolved player, not the raw display name, survives contacts saved differently on a new phone. The store itself keys on the raw sender, since aliases change after an import; the build dedupes on the resolved player (`store/distinct.ts`).
- **Repeats within a minute:** identical messages from the same player in the same minute are counted, and a re-import keeps `max(stored, seen)`. No double counting, no lost real repeats.
- **Edits:** the edited marker is stripped before comparing; the newest text wins: an unedited message is dropped when a later import has an edited one from the same player in the same minute, since that export would still hold the original otherwise. This assumes exports are imported oldest first.
- **One layout is read:** US-English Android, `12/7/26, 6:05 PM - Sender: text`. Ingest stops at a line in any other layout (a new phone's language or region, an iPhone) rather than misread it; supporting one means another line pattern in the reader.
- Losing the store (laptop failure) is accepted risk: published `data/` still holds every parsed result, so only the ability to re-parse old raw text is lost.
- Everything is **re-parsed from scratch on every run**. Cheap at this scale, and it means a new or fixed parser automatically backfills all history.
- The phone's chat history is the ultimate backup; the store can always be rebuilt from a fresh export.

## Parsing

- Every game parser scans the **whole message** and claims the spans that belong to it, so one message can produce several results.
- Overlapping claims are flagged.
- **Commentary is normal.** Messages mix shares with chat: text before, after, between and directly under shares, and commentary that looks like a score ("3/6 is embarrassing", "🟩🟩 lol", "my 962 beats yours"). Parsers match on each game's strong anchors (header lines like `Puzzle #`, `/ 1,000`, domain lines) and stop where the share format ends; loose patterns never create a result.
- A message with scores and commentary counts as score posts, and its commentary counts as one chat message in chat stats. Commentary text is never stored in `data/`.
- Leftover text that still **looks** like a score (emoji grids, `#123`, `x/6`, times) goes to the **unknown-score report**, grouped by its first line with digits stripped, so popular new games are obvious. Working name: **Falls Count Anywhere**.
  - Implemented as `pnpm unknown-scores <export.txt>` (`apps/ingest/src/parse/unknown.ts`). It prints to the terminal and writes nothing. A paragraph of unclaimed text counts when it has a score-like line (`#123`, `4/6`, `693 / 1,000`, a time, `Score: 852`, or a row of three or more grid emoji); it is grouped by its first line, with dates folded to `‹date›`, numbers to `N` and grids to `▦`, after private names, the export's senders, mentions and phone-like text are redacted. A group is shown only when posted 3 or more times on 2 or more days, so a one-off comment with a score in it stays out; `--min-posts` and `--min-days` change that for one run, to look for a game someone has just started. Group labels are what people posted: keep them off GitHub.
- Results are keyed by **puzzle number → date** using each game's epoch, not by posting time. This handles late-night and next-day posts and catches wrong-day puzzles.
- **No late-post rule.** A result counts for its puzzle's day whenever it was posted. Batch ingestion makes posting time irrelevant, and this is for fun. (A fairness cutoff was considered and dropped.)
- Messages that are not scores contribute only **counts** (messages, media) per player per day.

## Aliases and anonymous names

```yaml
players:
  p_7kq2xw:
    name: Dave
    slugs: [dave]           # current first, then past slugs
    initials: D             # optional override; default derived from name
    senders: ["+1 555 0101", "Dave Work", "+1 555 0199"]
    location: { city: Seattle, tz: America/Los_Angeles, precision: city }
  p_m3c9da:
    name: Sleepy Otter
    slugs: [sleepy-otter]
    senders: ["+44 7700 900123"]
```

- Each player has a **permanent random ID** (e.g. `p_7kq2xw`) created with the entry and never derived from a phone number or name. Display names can change freely; data and URLs use the ID.
- Each player has a **list of senders** (numbers or display names). Several numbers can belong to one player.
- Senders are matched loosely, since phones format them differently: a number is compared by its digits (`+1 (555) 010-1234` equals `+1 555 010 1234`), and a name ignoring case, extra spaces and WhatsApp's leading `~`.
- **Merging is manual only.** The script never guesses that two senders are the same person.
- **Unknown senders are never dropped.** On first sight they get a **random** adjective + animal/food name ("Sleepy Otter", "Turbo Muffin"), stored in `aliases.yaml` so it is stable across runs. Names are unique.
- Names are **random, not derived from a hash of the number**: phone numbers are a small space, so a hash could be brute-forced back.
- To merge, move the absorbed player's senders and slugs onto the survivor (the slugs after the survivor's current one) and delete the absorbed entry. The survivor keeps their ID. The absorbed player's old links still work, because a past slug leads to its player, and their history follows on the next rebuild, because every result is assigned by its sender.
- To rename, change the player's `name` only. The next ingest puts the new name's slug first and keeps the old ones after it, saved to `aliases.yaml`, so old links keep working (CH-030). A new name whose slug is another player's stops ingest.
- The same sender listed under two players is a **hard error**.
- Each player has an **IANA time zone** (not a fixed offset) so DST is correct, including the weeks when the US and Europe switch on different dates. It is published, with the player's city, only when they agreed, for the map and local clocks.
- **When anyone posted is never published**, as an hour, an order or a time after a reset. Results carry only what the share says. One exception, for the Ring the Bell badge: each game's **first post**, its player and puzzle date, is published with the game. It reveals who posted a game first, never when ([ADR-009](../adr/009-first-post-per-game.md)).

## Days

- A **leaderboard day** runs midnight to midnight in one fixed zone, `America/Los_Angeles` (`LEADERBOARD_TIME_ZONE` in `@cheap-pop/core`).
- A **result** goes on its puzzle's own date, read from the share (a printed date, or a puzzle number counted from the game's epoch). When the game resets does not matter: puzzle #123 for Dec 8 is on Dec 8.
- A **chat message** goes on the Pacific date it was sent, for every player. Pacific midnight is 2am Central and 3am Eastern, so late-night chat still counts for its day, and the group rarely posts before then. One zone keeps days the same for everyone and makes a rebuild give the same files wherever ingest runs.
- `--tz` is only the zone of the phone that made the export, needed to read its timestamps.
- "Today" in the site is the visitor's own date. It never affects scoring.

## Identifiers

- **Player:** random permanent ID (above), used for all data. Never a name, number or hash of either.
- **Player slug:** the public, link-facing key, slugged from the current display name (`dave`, `sleepy-otter`). Each player keeps a list of past slugs so old links keep working after renames; merges move the absorbed player's slugs to the survivor. Slugs are unique across all current and past slugs; a collision stops ingest with an error rather than auto-suffixing.
- **Game:** the game folder's readable slug (`wordle`, `nyt-mini`). Public, permanent, never changed when the display name changes, and specific enough to avoid collisions.
- **Puzzle:** game ID + puzzle number.
- **Result:** game + puzzle + player. One result per player per puzzle; if a player posts the same puzzle twice, the first post wins.

## What gets published

Only nickname-keyed, derived data in `data/`:

```
data/                          # flat; every file is named for what it holds
  manifest.json                # { kind: "manifest", schemaVersion, lastUpdated, players, games,
                               #   gameResultYears, chatStatsYears }
                               #   player: id, name, slugs, initials, color, avatar?, city?, tz?
                               #   game:   id, name, url, tags
  game-results-2026.json       # { kind: "game-results", year, schemaVersion, results }
                               #   result: date, game (id), puzzle, player (id), raw, points, solved, perfect,
                               #           attempts?, timeSec?, hints?, rounds?, meta?
  chat-stats-2026.json         # { kind: "chat-stats", year, schemaVersion, days }
                               #   day:    date, player (id), messages, media
```

Results are filed by their puzzle's year and chat days by their own date, so a yearly file holds only its year. Each file's `kind` and `year` must match its name; validation rejects a file that does not (`schemaForFile` in `packages/schema`). A date range that crosses New Year reads both years' files.

The exact contract, including the limits on every text field, is the zod schemas in `packages/schema`; the matching TypeScript types are in `packages/core`.

## Guardrails

1. **Whitelist schema** (zod, strict): any field not in the published schema fails the build of `data/`.
2. **No hashed identifiers** of phone numbers anywhere.
3. **Leak check** before commit: scan everything to be published for phone-number-like strings and for every real name/sender in `aliases.yaml`; abort on any match.
4. The leak check also scans **the rest of the repo**, tests and docs included (fixtures must be anonymized real messages), and runs in CI.
   - Implemented as `pnpm leak-check` (`apps/ingest/src/leak`). It covers every text file git tracks or would track, except files that are numbers by nature: the design mockups in `docs/design`, CSS and the lockfile. A file named exactly `.gitkeep` is skipped. Each line is NFKC-normalized first, so no-break spaces, full-width digits and decomposed accents are matched like their plain forms.
   - Pattern rules: phone-number-like digits with any spaces, brackets, dots, slashes or dashes as separators (numbers that cannot be real, such as US 555-01xx with or without an area code, area code 555 and UK 07700 900xxx, are allowed, and so is a row of scores like MapTap's `97 93 100 96 95`), WhatsApp mentions (`@` plus invisible marks, or `@` plus a number) and hex strings of 32 or more characters. A line marked `leak-check: fake` skips the pattern rules (the leak check's own tests need phone-shaped text); names are still checked there.
   - Locally it adds every sender in `aliases.yaml` and the store, and every name mentioned in the raw exports (and in the export being ingested), except published names and names under three letters. A name matches whatever joins its words (`Mel Jones`, `mel-jones`, `mel.jones`, `mel_jones`). Findings are printed masked.
   - It runs in CI, in `pnpm check`, in a pre-commit hook (`.githooks/pre-commit`; `pnpm install` sets `core.hooksPath` through the `prepare` script), and in `pnpm ingest`, which scans the built files and the repo before it changes `data/`, skipping the data files the build replaces, so a rename can publish over the file that holds the old name. The hook scans the staged version of each file (`pnpm leak-check --staged`), so it checks exactly what the commit will hold; `git commit --no-verify` skips it.
   - **Real names are only checked on the owner's laptop** (the hook, `pnpm check` and ingest), because the names live in `~/.cheap-pop` and CI does not have them. CI runs the pattern rules only. So a commit that skips the laptop's checks (`--no-verify`, an edit in GitHub's web editor, another machine) is checked for patterns but not names. Accepted for a one-owner repo; giving CI the names through an Actions secret is the fix if that changes.
5. Location is published only at the configured precision (city at most) with rounded coordinates. Confirm with friends before publishing locations.
6. The site is **public** (free Pages requires a public repo), so assume everything in `data/` is world-readable.
7. Git history is hard to scrub, so the checks run **before** every commit, not after.
8. `.gitignore` covers exports, `*.sqlite`, `aliases.yaml` and `.env*` even though the store lives outside the repo.
