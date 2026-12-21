# Cheap Pop: notes for Claude

Cheap Pop turns daily puzzle results from a WhatsApp group chat into leaderboards and stats, published as a static site on GitHub Pages. One owner, built issue by issue.

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before starting work: it is the process, and this file only adds what matters when working from the terminal.

## Where things are

- `docs/research/`: requirements, privacy, scoring, architecture. The reasoning behind the plan.
- `docs/plan/`: milestones and issues. `tools/issues_src.py` is the source of truth; edit it and run `python3 docs/plan/tools/generate.py docs/plan`. `tools/create_issues.py` turns a milestone into GitHub issues and records their numbers in `issue-numbers.json`.
- `docs/adr/`: decision records, with the threshold for writing one.
- `docs/design/`: mockups with sample data.
- **Vocabulary:** one word per idea, listed in [`docs/vocabulary.md`](docs/vocabulary.md). Use those words in code, docs and issues; add a word there before using a new one.

## Tools

- Node and pnpm come from mise: Node's version is in `mise.toml`, pnpm's in `package.json`'s `packageManager`. If `pnpm` is not on the PATH, run it as `mise exec -- pnpm <command>`.
- `pnpm check` runs everything CI runs. Run it before proposing a commit.
- Use current stable versions of libraries, and check the registry for them (`npm view <pkg> version`) instead of relying on memory.
- The repo is on TypeScript 7, which is why linting is Oxlint and not ESLint (ADR-002). Check a tool's TypeScript support before adding it.

## Working an issue

1. Update `main`. Unless the owner names an issue, take the first open sub-issue of the current milestone's epic whose blockers are closed (`gh api repos/{owner}/{repo}/issues/<epic>/sub_issues`). Read it with `gh issue view`, and read the docs it references.
2. Branch as `<issue number>-<short-name>`.
3. Verify by running things, not by reading code: each "Done when" item needs evidence. For the web app, serve it under `/cheap-pop` and look at it.
4. Before asking to commit, go through "Reviewing your own change" in `CONTRIBUTING.md` item by item, and fix what it finds. Report each finding in the pull request's Self-review section. Passing checks and screenshots are not a review.
5. Ask before committing, pushing, opening a pull request, or changing anything on GitHub outside a pull request (settings, labels, issues, releases).
6. Write the pull request description from `.github/pull_request_template.md`: `Closes #`, Summary, the issue's "Done when" list, Self-review, Test plan. `gh pr create` does not apply the template, so follow it by hand. Tick only what was actually confirmed.
7. After pushing, watch the CI run and report its result.
8. The owner merges. After a merge, check anything that could only be confirmed on `main`, such as the deploy and the live site.

When the work has to differ from the issue, say so in the pull request, comment on the issue if the reason will matter later, and write an ADR if it meets the threshold in `docs/adr/README.md`.

When the last issue in a milestone closes, follow "Finishing a milestone" in `CONTRIBUTING.md`.

## Rules that cannot bend

- **Privacy.** The repo and site are public. Never put real names, phone numbers, WhatsApp IDs or non-score chat text in code, fixtures, data, issues, pull requests or screenshots. Raw exports, the SQLite store and `aliases.yaml` live in `~/.cheap-pop`, outside the repo.
- **Dependency direction.** `core ← schema ← games ← stats ← apps`, imported by package name. Lint enforces it.
- **No data at build time.** The app fetches `data/*.json` at runtime. `apps/web/public/data` is a symlink to `data/`.
