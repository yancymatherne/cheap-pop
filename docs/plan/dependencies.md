# Dependencies

Generated from `tools/issues_src.py`. Arrows point from a blocking issue to the issue it unblocks. GitHub renders these diagrams.

## Milestones

```mermaid
flowchart LR
  M0["M0 · Foundations"]
  M1["M1 · Thin end-to-end (GeoSports)"]
  M2["M2 · Every game, visible"]
  M3["M3 · Scoring and stats engine"]
  M4["M4 · Core screens"]
  M5["M5 · Ingest done properly"]
  M6["M6 · Fun features"]
  M7["M7 · UX review"]
  M8["M8 · Year in review and later"]
  M0 --> M1
  M0 --> M2
  M0 --> M3
  M0 --> M4
  M0 --> M6
  M1 --> M2
  M1 --> M3
  M1 --> M4
  M1 --> M5
  M1 --> M8
  M2 --> M3
  M2 --> M4
  M2 --> M6
  M2 --> M8
  M3 --> M4
  M3 --> M6
  M3 --> M8
  M4 --> M6
  M4 --> M8
  M5 --> M6
  M5 --> M8
  M6 --> M8
  M7 --> M4
```

## M0 · Foundations

```mermaid
flowchart TD
  CH002["CH-002<br/>Set up pnpm workspace and repo layout"]
  CH003["CH-003<br/>Tooling and CI: lint, format, boundaries, tests"]
  CH006["CH-006<br/>Scaffold Next.js static-export app with shadcn"]
  CH007["CH-007<br/>Deploy workflow to GitHub Pages"]
  CH008["CH-008<br/>Repo hygiene, ADRs and ADR-001"]
  CH009["CH-009<br/>README: quick start and development"]
  CH002 --> CH003
  CH002 --> CH006
  CH003 --> CH007
  CH006 --> CH007
  CH002 --> CH008
  CH007 --> CH009
  CH008 --> CH009
  classDef ext fill:#eee,stroke:#999,color:#555,stroke-dasharray: 4 3
```

## M1 · Thin end-to-end (GeoSports)

```mermaid
flowchart TD
  CH011["CH-011<br/>Core types and published data contract"]
  CH013["CH-013<br/>games: defineGame, registry and puzzle identity"]
  CH014["CH-014<br/>Parsing utilities: normalization, dates, keycaps"]
  CH015["CH-015<br/>GeoGames family helper and GeoSports"]
  CH016["CH-016<br/>ingest: export reader and local SQLite store"]
  CH018["CH-018<br/>ingest: aliases, player IDs and anonymous names"]
  CH019["CH-019<br/>ingest: parse pipeline"]
  CH020["CH-020<br/>ingest: write data/ files"]
  CH021["CH-021<br/>Leak check (local and CI)"]
  CH022["CH-022<br/>ingest: CLI command and publish flow"]
  CH023["CH-023<br/>web: data client and first GeoSports page"]
  CH025["CH-025<br/>First real data publish"]
  CH093["CH-093<br/>Data files named by kind and year"]
  CH094["CH-094<br/>Pre-release fixes from the M1 review"]
  CH002 --> CH011
  CH011 --> CH013
  CH003 --> CH013
  CH013 --> CH014
  CH013 --> CH015
  CH014 --> CH015
  CH002 --> CH016
  CH003 --> CH016
  CH011 --> CH018
  CH016 --> CH018
  CH015 --> CH019
  CH018 --> CH019
  CH011 --> CH020
  CH019 --> CH020
  CH018 --> CH021
  CH003 --> CH021
  CH020 --> CH022
  CH021 --> CH022
  CH011 --> CH023
  CH006 --> CH023
  CH022 --> CH025
  CH023 --> CH025
  CH007 --> CH025
  CH093 --> CH025
  CH022 --> CH093
  CH025 --> CH094
  CH002["CH-002<br/>Set up pnpm workspace and repo layout"]:::ext
  CH003["CH-003<br/>Tooling and CI: lint, format, boundaries, tests"]:::ext
  CH006["CH-006<br/>Scaffold Next.js static-export app with shadcn"]:::ext
  CH007["CH-007<br/>Deploy workflow to GitHub Pages"]:::ext
  classDef ext fill:#eee,stroke:#999,color:#555,stroke-dasharray: 4 3
```

