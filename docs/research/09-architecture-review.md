# 09 — Architecture review, December 2026

A review of the whole system, not one change at a time (CH-140): package boundaries and where code lives, the data model and how its schema evolves, performance, privacy and security, error handling, testing, accessibility, build, deploy and dependencies, and maintainability. Every finding is ranked by severity and says what became of it: **fixed** in the review's pull request, **planned** as an M8 issue (plan ID given), or **declined** with the reason.

**How it was done (Dec 23–24, 2026):** every source file read, area by area: web components and pages; web `lib` and `packages/stats`; ingest, `core`, `schema` and `games`; security, privacy, build and dependencies; and a dead-code pass with knip and the repo's own grep checks. Claims were checked by running things: a probe of the parsers against the published schema, a benchmark of the site's stats on the real data (1,852 results) and on a year of it (7,408 results, the same data repeated), `pnpm audit`, the leak check's pattern rules over every file in git history, and `pnpm ingest --dry-run` on the real export before and after the fixes.

## In short

The architecture holds up. The dependency direction is clean and enforced, the published schema really is a whitelist, the data client handles every failure it can meet, the privacy guardrails are layered (aliases, strict schema, leak check before anything touches `data/`), and the workflows run with the least access they need. The weaknesses are of two kinds. A few gaps let one odd message stop a publish or put typed text on the site; those are fixed. The rest is the cost of building feature by feature: the same list card, date arithmetic and keys written by hand in many places, page components that compute their own stats, and badge and record code that scans every result more often than it needs to, which a year of data will make slow on a phone.

## Strengths

- **Boundaries:** `core ← schema ← games ← stats ← apps` holds everywhere, with no back doors, and lint enforces it.
- **The published schema:** strict objects with every text field bounded, used by ingest before writing and by the site after fetching; game links must be `https` in both.
- **Privacy pipeline:** the store and aliases are refused inside any git repo and written owner-only; the leak check runs on a staging copy before `data/` changes; ingest refuses to publish with staged changes, unpushed commits or a branch behind. No private file or WhatsApp ID appears anywhere in git history.
- **The data client:** 404, network failure, server error, bad JSON, newer and older formats, a year file holding another year, unknown fields and retry after failure are all handled and tested.
- **Workflows:** read-only by default, `pages: write` only on the deploy job, no `pull_request_target`, no event text in `run:` steps, `mise-action` pinned to a SHA, install scripts blocked by `allowBuilds`.
- **Tests:** 1,359 tests over 121 files, snapshot tests for every parser, and registry checks every game must pass.

## Findings

### High

