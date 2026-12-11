# Glossary

[← Architecture index](index.md)

Terms and abbreviations used throughout these docs, in alphabetical order.

| Term | Meaning |
|------|---------|
| ADR | Architecture Decision Record — a short document capturing one significant technical choice, its context, and its consequences. See [chapter 09](09-decisions/index.md). |
| arc42 | A template for structuring software architecture documentation into 12 standard chapters, used for this documentation set. |
| Claimant | One of the two CI workflows (`frontend-ci.yml`, `docs-pr-check.yml`) that owns a required check and decides from the pull request's diff whether its work is needed. See [CI/CD Pipeline](07-deployment.md#pull-requests-claimants-and-required-checks). |
| Concurrency group | A GitHub Actions mechanism that serializes or cancels workflow runs sharing the same group name, used here so that deploys and `gh-pages` publishes run one at a time and are never cancelled. See [CI/CD Pipeline](07-deployment.md#concurrency). |
| CRA | Create React App — the zero-config build tooling this app was originally built with. Deprecated by the React team in February 2025 and replaced by Vite; the term survives only in historical records such as [ADR-001](09-decisions/ADR-001-react.md) and [ADR-007](09-decisions/ADR-007-vite-migration.md). |
| ErrorBoundary | A React class component that catches render errors in its subtree and shows a fallback UI instead of crashing the whole app; wraps the entire tree here. |
| gh-pages | The git branch GitHub Pages serves static content from — the deploy target for this documentation site and the coverage report. |
| i18next namespace | A named group of translation keys; this app uses a single `translation` namespace, so no prefix is needed when calling `t()`. See [Internationalisation](08b-concepts-i18n-theming.md). |
| JSDoc | The documentation-comment convention used throughout `src/` and `scripts/`. A generated HTML site was published from these comments until [ADR-009](09-decisions/ADR-009-retire-code-reference.md) retired it; the comments themselves remain required — they are read in the source, which is where they were always most useful. |
| Mermaid | A text-based diagramming syntax, rendered to SVG in the browser; used for every diagram in these docs. |
| Prebuilt artifact deployment | Building the application on the CI runner (`vercel build`) and uploading the result with `vercel deploy --prebuilt`, so Vercel's servers never build production. See [ADR-005](09-decisions/ADR-005-vercel-hosting.md). |
| Publish gate | A job at the start of a deploy or publish workflow that reads the merge's changed paths and skips the deploy when nothing in them can change what would be published. See [CI/CD Pipeline](07-deployment.md#main-tested-commit-deploys-and-publish-gates). |
| SBOM | Software Bill of Materials — a machine-readable list of the components a product ships. Here a CycloneDX file of the runtime dependencies, published with every build from `main`. |
| SPA | Single-page application — no server-side routing; all content lives in one document. See [Building Blocks](05-building-blocks.md). |
| Speed Insights | Vercel's zero-config Core Web Vitals tracking, used here for performance monitoring without cookies. |