## M2 · Every game, visible

```mermaid
flowchart TD
  CH099["CH-099<br/>Basic page for any game"]
  CH097["CH-097<br/>Game definition checks before more games"]
  CH095["CH-095<br/>Leak check hardening"]
  CH029["CH-029<br/>Unknown-score report (Falls Count Anywhere)"]
  CH070["CH-070<br/>Scaffold command for new games"]
  CH059["CH-059<br/>GeoHistory and GeoScreen"]
  CH063["CH-063<br/>Britannica family helper and Tightrope"]
  CH064["CH-064<br/>Revealed"]
  CH062["CH-062<br/>MapTap"]
  CH061["CH-061<br/>NYT family helper and Connections"]
  CH066["CH-066<br/>digit.party"]
  CH065["CH-065<br/>The Loop"]
  CH067["CH-067<br/>Krillion"]
  CH068["CH-068<br/>Decision: game-specific constants"]
  CH069["CH-069<br/>Discover games from the full export"]
  CH023 --> CH099
  CH025 --> CH099
  CH025 --> CH097
  CH025 --> CH095
  CH019 --> CH029
  CH013 --> CH070
  CH008 --> CH070
  CH097 --> CH070
  CH095 --> CH070
  CH029 --> CH070
  CH015 --> CH059
  CH070 --> CH059
  CH099 --> CH059
  CH014 --> CH063
  CH070 --> CH063
  CH099 --> CH063
  CH063 --> CH064
  CH014 --> CH062
  CH070 --> CH062
  CH099 --> CH062
  CH014 --> CH061
  CH070 --> CH061
  CH099 --> CH061
  CH014 --> CH066
  CH070 --> CH066
  CH099 --> CH066
  CH063 --> CH065
  CH068 --> CH065
  CH014 --> CH067
  CH070 --> CH067
  CH099 --> CH067
  CH008 --> CH068
  CH025 --> CH069
  CH029 --> CH069
  CH070 --> CH069
  CH008["CH-008<br/>Repo hygiene, ADRs and ADR-001"]:::ext
  CH013["CH-013<br/>games: defineGame, registry and puzzle identity"]:::ext
  CH014["CH-014<br/>Parsing utilities: normalization, dates, keycaps"]:::ext
  CH015["CH-015<br/>GeoGames family helper and GeoSports"]:::ext
  CH019["CH-019<br/>ingest: parse pipeline"]:::ext
  CH023["CH-023<br/>web: data client and first GeoSports page"]:::ext
  CH025["CH-025<br/>First real data publish"]:::ext
  classDef ext fill:#eee,stroke:#999,color:#555,stroke-dasharray: 4 3
```

## M3 · Scoring and stats engine

```mermaid
flowchart TD
  CH040["CH-040<br/>Decision: points rules per game"]
  CH038["CH-038<br/>Apply the points rules"]
  CH039["CH-039<br/>Same-day head-to-head"]
  CH044["CH-044<br/>Core metrics"]
  CH107["CH-107<br/>Points out of the best possible"]
  CH108["CH-108<br/>Total points on the Overall page"]
  CH042["CH-042<br/>Decision: Puzzler Rating constants"]
  CH041["CH-041<br/>Puzzler Rating"]
  CH043["CH-043<br/>Leaderboards"]
  CH008 --> CH040
  CH040 --> CH038
  CH019 --> CH039
  CH099 --> CH039
  CH039 --> CH044
  CH038 --> CH107
  CH107 --> CH108
  CH044 --> CH108
  CH107 --> CH042
  CH107 --> CH041
  CH042 --> CH041
  CH044 --> CH041
  CH041 --> CH043
  CH044 --> CH043
  CH008["CH-008<br/>Repo hygiene, ADRs and ADR-001"]:::ext
  CH019["CH-019<br/>ingest: parse pipeline"]:::ext
  CH099["CH-099<br/>Basic page for any game"]:::ext
  classDef ext fill:#eee,stroke:#999,color:#555,stroke-dasharray: 4 3
```

