# Architecture decision records

Short records of decisions that shape the project, so the reasoning outlives the conversation it came from.

| ADR | Decision | Status |
|-----|----------|--------|
| [001](001-foundational-decisions.md) | Foundational decisions: free hosting, privacy, data/app separation, stack, mobile first, colorblind-friendly | Accepted |
| [002](002-oxlint-instead-of-eslint.md) | Oxlint instead of ESLint | Accepted |
| [003](003-calibrated-points.md) | Points calibrated per game against the group's history: 75 + 15 × z | Superseded by 004 |
| [004](004-points-out-of-the-best-possible.md) | Points out of the best possible; a day is the game, total points and the rating on Overall | Accepted |
| [005](005-puzzler-rating-constants.md) | Puzzler Rating constants: four components, each able to reach 2.375, so the best is 158.3 | Accepted |
| [006](006-temporal-for-dates.md) | Temporal for every date, through a polyfill that steps aside where the browser has it | Accepted |
| [007](007-badges-in-the-browser.md) | Badges computed in the browser, one pass per badge; compute them at ingest once they outgrow it | Accepted |
| [008](008-title-belt-rules.md) | Title belt: puzzles won against the champ, 3 shared, ties to the champ, vacated after 7 days away | Accepted |
| [009](009-first-post-per-game.md) | Each game's first post (player and puzzle date) is published; posting times and the rest of the order never are | Accepted |

## When to write one

Write an ADR when all three are true:

1. **It is cross-cutting or costly to reverse.** It shapes many files or later issues, not one module.
2. **There was a real alternative.** A reasonable person could have gone the other way.
3. **The code cannot explain why.** Someone reading the repo later would ask "why not X?" and find no answer.

Formatting widths, CI trigger details and other choices that are cheap to change do not need one; a line in the pull request is enough.

## How

1. Copy [`000-template.md`](000-template.md) to `NNN-short-title.md`, using the next free number.
2. Keep it to a page. Link to `docs/research` for background instead of repeating it.
3. Add a row to the table above.
4. Merge it with the change it describes, or on its own for a `type:decision` issue, which the ADR closes.

ADRs are not edited after the fact, apart from typos. When a decision changes, write a new ADR and mark the old one "Superseded by".
