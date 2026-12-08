# Cheap Pop — project plan

The work broken into milestones and issues, with dependencies, created as GitHub issues one or two milestones at a time. M0 and M1 are on GitHub; M2 onward are still plan-only.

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

82 issues across 8 milestones, each milestone with an epic (parent issue).

| Milestone | Goal |
|-----------|------|
| M0 Foundations | Workspace, tooling, CI, app scaffold, deploy pipeline, repo hygiene |
| M1 Thin end-to-end (GeoSports) | One game from export to a live page, privacy guardrails before any real data |
| M2 Ingest done properly | Partial exports, slugs, unknown-score report, chat stats, locations |
| M3 Scoring and stats engine | Points, head-to-head, Puzzler Rating, plugins, leaderboards, achievements, records |
| M4 Core screens | Theme and accessibility, avatars, app shell, Home, Player, Game, The Card |
| M5 Game coverage | Discovery from the real export, one issue per known game and family helper |
| M6 Fun features | Belt, badges, rivalry, hall of fame, group fails, trends, streak at risk |
| M7 Year in review and later | Stories, year in review, recap image, link previews, map, local-time analysis |

Milestones overlap: an issue can start as soon as its blockers close, so M3 and M5 work can begin before M2 is finished.

## Conventions

- **One issue ≈ one pull request**, half a day to two days, with a "Done when" checklist.
- **IDs** (`CH-001`…) are temporary. A creation script maps them to real issue numbers and rewrites references.
- **Dependencies** use GitHub's native blocked-by / blocking links (available on free plans; `gh issue create --blocked-by`).
- **Epics** become parent issues with sub-issues, so progress shows on each epic.
- **Decisions** (`type:decision`) are closed by merging an ADR in `docs/adr/`. They block the issues that need their answer.
- **Games** use the new-game template: samples → parser → tests → points, perfect and botch rules → catalog update. Simple ones are tagged `good first issue`.
- **Discovery** (`type:discover`): after the first full export (and any later export), review the Falls Count Anywhere report and open one new-game issue per unparsed game.

### Labels

| Label | Use |
|-------|-----|
| `area:infra`, `area:core`, `area:ingest`, `area:games`, `area:stats`, `area:web`, `area:docs` | Where the work lives |
| `type:epic`, `type:feature`, `type:chore`, `type:decision`, `type:discover`, `type:bug` | What kind of work |
| `good first issue` | Small, well-specified, template-driven |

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
3. Records each number in `issue-numbers.json` as it goes, so a re-run skips what already exists. Commit that file afterwards.

Blockers must already be on GitHub or part of the same run, so create milestones roughly in order. It does not add issues to a Projects board.