## M4 · Core screens

```mermaid
flowchart TD
  CH110["CH-110<br/>One way to handle dates"]
  CH112["CH-112<br/>Read one export format"]
  CH048["CH-048<br/>Theme tokens, player colors and dark mode"]
  CH049["CH-049<br/>Colorblind-friendly toggle and palette check"]
  CH050["CH-050<br/>Avatar component with champion belt"]
  CH051["CH-051<br/>App shell, navigation and routing"]
  CH052["CH-052<br/>Home / Boards screen"]
  CH118["CH-118<br/>Shared sortable tables"]
  CH114["CH-114<br/>Simpler player merges"]
  CH111["CH-111<br/>Group activity: calendar and day of week"]
  CH053["CH-053<br/>Player profile screen"]
  CH054["CH-054<br/>Calendar heatmap component"]
  CH055["CH-055<br/>Game detail screen"]
  CH119["CH-119<br/>Game detail: distribution, points table and game stats"]
  CH120["CH-120<br/>Puzzle dialog from the hardest day"]
  CH121["CH-121<br/>One way to count things in words"]
  CH122["CH-122<br/>Shared stat tile, section card and page shell"]
  CH123["CH-123<br/>Components in screen folders"]
  CH124["CH-124<br/>Theme switch placement"]
  CH125["CH-125<br/>Desktop layout"]
  CH126["CH-126<br/>Home leaderboard as cards on phones"]
  CH100["CH-100<br/>Round breakdown on the game page"]
  CH056["CH-056<br/>The Card screen"]
  CH057["CH-057<br/>Accessibility and responsive pass"]
  CH092["CH-092<br/>README: screenshots, how it works and ingest guide"]
  CH127["CH-127<br/>Heatmap values on a tap"]
  CH110 --> CH112
  CH006 --> CH048
  CH048 --> CH049
  CH003 --> CH049
  CH048 --> CH050
  CH023 --> CH051
  CH048 --> CH051
  CH043 --> CH052
  CH050 --> CH052
  CH051 --> CH052
  CH052 --> CH118
  CH055 --> CH118
  CH051 --> CH114
  CH052 --> CH111
  CH054 --> CH111
  CH041 --> CH053
  CH039 --> CH053
  CH050 --> CH053
  CH051 --> CH053
  CH054 --> CH053
  CH048 --> CH054
  CH038 --> CH055
  CH051 --> CH055
  CH099 --> CH055
  CH055 --> CH119
  CH119 --> CH120
  CH119 --> CH121
  CH120 --> CH122
  CH121 --> CH122
  CH122 --> CH123
  CH115 --> CH124
  CH115 --> CH125
  CH115 --> CH126
  CH099 --> CH100
  CH050 --> CH056
  CH051 --> CH056
  CH052 --> CH057
  CH053 --> CH057
  CH055 --> CH057
  CH056 --> CH057
  CH009 --> CH092
  CH025 --> CH092
  CH057 --> CH092
  CH111 --> CH127
  CH003["CH-003<br/>Tooling and CI: lint, format, boundaries, tests"]:::ext
  CH006["CH-006<br/>Scaffold Next.js static-export app with shadcn"]:::ext
  CH009["CH-009<br/>README: quick start and development"]:::ext
  CH023["CH-023<br/>web: data client and first GeoSports page"]:::ext
  CH025["CH-025<br/>First real data publish"]:::ext
  CH038["CH-038<br/>Apply the points rules"]:::ext
  CH039["CH-039<br/>Same-day head-to-head"]:::ext
  CH041["CH-041<br/>Puzzler Rating"]:::ext
  CH043["CH-043<br/>Leaderboards"]:::ext
  CH099["CH-099<br/>Basic page for any game"]:::ext
  CH115["CH-115<br/>UX review of the core screens"]:::ext
  classDef ext fill:#eee,stroke:#999,color:#555,stroke-dasharray: 4 3
```

