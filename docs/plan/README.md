# Cheap Pop — project plan

The work broken into milestones and issues, with dependencies, created as GitHub issues one or two milestones at a time. M0, M1 and M2 are on GitHub and done (released as v0.0.0, v0.1.0 and v0.2.0; M2 is issues #48 to #63); M3 onward are still plan-only. After M2 the milestones were renumbered: ingest work (now M5) moved after scoring (now M3) and the core screens (now M4), since nothing before M6 needs it.

| File | What it is |
|------|------------|
| [`issues.md`](issues.md) | Readable plan: every issue with labels, description, done checklist, blocked-by / blocks, and doc links |
| [`dependencies.md`](dependencies.md) | Mermaid diagrams: milestone graph, one graph per milestone, and the longest dependency chain |
| [`issues.yaml`](issues.yaml) | The same data, machine-readable |
| [`issue-numbers.json`](issue-numbers.json) | Real GitHub issue number for every `CH-xxx` created so far |
| [`tools/issues_src.py`](tools/issues_src.py) | **Source of truth.** Edit this, then regenerate |
| [`tools/generate.py`](tools/generate.py) | Regenerates the three files and validates the plan (unknown IDs, cycles, epics matching milestones) |
| [`tools/create_issues.py`](tools/create_issues.py) | Creates the GitHub issues for the milestones you name |

Regenerate after editing:

```
python3 docs/plan/tools/generate.py docs/plan
```

## Shape

9 milestones, each with an epic (parent issue). Issue counts per milestone are at the top of [`issues.md`](issues.md).

| Milestone | Goal |
|-----------|------|
| M0 Foundations | Workspace, tooling, CI, app scaffold, deploy pipeline, repo hygiene |
| M1 Thin end-to-end (GeoSports) | One game from export to a live page, privacy guardrails before any real data |
| M2 Every game, visible | A basic page for any game, the game checks, leak hardening and unknown-score report, then one parser per known game, most-posted first: GeoHistory and GeoScreen (#55), Tightrope (#58), Revealed (#62), MapTap (#57), Connections (#56), digit.party (#59), The Loop (#63), Krillion (#60), then Discover (#61) |
| M3 Scoring and stats engine | Points that compare across games, head-to-head, core metrics, Puzzler Rating, leaderboards, on a growing Overall page |
| M4 Core screens | Theme and accessibility, avatars, app shell, Home, Player, Game (with a round breakdown), The Card |
| M5 Ingest done properly | Overlapping exports, import robustness, slugs on rename, chat stats gaps, the duplicate-result rule, small fixes from the M1 and M2 reviews |
| M6 Fun features | Badges and records engines, then belt, badges, rivalry, hall of fame, group fails, streak at risk |
| M7 UX review | The findings of the December 2026 UX and product review ([research/08](../research/08-ux-product-review.md)): a badge page, the belt in the navigation, one list on The Card, shorter pages, clearer numbers, wrestling names; last, someone from the group on their phone |
| M8 Year in review and later | The game rise and fall page, the "I'm…" picker and today on The Card, stories, year in review, recap image, link previews, map, then parsers for rarely played games: Time Machine, catfishing.net, Stat Sharks; last, a local script for post-time stats, never published |

Milestones overlap: an issue can start as soon as its blockers close. M5's ingest work can slot in whenever a new export needs it; only M6 and later depend on it.

Why this order: every pull request should have something to run and look at. The basic game page comes first, so each new parser is checked by opening its game's page with the full history. Scoring (M3) then has real data from many games to design against, and the core screens (M4) grow the basic game page instead of replacing it.

## Conventions

- **One issue ≈ one pull request**, half a day to two days, with a "Done when" checklist.
- **Every issue can be checked**: one "Done when" item starts with `Check:` and says what to run and what you will see. Epics and decisions are exempt. `create_issues.py` refuses an issue without one, so later milestones get theirs before they are created.
- **IDs** (`CH-001`…) are temporary. A creation script maps them to real issue numbers and rewrites references.
- **Dependencies** use GitHub's native blocked-by / blocking links (available on free plans; `gh issue create --blocked-by`).
- **Epics** become parent issues with sub-issues, so progress shows on each epic.
- **Decisions** (`type:decision`) are closed by merging an ADR in `docs/adr/`. They block the issues that need their answer.
- **Games** use the new-game template: samples → parser → tests → points, perfect and botch rules → catalog update.
- **Discovery** (`type:discover`): after the first full export (and any later export), review the Falls Count Anywhere report and plan each unparsed game: a new-game issue for a game the group plays often, an item at the end of the plan for one it rarely plays.

### Labels

| Label | Use |
|-------|-----|
| `area:infra`, `area:core`, `area:ingest`, `area:games`, `area:stats`, `area:web`, `area:docs` | Where the work lives |
| `type:epic`, `type:feature`, `type:chore`, `type:decision`, `type:discover`, `type:bug` | What kind of work |

## Optional: GitHub Projects board

Not required: milestones, labels, epics and blocked-by links already cover tracking. A board is worth setting up mainly for the experience, and it takes about ten minutes:

1. On your profile, **Projects → New project → Board**, named "Cheap Pop".
2. Keep the default **Status** field (Todo / In progress / Done). Optionally add a **Size** field (S / M / L).
3. Link it to the repo (project settings → Manage access / linked repositories), and turn on the built-in workflows that set Status when issues are added, closed or reopened.
4. Add a second view grouped by **Milestone** for a roadmap feel.

When the issues are created later, the script can add each one to the board with `gh project item-add` (the CLI needs the `project` scope: `gh auth refresh -s project`).

## Turning this into GitHub issues

```
python3 docs/plan/tools/create_issues.py M2 --dry-run
python3 docs/plan/tools/create_issues.py M2
```

For the milestones named, the script:

1. Creates any missing labels and the milestone.
2. Creates the epic, then each issue in dependency order, as a sub-issue of its epic with its blocked-by links, and rewrites `CH-xxx` references to real numbers where they exist.
3. Records each number in `issue-numbers.json` as it goes, so a re-run skips what already exists. Commit that file in its own pull request when starting a milestone, not inside an issue's pull request.
4. Puts each epic's sub-issues in the order of its list in `issues_src.py`, the order issues are picked in. After reordering the plan, re-run the script for that milestone: it creates nothing and only re-applies the order.

Blockers must already be on GitHub or part of the same run, so create milestones roughly in order. It does not add issues to a Projects board.