1. **One share the published schema refuses stopped the whole publish.** The pipeline drops a share whose puzzle or points are wrong, but nothing checked the published fields until `buildData`'s final `parse`, which throws. A Kabloom header with a long category parsed, then failed `raw`/`meta` limits, and the ingest ended in a stack trace with nothing published. **Fixed:** a share whose published fields fail `publishedShareSchema` is unplaced as "not publishable", and the registry test checks every fixture's shares against the same schema.
2. **Typed header text was published in `meta`.** The Loop's subject, Stat Sharks' statistic, Kabloom's category and title and Moolbak's category were copied from the share's header into `data/`. Anyone in the chat can type a header, so a group member's name or any other text could reach the site; the name rule in the leak check only knows senders, and CI runs the pattern rules only. Nothing on the site read these fields. Revealed already kept only a known list of categories, for this reason. **Fixed:** the parsers match these lines and drop them; the rule is written down in `packages/games/README.md`. A dry run on the real export changes only these fields.
3. **`lastUpdated` is the minute of the newest message.** Every ingest commits it with a diff of whose counts grew, so the history can pin when someone posted, which research/02 says is never published. **Planned (CH-167, #387):** publish the day instead; it changes the schema, so it goes in two steps.
4. **The player page's rating trend scanned every result 15 times per render**, with two Temporal operations per result each time: 90 ms now and 330 ms at a year on a laptop, more on a phone. **Fixed:** one pass over the last 15 weeks, grouped by week: under 10 ms for both.
5. **Load-time stats are near ADR-007's 100 ms trigger.** Badges take 58–80 ms now and about 150 ms at a year; the best-week record is quadratic (each week × player filters every result twice: 15 ms now, 110 ms at a year); and every view cached per results array is built twice per load, because `siteFacts` copies the arrays (core's `Facts` takes mutable arrays). **Planned (CH-168, #388):** readonly facts arrays and no copy, the shared views (`byPuzzle`, `streakDays`, `debuts`) cached, best-week scoped once, then re-measure against the trigger before deciding on awards at ingest (CH-139).

### Medium

6. **Award shapes (a known item):** `EarnedAward.badge` was the badge's ID while `ShownAward`, `BadgeGroup` and `BadgeHolder` carried the badge as `definition`, and `shownAwards` looked every badge up again by ID. **Fixed:** `badge` is the badge itself throughout; holders no longer repeat it; a card carries its key.
7. **A parser that threw stopped ingest without saying where.** **Fixed:** the error names the game and the message ID, never the text, and a test covers it.
8. **No test that a location is withheld without consent.** Every test used `precision: city`. **Fixed:** tests for no precision and `precision: none`; breaking the rule fails both.
9. **A stale saved sort crashed a game page.** A saved column an older build had made `COLUMN[sort.column]` undefined. **Fixed:** `useSessionState` takes a validity check, and the game page uses it.
10. **A stats bug on load read as bad data.** Any non-`DataError` became "Something went wrong while reading the data" with nothing logged. **Fixed:** its own kind, `failed`, a message that doesn't blame the data, the error logged and kept as the cause.
11. **The tap-to-open tooltip was copied three times**, and the three tooltip payloads had three shapes of naming (a known item). **Fixed:** `useSharedTooltip` in `ui/tooltip.tsx`; each payload is a named `TooltipPayload`.
12. **The list card is hand-written about twelve times** (`divide-y rounded-2xl border bg-card`, its row padding, and three drifting "card per row" lists), and the home and game leaderboards each build the same table. `statTile()` is an exported class string, and two segmented controls and nine chart axes have drifted apart. **Planned (CH-169, #394).**
13. **Pages compute their own stats.** `feud-page.tsx` is 653 lines with selection logic, URL writing and three-deep ternaries; `today-card.tsx` works out its lineup in render; the belt and rise-and-fall pages carry date logic. Pure stats live in web `lib` (`finisher`, `rivals`, `bestGames`, the feud's runs and races, `groupFails`, the contender of the last full day), and `belt.ts` does three jobs. **Planned (CH-170, #395).**
14. **The same small helpers are written by hand:** days between two dates and the day after (about 15 places), the result key `game|puzzle|player` and puzzle key (about 10), "the latest period goes without `at`" (5), a player's name with "Unknown" (7), a game name with its puzzle number (5), and a head-to-head tally under two vocabularies (`wins/losses/ties` and `won/lost/tied`). **Planned (CH-171, #389).**
15. **Parser boilerplate:** the sticky read after a header is written out 13 times (Kabloom has the helper), 11 parsers hand-write their link regex, and line helpers exist in four copies. **Planned (CH-172, #390).**
16. **`ingestWith` is about 210 lines doing four jobs**, the CLIs catch every `RangeError` as a bad `--tz`, `data/` is written file by file, a malformed or old-format published file breaks or silences the "removed" report, store errors surface as raw stack traces, and the aliases schema repeats the published limits. **Planned (CH-173, #391).**
17. **CI's checkout left the token in `.git/config`** while third-party install and build code ran. **Fixed:** `persist-credentials: false`.
18. **Actions are pinned by tag, and nothing updates dependencies.** Everything is a minor or patch behind; `pnpm audit` finds nothing. **Planned (CH-175, #392).**
19. **Shared data is read-only one level deep** (a known item): `SiteData`'s fields are readonly, but `Result`, `Player` and `Reign` are mutable. **Planned (CH-168, #388),** readonly arrays first.

### Low

20. **`site-data.tsx` sat outside `lib/data`** (a known item). **Fixed:** moved.
21. **The player and game pages read `state.data` twice** (a known item). Already fixed on `main`; the game page also found its game with `manifest.games.find` and its first date with a `"9999"` sentinel. **Fixed:** the `games` map and `earliestDate`.
22. **Dead code.** `brokenRecords` was used only by its test (the hall of fame needs never-broken records too); two workspace dependencies were never imported; package indexes re-exported a dozen names nobody imported. **Fixed:** removed. Exports used only in their own file (about 60, mostly badge thresholds) are **declined** for now: harmless, and CH-175 decides whether knip joins `pnpm check`.
23. **Stale comments and order:** stacked or orphaned doc comments in five files, a registry said to be sorted that wasn't, and Britannica's helpers naming The Loop. **Fixed.**
24. **Hand-made plurals** on the feud page while `count()` exists. **Fixed.**
25. **Counts not named as counts** (`ChampionTime.reigns`, `worstOffenders().fails`, `ProfileWeek.games`, `UnknownGroup.senders` and others), "standing" meaning two things and missing from the vocabulary, badges' "holders" against the vocabulary's "earners", `Entry` meaning an export line in one place and a record candidate in another. **Planned (CH-174, #396).**
26. **The leak check's phone rule** misses nine-digit national numbers, seven-digit local numbers and digits glued to a letter. **Planned (CH-175, #392).**
27. **Accessibility:** a lifespan run's dates can't be reached by keyboard and the screen-reader summary gives only the first and last day; The Card's stretched link shows focus only on the name; The Card's row holds a second link without the exception being written down, and `FeudLink` still advises it. **Planned (CH-176, #393).**
28. **Smaller web leftovers:** `today-card.tsx` hand-builds avatar and name six times instead of `PlayerName`; the badges page mirrors the hash with an effect and scrolls a second time; the data client has no fetch timeout; `period-address.ts` and `loadSiteData` have no tests; existing helpers (`whole`, `atMostOneDecimal`, `orDash`) not used. **Planned (CH-176, #393).**
29. **Strict schemas break open tabs on an additive change:** a tab opened before a deploy that adds an optional field reads "not in the expected shape" rather than "reload". **Planned (CH-175, #392),** as a reload hint or a note in `version.ts`.

### Declined

- **No memoization in the pages.** Re-renders follow only user choices, and the slow parts are fixed or planned in the stats themselves (CH-168, #388), where a cache serves every page.
- **Unused shadcn exports and theme tokens** (`DialogClose`, `DialogFooter`, `--accent`, `--radius-4xl`): vendored shadcn is kept whole, so a component added later works as documented.
- **Exports kept for tests** (`savedState`, `createDataClient`, `openMemoryStore` and others) and **planned scaffolding** (`defineStory`, for CH-085): deliberate.
- **`RATING_VERSION`** stays in `rating.ts` as the record of ADR-005's version, no longer exported from the package.
- **No Content Security Policy:** Pages can't send headers, and the built site loads nothing from elsewhere.
- **Images are not leak-checked:** binary files can't be scanned; screenshots stay a self-review item.
- **CI's leak check runs the pattern rules only:** a documented trade-off (research/02); with typed header text no longer published, it covers what reaches `data/` from CI's side.

## Suggested order

1. Publish the day, not the minute (CH-167, #387): the one open privacy finding.
2. Load cost (CH-168, #388), before a year of data arrives and before deciding on awards at ingest (CH-139).
3. Shared helpers (CH-171, #389), then the components (CH-169, #394) and the page derivations (CH-170, #395), which get smaller once the helpers exist.
4. The rest in any order: parser helpers (CH-172, #390), ingest hardening (CH-173, #391), names (CH-174, #396), CI and dependencies (CH-175, #392), web leftovers (CH-176, #393).