## M5 · Ingest done properly

```mermaid
flowchart TD
  CH129["CH-129<br/>Leftovers from the M1, M2 and M4 reviews"]
  CH027["CH-027<br/>Partial and overlapping exports"]
  CH031["CH-031<br/>Chat stats"]
  CH033["CH-033<br/>Duplicate, corrected and forwarded results"]
  CH096["CH-096<br/>Import robustness"]
  CH016 --> CH027
  CH018 --> CH027
  CH019 --> CH031
  CH020 --> CH031
  CH019 --> CH033
  CH027 --> CH096
  CH016["CH-016<br/>ingest: export reader and local SQLite store"]:::ext
  CH018["CH-018<br/>ingest: aliases, player IDs and anonymous names"]:::ext
  CH019["CH-019<br/>ingest: parse pipeline"]:::ext
  CH020["CH-020<br/>ingest: write data/ files"]:::ext
  classDef ext fill:#eee,stroke:#999,color:#555,stroke-dasharray: 4 3
```

## M6 · Fun features

```mermaid
flowchart TD
  CH045["CH-045<br/>Badges engine"]
  CH131["CH-131<br/>Years in short dates"]
  CH046["CH-046<br/>Records engine"]
  CH109["CH-109<br/>Head-to-head higher on Home"]
  CH133["CH-133<br/>Latest results on game and player pages"]
  CH072["CH-072<br/>Decision: title belt rules"]
  CH073["CH-073<br/>Title belt engine and belt badges"]
  CH135["CH-135<br/>Site data in a React context"]
  CH134["CH-134<br/>Number one contender"]
  CH117["CH-117<br/>Champion calendar"]
  CH074["CH-074<br/>Belt screen and champion overlay everywhere"]
  CH075["CH-075<br/>Badge set v1"]
  CH136["CH-136<br/>Badge set v2"]
  CH138["CH-138<br/>Each game's first poster, and Ring the Bell"]
  CH137["CH-137<br/>Badge balance review"]
  CH132["CH-132<br/>Compute awards at ingest"]
  CH077["CH-077<br/>Badges UI"]
  CH078["CH-078<br/>Rivalry page"]
  CH141["CH-141<br/>Game spider chart on the player page"]
  CH079["CH-079<br/>Hall of fame page"]
  CH080["CH-080<br/>Group fails page"]
  CH082["CH-082<br/>Streak at risk banner"]
  CH083["CH-083<br/>Game-specific badges"]
  CH102["CH-102<br/>catfishing.net"]
  CH142["CH-142<br/>Kabloom"]
  CH143["CH-143<br/>Score by day on the game page"]
  CH044 --> CH045
  CH045 --> CH131
  CH044 --> CH046
  CH108 --> CH109
  CH008 --> CH072
  CH039 --> CH073
  CH072 --> CH073
  CH045 --> CH073
  CH073 --> CH135
  CH073 --> CH134
  CH073 --> CH117
  CH111 --> CH117
  CH074 --> CH117
  CH073 --> CH074
  CH050 --> CH074
  CH051 --> CH074
  CH045 --> CH075
  CH039 --> CH075
  CH031 --> CH075
  CH075 --> CH136
  CH136 --> CH138
  CH136 --> CH137
  CH075 --> CH132
  CH075 --> CH077
  CH052 --> CH077
  CH053 --> CH077
  CH039 --> CH078
  CH050 --> CH078
  CH051 --> CH078
  CH053 --> CH141
  CH046 --> CH079
  CH051 --> CH079
  CH044 --> CH080
  CH051 --> CH080
  CH044 --> CH082
  CH052 --> CH082
  CH045 --> CH083
  CH061 --> CH083
  CH063 --> CH083
  CH064 --> CH083
  CH070 --> CH102
  CH099 --> CH102
  CH070 --> CH142
  CH099 --> CH142
  CH055 --> CH143
  CH008["CH-008<br/>Repo hygiene, ADRs and ADR-001"]:::ext
  CH031["CH-031<br/>Chat stats"]:::ext
  CH039["CH-039<br/>Same-day head-to-head"]:::ext
  CH044["CH-044<br/>Core metrics"]:::ext
  CH050["CH-050<br/>Avatar component with champion belt"]:::ext
  CH051["CH-051<br/>App shell, navigation and routing"]:::ext
  CH052["CH-052<br/>Home / Boards screen"]:::ext
  CH053["CH-053<br/>Player profile screen"]:::ext
  CH055["CH-055<br/>Game detail screen"]:::ext
  CH061["CH-061<br/>NYT family helper and Connections"]:::ext
  CH063["CH-063<br/>Britannica family helper and Tightrope"]:::ext
  CH064["CH-064<br/>Revealed"]:::ext
  CH070["CH-070<br/>Scaffold command for new games"]:::ext
  CH099["CH-099<br/>Basic page for any game"]:::ext
  CH108["CH-108<br/>Total points on the Overall page"]:::ext
  CH111["CH-111<br/>Group activity: calendar and day of week"]:::ext
  classDef ext fill:#eee,stroke:#999,color:#555,stroke-dasharray: 4 3
```

