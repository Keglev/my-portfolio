# Crosscutting Concepts: Build Tooling

[← Architecture index](index.md)

The `scripts/` directory holds standalone build and quality-check tooling. There is no data-fetch pipeline: the Projects section renders from the static, hand-curated `src/data/projects.config.js`. The `scripts/docs/` subdirectory holds the documentation-site build tooling used to produce this very page.

## Table of Contents

- [Root-Level Scripts](#root-level-scripts)
- [Documentation Generation Scripts](#documentation-generation-scripts)
- [References](#references)

## Root-Level Scripts

These scripts are executed directly by `npm run` commands or GitHub Actions workflow steps.

| Script | Purpose | Key inputs | Key outputs |
|--------|---------|-----------|------------|
| `audit-check.js` | Runs `npm audit --json`; fails the process if any high or critical vulnerabilities are found outside its allowlist | npm audit JSON output | Exit code 0 (pass) / 1 (vulns found) / 2 (audit failed) |
| `ci/injectBackLink.js` | Adds one idempotent "back to the docs" link to the coverage report before it is published | `coverage/index.html` | The same file with the link |
| `prerender.js` | Last step of `npm run build`: renders the page with the SSR build and writes it into the empty `#root`; fails the build if `#root` is missing, duplicated or the render is empty | `dist/index.html`, `dist-ssr/entry-server.mjs` | `dist/index.html` with the German page inside `#root` |

The Vercel output (`.vercel/output/`) is written by `vercel build` itself; no script in this repository assembles it.

## Pre-rendering

`npm run build` runs three steps: `vite build` (the client bundle in `dist/`), `vite build --ssr src/entry-server.jsx` (a Node module in `dist-ssr/`, built with the same plugins, so asset URLs such as the profile photo match the client build), and `node scripts/prerender.js`. The deployed `index.html` therefore already contains the German page: a crawler or a link preview without JavaScript sees the name, the projects, the skills and the career. Only German is pre-rendered, because it is the default language; English stays a switch at runtime. The reasons and the alternatives are recorded in [ADR-014](09-decisions/ADR-014-build-time-pre-rendering.md).

The browser then hydrates the markup. Hydration requires the first client render to match the HTML, so nothing in that render may depend on the visitor: the theme starts as the dark default and switches to a stored light theme right after hydration (see [Theme System](08e-concepts-theming.md#theme-system)), and i18next starts in German. The shell scripts that gate and publish the pipeline live in `.github/scripts/` and are described in [CI/CD Pipeline](07-deployment.md).

## Documentation Generation Scripts

`npm run docs:build` runs the scripts in `scripts/docs/` to turn the Markdown documentation into the HTML site. `docs-pr-check.yml` runs it on pull requests to catch build errors, and `docs-deploy.yml` runs it before publishing to `gh-pages`.

| Script | Purpose |
|--------|---------|
| `scripts/docs/build_docs.js` | Reads the page-shell templates from `docs/_theme/templates/`; converts every `docs/*.md` to `docs/*.html`, skipping `docs/coverage/` and `docs/_theme/`; generates a sidebar TOC from h2/h3 headings; wraps Mermaid code blocks in `.mermaid-wrapper` divs; copies the Inter and JetBrains Mono font files (`@fontsource` packages) and Mermaid's ESM build (pinned `mermaid` devDependency) from `node_modules` into `docs/_theme/fonts/` and `docs/_theme/vendor/`, so the published site loads nothing from third-party hosts; concatenates the font faces and the split CSS sources under `docs/_theme/css/` into `docs/_theme/css/styles.css`; assembles the bilingual landing (`landing-en.html`/`landing-de.html`) into `docs/index.html` and `docs/index-de.html` |

## References

- [Context and Scope](03-context.md) — how script outputs flow to Vercel and GitHub Pages
- [Deployment](07-deployment.md) — which workflow step calls which script
