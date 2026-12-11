# Context and Scope

[← Architecture index](index.md)

The system boundary: who and what interacts with the portfolio, and through which technical channels. For configuration details (environment variables, step-by-step commands), see [DEPLOY.md](07b-deployment-configuration.md). For the CI/CD workflow trigger chain, see [Deployment](07-deployment.md).

## Table of Contents

- [Business Context](#business-context)
- [Technical Context: Configuration Inputs](#technical-context-configuration-inputs)
- [Technical Context: Documentation and Coverage Flow](#technical-context-documentation-and-coverage-flow)
- [Technical Context: Artifact Summary](#technical-context-artifact-summary)
- [References](#references)

## Business Context

| Actor | Interaction |
|-------|-------------|
| Site visitor | Browses the live portfolio at https://carloskeglevich.de — no account, no write access, read-only |
| Recruiter / employer | The portfolio's primary intended audience; drives the German-default-locale decision (see [Constraints](02-constraints.md)) |
| GitHub | Hosts the source repository, runs CI/CD via GitHub Actions, and serves generated docs/coverage from the `gh-pages` branch |
| Vercel | Hosts the live production build, served from its global edge CDN |

There is no runtime API dependency and no user-generated content — every external interaction is either a visitor's browser reading a static page, or the CI/CD pipeline itself reading its own configuration. That absence of a live backend is itself the most consequential fact in this system's context.

## Technical Context: Configuration Inputs

Two categories of external input must be available as environment variables in the GitHub Actions runner before the build pipeline can deploy.

| Input | Provided by | Consumed by | Required |
|-------|------------|-------------|----------|
| `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | GitHub repository secrets | Vercel CLI in `frontend-deploy.yml`; token check in `frontend-ci.yml` | Yes |
| `VITE_WEB3FORMS_KEY` | GitHub repository secret (production); Vercel project variable (previews) | `vercel build --prod` in `frontend-deploy.yml` — baked into the bundle for the contact form | Yes |
| `GITHUB_TOKEN` | Automatically injected by Actions | `docs-deploy.yml`: artifact download, the `gh-pages` push and the Pages build check | Yes (automatic) |

`VITE_WEB3FORMS_KEY` is the only application secret the build consumes. It is a Web3Forms *public* access key: the value is deliberately visible in the deployed JavaScript, and it lives in Actions secrets to keep it out of git history, not because exposure would be a breach. `frontend-deploy.yml` fails fast when it is unset, because a build that silently ships an empty key produces a contact form that accepts submissions and delivers nothing.

One secret that used to be here is gone. A GitHub personal access token was once required at build time, to read repository READMEs and pinned-project data for the Projects section. That fetch was retired along with `scripts/fetchProjects.js` (see [ADR-006](09-decisions/ADR-006-build-time-github-data-fetch.md)); project copy is now hand-curated in `src/data/projects.config.js`. No personal access token is used anywhere in this pipeline. The `GITHUB_TOKEN` in the table above is a different thing entirely — the ephemeral, per-run token Actions injects for calls against this repository.

## Technical Context: Documentation and Coverage Flow

The diagram below shows how documentation sources, the test coverage report and the SBOM flow into GitHub Pages independently of the Vercel deployment.

```mermaid
flowchart TD
    CIJob["frontend-ci.yml on main\n(tests with coverage, npm sbom)"]
    CoverageArtifact["GitHub Actions artifacts\ncoverage-report, sbom (7-day retention)"]
    MarkdownDocs["docs/*.md\n(authored documentation)"]
    BuildDocs["scripts/docs/build_docs.js\n(Markdown → HTML via templates)"]
    GHPages["GitHub Pages\nkeglev.github.io/my-portfolio"]

    CIJob -->|"actions/upload-artifact"| CoverageArtifact
    CoverageArtifact -->|"downloaded by run id in docs-deploy.yml"| GHPages
    MarkdownDocs -->|"converted to HTML"| BuildDocs
    BuildDocs -->|"docs/*.html"| GHPages

    class CIJob,MarkdownDocs l1
    class CoverageArtifact,BuildDocs l2
    class GHPages l3
```

Both branches of this diagram end in `docs-deploy.yml`, which writes them to `gh-pages` in a single commit. The reports come from the CI run that tested the merged commit, and are skipped when the merge cannot have changed them. The architecture site is rebuilt when the merge touches `docs/` or `scripts/docs/`; a merge that touches only `docs/` publishes without a CI run at all. See [CI/CD Pipeline](07-deployment.md#docs-deployyml).

## Technical Context: Artifact Summary

The table below lists every intermediate and final artifact produced by the deployment system, where it originates, and where it lands.

| Artifact | Produced by | Stage | Destination |
|----------|------------|-------|-------------|
| `dist/` | `npm run build` (Vite client build, then the build-time pre-render) | CI (`frontend-ci.yml`) | Proves the bundle builds; ships nowhere |
| `.vercel/output/` | `vercel build --prod` (runs `npm run build`) | `frontend-deploy.yml` | Deployed to Vercel CDN with `vercel deploy --prebuilt` |
| `coverage/` | Vitest (`npm run test:coverage`) | `frontend-ci.yml` on `main` | `coverage-report` artifact; published to `gh-pages/coverage/` by `docs-deploy.yml` |
| `sbom.cdx.json` | `npm sbom` (CycloneDX, runtime dependencies) | `frontend-ci.yml` on `main` | `sbom` artifact; published to `gh-pages/sbom/` by `docs-deploy.yml` |
| `docs/**/*.html` | `scripts/docs/build_docs.js` | `docs-deploy.yml` | Published to the `gh-pages` root |
| `docs/_theme/css/styles.css`, fonts, Mermaid | `scripts/docs/build_docs.js` (CSS concatenated from `docs/_theme/css/*.css`; fonts and Mermaid copied from `node_modules`) | `docs-deploy.yml` | Published to `gh-pages` alongside the pages |

## References

- [DEPLOY.md](07b-deployment-configuration.md) — environment variables, manual deployment commands, and security notes
- [CI/CD Pipeline](07-deployment.md) — workflow trigger chain and step details
- [Constraints](02-constraints.md) — the no-backend, static-hosting-only constraints this context reflects