## M7 · UX review

```mermaid
flowchart TD
  CH115["CH-115<br/>UX review of the core screens"]
  CH145["CH-145<br/>Badge page"]
  CH146["CH-146<br/>The belt, Hall of fame and Group fails in the navigation"]
  CH165["CH-165<br/>No retired games on The Card"]
  CH155["CH-155<br/>A shorter player page"]
  CH147["CH-147<br/>Explain the avatar marks"]
  CH148["CH-148<br/>More on the Players page"]
  CH149["CH-149<br/>Home's day summary when few have posted"]
  CH150["CH-150<br/>Leaderboard metric chips on a phone"]
  CH151["CH-151<br/>Mark leaders with few results"]
  CH152["CH-152<br/>Wins without halves"]
  CH153["CH-153<br/>Latest results on Home"]
  CH154["CH-154<br/>A shorter Home"]
  CH156["CH-156<br/>Explain the rating breakdown"]
  CH158["CH-158<br/>A game's stats for games that can't be failed"]
  CH159["CH-159<br/>A game's badges and records on its page"]
  CH160["CH-160<br/>Badge tiers on one line, and no repeated cards"]
  CH161["CH-161<br/>Rivalry: only shared games, and the period once"]
  CH162["CH-162<br/>Wrestling names for the game badges"]
  CH163["CH-163<br/>Wrestling names for pages"]
  CH166["CH-166<br/>Leftovers from the M6 review"]
  CH145 --> CH146
  CH145 --> CH155
  CH146 --> CH154
  classDef ext fill:#eee,stroke:#999,color:#555,stroke-dasharray: 4 3
```

## M8 · Year in review and later

