# ADR-002: Oxlint instead of ESLint

- **Status:** Accepted
- **Date:** 2026-12-08
- **Issue:** [#5](https://github.com/yancymatherne/cheap-pop/issues/5)

## Context

The plan called for ESLint + Prettier, with ESLint import rules enforcing the dependency direction `core ← schema ← games ← stats ← apps`.

The repo is on TypeScript 7.0.2. ESLint reads TypeScript through typescript-eslint, and typescript-eslint 8.75 (the latest when this was decided) declares `typescript >=4.8.4 <6.1.0`. eslint-config-next 16.5, which the web app would use, has the same limit. TypeScript 7 no longer exposes the compiler API those packages are built on, so ESLint cannot lint this codebase without holding TypeScript back.

## Decision

Use **Oxlint** as the linter, with type-aware rules on, and keep **Prettier** as the formatter.

- The dependency direction is enforced with Oxlint's `no-restricted-imports`, set per folder in `.oxlintrc.json`. The same rules ban reaching into another package by relative path.
- The web app uses Oxlint's built-in `react`, `nextjs` and `jsx-a11y` plugins rather than `eslint-config-next`.

## Alternatives considered

- **ESLint + Prettier on TypeScript 6.** Matches the plan and keeps `eslint-plugin-boundaries` and `eslint-config-next`, but holds TypeScript a major version back until typescript-eslint supports 7.
- **Biome.** Stays on TypeScript 7 and replaces Prettier as well, giving one tool and one config. Its type-aware rules use its own type inference rather than the TypeScript compiler, so they can disagree with `tsc`.
- **TypeScript 7 for `tsc`, TypeScript 6 installed only for ESLint.** Two compiler versions judging the same code; not seriously considered.

## Consequences

- The project stays on the latest TypeScript, and type-aware lint rules run on the same compiler as the type-check.
- Linting is fast: the whole workspace takes well under a second.
- ESLint-only plugins are unavailable. Boundaries are expressed as a list of banned import patterns per folder, which is more verbose than `eslint-plugin-boundaries` and has to be extended by hand when a package is added.
- Oxlint implements a subset of the rules in the ESLint ecosystem, so a rule a guide or library recommends may not exist.

## Revisit when

typescript-eslint supports TypeScript 7 **and** an ESLint-only rule or plugin turns out to be needed. Either alone is not a reason to switch back.
