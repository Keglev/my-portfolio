# ADR-012: ESLint 10 with @eslint-react and jsx-a11y-x

[← Decisions index](index.md)

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decision](#decision)
- [Consequences](#consequences)
- [References](#references)

## Status

Accepted (2026-12-04).

Extends [ADR-007](ADR-007-vite-migration.md), which moved linting to ESLint 9
with flat config. The flat config structure from that decision is unchanged.

## Context

ESLint 9 reached end of life on 2026-08-06. ESLint 10 needs no configuration
migration here, because the repository already uses flat config. Two plugins
blocked the upgrade:

- `eslint-plugin-react` declares no ESLint 10 support in its peer range.
- `eslint-plugin-jsx-a11y` declares no ESLint 10 support in its peer range
  either.

Installing ESLint 10 next to them needs either `--legacy-peer-deps` for the
whole repository or an npm `overrides` entry that forces a peer range the
plugin authors have not declared. The repository already retired a repo-wide
`legacy-peer-deps` setting once, so neither is an acceptable long-term state.

Of `eslint-plugin-react`, the configuration used only two rules:
`jsx-uses-vars` and `jsx-uses-react`. Both exist so that core `no-unused-vars`
understands JSX. ESLint 10 tracks JSX references itself, which makes the first
rule unnecessary. The second only mattered for the classic JSX runtime; with
the automatic runtime, the `import React` lines it protected were already
unused.

## Decision

- **ESLint 10** and `@eslint/js` 10 replace the 9.x versions.
- **`eslint-plugin-react` is removed** and replaced by
  `@eslint-react/eslint-plugin` with its `recommended` preset, applied to the
  same files as the React block. It adds React-specific checks the old setup
  did not have: missing list keys, nested component definitions, leaked event
  listeners and timers, and calls to APIs removed in React 19.
- **`eslint-plugin-react-hooks` stays** as the source for hook rules, because
  the React team maintains it. The overlapping `@eslint-react` hook rules are
  turned off, so a hook violation is reported once.
- **`eslint-plugin-jsx-a11y` is replaced by `eslint-plugin-jsx-a11y-x`**, the
  fork maintained in the eslint-community organisation. Its recommended preset
  enables the same rules at the same severity; only the rule prefix changes
  (`jsx-a11y-x/`). No `overrides` or `legacy-peer-deps` entry is needed.
- **Unused `import React` lines are removed** from source and test files. The
  automatic JSX runtime made them unnecessary when the project moved to Vite;
  `jsx-uses-react` had been hiding them.

## Consequences

- `npm install` runs without peer-dependency conflicts or overrides.
- Lint coverage grows: the `@eslint-react` preset currently reports seven
  warnings (array index used as a list key in four places, and
  `dangerouslySetInnerHTML` in the legal page). They are warnings, so they do
  not fail CI; resolving them is code work outside this decision.
- `@eslint-react/eslint-plugin` declares TypeScript as a required peer, so
  npm installs `typescript` into `node_modules` even though the project is
  JavaScript. It is a lint-time dependency only and never reaches the bundle.
- The accessibility rules now come from a fork. If the original plugin ships
  ESLint 10 support later, moving back is a change of package name and rule
  prefix only.

## References

- [ESLint v10.0.0 release notes](https://eslint.org/blog/2026/02/eslint-v10.0.0-released/)
- [ESLint React documentation](https://eslint-react.xyz)
- [eslint-plugin-jsx-a11y-x repository](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x)
- [ADR-007](ADR-007-vite-migration.md) — the move to flat config this builds on
- [Build tooling](../08d-concepts-build-tooling.md) — the tooling reference chapter
- `eslint.config.mjs` — per-block reasoning for every rule set
