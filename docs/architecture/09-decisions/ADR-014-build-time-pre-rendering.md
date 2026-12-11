# ADR-014: Build-Time Pre-Rendering of the German Page

[← Decisions index](index.md)

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decision](#decision)
- [Consequences](#consequences)
- [References](#references)

## Status

Accepted (2026-12-11).

## Context

The site is a client-rendered single-page application. The HTML that Vercel
served was the Vite template: a title, an English meta description written
for an earlier version of the site, and an empty `#root` with "You need to
enable JavaScript". Everything a recruiter looks for (name, role, projects,
skills, career) existed only after the JavaScript ran.

Google renders JavaScript, but later and not always; link previews (LinkedIn,
XING, messengers) and most other crawlers do not render at all. For a
portfolio whose purpose is to be found and shared, the first HTML response
is the one that counts.

Options considered:

- **Keep client rendering, improve only the meta tags.** Fixes the preview
  text, but crawlers still see no content.
- **Move to a framework with static generation (Next.js, Astro).** Solves it
  fully, but replaces the build tool, the routing model and the test setup
  for a one-page site.
- **Pre-render at build time with React's own server renderer.** One extra
  Vite build and a short script; no new runtime dependency.

## Decision

- **`npm run build` pre-renders the page.** After the client build, Vite
  builds `src/entry-server.jsx` with `--ssr` into `dist-ssr/`, and
  `scripts/prerender.js` writes `renderToString` of the app into the empty
  `#root` of `dist/index.html`. The build fails if `#root` is missing,
  duplicated, or the render is empty. `vercel.json` runs the same command,
  so preview and production deployments get the same HTML.
- **Only German is pre-rendered.** German is the default language and the
  audience; English stays a switch at runtime.
- **The browser hydrates the markup** (`hydrateRoot`), and renders from
  scratch only when `#root` is empty (the dev server). `src/Root.jsx` holds
  the tree both entries render, so they cannot drift apart.
- **The first client render does not depend on the visitor.** The theme
  starts as the dark default through `useSyncExternalStore` and switches to a
  stored light theme right after hydration. `public/theme-init.js` sets the
  `data-theme` attribute before the first paint, so the colours never flash.
  i18next starts in German on both sides and skips the `document` access in
  Node.
- **`index.html` gets a German meta description** naming the role, the stack
  and the three live projects, and a `noscript` text saying that the content
  is readable without JavaScript.

## Consequences

**Positive**

- The first HTML response carries the full German page (about 34 kB instead
  of 1.7 kB): name, projects with live links, skills, career and education.
- Link previews and non-rendering crawlers get a German description that
  matches the site.
- Visitors without JavaScript can read everything, career details included
  (`<details>` is native HTML); only the language and theme switches and the
  contact form need it.

**Negative**

- The build runs Vite twice and takes a few seconds longer.
- Components must render the same output in Node and in the browser on the
  first pass. Anything visitor-specific (stored settings, window size,
  dates) has to wait until after hydration; a mismatch shows as a React
  hydration error in the console.
- A light-theme visitor sees the dark project screenshots and toggle icon
  for one render before they switch; the colours are already right.

## References

- `src/entry-server.jsx`, `src/Root.jsx`, `src/index.jsx`,
  `scripts/prerender.js`, `public/theme-init.js`,
  `src/context/ThemeContext.jsx`
- [Build Tooling: Pre-rendering](../08d-concepts-build-tooling.md#pre-rendering)
- [React: hydrateRoot](https://react.dev/reference/react-dom/client/hydrateRoot)
- [React: renderToString](https://react.dev/reference/react-dom/server/renderToString)
- [React: useSyncExternalStore, server rendering](https://react.dev/reference/react/useSyncExternalStore#adding-support-for-server-rendering)
- [Vite: Server-Side Rendering](https://vite.dev/guide/ssr)