```mermaid
flowchart TD
  CH030["CH-030<br/>Player slugs and merges in the manifest"]
  CH116["CH-116<br/>Remove the /overall redirect"]
  CH081["CH-081<br/>Game rise and fall page"]
  CH164["CH-164<br/>'I'm…' picker"]
  CH157["CH-157<br/>Today on The Card"]
  CH085["CH-085<br/>Story engine and interest scoring"]
  CH086["CH-086<br/>Player year in review"]
  CH087["CH-087<br/>Group year in review"]
  CH088["CH-088<br/>Sunday recap image, paste text and link preview"]
  CH090["CH-090<br/>Map: reset wave and feud arcs"]
  CH101["CH-101<br/>Time Machine"]
  CH103["CH-103<br/>Stat Sharks"]
  CH113["CH-113<br/>Player colors by name, pinned per player"]
  CH091["CH-091<br/>Post-time stats, local only"]
  CH130["CH-130<br/>Leftovers from the M5 review"]
  CH139["CH-139<br/>Compute awards at ingest"]
  CH140["CH-140<br/>Architecture review"]
  CH167["CH-167<br/>Publish the day of the last update, not the minute"]
  CH168["CH-168<br/>Load cost: shared facts, cached views, and ADR-007's trigger"]
  CH171["CH-171<br/>Shared helpers for days, keys, period addresses and names"]
  CH169["CH-169<br/>List, table and stat tile components"]
  CH170["CH-170<br/>Stats out of the pages"]
  CH172["CH-172<br/>Parser helpers"]
  CH173["CH-173<br/>Ingest hardening"]
  CH174["CH-174<br/>Names that say what they hold"]
  CH175["CH-175<br/>CI, dependencies and the leak check"]
  CH176["CH-176<br/>Web leftovers from the architecture review"]
  CH018 --> CH030
  CH020 --> CH030
  CH052 --> CH116
  CH044 --> CH081
  CH051 --> CH081
  CH164 --> CH157
  CH045 --> CH085
  CH044 --> CH085
  CH046 --> CH085
  CH085 --> CH086
  CH052 --> CH086
  CH053 --> CH086
  CH055 --> CH086
  CH074 --> CH086
  CH077 --> CH086
  CH085 --> CH087
  CH031 --> CH087
  CH086 --> CH087
  CH043 --> CH088
  CH022 --> CH088
  CH039 --> CH090
  CH051 --> CH090
  CH070 --> CH101
  CH099 --> CH101
  CH070 --> CH103
  CH099 --> CH103
  CH048 --> CH113
  CH044 --> CH091
  CH082 --> CH091
  CH171 --> CH169
  CH171 --> CH170
  CH170 --> CH174
  CH018["CH-018<br/>ingest: aliases, player IDs and anonymous names"]:::ext
  CH020["CH-020<br/>ingest: write data/ files"]:::ext
  CH022["CH-022<br/>ingest: CLI command and publish flow"]:::ext
  CH031["CH-031<br/>Chat stats"]:::ext
  CH039["CH-039<br/>Same-day head-to-head"]:::ext
  CH043["CH-043<br/>Leaderboards"]:::ext
  CH044["CH-044<br/>Core metrics"]:::ext
  CH045["CH-045<br/>Badges engine"]:::ext
  CH046["CH-046<br/>Records engine"]:::ext
  CH048["CH-048<br/>Theme tokens, player colors and dark mode"]:::ext
  CH051["CH-051<br/>App shell, navigation and routing"]:::ext
  CH052["CH-052<br/>Home / Boards screen"]:::ext
  CH053["CH-053<br/>Player profile screen"]:::ext
  CH055["CH-055<br/>Game detail screen"]:::ext
  CH070["CH-070<br/>Scaffold command for new games"]:::ext
  CH074["CH-074<br/>Belt screen and champion overlay everywhere"]:::ext
  CH077["CH-077<br/>Badges UI"]:::ext
  CH082["CH-082<br/>Streak at risk banner"]:::ext
  CH099["CH-099<br/>Basic page for any game"]:::ext
  classDef ext fill:#eee,stroke:#999,color:#555,stroke-dasharray: 4 3
```

## Longest dependency chain

The longest chain (19 issues) sets the minimum sequence of work:

1. CH-002 — Set up pnpm workspace and repo layout
2. CH-011 — Core types and published data contract
3. CH-013 — games: defineGame, registry and puzzle identity
4. CH-014 — Parsing utilities: normalization, dates, keycaps
5. CH-015 — GeoGames family helper and GeoSports
6. CH-019 — ingest: parse pipeline
7. CH-020 — ingest: write data/ files
8. CH-022 — ingest: CLI command and publish flow
9. CH-093 — Data files named by kind and year
10. CH-025 — First real data publish
11. CH-099 — Basic page for any game
12. CH-039 — Same-day head-to-head
13. CH-044 — Core metrics
14. CH-041 — Puzzler Rating
15. CH-043 — Leaderboards
16. CH-052 — Home / Boards screen
17. CH-077 — Badges UI
18. CH-086 — Player year in review
19. CH-087 — Group year in review
