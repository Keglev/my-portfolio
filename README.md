# my-portfolio

**Bilingual (DE/EN) personal portfolio — React 19, Vite, plain CSS, deployed on Vercel**

![Frontend CI](https://github.com/Keglev/my-portfolio/actions/workflows/frontend-ci.yml/badge.svg)
![Deploy](https://github.com/Keglev/my-portfolio/actions/workflows/frontend-deploy.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

A single-page portfolio presenting my work as a software engineer: an introduction, a project showcase, a skills overview, career and education sections with expandable details, a contact form, and legal notices — every section available in German and English. German is the default locale rather than the fallback, because the intended audience is German-speaking recruiters and employers and the site should open in their language.

The application has no backend of its own. Project data is hand-curated code bundled at build time, and the only outbound request a visitor's browser makes is the contact form's submission. That constraint shapes everything below.

**Live site:** <https://carloskeglevich.de>

---

## Table of Contents

1. [Technical Highlights](#technical-highlights)
2. [Screenshots](#screenshots)
3. [Architecture & Documentation](#architecture--documentation)
4. [Tech Stack](#tech-stack)
5. [Quick Start](#quick-start)
6. [Testing & Code Quality](#testing--code-quality)
7. [CI/CD & Deployment](#cicd--deployment)
8. [License](#license)
9. [Contact](#contact)

---

## Technical Highlights

- **Internationalisation as structure, not string swapping.** i18next with German configured as the default and English as the fallback. Section content lives in translation catalogues rather than in components, so switching language re-renders from data and no component holds a hard-coded sentence.
- **A two-theme design token system.** Every colour, spacing, and shadow value is a CSS custom property declared twice — once for dark, once under `[data-theme='light']`. Components reference token *names*, so no component needs to know which theme is active. Card-scoped tokens deliberately invert, keeping cards dark on a light page.
- **CI/CD that deploys exactly what it tested.** Two CI workflows each own one required check and decide from the diff whether their work is needed; deployment and documentation publishing start from the successful CI run and build that same commit. A documentation edit never rebuilds the app; a source change never waits on docs.
- **A documentation site, generated and published.** Twelve arc42 chapters and fourteen architecture decision records, built from Markdown by the project's own scripts and deployed to GitHub Pages with a bilingual landing page.
- **Coverage enforced per file, not in aggregate.** Every measured module carries its own 85% threshold, with a short list of documented exceptions that each name the uncovered mechanism and the cost of covering it. An aggregate percentage would let a well-covered module hide an untested one.

---

## Screenshots

Both are the German interface, which is what a first-time visitor sees.

<img src="docs/assets/readme/project-image.png" alt="Hero section in dark theme and German: sidebar navigation, DE/EN and theme switches, headline, three call-to-action buttons, and a profile photo" width="600"/>

*Hero and profile, dark theme. The sidebar carries the section navigation, the DE/EN switch, and the theme toggle; the same three controls persist on every section.*

<img src="docs/assets/readme/project-image2.png" alt="Projects section in light theme and German: two project cards with preview images, descriptions, and technology tags" width="600"/>

*Projects, light theme — the same components under the second token set. Each card carries a preview image, a description, and technology tags, all from the hand-curated project data.*

---

## Architecture & Documentation

The documentation site is the source of truth; this README links into it rather than restating it.

- [Documentation site](https://keglev.github.io/my-portfolio/) — bilingual landing page
- [Architecture (arc42)](https://keglev.github.io/my-portfolio/architecture/index.html) — twelve chapters, from goals and constraints through building blocks, runtime, deployment, and glossary
- [Architecture decision records](https://keglev.github.io/my-portfolio/architecture/09-decisions/index.html) — fourteen ADRs, including the migration off Create React App and the test-runner consolidation
- [Test coverage report](https://keglev.github.io/my-portfolio/coverage/index.html) — regenerated on every CI run and republished automatically
- [Software Bill of Materials](https://keglev.github.io/my-portfolio/sbom/sbom.cdx.json) — CycloneDX list of the runtime dependencies the site ships, regenerated with every build published from `main`

---

## Tech Stack

**Application**
- React 19, Vite 8
- Plain CSS files co-located with their components; CSS custom properties for the token system
- i18next and react-i18next (DE/EN); native anchor links and an IntersectionObserver for in-page navigation
- Web3Forms for the contact form — a static-site form backend, so the project needs no server of its own

**Tooling**
- Vitest with the istanbul coverage provider — one runner, with a Jest-compatible API
- ESLint 10 (flat config)
- GitHub Actions; Vercel for the application, GitHub Pages for documentation and coverage

---

## Quick Start

Prerequisites: **Node 24** — the version CI uses.

```bash
git clone https://github.com/Keglev/my-portfolio.git
cd my-portfolio
npm ci

npm run dev      # development server on http://localhost:3000
npm test         # full test suite
npm run build    # production build into dist/, with the German page pre-rendered
```

The contact form needs a Web3Forms access key to deliver anything; the rest of the site runs without one. Copy `.env.example` to `.env` and set `VITE_WEB3FORMS_KEY`. The `VITE_` prefix is required — Vite exposes only prefixed variables to client code.

---

## Testing & Code Quality

One runner: Vitest, in a jsdom environment, with the istanbul coverage provider. Its Jest-compatible API keeps the assertion and mocking style unchanged across the migration, while the transform pipeline is the application's own.

- **Over 250 tests** — components, hooks, context, the i18n catalogues, and the build and CI scripts
- **Thresholds are enforced in CI, per file.** The build fails when any measured module drops below its own threshold, so a regression cannot be averaged away
- Each documented exception names the specific uncovered mechanism and what covering it would cost — see [Testing concepts (arc42 §8c)](https://keglev.github.io/my-portfolio/architecture/08c-concepts-testing.html)
- `npm run audit:ci` fails on any high or critical advisory outside a written allowlist, where every waiver records the dependency path and why it cannot reach a user

---

## CI/CD & Deployment

Two CI workflows report the required checks: `frontend-ci.yml` (lint, dependency audit, tests with coverage, build) and `docs-pr-check.yml` (architecture-site build). Both run on every pull request and skip their work when the diff does not touch their area, so both checks always report. A successful CI run on `main` starts `frontend-deploy.yml` and `docs-deploy.yml`, which build and publish the commit that run tested, its coverage report and its SBOM. A gate in each skips the deploy or the republish when the merge changed only tests, CI files or docs. The reasoning is recorded in [ADR-011](docs/architecture/09-decisions/ADR-011-claimant-gate-and-tested-commit-deploys.md).

Vercel builds a preview deployment for every pull request; production is deployed only from GitHub Actions with a pinned Vercel CLI. The result is smoke-tested against the live domain rather than the generated `*.vercel.app` URL, because a healthy build behind broken DNS should fail the deploy, not pass it.

Supply chain: every action is pinned to a commit and kept current by Dependabot, which proposes a release only once it is seven days old. No checkout leaves the job token on disk, deploy secrets reach only the steps that use them, and a pull request must prove the Vercel token works before it can merge. The SBOM covers the runtime dependencies, the part of the tree that reaches a visitor.

---

## License

Released under the [MIT License](LICENSE). Free to use, modify, and distribute, including commercially, with attribution.

---

## Contact

Questions or suggestions: [open an issue](https://github.com/Keglev/my-portfolio/issues), or use the contact form on the [live site](https://carloskeglevich.de).
