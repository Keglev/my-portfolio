# ADR-001: React as the Frontend Framework

[← Decisions index](index.md)

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decision](#decision)
- [Consequences](#consequences)
- [Amendment (2026-12-04)](#amendment-2026-12-04)
- [References](#references)

## Status

Accepted. Note: this ADR also selected Create React App as the build toolchain.
That half is superseded by [ADR-007](ADR-007-vite-migration.md), which replaced
CRA with Vite after the React team deprecated CRA in February 2025. The choice
of React itself is unchanged.

## Context

The portfolio needed to be a single-page application with dynamic content
sections, language switching, and component reuse across sections. A static
HTML/CSS approach would require duplicating markup for every section and
language, and would make the GitHub-data-driven Projects section impractical
to implement cleanly.

The project also required a well-supported testing story (React Testing Library),
an established i18n integration (react-i18next), and zero-config build tooling
that could produce a prebuilt artifact for Vercel deployment without a custom
build server.

## Decision

Use React 18 as the UI framework, bootstrapped with Create React App (CRA /
react-scripts 5). All UI is composed from function components using hooks.

## Consequences

- Component reuse across sections is straightforward with JSX composition
- i18next integrates cleanly via the `useTranslation` hook from react-i18next
- React Testing Library provides component-level tests aligned with user behaviour
- CRA provides zero-config Webpack/Babel setup; no custom bundler configuration needed
- Adds JavaScript bundle overhead compared to a static HTML site
- CRA is in maintenance mode upstream; a future migration to Vite may be needed
- The `ErrorBoundary` component wraps the entire React tree for graceful error handling

## Amendment (2026-12-04)

The project moved from React 18 to React 19. The decision to use React is
unchanged; only the major version moved. One behaviour change reached the
code: React 19 no longer writes an empty `src` attribute, so `ProjectCard`
now renders the placeholder image directly when a project has no screenshots,
instead of relying on an empty `src` to fire the image error handler.

## References

- [React documentation](https://react.dev)
- [Create React App documentation](https://create-react-app.dev)
- [react-scripts changelog](https://github.com/facebook/create-react-app/blob/main/CHANGELOG.md)
- [component-tree.md](../05-building-blocks.md) — component hierarchy built on this decision
- [data-flow.md](../06-runtime.md) — state management approach within the React tree
